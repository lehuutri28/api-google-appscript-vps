# Đề xuất nhập danh sách Nguyên Liệu + Nhà Cung Cấp — Vua An Toàn

**Owner**: C10 MANUFACTURING (Opus orchestrate)
**Ngày**: 2026-04-25
**Source**: `wiki/info_company/list_material_and_supplier_safeking_production.xlsx` (Sheet1, 156 dòng × 2 cột)
**Output JSON**: `IMPORT-MATERIALS-SUPPLIERS-20260425.json` (40 KB, đã sinh)

---

## 1. Tóm tắt nhanh

- **156 nguyên liệu** đã phân loại 11 nhóm
- **41 nhà cung cấp** unique
- File gốc CHỈ có 2 cột (Tên + NCC), **THIẾU 4 thông tin quan trọng** cần Letri bổ sung TRƯỚC khi nhập thật:
  1. Đơn vị (kg/L/cái) → tôi đoán default `kg` (đa số)
  2. Giá nhập trung bình → để 0, edit sau
  3. Tồn tối thiểu (min stock) → để 0, edit sau
  4. Lead time NCC (ngày từ đặt → giao) → default 7 ngày

## 2. Phân loại 156 nguyên liệu (11 nhóm)

| Nhóm | Số mặt hàng | Prefix SKU | Ví dụ |
|------|-------------|-----------|-------|
| FLAVOR (Hương liệu) | 40 | NL-FLV-XXX | Hương caramel, Earl Grey Flavour, Rose Flavour |
| TEA (Trà) | 36 | NL-TEA-XXX | Olong nướng, Trà BOP, Chè đen OPA |
| ADDITIVE (Phụ gia) | 26 | NL-ADD-XXX | Maltodextrin, Xanthan Gum, Citric acid |
| OTHER (Khác) | 20 | NL-OTH-XXX | Shan tuyết, Kiều mạch, Quế hoa |
| FLOUR (Bột) | 16 | NL-FLR-XXX | Bột kem không sữa, Bột cacao, Bột sữa chua |
| COFFEE (Cà phê) | 6 | NL-COF-XXX | Arabica Mộc, Arabica Cầu Đất, Robusta |
| FLOWER (Hoa khô) | 4 | NL-FLW-XXX | Hoa đậu biếc, Atiso, Cúc, Hồng |
| SUGAR (Đường) | 2 | NL-SGR-XXX | Đường mật mía, Fructose Corn Syrup |
| COLOR (Màu thực phẩm) | 2 | NL-CLR-XXX | Màu caramel, Caramel 150A |
| GRAIN (Ngũ cốc) | 2 | NL-GRN-XXX | Gạo lức, Lúa mạch |
| LEAVEN (Nở) | 2 | NL-LVN-XXX | Baking Soda, Muối Thái Lan |

## 3. Top 10 NCC chính

| Rank | NCC | Số mặt hàng | Loại chính |
|------|-----|-------------|-----------|
| 1 | Công ty TNHH Trà Phú Sỹ | 26 | Trà các loại |
| 2 | Công ty TNHH Hướng Đi | 25 | Phụ gia + bột công nghiệp |
| 3 | Công ty TNHH quốc tế MQ | 12 | Hương liệu |
| 4 | Công ty TNHH Hóa Chất Đại Cát Tường | 9 | Hóa chất phụ gia |
| 5 | Công ty TNHH Nguyên Trang Coffee | 8 | Cà phê |
| 6 | Công ty cổ phần thương mại Lê Hương | 6 | Hương trà |
| 7 | Công ty cổ phần Organic Herbs Group | 6 | Hoa, herb |
| 8 | Công ty TNHH TM & XNK Võ Hoàng Huy | 6 | Hương liệu nhập khẩu |
| 9 | Công ty TNHH Quốc Tế Chấn Vũ | 6 | Hương trà cao cấp |
| 10 | Công ty TNHH Sam Việt Nam | 5 | Bột chuyên dụng |

→ **5 NCC top** chiếm **80/156 = 51%** mặt hàng → ưu tiên xếp loại "NCC chiến lược" trong scorecard.

## 4. SKU convention

```
NL-{nhóm}-{NNN}    Ví dụ: NL-TEA-001, NL-FLV-040, NL-ADD-026
NCC-{NNN}           Ví dụ: NCC-001 (Toàn Ký), NCC-003 (Trà Phú Sỹ)
```

## 5. Đề xuất schema mapping vào ERP

### Bảng `materials` (đã có trong Wave B.3)
```sql
INSERT INTO materials (sku, name, type, category, unit, min_stock, cost, supplier_id, tenant_id, created_at)
VALUES ('NL-TEA-001', 'Chè đen OPA', 'MATERIAL', 'TEA', 'kg', 0, 0, <ncc-002-uuid>, <tenant>, NOW());
```

### Bảng `suppliers` (đã có schema 21 dòng)
```sql
INSERT INTO suppliers (code, name, zone, default_supplier_for_categories, tenant_id, created_at)
VALUES ('NCC-002', 'Công ty TNHH Chè Hoài Trung', 'factory', '["TEA"]', <tenant>, NOW());
```

⚠️ **Cần ALTER suppliers thêm column** `default_supplier_for_categories JSON` để lưu nhóm NL chính của NCC → MRP suggest PO chính xác.

## 6. 3 việc Letri bổ sung TRƯỚC khi nhập thật

| # | Thông tin | Cách thu | Bắt buộc? |
|---|-----------|----------|-----------|
| 1 | Đơn vị chính xác (kg/L/cái) — tôi đoán default `kg` | Excel mới với cột "ĐVT" hoặc Letri sửa trên ERP sau khi nhập | Khuyến nghị |
| 2 | Giá nhập gần nhất (đ/ĐVT) | Excel hoặc copy từ MISA AMIS | Bắt buộc cho MRP + giá thành |
| 3 | Tồn tối thiểu + safety stock | Mỗi NL ước lượng 1-2 tuần SX cần | Khuyến nghị |
| 4 | Lead time NCC (ngày) | Hỏi NCC hoặc default 7 ngày | Default OK |

## 7. Plan import 4 bước

### Bước 1: Tạo migration patch (nhỏ)
- Migration **0053_c10_supplier_categories.sql**: ALTER suppliers ADD `default_supplier_for_categories JSON`
- Migration **0054_c10_seed_materials_safeking.sql**: INSERT 41 NCC + 156 NL

### Bước 2: Sinh seed file
- File `apps/api/src/database/seeds/seed-materials-safeking-2025.ts` từ JSON đã có
- Chạy `npm run seed:materials-safeking` (dry-run trước)

### Bước 3: Verify trên ERP local
- Vào `/admin/materials` (đã có Worker A FE) → kiểm 156 NL hiện đủ
- Vào `/admin/suppliers` (Wave B.4 sẽ có) → tạm hiển trên Materials filter
- Spot check 10 NL ngẫu nhiên: SKU đúng, NCC đúng

### Bước 4: Letri bổ sung thông tin thiếu
- Bulk edit qua Excel template export → re-import (cần FE feature)
- Hoặc edit từng dòng trên UI

## 8. Sản xuất thử — quy trình đề xuất

Sau khi nhập 156 NL:

1. **Tạo BOM mẫu cho 5 sản phẩm thử** (Bước 1: Letri chọn 5 SP nào):
   - Ví dụ: Trà sữa truyền thống, Trà oolong, Cà phê đen, Syrup vanilla, Bột pha chế trà sữa
2. **Tạo Lệnh sản xuất nhỏ** (10kg/MO) cho từng SP
3. **Chạy MRP** → check NVL đủ không
4. **Phiếu xuất kho NVL** theo BOM
5. **Sản xuất** + cập nhật actual consumption
6. **Phiếu nhập kho TP**
7. **QC** + đo HACCP nếu áp dụng
8. **Tính giá thành** thực tế
9. **So sánh** với BOM định mức → variance %

→ Vòng lặp 1 tuần để hiệu chỉnh BOM + định mức.

## 9. Output đã sẵn sàng

- ✅ JSON 156 NL + 41 NCC: `ceos/c10-manufacturing/docs/IMPORT-MATERIALS-SUPPLIERS-20260425.json`
- ✅ File báo cáo này
- ⏳ Migration + seed file: chờ Letri OK 4 thông tin thiếu (mục 6)

## 10. Câu hỏi cho Opus quyết

1. **Áp dụng default `kg` + giá 0** cho Phase 1 hay chờ Letri bổ sung Excel mới?
2. Tạo seed migration **0053+0054** trong Wave B.3 hay tách Wave B.3.5 patch?
3. **5 sản phẩm thử** đầu tiên — Letri chọn hay C10 đề xuất theo top NL có sẵn?
4. **Supplier scorecard** (Wave B.4) có ưu tiên cao hơn vì 41 NCC này sẽ vào ngay?

---

*C10 Discovery — 2026-04-25 — Token Opus ~10k*
