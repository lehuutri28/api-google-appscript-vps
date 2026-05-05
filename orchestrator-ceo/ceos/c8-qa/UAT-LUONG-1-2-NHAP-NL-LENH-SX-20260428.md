# UAT REPORT - Luồng 1 + 2
**Ngày test:** 2026-04-28
**Tester:** C8-QA (Worker Sonnet 4.6)
**Phương pháp:** Code trace (không có token prod) + static analysis

---

## LUỒNG 1: Nhập NL → Tồn NL → MRP

- **Status: ✅ PASS (logic core đúng) — ⚠️ 1 bug nhỏ**

### Bước 1 — Nhập NL (`POST /inventory/import`)
**Status: ✅ OK**

Code `importStock()` trong `inventory.service.ts`:
- Upsert `inventory_stock` theo conflict `(branch_id, product_id)` — đúng
- Qty delta = cộng dồn (`quantity + item.quantity`) — đúng
- Ghi `inventory_transactions` type=`import` — đúng
- Emit event `INVENTORY_UPDATED` với `oldQuantity`/`newQuantity` thực — đúng

Không có lỗi logic trong bước nhập.

### Bước 2 — Tồn tăng (`GET /inventory/stock`)
**Status: ✅ OK**

Query `getStock()` join `inventory_stock + products`, filter theo `tenantId` và tùy chọn `branchId`. Sau khi nhập, upsert atomic đảm bảo qty phản ánh ngay lập tức.

### Bước 3 — MRP cảnh báo tắt (`GET /inventory/low-stock`)
**Status: ⚠️ PARTIAL — 1 bug tiềm ẩn**

`getLowStock()` trả về sản phẩm có `quantity <= minStock AND minStock > 0`.

**Bug phát hiện (P2):** Khi nhập NL, tồn tăng đúng. Nhưng `getLowStock` sẽ tự động tắt cảnh báo chỉ khi `quantity > minStock`. Không có vấn đề logic. Tuy nhiên:

- `warehouseId` được truyền vào `inventoryStock.upsert` nhưng **conflict target chỉ là `(branchId, productId)`** (xem schema `unique().on(table.branchId, table.productId)`). Nếu 1 branch có nhiều warehouse, upsert sẽ cộng dồn đúng vào 1 row — nhưng `warehouseId` trong row có thể là warehouse đầu tiên insert, không phải warehouse hiện tại đang nhập. Gây sai tracking `warehouse_id` trong `inventory_stock`. Low-stock endpoint trả `warehouse_id` từ row này → **warehouse_id báo cáo có thể sai**.

### Kết luận Luồng 1
3 trang **LIÊN KẾT ĐÚNG** về mặt luồng dữ liệu: nhập → tồn tăng → low-stock tắt. Bug `warehouse_id` tracking là P2 (không ảnh hưởng số lượng, chỉ ảnh hưởng báo cáo kho con).

---

## LUỒNG 2: Lệnh SX → NL trừ → Bao bì trừ

- **Status: ⚠️ PARTIAL — 1 BUG P0 nghiêm trọng**

### Bước 1 — BOM hiển thị (`GET /manufacturing/boms`)
**Status: ✅ OK**

`findAllBoms()` join `boms + products`, filter `isRnd = false`. BOM items được load đủ với `materialId`, `quantity`, `unit`. Schema `bom_items` có field `item_role` (`ingredient | semi_product | tool`).

### Bước 2 — Note tồn NL+bao bì trước
**Status: N/A (thao tác manual)**

### Bước 3 — Tạo lệnh SX (`POST /manufacturing/orders`) + Start
**Status: ✅ OK (tạo), ⚠️ CẢNH BÁO (start)**

`createOrder()`:
- Generate MO number dạng `SX{YYYYMMDD}-{seq}` — đúng
- Auto-populate `mo_material_usage` từ BOM items với `requiredQuantity = bomItem.quantity * plannedQty / outputQty` — đúng
- **KHÔNG TRỪ KHO KHI TẠO hoặc START** — đây là thiết kế đúng (trừ khi complete)

`startOrder()`:
- Chỉ update `status = in_progress`, `startDate` — **KHÔNG trừ kho** khi start — đúng về mặt thiết kế.

### Bước 4 — Verify NL+bao bì giảm sau Complete
**Status: ❌ BUG P0**

`completeOrder()` TRỪ kho dựa trên `moMaterialUsage`. Vấn đề:

**BUG P0 — BAO BÌ không tự trừ nếu không có trong BOM:**

Hệ thống CHỈ trừ những gì có trong `mo_material_usage`, mà `mo_material_usage` được populate từ `bom_items`. Vậy:
- Nếu BOM **CÓ bao bì** (thêm item bao bì vào BOM với `item_role = ingredient`) → trừ đúng
- Nếu BOM **KHÔNG có bao bì** (nhiều BOM hiện tại chỉ có NVL, không liệt kê bao bì) → **bao bì KHÔNG bị trừ**

Không có code nào tự động detect product_type=packaging và trừ riêng. Không có bảng packaging riêng. Toàn bộ logic phụ thuộc vào BOM items.

**Câu hỏi UAT cốt lõi: Các BOM sản xuất hiện tại có thêm bao bì (chai, hộp, túi) vào BOM items không?** Nếu không → bao bì sẽ KHÔNG bị trừ khi hoàn thành lệnh SX → tồn kho bao bì sai hoàn toàn.

**BUG P1 phụ — emit event thiếu cho NVL:**

`completeOrder()` chỉ emit `INVENTORY_UPDATED` cho **thành phẩm** (line 428), KHÔNG emit cho từng NVL bị trừ. Nếu có module sync/webhook lắng nghe event này để cập nhật POS/dashboard, NVL sẽ không được sync real-time.

**BUG P2 — trừ kho không check âm:**

`completeOrder()` dùng `UPDATE inventory_stock SET quantity = quantity - actualQty` mà **không kiểm tra quantity >= actualQty trước**. Nếu tồn < cần dùng, kho sẽ âm (negative inventory). Không có guard.

### Xác nhận: NL có TRỪ khi nào?
| Action | NL trừ? | Thành phẩm tăng? |
|---|---|---|
| createOrder | KHÔNG | KHÔNG |
| startOrder | KHÔNG | KHÔNG |
| completeOrder (có materials param) | CÓ (theo actual) | CÓ |
| completeOrder (không có materials param) | CÓ (theo required) | CÓ |

Thiết kế: NL chỉ trừ khi **COMPLETE**, không phải khi Start. Đây là intentional nhưng NV nhà máy cần biết: bấm Start chưa trừ kho, chỉ bấm Complete mới trừ.

---

## TOP BUG

### P0 — BAO BÌ KHÔNG TỰ ĐỘNG TRỪ KHO
- **Mô tả:** `completeOrder()` chỉ trừ NVL có trong `bom_items`. Nếu BOM sản xuất không liệt kê bao bì (chai, hộp, túi, nhãn), bao bì sẽ không bị trừ tồn kho dù đã sử dụng.
- **Impact:** Tồn kho bao bì sai hoàn toàn, không kiểm soát được lượng bao bì thực tế tiêu thụ.
- **Fix cần:** Xác nhận (hoặc audit) tất cả BOM production đã có bao bì là BOM item chưa. Nếu chưa → cần thêm thủ công.
- **File liên quan:** `manufacturing.service.ts` line 326-437, BOM data trong DB

### P1 — MISSING INVENTORY_UPDATED EVENT CHO NVL KHI SX
- **Mô tả:** `completeOrder()` emit event cho TP nhưng không emit cho NVL bị trừ (có thể gây desync dashboard/POS real-time nếu dùng event).
- **Impact:** Medium — chỉ ảnh hưởng module nào dùng event listener.
- **Fix:** Thêm `eventEmitter.emit(INVENTORY_UPDATED, ...)` cho mỗi NVL trong vòng lặp completeOrder.
- **File:** `manufacturing.service.ts` line 359-407

### P2 — KHÔNG CHECK ÂM KHI COMPLETE ORDER
- **Mô tả:** Trừ kho NVL mà không guard `quantity >= actualQty`. Có thể tạo negative stock.
- **Impact:** Low (NV thường biết có đủ NL mới complete) nhưng là data integrity issue.
- **Fix:** Thêm check tương tự `exportStock()` line 256-259 trước khi trừ.
- **File:** `manufacturing.service.ts` line 360-363

### P2 — WAREHOUSE_ID TRACKING SAI KHI NHẬP NHIỀU WAREHOUSE
- **Mô tả:** Unique constraint `(branchId, productId)` nhưng nhiều warehouse/branch → `warehouseId` trong inventory_stock row có thể là warehouse đầu tiên insert, không update khi nhập lần sau từ warehouse khác.
- **Impact:** Báo cáo `GET /inventory/low-stock` trả `warehouse_id` sai nếu 1 branch nhiều kho.
- **Fix:** Thêm `warehouseId` vào conflict target (nếu muốn track per-warehouse) hoặc bỏ field đó khỏi response.
- **File:** `inventory.service.ts` line 119-132, schema unique constraint

---

## Khuyến nghị ngay (không cần code)

1. **Audit BOM ngay:** Mở `/admin/manufacturing/boms`, kiểm tra từng BOM xem đã có bao bì là item chưa. Nếu thiếu → thêm thủ công trước khi chạy lệnh SX tiếp theo.
2. **Train NV:** NL chỉ trừ khi **bấm Hoàn thành**, không phải khi Bắt đầu. NV cần biết workflow này để không bị nhầm.
3. **P1+P2** cần developer fix trong sprint tới (không khẩn cấp bằng P0 audit BOM).
