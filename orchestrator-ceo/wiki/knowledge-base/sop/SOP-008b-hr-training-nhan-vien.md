---
id: SOP-008b
title: HR Training (Nhân Viên Nội Bộ) — Đào Tạo Internal
category: operations
tags: [hr-training, nhan-vien, internal, onboarding, skill, KPI, hr_training]
source: project_training_two_systems.md
related: [SOP-008a, SOP-006, ERP-002]
embedding_ready: true
confidentiality: internal
system: hr-training
permission_namespace: hr_training.*
---

# HR Training (Nhân Viên Nội Bộ) — Đào Tạo Internal

**Hệ thống này dành cho nhân viên Wecha** — onboarding, nâng skill, compliance training. Đây là CHI PHÍ HR nội bộ, không bán ra ngoài.

> ⚠️ KHÔNG nhầm với LMS Khách hàng (Passion Link) — xem SOP-008a

## Mục Tiêu Nghiệp Vụ

- Onboarding nhân viên mới (tuần 1-2 đào tạo quy trình)
- Nâng skill định kỳ (vệ sinh an toàn thực phẩm, pha chế chuẩn hóa)
- Compliance training (HACCP, quy định nội bộ)
- Liên kết với KPI → lương: hoàn thành khóa → bonus rule

## 5 Modules HR Training

| Module | URL | Vai trò truy cập |
|--------|-----|-----------------|
| Khóa đào tạo nội bộ | `/admin/hr-training/programs` | ADMIN, HR_ADMIN |
| Lịch học nội bộ | `/admin/hr-training/sessions` | ADMIN, HR_ADMIN, MANAGER |
| Học viên (= nhân viên) | `/admin/hr-training/participants` | HR_ADMIN, MANAGER |
| Skill Matrix / Certification | `/admin/hr-training/skills` | ADMIN, HR_ADMIN |
| Liên kết KPI/Payroll | `/admin/hr-training/kpi-link` | ADMIN |

## Menu Tree (Sprint 4 — sửa trùng)

Hiện tại menu bị trùng — Sprint 4 sẽ refactor:

```
📚 Đào tạo
  ├── 🎓 Khách hàng (Passion Link)  ← SOP-008a
  │    └── [18 modules]
  └── 👔 Nhân viên (HR Training)   ← đây
       ├── Khóa đào tạo nội bộ
       ├── Lịch học nội bộ
       ├── Học viên (staff-scope)
       ├── Skill matrix / Certification
       └── Liên kết KPI/Payroll
```

**Bỏ**: `Vận hành > DMS > Khoá học` — DMS không nên chứa training.

## Data Entities (TÁCH BIỆT với LMS Khách hàng)

```
staff_training_programs  ← chương trình đào tạo nội bộ (≠ customer_courses)
staff_training_sessions  ← buổi học (≠ customer_cohorts)
employees                ← học viên = nhân viên (≠ learners/khách)
staff_skills             ← kỹ năng nhân viên
staff_certifications     ← chứng chỉ nội bộ (không công nhận ra ngoài)
competency_matrix        ← ma trận năng lực
```

## Permission Namespace

Dùng `hr_training.*` (19 permissions) — KHÔNG dùng `customer_lms.*`

Tích hợp: → HR Employees (học viên = nhân viên) → KPI/Competency (skill → metric) → Payroll (hoàn thành → bonus) → Career path (promotion dependency)

## Lưu Ý Quan Trọng

- KHÔNG dùng chung bảng `courses` hay `students` giữa 2 hệ
- KHÔNG dùng chung permission namespace
- URL paths phải khác nhau: `/admin/customer-lms/*` vs `/admin/hr-training/*`
- Breadcrumb rõ ràng: "Đào tạo > Nhân viên > Khóa đào tạo"
