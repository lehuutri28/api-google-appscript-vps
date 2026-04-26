# C5 → C1 BRIEF: Sprint 4 — LMS + Training Inventory + Alumni Schema

**Từ:** C5 CEO People & Ecosystem
**Gửi:** C1 CEO Backend
**Sprint:** Sprint 4 (28/04–11/05/2026)
**Mô hình:** Sonnet 4.6
**Version:** 1.0 — 2026-04-21

---

## 1. Mục tiêu

Brief này đủ để C1 implement Sprint 4 mà không cần đọc 8 wiki doc khác. C5 đã distill toàn bộ ADR + spec vào đây.

**Scope Sprint 4:** Schema + API cho Training Inventory, BOM Engine, Customer 360 Alumni, Supply Tier. Tích hợp vào ERP NestJS hiện tại (VPS 157.10.199.124).

---

## 2. Block A — Warehouse Foundation (Ngày 1–2)

**ADR-001: 3 kho tách biệt, transfer cross-type phải approval.**

```sql
-- Patch bảng warehouses hiện có
ALTER TABLE warehouses
  ADD COLUMN IF NOT EXISTS warehouse_type VARCHAR(20)
    DEFAULT 'SALES'
    CHECK (warehouse_type IN ('SALES','PRODUCTION','TRAINING','SUPPLY_B2B','CENTRAL'));

-- Index
CREATE INDEX idx_warehouses_type ON warehouses(warehouse_type);

-- Transfer request giữa các kho khác type
CREATE TABLE training_transfer_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_warehouse_id UUID REFERENCES warehouses(id),
  from_warehouse_type VARCHAR(20),
  to_warehouse_id   UUID REFERENCES warehouses(id),
  to_warehouse_type VARCHAR(20),
  item_type       VARCHAR(20) CHECK (item_type IN ('MATERIAL','SEMI_FINISHED')),
  item_id         UUID NOT NULL,
  quantity        DECIMAL(10,3) NOT NULL,
  unit            VARCHAR(20),
  reason          TEXT,
  requested_by    UUID REFERENCES users(id),
  approved_by     UUID REFERENCES users(id),
  status          VARCHAR(20) DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','APPROVED','REJECTED','CANCELLED')),
  requested_at    TIMESTAMPTZ DEFAULT NOW(),
  decided_at      TIMESTAMPTZ,
  notes           TEXT,
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

**Rule:** Transfer TRAINING → SALES hoặc PRODUCTION PHẢI có `approved_by` không null. API guard: nếu `from_warehouse_type != to_warehouse_type` → tạo request thay vì transfer thẳng.

---

## 3. Block B — Training Materials (Ngày 2–3)

**ADR-002 Level 2: Nguyên liệu thô (SKU prefix: TRN-*)**

```sql
CREATE TABLE training_materials (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku             VARCHAR(50) UNIQUE NOT NULL,  -- format: TRN-XXXX
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  unit            VARCHAR(20) NOT NULL,          -- ml, g, pcs, pack
  shelf_life_days INT,                           -- null = không hết hạn
  is_teaching_aid BOOLEAN DEFAULT FALSE,         -- dụng cụ dạy học (tái sử dụng)
  usage_scope     VARCHAR(30) DEFAULT 'TRAINING'
    CHECK (usage_scope IN ('TRAINING','TRAINING_ONLY','SHARED')),
  min_stock_qty   DECIMAL(10,3) DEFAULT 0,
  reorder_qty     DECIMAL(10,3),
  cost_per_unit   DECIMAL(12,2),
  supplier_id     UUID,                          -- ref suppliers nếu có
  warehouse_id    UUID REFERENCES warehouses(id),
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ                    -- soft delete
);

CREATE TABLE training_stock (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id     UUID NOT NULL REFERENCES training_materials(id),
  batch_code      VARCHAR(50) NOT NULL,
  quantity        DECIMAL(10,3) NOT NULL,
  unit            VARCHAR(20) NOT NULL,
  received_at     TIMESTAMPTZ DEFAULT NOW(),
  expires_at      TIMESTAMPTZ,
  cost_per_unit   DECIMAL(12,2),
  supplier_ref    VARCHAR(100),                  -- số hoá đơn nhà cung cấp
  warehouse_id    UUID REFERENCES warehouses(id),
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(material_id, batch_code)
);

-- Index FIFO
CREATE INDEX idx_training_stock_fifo
  ON training_stock(material_id, expires_at ASC NULLS LAST, received_at ASC);

CREATE TABLE training_semi_finished (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku             VARCHAR(50) UNIQUE NOT NULL,  -- format: TRN-SF-XXXX
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  unit            VARCHAR(20) NOT NULL,
  version         INT NOT NULL DEFAULT 1,
  shelf_life_hours INT,                          -- hạn dùng tính theo giờ (ví dụ: 4h, 24h)
  yield_qty       DECIMAL(10,3),                 -- 1 mẻ ra bao nhiêu unit
  warehouse_id    UUID REFERENCES warehouses(id),
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE TABLE training_semi_finished_stock (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semi_finished_id UUID NOT NULL REFERENCES training_semi_finished(id),
  batch_code      VARCHAR(50) NOT NULL,
  quantity        DECIMAL(10,3) NOT NULL,
  unit            VARCHAR(20) NOT NULL,
  produced_at     TIMESTAMPTZ DEFAULT NOW(),
  expires_at      TIMESTAMPTZ,                   -- produced_at + shelf_life_hours
  production_batch_id UUID,                      -- ref training_production_batches
  warehouse_id    UUID REFERENCES warehouses(id),
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(semi_finished_id, batch_code)
);

CREATE INDEX idx_sf_stock_fifo
  ON training_semi_finished_stock(semi_finished_id, expires_at ASC NULLS LAST, produced_at ASC);

-- BOM cho semi-finished (N-level nested)
CREATE TABLE training_semi_finished_bom (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semi_finished_id    UUID NOT NULL REFERENCES training_semi_finished(id),
  component_type      VARCHAR(20) NOT NULL CHECK (component_type IN ('MATERIAL','SEMI_FINISHED')),
  component_material_id     UUID REFERENCES training_materials(id),
  component_semi_id         UUID REFERENCES training_semi_finished(id),
  quantity_per_yield  DECIMAL(10,4) NOT NULL,    -- lượng cần cho 1 mẻ yield
  unit                VARCHAR(20) NOT NULL,
  waste_factor        DECIMAL(5,4) DEFAULT 0,    -- 0.05 = 5% hao hụt
  notes               TEXT,
  tenant_id           UUID NOT NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT chk_component_ref CHECK (
    (component_type = 'MATERIAL' AND component_material_id IS NOT NULL AND component_semi_id IS NULL) OR
    (component_type = 'SEMI_FINISHED' AND component_semi_id IS NOT NULL AND component_material_id IS NULL)
  )
);

CREATE TABLE training_production_batches (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semi_finished_id  UUID NOT NULL REFERENCES training_semi_finished(id),
  batch_code        VARCHAR(50) NOT NULL,
  quantity_produced DECIMAL(10,3) NOT NULL,
  unit              VARCHAR(20) NOT NULL,
  total_material_cost DECIMAL(12,2) DEFAULT 0,  -- cost rollup
  produced_by       UUID REFERENCES users(id),
  produced_at       TIMESTAMPTZ DEFAULT NOW(),
  notes             TEXT,
  tenant_id         UUID NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Block C — Recipe & BOM (Ngày 3–4)

**ADR-002 Level 0: Giáo án recipe (RCP-*), version control**

```sql
CREATE TABLE lesson_recipes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku               VARCHAR(50) UNIQUE NOT NULL,  -- format: RCP-XXXX
  name              VARCHAR(255) NOT NULL,
  description       TEXT,
  version           INT NOT NULL DEFAULT 1,
  parent_version_id UUID REFERENCES lesson_recipes(id),  -- chain version
  status            VARCHAR(20) DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT','ACTIVE','DEPRECATED')),
  approved_by       UUID REFERENCES users(id),
  approved_at       TIMESTAMPTZ,
  notes             TEXT,
  tenant_id         UUID NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lesson_recipe_bom (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id           UUID NOT NULL REFERENCES lesson_recipes(id),
  component_type      VARCHAR(20) NOT NULL CHECK (component_type IN ('MATERIAL','SEMI_FINISHED')),
  component_material_id UUID REFERENCES training_materials(id),
  component_semi_id     UUID REFERENCES training_semi_finished(id),
  quantity_per_student DECIMAL(10,4) NOT NULL,   -- lượng cần cho 1 học viên
  unit                VARCHAR(20) NOT NULL,
  waste_factor        DECIMAL(5,4) DEFAULT 0,
  notes               TEXT,
  tenant_id           UUID NOT NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT chk_recipe_component CHECK (
    (component_type = 'MATERIAL' AND component_material_id IS NOT NULL AND component_semi_id IS NULL) OR
    (component_type = 'SEMI_FINISHED' AND component_semi_id IS NOT NULL AND component_material_id IS NULL)
  )
);

CREATE TABLE lesson_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id          UUID,                         -- ref lms.classes nếu đã có
  recipe_id         UUID NOT NULL REFERENCES lesson_recipes(id),
  recipe_version    INT NOT NULL,
  session_date      DATE NOT NULL,
  session_number    INT,                          -- buổi thứ mấy trong khoá
  planned_student_count INT NOT NULL,
  actual_student_count  INT,
  pre_check_status  VARCHAR(20) DEFAULT 'PENDING'
    CHECK (pre_check_status IN ('PENDING','OK','ALERTS','BLOCKED')),
  pre_check_at      TIMESTAMPTZ,
  pre_check_report  JSONB,                        -- full report từ BOM engine
  status            VARCHAR(20) DEFAULT 'PLANNED'
    CHECK (status IN ('PLANNED','IN_PROGRESS','COMPLETED','CANCELLED')),
  total_planned_cost   DECIMAL(12,2),
  total_actual_cost    DECIMAL(12,2),
  instructor_id     UUID REFERENCES users(id),
  warehouse_id      UUID REFERENCES warehouses(id),
  tenant_id         UUID NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lesson_session_consumption (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id          UUID NOT NULL REFERENCES lesson_sessions(id),
  component_type      VARCHAR(20) NOT NULL CHECK (component_type IN ('MATERIAL','SEMI_FINISHED')),
  item_id             UUID NOT NULL,
  planned_qty         DECIMAL(10,4) NOT NULL,
  actual_qty          DECIMAL(10,4),
  unit                VARCHAR(20) NOT NULL,
  batch_codes_used    JSONB,  -- [{batch_code, qty_used, cost_per_unit}]
  cost_total          DECIMAL(12,2),
  tenant_id           UUID NOT NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE training_production_alerts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type      VARCHAR(30) NOT NULL
    CHECK (alert_type IN ('LOW_MATERIAL','LOW_SEMI_FINISHED','SEMI_PRODUCTION_NEEDED')),
  item_type       VARCHAR(20) CHECK (item_type IN ('MATERIAL','SEMI_FINISHED')),
  item_id         UUID NOT NULL,
  session_id      UUID REFERENCES lesson_sessions(id),
  shortage_qty    DECIMAL(10,4),
  unit            VARCHAR(20),
  resolved        BOOLEAN DEFAULT FALSE,
  resolved_at     TIMESTAMPTZ,
  resolved_by     UUID REFERENCES users(id),
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 5. Block D — Customer 360 (Ngày 4–5)

**Unified identity: 1 người có thể là Learner + Alumni + Supply Account + ERP User**

```sql
CREATE TABLE IF NOT EXISTS customers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name       VARCHAR(255) NOT NULL,
  phone           VARCHAR(20),
  email           VARCHAR(255),
  source          VARCHAR(50),                   -- REFERRAL | FACEBOOK | WALK_IN | ...
  referrer_id     UUID REFERENCES customers(id), -- người giới thiệu
  health_score    DECIMAL(5,2) DEFAULT 100,      -- 0-100
  lifetime_value  DECIMAL(14,2) DEFAULT 0,       -- tổng LTV tích luỹ
  tags            JSONB DEFAULT '[]',
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE UNIQUE INDEX idx_customers_phone ON customers(phone, tenant_id) WHERE deleted_at IS NULL;

CREATE TABLE customer_identities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  identity_type   VARCHAR(30) NOT NULL
    CHECK (identity_type IN ('LEARNER','ALUMNI','ERP_USER','SUPPLY_ACCOUNT','SAMPLE_RECIPIENT')),
  status          VARCHAR(20) DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE','INACTIVE','SUSPENDED')),
  metadata        JSONB DEFAULT '{}',            -- flexible per identity_type
  activated_at    TIMESTAMPTZ DEFAULT NOW(),
  deactivated_at  TIMESTAMPTZ,
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(customer_id, identity_type)
);

CREATE TABLE customer_learner_profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  identity_id     UUID REFERENCES customer_identities(id),
  class_id        UUID,                          -- ref lms.classes
  enrollment_date DATE,
  graduation_date DATE,
  final_score     DECIMAL(5,2),
  certificate_no  VARCHAR(50),
  status          VARCHAR(20) DEFAULT 'ENROLLED'
    CHECK (status IN ('ENROLLED','COMPLETED','DROPPED','ON_HOLD')),
  notes           TEXT,
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE customer_alumni_profiles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  identity_id     UUID REFERENCES customer_identities(id),
  graduated_from_class_id UUID,
  shop_name       VARCHAR(255),
  shop_address    TEXT,
  shop_type       VARCHAR(50),                   -- CAFE | TEA | MILK_TEA | MULTI | ...
  supply_tier     VARCHAR(10) DEFAULT 'PA-A'
    CHECK (supply_tier IN ('PA-A','PA-B','PA-C','PA-D')),
  monthly_gmv     DECIMAL(14,2) DEFAULT 0,       -- rolling 30-day GMV từ supply orders
  erp_status      VARCHAR(20) DEFAULT 'NONE'
    CHECK (erp_status IN ('NONE','TRIAL','ACTIVE','CHURNED')),
  health_score    DECIMAL(5,2) DEFAULT 100,
  last_order_at   TIMESTAMPTZ,
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE customer_ltv_snapshots (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  snapshot_date   DATE NOT NULL,
  ltv_training    DECIMAL(14,2) DEFAULT 0,
  ltv_supply      DECIMAL(14,2) DEFAULT 0,
  ltv_erp         DECIMAL(14,2) DEFAULT 0,
  ltv_total       DECIMAL(14,2) DEFAULT 0,
  health_score    DECIMAL(5,2),
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(customer_id, snapshot_date)
);

CREATE TABLE customer_interaction_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  interaction_type VARCHAR(50) NOT NULL,         -- CLASS_ENROLLED | GRADUATED | ORDER_PLACED | SAMPLE_RECEIVED | ...
  channel         VARCHAR(30),                   -- INSTORE | ONLINE | PHONE | EMAIL
  reference_id    UUID,                          -- polymorphic: order_id, class_id, ...
  reference_type  VARCHAR(50),
  notes           TEXT,
  actor_id        UUID REFERENCES users(id),
  occurred_at     TIMESTAMPTZ DEFAULT NOW(),
  tenant_id       UUID NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 6. Block E — Supply Tier (Ngày 5–6)

**4-tier pricing từ Nhà máy Vua An Toàn:**

```sql
CREATE TABLE supply_tier_configs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tier_code           VARCHAR(10) NOT NULL UNIQUE, -- PA-A, PA-B, PA-C, PA-D
  tier_name           VARCHAR(50) NOT NULL,
  min_monthly_gmv     DECIMAL(14,2) NOT NULL,       -- ngưỡng GMV tối thiểu (VND/tháng)
  max_monthly_gmv     DECIMAL(14,2),                -- null = không giới hạn trên
  discount_pct        DECIMAL(5,2) NOT NULL,         -- 0, 5, 10, 12-15
  services_included   JSONB DEFAULT '[]',            -- ["free_training","priority_support",...]
  description         TEXT,
  is_active           BOOLEAN DEFAULT TRUE,
  tenant_id           UUID NOT NULL,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Seed data mặc định
INSERT INTO supply_tier_configs (tier_code, tier_name, min_monthly_gmv, max_monthly_gmv, discount_pct, services_included, tenant_id)
VALUES
  ('PA-A', 'Khách lẻ',           0,          20000000,  0,    '["standard_support"]',                  '<tenant_id>'),
  ('PA-B', 'Đối tác nhỏ',        20000000,   50000000,  5,    '["priority_support","monthly_report"]', '<tenant_id>'),
  ('PA-C', 'Đối tác vừa',        50000000,   NULL,      10,   '["free_training","dedicated_support","monthly_report"]', '<tenant_id>'),
  ('PA-D', 'Nhượng quyền/Chuỗi', 0,          NULL,      13.5, '["franchise_kit","free_training","dedicated_support","co_marketing"]', '<tenant_id>');
-- PA-D: 12-15% tuỳ đàm phán, seed 13.5% làm default, override per-customer metadata

-- Trigger auto-upgrade tier khi monthly_gmv thay đổi
CREATE OR REPLACE FUNCTION fn_auto_assign_supply_tier()
RETURNS TRIGGER AS $$
BEGIN
  -- Chỉ áp dụng nếu không phải PA-D (PA-D do sales manual assign)
  IF NEW.supply_tier != 'PA-D' THEN
    SELECT tier_code INTO NEW.supply_tier
    FROM supply_tier_configs
    WHERE NEW.monthly_gmv >= min_monthly_gmv
      AND (max_monthly_gmv IS NULL OR NEW.monthly_gmv < max_monthly_gmv)
      AND tier_code != 'PA-D'
      AND is_active = TRUE
      AND tenant_id = NEW.tenant_id
    ORDER BY min_monthly_gmv DESC
    LIMIT 1;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_auto_supply_tier
  BEFORE UPDATE OF monthly_gmv ON customer_alumni_profiles
  FOR EACH ROW EXECUTE FUNCTION fn_auto_assign_supply_tier();
```

---

## 7. Block F — Training Disposal + Marketing Funnel (Ngày 6–7)

**ADR-003: 5 outlet disposal, 3 outlet cuối track conversion**

```sql
CREATE TABLE training_disposals (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type         VARCHAR(20) NOT NULL CHECK (item_type IN ('MATERIAL','SEMI_FINISHED')),
  item_id           UUID NOT NULL,
  batch_code        VARCHAR(50),
  quantity          DECIMAL(10,4) NOT NULL,
  unit              VARCHAR(20) NOT NULL,
  outlet_type       VARCHAR(30) NOT NULL
    CHECK (outlet_type IN ('WASTE_EXPIRED','STAFF_CONSUMPTION','STUDENT_TAKEHOME','CUSTOMER_SAMPLING','WORKSHOP_TASTING')),
  cost_total        DECIMAL(12,2),
  cost_alloc_training_pct DECIMAL(5,2) DEFAULT 100,  -- % charge vào chi phí training
  cost_alloc_marketing_pct DECIMAL(5,2) DEFAULT 0,   -- % charge vào marketing
  cost_alloc_staff_pct     DECIMAL(5,2) DEFAULT 0,
  reference_id      UUID,                            -- session_id / workshop_id / sample_id
  reference_type    VARCHAR(30),
  notes             TEXT,
  disposed_by       UUID REFERENCES users(id),
  disposed_at       TIMESTAMPTZ DEFAULT NOW(),
  tenant_id         UUID NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT chk_cost_alloc CHECK (
    cost_alloc_training_pct + cost_alloc_marketing_pct + cost_alloc_staff_pct = 100
  )
);

CREATE TABLE marketing_samples (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  disposal_id       UUID REFERENCES training_disposals(id),
  recipient_customer_id UUID REFERENCES customers(id),
  recipient_name    VARCHAR(255),
  recipient_phone   VARCHAR(20),
  sample_date       DATE NOT NULL,
  product_name      VARCHAR(255),
  conversion_n7     BOOLEAN,                     -- converted within 7 days?
  conversion_n30    BOOLEAN,
  conversion_n90    BOOLEAN,
  converted_at      TIMESTAMPTZ,
  converted_order_id UUID,
  notes             TEXT,
  tenant_id         UUID NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE marketing_workshops (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title             VARCHAR(255) NOT NULL,
  scheduled_at      TIMESTAMPTZ NOT NULL,
  venue             VARCHAR(255),
  max_attendees     INT,
  actual_attendees  INT,
  total_cost        DECIMAL(12,2),
  revenue_generated DECIMAL(12,2) DEFAULT 0,
  roi_pct           DECIMAL(7,2),               -- (revenue - cost) / cost * 100
  status            VARCHAR(20) DEFAULT 'PLANNED'
    CHECK (status IN ('PLANNED','COMPLETED','CANCELLED','ARCHIVED')),
  approved_by       UUID REFERENCES users(id),  -- NO hard delete, archive only
  tenant_id         UUID NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE workshop_attendances (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workshop_id       UUID NOT NULL REFERENCES marketing_workshops(id),
  customer_id       UUID REFERENCES customers(id),
  attendee_name     VARCHAR(255),
  attendee_phone    VARCHAR(20),
  checked_in        BOOLEAN DEFAULT FALSE,
  checked_in_at     TIMESTAMPTZ,
  conversion_status VARCHAR(20) DEFAULT 'PENDING'
    CHECK (conversion_status IN ('PENDING','CONVERTED','NOT_CONVERTED')),
  converted_at      TIMESTAMPTZ,
  converted_type    VARCHAR(30),                -- ENROLLED | SUPPLY_ORDER | ERP_TRIAL
  notes             TEXT,
  tenant_id         UUID NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 8. NestJS Module Structure

```
src/
  lms/
    training-inventory/
      training-materials.controller.ts
      training-materials.service.ts
      training-materials.repository.ts
      training-stock.controller.ts
      training-stock.service.ts
      training-semi-finished.controller.ts
      training-semi-finished.service.ts
      transfer-requests.controller.ts
      transfer-requests.service.ts
      training-inventory.module.ts
    training-recipe/
      lesson-recipes.controller.ts
      lesson-recipes.service.ts
      lesson-sessions.controller.ts
      lesson-sessions.service.ts
      bom-engine.service.ts          ← CORE logic
      pre-session-check.service.ts
      training-recipe.module.ts
    training-disposal/
      training-disposals.controller.ts
      training-disposals.service.ts
      marketing-funnel.controller.ts
      marketing-funnel.service.ts
      training-disposal.module.ts
    lms.module.ts
  customers/
    customer-360.controller.ts
    customer-360.service.ts
    customer-identities.service.ts
    alumni-profiles.service.ts
    ltv-snapshot.service.ts
    customers.module.ts
  supply/
    supply-tiers.controller.ts
    supply-tiers.service.ts
    supply-catalog.controller.ts
    supply.module.ts
```

---

## 9. BOM Engine — Core Algorithm

File: `src/lms/training-recipe/bom-engine.service.ts`

```typescript
interface ExplodedBOM {
  materials: Array<{ id: string; qty: number; unit: string }>;
  semiFinished: Array<{ id: string; qty: number; unit: string }>;
}

interface PreCheckReport {
  sessionId: string;
  required: ExplodedBOM;
  alerts: Array<{ type: string; itemId: string; shortage: number; unit: string }>;
  status: 'OK' | 'ALERTS' | 'BLOCKED';
}

// ---- PRE-SESSION CHECK ----
async runPreSessionCheck(sessionId: string): Promise<PreCheckReport> {
  const session = await this.sessionsRepo.findById(sessionId);
  const recipe   = await this.recipesRepo.findByIdAndVersion(session.recipeId, session.recipeVersion);

  // Explode BOM đệ quy: SEMI_FINISHED cũng có BOM riêng (N-level)
  const required = await this.explodeBOM(recipe.id, session.plannedStudentCount);
  // Kết quả đã flatten về materials + semiFinished tổng hợp

  const alerts = [];

  // 1. Check semi-finished (FIFO sorted by expires_at ASC)
  for (const sf of required.semiFinished) {
    const available = await this.sfStockRepo.getAvailableQty(sf.id);  // sum FIFO
    const shortage  = sf.qty - available;
    if (shortage > 0) {
      // Thử auto-produce: check raw material đủ không
      const canProduce = await this.checkCanProduceSemi(sf.id, shortage);
      if (canProduce.ok) {
        await this.createProductionBatch(sf.id, shortage, session.warehouseId);
      } else {
        alerts.push({ type: 'SEMI_PRODUCTION_NEEDED', itemId: sf.id, shortage, unit: sf.unit });
        if (canProduce.materialShortages.length > 0) {
          alerts.push(...canProduce.materialShortages.map(m => ({
            type: 'LOW_MATERIAL', itemId: m.id, shortage: m.shortage, unit: m.unit
          })));
        }
      }
    }
  }

  // 2. Check raw materials (FIFO sorted by expires_at ASC)
  for (const mat of required.materials) {
    const available = await this.stockRepo.getAvailableQty(mat.id);
    if (available < mat.qty) {
      alerts.push({ type: 'LOW_MATERIAL', itemId: mat.id, shortage: mat.qty - available, unit: mat.unit });
    }
  }

  const status = alerts.length === 0 ? 'OK'
    : alerts.some(a => a.type === 'LOW_MATERIAL') ? 'BLOCKED'
    : 'ALERTS';

  // Persist pre-check result vào lesson_sessions
  await this.sessionsRepo.savePreCheck(sessionId, { required, alerts, status });

  return { sessionId, required, alerts, status };
}

// ---- EXECUTE CONSUMPTION (sau buổi học) ----
async executeConsumption(sessionId: string, actualStudentCount: number): Promise<void> {
  const session = await this.sessionsRepo.findById(sessionId);

  // Scale planned qty theo actual / planned ratio nếu khác
  const scale = actualStudentCount / session.plannedStudentCount;
  const consumptions = await this.consumptionRepo.getPlanned(sessionId);

  for (const item of consumptions) {
    const scaledQty = item.plannedQty * scale;

    // FIFO deduction: trừ từ batch cũ nhất (expires_at ASC)
    const batchesUsed = await this.deductFIFO(item.componentType, item.itemId, scaledQty);

    await this.consumptionRepo.logActual(sessionId, {
      ...item,
      actualQty: scaledQty,
      batchCodesUsed: batchesUsed,  // [{batch_code, qty_used, cost_per_unit}]
      costTotal: batchesUsed.reduce((s, b) => s + b.qty_used * b.cost_per_unit, 0),
    });
  }

  // Roll up cost vào lesson_sessions.total_actual_cost
  await this.sessionsRepo.recalcCost(sessionId);
}

// ---- PRIVATE: Explode BOM đệ quy ----
private async explodeBOM(
  recipeId: string,
  studentCount: number,
  depth = 0
): Promise<ExplodedBOM> {
  if (depth > 10) throw new Error('BOM depth exceeded 10 levels — circular reference?');

  const bom = await this.bomRepo.findByRecipe(recipeId);
  const result: ExplodedBOM = { materials: [], semiFinished: [] };

  for (const line of bom) {
    const baseQty = line.quantityPerStudent * studentCount * (1 + line.wasteFactor);

    if (line.componentType === 'MATERIAL') {
      result.materials.push({ id: line.componentMaterialId, qty: baseQty, unit: line.unit });
    } else {
      // SEMI_FINISHED: explode BOM của nó, cộng dồn nguyên liệu
      const sfBom = await this.explodeSFBOM(line.componentSemiId, baseQty, depth + 1);
      mergeIntoResult(result, sfBom);
      result.semiFinished.push({ id: line.componentSemiId, qty: baseQty, unit: line.unit });
    }
  }

  return result;
}
```

---

## 10. API Endpoints — Sprint 4

| Method | Path | Mô tả | Permission |
|--------|------|-------|------------|
| GET | /lms/training-materials | List NL thô | lms.training.material.list |
| POST | /lms/training-materials | Tạo NL mới | lms.training.material.create |
| PATCH | /lms/training-materials/:id | Update NL | lms.training.material.update |
| GET | /lms/training-stock/:materialId | Stock batches (FIFO view) | lms.training.stock.read |
| POST | /lms/training-stock/receive | Nhập kho (tạo batch mới) | lms.training.stock.adjust |
| GET | /lms/semi-finished | List BTP training | lms.training.semi_finished.list |
| POST | /lms/semi-finished | Tạo BTP | lms.training.semi_finished.create |
| POST | /lms/semi-finished/:id/produce | Sản xuất 1 mẻ | lms.training.semi_finished.produce |
| GET | /lms/lesson-recipes | List recipes | lms.training.recipe.list |
| POST | /lms/lesson-recipes | Tạo recipe | lms.training.recipe.create |
| POST | /lms/lesson-recipes/:id/versions | Tạo version mới | lms.training.recipe.version_control |
| GET | /lms/lesson-sessions/:id/pre-check | Chạy BOM pre-check | lms.training.consumption.read |
| POST | /lms/lesson-sessions/:id/consume | Log consumption sau buổi | lms.training.consumption.create |
| POST | /lms/training-transfers | Tạo cross-kho transfer request | lms.training.stock.transfer |
| PATCH | /lms/training-transfers/:id/approve | Approve transfer | lms.training.stock.transfer |
| GET | /customers/:id/360 | Full Customer 360 profile | customer.read |
| POST | /customers/:id/graduate | Mark graduate → tạo alumni_profile | customer.update |
| GET | /supply/tiers | Danh sách tier configs | supply.tier.read |
| GET | /supply/tiers/my | Tier của alumni hiện tại | supply.tier.read |
| POST | /lms/training-disposals | Log disposal | lms.training.disposal.create |
| POST | /marketing/workshops | Tạo workshop | marketing.workshop.create |
| POST | /marketing/workshops/:id/attend | Check-in attendee | marketing.workshop.attendance.manage |

---

## 11. Migration Script Order

Chạy theo thứ tự dependency:

```
1.  alter_warehouses_add_type.sql
2.  create_training_materials.sql
3.  create_training_stock.sql
4.  create_training_semi_finished.sql
5.  create_training_semi_finished_stock.sql
6.  create_training_semi_finished_bom.sql
7.  create_training_production_batches.sql
8.  create_lesson_recipes.sql
9.  create_lesson_recipe_bom.sql
10. create_lesson_sessions.sql
11. create_lesson_session_consumption.sql
12. create_training_production_alerts.sql
13. create_training_transfer_requests.sql
14. create_customers.sql                     ← skip nếu đã có
15. create_customer_identities.sql
16. create_customer_learner_profiles.sql
17. create_customer_alumni_profiles.sql
18. create_supply_tier_configs.sql
19. create_training_disposals.sql
20. create_marketing_samples.sql
21. create_marketing_workshops.sql
22. create_workshop_attendances.sql
23. create_customer_ltv_snapshots.sql
24. create_customer_interaction_logs.sql
25. seed_supply_tier_configs.sql             ← PA-A/B/C/D data
26. seed_rbac_lms_permissions.sql            ← 35 permissions + 3 roles mới
```

---

## 12. ANTIGRAV-001 Permission Patch — 35 Permissions

C1 merge vào RBAC seed file hiện tại:

```typescript
// lms.training.material.*
'lms.training.material.create', 'lms.training.material.read', 'lms.training.material.update',
'lms.training.material.delete', 'lms.training.material.list', 'lms.training.material.import',
'lms.training.material.export', 'lms.training.material.adjust', 'lms.training.material.transfer',

// lms.training.semi_finished.*
'lms.training.semi_finished.create', 'lms.training.semi_finished.read',
'lms.training.semi_finished.update', 'lms.training.semi_finished.list',
'lms.training.semi_finished.produce', 'lms.training.semi_finished.adjust',

// lms.training.recipe.*
'lms.training.recipe.create', 'lms.training.recipe.read', 'lms.training.recipe.update',
'lms.training.recipe.list', 'lms.training.recipe.version_control', 'lms.training.recipe.approve',

// lms.training.stock.*
'lms.training.stock.read', 'lms.training.stock.adjust', 'lms.training.stock.transfer',
'lms.training.stock.list',

// lms.training.consumption.*
'lms.training.consumption.create', 'lms.training.consumption.read', 'lms.training.consumption.list',

// lms.training.production.*
'lms.training.production.create', 'lms.training.production.read',
'lms.training.production.update', 'lms.training.production.list',

// lms.training.disposal.*
'lms.training.disposal.create', 'lms.training.disposal.read',
'lms.training.disposal.list', 'lms.training.disposal.update',

// marketing.*
'marketing.workshop.create', 'marketing.workshop.read', 'marketing.workshop.list',
'marketing.workshop.update', 'marketing.workshop.attendance.manage',
'marketing.sample.create', 'marketing.sample.read',
'marketing.sample.list', 'marketing.sample.conversion.update',
```

**3 Roles mới cần seed:**

| Role | Permissions |
|------|-------------|
| `TRAINING_WAREHOUSE_KEEPER` | lms.training.material.*, lms.training.stock.*, lms.training.transfer.* |
| `TRAINING_INSTRUCTOR` | lms.training.recipe.*, lms.training.consumption.*, lms.training.stock.read/list |
| `TRAINING_PRODUCER` | lms.training.semi_finished.produce, lms.training.production.*, lms.training.stock.adjust |

---

## 13. Definition of Done — Sprint 4

C5 sẽ verify các điều kiện sau trước khi sign-off:

- [ ] Training material CRUD hoạt động, SKU format TRN-XXXX enforce (constraint DB)
- [ ] BOM explode 1 recipe test với 5 học viên → số lượng NL đúng × 5
- [ ] Pre-session check tạo alert đúng khi stock < required
- [ ] FIFO deduction: batch cũ nhất (expires_at ASC) bị trừ trước
- [ ] `batch_codes_used` JSONB được log vào `lesson_session_consumption`
- [ ] Customer graduate → `customer_alumni_profiles` tự tạo, `customer_identities` updated ALUMNI
- [ ] Supply tier auto-assign trigger chạy đúng khi `monthly_gmv` update
- [ ] Transfer cross-kho KHÔNG auto (status PENDING, cần PATCH approve)
- [ ] Cost report training không lẫn vào COGS thương mại (warehouse_type TRAINING tách biệt)
- [ ] 35 permissions seed thành công, 3 roles mới gán đúng permission set

---

## 14. Dependency & Blocker

| Blocker | Cần từ | Status | C1 có thể start không? |
|---------|--------|--------|------------------------|
| ANTIGRAV-001 merge 35 perm | Opus review → C1 merge | HOLD, chờ Opus duyệt | YES — schema trước, permissions sau |
| Letri Vision Call 8 câu | Letri align | HOLD | YES — implement theo spec hiện tại |
| pgvector install | C6 maintenance | Parallel | YES — không block schema |
| C4 training cost allocation rule | C4 define | Pending | YES — hardcode 50/50 trước, refactor sau |

---

## 15. C5 ↔ C1 Communication Protocol

- Conflict schema → C1 tag `[C1-XXX HỎI C5]` trong TASK_LOG.md
- Architecture decision → C5 escalate `[C5-XXX HỎI OPUS]` trong TASK_LOG.md
- C8 sẽ viết integration test sau khi C1 xong schema + API
- C5 KHÔNG tự code backend — chỉ spec, verify DoD, và escalate conflict

**Ưu tiên implement theo thứ tự Block A → B → C → D (core flow), Block E → F có thể song song sau ngày 4.**
