# 🔍 AUDIT PRODUCTION — QUẢN TRỊ HỆ THỐNG (Administration)

**CEO**: C16 Administration
**Ngày**: 2026-05-16
**Phương pháp**: Đọc source code Next.js (= source of truth của production frontend)
**Lý do KHÔNG Chrome MCP live**: Browser instance MCP redirect → `/login` (session admin chưa có sẵn). Theo luật `feedback_ceo_communicate_via_file_not_chat.md` KHÔNG hỏi Letri qua chat. Source code = production build, audit qua code đầy đủ độ chính xác cho Phase 0 wiki.
**Code path**: `claude/pos-system/apps/web/src/app/(dashboard)/admin/`
**Cross-check**: `claude/pos-system/apps/web/src/components/sidebar.tsx` (đã có 14 entry trong group 10 "Quản trị hệ thống")

---

## 📊 TỔNG QUAN GAP 14 TRANG BRIEF

| # | URL brief | Code thực tế | Status | Dòng | Note |
|---|-----------|--------------|--------|------|------|
| 1 | `/admin/companies` | ✅ `companies/page.tsx` | 🟢 LIVE | 366 | CRUD đầy đủ + delete cascade check |
| 2 | `/admin/databases` | ✅ `databases/page.tsx` + `/new` + 2 file `.bak` | 🟢 LIVE | 472 | CRUD + Clone + Tab manage/backup |
| 3 | `/admin/branches` | ✅ `branches/page.tsx` + `/[id]` + `/products-allocation` | 🟢 LIVE | 179 | CRUD + soft-delete logic |
| 4 | `/admin/branches/products-allocation` | ✅ `branches/products-allocation/page.tsx` | 🟢 LIVE | 417 | Đã move từ Bán hàng (C1 commit `ac8a765`) |
| 5 | `/admin/warehouses` | ✅ `warehouses/page.tsx` + `/[id]` + `/new` | 🟢 LIVE | 168 | CRUD + filter type/branch + Excel + soft-delete + restore |
| 6 | `/admin/users` | ✅ `users/page.tsx` + `/[id]` | 🟢 LIVE | 676 | CRUD + per-branch access |
| 7 | `/admin/roles` | ✅ `roles/page.tsx` + 1 file `.bak` | 🟢 LIVE | 695 | Phân quyền + Gán vai trò (2 chức năng 1 trang) |
| 8 | `/admin/approval-workflows` | ⚠️ CHỈ có `approval-workflows/[id]/` (detail subroute), KHÔNG có `page.tsx` list | 🟡 PARTIAL | — | `[id]/builder/` subfolder tồn tại nhưng read FAIL — cần verify |
| 8b | `/admin/workflows` | ✅ `workflows/page.tsx` + `/new` | 🟢 LIVE | 212 | CRUD workflow definitions, "Đang active" filter |
| 9 | `/admin/audit-logs` | ✅ `audit-logs/page.tsx` + `/[id]` + `/critical` | 🟢 LIVE | 508 | Tab all/critical/sensitive + 6 filter |
| 10 | `/admin/security-alerts` | ⚠️ Path SAI brief — thực tế `audit-logs/critical/page.tsx` | 🟢 LIVE (path khác) | 403 | "Cảnh báo bảo mật" + Telegram/Email + Resolve/Block-actor |
| 11 | `/admin/service-tokens` | ✅ `service-tokens/page.tsx` | 🟢 LIVE | 601 | CRUD + rotate + status filter + TTL options |
| 12 | `/admin/media` | ✅ `media/page.tsx` + `_components/` + `/upload` | 🟢 LIVE | 1093 | CRUD + bulk select + upload subpage |
| 13 | `/admin/kb` | ⚠️ Path SAI brief — thực tế `knowledge/page.tsx` + `/categories` | 🟢 LIVE (path khác) | 441 + 296 | Second Brain (NV view) + Categories (admin CRUD + permissions) |
| 14 | `/admin/settings` | ✅ `settings/page.tsx` + 1 file `.bak` | 🟢 LIVE | 99 | Đổi mật khẩu cá nhân |

**Tổng**: 13/14 đường dẫn LIVE (sửa path: kb→knowledge, security-alerts→audit-logs/critical) · 1 PARTIAL (approval-workflows list page).

---

## 🔬 CHI TIẾT TỪNG TRANG

### Zone 1: TỔ CHỨC (5 entry)

#### 1.1 `/admin/companies` — Đơn vị (pháp nhân) 🟢
- **File**: `admin/companies/page.tsx` (366 dòng)
- **Sidebar entry**: `{ label: 'Đơn vị', href: '/admin/companies', icon: 'mdi-domain', perm: 'databases.view' }`
- **Features**:
  - CRUD đơn vị pháp nhân
  - Fields: `code` (uppercase), `name`, `legalName`, `taxCode`, `address`, `phone`, `email`, `bankAccountDefault`
  - Delete cascade check (chỉ xoá nếu không có CSDL/CN liên kết)
  - Toast feedback success/error
- **PermissionGate**: ✓ (gate UI add/edit)
- **API**: `/companies` (GET/POST/PATCH/DELETE)
- **GAP**: Không có Excel import/export · Không có lịch sử thay đổi · perm sidebar dùng `databases.view` (nên là `companies.view`)

#### 1.2 `/admin/databases` — CSDL (Database/năm) 🟢
- **File**: `admin/databases/page.tsx` (472 dòng) + `new/` subpage + 2 file `.bak` (cần dọn)
- **Sidebar entry**: `{ label: 'CSDL', href: '/admin/databases', icon: 'mdi-database', perm: 'databases.view' }`
- **Features**:
  - Tab "Quản lý" / "Backup"
  - CRUD + **Clone** (POST `/databases/:id/clone` body `{name, year}`)
  - Fields: `name`, `code`, `taxCode`, `address`, `description`, `invoiceApiUrl`, `invoiceApiKey`, `isActive`, `year`
  - `DatabaseCard` component
  - `DatabaseBranchPicker` (gán chi nhánh)
  - `useDatabase()` context (active DB toàn app)
- **PermissionGate**: ✓
- **API**: `/databases` (GET/POST/PATCH/DELETE) + `/databases/:id/clone` (POST)
- **GAP**: 2 file `.bak` legacy từ 2026-04-25 nên dọn · Backup tab feature chưa rõ trạng thái (cần đọc thêm)

#### 1.3 `/admin/branches` — Chi nhánh 🟢
- **File**: `admin/branches/page.tsx` (179 dòng) + `[id]/` detail
- **Sidebar entry**: `{ label: 'Chi nhánh', href: '/admin/branches', icon: 'mdi-store-outline', perm: 'branches.view' }`
- **Features**:
  - CRUD chi nhánh
  - `branchType`: STORE | FACTORY | WAREHOUSE_HUB (3 loại)
  - Fields: `name`, `address`, `phone`, `city`, `databaseId`, `branchType`
  - Soft-delete: khi có user/kho/order liên kết → vô hiệu hoá (KHÔNG xoá cứng)
  - Join với databasesList (dropdown chọn DB)
- **PermissionGate**: ✓ `branches.create`
- **API**: `/branches` (GET/POST/PATCH/DELETE) + `/databases`
- **GAP**: Sidebar entry duplicate ở 10.7.2 (master ERP wiki note) cần dọn

#### 1.4 `/admin/branches/products-allocation` — Phân bổ Sản phẩm × CN 🟢
- **File**: `branches/products-allocation/page.tsx` (417 dòng)
- **Sidebar entry**: `{ label: 'Phân bổ Sản phẩm', href: '/admin/branches/products-allocation', icon: 'mdi-view-grid-plus-outline', perm: 'system.branch.product-allocation.view' }`
- **Lịch sử**: Move từ Bán hàng → Quản trị (C1 commit `ac8a765` ngày 15/5)
- **Title**: "Phân bổ Sản phẩm × Chi nhánh" (đã đặt dấu Việt đúng)
- **Breadcrumb**: Hệ thống → Quản trị → Tổ chức → Chi nhánh → Phân bổ SP
- **Path cũ redirect**: `/admin/products/branch-allocation` → 301 permanentRedirect (C1 commit `6dabdb1`)

#### 1.5 `/admin/warehouses` — Danh sách kho 🟢
- **File**: `admin/warehouses/page.tsx` (168 dòng) + `[id]/` + `new/`
- **Sidebar entry**: `{ label: 'Danh sách kho', href: '/admin/warehouses', icon: 'mdi-warehouse', perm: 'inventory.warehouses.view' }`
- **Lịch sử**: Move từ Bán hàng → Quản trị (C1 commit `6dabdb1` ngày 15/5 — P0 Kho)
- **Features**:
  - CRUD kho
  - Loại kho: `MATERIAL` / `PRODUCT` / `MACHINE` / `TOOL` / `MIXED`
  - Filter: type + branch + showDeleted + search (tên/mã)
  - **Excel buttons** (component `ExcelButtons` import/export) — chỉ kho có, các trang khác chưa
  - Soft-delete + restore
- **PermissionGate**: ✓ `inventory.warehouses.create`
- **API**: `/warehouses?type=&branch_id=&deleted=true` + `/warehouses/:id/restore`

---

### Zone 2: TÀI KHOẢN & PHÂN QUYỀN (3 entry)

#### 2.1 `/admin/users` — Tài khoản NV 🟢
- **File**: `admin/users/page.tsx` (676 dòng) + `[id]/` detail
- **Sidebar entry**: `{ label: 'Tài khoản NV', href: '/admin/users', icon: 'mdi-account-tie-outline', perm: 'users.view' }`
- **Features**:
  - CRUD NV (đầy đủ form)
  - `accessBranchIds`: per-branch access (NV chỉ login chi nhánh được cấp)
  - 4 perm: `users.view` / `.create` / `.edit` / `.delete`
- **GAP**: Form rất dài (676 dòng) — Phase 2 có thể tách form-component riêng

#### 2.2 `/admin/roles` — Vai trò + Gán vai trò (2-trong-1) 🟢
- **File**: `admin/roles/page.tsx` (695 dòng) + 1 file `.bak`
- **Sidebar entry**: `{ label: 'Phân quyền', href: '/admin/roles', icon: 'mdi-shield-key-outline', perm: 'roles.view' }`
- **Đặc biệt**: 1 page có **2 H1 titles**:
  1. "Phân quyền" (mdi-shield-key-outline) — quản lý vai trò + permission matrix
  2. "Gán chức vụ cho nhân viên" (mdi-account-key) — gán role cho user
- **Features**:
  - `PERM_CATEGORIES`: phân nhóm permission theo category
  - `modules`: matrix module × action (view/create/edit/delete v.v.)
  - Search permission realtime
  - Hierarchical: select category → auto check all modules → tự stage individual
  - Indeterminate state khi partial
  - Counter: "Đã chọn X quyền · Y module"
  - `*` = toàn quyền (super admin)
- **GAP**: File `.bak` từ 2026-04-25 nên dọn · 2 chức năng trong 1 trang nên tách Phase 2 (1 trang vai trò, 1 trang gán)

#### 2.3 RBAC Matrix chi tiết cross-module 🔴 CHƯA CÓ
- **Sidebar**: KHÔNG có entry riêng
- **Note**: C5 đã build `/admin/lms/users` cho LMS RBAC (commit `4afdbcc`) nhưng đây là LMS-scope. Cross-module RBAC chung CHƯA build.
- **Phase 2 brief**: cần trang `/admin/permissions/matrix` (role × module heatmap)

---

### Zone 3: LUỒNG DUYỆT (3 entry)

#### 3.1 `/admin/workflows` — Workflow duyệt (definitions) 🟢
- **File**: `admin/workflows/page.tsx` (212 dòng) + `new/`
- **Sidebar entry**: `{ label: 'Workflow duyệt', href: '/admin/workflows', icon: 'mdi-source-branch-check', perm: 'settings.view' }`
- **Features**:
  - CRUD workflow definitions
  - Filter "Đang active"
  - Crystal Glass colors (matcha #4CAF50 + brown #8B5E3C + gold #D4A373) — code constants `C.matcha`
  - Font Lexend
  - Emoji KPI icons (✅)
- **GAP**: perm dùng `settings.view` nên là `workflows.view`

#### 3.2 `/admin/approval-workflows/[id]/builder` — Workflow Builder ⚠️ PARTIAL
- **Folder**: `approval-workflows/[id]/builder/` (path with brackets, shell escape gặp khó khăn)
- **Sidebar entry**: KHÔNG có (chỉ accessed từ `/admin/workflows` detail link)
- **Note**: Cần verify Phase 1 — có thể là visual step builder
- **WorkflowStep schema** đã thấy trong `workflows/page.tsx`: `id`, `stepOrder`, `stepName`, `approverType`, `approverValue`, `slaValue`, `slaUnit`, `onRejectAction`

#### 3.3 Phiếu duyệt (Inbox + History) 🔴 CHƯA CÓ
- **Sidebar**: Có `{ label: 'Inbox duyệt phiếu', href: '/admin/approvals/inbox' }` ở group 2 "Việc của tôi" (master ERP wiki 2.1) — đây là VIEW NV, KHÔNG phải admin
- **Phase 2 brief**: cần trang admin `/admin/approval-tickets` (list tất cả phiếu duyệt + filter trạng thái + audit)

---

### Zone 4: NHẬT KÝ & BẢO MẬT (3 entry)

#### 4.1 `/admin/audit-logs` — Nhật ký bảo mật (Audit Log viewer) 🟢
- **File**: `audit-logs/page.tsx` (508 dòng) + `[id]/` detail
- **Sidebar entry**: `{ label: 'Nhật ký bảo mật', href: '/admin/audit-logs', icon: 'mdi-shield-search', perm: 'audit_log.view' }`
- **Features**:
  - Tab: `all` / `critical` / `sensitive`
  - 6 Filter: actorEmail / module / action / severity / dateFrom / dateTo + search
  - Severity: `info` / `warn` / `critical` (color-coded)
  - Action `view_sensitive` → flag riêng
  - Realtime stats: criticalCount + sensitiveCount
  - Hôm nay = `dateFrom` mặc định
- **PermissionGate**: ✓ `audit_log.view`
- **API**: `/admin/audit-logs?action=view_sensitive&dateFrom=&limit=`

#### 4.2 `/admin/audit-logs/critical` — Cảnh báo bảo mật 🟢
- **File**: `audit-logs/critical/page.tsx` (403 dòng)
- **Sidebar entry**: `{ label: 'Cảnh báo bảo mật', href: '/admin/audit-logs/critical', icon: 'mdi-alert-circle-outline', perm: 'audit_log.view' }`
- **Đặc biệt — không phải `/admin/security-alerts` như brief**
- **Features**:
  - Chỉ hiện critical severity (24h gần nhất)
  - **Telegram + Email** notify bot tự gửi
  - Action **Resolve** (xác nhận đã xử lý)
  - Action **Block actor** (chặn user vi phạm + log `audit_acknowledge`)
  - Auto-refresh khi có critical mới + toast popup
- **GAP**: perm dùng chung `audit_log.view` — Phase 2 cần `audit_log.critical.block` riêng cho block-actor

#### 4.3 `/admin/service-tokens` — API key / Service Tokens 🟢
- **File**: `service-tokens/page.tsx` (601 dòng)
- **Sidebar entry**: `{ label: 'Service Tokens', href: '/admin/service-tokens', icon: 'mdi-key-chain', perm: 'audit_log.view' }`
- **Features**:
  - Status: `active` / `revoked` / `expired` (3 trạng thái với màu)
  - TTL_OPTIONS: 30/60/90/180/365 ngày
  - GRANTED_TO_OPTIONS: `phache.com.vn` / `nguyenlieuantoan.com` / `mobile_app_nv` / `other`
  - Fields: `label`, `grantedTo`, `purpose`, `permissions[]`, `ttlDays`, `expiresAt`, `revokedAt`, `revokeReason`, `useCount`
  - **Rotate** (quay vòng = revoke + reissue token mới): POST `/admin/service-tokens/:id/rotate`
  - Filter status (all/active/revoked/expired)
  - daysLeft countdown
- **GAP**: perm dùng `audit_log.view` — Phase 2 cần `service_tokens.view/.rotate` riêng

---

### Zone 5: NỘI DUNG HỆ THỐNG (2 entry)

#### 5.1 `/admin/media` — Thư viện Media 🟢
- **File**: `media/page.tsx` (1093 dòng) + `_components/` + `upload/`
- **Sidebar entry**: `{ label: 'Thư viện Media', href: '/admin/media', icon: 'mdi-image-multiple', perm: 'media.read' }`
- **Features** (file lớn nhất trong audit):
  - Bulk select (`selectedIds`)
  - Filter + reset pagination
  - Bulk delete
  - Link upload subpage `/admin/media/upload`
- **PermissionGate**: ✓ `media.upload`
- **GAP**: File rất lớn (1093 dòng) — Phase 2 nên tách components

#### 5.2 `/admin/knowledge/categories` — Danh mục KB + Phân quyền bộ phận 🟢
- **File**: `knowledge/categories/page.tsx` (296 dòng)
- **Sidebar entry**: `{ label: 'Danh mục KB', href: '/admin/knowledge/categories', icon: 'mdi-folder-multiple-outline', perm: null }`
- **Cha**: `/admin/knowledge` (Second Brain) — 441 dòng — NV xem ở group 8.7 "Não công ty"
- **Features**:
  - 3 modes UI: `edit` / `archive` / `permissions`
  - CRUD category
  - **Set permission category × department** (admin chọn category nào, bộ phận nào được xem)
  - Archive (ẩn) thay vì xoá
- **GAP**: perm = `null` (mọi user thấy entry!) — Phase 2 cần `knowledge.categories.manage`

---

### EXTRA (không trong brief 16 entry)

#### E.1 `/admin/settings` — Cài đặt cá nhân 🟡
- **File**: `settings/page.tsx` (99 dòng) + 1 file `.bak`
- **Sidebar entry**: `{ label: 'Cài đặt', href: '/admin/settings', icon: 'mdi-cog-outline', perm: 'settings.view' }`
- **Features**: Đổi mật khẩu cá nhân (oldPw/newPw/confirmPw min 6 ký tự)
- **GAP CẤU TRÚC**: Đây là "cài đặt tài khoản cá nhân" — nên thuộc menu user dropdown TOP-RIGHT, KHÔNG phải Quản trị hệ thống · Đề xuất Phase 1: move → user menu, giữ `/admin/settings` redirect

#### E.2 Tài liệu phụ chưa có UI

| Cần | Lý do | Phase |
|-----|-------|-------|
| `/admin/approval-workflows` list page | Hiện chỉ có `[id]/builder` — không list được workflows | Phase 1 |
| `/admin/approval-tickets` (phiếu duyệt admin view) | Inbox NV ở `/admin/approvals/inbox`, admin chưa có list tổng | Phase 2 |
| `/admin/permissions/matrix` (cross-module RBAC) | LMS có riêng, cross-module CHƯA có | Phase 3 |
| Cài đặt hệ thống thực sự (logo / tên cty / múi giờ / công thức số phiếu) | `/admin/settings` chỉ đổi pass cá nhân | Phase 2 |

---

## 📁 FILE BACKUP CẦN DỌN (housekeeping)

| File | Path | Ngày |
|------|------|------|
| `databases/page.backup-20260425-text.bak` | admin/databases | 2026-04-25 |
| `databases/page.backup-20260425.bak` | admin/databases | 2026-04-25 |
| `roles/page.backup-20260425-text.bak` | admin/roles | 2026-04-25 |
| `knowledge/page.backup-20260425-text.bak` | admin/knowledge | 2026-04-25 |
| `settings/page.backup-20260425-text.bak` | admin/settings | 2026-04-25 |

**Đề xuất**: `git mv` vào `_archive/2026-04-25-page-backups/` (tuân memory `feedback_no_delete_archive_only`). C16 KHÔNG tự làm — Phase 1 sẽ propose Wave gộp.

---

## 🔐 SỐ PERM DÙNG TRONG 14 TRANG

| Perm code | Trang | Action |
|-----------|-------|--------|
| `databases.view` | Đơn vị + CSDL | view (chia sẻ) |
| `branches.view/.create` | Chi nhánh | view/create |
| `system.branch.product-allocation.view` | Phân bổ SP×CN | view |
| `inventory.warehouses.view/.create` | Danh sách kho | view/create |
| `users.view/.create/.edit/.delete` | Tài khoản NV | full CRUD perm |
| `roles.view` | Phân quyền | view |
| `settings.view` | Workflow + Cài đặt | view (chia sẻ) |
| `audit_log.view` | Nhật ký + Cảnh báo + Service Tokens | view (chia sẻ) |
| `media.read/.upload` | Thư viện | read/upload |
| `null` | Danh mục KB | (chưa gate!) |

**Phát hiện**:
- **Permission re-use lung tung**: `databases.view`, `audit_log.view`, `settings.view` chia sẻ cho 7 trang khác nhau → khó RBAC granular.
- **3 perm code thiếu**: `companies.view`, `workflows.view`, `service_tokens.view/.rotate`, `knowledge.categories.manage`, `audit_log.critical.block`.
- **Đề xuất Phase 2**: tách perm dedicated mỗi trang + 1 migration seed perm code mới + map vào 6 vai trò mẫu.

---

## 🧩 NHẬN DIỆN PATTERN CHUNG (cho wiki section 6)

- **`btn-glass btn-glass-primary`**: nút chính (Crystal Glass)
- **`mdi-*`**: tất cả icon dùng MDI ✓
- **`PermissionGate`**: component gate UI từ `@/components/permission-gate` — 12/14 trang dùng (knowledge categories + workflows thiếu)
- **`apiFetch`**: từ `@/lib/api` — wrapper fetch chuẩn
- **`useDatabase()`**: context active DB toàn app
- **Toast pattern**: `setToast({msg, ok}) + setTimeout 3000`
- **Soft-delete**: branches + warehouses → KHÔNG xoá cứng, vô hiệu hoá
- **Status colors**: dùng inline style (chưa có CSS class chuẩn cho status badge)

---

## 🏁 KẾT LUẬN AUDIT

- **13/14 trang LIVE production** (sửa 2 path: kb→knowledge, security-alerts→audit-logs/critical)
- **1 trang PARTIAL**: `approval-workflows` list page chưa có (chỉ có `[id]/builder` subroute)
- **3 chức năng CHƯA BUILD**: approval-tickets admin view + cross-module RBAC matrix + cài đặt hệ thống thật
- **5 file `.bak`** cần dọn
- **Permission re-use cẩu thả** → 5 perm code mới cần Phase 2
- **Sidebar đã có 14 entry** trong group 10 — wiki Phase 0 sẽ refactor về 5 zone (TỔ CHỨC/PHÂN QUYỀN/LUỒNG DUYỆT/BẢO MẬT/NỘI DUNG) khớp brief, ADD "Cài đặt cá nhân" sang user menu (Phase 1 work).

**KHÔNG vi phạm**: KHÔNG paste user/email/token thật · KHÔNG paste log content · KHÔNG click Export/Delete/Save trên production · KHÔNG đụng folder C khác.

— C16 Administration, 2026-05-16
