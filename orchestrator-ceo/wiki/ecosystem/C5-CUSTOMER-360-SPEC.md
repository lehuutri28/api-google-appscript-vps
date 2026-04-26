# C5-CUSTOMER-360-SPEC.md
> Owner: C5 CEO People & Ecosystem | Last updated: 2026-04-21 | Status: DRAFT

---

## 1. Overview — Customer 360 Philosophy

### Tại sao cần Customer 360?

Trong mô hình Wecha F&B Ecosystem, cùng một cá nhân có thể tương tác với nhiều hệ thống con theo thời gian:

- Đầu tiên là **học viên Incubator** đóng học phí.
- Sau tốt nghiệp trở thành **alumni** vận hành quán riêng.
- Dùng **ERP Wecha** để quản lý quán → trả license fee hàng tháng.
- Đặt **nguyên liệu B2B** qua supply portal → doanh thu recurring.
- Giới thiệu **học viên mới** → tạo referral loop.
- Tham gia **cộng đồng alumni** → cross-sell máy móc, workshop.

Nếu tách riêng từng hệ thống (Learner DB, ERP User DB, Supply Account DB), Wecha sẽ:
- Không thể tính được **LTV thực** của 1 khách hàng qua nhiều năm.
- Không thể phát hiện **alumni đang at-risk** (ngừng đặt NL, ngừng dùng ERP).
- Không thể trigger **upsell đúng thời điểm** (ví dụ: học viên sắp tốt nghiệp → push equipment package).
- Không đo được **ROI marketing** cho từng workshop/sampling event.

**Customer 360 = một master identity, nhiều profile** — mọi touchpoint đều quy về 1 customer record duy nhất, cho phép tính LTV tích lũy, segment hành vi, và tự động hóa lifecycle journey.

---

## 2. Customer Identity Schema (PostgreSQL)

### 2.1 `customers` — Master Identity Table

```sql
customers (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),

  -- Core identity
  display_name          VARCHAR(200) NOT NULL,
  phone                 VARCHAR(20) UNIQUE,
  email                 VARCHAR(255) UNIQUE,
  date_of_birth         DATE,
  gender                VARCHAR(10) CHECK (gender IN ('MALE','FEMALE','OTHER')),
  address               TEXT,

  -- Acquisition
  source                VARCHAR(30) NOT NULL DEFAULT 'ORGANIC'
                          CHECK (source IN ('ORGANIC','REFERRAL','PAID_ADS','WORKSHOP','SAMPLING','WALK_IN')),
  referrer_customer_id  UUID REFERENCES customers(id),
  first_touch_campaign  VARCHAR(100),

  -- Status
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  gdpr_consent          BOOLEAN NOT NULL DEFAULT FALSE,
  consent_updated_at    TIMESTAMPTZ,

  -- Lifecycle
  lifecycle_state       VARCHAR(30) NOT NULL DEFAULT 'LEAD'
                          CHECK (lifecycle_state IN (
                            'LEAD','ENROLLED','ACTIVE_LEARNER','GRADUATE',
                            'SETUP','OPERATING_ALUMNI','CHAMPION','DORMANT'
                          )),
  lifecycle_updated_at  TIMESTAMPTZ DEFAULT NOW(),

  -- Timestamps
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
```

### 2.2 `customer_identities` — Multi-role trong Ecosystem

```sql
customer_identities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  identity_type   VARCHAR(30) NOT NULL
                    CHECK (identity_type IN (
                      'LEARNER','ALUMNI','ERP_USER',
                      'SUPPLY_ACCOUNT','SAMPLE_RECIPIENT','COMMUNITY_MEMBER'
                    )),
  status          VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                    CHECK (status IN ('ACTIVE','INACTIVE','PENDING')),
  activated_at    TIMESTAMPTZ,
  deactivated_at  TIMESTAMPTZ,
  metadata        JSONB,           -- flexible per identity_type
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (customer_id, identity_type)
)
```

### 2.3 `customer_learner_profile` — Thông tin học tập

```sql
customer_learner_profile (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL UNIQUE REFERENCES customers(id),

  -- GAS migration fields
  ma_hoc_sinh         VARCHAR(50) UNIQUE,        -- mã HS cũ từ GAS
  ma_lop              VARCHAR(50),
  ma_hoc_ky           VARCHAR(50),
  chi_nhanh           VARCHAR(100),

  -- Learning stats
  enrolled_at         DATE,
  expected_graduate   DATE,
  actual_graduate     DATE,
  total_tuition_paid  NUMERIC(15,2) DEFAULT 0,   -- tổng học phí đã thu
  tuition_remaining   NUMERIC(15,2) DEFAULT 0,   -- còn nợ
  attendance_count    INT DEFAULT 0,
  classification      VARCHAR(20),               -- Xếp Loại (Giỏi/Khá/TB)

  -- Counselor link
  counselor_id        UUID REFERENCES staff(id), -- NV Tư Vấn

  -- Learning mode
  learning_mode       VARCHAR(30)
                        CHECK (learning_mode IN ('OFFLINE','ONLINE','HYBRID')),

  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
```

### 2.4 `customer_alumni_profile` — Thông tin quán sau tốt nghiệp

```sql
customer_alumni_profile (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id           UUID NOT NULL UNIQUE REFERENCES customers(id),

  graduated_at          DATE NOT NULL,
  shop_name             VARCHAR(200),
  shop_address          TEXT,
  shop_province         VARCHAR(100),
  shop_opened_at        DATE,
  shop_status           VARCHAR(20) DEFAULT 'SETUP'
                          CHECK (shop_status IN ('SETUP','OPERATING','CLOSED','PAUSED')),

  -- Business metrics (updated via ERP sync)
  estimated_monthly_revenue  NUMERIC(15,2),
  product_categories         TEXT[],            -- danh mục đang kinh doanh

  -- Community
  community_tier        VARCHAR(20) DEFAULT 'MEMBER'
                          CHECK (community_tier IN ('MEMBER','ACTIVE','AMBASSADOR','CHAMPION')),
  last_community_activity  TIMESTAMPTZ,

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
```

### 2.5 `customer_erp_subscription` — Subscription ERP Wecha

```sql
customer_erp_subscription (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL REFERENCES customers(id),

  erp_tenant_id       UUID REFERENCES tenants(id),  -- ERP tenant của quán này
  plan_code           VARCHAR(50),                  -- STARTER|GROWTH|PRO
  plan_price_monthly  NUMERIC(12,2),
  started_at          DATE NOT NULL,
  expires_at          DATE,
  status              VARCHAR(20) DEFAULT 'ACTIVE'
                        CHECK (status IN ('ACTIVE','TRIAL','EXPIRED','CANCELLED')),

  -- Billing
  billing_cycle       VARCHAR(10) DEFAULT 'MONTHLY'
                        CHECK (billing_cycle IN ('MONTHLY','QUARTERLY','ANNUAL')),
  last_payment_at     TIMESTAMPTZ,
  total_paid_lifetime NUMERIC(15,2) DEFAULT 0,

  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
```

### 2.6 `customer_supply_account` — B2B Supply Account

```sql
customer_supply_account (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL UNIQUE REFERENCES customers(id),

  account_code        VARCHAR(50) UNIQUE,
  credit_limit        NUMERIC(15,2) DEFAULT 0,
  payment_term_days   INT DEFAULT 0,            -- NET 0, NET 7, NET 15...
  tier                VARCHAR(20) DEFAULT 'STANDARD'
                        CHECK (tier IN ('STANDARD','SILVER','GOLD','PLATINUM')),

  -- GMV tracking
  gmv_total           NUMERIC(18,2) DEFAULT 0,  -- tổng mua từ trước đến nay
  gmv_last_12m        NUMERIC(18,2) DEFAULT 0,  -- 12 tháng gần nhất
  gmv_last_3m         NUMERIC(15,2) DEFAULT 0,

  first_order_at      TIMESTAMPTZ,
  last_order_at       TIMESTAMPTZ,
  order_count_total   INT DEFAULT 0,

  preferred_categories TEXT[],                  -- NL hay mua: trà, cà phê, topping...
  assigned_sales_id   UUID REFERENCES staff(id),

  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
```

### 2.7 `customer_ltv_snapshot` — LTV Snapshot định kỳ

```sql
customer_ltv_snapshot (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id                 UUID NOT NULL REFERENCES customers(id),
  snapshot_date               DATE NOT NULL,

  -- Revenue streams
  learning_fees_paid          NUMERIC(15,2) DEFAULT 0,
  equipment_purchased         NUMERIC(15,2) DEFAULT 0,
  supply_total_gmv_12m        NUMERIC(15,2) DEFAULT 0,
  erp_subscription_value      NUMERIC(15,2) DEFAULT 0,   -- recurring/năm

  -- Cost
  marketing_spend_on_customer NUMERIC(15,2) DEFAULT 0,   -- CAC + retention spend

  -- Referral impact
  referrals_generated         INT DEFAULT 0,
  referral_value_attributed   NUMERIC(15,2) DEFAULT 0,   -- LTV của người được giới thiệu

  -- Totals
  ltv_cumulative              NUMERIC(18,2) DEFAULT 0,   -- tổng tích lũy thực tế
  ltv_projected_10y           NUMERIC(18,2),             -- dự báo mô hình

  segment                     VARCHAR(20),               -- CHAMPION|GROWING|AT_RISK|DORMANT

  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (customer_id, snapshot_date)
)
```

### 2.8 `customer_interaction_log` — Mọi Touchpoint

```sql
customer_interaction_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id),

  interaction_type VARCHAR(50) NOT NULL
                    CHECK (interaction_type IN (
                      'CALL','EMAIL','ZALO','WORKSHOP_ATTEND',
                      'SAMPLE_RECEIVED','ERP_LOGIN','SUPPLY_ORDER',
                      'PAYMENT','REFERRAL','COMPLAINT','COMMUNITY_POST'
                    )),
  channel         VARCHAR(30),   -- ZALO|EMAIL|PHONE|IN_PERSON|APP
  direction       VARCHAR(10) DEFAULT 'INBOUND'
                    CHECK (direction IN ('INBOUND','OUTBOUND','SYSTEM')),

  subject         VARCHAR(200),
  content         TEXT,
  outcome         VARCHAR(100),  -- CONVERTED|NO_RESPONSE|FOLLOW_UP|RESOLVED

  related_entity_type  VARCHAR(50),  -- 'supply_order'|'erp_ticket'|'lms_session'
  related_entity_id    UUID,

  staff_id        UUID REFERENCES staff(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
)

-- Index cho query timeline
CREATE INDEX idx_interaction_customer_time ON customer_interaction_log(customer_id, created_at DESC);
```

---

## 3. Customer Lifecycle States

### State Machine

```
LEAD → ENROLLED → ACTIVE_LEARNER → GRADUATE → SETUP → OPERATING_ALUMNI → CHAMPION
                                                              ↓
                                                         AT_RISK → DORMANT
```

### Chi tiết từng State

| State | Trigger vào | Trigger ra | Auto Action (n8n) | Revenue Impact |
|---|---|---|---|---|
| **LEAD** | Điền form / tham dự workshop / nhận sample | Đặt cọc khóa học | Zalo OA: chào mừng + brochure | 0 |
| **ENROLLED** | Thanh toán cọc / học phí lần 1 | Bắt đầu buổi học đầu tiên | Email xác nhận, cấp LMS account, assign tư vấn | Learning fee (partial) |
| **ACTIVE_LEARNER** | Check-in lớp học lần đầu | Hoàn thành 100% chương trình | LMS sync điểm danh, Zalo nhắc lịch học | Learning fee (full) |
| **GRADUATE** | Mark tốt nghiệp trong LMS | Ký hợp đồng mở quán / đặt equipment | n8n: tạo alumni profile, invite community Zalo | Equipment upsell |
| **SETUP** | Ký hợp đồng mở quán | Quán open (alumni_profile.shop_opened_at set) | Zalo checklist mở quán, offer ERP trial | ERP trial, NL trial |
| **OPERATING_ALUMNI** | shop_status = OPERATING | LTV > 50M + referrals ≥ 2 → CHAMPION; hoặc inactive > 3m → AT_RISK | Monthly supply reminder, ERP tip email | Supply GMV + ERP recurring |
| **CHAMPION** | LTV > 50M, supply regular, ERP active, referrals ≥ 2 | Vẫn giữ trừ khi inactive > 6m | VIP Zalo group invite, early access offer | Highest LTV, referral multiplier |
| **AT_RISK** | Inactive > 3 tháng (no order, no ERP login) | Respond campaign → back OPERATING | n8n: win-back sequence Zalo + call task tạo cho sales | Revenue declining |
| **DORMANT** | Inactive > 6 tháng sau AT_RISK | Manually reactivate hoặc archive | n8n: final win-back email + flag cho C5 review | ~0, cần intervention |

---

## 4. LTV Metrics per Customer

### Công thức tính LTV Cumulative

```
ltv_cumulative =
    learning_fees_paid
  + equipment_purchased
  + supply_total_gmv_all_time × margin_supply   -- margin ~25-35%
  + erp_subscription_value                      -- tổng subscription đã thu
  + referral_value_attributed × 0.2             -- 20% credited từ referred customers
  - marketing_spend_on_customer
```

### LTV Projected 10 năm (mô hình đơn giản)

```
ltv_projected_10y =
    ltv_cumulative
  + (gmv_last_12m × margin_supply × years_remaining)  -- supply stream
  + (erp_monthly × 12 × years_remaining)              -- ERP stream
  + (referrals_generated × avg_referral_ltv × 0.2)    -- referral attribution
```

### Snapshot Schedule
- Chạy n8n job vào ngày 1 hàng tháng
- Insert 1 record vào `customer_ltv_snapshot` với snapshot_date = last day of month
- Tính toán lại `segment` theo ngưỡng segment (xem mục 5)

---

## 5. Customer Segmentation

| Segment | Điều kiện | Action mặc định |
|---|---|---|
| **CHAMPION** | ltv_cumulative > 50M VND AND supply_total_gmv_12m > 0 AND erp_status = ACTIVE AND referrals_generated ≥ 2 | VIP treatment, co-marketing, early access |
| **GROWING** | ltv_cumulative 20-50M VND AND số revenue stream active ≥ 2 | Upsell ERP Pro, push supply tier GOLD |
| **AT_RISK** | Không có interaction > 90 ngày OR single revenue stream | Win-back campaign Zalo + sales call task |
| **DORMANT** | Không có interaction > 180 ngày sau AT_RISK | Final win-back, nếu không respond → archive |

### Logic tính `segment` (chạy hàng tháng)

```sql
-- Cập nhật segment trong ltv_snapshot
CASE
  WHEN ltv_cumulative > 50000000
   AND gmv_last_12m > 0
   AND erp_status = 'ACTIVE'
   AND referrals_generated >= 2
  THEN 'CHAMPION'

  WHEN ltv_cumulative BETWEEN 20000000 AND 50000000
   AND active_stream_count >= 2
  THEN 'GROWING'

  WHEN days_since_last_interaction > 180
  THEN 'DORMANT'

  WHEN days_since_last_interaction > 90
  THEN 'AT_RISK'

  ELSE 'GROWING'
END AS segment
```

---

## 6. Data Integration Points

| Source System | Customer 360 Field | Update Trigger |
|---|---|---|
| LMS (Incubator) | `learner_profile.attendance_count`, `last_learning_activity` | Webhook mỗi buổi học check-in |
| LMS (Tốt nghiệp) | `lifecycle_state = GRADUATE`, `actual_graduate` | Event `course.completed` |
| Supply Portal (B2B) | `supply_account.gmv_last_12m`, `last_order_at`, `order_count_total` | Webhook `order.confirmed` |
| ERP Wecha | `erp_subscription.status`, `last_payment_at`, `total_paid_lifetime` | Billing event monthly |
| ERP Wecha | `alumni_profile.shop_status` (via tenant activity) | Daily sync: last login date |
| Workshop/Sampling | `customer_identities` type = SAMPLE_RECIPIENT, `interaction_log` | Event `workshop.attended`, `sample.dispatched` |
| Workshop/Sampling | Conversion tracking: did customer enroll within 90 days? | n8n: daily check `marketing_sample_log` vs `enrolled_at` |
| Marketing Campaign | `interaction_log` type = EMAIL/ZALO, `first_touch_campaign` | Campaign webhook |
| Referral | `referrer_customer_id` set on new customer, `referrals_generated++` | Event `customer.created` với referral_code |
| GAS Migration | `learner_profile.ma_hoc_sinh`, tất cả fields cũ | One-time ETL script |

### Conversion Tracking — Sample → Enrolled

- `marketing_sample_log (customer_id, dispatched_at, campaign_id)`
- `workshop_attendance (customer_id, attended_at, event_id)`
- n8n job hàng ngày: với mỗi SAMPLE_RECIPIENT, kiểm tra trong 90 ngày kế tiếp có `identity_type = LEARNER` không → ghi `converted = true` + delta vào campaign report.
- Permission cần: `marketing.workshop.read`, `marketing.sample.read`, `customers.read`

---

## 7. API Endpoints (Spec, không code chi tiết)

### GET `/customers/:id/360`
Trả về full profile bao gồm: master identity, tất cả active identities, learner/alumni/erp/supply profile, ltv_snapshot mới nhất, segment hiện tại.

**Response structure:**
```json
{
  "customer": { ...master fields },
  "identities": [...],
  "profiles": {
    "learner": { ... },
    "alumni": { ... },
    "erp_subscription": { ... },
    "supply_account": { ... }
  },
  "ltv": { ...latest snapshot },
  "segment": "CHAMPION"
}
```

### GET `/customers/:id/ltv`
Trả về `customer_ltv_snapshot` theo thời gian (time series), dùng cho biểu đồ tăng trưởng LTV.

Query params: `?from=2025-01&to=2026-04`

### GET `/customers/:id/timeline`
Trả về `customer_interaction_log` theo thứ tự mới nhất trước, hỗ trợ phân trang.

Query params: `?page=1&limit=20&type=SUPPLY_ORDER`

### POST `/customers/:id/interaction`
Log một touchpoint mới. Staff dùng khi gọi điện, gặp trực tiếp.

**Body:** `{ interaction_type, channel, direction, subject, content, outcome, related_entity_type?, related_entity_id? }`

### GET `/customers/segment/:segment`
Lấy danh sách customer theo segment (CHAMPION / GROWING / AT_RISK / DORMANT).

Query params: `?page=1&limit=50`

### POST `/customers/:id/lifecycle`
Thay đổi lifecycle_state. Ghi log + trigger n8n webhook tương ứng.

**Body:** `{ new_state, reason, staff_id }`

---

## 8. Privacy & Compliance

### Consent Management

- Trường `gdpr_consent` và `consent_updated_at` bắt buộc trên mọi `customers` record.
- Khi học viên đăng ký → hiển thị consent form, ghi `gdpr_consent = true` kèm timestamp.
- Email marketing / Zalo OA chỉ gửi nếu `gdpr_consent = true`.
- Mỗi lần consent update → append vào `customer_interaction_log` với `interaction_type = 'CONSENT_UPDATE'`.

### Data Retention Policy

| Loại dữ liệu | Retention | Sau khi expire |
|---|---|---|
| Master identity (customers) | Vô thời hạn nếu còn active | Archive sau 7 năm DORMANT |
| Interaction log | 5 năm | Xóa hoặc anonymize |
| LTV snapshot | 10 năm | Archive cold storage |
| Marketing log | 3 năm | Xóa |

### Right-to-Delete Flow (GDPR)

1. Customer gửi yêu cầu xóa (email / form).
2. Staff tạo ticket, assign cho C5 Data Owner.
3. Kiểm tra: nếu còn active subscription (ERP/supply) → không thể xóa ngay, thông báo.
4. Nếu đủ điều kiện xóa:
   - Anonymize `customers`: replace name/phone/email bằng `DELETED_<uuid>`.
   - Xóa `customer_interaction_log` entries.
   - Giữ `customer_ltv_snapshot` dạng anonymized cho báo cáo tài chính (bắt buộc theo luật kế toán VN).
5. Ghi log anonymization vào audit_log với timestamp + staff_id thực hiện.

### Access Control

- `customers.*` — Sales, C5 team
- `customer_ltv_snapshot.*` — C5, C1 (Finance read-only)
- `customer_interaction_log.write` — Sales, CS staff
- `marketing.sample.*`, `marketing.workshop.*` — Marketing team, C2/C3
- `customer_erp_subscription.*` — C1, C6 (ERP team)
- `customer_supply_account.*` — C1, C2 (Supply team)
- PII fields (phone, email, dob) — mask trong log, chỉ full access với role `customer.pii.read`

---

## Phụ lục — Migration từ GAS

### Mapping GAS → Customer 360

| GAS Field | Customer 360 Field |
|---|---|
| Mã HS | `learner_profile.ma_hoc_sinh` |
| Họ Tên | `customers.display_name` |
| Ngày Sinh | `customers.date_of_birth` |
| Giới Tính | `customers.gender` |
| Địa Chỉ | `customers.address` |
| SĐT | `customers.phone` |
| Email | `customers.email` |
| Mã Lớp | `learner_profile.ma_lop` |
| Mã HK | `learner_profile.ma_hoc_ky` |
| Chi Nhánh | `learner_profile.chi_nhanh` |
| NV Tư Vấn | `learner_profile.counselor_id` (join với staff) |
| Tổng HP Thu | `learner_profile.total_tuition_paid` |
| Còn Lại | `learner_profile.tuition_remaining` |
| Số CC | `learner_profile.attendance_count` |
| Xếp Loại | `learner_profile.classification` |
| Nguồn | `customers.source` (cần normalize về enum) |
| Ghi Chú | `learner_profile.notes` |
| Trạng thái KD | Map sang `lifecycle_state` theo rule riêng |

### ETL Checklist
- [ ] De-duplicate theo phone + email trước khi import
- [ ] Normalize `gender` (Nam→MALE, Nữ→FEMALE)
- [ ] Normalize `source` GAS → enum ORGANIC/REFERRAL/PAID_ADS/WALK_IN
- [ ] Assign `lifecycle_state` dựa trên Trạng Thái GAS
- [ ] Tạo `customer_identities` record với `identity_type = LEARNER` cho mọi HOC_SINH
- [ ] Tạo `customer_ltv_snapshot` khởi tạo từ HocSinhStats

---

*File này là spec design — không phải migration script thực tế. Mọi thay đổi schema phải qua ADR review trước khi implement.*
