# MISA Mapping — Ghi chú triển khai

## 1. Ưu tiên migration (Phase)

### Phase 1 — CẤP BÁCH (Tuần 1)
**Scope**: Tạo cơ sở hạ tầng accounting

- [ ] **Migration 0068**: Tạo `accounts` + seed 80 TK MISA standard
  - Bảng: `accounts(id, account_code, account_name, account_type, is_active)`
  - Seed: File `database/seeds/misa_accounts.sql` (100+ dòng)
  - Chặn: Không tạo migration tiếp khi accounts chưa có
  
- [ ] **Migration 0069**: Tạo 4 bảng `*_codes` (product, customer, supplier, warehouse)
  - Backfill: Quét tất cả `products`, `customers`, `suppliers`, `warehouses` hiện có
  - Map: `code_type='legacy'` → sau này user import `code_type='misa'` từ file Excel
  - Index: `UNIQUE(entity_id, code_type)` để tránh duplicate

- [ ] **Task: Generator document_number**
  - Tạo service: `DocumentNumberGenerator` (ProductService pattern)
  - Prefix: NK=Nhập kho, XK=Xuất kho, CK=Chuyển kho, BH=Bán hàng, PO=Mua hàng, TT=Thu tiền, PC=Chi tiền, TG=Thu tiền gửi, CG=Chi tiền gửi
  - Format: PREFIX + YYYYMM + 5-digit counter (VD: NK202604001)
  - Lưu ý: Counter reset mỗi tháng (hoặc auto?)

### Phase 2 — TRUNG BÌNH (Tuần 2-3)
**Scope**: Tạo bảng accounting transactions

- [ ] **Migration 0070**: Tạo `cashbook` (sổ quỹ)
  - Bảng: `cashbook(id, tenant_id, document_type, document_number, document_date, transaction_date, debit_account, credit_account, amount, description, ...)`
  - Tương tác: `payments` hiện tại chỉ có phương thức/số TK ngân hàng, `cashbook` là master record

- [ ] **Migration 0071**: Thêm cột accounting vào transaction tables
  - `purchase_orders`: +debit_account, +credit_account, +vat_* (3 cột)
  - `orders`: +debit_account, +revenue_account, +vat_*, +cogs_* (7 cột)
  - `stock_movements`: +document_number, +transaction_date, +debit_account, +credit_account (4 cột)
  - `payments`: +debit_account, +credit_account (2 cột)

### Phase 3 — NICE-TO-HAVE (Tuần 4+)
**Scope**: Enhanced reporting

- [ ] Task: Excel export mapping layer
  - Tạo JobQueue: `ExportToMisaJob` → batch generate file Excel template
  - Transform: ERP rows → MISA columns
  - Validate: Check bắt buộc, format, TK hợp lệ

- [ ] Task: Excel import parser
  - Tạo JobQueue: `ImportFromMisaJob` → parse file Excel → upsert ERP
  - Validation: Mã hàng/khách/kho tồn tại? TK hợp lệ? Số lượng > 0?

---

## 2. Data mapping rules

### A. Mã hàng (Product code)

**Quy tắc**: Một `product` có thể có nhiều `product_codes` với `code_type` khác nhau

```javascript
// Ví dụ
Product id=101 (Trà Ô Long Cân 500g)
├─ product_code.code_type='sku' → 'OL-500-001'
├─ product_code.code_type='barcode' → '8936074000001'
├─ product_code.code_type='misa' → 'SP001' (từ file template)
└─ product_code.code_type='legacy' → '1-1-1-001' (system cũ)
```

**Import rule**:
```sql
-- Khi user upload file Excel (MISA template):
SELECT p.id 
FROM products p
JOIN product_codes pc ON p.id = pc.product_id
WHERE pc.code_type = 'misa' AND pc.code_value = ?
-- Ví dụ: ? = 'SP001' → lấy được p.id = 101
```

### B. TK Nợ/Có (Accounting code)

**Quy tắc**: TK phải tồn tại trong bảng `accounts`, ko được hardcode

```javascript
// Ví dụ mapping
// File MISA: "TK Nợ: 1120" → Tiền gửi
SELECT * FROM accounts WHERE account_code = '1120' AND is_active = TRUE
// → {id: 5, account_code: '1120', account_name: 'Tiền gửi tại ngân hàng', account_type: 'asset'}
```

**Validation khi import Excel**:
```sql
-- Check TK hợp lệ
SELECT COUNT(*) FROM accounts 
WHERE account_code IN (?, ?)  -- ? = cột TK Nợ, ? = cột TK Có
AND is_active = TRUE
-- Nếu result < 2 → ERROR: TK không tồn tại hoặc đã inactive
```

### C. Số chứng từ (Document number)

**Quy tắc**: Auto-generate khi tạo record, ko import từ file

```javascript
// Khi user save record "Phiếu nhập kho" (stock_movement)
POST /api/stock-movements
{
  "movement_type": "import",
  "warehouse_id": 3,
  "items": [...]
}

// System auto-generate:
document_number = 'NK' + format(YYYYMM) + padLeft(seq, 5, '0')
// Ví dụ: NK202604001
```

**Tracking counter**:
- Lưu counter ở bảng `document_number_sequences`:
  ```sql
  CREATE TABLE document_number_sequences (
    id INT PRIMARY KEY,
    document_prefix VARCHAR(10),
    year_month VARCHAR(7),
    next_sequence INT,
    UNIQUE(document_prefix, year_month)
  );
  ```
- Update atomic: `UPDATE ... SET next_sequence = next_sequence + 1`

### D. Ngày hạch toán vs Ngày chứng từ

| Field | Ý nghĩa | Ví dụ |
|-------|---------|-------|
| `document_date` | Ngày tạo chứng từ, ngày HĐ | 2026-04-20 |
| `transaction_date` | Ngày ghi sổ, ngày hạch toán (có thể khác) | 2026-04-30 |

**Quy tắc**: `transaction_date` ≥ `document_date` (hạch toán sau tạo chứng từ)

---

## 3. Excel export checklist

### Khi export từ ERP → file MISA template

**Bước 1: Validate data**
- [ ] Tất cả `debit_account`, `credit_account` có trong bảng `accounts`?
- [ ] Tất cả `product_code` có `code_type='misa'`?
- [ ] Tất cả `warehouse_code` có `code_type='misa'`?
- [ ] `document_number` unique?
- [ ] `amount` > 0?

**Bước 2: Transform**
- Quét từng row trong table (purchase_orders, orders, stock_movements, ...)
- Ánh xạ sang MISA column (Mã hàng, TK Nợ, ...)
- Format: số tiền = decimal 2, ngày = DD/MM/YYYY, % = phần trăm

**Bước 3: Generate Excel**
- Copy template từ `orchestrator-ceo/wiki/info_company/FILE EXCEL MẦU/*.xls`
- Insert dữ liệu từ row 9 trở đi
- Save: `export_NK_202604_${timestamp}.xls`

---

## 4. Excel import checklist

### Khi import từ file MISA → ERP

**Bước 1: Parse Excel**
- Đọc sheet theo file type (NK, XK, CK, BH, PO, ...)
- Header ở row 8, data từ row 9
- Detect column bằng header name exact match (ko phụ thuộc position)

**Bước 2: Validation**
```javascript
errors = []
for row in rows:
  if !row.product_code or !product_codes[row.product_code]:
    errors.push(`Row ${i}: Mã hàng '${row.product_code}' không tồn tại`)
  if !row.debit_account or !accounts[row.debit_account]:
    errors.push(`Row ${i}: TK Nợ '${row.debit_account}' không tồn tại`)
  if row.quantity <= 0:
    errors.push(`Row ${i}: Số lượng phải > 0`)
  if parseDate(row.transaction_date) < parseDate(row.document_date):
    errors.push(`Row ${i}: Ngày hạch toán < ngày chứng từ`)

if errors.length > 0:
  return { status: 'validation_failed', errors, processed_rows: 0 }
```

**Bước 3: Upsert**
- Dùng `document_number` làm unique key (tìm record cũ → update, ko tìm → insert)
- Transaction: tất cả row của 1 file phải atomic (all-or-nothing)

**Bước 4: Post-import**
- [ ] Kiểm tra số record import
- [ ] Kiểm tra total amount match (sum gốc vs sum nhập)
- [ ] Log audit: ai import, file gì, bao nhiêu record, lúc nào

---

## 5. Kiểm tra database trước migration

```bash
# Trước migrate 0068, check:
mysql -u root -p erp_db -e "
  SHOW TABLES LIKE 'accounts';
  -- Expected: (no output = account chưa tồn tại, OK)
  
  -- Kiểm tra field bắt buộc ở transaction tables
  DESCRIBE purchase_orders;
  DESCRIBE orders;
  DESCRIBE stock_movements;
  -- Chưa có: debit_account, credit_account → OK
"
```

---

## 6. Test scenario

### Test 1: Import file mua hàng
- [ ] Đọc file `5 File mẫu mua hàng.xls` → 34 cột
- [ ] Parse 3 row sample data (row 9-11)
- [ ] Validate: Mã hàng tồn tại? TK Nợ/Có hợp lệ?
- [ ] Expected: 3 record insert vào `purchase_orders` + `purchase_order_items`

### Test 2: Export file bán hàng
- [ ] Query 10 record từ `orders` (có `customer_code`, `debit_account`, ...)
- [ ] Generate file Excel theo template `6 File mẫu bán hàng.xls`
- [ ] Validate: 52 cột, row data = 10 row
- [ ] Open manual: verify layout, data, formatting

### Test 3: Document number generator
- [ ] Tạo 5 `stock_movements` loại NK → auto-gen NK202604001, NK202604002, ...
- [ ] Tạo 3 `orders` loại BH → auto-gen BH202604001, BH202604002, ...
- [ ] Check: prefix khác nhau, counter riêng rẽ, unique

---

## 7. Known issues & workarounds

### Issue 1: Mã hàng / Mã kho chưa chuẩn MISA
- **Problem**: Nhiều sản phẩm/kho cũ chưa có `code_type='misa'`
- **Workaround**: 
  - Phase 1 backfill: tất cả entity get `code_type='legacy'` từ tên/SKU
  - User sau đó import/edit file Excel để add `code_type='misa'` từ template
  - Lưu ý: Nếu skip, export ra file sẽ show cột "Mã hàng" trống → MISA reject

### Issue 2: TK kế toán chưa có
- **Problem**: Migration 0068 tạo bảng `accounts` nhưng chưa seed dữ liệu
- **Workaround**:
  - Prepare file seed: `database/seeds/misa_accounts_standard.sql` (100 TK theo MISA)
  - Run ngay sau migration 0068
  - User có thể add TK custom sau

### Issue 3: Counter `document_number` reset cách nào?
- **Current decision**: Reset mỗi tháng (NK202604, NK202605, ...)
- **Alternative**: Reset mỗi năm (NK202601-NK202612)
- **Action**: Confirm với Letri trước code

---

## 8. File reference

| File | Mục đích | Trạng thái |
|------|---------|----------|
| `/Users/letri/Projects/erp-project/docs/data-reviews/2026-04-27-misa-template-mapping/README.md` | Mapping chính | ✅ Tạo xong |
| `database/migrations/0068_create_accounts_table.sql` | Tạo accounts | ⏳ TODO |
| `database/seeds/misa_accounts_standard.sql` | Seed TK MISA | ⏳ TODO |
| `database/migrations/0069_create_codes_tables.sql` | Tạo *_codes | ⏳ TODO |
| `database/migrations/0070_create_cashbook_table.sql` | Tạo cashbook | ⏳ TODO |
| `database/migrations/0071_add_accounting_columns.sql` | Thêm cột transaction | ⏳ TODO |
| `app/Services/DocumentNumberGenerator.php` | Generator số chứng từ | ⏳ TODO |
| `app/Services/MisaExportService.php` | Export ERP → Excel | ⏳ TODO |
| `app/Services/MisaImportService.php` | Import Excel → ERP | ⏳ TODO |

---

## 9. Tham chiếu

- **MISA AMIS docs**: Chuẩn TK kế toán VN (Circular 133/2016/TT-BTC)
- **Template files**: Lấy từ `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/info_company/FILE EXCEL MẦU/`
- **ERP schema**: Xem trong migration 0067 (cashbook baseline) + v3-tea-garden docs

---

**Ngày lập**: 27-04-2026  
**Trạng thái**: PLANNING  
**Người lập**: Worker Haiku (mapping analysis)
