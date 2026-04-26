---
id: RCP-002
title: Cấu Trúc Công Thức BOM (Nguyên Liệu & Bán Thành Phẩm)
category: recipes
tags: [BOM, cong-thuc, nguyen-lieu, ban-thanh-pham, lesson-recipe]
source: C5-TRAINING-INVENTORY-SPEC.md, 03-DATABASE-SCHEMA-POSTGRESQL.md
related: [SOP-009, ERP-004, ADR-002]
embedding_ready: true
confidentiality: internal
---

## 1. Bill of Materials (BOM) — Tổng Quan

BOM (Bill of Materials) là danh sách chi tiết nguyên liệu, bán thành phẩm, và dụng cụ cần thiết để thực hiện một buổi dạy học hoặc sản xuất một sản phẩm F&B.

Wecha áp dụng **BOM multi-level:**
- **Level 1:** Nguyên liệu thô (Flour, Sugar, Milk, Coffee beans)
- **Level 2:** Bán thành phẩm (Dough, Espresso shot, Syrup)
- **Level 3:** Finished Product (Cake, Latte, Sandwich)

## 2. Công Thức Dạy Học (Lesson Recipe)

### 2.1 Định Nghĩa

```sql
lesson_recipes (
  id              UUID PRIMARY KEY,
  sku             VARCHAR(50) UNIQUE,    -- RCP-* prefix (e.g., RCP-CF-001)
  name            VARCHAR(255),          -- Tên công thức (Iced Latte Recipe)
  lesson_id       UUID REFERENCES lessons(id),
  serves          INTEGER,               -- Số phần/mẻ dạy (10)
  ingredients     JSONB,                 -- JSON danh sách nguyên liệu
  version         INTEGER DEFAULT 1,     -- Version control
  created_at      TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ
);
```

### 2.2 Cấu Trúc JSON Ingredients

```json
{
  "ingredients": [
    {
      "item_type": "MATERIAL",           -- MATERIAL | SEMI_FINISHED
      "item_id": "uuid-nof-coffee-beans",
      "sku": "TRN-001",                  -- Nguyên liệu training
      "name": "Coffee Beans (Arabica)",
      "quantity": 50.0,
      "unit": "gram",
      "unit_cost": 25000                 -- VND/unit
    },
    {
      "item_type": "MATERIAL",
      "item_id": "uuid-of-milk",
      "sku": "TRN-002",
      "name": "Fresh Milk",
      "quantity": 250,
      "unit": "ml",
      "unit_cost": 8000
    },
    {
      "item_type": "SEMI_FINISHED",
      "item_id": "uuid-of-espresso-shot",
      "sku": "TRN-SF-001",                -- Bán thành phẩm training
      "name": "Espresso Shot (2oz)",
      "quantity": 1,
      "unit": "portion",
      "unit_cost": 15000                 -- Cost of semi-finished
    }
  ]
}
```

### 2.3 BOM Item Types

| Item Type | Ví Dụ | Tồn Kho Từ |
|-----------|--------|-----------|
| MATERIAL (TRN-*) | Coffee beans, Milk, Sugar | training_stock |
| SEMI_FINISHED (TRN-SF-*) | Espresso shot, Dough, Syrup | training_semi_finished_stock |

## 3. BOM Explosion (Tính Toán)

Khi một buổi dạy học bắt đầu, hệ thống **explode** BOM theo số học viên:

```
Lesson Recipe: Iced Latte (serves 10)
└─ Coffee Beans: 50g per 10 portions
   → Per student: 5g × 25 students = 125g
└─ Milk: 250ml per 10 portions
   → Per student: 25ml × 25 students = 625ml
└─ Espresso Shot: 1 per 10 portions
   → Per student: 0.1 × 25 students = 2.5 shots
   → Lookup espresso_shot BOM:
      ├─ Water: 50ml
      ├─ Coffee: 18g
```

**Công thức:**
```
Exploded Quantity = (Recipe Qty / Recipe Serves) × Actual Students
```

## 4. Lesson Session Integration

### 4.1 Deduction Flow

```
lesson_session START
  → Fetch lesson_recipe_id
  → Get ingredients JSON
  → For each ingredient:
    ├─ If MATERIAL → deduct from training_stock (FIFO by received_at)
    ├─ If SEMI_FINISHED → deduct from training_semi_finished_stock
    └─ Log consumption → training_consumption_log
  → Update training_production_batch.total_material_cost
  → If stock < 0 → WARN (không block session)
```

### 4.2 Schema: lesson_recipe_bom (Normalized)

```sql
CREATE TABLE lesson_recipe_bom (
  id                    UUID PRIMARY KEY,
  lesson_recipe_id      UUID NOT NULL REFERENCES lesson_recipes(id),
  item_type             VARCHAR(20) NOT NULL,  -- MATERIAL | SEMI_FINISHED
  training_material_id  UUID REFERENCES training_materials(id),
  training_semi_finished_id UUID REFERENCES training_semi_finished(id),
  quantity_per_serves   NUMERIC(12,4) NOT NULL,  -- 50g untuk 10 pax
  unit                  VARCHAR(20) NOT NULL,
  sequence_number       INTEGER,  -- urutan dalam recipe
  created_at            TIMESTAMPTZ DEFAULT NOW()
);
```

## 5. Version Control

Mỗi lần **update công thức ingredients**, phải:

1. Increment `lesson_recipes.version` → version 2
2. Tạo bản ghi lịch sử:

```sql
CREATE TABLE lesson_recipe_history (
  id              UUID PRIMARY KEY,
  lesson_recipe_id UUID NOT NULL,
  version         INTEGER NOT NULL,
  ingredients_json JSONB,
  changed_by      UUID REFERENCES users(id),
  changed_at      TIMESTAMPTZ DEFAULT NOW(),
  reason          TEXT
);
```

## 6. Cost Calculation

### Per-Session Cost

```
Total Cost = Σ(ingredient_qty_exploded × unit_cost)

Iced Latte session 25 students:
  Coffee: 125g × 25000/50g = 62,500 VND
  Milk: 625ml × 8000/250ml = 20,000 VND
  Espresso: 2.5 × 15,000 = 37,500 VND
  ─────────────────────────
  Total: 120,000 VND (= 4,800 VND/student)
```

### Allocated to Training Expense

- Nếu BTP dạy dùng cho bài học → ghi vào `training_expense` (50% nếu có disposal marketing)
- Nếu dư → `training_disposal` → log disposal_type + tính lại cost allocation

## 7. Guardrails

| Rule | Enforcement |
|------|-------------|
| **Prefix BOM:** RCP-* cho recipe, TRN-* cho material, TRN-SF-* cho semi | Constraint CHECK trong DB + validation service |
| **Versioning:** Mỗi update ingredient → version++, history log | trigger + app logic |
| **Unit consistency:** BOM unit phải match material.unit | API validation |
| **Cost >= 0:** Không cho phép negative cost | Constraint CHECK |
| **Deduction FIFO:** Oldest batch deduct first | Service layer sort + deduct |

---

*Note: ADR-002 Multi-level BOM Engine — phục vụ cả LMS deduction lẫn Supply chain costing. Danh mục này bắt đầu từ Sprint 4.*
