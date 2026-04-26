---
id: BIZ-004
title: Customer 360 — Hồ Sơ Khách Hàng Toàn Diện
category: business-model
tags: [customer-360, CRM, lifetime-value, alumni, multi-identity]
source: C5-CUSTOMER-360-SPEC.md
related: [SOP-005, BIZ-001, BIZ-005]
embedding_ready: true
confidentiality: internal
---

## 1. Triết Lý Customer 360

### Vấn Đề Cốt Lõi

Trong mô hình Wecha Ecosystem, cùng một cá nhân theo thời gian có thể:
1. Là **học viên Incubator** → đóng học phí
2. Tốt nghiệp → trở thành **alumni** vận hành quán
3. Dùng **ERP Wecha** → trả license fee hàng tháng
4. Đặt **nguyên liệu B2B** → doanh thu recurring
5. Giới thiệu **học viên mới** → referral commission
6. Tham gia **cộng đồng alumni** → cross-sell

**Nếu tách riêng từng DB:** Không tính được **LTV thực**, không phát hiện **at-risk customer**, không trigger **upsell đúng lúc**.

**Giải pháp:** 1 master identity + nhiều profile = Customer 360

## 2. Lifecycle States

```
LEAD → ENROLLED → ACTIVE_LEARNER → GRADUATE → SETUP → OPERATING_ALUMNI → CHAMPION
                                                         ↓
                                                    AT_RISK → DORMANT
```

| State | Trigger | Action (n8n) | Revenue Stream |
|-------|---------|---|---|
| LEAD | Form / Workshop | Zalo chào mừng | 0 |
| ENROLLED | Thanh toán cọc | Email xác nhận, assign tư vấn | Learning fee (partial) |
| ACTIVE_LEARNER | Check-in lớp đầu | Zalo nhắc lịch | Learning fee (full) |
| GRADUATE | Mark tốt nghiệp | Auto create alumni profile | Equipment upsell |
| SETUP | Ký HĐ mở quán | Checklist mở quán offer trial | ERP + Supply trial |
| OPERATING_ALUMNI | Quán open + orders | Monthly supply reminder | Supply GMV + ERP |
| CHAMPION | LTV > 50M, 2+ referral | VIP group, early access | Highest LTV |
| AT_RISK | Inactive > 3m | Win-back campaign | Declining |
| DORMANT | Inactive > 6m | Final win-back / archive | ~0 |

## 3. Master Identity: customers Table

```sql
CREATE TABLE customers (
  id                    UUID PRIMARY KEY,
  display_name          VARCHAR(200) NOT NULL,
  phone                 VARCHAR(20) UNIQUE,
  email                 VARCHAR(255) UNIQUE,
  
  -- Acquisition
  source                VARCHAR(30)  -- ORGANIC|REFERRAL|PAID_ADS|WORKSHOP|WALK_IN
  referrer_customer_id  UUID REFERENCES customers(id),
  
  -- Lifecycle
  lifecycle_state       VARCHAR(30)  -- LEAD|ENROLLED|ACTIVE_LEARNER|...
  lifecycle_updated_at  TIMESTAMPTZ,
  
  created_at            TIMESTAMPTZ,
  updated_at            TIMESTAMPTZ
);
```

## 4. Multi-Identity Model: customer_identities

```sql
CREATE TABLE customer_identities (
  id                UUID PRIMARY KEY,
  customer_id       UUID NOT NULL REFERENCES customers(id),
  
  identity_type     VARCHAR(30) NOT NULL
                    CHECK (identity_type IN (
                      'LEARNER','ALUMNI','ERP_USER',
                      'SUPPLY_ACCOUNT','SAMPLE_RECIPIENT','COMMUNITY_MEMBER'
                    )),
  
  status            VARCHAR(20)  -- ACTIVE|INACTIVE|PENDING
  activated_at      TIMESTAMPTZ,
  metadata          JSONB,       -- flexible per type
  created_at        TIMESTAMPTZ,
  
  UNIQUE(customer_id, identity_type)
);
```

**Ví dụ:** Một customer có 4 identities:
- LEARNER (completed K001)
- ALUMNI (shop open 2024)
- ERP_USER (subscription active)
- SUPPLY_ACCOUNT (GMV 2B+)

## 5. Profile Tables (Specialized)

### learner_profile
```sql
-- Learning stats: ma_hoc_sinh, ma_lop, enrollment_date, graduation_date, tuition_paid
```

### alumni_profile
```sql
-- Shop info: shop_name, opened_at, estimated_revenue, community_tier (MEMBER|ACTIVE|AMBASSADOR|CHAMPION)
```

### erp_subscription
```sql
-- Billing: plan_code, monthly_fee, started_at, total_paid_lifetime
```

### supply_account
```sql
-- B2B: account_code, credit_limit, gmv_total, gmv_last_12m, tier (STANDARD|SILVER|GOLD|PLATINUM)
```

## 6. LTV Calculation

### Công Thức

```
ltv_cumulative = 
    learning_fees_paid
  + equipment_purchased
  + supply_gmv_all_time × margin_supply      (25-35%)
  + erp_subscription_value
  + referral_value_attributed × 0.2           (20%)
  - marketing_spend_on_customer
```

### Snapshot Monthly (n8n)

```sql
INSERT INTO customer_ltv_snapshot (
  customer_id, snapshot_date,
  learning_fees_paid, equipment_purchased,
  supply_total_gmv_12m, erp_subscription_value,
  ltv_cumulative, segment
)
-- tính toán hàng tháng, trend analysis qua 12 tháng
```

## 7. Segmentation

| Segment | Điều Kiện | Action |
|---------|-----------|--------|
| **CHAMPION** | LTV > 50M + supply active + ERP active + referrals ≥ 2 | VIP treatment, co-marketing |
| **GROWING** | LTV 20-50M + 2+ revenue stream | Upsell ERP Pro, push GOLD tier |
| **AT_RISK** | No interaction > 90 days | Win-back campaign |
| **DORMANT** | No interaction > 180 days | Final win-back / archive |

## 8. Integration Points

| Source | Update Trigger | Field Updated |
|--------|---|---|
| LMS | Attendance check-in | last_learning_activity |
| LMS | Grade submit | grade_transcript_updated_at |
| LMS | Course completed | lifecycle_state = GRADUATE |
| Supply Portal | Order placed | gmv_last_12m, last_order_at |
| ERP | Monthly billing | erp_subscription status |
| Workshop | Attendance | interaction_log |
| Marketing | Campaign send | first_touch_campaign |
| Referral | New customer | referrer_customer_id |

## 9. Consent & Privacy

### GDPR Compliance
```sql
gdpr_consent          BOOLEAN NOT NULL DEFAULT FALSE
consent_updated_at    TIMESTAMPTZ

-- Email marketing ONLY nếu gdpr_consent = true
-- Zalo OA follow ONLY nếu consent + phone registered
```

### Right-to-Delete
```
Customer request → C5 review → Check active subscription
→ Anonymize customers (name/phone/email)
→ Keep ltv_snapshot (audit requirement)
→ Ghi audit_log
```

## 10. API Endpoints

| Endpoint | Mô Tả |
|----------|-------|
| `GET /customers/:id/360` | Full profile + all identities + LTV + segment |
| `GET /customers/:id/ltv` | Time series LTV 12 tháng |
| `GET /customers/:id/timeline` | Interaction log (CALL, EMAIL, ORDER, ...) |
| `POST /customers/:id/interaction` | Log touchpoint mới |
| `GET /customers/segment/:segment` | List customers per segment |
| `POST /customers/:id/lifecycle` | Change state + trigger workflow |

---

*Note: Customer 360 là nền tảng của LTV, Alumni Profile, Supply Account, Referral Program. Feature này launch Sprint 4.*
