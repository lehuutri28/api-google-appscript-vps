# ADR-0018: Procurement + Vendor Management Module

> Created: 2026-05-03
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ C14 QA review + Letri ACK + kế toán Nhi verify 3-way match logic)
> Reviewers: Opus CEO ERP, C14 QA, C10 Manufacturing, C4 Finance, Letri

---

## Bối cảnh

**Vua An Toàn (NMVAT)** là chi nhánh sản xuất duy nhất trong hệ thống Wecha ERP. NMVAT mua nguyên liệu từ nhiều nhà cung cấp (NCC):

- **Nguyên liệu trà**: bột trà xanh, bột matcha, trà khô, chiết xuất
- **Phụ gia thực phẩm**: đường, sữa bột, creamer, bột pha nền
- **Bao bì**: túi zip, hộp giấy, nhãn dán, seal hàn nhiệt
- **Máy móc thiết bị**: máy lắc, máy pha, thiết bị đóng gói
- **Dịch vụ**: vận chuyển, kiểm nghiệm, thuê kho

**Vấn đề hiện tại:**

1. ERP có entity `inventory/suppliers` cơ bản (chỉ master data, không có workflow) và `inventory/purchase-orders` đơn giản (không có approve flow, không có GR, không có invoice match)
2. Không có quy trình RFQ — báo giá NCC qua Zalo/email rời rạc, không lưu lịch sử
3. Không có 3-way matching — kế toán Nhi phải đối chiếu thủ công PO/GR/Invoice tốn 2-3 ngày/tháng
4. Không đánh giá NCC định kỳ — không biết NCC nào giao đúng hẹn, chất lượng NCC không được theo dõi
5. Không quản lý HĐ dài hạn — giá thỏa thuận không lưu được, phải nhớ hoặc hỏi lại
6. **Rủi ro bảo mật**: công thức NL sản xuất (tỷ lệ phối trộn, NCC cung cấp NL đặc biệt) KHÔNG được lộ ra POS, staff không có quyền

**Tại sao phải xây dựng ngay:**

- NMVAT đang scale từ 5 NCC lên ~20 NCC trong năm 2026 (mở rộng danh mục SP)
- Kế toán Nhi chốt yêu cầu: cần 3-way match tự động trước Q3/2026 để chuẩn bị kiểm toán
- C10 Manufacturing cần PO feed để tự động trigger MRP (ADR-0016 Manufacturing đã thiết kế FK sang `purchase_orders`)
- ADR-0017 ATVSTP yêu cầu truy vết "mua NL từ NCC nào" khi có sự cố kiểm nghiệm

---

## Quyết định

**Xây dựng module Procurement + Vendor Management hoàn chỉnh**, tích hợp native trong ERP, gồm:

1. **11 bảng schema** (extend `purchase_orders` hiện có, thêm 10 bảng mới) cho toàn bộ vòng đời mua hàng
2. **15 endpoint REST** dành riêng role `PROCUREMENT_MANAGER`, `ADMIN`, `NMVAT_MANAGER`
3. **RFQ workflow** (xin báo giá → NCC submit → so sánh → chọn NCC thắng → tạo PO tự động)
4. **3-way matching engine** tự động (PO + GR + Invoice) với tolerance rõ ràng
5. **Vendor Scorecard** tính điểm tự động theo kỳ (Q1/Q2/Q3/Q4 hoặc monthly)
6. **Spend Analysis** aggregate theo NCC + category + period, dùng PostgreSQL window function
7. **Bảo mật**: vendor pricing + NL detail chỉ role PROCUREMENT/ADMIN/NMVAT_MANAGER, KHÔNG leak POS

---

## Lý do

### Tại sao xây trong ERP thay vì dùng SaaS procurement (Mekong ERP, Fast ERP)?

| Tiêu chí | Build native ERP | SaaS procurement |
|---|---|---|
| Tích hợp với manufacturing MRP | Native FK — 0 latency | Webhook sync, có lag |
| Tích hợp với inventory GR | Same schema — atomic transaction | API call, partial fail risk |
| 3-way match với kế toán Nhi | Same DB — join trực tiếp | Export/import thủ công |
| Bảo mật NL bí mật NMVAT | RLS tại DB level | Phụ thuộc SaaS security |
| Chi phí dài hạn | 0 SaaS fee | ~5-20 triệu/năm license |
| Tùy chỉnh theo nghiệp vụ F&B | Tự do | Bị giới hạn template |

**Kết luận**: với scale 20 NCC và yêu cầu tích hợp chặt với manufacturing, build native là tối ưu.

### Tại sao extend `purchase_orders` thay vì tạo bảng mới hoàn toàn?

Entity `purchase_orders` hiện có đã có `tenant_id`, `vendor_id`, `status`, `items` — là foundation đúng. Extend thêm `approved_by`, `sent_to_vendor_at`, `rfq_id` thay vì duplicate toàn bộ cấu trúc. Tránh 2 nguồn truth cho PO.

### Tại sao 3-way matching tự động, không manual?

Manual matching là nguồn gốc sai sót kế toán (nhầm số lượng, nhầm đơn giá). Tự động với tolerance rõ ràng (qty ±0%, price ±2%, total ±5%) tạo audit trail rõ ràng. Admin override vẫn được nhưng phải ghi lý do vào audit log — không bypass hoàn toàn.

### Tại sao Vendor Scorecard tự động?

Tính điểm thủ công cuối năm tốn 2-3 ngày. Auto-compute từ dữ liệu GR (on-time delivery), inspection results (quality), RFQ responses (pricing competitiveness) cho phép review hàng quý mà không tốn effort.

---

## Chi tiết thiết kế

### Schema 11 bảng

#### 1. `vendors` (Master NCC — extend `inventory/suppliers`)

```sql
CREATE TABLE vendors (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  
  -- Identity
  code            VARCHAR(20) NOT NULL,            -- VAT-001, VAT-002...
  name            VARCHAR(200) NOT NULL,
  short_name      VARCHAR(50),
  tax_code        VARCHAR(20),                     -- MST 10/13 số
  
  -- Contact
  address         TEXT,
  city            VARCHAR(100),
  phone           VARCHAR(20),
  email           VARCHAR(200),
  contact_person  VARCHAR(100),
  contact_phone   VARCHAR(20),
  
  -- Classification
  category_id     UUID REFERENCES vendor_categories(id),
  tier            VARCHAR(20) NOT NULL DEFAULT 'STANDARD',
                  -- STRATEGIC (top 5, key NL) | PREFERRED (approved) | STANDARD | PROBATION | BLACKLIST
  
  -- Financial terms
  payment_terms   INTEGER NOT NULL DEFAULT 30,     -- số ngày NET (NET30, NET60...)
  payment_method  VARCHAR(50),                     -- BANK_TRANSFER | CASH | CHECK
  bank_account    VARCHAR(50),                     -- KHÔNG lưu secret, chỉ số TK
  bank_name       VARCHAR(100),
  credit_limit    BIGINT,                          -- VNĐ, NULL = không giới hạn
  
  -- Status
  status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
                  -- ACTIVE | INACTIVE | SUSPENDED | BLACKLISTED
  approved_at     TIMESTAMPTZ,
  approved_by     UUID REFERENCES users(id),
  blacklisted_at  TIMESTAMPTZ,
  blacklist_reason TEXT,
  
  -- Audit
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,
  created_by      UUID REFERENCES users(id),
  updated_by      UUID REFERENCES users(id),
  
  UNIQUE (tenant_id, code),
  UNIQUE (tenant_id, tax_code)
);

CREATE INDEX vendors_tenant_status_idx ON vendors(tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX vendors_tenant_tier_idx ON vendors(tenant_id, tier) WHERE deleted_at IS NULL;
```

#### 2. `vendor_categories` (Phân loại NCC)

```sql
CREATE TABLE vendor_categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id),
  code        VARCHAR(30) NOT NULL,        -- NL_TRA | DUONG_SUA | BAO_BI | MAY_MOC | DICH_VU
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE (tenant_id, code)
);
```

#### 3. `vendor_scorecards` (Điểm đánh giá NCC theo kỳ)

```sql
CREATE TABLE vendor_scorecards (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id                 UUID NOT NULL REFERENCES tenants(id),
  vendor_id                 UUID NOT NULL REFERENCES vendors(id),
  
  -- Kỳ đánh giá
  period_type               VARCHAR(10) NOT NULL,   -- MONTHLY | QUARTERLY | ANNUAL
  period_year               INTEGER NOT NULL,        -- 2026
  period_quarter            INTEGER,                 -- 1-4 (NULL nếu MONTHLY)
  period_month              INTEGER,                 -- 1-12 (NULL nếu QUARTERLY/ANNUAL)
  
  -- Chỉ tiêu tính điểm (0-100 mỗi chỉ tiêu)
  on_time_delivery_score    NUMERIC(5,2),
  quality_score             NUMERIC(5,2),            -- từ goods_receipts.quality_check_passed
  pricing_score             NUMERIC(5,2),            -- so với market / RFQ competitor
  communication_score       NUMERIC(5,2),            -- thủ công nhập (chờ Phase 2 auto)
  
  -- Tổng hợp
  total_score               NUMERIC(5,2),            -- weighted avg
  grade                     VARCHAR(5),              -- A(90+) | B(75+) | C(60+) | D(<60) | F(<40)
  
  -- Dữ liệu nguồn để audit
  total_orders              INTEGER,
  on_time_orders            INTEGER,
  total_items_received      INTEGER,
  quality_passed_items      INTEGER,
  
  -- Metadata
  computed_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  computed_by               VARCHAR(50) NOT NULL DEFAULT 'SYSTEM',  -- SYSTEM | MANUAL
  notes                     TEXT,
  
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE (tenant_id, vendor_id, period_type, period_year, period_quarter, period_month)
);

CREATE INDEX vendor_scorecards_vendor_period_idx 
  ON vendor_scorecards(tenant_id, vendor_id, period_year, period_quarter);
```

#### 4. `rfqs` (RFQ Header)

```sql
CREATE TABLE rfqs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  
  rfq_no          VARCHAR(30) NOT NULL,    -- RFQ-2026-0001
  title           VARCHAR(200),
  
  -- Requester
  requested_by    UUID NOT NULL REFERENCES users(id),
  department      VARCHAR(100),
  
  -- Deadline
  quote_deadline  TIMESTAMPTZ NOT NULL,    -- NCC phải reply trước khi nào
  delivery_needed TIMESTAMPTZ,             -- cần hàng trước khi nào (optional)
  
  -- Status flow
  status          VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
                  -- DRAFT | SENT | RECEIVING_RESPONSES | EVALUATING | AWARDED | CANCELLED
  
  -- Award
  awarded_at      TIMESTAMPTZ,
  awarded_by      UUID REFERENCES users(id),
  award_notes     TEXT,
  
  -- Auto-create PO sau khi award
  auto_po_created  BOOLEAN NOT NULL DEFAULT false,
  resulting_po_id  UUID,                   -- FK set sau khi PO được tạo
  
  notes           TEXT,
  
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ,
  created_by      UUID REFERENCES users(id),
  
  UNIQUE (tenant_id, rfq_no)
);

CREATE INDEX rfqs_tenant_status_idx ON rfqs(tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX rfqs_tenant_deadline_idx ON rfqs(tenant_id, quote_deadline) WHERE deleted_at IS NULL;
```

#### 5. `rfq_items` (Danh sách SP cần báo giá)

```sql
CREATE TABLE rfq_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id          UUID NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  
  product_id      UUID REFERENCES products(id),    -- NULL nếu SP chưa có trong catalog
  product_name    VARCHAR(200) NOT NULL,            -- denormalize để lưu tên tại thời điểm RFQ
  product_code    VARCHAR(50),
  unit            VARCHAR(20) NOT NULL,             -- kg, lít, thùng, chiếc...
  
  quantity        NUMERIC(15,3) NOT NULL,
  target_price    BIGINT,                           -- VNĐ/unit, NULL = không tiết lộ mức giá mục tiêu
  
  specification   TEXT,                             -- yêu cầu kỹ thuật chi tiết
  
  sort_order      INTEGER NOT NULL DEFAULT 0,
  
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX rfq_items_rfq_idx ON rfq_items(rfq_id);
CREATE INDEX rfq_items_tenant_idx ON rfq_items(tenant_id);
```

#### 6. `rfq_responses` (NCC trả lời báo giá)

```sql
CREATE TABLE rfq_responses (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id          UUID NOT NULL REFERENCES rfqs(id),
  rfq_item_id     UUID NOT NULL REFERENCES rfq_items(id),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  vendor_id       UUID NOT NULL REFERENCES vendors(id),
  
  -- Báo giá
  quoted_price    BIGINT NOT NULL,          -- VNĐ/unit
  currency        VARCHAR(5) NOT NULL DEFAULT 'VND',
  min_order_qty   NUMERIC(15,3),
  lead_time_days  INTEGER,                  -- số ngày giao hàng
  valid_until     TIMESTAMPTZ,              -- giá có giá trị đến khi nào
  
  -- Terms
  payment_terms   INTEGER,                  -- NET ngày (override NCC default)
  delivery_terms  VARCHAR(100),             -- EXW, FOB, CIF...
  warranty_terms  TEXT,
  notes           TEXT,
  
  -- Trạng thái
  status          VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED',
                  -- SUBMITTED | UNDER_REVIEW | SHORTLISTED | AWARDED | REJECTED
  
  -- Nếu trúng thầu
  awarded_at      TIMESTAMPTZ,
  rejection_reason VARCHAR(500),
  
  -- Attachment (báo giá PDF từ NCC)
  attachment_url  TEXT,
  
  submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE (rfq_item_id, vendor_id)         -- 1 NCC chỉ quote 1 lần mỗi item
);

CREATE INDEX rfq_responses_rfq_vendor_idx ON rfq_responses(rfq_id, vendor_id);
CREATE INDEX rfq_responses_tenant_status_idx ON rfq_responses(tenant_id, status);
```

#### 7. `purchase_orders` (EXTEND bảng hiện có)

```sql
-- EXTEND bảng hiện có (không tạo mới)
-- Thêm columns:
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS rfq_id UUID REFERENCES rfqs(id);
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES users(id);
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS sent_to_vendor_at TIMESTAMPTZ;
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS expected_delivery_date DATE;
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS payment_terms INTEGER;  -- NET days
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE purchase_orders ADD COLUMN IF NOT EXISTS cancel_reason VARCHAR(500);

-- Status flow hiện tại nếu có, standardize:
-- DRAFT | PENDING_APPROVAL | APPROVED | SENT | PARTIALLY_RECEIVED | RECEIVED | INVOICED | PAID | CANCELLED

CREATE INDEX CONCURRENTLY IF NOT EXISTS purchase_orders_rfq_idx 
  ON purchase_orders(rfq_id) WHERE rfq_id IS NOT NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS purchase_orders_tenant_status_idx 
  ON purchase_orders(tenant_id, status) WHERE deleted_at IS NULL;
```

#### 8. `goods_receipts` (Phiếu Nhập Kho)

```sql
CREATE TABLE goods_receipts (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  
  gr_no                 VARCHAR(30) NOT NULL,     -- GR-2026-0001
  po_id                 UUID NOT NULL REFERENCES purchase_orders(id),
  vendor_id             UUID NOT NULL REFERENCES vendors(id),
  
  -- Nhận hàng
  received_by           UUID NOT NULL REFERENCES users(id),
  received_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  warehouse_id          UUID REFERENCES warehouses(id),
  
  -- Vận đơn NCC
  vendor_delivery_note  VARCHAR(100),              -- số phiếu giao hàng từ NCC
  vehicle_number        VARCHAR(50),
  
  -- Quality check tổng thể
  quality_check_passed  BOOLEAN,                   -- NULL = chưa check, TRUE/FALSE = kết quả
  quality_check_notes   TEXT,
  quality_checked_by    UUID REFERENCES users(id),
  quality_checked_at    TIMESTAMPTZ,
  
  -- Status
  status                VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
                        -- DRAFT | CONFIRMED | QC_PASSED | QC_FAILED | POSTED_TO_INVENTORY
  
  notes                 TEXT,
  attachment_url        TEXT,                      -- ảnh hàng nhận, phiếu giao hàng scan
  
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMPTZ,
  created_by            UUID REFERENCES users(id),
  
  UNIQUE (tenant_id, gr_no)
);

CREATE TABLE goods_receipt_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gr_id               UUID NOT NULL REFERENCES goods_receipts(id) ON DELETE CASCADE,
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  
  po_item_id          UUID REFERENCES purchase_order_items(id),
  product_id          UUID REFERENCES products(id),
  product_name        VARCHAR(200) NOT NULL,      -- denormalize
  
  ordered_qty         NUMERIC(15,3),              -- từ PO item
  received_qty        NUMERIC(15,3) NOT NULL,     -- số thực nhận
  unit                VARCHAR(20) NOT NULL,
  
  -- QC per item
  quality_passed      BOOLEAN,
  reject_reason       VARCHAR(500),
  
  batch_number        VARCHAR(100),               -- số lô NCC
  expiry_date         DATE,
  
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX goods_receipts_tenant_status_idx ON goods_receipts(tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX goods_receipts_po_idx ON goods_receipts(po_id);
CREATE INDEX goods_receipt_items_gr_idx ON goods_receipt_items(gr_id);
```

#### 9. `vendor_invoices` (Invoice từ NCC)

```sql
CREATE TABLE vendor_invoices (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  
  invoice_no          VARCHAR(50) NOT NULL,         -- số hoá đơn NCC
  po_id               UUID NOT NULL REFERENCES purchase_orders(id),
  vendor_id           UUID NOT NULL REFERENCES vendors(id),
  
  -- Invoice details
  invoice_date        DATE NOT NULL,
  due_date            DATE NOT NULL,               -- ngày đến hạn thanh toán
  
  subtotal            BIGINT NOT NULL,             -- VNĐ, trước thuế
  tax_amount          BIGINT NOT NULL DEFAULT 0,
  total_amount        BIGINT NOT NULL,             -- = subtotal + tax
  currency            VARCHAR(5) NOT NULL DEFAULT 'VND',
  
  -- 3-way match
  matched_gr_id       UUID REFERENCES goods_receipts(id),
  three_way_status    VARCHAR(20) NOT NULL DEFAULT 'PENDING',
                      -- PENDING | MATCHED | DISPUTED | OVERRIDE_APPROVED
  three_way_checked_at TIMESTAMPTZ,
  three_way_checked_by UUID REFERENCES users(id),
  dispute_reason      TEXT,
  override_reason     TEXT,                         -- NẾU admin override, PHẢI điền lý do
  override_by         UUID REFERENCES users(id),
  override_at         TIMESTAMPTZ,
  
  -- Payment
  status              VARCHAR(20) NOT NULL DEFAULT 'RECEIVED',
                      -- RECEIVED | MATCHED | APPROVED_FOR_PAYMENT | PAID | DISPUTED | CANCELLED
  paid_amount         BIGINT,
  paid_at             TIMESTAMPTZ,
  paid_by             UUID REFERENCES users(id),
  payment_reference   VARCHAR(100),
  
  attachment_url      TEXT,                         -- scan hoá đơn
  notes               TEXT,
  
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at          TIMESTAMPTZ,
  created_by          UUID REFERENCES users(id),
  
  UNIQUE (tenant_id, vendor_id, invoice_no)
);

CREATE INDEX vendor_invoices_tenant_status_idx ON vendor_invoices(tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX vendor_invoices_po_idx ON vendor_invoices(po_id);
CREATE INDEX vendor_invoices_due_date_idx ON vendor_invoices(tenant_id, due_date) WHERE status NOT IN ('PAID', 'CANCELLED');
```

#### 10. `vendor_contracts` (HĐ dài hạn với NCC)

```sql
CREATE TABLE vendor_contracts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  vendor_id           UUID NOT NULL REFERENCES vendors(id),
  
  contract_no         VARCHAR(50) NOT NULL,
  title               VARCHAR(200),
  
  start_date          DATE NOT NULL,
  end_date            DATE NOT NULL,
  
  -- Điều khoản
  payment_terms       INTEGER,                  -- NET days override
  pricing_notes       TEXT,                     -- ghi chú giá đặc biệt (KHÔNG lưu giá raw nếu bí mật)
  volume_commitment   BIGINT,                   -- cam kết mua tối thiểu VNĐ/năm (NULL = không cam kết)
  
  -- Status
  status              VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
                      -- DRAFT | ACTIVE | EXPIRING_SOON (30 ngày) | EXPIRED | TERMINATED
  
  -- Documents
  contract_pdf_url    TEXT,                     -- Cloudflare R2 URL
  signed_by_vendor    VARCHAR(100),
  signed_at_vendor    DATE,
  signed_by_us        UUID REFERENCES users(id),
  signed_at_us        DATE,
  
  -- Alerts
  renewal_reminder_sent_at  TIMESTAMPTZ,        -- khi gần expire
  
  notes               TEXT,
  
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at          TIMESTAMPTZ,
  created_by          UUID REFERENCES users(id),
  
  UNIQUE (tenant_id, contract_no)
);

CREATE INDEX vendor_contracts_tenant_status_idx ON vendor_contracts(tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX vendor_contracts_end_date_idx ON vendor_contracts(tenant_id, end_date) WHERE status = 'ACTIVE';
```

#### 11. `procurement_audit_logs` (Audit Log bất biến)

```sql
CREATE TABLE procurement_audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id),
  
  entity_type VARCHAR(50) NOT NULL,     -- VENDOR | RFQ | PO | GR | INVOICE | CONTRACT | SCORECARD
  entity_id   UUID NOT NULL,
  action      VARCHAR(50) NOT NULL,     -- CREATE | UPDATE | DELETE | APPROVE | REJECT | AWARD | MATCH | DISPUTE | OVERRIDE
  
  actor_id    UUID REFERENCES users(id),
  actor_role  VARCHAR(50),
  
  before_data JSONB,                    -- state trước khi thay đổi
  after_data  JSONB,                    -- state sau khi thay đổi
  diff_data   JSONB,                    -- chỉ các field thay đổi
  
  ip_address  INET,
  user_agent  TEXT,
  
  notes       TEXT,                     -- bắt buộc cho OVERRIDE action
  
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
  -- KHÔNG có updated_at, deleted_at — audit log là immutable
);

CREATE INDEX procurement_audit_entity_idx ON procurement_audit_logs(tenant_id, entity_type, entity_id);
CREATE INDEX procurement_audit_actor_idx ON procurement_audit_logs(tenant_id, actor_id);
CREATE INDEX procurement_audit_created_idx ON procurement_audit_logs(tenant_id, created_at DESC);
```

---

### Danh sách Migration

| # | File | Nội dung |
|---|---|---|
| 0140 | `0140_create_vendor_categories_up.sql` | Bảng `vendor_categories` |
| 0141 | `0141_create_vendors_up.sql` | Bảng `vendors` (replace/upgrade `suppliers`) |
| 0142 | `0142_create_rfqs_rfq_items_up.sql` | Bảng `rfqs` + `rfq_items` |
| 0143 | `0143_create_rfq_responses_up.sql` | Bảng `rfq_responses` |
| 0144 | `0144_extend_purchase_orders_up.sql` | Extend `purchase_orders` + `purchase_order_items` |
| 0145 | `0145_create_goods_receipts_up.sql` | Bảng `goods_receipts` + `goods_receipt_items` |
| 0146 | `0146_create_vendor_invoices_up.sql` | Bảng `vendor_invoices` |
| 0147 | `0147_create_vendor_contracts_up.sql` | Bảng `vendor_contracts` |
| 0148 | `0148_create_vendor_scorecards_up.sql` | Bảng `vendor_scorecards` |
| 0149 | `0149_create_procurement_audit_logs_up.sql` | Bảng `procurement_audit_logs` |
| 0150 | `0150_procurement_indexes_up.sql` | Tất cả CONCURRENTLY index (chạy riêng) |

---

### REST Endpoints (15 endpoint)

#### Vendors

| Method | Path | Mô tả | Role |
|---|---|---|---|
| GET | `/admin/procurement/vendors` | List NCC (filter: category, tier, status) | PROCUREMENT_MANAGER, ADMIN |
| GET | `/admin/procurement/vendors/:id` | Chi tiết NCC + scorecard mới nhất | PROCUREMENT_MANAGER, ADMIN |
| POST | `/admin/procurement/vendors` | Tạo NCC mới | PROCUREMENT_MANAGER, ADMIN |
| PUT | `/admin/procurement/vendors/:id` | Cập nhật NCC | PROCUREMENT_MANAGER, ADMIN |
| DELETE | `/admin/procurement/vendors/:id` | Soft-delete NCC (chỉ nếu không có PO đang mở) | ADMIN |

#### RFQ

| Method | Path | Mô tả | Role |
|---|---|---|---|
| POST | `/admin/procurement/rfqs` | Tạo RFQ mới (với items) | PROCUREMENT_MANAGER |
| POST | `/admin/procurement/rfqs/:id/send-to-vendors` | Gửi RFQ đến N vendors (body: `vendorIds[]`) | PROCUREMENT_MANAGER |
| POST | `/admin/procurement/rfqs/:id/responses` | NCC submit báo giá | VENDOR_PORTAL hoặc PROCUREMENT_MANAGER nhập thay |
| GET | `/admin/procurement/rfqs/:id/comparison` | So sánh báo giá các NCC (bảng ngang) | PROCUREMENT_MANAGER, ADMIN |
| POST | `/admin/procurement/rfqs/:id/award` | Chọn NCC thắng → tạo PO auto | PROCUREMENT_MANAGER |

#### Purchase Orders + GR + Invoice

| Method | Path | Mô tả | Role |
|---|---|---|---|
| POST | `/admin/procurement/purchase-orders` | Tạo PO thủ công (không qua RFQ) | PROCUREMENT_MANAGER |
| POST | `/admin/procurement/purchase-orders/:id/approve` | Duyệt PO | ADMIN, NMVAT_MANAGER |
| POST | `/admin/procurement/goods-receipts` | Tạo GR khi nhận hàng | WAREHOUSE_STAFF, PROCUREMENT_MANAGER |
| POST | `/admin/procurement/vendor-invoices` | Nhập invoice từ NCC | FINANCE_STAFF, PROCUREMENT_MANAGER |
| POST | `/admin/procurement/3way-match/:invoiceId` | Trigger 3-way match engine | FINANCE_STAFF, PROCUREMENT_MANAGER |

#### Analytics

| Method | Path | Mô tả | Role |
|---|---|---|---|
| GET | `/admin/procurement/scorecards/:vendorId` | Scorecard NCC theo period (`?period=2026-Q1`) | PROCUREMENT_MANAGER, ADMIN |
| GET | `/admin/procurement/spend-analysis` | Phân tích chi tiêu (`?from=&to=&groupBy=vendor\|category\|month`) | ADMIN, NMVAT_MANAGER |

---

### 3-Way Matching Algorithm

```
FUNCTION perform_3way_match(vendor_invoice_id: UUID): MatchResult

INPUT: vendor_invoice_id

STEP 1 — Load documents:
  invoice = SELECT * FROM vendor_invoices WHERE id = vendor_invoice_id
  po      = SELECT * FROM purchase_orders WHERE id = invoice.po_id
  po_items = SELECT * FROM purchase_order_items WHERE po_id = po.id
  grs     = SELECT * FROM goods_receipts WHERE po_id = po.id 
             AND status IN ('QC_PASSED', 'POSTED_TO_INVENTORY')
  gr_items = SELECT * FROM goods_receipt_items WHERE gr_id IN (grs.ids)

STEP 2 — Validate documents exist:
  IF grs.count = 0 THEN
    RETURN FAIL(reason: 'NO_GR_FOUND', message: 'Chưa có Phiếu Nhập Kho cho PO này')
  END

STEP 3 — Aggregate quantities:
  FOR each po_item:
    po_qty      = po_item.quantity
    gr_qty      = SUM(gr_items WHERE product_id = po_item.product_id).received_qty
    invoice_qty = derived from invoice line items (if structured) OR assume = gr_qty

STEP 4 — Compare with tolerance:
  QUANTITY CHECK (strict ±0%):
    qty_variance = |gr_qty - po_qty| / po_qty
    qty_pass = qty_variance = 0
    -- Note: nếu GR < PO (giao thiếu) → vẫn pass nếu invoice match GR, không match PO
    
  PRICE CHECK (±2%):
    po_unit_price = po_item.unit_price
    invoice_unit_price = invoice.total_amount / total_qty
    price_variance = |invoice_unit_price - po_unit_price| / po_unit_price
    price_pass = price_variance <= 0.02

  TOTAL CHECK (±5%):
    expected_total = SUM(po_items.unit_price * gr_qty) + tax
    actual_total = invoice.total_amount
    total_variance = |actual_total - expected_total| / expected_total
    total_pass = total_variance <= 0.05

STEP 5 — Decision:
  IF qty_pass AND price_pass AND total_pass THEN
    UPDATE vendor_invoices SET three_way_status = 'MATCHED', status = 'APPROVED_FOR_PAYMENT'
    INSERT procurement_audit_logs (action: 'MATCH', ...)
    RETURN PASS(variances: {...})
  ELSE
    failures = collect failed checks with variance %
    UPDATE vendor_invoices SET three_way_status = 'DISPUTED', dispute_reason = failures
    INSERT procurement_audit_logs (action: 'DISPUTE', ...)
    -- Notify FINANCE_STAFF + PROCUREMENT_MANAGER
    RETURN FAIL(reason: 'TOLERANCE_EXCEEDED', failures: [...])
    
STEP 6 — Admin Override (separate endpoint, audit required):
  IF admin calls POST /admin/procurement/3way-match/:invoiceId/override:
    REQUIRE body.override_reason (min 20 chars)
    UPDATE vendor_invoices SET three_way_status = 'OVERRIDE_APPROVED', override_reason = ..., override_by = ...
    INSERT procurement_audit_logs (action: 'OVERRIDE', notes: override_reason)  -- IMMUTABLE
    -- KHÔNG xóa dispute record, chỉ add override on top
```

---

### Vendor Scorecard Formula

```
Trọng số mặc định (configurable):
  on_time_delivery:  40%
  quality:           35%
  pricing:           15%
  communication:     10%

on_time_delivery_score =
  (count GR.received_at <= PO.expected_delivery_date) / count(total GR for PO) * 100

quality_score =
  (count gr_items.quality_passed = TRUE) / count(total gr_items) * 100

pricing_score =
  100 - AVG(
    (rfq_response.quoted_price - MIN(rfq_response.quoted_price per item)) 
    / MIN(rfq_response.quoted_price per item) * 100
  )
  -- NCC rẻ nhất = 100, đắt hơn 20% = 80, đắt hơn 50% = 50

communication_score = manually entered (Phase 1: nhập thủ công, Phase 2: auto từ response time RFQ)

total_score = (on_time * 0.4) + (quality * 0.35) + (pricing * 0.15) + (communication * 0.10)

grade:
  A: 90-100
  B: 75-89
  C: 60-74
  D: 40-59
  F: <40
```

---

### Spend Analysis Query (PostgreSQL Window Function)

```sql
-- Spend by vendor + period
SELECT
  v.name AS vendor_name,
  v.code AS vendor_code,
  vc.name AS category,
  DATE_TRUNC('month', vi.invoice_date) AS period,
  SUM(vi.total_amount) AS spend_amount,
  COUNT(DISTINCT vi.po_id) AS po_count,
  SUM(vi.total_amount) OVER (
    PARTITION BY v.id 
    ORDER BY DATE_TRUNC('month', vi.invoice_date)
    ROWS UNBOUNDED PRECEDING
  ) AS cumulative_spend
FROM vendor_invoices vi
JOIN vendors v ON vi.vendor_id = v.id
JOIN vendor_categories vc ON v.category_id = vc.id
WHERE vi.tenant_id = $1
  AND vi.status IN ('MATCHED', 'APPROVED_FOR_PAYMENT', 'PAID')
  AND vi.invoice_date BETWEEN $2 AND $3
  AND vi.deleted_at IS NULL
GROUP BY v.id, v.name, v.code, vc.name, DATE_TRUNC('month', vi.invoice_date)
ORDER BY period DESC, spend_amount DESC;
```

---

### Bảo mật

1. **KHÔNG leak vendor pricing ra POS**: tất cả endpoint `/admin/procurement/` yêu cầu role `PROCUREMENT_MANAGER` hoặc `ADMIN`. Role `POS_STAFF`, `CASHIER` không có permission này.

2. **RLS PostgreSQL**: mọi bảng procurement có `tenant_id` + RLS policy `USING (tenant_id = current_setting('app.current_tenant_id')::uuid)`.

3. **Vendor pricing trong RFQ responses**: response chỉ được đọc bởi người có `procurement.rfq.view` permission. Endpoint `/admin/procurement/rfqs/:id/comparison` trả về giá của các NCC — chỉ role `PROCUREMENT_MANAGER+`.

4. **Override audit**: mọi override 3-way match bị ghi audit log bất biến với actor_id, timestamp, IP, và override_reason. Không thể xóa.

5. **Contract PDF**: lưu Cloudflare R2 private bucket, generate pre-signed URL expiry 1 giờ.

---

## Hệ quả

### Tích cực

- Kế toán Nhi tiết kiệm 2-3 ngày/tháng đối chiếu PO/GR/Invoice thủ công
- NCC được đánh giá khách quan → NMVAT dần đào thải NCC kém, tăng chất lượng NL
- Lịch sử giá của mọi NCC mọi mặt hàng được lưu → đàm phán có cơ sở hơn
- C10 MRP nhận feed PO tự động → tính toán nguyên liệu tồn kho chính xác hơn
- Chuẩn bị cho kiểm toán: audit trail đầy đủ từ RFQ → PO → GR → Invoice → Payment

### Tiêu cực / Trade-off

- **Effort lớn**: 4-6 tuần triển khai (11 migration, 15 endpoint, FE procurement UI)
- **Change management**: kế toán Nhi + NMVAT cần training quy trình mới
- **Dữ liệu cũ**: NCC hiện có trong `suppliers` cần migrate sang `vendors` format mới
- **Vendor Portal**: Phase 1 chưa có cổng NCC tự submit báo giá — PROCUREMENT_MANAGER nhập thay

### Trung tính

- Migration 0140-0150 sẽ conflict nếu có branch khác đang claim số này → Opus CEO phải coordinate
- Extend `purchase_orders` thay vì tạo mới nghĩa là migration 0144 cần review PO schema hiện tại cẩn thận trước khi viết

---

## Alternatives đã cân nhắc

### Option A: Dùng SaaS procurement module (Fast ERP / Mekong ERP)

- **Pros**: không cần build, có ngay, đã có UX hoàn chỉnh
- **Cons**: chi phí 5-20 triệu/năm license; tích hợp với ERP qua API/webhook tốn effort lớn; bảo mật NL bí mật phụ thuộc SaaS; không tùy chỉnh theo nghiệp vụ F&B của NMVAT
- **Lý do reject**: tích hợp native với manufacturing MRP + ATVSTP lab testing (ADR-0017) là requirement cứng

### Option B: Chỉ xây 3-way matching, giữ nguyên PO/GR workflow cũ

- **Pros**: effort nhỏ hơn (~2 tuần), không break existing workflow
- **Cons**: không có RFQ → mất lịch sử báo giá; không có vendor scorecard → không đánh giá NCC được; purchase_orders cũ quá đơn giản, 3-way match không có đủ data input
- **Lý do reject**: giải quyết một triệu chứng nhưng không giải quyết gốc rễ; kế toán vẫn phải làm nhiều thứ thủ công

### Option C: Build Vendor Portal riêng (Next.js app mới) cho NCC submit báo giá

- **Pros**: UX tốt hơn cho NCC; NCC có thể tự login submit báo giá không cần nhân viên nhập thay
- **Cons**: thêm 1 Next.js app mới = tăng infra phức tạp; auth NCC riêng (JWT + invite flow); effort thêm 3-4 tuần chỉ cho portal
- **Lý do reject**: defer sang Phase 2. Phase 1 PROCUREMENT_MANAGER nhập báo giá NCC vào hệ thống. Phase 2 mới build portal nếu số NCC > 15.

---

## Phụ thuộc / Rủi ro

| Phụ thuộc | Trạng thái | Hành động |
|---|---|---|
| Letri cung cấp DS NCC hiện có (từ Excel/Zalo) | Cần | Hỏi Letri trước Tuần 1 |
| Kế toán Nhi verify logic 3-way match + tolerance | Cần | Workshop 1 buổi |
| C10 confirm FK từ MRP sang `purchase_orders.id` | Cần | Coordinate trước migration 0144 |
| Migration number 0140-0150 chưa bị claim | Verify lúc viết | Dựa trên TASK_LOG: số hiện tại 0139 (ADR-0017) |
| `purchase_orders` schema hiện tại | Cần đọc schema | C1 Commerce verify trước migration 0144 |

---

## Tham khảo

- ADR-0017: ATVSTP Lab Testing (FK từ batch_traceability → purchase_orders)
- ADR-0013: HACCP Compliance (NL traceability)
- ADR-0007: Wave 3 Acceleration Roadmap
- Memory: `feedback_security_nl_sx_no_leak_pos` — NL bí mật KHÔNG được lộ POS
- Memory: `project_nmvat_only_5_b2b_customers` — context NMVAT B2B
- ISO 9001:2015 Clause 8.4: Control of externally provided processes, products and services
- MISA AMIS Mua hàng module — tham khảo UI/UX pattern
