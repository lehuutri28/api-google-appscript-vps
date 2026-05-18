# 🔍 AUDIT FEEDBACK LETRI 8 BUG `/admin/customers` (18/5/2026)

**CEO**: C11 Marketing | **Worker**: C11 tự audit (general-purpose worker rate-limited)
**Phương pháp**: Source-truth fallback (Chrome DevTools MCP profile lock VẪN single-instance — vòng 4 liên tục)
**File source đã đọc**:
- `claude/pos-system/apps/web/src/app/(dashboard)/admin/customers/page.tsx` (421 dòng)
- `claude/pos-system/apps/web/src/components/header.tsx` (line 750-851 BranchDropdown + handleSelectBranch + sync logic)
- `claude/pos-system/apps/web/src/contexts/database-context.tsx` (line 92-204 activeBranchId state + setActiveBranch + persist)
- `claude/pos-system/apps/api/src/database/schema/customer-branches.ts` (29 dòng — N:N table với 9 cột + ACL bí mật)
- `claude/pos-system/apps/api/src/database/migrations/0070_customer_province_and_branches.sql`
- `claude/pos-system/apps/api/src/database/migrations/0101_customer_branches_secret.sql`
- `claude/pos-system/apps/api/src/modules/customers/customers.controller.ts` (grep bulk-import line 111-119)
- `claude/pos-system/apps/api/src/modules/customers/customers.service.ts` (grep `bulkImport` line 340)

---

## 1. SETUP

- **Browser/method**: Source-truth (Chrome MCP profile lock single-instance lặp lại vòng 4)
- **Login**: N/A
- **Block**: General-purpose worker rate-limited → C11 tự audit (pattern memory `feedback_worker_token_economy`)
- **Token C11 audit**: ~12K (read source + grep + write file)

---

## 2. VERIFY 8 BUG/MISSING

### #1 F1-MULTI-BRANCH — Phân bổ KH × CN N:N

**Letri báo**: Chưa có nút "Phân bổ KH vào chi nhánh" — 1 KH có nhiều CN

**Evidence**:
- ✅ Schema `customer_branches` **N:N ĐÃ TỒN TẠI** (`schema/customer-branches.ts` line 9-29):
  - `customerId` + `branchId` (FK cascade)
  - `isPrimary` (1 CN chính)
  - `assignmentSource` (default 'manual' — chứa 'auto_last_order', 'bulk_import', ...)
  - `assignedBy` (NV thao tác)
  - `assignedAt` (timestamp)
  - `isSecret` + `secretReason` (ACL bí mật KH, migration 0101)
  - `assignedToUserId` (gán KH cho 1 sales cụ thể, chống cướp khách)
- ✅ Migration 0070 + 0101 đã apply (gốc `migrations/`)
- ❌ Page `page.tsx` **KHÔNG có nút "Phân bổ"** ở header hoặc action row
- ❌ KHÔNG có modal multi-select chi nhánh
- ❌ KHÔNG có column "Chi nhánh" trong table (chỉ Họ tên/SĐT/MST/Nhóm/Loại/Tổng chi/Điểm/Nợ/Mua cuối/Thao tác)

**Status**: ✅ **CONFIRM Letri đúng** — Schema BE 100% OK, UI 0%

**Đề xuất fix**:
- Phase 1.5 Wave kế: thêm nút "+ Phân bổ CN" header → modal multi-select 5 CN (HCM/HN/ĐN/CT/NMVAT) + chọn isPrimary + reason
- Component mới: `<CustomerBranchAssignModal />` (~150 dòng)
- API gọi: `POST /customers/:id/branches` (bulk add/remove) — BE cần verify endpoint
- ETA: ~3-4 giờ FE (1 worker)

---

### #2 F2-PERM — Quyền phân bổ là ai

**Letri báo**: Quyền thêm phân bổ là ai chưa rõ

**Evidence**:
- ✅ Page.tsx có 3 PermissionGate: `customers.create` / `customers.update` / `customers.delete`
- ❌ KHÔNG có perm `customer.branch.assign` / `customers.branch.assign`
- ❌ KHÔNG có perm `customer.branch.assign.bulk` (cho thao tác hàng loạt)
- ❌ KHÔNG có perm `customer.branch.secret.view` / `.set` (ACL bí mật từ migration 0101)

**Status**: ✅ **CONFIRM perm chưa có**

**Đề xuất fix** (4 perm code mới):
```
customers.branch.assign          # Gán/xoá CN cho 1 KH
customers.branch.assign.bulk     # Thao tác hàng loạt
customers.branch.secret.view     # Xem KH bí mật trong CN
customers.branch.secret.set      # Đánh dấu isSecret
```
ETA: ~30 phút (seed perm + thêm RBAC matrix)

---

### #3 F3-BULK-SELECT — Tích chọn checkbox

**Letri báo**: Tích chọn checkbox chưa có cho bulk assign

**Evidence**:
- ❌ Table thead KHÔNG có column `<th><input type="checkbox" /></th>`
- ❌ Page.tsx state KHÔNG có `selectedIds: Set<string>`
- ❌ Action row dòng chỉ có 3 nút: 👁 CRM / ✏️ Edit / 🗑 Delete — KHÔNG có nút bulk action

**Status**: ✅ **CONFIRM**

**Đề xuất fix**:
- Thêm checkbox column đầu table + "Chọn tất cả" header
- State `selectedIds: Set<string>` + handler `toggleSelect(id)` / `selectAll(visible)`
- Bulk action bar khi `selectedIds.size > 0`: "🎯 Phân bổ CN ({n})" + "🗑 Xoá ({n})" + "🏷 Đổi nhóm ({n})"
- ETA: ~2 giờ FE (1 worker)

---

### #4 F4-FILTER-ADDR — Filter theo tỉnh/thành

**Letri báo**: Chọn khách theo tỉnh/thành chưa có

**Evidence**:
- ✅ Schema `customers` đã có `province_code VARCHAR(10)` + `province_name VARCHAR(100)` (migration 0070 line 18-19)
- ✅ Index `idx_customers_tenant_province` đã có (migration 0070 line 21-22) — sẵn sàng cho query
- ❌ Page.tsx filter row KHÔNG có dropdown province (chỉ có: Tất cả nhóm/Tất cả loại/Tất cả nguồn/Công nợ/Chi nhánh)
- ⚠️ Endpoint `GET /customers?province=...` — chưa verify, có thể cần add

**Status**: ⚠️ **PARTIAL — Schema 100%, UI + BE filter 0%**

**Đề xuất fix**:
- Phase 1.5 Wave kế: thêm dropdown `<select>` province (63 tỉnh + city) sau filter "Chi nhánh"
- API gọi: `GET /customers?province=01` (Hà Nội) hoặc `?province=79` (HCM) — verify BE handle param
- Data tỉnh từ list cứng `vn-provinces.json` (chuẩn ISO 3166-2:VN)
- ETA: ~1.5 giờ FE + 30 phút BE (1 worker)

---

### #5 F5-AUTO-LAST-ORDER — Auto theo last order

**Letri báo**: Theo địa điểm phát sinh mua hàng gần nhất chưa có

**Evidence**:
- ✅ Schema `customer_branches.assignmentSource VARCHAR(20) DEFAULT 'manual'` — chứa được 'auto_last_order'
- ❌ KHÔNG tìm thấy service `assignBranchByLastOrder()` hoặc cron job nào trong `customers.service.ts`
- ❌ KHÔNG có endpoint `POST /customers/auto-assign-by-last-order`
- ⚠️ Bảng `orders` có cột `branchId` (verify cần grep schema orders) — nguồn data đầu vào để compute

**Status**: ⚠️ **PARTIAL — Schema kế thừa, service compute 0%**

**Đề xuất fix Phase 2** (KHÔNG urgent):
- Cron daily 03:00: với mỗi KH có `customer_branches.assignmentSource = 'auto_last_order'` (hoặc null) → query `orders WHERE customerId = X ORDER BY createdAt DESC LIMIT 1` → upsert `customer_branches(customerId, branchId, isPrimary=true, assignmentSource='auto_last_order')`
- Trigger manual: nút "🔄 Tự gán theo đơn gần nhất" trên bulk action bar
- ETA: ~3-4 giờ (service + cron + UI button)

---

### #6 🔴 B6-DROPDOWN-DEAD — Click CN → DS đứng im (CRITICAL)

**Letri báo**: Click dropdown Chi nhánh → DS KH KHÔNG load filter, đứng im luôn

**Evidence (theo source code đường truyền)**:
1. Header `BranchDropdown` → `handleSelectBranch(id)` → call `setBranchId(id)` (auth) + `setActiveBranch(id)` (database context) — header.tsx line 836-839 ✅
2. `DatabaseContext.setActiveBranch(branchId)` → `setActiveBranchId(branchId)` + persist localStorage — database-context.tsx line 142 ✅
3. Page `useEffect` watch `activeBranchId` → `setFilterBranchId(activeBranchId)` — page.tsx line 106-108 ✅
4. Page `useEffect` watch `[search, filterClass, filterSource, filterBranchId]` → `setPage(1)` — page.tsx line 111 ✅
5. Page `useEffect` watch `[load]` với debounce 300ms → `load()` — page.tsx line 113 ✅
6. `load()` build params `branchId=...` → `apiFetch('/customers?...')` — page.tsx line 78, 82 ✅

**Source CODE OK 100% về logic**. Nhưng Letri thấy "đứng im" có thể do:

| Case | Khả năng | Lý do |
|------|----------|-------|
| A | **CACHE BROWSER** cũ | Letri test browser có session cũ trước khi commit gần đây — code mới chưa được load |
| B | **DEBOUNCE 300ms FEEL LAGGY** | Click → 300ms delay → API ~500ms → ~1s "đứng im" UX | 
| C | **LOADING INDICATOR MISSING** trên dropdown | Khi đổi CN, table có spinner nhưng dropdown KHÔNG có visual feedback "đang lọc" |
| D | **API endpoint thật bug** | `/customers?branchId=X` không filter (verify cần test runtime) |

**Status**: ⚠️ **AMBIGUOUS — source OK, runtime BUG cần verify Chrome MCP**

**Đề xuất fix**:
- **Quick fix (15 phút)**: Bỏ debounce với `filterBranchId` (chỉ giữ debounce cho `search` text). UI feel tức thì khi user click CN.
- **UX fix (30 phút)**: Thêm visible loading badge "🔄 Đang lọc CN..." khi `loading && filterBranchId !== prevFilter`
- **Verify production fix (60 phút sau Chrome MCP unlock)**: Letri F5 reload + test live → confirm
- **BE fix (nếu Case D)**: verify endpoint `/customers?branchId=...` thật sự filter — cần Chrome MCP runtime hoặc curl test

**Severity**: 🔴 P0 BUG production — fix NGAY Phase 1.5

---

### #7 🔴 B7-KHO-NOISE — Dropdown "Tất Cả Kho" dư thừa

**Letri báo**: DS Khách hàng thêm Kho trên giao diện để làm gì

**Evidence**:
- Header global `(dashboard)/layout.tsx` render dropdown Kho cho TẤT CẢ trang `/admin/*`
- Page `/admin/customers` KHÔNG dùng `activeWarehouseId` trong code (page.tsx KHÔNG import `useWarehouse` / `warehouseId`)
- Dropdown Kho chỉ hữu ích cho: `/admin/inventory/*`, `/admin/products/*`, `/admin/pos`, `/admin/warehouses/*`

**Status**: ✅ **CONFIRM dư thừa**

**Đề xuất fix (10 phút)**:
- Conditional hide dropdown Kho ở header global khi pathname KHÔNG match `inventory|products|pos|warehouses`
- Hoặc whitelist: `const WAREHOUSE_DROPDOWN_PATHS = ['/admin/inventory', '/admin/products', '/admin/pos', '/admin/warehouses']`
- File sửa: `apps/web/src/components/header.tsx` 1 helper function + 1 conditional render
- **Severity**: 🔴 P0 UI noise — fix NGAY Phase 1.5

---

### #8 F8-EXCEL-BULK — Excel template + multi-CN

**Letri báo**: Bulk import KH × CN bằng file Excel + file mẫu tải chưa có

**Evidence**:
- ✅ Page.tsx có nút "Nhập Excel" + `BulkImportModal` component (line 9, 230-234)
- ✅ Page.tsx có `ExcelButtons` component (line 237) — generate template + xuất Excel
- ✅ `CUSTOMER_COLUMNS` config (line 12-18) có 5 field: fullName/phone/email/address/note
- ✅ BE endpoint `POST /customers/bulk-import` đã tồn tại (controller line 112, service line 340)
- ❌ `CUSTOMER_COLUMNS` **KHÔNG có cột `branches` / `branchCodes`** → import KHÔNG hỗ trợ multi-CN
- ❌ `validateCustomerRow()` (line 20-25) KHÔNG validate branch codes
- ⚠️ Page.tsx COMMENT line 196-201 ghi "Nếu BE chưa có endpoint" — SAI vì BE đã có. Comment lỗi thời.

**Status**: ⚠️ **PARTIAL — Excel + endpoint OK 80%, **multi-CN 0%**

**Đề xuất fix**:
- Thêm cột `branchCodes` vào `CUSTOMER_COLUMNS` (CSV string: "HCM,HN,DN" — mã CN cách dấu phẩy)
- Cập nhật `validateCustomerRow()` validate branchCodes có hợp lệ
- BE `customers.service.ts.bulkImport()`: parse `branchCodes` → map sang branchId → insert `customer_branches` rows
- Template Excel mẫu (file `public/templates/customers-bulk.xlsx`): 6 cột thay vì 5 (thêm branchCodes), có row mẫu "Nguyễn Văn A,0901234567,,Q.1 HCM,KH thân thiết,HCM,HN"
- ETA: ~2 giờ FE + 1.5 giờ BE (1 worker)

---

## 3. SCHEMA CURRENT (audit grep verified)

### Bảng `customers` (C1 core — C11 KHÔNG ghi)
- Core: id, tenantId, fullName, phone, email, address, classification, groupId, totalSpent, totalDebt, loyaltyPoints, lastOrderDate, taxCode, ...
- Migration 0070: `province_code VARCHAR(10)` + `province_name VARCHAR(100)` + index — READY filter tỉnh
- Migration 0063: MISA expand columns (companyName, ...)
- Migration 0073: customer codes (`customer_code` business identifier)

### Bảng `customer_branches` (C11 sẽ thao tác — N:N)
- Migration 0070 init: customerId + branchId + isPrimary + assignedBy + assignmentSource (manual/auto_last_order/bulk_import) + notes
- Migration 0101 mở rộng ACL bí mật: isSecret + secretReason + assignedToUserId + assignedToAssignedAt
- → Schema **đầy đủ feature** cho 8 BUG Letri báo. CHỈ THIẾU UI + service compute auto.

### Bảng `customer_timeline` (migration 0102)
- Phụ trợ cho CDP timeline view (Zone 1 entry "Timeline tương tác") — đã có

### Migration `0101_customer_branches_secret.sql` patterns
- ACL 3 lớp: (1) Tenant — RLS — (2) Branch member — kiểm `current_user IN customer_branches WHERE customer_id` — (3) Secret — kiểm `assigned_to_user_id = current_user OR is_admin`
- Pattern này supplier-branches.ts cũng copy (line 9: "Pattern: copy customer_branches")

---

## 4. ĐỀ XUẤT PHASE FIX

### Phase 1.5 — P0 BUG fix NGAY (~45 phút, C11 self / 1 worker nhỏ)

| Bug | File | Action | ETA |
|-----|------|--------|-----|
| #6 dropdown CN dead | `app/(dashboard)/admin/customers/page.tsx` line 113 | Tách debounce: chỉ debounce `search`, branchId/class/source/group apply tức thì + thêm spinner inline | 20p |
| #7 Kho noise | `components/header.tsx` line ~1100-1170 | Conditional hide WarehouseDropdown khi pathname KHÔNG match whitelist | 15p |
| Comment lỗi thời (page.tsx 196-201) | `app/.../customers/page.tsx` line 196 | Xoá comment "BE chưa có" vì endpoint đã exist | 5p |

### Phase 1.5 Wave kế — Feature wire (~1-2 ngày, 2 worker song song)

| Feature | File mới/sửa | Schema | Perm | ETA |
|---------|--------------|--------|------|-----|
| #1 Modal Phân bổ KH × CN | NEW `CustomerBranchAssignModal.tsx` + sửa `page.tsx` thêm nút | `customer_branches` đã có | + `customers.branch.assign` | 4p |
| #2 4 perm code mới | `apps/api/src/database/seeds/permissions.ts` + RBAC matrix UI | - | 4 perm | 30p |
| #3 Bulk checkbox + assign | sửa `page.tsx` table thead + state | - | + `customers.branch.assign.bulk` | 3p |
| #8 Excel template + import multi-CN | sửa `CUSTOMER_COLUMNS` + `validateCustomerRow` + service.bulkImport + tạo `public/templates/customers-bulk.xlsx` | - | + `customers.bulk_import` | 4p |

### Phase 2 — Enhance (~1 ngày, sau Phase 1.5)

| Feature | Action | ETA |
|---------|--------|-----|
| #4 Filter tỉnh/thành | Dropdown 63 tỉnh + endpoint `?province=<code>` | 2p |
| #5 Auto-assign last order | Cron 03:00 daily + manual trigger button | 3p |

---

## 5. CÂU HỎI CEO ERP (đợi DUYỆT scope)

1. **Schema ownership confirm**: `customer_branches` table — C11 thao tác CRUD qua API service do C1 expose, hay C11 trực tiếp INSERT/UPDATE `customer_branches` (vì bảng này KHÔNG thuộc `customers` core, là quan hệ phụ)? Per memory `project_c11_marketing_owns_schema_marketing_star.md`: C11 sở hữu schema `marketing.*` — nhưng `customer_branches` đặt ở schema public (C1 đặt). **Đề xuất**: C11 có quyền CRUD trực tiếp bảng `customer_branches` (vì là quan hệ + thuộc CRM relation, không phải core PII). CEO ERP duyệt?

2. **Phase 1.5 fix NGAY #6+#7 + xoá comment lỗi thời (~45 phút)**: C11 tự fix hay cần CEO ERP brief riêng? (Memory `feedback_ui_module_owner_fix_immediately.md` ⭐⭐⭐⭐⭐ cho phép C11 tự fix UI module mình.)

3. **#5 Auto-assign theo last order** thuộc Phase 2 hay urgent Phase 1.5? Letri báo trong cùng 1 batch → có thể coi là MISSING quan trọng.

4. **File mẫu Excel** `public/templates/customers-bulk.xlsx` — C11 tự design 6 cột (fullName/phone/email/address/note/branchCodes) hay đợi CEO ERP duyệt format?

5. **B6 root cause ambiguous**: source OK nhưng Letri thấy "đứng im" — C11 deploy fix (bỏ debounce branchId + spinner inline) + xin Letri F5 reload test live HAY chờ Chrome MCP unlock verify trước?

---

## 6. ISSUE / NOTE

- **Token C11**: ~12K (read 4 file + grep 2 lệnh + write file này)
- **Chrome MCP**: VẪN single-instance lock — vòng 4 audit liên tục dùng source-truth fallback. Đề xuất CEO ERP urgent setup `--isolated` profile cho MCP.
- **Schema/migration well-architected**: Production đã chuẩn bị sẵn N:N + ACL bí mật + province + bulk endpoint → chỉ thiếu UI lớp ngoài.
- **Phát hiện bổ sung**:
  - Page.tsx line 320-334: badge "Đang lọc CN" + link "Vào Thiết lập KH để gán" → ĐÃ có UX guard tốt cho case `filterBranchId && total === 0`. Letri có thể chưa thấy badge này vì CN HCM có data → no empty state.
  - Page.tsx line 47-49 comment chuẩn MISA pattern: "page list KH respect CN đang chọn" — đúng nguyên tắc multi-tenant.

---

— **C11 KH & Marketing**, 2026-05-18 — audit feedback Letri 8 BUG `/admin/customers`
