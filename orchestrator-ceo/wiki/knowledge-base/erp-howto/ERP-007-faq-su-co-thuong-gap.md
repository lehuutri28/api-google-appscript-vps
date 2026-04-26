---
id: ERP-007
title: FAQ & Sự Cố Thường Gặp - Hướng Dẫn Tự Xử Lý
category: erp-howto
tags: [FAQ, su-co, troubleshooting, loi, barcode, kho, POS, mat-khau]
source: FAQ-QUICK-REF.md
related: [SOP-001, SOP-002, SOP-007]
embedding_ready: true
confidentiality: internal
---

# FAQ & Sự Cố Thường Gặp - Hướng Dẫn Tự Xử Lý

Thay vì luống cuống gọi IT, hãy thử các bước sau. Hầu hết sự cố có thể tự giải quyết trong 2 phút.

## Top 10 Thao Tác Thường Dùng

| # | Thao tác | Cách làm nhanh |
|---|---------|----------------|
| 1 | Vào ca | Login → Chọn Branch → Chọn Kho Quầy Bar |
| 2 | Ra ca kết toán | Chọn CSDL → HRM Chấm công |
| 3 | Thanh toán tiền mặt nhanh | Quét mã → Enter → Xác Nhận → Tiền Mặt |
| 4 | Bán hàng Combo/Bộ | Click "Bán Bộ" (giảm giá tự động) |
| 5 | Điều hàng chuyển kho | Kho Enterprise → Lập Phiếu Chuyển → Search tồn → Chuyển |
| 6 | Không thấy sản phẩm | Sản phẩm chưa `is_active=true` — chat Bot nhờ bật |
| 7 | Xem KPI lương P3 | HRM → Bảng Lương → Tab P3 KPI |
| 8 | Campaign Zalo gửi hàng loạt | CRM → Segment → Chiến dịch → Send |
| 9 | Đổi Dark Mode | Header → icon trăng khuyết |
| 10 | Quên mật khẩu | Forgot Password → mã xác nhận qua email nội bộ |

## Troubleshooting Chi Tiết

### Barcode bị lỗi chữ / không bắt mã
- **Nguyên nhân:** Bộ gõ đang để tiếng Việt.
- **Fix:** Đổi sang tiếng Anh (English) rồi quét lại.

### POS không in được hóa đơn (vòng xoay mãi)
- **Fix 1:** F5 trình duyệt.
- **Fix 2:** Reset giỏ hàng.
- **Fix 3:** Kiểm tra máy in nhiệt 80mm — mở hộc lắp cuộn giấy mới nếu hết.

### Màn hình báo "Không tìm thấy kho lưu trữ" (404 / Kho trống)
- **Nguyên nhân:** Chưa chọn CSDL.
- **Fix:** Bấm nút mũi tên chỉ xuống góc phải Header, chọn đúng Chi nhánh.

### App cứ xoay tròn báo 500 API Error
- **Fix ngay:** Chat Chatbot — gõ "Báo lỗi lag chức năng [tên]". Kỹ thuật nhận Ticket và reset server.

### Không thấy sản phẩm khi nhập kho từ NCC
- **Nguyên nhân:** Sản phẩm trong DB chưa được kích hoạt.
- **Fix:** Chat Bot nhờ kích hoạt flag `is_active = true`.

## Khi Nào Gọi Hotline IT

Hotline IT chỉ dùng khi: **mất mạng hoàn toàn** hoặc **ERP sập không vào được**.

Các trường hợp khác — dùng Chatbot trước, kỹ thuật viên tự nhận ticket và xử lý.

## Bài Học Bảo Mật

- **Không bao giờ** dùng chung tài khoản ERP với người khác.
- **Không bao giờ** chia sẻ mật khẩu qua chat/điện thoại.
- Bấm nhầm trên máy **không gây mất dữ liệu** — mọi thay đổi đều có log. Bình tĩnh gõ Chatbot cầu cứu!
