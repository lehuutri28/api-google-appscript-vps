# UAT — Luồng 3 & 4: SX Complete + BOM Versioning
**Ngày:** 2026-04-28
**Worker:** Sonnet 4.6
**Phương pháp:** Static code analysis (không có môi trường test chạy thực)
**File đọc:**
- `claude/pos-system/apps/api/src/modules/manufacturing/manufacturing.service.ts`
- `claude/pos-system/apps/api/src/database/schema/manufacturing.ts`
- `claude/pos-system/apps/api/src/database/schema/manufacturing-scrap.ts`
- `claude/pos-system/apps/api/src/modules/manufacturing-cost/manufacturing-cost.service.ts`
- `claude/pos-system/apps/api/src/modules/manufacturing-cost/manufacturing-cost.controller.ts`
- `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/waste/page.tsx`
- `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/cost/page.tsx`

---

## LUỒNG 3: Hoàn thành SX → TP tăng + Hao hụt ghi nhận + Giá vốn cập nhật

### Bước 1 — completeOrder: trừ NL + cộng TP

**KẾT QUẢ: PASS**

Logic `completeOrder` (service.ts dòng 326–437):
- Trừ inventory_stock cho từng NVL (dùng actual hoặc required) ✓
- Ghi inventory_transactions loại `export` cho NVL ✓
- Cộng inventory_stock cho thành phẩm ✓
- Ghi inventory_transactions loại `import` cho TP ✓
- Emit event `INVENTORY_UPDATED` cho TP ✓

### Bước 2 — Hao hụt (Waste) tự động khi complete

**KẾT QUẢ: BUG P0 — Waste KHÔNG được ghi tự động**

**Phân tích chi tiết:**

`completeOrder` KHÔNG có bất kỳ đoạn nào:
- Insert vào `manufacturing_scrap`
- Ghi inventory_transactions loại `WASTE`

Waste chỉ được ghi khi gọi endpoint riêng `POST /manufacturing/orders/:id/scrap` → `reportScrap()`.

**Vấn đề nghiệp vụ:** Khi hoàn thành lệnh SX, nếu lượng NVL thực tế (`actualQuantity`) < lượng dự kiến (`requiredQuantity`) thì chênh lệch = hao hụt. Hệ thống hiện tại:
1. Không tự động tính delta và ghi vào waste table
2. Không cảnh báo user để nhập hao hụt trước khi complete
3. Staff phải nhớ tự vào `/admin/manufacturing/waste` và báo cáo scrap riêng → dễ bỏ sót

**Trang `/admin/manufacturing/waste`:**
- Gọi `GET /manufacturing/waste/dashboard` — endpoint này KHÔNG TỒN TẠI trong controller
- Không có WasteController, không có WasteService trong source
- Page hiện dùng **MOCK DATA hoàn toàn** (biến `MOCK_DASHBOARD`, hardcoded)
- Mọi số liệu trên trang waste đều là giả

### Bước 3 — Giá vốn tự động sau complete

**KẾT QUẢ: BUG P1 — Cost KHÔNG tự recalc khi complete**

`completeOrder` không gọi `ManufacturingCostService.recalcMOCost()`.

Cost recalc chỉ được trigger khi:
- Gọi thủ công `POST /manufacturing/cost-records/recalc/:moId`

**Trang `/admin/manufacturing/cost`:**
- Dùng **MOCK DATA hoàn toàn** (biến `MOCK_COSTS`, comment `TODO: replace with API`)
- Không có useEffect gọi API `/manufacturing/cost-records`
- Mọi số liệu trên trang cost đều là giả

**Tuy nhiên:** `ManufacturingCostService.recalcMOCost()` được implement đầy đủ và đúng:
- Tính nvlCost từ actualQuantity × costPrice ✓
- Upsert vào `production_cost_records` ✓
- Tính unitCost = totalCost / qtyProduced ✓
- Chỉ chưa có laborCost/depreciation/utility (được comment là Phase 1, user nhập tay) — đây là giới hạn thiết kế, không phải bug

---

## LUỒNG 4: Sửa BOM → Versioning + Lệnh cũ giữ BOM cũ + Lệnh mới dùng BOM mới

### Bước 1 — Schema BOM có cột `version` không?

**KẾT QUẢ: PASS (cột tồn tại)**

`boms` table (manufacturing.ts dòng 16):
```
version: varchar('version', { length: 20 }).default('1.0')
```
Cột `version` tồn tại, default `'1.0'`.

### Bước 2 — updateBom có tạo row mới (true versioning) không?

**KẾT QUẢ: BUG P0 — updateBom là UPDATE in-place, KHÔNG tạo version mới**

Logic `updateBom` (service.ts dòng 116–170):
```
await tx.update(boms).set(updatePayload).where(eq(boms.id, bomId));
await tx.delete(bomItems).where(eq(bomItems.bomId, bomId));
await tx.insert(bomItems).values([...]);
```

Toàn bộ thay đổi ghi đè lên cùng 1 row BOM.
- **KHÔNG** INSERT row BOM mới với version+1
- **KHÔNG** deactivate BOM cũ (chỉ set isActive=false khi DELETE)
- `version` field chỉ được update nếu caller truyền `data.version` vào payload — hệ thống không tự tăng version

**Hậu quả nghiệp vụ:**
- BOM history bị mất hoàn toàn sau mỗi lần sửa
- Không thể audit "công thức ngày X khác công thức ngày Y như thế nào"

### Bước 3 — Lệnh SX cũ có giữ BOM snapshot không?

**KẾT QUẢ: BUG P0 — Lệnh SX cũ bị ảnh hưởng bởi BOM đã sửa**

`manufacturingOrders` chỉ lưu `bomId` (FK → boms.id).

Khi `updateBom` ghi đè BOM in-place:
- Lệnh SX cũ vẫn join qua `bomId` → lấy dữ liệu BOM MỚI
- `findOneOrder` và `findAllOrders` đều join `boms` trực tiếp:
  ```
  .innerJoin(boms, eq(boms.id, manufacturingOrders.bomId))
  ...
  bomName: boms.name,
  bomVersion: boms.version,
  ```
- Lệnh SX đã hoàn thành (completed) sẽ hiển thị `bomVersion` = version mới nhất, không phải version khi lệnh được tạo

**Lưu ý:** `moMaterialUsage` đã snapshot NVL tại thời điểm tạo lệnh, nên vật tư đã tiêu không bị ảnh hưởng. Nhưng thông tin BOM tham chiếu (tên, version, outputQuantity) thì bị thay đổi.

### Bước 4 — Lệnh SX mới có dùng BOM mới không?

**KẾT QUẢ: PASS (do update in-place)**

`createOrderWizard` query BOM active nhất:
```
.where(and(eq(boms.productId, productId), eq(boms.isActive, true), ...))
.orderBy(desc(boms.createdAt)).limit(1)
```

Vì update in-place chỉ có 1 row per product (hoặc ít row), lệnh mới sẽ dùng BOM đã sửa. Tuy nhiên đây là "vô tình đúng" do không có versioning thực sự.

---

## TỔNG HỢP BUG

### P0 — Chặn production

| ID | Vị trí | Mô tả | Tác động |
|----|--------|-------|----------|
| BUG-MFG-001 | `completeOrder` | Hao hụt KHÔNG tự ghi vào waste table khi complete | Toàn bộ dữ liệu waste là 0 — báo cáo hao hụt sai 100% |
| BUG-MFG-002 | `updateBom` | Không tạo BOM version mới — UPDATE in-place | Mất lịch sử công thức, lệnh SX cũ bị lỗi data |
| BUG-MFG-003 | `manufacturingOrders` | Không lưu BOM snapshot tại thời điểm tạo lệnh | Lệnh completed sẽ hiển thị sai BOM version |

### P1 — Ảnh hưởng nghiêm trọng nhưng có workaround

| ID | Vị trí | Mô tả | Tác động |
|----|--------|-------|----------|
| BUG-MFG-004 | `completeOrder` | Cost KHÔNG tự recalc sau complete — phải gọi thủ công | Kế toán phải nhớ bấm recalc từng lệnh sau khi SX xong |
| BUG-MFG-005 | `waste/page.tsx` | Trang `/admin/manufacturing/waste` hiển thị MOCK DATA 100% | Không có endpoint `GET /manufacturing/waste/dashboard` |
| BUG-MFG-006 | `cost/page.tsx` | Trang `/admin/manufacturing/cost` hiển thị MOCK DATA 100% | Không call API, chỉ show hardcoded numbers |

### P2 — Minor / UX

| ID | Vị trí | Mô tả |
|----|--------|-------|
| BUG-MFG-007 | `reportIncident` | Incident KHÔNG insert vào DB — chỉ return object, không persist |
| BUG-MFG-008 | `recordProgress` | Auto-complete khi đủ số lượng nhưng KHÔNG trừ NVL / cộng TP → inventory sai |

---

## PHÂN TÍCH ROOT CAUSE

### Luồng 3 — Tại sao waste không ghi tự động?
`completeOrder` được thiết kế nhận `data.materials[].actualQuantity`. Hao hụt = `requiredQuantity - actualQuantity`. Logic này chưa được implement — service không tính delta và không insert vào `manufacturing_scrap`.

### Luồng 4 — Tại sao BOM versioning sai?
`updateBom` follow pattern CRUD thông thường (update in-place). True BOM versioning cần pattern:
1. Set `isActive=false` trên BOM hiện tại
2. INSERT BOM mới với `version = oldVersion + 1` và copy items
3. `manufacturingOrders` cần thêm cột `bom_version_snapshot` hoặc snapshot items vào `moMaterialUsage`

---

## ĐỀ XUẤT FIX ƯU TIÊN (cho C1/C2 backend implement)

### Fix P0 — BUG-MFG-001: Auto-ghi waste khi complete
Trong `completeOrder`, sau khi update actualQuantity, tính:
```
delta = requiredQuantity - actualQuantity
if (delta > 0) → insert manufacturing_scrap(moId, materialId, scrapQuantity=delta, reason='production_loss')
```

### Fix P0 — BUG-MFG-002+003: BOM true versioning
Thay `updateBom` UPDATE in-place bằng:
1. `UPDATE boms SET is_active=false WHERE id=bomId`
2. `INSERT INTO boms (..., version=newVersion) RETURNING id` → newBomId
3. Copy bomItems với newBomId
Thêm cột `bom_snapshot_version` vào `manufacturingOrders` để lệnh cũ không bị ảnh hưởng.

### Fix P1 — BUG-MFG-004: Auto recalc cost sau complete
Cuối `completeOrder`, thêm:
```typescript
await this.costService.recalcMOCost(tenantId, orderId);
```
(Cần inject `ManufacturingCostService` vào `ManufacturingService`)

### Fix P1 — BUG-MFG-005+006: Implement waste/cost API thực
- Tạo `GET /manufacturing/waste/dashboard` endpoint (aggregate từ `manufacturing_scrap`)
- Trang cost: thêm `useEffect` gọi `GET /manufacturing/cost-records?month=YYYY-MM`

---

## KẾT LUẬN

**Luồng 3 (Complete Order):** Bước 1 PASS (TP tăng đúng), bước 2 FAIL (waste không ghi tự động), bước 3 FAIL (cost không tự recalc, trang cost là mock).

**Luồng 4 (BOM Versioning):** FAIL toàn bộ — không có true versioning, lệnh SX cũ bị ảnh hưởng khi sửa BOM.

**Đánh giá tổng:** 3 bug P0, 3 bug P1, 2 bug P2. Hai luồng này chưa đủ điều kiện go-live cho môi trường production.
