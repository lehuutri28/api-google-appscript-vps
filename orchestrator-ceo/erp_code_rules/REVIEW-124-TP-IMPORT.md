# 📋 Danh sách 124 Thành phẩm chờ import

> **File chờ Letri review trước khi đẩy lên VPS production.**
> Nguồn: `/tmp/import-tp-final.sql` parse từ Excel `cong_thuc_san_xuat.xlsx`
> Rule tên SP: `{Tên TP} {Brand} {Trọng lượng}`

## 📊 Tổng: 123 TP

- **117 TP TỰ SẢN XUẤT** (5 brand owned, `is_for_production=true`)
- **6 TP THƯƠNG MẠI nhập** (`is_for_production=false`, `catalog_main_category=GOODS_VAT_TRADING`)

## 🏭 Tóm tắt theo brand

| Loại | Brand | Số lượng |
|---|---|---|
| Tự SX | Wecha | 40 |
| Tự SX | Safe King | 31 |
| Tự SX | Royal's | 29 |
| Tự SX | Cafehè | 12 |
| Tự SX | Todeli | 5 |
| Thương mại | Hướng Đi | 6 |

---

# 🏭 PHẦN 1 — TP TỰ SẢN XUẤT

## Wecha — 40 TP

| # | Tên thành phẩm | SKU |
|---|---|---|
| 1 | Hồng trà Anh Minh Wecha 1kg | `TP-HONG-TRA-ANH-MINH-WECHA-1KG` |
| 2 | Hồng trà Gongcha Wecha 10kg | `TP-HONG-TRA-GONGCHA-WECHA-10KG` |
| 3 | Hồng trà bá tước Wecha 120kg | `TP-HONG-TRA-BA-TUOC-WECHA-120KG` |
| 4 | Hồng trà bá tước 2 Wecha 105kg | `TP-HONG-TRA-BA-TUOC-2-WECHA-105KG` |
| 5 | Hồng trà quán Wecha Wecha 25kg | `TP-HONG-TRA-QUAN-WECHA-WECHA-25KG` |
| 6 | Hồng trà túi bạc Wecha 60kg | `TP-HONG-TRA-TUI-BAC-WECHA-60KG` |
| 7 | Lục trà hoa nhài Wecha 80kg | `TP-LUC-TRA-HOA-NHAI-WECHA-80KG` |
| 8 | Olong hoa hồng túi lọc Wecha 545kg | `TP-OLONG-HOA-HONG-TUI-LOC-WECHA-545KG` |
| 9 | Olong osmanthus túi lọc Wecha 6.5kg | `TP-OLONG-OSMANTHUS-TUI-LOC-WECHA-6-5KG` |
| 10 | Olong sakura Wecha 35kg | `TP-OLONG-SAKURA-WECHA-35KG` |
| 11 | Olong xuân xanh túi lọc Wecha 1.2kg | `TP-OLONG-XUAN-XANH-TUI-LOC-WECHA-1-2KG` |
| 12 | Olong xuân xanh wecha Wecha 18kg | `TP-OLONG-XUAN-XANH-WECHA-WECHA-18KG` |
| 13 | Trà Bá Tước WECHA Wecha 120kg | `TP-TRA-BA-TUOC-WECHA-WECHA-120KG` |
| 14 | Trà D2 Wecha 25kg | `TP-TRA-D2-WECHA-25KG` |
| 15 | Trà Olong Phú Quý WECHA Wecha 25kg | `TP-TRA-OLONG-PHU-QUY-WECHA-WECHA-25KG` |
| 16 | Trà Olong Rang Wecha 30kg | `TP-TRA-OLONG-RANG-WECHA-30KG` |
| 17 | Trà Olong gạo loại 1 Wecha 170kg | `TP-TRA-OLONG-GAO-LOAI-1-WECHA-170KG` |
| 18 | Trà Olong lài sữa Wecha 46kg | `TP-TRA-OLONG-LAI-SUA-WECHA-46KG` |
| 19 | Trà Olong sữa Wecha 30kg | `TP-TRA-OLONG-SUA-WECHA-30KG` |
| 20 | Trà Olong sữa (GC1) Wecha 30.1kg | `TP-TRA-OLONG-SUA-GC1-WECHA-30-1KG` |
| 21 | Trà Quế Wecha 100kg | `TP-TRA-QUE-WECHA-100KG` |
| 22 | Trà gạo lức matcha NB túi lọc Wecha 10kg | `TP-TRA-GAO-LUC-MATCHA-NB-TUI-LOC-WECHA` |
| 23 | Trà gạo sencha túi lọc Wecha 12.5kg | `TP-TRA-GAO-SENCHA-TUI-LOC-WECHA-12-5KG` |
| 24 | Trà gừng Wecha 100kg | `TP-TRA-GUNG-WECHA-100KG` |
| 25 | Trà lá dứa Wecha 480kg | `TP-TRA-LA-DUA-WECHA-480KG` |
| 26 | Trà sencha kiều mạch túi lọc Wecha 12.5kg | `TP-TRA-SENCHA-KIEU-MACH-TUI-LOC-WECHA-` |
| 27 | Trà shan tuyết cổ thụ Wecha 5kg | `TP-TRA-SHAN-TUYET-CO-THU-WECHA-5KG` |
| 28 | Trà shan tuyết nướng Wecha 5kg | `TP-TRA-SHAN-TUYET-NUONG-WECHA-5KG` |
| 29 | Trà sữa đường đen Xinfutang Wecha 11kg | `TP-TRA-SUA-UONG-EN-XINFUTANG-WECHA-11K` |
| 30 | Trà thiết quan âm Wecha 5kg | `TP-TRA-THIET-QUAN-AM-WECHA-5KG` |
| 31 | Trà xanh hoa nhài wecha Wecha 10kg | `TP-TRA-XANH-HOA-NHAI-WECHA-WECHA-10KG` |
| 32 | Trà xanh không nhài loại 2 Wecha 14kg | `TP-TRA-XANH-KHONG-NHAI-LOAI-2-WECHA-14` |
| 33 | Trà đen Wecha 100kg | `TP-TRA-EN-WECHA-100KG` |
| 34 | Trà đen AQ Wecha 50kg | `TP-TRA-EN-AQ-WECHA-50KG` |
| 35 | Trà đen Ceylon Wecha Wecha 20kg | `TP-TRA-EN-CEYLON-WECHA-WECHA-20KG` |
| 36 | Trà đen assam Wecha 135kg | `TP-TRA-EN-ASSAM-WECHA-135KG` |
| 37 | Trà đen assam cao cấp Wecha 15kg | `TP-TRA-EN-ASSAM-CAO-CAP-WECHA-15KG` |
| 38 | Trà đen chị Nhi NT Wecha 60kg | `TP-TRA-EN-CHI-NHI-NT-WECHA-60KG` |
| 39 | Trà đào túi lọc Wecha 9.5kg | `TP-TRA-AO-TUI-LOC-WECHA-9-5KG` |
| 40 | Trà đào túi lọc 2 Wecha 9.5kg | `TP-TRA-AO-TUI-LOC-2-WECHA-9-5KG` |

## Safe King — 31 TP

| # | Tên thành phẩm | SKU |
|---|---|---|
| 1 | Set Trà Sữa Khoai Môn Safe King 39.9kg | `TP-SET-TRA-SUA-KHOAI-MON-SAFE-KING-39-` |
| 2 | Set Trà Sữa Matcha Safe King 635.7kg | `TP-SET-TRA-SUA-MATCHA-SAFE-KING-635-7K` |
| 3 | Set Trà Sữa Phúc Long Safe King 38.2kg | `TP-SET-TRA-SUA-PHUC-LONG-SAFE-KING-38-` |
| 4 | Set Trà Sữa Socola Safe King 36.9kg | `TP-SET-TRA-SUA-SOCOLA-SAFE-KING-36-9KG` |
| 5 | Set trà sữa GongCha Safe King 10kg | `TP-SET-TRA-SUA-GONGCHA-SAFE-KING-10KG` |
| 6 | Set trà sữa KOI Safe King 10kg | `TP-SET-TRA-SUA-KOI-SAFE-KING-10KG` |
| 7 | Set trà sữa Thái xanh Safe King 9kg | `TP-SET-TRA-SUA-THAI-XANH-SAFE-KING-9KG` |
| 8 | Set trà sữa Thái đỏ Safe King 9kg | `TP-SET-TRA-SUA-THAI-O-SAFE-KING-9KG` |
| 9 | Set trà sữa nướng Yihetang Safe King 9kg | `TP-SET-TRA-SUA-NUONG-YIHETANG-SAFE-KIN` |
| 10 | Siro Blue Curacao Safe King 142.7kg | `TP-SIRO-BLUE-CURACAO-SAFE-KING-142-7KG` |
| 11 | Siro bạc hà Safe King 872.6kg | `TP-SIRO-BAC-HA-SAFE-KING-872-6KG` |
| 12 | Siro cam Safe King 168.1kg | `TP-SIRO-CAM-SAFE-KING-168-1KG` |
| 13 | Siro chanh Safe King 248.1kg | `TP-SIRO-CHANH-SAFE-KING-248-1KG` |
| 14 | Siro chôm chôm Safe King 107.3kg | `TP-SIRO-CHOM-CHOM-SAFE-KING-107-3KG` |
| 15 | Siro cốm non Safe King 110.6kg | `TP-SIRO-COM-NON-SAFE-KING-110-6KG` |
| 16 | Siro dâu Safe King 255.3kg | `TP-SIRO-DAU-SAFE-KING-255-3KG` |
| 17 | Siro dưa lưới Safe King 158.8kg | `TP-SIRO-DUA-LUOI-SAFE-KING-158-8KG` |
| 18 | Siro mãng cầu Safe King 186.8kg | `TP-SIRO-MANG-CAU-SAFE-KING-186-8KG` |
| 19 | Siro mãng cầu (2F) Safe King 186.4kg | `TP-SIRO-MANG-CAU-2F-SAFE-KING-186-4KG` |
| 20 | Siro mãng cầu (hương 355) Safe King 186.4kg | `TP-SIRO-MANG-CAU-HUONG-355-SAFE-KING-1` |
| 21 | Siro mãng cầu 05 Safe King 189.7kg | `TP-SIRO-MANG-CAU-05-SAFE-KING-189-7KG` |
| 22 | Siro măng cụt Safe King 294.2kg | `TP-SIRO-MANG-CUT-SAFE-KING-294-2KG` |
| 23 | Siro nhãn Safe King 107.3kg | `TP-SIRO-NHAN-SAFE-KING-107-3KG` |
| 24 | Siro thơm Safe King 132.3kg | `TP-SIRO-THOM-SAFE-KING-132-3KG` |
| 25 | Siro tiramisu Safe King 812.7kg | `TP-SIRO-TIRAMISU-SAFE-KING-812-7KG` |
| 26 | Siro vải Safe King 184.3kg | `TP-SIRO-VAI-SAFE-KING-184-3KG` |
| 27 | Siro vải (BL) Safe King 184.3kg | `TP-SIRO-VAI-BL-SAFE-KING-184-3KG` |
| 28 | Siro vải 05 Safe King 184.2kg | `TP-SIRO-VAI-05-SAFE-KING-184-2KG` |
| 29 | Siro đào Safe King 206kg | `TP-SIRO-AO-SAFE-KING-206KG` |
| 30 | Siro đào 1 Safe King 126kg | `TP-SIRO-AO-1-SAFE-KING-126KG` |
| 31 | Siro ổi Safe King 256.4kg | `TP-SIRO-OI-SAFE-KING-256-4KG` |

## Royal's — 29 TP

| # | Tên thành phẩm | SKU |
|---|---|---|
| 1 | Brulee chocolate Royal's 0.5kg | `TP-BRULEE-CHOCOLATE-ROYAL-S-0-5KG` |
| 2 | Brulee matcha Royal's 60g | `TP-BRULEE-MATCHA-ROYAL-S-60G` |
| 3 | Brulee taro Royal's 1l | `TP-BRULEE-TARO-ROYAL-S-1L` |
| 4 | Bột Pudding Royal's 0.8kg | `TP-BOT-PUDDING-ROYAL-S-0-8KG` |
| 5 | Bột cacao Royal's 2.5kg | `TP-BOT-CACAO-ROYAL-S-2-5KG` |
| 6 | Bột cake Royal's 2l | `TP-BOT-CAKE-ROYAL-S-2L` |
| 7 | Bột genmaicha Royal's 0.5kg | `TP-BOT-GENMAICHA-ROYAL-S-0-5KG` |
| 8 | Bột kem bơ pháp Royal's 1.7kg | `TP-BOT-KEM-BO-PHAP-ROYAL-S-1-7KG` |
| 9 | Bột kem phômai Royal's 16.9kg | `TP-BOT-KEM-PHOMAI-ROYAL-S-16-9KG` |
| 10 | Bột kem phômai (BL) Royal's 1kg | `TP-BOT-KEM-PHOMAI-BL-ROYAL-S-1KG` |
| 11 | Bột kem sữa chua Royal's 0.5kg | `TP-BOT-KEM-SUA-CHUA-ROYAL-S-0-5KG` |
| 12 | Bột khoai lang tím Royal's 7.5kg | `TP-BOT-KHOAI-LANG-TIM-ROYAL-S-7-5KG` |
| 13 | Bột làm bánh HongKong Royal's 0.5kg | `TP-BOT-LAM-BANH-HONGKONG-ROYAL-S-0-5KG` |
| 14 | Bột làm kem Bingsu Royal's 0.5kg | `TP-BOT-LAM-KEM-BINGSU-ROYAL-S-0-5KG` |
| 15 | Bột làm kem tươi Royal's 1kg | `TP-BOT-LAM-KEM-TUOI-ROYAL-S-1KG` |
| 16 | Bột làm kem viên Royal's 1kg | `TP-BOT-LAM-KEM-VIEN-ROYAL-S-1KG` |
| 17 | Bột làm trân châu Royal's 0.5kg | `TP-BOT-LAM-TRAN-CHAU-ROYAL-S-0-5KG` |
| 18 | Bột phômai Royal's 10kg | `TP-BOT-PHOMAI-ROYAL-S-10KG` |
| 19 | Bột phômai (BL) Royal's 0.5kg | `TP-BOT-PHOMAI-BL-ROYAL-S-0-5KG` |
| 20 | Bột sương sáo Royal's 1l | `TP-BOT-SUONG-SAO-ROYAL-S-1L` |
| 21 | Bột sữa Royal Royal's 0.5kg | `TP-BOT-SUA-ROYAL-ROYAL-S-0-5KG` |
| 22 | Bột sữa Royal 1kg Royal's 1l | `TP-BOT-SUA-ROYAL-1KG-ROYAL-S-1L` |
| 23 | Bột sữa dừa Royal's 48.1kg | `TP-BOT-SUA-DUA-ROYAL-S-48-1KG` |
| 24 | Bột sữa hạnh nhân Royal's 13.1kg | `TP-BOT-SUA-HANH-NHAN-ROYAL-S-13-1KG` |
| 25 | Bột sữa hạt phỉ Royal's 13.3kg | `TP-BOT-SUA-HAT-PHI-ROYAL-S-13-3KG` |
| 26 | Bột sữa khoai môn Royal's 1kg | `TP-BOT-SUA-KHOAI-MON-ROYAL-S-1KG` |
| 27 | Bột sữa yến mạch Royal's 13.1kg | `TP-BOT-SUA-YEN-MACH-ROYAL-S-13-1KG` |
| 28 | Bột xathan gum Royal's 2l | `TP-BOT-XATHAN-GUM-ROYAL-S-2L` |
| 29 | Bột đường đen Royal's 100g | `TP-BOT-UONG-EN-ROYAL-S-100G` |

## Cafehè — 12 TP

| # | Tên thành phẩm | SKU |
|---|---|---|
| 1 | Café hạt truyền thống R2 Cafehè 1l | `TP-CAFE-HAT-TRUYEN-THONG-R2-CAFEHE-1L` |
| 2 | Ceylon bì bạc Cafehè 1l | `TP-CEYLON-BI-BAC-CAFEHE-1L` |
| 3 | Cà phê hạt cao cấp cân bằng Cafehè 1kg | `TP-CA-PHE-HAT-CAO-CAP-CAN-BANG-CAFEHE-` |
| 4 | Cà phê hạt thượng hạng Cafehè 100g | `TP-CA-PHE-HAT-THUONG-HANG-CAFEHE-100G` |
| 5 | Cà phê hạt truyền thống loại 1 Cafehè 0.5kg | `TP-CA-PHE-HAT-TRUYEN-THONG-LOAI-1-CAFE` |
| 6 | Cà phê hạt truyền thống loại 2 Cafehè 0.5kg | `TP-CA-PHE-HAT-TRUYEN-THONG-LOAI-2-CAFE` |
| 7 | Cà phê pha phin số 9 Cafehè 1kg | `TP-CA-PHE-PHA-PHIN-SO-9-CAFEHE-1KG` |
| 8 | Cà phê pha phin thượng hạng Cafehè 1l | `TP-CA-PHE-PHA-PHIN-THUONG-HANG-CAFEHE-` |
| 9 | Olong xuân xanh espresso Cafehè 25kg | `TP-OLONG-XUAN-XANH-ESPRESSO-CAFEHE-25K` |
| 10 | Trà Olong Phú Quý Espresso Cafehè 30kg | `TP-TRA-OLONG-PHU-QUY-ESPRESSO-CAFEHE-3` |
| 11 | Trà đen Ceylon Espresso Cafehè 10kg | `TP-TRA-EN-CEYLON-ESPRESSO-CAFEHE-10KG` |
| 12 | Trà đen assam espresso Cafehè 5kg | `TP-TRA-EN-ASSAM-ESPRESSO-CAFEHE-5KG` |

## Todeli — 5 TP

| # | Tên thành phẩm | SKU |
|---|---|---|
| 1 | Sốt caramel Todeli 221.4kg | `TP-SOT-CARAMEL-TODELI-221-4KG` |
| 2 | Sốt caramel 1 Todeli 164.9kg | `TP-SOT-CARAMEL-1-TODELI-164-9KG` |
| 3 | Đường nâu mật mía Todeli 1l | `TP-UONG-NAU-MAT-MIA-TODELI-1L` |
| 4 | Đường đen bí đao (không nhãn) Todeli 0.5kg | `TP-UONG-EN-BI-AO-KHONG-NHAN-TODELI-0-5` |
| 5 | Đường đen bí đao (nhãn) Todeli 1kg | `TP-UONG-EN-BI-AO-NHAN-TODELI-1KG` |

---

# 🛒 PHẦN 2 — TP THƯƠNG MẠI NHẬP

> Theo handover 25/4: Excel có công thức nhưng DB toàn brand thương mại → Letri đã chốt thương mại

## Hướng Đi — 6 TP

| # | Tên thành phẩm | SKU |
|---|---|---|
| 1 | Hoa atiso đỏ Hướng Đi 960g | `TP-HOA-ATISO-O-HUONG-I-960G` |
| 2 | Hoa atiso đỏ 500g Hướng Đi 1.16kg | `TP-HOA-ATISO-O-500G-HUONG-I-1-16KG` |
| 3 | Hoa đậu biếc Hướng Đi 920g | `TP-HOA-AU-BIEC-HUONG-I-920G` |
| 4 | Lúa mạch Hướng Đi 5kg | `TP-LUA-MACH-HUONG-I-5KG` |
| 5 | Nụ cúc Hướng Đi 3kg | `TP-NU-CUC-HUONG-I-3KG` |
| 6 | Đường malto Hướng Đi 1l | `TP-UONG-MALTO-HUONG-I-1L` |


---

## ⚙️ Field common của 124 INSERT

| Field | Giá trị TP SX | Giá trị TP TM |
|---|---|---|
| `unit` | `kg` | `kg` |
| `catalog_main_category` | `GOODS_VAT_PRODUCTION` | `GOODS_VAT_TRADING` |
| `product_subtype` | `WHOLESALE_GOODS` | `WHOLESALE_GOODS` |
| `is_for_production` | `true` | `false` |
| `is_for_sale` | `true` | `true` |
| `is_for_purchase` | `false` | `false` |
| `is_active` | `true` | `true` |
| `tenant_id` | `(SELECT id FROM tenants LIMIT 1)` | `(SELECT id FROM tenants LIMIT 1)` |

## 🔒 An toàn

- Mỗi INSERT có guard `WHERE NOT EXISTS (SELECT 1 FROM products WHERE LOWER(name)=LOWER(...))` → không tạo trùng nếu đã có
- File đã bỏ BEGIN/COMMIT → mỗi INSERT độc lập (1 fail không rollback toàn bộ)
- Sau khi Letri OK, Opus sẽ scp + chạy `psql -f` → đếm count + báo cáo


---

## 🚨 VẤN ĐỀ DATA — 1 row cần Letri quyết

### Row #124: `TP-TRA-SA-480KG`

| Field | Giá trị |
|-------|---------|
| `name` | `Trả Sả 480kg` ← typo "Trả" thay vì "Trà"? |
| `brand_name` | **`NULL`** ← không khớp brand nào |
| Trọng lượng | **`480kg`** ← bất thường (TP khác max ~16.9kg) |
| `catalog_main_category` | `GOODS_VAT_PRODUCTION` |
| `is_for_production` | `true` |

**Nghi vấn:**
- Có thể Excel ghi sai trọng lượng (4.80kg? 480g?)
- Brand không xác định — có thể Wecha (vì là trà) hoặc thương mại
- "Trả" là typo của "Trà"

**Đề xuất:**
- (a) Skip row này, không import
- (b) Import nhưng sửa trọng lượng + thêm brand Wecha
- (c) Letri kiểm tra Excel gốc rồi quyết

→ **Em mặc định SKIP row này khi chạy import, trừ khi Letri chỉ định khác.**
