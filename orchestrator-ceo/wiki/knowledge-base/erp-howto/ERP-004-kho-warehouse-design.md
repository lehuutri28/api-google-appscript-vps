---
id: ERP-004
title: Kho Enterprise - Schema & Quy Trình Tồn Kho
category: erp-howto
tags: [kho, warehouse, inventory, ton-kho, stock-transfer, kiem-ke, lot-tracking, NCC]
source: KIEM-KE-ERP-TOAN-BO.md
related: [SOP-003, SOP-010, ERP-001]
embedding_ready: true
confidentiality: internal
---

# Kho Enterprise - Schema & Quy Trình Tồn Kho

Module kho Enterprise tiêu chuẩn MISA với 7 bảng inventory và hỗ trợ lot tracking, multi-warehouse.

## Schema Database Kho

### Bảng chính
```
inventory          — tồn kho theo (warehouseId, productId): quantity, minStock, maxStock, lotNumber, expiryDate
inventoryHistory   — log mọi thay đổi: type (in/out/adjust), quantity, reason, userId, referenceType/Id
stockMovements     — chuyển kho: type, fromWarehouse, toWarehouse, productId, quantity
inventoryAlerts    — cảnh báo low_stock/overstock theo ngưỡng
lotTracking        — theo lô hàng: lotNumber, quantity, manufactureDate, expiryDate
stockAudits        — phiếu kiểm kê
stockTransfers     — phiếu chuyển kho giữa chi nhánh
suppliers          — NCC: name, contactPerson, phone, taxCode, debtBalance
```

## Luồng Nhập Kho (từ NCC)

```
Tạo Purchase Order → Nhận hàng → Tạo phiếu nhập kho
    ↓
inventory.quantity += qty
inventoryHistory (type='in', referenceType='purchase_order')
    ↓
[Nếu có lot] lotTracking tạo batch mới
```

## Luồng Xuất Kho (bán POS / sản xuất)

```
Bán POS hoặc hoàn thành Lệnh SX
    ↓
inventory.quantity -= qty
inventoryHistory (type='out', referenceType='order' hoặc 'production_order')
```

## Luồng Chuyển Kho

```
Tạo stockTransfers (fromWarehouse, toWarehouse, productId, quantity)
    ↓
Approve → 
    fromWarehouse inventory -= qty
    toWarehouse inventory += qty
    inventoryHistory ghi 2 dòng (out + in)
```

## Cảnh Báo Tồn Kho Tự Động

- Thiết lập tại `/admin/inventory/rules`.
- Alert types: `low_stock` (dưới minStock), `overstock` (trên maxStock).
- Hệ thống tự gửi notification khi ngưỡng bị vi phạm.

## Kiểm Kê (`stockAudits`)

Xem SOP-010 để biết quy trình đầy đủ. Schema:
```
stockAudits (id, tenantId, warehouseId, status, createdBy, approvedBy, auditDate)
stockAuditItems (auditId, productId, systemQty, actualQty, variance, notes)
```

## Nhà Cung Cấp

```
suppliers (id, tenantId, name, contactPerson, phone, email, address, taxCode, debtBalance)
```

Quản lý NCC và công nợ tại `/admin/suppliers`.

## Còn Thiếu (10%)

- Lot tracking thực tế (hạn sử dụng từng lô)
- Hàng date (FEFO — first expired, first out)
- Đồng bộ realtime đa kênh (online + offline)
