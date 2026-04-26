---
id: SOP-007
title: Trợ Lý Ảo Chatbot - Hướng Dẫn Sử Dụng
category: operations
tags: [chatbot, tro-ly-ao, RAG, bao-loi, FAQ, de-xuat, ticket]
source: USER-GUIDE-VN.md
related: [SOP-001, ERP-006]
embedding_ready: true
confidentiality: internal
---

# Trợ Lý Ảo Chatbot - Hướng Dẫn Sử Dụng

Chatbot RAG AI tích hợp vào ERP, có mặt ở góc phải dưới màn hình (icon con robot). Hỗ trợ ngôn ngữ tự nhiên tiếng Việt — gõ có dấu hay không dấu, GenZ hay chuẩn đều hiểu được.

## 4 Loại Tác Vụ Chatbot Xử Lý

| Loại | Ví dụ câu hỏi | Chatbot làm gì |
|------|--------------|----------------|
| **Hỏi cách dùng ERP** | "Bot ơi sao tải phiếu xuất kho?" | Đọc FAQ và hướng dẫn từng bước |
| **Hỏi số liệu tồn kho / báo cáo** | "Doanh số nhóm Nguyên Liệu hôm nay?" | Truy vấn DB và báo ngay |
| **Đề xuất tính năng** | "Thêm cho tính năng QR Momo nhé" | Gom ý kiến, đẩy n8n chuyển Dev |
| **Báo lỗi bất thường** | "Màn hình POS bị treo khi thanh toán!" | Mở Ticket, bắn về Bảng Nhận Việc IT |

## Dùng Quick-Action Buttons

Để đỡ gõ, dùng các nút nhanh trong khung chat:
- **Báo lỗi** → tự điền "Tôi muốn báo lỗi hệ thống."
- **Hỏi cách dùng** → tự điền "Tôi cần hướng dẫn cách sử dụng tính năng này."
- **Đề xuất** → tự điền "Tôi muốn đề xuất một tính năng mới."

## Tính Năng Nâng Cao

- **Suggestion Chips:** Sau khi bot trả lời, hiện các câu hỏi liên quan — click vào chip để hỏi tiếp.
- **Full-Text Search tiếng Việt:** Bot tìm FAQ thông minh kể cả khi gõ không dấu (VD: "chi toi cach nhap kho" vẫn hiểu đúng).
- **Lịch sử chat:** Đồng bộ với PostgreSQL — đổi trình duyệt không mất lịch sử.
- **Timeout tự động:** Nếu API chậm quá 10 giây, bot hiện thông báo "Kết nối chậm, thử lại?" và reset trạng thái.

## Khi Nào Nên Dùng Chatbot Thay Vì Gọi IT

| Tình huống | Nên dùng |
|-----------|---------|
| App xoay tròn báo 500 API Error | Chatbot — gõ "Báo lỗi lag chức năng X" |
| Không biết thao tác nào đó | Chatbot — hỏi trực tiếp |
| Mất mạng / sập ERP hoàn toàn | Hotline IT `090.XXX.YYYY` |

## Lưu ý

- Chatbot chỉ trả lời dựa trên data thực trong hệ thống — không bịa số liệu.
- Ticket báo lỗi tự động vào Bảng Nhận Việc IT, kỹ thuật viên sẽ Claim và xử lý.
- Nếu gặp lỗi bảo mật hoặc nhạy cảm, liên hệ IT trực tiếp, không gõ vào chatbot.
