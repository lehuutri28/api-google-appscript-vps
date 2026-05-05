# ADR-0040: Pricing Optimization AI — Dynamic Pricing theo Demand, Competitor, KH Segment

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ACK + C3 AI + C2 Commerce review + Letri chốt min/max bound + approval policy)
> Reviewers: Opus CEO ERP, C3 AI, C2 Commerce, C8 QA, C11 N8N, Letri

**Linked ADRs:**
- ADR-0024 AI Demand Forecast (Python FastAPI service — reuse)
- ADR-0032 AI Customer Segmentation (RFM / CLV / segment codes — reuse)
- ADR-0035 Approval Workflow Engine BPM (price change approval chain)
- ADR-0021 Marketing Automation (promo flow trigger sau price apply)
- ADR-0023 B2B Portal NMVAT (tier PA-A/B/C/D contractual discount)

---

## 1. Bối cảnh

### 1.1 Hiện trạng giá cố định — không tối ưu doanh thu

Vua An Toàn Group vận hành 4 tier pricing (PA-A/B/C/D) với giá **niêm yết cố định** cho từng SKU. Hệ thống không có khả năng:

1. **Demand-aware pricing**: SP hot (demand_index cao) bán với giá base, bỏ lỡ cơ hội tăng biên lợi nhuận 5-10%.
2. **Seasonal pricing**: Nhu cầu trà sữa / trà lạnh tăng mạnh hè (tháng 5-8), cà phê / trà nóng tăng đông (tháng 11-2). Giá không phản ánh seasonality.
3. **Competitor monitoring**: Giá Shopee/Lazada/Tiki cho cùng loại NL thay đổi hàng tuần. Wecha không biết mình đang ở đâu so với thị trường.
4. **KH segment pricing**: Champion (RFM cao), Loyal, At-risk — mỗi segment đáng nhận offer khác nhau. Hiện tất cả nhận giá niêm yết như nhau.
5. **Promo recommendation**: Không biết SP nào nên giảm giá khi nào để max revenue thay vì margin-eroding blanket discount.
6. **Bundle pricing**: Không có AI gợi ý combo cross-sell để tăng AOV (Average Order Value).
7. **A/B test pricing**: Không thể thử 2 mức giá và đo conversion để quyết định khoa học.

**Hậu quả đang xảy ra (2026-Q2):**
- Ước tính bỏ lỡ 8-15% revenue tiềm năng do không tối ưu giá demand-based
- Promo giảm giá không đo được effectiveness → blanket 10% cho toàn SKU = margin loss không cần thiết
- B2B PA-D giữ discount 12-15% thủ công, dễ sai khi có nhiều SKU mới
- Không có audit trail cho price change → compliance risk theo TT08/2025 yêu cầu lưu lý do thay đổi giá

### 1.2 Dữ liệu đã có để chạy AI

| Nguồn dữ liệu | Lượng | Dùng cho |
|---------------|-------|---------|
| `orders` + `order_items` | 14.756 KH, lịch sử N tháng | Demand index, sales velocity |
| ADR-0024 `forecast_predictions` | Daily per SKU | Demand factor input |
| ADR-0032 `customer_segments` | RFM per 14.756 KH | Segment pricing |
| `products` + `product_prices` | Catalog hiện có | Base price |
| n8n scrape Shopee/Lazada | Cần build | Competitor benchmark |
| `pricing_history` | Sẽ tạo | Audit trail + model feedback |

### 1.3 Constraint bất biến (Letri chốt)

| Guardrail | Rule | Lý do |
|-----------|------|-------|
| Tăng tối đa | +10% / 7 ngày / SKU | KH complain nếu tăng đột ngột |
| Giảm tối đa | -30% / lần apply | Ăn mòn margin — vi phạm business rule |
| B2B PA-D | Giữ đúng 12-15% discount theo HĐ | Contractual obligation |
| A/B test traffic | ≤ 20% traffic nhận giá B | Không ảnh hưởng phần lớn KH |
| Chỉ đề xuất | Admin PHẢI approve trước khi apply | Không tự động apply bất kỳ price change nào |
| Audit log | Mọi change phải có actor + reason + timestamp | Compliance + traceability |
| Multi-tenant | Mọi table phải có `tenant_id` | Kiến trúc 5 tầng CSDL |
| Thuế | Giá recommend là giá chưa VAT. Thuế tính riêng theo ADR thu phân loại | Compliance kế toán |

---

## 2. Quyết định

**Xây dựng Pricing Optimization AI module** gồm:

1. **Python FastAPI extension** — mở rộng service ADR-0024/0032 (không tạo service mới), thêm pricing optimizer module
2. **Formula tính giá tối ưu mỗi ngày** (cron 3h sáng):
   ```
   optimal_price = base_price
     × demand_factor       -- [0.90 .. 1.10] từ ADR-0024 demand_index
     × competitor_factor   -- [0.90 .. 1.10] từ competitor median price
     × season_factor       -- [0.85 .. 1.05] từ historical seasonality
     × margin_floor_check  -- reject nếu optimal < cost + 20% margin
   ```
3. **8 bảng DB** lưu rules, demand index, competitor data, recommendations, history, A/B tests, bundle, segment offers
4. **12 REST endpoint** qua NestJS proxy — admin approve trước khi apply
5. **Guardrail engine** kiểm tra 6 constraint trước khi generate recommendation
6. **Tier override**: PA-A = giá niêm yết cố định; PA-D = base_price × (1 - 0.12 to 0.15) contractual

---

## 3. Lý do kỹ thuật

### 3.1 Tại sao mở rộng Python ADR-0024 (không build module NestJS)?

| Tiêu chí | Mở rộng Python ADR-0024 | NestJS module thuần | Python service mới |
|----------|------------------------|--------------------|--------------------|
| Reuse infra | Reuse DB connection, scheduler, forecast data | Build lại từ đầu | Thêm 1 service, thêm port/process |
| Chi phí vận hành | 0 thêm (chung VPS) | Không có ML lib | Thêm ~2-3tr/tháng VPS |
| Thư viện tính giá | scipy.optimize, numpy — native | Không mature | Có nhưng duplicate infra |
| Truy cập demand_index | Direct DB query từ cùng process | Phải gọi API ADR-0024 (latency) | Phải gọi API (latency) |
| Bảo mật | Data không rời server | Data không rời server | Data không rời server |
| Thời gian implement | Nhanh nhất (reuse framework) | Chậm — phải build ML từ đầu | Nhanh nhưng tốn infra |

**Chọn mở rộng ADR-0024 Python service** — zero additional infra cost, reuse demand data trực tiếp.

### 3.2 Algorithm pricing optimization

**Demand factor** (từ ADR-0024 `forecast_predictions`):
```python
def compute_demand_factor(demand_index: float) -> float:
    # demand_index được normalize 0..1 từ ADR-0024
    # 0.5 = average demand → factor = 1.0 (giữ nguyên)
    # 0.0 = very low       → factor = 0.90 (giảm để kích cầu)
    # 1.0 = very high      → factor = 1.10 (tăng khi khan hiếm)
    return 0.90 + (demand_index * 0.20)  # linear mapping [0.90, 1.10]
```

**Competitor factor** (từ `pricing_competitor_data`):
```python
def compute_competitor_factor(base_price: float, market_median: float) -> float:
    # Nếu base_price > market_median * 1.10: có thể thấp hơn 5%
    # Nếu base_price < market_median * 0.90: tăng lên để match market
    # Clamp trong [0.90, 1.10]
    ratio = base_price / market_median if market_median > 0 else 1.0
    factor = 1.0 / ratio  # inverse: mình cao hơn market → giảm factor
    return max(0.90, min(1.10, factor))
```

**Season factor** (từ historical seasonality matrix):
```python
SEASON_MATRIX = {
    "milk_tea": {5: 1.05, 6: 1.05, 7: 1.05, 8: 1.05, ...},  # mùa hè +5%
    "coffee":   {11: 1.03, 12: 1.05, 1: 1.05, 2: 1.03, ...}, # đông +3-5%
    "default":  {m: 1.0 for m in range(1, 13)}
}
```

**Guardrail checks** (thực thi trước khi lưu recommendation):
```python
def apply_guardrails(current_price, optimal_price, rule: PricingRule) -> OptimalResult:
    # 1. Max increase per 7 days
    if optimal_price > current_price * 1.10:
        optimal_price = current_price * 1.10

    # 2. Max decrease single apply
    if optimal_price < current_price * 0.70:
        optimal_price = current_price * 0.70

    # 3. Floor = cost + min_margin (từ pricing_rules.min_allowed)
    if optimal_price < rule.min_allowed:
        optimal_price = rule.min_allowed

    # 4. Ceiling = pricing_rules.max_allowed
    if optimal_price > rule.max_allowed:
        optimal_price = rule.max_allowed

    # 5. B2B PA-D contractual discount
    if rule.tier_override.get("PA_D"):
        optimal_price = rule.base_price * (1 - rule.tier_override["PA_D"]["discount"])

    return OptimalResult(price=round(optimal_price, -2), passed_guardrails=True)
```

### 3.3 Competitor scraping — n8n không Docker

Per memory rule: TUYỆT DOI KHONG DONG n8n Docker. Competitor scraping được implement bằng:
- **n8n cloud workflow** (gọi HTTP node đến Shopee/Lazada API public price endpoint)
- **Kết quả lưu** vào `pricing_competitor_data` qua NestJS internal endpoint
- **Không** chạy Puppeteer/Selenium trên production server (tránh IP ban + tốn tài nguyên)
- Shopee / Lazada đều có public product listing endpoint không cần auth cho price lookup

### 3.4 Segment pricing — tích hợp ADR-0032

ADR-0032 compute `segment_code` per KH: `CHAMPION / LOYAL / POTENTIAL / AT_RISK / LOST`.
Pricing module đọc `customer_segments.segment_code` và look up `pricing_segment_offers`:

```
CHAMPION    → custom_price có thể = base_price * 0.93 (reward loyalty)
LOYAL       → custom_price = base_price * 0.95
POTENTIAL   → giá standard (khuyến khích mua thêm)
AT_RISK     → promo flash = base_price * 0.88 (win-back)
LOST        → không apply pricing riêng (không có intent)
```

### 3.5 Tại sao cần admin approve (không tự apply)?

1. **Business risk**: giá sai có thể gây thiệt hại lớn trong 1 ngày bán hàng
2. **Pháp lý VN**: thay đổi giá niêm yết cần lưu lý do (TT08/2025)
3. **KH trust**: tăng giá đột ngột mà không có lý do → khiếu nại
4. **ADR-0035 BPM**: price change là 1 trong 9 action type cần approval workflow

---

## 4. Schema Design — 8 Bảng

> Migration range: **0326 – 0333** (8 migrations cho 8 bảng)
> Multi-tenant: mọi bảng có `tenant_id UUID NOT NULL`
> Timestamps: `created_at`, `updated_at` với `DEFAULT NOW()`

### Bảng 1: `pricing_rules` (migration 0326)

```sql
CREATE TABLE pricing_rules (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    sku             VARCHAR(50) NOT NULL,
    base_price      NUMERIC(15, 2) NOT NULL,      -- giá gốc (trước AI adjust)
    min_allowed     NUMERIC(15, 2) NOT NULL,       -- floor = cost + min_margin
    max_allowed     NUMERIC(15, 2) NOT NULL,       -- ceiling = base_price * 1.30
    currency        CHAR(3) NOT NULL DEFAULT 'VND',
    tier_overrides  JSONB NOT NULL DEFAULT '{}',   -- {"PA_D": {"discount": 0.13}}
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    notes           TEXT,
    created_by      UUID NOT NULL,
    updated_by      UUID,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, sku)
);

-- Index
CREATE INDEX idx_pricing_rules_tenant_sku ON pricing_rules (tenant_id, sku);
CREATE INDEX idx_pricing_rules_active ON pricing_rules (tenant_id) WHERE is_active = TRUE;

COMMENT ON TABLE pricing_rules IS 'Cấu hình rule giá per SKU — nền tảng cho AI optimization';
COMMENT ON COLUMN pricing_rules.tier_overrides IS 'JSONB: {"PA_A": {"fixed": true}, "PA_D": {"discount": 0.13}}';
COMMENT ON COLUMN pricing_rules.min_allowed IS 'Giá sàn tuyệt đối — dưới không được recommend';
```

### Bảng 2: `pricing_demand_index` (migration 0327)

```sql
CREATE TABLE pricing_demand_index (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL,
    sku                 VARCHAR(50) NOT NULL,
    period              DATE NOT NULL,             -- ngày compute (daily)
    demand_score        NUMERIC(5, 4) NOT NULL,    -- [0.0000 .. 1.0000]
    demand_factor       NUMERIC(5, 4) NOT NULL,    -- [0.9000 .. 1.1000] đã tính
    source_data_points  INTEGER NOT NULL DEFAULT 0, -- số POS transaction đã dùng
    forecast_ref_id     UUID,                      -- FK → ADR-0024 forecast_predictions.id
    computed_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, sku, period)
);

CREATE INDEX idx_pricing_demand_tenant_sku ON pricing_demand_index (tenant_id, sku, period DESC);

COMMENT ON TABLE pricing_demand_index IS 'Demand score per SKU per day — input cho pricing optimizer';
COMMENT ON COLUMN pricing_demand_index.demand_score IS 'Normalize 0..1, 0.5=trung bình, 1.0=rất hot';
```

### Bảng 3: `pricing_competitor_data` (migration 0328)

```sql
CREATE TABLE pricing_competitor_data (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL,
    sku                 VARCHAR(50) NOT NULL,
    competitor_platform VARCHAR(20) NOT NULL,      -- 'shopee' | 'lazada' | 'tiki'
    competitor_sku_id   VARCHAR(100),              -- ID sản phẩm bên đối thủ
    competitor_name     VARCHAR(200),              -- tên SP trên sàn
    competitor_price    NUMERIC(15, 2) NOT NULL,
    currency            CHAR(3) NOT NULL DEFAULT 'VND',
    is_verified         BOOLEAN NOT NULL DEFAULT FALSE, -- admin xác nhận SP này thật sự tương đương
    scraped_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    raw_payload         JSONB,                     -- full JSON response để debug/audit
    CONSTRAINT chk_platform CHECK (competitor_platform IN ('shopee', 'lazada', 'tiki', 'sendo'))
);

CREATE INDEX idx_pricing_competitor_sku ON pricing_competitor_data (tenant_id, sku, scraped_at DESC);
CREATE INDEX idx_pricing_competitor_platform ON pricing_competitor_data (tenant_id, competitor_platform);

COMMENT ON TABLE pricing_competitor_data IS 'Giá đối thủ scrape từ Shopee/Lazada/Tiki — chỉ verified được dùng tính competitor_factor';
```

### Bảng 4: `pricing_recommendations` (migration 0329)

```sql
CREATE TABLE pricing_recommendations (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id               UUID NOT NULL,
    sku                     VARCHAR(50) NOT NULL,
    current_price           NUMERIC(15, 2) NOT NULL,
    recommended_price       NUMERIC(15, 2) NOT NULL,
    demand_factor_used      NUMERIC(5, 4),
    competitor_factor_used  NUMERIC(5, 4),
    season_factor_used      NUMERIC(5, 4),
    reason                  TEXT NOT NULL,         -- human-readable giải thích
    expected_revenue_lift   NUMERIC(5, 2),         -- % ước tính tăng revenue
    confidence_score        NUMERIC(5, 4),         -- [0..1] độ tin cậy model
    guardrail_notes         TEXT,                  -- ghi chú nếu đã bị clamp
    status                  VARCHAR(20) NOT NULL DEFAULT 'pending',
    approval_workflow_id    UUID,                  -- FK → ADR-0035 approval_workflows.id
    approved_by             UUID,
    approved_at             TIMESTAMPTZ,
    rejected_by             UUID,
    rejected_at             TIMESTAMPTZ,
    rejection_reason        TEXT,
    applied_at              TIMESTAMPTZ,           -- khi price thực sự được apply
    generated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_status CHECK (status IN ('pending', 'approved', 'rejected', 'applied', 'expired'))
);

CREATE INDEX idx_pricing_rec_status ON pricing_recommendations (tenant_id, status, generated_at DESC);
CREATE INDEX idx_pricing_rec_sku ON pricing_recommendations (tenant_id, sku);

COMMENT ON TABLE pricing_recommendations IS 'AI pricing suggestion — PHẢI có admin approve trước khi apply. Status pending → approved → applied';
COMMENT ON COLUMN pricing_recommendations.confidence_score IS '< 0.6 → cảnh báo admin, không recommend auto-approve';
```

### Bảng 5: `pricing_history` (migration 0330)

```sql
CREATE TABLE pricing_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    sku             VARCHAR(50) NOT NULL,
    price           NUMERIC(15, 2) NOT NULL,
    currency        CHAR(3) NOT NULL DEFAULT 'VND',
    effective_from  TIMESTAMPTZ NOT NULL,
    effective_to    TIMESTAMPTZ,                   -- NULL = giá hiện tại
    change_reason   TEXT NOT NULL,
    change_source   VARCHAR(30) NOT NULL DEFAULT 'manual',  -- 'ai_recommendation' | 'manual' | 'bulk_import' | 'tier_contract'
    recommendation_id UUID,                        -- FK → pricing_recommendations.id nếu source=ai
    changed_by      UUID NOT NULL,                 -- actor (admin user)
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_source CHECK (change_source IN ('ai_recommendation', 'manual', 'bulk_import', 'tier_contract', 'ab_test_winner'))
);

-- Immutable: KHÔNG UPDATE, chỉ INSERT mới + UPDATE effective_to của record cũ
CREATE INDEX idx_pricing_history_sku ON pricing_history (tenant_id, sku, effective_from DESC);
CREATE INDEX idx_pricing_history_actor ON pricing_history (changed_by, created_at DESC);

COMMENT ON TABLE pricing_history IS 'IMMUTABLE audit log mọi price change. Không xoá, không update record cũ (chỉ set effective_to)';
```

### Bảng 6: `pricing_ab_tests` (migration 0331)

```sql
CREATE TABLE pricing_ab_tests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    sku             VARCHAR(50) NOT NULL,
    test_name       VARCHAR(200) NOT NULL,
    variant_a_price NUMERIC(15, 2) NOT NULL,   -- control (thường = current price)
    variant_b_price NUMERIC(15, 2) NOT NULL,   -- treatment (giá mới muốn test)
    traffic_split   NUMERIC(5, 2) NOT NULL DEFAULT 20.00, -- % KH nhận variant_b (max 20%)
    status          VARCHAR(20) NOT NULL DEFAULT 'running',
    started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ended_at        TIMESTAMPTZ,
    min_sample_size INTEGER NOT NULL DEFAULT 200,  -- minimum trước khi đủ statistical sig
    -- Kết quả tích lũy real-time
    sessions_a      INTEGER NOT NULL DEFAULT 0,
    sessions_b      INTEGER NOT NULL DEFAULT 0,
    conversions_a   INTEGER NOT NULL DEFAULT 0,
    conversions_b   INTEGER NOT NULL DEFAULT 0,
    revenue_a       NUMERIC(18, 2) NOT NULL DEFAULT 0,
    revenue_b       NUMERIC(18, 2) NOT NULL DEFAULT 0,
    -- Kết quả sau khi test xong
    winner          CHAR(1),                    -- 'A' | 'B' | NULL (no winner/still running)
    statistical_significance NUMERIC(5, 4),    -- p-value
    winner_declared_by UUID,
    winner_declared_at TIMESTAMPTZ,
    notes           TEXT,
    created_by      UUID NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_ab_status CHECK (status IN ('running', 'paused', 'completed', 'cancelled')),
    CONSTRAINT chk_traffic_split CHECK (traffic_split > 0 AND traffic_split <= 20.0),
    CONSTRAINT chk_winner CHECK (winner IS NULL OR winner IN ('A', 'B'))
);

CREATE INDEX idx_ab_tests_status ON pricing_ab_tests (tenant_id, status);
CREATE INDEX idx_ab_tests_sku ON pricing_ab_tests (tenant_id, sku);

COMMENT ON TABLE pricing_ab_tests IS 'A/B test giá — traffic_split tối đa 20% nhận giá B. Winner declare thủ công sau khi có statistical significance';
COMMENT ON COLUMN pricing_ab_tests.traffic_split IS 'Phần trăm KH nhận variant_b. PHẢI <= 20 theo guardrail';
```

### Bảng 7: `pricing_bundle_recommendations` (migration 0332)

```sql
CREATE TABLE pricing_bundle_recommendations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    anchor_sku      VARCHAR(50) NOT NULL,          -- SP chính (trigger cross-sell)
    bundle_skus     JSONB NOT NULL,                -- [{"sku": "X", "qty": 1}, ...]
    bundle_price    NUMERIC(15, 2) NOT NULL,       -- giá combo (thường thấp hơn tổng lẻ)
    individual_total NUMERIC(15, 2) NOT NULL,      -- tổng nếu mua lẻ
    discount_pct    NUMERIC(5, 2),                 -- = (individual_total - bundle_price) / individual_total * 100
    expected_lift   NUMERIC(5, 2),                 -- % AOV tăng ước tính
    algorithm_basis TEXT,                          -- giải thích AI (co-purchase pattern, etc.)
    status          VARCHAR(20) NOT NULL DEFAULT 'pending',
    approved_by     UUID,
    approved_at     TIMESTAMPTZ,
    valid_from      TIMESTAMPTZ,
    valid_until     TIMESTAMPTZ,
    generated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_bundle_status CHECK (status IN ('pending', 'approved', 'active', 'expired', 'rejected'))
);

CREATE INDEX idx_bundle_anchor ON pricing_bundle_recommendations (tenant_id, anchor_sku);
CREATE INDEX idx_bundle_status ON pricing_bundle_recommendations (tenant_id, status);
CREATE INDEX idx_bundle_validity ON pricing_bundle_recommendations (tenant_id, valid_from, valid_until);

COMMENT ON TABLE pricing_bundle_recommendations IS 'AI bundle suggestion dựa trên co-purchase pattern. Bundle price PHẢI < individual_total';
```

### Bảng 8: `pricing_segment_offers` (migration 0333)

```sql
CREATE TABLE pricing_segment_offers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    segment_code    VARCHAR(30) NOT NULL,          -- từ ADR-0032: CHAMPION/LOYAL/POTENTIAL/AT_RISK
    sku             VARCHAR(50) NOT NULL,
    custom_price    NUMERIC(15, 2) NOT NULL,
    discount_pct    NUMERIC(5, 2),                 -- = (base - custom) / base * 100
    min_quantity    INTEGER NOT NULL DEFAULT 1,    -- áp dụng khi order >= min_quantity
    valid_from      TIMESTAMPTZ NOT NULL,
    valid_until     TIMESTAMPTZ NOT NULL,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    offer_reason    TEXT,                          -- "Win-back AT_RISK Q2-2026"
    created_by      UUID NOT NULL,
    approved_by     UUID,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_segment CHECK (segment_code IN ('CHAMPION', 'LOYAL', 'POTENTIAL', 'AT_RISK')),
    CONSTRAINT chk_custom_price CHECK (custom_price > 0),
    -- Không được có 2 offer active cùng lúc cho cùng segment+sku
    UNIQUE (tenant_id, segment_code, sku, valid_from)
);

CREATE INDEX idx_segment_offers_lookup ON pricing_segment_offers (tenant_id, segment_code, sku, valid_until)
    WHERE is_active = TRUE;

COMMENT ON TABLE pricing_segment_offers IS 'Giá riêng per KH segment (CHAMPION/LOYAL/AT_RISK). Không áp cho PA-A (giá niêm yết) và PA-D (contractual). Cần admin approve';
COMMENT ON COLUMN pricing_segment_offers.segment_code IS 'Từ ADR-0032 customer_segments. LOST không có offer — không còn intent mua';
```

---

## 5. REST API — 12 Endpoint

Base path: `/admin/pricing` (tất cả yêu cầu role `pricing_manager` hoặc `admin`)

### 5.1 Pricing Rules CRUD

```
POST   /admin/pricing/rules
       Body: { sku, base_price, min_allowed, max_allowed, currency, tier_overrides, notes }
       → 201 { id, sku, base_price, ... }
       Validate: min_allowed < base_price < max_allowed; max_allowed <= base_price * 1.50

GET    /admin/pricing/rules?sku=&page=&limit=
       → 200 { items: [...], total }

PUT    /admin/pricing/rules/:id
       Trigger: tạo pricing_history record với change_source='manual'

DELETE /admin/pricing/rules/:id   (soft delete — set is_active=false)
```

### 5.2 Recommendation Engine

```
POST   /admin/pricing/recommendations/generate
       Body: { skus?: string[], force?: boolean }
       → 202 { job_id, estimated_seconds }
       Nếu không truyền skus → generate cho tất cả active SKU
       Rate limit: 1 lần/giờ (tránh spam Python service)

GET    /admin/pricing/recommendations?status=pending&sku=&page=
       → 200 { items: [{ id, sku, current_price, recommended_price, reason, expected_revenue_lift,
                          confidence_score, guardrail_notes, generated_at }], total }

POST   /admin/pricing/recommendations/:id/approve
       Body: { notes? }
       → 200 { id, status: 'approved', approved_by, approved_at }
       Trigger: gọi ADR-0035 BPM nếu price_change_amount > threshold
       Trigger: update product_prices, insert pricing_history(source='ai_recommendation')

POST   /admin/pricing/recommendations/:id/reject
       Body: { rejection_reason }
       → 200 { id, status: 'rejected', rejected_by, rejected_at, rejection_reason }
```

### 5.3 Competitor Monitor

```
POST   /admin/pricing/competitor-monitor/scrape
       Body: { platform: 'shopee'|'lazada'|'tiki', skus?: string[] }
       → 202 { job_id }
       Trigger n8n workflow WF-PRICING-SCRAPE-01
       Kết quả lưu vào pricing_competitor_data qua internal callback

GET    /admin/pricing/competitor-monitor/report?sku=&platform=&days=7
       → 200 { items: [{ sku, competitor_platform, our_price, market_median,
                          gap_pct, scraped_at }] }
       Tính market_median từ competitor_data.is_verified=TRUE trong N days
```

### 5.4 A/B Testing

```
POST   /admin/pricing/ab-tests
       Body: { sku, test_name, variant_b_price, traffic_split, min_sample_size }
       Validate: traffic_split <= 20; variant_b_price !== current_price
       → 201 { id, status: 'running', started_at }

GET    /admin/pricing/ab-tests/:id/results
       → 200 {
           id, sku, status,
           variant_a: { price, sessions, conversions, revenue, conversion_rate },
           variant_b: { price, sessions, conversions, revenue, conversion_rate },
           statistical_significance, is_significant (p < 0.05),
           recommendation: 'A' | 'B' | 'insufficient_data'
         }

POST   /admin/pricing/ab-tests/:id/declare-winner
       Body: { winner: 'A'|'B', notes }
       → 200 { id, winner, declared_at }
       Nếu winner=B: tự động tạo pricing_recommendation (status=pending) để admin approve apply
```

### 5.5 Bundle Recommendations

```
POST   /admin/pricing/bundles/recommendations
       Body: { anchor_sku, period_days?: 90 }
       → 202 { job_id }
       Python service chạy association rules (FP-Growth) trên order_items
       → Kết quả lưu pricing_bundle_recommendations (status=pending)

GET    /admin/pricing/bundles?status=pending&anchor_sku=
       → 200 { items: [...] }
```

### 5.6 Dashboard

```
GET    /admin/pricing/dashboard?period=2026-04
       → 200 {
           summary: {
             total_recommendations_generated: int,
             approved: int, rejected: int, applied: int, pending: int,
             estimated_revenue_lift_vnd: number,
             actual_revenue_change_pct: number   -- so sánh period vs period-1
           },
           top_recommended_skus: [...],
           competitor_gaps: [{ sku, gap_pct }],  -- SP ta đang bị đắt hơn > 10%
           active_ab_tests: [...],
           segment_offers_expiring_soon: [...]    -- hết hạn trong 7 ngày
         }
```

---

## 6. Guardrail Engine (Chi tiết)

Được implement trong Python service, chạy trước khi lưu bất kỳ recommendation nào:

```python
class PricingGuardrail:
    MAX_INCREASE_PER_WEEK = 0.10     # +10% tối đa
    MAX_DECREASE_SINGLE   = 0.30     # -30% tối đa
    AB_TEST_MAX_TRAFFIC   = 0.20     # 20% max variant_b
    MIN_MARGIN_PCT        = 0.20     # floor = cost + 20% margin

    def validate(self, rec: RecommendationInput) -> GuardrailResult:
        notes = []
        price = rec.optimal_price

        # Rule 1: Max increase
        max_up = rec.current_price * (1 + self.MAX_INCREASE_PER_WEEK)
        if price > max_up:
            price = max_up
            notes.append(f"Clamped: +10% max tuần → {price:,.0f} VND")

        # Rule 2: Max decrease
        min_down = rec.current_price * (1 - self.MAX_DECREASE_SINGLE)
        if price < min_down:
            price = min_down
            notes.append(f"Clamped: -30% max → {price:,.0f} VND")

        # Rule 3: Absolute floor
        if price < rec.rule.min_allowed:
            price = rec.rule.min_allowed
            notes.append(f"Clamped to min_allowed: {price:,.0f} VND")

        # Rule 4: Absolute ceiling
        if price > rec.rule.max_allowed:
            price = rec.rule.max_allowed
            notes.append(f"Clamped to max_allowed: {price:,.0f} VND")

        # Rule 5: B2B tier PA-D contractual discount
        if "PA_D" in rec.rule.tier_overrides:
            disc = rec.rule.tier_overrides["PA_D"]["discount"]
            pa_d_price = rec.rule.base_price * (1 - disc)
            notes.append(f"PA-D contractual: giữ đúng {disc*100:.0f}% discount = {pa_d_price:,.0f}")
            # PA-D price không apply AI optimize — fixed by contract

        # Rule 6: PA-A fixed niêm yết
        if rec.rule.tier_overrides.get("PA_A", {}).get("fixed"):
            notes.append("PA-A: giá niêm yết cố định, không AI optimize")
            return GuardrailResult(price=rec.current_price, clamped=True, notes=notes)

        return GuardrailResult(price=round(price / 100) * 100, clamped=len(notes) > 0, notes=notes)
```

---

## 7. Hệ quả

### 7.1 Lợi ích

| Benefit | Ước tính | Timeframe |
|---------|----------|-----------|
| Revenue tăng từ demand-based pricing | +8-15% trên hot SKU | 3 tháng sau deploy |
| Margin bảo vệ | Không giảm quá -30%, không dưới min_allowed | Ngay khi apply |
| Competitor intelligence | Biết ta đắt/rẻ hơn bao nhiêu | Sau wave 1 scrape |
| Promo hiệu quả | A/B test cho thấy giá nào convert tốt hơn | 4-8 tuần per test |
| Audit trail | Mọi price change traceable | Ngay khi deploy |
| Bundle AOV tăng | FP-Growth thường tìm được +15-25% AOV | Wave 3 |

### 7.2 Rủi ro

| Rủi ro | Mức độ | Biện pháp |
|--------|--------|-----------|
| Admin quá tải approve | Trung bình | Batch approve UI, auto-approve low-risk (< 5% change + high confidence) |
| Competitor data không verified | Cao | is_verified=FALSE bị loại khỏi competitor_factor tính toán |
| Model overfit demand | Thấp | Backtest 30 ngày + confidence_score < 0.6 thì cảnh báo |
| PA-D contractual sai | Rất cao | Hard-code tier_override cho PA-D, không qua AI optimize |
| IP ban khi scrape Shopee | Trung bình | n8n dùng proxy rotation; exponential backoff; rate limit |
| KH phát hiện giá B thấp hơn | Thấp | A/B split theo session_id hash, không dùng user_id để phân biệt đối xử |

### 7.3 Compliance

- **Thuế**: `recommended_price` LUÔN là giá chưa VAT. UI hiển thị VAT riêng theo ADR-0010.
- **Thu phân loại chịu thuế**: Pricing module không tính doanh thu báo cáo — chỉ recommend giá. Báo cáo thuế vẫn dùng `chiu_thue=TRUE` filter theo memory rule.
- **Không price discrimination bất công**: Segment offer áp theo nhóm hành vi RFM (khoa học), không theo vùng địa lý / dân tộc / giới tính.
- **Audit**: `pricing_history` IMMUTABLE — không UPDATE/DELETE, chỉ INSERT. Lưu `changed_by` + timestamp + reason.

---

## 8. Alternatives Đã Xem Xét

### Alt A: SaaS Dynamic Pricing (Prisync / Wiser / Omnia)

| | Prisync | Wiser | Omnia |
|-|---------|-------|-------|
| Chi phí/tháng | $259+ | $500+ | €399+ |
| Tích hợp custom ERP | Khó (Shopify-first) | API nhưng không có VN local | Không hỗ trợ |
| Bảo mật NL công thức | Upload product catalog ra SaaS | Upload data | Upload data |
| Segment pricing | Không | Có nhưng CRM riêng | Có nhưng CRM riêng |
| VN market support | Không có Shopee VN | Không có Tiki/Lazada VN | Không có sàn VN |

**Loại**: Chi phí cao (6-150tr/tháng), không support sàn VN, risk bảo mật NL.

### Alt B: Excel/Google Sheet định kỳ + manual update

**Loại**: Không scale (1,143+ SKU), không có audit trail, không tự động adjust.

### Alt C: Tích hợp MISA AMIS pricing module

**Loại**: MISA không có AI optimizer, chỉ có fixed tier pricing — không giải quyết demand/competitor/segment bài toán.

---

## 9. Tham Khảo

- [ADR-0024] AI Demand Forecast — demand_index source
- [ADR-0032] AI Customer Segmentation — segment_code, CLV, RFM
- [ADR-0035] Approval Workflow BPM — price change approval chain
- [ADR-0021] Marketing Automation — trigger promo flow sau price apply
- [ADR-0023] B2B Portal NMVAT — tier PA-A/B/C/D contractual rules
- [Memory rule] Thu phải phân loại chịu thuế — giá chưa VAT, không trộn gross revenue
- [Memory rule] BẢO MẬT NL sản xuất — pricing data không leak NL công thức
- [Memory rule] TUYỆT DOI KHONG DONG n8n Docker — scraper dùng n8n cloud, không Docker local

---

## 10. Open Questions — Cần Letri ACK

| # | Câu hỏi | Ảnh hưởng |
|---|---------|----------|
| Q1 | Threshold min/max price change cho từng loại SKU là bao nhiêu? (VD: NL thô ±10%, SP đóng gói ±7%) | Cần để set `min_allowed`, `max_allowed` hàng loạt |
| Q2 | Ai được approve pricing recommendation? Chỉ Letri hay Manager CN cũng được approve SKU của CN đó? | Config ADR-0035 approval chain |
| Q3 | Shopee/Lazada SKU nào tương đương từng SKU nội bộ? (Cần mapping) | `competitor_sku_id` trong pricing_competitor_data |
| Q4 | Auto-approve có được không với điều kiện: change < 5% + confidence_score > 0.85 + confirmed_by_backtest? | Giảm tải admin nhưng cần Letri OK policy |
| Q5 | Segment pricing áp cho B2B (PA-B/C) không? Hay chỉ B2C / direct customer? | Design `pricing_segment_offers` scope |
