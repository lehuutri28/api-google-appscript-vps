---
id: ERP-005
title: LMS-ERP Integration - Thiết Kế Tích Hợp & Schema Mới
category: erp-howto
tags: [lms, integration, schema, migration, giao-an, chung-chi, hoc-phi, cashbook]
source: LMS-INTEGRATION-DESIGN.md
related: [SOP-008, SOP-009, ERP-001, ERP-002, BIZ-002]
embedding_ready: true
confidentiality: internal
---

# LMS-ERP Integration - Thiết Kế Tích Hợp & Schema Mới

Tích hợp LMS vào POS bằng cách tái sử dụng tối đa bảng hiện có và chỉ tạo 18 bảng mới với prefix `lms_`.

## Bảng Dùng Lại (Không Tạo Mới)

| LMS Sheet (GAS cũ) | POS Table hiện tại | Ghi chú |
|--------------------|--------------------|---------|
| NguoiDung | `users` | Auth JWT + bcrypt đã có |
| ChiNhanh | `branches` | 4 chi nhánh đã có |
| KhoaHoc | `courses` | 31 khóa đã có |
| GiaoVien | `hr_employee_profiles` | Thêm cột `isTeacher`, `teachingSubjects` |
| NguyenLieu | `products` (type=material) | Đã có |
| BanThanhPham | `products` (type=semi_finished) | Đã có |
| CongThuc/Recipe | `boms` + `bom_items` | BOM đã có |
| HocPhi/ThuChi | `cashbook_entries` | referenceType='tuition' |
| KhachHang | `customers` | Thêm `studentCode`, `enrollmentStatus` |
| TuVan | CRM module | crm.ts đã có |

## 18 Bảng Mới (`lms_*`)

```
lms_subjects          — Môn học (lý thuyết, thực hành, ...)
lms_semesters         — Đợt học / Kỳ học
lms_classes           — Lớp học (khóa + đợt + GV chính + phòng)
lms_class_students    — HV trong lớp (enrollment chi tiết)
lms_rooms             — Phòng học vật lý
lms_schedules         — Lịch học chi tiết từng buổi
lms_attendance        — Điểm danh HV từng buổi
lms_grades            — Bảng điểm (5 loại: miệng, 15p, 1 tiết, GK, CK)
lms_assignments       — Bài tập
lms_assignment_submissions — HV nộp bài + chấm điểm
lms_certificates      — Chứng chỉ
lms_curricula         — Giáo trình
lms_lessons           — Buổi học trong giáo trình
lms_lesson_slides     — Slide trình chiếu
lms_lesson_recipes    — Công thức liên kết buổi học
lms_teacher_classes   — Phân công GV dạy lớp
lms_tuition           — Học phí chi tiết (link cashbook)
lms_exams             — Quản lý thi
```

## Liên Kết Kiêm Nhiệm Quan Trọng

**GV = Nhân viên dạy học:**
- `hr_employee_profiles.isTeacher = true`
- GV điểm danh → tính vào HR daily_work (số buổi dạy)
- 1 người: vừa NV vừa GV, cùng 1 account

**HV = Khách hàng:**
- `customers.classification = 'student'`
- HV mua nguyên liệu tại POS → thấy trong lịch sử mua hàng
- CRM lead → chốt → customer → enrollment → học viên

**Thu học phí → Sổ quỹ:**
- Tạo `lms_tuition` record
- Auto tạo `cashbook_entries` (type='income', referenceType='tuition')
- Update `customer.totalSpent`

## Lịch Triển Khai

| Phase | Nội dung | Thời gian |
|-------|---------|-----------|
| 1 | Core LMS: HV, lớp, phòng, môn, đợt học | Tuần 2-3 T4 |
| 2 | Dạy học: lịch, điểm danh, GV | Tuần 3-4 T4 |
| 3 | Đánh giá: điểm, bài tập, thi | Tuần 1 T5 |
| 4 | Giáo trình, chứng chỉ, trình chiếu | Tuần 2 T5 |
| 5 | Học phí, dashboard KPI | Tuần 3 T5 |
| 6 | AI Agent (n8n workflows) | Tuần 4 T5 |
