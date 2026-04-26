---
id: SOP-005
title: CRM Khách Hàng - Quy Trình Telesale & Pipeline
category: operations
tags: [crm, telesale, khach-hang, pipeline, zalo, lifetime-value]
source: USER-GUIDE-VN.md
related: [SOP-001, ERP-001]
embedding_ready: true
confidentiality: internal
---

# CRM Khách Hàng - Quy Trình Telesale & Pipeline

Phân hệ CRM giúp quản lý vòng đời khách hàng từ Lead đến chốt deal. Dữ liệu khách hàng = tài sản quan trọng nhất.

## Xem Lịch Sử Mua Hàng Khách

1. Vào mục **Khách Hàng** ở Sidebar trái.
2. Search bằng Số Điện Thoại.
3. Bấm vào tên khách — xem được:
   - Lifetime Value (tổng tiền đã chi tiêu).
   - Lịch sử mua hàng sỉ (ngày tháng, kênh liên hệ).
   - Kênh Zalo nào đã nhắn.

## Kéo Pipeline CRM

Mục **Conversations** — Lead từ Ads hoặc n8n đổ về, hiển thị dạng Kanban card.

**Các cột Pipeline:**
1. **Quan tâm** — Lead mới vào.
2. **Báo Giá** — Đã tư vấn, đang xem xét.
3. **Chốt Deal** — Đã xác nhận mua.
4. **Lạc Mất** — Không liên lạc được / từ chối.

**Cách kéo:** Kéo thả card người dùng sang cột tiếp theo khi trạng thái thay đổi.

## Nhắn Tin Zalo OA Trực Tiếp

1. Mở chi tiết khách hàng.
2. Vào tab **SMS** hoặc **Zalo**.
3. Nhập nội dung và gửi — không cần mở app Zalo ngoài.

## Chạy Campaign Gửi Hàng Loạt

1. Vào **CRM → Phân khúc** — chọn hoặc tạo segment (VD: khách mua > 3 lần, chưa mua 30 ngày...).
2. Vào **Chiến dịch** — chọn kênh (SMS/Email/Zalo/Call).
3. Soạn nội dung → Click **Send**.

## Các trạng thái Pipeline đầy đủ (cho tư vấn khoá học)

Mới → Liên hệ → Hẹn tư vấn → Demo → Báo giá → Chốt → Đã đăng ký → Từ chối

## Lưu ý

- Mỗi tư vấn viên chỉ thấy khách hàng mình phụ trách (RBAC scope: OWN_STUDENTS).
- Dashboard KPI tư vấn hiển thị số liệu thời gian thực: khách mới, tỷ lệ chốt, so sánh kỳ trước.
- Không bao giờ xóa thông tin khách hàng — chỉ đổi trạng thái.
