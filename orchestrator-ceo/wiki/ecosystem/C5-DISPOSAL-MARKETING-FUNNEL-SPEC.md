# C5-DISPOSAL-MARKETING-FUNNEL-SPEC

**Owner:** C5 CEO People & Ecosystem
**ADR Reference:** ADR-003 — Disposal Outlets & Marketing Funnel
**Status:** APPROVED
**Created:** 2026-04-21
**Liên quan:** C4 Finance (cost allocation), C7 Automation (n8n), C8 LMS (training inventory)

---

## 1. Overview — Waste-to-Marketing Philosophy

### Vấn đề cốt lõi

Trong quy trình đào tạo F&B, mỗi buổi học sản xuất ra bán thành phẩm (BTP) — bánh, nguyên liệu pha chế, sản phẩm thực hành. Sau session kết thúc, lượng BTP còn dư bắt buộc phải xử lý trong ngày vì shelf life ngắn.

**Nếu chỉ huỷ (waste):** toàn bộ chi phí nguyên liệu đổ đi, không thu lại giá trị nào.

**Nếu tận dụng đúng cách:** cùng một lượng BTP đó có thể:
- Tạo trải nghiệm thực tế cho khách hàng tiềm năng (zero-cost sampling)
- Xây dựng community (học viên mang về chia sẻ)
- Tạo đầu mối bán nguyên liệu cho alumni đang mở quán
- Tăng tỷ lệ chuyển đổi đăng ký khóa học mới

### Opportunity Cost vs. Zero-Cost Marketing

```
Chi phí nguyên liệu BTP đã bỏ ra = SUNK COST dù xử lý theo cách nào
Nếu huỷ      → 0 lợi ích
Nếu sampling  → potential LTV cao hơn nhiều lần so với chi phí tăng thêm (= 0)
```

Điều này tạo ra triết lý: **"Mỗi gam BTP dư là một cơ hội marketing zero-marginal-cost."**

### Vòng đời BTP (Semi-Finished Lifecycle)

```
Sản xuất trong session
    → Dùng trong bài học (primary use)
    → Còn dư sau session
    → Shelf life check (< 24h hoặc hết hạn hôm nay)
    → Instructor / Warehouse Keeper quyết định outlet
    → Log training_disposal
    → Nếu marketing outlet → track conversion
    → Cập nhật campaign KPI
```

---

## 2. Disposal Flow Diagram

```
training_semi_finished_stock (expires_at approaching)
    → ALERT: Shelf life < 24h / expires_at = today
    → Instructor / Warehouse Keeper quyết định outlet:

    ┌─────────────────────────────────────────────────────────────────┐
    │                    5 DISPOSAL OUTLETS                           │
    │                  (tất cả trong KHO TRAINING)                    │
    ├─────────────────────┬───────────────────────────────────────────┤
    │ NON-MARKETING       │ MARKETING FUNNEL                          │
    ├──────────┬──────────┼────────────┬─────────────┬───────────────┤
    │ WASTE_   │ STAFF_   │ STUDENT_   │ CUSTOMER_   │ WORKSHOP_     │
    │ EXPIRED  │ CONSUMP- │ TAKEHOME   │ SAMPLING    │ TASTING       │
    │          │ TION     │            │             │               │
    │ Huỷ thật │ NV dùng  │ HV mang về │ Khách thử   │ Workshop bán  │
    │          │ miễn phí │ (tracking) │ (tracking)  │ khóa / NL     │
    ├──────────┼──────────┼────────────┼─────────────┼───────────────┤
    │ training │ staff_   │ training_  │ marketing_  │ marketing_    │
    │ _expense │ benefit  │ expense +  │ expense     │ expense +     │
    │ 100%     │ 100%     │ marketing_ │ 100%        │ event revenue │
    │          │          │ expense    │             │ (offset)      │
    └──────────┴──────────┴────────────┴─────────────┴───────────────┘
                                │
                    [Conversion Tracking]
                                │
                    ┌───────────▼───────────┐
                    │   marketing_sample_   │
                    │   log / workshop_     │
                    │   attendance          │
                    └───────────┬───────────┘
                                │
                    N7 → N30 → N90 followup
                                │
                    Customer 360 conversion update
```

---

## 3. Full Schema PostgreSQL-style

### 3.1 training_disposal

Log mỗi lần xử lý BTP từ kho training.

```sql
CREATE TABLE training_disposal (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    semi_finished_stock_id  UUID NOT NULL REFERENCES training_semi_finished_stock(id),
    semi_finished_id        UUID NOT NULL REFERENCES training_semi_finished(id),
    batch_code              VARCHAR(100),
    quantity                DECIMAL(12,4) NOT NULL,
    unit                    VARCHAR(20) NOT NULL,

    disposal_type           VARCHAR(30) NOT NULL
                            CHECK (disposal_type IN (
                                'WASTE_EXPIRED',
                                'STAFF_CONSUMPTION',
                                'STUDENT_TAKEHOME',
                                'CUSTOMER_SAMPLING',
                                'WORKSHOP_TASTING'
                            )),
    disposal_date           DATE NOT NULL DEFAULT CURRENT_DATE,
    disposed_by             UUID NOT NULL REFERENCES users(id),
    notes                   TEXT,

    -- Cost allocation
    material_cost           DECIMAL(15,4) NOT NULL DEFAULT 0,
    training_expense_amount DECIMAL(15,4) NOT NULL DEFAULT 0,
    marketing_expense_amount DECIMAL(15,4) NOT NULL DEFAULT 0,
    staff_benefit_amount    DECIMAL(15,4) NOT NULL DEFAULT 0,

    -- Recipient (bắt buộc cho 3 outlet marketing)
    recipient_type          VARCHAR(20)
                            CHECK (recipient_type IN (
                                'LEARNER','ALUMNI','PROSPECT',
                                'STAFF','WALK_IN', NULL
                            )),
    recipient_customer_id   UUID REFERENCES customers(id),
    recipient_name          VARCHAR(200),
    recipient_phone         VARCHAR(20),

    -- Campaign / event link
    marketing_campaign_id   UUID REFERENCES marketing_campaign(id),
    workshop_id             UUID REFERENCES marketing_workshop(id),

    tenant_id               UUID NOT NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Guardrail: cost reconciliation
    CONSTRAINT cost_reconcile CHECK (
        ABS((training_expense_amount + marketing_expense_amount + staff_benefit_amount)
            - material_cost) < 0.01
    )
);

CREATE INDEX idx_disposal_type        ON training_disposal(disposal_type);
CREATE INDEX idx_disposal_date        ON training_disposal(disposal_date);
CREATE INDEX idx_disposal_campaign    ON training_disposal(marketing_campaign_id);
CREATE INDEX idx_disposal_tenant      ON training_disposal(tenant_id);
```

### 3.2 marketing_workshop

Sự kiện workshop sử dụng BTP từ kho training.

```sql
CREATE TABLE marketing_workshop (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title                   VARCHAR(300) NOT NULL,
    description             TEXT,
    scheduled_date          DATE NOT NULL,
    scheduled_time          TIME NOT NULL,
    duration_minutes        INT DEFAULT 120,
    venue                   VARCHAR(500),
    max_attendees           INT,
    actual_attendees        INT DEFAULT 0,
    entry_fee               DECIMAL(12,2) DEFAULT 0,  -- 0 = miễn phí
    total_revenue           DECIMAL(15,4) DEFAULT 0,

    -- Mục tiêu
    goal_course_registrations INT DEFAULT 0,
    goal_supply_customers     INT DEFAULT 0,

    -- BTP đã dùng (flexible list)
    semi_finished_used      JSONB DEFAULT '[]',
    -- format: [{"id": uuid, "batch_code": "...", "qty": 5.0, "unit": "kg", "cost": 150000}]

    total_ingredient_cost   DECIMAL(15,4) DEFAULT 0,
    total_marketing_cost    DECIMAL(15,4) DEFAULT 0,  -- venue, materials, etc.
    total_cost              DECIMAL(15,4) GENERATED ALWAYS AS
                            (total_ingredient_cost + total_marketing_cost) STORED,

    -- Post-event
    is_followup_sent        BOOLEAN DEFAULT FALSE,
    followup_sent_at        TIMESTAMPTZ,
    notes                   TEXT,

    organizer_id            UUID NOT NULL REFERENCES users(id),
    tenant_id               UUID NOT NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 3.3 workshop_attendance

Danh sách người tham dự workshop, track conversion.

```sql
CREATE TABLE workshop_attendance (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workshop_id             UUID NOT NULL REFERENCES marketing_workshop(id),

    -- Người tham dự (có thể chưa có customer record)
    customer_id             UUID REFERENCES customers(id),
    name                    VARCHAR(200) NOT NULL,
    phone                   VARCHAR(20),
    email                   VARCHAR(200),
    source                  VARCHAR(30)
                            CHECK (source IN (
                                'WALK_IN','STUDENT_REFERRAL',
                                'SOCIAL_ADS','ZALO_OA','DIRECT'
                            )),
    registered_at           TIMESTAMPTZ DEFAULT now(),
    checked_in              BOOLEAN DEFAULT FALSE,
    checked_in_at           TIMESTAMPTZ,

    -- Conversion tracking
    conversion_status       VARCHAR(30) DEFAULT 'NO_ACTION'
                            CHECK (conversion_status IN (
                                'NO_ACTION','INTERESTED',
                                'ENROLLED_COURSE','SUPPLY_ORDER_PLACED','CONVERTED'
                            )),
    enrolled_course_id      UUID,  -- FK lms.courses
    first_supply_order_id   UUID,  -- FK supply_orders
    conversion_date         DATE,
    conversion_value        DECIMAL(15,4) DEFAULT 0,
    conversion_note         TEXT,

    -- Follow-up
    followup_sent           BOOLEAN DEFAULT FALSE,
    followup_sent_at        TIMESTAMPTZ,
    followup_channel        VARCHAR(20)
                            CHECK (followup_channel IN ('ZALO_OA','EMAIL','PHONE')),

    tenant_id               UUID NOT NULL
);

CREATE INDEX idx_attendance_workshop  ON workshop_attendance(workshop_id);
CREATE INDEX idx_attendance_customer  ON workshop_attendance(customer_id);
CREATE INDEX idx_attendance_convert   ON workshop_attendance(conversion_status);
```

### 3.4 marketing_sample_log

Log sample giao tay (STUDENT_TAKEHOME, CUSTOMER_SAMPLING).

```sql
CREATE TABLE marketing_sample_log (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    disposal_id             UUID NOT NULL REFERENCES training_disposal(id),
    semi_finished_id        UUID NOT NULL REFERENCES training_semi_finished(id),
    quantity                DECIMAL(12,4) NOT NULL,
    unit                    VARCHAR(20) NOT NULL,

    -- Người nhận
    recipient_type          VARCHAR(20) NOT NULL
                            CHECK (recipient_type IN (
                                'LEARNER','ALUMNI','PROSPECT','WALK_IN'
                            )),
    customer_id             UUID REFERENCES customers(id),
    recipient_name          VARCHAR(200) NOT NULL,
    recipient_phone         VARCHAR(20) NOT NULL,
    recipient_email         VARCHAR(200),
    sampled_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    location                VARCHAR(300),  -- tại trường / điểm bán / sự kiện
    staff_id                UUID NOT NULL REFERENCES users(id),

    -- Campaign link
    campaign_id             UUID REFERENCES marketing_campaign(id),

    -- Conversion tracking
    conversion_status       VARCHAR(30) DEFAULT 'NO_ACTION'
                            CHECK (conversion_status IN (
                                'NO_ACTION','INTERESTED','ENROLLED','SUPPLY_ORDERED'
                            )),
    conversion_date         DATE,
    conversion_value        DECIMAL(15,4) DEFAULT 0,

    -- Follow-up timeline
    n7_followup_done        BOOLEAN DEFAULT FALSE,
    n30_followup_done       BOOLEAN DEFAULT FALSE,
    n90_followup_done       BOOLEAN DEFAULT FALSE,

    tenant_id               UUID NOT NULL
);

CREATE INDEX idx_sample_disposal      ON marketing_sample_log(disposal_id);
CREATE INDEX idx_sample_customer      ON marketing_sample_log(customer_id);
CREATE INDEX idx_sample_campaign      ON marketing_sample_log(campaign_id);
CREATE INDEX idx_sample_n7            ON marketing_sample_log(n7_followup_done)
                                       WHERE n7_followup_done = FALSE;
```

### 3.5 marketing_campaign

Theo dõi hiệu quả toàn bộ chiến dịch marketing qua disposal.

```sql
CREATE TABLE marketing_campaign (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                    VARCHAR(300) NOT NULL,
    campaign_type           VARCHAR(30) NOT NULL
                            CHECK (campaign_type IN (
                                'SAMPLE','WORKSHOP','REFERRAL','PAID_ADS','ORGANIC'
                            )),
    start_date              DATE NOT NULL,
    end_date                DATE,
    target_conversions      INT DEFAULT 0,
    total_budget            DECIMAL(15,4) DEFAULT 0,
    actual_spend            DECIMAL(15,4) DEFAULT 0,

    -- KPI (auto-updated by n8n hoặc trigger)
    total_recipients        INT DEFAULT 0,
    total_conversions       INT DEFAULT 0,
    conversion_rate         DECIMAL(8,4) DEFAULT 0,  -- %
    total_revenue_generated DECIMAL(15,4) DEFAULT 0,
    roi                     DECIMAL(10,4) DEFAULT 0, -- revenue / spend

    status                  VARCHAR(20) DEFAULT 'DRAFT'
                            CHECK (status IN ('DRAFT','ACTIVE','PAUSED','COMPLETED')),

    owner_id                UUID NOT NULL REFERENCES users(id),
    tenant_id               UUID NOT NULL,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 4. Cost Allocation Rules (C4 Finance)

### Bảng phân bổ chi phí

| Disposal Type | training_expense | marketing_expense | staff_benefit | Ghi chú |
|---------------|:----------------:|:-----------------:|:-------------:|---------|
| WASTE_EXPIRED | 100% | 0% | 0% | Huỷ thật, không cứu được |
| STAFF_CONSUMPTION | 0% | 0% | 100% | HR benefit (phúc lợi NV) |
| STUDENT_TAKEHOME | 50% | 50% | 0% | HV = đã mua khóa, có attribution |
| CUSTOMER_SAMPLING | 0% | 100% | 0% | Pure marketing prospecting |
| WORKSHOP_TASTING | 0% | 100% | 0% | Event marketing, có offset ticket |

### Workshop có ticket fee — offset công thức

```
net_marketing_cost = ingredient_cost + venue_cost - ticket_revenue

Nếu net_marketing_cost < 0:
    → Event tự hoà vốn, ghi marketing_expense = 0
    → Surplus ghi vào event_revenue
```

### Công thức tính chi phí từng lần disposal

```
material_cost = (quantity / batch_qty) × batch_production_cost

training_expense_amount  = material_cost × training_pct / 100
marketing_expense_amount = material_cost × marketing_pct / 100
staff_benefit_amount     = material_cost × staff_pct / 100

-- Ràng buộc bắt buộc:
training_expense_amount + marketing_expense_amount + staff_benefit_amount = material_cost
```

### Mapping disposal_type → tỷ lệ (dùng trong service layer)

```typescript
const DISPOSAL_COST_RULES = {
  WASTE_EXPIRED:       { training: 100, marketing:   0, staff:   0 },
  STAFF_CONSUMPTION:   { training:   0, marketing:   0, staff: 100 },
  STUDENT_TAKEHOME:    { training:  50, marketing:  50, staff:   0 },
  CUSTOMER_SAMPLING:   { training:   0, marketing: 100, staff:   0 },
  WORKSHOP_TASTING:    { training:   0, marketing: 100, staff:   0 },
};
```

---

## 5. Conversion Tracking Flow

### 5.1 STUDENT_TAKEHOME / CUSTOMER_SAMPLING

```
Day 0 — Tạo record:
  ├─ Log training_disposal (disposal_type = STUDENT_TAKEHOME | CUSTOMER_SAMPLING)
  ├─ Tạo marketing_sample_log
  ├─ Lookup customer theo recipient_phone:
  │    ├─ Tồn tại → link customer_id
  │    └─ Không tồn tại → auto-create customer (type = PROSPECT)
  │         + tạo customer_identity (identity_type = SAMPLE_RECIPIENT)
  └─ Link vào marketing_campaign nếu có

Day 7 — n8n trigger (n7_followup_done = false):
  ├─ Gửi Zalo OA: "Bạn thấy sản phẩm mẫu thế nào? Wecha có khóa học..."
  ├─ Ghi followup_sent_at
  └─ Update n7_followup_done = true

Day 30 — n8n trigger (n30_followup_done = false):
  ├─ Check conversion_status:
  │    ├─ ENROLLED | SUPPLY_ORDERED → mark CONVERTED, ghi conversion_date
  │    └─ NO_ACTION | INTERESTED → gửi offer (discount khóa / NL bundle)
  └─ Update n30_followup_done = true

Day 90 — n8n trigger (n90_followup_done = false):
  ├─ Final conversion check
  ├─ Update n90_followup_done = true
  └─ Aggregate vào campaign KPI:
       total_conversions++
       conversion_rate = total_conversions / total_recipients
       total_revenue_generated += conversion_value
       roi = total_revenue_generated / actual_spend
```

### 5.2 WORKSHOP_TASTING

```
Trước event:
  ├─ Tạo marketing_workshop record
  ├─ Tạo registration form (workshop_attendance pre-register)
  ├─ Gửi reminder Zalo OA trước 1 ngày
  └─ Log BTP dự kiến dùng (semi_finished_used JSONB)

Ngày event:
  ├─ Check-in attendance (checked_in = true, checked_in_at = now())
  ├─ Log thực tế training_disposal (WORKSHOP_TASTING)
  │    → Tạo marketing_sample_log cho từng người tham dự
  └─ Tổng kết: actual_attendees = count(checked_in = true)

Post event — Day 1:
  ├─ Gửi message "Cảm ơn đã tham dự" qua Zalo OA
  └─ is_followup_sent = true

Post event — Day 7:
  ├─ Gửi offer: "Đăng ký khóa học với ưu đãi 10% cho người đã dự workshop"
  └─ Update workshop_attendance.followup_sent = true

Post event — Day 30:
  ├─ Check conversion_status từng người:
  │    ENROLLED_COURSE → ghi enrolled_course_id, conversion_value = học phí
  │    SUPPLY_ORDER_PLACED → ghi first_supply_order_id, conversion_value = order total
  └─ Cập nhật marketing_workshop:
       actual_attendees
       total_revenue = Σ(entry_fee) + Σ(conversion_value)

Guardrail:
  → Phải log đầy đủ attendance trong 48h sau event
  → Sau 48h chưa log → alert TRAINING_WAREHOUSE_KEEPER + organizer_id
```

### 5.3 Customer 360 — Conversion Timeline

```
Đối tượng khách hàng trong hệ thống:

┌──────────────────┬─────────────────────────────────────────────┐
│ Customer Type    │ Mô tả                                       │
├──────────────────┼─────────────────────────────────────────────┤
│ LEARNER          │ Đang học khóa tại Wecha                     │
│ ALUMNI           │ Đã tốt nghiệp, đang/chuẩn bị mở quán       │
│ SAMPLE_RECIPIENT │ Nhận sample → potential learner / supplier  │
│ COMMUNITY_MEMBER │ Cộng đồng F&B, theo dõi Wecha               │
└──────────────────┴─────────────────────────────────────────────┘

Conversion path từ sample:

SAMPLE_RECIPIENT
    │
    ├─ N7  → Có phản hồi? → INTERESTED
    ├─ N30 → Đăng ký khóa? → LEARNER
    │         Đặt nguyên liệu? → ALUMNI (supply track)
    └─ N90 → Vẫn chưa convert → COMMUNITY_MEMBER (nurture)
```

---

## 6. ROI Dashboard Spec

### 6.1 Workshop ROI Panel

| Metric | Formula |
|--------|---------|
| Cost per Attendee | (ingredient_cost + venue_cost) / actual_attendees |
| Course Conversion Rate | enrolled_count / actual_attendees × 100% |
| Supply Conversion Rate | supply_order_count / actual_attendees × 100% |
| Revenue per Workshop | Σ(enrolled × học phí) + Σ(supply orders) + ticket_revenue |
| Net Marketing Cost | total_ingredient_cost + total_marketing_cost - ticket_revenue |
| ROI | (total_revenue - net_marketing_cost) / net_marketing_cost × 100% |
| Payback Days | net_marketing_cost / (total_revenue / 30) |

### 6.2 Sample Campaign ROI Panel

| Metric | Formula |
|--------|---------|
| Cost per Sample | Σ(material_cost) / total_recipients |
| N7 Response Rate | responded_n7 / total_recipients × 100% |
| N30 Conversion Rate | converted_n30 / total_recipients × 100% |
| N90 Long-term Rate | converted_n90 / total_recipients × 100% |
| Revenue per Sample | Σ(conversion_value) / total_recipients |
| Campaign ROI | Σ(revenue_generated) / Σ(marketing_expense) × 100% |

### 6.3 Overview Dashboard — Các panel chính

```
┌─────────────────────────────────────────────────────────────────┐
│  DISPOSAL OVERVIEW                                              │
│  ┌─────────────────────┐   ┌─────────────────────────────────┐ │
│  │ Disposal by Outlet  │   │ Monthly Marketing Expense       │ │
│  │ (Pie chart)         │   │ from Disposal (Bar chart)       │ │
│  │ - WASTE_EXPIRED     │   │ vs. Revenue Generated           │ │
│  │ - STAFF_CONSUMPTION │   └─────────────────────────────────┘ │
│  │ - STUDENT_TAKEHOME  │                                       │
│  │ - CUSTOMER_SAMPLING │   ┌─────────────────────────────────┐ │
│  │ - WORKSHOP_TASTING  │   │ Conversion Funnel               │ │
│  └─────────────────────┘   │ Sampled → Interested            │ │
│                             │ → Enrolled / Supply Ordered     │ │
│  ┌─────────────────────┐   └─────────────────────────────────┘ │
│  │ Top Campaigns       │                                       │
│  │ by Conversion Rate  │   ┌─────────────────────────────────┐ │
│  │ (Table)             │   │ Alumni Sample → Supply          │ │
│  └─────────────────────┘   │ Conversion Heatmap (by month)   │ │
│                             └─────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

**Metrics hiển thị real-time:**
- Total BTP disposed (kg/unit) trong 30 ngày
- Tổng marketing_expense từ disposal tháng này
- Tỷ lệ chuyển đổi trung bình (N30) tháng này vs. tháng trước
- Workshop tiếp theo + số đăng ký hiện tại

---

## 7. Five Guardrails

### Guardrail 1 — No Cross-Kho Auto-Transfer

```
RULE: Disposal BTP phải log trong training_disposal.
      TUYỆT ĐỐI không tự động chuyển sang kho bán (kho SALES/PRODUCTION).

Enforcement:
  - API /disposal/create chỉ nhận semi_finished_stock_id từ kho TRAINING
  - Nếu stock thuộc kho khác → reject với lỗi INVALID_STOCK_WAREHOUSE
  - Không có migration API disposal → sales_order
```

### Guardrail 2 — Recipient Required for Marketing Outlets

```
RULE: STUDENT_TAKEHOME | CUSTOMER_SAMPLING | WORKSHOP_TASTING
      phải có ít nhất recipient_phone.

Enforcement:
  - Validation tại API layer:
    if disposal_type in MARKETING_OUTLETS and not recipient_phone:
        raise ValidationError("recipient_phone is required for marketing disposal")
  - UI: field recipient_phone = required khi chọn 3 outlet marketing
```

### Guardrail 3 — Cost Must Reconcile (100%)

```
RULE: training_expense + marketing_expense + staff_benefit = material_cost

Enforcement:
  - DB constraint (CHECK) trong training_disposal
  - Service layer tự tính từ DISPOSAL_COST_RULES trước khi insert
  - Nếu workshop có ticket offset → recalculate net trước khi ghi
```

### Guardrail 4 — Shelf Life Check Before Disposal

```
RULE: Không thể log WASTE_EXPIRED nếu expires_at > now() + 24h
      (còn hạn hơn 24h thì không phải expired)

Enforcement:
  - API check: if disposal_type = 'WASTE_EXPIRED' and expires_at > now() + interval '24h':
        require confirm_override = true in request body
        log override_reason
  - UI: hiển thị warning modal "Sản phẩm còn [X] giờ trước khi hết hạn. Xác nhận huỷ?"
```

### Guardrail 5 — Workshop Attendance 48h Deadline

```
RULE: Phải log đầy đủ attendance trong 48h sau event kết thúc.

Enforcement:
  - n8n trigger: scheduled_date + duration_minutes + 48h → check actual_attendees
  - Nếu actual_attendees = 0 sau deadline:
      → Alert organizer_id + TRAINING_WAREHOUSE_KEEPER
      → Alert message: "Workshop [title] chưa có dữ liệu attendance. Cập nhật ngay."
  - Audit log ghi mọi thay đổi attendance sau 48h (override log)
```

---

## 8. n8n Automation Triggers (C7 Implement)

| # | Trigger | Condition | Action | Channel |
|---|---------|-----------|--------|---------|
| T1 | Shelf life alert | `expires_at < now() + interval '24h'` | Alert TRAINING_WAREHOUSE_KEEPER | In-app notification |
| T2 | Sample created | `disposal_type IN ('CUSTOMER_SAMPLING','STUDENT_TAKEHOME')` | Tạo sample_log + schedule N7/N30/N90 | n8n workflow queue |
| T3 | Workshop check-in | `workshop_attendance.checked_in = true` | Gửi "Chào mừng đến workshop" | Zalo OA |
| T4 | Post-workshop D1 | `scheduled_date + duration_minutes elapsed` | Gửi cảm ơn, link feedback | Zalo OA |
| T5 | N7 followup due | `sampled_at + 7d <= now() AND n7_followup_done = false` | Gửi followup message | Zalo OA / Email |
| T6 | N30 check | `sampled_at + 30d <= now() AND n30_followup_done = false` | Check status, gửi offer nếu chưa convert | Zalo OA |
| T7 | N90 final | `sampled_at + 90d <= now() AND n90_followup_done = false` | Final check, update campaign KPI | Internal |
| T8 | Conversion detected | `conversion_status IN ('ENROLLED','SUPPLY_ORDER_PLACED')` | Update campaign KPI, notify owner | In-app |
| T9 | Attendance 48h | `scheduled_date + 48h elapsed AND actual_attendees = 0` | Alert organizer + warehouse keeper | In-app notification |

**n8n Workflow pattern cho N7/N30/N90:**

```
Trigger: Schedule (hourly)
    → Query marketing_sample_log WHERE followup due AND NOT done
    → For each record:
        ├─ Lookup customer (Zalo OA UID nếu có)
        ├─ Gửi message theo template (N7/N30/N90)
        ├─ Update nX_followup_done = true
        └─ Log followup_sent_at
    → Aggregate errors → alert C7 on-call
```

---

## 9. Permission List

Danh sách 15 permission bổ sung theo ADR-003 (bổ sung ANTIGRAV-001).

```
-- LMS Training Disposal
lms.training.disposal.create          # Tạo disposal record mới
lms.training.disposal.read            # Xem chi tiết một disposal
lms.training.disposal.list            # Danh sách disposal (filter by type/date)
lms.training.disposal.update          # Cập nhật notes, status (không xoá)

-- Marketing Workshop
marketing.workshop.create             # Tạo workshop mới
marketing.workshop.read               # Xem chi tiết workshop
marketing.workshop.list               # Danh sách workshops
marketing.workshop.update             # Cập nhật thông tin workshop
marketing.workshop.attendance.manage  # Check-in, cập nhật conversion attendance

-- Marketing Sample
marketing.sample.create               # Log sample mới (từ disposal)
marketing.sample.read                 # Xem chi tiết sample log
marketing.sample.list                 # Danh sách samples (filter by campaign)
marketing.sample.conversion.update    # Cập nhật conversion_status, conversion_value

-- Marketing Campaign
marketing.campaign.read               # Xem thông tin campaign
marketing.campaign.kpi.read           # Xem KPI dashboard campaign
```

**Role mapping gợi ý:**

| Role | Permissions |
|------|-------------|
| TRAINING_INSTRUCTOR | `lms.training.disposal.*` |
| WAREHOUSE_KEEPER | `lms.training.disposal.*` |
| MARKETING_STAFF | `marketing.workshop.*`, `marketing.sample.*`, `marketing.campaign.read` |
| MARKETING_MANAGER | Tất cả marketing.* + `marketing.campaign.kpi.read` |
| C5_CEO | Full access tất cả permission trên |

---

## 10. Integration Points

### Customer 360 (C5 domain)

```
Khi tạo marketing_sample_log:
  1. Lookup customers WHERE phone = recipient_phone
  2. Nếu không tìm thấy:
     INSERT customers (name, phone, type = 'PROSPECT')
     INSERT customer_identities (type = 'SAMPLE_RECIPIENT', source_id = sample_log.id)
  3. Link sample_log.customer_id = customers.id
  4. Cập nhật customer.last_interaction_at = now()
```

### C4 Finance Integration

```
Sau khi tạo training_disposal:
  → Emit event: disposal.created
  → C4 Finance service lắng nghe:
      ├─ Ghi journal entry:
      │    DR training_expense_amount → training_expense account
      │    DR marketing_expense_amount → marketing_expense account
      │    DR staff_benefit_amount → staff_benefit account
      │    CR training_inventory → semi_finished inventory value
      └─ Link disposal_id vào journal_entry metadata
```

### C8 LMS Integration

```
training_disposal.semi_finished_stock_id
    → Deduct quantity từ training_semi_finished_stock
    → Nếu quantity_after < 0 → reject disposal (không đủ tồn kho)
    → Cập nhật last_disposal_at trên stock record
```

---

*File này là specification chốt theo ADR-003. Mọi thay đổi phải qua ADR amendment process và có sign-off từ C4 (Finance) + C5 (Ecosystem) + C8 (LMS).*

*Last updated: 2026-04-21 | Author: C5 CEO People & Ecosystem*
