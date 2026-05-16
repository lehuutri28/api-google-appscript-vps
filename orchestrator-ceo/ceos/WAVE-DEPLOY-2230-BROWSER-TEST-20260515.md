# Wave Deploy 22:30 — Test Browser MCP 5 Thứ (Worker 10)

**Test**: 23:00 đêm 15/5/2026 (sau Wave deploy 22:30)
**Worker**: 10 (test thay anh Letri qua Chrome MCP)
**Trình duyệt**: Chrome MCP (login admin@vuaantoan.com — Admin Vua An Toàn)
**CSDL**: VUA AN TOÀN 2026 | **Chi nhánh**: HCM

---

## BẢNG KẾT QUẢ TEST

| STT | URL | Expect | Thực tế | PASS/FAIL | Screenshot ID |
|-----|-----|--------|---------|-----------|---------------|
| 1 | `/admin/lms/roles` | 6 vai trò + modal "Sửa quyền" mở + tick checkbox + lưu thành công | 6 vai trò OK (GV chính/Trợ giảng/Quản học vụ/Học vụ phụ/Học viên/Khách). Modal mở OK. Tick `lms.student.crm.view` OK (24→25/32). Bấm "Lưu quyền" → **toast đỏ "Lỗi: Unauthorized"** | **FAIL (save API 401)** | ss_1340cravp, ss_6454vg9cf, ss_8204x9rvh, ss_14472oeeh |
| 2 | `/admin/lms/users` | Trang Phase 3 mới, list NV + nút "Gán/Đổi vai trò", modal multi-select khoá | Trang "Gán Vai Trò Nhân Viên" load OK. Banner "Phase 3.0 — Hiển thị dữ liệu mẫu. API sẽ wire ở Phase 3.1". 6 NV mock (Nguyễn Văn An / Trần Thị Bình / Lê Minh Châu / Phạm Thị Dung / Hoàng Văn Em / Vũ Thị Phương). Click "Đổi vai trò" → modal mở: dropdown vai trò + 5 khoá multi-select OK | **PASS (UI Phase 3.0 mock)** | ss_5172dkol8, ss_9593idjke |
| 3 | `/admin/commerce` | Pattern A: ẩn sidebar ERP chính, hiện sidebar phụ Bán hàng 6 nhóm + nút "← Quay menu ERP" + Kho 10 nút | Pattern A header "MODULE BÁN HÀNG" + Chi nhánh dropdown + Hôm nay/Tuần/Tháng/Tuỳ chỉnh. Sidebar ERP chính ẨN. Sidebar phụ 6 zone: BÁN HÀNG ONLINE (5)/SẢN PHẨM (5)/KHO & TỒN (10)/KHÁCH HÀNG (7)/ONLINE & SÀN (5)/KHUYẾN MÃI & LOYALTY (4). Kho 10 nút OK (Kho hàng/Nhập/Xuất/Chuyển/Kiểm kê/Cảnh báo/Tồn lô/HSD/Thu hồi/Báo cáo) — KHÔNG có "Kho Enterprise". **THIẾU: KHÔNG thấy nút "← Quay menu ERP" ở đầu sidebar** | **PASS (1 gap: thiếu nút Quay menu ERP)** | ss_5748te6of, ss_0942qbj91 |
| 4 | `/admin/manufacturing` | Pattern A: sidebar phụ SX 7 nhóm × 36 nút + 🔒 Kho NVL 6 nút + 📦 Kho TP 5 nút | Pattern A header "SẢN XUẤT BOM·HACCP·MO" + Nhà máy + Công thức + Bảng SX hôm nay. **CÓ nút "← Quay menu ERP"** ở đầu sidebar. Sidebar phụ 7 zone visible: Dashboard / LỆNH SX (7 nút) / CÔNG THỨC (6 nút) / ĐẦU RA (3 nút) / HACCP (6 nút) / 🔒 KHO NGUYÊN VẬT LIỆU **6 nút** OK / 📦 KHO THÀNH PHẨM **5 nút** OK / CHỨNG NHẬN. Dashboard real data: 1.842 SX / 5 lệnh / 2.4% hao hụt / 3 QC fail | **PASS** | ss_12781saqu, ss_709533qru, ss_8612zf1ef |
| 5 | `/admin/finance/cashbook` | Pattern A sub-layout Tài chính: header CSDL/Năm/Chế độ + sidebar phụ + ẨN sidebar chính | Header "TÀI CHÍNH Kế toán" + CSDL VUA AN TOÀN 2026 + Năm 2026 + Dồn tích (TT99) + Sổ quỹ hôm nay. Sidebar phụ: Dashboard TC / DÒNG TIỀN (3 nút, Sổ quỹ active) / THANH TOÁN (2 nút) / HOÁ ĐƠN (2 nút) / CÔNG NỢ (1 nút) / BÁO CÁO (1 nút). Sidebar ERP chính ẨN. Page Sổ quỹ: Cảnh báo "25 phiếu thu chưa phân loại thuế" + Tổng thu 225.533.920đ / Chi 138.700.000đ / Dư 86.833.920đ + bảng phiếu | **PASS** | ss_858278e91 |

---

## TÓM TẮT

- **PASS 4/5** (Test 2/3/4/5)
- **FAIL 1/5** (Test 1 — save quyền LMS lỗi 401 Unauthorized)
- **GAP 1** (Test 3 — sidebar Commerce thiếu nút "← Quay menu ERP" — Manufacturing có, Commerce KHÔNG)

## VẤN ĐỀ CẦN FIX (theo thứ tự ưu tiên)

1. **CRITICAL — Test 1**: Click "Lưu quyền" ở `/admin/lms/roles` → toast đỏ "Lỗi: Unauthorized". Banner Phase 3.1 nói "đã kết nối CSDL" nhưng API permissions save trả 401. Cần check:
   - Middleware/guard `lms.role.edit` có sẵn không
   - Token admin có scope `lms.role.edit` không
   - Endpoint POST/PATCH permissions có require role check sai không

2. **GAP — Test 3**: Sidebar `/admin/commerce` thiếu nút "← Quay menu ERP" ở đầu. So với `/admin/manufacturing` đã có (verified ss_12781saqu) + `/admin/lms` đã có. Cần thêm pattern thống nhất.

3. **Test 2 — Phase 3.0 mock data**: Banner ghi rõ "API sẽ wire ở Phase 3.1". Hiện đang dùng 6 NV mock cứng (an.nguyen / binh.tran / chau.le / dung.pham / em.hoang / phuong.vu @wecha.vn). Cần wire API.

## GHI CHÚ

- KHÔNG click export / delete / nút huỷ nguy hiểm theo brief.
- KHÔNG paste data thật (chỉ tên NV mock + số tiền cashbook đã hiện trên UI production).
- Screenshot ID Chrome MCP — Letri xem qua tool, KHÔNG commit file PNG.
- Session admin Letri đã expired đầu test → bấm "Đăng nhập" (email + mật khẩu đã pre-fill) → vào lại được.

— Worker 10, 23:30 đêm 15/5/2026
