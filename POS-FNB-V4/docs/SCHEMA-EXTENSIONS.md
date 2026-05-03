# SCHEMA-EXTENSIONS.md — Bảng PostgreSQL bổ sung

---

## ⭐ 0. Phân loại Thu chịu thuế vs KHÔNG chịu thuế (BẮT BUỘC)

> Letri 2026-05-01: "Thu nào BỊ đánh thuế thì cộng vào doanh thu chịu thuế. Thu nào KHÔNG bị đánh thuế (như vốn góp) thì KHÔNG cộng. Vd thu lãi tiền gửi NH bị đánh thuế."

### Bảng `apipos_finance_categories` (master danh mục thu/chi + cờ chịu thuế)

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| code | varchar(40) UNIQUE | `BAN_HANG`, `LAI_NH`, `VON_GOP`, `HOAN_NCC`, `LUONG`, `MAT_BANG`... |
| name | varchar(100) | Tên hiển thị tiếng Việt |
| icon | varchar(8) | Emoji |
| loai | enum | `THU` / `CHI` |
| **chiu_thue** | bool | ⭐ TRUE = cộng vào DT chịu thuế / FALSE = loại trừ |
| thue_loai | enum nullable | `gtgt_tncn_kinh_doanh` (theo nhóm TT 40) / `tncn_lai_nh` (5% lãi NH) / `tncn_cho_thue` (riêng nhóm V) / null |
| sort_order | int | |
| is_default | bool | Hệ thống tạo sẵn, không xoá được |
| is_active | bool | |

### Seed data MẶC ĐỊNH cho thu/chi

#### Thu CHỊU THUẾ (cộng vào doanh thu tính thuế)

| Code | Tên | Icon | Loại thuế | Ghi chú |
|---|---|---|---|---|
| `BAN_HANG` | Doanh thu bán hàng | 🛒 | gtgt_tncn_kinh_doanh | Theo nhóm ngành đã chọn (TT 40). Đơn `hoan_thanh` tự ghi vào |
| `BAN_PHE_LIEU` | Bán phế liệu / tài sản cũ | ♻️ | gtgt_tncn_kinh_doanh | |
| `THU_DV_PHU` | Thu dịch vụ phụ (giao hàng, đóng gói...) | 📦 | gtgt_tncn_kinh_doanh | Cùng nhóm ngành chính |
| `LAI_NH` | Lãi tiền gửi ngân hàng | 🏦 | tncn_lai_nh | TNCN 5% riêng theo Luật TNCN, KHÔNG nhập nhóm ngành |
| `CHO_THUE_TS` | Cho thuê tài sản phụ | 🏢 | tncn_cho_thue | Nhóm V — VAT 5% + TNCN 5% riêng |
| `THU_KHAC_BT` | Thu khác (chịu thuế) | 💵 | gtgt_tncn_kinh_doanh | Default tick chịu thuế, khách có thể bỏ |

#### Thu KHÔNG chịu thuế (loại trừ khỏi tính thuế)

| Code | Tên | Icon | Lý do |
|---|---|---|---|
| `VON_GOP` | Vốn góp / vốn vay | 💼 | Không phải doanh thu kinh doanh |
| `HOAN_NCC` | Hoàn tiền nhà cung cấp | ↩️ | Refund, đã trừ ở chi phí gốc |
| `HOAN_THUE` | Hoàn thuế từ cơ quan thuế | 📨 | Không phát sinh thu nhập mới |
| `THU_NOI_BO` | Thu nội bộ (chuyển giữa chi nhánh) | 🔄 | Không xuất hoá đơn ra bên ngoài |
| `BOI_THUONG_BH` | Bồi thường bảo hiểm | 🛡️ | Theo Luật TNCN — miễn thuế |
| `THU_KHAC_KHONG` | Thu khác (không chịu thuế) | 📥 | Cờ tự đặt |

#### Chi (mọi chi đều coi là chi phí giảm lợi nhuận, không phân biệt thuế)

> Liệt kê chuẩn kế toán cho cửa hàng F&B Việt Nam. Phân nhóm theo VAS (chuẩn mực kế toán) + TT 200/2014 + thực tế quán cafe/trà sữa.

##### Nhóm A — Giá vốn & Vận hành trực tiếp (đi vào COGS)

| Code | Tên | Icon | Ghi chú |
|---|---|---|---|
| `NGUYEN_LIEU` | Nguyên liệu | 🍱 | Trà, sữa, đường, topping... auto cộng khi nhập kho |
| `BAO_BI` | Bao bì đóng gói | 📦 | Ly, ống hút, túi nilon, nắp |
| `CONG_CU_DUNG_CU` ⭐ | Công cụ dụng cụ | 🔪 | Dao, thớt, ly thuỷ tinh, máy xay nhỏ — phân bổ ≤ 1 năm |
| `KHAU_HAO_TSCD` ⭐ | **Khấu hao tài sản cố định** | 🏗️ | **Mới** — Máy pha, tủ lạnh, máy in bill, bàn ghế. Phân bổ 3-5 năm theo TT 45/2013/TT-BTC |

##### Nhóm B — Nhân sự

| Code | Tên | Icon | Ghi chú |
|---|---|---|---|
| `LUONG` | Lương nhân viên | 👥 | Lương cứng + lương ca + thưởng |
| `BHXH_BHYT` ⭐ | BHXH / BHYT / BHTN | 🏥 | Đóng theo Luật BHXH (8% + 1.5% + 1% NV; 17.5% + 3% + 1% chủ) |
| `THUONG_NV` ⭐ | Thưởng / phụ cấp NV | 🎁 | Tết, sinh nhật, doanh số |
| `DAO_TAO` ⭐ | Đào tạo nhân viên | 🎓 | Khoá pha chế, an toàn thực phẩm |
| `DONG_PHUC_BHO` ⭐ | Đồng phục / bảo hộ | 👕 | Áo, tạp dề, găng tay, khẩu trang |

##### Nhóm C — Mặt bằng & Tiện ích

| Code | Tên | Icon | Ghi chú |
|---|---|---|---|
| `MAT_BANG` | Thuê mặt bằng | 🏠 | Phân bổ ngày từ tháng |
| `DIEN_NUOC` | Điện nước | ⚡ | |
| `INTERNET_DT` ⭐ | Internet / Điện thoại | 📞 | Wifi quán, sim cho nhân viên |
| `BAO_TRI` | Bảo trì sửa chữa | 🔧 | Máy lạnh, máy pha, hệ thống nước |
| `VE_SINH` ⭐ | Vệ sinh môi trường | 🧹 | Phí thu gom rác, hoá chất tẩy rửa |

##### Nhóm D — Bán hàng & Marketing

| Code | Tên | Icon | Ghi chú |
|---|---|---|---|
| `MARKETING` | Marketing & quảng cáo | 📣 | FB Ads, Google, in tờ rơi |
| `PHI_NEN_TANG` ⭐ | Phí sàn TMĐT | 📲 | ShopeeFood/Grab/GoFood/BeFood (15-25% mỗi đơn) — sàn TỰ TRỪ |
| `PHI_GIAO_HANG_BAN` ⭐ | **Phí giao hàng mình chịu** | 🛵 | **Mới** — Tự book Grab/Ahamove/AhaMove giao cho khách, chủ quán trả ship |
| `HOA_HONG` ⭐ | Hoa hồng giới thiệu | 🤝 | Trả người giới thiệu khách / KOL |
| `KHUYEN_MAI_GIA_TRI` ⭐ | Quà tặng KM (bằng tiền) | 🎟️ | Áo, son tặng theo KM ở Sprint 4 — vốn quà |

**Phân biệt 2 loại phí ship**:
- `PHI_NEN_TANG`: khách đặt qua Shopee Food / Grab Food → sàn lấy 15-25% commission, mình KHÔNG đụng tiền ship
- `PHI_GIAO_HANG_BAN`: khách gọi quán trực tiếp → quán tự book Grab/Ahamove giao → quán trả ship (có thể thu lại 1 phần từ khách)

##### Nhóm E — Tài chính & Quản lý

| Code | Tên | Icon | Ghi chú |
|---|---|---|---|
| `PHI_NGAN_HANG` ⭐ | Phí ngân hàng | 🏦 | Phí chuyển khoản, phí POS swipe (~1.5%) |
| `LAI_VAY` ⭐ | Lãi vay ngân hàng | 💳 | Lãi vay vốn KD nếu có |
| `THUE_NOP` ⭐ | Thuế đã nộp (môn bài, GTGT, TNCN) | 📋 | KHÔNG cộng vào input tính thuế (đã nộp) |
| `DICH_VU_THUE_NGOAI` ⭐ | Thuê dịch vụ ngoài | 💼 | Kế toán thuê, IT, luật sư, marketing agency |
| `VAN_PHONG_PHAM` ⭐ | Văn phòng phẩm | 📎 | Giấy in bill, mực, sổ |
| `CHI_PHI_QUAN_LY` ⭐ | Chi phí quản lý chung | 🗂️ | Họp, công tác phí chủ |

##### Nhóm F — Vận chuyển & Khác

| Code | Tên | Icon | Ghi chú |
|---|---|---|---|
| `VAN_CHUYEN` | Vận chuyển hàng nhập | 🚚 | Phí ship NL từ NCC |
| `CHI_KHAC` | Chi khác | 📦 | Linh tinh không phân loại được |

⭐ = Bổ sung 2026-05-01 theo yêu cầu Letri (kế toán đầy đủ).

##### Khấu hao TSCĐ — chi tiết

Bảng riêng `apipos_finance_assets` quản lý TSCĐ:

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| ten | varchar(200) | "Máy pha cà phê La Marzocco" |
| nguyen_gia | int | Giá mua ban đầu |
| ngay_mua | date | |
| so_nam_phan_bo | int | 3 / 5 / 7 / 10 năm theo TT 45/2013 |
| gia_tri_thanh_ly | int | Giá trị còn lại sau hết hạn KH |
| trang_thai | enum | `dang_dung` / `da_thanh_ly` / `hong` |
| branch_id | uuid FK | |

→ Cron job daily: tính KH ngày = (nguyen_gia - gia_tri_thanh_ly) / (so_nam_phan_bo × 365) → ghi tự động vào ThuChi với `category=KHAU_HAO_TSCD`.

---

## ⭐ 0b. Số dư theo HÌNH THỨC THANH TOÁN (ví tiền)

Letri 2026-05-01: "Cho biết tiền chi thu theo hình thức thanh toán đang nằm trong ngân hàng hay tiền mặt còn bao nhiêu tiền."

### Bảng `apipos_finance_wallets`

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| code | varchar(40) UNIQUE | `TIEN_MAT`, `NH_VCB`, `MOMO`, `ZALOPAY`... |
| name | varchar(100) | "Tiền mặt", "Vietcombank Mr Trí", "MoMo 0901xxx" |
| icon | varchar(8) | 💵 / 🏦 / 📱 |
| loai | enum | `cash` / `bank` / `ewallet` / `voucher` |
| account_no | varchar(40) nullable | Số TK / SĐT ví |
| owner | varchar(100) nullable | Tên chủ tài khoản |
| so_du_ban_dau | bigint | Số dư khai báo ban đầu (lúc setup) |
| branch_id | uuid FK nullable | NULL = dùng chung mọi CN |
| is_active | bool | |

### Tính số dư hiện tại

```sql
-- Số dư = số dư ban đầu + tổng thu - tổng chi qua ví đó
SELECT
  w.id, w.name, w.icon,
  w.so_du_ban_dau
    + COALESCE((SELECT SUM(so_tien) FROM apipos_finance_thuchi
                WHERE wallet_id = w.id AND loai='THU' AND ngay <= NOW()), 0)
    - COALESCE((SELECT SUM(so_tien) FROM apipos_finance_thuchi
                WHERE wallet_id = w.id AND loai='CHI' AND ngay <= NOW()), 0)
  AS so_du_hien_tai
FROM apipos_finance_wallets w
WHERE w.is_active;
```

→ Bảng `apipos_finance_thuchi` thêm cột `wallet_id uuid FK → apipos_finance_wallets.id` (thay thế cột `phuong_thuc` text mơ hồ trong v3).

### Endpoint

- `GET /v1/finance/wallets` → list ví + số dư hiện tại
- `GET /v1/finance/wallets/:id/transactions?from=...&to=...` → lịch sử giao dịch ví đó
- `POST /v1/finance/wallets/transfer` → chuyển tiền giữa ví (vd rút ngân hàng → tiền mặt). Tạo 2 phiếu ThuChi: chi từ ví A + thu vào ví B, cùng `transfer_group_id`, KHÔNG ảnh hưởng doanh thu.

### Default seed (5 ví mặc định cho khách F&B Việt)

| Code | Tên | Icon | Loại | Mô tả |
|---|---|---|---|---|
| `TIEN_MAT` | Tiền mặt két | 💵 | cash | Tiền mặt tại quầy |
| `NH_CHINH` | Ngân hàng chính | 🏦 | bank | TK ngân hàng nhận chuyển khoản (khách điền tên NH thật) |
| `MOMO` | MoMo | 📱 | ewallet | |
| `ZALOPAY` | ZaloPay | 💙 | ewallet | |
| `SHOPEEPAY` | ShopeePay | 🛒 | ewallet | Khách trả qua Shopee Food |
| `GRABPAY` | GrabPay | 🟢 | ewallet | Khách trả qua Grab Food |
| `VNPAY` | VNPay QR | 🔷 | ewallet | |

→ Khách có thể thêm ví mới (vd ngân hàng phụ) qua trang Cài đặt → Ví & Tài khoản.

---

### Bảng `apipos_finance_thuchi` (mở rộng từ ThuChi v3)

Thêm 2 cột mới so với v3:

| Cột | Kiểu | Mô tả |
|---|---|---|
| ... | | (giữ id, ngay, loai, danh_muc, mo_ta, so_tien, phuong_thuc, branch_id, created_by, created_at từ v3) |
| category_id | uuid FK → `apipos_finance_categories` | thay thế `danh_muc` (text) |
| **chiu_thue_override** | bool nullable | NULL = theo `category.chiu_thue` mặc định / TRUE/FALSE = override thủ công cho phiếu này |
| order_id | uuid FK → `apipos_pos_orders` nullable | nếu là thu auto từ đơn POS hoàn thành |

→ Logic: `EFFECTIVE_chiu_thue = COALESCE(chiu_thue_override, category.chiu_thue)`

### Công thức Doanh thu chịu thuế Sprint 2

```sql
-- Doanh thu chịu thuế kỳ lọc (input cho /v1/tax/calculate)
SELECT SUM(t.so_tien)
FROM apipos_finance_thuchi t
JOIN apipos_finance_categories c ON c.id = t.category_id
WHERE t.loai = 'THU'
  AND COALESCE(t.chiu_thue_override, c.chiu_thue) = TRUE
  AND t.ngay BETWEEN :tu_ngay AND :den_ngay
  AND (:branch_id = 'ALL' OR t.branch_id = :branch_id);

-- Tách riêng theo loại thuế (cho multi-industry)
SELECT c.thue_loai, SUM(t.so_tien)
FROM apipos_finance_thuchi t
JOIN apipos_finance_categories c ON c.id = t.category_id
WHERE t.loai = 'THU' AND COALESCE(t.chiu_thue_override, c.chiu_thue) = TRUE
GROUP BY c.thue_loai;
-- → trả về: { gtgt_tncn_kinh_doanh: 14tr, tncn_lai_nh: 200k, tncn_cho_thue: 0 }
```

### Endpoint Sprint 5 mới

- `GET /v1/finance/income-summary?from=...&to=...&branch_id=...`
  → trả 2 nhóm: `chiu_thue` (breakdown theo category) + `khong_chiu_thue` (breakdown)
- `GET /v1/finance/expense-summary?from=...&to=...&branch_id=...`
  → trả breakdown 8 danh mục chi mặc định

---

> **Bổ sung 2026-05-01** theo yêu cầu Letri:
> - Modal tuỳ chỉnh món F&B (topping + đường + đá + ghi chú)
> - Khuyến mãi nâng cao đa ngành (combo / mua X tặng Y / quà theo số lượng / quà theo số tiền)
>
> Áp dụng cho Sprint 3 (POS + Inventory + Promotion).

---

## 1. POS Menu Options — tuỳ chỉnh món F&B

### `apipos_pos_menu_options`

Mỗi món có thể có nhiều **nhóm tuỳ chỉnh** (đường, đá, topping, size...).

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| menu_item_id | uuid FK → `apipos_pos_menu_items.id` | NULL = áp cho mọi món (vd "đường" áp cho mọi trà sữa) |
| group_code | varchar(40) | `duong` / `da` / `topping` / `size` / `ghi_chu` |
| group_name | varchar(100) | "Mức đường" / "Mức đá" / "Topping" |
| group_type | enum | `single` (radio) / `multiple` (checkbox) / `text` (textarea) |
| required | bool | bắt buộc chọn không |
| sort_order | int | |

### `apipos_pos_menu_option_choices`

Lựa chọn cụ thể trong nhóm.

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| option_id | uuid FK → `apipos_pos_menu_options.id` | |
| label | varchar(100) | "0%" / "30%" / "Trân Châu Đen" |
| extra_price | int | giá cộng thêm (10000 cho topping +10k, 0 cho đường) |
| extra_cost | int | giá vốn cộng thêm (cho cost engine Sprint 3) |
| stock_check | bool | có check tồn kho không (topping = true, đường = false) |
| stock_item_id | uuid FK → `apipos_inv_btp.id` nullable | link sang BTP để trừ kho |
| is_default | bool | mặc định chọn (đường 70%, đá 50%) |
| is_active | bool | |
| sort_order | int | |

### Seed data mẫu (mọi món F&B)

```sql
-- Nhóm đường (single)
INSERT apipos_pos_menu_options(group_code, group_name, group_type, menu_item_id) VALUES ('duong', 'Mức đường', 'single', NULL);
INSERT apipos_pos_menu_option_choices(option_id, label, is_default) VALUES (..., '0%', false), (..., '30%', false), (..., '50%', false), (..., '70%', true), (..., '100%', false);

-- Nhóm đá (single)
INSERT apipos_pos_menu_options(group_code, group_name, group_type, menu_item_id) VALUES ('da', 'Mức đá', 'single', NULL);
INSERT apipos_pos_menu_option_choices(option_id, label, is_default) VALUES (..., '0% (nóng)', false), (..., '30%', false), (..., '50%', true), (..., '70%', false), (..., '100%', false);

-- Topping (multiple, có check tồn kho)
INSERT apipos_pos_menu_options(group_code, group_name, group_type) VALUES ('topping', 'Topping', 'multiple');
INSERT apipos_pos_menu_option_choices(label, extra_price, stock_check, stock_item_id) VALUES
  ('Trân Châu Đen', 10000, true, '<id_btp_tcd>'),
  ('Trân Châu Hoàng Kim', 15000, true, '<id_btp_tchk>'),
  ('Thạch Phô Mai', 15000, true, '<id_btp_thach>'),
  ('Pudding Trứng', 10000, true, '<id_btp_pudding>'),
  ('Kem Macchiato', 15000, true, '<id_btp_kem>');
```

---

## 2. Order Item Options — lưu lựa chọn mỗi đơn

### `apipos_pos_order_item_options`

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| order_item_id | uuid FK → `apipos_pos_order_items.id` | |
| option_id | uuid FK → `apipos_pos_menu_options.id` | |
| choice_id | uuid FK → `apipos_pos_menu_option_choices.id` nullable | NULL nếu group_type=text |
| value_text | text nullable | dùng cho ghi chú riêng (group_type=text) |
| extra_price | int | snapshot giá tại thời điểm bán (vd topping tăng giá sau này không ảnh hưởng đơn cũ) |
| extra_cost | int | snapshot giá vốn |

### Ví dụ 1 đơn

```
order_item: Trà Sữa Wecha × 2  base_price=35000
├─ option Đường → choice "70%"  (+0)
├─ option Đá → choice "50%"  (+0)
├─ option Topping → choice "Trân Châu Đen"  (+10000)
├─ option Topping → choice "Pudding Trứng"  (+10000)
└─ option Ghi chú → value_text "Ít đắng, mang đi"

→ Total = (35000 + 10000 + 10000) × 2 = 110.000đ
→ Cost = (12000 + 3000 + 4000) × 2 = 38.000đ
→ Profit margin = 65%
```

---

## 3. Promotions — 6 loại nâng cao

### `apipos_pos_promotions` (mở rộng)

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| code | varchar(40) UNIQUE | `KM001` |
| ten_km | varchar(200) | "Combo Đôi Lứa: 2 trà sữa + 1 bánh = 90k" |
| loai | enum ⭐ | `percent` / `amount` / `combo` / `buy_x_get_y` / `gift_by_qty` / `gift_by_amount` / `points` |
| nganh_ap_dung | jsonb | `["fnb"]` / `["thoi_trang", "my_pham"]` / `["all"]` |
| min_order | int | đơn tối thiểu áp dụng |
| max_discount | int | giảm tối đa (cap) |
| trigger_qty | int | nhập cho buy_x_get_y, gift_by_qty (số ly tối thiểu) |
| trigger_amount | int | nhập cho gift_by_amount (đơn tối thiểu cho quà) |
| value_pct | decimal(5,2) | % giảm (loại percent) |
| value_amount | int | số tiền giảm (loại amount) |
| combo_price | int | giá combo (loại combo) |
| ngay_bat_dau | timestamp | |
| ngay_ket_thuc | timestamp | |
| so_lan_toi_da | int | quota tổng (0 = unlimited) |
| da_su_dung | int | counter |
| branch_ids | jsonb | `["ALL"]` / `["CN001", "CN002"]` |
| kenh_ap_dung | jsonb | `["pos", "shopee", "grab"]` |
| trang_thai | enum | `active` / `paused` / `expired` |

### `apipos_pos_promotion_combo_items`

Chi tiết món trong combo (loại = `combo`).

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| promotion_id | uuid FK | |
| menu_item_id | uuid FK nullable | NULL = bất kỳ món trong category |
| category_id | uuid FK nullable | NULL = chỉ định 1 món cụ thể |
| qty_required | int | số lượng cần |

Ví dụ combo "2 trà sữa + 1 bánh = 90k":
- Row 1: category_id=`tra_sua`, qty_required=2
- Row 2: category_id=`banh`, qty_required=1

### `apipos_pos_promotion_gifts`

Kho quà tặng cho `gift_by_qty` + `gift_by_amount` + `buy_x_get_y`.

| Cột | Kiểu | Mô tả |
|---|---|---|
| id | uuid PK | |
| promotion_id | uuid FK | |
| gift_type | enum | `menu_item` (món F&B) / `physical` (áo, son, hàng tặng vật lý) |
| menu_item_id | uuid FK nullable | nếu gift_type=menu_item |
| physical_name | varchar(200) | "Áo thun Wecha size M đen" |
| physical_value | int | giá trị quy đổi (cho báo cáo) |
| stock_total | int | tổng số kho quà nhập |
| stock_remaining | int | còn lại |
| low_stock_alert | int | cảnh báo khi còn ≤ N |
| qty_per_use | int | mỗi lần KM tặng bao nhiêu (default 1) |

### Ví dụ data 6 loại

| KM | loai | Cấu hình |
|---|---|---|
| Giảm 10% đơn ≥100k | `percent` | value_pct=10, max_discount=50000, min_order=100000 |
| Giảm 20k đơn ≥200k | `amount` | value_amount=20000, min_order=200000 |
| Combo 2 trà + 1 bánh = 90k | `combo` | combo_price=90000, combo_items=[(tra_sua,2),(banh,1)] |
| Mua 2 cà phê tặng 1 cà phê S | `buy_x_get_y` | trigger_qty=2 (category cafe), gift=ca_phe_den_S |
| Mua 5 ly tặng 1 áo thun | `gift_by_qty` | trigger_qty=5, gift=physical "Áo Wecha M" stock 50 |
| Đơn ≥500k tặng son | `gift_by_amount` | trigger_amount=500000, gift=physical "Son Wecha" stock 30 |

---

## 4. Logic checkout — apply promotion engine

Sprint 3 backend cần module `PromotionEngine`:

```typescript
async applyPromotions(orderId: string): Promise<DiscountResult> {
  const order = await getOrder(orderId);
  const eligiblePromotions = await findEligible(order); // theo nganh, branch, kenh, ngày
  let bestDiscount = 0;
  let appliedPromos = [];
  let gifts = [];

  for (const km of eligiblePromotions) {
    switch (km.loai) {
      case 'percent':
      case 'amount':
        // tính giảm
        break;
      case 'combo':
        // check items match → giảm xuống combo_price
        break;
      case 'buy_x_get_y':
        // check qty match → tặng món có sẵn (cộng vào order_items với price=0, mark is_gift=true)
        break;
      case 'gift_by_qty':
      case 'gift_by_amount':
        // check trigger → check stock_remaining > 0 → trừ kho quà → add to gifts[]
        break;
    }
  }

  return { discount: bestDiscount, appliedPromos, gifts };
}
```

### Quy tắc ưu tiên (anh cần verify)

1. **Mặc định**: tự chọn KM giảm nhiều nhất (lợi cho khách)
2. **Chồng KM** (stack):
   - `percent` + `amount` + `combo`: KHÔNG chồng được — chỉ chọn 1 KM giảm tiền
   - `gift_by_*` + `buy_x_get_y`: CÓ thể chồng (đơn vừa giảm, vừa được quà)
   - `points` (đổi điểm VIP): luôn áp riêng, không xung đột
3. **Mã KM thủ công** (khách nhập code) ưu tiên hơn KM tự động

---

## 5. UI flow đã mockup

| Mockup | Loại KM thể hiện | File |
|---|---|---|
| 02-pos-banhang.html | Modal tuỳ chỉnh món F&B (topping/đường/đá) + giỏ hàng có badge KM | `mockup/02-pos-banhang.html` |
| 04-khuyenmai-nangcao.html | 6 loại KM với sample data | `mockup/04-khuyenmai-nangcao.html` (worker đang build) |

---

## 6. Câu hỏi cần Letri verify

1. Quy tắc chồng KM ở mục 4 — anh có muốn cho phép chồng `gift_by_*` với `percent` không? (em đề xuất CÓ vì khách thấy "vừa giảm vừa quà" hấp dẫn)
2. Khi kho quà hết (stock_remaining=0): tự động tạm dừng KM, hay vẫn áp KM nhưng không tặng quà?
3. Quà vật lý (áo, son) có cần in thêm vào hoá đơn không? Hay chỉ ghi vào sổ quà tặng riêng?
4. Combo có cho phép "giảm % thêm" trên giá combo không (vd combo 90k giảm thêm 10% cho VIP)? Em đề xuất KHÔNG (combo đã rẻ rồi).
