# BRIEF C1 — Trang "Danh sách kho" + gán kho vào chi nhánh

**From**: Opus CEO
**To**: C1 Commerce
**Ngày**: 2026-04-24
**ID**: C1-WAREHOUSE-LIST-CRUD-20260424
**Loại**: FEATURE MỚI (additive only, hệ chưa vận hành — Letri confirm design phase)

---

## 0. BỐI CẢNH

Letri chốt: **hệ chưa có dữ liệu thật, đang trong giai đoạn thiết kế**. Chưa cần backup, feature mới ưu tiên xây chuẩn ngay từ đầu.

Nhu cầu:
- Cần **1 menu** tập trung quản lý kho toàn hệ thống → "Danh sách kho"
- Mỗi kho khi tạo: đặt tên + mã + quy định nhận loại hàng gì (category whitelist)
- Kho gắn vào chi nhánh → khi chi nhánh nhập hàng, hàng chảy vào kho của chi nhánh đó

---

## 1. FLOW LÀM VIỆC (PLAN → CODE, KHÔNG tạo data thật)

### Bước 1 — Audit schema hiện tại (15 phút)
Check:
- `apps/api/src/database/schema/warehouses.ts` hoặc tương đương (file kho hiện có)
- `apps/api/src/database/schema/branches.ts`
- `apps/api/src/database/schema/manufacturing-warehouse.ts` (Wave A đã có `warehouse_type`)
- `apps/api/src/modules/inventory/*` + `apps/api/src/modules/warehouses/*` (nếu có)

Xác định:
- Bảng `warehouses` đã có field gì (tên/mã/branch_id/type)?
- Có bảng join `warehouse_categories` hay `warehouse_allowed_products` chưa?
- Relationship warehouse ↔ branch hiện tại (1-1, 1-N, N-N)?

### Bước 2 — PLAN (gửi Opus duyệt)
Ghi `ceos/c1-commerce/docs/PLAN-WAREHOUSE-LIST-20260424.md`:
- Schema cần thêm/sửa (migration ≥ 0043 — coordinate với C10)
- Endpoint mới
- Route FE mới
- Menu sidebar: "Danh sách kho" đặt vị trí nào (Hệ thống? Vận hành? Bán hàng?)
- Rủi ro + mitigate

Ghi TASK_LOG `[C1→OPUS] [ĐỀ_XUẤT] [ID: C1-WH-LIST-PLAN]` → CHỜ Opus duyệt.

### Bước 3 — CODE (sau Opus duyệt)
Chi tiết section 2-5 dưới.

---

## 2. SCHEMA ĐỀ XUẤT (C1 verify + adjust theo state hiện tại)

### Bảng `warehouses` (nếu chưa đủ, bổ sung cột):
```
id                   uuid PK
code                 varchar(32) unique
name                 varchar(255)
branch_id            uuid FK → branches (nullable nếu kho dùng chung)
warehouse_type       enum: SALES | PRODUCTION | TRAINING | FACTORY_RAW | WIP | FACTORY_FINISHED | DISPLAY | SPARE
is_security_zone     boolean default false  (🔒 NVL)
allowed_categories   uuid[] (array FK → product_categories, rỗng = nhận tất cả)
allowed_sku_prefix   varchar(16)[] (rỗng = không filter)
is_active            boolean default true
deleted_at           timestamp null
created_at / updated_at / created_by / updated_by
```

### Bảng join (nếu N-N warehouse ↔ category):
```
warehouse_allowed_categories (
  warehouse_id uuid,
  category_id uuid,
  PRIMARY KEY (warehouse_id, category_id)
)
```

Ưu tiên **array column `allowed_categories`** (đơn giản hơn), N-N chỉ khi Letri cần filter phức tạp.

### Relationship warehouse ↔ branch:
- **1 kho thuộc 1 chi nhánh** (default — giữ `branch_id` FK)
- Nếu cần 1 kho dùng chung nhiều chi nhánh (VD kho trung tâm): thêm bảng `branch_warehouses (branch_id, warehouse_id, is_primary)` — PHASE 2 nếu Letri cần.

### Migration ≥ 0043:
C1 ĐĂNG KÝ số migration trong TASK_LOG TRƯỚC khi tạo file (coordinate với C10).

---

## 3. ENDPOINT MỚI

```
GET    /api/warehouses                 list + filter (branch_id, type, is_active)
GET    /api/warehouses/:id
POST   /api/warehouses                 create
PATCH  /api/warehouses/:id             update (name/type/allowed_categories/allowed_sku_prefix/is_active)
DELETE /api/warehouses/:id             soft-delete
POST   /api/warehouses/:id/assign-branch  body: { branchId }
POST   /api/warehouses/:id/restore     (khôi phục trong 30 ngày)

GET    /api/branches/:id/warehouses    list kho của chi nhánh
```

Validation:
- Khi nhập hàng (stock-documents) với `warehouse_id` + `product_id` → BE kiểm tra `product.category_id ∈ warehouse.allowed_categories` (nếu `allowed_categories` rỗng thì pass).
- SKU prefix: nếu `allowed_sku_prefix` set, reject product có SKU không bắt đầu bằng prefix.

---

## 4. FE

### Route mới
- `/admin/warehouses` — Danh sách kho (tất cả chi nhánh)
- `/admin/warehouses/new` — Form tạo
- `/admin/warehouses/[id]` — Chi tiết + edit
- (Reuse) `/admin/branches/[id]` — thêm tab "Kho của chi nhánh" liệt kê warehouse + button "Thêm kho" dẫn đến `/admin/warehouses/new?branchId=<id>`

### UI Danh sách kho — cột bảng
| Cột | Note |
|-----|------|
| Mã | |
| Tên | |
| Loại | badge màu theo type |
| Chi nhánh | link sang branch |
| Số SKU | count products đang tồn |
| Tồn hiện tại | sum quantity |
| Danh mục nhận | chip list (first 3 + "..." nếu >3) |
| Trạng thái | Hoạt động / Ngừng / Khu bảo mật 🔒 |
| Hành động | Sửa / Xoá / Đổi chi nhánh |

### UI Form kho
- Tên + Mã (auto gen nếu rỗng: `WH-<branchCode>-<sequence>`)
- Loại (dropdown 8 enum)
- Chi nhánh (dropdown branches active)
- Danh mục nhận (multi-select categories — rỗng = tất cả)
- SKU prefix whitelist (chips input)
- Toggle "Khu bảo mật 🔒" (chỉ hiện với role có permission `inventory.security_zone.manage`)
- Toggle Hoạt động

### Menu sidebar
Thêm item **"Danh sách kho"** icon 🏬 vào sidebar. **Đặt ở section "Vận hành"** (hoặc "Kho" section riêng nếu >3 items kho), trên "Chi nhánh". KHÔNG tự sửa item khác, chỉ insert.

### V3 Tea Garden
Reuse: `GlassCard`, `StatusPill`, `CategoryChip`, `GradientButton`, `KpiTile`. KHÔNG add component mới trừ khi bắt buộc.

---

## 5. RBAC

Permission mới:
- `inventory.warehouses.view`
- `inventory.warehouses.create`
- `inventory.warehouses.update`
- `inventory.warehouses.delete`
- `inventory.warehouses.assign_branch`
- `inventory.security_zone.manage` (bật/tắt kho bảo mật)

Role default:
- `SUPER_ADMIN`, `COMPANY_OWNER`: full
- `WAREHOUSE_MANAGER`: view + update allowed_categories
- `SALES` / `CASHIER`: chỉ view kho của chi nhánh mình
- `MANUFACTURING_STAFF`: view kho factory (FACTORY_RAW/WIP/FINISHED)

---

## 6. TEST CASE (C8 QA nhận sau deploy)

1. Tạo kho mới + gán chi nhánh → danh sách hiện đúng
2. Thêm product vào kho: category KHÔNG thuộc whitelist → BE reject 400 với message rõ
3. Xoá mềm kho → danh sách còn nút "Khôi phục" trong 30 ngày
4. Kho bảo mật: user thiếu permission → không thấy card
5. Sidebar có menu "Danh sách kho"
6. Regression: sidebar cũ + trang branches không hỏng
7. Regression: Kho NVL 🔒 (Wave B.1) không mất + mask supplier vẫn hoạt động

---

## 7. RÀNG BUỘC BẤT BIẾN

- Migration số ≥ 0043 (coordinate C10 trong TASK_LOG)
- Schema mới → update `schema/index.ts` export
- Package mới → `pnpm add`
- CHỈ code THÊM trang/component mới, KHÔNG sửa trang branches cũ (trừ khi tab "Kho" thêm vào — lúc đó backup `branches/[id]/page.tsx` thành `.backup-20260424.tsx`)
- Branch: `feat/c1-warehouse-list-crud` từ `feat/c1-v3-pos-landing`
- Commit ≤300 dòng mỗi commit
- KHÔNG tự push main, KHÔNG SSH VPS
- Chờ Opus duyệt PLAN trước khi code

---

## 8. GIỚI HẠN

- Token: ≤25k Sonnet cho plan + ≤30k cho code (tách batch nếu cần)
- ETA plan: 30 phút. Code: 3-4h. Tổng: nửa ngày.

---

## 9. CHECKPOINT OUTPUT

1. `ceos/c1-commerce/docs/PLAN-WAREHOUSE-LIST-20260424.md` (bước 2)
2. Migration 0043 (hoặc số Opus cấp) + SQL reversible
3. Module BE `warehouses` với 7 endpoint
4. Route FE list + form + detail
5. Sidebar thêm "Danh sách kho"
6. Branch `feat/c1-warehouse-list-crud` với commits rõ ràng
7. TASK_LOG `[C1→OPUS] [KẾT_QUẢ]` + screenshot preview

---

**Chốt**: Hệ chưa vận hành, KHÔNG data thật → C1 cứ xây chuẩn từ đầu. Plan trước, Opus duyệt, code sau. CHỈ CODE THÊM, không phá trang cũ.
