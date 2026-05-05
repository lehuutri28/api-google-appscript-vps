# BRIEF: Procurement + Vendor Management — Implementation Plan

> Date: 2026-05-04
> Author: Worker Sonnet 4.6
> ADR: ADR-0018
> Status: PENDING Opus CEO review + Letri ACK
> Assignee: C1 Commerce (backend) + C9 UX (frontend) + C10 Manufacturing (coordination)

---

## Tóm tắt

Module Procurement + Vendor Management cho Vua An Toàn (NMVAT). Giải quyết 3 pain point chính:
1. Không có RFQ → không lưu lịch sử báo giá NCC
2. Kế toán Nhi mất 2-3 ngày/tháng đối chiếu PO/GR/Invoice thủ công
3. Không đánh giá NCC theo kỳ

**Tổng effort**: 4-6 tuần
**Migration**: 0140-0150 (11 migration, verify số chưa bị claim — TASK_LOG cho thấy 0139 là số cuối cùng của ADR-0017)

---

## Scope

### Trong scope (Phase 1)

- Vendor Master CRUD (thay thế `inventory/suppliers` hiện có)
- Vendor Categories
- RFQ workflow: tạo → gửi NCC (email/thông báo) → nhập báo giá → so sánh → award → tạo PO
- PO workflow: draft → approve → send NCC → track delivery
- Goods Receipt (GR): nhập hàng + QC check
- 3-way matching engine: PO + GR + Invoice tự động
- Vendor Invoice management
- Vendor Contracts (basic)
- Vendor Scorecard tự động theo quý
- Spend Analysis endpoint (aggregate + window function)
- 15 REST endpoint `/admin/procurement/`
- FE: 6 trang admin (Vendors, RFQs, POs, GRs, Invoices, Spend Analysis)

### Ngoài scope (Phase 2 — sau Q3/2026)

- Vendor Portal: NCC tự login submit báo giá trực tiếp
- Mobile app cho warehouse staff scan barcode khi nhận hàng
- Email automation gửi RFQ tự động qua n8n
- EDI integration với NCC lớn
- Multi-currency (Phase 1 chỉ VNĐ)

---

## Timeline 6 tuần

### Tuần 1: Foundation + Data Gathering

**C1 Commerce (backend):**
- Đọc schema `purchase_orders` + `suppliers` hiện có, document differences
- Write migration 0140-0143: vendor_categories, vendors, rfqs, rfq_items, rfq_responses
- Seed vendor_categories: NL_TRA | DUONG_SUA | BAO_BI | MAY_MOC | DICH_VU

**Letri action (blocking):**
- Cung cấp danh sách NCC hiện có (Excel hoặc liệt kê qua Zalo): tên, MST, SĐT, email, payment terms
- Target: nhận trong 3 ngày đầu tuần 1 để C1 seed production data

**C10 Manufacturing (coordination):**
- Confirm FK pattern từ `mrp_plans` → `purchase_orders` (migration 0144 sẽ extend PO, C10 cần biết để không break FK)

### Tuần 2: Core Workflow

**C1 Commerce:**
- Migration 0144-0146: extend purchase_orders, goods_receipts, vendor_invoices
- ProcurementModule NestJS: VendorService, RfqService, PurchaseOrderService
- Endpoint: CRUD vendors, POST rfqs, POST rfqs/:id/send-to-vendors, POST rfqs/:id/responses, GET rfqs/:id/comparison

**Kế toán Nhi (workshop 1 buổi):**
- Verify logic 3-way matching tolerance: qty ±0%, price ±2%, total ±5%
- Confirm payment terms thông thường (NET30? NET60?) để set default
- Xác nhận quy trình: Invoice → match → approve → pay (đúng nghiệp vụ không?)

### Tuần 3: 3-Way Match Engine

**C1 Commerce:**
- Migration 0147-0149: vendor_contracts, vendor_scorecards, procurement_audit_logs
- 3-way matching service: ProcurementMatchingService
- Endpoint: POST /3way-match/:invoiceId, admin override với required override_reason
- Scorecard computation service: ProcurementScorecardService (batch job + on-demand)
- Spend Analysis SQL (PostgreSQL window function)

### Tuần 4: Frontend

**C9 UX:**
- `/admin/procurement/vendors`: list + filter tier/category + detail page
- `/admin/procurement/rfqs`: list + tạo mới + so sánh báo giá (bảng ngang N NCC × M items)
- `/admin/procurement/purchase-orders`: list + tạo + approve flow
- `/admin/procurement/goods-receipts`: tạo GR, nhập qty thực nhận per item
- `/admin/procurement/vendor-invoices`: nhập invoice + trigger 3-way match
- `/admin/procurement/spend-analysis`: chart + table + date picker

**Bảo mật FE:**
- Ẩn toàn bộ menu Procurement với role không có `procurement.*` permission
- RFQ comparison page ẩn giá NCC khác với role không phải PROCUREMENT_MANAGER+

### Tuần 5: Integration + Testing

**C8 QA:**

8 test case bắt buộc:

| # | Test Case | Expected |
|---|---|---|
| 1 | Tạo RFQ → gửi 3 NCC → NCC submit báo giá → so sánh → award NCC A → PO tự động tạo | PO.rfq_id = rfq.id, status = DRAFT, amount khớp báo giá |
| 2 | PO approve flow: PROCUREMENT_MANAGER tạo → ADMIN approve → status = APPROVED | Audit log ghi action=APPROVE, approved_by = ADMIN user |
| 3 | GR nhận hàng: received_qty < ordered_qty → QC pass → post to inventory | gr_items.quality_passed = TRUE, status = POSTED_TO_INVENTORY |
| 4 | 3-way match PASS: PO.price = Invoice.price ±1.5%, qty khớp → auto MATCHED | three_way_status = MATCHED, status = APPROVED_FOR_PAYMENT |
| 5 | 3-way match FAIL: Invoice.total > expected_total × 6% → DISPUTED | three_way_status = DISPUTED, dispute_reason có variance %, notify Finance |
| 6 | Admin override 3-way match: submit override_reason < 20 chars → reject; ≥ 20 chars → OVERRIDE_APPROVED + audit log | Audit log immutable có override_reason |
| 7 | Scorecard Q1/2026 vendor A: 10 PO, 8 giao đúng hẹn, QC pass 95% → compute grade | on_time=80, quality=95, total≈86, grade=B |
| 8 | Spend analysis: filter 2026-01 to 2026-03, groupBy=category → aggregate đúng | SUM match SUM(vendor_invoices.total_amount) trong range + status IN ('MATCHED','PAID') |

**Bảo mật test (C8 bắt buộc):**
- POS_STAFF token → GET /admin/procurement/vendors → 403 Forbidden
- CASHIER token → GET /admin/procurement/rfqs/:id/comparison → 403 Forbidden
- Verify không có vendor pricing trong POS product API response

### Tuần 6: Migration Production + Handover

- Staging deploy 48h smoke test
- Backup production database
- Apply migration 0140-0150 (migration 0150 index CONCURRENTLY riêng)
- Seed vendor_categories + import DS NCC từ Letri
- Training kế toán Nhi (30-45 phút, screen share)
- Handover document

---

## Migration Details

```
0140_create_vendor_categories_up.sql     — 1 bảng nhỏ
0140_create_vendor_categories_down.sql

0141_create_vendors_up.sql               — extend/replace suppliers
0141_create_vendors_down.sql

0142_create_rfqs_rfq_items_up.sql       — 2 bảng
0142_create_rfqs_rfq_items_down.sql

0143_create_rfq_responses_up.sql        — 1 bảng
0143_create_rfq_responses_down.sql

0144_extend_purchase_orders_up.sql      — ALTER TABLE (KHÔNG DROP cột cũ)
0144_extend_purchase_orders_down.sql

0145_create_goods_receipts_up.sql       — 2 bảng (gr + gr_items)
0145_create_goods_receipts_down.sql

0146_create_vendor_invoices_up.sql      — 1 bảng
0146_create_vendor_invoices_down.sql

0147_create_vendor_contracts_up.sql     — 1 bảng
0147_create_vendor_contracts_down.sql

0148_create_vendor_scorecards_up.sql    — 1 bảng
0148_create_vendor_scorecards_down.sql

0149_create_procurement_audit_logs_up.sql — 1 bảng (immutable, no deleted_at)
0149_create_procurement_audit_logs_down.sql

0150_procurement_indexes_up.sql         — TẤT CẢ CONCURRENTLY index (chạy ngoài transaction)
0150_procurement_indexes_down.sql       — DROP INDEX CONCURRENTLY
```

**QUAN TRỌNG**: migration 0144 extend `purchase_orders` — C1 phải đọc schema thực tế trước khi viết. Dùng `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` để idempotent. KHÔNG DROP cột cũ.

---

## Coordination cần thiết

### Với Letri

| Yêu cầu | Priority | Deadline |
|---|---|---|
| Danh sách NCC hiện có (tên, MST, SĐT, email, payment terms) | BLOCKING | Tuần 1 ngày 1-3 |
| Xác nhận tolerance 3-way match (±2% giá, ±5% total) có phù hợp không? | HIGH | Tuần 1 |
| Phê duyệt kế hoạch này trước khi C1 bắt đầu code | HIGH | Trước Tuần 1 |

### Với kế toán Nhi

| Yêu cầu | Priority | Deadline |
|---|---|---|
| Workshop 1 buổi verify logic 3-way match | BLOCKING | Tuần 2 |
| Xác nhận payment terms default (NET30?) | MEDIUM | Tuần 1 |
| Xác nhận quy trình hiện tại: ai approve Invoice? | HIGH | Tuần 2 |

### Với C10 Manufacturing

| Yêu cầu | Priority | Deadline |
|---|---|---|
| Confirm FK từ mrp_plans → purchase_orders (tránh break khi migration 0144) | HIGH | Tuần 1 |
| Confirm GR trigger có feed ngược lại inventory adjustment không? | MEDIUM | Tuần 2 |

### Với C8 QA

| Yêu cầu | Priority | Deadline |
|---|---|---|
| Review 8 test case + thêm edge case nếu cần | MEDIUM | Tuần 5 |
| Test bảo mật: POS không thấy vendor pricing | HIGH | Tuần 5 |

---

## RBAC Permissions cần thêm

```
procurement.vendors.view
procurement.vendors.create
procurement.vendors.update
procurement.vendors.delete

procurement.rfqs.view
procurement.rfqs.create
procurement.rfqs.send
procurement.rfqs.award

procurement.purchase_orders.view
procurement.purchase_orders.create
procurement.purchase_orders.approve

procurement.goods_receipts.view
procurement.goods_receipts.create

procurement.invoices.view
procurement.invoices.create
procurement.invoices.match

procurement.contracts.view
procurement.contracts.create

procurement.scorecards.view
procurement.spend_analysis.view
```

Role mapping:
- `PROCUREMENT_MANAGER`: tất cả `procurement.*`
- `NMVAT_MANAGER`: `procurement.*.view` + `purchase_orders.approve` + `spend_analysis.view`
- `FINANCE_STAFF` / kế toán Nhi: `invoices.*` + `scorecards.view` + `spend_analysis.view`
- `WAREHOUSE_STAFF`: `goods_receipts.create` + `goods_receipts.view`
- `ADMIN`: tất cả (bao gồm override 3-way match)
- `POS_STAFF`, `CASHIER`: KHÔNG có permission nào trong `procurement.*`

---

## Rủi ro

| Rủi ro | Khả năng | Impact | Mitigation |
|---|---|---|---|
| Migration 0140-0150 conflict với branch khác | Trung bình | Cao | Opus CEO reserve block số này ngay |
| Schema `purchase_orders` hiện có khác với giả định | Cao | Cao | C1 đọc schema thực tế tuần 1 trước khi code |
| Kế toán Nhi không OK tolerance ±2%/±5% | Thấp | Trung bình | Điều chỉnh config — tolerance để configurable per tenant |
| Letri không cung cấp DS NCC kịp | Thấp | Thấp | Dùng vendor test data, import production sau |
| C9 FE procurement UI phức tạp hơn estimate | Trung bình | Trung bình | Scope cut: Tuần 4 chỉ build Vendors + RFQ + PO, defer GR/Invoice UI sang Tuần 5 |

---

## Definition of Done

- [ ] 11 migration apply thành công trên staging + production
- [ ] 15 endpoint hoạt động + trả đúng data
- [ ] 3-way match engine PASS/FAIL đúng với tolerance đã thống nhất với Nhi
- [ ] Test case 8/8 PASS
- [ ] POS_STAFF token → 403 trên mọi endpoint procurement
- [ ] Kế toán Nhi confirm có thể dùng để đối chiếu Invoice tháng đầu tiên
- [ ] Audit log ghi đầy đủ mọi mutation + override
- [ ] Vendor scorecard Q1/2026 compute đúng cho ít nhất 3 NCC test

---

> BRIEF này do Worker Sonnet 4.6 lập. Opus CEO review + merge vào TASK_LOG khi approved.
