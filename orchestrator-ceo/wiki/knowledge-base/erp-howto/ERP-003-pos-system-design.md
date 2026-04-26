---
id: ERP-003
title: POS System - Kiến Trúc 3 Mode & Database
category: erp-howto
tags: [pos, kien-truc, ban-hang, orders, drinks, barcode, thanh-toan, schema]
source: KIEM-KE-ERP-TOAN-BO.md
related: [SOP-002, ERP-001, ERP-004]
embedding_ready: true
confidentiality: internal
---

# POS System - Kiến Trúc 3 Mode & Database

POS hỗ trợ 3 mode bán hàng khác nhau trên cùng 1 giao diện.

## 3 Mode POS

| Mode | URL | Đặc điểm |
|------|-----|----------|
| **POS Nguyên liệu** | `/pos/materials` | Grid sản phẩm, giỏ hàng, thanh toán, trừ kho |
| **POS Đồ uống** | `/pos/drinks` | Menu hình ảnh, size S/M/L, topping, hàng đợi |
| **POS Khóa học** | `/pos/courses` | Đăng ký khóa, chọn lịch, thanh toán học phí |

## Schema Database Chính

### Bảng `orders`
```
id, tenantId, branchId, warehouseId, customerId, userId
orderNumber, orderType, status
subtotal, discount, tax, total, shippingFee
deposit, debtAmount, codAmount, paidAmount
paymentMethod, paymentStatus
receiverName/Phone/Address, carrier, trackingNumber
shippingStatus, salesChannel, salesRepId
invoiceDate, reconciliationStatus, tags, notes
```

### Bảng `orderItems`
```
id, orderId, productId, productName
quantity, unitPrice, discount, total, metadata
```

### Bảng `drinkProducts`, `drinkSizes`, `drinkToppings`
Schema riêng cho đồ uống với size S/M/L và topping.

## Luồng Dữ Liệu POS

```
Quét Barcode → Tìm products → Thêm vào giỏ
    ↓
Xác nhận thanh toán → Tạo orders + orderItems
    ↓
Auto trừ inventory (warehouseId của ca hiện tại)
    ↓
Ghi cashbook_entries (income)
    ↓
[Nếu có customer] Update customer.totalSpent
```

## Phương Thức Thanh Toán

- `cash` — Tiền mặt
- `transfer` — Chuyển khoản QR (hiện QR ngân hàng theo chi nhánh)
- `card` — Thẻ quẹt

## Loại Đơn Hàng (`orderType`)

- `retail` — Bán lẻ tại quầy
- `wholesale` — Bán sỉ
- `delivery` — Giao hàng (cần receiverName/Phone/Address)
- `course` — Đăng ký khóa học

## Còn Thiếu (10%)

- Offline mode (PWA) — mất mạng vẫn bán được
- Máy in hóa đơn nhiệt 80mm tích hợp native
- Máy quét mã vạch tích hợp native (hiện dùng USB scanner)
