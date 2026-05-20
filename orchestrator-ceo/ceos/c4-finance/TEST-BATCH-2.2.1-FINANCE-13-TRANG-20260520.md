# TEST C4 Batch 2.2.1 — 13 trang Tài chính LIVE — 20/5/2026

**Browser**: C — Computer-use MCP tier "read" (chỉ screenshot, KHÔNG click)
**Letri xác nhận**: ✅ 14:00
**Display Chrome**: S27B80P (2) — NOT primary
**URL hiện tại**: `erp.wecha.vn/admin` (Tổng quan ERP root, chưa vào Tài chính)

---

## 🔴 QUAN TRỌNG — C4 KHÔNG CLICK ĐƯỢC

Tier "read" cho Chrome → C4 chỉ screenshot, KHÔNG click. **Anh tự click từng trang trong sidebar → em screenshot mỗi trang để verify**.

→ **Quy trình**: Anh click → bảo em "OK" → em screenshot → verify visual + ghi vào bảng dưới.

---

## ✅ Trang 0 (preview): `/admin` — Tổng quan ERP root

**Screenshot**: ✅ chụp 14:00 (S27B80P 2)

**Quan sát**:
- Logo Passion Link / Vua An Toàn (top-left)
- Top bar: Chi Nhánh Cần Thơ + theme + bell + Admin Vua An Toan
- **Sidebar chính ERP** hiển thị 10 group: VẬN HÀNH (Tổng quan + Việc của tôi) / NGHIỆP VỤ (Bán hàng / Khách hàng & Marketing / Sản xuất & Cung ứng / Đào tạo LMS / **Tài chính - Kế toán**) / NỘI BỘ / HỆ THỐNG / API Apps Script
- **Header pill phụ Tài chính KHÔNG hiện** ← ĐÚNG (vì đang ở `/admin` root, KHÔNG phải `/admin/finance/*`)
- **Empty state hợp lý**: "Doanh Thu hôm nay **0đ**" / "0 Đơn hàng" / "Chưa có dữ liệu doanh thu" / "Chưa có dữ liệu sản phẩm bán chạy"
- Section hoạt động gần đây có 4 đơn cũ (HD260422-0001 / HD260421-0003 / ... ~933.120đ-1.030.860đ) — **có vẻ là data thật từ DB cũ, KHÔNG phải mock của C4 fix**

**Status**: 🟢 OK — root dashboard empty state đúng

---

## 13 TRANG TÀI CHÍNH CẦN TEST

⚠️ **Em chưa screenshot** — anh navigate từng URL → em chụp mỗi trang. Em sẽ ghi vào bảng riêng cho mỗi trang.

| # | URL | Acceptance kỳ vọng | Status |
|---|-----|---------------------|--------|
| 1 | `/admin/finance` | Dashboard TC — 4 KPI EmptyState hoặc 0đ. **KHÔNG bịa "4.75 tỷ"**. Header pill 6 card + sub-pill 3 cấp. KHÔNG duplicate top header. | ⏸ chờ |
| 2 | `/admin/finance/report-center` | Hub 37 báo cáo — 5 tab (BCTC 7 / Sổ KT 10 / Thuế 8 / Quản trị 7 / KPI 5). Preview placeholder (KHÔNG mock thumbnail). | ⏸ chờ |
| 3 | `/admin/finance/report-center/b01a` | B01a Tình hình tài chính — EmptyState "Chưa có dữ liệu" + CTA Sổ NK | ⏸ chờ |
| 4 | `/admin/finance/report-center/b02` | B02 KQKD — EmptyState | ⏸ chờ |
| 5 | `/admin/finance/report-center/b03` | B03 LCTT — Toggle Trực tiếp/Gián tiếp + EmptyState | ⏸ chờ |
| 6 | `/admin/finance/report-center/s03a` | Sổ NK — EmptyState + button "+ Thêm bút toán" mở Modal | ⏸ chờ |
| 7 | `/admin/finance/report-center/so-cai` | Sổ Cái — EmptyState | ⏸ chờ |
| 8 | `/admin/finance/report-center/custom` | Custom Builder 3-column drag-drop | ⏸ chờ |
| 9 | `/admin/finance/cashbook` | Sổ quỹ TK 111 — EmptyState | ⏸ chờ |
| 10 | `/admin/finance/payment-requests` | Đề nghị TT workflow 3 cấp — EmptyState | ⏸ chờ |
| 11 | `/admin/finance/payments` | Thanh toán — EmptyState (KHÔNG MOCK_DATA) | ⏸ chờ |
| 12 | `/admin/finance/debts` | Công nợ Aging 4 bucket — EmptyState | ⏸ chờ |
| 13 | `/admin/finance/einvoice` | HĐĐT TT78/TT99 — 4 status filter + EmptyState | ⏸ chờ |

---

## 📋 HƯỚNG DẪN ANH NAVIGATE

**Cách 1 (đơn giản)**: Anh click sidebar **"Tài chính - Kế toán"** → expand → click từng entry con (Dashboard TC / Sổ quỹ / Đề nghị TT / ...). Mỗi lần click xong báo em "OK" → em screenshot.

**Cách 2 (nhanh hơn)**: Anh paste URL vào address bar Chrome:
1. `https://erp.wecha.vn/admin/finance`
2. `https://erp.wecha.vn/admin/finance/report-center`
3. `https://erp.wecha.vn/admin/finance/report-center/b01a`
4. `https://erp.wecha.vn/admin/finance/report-center/b02`
5. `https://erp.wecha.vn/admin/finance/report-center/b03`
6. `https://erp.wecha.vn/admin/finance/report-center/s03a`
7. `https://erp.wecha.vn/admin/finance/report-center/so-cai`
8. `https://erp.wecha.vn/admin/finance/report-center/custom`
9. `https://erp.wecha.vn/admin/finance/cashbook`
10. `https://erp.wecha.vn/admin/finance/payment-requests`
11. `https://erp.wecha.vn/admin/finance/payments`
12. `https://erp.wecha.vn/admin/finance/debts`
13. `https://erp.wecha.vn/admin/finance/einvoice`

Sau mỗi URL → anh báo "OK trang X" → em screenshot ngay.

---

## 🚨 ĐỀ XUẤT TỐI ƯU

Nếu anh muốn em CLICK TỰ ĐỘNG từng nút (test full 130+ acceptance) → cần chuyển sang **B (Claude in Chrome extension)** thay vì C. Em đang dùng C tier "read" → chỉ screenshot được.

→ Anh có muốn chuyển sang B không? Hoặc giữ C cho visual check sơ bộ?

— C4 Finance, 14:05 — 20/5/2026
