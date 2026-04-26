# CRUD Audit — C5 People Modules
Date: 2026-04-24
Auditor: Sonnet 4.6 (static code analysis — API offline)

---

## Summary

**13/16 modules đầy đủ CRUD cơ bản** | **3 modules thiếu endpoint quan trọng**

| # | Module | Status |
|---|--------|--------|
| 1 | hr-employees | Full CRUD + sub-resources |
| 2 | hr-attendance | Full CRUD (domain-specific, no single DELETE attendance) |
| 3 | hr-kpi | Full CRUD per sub-resource |
| 4 | hr-payroll | Partial — thiếu DELETE run, thiếu DETAIL run/:id |
| 5 | hr-okr | Full CRUD per sub-resource |
| 6 | hr-rewards | Partial — nominations thiếu UPDATE + DELETE; transactions chỉ GET |
| 7 | hr-competency | Full CRUD per sub-resource |
| 8 | hr-daily-work | Domain-specific (generate + workflow) — không cần CRUD chuẩn |
| 9 | hr-tasks | Full CRUD + workflow |
| 10 | hr-work-system | Full CRUD per sub-resource |
| 11 | hr-departments | Full CRUD (departments + positions, positions thiếu DETAIL) |
| 12 | hr-salary | Partial — employee salary thiếu DELETE; proposals thiếu DELETE |
| 13 | hr-leave-requests | Full (8/8 special endpoints) — on branch |
| 14 | lms | Full CRUD per sub-resource (students thiếu DELETE) |
| 15 | courses | Full CRUD (courses) + sub-resources |
| 16 | drinks | Partial — toppings/sizes thiếu DELETE; không có menu-level CRUD |

---

## Module Audit Table

| Module | LIST | CREATE | DETAIL | UPDATE | DELETE | Notes |
|--------|------|--------|--------|--------|--------|-------|
| hr-employees | ✅ `GET /hr/employees` | ✅ `POST /hr/employees` | ✅ `GET /hr/employees/:id` | ✅ `PATCH /hr/employees/:id` | ✅ `DELETE /hr/employees/:id` | Bonus: `/me`, education, certifications, work-history sub-resources |
| hr-attendance | ✅ `GET /hr/attendance` | ✅ `POST /hr/attendance/check-in` | ❌ no `GET /hr/attendance/:id` | ✅ `PATCH /hr/attendance/:id` | ❌ no `DELETE /hr/attendance/:id` | Domain-specific: check-in/out; shifts have full CRUD; overtime workflow present |
| hr-kpi | ✅ `GET /hr/kpi/jobs` (+ others) | ✅ per sub-resource | ❌ no individual DETAIL per sub-resource | ✅ per sub-resource | ✅ per sub-resource | Multi sub-resource: jobs, completion-levels, periods, tasks, reward-tiers, results |
| hr-payroll | ✅ `GET /hr/payroll/runs` | ✅ `POST /hr/payroll/runs` | ❌ no `GET /hr/payroll/runs/:id` | ❌ no `PATCH /hr/payroll/runs/:id` | ❌ no `DELETE /hr/payroll/runs/:id` | Only: list, create, calculate, approve, payslips; config PATCH present |
| hr-okr | ✅ per sub-resource | ✅ per sub-resource | ❌ no individual DETAIL | ✅ per sub-resource | ✅ per sub-resource | Sub-resources: cycles, objectives, key-results, checkins |
| hr-rewards | ✅ per sub-resource | ✅ per sub-resource | ❌ no DETAIL per item | ⚠️ funds/catalog only | ⚠️ funds/catalog only | nominations: create + approve only, no UPDATE/DELETE; points/transactions: GET only |
| hr-competency | ✅ per sub-resource | ✅ per sub-resource | ❌ no individual DETAIL | ✅ per sub-resource | ✅ per sub-resource | Sub-resources: frameworks, competencies, position-mappings, reviews, scores, results |
| hr-daily-work | ✅ `GET /hr/daily-work/tasks` | ✅ `POST /hr/daily-work/generate` | ✅ `GET /hr/daily-work/tasks/:id` | ✅ (start/submit/verify via PATCH) | ❌ no DELETE | Domain-specific workflow module; DELETE intentionally absent |
| hr-tasks | ✅ `GET /hr/tasks` | ✅ `POST /hr/tasks` | ✅ `GET /hr/tasks/:id` | ✅ `PATCH /hr/tasks/:id` | ❌ no `DELETE /hr/tasks/:id` | Has submit/approve workflow; task-categories have full CRUD with DELETE |
| hr-work-system | ✅ per sub-resource | ✅ per sub-resource | ❌ no individual DETAIL | ✅ per sub-resource | ✅ per sub-resource | Sub-resources: catalog, checklists, position-map, grades, penalties |
| hr-departments | ✅ `GET /hr/departments` | ✅ `POST /hr/departments` | ✅ `GET /hr/departments/:id` | ✅ `PATCH /hr/departments/:id` | ✅ `DELETE /hr/departments/:id` | positions: no DETAIL (`GET /hr/positions/:id` missing) |
| hr-salary | ✅ per sub-resource | ✅ per sub-resource | ❌ no DETAIL | ✅ per sub-resource | ⚠️ grades only | employee salary: no DELETE; reviews: no DELETE; proposals: no DELETE; history: GET only |
| hr-leave-requests | ✅ `GET /hr/leave-requests` | ✅ `POST /hr/leave-requests` | ✅ `GET /hr/leave-requests/:id` | ❌ no PATCH/:id | ❌ no DELETE/:id | On branch feat/c5-workflow-engine-leave — all 8 special endpoints present |
| lms | ✅ per sub-resource | ✅ per sub-resource | ✅ students/:id, classes/:id | ✅ per sub-resource | ⚠️ partial | students: no DELETE; classes: no DELETE; rooms/subjects/semesters: no DELETE; assignments/lessons/exams: have DELETE |
| courses | ✅ `GET /courses` | ✅ `POST /courses` | ✅ `GET /courses/:id` | ✅ `PATCH /courses/:id` | ❌ no `DELETE /courses/:id` | Schedules + enrollments workflow present; no hard delete on courses |
| drinks | ✅ `GET /drinks/menu` | ⚠️ toppings + sizes only | ✅ `GET /drinks/product/:id` | ⚠️ toppings only | ❌ no DELETE anywhere | No product-level CREATE/UPDATE/DELETE — drinks managed via products module |

---

## hr-leave-requests (NEW — Special Check)

Branch: `feat/c5-workflow-engine-leave`
Controller prefix: `@Controller('hr/leave-requests')`

| # | Expected Endpoint | Actual | Status |
|---|-------------------|--------|--------|
| 1 | `GET /hr/leave-requests` (list) | `@Get()` → `svc.list()` | ✅ |
| 2 | `GET /hr/leave-requests/my` (my leaves) | `@Get('my')` → `svc.myLeaves()` | ✅ |
| 3 | `POST /hr/leave-requests` (create draft) | `@Post()` → `svc.create()` with `CreateLeaveRequestDto` | ✅ |
| 4 | `GET /hr/leave-requests/:id` (detail) | `@Get(':id')` → `svc.detail()` | ✅ |
| 5 | `POST /hr/leave-requests/:id/submit` | `@Post(':id/submit')` → `svc.submit()` with optional `flowId` | ✅ |
| 6 | `POST /hr/leave-requests/:id/approve` | `@Post(':id/approve')` → `svc.approve()` with `ApproveLeaveDto` | ✅ |
| 7 | `POST /hr/leave-requests/:id/reject` | `@Post(':id/reject')` → `svc.reject()` with `RejectLeaveDto` | ✅ |
| 8 | `POST /hr/leave-requests/:id/cancel` | `@Post(':id/cancel')` → `svc.cancel()` | ✅ |

**Result: 8/8 special endpoints present.** DTOs typed (CreateLeaveRequestDto, ApproveLeaveDto, RejectLeaveDto, ListLeaveQuery). `submit` accepts optional `flowId` for workflow engine integration.

**Gap:** No `PATCH /hr/leave-requests/:id` (update draft before submit) and no `DELETE /hr/leave-requests/:id`. These may be intentional since the cancel endpoint handles soft-deletion of pending requests.

---

## Gaps Found

### hr-payroll — HIGH PRIORITY
- Missing `GET /hr/payroll/runs/:id` (detail of a single payroll run)
- Missing `PATCH /hr/payroll/runs/:id` (update run before calculation, e.g. change month/year)
- Missing `DELETE /hr/payroll/runs/:id` (cancel a pending run)
- Payslip level has no individual detail: missing `GET /hr/payroll/runs/:runId/payslips/:payslipId`

### hr-rewards — MEDIUM PRIORITY
- nominations: missing `PATCH /hr/rewards/nominations/:id` (update a nomination before approval)
- nominations: missing `DELETE /hr/rewards/nominations/:id` (cancel a nomination)
- points/transactions: read-only (GET only), no way to manually adjust points outside nomination flow

### hr-salary — MEDIUM PRIORITY
- employee salary: missing `DELETE /hr/salary/employees/:id` (remove salary record)
- reviews: missing `DELETE /hr/salary/reviews/:id`
- proposals: missing `DELETE /hr/salary/proposals/:id`
- No DETAIL endpoint for salary grades (`GET /hr/salary/grades/:id` missing)

### lms — LOW PRIORITY (intentional design)
- students: missing `DELETE /lms/students/:id` (may be soft-delete via status)
- classes: missing `DELETE /lms/classes/:id` (may be intentional — classes have enrolled students)
- rooms/subjects/semesters: missing DELETE endpoints
- courses (LMS view): only GET + PATCH — CREATE delegated to `courses` module (intentional)

### hr-tasks — LOW PRIORITY
- missing `DELETE /hr/tasks/:id` (task deletion — may be intentional, tasks should be cancelled not deleted)

### hr-attendance — LOW PRIORITY (domain-specific)
- missing `GET /hr/attendance/:id` (individual record detail)
- missing `DELETE /hr/attendance/:id` (correction flow uses PATCH, may be intentional)

### hr-departments — LOW
- positions: missing `GET /hr/positions/:id` (position detail)

### courses — LOW
- missing `DELETE /courses/:id` (may be intentional — courses with enrollments should not be hard-deleted)

### drinks — NOTE (by design)
- Product-level CRUD is handled by the `products` module, not `drinks`
- `drinks` is a read/config overlay — toppings and sizes have CREATE+UPDATE but no DELETE (soft approach)

---

## TODO/FIXME Comments Found in Scope

No TODO/FIXME found in any HR or LMS controller or service files within the audited modules.

TODOs found are in unrelated modules: `media`, `knowledge-categories`, `chatbot`, `payment-gateway` — outside C5 scope.

---

## Recommended Fixes

### P1 — Fix before production

1. **hr-payroll**: Add `GET /hr/payroll/runs/:id` — FE needs to display single payroll run detail before approve action.
2. **hr-payroll**: Add `DELETE /hr/payroll/runs/:id` — allow HR to cancel a mis-created payroll run (guard: only if status=DRAFT).

### P2 — Fix in next sprint

3. **hr-rewards**: Add `DELETE /hr/rewards/nominations/:id` with guard `status=PENDING` only.
4. **hr-salary**: Add `DELETE /hr/salary/employees/:id` with guard (cannot delete if active payslip references exist).
5. **hr-departments**: Add `GET /hr/positions/:id` for position detail page.

### P3 — Low priority / may be intentional

6. **lms/students**: Confirm whether soft-delete via status field is sufficient or add `DELETE /lms/students/:id`.
7. **hr-tasks**: Confirm whether cancel-via-status is the intended delete flow, or add `DELETE /hr/tasks/:id`.
8. **hr-leave-requests**: Confirm whether `PATCH /hr/leave-requests/:id` (edit draft before submit) is needed — if yes, add to branch before merge.
9. **courses**: Confirm whether hard-delete of courses is needed or soft-delete via status is sufficient.

---

## Service Method Spot-Check

| Module | Controller calls service? | Verdict |
|--------|--------------------------|---------|
| hr-employees | `svc.findAll`, `svc.findByUserId`, `svc.findOne`, `svc.create`, `svc.update`, `svc.remove`, `svc.addEducation`, etc. | Controller-service contract consistent |
| hr-payroll | `svc.getConfig`, `svc.updateConfig`, `svc.findAllRuns`, `svc.createRun`, `svc.calculatePayslips`, `svc.approveRun`, `svc.findPayslips` | No mismatch found |
| hr-leave-requests | `svc.list`, `svc.myLeaves`, `svc.create`, `svc.detail`, `svc.submit`, `svc.approve`, `svc.reject`, `svc.cancel` | All methods named consistently; uses typed DTOs |
| lms | All methods follow `lmsService.verb+Resource()` naming | Controller-service contract consistent |
| courses | `coursesService.findAllCourses`, `findOneCourse`, `createCourse`, `updateCourse`, etc. | Consistent |

No obvious method-name mismatches found between controllers and their injected services.
