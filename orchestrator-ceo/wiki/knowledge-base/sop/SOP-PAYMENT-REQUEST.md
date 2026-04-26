---
id: SOP-PAYMENT-REQUEST
title: Quy Trình Đề Nghị Thanh Toán (Payment Request)
category: hrm-workflow
tags: [hrm, sop, training-material, de-nghi-thanh-toan, payment-request, ke-toan, cashbook]
source: C7-WIKI-SOP-HRM-001
related: [SOP-006, SOP-003, SOP-LEAVE-REQUEST, ERP-002]
embedding_ready: true
confidentiality: internal
created: 2026-04-24
---

# Quy Trình Đề Nghị Thanh Toán (Payment Request)

Mô tả 5 bước nhân viên yêu cầu thanh toán chi phí công tác/vận hành qua hệ thống ERP. Sau khi duyệt: kế toán xuất UNC + hệ thống auto-posting vào sổ quỹ.

---

## Tổng Quan Nhanh

| Loại Chi | Hạn Mức Tự Duyệt | Cần Finance Approve | Thời Gian Xử Lý |
|---------|-------------------|---------------------|-----------------|
| Chi phí nhỏ (văn phòng phẩm, in ấn) | ≤ 500.000 VNĐ | Không | 1 ngày |
| Chi phí vận hành (nguyên liệu, sửa chữa nhỏ) | ≤ 5.000.000 VNĐ | Không | 1-2 ngày |
| Chi phí lớn (thiết bị, marketing, đào tạo) | > 5.000.000 VNĐ | ✅ Có | 2-3 ngày |
| Chi phí ngoài ngân sách | Mọi mức | ✅ Có + Giám Đốc | 3-5 ngày |

---

## Sơ Đồ Flow

```
Nhân viên        Manager (Cấp 1)    Kế Toán (KT)      Finance/CFO        Hệ Thống
    |                  |                 |                  |                  |
    |-- Tạo phiếu -->  |                 |                  |                  |
    |   ĐNTT           |                 |                  |                  |
    |   (mô tả, số     |                 |                  |                  |
    |    tiền, HĐ      |                 |                  |                  |
    |    đính kèm)     |                 |                  |                  |
    |                  |-- Duyệt chi --> |                  |                  |
    |                  |   (≤24h)        |                  |                  |
    |                  |                 |                  |                  |
    |                  |      [>5tr] --> |-- Chuyển lên --> |                  |
    |                  |                 |   Finance        |                  |
    |                  |                 |                  |-- Approve/Reject  |
    |                  |                 |                  |   (≤48h)         |
    |                  |                 |                  |                  |
    |                  |                 |<-- [Approved] ---|                  |
    |                  |                 |                  |                  |
    |                  |                 |-- Kiểm tra HĐ ->|                  |
    |                  |                 |   Xuất UNC ------>                  |
    |                  |                 |                  |-- Auto-posting -->|-- Ghi sổ quỹ
    |                  |                 |                  |                  |   (Nợ TK chi phí
    |                  |                 |                  |                  |    Có TK tiền)
    |<-- Notify -------|<-- Notify -------|                  |                  |
    |   (đã chi)       |                 |                  |                  |
```

---

## 5 Bước Chi Tiết

### Bước 1 — Nhân Viên Tạo Phiếu Đề Nghị Thanh Toán

**Ai làm**: Nhân viên (mọi role có quyền `payment_request.create`)  
**Đường dẫn**: `/admin/finance/payment-requests` → nút **"+ Đề Nghị Thanh Toán"**

**Điền form**:
- **Tiêu đề** — mô tả ngắn mục đích chi
- **Loại chi phí** — chọn từ danh mục (Văn phòng phẩm / Nguyên liệu / Marketing / Đào tạo / Khác)
- **Số tiền** (VNĐ) — nhập chính xác
- **Ngày cần thanh toán** — deadline mong muốn
- **Mô tả chi tiết** — nội dung cụ thể (≥20 ký tự)
- **Đính kèm chứng từ** — hoá đơn, ảnh biên lai, báo giá (JPG/PDF, tối đa 10 file, mỗi file ≤ 10MB)
- **Tài khoản nhận** (nếu chuyển khoản) — số TK + tên NH + chủ TK

> ⚠️ KHÔNG điền thông tin tài khoản ngân hàng cá nhân vào ô mô tả. Dùng trường riêng "Tài khoản nhận".

**Sau khi gửi**: Hệ thống tạo mã phiếu `PR-YYYYMM-XXXX` — lưu lại để tra cứu.

---

### Bước 2 — Manager Cấp 1 Duyệt Chi

**Ai làm**: Branch Manager / Line Manager (role: BRANCH_ADMIN, MANAGER)  
**Thời hạn**: ≤ 24 giờ  
**Đường dẫn**: `/admin/finance/payment-requests?status=pending_manager`

**Manager kiểm tra**:
- Mục đích chi hợp lệ với công việc thực tế?
- Số tiền có khớp với chứng từ đính kèm?
- Có trong ngân sách dự phòng tháng không?

**Quyết định**:
- ✅ **Duyệt** → Chuyển sang Kế Toán (nếu ≤5 triệu) hoặc Finance (nếu >5 triệu)
- ❌ **Từ chối** → Ghi lý do → Nhân viên chỉnh sửa và gửi lại
- ✏️ **Yêu cầu bổ sung** → Nhân viên upload thêm chứng từ

---

### Bước 3 — Finance / CFO Duyệt Lớn (nếu cần)

**Ai làm**: Finance Manager / CFO (role: FINANCE_ADMIN, SUPER_ADMIN)  
**Áp dụng khi**: Số tiền > 5.000.000 VNĐ hoặc ngoài ngân sách tháng  
**Đường dẫn**: `/admin/finance/payment-requests?status=pending_finance`

**Finance kiểm tra**:
- Ngân sách phòng ban còn đủ không?
- Có kế hoạch chi trước đó (PO, hợp đồng) không?
- Ảnh hưởng đến dòng tiền tháng?

**Quyết định**:
- ✅ **Approve** → Chuyển sang Kế Toán xử lý
- ❌ **Reject** + lý do (nhân viên & manager đều nhận notification)
- ⏸️ **Defer** → Đẩy sang tháng sau nếu hết ngân sách

---

### Bước 4 — Kế Toán Kiểm Tra & Xuất UNC

**Ai làm**: Nhân viên Kế Toán (role: ACCOUNTANT)  
**Thời hạn**: ≤ 1 ngày sau khi Finance approve  
**Đường dẫn**: `/admin/finance/payment-requests?status=approved`

**Kế Toán thực hiện**:
1. Kiểm tra lại hoá đơn/chứng từ gốc (tên, ngày, số tiền khớp?)
2. Xác nhận tài khoản nhận chính xác (số TK, tên chủ TK)
3. Click **"Xuất UNC"** → hệ thống sinh file PDF Uỷ Nhiệm Chi (mẫu ngân hàng)
4. Tải UNC về → ký số / ký tay → gửi ngân hàng (qua internet banking hoặc quầy)
5. Sau khi ngân hàng xác nhận chuyển thành công → Click **"Đánh Dấu Đã Chi"** trên ERP

> ⚠️ KHÔNG bấm "Đã Chi" trước khi tiền thực sự chuyển → tránh sổ quỹ sai lệch.

---

### Bước 5 — Hệ Thống Auto-Posting Sổ Quỹ

**Sau khi Kế Toán bấm "Đã Chi"**:

```
Bút toán tự động:
  Nợ TK Chi Phí (tương ứng loại chi)    xxx.xxx VNĐ
  Có TK Tiền Mặt / TK Ngân Hàng         xxx.xxx VNĐ
```

**Hệ thống thực hiện**:
1. **Ghi sổ quỹ cashbook**: entry mới với ngày, số tiền, mô tả, mã phiếu PR-YYYYMM-XXXX
2. **Cập nhật báo cáo**: bảng chi phí tháng + dòng tiền dashboard Finance
3. **Notify nhân viên**: "Phiếu [PR-2604-0123] đã được thanh toán [số tiền]"
4. **Lưu archive**: Phiếu ĐNTT + UNC PDF lưu 10 năm trong hệ thống

---

## Quy Tắc & Edge Case

| Tình Huống | Xử Lý |
|-----------|--------|
| Chứng từ không rõ ràng | KT yêu cầu nhân viên bổ sung bản gốc |
| Tài khoản nhận sai | KT pause → nhân viên chỉnh sửa → re-confirm |
| Thanh toán tiền mặt (không chuyển khoản) | KT xuất phiếu chi tiền mặt, không cần UNC |
| Phiếu cần gấp (khẩn cấp) | Nhân viên tag "URGENT" + liên hệ Manager trực tiếp |
| Phiếu bị từ chối nhiều lần | HR Admin hoặc Finance Manager can thiệp |
| Hoá đơn VAT thiếu thông tin | KT từ chối, nhân viên liên hệ nhà cung cấp lấy lại |

---

## Câu Hỏi Thường Gặp (FAQ cho Chatbot)

**"Quy trình đề nghị thanh toán?"** → 5 bước: Tạo phiếu → Manager duyệt → Finance duyệt (nếu >5tr) → KT kiểm tra/UNC → Auto-posting.

**"Trạng thái đề nghị TT của tôi?"** → `/admin/finance/payment-requests` → tab "Của Tôi" → xem cột Status.

**"Đính kèm file gì cho phiếu TT?"** → Hoá đơn/biên lai/ảnh chứng từ (JPG/PDF ≤10MB, tối đa 10 file).

**"Ai duyệt phiếu của tôi?"** → Manager trực tiếp (≤5 triệu) hoặc thêm Finance Manager (>5 triệu).

**"Khi nào tiền được chuyển?"** → Sau khi tất cả cấp duyệt xong, KT xử lý trong 1 ngày làm việc.
