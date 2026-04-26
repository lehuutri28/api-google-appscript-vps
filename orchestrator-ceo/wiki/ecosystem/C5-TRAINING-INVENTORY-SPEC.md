# C5-TRAINING-INVENTORY-SPEC

**Owner:** C5 CEO People & Ecosystem  
**Status:** APPROVED — ADR-001  
**Ngày tạo:** 2026-04-21  
**Version:** 1.0  
**Áp dụng cho:** Wecha F&B ERP — Module LMS / Kho Đào Tạo

---

## 1. Overview — Tại sao tách kho Training

### Business Case

Hệ thống F&B thương mại (SALES + PRODUCTION) track nguyên liệu theo COGS, margin và doanh thu. Kho phòng đào tạo có đặc thù riêng biệt:

| Vấn đề | Nếu không tách | Sau khi tách |
|---|---|---|
| **Cost accounting** | Chi phí NL dạy học lẫn vào COGS thương mại → báo cáo sai margin | Phân bổ vào `training_expense` budget riêng |
| **Audit trail** | Không biết NL nào dùng cho lớp học, không biết hao hụt | Theo dõi tiêu hao theo `lesson_session`, sinh waste report |
| **Người quản lý khác** | Kho thương mại do C1 Inventory quản lý, kho training do Training Manager | Permission namespace `lms.training.*` tách biệt |
| **Tiêu hao theo lớp** | Không thể tính chi phí mỗi buổi học | `lesson_session` → auto-deduction → cost per session |
| **Shelf life khác** | Bán thành phẩm dạy học (mock batch, specimen) không ra thị trường | Tracking `expires_at` riêng, không ảnh hưởng stock thương mại |
| **Catalog ô nhiễm** | Mock syrup, lab chemical hiện trên POS | SKU `TRN-*` bị filter hoàn toàn khỏi POS/online/B2B |

### Scope ADR-001

- 3 kho chính: **SALES** (thương mại) | **PRODUCTION** (sản xuất) | **TRAINING** (đào tạo)
- Transfer cross-type PHẢI có approval workflow — không auto
- Budget training tách khỏi COGS thương mại

---

## 2. Warehouse Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    WECHA F&B WAREHOUSE SYSTEM                    │
├──────────────────┬──────────────────┬───────────────────────────┤
│   SALES WAREHOUSE│PRODUCTION WAREHOUSE│  TRAINING WAREHOUSE      │
│   (Kho Thương Mại)│(Kho Sản Xuất)  │  (Kho Phòng Đào Tạo)     │
│                  │                  │                            │
│  ┌────────────┐  │  ┌────────────┐  │  ┌──────────────────────┐ │
│  │ Thành phẩm │  │  │ NL sản xuất│  │  │ training_materials   │ │
│  │ bán lẻ     │  │  │ BTP thương │  │  │ (TRN-*)              │ │
│  │ B2B        │  │  │ mại        │  │  └──────────────────────┘ │
│  └────────────┘  │  └────────────┘  │  ┌──────────────────────┐ │
│                  │                  │  │ training_semi_finished│ │
│  Catalog:        │  Catalog:        │  │ (TRN-SF-*)            │ │
│  POS / Online /  │  Internal BOM    │  └──────────────────────┘ │
│  B2B portal      │                  │  ┌──────────────────────┐ │
│                  │                  │  │ lesson_recipe (RCP-*) │ │
│                  │                  │  └──────────────────────┘ │
└──────────────────┴──────────────────┴───────────────────────────┘
         ▲                   ▲                      ▲
         │                   │                      │
         └──────── Transfer Request (APPROVAL) ──────┘
                   training_transfer_request
                   Status: PENDING → APPROVED/REJECTED

Luồng NL vào kho Training:
  Supplier → PO (budget_code=TRAINING) → training_stock
                                              │
                                              ▼
                                   lesson_session (auto-deduction)
                                              │
                          ┌───────────────────┴──────────────────┐
                          ▼                                       ▼
               training_semi_finished_stock           Waste / Expiry Report
               (BTP sản xuất trước session)

Cross-kho (ví dụ: mua dư training → nhập sales):
  TRAINING → [training_transfer_request] → APPROVED → SALES
```

---

## 3. Full Schema

> Ghi chú: Schema PostgreSQL-style, tenant_id là cột bắt buộc cho multi-tenant. UUID dùng làm PK mặc định.

---

### 3.1 training_materials — Nguyên liệu thô kho Training

```
TABLE training_materials (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  sku               VARCHAR(50)   NOT NULL UNIQUE,         -- prefix TRN-*, e.g. TRN-001
  name              VARCHAR(255)  NOT NULL,
  category          VARCHAR(100)  NOT NULL,                -- e.g. Dairy, Syrup, Lab Chemical
  unit              VARCHAR(20)   NOT NULL,                -- kg, lít, gói, cái
  supplier_id       UUID          REFERENCES suppliers(id),
  unit_cost         NUMERIC(12,2) NOT NULL DEFAULT 0,
  reorder_point     NUMERIC(10,3) NOT NULL DEFAULT 0,
  max_stock         NUMERIC(10,3),
  shelf_life_days   INTEGER,                              -- null = không hết hạn
  storage_temp_min  NUMERIC(5,1),                         -- °C
  storage_temp_max  NUMERIC(5,1),
  usage_scope       VARCHAR(20)   NOT NULL DEFAULT 'TRAINING',
                                  -- TRAINING | SHARED (dùng cả 2 kho)
  is_teaching_aid   BOOLEAN       NOT NULL DEFAULT FALSE,  -- specimen, mock item
  is_training_only  BOOLEAN       NOT NULL DEFAULT TRUE,   -- filter khỏi POS khi TRUE
  notes             TEXT,
  tenant_id         UUID          NOT NULL REFERENCES tenants(id),
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

  CONSTRAINT sku_prefix_check CHECK (sku LIKE 'TRN-%')
)
```

---

### 3.2 training_stock — Tồn kho NL thô theo batch

```
TABLE training_stock (
  id                    UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  training_material_id  UUID          NOT NULL REFERENCES training_materials(id),
  batch_code            VARCHAR(100)  NOT NULL,             -- mã lô nhập
  quantity              NUMERIC(10,3) NOT NULL,
  unit                  VARCHAR(20)   NOT NULL,
  received_at           TIMESTAMPTZ   NOT NULL,
  expires_at            TIMESTAMPTZ,                        -- null nếu không hết hạn
  purchase_price        NUMERIC(12,2),                      -- giá thực tế lô này
  purchase_order_id     UUID          REFERENCES purchase_orders(id),
  warehouse_id          UUID          NOT NULL REFERENCES warehouses(id),
                        -- warehouses.warehouse_type PHẢI = 'TRAINING'
  status                VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE',
                        -- ACTIVE | EXPIRED | RESERVED | DEPLETED
  tenant_id             UUID          NOT NULL REFERENCES tenants(id),
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

  CONSTRAINT valid_status CHECK (
    status IN ('ACTIVE', 'EXPIRED', 'RESERVED', 'DEPLETED')
  )
)
```

---

### 3.3 training_semi_finished — Bán thành phẩm Training

```
TABLE training_semi_finished (
  id                      UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  sku                     VARCHAR(50)   NOT NULL UNIQUE,   -- prefix TRN-SF-*
  name                    VARCHAR(255)  NOT NULL,
  category                VARCHAR(100),
  output_unit             VARCHAR(20)   NOT NULL,          -- lít, kg, phần
  output_qty_per_batch    NUMERIC(10,3) NOT NULL,          -- sản lượng 1 mẻ chuẩn
  standard_cost           NUMERIC(12,2) NOT NULL DEFAULT 0, -- cost/unit tính từ công thức
  shelf_life_hours        INTEGER,                         -- hạn dùng sau khi làm xong (giờ)
  storage_notes           TEXT,
  version                 INTEGER       NOT NULL DEFAULT 1, -- tăng khi update công thức
  lesson_recipe_id        UUID          REFERENCES lesson_recipes(id),
  is_training_only        BOOLEAN       NOT NULL DEFAULT TRUE,
  tenant_id               UUID          NOT NULL REFERENCES tenants(id),
  created_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

  CONSTRAINT sku_prefix_check CHECK (sku LIKE 'TRN-SF-%')
)
```

---

### 3.4 training_semi_finished_stock — Tồn kho BTP

```
TABLE training_semi_finished_stock (
  id                    UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  semi_finished_id      UUID          NOT NULL REFERENCES training_semi_finished(id),
  batch_code            VARCHAR(100)  NOT NULL,             -- mã mẻ sản xuất
  quantity              NUMERIC(10,3) NOT NULL,
  unit                  VARCHAR(20)   NOT NULL,
  produced_at           TIMESTAMPTZ   NOT NULL,
  expires_at            TIMESTAMPTZ,                        -- produced_at + shelf_life_hours
  produced_by           UUID          NOT NULL REFERENCES users(id),
  production_batch_id   UUID          NOT NULL REFERENCES training_production_batches(id),
  status                VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE',
                        -- ACTIVE | EXPIRED | RESERVED | DEPLETED | DISPOSED
  tenant_id             UUID          NOT NULL REFERENCES tenants(id),
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW()
)
```

---

### 3.5 training_production_batches — Mẻ sản xuất BTP

```
TABLE training_production_batches (
  id                    UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  semi_finished_id      UUID          NOT NULL REFERENCES training_semi_finished(id),
  target_quantity       NUMERIC(10,3) NOT NULL,
  actual_quantity       NUMERIC(10,3),                      -- điền khi hoàn thành
  unit                  VARCHAR(20)   NOT NULL,
  started_at            TIMESTAMPTZ,
  completed_at          TIMESTAMPTZ,
  produced_by           UUID          NOT NULL REFERENCES users(id),
  total_material_cost   NUMERIC(12,2) NOT NULL DEFAULT 0,   -- rollup từ NL tiêu hao
  labor_cost            NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_cost            NUMERIC(12,2) GENERATED ALWAYS AS
                          (total_material_cost + labor_cost) STORED,
  cost_per_unit         NUMERIC(12,4),                      -- tính sau khi hoàn thành
  status                VARCHAR(20)   NOT NULL DEFAULT 'PLANNED',
                        -- PLANNED | IN_PROGRESS | COMPLETED | CANCELLED
  session_id            UUID          REFERENCES lesson_sessions(id),
                        -- null nếu sản xuất không gắn với session cụ thể
  notes                 TEXT,
  tenant_id             UUID          NOT NULL REFERENCES tenants(id),
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

  CONSTRAINT valid_status CHECK (
    status IN ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
  )
)
```

---

### 3.6 lesson_recipes — Công thức món dạy học

```
TABLE lesson_recipes (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  sku               VARCHAR(50)   NOT NULL UNIQUE,          -- prefix RCP-*
  name              VARCHAR(255)  NOT NULL,
  lesson_id         UUID          REFERENCES lessons(id),   -- liên kết giáo án
  serves            INTEGER       NOT NULL DEFAULT 1,        -- số phần/mẻ dạy
  ingredients       JSONB         NOT NULL DEFAULT '[]',
  -- JSON: [{item_type: "MATERIAL|SEMI_FINISHED", item_id, quantity, unit}]
  notes             TEXT,
  tenant_id         UUID          NOT NULL REFERENCES tenants(id),
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

  CONSTRAINT sku_prefix_check CHECK (sku LIKE 'RCP-%')
)
```

---

### 3.7 training_transfer_requests — Approval workflow cross-kho

```
TABLE training_transfer_requests (
  id                    UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  from_warehouse_type   VARCHAR(20)   NOT NULL,
                        -- SALES | PRODUCTION | TRAINING | SUPPLY_B2B | CENTRAL
  to_warehouse_type     VARCHAR(20)   NOT NULL,
  item_type             VARCHAR(20)   NOT NULL,             -- MATERIAL | SEMI_FINISHED
  item_id               UUID          NOT NULL,             -- FK tùy item_type
  quantity              NUMERIC(10,3) NOT NULL,
  unit                  VARCHAR(20)   NOT NULL,
  reason                TEXT          NOT NULL,
  requested_by          UUID          NOT NULL REFERENCES users(id),
  approved_by           UUID          REFERENCES users(id),
  status                VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
                        -- PENDING | APPROVED | REJECTED | CANCELLED
  requested_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  decided_at            TIMESTAMPTZ,
  rejection_reason      TEXT,
  tenant_id             UUID          NOT NULL REFERENCES tenants(id),

  CONSTRAINT valid_status CHECK (
    status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')
  ),
  CONSTRAINT valid_item_type CHECK (
    item_type IN ('MATERIAL', 'SEMI_FINISHED')
  )
)
```

---

### 3.8 warehouses — Enum warehouse_type (bổ sung)

```
ALTER TYPE warehouse_type_enum ADD VALUE IF NOT EXISTS 'TRAINING';
-- Enum đầy đủ: SALES | PRODUCTION | TRAINING | SUPPLY_B2B | CENTRAL

-- Constraint: training_stock.warehouse_id phải trỏ tới warehouse có type = TRAINING
-- Enforced ở application layer khi insert training_stock
```

---

## 4. Catalog Rules

| Rule | Áp dụng khi | Hành vi hệ thống | Ví dụ |
|---|---|---|---|
| **Training-only SKU** | `is_training_only = TRUE` | Filter hoàn toàn khỏi POS, online catalog, B2B portal | Mock syrup TRN-099, lab chemical TRN-LC-001, specimen |
| **Teaching aid** | `is_teaching_aid = TRUE` | Không tính vào cost thực phẩm, track riêng | Mô hình latte art, dụng cụ demo |
| **Shared SKU** | `usage_scope = 'SHARED'` | Hiển thị cả 2 kho nhưng stock hoàn toàn tách biệt | Đường (kho SALES + kho TRAINING), sữa tươi |
| **Transfer cross-type** | Bất kỳ chuyển kho nào cross warehouse_type | Tạo `training_transfer_request`, chờ APPROVED mới thực hiện | Mua dư NL training → chuyển sang kho SALES |
| **BTP training** | Prefix `TRN-SF-*` | Không xuất hiện trong Product catalog thương mại | Cold brew mock batch dùng dạy học |
| **Procurement training** | PO có `budget_code = 'TRAINING'` | Hạch toán `training_expense`, không vào COGS dự báo thương mại | Mua nguyên liệu cho lớp barista |

---

## 5. Procurement Flow — NL Training

```
1. Training Manager tạo yêu cầu mua NL
   └─ Form: tên NL, số lượng, NCC, budget_code = TRAINING

2. C4 Finance phê duyệt budget training
   └─ Check training_expense budget còn đủ

3. Tạo Purchase Order
   └─ purchase_orders.budget_code = 'TRAINING'
   └─ purchase_orders.destination_warehouse_type = 'TRAINING'
   └─ KHÔNG liên kết COGS thương mại

4. Nhận hàng
   └─ Nhập training_stock (batch_code, quantity, expires_at)
   └─ Cập nhật training_materials.reorder_point nếu cần

5. Hạch toán
   └─ Debit: training_expense (C4 Finance)
   └─ Credit: accounts_payable
   └─ KHÔNG ảnh hưởng inventory_value thương mại

6. Tiêu hao theo lesson_session
   └─ Trigger khi session bắt đầu hoặc kết thúc
   └─ Deduction từ training_stock theo FIFO/batch
   └─ Ghi consumption log → Cost per Session report
```

---

## 6. Permission Matrix

### 6.1 Roles mới

| Role | Mô tả |
|---|---|
| `TRAINING_WAREHOUSE_KEEPER` | Quản lý toàn bộ kho training: nhập, xuất, kiểm kê, điều chuyển |
| `TRAINING_INSTRUCTOR` | Xem tồn kho, ghi nhận tiêu hao theo buổi học, không sửa stock |
| `TRAINING_PRODUCER` | Tạo và quản lý mẻ sản xuất BTP training |

### 6.2 Permission Matrix chi tiết

| Permission | TRAINING_WAREHOUSE_KEEPER | TRAINING_INSTRUCTOR | TRAINING_PRODUCER |
|---|:---:|:---:|:---:|
| `lms.training.material.create` | YES | NO | NO |
| `lms.training.material.read` | YES | YES | YES |
| `lms.training.material.update` | YES | NO | NO |
| `lms.training.material.delete` | YES | NO | NO |
| `lms.training.material.list` | YES | YES | YES |
| `lms.training.material.import` | YES | NO | NO |
| `lms.training.material.export` | YES | NO | NO |
| `lms.training.material.adjust` | YES | NO | NO |
| `lms.training.material.transfer` | YES | NO | NO |
| `lms.training.semi_finished.create` | YES | NO | YES |
| `lms.training.semi_finished.read` | YES | YES | YES |
| `lms.training.semi_finished.update` | YES | NO | YES |
| `lms.training.semi_finished.delete` | YES | NO | NO |
| `lms.training.semi_finished.list` | YES | YES | YES |
| `lms.training.recipe.create` | YES | YES | NO |
| `lms.training.recipe.read` | YES | YES | YES |
| `lms.training.recipe.update` | YES | YES | NO |
| `lms.training.recipe.delete` | YES | NO | NO |
| `lms.training.recipe.list` | YES | YES | YES |
| `lms.training.stock.read` | YES | YES | YES |
| `lms.training.stock.list` | YES | YES | YES |
| `lms.training.stock.adjust` | YES | NO | NO |
| `lms.training.stock.transfer` | YES | NO | NO |
| `lms.training.consumption.create` | YES | YES | NO |
| `lms.training.consumption.read` | YES | YES | YES |
| `lms.training.consumption.list` | YES | YES | YES |
| `lms.training.consumption.export` | YES | NO | NO |
| `lms.training.production.create` | YES | NO | YES |
| `lms.training.production.read` | YES | YES | YES |
| `lms.training.production.update` | YES | NO | YES |
| `lms.training.production.complete` | YES | NO | YES |
| `lms.training.production.cancel` | YES | NO | NO |
| `lms.training.production.list` | YES | YES | YES |
| `lms.training.disposal.create` | YES | NO | NO |
| `lms.training.disposal.read` | YES | YES | NO |
| `lms.training.disposal.approve` | YES | NO | NO |

### 6.3 Danh sách đầy đủ 35 permissions — add vào ANTIGRAV-001

```
lms.training.material.create
lms.training.material.read
lms.training.material.update
lms.training.material.delete
lms.training.material.list
lms.training.material.import
lms.training.material.export
lms.training.material.adjust
lms.training.material.transfer
lms.training.semi_finished.create
lms.training.semi_finished.read
lms.training.semi_finished.update
lms.training.semi_finished.delete
lms.training.semi_finished.list
lms.training.recipe.create
lms.training.recipe.read
lms.training.recipe.update
lms.training.recipe.delete
lms.training.recipe.list
lms.training.stock.read
lms.training.stock.list
lms.training.stock.adjust
lms.training.stock.transfer
lms.training.consumption.create
lms.training.consumption.read
lms.training.consumption.list
lms.training.consumption.export
lms.training.production.create
lms.training.production.read
lms.training.production.update
lms.training.production.complete
lms.training.production.cancel
lms.training.production.list
lms.training.disposal.create
lms.training.disposal.read
lms.training.disposal.approve
```

---

## 7. Integration Points

### 7.1 C1 Inventory Module

- `warehouses.warehouse_type` filter: mọi query tồn kho thương mại PHẢI exclude `warehouse_type = 'TRAINING'`
- `training_transfer_requests` gọi C1 Inventory service để thực hiện transfer vật lý sau khi APPROVED
- Stock valuation report (C1) không bao gồm `training_stock` và `training_semi_finished_stock`

```
C1 Inventory API:
  GET /warehouses?type=SALES,PRODUCTION  -- exclude TRAINING
  POST /transfer-requests                -- tạo cross-kho request
  GET /transfer-requests/{id}            -- check approval status
```

### 7.2 C4 Finance — Cost Allocation

- PO training → `budget_code = 'TRAINING'` → hạch toán `training_expense` account
- `training_production_batches.total_cost` → phân bổ vào training cost center, không vào COGS
- Monthly report: `training_expense` tổng hợp theo tháng, theo lớp, theo SKU
- Không có line nào từ kho TRAINING hiện trong P&L thương mại

```
C4 Finance integration:
  training_expense_account_id  -- cấu hình per tenant
  Debit: training_expense khi nhận hàng PO training
  Debit: training_expense khi production_batch completed (labor_cost)
```

### 7.3 LMS lesson_session — Auto-deduction

- Khi `lesson_session.status = 'IN_PROGRESS'` hoặc `'COMPLETED'` → trigger consumption deduction
- Deduction dựa trên `lesson_recipe.ingredients` × số học viên trong session
- Ghi log vào `training_consumption_log` (bảng separate, không trong spec này)
- Nếu stock không đủ → cảnh báo instructor, không block session

```
LMS trigger flow:
  lesson_session STARTED
    → fetch lesson_recipe.ingredients
    → deduct from training_stock (FIFO by received_at)
    → deduct from training_semi_finished_stock (FIFO by produced_at)
    → log consumption với session_id, quantity, cost
    → update training_production_batches nếu liên quan
```

---

## 8. Reporting — Báo cáo Kho Training

> Tất cả báo cáo dưới đây được hiển thị trong tab **"Kho Đào Tạo"** riêng biệt. KHÔNG hiện trong Inventory Report thương mại (C1).

### 8.1 Training Inventory Dashboard

| Metric | Mô tả |
|---|---|
| Tổng NL thô hiện có | Sum `training_stock.quantity` group by material, status=ACTIVE |
| NL sắp hết hạn | `training_stock` có `expires_at` trong 7 ngày tới |
| BTP hiện có | Sum `training_semi_finished_stock.quantity` status=ACTIVE |
| BTP sắp hết hạn | `training_semi_finished_stock.expires_at` trong 24h |
| Cảnh báo tồn kho thấp | `training_stock` < `training_materials.reorder_point` |

### 8.2 Cost by Session

- Input: `lesson_session_id`
- Output: tổng cost NL tiêu hao, cost BTP tiêu hao, cost/học viên
- So sánh với budget session (nếu có cấu hình)

### 8.3 Waste / Expiry Report

- NL thô hết hạn theo tháng: `training_stock` status=EXPIRED, group by month, category
- BTP hủy: `training_semi_finished_stock` status=DISPOSED/EXPIRED
- Giá trị hao hụt theo tháng → đề xuất điều chỉnh reorder_point

### 8.4 Procurement vs Consumption Summary

| Cột | Nguồn dữ liệu |
|---|---|
| Nhập kho (tháng) | `training_stock.purchase_price × quantity` group by month |
| Tiêu thụ (tháng) | consumption_log.cost group by month |
| Hao hụt/hủy (tháng) | Expired + Disposed value |
| Tồn cuối kỳ | Current stock × unit_cost |
| Chi phí/buổi học | Total consumption / số session |

### 8.5 Training Budget Tracker

- Budget allocation từ C4 Finance theo quý/năm
- Actual spend: PO training + production labor
- Remaining budget và burn rate
- Alert khi budget còn < 20%

---

## 9. Guardrails — Bắt buộc tuân thủ (ADR-001)

1. **Không auto-transfer từ kho SALES/PRODUCTION sang TRAINING** — phải tạo `training_transfer_request`, status=PENDING, chờ APPROVED
2. **Training SKU filter** — `is_training_only = TRUE` → không hiện trên POS, online store, B2B portal. Enforced ở catalog query layer
3. **Procurement training → budget riêng** — PO có `budget_code = 'TRAINING'`, không vào COGS dự báo thương mại
4. **Dashboard tách** — Training Inventory Dashboard không mix với C1 Inventory Report
5. **Shelf life BTP** — Bắt buộc nhập `shelf_life_hours` cho `training_semi_finished`. System tự tính `expires_at = produced_at + shelf_life_hours`
6. **Version control công thức** — Mỗi lần update `lesson_recipe.ingredients`, tăng `training_semi_finished.version`, log lịch sử

---

## 10. Mapping từ GAS cũ → Schema mới

| GAS cũ | Field GAS | Schema mới | Ghi chú |
|---|---|---|---|
| NguyenLieu | Mã NL | `training_materials.sku` (TRN-*) | Rename + prefix |
| NguyenLieu | Tên | `training_materials.name` | Giữ nguyên |
| NguyenLieu | Danh Mục | `training_materials.category` | |
| NguyenLieu | NCC | `training_materials.supplier_id` | FK → suppliers |
| NguyenLieu | ĐV | `training_materials.unit` | |
| NguyenLieu | Giá Nhập | `training_materials.unit_cost` | |
| NguyenLieu | Hình Bao Bì | `training_materials.notes` hoặc media table | |
| BanThanhPham | Mã BTP | `training_semi_finished.sku` (TRN-SF-*) | Rename + prefix |
| BanThanhPham | Tên | `training_semi_finished.name` | |
| BanThanhPham | Thành Phần JSON | `lesson_recipes.ingredients` (JSONB) | Chuyển sang lesson_recipe |
| BanThanhPham | KL Đầu Ra | `training_semi_finished.output_qty_per_batch` | |
| BanThanhPham | Giá Vốn/ĐV | `training_semi_finished.standard_cost` | |
| CongThuc | Mã CT | `lesson_recipes.sku` (RCP-*) | |
| CongThuc | Mã Món | `lesson_recipes.lesson_id` | FK → lessons |
| CongThuc | Loại Size | `lesson_recipes.serves` | |
| CongThuc | Loại (NL/BTP) | `lesson_recipes.ingredients[].item_type` | MATERIAL \| SEMI_FINISHED |
| CongThuc | Mã | `lesson_recipes.ingredients[].item_id` | |
| CongThuc | SL | `lesson_recipes.ingredients[].quantity` | |
| CongThuc | ĐV | `lesson_recipes.ingredients[].unit` | |
| CongThuc | Thành Tiền | Tính runtime: quantity × unit_cost | Không lưu, tính động |

---

*File này là spec chính thức của C5 CEO People & Ecosystem. Mọi thay đổi schema hoặc permission cần tạo ADR mới và cập nhật file này.*  
*Last updated: 2026-04-21 by C5 (Worker Sonnet 4.6)*
