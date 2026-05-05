# UAT — Luồng 5 & 6: MRP Cảnh Báo NVL + HACCP Chặn SX

**Ngày:** 2026-04-28
**Model:** Claude Sonnet 4.6
**Tester:** C8 QA (code-read only, KHÔNG sửa code)
**Scope:** LUỒNG 5 (MRP/inventory → chặn tạo LSX) + LUỒNG 6 (HACCP → chặn start order)

---

## TÓM TẮT EXECUTIVE

| Luồng | Kết quả | Bug nghiêm trọng nhất |
|-------|---------|----------------------|
| LUỒNG 5 — MRP cảnh báo NVL hết | PARTIAL — cảnh báo HIỂN THỊ nhưng KHÔNG chặn tạo lệnh | P0: createOrder không check tồn kho trước khi tạo |
| LUỒNG 6 — HACCP chặn tiếp tục SX | FAIL — alert hiển thị nhưng KHÔNG chặn startOrder | P0: startOrder không query HACCP violations |

**Kết luận: Cả 2 luồng đều có cảnh báo UI nhưng không có gate thực sự ở backend. Hệ thống cho phép tạo và bắt đầu lệnh SX ngay cả khi NVL hết hoặc HACCP đang vi phạm.**

---

## LUỒNG 5: Hết NVL → MRP cảnh báo → Chặn tạo lệnh SX

### 5.1 Kiểm tra `/admin/inventory` — NVL còn 0

**File đọc:** `claude/pos-system/apps/api/src/modules/inventory/inventory.service.ts`

**Điều tra `adjustStock` (hàm dùng để set qty = 0):**
- Hàm `adjustStock` cho phép set `quantity` về bất kỳ giá trị nào kể cả 0 hoặc âm — KHÔNG có validation floor.
- `exportStock` có check `if (!stock || Number(stock.quantity) < item.quantity)` trước khi xuất — ĐÚNG.
- `createTransaction` (n8n endpoint) cũng có check tồn trước khi SALE/TRANSFER_OUT — ĐÚNG.

**Kết quả:** Inventory service bảo vệ khỏi xuất âm qua `exportStock` endpoint. Nhưng `adjustStock` có thể set thẳng về 0 hoặc âm (dùng cho kiểm kê).

---

### 5.2 Kiểm tra `/admin/manufacturing/mrp` — cảnh báo đỏ

**File đọc:** `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/mrp/page.tsx`

**Phát hiện:**
- MRP page DÙNG MOCK DATA hoàn toàn (`MOCK_RUNS`, `MOCK_ITEMS`) — KHÔNG gọi API thật.
- `handleRunMRP` chỉ có `await new Promise(r => setTimeout(r, 1200))` — mock delay, KHÔNG call `POST /api/manufacturing/mrp/run`.
- Nút "Duyệt" có `/* TODO: approve */` comment — chưa implement.
- Shortage display (`item.shortage > 0`) chỉ render màu đỏ trên mock data tĩnh.

**Kết quả:** MRP page là UI prototype, CHƯA kết nối API thật. Khi test thực tế, "chạy MRP mới" không làm gì cả.

**Backend MRP service** (`mrp.service.ts`) ĐÃ implement đầy đủ:
- `runMRP()` explode BOM, tính shortage từ `inventoryStock`, insert vào `mrp_plans`.
- Có cột `shortage`, `suggestedPoQty` đúng logic.
- Nhưng FE chưa wire vào → Tester không thể verify qua UI.

---

### 5.3 Kiểm tra `createOrder` — có check inventory trước khi tạo không?

**File đọc:** `claude/pos-system/apps/api/src/modules/manufacturing/manufacturing.service.ts`

**Phân tích `createOrder` (line 245–303):**

```
async createOrder(data, tenantId, userId) {
  // Get BOM info
  // Generate MO number
  // INSERT manufacturing_orders (KHÔNG check inventory)
  // Auto-populate mo_material_usage from BOM
  return mo;
}
```

**KHÔNG CÓ bất kỳ check nào:**
- Không query `inventoryStock` trước khi tạo lệnh.
- Không so sánh `requiredQuantity` vs tồn kho.
- Không throw exception nếu NVL < 0 hoặc NVL = 0.

**Phân tích `createOrderWizard` (line 683–760) — tương tự:**
- Cũng KHÔNG check inventory.
- Chỉ check BOM tồn tại: `if (!activeBom) throw BadRequestException(...)`.

**Hàm kiểm tra BOM có tồn kho `checkBomForQuantity` (line 939–1036):**
- Hàm này CÓ tính `shortBy`, `enoughStock`, `hasShortage`.
- Nhưng hàm này là GET endpoint riêng — KHÔNG được gọi bên trong `createOrder`.
- FE có thể gọi trước khi submit form, nhưng không có enforcement ở API.

---

### 5.4 Kết quả Test LUỒNG 5

| Bước | Expected | Actual | Status |
|------|----------|--------|--------|
| Set NVL về 0 qua /inventory | Ghi tồn = 0 | OK (adjustStock hoạt động) | PASS |
| MRP page show cảnh báo đỏ NVL thiếu | Hiện shortage row màu đỏ | Chỉ mock data cũ, không load API | FAIL |
| Chạy MRP mới từ UI | Call POST /mrp/run, trả shortage thật | Mock delay, không call API | FAIL |
| Tạo lệnh SX khi NVL = 0 → phải bị chặn | 422 "Không đủ NVL" | Tạo được bình thường | FAIL |
| FE warning khi submit form tạo lệnh | Hiện warning "Thiếu X kg NVL Y" | Không có UI warning | FAIL |

---

## LUỒNG 6: HACCP cảnh báo → Chặn tiếp tục SX

### 6.1 Kiểm tra `/admin/manufacturing/haccp` — xem checkpoints

**File đọc:** `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/haccp/page.tsx`

**Phát hiện — UI HACCP đã kết nối API thật:**
- `loadData()` gọi `GET /haccp/summary` và `GET /haccp/checkpoints` — THẬT, không mock.
- `handleMeasure()` gọi `POST /haccp/measurements` — THẬT.
- Hiển thị `StatusPill` "Vi phạm" màu đỏ khi `status === 'violation'`.
- Có KPI tile "Vi phạm 24h" đổi màu cam khi `> 0`.
- Alert browser: `if (result.status === 'violation') alert('Cảnh báo: Giá trị đo VƯỢT NGƯỠNG cho phép!')`.

**Kết quả:** UI HACCP hoạt động đúng — đo nhiệt độ vượt ngưỡng → alert + màu đỏ.

---

### 6.2 Giả lập nhiệt độ vượt ngưỡng

**Backend `createMeasurement` (haccp.service.ts line 107–136):**
```
let status = 'pass';
if (min !== null && dto.value < min) status = 'violation';
if (max !== null && dto.value > max) status = 'violation';
```
- Logic đúng — đo vượt max hoặc dưới min → `status = 'violation'`.
- FE nhận `status: 'violation'` → alert browser + StatusPill đỏ.

**Kết quả:** Giả lập nhiệt độ vượt ngưỡng → alert HIỆN ĐÚNG.

---

### 6.3 Kiểm tra `startOrder` — có check HACCP violations không?

**File đọc:** `manufacturing.service.ts` — `startOrder` (line 306–324)

```
async startOrder(tenantId, orderId) {
  // Check order exists
  // Check status === 'draft' || 'confirmed'
  // UPDATE status = 'in_progress'
  return updated;
}
```

**KHÔNG CÓ bất kỳ check HACCP nào:**
- Không query `haccpMeasurements` WHERE `status = 'violation'`.
- Không check `haccpCheckpoints.active`.
- Không gọi `getActiveAlerts`.
- Không phụ thuộc module HACCP.

**Tìm kiếm cross-module integration:**
```bash
grep -rn "haccp" manufacturing/ → ZERO kết quả
grep -rn "startOrder.*haccp" toàn codebase → ZERO kết quả
```

**Kết quả:** KHÔNG có cron/listener/interceptor nào kết nối HACCP violation với manufacturing order lifecycle.

---

### 6.4 Kết quả Test LUỒNG 6

| Bước | Expected | Actual | Status |
|------|----------|--------|--------|
| Xem checkpoints /haccp | Hiện danh sách + latest measurement | Hoạt động đúng, load API | PASS |
| Đo nhiệt độ vượt ngưỡng | Status = violation, alert browser | Alert hiện đúng, badge đỏ | PASS |
| Sau khi có violation → thử START order | API từ chối, HTTP 422 | API chấp nhận, order → in_progress | FAIL |
| UI manufacturing orders show HACCP warning | Badge cảnh báo HACCP active | Không có UI warning liên kết | FAIL |
| Cron/listener tự động pause order khi HACCP fail | Order bị pause | Không tồn tại | FAIL |

---

## BUG LIST

### P0 — Blocker Production

**BUG-MFG-001: createOrder không kiểm tra tồn kho NVL**
- **File:** `claude/pos-system/apps/api/src/modules/manufacturing/manufacturing.service.ts` — `createOrder()` và `createOrderWizard()`
- **Mô tả:** Có thể tạo lệnh SX khi NVL = 0 kg. Backend không gọi `checkBomForQuantity` hoặc tương đương trước khi insert `manufacturing_orders`.
- **Impact:** Hệ thống ghi nhận lệnh SX nhưng khi complete sẽ trừ kho âm (qty = -X) hoặc fail silently.
- **Evidence:** `createOrder` line 270–283 — insert trực tiếp không có inventory pre-check.
- **Fix cần:** Gọi kiểm tra stock trong `createOrder` trước khi insert, throw `BadRequestException` nếu `hasShortage === true`.

**BUG-MFG-002: startOrder không kiểm tra HACCP violations**
- **File:** `claude/pos-system/apps/api/src/modules/manufacturing/manufacturing.service.ts` — `startOrder()`
- **Mô tả:** Start lệnh SX được phép dù có HACCP violation active trong 24h. Zero coupling giữa HACCP module và Manufacturing module.
- **Impact:** Vi phạm an toàn thực phẩm — có thể khởi động dây chuyền khi nhiệt độ/pH đang vượt ngưỡng.
- **Evidence:** `startOrder` line 306–324 — chỉ check `status === 'draft' || 'confirmed'`, không query `haccp_measurements`.
- **Fix cần:** Inject `HaccpService`, query `getActiveAlerts` trong `startOrder`, throw nếu `alerts.length > 0`.

**BUG-MFG-003: completeOrder trừ kho không có floor = 0**
- **File:** `manufacturing.service.ts` — `completeOrder()` line 362–363
- **Mô tả:** `UPDATE inventory_stock SET quantity = quantity - X` không có `GREATEST(0, ...)` guard. Nếu NVL chưa đủ lúc complete, tồn kho trở thành âm.
- **Impact:** Data integrity — tồn kho âm gây sai báo cáo tồn, MRP tính sai shortage.
- **Evidence:** Line 362: `sql\`CAST(${inventoryStock.quantity} AS numeric) - ${mat.actualQuantity}\`` — không có floor guard.

---

### P1 — High Priority

**BUG-MFG-004: MRP page dùng mock data, không kết nối API**
- **File:** `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/mrp/page.tsx`
- **Mô tả:** `MOCK_RUNS` và `MOCK_ITEMS` hardcode. `handleRunMRP` chỉ `setTimeout(1200ms)`, không call `POST /api/manufacturing/mrp/run`. Nút "Duyệt" có comment `/* TODO: approve */`.
- **Impact:** Quản lý không thể dùng MRP thật để lên kế hoạch NVL. Backend MRP service đã ready nhưng FE chưa wire.
- **Evidence:** Line 57: `await new Promise(r => setTimeout(r, 1200))` — không có fetch call.

**BUG-MFG-005: adjustStock cho phép set qty âm**
- **File:** `inventory.service.ts` — `adjustStock()` line 307–357
- **Mô tả:** Không có validation `if (dto.quantity < 0) throw BadRequestException`. Kiểm kê viên có thể nhập -500 và hệ thống lưu -500.
- **Impact:** Data integrity — tồn kho âm.

---

### P2 — Medium Priority

**BUG-MFG-006: HACCP alert chỉ là browser `alert()`, không có notification system**
- **File:** `haccp/page.tsx` line 212
- **Mô tả:** `if (result.status === 'violation') alert('Cảnh báo...')` — dùng `window.alert()` thuần, bị block bởi popup blocker, không log vào notification center, không notify manager.
- **Impact:** UX kém, vi phạm dễ bị bỏ qua trong môi trường production.

**BUG-MFG-007: MRP `runMRP` lấy MO theo `plannedDate >= dateFrom` nhưng KHÔNG filter `dateTo`**
- **File:** `mrp.service.ts` line 50–54
- **Mô tả:** Query chỉ có `gte(plannedDate, dateFrom)`, không có `lte(plannedDate, dateTo)`. MRP tính toán bao gồm tất cả MO từ `dateFrom` đến vô hạn, bất kể `dateTo`.
- **Impact:** MRP report sai — bao gồm cả MO tương lai ngoài range, tính nhu cầu NVL thừa.
- **Evidence:** `mrp.service.ts` line 45–54.

**BUG-MFG-008: HACCP `getActiveAlerts` chỉ lọc 24h — LSX kéo dài nhiều ngày bị bỏ sót**
- **File:** `haccp.service.ts` line 141
- **Mô tả:** `since = Date.now() - 24h`. LSX thường kéo dài 1–3 ngày. Violation xảy ra ngày 1 sẽ hết khỏi "active alerts" vào ngày 2, cho phép resume order sai.
- **Impact:** Nếu tương lai có check HACCP trong startOrder, window 24h quá ngắn.

---

## MA TRẬN TỔNG KẾT

| Bug | Module | Severity | Backend | Frontend | Workaround |
|-----|--------|----------|---------|----------|-----------|
| BUG-MFG-001 | Manufacturing | P0 | createOrder thiếu check | Không | Tay check tồn trước khi tạo LSX |
| BUG-MFG-002 | Manufacturing + HACCP | P0 | startOrder thiếu check | Không | Tay check HACCP page trước khi bấm Start |
| BUG-MFG-003 | Manufacturing + Inventory | P0 | completeOrder trừ âm | Không | Không |
| BUG-MFG-004 | MRP | P1 | N/A (backend OK) | MRP page mock data | Dùng API trực tiếp qua curl |
| BUG-MFG-005 | Inventory | P1 | adjustStock no floor | Không | Không nhập qty âm thủ công |
| BUG-MFG-006 | HACCP | P2 | N/A | alert() thay notify | Không |
| BUG-MFG-007 | MRP | P2 | Thiếu dateTo filter | N/A | Không |
| BUG-MFG-008 | HACCP | P2 | 24h window ngắn | N/A | Không |

---

## ĐỀ XUẤT FIX ƯU TIÊN (cho Developer, không phải tester)

### Sprint tiếp theo — P0 trước

1. **createOrder**: Thêm inventory pre-check — gọi `checkBomForQuantity()` trước insert, nếu `hasShortage` throw `BadRequestException('Không đủ NVL: thiếu X kg Y')`.

2. **startOrder**: Inject `HaccpService`, query violations trong 24h cho `branchId` của order, block nếu có.

3. **completeOrder**: Wrap deduct trong `GREATEST(0, qty - actual)` hoặc throw nếu `qty < actual`.

4. **MRP page**: Wire `handleRunMRP` vào `POST /api/manufacturing/mrp/run`, load `GET /api/manufacturing/mrp/runs` thay mock data.

---

## GHI CHÚ KIỂM THỬ

- Tất cả phân tích dựa trên **static code review** — không chạy curl thật (chưa có token prod).
- Source code đọc từ: `claude/pos-system/apps/api/src/modules/manufacturing/`, `haccp/`, `mrp/`, `inventory/`.
- Frontend đọc từ: `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/`.
- Worktree hiện tại: `claude/worktrees/eloquent-cerf-fa3c09` — branch `claude/eloquent-cerf-fa3c09`.
- KHÔNG đọc production data, KHÔNG gọi API prod.
