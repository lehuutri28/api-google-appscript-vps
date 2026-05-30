# PROPOSE-GAP — Audit hệ BÁN HÀNG theo DoD 10 điểm (C1)

**Ngày:** 30/5/2026 | **Owner:** C1 Commerce | **Brief:** NHAC-C1-HOAN-THIEN-100-BAN-HANG-20260530.md
**Method:** Static audit (grep + đọc code) + DB verify (SSH prod READ). Chrome MCP visual chờ Letri login.

---

## ✅ ĐÃ FIX TRONG NHỊP NÀY

| GAP | Fix | Commit |
|---|---|---|
| **GAP-NL-1** (P0) SP chưa gán kho = 0 ở CN thường | products.service: thêm OR "NOT EXISTS link → mọi CN" | `61ccce1` |
| Thêm/Sửa SP nhanh POS materials | AddEditProductModal | `c290a27` |
| Thêm/Sửa đồ uống POS drinks | drinks integrate | `e9c6738` |

**GAP-NL-1 verify DB prod:** 3082/3190 SP chưa gán branch → HCM thấy 0. Sau fix: HCM hiện 3082. SQL mô phỏng logic mới = 3082 ✅.
**GAP-NL-3 (badge count)** giải theo: materials stats pill dùng `filtered.length` (reactive theo products load theo branch), KHÔNG hardcode 3190.

---

## 🔍 PHÂN TÍCH "Khách hàng list = 0 bản ghi" (C8 #3) — KHÁC GỐC với GAP-NL-1

Verify DB prod:
- Customers: 14759 tổng, **14756 đã gán CN** (chỉ 3 chưa gán), 13415 gán Chi Nhánh HCM
- → Data ĐÚNG. "0 bản ghi" KHÔNG do filter branch_products như products.

**Nguyên nhân thật** (cần test runtime): `customers.service.findAll` có **ACL 3 lớp** (line 83-111):
- `actor.scope !== 'all'` + NV thường `branchIds=[]` → `conditions.push(false)` → **0 KH**
- Hoặc FE gửi `branchId` không khớp branch user

→ **Cần test user thật** (login NV thường vs admin) để xác định. KHÔNG sửa data/filter chung (data đúng). Đề xuất: verify actor login khi C8 test Chrome có session.

---

## 📋 AUDIT DoD 10 ĐIỂM — các màn bán hàng

| Màn | GAP phát hiện | Mức | Verify |
|---|---|---|---|
| **POS materials** | GAP-NL-1 fixed; thêm/sửa SP+KH ✅ | — | 🖥 đọc code + DB |
| **POS drinks** | thêm/sửa đồ uống ✅ | — | 🖥 |
| **POS courses** | list ✅ (bảng courses riêng, enroll riêng) | — | 🔍 |
| **POS checkout** | `genOrderId()` **Math.random** mã đơn (CONTRACT mục 8 CẤM) | **P1** | 📖 checkout:53 |
| **POS checkout** | "Lưu nháp" chỉ toast success, **KHÔNG POST** (TODO future wave) — nút fake | **P1** | 📖 checkout:196 |
| **POS checkout** | KHÔNG thấy POST /orders trong checkout (chỉ push /pos/bill) — nghi chưa wire lưu đơn | **P1?** | 📖 cần verify đơn lưu ở materials flow hay checkout |
| **Đơn hàng** (admin/orders) | `type="date"` filter ngày (iOS Safari) | **P1** | 🔍 orders:81 |
| **Danh mục SP** (categories) | `alert()` native ×2 (Glass dialog) | **P2** | 🔍 categories:195,222 |
| **Giá/Khuyến mãi** (sales/promotions + promotions) | `type="date"` ×4 (start/end) | **P1** | 🔍 |
| **Đặt bàn** (orders/reservations) | `type="date"` | **P1** | 🔍 |
| **Thẻ quà** (sales/gift-cards) | `type="date"` expiresAt | **P1** | 🔍 |
| **Khách hàng** (5 tab) | "0 bản ghi" → ACL actor runtime (xem trên) | **P1** | 🖥 DB + cần test login |

> Chi tiết 7 trang `type="date"` + 2 chỗ `alert` đã liệt kê file:dòng trong `PROPOSE-GAP-RA-TRANG-COMMERCE-C1-20260530.md`.

---

## ⏳ CHƯA VERIFY ĐƯỢC (cần Letri login Chrome)

DoD điểm 8 (UI) + điểm 10 (test CRUD thật) cần mở trang prod:
- Breadcrumb clickable, sidebar active, Loading/Empty/Error mỗi list, field width, mobile 375px, contrast AA
- CRUD vòng đầy đủ (tạo→sửa→xoá→khôi phục→reload) mỗi màn
- Khách hàng "0 bản ghi" test với user thật (NV vs admin)

**Blocker:** Chrome ở `/login` — C1 không tự đăng nhập (luật bảo mật).

---

## 🎯 ĐỀ XUẤT ƯU TIÊN (CEO ERP duyệt)

| Mức | Việc | Worker |
|---|---|---|
| ✅ DONE | GAP-NL-1 SP chưa gán kho (P0) | `61ccce1` |
| **P1** | checkout: bỏ Math.random → mã đơn từ BE PG sequence + wire "Lưu nháp" thật (hoặc ẩn nút) + verify POST orders | 1 sonnet, cần verify checkout flow trước |
| **P1** | Thay `type="date"` → DatePickerSingle (7 trang) | 1 sonnet ≤15K |
| **P2** | `alert()` → GlassAlertDialog (categories) | gộp |
| **P1** | Khách hàng "0 bản ghi": test ACL actor với user thật → fix nếu sai | cần Letri login |

**C1 đề xuất:** gom P1 (type=date 7 trang + checkout mã đơn/draft + alert categories) thành 1 Wave fix sau khi Letri duyệt + login để verify checkout flow thật (tránh sửa mù trang checkout đang nghi chưa wire).

---

*C1 Commerce — 30/5. GAP-NL-1 P0 đã fix+push. Audit static DONE. Visual + runtime chờ Letri login.*
