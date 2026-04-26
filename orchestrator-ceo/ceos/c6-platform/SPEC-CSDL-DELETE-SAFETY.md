# SPEC — Xoá CSDL An Toàn (4 lớp bảo vệ)

> **ID**: C6-CSDL-DELETE-SAFETY-SPEC-001
> **Owner**: C6 PLATFORM (spec), C1 COMMERCE (implement BE), C9 UX (FE modal + trash page)
> **Trigger**: Letri 24/4 — bug Xoá CSDL popup tắt, cần spec xoá an toàn trước khi implement
> **Hierarchy ảnh hưởng**: CSDL (năm) → Chi nhánh → Kho → Danh mục/Hàng hoá → Nhập/Bán

---

## 🛡️ 4 LỚP BẢO VỆ (Letri chốt)

| # | Lớp | Mục tiêu | Cơ chế |
|---|---|---|---|
| 1 | **Check dependencies** | Chặn nếu còn Chi nhánh/Kho thuộc CSDL | HTTP 409 Conflict + list con |
| 2 | **Export backup** | Luôn có bản sao trước khi xoá | `.sql.gz` + `metadata.json` |
| 3 | **Confirm name** | Tránh xoá nhầm | Gõ tên CSDL khớp exact |
| 4 | **Soft-delete 30 ngày** | Có cửa sổ restore | `deleted_at` + cron hard-delete |

**Ngoài ra**: Chỉ role `SUPER_ADMIN` hoặc `TENANT_ADMIN` được xoá.

---

## 📐 DB MIGRATION

**File**: `apps/api/src/database/migrations/0039_databases_soft_delete.sql`

```sql
-- Up
ALTER TABLE databases 
  ADD COLUMN deleted_at TIMESTAMPTZ NULL,
  ADD COLUMN deleted_by UUID NULL REFERENCES users(id),
  ADD COLUMN export_path TEXT NULL;

-- Index cho list query (exclude soft-deleted nhanh)
CREATE INDEX idx_databases_active ON databases(id) WHERE deleted_at IS NULL;

-- Index cho trash page + cron hard-delete
CREATE INDEX idx_databases_deleted_at ON databases(deleted_at) 
  WHERE deleted_at IS NOT NULL;

-- Comment
COMMENT ON COLUMN databases.deleted_at IS 'Soft-delete timestamp. NULL = active. Cron hard-delete sau 30 ngày.';
COMMENT ON COLUMN databases.export_path IS 'Đường dẫn .sql.gz backup lưu trước khi soft-delete';

-- Down
-- DROP INDEX idx_databases_active, idx_databases_deleted_at;
-- ALTER TABLE databases DROP COLUMN deleted_at, DROP COLUMN deleted_by, DROP COLUMN export_path;
```

---

## 🔌 API ENDPOINTS (6 route)

**Base**: `/api/databases` · **Guard**: `@UseGuards(AuthGuard, RoleGuard)` · **Role**: `SUPER_ADMIN | TENANT_ADMIN` cho delete/restore/trash

### 1. GET `/api/databases` — List active
- Query **BẮT BUỘC** thêm `WHERE deleted_at IS NULL`
- Response: `[{ id, name, fiscal_year, branches_count, warehouses_count, created_at }]`

### 2. GET `/api/databases/:id/check-dependencies`
- Mục đích: Trả về list Chi nhánh + Kho con. Nếu có → frontend disable nút Xoá
- Query:
  ```sql
  SELECT 
    (SELECT COUNT(*) FROM branches WHERE database_id = $1) AS branches,
    (SELECT COUNT(*) FROM warehouses WHERE database_id = $1) AS warehouses,
    (SELECT json_agg(json_build_object('id', id, 'name', name)) 
     FROM branches WHERE database_id = $1 LIMIT 10) AS branches_sample;
  ```
- Response OK (có thể xoá):
  ```json
  { "can_delete": true, "branches": 0, "warehouses": 0 }
  ```
- Response **409 Conflict** (không xoá được):
  ```json
  {
    "can_delete": false,
    "branches": 3,
    "warehouses": 7,
    "branches_sample": [{ "id": "...", "name": "CN Hà Nội" }, ...],
    "message": "Còn 3 chi nhánh + 7 kho thuộc CSDL này. Xoá chi nhánh trước."
  }
  ```

### 3. POST `/api/databases/:id/export`
- Tạo backup trước khi xoá
- Backend flow:
  1. `pg_dump -t databases -t ... --where "database_id='${id}'"` → tạm
  2. `gzip` → `/opt/backup/csdl-export/csdl-{id}-{yyyymmdd-HHMMSS}.sql.gz`
  3. Tạo `metadata.json` cạnh: `{ database_id, database_name, exported_at, exported_by, file_size, row_counts: {...} }`
  4. Update `databases.export_path = ...` (nullable, không throw nếu export fail → chỉ warn)
- Response:
  ```json
  {
    "export_path": "/opt/backup/csdl-export/csdl-abc-20260424-153000.sql.gz",
    "download_url": "/api/databases/abc/download-export?token=...",
    "file_size_mb": 12.3,
    "metadata": { ... }
  }
  ```
- Presigned URL TTL 1h, dùng JWT short-lived hoặc UUID token DB (khuyến nghị JWT)

### 4. DELETE `/api/databases/:id`
- Body **BẮT BUỘC**:
  ```json
  { "confirm_name": "Tên CSDL 2026", "export_confirmed": true }
  ```
- Backend flow:
  1. Check role Admin, nếu không → 403
  2. Fetch `SELECT name FROM databases WHERE id = :id AND deleted_at IS NULL`
  3. Nếu `confirm_name !== row.name` (so sánh exact, case-sensitive) → **400** `{ "error": "CONFIRM_NAME_MISMATCH" }`
  4. Re-check dependencies (step 2) → nếu còn → **409**
  5. Nếu `export_confirmed = true` nhưng chưa có `export_path` trong DB → **412 Precondition Failed**
  6. Update:
     ```sql
     UPDATE databases 
     SET deleted_at = NOW(), deleted_by = :user_id
     WHERE id = :id AND deleted_at IS NULL
     ```
  7. Trả **200** `{ "deleted_at": "...", "hard_delete_after": "... + 30 days", "restore_url": "/api/databases/:id/restore" }`
- **Audit log**: ghi `audit_logs` entry `action=DATABASE_SOFT_DELETE` với `target_id`, `actor`, `metadata.export_path`

### 5. GET `/api/databases/trash`
- List CSDL đã soft-delete + thời gian còn lại trước hard-delete
- Query:
  ```sql
  SELECT id, name, deleted_at, deleted_by, export_path,
    (deleted_at + INTERVAL '30 days' - NOW()) AS time_remaining
  FROM databases
  WHERE deleted_at IS NOT NULL
  ORDER BY deleted_at DESC;
  ```
- Response: `[{ id, name, deleted_at, time_remaining_days, export_path }]`

### 6. POST `/api/databases/:id/restore`
- Chỉ Admin
- Chỉ hoạt động khi `deleted_at IS NOT NULL AND deleted_at > NOW() - INTERVAL '30 days'`
- Backend flow:
  1. Fetch row soft-deleted
  2. Nếu `deleted_at < NOW() - 30d` → **410 Gone** `{ "error": "PAST_RESTORE_WINDOW" }`
  3. Update `deleted_at = NULL, deleted_by = NULL` (giữ `export_path` để audit)
  4. Audit log `DATABASE_RESTORE`
- Response: `{ "id": "...", "restored_at": "...", "name": "..." }`

---

## ⏰ CRON HARD-DELETE (30 ngày)

**Schedule**: Daily 03:00 Asia/Ho_Chi_Minh (giờ ít user)

**Script**: `apps/api/src/scheduled/csdl-hard-delete.cron.ts` (NestJS `@Cron('0 3 * * *')`)

**Flow**:
```typescript
// Pseudocode
const candidates = await db.query(`
  SELECT id, name, export_path FROM databases
  WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL '30 days'
`);

for (const row of candidates) {
  // 1. Verify export file still exists
  if (!row.export_path || !fs.existsSync(row.export_path)) {
    logger.error(`[HARD-DELETE] CSDL ${row.id} missing export, SKIP`);
    // Send alert to Opus/C6
    continue;
  }
  
  // 2. Cascade hard-delete (TRANSACTION)
  await db.transaction(async (tx) => {
    await tx.query(`DELETE FROM warehouses WHERE database_id = $1`, [row.id]);
    await tx.query(`DELETE FROM branches WHERE database_id = $1`, [row.id]);
    await tx.query(`DELETE FROM databases WHERE id = $1`, [row.id]);
  });
  
  // 3. Move export to archive
  fs.renameSync(row.export_path, `/opt/backup/csdl-hard-deleted/${basename}`);
  
  // 4. Audit log
  await auditLog.write('DATABASE_HARD_DELETE', { database_id: row.id, export_archived: newPath });
}
```

**Alert**: Nếu cron fail hoặc > 5 candidate trong 1 ngày → send Telegram alert (khi có bot token).

---

## 🔐 SECURITY

| Endpoint | Role required |
|---|---|
| GET /databases | Any authenticated |
| GET /databases/:id/check-dependencies | Any authenticated |
| POST /databases/:id/export | `SUPER_ADMIN` / `TENANT_ADMIN` |
| DELETE /databases/:id | `SUPER_ADMIN` / `TENANT_ADMIN` |
| GET /databases/trash | `SUPER_ADMIN` / `TENANT_ADMIN` |
| POST /databases/:id/restore | `SUPER_ADMIN` / `TENANT_ADMIN` |

**Permission catalog** (ANTIGRAV-001 patch):
- `databases.read` (mọi user trong tenant)
- `databases.delete` (Admin only)
- `databases.restore` (Admin only)
- `databases.export` (Admin only)

**Rate limit**: DELETE max 5 req/giờ/user (tránh spam soft-delete). Dùng `@Throttle(5, 3600)` NestJS.

---

## 🧪 TEST CASES (cho C8)

| # | Case | Expected |
|---|---|---|
| 1 | GET list → không thấy CSDL đã soft-delete | ✓ |
| 2 | DELETE CSDL rỗng, confirm đúng | 200 + `deleted_at` set |
| 3 | DELETE CSDL còn Chi nhánh | 409 + list con |
| 4 | DELETE confirm_name sai chính tả | 400 |
| 5 | DELETE chưa export | 412 |
| 6 | GET trash → thấy CSDL vừa xoá + `time_remaining_days` |
| 7 | RESTORE < 30 ngày | 200 + `deleted_at = NULL` |
| 8 | RESTORE > 30 ngày (mock NOW) | 410 Gone |
| 9 | Non-admin gọi DELETE | 403 |
| 10 | Cron hard-delete mock (DATE override) | DB rows gone, export archived |

---

## 📂 FILE STRUCTURE DEPLOYMENT

```
/opt/backup/
├── csdl-export/                          # Export trước xoá
│   ├── csdl-{uuid}-{timestamp}.sql.gz
│   └── csdl-{uuid}-{timestamp}.metadata.json
└── csdl-hard-deleted/                    # Archive sau hard-delete
    └── csdl-{uuid}-{timestamp}.sql.gz
```

**Cleanup**: Archive giữ 90 ngày, sau đó cron xoá (optional, cân nhắc Letri). Hiện spec giữ vĩnh viễn.

**Permission**:
- `/opt/backup/csdl-export/` chmod 750, owner `root:pos-api` (group pos-api user được read để serve download)
- `/opt/backup/csdl-hard-deleted/` chmod 700, root-only

---

## 🚨 ERROR CODES

| HTTP | Error code | Message |
|---|---|---|
| 400 | CONFIRM_NAME_MISMATCH | Tên xác nhận không khớp |
| 403 | FORBIDDEN_ROLE | Chỉ Admin được xoá CSDL |
| 404 | DATABASE_NOT_FOUND | CSDL không tồn tại hoặc đã bị hard-delete |
| 409 | HAS_DEPENDENCIES | Còn Chi nhánh/Kho con, xoá con trước |
| 410 | PAST_RESTORE_WINDOW | Quá 30 ngày, không restore được |
| 412 | EXPORT_REQUIRED | Phải export backup trước khi xoá |
| 429 | RATE_LIMIT | Quá 5 request xoá trong 1 giờ |

---

## 🎨 UX FLOW (cho C9)

### Modal "Xoá CSDL"
```
┌────────────────────────────────────────┐
│ ⚠️ Xoá CSDL "CSDL Năm 2025"            │
├────────────────────────────────────────┤
│ Bước 1: Kiểm tra                       │
│   ✓ 0 Chi nhánh                         │
│   ✓ 0 Kho                              │
│                                        │
│ Bước 2: Tải backup (bắt buộc)          │
│   [Tạo export backup] → .sql.gz 12MB   │
│   ✓ Đã export: csdl-abc-20260424...    │
│                                        │
│ Bước 3: Xác nhận                       │
│   Gõ chính xác tên CSDL:               │
│   [___________________]                │
│                                        │
│ Bước 4: Cảnh báo                       │
│   CSDL sẽ được giữ 30 ngày trong Thùng │
│   rác, sau đó xoá vĩnh viễn.           │
│                                        │
│         [Huỷ]    [Xoá CSDL]            │
└────────────────────────────────────────┘
```

**Button Xoá disabled** khi:
- `can_delete = false` (có con)
- `export_path = null` (chưa export)
- `confirm_name` input rỗng hoặc không khớp

### Trang `/admin/data-management/trash`
- Table: Tên CSDL · Xoá lúc · Còn lại · Người xoá · [Restore] [Download backup]
- Countdown realtime `deleted_at + 30d - now()`

---

## 📌 IMPLEMENT ORDER (sau spec approve)

1. **C1 COMMERCE** — BE:
   - Migration 0039
   - 6 endpoint NestJS (guards + DTO + service + controller)
   - Cron hard-delete
   - Test local với Postman/curl
2. **C9 UX** — FE:
   - Modal 4-bước xoá
   - Trang Trash + Restore button
   - Badge "Không làm việc" fix overflow (bug 2)
3. **C8 QA** — 10 test case
4. **C6 PLATFORM** — deploy qua Strategy A (file `DEPLOY-STRATEGY-A-READY.md`)

---

## 🔗 LIÊN KẾT

- `memory/reference_warehouse_hierarchy.md` — Hierarchy 4 tầng CSDL
- `orchestrator-ceo/ceos/c9-ux/SPEC-CSDL-UI-FIX-20260424.md` — Bug UI liên quan
- `orchestrator-ceo/ceos/c6-platform/DEPLOY-STRATEGY-A-READY.md` — Deploy pipeline
- TASK_LOG `CSDL-DELETE-SAFETY-4CEO-001` — Wave brief Opus

---

*C6 PLATFORM — 2026-04-24 — SPEC ONLY, chưa implement. Chờ Letri approve → C1 code.*
