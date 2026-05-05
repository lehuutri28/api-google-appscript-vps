# BRIEF: Inventory Shrinkage AI Detection — Implementation Plan
> ADR-0037 | Created: 2026-05-04 | Author: Worker Sonnet 4.6
> Status: Awaiting Opus CEO ACK + Letri sign-off on privacy policy + C3 AI + C10 review

---

## Tóm tắt

Xây hệ thống phát hiện hao hụt tồn kho bằng AI cho 5 chi nhánh + nhà máy NMVAT. Daily compute 23h: so sánh expected vs actual per SKU per location, classify nguyên nhân (theft/spoilage/process_error/recording_error), tính NV risk score (HR-only), auto-tạo investigation ticket.

**Tiết kiệm mục tiêu**: 50-150 triệu/tháng từ phát hiện sớm shrinkage 1-3% revenue.

---

## Effort & Timeline

| Phase | Task | Effort | Owner |
|-------|------|--------|-------|
| Week 1-2 | Schema migration 0305-0312 + NestJS module + API skeleton | 2 tuần | C1 BE |
| Week 2-3 | Python service: baseline Prophet endpoint (reuse ADR-0024) | 1 tuần | C3 AI |
| Week 3-4 | Python service: XGBoost classifier bootstrap + training pipeline | 2 tuần | C3 AI |
| Week 4-5 | Daily cron compute: reconciliation logic per SKU per location | 1 tuần | C1 BE + C10 |
| Week 5 | NV risk scorer (rule-based) + RLS + audit log | 1 tuần | C1 BE + C6 |
| Week 6 | Alert routing (in-app + Telegram) + investigation ticket UX | 1 tuần | C1 BE + C9 |
| Week 6-7 | QA 8 test case + false positive tuning + go-live 1 CN pilot | 1 tuần | C14 QA |

**Tổng effort**: 5-7 tuần (parallel: C1 BE + C3 AI chạy song song từ Week 2)

---

## Migration Numbers

| Migration | Bảng | File |
|-----------|------|------|
| 0305 | `shrinkage_baselines` | `0305-create-shrinkage-baselines.sql` |
| 0306 | `shrinkage_events` | `0306-create-shrinkage-events.sql` |
| 0307 | `shrinkage_classifications` | `0307-create-shrinkage-classifications.sql` |
| 0308 | `shrinkage_investigations` | `0308-create-shrinkage-investigations.sql` |
| 0309 | `shrinkage_employee_risk_scores` | `0309-create-shrinkage-employee-risk-scores.sql` |
| 0310 | `shrinkage_shifts_correlation` | `0310-create-shrinkage-shifts-correlation.sql` |
| 0311 | `shrinkage_models` | `0311-create-shrinkage-models.sql` |
| 0312 | `shrinkage_alerts` | `0312-create-shrinkage-alerts.sql` |

**BLOCKING**: C14 verify range 0305-0312 không conflict với các ADR khác đang pending.

---

## Team Phối Hợp

### C3 AI (Python Service)
- Extend ADR-0024 Python FastAPI service: thêm `/shrinkage/` prefix endpoints
- Implement baseline Prophet training endpoint
- Implement XGBoost classifier với bootstrap heuristic labels
- SHAP explainability cho feature importance
- Dependency: Letri cấp 2 năm historical stock_audit data (CSV export từ MISA hoặc DB dump)

### C10 Manufacturing
- Verify BOM accuracy cho tất cả SKU active — critical vì BOM sai → expected_consumption sai → false positive
- Confirm `manufacturing-stock` consumption records format
- Review daily reconciliation formula (BOM × MO qty matching)

### C1 BE (NestJS)
- NestJS `shrinkage` module: controller + service + repository cho 8 bảng
- Daily cron 23h: collect data từ 5 nguồn (POS / stock-audits / transfers / MO / purchases)
- Internal HTTP call sang Python service classify-batch
- Investigation ticket auto-creation + notification
- RLS implementation cho `shrinkage_employee_risk_scores`

### C6 Platform
- Env vars cho Python service internal URL
- Ensure Python service không expose ra public (internal network only)
- Audit log integration cho sensitive table access

### C9 UX
- Dashboard shrinkage overview (không expose NV data)
- Investigation ticket UI (manager view)
- Alert notification UI (in-app badge + modal)
- Thiết kế theo Crystal Glass theme (ADR feedback)

### C14 QA
- Review migration range 0305-0312
- Execute 8 test case dưới đây
- Monitor false positive rate tuần đầu go-live

### Letri (CEO)
- Cấp historical data: 2 năm stock_audit records cho C3 AI training
- Sign-off privacy policy: ai được xem NV risk score ngoài Letri + HR Manager?
- Thông báo cho NV về existence của system (tránh shock khi biết sau)
- OK go-live pilot sau khi C14 pass 8 test case

---

## Cost Estimate

| Item | Chi phí | Ghi chú |
|------|---------|---------|
| Python service compute (share ADR-0024 VPS) | 0 VND thêm | Reuse server đang chạy |
| Python service VPS nếu cần scale riêng | 3-5 triệu/tháng | Chỉ nếu demand forecast + shrinkage cùng train nặng |
| XGBoost training (CPU, không cần GPU) | Included trong server | Prophet + XGBoost không cần GPU |
| Model storage (model artifacts) | < 500MB | S3 hoặc local disk |
| Postgres storage (8 bảng mới) | ~1-2GB/năm | Tùy số events per ngày |
| **Tổng thêm** | **~3-5 triệu/tháng** | Chủ yếu nếu cần tách VPS |

**ROI**: Nếu tiết kiệm 50 triệu/tháng shrinkage → payback < 1 tháng sau go-live.

---

## 8 Test Case (C14 QA)

### TC-001: Anomaly Detection — Single SKU High Shrinkage
```
Setup: SKU "Trà Atiso #AT001" tại PLHCM
Input: expected_closing=100kg, actual_closing=90kg → shrinkage=10%
Expected: severity=high, variance_z_score > 5, event created
```

### TC-002: Anomaly Detection — Multiple SKU Same Day
```
Setup: 5 SKU tại PLHN cùng shrink 3% trong ngày 2026-04-15
Expected: classification=process_error (multi_sku_same_period=true)
```

### TC-003: Spoilage Pattern Detection
```
Setup: SKU near expiry date, shrinkage=8%, is_expiry_week=true
Expected: classification=spoilage với prob_spoilage > 0.7
```

### TC-004: Recording Error Pattern
```
Setup: Small shrinkage (<2%) random multiple SKU, no shift correlation
Expected: classification=recording_error, severity=low
```

### TC-005: Investigation Auto-Creation
```
Setup: Event created với severity=critical (shrinkage_pct > 10× baseline)
Expected: investigation ticket tự tạo trong 5 phút, assigned_to=branch_manager
         ticket_number format SHR-202604-0001
```

### TC-006: Employee Risk Score Access Control
```
Setup: User với role=branch_manager cố GET /admin/shrinkage/employee-risks
Expected: 403 Forbidden
Setup: User với role=hr_manager GET /admin/shrinkage/employee-risks
Expected: 200 OK + data, audit_log ghi nhận
```

### TC-007: False Positive Review Flow
```
Setup: Investigation resolved với root_cause_confirmed=false_positive
Expected: classification.review_decision=rejected, false_positive_rate tăng trong model metrics
```

### TC-008: Employee Dispute Flow
```
Setup: Employee xem score của mình, submit dispute với dispute_reason
Expected: dispute_at ghi nhận, HR nhận notification, HR có 7 ngày respond
         Employee KHÔNG thể xem score NV khác (403)
```

### TC-009: Daily Compute Idempotency
```
Setup: Trigger compute 2 lần cho cùng period=2026-04-15, location=NMVAT
Expected: Không tạo duplicate events, compute_run_id mới + upsert thay thế
```

### TC-010: Manual Trigger Dry Run
```
Setup: POST /admin/shrinkage/compute?period=2026-04&dry_run=true
Expected: Trả về preview events KHÔNG ghi vào DB, KHÔNG tạo alerts
```

---

## Privacy Communication Plan (HR phụ trách)

Trước khi go-live, HR cần:
1. Thông báo cho toàn bộ NV: "Hệ thống theo dõi hao hụt tồn kho tự động được triển khai"
2. Giải thích: NV risk score chỉ dùng để hỗ trợ điều tra, KHÔNG phải căn cứ kỷ luật tự động
3. Giải thích quyền dispute: NV có thể xem và khiếu nại score của mình
4. Cam kết: Mọi hành động HR dựa trên system phải qua review thủ công của HR Manager trước

---

## Blocker cần Letri OK trước implement

| # | Blocker | Deadline |
|---|---------|----------|
| B1 | Cấp historical stock_audit data 2 năm (2024-2025) cho C3 | Trước Week 2 |
| B2 | Sign-off privacy policy: ai được xem NV risk score? | Trước Week 1 |
| B3 | HR Manager đồng ý dispute process 7 ngày | Trước Week 5 |
| B4 | Ngân sách Python VPS nếu cần tách (3-5 triệu/tháng) | Trước Week 3 |
| B5 | C10 confirm BOM accuracy audit timeline | Trước Week 4 (blocking daily cron) |

---

## Go-Live Strategy

**Pilot CN**: NMVAT (nhà máy) — dữ liệu SX rõ ràng nhất, BOM có sẵn, ít NV nhất → kiểm soát false positive dễ.

**Wave go-live**:
1. Week 7: Pilot NMVAT (read-only alerts, chưa auto-ticket)
2. Week 8: Review false positive rate tại NMVAT (target < 20%)
3. Week 9-10: Roll out 5 CN, bật auto-ticket khi score > critical threshold

**Rollback plan**: Disable daily cron job — không ảnh hưởng hệ thống chính vì shrinkage module độc lập.

---

## Open Questions

1. BOM manufacturing: manufacturing_orders có đủ dữ liệu để tính `manufacturing_consumption` chính xác không, hay cần C10 backfill?
2. `employee_shifts` từ HRM: đã có bảng này chưa, hay cần C1 thêm FK vào shrinkage_shifts_correlation?
3. Pilot NMVAT: stock_audit hiện tại thực hiện bao lâu 1 lần? (Daily là ideal nhưng nếu weekly thì accuracy giảm)
4. Telegram alert channel: gửi về group nào? (Branch Manager riêng per CN hay group chung?)
5. NV risk score retention: lưu bao lâu? Đề xuất: 2 năm, sau đó anonymize aggregate only.
