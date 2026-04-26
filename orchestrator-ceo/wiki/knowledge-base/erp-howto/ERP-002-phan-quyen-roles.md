---
id: ERP-002
title: Phân Quyền RBAC - Roles, Scopes & Permissions
category: erp-howto
tags: [RBAC, phan-quyen, roles, permissions, scope, bao-mat, JWT]
source: 01-PROJECT-OVERVIEW.md
related: [ERP-001, SOP-001]
embedding_ready: true
confidentiality: internal
---

# Phân Quyền RBAC - Roles, Scopes & Permissions

Hệ thống RBAC 3 cấp: Tổng → Chi nhánh → Quyền chức năng. Có 126 quyền trên 25 modules, hỗ trợ wildcard `*` và `module.*`.

## Cấu Trúc DB Phân Quyền

```
tenants → users → userRoles (userId, roleId, branchId, scope)
                     ↓
                 roles (permissions JSONB)
```

- `userRoles.scope`: `all` (không lọc) hoặc `branch` (lọc theo chi nhánh).
- `roles.permissions`: mảng JSON các permission code.

## 5 Roles Cơ Bản (LMS)

| Role | Scope | Quyền hạn |
|------|-------|-----------|
| **ADMIN** | ALL | Toàn quyền, quản lý RBAC, users, chi nhánh |
| **BRANCH_ADMIN** | OWN (theo Chi Nhánh) | Quản lý chi nhánh mình, xem tài chính CN |
| **CONSULTANT** | OWN_STUDENTS (theo LienKetTV) | Xem HV của mình, dashboard doanh số cá nhân |
| **TEACHER** | CLASS (theo PhanQuyenGV) | Điểm danh, nhập điểm, bài tập — lớp được phân công |
| **STUDENT** | SELF | Xem hồ sơ, điểm, lịch học của bản thân |

## Guards & Middleware

```
JwtAuthGuard   → Xác thực token
PermissionsGuard → Kiểm tra permission code
BranchGuard    → Lọc data theo branchId
```

Mọi API endpoint bắt buộc qua middleware RBAC — không thể bypass qua console.

## LMS Permissions (38 quyền mới)

```
lms.dashboard.view
lms.students.view / create / update / delete
lms.classes.view / create / update / delete
lms.schedules.view / create / update
lms.attendance.view / create / update
lms.grades.view / create / update
lms.assignments.view / create / update
lms.certificates.view / create / approve
lms.curricula.view / create / update
lms.rooms.view / create / update
lms.tuition.view / create / update
lms.exams.view / create / update
lms.reports.view / export
```

## Nguyên Tắc Bảo Mật RBAC

1. **Backend always validates** — ẩn menu ở UI chỉ là UX, không phải bảo mật thực.
2. **Principle of least privilege** — chỉ cấp quyền tối thiểu cần thiết.
3. **Audit log** — mọi action quan trọng ghi `{ user, action, resource, before, after, timestamp }`.
4. **Soft delete chỉ** — không xóa vĩnh viễn dữ liệu tài chính, chỉ đổi trạng thái `deleted_at`.

## Tạo User Mới

Khi tạo nhân viên/giáo viên/học viên trong hệ thống, `upsertNguoiDungForProfile()` tự động tạo/cập nhật tài khoản user. Admin không cần làm thủ công.
