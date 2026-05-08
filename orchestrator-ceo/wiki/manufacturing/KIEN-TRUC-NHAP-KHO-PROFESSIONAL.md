# Kiến trúc Nhập kho — ERP Wecha Professional
> Letri 8/5/2026 — Wave 1/3 Re-architect module Nhập kho

---

## 1. Flow tổng quan: Login → Nhập kho

```
┌─────────────────────────────────────────────────────────────────────┐
│  1. Login                                                           │
│     POST /auth/login  →  JWT + danh sách CSDL user được quyền      │
│                                                                     │
│  2. Chọn CSDL (bắt buộc)                                           │
│     GET /api/databases/me  →  list CSDL theo năm                   │
│     FE lưu: X-Database-Year header + localStorage.dbYear           │
│                                                                     │
│  3. Header chọn Chi nhánh                                           │
│     Dropdown header: "Chi nhánh đang làm việc"                     │
│     GET /api/branches?tenantId=...  →  branches user được gán       │
│     FE lưu: X-Branch-Id header                                     │
│                                                                     │
│  4. Vào module Nhập kho                                             │
│     /inventory/import                                               │
│                                                                     │
│  5. Chọn Kho đích                                                   │
│     GET /api/branches/me/warehouses?branchId=<id>                  │
│     Filter theo branch_type:                                        │
│       STORE  → [SALES, TRAINING]  (không hiện PRODUCTION)          │
│       FACTORY → [PRODUCTION, SALES]                                 │
│                                                                     │
│  6. Tìm Sản phẩm                                                    │
│     GET /api/inventory/products/searchable                          │
│     ?branchId=<id>&warehouseType=SALES&search=trà                  │
│     → filter theo link_purpose + branch_type + bảo mật NL SX       │
│                                                                     │
│  7. Tạo phiếu nhập                                                  │
│     POST /api/stock-documents  →  DRAFT → CONFIRMED                 │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Permission Matrix 4 layer

```
Layer 1: CSDL (X-Database-Year header)
  ┌──────────────────────────────────────────────────────┐
  │ User cần quyền system.database.access.<year>        │
  │ SUPER_ADMIN → mọi năm                               │
  │ User thường → năm hiện tại + 1 năm trước (read-only)│
  │ Năm đóng → chỉ READ (trừ audit/correction perm)     │
  └──────────────────────────────────────────────────────┘

Layer 2: Branch (user_branches table)
  ┌──────────────────────────────────────────────────────┐
  │ user_branches (user_id, branch_id, is_default)      │
  │ User chỉ thấy branch mình được gán                  │
  │ Scope 'all' trong user_roles → thấy mọi branch      │
  └──────────────────────────────────────────────────────┘

Layer 3: Warehouse (branch_type × warehouse_type rule)
  ┌─────────────────────┬─────────────────────────────────┐
  │ branch_type         │ warehouse_type được phép        │
  ├─────────────────────┼─────────────────────────────────┤
  │ STORE               │ SALES, TRAINING                 │
  │ FACTORY             │ PRODUCTION, SALES               │
  │ TRAINING_CENTER     │ TRAINING                        │
  │ WAREHOUSE_HUB       │ CENTRAL, SALES                  │
  └─────────────────────┴─────────────────────────────────┘
  isSecurityZone=true → yêu cầu 'manufacturing.warehouse.view'

Layer 4: Product (branch_products × product flags)
  ┌──────────────────────────────────────────────────────┐
  │ warehouseType=PRODUCTION:                           │
  │   link_purpose IN ('production', 'both')            │
  │   products.is_for_production = true                 │
  │                                                     │
  │ warehouseType=SALES:                                │
  │   link_purpose IN ('sale', 'purchase', 'both')      │
  │   products.is_for_sale = true OR is_for_purchase    │
  │   KHÔNG hiện: is_for_production-only               │
  │                                                     │
  │ warehouseType=TRAINING:                             │
  │   products.product_type = 'training_material'       │
  │   OR products.is_for_teaching = true               │
  │                                                     │
  │ Defense layer bảo mật NL SX:                        │
  │   Nếu user KHÔNG có 'manufacturing.warehouse.view'  │
  │   → CHẶN mọi product có is_secret_recipe=true      │
  │   → CHẶN product_type='material' + FACTORY-only    │
  └──────────────────────────────────────────────────────┘
```

---

## 3. API Endpoint Design

### 3.1 Endpoint mới: GET /api/inventory/products/searchable

```
Mục đích: Tìm SP để thêm vào phiếu nhập kho — có filter theo warehouse context

Query params:
  branchId      uuid  (required)   — chi nhánh đang làm việc
  warehouseType string             — 'PRODUCTION' | 'SALES' | 'TRAINING'
  search        string             — tìm theo name / sku / barcode
  limit         number default 50  — max results
  dbYear        number (optional)  — X-Database-Year context

Permission check:
  - user phải có branchId trong user_branches
  - user phải có permission 'inventory.import' (via role_permissions/roles.permissions JSONB)

Filter SP theo warehouseType:
  PRODUCTION:
    branch_products.link_purpose IN ('production', 'both')
    products.is_for_production = true
  SALES:
    branch_products.link_purpose IN ('sale', 'purchase', 'both')
    products.is_for_sale = true OR products.is_for_purchase = true
  TRAINING:
    products.is_for_teaching = true
    OR products.product_type = 'training_material'

Bảo mật output (tuyệt đối không leak):
  - KHÔNG trả: cost_price, bom_id, supplier_id, cost_breakdown, is_secret_recipe
  - CHỈ trả: id, name, sku, barcode, unit, categoryName, salePrice (sellingPrice), currentStock

Response:
  { data: SearchableProduct[], total: number, hasMore: boolean }

SearchableProduct:
  id: string
  name: string
  sku: string | null
  barcode: string | null
  unit: string
  categoryName: string | null
  salePrice: number
  currentStock: number (từ inventory_stock.quantity, default 0)
```

### 3.2 Endpoint mới: GET /api/branches/me/warehouses

```
Mục đích: Lấy danh sách kho user được phép theo chi nhánh đang chọn

Query params:
  branchId  uuid  (default: X-Branch-Id header)

Logic:
  1. Lấy branch → xác định branch_type
  2. Filter warehouses theo branch_type × warehouse_type rule:
     STORE: chỉ SALES + TRAINING (ẩn PRODUCTION)
     FACTORY: PRODUCTION + SALES
  3. Bổ sung allowedActions theo permission user:
     'inward'   → cần 'inventory.import'
     'outward'  → cần 'inventory.export'
     'transfer' → cần 'inventory.transfer'
  4. KHÔNG trả kho isSecurityZone=true nếu user thiếu 'manufacturing.warehouse.view'

Response:
  [{
    id: string
    name: string
    code: string | null
    warehouseType: string
    warehouseSystem: string | null
    allowedActions: ('inward' | 'outward' | 'transfer')[]
  }]
```

### 3.3 Endpoint cũ cần fix: GET /api/inventory/stock

```
Vấn đề hiện tại:
  - Không filter theo warehouse_type
  - Trả cost_price (vi phạm bảo mật NL SX)
  - Không check user_branches

Fix cần làm (Wave 3):
  - Thêm warehouseId query param
  - Xóa costPrice khỏi response trừ user có quyền inventory.cost.view
  - Validate branchId thuộc user_branches trước khi trả data
```

---

## 4. State Machine phiếu nhập (Phase 1 — defer PENDING/CANCELLED)

```
                  ┌──────────┐
    [tạo phiếu]   │  DRAFT   │
   ─────────────→ │          │
                  └────┬─────┘
                       │ [xác nhận nhập kho]
                       │ kiểm tra:
                       │  - tất cả item có quantity > 0
                       │  - warehouseId tồn tại + user có quyền
                       │  - branchId khớp user_branches
                       ▼
                  ┌──────────────┐
                  │  CONFIRMED   │ ← cập nhật inventory_stock
                  │              │ ← tạo inventory_transactions
                  └──────────────┘

Phase 2 (defer):
  DRAFT → PENDING_APPROVAL (nếu cross-branch hoặc giá trị lớn)
  PENDING_APPROVAL → CONFIRMED (sau approval_engine duyệt)
  DRAFT/PENDING → CANCELLED (user huỷ)
```

---

## 5. Edge Case và Error Handling

| Edge Case | Xử lý |
|-----------|-------|
| branchId không thuộc user_branches | 403 Forbidden — không lộ branch tồn tại/không |
| warehouseType=PRODUCTION mà branch là STORE | 400 Bad Request — "Chi nhánh STORE không có kho SX" |
| SP có is_secret_recipe=true, user không có 'manufacturing.warehouse.view' | Filter ra khỏi kết quả hoàn toàn (không 403, tránh leak tên SP) |
| branchId không tồn tại / deleted | 404 Branch not found |
| search rỗng | Trả 50 SP đầu theo ORDER BY name |
| search barcode chính xác | Ưu tiên match barcode = q trước ILIKE |
| warehouseId null trên inventory_stock | currentStock = 0 (stock chưa khởi tạo) |
| link_purpose='both' + PRODUCTION | Include nếu warehouseType=PRODUCTION |
| limit > 200 | Cap xuống 200 |
| SP deleted_at IS NOT NULL | Exclude hoàn toàn |
| SP is_active = false | Exclude |

---

## 6. Quy trình 4 bước thêm SP vào dropdown nhập kho

```
Bước 1: Catalog Vận Hành — thêm/kích hoạt SP
  Đường dẫn: /admin/catalog
  Action: gán product_type, is_for_sale / is_for_purchase / is_for_production / is_for_teaching
  Kết quả: SP xuất hiện trong catalog, chưa thấy trong nhập kho

Bước 2: Cho phép mua/sản xuất
  is_for_purchase = true  → nhập hàng thương mại
  is_for_production = true → nhập NL/bán thành phẩm SX
  is_for_teaching = true  → nhập NL dạy học
  Kết quả: SP đủ điều kiện link chi nhánh

Bước 3: Link vào chi nhánh (branch_products)
  Đường dẫn: /admin/branches/<id>/products
  Body: { productId, linkPurpose: 'purchase' | 'production' | 'teaching' | 'both' }
  Validate: app layer check flag trước INSERT — DB trigger enforce layer 2
  Kết quả: SP được phép xuất hiện trong kho chi nhánh đó

Bước 4: Assign kho cụ thể (inventory_stock khởi tạo)
  Khi tạo phiếu nhập CONFIRMED lần đầu → upsert inventory_stock (quantity += ...)
  Hoặc bulk-assign qua /admin/catalog/assign-warehouses
  Kết quả: SP hiện trong dropdown nhập kho + currentStock tracking
```

---

## 7. Migration 0151

Migration 0151 KHÔNG cần — `branch_products.link_purpose` đã tồn tại (migration 0072).
`warehouses.warehouse_type` đã tồn tại (databases.ts).

Nếu trong quá trình kiểm tra prod phát hiện thiếu → tạo migration ALTER ADD.

---

## 8. Các việc còn lại (Wave 2 FE + Wave 3 nâng cao)

Wave 2 (FE):
  - Component dropdown kho (filter theo branch_type × warehouse_type)
  - Component tìm SP với debounce search + infinite scroll
  - Form phiếu nhập: line items, quantity, ghi chú, xác nhận
  - State machine DRAFT → CONFIRMED UI (confirm dialog + loading)

Wave 3 (nâng cao):
  - Fix GET /api/inventory/stock: thêm warehouseId param + ẩn cost_price
  - PENDING_APPROVAL flow nếu cross-branch hoặc đơn lớn
  - CANCELLED flow + reason
  - Lot tracking (FEFO) khi nhập NL có hạn sử dụng
  - Audit log mọi lần xem NL (NĐ 13/2023)
