# BRIEF — C6 Storage Monitor Daily Snapshot

**Ngày**: 2026-04-28
**Owner**: C6 Platform
**Trigger**: Letri 28/4 — UI `/admin/databases` đang hiển thị "Dung lượng 2.4 GB / 10 GB" cần load từ snapshot daily, KHÔNG query realtime mỗi lần render
**Priority**: P1
**ETA**: 4-6h Sonnet
**Migration #**: 0081 (next available)

---

## Mục tiêu

1. Cron daily 00:00 +0700 chạy snapshot dung lượng VPS + từng CSDL
2. Lưu vào bảng `storage_snapshots`
3. Endpoint API trả snapshot mới nhất
4. Frontend `/admin/databases` đọc từ snapshot, không query realtime

## Schema (Migration 0081)

```sql
-- 0081_storage_snapshots.sql
CREATE TABLE storage_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total_bytes BIGINT NOT NULL,
  total_quota_bytes BIGINT,
  by_database JSONB NOT NULL,         -- [{name, size_bytes, table_count, branch_count}]
  by_table_top_n JSONB,                -- top 20 bảng lớn nhất [{db, table, size_bytes}]
  vps_disk_total_bytes BIGINT,         -- df -B1 / output
  vps_disk_used_bytes BIGINT,
  vps_disk_avail_bytes BIGINT,
  source VARCHAR(20) NOT NULL DEFAULT 'cron',  -- cron|manual|api
  created_by UUID REFERENCES users(id)
);
CREATE INDEX idx_storage_snapshots_captured_at ON storage_snapshots(captured_at DESC);
```

Down migration: DROP TABLE.

## Backend (NestJS)

Module: `apps/api/src/modules/storage-monitor/`

**Files**:
- `storage-monitor.module.ts`
- `storage-monitor.service.ts` — chứa logic capture snapshot
- `storage-monitor.controller.ts` — endpoints
- `storage-monitor.cron.ts` — `@Cron('0 0 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })`

**Capture logic**:
```sql
-- Per database (loop qua product_databases)
SELECT pg_database_size(current_database()) AS total;
SELECT
  schemaname || '.' || tablename AS table_name,
  pg_total_relation_size(quote_ident(schemaname) || '.' || quote_ident(tablename)) AS bytes
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY bytes DESC
LIMIT 20;
```

VPS disk: bash `df -B1 / | tail -1 | awk '{print $2,$3,$4}'` qua child_process. RBAC: chỉ chạy trên VPS prod.

**Endpoints**:
- `GET /api/admin/storage/latest` — snapshot gần nhất (cache 1h)
- `GET /api/admin/storage/history?days=30` — list snapshots 30 ngày
- `POST /api/admin/storage/capture` — manual trigger (RBAC: ROLE_ADMIN)
- `GET /api/admin/storage/diff?from=<id>&to=<id>` — so sánh 2 snapshot

**RBAC**: tất cả endpoint cần `ROLE_ADMIN` hoặc `ROLE_SUPER_ADMIN`.

## Frontend

File: `apps/web/src/app/(dashboard)/admin/databases/page.tsx`

**Card "Dung lượng"** đang hardcode → đổi sang fetch:
```ts
const { data } = useQuery({
  queryKey: ['storage-latest'],
  queryFn: () => api.get('/admin/storage/latest'),
  staleTime: 60 * 60 * 1000  // cache 1h client
});
// data.total_bytes / 1e9 → "X.X GB"
// data.total_quota_bytes / 1e9 → "Y GB gói hiện tại"
// data.captured_at → "Cập nhật <relative time>"
```

**Trang lịch sử** mới (optional, P2): `/admin/databases/storage-history` — biểu đồ line 30 ngày, top tables tăng nhanh.

## Deploy

1. Migration 0081 apply local + smoke test
2. Build API + web
3. Deploy qua `safe-deploy.sh` (backup + smoke)
4. Manual trigger `POST /api/admin/storage/capture` lần đầu sau deploy → seed snapshot 0
5. Cron tự chạy 00:00 ngày kế

## Acceptance

- [ ] `/admin/databases` hiển thị dung lượng từ snapshot, KHÔNG có spinner realtime
- [ ] Cron 00:00 chạy + ghi snapshot mới (verify qua `SELECT * FROM storage_snapshots ORDER BY captured_at DESC LIMIT 5;`)
- [ ] Manual capture endpoint trả 200 + tạo row mới
- [ ] RBAC chặn user thường (401/403)
- [ ] Cập nhật MEMORY: `feedback_storage_snapshot_pattern.md` (cron + cache pattern)

## KHÔNG LÀM (out of scope)

- Alert khi gần full (defer P2)
- Auto-cleanup old snapshots (defer — manual purge sau 1 năm)
- Per-tenant breakdown (defer)

## Reference

- Hiện trạng: screenshot Letri 28/4 — card "Dung lượng 2.4 GB / 10 GB"
- Migration tracking: 0081 sau 0080_waste_log_extend
- Rules áp dụng: `.claude/rules/03-database-drizzle.md`, `04-api-design.md`, `09-performance.md`, `12-devops-cicd.md`
