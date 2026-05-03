# Wecha SaaS — Kiến Trúc 4 Layer

> Học từ POS-FNB v4. Áp dụng cho mọi app SaaS Wecha.
> Cập nhật: 2026-05-03 | Version: 1.0

---

## Sơ đồ tổng quan

```
┌──────────────────────────────────────────────────────────┐
│ LAYER 1: KHÁCH HÀNG                                      │
│                                                          │
│  A. Landing page đăng ký (form HTML/Next.js)            │
│     → Nhập: tên quán / email / SĐT / ngành              │
│                                                          │
│  B. Zalo OA chatbot                                      │
│     → Nhắn: "keypos email@domain.com"                    │
│     → Bot trả: link thanh toán + QR                      │
│                                                          │
│  C. Khách hiện hữu tự gia hạn                           │
│     → Đăng nhập customer portal → chọn plan             │
└──────────────────────────────────────────────────────────┘
                          │
                          ▼ POST /v1/public/orders
┌──────────────────────────────────────────────────────────┐
│ LAYER 2: AUTO-CẤP LICENSE                                │
│                                                          │
│  1. Tạo order + order_token UNIQUE                       │
│  2. Sinh QR VietQR (BIN + ACC + memo WECHA-<token>)      │
│  3. Khách chuyển khoản đúng memo                         │
│  4. Sepay webhook → POST /v1/webhook/bank                │
│  5. Match memo → mark order paid (idempotent)            │
│  6. Sinh license_key: WECHA-YYMM-XXXXXX-XXXXXX          │
│  7. Gửi email: key + link Google Sheet template          │
│  8. Gửi Zalo OA: thông báo cấp key thành công           │
│  9. Promo code (nếu có): giảm giá / tặng thêm tháng     │
└──────────────────────────────────────────────────────────┘
                          │
                          ▼ mỗi request Apps Script
┌──────────────────────────────────────────────────────────┐
│ LAYER 3: BACKEND API (DẤU CODE — khách không thấy)       │
│                                                          │
│  Runtime: NestJS v10 + TypeORM + PostgreSQL 15           │
│  Host: VPS riêng (Ubuntu 22.04 / Debian 12)             │
│  Process: PM2 cluster mode                               │
│                                                          │
│  Security:                                               │
│   - LicenseKeyGuard: verify key mỗi request             │
│   - HMAC-SHA256: Apps Script ký body trước gửi          │
│   - Rate limit: 60 req/min per license                   │
│   - IP whitelist: tùy chọn cho plan Enterprise          │
│                                                          │
│  Core modules:                                           │
│   auth / license / customer / orders                     │
│   vietqr / bank-webhooks / promo-codes                   │
│   mailer / notifications / cron                          │
│   [domain modules theo app: pos/hrm/lms/erp]            │
│                                                          │
│  DB schema prefix:                                       │
│   POS: apipos_*  HRM: apihrm_*  LMS: apilms_*           │
│   ERP: apierp_*                                          │
└──────────────────────────────────────────────────────────┘
                          │
                          ▼ iframe / direct call
┌──────────────────────────────────────────────────────────┐
│ LAYER 4: CLIENT INTERFACE                                │
│                                                          │
│  A. Google Sheet + Apps Script (Phase 1 — default)      │
│     - Khách quen Sheet, zero install                     │
│     - SPA trong modal dialog (1300×820px)               │
│     - Wizard setup 4 bước + auto-load CaiDat            │
│                                                          │
│  B. Web App /exec (Phase 1 — option)                    │
│     - URL dạng script.google.com/macros/s/.../exec      │
│     - Chạy độc lập không cần mở Sheet                   │
│     - Cùng code Apps Script, khác entry point           │
│                                                          │
│  C. Mobile / Desktop (Phase 3)                          │
│     - Sau khi có > 200 khách paying                     │
│     - React Native + same Backend API                   │
│     - Chưa implement                                     │
└──────────────────────────────────────────────────────────┘
```

---

## Chi tiết từng layer

### Layer 1 — Khách hàng tiếp cận

Mọi điểm tiếp xúc đều dẫn về `POST /v1/public/orders`. Không ai cần gọi API khác để bắt đầu.

**Landing page** (tùy chỉnh theo app):
- URL: `phache.com.vn/pos` | `phache.com.vn/hrm` | `phache.com.vn/lms`
- Collect: `name`, `email`, `phone`, `shop_name`, `plan_code`, `promo_code?`
- Response: hiển thị QR + thông báo chờ xác nhận thanh toán

**Zalo OA** (shared chatbot, phân biệt app qua keyword):
- `keypos` → POS, `keyhrm` → HRM, `keylms` → LMS
- Flow: bot hỏi email → tạo order → trả QR

### Layer 2 — Auto-cấp license

Đây là trái tim của model kinh doanh. Không có nhân sự thao tác thủ công.

**Sepay webhook** là trigger chính. Khi có tiền vào tài khoản ngân hàng, Sepay gọi webhook trong < 10 giây.

**3 lớp idempotent** (tránh cấp key 2 lần khi webhook retry):
1. `orders.order_token` UNIQUE constraint
2. `SELECT FOR UPDATE` lock row khi xử lý
3. `bank_transactions.external_id` UNIQUE constraint

### Layer 3 — Backend API

**Công nghệ chuẩn:**

| Stack | Version | Ghi chú |
|-------|---------|---------|
| NestJS | v10 | Modular, DI clean |
| TypeORM | v0.3 | Entity + migration |
| PostgreSQL | 15 | 1 DB per app |
| Node.js | 20 LTS | |
| PM2 | latest | cluster mode, 2 workers |
| pnpm | 9 | workspace ready |

**Port convention:**

| App | Port | Nginx upstream |
|-----|------|---------------|
| POS | 3110 | `api-pos.phache.com.vn` → `localhost:3110` |
| HRM | 3120 | `api-hrm.phache.com.vn` → `localhost:3120` |
| LMS | 3130 | `api-lms.phache.com.vn` → `localhost:3130` |
| ERP | 3140 | `api-erp.phache.com.vn` → `localhost:3140` |

**Lý do dấu code:** source NestJS compile thành JS dist, chạy trên VPS riêng. Khách chỉ biết domain HTTPS. Apps Script gọi qua `UrlFetchApp.fetch()` với HMAC-signed body.

### Layer 4 — Client Interface

**Google Sheet SPA** là default vì:
- SME Việt Nam quen Google Sheet
- Zero install — chỉ cần mở Sheet là dùng được
- Script chạy trong Google infrastructure, không cần hosting riêng

**Cấu trúc SPA:**
- `Index.html` — entry point, load KieuDang + SpaRouter
- `KieuDang.html` — Crystal Glass brand CSS (matcha green `#4CAF50`)
- `SpaRouter.html` — client-side routing, load page theo hash
- `SpaPages_*.html` — từng trang chức năng
- `*.gs` — business logic + API calls + Sheet operations

---

## Luồng data tổng

```
Khách → Landing form
      → POST /v1/public/orders (tạo order + QR)
      → Chuyển khoản đúng memo
      → Sepay webhook → Backend match → Cấp key
      → Email/Zalo gửi key + Sheet template link

Khách mở Sheet template
      → Copy sheet về Google Drive
      → Chạy menu "Khởi tạo" → Wizard 4 bước
      → Nhập license key → Apps Script verify với Backend
      → Key hợp lệ → unlock full features
      → Mọi action trong Sheet → HMAC-signed request → Backend → Response
```

---

## Điều không thay đổi giữa các app

- Backend dấu code: LUÔN
- HMAC signing: LUÔN
- LicenseKeyGuard: LUÔN
- Brand matcha green `#4CAF50`: LUÔN
- Sheet CaiDat dynamic (shop_name + logo): LUÔN
- Sepay webhook idempotent: LUÔN
- Email + Zalo OA notify: LUÔN

## Điều thay đổi theo từng app

- Domain module (pos/ hrm/ lms/ erp/)
- DB prefix (apipos_* / apihrm_* / apilms_* / apierp_*)
- Key prefix (WECHA- / WHRM- / WLMS- / WERP-)
- Sheet schema (số sheet, tên sheet, headers)
- Wizard bước 3 (ngành nghề: FNB / HR / accounting / pha chế)
- Bảng giá (plan_code, giá, thời hạn)
