# ADR-0023: B2B Portal NMVAT — Self-Service Ordering cho 5 KH lớn

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ERP review + Letri ACK + C9 UX/UI + C2 Commerce + C1 Commerce)
> Reviewers: Opus CEO ERP, C1 Commerce, C2 Commerce, C9 UX/UI, C14 QA, Letri

---

## Bối cảnh

**NMVAT (Nhà Máy Vua An Toàn)** là chi nhánh SX duy nhất trong hệ thống Wecha ERP, phục vụ **ĐÚNG 5 KH B2B tier PA-D** (nhượng quyền/3+ quán):

| Mã KH | Tên đầy đủ | Loại |
|-------|-----------|------|
| PLHCM | Passion Link HCM | Nhượng quyền |
| PLHN | Passion Link Hà Nội | Nhượng quyền |
| PLCT | Passion Link Cần Thơ | Nhượng quyền |
| PLDN | Passion Link Đà Nẵng | Nhượng quyền |
| KH_AV | Khách Anh Việt | Đối tác chiến lược |

5 KH này theo memory rule `project_nmvat_only_5_b2b_customers` — **KHÔNG được gán NMVAT cho bất kỳ KH khác**.

**Tier PA-D đặc quyền:**
- Discount 12-15% tự động (tier pricing — chi tiết encrypt, không expose raw)
- Payment terms 30-60 ngày (net 30/net 60)
- Account manager riêng từ team NMVAT
- Ưu tiên sản xuất khi có lô đặt hàng lớn

**Vấn đề hiện tại:**
- 5 KH đặt hàng 100% qua Zalo / điện thoại — không có trail audit, không self-service
- Account manager phải xử lý thủ công: nhập đơn vào ERP, xác nhận kho, gửi invoice
- KH không thấy được outstanding balance, credit available, invoice pending
- Không có recurring order tự động (vd: PLHCM đặt cố định 500kg trà mỗi tháng)
- Không có certificate download (cert HACCP/ATVSTP đính kèm lô hàng)
- KH cần báo cáo chi tiêu hàng tháng/quý để đối soát nội bộ

**Tại sao quyết định ngay (5/2026):**
- ADR-0013 HACCP + ADR-0017 ATVSTP đã có certificate data
- ADR-0016 Franchise Manager đã có credit_terms + AR cơ bản
- Stack Next.js + NestJS + Drizzle + Postgres đã sẵn — B2B portal là extension tự nhiên
- 5 KH = high-value, high-frequency — UX kém → risk churn sang NCC khác

**Constraint bắt buộc:**
- Memory `project_nmvat_only_5_b2b_customers`: chỉ 5 KH, whitelist cứng
- Memory `project_thu_phai_phan_loai_chiu_thue`: invoice phải phân loại chịu thuế / không
- Memory `feedback_security_nl_sx_no_leak_pos`: NL sản xuất KHÔNG được lộ qua portal
- Memory `feedback_dark_mode_must_be_dark` + `feedback_ui_wecha_crystal_glass`: Crystal Glass UI
- Subdomain riêng `b2b.vuaantoan.com` (separate cookie domain khỏi ERP chính)

---

## Quyết định

**Xây dựng B2B Self-Service Portal riêng biệt** tại subdomain `b2b.vuaantoan.com`, với:

1. **9 bảng schema** quản lý toàn bộ chu trình B2B: whitelist → order → credit → invoice → chat → cert
2. **15 endpoint REST** authenticated bằng JWT B2B-specific (TTL 8h) + 2FA bắt buộc
3. **5 lớp defense** (Zero Trust — đồng bộ pattern ADR-0006)
4. **RBAC 3 vai** trong portal: `admin` / `buyer` / `viewer`
5. **Recurring order workflow** chạy daily cron — auto-create đơn + check credit + check inventory
6. **Multi-tenant strict**: KH chỉ thấy data của họ (RBAC + RLS + output filter)
7. **Audit log 10 năm** (KH B2B là pháp nhân — yêu cầu lưu trữ pháp lý)

---

## Schema Design — 9 Bảng

### Migration range: 0187-0195

### Bảng 1: `b2b_portal_users`

```sql
CREATE TABLE b2b_portal_users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id   VARCHAR(20) NOT NULL, -- 'PLHCM' / 'PLHN' / 'PLCT' / 'PLDN' / 'KH_AV'
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL, -- bcrypt cost 12
  role          VARCHAR(10) NOT NULL CHECK (role IN ('admin', 'buyer', 'viewer')),
  is_active     BOOLEAN NOT NULL DEFAULT true,
  totp_secret   VARCHAR(255),          -- TOTP 2FA (encrypted at rest)
  totp_enabled  BOOLEAN NOT NULL DEFAULT false,
  last_login_at TIMESTAMPTZ,
  last_login_ip VARCHAR(45),
  failed_login_attempts INT DEFAULT 0,
  locked_until  TIMESTAMPTZ,           -- brute force lockout
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by    UUID,                  -- ERP user_id (account manager setup)

  CONSTRAINT chk_customer_whitelist CHECK (
    customer_id IN ('PLHCM', 'PLHN', 'PLCT', 'PLDN', 'KH_AV')
  )
);

CREATE INDEX idx_b2b_portal_users_customer ON b2b_portal_users(customer_id);
CREATE INDEX idx_b2b_portal_users_email ON b2b_portal_users(email);
```

**Note:** `totp_secret` lưu encrypted (AES-256) — không lưu plaintext.

---

### Bảng 2: `b2b_product_whitelists`

```sql
CREATE TABLE b2b_product_whitelists (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id           VARCHAR(20) NOT NULL,
  product_id            UUID NOT NULL REFERENCES products(id),
  -- custom_price_override lưu dạng integer cents (VND) để tránh float precision
  -- NULL = dùng tier pricing PA-D tính từ products.price * (1 - tier_discount)
  custom_price_override INT,
  max_qty_per_order     INT,           -- NULL = không giới hạn
  notes                 TEXT,
  is_active             BOOLEAN NOT NULL DEFAULT true,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_customer_whitelist CHECK (
    customer_id IN ('PLHCM', 'PLHN', 'PLCT', 'PLDN', 'KH_AV')
  ),
  UNIQUE (customer_id, product_id)
);

CREATE INDEX idx_b2b_whitelist_customer ON b2b_product_whitelists(customer_id);
CREATE INDEX idx_b2b_whitelist_product ON b2b_product_whitelists(product_id);
```

**Security note:** Giá PA-D tier discount % KHÔNG expose qua API — chỉ expose giá cuối đã tính. Tier % là internal ERP config.

---

### Bảng 3: `b2b_recurring_orders`

```sql
CREATE TABLE b2b_recurring_orders (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id VARCHAR(20) NOT NULL,
  name        VARCHAR(255) NOT NULL, -- vd: "Đặt hàng tháng tháng 10-2026"
  items       JSONB NOT NULL,
  -- items format: [{"product_id": "...", "qty": 500, "unit": "kg"}]
  frequency   VARCHAR(20) NOT NULL CHECK (frequency IN ('weekly', 'biweekly', 'monthly', 'quarterly')),
  next_run_at TIMESTAMPTZ NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled')),
  -- Audit fields
  paused_reason TEXT,
  paused_at   TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by  UUID NOT NULL, -- b2b_portal_users.id

  CONSTRAINT chk_customer_whitelist CHECK (
    customer_id IN ('PLHCM', 'PLHN', 'PLCT', 'PLDN', 'KH_AV')
  )
);

CREATE INDEX idx_b2b_recurring_customer ON b2b_recurring_orders(customer_id);
CREATE INDEX idx_b2b_recurring_next_run ON b2b_recurring_orders(next_run_at) WHERE status = 'active';
```

---

### Bảng 4: `b2b_credit_terms`

```sql
CREATE TABLE b2b_credit_terms (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         VARCHAR(20) NOT NULL UNIQUE,
  credit_limit        BIGINT NOT NULL,        -- VND cents (integer, tránh float)
  payment_terms_days  INT NOT NULL DEFAULT 30 CHECK (payment_terms_days IN (30, 60)),
  current_outstanding BIGINT NOT NULL DEFAULT 0, -- tính real-time từ invoices
  alert_threshold_pct INT NOT NULL DEFAULT 80,   -- alert khi outstanding >= 80% limit
  notes               TEXT,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by          UUID,  -- ERP user_id

  CONSTRAINT chk_customer_whitelist CHECK (
    customer_id IN ('PLHCM', 'PLHN', 'PLCT', 'PLDN', 'KH_AV')
  )
);

CREATE INDEX idx_b2b_credit_customer ON b2b_credit_terms(customer_id);
```

**Note:** `current_outstanding` được recompute từ `invoices` mỗi khi đơn confirm / thanh toán — không trust giá trị stale. Bảng này chỉ lưu limit + terms.

---

### Bảng 5: `b2b_account_managers`

```sql
CREATE TABLE b2b_account_managers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     VARCHAR(20) NOT NULL,
  manager_user_id UUID NOT NULL REFERENCES users(id), -- ERP users
  since           DATE NOT NULL DEFAULT CURRENT_DATE,
  is_primary      BOOLEAN NOT NULL DEFAULT true,  -- 1 primary + optional backup
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_customer_whitelist CHECK (
    customer_id IN ('PLHCM', 'PLHN', 'PLCT', 'PLDN', 'KH_AV')
  )
);

CREATE INDEX idx_b2b_managers_customer ON b2b_account_managers(customer_id);
CREATE UNIQUE INDEX idx_b2b_managers_primary ON b2b_account_managers(customer_id) WHERE is_primary = true;
```

---

### Bảng 6: `b2b_chat_threads`

```sql
CREATE TABLE b2b_chat_threads (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     VARCHAR(20) NOT NULL,
  manager_user_id UUID NOT NULL REFERENCES users(id),
  subject         VARCHAR(500),
  status          VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'archived')),
  last_message_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_customer_whitelist CHECK (
    customer_id IN ('PLHCM', 'PLHN', 'PLCT', 'PLDN', 'KH_AV')
  )
);

CREATE INDEX idx_b2b_chat_threads_customer ON b2b_chat_threads(customer_id);
CREATE INDEX idx_b2b_chat_threads_manager ON b2b_chat_threads(manager_user_id);
CREATE INDEX idx_b2b_chat_threads_last_msg ON b2b_chat_threads(last_message_at DESC);
```

---

### Bảng 7: `b2b_chat_messages`

```sql
CREATE TABLE b2b_chat_messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id   UUID NOT NULL REFERENCES b2b_chat_threads(id) ON DELETE CASCADE,
  sender_type VARCHAR(10) NOT NULL CHECK (sender_type IN ('customer', 'manager')),
  sender_id   UUID NOT NULL, -- b2b_portal_users.id (customer) OR users.id (manager)
  message     TEXT NOT NULL,
  attachments JSONB,
  -- attachments format: [{"filename": "invoice.pdf", "url": "...", "size_bytes": 12345}]
  is_read     BOOLEAN NOT NULL DEFAULT false,
  sent_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_b2b_chat_messages_thread ON b2b_chat_messages(thread_id, sent_at);
CREATE INDEX idx_b2b_chat_messages_unread ON b2b_chat_messages(thread_id) WHERE is_read = false;
```

---

### Bảng 8: `b2b_certificates`

```sql
CREATE TABLE b2b_certificates (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID NOT NULL REFERENCES products(id),
  batch_no    VARCHAR(100) NOT NULL,    -- liên kết với lô sản xuất
  cert_type   VARCHAR(20) NOT NULL CHECK (cert_type IN ('haccp', 'atvstp', 'iso', 'other')),
  cert_no     VARCHAR(255),            -- số chứng nhận / số tự công bố
  file_url    TEXT NOT NULL,           -- S3/MinIO signed URL tạo khi download
  issued_at   DATE NOT NULL,
  expires_at  DATE,                    -- NULL = không hết hạn (vd: ISO)
  issuer      VARCHAR(500),            -- cơ quan cấp / tự công bố bởi
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by  UUID  -- ERP user_id (C10 hoặc NMVAT_MANAGER)
);

CREATE INDEX idx_b2b_certs_product ON b2b_certificates(product_id);
CREATE INDEX idx_b2b_certs_batch ON b2b_certificates(batch_no);
CREATE INDEX idx_b2b_certs_type ON b2b_certificates(cert_type);
CREATE INDEX idx_b2b_certs_expires ON b2b_certificates(expires_at) WHERE expires_at IS NOT NULL;
```

---

### Bảng 9: `b2b_audit_logs` (partition by year — retention 10 năm)

```sql
CREATE TABLE b2b_audit_logs (
  id          BIGSERIAL,
  at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  action      VARCHAR(100) NOT NULL,
  -- action examples: LOGIN_SUCCESS / LOGIN_FAIL / ORDER_CREATE / REORDER
  --                  RECURRING_SETUP / RECURRING_TRIGGER / INVOICE_PAY
  --                  CREDIT_CHECK_PASS / CREDIT_CHECK_FAIL / CERT_DOWNLOAD
  --                  CHAT_SEND / 2FA_SUCCESS / 2FA_FAIL / PASSWORD_CHANGE
  customer_id VARCHAR(20) NOT NULL,
  user_id     UUID,                   -- b2b_portal_users.id (NULL nếu system action)
  resource    VARCHAR(100),           -- 'order/123' / 'invoice/456'
  details     JSONB,                  -- context tùy action, KHÔNG lưu sensitive fields
  ip          VARCHAR(45),
  user_agent  TEXT,

  PRIMARY KEY (id, at)  -- composite cho partition

) PARTITION BY RANGE (at);

-- Tạo partition theo năm
CREATE TABLE b2b_audit_logs_2026 PARTITION OF b2b_audit_logs
  FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
CREATE TABLE b2b_audit_logs_2027 PARTITION OF b2b_audit_logs
  FOR VALUES FROM ('2027-01-01') TO ('2028-01-01');
-- ...tiếp tục đến 2036 (10 năm)

CREATE INDEX idx_b2b_audit_customer_at ON b2b_audit_logs(customer_id, at DESC);
CREATE INDEX idx_b2b_audit_action ON b2b_audit_logs(action, at DESC);
```

---

## 15 Endpoint REST

### Auth (2FA bắt buộc)

**POST `/b2b/auth/login`**
- Input: `{email, password}`
- Flow: validate credentials → nếu `totp_enabled=true` → trả `{requiresTOTP: true, session_token: "<temp 5 phút>"}` → KH gọi `/b2b/auth/2fa` tiếp
- Nếu `totp_enabled=false` (lần đầu) → force redirect setup 2FA trước khi access portal
- Rate limit: 5 attempts / 15 phút / IP. Sau 10 fail → lock account 30 phút
- Log: `LOGIN_SUCCESS` / `LOGIN_FAIL`

**POST `/b2b/auth/2fa`**
- Input: `{session_token, totp_code}` hoặc `{session_token, backup_code}`
- Output khi pass: JWT access_token (TTL 8h) + refresh_token (TTL 7d, httpOnly cookie)
- Rate limit: 3 attempts / session_token
- Log: `2FA_SUCCESS` / `2FA_FAIL`

**POST `/b2b/auth/refresh`** (token rotation)
- Input: refresh_token (httpOnly cookie)
- Output: new access_token + rotate refresh_token

**POST `/b2b/auth/logout`**
- Revoke refresh_token + clear cookie

---

### Catalog

**GET `/b2b/catalog`**
- Auth: JWT B2B (`admin` hoặc `buyer`)
- Output: chỉ SP có trong `b2b_product_whitelists` của `customer_id` đó (`is_active=true`)
- SP trả về: `id, sku, name, unit, available_qty` (tồn kho thực tế)
- KHÔNG expose: cost, BOM, NVL, supplier, tier_discount_%
- Giá hiện trong catalog: đã tính tier pricing (price * tier_factor) — che % discount
- Filter: `?search=trà&category=syrup&in_stock_only=true`

---

### Orders

**POST `/b2b/orders`**
- Auth: JWT B2B (`admin` hoặc `buyer`)
- Input: `{items: [{product_id, qty}], notes?, delivery_date?, po_number?}`
- Pre-checks:
  1. Mỗi product_id phải có trong whitelist của KH → 403 nếu không
  2. qty <= max_qty_per_order (nếu có limit) → 400
  3. Credit check: `current_outstanding + order_total <= credit_limit` → 402 nếu vượt
  4. Inventory check: `available_qty >= qty` → 409 với `{waitlist: true}` nếu thiếu
- Output: `{order_id, order_no, total_amount, estimated_delivery, status: 'confirmed'}`
- Log: `ORDER_CREATE` với chi tiết đơn

**POST `/b2b/orders/:id/reorder`**
- Auth: JWT B2B (`admin` hoặc `buyer`)
- Copy items từ order trước → tạo đơn mới (chạy qua toàn bộ pre-checks như POST orders)
- Output: như POST `/b2b/orders`
- Log: `REORDER`

**GET `/b2b/orders/history`**
- Auth: JWT B2B (all roles)
- Params: `?from=2026-01-01&to=2026-03-31&status=confirmed&page=1&limit=20`
- Output: paginated list `{orders: [...], total, page}`
- Chỉ trả về orders của `customer_id` trong JWT (RLS)

---

### Recurring Orders

**POST `/b2b/recurring-orders`**
- Auth: JWT B2B (`admin` only)
- Input: `{name, items: [{product_id, qty}], frequency, start_date}`
- Validate: mỗi product phải trong whitelist
- Output: `{id, name, frequency, next_run_at}`

**PATCH `/b2b/recurring-orders/:id/pause`**
- Auth: JWT B2B (`admin` only)
- Input: `{reason}`
- Output: `{status: 'paused', paused_at}`
- Log: `RECURRING_PAUSE`

**DELETE `/b2b/recurring-orders/:id`** (cancel, soft)
- Auth: JWT B2B (`admin` only)

---

### Credit & Finance

**GET `/b2b/credit-status`**
- Auth: JWT B2B (all roles)
- Output: `{credit_limit, current_outstanding, available_credit, payment_terms_days, alert_threshold_pct}`
- `current_outstanding` recompute real-time từ invoices unpaid + orders in-progress
- Log: `CREDIT_CHECK_VIEW`

**GET `/b2b/invoices`**
- Auth: JWT B2B (all roles)
- Params: `?status=unpaid&from=...&to=...&page=1&limit=20`
- Output: paginated invoices của KH đó
- Invoice có flag `chiu_thue` per line item (rule `project_thu_phai_phan_loai_chiu_thue`)

**POST `/b2b/invoices/:id/pay`**
- Auth: JWT B2B (`admin` only)
- Input: `{payment_method: 'vietqr' | 'vnpay'}`
- Flow VietQR: generate QR code với bank info NMVAT + amount → KH quét → n8n webhook confirm
- Flow VNPay: redirect URL → VNPay gateway → callback confirm
- Output: `{payment_url?, qr_code?, payment_ref}`
- Log: `INVOICE_PAY_INITIATE`

---

### Chat

**POST `/b2b/chat/messages`**
- Auth: JWT B2B (all roles)
- Input: `{thread_id?, message, attachments?: [{filename, base64}]}`
- Nếu không có thread_id → tạo thread mới với account manager hiện tại
- Attachments: max 5 file, max 10MB/file, whitelist MIME: pdf/jpg/png/xlsx
- Log: `CHAT_SEND`

**GET `/b2b/chat/threads`**
- Auth: JWT B2B (all roles)
- Output: danh sách threads của KH đó, sắp xếp theo `last_message_at DESC`

---

### Certificates & Reports

**GET `/b2b/certificates`**
- Auth: JWT B2B (all roles)
- Params: `?product_id=...&batch_no=...&cert_type=haccp`
- Output: certificates cho các SP trong whitelist của KH đó
- Download URL: pre-signed S3 URL, TTL 15 phút (generate khi request)
- Log: `CERT_DOWNLOAD`

**GET `/b2b/reports/spending`**
- Auth: JWT B2B (`admin` hoặc `viewer`)
- Params: `?period=2026-Q1` hoặc `?from=2026-01-01&to=2026-03-31&format=json|xlsx`
- Output JSON: `{total_orders, total_amount, by_product: [...], by_month: [...]}`
- Output XLSX: file download (generate server-side)
- Log: `REPORT_DOWNLOAD`

---

## 5 Lớp Defense (Zero Trust — đồng bộ pattern ADR-0006)

```
┌──────────────────────────────────────────────────────────────────┐
│ LỚP 1: JWT B2B-Specific + 2FA Bắt buộc                          │
│         TTL 8h (ngắn hơn session ERP) + refresh 7d              │
│         Scope: 'b2b-portal' — không overlap với token ERP        │
│         2FA TOTP (Google Authenticator) — bắt buộc setup lần đầu │
│                                                                  │
│ LỚP 2: IP Whitelist Optional + Brute Force Guard                 │
│         KH có VPN/static IP → enable IP whitelist               │
│         5 fail login → cooldown 15 phút → 10 fail → lock 30 phút │
│         Account manager nhận alert qua email khi lock           │
│                                                                  │
│ LỚP 3: Rate Limit + WAF                                          │
│         Auth endpoints: 5 req/15min/IP                           │
│         API: 200 req/min/token (Cloudflare WAF rule)             │
│         Bot detection: Turnstile CAPTCHA sau login fail ≥ 3      │
│                                                                  │
│ LỚP 4: Zod Schema + Whitelist Field Validation                   │
│         MỌI input validate qua Zod trước controller              │
│         product_id → must-in-whitelist check (DB query)          │
│         customer_id → extracted FROM JWT, KHÔNG nhận từ body     │
│                                                                  │
│ LỚP 5: Output Filter — KH chỉ thấy data của họ                  │
│         RLS: mọi query WHERE customer_id = :jwt_customer_id      │
│         KHÔNG expose: cost/BOM/NVL/tier_%/supplier/factory_secret│
│         Cert download: chỉ SP trong whitelist của KH đó          │
│         Chat: chỉ threads của KH đó                              │
└──────────────────────────────────────────────────────────────────┘
```

### Chi tiết từng lớp

**Lớp 1 — JWT B2B scope:**
- `sub`: `b2b_portal_users.id`
- `customer_id`: hardcode trong token payload
- `role`: `admin` / `buyer` / `viewer`
- `scope`: `b2b-portal` (validate trong middleware — reject nếu scope khác)
- Secret key RIÊNG với ERP JWT secret (rotate độc lập)
- Refresh token lưu httpOnly cookie domain=`b2b.vuaantoan.com` (không shared ERP domain)

**Lớp 2 — Brute force guard:**
```typescript
// b2b_portal_users.failed_login_attempts + locked_until
if (user.failed_login_attempts >= 10 && user.locked_until > now) {
  throw new TooManyRequestsException('Account locked until ' + user.locked_until);
}
```

**Lớp 3 — Rate limit headers:**
```
X-RateLimit-Limit: 200
X-RateLimit-Remaining: 199
X-RateLimit-Reset: 1714896000
```

**Lớp 4 — customer_id extraction:**
```typescript
// middleware B2BAuthGuard:
req.b2bCustomerId = jwt.customer_id; // từ token
// KHÔNG dùng req.body.customer_id — luôn từ JWT
```

**Lớp 5 — RLS pattern:**
```typescript
// Mọi service method:
async getCatalog(customerId: string) {
  return db.select()
    .from(b2bProductWhitelists)
    .where(and(
      eq(b2bProductWhitelists.customerId, customerId), // RLS
      eq(b2bProductWhitelists.isActive, true)
    ))
    .innerJoin(products, eq(products.id, b2bProductWhitelists.productId))
    // KHÔNG join cost/bom/supplier tables
}
```

---

## RBAC trong Portal

| Permission | admin | buyer | viewer |
|-----------|-------|-------|--------|
| Xem catalog | ✅ | ✅ | ❌ |
| Tạo đơn hàng | ✅ | ✅ | ❌ |
| Reorder | ✅ | ✅ | ❌ |
| Setup recurring | ✅ | ❌ | ❌ |
| Pause recurring | ✅ | ❌ | ❌ |
| Xem order history | ✅ | ✅ | ✅ |
| Xem credit status | ✅ | ✅ | ✅ |
| Xem invoice | ✅ | ✅ | ✅ |
| Pay invoice | ✅ | ❌ | ❌ |
| Chat với manager | ✅ | ✅ | ✅ |
| Download cert | ✅ | ✅ | ✅ |
| Download reports | ✅ | ❌ | ✅ |
| Manage portal users | ✅ | ❌ | ❌ |

---

## Recurring Order Workflow

```
Daily Cron 06:00 VN (UTC+7 = 23:00 UTC ngày trước):
┌─────────────────────────────────────────────────────────────────────┐
│ STEP 1: Query active recurring orders due                           │
│   SELECT * FROM b2b_recurring_orders                                │
│   WHERE status = 'active' AND next_run_at <= NOW()                  │
│                                                                     │
│ STEP 2: For each order:                                             │
│   2a. Credit check:                                                 │
│       - Compute order total (qty * tier_price per item)             │
│       - outstanding + total <= credit_limit?                        │
│       - FAIL → pause recurring, alert account manager + KH email   │
│                                                                     │
│   2b. Inventory check (per item):                                   │
│       - NMVAT warehouse available_qty >= requested qty?             │
│       - FULL → proceed                                              │
│       - PARTIAL → create partial order, remaining → waitlist        │
│       - ZERO → skip item, alert manager                             │
│                                                                     │
│   2c. Auto-create order (nếu pass cả 2 check):                      │
│       - INSERT INTO orders (...) VALUES (...)                       │
│       - status = 'confirmed' (B2B auto-confirm)                     │
│       - Gắn tag recurring_order_id                                  │
│                                                                     │
│   2d. Update next_run_at:                                           │
│       - weekly → next_run_at + 7 days                               │
│       - biweekly → next_run_at + 14 days                            │
│       - monthly → next_run_at + 1 month                             │
│       - quarterly → next_run_at + 3 months                          │
│                                                                     │
│   2e. Notification:                                                 │
│       - Email KH: "Đơn tự động #ORDER-XXX đã tạo ngày..."          │
│       - Zalo (n8n) → account manager biết                           │
│       - Log: RECURRING_TRIGGER                                      │
│                                                                     │
│ STEP 3: Report tổng kết:                                            │
│   - X đơn tạo thành công                                            │
│   - Y đơn pause do credit                                           │
│   - Z đơn partial do inventory                                      │
│   - Gửi summary email cho Letri / NMVAT Manager                    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Lý do

### Tại sao subdomain `b2b.vuaantoan.com` thay vì path `/b2b/` trên ERP?

| Tiêu chí | Subdomain riêng | Path trên ERP |
|---------|----------------|--------------|
| Cookie isolation | HOÀN TOÀN (separate domain) | Cookie shared → CSRF risk |
| JWT secret riêng | Dễ (separate module) | Dùng chung → scope leak |
| Rate limit riêng | Cloudflare zone riêng | Shared quota với ERP |
| Outage isolation | Portal down != ERP down | Coupled |
| Branding B2B | URL sạch cho KH | URL dài `/erp/.../b2b` |
| Deploy riêng | Next.js B2B portal app riêng | Phải rebuild ERP toàn bộ |

**Kết luận:** Subdomain rõ ràng superior về security + ops.

### Tại sao 2FA TOTP bắt buộc (không optional)?

- 5 KH B2B = pháp nhân, giá trị đơn lớn (vài trăm triệu/tháng)
- 1 credential bị phish → hacker đặt đơn giả / xem invoice / download cert
- TOTP cost setup = 2 phút (QR code scan) — UX cost rất thấp so với risk
- VNPay / VietQR payment action đằng sau → financial fraud risk nếu không có 2FA

### Tại sao whitelist cứng 5 KH trong schema (CHECK constraint)?

- Memory rule `project_nmvat_only_5_b2b_customers` là business rule cứng
- CHECK constraint trong DB = không thể bypass dù code bug hay SQL inject
- Nếu cần thêm KH mới → phải migration (có review rõ ràng, không thể "vô tình" thêm)

### Tại sao audit log retention 10 năm?

- 5 KH là pháp nhân → giao dịch thương mại có giá trị pháp lý
- Luật Kế toán VN: lưu chứng từ 10 năm (Điều 40 Luật Kế toán 88/2015/QH13)
- Nếu có tranh chấp (sau 5-7 năm): cần trail đầy đủ từ lúc đặt hàng đến thanh toán

### Tại sao recurring order check credit + inventory mỗi lần?

- Credit limit có thể thay đổi (NMVAT điều chỉnh limit theo lịch sử thanh toán)
- Inventory có thể thiếu (NL đầu vào trễ, lô SX chưa xong)
- Auto-create đơn khi KH vượt credit → BAD: NMVAT mất tiền + KH không pay được
- Design: conservative (partial order + alert) thay vì aggressive (full order + fail sau)

---

## Alternatives đã cân nhắc

### Option A: Subdomain riêng `b2b.vuaantoan.com` (ADR quyết định)

- **Pros:** Cookie isolation, JWT scope riêng, deploy độc lập, Cloudflare zone riêng
- **Cons:** Thêm 1 Next.js app deploy, Letri cần cấu hình DNS thêm
- **Lý do chọn:** Security superior + ops isolation

### Option B: SaaS B2B Portal (vd: Zoho Commerce, Shopify B2B, OroCommerce)

- **Pros:** Có sẵn, nhanh deploy (2-4 tuần), built-in payment gateway
- **Cons:**
  - Không integrate với ERP Wecha (phải sync 2 chiều — complexity như ADR-0006)
  - Không control whitelist 5 KH cứng (memory rule)
  - Tier pricing logic tùy chỉnh khó (mỗi SaaS khác nhau)
  - Data KH B2B (order, credit, invoice) ra ngoài ERP → compliance risk
  - Monthly cost $200-800/tháng cho 5 KH = không hiệu quả
- **Lý do reject:** Data sovereignty + compliance + cost không phù hợp

### Option C: WhatsApp Business API / Zalo OA Bot tự động hóa

- **Pros:** KH đang dùng Zalo → zero friction, cost thấp
- **Cons:**
  - Không có trail audit đầy đủ (message chat ≠ order record)
  - Không có credit check real-time
  - Không có invoice + payment online
  - Zalo API rate limit + policy thay đổi thường xuyên (risk)
  - Không có recurring order tự động
- **Lý do reject:** Feature gap quá lớn (chỉ giải 1/10 yêu cầu portal)

---

## Hệ quả

### Tích cực

- Self-service 24/7: KH không cần gọi → giảm tải account manager
- Credit visibility: KH tự quản outstanding → ít trễ thanh toán
- Recurring order: tự động hóa đặt hàng định kỳ → NMVAT dự báo SX tốt hơn
- Audit trail đầy đủ: mọi đơn, mọi payment, mọi cert download đều có log
- Cert download: NMVAT không phải gửi file thủ công qua Zalo
- Reorder 1 click: giảm friction mua lại → tăng retention

### Tiêu cực / trade-off

- Effort 6-8 tuần (UI B2B + backend + payment integration)
- Maintain thêm 1 Next.js app (b2b.vuaantoan.com)
- DNS + SSL config thêm (Letri cần cấu hình Cloudflare zone)
- 2FA setup: Letri / account manager phải hướng dẫn 5 KH setup TOTP lần đầu
- Payment gateway: cần merchant account VNPay riêng hoặc dùng chung NMVAT

### Trung tính

- 9 bảng schema: migration 0187-0195 — cần coordinate với CEO để không conflict số migration
- Recurring cron: thêm 1 scheduled job (n8n hoặc NestJS cron module)
- Chat trong portal: đơn giản hơn Zalo nhưng đủ dùng cho B2B formal communication

---

## Open Questions (chờ Letri ACK)

1. **VNPay merchant account**: Dùng chung merchant account NMVAT hiện có hay cần tạo riêng cho B2B portal?
2. **VietQR bank info**: Bank account NMVAT nhận thanh toán B2B (số TK + ngân hàng + tên CTK)?
3. **Zalo OA B2B**: Thông báo recurring order qua Zalo OA nào? (OA chính hay OA riêng NMVAT?)
4. **IP whitelist**: 5 KH có VPN/static IP không? Nếu có → enable IP whitelist lớp 2?
5. **Account manager assign**: 5 KH hiện do ai phụ trách? (Cần gán vào `b2b_account_managers`)
6. **Cert upload**: Ai có quyền upload cert vào `b2b_certificates`? (C10 Manufacturing hay NMVAT Manager?)
7. **Credit limit hiện tại**: Credit limit mỗi KH là bao nhiêu? (để seed `b2b_credit_terms`)

---

## Tham khảo

- `project_nmvat_only_5_b2b_customers.md` — whitelist cứng 5 KH NMVAT
- `project_thu_phai_phan_loai_chiu_thue.md` — phân loại thuế invoice
- `feedback_security_nl_sx_no_leak_pos.md` — 4 lớp defense bảo mật NL SX
- ADR-0006: pattern 5 lớp defense WordPress sync
- ADR-0013: HACCP certificate data (cert liên kết lô SX)
- ADR-0016: Franchise Manager (credit_terms + AR cơ bản)
- ADR-0017: ATVSTP cert data (liên kết `b2b_certificates`)
- Luật Kế toán 88/2015/QH13 Điều 40 — lưu chứng từ 10 năm
