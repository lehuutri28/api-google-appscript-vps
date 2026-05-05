# BRIEF: AI Demand Forecast — Implementation Plan

> Created: 2026-05-04
> Author: Worker Sonnet 4.6
> ADR: ADR-0024
> Status: Draft — chờ Opus CEO approve + Letri xác nhận budget compute

---

## Tóm tắt

Xây dựng AI Demand Forecast cho NMVAT để tự động dự báo nhu cầu nguyên liệu sản xuất, giảm dead stock từ ~30% xuống mục tiêu ~10%, và scale được tới 1,000 quán trong 5 năm. Gồm Python FastAPI service riêng + 6 bảng DB + 10 REST endpoints.

---

## Effort Estimate

| Phase | Nội dung | Owner | Tuần |
|-------|----------|-------|------|
| P0 Setup | Python service scaffold, Docker Compose dev, CI/CD pipeline | C3 AI | Tuần 1 |
| P1 Data | ETL pipeline: pull orders → format Prophet input, feature engineering | C3 AI + C10 Mfg | Tuần 2 |
| P2 Models | Train Prophet + ARIMA + XGBoost per SKU, backtest, grade | C3 AI | Tuần 3 |
| P3 API | NestJS: 8 admin endpoints + 2 internal endpoints, RBAC | C1 BE | Tuần 4 |
| P4 Alerts | Alert generation, Telegram notification, trigger MRP/Procurement | C1 BE + C10 Mfg | Tuần 5 |
| P5 UI | Dashboard top SKU, alert list, accuracy report, model history | C9 FE/UX | Tuần 6 |
| P6 Backtest QA | End-to-end test 5 cases, production readiness, doc | C8 QA | Tuần 7-8 |

**Tổng: 7-8 tuần**. Có thể song song P3+P2 từ tuần 3.

---

## Migrations

6 file migration, Opus CEO xác nhận số cuối cùng trước khi apply:

```
0196_create_forecast_models
0197_create_forecast_predictions
0198_create_forecast_actuals
0199_create_forecast_features
0200_create_forecast_alerts
0201_create_forecast_backtest_runs
```

**Lưu ý migration coordination** (per memory rule): check số migration mới nhất trong TASK_LOG trước khi commit. Số 0196-0201 là placeholder — Opus CEO xác nhận gap hiện tại.

---

## Dependency & Coordination

### Cần từ Letri

1. **Data history 12 tháng**: Xác nhận `orders` + `order_items` data từ 2025-05 đến nay là clean (không có bulk delete, không import test data vào production). Worker cần sample để validate schema.
2. **Budget compute**: Duyệt 20-30tr/tháng cho VPS Python service + R2 storage (xem chi tiết bên dưới).
3. **Safety stock policy**: Mức buffer an toàn per category (NL trà / phụ gia / hương liệu) — hiện chưa có trong DB.

### Cần từ C10 Manufacturing

- Xác nhận schema `manufacturing_orders` + `mrp_demands` để forecast biết trigger đúng
- Cung cấp `safety_stock_qty` mặc định per product (quản lý kho define)
- Review alert action `trigger_mrp` → đảm bảo auto-MRP không tạo trùng order

### Cần từ C3 AI

- Setup Python FastAPI service trên VPS riêng (không dùng NestJS server)
- Model artifact storage: Cloudflare R2 bucket `wecha-forecast-models`
- Implement training pipeline (xem ADR-0024 Pipeline section)

### Cần từ C1 Backend

- 10 NestJS endpoints (proxy + business logic)
- RBAC: 3 permissions (`forecast:read`, `forecast:write`, `forecast:admin`)
- Cron job: NestJS `@Cron('0 2 * * *')` trigger Python training

### Cần từ C9 Frontend

- Dashboard `/admin/forecast/dashboard` — top 20 SKU, alert badges
- Alert list page `/admin/forecast/alerts` với filter + action buttons
- Accuracy report `/admin/forecast/accuracy` — grade chart per model
- Model history `/admin/forecast/models?product=X`

---

## Cost Estimate

### Python Service VPS

| Item | Spec | Chi phí/tháng |
|------|------|--------------|
| VPS Python FastAPI | 4 vCPU / 8GB RAM (train 100 SKU/ngày) | ~3-5tr VND |
| Cloudflare R2 storage | Model artifacts ~10GB/tháng | ~1-2tr VND |
| DB storage (6 bảng) | ~500MB/năm (predictions 365×100 rows) | Shared Postgres, không cộng thêm |
| Telegram Bot API | Free | 0 |

**Tổng compute: ~4-7tr VND/tháng** (rẻ hơn ước ban đầu 20-30tr; 20-30tr là estimate cao cho scale 1,000 quán với GPU training).

**Scale 1,000 quán (2030)**:
- Train 500+ SKU daily → cần 8-16 vCPU, có thể cần GPU VPS
- Ước ~15-25tr/tháng ở scale đó

### ROI estimate

- Dead stock giảm từ 30% → 10% = giải phóng ~20% tồn kho
- Nếu tổng tồn kho ~500tr VND → giải phóng ~100tr VND vốn lưu động
- Chi phí build: 8 tuần × 2 worker (C3+C1) → đã trong budget dev
- **Payback: dưới 3 tháng** sau deploy nếu đạt MAPE < 20%

---

## Test Cases (5 cases)

### TC-01: Training Pipeline

```
Given: Product "Trà Xanh Thượng Hạng" có 365 ngày data orders
When: POST /internal/forecast/python-service/train
Then:
  - forecast_models record được tạo với status='candidate'
  - mae, rmse, mape không null
  - artifact_path trỏ đến R2 path hợp lệ
  - Grade được tính đúng (MAPE < 10% → A, v.v.)
```

### TC-02: Prediction (30 ngày)

```
Given: Model production đã có cho product X
When: GET /admin/forecast/predictions/:productId?horizon=30
Then:
  - 30 rows trong response (1 per day)
  - confidence_interval_low <= predicted_qty <= confidence_interval_high
  - Không có ngày bị skip trong horizon
  - horizon_date > CURRENT_DATE
```

### TC-03: Backtest Report

```
Given: Đã train model + đã có actuals 30 ngày
When: GET /admin/forecast/accuracy?period=2026-Q2&model=prophet
Then:
  - grade_distribution sum = total products tested
  - avg_mape = mean của tất cả product mape trong period
  - by_product list sort by mape asc
```

### TC-04: Alert Generation + Action

```
Given: Product Y: current_stock=10kg, predicted_30d=500kg, safety_stock=50kg
When: Cron chạy xong
Then:
  - forecast_alerts record với alert_type='stockout_risk', severity='critical'
  - days_to_stockout <= 1
When: POST /admin/forecast/alerts/:id/action {action: 'trigger_mrp'}
Then:
  - alert.status = 'actioned'
  - linked_mrp_order_id không null
  - manufacturing_orders record được tạo
```

### TC-05: Model Retrain + Promote

```
Given: Model candidate v2 có MAPE=0.08, model production v1 có MAPE=0.12
When: POST /admin/forecast/models/:v2_id/promote
Then:
  - v2 status = 'production'
  - v1 status = 'deprecated'
  - v1.deprecated_at = NOW() (approximately)
  - Subsequent predictions dùng v2
```

---

## Không scope vào lần này (defer)

- Weather API integration (nhiệt độ ảnh hưởng nhu cầu trà) — Phase 2
- LSTM/deep learning models — Phase 2 (cần 2+ năm data)
- B2C website demand signal (Google Analytics integration) — Phase 2
- Multi-variate exogenous features (macro economic data) — Phase 3
- Mobile push notification cho quản lý kho — Phase 2

---

## RBAC Permissions cần thêm

```typescript
// src/auth/permissions.ts — cần add vào enum
'forecast:read'   // xem dự báo, alert, accuracy
'forecast:write'  // trigger train manual, action alerts
'forecast:admin'  // promote models
```

**Default role assignment:**
- `warehouse_manager`: `forecast:read` + `forecast:write`
- `production_manager`: `forecast:read` + `forecast:write`
- `super_admin`: tất cả

---

## Architecture Diagram (text)

```
[NestJS Main App]
    |
    |-- GET /admin/forecast/* --> [ForecastController] --> [ForecastService]
    |                                                           |
    |                                              [Postgres: 6 forecast_* tables]
    |                                                           |
    |                                         [Internal HTTP call to Python service]
    |
    |-- POST /internal/forecast/python-service/* --> [HTTP Client] --> [Python FastAPI]
                                                                            |
                                                              [Prophet / ARIMA / XGBoost]
                                                                            |
                                                              [Cloudflare R2: model artifacts]
                                                                            |
                                                              [Return predictions to NestJS]

[NestJS Scheduler @Cron('0 2 * * *')]
    --> ForecastTrainingJobService.runDailyPipeline()
    --> Pull orders from Postgres
    --> POST /internal/forecast/python-service/train (per product batch)
    --> Save results to forecast_* tables
    --> Generate alerts
    --> Send Telegram
```

---

## Checklist trước deploy

- [ ] Migration numbers xác nhận với Opus CEO (không trùng C10/C1/C9 wave khác)
- [ ] Python service deployed trên VPS riêng, health check endpoint `/health` trả 200
- [ ] R2 bucket `wecha-forecast-models` tạo + credentials trong `.env` Python service (không paste vào chat)
- [ ] RBAC permissions `forecast:read/write/admin` seeded
- [ ] Cron test: chạy thủ công 1 lần, verify 5 TC trên
- [ ] Telegram bot token configured (per playbook deploy, dùng read -s)
- [ ] Letri verify dashboard local trước merge main

---

## Ghi chú bảo mật

- Model artifact (serialized file) KHÔNG chứa công thức NL — chỉ chứa time series coefficients
- Python service chỉ nhận `product_id` + `quantity per date` — KHÔNG nhận tên NL, KHÔNG nhận công thức
- `forecast:read` permission KHÔNG cho xem tên NL nếu user không có `inventory:read`
- Audit log: mọi train/predict/promote action ghi vào `audit_logs` table (per multi-tenant audit pattern)
