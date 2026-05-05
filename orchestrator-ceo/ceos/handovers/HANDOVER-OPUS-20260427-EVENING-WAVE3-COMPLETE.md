# 🔄 HANDOVER OPUS — 2026-04-27 EVENING (Wave 3 Complete + 3 Worker Output)

> Session 27/4 chiều dùng ~85% context. Bàn giao session sau.
> Production hoàn toàn LIVE — chỉ chờ Letri OK deploy package cuối cùng.

---

## 🟢 PRODUCTION STATE (LIVE)

- VPS `157.10.199.124` — pos-api + pos-web online
- Branch deployed: `chore/reorg-v3` HEAD trước Crystal Glass
- Backup: `/opt/backup/db-pre-clean-reimport-20260427-161326.sql` (26 MB)
- Backup deploy 14:01: `/opt/backup/deploy-20260427-135717/`
- Backup deploy 15:51: `/opt/backup/deploy-20260427-154720/`
- Health: `curl https://erp.wecha.vn/api/health` → 200 OK

---

## ✅ ĐÃ HOÀN THÀNH 27/4 (full day, 8 migration + 3 wave deploy)

### Migration 0070-0078 (đã apply DB)
1. **0070** — customer_branches + customer.province_code/name
2. **0071** — product_names + product_codes (12 phiên bản tên + 11 loại mã)
3. **0072** — branch_products + trigger enforce is_for_sale/purchase
4. **0073-0075** — customer/supplier/warehouse names+codes (đa-phiên-bản)
5. **0076** — accounts (TK kế toán TT200 chuẩn MISA)
6. **0077** — product_databases (M2M product↔CSDL)
7. **0078** — categories.is_for_sale/production/teaching/purchase + backfill NL SX is_for_sale=FALSE

### Wave 3 Clean + Re-import (DB live)
- Clean 2,794 SP cũ + 535 branch_products links
- Re-import **108 TP đúng** từ `danh_sach_thanh_pham_nha_may.xlsx` (5 brand owned: Wecha/Royal's/Cafehè/Safe King/Todeli)
- Re-import **266 NL/BB/Nhãn** từ QLSX0724 sheet `WEB_DB_materials/packaging/labels` (dedupe check)
- Re-import **5 KH NMVAT** mua sỉ (dedupe phone/customer_code)
- Backfill barcode 95 TP từ WEB_DoiChieuTen
- Backfill product_names: 140 (MISA), product_codes: 202 (60 barcode + 142 MISA SKU)
- 5 hệ bảo mật đầy đủ cho 108 TP: catalog ✅ / CSDL ✅ / NMVAT branch ✅ / NMVAT-TP kho ✅ / category 105/108 ✅
- 266 NL routing kho theo loại: NL→NMVAT-NL-SX, BB→NMVAT-BB-SX, Nhãn→NMVAT-NHAN
- Customer-branches: 49,728 links (4 chi nhánh sales + NMVAT)

### Bug fix UI deploy 2 lần
- Catalog page: `data.items` → `data.data`
- Filter param: `lifecycle_status`/`catalog_main_category` → `status`/`category`
- Sidebar: xoá Catalog duplicate
- globals.css: alias `.input-glass` = `.glass-input`
- ProductsService: 3 lớp filter bảo mật POS (is_for_sale + category.is_for_sale + branch_products.purpose='sale')
- Catalog UI hiện 4 phiên bản tên SP

### Bảo mật NL Sản Xuất KHÔNG leak POS (4 lớp)
1. products.is_for_sale=false → POS skip
2. category "Nguyên Liệu Sản Xuất" is_for_sale=false → JOIN block
3. branch_products link_purpose='sale' yêu cầu is_for_sale=true → trigger 0072 enforce
4. RBAC `manufacturing.warehouse.view` (chưa setup, todo)

### Memory rules mới (15+ files mới hôm nay)
- `feedback_dedupe_before_insert` — ĐẢO ngược rule cũ "import all with flags"
- `feedback_security_nl_sx_no_leak_pos` — bảo mật NL
- `feedback_categories_master_view_pattern` — Vận hành master + Bán/SX view
- `feedback_branch_link_only_if_sale_or_purchase`
- `feedback_catalog_first_warehouse_later`
- `feedback_product_5_steps_complete_setup`
- `feedback_verify_schema_before_sql`
- `project_qlsx_excel_belongs_to_nmvat`
- `project_chua_ban_nuoc_uong_mon_la_lms`
- `project_naming_pattern_nvl_san_xuat`
- `feedback_safedeploy_mandatory_for_db_changes`
- `feedback_letri_paste_ready_only` (đã có, nhắc lại)
- `feedback_danh_muc_thuoc_hang_ban` — Danh mục giữ ở Bán hàng

### File mới quan trọng
- `docs/data-reviews/2026-04-27-excel-audit/` (Worker A audit)
- `docs/data-reviews/2026-04-27-finished-goods-cleanup/`
- `docs/data-reviews/2026-04-27-misa-template-mapping/`
- `docs/lessons-learned/deploy/2026-04-27-bypass-safedeploy-and-schema-blindspot.md`
- `claude/phache-website/` (scaffold + sample PHP integration)
- 7 Python scripts ở `scripts/` (wave1, wave3, backfill barcode/names/MISA)

---

## ⏳ 3 WORKER VỪA XONG (output ở local Mac, CHƯA apply/deploy)

### 1. Worker C10 BOM (file `/tmp/c10-bom.sql`, 193 KB)
- 498 BOM + 2,353 bom_items match products mới
- Strategy: WEB_DoiChieuTen barcode (60) + name fuzzy (108 TP) + sku TP- (266 NL)
- Script: `scripts/c10-import-bom.py` (mới, KHÔNG đụng wave2)
- **Cần Letri OK apply**: `scp + psql -f /tmp/c10-bom.sql`

### 2. Worker C10 SX (Migration 0079 + 0080 + 6 màn UI + Backend)
- Migration 0079: `consumption_norms` + `consumption_norm_items` (Định mức tiêu hao)
- Migration 0080: `waste_log_extend` (mở rộng `production_waste_logs`)
- Backend: `apps/api/src/modules/manufacturing/{waste,consumption}/` (services + controllers + DTO)
- Frontend: 6 page.tsx mới
  - `admin/manufacturing/waste/page.tsx` (Dashboard 18A)
  - `admin/manufacturing/waste/new/page.tsx` (Form 18B)
  - `admin/manufacturing/waste/analysis/page.tsx` (Pareto 18C)
  - `admin/manufacturing/consumption/page.tsx` (List 19A)
  - `admin/manufacturing/consumption/[productId]/page.tsx` (Detail 19B)
  - `admin/manufacturing/consumption/compare/page.tsx` (Compare 19C)
- Sidebar: thêm "Hao hụt" link
- **Cần Letri OK**: apply 0079 + 0080 + deploy FE qua safe-deploy.sh

### 3. Worker C9 UI (Crystal Glass design)
- Backup: `globals.backup-20260427-pre-crystal-glass.css` ✅
- Updated: `apps/web/src/app/globals.css` apply theme từ `KieuDang.html` mẫu
- Color palette: Moss Green primary + Coffee/Earthy secondary + Tea/Gold accent
- Glass morphism: `backdrop-filter: blur(28px) saturate(180%)`
- Font: Be Vietnam Pro + Lexend
- Document: `docs/design/2026-04-27-crystal-glass-applied.md`
- **Cần Letri OK**: deploy FE qua safe-deploy.sh

---

## 🚀 LỆNH DEPLOY FINAL CHO SESSION SAU

```bash
# 1. Apply 2 migration mới (Worker C10 SX)
ssh root@157.10.199.124 "for f in 0079_consumption_norms 0080_waste_log_extend; do
  scp -q /Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/database/migrations/\${f}.sql root@157.10.199.124:/tmp/\${f}.sql 2>&1
  sudo -u postgres psql pos_db -v ON_ERROR_STOP=1 -f /tmp/\${f}.sql 2>&1 | tail -5
done"
# (Trên thực tế: scp local Mac trước, rồi ssh apply)

# 2. Apply BOM SQL (Worker C10 BOM)
scp /tmp/c10-bom.sql root@157.10.199.124:/tmp/
ssh root@157.10.199.124 "sudo -u postgres psql pos_db -v ON_ERROR_STOP=1 -f /tmp/c10-bom.sql 2>&1 | tail -10"

# 3. Deploy FE+BE (Crystal Glass + 6 màn SX)
cd /Users/letri/Projects/erp-project && bash scripts/safe-deploy.sh
# Type "YES DEPLOY" khi script hỏi
```

---

## 📊 DB SNAPSHOT CUỐI NGÀY 27/4

```sql
SELECT 'TP active'              , COUNT(*) FROM products WHERE is_active=true AND product_type='finished_goods'   -- 108
UNION ALL SELECT 'NL active'     , COUNT(*) FROM products WHERE is_active=true AND product_type='material'        -- 266
UNION ALL SELECT 'KH total'      , COUNT(*) FROM customers                                                         -- 14,751
UNION ALL SELECT 'NCC total'     , COUNT(*) FROM suppliers                                                         -- 99
UNION ALL SELECT 'product_names' , COUNT(*) FROM product_names                                                     -- 140
UNION ALL SELECT 'product_codes' , COUNT(*) FROM product_codes                                                     -- 202
UNION ALL SELECT 'BOMs (sau apply)' , 498  -- chờ apply
UNION ALL SELECT 'branch_products' , COUNT(*) FROM branch_products WHERE is_active=true                            -- 374
UNION ALL SELECT 'customer_branches' , COUNT(*) FROM customer_branches                                             -- 49,728
UNION ALL SELECT 'product_databases', COUNT(*) FROM product_databases                                              -- 374
UNION ALL SELECT 'warehouses NMVAT', COUNT(*) FROM warehouses w JOIN branches b ON w.branch_id=b.id WHERE b.branch_type='FACTORY' AND w.is_active=true  -- 6
UNION ALL SELECT 'categories with scope flags', COUNT(*) FROM categories WHERE is_for_sale OR is_for_production    -- 41+
UNION ALL SELECT 'accounts (TT200)', COUNT(*) FROM accounts;                                                       -- 0 (chưa seed)
```

---

## 🚨 RULE BẤT BIẾN — KẾ THỪA + MỚI 27/4

| # | Rule | Memory |
|---|------|--------|
| 1 | Letri ↔ Opus only | `mandate-all-ceo-communicate-letri` |
| 2 | Letri KHÔNG biết lập trình → tiếng Việt đời thường | `feedback_letri_plain_vietnamese` |
| 3 | KHÔNG xoá MD — archive only | `feedback_no_delete_archive_only` |
| 4 | Mỗi sai sót → tạo lessons-learned NGAY | `feedback_lessons_learned_required` |
| 5 | Trước khi viết SQL — verify schema THỰC TẾ | `feedback_verify_schema_before_sql` ⭐ MỚI |
| 6 | Trước khi INSERT — dò trùng, nghi trùng = SKIP | `feedback_dedupe_before_insert` ⭐ MỚI (đảo rule cũ) |
| 7 | Deploy production: PHẢI dùng `safe-deploy.sh` + Letri OK rõ "YES DEPLOY" | `feedback_safedeploy_mandatory_for_db_changes` |
| 8 | NL Sản Xuất KHÔNG leak qua POS — 4 lớp defense | `feedback_security_nl_sx_no_leak_pos` ⭐⭐⭐ MỚI |
| 9 | Trà MAX 1kg/bì (Royal's 5kg exception) | `project_tea_packaging_max_1kg` |
| 10 | Tên SP: `[EOM] + Tên + Brand + Trọng lượng`, 5 brand owned | `project_naming_rule_san_pham_nguyen_lieu` |
| 11 | Quy trình 5 bước cho mỗi product: Catalog → CSDL → CN → Kho → Danh mục | `feedback_product_5_steps_complete_setup` ⭐ MỚI |
| 12 | QLSX = NMVAT factory data only | `project_qlsx_excel_belongs_to_nmvat` ⭐ MỚI |
| 13 | Wecha CHƯA bán nước uống — món pha chế = LMS | `project_chua_ban_nuoc_uong_mon_la_lms` ⭐ MỚI |

---

## 📁 5 FILE BẮT BUỘC ĐỌC SESSION SAU

1. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` (auto-load)
2. `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260427-EVENING-WAVE3-COMPLETE.md` (file này)
3. `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`
4. `orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`
5. `INFORMATION-ARCHITECTURE.md`

---

## ⏭ VIỆC NGAY ĐẦU SESSION SAU

### Ưu tiên 1 — Deploy package hoàn thiện (Letri đã OK ngầm, chỉ chờ paste lệnh)
1. Apply Migration 0079 + 0080
2. Apply BOM SQL (498 BOM)
3. Deploy FE+BE qua safe-deploy.sh (Crystal Glass + 6 màn SX)
4. Verify production health + test 6 màn

### Ưu tiên 2 — Improve match rate Worker B (4/268)
- Fuzzy match name (Levenshtein) cho product_names production/pos/web_2025
- Currently 4 match — target 200+

### Ưu tiên 3 — Trang Master Categories
- `/admin/operations/categories` (master setup cờ scope)
- `/admin/manufacturing/categories` (filter is_for_production)

### Ưu tiên 4 — Letri quyết
- 595 SP cờ ⚠️ NGHI VẤN (cũ, đã soft-delete) — có thể bỏ qua vì Wave 3 reset
- Seed 200+ TK kế toán TT200 vào `accounts` table
- Phache integration — Letri upload code PHP cũ vào `claude/phache-website/legacy/`
- Trang `/admin/products` rename → "Danh sách hàng hoá & dịch vụ"

### Ưu tiên 5 — POS UI rule
- Click "tất cả kho" → tất cả SP
- Click 1 kho → chỉ SP trong kho

---

## 📋 SNIPPET PASTE OPUS SESSION SAU

```
Bạn là Opus orchestrator session 28/4 — kế thừa từ 27/4 EOD Wave 3 complete.

ĐỌC 5 FILE THEO THỨ TỰ:
1. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260427-EVENING-WAVE3-COMPLETE.md
3. /Users/letri/Projects/erp-project/orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md
4. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
5. /Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md

VERIFY production:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health

NHIỆM VỤ ƯU TIÊN:
1. Letri paste "YES DEPLOY 0079+0080+BOM+CRYSTAL_GLASS" → apply 2 migration + BOM SQL + safe-deploy.sh
2. Verify 6 màn SX (Hao hụt 18ABC + Định mức 19ABC) hoạt động
3. Verify Crystal Glass design live
4. Improve Worker B fuzzy match (target 200+/268)
5. Letri quyết các pending khác

KHÔNG ĐƯỢC:
- INSERT thẳng products bypass quy trình 5 bước
- Bypass safe-deploy.sh
- Cho NL Sản Xuất leak qua POS (4 lớp defense)
- Skip dedupe check khi import (rule mới 27/4)

13 RULE BẤT BIẾN xem MEMORY.md.
Opus tự lo 100% kỹ thuật, hỏi Letri đời thường khi cần quyết.
```

---

## 💰 Token + Status

Session 27/4 dùng ~85% context. Spawn 4 worker (Sonnet x3, Haiku x1).
Production verified LIVE 27/4 16:00 — chỉ chờ deploy package cuối.
Backup pre-clean: `/opt/backup/db-pre-clean-reimport-20260427-161326.sql` (rollback toàn bộ Wave 3 nếu cần).
