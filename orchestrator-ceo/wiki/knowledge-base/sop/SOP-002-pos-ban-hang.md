---
id: SOP-002
title: POS Bán Hàng - Quy Trình Thu Ngân Tại Quầy
category: operations
tags: [pos, ban-hang, thanh-toan, hoa-don, thu-ngan, barcode]
source: USER-GUIDE-VN.md
related: [SOP-001, SOP-003, ERP-003]
embedding_ready: true
confidentiality: internal
---

# POS Bán Hàng - Quy Trình Thu Ngân Tại Quầy

Phân hệ dành cho Thu Ngân và Chuyên viên Tư Vấn Bán Hàng trực tiếp tại quầy. Áp dụng cho môi trường HTTM.

## Bước 1: Vào Ca

1. Đăng nhập ERP.
2. Chọn CSDL **HTTM** và Chi Nhánh tương ứng quầy đang trực.
3. Chọn Kho Hàng Quầy Bar.

## Bước 2: Tạo Đơn Hàng

1. Vào mục **Bán Hàng** ở Sidebar trái — màn hình hiện 3 tab: **Nguyên Liệu**, **Đồ Uống**, **Khóa Học**.
2. Quét Barcode scanner hoặc bấm trực tiếp vào ảnh sản phẩm.
3. Cột giỏ hàng bên phải liệt kê các món. Bấm `+` / `-` để điều chỉnh số lượng.
4. Muốn bán Combo/Bộ: Chọn menu **"Bán Bộ"** để giảm giá tự động.

## Bước 3: Xác Nhận Thanh Toán

1. Bấm nút **Xác Nhận Thanh Toán** — Modal xanh lá hiện ra.
2. Chọn phương thức thanh toán:
   - **Tiền mặt**
   - **Chuyển khoản** (hiện QR ngân hàng chi nhánh tương ứng, quét tự động)
   - **Thẻ quẹt**
3. Chọn loại đơn: **Mua tại quầy** hoặc **Giao hàng đi xa** (giao đi xa cần nhập SĐT người nhận).
4. Bấm `Thanh Toán Số Tiền X,XXX,XXX đ`.

## Bước 4: In Hóa Đơn

Sau khi thanh toán thành công, bấm **In Hóa Đơn**. Chọn khổ giấy:

| Khổ giấy | Dùng khi |
|----------|----------|
| **A5** | Máy in laser — giao sỉ |
| **80mm** | Máy in nhiệt tại quầy POS đồ uống |

Bill in kèm QR CODE ngân hàng, tiện đưa cho Shipper.

## Lỗi thường gặp POS

- **Barcode bị lỗi font / không bắt mã:** Đổi bộ gõ sang tiếng Anh (English) rồi quét lại.
- **POS không in được hóa đơn (vòng xoay):** F5 trình duyệt, reset giỏ hàng. Kiểm tra máy in giấy nhiệt 80mm có hết giấy không.
- **Không thấy sản phẩm trong danh sách:** Sản phẩm chưa được kích hoạt `is_active=true` trong DB. Chat Chatbot nhờ bộ phận kỹ thuật bật flag.
