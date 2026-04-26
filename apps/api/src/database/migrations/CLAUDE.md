# CLAUDE.md — Database Migrations

> ⚠️ **Folder này CHỈ chứa doc.** Code thật ở `claude/pos-system/apps/api/...` (gitignored).
> Khi làm việc với code → cd vào pos-system. File này là rule/gotcha, không phải implementation.


> Đây là module SHARP EDGE DATA. Migration sai = mất data production.

---

## Cảnh báo

🔴 Mọi file ở đây được apply TRỰC TIẾP lên production database.

**Bug = corrupt data, downtime, mất irrecoverable data.**

---

## Rules áp dụng

- [Rule 03: Database (Drizzle 0.38)](../../../../../.claude/rules/03-database-drizzle.md)
- [Rule 12: DevOps/CI](../../../../../.claude/rules/12-devops-cicd.md) — Pre-deploy migration
- [Runbook: Deploy production](../../../../../docs/runbooks/deploy-production.md)
- [Runbook: Rollback](../../../../../docs/runbooks/rollback-procedure.md)

---

## 🔴 Quy tắc đặc biệt — CHỈ áp dụng Database Migrations

> **CẢNH BÁO: Migration sai = data loss production không thể recover. Đọc kỹ trước khi tạo bất kỳ file SQL nào.**

1. **Mọi migration PHẢI có `.down.sql`** để rollback — không có down.sql = KHÔNG được merge. Tên file: `NNNN_slug.down.sql` bên cạnh `NNNN_slug.sql`
2. **Số migration PHẢI claim trong `MIGRATION_REGISTRY.md` TRƯỚC khi viết SQL** — đọc số tiếp theo từ registry, ghi row `status: pending`, rồi mới tạo file. Tránh trùng số như incident WAVE 2 (0036-0039).
3. **Expand-contract pattern** cho schema change lớn: (1) expand = thêm column/table mới, (2) deploy code đọc cả 2, (3) contract = xóa cũ. Không làm breaking change 1 bước.
4. **KHÔNG sửa migration đã merge vào main** — nếu cần fix, tạo migration mới. Migration đã merge = immutable history.
5. **Migration có `DROP TABLE`/`DROP COLUMN`** phải comment `-- KHẲNG ĐỊNH: <lý do>` + Letri OK trước khi merge.

**Tham chiếu bắt buộc đọc trước khi tạo migration:**
- [Rule 03 — Database Drizzle](../../../../../.claude/rules/03-database-drizzle.md) — Drizzle ORM patterns
- [Skill: database-migration](../../../../../.claude/skills/database-migration/SKILL.md) — Migration patterns chi tiết
- [MIGRATION_REGISTRY.md](../../../../../docs/plans/MIGRATION_REGISTRY.md) — Danh sách migration + số tiếp theo

---

## Constraints CỨNG

- ✅ Mọi migration `XXXX_*.sql` BẮT BUỘC có `XXXX_*.down.sql` tương ứng
- ✅ Naming: `<sequence>_<verb>_<noun>.sql` (vd: `0042_add_index_orders_tenant.sql`)
- ✅ Index lớn: `CREATE INDEX CONCURRENTLY` (không block traffic)
- ✅ DROP COLUMN: chia 2 migration cách 1 release (1: nullable, 2: drop)
- ✅ ALTER COLUMN type: dùng intermediate column + UPDATE + swap
- ❌ KHÔNG `DROP TABLE` mà không có comment `-- KHẲNG ĐỊNH: <lý do>`
- ❌ KHÔNG `TRUNCATE` ở migration
- ❌ KHÔNG `DELETE FROM` không có WHERE
- ❌ KHÔNG embed data migration phức tạp trong schema migration → tách riêng

---

## Patterns

### Add column (safe)

```sql
-- 0042_add_phone_to_users.sql
ALTER TABLE users ADD COLUMN phone TEXT;

-- 0042_add_phone_to_users.down.sql
ALTER TABLE users DROP COLUMN phone;
```

### Add NOT NULL column (multi-step)

```sql
-- Step 1: 0043_add_country_nullable_to_users.sql
ALTER TABLE users ADD COLUMN country TEXT;

-- Step 2: 0044_backfill_country_users.sql (data migration)
UPDATE users SET country = 'VN' WHERE country IS NULL;

-- Step 3: 0045_make_country_not_null.sql
ALTER TABLE users ALTER COLUMN country SET NOT NULL;
ALTER TABLE users ALTER COLUMN country SET DEFAULT 'VN';
```

### Add index (CONCURRENTLY)

```sql
-- 0046_add_index_orders_status.sql
-- IMPORTANT: cannot run in transaction, use CONCURRENTLY for production
CREATE INDEX CONCURRENTLY IF NOT EXISTS orders_tenant_status_idx 
  ON orders(tenant_id, status) 
  WHERE deleted_at IS NULL;

-- 0046_add_index_orders_status.down.sql
DROP INDEX CONCURRENTLY IF EXISTS orders_tenant_status_idx;
```

### Rename column (multi-step, super safe)

```sql
-- Step 1: 0047_add_full_name_users.sql
ALTER TABLE users ADD COLUMN full_name TEXT;
UPDATE users SET full_name = name;
-- Deploy code that writes both columns

-- Step 2 (next release): 0048_drop_name_users.sql
ALTER TABLE users DROP COLUMN name;
```

---

## Workflow khi tạo migration mới

1. **Generate**: `pnpm db:generate` (Drizzle)
2. **Review SQL** generated thật kỹ
3. **Tạo file .down.sql** thủ công nếu Drizzle không gen
4. **Test trên staging** ≥ 24 giờ
5. **Backup production** ngay trước migration
6. **Apply** với `pnpm db:migrate`
7. **Verify** schema với `\d <table>` trong psql

---

## Pre-deploy checklist

- [ ] Migration đã test trên staging 24h
- [ ] `.down.sql` rollback đã test (apply → rollback → apply lại)
- [ ] Backup production < 1 giờ trước
- [ ] Estimate downtime nếu có (long-running migration)
- [ ] Communicate maintenance window nếu cần
- [ ] On-call sẵn sàng monitor

---

## Long-running migration

Migration > 5 phút → cần plan đặc biệt:

1. **Chia nhỏ**: thay vì `UPDATE 1M rows`, chia batch 10K
2. **Background job**: cho data migration chạy job chứ không trong migration
3. **Maintenance window**: nếu LOCK TABLE bắt buộc

```sql
-- Example: backfill batch
DO $$
DECLARE
  batch_size INT := 10000;
  rows_affected INT;
BEGIN
  LOOP
    UPDATE users 
    SET full_name = name 
    WHERE id IN (
      SELECT id FROM users WHERE full_name IS NULL LIMIT batch_size
    );
    
    GET DIAGNOSTICS rows_affected = ROW_COUNT;
    EXIT WHEN rows_affected = 0;
    
    -- Pause để giảm load
    PERFORM pg_sleep(1);
  END LOOP;
END $$;
```

---

## Common pitfalls

- Drop column ngay lập tức → app cũ vẫn query → 500 error
- Add NOT NULL không default + table to → table lock dài
- Index thường (không CONCURRENTLY) → block writes
- Forget `.down.sql` → không rollback được
- Migration mất 10 phút → CI timeout, deploy fail giữa chừng
- Foreign key add với data lớn → lock cả 2 table

---

## Recovery

Nếu migration fail giữa chừng:
1. **STOP** mọi deploy mới
2. Check `drizzle_migrations` table xem đến đâu
3. Manual rollback bằng `.down.sql` của migration fail
4. Verify schema state
5. Fix migration script
6. Re-test trên staging
7. Re-deploy

Nếu corrupt data: restore từ backup (xem [database-restore runbook](../../../../../docs/runbooks/database-restore.md)).

---

## Liên hệ
Migration fail production: ping Trí + ops NGAY.
