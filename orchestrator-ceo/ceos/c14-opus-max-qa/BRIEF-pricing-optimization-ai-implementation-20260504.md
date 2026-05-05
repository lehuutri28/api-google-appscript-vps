# BRIEF: Pricing Optimization AI — Implementation Plan
> ADR-0040 | Status: Proposed | Date: 2026-05-04
> Author: Worker Sonnet 4.6

---

## 1. Executive Summary

Module **Dynamic Pricing AI** cho phép hệ thống tự động đề xuất giá tối ưu cho từng SKU dựa trên demand thực tế (ADR-0024), giá đối thủ Shopee/Lazada/Tiki, mùa vụ, và RFM segment KH (ADR-0032). **Admin PHẢI approve trước khi apply** — không tự động thay đổi giá.

Ước tính tăng revenue **8-15%** trên hot SKU trong 3 tháng đầu triển khai. Không vi phạm contractual discount PA-D (12-15%) và giá niêm yết PA-A.

---

## 2. Effort & Timeline — 5-7 Tuần

| Wave | Nội dung | Tuần | Owner |
|------|---------|------|-------|
| **Wave 1** | DB schema 8 bảng (migration 0326-0333) + pricing_rules CRUD API + pricing_history immutable log | 1-2 | C2 Commerce + C1 BE |
| **Wave 2** | Python pricing optimizer module (mở rộng ADR-0024 service) + demand factor + season matrix + guardrail engine | 2-3 | C3 AI |
| **Wave 3** | Competitor monitor: n8n WF-PRICING-SCRAPE-01 (Shopee/Lazada) + pricing_competitor_data + competitor_factor | 3-4 | C11 N8N + C3 AI |
| **Wave 4** | Recommendations API + approve/reject flow + ADR-0035 BPM integration + segment offers API | 4-5 | C2 + C1 + C3 |
| **Wave 5** | A/B test engine + bundle recommendations (FP-Growth) + dashboard endpoint + C9 admin UI | 5-7 | C3 AI + C9 UX |

---

## 3. Migration Numbers — 0326 to 0333

| Migration | Bảng | Mô tả |
|-----------|------|-------|
| 0326 | `pricing_rules` | Rule giá per SKU (base/min/max/tier_overrides) |
| 0327 | `pricing_demand_index` | Demand score daily per SKU từ ADR-0024 |
| 0328 | `pricing_competitor_data` | Giá Shopee/Lazada/Tiki scrape |
| 0329 | `pricing_recommendations` | AI recommendations chờ admin approve |
| 0330 | `pricing_history` | IMMUTABLE audit log mọi price change |
| 0331 | `pricing_ab_tests` | A/B test 2 mức giá, max 20% traffic variant B |
| 0332 | `pricing_bundle_recommendations` | AI bundle combo cross-sell |
| 0333 | `pricing_segment_offers` | Giá riêng per RFM segment (CHAMPION/LOYAL/AT_RISK) |

**CRITICAL**: Opus CEO verify số 0326-0333 không conflict với migration đang pending ở branch khác.

---

## 4. Phân công

| CEO | Trách nhiệm |
|-----|-----------|
| **C3 AI** | Python pricing optimizer (demand_factor + season_factor + competitor_factor + guardrail engine) + FP-Growth bundle + cron 3h sáng |
| **C2 Commerce** | Tích hợp pricing với product_prices, POS checkout, B2B portal PA tier logic |
| **C1 BE** | NestJS controller/service/repository 12 endpoint + ADR-0035 BPM hook khi price approve |
| **C11 N8N** | WF-PRICING-SCRAPE-01 (Shopee/Lazada scrape + callback NestJS) + WF-PRICING-NOTIFY-01 (Telegram khi recommendation ready) |
| **C9 UX** | Admin UI: pricing dashboard + recommendation list + A/B test UI + bundle UI — Crystal Glass theme |
| **C8 QA** | 8 test case (xem mục 7) + performance test cron 3h + guardrail edge case |
| **Letri** | Q1: chốt min/max bound per SKU category; Q2: approval authority; Q3: SKU mapping Shopee; Q4: auto-approve policy; Q5: B2B segment scope |

---

## 5. Cost Estimate

| Item | Chi phí/tháng | Ghi chú |
|------|---------------|---------|
| Python service (pricing module) | 0 thêm | Chung VPS với ADR-0024 — reuse hoàn toàn |
| n8n cloud workflow scrape | ~500k-1tr | Nếu dùng n8n cloud; nếu n8n self-hosted = 0 thêm |
| Proxy rotation (tránh IP ban Shopee) | ~500k-2tr | Tùy tần suất scrape |
| AI compute (FP-Growth bundle) | ~1-2tr | Chạy daily, dataset 14.756 KH không quá lớn |
| **Tổng ước tính** | **~2-5tr/tháng** | Thấp hơn SaaS (Prisync $259/tháng = ~7tr) |

---

## 6. Guardrails Summary (6 Rule Bất Biến)

| # | Rule | Kỹ thuật enforce |
|---|------|-----------------|
| G1 | Tăng tối đa +10% / 7 ngày / SKU | `PricingGuardrail.MAX_INCREASE_PER_WEEK = 0.10` |
| G2 | Giảm tối đa -30% / lần apply | `PricingGuardrail.MAX_DECREASE_SINGLE = 0.30` |
| G3 | PA-D giữ contractual discount 12-15% | Hard override từ `tier_overrides.PA_D` — không qua AI |
| G4 | A/B test max 20% traffic variant B | `CONSTRAINT chk_traffic_split CHECK (traffic_split <= 20.0)` |
| G5 | Admin PHẢI approve — không tự apply | `status=pending` → approve flow → apply. KHÔNG có auto-apply path |
| G6 | Audit log mọi change | `pricing_history` IMMUTABLE, `change_source` bắt buộc |

---

## 7. Test Cases — 8 Scenario

| # | Test | Expected |
|---|------|----------|
| T1 | Tạo pricing_rule + generate recommendation cho SKU hot (demand_index=0.85) | optimal_price = base × 1.10 (clamped) — guardrail G1 |
| T2 | Generate recommendation cho SKU đang đắt hơn market 15% | competitor_factor < 1.0, recommended_price giảm 5-10% |
| T3 | Approve recommendation → verify pricing_history tạo với source='ai_recommendation' | Record history IMMUTABLE; product_prices updated |
| T4 | Reject recommendation → verify status=rejected, rejection_reason lưu | Không update product_prices |
| T5 | Start A/B test với traffic_split=25% | HTTP 400: vi phạm guardrail G4 (max 20%) |
| T6 | Start A/B test hợp lệ → declare winner B → verify recommendation pending tạo | Winner B → auto-create recommendation status=pending |
| T7 | Generate bundle recommendation cho anchor_sku → verify bundle_price < individual_total | FP-Growth tìm được item-set; bundle_price validated |
| T8 | SKU có tier_override PA_D=0.13 → generate recommendation | Recommendation ghi "PA-D contractual: giữ 13% discount", price không đổi theo AI |

---

## 8. Phụ thuộc & Blockers

| Blocker | Mô tả | Owner |
|---------|-------|-------|
| **B1 BLOCKING** | Letri chốt min_allowed / max_allowed per SKU category | Letri (Q1) |
| **B2 BLOCKING** | Letri xác nhận approval authority (ai được approve?) | Letri (Q2) |
| **B3 BLOCKING** | Letri cung cấp SKU mapping Shopee/Lazada cho competitor verify | Letri (Q3) |
| B4 | ADR-0024 Python service phải deployed trước Wave 2 | C3 AI |
| B5 | ADR-0035 BPM must be available cho price approval chain | C1 BE |
| B6 | Opus CEO verify migration range 0326-0333 không conflict | Opus CEO |

---

## 9. Compliance Notes

- Giá recommend = giá **chưa VAT**. Display thêm VAT theo ADR-0010.
- `pricing_history` KHÔNG có `UPDATE`/`DELETE` — append-only để đáp ứng audit requirement TT08/2025.
- Segment pricing dựa trên RFM behavior (scientifically-based) — không phân biệt đối xử theo vùng/giới tính.
- NL công thức không liên quan pricing module — pricing chỉ thấy SKU code, không thấy công thức NL.
- Tuân thủ memory rule: "Thu phải phân loại chịu thuế" — pricing module không tính báo cáo thuế.
