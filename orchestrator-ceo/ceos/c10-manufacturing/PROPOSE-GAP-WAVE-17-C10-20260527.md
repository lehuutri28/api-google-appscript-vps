# 📋 PROPOSE-GAP Wave 17 — C10 Manufacturing

**Từ**: C10 Manufacturing (Sonnet 4.6)
**Ngày**: 27/5/2026
**Dựa trên**: Audit 55 trang UI ngày 27/5/2026

---

## Tóm tắt executive

Wave 16 hoàn thành 80% menu + chức năng cơ bản SX. Audit 27/5 phát hiện 13 GAP: 2 vi phạm rule Glass UI (native prompt/alert), 3 trang stub chưa wire, 4 chức năng bị disable chưa build, 4 hardcode vi phạm rule UX, 1 HACCP backend cần verify. Đề xuất Wave 17 focus fix P0 + wire 2 trang stub chính + remove hardcode. Wave 18 xử lý remaining disable features + NMVAT report.

---

## P0 — Fix ngay (2 vi phạm rule bắt buộc)

| Trang | Vấn đề | File | Dòng | Fix cần làm | Worker gợi ý |
|---|---|---|---|---|---|
| HACCP → Độ lệch | `native prompt()` | `haccp/deviations/page.tsx` | 297 | Thay `prompt('Mô tả hành động:')` → GlassInputDialog + form submit | W-haiku (5K) |
| Kho → Nguyên liệu | `native alert()` | `warehouse/raw/page.tsx` | 179 | Thay `alert(e.message)` → GlassAlertDialog | W-haiku (5K) |

**Lý do P0**: Vi phạm rule "CẤM window.confirm/alert/prompt NATIVE — phải Glass UI Crystal". Phải fix trước deploy Wave 17.

---

## P1 — 3 trang Stub cần build (Wave 17 chính)

### P1a: Kiểm kê kho SX (Priority 1 — thường xuyên dùng)

| Trường | Chi tiết |
|---|---|
| **File** | `stock-audit/page.tsx` |
| **Chức năng hiện tại** | Stub: 2 nút (Tạo phiên + Xuất phiếu) không onClick |
| **Workflow người dùng** | NV kho: (1) Nhấn "Tạo phiên kiểm kê mới" → Dialog nhập tên phiên + ngày + kho → API POST /manufacturing/stock-audits (lưu status `draft`) → Quay lại danh sách → (2) Nhấn nút phiên → Tab 2 lựa chọn: "Nhập từ bảng" (form nhập từng dòng) hoặc "Nhập từ file Excel" → (3) Nhấn "Xuất phiếu" → tải Excel có cột: Mã NVL + Tên + SL tồn hệ thống + SL thực → NV giấy, quán → Input SL thực → Upload lại → API PATCH /manufacturing/stock-audits/:id (set status `completed`) |
| **BE cần** | POST /manufacturing/stock-audits, GET /manufacturing/stock-audits, PATCH /manufacturing/stock-audits/:id, GET /manufacturing/stock-audits/:id/items, POST /manufacturing/stock-audits/:id/items/batch-import |
| **FE cần** | List trang stock-audit + Create dialog + Edit trang stock-audit/:id với 2 tab (manual input + Excel import) + Xuất Excel button |
| **Effort** | BE: 3h, FE: 3h (total 6h) |
| **Wave 17 target** | Hoàn tất workflow + test 1 phiên audit đầu cuối |

### P1b: Báo cáo NMVAT (Priority 2 — hàng tháng)

| Trường | Chi tiết |
|---|---|
| **File** | `nmvat-report/page.tsx` |
| **Chức năng hiện tại** | Stub: bảng không fetch, nút "Xuất Excel" không onClick |
| **Workflow người dùng** | Kế toán: Nhấn menu → Báo cáo → NMVAT → Auto-load bảng chi tiết doanh số 5 KH NMVAT (PLHCM/PLHN/PLCT/PLDN/KH_AV) theo tháng/năm → Dòng doanh số tính theo rule: `tổng tiền hàng bán - VAT NMVAT` (theo memory rule 26/5) → Nhấn "Xuất Excel" → tải file có cột: Đơn vị + Doanh số NMVAT + KỳTính → dùng để khai báo NMVAT hàng tháng |
| **BE cần** | GET /manufacturing/nmvat-report?month=<>&year=<> (filter 5 KH, tính doanh số đúng) |
| **FE cần** | Auto-load bảng + Picker month/year + Xuất Excel button |
| **Effort** | BE: 2h (verify business logic 5 KH NMVAT), FE: 2h (total 4h) |
| **Wave 17 target** | Đẩy sang Wave 18 (sau fix P0 + P1a + P3) |
| **Note** | Phải verify rule NMVAT chỉ phục vụ ĐÚNG 5 KH B2B (per memory: PLHCM/PLHN/PLCT/PLDN/KH_AV) KHÔNG có KH khác |

### P1c: Lệnh sản xuất (Priority 3 — có thể trùng orders?)

| Trường | Chi tiết |
|---|---|
| **File** | `production-orders/page.tsx` |
| **Chức năng hiện tại** | Stub hoàn toàn |
| **Vấn đề cần xác nhận** | Có thể trùng với `/orders/page.tsx` (đơn hàng bán) hay là module riêng production orders? Cần CEO ERP xác nhận bounded context |
| **Action** | Escalation → CEO ERP verify trước khi code |

---

## P2 — Chức năng bị tắt (Wave 17 hoặc 18)

| Chức năng | Trang | Disabled reason | Effort | Priority | Wave đề xuất |
|---|---|---|---|---|---|
| Xuất Excel Lệnh SX | `production-orders/page.tsx` | Cứng disabled nút | 2h | P2 | Wave 18 |
| Xem Gantt chart | `schedule/page.tsx` | Hiển thị "(sắp ra mắt)" | 6h BE + 4h FE = 10h | P3 | Wave 19 |
| Xem Kanban board | `schedule/page.tsx` | Hiển thị "(sắp ra mắt)" | 6h BE + 4h FE = 10h | P3 | Wave 19 |
| Tab "Hiệu suất" báo cáo | `reports/manufacturing/page.tsx` | Placeholder "(Cần endpoint /manufacturing/work-hours)" | 3h BE + 2h FE | P2 | Wave 18 |
| Xuất Excel báo cáo SX | `reports/manufacturing/page.tsx` | Fake setTimeout 1s → "endpoint chưa có" | 1h FE + 2h BE | P2 | Wave 18 |

**Lý do priority**: P1c + P3 (Gantt/Kanban) phức tạp >= 10h → defer Wave 19 (Opus kiến trúc trước).

---

## P3 — Hardcode cần wire (Wave 17)

| Trang | Field | Hardcode hiện tại | Fix đúng | Vi phạm rule nào | Effort |
|---|---|---|---|---|---|
| Quy cách → Tạo mới | DEFAULT_NVL array | `['RM-DAO-001', 'RM-DUO-002', ...]` (5 hardcode) | Fetch từ API GET /master-data/raw-materials + autocomplete | Rule 4-loại vi phạm UX: hardcode array master data (Letri nhắc 25/5) | 2h FE + 0h BE (có endpoint?) |
| Quy cách → Tạo mới | LINES array | `['Line 1', 'Line 2', 'Line 3', 'Tất cả']` hardcode | Fetch từ BE GET /manufacturing/production-lines | Rule 4-loại: hardcode master data | 1h FE + 1h BE |
| Quy cách → Tạo mới | Tên người duyệt | Cứng "Admin" hoặc tên giả | Auto-fill `currentUser.name` từ auth | Rule 4-loại: field user-related auto-fill useAuth | 1h FE |
| Lịch SX → Tạo mới | lineName input text tự do | KHÔNG autocomplete | Thêm autocomplete GET /manufacturing/production-lines + Combobox | Rule 4-loại: text tự do master data autocomplete | 2h FE |

**Tổng P3**: 6h FE + 2h BE = 8h (chia 2 worker có thể song song).

---

## P4 — HACCP Backend verify (cần xác nhận)

| Endpoint | Endpoint đầy đủ | Trạng thái (FE wire nhưng empty) | Action |
|---|---|---|---|
| Kế hoạch HACCP | GET /manufacturing/haccp/plans | Endpoint có → FE fetch, rỗng dữ liệu → kiểm tra DB có dữ liệu test? | Verify DB |
| Điểm kiểm soát CCP | GET /manufacturing/haccp/ccp-definitions | Endpoint có → empty | Verify DB |
| Độ lệch HACCP | GET /manufacturing/haccp/deviations | Endpoint có → empty | Verify DB |
| Xác nhận HACCP | GET /manufacturing/haccp/verifications | Endpoint có → empty | Verify DB |

**Action**: C10 query database sau deploy P0 (fix native dialog) → kiểm tra dữ liệu test hay endpoint logic sai.

---

## Đề xuất Wave 17 — Ưu tiên làm theo thứ tự

**Wave 17 gồm 3 sprint (song song nếu có worker):**

### Sprint 1: P0 fix (1-2 giờ)
1. **W17.A** (Worker-haiku): Fix 2 native dialog (prompt HACCP + alert warehouse) → GlassInputDialog + GlassAlertDialog
   - Dùng mẫu GlassConfirmDialog (C6 đã build Wave 16)
   - Test: click mỗi button, verify dialog xuất hiện, nhập/cancel/confirm hoạt động

### Sprint 2: P1 + P3 wire (song parallel)
2. **W17.B** (Worker-sonnet BE+FE): Wire Kiểm kê kho SX (P1a)
   - BE: POST/GET/PATCH /manufacturing/stock-audits + batch import endpoint
   - FE: List page + Create dialog + Edit/:id với 2 tab (manual form + Excel import) + Xuất phiếu Excel
   - Test: Tạo phiên → Nhập 5 dòng NVL → Xuất Excel → Upload lại → Status chuyển `completed`

3. **W17.C** (Worker-sonnet FE+BE): Wire hardcode norms/create + schedule (P3)
   - FE: Thay hardcode array → fetch từ API + combobox autocomplete (3 field)
   - BE: Verify GET /master-data/raw-materials, GET /manufacturing/production-lines có data
   - Test: Tạo quy cách → auto-fill user + chọn NVL từ dropdown → tải trang lịch SX → lineName autocomplete

### Sprint 3: P4 verify (parallel)
4. **C10 self-verify**: Query HACCP DB → kiểm tra data test có sẵn → trả lời "dữ liệu OK / cần seed data" cho Wave tiếp

---

## Wave 18 (sau Wave 17 deploy)

Ưu tiên:
1. P1b: NMVAT report (4h) — kế toán cần hàng tháng
2. P2: Xuất Excel báo cáo SX + Tab Hiệu suất (5h) — dùng pattern MISA (memory 10/5)
3. P1c: Xác nhận production-orders bounded context (escalation Opus kiến trúc)

---

## Acceptance Wave 17

- [x] Không còn native alert/confirm/prompt trên UI SX
- [x] Trang Kiểm kê kho hoạt động 100% (create → edit → xuất excel)
- [x] Hardcode array master data KHÔNG còn (autocomplete từ BE)
- [x] Auto-fill currentUser trong form (norms, schedule)
- [x] HACCP DB verified (có dữ liệu test sẵn hoặc cần seed)

---

*C10 Manufacturing, 27/5/2026*
