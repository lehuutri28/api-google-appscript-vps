# Audit báo cáo: Excel ERP-mini Wecha (QLSX0724)

**Ngày audit**: 2026-04-27  
**File**: `QLSX0724 (1).xlsm` (7.7MB, 118 sheet, 23 sheet WEB_DB_*)  
**Mục đích**: Kiểm định dữ liệu trước import vào ERP database

---

## Tóm tắt

| Chỉ số | Giá trị |
|--------|--------|
| **Tổng sheet WEB_DB_*** | 23 |
| **Tổng dòng dữ liệu** | 8,186 |
| **Issues CRITICAL** | 4 nhóm (51 lỗi) |
| **Issues HIGH** | 2 nhóm (93 lỗi) |
| **Issues MEDIUM** | 0 |
| **Issues LOW** | 0 |
| **Block import?** | ❌ **CÓ** (Fix bắt buộc) |

### Sheet lớn nhất:
- `WEB_DB_production_orders`: 1,654 dòng
- `WEB_DB_stock_in`: 1,340 dòng
- `WEB_DB_bom_per_unit`: 971 dòng

---

## Issues CRITICAL (Block import)

### 1. Duplicate Primary Key: WEB_DB_products

**Severity**: CRITICAL  
**Impact**: Không thể import (constraint violation)  
**Count**: 11 product_code trùng (22 dòng affected)

| product_code | Số dòng | Row numbers | Ghi chú |
|--------------|---------|-------------|---------|
| TP0020 | 2 | 150, 151 | Kiểm tra: giống hoàn toàn hay lỗi nhập? |
| TP8938511025014 | 2 | 33, 58 | Barcode gốc: 8938511025014 |
| TP8938511025022 | 2 | 2, 30 | Barcode gốc |
| TP8938511025045 | 2 | 120, 134 | Barcode gốc |
| TP8938511025053 | 2 | 25, 75 | Barcode gốc |
| TP8938511025057 | 2 | 13, 48 | Barcode gốc |
| TP8938511025273 | 2 | 37, 52 | Barcode gốc |
| TP8938511025297 | 2 | 91, 140 | Barcode gốc |
| TP8938511025425 | 3 | 32, 62, 97 | **3 dòng** — lỗi nhập hàng loạt |
| TP8938511025556 | 2 | 111, 119 | Barcode gốc |
| TP8938511025561 | 2 | 38, 147 | Barcode gốc |

**Đề xuất fix**:
- [ ] Kiểm tra `name_production` / `name_2025_web` để xác định bản chính
- [ ] Giữ lại **1 dòng duy nhất** cho mỗi product_code, delete các duplicate
- [ ] Cập nhật `name_system` để phân biệt nếu cần 2 phiên bản cùng barcode (VD: khác brand, khác packaging)

---

### 2. Duplicate Primary Key: WEB_DB_materials

**Severity**: CRITICAL  
**Impact**: Không thể import (constraint violation)  
**Count**: 1 material_code trùng (2 dòng)

| material_code | Rows | Ghi chú |
|---------------|------|---------|
| NL48 | 48, 199 | Kiểm tra tên + nhà cung cấp để xác định duplicate |

**Đề xuất fix**:
- [ ] So sánh `material_name` + `supplier_code_fk` ở row 48 vs 199
- [ ] Nếu giống: xóa row 199, giữ row 48
- [ ] Nếu khác: đổi mã (VD: NL48 → NL48_v2 hoặc tách theo supplier)

---

### 3. Foreign Key Orphan: WEB_DB_bom_per_unit → material_code

**Severity**: CRITICAL  
**Impact**: Định lượng sản phẩm bị thiếu, không tính được chi phí  
**Count**: 559 dòng BOM tham chiếu đến 77 material_code không tồn tại

**Orphan material codes (grouped by pattern)**:

| Pattern | Count | Examples |
|---------|-------|----------|
| `BB*` (bao bì) | 39 | BB3, BB5, BB9, BB24, BBN1, BBN2, BBN3, ... |
| `Nhan*` (nhãn) | 37 | NhanSP1-37, NhanTP1-37 |
| `CP*` (công phuôi?) | 1 | CPSX |

**Top 10 orphans (by frequency)**:
- BBN2: 59 dòng
- BBN1: 30 dòng
- BBN5: 14 dòng
- BBN6: 11 dòng
- BB9: 10 dòng

**Root cause**: Bao bì (BB*) và nhãn (Nhan*) **không được add vào WEB_DB_materials** nhưng được dùng trong BOM. Là design issue hay missing data import?

**Đề xuất fix**:
- [ ] **Option A** (recommended): Thêm tất cả BB*, Nhan* vào `WEB_DB_materials`:
  - Lấy từ sheet `WEB_DsNhanSP` (nếu có)
  - Tạo `supplier_code_fk = "NCC_INHOUSE"` hoặc supplier tương ứng
  - Set `purchase_price = 0` nếu không biết giá
  
- [ ] **Option B**: Xóa toàn bộ dòng BOM với BB*, Nhan* khỏi `WEB_DB_bom_per_unit` (nếu là validation error)

---

### 4. Foreign Key Orphan: WEB_DB_production_orders → product_code

**Severity**: CRITICAL  
**Impact**: 7 dòng lệnh SX không thể gắn với sản phẩm chính  
**Count**: 7 orphan product_code

| Row | product_code | Ghi chú |
|-----|--------------|---------|
| TBD | TBD | Kiểm tra file chi tiết |

**Đề xuất fix**:
- [ ] Kiểm tra sheet `WEB_DeXuatERP` để xác định product_code chính xác
- [ ] Update hoặc delete dòng SX với orphan code

---

## Issues HIGH (Cần fix sớm)

### 5. Missing Required Field: WEB_DB_materials.purchase_price

**Severity**: HIGH  
**Impact**: Không tính được chi phí nguyên liệu, làm sai BOM costing  
**Count**: 30/198 dòng (15%) thiếu giá mua

**Danh sách 30 material code cần price**:
- NL1, NL2, NL3, ... (check từng dòng)

**Đề xuất fix**:
- [ ] Lấy từ sheet `WEB_NguyenLieu` (cột giá)
- [ ] Hoặc lấy từ `WEB_DB_stock_in` (tính giá trung bình unit_price)
- [ ] Update formula trong `WEB_DB_materials` tự động lấy từ `stock_in` nếu missing

---

### 6. Missing Required Field: WEB_DB_products.price_pl

**Severity**: HIGH  
**Impact**: Không tính được giá vốn sản phẩm cho BOM costing  
**Count**: 63/269 dòng (23%) thiếu price_pl

**Ảnh hưởng**:
- Tính giá vốn (cost_per_product) sẽ bị sai
- Export báo cáo lỗi

**Đề xuất fix**:
- [ ] Lấy từ sheet `WEB_ThanhPham` (cột giá)
- [ ] Hoặc tính từ BOM: `price_pl = SUM(material.price × qty)` từ `bom_per_unit`
- [ ] Set minimum value = 0 (không cho để trống)

---

## Issues MEDIUM (Cleanup sau)

_Hiện tại: 0 medium issues_

---

## Issues LOW (Cosmetic)

_Hiện tại: 0 low issues_

---

## Bảng tổng hợp: Sheet × Issues × Severity

| Sheet | CRITICAL | HIGH | Medium | Low | Tổng dòng |
|-------|----------|------|--------|-----|-----------|
| WEB_DB_products | 11 dups (22r) | 63 missing price_pl | — | — | 269 |
| WEB_DB_materials | 1 dup (2r) | 30 missing price | — | — | 198 |
| WEB_DB_bom_per_unit | 559 orphan (77 types) | — | — | — | 971 |
| WEB_DB_production_orders | 7 orphan | — | — | — | 1,654 |
| WEB_DB_stock_in | — | — | — | — | 1,340 |
| WEB_DB_inventory_materials | — | — | — | — | 269 |
| WEB_DB_inventory_products | — | — | — | — | 198 |
| WEB_DB_suppliers | — | — | — | — | 57 |
| WEB_DB_customers | — | — | — | — | 5 |
| WEB_DB_bom_batch | — | — | — | — | 489 |
| WEB_DB_cost_per_product | — | — | — | — | 269 |
| WEB_DB_packaging | — | — | — | — | 38 |
| WEB_DB_labels | — | — | — | — | 43 |
| WEB_DB_certificates | — | — | — | — | 299 |
| WEB_DB_returns | — | — | — | — | 258 |
| WEB_DB_qc_samples | — | — | — | — | 244 |
| WEB_DB_product_dossier | — | — | — | — | 699 |
| WEB_DB_attendance | — | — | — | — | 99 |
| WEB_DB_production_efficiency | — | — | — | — | 23 |
| WEB_DB_expenses | — | — | — | — | 639 |
| WEB_DB_price_history | — | — | — | — | 214 |
| WEB_DB_supplier_payables | — | — | — | — | 609 |

**Tổng cộng**: 8,186 dòng dữ liệu

---

## Đề xuất Action Plan

### Priority 1: CRITICAL (Block import) — FIX NGAY

**Khối lượng**: 4 vấn đề, ~100 dòng cần chỉnh sửa

1. **WEB_DB_products — Duplicate codes** _(15 phút)_
   - [ ] Manual review: mở file Excel, row 2, 30, 33, 58, 13, 48, 25, 75, 37, 52, 38, 147, 91, 140, 32, 62, 97, 111, 119, 120, 134, 150, 151
   - [ ] Delete 1 dòng cho mỗi duplicate pair
   - [ ] Reorder → check product_code unique

2. **WEB_DB_materials — Duplicate NL48** _(2 phút)_
   - [ ] Compare row 48 vs 199
   - [ ] Delete 1 dòng

3. **WEB_DB_bom_per_unit — Orphan materials** _(45 phút)_
   - [ ] OPTION A (recommended): Add 77 missing material codes vào `WEB_DB_materials`
     - [ ] Get BB*, Nhan*, CP* từ source sheets
     - [ ] Create supplier link
     - [ ] Set initial price = 0
   - [ ] OPTION B (if invalid): Delete 559 rows từ BOM_per_unit

4. **WEB_DB_production_orders — Orphan products** _(10 phút)_
   - [ ] Identify 7 orphan product_code
   - [ ] Fix hoặc delete

**Timeline**: ~1 giờ (manual + formula update)

---

### Priority 2: HIGH (Cost impact) — FIX TRONG 24H

**Khối lượng**: 2 vấn đề, 93 dòng missing price

5. **WEB_DB_materials.purchase_price** _(20 phút)_
   - [ ] VLOOKUP hoặc update từ sheet source
   - [ ] Verify tất cả 198 material có price > 0

6. **WEB_DB_products.price_pl** _(30 phút)_
   - [ ] Tính từ BOM: `=SUMPRODUCT(bom.qty, bom.unit_price)`
   - [ ] Hoặc VLOOKUP từ source sheet
   - [ ] Verify tất cả 269 product có price > 0

**Timeline**: ~1 giờ (formula + validation)

---

### Priority 3: Verification — POST FIX

- [ ] **Unique check**: `product_code`, `material_code` không trùng
- [ ] **FK check**: Mọi `material_code_fk` → tồn tại trong `WEB_DB_materials`
- [ ] **Price check**: 100% rows có `purchase_price` > 0, `price_pl` > 0
- [ ] **Re-export**: Dump file Excel → kiểm tra visual

---

## Row-by-row Fix List

### WEB_DB_products (Duplicate product_code)

```
Row 2 (TP8938511025022) ↔ Row 30: DELETE row 30 (keep row 2)
Row 13 (TP8938511025057) ↔ Row 48: DELETE row 48 (keep row 13)
Row 25 (TP8938511025053) ↔ Row 75: DELETE row 75 (keep row 25)
Row 30 — skip (deleted row 30 in prev step)
Row 32 (TP8938511025425) ↔ Row 62 ↔ Row 97: KEEP row 32, DELETE 62 & 97
Row 33 (TP8938511025014) ↔ Row 58: DELETE row 58 (keep row 33)
Row 37 (TP8938511025273) ↔ Row 52: DELETE row 52 (keep row 37)
Row 38 (TP8938511025561) ↔ Row 147: DELETE row 147 (keep row 38)
Row 91 (TP8938511025297) ↔ Row 140: DELETE row 140 (keep row 91)
Row 111 (TP8938511025556) ↔ Row 119: DELETE row 119 (keep row 111)
Row 120 (TP8938511025045) ↔ Row 134: DELETE row 134 (keep row 120)
Row 150 (TP0020) ↔ Row 151: DELETE row 151 (keep row 150)
```

**After cleanup**: 269 → 258 rows (11 duplicate deleted)

### WEB_DB_materials (Duplicate material_code)

```
Row 48 (NL48) ↔ Row 199: 
  → Check if identical or different supplier
  → DELETE the later row (199)
```

**After cleanup**: 198 → 197 rows

---

## Dữ liệu chi tiết (Top 20 issues)

### Duplicate product_code (12 cases)

| Rank | Code | Row 1 | Row 2 | Row 3 | Status |
|------|------|-------|-------|-------|--------|
| 1 | TP8938511025425 | 32 | 62 | 97 | ✓ Delete 62, 97 |
| 2 | TP8938511025014 | 33 | 58 | — | ✓ Delete 58 |
| 3 | TP8938511025022 | 2 | 30 | — | ✓ Delete 30 |
| 4 | TP8938511025045 | 120 | 134 | — | ✓ Delete 134 |
| 5 | TP8938511025053 | 25 | 75 | — | ✓ Delete 75 |
| 6 | TP8938511025057 | 13 | 48 | — | ✓ Delete 48 |
| 7 | TP8938511025273 | 37 | 52 | — | ✓ Delete 52 |
| 8 | TP8938511025297 | 91 | 140 | — | ✓ Delete 140 |
| 9 | TP8938511025556 | 111 | 119 | — | ✓ Delete 119 |
| 10 | TP8938511025561 | 38 | 147 | — | ✓ Delete 147 |
| 11 | TP0020 | 150 | 151 | — | ✓ Delete 151 |

---

## Phụ lục: Sheet Inventory

| # | Sheet | Type | Rows | Purpose | Status |
|---|-------|------|------|---------|--------|
| 1 | WEB_DB_README | Doc | 45 | Schema định nghĩa | ✓ Clean |
| 2 | WEB_DB_products | Master | 269 | Danh mục SP | ❌ 11 dups |
| 3 | WEB_DB_materials | Master | 198 | Danh mục NL | ❌ 1 dup, 30 missing price |
| 4 | WEB_DB_suppliers | Master | 57 | Danh mục NCC | ✓ Clean |
| 5 | WEB_DB_customers | Master | 5 | Danh mục KH | ✓ Clean |
| 6 | WEB_DB_packaging | Master | 38 | Bao bì | ✓ Clean |
| 7 | WEB_DB_labels | Master | 43 | Nhãn | ✓ Clean |
| 8 | WEB_DB_bom_per_unit | BOM | 971 | Định mức SP | ❌ 559 orphan |
| 9 | WEB_DB_bom_batch | BOM | 489 | Công thức theo mẻ | ✓ Clean |
| 10 | WEB_DB_cost_per_product | BOM | 269 | Giá vốn NL/SP | ✓ Clean |
| 11 | WEB_DB_production_orders | SX | 1,654 | Lệnh SX hàng ngày | ❌ 7 orphan |
| 12 | WEB_DB_production_efficiency | SX | 23 | Hiệu suất tháng | ✓ Clean |
| 13 | WEB_DB_attendance | HR | 99 | Chấm công | ✓ Clean |
| 14 | WEB_DB_inventory_materials | Kho | 269 | Tồn NL realtime | ✓ Clean |
| 15 | WEB_DB_inventory_products | Kho | 198 | Tồn TP | ✓ Clean |
| 16 | WEB_DB_stock_in | Kho | 1,340 | Phiếu nhập NL | ✓ Clean |
| 17 | WEB_DB_returns | Kho | 258 | Hàng trả về | ✓ Clean |
| 18 | WEB_DB_qc_samples | QC | 244 | Mẫu kiểm chất | ✓ Clean |
| 19 | WEB_DB_product_dossier | QC | 699 | Hồ sơ sản phẩm | ✓ Clean |
| 20 | WEB_DB_certificates | QC | 299 | Chứng chỉ | ✓ Clean |
| 21 | WEB_DB_price_history | Finance | 214 | Lịch sử giá | ✓ Clean |
| 22 | WEB_DB_expenses | Finance | 639 | Chi phí | ✓ Clean |
| 23 | WEB_DB_supplier_payables | Finance | 609 | Công nợ NCC | ✓ Clean |

---

## Kết luận

### Summary

✅ **23/23 sheet WEB_DB_\* có cấu trúc đúng**

❌ **4 CRITICAL issues block import**:
- 11 duplicate product_code (22 dòng)
- 1 duplicate material_code (2 dòng)
- 559 orphan material_code trong BOM (77 unique codes)
- 7 orphan product_code trong production_orders

❌ **2 HIGH issues impact cost**:
- 30 material thiếu purchase_price
- 63 product thiếu price_pl

### Khuyến nghị

🔴 **STOP import** cho đến khi fix CRITICAL issues

⏱️ **Estimate time**: 
- Fix CRITICAL: ~1 giờ (manual delete + update)
- Fix HIGH: ~1 giờ (formula + VLOOKUP)
- QA: ~30 phút (unique check + FK validation)
- **Total**: ~2.5 giờ

🎯 **Next step**: 
1. Communicate với data owner (Letri)
2. Manual fix duplicate keys
3. Add missing materials vào WEB_DB_materials
4. Update missing prices
5. Re-export + validate
6. Import vào ERP

---

**Report generated**: 2026-04-27 (automated Excel audit tool)  
**Audit scope**: READ-ONLY analysis using openpyxl + Python  
**Method**: Primary key uniqueness check + foreign key orphan detection + required field completeness

