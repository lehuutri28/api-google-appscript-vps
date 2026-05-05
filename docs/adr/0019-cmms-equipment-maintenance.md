# ADR-0019: CMMS Equipment Maintenance Module

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ C10 Manufacturing + C9 UX + C5 People review + Letri ACK)
> Reviewers: Opus CEO ERP, C10 Manufacturing, C9 UX/UI, C5 People, C14 QA, Letri

---

## Bối cảnh

**Vua An Toàn (NMVAT)** không chỉ là nhà sản xuất — NMVAT còn **bán và bảo trì máy pha chế** cho các quán của alumni Passion Link. Danh mục máy bao gồm: máy pha cà phê, máy lắc trà sữa, blender công nghiệp, máy ép trái cây, máy đóng gói. Mục tiêu scale: 50 → 200 → 1.000 quán.

**Ba nhóm asset cần quản lý đồng thời:**

| Nhóm | Mô tả | Vấn đề hiện tại |
|------|-------|-----------------|
| A — Asset nội bộ NMVAT | Máy SX bột trà, lò sấy, máy đóng gói, băng tải | Lịch bảo trì theo Excel, downtime không track, spare parts mua ad-hoc |
| B — Máy đã bán cho KH | 50+ quán, mỗi quán 2-5 máy | Warranty hết không biết, service request qua Zalo cá nhân, không track history |
| C — Spare parts tồn kho | ~200+ SKU phụ kiện: filter, gioăng, dây curoa | Tồn thấp không có cảnh báo, mua gấp giá cao, không trace theo lô |

**Business pain hiện tại:**
- Kỹ thuật viên nhận yêu cầu qua Zalo → không schedule được → conflict lịch
- Máy nội bộ SX hỏng → mất 2-3 ngày sửa không track → downtime cost invisible
- Warranty hết không nhắc KH → mất cơ hội upsell contract bảo trì
- Spare parts order gấp → surcharge 20-30% giá nhà cung cấp
- Revenue bảo trì tiềm năng 50-200tr/tháng từ maintenance contract — hiện chưa formalize

**Tại sao quyết định xây trong ERP:**
- ERP đã có `customers`, `products`, `branches`, `employees` → tích hợp native thay vì SaaS rời
- Stack NestJS + Drizzle + Postgres đã proven với 50+ bảng — không cần thêm infra
- Multi-tenant đã implement → CMMS kế thừa luôn
- CMMS tách biệt ra SaaS ngoài = double data entry + integration cost cao

---

## Quyết định

**Xây dựng CMMS Module tích hợp trong ERP Wecha**, với:

1. **10 bảng schema** quản lý toàn bộ vòng đời asset → maintenance → spare parts → warranty → contract
2. **15 endpoint REST** phân quyền RBAC: `ADMIN`, `TECHNICIAN`, `CUSTOMER_B2B`
3. **Customer-facing API** cho KH B2B gửi service request + track status + rating kỹ thuật viên
4. **Auto-alert** spare parts dưới min_stock → trigger reorder workflow
5. **Warranty gate**: check warranty trước khi tính tiền — tự động phân loại `warranty` vs `paid`
6. **Maintenance contract** recurring revenue — auto-renew + invoice tháng

---

## Schema Design (10 bảng)

### Bảng 1: `cmms_asset_categories`
```sql
CREATE TABLE cmms_asset_categories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  code          VARCHAR(50) NOT NULL,        -- ESPRESSO / BUBBLE_TEA / BLENDER / OVEN / SEALER
  name          VARCHAR(200) NOT NULL,       -- Máy pha cà phê espresso
  description   TEXT,
  expected_life_months INTEGER,             -- Tuổi thọ trung bình theo tháng
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, code)
);
CREATE INDEX ON cmms_asset_categories(tenant_id);
```

**Seed data:** ESPRESSO / BUBBLE_TEA_SHAKER / BLENDER / SEALING_MACHINE / DRYER_OVEN / PACKAGING_LINE / PRESS_JUICER

### Bảng 2: `cmms_assets`
```sql
CREATE TABLE cmms_assets (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  category_id           UUID NOT NULL REFERENCES cmms_asset_categories(id),
  asset_code            VARCHAR(100) NOT NULL,   -- VAT-ESP-001 (internal) / CUST-00123-M01 (sold)
  name                  VARCHAR(300) NOT NULL,
  brand                 VARCHAR(100),             -- Breville / Jura / Waring
  model_number          VARCHAR(100),
  serial_number         VARCHAR(200),
  manufactured_date     DATE,
  purchased_date        DATE,
  purchase_cost         NUMERIC(15,2),

  -- Ownership: NULL = tài sản nội bộ NMVAT, có value = đã bán cho KH
  sold_to_customer_id   UUID REFERENCES customers(id),
  sold_date             DATE,
  sold_price            NUMERIC(15,2),

  -- Warranty
  warranty_months       INTEGER NOT NULL DEFAULT 12,
  warranty_expires_at   DATE,               -- sold_date + warranty_months
  warranty_notes        TEXT,

  -- Location
  current_location      VARCHAR(300),       -- 'NMVAT SX Line 1' / 'KH: Quán Bùi Viện Q1'
  branch_id             UUID REFERENCES branches(id),

  -- Status
  status                VARCHAR(50) NOT NULL DEFAULT 'active',
  -- active / under_maintenance / decommissioned / sold

  -- Counters (cập nhật khi close work order)
  total_service_count   INTEGER NOT NULL DEFAULT 0,
  total_downtime_hours  NUMERIC(8,2) NOT NULL DEFAULT 0,
  last_service_at       TIMESTAMPTZ,

  is_deleted            BOOLEAN NOT NULL DEFAULT false,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(tenant_id, asset_code)
);
CREATE INDEX ON cmms_assets(tenant_id, status);
CREATE INDEX ON cmms_assets(tenant_id, sold_to_customer_id);
CREATE INDEX ON cmms_assets(tenant_id, warranty_expires_at);
CREATE INDEX ON cmms_assets(tenant_id, is_deleted) WHERE is_deleted = false;
```

**Edge case:**
- `sold_to_customer_id = NULL` → tài sản nội bộ NMVAT (Nhóm A)
- `sold_to_customer_id IS NOT NULL` → máy bán cho KH (Nhóm B)
- `warranty_expires_at` tính tự động từ `sold_date + warranty_months` tại lúc insert/update
- RLS: customer chỉ thấy row có `sold_to_customer_id = their customer_id`

### Bảng 3: `cmms_maintenance_schedules`
```sql
CREATE TABLE cmms_maintenance_schedules (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  asset_id          UUID NOT NULL REFERENCES cmms_assets(id),
  schedule_type     VARCHAR(30) NOT NULL,    -- preventive / predictive / corrective
  name              VARCHAR(200) NOT NULL,   -- 'Vệ sinh lọc hàng tháng'
  description       TEXT,

  -- Trigger theo thời gian
  frequency_type    VARCHAR(20) NOT NULL,   -- time_based / hours_based / condition_based
  frequency_days    INTEGER,                -- 30=monthly, 90=quarterly, 365=yearly
  frequency_hours   NUMERIC(8,2),           -- sau X giờ vận hành

  -- Scheduling
  last_done_at      TIMESTAMPTZ,
  next_due_at       TIMESTAMPTZ NOT NULL,
  lead_time_days    INTEGER NOT NULL DEFAULT 3,  -- nhắc trước N ngày

  -- Assignment default
  default_technician_id UUID REFERENCES employees(id),
  estimated_hours   NUMERIC(5,2),
  checklist         JSONB,                  -- [{"step": "Tháo lọc", "required": true}, ...]

  is_active         BOOLEAN NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON cmms_maintenance_schedules(tenant_id, next_due_at);
CREATE INDEX ON cmms_maintenance_schedules(tenant_id, asset_id);
-- Index hỗ trợ cron "lịch tuần tới"
CREATE INDEX ON cmms_maintenance_schedules(next_due_at)
  WHERE is_active = true;
```

### Bảng 4: `cmms_service_requests`
```sql
CREATE TABLE cmms_service_requests (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  request_code      VARCHAR(50) NOT NULL,   -- SR-2026-05-0001
  asset_id          UUID NOT NULL REFERENCES cmms_assets(id),
  customer_id       UUID REFERENCES customers(id),  -- NULL nếu request nội bộ

  -- Thông tin yêu cầu từ KH
  issue_description TEXT NOT NULL,
  severity          VARCHAR(20) NOT NULL DEFAULT 'medium',
  -- critical (máy không chạy) / high (chạy yếu) / medium / low (bảo dưỡng)
  attachments       JSONB,                  -- [{url, type, name}, ...]

  -- Workflow status
  status            VARCHAR(30) NOT NULL DEFAULT 'pending',
  -- pending / acknowledged / assigned / in_progress / completed / cancelled

  -- Timestamps workflow
  acknowledged_at   TIMESTAMPTZ,
  assigned_at       TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  cancelled_at      TIMESTAMPTZ,
  cancel_reason     TEXT,

  -- SLA: theo severity
  sla_hours         INTEGER,               -- critical=4, high=8, medium=24, low=72
  sla_deadline      TIMESTAMPTZ,           -- created_at + sla_hours

  -- Rating sau khi hoàn thành
  rating            SMALLINT,              -- 1-5
  rating_comment    TEXT,
  rated_at          TIMESTAMPTZ,

  created_by        UUID REFERENCES users(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(tenant_id, request_code)
);
CREATE INDEX ON cmms_service_requests(tenant_id, status);
CREATE INDEX ON cmms_service_requests(tenant_id, customer_id);
CREATE INDEX ON cmms_service_requests(tenant_id, asset_id);
CREATE INDEX ON cmms_service_requests(sla_deadline) WHERE status NOT IN ('completed', 'cancelled');
```

### Bảng 5: `cmms_work_orders`
```sql
CREATE TABLE cmms_work_orders (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  wo_code           VARCHAR(50) NOT NULL,   -- WO-2026-05-0001
  service_request_id UUID REFERENCES cmms_service_requests(id),
  schedule_id       UUID REFERENCES cmms_maintenance_schedules(id),
  -- Một trong hai: từ service request (reactive) hoặc từ schedule (preventive)
  -- Không thể null cả hai

  asset_id          UUID NOT NULL REFERENCES cmms_assets(id),
  work_type         VARCHAR(30) NOT NULL,   -- preventive / corrective / inspection / installation
  title             VARCHAR(300) NOT NULL,
  description       TEXT,

  -- Assignment
  technician_id     UUID REFERENCES employees(id),
  assigned_by       UUID REFERENCES users(id),
  assigned_at       TIMESTAMPTZ,

  -- Scheduling
  scheduled_at      TIMESTAMPTZ,           -- kỹ thuật viên hẹn đến lúc mấy giờ
  started_at        TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,

  -- Kết quả
  work_performed    TEXT,                  -- mô tả việc đã làm
  root_cause        TEXT,
  checklist_results JSONB,                 -- kết quả từng bước checklist
  parts_used        JSONB,                 -- [{part_id, part_no, qty, unit_cost}, ...]
  -- parts_used lưu snapshot cost tại thời điểm sử dụng (không đổi khi giá parts thay đổi)

  -- Cost (chỉ admin thấy — ẩn khỏi customer)
  labor_hours       NUMERIC(5,2),
  labor_rate        NUMERIC(10,2),         -- VND/giờ
  parts_cost        NUMERIC(15,2),
  total_cost        NUMERIC(15,2),

  -- Status
  status            VARCHAR(20) NOT NULL DEFAULT 'draft',
  -- draft / scheduled / in_progress / completed / cancelled

  photos_after      JSONB,                 -- ảnh sau sửa chữa

  is_deleted        BOOLEAN NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(tenant_id, wo_code),
  CHECK (service_request_id IS NOT NULL OR schedule_id IS NOT NULL)
);
CREATE INDEX ON cmms_work_orders(tenant_id, status);
CREATE INDEX ON cmms_work_orders(tenant_id, technician_id);
CREATE INDEX ON cmms_work_orders(tenant_id, asset_id);
CREATE INDEX ON cmms_work_orders(tenant_id, scheduled_at);
CREATE INDEX ON cmms_work_orders(tenant_id, is_deleted) WHERE is_deleted = false;
```

### Bảng 6: `cmms_spare_parts`
```sql
CREATE TABLE cmms_spare_parts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  part_no           VARCHAR(100) NOT NULL,  -- SP-ESP-FILTER-01
  name              VARCHAR(300) NOT NULL,
  description       TEXT,
  sku               VARCHAR(100),           -- barcode 893xxx nếu có
  unit              VARCHAR(20) NOT NULL DEFAULT 'cái',

  -- Inventory
  current_stock     NUMERIC(10,2) NOT NULL DEFAULT 0,
  min_stock         NUMERIC(10,2) NOT NULL DEFAULT 5,   -- ngưỡng cảnh báo
  reorder_qty       NUMERIC(10,2) NOT NULL DEFAULT 20,  -- số lượng đặt lại

  -- Cost (ẩn khỏi customer)
  unit_cost         NUMERIC(10,2),          -- giá mua trung bình
  last_purchase_price NUMERIC(10,2),

  -- Supplier
  supplier_id       UUID,                   -- FK tới suppliers khi có
  supplier_code     VARCHAR(100),           -- mã hàng nhà CC
  lead_time_days    INTEGER NOT NULL DEFAULT 7,

  -- Tracking
  location          VARCHAR(100),           -- Kho A / Kệ 3 / Ngăn 2B
  last_reorder_at   TIMESTAMPTZ,

  is_active         BOOLEAN NOT NULL DEFAULT true,
  is_deleted        BOOLEAN NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(tenant_id, part_no)
);
CREATE INDEX ON cmms_spare_parts(tenant_id, current_stock);
-- Index hỗ trợ query low-stock
CREATE INDEX ON cmms_spare_parts(tenant_id, current_stock, min_stock)
  WHERE is_active = true AND is_deleted = false;
```

### Bảng 7: `cmms_part_compatibility`
```sql
CREATE TABLE cmms_part_compatibility (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  part_id         UUID NOT NULL REFERENCES cmms_spare_parts(id),
  category_id     UUID REFERENCES cmms_asset_categories(id),
  asset_id        UUID REFERENCES cmms_assets(id),
  -- Có thể gán compatibility theo category (chung) hoặc asset cụ thể
  -- Ít nhất một trong hai phải có giá trị

  notes           TEXT,                    -- 'Chỉ dùng cho model Breville BES980'
  is_oem          BOOLEAN NOT NULL DEFAULT false,  -- hàng chính hãng hay tương đương
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  CHECK (category_id IS NOT NULL OR asset_id IS NOT NULL)
);
CREATE INDEX ON cmms_part_compatibility(tenant_id, part_id);
CREATE INDEX ON cmms_part_compatibility(tenant_id, category_id);
CREATE INDEX ON cmms_part_compatibility(tenant_id, asset_id);
```

### Bảng 8: `cmms_warranty_claims`
```sql
CREATE TABLE cmms_warranty_claims (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  work_order_id     UUID NOT NULL REFERENCES cmms_work_orders(id),
  asset_id          UUID NOT NULL REFERENCES cmms_assets(id),

  claim_type        VARCHAR(20) NOT NULL,   -- warranty / paid / contract_covered
  -- warranty: còn bảo hành → free
  -- paid: hết bảo hành hoặc lỗi không thuộc bảo hành → charge
  -- contract_covered: có hợp đồng bảo trì đang còn hiệu lực → theo contract

  -- Warranty check snapshot tại thời điểm tạo claim
  warranty_expires_at DATE,
  is_within_warranty  BOOLEAN NOT NULL,
  warranty_void_reason TEXT,               -- lý do void nếu còn hạn nhưng không áp dụng

  -- Chi phí (chỉ admin thấy)
  parts_cost        NUMERIC(15,2) NOT NULL DEFAULT 0,
  labor_cost        NUMERIC(15,2) NOT NULL DEFAULT 0,
  total_cost        NUMERIC(15,2) NOT NULL DEFAULT 0,

  -- Amount charged to customer
  charged_amount    NUMERIC(15,2) NOT NULL DEFAULT 0,
  -- = 0 nếu warranty/contract_covered, = total_cost nếu paid

  invoice_id        UUID,                  -- FK tới invoices khi xuất hóa đơn
  notes             TEXT,

  created_by        UUID REFERENCES users(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON cmms_warranty_claims(tenant_id, work_order_id);
CREATE INDEX ON cmms_warranty_claims(tenant_id, asset_id);
CREATE INDEX ON cmms_warranty_claims(tenant_id, claim_type);
```

### Bảng 9: `cmms_maintenance_contracts`
```sql
CREATE TABLE cmms_maintenance_contracts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  contract_code     VARCHAR(50) NOT NULL,  -- MC-2026-05-0001
  customer_id       UUID NOT NULL REFERENCES customers(id),

  plan              VARCHAR(20) NOT NULL,  -- basic / pro / premium
  -- basic: corrective only, response 24h
  -- pro: preventive quarterly + corrective 8h, parts 10% discount
  -- premium: preventive monthly + corrective 4h, parts free, dedicated technician

  asset_ids         UUID[] NOT NULL,       -- danh sách asset IDs được cover
  -- Lưu array UUID thay vì JSONB để dùng && operator check overlap

  -- Pricing
  monthly_fee       NUMERIC(15,2) NOT NULL,
  billing_cycle     VARCHAR(20) NOT NULL DEFAULT 'monthly',  -- monthly / quarterly / yearly
  discount_pct      NUMERIC(5,2) NOT NULL DEFAULT 0,        -- % discount parts

  -- Term
  start_date        DATE NOT NULL,
  end_date          DATE NOT NULL,
  auto_renew        BOOLEAN NOT NULL DEFAULT true,
  renewal_notice_days INTEGER NOT NULL DEFAULT 30,

  -- Status
  status            VARCHAR(20) NOT NULL DEFAULT 'active',
  -- draft / active / expired / cancelled / renewed

  cancelled_at      TIMESTAMPTZ,
  cancel_reason     TEXT,
  renewed_to_id     UUID REFERENCES cmms_maintenance_contracts(id),

  -- Billing
  last_billed_at    TIMESTAMPTZ,
  next_billing_at   DATE,

  terms_text        TEXT,                  -- điều khoản hợp đồng
  signed_at         TIMESTAMPTZ,

  is_deleted        BOOLEAN NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(tenant_id, contract_code)
);
CREATE INDEX ON cmms_maintenance_contracts(tenant_id, customer_id);
CREATE INDEX ON cmms_maintenance_contracts(tenant_id, status);
CREATE INDEX ON cmms_maintenance_contracts(tenant_id, end_date) WHERE status = 'active';
CREATE INDEX ON cmms_maintenance_contracts(next_billing_at) WHERE status = 'active';
-- Index array containment để check asset có trong contract nào không
CREATE INDEX ON cmms_maintenance_contracts USING GIN (asset_ids);
```

### Bảng 10: `cmms_downtime_logs`
```sql
CREATE TABLE cmms_downtime_logs (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  asset_id              UUID NOT NULL REFERENCES cmms_assets(id),
  work_order_id         UUID REFERENCES cmms_work_orders(id),

  started_at            TIMESTAMPTZ NOT NULL,
  ended_at              TIMESTAMPTZ,        -- NULL = đang downtime

  duration_hours        NUMERIC(8,2),       -- tính sau khi ended_at có value
  reason                TEXT NOT NULL,      -- mô tả nguyên nhân downtime
  downtime_category     VARCHAR(50),        -- planned / unplanned / external
  -- planned: bảo trì định kỳ, unplanned: hỏng đột xuất, external: mất điện/thiên tai

  -- Impact (cho tài sản nội bộ NMVAT)
  affected_production_line TEXT,
  lost_production_qty    NUMERIC(10,2),
  lost_production_unit   VARCHAR(50),
  lost_production_value  NUMERIC(15,2),    -- VND, tính từ cost/hour × duration

  -- Impact (cho máy KH)
  customer_impact_notes  TEXT,

  created_by            UUID REFERENCES users(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON cmms_downtime_logs(tenant_id, asset_id);
CREATE INDEX ON cmms_downtime_logs(tenant_id, started_at);
CREATE INDEX ON cmms_downtime_logs(tenant_id, asset_id, started_at);
-- Index partial cho downtime đang diễn ra (ended_at NULL)
CREATE INDEX ON cmms_downtime_logs(tenant_id, asset_id) WHERE ended_at IS NULL;
```

---

## Endpoint REST (15 endpoint)

### Asset Management

```
GET    /admin/cmms/assets
       Query: ?category_id=&customer_id=&status=&warranty_expires_before=&page=&limit=
       RBAC: ADMIN, TECHNICIAN (own assignments only)

POST   /admin/cmms/assets
       Body: {category_id, asset_code, name, brand, model_number, serial_number,
              manufactured_date, purchase_cost, current_location, branch_id}
       RBAC: ADMIN

PUT    /admin/cmms/assets/:id
       Body: partial update fields
       RBAC: ADMIN

POST   /admin/cmms/assets/:id/transfer
       Body: {sold_to_customer_id, sold_date, sold_price, warranty_months}
       Logic: set sold_to_customer_id + tính warranty_expires_at + tạo downtime entry nếu cần
       RBAC: ADMIN

GET    /admin/cmms/assets/:id/history
       Aggregate: service_requests + work_orders + downtime_logs + warranty_claims
       Sort: desc by created_at
       RBAC: ADMIN, TECHNICIAN
```

### Customer-Facing Asset API

```
GET    /customer/cmms/assets
       RLS: chỉ trả assets có sold_to_customer_id = JWT.customer_id
       Response: {id, name, brand, model, serial, warranty_expires_at,
                  last_service_at, status, active_contract}
       -- CHỈ field public: KHÔNG có cost, parts_cost, labor_cost

GET    /customer/cmms/assets/:id/service-history
       RLS: check sold_to_customer_id ownership
       Response: service requests + work orders (KHÔNG có cost/parts detail)
       RBAC: CUSTOMER_B2B (JWT)
```

### Service Requests

```
POST   /customer/cmms/service-requests
       Body: {asset_id, issue_description, severity, attachments}
       Logic: validate asset ownership → tạo SR với code auto → tính SLA deadline →
              notify kỹ thuật viên dispatch qua n8n webhook
       RBAC: CUSTOMER_B2B (JWT)

GET    /customer/cmms/service-requests
       RLS: chỉ SR của customer hiện tại
       RBAC: CUSTOMER_B2B

POST   /customer/cmms/service-requests/:id/rate
       Body: {rating: 1-5, comment}
       Guard: status = 'completed', chưa rate, customer = owner
       RBAC: CUSTOMER_B2B
```

### Work Orders

```
POST   /admin/cmms/work-orders/:id/assign
       Body: {technician_id, scheduled_at}
       Logic: cập nhật technician + status='scheduled' + notify technician
       RBAC: ADMIN

POST   /admin/cmms/work-orders/:id/complete
       Body: {work_performed, root_cause, parts_used, labor_hours,
              checklist_results, photos_after}
       Logic: close WO → tính cost → tạo warranty_claim → update asset.last_service_at
              → update asset.total_service_count → close service_request nếu có
              → đóng downtime_log nếu có → cập nhật maintenance_schedule.last_done_at
              → tính next_due_at → deduct parts stock
       RBAC: ADMIN, TECHNICIAN (own WO only)
```

### Maintenance Schedule

```
GET    /admin/cmms/schedule
       Query: ?period=2026-05 (YYYY-MM) or ?days_ahead=30
       Logic: lấy schedules có next_due_at trong period
       Response: list với asset details + technician + priority
       RBAC: ADMIN, TECHNICIAN
```

### Spare Parts

```
GET    /admin/cmms/spare-parts/low-stock
       Logic: WHERE current_stock < min_stock AND is_active = true
       Response: list với reorder_qty suggestion
       RBAC: ADMIN

POST   /admin/cmms/spare-parts/:id/reorder
       Body: {qty, supplier_notes}
       Logic: tạo purchase order draft hoặc ghi log → update last_reorder_at
       RBAC: ADMIN
```

### Maintenance Contracts

```
POST   /admin/cmms/contracts
       Body: {customer_id, plan, asset_ids, monthly_fee, billing_cycle,
              start_date, end_date, auto_renew, discount_pct}
       RBAC: ADMIN

POST   /admin/cmms/contracts/:id/auto-renew
       Logic: cron trigger (hoặc manual) → tạo contract mới với term tiếp theo →
              set renewed_to_id + status='renewed' trên contract cũ
       RBAC: ADMIN (cron service account)
```

### Dashboard

```
GET    /admin/cmms/dashboard
       Query: ?branch=NMVAT&period=2026-05
       Response: {
         assets_total, assets_active, assets_under_maintenance,
         uptime_pct,            -- (total_hours - downtime_hours) / total_hours
         open_service_requests, overdue_sla_count,
         work_orders_this_month: {completed, pending},
         downtime_hours_this_month, lost_production_value,
         spare_parts_low_stock_count,
         contract_revenue_this_month,
         top_problematic_assets: [{asset, service_count, downtime_hours}]
       }
       RBAC: ADMIN
```

---

## Alternatives Đã Xem Xét

### Alt 1: Dùng SaaS CMMS ngoài (Fiix / MaintainX)
- **Pro**: Ready-made, mobile app sẵn có
- **Con**: 1.500-5.000 USD/tháng, data rời ERP, double entry customer + asset, không có RLS theo tenant Wecha, không tích hợp warranty_claim với invoicing
- **Kết luận**: Reject — cost quá cao cho scale hiện tại, coupling với ERP quan trọng hơn

### Alt 2: Module đơn giản — chỉ track service request
- **Pro**: Effort nhỏ (2-3 tuần, 3 bảng)
- **Con**: Không có warranty automation, không có contract recurring revenue, không có spare parts reorder — mất 80% business value
- **Kết luận**: Reject — underserves the use case

### Alt 3: Xây CMMS tách biệt (microservice riêng)
- **Pro**: Deploy độc lập, scale riêng
- **Con**: Cần shared auth, shared customer data, complexity tăng gấp đôi, team chưa đủ lớn để support thêm service
- **Kết luận**: Defer — xem xét lại khi > 500 quán

---

## Hệ Quả

### Tích cực
- Track toàn bộ lifecycle asset từ mua → bán → bảo hành → hết hạn → upsell contract
- KH B2B tự submit service request + track status → giảm load Zalo kỹ thuật viên
- Maintenance contract = recurring revenue tiềm năng 50-200tr/tháng
- Spare parts auto-reorder → giảm stock-out + surcharge mua gấp
- Downtime tracking → data để tính ROI bảo trì phòng ngừa
- Rating kỹ thuật viên → KPI C5 People

### Tiêu cực / Rủi ro
- Effort lớn: 5-7 tuần implement + test
- C5 People phải tạo role `TECHNICIAN` + quản lý scheduling conflict
- Mobile app KH cần C9 UX thiết kế flow customer-facing (service request + tracking)
- Parts inventory cần sync với kho thực tế (hiện chưa rõ kho spare parts ở đâu trong ERP)
- Cron auto-renew contract cần test kỹ — liên quan tiền

### Phụ thuộc chưa xác nhận
- [ ] Letri cung cấp: danh sách asset hiện có NMVAT (máy SX) + danh sách máy đã bán cho KH
- [ ] C10 Manufacturing xác nhận: FK giữa `cmms_assets` và `manufacturing_orders` khi asset dùng trong SX
- [ ] C5 People: role `TECHNICIAN` + employee calendar integration
- [ ] C9 UX/UI: customer mobile flow (submit → track → rate)
- [ ] Migration numbering: Opus CEO xác nhận range 0149-0158 không conflict

---

## Tham Khảo

- TASK_LOG: ADR-0017 migration 0132-0139, ADR-0014 migration 0123
- Memory: `project_pos_visibility_per_branch.md` — 5 chi nhánh hợp lệ, NMVAT duy nhất SX
- Memory: `project_nmvat_only_5_b2b_customers.md` — 5 KH B2B (PLHCM/PLHN/PLCT/PLDN/KH_AV)
- Memory: `project_sku_rule_barcode_vs_internal.md` — spare parts SKU phải barcode 893xxx nếu bán ngoài
- Pattern MISA: `reference_misa_pattern_company_data.md` — UI tiếng Việt MISA-standard
- ADR-0013 HACCP — pattern downtime tracking tương tự `monitoring_logs`
- ERP Stack: NestJS + Drizzle ORM + PostgreSQL 15 + multi-tenant (tenant_id RLS)
