# BRIEF: AI Customer Segmentation + Auto Campaign — Implementation

> Created: 2026-05-04
> ADR: ADR-0032
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6)
> Status: DRAFT — chờ Opus CEO duyệt trước khi assign sprint

---

## Tóm tắt

Phân loại tự động 14.756 khách hàng (KH) thành 13 segment động theo hành vi mua (RFM), dự đoán churn, CLV, và gợi ý Next Best Action. Tích hợp trigger campaign tự động qua ADR-0021 Marketing Automation khi KH chuyển segment.

**Effort tổng:** 4–6 tuần
**Cost AI compute:** ~5-10tr/tháng (share Python service với ADR-0024, không tốn thêm VPS)
**Migration:** 0266–0273 (8 bảng)

---

## Điều kiện tiên quyết

1. ADR-0024 Python FastAPI service đã deploy (hoặc deploy cùng lúc)
2. ADR-0021 Marketing Automation cơ bản: marketing_automation_flows table tồn tại
3. ADR-0008 Loyalty Point table tồn tại (dùng làm feature trong churn model)
4. Data orders 12 tháng gần trong Postgres (current ERP data — đã có)
5. Letri duyệt: cost AI compute 5-10tr/tháng + assign C3 AI lead

---

## Phân công & Coordinate

| Owner | Trách nhiệm |
|-------|-------------|
| **C3 AI** | Python service: RFM compute, XGBoost churn, BG/NBD CLV, ALS NBA; Model training pipeline; Cron job integration |
| **C2 Commerce** | NestJS module `marketing/customer-ai/`; 13 REST endpoints; RBAC 4 permissions; Link ADR-0021 trigger flow |
| **C11 N8N** | N8N workflow: nhận segment movement event → route tới marketing flow; Telegram alert CSKH |
| **Letri** | Duyệt cost; Cấp data history 12 tháng (nếu cần export); Accept demo segment dashboard |

**Opus CEO**: Resolve migration ordering (0266-0273 vs số thực); Monitor PR merge; Deploy production sequence

---

## Sprint Breakdown (4–6 tuần)

### Tuần 1–2 (C3 AI + C2 Commerce parallel)

**C3 AI — Python RFM Engine:**
- Thêm module `customer_ai/` vào Python FastAPI service (ADR-0024 repo)
- Implement `compute_rfm()` function: query orders Postgres, pandas qcut, map thresholds
- Endpoint `POST /internal/ai-service/segment/predict` (batch)
- Unit test với 100 KH synthetic data (không dùng production data real PII)
- Verify: output đúng 13 segment, edge cases (KH 0 đơn → `new_registered`, KH 1 đơn → `new_customer`)

**C2 Commerce — NestJS Module Skeleton:**
- Tạo `apps/api/src/modules/marketing/customer-ai/` structure
- Migration 0266-0273 (Drizzle schema files — không apply production, chỉ local)
- Seed `segment_definitions` 13 rows
- RBAC 4 permissions: `customer_ai.segment.*`, `.profile.*`, `.campaign.*`, `.models.*`
- Endpoint skeleton (return 501 Not Implemented) cho cả 13 endpoints

### Tuần 3 (Core ML + API)

**C3 AI — Churn + CLV + NBA:**
- XGBoost churn model: train trên data hiện có, target AUC-ROC > 0.75
- BG/NBD + Gamma-Gamma CLV: dùng `lifetimes` library, train trên KH >=2 đơn
- ALS NBA: dùng `implicit` library, customer×product sparse matrix
- Endpoints: `/predict-batch` churn, CLV; `/recommend` NBA
- Log model metrics vào `ai_model_versions`

**C2 Commerce — API Implementation:**
- GET `/admin/customer-ai/segments` + `/segments/:code/customers`
- GET `/admin/customer-ai/customers/:id/profile` (join 5 bảng AI + customers)
- POST `/admin/customer-ai/segment/recompute` (trigger Python service)
- GET `/admin/customer-ai/at-risk-customers`

### Tuần 4 (Auto Campaign + Cron)

**C2 Commerce + C11 N8N — Trigger Integration:**
- Implement cron worker (NestJS `@Cron('0 1 * * *')`) — 10 bước pipeline
- Detect segment movement: compare `customer_segments_dynamic` vs `customer_segment_history`
- POST `/admin/customer-ai/win-back/trigger` → call ADR-0021 flow
- N8N workflow: nhận webhook event `segment.movement` → route theo `to_segment` → trigger campaign

**C3 AI — Alert Pipeline:**
- Step 9 cron: query top 100 churn_probability >= 0.7
- Gửi Telegram notification tới CSKH manager channel
- Format: "🔴 100 KH nguy cơ churn cao [list summary] — xem: https://erp.wecha.vn/admin/customer-ai/at-risk-customers"
  (Note: emoji dùng trong Telegram message, không trong code/report)

### Tuần 5 (Dashboard UI + Test)

**C2 Commerce (FE):**
- GET `/admin/customer-ai/dashboard` data
- UI page `/admin/customer-ai` — segment distribution chart + at-risk table
- UI customer profile panel — RFM scores + churn bar + NBA recommendations
- Wecha Crystal Glass brand: #4CAF50 matcha, #8B5E3C nâu, #D4A373 tea gold

**C14 QA — 8 Test Cases:**
1. Compute segment: 1 KH Champion (R=5,F=5,M=5) → verify segment_code='champion'
2. Compute segment: 1 KH lost (R=1,F=1,M=1) → verify segment_code='lost'
3. Churn predict: KH At Risk → churn_probability >= 0.7 trong test set
4. Win-back trigger: POST /win-back/trigger?segment=at_risk → verify marketing flow started + history trigger_fired=true
5. NBA recommend: customer với purchase history → return top 3 actions với expected_lift > 0
6. Cron pipeline: dry-run toàn bộ 10 step, verify không có exception, verify UPSERT counts
7. RBAC: user không có permission 'customer_ai.profile.view' → 403 Forbidden
8. NMVAT B2B guard: KH NMVAT không visible trong customer-facing dashboard

### Tuần 6 (Buffer + Production Deploy)

- Fix bugs từ QA
- Load test: 14.756 KH cron compute không quá 30 phút
- Deploy production sequence: migration → seed → cron enable → smoke test dashboard
- HANDOVER từ C3 AI: document model artifact paths, retrain schedule

---

## Migration Detail

```
0266_ai_segment_definitions_up.sql        — bảng định nghĩa 13 segment
0267_ai_customer_segments_dynamic_up.sql  — snapshot segment hiện tại (UNIQUE customer_id)
0268_ai_customer_segment_history_up.sql   — lịch sử movement (append-only)
0269_ai_customer_churn_predictions_up.sql — churn prediction (UNIQUE customer_id)
0270_ai_customer_clv_predictions_up.sql   — CLV prediction (UNIQUE customer_id)
0271_ai_customer_next_best_actions_up.sql — NBA recommendations
0272_ai_segment_movement_triggers_up.sql  — config trigger per movement
0273_ai_model_versions_up.sql             — model registry
```

Opus CEO: conflict-check số migration với C3/C10 branches trước khi apply production.

---

## Cost Estimate

| Item | Chi phí | Ghi chú |
|------|---------|---------|
| Python service VPS | +0 | Share với ADR-0024 (đã tính) |
| Compute time (14K KH daily) | ~2-5 phút/run | CPU-bound, không cần GPU |
| `lifetimes` + `implicit` + `xgboost` | 0 | Open source, pip install |
| Engineer effort | 4-6 tuần (C3+C2+C11) | Trong sprint allocation |
| **Total additional cost** | **0-0 VND infra** | Chỉ tốn engineer time |

Note: Chi phí 5-10tr/tháng đề cập là ước tính toàn bộ Python service (ADR-0024 + ADR-0032 cộng chung), không phải cost riêng ADR-0032.

---

## Definition of Done

- [ ] 8 bảng migration applied production, seed 13 segment definitions
- [ ] Cron daily 1h sáng chạy được toàn bộ 14.756 KH trong <30 phút
- [ ] 8/8 test cases QA pass
- [ ] Dashboard `/admin/customer-ai` accessible, data hiển thị đúng
- [ ] At-risk Telegram alert đã test với 1 KH sandbox
- [ ] Win-back campaign trigger: KH chuyển `loyal` → `at_risk` → marketing flow start (verify trong ADR-0021 logs)
- [ ] Model accuracy: Churn AUC-ROC >= 0.75 trên validation set
- [ ] RBAC: 4 permissions hoạt động đúng
- [ ] Zero PII trong bảng AI (audit: SELECT name FROM customer_segments_dynamic → no column)
- [ ] Letri demo: xem profile 1 KH thật + segment + churn score

---

## Xin Duyệt

Opus CEO cần quyết định:
1. **Sprint assign**: C3 AI + C2 Commerce sẵn sàng tuần nào?
2. **Migration number**: confirm 0266-0273 không conflict với branches đang có
3. **Letri ACK**: cost AI compute 5-10tr/tháng (share với ADR-0024) — acceptable?
4. **N8N trigger design**: C11 có integrate được vào N8N hiện tại không (xem ADR-0021 n8n pattern)?

---

*Brief này phục vụ Opus CEO phân công sprint. Sau khi được duyệt → C3 AI + C2 Commerce bắt đầu.*
