# C5 Feature Proposal — People & Ecosystem
**Owner CEO**: C5 — People & Ecosystem (LMS + Alumni + Ops)
**Ngày tạo**: 2026-04-21
**Version**: 1.0
**Liên quan**: ADR-001, ADR-002, ADR-003 | Sprint 4–7+

---

## 1. Feature Overview

Tài liệu này liệt kê 16 feature thuộc phạm vi C5 People & Ecosystem, phân theo priority P0/P1/P2. Mục tiêu: unblock LTV core flow từ Incubator → Alumni → Community Champion, đồng thời kích hoạt tối thiểu 4/6 revenue stream.

### Nguyên tắc ưu tiên

| Tier | Định nghĩa | Sprint target |
|------|-----------|---------------|
| **P0** | Unblock LTV core flow hoặc block deployment | Sprint 4–5 |
| **P1** | Tăng retention và cross-sell | Sprint 5–6 |
| **P2** | Growth + differentiation, sau khi core stable | Sprint 7+ |

### Tổng quan features

| ID | Tên | Priority | Owner chính | Effort |
|----|-----|----------|-------------|--------|
| F-001 | Alumni Profile 360 | P0 | C5 | M |
| F-002 | Supply Catalog B2B (Alumni Portal) | P0 | C1+C2 (C5 coord) | L |
| F-003 | ERP Sandbox → Production Transition | P0 | C1+C6 (C5 coord) | M |
| F-004 | Training Inventory Module (ADR-001) | P0 | C1+C5 | L |
| F-005 | Multi-level BOM + Auto-deduction (ADR-002) | P0 | C1+C5 | L |
| F-006 | Marketing Funnel Tracking (ADR-003) | P0 | C5+C3 | M |
| F-007 | Marketing Hub (Campaign Management) | P1 | C2+C3 | L |
| F-008 | Ops Health Score | P1 | C5 | M |
| F-009 | Coaching Session Booking | P1 | C5 | S |
| F-010 | Community Platform | P1 | C5 | M |
| F-011 | Auto Replenishment (Supply) | P1 | C1+C2 | M |
| F-012 | Instructor Management & Scheduling | P1 | C5 | M |
| F-013 | Referral Program | P2 | C5+C2 | M |
| F-014 | Benchmark Analytics | P2 | C3+C5 | M |
| F-015 | Franchise-lite Package | P2 | C5+C1+C2 | L |
| F-016 | Premium Gold Alumni Tier | P2 | C5 | S |

---

## 2. P0 Features — Sprint 4–5

### [F-001] Alumni Profile 360

**Priority**: P0
**Owner CEO**: C5
**Effort**: M (3–7 ngày)
**User Story**: As a Wecha Ops staff, I want each graduate to automatically receive an alumni profile so that I can track their shop status, supply history, and ERP usage from a single dashboard.

**Acceptance Criteria**:
- Khi học viên chuyển trạng thái `GRADUATED`, hệ thống tự động tạo bản ghi `alumni_profile` với trường: shop_name, location, graduation_date, cohort_id.
- `customer_identity` flag được gán = `ALUMNI`, cấp quyền truy cập portal B2B.
- Dashboard alumni hiển thị: thông tin quán, trạng thái ERP (sandbox/production), lịch sử đơn supply, điểm Ops Health Score (sau khi F-008 live).
- Ops staff có thể tìm kiếm và filter alumni theo cohort, trạng thái ERP, khu vực địa lý.
- Alumni tự xem được profile cá nhân qua portal, chỉnh sửa thông tin quán.

**Dependencies**:
- C1: bảng `alumni_profiles`, `customer_identity` enum trên DB schema
- C6: môi trường portal alumni (subdomain hoặc route `/alumni`)
- C9: UI dashboard alumni
- ADR-001: namespace phân quyền kho training tách biệt

**Revenue Impact**: Unblock stream 4 (Ops support + Community) và prerequisite cho stream 1 (supply B2B) + stream 3 (ERP license).

---

### [F-002] Supply Catalog B2B (Alumni-only Portal)

**Priority**: P0
**Owner CEO**: C1+C2, C5 coordinate
**Effort**: L (1–3 tuần)
**User Story**: As a Wecha alumni shop owner, I want to access a dedicated B2B supply portal so that I can order ingredients at alumni-tier pricing without seeing retail POS catalog.

**Acceptance Criteria**:
- Portal B2B chỉ accessible với `customer_identity=ALUMNI` (auth gate).
- Catalog hiển thị SKU nguyên liệu supply (tách biệt khỏi POS catalog retail).
- Hỗ trợ pricing tier theo volume: tier 1 (<50kg/tháng), tier 2 (50–200kg), tier 3 (>200kg).
- Alumni có thể tạo draft PO, xem lịch sử đơn, theo dõi trạng thái giao hàng.
- Tích hợp với inventory C1 để kiểm tra tồn kho real-time trước khi confirm đơn.
- Không hiển thị giá B2B trên bất kỳ kênh public nào (price visibility control).

**Dependencies**:
- F-001 Alumni Profile 360 (must_before — cần `customer_identity=ALUMNI`)
- C1: Product catalog schema, inventory availability API
- C2: B2B pricing logic, Shopee/MISA integration để sync đơn
- C6: Auth middleware phân quyền alumni
- C9: UI portal B2B

**Revenue Impact**: Unblock stream 1 (Nguyên liệu supply) — revenue stream chính của mô hình.

---

### [F-003] ERP Sandbox → Production Transition

**Priority**: P0
**Owner CEO**: C1+C6, C5 coordinate
**Effort**: M (3–7 ngày)
**User Story**: As a Wecha graduate, I want to seamlessly migrate my ERP data from sandbox to a production account so that I can continue using the system without re-entering data after graduation.

**Acceptance Criteria**:
- Học viên được cấp tài khoản ERP sandbox tự động khi enroll Incubator (miễn phí).
- Khi `GRADUATED`, hệ thống tạo request chuyển đổi sandbox → production với pricing plan mặc định.
- Ops staff review và approve chuyển đổi trong vòng 24h.
- Data sandbox được migrate: menu, recipe, supplier contacts (không migrate transaction history test).
- Alumni nhận email + Zalo OA notification về plan pricing và hạn thanh toán đầu tiên.
- Tài khoản sandbox bị deactivate sau 7 ngày kể từ ngày chuyển đổi.

**Dependencies**:
- C1: schema tài khoản ERP, migration script sandbox→prod
- C6: environment isolation sandbox vs production
- C4: billing/subscription management cho ERP license
- C7: SOP workflow approve chuyển đổi
- C9: UI flow chuyển đổi cho alumni

**Revenue Impact**: Kích hoạt stream 3 (ERP Wecha license) — recurring revenue.

---

### [F-004] Training Inventory Module (ADR-001)

**Priority**: P0
**Owner CEO**: C1+C5
**Effort**: L (1–3 tuần)
**User Story**: As a Training Manager, I want three separate inventory warehouses (Raw Materials, In-Progress, Finished Goods) for training operations so that training costs are accurately tracked and separated from sales and production inventory.

**Acceptance Criteria**:
- Ba kho tách biệt với `warehouse_type=TRAINING`: TRAINING_RAW, TRAINING_WIP, TRAINING_FINISHED.
- Transfer giữa các kho training yêu cầu approval workflow (không auto-transfer).
- Permission namespace riêng: staff training chỉ thấy kho TRAINING, không thấy kho SALES/PRODUCTION.
- SKU nguyên liệu dạy học có thể khác hoàn toàn SKU sales (separate namespace).
- Cost tracking riêng biệt: cost/session, cost/learner, tổng cost kỳ đào tạo.
- Report: tồn kho theo kho, consumption theo session, variance report.

**Dependencies**:
- C1: DB schema warehouse, permission system, transfer API
- C7: SOP approval workflow cho transfer
- C8: test isolation kho training vs kho khác
- ADR-001 (prerequisite feature này implement ADR-001)

**Revenue Impact**: Prerequisite bắt buộc cho F-005 BOM Engine, block Training cost reporting cho stream 6 (Incubator học phí).

---

### [F-005] Multi-level BOM + Auto-deduction (ADR-002)

**Priority**: P0
**Owner CEO**: C1+C5
**Effort**: L (1–3 tuần)
**User Story**: As a Training Manager, I want to define multi-level Bill of Materials for each training recipe and have ingredients automatically deducted from the training warehouse after each session so that inventory is always accurate without manual entry.

**Acceptance Criteria**:
- BOM engine hỗ trợ multi-level: thành phẩm → bán thành phẩm → nguyên liệu thô (tối thiểu 3 cấp).
- Pre-session check: trước khi bắt đầu buổi học, hệ thống cảnh báo nếu nguyên liệu không đủ.
- Auto-deduction theo FIFO sau khi session kết thúc (instructor confirm).
- Hỗ trợ waste/variance: ghi nhận waste thực tế so với BOM standard.
- BOM version control: có thể cập nhật BOM mà không ảnh hưởng session đã chạy.
- Report: cost/session theo BOM thực tế vs standard.

**Dependencies**:
- F-004 Training Inventory Module (must_before — cần kho training trước)
- C1: BOM schema, deduction API, FIFO logic
- C7: SOP session confirmation workflow
- C8: test BOM explosion correctness
- ADR-002 (feature này implement ADR-002)

**Revenue Impact**: Unblock Training cost reporting — cần thiết để tính học phí chính xác cho stream 6 (Incubator).

---

### [F-006] Marketing Funnel Tracking (ADR-003)

**Priority**: P0
**Owner CEO**: C5+C3
**Effort**: M (3–7 ngày)
**User Story**: As a Marketing Manager, I want to track which disposal outlet (dùng thử, event, influencer, staff meal, donation) each batch of finished training product goes to, and link conversions back to the customer journey, so that I can measure ROI of each channel.

**Acceptance Criteria**:
- 5 outlet disposal được định nghĩa: Demo/Dùng thử, Event Sampling, Influencer Kit, Staff Meal, Donation.
- Mỗi batch finished goods từ TRAINING_FINISHED gán vào 1 outlet disposal khi xuất kho.
- Conversion tracking: nếu người nhận dùng thử trở thành lead → link vào Customer 360 profile.
- Dashboard: cost per outlet, conversion rate per outlet, estimated revenue influenced.
- Tích hợp với C3 Customer 360 để link contact → lead → learner journey.
- Export report CSV cho MISA (qua C2 integration).

**Dependencies**:
- F-005 BOM Engine (must_before — cần cost data từ BOM)
- C3: Customer 360 profile API để link conversion
- C2: MISA export integration
- C9: UI disposal tracking form + dashboard
- ADR-003 (feature này implement ADR-003)

**Revenue Impact**: Unblock stream 2 (Marketing service) — đo được ROI marketing, basis để bán marketing service cho alumni.

---

## 3. P1 Features — Sprint 5–6

### [F-007] Marketing Hub (Campaign Management)

**Priority**: P1
**Owner CEO**: C2+C3, C5 inform
**Effort**: L (1–3 tuần)
**User Story**: As a Marketing Manager, I want a centralized campaign builder integrated with Zalo OA and Email so that I can automate outreach based on customer lifecycle state changes.

**Acceptance Criteria**:
- Campaign builder hỗ trợ trigger dựa trên lifecycle event: enrolled, graduated, first_supply_order, inactive_30d.
- Tích hợp Zalo OA Official Account: gửi template message theo event.
- Email automation: drip sequence tối thiểu 5 bước cho lifecycle Incubator → Alumni.
- Segment audience theo: cohort, ERP status, supply volume, Ops Health Score.
- A/B test cho subject line và nội dung message.
- Dashboard: open rate, click rate, conversion per campaign.

**Dependencies**:
- F-001 Alumni Profile 360 (nice_before — audience data)
- F-006 Marketing Funnel Tracking (nice_before — conversion data)
- C3: Customer 360 segment API
- C2: Zalo OA, Email provider integration
- C7: n8n workflow automation trigger

**Revenue Impact**: Tăng retention stream 4, upsell stream 1+3.

---

### [F-008] Ops Health Score

**Priority**: P1
**Owner CEO**: C5
**Effort**: M (3–7 ngày)
**User Story**: As an Ops Manager, I want a composite health score for each alumni shop so that I can proactively reach out when a shop shows declining engagement before they churn.

**Acceptance Criteria**:
- Score composite 0–100 gồm 4 thành phần: doanh thu trend (25%), supply order frequency (25%), ERP login activity (25%), community engagement (25%).
- Tính toán weekly, lưu lịch sử trend 12 tuần.
- Alert tự động khi score drop >15 điểm trong 2 tuần liên tiếp → tạo task cho Ops staff outreach.
- Dashboard: danh sách alumni sort theo score, filter theo score range, xem chi tiết từng thành phần.
- Ops staff có thể ghi chú sau mỗi outreach, gắn tag tình trạng (at_risk, recovering, healthy).

**Dependencies**:
- F-001 Alumni Profile 360 (must_before — cần profile data)
- F-003 ERP Transition (nice_before — ERP activity data)
- C3: data aggregation từ multiple source
- C7: n8n alert workflow khi score drop

**Revenue Impact**: Giảm churn alumni, bảo vệ recurring revenue stream 1+3+4.

---

### [F-009] Coaching Session Booking

**Priority**: P1
**Owner CEO**: C5
**Effort**: S (1–3 ngày)
**User Story**: As a Wecha alumni, I want to book a 1:1 coaching session with a mentor online so that I can get expert advice when I face operational challenges at my shop.

**Acceptance Criteria**:
- Alumni chọn mentor/instructor từ danh sách available slots (calendar view theo tuần).
- Booking xác nhận qua Zalo OA notification cho cả alumni lẫn mentor.
- Reminder tự động 24h và 1h trước session.
- Sau session: mentor ghi notes tóm tắt, gắn tag chủ đề (supply, ERP, marketing, ops).
- Alumni rate session 1–5 sao sau khi kết thúc.
- Giới hạn: alumni tier thường 1 session/tháng, alumni Gold (F-016) không giới hạn.

**Dependencies**:
- F-001 Alumni Profile 360 (nice_before — alumni identity)
- F-012 Instructor Management (nice_before — instructor availability data)
- C7: n8n workflow notification + reminder

**Revenue Impact**: Tăng retention và satisfaction cho stream 4 (Ops support).

---

### [F-010] Community Platform

**Priority**: P1
**Owner CEO**: C5
**Effort**: M (3–7 ngày)
**User Story**: As a Wecha alumni, I want a dedicated community space to share recipes, ask operational questions, and participate in group buy so that I can leverage the Wecha network for my business growth.

**Acceptance Criteria**:
- Forum/feed với các category: Recipe Sharing, Ops Q&A, Market Talk, Group Buy.
- Chỉ alumni (customer_identity=ALUMNI) mới truy cập được (private community).
- Group Buy: alumni post nhu cầu đặt chung → hệ thống aggregate và tạo bulk PO draft.
- Moderation: C5 Ops staff có quyền pin, remove post, badge contributor.
- Tích hợp Zalo OA: notify khi có reply hoặc mention.
- Xem xét tích hợp Discord/Slack nếu build in-app tốn quá nhiều effort — quyết định trước Sprint 5.

**Dependencies**:
- F-001 Alumni Profile 360 (must_before — identity + auth)
- C6: infrastructure hosting community (nếu build in-app)
- C9: UI community feed
- C2: Group buy → PO draft integration (nice_before)

**Revenue Impact**: Tăng engagement, giữ alumni trong ecosystem, tạo data cho group buy → tăng supply volume stream 1.

---

### [F-011] Auto Replenishment (Supply)

**Priority**: P1
**Owner CEO**: C1+C2, C5 inform
**Effort**: M (3–7 ngày)
**User Story**: As a Wecha alumni shop owner, I want to receive automatic replenishment alerts based on my consumption pattern so that I never run out of key ingredients.

**Acceptance Criteria**:
- Phân tích consumption pattern 4 tuần gần nhất của mỗi alumni.
- Alert khi dự báo nguyên liệu sẽ hết trong 7 ngày → gửi Zalo OA + email.
- Pre-filled draft PO với quantity suggest dựa trên consumption rate.
- Alumni confirm hoặc adjust quantity trong 1 click.
- Dashboard cho Ops: danh sách alumni sắp cần replenish, tổng volume dự kiến tuần tới.

**Dependencies**:
- F-002 Supply Catalog B2B (must_before — cần portal đặt hàng)
- C1: consumption history API, PO draft API
- C2: demand forecasting logic, supplier availability check
- C7: n8n alert + pre-fill workflow

**Revenue Impact**: Tăng frequency và volume đặt hàng supply, stream 1.

---

### [F-012] Instructor Management & Scheduling

**Priority**: P1
**Owner CEO**: C5
**Effort**: M (3–7 ngày)
**User Story**: As a Training Manager, I want to manage instructor profiles, availability, and session assignments from a centralized tool so that scheduling conflicts are eliminated and lesson plan reviews are tracked.

**Acceptance Criteria**:
- Instructor profile: chuyên môn, cấp độ, rating trung bình từ alumni, số session đã dạy.
- Calendar availability: instructor tự điền available slots theo tuần.
- Assignment: Training Manager gán instructor cho session, hệ thống check conflict tự động.
- Lesson plan review workflow: instructor submit plan → Training Manager approve trước 48h.
- Report: số giờ dạy, rating, session count theo tháng cho payroll C4.

**Dependencies**:
- C4: payroll data integration (giờ dạy → lương)
- C7: approval workflow lesson plan
- C9: UI calendar + assignment view

**Revenue Impact**: Giảm ops cost (tránh conflict, tự động hóa scheduling) — gián tiếp protect stream 6.

---

## 4. P2 Features — Sprint 7+

### [F-013] Referral Program

**Priority**: P2
**Owner CEO**: C5+C2
**Effort**: M (3–7 ngày)
**User Story**: As a Wecha alumni, I want to earn supply credits or ERP discounts by referring new learners so that I am incentivized to grow the Wecha community.

**Acceptance Criteria**:
- Mỗi alumni có unique referral code/link.
- Khi lead nhập referral code khi đăng ký → link alumni referrer.
- Khi referred lead chuyển sang ENROLLED → alumni nhận credit (dạng voucher supply hoặc % discount ERP).
- Leaderboard top referrer theo tháng, quarter — hiển thị trên Community Platform.
- Gamification: badges Referral Bronze/Silver/Gold theo số lượng referral thành công.
- Credit có hạn sử dụng 90 ngày, không quy đổi tiền mặt.

**Dependencies**:
- F-001 Alumni Profile 360 (must_before)
- F-010 Community Platform (nice_before — leaderboard display)
- F-002 Supply B2B (nice_before — voucher apply)
- C2: voucher/credit system

**Revenue Impact**: Giảm CAC (customer acquisition cost), tăng learner pipeline stream 6.

---

### [F-014] Benchmark Analytics

**Priority**: P2
**Owner CEO**: C3+C5
**Effort**: M (3–7 ngày)
**User Story**: As a Wecha alumni shop owner, I want to see how my shop metrics compare to anonymized industry benchmarks so that I know where to improve and when to seek Wecha ops consulting.

**Acceptance Criteria**:
- Dashboard alumni: chart so sánh consumption rate, revenue trend, ERP usage vs median của cohort (anonymous).
- Insight tự động: "Quán bạn tiêu thụ cà phê ít hơn 15% so với median — xem xét review menu."
- Insight trigger upsell: nếu metric dưới benchmark → hiển thị CTA "Đặt lịch tư vấn Ops".
- Dữ liệu benchmark chỉ tổng hợp khi có ít nhất 10 alumni trong cùng segment (bảo vệ privacy).
- Ops staff xem benchmark toàn bộ alumni (không anonymous).

**Dependencies**:
- F-008 Ops Health Score (must_before — cần data đủ từ score)
- F-001 Alumni Profile 360 (must_before)
- C3: aggregation + anonymization engine

**Revenue Impact**: Upsell ops consulting (stream 4), trigger demand cho supply nếu benchmark chỉ ra gap.

---

### [F-015] Franchise-lite Package

**Priority**: P2
**Owner CEO**: C5+C1+C2
**Effort**: L (1–3 tuần)
**User Story**: As a successful Wecha alumni, I want to access a lightweight franchise package when opening a second location so that I can replicate my success with Wecha's support.

**Acceptance Criteria**:
- Package gồm: ERP multi-location account, supply contract ưu đãi, branding kit, ops playbook.
- Quy trình apply: alumni nộp đơn → Wecha ops review → ký agreement → kích hoạt package.
- Setup fee một lần + monthly supply commitment minimum.
- Dashboard multi-location: alumni quản lý được nhiều cơ sở từ 1 account.
- Alumni franchise được gắn badge "Wecha Partner" trên Community Platform.

**Dependencies**:
- F-001 Alumni Profile 360 (must_before)
- F-002 Supply B2B (must_before — supply contract)
- F-003 ERP Transition (must_before — multi-location ERP)
- C1: multi-location account schema
- C4: contract + billing multi-location
- C7: franchise SOP playbook

**Revenue Impact**: Setup fee + tăng supply volume (stream 1) + ERP license thêm location (stream 3) — high LTV event.

---

### [F-016] Premium Gold Alumni Tier

**Priority**: P2
**Owner CEO**: C5
**Effort**: S (1–3 ngày)
**User Story**: As a high-value Wecha alumni, I want access to a Gold tier membership with exclusive benefits so that I feel recognized and stay loyal to the Wecha ecosystem.

**Acceptance Criteria**:
- Tiêu chí Gold: supply volume >200kg/tháng liên tục 3 tháng HOẶC ERP active >12 tháng HOẶC Ops Health Score >85.
- Benefits Gold: supply discount thêm 5%, coaching không giới hạn (F-009), dedicated Ops contact, early access feature mới.
- Badge "Gold Alumni" hiển thị trên profile và Community Platform.
- Ops staff có thể manually override grant/revoke Gold status.
- Renewal: tự động nếu vẫn đạt tiêu chí, downgrade nếu không đạt sau 1 tháng cảnh báo.

**Dependencies**:
- F-001 Alumni Profile 360 (must_before)
- F-008 Ops Health Score (nice_before — dùng score làm tiêu chí)
- F-009 Coaching Booking (nice_before — unlimited coaching benefit)

**Revenue Impact**: Tăng LTV của top alumni, giảm churn segment giá trị cao nhất.

---

## 5. Feature Dependency Matrix

Bảng: (R = must_before | N = nice_before | — = independent)

| Depends on → | F-001 | F-002 | F-003 | F-004 | F-005 | F-006 | F-007 | F-008 | F-009 | F-010 | F-011 | F-012 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **F-002** Supply B2B | R | — | — | — | — | — | — | — | — | — | — | — |
| **F-003** ERP Transition | — | — | — | — | — | — | — | — | — | — | — | — |
| **F-004** Training Inventory | — | — | — | — | — | — | — | — | — | — | — | — |
| **F-005** BOM Engine | — | — | — | R | — | — | — | — | — | — | — | — |
| **F-006** Funnel Tracking | — | — | — | — | R | — | — | — | — | — | — | — |
| **F-007** Marketing Hub | N | — | — | — | — | N | — | — | — | — | — | — |
| **F-008** Ops Health Score | R | — | N | — | — | — | — | — | — | — | — | — |
| **F-009** Coaching Booking | N | — | — | — | — | — | — | — | — | — | — | N |
| **F-010** Community | R | — | — | — | — | — | — | — | — | — | — | — |
| **F-011** Auto Replenishment | — | R | — | — | — | — | — | — | — | — | — | — |
| **F-012** Instructor Mgmt | — | — | — | — | — | — | — | — | — | — | — | — |
| **F-013** Referral | R | N | — | — | — | — | — | — | — | N | — | — |
| **F-014** Benchmark | R | — | — | — | — | — | — | R | — | — | — | — |
| **F-015** Franchise-lite | R | R | R | — | — | — | — | — | — | — | — | — |
| **F-016** Gold Tier | R | — | — | — | — | — | — | N | N | — | — | — |

**Chú thích**: R = must_before (không thể build trước), N = nice_before (nên có, không bắt buộc), — = independent

**Critical path P0**:
```
F-004 Training Inventory → F-005 BOM Engine → F-006 Funnel Tracking
F-001 Alumni Profile 360 → F-002 Supply B2B → F-011 Auto Replenishment
F-001 Alumni Profile 360 → F-008 Ops Health Score → F-014 Benchmark Analytics
F-003 ERP Transition (có thể parallel với F-001)
```

---

## 6. Cross-CEO Ownership Matrix (P0 Features)

| Feature | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 |
|---------|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| F-001 Alumni Profile 360 | Support | None | None | None | **Lead** | Support | None | Inform | Support |
| F-002 Supply B2B Portal | **Lead** | **Lead** | None | None | Coord | Support | None | Support | Support |
| F-003 ERP Sandbox→Prod | **Lead** | None | None | Support | Coord | **Lead** | Support | Support | Support |
| F-004 Training Inventory | **Lead** | None | None | Inform | Support | None | Support | Support | Inform |
| F-005 BOM + Auto-deduct | **Lead** | None | None | Inform | Support | None | Support | Support | None |
| F-006 Funnel Tracking | None | Support | **Lead** | None | **Lead** | None | None | Support | Support |

**Chú thích vai trò**:
- **Lead**: chịu trách nhiệm thiết kế, implement và ship
- **Coord**: điều phối cross-CEO, không trực tiếp code
- **Support**: cung cấp API/schema/service theo yêu cầu Lead
- **Inform**: nhận thông báo khi có thay đổi ảnh hưởng domain mình
- **None**: không liên quan trực tiếp

---

## 7. Effort & Timeline Summary

| Feature | Priority | Effort | Sprint Target | Revenue Stream |
|---------|:--------:|:------:|:-------------:|----------------|
| F-001 Alumni Profile 360 | P0 | M | Sprint 4 | Stream 4 (prerequisite) |
| F-004 Training Inventory | P0 | L | Sprint 4 | Stream 6 (prerequisite) |
| F-003 ERP Sandbox→Prod | P0 | M | Sprint 4 | Stream 3 |
| F-005 BOM + Auto-deduct | P0 | L | Sprint 4–5 | Stream 6 |
| F-002 Supply B2B Portal | P0 | L | Sprint 5 | Stream 1 |
| F-006 Funnel Tracking | P0 | M | Sprint 5 | Stream 2 |
| F-009 Coaching Booking | P1 | S | Sprint 5 | Stream 4 |
| F-012 Instructor Mgmt | P1 | M | Sprint 5 | Stream 6 (cost) |
| F-008 Ops Health Score | P1 | M | Sprint 5–6 | Stream 4 (retention) |
| F-010 Community Platform | P1 | M | Sprint 6 | Stream 4 |
| F-011 Auto Replenishment | P1 | M | Sprint 6 | Stream 1 |
| F-007 Marketing Hub | P1 | L | Sprint 6 | Stream 2 |
| F-016 Gold Alumni Tier | P2 | S | Sprint 7 | Stream 1+3+4 (LTV) |
| F-013 Referral Program | P2 | M | Sprint 7 | Stream 6 (CAC) |
| F-014 Benchmark Analytics | P2 | M | Sprint 7–8 | Stream 4 (upsell) |
| F-015 Franchise-lite | P2 | L | Sprint 8+ | Stream 1+3 (setup) |

**Effort legend**: S = 1–3 ngày, M = 3–7 ngày, L = 1–3 tuần

---

## 8. Quick Win List

Features có thể ship trong 1 tuần (Effort = S hoặc M với team đủ):

### Tier 1 — Ship ngay Sprint 4 (Effort S/M, ít dependency)

| Feature | Effort | Điều kiện |
|---------|--------|-----------|
| F-009 Coaching Session Booking | S | Cần F-012 partial (danh sách instructor) |
| F-003 ERP Sandbox → Production Transition | M | Cần C1+C6 parallel |
| F-001 Alumni Profile 360 | M | DB schema từ C1, ưu tiên số 1 |

### Tier 2 — Ship Sprint 5 sau khi P0 core xong (Effort M)

| Feature | Effort | Điều kiện |
|---------|--------|-----------|
| F-016 Premium Gold Alumni Tier | S | F-001 đã live |
| F-008 Ops Health Score (MVP) | M | F-001 + partial ERP data |
| F-006 Funnel Tracking (MVP) | M | F-005 BOM hoàn thành |

**Gợi ý Sprint 4 kick-off order**:
1. Ngày 1–2: C1 schema `alumni_profiles` + `warehouse_type=TRAINING` (unblock cả F-001 và F-004)
2. Ngày 2–4: C5 build Alumni Profile 360 UI (F-001) + C6 setup sandbox env (F-003)
3. Ngày 3–7: C1+C5 parallel trên Training Inventory (F-004)
4. Sau F-004 done: bắt đầu F-005 BOM Engine

---

## 9. Open Questions & Assumptions

| # | Câu hỏi | Assumption hiện tại | Cần confirm |
|---|---------|---------------------|-------------|
| Q1 | Community Platform: build in-app hay dùng Discord/Slack? | Dùng Discord trong Sprint 6, build in-app sau Sprint 8 | C5+C6 quyết trước Sprint 5 |
| Q2 | Alumni Gold Tier: auto-qualify hay manual approve? | Auto-qualify theo tiêu chí, manual override bởi Ops | C5 confirm |
| Q3 | Pricing ERP Production: monthly subscription hay revenue share? | Monthly subscription (cần C4 confirm pricing plan) | C4+CEO |
| Q4 | Supply B2B portal: domain riêng hay sub-path `/alumni`? | Sub-path `/alumni` dùng chung infra | C6 confirm |
| Q5 | Referral credit: voucher supply hay ERP discount hay cả hai? | Voucher supply ưu tiên (vì higher velocity) | C2+C5 |

---

*Tài liệu này do C5 CEO People & Ecosystem soạn thảo. Mọi thay đổi về priority, effort, hoặc dependency phải được record vào TASK_LOG.md để Opus review trước khi implement.*
