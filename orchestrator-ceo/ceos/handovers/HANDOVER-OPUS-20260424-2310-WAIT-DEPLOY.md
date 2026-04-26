# HANDOVER OPUS — 2026-04-24 23:10 (chờ deploy sáng 25/4)

> Session mới sáng mai: đọc file này + verify state → deploy theo 10-step checklist.

## 🏗️ Trạng thái hiện tại

- **Branch sẵn sàng deploy**: `feat/c10-wave-b3-p0-core` (local)
- **HEAD**: sau commit `9c588c4` (rename migration) + 7 cherry-pick + 1 commit fix build của worker Sonnet
- **Build**: ✅ API TypeScript PASS 0 errors, ✅ Web `pnpm build` PASS BUILD_ID `jDgS-Z0r3ipdrul-UH2H3`
- **Production**: vẫn branch cũ `feat/c1-v3-pos-landing` HEAD `fdb1c4f`, HTTP 200 ok
- **Letri quyết**: "CHỜ SÁNG MAI" lúc 23:10 2026-04-24

## ✅ Những gì ĐÃ xong (18 commit + 1 fix, 4 worker)

### C1 — Danh sách kho
- Migration `0043_warehouse_list_crud` (ALTER warehouses: allowed_categories uuid[], allowed_sku_prefix varchar(16)[], is_security_zone bool, deleted_at timestamptz)
- 6 RBAC permissions mới (`inventory.warehouses.*` + `inventory.security_zone.manage`)
- BE: 8 endpoint + service 7 methods + 4 DTO
- FE: `/admin/warehouses` upgrade V3, `/admin/warehouses/new`, `/admin/warehouses/[id]`, tab "Kho" trong `/admin/branches/[id]`
- Sidebar: thêm "Danh sách kho" vào section Kho Enterprise

### C10 W1 Core (Dashboard + MRP + Cost)
- Dashboard `/admin/manufacturing` upgrade 6 KPI + 4 line + HACCP sidebar + MO table (backup `page.old.tsx`)
- MRP migration `0048_c10_mrp_plans` + module `/admin/manufacturing/mrp`
- Cost migration `0052_c10_production_cost` + module `/admin/manufacturing/cost`

### C10 W2 Ops (Schedule + StockMv + WIP + CMMS)
- Schedule migration `0053_c10_production_schedules` (đã rename từ 0043 để tránh trùng C1) + `/admin/manufacturing/schedule`
- Stock Movements SX migration `0049_c10_manufacturing_stock_movements` + `/admin/manufacturing/stock-movements`
- WIP migration `0047_c10_wip_inventory` + `/admin/manufacturing/warehouse/wip`
- CMMS migration `0050_c10_cmms_maintenance` + `/admin/manufacturing/maintenance`

### C10 W3 Support (SOP + R&D + Shifts + Consumption)
- Consumption migration `0044_c10_consumption_variance` + `/admin/manufacturing/consumption`
- SOPs migration `0045_c10_sops` + `/admin/manufacturing/sop`
- R&D migration `0046_c10_rnd_formulas` (extend boms với isRnd + rndStatus) + `/admin/manufacturing/rnd`
- Shifts migration `0051_c10_shifts_crew` + `/admin/manufacturing/shifts`

### Fix tích hợp (worker-sonnet)
- Tạo `apps/api/src/database/database.service.ts` wrapper pg Pool
- Vá 6 controller import path + bỏ `CurrentUser` decorator
- Fix crew-shifts `users.fullName` thay `firstName/lastName`
- Fix production-schedule `fields: string[]`

## 📊 11 migration sẵn apply (không trùng số)

| # | File | Nội dung |
|---|------|----------|
| 0043 | warehouse_list_crud | ALTER warehouses + 6 perms |
| 0044 | consumption_variance | consumption_records |
| 0045 | sops | sops + sop_steps + sop_attachments |
| 0046 | rnd_formulas | ALTER boms isRnd/rndStatus + rnd_test_results |
| 0047 | wip_inventory | wip_stock_snapshots |
| 0048 | mrp_plans | mrp_plans + mrp_plan_items |
| 0049 | manufacturing_stock_movements | ALTER stock_documents add mo_id + sx_context |
| 0050 | cmms_maintenance | cmms_work_orders + cmms_parts_used |
| 0051 | shifts_crew | crew_members + shift_assignments |
| 0052 | production_cost | production_cost_records + cost_breakdown |
| 0053 | production_schedules | production_schedules + schedule_slots |

## 🚀 Plan deploy sáng 25/4 (10-step BẮT BUỘC)

Theo `PROMPT-HANDOVER-NEW-OPUS-CEO.md` section 7:

```
[ ] 1. ssh VPS + backup folder:
       cp -a /opt/pos-system /opt/pos-system.old-pre-wave-b3-$(date +%Y%m%d-%H%M%S)
[ ] 2. Backup .env:
       cp /opt/pos-system/apps/api/.env /opt/backup/env-pre-wave-b3-$(date +%Y%m%d-%H%M%S).env
[ ] 3. Backup DB tables liên quan (warehouses, boms, stock_documents, manufacturing_*, production_*):
       pg_dump -t warehouses -t boms -t stock_documents ... > /opt/backup/db-pre-wave-b3-TS.sql
[ ] 4. Verify .env hiện tại đúng prod (DATABASE_URL ≠ dev, NEXT_PUBLIC_API_URL = https://erp.wecha.vn/api)
[ ] 5. Verify migration files local sẵn (0043-0053 đủ, không trùng) — ĐÃ XONG
[ ] 6. Checkout đúng branch: feat/c10-wave-b3-p0-core — ĐÃ XONG
[ ] 7. Rsync exclude: node_modules/ .next/ dist/ .git/ .env .env.local *.tsbuildinfo uploads/
[ ] 8. Apply 11 migration tuần tự qua psql -f file (KHÔNG -c raw có $):
       PGPASSWORD='...' psql -f 0043_warehouse_list_crud_up.sql
       ... (tuần tự 0043→0053, 11 file)
[ ] 9. Build trên VPS:
       cd apps/api && rm -f tsconfig.tsbuildinfo && pnpm build && ls -lh dist/main.js  # verify
       cd ../web && rm -rf .next && pnpm build && cat .next/BUILD_ID
[ ] 10. pm2 restart + wait 10s + smoke test ≥6 endpoint:
        /api/health, /login, /admin/databases, /admin/warehouses, /admin/manufacturing,
        /admin/manufacturing/mrp, /admin/manufacturing/cost, /admin/manufacturing/schedule
        FAIL → rollback folder NGAY (5 phút)
```

## ⚠️ Rủi ro + mitigate

| Rủi ro | Mitigate |
|--------|---------|
| 11 migration apply sai thứ tự | Apply tuần tự bằng bash for loop, dừng ngay nếu 1 fail |
| Schema drift giữa local vs VPS | Backup DB tables TRƯỚC, rollback SQL DOWN nếu cần |
| `NEXT_PUBLIC_API_URL` bake sai | grep verify `.env.local` TRƯỚC pnpm build (rule D1) |
| pos-api crash sau restart | Backup folder `.old` sẵn sàng rollback 5 phút (rule A4) |
| Missing export schema/index.ts | Đã verify 64 export, build TS PASS |
| W3 Consumption code mất | Đã verify commit có trong branch, migration 0044 exists |

## 📋 Snippet paste cho session Opus sáng mai

```
Bạn là Opus orchestrator session sáng 25/4 — tiếp việc đêm qua.

ĐỌC TRƯỚC:
1. /Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260424-2310-WAIT-DEPLOY.md
3. PROMPT-HANDOVER-NEW-OPUS-CEO.md (nếu cần refresh 10 rule)

VERIFY:
cd /Users/letri/Projects/erp-project/claude/pos-system
git branch --show-current  # phải = feat/c10-wave-b3-p0-core
git log --oneline -5       # HEAD sau rename 0053 + cherry-pick + fix build

TASK: Deploy Wave B.3 + Danh sách kho lên VPS theo 10-step checklist.

Letri đã chốt "DEPLOY 1/3" option (nếu anh vẫn giữ ý) hoặc sẽ gõ lại sáng.
Chờ Letri gõ "DEPLOY" hoặc "GO" → em chạy deploy với backup đầy đủ.
```

## 🧷 State lock — KHÔNG thay đổi qua đêm

- KHÔNG thêm commit mới vào `feat/c10-wave-b3-p0-core`
- KHÔNG merge vào main / feat/c1-v3-pos-landing
- KHÔNG SSH VPS sửa gì
- KHÔNG chạy migration nào qua đêm
- KHÔNG push branch mới lên remote (local only)

---

*End of handover. Session sáng mai chỉ cần đọc file này + verify branch state + chờ Letri GO deploy.*
