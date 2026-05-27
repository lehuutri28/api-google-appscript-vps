# HANDOVER C17 Wave 3.6 — Batch deploy 6 commit (Letri ép 25/5)

**Từ**: C17 Procurement
**Đến**: CEO ERP (Opus) — Deploy 1 lần batch Wave 2.20
**Ngày**: 2026-05-25
**Branch**: `n8n/005-wecha-pos-zalo-keypos`
**HEAD**: `378dc50` (sẽ thêm commit audit log dưới)

---

## 🎯 6 commit pending deploy (sau Wave 2.19)

| # | Commit | Scope |
|---|---|---|
| 1 | `a668f42` | Dashboard wire 3 filter (Phạm vi + Tháng/Quý/YTD + CSDL năm) |
| 2 | `a0ba8e9` | 5 trang báo cáo wire `currentDbYear` auto-reload |
| 3 | `c51888f` | 8 trang list wire `databaseYear` query + enable 2 step INV/PAY trong Tổng quan P2P + bỏ "🚧 Đang xây dựng" |
| 4 | `f783791` | Fix 2 file syntax block FE build (returns + PaymentRequestDrawer) — NHAC URGENT |
| 5 | `9555510` | **Chọn Phạm vi → router.refresh()** + filter CN theo quyền user (Letri ép screenshot 25/5) |
| 6 | `378dc50` | DatePicker highlight HÔM NAY vàng đậm + viền (Letri ép screenshot date picker) |

---

## 📊 Tóm tắt nghiệp vụ Wave 3.6

### Bug fix lớn:
1. **Phạm vi không reload data** (BUG screenshot Letri) — `setBranch()` thêm `router.refresh()` → Next.js trigger reload RSC + re-run client useEffect → mọi trang con tự fetch lại data theo CN mới
2. **Date Picker không nổi hôm nay** — CSS `.rdp-day_today` background vàng + border + chữ vàng đậm

### Filter 3 chiều wire đủ:
- Phạm vi (chi nhánh): 18/18 trang Mua hàng
- Tháng/Date range: Dashboard (17 option) + 5 báo cáo + 5 list lớn (PO/GRN/Invoices...)
- CSDL năm: Dashboard + 5 báo cáo + 8 list = 14 trang wire `currentDbYear`

### Permission lock:
- Filter CN dropdown theo `user.roles[].branchId` + scope ('all'/'group'/'branch')
- Auto-reset currentBranchId nếu user không có quyền

---

## 🚀 Deploy Wave 2.20

1. Verify FE build PASS (apps/web): `pnpm --filter web build`
   - 2 file C17 fix (returns + PaymentRequestDrawer) đã PASS
   - 4 file C khác (saas/customers, saas/dashboard, glass-dialog line 102, MediaUploadDropzone) — đợi C12/C6/C16 fix
2. Apply migration prod (nếu chưa có từ Wave 2.19): 0313-0316 + 0318-0319
3. Smoke test:
   - https://erp.wecha.vn/admin/purchasing/dashboard — đổi Phạm vi → 5 KPI reload
   - https://erp.wecha.vn/admin/purchasing/purchase-requests/new — date picker ô hôm nay vàng
   - 18 trang list/detail load 200

---

## 📋 GAP còn lại em làm tiếp ngay (Wave 3.6 W-D)

Em audit + tiếp tục:

1. **Wire `purchasing_audit_log`** thêm vào 3 endpoint còn thiếu (carry W-E Wave 3.5):
   - `POST /purchase-orders/:id/send` → log action='po.sent'
   - `POST /goods-receipts/:id/quality-check` → log 'grn.qc_passed'/'grn.qc_failed'
   - `POST /payment-requests/:id/mark-paid` → log 'payment.completed'

2. **Pagination cursor-based 3 service** (carry W-E Wave 3.5):
   - payment-requests, purchase-invoices, purchase-orders limit 50 → cursor

3. **C17 audit defer còn lại** sau khi audit log + pagination xong → PROPOSE Wave 3.7

---

— C17 Procurement, 25/5/2026
