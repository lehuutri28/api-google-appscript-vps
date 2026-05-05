# ADR-0029: LMS Workflow Automation — Passion Link Training Pipeline

**Status:** PROPOSED
**Date:** 2026-05-04
**Author:** Worker Sonnet 4.6 (audit) — đề xuất lên C14 Opus Max QA review
**Stakeholder:** Letri (GV chính, 15 năm — Passion Link since 2009)
**Linked ADRs:** ADR-0011 (Mobile App NV), ADR-0028 (PWA Customer App), ADR-0013 (course-deposits Phase 1)

---

## 1. Bối cảnh

### 1.1 Business context

Passion Link là brand đào tạo pha chế của Vua An Toàn Group, hoạt động từ 2009. Letri là giảng viên chính. Hệ thống hiện tại quản lý thủ công qua Zalo/sheet.

**45 khoá học** (theo course_price_info.xlsx), ví dụ:
- Tổng Hợp Thương Hiệu: 30M sau promo
- Trà Sữa Đặc Sản: 69M
- Format: 2 buổi/ngày × 3h = 6h/ngày; Incubator ~120h ~10 tuần

**Workflow Letri yêu cầu (4/5/2026 14:30):**

> "Tư vấn → chốt lớp → xếp lớp học chung → điểm danh → nếu đồng ý thi cho thi cấp CHỨNG CHỈ ĐÀO TẠO có điểm + xếp loại. Nếu không thi cấp CHỨNG CHỈ HOÀN THÀNH KHOÁ HỌC."

### 1.2 Audit hệ LMS hiện tại — đối chiếu 7 bước workflow

| Bước | Tính năng | Schema | Controller | Service | Trạng thái | Gap |
|------|-----------|--------|------------|---------|------------|-----|
| 1. Tư vấn (lead) | Không có bảng consultation riêng | customers.enrollmentStatus có 'interested' | POST /lms/students | findCrmStudents | **MISSING** | Không có source tracking FB/Zalo/web/walk-in, không có consultant_id, không có pipeline stage rõ |
| 2. Chốt lớp + đặt cọc | course_deposits (migration 0103) | courseDeposits + enrollments | Không có /lms/enrollments POST | enrollStudent (class-based) | **PARTIAL** | course_deposits có sẵn nhưng không có endpoint "convert consultation → enrollment + deposit" |
| 3. Xếp lớp học chung | lmsClasses + lmsClassStudents | lms.ts:56-88 | POST /lms/classes/:id/enroll | enrollStudent | **EXISTS** | Thiếu auto-assign khi paid_full, thiếu cohort_code pattern K2026-05-001 |
| 4. Điểm danh | lmsAttendance + lmsSchedules | lms.ts:108-121 | POST /lms/attendance/bulk | bulkAttendance | **EXISTS** | Đủ dùng. Thiếu late_minutes (chỉ có checkInTime string), thiếu mobile-friendly endpoint per-lesson |
| 5. Hỏi đồng ý thi | Không có | N/A | Không có | Không có | **MISSING** | Không có decision_poll, không có Zalo/email trigger |
| 6a. Nếu YES — Thi | lmsExams + lmsGrades | lms.ts:150-168, 123-137 | POST /lms/exams + grades/bulk | createExam + bulkGrades | **PARTIAL** | lmsExams có nhưng không có exam_type=theory/practical, không có passing_score, không có per-student result table riêng |
| 6b. Cert TRAINING_PASSED | lmsCertificates | lms.ts:202-221 | POST /lms/certificates | createCertificate | **PARTIAL** | Có averageScore + ranking nhưng không có certificate_type=COMPLETION vs TRAINING_PASSED, không có QR verify URL, không có PDF generation trigger |
| 7. Nếu NO — Cert COMPLETION | lmsCertificates | lms.ts:202-221 | POST /lms/certificates | createCertificate | **PARTIAL** | Dùng chung bảng, nhưng thiếu field certificate_type phân biệt rõ, thiếu completed_no_exam status |

**Tóm tắt audit:**
- **EXISTS (full)**: 4 — Điểm danh, Xếp lớp, Lớp học, Dashboard
- **PARTIAL**: 3 — Chốt lớp/cọc, Thi, Chứng chỉ
- **MISSING**: 2 — Tư vấn lead, Decision poll Zalo/email

### 1.3 Vấn đề cần giải quyết

1. Không có pipeline tư vấn → chốt rõ ràng (hiện lẫn lộn trong `customers` table)
2. `lmsClassStudents.status` không phân biệt `completed_no_exam` vs `passed_exam` vs `failed_exam`
3. `lmsCertificates` không có `certificate_type` (COMPLETION vs TRAINING_PASSED)
4. Không có QR verify URL cho chứng chỉ
5. Không có decision poll (hỏi "anh có muốn thi không?") automation
6. `lmsExams` thiếu `passing_score` — không biết pass/fail khi nhập điểm

---

## 2. Quyết định

Extend hệ LMS hiện tại (KHÔNG redesign từ đầu) bằng cách:

**A. Thêm 3 bảng mới:**
1. `lms_consultations` — pipeline tư vấn trước enrollment
2. `lms_exam_results` — kết quả thi per-student (tách khỏi lmsGrades chung)
3. `lms_certificate_templates` — template chứng chỉ per course type

**B. Alter 3 bảng hiện có:**
1. `lms_class_students` — thêm status `completed_no_exam`, `passed_exam`, `failed_exam`, `retake`
2. `lms_certificates` — thêm `certificate_type`, `qr_verify_token`, `qr_verify_url`, `signed_by`, `signed_at`
3. `lms_exams` — thêm `passing_score`, `exam_type` (theory/practical/combined)

**C. Thêm 14 REST endpoints** theo flow automation

**D. Workflow auto trigger** qua n8n (KHÔNG code trong NestJS — reuse n8n webhook đang có)

---

## 3. Schema Design (chi tiết)

### 3.1 Bảng mới: `lms_consultations`

```sql
-- Migration: 0106
CREATE TABLE lms_consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  customer_id UUID REFERENCES customers(id),            -- NULL nếu chưa tạo customer
  prospect_name VARCHAR(255),                            -- tên tạm nếu chưa tạo customer
  prospect_phone VARCHAR(20),
  course_id UUID REFERENCES courses(id),
  consultant_id UUID REFERENCES users(id),               -- NV tư vấn
  source VARCHAR(30) DEFAULT 'facebook',                 -- facebook|zalo|web|walk_in|referral|other
  status VARCHAR(30) DEFAULT 'new',                      -- new|contacted|interested|demo_scheduled|booking|converted|lost
  lost_reason TEXT,
  notes TEXT,
  scheduled_demo_at TIMESTAMP WITH TIME ZONE,
  converted_at TIMESTAMP WITH TIME ZONE,
  converted_enrollment_id UUID REFERENCES lms_class_students(id),
  converted_deposit_id UUID REFERENCES course_deposits(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_lms_consultations_tenant ON lms_consultations(tenant_id);
CREATE INDEX idx_lms_consultations_customer ON lms_consultations(customer_id);
CREATE INDEX idx_lms_consultations_status ON lms_consultations(tenant_id, status);
CREATE INDEX idx_lms_consultations_consultant ON lms_consultations(consultant_id);
```

**Status pipeline:**
```
new → contacted → interested → demo_scheduled → booking → converted
                                                          ↘ lost (at any stage)
```

### 3.2 Bảng mới: `lms_exam_results`

```sql
-- Migration: 0107
CREATE TABLE lms_exam_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  exam_id UUID NOT NULL REFERENCES lms_exams(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  class_student_id UUID REFERENCES lms_class_students(id),
  score DECIMAL(5,2),
  max_score DECIMAL(5,2) DEFAULT 10,
  passing_score DECIMAL(5,2),                            -- copy từ exam lúc thi (immutable)
  passed BOOLEAN,                                        -- auto-set khi nhập điểm
  grade VARCHAR(5),                                      -- A (9-10) | B (7-8) | C (5-6) | D (<5)
  attempt_no INTEGER DEFAULT 1,                          -- lần thi thứ mấy (retake)
  graded_by UUID REFERENCES users(id),
  graded_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_lms_exam_results_tenant ON lms_exam_results(tenant_id);
CREATE INDEX idx_lms_exam_results_exam ON lms_exam_results(exam_id);
CREATE INDEX idx_lms_exam_results_customer ON lms_exam_results(customer_id);
CREATE UNIQUE INDEX idx_lms_exam_results_unique ON lms_exam_results(exam_id, customer_id, attempt_no);
```

**Grade tự động theo thang 10:**
- A (Giỏi): score >= 9
- B (Khá): 7 <= score < 9
- C (Trung bình): 5 <= score < 7
- D (Yếu): score < 5

### 3.3 Bảng mới: `lms_certificate_templates`

```sql
-- Migration: 0108
CREATE TABLE lms_certificate_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  certificate_type VARCHAR(30) NOT NULL,                 -- COMPLETION | TRAINING_PASSED
  course_id UUID REFERENCES courses(id),                 -- NULL = default template
  template_name VARCHAR(255) NOT NULL,
  html_template TEXT,                                    -- Handlebars template
  css_overrides TEXT,
  signature_image_url TEXT,                              -- URL file chữ ký (KHÔNG paste raw)
  seal_image_url TEXT,
  issuer_title VARCHAR(100),                             -- "Giám đốc Đào tạo"
  issuer_name VARCHAR(255),                              -- "Lê Hữu Trí"
  is_active BOOLEAN DEFAULT true,
  version VARCHAR(10) DEFAULT '1.0',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_lms_cert_templates_tenant ON lms_certificate_templates(tenant_id);
CREATE INDEX idx_lms_cert_templates_type ON lms_certificate_templates(tenant_id, certificate_type);
```

### 3.4 Alter `lms_class_students` (Migration 0109)

```sql
-- Thêm status mới (extend VARCHAR, không break existing)
-- Existing: active | completed | dropped | suspended
-- Add: completed_no_exam | passed_exam | failed_exam | retake

-- Thêm fields
ALTER TABLE lms_class_students
  ADD COLUMN exam_decision VARCHAR(20),                  -- yes_exam | no_exam | pending (default)
  ADD COLUMN exam_decision_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN exam_decision_token VARCHAR(64),            -- token gửi qua Zalo link
  ADD COLUMN exam_decision_expires_at TIMESTAMP WITH TIME ZONE;
```

### 3.5 Alter `lms_certificates` (Migration 0110)

```sql
ALTER TABLE lms_certificates
  ADD COLUMN certificate_type VARCHAR(30) DEFAULT 'COMPLETION',  -- COMPLETION | TRAINING_PASSED
  ADD COLUMN qr_verify_token VARCHAR(64),                         -- unique random token
  ADD COLUMN qr_verify_url TEXT,
  ADD COLUMN exam_score DECIMAL(5,2),                            -- NULL nếu COMPLETION
  ADD COLUMN exam_grade VARCHAR(5),                              -- NULL nếu COMPLETION
  ADD COLUMN signed_by UUID REFERENCES users(id),
  ADD COLUMN signed_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN template_id UUID REFERENCES lms_certificate_templates(id);

-- QR verify token unique per tenant
CREATE UNIQUE INDEX idx_lms_certs_qr_token ON lms_certificates(qr_verify_token);
```

### 3.6 Alter `lms_exams` (Migration 0111)

```sql
ALTER TABLE lms_exams
  ADD COLUMN passing_score DECIMAL(5,2) DEFAULT 5.0,   -- mặc định 5/10 là pass
  ADD COLUMN exam_type_detail VARCHAR(20);              -- theory | practical | combined
  -- Extend type column: midterm | final | practice_exam | certification_theory | certification_practical
```

---

## 4. REST Endpoints (14 endpoints mới)

### 4.1 Consultation Pipeline (Tư vấn)

```
POST   /admin/lms/consultations
  Body: { prospect_name, prospect_phone, course_id, source, consultant_id, notes }
  → Tạo lead mới, status=new

PATCH  /admin/lms/consultations/:id
  Body: { status, notes, scheduled_demo_at, lost_reason }
  → Cập nhật pipeline stage

POST   /admin/lms/consultations/:id/convert
  Body: { customer_id, class_id, deposit_amount, deposit_source }
  → 1. Tạo customer nếu chưa có
  → 2. Tạo course_deposit (link Phase 1)
  → 3. Enroll vào lmsClassStudents (status=enrolled)
  → 4. Update consultation.status=converted
  → Return: { consultation, deposit, enrollment }

GET    /admin/lms/consultations?status=interested&consultant_id=X
  → Pipeline view với filter
```

### 4.2 Decision Poll (Hỏi đồng ý thi)

```
POST   /admin/lms/classes/:id/decision-poll
  Body: { student_ids?: string[] }  // default = tất cả active students
  → Generate exam_decision_token per student
  → Trigger n8n webhook: gửi Zalo OA message
  → Return: { sent_count, tokens }

GET    /public/lms/exam-decision?token=XXX
  → Public endpoint KH click từ Zalo link
  → Return: { student_name, course_name, class_code, decision_status }

POST   /public/lms/exam-decision/:token
  Body: { decision: 'yes_exam' | 'no_exam' }
  → Ghi exam_decision + exam_decision_at
  → Return: { message, next_step }
```

### 4.3 Exam Results (Kết quả thi)

```
POST   /admin/lms/exams/:id/results
  Body: { results: [{ customer_id, score, notes }] }
  → Tính grade tự động (A/B/C/D)
  → Set passed = score >= passing_score
  → Update lms_class_students.status:
      IF passed → passed_exam
      IF !passed → failed_exam
  → Return: results[]

GET    /admin/lms/exams/:id/results
  → Danh sách kết quả thi kèm grade + pass/fail
```

### 4.4 Certificates (Chứng chỉ)

```
POST   /admin/lms/certificates/generate
  Body: { class_id, student_ids?: string[] }
  → Per student: đọc exam_decision + lms_class_students.status
      IF status=passed_exam → cert_type=TRAINING_PASSED, copy score+grade
      IF status=completed_no_exam → cert_type=COMPLETION
  → Generate qr_verify_token (uuid v4)
  → Generate qr_verify_url = https://phache.com.vn/verify/cert?t={token}
  → Auto-populate từ lms_certificate_templates
  → status=pending (chờ Letri ký)
  → Return: { generated: N, certs: [] }

POST   /admin/lms/certificates/:id/sign
  Body: { signed_by }
  → status=approved + signed_by + signed_at
  → Trigger n8n: generate PDF từ HTML template
  → Update file_url khi PDF ready
  → Trigger n8n: gửi Zalo/email KH

GET    /public/lms/certificates/verify?t=TOKEN
  → Public endpoint. Không cần auth.
  → Return: { valid: true/false, student_name, course_name, issue_date,
              certificate_type, grade (nếu TRAINING_PASSED) }

GET    /student/lms/me/certificates
  → KH xem danh sách cert của mình (cần auth customer token)
  → Return: [{ pdf_url, certificate_type, course_name, issue_date }]
```

### 4.5 Dashboard Update

```
GET    /admin/lms/dashboard/workflow-funnel?from=&to=
  → Funnel: consultations → enrolled → active → exam_eligible
             → yes_exam (N) → passed (N) → cert issued (N)
             → no_exam (N) → cert issued (N)
```

---

## 5. Workflow Automation (End-to-End)

```
BƯỚC 1: Sales → POST /admin/lms/consultations (tạo lead)
  ↓
BƯỚC 2: KH đồng ý → POST /admin/lms/consultations/:id/convert
  → course_deposit tạo (Phase 1 có sẵn)
  → lms_class_students.status = enrolled
  ↓
BƯỚC 3: KH thanh toán đủ → PATCH course_deposits/:id {status: paid}
  → n8n webhook: gọi POST /admin/lms/classes/:class_id/assign-next-cohort
  → lms_class_students.status = active
  ↓
BƯỚC 4: Mỗi buổi học → POST /admin/lms/attendance/bulk
  → Mobile App (ADR-0011) gửi instructor điểm danh
  ↓
BƯỚC 5: Sau buổi cuối → n8n cron check lms_classes.status=completed
  → POST /admin/lms/classes/:id/decision-poll (trigger tự động)
  → n8n gửi Zalo OA: "Anh/chị có muốn thi cấp chứng chỉ đào tạo không?"
  → KH click link → POST /public/lms/exam-decision/:token
  ↓
BƯỚC 6a (YES thi):
  → Admin tạo exam → POST /admin/lms/exams (exam_type=combined)
  → Instructor nhập điểm → POST /admin/lms/exams/:id/results
  → System auto: grade A/B/C/D, set passed=true/false
  → IF passed → status=passed_exam
  → IF failed → status=failed_exam → email/Zalo thông báo + offer retake
  ↓
BƯỚC 6b (NO thi hoặc fail không thi lại):
  → status=completed_no_exam
  ↓
BƯỚC 7: POST /admin/lms/certificates/generate (admin trigger hoặc n8n auto)
  → cert TRAINING_PASSED (nếu passed_exam): có điểm + xếp loại
  → cert COMPLETION (nếu completed_no_exam): không điểm
  → POST /admin/lms/certificates/:id/sign (Letri ký)
  → n8n: generate PDF → email/Zalo KH
```

---

## 6. Certificate PDF Design

### 6.1 CHỨNG CHỈ HOÀN THÀNH KHOÁ HỌC

Nội dung:
- Logo Passion Link + Wecha (Crystal Glass brand)
- Tiêu đề: "CHỨNG CHỈ HOÀN THÀNH KHOÁ HỌC"
- "Cấp cho học viên: [HỌ TÊN IN HOA]"
- "Đã hoàn thành khoá học: [Tên khoá học]"
- "Thời gian: [start_date] — [end_date] ([N] buổi)"
- Ngày cấp, chữ ký Letri (load từ signature_image_url), QR code
- Không có điểm, không có xếp loại

### 6.2 CHỨNG CHỈ ĐÀO TẠO (Passed Exam)

Nội dung (tất cả của COMPLETION, cộng thêm):
- Tiêu đề: "CHỨNG CHỈ ĐÀO TẠO"
- "Kết quả thi: [score]/10"
- "Xếp loại: GIỎI / KHÁ / TRUNG BÌNH / YẾU"
  - Giỏi: 9.0 — 10.0
  - Khá: 7.0 — 8.9
  - Trung bình: 5.0 — 6.9
  - Yếu: < 5.0 (lý thuyết không issue — fallback COMPLETION)
- QR code verify dẫn đến `phache.com.vn/verify/cert?t=TOKEN`

### 6.3 Crystal Glass UI cho PDF

Màu sắc: matcha green `#4CAF50`, nâu `#8B5E3C`, tea gold `#D4A373`
Font: Be Vietnam Pro (tên, heading), Lexend (body)
Background: nhạt kem `#FAFAF5`
Border: double-line gold `#D4A373`

---

## 7. Multi-tenant & Security

- Mọi bảng đều có `tenant_id` FK → tenants
- Public endpoints (`/public/lms/*`) chỉ nhận token, không leak customer info ngoài cần verify
- `exam_decision_token` hết hạn sau 7 ngày (`exam_decision_expires_at`)
- `qr_verify_token` vĩnh cửu (chứng chỉ không expire)
- `signature_image_url` lưu S3/CDN, KHÔNG paste inline trong DB
- RBAC: chỉ `lms_manager` hoặc `admin` mới POST `/certificates/sign`

---

## 8. Alternatives đã xét

| Alternative | Lý do không chọn |
|-------------|------------------|
| Redesign LMS hoàn toàn | Hệ có 18 module, controller 413 dòng, service 1066 dòng đang hoạt động. Redesign = risk cao, mất 2-3 tháng |
| Dùng Moodle external | Multi-tenant không phù hợp, không tích hợp được với course_deposits + refund Letri đang dùng |
| Bỏ lmsGrades, chỉ dùng lms_exam_results | lmsGrades phục vụ bài tập thường xuyên (quiz, homework). Tách rõ: lmsGrades=daily, lms_exam_results=certification exam |
| Auto-generate PDF trong NestJS | Puppeteer/wkhtmltopdf nặng. Tốt hơn dùng n8n trigger external PDF service (reuse n8n có sẵn) |

---

## 9. Hệ quả

### Positive
- Pipeline tư vấn rõ ràng → đo được conversion rate
- 2 loại chứng chỉ phân biệt rõ → đúng cam kết với KH
- QR verify → KH/NTD verify online không cần gọi Passion Link
- Tận dụng toàn bộ schema có sẵn (courses, lmsClasses, lmsAttendance, courseDeposits)

### Negative / Risk
- 6 migrations (0106-0111) cần test kỹ trước apply production
- n8n Zalo OA integration cần Zalo OA account active (check với C11 n8n)
- PDF generation phụ thuộc external service (cần fallback nếu fail)
- `lms_consultations.status` pipeline cần training NV sales

### Deferred
- Retake policy chi tiết (bao nhiêu lần, phí retake) — Phase 2
- Online exam (học viên tự thi qua web) — Phase 3
- Certificate blockchain anchor — Phase 4

---

## 10. Migration Plan

| Migration | Tên | Mô tả | Phụ thuộc |
|-----------|-----|--------|-----------|
| 0106 | lms_consultations | Bảng lead tư vấn mới | 0105 (supplier_branches) |
| 0107 | lms_exam_results | Kết quả thi per-student | 0106 |
| 0108 | lms_certificate_templates | Template chứng chỉ | 0107 |
| 0109 | lms_class_students_extend | Thêm exam_decision fields | 0108 |
| 0110 | lms_certificates_extend | Thêm certificate_type + QR | 0109 |
| 0111 | lms_exams_extend | Thêm passing_score | 0110 |

**Note:** Verify số mới nhất production là 0105 trước khi apply. C14 QA review migration order.

---

## 11. Effort Estimate

| Phase | Task | Effort |
|-------|------|--------|
| Phase 1 | Schema + migrations 0106-0111 | 3 ngày |
| Phase 2 | Backend: 14 endpoints + service logic | 5 ngày |
| Phase 3 | Frontend: Consultation pipeline UI + Certificate preview | 5 ngày |
| Phase 4 | n8n: Zalo poll + PDF gen trigger | 3 ngày |
| Phase 5 | Public verify page + Student cert download | 2 ngày |
| Phase 6 | QA + test 8 case + deploy | 4 ngày |
| **Total** | | **~4.5 tuần** |

---

## 12. Tham khảo

- Schema hiện tại: `apps/api/src/database/schema/lms.ts` (305 dòng)
- Schema courses: `apps/api/src/database/schema/courses.ts`
- Schema course-deposits: `apps/api/src/database/schema/course-deposits.ts` (migration 0103)
- Schema refund-requests: `apps/api/src/database/schema/refund-requests.ts` (migration 0104)
- Service LMS: `apps/api/src/modules/lms/lms.service.ts` (1066 dòng)
- Controller LMS: `apps/api/src/modules/lms/lms.controller.ts` (413 dòng)
- ADR-0011 Mobile App NV (điểm danh mobile)
- ADR-0028 PWA Customer App (student cert download)
- Memory: `project_passion_link_courses` — brand Passion Link, subtype COURSE
- Memory: `feedback_ui_wecha_crystal_glass` — Crystal Glass UI cho cert PDF

---

*ADR-0029 | Worker Sonnet 4.6 | 2026-05-04*
