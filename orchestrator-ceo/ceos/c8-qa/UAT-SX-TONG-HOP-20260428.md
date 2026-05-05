# BÁO CÁO UAT TỔNG HỢP — Module SẢN XUẤT (8 luồng)

**Ngày**: 2026-04-28 14:50
**Tester**: 4 worker Sonnet song song (Opus orchestrator)
**Phương pháp**: Static code review + trace API endpoints (KHÔNG curl POST prod, KHÔNG có browser MCP)
**Trigger**: Letri prompt UAT 28/4 — đóng vai NV nhà máy

---

## 📊 TỔNG KẾT BUG: 31 bug

| Luồng | 🔴 P0 | 🟡 P1 | 🟢 P2 |
|-------|-------|-------|-------|
| 1+2 (Nhập NL + Lệnh SX trừ NL/BB) | 1 | 1 | 1 |
| 3+4 (Hoàn thành SX + Sửa BOM) | 3 | 3 | 2 |
| 5+6 (Hết NL chặn + HACCP) | 3 | 1 | 1 |
| 7+8 (Truy xuất lô + Báo cáo) | 6 | 5 | 4 |
| **TỔNG** | **13** | **10** | **8** |

→ **Module SX CHƯA dùng được cho nghiệp vụ thật của nhà máy NMVAT.**

## 🔴 13 BUG P0 (CRITICAL — phải fix trước khi nhân viên dùng)

### Nhóm A — Hao hụt + Giá vốn không tự động (4 bug)
1. `completeOrder` KHÔNG ghi vào `manufacturing_scrap` (hao hụt) — phải nhập tay riêng
2. Trang `/admin/manufacturing/waste` 100% MOCK DATA, không nối DB
3. `completeOrder` KHÔNG tự gọi `recalcMOCost` — giá vốn TP không tự update
4. Trang `/admin/manufacturing/cost` 100% MOCK DATA

### Nhóm B — BOM mất lịch sử (1 bug)
5. `updateBom` UPDATE in-place, không tạo version mới — sửa BOM xong **lệnh SX cũ cũng hiện công thức mới** (sai bản chất kế toán)

### Nhóm C — Bao bì không trừ (1 bug)
6. `completeOrder` chỉ trừ kho theo `bom_items` — bao bì phải có trong BOM mới trừ. Hệ thống không tự detect bao bì.

### Nhóm D — Thiếu chốt chặn (3 bug)
7. `createOrder` KHÔNG check tồn NL trước insert — vẫn cho tạo lệnh khi NL = 0
8. `startOrder` KHÔNG query HACCP — nhiệt độ vượt vẫn cho start
9. `completeOrder` trừ kho không có FLOOR GUARD — tồn có thể âm

### Nhóm E — Truy xuất lô (3 bug)
10. Backend THIẾU 3 endpoint batches (GET list, GET detail, POST recall). FE 100% mock
11. Dashboard SX dùng `MOCK_KPI`, không query DB
12. Export Excel là `alert()` placeholder
13. 5 trang SX (dashboard/orders/reports/waste/cost) dùng 5 nguồn mock RIÊNG → số liệu không khớp nhau

## 🟡 10 BUG P1

- MRP page 100% mock (handleRunMRP `setTimeout(1200)`, không gọi API)
- 3 endpoint báo cáo SX (yield/cost/plan-vs-actual) chưa có
- Recall update local state như thành công dù API fail
- BOM lệnh cũ không snapshot — phải lưu kèm bomVersion
- 5 nguồn mock data không đối chiếu được
- ...

## 🟢 8 BUG P2

- 2 bảng batch song song (manufacturing_batches + production_batches)
- totalOutput cộng nhầm kg + lít thành 1 số
- Tab Hiệu suất placeholder
- ...

## 📁 4 file báo cáo chi tiết

- `orchestrator-ceo/ceos/c8-qa/UAT-LUONG-1-2-NHAP-NL-LENH-SX-20260428.md`
- `orchestrator-ceo/ceos/c8-qa/UAT-LUONG-3-4-COMPLETE-BOM-20260428.md`
- `orchestrator-ceo/ceos/c8-qa/UAT-LUONG-5-6-MRP-HACCP-20260428.md`
- `orchestrator-ceo/ceos/c8-qa/UAT-LUONG-7-8-TRACEABILITY-REPORT-20260428.md`

## 🎯 ĐỀ XUẤT WAVE FIX GẤP

### Wave 1 (P0 critical, ~2-3 ngày Sonnet)
- Fix Nhóm D (chốt chặn) — 3 bug — backend logic check, ETA 4h
- Fix Nhóm B (BOM versioning) — 1 bug — schema + migration, ETA 6h
- Fix Nhóm A (hao hụt + giá vốn auto) — 4 bug — extend completeOrder, ETA 6h

### Wave 2 (Frontend nối API thật, ~1-2 ngày)
- Replace mock data ở 5 trang (dashboard/orders/reports/waste/cost) bằng fetch endpoint thật
- Wire MRP page với backend (đã có)

### Wave 3 (Truy xuất lô + Recall — 2-3 ngày)
- Implement 3 endpoint batches
- Schema thêm CO/CQ + purchaseOrderId trace
- Test E2E recall

### Wave 4 (Bao bì + cleanup — 1 ngày)
- Auto-detect bao bì khi tạo lệnh SX
- Audit lại BOM existing có bao bì chưa

---

## 🚦 KẾT LUẬN cho Letri

**Hôm nay nhà máy NMVAT KHÔNG NÊN bắt đầu chạy nghiệp vụ trên hệ thống** — sẽ ra dữ liệu sai (BOM mất lịch sử, hao hụt không ghi, giá vốn không tự tính, tồn âm, không chặn lệnh khi hết NL).

**Recommended priority**:
1. Wave 1 (~2-3 ngày): chốt chặn + BOM versioning + auto hao hụt/giá vốn → đủ chạy nghiệp vụ cơ bản
2. Wave 2 (~1-2 ngày): nối FE → có dashboard thực
3. Wave 3+4: tracability + bao bì
