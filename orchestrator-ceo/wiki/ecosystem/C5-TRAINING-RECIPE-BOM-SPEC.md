# C5-TRAINING-RECIPE-BOM-SPEC — Multi-level BOM cho Training F&B

**Owner:** C5 CEO People & Ecosystem  
**Version:** 1.0  
**Date:** 2026-04-21  
**Status:** APPROVED (ADR-002)  
**Liên quan:** C1 (implement BE), C4 (Training Cost Analytics), C9 (UI flow)

---

## 1. Overview — Tại sao cần Multi-level BOM?

Hệ thống GAS cũ dùng CongThuc 1 cấp: Món → danh sách NL/BTP phẳng. Cách này thiếu sót nghiêm trọng khi scale:

**Vấn đề với BOM 1 cấp:**
- Bán thành phẩm (Vanilla Syrup, Caramel Sauce) xuất hiện lặp lại ở nhiều công thức → không tái sử dụng được, sao chép dữ liệu
- Không track được shelf life của BTP riêng → không biết BTP nào sắp hết hạn trước session
- Cost rollup sai: chi phí sản xuất BTP bị tính thủ công, không tự động
- Không biết cần sản xuất bao nhiêu BTP trước buổi học

**Giải pháp 3 level:**

| Level | Loại | Prefix | Vai trò |
|-------|------|--------|---------|
| Level 2 | Nguyên liệu thô | `TRN-*` | Mua từ NCC, có batch + shelf life |
| Level 1 | Bán thành phẩm training | `TRN-SF-*` | Sản xuất nội bộ, có stock riêng, shelf life riêng |
| Level 0 | Món dạy học / Recipe | `RCP-*` | Công thức hoàn chỉnh cho buổi học |

**Lợi ích:**
- BTP được tái sử dụng nhiều recipe → cập nhật 1 chỗ, phản ánh toàn bộ
- Shelf life mỗi level được track độc lập → FIFO chính xác
- Cost rollup tự động từ NL → BTP → Recipe → Session
- Auto-trigger production batch BTP trước session nếu thiếu

---

## 2. BOM Architecture Diagram

```
LEVEL 2 — NGUYÊN LIỆU THÔ (training_materials)
┌─────────────────┐  ┌──────────────────┐  ┌───────────────┐  ┌────────────────┐
│ TRN-001         │  │ TRN-002          │  │ TRN-003       │  │ TRN-004        │
│ Espresso Blend  │  │ Whole Milk       │  │ Sugar         │  │ Vanilla Extract│
└────────┬────────┘  └────────┬─────────┘  └───────┬───────┘  └───────┬────────┘
         │                   │                     │                  │
         ▼                   ▼                     ▼                  ▼
LEVEL 1 — BÁN THÀNH PHẨM TRAINING (training_semi_finished)
┌──────────────────────────────────────┐  ┌─────────────────────────────────────┐
│ TRN-SF-001 Vanilla Syrup             │  │ TRN-SF-002 Caramel Sauce            │
│ Input: TRN-003 Sugar + TRN-004       │  │ Input: TRN-003 Sugar + TRN-002 Milk │
│ shelf_life: 7 ngày                   │  │ shelf_life: 5 ngày                  │
└───────────────────┬──────────────────┘  └──────────────────┬──────────────────┘
                    │                                         │
                    ▼                                         ▼
LEVEL 0 — RECIPE / MÓN DẠY HỌC (lesson_recipe)
┌─────────────────────────────────────┐  ┌──────────────────────────────────────┐
│ RCP-001 Vanilla Latte               │  │ RCP-002 Caramel Macchiato            │
│ BOM: TRN-001 + TRN-002 +            │  │ BOM: TRN-001 + TRN-002 +             │
│      TRN-SF-001                     │  │      TRN-SF-001 + TRN-SF-002         │
└─────────────────────────────────────┘  └──────────────────────────────────────┘
```

**Nested BTP (N-level):** TRN-SF-002 có thể dùng TRN-SF-001 làm input → hỗ trợ đệ quy tùy ý độ sâu.

---

## 3. Full Schema (PostgreSQL-style)

### 3.1 lesson_recipe — Món dạy học

```sql
CREATE TABLE lesson_recipe (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku                 varchar(50) UNIQUE NOT NULL,          -- RCP-001, RCP-002, ...
  name                varchar(255) NOT NULL,
  category            varchar(100),                         -- Coffee, Tea, Pastry, ...
  description         text,
  difficulty_level    varchar(20) CHECK (difficulty_level IN ('BASIC','INTERMEDIATE','ADVANCED')),
  serving_size_ml     integer,                              -- khối lượng 1 phần
  demo_time_minutes   integer,                              -- thời gian demo thực hành
  
  -- Version control
  version             integer NOT NULL DEFAULT 1,
  is_current_version  boolean NOT NULL DEFAULT true,
  parent_version_id   uuid REFERENCES lesson_recipe(id),   -- FK tự trỏ
  
  -- Approval flow
  created_by          uuid NOT NULL REFERENCES users(id),
  approved_by         uuid REFERENCES users(id),
  status              varchar(20) CHECK (status IN ('DRAFT','ACTIVE','RETIRED')) DEFAULT 'DRAFT',
  
  tenant_id           uuid NOT NULL,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now()
);

CREATE INDEX idx_lesson_recipe_sku ON lesson_recipe(sku);
CREATE INDEX idx_lesson_recipe_current ON lesson_recipe(is_current_version) WHERE is_current_version = true;
```

### 3.2 lesson_recipe_bom — Công thức món dạy học

```sql
CREATE TABLE lesson_recipe_bom (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id                 uuid NOT NULL REFERENCES lesson_recipe(id),
  version                   integer NOT NULL,               -- snapshot version tại thời điểm tạo
  
  -- Component (chỉ 1 trong 2 cột được điền)
  component_type            varchar(20) CHECK (component_type IN ('MATERIAL','SEMI_FINISHED')),
  training_material_id      uuid REFERENCES training_materials(id),    -- nullable
  training_semi_finished_id uuid REFERENCES training_semi_finished(id), -- nullable
  
  quantity_per_serving      decimal(10,4) NOT NULL,          -- qty cho 1 học viên / 1 serving
  unit                      varchar(20) NOT NULL,            -- ml, g, pcs, ...
  waste_factor              decimal(5,4) DEFAULT 1.05,       -- 1.05 = 5% hao phí
  notes                     varchar(500),
  sequence_order            integer,                         -- thứ tự thực hiện

  CONSTRAINT chk_bom_component CHECK (
    (component_type = 'MATERIAL'      AND training_material_id IS NOT NULL AND training_semi_finished_id IS NULL) OR
    (component_type = 'SEMI_FINISHED' AND training_semi_finished_id IS NOT NULL AND training_material_id IS NULL)
  )
);

CREATE INDEX idx_recipe_bom_recipe ON lesson_recipe_bom(recipe_id, version);
```

### 3.3 training_semi_finished_bom — Công thức BTP (N-level nested)

```sql
CREATE TABLE training_semi_finished_bom (
  id                          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  semi_finished_id            uuid NOT NULL REFERENCES training_semi_finished(id),
  
  -- Component (chỉ 1 trong 2)
  component_type              varchar(20) CHECK (component_type IN ('MATERIAL','SEMI_FINISHED')),
  training_material_id        uuid REFERENCES training_materials(id),
  child_semi_finished_id      uuid REFERENCES training_semi_finished(id), -- nested BTP

  quantity_per_output_unit    decimal(10,4) NOT NULL,        -- qty để sản xuất 1 đơn vị BTP đầu ra
  unit                        varchar(20) NOT NULL,
  waste_factor                decimal(5,4) DEFAULT 1.05,
  notes                       varchar(500),

  CONSTRAINT chk_semi_bom_component CHECK (
    (component_type = 'MATERIAL'      AND training_material_id IS NOT NULL AND child_semi_finished_id IS NULL) OR
    (component_type = 'SEMI_FINISHED' AND child_semi_finished_id IS NOT NULL AND training_material_id IS NULL)
  ),
  -- Tránh self-reference vòng lặp
  CONSTRAINT chk_no_self_ref CHECK (child_semi_finished_id != semi_finished_id)
);
```

### 3.4 lesson_session — Buổi học thực hành

```sql
CREATE TABLE lesson_session (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id              uuid NOT NULL REFERENCES training_class(id),
  recipe_id             uuid NOT NULL REFERENCES lesson_recipe(id),
  recipe_version        integer NOT NULL,                    -- snapshot version khi tạo session

  scheduled_date        date NOT NULL,
  scheduled_time        time NOT NULL,
  student_count         integer NOT NULL,                    -- dự kiến
  actual_student_count  integer,                             -- thực tế (điền sau session)
  instructor_id         uuid REFERENCES users(id),

  status                varchar(20) CHECK (status IN (
                          'PLANNED','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED'
                        )) DEFAULT 'PLANNED',

  -- Pre-check tracking
  pre_check_done_at     timestamptz,
  pre_check_by          uuid REFERENCES users(id),

  -- Post-session cost
  consumption_logged_at timestamptz,
  total_material_cost   decimal(15,2),
  total_session_cost    decimal(15,2),
  cost_per_student      decimal(10,2),

  notes                 text,
  tenant_id             uuid NOT NULL,
  created_at            timestamptz DEFAULT now(),
  updated_at            timestamptz DEFAULT now()
);
```

### 3.5 lesson_session_consumption — Log tiêu hao thực tế

```sql
CREATE TABLE lesson_session_consumption (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id                uuid NOT NULL REFERENCES lesson_session(id),

  component_type            varchar(20) CHECK (component_type IN ('MATERIAL','SEMI_FINISHED')),
  training_material_id      uuid REFERENCES training_materials(id),
  training_semi_finished_id uuid REFERENCES training_semi_finished(id),

  planned_quantity          decimal(10,4) NOT NULL,
  actual_quantity           decimal(10,4),
  unit                      varchar(20) NOT NULL,

  -- FIFO audit trail
  batch_codes_used          jsonb,
  -- Format: [{"batch_code":"B-2026-001","qty":200,"expires_at":"2026-04-28"},...]

  variance                  decimal(10,4),                   -- actual - planned
  variance_reason           varchar(500),

  consumed_at               timestamptz,
  logged_by                 uuid REFERENCES users(id)
);

CREATE INDEX idx_consumption_session ON lesson_session_consumption(session_id);
```

### 3.6 training_production_alert — Alert thiếu nguyên liệu trước session

```sql
CREATE TABLE training_production_alert (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id          uuid NOT NULL REFERENCES lesson_session(id),

  alert_type          varchar(50) CHECK (alert_type IN (
                        'LOW_MATERIAL','LOW_SEMI_FINISHED','SEMI_PRODUCTION_NEEDED'
                      )),
  item_type           varchar(20) CHECK (item_type IN ('MATERIAL','SEMI_FINISHED')),
  item_id             uuid NOT NULL,
  item_name           varchar(255) NOT NULL,

  required_quantity   decimal(10,4) NOT NULL,
  available_quantity  decimal(10,4) NOT NULL,
  shortage_quantity   decimal(10,4) NOT NULL,
  unit                varchar(20) NOT NULL,

  suggested_action    varchar(30) CHECK (suggested_action IN (
                        'PRODUCE_BATCH','PURCHASE_PO','TRANSFER_REQUEST'
                      )),

  status              varchar(20) CHECK (status IN (
                        'OPEN','ACKNOWLEDGED','RESOLVED','IGNORED'
                      )) DEFAULT 'OPEN',

  created_at          timestamptz DEFAULT now(),
  resolved_at         timestamptz,
  tenant_id           uuid NOT NULL
);

CREATE INDEX idx_alert_session ON training_production_alert(session_id, status);
```

---

## 4. Auto-deduction Engine — Pseudo-code

Thuật toán chạy trước mỗi buổi học (trigger khi status chuyển PLANNED → CONFIRMED).

```
FUNCTION runPreSessionCheck(session_id):
  session   = DB.getSession(session_id)
  recipe    = DB.getRecipe(session.recipe_id, version = session.recipe_version)
  qty_multi = session.student_count

  // === BƯỚC 1: Explode BOM top-down ===
  required = explodeBOM(recipe.bom, qty_multi)
  // Kết quả: { materials: [{id, qty_needed}], semi_finished: [{id, qty_needed}] }

  alerts = []

  // === BƯỚC 2: Kiểm tra BTP trước ===
  FOR EACH sf IN required.semi_finished:
    available = DB.getSemiStock(sf.id, order_by = expires_at ASC)  // FIFO
    shortage  = sf.qty_needed - available

    IF shortage > 0:
      // Thử explode BOM của BTP này để xem có sản xuất được không
      sf_bom      = DB.getSemiBOM(sf.id)
      material_ok = true

      FOR EACH sf_mat IN explodeSemiBOM(sf_bom, qty = shortage):
        mat_available = DB.getMaterialStock(sf_mat.id, FIFO)
        IF mat_available < sf_mat.qty_needed:
          alerts.append(Alert(
            type    = LOW_MATERIAL,
            item    = sf_mat,
            shortage = sf_mat.qty_needed - mat_available,
            action  = PURCHASE_PO
          ))
          material_ok = false

      IF material_ok:
        batch = DB.createProductionBatch(semi_finished_id = sf.id, qty = shortage)
        alerts.append(Alert(type = SEMI_PRODUCTION_NEEDED, action = PRODUCE_BATCH, batch = batch))
      ELSE:
        alerts.append(Alert(type = LOW_SEMI_FINISHED, shortage = shortage, action = PRODUCE_BATCH))

  // === BƯỚC 3: Kiểm tra NL thô ===
  FOR EACH mat IN required.materials:
    available = DB.getMaterialStock(mat.id, FIFO)
    IF available < mat.qty_needed:
      alerts.append(Alert(
        type    = LOW_MATERIAL,
        item    = mat,
        shortage = mat.qty_needed - available,
        action  = PURCHASE_PO
      ))

  // === BƯỚC 4: Lưu alerts + update session ===
  DB.saveAlerts(session_id, alerts)
  DB.updateSession(session_id, pre_check_done_at = NOW(), pre_check_by = current_user)

  RETURN PreCheckReport { session_id, alerts, is_ready = (alerts.OPEN.count == 0) }


FUNCTION explodeBOM(bom_list, multiplier):
  result = { materials: {}, semi_finished: {} }

  FOR EACH item IN bom_list:
    effective_qty = item.quantity_per_serving × multiplier × item.waste_factor

    IF item.component_type == 'MATERIAL':
      result.materials[item.training_material_id] += effective_qty
    ELSE:  // SEMI_FINISHED
      result.semi_finished[item.training_semi_finished_id] += effective_qty
      // Đệ quy: explode tiếp BOM của BTP này
      child_bom = DB.getSemiBOM(item.training_semi_finished_id)
      child_req  = explodeSemiBOM(child_bom, effective_qty)
      MERGE child_req INTO result.materials

  RETURN result


FUNCTION executeSessionConsumption(session_id):
  session = DB.getSession(session_id)
  planned = DB.getPlannedConsumption(session_id)  // từ explodeBOM × actual_student_count

  FOR EACH item IN planned:
    batches_used = []
    remaining    = item.planned_quantity

    // FIFO deduction
    FOR EACH batch IN DB.getBatchesFIFO(item.id, order = expires_at ASC):
      IF remaining <= 0: BREAK
      deduct    = MIN(batch.available_qty, remaining)
      batch.available_qty -= deduct
      remaining           -= deduct
      batches_used.append({ batch_code: batch.code, qty: deduct, expires_at: batch.expires_at })
      DB.updateBatch(batch)

    DB.logConsumption(
      session_id       = session_id,
      item             = item,
      actual_quantity  = item.planned_quantity - remaining,  // thực tế đã trừ được
      batch_codes_used = batches_used
    )

  calculateSessionCost(session_id)
  DB.updateSession(session_id, status = COMPLETED, consumption_logged_at = NOW())


FUNCTION calculateSessionCost(session_id):
  consumptions = DB.getConsumptions(session_id)
  total_cost   = 0

  FOR EACH c IN consumptions:
    IF c.component_type == 'MATERIAL':
      unit_cost   = DB.getMaterialCost(c.training_material_id)
      total_cost += unit_cost × c.actual_quantity
    ELSE:
      standard_cost = DB.getSemiStandardCost(c.training_semi_finished_id)
      total_cost   += standard_cost × c.actual_quantity

  student_count = DB.getSession(session_id).actual_student_count
  DB.updateSession(session_id,
    total_material_cost = total_cost,
    total_session_cost  = total_cost,
    cost_per_student    = total_cost / student_count
  )
```

---

## 5. Cost Rollup Logic

### 5.1 Semi-finished standard cost

Tính mỗi khi BOM của BTP thay đổi (trigger re-calculate):

```
semi.standard_cost = 
  Σ ( material.unit_cost × qty_per_output_unit × waste_factor )   -- nguyên liệu thô
+ Σ ( child_semi.standard_cost × qty_per_output_unit × waste_factor )  -- BTP con (nested)
+ labor_cost_per_batch / output_qty_per_batch                     -- chi phí nhân công phân bổ
```

Ví dụ Vanilla Syrup (output: 1 liter):
```
TRN-003 Sugar:       50g × 1.02 waste × 0.0002 USD/g = 0.0102 USD
TRN-004 Vanilla:     10ml × 1.01 waste × 0.05 USD/ml = 0.505 USD
Labor:               15,000 VND / 10 liters = 1,500 VND/liter
→ standard_cost/liter ≈ 14,800 VND + 1,500 VND = 16,300 VND
```

### 5.2 Recipe cost per serving

```
recipe.cost_per_serving = 
  Σ ( material.unit_cost × quantity_per_serving × waste_factor )
+ Σ ( semi.standard_cost × quantity_per_serving × waste_factor )
```

### 5.3 Session total cost

```
session.total_session_cost = recipe.cost_per_serving × actual_student_count
session.cost_per_student   = total_session_cost / actual_student_count
```

**Quan trọng:** Training cost KHÔNG được cộng vào COGS thương mại. Hạch toán riêng vào cost center Training (C4 quản lý).

---

## 6. Version Control Flow

```
[Chef/Instructor]
       │
       ▼
  Tạo recipe mới hoặc COPY từ version hiện tại
  → status = DRAFT, version = N+1, is_current_version = false
       │
       ▼
  Chỉnh sửa ingredients / qty / waste_factor
       │
       ▼
  Submit approve → Notification đến Training Manager
       │
       ▼
  [Training Manager approve]
       │
       ├── REJECT → feedback, chef chỉnh sửa lại
       │
       └── APPROVE
             │
             ▼
         Old version:
           is_current_version = false
           status = ARCHIVED
             │
         New version:
           is_current_version = true
           status = ACTIVE
             │
             ▼
         Sessions đã tồn tại:
           Giữ nguyên recipe_version cũ (snapshot)
           KHÔNG bị ảnh hưởng bởi version mới
             │
         Sessions mới sau approve:
           Tự động dùng current version
```

**Snapshot tại session creation:**
- `lesson_session.recipe_version` ghi lại version tại thời điểm tạo
- `lesson_recipe_bom.version` map 1-1 với `lesson_recipe.version`
- Truy vấn BOM của session cũ: `WHERE recipe_id = X AND version = session.recipe_version`

---

## 7. FIFO Deduction Logic

**Mục tiêu:** Ưu tiên tiêu thụ batch gần hết hạn nhất → giảm waste.

```
Algorithm FIFO_DEDUCT(item_id, quantity_needed):

  1. Lấy tất cả batch còn hàng của item_id
     ORDER BY expires_at ASC  ← batch sắp hết hạn trước lên đầu
     WHERE available_qty > 0 AND status = 'AVAILABLE'

  2. remaining = quantity_needed
     batches_used = []

  3. FOR EACH batch IN sorted_batches:
       IF remaining <= 0: BREAK

       deduct = MIN(batch.available_qty, remaining)
       
       batch.available_qty -= deduct
       IF batch.available_qty == 0:
         batch.status = 'EXHAUSTED'
       
       remaining -= deduct
       batches_used.append({
         batch_code : batch.batch_code,
         quantity   : deduct,
         expires_at : batch.expires_at,
         deducted_at: NOW()
       })
       
       DB.save(batch)

  4. IF remaining > 0:
       // Không đủ stock → đã bị alert ở pre-check
       // Vẫn log partial consumption, ghi variance
       
  5. RETURN batches_used  → lưu vào consumption.batch_codes_used (jsonb)
```

**Audit trail:** `batch_codes_used` jsonb trong `lesson_session_consumption` cho phép truy vết ngược: batch nào được dùng trong session nào, khi nào, bao nhiêu.

---

## 8. Integration với Giáo Án GAS Legacy

| GAS Field | Bảng mới | Cột mới | Ghi chú migration |
|-----------|----------|---------|-------------------|
| `CongThuc.Mã CT` | `lesson_recipe_bom` | `id` | Mỗi dòng CongThuc = 1 row BOM |
| `CongThuc.Mã Món` | `lesson_recipe` | `sku` (RCP-*) | Map 1-1 |
| `CongThuc.Loại (NL/BTP)` | `lesson_recipe_bom` | `component_type` | NL→MATERIAL, BTP→SEMI_FINISHED |
| `CongThuc.Mã (NL hoặc BTP)` | `lesson_recipe_bom` | `training_material_id` hoặc `training_semi_finished_id` | FK tương ứng |
| `CongThuc.SL` | `lesson_recipe_bom` | `quantity_per_serving` | Chia student_count nếu GAS ghi tổng |
| `CongThuc.ĐV` | `lesson_recipe_bom` | `unit` | |
| `GiaoAn.Mã GA` | `lesson_session` | `id` | |
| `GiaoAn.Mã KH` | `lesson_session` | `class_id` | FK training_class |
| `GiaoAn.Buổi` | `lesson_session` | `scheduled_date` | |
| `GiaoAn.Mã Món` | `lesson_session` | `recipe_id` | FK lesson_recipe |
| `BanThanhPham.Mã BTP` | `training_semi_finished` | `sku` (TRN-SF-*) | |
| `BanThanhPham.Thành Phần JSON` | `training_semi_finished_bom` | multiple rows | Normalize JSON → rows |
| `BanThanhPham.Giá Vốn/ĐV` | `training_semi_finished` | `standard_cost` | Auto-compute sau migration |
| `NguyenLieu.Mã NL` | `training_materials` | `sku` (TRN-*) | |
| `NguyenLieu.Giá Nhập` | `training_materials` | `unit_cost` | |

**Migration script order:**
1. `training_materials` ← từ `NguyenLieu`
2. `training_semi_finished` ← từ `BanThanhPham` (header)
3. `training_semi_finished_bom` ← từ `BanThanhPham.Thành Phần JSON` (normalize)
4. `lesson_recipe` ← từ `CongThuc` (distinct Mã Món)
5. `lesson_recipe_bom` ← từ `CongThuc` (dòng chi tiết)
6. `lesson_session` ← từ `GiaoAn`

---

## 9. Reporting

### 9.1 Session Cost Report

**Query mẫu:**
```sql
SELECT
  ls.scheduled_date,
  tc.name AS class_name,
  lr.name AS recipe_name,
  lr.version AS recipe_version,
  ls.actual_student_count,
  ls.total_session_cost,
  ls.cost_per_student
FROM lesson_session ls
JOIN training_class tc ON tc.id = ls.class_id
JOIN lesson_recipe lr   ON lr.id = ls.recipe_id AND lr.version = ls.recipe_version
WHERE ls.status = 'COMPLETED'
  AND ls.scheduled_date BETWEEN :start_date AND :end_date
  AND ls.tenant_id = :tenant_id
ORDER BY ls.scheduled_date DESC;
```

Nhóm theo: class / recipe / instructor / tháng.

### 9.2 Recipe Cost Trend (per version)

- So sánh `cost_per_serving` giữa các version của cùng 1 recipe
- Alert nếu version mới tăng cost > 10% so với version trước

### 9.3 BOM Accuracy Report (planned vs actual)

```sql
SELECT
  lsc.training_material_id,
  tm.name,
  SUM(lsc.planned_quantity) AS total_planned,
  SUM(lsc.actual_quantity)  AS total_actual,
  SUM(lsc.variance)         AS total_variance,
  AVG(lsc.variance / lsc.planned_quantity) AS avg_variance_pct
FROM lesson_session_consumption lsc
JOIN training_materials tm ON tm.id = lsc.training_material_id
WHERE lsc.session_id IN (SELECT id FROM lesson_session WHERE scheduled_date BETWEEN :s AND :e)
GROUP BY lsc.training_material_id, tm.name
ORDER BY avg_variance_pct DESC;
```

Mục tiêu: variance < 5% → nếu vượt cần review waste_factor trong BOM.

### 9.4 Shelf Life Alert Dashboard

Hiển thị real-time:
- BTP sắp hết hạn trong 3 ngày (chưa có session dùng)
- NL thô tồn kho > shelf_life - 5 ngày
- Batch nào có risk expired mà chưa được phân bổ vào session nào

---

## 10. Business Rules tổng hợp

| Rule | Mô tả |
|------|-------|
| BR-001 | Session chỉ được CONFIRM nếu pre-check passed (không có alert OPEN nghiêm trọng) |
| BR-002 | Thay đổi BOM recipe chỉ có hiệu lực với sessions TẠO SAU ngày approve |
| BR-003 | BTP phải có shelf_life xác định trước khi dùng trong recipe |
| BR-004 | FIFO bắt buộc — không được chọn batch thủ công khi deduct |
| BR-005 | Training cost hạch toán riêng, KHÔNG ảnh hưởng COGS thương mại (C4 xác nhận) |
| BR-006 | Variance > 15% bắt buộc nhập variance_reason |
| BR-007 | Recipe DRAFT không được dùng tạo session |
| BR-008 | Nested BTP tối đa 5 cấp để tránh vòng lặp và performance issue |

---

*File này là source of truth cho C1 implement module Training BOM.*  
*Mọi thay đổi schema phải qua ADR mới và C5 approve.*
