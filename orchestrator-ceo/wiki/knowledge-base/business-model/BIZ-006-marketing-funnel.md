---
id: BIZ-006
title: Marketing Funnel & Disposal — Khách Hàng Alumni F&B
category: business-model
tags: [marketing, funnel, alumni, disposal, F&B]
source: C5-DISPOSAL-MARKETING-FUNNEL-SPEC.md
related: [SOP-005, BIZ-004]
embedding_ready: true
confidentiality: internal
---

## 1. Waste-to-Marketing Philosophy

### Vấn Đề Cốt Lõi

Mỗi buổi dạy học F&B sản xuất bán thành phẩm (BTP) dư. Shelf life ngắn → **phải xử lý trong ngày**.

**Option 1 — Huỷ (waste):** Cost 100%, lợi ích 0
**Option 2 — Marketing tối ưu:** Cost không tăng (sunk), lợi ích potencial cao

### Triết Lý

**"Mỗi gam BTP dư = cơ hội marketing zero-marginal-cost"**

Chi phí nguyên liệu đã bỏ ra (sunk cost). Dù huỷ hay tận dụng, chi phí không đổi. Vậy tại sao không dùng để:
- Sampling khách tiềm năng
- Xây community alumni
- Tạo đầu mối supply B2B
- Tăng conversion đăng ký khóa mới

---

## 2. 5 Disposal Outlets

### 2.1 Non-Marketing (Cost Allocation)

| Outlet | Mô Tả | Cost Accounting |
|--------|--------|---|
| **WASTE_EXPIRED** | Huỷ thật (expired, QC failed) | 100% → training_expense |
| **STAFF_CONSUMPTION** | NV ăn miễn phí | 100% → staff_benefit (HR) |

### 2.2 Marketing (Conversion Tracking)

| Outlet | Mô Tả | Recipient | N7/N30/N90 Follow |
|--------|--------|-----------|---|
| **STUDENT_TAKEHOME** | HV mang về chia sẻ | LEARNER | Zalo N7, check convert N30 |
| **CUSTOMER_SAMPLING** | Khách thử (prospecting) | PROSPECT | Zalo N7, offer N30, final N90 |
| **WORKSHOP_TASTING** | Demo sự kiện | WALK_IN | Workshop aftermath follow N7/N30 |

---

## 3. Database Schema

### training_disposal — Log mỗi lần xử lý

```sql
CREATE TABLE training_disposal (
  id                      UUID PRIMARY KEY,
  semi_finished_stock_id  UUID NOT NULL,
  quantity                DECIMAL(12,4) NOT NULL,
  disposal_type           VARCHAR(30) NOT NULL
                          CHECK (disposal_type IN (
                            'WASTE_EXPIRED', 'STAFF_CONSUMPTION',
                            'STUDENT_TAKEHOME', 'CUSTOMER_SAMPLING',
                            'WORKSHOP_TASTING'
                          )),
  
  material_cost           DECIMAL(15,4) NOT NULL,
  training_expense_amount DECIMAL(15,4),      -- training alloc
  marketing_expense_amount DECIMAL(15,4),      -- marketing alloc
  staff_benefit_amount    DECIMAL(15,4),       -- HR benefit
  
  recipient_type          VARCHAR(20),         -- LEARNER|ALUMNI|PROSPECT
  recipient_customer_id   UUID REFERENCES customers(id),
  recipient_phone         VARCHAR(20),
  
  disposal_date           DATE NOT NULL,
  disposed_by             UUID NOT NULL,
  created_at              TIMESTAMPTZ
);
```

### marketing_sample_log — Tracking sample conversion

```sql
CREATE TABLE marketing_sample_log (
  id                      UUID PRIMARY KEY,
  disposal_id             UUID NOT NULL REFERENCES training_disposal(id),
  customer_id             UUID REFERENCES customers(id),
  
  recipient_name          VARCHAR(200) NOT NULL,
  recipient_phone         VARCHAR(20) NOT NULL,
  
  sampled_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  conversion_status       VARCHAR(30) DEFAULT 'NO_ACTION'
                          CHECK (conversion_status IN (
                            'NO_ACTION','INTERESTED','ENROLLED','SUPPLY_ORDERED'
                          )),
  conversion_date         DATE,
  conversion_value        DECIMAL(15,4) DEFAULT 0,
  
  n7_followup_done        BOOLEAN DEFAULT FALSE,
  n30_followup_done       BOOLEAN DEFAULT FALSE,
  n90_followup_done       BOOLEAN DEFAULT FALSE
);
```

### marketing_workshop — Workshop event

```sql
CREATE TABLE marketing_workshop (
  id                      UUID PRIMARY KEY,
  title                   VARCHAR(300) NOT NULL,
  scheduled_date          DATE NOT NULL,
  scheduled_time          TIME,
  venue                   VARCHAR(500),
  max_attendees           INT,
  actual_attendees        INT DEFAULT 0,
  
  entry_fee               DECIMAL(12,2) DEFAULT 0,
  total_ingredient_cost   DECIMAL(15,4) DEFAULT 0,
  total_marketing_cost    DECIMAL(15,4) DEFAULT 0,
  
  goal_course_registrations INT DEFAULT 0,
  goal_supply_customers     INT DEFAULT 0
);
```

---

## 4. Cost Allocation Rules (C4 Finance)

### Bảng Phân Bổ

| Disposal Type | training_exp % | marketing_exp % | staff_benefit % | Ghi Chú |
|---|:---:|:---:|:---:|---|
| WASTE_EXPIRED | 100 | 0 | 0 | Huỷ thật, không cứu được |
| STAFF_CONSUMPTION | 0 | 0 | 100 | HR benefit (phúc lợi NV) |
| STUDENT_TAKEHOME | 50 | 50 | 0 | HV = khách hàng hiện tại |
| CUSTOMER_SAMPLING | 0 | 100 | 0 | Pure marketing prospecting |
| WORKSHOP_TASTING | 0 | 100 | 0 | Event marketing |

### Ràng Buộc Reconciliation

```
training_exp_amt + marketing_exp_amt + staff_benefit_amt = material_cost

Enforcement: DB CHECK constraint + service layer validation
```

### Workshop với ticket offset

```
net_marketing_cost = ingredient_cost + venue_cost - ticket_revenue

Nếu net < 0:
  → Event tự hoà vốn
  → Ghi marketing_expense = 0
  → Surplus → event_revenue
```

---

## 5. Conversion Tracking Flow

### N7-N30-N90 Funnel

```
Day 0 — Tạo sample_log
  └─ Auto-lookup customer by phone
  └─ Nếu không tồn tại → auto-create PROSPECT
  └─ Schedule N7 trigger

Day 7 — n8n T2 trigger
  ├─ Gửi Zalo: "Bạn thấy sản phẩm mẫu thế nào? Wecha có khóa học..."
  ├─ Update n7_followup_done = true
  └─ Log in interaction_log (channel=ZALO_OA)

Day 30 — n8n T6 trigger
  ├─ Check conversion_status:
  │   ├─ ENROLLED | SUPPLY_ORDERED → CONVERTED
  │   └─ NO_ACTION → Gửi offer (discount khóa / NL bundle)
  └─ Update n30_followup_done = true

Day 90 — n8n T7 trigger
  ├─ Final check + update n90_followup_done
  └─ Aggregate vào campaign KPI:
       total_conversions++, conversion_rate, roi
```

### Sample → Customer 360 Integration

```
marketing_sample_log.customer_id
  → customer_identities.identity_type = SAMPLE_RECIPIENT
  → customer_interaction_log (type='SAMPLE_RECEIVED')
  → Conversion check N30/N90: auto-update customer.lifecycle_state
```

---

## 6. Workshop ROI Panel

| Metric | Formula |
|--------|---------|
| Cost per Attendee | (ingredient_cost + venue_cost) / actual_attendees |
| Course Conversion | enrolled_count / actual_attendees × 100% |
| Supply Conversion | supply_order_count / actual_attendees × 100% |
| Revenue per Workshop | Σ(enrolled × học phí) + Σ(supply) + ticket_revenue |
| Net Marketing Cost | ingredient_cost + venue_cost - ticket_revenue |
| ROI | (total_revenue - net_cost) / net_cost × 100% |

---

## 7. Sample Campaign ROI

| Metric | Formula |
|--------|---------|
| Cost per Sample | Σ(material_cost) / total_recipients |
| N7 Response Rate | responded_n7 / total_recipients × 100% |
| N30 Conversion | converted_n30 / total_recipients × 100% |
| N90 Long-term | converted_n90 / total_recipients × 100% |
| Campaign ROI | Σ(conversion_value) / Σ(marketing_expense) × 100% |

---

## 8. n8n Automation Triggers (C7)

| ID | Trigger | Condition | Action | Channel |
|----|---------|-----------|--------|---------|
| T1 | Shelf life alert | expires_at < now() + 24h | Alert WAREHOUSE_KEEPER | In-app |
| T2 | Sample N7 | sampled_at + 7d elapsed | Send followup | Zalo OA |
| T3 | Workshop check-in | attendance.checked_in | Welcome message | Zalo OA |
| T4 | Post-workshop D1 | event ended | Thank you + feedback link | Zalo OA |
| T5 | Sample N30 | sampled_at + 30d | Check status, offer | Zalo OA |
| T6 | Sample N90 | sampled_at + 90d | Final check | Internal |
| T7 | Attendance 48h | event + 48h no attendance log | Alert organizer | In-app |

---

## 9. Five Guardrails

1. **No Cross-Kho Auto-Transfer:** Disposal log chỉ từ kho TRAINING, TUYỆT ĐỐI không chuyển sang SALES/PRODUCTION
2. **Recipient Required:** STUDENT_TAKEHOME | CUSTOMER_SAMPLING | WORKSHOP phải có ít nhất recipient_phone
3. **Cost Must Reconcile:** training_exp + marketing_exp + staff_benefit = material_cost (CHECK constraint)
4. **Shelf Life Check:** WASTE_EXPIRED chỉ log nếu expires_at ≤ now() + 24h
5. **Workshop 48h Deadline:** Phải log attendance đầy đủ trong 48h sau event, nếu không → alert organizer

---

## 10. Permission Matrix (15 permissions)

```
lms.training.disposal.create      # Tạo disposal record
lms.training.disposal.list        # Xem danh sách
marketing.workshop.create         # Tạo workshop
marketing.workshop.attendance.manage  # Check-in attendees
marketing.sample.create           # Log sample mới
marketing.sample.conversion.update # Cập nhật conversion status
marketing.campaign.kpi.read       # Dashboard KPI
```

---

*Note: ADR-003 Disposal & Marketing Funnel — Launch Sprint 5. Tích hợp với C4 (cost), C5 (customer), C7 (automation).*
