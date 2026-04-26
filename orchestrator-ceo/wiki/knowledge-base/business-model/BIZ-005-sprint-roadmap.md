---
id: BIZ-005
title: Roadmap Sprint Ecosystem F&B
category: business-model
tags: [roadmap, sprint, ecosystem, phat-trien, timeline]
source: C5-SPRINT-ROADMAP.md
related: [BIZ-001, ERP-001]
embedding_ready: true
confidentiality: internal
---

## 1. Pre-Sprint (21-27/04/2026) — Wiki & Design

**Goal**: Tất cả tư duy, không code.

| Task | ETA | Owner | Status |
|------|-----|-------|--------|
| C5-ECOSYSTEM-VISION | 21/04 | C5 | IN_PROGRESS |
| C5-CUSTOMER-360-SPEC | 21/04 | C5 | IN_PROGRESS |
| C5-GAS-AUDIT-MIGRATION | 21/04 | C5 | IN_PROGRESS |
| C5-TRAINING-INVENTORY-SPEC | 21/04 | C5 | IN_PROGRESS |
| C5-TRAINING-RECIPE-BOM-SPEC | 21/04 | C5 | IN_PROGRESS |
| C5-DISPOSAL-MARKETING-FUNNEL-SPEC | 21/04 | C5 | IN_PROGRESS |
| C5-SPRINT-ROADMAP | 21/04 | C5 | IN_PROGRESS |
| ANTIGRAV-001 +35 training permission | 22/04 | C5+C1 | PENDING |
| **Letri review 8 vision** | **22-25/04** | **Letri** | **PENDING** |

**Blocker**: Cần Letri align 8 câu vision trước Sprint 4 start (28/04). C5 proceed với default recommend nếu không reply 25/04.

**Deliverable**: 8 files wiki hoàn thành → append `[C5-003]` TASK_LOG → request review.

---

## 2. Sprint 4 (28/04 - 11/05) — Foundation

**Theme**: Training Infrastructure + Alumni Foundation  
**Goal**: Unblock LTV core flow — Incubator → Graduate → Alumni Profile

### Features P0

| Feature | Effort | Days | Owner | Phụ thuộc |
|---------|--------|------|-------|-----------|
| F-004 Training Inventory (ADR-001) | L | 8 | C1+C5 | ANTIGRAV merge |
| F-005 Multi-level BOM Engine (ADR-002) | L | 8 | C1+C5 | F-004 |
| F-001 Alumni Profile 360 | M | 5 | C5+C1 | Cust 360 schema |
| F-003 ERP Sandbox→Prod | M | 5 | C1+C6 | F-001 |
| C4: Training cost allocation | M | 5 | C4+C5 | F-004+F-005 |
| pgvector install (C3 unblock) | S | 2 | C6+C3 | Maint window |

**Definition of Done:**
- [ ] Training Inventory CRUD + 3 kho (SALES/PRODUCTION/TRAINING tách)
- [ ] BOM explode hoạt động 1 recipe test
- [ ] Pre-session alert khi NL < threshold
- [ ] Alumni profile auto-create khi graduate
- [ ] Training cost tách khỏi COGS (C4 dashboard)
- [ ] pgvector installed

**Timeline:**
- W1 (28/04-02/05): Schema align, Training Inventory CRUD
- W2 (05/05-09/05): BOM Engine, Alumni Profile, Cost
- W3 (09/05-11/05): Integration test, smoke test, buffer fix

---

## 3. Sprint 5 (12/05 - 25/05) — Supply & Marketing

**Theme**: Supply B2B + Marketing Funnel  
**Goal**: Activate revenue stream 1 (Supply) + revenue stream 2 (Marketing/Disposal)

### Features P0+P1

| Feature | Effort | Days | Owner | Phụ thuộc |
|---------|--------|------|-------|-----------|
| F-002 Supply Catalog B2B Portal | L | 8 | C1+C2 | F-001 |
| F-006 Marketing Funnel (ADR-003) | M | 5 | C5+C3 | Cust 360 |
| F-007 Marketing Hub (Zalo OA) | L | 8 | C2+C3 | F-006 |
| F-011 Auto Replenishment | M | 5 | C1+C2 | F-002 |
| F-009 Coaching Booking | S | 3 | C5 | Alumni |
| F-008 Ops Health Score | M | 4 | C5 | Supply+ERP |

**ADR-003 — Disposal 5 Outlets:**
1. Zalo OA sample khách tiềm năng
2. Demo tại lớp (tiêu thụ tại chỗ)
3. Gifting nội bộ (staff meal)
4. Khuyến mãi B2B (alumni sample)
5. Tiêu hủy (expired, không đạt QC)

**Timeline:**
- W1 (12/05-16/05): Supply Catalog API, Marketing Funnel schema
- W2 (19/05-23/05): Zalo OA, Coaching, Ops Score
- W3 (23/05-25/05): Integration test, regression

---

## 4. Sprint 6 (26/05 - 08/06) — Retention & Scale

**Theme**: Community + Retention + P2 foundations  
**Goal**: Giữ chân alumni, mở rộng hệ sinh thái

### Features P1+P2

| Feature | Effort | Owner | Phụ thuộc |
|---------|--------|-------|-----------|
| F-010 Community Platform | M | C5 | Alumni Profile |
| F-012 Instructor Management | M | C5 | LMS base |
| F-014 Benchmark Analytics | M | C5+C3+C4 | Supply+ERP |
| F-013 Referral Program | M | C5+C2 | Cust 360+Supply |
| C8 Wave 3+4 regression | — | C8 | Sprint 4-5 |
| C6 GitHub Actions CI/CD | M | C6 | Defer từ Sprint 3 |

**Scope P2** (design nếu 4-5 on track):
- F-015 Franchise-lite: Blueprint training cho franchisee
- F-016 Premium Gold: Alumni tier đặc quyền

---

## 5. Dependency Matrix (9 CEO × 3 Sprint)

| CEO | Pre | Sprint 4 | Sprint 5 | Sprint 6 |
|-----|-----|----------|----------|----------|
| C1 | Schema review | Schema migrate training | Supply B2B API | Benchmark |
| C2 | — | — | B2B portal, Zalo | Referral supply |
| C3 | — | pgvector install | Marketing Hub AI | Benchmark AI |
| C4 | — | Training cost alloc | Marketing cost | — |
| C5 | **Wiki docs 8 file** | Alumni+Training align | Alumni Ops | Community |
| C6 | Sprint 3 close | pgvector infra | — | CI/CD Phase 4 |
| C7 | — | SOP training | n8n automation | — |
| C8 | Swagger, PM2 | Wave 3 smoke | Wave 3 regress | Wave 4 regress |
| C9 | — | UX brief training | UX brief B2B | UX brief community |

**Critical dependencies:**
- C5 schema spec → C1 code Sprint 4 (phải align trước)
- C6 pgvector → C3 unblock Sprint 5
- C8 Wave 3 → chỉ start sau Sprint 4 deploy

---

## 6. Critical Path

```
Pre-sprint: 8 Wiki + Letri align (21-25/04)
  ↓
ANTIGRAV-001 +35 perm (22/04)
  ↓
Sprint 4: F-004 Training Inventory → F-005 BOM → F-001 Alumni
  ↓
Sprint 5: F-002 Supply B2B → F-006 Marketing Funnel → F-007 Zalo
  ↓
Sprint 6: F-010 Community → F-013 Referral
```

**Must-not-skip nodes:**
1. ANTIGRAV-001 merge — unblock all training permission
2. F-004 Training Inventory — foundation of BOM, cost, LMS
3. F-001 Alumni Profile — foundation of Supply, Coaching, Community

---

## 7. Risk Register

| Risk | Sprint | Prob | Impact | Mitigation |
|------|--------|------|--------|-----------|
| Schema migration conflict C1+C5 | 4 | HIGH | HIGH | Align spec 100% trước code |
| pgvector install timeout | 4 | MED | MED | C6 schedule maint window tuần 1 |
| Letri chưa reply 25/04 | Pre | MED | HIGH | Proceed default, adjust sau |
| Cost allocation phức tạp | 4-5 | MED | MED | C4 spike 2 ngày pre-Sprint |
| Alumni auto-create race | 4 | MED | MED | Idempotency key + test edge case |
| PM2 restart counter 953 | Bất kỳ | LOW | HIGH | Root cause trong Sprint 3 close |

---

## 8. TASK_LOG Milestones

| ID | Nội Dung | ETA | Trigger |
|----|---------|-----|---------|
| C5-003 | Wiki 8 file complete | 21/04 | File cuối done |
| C5-004 | ANTIGRAV-001 patch ready | 22/04 | Patch draft |
| C5-005 | Schema alignment C5+C1 confirm | 27/04 | C1 review |
| C5-006 | Sprint 4 complete | 11/05 | Deploy done |
| C5-007 | Sprint 5 complete | 25/05 | Deploy done |
| C5-008 | Sprint 6 complete | 08/06 | Deploy done |

---

## 9. Success Metrics

### Sprint 4 KPI
- Training Inventory CRUD latency < 500ms
- BOM explosion time < 2s per recipe
- Alumni profile creation automation success rate > 99%
- Training cost allocation accuracy: 100% reconcile

### Sprint 5 KPI
- B2B portal order placement success rate > 98%
- Marketing funnel conversion rate (N30) > 5%
- Zalo OA message delivery rate > 95%
- Ops Health Score accuracy > 90%

### Sprint 6 KPI
- Community member engagement (monthly active) > 70%
- Instructor availability scheduling < 1s query
- Referral conversion rate > 10%
- Benchmark report generation < 5s

---

*Note: Roadmap này tính từ 21/04/2026. Thay đổi require TASK_LOG approval.*
