# 📘 BRIEF C16 — QUẢN TRỊ HỆ THỐNG (Administration) — Phase 0 viết kiến trúc menu

**Từ**: CEO ERP
**Gửi**: C16 Administration (CEO con MỚI MỞ — Letri quyết 23:00 đêm 15/5/2026)
**Áp dụng**: session ngày 16/5/2026 (KHÔNG tối nay — anh đã nghỉ tay sau deploy lớn 22:30)
**ETA Phase 0**: 60 phút | 1 worker Sonnet

---

## 1. BỐI CẢNH MỞ C16

Sau khi 12 C hoàn thành đêm 15/5 + 2 Wave deploy SUCCESS, Letri quyết mở **C16 = Quản trị Hệ thống ERP**.

**Lý do**: Khu HỆ THỐNG → Quản trị hệ thống có ~14 entry quan trọng nhưng **vô chủ** (12 C hiện tại đều là business module). C13 đang lo Apps Script POS V4 cho anh Tuấn, KHÔNG nhập ERP. C15 lo WordPress nguyenlieuantoan.com.

→ **C16 = Administration** chính thức.

## 2. BOUNDED CONTEXT C16

| Việc | Ai làm |
|------|--------|
| Đa công ty + đa chi nhánh + CSDL + Phân bổ SP×CN + Danh sách kho | **C16 chính** |
| Tài khoản NV + Phân quyền chung (cross-module RBAC) | **C16 chính** |
| Quy trình duyệt + Phiếu duyệt + Workflow engine | **C16 chính** |
| Nhật ký bảo mật + Cảnh báo bảo mật + Service Tokens | **C16 chính** (cross-link C6 hạ tầng) |
| Thư viện Media + Danh mục Knowledge Base | **C16 chính** (cross-link C7 kiến thức) |

**KHÔNG đụng**:
- Hạ tầng VPS/Docker/Nginx/Monitoring (C6 owner)
- Phân quyền LMS riêng (C5 owner — Phase 3 RBAC)
- Phân quyền HR riêng (C9 owner)
- Apps Script POS V4 (C13 owner)

## 3. PHASE 0 — VIẾT WIKI KIẾN TRÚC MENU

**File đích**: `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/KIEN-TRUC-MENU-QUAN-TRI-HE-THONG-WECHA.md` v1.0

**Mẫu clone**: `wiki/KIEN-TRUC-MENU-LMS-WECHA.md` v2.0

### 5 ZONE × ~16 ENTRY

| Zone | Entry | Số |
|---|---|---|
| 🏢 **TỔ CHỨC** (đa công ty - đa chi nhánh) | Đơn vị / CSDL / Chi nhánh / Phân bổ SP × Chi nhánh / Danh sách kho | 5 |
| 👤 **TÀI KHOẢN & PHÂN QUYỀN** | Tài khoản NV / Vai trò chung / Phân quyền chi tiết (cross-module) | 3 |
| ✅ **LUỒNG DUYỆT** | Quy trình duyệt / Phiếu duyệt / Workflow duyệt | 3 |
| 🛡 **NHẬT KÝ & BẢO MẬT** | Nhật ký bảo mật (audit log viewer) / Cảnh báo bảo mật / Service Tokens (API key) | 3 |
| 📚 **NỘI DUNG HỆ THỐNG** | Thư viện Media / Danh mục Knowledge Base | 2 |

**Tổng**: 5+3+3+3+2 = **16 entry**.

## 4. ⚠️ LUẬT MỚI ÉP TỪ ĐÊM 15/5 (BẮT BUỘC ĐỌC TRƯỚC)

5 memory rule mới — C16 PHẢI đọc:

1. **`feedback_ceo_communicate_via_file_not_chat.md`** ⭐⭐⭐⭐⭐ — Báo qua FILE (TASK-LOG / ESCALATION / HANDOVER), KHÔNG qua chat tab
2. **`feedback_verify_production_before_wiki.md`** ⭐⭐⭐⭐⭐ — Chrome MCP audit production /admin/* TRƯỚC khi viết wiki (bài học C4 wiki v1.0 sai 74%)
3. **`feedback_ui_module_owner_fix_immediately.md`** ⭐⭐⭐⭐⭐ — UI module nào sai, C đó fix LUÔN, KHÔNG chờ Wave
4. **`feedback_marketing_no_pii_in_md.md`** ⭐⭐⭐⭐⭐ — CẤM paste SĐT/email/CCCD thật trong MD (PDPA NĐ 13/2023)
5. **`feedback_no_duplicate_sidebar_entries.md`** ⭐⭐⭐⭐⭐ — Module có sub-layout → sidebar chính CHỈ 1 entry root

## 5. AUDIT PRODUCTION TRƯỚC KHI VIẾT WIKI (BẮT BUỘC)

```
Chrome MCP audit /admin/* các trang sau (Letri đã login admin sẵn):
1. /admin/companies (Đơn vị)
2. /admin/databases (CSDL)
3. /admin/branches (Chi nhánh)
4. /admin/branches/products-allocation (Phân bổ SP × CN — C1 đã dời)
5. /admin/warehouses (Danh sách kho)
6. /admin/users (Tài khoản NV)
7. /admin/roles (Phân quyền chung)
8. /admin/approval-workflows (Workflow duyệt)
9. /admin/audit-logs (Nhật ký)
10. /admin/security-alerts (Cảnh báo)
11. /admin/service-tokens (API key — có branch feat/admin-service-tokens-ui tham khảo)
12. /admin/media (Thư viện)
13. /admin/kb (Knowledge Base)
14. /admin/settings (cấu hình)

→ Screenshot + ghi note + GAP table (production có / partial / chưa có / refactor)
→ Output: c16-administration/AUDIT-PRODUCTION-ADMINISTRATION-20260516.md
```

## 6. CẤU TRÚC WIKI (8 section bắt buộc)

```
1. Tổng quan (5 zone × 16 entry, vai trò Administration)
2. Mockup ASCII sub-layout
3. Chi tiết 5 zone (bảng: Tên / Path / Perm / Status / Cross-link C khác)
4. GAP 4 cấp (🟢/🟡/🔴/♻️)
5. Roadmap Phase 1-4
6. Permissions: ~16 perm code `system.<zone>.<page>.view`
7. CẤM đặc thù Administration:
   - KHÔNG paste data thật (user list, secret, token, audit log nội dung)
   - Mọi thao tác đụng RBAC PHẢI audit log immutable
   - Service Token rotate sau 90 ngày
   - Không hardcode 5 chi nhánh
8. Lịch sử thay đổi
```

## 7. PHỐI HỢP CROSS-MODULE

| C khác | Trao đổi |
|---|---|
| **C6 Hạ tầng** | C6 owner: VPS/Docker/Nginx/Monitoring. C16 owner: UI quản trị business (Đơn vị/CSDL/...). Audit log + Service Token CROSS: C6 cung cấp BE infra, C16 UI viewer |
| **C5 LMS Phase 3** | C5 đã có `lms_roles` / `lms_user_roles` / `lms_role_perms`. C16 build **cross-module RBAC** generic: bảng `system_roles` + `users_roles` + `role_permissions` (LMS là 1 case của hệ thống) |
| **C9 HR** | C9 owner: NV employee record. C16 owner: NV USER account (login + permission). 1 NV có 1 employee record + 0/1 user account |
| **C7 Knowledge** | C7 owner: Wiki nội dung. C16 owner: UI Quản lý KB entries (CMS). C7 cung cấp schema, C16 viết FE |

## 8. CẤM (chung mọi C tối nay)

- ❌ KHÔNG `git push`, KHÔNG `safe-deploy.sh`
- ❌ KHÔNG sửa `sidebar.tsx` chính (CEO ERP gộp)
- ❌ KHÔNG báo Letri trực tiếp — qua FILE
- ❌ KHÔNG đoán — audit production TRƯỚC
- ❌ KHÔNG paste data thật trong MD
- ❌ KHÔNG đụng folder của C khác

## 9. HANDOVER

1. 1 file audit: `c16-administration/AUDIT-PRODUCTION-ADMINISTRATION-20260516.md`
2. 1 file wiki: `wiki/KIEN-TRUC-MENU-QUAN-TRI-HE-THONG-WECHA.md` v1.0
3. Commit local: `docs(wiki): kiến trúc menu Quản trị Hệ thống v1.0 — 5 zone × 16 entry + audit production (C16)`
4. Dashboard: thêm row C16
5. Handover: `handovers/HANDOVER-C16-2026-05-16-NIGHT-{HHMM}.md`

ETA: 60-90 phút (audit 30 phút + wiki 30 phút + handover 15 phút).

---

**Phase 0 wiki + audit production. Phase 1 build sub-layout sau khi Letri duyệt v1.0.**

— CEO ERP, viết 23:00 đêm 15/5, áp dụng session 16/5
