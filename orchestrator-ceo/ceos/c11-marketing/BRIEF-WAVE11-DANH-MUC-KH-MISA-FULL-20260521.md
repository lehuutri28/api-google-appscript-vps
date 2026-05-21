# BRIEF WAVE 11 — Danh mục Khách hàng chuẩn MISA AMIS (21/5/2026)

**CEO**: C11 Marketing
**Trigger**: Letri 21/5 — paste screenshot MISA + Excel mẫu 36 cột, yêu cầu danh mục KH chuẩn MISA + nhập hàng loạt + lọc đa chiều + bulk actions

**Files source verified**:
- File mẫu: `/Users/letri/Downloads/mau_danh_muc_khach_hang_full.xls` (36 cột × 10 row)
- Schema hiện tại: `apps/api/src/database/schema/customers.ts` (34 cột) + `customer-branches.ts`
- BE: `apps/api/src/modules/customers/customers.{controller,service,dto}.ts`
- FE: `apps/web/src/app/(dashboard)/admin/customers/page.tsx` (421 dòng)
- Latest migration: **0215** (tool_types) → C11 chiếm **0216-0218**

---

## 1. MISA TEMPLATE 36 CỘT — MAPPING DB

| # | Cột MISA (Excel) | Bắt buộc | DB hiện tại | Trạng thái | Migration |
|---|------------------|---------|-------------|-----------|-----------|
| C0 | Mã khách hàng | ✓ | `customer_code` | ✅ | — |
| C1 | Tên khách hàng | ✓ | `full_name` | ✅ | — |
| C2 | Địa chỉ | | `address` | ✅ | — |
| C3 | Mã số thuế | | `tax_code` | ✅ | — |
| C4 | Mã nhóm khách hàng | | `group_id` (UUID) | ⚠️ map code↔id | 0216 |
| C5 | Điện thoại | | `phone` | ✅ | — |
| C6 | Website | | — | ❌ ADD | 0216 |
| C7 | Mã nhân viên bán hàng | | — | ❌ ADD `sales_employee_code` | 0216 |
| C8 | Là tổ chức/cá nhân | | — | ❌ ADD `customer_type` enum | 0216 |
| C9 | Là nhà cung cấp | | — | ❌ ADD `is_supplier` bool | 0216 |
| C10 | Là Đơn vị nội bộ | | — | ❌ ADD `is_internal` bool | 0216 |
| C11 | Xưng hô người liên hệ | | — | ❌ ADD `contact_salutation` | 0216 |
| C12 | Họ và tên người liên hệ | | — | ❌ ADD `contact_name` | 0216 |
| C13 | Email | | `email` | ✅ | — |
| C14 | Điện thoại di động | | — | ❌ ADD `contact_mobile` (tách với C5) | 0216 |
| C15 | Số CMND/CCCD | | — | ❌ ADD `id_number` | 0216 |
| C16 | Ngày cấp CMND | | — | ❌ ADD `id_issue_date` | 0216 |
| C17 | Nơi cấp CMND | | — | ❌ ADD `id_issue_place` | 0216 |
| C18 | Quốc gia | | — | ❌ ADD `country` default 'VN' | 0216 |
| C19 | Tỉnh/TP | | `province_code/name` | ✅ | — |
| C20 | Quận/Huyện | | — | ❌ ADD `district_code/name` | 0216 |
| C21 | Phường/Xã | | — | ❌ ADD `ward_code/name` | 0216 |
| C22 | Địa điểm giao hàng | | — | ❌ ADD `delivery_address` | 0216 |
| C23 | Họ tên người nhận hóa đơn | | — | ❌ ADD `invoice_recipient_name` | 0216 |
| C24 | Email người nhận HĐ | | — | ❌ ADD `invoice_recipient_email` | 0216 |
| C25 | Điện thoại người nhận HĐ | | — | ❌ ADD `invoice_recipient_phone` | 0216 |
| C26 | Điều khoản thanh toán | | — | ❌ ADD `payment_term` enum | 0216 |
| C27 | Số ngày được nợ | | — | ❌ ADD `credit_days` int | 0216 |
| C28 | Số nợ tối đa | | `credit_limit` | ✅ | — |
| C29 | TK công nợ phải thu | | `accounting_account` (default 131) | ✅ | — |
| C30 | TK công nợ phải trả | | — | ❌ ADD `payable_account` default 331 | 0216 |
| C31 | Số tài khoản | | — | ❌ ADD `bank_account_number` | 0216 |
| C32 | Tên ngân hàng | | — | ❌ ADD `bank_name` | 0216 |
| C33 | Chi nhánh ngân hàng | | — | ❌ ADD `bank_branch` | 0216 |
| C34 | Tỉnh/TP mở TK NH | | — | ❌ ADD `bank_province` | 0216 |
| C35 | Ghi chú | | `notes` | ✅ | — |

**TỔNG GAP**: 24 cột thiếu / 36 cột MISA (~67% MISSING)

---

## 2. BẢNG TỈNH/QUẬN/XÃ VN — Cần tạo mới

| Bảng | Mục đích | Row count | Migration |
|------|---------|----------|-----------|
| `vn_provinces` | 63 tỉnh/TP TCVN | 63 | 0217 |
| `vn_districts` | Quận/huyện theo province_code | ~700 | 0217 |
| `vn_wards` | Phường/xã theo district_code | ~10500 | 0217 |

**Seed data**: tải từ `gso.gov.vn` (Tổng cục Thống kê) hoặc gói npm `vietnam-provinces`.

---

## 3. FILTER ĐA CHIỀU — GAP

### CustomerQueryDto hiện tại (7 fields):
✅ search, classification, source, branchId, unassigned, page, limit

### CustomerQueryDto cần mở rộng (16 filters MISA):
| # | Filter | Loại | DB Map | Trạng thái |
|---|--------|------|--------|-----------|
| 1 | Tìm kiếm (tên/SĐT/mã) | text | `full_name/phone/customer_code` LIKE | ✅ có |
| 2 | Loại KH (regular/vip/wholesale/ctv) | enum | `classification` | ✅ có |
| 3 | Nguồn | enum | `source` | ✅ có |
| 4 | Chi nhánh được gán | UUID | `customer_branches.branch_id` | ✅ có |
| 5 | Chưa gán CN | flag | `unassigned=1` | ✅ có |
| 6 | **Loại tổ chức/cá nhân** | enum | `customer_type` | ❌ ADD |
| 7 | **Nhóm KH** | UUID | `group_id` | ❌ ADD (chỉ FE có) |
| 8 | **Công nợ (có/không)** | enum has\|none\|overdue | `total_debt > 0` | ❌ ADD (chỉ FE filter local) |
| 9 | **Ngày thêm từ-đến** | date range | `created_at BETWEEN` | ❌ ADD |
| 10 | **Còn mua hàng khoảng N ngày** | int days | `last_order_date >= NOW() - N days` | ❌ ADD |
| 11 | **Hết mua hàng khoảng N ngày** | int days | `last_order_date < NOW() - N days OR NULL` | ❌ ADD |
| 12 | **Tỉnh/TP** | code | `province_code` | ❌ ADD |
| 13 | **Quận/Huyện** | code | `district_code` | ❌ ADD |
| 14 | **Phường/Xã** | code | `ward_code` | ❌ ADD |
| 15 | **Là nhà cung cấp** | bool | `is_supplier` | ❌ ADD |
| 16 | **Là nội bộ** | bool | `is_internal` | ❌ ADD |

---

## 4. BULK ACTIONS (Thực hiện hàng loạt) — GAP

### Hiện tại:
✅ `POST /customers/bulk-assign-branches` — gán CN hàng loạt (đã có)
✅ `POST /customers/bulk-import` — nhập Excel (5 cột)

### Cần thêm:
| Action | Endpoint | Body | Status |
|--------|----------|------|--------|
| **Xoá hàng loạt** | `POST /customers/bulk-delete` | `{customerIds[]}` | ❌ ADD |
| **Gộp hàng loạt** (merge duplicates) | `POST /customers/bulk-merge` | `{primaryId, mergeIds[]}` | ❌ ADD |
| **Chuyển chi nhánh hàng loạt** | `POST /customers/bulk-move-branch` | `{customerIds[], fromBranchId, toBranchId}` | ❌ ADD (khác bulk-assign vì chuyển = remove+add) |
| **Phân nhóm hàng loạt** | `POST /customers/bulk-group` | `{customerIds[], groupId}` | ❌ ADD |
| **Đổi loại KH hàng loạt** | `POST /customers/bulk-classify` | `{customerIds[], classification}` | ❌ ADD |
| **Đổi trạng thái Active/Inactive** | `POST /customers/bulk-status` | `{customerIds[], isActive}` | ❌ ADD |

---

## 5. NHẬP HÀNG LOẠT (Bulk Import) — GAP

### Hiện tại:
- `BulkImportCustomerRowDto` chỉ có 5 fields: fullName, phone, email, address, note
- FE Excel template chỉ có 5 cột

### Cần mở rộng:
- DTO support đủ **36 cột MISA**
- FE template Excel export với 36 cột + dòng hướng dẫn + dòng ví dụ
- Cho phép **tùy chọn cột** (user pick cột nào muốn nhập)
- Validation theo từng cột (CMND 9-12 số, email format, SĐT VN, tỉnh code TCVN...)
- **Map xã/huyện** từ tên text → code chuẩn (fuzzy match)
- **Dedup phone-first** (nếu trùng → update không insert, hoặc skip tùy option)
- Báo cáo kết quả chi tiết: success/duplicate/error + tải file lỗi để KH sửa

---

## 6. UI MISA PATTERN — GAP

### Hiện tại:
✅ KPI section (placeholder)
✅ Search box
✅ Filter Group/Class/Source/Debt (chưa lưu URL)
✅ Bảng list KH
✅ Pagination
✅ Thêm KH (form 9 fields)
✅ Nhập Excel modal (5 cột)

### Cần thêm theo MISA:
1. **KPI 3 card**: Nợ quá hạn / Tổng nợ phải thu / Đã thanh toán 30 ngày
2. **Toolbar mới**:
   - Nút "Thực hiện hàng loạt ▼" — dropdown: Xoá / Gộp / Phân nhóm / Chuyển CN / Đổi loại / Active-Inactive
   - Nút "Lọc ▼" — popover filter đầy đủ 16 chiều
   - Nút "Tải Excel" — export 36 cột data hiện tại
   - Nút "Tải mẫu Excel" — download template 36 cột rỗng (tùy chọn cột)
   - Nút "Cập nhật địa chỉ" — bulk update province/district/ward
   - Nút "Tiện ích ▼" — phụ
   - Nút "Thêm ▼" — Thêm 1 / Nhập Excel
3. **Checkbox cột đầu** mỗi row + checkbox header (chọn tất cả trang)
4. **Footer counter**: "Đã chọn: X bản ghi" + "Tổng số: Y bản ghi"
5. **Tùy chỉnh giao diện sidebar phải**: tick cột nào hiện (Mã KH/Tên/Địa chỉ/Diễn giải/Công nợ/Nhóm/MST/CCCD/ĐVQHNS/Hộ chiếu/Điện thoại...) — lưu localStorage per user
6. **Cascading dropdown** Tỉnh → Quận → Xã trong form và filter
7. **Filter chip** dưới toolbar — show filter đang active + nút x clear từng filter
8. **Detail page** `/admin/customers/[id]` mở rộng đủ 36 fields chia tab: Thông tin chung / Địa chỉ / Người liên hệ / Người nhận HĐ / Thanh toán / Ngân hàng / Ghi chú

---

## 7. KẾ HOẠCH 5 PHASE × WORKER PARALLEL

### Phase A — Schema Migration (1 worker Sonnet, ETA 90p, token ≤30K)
**File output**:
- `apps/api/src/database/migrations/0216_customers_misa_full.sql` (+ _down.sql)
- `apps/api/src/database/migrations/0217_vn_provinces_districts_wards.sql` (+ _down.sql + seed)
- `apps/api/src/database/schema/customers.ts` — thêm 24 cột
- `apps/api/src/database/schema/vn_addresses.ts` — 3 bảng mới
- `apps/api/src/database/schema/index.ts` — export

**Test (5 bước)**:
1. Read context: schema customers.ts + Excel mẫu
2. Generate migration + down + seed
3. Verify migration apply local (psql)
4. Verify schema TypeScript build pass (`pnpm typecheck`)
5. Commit cụ thể file (KHÔNG `git add .`)

### Phase B — BE Filter + Bulk Actions (1 worker Sonnet, ETA 120p, token ≤40K)
**File output**:
- `customers.dto.ts` — mở rộng CustomerQueryDto (16 filters) + 6 BulkActionDto
- `customers.service.ts` — implement 6 bulk methods + filter logic
- `customers.controller.ts` — 6 endpoint mới

**Endpoint mới**:
- POST `/customers/bulk-delete`
- POST `/customers/bulk-merge`
- POST `/customers/bulk-move-branch`
- POST `/customers/bulk-group`
- POST `/customers/bulk-classify`
- POST `/customers/bulk-status`

**Test (5 bước)**:
1. Read context: BRIEF + schema 0216
2. Code DTO + service + controller
3. Audit log mỗi bulk action (immutable insert)
4. Unit guard: tenancy + permission check
5. Commit + báo log

### Phase C — BE BulkImport 36 cột (1 worker Sonnet, ETA 90p, token ≤35K)
**File output**:
- `BulkImportCustomerRowDto` mở rộng 36 fields
- `customers.service.ts` — `bulkImport()` parse map code, dedup phone-first, return detail report
- Helper: `vn-address-resolver.ts` — fuzzy match tên xã/huyện → code

**Test (5 bước)**:
1. Read Excel mẫu 36 cột
2. DTO + validation per field
3. Service: parse + map address + dedup + bulk insert/update
4. Test 3 case: import 100 row sạch / 50 trùng phone / 10 sai format → verify report
5. Commit

### Phase D — FE UI MISA pattern (1 worker Sonnet, ETA 150p, token ≤50K)
**File output**:
- `customers/page.tsx` — refactor: KPI 3 card + toolbar mới + checkbox + filter chip
- `components/customer-bulk-actions-menu.tsx` — dropdown hành động
- `components/customer-filter-popover.tsx` — popover 16 filter
- `components/customer-column-settings.tsx` — sidebar tùy chỉnh cột
- `components/cascading-address-select.tsx` — dropdown Tỉnh→Quận→Xã

**Test (5 bước)**:
1. Read FE hiện tại + screenshot MISA
2. Build component theo Crystal Glass UI
3. Wire API mới (verify path đúng BE — rule `feedback_verify_be_deploy_with_fe`)
4. Test responsive mobile + desktop
5. Commit

### Phase E — FE Excel Template Export 36 cột (1 worker Sonnet, ETA 60p, token ≤25K)
**File output**:
- `components/customer-excel-template-button.tsx` — nút tải mẫu 36 cột tùy chọn
- `lib/customer-xlsx-template.ts` — generate xlsx với header + style + validation rules + ví dụ

**Test (5 bước)**:
1. Read MISA Excel format
2. Generate xlsx dùng `exceljs` hoặc `xlsx-populate`
3. Hỗ trợ tùy chọn cột (modal chọn 5/15/36 cột)
4. Test mở Excel/Google Sheets không lỗi
5. Commit

---

## 8. PERMISSION MATRIX

| Permission | Phase | Vai trò |
|-----------|-------|---------|
| `customers.bulk_delete` | B | Admin only |
| `customers.bulk_merge` | B | Admin only |
| `customers.bulk_move_branch` | B | Manager + Admin |
| `customers.bulk_group` | B | Manager + Admin |
| `customers.bulk_classify` | B | Manager + Admin |
| `customers.bulk_status` | B | Manager + Admin |
| `customers.bulk_import_full` | C | Admin only (36 cột import) |
| `customers.column_settings` | D | All staff |
| `customers.pii.export` | E | Manager + Admin (xuất raw phone/email) |

---

## 9. TIẾT KIỆM TOKEN

**5 worker parallel** (KHÔNG sequential):
- Phase A schema → unblock B/C/D
- B/C/D/E chạy đồng thời sau khi A xong
- ETA wall-clock = max(A) + max(B,C,D,E) = 90p + 150p = **4 giờ**
- Total token = 30+40+35+50+25 = **180K** (vs nếu Opus tự code = ~600K+)

**RULE worker phải tuân**:
- ≤ token budget từng phase
- Báo qua TASK-LOG khi DONE/BLOCK
- KHÔNG dump full file → trích nút lỗi
- KHÔNG `git add .` — chỉ file cụ thể
- Verify schema TypeScript build trước commit
- Quy trình 5 bước trên

---

## 10. ESCALATION / XIN DUYỆT

**Hỏi CEO ERP duyệt**:
- Q1: 24 cột MISA thêm vào `customers` table có cần migration online (zero-downtime) không? (Table customers có 1673 row prod → ALTER nhanh ~1s)
- Q2: Bảng VN address ~11K row → seed migration hay seed script riêng?
- Q3: 6 bulk action có cần workflow approve (admin OK) hay tự làm?
- Q4: Tùy chỉnh cột lưu localStorage hay DB (`user_preferences` table)?
- Q5: Excel template — dùng `exceljs` (npm 50KB) hay reuse `xlsx-populate` đang dùng?
- Q6: Migration 0217 seed 11K row có an toàn? Hay split 0217 (table) + 0218 (seed) riêng?

**Báo Letri (ngôn ngữ đời thường)**:
- "Anh ơi, em đã xem file Excel mẫu MISA của anh — có 36 cột. Hệ mình hiện tại đã có 12 cột, cần thêm 24 cột nữa (CMND/quê quán/ngân hàng/người liên hệ HĐ/...). Em chia 5 phase code song song, ~4 tiếng xong. Anh duyệt 6 câu hỏi trong file `BRIEF-WAVE11-DANH-MUC-KH-MISA-FULL-20260521.md` rồi em giao việc cho workers."

---

## 11. CHECKLIST DONE

- [ ] Phase A schema migration apply prod
- [ ] Phase B BE bulk action + filter test pass curl
- [ ] Phase C BulkImport 36 cột test 3 case (sạch / trùng / sai)
- [ ] Phase D FE UI MISA pattern render đúng + responsive
- [ ] Phase E FE Excel template tải về mở được
- [ ] End-to-end test: tải mẫu → điền 5 row → nhập → verify trong DB
- [ ] Test bulk delete/merge/move-branch/group thật (record TEST-C11-DM-...)
- [ ] Smoke test 16 filter combo
- [ ] Permission check 9 perm code
- [ ] Báo CEO ERP YES DEPLOY

---

_C11 Marketing — 21/5/2026 11:30_
_Brief verify production thật, KHÔNG phỏng đoán. 5 phase × worker parallel, ETA 4 giờ wall-clock._
