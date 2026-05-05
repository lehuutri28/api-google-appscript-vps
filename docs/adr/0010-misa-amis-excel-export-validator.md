# ADR-0010: MISA AMIS Excel Export Validator + Mapping Spec

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0010-MISA-VALIDATOR-20260504)
> Status: **Proposed** — chờ Opus CEO ERP review + kế toán Nhi verify mapping + Letri ACK
> Reviewers: Opus CEO ERP, C4 Finance, C14 QA, Kế toán Nhi, Letri
> Migration reserve: **0116** (đã đăng ký, không dùng cho task khác)

---

## Bối cảnh

**Vua An Toàn ERP (NestJS + Drizzle + Postgres)** export data nghiệp vụ sang Excel, sau đó kế toán import thủ công vào **MISA AMIS** — phần mềm kế toán chính thức theo **TT 99/2025/TT-BTC** (hiệu lực 01/01/2026).

MISA AMIS được dùng để:
- Làm sổ kế toán pháp lý
- Khai thuế VAT (thuế GTGT)
- Khai thuế TNDN
- Khai thuế TNCN (lương)

**Rủi ro hiện tại:**
- Excel export thủ công — không có validator
- Sai tên cột / format → MISA từ chối import âm thầm hoặc import sai tài khoản
- Sai cột = sai sổ kế toán = **bị phạt 1.5-3x thuế thiếu theo Luật Quản lý Thuế**
- Không có audit trail về "ai export lúc mấy giờ, bao nhiêu row"
- Không phát hiện được drift giữa ERP data và MISA data

**Memory rules áp dụng:**
- `project_thu_phai_phan_loai_chiu_thue`: DT thuế CHỈ cộng thu có cờ `chiu_thue=TRUE`. Vốn góp/hoàn NCC/hoàn thuế/bồi thường BH KHÔNG tính. Lãi NH = TNCN 5% riêng.
- `reference_misa_pattern_company_data`: UI MISA dùng Đơn vị/Dữ liệu KT/Chi nhánh/Kho
- Skill `accounting-tt99`: hệ thống TK theo TT 99 — TK 111/112/131/331/333 etc.

**Tại sao phải decide ngay:**
- C4 Finance đã chuẩn bị migrations 0060-0067 cho MISA field expansion
- Cần spec cứng mapping trước khi migrations đó merge vào main
- Tránh tình huống C4 code export xong mới phát hiện column name sai với MISA

---

## Quyết định

### D1. Mapping table HARDCODE trong source code (không DB config)

Lý do: mapping kế toán là luật pháp, không phải business config. Cho phép sửa qua DB sẽ tạo attack surface — hacker SQL inject đổi TK 511 thành TK 111 = sổ sách sai hệ thống.

Path: `apps/api/src/modules/accounting/export/mappings/`
- `v1-tt99-2025.mapping.ts` — mapping hiện tại theo TT 99/2025
- `index.ts` — export `ACTIVE_MAPPING_VERSION = 'v1-tt99-2025'`

Khi luật update (TT 99 → TT xxx): tạo `v2-xxx.mapping.ts` mới, giữ v1 để audit cũ.

### D2. Strict mode mặc định — reject export nếu có lỗi

Lenient mode (warn + continue) chỉ cho phép với:
- Admin role
- Có lý do ghi rõ (required field `override_reason`)
- Mọi override đều vào audit log

### D3. Preview 10 row trước khi export full

Giúp kế toán spot-check trước khi kéo full batch. Không tốn bandwidth cho 10,000 row nếu có lỗi format ngay từ row 1.

### D4. Audit log mọi export — retention 10 năm (TT 99 Điều 41)

Bảng `accounting_export_logs` — append-only theo chuẩn TT 99. Không UPDATE/DELETE.

### D5. Diff-test endpoint cho reconciliation

Kế toán upload kết quả MISA (Excel/CSV export từ MISA) → endpoint so sánh với ERP data cùng kỳ → phát hiện chênh lệch. Đây là safety net định kỳ (hàng tháng).

---

## Mapping Tables chi tiết

> **QUAN TRỌNG**: Mapping này dựa trên TT 99/2025 + pattern MISA AMIS từ memory rule `reference_misa_pattern_company_data`. Kế toán Nhi **BẮT BUỘC verify** từng cột MISA trước khi go-live. Column name MISA có thể thay đổi giữa các version AMIS.

### Mapping Version Header

```
MAPPING_ID: v1-tt99-2025
EFFECTIVE_FROM: 2026-01-01
MISA_AMIS_VERSION: ≥ 2025.x
REGULATION: TT 99/2025/TT-BTC
REVIEWER: Kế toán Nhi — PENDING
APPROVED_BY: —
APPROVED_AT: —
```

---

### 1. Sales Orders (Đơn bán hàng có thuế)

**ERP source tables**: `orders`, `order_items`, `customers`
**MISA module**: Kế toán → Bán hàng → Hóa đơn bán hàng
**Bút toán**: Nợ TK 131 / Có TK 511x + TK 33311

| ERP field | ERP Type | MISA column | MISA type | Validator rule |
|-----------|----------|-------------|-----------|----------------|
| `orders.order_number` | varchar(50) | `Số chứng từ` | text | NOT NULL, unique per export batch, pattern `SO-YYYYMMDD-NNN` |
| `orders.order_date` | date | `Ngày hạch toán` | date DD/MM/YYYY | NOT NULL, ≤ today, ≥ 2026-01-01 |
| `orders.order_date` | date | `Ngày chứng từ` | date DD/MM/YYYY | Bằng ngày hạch toán |
| `customers.name` | varchar(255) | `Tên đối tượng` | text | NOT NULL, max 255 chars |
| `customers.tax_code` | varchar(20) | `Mã số thuế` | text | Format 10-13 số nếu có, nullable cho KH cá nhân |
| `customers.address` | text | `Địa chỉ` | text | Nullable |
| `orders.description` | text | `Diễn giải` | text | NOT NULL, max 500 chars |
| `orders.subtotal` | decimal(15,2) | `Số tiền trước thuế` | currency VND | > 0, no decimal (làm tròn), ≥ 1000 |
| `orders.tax_rate` | decimal(5,2) | `% Thuế suất GTGT` | percent | Values: 0, 5, 8, 10 ONLY — reject khác |
| `orders.tax_amount` | decimal(15,2) | `Tiền thuế GTGT` | currency VND | = subtotal × tax_rate / 100, tolerance ±1 VND |
| `orders.total_amount` | decimal(15,2) | `Tổng tiền thanh toán` | currency VND | = subtotal + tax_amount |
| `orders.chiu_thue` | boolean | — | — | GUARD: nếu `chiu_thue=FALSE` → KHÔNG export row này vào nhóm doanh thu chịu thuế |
| `orders.account_receivable` | varchar(10) | `TK Nợ` | account_code | Default `131`, valid TT 99 TK |
| `orders.account_revenue` | varchar(10) | `TK Có (doanh thu)` | account_code | `511` hoặc `5111`/`5112` |
| `orders.account_vat_out` | varchar(10) | `TK Có (thuế)` | account_code | `33311` |
| `orders.payment_method` | enum | `Hình thức thanh toán` | text | `Tiền mặt`/`Chuyển khoản`/`Thẻ` mapping |
| `customers.id` | text | `Mã đối tượng` | text | Map sang mã KH trong MISA (cần lookup table) |
| `order_items.product_name` | varchar(255) | `Tên hàng hóa/dịch vụ` | text | NOT NULL |
| `order_items.unit` | varchar(50) | `ĐVT` | text | NOT NULL |
| `order_items.quantity` | decimal(10,3) | `Số lượng` | number | > 0 |
| `order_items.unit_price` | decimal(15,2) | `Đơn giá` | currency VND | > 0 |
| `order_items.line_total` | decimal(15,2) | `Thành tiền` | currency VND | = quantity × unit_price, tolerance ±1 |

**Validator rules đặc biệt:**
- Nếu `chiu_thue=FALSE` nhưng `tax_rate > 0` → ERROR "Mâu thuẫn cờ chịu thuế"
- Nếu `tax_rate=0` nhưng `tax_amount != 0` → ERROR "Tiền thuế phải = 0 khi thuế suất 0%"
- Tổng `order_items.line_total` phải = `orders.subtotal` (tolerance ±1 VND)
- `orders.total_amount` = `orders.subtotal` + `orders.tax_amount`

---

### 2. Cashbook (Phiếu thu/chi)

**ERP source tables**: `cashbook_entries` (bảng từ migration C4)
**MISA module**: Kế toán → Tiền mặt/Ngân hàng → Phiếu thu / Phiếu chi
**Bút toán thu**: Nợ TK 111/112 / Có TK 131/333/515/711
**Bút toán chi**: Nợ TK 331/334/641/642 / Có TK 111/112

| ERP field | ERP Type | MISA column | MISA type | Validator rule |
|-----------|----------|-------------|-----------|----------------|
| `cashbook_entries.voucher_number` | varchar(50) | `Số chứng từ` | text | NOT NULL, unique, pattern `PT-YYYYMMDD-NNN` (thu) hoặc `PC-YYYYMMDD-NNN` (chi) |
| `cashbook_entries.entry_date` | date | `Ngày hạch toán` | date DD/MM/YYYY | NOT NULL |
| `cashbook_entries.entry_date` | date | `Ngày chứng từ` | date DD/MM/YYYY | Bằng ngày hạch toán |
| `cashbook_entries.entry_type` | enum | `Loại` | text | `Thu`/`Chi` mapping từ `receipt`/`payment` |
| `cashbook_entries.partner_name` | varchar(255) | `Tên đối tượng` | text | Nullable (vd thu lẻ không tên) |
| `cashbook_entries.description` | text | `Diễn giải` | text | NOT NULL, max 500 |
| `cashbook_entries.amount` | decimal(15,2) | `Số tiền` | currency VND | > 0 |
| `cashbook_entries.payment_method` | enum | `Hình thức` | text | `Tiền mặt`/`Chuyển khoản` |
| `cashbook_entries.account_debit` | varchar(10) | `TK Nợ` | account_code | Valid TT 99, NOT NULL |
| `cashbook_entries.account_credit` | varchar(10) | `TK Có` | account_code | Valid TT 99, NOT NULL |
| `cashbook_entries.chiu_thue` | boolean | — | — | GUARD: phân loại DT chịu thuế |
| `cashbook_entries.revenue_category` | enum | — | — | GUARD: `vốn_góp`/`hoàn_NCC`/`hoàn_thuế`/`bồi_thường_BH`/`lãi_NH` → KHÔNG vào DT chịu thuế |
| `cashbook_entries.branch_id` | text | `Chi nhánh` | text | Map sang tên CN MISA |

**Validator rules đặc biệt:**
- `revenue_category IN ('vốn_góp','hoàn_NCC','hoàn_thuế','bồi_thường_BH')` → `chiu_thue` PHẢI `FALSE` — nếu không ERROR
- `revenue_category = 'lãi_NH'` → cờ riêng `is_interest_income=TRUE`, thuế TNCN 5% riêng, KHÔNG vào TK 511
- TK Nợ + TK Có không được giống nhau
- Cân bằng kép: tổng debit entry = tổng credit entry trong batch

---

### 3. Purchase Invoices (Hoá đơn mua từ NCC)

**ERP source tables**: `purchase_orders`, `purchase_order_items`, `suppliers`
**MISA module**: Kế toán → Mua hàng → Hóa đơn mua hàng
**Bút toán**: Nợ TK 156/152/642 + TK 1331 / Có TK 331

| ERP field | ERP Type | MISA column | MISA type | Validator rule |
|-----------|----------|-------------|-----------|----------------|
| `purchase_orders.invoice_number` | varchar(50) | `Số hóa đơn` | text | NOT NULL, unique per supplier per period |
| `purchase_orders.invoice_date` | date | `Ngày hóa đơn` | date DD/MM/YYYY | NOT NULL |
| `purchase_orders.entry_date` | date | `Ngày hạch toán` | date DD/MM/YYYY | NOT NULL, ≥ invoice_date |
| `suppliers.name` | varchar(255) | `Tên nhà cung cấp` | text | NOT NULL |
| `suppliers.tax_code` | varchar(20) | `Mã số thuế NCC` | text | NOT NULL nếu có hóa đơn GTGT, format 10-13 số |
| `suppliers.address` | text | `Địa chỉ NCC` | text | Nullable |
| `purchase_orders.description` | text | `Diễn giải` | text | NOT NULL |
| `purchase_orders.subtotal` | decimal(15,2) | `Số tiền trước thuế` | currency VND | > 0 |
| `purchase_orders.vat_rate` | decimal(5,2) | `% Thuế suất GTGT đầu vào` | percent | Values: 0, 5, 8, 10 ONLY |
| `purchase_orders.vat_amount` | decimal(15,2) | `Tiền thuế GTGT đầu vào` | currency VND | = subtotal × vat_rate / 100, tolerance ±1 |
| `purchase_orders.total_amount` | decimal(15,2) | `Tổng tiền` | currency VND | = subtotal + vat_amount |
| `purchase_orders.account_payable` | varchar(10) | `TK Có` | account_code | Default `331` |
| `purchase_orders.account_purchase` | varchar(10) | `TK Nợ (hàng hóa)` | account_code | `156`/`152`/`153` theo loại hàng |
| `purchase_orders.account_vat_in` | varchar(10) | `TK Nợ (thuế)` | account_code | `1331` |
| `purchase_order_items.product_name` | varchar(255) | `Tên hàng hóa` | text | NOT NULL |
| `purchase_order_items.unit` | varchar(50) | `ĐVT` | text | NOT NULL |
| `purchase_order_items.quantity` | decimal(10,3) | `Số lượng` | number | > 0 |
| `purchase_order_items.unit_price` | decimal(15,2) | `Đơn giá` | currency VND | > 0 |
| `purchase_order_items.line_total` | decimal(15,2) | `Thành tiền` | currency VND | = quantity × unit_price, tolerance ±1 |

**Validator rules đặc biệt:**
- `vat_rate > 0` → `suppliers.tax_code` PHẢI có — để khai thuế đầu vào
- Nếu NCC là hộ kinh doanh (không có MST) → `vat_rate` PHẢI `0` hoặc `5`
- `invoice_date` không được > `entry_date` (không hạch toán trước ngày nhận hóa đơn)

---

### 4. Sales Invoices (Hoá đơn bán cho KH)

**ERP source tables**: `invoices`, `invoice_items`, `customers`
**MISA module**: Kế toán → Bán hàng → Hóa đơn xuất bán
**Bút toán**: Nợ TK 131 / Có TK 5111 + TK 33311

> Lưu ý: Sales Invoice khác Sales Order — Invoice là chứng từ pháp lý đã xuất cho KH (có số hóa đơn điện tử từ MISA meInvoice / Viettel Sinvoice). Sales Order chỉ là xác nhận đặt hàng.

| ERP field | ERP Type | MISA column | MISA type | Validator rule |
|-----------|----------|-------------|-----------|----------------|
| `invoices.invoice_number` | varchar(50) | `Số hóa đơn` | text | NOT NULL, dạng `<mẫu>/<ký hiệu>/<số>` theo quy định HĐĐT |
| `invoices.invoice_date` | date | `Ngày hóa đơn` | date DD/MM/YYYY | NOT NULL |
| `invoices.entry_date` | date | `Ngày hạch toán` | date DD/MM/YYYY | NOT NULL |
| `invoices.cqt_code` | varchar(100) | `Mã CQT` | text | NOT NULL — từ cơ quan thuế sau khi ký phát hành HĐĐT |
| `customers.name` | varchar(255) | `Tên khách hàng` | text | NOT NULL |
| `customers.tax_code` | varchar(20) | `MST người mua` | text | NOT NULL nếu KH là DN, nullable KH cá nhân |
| `customers.address` | text | `Địa chỉ người mua` | text | Nullable |
| `invoices.description` | text | `Nội dung` | text | NOT NULL |
| `invoices.subtotal` | decimal(15,2) | `Chưa có thuế GTGT` | currency VND | > 0 |
| `invoices.tax_rate` | decimal(5,2) | `Thuế suất GTGT` | percent | 0/5/8/10 ONLY |
| `invoices.tax_amount` | decimal(15,2) | `Thuế GTGT` | currency VND | = subtotal × tax_rate / 100, tolerance ±1 |
| `invoices.total_amount` | decimal(15,2) | `Tổng cộng tiền thanh toán` | currency VND | = subtotal + tax_amount |
| `invoices.account_receivable` | varchar(10) | `TK Nợ` | account_code | `131` |
| `invoices.account_revenue` | varchar(10) | `TK Có (doanh thu)` | account_code | `5111` |
| `invoices.account_vat_out` | varchar(10) | `TK Có (thuế GTGT)` | account_code | `33311` |
| `invoice_items.product_name` | varchar(255) | `Tên hàng hóa, dịch vụ` | text | NOT NULL |
| `invoice_items.unit` | varchar(50) | `ĐVT` | text | NOT NULL |
| `invoice_items.quantity` | decimal(10,3) | `Số lượng` | number | > 0 |
| `invoice_items.unit_price` | decimal(15,2) | `Đơn giá` | currency VND | > 0 |
| `invoice_items.line_total` | decimal(15,2) | `Thành tiền` | currency VND | = quantity × unit_price, tolerance ±1 |

**Validator rules đặc biệt:**
- `cqt_code` PHẢI có — nếu null → WARNING "Hóa đơn chưa có mã CQT — chưa hợp lệ pháp lý"
- `chiu_thue=FALSE` → KHÔNG export, hoặc export vào nhóm riêng "không chịu thuế"
- Duplicate `invoice_number` trong batch → ERROR

---

### 5. Payroll (Bảng lương — link ADR-0009 Lương 3P)

**ERP source tables**: `payroll_runs`, `payroll_lines`, `employees`
**MISA module**: Kế toán → Lương → Bảng lương
**Bút toán**: Nợ TK 641/642/622 / Có TK 334 + TK 3383/3384 + TK 335

| ERP field | ERP Type | MISA column | MISA type | Validator rule |
|-----------|----------|-------------|-----------|----------------|
| `payroll_runs.run_code` | varchar(50) | `Số chứng từ` | text | NOT NULL, pattern `BL-YYYYMM-NNN` |
| `payroll_runs.pay_period_start` | date | `Tháng lương` | text MM/YYYY | NOT NULL |
| `payroll_runs.entry_date` | date | `Ngày hạch toán` | date DD/MM/YYYY | NOT NULL |
| `employees.employee_code` | varchar(20) | `Mã nhân viên` | text | NOT NULL |
| `employees.full_name` | varchar(255) | `Họ tên nhân viên` | text | NOT NULL |
| `employees.department_name` | varchar(100) | `Phòng ban` | text | NOT NULL |
| `employees.job_title` | varchar(100) | `Chức vụ` | text | Nullable |
| `payroll_lines.gross_salary` | decimal(15,2) | `Lương cơ bản` | currency VND | ≥ mức lương tối thiểu vùng (2026: 4.96M VND/tháng — confirm) |
| `payroll_lines.allowances` | decimal(15,2) | `Các khoản phụ cấp` | currency VND | ≥ 0 |
| `payroll_lines.total_income` | decimal(15,2) | `Tổng thu nhập` | currency VND | = gross_salary + allowances |
| `payroll_lines.si_employee` | decimal(15,2) | `BHXH NLĐ (8%)` | currency VND | = total_income × 0.08, tolerance ±100 |
| `payroll_lines.hi_employee` | decimal(15,2) | `BHYT NLĐ (1.5%)` | currency VND | = total_income × 0.015, tolerance ±100 |
| `payroll_lines.ui_employee` | decimal(15,2) | `BHTN NLĐ (1%)` | currency VND | = total_income × 0.01, tolerance ±100 |
| `payroll_lines.pit_amount` | decimal(15,2) | `Thuế TNCN` | currency VND | ≥ 0, verify với bảng lũy tiến TNCN |
| `payroll_lines.net_salary` | decimal(15,2) | `Lương thực nhận` | currency VND | = total_income - si_employee - hi_employee - ui_employee - pit_amount, tolerance ±100 |
| `payroll_lines.si_employer` | decimal(15,2) | `BHXH NSDLĐ (17.5%)` | currency VND | = total_income × 0.175, tolerance ±100 |
| `payroll_lines.hi_employer` | decimal(15,2) | `BHYT NSDLĐ (3%)` | currency VND | = total_income × 0.03, tolerance ±100 |
| `payroll_lines.ui_employer` | decimal(15,2) | `BHTN NSDLĐ (1%)` | currency VND | = total_income × 0.01, tolerance ±100 |
| `payroll_lines.account_salary_expense` | varchar(10) | `TK Chi phí lương (Nợ)` | account_code | `641`/`642`/`622` theo bộ phận |
| `payroll_lines.account_payable_salary` | varchar(10) | `TK 334 (Có)` | account_code | `334` |
| `payroll_lines.account_si` | varchar(10) | `TK 3383 (Có)` | account_code | `3383` |
| `payroll_lines.account_hi` | varchar(10) | `TK 3384 (Có)` | account_code | `3384` |

**Validator rules đặc biệt:**
- `gross_salary < 4960000` → WARNING "Dưới mức lương tối thiểu vùng 2026 — verify với HR"
- TNCN: nếu `total_income - 11000000 (giảm trừ bản thân) - dependents×4400000 > 0` → `pit_amount > 0` — nếu pit=0 mà income lớn → WARNING
- Tổng `si_employee + hi_employee + ui_employee` phải = `total_income × 0.105`, tolerance ±500
- `si_employer + hi_employer + ui_employer` phải = `total_income × 0.205`, tolerance ±500
- NLĐ part-time (< 80h/tháng) → BHTN không bắt buộc — cần cờ riêng

---

### 6. Inventory Transfers (Nhập/Xuất kho)

**ERP source tables**: `stock_documents`, `stock_document_items`, `warehouses`
**MISA module**: Kế toán → Kho → Phiếu nhập kho / Phiếu xuất kho
**Bút toán nhập**: Nợ TK 156/152 / Có TK 331/111/154
**Bút toán xuất**: Nợ TK 632/641/154 / Có TK 156/152

| ERP field | ERP Type | MISA column | MISA type | Validator rule |
|-----------|----------|-------------|-----------|----------------|
| `stock_documents.doc_number` | varchar(50) | `Số chứng từ` | text | NOT NULL, pattern `NK-YYYYMMDD-NNN` (nhập) hoặc `XK-YYYYMMDD-NNN` (xuất) |
| `stock_documents.doc_date` | date | `Ngày chứng từ` | date DD/MM/YYYY | NOT NULL |
| `stock_documents.doc_date` | date | `Ngày hạch toán` | date DD/MM/YYYY | NOT NULL |
| `stock_documents.doc_type` | enum | `Loại chứng từ` | text | `Nhập kho`/`Xuất kho`/`Chuyển kho` |
| `warehouses.name` | varchar(100) | `Tên kho` | text | NOT NULL |
| `stock_documents.source_info` | text | `Diễn giải` | text | NOT NULL |
| `stock_document_items.product_name` | varchar(255) | `Tên vật tư hàng hóa` | text | NOT NULL |
| `stock_document_items.product_code` | varchar(50) | `Mã hàng` | text | NOT NULL, phải là barcode 893xxx (không phải TPxxx theo rule SKU) |
| `stock_document_items.unit` | varchar(50) | `ĐVT` | text | NOT NULL |
| `stock_document_items.quantity` | decimal(10,3) | `Số lượng` | number | > 0 |
| `stock_document_items.unit_cost` | decimal(15,2) | `Đơn giá` | currency VND | > 0 |
| `stock_document_items.total_cost` | decimal(15,2) | `Thành tiền` | currency VND | = quantity × unit_cost, tolerance ±1 |
| `stock_documents.account_inventory` | varchar(10) | `TK hàng tồn kho (Nợ/Có)` | account_code | `156`/`152`/`153` |
| `stock_documents.account_counterpart` | varchar(10) | `TK đối ứng` | account_code | `331`/`111`/`154`/`632` tùy loại |

**Validator rules đặc biệt:**
- Xuất kho: `quantity` không được vượt `available_stock` tại thời điểm xuất → check vs inventory snapshot
- `product_code` phải format `893xxx` (barcode nhà nước) — nếu `TPxxx` → WARNING "Internal code — chưa có barcode thật"
- Chuyển kho giữa 2 CN (vd HCM → HN) → cần 2 chứng từ: 1 xuất HCM + 1 nhập HN (KHÔNG export 1 row "chuyển kho" đơn)
- NL sản xuất (NMVAT warehouse): `is_raw_material=TRUE` — KHÔNG export sang module Bán hàng MISA (bảo mật công thức)

---

## Validator Service Spec

### Input

```typescript
interface ExportRequest {
  export_type: 'sales_orders' | 'cashbook' | 'purchase_invoices' | 'sales_invoices' | 'payroll' | 'inventory_transfers';
  date_from: string;   // ISO date
  date_to: string;     // ISO date
  branch_id?: string;  // Tất cả nếu null
  mapping_version: string;  // 'v1-tt99-2025' — PHẢI khớp với ACTIVE_MAPPING_VERSION
  mode: 'strict' | 'lenient';
  override_reason?: string;  // BẮT BUỘC nếu mode='lenient'
  requested_by: string;  // user_id
}
```

### Process: Validate field-by-field

```typescript
interface ValidationResult {
  passed: boolean;
  summary: {
    total_rows: number;
    passed_rows: number;
    failed_rows: number;
    warning_rows: number;
  };
  errors: ValidationError[];   // mode='strict' → block export
  warnings: ValidationWarning[]; // Non-blocking
  mapping_version: string;
  validated_at: string;  // ISO timestamp
  validator_checksum: string;  // SHA256 của mapping file để audit
}

interface ValidationError {
  row_index: number;
  erp_record_id: string;
  field_path: string;    // vd: 'orders.tax_rate'
  misa_column: string;   // vd: '% Thuế suất GTGT'
  actual_value: string;
  expected: string;      // mô tả rule bị vi phạm
  error_code: string;    // vd: 'VAT_RATE_INVALID', 'CHIU_THUE_MISMATCH'
  severity: 'ERROR' | 'WARNING';
}
```

### Error codes

| Code | Mô tả |
|------|-------|
| `VAT_RATE_INVALID` | tax_rate không phải 0/5/8/10 |
| `CHIU_THUE_MISMATCH` | chiu_thue=FALSE nhưng tax_rate > 0 |
| `AMOUNT_CALC_ERROR` | subtotal + tax ≠ total (> ±1 VND) |
| `DUPLICATE_DOC_NUMBER` | Số chứng từ trùng trong batch |
| `MISSING_TAX_CODE` | NCC/KH DN thiếu MST khi VAT > 0 |
| `INVALID_ACCOUNT_CODE` | Mã TK không hợp lệ theo TT 99 |
| `NON_TAXABLE_INCOME` | Thu nhập loại không chịu thuế bị đưa vào DT chịu thuế |
| `INTEREST_INCOME_WRONG_TK` | Lãi NH không vào TK 515 |
| `SALARY_BELOW_MINIMUM` | Lương < mức tối thiểu vùng |
| `SI_CALC_ERROR` | Sai tỷ lệ BHXH/BHYT/BHTN |
| `STOCK_OVERDRAFT` | Xuất kho vượt tồn kho |
| `RAW_MATERIAL_LEAK` | NL sản xuất trong lô export bán hàng |
| `BARCODE_NOT_VALID` | SKU format không phải 893xxx |
| `CQT_CODE_MISSING` | Hóa đơn chưa có mã CQT |
| `INVOICE_DATE_AFTER_ENTRY` | Ngày hóa đơn > ngày hạch toán |

### Output

- `passed=true, mode=strict` → file Excel được tạo, download URL trả về
- `passed=false, mode=strict` → HTTP 422, errors array, KHÔNG tạo file
- `passed=false, mode=lenient` → HTTP 200, warnings array + file Excel tạo kèm sheet "CẢNH BÁO" chứa danh sách row có lỗi
- Mọi call → append vào `accounting_export_logs`

---

## REST Endpoints

### Base path: `/admin/accounting/export`

#### POST `/validate`
Chạy validator only, không tạo file Excel.

**Request body**: `ExportRequest` (xem trên)
**Response**: `ValidationResult`
**Auth**: ADMIN hoặc ACCOUNTING role

---

#### POST `/preview`
Validate + export 10 row đầu để spot-check.

**Request body**: `ExportRequest` + `{ limit: 10 }` (hardcoded, không nhận param từ client)
**Response**:
```json
{
  "validation": ValidationResult,
  "preview_rows": Array<Record<string, any>>,  // 10 row, MISA column names
  "mapping_version": "v1-tt99-2025",
  "note": "Preview only — không phải file export chính thức"
}
```

---

#### POST `/sales-orders`
Export đơn bán hàng có chiu_thue=TRUE sang Excel.

**Request body**: `ExportRequest` với `export_type='sales_orders'`
**Response**:
```json
{
  "export_id": "uuid",
  "download_url": "/admin/accounting/export/download/<export_id>",
  "expires_at": "ISO timestamp + 24h",
  "rows_exported": 150,
  "validation_summary": { ... },
  "mapping_version": "v1-tt99-2025"
}
```

---

#### POST `/cashbook`
Export phiếu thu/chi.

**Request body**: `ExportRequest` với `export_type='cashbook'`
**Response**: cùng format sales-orders

---

#### POST `/purchase-invoices`
Export hóa đơn mua từ NCC.

**Request body**: `ExportRequest` với `export_type='purchase_invoices'`

---

#### POST `/sales-invoices`
Export hóa đơn bán cho KH (có mã CQT).

**Request body**: `ExportRequest` với `export_type='sales_invoices'`

---

#### POST `/payroll`
Export bảng lương.

**Request body**: `ExportRequest` với `export_type='payroll'` + `pay_period: 'YYYY-MM'`
**Auth**: ADMIN + HR_MANAGER (lương là PII nhạy cảm — NĐ 13/2023)
**Note**: File Excel phải mã hóa bằng password (kế toán tự set) — KHÔNG lưu password trong DB

---

#### POST `/inventory-transfers`
Export nhập/xuất kho.

**Request body**: `ExportRequest` với `export_type='inventory_transfers'` + `warehouse_id?: string`

---

#### GET `/history`
Audit log lịch sử export.

**Query params**: `?from=&to=&export_type=&exported_by=&page=&limit=`
**Response**:
```json
{
  "data": [{
    "export_id": "uuid",
    "export_type": "sales_orders",
    "exported_by": "user_id",
    "exported_at": "ISO timestamp",
    "date_from": "...",
    "date_to": "...",
    "rows_exported": 150,
    "validation_passed": true,
    "mode": "strict",
    "mapping_version": "v1-tt99-2025",
    "override_reason": null
  }],
  "pagination": { ... }
}
```
**Auth**: ADMIN hoặc ACCOUNTING role
**Retention**: 10 năm (TT 99 Điều 41)

---

#### POST `/diff-test`
So sánh ERP data với kết quả thực tế trong MISA (reconciliation).

**Flow**:
1. Kế toán export dữ liệu 1 tháng từ MISA AMIS → file Excel/CSV
2. Upload lên endpoint này kèm `{ period: 'YYYY-MM', export_type: '...', erp_export_id: 'uuid' }`
3. Hệ thống so sánh từng row: số tiền, số TK, số chứng từ
4. Trả về diff report

**Request body**: multipart/form-data với file + metadata
**Response**:
```json
{
  "diff_summary": {
    "matched": 145,
    "erp_only": 5,    // Có trong ERP, thiếu trong MISA
    "misa_only": 2,   // Có trong MISA, không thấy trong ERP (manual entry?)
    "amount_mismatch": 3
  },
  "diff_details": [{
    "erp_record_id": "...",
    "field": "subtotal",
    "erp_value": 1000000,
    "misa_value": 1001000,
    "diff": 1000
  }]
}
```

---

#### GET `/mapping-version`
Xem thông tin version mapping đang active.

**Response**:
```json
{
  "active_version": "v1-tt99-2025",
  "effective_from": "2026-01-01",
  "regulation": "TT 99/2025/TT-BTC",
  "checksum": "sha256-of-mapping-file",
  "reviewer": "Kế toán Nhi",
  "approved_by": null,
  "approved_at": null
}
```

---

#### GET `/download/:export_id`
Download file Excel đã export.

**Auth**: Chỉ user đã tạo export, hoặc ADMIN
**Expires**: 24h sau khi tạo (link S3/R2 pre-signed)

---

## Alternatives đã cân nhắc

### Alt A: Store mapping trong DB (bị loại)
Cho phép admin sửa mapping qua UI. Bị loại vì:
- Attack surface nguy hiểm: SQL inject có thể đổi TK kế toán
- Không có change history nếu ai đó sửa âm thầm
- Mapping kế toán = luật pháp, không phải config nghiệp vụ thông thường

### Alt B: Dùng API trực tiếp MISA AMIS (bị loại cho giai đoạn này)
MISA AMIS có API v2 nhưng:
- Cần hợp đồng riêng với MISA + key API tổ chức
- Chi phí: ~5-10M VND/năm tùy gói
- Thời gian tích hợp: 4-6 tuần thêm
- Rủi ro: API MISA thay đổi breaking changes
- **Đề xuất**: Phase 2 (Q3 2026) sau khi Excel flow đã stable

### Alt C: Google Sheets real-time sync (bị loại)
- Không phù hợp với audit trail nghiêm ngặt TT 99
- Khó kiểm soát quyền truy cập dữ liệu tài chính

---

## Hệ quả

### Hệ quả tích cực
- Kế toán yên tâm import MISA — không lo sai cột
- Audit trail đầy đủ: ai export, lúc nào, bao nhiêu row, version mapping nào
- Diff-test monthly → phát hiện drift sớm
- Mapping versioning → khi luật thay đổi, rollback/audit được

### Hệ quả tiêu cực / cần lưu ý
- Mapping column MISA PHẢI được kế toán Nhi verify thực tế trên MISA AMIS production — ADR này không thể tự verify
- Nếu MISA AMIS update UI và đổi tên cột → mapping code phải update theo (cần process để phát hiện)
- Payroll export có PII nhạy cảm (lương) → cần review NĐ 13/2023 cho endpoint này
- Diff-test phụ thuộc format export của MISA — MISA thay đổi format → parser phải update

---

## Tham khảo

- TT 99/2025/TT-BTC — Chế độ kế toán doanh nghiệp (hiệu lực 01/01/2026)
- Skill: `accounting-tt99/SKILL.md` — hệ thống TK, schema journalEntries
- Rule 15: `rules/15-compliance-vn.md` — retention, append-only, NĐ 13/2023 PII
- Memory: `project_thu_phai_phan_loai_chiu_thue` — cờ chiu_thue, phân loại DT
- Memory: `project_sku_rule_barcode_vs_internal` — SKU 893xxx vs TPxxx
- Memory: `feedback_security_nl_sx_no_leak_pos` — NL sản xuất không leak sang export bán hàng
- ADR-0009: Lương 3P (chưa có — migration C4 đang chuẩn bị)
- Migrations đang chờ merge: 0060-0067 (C4 Finance)
- Migration reserve số 0116 cho bảng `accounting_export_logs`

---

**END ADR-0010**
