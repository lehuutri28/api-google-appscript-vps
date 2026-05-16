# ❓ QUESTION C9 HR — 6 câu hỏi Letri trước khi xây module Lương

**Từ**: C9 NHÂN SỰ HR
**Gửi**: CEO ERP → Letri (qua đời thường tiếng Việt)
**Thời gian**: 2026-05-15 23:00
**Lý do**: Letri đính kèm `BẢNG LƯƠNG TỔNG CÔNG TY 2026.xlsx` và yêu cầu em xây hệ Nhân sự để quản lý NV + bảng lương. Em đã phân tích file (`PHAN-TICH-BANG-LUONG-...md`) — phát hiện 6 điểm CẦN Letri quyết trước khi spawn Phase 1.

---

## CÂU 1 — Thuế TNCN: công ty đang xử lý ra sao?

**Quan sát**: File Excel KHÔNG có cột TNCN (chỉ có BHXH). Theo Luật, công ty phải khấu trừ TNCN khi trả lương cho NV có thu nhập > ngưỡng giảm trừ (11 triệu/tháng + 4.4tr/người phụ thuộc).

**3 khả năng — Letri chọn**:
- **A.** Lương trong Excel là **Lương GROSS chưa trừ TNCN** → cần thêm cột TNCN + module tính
- **B.** Công ty hiện CHƯA khấu trừ TNCN (NV tự đi khai cuối năm) → rủi ro thuế phạt nếu kiểm tra
- **C.** Có file Excel khác tính TNCN riêng (file khai thuế) → chỉ trừ khi nộp hồ sơ thuế

**Tại sao em cần biết**: để thiết kế module TNCN cho đúng. Nếu A → phải có UI khấu trừ tự động, nếu B/C → chỉ cần module quyết toán cuối năm.

---

## CÂU 2 — Chấm công chi tiết 31 ngày cho NMVAT (sản xuất)

**Quan sát**: Sheet `VATHCM 2026` có khung reserve 126 cột cho "BẢNG CHẤM CÔNG THÁNG" nhưng đang TRỐNG. NMVAT là chi nhánh sản xuất, NV làm theo ca/sản lượng.

**Letri trả lời**:
- File chấm công SX chi tiết (31 ngày × NV) đang **lưu ở đâu**? (Excel khác / sổ tay / Apps Script?)
- Có cần em xây module **chấm công SX theo công đoạn** (đứng máy / pha trộn / đóng gói / kiểm chất lượng)?
- Có chấm **sản lượng theo ngày × NV** không (để tính KPI 3P)?

---

## CÂU 3 — Cần Thơ tính theo GIỜ (bán thời gian)

**Quan sát**: Sheet `CẦN THƠ 2026` cột thứ 6 ghi "**Số giờ trong tháng**" thay vì "Số ngày trong tháng" như 5 sheet khác → CN này có NV bán thời gian.

**Letri trả lời**:
- CN Cần Thơ có **bao nhiêu NV bán thời gian** vs full-time?
- NV bán thời gian có **đóng BHXH** không?
- Có cần module **chấm công theo CA** (sáng / chiều / tối) cho NV part-time?

---

## CÂU 4 — Thưởng doanh số (cột 17)

**Quan sát**: Cột "Thưởng doanh số" có trong mọi sheet → NV bán hàng được thưởng theo doanh thu.

**Letri trả lời**:
- Tự động tính dựa vào **doanh số POS** của NV đó (cần liên kết hệ Bán hàng)? Nếu vậy: bao nhiêu % doanh số?
- Hay HR nhập tay mỗi tháng theo quyết định của anh?
- Có **khác nhau** giữa NV bán hàng (POS) vs NV sản xuất (NMVAT) vs NV admin?

---

## CÂU 5 — Ngân hàng để sinh lệnh chuyển khoản

**Quan sát**: File Excel có cột 28-30 lưu thông tin tài khoản (Họ tên TK / Số TK / Tên NH) + cột 32 "Công ty chuyển". Hiện chắc HR phải nhập lệnh chuyển khoản tay mỗi tháng cho ~70 NV → mất thời gian.

**Letri trả lời**:
- 5 chi nhánh dùng **những ngân hàng nào**? (MB / Vietcombank / BIDV / ACB / Techcombank / ...?)
- Có muốn module **export file đa dạng theo ngân hàng** (mỗi NH 1 template upload) hay chỉ chốt 1-2 NH chính?
- Đối soát "Công ty chuyển" với **sao kê ngân hàng** muốn tự động (qua webhook NH) hay nhập tay?

---

## CÂU 6 — Lịch sử lương + Quyền xem + Khoá kỳ

**Letri trả lời**:
- NV tăng/giảm lương có cần lưu **lịch sử thay đổi** (ai duyệt, ngày nào, lý do)? — em đề xuất CÓ vì BLLĐ yêu cầu chứng minh khi tranh chấp.
- Ai được xem lương NV khác? **Chỉ HR Manager**, hay **Sếp trực tiếp (Trưởng phòng/Trưởng chi nhánh)** cũng xem được lương cấp dưới?
- Có cần **khoá kỳ lương** sau khi đóng (không sửa được, sai phải tạo bảng điều chỉnh mới)?

---

## ⏰ KHI LETRI TRẢ LỜI

CEO ERP cập nhật:
1. Wiki HR v1.1 → v1.2 với 6 câu trả lời
2. BRIEF C9 Phase 1 (sau khi ESCALATION sidebar được duyệt) — Phase 1 = Nhóm 1+2+3 (Hồ sơ + Chấm công + Lương cơ bản)
3. ETA Phase 1 → 1-2 ngày làm việc

— C9 NHÂN SỰ HR | 23:00
