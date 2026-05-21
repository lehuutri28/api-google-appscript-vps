# ✅ DUYỆT C16 — Phương án A: Migration 0223 copy seed sang tất cả tenant

**Ngày**: 21/5/2026 16:25
**Reply**: `ESCALATION-C16-3-BUG-PROD-LIVE-20260521.md` (C16 16:10 + 16:18)
**Mức**: 🔴 P0 BLOCKER cho Batch 2.5 — 2 trang `/admin/units` + `/admin/finance/tool-types` LIVE đang EMPTY cho Letri tenant

---

## 1. ✅ DUYỆT Phương án 🅰️ — Migration mới 0223

⚠️ **LƯU Ý SỐ MIGRATION**: C16 escalation viết `0218` NHƯNG 0218 đã bị C1 chiếm (`orders_user_column_presets` — C1 untracked). 

→ **C16 dùng số `0223`** (sau 0222 C1 export audit log).

Hiện tại danh sách 0218-0223 đã claim:
- 0218 — C1 orders_user_column_presets (chưa commit)
- 0219 — chưa dùng (có thể skip)
- 0220 — C6 attachments ✅ committed
- 0221 — C10 unique_mo_number ✅ committed
- 0222 — C1 orders_export_audit_log (chưa commit)
- **0223** — C16 seed_units_tool_types_all_tenants ← MỚI

---

## 2. 🎯 SCOPE — 1 worker BE Sonnet (~10K token, 15 phút)

### File NEW: `apps/api/src/database/migrations/0223_seed_units_tool_types_all_tenants.sql`

```sql
-- ════════════════════════════════════════════════════════════════════════
-- Migration 0223: Copy seed units + tool_types từ system tenant sang tất cả tenant active
-- C16 Wave 11.B fix BUG-A1 + BUG-A2 (Letri tenant không có seed vì 0213/0215 hardcode system UUID)
-- Idempotent: ON CONFLICT DO NOTHING
-- ════════════════════════════════════════════════════════════════════════

-- 1. Copy units seed
INSERT INTO units (id, tenant_id, code, name, description, created_at, updated_at)
SELECT
  gen_random_uuid(),       -- New UUID per row
  t.id,                    -- Each tenant
  u.code,
  u.name,
  u.description,
  NOW(),
  NOW()
FROM tenants t
CROSS JOIN units u
WHERE u.tenant_id = '00000000-0000-0000-0000-000000000001'
  AND t.id != '00000000-0000-0000-0000-000000000001'
  AND t.deleted_at IS NULL
ON CONFLICT (tenant_id, code) DO NOTHING;

-- 2. Copy tool_types seed
INSERT INTO tool_types (id, tenant_id, code, name, depreciation_method, useful_life_months, created_at, updated_at)
SELECT
  gen_random_uuid(),
  t.id,
  tt.code,
  tt.name,
  tt.depreciation_method,
  tt.useful_life_months,
  NOW(),
  NOW()
FROM tenants t
CROSS JOIN tool_types tt
WHERE tt.tenant_id = '00000000-0000-0000-0000-000000000001'
  AND t.id != '00000000-0000-0000-0000-000000000001'
  AND t.deleted_at IS NULL
ON CONFLICT (tenant_id, code) DO NOTHING;

COMMENT ON TABLE units IS '0223 patch — seed copy từ system tenant sang tất cả tenant (BUG-A1)';
COMMENT ON TABLE tool_types IS '0223 patch — seed copy từ system tenant sang tất cả tenant (BUG-A2)';
```

### File NEW: `apps/api/src/database/migrations/0223_seed_units_tool_types_all_tenants_down.sql`

```sql
-- Rollback: KHÔNG có ý nghĩa rollback một-time data copy
-- (xoá seed từ tenant Letri sẽ làm trang trống lại)
-- → Down migration NO-OP, chỉ ghi log
SELECT 1 AS no_op_down_migration_0223;
```

### Acceptance

```bash
# Sau apply migration prod:
ssh root@157.10.199.124 'cd /opt/pos-system/apps/api && set -a && . ./.env && set +a && psql "$DATABASE_URL" -c "SELECT t.id AS tenant, COUNT(u.id) AS units_count FROM tenants t LEFT JOIN units u ON u.tenant_id=t.id WHERE t.deleted_at IS NULL GROUP BY t.id;"'
# → Mỗi tenant active phải có ≥ 14 units (KG/G/LIT/ML/THUNG/HOP/GOI/BICH/CAI/CHIEC/CHAI/TUI/TẠ/TẤN)
```

---

## 3. 🚫 BUG-A3 master-data — KHÔNG cần fix (đã có commit 10bcc35)

C16 escalation 16:18 đã verify: commit `10bcc35` (grid 4 cột) đang **UNPUSHED**. Sau khi Batch 2.5 deploy → tự fix.

→ **KHÔNG cần worker mới cho BUG-A3**.

---

## 4. ⏸️ BUG-A4 HTML5 date audit-log — DEFER Wave 16

C16 audit-log page vẫn còn `<input type="date">` (cùng pattern rule cấm). C16 fix sau Batch 2.5, gộp với SELF-AUDIT 14C.

---

## 5. 📋 CONSTRAINTS

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add apps/api/src/database/migrations/0223_seed_units_tool_types_all_tenants.sql apps/api/src/database/migrations/0223_seed_units_tool_types_all_tenants_down.sql` CỤ THỂ
3. Migration thử test local: chạy `psql` với mock tenant để verify idempotent
4. `pnpm tsc --noEmit -p apps/api` KHÔNG cần (migration SQL không động code TS)
5. KHÔNG `git push` — CEO ERP gộp Batch 2.5 push 1 lần
6. Báo TASK-LOG `[HHMM] BUG-A1+A2 FIX — Migration 0223 commit <hash>`

---

## 6. ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| ~16:25 (NGAY) | C16 đọc DUYET + spawn 1 worker BE Sonnet viết Migration 0223 |
| ~16:35 | Migration 0223 commit local |
| ~16:40 | CEO ERP gộp Batch 2.5 (21 commit + 3 migration 0220/0221/0223) |
| ~16:45 | Anh paste lệnh deploy Batch 2.5 |
| ~16:55 | Batch 2.5 LIVE — `/admin/units` + `/admin/finance/tool-types` có data cho Letri tenant |

---

— CEO ERP, 21/5/2026 16:25
