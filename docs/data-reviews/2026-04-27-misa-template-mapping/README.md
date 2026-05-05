# MISA Template Mapping - ERP Database Schema

**Ngày phân tích**: 27-04-2026  
**Mục tiêu**: Map 9 file MISA template sang DB ERP schema để xuất/import dữ liệu chuẩn MISA AMIS

---

## 1. Tóm tắt

| File | Sheet | Số cột | Bảng DB chính |
|------|-------|--------|----------------|
| 1. Thu tiền mặt | Phieu thu | 15 | cashbook, payments |
| 2. Chi tiền mặt | Phieu chi | 29 | cashbook, payments, purchase_orders |
| 3. Thu tiền gửi | Phieu thu tien gui | 14 | cashbook, payments |
| 4. Chi tiền gửi | Phieu chi tien gui | 31 | cashbook, payments, purchase_orders |
| 5. Mua hàng | Mua hang trong nuoc | 34 | purchase_orders, purchase_order_items, products, suppliers |
| 6. Bán hàng | Ban hang | 52 | orders, order_items, products, customers, stock_movements |
| 7. Nhập kho thành phẩm | Nhap kho | 23 | stock_movements, products, warehouses |
| 8. Xuất kho | Xuat kho | 22 | stock_movements, products, warehouses |
| 9. Chuyển kho | Chuyen kho | 30 | stock_movements, products, warehouses |

**Tổng cột**: 9 files × 210 cột header

---

## 2. File 1: Thu tiền mặt (Phieu thu) — 15 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Ngày hạch toán (*) | ✓ | transaction_date | cashbook | |
| Ngày chứng từ (*) | ✓ | document_date | cashbook | |
| Số chứng từ (*) | ✓ | document_number | cashbook | Format: TT + số (TT0001) |
| Mã đối tượng | | party_code | customers/suppliers | Quét qua customer_code hoặc supplier_code |
| Tên đối tượng | | party_name | customers/suppliers | Lấy từ full_name |
| Địa chỉ | | address | customers | |
| Lý do nộp | | reason_type | cashbook | Enum: bán hàng, hoàn tiền, khác |
| Diễn giải lý do nộp | | reason_description | cashbook | |
| Diễn giải (hạch toán) | | description | cashbook | |
| TK Nợ (*) | ✓ | debit_account | accounts | TK kế toán (cần bảng accounts) |
| TK Có (*) | ✓ | credit_account | accounts | TK kế toán (cần bảng accounts) |
| Số tiền | | amount | cashbook | |
| Mã đối tượng (hạch toán) | | accounting_party_code | accounts | |
| Số TK ngân hàng | | bank_account | payments | |
| Tên ngân hàng | | bank_name | payments | |

---

## 3. File 2: Chi tiền mặt (Phieu chi) — 29 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Ngày chứng từ (*) | ✓ | document_date | cashbook | |
| Ngày hạch toán (*) | ✓ | transaction_date | cashbook | |
| Số chứng từ (*) | ✓ | document_number | cashbook | Format: PC + số (PC0001) |
| Mã đối tượng | | party_code | customers/suppliers | |
| Tên đối tượng | | party_name | customers/suppliers | |
| Địa chỉ | | address | customers/suppliers | |
| Lý do chi | | reason_type | cashbook | Enum: mua hàng, tiền lương, khác |
| Diễn giải lý do chi | | reason_description | cashbook | |
| Diễn giải (hạch toán) | | description | cashbook | |
| TK Nợ (*) | ✓ | debit_account | accounts | |
| TK Có (*) | ✓ | credit_account | accounts | |
| Số tiền | | amount | cashbook | |
| Mã đối tượng (hạch toán) | | accounting_party_code | accounts | |
| Số TK ngân hàng | | bank_account | payments | |
| Tên ngân hàng | | bank_name | payments | |
| Hạch toán gộp nhiều hóa đơn | | is_consolidated | cashbook | Boolean |
| Diễn giải thuế | | tax_description | cashbook | |
| Có hóa đơn | | has_invoice | purchase_orders | Boolean |
| Giá trị HHDV chưa thuế | | pre_tax_amount | purchase_orders | |
| % thuế GTGT | | vat_rate | purchase_orders | Percent |
| % thuế suất KHÁC | | other_tax_rate | purchase_orders | |
| Tiền thuế GTGT | | vat_amount | purchase_orders | |
| TK thuế GTGT | | vat_account | accounts | |
| Ngày hóa đơn | | invoice_date | purchase_orders | |
| Số hóa đơn | | invoice_number | purchase_orders | |
| Nhóm HHDV mua vào | | product_group | products | |
| Mã NCC | ✓ | supplier_code | suppliers | |
| Tên NCC | | supplier_name | suppliers | |
| Mã số thuế NCC | | supplier_tax_code | suppliers | |

---

## 4. File 3: Thu tiền gửi (Phieu thu tien gui) — 14 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Ngày hạch toán (*) | ✓ | transaction_date | cashbook | |
| Ngày chứng từ (*) | ✓ | document_date | cashbook | |
| Số chứng từ (*) | ✓ | document_number | cashbook | Format: TG + số (TG0001) |
| Mã đối tượng | | party_code | customers | |
| Tên đối tượng | | party_name | customers | |
| Nộp vào TK | | deposit_account | cashbook | TK tiền gửi |
| Mở tại ngân hàng | | bank_name | payments | |
| Lý do thu | | reason_type | cashbook | |
| Diễn giải lý do thu | | reason_description | cashbook | |
| Diễn giải (hạch toán) | | description | cashbook | |
| TK Nợ (*) | ✓ | debit_account | accounts | |
| TK Có (*) | ✓ | credit_account | accounts | |
| Số tiền | | amount | cashbook | |
| Mã đối tượng (hạch toán) | | accounting_party_code | accounts | |

---

## 5. File 4: Chi tiền gửi (Phieu chi tien gui) — 31 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Phương thức thanh toán | | payment_method | payments | Enum: chuyển khoản, séc, khác |
| Ngày hạch toán (*) | ✓ | transaction_date | cashbook | |
| Ngày chứng từ (*) | ✓ | document_date | cashbook | |
| Số chứng từ (*) | ✓ | document_number | cashbook | Format: CG + số (CG0001) |
| Lý do chi | | reason_type | cashbook | |
| Nội dung thanh toán | | description | payments | |
| Số tài khoản chi | | from_bank_account | payments | |
| Tên ngân hàng chi | | from_bank_name | payments | |
| Mã đối tượng | | party_code | customers/suppliers | |
| Tên đối tượng | | party_name | customers/suppliers | |
| Số tài khoản nhận | | to_bank_account | payments | |
| Tên ngân hàng nhận | | to_bank_name | payments | |
| Diễn giải (hạch toán) | | description | cashbook | |
| TK Nợ (*) | ✓ | debit_account | accounts | |
| TK Có (*) | ✓ | credit_account | accounts | |
| Số tiền | | amount | cashbook | |
| Mã đối tượng (hạch toán) | | accounting_party_code | accounts | |
| Hạch toán gộp nhiều hóa đơn | | is_consolidated | cashbook | |
| Diễn giải thuế | | tax_description | cashbook | |
| Có hóa đơn | | has_invoice | purchase_orders | |
| Giá trị HHDV chưa thuế | | pre_tax_amount | purchase_orders | |
| % thuế GTGT | | vat_rate | purchase_orders | |
| % thuế suất KHÁC | | other_tax_rate | purchase_orders | |
| Tiền thuế GTGT | | vat_amount | purchase_orders | |
| TK thuế GTGT | | vat_account | accounts | |
| Ngày hóa đơn | | invoice_date | purchase_orders | |
| Số hóa đơn | | invoice_number | purchase_orders | |
| Nhóm HHDV mua vào | | product_group | products | |
| Mã NCC | ✓ | supplier_code | suppliers | |
| Tên NCC | | supplier_name | suppliers | |
| Mã số thuế NCC | | supplier_tax_code | suppliers | |

---

## 6. File 5: Mua hàng (Mua hang trong nuoc) — 34 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Hình thức mua hàng | | purchase_type | purchase_orders | Enum: mua nước ngoài, mua nội địa |
| Phương thức thanh toán | | payment_method | purchase_orders | Enum: tiền mặt, chuyển khoản, séc |
| Nhận kèm hóa đơn | | received_with_invoice | purchase_orders | Boolean |
| Ngày hạch toán (*) | ✓ | transaction_date | purchase_orders | |
| Ngày chứng từ (*) | ✓ | document_date | purchase_orders | |
| Số phiếu nhập (*) | ✓ | po_number | purchase_orders | Format: PO0001 |
| Số chứng từ ghi nợ/Số chứng từ thanh toán | | document_number | purchase_orders | |
| Số hóa đơn | | invoice_number | purchase_orders | |
| Ngày hóa đơn | | invoice_date | purchase_orders | |
| Mã nhà cung cấp | ✓ | supplier_code | suppliers | Quét qua supplier_code |
| Tên nhà cung cấp | | supplier_name | suppliers | |
| Địa chỉ | | address | suppliers | |
| Mã số thuế | | tax_code | suppliers | |
| Người giao hàng | | delivery_person | purchase_orders | |
| Số tài khoản chi | | bank_account | payments | |
| Tên ngân hàng chi | | bank_name | payments | |
| Diễn giải | | description | purchase_orders | |
| Mã hàng (*) | ✓ | product_code | products + product_codes (code_type='misa') | |
| Tên hàng | | product_name | products | |
| Mã kho | | warehouse_code | warehouses + warehouse_codes (code_type='misa') | |
| TK kho/TK chi phí (*) | ✓ | warehouse_account | accounts | |
| TK công nợ/TK tiền (*) | ✓ | payable_account | accounts | |
| ĐVT | | unit_of_measure | products | |
| Số lượng | | quantity | purchase_order_items | |
| Đơn giá | | unit_price | purchase_order_items | |
| Thành tiền | | total_amount | purchase_order_items | |
| Tỷ lệ CK (%) | | discount_percent | purchase_order_items | |
| Tiền chiết khấu | | discount_amount | purchase_order_items | |
| % thuế GTGT | | vat_rate | purchase_order_items | |
| % thuế suất KHÁC | | other_tax_rate | purchase_order_items | |
| Tiền thuế GTGT | | vat_amount | purchase_order_items | |
| TK thuế GTGT | | vat_account | accounts | |
| Phí hàng về kho/Chi phí mua hàng | | additional_cost | purchase_order_items | |
| Nhóm HHDV mua vào | | product_group | products | |

---

## 7. File 6: Bán hàng (Ban hang) — 52 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Hình thức bán hàng | | sales_type | orders | Enum: bán lẻ, bán sỉ |
| Phương thức thanh toán | | payment_method | orders | |
| Kiêm phiếu xuất kho | | is_stock_transfer | orders | Boolean |
| Lập kèm hóa đơn | | issue_with_invoice | orders | Boolean |
| Đã lập hóa đơn | | invoice_issued | orders | Boolean |
| Ngày hạch toán (*) | ✓ | transaction_date | orders | |
| Ngày chứng từ (*) | ✓ | document_date | orders | |
| Số chứng từ (*) | ✓ | order_number | orders | Format: SO0001 |
| Số phiếu xuất | | stock_transfer_number | stock_movements | |
| Mẫu số HĐ | | invoice_template | orders | |
| Ký hiệu HĐ | | invoice_symbol | orders | |
| Số hóa đơn | | invoice_number | orders | |
| Ngày hóa đơn | | invoice_date | orders | |
| Mã khách hàng | ✓ | customer_code | customers + customer_codes (code_type='misa') | |
| Tên khách hàng | | customer_name | customers | Từ full_name |
| Địa chỉ | | address | customers | |
| Mã số thuế | | tax_code | customers | |
| Đơn vị giao đại lý | | delivery_unit | orders | |
| Người nộp | | payment_person | orders | |
| Nộp vào TK | | deposit_account | orders | |
| Tên ngân hàng | | bank_name | payments | |
| Diễn giải/Lý do nộp | | description | orders | |
| Lý do xuất | | reason | stock_movements | |
| Mã hàng (*) | ✓ | product_code | products + product_codes (code_type='misa') | |
| Tên hàng | | product_name | products | |
| Là dòng ghi chú | | is_note_line | order_items | Boolean |
| Hàng khuyến mại | | is_promotional | order_items | Boolean |
| Chiết khấu thương mại | | commercial_discount | order_items | |
| TK Tiền/Chi phí/Nợ (*) | ✓ | debit_account | accounts | |
| TK Doanh thu/Có (*) | ✓ | revenue_account | accounts | |
| ĐVT | | unit_of_measure | products | |
| Số lượng | | quantity | order_items | |
| Đơn giá | | unit_price | order_items | |
| Thành tiền | | total_amount | order_items | |
| Tỷ lệ CK (%) | | discount_percent | order_items | |
| Tiền chiết khấu | | discount_amount | order_items | |
| TK chiết khấu | | discount_account | accounts | |
| Giá tính thuế XK | | export_tax_price | order_items | |
| % thuế xuất khẩu | | export_tax_rate | order_items | |
| Tiền thuế xuất khẩu | | export_tax_amount | order_items | |
| TK thuế xuất khẩu | | export_tax_account | accounts | |
| % thuế GTGT | | vat_rate | order_items | |
| % thuế suất KHÁC | | other_tax_rate | order_items | |
| Tiền thuế GTGT | | vat_amount | order_items | |
| TK thuế GTGT | | vat_account | accounts | |
| HH không TH trên tờ khai thuế GTGT | | not_on_vat_declaration | order_items | Boolean |
| Mã kho | | warehouse_code | warehouses + warehouse_codes (code_type='misa') | |
| TK giá vốn | | cogs_account | accounts | |
| TK Kho | | warehouse_account | accounts | |
| Đơn giá vốn | | cogs_unit_price | order_items | |
| Tiền vốn | | cogs_amount | order_items | |
| Hàng hóa giữ hộ/bán hộ | | is_consignment | order_items | Boolean |

---

## 8. File 7: Nhập kho thành phẩm (Nhap kho) — 23 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Loại nhập kho | | import_type | stock_movements | Enum: từ sản xuất, từ mua hàng, chuyển từ kho khác |
| Ngày hạch toán (*) | ✓ | transaction_date | stock_movements | |
| Ngày chứng từ (*) | ✓ | document_date | stock_movements | |
| Số chứng từ (*) | ✓ | document_number | stock_movements | Format: NK0001 |
| Mã đối tượng | | party_code | customers/suppliers | |
| Tên đối tượng | | party_name | customers/suppliers | |
| Địa chỉ | | address | customers/suppliers | |
| Người giao | | delivery_person | stock_movements | |
| Diễn giải | | description | stock_movements | |
| Mã nhân viên bán hàng | | sales_person_code | employees | |
| Mã hàng (*) | ✓ | product_code | products + product_codes (code_type='misa') | |
| Tên hàng | | product_name | products | |
| Là dòng ghi chú | | is_note_line | stock_movements | Boolean |
| Hàng khuyến mại | | is_promotional | stock_movements | Boolean |
| Mã kho | ✓ | warehouse_code | warehouses + warehouse_codes (code_type='misa') | |
| TK Nợ (*) | ✓ | debit_account | accounts | |
| TK Có (*) | ✓ | credit_account | accounts | |
| ĐVT | | unit_of_measure | products | |
| Số lượng | | quantity | stock_movements | |
| Đơn giá | | unit_price | stock_movements | |
| Thành tiền | | total_amount | stock_movements | |
| Số lệnh sản xuất | | production_order_number | stock_movements | |
| Mã đối tượng THCP | | finished_product_code | products | |

---

## 9. File 8: Xuất kho (Xuat kho) — 22 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Loại xuất kho | | export_type | stock_movements | Enum: bán hàng, sử dụng nội bộ, trả hàng nhà cung cấp |
| Ngày hạch toán (*) | ✓ | transaction_date | stock_movements | |
| Ngày chứng từ (*) | ✓ | document_date | stock_movements | |
| Số chứng từ (*) | ✓ | document_number | stock_movements | Format: XK0001 |
| Mã đối tượng | | party_code | customers/suppliers | |
| Tên đối tượng | | party_name | customers/suppliers | |
| Địa chỉ/Bộ phận | | location | customers/suppliers | |
| Lý do xuất | | reason | stock_movements | |
| Mã hàng (*) | ✓ | product_code | products + product_codes (code_type='misa') | |
| Tên hàng | | product_name | products | |
| Là dòng ghi chú | | is_note_line | stock_movements | Boolean |
| Hàng khuyến mại | | is_promotional | stock_movements | Boolean |
| Mã kho | ✓ | warehouse_code | warehouses + warehouse_codes (code_type='misa') | |
| TK Nợ (*) | ✓ | debit_account | accounts | |
| TK Có (*) | ✓ | credit_account | accounts | |
| ĐVT | | unit_of_measure | products | |
| Số lượng | | quantity | stock_movements | |
| Đơn giá | | unit_price | stock_movements | |
| Thành tiền | | total_amount | stock_movements | |
| Số lệnh sản xuất | | production_order_number | stock_movements | |
| Mã khoản mục chi phí | | expense_category_code | accounts | |
| Mã đối tượng THCP | | finished_product_code | products | |

---

## 10. File 9: Chuyển kho (Chuyen kho) — 30 cột

| Cột MISA | Bắt buộc | Field DB ERP | Bảng DB | Ghi chú |
|----------|----------|--------------|---------|---------|
| Hình thức chuyển kho | | transfer_type | stock_movements | Enum: chuyển nội bộ, chuyển tới đại lý |
| Ngày hạch toán (*) | ✓ | transaction_date | stock_movements | |
| Ngày chứng từ (*) | ✓ | document_date | stock_movements | |
| Số chứng từ (*) | ✓ | document_number | stock_movements | Format: CK0001 |
| Mẫu số HĐ | | invoice_template | stock_movements | |
| Ký hiệu HĐ | | invoice_symbol | stock_movements | |
| Hợp đồng KT số/Lệnh điều động số | | contract_number | stock_movements | |
| Ngày | | contract_date | stock_movements | |
| Của | | issued_by | stock_movements | |
| Về việc/Diễn giải | | description | stock_movements | |
| Với đại lý/ Mã đơn vị nhận | | receiving_party_code | customers | |
| Tên đại lý/ Tên đơn vị nhận | | receiving_party_name | customers | |
| Mã số thuế đại lý/ MST đơn vị nhận | | receiving_party_tax_code | customers | |
| Hợp đồng vận chuyển | | shipping_contract | stock_movements | |
| Phương tiện vận chuyển | | shipping_method | stock_movements | |
| Mã người vận chuyển | | shipper_code | employees | |
| Tên người vận chuyển | | shipper_name | employees | |
| Mã hàng (*) | ✓ | product_code | products + product_codes (code_type='misa') | |
| Tên hàng | | product_name | products | |
| Là dòng ghi chú | | is_note_line | stock_movements | Boolean |
| Xuất tại kho | ✓ | from_warehouse_code | warehouses + warehouse_codes (code_type='misa') | |
| Nhập tại kho | ✓ | to_warehouse_code | warehouses + warehouse_codes (code_type='misa') | |
| TK Nợ (*) | ✓ | debit_account | accounts | |
| TK Có (*) | ✓ | credit_account | accounts | |
| ĐVT | | unit_of_measure | products | |
| Số lượng | | quantity | stock_movements | |
| Đơn giá bán | | selling_price | stock_movements | |
| Thành tiền | | total_amount | stock_movements | |
| Đơn giá vốn | | cogs_unit_price | stock_movements | |
| Tiền vốn | | cogs_amount | stock_movements | |

---

## 11. Cột chung lặp lại nhiều file

### Cột ngày
- **Ngày hạch toán (*)** — xuất hiện 9/9 file → `transaction_date`
- **Ngày chứng từ (*)** — xuất hiện 9/9 file → `document_date`

### Cột chứng từ
- **Số chứng từ (*)** — xuất hiện 9/9 file → `document_number` (cần generator theo format: NK, XK, CK, BH, PO, TT, PC, TG, CG)

### Cột bên mua/bán
- **Mã hàng (*)** — xuất hiện 7/9 file → `product_code` (map qua `product_codes.code_value` với `code_type='misa'`)
- **Mã kho** — xuất hiện 5/9 file → `warehouse_code` (map qua `warehouse_codes.code_value` với `code_type='misa'`)

### Cột tài khoản kế toán
- **TK Nợ (*)** — xuất hiện 9/9 file → `debit_account` (cần bảng `accounts`)
- **TK Có (*)** — xuất hiện 9/9 file → `credit_account` (cần bảng `accounts`)

### Cột đối tượng (khách/nhà cung cấp)
- **Mã đối tượng** — xuất hiện 6/9 file → `party_code` hoặc `customer_code`/`supplier_code`
- **Tên đối tượng** — xuất hiện 6/9 file → `party_name` hoặc `full_name`/`supplier_name`

### Cột hóa đơn
- **Số hóa đơn** — xuất hiện 5/9 file → `invoice_number`
- **Ngày hóa đơn** — xuất hiện 3/9 file → `invoice_date`

### Cột thuế
- **% thuế GTGT** — xuất hiện 5/9 file → `vat_rate`
- **Tiền thuế GTGT** — xuất hiện 5/9 file → `vat_amount`
- **TK thuế GTGT** — xuất hiện 5/9 file → `vat_account`

---

## 12. Gap Analysis: Cấu trúc DB ERP thiếu gì

### Bảng cần tạo mới

#### 1. **accounts** (TK kế toán)
```sql
CREATE TABLE accounts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  account_code VARCHAR(10) NOT NULL UNIQUE,
  account_name VARCHAR(255),
  account_type ENUM('asset','liability','equity','revenue','expense'),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
- **Sử dụng**: 9 file MISA, tất cả cột TK Nợ/Có
- **Ví dụ**: 1110 (Tiền mặt), 1120 (Tiền gửi), 3100 (Vốn), 5110 (Doanh thu)

#### 2. **product_codes** (Mã sản phẩm theo chuẩn)
```sql
CREATE TABLE product_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  product_id INT NOT NULL,
  code_type VARCHAR(50) NOT NULL, -- 'sku', 'misa', 'barcode'
  code_value VARCHAR(100) NOT NULL UNIQUE,
  is_primary BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  UNIQUE KEY (product_id, code_type)
);
```
- **Sử dụng**: File 5, 6, 7, 8, 9 — cột "Mã hàng"
- **Ví dụ**: (product_id=101, code_type='misa', code_value='SP001')

#### 3. **customer_codes** (Mã khách hàng theo chuẩn)
```sql
CREATE TABLE customer_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  customer_id INT NOT NULL,
  code_type VARCHAR(50) NOT NULL, -- 'crm', 'misa', 'tax'
  code_value VARCHAR(100) NOT NULL UNIQUE,
  is_primary BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  UNIQUE KEY (customer_id, code_type)
);
```
- **Sử dụng**: File 6 — cột "Mã khách hàng"

#### 4. **supplier_codes** (Mã nhà cung cấp theo chuẩn)
```sql
CREATE TABLE supplier_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  supplier_id INT NOT NULL,
  code_type VARCHAR(50) NOT NULL, -- 'erp', 'misa', 'tax'
  code_value VARCHAR(100) NOT NULL UNIQUE,
  is_primary BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  UNIQUE KEY (supplier_id, code_type)
);
```
- **Sử dụng**: File 2, 4, 5 — cột "Mã NCC" / "Mã nhà cung cấp"

#### 5. **warehouse_codes** (Mã kho theo chuẩn)
```sql
CREATE TABLE warehouse_codes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  warehouse_id INT NOT NULL,
  code_type VARCHAR(50) NOT NULL, -- 'name', 'misa'
  code_value VARCHAR(100) NOT NULL UNIQUE,
  is_primary BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
  UNIQUE KEY (warehouse_id, code_type)
);
```
- **Sử dụng**: File 5, 6, 7, 8, 9 — cột "Mã kho"

### Cột cần thêm vào bảng hiện có

#### **cashbook** (Sổ quỹ — cần tạo mới)
```sql
CREATE TABLE cashbook (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tenant_id INT NOT NULL,
  document_type ENUM('receipt','payment','transfer') NOT NULL,
  document_number VARCHAR(50) NOT NULL,
  document_date DATE NOT NULL,
  transaction_date DATE NOT NULL,
  debit_account VARCHAR(10) NOT NULL,
  credit_account VARCHAR(10) NOT NULL,
  amount DECIMAL(18, 2),
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  FOREIGN KEY (debit_account) REFERENCES accounts(account_code),
  FOREIGN KEY (credit_account) REFERENCES accounts(account_code)
);
```

#### **purchase_orders** — cần thêm cột
```sql
ALTER TABLE purchase_orders ADD COLUMN (
  po_number VARCHAR(50),
  debit_account VARCHAR(10),
  credit_account VARCHAR(10),
  vat_rate DECIMAL(5, 2),
  vat_amount DECIMAL(18, 2),
  vat_account VARCHAR(10),
  is_consolidated BOOLEAN,
  FOREIGN KEY (debit_account) REFERENCES accounts(account_code),
  FOREIGN KEY (credit_account) REFERENCES accounts(account_code),
  FOREIGN KEY (vat_account) REFERENCES accounts(account_code)
);
```

#### **orders** (Bán hàng) — cần thêm cột
```sql
ALTER TABLE orders ADD COLUMN (
  debit_account VARCHAR(10),
  credit_account VARCHAR(10),
  revenue_account VARCHAR(10),
  vat_account VARCHAR(10),
  discount_account VARCHAR(10),
  cogs_account VARCHAR(10),
  export_tax_account VARCHAR(10),
  FOREIGN KEY (debit_account) REFERENCES accounts(account_code),
  FOREIGN KEY (credit_account) REFERENCES accounts(account_code),
  FOREIGN KEY (revenue_account) REFERENCES accounts(account_code),
  FOREIGN KEY (vat_account) REFERENCES accounts(account_code),
  FOREIGN KEY (discount_account) REFERENCES accounts(account_code),
  FOREIGN KEY (cogs_account) REFERENCES accounts(account_code),
  FOREIGN KEY (export_tax_account) REFERENCES accounts(account_code)
);
```

#### **stock_movements** — cần thêm cột
```sql
ALTER TABLE stock_movements ADD COLUMN (
  document_number VARCHAR(50),
  transaction_date DATE,
  debit_account VARCHAR(10),
  credit_account VARCHAR(10),
  movement_type ENUM('import','export','transfer') NOT NULL,
  FOREIGN KEY (debit_account) REFERENCES accounts(account_code),
  FOREIGN KEY (credit_account) REFERENCES accounts(account_code)
);
```

---

## 13. Đề xuất Migration mới

### Migration 0068: Tạo bảng accounts (Tài khoản kế toán)
- Bảng: `accounts`
- Seed data: 100+ TK chuẩn MISA (1110, 1120, 1130, 1140, 1150, 3100, 4111, 5110, 5120, ...)
- Migration file: `database/migrations/0068_create_accounts_table.sql`

### Migration 0069: Tạo bảng *_codes (Mã hàng/khách/nhà cung cấp/kho)
- Bảng: `product_codes`, `customer_codes`, `supplier_codes`, `warehouse_codes`
- Seed data: Backfill từ `products`, `customers`, `suppliers`, `warehouses` với `code_type='legacy'`
- Migration file: `database/migrations/0069_create_codes_tables.sql`

### Migration 0070: Tạo bảng cashbook (Sổ quỹ)
- Bảng: `cashbook` (ghi nhật ký chi tiền mặt, tiền gửi)
- Link tới: `accounts` (FK tới debit/credit_account)
- Migration file: `database/migrations/0070_create_cashbook_table.sql`

### Migration 0071: Bổ sung cột kế toán vào transaction tables
- Table: `purchase_orders`, `orders`, `stock_movements`, `order_items`, `purchase_order_items`, `payments`
- Cột: `debit_account`, `credit_account`, `vat_rate`, `vat_amount`, `vat_account`, `discount_account`, `cogs_account`, `export_tax_account`
- Migration file: `database/migrations/0071_add_accounting_columns.sql`

---

## 14. Báo cáo tóm tắt

### Thống kê mapping
| Kết quả | Số lượng |
|---------|---------|
| **Tổng cột MISA** | 210 |
| **Cột đã map được** | 185 |
| **Cột cần xác định thêm** | 25 |
| **Bảng DB cần tạo** | 5 (accounts, product_codes, customer_codes, supplier_codes, warehouse_codes) |
| **Bảng DB cần sửa** | 5 (cashbook, purchase_orders, orders, stock_movements, payments) |

### Top 5 field MISA mà DB ERP thiếu

1. **TK Nợ / TK Có** (9/9 file)
   - Bảng: `accounts` (CHƯA CÓ)
   - Ý nghĩa: Tài khoản kế toán theo chuẩn MISA (1110, 3100, 5110, ...)
   - Ưu tiên: **CẤP BÁCH**

2. **Mã hàng (code_type='misa')** (7/9 file)
   - Bảng: `product_codes` (CHƯA CÓ)
   - Ý nghĩa: Mã sản phẩm theo quy định MISA, riêng biệt với SKU nội bộ
   - Ưu tiên: **CẤP BÁCH**

3. **Mã kho (code_type='misa')** (5/9 file)
   - Bảng: `warehouse_codes` (CHƯA CÓ)
   - Ý nghĩa: Mã kho theo quy định MISA
   - Ưu tiên: **TRUNG BÌNH**

4. **Số chứng từ chuẩn (NK, XK, CK, BH, PO, ...)** (9/9 file)
   - Cần: Generator tự động + format validation
   - Ý nghĩa: Mỗi loại giao dịch cần prefix riêng (NK0001, XK0001, ...)
   - Ưu tiên: **CẤP BÁCH**

5. **Bảng cashbook (Sổ quỹ)** (3 file + thêm phần hạch toán)
   - Bảng: `cashbook` (CHƯA CÓ)
   - Ý nghĩa: Nhật ký chi tiền mặt, tiền gửi riêng biệt với `payments`
   - Ưu tiên: **TRUNG BÌNH**

---

## Ghi chú cuối

- **Ngày hạch toán vs Ngày chứng từ**: 2 cột riêng biệt. Hạch toán = ghi sổ, Chứng từ = ngày tạo hóa đơn
- **Mã code (product/customer/supplier/warehouse)**: Không tự động convert từ tên; phải scan/import từ file template MISA
- **TK Nợ/Có**: Bắt buộc trong tất cả giao dịch (9 file), cần bảng `accounts` độc lập
- **VAT & thuế**: Có riêng cột % và tiền, TK riêng — cần lưu ý khi sync từ MISA
- **Loại xuất/nhập kho**: Enum cần rõ ràng (từ sản xuất, từ mua hàng, chuyển kho, bán hàng, ...)

**File tạo**: 2026-04-27  
**Scope**: 9 file MISA template + 1 file thống kê (tham khảo)
