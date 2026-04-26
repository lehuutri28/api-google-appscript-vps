---
id: SOP-LEAVE-REQUEST
title: Quy Trình Xin Nghỉ Phép (Leave Request)
category: hrm-workflow
tags: [hrm, sop, training-material, nghi-phep, leave-request, phan-quyen, duyet]
source: C7-WIKI-SOP-HRM-001
related: [SOP-006, HR-001, SOP-PAYMENT-REQUEST]
embedding_ready: true
confidentiality: internal
created: 2026-04-24
---

# Quy Trình Xin Nghỉ Phép (Leave Request)

Mô tả 4 bước nhân viên xin nghỉ phép qua hệ thống ERP. Áp dụng cho: nghỉ phép năm, nghỉ ốm, nghỉ việc riêng, nghỉ bù.

---

## Tổng Quan Nhanh

| Loại Nghỉ | Nộp Trước | Cấp Duyệt | Tự Động Trừ Phép |
|-----------|-----------|-----------|------------------|
| Phép năm | 3 ngày | Manager → HR Admin | ✅ |
| Nghỉ ốm | 24h (hoặc sau khi nghỉ) | HR Admin | ✅ |
| Nghỉ bù | 2 ngày | Manager | ✅ |
| Nghỉ không lương | 5 ngày | Manager → HR Admin | ✅ (trừ lương P1) |

---

## Sơ Đồ Flow

```
Nhân viên         Manager (Cấp 1)      HR Admin (Cấp 2)     Hệ thống
    |                    |                     |                   |
    |-- Tạo đơn nghỉ --> |                     |                   |
    |   (chọn loại,      |                     |                   |
    |    ngày, lý do)    |                     |                   |
    |                    |                     |                   |
    |                    |-- Xem xét & -->     |                   |
    |                    |   Duyệt/Từ chối     |                   |
    |                    |   (≤24h)            |                   |
    |                    |                     |                   |
    |                    |         [Duyệt] --> |-- Review HR -----> |
    |                    |                     |   (phép năm/       |
    |                    |                     |    không lương)    |
    |                    |                     |                   |
    |                    |                     |-- Xác nhận ------> |-- Cập nhật số phép
    |                    |                     |                   |   còn lại
    |                    |                     |                   |-- Ghi attendance
    |                    |                     |                   |-- Notify Nhân viên
    |<-- Notification ---|<-- Notification ----|<-- Notification --|
    |   (approved/       |   (cần duyệt)       |   (cần review)    |
    |    rejected)       |                     |                   |
```

---

## 4 Bước Chi Tiết

### Bước 1 — Nhân Viên Tạo Đơn Nghỉ

**Ai làm**: Nhân viên (mọi role)  
**Thời hạn**: Trước ngày nghỉ theo bảng Tổng Quan  
**Đường dẫn**: `/admin/hr/leave-requests` → nút **"+ Xin Nghỉ"**

**Điền form**:
- Loại nghỉ (phép năm / ốm / bù / không lương / việc riêng)
- Ngày bắt đầu — Ngày kết thúc (tự tính số ngày)
- Lý do (bắt buộc ≥10 ký tự)
- Đính kèm (tuỳ chọn: giấy khám bệnh với nghỉ ốm)

**Hệ thống kiểm tra**:
- Số ngày phép còn lại đủ không?
- Có trùng lịch với nhân viên khác không (cảnh báo nhưng không block)?
- Deadline nộp đúng không?

> ⚠️ Nếu số ngày phép năm = 0 → hệ thống gợi ý chuyển sang "Nghỉ không lương"

---

### Bước 2 — Manager Cấp 1 Duyệt

**Ai làm**: Branch Manager / Line Manager (role: BRANCH_ADMIN, MANAGER)  
**Thời hạn xử lý**: ≤ 24 giờ kể từ lúc nhận notification  
**Đường dẫn**: Notification bell → hoặc `/admin/hr/leave-requests?status=pending`

**Manager xem xét**:
- Lịch nhân sự của branch trong khoảng thời gian đó (bao nhiêu người đã nghỉ?)
- Tình trạng công việc hiện tại
- Số phép còn lại của nhân viên

**Quyết định**:
- ✅ **Duyệt** → Đơn chuyển lên HR Admin (nếu cần cấp 2) hoặc auto-approve
- ❌ **Từ chối** → Ghi lý do (bắt buộc) → Nhân viên nhận notification

> **Lưu ý**: Manager không được tự duyệt đơn nghỉ của chính mình → chuyển thẳng lên HR Admin.

---

### Bước 3 — HR Admin Xác Nhận (Cấp 2)

**Ai làm**: HR Admin (role: HR_ADMIN, SUPER_ADMIN)  
**Áp dụng cho**: Nghỉ phép năm từ 3 ngày trở lên, nghỉ không lương, nghỉ ốm dài ngày (>2 ngày)  
**Đường dẫn**: `/admin/hr/leave-requests?pending_hr=true`

**HR Admin kiểm tra**:
- Số phép năm tổng hợp toàn bộ năm (đã dùng / còn lại)
- Tính hợp lệ giấy tờ đính kèm (ốm có giấy khám?)
- Chính sách công ty (nghỉ phép tối đa liên tiếp?)

**Quyết định**:
- ✅ **Xác nhận** → Hệ thống auto-cập nhật
- ❌ **Từ chối** → Ghi lý do chi tiết

> ℹ️ Nghỉ phép ngắn ≤ 2 ngày (ốm, bù): Manager duyệt là đủ, HR không cần review thêm.

---

### Bước 4 — Hệ Thống Cập Nhật Tự Động

**Sau khi approved**:
1. **Trừ ngày phép** trong bảng `leave_balances` (phép năm còn lại giảm xuống)
2. **Ghi attendance**: Ngày nghỉ được đánh dấu đúng loại (không tính vắng mặt không phép)
3. **Notify Zalo/app**: Nhân viên nhận "Đơn nghỉ phép [ngày] đã được duyệt"
4. **Cập nhật lương tháng**: Nếu nghỉ không lương → trừ lương P1 theo ngày (tự động trong cron tính lương cuối tháng)

---

## Quy Tắc & Edge Case

| Tình Huống | Xử Lý |
|-----------|--------|
| Hết phép năm | Hệ thống đề xuất nghỉ không lương, cảnh báo trước |
| Nghỉ khẩn cấp (không kịp xin trước) | Xin sau khi nghỉ trong vòng 24h, Manager duyệt hồi tố |
| Hai nhân viên xin cùng ngày | Cảnh báo Manager nhưng không tự block — Manager quyết |
| Nghỉ trùng ngày lễ | Hệ thống không tính ngày lễ vào phép (công thức = ngày làm việc thực) |
| Manager từ chối nhưng nhân viên cần nghỉ khẩn | Nhân viên liên hệ HR Admin override quyết định |

---

## Số Ngày Phép Theo Chính Sách

- **Nhân viên thử việc**: 0 ngày phép (chưa đủ 2 tháng)
- **Nhân viên chính thức < 1 năm**: 12 ngày/năm (tính pro-rata từ ngày ký HĐ)
- **Nhân viên ≥ 1 năm**: 14 ngày/năm
- **Quản lý / Senior ≥ 3 năm**: 16 ngày/năm

> Phép không dùng hết: carry-over tối đa 5 ngày sang năm sau (HR Admin quyết định).

---

## Câu Hỏi Thường Gặp (FAQ cho Chatbot)

**"Tôi xin nghỉ phép thế nào?"** → Vào `/admin/hr/leave-requests` → "+ Xin Nghỉ" → điền form → gửi.

**"Số ngày phép còn lại?"** → Vào `/admin/hr/leave-requests` → tab "Tổng Quan Phép" → xem số dư.

**"Cấp duyệt nghỉ phép?"** → Manager trực tiếp (cấp 1), HR Admin (cấp 2 nếu ≥3 ngày).

**"Nghỉ ốm cần giấy tờ gì?"** → Giấy khám bệnh (nghỉ >1 ngày). Nghỉ 1 ngày có thể không cần.
