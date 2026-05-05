# ADR-0025: OEM Marketplace — supply.wecha.vn (Sàn B2B Đặt Hàng 24/7 cho Đại Lý Tỉnh)

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ERP review + Letri ACK tier rules + KYC checklist + C2 Commerce + C9 UX/UI + C14 QA)
> Reviewers: Opus CEO ERP, C2 Commerce, C9 UX/UI, C14 QA, Letri

---

## Bối cảnh

**Wecha hiện bán B2B theo 2 hướng:**

1. **5 KH NMVAT tier PA-D** (nhượng quyền/đối tác chiến lược) — phục vụ qua B2B Portal `b2b.vuaantoan.com` (ADR-0023)
2. **Đại lý tỉnh** (Đà Nẵng / Cần Thơ / Hải Phòng / Quảng Ninh / Huế / ...) — **HIỆN ĐẶT HÀNG 100% QUA ZALO / ĐIỆN THOẠI**

**Vấn đề với đại lý tỉnh hiện tại:**

| Điểm đau | Tác động |
|----------|---------|
| Đặt hàng qua Zalo → sale nhập tay ERP | Sale mất 30-60 phút/đơn, lỗi nhập liệu thường xuyên |
| Giờ hành chính mới nhận đơn | Đại lý miền Bắc thường đặt hàng ngoài giờ → mất đơn |
| Giá không minh bạch theo volume | Đại lý không biết lên tier được bao nhiêu % |
| Không có auto-reorder | Phải nhớ đặt đơn hàng tháng thủ công |
| Invoice gửi tay qua email | Kế toán đại lý phải chase NMVAT |
| Không có tracking vận chuyển | Đại lý gọi hỏi status đơn hàng |
| Không có referral program | Bỏ mất kênh viral growth qua đại lý giới thiệu đại lý |

**Quy mô tiềm năng:**
- Hiện có ~50-80 đại lý tỉnh không chính thức (đặt hàng qua Zalo/sale)
- Potential mở rộng 200-500 đại lý tỉnh trong 2-3 năm
- Target revenue: +3-5 tỷ/năm khi marketplace fully operational
- Giảm 50-70% chi phí sale (từ ~5 sale → maintain 1-2 sale + system)

**Phân biệt với ADR-0023 B2B Portal:**

| Tiêu chí | B2B Portal (ADR-0023) | Marketplace (ADR-0025) |
|----------|----------------------|----------------------|
| Đối tượng | 5 KH NMVAT cố định (whitelist cứng) | Đại lý tỉnh mới + scale ngàn KH |
| Signup | Account manager tạo thủ công | Self-service + KYC tự động |
| Tier | PA-D fixed (nhượng quyền) | 4 tier động theo volume 3 tháng |
| Payment | Net 30/60 credit | Online (VNPay/MoMo) + bank transfer |
| Domain | `b2b.vuaantoan.com` | `supply.wecha.vn` |
| Catalog | Whitelist per KH | Public catalog có rate limit + captcha |
| Scale | 5 KH | Ngàn KH |
| Vận chuyển | NMVAT arrange | Self-book GHN/GHTK/J&T/Viettel Post |
| Pháp nhân invoice | Vua An Toàn | Vua An Toàn |

**Tại sao quyết định ngay (Wave 5 — 5/2026):**

- ADR-0022 AR/AP Aging đã có framework invoice + payment tracking
- ADR-0023 B2B Portal đã validate pattern multi-tenant + 5 lớp defense
- Stack Next.js 14.2 + NestJS + Drizzle + Postgres đã mature — marketplace là scale-out tự nhiên
- C5 ecosystem vision #5 "Marketplace B2B" = strategic priority được Letri chốt

**Constraint bắt buộc:**

- Memory `project_nmvat_only_5_b2b_customers`: 5 KH PA-D KHÔNG qua marketplace (họ dùng portal riêng)
- Memory `project_thu_phai_phan_loai_chiu_thue`: invoice phân loại chịu thuế đúng
- Memory `feedback_security_nl_sx_no_leak_pos`: NL sản xuất KHÔNG lộ qua marketplace
- Memory `feedback_ui_wecha_crystal_glass`: Brand UI Crystal Glass (matcha green #4CAF50)
- Memory `feedback_dark_mode_must_be_dark`: Dark mode phải đúng (icon 🌙 = tối thật)
- Hóa đơn điện tử xuất từ pháp nhân **Vua An Toàn** (không phải Wecha brand)
- Thanh toán vào TK **Vua An Toàn** (TK CN theo địa lý đại lý nếu có quy tắc bank per location)
- KHÔNG để pricing competitor scrape (rate limit aggressive + CAPTCHA)
- Subdomain riêng `supply.wecha.vn` (DNS Cloudflare — separate cookie domain)

---

## Quyết định

**Xây dựng OEM B2B Marketplace tại subdomain `supply.wecha.vn`** với:

1. **10 bảng schema** quản lý toàn bộ chu trình: signup → KYC → catalog → cart → order → payment → invoice → ship → referral
2. **14 endpoint REST** authenticated bằng JWT marketplace-specific (TTL 8h) + 2FA optional (bắt buộc cho credit term dealer)
3. **5 lớp defense** (đồng bộ pattern ADR-0023)
4. **Auto tier upgrade** cron monthly — tự động tính volume 3 tháng, thăng/giáng tier
5. **Self-service KYC** upload document → sales team duyệt 24-48h
6. **Referral program** hoa hồng đại lý giới thiệu đại lý
7. **Vận chuyển tích hợp** GHN/GHTK/J&T/Viettel Post
8. **Hóa đơn điện tử** tự động sinh + push MISA + email KH
9. **Multi-currency ready** (VND now, USD/KHR/LAK for Wave 5+ Cam/Lào)

---

## Schema Design — 10 Bảng

### Migration range: 0202-0211

> **Lưu ý:** Trước khi chạy migration phải check số cuối đang dùng trên main. Range 0202-0211 reserve cho ADR-0025. Coordinate với Opus CEO nếu có conflict.

---

### Bảng 1: `marketplace_dealers`

```sql
CREATE TABLE marketplace_dealers (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Thông tin cơ bản
  business_name         VARCHAR(255) NOT NULL,        -- Tên công ty / cửa hàng
  tax_code              VARCHAR(20),                  -- MST (NULL nếu cá nhân kinh doanh)
  owner_name            VARCHAR(255) NOT NULL,
  phone                 VARCHAR(20) NOT NULL,
  email                 VARCHAR(255) NOT NULL UNIQUE,
  province              VARCHAR(100) NOT NULL,        -- Tỉnh/thành phố
  district              VARCHAR(100),
  address               TEXT,
  -- Tier & Pricing
  tier_current          VARCHAR(5) NOT NULL DEFAULT 'PA-A'
                          CHECK (tier_current IN ('PA-A', 'PA-B', 'PA-C', 'PA-D')),
  tier_eligible         VARCHAR(5)                    -- tier tính được nhưng chưa upgrade
                          CHECK (tier_eligible IN ('PA-A', 'PA-B', 'PA-C', 'PA-D')),
  tier_updated_at       TIMESTAMPTZ,
  tier_grace_until      TIMESTAMPTZ,                  -- downgrade grace period
  -- KYC
  kyc_status            VARCHAR(20) NOT NULL DEFAULT 'pending'
                          CHECK (kyc_status IN ('pending', 'submitted', 'approved', 'rejected')),
  kyc_reviewed_at       TIMESTAMPTZ,
  kyc_reviewed_by       UUID,                         -- ERP users.id (sales team)
  kyc_reject_reason     TEXT,
  is_active             BOOLEAN NOT NULL DEFAULT false, -- chỉ TRUE sau KYC approved
  -- Tracking
  signup_date           DATE NOT NULL DEFAULT CURRENT_DATE,
  first_order_at        TIMESTAMPTZ,
  last_order_at         TIMESTAMPTZ,
  referred_by_dealer_id UUID REFERENCES marketplace_dealers(id), -- referral chain
  -- Pháp nhân / tài chính
  vat_type              VARCHAR(10) DEFAULT 'standard' -- 'standard' / 'composite' / 'none'
                          CHECK (vat_type IN ('standard', 'composite', 'none')),
  currency              VARCHAR(3) NOT NULL DEFAULT 'VND', -- wave 5+: USD/KHR/LAK
  -- Audit
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dealers_email ON marketplace_dealers(email);
CREATE INDEX idx_dealers_kyc_status ON marketplace_dealers(kyc_status);
CREATE INDEX idx_dealers_tier ON marketplace_dealers(tier_current);
CREATE INDEX idx_dealers_province ON marketplace_dealers(province);
CREATE INDEX idx_dealers_referred_by ON marketplace_dealers(referred_by_dealer_id);
```

**Pricing tier rules:**

| Tier | Volume/tháng | Discount | Ghi chú |
|------|-------------|---------|--------|
| PA-A | < 20M VND | 0% (list price) | Default mọi dealer mới |
| PA-B | 20M – 50M | -5% | Auto upgrade sau 3 tháng đủ điều kiện |
| PA-C | 50M+ | -10% | |
| PA-D | Nhượng quyền / 3+ quán | -12-15% | Manual assign bởi Letri / Opus CEO |

> **Security note:** % discount KHÔNG expose qua API — chỉ expose giá cuối. Logic tính giá theo tier là internal server-side.

---

### Bảng 2: `marketplace_dealer_users`

```sql
CREATE TABLE marketplace_dealer_users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id       UUID NOT NULL REFERENCES marketplace_dealers(id) ON DELETE CASCADE,
  email           VARCHAR(255) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,              -- bcrypt cost 12
  full_name       VARCHAR(255) NOT NULL,
  phone           VARCHAR(20),
  role            VARCHAR(10) NOT NULL DEFAULT 'buyer'
                    CHECK (role IN ('admin', 'buyer')),
  is_active       BOOLEAN NOT NULL DEFAULT true,
  -- 2FA (bắt buộc cho dealer có credit_term)
  totp_secret     VARCHAR(255),                       -- AES-256 encrypted
  totp_enabled    BOOLEAN NOT NULL DEFAULT false,
  -- Login security
  last_login_at   TIMESTAMPTZ,
  last_login_ip   VARCHAR(45),
  failed_login_attempts INT NOT NULL DEFAULT 0,
  locked_until    TIMESTAMPTZ,
  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by      UUID                                -- dealer_users.id (admin tạo buyer)
);

CREATE INDEX idx_dealer_users_dealer ON marketplace_dealer_users(dealer_id);
CREATE INDEX idx_dealer_users_email ON marketplace_dealer_users(email);
CREATE INDEX idx_dealer_users_locked ON marketplace_dealer_users(locked_until)
  WHERE locked_until IS NOT NULL;
```

---

### Bảng 3: `marketplace_kyc_documents`

```sql
CREATE TABLE marketplace_kyc_documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id       UUID NOT NULL REFERENCES marketplace_dealers(id) ON DELETE CASCADE,
  doc_type        VARCHAR(30) NOT NULL
                    CHECK (doc_type IN (
                      'cccd_front',     -- CCCD mặt trước
                      'cccd_back',      -- CCCD mặt sau
                      'gpkd',           -- Giấy phép kinh doanh / ĐKKD
                      'hop_dong_nguyen_tac', -- Hợp đồng nguyên tắc đã ký
                      'other'
                    )),
  file_url        TEXT NOT NULL,       -- Cloudflare R2 URL (signed, TTL khi view)
  file_name       VARCHAR(255) NOT NULL,
  file_size_bytes INT,
  mime_type       VARCHAR(100),
  -- Encrypt metadata (Cloudflare R2 SSE-C hoặc server-side AES-256)
  is_encrypted    BOOLEAN NOT NULL DEFAULT true,
  uploaded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  uploaded_by     UUID NOT NULL REFERENCES marketplace_dealer_users(id),
  -- Review
  reviewed_at     TIMESTAMPTZ,
  reviewed_by     UUID,               -- ERP users.id
  review_note     TEXT
);

CREATE INDEX idx_kyc_docs_dealer ON marketplace_kyc_documents(dealer_id);
CREATE INDEX idx_kyc_docs_type ON marketplace_kyc_documents(dealer_id, doc_type);
```

**KYC document checklist:**

- Cá nhân kinh doanh: CCCD mặt trước + mặt sau
- Doanh nghiệp: GPKD / ĐKKD + CCCD người đại diện
- Hợp đồng nguyên tắc: ký tay + scan (hoặc ký số) — điều khoản thanh toán + return policy
- Lưu encrypted tại Cloudflare R2 (không public URL, chỉ signed URL TTL 15 phút khi review)

---

### Bảng 4: `marketplace_catalogs`

```sql
CREATE TABLE marketplace_catalogs (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id              UUID NOT NULL REFERENCES products(id),
  is_public               BOOLEAN NOT NULL DEFAULT true,  -- hiện public cho marketplace
  is_featured             BOOLEAN NOT NULL DEFAULT false, -- featured trên trang chủ supply.wecha.vn
  sort_order              INT NOT NULL DEFAULT 0,
  -- Tier price overrides (VND cents, integer tránh float)
  -- NULL = dùng tier discount % trên list price
  price_pa_a_override     BIGINT,
  price_pa_b_override     BIGINT,
  price_pa_c_override     BIGINT,
  price_pa_d_override     BIGINT,
  -- MOQ (Minimum Order Quantity)
  moq                     INT NOT NULL DEFAULT 1,
  moq_unit                VARCHAR(30),   -- 'kg' / 'thùng' / 'hộp' / 'gói'
  max_qty_per_order       INT,           -- NULL = không giới hạn
  -- Metadata catalog
  marketplace_name        VARCHAR(500),  -- tên SP hiển thị trên marketplace (có thể khác ERP)
  marketplace_description TEXT,
  marketplace_images      JSONB,         -- [{url, alt, is_primary}]
  -- NVL flag: KHÔNG ĐƯỢC hiện NVL sản xuất (memory feedback_security_nl_sx_no_leak_pos)
  -- Enforce: product phải có is_for_sale = TRUE (check tại application layer)
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by              UUID,          -- ERP users.id

  UNIQUE (product_id)                    -- 1 product 1 catalog entry
);

CREATE INDEX idx_catalog_product ON marketplace_catalogs(product_id);
CREATE INDEX idx_catalog_public ON marketplace_catalogs(is_public) WHERE is_public = true;
CREATE INDEX idx_catalog_featured ON marketplace_catalogs(is_featured, sort_order)
  WHERE is_featured = true;
```

---

### Bảng 5: `marketplace_carts`

```sql
CREATE TABLE marketplace_carts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id       UUID NOT NULL REFERENCES marketplace_dealers(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES marketplace_dealer_users(id),
  items           JSONB NOT NULL DEFAULT '[]',
  -- items format:
  -- [{
  --   "product_id": "uuid",
  --   "catalog_id": "uuid",
  --   "qty": 100,
  --   "unit": "kg",
  --   "unit_price": 85000,  -- VND cents, snapshot tại thời điểm add to cart
  --   "tier_applied": "PA-B",
  --   "subtotal": 8500000
  -- }]
  notes           TEXT,
  expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- 1 active cart per dealer (soft: nhiều cart nhưng chỉ 1 active)
  CONSTRAINT one_active_cart UNIQUE (dealer_id)
);

CREATE INDEX idx_carts_dealer ON marketplace_carts(dealer_id);
CREATE INDEX idx_carts_user ON marketplace_carts(user_id);
CREATE INDEX idx_carts_expires ON marketplace_carts(expires_at);
```

---

### Bảng 6: `marketplace_orders`

```sql
CREATE TABLE marketplace_orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no            VARCHAR(30) NOT NULL UNIQUE, -- MP-2026-000001
  dealer_id           UUID NOT NULL REFERENCES marketplace_dealers(id),
  user_id             UUID NOT NULL REFERENCES marketplace_dealer_users(id),
  -- Link sang commerce/orders main (sau khi ERP pick up)
  erp_order_id        UUID,                         -- orders.id trong ERP chính
  -- Snapshot items (immutable sau confirm)
  items               JSONB NOT NULL,
  -- items format: [{product_id, product_name, sku, qty, unit, unit_price, subtotal, tier_applied}]
  tier_at_order       VARCHAR(5) NOT NULL,           -- tier snapshot lúc đặt
  subtotal            BIGINT NOT NULL,               -- VND cents
  discount_amount     BIGINT NOT NULL DEFAULT 0,
  shipping_fee        BIGINT NOT NULL DEFAULT 0,
  vat_amount          BIGINT NOT NULL DEFAULT 0,
  total_amount        BIGINT NOT NULL,
  -- Status
  status              VARCHAR(30) NOT NULL DEFAULT 'pending_payment'
                        CHECK (status IN (
                          'pending_payment',    -- chờ thanh toán
                          'paid',               -- đã thanh toán
                          'confirmed',          -- ERP confirm + bắt đầu xử lý
                          'processing',         -- đang chuẩn bị hàng
                          'shipped',            -- đã bàn giao vận chuyển
                          'delivered',          -- giao thành công
                          'cancelled',          -- huỷ
                          'refund_requested',   -- yêu cầu hoàn trả
                          'refunded'            -- đã hoàn tiền
                        )),
  -- Thanh toán
  payment_method      VARCHAR(30)                   -- 'vnpay' / 'momo' / 'vietqr' / 'bank_transfer' / 'credit_term'
                        CHECK (payment_method IN ('vnpay', 'momo', 'vietqr', 'bank_transfer', 'credit_term')),
  payment_status      VARCHAR(20) DEFAULT 'unpaid'
                        CHECK (payment_status IN ('unpaid', 'paid', 'partial', 'refunded')),
  payment_ref         VARCHAR(255),                 -- gateway transaction ID
  paid_at             TIMESTAMPTZ,
  -- Vận chuyển
  shipping_provider   VARCHAR(20)                   -- 'ghn' / 'ghtk' / 'jt' / 'viettel_post' / 'self'
                        CHECK (shipping_provider IN ('ghn', 'ghtk', 'jt', 'viettel_post', 'self')),
  shipping_tracking   VARCHAR(255),                 -- tracking code
  shipping_booked_at  TIMESTAMPTZ,
  delivered_at        TIMESTAMPTZ,
  -- Địa chỉ giao (snapshot lúc đặt — không thay đổi sau confirm)
  delivery_address    JSONB NOT NULL,
  -- {name, phone, address, district, province}
  -- ERP Invoice
  einvoice_no         VARCHAR(100),                 -- số HĐ điện tử sau khi phát hành
  einvoice_issued_at  TIMESTAMPTZ,
  einvoice_url        TEXT,                         -- PDF link
  -- Recurring link
  recurring_order_id  UUID REFERENCES marketplace_recurring_orders(id),
  -- Referral link (nếu đơn từ dealer được giới thiệu)
  referral_id         UUID REFERENCES marketplace_referrals(id),
  -- Notes & metadata
  po_number           VARCHAR(100),                 -- PO number của đại lý (optional)
  notes               TEXT,
  -- Audit
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  cancelled_at        TIMESTAMPTZ,
  cancel_reason       TEXT
);

CREATE INDEX idx_mp_orders_dealer ON marketplace_orders(dealer_id);
CREATE INDEX idx_mp_orders_status ON marketplace_orders(status);
CREATE INDEX idx_mp_orders_payment_status ON marketplace_orders(payment_status);
CREATE INDEX idx_mp_orders_created ON marketplace_orders(created_at DESC);
CREATE INDEX idx_mp_orders_erp ON marketplace_orders(erp_order_id) WHERE erp_order_id IS NOT NULL;
```

---

### Bảng 7: `marketplace_recurring_orders`

```sql
CREATE TABLE marketplace_recurring_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id       UUID NOT NULL REFERENCES marketplace_dealers(id) ON DELETE CASCADE,
  created_by      UUID NOT NULL REFERENCES marketplace_dealer_users(id),
  name            VARCHAR(255) NOT NULL,  -- vd: "Đặt hàng trà tháng"
  items           JSONB NOT NULL,
  -- items: [{product_id, qty, unit}]
  frequency       VARCHAR(20) NOT NULL
                    CHECK (frequency IN ('weekly', 'biweekly', 'monthly', 'quarterly')),
  next_run_at     TIMESTAMPTZ NOT NULL,
  status          VARCHAR(20) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'paused', 'cancelled')),
  payment_method  VARCHAR(30) NOT NULL DEFAULT 'bank_transfer'
                    CHECK (payment_method IN ('vnpay', 'momo', 'vietqr', 'bank_transfer', 'credit_term')),
  -- Tracking
  total_runs      INT NOT NULL DEFAULT 0,
  last_run_at     TIMESTAMPTZ,
  last_order_id   UUID REFERENCES marketplace_orders(id),
  -- Pause info
  paused_at       TIMESTAMPTZ,
  paused_reason   TEXT,
  pause_type      VARCHAR(20)             -- 'manual' / 'credit_fail' / 'inventory_fail'
                    CHECK (pause_type IN ('manual', 'credit_fail', 'inventory_fail')),
  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_recurring_dealer ON marketplace_recurring_orders(dealer_id);
CREATE INDEX idx_recurring_next_run ON marketplace_recurring_orders(next_run_at)
  WHERE status = 'active';
```

---

### Bảng 8: `marketplace_credit_terms`

```sql
CREATE TABLE marketplace_credit_terms (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id             UUID NOT NULL UNIQUE REFERENCES marketplace_dealers(id),
  -- Credit configuration
  credit_limit          BIGINT NOT NULL,             -- VND cents
  payment_terms_days    INT NOT NULL DEFAULT 15      -- 7 / 15 / 30 / 45 / 60
                          CHECK (payment_terms_days IN (7, 15, 30, 45, 60)),
  current_outstanding   BIGINT NOT NULL DEFAULT 0,   -- recompute từ invoices, không trust stale
  alert_threshold_pct   INT NOT NULL DEFAULT 80,     -- alert khi outstanding >= 80% limit
  -- Status
  is_active             BOOLEAN NOT NULL DEFAULT true,
  suspended_at          TIMESTAMPTZ,
  suspend_reason        TEXT,
  -- 2FA requirement: credit_term dealer BẮT BUỘC 2FA
  requires_2fa          BOOLEAN NOT NULL DEFAULT true,
  -- Approved by
  approved_by           UUID NOT NULL,               -- ERP users.id (Letri hoặc Manager)
  approved_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes                 TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by            UUID                         -- ERP users.id
);

CREATE INDEX idx_credit_terms_dealer ON marketplace_credit_terms(dealer_id);
CREATE INDEX idx_credit_terms_active ON marketplace_credit_terms(is_active)
  WHERE is_active = true;
```

---

### Bảng 9: `marketplace_dealer_scorecards`

```sql
CREATE TABLE marketplace_dealer_scorecards (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id             UUID NOT NULL REFERENCES marketplace_dealers(id) ON DELETE CASCADE,
  period_year           INT NOT NULL,     -- 2026
  period_month          INT NOT NULL,     -- 1-12
  -- Volume metrics
  order_count           INT NOT NULL DEFAULT 0,
  gross_revenue         BIGINT NOT NULL DEFAULT 0,    -- VND cents
  net_revenue           BIGINT NOT NULL DEFAULT 0,    -- sau returns
  avg_order_value       BIGINT NOT NULL DEFAULT 0,
  -- Behavioral metrics
  on_time_payment_rate  NUMERIC(5,2) DEFAULT 100,    -- % đơn thanh toán đúng hạn
  return_rate           NUMERIC(5,2) DEFAULT 0,      -- % đơn có return
  cancel_rate           NUMERIC(5,2) DEFAULT 0,      -- % đơn bị cancel
  -- Tier tracking (cho monthly auto upgrade)
  tier_at_period_end    VARCHAR(5)
                          CHECK (tier_at_period_end IN ('PA-A', 'PA-B', 'PA-C', 'PA-D')),
  rolling_3m_revenue    BIGINT,           -- tổng 3 tháng (tính lại mỗi tháng)
  -- Rating
  dealer_rating         NUMERIC(3,2),    -- 1.00 - 5.00 (từ Wecha đánh giá đại lý)
  -- Computed at
  computed_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (dealer_id, period_year, period_month)
);

CREATE INDEX idx_scorecards_dealer ON marketplace_dealer_scorecards(dealer_id);
CREATE INDEX idx_scorecards_period ON marketplace_dealer_scorecards(period_year, period_month);
CREATE INDEX idx_scorecards_3m_revenue ON marketplace_dealer_scorecards(rolling_3m_revenue DESC);
```

---

### Bảng 10: `marketplace_referrals`

```sql
CREATE TABLE marketplace_referrals (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_dealer_id    UUID NOT NULL REFERENCES marketplace_dealers(id),
  referee_dealer_id     UUID REFERENCES marketplace_dealers(id), -- NULL nếu chưa signup
  referee_email         VARCHAR(255) NOT NULL,
  referee_name          VARCHAR(255),
  referral_code         VARCHAR(20) NOT NULL UNIQUE, -- MP-REF-XXXXX
  -- Status
  status                VARCHAR(20) NOT NULL DEFAULT 'pending'
                          CHECK (status IN (
                            'pending',        -- gửi link, chưa signup
                            'signed_up',      -- referee đã signup nhưng chưa KYC
                            'kyc_approved',   -- referee KYC xong
                            'first_order',    -- referee đặt đơn đầu tiên (trigger commission)
                            'expired'         -- hết hạn 90 ngày
                          )),
  -- Commission
  commission_pct        NUMERIC(5,2) NOT NULL DEFAULT 1.5,  -- % hoa hồng trên đơn referee
  commission_earned     BIGINT NOT NULL DEFAULT 0,          -- VND cents tổng đã earn
  commission_paid       BIGINT NOT NULL DEFAULT 0,          -- đã thanh toán
  commission_pending    BIGINT NOT NULL DEFAULT 0,          -- chờ thanh toán
  -- Timeline
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  signed_up_at          TIMESTAMPTZ,
  kyc_approved_at       TIMESTAMPTZ,
  first_order_at        TIMESTAMPTZ,
  expires_at            TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '90 days'),
  -- Tracking
  click_count           INT NOT NULL DEFAULT 0,
  last_clicked_at       TIMESTAMPTZ
);

CREATE INDEX idx_referrals_referrer ON marketplace_referrals(referrer_dealer_id);
CREATE INDEX idx_referrals_referee ON marketplace_referrals(referee_dealer_id);
CREATE INDEX idx_referrals_code ON marketplace_referrals(referral_code);
CREATE INDEX idx_referrals_status ON marketplace_referrals(status);
CREATE INDEX idx_referrals_expires ON marketplace_referrals(expires_at) WHERE status = 'pending';
```

---

## 14 Endpoint REST

### Namespace: `/marketplace` (supply.wecha.vn backend API)

---

### Auth & Signup

**POST `/marketplace/auth/signup`**
- Auth: Public
- Input:
  ```json
  {
    "business_name": "Đại Lý Trà Hương",
    "owner_name": "Nguyễn Văn A",
    "email": "nva@dailytra.vn",
    "phone": "0901234567",
    "province": "Đà Nẵng",
    "address": "123 Nguyễn Văn Linh",
    "tax_code": "0123456789",
    "referral_code": "MP-REF-ABCDE"  // optional
  }
  ```
- Flow: Validate → tạo `marketplace_dealers` (kyc_status=pending, is_active=false) + tạo user admin → gửi email xác nhận + SMS OTP → ghi referral nếu có `referral_code`
- Rate limit: 3 req/hour/IP (chống bot signup)
- CAPTCHA: Cloudflare Turnstile bắt buộc
- Output: `{dealer_id, message: "Đã gửi email xác nhận. Vui lòng upload giấy tờ để kích hoạt."}`

**POST `/marketplace/auth/kyc-submit`**
- Auth: JWT marketplace (dealer chưa active = KYC token riêng TTL 7 ngày)
- Input: `multipart/form-data` — files (CCCD/GPKD/hop_dong_nguyen_tac) + `doc_type`
- Validate: file size ≤ 10MB, MIME whitelist (pdf/jpg/png), max 5 file/lần
- Flow: Upload encrypted → Cloudflare R2 → lưu `marketplace_kyc_documents` → update dealer.kyc_status = 'submitted' → notify sales team (n8n Zalo + email)
- Output: `{documents_uploaded: 3, kyc_status: "submitted", message: "Đang chờ xét duyệt 24-48h"}`

**POST `/admin/marketplace/dealers/:id/approve-kyc`**
- Auth: JWT ERP (`role: sales_manager | nmvat_admin`) — KHÔNG phải marketplace JWT
- Input: `{approved: true | false, notes?: "..."}`
- Flow nếu approved:
  - dealer.kyc_status = 'approved', dealer.is_active = true
  - Tạo user admin portal đầy đủ (enable login marketplace)
  - Gửi email chào mừng + link đặt hàng + hướng dẫn
  - Nếu có referral → update referral.status = 'kyc_approved'
  - Nếu `referral_code` → credit commission pending cho referrer
- Flow nếu rejected: dealer.kyc_status = 'rejected', lưu reject_reason, gửi email giải thích + yêu cầu bổ sung
- Log: `KYC_APPROVE` / `KYC_REJECT`

**POST `/marketplace/auth/login`**
- Auth: Public
- Input: `{email, password}` + Turnstile token
- Rate limit: 5 attempts/15min/IP
- Flow: validate → nếu dealer có credit_term (requires_2fa=true) → enforce 2FA → trả `{requiresTOTP: true, session_token: "<TTL 5 phút>"}`
- Sau 2FA pass → JWT access_token (TTL 8h) + refresh_token (httpOnly cookie domain=supply.wecha.vn)
- Log: `LOGIN_SUCCESS` / `LOGIN_FAIL`

---

### Catalog

**GET `/marketplace/catalog`**
- Auth: Public (catalog xem được, không cần login) HOẶC JWT marketplace (để thấy giá theo tier)
- Logic:
  - Chưa login → hiện SP public, giá = PA-A (list price)
  - Đã login → hiện giá theo `dealer.tier_current`
  - KHÔNG expose: cost/BOM/NVL/supplier/tier_%
  - KHÔNG expose SP có `products.is_for_sale = false`
  - KHÔNG expose NVL sản xuất (product_type filter)
- Filter: `?search=trà&category=syrup&province=...&page=1&limit=20&sort=popular`
- Rate limit (chống scrape): 30 req/min không login, 200 req/min có login
- CAPTCHA trigger: nếu > 100 req/min không login từ 1 IP → Turnstile challenge
- Output: paginated catalog, giá theo tier (không reveal discount %)

---

### Cart & Checkout

**POST `/marketplace/cart/items`**
- Auth: JWT marketplace (admin hoặc buyer)
- Input: `{product_id, qty, notes?}`
- Validate: product có trong catalog public + is_for_sale + còn hàng
- Snapshot giá tier tại thời điểm add
- Output: `{cart_id, items, subtotal}`

**POST `/marketplace/orders/checkout`**
- Auth: JWT marketplace (admin hoặc buyer)
- Input:
  ```json
  {
    "delivery_address": {...},
    "payment_method": "vnpay | momo | vietqr | bank_transfer | credit_term",
    "shipping_provider": "ghn | ghtk | jt | viettel_post",
    "po_number": "PO-2026-001",
    "notes": "..."
  }
  ```
- Pre-checks (theo thứ tự):
  1. Cart không rỗng + items still available
  2. Dealer is_active + kyc_status = 'approved'
  3. Credit check nếu `payment_method = 'credit_term'`: `outstanding + total <= credit_limit`
  4. Inventory check per item: `available_qty >= qty` (NMVAT warehouse)
  5. MOQ check: qty >= moq per item
- Flow pass:
  - Tạo `marketplace_orders` (order_no = MP-YYYY-XXXXXX, atomic)
  - Xoá cart
  - Nếu `payment_method = vnpay/momo` → redirect gateway URL
  - Nếu `payment_method = vietqr` → generate VietQR với bank info Vua An Toàn
  - Nếu `payment_method = bank_transfer / credit_term` → hiện thông tin chuyển khoản + gửi email
  - Notify ERP (n8n webhook) → ERP team nhận đơn xử lý
  - Nếu referral link → credit commission pending
- Output: `{order_id, order_no, total_amount, payment_url?, qr_code?, status}`
- Log: `ORDER_CREATE`

---

### Payments

**POST `/marketplace/orders/:id/payment`**
- Auth: JWT marketplace (admin only)
- Input: `{payment_method, ...}`
- Flow per method:
  - **VNPay/MoMo**: call gateway API → redirect URL
  - **VietQR**: generate QR với bank account Vua An Toàn + amount + order_no reference
  - **Bank transfer**: return thông tin TK (không hardcode trong response — đọc từ config env theo địa lý dealer)
  - **Credit term**: update order.status = 'confirmed' trực tiếp (đã có credit approval trước)
- Webhook callback (từ gateway → n8n → ERP): update order payment_status + confirm + trigger ship
- Log: `PAYMENT_INITIATE` / `PAYMENT_CONFIRM`

---

### Recurring Orders

**POST `/marketplace/recurring-orders`**
- Auth: JWT marketplace (admin only)
- Input: `{name, items, frequency, start_date, payment_method}`
- Validate: items phải trong catalog + còn hàng + dealer active
- Output: `{id, name, frequency, next_run_at}`
- Log: `RECURRING_SETUP`

---

### History & Invoices

**GET `/marketplace/orders/history`**
- Auth: JWT marketplace (all roles)
- Params: `?from=2026-01-01&to=2026-03-31&status=delivered&page=1&limit=20`
- RLS: chỉ đơn của `dealer_id` trong JWT

**GET `/marketplace/invoices`**
- Auth: JWT marketplace (all roles)
- Params: `?status=unpaid&page=1&limit=20`
- Output: invoices của dealer đó + flag chiu_thue per line item (rule `project_thu_phai_phan_loai_chiu_thue`)
- Invoice PDF: pre-signed URL, TTL 15 phút

---

### Referrals

**POST `/marketplace/referrals`**
- Auth: JWT marketplace (admin only)
- Input: `{referee_email, referee_name?}`
- Generate `referral_code` = MP-REF-XXXXX (unique)
- Gửi email mời + link signup (embed referral_code)
- Log: `REFERRAL_SEND`

---

### Dashboard

**GET `/marketplace/dashboard`**
- Auth: JWT marketplace (admin only)
- Output:
  ```json
  {
    "tier_current": "PA-B",
    "rolling_3m_revenue": 125000000,
    "next_tier": "PA-C",
    "needed_for_upgrade": 25000000,
    "orders_this_month": 5,
    "pending_invoices": 2,
    "credit_available": 50000000,
    "referrals_active": 3,
    "commission_pending": 750000
  }
  ```
- Tier progress bar: rolling_3m_revenue / tier_threshold (chỉ hiện amount cần thêm, KHÔNG reveal %)
- Log: `DASHBOARD_VIEW`

---

### Admin: Tier Management

**POST `/admin/marketplace/dealers/:id/upgrade-tier`**
- Auth: JWT ERP (`role: sales_manager | nmvat_admin`)
- Input: `{new_tier, reason, is_manual: true}`
- Update dealer.tier_current + tier_updated_at
- Gửi email chúc mừng + giá mới (tier pricing apply immediately)
- Log: `TIER_UPGRADE_MANUAL`

---

## Auto Tier Upgrade Workflow (Cron Monthly)

```
CRON: 1st của mỗi tháng, 01:00 VN (UTC 18:00 ngày hôm trước)

STEP 1: Tính revenue 3 tháng gần (rolling window)
  SELECT
    dealer_id,
    SUM(net_revenue) AS rolling_3m_revenue
  FROM marketplace_dealer_scorecards
  WHERE
    (period_year * 12 + period_month) >= (EXTRACT(YEAR FROM NOW()) * 12 + EXTRACT(MONTH FROM NOW()) - 3)
    AND (period_year * 12 + period_month) < (EXTRACT(YEAR FROM NOW()) * 12 + EXTRACT(MONTH FROM NOW()))
  GROUP BY dealer_id;

STEP 2: Determine eligible tier per dealer
  IF rolling_3m_revenue / 3 >= 50M:
    eligible = 'PA-C'  (avg/tháng >= 50M)
  ELSE IF rolling_3m_revenue / 3 >= 20M:
    eligible = 'PA-B'  (avg/tháng >= 20M)
  ELSE:
    eligible = 'PA-A'
  -- PA-D: manual only, không auto

STEP 3: Upgrade action
  IF eligible > tier_current (upgrade):
    UPDATE tier_current = eligible
    UPDATE tier_updated_at = NOW()
    UPDATE tier_grace_until = NULL
    LOG: TIER_UPGRADE_AUTO
    EMAIL: "Chúc mừng! Bạn đã lên tier [X] — Giá mới áp dụng ngay hôm nay"

STEP 4: Downgrade action (với grace period)
  IF eligible < tier_current (downgrade):
    IF tier_grace_until IS NULL:
      -- Lần đầu bị cảnh báo: set grace 1 tháng
      UPDATE tier_grace_until = NOW() + INTERVAL '1 month'
      LOG: TIER_DOWNGRADE_WARNING
      EMAIL: "Lưu ý: Volume 3 tháng gần đây giảm. Tăng đơn hàng trong tháng tới để giữ tier [X]"
      EMAIL: "Gợi ý tăng volume: [top 5 SP bán chạy theo tier]"
    ELSE IF tier_grace_until <= NOW():
      -- Đã hết grace period → downgrade thật
      UPDATE tier_current = eligible
      UPDATE tier_grace_until = NULL
      UPDATE tier_updated_at = NOW()
      LOG: TIER_DOWNGRADE_FINAL
      EMAIL: "Tier của bạn đã điều chỉnh về [X]. Tăng volume để nâng tier trở lại."

STEP 5: Tạo scorecard tháng mới
  INSERT INTO marketplace_dealer_scorecards (period mới, order_count=0, ...)

STEP 6: Summary report
  Gửi email cho Letri + Sales Manager:
  - X dealer lên tier
  - Y dealer downgrade (grace)
  - Z dealer downgrade (final)
  - Top 10 dealer theo revenue tháng vừa qua
```

---

## KYC & Compliance

### Document checklist

| Loại dealer | Tài liệu bắt buộc |
|------------|-----------------|
| Cá nhân kinh doanh | CCCD mặt trước + mặt sau |
| Hộ kinh doanh | CCCD chủ hộ + Giấy ĐKKD hộ kinh doanh |
| Doanh nghiệp (TNHH/CP/DNTW) | CCCD người đại diện + Giấy CN ĐKKD doanh nghiệp |
| Tất cả loại | Hợp đồng nguyên tắc ký tay / ký số |

### Quy trình KYC

```
Dealer upload → R2 encrypted storage
     ↓
Notify sales team (n8n → Zalo + email)
     ↓
Sales review trong 24-48h giờ hành chính
  ├── APPROVE:
  │     - dealer is_active = true
  │     - Gửi email chào mừng + link supply.wecha.vn
  │     - Nếu credit term request → chuyển Letri/Manager duyệt riêng
  │
  └── REJECT:
        - Gửi email giải thích + checklist bổ sung
        - Dealer được upload lại (không cần signup mới)
```

### Document security

- Upload: presigned PUT URL (TTL 15 phút, chỉ 1 lần dùng)
- Store: Cloudflare R2, SSE enabled
- View: presigned GET URL (TTL 15 phút, chỉ generate khi sales/admin request)
- Access log: mọi download document ghi `KYC_DOC_VIEW` vào audit log
- Retention: document lưu 10 năm (Luật Kế toán VN 88/2015/QH13)

---

## 5 Lớp Defense (Zero Trust)

```
┌──────────────────────────────────────────────────────────────────┐
│ LỚP 1: JWT Marketplace-Specific + 2FA conditional                │
│         TTL 8h (scope: 'marketplace') + refresh 7d httpOnly     │
│         Secret key RIÊNG với ERP JWT + B2B portal JWT            │
│         2FA TOTP bắt buộc cho dealer có credit_term              │
│         2FA optional (khuyến khích) cho dealer thường            │
│                                                                  │
│ LỚP 2: Brute Force Guard + Rate Limit Auth                       │
│         5 fail login → cooldown 15 phút                          │
│         10 fail → lock account 30 phút                           │
│         Signup: 3 req/hour/IP + Turnstile CAPTCHA bắt buộc      │
│         Catalog public: 30 req/min/IP → CAPTCHA nếu vượt         │
│                                                                  │
│ LỚP 3: Cloudflare WAF + Anti-Scrape                              │
│         Rate limit: 200 req/min/token authenticated               │
│         Turnstile CAPTCHA challenge cho unauth catalog request   │
│         Bot fingerprint detection (Cloudflare Bot Management)    │
│         Cloudflare Workers: block datacenter IP scraping catalog  │
│                                                                  │
│ LỚP 4: Zod Validation + Business Rule Guard                      │
│         MỌI input validate qua Zod trước controller              │
│         dealer_id extracted từ JWT, KHÔNG nhận từ body/params    │
│         product_id → must-in-catalog + is_for_sale               │
│         NVL SX: filter tại query level (product_type NOT IN NVL) │
│                                                                  │
│ LỚP 5: Output Filter + RLS                                       │
│         Mọi query WHERE dealer_id = :jwt_dealer_id              │
│         Catalog: KHÔNG expose cost/BOM/NVL/supplier/tier_%       │
│         Pricing: expose giá cuối, KHÔNG expose discount %         │
│         Admin endpoint: require ERP JWT (không phải mkpl JWT)    │
└──────────────────────────────────────────────────────────────────┘
```

---

## Multi-Tenant Architecture

```
supply.wecha.vn
     │
     ├── [Dealer A] JWT {dealer_id: "...", tier: "PA-B"}
     │       └── Chỉ thấy orders/invoices/cart của dealer A
     │
     ├── [Dealer B] JWT {dealer_id: "...", tier: "PA-A"}
     │       └── Chỉ thấy data của dealer B
     │
     └── [Admin ERP] JWT {role: "sales_manager"} — ERP token riêng
             └── /admin/marketplace/* endpoints
```

**Row Level Security pattern:**
```typescript
// Mọi service method nhận dealerId từ JWT:
async getOrderHistory(dealerId: string, filters: OrderFilters) {
  return db.select()
    .from(marketplaceOrders)
    .where(and(
      eq(marketplaceOrders.dealerId, dealerId), // RLS — mandatory
      ...buildFilters(filters)
    ))
    .orderBy(desc(marketplaceOrders.createdAt));
}
// KHÔNG bao giờ nhận dealerId từ query params/body
```

---

## Multi-Currency (Wave 5+)

- Schema `marketplace_dealers.currency` ready (default 'VND')
- `marketplace_orders.total_amount` = BIGINT cents — cần thêm `currency` column khi Wave 5
- Price display: format theo locale (VND: không decimal, USD: 2 decimal)
- Exchange rate: cần table riêng khi activate multi-currency (defer Wave 5)

---

## Lý do

### Tại sao subdomain riêng `supply.wecha.vn`?

| Tiêu chí | Subdomain riêng | Path trên ERP |
|---------|----------------|--------------|
| Cookie isolation | Hoàn toàn (separate domain) | Cookie shared → CSRF risk |
| JWT secret riêng | Dễ (separate module + env) | Dùng chung → scope leak |
| Rate limit riêng | Cloudflare zone riêng | Shared quota với ERP |
| Anti-scrape catalog | Cloudflare Workers độc lập | Khó tách |
| Branding marketplace | URL sạch cho đại lý | URL dài |
| Scale độc lập | Next.js riêng có thể scale horizontally | Coupled với ERP deploy |

**Kết luận:** Subdomain + Next.js app riêng = tối ưu security + ops.

### Tại sao tier pricing server-side hidden?

- % discount là business secret (competitor scrape giá → biết cost structure)
- Chỉ expose giá cuối theo tier — đại lý thấy giá họ trả, không biết list price × bao nhiêu %
- Tier threshold (20M/50M) có thể public (incentive tăng volume) nhưng % discount không

### Tại sao audit log + scorecard 2 bảng tách riêng?

- `marketplace_dealer_scorecards`: aggregated monthly, đọc nhanh cho tier calc (indexed)
- Audit log: append-only, raw event, partition by year — không query thường xuyên
- Tách = query perf tốt hơn, không join 2 mục đích khác nhau

### Tại sao referral program?

- CAC (Customer Acquisition Cost) via referral thấp hơn 5-10x so với paid ads
- Đại lý existing có trust với đại lý mới hơn → conversion rate cao hơn
- Commission 1.5% trên đơn referee = incentive hợp lý, không ăn vào margin nhiều

### Tại sao grace period 1 tháng khi downgrade tier?

- Đại lý có thể có tháng thấp bất thường (Tết, thiếu hàng, vấn đề tài chính tạm thời)
- Downgrade tức thì → đại lý không còn incentive tăng volume tháng đó
- Grace 1 tháng + warning email → retention cao hơn, đại lý cố tăng

---

## Alternatives đã cân nhắc

### Option A: Subdomain `supply.wecha.vn` Next.js + NestJS API (ADR quyết định)

- **Pros:** Control hoàn toàn, integrate ERP native, security tuỳ chỉnh, cost thấp dài hạn
- **Cons:** Effort 12-16 tuần, maintain thêm 1 app

### Option B: Nâng cấp B2B Portal (ADR-0023) thành marketplace public

- **Pros:** Tái dùng code portal
- **Cons:** B2B Portal có whitelist cứng 5 KH — conflict với open marketplace. Cookie domain shared. Architecture mismatch. **Reject.**

### Option C: SaaS Marketplace (Haravan B2B / Shopify Plus / Alibaba.com mini-store)

- **Pros:** Deploy nhanh (2-4 tuần), built-in payment/ship
- **Cons:**
  - Không integrate ERP Wecha native → phải sync 2 chiều
  - Tier pricing tùy chỉnh phức tạp
  - Data đại lý ra ngoài → compliance risk
  - $300-1000/tháng ongoing cost
  - Không control anti-scrape catalog
- **Reject:** Data sovereignty + compliance + cost không phù hợp

### Option D: Mở rộng Zalo OA Bot thành mini-marketplace

- **Pros:** Đại lý đang dùng Zalo → zero friction
- **Cons:**
  - Zalo API rate limit + policy thay đổi
  - Không có cart / checkout / payment đầy đủ
  - Không có invoice + audit trail legal
  - Scale giới hạn (Zalo OA message quota)
- **Reject:** Feature gap quá lớn

---

## Hệ quả

### Tích cực

- **Đặt hàng 24/7:** Đại lý đặt bất kỳ lúc nào → không mất đơn ngoài giờ
- **Scale:** Từ 50-80 đại lý hiện tại → 500+ đại lý không cần tăng sale headcount
- **Revenue transparency:** Đại lý thấy tier + cần bao nhiêu để lên tier → gamification tăng volume
- **Auto-reorder:** Đại lý không cần nhớ đặt hàng tháng → giảm churn
- **Referral growth:** Viral loop đại lý giới thiệu đại lý → CAC thấp
- **Invoice tự động:** Giảm tải kế toán NMVAT + đại lý đối soát dễ hơn

### Tiêu cực / trade-off

- **Effort:** 12-16 tuần — subsystem lớn nhất từ trước đến nay
- **Maintain:** Thêm 1 Next.js app + Cloudflare subdomain + R2 bucket KYC
- **KYC backlog:** Sales team phải review 50-80 đại lý cũ khi migrate (1-time effort)
- **Payment gateway:** Cần merchant account VNPay/MoMo cho supply.wecha.vn (separate từ POS)
- **GHN/GHTK API:** Cần đăng ký business account shipping với từng hãng
- **Email domain:** supply.wecha.vn cần SPF/DKIM setup để email không vào spam

### Trung tính

- 10 bảng schema: migration 0202-0211 — coordinate với Opus CEO tránh conflict
- Cron tier upgrade: thêm 1 scheduled job (NestJS Cron module hoặc n8n)
- Catalog public: phải cân nhắc kỹ SP nào expose (NVL SX cấm tuyệt đối)

---

## Open Questions (chờ Letri ACK)

1. **Commission referral:** 1.5% có phải ngưỡng OK không? Thanh toán commission hàng tháng hay quý?
2. **Credit term:** Dealer tier PA-B/C muốn credit term → ai approve? Letri hay Sales Manager?
3. **Payment gateway supply.wecha.vn:** Merchant account VNPay/MoMo riêng hay dùng chung NMVAT?
4. **Bank account:** TK Vua An Toàn nhận tiền marketplace là TK nào? (Cần cấu hình env — không hardcode)
5. **GHN/GHTK API:** Đã có business account không? Cần đăng ký mới?
6. **Shipping fee calc:** Tự tính (distance + weight formula) hay call GHN/GHTK API real-time?
7. **PA-D qua marketplace:** Dealer đạt điều kiện PA-D (3+ quán) có chuyển sang B2B Portal riêng không?
8. **Multi-lang:** supply.wecha.vn cần EN/KH/LA cho Wave 5 hay chỉ VN trước?
9. **Sales team KYC:** Bao nhiêu người review KYC? SLA 24-48h có realistic không?
10. **Catalog content:** Ai phụ trách viết `marketplace_description` + upload ảnh SP? (C9 UX/UI hay Letri?)

---

## Tham khảo

- `project_nmvat_only_5_b2b_customers.md` — 5 KH PA-D KHÔNG dùng marketplace
- `project_thu_phai_phan_loai_chiu_thue.md` — phân loại thuế invoice
- `feedback_security_nl_sx_no_leak_pos.md` — bảo mật NL sản xuất
- `feedback_ui_wecha_crystal_glass.md` — Brand UI Crystal Glass
- `project_sku_rule_barcode_vs_internal.md` — SKU bán hàng = barcode 893xxx
- ADR-0023: B2B Portal pattern (5 lớp defense + multi-tenant)
- ADR-0022: AR/AP Aging (invoice + payment framework)
- ADR-0016: Franchise Manager (credit_terms concept)
- ADR-0021: Marketing Automation (referral email flow)
- Luật Kế toán 88/2015/QH13 Điều 40 — lưu chứng từ 10 năm
- Cloudflare R2 SSE documentation
- GHN API Docs v2: https://api.ghn.vn/home/docs/detail
