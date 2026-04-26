---
id: SOP-004
title: Quản Lý Sản Xuất - BOM & Lệnh Sản Xuất
category: operations
tags: [san-xuat, BOM, lenh-san-xuat, NMSX, nguyen-lieu, kho-san-xuat]
source: USER-GUIDE-VN.md
related: [SOP-003, ERP-001, ERP-004]
embedding_ready: true
confidentiality: internal
---

# Quản Lý Sản Xuất - BOM & Lệnh Sản Xuất

Phân hệ sản xuất dành riêng cho môi trường **NMSX (Nhà Máy Sản Xuất)**. Giúp quản lý công thức sản xuất, lệnh sản xuất và tự động khấu trừ nguyên liệu.

## Bước 1: Khai báo BOM (Bill of Materials - Công thức sản xuất)

BOM là công thức xác định nguyên liệu cần thiết để sản xuất 1 sản phẩm.

**Ví dụ BOM Trà Lài 1 Lít:**
- 3 gram trà lài
- 2 muỗng đường
- 10 ml nước

**Cách tạo BOM:**
1. Vào `/admin/manufacturing/boms`.
2. Bấm **Tạo BOM mới**.
3. Chọn sản phẩm đầu ra (VD: Trà Lài 1L).
4. Thêm từng nguyên liệu + số lượng + đơn vị + tỷ lệ hao phí (%).
5. Lưu BOM.

## Bước 2: Mở Lệnh Sản Xuất

1. Vào `/admin/manufacturing`.
2. Bấm **Tạo Lệnh Sản Xuất mới**.
3. Chọn BOM tương ứng.
4. Điền số lượng cần sản xuất (VD: "Sản xuất hôm nay 1000 lít Trà Lài").
5. Đặt ngày bắt đầu/kết thúc.
6. Lưu lệnh — trạng thái ban đầu: **Draft**.

## Bước 3: Thực Hiện & Hoàn Thành

Khi sản xuất xong:
1. Chuyển trạng thái lệnh sang **In Progress** rồi **Completed**.
2. Hệ thống **tự động khấu trừ nguyên liệu** trong kho tương ứng (đường, trà, nước...) theo BOM × số lượng thực tế.
3. Sản phẩm thành phẩm được cộng vào kho thành phẩm.
4. Hao hụt so với BOM được báo cáo tự động.

## Các trạng thái Lệnh Sản Xuất

| Trạng thái | Ý nghĩa |
|-----------|---------|
| Draft | Mới tạo, chưa bắt đầu |
| In Progress | Đang sản xuất |
| Completed | Hoàn thành, kho đã được cập nhật |
| Cancelled | Hủy lệnh |

## Lưu ý

- Phải đăng nhập CSDL **NMSX** mới thấy phân hệ Sản xuất.
- BOM thay đổi chỉ ảnh hưởng các Lệnh SX tạo SAU ngày thay đổi.
- Luôn kiểm tra tồn kho nguyên liệu trước khi mở Lệnh SX lớn.
