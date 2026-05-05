# UAT — LUONG 7 & 8: Truy Xuất Lô + Báo Cáo SX Tổng Hợp

**Ngày:** 2026-04-28
**Tester:** C8-QA (claude-sonnet-4-6)
**Phạm vi:** Luồng 7 (Truy xuất lô TP→NL→NCC) + Luồng 8 (Báo cáo SX tổng hợp)
**Phương pháp:** Code review tĩnh (read-only) — không chạy live

---

## LUONG 7: Truy Xuất Lô — TP → NL → NCC

### Trang kiểm tra: `/admin/manufacturing/batches`

**File:** `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/batches/page.tsx`

### Kết quả kiểm tra

#### 7.1 UI truy xuất timeline

| Hạng mục | Kết quả | Ghi chú |
|---|---|---|
| Danh sách lô hiển thị | Fallback MOCK khi API fail | MOCK có 4 lô: BATCH-2026-001/002/003/000 |
| Search theo số lô | Có — nhập + Enter hoặc bấm nút | Chỉ BATCH-2026-001 ra MOCK_DETAIL |
| Timeline truy xuất | Có UI — hiển thị theo `buildTimeline()` | |
| Hiển thị NL trong timeline | Có — lặp `rawMaterials[]` | |
| Hiển thị lô NCC (supplierBatch) | Có — field `supplierBatch` trong MOCK_DETAIL | |
| Hiển thị phân phối chi nhánh | Có — lặp `distributions[]` | |
| Link tới phiếu NHẬP gốc | KHÔNG CÓ | Bug P1 — xem bên dưới |
| CO/CQ | KHÔNG CÓ | Bug P1 — xem bên dưới |

#### 7.2 Backend — Endpoint truy xuất lô

| Endpoint | Tồn tại trong controller? | Ghi chú |
|---|---|---|
| `GET /manufacturing/batches` | KHÔNG | Không có trong `manufacturing.controller.ts` |
| `GET /manufacturing/batches/:id` | KHÔNG | Không có |
| `POST /manufacturing/batches/:id/recall` | KHÔNG | Không có |

**Kết luận Backend Luồng 7:** Toàn bộ 3 endpoint truy xuất lô CHƯA được implement trong `ManufacturingController`. Frontend fallback sang MOCK_BATCHES / MOCK_DETAIL 100% thời gian.

#### 7.3 Schema kiểm tra

**Bảng `manufacturing_batches`** (schema/manufacturing.ts dòng 76-89):

```
id, tenantId, branchId, batchNumber, moId, productId,
manufacturedDate, expiryDate,
rawMaterials: jsonb    ← lưu NL nhưng là free-form JSON, không FK
distributions: jsonb   ← phân phối chi nhánh, không FK
isRecalled: boolean
```

**Bảng `production_batches`** (schema/production-batches.ts):

```
id, tenantId, batchNo, productionOrderId, productId,
qtyProduced, productionDate, expDate, qcStatus
```

**Phát hiện:**
- Có 2 bảng batch riêng biệt (`manufacturing_batches` và `production_batches`) — có thể gây nhầm lẫn/data inconsistency
- `rawMaterials: jsonb` không có FK → không thể JOIN với bảng purchase_orders hay suppliers để lấy NCC thực tế
- Không có FK tới bảng `stock_documents` hay `purchase_orders` → không trace được phiếu NHẬP gốc
- Không có field `co_number`, `cq_number` hay `certificate_of_origin` trong cả 2 bảng batch

---

### BUG LUONG 7

**BUG-MFG-L7-001 — P0: Backend thiếu hoàn toàn 3 endpoint truy xuất lô**

- Ảnh hưởng: Toàn bộ trang `/admin/manufacturing/batches` chỉ hiện mock data giả
- Endpoint cần: `GET /manufacturing/batches`, `GET /manufacturing/batches/:batchNumber`, `POST /manufacturing/batches/:id/recall`
- Root cause: `ManufacturingController` không có route nào cho `batches`
- Severity: P0 — chức năng không hoạt động trên production

**BUG-MFG-L7-002 — P1: Không có link phiếu NHẬP gốc từ timeline NL**

- Timeline hiển thị NL nhưng không có hyperlink tới phiếu nhập kho NCC gốc
- `rawMaterials` lưu dạng `{ name, qty, unit, supplierBatch? }` — không có `purchaseOrderId` hay `stockDocumentId`
- Kế toán không thể trace ngược về chứng từ NHẬP để đối chiếu CO/CQ

**BUG-MFG-L7-003 — P1: CO/CQ (giấy chứng nhận xuất xứ) không được lưu và hiển thị**

- Schema `manufacturing_batches.rawMaterials` (jsonb) không có field CO/CQ
- Timeline không hiển thị CO, CQ của NCC
- Cần thêm field `coNumber`, `cqNumber` vào jsonb structure hoặc link tới bảng `certificates`

**BUG-MFG-L7-004 — P2: Hai bảng batch song song gây nhập nhằng**

- `manufacturing_batches` (schema/manufacturing.ts) vs `production_batches` (schema/production-batches.ts)
- Chưa rõ frontend dùng bảng nào, service chưa implement nên chưa rõ sự khác nhau thực tế
- Cần clarify và hợp nhất nếu overlap

**BUG-MFG-L7-005 — P2: Recall chỉ hoạt động local state**

- `handleRecall()` gọi `POST /manufacturing/batches/:id/recall` — endpoint CHƯA tồn tại
- Khi fail, code **vẫn cập nhật local state** sang `recalled` như thành công
- Toast: "Thu hồi lô (local — endpoint chưa có)" → production sẽ không ghi vào DB

**BUG-MFG-L7-006 — P2: Click lô trong bảng chỉ mở MOCK_DETAIL cho BATCH-2026-001**

```tsx
onClick={() => { setSearch(b.batchNumber); setSelectedBatch(b.id === '1' ? MOCK_DETAIL : null); }}
```

- Các lô khác (id !== '1') → selectedBatch = null → không có timeline
- Hardcode `b.id === '1'` là bug logic rõ ràng

---

## LUONG 8: Báo Cáo SX Tổng Hợp

### Trang kiểm tra: `/admin/manufacturing/reports`

**File:** `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/reports/page.tsx`

### Kết quả kiểm tra

#### 8.1 Endpoint báo cáo

| Endpoint (FE gọi) | Tồn tại backend? | Fallback? |
|---|---|---|
| `GET /manufacturing/reports/yield` | KHÔNG | MOCK_YIELD |
| `GET /manufacturing/reports/cost` | KHÔNG | MOCK_COST |
| `GET /manufacturing/reports/plan-vs-actual` | KHÔNG | MOCK_PLAN_VS_ACTUAL |
| Export Excel | CHƯA | `alert('endpoint chưa có')` |

**Kết luận:** 4/4 endpoint báo cáo SX CHƯA tồn tại trong backend.

#### 8.2 So sánh số liệu dashboard vs báo cáo

| Nguồn dữ liệu | Endpoint thực | Số liệu |
|---|---|---|
| Dashboard SX (`/admin/manufacturing`) | `GET /manufacturing/dashboard` | **THỰC** (query DB) |
| Báo cáo SX (`/admin/manufacturing/reports`) | 3 endpoint chưa có | **MOCK** |
| Lệnh SX (`/admin/manufacturing/orders`) | `GET /manufacturing/orders` | **THỰC** (query DB) |
| Hao hụt (`/admin/manufacturing/waste`) | `GET /manufacturing/waste/dashboard` | **MOCK** (apiFetch → MOCK_DASHBOARD fallback) |
| Giá thành (`/admin/manufacturing/cost`) | Không gọi apiFetch | **MOCK hoàn toàn** (MOCK_COSTS hardcode) |

**KHÔNG có trang nào khớp số liệu với trang nào** — vì báo cáo/waste/cost đều dùng data mock riêng biệt, không liên quan đến DB.

#### 8.3 Kiểm tra logic KPI trên trang Reports

```
avgYield = average(yieldData[].yieldPct)      ← MOCK: (97.4 + 60.0 + 95.0) / 3 = 84.1%
totalOutput = sum(yieldData[].producedQty)    ← MOCK: 487 + 120 + 285 = 892 (đơn vị khác nhau: kg + kg + lít)
avgCostPerUnit = average(costData[].costPerUnit) ← MOCK: (25668 + 30000) / 2 = 27834 ₫
```

**Phát hiện logic bug:** `totalOutput` cộng số lượng nhiều đơn vị khác nhau (kg + lít) thành 1 số duy nhất "892 kg" — không có conversion factor → **sai về kế toán**.

#### 8.4 Dashboard SX (page.tsx) — chỉ dùng MOCK

```
MOCK_KPI = { todayOutput: 1842, todayTarget: 2420, oee: 84.2, ... }
```

Dashboard SX **KHÔNG gọi apiFetch** cho KPI tiles. Chỉ có `getDashboard()` endpoint (count MO, BOM) nhưng FE không dùng endpoint này cho KPI chính. FE hardcode mock data trực tiếp.

#### 8.5 Hiệu suất tab (tab Efficiency)

- Tab "Hiệu suất" hiển thị placeholder "cần endpoint `/manufacturing/work-hours`"
- Bảng `manufacturing_work_hours` đã có trong schema nhưng:
  - Không có endpoint GET
  - FE không fetch — chỉ hiện thông báo thiếu data

---

### BUG LUONG 8

**BUG-MFG-L8-001 — P0: 3 endpoint báo cáo SX chưa tồn tại**

- `GET /manufacturing/reports/yield` — chưa có
- `GET /manufacturing/reports/cost` — chưa có
- `GET /manufacturing/reports/plan-vs-actual` — chưa có
- Toàn bộ trang `/admin/manufacturing/reports` chỉ hiện MOCK

**BUG-MFG-L8-002 — P0: Export Excel báo cáo SX không hoạt động**

- Button "Export Excel" chỉ gọi `setTimeout → alert('endpoint chưa có')`
- Không có API, không tạo file — tính năng là placeholder
- Ảnh hưởng: Kế toán/quản lý không thể lấy báo cáo SX ra ngoài hệ thống

**BUG-MFG-L8-003 — P0: Dashboard SX dùng MOCK_KPI hardcode, không query DB**

- `MOCK_KPI = { todayOutput: 1842, todayTarget: 2420, oee: 84.2, ... }` hardcode trong component
- Backend có `getDashboard()` trả về count MO/BOM, nhưng FE không dùng cho KPI chính
- Số liệu dashboard SX không phản ánh thực tế sản xuất

**BUG-MFG-L8-004 — P0: Waste page gọi `/manufacturing/waste/dashboard` — endpoint CHƯA tồn tại**

- `apiFetch('/manufacturing/waste/dashboard')` → 404 → fallback MOCK
- `ManufacturingController` không có route `waste/dashboard`
- Hao hụt hiển thị mock data, không khớp với scrap records thực trong DB (`manufacturing_scrap` table)

**BUG-MFG-L8-005 — P0: Giá thành page (`/manufacturing/cost`) không gọi API**

- Không có `apiFetch` call — dùng MOCK_COSTS hardcode
- Không có cơ chế fetch từ DB dù có `production-cost.ts` schema
- Giá thành hiển thị là số giả, không liên quan DB

**BUG-MFG-L8-006 — P1: Số liệu KHÔNG đồng nhất giữa các trang**

- Dashboard SX: MOCK_KPI riêng (todayOutput=1842)
- Orders: real DB data
- Reports/Yield: MOCK_YIELD riêng (MO-2026-001, MO-2026-002, MO-2026-003)
- Waste: MOCK_DASHBOARD riêng
- Cost: MOCK_COSTS riêng (BATCH-2026-001, BATCH-2026-003)
- Không có trang nào có cùng data source → số liệu tổng hợp không thể đối chiếu

**BUG-MFG-L8-007 — P2: `totalOutput` cộng số lượng các đơn vị khác nhau**

- kg + lít + gói = hiển thị "892 kg" (sai đơn vị)
- Cần group by unit hoặc chỉ sum cùng đơn vị

**BUG-MFG-L8-008 — P2: Tab Hiệu suất placeholder — endpoint work-hours chưa có**

- `manufacturing_work_hours` table có schema nhưng không có GET endpoint
- FE hiển thị thông báo "cần endpoint" — chức năng chưa triển khai

---

## TÓM TẮT BUG THEO MỨC ĐỘ

### P0 — Blocker (chức năng không hoạt động)

| ID | Mô tả | Luồng |
|---|---|---|
| BUG-MFG-L7-001 | 3 endpoint truy xuất lô chưa có trong backend | 7 |
| BUG-MFG-L8-001 | 3 endpoint báo cáo SX chưa có | 8 |
| BUG-MFG-L8-002 | Export Excel placeholder — không tạo file | 8 |
| BUG-MFG-L8-003 | Dashboard SX KPI hardcode MOCK, không query DB | 8 |
| BUG-MFG-L8-004 | `/manufacturing/waste/dashboard` endpoint chưa tồn tại | 8 |
| BUG-MFG-L8-005 | Cost page không gọi API — 100% mock | 8 |

### P1 — High (logic sai, data không đáng tin)

| ID | Mô tả | Luồng |
|---|---|---|
| BUG-MFG-L7-002 | Không link phiếu nhập gốc từ timeline NL | 7 |
| BUG-MFG-L7-003 | CO/CQ không lưu trong schema batch | 7 |
| BUG-MFG-L7-005 | Recall update local state dù API fail | 7 |
| BUG-MFG-L8-006 | Số liệu không đồng nhất giữa các trang SX | 8 |

### P2 — Medium (UX/logic minor)

| ID | Mô tả | Luồng |
|---|---|---|
| BUG-MFG-L7-004 | 2 bảng batch song song gây nhập nhằng | 7 |
| BUG-MFG-L7-006 | Hardcode `id === '1'` mở MOCK_DETAIL | 7 |
| BUG-MFG-L8-007 | totalOutput cộng nhầm đơn vị (kg + lít) | 8 |
| BUG-MFG-L8-008 | Tab Hiệu suất placeholder, chưa có endpoint | 8 |

---

## ĐÁNH GIÁ TỔNG THỂ

### Luồng 7 — Truy xuất lô

**Trạng thái: FAIL**

- UI shell đầy đủ, UX timeline đẹp
- Backend: 0/3 endpoint tồn tại
- Schema: thiếu FK tới purchase_orders, thiếu CO/CQ
- Không thể trace TP → NL → NCC trên production

### Luồng 8 — Báo cáo SX tổng hợp

**Trạng thái: FAIL**

- Backend: 0/4 endpoint tồn tại (yield, cost, plan-vs-actual, export)
- Dashboard KPI: mock hardcode
- Waste: mock, Cost: mock — không khớp với bất kỳ nguồn DB nào
- Số liệu 5 trang SX (dashboard, orders, reports, waste, cost) từ 5 nguồn mock khác nhau → không thể dùng cho kế toán/quản lý thực tế

---

## ĐỀ XUẤT SỬA (ưu tiên)

**Sprint gần nhất cần làm:**

1. Implement `GET /manufacturing/batches` + `GET /manufacturing/batches/:batchNumber` trong ManufacturingController/Service
2. Implement `GET /manufacturing/reports/yield` — join manufacturing_orders + products
3. Implement `GET /manufacturing/reports/cost` — join production_cost + manufacturing_orders
4. Thêm `purchaseOrderId` vào `rawMaterials` jsonb trong manufacturing_batches schema
5. Implement `GET /manufacturing/waste/dashboard` hoặc dùng existing `scrap` data
6. Dashboard SX: replace MOCK_KPI bằng real API call tới `GET /manufacturing/dashboard`

**Cần CEO duyệt trước khi implement:**

- Hợp nhất `manufacturing_batches` và `production_batches` hay giữ 2 bảng?
- CO/CQ lưu trong jsonb hay link tới bảng `certificates` riêng?
