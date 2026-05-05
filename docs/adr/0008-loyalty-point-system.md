# ADR-0008: Loyalty Point System — Tích điểm & Đổi thưởng Khách hàng

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0008-LOYALTY-20260504)
> Status: **Proposed** (chờ Opus CEO ERP review + Letri ACK trước khi implement)
> Reviewers: Opus CEO ERP, C1 Commerce, C14 QA, Letri

---

## Bối cảnh

**Vua An Toàn ERP có 14.756 khách hàng (KH)** với 3 brand ecosystem:
1. **Passion Link** — đào tạo pha chế (khoá học LMS, phí học phí)
2. **Vua An Toàn** — nhà máy nguyên liệu F&B (bán B2B/B2C)
3. **Wecha** — chuỗi trà sữa nhượng quyền (POS, đơn lẻ)

**Tier pricing 4 cấp KH đã có:**
- PA-A: < 20M/tháng
- PA-B: 20–50M/tháng
- PA-C: 50M+/tháng
- PA-D: nhượng quyền

**Chi nhánh:** NMVAT (nhà máy) + HCM + HN + DN + CT

**Vấn đề hiện tại:**
- Hệ thống chưa có cơ chế loyalty — KH mua nhiều không có lợi ích gì extra
- Competitor (KiotViet, Sapo) đều có loyalty tích hợp sẵn
- BIRTHDAY-TRA + BIRTHDAY-COURSE promo đã có (bảng `promotions`) nhưng standalone, chưa gắn với hệ thống điểm
- Không có cơ chế giữ chân KH ngoài giá cả + dịch vụ
- Chưa có anti-fraud cho discount

**Tại sao phải decide bây giờ:**
- C14 QA đề xuất trong PROPOSAL-system-expansion-ideas-20260504 (module 3: Loyalty Points)
- Số lượng KH 14.756 — đủ lớn để loyalty có impact
- Cần spec trước khi C1 Commerce bắt đầu Sprint tiếp theo tránh refactor kiến trúc

---

## Quyết định

### D1. Loyalty như một sub-module độc lập trong context `marketing`

Path: `apps/api/src/modules/marketing/loyalty/`

Lý do: loyalty là marketing retention, không phải commerce core. Tách module tránh tight coupling với orders. Giao tiếp qua internal event (N9 pattern).

### D2. Point currency: 1 point = 1.000 VND giảm giá (giá trị cố định)

Simple, dễ giải thích cho KH. Không dùng "tier point có giá trị khác nhau" — phức tạp không cần thiết ở giai đoạn này.

### D3. Earning rules cấu hình qua JSONB (không hardcode)

Cho phép admin thay đổi rule mà không cần redeploy. Rule được version-controlled trong bảng `loyalty_rules`.

### D4. Append-only transaction log (không UPDATE/DELETE)

Mọi thay đổi điểm = thêm row mới vào `loyalty_transactions`. Audit N6 compliance. Balance = sum of transactions per account.

### D5. Soft-expire với 30-ngày grace period

Point expire sau 12 tháng không hoạt động. KH có 30 ngày gia hạn nếu quay lại. Restore bằng transaction type = `RESTORE`.

### D6. Anti-fraud ở tầng service, alert qua n8n workflow

Threshold > 1.000 point/ngày trigger alert. Redeem > 500 point/đơn yêu cầu manager approve. Logic trong service, notification qua n8n (KHÔNG làm phức tạp DB schema).

### D7. Multi-tenant: tenant_id + index compound trên mọi bảng

Tuân thủ N5. Mọi bảng có `tenant_id uuid NOT NULL` + FK + compound index.

---

## Lý do

### Tại sao tách loyalty ra module riêng thay vì nhúng vào orders?

Loyalty ảnh hưởng nhiều nguồn dữ liệu: `orders` (mua hàng), `lms.course_enrollments` (khoá học), `customers.referrals` (giới thiệu). Nếu nhúng vào orders, sẽ phải sửa lms module và referral module để emit events về orders → vi phạm bounded context. Module riêng + internal event pattern cho phép mở rộng nguồn earn sau này mà không ảnh hưởng các module kia.

### Tại sao append-only transactions thay vì update balance column trực tiếp?

1. Audit trail đầy đủ (N6) — điểm tài chính nên immutable như kế toán
2. Không bao giờ mất lịch sử — có thể trace từng điểm earn từ đâu
3. Balance = aggregate query, chậm hơn một chút nhưng Redis cache giải quyết
4. Point disputes (KH claim "tôi có 200 điểm") resolve được trong 1 phút

### Tại sao JSONB cho earning rules thay vì bảng entity riêng?

Rules không normalize tốt — có quá nhiều biến (multiplier, condition type, CRON schedule, brand filter). JSONB + Zod validation ở service layer đủ safe. Nếu sau này rules phức tạp hơn (A/B testing, cohort) có thể migrate sang bảng riêng.

---

## Schema Design

### Bảng 1: `loyalty_accounts`

```sql
CREATE TABLE loyalty_accounts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES tenants(id),
  customer_id  UUID NOT NULL REFERENCES customers(id),

  -- Balance (materialized từ transactions, refresh khi earn/spend)
  balance_points     INTEGER NOT NULL DEFAULT 0 CHECK (balance_points >= 0),
  lifetime_earned    INTEGER NOT NULL DEFAULT 0,
  lifetime_spent     INTEGER NOT NULL DEFAULT 0,

  -- Tier tracking
  tier_id            UUID REFERENCES loyalty_tiers(id),
  tier_upgraded_at   TIMESTAMPTZ,
  -- Revenue rolling 12 tháng để auto-upgrade tier
  revenue_12m        NUMERIC(15,2) NOT NULL DEFAULT 0,
  revenue_12m_calc_at TIMESTAMPTZ,

  -- Expiry tracking
  last_activity_at   TIMESTAMPTZ,
  soft_expire_at     TIMESTAMPTZ,     -- NULL = chưa expire. Set khi gần 12 tháng
  is_expired         BOOLEAN NOT NULL DEFAULT FALSE,

  -- Soft-delete (N14)
  deleted_at         TIMESTAMPTZ,

  -- Audit fields (N6)
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by         UUID REFERENCES users(id),
  updated_by         UUID REFERENCES users(id),

  CONSTRAINT uq_loyalty_account_customer UNIQUE (tenant_id, customer_id)
);

-- Multi-tenant index (N5)
CREATE INDEX idx_loyalty_accounts_tenant        ON loyalty_accounts(tenant_id);
CREATE INDEX idx_loyalty_accounts_tenant_cust   ON loyalty_accounts(tenant_id, customer_id);
CREATE INDEX idx_loyalty_accounts_tier          ON loyalty_accounts(tenant_id, tier_id);
CREATE INDEX idx_loyalty_accounts_expire        ON loyalty_accounts(tenant_id, soft_expire_at)
  WHERE soft_expire_at IS NOT NULL AND is_expired = FALSE;
CREATE INDEX idx_loyalty_accounts_deleted       ON loyalty_accounts(tenant_id, deleted_at)
  WHERE deleted_at IS NULL;
```

### Bảng 2: `loyalty_transactions` (append-only, KHÔNG UPDATE/DELETE)

```sql
-- transaction_type enum
CREATE TYPE loyalty_txn_type AS ENUM (
  'EARN_PURCHASE',      -- mua hàng thường
  'EARN_COURSE',        -- khoá học Passion Link
  'EARN_REFERRAL',      -- giới thiệu KH mới
  'EARN_BIRTHDAY_BONUS',-- x2 trong tháng sinh nhật
  'EARN_ADMIN_GIFT',    -- admin tặng thủ công
  'EARN_RESTORE',       -- restore sau soft-expire grace period
  'SPEND_REDEEM',       -- KH đổi điểm
  'EXPIRE_SOFT',        -- điểm soft-expire (có thể restore)
  'EXPIRE_HARD',        -- sau 30 ngày grace (không restore được)
  'ADJUST_DEBIT',       -- admin trừ điểm (điều chỉnh)
  'ADJUST_CREDIT'       -- admin cộng điểm (điều chỉnh)
);

CREATE TABLE loyalty_transactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  account_id       UUID NOT NULL REFERENCES loyalty_accounts(id),
  customer_id      UUID NOT NULL REFERENCES customers(id),  -- denorm cho query nhanh

  txn_type         loyalty_txn_type NOT NULL,
  points           INTEGER NOT NULL,  -- dương = earn/restore, âm = spend/expire
  balance_after    INTEGER NOT NULL,  -- snapshot balance sau transaction (for audit)

  -- Reference đến nguồn gốc
  ref_order_id        UUID REFERENCES orders(id),          -- EARN_PURCHASE / SPEND_REDEEM
  ref_course_enroll_id UUID,                               -- EARN_COURSE (FK sang lms)
  ref_referral_cust_id UUID REFERENCES customers(id),      -- EARN_REFERRAL
  ref_redemption_id   UUID,                               -- SPEND_REDEEM → FK loyalty_redemptions
  ref_admin_user_id   UUID REFERENCES users(id),           -- EARN_ADMIN_GIFT / ADJUST_*

  -- Rule applied
  rule_id          UUID REFERENCES loyalty_rules(id),
  rule_multiplier  NUMERIC(4,2),  -- actual multiplier used (PA-B=1.2, birthday=2.0, etc.)

  -- Notes (admin note khi điều chỉnh)
  note             TEXT,

  -- Idempotency (N11)
  idempotency_key  VARCHAR(128),

  -- Expire tracking
  expires_at       TIMESTAMPTZ,  -- khi nào batch job expire row này
  expired_at       TIMESTAMPTZ,  -- NULL = chưa expire, SET = đã expire

  -- Audit (N6) — append-only, KHÔNG có updated_at
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),  -- user/system nào tạo

  CONSTRAINT chk_loyalty_txn_points_nonzero CHECK (points != 0),
  CONSTRAINT uq_loyalty_txn_idempotency UNIQUE (tenant_id, idempotency_key)
    DEFERRABLE INITIALLY DEFERRED
);

-- Multi-tenant + performance indexes
CREATE INDEX idx_loyalty_txn_tenant          ON loyalty_transactions(tenant_id);
CREATE INDEX idx_loyalty_txn_account         ON loyalty_transactions(tenant_id, account_id);
CREATE INDEX idx_loyalty_txn_customer        ON loyalty_transactions(tenant_id, customer_id);
CREATE INDEX idx_loyalty_txn_type            ON loyalty_transactions(tenant_id, txn_type);
CREATE INDEX idx_loyalty_txn_order           ON loyalty_transactions(ref_order_id) WHERE ref_order_id IS NOT NULL;
CREATE INDEX idx_loyalty_txn_created         ON loyalty_transactions(tenant_id, created_at DESC);
CREATE INDEX idx_loyalty_txn_expires         ON loyalty_transactions(expires_at)
  WHERE expires_at IS NOT NULL AND expired_at IS NULL;
```

### Bảng 3: `loyalty_tiers`

```sql
CREATE TABLE loyalty_tiers (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),

  code             VARCHAR(20) NOT NULL,   -- BRONZE / SILVER / GOLD / PLATINUM / DIAMOND
  name             VARCHAR(100) NOT NULL,  -- Đồng / Bạc / Vàng / Bạch Kim / Kim Cương
  sort_order       SMALLINT NOT NULL,      -- 1=Bronze thấp nhất

  -- Threshold để đạt tier (doanh số 12 tháng)
  revenue_threshold_vnd  NUMERIC(15,2) NOT NULL DEFAULT 0,

  -- Earn multiplier khi ở tier này
  earn_multiplier        NUMERIC(4,2) NOT NULL DEFAULT 1.00,

  -- Downgrade nếu không đạt sau X tháng
  downgrade_after_months SMALLINT NOT NULL DEFAULT 6,

  -- Perks (hiển thị cho KH)
  perks_description TEXT,

  -- Soft-delete
  deleted_at  TIMESTAMPTZ,

  -- Audit
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by  UUID REFERENCES users(id),
  updated_by  UUID REFERENCES users(id),

  CONSTRAINT uq_loyalty_tier_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_loyalty_tier_multiplier CHECK (earn_multiplier > 0)
);

CREATE INDEX idx_loyalty_tiers_tenant ON loyalty_tiers(tenant_id);

-- Seed data mặc định (chạy trong migration)
-- Bronze:    0đ,    x1.0
-- Silver:    20M,   x1.2  (tương đương PA-B)
-- Gold:      50M,   x1.5  (tương đương PA-C)
-- Platinum:  100M,  x1.75
-- Diamond:   200M,  x2.0  (tương đương PA-D)
```

### Bảng 4: `loyalty_rules`

```sql
CREATE TYPE loyalty_rule_type AS ENUM (
  'EARN_BASE',        -- rule tính điểm cơ bản khi mua hàng
  'EARN_MULTIPLIER',  -- rule nhân hệ số (tier bonus, birthday)
  'EARN_FIXED',       -- rule tặng điểm cố định (referral)
  'SPEND_CONFIG',     -- cấu hình redeem (min_points, max_percent_order)
  'EXPIRY_CONFIG'     -- cấu hình expire (months_inactive, grace_days)
);

CREATE TABLE loyalty_rules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id),

  rule_type   loyalty_rule_type NOT NULL,
  code        VARCHAR(50) NOT NULL,   -- EARN_PURCHASE_BASE, BIRTHDAY_MULTIPLIER, REFERRAL_FIXED, etc.
  name        VARCHAR(200) NOT NULL,

  -- Config linh hoạt theo loại rule
  config      JSONB NOT NULL DEFAULT '{}',
  -- Examples:
  -- EARN_BASE:        {"points_per_vnd": 0.0001}  (1 point / 10.000đ)
  -- EARN_MULTIPLIER:  {"trigger": "birthday_month", "multiplier": 2.0}
  -- EARN_MULTIPLIER:  {"trigger": "tier", "tier_code": "SILVER", "multiplier": 1.2}
  -- EARN_FIXED:       {"trigger": "referral_first_order", "points": 50}
  -- SPEND_CONFIG:     {"min_redeem_points": 50, "max_redeem_pct_order": 0.5, "point_value_vnd": 1000}
  -- EXPIRY_CONFIG:    {"inactive_months": 12, "grace_days": 30}

  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  priority    SMALLINT NOT NULL DEFAULT 100,  -- thấp hơn = áp dụng trước
  valid_from  TIMESTAMPTZ,
  valid_to    TIMESTAMPTZ,

  -- Audit
  deleted_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by  UUID REFERENCES users(id),
  updated_by  UUID REFERENCES users(id),
  -- Version cho optimistic lock khi admin edit
  version     INTEGER NOT NULL DEFAULT 1,

  CONSTRAINT uq_loyalty_rule_code UNIQUE (tenant_id, code),
  CONSTRAINT chk_loyalty_rule_valid_period CHECK (
    valid_from IS NULL OR valid_to IS NULL OR valid_from < valid_to
  )
);

CREATE INDEX idx_loyalty_rules_tenant      ON loyalty_rules(tenant_id);
CREATE INDEX idx_loyalty_rules_active      ON loyalty_rules(tenant_id, rule_type, is_active)
  WHERE is_active = TRUE AND deleted_at IS NULL;
CREATE INDEX idx_loyalty_rules_valid       ON loyalty_rules(tenant_id, valid_from, valid_to)
  WHERE is_active = TRUE;
```

### Bảng 5: `loyalty_redemptions`

```sql
CREATE TYPE redemption_status AS ENUM (
  'PENDING_APPROVAL',  -- > 500 point, chờ manager
  'APPROVED',          -- manager đã duyệt
  'APPLIED',           -- đã áp dụng vào đơn hàng
  'REJECTED',          -- bị từ chối
  'CANCELLED',         -- KH huỷ
  'REVERSED'           -- hoàn lại điểm (đơn bị huỷ sau khi dùng điểm)
);

CREATE TABLE loyalty_redemptions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  account_id      UUID NOT NULL REFERENCES loyalty_accounts(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),

  -- Đơn hàng áp dụng
  order_id        UUID REFERENCES orders(id),

  -- Điểm dùng
  points_used     INTEGER NOT NULL CHECK (points_used > 0),
  discount_vnd    NUMERIC(15,2) NOT NULL,  -- points_used * 1000 (tại thời điểm redeem)

  -- Approval flow (nếu > 500 points)
  status          redemption_status NOT NULL DEFAULT 'PENDING_APPROVAL',
  requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by     UUID REFERENCES users(id),
  approved_at     TIMESTAMPTZ,
  rejection_reason TEXT,

  -- Transaction reference
  txn_id          UUID REFERENCES loyalty_transactions(id),

  -- Idempotency (N11)
  idempotency_key VARCHAR(128),

  -- Audit
  deleted_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      UUID REFERENCES users(id),
  updated_by      UUID REFERENCES users(id),

  CONSTRAINT uq_loyalty_redemption_idempotency UNIQUE (tenant_id, idempotency_key)
    DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX idx_loyalty_redeem_tenant    ON loyalty_redemptions(tenant_id);
CREATE INDEX idx_loyalty_redeem_account   ON loyalty_redemptions(tenant_id, account_id);
CREATE INDEX idx_loyalty_redeem_order     ON loyalty_redemptions(order_id) WHERE order_id IS NOT NULL;
CREATE INDEX idx_loyalty_redeem_status    ON loyalty_redemptions(tenant_id, status)
  WHERE status IN ('PENDING_APPROVAL', 'APPROVED');
CREATE INDEX idx_loyalty_redeem_customer  ON loyalty_redemptions(tenant_id, customer_id);
```

### Bảng 6: `loyalty_fraud_alerts` (phát sinh từ anti-fraud)

```sql
CREATE TYPE fraud_alert_status AS ENUM ('OPEN', 'INVESTIGATING', 'CLEARED', 'ACTIONED');
CREATE TYPE fraud_alert_type AS ENUM (
  'DAILY_EARN_EXCEED',    -- > 1000 point/ngày
  'SUSPICIOUS_REDEEM',    -- redeem ngay sau earn (< 10 phút)
  'ABNORMAL_ACTIVITY'     -- pattern bất thường
);

CREATE TABLE loyalty_fraud_alerts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id),
  account_id  UUID NOT NULL REFERENCES loyalty_accounts(id),
  customer_id UUID NOT NULL REFERENCES customers(id),

  alert_type  fraud_alert_type NOT NULL,
  status      fraud_alert_status NOT NULL DEFAULT 'OPEN',

  -- Data trigger alert
  trigger_data JSONB NOT NULL DEFAULT '{}',
  -- Example: {"daily_earned": 1200, "date": "2026-05-04", "order_ids": ["..."]}

  notes       TEXT,
  actioned_by UUID REFERENCES users(id),
  actioned_at TIMESTAMPTZ,
  action_taken TEXT,

  -- Audit
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT chk_fraud_alert_status CHECK (
    (actioned_at IS NULL) OR (status IN ('CLEARED', 'ACTIONED'))
  )
);

CREATE INDEX idx_fraud_alert_tenant   ON loyalty_fraud_alerts(tenant_id);
CREATE INDEX idx_fraud_alert_open     ON loyalty_fraud_alerts(tenant_id, status, created_at DESC)
  WHERE status IN ('OPEN', 'INVESTIGATING');
CREATE INDEX idx_fraud_alert_customer ON loyalty_fraud_alerts(tenant_id, customer_id);
```

---

## 8 Endpoint REST

> Prefix API đầy đủ: `/api/v1/` + path bên dưới
> Auth: JWT + TenantGuard bắt buộc mọi endpoint
> Idempotency-Key header: BẮT BUỘC với mọi POST (N11)

---

### EP-1: `GET /customer-lms/loyalty/balance/:customerId`

**Mục đích:** KH xem số điểm hiện tại + tier + ngày expire sắp nhất

**Auth:** JWT KH (role = `customer`) HOẶC staff có quyền `loyalty:read`

**Response 200:**
```json
{
  "data": {
    "accountId": "uuid",
    "customerId": "uuid",
    "balancePoints": 350,
    "lifetimeEarned": 820,
    "lifetimeSpent": 470,
    "tier": {
      "code": "SILVER",
      "name": "Bạc",
      "earnMultiplier": 1.2
    },
    "nextTier": {
      "code": "GOLD",
      "name": "Vàng",
      "revenueNeeded12m": 15000000
    },
    "expiryWarning": {
      "hasWarning": true,
      "expireAt": "2026-06-01T00:00:00+07:00",
      "pointsAtRisk": 150
    },
    "pointValueVnd": 1000
  }
}
```

**Edge cases:**
- KH chưa có account → auto-create với 0 points (lazy init)
- KH không có quyền xem KH khác → 403

---

### EP-2: `GET /customer-lms/loyalty/transactions/:customerId`

**Mục đích:** Lịch sử tích/dùng điểm

**Auth:** JWT KH hoặc staff `loyalty:read`

**Query params:**
- `cursor` — pagination cursor
- `limit` — default 20, max 100
- `type` — filter theo txn_type
- `from` / `to` — date range (ISO 8601)

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "txnType": "EARN_PURCHASE",
      "points": 50,
      "balanceAfter": 350,
      "note": "Đơn hàng ORD-2026-00123",
      "refOrderCode": "ORD-2026-00123",
      "ruleMultiplier": 1.2,
      "createdAt": "2026-05-04T10:30:00+07:00"
    }
  ],
  "meta": {
    "nextCursor": "...",
    "hasMore": true,
    "limit": 20
  }
}
```

---

### EP-3: `POST /customer-lms/loyalty/earn` (internal — system only)

**Mục đích:** Ghi điểm khi đơn hàng hoàn tất. Gọi từ `orders.create` hook / n8n workflow.

**Auth:** Service token (scope `loyalty:earn`) — KHÔNG phải JWT KH

**Request body:**
```json
{
  "customerId": "uuid",
  "tenantId": "uuid",
  "earnEvent": {
    "type": "EARN_PURCHASE",
    "refOrderId": "uuid",
    "orderAmountVnd": 500000,
    "orderCompletedAt": "2026-05-04T10:00:00+07:00"
  }
}
```

**Header:** `Idempotency-Key: <order_id>-earn` (BẮT BUỘC)

**Response 201:**
```json
{
  "data": {
    "transactionId": "uuid",
    "pointsEarned": 60,
    "ruleApplied": "EARN_PURCHASE_BASE",
    "multiplierApplied": 1.2,
    "newBalance": 410,
    "tierUpgraded": false
  }
}
```

**Business logic:**
1. Tính base points: `floor(orderAmountVnd / 10000)`
2. Check tier multiplier KH (PA-B=x1.2, PA-C=x1.5, PA-D=x2.0)
3. Check birthday bonus: nếu tháng hiện tại = tháng sinh KH → x2 THÊM VÀO (không nhân chồng với tier, cộng dồn)
4. Ghi `loyalty_transactions` + update `loyalty_accounts.balance_points`
5. Check fraud: nếu total earned hôm nay > 1000 → tạo `loyalty_fraud_alerts`
6. Check tier upgrade: nếu revenue_12m vượt threshold → upgrade + notification
7. Idempotency: nếu `idempotency_key` đã tồn tại → return existing transaction

**Error codes:**
- `LOYALTY_ACCOUNT_SUSPENDED` — tài khoản bị khóa do fraud
- `EARN_EVENT_DUPLICATE` — idempotency key đã tồn tại

---

### EP-4: `POST /customer-lms/loyalty/redeem`

**Mục đích:** KH dùng điểm để giảm giá đơn hàng

**Auth:** JWT KH (role = `customer`) HOẶC staff `loyalty:redeem`

**Request body:**
```json
{
  "customerId": "uuid",
  "orderId": "uuid",
  "pointsToRedeem": 200
}
```

**Header:** `Idempotency-Key: <uuid>` (BẮT BUỘC)

**Response 201:**
```json
{
  "data": {
    "redemptionId": "uuid",
    "pointsUsed": 200,
    "discountVnd": 200000,
    "status": "APPROVED",
    "requiresManagerApproval": false,
    "newBalance": 150
  }
}
```

**Business logic & validation:**
1. Validate `pointsToRedeem >= 50` (MIN_REDEEM rule)
2. Validate `pointsToRedeem <= account.balance_points`
3. Validate `discountVnd <= order.subtotal * 0.5` (max 50% đơn)
4. Nếu promo code đã áp dụng cho order → lỗi `COMBO_NOT_ALLOWED`
5. Nếu `pointsToRedeem > 500` → tạo redemption với status `PENDING_APPROVAL`, gửi notify manager
6. Nếu `<= 500` → status `APPROVED` ngay, trừ điểm + ghi transaction
7. Idempotency: trả về redemption cũ nếu key đã tồn tại

**Error codes:**
- `INSUFFICIENT_POINTS` — không đủ điểm
- `BELOW_MIN_REDEEM` — dưới ngưỡng tối thiểu 50 point
- `EXCEEDS_MAX_REDEEM_PCT` — vượt 50% giá trị đơn
- `COMBO_NOT_ALLOWED` — đơn đã có promo code
- `PENDING_MANAGER_APPROVAL` — cần duyệt (chỉ khi > 500 pts)

---

### EP-5: `GET /admin/loyalty/dashboard`

**Mục đích:** Admin xem tổng quan loyalty

**Auth:** JWT staff, role `admin` hoặc `loyalty:admin:read`

**Query params:**
- `branchId` — filter theo chi nhánh (optional)
- `from` / `to` — date range

**Response 200:**
```json
{
  "data": {
    "summary": {
      "totalActiveAccounts": 5420,
      "totalPointsOutstanding": 2840000,
      "estimatedLiabilityVnd": 2840000000,
      "totalEarnedLast30Days": 145000,
      "totalRedeemedLast30Days": 87000
    },
    "tierDistribution": [
      { "tier": "BRONZE", "count": 3800, "pct": 70.1 },
      { "tier": "SILVER", "count": 1200, "pct": 22.1 },
      { "tier": "GOLD",   "count": 350,  "pct": 6.5 },
      { "tier": "PLATINUM","count": 60,  "pct": 1.1 },
      { "tier": "DIAMOND", "count": 10,  "pct": 0.2 }
    ],
    "topCustomers": [
      {
        "customerId": "uuid",
        "customerName": "Trần Văn A",
        "balance": 1850,
        "lifetimeEarned": 4200,
        "tier": "PLATINUM"
      }
    ],
    "pendingApprovals": 3,
    "openFraudAlerts": 1
  }
}
```

---

### EP-6: `POST /admin/loyalty/adjust`

**Mục đích:** Admin cộng hoặc trừ điểm thủ công (sửa sai, tặng thưởng, etc.)

**Auth:** JWT staff, role `loyalty:admin:adjust`

**Request body:**
```json
{
  "customerId": "uuid",
  "adjustment": 100,
  "note": "Tặng thưởng tháng 5 theo chương trình VIP",
  "txnType": "EARN_ADMIN_GIFT"
}
```

**Header:** `Idempotency-Key: <uuid>` (BẮT BUỘC)

**Response 201:**
```json
{
  "data": {
    "transactionId": "uuid",
    "pointsAdjusted": 100,
    "newBalance": 450,
    "note": "Tặng thưởng tháng 5 theo chương trình VIP"
  }
}
```

**Audit:** Ghi `loyalty_transactions` với `txnType = EARN_ADMIN_GIFT` hoặc `ADJUST_DEBIT`, `ref_admin_user_id = staff.id`, `note` bắt buộc.

**Constraint:**
- `adjustment != 0`
- ADJUST_DEBIT: không được khiến balance < 0
- Nếu `|adjustment| > 500` → cần role `loyalty:admin:adjust:large`

---

### EP-7: `POST /admin/loyalty/rules`

**Mục đích:** Admin cấu hình earning/spending rules

**Auth:** JWT staff, role `loyalty:admin:rules`

**Request body (tạo mới):**
```json
{
  "ruleType": "EARN_MULTIPLIER",
  "code": "BIRTHDAY_MULTIPLIER",
  "name": "Nhân đôi điểm tháng sinh nhật",
  "config": {
    "trigger": "birthday_month",
    "multiplier": 2.0
  },
  "isActive": true,
  "priority": 10,
  "validFrom": "2026-06-01T00:00:00+07:00",
  "validTo": null
}
```

**PATCH để update** (sửa rule hiện có):
```
PATCH /admin/loyalty/rules/:ruleId
```

**Response 201/200:**
```json
{
  "data": {
    "id": "uuid",
    "code": "BIRTHDAY_MULTIPLIER",
    "ruleType": "EARN_MULTIPLIER",
    "config": { "trigger": "birthday_month", "multiplier": 2.0 },
    "isActive": true,
    "version": 1
  }
}
```

**Validation:** Zod schema validate `config` JSON theo từng `ruleType`. Server từ chối config không hợp lệ.

---

### EP-8: `GET /admin/loyalty/fraud-alert`

**Mục đích:** Danh sách fraud alerts cần xử lý

**Auth:** JWT staff, role `loyalty:admin:fraud` hoặc `admin`

**Query params:**
- `status` — OPEN | INVESTIGATING | CLEARED | ACTIONED (default: OPEN,INVESTIGATING)
- `cursor`, `limit`

**Response 200:**
```json
{
  "data": [
    {
      "id": "uuid",
      "alertType": "DAILY_EARN_EXCEED",
      "status": "OPEN",
      "customer": {
        "id": "uuid",
        "name": "Nguyễn Thị B",
        "phone": "0909123456"
      },
      "triggerData": {
        "dailyEarned": 1200,
        "date": "2026-05-04",
        "orderIds": ["uuid1", "uuid2"]
      },
      "createdAt": "2026-05-04T14:30:00+07:00"
    }
  ],
  "meta": {
    "nextCursor": "...",
    "hasMore": false,
    "limit": 20
  }
}
```

---

## Hệ quả

### Tích cực
- KH có lý do trung thành — đặc biệt PA-B/C/D tier nhận bonus điểm cao
- Admin có dashboard rõ ràng về "tiêu sản" điểm (liability estimate)
- Anti-fraud từ ngày đầu — không bị lạm dụng khi mở rộng
- Rule-driven thay vì hardcode — thay đổi không cần deploy
- Audit trail đầy đủ đáp ứng N6 + TT 99/2025

### Tiêu cực / trade-off
- Thêm 6 bảng mới + 3 migration
- Balance = aggregate query → cần cache Redis cho `/balance` endpoint
- Batch job expire point hàng đêm (cron) cần cẩn thận về performance
- Approval flow cho redeem > 500 pts thêm friction cho UX
- Cần n8n workflow gửi Zalo/email cho expire warning — effort riêng

### Trung tính
- Module nằm trong `marketing/` context — không ảnh hưởng core `commerce/`
- Referral tracking cần thêm field `referred_by_customer_id` vào `customers` — migration nhỏ
- Birthday bonus dùng `customers.birthday` field — cần verify field tồn tại

---

## Alternatives đã cân nhắc

### Option A: Dùng external loyalty SaaS (Smile.io / Yotpo)

- Pros: Không cần tự build, có sẵn UI KH
- Cons: Data ra ngoài (vi phạm NĐ 13/2023 PDPL), tốn phí monthly, không tích hợp được với tier PA-A/B/C/D hiện có, không biết rule referral Passion Link
- Lý do reject: Data sovereignty + customization requirements

### Option B: Nhúng logic loyalty trực tiếp vào orders module

- Pros: Ít file hơn, transaction đơn giản hơn (atomic với order)
- Cons: Orders module đã phức tạp, vi phạm Single Responsibility, không xử lý được EARN_COURSE từ LMS module, khó test riêng
- Lý do reject: Bounded context violation

### Option C: Simple credit wallet (không phân biệt earn/spend types)

- Pros: Đơn giản nhất — chỉ cần 1 bảng wallet_balance
- Cons: Không có audit trail chi tiết, không xử lý được fraud detection, không có tier multiplier, không comply N6
- Lý do reject: Compliance + business requirement

### Option D: Dùng Points = % cashback (không phải fixed value)

- Pros: KH dễ hiểu "cashback 1%"
- Cons: Phức tạp hơn khi tính thuế GTGT (cashback ảnh hưởng base giá), khó reconcile với kế toán
- Lý do reject: Tax complexity + kế toán khó đối soát

### Option E: Bloom/token-based (NFT loyalty)

- Pros: Trendy, KH có thể trade token
- Cons: Overkill cho SME, regulatory unclear ở VN, dev cost cao
- Lý do reject: Không phù hợp quy mô hiện tại

---

## Migration numbers

Đề xuất reserve:
- `0108` — tạo 6 bảng loyalty + enum types + indexes
- `0109` — seed default `loyalty_tiers` data (5 tiers)
- `0110` — seed default `loyalty_rules` data (base rules)
- `0111` — thêm `referred_by_customer_id` vào `customers` table (nếu chưa có)

> Kiểm tra số migration hiện tại TRƯỚC khi implement — rule `feedback_migration_number_coordination`.

---

## Tham khảo

- [Rule N5 — Multi-tenant từ schema](.claude/rules/00-supreme-principles.md#n5)
- [Rule N6 — Audit mọi thay đổi nhạy cảm](.claude/rules/00-supreme-principles.md#n6)
- [Rule N11 — Idempotent by default](.claude/rules/00-supreme-principles.md#n11)
- [Rule N14 — Reversible by default](.claude/rules/00-supreme-principles.md#n14)
- [Rule 02 — Multi-tenant isolation](.claude/rules/02-multi-tenant.md)
- [Rule 04 — API design](.claude/rules/04-api-design.md)
- [Memory: project_thu_phai_phan_loai_chiu_thue](memory/) — thu từ loyalty (điểm đổi = giảm giá, không phải doanh thu)
- [Memory: NMVAT 5 KH B2B](memory/) — NMVAT chỉ 5 KH B2B: loyalty rules cần filter đúng KH
- [ADR-0002 Multi-regime accounting](erp_code_rules/docs/adr/0002-multi-regime-accounting.md) — điểm đổi ảnh hưởng DT ghi sổ
- KiotViet loyalty: 1 point = 1.000đ (convention ngành VN)
- Sapo loyalty: tier-based multiplier pattern
