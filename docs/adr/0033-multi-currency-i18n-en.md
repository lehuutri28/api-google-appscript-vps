# ADR-0033: Multi-Currency Support + i18n EN

> Created: 2026-05-03
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ACK + Letri cấp Fixer.io API key + C9 UX confirm i18n component)
> Reviewers: Opus CEO ERP, C1 BE, C4 Finance, C9 FE/UX, Kế toán Nhi, Letri

---

## Bối cảnh

**Vua An Toàn** vận hành chủ yếu tại VN với đồng VND và giao diện tiếng Việt. Tuy nhiên theo C5 vision Wave 5+ (2027-2028), hệ thống cần sẵn sàng cho:

1. **Xuất khẩu Campuchia**: Đồng KHR (Khmer Riel), khách hàng đặt hàng bằng KHR.
2. **Xuất khẩu Lào**: Đồng LAK (Lao Kip), thị trường tiếp theo sau Campuchia.
3. **Mỹ — Việt kiều**: Đồng USD, khách mua trà Việt Nam từ US qua phache.com.vn / nguyenlieuantoan.vn.
4. **B2B Portal quốc tế**: 5 KH NMVAT hiện tại có thể được mở rộng cho đại lý quốc tế.

**Vấn đề hiện tại (2026-Q2):**

1. **Đơn tiền VND cứng**: Toàn bộ `orders`, `payments`, `invoices` chỉ lưu VND — không có cơ chế hiển thị hoặc hạch toán đa tiền tệ.
2. **UI tiếng Việt duy nhất**: Không có i18n layer — mọi string hard-code tiếng Việt trong component.
3. **VAT không phân vùng**: Thuế suất VN 8%/10% áp dụng đồng nhất — không có logic thuế theo quốc gia đối tác.
4. **Locale formatting thiếu**: Ngày/giờ, số, tiền tệ format VN — KH nước ngoài thấy format lạ.
5. **TT 99/2025 hạch toán**: Kế toán Nhi yêu cầu quy đổi USD/EUR → VND theo tỉ giá ngày đóng cửa (close_rate), không phải tỉ giá tức thời — chưa có lưu trữ close_rate daily.
6. **Translation quản lý thủ công**: Không có admin UI để thêm/sửa bản dịch — mọi cập nhật phải deploy code.

**Tại sao quyết định ngay (2026, dù Wave 5 là 2027):**

- **Schema phải thêm từ sớm**: `currency_code` + `exchange_rate_to_vnd` trong `orders`/`payments`/`invoices` phải có mặt trước khi có đơn hàng quốc tế đầu tiên — migration retroactive trên 14.756 KH rất rủi ro.
- **i18n Next.js phải cài sớm**: `next-intl` ảnh hưởng routing structure — thêm sau khi đã có 40+ page là breaking change lớn.
- **TT 99/2025 compliance**: Đã có hiệu lực — Kế toán Nhi đang chờ `exchange_rates_daily_close` để đối chiếu.
- **Backward compat 100%**: Migration thiết kế DEFAULT VND — không ảnh hưởng 14.756 KH hiện tại.

---

## Quyết định

**Xây dựng Multi-Currency + i18n EN module**, với:

1. **5 đồng tiền hỗ trợ**: VND (mặc định) + USD + KHR + LAK + EUR.
2. **2 ngôn ngữ Phase 1**: VI (mặc định, fallback) + EN. ZH dự phòng Phase 2.
3. **6 bảng schema mới** (migrations 0274-0279) quản lý: currencies + exchange rates + daily close + i18n translations + namespaces + country tax rules.
4. **4 ALTER TABLE existing**: `orders` + `payments` + `invoices` + `products` thêm cột đa tiền tệ.
5. **12 endpoint REST** dưới `/admin/currencies`, `/admin/exchange-rates`, `/admin/i18n`, `/admin/country-tax-rules`, `/api/exchange-rates`, `/api/locale`.
6. **NHNN Vietnam API** là nguồn chính thức — Fixer.io là fallback khi NHNN down.
7. **`next-intl`** là thư viện i18n — lưu trữ trong PostgreSQL để admin update không cần deploy.
8. **Gemini API auto-translate** vi → en + admin review bắt buộc trước publish.
9. **TT 99/2025 compliant**: Hạch toán báo cáo TC dùng `close_rate` ngày, KHÔNG mid-day rate.
10. **Backward compat**: ORDER CŨ tự động `currency_code='VND'`, `exchange_rate_to_vnd=1.0`.

---

## 5 Currency Support

| Code | Name               | Symbol | Decimal Places | Thị trường          |
|------|--------------------|--------|----------------|---------------------|
| VND  | Việt Nam Đồng      | ₫      | 0              | VN (default)        |
| USD  | US Dollar          | $      | 2              | Mỹ — Việt kiều      |
| KHR  | Cambodian Riel     | ៛      | 0              | Campuchia           |
| LAK  | Lao Kip            | ₭      | 0              | Lào                 |
| EUR  | Euro               | €      | 2              | EU (đối tác OEM)    |

**Rate source**: NHNN Vietnam (`ty-gia.vndirect.com.vn` hoặc API chính thức NHNN). Fallback: Fixer.io free tier (100 req/month — đủ cho 1 fetch/ngày).

---

## 2 Language Support (Phase 1)

| Code | Name       | Direction | Status     | Scope                                          |
|------|------------|-----------|------------|------------------------------------------------|
| vi   | Tiếng Việt | LTR       | Production | Toàn bộ app                                    |
| en   | English    | LTR       | Phase 1    | phache.com.vn + nguyenlieuantoan.vn + B2B Portal |

**ZH (Chinese Simplified)** dự phòng Phase 2 — cột `zh` đã có trong schema nhưng `active=false`.

---

## Schema Design (6 bảng mới)

### Migration sequence: 0274-0279

---

### 0274 — `currencies`

```sql
CREATE TABLE currencies (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      UUID NOT NULL REFERENCES tenants(id),
  code           VARCHAR(3) NOT NULL,          -- VND / USD / KHR / LAK / EUR
  name           VARCHAR(64) NOT NULL,          -- Việt Nam Đồng / US Dollar ...
  name_en        VARCHAR(64) NOT NULL,
  symbol         VARCHAR(8) NOT NULL,           -- ₫ / $ / ៛ / ₭ / €
  decimal_places SMALLINT NOT NULL DEFAULT 0,  -- VND=0, USD/EUR=2
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  is_default     BOOLEAN NOT NULL DEFAULT FALSE, -- chỉ 1 bản VND is_default=true/tenant
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, code),
  -- chỉ 1 default per tenant
  EXCLUDE USING btree (tenant_id WITH =) WHERE (is_default = TRUE)
);

CREATE INDEX idx_currencies_tenant_active ON currencies(tenant_id, is_active);
CREATE INDEX idx_currencies_code ON currencies(code);
```

**Seed data** (migration tự insert 5 dòng per tenant):

```sql
INSERT INTO currencies (tenant_id, code, name, name_en, symbol, decimal_places, is_active, is_default)
SELECT id, 'VND', 'Việt Nam Đồng', 'Vietnamese Dong', '₫', 0, true, true FROM tenants
UNION ALL
SELECT id, 'USD', 'Đô la Mỹ', 'US Dollar', '$', 2, true, false FROM tenants
UNION ALL
SELECT id, 'KHR', 'Riel Campuchia', 'Cambodian Riel', '៛', 0, false, false FROM tenants
UNION ALL
SELECT id, 'LAK', 'Kip Lào', 'Lao Kip', '₭', 0, false, false FROM tenants
UNION ALL
SELECT id, 'EUR', 'Euro', 'Euro', '€', 2, false, false FROM tenants;
```

---

### 0275 — `exchange_rates`

```sql
-- Lưu tỉ giá intraday khi fetch — dùng cho display real-time
CREATE TABLE exchange_rates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  rate_date       DATE NOT NULL,
  base_currency   VARCHAR(3) NOT NULL DEFAULT 'VND',   -- VN chuẩn lấy VND làm base
  target_currency VARCHAR(3) NOT NULL,                  -- USD / KHR / LAK / EUR
  rate            NUMERIC(20, 8) NOT NULL,              -- VND per 1 unit target (vd: 25300 VND/USD)
  source          VARCHAR(16) NOT NULL,                 -- NHNN / FIXER / MANUAL
  buy_rate        NUMERIC(20, 8),                       -- tỉ giá mua vào NHNN
  sell_rate       NUMERIC(20, 8),                       -- tỉ giá bán ra NHNN
  fetched_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, rate_date, base_currency, target_currency, source)
);

CREATE INDEX idx_exchange_rates_tenant_date ON exchange_rates(tenant_id, rate_date DESC);
CREATE INDEX idx_exchange_rates_pair ON exchange_rates(base_currency, target_currency, rate_date DESC);
CREATE INDEX idx_exchange_rates_source ON exchange_rates(source, rate_date DESC);
```

---

### 0276 — `exchange_rates_daily_close`

```sql
-- TT 99/2025: hạch toán PHẢI dùng close_rate của ngày giao dịch
-- Tách riêng để audit kế toán rõ ràng, KHÔNG lẫn với intraday
CREATE TABLE exchange_rates_daily_close (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  close_date      DATE NOT NULL,
  base_currency   VARCHAR(3) NOT NULL DEFAULT 'VND',
  target_currency VARCHAR(3) NOT NULL,
  close_rate      NUMERIC(20, 8) NOT NULL,   -- tỉ giá đóng cửa cuối ngày
  open_rate       NUMERIC(20, 8),            -- mở cửa (tham khảo)
  high_rate       NUMERIC(20, 8),
  low_rate        NUMERIC(20, 8),
  source          VARCHAR(16) NOT NULL,       -- NHNN / FIXER
  is_confirmed    BOOLEAN NOT NULL DEFAULT FALSE,  -- kế toán confirm trước hạch toán
  confirmed_by    UUID REFERENCES users(id),
  confirmed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, close_date, base_currency, target_currency)
);

CREATE INDEX idx_erdc_tenant_date ON exchange_rates_daily_close(tenant_id, close_date DESC);
CREATE INDEX idx_erdc_pair_date ON exchange_rates_daily_close(base_currency, target_currency, close_date DESC);
-- Index để kế toán lọc chưa confirmed
CREATE INDEX idx_erdc_unconfirmed ON exchange_rates_daily_close(tenant_id, is_confirmed)
  WHERE is_confirmed = FALSE;
```

**Note TT 99/2025**: Cron `0 17 * * 1-5` (17:00 ngày làm việc) fetch NHNN close rate → insert `exchange_rates_daily_close`. Kế toán Nhi confirm trên admin UI trước khi chạy batch hạch toán tháng.

---

### 0277 — `i18n_namespaces` + `i18n_translations`

```sql
-- Namespace phân vùng string: tránh key collision giữa các module
CREATE TABLE i18n_namespaces (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id),
  namespace   VARCHAR(64) NOT NULL,    -- common / checkout / admin / pos / lms / email
  description VARCHAR(256),
  owner_ceo   VARCHAR(8),             -- C1/C9/C4... CEO nào sở hữu namespace này
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, namespace)
);

CREATE INDEX idx_i18n_ns_tenant ON i18n_namespaces(tenant_id);

-- Bảng chính lưu translation key-value
CREATE TABLE i18n_translations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  namespace_id  UUID NOT NULL REFERENCES i18n_namespaces(id) ON DELETE CASCADE,
  key           VARCHAR(256) NOT NULL,   -- dot-notation: 'order.status.pending'
  vi            TEXT NOT NULL,           -- Vietnamese (required, fallback)
  en            TEXT,                    -- English (nullable — missing keys fall back to vi)
  zh            TEXT,                    -- Chinese Simplified (Phase 2)
  is_auto_translated BOOLEAN DEFAULT FALSE,  -- Gemini auto-translate (chờ review)
  reviewed_by   UUID REFERENCES users(id),
  reviewed_at   TIMESTAMPTZ,
  updated_by    UUID REFERENCES users(id),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, namespace_id, key)
);

CREATE INDEX idx_i18n_trans_tenant_ns ON i18n_translations(tenant_id, namespace_id);
CREATE INDEX idx_i18n_trans_key ON i18n_translations(key);
-- Index tìm key chưa dịch EN (missing translations report)
CREATE INDEX idx_i18n_trans_missing_en ON i18n_translations(tenant_id, namespace_id)
  WHERE en IS NULL;
-- Index tìm auto-translate chờ review
CREATE INDEX idx_i18n_trans_pending_review ON i18n_translations(tenant_id)
  WHERE is_auto_translated = TRUE AND reviewed_at IS NULL;
```

**Seed namespaces**:

```sql
INSERT INTO i18n_namespaces (tenant_id, namespace, description, owner_ceo) VALUES
  (tenant_id, 'common',    'Shared strings: buttons, labels, errors', 'C9'),
  (tenant_id, 'checkout',  'Checkout flow + cart + payment', 'C1'),
  (tenant_id, 'admin',     'Admin panel: tables, forms, reports', 'C9'),
  (tenant_id, 'pos',       'POS terminal UI', 'C9'),
  (tenant_id, 'lms',       'LMS course player + enrollment', 'C9'),
  (tenant_id, 'email',     'Email templates: order confirm, invoice, reminder', 'C1'),
  (tenant_id, 'b2b',       'B2B Portal: credit, orders, certificates', 'C1'),
  (tenant_id, 'finance',   'Finance: AR/AP, budgets, exchange rates', 'C4');
```

---

### 0278 — `country_tax_rules`

```sql
-- Thuế suất theo quốc gia — tách khỏi VN VAT system
CREATE TABLE country_tax_rules (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  country_code     VARCHAR(2) NOT NULL,    -- ISO 3166-1 alpha-2: VN / US / KH / LA / EU
  country_name     VARCHAR(64) NOT NULL,
  country_name_en  VARCHAR(64) NOT NULL,
  tax_type         VARCHAR(16) NOT NULL,   -- VAT / GST / SALES_TAX / NONE
  standard_rate    NUMERIC(5, 2) NOT NULL, -- 0.00-100.00 (%)
  reduced_rate     NUMERIC(5, 2),          -- tỉ lệ giảm (thực phẩm, y tế...)
  zero_rate_goods  TEXT[],                 -- array loại hàng hóa zero-rated
  applies_to       TEXT[] NOT NULL,        -- ['B2C', 'B2B'] or ['B2C']
  registration_threshold NUMERIC(15, 2),  -- ngưỡng doanh thu phải đăng ký thuế
  registration_currency VARCHAR(3),
  notes            TEXT,                   -- ghi chú pháp lý đặc biệt
  effective_from   DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_to     DATE,                   -- NULL = còn hiệu lực
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_by       UUID REFERENCES users(id),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, country_code, tax_type, effective_from)
);

CREATE INDEX idx_ctr_tenant_country ON country_tax_rules(tenant_id, country_code);
CREATE INDEX idx_ctr_active ON country_tax_rules(tenant_id, is_active) WHERE is_active = TRUE;
```

**Seed data (5 thị trường Wave 5)**:

```sql
INSERT INTO country_tax_rules (tenant_id, country_code, country_name, country_name_en, tax_type, standard_rate, applies_to, notes) VALUES
  (tid, 'VN', 'Việt Nam', 'Vietnam', 'VAT', 10.00, ARRAY['B2C','B2B'], 'Thuế GTGT VN. Nhóm A: 0%. Nhóm B: 5%. Nhóm C: 10%. TT 80/2021+TT 13/2023'),
  (tid, 'US', 'Hoa Kỳ', 'United States', 'SALES_TAX', 0.00, ARRAY['B2C'], 'Sales tax per state — collect khi vượt economic nexus. Default 0 đến khi đăng ký per-state. Tham vấn pháp lý Mỹ trước go-live'),
  (tid, 'KH', 'Campuchia', 'Cambodia', 'VAT', 10.00, ARRAY['B2C','B2B'], 'VAT Campuchia 10% áp dụng từ 2024. B2B export VN→KH: check C/O Form D ASEAN miễn thuế nhập khẩu'),
  (tid, 'LA', 'Lào', 'Laos', 'VAT', 10.00, ARRAY['B2C','B2B'], 'VAT Lào 10%. Hàng thực phẩm có thể 0% — cần xác nhận luật thuế Lào 2024'),
  (tid, 'EU', 'Liên minh châu Âu', 'European Union', 'VAT', 20.00, ARRAY['B2C','B2B'], 'EU VAT: standard ~20% (varies per member state). IOSS cho B2C <150 EUR. Tham vấn pháp lý EU trước go-live');
```

---

## Schema Changes — Existing Tables

### ALTER TABLE `orders`

```sql
-- Migration 0279 — ALTER existing tables
ALTER TABLE orders
  ADD COLUMN currency_code        VARCHAR(3)      NOT NULL DEFAULT 'VND',
  ADD COLUMN exchange_rate_to_vnd NUMERIC(15, 6)  NOT NULL DEFAULT 1.000000,
  ADD COLUMN amount_in_currency   NUMERIC(18, 2),  -- số tiền theo currency_code (display)
  ADD COLUMN tax_country_code     VARCHAR(2)       DEFAULT 'VN';

CREATE INDEX idx_orders_currency ON orders(currency_code) WHERE currency_code != 'VND';
```

### ALTER TABLE `payments`

```sql
ALTER TABLE payments
  ADD COLUMN currency_code        VARCHAR(3)      NOT NULL DEFAULT 'VND',
  ADD COLUMN exchange_rate_to_vnd NUMERIC(15, 6)  NOT NULL DEFAULT 1.000000,
  ADD COLUMN amount_in_currency   NUMERIC(18, 2);  -- số tiền KH thực trả theo currency của họ

CREATE INDEX idx_payments_currency ON payments(currency_code) WHERE currency_code != 'VND';
```

### ALTER TABLE `invoices`

```sql
ALTER TABLE invoices
  ADD COLUMN currency_code        VARCHAR(3)      NOT NULL DEFAULT 'VND',
  ADD COLUMN exchange_rate_to_vnd NUMERIC(15, 6)  NOT NULL DEFAULT 1.000000,
  ADD COLUMN amount_in_currency   NUMERIC(18, 2),
  ADD COLUMN tax_country_code     VARCHAR(2)       DEFAULT 'VN',
  ADD COLUMN vnd_amount_for_accounting NUMERIC(18, 0) GENERATED ALWAYS AS
    (ROUND(amount_in_currency * exchange_rate_to_vnd)) STORED;  -- kế toán TT 99/2025

CREATE INDEX idx_invoices_currency ON invoices(currency_code) WHERE currency_code != 'VND';
```

### ALTER TABLE `products`

```sql
ALTER TABLE products
  ADD COLUMN multi_currency_prices JSONB;
  -- Schema: {"USD": 12.50, "KHR": 51000, "LAK": 260000, "EUR": 11.50}
  -- NULL = tự động tính từ VND + exchange rate
  -- Admin override per product per currency

CREATE INDEX idx_products_multi_currency ON products USING GIN(multi_currency_prices)
  WHERE multi_currency_prices IS NOT NULL;
```

**Backward compatibility**: Tất cả DEFAULT values đảm bảo order/payment/invoice cũ không cần update. `currency_code='VND'` + `exchange_rate_to_vnd=1.0` → hạch toán VND không thay đổi.

---

## Endpoint REST (12 endpoints)

### Currencies

```
GET  /admin/currencies
     Response: list currencies active per tenant
     Auth: ADMIN | FINANCE_MANAGER

POST /admin/currencies/:code/toggle-active
     Body: { active: boolean }
     Auth: ADMIN
     Note: KHÔNG deactivate VND (guard ở service layer)
```

### Exchange Rates

```
POST /admin/exchange-rates/fetch?source=NHNN
     Trigger manual fetch từ NHNN API
     Body: { currencies: ['USD','EUR','KHR','LAK'], date: '2026-05-03' }
     Auth: ADMIN | FINANCE_MANAGER
     Response: { fetched: 4, errors: [] }

POST /admin/exchange-rates/cron-fetch-daily
     Internal cron trigger (08:00 + 17:00 weekdays)
     Secured by internal API key header X-Cron-Secret
     Auto-insert exchange_rates + exchange_rates_daily_close (17:00 only)

GET  /api/exchange-rates/current?from=USD&to=VND
     Public (no auth) — rate cho frontend display
     Cache: 15 phút Redis / in-memory
     Response: { from: 'USD', to: 'VND', rate: 25300, source: 'NHNN', as_of: '...' }

GET  /admin/exchange-rates/daily-close?date=2026-05-03&currency=USD
     Xem close_rate lịch sử — dùng khi kế toán Nhi cần đối chiếu
     Auth: ADMIN | FINANCE_MANAGER | ACCOUNTANT

POST /admin/exchange-rates/daily-close/:id/confirm
     Kế toán Nhi xác nhận close_rate trước hạch toán tháng
     Auth: ACCOUNTANT | FINANCE_MANAGER
```

### i18n Admin

```
GET  /admin/i18n/translations?namespace=checkout&language=en&page=1&limit=50
     Danh sách keys + giá trị vi/en per namespace
     Filter: ?missing=true (chỉ key chưa dịch)
     Auth: ADMIN | CONTENT_MANAGER

POST /admin/i18n/translations
     Tạo / update key dịch
     Body: { namespace: 'checkout', key: 'cart.empty', vi: 'Giỏ hàng trống', en: 'Your cart is empty' }
     Auth: ADMIN | CONTENT_MANAGER

GET  /admin/i18n/translations/missing-keys?language=en
     Report: danh sách key có vi nhưng thiếu en
     Response: { total_missing: 247, by_namespace: { checkout: 45, admin: 202 } }
     Auth: ADMIN

POST /admin/i18n/translations/import
     Upload JSON file (định dạng next-intl flat JSON)
     Multipart/form-data: file + namespace + language
     Auth: ADMIN

GET  /admin/i18n/translations/export?language=en&namespace=checkout
     Download JSON file (next-intl format)
     Auth: ADMIN | CONTENT_MANAGER

POST /admin/i18n/auto-translate
     Trigger Gemini API batch translate vi → en cho namespace
     Body: { namespace: 'checkout', overwrite_existing: false }
     Response: { queued: 45, estimated_minutes: 3 }
     Note: Set is_auto_translated=TRUE, reviewed_at=NULL — admin phải review trước publish
     Auth: ADMIN
```

### Public i18n (Next.js fetch)

```
GET  /api/locale/:lang/:namespace
     Public, không auth
     Cache: 5 phút CDN / 1 phút in-memory
     Response: flat JSON { "cart.empty": "Your cart is empty", ... }
     Used by next-intl dynamic loading từ PostgreSQL
```

### Country Tax Rules + Orders

```
GET  /admin/country-tax-rules
     List all tax rules per tenant, với filter ?country=VN&active=true
     Auth: ADMIN | FINANCE_MANAGER

POST /admin/orders/:id/convert-currency
     Admin manual override: gán currency_code + exchange_rate cho order cũ
     Body: { currency_code: 'USD', rate_date: '2026-05-03' }
     Guard: Chỉ cho phép order có status DRAFT | PENDING — KHÔNG sửa order đã PAID
     Auth: ADMIN
```

---

## i18n Strategy

### Library: `next-intl` (Next.js 14.2+)

```
Lý do chọn next-intl:
- Native Next.js App Router support (routing /en/... /vi/...)
- Server Component compatible (không re-hydrate)
- TypeScript-safe message keys
- Không cần SWR riêng — fetch message JSON 1 lần per page load
```

### Storage: PostgreSQL

```
Translation keys lưu trong i18n_translations table.
Next.js fetch qua GET /api/locale/:lang/:namespace tại build time (SSG) hoặc runtime (SSR).
Admin update key → Next.js ISR revalidate 60 giây — không cần deploy.
```

### Fallback chain:

```
1. Tìm translation EN trong DB
2. Nếu NULL → dùng bản VI
3. Nếu key không tồn tại → log warning + hiển thị key raw
```

### Auto-translate workflow:

```
1. Admin click "Auto Translate" namespace
2. Backend lấy tất cả key có vi nhưng thiếu en
3. Gọi Gemini API (đã có integration C3) batch translate
4. Lưu vào DB với is_auto_translated=TRUE, reviewed_at=NULL
5. Admin review trong UI: xanh lá = reviewed, vàng = auto pending
6. Click "Approve" → reviewed_by + reviewed_at gán → key publish lên /api/locale
7. Unapproved auto-translate keys KHÔNG xuất hiện trên production EN
```

---

## Multi-Currency Display Rules

### Customer-facing

```
1. Default hiển thị: VND (tất cả KH VN không bị ảnh hưởng)
2. KH chọn ngôn ngữ EN → gợi ý chuyển sang USD/EUR (không bắt buộc)
3. KH Campuchia → KHR option (active khi wave_5 launch)
4. Format tiền:
   - VND: "1.500.000 ₫"  (Intl.NumberFormat 'vi-VN' locale)
   - USD: "$25.50"         (Intl.NumberFormat 'en-US' locale)
   - KHR: "100.000 ៛"
   - LAK: "520.000 ₭"
   - EUR: "€11,50"         (Intl.NumberFormat 'de-DE' locale)
```

### Invoice dual-currency

```
Invoice xuất cho KH quốc tế hiển thị cả 2:
  Subtotal: $100.00 USD
  Exchange rate (ngày 2026-05-03): 1 USD = 25.300 VND (nguồn: NHNN)
  Subtotal (VND): 2.530.000 ₫
  VAT (10% VN): 253.000 ₫
  Total (VND): 2.783.000 ₫
```

### Admin báo cáo tài chính (TT 99/2025)

```
Toàn bộ báo cáo TC quy về VND theo close_rate ngày giao dịch.
KHÔNG dùng tỉ giá hiện tại để re-calculate order cũ.
Formula: vnd_amount = amount_in_currency × close_rate (ngày order)
Field generated: invoices.vnd_amount_for_accounting (STORED computed column)
```

---

## Lý do / Alternatives

### Tại sao NHNN + Fixer.io thay vì chỉ 1 nguồn?

- **NHNN**: Nguồn chính thức VN law → bắt buộc cho hạch toán TT 99/2025. Nhược: NHNN API không ổn định, không có SLA.
- **Fixer.io**: Ổn định, free tier 100 req/month = đủ 1 fetch/ngày 30 ngày. Nhược: không được VN tax authority công nhận là nguồn "chính thức".
- **Quyết định**: NHNN ưu tiên → Fixer.io fallback nếu NHNN timeout >10 giây. Source field trong DB ghi rõ để kế toán biết.

### Tại sao không dùng open-source i18next?

- `i18next` phổ biến hơn nhưng không native với Next.js App Router → cần wrapper phức tạp.
- `next-intl` designed for Next.js 13+ App Router, type-safe, ít boilerplate hơn.

### Tại sao lưu translation trong PostgreSQL thay vì JSON file?

- JSON file: phải deploy khi thêm/sửa translation → downtime risk.
- PostgreSQL + ISR: admin update trực tiếp trong UI, Next.js revalidate 60s → zero deploy.
- Trade-off: thêm 1 DB query per page load (cache 5 phút CDN → acceptable).

### Tại sao không dùng Crowdin/Lokalise?

- Cần integration phức tạp + SaaS cost.
- Đội dịch thuật nhỏ (<3 người) → admin UI in-house đủ dùng.
- Gemini auto-translate + human review = cost effective.

---

## Hệ quả

### Tích cực

- **TT 99/2025 compliance**: Kế toán Nhi có `exchange_rates_daily_close` để hạch toán đúng.
- **Wave 5 ready**: Schema sẵn sàng khi launch Campuchia/Lào/US — không phải migration crisis.
- **Admin tự cập nhật translation**: Không cần developer/deploy mỗi khi sửa 1 chữ.
- **Zero-break 14.756 KH VN**: DEFAULT VND đảm bảo không có gì thay đổi với KH hiện tại.

### Rủi ro + Mitigation

| Rủi ro | Mức độ | Mitigation |
|--------|--------|------------|
| NHNN API down → thiếu tỉ giá | MEDIUM | Fixer.io fallback; retry 3 lần; alert admin qua n8n |
| Gemini auto-translate sai nghĩa | HIGH | Auto-translate keys không publish khi chưa human review |
| Performance: DB query i18n mỗi page | MEDIUM | Cache Redis 5 phút + CDN Edge cache |
| Migration ALTER TABLE large tables | HIGH | CONCURRENTLY index; test staging trước; capped deploy window |
| Kế toán dùng sai tỉ giá | HIGH | `is_confirmed` gate — KHÔNG batch hạch toán khi chưa confirm close_rate |
| Fixer.io key leak | HIGH | Lưu trong .env; KHÔNG hiển thị trong log; rotate định kỳ |

---

## Tham khảo

- ADR-0022: Financial Planning + AR/AP Aging (TK 131/331 + bank rec)
- ADR-0023: B2B Portal NMVAT 5 KH lớn (đây là user đầu tiên cần i18n EN)
- Memory rule: `thu_phai_phan_loai_chiu_thue` — USD/EUR invoice vẫn phải gán `chiu_thue=TRUE/FALSE`
- Memory rule: `project_company_layer_architecture` — multi-tenant phải filter `tenant_id`
- TT 99/2025 — Thông tư hướng dẫn kế toán doanh nghiệp (có hiệu lực 2025)
- next-intl docs: https://next-intl-docs.vercel.app/
- NHNN tỉ giá: https://www.sbv.gov.vn/webcenter/portal/vi/menu/trangchu/tg
- Fixer.io API: https://fixer.io/documentation
- ISO 4217 currency codes: VND/USD/KHR/LAK/EUR
- ISO 3166-1 country codes: VN/US/KH/LA + EU pseudo-code
