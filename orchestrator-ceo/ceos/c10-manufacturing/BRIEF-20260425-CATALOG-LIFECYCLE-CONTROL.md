# BRIEF C10 — Catalog Lifecycle Control (Wave B.5)

**From**: Opus CEO
**To**: C10 Manufacturing (orchestrator), C1 Commerce (FE phụ)
**Ngày**: 2026-04-25
**ID**: C10-CATALOG-LIFECYCLE-20260425
**Loại**: SCHEMA + BE VALIDATION + FE MANAGEMENT (additive, không phá hệ thống)

---

## 0. BỐI CẢNH

Letri xác nhận sáng 25/4: cần module **Catalog Lifecycle Control** đặt trong sidebar **Vận hành**. Đây là **NGUỒN CHÍNH (single source of truth)** quy định:
- Mỗi sản phẩm/dịch vụ còn bán hay hết bán
- Còn sản xuất hay hết sản xuất
- Còn dạy hay hết dạy (khoá học)
- Ngày bắt đầu hiệu lực + ngày dừng

Nếu hết hiệu lực → **lập tức**:
- KHÔNG cho nhập kho
- KHÔNG hiển thị trong danh sách hàng hoá / list bán
- KHÔNG lên đơn / bán / mua
- KHÔNG gợi ý

Trang mẫu đã có pattern UI: `/admin/courses` ("Khoá đào tạo") trong sidebar Vận hành > Khoá học — list card với badge "Hoạt động" + giá. C10 mở rộng pattern này cho **8 nhóm catalog** + thêm field lifecycle.

---

## 1. 8 NHÓM CATALOG

| # | Tên nhóm | Code enum | Áp dụng |
|---|----------|-----------|---------|
| 1 | Nguyên Liệu Dành Cho Sản Xuất | `MATERIAL_PRODUCTION` | Nhập kho NVL nhà máy |
| 2 | Hàng Hoá Vua An Toàn Sản Xuất / PP Độc Quyền | `GOODS_VAT_PRODUCTION` | Bán nội bộ + đại lý độc quyền |
| 3 | Hàng Hoá Vua An Toàn Thương Mại | `GOODS_VAT_TRADING` | Bán B2B / lẻ thương mại |
| 4 | Máy Móc Vua An Toàn Sản Xuất / PP Độc Quyền | `MACHINE_VAT_PRODUCTION` | |
| 5 | Máy Móc Vua An Toàn Thương Mại | `MACHINE_VAT_TRADING` | |
| 6 | Dụng Cụ Vua An Toàn Sản Xuất / PP Độc Quyền | `TOOL_VAT_PRODUCTION` | |
| 7 | Dụng Cụ Vua An Toàn Thương Mại | `TOOL_VAT_TRADING` | |
| 8 | Bao Bì | `PACKAGING` | NVL phụ + đóng gói |
| 9 | Khoá học (đã có) | `COURSE` | Đào tạo Passion Link |
| 10 | Dịch vụ (mở rộng sau) | `SERVICE` | Phase 2 |

→ Wave này code 8 nhóm 1-8. Course đã có riêng route `/admin/courses` — chỉ thêm field lifecycle.

---

## 2. SCHEMA MỚI (migration 0056-0058)

### 2.1. Migration `0056_catalog_lifecycle_columns.sql`
ALTER table `products` thêm cột:
```sql
ALTER TABLE products
  ADD COLUMN catalog_main_category varchar(40) CHECK (catalog_main_category IN (
    'MATERIAL_PRODUCTION','GOODS_VAT_PRODUCTION','GOODS_VAT_TRADING',
    'MACHINE_VAT_PRODUCTION','MACHINE_VAT_TRADING',
    'TOOL_VAT_PRODUCTION','TOOL_VAT_TRADING','PACKAGING','COURSE','SERVICE','OTHER'
  )) DEFAULT 'OTHER',
  ADD COLUMN is_for_sale boolean DEFAULT true,
  ADD COLUMN is_for_production boolean DEFAULT false,
  ADD COLUMN is_for_teaching boolean DEFAULT false,
  ADD COLUMN is_for_purchase boolean DEFAULT true,
  ADD COLUMN effective_from_date date,
  ADD COLUMN discontinued_at_date date,
  ADD COLUMN lifecycle_note text;

CREATE INDEX idx_products_catalog_active
  ON products(tenant_id, catalog_main_category, discontinued_at_date)
  WHERE deleted_at IS NULL;
```

### 2.2. Migration `0057_product_allowed_suppliers.sql`
Bảng M2N `product_allowed_suppliers`:
```sql
CREATE TABLE product_allowed_suppliers (
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  supplier_id uuid REFERENCES suppliers(id) ON DELETE CASCADE,
  is_preferred boolean DEFAULT false,
  unit_price_default numeric(18,2),
  lead_time_days int,
  notes text,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (product_id, supplier_id)
);

CREATE INDEX idx_pas_supplier ON product_allowed_suppliers(supplier_id);
```

### 2.3. Migration `0058_product_allowed_warehouses.sql`
Bảng M2N `product_allowed_warehouses`:
```sql
CREATE TABLE product_allowed_warehouses (
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  warehouse_id uuid REFERENCES warehouses(id) ON DELETE CASCADE,
  is_default boolean DEFAULT false,
  min_stock numeric(18,4),
  max_stock numeric(18,4),
  PRIMARY KEY (product_id, warehouse_id)
);

CREATE INDEX idx_paw_warehouse ON product_allowed_warehouses(warehouse_id);
```

→ Tổng: **3 migration** (0056, 0057, 0058). Reversible với `_down.sql`.

---

## 3. BE — Module mới `catalog`

Path: `apps/api/src/modules/catalog/`

### 3.1. Endpoint
| Method | Path | Mục đích |
|--------|------|----------|
| GET | `/catalog?category=X&active=true&date=now` | List sản phẩm theo nhóm, filter active theo ngày |
| GET | `/catalog/:id` | Detail + allowed suppliers + warehouses |
| POST | `/catalog` | Tạo + assign category + lifecycle |
| PATCH | `/catalog/:id` | Update lifecycle (is_for_sale, dates, notes) |
| POST | `/catalog/:id/discontinue` | Set `discontinued_at_date = body.date` + reason |
| POST | `/catalog/:id/reactivate` | Reset `discontinued_at_date = null` |
| POST | `/catalog/:id/suppliers` | Add allowed supplier (body: supplier_id, is_preferred, unit_price, lead_time) |
| DELETE | `/catalog/:id/suppliers/:supplierId` | Remove |
| POST | `/catalog/:id/warehouses` | Add allowed warehouse |
| DELETE | `/catalog/:id/warehouses/:warehouseId` | Remove |
| GET | `/catalog/check-active/:productId?type=sale\|production\|teaching\|purchase&date=now` | Boolean — check item có active cho action không |

### 3.2. Service `CatalogService`
- `findActive(category, date, tenantId)`: filter `is_active && (discontinued_at IS NULL OR discontinued_at > date) && (effective_from IS NULL OR effective_from <= date)`
- `checkActive(productId, type, date)`: trả `{ active: boolean, reason?: string }` — reason nếu inactive (vd "Đã ngừng từ 2026-04-20", "Chưa hiệu lực, từ 2026-05-01")

### 3.3. Validation hook (interceptor / guard)
Khi các module khác gọi action có liên quan, BẮT BUỘC check qua `CatalogService.checkActive()`:

| Module nguồn | Action | Check type | Reject nếu inactive |
|--------------|--------|-----------|---------------------|
| `stock-documents` (nhập kho) | `POST /stock-documents` line item | `purchase` | 400 "Hàng X không cho nhập kho do đã ngừng từ Y" |
| `pos` / `orders` | `POST /orders` line item | `sale` | 400 "Hàng X không bán được do đã ngừng" |
| `manufacturing/orders` (lệnh SX) | `POST /production-orders` | `production` | 400 "Sản phẩm X không cho SX" |
| `enrollments` (đăng ký khoá học) | `POST /enrollments` | `teaching` | 400 "Khoá X đã ngừng dạy" |
| `purchase-orders` | `POST /purchase-orders` line | `purchase` | 400 |

Implement: tạo `CatalogActiveGuard` decorator để các controller khác apply.

---

## 4. FE — `/admin/catalog`

Path: `apps/web/src/app/(dashboard)/admin/catalog/`
- `page.tsx` — list grid card (theo pattern `/admin/courses`) với filter 8 nhóm
- `new/page.tsx` — form tạo
- `[id]/page.tsx` — detail + edit lifecycle + tab "NCC được phép" + tab "Kho được phép"

### Sidebar
Thêm "Catalog hàng hoá" vào sidebar **Vận hành** (cùng level với Khoá học), icon `mdi-package-variant`. KHÔNG động item khác.

### Grid card hiển thị (theo screenshot)
- Icon nhóm (📦/🛢/⚙/🛠/📚)
- Tên SP
- Badge trạng thái:
  - 🟢 "Đang bán" (is_for_sale + chưa ngừng)
  - 🟡 "Sắp ngừng" (discontinued_at trong 30 ngày)
  - 🔴 "Đã ngừng" (discontinued_at đã qua)
  - ⚪ "Chưa hiệu lực" (effective_from chưa tới)
- Giá / Đơn vị / Tồn / Số NCC được phép

### Form lifecycle
- Toggle 4 cờ: Bán / SX / Dạy / Mua
- Date picker effective_from + discontinued_at
- Lý do ngừng (text)
- Multi-select NCC được phép + đơn giá / lead time
- Multi-select Kho được phép + min/max stock

### V3 Tea Garden / Cổ Kính Hiện Đại
- glass-card đen
- Accent vàng đồng `#c89838` cho label
- KHÔNG nền trắng
- Tiếng Việt UPPERCASE viết HOA SẴN có dấu

---

## 5. RBAC

Permission mới:
- `catalog.view`
- `catalog.create`
- `catalog.update`
- `catalog.discontinue`
- `catalog.assign_supplier`
- `catalog.assign_warehouse`

Role default:
- SUPER_ADMIN, COMPANY_OWNER, OPERATIONS_MANAGER: full
- WAREHOUSE_MANAGER, FACTORY_MANAGER: view + assign_warehouse
- SALES, CASHIER: view only (chỉ thấy nhóm GOODS + COURSE đang active)

---

## 6. INTEGRATION POINT (sau khi catalog deploy)

Các module khác cần thêm middleware check:
- `apps/api/src/modules/stock-documents/stock-documents.service.ts` — `createDocument()` line item check `purchase` active
- `apps/api/src/modules/orders/orders.service.ts` — `createOrder()` line check `sale`
- `apps/api/src/modules/manufacturing/manufacturing.service.ts` — `createMO()` check `production`
- `apps/api/src/modules/courses/enrollments.service.ts` — `enroll()` check `teaching`
- `apps/api/src/modules/purchase-orders/purchase-orders.service.ts` — line check `purchase` + supplier whitelist

Mỗi check: nếu fail → throw `BadRequestException("Item X — <reason>")`.

---

## 7. SEED DATA

Phase 1 (chạy 1 lần sau migration):
- Tự động set `catalog_main_category` cho 156 NVL (nhập từ Wave B.4 import) → `MATERIAL_PRODUCTION`
- Course hiện có → `COURSE` + `is_for_teaching=true`
- Products khác → `OTHER` + `is_for_sale=true` (giữ nguyên hành vi cũ — không break)

---

## 8. RÀNG BUỘC BẤT BIẾN

1. **Migration shift**: dùng **0056, 0057, 0058** (0053 đã used schedules, 0054+0055 sẽ used cho C10 import NVL/NCC sáng nay)
2. CHỈ CODE THÊM module catalog + ALTER products thêm cột — KHÔNG sửa logic products hiện có
3. Validation guard ADDITIVE — wrap qua interceptor, không thay đổi service hiện có
4. Branch: `feat/c10-catalog-lifecycle-20260425` từ `feat/c9-crystal-glass-batch-2`
5. KHÔNG tea-garden, dùng glass-card + Cổ Kính Hiện Đại
6. KHÔNG push main, KHÔNG SSH VPS
7. Co-Authored-By Claude Sonnet 4.6
8. Backup file đụng `.backup-20260425-catalog.tsx`

---

## 9. FLOW LÀM VIỆC C10

### Bước 1 — AUDIT (15 phút)
Đọc `apps/api/src/database/schema/products.ts` + `manufacturing.ts` + `courses.ts` — verify field hiện có, không trùng cột mới.

### Bước 2 — PLAN (30 phút) — gửi Opus duyệt
Ghi `ceos/c10-manufacturing/docs/PLAN-CATALOG-LIFECYCLE-20260425.md`:
- Schema delta đầy đủ
- Endpoint list
- Validation hook detail
- FE component tree
- Risk + mitigate
- Migration tracking trong TASK_LOG `[C10] [MIGRATION-CLAIM] [ID: C10-MIG-0056-0058]`

CHỜ Opus duyệt → mới code.

### Bước 3 — CODE (sau Opus duyệt)
- BE module catalog (endpoint + service + guard)
- 3 migration + seed
- FE 3 route + sidebar
- Integration validation 5 module nguồn
- Build test cuối + commit nhỏ ≤300 dòng

### Bước 4 — TEST + REPORT
- Test case quan trọng:
  - Discontinue 1 item → POS list không còn → nhập kho reject
  - Effective_from chưa tới → list không hiện
  - Reactivate → tất cả integration thấy lại
- Output `[C10→OPUS] [KẾT_QUẢ]` TASK_LOG
- Opus deploy

---

## 10. TOKEN + ETA

- Bước 1+2 (audit + plan): ≤15k Sonnet, 1h
- Bước 3 (code): ≤80k Sonnet, 6-8h chia 3 commit batch (BE / Migration / FE)
- Bước 4 (test): ≤10k Sonnet, 30 phút
- Tổng: ≤105k Sonnet. ETA 1-1.5 ngày làm việc

---

## 11. CHECKPOINT OUTPUT

1. `ceos/c10-manufacturing/docs/PLAN-CATALOG-LIFECYCLE-20260425.md` (bước 2)
2. Migration 0056-0058 reversible
3. Module BE `catalog` với 11 endpoint
4. Validation hook 5 module nguồn
5. FE `/admin/catalog` 3 route + sidebar
6. Branch `feat/c10-catalog-lifecycle-20260425`
7. TASK_LOG entries 2 điểm (plan + code)
8. Test case verify discontinuation flow

---

**Chốt**: Đây là **single source of truth** cho vòng đời hàng hoá — mọi nơi khác (POS, kho, SX, học) chỉ đọc + check active. Khi C10 bật/tắt 1 cờ → hệ thống lập tức ép buộc cấm/cho phép giao dịch tương ứng. Đây là rào chắn business hard-stop quan trọng.
