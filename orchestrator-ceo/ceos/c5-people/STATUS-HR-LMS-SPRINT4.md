# STATUS — HR & LMS Sprint 4 — C5 People & Ecosystem
**Updated:** 2026-04-23
**C5 Session:** C5-HR-LMS-SPRINT4-001

---

## AUDIT-PRE-CODE Findings (10 steps ✅)

| Step | Item | Kết quả |
|------|------|---------|
| 1 | Git root | `/Users/letri/Projects/erp-project/claude/pos-system/` |
| 2 | Branch làm việc | Tạo 2 branch mới từ `main` |
| 3 | Branches available | main, fix/c1-sprint3-leftover-bug-qa-017, sprint4/warehouse-hierarchy, feat/c2-mediapicker-products-courses, feature/c10-phase1-worker-b-boms-orders |
| 4 | Modified/untracked | apps/web/tsconfig.tsbuildinfo (auto-gen, bỏ qua); chatbot-rag/, manufacturing/ untracked FE |
| 5 | warehouses.warehouseType | ✅ CÓ SẴN `varchar(50)` trong databases.ts — hỗ trợ PROD_MACHINE, RETAIL_TRADE; cần add TRAINING |
| 6 | LMS training tables | ❌ CHƯA CÓ — training_materials, training_stock, training_semi_finished chưa tồn tại |
| 7 | HR onboarding | ❌ CHƯA CÓ — hr_onboarding_* tables không tồn tại |
| 8 | Latest migration | `0035b_n8n_readonly_user.sql` → next = `0036_*` |
| 9 | ANTIGRAV-001 LMS patch | ✅ Draft có sẵn tại antigravity-queue/drafts/ANTIGRAV-001-PATCH-LMS-20260421.md (37 lms.training.* + 15 marketing.*) |
| 10 | ORM pattern | Drizzle ORM + manual SQL migration; IF NOT EXISTS pattern; tenantId required |

---

## HR Modules — Status hiện tại

| Module | Folder | Tables | Status |
|--------|--------|--------|--------|
| hr-attendance | modules/hr-attendance | hr_attendance_records | ✅ Done (Sprint 3) |
| hr-competency | modules/hr-competency | hr_competency_* | ✅ Done |
| hr-daily-work | modules/hr-daily-work | hr_daily_work_logs | ✅ Done |
| hr-departments | modules/hr-departments | hr_departments, hr_positions | ✅ Done |
| hr-employees | modules/hr-employees | hr_employee_profiles, hr_employee_education, hr_employee_certifications, hr_employee_work_history | ✅ Done |
| hr-kpi | modules/hr-kpi | hr_kpi_* | ✅ Done |
| hr-okr | modules/hr-okr | hr_okr_* | ✅ Done |
| hr-payroll | modules/hr-payroll | hr_payroll_* | ✅ Done |
| hr-rewards | modules/hr-rewards | hr_rewards_* | ✅ Done |
| hr-salary | modules/hr-salary | hr_salary_* | ✅ Done |
| hr-tasks | modules/hr-tasks | hr_task_assignments | ✅ Done |
| hr-work-system | modules/hr-work-system | hr_work_schedules | ✅ Done |
| **hr-onboarding** | **modules/hr-onboarding** | **hr_onboarding_*** | **❌ CHƯA CÓ — Sprint 4 P0** |

---

## LMS Modules — Status hiện tại

| Feature | Tables | Status |
|---------|--------|--------|
| Subjects (môn học) | lms_subjects | ✅ Done |
| Semesters (đợt học) | lms_semesters | ✅ Done |
| Rooms (phòng học) | lms_rooms | ✅ Done |
| Classes (lớp học) | lms_classes, lms_class_students, lms_teacher_classes | ✅ Done |
| Schedules (lịch học) | lms_schedules | ✅ Done |
| Attendance (điểm danh) | lms_attendance | ✅ Done |
| Grades (điểm số) | lms_grades | ✅ Done |
| Exams (kiểm tra) | lms_exams | ✅ Done |
| Assignments (bài tập) | lms_assignments, lms_assignment_submissions | ✅ Done |
| Certificates (chứng chỉ) | lms_certificates | ✅ Done |
| Curricula (giáo trình) | lms_curricula, lms_lessons, lms_lesson_slides | ✅ Done |
| Tuition (học phí) | lms_tuition | ✅ Done |
| BOM mở rộng | boms.bom_type, boms.lesson_id, boms.parent_bom_id | ✅ Done (migration 0027) |
| **Training Warehouse** | **lms_training_materials, lms_training_stock, lms_training_semi_finished, lms_training_transfer_requests** | **❌ CHƯA CÓ — Sprint 4 P0** |

---

## Sprint 4 P0 — 2 Items

### P0-A: LMS Training Warehouse
**Branch:** `feat/c5-lms-training-warehouse`
**Migration:** `0036_lms_training_warehouse.sql`
**Schema file:** `apps/api/src/database/schema/lms-training.ts`

**Tables cần tạo:**
1. `lms_training_materials` — Kho nguyên liệu dạy học (TRN-xxx)
2. `lms_training_stock` — Tồn kho training per warehouse
3. `lms_training_semi_finished` — Bán thành phẩm dạy học (TRN-SF-xxx)
4. `lms_training_semi_finished_stock` — Tồn kho BTP training
5. `lms_training_transfer_requests` — Phiếu chuyển kho training (approval workflow)

**Warehouse update:**
- `warehouses.warehouseType` comment update: thêm 'TRAINING' vào documented values
- Không cần ALTER TABLE (column đã có)

**Permissions:** 37 lms.training.* (theo ANTIGRAV-001 patch draft)

---

### P0-B: HR Onboarding Wizard 8 Bước
**Branch:** `feat/c5-hr-onboarding-wizard`
**Migration:** `0037_hr_onboarding_wizard.sql`
**Schema file:** `apps/api/src/database/schema/hr-onboarding.ts`

**8 bước wizard:**
| Step | Code | Tên bước |
|------|------|---------|
| 1 | BASIC_INFO | Thông tin cá nhân (hoàn thành hrEmployeeProfile) |
| 2 | CONTRACT | Hợp đồng lao động |
| 3 | EQUIPMENT | Thiết bị & đồng phục |
| 4 | SYSTEM_ACCESS | Tài khoản hệ thống & phân quyền |
| 5 | TRAINING_PLAN | Kế hoạch đào tạo (link LMS) |
| 6 | BUDDY_ASSIGN | Nhân viên kèm cặp (mentor) |
| 7 | POLICY_SIGN | Ký chính sách công ty |
| 8 | REVIEW_30D | Đặt lịch review 30 ngày |

**Tables cần tạo:**
1. `hr_onboarding_templates` — Template wizard (configurable per role/department)
2. `hr_onboarding_template_steps` — 8 bước trong template
3. `hr_onboarding_sessions` — Instance per nhân viên mới
4. `hr_onboarding_step_progress` — Progress từng bước của nhân viên

---

## Workers Dispatched

| Worker | Branch | ETA | Status |
|--------|--------|-----|--------|
| worker-sonnet (P0-A) | feat/c5-lms-training-warehouse | 45m | 🔄 Dispatched |
| worker-sonnet (P0-B) | feat/c5-hr-onboarding-wizard | 45m | 🔄 Dispatched |

---

## Next Steps (sau khi workers xong)
1. [ ] Review code từ 2 workers
2. [ ] Test migration locally: `psql` apply + check tables exist
3. [ ] Report kết quả lên TASK_LOG.md [C5-010 KẾT_QUẢ]
4. [ ] Dispatch ANTIGRAV-001 lms.training.* permissions → Opus → C1 merge
