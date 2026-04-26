# 📋 GAP Analysis — Excel MISA AMIS template (cột chuẩn) vs Schema Wecha

> Date: 2026-04-26 21:30
> File nguồn: `~/Desktop/CEO/QUANLY/QL-KETOAN/20260409 Danh sách hàng hóa dịch vụ.xlsx`
> MISA template ID: `MS_030`
> **Letri 26/4: file CHỈ ĐỂ XEM THỨ TỰ CỘT để làm bảng dữ liệu, KHÔNG import**
> Spec: `orchestrator-ceo/wiki/info_company/MISA-AMIS-EXCEL-SPEC.md`

---

## 🎯 Mục đích

Đảm bảo schema `products` trong DB Wecha **đủ 26 cột chuẩn MISA** để export Excel template auto kết nối hệ kế toán thuế MISA AMIS.

---

## 📊 26 cột MISA chuẩn (đúng thứ tự MS_030)

| # | Cột MISA (English) | Cột MISA (Vietnamese) | Wecha có chưa? |
|---|--------------------|-----------------------|-----------------|
| 1 | SKUCode | Mã SKU | ✅ `sku` |
| 2 | Barcode | Mã vạch | ✅ `barcode` |
| 3 | ModelCode | Mã SKU mẫu mã | ❌ THIẾU |
| 4 | ModelName | Tên mẫu mã | ❌ THIẾU |
| 5 | InventoryItemName | Tên hàng hóa (*) | ✅ `name` |
| 6 | ItemCategoryCode | Mã nhóm hàng hóa | ⚠️ Có FK nhưng không có code |
| 7 | ItemCategoryName | Tên nhóm hàng hóa | ⚠️ Có FK nhưng không trực tiếp |
| 8 | BrandName | Tên thương hiệu | ✅ `brand` |
| 9 | UnitName | ĐVT | ✅ `unit` |
| 10 | Color | Màu | ❌ THIẾU |
| 11 | Size | Size | ❌ THIẾU |
| 12 | CostPrice | Giá mua | ✅ `cost_price` |
| 13 | UnitPrice | Giá bán | ✅ `selling_price` |
| 14 | TaxRate | Thuế suất (%) | ✅ `tax_rate` |
| 15 | OpeningQuantity | SL tồn đầu | ❌ THIẾU |
| 16 | OpeningAmount | Giá trị tồn đầu | ❌ THIẾU |
| 17 | OpeningStockName | Kho tồn | ❌ THIẾU |
| 18 | UnitConvertName | Đơn vị chuyển đổi | ❌ THIẾU |
| 19 | UnitConvertRate | Tỷ lệ | ❌ THIẾU |
| 20 | UnitConvertCostPrice | Giá mua theo đơn vị chuyển đổi | ❌ THIẾU |
| 21 | UnitConvertSalePrice | Giá bán theo đơn vị chuyển đổi | ❌ THIẾU |
| 22 | IsSaleUnit | Đơn vị bán mặc định | ❌ THIẾU |
| 23 | IsCostUnit | Đơn vị nhập mặc định | ❌ THIẾU |
| 24 | Inactive | Ngừng kinh doanh | ✅ `is_active` (negate) |
| 25 | UnitPriceBox | Giá thùng | ❌ THIẾU |

**Tổng: 12/25 đã có, 13 còn thiếu.**

---

## 🛠 Migration đề xuất — `0070_add_misa_columns_to_products.sql`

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

COMMENT ON COLUMN products.model_code IS 'MISA: ModelCode — parent SKU cho variants';
COMMENT ON COLUMN products.unit_convert_rate IS 'MISA: 1 unit_convert_name = N unit (vd 1 thùng = 24 lon)';
-- ... etc
```

Schema TS Drizzle (`apps/api/src/database/schema/products.ts`) cần update tương ứng.

---

## 🚨 Phát hiện duplicate trong file Excel (Letri báo "SP bị trùng")

Em sẽ scan duplicate theo `name` trong sheet HÀNG HÓA và liệt ra đây.

(Update sau khi script chạy xong — xem section dưới)

---

## ✅ KHÓA HỌC (sheet riêng) — 26 row đúng định dạng

Format: SKU, Barcode, Tên, Category Code/Name, ĐVT, Giá mua, Giá bán, Thuế suất.
Đặc biệt: TaxRate = "KCT" (không chịu thuế) — chuẩn cho dịch vụ đào tạo.

→ **KHÓA HỌC OK theo Letri xác nhận.**

---

## 📋 Action sau Letri đọc

1. **Migrate schema** — thêm 14 cột MISA vào products + courses
2. **Update module excel-export-misa** — export đủ 26 cột chuẩn
3. **Test export thử** với 106 TP đã import → verify Excel khớp template MS_030
4. **Letri review duplicate SP** trong file (em đang scan)
