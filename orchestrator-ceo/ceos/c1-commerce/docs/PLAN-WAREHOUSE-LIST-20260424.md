# PLAN — C1-WAREHOUSE-LIST-CRUD-20260424

**From**: C1 COMMERCE (Worker Sonnet 4.6)
**To**: Opus — xin duyệt trước khi code
**Ngày**: 2026-04-24
**Status**: CHỜ OPUS DUYỆT

---

## 1. AUDIT FINDINGS — Schema hiện tại

### Bảng `warehouses` (định nghĩa tại `apps/api/src/database/schema/databases.ts`)

Cột hiện có:
- `id`, `tenantId`, `databaseId` (FK → databases, NOT NULL), `branchId` (FK → branches, NOT NULL)
- `name`, `code`, `description`
- `vatEnabled`, `isDefault`, `isActive`
- `warehouseSystem` varchar(20) — 'production' | 'retail'
- `warehouseType` varchar(50) — PROD_MACHINE, RETAIL_TRADE, FACTORY_RAW, v.v. (từ 0042)
- `parentWarehouseId`, `accountingCode`, `isTransit`, `managedBy`, `capacityNote`
- `posEnabled`, `createdAt`

**THIẾU theo BRIEF**:
- `allowed_categories` — uuid[] hoặc jsonb (chưa có)
- `allowed_sku_prefix` — varchar[] (chưa có)
- `is_security_zone` — boolean (chưa có)
- `deleted_at` — timestamp null cho soft-delete 30 ngày (chưa có — hiện dùng isActive=false)
- `created_by`, `updated_by`, `updated_at` — chưa có

### Bảng `products`
- `categoryId` uuid FK → `categories.id` — **CÓ** (category relationship tồn tại)
- `sku` varchar(50) — **CÓ** (dùng để validate sku_prefix)

### Bảng `categories`
- `id`, `tenantId`, `parentId`, `name`, `slug`, `sortOrder`, `vatExportable`, `isActive`
- Không có `code` riêng — dùng `id` (uuid) cho allowed_categories array

### Bảng `branches`
- `id`, `tenantId`, `databaseId`, `name`, `address`, `phone`, `city`, `isActive`, `settings`
- Không có `branch_type` — BRIEF đề cập nhưng không cần cho feature này

### Relationship warehouse ↔ branch hiện tại
- **1 kho → 1 chi nhánh** (branchId FK NOT NULL) — đúng BRIEF requirement
- Không có junction table — array column là đủ cho Phase 1

### RBAC permissions hiện tại (permissions.ts)
```
warehouses: {
  label: 'Quản lý kho',
  actions: { view, create, edit, toggle_vat }
}
```
**THIẾU**: `delete`, `assign_branch`, `validate_product` (theo BRIEF: 6 perms), `security_zone.manage`

### BE module warehouses hiện có
- `GET /warehouses` — findAll (filter branch_id, database_id) — CÓ
- `POST /warehouses` — create — CÓ
- `PATCH /warehouses/:id` — update — CÓ
- `DELETE /warehouses/:id` — remove (hard + soft fallback) — CÓ
- `GET /warehouses/:id` — **THIẾU**
- `POST /warehouses/:id/validate-product` — **THIẾU**
- `POST /warehouses/:id/assign-branch` — **THIẾU**
- `POST /warehouses/:id/restore` — **THIẾU**
- `GET /branches/:id/warehouses` — **THIẾU** (branches module chưa có endpoint này)

### FE pages hiện có
- `apps/web/src/app/(dashboard)/admin/warehouses/page.tsx` — CÓ (nhưng không biết nội dung)
- `apps/web/src/app/(dashboard)/admin/branches/page.tsx` — CÓ
- **THIẾU**: `/admin/warehouses/new/page.tsx`
- **THIẾU**: `/admin/warehouses/[id]/page.tsx`
- **THIẾU**: Tab "Kho" trong `/admin/branches/[id]/page.tsx`

### Migration history
- Latest: `0042_manufacturing_warehouse_types.sql`
- C10 có INTENT claim 0043-0048 nhưng **chưa thực sự claim** (chưa có entry MIGRATION-CLAIM trong TASK_LOG)
- C1 cần: 1 migration file cho `allowed_categories`, `allowed_sku_prefix`, `is_security_zone`, `deleted_at`

### Sidebar
- Không có "Danh sách kho" riêng — chỉ có "Kho & Tồn" (inventory) và "Kho Enterprise" trong sidebar
- "Danh sách kho" route `/admin/warehouses` cần insert vào section "Kho & Tồn" hoặc "Kho Enterprise"

---

## 2. GAP MATRIX

| Requirement | Có sẵn | Cần thêm |
|-------------|--------|----------|
| Schema `warehouses.allowed_categories` | KHÔNG | ALTER TABLE ADD COLUMN |
| Schema `warehouses.allowed_sku_prefix` | KHÔNG | ALTER TABLE ADD COLUMN |
| Schema `warehouses.is_security_zone` | KHÔNG | ALTER TABLE ADD COLUMN |
| Schema `warehouses.deleted_at` (soft delete 30 ngày) | KHÔNG | ALTER TABLE ADD COLUMN |
| Drizzle ORM `warehouses` schema update | KHÔNG | Sửa `databases.ts` |
| GET /warehouses list | CÓ (filter branch+db) | Thêm filter type, is_active, soft-delete exclude |
| GET /warehouses/:id (detail) | KHÔNG | Thêm endpoint |
| POST /warehouses create | CÓ | Thêm DTO validation, allowed_categories, sku_prefix |
| PATCH /warehouses/:id update | CÓ | Thêm fields mới vào update |
| DELETE /warehouses/:id soft-delete | Partial (isActive=false) | Thêm deleted_at timestamp |
| POST /warehouses/:id/assign-branch | KHÔNG | Thêm endpoint + service |
| POST /warehouses/:id/restore | KHÔNG | Thêm endpoint |
| POST /warehouses/:id/validate-product | KHÔNG | Thêm endpoint + logic |
| GET /branches/:id/warehouses | KHÔNG | Thêm vào branches module hoặc warehouses module |
| RBAC: `inventory.warehouses.view` | Partial (warehouses.view) | Rename + thêm perms |
| RBAC: `inventory.warehouses.create` | Partial (warehouses.create) | Rename |
| RBAC: `inventory.warehouses.update` | Partial (warehouses.edit) | Rename |
| RBAC: `inventory.warehouses.delete` | KHÔNG | Thêm mới |
| RBAC: `inventory.warehouses.assign_branch` | KHÔNG | Thêm mới |
| RBAC: `inventory.security_zone.manage` | KHÔNG | Thêm mới |
| FE `/admin/warehouses` list page | CÓ (cần upgrade UI) | V3 Tea Garden + thêm cột mới |
| FE `/admin/warehouses/new` form | KHÔNG | Tạo mới |
| FE `/admin/warehouses/[id]` detail+edit | KHÔNG | Tạo mới |
| FE branches/[id] tab "Kho" | KHÔNG | Thêm tab (backup file trước) |
| Sidebar "Danh sách kho" menu item | KHÔNG | Insert vào section Kho |

---

## 3. PLAN ĐỀ XUẤT

### 3.1. Migration (claim số 0043)

**C1 xin claim migration 0043** cho feature này.
(Nếu C10 cần 0043 → C1 dùng 0044 — cần Opus xác nhận)

File: `0043_warehouse_list_crud.sql`

```sql
-- UP
ALTER TABLE warehouses
  ADD COLUMN IF NOT EXISTS allowed_categories  uuid[]       DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS allowed_sku_prefix  varchar(16)[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_security_zone    boolean      DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at          timestamp with time zone;

-- Partial index: exclude soft-deleted từ common queries
CREATE INDEX IF NOT EXISTS idx_warehouses_active
  ON warehouses(tenant_id, branch_id)
  WHERE deleted_at IS NULL AND is_active = true;

-- Index cho GIN search allowed_categories array
CREATE INDEX IF NOT EXISTS idx_warehouses_allowed_categories
  ON warehouses USING GIN(allowed_categories);

COMMENT ON COLUMN warehouses.allowed_categories IS
  'UUID array of category IDs allowed in this warehouse. Empty = accept all categories.';
COMMENT ON COLUMN warehouses.allowed_sku_prefix IS
  'Array of SKU prefix strings allowed. Empty = no prefix filter.';
COMMENT ON COLUMN warehouses.is_security_zone IS
  'If true, only users with inventory.security_zone.manage can view this warehouse.';
COMMENT ON COLUMN warehouses.deleted_at IS
  'Soft-delete timestamp. NULL = active. Restore allowed within 30 days.';

-- Permissions seed
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'permissions') THEN
    INSERT INTO permissions (code, name, module, description)
    VALUES
      ('inventory.warehouses.view',        'Xem danh sách kho',      'inventory', 'Xem tất cả kho, filter theo chi nhánh/loại'),
      ('inventory.warehouses.create',      'Tạo kho mới',            'inventory', 'Tạo kho + gán chi nhánh + cấu hình whitelist'),
      ('inventory.warehouses.update',      'Sửa thông tin kho',      'inventory', 'Sửa tên/loại/allowed_categories/sku_prefix'),
      ('inventory.warehouses.delete',      'Xoá kho',                'inventory', 'Soft-delete kho (khôi phục trong 30 ngày)'),
      ('inventory.warehouses.assign_branch','Gán kho vào chi nhánh', 'inventory', 'Chuyển kho sang chi nhánh khác'),
      ('inventory.security_zone.manage',   'Quản lý kho bảo mật',   'inventory', 'Bật/tắt khu bảo mật, xem kho NVL ẩn')
    ON CONFLICT (code) DO NOTHING;
  END IF;
END
$$;
```

**DOWN (rollback):**
```sql
-- 0043_warehouse_list_crud_down.sql
ALTER TABLE warehouses
  DROP COLUMN IF EXISTS allowed_categories,
  DROP COLUMN IF EXISTS allowed_sku_prefix,
  DROP COLUMN IF EXISTS is_security_zone,
  DROP COLUMN IF EXISTS deleted_at;

DROP INDEX IF EXISTS idx_warehouses_active;
DROP INDEX IF EXISTS idx_warehouses_allowed_categories;

DELETE FROM permissions WHERE code IN (
  'inventory.warehouses.view', 'inventory.warehouses.create',
  'inventory.warehouses.update', 'inventory.warehouses.delete',
  'inventory.warehouses.assign_branch', 'inventory.security_zone.manage'
);
```

### 3.2. Drizzle Schema Update (`apps/api/src/database/schema/databases.ts`)

Thêm vào `warehouses` table:
```ts
import { ..., timestamp } from 'drizzle-orm/pg-core';

// Thêm:
allowedCategories: uuid('allowed_categories').array().default([]),
allowedSkuPrefix: varchar('allowed_sku_prefix', { length: 16 }).array().default([]),
isSecurityZone: boolean('is_security_zone').default(false),
deletedAt: timestamp('deleted_at', { withTimezone: true }),
```

### 3.3. BE — 4 endpoint bổ sung (service + controller)

Endpoint hiện có: GET list, POST create, PATCH update, DELETE (soft/hard)
Cần thêm:

1. `GET /warehouses/:id` — detail với category names + branch name
2. `POST /warehouses/:id/assign-branch` — body: `{ branchId: uuid }`
3. `POST /warehouses/:id/restore` — undo soft-delete (check deleted_at < 30 ngày)
4. `POST /warehouses/:id/validate-product` — body: `{ productId: uuid }` → check category + sku_prefix

Và thêm vào BranchesModule (hoặc WarehousesController):
5. `GET /branches/:id/warehouses` — list kho của 1 chi nhánh

**Nâng cấp service hiện có**:
- `findAll`: thêm filter `type`, `is_active`, exclude `deleted_at IS NOT NULL`
- `create`: nhận `allowed_categories`, `allowed_sku_prefix`, `is_security_zone`
- `update`: nhận các field mới
- `remove`: sửa sang true soft-delete dùng `deleted_at = NOW()` thay vì isActive=false

**DTOs mới**:
```ts
// CreateWarehouseDto
name: string (required)
code?: string
warehouseType?: string
branchId: uuid (required)
databaseId: uuid (required)
allowedCategories?: string[]  // uuid array
allowedSkuPrefix?: string[]
isSecurityZone?: boolean
isDefault?: boolean
vatEnabled?: boolean

// UpdateWarehouseDto — Partial<CreateWarehouseDto>
// ValidateProductDto
productId: string (uuid, required)
// AssignBranchDto
branchId: string (uuid, required)
```

### 3.4. RBAC 6 permissions mới trong `permissions.ts`

Thêm vào `PERMISSION_MODULES`:
```ts
inventory_warehouses: {
  label: 'Quản lý kho (Danh sách)',
  icon: 'mdi-store-outline',
  actions: {
    view: 'Xem danh sách kho',
    create: 'Tạo kho mới',
    update: 'Sửa thông tin kho',
    delete: 'Xoá kho',
    assign_branch: 'Gán kho vào chi nhánh',
  },
},
inventory_security_zone: {
  label: 'Kho bảo mật',
  icon: 'mdi-lock-outline',
  actions: {
    manage: 'Quản lý khu bảo mật',
  },
},
```

### 3.5. FE — 3 routes mới + 1 tab + sidebar

**Files tạo mới**:
- `apps/web/src/app/(dashboard)/admin/warehouses/new/page.tsx` — form tạo kho
- `apps/web/src/app/(dashboard)/admin/warehouses/[id]/page.tsx` — detail + edit

**Files sửa** (backup trước):
- `apps/web/src/app/(dashboard)/admin/warehouses/page.tsx` — upgrade V3 Tea Garden, thêm cột mới
- `apps/web/src/app/(dashboard)/admin/branches/[id]/page.tsx` — backup thành `.backup-20260424.tsx`, thêm tab "Kho"
- `apps/web/src/components/sidebar.tsx` — insert "Danh sách kho" vào section "Kho & Tồn" hoặc "Kho Enterprise"

**Sidebar placement**: Insert vào section "Kho Enterprise" (đang có 7 items), thêm:
```ts
{ label: 'Danh sách kho', href: '/admin/warehouses', icon: 'mdi-store-outline', perm: 'inventory.warehouses.view' }
```
→ đặt đầu section Kho Enterprise (trên "Quy trình")

**V3 Tea Garden reuse**: `GlassCard`, `StatusPill`, `CategoryChip`, `GradientButton`, `KpiTile`

### 3.6. Validate product logic

```ts
async validateProduct(warehouseId: string, productId: string, tenantId: string) {
  const wh = await findWarehouseById(warehouseId, tenantId);
  const product = await findProductById(productId, tenantId);

  const errors: string[] = [];

  // Check category whitelist
  if (wh.allowedCategories.length > 0 && product.categoryId) {
    if (!wh.allowedCategories.includes(product.categoryId)) {
      errors.push('Sản phẩm không thuộc danh mục cho phép của kho này');
    }
  }

  // Check SKU prefix whitelist
  if (wh.allowedSkuPrefix.length > 0 && product.sku) {
    const match = wh.allowedSkuPrefix.some(prefix => product.sku!.startsWith(prefix));
    if (!match) {
      errors.push(`SKU "${product.sku}" không bắt đầu bằng prefix cho phép: ${wh.allowedSkuPrefix.join(', ')}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
```

Integration vào stock-documents flow: **DEFER** — sẽ hook khi stock-documents module được refactor (Sprint 4 Block B-C).

---

## 4. QUESTIONS XIN OPUS DUYỆT

1. **Migration number**: C1 muốn claim `0043`. C10 có instruction claim 0043-0048 nhưng chưa thực sự claim. Opus xác nhận C1 dùng 0043 hay đợi C10?

2. **allowed_categories type**: BRIEF đề xuất `uuid[]` (array column). Approach này đơn giản hơn junction table. Confirm dùng `uuid[]` + GIN index, không cần bảng `warehouse_allowed_categories`?

3. **RBAC naming**: Hiện `permissions.ts` có `warehouses.view/create/edit`. C1 dùng namespace mới `inventory.warehouses.*` (theo BRIEF) hay rename cũ `warehouses.*`? Rename cũ sẽ break existing role assignments.

4. **Sidebar placement**: "Danh sách kho" đặt đầu section "Kho Enterprise" hay tạo section riêng "Quản lý kho" (nếu Letri dự kiến >3 items liên quan)? BRIEF nói "Vận hành" nhưng sidebar hiện không có section đó.

5. **Validate endpoint response**: Trả `{ valid: boolean, errors: string[] }` hay throw 400 ngay? BRIEF không rõ.

---

## 5. RISK

| Risk | Mức | Mitigate |
|------|-----|----------|
| Migration number conflict với C10 (0043-0048) | MEDIUM | Hỏi Opus confirm trước khi tạo file |
| Rename `warehouses.*` perms break role data | HIGH | Dùng namespace mới `inventory.warehouses.*`, giữ cũ |
| Drizzle array type `uuid[]` cần PG >= 9.1 | LOW | Đã dùng PG 14+ |
| sidebar.tsx insert sai vị trí → regression | MEDIUM | Chỉ insert 1 item, không reorder existing |
| branches/[id] backup rule | LOW | Tuân thủ: backup .backup-20260424.tsx |

---

**ETA**: Plan 30 phút (done). Code sau duyệt: 3-4h.
**Token plan**: ~8k Sonnet.
**Status**: CHỜ OPUS DUYỆT
