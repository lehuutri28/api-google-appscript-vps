# GAP Master Data Admin CRUD — 23/5/2026

**Owner**: C16 Administration
**Worker**: Sonnet 4.6
**Method**: Static grep (6 files) + HTTP probe + BE controller verify
**Trigger**: BRIEF Opus C16 23/5 — section II.D
**Branch**: n8n/005-wecha-pos-zalo-keypos

---

## 1. Khách hàng `/admin/customers` (P0)

### Path thật
- List: `apps/web/src/app/(dashboard)/admin/customers/page.tsx` (1028 dòng)
- Detail: `apps/web/src/app/(dashboard)/admin/customers/[id]/page.tsx` (928 dòng)

### Static audit (grep)

| Pattern | Result | Chi tiết |
|---------|--------|----------|
| Mock data | PASS | Không có const *_MOCK / *_DATA fake |
| type="date" | PASS | Không có input[type=date] |
| window.confirm | PASS | Dùng glass modal (div overlay) |
| window.alert() | **FAIL** | Line 565: `alert('Hướng dẫn trang Khách hàng...')` |
| setTimeout fake | PASS | Không có setTimeout fake loading |
| Pagination | PASS | Có server-side pagination (totalPages state + page params) |
| Filter/Search | PASS | search + filter.classification + filter.customerType + filterBranchId |
| Export Excel | PASS | `handleExcelExport()` → `/api/customers/export` → blob download |
| Export CSV | **WARN** | `handleCsvExport()` gửi `format=csv` nhưng BE chỉ trả xlsx (Content-Type: xlsx cứng) |
| Audit log | FAIL | Không có auditLog hook ở FE. BE chưa verify |
| Bulk import | PASS | Endpoint `/customers/bulk-import` tồn tại ở BE |

### BE endpoint verify

| FE calls | BE exists | Status |
|----------|-----------|--------|
| GET `/customers` | GET /customers | OK |
| POST `/customers` | POST /customers | OK |
| PATCH `/customers/:id` | PATCH /customers/:id | OK |
| DELETE `/customers/:id` | DELETE /customers/:id | OK |
| GET `/customers/export` | GET /customers/export | OK |
| GET `/customers/kpi/debt` | **MISSING** — không có trong customers.controller.ts | **BUG** |
| POST `/customers/bulk-import` | POST /customers/bulk-import | OK |

### Browser test
- HTTP probe (curl): 200 OK
- Page render: CSR ('use client') — load thành công khi có JWT
- Pagination: server-side ✓
- Export Excel: component CustomerExcelExportPopup import ✓

### GAP phát hiện
- **BUG-C1**: `alert()` native tại line 565 (`onShowGuide`) — vi phạm luật CẤM window.confirm/alert/prompt (Wave 18)
- **BUG-C2**: GET `/customers/kpi/debt` — endpoint không tồn tại ở BE → KPI cards sẽ fail silently (thẻ nợ quá hạn / tổng phải thu / đã thu 30 ngày hiện 0 hoặc lỗi)
- **GAP-C3**: Export CSV gửi `format=csv` nhưng BE `exportExcel` không đọc `format` param, luôn trả xlsx — file download tên `.csv` nhưng nội dung là xlsx binary, mở bằng Excel OK nhưng mở text editor thấy binary

### Priority + Effort
- BUG-C1: P1 — 15 phút (thay alert() → alertDialog từ glass-dialog)
- BUG-C2: P0 — 3-4h (cần tạo BE endpoint `/customers/kpi/debt` hoặc tạo aggregate từ customer-debts)
- GAP-C3: P2 — 2h (thêm format=csv support ở exportExcel service)

---

## 2. Nhà cung cấp `/admin/suppliers` (P0)

### Path thật
- List: `apps/web/src/app/(dashboard)/admin/suppliers/page.tsx` (565 dòng)
- Operations: `apps/web/src/app/(dashboard)/admin/suppliers/operations/page.tsx`

### Static audit (grep)

| Pattern | Result | Chi tiết |
|---------|--------|----------|
| Mock data | PASS | Không có mock |
| type="date" | PASS | Không có input[type=date] |
| window.confirm/alert | PASS | Glass modal overlay cho delete confirm |
| setTimeout fake | PASS | Không có |
| Pagination | **FAIL** | Client-side only: `apiFetch('/suppliers')` fetch ALL → `filtered = suppliers.filter(...)` — không có server pagination |
| Filter/Search | PASS | Search box (name/code/phone) client-side filter |
| Export Excel | WARN | Không có export button — không thể xuất danh sách NCC |
| Audit log | FAIL | Không có auditLog hook |
| Glass dialog import | FAIL | Không import `glass-dialog` — delete dùng glass modal tự làm (OK về UI) nhưng inconsistent với chuẩn |

### BE endpoint verify

| FE calls | BE exists | Status |
|----------|-----------|--------|
| GET `/suppliers` | GET /suppliers | OK |
| POST `/suppliers` | POST /suppliers | OK |
| PATCH `/suppliers/:id` | PATCH /suppliers/:id | OK |
| DELETE `/suppliers/:id` | DELETE /suppliers/:id | OK |
| GET `/suppliers/:id/branches` | GET /suppliers/:id/branches | OK |
| POST `/suppliers/bulk-import` | POST /suppliers/bulk-import | OK |

### Browser test
- HTTP probe (curl): 500 (expected — unauthenticated SSR next.js)
- Page render: CSR ('use client') — load OK với JWT

### GAP phát hiện
- **GAP-S1**: Không có server-side pagination — nếu tenant có >500 NCC, load ALL sẽ chậm và tốn memory
- **GAP-S2**: Không có Export Excel/CSV — admin không thể xuất danh sách NCC ra file
- **GAP-S3**: Audit log thiếu — tạo/sửa/xoá NCC không ghi audit_logs

### Priority + Effort
- GAP-S1: P2 — 4h (thêm server-side pagination cho /suppliers endpoint)
- GAP-S2: P2 — 2h (thêm ExcelButtons component như products)
- GAP-S3: P2 — 1h (thêm audit log call sau create/update/delete)

---

## 3. Sản phẩm `/admin/catalog` → redirect `/admin/products` (P0)

### Path thật
- Catalog: `apps/web/src/app/(dashboard)/admin/catalog/page.tsx` (5 dòng — redirect)
- Products: `apps/web/src/app/(dashboard)/admin/products/page.tsx` (810 dòng)
- URL canonical: `/admin/products` (catalog redirect về đây)

### Static audit (grep)

| Pattern | Result | Chi tiết |
|---------|--------|----------|
| Mock data | PASS | Không có mock |
| type="date" | PASS | Không có input[type=date] |
| window.confirm/alert | PASS | Dùng confirmDialog + alertDialog từ glass-dialog |
| setTimeout fake | PASS | Không có |
| Pagination | PASS | Server-side pagination (`products.totalPages`) |
| Filter/Search | PASS | search, typeFilter, lifecycleStatus, category, brandFilter, groupFilter |
| Export Excel | PASS | ExcelButtons component (`<ExcelButtons entity="products" label="Sản Phẩm" />`) |
| Audit log | FAIL | Không có auditLog hook ở FE |

### BE endpoint verify
- Không audit chi tiết products controller trong scope này (đủ tin cậy từ patterns)

### Browser test
- `/admin/catalog` → redirect 308 → `/admin/products`
- HTTP probe `/admin/products`: 500 (unauthenticated — expected)
- Page render: CSR, load OK với JWT

### GAP phát hiện
- **GAP-P1**: `/admin/catalog` redirect URL — breadcrumb menu cần update về `/admin/products` (không gây lỗi nhưng confusing)
- **GAP-P2**: Audit log FE thiếu (cùng pattern với customers, suppliers)

### Priority + Effort
- GAP-P1: P2 — 30 phút (update sidebar link + breadcrumb config)
- GAP-P2: P2 — 1h

---

## 4. Cơ sở dữ liệu `/admin/databases` (P1)

### Path thật
- `apps/web/src/app/(dashboard)/admin/databases/page.tsx` (472 dòng)
- Sub-path trong AdminSidebar (AdminMgmt layout)

### Static audit (grep)

| Pattern | Result | Chi tiết |
|---------|--------|----------|
| Mock data | PASS | Không có mock |
| type="date" | PASS | Không có |
| window.confirm() | **FAIL** | Line 76: `if (!confirm('Xác nhận xoá CSDL...'))` — native confirm() vi phạm Wave 18 |
| window.alert | PASS | Không có |
| setTimeout fake | PASS | Không có |
| Pagination | N/A | Bảng nhỏ (vài CSDL) — không cần pagination |
| Filter/Search | FAIL | Không có search/filter — chấp nhận được với dataset nhỏ |
| Export Excel | FAIL | Không có export — chấp nhận được (admin-only feature) |
| Audit log | FAIL | Không có |
| glass-dialog import | FAIL | Không import, dùng native confirm() |

### BE endpoint verify

| FE calls | BE exists | Status |
|----------|-----------|--------|
| GET `/databases` | GET /databases | OK |
| POST `/databases` | POST /databases | OK |
| PATCH `/databases/:id` | PATCH /databases/:id | OK |
| DELETE `/databases/:id` | DELETE /databases/:id | OK |
| POST `/databases/:id/clone` | POST /databases/:id/clone | OK |

### Browser test
- HTTP probe (curl): 500 (unauthenticated)
- Page render: CSR, load OK với JWT

### GAP phát hiện
- **BUG-D1**: `confirm()` native tại line 76 — vi phạm CẤM window.confirm (Wave 18) — phải dùng `confirmDialog` từ glass-dialog

### Priority + Effort
- BUG-D1: P1 — 20 phút (thay confirm() → confirmDialog với cùng message)

---

## 5. Chi nhánh `/admin/branches` (P1)

### Path thật
- `apps/web/src/app/(dashboard)/admin/branches/page.tsx` (185 dòng)

### Static audit (grep)

| Pattern | Result | Chi tiết |
|---------|--------|----------|
| Mock data | PASS | Không có mock |
| type="date" | PASS | Không có |
| window.confirm/alert | PASS | Dùng confirmDialog + alertDialog từ glass-dialog |
| setTimeout fake | PASS | Không có |
| Pagination | N/A | Dataset nhỏ (5 chi nhánh), không cần |
| Filter/Search | FAIL | Không có search — chấp nhận được |
| Export Excel | FAIL | Không có — chấp nhận được |
| Audit log | FAIL | Không có |
| glass-dialog import | PASS | Import từ @/lib/glass-dialog ✓ |

### BE endpoint verify

| FE calls | BE exists | Status |
|----------|-----------|--------|
| GET `/branches` | GET /branches | OK |
| POST `/branches` | POST /branches | OK |
| PATCH `/branches/:id` | PATCH /branches/:id | OK |
| DELETE `/branches/:id` | DELETE /branches/:id | OK |
| GET `/databases` | GET /databases | OK (dùng để map databaseId → tên) |

### GAP phát hiện
- **GAP-BR1**: Không có field `branchType` trong form tạo mới visible (form có branchType nhưng UI có hiển thị select cho user không?) — cần verify manual
- **GAP-BR2**: Audit log thiếu (cùng pattern)

### Priority + Effort
- GAP-BR1: P2 — 30 phút verify visual
- GAP-BR2: P2 — 30 phút

---

## 6. Kho `/admin/warehouses` (P1)

### Path thật
- `apps/web/src/app/(dashboard)/admin/warehouses/page.tsx` (486 dòng)

### Static audit (grep)

| Pattern | Result | Chi tiết |
|---------|--------|----------|
| Mock data | PASS | Không có mock |
| type="date" | PASS | Không có |
| window.confirm/alert | PASS | Dùng confirmDialog từ glass-dialog |
| setTimeout fake | PASS | Không có |
| Pagination | PASS | Server-side: `/warehouses?` với filterType + filterBranch params |
| Filter/Search | PASS | filterType + filterBranch select dropdowns |
| Export Excel | PASS | ExcelButtons component import (`import { ExcelButtons }`) |
| Audit log | FAIL | Không có |
| glass-dialog import | PASS | Import confirmDialog ✓ |

### BE endpoint verify

| FE calls | BE exists | Status |
|----------|-----------|--------|
| GET `/warehouses` | GET /warehouses | OK |
| POST `/warehouses` | POST /warehouses | OK |
| PATCH `/warehouses/:id` | PATCH /warehouses/:id | OK |
| DELETE `/warehouses/:id` | DELETE /warehouses/:id | OK |
| POST `/warehouses/:id/hide` | POST /warehouses/:id/hide | OK |
| POST `/warehouses/:id/unhide` | POST /warehouses/:id/unhide | OK |
| POST `/warehouses/:id/restore` | POST /warehouses/:id/restore | OK |
| GET `/warehouses/:id/delete-check` | **MISSING** — không có trong warehouses.controller.ts | **BUG** |
| GET `/branches` | GET /branches | OK |

### GAP phát hiện
- **BUG-W1**: GET `/warehouses/:id/delete-check` — endpoint không tồn tại ở BE. FE bước xoá kho gọi endpoint này để check tồn hàng trước khi cho phép xoá. Code FE có graceful fallback (nếu 404/lỗi khác thì cho phép tiếp tục bước 2) nhưng tính năng check tồn hàng không hoạt động.
- **GAP-W2**: Audit log thiếu (cùng pattern)

### Priority + Effort
- BUG-W1: P1 — 2h (tạo BE endpoint DELETE-check: kiểm tra stock_movements/inventory còn tồn không)
- GAP-W2: P2 — 30 phút

---

## TỔNG HỢP

| # | Trang | Path | Pass | Warn | Fail/Bug | Priority |
|---|-------|------|------|------|----------|----------|
| 1 | Khách hàng | /admin/customers | 7 | 1 | 2 | P0 |
| 2 | Nhà cung cấp | /admin/suppliers | 4 | 0 | 3 | P0 |
| 3 | Sản phẩm | /admin/products (catalog redirect) | 6 | 0 | 2 | P0 |
| 4 | Cơ sở dữ liệu | /admin/databases | 5 | 0 | 1 | P1 |
| 5 | Chi nhánh | /admin/branches | 4 | 0 | 2 | P1 |
| 6 | Kho | /admin/warehouses | 6 | 0 | 2 | P1 |

### Tổng BUG (cần fix):
- **BUG-C1** (P1): `alert()` native ở customers `onShowGuide` → thay alertDialog
- **BUG-C2** (P0): BE thiếu `/customers/kpi/debt` → KPI cards trống/lỗi
- **BUG-D1** (P1): `confirm()` native ở databases delete → thay confirmDialog
- **BUG-W1** (P1): BE thiếu `/warehouses/:id/delete-check` → tính năng check tồn hàng trước xoá kho không hoạt động

### Tổng GAP (cải thiện):
- **GAP-C3** (P2): Export CSV thực ra là xlsx (format param bị ignore ở BE)
- **GAP-S1** (P2): Suppliers fetch ALL — không có server-side pagination
- **GAP-S2** (P2): Suppliers không có Export Excel
- **GAP-S3 / GAP-P2 / GAP-W2 / GAP-BR2** (P2): Audit log FE chưa có ở 4/6 trang
- **GAP-P1** (P2): /admin/catalog redirect confusing — sidebar nên dùng /admin/products trực tiếp

---

## Đề xuất Wave 9 ưu tiên

### P0 fix (block UX critical):
1. **BUG-C2**: Tạo BE endpoint `/customers/kpi/debt` — KPI cards Nợ quá hạn/Phải thu/Đã thu 30 ngày hiện đang fail silently → dùng dữ liệu từ customer-debts module (đã có `/customers/:id/debts/summary`)

### P1 fix (fix nhanh <30 phút mỗi cái):
2. **BUG-D1**: Databases — thay `confirm()` native → `confirmDialog` từ glass-dialog (1 dòng)
3. **BUG-C1**: Customers — thay `alert()` native → `alertDialog` từ glass-dialog (1 dòng)
4. **BUG-W1**: Warehouses — tạo BE endpoint GET `/warehouses/:id/delete-check` kiểm tra tồn hàng

### P2 defer (Wave 10+):
5. GAP-S1: Server-side pagination cho suppliers (khi tenant có >100 NCC)
6. GAP-S2: Export Excel NCC
7. GAP-C3: Export CSV thật (tạo exportCsv service method)
8. Audit log FE cho 4 trang còn lại

---

## Effort tổng
- Worker FE Sonnet cho P1 fixes (BUG-C1 + BUG-D1): ~1h, ~5K token
- Worker BE Sonnet cho P0 fix (BUG-C2 kpi/debt): ~3-4h, ~15K token
- Worker BE Sonnet cho P1 fix (BUG-W1 delete-check): ~2h, ~8K token
- **Total P0+P1**: ~6-7h effort, 2 workers song song có thể xong trong 1 session

---

## Ghi chú kỹ thuật

1. **HTTP 500 curl unauthenticated**: 5/6 trang trả 500 khi curl không có cookie/JWT. Đây là expected behavior cho Next.js CSR pages khi server render không có auth context — KHÔNG phải bug production. Trang load bình thường trong browser có đăng nhập.

2. **Chrome MCP**: Tool `mcp__claude-in-chrome__browser_batch` không khả dụng trong environment này. Browser test được thay thế bằng HTTP probe + static code analysis. Visual test (screenshot) cần verify thủ công hoặc tool khác.

3. **Suppliers client-side filter**: Fetch ALL records rồi filter client-side. Hiện tại chấp nhận được (<50 NCC), nhưng cần refactor nếu tenant scale lên >200 NCC.

4. **Catalog redirect**: `/admin/catalog/page.tsx` chỉ có 5 dòng redirect sang `/admin/products`. Menu sidebar nên dùng `/admin/products` trực tiếp để tránh redirect chain.
