# WIREFRAME — Inventory Lots + FEFO + HSD Alert + Recall

> Author: C14 Opus MAX QA — 2026-05-05
> Audience: Sonnet worker code theo spec này (KHÔNG tự design lại)
> Migration reserve: **0120 → 0125** (6 file)
> Module path: `apps/api/src/modules/inventory/lots/`
> FE path: `apps/web/src/app/admin/inventory/lots/`
> Effort estimate: **~16h Sonnet** (BE 8h + FE 6h + cron+test 2h)

---

## 0. Bối cảnh + nguyên tắc

- Đã có: `production_batches` (chi tiết lô SX) + `inventory_stock` (tồn theo CN+SP) + `inventory_transactions` (movement).
- Thiếu: bảng **`inventory_lots`** (tồn THEO LÔ — multi-batch per SKU per warehouse) + FEFO logic + HSD scan + Recall workflow.
- Drift rules:
  - Schema mới KHÔNG đặt FK đến `users`/`tenants` ở field rarely-used (memory rule). Chỉ FK product/branch/warehouse/production_batch.
  - NL sản xuất KHÔNG leak POS (4 lớp defense memory). UI list lọc theo `purpose` (sale/manufacturing/training).

---

## 1. Migration spec

### 0120_inventory_lots.sql (NEW)
```sql
CREATE TABLE inventory_lots (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL,
  database_id     UUID,                                    -- CSDL/năm
  branch_id       UUID NOT NULL,
  warehouse_id    UUID,
  product_id      UUID NOT NULL,
  lot_no          VARCHAR(80) NOT NULL,                    -- batch_no SX HOẶC mã NCC nhập
  production_batch_id UUID,                                -- FK → production_batches (nếu là SP nội bộ)
  supplier_id     UUID,                                    -- nếu nhập NCC
  source_type     VARCHAR(20) NOT NULL,                    -- 'manufactured' | 'purchased' | 'returned' | 'adjusted'
  mfg_date        DATE,
  exp_date        DATE,                                    -- HSD lô
  qty_initial     NUMERIC(15,3) NOT NULL DEFAULT 0,        -- nhập ban đầu
  qty_remaining   NUMERIC(15,3) NOT NULL DEFAULT 0,        -- tồn hiện tại
  unit_cost       NUMERIC(15,2),                           -- giá vốn lô
  status          VARCHAR(20) NOT NULL DEFAULT 'active',   -- active | expired | recalled | depleted | hold
  qc_status       VARCHAR(20) DEFAULT 'passed',            -- passed | pending | failed
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_inv_lots_branch_product_exp ON inventory_lots(branch_id, product_id, exp_date) WHERE status='active';
CREATE INDEX idx_inv_lots_exp_scan          ON inventory_lots(exp_date) WHERE status='active';
CREATE INDEX idx_inv_lots_lot_no            ON inventory_lots(lot_no);
CREATE INDEX idx_inv_lots_product           ON inventory_lots(product_id);
CREATE UNIQUE INDEX uq_inv_lots_branch_product_lot ON inventory_lots(branch_id, product_id, lot_no);
```

### 0121_lot_movements.sql (NEW)
```sql
CREATE TABLE lot_movements (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL,
  lot_id          UUID NOT NULL REFERENCES inventory_lots(id),
  movement_type   VARCHAR(20) NOT NULL,    -- 'in' | 'out' | 'transfer' | 'adjust' | 'recall'
  qty             NUMERIC(15,3) NOT NULL,
  qty_before      NUMERIC(15,3),
  qty_after       NUMERIC(15,3),
  reference_type  VARCHAR(40),             -- 'pos_order' | 'production_order' | 'transfer' | 'return' | 'recall_order'
  reference_id    UUID,
  from_warehouse_id UUID,
  to_warehouse_id   UUID,
  notes           TEXT,
  created_by      UUID,                    -- KHÔNG FK (drift rule)
  created_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_lot_mov_lot     ON lot_movements(lot_id, created_at DESC);
CREATE INDEX idx_lot_mov_ref     ON lot_movements(reference_type, reference_id);
```

### 0122_recall_orders.sql (NEW)
```sql
CREATE TABLE recall_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL,
  recall_code     VARCHAR(40) NOT NULL UNIQUE,        -- RC-2026-0001
  reason          TEXT NOT NULL,
  severity        VARCHAR(20) NOT NULL,               -- 'low' | 'medium' | 'high' | 'critical'
  status          VARCHAR(20) NOT NULL DEFAULT 'draft', -- draft | active | resolved | cancelled
  initiated_by    UUID,
  initiated_at    TIMESTAMPTZ DEFAULT now(),
  resolved_at     TIMESTAMPTZ,
  notes           TEXT
);

CREATE TABLE recall_order_lots (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recall_order_id UUID NOT NULL REFERENCES recall_orders(id) ON DELETE CASCADE,
  lot_id          UUID NOT NULL REFERENCES inventory_lots(id),
  qty_recalled    NUMERIC(15,3) DEFAULT 0,
  qty_returned    NUMERIC(15,3) DEFAULT 0
);

CREATE TABLE recall_affected_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recall_order_id UUID NOT NULL REFERENCES recall_orders(id) ON DELETE CASCADE,
  pos_order_id    UUID NOT NULL,
  customer_id     UUID,
  customer_phone  VARCHAR(20),
  customer_email  VARCHAR(120),
  notify_status   VARCHAR(20) DEFAULT 'pending',     -- pending | sent | failed | acknowledged
  notify_channel  VARCHAR(20),                        -- 'sms' | 'email' | 'both'
  notified_at     TIMESTAMPTZ,
  refund_status   VARCHAR(20) DEFAULT 'pending'      -- pending | refunded | replaced | declined
);
CREATE INDEX idx_recall_aff_recall ON recall_affected_orders(recall_order_id);
CREATE INDEX idx_recall_aff_phone  ON recall_affected_orders(customer_phone);
```

### 0123_pos_order_items_lot.sql (ALTER)
```sql
ALTER TABLE pos_order_items
  ADD COLUMN lot_id UUID,                  -- truy xuất KH đã mua lô nào
  ADD COLUMN lot_no VARCHAR(80);           -- denormalize cho recall scan nhanh
CREATE INDEX idx_pos_items_lot ON pos_order_items(lot_id) WHERE lot_id IS NOT NULL;
```

### 0124_inventory_lot_alerts.sql (NEW)
```sql
CREATE TABLE inventory_lot_alerts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL,
  lot_id          UUID NOT NULL REFERENCES inventory_lots(id),
  alert_level     VARCHAR(20) NOT NULL,    -- 'warn_30' | 'warn_15' | 'warn_7' | 'expired'
  scanned_at      TIMESTAMPTZ DEFAULT now(),
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by UUID
);
CREATE UNIQUE INDEX uq_lot_alert ON inventory_lot_alerts(lot_id, alert_level);
```

### 0125_seed_lot_status_enum.sql (SEED)
- Backfill `inventory_lots` từ `production_batches` đã có (mỗi batch tạo 1 lot ở warehouse SX).

**Down files**: tạo đủ 6 file `*_down.sql` reverse order.

---

## 2. Module BE — `apps/api/src/modules/inventory/lots/`

### File structure
```
lots/
├── lots.module.ts
├── lots.controller.ts
├── lots.service.ts
├── lots.dto.ts
├── fefo.service.ts                # logic chọn lô FEFO
├── recall.controller.ts
├── recall.service.ts
├── recall.dto.ts
├── lot-alerts.cron.ts             # @Cron daily 02:00
└── lots.repository.ts
```

### Endpoint list

| Method | Path | Body / Query | Response | Permission |
|---|---|---|---|---|
| GET    | `/api/inventory/lots` | `?branchId&productId&status&expBefore&page&limit` | `{ data: Lot[], total }` | `inventory.lot.read` |
| GET    | `/api/inventory/lots/:id` | — | `{ lot, movements: LotMovement[] }` | `inventory.lot.read` |
| POST   | `/api/inventory/lots` | `CreateLotDto` | `Lot` | `inventory.lot.create` |
| PATCH  | `/api/inventory/lots/:id` | `UpdateLotDto` (notes, status hold/active) | `Lot` | `inventory.lot.update` |
| POST   | `/api/inventory/lots/:id/adjust` | `{ qtyDelta, reason }` | `Lot` | `inventory.lot.adjust` |
| POST   | `/api/inventory/lots/transfer` | `{ lotId, toWarehouseId, qty }` | `LotMovement` | `inventory.lot.transfer` |
| GET    | `/api/inventory/lots/expiring` | `?days=30&branchId` | `Lot[]` (sorted by exp_date) | `inventory.lot.read` |
| GET    | `/api/inventory/lots/fefo-pick` | `?productId&branchId&qty` | `[{lotId, qty}]` | internal (POS) |
| POST   | `/api/inventory/recalls` | `CreateRecallDto` | `RecallOrder` | `inventory.recall.create` |
| GET    | `/api/inventory/recalls` | `?status&page` | `RecallOrder[]` | `inventory.recall.read` |
| GET    | `/api/inventory/recalls/:id` | — | `{ recall, lots, affectedOrders }` | `inventory.recall.read` |
| POST   | `/api/inventory/recalls/:id/scan-customers` | — | `{ count, affectedOrders[] }` | `inventory.recall.create` |
| POST   | `/api/inventory/recalls/:id/notify` | `{ channel: 'sms' \| 'email' \| 'both' }` | `{ sent, failed }` | `inventory.recall.notify` |
| POST   | `/api/inventory/recalls/:id/resolve` | `{ notes }` | `RecallOrder` | `inventory.recall.update` |
| POST   | `/api/inventory/recalls/:id/refund` | `{ posOrderId, mode: 'refund' \| 'replace' }` | — | `inventory.recall.refund` |

### Service signatures (key methods)

**`LotsService`**:
```
createLot(dto): tạo lô + insert movement type='in' + update inventory_stock.quantity += qty
adjustLot(id, qtyDelta, reason): update qty_remaining + log movement type='adjust' + audit
holdLot(id, reason): status='hold' (chặn FEFO chọn) + alert manager
listLots(filter): paginate + join product+branch+warehouse+supplier
listExpiring(days, branchId): WHERE status='active' AND exp_date <= NOW() + days ORDER BY exp_date ASC
```

**`FefoService`**:
```
pickLotsForOrder(productId, branchId, qty):
  1. SELECT * FROM inventory_lots
     WHERE product_id=? AND branch_id=? AND status='active' AND qty_remaining>0
     ORDER BY exp_date ASC NULLS LAST, created_at ASC
  2. Greedy fill: while remaining > 0, take min(lot.qty_remaining, remaining)
  3. Return [{lotId, lotNo, qty, expDate}]
  4. Throw InsufficientStockException nếu sum < qty
deductLot(lotId, qty, refType, refId, userId): qty_remaining -= qty; nếu =0 → status='depleted'; insert lot_movement type='out'
```

**`RecallService`**:
```
createRecall(dto): generate code RC-YYYY-NNNN sequential
scanAffectedCustomers(recallId):
  - SELECT DISTINCT customer info FROM pos_order_items poi
    JOIN pos_orders po ON poi.order_id=po.id
    JOIN customers c ON po.customer_id=c.id
    WHERE poi.lot_id IN (recall_order_lots)
  - INSERT recall_affected_orders
notifyCustomers(recallId, channel):
  - Loop affected orders → send SMS/email via NotificationService
  - Update notify_status
resolveRecall(id, notes): status='resolved' + auto status='recalled' cho all lots
refundOrder(recallId, posOrderId, mode):
  - Tạo return_order link recall_order_id
  - Nếu replace: tạo POS order mới qty tương đương
```

### DTO validation (Zod or class-validator)

```ts
CreateLotDto {
  branchId: uuid required
  warehouseId?: uuid
  productId: uuid required
  lotNo: string 1-80 required
  sourceType: enum ['manufactured','purchased','returned','adjusted']
  productionBatchId?: uuid (required if sourceType='manufactured')
  supplierId?: uuid (required if sourceType='purchased')
  mfgDate?: ISO date
  expDate?: ISO date (>= mfgDate, future preferred)
  qtyInitial: number > 0
  unitCost?: number >= 0
  notes?: string max 500
}

CreateRecallDto {
  reason: string min 10 max 1000 required
  severity: enum ['low','medium','high','critical']
  lotIds: uuid[] min 1 required
}
```

### RBAC permissions cần seed
- `inventory.lot.read` — staff_warehouse, manager, ceo
- `inventory.lot.create` / `update` / `adjust` / `transfer` — manager warehouse
- `inventory.recall.create` / `update` / `notify` / `refund` — manager + ceo only
- POS staff: KHÔNG được thấy lô NL bí mật → filter `product.is_for_sale=true OR is_for_purchase=true` ở list endpoint khi role=`pos_staff`.

### Audit log
Mọi POST/PATCH/adjust/recall → insert `event_log` (table có sẵn 0109) với:
`{ entity: 'inventory_lot' | 'recall_order', entity_id, action, actor_id, payload_diff, ip }`.

---

## 3. UI Wireframe FE

### Page 1: `/admin/inventory/lots/page.tsx` — danh sách lô

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [icon-box] Tồn lô NVL + Thành phẩm                          [+ Tạo lô]      │
├─────────────────────────────────────────────────────────────────────────────┤
│ Bộ lọc:                                                                     │
│ [Chi nhánh ▼ Tất cả ] [Kho ▼] [Sản phẩm ▼] [Trạng thái ▼ Đang dùng]         │
│ [HSD còn dưới ▼ Tất cả | 7 ngày | 15 ngày | 30 ngày]   [🔍 Tìm lô số]      │
├─────────────────────────────────────────────────────────────────────────────┤
│ Lô số    │ Sản phẩm        │ NCC/SX  │ Ngày SX  │ HSD       │ Tồn   │  ⚠️  │
│──────────┼─────────────────┼─────────┼──────────┼───────────┼───────┼──────│
│ A001-26  │ Trà Atiso 500g  │ Vua AT  │ 01/04/26 │ 01/06/26  │ 50    │ 🟢   │
│ A002-26  │ Trà Atiso 500g  │ Vua AT  │ 15/03/26 │ 15/05/26  │ 12    │ 🟡11d│
│ B007-25  │ Hương Vani      │ NCC ABC │ 10/02/26 │ 10/05/26  │ 8     │ 🔴 6d│
│ C012     │ Bột Matcha 1kg  │ Wecha SX│ 02/03/26 │ 02/05/26  │ 0     │ ⚫hết│
│ X099     │ Đường nâu 25kg  │ NCC X   │ —        │ 30/04/26  │ 5     │ 💀hsd│
├─────────────────────────────────────────────────────────────────────────────┤
│ [Tổng: 245 lô]                          ◀ 1 2 3 ... 12 ▶  [10/trang ▼]      │
└─────────────────────────────────────────────────────────────────────────────┘

Color code:
🟢 active, HSD > 30 ngày        Action: [Xem]
🟡 warn (15-30 ngày)            Action: [Xem] [Khuyến mãi xả]
🔴 critical (< 15 ngày)         Action: [Xem] [Xả gấp] [Hold]
💀 expired                      Action: [Xem] [Tiêu huỷ] (status=expired auto khoá bán)
⚫ depleted                     Action: [Xem lịch sử]
🚫 recalled                     Action: [Xem recall #]
⏸️ hold                         Action: [Xem] [Mở khoá]
```

Header brand: Crystal Glass theme matcha #4CAF50 + nâu #8B5E3C (memory rule).
Sidebar: ERP navigation chuẩn, active = "Kho > Tồn lô".
Mobile: collapse cột NCC + Ngày SX, giữ Lô / SP / HSD / Tồn / Action.

**Modal "+ Tạo lô"**:
```
┌─ Tạo lô tồn kho ─────────────────────────────────┐
│ Nguồn: ( ) Sản xuất nội bộ  ( ) Nhập NCC         │
│        ( ) Trả hàng         ( ) Điều chỉnh       │
│ Chi nhánh: [▼]    Kho: [▼]                       │
│ Sản phẩm:  [🔍 chọn SP, hiện tên + SKU]          │
│ Số lô*:    [_______________]                     │
│ Ngày SX:   [📅]   HSD*: [📅]                     │
│ SL nhập*:  [____]    Đơn vị: kg/cái              │
│ Giá vốn:   [____]                                │
│ Ghi chú:   [______________________________]      │
│                            [Huỷ] [Lưu lô]        │
└──────────────────────────────────────────────────┘
```

### Page 2: `/admin/inventory/lots/[id]/page.tsx` — chi tiết lô + lịch sử

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ← Lô A002-26 — Trà Atiso 500g                        [⏸ Hold] [✏️ Sửa]      │
├─────────────────────────────────────────────────────────────────────────────┤
│ ┌──── Thông tin lô ────┐  ┌──── Cảnh báo HSD ────┐                          │
│ │ Số lô:    A002-26    │  │ HSD: 15/05/26        │                          │
│ │ SP:       Trà Atiso  │  │ Còn: 11 ngày         │                          │
│ │ Nguồn:    Vua AT NCC │  │ Trạng thái: 🟡 Warn  │                          │
│ │ Ngày SX:  15/03/26   │  │ Đề xuất: Khuyến mãi  │                          │
│ │ SL nhập:  100        │  │           xả nhanh   │                          │
│ │ SL còn:   12         │  │                      │                          │
│ │ Giá vốn:  120k/SP    │  │                      │                          │
│ │ Trạng thái: Active   │  │                      │                          │
│ └──────────────────────┘  └──────────────────────┘                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ Lịch sử di chuyển (15 record)                                               │
│ Thời gian        │ Loại     │ SL    │ Tham chiếu       │ Người       │ Ghi  │
│──────────────────┼──────────┼───────┼──────────────────┼─────────────┼──────│
│ 04/05 14:32      │ Bán POS  │ -2    │ Đơn #INV-1234    │ NV Mai      │      │
│ 03/05 10:15      │ Bán POS  │ -3    │ Đơn #INV-1198    │ NV Hằng     │      │
│ 02/05 08:00      │ Điều chỉnh│ -1   │ Hỏng nhãn        │ Mgr CN HCM  │      │
│ 15/04 09:00      │ Nhập kho │ +100  │ PO-2026-045      │ Mgr CN HCM  │      │
│ ... [Xem thêm]                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│ KH đã mua từ lô này (truy xuất recall): [📋 Xuất danh sách CSV]             │
│ • 38 đơn hàng, 42 KH (hiện ở recall flow nếu cần)                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Page 3: `/admin/inventory/lots/expiring/page.tsx` — HSD sắp hết

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [icon-clock] Hạn sử dụng sắp hết                  [📥 Xuất Excel] [🔔 Alert]│
├─────────────────────────────────────────────────────────────────────────────┤
│ Tab: [ ⏰ Còn 7 ngày (8) ] [ 15 ngày (23) ] [ 30 ngày (54) ] [ 💀 Đã hết (3)]│
│ Filter CN: [▼ Tất cả 5 CN]    Filter loại: [▼ Tất cả | NL | TP]             │
├─────────────────────────────────────────────────────────────────────────────┤
│ HSD       │ Còn  │ Lô       │ SP            │ Tồn │ CN     │ Hành động      │
│───────────┼──────┼──────────┼───────────────┼─────┼────────┼────────────────│
│ 09/05/26  │ 5d   │ B007-25  │ Hương Vani    │ 8   │ HCM    │ [Xả] [Hold]    │
│ 11/05/26  │ 7d   │ D015-26  │ Trà sữa pre   │ 25  │ HN     │ [Xả] [Hold]    │
│ 15/05/26  │ 11d  │ A002-26  │ Trà Atiso     │ 12  │ HCM    │ [Xả]           │
│ ... sort by exp_date ASC                                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│ 💀 Đã hết HSD (auto khoá bán):                                              │
│ • X099 — Đường nâu 25kg — HSD 30/04 — Tồn 5 — CN HCM  [🗑 Tiêu huỷ]         │
└─────────────────────────────────────────────────────────────────────────────┘

Note: nút [Xả] = mở popup tạo voucher giảm giá lô đó (link sang module promo, ngoài scope).
```

### Page 4: `/admin/inventory/lots/recall/page.tsx` — danh sách + lệnh thu hồi

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [icon-alert] Lệnh thu hồi sản phẩm           [+ Tạo lệnh thu hồi mới]       │
├─────────────────────────────────────────────────────────────────────────────┤
│ Tab: [ 🔴 Đang xử lý (2) ] [ ✅ Đã giải quyết (8) ] [ 📝 Nháp (0) ]         │
├─────────────────────────────────────────────────────────────────────────────┤
│ Mã          │ Lý do          │ Mức độ │ Số lô │ Số KH │ Đã báo │ Trạng thái │
│─────────────┼────────────────┼────────┼───────┼───────┼────────┼────────────│
│ RC-2026-002 │ Hương Vani mốc │ 🔴 cao │ 2     │ 38    │ 38/38  │ Đang XL    │
│ RC-2026-001 │ Trà Atiso lỗi  │ 🟡 vừa │ 1     │ 12    │ 12/12  │ Đang XL    │
│ RC-2025-008 │ Đường ẩm       │ 🟢 nhẹ │ 1     │ 5     │ 5/5    │ ✅ Xong    │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Modal "+ Tạo lệnh thu hồi"** (3 step wizard):

```
Step 1/3: Chọn lô bị lỗi
┌──────────────────────────────────────────────────────┐
│ Lý do*: [_______________________________________]    │
│ Mức độ*: ( ) Nhẹ  (•) Vừa  ( ) Cao  ( ) Nguy hiểm    │
│                                                       │
│ Chọn lô:                                             │
│ [🔍 Tìm theo lô số / SP / NCC]                       │
│ ☑️ B007-25 — Hương Vani — HCM — Tồn 8                │
│ ☐ B008-25 — Hương Vani — HN — Tồn 15                 │
│                                                       │
│                              [Huỷ] [Tiếp →]          │
└──────────────────────────────────────────────────────┘

Step 2/3: Quét KH đã mua (auto)
┌──────────────────────────────────────────────────────┐
│ ⏳ Đang quét đơn POS có chứa lô này...               │
│ ✅ Tìm thấy 38 KH trong 42 đơn hàng                  │
│                                                       │
│ Phương thức báo:                                     │
│ ☑️ SMS (38 KH có SĐT)                                │
│ ☑️ Email (12 KH có email)                            │
│                                                       │
│ Mẫu tin (sửa được):                                  │
│ [Wecha thông báo: SP {tên_sp} lô {lô} bạn mua ngày  │
│  {ngày} có sự cố. Vui lòng mang đến CN gần nhất để  │
│  đổi/hoàn tiền. LH 1900xxx.]                         │
│                                                       │
│                       [← Lùi] [Tiếp →]               │
└──────────────────────────────────────────────────────┘

Step 3/3: Xác nhận
┌──────────────────────────────────────────────────────┐
│ Tóm tắt:                                             │
│ • 1 lô bị thu hồi: B007-25                           │
│ • 38 KH sẽ nhận SMS, 12 KH nhận email                │
│ • Tồn 8 SP sẽ chuyển status='recalled'               │
│ • Auto khoá bán lô này trên POS                      │
│                                                       │
│              [← Lùi] [✓ Tạo lệnh + Gửi báo]          │
└──────────────────────────────────────────────────────┘
```

**Detail recall page** `/admin/inventory/lots/recall/[id]/page.tsx`:
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ← RC-2026-002 — Hương Vani mốc                  Trạng thái: 🔴 Đang xử lý   │
├─────────────────────────────────────────────────────────────────────────────┤
│ Lô bị thu hồi:  B007-25 (HCM, tồn 8) + B009-25 (HN, tồn 15)                 │
│ Lý do:          Phát hiện mốc trắng 04/05/26                                │
│ Người tạo:      Letri — 04/05/26 16:20                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│ KH bị ảnh hưởng (38)         [📤 Gửi lại báo] [📥 Xuất CSV]                 │
│ Tên KH      │ SĐT       │ Đơn   │ SL │ Báo   │ Hoàn tiền  │ Action          │
│─────────────┼───────────┼───────┼────┼───────┼────────────┼─────────────────│
│ Nguyễn A    │ 0901xxx   │ #1234 │ 1  │ ✅ SMS │ ⏳ Pending  │ [Hoàn] [Đổi]    │
│ Trần B      │ 0902xxx   │ #1198 │ 2  │ ❌ Fail│ —          │ [Gọi tay]       │
│ ...                                                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│ [✓ Đánh dấu đã giải quyết]                                                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Business rule (đời thường)

- **FEFO (First Expired First Out)**: lô nào HSD gần nhất xuất trước. KHÔNG phải FIFO (theo ngày nhập).
- **HSD alert 3 mức**:
  - 🟡 còn 30 ngày: thông báo manager CN, đề xuất khuyến mãi xả.
  - 🟠 còn 15 ngày: alert mạnh, gợi ý xả gấp giảm 30-50%.
  - 🔴 còn 7 ngày: critical, manager phải xác nhận đã xử lý (acknowledge).
  - 💀 hết HSD: auto `status='expired'` + khoá bán + chờ tiêu huỷ.
- **Recall**: 1 lô lỗi → quét hết `pos_order_items WHERE lot_id=?` → group theo customer → SMS+email → tạo phiếu đổi/hoàn. KHÔNG xoá đơn cũ, chỉ link recall_order.
- **Hold**: manager nghi ngờ chất lượng → status='hold' → FEFO không chọn lô này → chờ QC.

---

## 5. Cron job

**`lot-alerts.cron.ts`**:
- `@Cron('0 2 * * *')` — daily 02:00 ICT:
  1. SELECT lots WHERE status='active' AND exp_date IS NOT NULL.
  2. Tính `daysLeft = exp_date - today`.
  3. Nếu `<= 0` → status='expired' + insert alert level='expired'.
  4. Nếu `<= 7` AND chưa có alert level='warn_7' → insert + push notification.
  5. Tương tự `<= 15` warn_15, `<= 30` warn_30.
- `@Cron('0 8 * * 1')` — weekly Monday 08:00:
  - Generate report HSD per CN → email tới manager từng CN.

---

## 6. Integration với module khác

| Module | Touch point |
|---|---|
| **POS** (orders create) | Trước khi commit order: gọi `FefoService.pickLotsForOrder` → split thành multi `pos_order_items` mỗi item gắn `lot_id`. Sau commit: `FefoService.deductLot` per item. |
| **Manufacturing** (production complete) | Sau khi `production_batches.qc_status='passed'` → tự động tạo `inventory_lot` source='manufactured' link `production_batch_id`. |
| **Returns (0119)** | Khi `return_orders.back_to_stock=true` AND còn HSD → nhập về lô gốc (qty_remaining += qty), insert lot_movement type='in' ref='return'. Nếu lô đã 'depleted' → tạo lô mới cùng lot_no + suffix `-RT`. |
| **Notifications** | RecallService gọi `NotificationService.sendSms` + `sendEmail` (giả định module có sẵn). |
| **Audit (0109 event_log)** | Mọi mutation lot/recall log đầy đủ. |

---

## 7. Edge case

1. **2 lô cùng SKU khác HSD** → 2 record `inventory_lots` riêng, FEFO sort theo exp_date ASC.
2. **Bán quá tồn 1 lô** → POS service split: lấy hết lô A (5/5), lấy tiếp lô B (3 còn lại). 2 `pos_order_items` cùng product_id, khác lot_id.
3. **Lô hết HSD nhưng còn tồn** → cron auto status='expired' → POS query lots `WHERE status='active'` → không thấy → block bán. UI hiện nút [Tiêu huỷ] tạo `lot_movement type='adjust'` qty=qty_remaining, set status='depleted'.
4. **Lô không có HSD** (hàng không date) → exp_date NULL, alert cron skip, FEFO sort NULLS LAST (xuất sau cùng).
5. **Recall lô đã bán hết (depleted)** → vẫn truy xuất KH qua `pos_order_items.lot_id` (đã denormalize). Không cần qty_remaining > 0.
6. **Transfer lô giữa 2 CN** → tạo movement `type='transfer'` + decrement lô gốc + tạo lô mới (cùng lot_no) ở CN đích HOẶC merge nếu đã có. Quy ước: TẠO LÔ MỚI cùng lot_no ở CN đích (unique key là branch+product+lot_no).
7. **Lô NL bí mật** → endpoint list filter theo role: pos_staff KHÔNG thấy lots của product có `is_for_sale=false` (memory rule security NL).
8. **Adjust âm vượt tồn** → reject `BadRequest 'Qty adjust vượt tồn lô'`.
9. **POS offline mode** → sync sau, FEFO chạy server-side khi commit, KHÔNG client-side.
10. **Recall code collision** → seq generator `nextval('recall_seq_2026')` per năm.

---

## 8. Test plan (Sonnet code thêm)

- Unit: FefoService.pickLotsForOrder với 0 / 1 / N lô + insufficient + null exp_date.
- Unit: cron 4 mức alert (mock today).
- Integration: POS create order → check lot deducted + movement insert.
- E2E: tạo recall → scan customers → notify (mock SMS) → resolve.
- RBAC: pos_staff GET /lots filter NL bí mật.

---

## 9. Task decomposition cho Sonnet

- [ ] Sonnet: Migration 0120-0125 + down (1.5h)
- [ ] Sonnet: Schema drizzle `inventory-lots.ts` + `recall-orders.ts` (0.5h)
- [ ] Sonnet: `LotsService` + `LotsRepository` + controller + DTO (3h)
- [ ] Sonnet: `FefoService` + integrate POS orders.service (2h)
- [ ] Sonnet: `RecallService` + controller + 3-step wizard endpoints (2h)
- [ ] Sonnet: `lot-alerts.cron.ts` 4 mức (1h)
- [ ] Sonnet: FE 4 page (list / detail / expiring / recall + recall-detail) (5h)
- [ ] Sonnet: Hook integration manufacturing complete + return back-to-stock (1h)
- [ ] Sonnet: Test unit + e2e (1h)

**Total: ~16h Sonnet**.

---

## 10. Cần CEO duyệt (trước khi Sonnet code)

1. ✅ Confirm migration range 0120-0125 không đụng worker khác (check TASK_LOG).
2. ⚠️ Confirm SMS gateway nào dùng cho recall (ESMS / Stringee / Twilio?).
3. ⚠️ Confirm email template recall ai duyệt nội dung pháp lý (Letri).
4. ⚠️ Confirm có cho `pos_staff` xem lô SP bán không, hay chỉ manager? (default: manager-up).
