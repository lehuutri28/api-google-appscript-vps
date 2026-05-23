# Mockup — Khách hàng MISA 57 cột (Wave 12)

**Tác giả**: C11 Marketing — Worker Sonnet 4.6
**Ngày**: 23/5/2026
**Phase**: 2 — UI Mockup (sau GAP analysis Phase 1)

---

## 5 File Mockup

| File | Mô tả | Tương tác chính |
|------|-------|----------------|
| `01-table-list-57col.html` | Bảng danh sách KH + modal "Tuỳ chỉnh cột" 65 cột chia 9 nhóm | Click "⚙️ Tuỳ chỉnh cột" để mở modal |
| `02-excel-export-popup.html` | Popup xuất Excel: 4 preset + chọn định dạng + phạm vi | Chọn radio preset, switch "Tự chọn" để mở picker cột |
| `03-excel-import-wizard.html` | Wizard 4 bước nhập từ Excel | Click qua từng bước, hover tooltip lỗi bước 3 |
| `04-tien-ich-menu-day-du.html` | Dropdown Tiện ích 14 mục, 4 section, submenu | Click "🛠 Tiện ích" để mở, hover từng mục thấy mô tả |
| `05-customer-detail-tab-9.html` | Chi tiết KH 10 tab (8 nhóm chuẩn + 💎 Điểm+Ưu đãi + Wecha) | Click tab, bấm "Lưu thay đổi" |

---

## Design Tokens

| Token | Giá trị | Dùng cho |
|-------|---------|---------|
| `bgBase` | `#0d1a0e` | Nền tổng toàn trang |
| `gold` | `#C9A84C` | Header, accent, active state, badge VIP |
| `green` | `#3A6B2A` | Nút primary action |
| `greenLt` | `#4CAF50` | Trạng thái OK, success, active |
| `coffee` | `#8B5E3C` | Secondary action, Wecha custom tags |
| `textP` | `#E8E0D0` | Text chính |
| `textS` | `#9A9080` | Text phụ, label |
| `textM` | `#5A5448` | Text muted, disabled, placeholder |
| `warn` | `#F5A623` | Cảnh báo, công nợ, cột chưa có trong DB |
| `err` | `#E53935` | Lỗi, nợ quá hạn |
| `info` | `#42A5F5` | Info, link |
| Glass card | `rgba(15,28,15,0.70)` + `blur(16px)` + `border rgba(90,130,60,0.35)` | Mọi card/modal/panel |

Font: **Be Vietnam Pro** (body) + **Lexend** (heading/số lớn) + **JetBrains Mono** (code/mã/SĐT)

---

## 65 Cột = 57 MISA + 8 Wecha (9 nhóm)

### Nhóm 1 — Thông tin cơ bản (8 cột)
`customer_code*` · `full_name*` · `customer_type` · `is_supplier` · `is_internal` · `classification` · `source` · `is_active`

### Nhóm 2 — Liên hệ (5 cột)
`phone` · `contact_mobile` · `email` · `website` · `fax` ⚠NEW

### Nhóm 3 — Giấy tờ tuỳ thân (4 cột)
`id_number` · `id_issue_date` · `id_issue_place` · `passport_number` ⚠NEW

### Nhóm 4 — Địa chỉ mở rộng (7 cột)
`country` · `province_name` · `district_name` · `ward_name` · `address` · `delivery_address` · `postal_code` ⚠NEW

### Nhóm 5 — Người nhận hoá đơn (5 cột)
`invoice_recipient_name` · `invoice_recipient_email` · `invoice_recipient_phone` · `invoice_address` ⚠NEW · `invoice_tax_code` ⚠NEW

### Nhóm 6 — Đối tác kế toán (10 cột)
`tax_code` · `accounting_account` · `payable_account` · `payment_term` · `credit_days` · `credit_limit` · `total_debt` · `bank_account_number` · `bank_name` · `bank_branch+province`

### Nhóm 7 — Phân nhóm & Tagging (8 cột)
`group_id` · `contact_salutation` · `contact_name` · `sales_employee_code` · `region` ⚠NEW · `segment_tags` ⚠NEW · `vip_level` ⚠NEW · `custom_tags` ⚠NEW

### Nhóm 8 — Lịch sử & Audit (10 cột)
`birthday` · `total_spent` · `total_orders` · `last_order_date` · `last_contact_date` · `loyalty_points` · `created_at` · `updated_at` ⚠NEW · `created_by` ⚠NEW · `updated_by` ⚠NEW

### Nhóm 9 — Wecha Custom (8 cột, KHÔNG MISA)
`student_code` · `enrollment_status` · `parent_name` · `parent_phone` · `school` · `learning_format` · `discovery_source` · `in_nmvat_list`

> ⚠NEW = 13 cột chưa có trong DB — Migration 0250 sẽ thêm (Wave 12)

---

## Lưu ý khi implement React thật

1. **React Portal** — Mọi dropdown/modal khi parent có `backdrop-filter` PHẢI dùng `ReactDOM.createPortal(content, document.body)`. Nếu không, `overflow:hidden` của parent clip mất dropdown.

2. **PII mask** — SĐT/email/CCCD trong table list PHẢI mask mặc định. Chỉ unmask khi user click "Hiện" với quyền `customer.pii.view`.

3. **Column settings persistence** — Lưu vào `localStorage` key `wecha_customer_col_settings_v1` (không gọi API mỗi lần load table).

4. **Excel export** — Backend endpoint `GET /customers/export?cols=col1,col2,...&format=xlsx&scope=all` — tránh load 65 cột vào response nếu user chỉ cần 10 cột.

5. **Import dryRun** — Wizard bước 3 gọi `POST /customers/import-excel?dryRun=true` — backend validate nhưng không INSERT. Bước 4 mới gọi lại không có flag dryRun.

6. **⚠ Cột missing** — Các cột đánh dấu ⚠NEW trong mockup sẽ báo lỗi nếu code vào FE trước khi chạy migration 0250. Phase 3 BE phải chạy migration trước, Phase 4 FE mới wire API.
