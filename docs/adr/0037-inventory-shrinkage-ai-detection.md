# ADR-0037: Inventory Shrinkage AI Detection — Phát Hiện Hao Hụt Tồn Kho Bằng AI

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ACK + Letri cấp historical data 2 năm + C3 AI review model + C10 Manufacturing review BOM consumption logic + HR Manager confirm privacy policy)
> Reviewers: Opus CEO ERP, C3 AI, C10 Manufacturing, HR Manager, Letri

---

## Bối cảnh

**Vua An Toàn / NMVAT** vận hành 5 chi nhánh bán hàng (PLHCM / PLHN / PLCT / PLDN / NMVAT) + 1 nhà máy sản xuất nguyên liệu F&B. Tổng giá trị tồn kho ước tính hàng chục tỷ VND.

**Vấn đề shrinkage hiện tại (2026-Q2):**

1. **Không track shrinkage chủ động**: Hao hụt chỉ phát hiện cuối kỳ khi kiểm kê (stock audit). Khoảng cách phát hiện → xử lý có thể 1-3 tháng.
2. **F&B industry shrinkage rate**: Bình quân ngành 1-3% revenue. Với doanh thu ước tính hàng chục tỷ/tháng → 100-300 triệu/tháng thất thoát tiềm năng.
3. **4 nguồn hao hụt chính**:
   - **Theft/gian lận NV**: Nhân viên lấy hàng không ghi nhận, POS void + refund giả.
   - **Spoilage/hết hạn**: Nguyên liệu trà hết hạn chưa được xử lý kịp thời.
   - **Process error/sai quy trình**: BOM không chuẩn, tính nhầm định mức NVL.
   - **Recording error/nhầm sổ sách**: Nhập sai số lượng nhập/xuất, transfer ghi nhầm.
4. **Không có NV risk scoring**: Không biết ca/nhân viên nào có tương quan với thất thoát.
5. **Investigation thủ công**: Khi phát hiện chênh lệch, quản lý phải điều tra thủ công không có hệ thống hỗ trợ.
6. **Reuse ADR-0024 infra**: Python FastAPI service + Prophet + database infra đã có → giảm 40% effort build baseline model.

**Dữ liệu hiện có để phân tích:**

- `inventory/stock-audits`: Kiểm kê thực tế per SKU per kho, tần suất định kỳ.
- `manufacturing/manufacturing-stock`: Consumption NVL theo BOM × manufacturing_orders.
- `inventory/stock-transfers`: Transfer in/out giữa kho/chi nhánh.
- `pos_orders` + `order_items`: Doanh số bán hàng per SKU per ca per nhân viên.
- `employee_shifts` (HRM): Ca làm việc, NV phụ trách khu vực/kho.
- `manufacturing_orders`: Lệnh SX, BOM consumption expected.

---

## Quyết định

**Xây dựng Inventory Shrinkage AI Detection module** gồm:

1. **Daily cron 23h**: Compute expected vs actual per SKU per location, detect anomaly.
2. **4-class AI classifier**: Phân loại nguyên nhân (theft / spoilage / process_error / recording_error).
3. **NV risk scoring**: Tính điểm rủi ro theo ca/nhân viên — lưu với quyền truy cập giới hạn.
4. **Auto investigation tickets**: Tự tạo ticket khi score > threshold, assign manager review.
5. **Alert system**: Cảnh báo theo severity (low/medium/high/critical) per chi nhánh.
6. **Privacy-first**: NV risk score chỉ Letri + HR Manager xem. KHÔNG auto-accuse — chỉ flag for human review.
7. **Reuse Python service ADR-0024**: Baseline model dùng Prophet infra đã có, thêm XGBoost classifier riêng.

---

## Logic phát hiện hao hụt (Daily Reconciliation)

```
Daily 23h per Location × per SKU:

expected_closing_stock =
  opening_stock
  + transfer_in
  - transfer_out
  - pos_sales_qty
  - manufacturing_consumption (BOM × MO qty)
  + manufacturing_production (FG output)
  + purchase_receipts

actual_closing_stock = latest stock_count / stock_audit

shrinkage_amount = expected_closing_stock - actual_closing_stock
shrinkage_pct = shrinkage_amount / expected_closing_stock × 100

Nếu shrinkage_amount < 0: surplus (ghi nhận nhưng không alert)
Nếu shrinkage_pct > baseline_expected_pct:
  → tính variance_z_score
  → feed vào AI classifier
  → generate shrinkage_event
```

**Severity mapping:**

| shrinkage_pct (vs baseline) | Severity |
|----------------------------|----------|
| < 1× baseline              | info (không alert) |
| 1-2× baseline              | low |
| 2-5× baseline              | medium |
| 5-10× baseline             | high |
| > 10× baseline             | critical |

---

## Schema Database (8 bảng)

### Migration range: 0305-0312

#### `shrinkage_baselines` (Migration 0305)
```sql
CREATE TABLE shrinkage_baselines (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id),
  location_id UUID NOT NULL,  -- branch hoặc warehouse
  category_id UUID,           -- NULL = all categories
  sku         VARCHAR(100),   -- NULL = all SKUs in category
  period_type VARCHAR(20) NOT NULL CHECK (period_type IN ('daily','weekly','monthly')),
  period_label VARCHAR(10),   -- 'MON','TUE'... / 'W01'... / '01'...
  expected_pct_loss DECIMAL(6,4) NOT NULL, -- phần trăm hao hụt bình thường, e.g. 0.015 = 1.5%
  std_deviation     DECIMAL(6,4) NOT NULL, -- độ lệch chuẩn để tính z-score
  sample_count      INTEGER NOT NULL,      -- số mẫu dùng train
  model_version     VARCHAR(50),
  trained_at        TIMESTAMPTZ,
  valid_from        DATE NOT NULL,
  valid_until       DATE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, location_id, category_id, sku, period_type, period_label)
);
```

#### `shrinkage_events` (Migration 0306)
```sql
CREATE TABLE shrinkage_events (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  location_id       UUID NOT NULL,
  sku               VARCHAR(100) NOT NULL,
  product_id        UUID,
  event_date        DATE NOT NULL,
  period_label      VARCHAR(20),  -- '2026-04-15'
  opening_stock     DECIMAL(12,4) NOT NULL,
  expected_closing  DECIMAL(12,4) NOT NULL,
  actual_closing    DECIMAL(12,4) NOT NULL,
  shrinkage_amount  DECIMAL(12,4) NOT NULL,  -- expected - actual (> 0 = loss)
  shrinkage_pct     DECIMAL(8,4),
  baseline_pct      DECIMAL(8,4),            -- từ shrinkage_baselines
  variance_z_score  DECIMAL(8,4),            -- (shrinkage_pct - baseline_pct) / std_dev
  severity          VARCHAR(20) NOT NULL CHECK (severity IN ('info','low','medium','high','critical')),
  stock_audit_id    UUID,          -- FK tới stock_audits nếu có kiểm kê
  compute_run_id    UUID NOT NULL, -- batch run ID để trace
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shrinkage_events_location_date ON shrinkage_events(tenant_id, location_id, event_date);
CREATE INDEX idx_shrinkage_events_sku ON shrinkage_events(sku);
CREATE INDEX idx_shrinkage_events_severity ON shrinkage_events(severity);
```

#### `shrinkage_classifications` (Migration 0307)
```sql
CREATE TABLE shrinkage_classifications (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  event_id         UUID NOT NULL REFERENCES shrinkage_events(id),
  -- Xác suất 4 loại nguyên nhân (tổng = 1.0)
  prob_theft            DECIMAL(5,4) NOT NULL DEFAULT 0,
  prob_spoilage         DECIMAL(5,4) NOT NULL DEFAULT 0,
  prob_process_error    DECIMAL(5,4) NOT NULL DEFAULT 0,
  prob_recording_error  DECIMAL(5,4) NOT NULL DEFAULT 0,
  -- Kết quả chọn (argmax)
  hypothesis       VARCHAR(30) NOT NULL CHECK (hypothesis IN ('theft','spoilage','process_error','recording_error','uncertain')),
  confidence       DECIMAL(5,4) NOT NULL,  -- max probability
  model_version    VARCHAR(50) NOT NULL,
  features_used    JSONB,  -- các feature đầu vào (không có PII NV trực tiếp)
  classified_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Human review
  reviewed_by      UUID,  -- user_id manager confirm
  review_decision  VARCHAR(30) CHECK (review_decision IN ('confirmed','rejected','needs_more_info')),
  review_note      TEXT,
  reviewed_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### `shrinkage_investigations` (Migration 0308)
```sql
CREATE TABLE shrinkage_investigations (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id            UUID NOT NULL REFERENCES tenants(id),
  event_id             UUID NOT NULL REFERENCES shrinkage_events(id),
  ticket_number        VARCHAR(30) UNIQUE NOT NULL,  -- SHR-YYYYMM-NNNN
  title                VARCHAR(255) NOT NULL,
  description          TEXT,
  assigned_to          UUID NOT NULL,  -- user_id manager (HR Manager hoặc Branch Manager)
  status               VARCHAR(30) NOT NULL DEFAULT 'open'
                         CHECK (status IN ('open','investigating','pending_evidence','closed_confirmed','closed_false_positive','closed_inconclusive')),
  priority             VARCHAR(20) CHECK (priority IN ('low','medium','high','urgent')),
  -- Kết quả điều tra
  root_cause_confirmed VARCHAR(50),  -- nguyên nhân thực sau điều tra
  resolution_action    TEXT,         -- hành động đã thực hiện
  confirmed_loss_amount DECIMAL(12,2),  -- tổn thất được xác nhận (VND)
  -- Timeline
  opened_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  due_date             DATE,
  investigating_at     TIMESTAMPTZ,
  closed_at            TIMESTAMPTZ,
  -- Audit
  created_by           UUID NOT NULL,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- SENSITIVE: nội dung confidential
  is_confidential      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_investigations_status ON shrinkage_investigations(status);
CREATE INDEX idx_investigations_assigned ON shrinkage_investigations(assigned_to, status);
```

#### `shrinkage_employee_risk_scores` (Migration 0309)
```sql
-- HIGHLY SENSITIVE TABLE — chỉ Letri + HR Manager xem
-- RLS policy: role IN ('superadmin','hr_manager') only
CREATE TABLE shrinkage_employee_risk_scores (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id          UUID NOT NULL REFERENCES tenants(id),
  employee_id        UUID NOT NULL,  -- FK HRM employees
  period_type        VARCHAR(20) NOT NULL CHECK (period_type IN ('weekly','monthly','quarterly')),
  period_label       VARCHAR(20) NOT NULL,  -- '2026-Q1', '2026-04', '2026-W17'
  risk_score         DECIMAL(5,2) NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  risk_level         VARCHAR(20) NOT NULL CHECK (risk_level IN ('normal','elevated','high','critical')),
  contributing_events JSONB NOT NULL DEFAULT '[]',  -- [event_id, event_date, location, shrinkage_pct]
  -- Breakdown factors (không ghi PII)
  factor_shift_correlation   DECIMAL(5,4),  -- tương quan ca làm việc
  factor_location_correlation DECIMAL(5,4),  -- tương quan khu vực
  factor_frequency           DECIMAL(5,4),  -- tần suất xuất hiện
  factor_recency             DECIMAL(5,4),  -- gần đây hay xa
  score_explanation  TEXT,  -- giải thích bằng ngôn ngữ tự nhiên (để dispute)
  model_version      VARCHAR(50),
  -- Employee quyền xem score của mình
  disputed_by_employee BOOLEAN DEFAULT FALSE,
  dispute_reason       TEXT,
  dispute_at           TIMESTAMPTZ,
  -- HR review
  hr_reviewed_by     UUID,
  hr_review_note     TEXT,
  hr_reviewed_at     TIMESTAMPTZ,
  computed_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, employee_id, period_type, period_label)
);

-- RLS: CHỈ role superadmin + hr_manager
ALTER TABLE shrinkage_employee_risk_scores ENABLE ROW LEVEL SECURITY;
```

#### `shrinkage_shifts_correlation` (Migration 0310)
```sql
-- Tương quan theo ca làm việc (không lưu tên NV — chỉ shift_id)
CREATE TABLE shrinkage_shifts_correlation (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  shift_id          UUID NOT NULL,         -- FK HRM shifts
  location_id       UUID NOT NULL,
  shift_date        DATE NOT NULL,
  employees_count   INTEGER NOT NULL,       -- số NV trong ca (không list tên ở đây)
  shrinkage_events  JSONB NOT NULL DEFAULT '[]',  -- [event_id, sku, shrinkage_amount]
  total_shrinkage_amount DECIMAL(12,4),
  correlation_score DECIMAL(5,4),          -- 0-1, cao = ca này hay có shrinkage
  anomaly_flag      BOOLEAN DEFAULT FALSE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, shift_id, location_id, shift_date)
);
```

#### `shrinkage_models` (Migration 0311)
```sql
CREATE TABLE shrinkage_models (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      UUID NOT NULL REFERENCES tenants(id),
  model_type     VARCHAR(30) NOT NULL CHECK (model_type IN ('baseline_prophet','classifier_xgboost','classifier_rf')),
  version        VARCHAR(50) NOT NULL,
  description    TEXT,
  -- Metrics
  accuracy       DECIMAL(5,4),
  precision_score DECIMAL(5,4),
  recall_score   DECIMAL(5,4),
  f1_score       DECIMAL(5,4),
  training_samples INTEGER,
  -- Training config
  hyperparams    JSONB,
  feature_names  JSONB,    -- danh sách feature (không chứa PII)
  -- Artifact
  model_path     VARCHAR(500),  -- path trên server (không expose qua API)
  -- Lifecycle
  trained_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_from     TIMESTAMPTZ,
  deprecated_at  TIMESTAMPTZ,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  notes          TEXT
);
```

#### `shrinkage_alerts` (Migration 0312)
```sql
CREATE TABLE shrinkage_alerts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES tenants(id),
  event_id     UUID REFERENCES shrinkage_events(id),
  investigation_id UUID REFERENCES shrinkage_investigations(id),
  alert_type   VARCHAR(50) NOT NULL,  -- 'anomaly_detected','investigation_due','high_risk_pattern','false_positive_rate'
  severity     VARCHAR(20) NOT NULL CHECK (severity IN ('info','low','medium','high','critical')),
  location_id  UUID,
  message      TEXT NOT NULL,
  context      JSONB,          -- chi tiết bổ sung (sku, amount, hypothesis)
  -- Routing
  sent_to      UUID[],         -- user_id[] nhận alert
  channels     VARCHAR[],      -- ['telegram','email','in_app']
  sent_at      TIMESTAMPTZ,
  -- Acknowledgment
  acknowledged_by  UUID,
  acknowledged_at  TIMESTAMPTZ,
  ack_note         TEXT,
  -- State
  status       VARCHAR(20) NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending','sent','acknowledged','suppressed')),
  suppress_reason  TEXT,
  expires_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shrinkage_alerts_status ON shrinkage_alerts(tenant_id, status);
CREATE INDEX idx_shrinkage_alerts_sent_to ON shrinkage_alerts USING GIN(sent_to);
```

---

## REST API (11 endpoint)

### Admin endpoints (yêu cầu role: `branch_manager` trở lên)

```
POST   /admin/shrinkage/compute?period=2026-04
  Body: { location_id?, dry_run?: boolean }
  → Trigger manual compute cho period/location
  → Trả về compute_run_id + summary thống kê

GET    /admin/shrinkage/dashboard?location=NMVAT&period=2026-04
  → KPI tổng quan: total_shrinkage_amount, by_severity count,
     top 10 SKU chênh lệch nhiều nhất, trend 3 tháng
  → Không expose NV data

GET    /admin/shrinkage/events?severity=high&location=NMVAT&period=2026-04&page=1&limit=50
  → Danh sách shrinkage_events + classification hypothesis
  → Filter: severity / location / period / sku / hypothesis

POST   /admin/shrinkage/investigations
  Body: { event_id, assigned_to, title, description, priority, due_date }
  → Tạo investigation ticket
  → Trả về ticket_number (SHR-YYYYMM-NNNN)
  → Gửi notification cho assigned_to

PUT    /admin/shrinkage/investigations/:id
  Body: { status?, resolution_action?, root_cause_confirmed?, confirmed_loss_amount?, description? }
  → Cập nhật tiến trình điều tra

POST   /admin/shrinkage/investigations/:id/resolve
  Body: { root_cause_confirmed, resolution_action, confirmed_loss_amount, review_decision }
  → Đóng ticket + cập nhật classification review_decision
  → Trigger re-train signal nếu false_positive

GET    /admin/shrinkage/alerts?status=unread&location=NMVAT
  → Danh sách alert theo status / location
  → Pagination + filter by severity

POST   /admin/shrinkage/alerts/:id/acknowledge
  Body: { ack_note? }
  → Mark acknowledged + ghi nhận thời gian

GET    /admin/shrinkage/reports/monthly?period=2026-04&location=NMVAT
  → Báo cáo tổng hợp: tổng hao hụt / breakdown by category / top SKU /
     so sánh vs baseline / YoY trend / accuracy AI classifier
  → Export PDF/Excel (reuse ADR-0010 Excel validator pattern)
```

### Restricted endpoints (role: `superadmin` + `hr_manager` only)

```
GET    /admin/shrinkage/employee-risks?period=2026-Q1&location=NMVAT&min_score=50
  → Danh sách NV risk scores (SENSITIVE — RLS enforce)
  → Không expose trong public API docs
  → Audit log mọi request

POST   /admin/shrinkage/employee-risks/:employee_id/dispute
  Body: { dispute_reason }
  → NV tự submit dispute về score của mình
  → Trigger HR review flow
```

### Internal AI service endpoints (KHÔNG expose public — service-to-service only)

```
POST   /internal/ai-service/shrinkage/baseline/train
  Body: { tenant_id, location_ids?, date_from, date_to, model_type? }
  → Trigger (re)train baseline Prophet model
  → Async — trả về job_id, poll status qua GET /internal/ai-service/jobs/:id

POST   /internal/ai-service/shrinkage/classify-batch
  Body: { events: [{ event_id, features }] }
  → Gọi XGBoost classifier cho batch events
  → Trả về [{ event_id, hypothesis, probabilities, model_version }]
```

---

## AI Model Architecture

### Model 1: Baseline Prophet (reuse ADR-0024 infra)

**Mục đích**: Dự báo expected inventory level per SKU per location theo historical pattern.

**Input features:**
- Historical `inventory_movements` per SKU per location (daily/weekly)
- `shrinkage_baselines.expected_pct_loss` theo period_type
- Seasonality: mùa vụ (Tết / hè / cuối năm), ngày trong tuần, tháng trong năm
- Special events: promotion periods, holiday closures

**Output:**
- `expected_closing_stock` per SKU per ngày
- Confidence interval 90%
- `baseline_pct_loss` + `std_deviation` → lưu vào `shrinkage_baselines`

**Training schedule**: Monthly re-train toàn bộ, weekly incremental update.

**Reuse strategy từ ADR-0024:**
- Cùng Python FastAPI service, cùng Postgres connection
- Thêm endpoint `/shrinkage/baseline/*` bên cạnh `/demand-forecast/*`
- Chia sẻ Prophet model infra, chỉ khác training data + output table

### Model 2: XGBoost Classifier (4-class)

**Mục đích**: Classify nguyên nhân shrinkage event thành 1 trong 4 class.

**Input features (không có PII trực tiếp):**

| Feature | Type | Mô tả |
|---------|------|-------|
| `shrinkage_pct` | float | % hao hụt so baseline |
| `variance_z_score` | float | Độ lệch so baseline |
| `sku_category` | categorical | Loại nguyên liệu (trà/phụ gia/đóng gói) |
| `location_type` | categorical | NMVAT/branch |
| `day_of_week` | int | Thứ trong tuần |
| `is_expiry_week` | bool | Gần ngày hết hạn lô hàng |
| `recent_transfer_count` | int | Số transfer gần đây |
| `multi_sku_same_period` | bool | Nhiều SKU cùng shrink 1 ngày |
| `shift_anomaly_score` | float | Điểm bất thường ca làm (từ shifts_correlation, không có tên NV) |
| `historical_pattern_match` | float | Similarity với pattern lịch sử |
| `price_per_unit` | float | Giá trị hàng (trộm nhắm hàng đắt) |
| `days_since_last_audit` | int | Bao lâu chưa kiểm kê |

**Output:** `[prob_theft, prob_spoilage, prob_process_error, prob_recording_error]` → argmax = hypothesis

**Training data:**
- Positive labels: historical investigations đã `closed_confirmed` với `root_cause_confirmed`
- Negative labels (false positive): investigations đã `closed_false_positive`
- Bootstrap phase (chưa có labeled data): rule-based labels từ heuristics

**Bootstrap heuristics (trước khi có labeled data):**
```
theft: shrinkage_pct > 5% + single_sku + high_price + shift_anomaly_score > 0.7
spoilage: is_expiry_week + days_since_last_audit > 14 + category=perishable
process_error: multi_sku_same_period + shrinkage_pct uniform across SKUs
recording_error: shrinkage_pct < 2% + random + no shift correlation
```

### Model 3: Employee Risk Scorer (rule-based + statistical)

**Mục đích**: Tính risk score per NV để HR chú ý — không phải AI, là rule-based với statistical correlation.

**Approach**: Không dùng ML black-box cho NV risk (tránh algorithmic bias). Thay vào đó:
1. Tính tần suất shrinkage events xảy ra trong ca NV phụ trách
2. So sánh với baseline tần suất của kho/CN đó
3. Adjusted z-score theo thâm niên, số ca làm việc
4. Score formula có thể audit và explain

```python
risk_score = (
  frequency_ratio * 40 +      # tần suất ca có shrinkage / tổng ca
  severity_weighted * 35 +    # severity trung bình các event
  recency_factor * 15 +       # event gần đây weight cao hơn
  location_factor * 10        # khu vực NV chịu trách nhiệm
)
# Score 0-100, threshold: elevated=40, high=60, critical=80
```

**Privacy safeguard**: Score này KHÔNG dùng để quyết định kỷ luật tự động. HR phải review và confirm trước mọi action.

---

## Privacy & Security Design

### 1. Data Classification

| Data | Classification | Access |
|------|---------------|--------|
| `shrinkage_events` (không có NV) | Internal | branch_manager+ |
| `shrinkage_investigations` | Confidential | manager of investigation + superadmin |
| `shrinkage_employee_risk_scores` | Highly Confidential | superadmin + hr_manager ONLY |
| `shrinkage_shifts_correlation` | Confidential | hr_manager + superadmin |
| NV PII trong features AI | Không lưu | N/A — anonymized before AI |

### 2. Row Level Security

```sql
-- RLS cho employee_risk_scores
CREATE POLICY shrinkage_employee_risk_readonly
  ON shrinkage_employee_risk_scores
  FOR ALL
  USING (
    current_setting('app.user_role') IN ('superadmin', 'hr_manager')
    OR (
      -- NV xem score của chính mình (cho dispute)
      current_setting('app.user_id')::uuid = employee_id
      AND current_setting('app.user_role') = 'employee'
    )
  );
```

### 3. KHÔNG share PII với external AI

- XGBoost classifier chạy **on-premise** trong Python service nội bộ
- Features input không chứa tên NV, chỉ chứa anonymized metrics
- `shift_anomaly_score` được tính trước → aggregate → không expose NV cụ thể cho model

### 4. Audit Log

Mọi request đến `shrinkage_employee_risk_scores` và `shrinkage_investigations` phải ghi vào `audit_logs`:
- Ai xem (user_id, role)
- Khi nào
- IP address
- Action (read/update)

### 5. Employee Rights (GDPR-like)

- NV có quyền xem risk score của chính mình qua `/admin/shrinkage/employee-risks/:employee_id/my-score`
- NV có quyền dispute qua `/admin/shrinkage/employee-risks/:employee_id/dispute`
- HR phải respond dispute trong 7 ngày làm việc
- Score sai do model error → xóa và recompute

### 6. False Positive Guard

- Manager PHẢI confirm trước khi investigation bất kỳ action ảnh hưởng NV
- False positive rate hiển thị trong dashboard (mục tiêu < 20%)
- Nếu false_positive_rate > 30% → tự động trigger model retrain + alert C3 AI

---

## Alternatives đã xem xét

### A. Manual periodic audit (hiện tại)
- Phát hiện chậm (1-3 tháng lag)
- Không có pattern detection
- Không scale khi thêm chi nhánh
- **Loại**: Không đáp ứng yêu cầu phát hiện sớm

### B. Rule-based threshold alerts (không AI)
- Đơn giản, explainable
- Nhưng threshold tĩnh → nhiều false positive khi demand biến động mùa vụ
- Không classify được nguyên nhân
- **Loại**: Giữ làm bootstrap fallback, không phải primary approach

### C. Commercial SaaS (Cin7, Fishbowl, NetSuite shrinkage module)
- Mature product, fast deploy
- Nhưng: NL sản xuất = bí mật thương mại → không upload ra ngoài
- Chi phí 20-50tr/tháng
- Không tích hợp với HRM nội bộ cho NV scoring
- **Loại**: Data sovereignty + cost không phù hợp

### D. OpenAI/Claude API cho classification
- Flexible, natural language output
- Nhưng: NV PII + NL data KHÔNG được gửi ra ngoài (rule bảo mật)
- Chi phí per-call không dự đoán được
- Latency cho batch 5 CN daily không phù hợp
- **Loại**: Privacy violation với NV data và NL data

---

## Hệ quả

### Positive
- Phát hiện hao hụt sớm trong 24h thay vì 1-3 tháng
- Tiết kiệm ước tính 50-150tr/tháng từ shrinkage 1-3% revenue
- HR có công cụ objective để follow up (không dựa trực giác)
- Auto-create investigation ticket → không có case nào bị bỏ sót
- Pattern learning: model tốt dần theo thời gian khi có labeled data từ investigations

### Negative
- **Build effort lớn**: 5-7 tuần, cần C3 AI + C10 Manufacturing + C1 BE
- **Bootstrap challenge**: XGBoost cần labeled data — 3-6 tháng đầu dùng heuristic → accuracy thấp (~65-70%)
- **NV morale risk**: Nếu bị leak rằng có system chấm điểm → ảnh hưởng tâm lý NV. Cần communication strategy từ HR.
- **Data quality dependency**: Garbage in → garbage out. Nếu `stock_audits` không đầy đủ → model sai.
- **False positive harassment risk**: Nếu manager dùng system để nhắm NV → phải có HR oversight mandatory

### Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Data quality kém (stock_audits lỗ hổng) | High | High | Require daily stock_count tại 5 CN trước deploy |
| False positive rate > 30% | Medium | High | Bootstrap heuristic → label 500 cases trước → retrain |
| NV risk score leak | Low | Critical | RLS + audit log + "need to know" policy |
| Model bias nhắm NV cụ thể | Medium | High | Rule-based scorer (không ML) + mandatory HR review |
| BOM inaccurate → wrong expected | Medium | High | C10 Manufacturing audit BOM trước go-live |

---

## Tham khảo

- **ADR-0024**: AI Demand Forecast — reuse Python service infra (Prophet + FastAPI)
- **ADR-0014**: Excel SX Reconciliation Validator — BOM consumption logic
- **ADR-0009**: Payroll 3P Compliance VN — HRM employee data integration pattern
- **ADR-0013**: HACCP Compliance Dashboard NMVAT — spoilage tracking tại nhà máy
- **ADR-0020**: Customer Service SLA Ticketing — investigation ticket pattern (reuse)
- **Module**: `inventory/stock-audits`, `manufacturing/manufacturing-stock`, `inventory/stock-transfers`
- **Python libs**: `prophet>=1.1`, `xgboost>=2.0`, `scikit-learn>=1.4`, `pandas>=2.0`, `shap>=0.45` (explainability)
- **Tham khảo ngành**: NRF Retail Security Survey 2024 (shrinkage 1.4% avg retail), FAO Food Loss Guidelines (spoilage patterns F&B)

---

## Checklist trước khi implement

- [ ] Letri ACK: cấp historical stock_audit data 2 năm (2024-2025) cho training
- [ ] Letri ACK: policy NV risk score — ai được thấy ngoài Letri + HR Manager?
- [ ] HR Manager ACK: đồng ý với dispute process 7 ngày
- [ ] C3 AI review: feature engineering + model architecture feasibility
- [ ] C10 Manufacturing: verify BOM accuracy trước khi dùng làm expected consumption
- [ ] C1 BE: confirm migration range 0305-0312 không conflict với ADR khác
- [ ] C14 QA: review 8 test case dưới đây
- [ ] Daily stock_count process tại 5 CN phải hoạt động đầy đủ TRƯỚC go-live
