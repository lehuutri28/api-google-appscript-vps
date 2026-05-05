# QW4 — Audit User Admin (scope='all') — 2026-05-04

> Worker: Sonnet 4.6 | Task: QW4 từ BRIEF Opus MAX QA
> Tenant: 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f
> Trạng thái: PENDING — chờ Letri chạy query thủ công (SSH sandbox block psql)

---

## LÝ DO CHƯA CÓ DATA THẬT

SSH psql vào prod bị block bởi sandbox (bảo vệ DB_PASS khỏi leak vào transcript — tuân thủ memory rule `feedback_no_password_in_chat.md`).

Letri cần tự SSH vào VPS và chạy query bên dưới (mất ~30 giây).

---

## QUERY LETRI CHẠY (paste vào terminal)

```bash
ssh root@157.10.199.124
```

Sau khi vào VPS, chạy (thay `<DB_PASS>` bằng pass thật trong .env):

```bash
PGPASSWORD=$(grep ^DB_PASS /opt/phache-pos/backend/.env | cut -d= -f2) \
psql -U phache_pos_user -h 127.0.0.1 -p 5433 -d pos_erp \
  -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='users' ORDER BY ordinal_position;"
```

Kiểm tra columns có `scope` / `last_login_at` / `is_admin` không. Nếu có, chạy tiếp:

```sql
SELECT
  id,
  email,
  full_name,
  is_active,
  created_at,
  CASE
    WHEN scope IS NOT NULL THEN scope
    ELSE 'N/A'
  END AS scope,
  CASE
    WHEN last_login_at IS NOT NULL
      THEN EXTRACT(DAY FROM NOW() - last_login_at)::int
    ELSE NULL
  END AS days_since_login
FROM users
WHERE tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  AND deleted_at IS NULL
  AND (scope = 'all' OR is_active = true)
ORDER BY created_at ASC;
```

Nếu schema KHÔNG có `scope`:

```sql
SELECT
  id,
  email,
  full_name,
  is_active,
  created_at
FROM users
WHERE tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  AND deleted_at IS NULL
ORDER BY created_at ASC;
```

---

## SAU KHI CÓ DATA

Paste kết quả vào chat → Opus MAX / Opus ERP sẽ fill bảng bên dưới.

---

## BẢNG AUDIT (chờ data)

| # | Email (mask) | Họ tên | is_active | Ngày tạo | Login lần cuối | Đề xuất |
|---|--------------|--------|-----------|----------|----------------|---------|
| — | — | — | — | — | — | Chờ data từ Letri |

---

## ACTION SAU KHI LETRI XÁC NHẬN NV NGHỈ

Chỉ làm khi Letri đánh dấu rõ user nào nghỉ. Opus ERP soạn SQL revoke, Letri tự gõ:

```sql
-- Template (Letri điền UUID vào)
UPDATE users
SET deleted_at = NOW(),
    is_active = false
WHERE id IN (
  '<uuid-1>',
  '<uuid-2>'
)
AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f';
```

---

## GHI CHÚ KỸ THUẬT

- Schema Drizzle local (`users.ts`) chỉ có: `id, tenant_id, email, phone, full_name, password_hash, is_active, default_branch_id, default_database_id, created_at`
- KHÔNG có `scope`, `last_login_at`, `deleted_at` trong Drizzle TS — nhưng prod có thể có thêm cột migration chưa sync vào TS (đã xảy ra Audit B — 4 CRITICAL drift)
- BRIEF QW4 query dùng `scope='all'` và `last_login_at` — cần verify prod thực tế
- `deleted_at` cũng không có trong Drizzle TS nhưng query WHERE `deleted_at IS NULL` → có thể lỗi nếu cột không tồn tại

---

**File tạo bởi**: Worker Sonnet 4.6 | **Ngày**: 2026-05-04
