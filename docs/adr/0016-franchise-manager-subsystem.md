# ADR-0016: Franchise Manager Subsystem — Chuỗi Nhượng Quyền Wecha

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0016-FRANCHISE-MANAGER-20260504)
> Status: **Proposed** (chờ C5 People+Eco review + Opus CEO ERP chốt migration số)
> Reviewers: Opus CEO ERP, C5 People+Eco, C2 Commerce, C14 QA, Letri

---

## Bối cảnh

### Ecosystem Wecha — 3 brand, 1 hệ sinh thái

Theo `C5-ECOSYSTEM-VISION.md` (v1.1, 2026-04-21), Wecha vận hành 3 thương hiệu:

| Brand | Vai trò trong franchise |
|-------|------------------------|
| **Passion Link** | Đào tạo pha chế → nguồn alumni mở quán |
| **Vua An Toàn** | Nhà máy SX nguyên liệu → supply chain cho toàn chuỗi |
| **Wecha** | Thương hiệu franchise + ERP platform + cộng đồng alumni |

**Target scale:**
- 50 quán năm 1 (2026) → Doanh thu ~12-15 tỷ/năm
- 200 quán năm 2 (2027) → Doanh thu ~50-80 tỷ/năm
- 500-1000 quán năm 5 (2030) → Doanh thu ~100-200 tỷ/năm

**Vấn đề cần giải quyết:**

1. **Không có hệ thống quản lý vòng đời alumni** từ tốt nghiệp → mở quán → vận hành → community. Hiện tại track bằng Google Sheet → không scale, không audit trail.

2. **F&B mortality rate VN ~40% trong 3 năm đầu** (nguồn: C5 Risk Analysis). Không có cơ chế early warning → quán sập mà không biết trước → mất recurring supply revenue + ảnh hưởng brand Wecha.

3. **Royalty thu thủ công** (nếu có) → alumni dễ khai gian doanh thu → mất nguồn thu cho Wecha central.

4. **Broadcast notice** (ví dụ: thu hồi lô nguyên liệu lỗi) hiện tại qua Zalo group → không track được ai đã nhận/xác nhận.

5. **Brand compliance** không đồng nhất — mỗi quán tự diễn giải menu/uniform/POSM → ảnh hưởng brand Wecha tổng thể.

6. **Không có community platform** → alumni không kết nối nhau → mất cơ hội referral (mục tiêu: 30% alumni giới thiệu 1 người mới theo C5 vision).

**Tại sao build bây giờ (Wave 5):**
- Foundation ERP đã sẵn (Wave 1-4): tenant management, orders, inventory, customers
- 50 quán target năm 1 đòi hỏi system để manage — không thể dùng spreadsheet
- Càng sớm có health score AI, càng sớm phát hiện quán rủi ro → cứu được LTV 888M/alumni

---

## Lifecycle Alumni — 5 Giai Đoạn

Franchise Manager quản lý xuyên suốt 5 giai đoạn từ C5 Ecosystem Vision:

### Stage 1: Lead / Prospect

| Thuộc tính | Chi tiết |
|-----------|----------|
| Trạng thái alumni | `alumni_stage = LEAD` |
| Trigger | Đăng ký tư vấn hoặc đăng ký khóa học |
| System action | Tạo record `alumni_profiles` với stage=LEAD; assign tư vấn viên |
| KPI | Lead → Nộp học phí: target 30% conversion |
| Franchise module liên quan | Community Hub (follow-up event) |

### Stage 2: Incubator (Learner)

| Thuộc tính | Chi tiết |
|-----------|----------|
| Trạng thái alumni | `alumni_stage = INCUBATOR` |
| Trigger | Nộp học phí + ghi danh khóa học Passion Link |
| System action | Tạo LMS enrollment; mở ERP sandbox; bắt đầu track NPS |
| KPI | Completion rate ≥ 85%; NPS post-course ≥ 8.0 |
| Franchise module liên quan | Onboarding Wizard (giai đoạn pre-setup) |

### Stage 3: Graduate / Setup (Alumni Mở Quán)

| Thuộc tính | Chi tiết |
|-----------|----------|
| Trạng thái alumni | `alumni_stage = GRADUATE` |
| Trigger | Tốt nghiệp + ký franchise agreement |
| System action | Tạo `franchise_locations` record; kick off Onboarding Wizard 30 bước; tạo first supply order; cấp ERP tenant production |
| KPI | Graduate → Mở quán trong 12 tháng: target 60% (recalibrate 50% theo data thực tế) |
| Franchise module liên quan | Onboarding Wizard, Brand Standard, Equipment checklist |

### Stage 4: Operating Alumni (Vận Hành Ổn Định)

| Thuộc tính | Chi tiết |
|-----------|----------|
| Trạng thái alumni | `alumni_stage = OPERATING` |
| Trigger | Khai trương quán + first week revenue recorded |
| System action | Bắt đầu tính royalty; bắt đầu health score AI; assign QC visit schedule; bắt đầu Ops Support tier |
| KPI | Supply churn < 10%/năm; ERP paid conversion sau free 6 tháng: target 50%; Health Score ≥ 60 |
| Franchise module liên quan | Performance Dashboard, Health Score AI, QC Visits, Royalty, Community |

### Stage 5: Community Leader / Referral

| Thuộc tính | Chi tiết |
|-----------|----------|
| Trạng thái alumni | `alumni_stage = COMMUNITY_LEADER` |
| Trigger | Health Score ≥ 80 trong 6 tháng liên tiếp + NPS ≥ 9 + đã vận hành ≥ 18 tháng |
| System action | Promote lên Community Leader badge; invite làm guest mentor; vào ambassador program; referral tracking |
| KPI | 30% Community Leader giới thiệu ≥ 1 người mới/năm |
| Franchise module liên quan | Community Hub, Performance Dashboard, Referral tracking |

---

## Quyết định

### D1. Franchise Manager là subsystem riêng trong ERP, KHÔNG phải module độc lập

**Lý do:** Royalty calculation phụ thuộc trực tiếp vào orders module (orders của quán trong ERP), health score phụ thuộc revenue data từ ERP. Nếu tách standalone sẽ cần sync 2 chiều phức tạp.

**Kiến trúc:** `FranchiseModule` nest trong `apps/erp-api`, import `OrdersModule`, `CustomersModule`, `InventoryModule`.

### D2. 8 bảng database (migration 0124-0131)

Xem chi tiết schema section bên dưới.

### D3. Royalty tính từ ERP orders — alumni KHÔNG thể khai gian

**Cơ chế:** Royalty = SUM(orders.total_amount WHERE location_id=X AND period=Y) × royalty_rate. Alumni không có quyền edit orders đã confirmed. Audit log bất biến cho mọi confirmed order.

**Royalty rate theo tier:**
- PA-A / PA-B: 3% gross revenue
- PA-C: 4% gross revenue (ngưỡng cao hơn nhưng Wecha hỗ trợ marketing nhiều hơn)
- PA-D: 5% gross revenue (đổi lại: bảo hộ khu vực + OEM nhãn riêng + R&D riêng)

### D4. Health Score AI — simple rule-based cho Wave 5, replace ML Wave 4 (2027)

Thuật toán:
```
health_score = 0.4 × dt_trend_score
             + 0.3 × nps_score
             + 0.2 × compliance_score
             + 0.1 × tenure_score

dt_trend_score (so sánh avg 3 tháng gần với 3 tháng trước):
  ↑ > 10%        → 100
  0% đến -10%    → 70
  -10% đến -20%  → 50
  > -20%         → 20  ← ALERT tức thì

nps_score (từ QC visit survey):
  NPS ≥ 9        → 100
  NPS 7-8.9      → 75
  NPS 5-6.9      → 50
  NPS < 5        → 20

compliance_score (từ QC visit):
  Pass 100%      → 100
  Pass 80-99%    → 75
  Pass 60-79%    → 50
  Pass < 60%     → 20

tenure_score (thâm niên vận hành):
  > 24 tháng     → 100
  12-24 tháng    → 75
  6-12 tháng     → 50
  < 6 tháng      → 25  ← quán mới, hợp lý có score thấp

predicted_close_risk:
  health_score < 40 trong 1 kỳ → medium_risk
  health_score < 40 trong 2 kỳ liên tiếp → HIGH_RISK → auto trigger rescue program
  health_score < 30 bất kỳ 1 kỳ → CRITICAL → alert Letri trực tiếp
```

**Wave 4 (Q1 2027):** Replace bằng Gemini Flash supervised model trained trên data thực tế của 50+ quán.

### D5. Brand Asset version control theo semver

POSM/menu/uniform/recipe — mỗi asset có `version` field theo semver (1.0.0, 1.1.0, 2.0.0). Khi Wecha push version mới:
- Quán nhận notification trong app
- Quán xác nhận đã áp dụng trong 30 ngày
- QC visit kiểm tra compliance theo version đang áp dụng

Major version bump (1.x → 2.x) = breaking change (vd: đổi menu hoàn toàn) → cần training session trước khi enforce.

### D6. Multi-tenant alignment

**Mỗi franchise_location là sub-tenant** của alumni_user, sử dụng `tenant_id` hiện có trong ERP. Quán có thể có nhiều nhân viên (staff) với role riêng trong tenant đó. Alumni (owner) có quyền cao nhất trong tenant của mình, nhưng KHÔNG thể edit confirmed orders hoặc royalty records.

### D7. Recall Broadcast qua notification service

POST `/admin/franchise/recall/broadcast` → tạo `recall_notices` record → fan-out qua:
1. In-app notification (ERP app)
2. Email (bắt buộc có audit trail)
3. Zalo (optional, fallback nếu không có app)

Track `recall_acknowledgments` — ai đã xác nhận, thời điểm, action taken.

---

## Schema Design — 8 Bảng

### Bảng 1: `franchise_locations` (migration 0124)

```sql
CREATE TABLE franchise_locations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  alumni_user_id      UUID NOT NULL REFERENCES users(id),
  -- Thông tin cơ bản
  shop_name           VARCHAR(200) NOT NULL,
  address             TEXT NOT NULL,
  district            VARCHAR(100),
  city                VARCHAR(100) NOT NULL,
  gps_lat             DECIMAL(10,8),
  gps_lng             DECIMAL(11,8),
  -- Franchise info
  franchise_tier      VARCHAR(10) NOT NULL CHECK (franchise_tier IN ('PA-A','PA-B','PA-C','PA-D')),
  royalty_rate        DECIMAL(5,4) NOT NULL DEFAULT 0.03, -- 3% default
  brand_kit_version   VARCHAR(20),                        -- semver vd: "1.2.0"
  ops_support_tier    VARCHAR(20) CHECK (ops_support_tier IN ('STARTER','PRO','PREMIUM')),
  -- Timeline
  opening_date        DATE,
  contract_start_date DATE NOT NULL,
  contract_end_date   DATE,                               -- NULL = ongoing
  -- Trạng thái
  status              VARCHAR(30) NOT NULL DEFAULT 'ONBOARDING'
                      CHECK (status IN ('ONBOARDING','ACTIVE','AT_RISK','RESCUE','CLOSED')),
  alumni_stage        VARCHAR(30) NOT NULL DEFAULT 'GRADUATE'
                      CHECK (alumni_stage IN ('LEAD','INCUBATOR','GRADUATE','OPERATING','COMMUNITY_LEADER')),
  -- Metadata
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by          UUID REFERENCES users(id),
  UNIQUE(alumni_user_id, shop_name)
);

CREATE INDEX idx_franchise_locations_status ON franchise_locations(status);
CREATE INDEX idx_franchise_locations_alumni ON franchise_locations(alumni_user_id);
CREATE INDEX idx_franchise_locations_tier ON franchise_locations(franchise_tier);
```

### Bảng 2: `franchise_onboarding_steps` (migration 0125)

```sql
-- 30 bước onboarding chuẩn cho mỗi quán mới
CREATE TABLE franchise_onboarding_steps (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id     UUID NOT NULL REFERENCES franchise_locations(id) ON DELETE CASCADE,
  step_number     SMALLINT NOT NULL CHECK (step_number BETWEEN 1 AND 30),
  step_code       VARCHAR(50) NOT NULL,   -- vd: 'SITE_SELECTION', 'LEASE_SIGNED', 'EQUIPMENT_ORDERED'
  step_name       VARCHAR(200) NOT NULL,
  step_category   VARCHAR(50) NOT NULL    -- 'LEGAL','SITE','EQUIPMENT','BRAND','ERP','SUPPLY','TRAINING','LAUNCH'
                  CHECK (step_category IN ('LEGAL','SITE','EQUIPMENT','BRAND','ERP','SUPPLY','TRAINING','LAUNCH')),
  due_date        DATE,
  status          VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                  CHECK (status IN ('PENDING','IN_PROGRESS','COMPLETED','BLOCKED','SKIPPED')),
  completed_at    TIMESTAMPTZ,
  completed_by    UUID REFERENCES users(id),
  evidence_url    TEXT,                   -- link ảnh/file chứng minh
  notes           TEXT,
  -- Metadata
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(location_id, step_number)
);

CREATE INDEX idx_onboarding_location ON franchise_onboarding_steps(location_id);
CREATE INDEX idx_onboarding_status ON franchise_onboarding_steps(location_id, status);
```

**30 bước chuẩn (step_code):**
1-5 LEGAL: `FRANCHISE_AGREEMENT_SIGN`, `BUSINESS_LICENSE_APPLY`, `FOOD_SAFETY_CERT`, `FIRE_SAFETY_CERT`, `TAX_REGISTRATION`
6-10 SITE: `SITE_SELECTION_APPROVED`, `LEASE_SIGNED`, `RENOVATION_STARTED`, `RENOVATION_COMPLETED`, `SIGNAGE_INSTALLED`
11-15 EQUIPMENT: `EQUIPMENT_ORDER_PLACED`, `EQUIPMENT_DELIVERED`, `EQUIPMENT_INSTALLED`, `EQUIPMENT_TESTED`, `UTILITY_SETUP`
16-19 BRAND: `BRAND_KIT_RECEIVED`, `MENU_BOARD_INSTALLED`, `UNIFORM_ORDERED`, `POSM_DISPLAYED`
20-23 ERP: `ERP_TENANT_CREATED`, `ERP_STAFF_ONBOARDED`, `POS_CONFIGURED`, `FIRST_TEST_ORDER`
24-26 SUPPLY: `FIRST_SUPPLY_ORDER_PLACED`, `FIRST_SUPPLY_RECEIVED`, `INVENTORY_COUNT_DONE`
27-29 TRAINING: `STAFF_TRAINING_COMPLETE`, `SOFT_OPENING_DONE`, `PRE_LAUNCH_QC_PASS`
30 LAUNCH: `GRAND_OPENING`

### Bảng 3: `franchise_qc_visits` (migration 0126)

```sql
CREATE TABLE franchise_qc_visits (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id         UUID NOT NULL REFERENCES franchise_locations(id),
  visitor_id          UUID NOT NULL REFERENCES users(id),   -- QC staff
  visit_type          VARCHAR(30) NOT NULL
                      CHECK (visit_type IN ('MONTHLY_SCHEDULED','SURPRISE','PRE_LAUNCH','COMPLAINT_FOLLOWUP','RESCUE')),
  visit_date          DATE NOT NULL,
  -- Scores
  score_total         SMALLINT CHECK (score_total BETWEEN 0 AND 100),
  score_product       SMALLINT CHECK (score_product BETWEEN 0 AND 100),  -- chất lượng sản phẩm
  score_service       SMALLINT CHECK (score_service BETWEEN 0 AND 100),  -- thái độ phục vụ
  score_hygiene       SMALLINT CHECK (score_hygiene BETWEEN 0 AND 100),  -- vệ sinh
  score_branding      SMALLINT CHECK (score_branding BETWEEN 0 AND 100), -- nhận diện thương hiệu
  -- Checklist chi tiết
  items_pass          INTEGER NOT NULL DEFAULT 0,
  items_fail          INTEGER NOT NULL DEFAULT 0,
  items_na            INTEGER NOT NULL DEFAULT 0,
  -- Evidence
  photos_json         JSONB,              -- array of photo URLs
  checklist_json      JSONB,              -- chi tiết từng hạng mục
  -- Action
  action_required     BOOLEAN NOT NULL DEFAULT FALSE,
  action_deadline     DATE,
  action_description  TEXT,
  action_resolved_at  TIMESTAMPTZ,
  -- NPS từ secret shopper (nếu có)
  customer_nps        SMALLINT CHECK (customer_nps BETWEEN 0 AND 10),
  -- Notes
  summary             TEXT,
  internal_notes      TEXT,              -- note nội bộ, alumni KHÔNG thấy
  -- Metadata
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT qc_score_check CHECK (score_total = ROUND((score_product + score_service + score_hygiene + score_branding) / 4.0))
);

CREATE INDEX idx_qc_visits_location ON franchise_qc_visits(location_id, visit_date DESC);
CREATE INDEX idx_qc_visits_action ON franchise_qc_visits(action_required, action_resolved_at) WHERE action_required = TRUE;
```

### Bảng 4: `franchise_royalties` (migration 0127)

```sql
-- Royalty kỳ (tháng hoặc quý) — tính từ ERP orders
CREATE TABLE franchise_royalties (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id         UUID NOT NULL REFERENCES franchise_locations(id),
  period_year         SMALLINT NOT NULL,           -- vd: 2026
  period_month        SMALLINT NOT NULL CHECK (period_month BETWEEN 1 AND 12),
  -- Revenue data (từ ERP orders, không cho alumni sửa)
  gross_revenue       DECIMAL(15,2) NOT NULL,       -- tổng DT quán kỳ này
  orders_count        INTEGER NOT NULL DEFAULT 0,   -- số đơn hàng
  source_query_hash   VARCHAR(64),                  -- hash của query đã dùng → audit proof
  -- Royalty calculation
  royalty_rate        DECIMAL(5,4) NOT NULL,         -- vd: 0.03 = 3%
  royalty_amount      DECIMAL(15,2) NOT NULL,        -- = gross_revenue * royalty_rate
  adjustments         DECIMAL(15,2) DEFAULT 0,       -- điều chỉnh thủ công nếu có (phải có audit log)
  final_amount        DECIMAL(15,2) NOT NULL,        -- = royalty_amount + adjustments
  -- Trạng thái
  status              VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                      CHECK (status IN ('PENDING','INVOICED','PAID','OVERDUE','DISPUTED','WAIVED')),
  invoice_number      VARCHAR(50),
  due_date            DATE,
  paid_at             TIMESTAMPTZ,
  paid_amount         DECIMAL(15,2),
  payment_method      VARCHAR(50),
  payment_reference   VARCHAR(100),
  -- Notes
  notes               TEXT,
  -- Metadata
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  calculated_by       UUID REFERENCES users(id),
  UNIQUE(location_id, period_year, period_month)
);

CREATE INDEX idx_royalties_status ON franchise_royalties(status, due_date);
CREATE INDEX idx_royalties_location ON franchise_royalties(location_id, period_year, period_month);
```

### Bảng 5: `franchise_health_scores` (migration 0128)

```sql
-- Health score AI — tính mỗi tháng
CREATE TABLE franchise_health_scores (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id           UUID NOT NULL REFERENCES franchise_locations(id),
  period_year           SMALLINT NOT NULL,
  period_month          SMALLINT NOT NULL CHECK (period_month BETWEEN 1 AND 12),
  -- Input metrics
  dt_3m_current         DECIMAL(15,2),   -- avg DT 3 tháng gần (T-1, T-2, T-3)
  dt_3m_previous        DECIMAL(15,2),   -- avg DT 3 tháng trước (T-4, T-5, T-6)
  dt_trend_pct          DECIMAL(8,4),    -- % thay đổi
  churn_rate_pct        DECIMAL(8,4),    -- % KH mới/cũ quay lại
  latest_nps            DECIMAL(4,2),    -- từ QC visit gần nhất
  latest_compliance_pct DECIMAL(5,2),   -- % pass QC gần nhất
  tenure_months         SMALLINT,        -- số tháng đã vận hành
  -- Component scores (0-100)
  dt_trend_score        SMALLINT NOT NULL CHECK (dt_trend_score BETWEEN 0 AND 100),
  nps_score             SMALLINT NOT NULL CHECK (nps_score BETWEEN 0 AND 100),
  compliance_score      SMALLINT NOT NULL CHECK (compliance_score BETWEEN 0 AND 100),
  tenure_score          SMALLINT NOT NULL CHECK (tenure_score BETWEEN 0 AND 100),
  -- Final score
  health_score          DECIMAL(5,2) NOT NULL,  -- 0-100, weighted average
  -- Risk assessment
  risk_level            VARCHAR(20) NOT NULL DEFAULT 'LOW'
                        CHECK (risk_level IN ('LOW','MEDIUM','HIGH','CRITICAL')),
  prev_risk_level       VARCHAR(20),             -- kỳ trước để detect trend
  consecutive_high_risk SMALLINT DEFAULT 0,      -- số kỳ liên tiếp ≥ HIGH_RISK
  -- Action
  rescue_triggered      BOOLEAN DEFAULT FALSE,
  rescue_triggered_at   TIMESTAMPTZ,
  -- Metadata
  algorithm_version     VARCHAR(20) NOT NULL DEFAULT 'v1-rule-based',
  computed_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(location_id, period_year, period_month)
);

CREATE INDEX idx_health_scores_risk ON franchise_health_scores(risk_level, period_year, period_month);
CREATE INDEX idx_health_scores_location ON franchise_health_scores(location_id, period_year, period_month DESC);
```

### Bảng 6: `franchise_brand_assets` (migration 0129)

```sql
-- Brand asset version control (semver, giống git)
CREATE TABLE franchise_brand_assets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_type      VARCHAR(50) NOT NULL
                  CHECK (asset_type IN ('MENU','POSM','UNIFORM','RECIPE_STANDARD','BRAND_GUIDELINE','TRAINING_MATERIAL')),
  asset_name      VARCHAR(200) NOT NULL,
  version         VARCHAR(20) NOT NULL,          -- semver: major.minor.patch
  version_major   SMALLINT NOT NULL,
  version_minor   SMALLINT NOT NULL,
  version_patch   SMALLINT NOT NULL,
  -- Content
  file_url        TEXT NOT NULL,                 -- link file (Google Drive / S3)
  file_hash       VARCHAR(64),                   -- SHA-256 để verify integrity
  description     TEXT,
  changelog       TEXT,                          -- diff với version trước
  -- Applicability
  is_mandatory    BOOLEAN NOT NULL DEFAULT TRUE,
  effective_date  DATE NOT NULL,
  sunset_date     DATE,                          -- NULL = không có hạn
  applies_to_tier VARCHAR(50) DEFAULT 'ALL',     -- 'ALL' hoặc 'PA-C,PA-D'
  -- Rollout
  status          VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
                  CHECK (status IN ('DRAFT','RELEASED','DEPRECATED','RECALLED')),
  -- Metadata
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by      UUID REFERENCES users(id),
  UNIQUE(asset_type, version)
);

-- Track từng quán đã áp dụng version nào
CREATE TABLE franchise_asset_compliance (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id     UUID NOT NULL REFERENCES franchise_locations(id),
  asset_id        UUID NOT NULL REFERENCES franchise_brand_assets(id),
  status          VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                  CHECK (status IN ('PENDING','ACKNOWLEDGED','APPLIED','VERIFIED_BY_QC','OVERDUE')),
  acknowledged_at TIMESTAMPTZ,
  applied_at      TIMESTAMPTZ,
  verified_by     UUID REFERENCES users(id),
  verified_at     TIMESTAMPTZ,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(location_id, asset_id)
);

CREATE INDEX idx_asset_compliance_pending ON franchise_asset_compliance(status, location_id) WHERE status = 'PENDING';
```

### Bảng 7: `franchise_compliance_audits` (migration 0130)

```sql
-- Audit brand standard chi tiết (supplement cho qc_visits)
CREATE TABLE franchise_compliance_audits (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id     UUID NOT NULL REFERENCES franchise_locations(id),
  qc_visit_id     UUID REFERENCES franchise_qc_visits(id),  -- link tới QC visit nếu có
  audit_date      DATE NOT NULL,
  auditor_id      UUID NOT NULL REFERENCES users(id),
  -- Từng nhóm tiêu chí
  criteria_json   JSONB NOT NULL,    -- [{code, name, result: 'PASS'|'FAIL'|'NA', note, photo_url}]
  -- Tổng kết
  total_criteria  SMALLINT NOT NULL,
  pass_count      SMALLINT NOT NULL,
  fail_count      SMALLINT NOT NULL,
  compliance_pct  DECIMAL(5,2) NOT NULL, -- = pass_count / total_criteria * 100
  -- Kết luận
  verdict         VARCHAR(20) NOT NULL
                  CHECK (verdict IN ('COMPLIANT','MINOR_ISSUES','MAJOR_ISSUES','NON_COMPLIANT')),
  required_actions TEXT,
  deadline        DATE,
  -- Metadata
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_compliance_audits_location ON franchise_compliance_audits(location_id, audit_date DESC);
CREATE INDEX idx_compliance_audits_verdict ON franchise_compliance_audits(verdict) WHERE verdict IN ('MAJOR_ISSUES','NON_COMPLIANT');
```

### Bảng 8: `franchise_community_posts` (migration 0131)

```sql
CREATE TABLE franchise_community_posts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id       UUID NOT NULL REFERENCES users(id),
  location_id     UUID REFERENCES franchise_locations(id), -- NULL nếu post từ Wecha HQ
  -- Content
  post_type       VARCHAR(30) NOT NULL
                  CHECK (post_type IN ('BEST_PRACTICE','QUESTION','ANNOUNCEMENT','EVENT','RECALL_NOTICE','MILESTONE')),
  title           VARCHAR(300) NOT NULL,
  body            TEXT NOT NULL,
  media_urls      JSONB,            -- array of image/video URLs
  -- Visibility
  visibility      VARCHAR(20) NOT NULL DEFAULT 'ALUMNI_ONLY'
                  CHECK (visibility IN ('ALUMNI_ONLY','PA-C_AND_ABOVE','PA-D_ONLY','INTERNAL_STAFF')),
  is_pinned       BOOLEAN DEFAULT FALSE,
  is_recall       BOOLEAN DEFAULT FALSE,  -- recall notice → yêu cầu acknowledge
  -- Engagement
  likes_count     INTEGER DEFAULT 0,
  comments_count  INTEGER DEFAULT 0,
  views_count     INTEGER DEFAULT 0,
  -- Recall tracking (chỉ dùng khi is_recall = TRUE)
  recall_ack_count INTEGER DEFAULT 0,
  recall_total_target INTEGER,
  -- Status
  status          VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED'
                  CHECK (status IN ('DRAFT','PUBLISHED','ARCHIVED','DELETED')),
  -- Metadata
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at    TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ
);

CREATE INDEX idx_community_posts_feed ON franchise_community_posts(visibility, status, created_at DESC);
CREATE INDEX idx_community_posts_recall ON franchise_community_posts(is_recall, recall_ack_count) WHERE is_recall = TRUE;

-- Bảng phụ: recall acknowledgments
CREATE TABLE franchise_recall_acknowledgments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id         UUID NOT NULL REFERENCES franchise_community_posts(id),
  location_id     UUID NOT NULL REFERENCES franchise_locations(id),
  user_id         UUID NOT NULL REFERENCES users(id),
  acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  action_taken    TEXT,
  UNIQUE(post_id, location_id)
);
```

---

## REST API — 12 Endpoints

### Nhóm 1: Onboarding

```
POST   /admin/franchise/onboarding/start
  Body: { alumni_user_id, shop_name, address, city, franchise_tier, contract_start_date }
  Action: Tạo franchise_locations + generate 30 onboarding steps theo template
  Response: { location_id, steps: [{ step_number, step_code, due_date }] }
  Auth: ADMIN, FRANCHISE_MANAGER

GET    /admin/franchise/onboarding/:locationId/progress
  Response: { location, steps: [...], completion_pct, overdue_steps }
  Auth: ADMIN, FRANCHISE_MANAGER, ALUMNI_OWNER (của location đó)
```

### Nhóm 2: QC Visits

```
POST   /admin/franchise/qc-visits
  Body: { location_id, visit_type, visit_date, scores, checklist_json, photos_json, action_required, ... }
  Action: Ghi QC visit + tính score_total + update compliance record
  Auth: QC_STAFF, FRANCHISE_MANAGER

GET    /admin/franchise/locations?status=at-risk
  Query params: status (ACTIVE|AT_RISK|RESCUE|CLOSED|ONBOARDING), city, tier
  Response: paginated list franchise_locations với health_score gần nhất
  Note: status=at-risk tương đương filter health_score.risk_level IN ('HIGH','CRITICAL')
  Auth: ADMIN, FRANCHISE_MANAGER
```

### Nhóm 3: Royalty Management

```
POST   /admin/franchise/royalties/calculate?period=2026-04
  Action: Chạy query tổng orders.total_amount theo từng location_id trong tháng 2026-04
          → tạo/update franchise_royalties records
          → ghi source_query_hash để audit proof
  Response: { period, locations_calculated, total_royalty_amount }
  Auth: ADMIN, FINANCE (chỉ chạy 1 lần/kỳ, idempotent)

GET    /admin/franchise/royalties/:locationId/invoice
  Query: period (YYYY-MM)
  Response: PDF invoice hoặc JSON invoice data
  Auth: ADMIN, FRANCHISE_MANAGER, ALUMNI_OWNER (chỉ location của mình)
```

### Nhóm 4: Health Score & Rescue

```
POST   /admin/franchise/health-score/recompute
  Body: { period, location_ids? } -- nếu không có location_ids thì recompute all
  Action: Tính lại health_score cho tất cả locations theo period
          → check risk_level → auto trigger rescue nếu consecutive_high_risk ≥ 2
  Auth: ADMIN, FRANCHISE_MANAGER

POST   /admin/franchise/rescue-program
  Body: { location_id, rescue_type, assigned_to, notes }
  rescue_type: 'FINANCIAL_REVIEW'|'OPS_AUDIT'|'MARKETING_BOOST'|'SUPPLY_DISCOUNT'|'MENTORING'
  Action: Tạo rescue task; update franchise_locations.status = 'RESCUE'; notify assigned staff
  Auth: ADMIN, FRANCHISE_MANAGER
```

### Nhóm 5: Brand Assets & Broadcast

```
POST   /admin/franchise/brand-assets/version-bump
  Body: { asset_type, version, file_url, description, changelog, effective_date, applies_to_tier }
  Action: Tạo franchise_brand_assets record + generate franchise_asset_compliance rows cho all active locations
  Auth: ADMIN, BRAND_MANAGER

POST   /admin/franchise/recall/broadcast
  Body: { title, body, recall_severity: 'INFO'|'WARNING'|'URGENT', target_tier?, media_urls? }
  Action: Tạo franchise_community_posts(is_recall=TRUE)
          → fan-out in-app notification + email cho tất cả active locations
          → ghi total recall target count
  Response: { post_id, locations_notified, notification_channels }
  Auth: ADMIN, FRANCHISE_MANAGER (URGENT recall: ADMIN only)
```

### Nhóm 6: Community & Dashboard

```
GET    /admin/franchise/community/feed
  Query: page, limit, post_type, visibility
  Response: paginated posts với read status của caller
  Auth: ALUMNI_OWNER (visibility filter by tier), ADMIN

GET    /admin/franchise/dashboard?period=2026-Q1
  Response: {
    summary: { total_locations, active, at_risk, rescue, closed },
    revenue: { total_gross, total_royalty, overdue_royalty },
    health: { avg_score, high_risk_count, critical_count },
    onboarding: { in_progress, completed_this_period },
    top_performers: [{ location_id, shop_name, health_score }],
    at_risk_locations: [{ location_id, shop_name, risk_level, health_score }]
  }
  Auth: ADMIN, FRANCHISE_MANAGER, CEO (Letri)
```

---

## Hệ Quả

### Tích cực

1. **Visibility đầy đủ** — CEO thấy health của toàn chuỗi 50-200 quán trên 1 dashboard
2. **Royalty không thể gian lận** — tính từ confirmed ERP orders, alumni không có write access
3. **Early warning F&B mortality** — health score alert 2 kỳ liên tiếp → có 1-2 tháng để rescue, thay vì biết khi quán đóng cửa
4. **Brand consistency** — version control asset + compliance tracking → brand Wecha đồng nhất
5. **Recall trong 1 click** — thay vì Zalo group không audit trail
6. **Community referral** — alumni leader có platform → giảm CAC học viên mới

### Tiêu cực / Trade-off

1. **8 migration tables** (0124-0131) — cần coordinate chặt chẽ với Opus CEO ERP để tránh conflict số migration
2. **Royalty calc query phức tạp** — cần join với orders, items, discounts → phải index cẩn thận
3. **Health Score chạy batch** — cần schedule cron job hàng tháng; không real-time
4. **Alumni data trong ERP** — privacy concern khi scale → cần data retention policy rõ ràng
5. **Wave 5 scope lớn** — 16-20 tuần, không nên bắt đầu trước Wave 4 hoàn thành

### Rủi ro

| Rủi ro | Mức độ | Mitigation |
|--------|--------|------------|
| Alumni không dùng ERP → royalty calc không chính xác | Cao | ERP adoption là mandatory trong franchise agreement |
| Health score false positive → rescue quán không cần | Trung bình | Require manual confirm trước khi chuyển status RESCUE |
| Recall broadcast spam → alumni mất tin tưởng | Thấp | Limit URGENT recall: chỉ ADMIN; require approval cho WARNING |
| Brand asset version conflict | Trung bình | Semver rules: patch = hotfix, minor = additive, major = breaking (cần training) |

---

## Alternatives Đã Cân Nhắc

### Alt A: Dùng Salesforce CRM thay vì build in-house

**Bị loại vì:** Chi phí Salesforce cho 200 quán ~$3,000-5,000/tháng = 75-125 triệu/tháng. Không tích hợp với ERP Wecha. Không có health score custom. Data không trong hệ sinh thái → vi phạm "ERP là source of truth".

### Alt B: Google Sheets + Zapier automation

**Bị loại vì:** Không scale past 50 quán. Không audit trail. Royalty có thể bị edit thủ công. Không thể tính health score tự động từ ERP orders.

### Alt C: Mua franchise management SaaS (vd: Naranga, Franconnect)

**Bị loại vì:** Các SaaS này thiết kế cho franchise kiểu US (pizza, fastfood). Không có tích hợp với hệ sinh thái Wecha (ERP, supply chain, LMS). Royalty phải tích hợp thủ công. Không có health score AI.

### Alt D: Build module nhẹ hơn, chỉ 4 tính năng core

**Bị loại vì:** Letri đã confirm cần đủ 8 module để đảm bảo alumni success rate. F&B mortality 40% → thiếu health score = mất 40% LTV 888M/alumni.

---

## Tham Khảo

- `orchestrator-ceo/wiki/ecosystem/C5-ECOSYSTEM-VISION.md` — 5 giai đoạn alumni lifecycle, LTV model, F&B risks
- `docs/adr/0008-loyalty-point-system.md` — Pattern loyalty tracking có liên quan
- `docs/adr/0006-c15-nguyenlieuantoan-wordpress-2way-sync.md` — Pattern JWT service token + audit trail
- `docs/adr/0012-knowledge-brain-drive-migration.md` — Brand asset migration pattern
- Memory: `project_company_layer_architecture.md` — Multi-tenant hierarchy
- Memory: `project_pos_visibility_per_branch.md` — Branch/warehouse visibility rules
- Memory: `feedback_security_stability_ask_first.md` — Security review requirement

---

*Document owner: C5 CEO People & Ecosystem (lead) + C2 Commerce (royalty calc) + Opus CEO ERP*
*Created: 2026-05-04*
*Next review: Trước khi Wave 5 kickoff (dự kiến Q4 2026)*
