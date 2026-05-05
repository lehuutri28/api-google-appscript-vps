# BRIEF: Franchise Manager Subsystem — Implementation Plan

> ID: ADR-0016-FRANCHISE-MANAGER-20260504
> Created: 2026-05-04
> Author: Worker Sonnet 4.6
> Linked ADR: `docs/adr/0016-franchise-manager-subsystem.md`
> Status: PENDING_REVIEW — Chờ C14 QA review trước khi giao C5 implement

---

## Tóm Tắt Executive

Franchise Manager là subsystem quản lý lifecycle 50 → 200 → 1000 quán nhượng quyền Wecha. Gồm 8 module core: onboarding 30 bước, QC visit, royalty management, brand standard, performance dashboard, health score AI, community hub, và recall broadcast.

**Business case:** F&B mortality VN ~40% trong 3 năm đầu. Không có early warning system → mất LTV ~888M/alumni (Base scenario từ C5 vision). Franchise Manager giải quyết gap này.

---

## Effort Estimate

| Phase | Nội dung | Tuần | Team |
|-------|----------|------|------|
| Phase 1 | Schema + migrations 0124-0131 + seeding 30 onboarding steps | 2-3 | C5 + C2 |
| Phase 2 | Onboarding Wizard API + QC Visits API + Brand Assets | 3-4 | C5 |
| Phase 3 | Royalty calculation engine + invoice export | 2-3 | C2 (lead) + C5 |
| Phase 4 | Health Score AI (rule-based v1) + auto rescue trigger | 2-3 | C3 AI + C5 |
| Phase 5 | Community Hub API + Recall Broadcast + fan-out notifications | 2-3 | C5 + C6 |
| Phase 6 | CEO Dashboard + Performance Dashboard (FE) | 2-3 | C9 UX |
| Phase 7 | QA end-to-end + 10 test scenario | 2 | C14 |
| **TOTAL** | | **16-19 tuần** | Wave 5 |

**Wave timing:** Bắt đầu Wave 5 Q4 2026 (sau Wave 4 AI/RAG hoàn thành Q3 2026).

---

## Migration Numbers — Phải Reserve Trước

**CRITICAL:** Coordinate với Opus CEO ERP xác nhận 8 số migration không bị conflict.

| Migration | Bảng | Ghi chú |
|-----------|------|---------|
| **0124** | `franchise_locations` | Core entity — migrate first |
| **0125** | `franchise_onboarding_steps` | FK → franchise_locations |
| **0126** | `franchise_qc_visits` | FK → franchise_locations + users |
| **0127** | `franchise_royalties` | FK → franchise_locations |
| **0128** | `franchise_health_scores` | FK → franchise_locations |
| **0129** | `franchise_brand_assets` + `franchise_asset_compliance` | 2 bảng trong 1 migration |
| **0130** | `franchise_compliance_audits` | FK → franchise_qc_visits |
| **0131** | `franchise_community_posts` + `franchise_recall_acknowledgments` | 2 bảng + 1 bảng phụ |

**Lưu ý:** Số 0124-0131 là đề xuất. Phải check `git log -- 'migrations/'` để lấy số thực tế mới nhất trước khi tạo file migration. Theo `feedback_migration_number_coordination.md` — KHÔNG được nhảy số.

---

## Owner & Coordination Map

| Module | CEO Lead | Phụ thuộc | Deliverable |
|--------|----------|-----------|-------------|
| Onboarding Wizard | **C5 People+Eco** | C6 Platform (ERP tenant creation) | API + 30 step template |
| QC Visits | **C5** | C8 QA (test) | API + mobile-friendly form |
| Royalty Management | **C2 Commerce** | C5 (location data), C4 Finance (invoice) | Engine + PDF invoice |
| Brand Standard | **C5** | C9 UX (upload UI), C6 (file storage) | API + compliance dashboard |
| Performance Dashboard | **C6 Platform** | C2 (orders data), C5 (health score) | Queries + REST endpoint |
| Health Score AI | **C3 AI** | C5 (QC data), C2 (revenue data) | Algorithm v1 + cron job |
| Community Hub | **C5** | C6 (notification service), C9 UX (FE) | API + feed UI |
| Recall Broadcast | **C5** | C6 (email/notification), C11 N8N (fan-out) | API + acknowledgment tracking |
| CEO Dashboard | **C9 UX** | Tất cả module trên | FE dashboard page |

**Opus CEO ERP:** Approve migration numbers + review security model + approve trước khi merge to main.

---

## 10 Test Scenario

### TC-001: Onboarding 30 bước đầy đủ

```
1. POST /admin/franchise/onboarding/start → location_id
2. GET /admin/franchise/onboarding/{id}/progress → 30 steps, completion_pct = 0%
3. PATCH từng step (status=COMPLETED) từ step 1 đến 30
4. Verify: completion_pct = 100% khi step 30 COMPLETED
5. Verify: franchise_locations.status tự động chuyển ACTIVE khi step 30 done
6. Edge case: PATCH step 5 khi step 4 chưa COMPLETED → phải trả 400 với message "step 4 must complete first"
```

### TC-002: QC Visit — quán không đạt chuẩn

```
1. POST /admin/franchise/qc-visits với score_product=30, score_service=40
2. Verify: score_total tính đúng theo công thức average
3. Verify: action_required = TRUE được tạo với action_deadline = visit_date + 14 ngày
4. Verify: compliance_score trong health_score kỳ sau phản ánh QC này
5. Verify: alumni owner thấy được QC result nhưng KHÔNG thấy internal_notes
```

### TC-003: Royalty calculation — không cho gian lận

```
1. Tạo 10 orders confirmed cho location_id=X trong tháng 2026-04, tổng 100M
2. POST /admin/franchise/royalties/calculate?period=2026-04
3. Verify: royalty_amount = 100M × 3% = 3M (hoặc theo tier rate)
4. Verify: source_query_hash được ghi → có thể audit lại
5. Edge case: Alumni cố sửa orders sau khi royalty đã tính → phải fail (orders.status=CONFIRMED là immutable)
6. Verify: GET /admin/franchise/royalties/{id}/invoice trả đúng invoice data
```

### TC-004: Health Score Alert Chain

```
1. Setup: location_id=Y có DT T-1: 50M, T-2: 45M, T-3: 40M (trend giảm 20% so với T-4/5/6: 62M avg)
2. POST /admin/franchise/health-score/recompute (period T-1)
3. Verify: dt_trend_score = 20 (giảm > 20% → alert threshold)
4. Verify: health_score < 40 → risk_level = HIGH_RISK
5. Simulate: recompute period T (tháng tiếp) với cùng pattern giảm
6. Verify: consecutive_high_risk = 2 → rescue_triggered = TRUE
7. Verify: franchise_locations.status = RESCUE
8. Verify: notification gửi đến assigned franchise manager
```

### TC-005: Rescue Program Initiation

```
1. Location có risk_level = HIGH_RISK (từ TC-004)
2. POST /admin/franchise/rescue-program với rescue_type=MARKETING_BOOST
3. Verify: franchise_locations.status = RESCUE
4. Verify: rescue task assigned đến staff chỉ định
5. Verify: alumni owner nhận notification "Quán của bạn đang trong chương trình hỗ trợ"
6. Verify: ADMIN có thể xem danh sách tất cả quán đang RESCUE qua GET /admin/franchise/locations?status=rescue
```

### TC-006: Brand Asset Version Bump

```
1. POST /admin/franchise/brand-assets/version-bump (asset_type=MENU, version=2.0.0, effective_date=30 ngày sau)
2. Verify: franchise_asset_compliance rows được tạo cho tất cả active locations
3. Verify: compliance status = PENDING
4. Alumni PATCH /franchise/my-location/assets/{id}/acknowledge
5. Verify: status = ACKNOWLEDGED, acknowledged_at ghi timestamp
6. QC visit verify: status = VERIFIED_BY_QC
7. Edge case: Quán chưa acknowledge sau effective_date → status = OVERDUE → cần action
```

### TC-007: Recall Broadcast — 50 quán 1 click

```
1. POST /admin/franchise/recall/broadcast với recall_severity=URGENT
2. Verify: community_posts record tạo với is_recall=TRUE, recall_total_target=50
3. Verify: in-app notification gửi đến tất cả 50 active locations
4. Verify: email gửi đến alumni owner email của tất cả 50 locations
5. Alumni POST /franchise/community/{post_id}/acknowledge
6. Verify: recall_ack_count tăng, franchise_recall_acknowledgments ghi đúng
7. GET /admin/franchise/recall/{post_id}/status → list quán chưa acknowledge
8. Edge case: Alumni acknowledge 2 lần → idempotent, không tạo duplicate record
```

### TC-008: Performance Dashboard CEO

```
1. GET /admin/franchise/dashboard?period=2026-Q1
2. Verify response có: total_locations, active count, at_risk count
3. Verify: total_gross_revenue = sum of all royalties.gross_revenue trong Q1
4. Verify: avg_health_score tính đúng trên tất cả locations active
5. Verify: top_performers list đúng 5 location health_score cao nhất
6. Verify: at_risk_locations list đúng các location risk_level HIGH+CRITICAL
```

### TC-009: Community Hub — Alumni Feed

```
1. Alumni PA-A POST community post với visibility=ALUMNI_ONLY → thành công
2. Alumni PA-A cố POST với visibility=PA-C_AND_ABOVE → fail 403
3. GET /admin/franchise/community/feed?post_type=BEST_PRACTICE
4. Verify: PA-A alumni không thấy post visibility=PA-D_ONLY
5. Verify: pinned posts luôn ở đầu feed
6. Verify: RECALL_NOTICE posts hiển thị nổi bật với recall_ack_count / recall_total_target
```

### TC-010: Multi-tenant Isolation

```
1. Alumni A (location_id=L1) gọi GET /admin/franchise/onboarding/L2/progress → 403
2. Alumni A gọi GET /admin/franchise/royalties/L2/invoice → 403
3. Staff của quán L1 gọi GET /admin/franchise/dashboard → 403 (chỉ ADMIN/FRANCHISE_MANAGER)
4. Verify: Tất cả queries trong service có WHERE location.alumni_user_id = current_user khi là alumni role
5. Verify: FRANCHISE_MANAGER thấy tất cả locations trong cùng company, không thấy locations của company khác (multi-tenant)
```

---

## Health Score Algorithm — Implementation Detail

```typescript
// franchise-health-score.service.ts

interface HealthScoreInput {
  locationId: string;
  periodYear: number;
  periodMonth: number;
  // Revenue từ franchise_royalties (3 tháng current vs 3 tháng previous)
  dt3mCurrent: number;   // avg gross_revenue tháng T-1, T-2, T-3
  dt3mPrevious: number;  // avg gross_revenue tháng T-4, T-5, T-6
  // Từ franchise_qc_visits gần nhất
  latestNps: number;        // 0-10
  latestCompliancePct: number; // 0-100
  // Từ franchise_locations
  tenureMonths: number;  // số tháng từ opening_date
}

function computeHealthScore(input: HealthScoreInput): HealthScoreResult {
  const dtTrendPct = input.dt3mPrevious > 0
    ? ((input.dt3mCurrent - input.dt3mPrevious) / input.dt3mPrevious) * 100
    : 0;

  // dt_trend_score
  let dtTrendScore: number;
  if (dtTrendPct > 10) dtTrendScore = 100;
  else if (dtTrendPct >= 0) dtTrendScore = 70;
  else if (dtTrendPct >= -10) dtTrendScore = 70;
  else if (dtTrendPct >= -20) dtTrendScore = 50;
  else dtTrendScore = 20; // ALERT

  // nps_score
  let npsScore: number;
  if (input.latestNps >= 9) npsScore = 100;
  else if (input.latestNps >= 7) npsScore = 75;
  else if (input.latestNps >= 5) npsScore = 50;
  else npsScore = 20;

  // compliance_score
  let complianceScore: number;
  if (input.latestCompliancePct >= 100) complianceScore = 100;
  else if (input.latestCompliancePct >= 80) complianceScore = 75;
  else if (input.latestCompliancePct >= 60) complianceScore = 50;
  else complianceScore = 20;

  // tenure_score
  let tenureScore: number;
  if (input.tenureMonths > 24) tenureScore = 100;
  else if (input.tenureMonths >= 12) tenureScore = 75;
  else if (input.tenureMonths >= 6) tenureScore = 50;
  else tenureScore = 25; // quán mới — hợp lý khi score thấp

  // Weighted average
  const healthScore =
    0.4 * dtTrendScore +
    0.3 * npsScore +
    0.2 * complianceScore +
    0.1 * tenureScore;

  // Risk level
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  if (healthScore >= 70) riskLevel = 'LOW';
  else if (healthScore >= 55) riskLevel = 'MEDIUM';
  else if (healthScore >= 40) riskLevel = 'HIGH';
  else riskLevel = 'CRITICAL'; // < 40 → alert tức thì

  return {
    dtTrendScore, npsScore, complianceScore, tenureScore,
    healthScore: Math.round(healthScore * 100) / 100,
    dtTrendPct,
    riskLevel,
    algorithmVersion: 'v1-rule-based',
  };
}

// Rescue auto-trigger logic (trong service layer)
async function checkAndTriggerRescue(locationId: string, currentResult: HealthScoreResult) {
  const prevScore = await repo.getLatestHealthScore(locationId);
  const prevRiskLevel = prevScore?.risk_level;
  const consecutiveHighRisk = (prevScore?.consecutive_high_risk ?? 0) +
    (currentResult.riskLevel === 'HIGH' || currentResult.riskLevel === 'CRITICAL' ? 1 : 0);

  if (consecutiveHighRisk >= 2 && !prevScore?.rescue_triggered) {
    // Require human confirm — KHÔNG auto rescue, chỉ notify
    await notificationService.alertFranchiseManager(locationId, {
      message: `Quán cần hỗ trợ khẩn: health score ${currentResult.healthScore}/100 trong 2 kỳ liên tiếp`,
      action: 'Xem xét khởi động Rescue Program',
    });
    // Update status nhưng KHÔNG tự PATCH location status → cần ADMIN confirm
  }
}
```

**Wave 4 ML upgrade path:**
- Collect training data: `franchise_health_scores` × 12-18 tháng từ 50+ quán
- Label: quán đóng cửa trong 3 tháng sau đó = positive case
- Feature: dt_trend_pct, nps, compliance, tenure + supply order frequency + ERP usage frequency
- Model: Gemini Flash fine-tuned hoặc XGBoost đơn giản hơn
- Output: `predicted_close_probability` thay vì categorical risk_level

---

## Security & Audit Considerations

Theo rules `feedback_security_stability_ask_first.md` và `project_company_layer_architecture.md`:

1. **Royalty immutability:** Sau khi status=PAID, row franchise_royalties KHÔNG được UPDATE. Chỉ có thể tạo adjustment record với approval trail.

2. **Alumni read-only royalty:** Alumni chỉ GET royalty của location của mình. KHÔNG có quyền POST/PATCH.

3. **QC internal_notes:** Column `franchise_qc_visits.internal_notes` bị exclude trong Alumni role API response.

4. **Health score data:** Alumni KHÔNG thấy `predicted_close_risk` detail. Chỉ thấy "Quán của bạn cần hỗ trợ" notification khi được trigger.

5. **Recall broadcast audit:** Mọi recall notice phải có `recall_acknowledgments` trail. Export CSV cho Letri khi cần prove compliance.

6. **Migration audit:** Sau khi chạy migration, verify số bảng = 10 (8 chính + 2 phụ: `franchise_asset_compliance`, `franchise_recall_acknowledgments`).

---

## Checklist Trước Khi C5 Bắt Đầu Implement

- [ ] Letri ACK feature này (CEO brief)
- [ ] Opus CEO ERP confirm migration numbers 0124-0131 chưa bị conflict
- [ ] C5 đọc ADR-0016 đầy đủ
- [ ] C2 confirm royalty rate per tier (có thể Letri điều chỉnh 3/4/5%)
- [ ] C4 Finance confirm invoice format (PDF template)
- [ ] C6 Platform confirm notification service API contract (push + email)
- [ ] C9 UX thiết kế wireframe dashboard trước khi C5 code FE
- [ ] C14 QA review 10 test scenario + thêm edge case nếu thiếu
- [ ] Wave 5 kickoff confirmed (sau Wave 4 done Q3 2026)

---

## Estimated Token Budget (cho CEO dispatch)

| Phase | Model | Token estimate |
|-------|-------|----------------|
| Schema + migrations | Sonnet | ~40K |
| Core APIs (onboarding + QC + royalty) | Sonnet | ~80K |
| Health Score AI engine | Sonnet + C3 AI review | ~30K |
| Community + Recall | Sonnet | ~40K |
| Dashboard FE | Sonnet (C9 UX) | ~50K |
| QA E2E | Haiku (test gen) + Sonnet (review) | ~20K |
| **TOTAL** | | **~260K tokens** |

---

*Brief owner: Worker Sonnet 4.6*
*Created: 2026-05-04*
*Giao cho: C14 QA review → Opus CEO ERP approve → C5 implement Wave 5*
