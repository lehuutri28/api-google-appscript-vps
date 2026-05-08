# WIREFRAME — B2B Portal NMVAT (5 KH)

**Owner:** C14 Opus MAX QA · **Date:** 2026-05-06 · **Effort Sonnet:** ~60h
**Scope KH:** PLHCM / PLHN / PLCT / PLDN / KH_AV (Anh Việt) — KHÔNG mở cho KH thứ 6.
Memory: `project_nmvat_only_5_b2b_customers`.

---

## 1. Migration 0156 → 0162

| # | Bảng | Cột chính |
|---|---|---|
| 0156 | `b2b_accounts` | id, customer_code (PLHCM…), legal_name, tax_code, contact_phone, password_hash, totp_secret, status, locked_reason, last_login_at |
| 0157 | `b2b_catalog_acl` | account_id, product_id, custom_price, min_qty, active (whitelist SP per KH) |
| 0158 | `b2b_credit_lines` | account_id, limit_vnd, used_vnd, payment_term_days (15/30/45), grace_days, lock_on_overdue |
| 0159 | `b2b_orders` | id, account_id, order_no, status (DRAFT/PENDING/APPROVED/DELIVERED/PAID), credit_check_passed, total_vat, vat_rate, recurring_id NULL |
| 0160 | `b2b_recurring_orders` | account_id, schedule_cron, items_json, auto_approve, next_run_at, last_run_at |
| 0161 | `b2b_invoices` | order_id, einvoice_serial, einvoice_no, vat_amount, pdf_url, due_date, paid_at, overdue_days |
| 0162 | `b2b_certifications` | lot_id, order_id, type (ATTP/HACCP/COA), pdf_url, issued_at, expires_at |

Index: `b2b_orders(account_id, status, created_at)`, `b2b_invoices(account_id, due_date, paid_at)`.

---

## 2. BE Module — 22 endpoint (`/api/b2b/*`)

**Auth (4):** POST `/auth/login`, `/auth/totp/verify`, `/auth/totp/setup`, `/auth/logout`
**Catalog (2):** GET `/catalog` (filter ACL), GET `/catalog/:id`
**Orders (6):** GET `/orders`, POST `/orders` (credit-check guard), GET `/orders/:id`, PATCH `/orders/:id/cancel`, POST `/orders/:id/duplicate`, GET `/orders/:id/tracking`
**Recurring (3):** GET `/recurring`, POST `/recurring`, PATCH `/recurring/:id/pause`
**Credit (2):** GET `/credit`, GET `/credit/transactions`
**Invoices (3):** GET `/invoices`, GET `/invoices/:id/pdf`, POST `/invoices/:id/mark-paid` (KH upload UNC)
**Certifications (2):** GET `/certifications?order_id=`, GET `/certifications/:id/pdf`

**Guard chain:** `JwtB2bGuard` (issuer=`b2b`, exp 8h) → `TotpGuard` (nếu account.totp_enabled) → `CreditLineGuard` (block POST order khi `used >= limit` HOẶC có invoice overdue) → `CatalogAclGuard`.
JWT B2B **secret riêng** `JWT_B2B_SECRET`, scope `b2b:*` không trùng staff JWT.

---

## 3. UI Wireframe — 8 page

### 3.1 `/b2b/login` (public)
```
+---------------------------------------+
|  [logo Wecha NMVAT]  Cổng B2B         |
|                                       |
|  Mã KH:   [PLHCM________]             |
|  Mật khẩu:[••••••••••••]              |
|  [ Đăng nhập ]                        |
|  ----- bước 2 -----                   |
|  Mã OTP 6 số: [_ _ _ _ _ _]           |
|  [ Xác nhận ]   Gửi lại OTP (45s)     |
|                                       |
|  Hỗ trợ: Zalo OA Wecha B2B            |
+---------------------------------------+
```

### 3.2 `/b2b/dashboard`
```
KPI tháng 5/2026
+---------+----------+-----------+----------+
| Đơn 12  | DT 84tr  | Công nợ   | Hạn TT   |
|         |          | 32tr/50tr | 8 ngày   |
+---------+----------+-----------+----------+
[Tạo đơn nhanh]  [Đơn gần đây]  [Lịch giao tuần]
Cảnh báo: HD #INV-0421 quá hạn 3 ngày → Thanh toán
```

### 3.3 `/b2b/catalog`
```
Filter: [Nhóm v] [Tìm SP...]   Hạn mức còn: 18tr
| SKU      | Tên SP             | Giá B2B | Tồn | + |
| 8931..01 | Trà sữa matcha 1kg | 185.000 | 240 |[+]|
| 8931..02 | ...                | ...     | ... |[+]|
Footer giỏ: 4 SP — Tạm tính 6.420.000 → [Đặt đơn]
```
ACL: chỉ render SP có `b2b_catalog_acl.active=true` cho account.

### 3.4 `/b2b/orders/new`
```
Bước 1 Giỏ → 2 Giao hàng → 3 VAT → 4 Xác nhận
Items table (qty editable, custom_price)
Ngày giao: [____]   Kho nhận: [PLHCM-K01 v]
Ghi chú: [.........................]
─ Tổng trước thuế: 12.500.000
─ VAT 5%:            625.000
─ Tổng thanh toán:13.125.000
[Credit check ✓ còn 4.875.000]   [Đặt đơn]
EDGE: nếu vượt → banner đỏ "Vượt hạn mức 2.1tr — liên hệ Wecha hoặc TT công nợ trước"
```

### 3.5 `/b2b/orders/recurring`
```
Đơn định kỳ đang chạy
| # | Lịch          | Items | Auto duyệt | Lần kế  | [pause] |
| 1 | T3 hàng tuần  |  6 SP | YES        | 12/5    |         |
[+ Thêm lịch] → modal: cron picker (tuần/tháng) + items + auto-approve toggle
```

### 3.6 `/b2b/invoices`
```
| Số HD     | Ngày   | Tiền    | Hạn TT | TT      | PDF |
| 0000421   | 1/5    | 8.4tr   | 16/5   | OVERDUE | ⬇  |
| 0000418   | 28/4   | 12.1tr  | 28/5   | UNPAID  | ⬇  |
[Tải toàn bộ ZIP tháng]   [Upload UNC chứng minh TT]
```

### 3.7 `/b2b/credit-limit`
```
Hạn mức:        50.000.000
Đã dùng:        32.100.000  ████████░░ 64%
Khả dụng:       17.900.000
Chu kỳ TT: 30 ngày    Grace: 5 ngày
Lịch sử giao dịch (12 dòng): đơn / HD / TT / điều chỉnh
[Yêu cầu nâng hạn mức] → ticket sang Wecha sales
```

### 3.8 `/b2b/certifications`
```
Tìm theo: [Số đơn ___] [Lot ___] [Loại: ATTP/HACCP/COA]
| Lot      | SP            | Loại  | Cấp ngày | HSD     | PDF |
| LOT-2605 | Trà sữa matcha| ATTP  | 1/5/26   | 1/5/27  | ⬇  |
```

---

## 4. Edge case bắt buộc

1. `used_vnd >= limit_vnd` → POST `/orders` trả 409 `CREDIT_EXCEEDED` + UI banner đỏ.
2. Có invoice `paid_at IS NULL AND due_date < today - grace_days` → set `account.locked_reason='OVERDUE'` → catalog read-only, ẩn nút [+], dashboard banner full-width.
3. 2FA fail 5 lần / 15 phút → lock account 30 phút, log `b2b_audit`.
4. Recurring run khi credit không đủ → tạo order status `BLOCKED_CREDIT`, gửi Zalo OA cảnh báo, KHÔNG auto cancel.
5. ACL miss (KH gọi SP không whitelist) → 403, không leak tên SP.
6. JWT B2B leak → revoke bằng `b2b_accounts.token_version++`.

---

## 5. 7 câu Letri quyết (chốt trước khi Sonnet code)

| # | Câu hỏi | Đề xuất default |
|---|---|---|
| 1 | Hạn mức tín dụng | PLHCM 50tr / PLHN 50tr / PLCT 30tr / PLDN 30tr / KH_AV 100tr |
| 2 | Chu kỳ thanh toán | 30 ngày + grace 5 ngày (KH_AV 45 ngày vì sỉ lớn) |
| 3 | VAT rate | 8% (NĐ giảm thuế 2026) hay 10% chuẩn? — đề xuất **10%** để không sai khi NĐ hết hiệu lực |
| 4 | 2FA bắt buộc | **YES** cho cả 5 KH (TOTP Google Authenticator) |
| 5 | Recurring auto-approve | Manual cho 3 lần đầu → auto sau khi pattern ổn |
| 6 | Kênh support | **Zalo OA Wecha B2B riêng** (KHÔNG dùng OA C2C của shop) |
| 7 | Catalog ACL mặc định | Whitelist rỗng → sales add từng SP per KH (an toàn hơn blacklist) |

---

## 6. Task decomposition (Sonnet ~60h)

- [ ] Sonnet 8h: Migration 0156-0162 + seed 5 account + ACL mẫu PLHCM
- [ ] Sonnet 6h: `JwtB2bModule` + Totp guard + CreditLineGuard
- [ ] Sonnet 10h: Orders + Recurring service (cron worker `b2b-recurring`)
- [ ] Sonnet 6h: Invoice + Certification controller (reuse e-invoice service)
- [ ] Sonnet 16h: 8 page UI (Next.js route group `(b2b)` namespace riêng, KHÔNG share layout staff)
- [ ] Sonnet 6h: Credit check guard + edge case 1-6 + audit log
- [ ] Sonnet 4h: Zalo OA notify hook (đơn mới / overdue / recurring blocked)
- [ ] Sonnet 4h: E2E test 5 account × 8 page

## 7. Cần CEO duyệt

1. Mở port/subdomain `b2b.wecha.vn` riêng hay path `/b2b` cùng domain ERP? (đề xuất subdomain để cookie/JWT scope tách bạch).
2. 7 câu mục 5 — Letri trả lời để khoá spec.
3. Confirm KHÔNG mở registration công khai — chỉ admin tạo account.
