---
id: SOP-008a
title: LMS Khách Hàng (Passion Link) — Đào Tạo External
category: operations
tags: [lms, passion-link, khach-hang, external, khoa-hoc, hoc-phi, customer_lms]
source: project_training_two_systems.md, 01-PROJECT-OVERVIEW.md
related: [SOP-008b, SOP-009, ERP-005, BIZ-002, RCP-001]
embedding_ready: true
confidentiality: internal
system: customer-lms
permission_namespace: customer_lms.*
---

# LMS Khách Hàng (Passion Link) — Đào Tạo External

**Hệ thống này dành cho học viên BÊN NGOÀI** — những người mua khóa học F&B của Passion Link School để học nghề mở quán. Đây là nguồn doanh thu chính (~30M đ/khóa).

> ⚠️ KHÔNG nhầm với HR Training (đào tạo nhân viên nội bộ Wecha) — xem SOP-008b

## Mục Tiêu Nghiệp Vụ

- Bán khóa học F&B (pha chế, mở quán, barista, trà sữa, kem, chè...)
- Quản lý học viên từ tư vấn → ghi danh → học → cấp chứng chỉ
- Funnel alumni: học viên sau khi tốt nghiệp → tiềm năng mua ERP + nguyên liệu (Customer 360)

## 18 Modules LMS Khách Hàng

| Module | URL | Vai trò truy cập |
|--------|-----|-----------------|
| Dashboard LMS | `/admin/customer-lms/dashboard` | ADMIN, BRANCH_ADMIN |
| Khóa học | `/admin/customer-lms/courses` | ADMIN, BRANCH_ADMIN |
| Đợt học | `/admin/customer-lms/cohorts` | ADMIN |
| Lớp học | `/admin/customer-lms/classes` | ADMIN, BRANCH_ADMIN, TEACHER |
| Xếp khóa | `/admin/customer-lms/enrollments` | ADMIN, BRANCH_ADMIN |
| Học viên | `/admin/customer-lms/students` | ADMIN, BRANCH_ADMIN, CONSULTANT |
| Môn học | `/admin/customer-lms/subjects` | ADMIN |
| Giáo viên | `/admin/customer-lms/teachers` | ADMIN, BRANCH_ADMIN |
| Tư vấn viên | `/admin/customer-lms/consultants` | ADMIN, BRANCH_ADMIN |
| Xếp lịch | `/admin/customer-lms/schedule` | ADMIN, BRANCH_ADMIN |
| Phòng học | `/admin/customer-lms/rooms` | ADMIN, BRANCH_ADMIN |
| Điểm danh | `/admin/customer-lms/attendance` | TEACHER, ADMIN |
| Bảng điểm | `/admin/customer-lms/grades` | TEACHER, ADMIN |
| Điểm bài tập | `/admin/customer-lms/homework` | TEACHER, ADMIN |
| Calendar | `/admin/customer-lms/calendar` | ALL |
| Quản lý thi | `/admin/customer-lms/exams` | ADMIN, TEACHER |
| Cấp chứng chỉ | `/admin/customer-lms/certificates/issue` | ADMIN |
| Chứng chỉ | `/admin/customer-lms/certificates` | ADMIN, BRANCH_ADMIN |

## Quy Trình Ghi Danh Học Viên

1. Tư vấn viên tạo lead trong CRM → học viên tiềm năng
2. Học viên đồng ý → chọn khóa học + đợt học + lớp
3. Tạo enrollment: `POST /api/customer-lms/enrollments`
4. Thu học phí → ghi vào `cashbook_entries` (doanh thu, không phải COGS)
5. Học viên học đủ buổi → thi → cấp chứng chỉ

## Data Entities (TÁCH BIỆT với HR Training)

```
customer_courses        ← khóa học bán cho khách (≠ staff_training_programs)
customer_cohorts        ← đợt học external (≠ staff_training_sessions)
learners                ← học viên = khách hàng (≠ employees)
enrollments             ← ghi danh
tuition_fees            ← học phí (doanh thu)
certificates            ← chứng chỉ public (ĐƯỢC CÔNG NHẬN)
student_consultations   ← lịch sử tư vấn
```

## Permission Namespace

Dùng `customer_lms.*` (25 permissions) — KHÔNG dùng `hr_training.*`

Tích hợp: → C1 Commerce (checkout) → Customer 360 (funnel alumni) → Zalo OA (khai giảng) → C4 Finance (học phí → doanh thu)
