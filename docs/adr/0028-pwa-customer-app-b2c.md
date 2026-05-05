# ADR-0028: PWA Customer App B2C — Self-Service cho 14.756 KH lẻ

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO review + C9 UX/UI + C2 Commerce + Letri ACK push policy)
> Reviewers: Opus CEO, C2 Commerce, C9 UX/UI, C11 N8N, C14 QA, Letri

---

## Bối cảnh

**14.756 KH B2C lẻ** của Vua An Toàn / Wecha / Passion Link đang mua hàng qua 3 kênh không tối ưu:

1. **WordPress nguyenlieuantoan.com** — checkout cũ, không có loyalty, không có tracking
2. **Zalo OA** — phụ thuộc nhân viên trả lời, không audit trail, không tự service 24/7
3. **Điện thoại** — cost cao nhất, chỉ hoạt động giờ hành chính

**Phân khúc KH quan trọng:**
- **B2C lẻ** (KH mua < 20M/tháng, tier PA-A): số lượng lớn nhất, đặt hàng nhỏ lẻ thường xuyên
- **Alumni Passion Link**: đã học pha chế, mở quán nhỏ, cần mua NL thường xuyên nhưng chưa đủ volume B2B
- **KH tích điểm**: đã có `loyalty_accounts` từ ADR-0008 nhưng không có UI xem điểm

**Hệ thống hiện có (nền tảng cho PWA):**
- ADR-0008: Loyalty Point System — backend sẵn sàng, thiếu UI KH
- ADR-0020: Customer Service SLA Ticketing — ticket submission sẵn sàng
- ADR-0021: Marketing Automation — promo + email/SMS flow có sẵn
- Stack: Next.js 14.2 + NestJS + Drizzle + Postgres đã sản xuất

**Vấn đề cốt lõi:**
- KH không có kênh self-service chính thức để xem loyalty balance
- Không có tracking đơn hàng real-time
- Không có cơ chế reorder 1-click (ma sát cao → giảm retention)
- Promo push notification qua Zalo OA chỉ reach được KH có Zalo, không personalized
- Không có referral tracking có hệ thống

**Tại sao PWA thay vì Native App:**
- Build 1 lần, deploy mọi platform (iOS + Android + desktop)
- Không cần Apple App Store review (7-14 ngày) khi cần hotfix
- Không cần user cập nhật app thủ công — service worker auto-update
- Cost infra: 0đ với Cloudflare Pages CDN (hosting static)
- 14.756 KH = pool đủ lớn để PWA install có ý nghĩa

**ADR-0011 (Mobile App NV CN)** đã chọn React Native cho staff — đó là app phức tạp (inventory scan, POS). PWA cho KH B2C đơn giản hơn, không cần camera barcode, không cần POS.

---

## Quyết định

**Xây dựng PWA Customer App** tại subdomain `app.wecha.vn`, với:

1. **5 bảng schema** (devices, push notifications, wishlists, saved carts, referrals)
2. **18 endpoint REST** prefix `/customer/` — JWT-authenticated, TTL 30d
3. **6 push notification scenarios** kích hoạt từ n8n workflow
4. **Offline-first strategy**: catalog + loyalty + orders cached bằng Workbox
5. **WebAuthn biometric** (fingerprint/FaceID) — đăng nhập 1 chạm lần 2+
6. **Referral program** tích hợp ADR-0008 loyalty points
7. **5 lớp defense** — đồng bộ pattern ADR-0006/0023
8. **Crystal Glass UI** mobile-first 375px — theo standard `feedback_ui_wecha_crystal_glass`

---

## Schema Design — 5 Bảng

### Migration range: 0225-0229

### Bảng 1: `pwa_devices`

```sql
CREATE TABLE pwa_devices (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),

  -- Device identification
  device_id       VARCHAR(255) NOT NULL,      -- random UUID generated on first install
  device_name     VARCHAR(255),               -- "iPhone 15 của Lan", tự gán hoặc browser UA parse
  platform        VARCHAR(20) CHECK (platform IN ('ios', 'android', 'desktop', 'unknown')),
  user_agent      TEXT,

  -- WebAuthn credentials (biometric login)
  webauthn_credential_id  TEXT,              -- base64url credential ID
  webauthn_public_key     TEXT,              -- COSE key, encrypted at rest
  webauthn_sign_count     BIGINT DEFAULT 0,  -- replay attack prevention

  -- Web Push subscription
  push_endpoint   TEXT,                      -- FCM/Mozilla autopush endpoint URL
  push_p256dh     TEXT,                      -- ECDH public key (base64url)
  push_auth       TEXT,                      -- auth secret (base64url)
  push_enabled    BOOLEAN NOT NULL DEFAULT false,

  -- Activity tracking
  last_active_at  TIMESTAMPTZ,
  installed_at    TIMESTAMPTZ,               -- khi KH bấm "Add to Home Screen"
  pwa_version     VARCHAR(20),               -- version service worker lúc install

  -- Soft-delete
  deleted_at      TIMESTAMPTZ,

  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- 1 device_id per customer per tenant (unique)
  CONSTRAINT uq_pwa_devices_customer_device UNIQUE (tenant_id, customer_id, device_id)
);

CREATE INDEX idx_pwa_devices_customer    ON pwa_devices(tenant_id, customer_id);
CREATE INDEX idx_pwa_devices_device_id   ON pwa_devices(tenant_id, device_id);
CREATE INDEX idx_pwa_devices_push        ON pwa_devices(tenant_id, push_enabled, last_active_at DESC)
  WHERE push_enabled = true AND deleted_at IS NULL;
-- GIN index cho WebAuthn credential lookup
CREATE INDEX idx_pwa_devices_webauthn    ON pwa_devices(webauthn_credential_id)
  WHERE webauthn_credential_id IS NOT NULL;
```

**Notes:**
- `push_p256dh` + `push_auth` lưu encrypted (AES-256) — Web Push VAPID spec
- `webauthn_public_key` lưu encrypted — không lưu plaintext COSE key
- 1 KH có thể có nhiều device (điện thoại + tablet + máy tính)

---

### Bảng 2: `pwa_push_notifications`

```sql
CREATE TABLE pwa_push_notifications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  device_id       UUID REFERENCES pwa_devices(id) ON DELETE SET NULL,
  -- NULL device_id = broadcast tới mọi device của customer

  -- Notification content
  title           VARCHAR(255) NOT NULL,
  body            TEXT NOT NULL,
  icon_url        TEXT,                    -- app icon URL
  image_url       TEXT,                   -- optional rich image
  -- Structured data cho click action
  data            JSONB NOT NULL DEFAULT '{}',
  -- data examples:
  -- {"action": "view_order", "orderId": "uuid"}
  -- {"action": "view_loyalty", "points": 350}
  -- {"action": "view_promo", "promoCode": "BIRTHDAY-TRA"}
  -- {"action": "view_product", "productId": "uuid"}

  -- Scenario / template type
  scenario        VARCHAR(50) NOT NULL CHECK (scenario IN (
    'order_shipped',
    'order_delivered',
    'promo_personal',
    'tier_upgrade',
    'wishlist_low_stock',
    'winback',
    'order_confirmed',
    'loyalty_earned',
    'referral_converted',
    'custom'
  )),

  -- Delivery tracking
  sent_at         TIMESTAMPTZ,            -- NULL = chưa gửi / scheduled
  delivered_at    TIMESTAMPTZ,            -- Web Push delivery confirmation
  failed_at       TIMESTAMPTZ,
  fail_reason     TEXT,
  retry_count     SMALLINT NOT NULL DEFAULT 0,

  -- Engagement tracking
  opened_at       TIMESTAMPTZ,            -- KH mở notification
  clicked_at      TIMESTAMPTZ,            -- KH click vào action
  dismissed_at    TIMESTAMPTZ,

  -- Scheduling
  scheduled_for   TIMESTAMPTZ,            -- NULL = gửi ngay
  ttl_seconds     INT DEFAULT 86400,      -- Web Push TTL (default 24h)

  -- Idempotency (N11)
  idempotency_key VARCHAR(128),

  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by      UUID REFERENCES users(id), -- staff gửi hoặc NULL = system

  CONSTRAINT uq_pwa_notif_idempotency UNIQUE (tenant_id, idempotency_key)
    DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX idx_pwa_notif_customer      ON pwa_push_notifications(tenant_id, customer_id);
CREATE INDEX idx_pwa_notif_scheduled     ON pwa_push_notifications(scheduled_for, sent_at)
  WHERE sent_at IS NULL AND failed_at IS NULL;
CREATE INDEX idx_pwa_notif_scenario      ON pwa_push_notifications(tenant_id, scenario, sent_at DESC);
CREATE INDEX idx_pwa_notif_engagement    ON pwa_push_notifications(tenant_id, clicked_at)
  WHERE clicked_at IS NOT NULL;
```

**Note:** `ttl_seconds` quan trọng — nếu KH offline, push service giữ notification tối đa `ttl` giây rồi drop. Order status cũ hơn 24h không cần push nữa.

---

### Bảng 3: `pwa_wishlists`

```sql
CREATE TABLE pwa_wishlists (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  product_id      UUID NOT NULL REFERENCES products(id),

  -- Context khi thêm
  added_from      VARCHAR(30) CHECK (added_from IN (
    'catalog_browse',   -- lướt danh mục
    'search_result',    -- từ search
    'recommendation',   -- AI recommend
    'order_history'     -- xem lại đơn cũ
  )),

  -- Low stock alert preference
  notify_low_stock  BOOLEAN NOT NULL DEFAULT true, -- push khi tồn < threshold
  notified_at       TIMESTAMPTZ,                   -- lần cuối đã notify (tránh spam)

  -- Soft-delete (KH bỏ khỏi wishlist)
  deleted_at      TIMESTAMPTZ,

  -- Audit
  added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_pwa_wishlist_item UNIQUE (tenant_id, customer_id, product_id)
);

CREATE INDEX idx_pwa_wishlist_customer   ON pwa_wishlists(tenant_id, customer_id)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_pwa_wishlist_product    ON pwa_wishlists(tenant_id, product_id)
  WHERE deleted_at IS NULL AND notify_low_stock = true;
-- Index cho low-stock alert job
CREATE INDEX idx_pwa_wishlist_notify     ON pwa_wishlists(product_id, notified_at)
  WHERE notify_low_stock = true AND deleted_at IS NULL;
```

**Note:** Index `idx_pwa_wishlist_notify` phục vụ cron job daily: `SELECT DISTINCT product_id FROM pwa_wishlists WHERE notify_low_stock = true` → join với inventory → push khi `available_qty < 10% of avg_monthly_sales`.

---

### Bảng 4: `pwa_saved_carts`

```sql
CREATE TABLE pwa_saved_carts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),

  -- Cart name (optional, KH đặt tên)
  name            VARCHAR(255),    -- vd: "Đơn thứ 6 hàng tuần", NULL = cart chính

  -- Cart items (JSONB để avoid nhiều bảng)
  items           JSONB NOT NULL DEFAULT '[]',
  -- items format:
  -- [
  --   {
  --     "productId": "uuid",
  --     "sku": "893xxxx",
  --     "name": "Trà Wecha Atiso 500g",
  --     "qty": 2,
  --     "unit": "gói",
  --     "priceSnapshot": 85000,   -- giá lúc thêm vào cart (snapshot)
  --     "addedAt": "2026-05-04T10:00:00+07:00"
  --   }
  -- ]

  -- Pricing snapshot (total tại thời điểm save)
  subtotal_snapshot   BIGINT,      -- VND cents tại thời điểm save
  currency            VARCHAR(3) NOT NULL DEFAULT 'VND',

  -- Cart source (cho analytics)
  source          VARCHAR(30) CHECK (source IN (
    'web_session',    -- lưu tự động khi rời trang
    'manual_save',    -- KH bấm "Lưu giỏ hàng"
    'offline_queue',  -- lưu khi offline, sync khi online lại
    'quick_reorder'   -- từ tính năng reorder
  )),

  -- Expiry (offline cart tự xóa sau 7 ngày)
  expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),

  -- IndexedDB sync tracking
  client_synced_at TIMESTAMPTZ,    -- lần cuối sync từ IndexedDB lên server

  -- Audit
  last_modified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pwa_cart_customer       ON pwa_saved_carts(tenant_id, customer_id);
CREATE INDEX idx_pwa_cart_expires        ON pwa_saved_carts(expires_at)
  WHERE expires_at IS NOT NULL;
-- Partial index cho offline queue sync
CREATE INDEX idx_pwa_cart_offline        ON pwa_saved_carts(tenant_id, customer_id, last_modified_at DESC)
  WHERE source = 'offline_queue';
```

**Notes:**
- `priceSnapshot` trong JSONB: cần re-validate giá thực tế tại checkout (giá có thể thay đổi)
- `offline_queue` carts: khi KH online lại, service worker tự POST lên server, sau đó chuyển sang `web_session`
- Cleanup cron: DELETE carts `WHERE expires_at < NOW()` — chạy daily 03:00 VN

---

### Bảng 5: `pwa_referrals`

```sql
CREATE TYPE referral_status AS ENUM (
  'pending',        -- link gửi, chưa ai đăng ký
  'registered',     -- người được giới thiệu đã đăng ký tài khoản
  'first_order',    -- người được giới thiệu đã đặt đơn đầu
  'rewarded',       -- điểm đã cộng vào loyalty account của referrer
  'expired',        -- link hết hạn 30 ngày không dùng
  'invalid'         -- phát hiện tự gian lận (same device / same IP)
);

CREATE TABLE pwa_referrals (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id               UUID NOT NULL REFERENCES tenants(id),

  -- Người giới thiệu
  referrer_customer_id    UUID NOT NULL REFERENCES customers(id),

  -- Người được giới thiệu
  referred_email          VARCHAR(255),             -- email điền khi gửi link
  referred_customer_id    UUID REFERENCES customers(id), -- điền sau khi họ đăng ký

  -- Referral link
  code                    VARCHAR(20) NOT NULL UNIQUE, -- vd: "REF-ABCD12"
  link_url                TEXT NOT NULL,              -- https://app.wecha.vn/join?ref=REF-ABCD12

  -- Status tracking
  status                  referral_status NOT NULL DEFAULT 'pending',

  -- Reward config (snapshot tại thời điểm tạo referral)
  reward_points_referrer  INT NOT NULL DEFAULT 50,   -- điểm cho người giới thiệu
  reward_points_referred  INT NOT NULL DEFAULT 20,   -- điểm chào mừng người được giới thiệu

  -- Reward delivery
  referrer_rewarded_at    TIMESTAMPTZ,               -- khi status = 'rewarded'
  referrer_txn_id         UUID REFERENCES loyalty_transactions(id), -- FK sang ADR-0008

  -- Anti-fraud
  referred_device_id      VARCHAR(255),              -- device của người được giới thiệu
  referred_ip             VARCHAR(45),               -- IP đăng ký
  fraud_flag              BOOLEAN NOT NULL DEFAULT false,
  fraud_reason            TEXT,

  -- Expiry
  expires_at              TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),

  -- Audit
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pwa_referral_referrer   ON pwa_referrals(tenant_id, referrer_customer_id);
CREATE INDEX idx_pwa_referral_code       ON pwa_referrals(code);
CREATE INDEX idx_pwa_referral_referred   ON pwa_referrals(referred_customer_id)
  WHERE referred_customer_id IS NOT NULL;
CREATE INDEX idx_pwa_referral_status     ON pwa_referrals(tenant_id, status, created_at DESC);
CREATE INDEX idx_pwa_referral_expires    ON pwa_referrals(expires_at)
  WHERE status = 'pending';
```

**Anti-fraud logic (service layer):**
1. Same `referred_device_id` as referrer → flag `invalid`
2. Same IP range /24 + đăng ký trong 5 phút → flag `invalid`
3. Referral code chỉ có thể dùng 1 lần (UNIQUE code + status check)
4. Referrer không thể giới thiệu chính mình (check email + device_id)

---

## 18 Endpoint REST

> Prefix: `/customer/` (tách hoàn toàn khỏi `/api/v1/` ERP internal)
> Auth: JWT customer (TTL 30d) + optional refresh token rotation
> Idempotency-Key: bắt buộc với mọi POST mutation

---

### Auth

**POST `/customer/auth/login`**
- Input: `{email, password}` hoặc `{phone, otp}`
- Output: `{accessToken (JWT 30d), refreshToken (httpOnly cookie 90d), customer: {...}}`
- TTL 30d (mobile-friendly — KH không muốn login lại mỗi ngày)
- Rate limit: 5 attempts / 15 phút / IP
- Log: `CUSTOMER_LOGIN_SUCCESS / FAIL`

**POST `/customer/auth/biometric-register`** (WebAuthn)
- Auth: JWT customer (phải đã đăng nhập bằng email/password 1 lần)
- Input: `{deviceId, webauthnRegistrationResponse}` — response từ `navigator.credentials.create()`
- Flow: server verify WebAuthn registration → lưu `pwa_devices.webauthn_credential_id + public_key`
- Output: `{success: true, deviceId}`
- Cho phép: lần 2+ login dùng fingerprint/FaceID (WebAuthn assertion)

**POST `/customer/auth/biometric-login`** (WebAuthn assertion)
- Input: `{deviceId, webauthnAssertionResponse}`
- Flow: server verify WebAuthn assertion → trả JWT customer mới
- Không cần password — tăng UX mobile dramatically

**POST `/customer/auth/refresh`**
- Input: refreshToken (httpOnly cookie)
- Output: new accessToken + rotate refreshToken

**POST `/customer/auth/logout`**
- Revoke refreshToken + optionally disable push on device

---

### Profile

**GET `/customer/me`**
- Output: `{id, name, email, phone, birthday, tier, loyaltyBalance, totalOrders, referralCode}`
- `referralCode` = code của KH đó để chia sẻ (auto-generate nếu chưa có)

**PUT `/customer/me/profile`**
- Input: `{name?, phone?, birthday?, avatarUrl?, addresses?}`
- Validate: phone VN format; birthday chỉ update được 1 lần (tránh abuse birthday promo)

---

### Devices (PWA Install + Push)

**POST `/customer/devices/register`**
- Auth: JWT customer
- Input: `{deviceId, platform, userAgent, pushSubscription?: {endpoint, p256dh, auth}}`
- Flow: upsert `pwa_devices` → nếu `pushSubscription` → lưu + set `push_enabled = true`
- Output: `{deviceRegistered: true, pushEnabled: boolean}`
- Gọi khi: KH install PWA + khi KH grant push permission

**POST `/customer/devices/push-test`**
- Auth: JWT customer
- Input: `{deviceId}`
- Flow: gửi test notification "Thông báo hoạt động!" đến device đó
- Rate limit: 1 lần / 5 phút / device
- Dùng để: KH verify push đang hoạt động trong Settings

**DELETE `/customer/devices/:deviceId`**
- Auth: JWT customer
- Flow: soft-delete device + disable push subscription
- Dùng khi: KH đổi điện thoại / muốn xóa thiết bị

---

### Products

**GET `/customer/products/recommended`**
- Auth: JWT customer
- Output: danh sách SP gợi ý dựa trên purchase history
- Algorithm (giai đoạn 1, đơn giản):
  - Top 5 SP KH mua nhiều nhất (frequency-based)
  - Top 5 SP KH chưa mua nhưng cùng category với đơn gần nhất (content-based)
- Filter: `is_for_sale = true` + `available_qty > 0`
- Cache: Redis 1h per customer

**POST `/customer/wishlists`**
- Auth: JWT customer
- Input: `{productId, addedFrom?, notifyLowStock?: boolean}`
- Idempotency: nếu đã có trong wishlist → update `notifyLowStock`, không lỗi
- Output: `{wishlistItemId, productId, addedAt}`

**GET `/customer/wishlists`**
- Auth: JWT customer
- Output: danh sách wishlist items + stock status thực tế

**DELETE `/customer/wishlists/:productId`**
- Soft-delete wishlist item

---

### Saved Carts

**POST `/customer/saved-carts`**
- Auth: JWT customer
- Input: `{name?, items: [{productId, qty}], source, clientSyncedAt?}`
- Validate: productId hợp lệ + is_for_sale = true
- Giá snapshot: lấy giá thực tế tại thời điểm save (ghi vào `priceSnapshot`)
- Output: `{cartId, expires_at}`
- Offline queue: client POST khi reconnect với `source='offline_queue'`

**GET `/customer/saved-carts`**
- Output: danh sách saved carts, sort by `last_modified_at DESC`

---

### Orders

**POST `/customer/orders/quick-reorder/:lastOrderId`**
- Auth: JWT customer
- Flow:
  1. Load items từ `lastOrderId` (chỉ cho phép nếu order của chính KH đó)
  2. Validate từng productId: `is_for_sale = true` + `available_qty > 0`
  3. Cập nhật giá theo tier KH hiện tại (không dùng giá cũ)
  4. Tạo `pwa_saved_carts` với `source='quick_reorder'`
  5. Trả về cart ID → client redirect sang checkout
- Output: `{cartId, items, subtotal, warningItems: [{productId, issue: 'out_of_stock'|'discontinued'}]}`

**GET `/customer/orders`**
- Auth: JWT customer
- Params: `?status=in_progress|completed|cancelled&page=1&limit=20`
- RLS: chỉ orders của KH đó
- Cache local: `pwa_saved_carts` cho list order (offline accessible)

**GET `/customer/orders/:id/tracking`**
- Auth: JWT customer
- Output: `{orderId, orderNo, status, timeline: [...], estimatedDelivery, currentLocation?}`
- timeline example: `[{status: 'confirmed', at: '...'}, {status: 'packed', at: '...'}, {status: 'shipped', at: '...'}]`
- Realtime: có thể poll mỗi 30s hoặc SSE nếu KH đang mở screen

---

### Loyalty (link ADR-0008)

**GET `/customer/loyalty/balance`**
- Auth: JWT customer
- Proxy tới: `GET /customer-lms/loyalty/balance/:customerId` (ADR-0008 EP-1)
- Cache service worker: 1h (offline accessible)
- Output: balance + tier + expiry warning

**POST `/customer/loyalty/redeem`**
- Auth: JWT customer
- Input: `{orderId, pointsToRedeem}`
- Proxy tới: `POST /customer-lms/loyalty/redeem` (ADR-0008 EP-4)
- Idempotency-Key bắt buộc

---

### Invoices

**GET `/customer/invoices`**
- Auth: JWT customer
- Params: `?from=2026-01-01&to=2026-03-31&status=paid|unpaid&page=1&limit=20`
- Output: danh sách hóa đơn của KH
- Flag `chiu_thue` per line item (rule `project_thu_phai_phan_loai_chiu_thue`)

**GET `/customer/invoices/:id/download`**
- Auth: JWT customer
- Output: redirect tới pre-signed S3 URL (TTL 15 phút) để download PDF
- Log: `INVOICE_DOWNLOAD` với customer_id + invoice_id

---

### Customer Service

**POST `/customer/tickets`**
- Auth: JWT customer
- Input: `{subject, description, priority?, orderId?, attachments?}`
- Proxy tới: ADR-0020 ticket system
- Output: `{ticketId, ticketNo, estimatedResponse}`
- Attachment: max 5 file, max 5MB/file, whitelist: jpg/png/pdf

**GET `/customer/tickets`**
- Auth: JWT customer
- Output: danh sách tickets của KH, sort by `updated_at DESC`

---

### Referrals

**POST `/customer/referrals`**
- Auth: JWT customer
- Input: `{referredEmail?}` — optional (KH có thể share link không điền email)
- Flow:
  1. Generate unique code `REF-XXXXXX` (6 ký tự alphanumeric)
  2. Tạo `pwa_referrals` row với status=`pending`
  3. Nếu có `referredEmail` → gửi email qua marketing automation (ADR-0021)
- Output: `{referralCode, shareUrl, referredEmail?, expiresAt}`

**GET `/customer/referrals/status`**
- Auth: JWT customer
- Output: danh sách referrals của KH + status + điểm đã nhận
- ```json
  {
    "totalReferrals": 5,
    "converted": 3,
    "totalPointsEarned": 150,
    "referrals": [
      {"code": "REF-ABCD12", "status": "rewarded", "referredEmail": "ban@gmail.com", "rewardedAt": "...", "pointsEarned": 50}
    ]
  }
  ```

---

## Push Notification Scenarios

Tất cả 6 scenario kích hoạt từ n8n workflow → POST `/internal/push/send` → NestJS → Web Push API (VAPID).

### Scenario 1: Đơn đã ship

- **Trigger**: order.status → `shipped` (event từ orders module)
- **Title**: "Đơn #ORD-{code} đang trên đường giao"
- **Body**: "Dự kiến giao {ETA}. Nhấn để xem tracking."
- **Data**: `{action: 'view_order', orderId}`
- **TTL**: 12h (sau 12h thì tracking không còn value)
- **idempotency_key**: `order-shipped-{orderId}`

### Scenario 2: Đơn đã giao

- **Trigger**: order.status → `delivered`
- **Title**: "Giao hàng thành công!"
- **Body**: "Cảm ơn bạn! Đánh giá đơn hàng nhận thêm {X} điểm."
- **Data**: `{action: 'rate_order', orderId}`
- **TTL**: 48h (cửa sổ đánh giá 2 ngày)
- **idempotency_key**: `order-delivered-{orderId}`

### Scenario 3: Promo cá nhân (Birthday)

- **Trigger**: marketing automation cron ngày sinh nhật KH (ADR-0021)
- **Title**: "Sinh nhật vui! Quà tặng từ Wecha"
- **Body**: "Mã BIRTHDAY-TRA giảm 5% đơn hàng hôm nay. HSD: hết ngày sinh nhật."
- **Data**: `{action: 'view_promo', promoCode: 'BIRTHDAY-TRA'}`
- **Opt-in**: chỉ KH đã `push_enabled = true`
- **TTL**: 24h
- **idempotency_key**: `birthday-promo-{customerId}-{year}`

### Scenario 4: Tier Upgrade

- **Trigger**: loyalty module emit `tier.upgraded` event (ADR-0008)
- **Title**: "Chúc mừng! Bạn đã lên hạng {newTierName}"
- **Body**: "Ưu đãi mới: tích điểm x{multiplier} cho mỗi đơn hàng tiếp theo."
- **Data**: `{action: 'view_loyalty'}`
- **TTL**: 72h
- **idempotency_key**: `tier-upgrade-{customerId}-{newTierId}`

### Scenario 5: Wishlist SP sắp hết hàng

- **Trigger**: cron daily 08:00 — inventory check SP trong wishlist
- **Điều kiện**: `available_qty < 10% * avg_monthly_sales` + `notified_at IS NULL OR notified_at < NOW() - INTERVAL '7 days'`
- **Title**: "SP yêu thích sắp hết hàng!"
- **Body**: "{productName} còn {qty} {unit}. Đặt hàng ngay."
- **Data**: `{action: 'view_product', productId}`
- **TTL**: 24h
- **idempotency_key**: `wishlist-lowstock-{customerId}-{productId}-{date}`

### Scenario 6: Win-back (30 ngày không mua)

- **Trigger**: marketing automation cron (ADR-0021) — KH không có đơn trong 30 ngày
- **Title**: "Lâu không gặp!"
- **Body**: "Mã WELCOME-BACK giảm 10% đơn hàng tới. HSD: 7 ngày."
- **Data**: `{action: 'view_promo', promoCode: 'WELCOME-BACK'}`
- **Opt-in**: chỉ KH có push_enabled = true
- **Frequency cap**: tối đa 1 lần / 30 ngày / customer
- **TTL**: 7 ngày
- **idempotency_key**: `winback-{customerId}-{weekISO}`

---

## Offline Strategy (Service Worker + Workbox)

### Cache Strategy per Resource

| Resource | Strategy | TTL | Offline Accessible |
|---------|----------|-----|-------------------|
| App shell (HTML/CSS/JS) | CacheFirst | deploy version | Luôn có (SW pre-cache) |
| Product catalog | StaleWhileRevalidate | 1h | Có (show stale data khi offline) |
| Product images | CacheFirst | 7d | Có |
| Customer profile | NetworkFirst → Cache fallback | 24h | Có (fallback cached) |
| Loyalty balance | NetworkFirst → Cache fallback | 1h | Có (fallback) |
| Order history (completed) | CacheFirst | 7d | Có |
| Order tracking (in-progress) | NetworkOnly | — | KHÔNG (real-time required) |
| Checkout + Payment | NetworkOnly | — | KHÔNG |
| Push notification send | NetworkOnly | — | KHÔNG |

### IndexedDB Schema (Client-side)

```
Store: offline_cart_queue
  - Key: uuid (client-generated)
  - Value: {items, timestamp, attemptCount}
  - Purpose: cart items khi offline → sync khi online

Store: cached_products
  - Key: productId
  - Value: {product data, cachedAt}
  - Purpose: catalog offline browsing

Store: cached_orders
  - Key: orderId
  - Value: {order data, cachedAt}
  - Purpose: order history offline

Store: push_pending
  - Key: uuid
  - Value: {action, data, timestamp}
  - Purpose: actions queued khi offline (không có push nhưng user action)
```

### Sync-when-Online Flow

```
KH offline:
  1. Thêm vào giỏ → lưu IndexedDB `offline_cart_queue`
  2. Service Worker intercept request → return cached data / offline page

KH online lại:
  1. Service Worker detect `navigator.onLine = true` (BackgroundSync API)
  2. Read `offline_cart_queue` → POST `/customer/saved-carts` với source='offline_queue'
  3. Clear queue sau khi sync thành công
  4. Show toast: "Đã đồng bộ {N} mục trong giỏ hàng"
```

**BackgroundSync**: Chrome/Android hỗ trợ tốt. iOS Safari: cần workaround (poll khi tab active). Ghi chú cho C9: iOS không có BackgroundSync → sync khi user mở tab sau khi online lại.

---

## PWA Install Prompt Strategy

### Android (Chrome)

```javascript
// Capture beforeinstallprompt event
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  // Show custom banner nếu visitCount >= 3 VÀ chưa install
});

// User bấm "Cài app"
async function installPWA() {
  deferredPrompt.prompt();
  const result = await deferredPrompt.userChoice;
  if (result.outcome === 'accepted') {
    trackInstall('android');
    POST('/customer/devices/register', {platform: 'android', ...});
  }
  deferredPrompt = null;
}
```

### iOS (Safari)

Apple không hỗ trợ `beforeinstallprompt`. Workaround:
```
1. Detect iOS Safari: /iPad|iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone
2. Sau 3 lần visit → hiện banner hướng dẫn bằng tiếng Việt:
   "Thêm vào Màn hình chính: bấm nút [Chia sẻ] → chọn 'Thêm vào MH Chính'"
3. Show animation screenshot từng bước (C9 design)
4. `navigator.standalone` = true khi đã install → ẩn banner
```

### Install Rate Tracking

- Ghi vào `pwa_devices.installed_at` khi KH install
- Dashboard: install_rate = `devices với installed_at NOT NULL / total unique customers với PWA visit`
- Target: >20% KH active cài PWA trong 3 tháng đầu

---

## 5 Lớp Defense (Zero Trust)

```
┌─────────────────────────────────────────────────────────────────────┐
│ LỚP 1: JWT Customer-Specific + WebAuthn Biometric                   │
│         TTL 30d (UX mobile) + refresh 90d httpOnly cookie            │
│         Scope: 'customer-pwa' — reject nếu scope ERP/B2B           │
│         WebAuthn: verify sign_count để chống replay attack           │
│                                                                     │
│ LỚP 2: Rate Limiting per endpoint                                   │
│         Login: 5 req / 15 phút / IP                                 │
│         Push test: 1 req / 5 phút / device                          │
│         Referral create: 10 referrals / 30 ngày / customer          │
│         API chung: 300 req/phút/token (Cloudflare WAF)              │
│                                                                     │
│ LỚP 3: Zod Schema Validation                                        │
│         MỌI input validate Zod trước controller                     │
│         productId list: check is_for_sale + tenant FK               │
│         orderId: must belong to customer_id từ JWT                  │
│                                                                     │
│ LỚP 4: RLS — KH chỉ thấy data của mình                             │
│         customer_id luôn extract từ JWT, KHÔNG từ body/query        │
│         Mọi query: WHERE customer_id = :jwtCustomerId               │
│         Không expose: cost, BOM, NVL, supplier, tier % discount     │
│                                                                     │
│ LỚP 5: Push Opt-in + Frequency Cap                                  │
│         push_enabled = false → KHÔNG gửi (comply luật quảng cáo)   │
│         Win-back: tối đa 1 lần/30 ngày/KH                          │
│         idempotency_key: chặn duplicate push cùng scenario+trigger  │
└─────────────────────────────────────────────────────────────────────┘
```

### Chi tiết Lớp 1 — JWT Customer scope

```typescript
// JWT payload:
{
  sub: customer.id,          // UUID
  email: customer.email,
  tier: customer.tier,       // PA-A / PA-B / PA-C / PA-D
  scope: 'customer-pwa',     // validate trong CustomerPwaGuard
  iat: ...,
  exp: ...,                  // now + 30d
}

// Middleware CustomerPwaGuard:
if (payload.scope !== 'customer-pwa') {
  throw new UnauthorizedException('Invalid token scope');
}
req.customerId = payload.sub; // KHÔNG dùng body.customerId
```

### Chi tiết Lớp 2 — Referral anti-abuse

```typescript
// Kiểm tra trước khi tạo referral:
const todayReferrals = await countReferrals(customerId, 'last_30_days');
if (todayReferrals >= 10) {
  throw new TooManyRequestsException('Referral limit: 10 mỗi 30 ngày');
}

// Anti-fraud: same device / IP
if (referred.deviceId === referrer.deviceId) {
  await markReferralInvalid(referralId, 'SAME_DEVICE');
}
```

---

## Lý do

### Tại sao PWA thay vì React Native (như ADR-0011)?

| Tiêu chí | PWA (`app.wecha.vn`) | React Native (ADR-0011) |
|---------|---------------------|------------------------|
| Đối tượng | 14.756 KH B2C | NV chi nhánh (~50-200 người) |
| Tính năng phức tạp | Không (không cần camera POS) | Có (barcode scan, POS) |
| App Store review | Không cần | 7-14 ngày |
| Update KH | Tự động (SW) | Manual update |
| Build cost | 1 codebase | 2 (iOS + Android) |
| Hosting | 0đ (Cloudflare Pages) | App Store phí $99/năm |
| Push notification | Web Push VAPID (free) | FCM/APNs (free nhưng cần setup) |
| iOS limitation | Không có BackgroundSync | Full native |
| Offline | Workbox đủ dùng | React Native Offline |

**Kết luận**: KH B2C không cần features chỉ có native (camera POS, barcode, deep hardware). PWA = đủ 100% feature list + zero app store friction.

### Tại sao JWT TTL 30 ngày (dài hơn ERP 8h)?

- KH B2C mobile không chấp nhận login lại mỗi ngày
- Refresh token rotation 90d + revocation khi logout = security đủ
- Nếu token lộ: KH báo → revoke refresh → force re-login toàn bộ session
- ERP internal (ADR-0023 B2B): TTL 8h vì giao dịch tài chính lớn hơn → trade-off chấp nhận được

### Tại sao WebAuthn biometric thay vì SMS OTP?

- SMS OTP: cost (Twilio/SpeedSMS tính phí mỗi tin), delay, phụ thuộc mạng
- WebAuthn: miễn phí, instant, phishing-proof (bound to domain), FIDO2 standard
- 95%+ smartphone hiện đại hỗ trợ biometric (FaceID/TouchID/fingerprint)
- UX: login lần 2 = 1 chạm, không cần nhập password

### Tại sao VAPID Web Push thay vì Zalo OA?

- Zalo OA: reach chỉ những KH có Zalo (ước tính 70% VN) + phụ thuộc chính sách Zalo
- Web Push: reach mọi KH đã install PWA + opt-in push, kể cả không có Zalo
- VAPID: open standard (RFC 8292), không phụ thuộc vendor, miễn phí
- Mozilla autopush / Cloudflare: hosting VAPID push server miễn phí
- Không conflict với ADR-0021 Marketing Automation — 2 kênh bổ sung nhau

### Tại sao subdomain `app.wecha.vn` thay vì tích hợp `nguyenlieuantoan.com`?

- `nguyenlieuantoan.com` đang chạy WordPress (ADR-0006) — coupling không an toàn
- PWA manifest cần full control domain để Service Worker scope đúng
- Branding: `app.wecha.vn` rõ ràng hơn `nguyenlieuantoan.com/app`
- Cookie isolation: JWT customer scope riêng với WordPress session
- Future: khi migrate WordPress → Next.js (ADR-0006 roadmap) → merge được

---

## Alternatives đã cân nhắc

### Option A: React Native App (Native iOS + Android)

- **Pros:** Full native UX, camera POS, barcode, background location
- **Cons:**
  - Build cost 2x (iOS + Android codebase riêng hoặc RN 1 codebase nhưng phức tạp)
  - App Store review 7-14 ngày + $99/năm Apple Developer
  - 14.756 KH phải tải app → drop rate cao
  - Hotfix cần submit lại App Store
- **Lý do reject:** Cost cao, friction cao (app download), features KH B2C không cần native

### Option B: Shopify Customer Account (SaaS)

- **Pros:** Có sẵn loyalty UI, push notification, order tracking
- **Cons:**
  - Data KH ra ngoài hệ thống → vi phạm NĐ 13/2023 PDPL
  - Không tích hợp được ADR-0008 loyalty rules phức tạp (Passion Link alumni rules)
  - Monthly fee $29-299/tháng
  - Không control UI (Crystal Glass theme bắt buộc)
- **Lý do reject:** Data sovereignty + customization + cost

### Option C: Mini App Zalo OA

- **Pros:** KH VN dùng Zalo nhiều, zero install friction
- **Cons:**
  - Phụ thuộc hoàn toàn vào Zalo policy (đã thay đổi API 3 lần 2023-2025)
  - Không có IndexedDB offline đầy đủ
  - KH không có Zalo không reach được (~30%)
  - Push notification rate limit Zalo OA rất thấp (1000 broadcast/ngày free tier)
- **Lý do reject:** Vendor lock-in + feature gap + không reach toàn bộ 14.756 KH

### Option D: Tích hợp luôn vào WordPress `nguyenlieuantoan.com`

- **Pros:** Không cần subdomain mới, KH đã quen URL
- **Cons:**
  - WordPress không hỗ trợ PWA tốt (plugin WooCommerce PWA limited)
  - Service Worker scope conflict với WordPress admin
  - Không có JWT customer riêng (dùng WordPress cookie = security gap)
  - Coupling: update PWA → risk break WordPress store
- **Lý do reject:** Technical conflict + security gap + coupling

---

## Hệ quả

### Tích cực

- Self-service 24/7: 14.756 KH xem điểm + đặt hàng không cần gọi điện / Zalo nhân viên
- Reorder 1 click: giảm friction → tăng repeat purchase rate (dự kiến +15% order frequency)
- Push notification: direct channel tới KH không qua Zalo OA — personalized hơn
- Referral program: có hệ thống thay vì word-of-mouth không track được
- Offline: KH ở khu vực mạng yếu vẫn browse catalog + xem loyalty
- Cost: 0đ infrastructure (Cloudflare Pages CDN + VAPID free)
- WebAuthn: login 1 chạm lần 2+ → UX top-tier so với đối thủ SME VN

### Tiêu cực / trade-off

- Effort 5-7 tuần (Next.js PWA + NestJS module + n8n push workflow)
- iOS Safari: BackgroundSync không có → cart sync khi tab active thôi (không phải real background)
- iOS push notification: chỉ từ iOS 16.4+ (Safari Web Push) — KH iOS cũ không receive push
- VAPID key management: cần generate + secure VAPID key pair (private key phải lưu secret, không commit git)
- WebAuthn registration: phải có HTTPS (localhost không test được nếu không có cert)
- 5 bảng mới: migration 0225-0229

### Trung tính

- `app.wecha.vn` DNS: Letri cần config CNAME trỏ Cloudflare Pages
- Service Worker update: KH sẽ tự update trong background — không cần thông báo
- VAPID keys: generate 1 lần, lưu server ENV, không thay đổi (thay đổi = mọi subscription đều invalid)

---

## Open Questions (chờ review)

1. **Push notification opt-in policy**: KH có thể opt-in/out từng loại scenario (vd: opt-out win-back nhưng giữ order status)? Hay 1 nút on/off toàn bộ? → Letri quyết định
2. **Subdomain**: `app.wecha.vn` hay `app.nguyenlieuantoan.com`? Branding nào ưu tiên?
3. **Referral reward value**: 50 điểm referrer + 20 điểm referred có phù hợp? Cần Letri confirm
4. **Win-back promo code**: `WELCOME-BACK` — ai generate? Có cần tạo trong promotions table không?
5. **Birthday promo**: Dùng chung `BIRTHDAY-TRA` từ `promotions` table hay generate 1-time code per KH?
6. **iOS 16.4+ push**: Có cần fallback SMS cho KH iOS cũ không? (Thêm cost Twilio/SpeedSMS)
7. **AI recommendation**: Giai đoạn 1 dùng frequency-based đơn giản — có cần vector embedding (pgvector) ngay hay defer?

---

## Tham khảo

- ADR-0006: 5-lớp-defense pattern (WordPress 2-way sync)
- ADR-0008: Loyalty Point System — EP-1 balance, EP-4 redeem proxy
- ADR-0011: Mobile App NV CN (React Native) — bổ sung PWA cho staff
- ADR-0020: Customer Service SLA Ticketing — ticket submission
- ADR-0021: Marketing Automation — trigger birthday promo + win-back
- ADR-0023: B2B Portal NMVAT — pattern JWT scope isolation
- `feedback_ui_wecha_crystal_glass.md` — Crystal Glass theme bắt buộc mobile-first
- `feedback_dark_mode_must_be_dark.md` — test dark mode trước deploy
- `project_thu_phai_phan_loai_chiu_thue.md` — invoice phân loại thuế
- `feedback_security_nl_sx_no_leak_pos.md` — 4 lớp defense, không lộ NL SX
- MDN Web Docs: Web Push API, VAPID, Service Worker, WebAuthn
- RFC 8292 — Voluntary Application Server Identification (VAPID)
- FIDO2/WebAuthn Spec — W3C
- Workbox 7.x documentation — Google Developers
- NĐ 13/2023/NĐ-CP — Bảo vệ dữ liệu cá nhân (data sovereignty)
