# AUDIT CATALOG — 1143 SP — C8 QA W52
> Ngày scan: 2026-05-16 10:42:07 UTC+7 (ước tính)
> Worker: W52 (Sonnet 4.6) | Module: catalog/audit (read-only)
> Branch: n8n/005-wecha-pos-zalo-keypos

---

## Tổng quan

| Chỉ số | Số lượng |
|--------|---------|
| Tổng SP active scan | **1143** |
| Đáng nghi (suspicious) | **154** |
| Có thể trùng (duplicate) | **6** |
| Thiếu barcode 893xxx (bán hàng) | **347** |
| Tên Trà/Chè nhưng > 1kg | **0** |

**Tổng SP cần Letri review**: **457** SP (có thể overlap nhiều cờ)

---

## 1. SP Đáng Nghi — Tên không match pattern Wecha

> **Rule**: Tên SP phải chứa ít nhất 1 từ Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá/Hương/Phụ Gia...).
> SP không match = có thể nhập nhầm từ catalog khác hoặc là dữ liệu rác.

**Tổng: 154 SP**

| STT | SKU | Tên SP | Lý do flag | Đề xuất |
|-----|-----|--------|-----------|----------|
| 1 | 10CTĐUCTDT | 10 Công Thức Đồ Uống Cải Thiện Doanh Thu | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 2 | 8938511025079 | 3Q Caramel 2kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 3 | 8938511025359 | 3Q Caramel 60 gram | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 4 | 8938511025449 | 3q việt quất 2kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 5 | 8938511025630 | Berrino Ổi Hồng | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 6 | 8935304200189 | Bánh Gạo Hàn Quốc 350g | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 7 | 8938511025114 | Bút vẽ | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 8 | 8938511025349 | Bơ Lạt Anchor 1kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 9 | 8938511025360 | Bếp Chiên Nhúng Đôi | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 10 | 8938511025361 | Bếp Chiên Nhúng Đơn | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 11 | BHNM | Bếp hồng ngoại mini 800W | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 12 | 8938511025101 | Bộ tạo hinh Lattle | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 13 | 8938511025322 | Ca Đong 3000ml | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 14 | 8938511025121 | Ca Đong 3500ml | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 15 | CFHTTL2 | Café hạt truyền thống 1kg L2 | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 16 | DU-008 | Cappuccino | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 17 | 8938511025104 | Chày bar lớn | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 18 | CBN | Chày bar nhỏ | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 19 | CTM | Corner Tamping Mat | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 20 | 8938511025614 | Cân Tiểu Li B20 | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 21 | 8938511025444 | Cân Điện Tử Cao Cấp MSK 07 | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 22 | 8938511025933 | Cân Điện Tử Konka 6kg/0.1g | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 23 | CGB01 | Cây ghim bill | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 24 | 893851102608 | Cây khuấy cối xay | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 25 | CKM27 | Cây khuấy omniblend 27 cm | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 26 | 8938511025477 | Công Nợ | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 27 | 8938511025106 | Cối Xay | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 28 | 8938511025323 | Cối Xay  Promix PM _ 819B | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 29 | 8938511025350 | Cối xay sinh tố IESKIMOS | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 30 | 8938511025345 | Cối xay sinh tố Omniblend V TM - 800A | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 31 | 8938511025468 | Cối xay đa năng Promix PM-9003 | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 32 | 8938511025107 | Cối Đảo | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 33 | 8938511025105 | Cối ủ | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 34 | CK501 | Cốm Khô 500g | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 35 | 8938511025623 | Dành Dành 100g | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 36 | DVK | Dịch Vụ Khác | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 37 | 8938511025074 | Flan Dưa Gang 1kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 38 | 8938511025076 | Flan Pho Mát 1kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 39 | 8938511025077 | Flan Socola 1kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 40 | 8938511025513 | Giỏ Quà Tết | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 41 | 8938511025642 | Hạnh nhân 200g | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 42 | 4710007520628 | Hạt Agar Caramel 3,2kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 43 | 4710007520611 | Hạt Agar pha lê 3,2kg | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 44 | 8938511025483 | Kiều mạch olong mẫu | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 45 | 8938511025145 | Knock - Box | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 46 | 8938511025134 | Két Đựng Tiền 10 Ngăn | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 47 | 8938511025130 | Kệ gỗ lớn | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 48 | 8938511025131 | Kệ gỗ nhỏ | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 49 | 8938511025132 | Kệ gỗ trung | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |
| 50 | DCKLPP | Kệ ly PP 9N2T | Tên không match pattern Wecha (Trà/Chè/Bột/Syrup/Topping/Khoá...) | Letri xem xét: Ẩn hoặc chuyển danh mục "Sản phẩm cần audit" |


**Đề xuất**: Letri review danh sách trên — SP nào không phải hàng Wecha → C1 W51 soft-delete (set is_active=false).

---

## 2. SP Có Thể Trùng Tên

> **Rule**: Tên trùng chính xác (case-insensitive). Trong prod có pg_trgm: similarity > 0.85.
> Trùng = có thể import 2 lần hoặc 2 mã SKU cùng 1 SP.

**Tổng: 6 SP** (mỗi cặp trùng có 2 dòng)

| STT | SKU | Tên SP | Lý do flag | Đề xuất |
|-----|-----|--------|-----------|----------|
| 1 | 8938511025408 | Phụ kiện máy nước nóng | Trùng tên với 1 SP khác (SKU: PKMNN) | Merge: giữ bản có barcode 893xxx, soft-delete bản TPxxx |
| 2 | PKMNN | Phụ kiện máy nước nóng | Trùng tên với 1 SP khác (SKU: 8938511025408) | Merge: giữ bản có barcode 893xxx, soft-delete bản TPxxx |
| 3 | 8938511025431 | Trà olong kiều mạch 1KG | Trùng tên với 1 SP khác (SKU: TOLKM1) | Merge: giữ bản có barcode 893xxx, soft-delete bản TPxxx |
| 4 | TOLKM1 | Trà olong kiều mạch 1KG | Trùng tên với 1 SP khác (SKU: 8938511025431) | Merge: giữ bản có barcode 893xxx, soft-delete bản TPxxx |
| 5 | 893851102574 | Trà xanh không nhài 0.5kg | Trùng tên với 1 SP khác (SKU: PVN1911) | Merge: giữ bản có barcode 893xxx, soft-delete bản TPxxx |
| 6 | PVN1911 | Trà xanh không nhài 0.5kg | Trùng tên với 1 SP khác (SKU: 893851102574) | Merge: giữ bản có barcode 893xxx, soft-delete bản TPxxx |


**Đề xuất**: Merge theo rule — giữ bản barcode 893xxx, soft-delete bản TPxxx / không barcode.
Xem chi tiết tại module `/admin/catalog/cleanup` (C1 W51).

---

## 3. SP Bán Hàng Thiếu Barcode GS1 VN (893xxx)

> **Rule** (memory ⭐⭐⭐): SP `is_for_sale=true` PHẢI có SKU hoặc barcode bắt đầu `893` (chuẩn GS1 VN).
> SP TP-xxx là mã nội bộ SX — KHÔNG dùng cho bán hàng.

**Tổng: 347 SP**

| STT | SKU | Tên SP | Lý do flag | Đề xuất |
|-----|-----|--------|-----------|----------|
| 1 | 10CTĐUCTDT | 10 Công Thức Đồ Uống Cải Thiện Doanh Thu | is_for_sale=true nhưng SKU "10CTĐUCTDT" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 2 | 100CTPCH | 100 Công Thức Pha Chế Hot | is_for_sale=true nhưng SKU "100CTPCH" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 3 | BB0005 | Bao tải 70*110 | is_for_sale=true nhưng SKU "BB0005" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 4 | TB-001 | Binh Lac Shaker 700ml | is_for_sale=true nhưng SKU "TB-001" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 5 | BOT-002 | Bot Cacao | is_for_sale=true nhưng SKU "BOT-002" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 6 | BOT-001 | Bot Matcha Nhat | is_for_sale=true nhưng SKU "BOT-001" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 7 | BLI701 | Bình lắc inox 700ml | is_for_sale=true nhưng SKU "BLI701" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 8 | BHNM | Bếp hồng ngoại mini 800W | is_for_sale=true nhưng SKU "BHNM" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 9 | BBPT | Bộ Bàn Pha trà | is_for_sale=true nhưng SKU "BBPT" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 10 | BFMC201 | Bột Frap Mix Catcher 200g | is_for_sale=true nhưng SKU "BFMC201" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 11 | BKLTM100G | Bột Khoai Lang Tím Mẫu 100Gr | is_for_sale=true nhưng SKU "BKLTM100G" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 12 | BLTCBB | Bột Làm Trân Châu Bao Bì Bạc | is_for_sale=true nhưng SKU "BLTCBB" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 13 | MSP0001 | Bột Whipping Cream (Mẫu 200g) | is_for_sale=true nhưng SKU "MSP0001" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 14 | BKMTM01 | Bột kem muối Tea mate | is_for_sale=true nhưng SKU "BKMTM01" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 15 | BPM | Bột phomai nguyên chất | is_for_sale=true nhưng SKU "BPM" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 16 | BPMV101 | Bột phô mai (vàng) 100g | is_for_sale=true nhưng SKU "BPMV101" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 17 | VT00010 | Bột pudding Sữa 1Kg | is_for_sale=true nhưng SKU "VT00010" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 18 | RAU CÂU DẺO | Bột rau câu DẺO Jelly Hoàng Yến 10gr * 12 gói | is_for_sale=true nhưng SKU "RAU CÂU DẺO" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 19 | BSDM101 | Bột sữa dừa (Mẫu 100g) | is_for_sale=true nhưng SKU "BSDM101" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 20 | CF-002 | Ca Phe Arabica | is_for_sale=true nhưng SKU "CF-002" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 21 | CF-001 | Ca Phe Robusta | is_for_sale=true nhưng SKU "CF-001" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 22 | CFHTTL2 | Café hạt truyền thống 1kg L2 | is_for_sale=true nhưng SKU "CFHTTL2" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 23 | DU-008 | Cappuccino | is_for_sale=true nhưng SKU "DU-008" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 24 | CM2M01 | Chai Mẫu 250 ML | is_for_sale=true nhưng SKU "CM2M01" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 25 | CHAI 1L | Chai Nhựa | is_for_sale=true nhưng SKU "CHAI 1L" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 26 | CM350ML | Chai mẫu 350ml | is_for_sale=true nhưng SKU "CM350ML" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 27 | CXM | Chanh xí muội | is_for_sale=true nhưng SKU "CXM" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 28 | CBN | Chày bar nhỏ | is_for_sale=true nhưng SKU "CBN" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 29 | CCDT01 | Chứng chỉ đào tạo | is_for_sale=true nhưng SKU "CCDT01" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 30 | CTM | Corner Tamping Mat | is_for_sale=true nhưng SKU "CTM" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 31 | M0019 | Cà Phê Hạt Thượng Hạng (Mẫu 100g) | is_for_sale=true nhưng SKU "M0019" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 32 | MCPHTTL2100GR | Cà Phê Hạt Truyền Thống Loại 2 Mẫu 100Gr | is_for_sale=true nhưng SKU "MCPHTTL2100GR" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 33 | M0001 | Cà Phê Pha Phin Số 9 (Mẫu 50g) | is_for_sale=true nhưng SKU "M0001" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 34 | M0020 | Cà phê Hạt Truyền Thống L1 (Mẫu 100g) | is_for_sale=true nhưng SKU "M0020" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 35 | M0024 | Cà phê Hạt Truyền Thống L2 (Mẫu 100g) | is_for_sale=true nhưng SKU "M0024" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 36 | DU-006 | Cà phê sữa đá | is_for_sale=true nhưng SKU "DU-006" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 37 | DU-007 | Cà phê đen đá | is_for_sale=true nhưng SKU "DU-007" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 38 | CGB01 | Cây ghim bill | is_for_sale=true nhưng SKU "CGB01" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 39 | CKM27 | Cây khuấy omniblend 27 cm | is_for_sale=true nhưng SKU "CKM27" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 40 | 40303016 | Cây tạo bọt - nhựa | is_for_sale=true nhưng SKU "40303016" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 41 | CĐTN | Cây đánh trứng nhỏ | is_for_sale=true nhưng SKU "CĐTN" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 42 | CK501 | Cốm Khô 500g | is_for_sale=true nhưng SKU "CK501" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 43 | DCT01 | Dao cắt thạch | is_for_sale=true nhưng SKU "DCT01" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 44 | DVK | Dịch Vụ Khác | is_for_sale=true nhưng SKU "DVK" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 45 | 4712523800079 | Gas làm kem 10v | is_for_sale=true nhưng SKU "4712523800079" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 46 | GITTS | Giấy in tem trà sữa | is_for_sale=true nhưng SKU "GITTS" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 47 | 4710007520628 | Hạt Agar Caramel 3,2kg | is_for_sale=true nhưng SKU "4710007520628" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 48 | 4710007520642 | Hạt Agar Cà Phê 3,2kg | is_for_sale=true nhưng SKU "4710007520642" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 49 | 4710007520635 | Hạt Agar Trà Xanh 3,2kg | is_for_sale=true nhưng SKU "4710007520635" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |
| 50 | 4710007520611 | Hạt Agar pha lê 3,2kg | is_for_sale=true nhưng SKU "4710007520611" / barcode "TRỐNG" không bắt đầu 893 | Bổ sung barcode GS1 VN (893...) hoặc tắt is_for_sale nếu không bán trực tiếp |


**Đề xuất**:
- Bổ sung barcode GS1 VN cho SP thật sự bán ra ngoài.
- SP chỉ dùng nội bộ (SX/dạy học) → tắt `is_for_sale=false`.
- Đăng ký barcode: GS1 VN https://gs1.org.vn/ (~1.5-3tr/năm).

---

## 4. SP Tên Trà/Chè Nhưng Quy Cách > 1kg

> **Rule** (memory ⭐): Wecha KHÔNG có bì trà đóng gói > 1kg.
> Nếu specifications > 1kg mà tên có Trà/Chè → khả năng là NVL bulk hoặc nhập nhầm quy cách.

**Tổng: 0 SP**

_Không có SP nào trong nhóm này._


**Đề xuất**:
- Nếu là NVL mua về SX: đổi `product_type=material`, tắt `is_for_sale=false`.
- Nếu nhập nhầm quy cách (5kg = 5×1kg): sửa `specifications` về đúng quy cách đóng gói.
- Nếu tổng tồn kho đang nhầm đơn vị: báo C10 SX kiểm tra inventory.

---

## Đề Xuất Hành Động Tổng Hợp

| Nhóm | Số SP | Hành động gợi ý | Ai thực hiện |
|------|-------|----------------|-------------|
| Data rác rõ ràng (Quạt, thiết bị điện tử...) | 0 | Soft-delete ngay (is_active=false) | C1 W51 đã làm |
| SP đáng nghi cần Letri review | 154 | Letri xác nhận → C1 batch ẩn | Letri → C1 |
| Trùng tên — merge | 3 cặp | Merge giữ 893xxx | C1 W51 cleanup |
| Thiếu barcode — bổ sung | 347 | Nhập barcode GS1 hoặc tắt is_for_sale | Kế toán + C1 |
| Trà > 1kg — kiểm tra quy cách | 0 | Review product_type + specifications | C10 SX + C1 |

**Ưu tiên**: Letri review 20 SP đáng nghi nhất (top 20 dòng đầu bảng Mục 1) → xác nhận ẩn hay giữ.

---

_Report sinh tự động bởi W52 (C8 QA). Không sửa data. Chỉ đọc._
_Next action: CEO ERP soạn batch action → paste cho C1 W51 thực thi._
