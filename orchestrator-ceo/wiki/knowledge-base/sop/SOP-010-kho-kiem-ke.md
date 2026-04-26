---
id: SOP-010
title: Kiểm Kê Kho - Quy Trình Đối Chiếu Tồn Kho
category: operations
tags: [kiem-ke, ton-kho, stock-audit, hao-hut, dieu-chinh, ke-toan-kho]
source: KIEM-KE-ERP-TOAN-BO.md
related: [SOP-003, ERP-004]
embedding_ready: true
confidentiality: internal
---

# Kiểm Kê Kho - Quy Trình Đối Chiếu Tồn Kho

Kiểm kê kho giúp phát hiện hao hụt, đối chiếu số liệu hệ thống với thực tế, và tự động điều chỉnh tồn kho sau khi quản lý duyệt.

## Tần Suất Kiểm Kê

- Cuối mỗi **tuần** hoặc mỗi **ca** (tùy yêu cầu quản lý).
- Kế toán kho chịu trách nhiệm thực hiện.

## Quy Trình Kiểm Kê

### Bước 1: Chạy danh sách kiểm kê

1. Vào `/admin/stock-audits`.
2. Tạo phiếu kiểm kê mới.
3. Hệ thống chốt **tồn kho hiện tại** theo số liệu ERP (VD: Bột Mix = 10.5 kg).

### Bước 2: Đếm thực tế

1. Kế toán kho ra kho, đếm/cân thực tế từng mặt hàng.
2. Ghi nhận số lượng thực (VD: chỉ còn 10.2 kg).

### Bước 3: Nhập số liệu thực tế

1. Quay lại ERP, nhập con số thực vào cột "Thực tế" của Phiếu Kiểm kê.
2. Hệ thống tự động tính **Chênh lệch** (10.5 - 10.2 = **Hao hụt 0.3 kg**).
3. Trạng thái phiếu chuyển sang **"Hao hụt"** hoặc **"Thừa"** tùy trường hợp.

### Bước 4: Quản lý duyệt

1. Quản lý review phiếu kiểm kê.
2. Bấm **Duyệt** (Approve).
3. Hệ thống **điều chỉnh tồn kho ngay lập tức** và ghi `inventoryHistory` lý do "Kiểm kê điều chỉnh".

## Các Trạng Thái Phiếu Kiểm Kê

| Trạng thái | Mô tả |
|-----------|--------|
| Draft | Mới tạo, chưa nhập thực tế |
| Counting | Đang nhập số liệu thực tế |
| Pending Approval | Chờ quản lý duyệt |
| Approved | Đã duyệt, kho đã được điều chỉnh |
| Cancelled | Hủy phiếu |

## Cảnh Báo Tồn Kho Tự Động

Hệ thống gửi cảnh báo khi:
- Tồn kho < mức `minStock` (low_stock).
- Tồn kho > mức `maxStock` (overstock).

Vào `/admin/inventory/rules` để thiết lập ngưỡng cảnh báo.

## Lưu Ý

- Phải chọn đúng Chi nhánh trước khi kiểm kê để không trộn data kho khác.
- Mọi thay đổi tồn kho đều ghi vào `inventoryHistory` để truy xuất nguồn gốc.
- Không tự ý sửa tồn kho ngoài quy trình kiểm kê — phải có phiếu và duyệt.
