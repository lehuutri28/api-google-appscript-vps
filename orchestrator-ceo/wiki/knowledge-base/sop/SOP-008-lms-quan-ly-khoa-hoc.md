---
id: SOP-008
title: LMS - Quản Lý Lớp Học & Học Viên (DEPRECATED → xem 008a/008b)
category: operations
tags: [lms, lop-hoc, hoc-vien, diem-danh, bang-diem, chung-chi, TTDT, deprecated]
source: 01-PROJECT-OVERVIEW.md
related: [SOP-008a, SOP-008b, SOP-009, ERP-005]
embedding_ready: false
confidentiality: internal
deprecated: true
superseded_by: [SOP-008a, SOP-008b]
---

> ⚠️ **DEPRECATED** — File này đã được tách thành 2 hệ riêng biệt:
> - **SOP-008a**: LMS Khách Hàng (Passion Link External) — `customer_lms.*`
> - **SOP-008b**: HR Training Nhân Viên (Internal) — `hr_training.*`
>
> Không dùng file này cho embedding. Xem 008a/008b.

# LMS - Quản Lý Lớp Học & Học Viên (LEGACY)

Phân hệ đào tạo trong môi trường **TTDT (Trung Tâm Đào Tạo)**. Dành cho Giảng viên, Quản lý đào tạo và Tư vấn viên.

## Các Vai Trò Trong LMS

| Role | Quyền hạn |
|------|-----------|
| ADMIN | Toàn quyền tất cả tính năng, quản lý RBAC |
| BRANCH_ADMIN | Quản lý lớp, HV, tài chính chi nhánh mình |
| TEACHER (Giảng viên) | Điểm danh, nhập điểm, bài tập — chỉ lớp được phân công |
| CONSULTANT (Tư vấn) | Xem HV do mình phụ trách, dashboard doanh số |
| STUDENT | Xem hồ sơ, điểm, lịch học của bản thân |

## Quản Lý Học Viên

1. Vào `/admin/lms/students`.
2. Tìm kiếm theo tên/SĐT/email/mã HV.
3. Xem chi tiết 6 tab: **Thông tin | Lớp học | Điểm | Học phí | Điểm danh | Chứng chỉ**.
4. Tạo HV mới: hệ thống tự tạo customer với `classification='student'`.

## Quản Lý Lớp Học

1. Vào `/admin/lms/classes`.
2. Tạo lớp mới: chọn khóa học, đợt học, giảng viên, chi nhánh, phòng học, sĩ số tối đa.
3. Ghi danh học viên vào lớp.
4. Xem DS học viên trong lớp — kéo thả thay đổi trạng thái (active/dropped/completed).

## Điểm Danh

1. Vào `/admin/lms/attendance`.
2. Chọn lớp + ngày → danh sách HV hiện ra với checkbox: **Present / Absent / Late / Excused**.
3. Điểm danh hàng loạt 1 click cho cả lớp.
4. Xem báo cáo tỷ lệ đi học theo lớp/tháng.

## Nhập Điểm

1. Vào `/admin/lms/grades`.
2. Bảng pivot: hàng = HV, cột = Loại điểm (Miệng, 15p, 1 Tiết, Giữa kỳ, Cuối kỳ).
3. Nhập inline hoặc bulk import.
4. Xếp loại tự động: Giỏi (≥8.5), Khá (≥7), Trung bình (≥5), Yếu (<5).

## Cấp Chứng Chỉ

1. Vào `/admin/lms/certificates`.
2. Tạo yêu cầu: chọn HV, khoá học, nhập điểm TB.
3. Admin/Branch Admin duyệt cấp chứng chỉ.
4. Tải PDF chứng chỉ hoặc in trực tiếp.

## Thu Học Phí

1. Vào `/admin/lms/tuition`.
2. Chọn HV + nhập số tiền thu → tự động ghi vào sổ quỹ cashbook_entries.
3. Xem DS học phí quá hạn — gửi nhắc nhở qua Zalo/SMS.
