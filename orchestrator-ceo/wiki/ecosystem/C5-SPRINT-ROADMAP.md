# C5-SPRINT-ROADMAP.md — People & Ecosystem Sprint Roadmap

**CEO**: C5 — People & Ecosystem (LMS + Alumni + Ops)
**Cập nhật**: 21/04/2026
**Sprint hiện tại**: Sprint 3 (đang chạy) → Pre-sprint 21-27/04/2026

---

## Mục lục

1. [Overview](#1-overview)
2. [Pre-Sprint 21-27/04/2026](#2-pre-sprint-tuần-này-21-272026)
3. [Sprint 4 — Foundation (28/04 - 11/05/2026)](#3-sprint-4-2804---11052026--foundation)
4. [Sprint 5 — Supply & Marketing (12/05 - 25/05/2026)](#4-sprint-5-1205---25052026--supply--marketing)
5. [Sprint 6 — Retention & Scale (26/05 - 08/06/2026)](#5-sprint-6-2605---08062026--retention--scale)
6. [Dependency Matrix](#6-dependency-matrix-9-ceo--sprint)
7. [Critical Path](#7-critical-path)
8. [Risks Sprint Level](#8-risks-sprint-level)
9. [TASK_LOG Milestones](#9-task_log-milestones)

---

## 1. Overview

Roadmap này bao gồm **Pre-Sprint + 3 sprint chính** cho C5 Ecosystem scope, tính từ 21/04/2026.

### Trạng thái Sprint 3 (tham chiếu)

Sprint 3 đã deploy thành công:
- GitHub main: `ce64eb7` (merged Sprint 3 fixes)
- VPS: rsync + rebuild + pm2 restart — API 200, Web 200, login OK
- Backup: `/opt/backup/deploy-20260421-123924/`

**Open items Sprint 3 chưa đóng:**

| Item | Trạng thái | Owner |
|------|-----------|-------|
| Swagger `/api/docs` 404 | Đang investigate | C1 |
| pos-web PM2 restart counter 953 | Root cause chưa rõ | C6 |
| C9 re-audit iter 3 | Pending | C9 |
| C8 Wave 3 regression | Pending | C8 |
| ANTIGRAV-001 Permission Catalog | Defer → RBAC Phase 2 | C1+C5 |
| Rotate 10 secret | Defer (không user production) | C6 |
| C6 Phase 4 GitHub Actions auto-deploy | Defer → Sprint 6 | C6 |

### ADR đã chốt (C5 scope)

| ADR | Nội dung | Sprint áp dụng |
|-----|---------|---------------|
| ADR-001 | Training Inventory tách 3 kho | Sprint 4 |
| ADR-002 | Multi-level BOM + auto-deduction | Sprint 4 |
| ADR-003 | Disposal + Marketing Funnel | Sprint 5 |

### Feature Priority Summary

| Priority | Feature |
|----------|---------|
| P0 | F-001 Alumni 360, F-002 Supply B2B, F-003 ERP Sandbox→Prod, F-004 Training Inventory, F-005 BOM Engine, F-006 Marketing Funnel |
| P1 | F-007 Marketing Hub, F-008 Ops Health Score, F-009 Coaching Booking, F-010 Community, F-011 Auto Replenishment, F-012 Instructor Mgmt |
| P2 | F-013 Referral, F-014 Benchmark, F-015 Franchise-lite, F-016 Premium Gold |

---

## 2. Pre-Sprint — Tuần này 21-27/04/2026

**Goal**: Wiki docs + schema design. Không code.
**Theme**: Nền tảng tư duy trước khi xây hệ thống.

### Task List

| Task | Owner | ETA | Status |
|------|-------|-----|--------|
| C5-ECOSYSTEM-VISION.md | C5 | 21/04 | IN_PROGRESS |
| C5-CUSTOMER-360-SPEC.md | C5 | 21/04 | IN_PROGRESS |
| C5-GAS-AUDIT-MIGRATION.md | C5 | 21/04 | IN_PROGRESS |
| C5-FEATURE-PROPOSAL.md | C5 | 21/04 | IN_PROGRESS |
| C5-SPRINT-ROADMAP.md | C5 | 21/04 | IN_PROGRESS |
| C5-TRAINING-INVENTORY-SPEC.md | C5 | 21/04 | IN_PROGRESS |
| C5-TRAINING-RECIPE-BOM-SPEC.md | C5 | 21/04 | IN_PROGRESS |
| C5-DISPOSAL-MARKETING-FUNNEL-SPEC.md | C5 | 21/04 | IN_PROGRESS |
| ANTIGRAV-001 bổ sung 35 training perm | C5+C1 | 22/04 | PENDING |
| Letri review 8 vision call | Letri | 22-25/04 | PENDING |

### Blockers Pre-Sprint

- **BLOCKER-1**: Cần Letri align 8 câu vision trước khi Sprint 4 start. C5 sẽ proceed với default recommend và adjust sau nếu Letri không phản hồi trước 25/04.
- **BLOCKER-2**: ANTIGRAV-001 — C5 bổ sung 35 training permission, sau đó C1 merge vào RBAC Phase 2. Phải xong trước ngày 22/04 để Sprint 4 không bị block.

### Deliverable Pre-Sprint

Tất cả 8 file wiki hoàn thành → append `[C5-003]` vào TASK_LOG → request Letri review.

---

## 3. Sprint 4 (28/04 - 11/05/2026) — Foundation

**Theme**: Training Infrastructure + Alumni Foundation
**Goal**: Unblock LTV core flow — từ Incubator → Graduate → Alumni Profile

### Feature Breakdown

| Feature | CEO phụ trách | Effort | Days | Phụ thuộc |
|---------|--------------|--------|------|-----------|
| F-004 Training Inventory Module (ADR-001) | C1+C5 | L | 8 | ANTIGRAV-001 merge |
| F-005 Multi-level BOM Engine (ADR-002) | C1+C5 | L | 8 | F-004 |
| F-001 Alumni Profile 360 | C5+C1 | M | 5 | Customer 360 schema |
| F-003 ERP Sandbox→Prod Transition | C1+C6 | M | 5 | F-001 |
| C4: Training cost allocation kép | C4+C5 | M | 5 | F-004 + F-005 |
| pgvector install (C3 unblock) | C6+C3 | S | 2 | C6 maintenance window |

**Effort key**: S = 1-2 ngày, M = 3-5 ngày, L = 6-8 ngày

### Schema Migrations Sprint 4

Danh sách table cần migrate — phải align C5+C1 trước khi code:

**Kho Training (ADR-001):**
```
warehouses              — thêm warehouse_type enum (SALES | PRODUCTION | TRAINING)
training_materials      — nguyên liệu thô kho Training
training_stock          — tồn kho nguyên liệu thô
training_semi_finished  — bán thành phẩm kho Training
training_semi_finished_stock
training_production_batch
training_consumption
```

**BOM Engine (ADR-002):**
```
lesson_recipe                   — recipe gắn với lesson
lesson_recipe_bom               — BOM level 1 (nguyên liệu thô)
training_semi_finished_bom      — BOM level 2+ (nested bán thành phẩm)
lesson_session                  — buổi học thực tế
lesson_session_consumption      — tiêu thụ thực tế per session
training_production_alert       — cảnh báo thiếu nguyên liệu pre-session
```

**Alumni (F-001):**
```
customer_identities         — unified identity (phone, email, zalo_id)
customer_alumni_profile     — profile sau tốt nghiệp
```

### Definition of Done Sprint 4

- [ ] Training inventory CRUD với đủ 3 kho (SALES / PRODUCTION / TRAINING tách biệt)
- [ ] BOM explode hoạt động với ít nhất 1 recipe test thực tế
- [ ] Pre-session check alert bắn khi nguyên liệu < threshold
- [ ] Alumni profile tự động tạo khi customer.grade = GRADUATE
- [ ] Cost report training tách khỏi COGS thương mại (C4 dashboard)
- [ ] pgvector installed, C3 có thể bắt đầu Sprint 5

### Timeline Sprint 4

| Tuần | Focus |
|------|-------|
| 28/04 - 02/05 | Schema align C1+C5, migrate DB, Training Inventory CRUD |
| 05/05 - 09/05 | BOM Engine, Alumni Profile, Cost Allocation C4 |
| 09/05 - 11/05 | Integration test, C8 Wave 3 smoke test, buffer fix |

---

## 4. Sprint 5 (12/05 - 25/05/2026) — Supply & Marketing

**Theme**: Supply B2B + Marketing Funnel
**Goal**: Activate revenue stream 1 (Supply) + revenue stream 2 (Marketing/Disposal)

### Feature Breakdown

| Feature | CEO phụ trách | Effort | Days | Phụ thuộc |
|---------|--------------|--------|------|-----------|
| F-002 Supply Catalog B2B Portal | C1+C2 | L | 8 | F-001 Alumni Profile |
| F-006 Marketing Funnel Tracking (ADR-003) | C5+C3 | M | 5 | Customer 360 |
| F-007 Marketing Hub (Zalo OA) | C2+C3 | L | 8 | F-006 |
| F-011 Auto Replenishment | C1+C2 | M | 5 | F-002 |
| F-009 Coaching Session Booking | C5 | S | 3 | Alumni Profile |
| F-008 Ops Health Score | C5 | M | 4 | Supply + ERP data |

### ADR-003 — Disposal Outlets (5 kênh)

F-006 Marketing Funnel theo dõi 5 outlet disposal:
1. Zalo OA sample gửi khách tiềm năng
2. Demo ngày lớp học (tiêu thụ tại chỗ)
3. Gifting nội bộ (team Wecha)
4. Khuyến mãi B2B (sample cho alumni)
5. Tiêu hủy (hết hạn, không đạt chất lượng)

### Definition of Done Sprint 5

- [ ] Alumni đặt nguyên liệu thành công qua B2B portal
- [ ] 5 disposal outlet có thể log với tracking đầy đủ (ADR-003)
- [ ] Sample recipient → conversion tracking hoạt động end-to-end
- [ ] Coaching booking gửi Zalo OA reminder tự động
- [ ] Ops Health Score dashboard hiển thị ít nhất 3 metric cốt lõi
- [ ] Auto replenishment trigger khi tồn kho < min threshold

### Timeline Sprint 5

| Tuần | Focus |
|------|-------|
| 12/05 - 16/05 | Supply Catalog B2B API (C1+C2), Marketing Funnel schema (C5+C3) |
| 19/05 - 23/05 | Zalo OA integration, Coaching booking, Ops Score dashboard |
| 23/05 - 25/05 | Integration test, C8 Wave 3 regression Sprint 5 scope |

---

## 5. Sprint 6 (26/05 - 08/06/2026) — Retention & Scale

**Theme**: Community + Retention + P2 foundations
**Goal**: Giữ chân alumni, mở rộng hệ sinh thái, chốt nền tảng scale

### Feature Breakdown

| Feature | CEO phụ trách | Effort | Phụ thuộc |
|---------|--------------|--------|-----------|
| F-010 Community Platform | C5 | M | Alumni Profile |
| F-012 Instructor Management | C5 | M | LMS base (Sprint 4) |
| F-014 Benchmark Analytics | C5+C3+C4 | M | Supply + ERP data |
| F-013 Referral Program | C5+C2 | M | Customer 360 + Supply |
| C8 Wave 3 + Wave 4 regression | C8 | — | Sprint 4+5 deploy |
| C6 Phase 4 GitHub Actions | C6 | M | Defer từ Sprint 3 |

### Scope P2 (bắt đầu design nếu Sprint 4-5 on track)

- F-015 Franchise-lite: Blueprint training cho franchisee dùng BOM engine
- F-016 Premium Gold: Alumni tier đặc quyền, priority coaching + supply

### Definition of Done Sprint 6

- [ ] Community forum/group alumni hoạt động (ít nhất 1 group test)
- [ ] Instructor profile + lịch dạy quản lý qua ERP
- [ ] Benchmark report so sánh được ít nhất 2 alumni cùng ngành
- [ ] Referral link tracking gắn vào Customer 360
- [ ] C6 GitHub Actions auto-deploy chạy trên staging
- [ ] C8 Wave 4 regression pass toàn bộ Sprint 4+5 scope

---

## 6. Dependency Matrix — 9 CEO × Sprint

| CEO | Pre-Sprint (21-27/04) | Sprint 4 (28/04-11/05) | Sprint 5 (12/05-25/05) | Sprint 6 (26/05-08/06) |
|-----|-----------------------|------------------------|------------------------|------------------------|
| C1 | Schema design review | Schema training inventory migrate | Supply B2B API | Benchmark API, Franchise schema |
| C2 | — | — | B2B portal, Zalo OA | Referral supply |
| C3 | — | pgvector install | Marketing Hub AI, Funnel AI | Benchmark AI |
| C4 | — | Training cost allocation kép | Marketing cost allocation | — |
| C5 | Wiki docs (8 file), spec review | Alumni + Training spec coordination | Alumni Ops, Coaching, Ops Score | Community, Instructor, Referral |
| C6 | Infrastructure stable (Sprint 3 close) | pgvector infra, maintenance window | — | CI/CD Phase 4 GitHub Actions |
| C7 | — | SOP training workflow | n8n marketing automation | — |
| C8 | Sprint 3 close (Swagger, PM2) | Wave 3 smoke test Sprint 4 | Wave 3 regression Sprint 5 | Wave 4 regression Sprint 4+5 |
| C9 | — | UX brief training screens | UX brief B2B portal | UX brief Community |

**Ghi chú dependency quan trọng:**
- C5 → C1: Phải align schema spec TRƯỚC khi C1 bắt đầu code Sprint 4
- C3 unblock: Phụ thuộc C6 cài pgvector xong trong Sprint 4
- C8 Wave 3: Chỉ start sau khi Sprint 4 deploy xong (không test code chưa merge)
- C9 brief: C5 cung cấp UX requirement brief trước mỗi sprint 1 tuần

---

## 7. Critical Path

```
Pre-sprint: 8 Wiki docs xong (21/04)
  → Letri align 8 vision call (22-25/04)
    → ANTIGRAV-001 +35 perm C5 patch (22/04)
      → C1 merge ANTIGRAV-001 vào RBAC Phase 2
        ↓
        Sprint 4: Training Inventory (F-004, ADR-001)
          → BOM Engine (F-005, ADR-002)
            → Alumni Profile 360 (F-001)
              → Cost Allocation Training (C4+C5)
                ↓
                Sprint 5: Supply B2B Portal (F-002)
                  → Marketing Funnel (F-006, ADR-003)
                    → Marketing Hub Zalo OA (F-007)
                      → Ops Health Score (F-008)
                        ↓
                        Sprint 6: Community (F-010)
                          → Instructor Mgmt (F-012)
                            → Benchmark + Referral (F-013, F-014)
```

**Node không thể bỏ qua (must-not-skip):**
1. ANTIGRAV-001 merge — unblock toàn bộ permission training
2. F-004 Training Inventory — foundation của BOM, cost allocation, LMS
3. F-001 Alumni Profile — foundation của Supply B2B, Coaching, Community

---

## 8. Risks Sprint Level

| Risk | Sprint | Probability | Impact | Mitigation |
|------|--------|-------------|--------|-----------|
| Schema migration conflict C1+C5 | 4 | HIGH | HIGH | Align spec hoàn chỉnh trước khi C1 bắt đầu code. C5 chủ động draft schema rồi gửi C1 review. |
| pgvector không install kịp Sprint 4 | 4 | MED | MED | C6 lên lịch maintenance window tuần đầu Sprint 4. Fallback: install standalone, không chờ upgrade PostgreSQL. |
| Letri chưa trả lời 8 vision call trước 25/04 | Pre | MED | HIGH | C5 proceed với default recommendation, note rõ assumption. Adjust sau khi có feedback. |
| Cost allocation kép phức tạp hơn dự kiến | 4-5 | MED | MED | C4 spike 2 ngày trước Sprint 4 để estimate rõ complexity. Nếu quá phức tạp, defer Phase 2 sang Sprint 5. |
| B2B portal UX phức tạp | 5 | LOW | MED | C9 brief sớm trong Sprint 4 (tuần 2). Không chờ Sprint 5 mới brief. |
| PM2 restart counter 953 bùng phát | Bất kỳ | LOW | HIGH | C6 phải tìm root cause trong Sprint 3 close. Nếu chưa xong trước 27/04, escalate CEO Letri. |
| Swagger 404 kéo dài | 4 | LOW | LOW | C1 fix trong Sprint 3 close. Không block Sprint 4 feature dev. |
| Alumni auto-create có race condition | 4 | MED | MED | C1 implement với idempotency key. Test kỹ edge case double-grade. |

---

## 9. TASK_LOG Milestones

C5 sẽ append vào TASK_LOG.md theo các milestone sau:

| Milestone ID | Nội dung | ETA | Trigger |
|-------------|---------|-----|---------|
| C5-003 | Pre-sprint wiki 8 file complete → request Letri review | 21/04 | Khi file cuối cùng done |
| C5-004 | ANTIGRAV-001 +35 training permission patch sẵn sàng cho C1 merge | 22/04 | Khi patch draft xong |
| C5-005 | Schema alignment C5+C1 confirm — trước Sprint 4 code start | 27/04 | Sau khi C1 review schema |
| C5-006 | Sprint 4 complete — Alumni Profile live, Training Inventory live | 11/05 | Sau Sprint 4 deploy |
| C5-007 | Sprint 5 complete — Supply B2B live, Marketing Funnel live | 25/05 | Sau Sprint 5 deploy |
| C5-008 | Sprint 6 complete — Community + Instructor + Referral live | 08/06 | Sau Sprint 6 deploy |

### Format append TASK_LOG

```markdown
## [C5-XXX] — [Tên milestone] — [DD/MM/YYYY]
- Status: DONE | PENDING | BLOCKED
- Owner: C5
- Note: [chi tiết ngắn]
- Xin duyệt: [nếu cần Letri/Opus quyết]
```

---

## Phụ lục: Feature Reference Card

| ID | Tên | Priority | Sprint | CEO |
|----|-----|----------|--------|-----|
| F-001 | Alumni Profile 360 | P0 | 4 | C5+C1 |
| F-002 | Supply Catalog B2B | P0 | 5 | C1+C2 |
| F-003 | ERP Sandbox→Prod | P0 | 4 | C1+C6 |
| F-004 | Training Inventory | P0 | 4 | C1+C5 |
| F-005 | Multi-level BOM Engine | P0 | 4 | C1+C5 |
| F-006 | Marketing Funnel | P0 | 5 | C5+C3 |
| F-007 | Marketing Hub Zalo OA | P1 | 5 | C2+C3 |
| F-008 | Ops Health Score | P1 | 5 | C5 |
| F-009 | Coaching Booking | P1 | 5 | C5 |
| F-010 | Community Platform | P1 | 6 | C5 |
| F-011 | Auto Replenishment | P1 | 5 | C1+C2 |
| F-012 | Instructor Management | P1 | 6 | C5 |
| F-013 | Referral Program | P2 | 6 | C5+C2 |
| F-014 | Benchmark Analytics | P2 | 6 | C5+C3+C4 |
| F-015 | Franchise-lite | P2 | Backlog | C5 |
| F-016 | Premium Gold | P2 | Backlog | C5 |

---

*File này do C5 CEO People & Ecosystem maintain. Cập nhật mỗi khi có sprint planning mới hoặc khi milestone thay đổi. Version: 21/04/2026.*
