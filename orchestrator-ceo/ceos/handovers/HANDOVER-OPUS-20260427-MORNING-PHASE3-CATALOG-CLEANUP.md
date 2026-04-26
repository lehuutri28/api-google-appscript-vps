# 🔄 HANDOVER OPUS — 2026-04-27 sáng → Giai đoạn 3 (Catalog & Inventory Cleanup)

> Session mới paste snippet cuối + đọc 5 file kế thừa → tiếp việc.
> Letri đã ngưng hôm 26/4 EOD + sáng 27/4 dạy 3 chỉ đạo lớn về quy trình Vận Hành.

---

## 🟢 PRODUCTION STATE

- VPS `157.10.199.124` — pos-api + pos-web online, HTTP 200
- Branch deployed: `feat/wave-1-2-security` (pos-system) — HEAD `94e0fd8`
- Wave 1.1 + 1.2 LIVE: Helmet + Rate Limit + Refresh Revoke + Audit + TS Strict + CORS env
- Backup: `/opt/pos-system.old-20260426-173754` + `/opt/backup/deploy-20260426-173754/`

---

## 🚨 3 CHỈ ĐẠO MỚI CỦA LETRI 27/4 (BẮT BUỘC làm Giai đoạn 3)

### 1. CSDL — chỉ giữ `VUA AN TOÀN 2026`
- Archive (KHÔNG xoá): tất cả CSDL khác (HTTM, TCT cũ)

### 2. Chi nhánh — chỉ giữ 5 (theo screenshot Letri đưa)
| Code | Tên | Loại |
|------|-----|------|
| CT | Chi Nhánh Cần Thơ | bán + dạy |
| DN | Chi Nhánh Đà Nẵng | bán + dạy |
| HN | Chi Nhánh Hà Nội | bán + dạy |
| HCM | Chi Nhánh HCM | bán + dạy |
| **NMVAT** | **Nhà Máy Vua An Toàn – Xã Bà Điểm (HCM)** | ⭐ DUY NHẤT có sản xuất |

→ 4 chi nhánh chỉ BÁN + DẠY (không SX). Chỉ NMVAT có dây chuyền.

### 3. Quy trình + POS visibility
- **Quy trình thiết lập (4 bước):** CSDL → Chi Nhánh → trong Vận Hành tạo Kho → assign Hàng vào Kho cụ thể
- **POS chỉ hiển thị SP có inventory > 0 trong KHO của chi nhánh đó** (không show all)
- **64 kho hiện tại → ~30 kho thật:**
  - Mỗi chi nhánh: 5 kho cơ bản (Hàng/NL Pha Chế/NL Dạy/Dụng Cụ/Máy Móc)
  - Riêng NMVAT thêm 5 kho SX (NL/Bao Bì/WIP/TP/Máy Móc CSVC)
  - Xoá 20 kho PROD_* dư ở 4 chi nhánh không sản xuất

📚 **Wiki đầy đủ:** `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`
🧠 **Memory:** `~/.claude/.../memory/project_pos_visibility_per_branch.md` (auto-load mọi session)

---

## 🔌 STATE THẬT (verified SSH 27/4) — Opus mới KHÔNG cần re-query

### CSDL (databases table)
- ✅ `VUA AN TOÀN 2026` — active
- 🗄 2 CSDL khác đã `is_active=false` (archive sẵn)
→ **Bước 2 phần CSDL: KHÔNG cần làm gì**

### Branches (7 rows, schema KHÔNG có cột `code`)
Cột thật: `id, tenant_id, database_id, name, address, phone, city, is_active, settings, company_id, branch_type, deleted_at`

`branch_type` enum: `STORE | FACTORY | TRAINING_CENTER | WAREHOUSE_HUB`

| Name | is_active | Action |
|------|-----------|--------|
| Chi Nhánh Cần Thơ | t | ✅ Giữ (STORE) |
| Chi Nhánh Đà Nẵng | t | ✅ Giữ (STORE) |
| Chi Nhánh Hà Nội | t | ✅ Giữ (STORE) |
| Chi Nhánh HCM | t | ✅ Giữ (STORE) |
| Nhà Máy Vua An Toàn – Xã Bà Điểm | t | ✅ Giữ (FACTORY) |
| NHÀ MÁY VUA AN TOÀN | f | 🗄 Đã archive sẵn |
| TRUNG TÂM ĐÀO TẠO PASSION LINK | f | 🗄 Đã archive sẵn |

→ **Bước 2 phần chi nhánh: KHÔNG cần làm gì** (5 active đã đúng spec Letri)

→ Verify thêm: `branch_type` của 4 chi nhánh = `STORE`, NMVAT = `FACTORY`. Nếu sai → update.

---

## 🔧 SSH WHITELIST — Read commands ĐƯỢC PHÉP

(memory `feedback_ssh_production_read_allowed.md` chi tiết)

```bash
# Process + logs
ssh root@157.10.199.124 "pm2 list"
ssh root@157.10.199.124 "pm2 logs pos-api --lines 20 --nostream --err"

# DB SELECT (không UPDATE/INSERT/DELETE)
ssh root@157.10.199.124 "sudo -u postgres psql pos_db -c \"SELECT * FROM branches;\""
ssh root@157.10.199.124 "sudo -u postgres psql -d pos_db -c '\\d products'"

# File listing + grep
ssh root@157.10.199.124 "ls /opt/pos-system/apps/api/src/modules/"
ssh root@157.10.199.124 "grep -rn 'pattern' /opt/pos-system/apps/api/src/"

# System
ssh root@157.10.199.124 "crontab -l"
ssh root@157.10.199.124 "df -h /opt"

# Public
curl -sw 'HTTP %{http_code}\n' https://erp.wecha.vn/api/health -o /dev/null
```

### 🚨 WRITE commands PHẢI XIN LETRI OK RÕ
```bash
scp file.sql root@VPS:/tmp/                      # rsync code
sudo -u postgres psql -f /tmp/import.sql         # write DB
pm2 restart pos-api                              # restart
mv /opt/pos-system /opt/...                      # move folder
echo X >> /opt/pos-system/apps/api/.env          # edit env
bash scripts/safe-deploy.sh                      # deploy production
```
→ Letri OK = câu rõ "OK deploy"/"OK import"/"YES DEPLOY". Mơ hồ "lên luôn"/"chạy đi" → HỎI lại.

---

## 📋 GIAI ĐOẠN 3 — CATALOG & INVENTORY CLEANUP (~6 giờ — đã rút bước 2)

### Bước 1 — Backup (5 phút) ⭐ BẮT BUỘC
```bash
ssh root@157.10.199.124 "sudo -u postgres pg_dump pos_db > /opt/backup/db-pre-phase3-cleanup-$(date +%Y%m%d-%H%M%S).sql"
```

### Bước 2 — Archive CSDL + chi nhánh dư (30 phút)
- List CSDL hiện tại: `SELECT id, name FROM databases;`
- Soft-delete (set `is_active=false` + `deleted_at=NOW()`) các CSDL khác `VUA AN TOÀN 2026`
- Soft-delete chi nhánh không thuộc 5 chi nhánh trên
- ⚠️ KHÔNG hard delete (theo memory `no-delete-archive-only`)

### Bước 3 — Cleanup 20 kho PROD_* dư ở 4 chi nhánh (30 phút)
```sql
-- 5 loại kho PROD_* CHỈ NMVAT có quyền:
-- PROD_FINISHED, PROD_MACHINE, PROD_MATERIAL, PROD_PACKAGING, PROD_WIP
-- Nếu kho này thuộc chi nhánh KHÔNG phải NMVAT → archive
UPDATE warehouses SET is_active=false, deleted_at=NOW()
WHERE warehouse_type IN ('PROD_FINISHED','PROD_MACHINE','PROD_MATERIAL','PROD_PACKAGING','PROD_WIP')
  AND branch_id NOT IN (SELECT id FROM branches WHERE code='NMVAT');
-- Verify: 20 row affected (4 CN × 5 loại)
```

### Bước 4 — Migration 0070 thêm 14 cột MISA (2 giờ) — Letri đã OK 26/4
File: `apps/api/src/database/migrations/0070_add_misa_columns_to_products.sql`
Spec: xem `docs/data-reviews/2026-04-26-misa-1090-products-gap/README.md`

```sql
ALTER TABLE products
  ADD COLUMN model_code VARCHAR(50),
  ADD COLUMN model_name VARCHAR(255),
  ADD COLUMN color VARCHAR(50),
  ADD COLUMN size VARCHAR(50),
  ADD COLUMN opening_quantity DECIMAL(15,3) DEFAULT 0,
  ADD COLUMN opening_amount DECIMAL(18,2) DEFAULT 0,
  ADD COLUMN opening_stock_name VARCHAR(100),
  ADD COLUMN unit_convert_name VARCHAR(20),
  ADD COLUMN unit_convert_rate DECIMAL(15,3),
  ADD COLUMN unit_convert_cost_price DECIMAL(18,2),
  ADD COLUMN unit_convert_sale_price DECIMAL(18,2),
  ADD COLUMN is_default_sale_unit BOOLEAN DEFAULT TRUE,
  ADD COLUMN is_default_purchase_unit BOOLEAN DEFAULT TRUE,
  ADD COLUMN unit_price_box DECIMAL(18,2);
```

Update Drizzle schema TS: `apps/api/src/database/schema/products.ts`
Update MIGRATION_REGISTRY claim row 0070.

### Bước 5 — Tạo NCC nội bộ `INTERNAL-VAT-SX` (15 phút)
106 TP em đã insert sai cần supplier. Vì là tự sản xuất, tạo NCC ảo:
```sql
INSERT INTO suppliers (tenant_id, name, code, contact_person, tax_code, is_active)
VALUES ((SELECT id FROM tenants LIMIT 1), 'Nhà Máy Vua An Toàn (Tự Sản Xuất)', 'INTERNAL-VAT-SX', 'Lê Hữu Trí', '0313334177', true);
```

### Bước 6 — 106 TP assign warehouse NMVAT-TP qua API catalog (1 giờ)
- Hiện 106 TP có trong `products` table nhưng KHÔNG link warehouse/supplier
- Lấy warehouse_id của `NMVAT-TP` (Kho Thành Phẩm Nhà Máy VAT)
- Lấy supplier_id của `INTERNAL-VAT-SX` vừa tạo
- Insert `productAllowedWarehouses(product_id, warehouse_id)` cho mỗi TP × NMVAT-TP
- Insert `productAllowedSuppliers(product_id, supplier_id)` cho mỗi TP × INTERNAL-VAT-SX
- Update `effective_from_date = CURRENT_DATE` cho 106 TP
- Verify: 106 TP hiển thị `/admin/catalog`

### Bước 7 — Update POS query filter branch (2 giờ) ⚠️ CẨN THẬN
File: `apps/api/src/modules/pos/pos.service.ts` (hoặc drinks/products endpoint POS dùng)
- Hiện tại: `SELECT * FROM products WHERE is_for_sale=true AND is_active=true`
- Sửa: JOIN inventory + warehouses theo `branch_id` từ JWT user
- Test 4 case: POS Cần Thơ chỉ hiện SP có ở kho Cần Thơ, không hiện SP chỉ ở Đà Nẵng
- Migration không cần (chỉ update query)

### Bước 8 — Smoke test full flow (1 giờ)
1. Login POS Cần Thơ → check chỉ hiện hàng có ở CT
2. Tạo phiếu chuyển kho NMVAT-TP → CT-Hàng-Hoá → approve
3. POS CT giờ thấy SP mới chuyển
4. Bán POS → inventory CT giảm
5. `/admin/catalog` thấy 106 TP đầy đủ supplier + warehouse

### Bước 9 — Deploy qua safe-deploy.sh
- Sau khi test local + staging (nếu có) → run `bash scripts/safe-deploy.sh`
- Type "YES DEPLOY" khi script hỏi
- Auto-rollback nếu health fail

---

## 🚫 KHÔNG ĐƯỢC LÀM (rule TỐI THƯỢNG)

1. ❌ INSERT thẳng products table qua psql — phải qua API catalog
2. ❌ Hard delete CSDL/chi nhánh/kho — chỉ soft delete (`is_active=false`)
3. ❌ Deploy production khi chưa Letri OK rõ "YES DEPLOY"
4. ❌ Sửa schema migration đã merge
5. ❌ Bỏ qua audit log emit cho mutation nhạy cảm (rule 14)
6. ❌ Spawn nhiều worker song song mà không khai báo FILE SCOPE

---

## 📁 5 FILE BẮT BUỘC ĐỌC SESSION 27/4 SÁNG

1. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` (auto-load)
2. **`orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`** ⭐ MỚI 27/4
3. `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260426-EOD-FULL.md`
4. `orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`
5. `INFORMATION-ARCHITECTURE.md`

Plus:
- `docs/data-reviews/2026-04-26-misa-1090-products-gap/README.md` (cho Bước 4)
- `docs/plans/MIGRATION_REGISTRY.md` (claim row 0070)

---

## 📋 SNIPPET PASTE OPUS SESSION 27/4 SÁNG

```
Bạn là Opus orchestrator session 27/4 SÁNG — kế thừa từ 26/4 EOD + 27/4 sớm.

ĐỌC 7 FILE THEO THỨ TỰ:
1. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md
3. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260427-MORNING-PHASE3-CATALOG-CLEANUP.md
4. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260426-EOD-FULL.md
5. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
6. /Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md
7. /Users/letri/Projects/erp-project/docs/data-reviews/2026-04-26-misa-1090-products-gap/README.md

VERIFY production:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health  # 200

NHIỆM VỤ — GIAI ĐOẠN 3 CATALOG & INVENTORY CLEANUP (Letri 27/4 chỉ đạo):
9 bước, ~7 giờ. Xem handover Phase 3 file ở trên.
Tóm tắt:
1. Backup DB
2. Archive CSDL + chi nhánh dư (giữ VUA AN TOÀN 2026 + 5 chi nhánh CT/DN/HN/HCM/NMVAT)
3. Soft-delete 20 kho PROD_* dư ở 4 chi nhánh (chỉ NMVAT có SX)
4. Migration 0070 add 14 MISA cols
5. Tạo supplier nội bộ INTERNAL-VAT-SX
6. 106 TP assign warehouse NMVAT-TP + supplier qua API
7. Update POS query filter branch_id
8. Smoke test full flow
9. Deploy qua safe-deploy.sh (cần Letri OK "YES DEPLOY")

KHÔNG ĐƯỢC:
- INSERT thẳng products bypass catalog API
- Hard delete - chỉ soft (is_active=false)
- Deploy production không có Letri OK rõ ràng
- Spawn worker song song không khai báo FILE SCOPE

11 RULE BẤT BIẾN xem MEMORY.md.
Opus tự lo 100% kỹ thuật, hỏi Letri đời thường khi cần quyết.
```

---

## 💰 Token + Status
Session 26/4 + 27/4 sáng đã tích luỹ ~85% context. Handover để session mới tiếp Phase 3 với context sạch.

Production status verified: ✅ erp.wecha.vn LIVE Wave 1.1+1.2.

Tag git mới sẽ tạo: `v3.3-EOD-27-04-phase3-handover` sau commit này.
