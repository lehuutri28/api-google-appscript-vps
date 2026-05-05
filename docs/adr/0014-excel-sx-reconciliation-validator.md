# ADR-0014: Excel SX Reconciliation Validator

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Letri ACK + kế toán Nhi verify mapping)
> Reviewers: Opus CEO ERP, C14 QA, Letri, kế toán Nhi

---

## Bối cảnh

**NMVAT là chi nhánh duy nhất sản xuất** trong hệ thống Wecha ERP. Kế toán SX (Letri + kế toán Nhi) đã quen Excel 15 năm và hiện vẫn chưa fully chuyển sang ERP.

**Workflow hiện tại (thủ công, rủi ro cao):**
1. SX ghi nhận vào ERP (nhập NL, ghi TP, ghi hao hụt)
2. Cuối kỳ: kế toán tự export data từ nhiều màn hình ERP ra → paste thủ công vào file Excel của mình
3. Chạy SUMIF/VLOOKUP trên file đó → đối chiếu
4. Phát hiện sai → fix tay trong Excel
5. Nhập lại vào MISA (không quay về ERP)

**Rủi ro đang tồn tại:**
- Sai cột Excel (paste lệch, thứ tự cột không nhất quán) → SUMIF/VLOOKUP trả sai → sai giá vốn → sai DT/lãi gộp → sai khai thuế
- Kế toán chỉnh tay Excel → ERP và Excel lệch nhau ("drift") — không ai biết version nào đúng
- Không có audit trail: ai chỉnh, chỉnh lúc nào, chỉnh gì
- Yield rate hao hụt không được monitor tự động → lãng phí NL không phát hiện kịp

**Tại sao phải decide bây giờ:**
- Khai thuế kỳ Q2/2026 sắp đến — cần bộ công cụ đủ tin để kế toán submit
- ERP đã có đủ entity SX (manufacturing_orders, production_inputs, production_outputs, waste_logs)
- `exceljs` là thư viện Node.js trưởng thành, đủ capability tạo formula, style, PivotTable-like

---

## Quyết định

### D1. Export Excel từ ERP — KHÔNG để kế toán paste tay nữa

ERP sinh ra file `.xlsx` đã có đúng cột, đúng thứ tự, đã có formula sẵn. Kế toán chỉ cần mở → xem → verify → duyệt. Không paste nữa.

### D2. Validator pre-export bắt lỗi trước khi xuất

Trước khi sinh file, hệ thống chạy 8 validator rule (liệt kê bên dưới). Nếu có lỗi hard-stop → báo ngay, không xuất file sai ra.

### D3. Mapping field HARDCODE trong code — KHÔNG DB config

Lý do: mapping Excel là contract kế toán–ERP. Thay đổi cần code review + commit → có audit trail. DB config dễ bị sửa tay bởi admin không hiểu hậu quả kế toán.

### D4. Diff tool phát hiện drift

Kế toán upload file Excel đã chỉnh tay → hệ thống so với export gốc → sinh báo cáo cell nào đã thay đổi + impact ước tính. Mọi drift phải có lý do ghi nhận.

### D5. Locale VN: dấu phẩy là phân cách thập phân

Tất cả số trong file xlsx dùng `vi-VN` locale (1.234,56 thay vì 1,234.56). Formula Excel dùng `;` làm separator argument (Excel tiếng Việt dùng dấu chấm phẩy).

---

## Hệ quả

**Tích cực:**
- Kế toán không còn paste tay → loại bỏ lỗi format lệch cột
- Formula pre-built → không cần kế toán tự viết VLOOKUP
- Drift tracking → luôn biết ERP vs Excel Letri lệch nhau bao nhiêu
- Yield report tự động → phát hiện hao hụt bất thường sớm

**Tiêu cực / trade-off:**
- Kế toán cần học workflow mới (export từ ERP thay vì copy-paste) — cần training 1 buổi
- File Excel phức tạp hơn (nhiều sheet, có formula) — cần test kỹ trên Excel tiếng Việt
- Nếu schema ERP thay đổi → phải update mapping (hardcode) — nhưng đây là tính năng, không phải bug

**Phụ thuộc:**
- Cần Letri share file Excel hiện tại để verify column mapping khớp
- Cần kế toán Nhi confirm 6 mapping table bên dưới trước khi implement
- Migration 0123 tạo bảng `export_history`

---

## Alternatives đã cân nhắc

| Option | Lý do bỏ |
|--------|----------|
| Google Sheets API (push trực tiếp lên GDrive) | Cần OAuth user, phức tạp hơn; kế toán quen Excel local hơn Sheets |
| Power BI / Tableau embed | Over-engineering, kế toán không biết dùng BI tool |
| Chờ fully ERP (bỏ Excel hoàn toàn) | Quá dài hạn; kỳ thuế Q2 không thể chờ |
| DB config cho mapping | Rủi ro sửa nhầm gây sai thuế — KHÔNG chấp nhận được |

---

## Mapping Table 6 Loại SX

### Sheet 1: Input NL (Nhập Nguyên Liệu)

| ERP field | DB type | Excel col | Header VN | Excel type | Formula liên quan | Validator rule |
|-----------|---------|-----------|-----------|------------|-------------------|----------------|
| `manufacturing_orders.batch_no` | varchar(50) | A | Lô SX | text | Key cho VLOOKUP | required; unique trong period; format `LO-YYYYMM-NNNN` |
| `manufacturing_orders.order_date` | date | B | Ngày SX | date (dd/mm/yyyy) | filter theo kỳ | required; trong kỳ báo cáo |
| `production_inputs.material_id` → `products.internal_code` | varchar(50) | C | Mã NL | text | VLOOKUP sang BOM | required; phải tồn tại trong catalog |
| `products.name` | varchar(255) | D | Tên NL | text | (display only) | non-empty |
| `production_inputs.quantity` | decimal(15,3) | E | SL Nhập (kg/lít) | number (3 dp) | =SUMIFS(E:E;A:A;A2) tổng theo lô | > 0; <= 9999 |
| `production_inputs.unit` | varchar(20) | F | ĐVT | text | (display only) | phải match unit trong catalog |
| `production_inputs.unit_cost` | decimal(15,2) | G | Đơn giá | currency VND | (display only) | > 0; KHÔNG xuất nếu user không có perm `cost.view` |
| `production_inputs.total_cost` | decimal(15,2) | H | Thành tiền | currency VND | =E2*G2 | =E*G ± 1đ (chênh lệch làm tròn) |
| `production_inputs.lot_number` | varchar(100) | I | Số lô NL | text | (traceability) | optional; nếu có phải >= 6 ký tự |
| `production_inputs.supplier_id` → `suppliers.name` | varchar(255) | J | Nhà cung cấp | text | (display only) | optional; KHÔNG bắt buộc |
| `production_inputs.created_by` → `users.full_name` | varchar(100) | K | Người ghi | text | audit | required |

**Formula tổng cuối trang:**
- `E{last+2}` = `=SUMIF(A2:A{last};A2;E2:E{last})` — tổng SL theo lô
- `H{last+2}` = `=SUM(H2:H{last})` — tổng thành tiền kỳ

---

### Sheet 2: Output TP (Sản Xuất Thành Phẩm)

| ERP field | DB type | Excel col | Header VN | Excel type | Formula liên quan | Validator rule |
|-----------|---------|-----------|-----------|------------|-------------------|----------------|
| `manufacturing_orders.batch_no` | varchar(50) | A | Lô SX | text | Key VLOOKUP sang Sheet1 | required; phải xuất hiện trong Sheet1.A |
| `manufacturing_orders.order_date` | date | B | Ngày SX | date (dd/mm/yyyy) | | required |
| `production_outputs.product_id` → `products.internal_code` | varchar(50) | C | Mã TP | text | VLOOKUP sang BOM | required |
| `products.name` | varchar(255) | D | Tên TP | text | | non-empty |
| `production_outputs.quantity` | decimal(15,3) | E | SL Xuất (thực tế) | number (3 dp) | | > 0 |
| `production_outputs.unit` | varchar(20) | F | ĐVT | text | | match catalog |
| `bom_headers.expected_yield` | decimal(5,2) | G | Yield BOM (%) | percent | từ BOM definition | 0 < G <= 100 |
| *(tính) output / (input NL tương ứng)* | — | H | Yield Thực (%) | percent | =E2/VLOOKUP(A2;Sheet1!A:E;5;0)*100 | cảnh báo nếu \|H-G\|>5% |
| *(tính)* | — | I | Chênh lệch Yield | percent | =H2-G2 | highlight đỏ nếu <-5%; vàng nếu >+5% |
| `production_outputs.batch_expiry` | date | J | HSD TP | date (dd/mm/yyyy) | | optional; nếu có phải > order_date |
| `production_outputs.warehouse_id` → `warehouses.name` | varchar(100) | K | Kho nhập TP | text | | required; phải là kho thuộc NMVAT |
| `production_outputs.created_by` → `users.full_name` | varchar(100) | L | Người ghi | text | audit | required |

**Formula tổng:**
- `E{last+2}` = `=SUM(E2:E{last})` — tổng SL TP
- `H{last+2}` = `=AVERAGE(H2:H{last})` — yield trung bình kỳ

---

### Sheet 3: Hao Hụt

| ERP field | DB type | Excel col | Header VN | Excel type | Formula liên quan | Validator rule |
|-----------|---------|-----------|-----------|------------|-------------------|----------------|
| `manufacturing_orders.batch_no` | varchar(50) | A | Lô SX | text | Key | required |
| `manufacturing_orders.order_date` | date | B | Ngày SX | date | | required |
| `waste_logs.material_id` → `products.internal_code` | varchar(50) | C | Mã NL/TP | text | | required |
| `products.name` | varchar(255) | D | Tên NL/TP | text | | non-empty |
| `waste_logs.waste_quantity` | decimal(15,3) | E | SL Hao hụt | number (3 dp) | | >= 0 |
| `production_inputs.quantity` (cùng lô) | decimal(15,3) | F | SL Đầu vào | number (3 dp) | VLOOKUP từ Sheet1 | > 0 |
| *(tính)* | — | G | Tỷ lệ HH (%) | percent | =E2/F2*100 | alert nếu > 30% (cấp độ WARNING), error nếu > 50% (hard-stop) |
| `waste_logs.waste_reason` | varchar(500) | H | Lý do hao hụt | text | | required nếu G > 10% |
| `waste_logs.waste_type` | enum | I | Loại hao hụt | text (tự nhiên/sự cố/thiết bị) | | required; phải là giá trị trong enum |
| `waste_logs.created_by` → `users.full_name` | varchar(100) | J | Người ghi | text | audit | required |

**Chart kèm theo Sheet 3:**
- Bar chart: Tỷ lệ hao hụt (%) theo lô — tự động từ cột A + G
- Ngưỡng: đường kẻ ngang 30% (warning) + 50% (critical) — vẽ bằng exceljs series thứ 2/3 giá trị hằng

---

### Sheet 4: Cost Analysis (Phân Tích Chi Phí SX)

> Lưu ý: cột đơn giá/thành tiền NL chỉ render nếu user có permission `cost.view`. Nếu không có quyền → cột xuất ra nhưng giá trị thay bằng `***`.

| ERP field | DB type | Excel col | Header VN | Excel type | Formula liên quan | Validator rule |
|-----------|---------|-----------|-----------|------------|-------------------|----------------|
| `manufacturing_orders.batch_no` | varchar(50) | A | Lô SX | text | | required |
| `manufacturing_orders.order_date` | date | B | Ngày SX | date | | required |
| `products.name` (TP) | varchar(255) | C | Tên TP | text | | non-empty |
| *(tính từ Sheet1 SUM thành tiền cùng lô)* | — | D | Chi phí NL | currency VND | =SUMIF(Sheet1!A:A;A2;Sheet1!H:H) | >= 0 |
| `labor_costs.amount` (nếu có) | decimal(15,2) | E | Chi phí nhân công | currency VND | manual hoặc từ HRM | >= 0; optional (0 nếu chưa track) |
| `machine_costs.amount` (nếu có) | decimal(15,2) | F | Chi phí máy móc | currency VND | manual hoặc từ asset module | >= 0; optional |
| `overhead_costs.amount` (nếu có) | decimal(15,2) | G | Overhead | currency VND | manual | >= 0; optional |
| *(tính)* | — | H | Tổng chi phí SX | currency VND | =D2+E2+F2+G2 | > 0 |
| `production_outputs.quantity` (cùng lô) | decimal(15,3) | I | SL TP (kg) | number | VLOOKUP Sheet2 | > 0 |
| *(tính)* | — | J | Giá thành/kg | currency VND | =H2/I2 | > 0; cảnh báo nếu > giá bán tối thiểu 20% |
| *(tính)* | — | K | % NL / Tổng CP | percent | =D2/H2*100 | 0-100%; alert nếu > 80% (NL chiếm quá lớn) |

**Dòng tổng kỳ:**
- `D{last+2}` = `=SUM(D2:D{last})`
- `H{last+2}` = `=SUM(H2:H{last})`
- `J{last+2}` = `=H{last+2}/SUM(I2:I{last})` — giá thành bình quân gia quyền

---

### Sheet 5: BOM Compliance (So Sánh Thực Tế vs Định Mức)

| ERP field | DB type | Excel col | Header VN | Excel type | Formula liên quan | Validator rule |
|-----------|---------|-----------|-----------|------------|-------------------|----------------|
| `manufacturing_orders.batch_no` | varchar(50) | A | Lô SX | text | | required |
| `production_outputs.product_id` → `products.internal_code` | varchar(50) | B | Mã TP | text | VLOOKUP sang BOM | required |
| `products.name` | varchar(255) | C | Tên TP | text | | non-empty |
| `bom_items.material_id` → `products.internal_code` | varchar(50) | D | Mã NL (BOM) | text | | required |
| `bom_items.quantity_per_unit * output_qty` | decimal(15,3) | E | SL NL Định mức | number (3 dp) | =bom_qty × SL TP | > 0 |
| `production_inputs.quantity` (cùng lô, cùng NL) | decimal(15,3) | F | SL NL Thực tế | number (3 dp) | VLOOKUP từ Sheet1 | > 0 |
| *(tính)* | — | G | Chênh lệch (kg) | number (3 dp) | =F2-E2 | highlight đỏ nếu \|G\|/E > 10% |
| *(tính)* | — | H | Chênh lệch (%) | percent | =G2/E2*100 | error nếu > 15%; warning nếu > 5% |
| `bom_items.tolerance_pct` | decimal(5,2) | I | Dung sai BOM (%) | percent | từ BOM definition | optional; default 5% nếu null |
| *(tính)* | — | J | Trong dung sai? | text (Đạt/Không đạt) | =IF(ABS(H2)<=I2;"Đạt";"Không đạt") | visual indicator |

**Conditional formatting rules (applied bởi exceljs):**
- Cột J = "Không đạt" → highlight row màu đỏ nhạt (`#FFEBEE`)
- Cột H > 0 (dùng nhiều hơn định mức) → highlight cam nhạt (`#FFF3E0`)
- Cột H < -5% (dùng ít hơn đáng kể) → highlight vàng (có thể sai ghi nhận)

---

### Sheet 6: Inventory Movement (Nhập/Xuất/Chuyển Kho NMVAT)

| ERP field | DB type | Excel col | Header VN | Excel type | Formula liên quan | Validator rule |
|-----------|---------|-----------|-----------|------------|-------------------|----------------|
| `inventory_transactions.transaction_date` | date | A | Ngày | date | | required; trong kỳ |
| `inventory_transactions.transaction_type` | enum | B | Loại phiếu | text (Nhập/Xuất/Chuyển/SX) | | required; phải là giá trị enum |
| `inventory_transactions.reference_no` | varchar(100) | C | Số phiếu | text | | required; unique |
| `products.internal_code` | varchar(50) | D | Mã hàng | text | | required |
| `products.name` | varchar(255) | E | Tên hàng | text | | non-empty |
| `inventory_transactions.quantity` | decimal(15,3) | F | SL | number (3 dp) | | != 0 |
| `inventory_transactions.unit` | varchar(20) | G | ĐVT | text | | match catalog |
| `warehouses.name` (from) | varchar(100) | H | Kho đi | text | | required cho Xuất/Chuyển; blank cho Nhập |
| `warehouses.name` (to) | varchar(100) | I | Kho đến | text | | required cho Nhập/Chuyển; blank cho Xuất |
| `inventory_transactions.note` | varchar(500) | J | Ghi chú | text | | optional |
| `inventory_transactions.created_by` → `users.full_name` | varchar(100) | K | Người lập | text | | required |

**Tổng cuối:**
- `F{last+2}` Nhập: `=SUMIF(B2:B{last};"Nhập";F2:F{last})`
- `F{last+3}` Xuất: `=SUMIF(B2:B{last};"Xuất";F2:F{last})`
- `F{last+4}` Tồn cuối (ước): Nhập - Xuất (xem note: số tuyệt đối cần lấy từ inventory snapshot)

---

## Excel Template Structure

```
Workbook: SX-Reconciliation-{YYYY-MM}.xlsx
├── Sheet 1: "Input NL"           — 11 cột × N row + 2 dòng tổng
├── Sheet 2: "Output TP"          — 12 cột × N row + 2 dòng tổng + yield avg
├── Sheet 3: "Hao hụt"            — 10 cột × N row + bar chart (tỷ lệ HH theo lô)
├── Sheet 4: "Cost Analysis"      — 11 cột × N row + dòng tổng + avg cost/kg
├── Sheet 5: "BOM Compliance"     — 10 cột × N row + conditional formatting 3 màu
├── Sheet 6: "Inventory Movement" — 11 cột × N row + 3 dòng tổng nhập/xuất/ước tồn
├── Sheet 7: "Summary"            — Cross-sheet KPIs: yield avg, cost/kg, HH rate, BOM compliance %
└── Sheet 8: "Audit Drift"        — So sánh file Letri chỉnh vs export gốc (generated bởi /diff endpoint)
```

**Sheet 7 "Summary" — cross-sheet formulas:**
| KPI | Formula | Nguồn |
|-----|---------|-------|
| Yield trung bình kỳ | `='Output TP'!H{avg_row}` | Sheet 2 average |
| Tổng chi phí NL | `='Cost Analysis'!D{total_row}` | Sheet 4 sum |
| Giá thành/kg bình quân | `='Cost Analysis'!J{avg_row}` | Sheet 4 |
| % lô đạt BOM | `=COUNTIF('BOM Compliance'!J:J;"Đạt")/COUNTA('BOM Compliance'!J:J)*100` | Sheet 5 |
| Tỷ lệ HH trung bình | `=AVERAGE('Hao hụt'!G:G)` | Sheet 3 |
| Số lô trong kỳ | `=COUNTA('Input NL'!A2:A9999)` (trừ dòng tiêu đề) | Sheet 1 |

---

## 8 Endpoint REST

### Nhóm Export

**POST `/admin/manufacturing/export/preview`**
- Mô tả: Preview 10 dòng đầu mỗi sheet — dùng để verify mapping trước khi export full
- Body: `{ period: "2026-04", sheet?: "all" | "input_nl" | "output_tp" | "hao_hut" | "cost" | "bom" | "inventory" }`
- Response: JSON (không phải file) — mảng row preview mỗi sheet
- Auth: `manufacturing.export.preview`

**POST `/admin/manufacturing/export/validate`**
- Mô tả: Chạy toàn bộ validator rule — trả về danh sách lỗi/cảnh báo TRƯỚC khi xuất
- Body: `{ period: "2026-04" }`
- Response: `{ errors: ValidationError[], warnings: ValidationWarning[], canExport: boolean }`
- Logic: `canExport = errors.length === 0` (warnings không block)
- Auth: `manufacturing.export.validate`

**POST `/admin/manufacturing/export/full?period=2026-04`**
- Mô tả: Sinh file xlsx đầy đủ 8 sheet
- Query: `period` (format YYYY-MM)
- Response: file download `SX-Reconciliation-2026-04.xlsx`
- Side effect: tạo bản ghi `export_history` với checksum file
- Prerequisite: validate phải pass (canExport=true) hoặc user có `manufacturing.export.force`
- Auth: `manufacturing.export.full`

**GET `/admin/manufacturing/export/template`**
- Mô tả: Tải file template trống (8 sheet, có header + formula mẫu, không có data)
- Response: file download `SX-Reconciliation-Template.xlsx`
- Auth: public (không cần auth — ai cũng cần biết format)

### Nhóm Diff & Audit

**POST `/admin/manufacturing/export/diff`**
- Mô tả: Upload file Excel Letri đã chỉnh tay → so sánh với export gốc cùng kỳ
- Body: multipart/form-data: `file` (xlsx) + `period` (YYYY-MM)
- Logic: load export gốc từ `export_history` theo period + checksum → compare cell-by-cell
- Response: `{ diffs: CellDiff[], driftScore: number, impactedKPIs: string[] }`
  - `CellDiff`: `{ sheet, row, col, original, modified, delta }`
  - `driftScore`: % cell bị thay đổi / tổng cell
- Side effect: lưu drift record vào `export_history.drift_log`
- Auth: `manufacturing.export.diff`

**GET `/admin/manufacturing/export/history`**
- Mô tả: Audit log tất cả lần export + diff
- Query: `?period=2026-04&limit=20&offset=0`
- Response: `{ records: ExportHistory[], total: number }`
- Auth: `manufacturing.export.history`

### Nhóm Config

**POST `/admin/manufacturing/export/version-mapping`**
- Mô tả: Xem mapping hiện tại (GET-like, POST để có body filter)
- Body: `{ version?: string }` — nếu không có → trả current version
- Response: JSON object mô tả toàn bộ mapping (6 sheet × N field)
- Note: mapping KHÔNG được update qua API — endpoint này read-only, dùng để audit
- Auth: `manufacturing.export.mapping.view`

**GET `/admin/manufacturing/export/yield-report?from=2026-01&to=2026-04`**
- Mô tả: Trend yield rate theo tháng (tổng hợp từ export_history)
- Query: `from`, `to` (format YYYY-MM)
- Response: `{ months: MonthYield[], avgYield: number, trend: "up"|"down"|"stable" }`
  - `MonthYield`: `{ period, avgYield, loBatThuong: number, totalLo: number }`
- Auth: `manufacturing.export.yield`

---

## Validator Rules

8 rule validator chạy trong `/validate` và trước mỗi `/full` export:

| # | Rule | Mức | Mô tả |
|---|------|-----|-------|
| V1 | Batch unique | ERROR | Trong period, mỗi `batch_no` chỉ xuất hiện 1 lần trong Sheet1. Nếu trùng → sai ghi nhận |
| V2 | Input > 0 | ERROR | Mọi `production_inputs.quantity` phải > 0 |
| V3 | Output <= Input | ERROR | Tổng SL output + waste <= tổng SL input cùng lô (không thể SX nhiều hơn NL đã nhập) |
| V4 | Waste rate | WARNING (>30%) / ERROR (>50%) | `waste_quantity / input_quantity > 50%` là hard-stop |
| V5 | BOM drift > 15% | WARNING | Thực tế vs định mức chênh > 15% cho bất kỳ NL nào |
| V6 | Cost không null | WARNING | Nếu `unit_cost` = null và user có `cost.view` perm → warning (không thể tính giá thành) |
| V7 | Warehouse NMVAT | ERROR | Mọi inventory_transaction trong export phải thuộc kho của NMVAT branch |
| V8 | Period data exists | ERROR | Nếu không có dữ liệu SX nào trong period → báo rõ thay vì xuất file trống |

---

## Migration 0123 — Bảng `export_history`

```sql
CREATE TABLE export_history (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period       char(7)     NOT NULL,  -- "2026-04"
  exported_by  uuid        NOT NULL REFERENCES users(id),
  exported_at  timestamptz NOT NULL DEFAULT NOW(),
  file_name    varchar(200) NOT NULL,
  file_size    integer,
  checksum     varchar(64) NOT NULL,  -- SHA-256 của file xlsx
  mapping_version varchar(20) NOT NULL DEFAULT 'v1.0',
  validator_result jsonb,             -- { errors: [], warnings: [], canExport: bool }
  drift_log    jsonb,                 -- populated bởi /diff endpoint
  notes        text,
  created_at   timestamptz NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_export_history_period ON export_history(period);
CREATE INDEX idx_export_history_exported_by ON export_history(exported_by);
```

---

## Tham khảo

- Memory: `project_nmvat_only_5_b2b_customers` — NMVAT là chi nhánh SX duy nhất
- Memory: `feedback_security_nl_sx_no_leak_pos` — NL SX không được lộ ra POS/staff thường
- Memory: `project_sku_rule_barcode_vs_internal` — internal_code vs barcode SKU
- Memory: `project_thu_phai_phan_loai_chiu_thue` — chi phí SX ảnh hưởng giá vốn, ảnh hưởng thuế
- ADR-0007: Wave 3 acceleration roadmap
- `exceljs` npm package — https://github.com/exceljs/exceljs
- MISA AMIS pattern: giá vốn theo phương pháp bình quân gia quyền cuối kỳ
