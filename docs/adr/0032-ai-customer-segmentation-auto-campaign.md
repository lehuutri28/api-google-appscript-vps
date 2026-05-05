# ADR-0032: AI Customer Segmentation + Auto Campaign

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ACK + C3 AI + C2 Commerce review + Letri duyệt cost AI compute)
> Reviewers: Opus CEO ERP, C3 AI, C2 Commerce, C11 N8N, C14 QA, Letri

---

## Bối cảnh

**Vua An Toàn ERP có 14.756 khách hàng (KH)** với 3 brand ecosystem:
1. **Passion Link** — đào tạo pha chế (khoá học LMS)
2. **Vua An Toàn** — nguyên liệu F&B (bán B2B/B2C)
3. **Wecha** — chuỗi trà nhượng quyền (POS, lẻ)

**Tier pricing 4 cấp (PA-A/B/C/D)** và **5 chi nhánh** (NMVAT/HCM/HN/DN/CT).
**NMVAT B2B:** đúng 5 KH được phép (PLHCM/PLHN/PLCT/PLDN/KH_AV) — theo memory rule.

**Hạ tầng đã có:**
- ADR-0008 Loyalty Point System (proposed): tích điểm PA tier, đổi thưởng
- ADR-0021 Marketing Automation (proposed): drip flow framework, n8n execution engine, A/B split
- ADR-0024 AI Demand Forecast (proposed): Python FastAPI service (Prophet/XGBoost), Postgres data access, deploy riêng
- Birthday widget + 2 promo (BIRTHDAY-TRA/COURSE) live
- Zalo OA chatbot WF-35 live

**Gap hiện tại:**
- 14.756 KH không được phân loại hành vi — không biết ai sắp bỏ, ai có thể upsell
- Campaign gửi đồng loạt (spray & pray) — không cá nhân hóa
- Không dự đoán được Customer Lifetime Value (CLV) per KH
- Không phát hiện churn sớm → mất KH mà không biết
- Không có Next Best Action (NBA) — nhân viên CSKH không biết nên gợi ý gì khi KH gọi
- ADR-0021 segment logic là static JSONB criteria (VD: `{"tier": "PA-B"}`) — không học từ hành vi

**Tại sao phải decide bây giờ:**
- PROPOSAL-system-expansion-ideas-20260504 module A3 đề xuất AI segmentation
- 14.756 KH đủ lớn để ML có statistical significance (min. khuyến nghị RFM: >1.000 KH)
- Python FastAPI service từ ADR-0024 đã có infra — reuse không cần build mới
- Nếu không act: churn âm thầm, cost giữ KH cao hơn attract KH mới 5-25x

---

## Quyết định

**Xây dựng AI Customer Segmentation + Auto Campaign module** gồm:

1. **RFM Engine** tích hợp vào Python FastAPI service (ADR-0024) — compute daily
2. **3 predictive models**: Churn prediction (XGBoost), CLV prediction (BG/NBD + Gamma-Gamma), Next Best Action (collaborative filtering)
3. **8 bảng DB** lưu segment, prediction, movement history, trigger config
4. **Auto campaign trigger** khi KH chuyển segment → link ADR-0021 marketing flow
5. **REST API 13 endpoint** qua NestJS proxy layer
6. **Cron daily 1h sáng** compute full 14.756 KH, alert top 100 churn risk

---

## Lý do kỹ thuật

### Tại sao reuse Python service ADR-0024 (không build NestJS ML)?

| Tiêu chí | Reuse Python ADR-0024 | NestJS + ML library | New Python service |
|----------|----------------------|---------------------|-------------------|
| Build cost | Thêm endpoint vào service có sẵn | Rebuild từ đầu | Rebuild từ đầu |
| ML libraries | sklearn/lifetimes/implicit đã proven | TF.js / onnxruntime — hạn chế | Như Python ADR-0024 |
| Deploy | Cùng VPS, cùng pipeline | Thêm NestJS complexity | Thêm VPS mới |
| Data access | Đã có Postgres pool cấu hình sẵn | Cần setup lại | Cần setup lại |
| Bảo mật PII | Data không rời server nội bộ | Data không rời server | Data không rời server |
| Cost | +0 infra (chia sẻ resource) | Tốn nhân công build lại | +5-10tr/tháng VPS mới |

**Chọn reuse Python ADR-0024** — thêm module `customer_ai/` vào cùng FastAPI service, chia sẻ DB connection pool và model versioning pattern.

### Tại sao RFM + ML (không phải chỉ rule-based segment)?

- Rule-based (VD: "PA-B tier") cứng, không học từ thay đổi hành vi
- RFM là industry standard đơn giản nhưng hiệu quả với data mua hàng — không cần external data
- XGBoost churn detection: accuracy ~80-85% với dataset cỡ 14K, interpret được feature importance
- BG/NBD (Beta-Geometric/Negative Binomial Distribution) được thiết kế đặc biệt cho non-contractual repeat purchase (mua lại không theo hợp đồng) — phù hợp F&B retail
- Collaborative filtering NBA: cold-start giải quyết bằng item-item similarity (không cần user history dài)

### Tại sao KHÔNG dùng deep learning (LSTM/Transformer)?

- Yêu cầu data >2 năm per KH với behavior phong phú
- Black box khó giải thích cho CSKH và quản lý
- Training cần GPU → tốn chi phí hơn
- Overkill ở scale 14.756 KH — có thể thêm 2027+ khi data đủ dày

### Tại sao 10-15 segment dynamic (không phải 4 tier cố định)?

- 4 tier PA-A/B/C/D = phân loại theo doanh thu — không phản ánh hành vi mua
- KH PA-B nhưng đang "At Risk" cần win-back khác KH PA-B "Loyal"
- Dynamic segment cho phép cùng 1 KH có tier + behavioral segment → campaign cá nhân hóa hơn
- 9 segment RFM chuẩn + thêm 4 segment theo brand-specific (LMS Alumni, NMVAT B2B, Franchise, New Registered)

---

## Thiết kế Schema (8 bảng)

### Nguyên tắc chung

- Mọi bảng có `tenant_id UUID NOT NULL` (multi-tenant, mỗi CSDL năm = tenant riêng)
- `created_at`, `updated_at` timestamp audit chuẩn
- `created_by UUID` cho audit trail
- Index trên các query pattern chính
- KHÔNG lưu PII (name, phone, email) trong bảng AI — join về `customers` khi cần

---

### Bảng 1: `segment_definitions`

Định nghĩa các segment có thể có — static config, human editable.

```sql
CREATE TABLE segment_definitions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),

  -- Identity
  segment_code    VARCHAR(50) NOT NULL,  -- 'champion', 'loyal', 'at_risk', 'lost', etc.
  name            VARCHAR(100) NOT NULL, -- 'Khách VIP', 'Cần chú ý', etc.
  description     TEXT,
  color           VARCHAR(7),            -- hex color for UI badge: '#4CAF50'
  sort_order      INTEGER DEFAULT 0,

  -- RFM thresholds (dùng để map raw RFM score → segment)
  -- null = không áp dụng điều kiện đó
  r_min           INTEGER,  -- recency score min (1-5)
  r_max           INTEGER,
  f_min           INTEGER,  -- frequency score min (1-5)
  f_max           INTEGER,
  m_min           INTEGER,  -- monetary score min (1-5)
  m_max           INTEGER,

  -- Recommended actions config
  recommended_actions JSONB DEFAULT '[]',
  -- [{"type": "send_promo", "promo_code": "WINBACK10"}, {"type": "assign_cskh", "priority": "high"}]

  -- Lifecycle
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by      UUID,

  UNIQUE (tenant_id, segment_code)
);

CREATE INDEX idx_segment_definitions_tenant ON segment_definitions (tenant_id, is_active, sort_order);
```

Seed 13 segment mặc định (xem phần Seed Data bên dưới).

---

### Bảng 2: `customer_segments_dynamic`

Trạng thái segment hiện tại của từng KH — computed daily, overwrite.

```sql
CREATE TABLE customer_segments_dynamic (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,

  -- Segment result
  segment_code    VARCHAR(50) NOT NULL REFERENCES segment_definitions(segment_code),
  -- (lưu code thay vì FK UUID để tra cứu nhanh không cần join)

  -- Raw RFM values
  rfm_recency_days    INTEGER NOT NULL,   -- ngày kể từ lần mua cuối
  rfm_frequency       INTEGER NOT NULL,   -- số đơn hàng 12 tháng gần
  rfm_monetary        DECIMAL(16,2) NOT NULL, -- tổng spend 12 tháng (VND)

  -- RFM quintile scores (1-5, 5 = tốt nhất)
  rfm_r_score     SMALLINT NOT NULL CHECK (rfm_r_score BETWEEN 1 AND 5),
  rfm_f_score     SMALLINT NOT NULL CHECK (rfm_f_score BETWEEN 1 AND 5),
  rfm_m_score     SMALLINT NOT NULL CHECK (rfm_m_score BETWEEN 1 AND 5),
  rfm_total_score SMALLINT GENERATED ALWAYS AS (rfm_r_score + rfm_f_score + rfm_m_score) STORED,

  -- Compute metadata
  computed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  model_version   VARCHAR(30),           -- link tới ai_model_versions.version

  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, customer_id)  -- 1 KH = 1 row hiện tại
);

CREATE INDEX idx_csd_tenant_segment ON customer_segments_dynamic (tenant_id, segment_code);
CREATE INDEX idx_csd_rfm_score ON customer_segments_dynamic (tenant_id, rfm_total_score DESC);
CREATE INDEX idx_csd_computed_at ON customer_segments_dynamic (tenant_id, computed_at DESC);
```

---

### Bảng 3: `customer_segment_history`

Lịch sử di chuyển segment — append-only, không update.

```sql
CREATE TABLE customer_segment_history (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,

  -- Movement
  from_segment    VARCHAR(50),   -- null nếu là lần đầu tiên gán segment
  to_segment      VARCHAR(50) NOT NULL,

  -- RFM snapshot tại thời điểm chuyển
  rfm_r_score     SMALLINT,
  rfm_f_score     SMALLINT,
  rfm_m_score     SMALLINT,

  -- Time
  from_at         TIMESTAMPTZ NOT NULL,  -- thời điểm bắt đầu segment trước
  to_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),  -- thời điểm chuyển (= thời điểm ghi)

  -- Campaign trigger tracking
  trigger_fired   BOOLEAN DEFAULT false, -- đã trigger campaign chưa
  trigger_flow_id UUID,                  -- marketing flow đã trigger (nếu có)

  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_csh_customer ON customer_segment_history (tenant_id, customer_id, to_at DESC);
CREATE INDEX idx_csh_movement ON customer_segment_history (tenant_id, from_segment, to_segment, to_at DESC);
CREATE INDEX idx_csh_unfired  ON customer_segment_history (tenant_id, trigger_fired, to_at DESC)
  WHERE trigger_fired = false;  -- index partial để xử lý queue unfired triggers
```

---

### Bảng 4: `customer_churn_predictions`

Kết quả dự báo churn per KH từ model XGBoost.

```sql
CREATE TABLE customer_churn_predictions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id            UUID NOT NULL REFERENCES tenants(id),
  customer_id          UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,

  -- Prediction output
  churn_probability    DECIMAL(5,4) NOT NULL CHECK (churn_probability BETWEEN 0 AND 1),
  -- 0.0 = definitely stays, 1.0 = definitely churns
  risk_level           VARCHAR(20) NOT NULL
                       CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  -- low: <0.3, medium: 0.3-0.5, high: 0.5-0.7, critical: >0.7
  predicted_churn_at   DATE,         -- dự báo sẽ churn vào khoảng ngày nào (nếu model cho phép)

  -- Feature signals (top 5 features contributing)
  signals              JSONB DEFAULT '{}',
  -- {"recency_days_gap": 0.35, "order_frequency_drop": 0.28, "avg_order_value_drop": 0.20, ...}
  -- key = feature name, value = SHAP value (importance)

  -- Model traceability
  model_version        VARCHAR(30) NOT NULL,
  computed_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Action tracking
  winback_triggered_at TIMESTAMPTZ,  -- đã trigger win-back campaign chưa

  -- Audit
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, customer_id)  -- 1 KH = 1 prediction hiện tại (upsert)
);

CREATE INDEX idx_ccp_risk ON customer_churn_predictions (tenant_id, risk_level, churn_probability DESC);
CREATE INDEX idx_ccp_high_risk ON customer_churn_predictions (tenant_id, churn_probability DESC)
  WHERE churn_probability >= 0.7;  -- partial index cho at-risk dashboard
CREATE INDEX idx_ccp_computed_at ON customer_churn_predictions (tenant_id, computed_at DESC);
```

---

### Bảng 5: `customer_clv_predictions`

Customer Lifetime Value dự báo 12 tháng tới — model BG/NBD + Gamma-Gamma.

```sql
CREATE TABLE customer_clv_predictions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id            UUID NOT NULL REFERENCES tenants(id),
  customer_id          UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,

  -- CLV output
  predicted_clv_12m    DECIMAL(16,2) NOT NULL,  -- dự báo tổng doanh thu 12 tháng tới (VND)
  predicted_orders_12m DECIMAL(8,2),            -- dự báo số đơn hàng 12 tháng tới
  predicted_avg_order  DECIMAL(14,2),            -- dự báo giá trị đơn trung bình

  -- Model parameters (BG/NBD intermediate outputs)
  p_alive              DECIMAL(5,4),    -- probability customer is still "alive" (active)
  expected_purchases   DECIMAL(8,4),   -- expected future transactions

  -- Confidence
  confidence_level     DECIMAL(5,4),   -- model confidence (0-1)
  clv_percentile       SMALLINT,       -- percentile trong toàn bộ KH (1-100)

  -- Segment for CLV-based targeting
  clv_segment          VARCHAR(20) CHECK (clv_segment IN ('top_10pct', 'top_25pct', 'mid', 'low')),

  -- Model traceability
  model_version        VARCHAR(30) NOT NULL,
  computed_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Audit
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, customer_id)
);

CREATE INDEX idx_clv_value ON customer_clv_predictions (tenant_id, predicted_clv_12m DESC);
CREATE INDEX idx_clv_segment ON customer_clv_predictions (tenant_id, clv_segment, predicted_clv_12m DESC);
```

---

### Bảng 6: `customer_next_best_actions`

Gợi ý hành động tiếp theo per KH — output của collaborative filtering / rule-based hybrid.

```sql
CREATE TABLE customer_next_best_actions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  customer_id      UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,

  -- Action recommendation
  action_type      VARCHAR(50) NOT NULL,
  -- 'send_promo', 'upsell_product', 'cross_sell_category', 'schedule_call', 'assign_cskh'
  priority         SMALLINT NOT NULL DEFAULT 1,  -- 1 = highest, 5 = lowest

  -- For promo recommendations
  recommended_promo_id   UUID REFERENCES promotions(id),
  recommended_product_id UUID REFERENCES products(id),
  recommended_category   VARCHAR(100),

  -- Prediction quality
  expected_lift    DECIMAL(5,4),  -- expected conversion rate improvement (0-1 scale)
  confidence       DECIMAL(5,4),  -- confidence của recommendation

  -- Validity
  valid_from       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until      TIMESTAMPTZ NOT NULL,  -- expiry của recommendation này

  -- Fulfillment tracking
  status           VARCHAR(20) NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'acted', 'expired', 'dismissed')),
  acted_at         TIMESTAMPTZ,

  -- Model traceability
  model_version    VARCHAR(30),
  computed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Audit
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_nba_customer ON customer_next_best_actions (tenant_id, customer_id, priority, valid_until);
CREATE INDEX idx_nba_pending ON customer_next_best_actions (tenant_id, status, valid_until)
  WHERE status = 'pending';  -- index partial cho queue processing
```

---

### Bảng 7: `segment_movement_triggers`

Config: khi KH chuyển từ segment A → B, trigger campaign flow nào.

```sql
CREATE TABLE segment_movement_triggers (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),

  -- Movement pattern
  from_segment          VARCHAR(50),   -- null = ANY (mọi segment gốc đều trigger)
  to_segment            VARCHAR(50) NOT NULL,

  -- Action
  trigger_campaign_flow_id UUID,       -- FK tới marketing_automation_flows (ADR-0021)
  action_type           VARCHAR(30) NOT NULL DEFAULT 'start_campaign'
                        CHECK (action_type IN ('start_campaign', 'notify_cskh', 'assign_tag', 'no_action')),

  -- Notification (khi action_type = notify_cskh)
  notify_channel        VARCHAR(20) CHECK (notify_channel IN ('telegram', 'email', 'zalo_oa')),
  notify_template       TEXT,  -- template message (Jinja2 style: {{customer_name}}, {{segment}})

  -- Cool-down (tránh spam trigger)
  cooldown_hours        INTEGER DEFAULT 168,  -- 7 ngày default, không trigger lại nếu đã trigger gần đây

  -- Lifecycle
  is_active             BOOLEAN NOT NULL DEFAULT true,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by            UUID,

  -- Một movement pattern chỉ có 1 trigger active per tenant
  UNIQUE (tenant_id, from_segment, to_segment)
);

CREATE INDEX idx_smt_movement ON segment_movement_triggers (tenant_id, to_segment, is_active);
```

---

### Bảng 8: `ai_model_versions`

Registry model versions — track accuracy, promote/deprecate.

```sql
CREATE TABLE ai_model_versions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),

  -- Model identity
  model_type      VARCHAR(30) NOT NULL
                  CHECK (model_type IN ('rfm_segmentation', 'churn', 'clv', 'nba')),
  version         VARCHAR(30) NOT NULL,  -- 'v2026-05-04-001'
  description     TEXT,

  -- Performance metrics
  accuracy        DECIMAL(5,4),    -- overall accuracy (classification) hoặc R² (regression)
  precision_score DECIMAL(5,4),   -- precision (for churn)
  recall_score    DECIMAL(5,4),   -- recall (for churn, recall > precision vì false negative costly)
  f1_score        DECIMAL(5,4),
  auc_roc         DECIMAL(5,4),   -- AUC-ROC (for churn XGBoost)
  mae             DECIMAL(12,4),  -- MAE (for CLV)
  training_samples INTEGER,        -- số KH dùng để train

  -- Training metadata
  training_start_date DATE,
  training_end_date   DATE,
  hyperparams         JSONB,        -- model hyperparameters log

  -- Lifecycle
  status          VARCHAR(20) NOT NULL DEFAULT 'candidate'
                  CHECK (status IN ('training', 'candidate', 'production', 'deprecated', 'failed')),
  deployed_at     TIMESTAMPTZ,     -- khi promote lên production
  deprecated_at   TIMESTAMPTZ,

  -- Artifact location
  artifact_path   TEXT,            -- path tới serialized model (local VPS hoặc S3)

  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by      UUID,

  UNIQUE (tenant_id, model_type, version)
);

CREATE INDEX idx_amv_type_status ON ai_model_versions (tenant_id, model_type, status, deployed_at DESC);
```

---

## Seed Data: 13 Segment Mặc Định

```sql
-- 9 RFM chuẩn + 4 brand-specific
INSERT INTO segment_definitions (tenant_id, segment_code, name, description, color, sort_order,
  r_min, r_max, f_min, f_max, m_min, m_max, recommended_actions) VALUES

-- RFM champions (R:4-5, F:4-5, M:4-5)
(tid, 'champion',       'Khách VIP',         'Mua thường xuyên, giá trị cao, mới mua gần đây',     '#4CAF50', 1, 4,5, 4,5, 4,5,
  '[{"type":"exclusive_offer","priority":1},{"type":"loyalty_tier_up","priority":2}]'),

(tid, 'loyal',          'Trung thành',        'Mua thường xuyên, khá cao, mới mua',                  '#81C784', 2, 3,5, 3,5, 3,5,
  '[{"type":"loyalty_reward","priority":1},{"type":"upsell_premium","priority":2}]'),

(tid, 'potential_loyalist','Tiềm năng VIP',   'Mới mua, tần suất trung bình, có thể nâng',           '#D4A373', 3, 4,5, 2,3, 3,4,
  '[{"type":"send_promo","priority":1},{"type":"loyalty_enroll","priority":2}]'),

(tid, 'new_customer',   'Khách Mới',          'Mới mua lần đầu hoặc vài lần gần đây',               '#8B5E3C', 4, 4,5, 1,2, 1,2,
  '[{"type":"onboarding_flow","priority":1},{"type":"first_purchase_followup","priority":2}]'),

(tid, 'promising',      'Triển vọng',         'Mới mua, chưa nhiều nhưng giá trị khá',               '#A5D6A7', 5, 4,5, 1,2, 3,4,
  '[{"type":"product_education","priority":1},{"type":"bundle_offer","priority":2}]'),

(tid, 'need_attention', 'Cần Chú Ý',          'Chưa mua lâu, tần suất + giá trị trung bình',         '#FFF59D', 6, 2,3, 2,3, 2,3,
  '[{"type":"re_engagement","priority":1},{"type":"cskh_call","priority":2}]'),

(tid, 'about_to_sleep', 'Sắp Ngủ Đông',       'Chưa mua lâu, ít đơn, giá trị thấp',                 '#FFCC80', 7, 2,3, 1,2, 1,2,
  '[{"type":"wake_up_promo","priority":1},{"type":"survey_satisfaction","priority":2}]'),

(tid, 'at_risk',        'Nguy Cơ Bỏ',         'Từng mua nhiều nhưng lâu không mua — cần win-back',   '#EF9A9A', 8, 1,2, 3,5, 3,5,
  '[{"type":"winback_campaign","priority":1},{"type":"cskh_assign_high","priority":2}]'),

(tid, 'lost',           'Đã Mất',             'Rất lâu không mua, ít đơn, giá trị thấp',             '#BDBDBD', 9, 1,1, 1,2, 1,2,
  '[{"type":"last_chance_promo","priority":1}]'),

-- 4 brand-specific (không dùng RFM thresholds — AI classify dựa vào data)
(tid, 'lms_alumni',     'Cựu Học Viên LMS',   'Đã học Passion Link — kênh upsell supply',             '#CE93D8', 10, null,null,null,null,null,null,
  '[{"type":"alumni_supply_offer","priority":1}]'),

(tid, 'nmvat_b2b',      'B2B Nhà Máy',        'KH B2B NMVAT (1 trong 5 được phép)',                  '#80CBC4', 11, null,null,null,null,null,null,
  '[{"type":"b2b_account_review","priority":1}]'),

(tid, 'franchise',      'Nhượng Quyền',        'Đối tác nhượng quyền Wecha (PA-D)',                   '#F48FB1', 12, null,null,null,null,null,null,
  '[{"type":"franchise_support","priority":1}]'),

(tid, 'new_registered', 'Mới Đăng Ký',        'Có account nhưng chưa mua lần nào',                   '#E0E0E0', 13, null,null,null,null,null,null,
  '[{"type":"activation_flow","priority":1}]');
```

---

## API Endpoints (13 endpoint)

### Group 1: Segment Management

```
POST   /admin/customer-ai/segment/recompute
  Body: { force?: boolean, tenant_id?: string }
  Mô tả: Trigger manual recompute toàn bộ 14.756 KH (thay vì chờ cron 1h sáng)
  Auth: RBAC permission 'customer_ai.segment.recompute'
  Response: { job_id, estimated_duration_seconds, customer_count }

GET    /admin/customer-ai/segments
  Mô tả: List tất cả segment + customer count per segment
  Response: [{ segment_code, name, color, customer_count, avg_rfm, trend_7d }]
  Note: trend_7d = delta so với 7 ngày trước (lấy từ segment_history)

GET    /admin/customer-ai/segments/:code/customers
  Query: limit=100&offset=0&sort_by=rfm_total_score&order=desc
  Mô tả: Danh sách KH trong 1 segment (phân trang)
  Response: { customers: [{ customer_id, name, rfm_scores, clv, churn_probability }], total }
```

### Group 2: Customer Profile

```
GET    /admin/customer-ai/customers/:id/profile
  Mô tả: Full AI profile của 1 KH: RFM + segment + CLV + churn + NBA
  Response: {
    customer_id, segment: { code, name, computed_at },
    rfm: { r_score, f_score, m_score, recency_days, frequency, monetary },
    clv: { predicted_12m, p_alive, clv_segment },
    churn: { probability, risk_level, signals, predicted_churn_at },
    next_best_actions: [{ action_type, priority, recommended_promo, expected_lift }],
    segment_history: [{ from, to, to_at }]  // 6 tháng gần nhất
  }
  Auth: RBAC permission 'customer_ai.profile.view'
```

### Group 3: Churn & Win-back

```
GET    /admin/customer-ai/at-risk-customers
  Query: risk_level=high|critical&limit=100&page=1
  Mô tả: Danh sách KH churn_probability >= 0.7 (critical: >0.7, high: 0.5-0.7)
  Response: { customers: [...], total, avg_churn_probability }

POST   /admin/customer-ai/win-back/trigger
  Query: segment=at_risk|lost
  Body: { custom_flow_id?: string, dry_run?: boolean }
  Mô tả: Trigger win-back drip campaign cho toàn segment (link ADR-0021 marketing flow)
  Auth: RBAC permission 'customer_ai.campaign.trigger'
  Safeguard: dry_run=true → simulate, không gửi thật
```

### Group 4: Dashboard

```
GET    /admin/customer-ai/dashboard
  Mô tả: Overview: segment distribution pie + trend 30 ngày + churn stats + CLV top/bottom
  Response: {
    segment_distribution: [{ code, count, percentage }],
    segment_trend_30d: [{ date, champion, loyal, at_risk, ... }],  // daily timeseries
    churn_summary: { critical_count, high_count, avg_probability },
    clv_summary: { top_10pct_threshold, median_clv, total_predicted_12m },
    last_computed_at: timestamp
  }
```

### Group 5: Internal (NestJS → Python)

```
POST   /internal/ai-service/segment/predict
  Body: { tenant_id, customer_ids: string[] | 'all', rfm_window_days?: 365 }
  Mô tả: NestJS gọi Python service compute RFM + segment cho batch KH
  Note: Internal-only, không expose public

POST   /internal/ai-service/churn/predict-batch
  Body: { tenant_id, customer_ids: string[] | 'all' }
  Mô tả: XGBoost churn prediction batch

POST   /internal/ai-service/clv/predict-batch
  Body: { tenant_id, customer_ids: string[] | 'all', horizon_months?: 12 }
  Mô tả: BG/NBD + Gamma-Gamma CLV prediction batch

POST   /internal/ai-service/nba/recommend
  Query: customer_id=UUID
  Mô tả: Next Best Action recommendation cho 1 KH (real-time, dùng cho CSKH portal)
  Response: { actions: [{ action_type, product_id, promo_id, expected_lift, confidence }] }
```

### Group 6: Model Management

```
GET    /admin/customer-ai/models
  Mô tả: List tất cả model versions + accuracy metrics + status
  Response: [{ model_type, version, accuracy, auc_roc, f1_score, status, deployed_at }]
  Auth: RBAC permission 'customer_ai.models.view'

POST   /admin/customer-ai/models/:id/promote
  Mô tả: Promote model candidate → production (deprecated model cũ tự động)
  Auth: RBAC permission 'customer_ai.models.promote'
  Safeguard: Chỉ promote nếu accuracy >= model production hiện tại - 5%
```

---

## Auto Campaign Integration

### Cron Daily 1h Sáng

```
Cron: 0 1 * * *  (Asia/Ho_Chi_Minh timezone)

Step 1: Python service gọi GET /internal/customers?tenant_id=X&limit=all
        → Lấy customer_id list từ Postgres

Step 2: Compute RFM cho all 14.756 KH
        Input: orders, order_items (12 tháng gần)
        Output: rfm_r/f/m raw values + quintile scores

Step 3: Map RFM scores → segment_code (dùng segment_definitions thresholds)
        UPSERT customer_segments_dynamic

Step 4: Detect segment movement
        SELECT prev.segment_code AS from_seg, cur.segment_code AS to_seg
        FROM customer_segments_dynamic cur
        JOIN customer_segment_history prev ON ...
        WHERE from_seg != to_seg
        → INSERT customer_segment_history (from, to, to_at, trigger_fired=false)

Step 5: Process movement triggers (NestJS worker job)
        FOR EACH unfired history row:
          LOOKUP segment_movement_triggers (from_segment, to_segment)
          IF trigger found AND cooldown not active:
            → POST /internal/marketing-automation/flow/:id/start
              { customer_id, context: { from_segment, to_segment } }
            → UPDATE customer_segment_history SET trigger_fired=true, trigger_flow_id=X

Step 6: Churn prediction batch
        Python XGBoost predict all KH
        UPSERT customer_churn_predictions

Step 7: CLV prediction batch
        Python BG/NBD predict all KH
        UPSERT customer_clv_predictions

Step 8: NBA refresh (top 1000 active KH + all at-risk)
        UPSERT customer_next_best_actions (expire old, insert new)

Step 9: Alert CSKH manager
        Top 100 KH churn_probability >= 0.7 mà chưa được assigned
        → Telegram notification tới CSKH manager channel
        Format: "100 KH nguy cơ churn cao cần xử lý: [link dashboard]"

Step 10: Log run result
        INSERT ai_model_versions run log
        Cập nhật dashboard metrics
```

### Segment Movement → Campaign Trigger Mapping (Default)

| From | To | Action |
|------|----|--------|
| `loyal` | `at_risk` | Start win-back flow + notify CSKH high priority |
| `champion` | `at_risk` | Start VIP win-back + CEO notification |
| `any` | `lost` | Last-chance campaign (1 lần, không repeat) |
| `new_registered` | `new_customer` | Onboarding completion flow |
| `new_customer` | `about_to_sleep` | Early activation promo |
| `need_attention` | `at_risk` | Re-engagement flow |
| `promising` | `loyal` | Reward + tier promotion notification |

---

## ML Model Specifications

### Model 1: RFM Segmentation (Rule-based + Quintile)

```python
# Không dùng thư viện ML phức tạp — pure pandas + SQL
# Python service (reuse ADR-0024 service)

def compute_rfm(customer_ids: list, tenant_id: str, window_days: int = 365):
    # 1. Query Postgres: orders per customer trong window_days
    # 2. Compute raw R, F, M per customer
    # 3. Qcut thành quintile 1-5 (pd.qcut với 5 bins)
    # 4. Map (R_score, F_score, M_score) → segment_code via segment_definitions thresholds
    # 5. Return list of { customer_id, r, f, m, r_score, f_score, m_score, segment_code }
    ...
```

### Model 2: Churn Prediction (XGBoost Classifier)

- Library: `scikit-learn` + `xgboost` (đã có trong Python venv ADR-0024)
- Input features (15 features):
  - RFM scores (r, f, m, total)
  - Days since last order, days since first order
  - Order frequency trend (last 3 months vs previous 3 months)
  - Average order value + trend
  - Product category diversity (distinct categories)
  - Channel (online/offline/zalo)
  - Has loyalty points (boolean)
  - PA tier (encoded 1-4)
  - Last complaint (days since, nếu có từ ADR-0020)
- Output: `churn_probability` (0-1), feature importance (SHAP values)
- Retrain: weekly (không daily — tránh overfitting fluctuation)
- Evaluation: AUC-ROC > 0.75 mới promote lên production

### Model 3: CLV Prediction (BG/NBD + Gamma-Gamma)

- Library: `lifetimes` (Python package — standard cho non-contractual CLV)
  - `BetaGeoFitter` (BG/NBD model predict số lần mua tương lai)
  - `GammaGammaFitter` (predict monetary value per transaction)
  - Tài liệu: https://lifetimes.readthedocs.io/
- Input: `frequency`, `recency`, `T` (age của KH), `monetary_value`
- Output: `predicted_clv_12m`, `p_alive`, `expected_purchases`
- Retrain: monthly (model BG/NBD ổn định, không cần retrain thường)
- Note: Chỉ train trên KH có ít nhất 2 lần mua (BG/NBD yêu cầu repeat purchase)

### Model 4: Next Best Action (Item-based Collaborative Filtering)

- Library: `implicit` (ALS matrix factorization — fast, sparse data friendly)
  - Tài liệu: https://benfred.github.io/implicit/
- Input: customer × product purchase matrix (sparse)
- Output: top-K product/promo recommendations per customer
- Hybrid fallback: nếu KH <3 giao dịch → content-based (recommend theo segment + category affinity)
- Retrain: weekly

---

## Bảo mật & Privacy

1. **Không lưu PII trong bảng AI**: `customer_segments_dynamic`, `customer_churn_predictions`, `customer_clv_predictions`, `customer_next_best_actions` chỉ lưu `customer_id` (UUID) — không có name, phone, email. Join về `customers` khi hiển thị.
2. **Không share data ra ngoài**: Python service chạy nội bộ, truy cập Postgres qua localhost — tuân thủ NĐ 13/2023 (không transfer PII sang third-party AI).
3. **RBAC permission**: 4 permission riêng (`customer_ai.segment.*`, `.profile.*`, `.campaign.*`, `.models.*`)
4. **Audit log**: Mọi action (recompute trigger, win-back trigger, model promote) log vào `audit_logs` table (chuẩn multi-tenant audit)
5. **NMVAT B2B guard**: Endpoint segment/customers phải filter — NMVAT B2B 5 KH không được visible qua customer-facing AI dashboard (chỉ visible với NMVAT admin role)

---

## Alternatives Cân Nhắc

### Alt A: Dùng SaaS (Segment.com / Klaviyo AI Recommendations)

- Ưu: Không cần build, có ngay
- Nhược: Upload toàn bộ 14.756 KH PII ra ngoài — vi phạm NĐ 13/2023 + bí mật công thức NL; Chi phí $200-500/tháng; Không tích hợp được loyalty tier PA; Vendor lock-in
- **Bác bỏ**: Security + compliance > convenience

### Alt B: Chỉ làm RFM thuần, không ML predictive

- Ưu: Đơn giản hơn, không cần Python ML models
- Nhược: Không phát hiện churn sớm; Không có CLV → không biết ai đáng đầu tư retention; NBA không có → CSKH vẫn mò mẫm
- **Bác bỏ**: Mục tiêu là proactive retention, không chỉ phân loại

### Alt C: Nhúng ML vào NestJS (TensorFlow.js)

- Ưu: Một service duy nhất
- Nhược: TF.js thiếu `lifetimes` BG/NBD và `implicit` collaborative filtering port; Performance yếu hơn scikit-learn native Python; Team NestJS phải học ML trong Python context vẫn dễ hơn
- **Bác bỏ**: Reuse Python ADR-0024 là lựa chọn tối ưu về chi phí và kỹ thuật

---

## Hệ Quả

### Tích cực

- Giảm churn: phát hiện và can thiệp sớm → target giảm 15-20% churn rate trong 6 tháng
- Tăng CLV: NBA recommendation → tăng cross-sell và upsell conversion
- Tiết kiệm CSKH: at-risk alert tự động → CSKH focus vào KH thật sự cần, không rải đều
- Campaign ROI: cá nhân hóa theo segment → open rate và conversion cao hơn spray-and-pray

### Rủi ro & Mitigation

| Rủi ro | Mức độ | Mitigation |
|--------|--------|------------|
| Data quality: orders thiếu, sai | Cao | Validation pipeline trước compute RFM; alert khi null rate >5% |
| Model accuracy thấp ban đầu | Trung bình | A/B test campaign (segment triggered vs control group) — link ADR-0021 A/B |
| Cold start KH <2 đơn (~30% KH mới) | Trung bình | Fallback rule-based cho KH cold-start |
| Python service overload khi compute 14K KH | Thấp | Batch size 500, async queue, cron chạy 1h sáng (low traffic) |
| Win-back trigger spam KH | Cao | Cooldown 7 ngày per trigger, consent check ADR-0021 |

---

## Tham Khảo

- ADR-0008 Loyalty Point System — tier PA-A/B/C/D foundation
- ADR-0021 Marketing Automation — drip flow engine, A/B test framework, consent management
- ADR-0024 AI Demand Forecast — Python FastAPI service infra (reuse)
- ADR-0023 B2B Portal NMVAT — 5 KH B2B whitelist
- Memory rule: NMVAT chỉ phục vụ đúng 5 KH B2B
- RFM framework: Hughes, A.M. (1994) "Strategic Database Marketing"
- BG/NBD model: Fader, Hardie, Lee (2005) "Counting Your Customers"
- lifetimes library: https://lifetimes.readthedocs.io/
- implicit library: https://benfred.github.io/implicit/
- scikit-learn XGBoost: https://scikit-learn.org/stable/

---

## Migration

Số migration: **0266–0273** (8 bảng, Opus CEO resolve final ordering khi deploy)

```
0266_ai_segment_definitions_up.sql
0267_ai_customer_segments_dynamic_up.sql
0268_ai_customer_segment_history_up.sql
0269_ai_customer_churn_predictions_up.sql
0270_ai_customer_clv_predictions_up.sql
0271_ai_customer_next_best_actions_up.sql
0272_ai_segment_movement_triggers_up.sql
0273_ai_model_versions_up.sql
```

---

*Status: Proposed — chờ Opus CEO ACK trước khi C3 AI bắt đầu Sprint*
