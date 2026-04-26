# C9 UI Bug Queue — 2026-04-21
Auditor: C9 UX-AUDITOR | Source: DOM Audit (Playwright) + Haiku CRUD Audit

---

## Bug Queue Master List

| Bug ID | Severity | Trang | Issue | Source | Assigned | Fix Effort | Status |
|--------|----------|-------|-------|--------|----------|-----------|--------|
| BUG-UI-001 | **P0** | `/admin/warehouses` | Actions column rỗng — không có Edit, không có Delete (chỉ có VAT toggle) | Haiku + DOM | C1 | S (<1 ngày) | OPEN |
| BUG-UI-002 | **P0** | `/admin/branches` | Grid card có Edit nhưng không có Delete button | Haiku + DOM | C1 | S (<1 ngày) | OPEN |
| BUG-UI-003 | **P0** | `/admin/hr/departments` | 2 bảng (Phòng ban + Chức danh) có Edit icon nhưng không có Delete | Haiku + DOM | C5 | S (<1 ngày) | OPEN |
| BUG-UX-020 | **P0** | `/pos/materials` | Trang standalone POS — không có nút Home/Back, không có sidebar. Người dùng bị trapped | UX Rule #6 | UI-1 | S (<1 ngày) | OPEN (known) |
| BUG-UI-004 | **P1** | `/admin/roles` | List roles + edit view có, nhưng không có Delete role button | Haiku + DOM | C1 | S (<1 ngày) | OPEN |
| BUG-UI-005 | **P1** | `/admin/wiki` | API error khi load trang — toàn bộ nội dung knowledge base không hiển thị | DOM | C6-platform | XS (debug ≤2h) | OPEN |
| BUG-UI-006 | **P1** | `/admin/monitoring` | API error khi load trang — observability dashboard trắng hoàn toàn | DOM | C6-platform | XS (debug ≤2h) | OPEN |
| BUG-UI-007 | **P2** | Tất cả trang list | Sort cột bảng không có — không thể sắp xếp theo tên/ngày/số liệu | DOM global | UI-1 | M (2-3 ngày) | OPEN |
| BUG-UI-008 | **P2** | Tất cả trang list | Bulk action thiếu hoàn toàn — không có checkbox select + batch delete/export | DOM global | UI-1 | M (3-4 ngày) | OPEN |
| BUG-UI-009 | **P2** | Hầu hết trang | Export button có nhưng Import Excel/CSV hoàn toàn thiếu | DOM global | Module owner | M per module | OPEN |
| BUG-QA-017 | **P2** | Multiple | Inline font-size remnant (partially fixed) | Previous session | UI-1 | S (review) | PARTIAL |

---

## Chi tiết Bug P0

### BUG-UI-001 — /admin/warehouses: Actions rỗng

**Mô tả**: Bảng danh sách kho hàng có cột "Actions" nhưng chỉ render VAT toggle. Cả nút Edit lẫn Delete đều không tồn tại trong DOM.

**Tác động**: Admin không thể cập nhật thông tin kho (địa chỉ, tên, công suất) và không thể xóa kho không còn hoạt động. Dữ liệu kho sai sẽ ảnh hưởng trực tiếp inventory tracking.

**Root cause gợi ý**: Component `WarehouseActions` có thể chưa render `EditButton`/`DeleteButton`, hoặc điều kiện PermissionGate đang block silent.

**Fix**: Thêm Edit button mở modal form + Delete button với confirm dialog. Bọc PermissionGate với permission `warehouse:update` và `warehouse:delete`.

---

### BUG-UI-002 — /admin/branches: Missing Delete

**Mô tả**: Grid card layout cho chi nhánh có nút Edit per card. Delete button hoàn toàn vắng mặt.

**Tác động**: Chi nhánh đóng cửa không thể xóa — làm ô nhiễm dropdown chọn chi nhánh ở các module khác (inventory, HR assignment, báo cáo).

**Fix**: Thêm Delete button (icon trash) per card với confirm modal "Xóa chi nhánh [tên]? Thao tác này không thể hoàn tác."

---

### BUG-UI-003 — /admin/hr/departments: Missing Delete (2 tables)

**Mô tả**: Trang HR Departments có 2 bảng: "Phòng ban" và "Chức danh". Cả 2 bảng có Edit icon nhưng không có Delete.

**Tác động**: Không xóa được phòng ban bị giải thể hay chức danh lỗi thời — tích lũy noise trong dropdown nhân viên.

**Fix**: Thêm Delete icon per row trong cả 2 table. Permission: `department:delete`, `title:delete`.

---

### BUG-UX-020 — /pos/materials: No escape hatch (KNOWN)

**Mô tả**: Trang POS Materials là standalone page không có sidebar navigation. Không có nút Back, không có logo link về home, không có hamburger menu.

**Tác động**: Người dùng (thường là nhân viên bán hàng không rành IT) bị kẹt trong trang nếu vào nhầm. Phải biết nhấn nút back của browser.

**Fix**: Thêm nút "← Về trang chủ" hoặc icon Home ở góc trên trái. Không cần sidebar đầy đủ.

---

## Chi tiết Bug P1

### BUG-UI-004 — /admin/roles: Missing Delete role

**Mô tả**: Trang RBAC Roles có list view + edit form nhưng không có nút xóa role.

**Tác động**: Role rác (test role, role cũ) tích lũy — làm khó quản lý phân quyền, tăng risk assign nhầm role.

**Fix**: Thêm Delete button với guard: không cho xóa role đang được gán cho ≥1 user (hiển thị lỗi "Role đang được sử dụng bởi X người dùng").

---

### BUG-UI-005 — /admin/wiki: API error on load

**Mô tả**: Trang Knowledge Base Wiki trả về API error ngay khi load. Không có nội dung hiển thị.

**Tác động**: Toàn bộ SOP, tài liệu nội bộ, công thức sản phẩm không truy cập được.

**Debug checklist**:
- Kiểm tra network tab: endpoint `/api/wiki/*` trả về status code gì?
- Kiểm tra NestJS service wiki: có đang chạy không?
- Kiểm tra CORS config nếu wiki là service riêng

---

### BUG-UI-006 — /admin/monitoring: API error on load

**Mô tả**: Observability dashboard trắng hoàn toàn, API error khi load.

**Tác động**: Team không thể theo dõi system health, alert, log — mù trước vấn đề production.

**Debug checklist**:
- Kiểm tra endpoint monitoring/metrics
- Xác nhận service Prometheus/Grafana hoặc custom monitoring service còn chạy

---

## Chi tiết Bug P2 (Global)

### BUG-UI-007 — Sort cột bảng thiếu toàn cục

**Trang ảnh hưởng**: Tất cả trang có dạng table (com-products, com-orders, hr-employees, mfg-inventory, fin-cashbook, v.v.)

**Pattern fix**: Thêm `sortable` prop vào component `<DataTable>` hoặc `<Table>`. Implement server-side sort với query param `?sort=name&order=asc`.

---

### BUG-UI-008 — Bulk action thiếu toàn cục

**Trang ảnh hưởng**: Tất cả trang list

**Pattern fix**: Thêm checkbox column vào table. Footer sticky "X items selected" + action buttons (Xóa / Export / Đổi trạng thái). Cần PermissionGate per action.

---

### BUG-UI-009 — Import thiếu trên hầu hết trang

**Trang ưu tiên import nhất**: com-products, hr-employees, mfg-inventory, fin-cashbook

**Pattern fix**: Thêm nút "Import Excel" cạnh "Export Excel". Upload file → validate → preview mapping → confirm import. Template Excel download theo chuẩn từng module.

---

## Quick Wins — Fix trong < 30 phút mỗi cái

| Bug ID | Trang | Fix cụ thể | Thời gian ước tính |
|--------|-------|-----------|-------------------|
| BUG-UI-001 | /admin/warehouses | Uncomment hoặc thêm `<EditButton>` và `<DeleteButton>` vào `WarehouseActionsCell` | 15-20 phút |
| BUG-UI-002 | /admin/branches | Thêm Delete button vào `BranchCard` component | 15-20 phút |
| BUG-UI-003 | /admin/hr/departments | Thêm Delete icon row cho cả 2 table trong `DepartmentsPage` | 20-30 phút |
| BUG-UI-004 | /admin/roles | Thêm Delete button vào `RoleListItem` với guard check users | 20-30 phút |
| BUG-UX-020 | /pos/materials | Thêm `<BackButton href="/">← Trang chủ</BackButton>` vào header | 10 phút |
| BUG-UI-005/006 | wiki + monitoring | Kiểm tra endpoint trong DevTools → fix URL hoặc khởi lại service | ≤ 2 giờ (debug) |

**Tổng P0+P1 quick wins**: ~ 1.5-2 ngày dev để clear hết 6 bug trên.

---

## Phân loại theo team

| Team | Bug IDs | Tổng |
|------|---------|------|
| C1 (Admin/RBAC/Warehouse) | BUG-UI-001, BUG-UI-002, BUG-UI-004 | 3 |
| C5 (HR) | BUG-UI-003 | 1 |
| C6-platform (API/Infra) | BUG-UI-005, BUG-UI-006 | 2 |
| UI-1 (Global UI) | BUG-UX-020, BUG-UI-007, BUG-UI-008 | 3 |
| Module owners (all) | BUG-UI-009 | N/A — distributed |
| UI-1 (follow-up) | BUG-QA-017 | 1 |

---

*Generated by C9 UX-AUDITOR | Model: Claude Sonnet 4.6 | 2026-04-21*
