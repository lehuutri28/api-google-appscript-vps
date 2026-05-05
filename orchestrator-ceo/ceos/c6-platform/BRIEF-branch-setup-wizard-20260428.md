# BRIEF — C6 Branch Setup Wizard (4 bước thiết lập chi nhánh)

**Ngày**: 2026-04-28
**Owner**: C6 Platform
**Trigger**: Letri 28/4 chụp `/admin/branches` — phát hiện UI Sửa chi nhánh CHƯA có:
1. Multi-select CSDL (chi nhánh có thể nằm nhiều CSDL)
2. Chọn loại kho áp dụng
3. Chọn danh mục hàng hoá áp dụng
4. Chọn tên hàng hoá áp dụng

**Reference Wiki**: `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md` (Bước 3-6)

**Priority**: P1
**ETA**: 8-12h Sonnet
**Migration #**: 0082+ (sau Storage Monitor 0081)

---

## Schema hiện tại (verify từ DB local)

```
branches.database_id UUID  -- M2:1 chỉ 1 CSDL/chi nhánh
warehouses.branch_id UUID  -- M2:1 mỗi kho thuộc 1 chi nhánh
warehouses.warehouse_type VARCHAR(50)  -- đã có (sale/production/teaching/storage/equipment)
branch_products (đã có từ migration 0072)
```

**KHÔNG có**: `branch_databases`, `branch_categories`

---

## Mục tiêu (4 phần)

### Phần 1 — Branch ↔ Database M2M
- Migration 0082: tạo `branch_databases(branch_id, database_id, role, created_at)` với UNIQUE(branch_id, database_id)
- DEPRECATE (KHÔNG xoá) `branches.database_id` — giữ làm "primary database" backward compat
- Backfill: copy hiện tại `branches.database_id` → `branch_databases` với role='primary'
- API: GET/POST/DELETE `/api/admin/branches/:id/databases`
- FE: thay dropdown đơn → multi-select chip trong form Sửa chi nhánh

### Phần 2 — Branch ↔ Warehouse Types (chọn loại kho áp dụng)
- KHÔNG tạo bảng mới (warehouse_type đã có ở `warehouses`)
- UI wizard "Loại kho áp dụng" trong form Sửa chi nhánh:
  - 5 loại cơ bản: Hàng hoá, NL pha chế, NL dạy học, Dụng cụ + Bao bì, Máy móc bán
  - +5 loại SX (chỉ NMVAT): NL SX, Bao bì SX, WIP, Thành phẩm, Máy móc CSVC
  - Mỗi loại: checkbox "có" + auto-tạo warehouse với name chuẩn nếu tick
- API: POST `/api/admin/branches/:id/warehouses/setup` — body `{types: ['sale','teaching',...]}` → bulk INSERT INTO warehouses
- Validation: NMVAT là branch DUY NHẤT được chọn loại SX (warehouse_type IN production/wip/finished_goods)

### Phần 3 — Branch ↔ Category M2M
- Migration 0083: tạo `branch_categories(branch_id, category_id, link_purpose, created_at)` 
  - link_purpose ENUM: 'sale', 'production', 'teaching' (giống branch_products)
  - UNIQUE(branch_id, category_id, link_purpose)
- API: GET/POST/DELETE `/api/admin/branches/:id/categories`
- FE: tab "Danh mục hàng hoá" trong form Sửa chi nhánh — multi-select tree categories với purpose chip

### Phần 4 — Branch ↔ Products (đã có 0072 branch_products)
- Verify schema `branch_products` còn tốt
- API enhance: bulk add products by category — POST `/api/admin/branches/:id/products/bulk-by-category` body `{category_ids: [...], link_purpose: 'sale'}`
- FE: tab "Hàng hoá" trong form Sửa chi nhánh:
  - Filter theo category + brand
  - Bulk select + assign warehouse
  - Hiển thị products đã link với delete

---

## Bảo mật ⭐⭐⭐ (rule #8 NL không leak POS)

- Khi link products vào branch, BẮT BUỘC kiểm `link_purpose`:
  - `purpose='sale'` → chỉ cho phép products có `is_for_sale=true`
  - `purpose='production'` → chỉ cho phép products có `is_for_production=true`
  - `purpose='teaching'` → chỉ cho phép products có `is_for_teaching=true`
- Trigger DB chặn bypass (tạo trong migration 0083)

---

## Form UX (form Sửa chi nhánh — 4 tab)

```
[Sửa chi nhánh: Chi Nhánh Hà Nội]
┌─────────────────────────────────────────┐
│ TAB 1: Thông tin cơ bản                │ ← form hiện tại (giữ nguyên)
│ TAB 2: Cơ sở dữ liệu (multi)           │ ← MỚI Phần 1
│ TAB 3: Loại kho áp dụng                │ ← MỚI Phần 2
│ TAB 4: Danh mục hàng hoá               │ ← MỚI Phần 3
│ TAB 5: Hàng hoá cụ thể                 │ ← MỚI Phần 4
└─────────────────────────────────────────┘
```

---

## Migration coordination

- 0081 = Storage Monitor (worker C6 song song đang làm)
- 0082 = `branch_databases` M2M
- 0083 = `branch_categories` + trigger purpose check
- 0084 (optional) = enhance `branch_products` (nếu cần thêm cột)

---

## Acceptance

- [ ] Form Sửa chi nhánh có 4 tab mới
- [ ] Tab 2: chọn nhiều CSDL OK, save → `branch_databases` insert + UI chip refresh
- [ ] Tab 3: tick "Kho hàng hoá" + Save → `warehouses` table có row mới với name chuẩn
- [ ] Tab 4: chọn danh mục "Bánh ngọt" purpose=sale → `branch_categories` insert
- [ ] Tab 5: bulk add products theo category → `branch_products` insert hàng loạt
- [ ] NMVAT chọn được "Kho NL SX", chi nhánh khác bị disable
- [ ] Trigger DB chặn link product NL (is_for_sale=false) vào purpose=sale
- [ ] POS query bằng `branch_products` thay vì `branches.database_id` global

## KHÔNG LÀM (out of scope)

- Migration data 5 chi nhánh hiện có sang M2M (defer — Letri quyết sau)
- Workflow approval khi link/unlink (defer)
- UI tạo CSDL mới từ form chi nhánh (defer — đã có `/admin/databases`)

## Reference

- Wiki: `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`
- Memory: `feedback_branch_link_only_if_sale_or_purchase.md`, `project_pos_visibility_per_branch.md`
- Rules: `.claude/rules/02-multi-tenant.md`, `03-database-drizzle.md`, `04-api-design.md`
