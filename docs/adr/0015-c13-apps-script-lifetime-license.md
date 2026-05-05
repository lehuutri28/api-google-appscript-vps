# ADR-0015: C13 Apps Script Lifetime License System

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 — theo chỉ định Opus CEO
> Status: **Proposed** (chờ Letri ACK payment account VNPay/MoMo + C13 dev assign)
> Reviewers: Opus CEO ERP, C14 QA, Letri

---

## Bối cảnh

### Vấn đề kinh doanh

**Passion Link** đào tạo học viên mở quán nhỏ (trà sữa, cà phê, đồ uống). Học viên sau khóa có nhu cầu phần mềm quản lý nhưng:
- DT < 40M/tháng — ERP/POS SaaS tháng (249k–1.5M/tháng) quá đắt và over-engineer
- Không có IT internal — cần tool đơn giản, quen Google Sheet
- Không muốn subscription — tâm lý "mua 1 lần xài mãi"

**Cơ hội:**
1. **Direct sale**: học viên Passion Link mua Apps Script POS mini / quản lý kho mini — **250–790k LIFETIME**
2. **Gift lock-in**: khách mua nguyên liệu Vua An Toàn tier PA-A (< 20M/tháng) nhận gift license — tăng retention, upsell tier

### Tại sao không dùng ERP hiện có

| Tiêu chí | ERP Vua An Toàn | Apps Script Mini |
|---|---|---|
| Đối tượng | DN vừa, multi-branch | Quán nhỏ 1-2 người |
| Chi phí | SaaS tháng (roadmap) | 250–790k 1 lần |
| Onboarding | Setup phức tạp | Nhập key → dùng ngay |
| Tech stack | NestJS + Postgres | Google Sheet quen thuộc |
| Phụ thuộc | VPS + DB riêng | Google Drive sẵn có |
| Phù hợp | DT > 40M/tháng | DT < 40M/tháng |

### Tại sao không để Apps Script thuần

**Rủi ro chính:** Google Apps Script có thể bị xem source code (Tools → Script Editor). Nếu để **business logic trong GAS**:
- Công thức tính giá / BOM / khuyến mãi bị copy
- Key validation bị bypass (chỉnh `if (valid) return true`)
- Cạnh tranh clone sản phẩm trong < 1 ngày

**Quyết định**: business logic + key validation BẮT BUỘC chạy trên VPS riêng. GAS chỉ là UI shell gọi API.

---

## Quyết định

### D1. Kiến trúc tách biệt hoàn toàn khỏi ERP chính

**C13 VPS** = server riêng biệt, **KHÔNG share** DB / code / domain với ERP Vua An Toàn.

Lý do:
- ERP chứa bí mật kinh doanh (cost, BOM, lương) — tách để giảm attack surface
- License system có flow khác (payment webhook, key gen, GAS heartbeat)
- Scale riêng — license system ít tài nguyên hơn ERP
- Nếu license system bị exploit, ERP không bị ảnh hưởng

### D2. Mô hình 3 lớp: GAS (UI) → VPS C13 (logic + key) → Postgres (data)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  LAYER 1: Google Apps Script + Sheet (CLIENT — untrusted)                 │
│  - UI hiển thị, nhận input từ user                                        │
│  - GỌI API VPS cho MỌI thao tác có business logic                        │
│  - KHÔNG chứa validation, KHÔNG chứa pricing, KHÔNG chứa DB query        │
└──────────────────────────────────────────────────────────────────────────┘
           │ HTTPS (JSON POST)
           ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  LAYER 2: VPS C13 — Node.js + Express (SERVER — trusted)                  │
│  - Key generation + validation                                            │
│  - License binding (key ↔ sheet_id)                                      │
│  - Business logic thực thi                                                │
│  - Payment webhook processing (VNPay / MoMo / bank)                      │
│  - Anti-piracy detection + revoke                                         │
└──────────────────────────────────────────────────────────────────────────┘
           │ TCP (pg driver)
           ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  LAYER 3: Postgres (riêng — KHÔNG phải DB ERP)                            │
│  - c13_products, c13_licenses, c13_activations                            │
│  - c13_payments, c13_usage_logs                                           │
└──────────────────────────────────────────────────────────────────────────┘
```

### D3. Payment flow tự động qua webhook

```
KH chọn SP → checkout → VNPay/MoMo payment page
     ↓
Gateway gọi IPN webhook → VPS C13 verify chữ ký → generate key
     ↓
Email key tự động → KH nhập key vào Sheet → activate → dùng ngay
```

Bank transfer: manual confirm bởi admin (POST /api/c13/payment/bank-confirm với OTP).

### D4. Tech stack VPS C13

| Component | Lựa chọn | Lý do |
|---|---|---|
| Runtime | Node.js 20 LTS | Ecosystem npm phong phú, non-blocking phù hợp webhook |
| Framework | Express.js | Nhẹ, đủ cho license system (không cần NestJS overhead) |
| DB | Postgres 15 | Consistency, JSONB cho usage_log metadata |
| ORM | Drizzle ORM | Type-safe, migration nhẹ |
| Email | Nodemailer + SMTP | Gửi key sau payment |
| Auth admin | JWT HS256 + TOTP (2FA) | Admin dashboard bảo vệ 2 lớp |
| Rate limit | express-rate-limit | Chống spam activation |
| Deploy | PM2 + Nginx | Consistent với stack hiện tại |

### D5. Key format

```
C13-XXXX-XXXX-XXXX-XXXX
```
- Prefix `C13-` để phân biệt loại license
- 16 ký tự hex ngẫu nhiên (CSPRNG)
- Lưu hashed (SHA-256) trong DB — KHÔNG lưu cleartext
- Khi activate: KH gửi key → VPS hash → so sánh với DB

### D6. Revenue model 2 nguồn

```
                    REVENUE C13
                        │
          ┌─────────────┴──────────────┐
          │                            │
    DIRECT SALE                    GIFT LOCK-IN
    (250–790k)                     (0đ — cost absorbed)
          │                            │
    Học viên Passion Link         Khách PA-A < 20M/tháng
    mua trực tiếp online          nhận gift khi mua NVL
          │                            │
    VNPay/MoMo/Bank               Admin generate gift key
          │                            │
    Auto key email              Manual assign qua admin panel
          │                            │
    Lock-in → upsell ERP        Dùng tool → dependent →
    sau khi DT > 40M/tháng      upsell tier PA-B / ERP
```

**Gift key**: tạo qua endpoint admin `/admin/c13/licenses/gift` với `source=gift`, `customer_id` (ERP customer ID để tracking), `notes` ghi rõ điều kiện gift.

---

## Schema Design (5 bảng)

### 1. `c13_products`

```sql
CREATE TABLE c13_products (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code        VARCHAR(50)  UNIQUE NOT NULL,    -- 'POS_MINI_TSQ', 'KHO_MINI'
    name        VARCHAR(255) NOT NULL,            -- 'POS Mini Quán Trà Sữa'
    description TEXT,
    price       INTEGER      NOT NULL,            -- VND, 0 nếu gift-only
    price_gift  INTEGER      NOT NULL DEFAULT 0, -- giá gift (0 = free gift)
    version     VARCHAR(20)  NOT NULL DEFAULT '1.0.0',
    gas_script_id VARCHAR(255),                  -- Google Script deployment ID
    features    JSONB        NOT NULL DEFAULT '{}',
    -- ví dụ: {"max_products": 500, "max_orders_day": 100, "modules": ["pos","inventory"]}
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```

### 2. `c13_licenses`

```sql
CREATE TABLE c13_licenses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID         NOT NULL REFERENCES c13_products(id),
    -- Customer info (denormalized — C13 độc lập, KHÔNG FK sang ERP DB)
    customer_email  VARCHAR(255) NOT NULL,
    customer_name   VARCHAR(255),
    customer_phone  VARCHAR(20),
    -- ERP reference (optional — chỉ có nếu là gift cho KH ERP)
    erp_customer_id VARCHAR(50),
    -- Key (store hashed, KHÔNG lưu cleartext)
    key_hash        VARCHAR(64)  UNIQUE NOT NULL, -- SHA-256 hex
    key_prefix      VARCHAR(10)  NOT NULL,        -- 'C13-ABCD' để support lookup
    -- License state
    status          VARCHAR(20)  NOT NULL DEFAULT 'pending_activation',
    -- pending_activation | active | suspended | revoked | expired
    source          VARCHAR(20)  NOT NULL DEFAULT 'sale',
    -- sale | gift | promo | refund_reissue
    -- Binding (chống share key)
    bound_sheet_id  VARCHAR(255),                 -- Google Spreadsheet ID khi activated
    bound_gas_user  VARCHAR(255),                 -- user email trong GAS
    activated_at    TIMESTAMPTZ,
    -- Lifetime = NULL expires_at (KHÔNG có end date)
    expires_at      TIMESTAMPTZ,                  -- NULL = lifetime
    -- Revoke
    revoked_at      TIMESTAMPTZ,
    revoked_reason  TEXT,
    -- Tracking
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_c13_licenses_key_prefix   ON c13_licenses(key_prefix);
CREATE INDEX idx_c13_licenses_customer_email ON c13_licenses(customer_email);
CREATE INDEX idx_c13_licenses_status        ON c13_licenses(status);
CREATE INDEX idx_c13_licenses_erp_customer  ON c13_licenses(erp_customer_id);
```

### 3. `c13_activations`

```sql
CREATE TABLE c13_activations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    license_id      UUID         NOT NULL REFERENCES c13_licenses(id),
    sheet_id        VARCHAR(255) NOT NULL,   -- Google Spreadsheet ID
    gas_user        VARCHAR(255),            -- email user GAS
    ip_address      INET,
    user_agent      TEXT,
    result          VARCHAR(20)  NOT NULL,   -- success | failed_invalid_key | failed_already_bound
    error_detail    TEXT,
    activated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_c13_activations_license ON c13_activations(license_id);
CREATE INDEX idx_c13_activations_sheet   ON c13_activations(sheet_id);
```

### 4. `c13_payments`

```sql
CREATE TABLE c13_payments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    license_id      UUID         REFERENCES c13_licenses(id), -- NULL nếu payment chưa gen key
    product_id      UUID         NOT NULL REFERENCES c13_products(id),
    -- Payment info
    method          VARCHAR(20)  NOT NULL,   -- vnpay | momo | bank_transfer
    amount          INTEGER      NOT NULL,   -- VND
    currency        VARCHAR(10)  NOT NULL DEFAULT 'VND',
    status          VARCHAR(20)  NOT NULL DEFAULT 'pending',
    -- pending | success | failed | refunded
    -- Gateway info
    gateway_txn_id  VARCHAR(255) UNIQUE,     -- mã giao dịch từ gateway
    gateway_ref     VARCHAR(255),            -- order ref gửi lên gateway
    gateway_raw     JSONB,                   -- raw IPN payload (để audit/replay)
    -- Bank transfer specific
    bank_account    VARCHAR(50),             -- TK ngân hàng nhận
    bank_content    VARCHAR(255),            -- nội dung CK (để match)
    confirmed_by    VARCHAR(255),            -- admin email confirm thủ công
    -- Timestamps
    initiated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    paid_at         TIMESTAMPTZ,
    confirmed_at    TIMESTAMPTZ,
    -- Customer snapshot tại thời điểm thanh toán
    customer_email  VARCHAR(255) NOT NULL,
    customer_name   VARCHAR(255),
    customer_phone  VARCHAR(20)
);

CREATE INDEX idx_c13_payments_status       ON c13_payments(status);
CREATE INDEX idx_c13_payments_gateway_txn  ON c13_payments(gateway_txn_id);
CREATE INDEX idx_c13_payments_customer     ON c13_payments(customer_email);
CREATE INDEX idx_c13_payments_license      ON c13_payments(license_id);
```

### 5. `c13_usage_logs`

```sql
-- Heartbeat mỗi lần GAS gọi action. Dùng để detect key share (nhiều IP khác nhau)
CREATE TABLE c13_usage_logs (
    id              BIGSERIAL    PRIMARY KEY,
    license_id      UUID         NOT NULL REFERENCES c13_licenses(id),
    sheet_id        VARCHAR(255) NOT NULL,
    action          VARCHAR(100) NOT NULL,   -- 'pos.create_order', 'inventory.adjust', etc.
    ip_address      INET,
    gas_user        VARCHAR(255),
    result          VARCHAR(20)  NOT NULL DEFAULT 'ok',  -- ok | rejected | error
    meta            JSONB,                               -- optional context (product_id, etc.)
    logged_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
)
PARTITION BY RANGE (logged_at);

-- Partition theo tháng để query nhanh + dễ purge cũ
CREATE TABLE c13_usage_logs_2026_05 PARTITION OF c13_usage_logs
    FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
CREATE TABLE c13_usage_logs_2026_06 PARTITION OF c13_usage_logs
    FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');
-- (tạo thêm mỗi tháng bằng cron job hoặc trigger)

CREATE INDEX idx_c13_usage_license_day ON c13_usage_logs(license_id, DATE_TRUNC('day', logged_at));
CREATE INDEX idx_c13_usage_ip_day      ON c13_usage_logs(ip_address, DATE_TRUNC('day', logged_at));
```

---

## REST API Endpoints (8 endpoint)

### Payment Webhooks

#### `POST /api/c13/payment/vnpay-ipn`
Nhận IPN từ VNPay sau khi KH thanh toán thành công.

**Auth**: HMAC-SHA512 signature verify (VNPay standard — checksum theo secret_key VNPay)

**Flow**:
1. Verify checksum VNPay (reject nếu sai)
2. Check `vnp_TransactionStatus = '00'` (thành công)
3. Lookup `gateway_ref` → payment record
4. Update payment `status = 'success'`, `paid_at = NOW()`
5. Call `generateLicense(payment)` → tạo key + email KH
6. Response `{"RspCode":"00","Message":"Confirm Success"}`

**Idempotency**: nếu payment đã `success` → trả `00` không generate lại.

---

#### `POST /api/c13/payment/momo-ipn`
Nhận IPN từ MoMo sau khi KH thanh toán.

**Auth**: HMAC-SHA256 signature (MoMo standard)

**Flow**: tương tự VNPay, check `resultCode = 0`.

---

#### `POST /api/c13/payment/bank-confirm`
Admin xác nhận thủ công chuyển khoản ngân hàng.

**Auth**: Admin JWT + TOTP code (body field `totp_code`)

**Request body**:
```json
{
  "payment_id": "uuid",
  "gateway_txn_id": "FT26123456789",
  "bank_content": "C13 ORDER-20260504-001",
  "amount": 390000,
  "totp_code": "123456"
}
```

**Flow**:
1. Verify JWT admin
2. Verify TOTP (chống replay attack nếu JWT bị leak)
3. Match `bank_content` với payment record
4. Verify `amount` khớp
5. Update payment + generate license

---

### License Endpoints

#### `POST /api/c13/license/activate`
Apps Script gọi khi KH nhập key vào Sheet lần đầu.

**Auth**: HMAC-SHA256 (shared secret giữa GAS và VPS — KHÔNG hardcode trong GAS, lưu trong Script Properties)

**Request**:
```json
{
  "key": "C13-ABCD-EFGH-IJKL-MNOP",
  "sheet_id": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms",
  "gas_user": "shop@gmail.com",
  "product_code": "POS_MINI_TSQ",
  "hmac_sig": "...",
  "timestamp": 1746403200
}
```

**Validation**:
- HMAC verify + timestamp trong 5 phút (chống replay)
- Hash key → lookup `c13_licenses`
- Check `status = 'pending_activation'`
- Check key chưa bound (chống dùng key lần 2 trên sheet khác)
- Bind `bound_sheet_id = sheet_id`, `bound_gas_user = gas_user`
- Update `status = 'active'`, `activated_at = NOW()`

**Response**:
```json
{
  "success": true,
  "token": "<JWT ngắn hạn 30 ngày>",
  "customer_name": "Nguyễn Văn A",
  "features": {"max_products": 500, "modules": ["pos", "inventory"]},
  "watermark": "Licensed to shop@gmail.com"
}
```

**Error cases**:
- `E001`: Key không tồn tại
- `E002`: Key đã được kích hoạt trên Sheet khác
- `E003`: Key đã bị thu hồi
- `E004`: Key hết hạn (nếu có `expires_at`)
- `E005`: HMAC invalid hoặc timestamp expired

---

#### `POST /api/c13/license/heartbeat`
GAS gọi mỗi lần thực hiện action có business logic.

**Auth**: Bearer token (JWT nhận từ activate — ngắn hạn 30 ngày)

**Request**:
```json
{
  "token": "<JWT>",
  "sheet_id": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms",
  "action": "pos.create_order",
  "payload": { "items": [...] }
}
```

**Server flow**:
1. Verify JWT (chữ ký + expiry)
2. Extract `license_id`, `sheet_id` từ JWT claims
3. Verify `sheet_id` trong request khớp với JWT claim (chống token reuse)
4. Log `c13_usage_logs` (ip, action, gas_user)
5. **Anti-piracy check**: count distinct IP trong 24h của license này
   - > 3 IP khác nhau trong 24h → flag alert, vẫn serve (không cắt ngay)
   - > 5 IP → suspend tự động, trả `E010`
6. Execute business logic theo `action`
7. Return result

**Response (ok)**:
```json
{
  "success": true,
  "result": { ... },
  "watermark": "Licensed to shop@gmail.com"
}
```

---

#### `POST /api/c13/license/revoke`
Admin thu hồi key thủ công.

**Auth**: Admin JWT + TOTP

**Request**:
```json
{
  "license_id": "uuid",
  "reason": "Key share detected — 8 IP in 24h",
  "totp_code": "654321"
}
```

**Effect**:
- Update `status = 'revoked'`, `revoked_at`, `revoked_reason`
- Invalidate tất cả JWT issued cho license này (revocation list trong Redis hoặc `revoked_jti` table)
- Heartbeat tiếp theo từ Sheet sẽ nhận `E009: License revoked`

---

#### `GET /admin/c13/licenses`
Admin dashboard — list licenses.

**Auth**: Admin JWT

**Query params**:
- `status`: `active | pending_activation | revoked | suspended`
- `source`: `sale | gift`
- `product_id`: UUID
- `customer_email`: string search
- `page`, `limit`

**Response**: paginated list với `activation_count`, `last_heartbeat`, `ip_count_24h`.

---

#### `GET /admin/c13/anti-piracy/alerts`
Alert các license nghi ngờ chia sẻ key.

**Auth**: Admin JWT

**Logic server**:
```sql
SELECT
    l.id,
    l.customer_email,
    l.key_prefix,
    l.status,
    COUNT(DISTINCT ul.ip_address) FILTER (
        WHERE ul.logged_at > NOW() - INTERVAL '24 hours'
    ) AS ip_count_24h,
    COUNT(DISTINCT ul.ip_address) FILTER (
        WHERE ul.logged_at > NOW() - INTERVAL '7 days'
    ) AS ip_count_7d,
    MAX(ul.logged_at) AS last_seen
FROM c13_licenses l
JOIN c13_usage_logs ul ON ul.license_id = l.id
WHERE l.status = 'active'
GROUP BY l.id, l.customer_email, l.key_prefix, l.status
HAVING COUNT(DISTINCT ul.ip_address) FILTER (
    WHERE ul.logged_at > NOW() - INTERVAL '24 hours'
) > 2
ORDER BY ip_count_24h DESC;
```

**Response**:
```json
{
  "alerts": [
    {
      "license_id": "...",
      "customer_email": "shop@gmail.com",
      "key_prefix": "C13-ABCD",
      "ip_count_24h": 5,
      "ip_count_7d": 12,
      "last_seen": "2026-05-04T10:30:00Z",
      "status": "active",
      "risk_level": "HIGH"  // LOW(3-4 IP), MEDIUM(4-5), HIGH(>5)
    }
  ],
  "total": 3
}
```

---

## Anti-Piracy Strategy (5 lớp)

### Lớp 1: Key Binding — 1 Key = 1 Sheet

Khi activate:
- Ghi `bound_sheet_id` vào DB
- Nếu cùng key activate trên sheet khác → **reject ngay** với `E002`
- Log activation attempt (thành công + thất bại) trong `c13_activations`

**Lý do đủ mạnh**: Google Spreadsheet ID là unique 44-ký-tự không thể đoán, không thể fake.

### Lớp 2: IP-based Anomaly Detection

Heartbeat log IP mỗi action. Anti-piracy rule:
- **> 3 IP khác nhau / 24h**: tạo alert, ghi `risk_level=MEDIUM`
- **> 5 IP khác nhau / 24h**: auto-suspend license, trả `E010`
- **Admin review**: xem alert qua `/admin/c13/anti-piracy/alerts`, quyết định revoke hay false-positive (VD: VPN)

**False-positive cases được xử lý**:
- KH dùng VPN thay đổi IP → admin whitelist
- Cửa hàng có nhiều nhân viên cùng IP LAN (đếm IP public, thường chỉ 1)

### Lớp 3: GAS User Binding

Khi activate: ghi `bound_gas_user` (email Google account của người nhập key).

Heartbeat: JWT claim chứa `gas_user`. Nếu heartbeat từ account khác → log mismatch.

**Không dùng để auto-reject** (vì user có thể login nhiều account), nhưng dùng làm signal thêm cho anomaly score.

### Lớp 4: Remote Revoke (24h TTL)

JWT heartbeat TTL = **24 giờ**. GAS phải refresh token mỗi 24h bằng cách gọi heartbeat với token cũ.

Khi revoke:
- Add `license_id` vào `revoked_licenses` cache (Redis hoặc Postgres table)
- Heartbeat check revocation list → trả `E009` trong < 5 giây
- Sheet sẽ hiện thông báo "License đã bị tạm khóa, liên hệ hỗ trợ" trong vòng 24h (tối đa khi token cũ hết hạn)

### Lớp 5: Watermark trong Sheet

Khi activate + mỗi heartbeat, server trả `watermark: "Licensed to shop@gmail.com"`.

GAS write watermark vào cell cố định (VD: cell A1 hoặc footer Sheet) với màu nhạt/italic:
```
Licensed to shop@gmail.com | C13-ABCD | Vua An Toàn
```

- Nếu user xóa watermark → GAS restore tự động khi heartbeat tiếp theo
- Nếu screenshot/video viral sheet → dễ trace back KH nào share

---

## Alternatives đã xem xét

### A1. Google Workspace Marketplace add-on

**Rejected** vì:
- Cần tài khoản Google Workspace Publisher (100 USD/lần submit)
- Google review 1-4 tuần
- Không kiểm soát được distribution (ai cũng có thể cài)
- Không phù hợp model lifetime key

### A2. Zapier/Make.com integration thay VPS

**Rejected** vì:
- Không thể giấu business logic (Zapier flows public trong account)
- Chi phí recurring (5-49 USD/tháng) ăn margin
- Không có key management native

### A3. Firebase thay Postgres

**Rejected** vì:
- Firebase pricing unpredictable ở quy mô heartbeat cao
- Không có complex SQL cho anti-piracy query
- Team đã quen Postgres

### A4. Monthly subscription thay lifetime

**Rejected** bởi Letri vì:
- Đối tượng quán nhỏ dị ứng subscription
- Passion Link branding "học xong có tool dùng ngay" = lifetime fit
- Gift model không hợp với subscription

---

## Hệ quả

### Hệ quả tích cực

- Học viên Passion Link có tool phù hợp, giá phải chăng → giảm churn sau đào tạo
- Gift license tạo dependency → upsell tier nguyên liệu cao hơn
- C13 VPS riêng → không ảnh hưởng uptime ERP chính
- Anti-piracy đủ mạnh mà không annoying (không block ngay, alert trước)
- Revenue một lần nhưng scale: 100 học viên/năm × 500k avg = 50M/năm passive

### Hệ quả cần quản lý

- **Effort dev**: 4-6 tuần (1 BE dev Node.js + 1 GAS dev)
- **VPS cost**: ~200k–500k/tháng (1 VPS nhỏ 1–2 vCore) — cần Letri chọn và thanh toán
- **Payment account**: VNPay + MoMo merchant account riêng cho C13 (hoặc dùng chung VAT nếu pháp lý cho phép) — cần Letri confirm
- **Support cost**: Admin cần review anti-piracy alert thủ công (ước ~30 phút/tuần)
- **Key recovery**: KH mất key không thể tự recover — cần support flow (lookup qua email)

### Rủi ro và mitigation

| Rủi ro | Xác suất | Impact | Mitigation |
|---|---|---|---|
| GAS source bị copy | Cao | Thấp | Logic ở VPS — GAS chỉ là UI shell |
| Key bị share/resell | Trung bình | Trung bình | IP anomaly detection + bind sheet_id |
| VNPay IPN fake | Thấp | Cao | HMAC signature verify bắt buộc |
| VPS downtime | Thấp | Cao | GAS cache token 24h — short outage ổn |
| DB breach | Rất thấp | Cao | Key stored hashed, no PII sensitive |
| False positive revoke | Thấp | Trung bình | Alert trước revoke sau, admin review |

---

## Tham khảo

- Memory: `feedback_security_no_password_in_chat` — KHÔNG paste key/secret trong chat
- Memory: `project_pos_visibility_per_branch` — ERP data isolation pattern
- Memory: `skill_worker_dispatch_playbook` — C13 định nghĩa CEO dòng Apps Script
- ADR-0007: Wave 3 acceleration — C13 trong roadmap mở rộng
- [VNPay IPN docs](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/api.html)
- [MoMo Payment API docs](https://developers.momo.vn/)
- Google Apps Script PropertiesService (lưu HMAC secret an toàn phía GAS)

---

*ADR-0015 | Status: Proposed | 2026-05-04 | Author: Worker Sonnet 4.6*
