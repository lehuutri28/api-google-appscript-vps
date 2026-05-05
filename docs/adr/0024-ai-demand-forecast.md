# ADR-0024: AI Demand Forecast — Time-Series ML cho Dự Báo Nguyên Liệu Sản Xuất

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ACK + C10 Manufacturing review + Letri cấp data history 12 tháng)
> Reviewers: Opus CEO ERP, C3 AI, C10 Manufacturing, Letri

---

## Bối cảnh

**Vua An Toàn / NMVAT** là nhà máy sản xuất nguyên liệu F&B. Bán B2B cho 5 KH lớn (PLHCM / PLHN / PLCT / PLDN / KH_AV) và B2C qua nguyenlieuantoan.com. Vision C5: 50 → 200 → 1,000 quán trong 5 năm = sản lượng SX tăng 20x.

**Vấn đề hiện tại (2026-Q2):**

1. **Lập kế hoạch SX bằng tay**: Quản lý kho ước lượng nhu cầu tuần/tháng dựa kinh nghiệm → sai số lớn, không có baseline dữ liệu.
2. **Dead stock ~30%**: Nguyên liệu mua quá nhiều, tồn kho không luân chuyển → vốn chết ~30% giá trị tồn kho (ước tính hàng trăm triệu VND/quý).
3. **Stockout mất doanh thu**: Một số SKU hot hết hàng bất ngờ → 5 KH B2B không nhận được đơn → mất doanh thu + uy tín.
4. **Không có seasonality model**: Nhu cầu trà, phụ gia biến động theo mùa (Tết, hè, cuối năm) nhưng không được modeling.
5. **MRP thủ công**: Module mrp hiện có nhưng input demand là tay nhập → không tận dụng được lịch sử đơn hàng 14,756 KH đã có trong DB.
6. **Scale pressure**: Tăng 20x trong 5 năm → planning thủ công sẽ không scale. Cần tự động hóa ngay từ 2026.

**Dữ liệu hiện có để train:**

- `orders` + `order_items`: 14,756 KH, lịch sử đủ để extract demand signal
- `manufacturing_orders`: lịch sử SX per product per period
- `inventory_movements`: inbound/outbound movements per SKU per ngày
- `forecast_* tables`: chưa có, sẽ tạo trong ADR này

---

## Quyết định

**Xây dựng AI Demand Forecast service độc lập** gồm:

1. **Python FastAPI service** riêng — tách biệt hoàn toàn với NestJS main app
2. **Multi-model approach**: Facebook Prophet (mặc định) + ARIMA fallback + XGBoost khi có nhiều features
3. **Cron daily 2h sáng**: train + predict top 100 SKU, backtest 30 ngày gần nhất
4. **6 bảng DB Postgres** lưu model metadata, predictions, actuals, features, alerts, backtest
5. **REST API** NestJS proxy qua internal endpoints → Python service
6. **Alert system**: 4 loại cảnh báo tự động → trigger MRP / Procurement / Telegram

---

## Lý do chọn approach này

### Tại sao Python service riêng (không nhúng NestJS)?

| Tiêu chí | Python FastAPI riêng | NestJS + TensorFlow.js | SaaS (Forecast.io / AWS Forecast) |
|----------|---------------------|----------------------|----------------------------------|
| Thư viện ML | Prophet/sklearn/pandas native, mature | TF.js hạn chế, thiếu Prophet port đủ tốt | Không cần build |
| Bảo trì | Team Python data science | Team NestJS phải học ML | Phụ thuộc vendor |
| Chi phí | ~5-10tr/tháng VPS Python | Chia sẻ NestJS server | ~50-200tr/tháng (AWS Forecast) |
| Kiểm soát data | Data ở Postgres nội bộ | Chia sẻ NestJS DB pool | Upload data ra ngoài |
| Scale | Scale Python service độc lập | Kéo theo NestJS scale | Auto-scale nhưng tốn tiền |
| Bảo mật NL công thức | Data không rời server | Data không rời server | Risk upload data nhạy cảm |

**Chọn Python FastAPI riêng** vì: chi phí thấp nhất, kiểm soát dữ liệu hoàn toàn (NL sản xuất = bí mật thương mại), team có thể hire data scientist sau, không phụ thuộc vendor.

### Tại sao Prophet làm mặc định?

Facebook Prophet được thiết kế cho business time series với:
- Seasonality tự động (yearly/weekly/daily)
- Holiday effects — hỗ trợ VN holidays (Tết, 30/4, 2/9)
- Missing data robust
- Hyperparameter tự động (không cần tune thủ công nhiều)
- Interpretable output (trend + seasonality decompose)
- Tài liệu: https://facebook.github.io/prophet/docs/quick_start.html

ARIMA làm fallback khi data ngắn (<12 tháng) hoặc Prophet overfit. XGBoost khi có external features (promo, weather).

### Tại sao không dùng LSTM/deep learning ngay?

- Yêu cầu data nhiều hơn (>2 năm mỗi SKU)
- Training time dài, cần GPU
- Black box khó giải thích cho CEO/quản lý
- Overkill cho 100-500 SKU ở scale hiện tại
- Có thể thêm sau khi có đủ data (2027+)

---

## Thiết kế Schema (6 bảng)

### Nguyên tắc chung

- Mọi bảng có `tenant_id UUID NOT NULL` (multi-tenant)
- `created_at`, `updated_at` timestamp audit
- `created_by UUID` cho audit log
- Index trên `(tenant_id, product_id, horizon_date)` và các query patterns chính

---

### Bảng 1: `forecast_models`

Lưu metadata của từng model đã train per product.

```sql
CREATE TABLE forecast_models (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  -- Model info
  model_type    VARCHAR(20) NOT NULL CHECK (model_type IN ('prophet', 'arima', 'xgboost', 'ensemble')),
  version       VARCHAR(20) NOT NULL,  -- e.g. "2026-05-04-v1"
  artifact_path TEXT,                  -- S3/R2 path to serialized model file

  -- Performance metrics (computed on validation set 20%)
  mae           DECIMAL(12,4),         -- Mean Absolute Error (absolute units)
  rmse          DECIMAL(12,4),         -- Root Mean Squared Error
  mape          DECIMAL(8,4),          -- Mean Absolute Percentage Error (0-1 scale)

  -- Training metadata
  training_start_date DATE NOT NULL,   -- earliest data point used
  training_end_date   DATE NOT NULL,   -- latest data point used
  training_rows_count INTEGER,         -- number of observations
  hyperparams   JSONB,                 -- {changepoint_prior_scale: 0.05, ...}

  -- Lifecycle
  status        VARCHAR(20) NOT NULL DEFAULT 'candidate'
                CHECK (status IN ('training', 'candidate', 'production', 'deprecated', 'failed')),
  trained_at    TIMESTAMPTZ,
  promoted_at   TIMESTAMPTZ,           -- when set to production
  deprecated_at TIMESTAMPTZ,

  -- Audit
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by    UUID,

  UNIQUE (tenant_id, product_id, version)
);

CREATE INDEX idx_forecast_models_product ON forecast_models (tenant_id, product_id, status);
CREATE INDEX idx_forecast_models_status  ON forecast_models (tenant_id, status, trained_at DESC);
```

---

### Bảng 2: `forecast_predictions`

Lưu dự báo nhu cầu từng ngày/tuần/tháng per product.

```sql
CREATE TABLE forecast_predictions (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id                UUID NOT NULL REFERENCES tenants(id),
  product_id               UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  model_id                 UUID NOT NULL REFERENCES forecast_models(id),

  -- Prediction
  horizon_date             DATE NOT NULL,           -- ngày dự báo (điểm tương lai)
  horizon_type             VARCHAR(10) NOT NULL DEFAULT 'daily'
                           CHECK (horizon_type IN ('daily', 'weekly', 'monthly')),
  predicted_qty            DECIMAL(14,4) NOT NULL,
  confidence_interval_low  DECIMAL(14,4),           -- 80% CI lower bound
  confidence_interval_high DECIMAL(14,4),           -- 80% CI upper bound
  unit                     VARCHAR(20),             -- kg / unit / liter

  -- Context at time of prediction
  current_stock_qty        DECIMAL(14,4),           -- tồn kho tại thời điểm predict
  safety_stock_qty         DECIMAL(14,4),           -- buffer an toàn (mức kế hoạch)
  predicted_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Audit
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  tenant_id_product_date   TEXT GENERATED ALWAYS AS (
                             tenant_id::text || '_' || product_id::text || '_' || horizon_date::text
                           ) STORED,

  UNIQUE (tenant_id, product_id, horizon_date, horizon_type, model_id)
);

CREATE INDEX idx_forecast_predictions_product_date
  ON forecast_predictions (tenant_id, product_id, horizon_date);
CREATE INDEX idx_forecast_predictions_horizon
  ON forecast_predictions (tenant_id, horizon_date)
  WHERE horizon_date >= CURRENT_DATE;
```

---

### Bảng 3: `forecast_actuals`

Lưu giá trị thực tế sau khi period qua — dùng để backtest và tune model.

```sql
CREATE TABLE forecast_actuals (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  -- Actual vs Predicted (khớp theo period_date + horizon_type)
  period_date   DATE NOT NULL,
  horizon_type  VARCHAR(10) NOT NULL DEFAULT 'daily'
                CHECK (horizon_type IN ('daily', 'weekly', 'monthly')),
  actual_qty    DECIMAL(14,4) NOT NULL,   -- actual demand (from order_items aggregate)
  predicted_qty DECIMAL(14,4),            -- prediction tại thời điểm đó (lookup từ predictions)
  error         DECIMAL(14,4)             -- actual - predicted (signed)
                GENERATED ALWAYS AS (actual_qty - COALESCE(predicted_qty, 0)) STORED,
  abs_error     DECIMAL(14,4)
                GENERATED ALWAYS AS (ABS(actual_qty - COALESCE(predicted_qty, 0))) STORED,

  -- Source reference
  model_id      UUID REFERENCES forecast_models(id),
  source        VARCHAR(30) DEFAULT 'order_aggregation'
                CHECK (source IN ('order_aggregation', 'inventory_movement', 'manual')),

  -- Audit
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, product_id, period_date, horizon_type)
);

CREATE INDEX idx_forecast_actuals_product_period
  ON forecast_actuals (tenant_id, product_id, period_date DESC);
CREATE INDEX idx_forecast_actuals_error
  ON forecast_actuals (tenant_id, abs_error DESC)
  WHERE abs_error IS NOT NULL;
```

---

### Bảng 4: `forecast_features`

Lưu feature importance và weight per product — giải thích model cho CEO/quản lý.

```sql
CREATE TABLE forecast_features (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL REFERENCES tenants(id),
  product_id   UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  model_id     UUID NOT NULL REFERENCES forecast_models(id),

  -- Feature
  feature_type VARCHAR(30) NOT NULL
               CHECK (feature_type IN (
                 'trend',
                 'yearly_seasonality',
                 'weekly_seasonality',
                 'daily_seasonality',
                 'holiday_tet',
                 'holiday_national',
                 'promo_campaign',
                 'weather_temperature',
                 'b2b_order_cycle',    -- chu kỳ đặt hàng B2B cố định
                 'new_branch_opening'  -- khai trương quán mới tăng demand
               )),
  weight       DECIMAL(8,6),           -- importance score (0-1, higher = more influential)
  description  TEXT,                   -- human-readable explanation

  -- Audit
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, product_id, model_id, feature_type)
);

CREATE INDEX idx_forecast_features_product ON forecast_features (tenant_id, product_id, model_id);
```

---

### Bảng 5: `forecast_alerts`

Cảnh báo tự động sinh ra từ prediction — trigger action trong supply chain.

```sql
CREATE TABLE forecast_alerts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  model_id      UUID REFERENCES forecast_models(id),

  -- Alert definition
  alert_type    VARCHAR(30) NOT NULL
                CHECK (alert_type IN (
                  'stockout_risk',     -- predicted demand > stock + safety buffer
                  'overstock',         -- predicted demand < current stock × 0.5
                  'reorder_due',       -- cần đặt NL trong 7 ngày
                  'forecast_confident' -- MAPE < 10%, auto-approve khuyến nghị
                )),
  severity      VARCHAR(10) NOT NULL DEFAULT 'medium'
                CHECK (severity IN ('critical', 'high', 'medium', 'low', 'info')),
  message       TEXT NOT NULL,

  -- Metrics tại thời điểm alert
  predicted_qty       DECIMAL(14,4),
  current_stock_qty   DECIMAL(14,4),
  days_to_stockout    INTEGER,         -- số ngày trước khi hết hàng (estimate)
  recommended_action  TEXT,            -- gợi ý hành động cụ thể

  -- Status
  status        VARCHAR(20) NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'acknowledged', 'actioned', 'dismissed', 'expired')),
  action_taken  TEXT,                  -- ghi chú hành động thực tế
  actioned_by   UUID,                  -- user_id người xử lý
  actioned_at   TIMESTAMPTZ,

  -- Trigger metadata
  alert_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  expires_at    TIMESTAMPTZ,           -- alert hết hiệu lực sau N ngày

  -- Linked records (action triggers)
  linked_mrp_order_id         UUID,    -- FK manufacturing order được tạo
  linked_procurement_order_id UUID,    -- FK purchase order được tạo

  -- Audit
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_forecast_alerts_pending
  ON forecast_alerts (tenant_id, status, severity, alert_date DESC)
  WHERE status = 'pending';
CREATE INDEX idx_forecast_alerts_product
  ON forecast_alerts (tenant_id, product_id, alert_date DESC);
```

---

### Bảng 6: `forecast_backtest_runs`

Lưu kết quả backtest định kỳ — track model degradation theo thời gian.

```sql
CREATE TABLE forecast_backtest_runs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  UUID NOT NULL REFERENCES tenants(id),
  model_id   UUID NOT NULL REFERENCES forecast_models(id),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  -- Backtest period
  backtest_start DATE NOT NULL,        -- ngày bắt đầu period test
  backtest_end   DATE NOT NULL,        -- ngày kết thúc period test
  horizon_days   INTEGER NOT NULL DEFAULT 30,  -- dự báo bao nhiêu ngày trước

  -- Metrics
  mae   DECIMAL(12,4) NOT NULL,        -- Mean Absolute Error
  rmse  DECIMAL(12,4) NOT NULL,        -- Root Mean Squared Error
  mape  DECIMAL(8,4) NOT NULL,         -- Mean Absolute Percentage Error (0-1 scale)
  bias  DECIMAL(12,4),                 -- systematic over/under prediction

  -- Interpretation
  grade VARCHAR(5)                     -- 'A' MAPE<5%, 'B' <10%, 'C' <20%, 'D' <30%, 'F' >=30%
        GENERATED ALWAYS AS (
          CASE
            WHEN mape < 0.05 THEN 'A'
            WHEN mape < 0.10 THEN 'B'
            WHEN mape < 0.20 THEN 'C'
            WHEN mape < 0.30 THEN 'D'
            ELSE 'F'
          END
        ) STORED,
  observations_count INTEGER,          -- số điểm dữ liệu trong backtest period
  note TEXT,

  -- Audit
  run_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_forecast_backtest_model ON forecast_backtest_runs (tenant_id, model_id, run_at DESC);
CREATE INDEX idx_forecast_backtest_product ON forecast_backtest_runs (tenant_id, product_id, run_at DESC);
```

---

## REST API Endpoints (10 endpoints)

### Admin Endpoints (NestJS → giao diện quản trị)

#### `POST /admin/forecast/train/:productId`
Manual retrain một sản phẩm cụ thể.

```
Request:  { model_type?: 'prophet' | 'arima' | 'xgboost', force?: boolean }
Response: { job_id, estimated_minutes, status: 'queued' }
Auth:     RBAC role 'forecast:write'
```

#### `GET /admin/forecast/predictions/:productId`
Xem dự báo theo horizon.

```
Query:    ?horizon=30&horizon_type=daily&model_version=production
Response: { product, model_version, predictions: [{date, qty, ci_low, ci_high}], features }
Auth:     RBAC role 'forecast:read'
```

#### `GET /admin/forecast/dashboard`
Top SKU cần chú ý nhất — dashboard tổng quan.

```
Query:    ?limit=20&sort=stockout_risk|overstock|high_mape
Response: {
  summary: { total_products, stockout_risk_count, overstock_count, avg_mape },
  top_alerts: [...],
  top_products: [{ product_id, name, predicted_30d, current_stock, alert_type, grade }]
}
Auth:     RBAC role 'forecast:read'
```

#### `GET /admin/forecast/alerts`
Danh sách cảnh báo theo status.

```
Query:    ?status=pending&severity=critical,high&product_id=...&page=1&limit=20
Response: { alerts: [...], pagination }
Auth:     RBAC role 'forecast:read'
```

#### `POST /admin/forecast/alerts/:id/action`
Admin phản hồi / xử lý cảnh báo.

```
Request:  { action: 'acknowledge' | 'trigger_mrp' | 'trigger_procurement' | 'dismiss', note?: string }
Response: { alert_id, status, linked_order_id? }
Side-effects: nếu action='trigger_mrp' → POST /manufacturing/mrp/auto-generate
Auth:     RBAC role 'forecast:write'
```

#### `GET /admin/forecast/accuracy`
Báo cáo accuracy backtest theo period và model.

```
Query:    ?model=prophet&period=2026-Q1&product_id=...&grade=A,B,C
Response: {
  period, model,
  summary: { avg_mape, avg_mae, grade_distribution: {A: N, B: N, C: N, D: N, F: N} },
  by_product: [{ product_id, name, mae, rmse, mape, grade }]
}
Auth:     RBAC role 'forecast:read'
```

#### `GET /admin/forecast/models`
Lịch sử model versions per product.

```
Query:    ?product_id=...&status=all|production|candidate
Response: { models: [{ id, version, model_type, mae, rmse, mape, status, trained_at }] }
Auth:     RBAC role 'forecast:read'
```

#### `POST /admin/forecast/models/:id/promote`
Promote model candidate lên production.

```
Request:  { reason?: string }
Response: { model_id, version, promoted_at, previous_production_id }
Side-effects: deprecated previous production model
Auth:     RBAC role 'forecast:admin'
```

### Internal Endpoints (NestJS → Python service, không expose ra ngoài)

#### `POST /internal/forecast/python-service/predict`
NestJS gọi Python service để lấy predictions.

```
Request:  {
  product_id: string,
  horizon_days: number,        -- 30 | 60 | 90
  model_version: string,       -- 'production' | specific version
  features?: { holidays: boolean, promos?: [...] }
}
Response: {
  product_id, model_version,
  predictions: [{ ds: '2026-05-05', yhat: 120.5, yhat_lower: 95.0, yhat_upper: 148.0 }],
  components: { trend: [...], weekly: [...], yearly: [...] }
}
```

#### `POST /internal/forecast/python-service/train`
NestJS trigger Python service train model.

```
Request:  {
  product_id: string,
  model_type: 'prophet' | 'arima' | 'xgboost',
  training_data: [{ ds: '2026-01-01', y: 145.0 }],  -- date + demand value
  hyperparams?: { ... }
}
Response: {
  job_id, model_version,
  metrics: { mae, rmse, mape },
  artifact_path: 'r2://forecast-models/...'
}
```

---

## Training Pipeline (Cron 2h sáng daily)

```
[Cron 02:00 daily - NestJS Scheduler]
    |
    v
1. Pull historical orders (last 12-18 months)
   - JOIN order_items ON orders
   - GROUP BY product_id, DATE TRUNC('day', created_at)
   - Filter: order status = completed/delivered
   - Filter: top 100 SKU by revenue/volume
    |
    v
2. Feature engineering (Python service)
   - Weekday encoding (Mon=0, ..., Sun=6)
   - Holiday flag (VN holidays: Tết/30-4/2-9/1-1 dương lịch)
   - Promo flag (JOIN promotion_campaigns nếu có)
   - Branch opening event (JOIN branches.opened_at)
   - 7-day rolling average (smoothing)
    |
    v
3. Train models per product
   a. Prophet (default)
      - changepoint_prior_scale=0.05 (default, conservative)
      - seasonality_mode='multiplicative' cho data có variance lớn
      - add_country_holidays(country='VN')
      - Validation: TimeSeriesSplit(n_splits=5)
   b. ARIMA fallback (nếu Prophet MAPE > 30%)
      - auto_arima từ pmdarima (tự chọn p,d,q)
      - seasonal=True, m=7 (weekly seasonality)
   c. XGBoost (nếu có external features: promo, weather)
      - Features: lag_7, lag_14, lag_28, weekday, month, is_holiday
      - n_estimators=200, max_depth=6, learning_rate=0.1
    |
    v
4. Backtest last 30 days
   - Walk-forward validation: train on t-30 → predict t-1
   - Calculate MAE, RMSE, MAPE per product per model
   - Grade A/B/C/D/F
    |
    v
5. Pick best model per product
   - Primary sort: MAPE ascending
   - Tie-break: RMSE ascending
   - Save to forecast_models (status='candidate')
    |
    v
6. Predict next 30/60/90 days
   - horizon_type='daily' (30 ngày chi tiết)
   - Save to forecast_predictions
    |
    v
7. Generate alerts
   - Stockout risk: predicted_30d_total > current_stock + safety_buffer
   - Overstock: predicted_30d_total < current_stock × 0.5
   - Reorder due: days_to_stockout ≤ 7
   - Save to forecast_alerts (status='pending')
    |
    v
8. Send Telegram alert (top 5 critical)
   - Format: "🔴 [SP_NAME] sẽ hết hàng trong X ngày. Tồn: Y kg. Dự báo tháng: Z kg."
   - Chỉ gửi severity = critical, status = pending
    |
    v
9. Promote best model → production (if MAPE improved ≥ 5% vs current production)
    |
    v
[END - Total runtime estimate: 20-40 phút cho 100 SKU]
```

---

## 4 Alert Types

| Alert | Severity | Trigger Logic | Recommended Action |
|-------|----------|--------------|-------------------|
| Stockout risk | critical/high | `SUM(predicted_qty, 30d) > current_stock + safety_stock` | Auto trigger MRP → SX ngay |
| Overstock | medium | `SUM(predicted_qty, 30d) < current_stock × 0.5` | Pause SX, suggest discount/bundle |
| Reorder due | high | `days_to_stockout ≤ 7` (NL nhập từ NCC) | Email NCC qua Procurement module |
| Forecast confident | info | `mape < 0.10` (MAPE < 10%) | Auto-approve MRP recommendations |

**Severity mapping:**
- `critical`: days_to_stockout ≤ 3 hoặc overstock > 200% demand
- `high`: days_to_stockout ≤ 7 hoặc overstock 150-200%
- `medium`: days_to_stockout 7-14
- `low/info`: forecast confident, informational only

---

## Hệ quả

### Tích cực

1. **Giảm dead stock từ ~30% xuống mục tiêu ~10%** trong 6-12 tháng (mục tiêu, dựa MAPE < 20%)
2. **Tự động hóa lập kế hoạch SX**: Top 100 SKU được dự báo hàng ngày → quản lý SX chỉ review exception
3. **Scale được 20x**: Khi mở 200-1,000 quán, demand tăng nhưng hệ thống vẫn tự vận hành
4. **Audit trail đầy đủ**: Mọi prediction, backtest, alert, action đều có log → truy vết khi cần

### Rủi ro và giảm thiểu

| Rủi ro | Xác suất | Giảm thiểu |
|--------|----------|-----------|
| Data quality: orders không đầy đủ | Cao | Validate input data trước khi train; minimum 90 ngày mới train |
| Model overfit (ít data) | Trung bình | TimeSeriesSplit validation + ARIMA fallback; cảnh báo nếu training_rows < 60 |
| Python service down | Thấp | NestJS fallback về rule-based: predict = avg_30d × 1.2 |
| False alerts gây nhiễu | Trung bình | Threshold tuning + snooze 24h per product per alert_type |
| Dữ liệu NL công thức bị leak | Thấp | RBAC forecast:read chỉ cho quản lý kho+SX; không expose công thức, chỉ expose qty |

### Không thay đổi

- Module MRP hiện có: forecast chỉ là **input mới** cho MRP, không thay thế
- Module manufacturing/production-schedule: tích hợp qua alert action trigger_mrp
- KHÔNG động Docker n8n container (per memory rule)
- Procurement module (ADR-0018): reorder_due alert trigger qua module này

---

## Alternatives đã xem xét

### A. NestJS + TensorFlow.js

**Bị loại** vì:
- TF.js không có Prophet implementation đủ tốt (VN holiday support yếu)
- Blocking event loop khi train → ảnh hưởng API performance
- Khó hire developer vừa biết NestJS vừa biết ML đủ sâu

### B. SaaS: Forecast.io / AWS Forecast / Google Vertex AI

**Bị loại** vì:
- AWS Forecast: ~$0.60/1,000 predictions + data ingestion cost → ước ~50-150tr/tháng ở scale 1,000 quán
- Upload data NL sản xuất ra cloud nước ngoài: vi phạm chính sách bảo mật công thức bí mật
- Phụ thuộc vendor, khóa vào AWS ecosystem
- Latency cao (cross-region API call)

### C. Excel + Power BI

**Bị loại** vì:
- Manual update → không scale
- Không real-time alert
- Không tích hợp được với ERP MRP trigger
- Phù hợp cho báo cáo, không phải operational decision-making

### D. Chờ đủ data rồi mới build (defer)

**Bị loại** vì:
- Data đang được ghi liên tục ngay bây giờ trong `orders` — delay = mất data lịch sử clean
- Dead stock 30% = vốn chết hàng tháng. ROI positive sau 3-4 tháng deploy
- Vision 1,000 quán cần foundation forecast ngay từ 200 quán

---

## Migration Plan

**6 migration files** (số tiếp theo sau migration hiện tại — Opus CEO xác nhận số chính xác):

```
0196_create_forecast_models.sql
0197_create_forecast_predictions.sql
0198_create_forecast_actuals.sql
0199_create_forecast_features.sql
0200_create_forecast_alerts.sql
0201_create_forecast_backtest_runs.sql
```

Áp dụng theo thứ tự (dependency: predictions → models, actuals → models, features → models).

---

## Tham khảo

- Facebook Prophet documentation: https://facebook.github.io/prophet/docs/quick_start.html
- Prophet Python package: `prophet` (formerly `fbprophet`)
- pmdarima auto_arima: https://alkaline-ml.com/pmdarima/
- XGBoost: https://xgboost.readthedocs.io/en/stable/
- scikit-learn TimeSeriesSplit: https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html
- ADR-0010 Manufacturing/MRP (base module)
- ADR-0018 Procurement/Vendor Management
- MEMORY: BẢO MẬT NL sản xuất KHÔNG leak POS — áp dụng cho forecast data cũng vậy
- MEMORY: NMVAT chỉ phục vụ ĐÚNG 5 KH B2B — forecast phải account cho demand pattern 5 KH này
