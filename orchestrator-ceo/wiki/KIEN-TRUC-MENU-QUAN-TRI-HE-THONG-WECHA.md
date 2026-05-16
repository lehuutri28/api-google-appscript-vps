# 🛡️ KIẾN TRÚC MENU QUẢN TRỊ HỆ THỐNG WECHA — Sub-layout 5 ZONE × 16 ENTRY

**Phiên bản**: v1.0
**Ngày**: 2026-05-16
**Áp dụng cho**: `/admin/*` các trang quản trị (Administration)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục 10 "Quản trị hệ thống"
**Owner**: **C16 Administration** (CEO con mới mở 15/5/2026, kick-off 16/5)
**Audit nền**: [`AUDIT-PRODUCTION-ADMINISTRATION-20260516.md`](../ceos/c16-administration/AUDIT-PRODUCTION-ADMINISTRATION-20260516.md) — 13/14 trang LIVE source code Next.js (Letri đã login admin sẵn — verify qua source code thay vì Chrome MCP live do session redirect /login)

---

## 1. TỔNG QUAN

**Vai trò Administration trong ERP Wecha**:

> Administration là nơi chủ doanh nghiệp (Letri) + IT admin (≤2 NV) thiết lập **CƠ SỞ** cho mọi module nghiệp vụ — Đơn vị pháp nhân, CSDL/năm, Chi nhánh, Kho, Tài khoản NV, Phân quyền cross-module, Workflow duyệt, Bảo mật & Audit, Service Token cho 2 web đối tác, Media + KB phân quyền bộ phận.

**5 zone × 16 entry**:

| # | Zone | Số entry | Owner C khác (cross-link) |
|---|------|----------|---------------------------|
| 1 | 🏢 TỔ CHỨC (đa công ty - đa chi nhánh) | 5 | — |
| 2 | 👤 TÀI KHOẢN & PHÂN QUYỀN | 3 | C5 (LMS perm) / C9 (HR perm) |
| 3 | ✅ LUỒNG DUYỆT | 3 | C4 (phiếu TC) / C9 (phiếu HR) / C10 (phiếu SX) |
| 4 | 🛡 NHẬT KÝ & BẢO MẬT | 3 | C6 (hạ tầng) |
| 5 | 📚 NỘI DUNG HỆ THỐNG | 2 | C7 (KB content) |
| — | **TỔNG** | **16** | + 1 entry "Cài đặt cá nhân" move sang user menu (Phase 1) |

**Nguyên tắc**:
1. **Sidebar phụ DỌC** bên trong `/admin/*` các trang quản trị (sticky bên trái)
2. **5 zone divider** label uppercase mờ (gold #D4A373 alpha 0.4)
3. **MAX 5 zone** (đã tối ưu — KHÔNG mở rộng)
4. **MAX 5 entry/zone**
5. **Mỗi entry có `perm` RBAC + icon mdi + label tiếng Việt**
6. **Header context**: dropdown "CSDL đang dùng" + "Chi nhánh đang dùng" (đã có `useDatabase` context)
7. **Brand Crystal Glass**: matcha #4CAF50 + nâu #8B5E3C + gold #D4A373 + Be Vietnam Pro
8. **KHÔNG duplicate sidebar entry**: sidebar chính chỉ giữ 1 entry root "🛡️ Mở hệ Quản trị" → `/admin/companies` (default landing), 16 entry chi tiết ở sub-layout (luật `feedback_no_duplicate_sidebar_entries.md` ⭐⭐⭐⭐⭐)

---

## 2. MOCKUP ASCII SUB-LAYOUT

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Header chung ERP (logo Wecha + dropdown CSDL + Chi nhánh + user menu)        │
├─────────────────────────┬────────────────────────────────────────────────────┤
│ ← Quay menu ERP         │  [Breadcrumb] Hệ thống › Quản trị › <zone> › <page>│
│                         │                                                    │
│ ▒ TỔ CHỨC               │  [H1 trang]                                        │
│  🏢 Đơn vị              │                                                    │
│  💾 CSDL (DB/năm)       │  [Khu nội dung]                                    │
│  🏪 Chi nhánh           │                                                    │
│  🔀 Phân bổ SP × CN     │                                                    │
│  🏬 Danh sách kho       │                                                    │
│                         │                                                    │
│ ▒ TÀI KHOẢN & PHÂN QUYỀN│                                                    │
│  👤 Tài khoản NV        │                                                    │
│  🛡️ Vai trò chung       │                                                    │
│  🔐 Phân quyền chi tiết │                                                    │
│                         │                                                    │
│ ▒ LUỒNG DUYỆT           │                                                    │
│  🧩 Quy trình duyệt     │                                                    │
│  📨 Phiếu duyệt (admin) │                                                    │
│  🔧 Workflow Builder    │                                                    │
│                         │                                                    │
│ ▒ NHẬT KÝ & BẢO MẬT     │                                                    │
│  📋 Nhật ký bảo mật     │                                                    │
│  🚨 Cảnh báo bảo mật    │                                                    │
│  🔑 Service Tokens      │                                                    │
│                         │                                                    │
│ ▒ NỘI DUNG HỆ THỐNG     │                                                    │
│  🖼️ Thư viện Media      │                                                    │
│  📁 Danh mục KB         │                                                    │
└─────────────────────────┴────────────────────────────────────────────────────┘
```

**Pattern**:
- Bám đúng mẫu `LmsSidebar.tsx` (commit `f1b81a4` ngày 15/5 đã cài nút "← Quay menu ERP" + `pathname.startsWith('/admin/*')` để ẩn sidebar chính)
- File mới Phase 1: `apps/web/src/components/administration/AdminSidebar.tsx` + `AdminHeader.tsx` + `apps/web/src/contexts/administration-context.tsx`
- Layout mới Phase 1: `apps/web/src/app/(dashboard)/admin/_admin-layout/layout.tsx` (chú ý route group `(admin)` đã chiếm — sẽ thảo luận tên thư mục Phase 1)

---

## 3. CHI TIẾT 5 ZONE — BẢNG TRA CỨU

### Zone 1 — 🏢 TỔ CHỨC (5 entry)

| # | Tên | Path | Perm code | Status | Cross-link |
|---|-----|------|-----------|--------|------------|
| 1.1 | Đơn vị (pháp nhân) | `/admin/companies` | `companies.view` ⚠️ hiện dùng `databases.view` | 🟢 LIVE (366d) | C4 Tài chính (gắn đơn vị xuất MISA) |
| 1.2 | CSDL (Database/năm) | `/admin/databases` | `databases.view` | 🟢 LIVE (472d) + Clone + Backup tab | C4 (sổ kế toán per-year) / C10 (BOM per-DB) |
| 1.3 | Chi nhánh | `/admin/branches` | `branches.view/.create` | 🟢 LIVE (179d) + `[id]` | C1 (POS per-CN) / C5 (lớp học per-CN) / C9 (NV per-CN) |
| 1.4 | Phân bổ Sản phẩm × CN | `/admin/branches/products-allocation` | `system.branch.product-allocation.view` | 🟢 LIVE (417d) — C1 commit `ac8a765` move 15/5 | C1 (POS hiển thị SP theo CN) |
| 1.5 | Danh sách kho | `/admin/warehouses` | `inventory.warehouses.view/.create` | 🟢 LIVE (168d) + `[id]` + `new` | C1 (kho bán) / C10 (kho SX raw/wip/fg) |

**Đặc tả Zone 1**:
- Chi nhánh chỉ chứa thông tin định danh — **KHÔNG hardcode 5 chi nhánh** (memory rule)
- `branchType`: STORE | FACTORY | WAREHOUSE_HUB
- Kho `type`: MATERIAL | PRODUCT | MACHINE | TOOL | MIXED
- 5 chi nhánh thực tế Wecha: CT / DN / HN / HCM / NMVAT (riêng NMVAT là FACTORY)

---

### Zone 2 — 👤 TÀI KHOẢN & PHÂN QUYỀN (3 entry)

| # | Tên | Path | Perm code | Status | Cross-link |
|---|-----|------|-----------|--------|------------|
| 2.1 | Tài khoản NV | `/admin/users` | `users.view/.create/.edit/.delete` | 🟢 LIVE (676d) + `[id]` | C9 HR (employee record) — 1 NV = 1 employee + 0/1 user |
| 2.2 | Vai trò chung (Roles) + Gán NV | `/admin/roles` | `roles.view` | 🟢 LIVE (695d) — 2 H1 trong 1 page | C5 (LMS có `lms_roles` riêng — Phase 3) |
| 2.3 | Phân quyền chi tiết (RBAC Matrix cross-module) | `/admin/permissions/matrix` | `permissions.matrix.view` 🔴 chưa tồn tại | 🔴 CHƯA BUILD | C5 (đã có pattern `lms_role_perms` 33 perm — Phase 3 commit) |

**Đặc tả Zone 2**:
- `accessBranchIds`: NV có quyền vào những CN nào (per-branch access)
- `PERM_CATEGORIES` + `modules.actions`: structure hierarchical → search realtime
- `*` = toàn quyền super admin
- Phase 2: tách `/admin/roles` → 2 trang (`/admin/roles` definitions + `/admin/users/[id]/assign-role` gán)
- Phase 3: RBAC matrix cross-module dùng pattern `lms_role_perms` C5 (commit `8538e91`)

---

### Zone 3 — ✅ LUỒNG DUYỆT (3 entry)

| # | Tên | Path | Perm code | Status | Cross-link |
|---|-----|------|-----------|--------|------------|
| 3.1 | Quy trình duyệt (định nghĩa) | `/admin/workflows` | `workflows.view` ⚠️ hiện dùng `settings.view` | 🟢 LIVE (212d) + `new` | C4 (phiếu chi) / C9 (phiếu nghỉ) / C10 (phiếu xuất kho) — tất cả gọi workflow |
| 3.2 | Phiếu duyệt (admin xem tất cả) | `/admin/approval-tickets` | `approval_tickets.view` 🔴 chưa tồn tại | 🔴 CHƯA BUILD | NV xem ở `/admin/approvals/inbox` (group 2.1 master ERP) |
| 3.3 | Workflow Builder (visual step) | `/admin/approval-workflows/[id]/builder` | `workflows.builder.edit` 🟡 chưa rõ perm | 🟡 PARTIAL — folder tồn tại nhưng không có list parent | — |

**Đặc tả Zone 3**:
- Schema WorkflowStep: `stepOrder` / `stepName` / `approverType` / `approverValue` / `slaValue` + `slaUnit` / `onRejectAction`
- Phase 1: thêm list page `/admin/approval-workflows/page.tsx` (hiện chỉ có `[id]/builder`)
- Phase 2: build `/admin/approval-tickets` admin view (NV inbox đã có ở group 2.1)
- SLA escalation: định nghĩa step level → engine tự escalate khi quá hạn

---

### Zone 4 — 🛡 NHẬT KÝ & BẢO MẬT (3 entry)

| # | Tên | Path | Perm code | Status | Cross-link |
|---|-----|------|-----------|--------|------------|
| 4.1 | Nhật ký bảo mật (Audit log viewer) | `/admin/audit-logs` | `audit_log.view` | 🟢 LIVE (508d) + `[id]` | C6 (hạ tầng — ghi log) — append-only immutable |
| 4.2 | Cảnh báo bảo mật (Critical alerts) | `/admin/audit-logs/critical` ⚠️ KHÔNG phải `/admin/security-alerts` | `audit_log.view` + `audit_log.critical.block` 🟡 cần tách | 🟢 LIVE (403d) + Telegram + Email + Resolve + Block-actor | C6 (engine notify) |
| 4.3 | Service Tokens (API key) | `/admin/service-tokens` | `service_tokens.view/.rotate` 🟡 hiện dùng `audit_log.view` | 🟢 LIVE (601d) + rotate + 4 status filter | C12 (token `phache.com.vn`) / C15 (token `nguyenlieuantoan.com`) / mobile_app_nv |

**Đặc tả Zone 4**:
- Audit log severity: `info` / `warn` / `critical`
- Action `view_sensitive` flag riêng (PII / cost / formula access)
- Tab `all` / `critical` / `sensitive` + 6 filter (actor/module/action/severity/dateFrom/dateTo)
- Service token TTL: 30/60/90/180/365 ngày
- Service token rotate KHÔNG xoá — revoke + reissue → giữ audit trail
- 5 lớp bảo mật service token (C12 memory): JWT scope + HMAC + rate limit + Zod whitelist + output filter
- Cảnh báo critical: bot Telegram + Email auto-send → admin resolve/block-actor

---

### Zone 5 — 📚 NỘI DUNG HỆ THỐNG (2 entry)

| # | Tên | Path | Perm code | Status | Cross-link |
|---|-----|------|-----------|--------|------------|
| 5.1 | Thư viện Media (CMS asset) | `/admin/media` | `media.read/.upload` | 🟢 LIVE (1093d) + `_components` + `upload` | Mọi C cần upload ảnh/file (sản phẩm/lesson/khoá/SOP) |
| 5.2 | Danh mục Knowledge Base (admin set quyền) | `/admin/knowledge/categories` | `knowledge.categories.manage` 🟡 hiện perm = `null` (mọi user thấy!) | 🟢 LIVE (296d) — 3 modes edit/archive/permissions | C7 (KB content owner) — NV xem nội dung ở `/admin/knowledge` ("Não công ty" group 8.7 HR) |

**Đặc tả Zone 5**:
- Thư viện Media: bulk select + filter + upload subpage + delete cứng (có cảnh báo)
- Danh mục KB: admin tạo category → set quyền category nào → bộ phận nào được xem (Letri 9/5 chốt) → NV thấy "Não công ty" ở group 8.7 HR (chỉ category được phép)
- Trang `/admin/knowledge` chính (Second Brain — 441 dòng) thuộc nhóm 8.7 HR (NV view), KHÔNG nằm trong sub-layout Quản trị
- Phase 2: thêm gate `knowledge.categories.manage` cho entry 5.2 (hiện `perm: null`)

---

## 4. GAP 4 CẤP

| Cấp | Ý nghĩa | Số entry |
|-----|---------|----------|
| 🟢 LIVE — production OK | Trang đã có UI + API + perm gate cơ bản | **12/16** |
| 🟡 PARTIAL — cần refactor | UI tồn tại nhưng thiếu perm chuẩn / cấu trúc cần tách | **2/16** |
| 🔴 CHƯA BUILD | Trang/chức năng chưa có code | **2/16** |
| ♻️ REFACTOR — move sang module khác | — | 0 (chỉ có `/admin/settings` đề xuất move user menu) |

### Chi tiết 🟢 12 trang LIVE

1. Đơn vị / 2. CSDL / 3. Chi nhánh / 4. Phân bổ SP×CN / 5. Danh sách kho / 6. Tài khoản NV / 7. Vai trò chung / 8. Quy trình duyệt (workflows) / 9. Nhật ký bảo mật / 10. Cảnh báo bảo mật / 11. Service Tokens / 12. Thư viện Media + Danh mục KB

### Chi tiết 🟡 2 trang PARTIAL

| # | Trang | Vấn đề | Fix Phase |
|---|-------|--------|-----------|
| 1 | Workflow Builder `[id]/builder` | Không có list page parent · perm chưa rõ | Phase 1: thêm list + perm `workflows.builder.edit` |
| 2 | Danh mục KB | `perm: null` → mọi user thấy entry sidebar | Phase 1: thêm `knowledge.categories.manage` perm |

### Chi tiết 🔴 2 trang CHƯA BUILD

| # | Trang | Mô tả | Phase |
|---|-------|-------|-------|
| 1 | `/admin/approval-tickets` | Admin view tất cả phiếu duyệt cross-module (NV inbox đã có) | Phase 2 |
| 2 | `/admin/permissions/matrix` | Cross-module RBAC matrix (role × module heatmap) | Phase 3 |

### ♻️ Đề xuất move

| Entry | Hiện tại | Đề xuất | Lý do |
|-------|----------|---------|-------|
| Cài đặt cá nhân `/admin/settings` (99d — chỉ đổi password) | Sub-layout Quản trị | User dropdown TOP-RIGHT | Đây là cài đặt tài khoản cá nhân, KHÔNG phải quản trị hệ thống |

### File backup cần dọn (housekeeping)

5 file `.bak` từ 2026-04-25 cần `git mv → _archive/2026-04-25-page-backups/`:
- `databases/page.backup-20260425.bak` + `page.backup-20260425-text.bak`
- `roles/page.backup-20260425-text.bak`
- `knowledge/page.backup-20260425-text.bak`
- `settings/page.backup-20260425-text.bak`

(Tuân memory `feedback_no_delete_archive_only.md` — KHÔNG `rm`)

---

## 5. ROADMAP PHASE 1-4

### 🚀 Phase 1 — Sub-layout + Vệ sinh (1 session ~90 phút, sau khi Letri duyệt v1.0)

| Task | Chi tiết | Ai |
|------|----------|-----|
| Build sub-layout 5 zone | `AdminSidebar.tsx` 16 entry + `AdminHeader.tsx` + `administration-context.tsx` (copy pattern LmsSidebar) | C16 |
| Nút "← Quay menu ERP" | Tea-gold, top sidebar (copy pattern commit `f1b81a4` C5) | C16 |
| Sửa sidebar chính | Rút 14 entry group 10 → 1 entry root "🛡️ Mở hệ Quản trị" | **CEO ERP gộp** (KHÔNG C16 tự sửa) |
| Thêm list page `/admin/approval-workflows/page.tsx` | List workflows + link sang `[id]/builder` | C16 |
| Thêm perm gate `knowledge.categories.manage` cho entry 5.2 | Migration seed perm + update sidebar | C16 (BE) + CEO ERP merge migration |
| Move `/admin/settings` → user menu | Redirect path cũ; render user menu top-right | C16 |
| Dọn 5 file `.bak` | `git mv → _archive/2026-04-25-page-backups/` | C16 |

### 🛠 Phase 2 — Refactor + UX (2 session, ~3 ngày)

| Task | Chi tiết | Owner |
|------|----------|-------|
| Tách `/admin/roles` thành 2 trang | `/admin/roles` (definitions only) + `/admin/users/[id]/assign-role` (gán) | C16 |
| Build `/admin/approval-tickets` admin view | List phiếu duyệt cross-module + filter trạng thái + audit timeline | C16 |
| Tách perm code dedicated | `companies.view` (thay `databases.view`) + `workflows.view` (thay `settings.view`) + `service_tokens.view/.rotate` + `audit_log.critical.block` | C16 (migration + seed) |
| Cài đặt hệ thống thật ở `/admin/system-settings` | Logo cty + tên + múi giờ + công thức số phiếu + định dạng date/currency | C16 |
| Tách `media/page.tsx` (1093d) → components | Tree-view folder + grid view + detail panel | C16 |
| Thêm Excel import/export cho `/admin/companies` + `/admin/branches` | Pattern `ExcelButtons` (đã có ở warehouses) | C16 |

### 🔐 Phase 3 — RBAC Cross-module + Compliance (1 tuần)

| Task | Chi tiết | Owner |
|------|----------|-------|
| Build `/admin/permissions/matrix` | Heatmap role × module × action; toggle inline; bulk apply | C16 (FE) + C6 (BE schema) |
| Schema `system_roles` + `users_roles` + `role_permissions` (generic) | Pattern lấy từ C5 `lms_*` migration 0169 | C16 |
| Audit log enrichment | Thêm IP / User-Agent / Geo (nếu được) cho mọi audit | C6 (BE) + C16 (UI viewer) |
| Service Token rotation policy | Auto-rotate sau 90 ngày + email cảnh báo 7 ngày trước | C16 (BE) + C6 (cron) |
| Approval workflow SLA escalation | Engine tự escalate khi step quá hạn → cảnh báo critical | C16 (engine) |

### 🌐 Phase 4 — Đa công ty mở rộng + Audit chuyên sâu (tương lai)

| Task | Mô tả | Phụ thuộc |
|------|-------|----------|
| Đa-tenant đầy đủ | Tenant > Company > DB > Branch (hiện đã Company > DB > Branch, thêm Tenant cho franchise) | Strategic decision |
| Audit export Bộ Y tế / Thuế | Export audit log dạng PDF có chữ ký số | C4 (compliance) |
| SSO/OIDC | Login bằng Google Workspace / Microsoft 365 | C6 (infra) |
| 2FA bắt buộc cho admin | TOTP + recovery codes | C6 |
| Backup CSDL automated + restore | Cron snapshot DB/năm + UI restore | C6 |

---

## 6. PERMISSIONS — ~16 perm code

### Perm hiện có trong code (audit)

```
companies.view                          ⚠️ hiện share databases.view → tách Phase 2
databases.view
databases.create / .edit / .delete       (implied)
branches.view / .create / .edit / .delete
system.branch.product-allocation.view
inventory.warehouses.view / .create / .edit / .delete
users.view / .create / .edit / .delete
roles.view / .create / .edit
workflows.view                          ⚠️ hiện share settings.view → tách Phase 2
audit_log.view
media.read / .upload / .delete
```

### Perm mới Phase 1-3 (đề xuất)

```
companies.create / .edit / .delete                  (Phase 1 — tách khỏi databases.view)
workflows.create / .edit / .delete / .builder.edit  (Phase 1)
service_tokens.view / .create / .rotate / .revoke   (Phase 2 — tách khỏi audit_log.view)
audit_log.critical.block                            (Phase 2 — riêng cho block-actor)
knowledge.categories.view / .manage / .perm.assign  (Phase 1 — gate cho entry 5.2)
approval_tickets.view / .approve / .reject          (Phase 2 — admin view phiếu)
permissions.matrix.view / .edit                     (Phase 3)
system_settings.view / .edit                        (Phase 2 — `/admin/system-settings` mới)
```

### 6 vai trò mẫu hệ thống (Phase 3 RBAC)

| Role | Scope | Perm tổng |
|------|-------|-----------|
| `system_admin` | Toàn tenant | `*` (super) |
| `it_admin` | Toàn tenant | technical perm (users/roles/service_tokens/audit/backup) |
| `accountant_admin` | Per-DB | financial perm + audit `view_sensitive` cost |
| `branch_manager` | Per-branch | branch + users (per-branch) + reports per-branch |
| `hr_admin` | Toàn tenant | users + employees + payroll + audit HR scope |
| `viewer` | Per-branch | view-only (KHÔNG edit/delete/export) |

---

## 7. CẤM ĐẶC THÙ ADMINISTRATION

### 🚫 8 CẤM tuyệt đối

1. ❌ **CẤM paste data thật trong MD/chat/log**: user list (email/SĐT/CCCD), service token rõ, audit log content có PII (memory `feedback_marketing_no_pii_in_md.md` + `feedback_no_password_in_chat.md`)
2. ❌ **CẤM xoá audit log** — append-only immutable. Mọi xoá = cảnh báo critical + block actor
3. ❌ **CẤM rotate service token mà KHÔNG audit log** — phải log `actor` + `token_id` + `purpose` + `before_expires_at` + `after_expires_at`
4. ❌ **CẤM hardcode 5 chi nhánh** trong UI/seed/logic — luôn query từ DB qua `useDatabase()` + branch context (memory `feedback_no_hardcode_branches.md` — chung tất cả module)
5. ❌ **CẤM cho perm `*` (toàn quyền) lên user mới mà KHÔNG log critical** — chỉ cho `system_admin` + audit log severity `critical`
6. ❌ **CẤM bypass workflow duyệt** — kể cả admin tạo phiếu chi cao cấp PHẢI qua workflow (audit + chứng minh thẩm quyền)
7. ❌ **CẤM access category KB mà bộ phận chưa cấp quyền** — RBAC bộ phận × category enforce ở API (KHÔNG chỉ FE filter)
8. ❌ **CẤM tự sửa `sidebar.tsx` chính** — C16 chỉ sửa `AdminSidebar.tsx` sub-layout. Sidebar chính do CEO ERP gộp (luật 4 CẤM session tối)

### 🛡 Compliance + Tuân thủ

- **Audit log immutable**: append-only, KHÔNG cho UPDATE/DELETE. Storage WORM (write-once-read-many) — Phase 4 backup S3 Object Lock
- **Service Token rotate sau 90 ngày**: cron tự kiểm + email cảnh báo 7 ngày trước hết hạn (Phase 3)
- **PII access logging**: mọi đọc user list, employee record, audit log có PII → log `view_sensitive` action + alert nếu volume cao bất thường
- **NĐ 13/2023 PDPA**: pattern mask trong audit log viewer khi xem: SĐT `09•••567`, email `n***@gmail.com`, CCCD `079•••789` (memory `feedback_marketing_no_pii_in_md.md`)
- **Phải có 2FA cho admin** (Phase 4)
- **Disk usage check trước deploy** (memory `feedback_check_disk_before_deploy.md` — incident 15/5)

---

## 8. LỊCH SỬ THAY ĐỔI

| Phiên bản | Ngày | Tác giả | Thay đổi |
|-----------|------|---------|----------|
| v1.0 | 2026-05-16 | C16 Administration | Khởi tạo. 5 zone × 16 entry. 8 section đầy đủ. Audit 13/14 trang LIVE qua source code (verify production, đã sửa 2 path brief: `kb`→`knowledge`, `security-alerts`→`audit-logs/critical`). Cross-link với C4/C5/C6/C7/C9/C10/C12/C15. Phase 1-4 roadmap. ~16 perm code (Phase 1-3). 8 CẤM tuyệt đối. Kèm file audit `c16-administration/AUDIT-PRODUCTION-ADMINISTRATION-20260516.md`. |

---

## 📚 LIÊN KẾT

- **Cha** (master menu ERP): [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) v2.4 mục 10
- **Anh em** (cùng level sub-layout):
  - [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0 (mẫu)
  - [`KIEN-TRUC-MENU-TAI-CHINH-WECHA.md`](./KIEN-TRUC-MENU-TAI-CHINH-WECHA.md) (C4)
  - [`KIEN-TRUC-MENU-NHAN-SU-WECHA.md`](./KIEN-TRUC-MENU-NHAN-SU-WECHA.md) (C9)
  - [`KIEN-TRUC-MENU-MANUFACTURING-WECHA.md`](./KIEN-TRUC-MENU-MANUFACTURING-WECHA.md) (C10)
  - [`KIEN-TRUC-MENU-TICH-HOP-WECHA.md`](./KIEN-TRUC-MENU-TICH-HOP-WECHA.md) v1.1 (C2)
  - [`KIEN-TRUC-MENU-AI-WECHA.md`](./KIEN-TRUC-MENU-AI-WECHA.md) v1.0 (C3)
  - [`KIEN-TRUC-MENU-KHACH-HANG-MARKETING-WECHA.md`](./KIEN-TRUC-MENU-KHACH-HANG-MARKETING-WECHA.md) v1.1 (C11)
- **Luật**:
  - [`LUAT-CODE-VA-DEPLOY.md`](./LUAT-CODE-VA-DEPLOY.md) v1.1
  - [`LUAT-DIEU-PHOI-CEO-10-SESSION.md`](./LUAT-DIEU-PHOI-CEO-10-SESSION.md)
- **Memory liên quan**:
  - `feedback_ceo_communicate_via_file_not_chat.md` ⭐⭐⭐⭐⭐
  - `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐
  - `feedback_no_duplicate_sidebar_entries.md` ⭐⭐⭐⭐⭐
  - `feedback_marketing_no_pii_in_md.md` ⭐⭐⭐⭐⭐
  - `feedback_no_password_in_chat.md`
  - `project_endpoint_security_admin_device.md`

— **C16 Administration**, viết 16/5/2026 (kick-off ngày đầu sau khi mở C16 đêm 15/5)
