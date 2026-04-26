---
id: SOP-003
title: Quản Trị Kho - Nhập Xuất & Chuyển Kho
category: operations
tags: [kho, nhap-kho, xuat-kho, chuyen-kho, phieu-kho, NCC, enterprise]
source: USER-GUIDE-VN.md
related: [SOP-001, SOP-010, ERP-004]
embedding_ready: true
confidentiality: internal
---

# Quản Trị Kho - Nhập Xuất & Chuyển Kho

Phân hệ Kho Enterprise áp dụng quy chuẩn chuẩn MISA. Dành cho nhân viên Kho và Thu Mua.

## Quy trình Nhập Kho (Nhận hàng từ NCC)

1. Vào tab **Nhập kho** trong Sidebar.
2. Tạo phiếu mới — hệ thống tự gen **Mã Phiếu**.
3. Điền thông tin bắt buộc:
   - **Kho nguồn:** Để trống (nhập từ NCC không có kho nguồn).
   - **Kho đích:** Chọn đúng kho nhận (VD: Kho Nguyên Liệu Quận 10).
   - Nhập SKU mặt hàng và Giá nhập (tự link từ danh mục).
4. Lưu phiếu và chờ quản lý duyệt.

## Quy trình Xuất Kho

1. Vào tab **Xuất kho**.
2. Tạo phiếu xuất — nhập SKU hàng cần xuất, số lượng.
3. Kiểm tra lại kho nguồn đã đúng chi nhánh chưa.
4. Lưu và chờ duyệt.

## Chuyển Kho Cấp Tốc (Giữa Chi Nhánh)

Khi chi nhánh báo thiếu hàng:

1. Vào tab **Chuyển kho** (Kho Enterprise).
2. Bấm **Lập Phiếu Chuyển**.
3. Nhập:
   - **Kho xuất** (VD: Bình Dương).
   - **Kho nhận** (VD: Cần Thơ).
   - SKU và số lượng cần chuyển.
4. Bấm **Approve** phiếu — tồn kho Bình Dương bị trừ, Cần Thơ được cộng ngay lập tức.

## Lưu ý quan trọng

- Luôn chọn đúng Chi Nhánh trước khi làm phiếu kho.
- Mỗi phiếu phải có: Mã Phiếu + Kho nguồn/đích + Danh mục mặt hàng.
- Khi không thấy sản phẩm cần nhập: sản phẩm chưa `is_active`. Báo kỹ thuật qua Chatbot.
- Chuyển kho chỉ được thực hiện trong cùng Tenant (cùng doanh nghiệp).
