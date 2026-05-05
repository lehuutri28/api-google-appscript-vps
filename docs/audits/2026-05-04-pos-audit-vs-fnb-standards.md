# Audit POS Vua An Toàn vs Chuẩn F&B Market

**Ngày**: 2026-05-04
**Worker**: Sonnet 4.6
**Scope**: POS module — so sánh với 12 chuẩn F&B (Sapo / KiotViet / iPOS / Toast)
**Code paths kiểm tra**:
- API: `claude/pos-system/apps/api/src/modules/pos/`, `orders/`, `returns/`, `promotions/`, `crew-shifts/`, `reports/`
- Web: `claude/pos-system/apps/web/src/app/(dashboard)/pos/`
- Schema: `database/schema/orders.ts`, `payments.ts`

---

## Bảng audit 12 chuẩn

| # | Chuẩn POS F&B | Vua An Toàn có? | Severity gap | File:line evidence |
|---|---------------|:---------------:|:------------:|--------------------|
| 1 | **Print receipt thermal** (ESC/POS qua USB/Bluetooth/Network) | ⚠️ | 🔴 | `pos/bill/page.tsx:104-106` — chỉ `window.print()` CSS media, không có ESC/POS protocol, không gọi API máy in |
| 2 | **POS offline mode** (bán khi mất internet, sync sau) | ❌ | 🔴 | Không tìm thấy serviceWorker, IndexedDB, offline queue trong toàn bộ `/pos/`. `database-context.tsx` dùng API fetch thẳng |
| 3 | **Cash drawer integration** (mở khay tiền tự động) | ❌ | 🟠 | `pos/devices/page.tsx:40-43` — type `cashdrawer` chỉ là UI mock, `setDevices([])` line 329 bỏ toàn bộ data, không có API endpoint `/pos/cash-drawer` |
| 4 | **Barcode scanner** (quét mã vạch thêm SP nhanh) | ✅ | 🟢 | `pos/materials/page.tsx:462-484` — input detect `val.length >= 8 && /^\d+$/.test(val)`, khớp `sku` hoặc `barcode` field, `Enter` key confirm |
| 5 | **Customer display** (màn hình khách thấy giá) | ❌ | 🟠 | `pos/devices/page.tsx:43` — type `kiosk` là mock UI với status `error`, không có route `/pos/customer-display`, không có WebSocket push |
| 6 | **Split bill** (chia bill nhiều khách) | ❌ | 🟡 | Không tìm thấy `splitBill`, `split_bill`, hay UI chia bill trong toàn bộ `/pos/`. Schema `orders.ts` không có field split |
| 7 | **Discount + Promo code** (giảm giá / mã khuyến mãi) | ✅ | 🟢 | `promotions.controller.ts:15` — `@Get('validate')`. `pos/checkout/page.tsx:144` — `applyVoucher()` gọi `/promotions/validate`. `pos/materials/page.tsx:138` — tính `taxTotal` trừ discount |
| 8 | **Tax calculation** (VAT 8%/10%/0% theo SP) | ✅ | 🟢 | Schema `order_items.taxRate` decimal(5,2) — `orders.ts:74`. UI `materials/page.tsx:138` tính `taxTotal` từ `item.taxRate`. Endpoint `POST /orders/:id/vat-export` — `orders.controller.ts:53` |
| 9 | **Tip handling** (F&B tip / phí phục vụ) | ❌ | 🟡 | Không tìm thấy `tip`, `gratuity`, `service_fee` trong schema `orders.ts` lẫn UI `/pos/`. Schema không có column này |
| 10 | **Refund + Void** (huỷ đơn / hoàn hàng) | ✅ | 🟢 | `returns.controller.ts:20` — `@Post()` tạo return. `returns.controller.ts:25` — `@Patch(':id/status')`. Web: `/pos/return/page.tsx` tồn tại |
| 11 | **Shift management POS** (mở ca / đóng ca / đếm tiền) | ❌ | 🔴 | `crew-shifts.controller.ts` chỉ có `roster`, `hours-report`, `assign` — quản lý lịch làm, không phải ca POS. Không có `open_shift`, `close_shift`, `cash_count`, `opening_balance` ở cả API lẫn schema |
| 12 | **Reports cuối ngày / Z-report** (tổng kết ca thu ngân) | ⚠️ | 🟠 | `reports.controller.ts:71,78,116,244` — có `POST /reports/daily`, `GET /reports/daily-sales`, `GET /reports/daily-summary`. Tuy nhiên không có `cash_counted`, `expected_cash`, `over_short` — Z-report đúng chuẩn POS thiếu đối chiếu tiền mặt |

**Tổng kết nhanh**: 4 ✅ / 2 ⚠️ / 6 ❌

---

## 5 Gap CRITICAL nhất + Recommend ETA

### GAP-1: Offline mode hoàn toàn không có (🔴)
**Rủi ro**: Mất điện / internet = ngừng bán. Với mô hình nhà máy Vua An Toàn bán B2B tại kho, mạng nội bộ cũng có thể bị đứt.
**Recommend**: Triển khai IndexedDB queue (Dexie.js) + background sync. Cart lưu local trước, POST khi online lại.
**ETA**: 2 tuần sprint (1 FE + 1 BE)

### GAP-2: Print thermal thật (ESC/POS) chỉ là window.print() (🔴)
**Rủi ro**: Máy in nhiệt Epson/Xprinter/Star tại quầy bán không nhận lệnh CSS print. Khách không có receipt tay.
**Hiện trạng**: `bill/page.tsx:104-106` gọi `window.print()` → in toàn trang browser, không phải thermal 80mm.
**Recommend**: Thêm `/api/pos/print-receipt` gọi node-escpos hoặc star-cloudprnt. Hoặc dùng QZ Tray bridge.
**ETA**: 1 tuần (BE + thiết lập máy in)

### GAP-3: Shift management POS không tồn tại (🔴)
**Rủi ro**: Không đối chiếu tiền đầu ca / cuối ca. Thu ngân không rõ ai chịu trách nhiệm từng ca. Audit tài chính bị mù.
**Hiện trạng**: `crew-shifts` chỉ quản lý lịch nhân sự, không phải ca thu ngân POS.
**Recommend**: Thêm bảng `pos_shifts` (opened_by, opened_at, opening_cash, closed_at, closing_cash, over_short). Thêm UI "Mở ca" / "Đóng ca" trước khi vào POS bill.
**ETA**: 3 tuần (schema migration + BE + FE)

### GAP-4: Customer display / màn hình khách không có (🟠)
**Rủi ro**: Khách không kiểm tra được giá trước khi thanh toán. Sai sót hoặc thiếu tin tưởng.
**Hiện trạng**: `devices/page.tsx:43` type `kiosk` là mock với status `error`, không có WebSocket/SSE push.
**Recommend**: Thêm route `/pos/customer-display` standalone (không sidebar), push giá cart real-time qua WebSocket hoặc BroadcastChannel nếu cùng máy.
**ETA**: 1 tuần (FE mostly)

### GAP-5: Z-report thiếu đối chiếu tiền mặt (🟠)
**Rủi ro**: Báo cáo ngày hiện tại chỉ tổng doanh thu, không so sánh tiền thật trong két vs tiền hệ thống ghi nhận.
**Hiện trạng**: `reports.controller.ts:244` có `GET /reports/daily-summary` nhưng không có field `cash_counted` / `expected_cash` / `over_short`.
**Recommend**: Mở rộng `daily-reports` schema thêm 3 field này, UI cho thu ngân nhập số tiền đếm cuối ca.
**ETA**: 1 tuần

---

## Ghi chú bổ sung

- **Split bill** và **Tip handling** (🟡) không urgent với Vua An Toàn vì đây là B2B nhà máy, không phải F&B phục vụ tại bàn. Defer đến khi mở rộng Wecha chuỗi trà sữa.
- **Barcode scanner** (feature #4) đã hoạt động tốt ở `pos/materials/page.tsx` — chỉ thiếu hardware HID trigger tự động (cần USB barcode scanner HID mode để không cần focus input).
- Devices page (`pos/devices/page.tsx:329`) đã được Letri comment `// Letri 3/5: bỏ mock` — toàn bộ device list hiện là empty state, chưa wire BE.
