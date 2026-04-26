---
id: SOP-001
title: Đăng Nhập & Chọn Môi Trường Làm Việc
category: operations
tags: [dang-nhap, moi-truong, CSDL, chi-nhanh, bao-mat]
source: USER-GUIDE-VN.md
related: [SOP-002, ERP-001, ERP-002]
embedding_ready: true
confidentiality: internal
---

# Đăng Nhập & Chọn Môi Trường Làm Việc

Hệ thống ERP phân chia dữ liệu theo Cơ Sở Dữ Liệu (CSDL) và Chi Nhánh để tránh sai sót. Bước đầu tiên và quan trọng nhất là chọn đúng môi trường làm việc.

## Các bước đăng nhập

1. Truy cập `http://erp.vuaantoan.com` (hoặc URL do IT cung cấp).
2. Nhập **Email nội bộ** (VD: `nguyenvana@vuaantoan.com`) và **Mật khẩu**.
3. Lần đăng nhập đầu tiên bắt buộc đổi mật khẩu ngay.
4. Sau khi vào hệ thống, nhìn góc trên phải Header để chọn CSDL.

## 4 Môi Trường CSDL

| CSDL | Dành cho |
|------|----------|
| **TCT** (Tổng Công Ty) | Văn phòng, Marketing, Bán hàng sỉ |
| **NMSX** (Nhà Máy Sản Xuất) | Trưởng ca, thợ xưởng, pha chế/sản xuất |
| **HTTM** (Hệ Thống Thương Mại) | Cửa hàng bán lẻ POS đồ uống/nguyên liệu |
| **TTDT** (Trung Tâm Đào Tạo) | Giảng viên, xếp lớp, quản lý khóa học LMS |

## Chọn Chi Nhánh & Kho

Kế bên nút CSDL là **Chọn Chi Nhánh** (Hà Nội, Cần Thơ, Đà Nẵng, TP.HCM).

**Lưu ý quan trọng:** Mỗi lần chuyển Chi nhánh, giỏ hàng POS và Phiếu Kho sẽ **Reset** để khớp với data chi nhánh đó. Phải chọn đúng Chi nhánh trước khi thao tác để không xuất/bán nhầm hàng của kho miền khác.

## Xử lý lỗi thường gặp

- **"Không tìm thấy kho lưu trữ" (404):** Chưa chọn CSDL. Bấm nút mũi tên chỉ xuống góc phải Header, chọn đúng Chi nhánh.
- **Quên mật khẩu:** Nhấn "Forgot Password" để nhận mã xác nhận qua email nội bộ. Tuyệt đối không dùng chung tài khoản với người khác.
