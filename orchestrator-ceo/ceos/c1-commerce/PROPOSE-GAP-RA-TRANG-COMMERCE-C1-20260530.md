# PROPOSE-GAP — Rà từng trang domain C1 Commerce (BROADCAST 18C)

**Ngày:** 30/5/2026 | **Owner:** C1 Commerce | **Method:** Static audit (grep + đọc code) + Chrome MCP (blocked login)

---

## PHẠM VI RÀ

Domain C1: **POS** (materials/drinks/courses/orders/checkout/bill/return/combo/history/devices) + **products** + **orders** + **categories** + **sales/*** + **promotions**.

**Method:**
- ✅ **Static audit** (verify được không cần login): grep `type="date"`, `confirm(`/`alert(` native, hardcode array master data, đối chiếu DatePickerSingle
- ⏳ **Chrome MCP visual** (breadcrumb/loading/empty/mobile): **BLOCKED** — Chrome đang ở `/login`, C1 không thể tự đăng nhập (luật bảo mật). Cần Letri đăng nhập session → C1 rà tiếp.

---

## 🔴 GAP P1 — `input type="date"` (CẤM, phải DatePickerSingle)

> Rule: iOS Safari parse `25/05/2026` → year `52026`. Bắt buộc Calendar picker shadcn.

**Verify:** `grep 'type="date"' *.tsx` (đã lọc bỏ `.bak`)

| # | File:dòng | Field | Mức |
|---|---|---|---|
| 1 | `pos/orders/[id]/page.tsx:218` | deliveryDate (ngày giao) | P1 |
| 2 | `admin/orders/page.tsx:81` | dateFilter (lọc đơn) | P1 |
| 3 | `admin/orders/reservations/page.tsx:68` | ngày đặt bàn | P1 |
| 4 | `admin/sales/gift-cards/page.tsx:336` | expiresAt (hết hạn thẻ) | P1 |
| 5 | `admin/sales/promotions/page.tsx:459,469` | start/end khuyến mãi | P1 |
| 6 | `admin/sales/reports/sales-by-channel/page.tsx:119,124` | start/end báo cáo | P2 (filter báo cáo, ít rủi ro nhập tay) |
| 7 | `admin/promotions/page.tsx:136,138` | start/end khuyến mãi | P1 |

**Fix:** thay `<input type="date">` → `<DatePickerSingle value={x} onChange={setX} />` (component đã có sẵn, 4 trang C1 khác dùng đúng: `pos/history`, `pos/orders`, `pos/combo`, `products/[id]`).

**Ước lượng:** 7 trang × ~10 phút = 1 worker-sonnet ≤15K token.

---

## 🟠 GAP P2 — `alert()` native (CẤM, phải GlassAlertDialog)

> Rule memory: CẤM `window.confirm/alert/prompt` native → Glass UI Crystal.

| # | File:dòng | Nội dung | Mức |
|---|---|---|---|
| 1 | `admin/categories/page.tsx:195` | `alert('Lỗi: ' + ...)` catch lưu | P2 |
| 2 | `admin/categories/page.tsx:222` | `alert('Lỗi: ' + err.message)` catch xoá | P2 |

**Fix:** thay `alert(...)` → `await alertDialog({ title:'Lỗi', message, variant:'error' })` (đã có `@/lib/glass-dialog`).

---

## 🟢 KHÔNG PHẢI VI PHẠM (đã verify — chấp nhận)

| Mục | File | Lý do giữ |
|---|---|---|
| `POS_CONFIGS` array | `pos/page.tsx:34` | Config UI tĩnh 3 loại POS (materials/drinks/courses) — KHÔNG phải master data DB |
| `DENOMINATIONS` array | `pos/checkout/page.tsx:44` + `sales/gift-cards:24` | Mệnh giá tiền VND cố định (10k-500k) — hằng số hợp lý, không cần wire BE |

---

## ⏳ CHƯA RÀ ĐƯỢC — cần Letri đăng nhập (Chrome MCP visual)

Các điểm phần B+C của checklist 10 điểm KHÔNG grep được, cần mở trang thật:
- [ ] Breadcrumb clickable mọi cấp (🏠→cha→con→cháu)
- [ ] Sidebar active highlight đúng trang
- [ ] 3 trạng thái Loading/Empty/Error mỗi list
- [ ] Field width đồng đều các form (ngoài AddCustomerModal đã fix `8335fbe`)
- [ ] Mobile responsive 375px
- [ ] Contrast WCAG AA ≥ 4.5:1 (Lighthouse)

**Blocker:** Chrome ở `https://erp.wecha.vn/login` — C1 KHÔNG tự đăng nhập (luật: không nhập password thay user).

**Đề xuất:** Letri đăng nhập 1 lần trên trình duyệt "màn trái" → báo C1 → C1 rà visual 6 điểm trên cho ~15 trang POS+admin core → bổ sung PROPOSE-GAP phần 2.

---

## TÓM TẮT ƯU TIÊN (đề xuất CEO ERP)

| Mức | Việc | Số chỗ | Worker |
|---|---|---|---|
| **P1** | Thay `type="date"` → DatePickerSingle | 7 trang | 1 sonnet ≤15K |
| **P2** | `alert()` → GlassAlertDialog (categories) | 1 trang | gộp vào worker trên |
| **⏳** | Visual audit (breadcrumb/loading/mobile) | ~15 trang | Sau Letri login |

**C1 đề xuất:** gom P1+P2 thành 1 Wave fix (1 worker-sonnet), deploy cùng Wave 2.21 với width fix `8335fbe`. Visual audit chờ Letri mở session.

---

*C1 Commerce — static audit DONE 30/5. Visual audit chờ login.*
