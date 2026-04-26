---
id: SOP-006
title: HRM - Chấm Công, KPI & Bảng Lương 3P
category: operations
tags: [hrm, cham-cong, luong, KPI, 3P, nhan-su, khen-thuong]
source: USER-GUIDE-VN.md
related: [SOP-001, ERP-001]
embedding_ready: true
confidentiality: internal
---

# HRM - Chấm Công, KPI & Bảng Lương 3P

Phân hệ nhân sự phục vụ toàn bộ nhân viên. Bao gồm chấm công, hệ thống lương 3P và giao việc hàng ngày.

## Chấm Công

- Chấm công tích hợp với bảng lương — vào ca/ra ca được ghi nhận tự động.
- Vào Ca: Login ERP → Chọn Branch → Chọn Kho Hàng Quầy Bar.
- Ra Ca / Kết Toán: Chọn CSDL → Vào HRM Chấm công (tuỳ chi nhánh có máy quét vân tay).
- Thiếu công cuối tháng: Mở **Request bù công** trực tiếp trên hệ thống.

## Hệ Thống Lương 3P

Quỹ lương được phân rã tự động thành 3 thành phần:

| Thành phần | Mô tả |
|-----------|--------|
| **P1** | Lương Cứng — cố định theo hợp đồng/bậc lương |
| **P2** | Năng lực / Rank — theo đánh giá năng lực |
| **P3** | Điểm KPI — theo kết quả hoàn thành công việc hàng ngày |

**Cách nhận điểm KPI:**
1. Quản lý giao Daily Task mỗi chiều qua Bảng Nhận Việc.
2. Nhân viên click Ticket "Done" khi hoàn thành task.
3. Điểm tự động cộng vào KPI P3 cuối tháng.

## Giao Việc & Nhắc Việc

- Vào `/admin/hr/tasks` — xem danh sách việc được giao.
- Mỗi task có: tiêu đề, mức ưu tiên, hạn hoàn thành, checklists.
- Submit task → quản lý duyệt → điểm được cộng.
- Notification bell trên Header báo task mới hoặc sắp hết hạn.

## Khen Thưởng Nhanh

- Đồng nghiệp hoặc quản lý có thể đề cử (nominate) nhân viên xuất sắc.
- Sau khi approve → điểm thưởng được cộng tự động.
- Điểm thưởng có thể đổi lấy: tiền mặt, quà, voucher, ngày nghỉ phép thêm.

## Xem Thông Tin Lương

1. Vào `/admin/hr/salary`.
2. Xem bậc lương hiện tại + phụ cấp.
3. Xem lịch sử tăng lương.
4. Đề xuất tăng lương được kết nối tự động với điểm KPI — quản lý review và approve.

## Lưu ý bảo mật

- Mỗi nhân viên chỉ thấy thông tin lương và KPI của chính mình.
- Không chia sẻ tài khoản ERP với người khác.
