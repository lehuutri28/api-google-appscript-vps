# HANDOVER — Crystal Glass Mega Deploy 25/4/2026

## Tóm tắt
- Deploy branch: `feat/c9-crystal-glass-batch-2`
- Branches gộp: 17 (POS routes P0/P2, FE polish 11 nhánh, Catalog Phase 1, MISA export full + schema final, Wizard sweep, MFG polish, LMS sweep, light tint, extra modules)
- Commits delta vs `deploy/wave-2-20260424`: 143
- Files thay đổi: ~370 (BE 35 + FE 280 + migrations 14 + docs)
- Migrations apply VPS: 13/14 OK (0056-0058, 0060-0067, 0068 patched, 0069). 0059 SKIP do constraint mismatch (thay thế bằng 0068).
- BUILD_ID web: `0LP1-zDdjntAq70vDKqLN`
- API dist: `/opt/pos-system/apps/api/dist/main.js`
- Smoke test: 24/24 endpoint pass HTTP 200

## Backups
- Folder: `/opt/pos-system.old-pre-crystal-glass-mega-20260425-191724` (1.5G)
- Env: `/opt/backup/env-pre-crystal-mega-20260425-191724.env`
- DB tables: `/opt/backup/db-pre-crystal-mega-20260425-191724.sql` (5.5M, 6 tables)

## Migration patches áp dụng tại runtime
- `0068`: thay `WHERE deleted_at IS NULL` -> `WHERE 1=1` (products table chưa có deleted_at). File patched lưu ở VPS `/tmp/0068_patched.sql`. Cần fix về source repo.
- `0056`: phần UPDATE deleted_at ở migration fail nhưng schema columns đã tạo OK (lifecycle_note, is_for_sale/teaching/purchase/production, allow_*).

## Phân loại catalog
- 2013 products đã được phân loại vào 11 enum hợp lệ (GOODS_VAT_TRADING, MATERIAL_PRODUCTION, MACHINE_VAT_*, TOOL_VAT_*, COURSE, SERVICE, OTHER...) — 0 NULL.

## Risk còn lại
1. Migration 0059 chưa apply — không cần (replaced by 0068). Cần đánh dấu 0059 deprecated.
2. Migration 0068 dùng patch tạm thời — TODO: fix source `WHERE deleted_at IS NULL` -> bỏ điều kiện hoặc dùng `WHERE COALESCE(deleted_at, NULL) IS NULL`.
3. `feat/c4-misa-schema-final-20260425` worker (Opus-1) đã merge — KHÔNG xoá branch worker.
4. Stash queue local 21 entries — giữ nguyên làm safety net.

## Branch deleted_at fix
Đã có sẵn từ commit `bdd5c75` chuỗi auth-polish (branches.remove FK fallback). Kiểm tra bằng `/admin/databases` (200 OK).

## Endpoints smoke 200 (24)
/api/health /pos /admin /admin/manufacturing /admin/manufacturing/{mrp,cost,maintenance,warehouse/wip,warehouse/raw,stock-movements,qc,sop,rnd,shifts,schedule,planning-remaining} /admin/catalog /admin/catalog/new /admin/lms/students /admin/databases /admin/orders /admin/finance /admin/finance/misa-export /admin/manufacturing/orders/new

## TODO next session
- [ ] Test login + chatbot nội bộ + flow POS bán → in bill (smoke chỉ HTTP, chưa journey)
- [ ] Fix source migration 0068 deleted_at predicate
- [ ] Mark 0059 as deprecated (rename `.skip` hoặc thay nội dung)
- [ ] Tag `deploy/mega-20260425` cho deploy branch
- [ ] Copy 8 migration MISA mới vào FnB v3 nếu cần đồng bộ schema
- [ ] Letri verify visual: catalog page, MISA export UI, POS history/return/devices/data-management
