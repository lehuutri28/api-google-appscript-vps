# WIREFRAME — LMS Workflow Automation (Passion Link Academy)

**Ngày:** 2026-05-05
**Brand:** Wecha / Passion Link Academy
**Owner:** C14 QA Architect
**Status:** DRAFT — chờ 4 quyết định Letri (Section 9)
**Effort ước tính:** ~35h (Sonnet worker)

---

## Section 1: 7 Bước Workflow Auto

### Mô tả từng bước

| Bước | Trigger | Action tự động | Output |
|------|---------|----------------|--------|
| 1 | KH submit form đăng ký | Tạo learner record + gửi welcome email | Record `lms_learner_progress` step=1 |
| 2 | KH đặt cọc xác nhận | Gửi confirm email + lock slot ngày học | step=2, `slot_date` ghi vào progress |
| 3 | Ngày đầu onboard | Gửi checklist NV chi nhánh + link tài liệu | step=3, `onboard_checklist_sent_at` |
| 4 | Mỗi buổi học | NV QR check-in → ghi attendance | `attendance_count++`, reminder nếu vắng |
| 5 | Điểm giữa khoá + cuối khoá | KH làm quiz online → auto chấm + ghi score | `quiz_scores` JSONB, step=5 nếu pass |
| 6 | Pass quiz + attendance ≥ 80% | Gen cert PDF + QR + gửi email | step=6, `cert_issued_at`, `cert_url` |
| 7 | 7 ngày sau cert | Gửi email upsell khoá nâng cao + link alumni | step=7 complete |

### Mermaid State Diagram

```mermaid
stateDiagram-v2
    [*] --> S1_Registered : KH submit form

    S1_Registered --> S2_Deposited : Thanh toán cọc xác nhận
    S1_Registered --> S1_Registered : Chờ (reminder D+3)

    S2_Deposited --> S3_Onboarded : Ngày đầu tiên
    S2_Deposited --> S2_Deposited : Chờ ngày học (reminder D-1)

    S3_Onboarded --> S4_InProgress : Bắt đầu học buổi 1

    S4_InProgress --> S4_InProgress : Mỗi buổi QR check-in
    S4_InProgress --> S4_InProgress : attendance_count < total_sessions
    S4_InProgress --> S5_Quizzing : attendance_count = total_sessions

    S5_Quizzing --> S5_Quizzing : Quiz fail → retry (max 2 lần)
    S5_Quizzing --> BLOCKED : Quiz fail sau 2 retry → NV xử lý thủ công
    S5_Quizzing --> S6_CertIssued : Quiz pass + attendance ≥ 80%

    S6_CertIssued --> S7_Upsell : D+7 tự động
    S6_CertIssued --> REVOKED : Gian lận → soft delete cert

    S7_Upsell --> [*] : Journey hoàn tất

    BLOCKED --> S5_Quizzing : CEO/NV override → retry thêm
    REVOKED --> [*] : Archive
```

---

## Section 2: Migration Spec

### SQL Block

```sql
-- Migration: LMS Workflow Automation
-- Số migration: [COORDINATOR PHẢI CHECK số tiếp theo trong TASK_LOG trước khi apply]
-- Ngày: 2026-05-05
-- Author: C14

-- Extend bảng courses có sẵn
ALTER TABLE courses ADD COLUMN IF NOT EXISTS workflow_config JSONB;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS cert_template_id UUID;

-- Bảng theo dõi tiến trình học viên
CREATE TABLE IF NOT EXISTS lms_learner_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID,
  learner_id UUID NOT NULL,
  course_id UUID NOT NULL,
  enrollment_id UUID,
  current_step INT DEFAULT 1,
  step_completed_at JSONB,          -- {"1": "2026-05-01T08:00:00Z", "2": "..."}
  attendance_count INT DEFAULT 0,
  total_sessions INT DEFAULT 8,
  quiz_scores JSONB,                 -- {"mid": 75.5, "final": 82.0}
  final_score DECIMAL(5,2),
  passed BOOLEAN,
  cert_issued_at TIMESTAMPTZ,
  cert_url VARCHAR(500),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng quiz theo khoá
CREATE TABLE IF NOT EXISTS lms_quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL,
  quiz_name VARCHAR(255),
  position VARCHAR(20),             -- 'mid' | 'final'
  pass_score DECIMAL(5,2) DEFAULT 70,
  max_retry INT DEFAULT 2,          -- số lần retry tối đa
  questions JSONB,                  -- [{q, options[], answer_index, point}]
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng lần thi quiz
CREATE TABLE IF NOT EXISTS lms_quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL,
  learner_id UUID NOT NULL,
  attempt_number INT DEFAULT 1,
  answers JSONB,
  score DECIMAL(5,2),
  passed BOOLEAN,
  attempted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bảng chứng chỉ
CREATE TABLE IF NOT EXISTS lms_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id UUID NOT NULL,
  course_id UUID NOT NULL,
  cert_code VARCHAR(50) UNIQUE NOT NULL,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  pdf_url VARCHAR(500),
  qr_verify_url VARCHAR(500),
  is_revoked BOOLEAN DEFAULT FALSE,
  revoke_reason VARCHAR(500),
  revoked_at TIMESTAMPTZ
);

-- Index cần thiết
CREATE INDEX IF NOT EXISTS idx_llp_learner_course ON lms_learner_progress(learner_id, course_id);
CREATE INDEX IF NOT EXISTS idx_llp_tenant ON lms_learner_progress(tenant_id);
CREATE INDEX IF NOT EXISTS idx_lqa_quiz_learner ON lms_quiz_attempts(quiz_id, learner_id);
CREATE INDEX IF NOT EXISTS idx_lc_cert_code ON lms_certificates(cert_code);
CREATE INDEX IF NOT EXISTS idx_lc_learner ON lms_certificates(learner_id);
```

### Reservation Note

- **KHÔNG có FK tenant** theo đúng spec. tenant_id là soft reference.
- `enrollment_id` soft reference sang `enrollments` table (không FK để tránh cascade).
- Coordinator PHẢI check số migration mới nhất trong TASK_LOG trước khi apply.
- Apply thứ tự: ALTER TABLE courses → CREATE TABLE theo thứ tự dependency.

---

## Section 3: Module BE — 18 Endpoint API Contract

### Base path: `/api/lms`

---

#### 3.1 Enrollment & Progress

**POST `/api/lms/enroll`**
```
Body: { learner_id, course_id, enrollment_id?, slot_date? }
Response 201: { progress_id, current_step: 1, message: "Enrolled. Welcome email queued." }
Response 400: { error: "Already enrolled" }
Side effects: queue welcome email job
```

**GET `/api/lms/progress/:learner_id/:course_id`**
```
Response 200: {
  progress_id, current_step, step_completed_at,
  attendance_count, total_sessions, attendance_pct,
  quiz_scores, final_score, passed,
  cert_issued_at, cert_url
}
Response 404: { error: "Progress not found" }
```

**GET `/api/lms/learners`**
```
Query: { tenant_id?, course_id?, step?, page, limit }
Response 200: {
  data: [{ learner_id, name, course_name, current_step, attendance_pct, passed, cert_code }],
  total, page, limit
}
```

**GET `/api/lms/learners/:id`**
```
Response 200: {
  learner_id, name, email, phone,
  progress: { current_step, step_completed_at, attendance_count, ... },
  quiz_attempts: [...],
  certificates: [...]
}
```

---

#### 3.2 Attendance

**POST `/api/lms/attendance/check-in`**
```
Body: { learner_id, course_id, session_number, qr_token, checked_in_by }
Response 201: { attendance_count, total_sessions, attendance_pct }
Response 409: { error: "Already checked in for this session" }
Response 403: { error: "Invalid QR token" }
```

**GET `/api/lms/attendance/:course_id`**
```
Query: { date?, learner_id? }
Response 200: { data: [{ learner_id, session_number, checked_in_at, checked_in_by }] }
```

---

#### 3.3 Quiz

**GET `/api/lms/quizzes/:course_id`**
```
Response 200: { data: [{ quiz_id, quiz_name, position, pass_score, max_retry, question_count }] }
```

**POST `/api/lms/quizzes`** (admin CRUD)
```
Body: { course_id, quiz_name, position, pass_score, max_retry, questions: [{q, options, answer_index, point}] }
Response 201: { quiz_id }
```

**PUT `/api/lms/quizzes/:id`**
```
Body: [fields to update]
Response 200: { quiz_id, updated_at }
```

**POST `/api/lms/quiz-attempts`**
```
Body: { quiz_id, learner_id, answers: [{ question_index, chosen_index }] }
Response 201: {
  attempt_id, score, passed, attempt_number,
  retry_remaining,
  next_action: "retry" | "blocked" | "proceed_cert"
}
Response 429: { error: "Max retry exceeded", retry_remaining: 0 }
Side effects: nếu passed + step=5 → trigger check_cert_eligibility job
```

**GET `/api/lms/quiz-attempts/:learner_id/:quiz_id`**
```
Response 200: { attempts: [{ attempt_number, score, passed, attempted_at }] }
```

---

#### 3.4 Certificate

**POST `/api/lms/certificates/generate`** (triggered by cron/job, or manual)
```
Body: { learner_id, course_id }
Response 201: { cert_id, cert_code, pdf_url, qr_verify_url }
Response 400: { error: "Not eligible: attendance < 80%" | "Quiz not passed" }
Side effects: gen PDF, upload S3/local, gửi email cert
```

**GET `/api/lms/certificates`** (admin list)
```
Query: { course_id?, learner_id?, is_revoked?, page, limit }
Response 200: { data: [{ cert_code, learner_name, course_name, issued_at, is_revoked }] }
```

**PUT `/api/lms/certificates/:id/revoke`**
```
Body: { reason }
Response 200: { cert_id, is_revoked: true, revoked_at }
Side effects: soft delete flag, QR verify trả invalid
```

**GET `/cert/verify/:code`** (PUBLIC — không auth)
```
Response 200: {
  valid: true,
  learner_name, course_name, issued_at, cert_code
}
Response 200: { valid: false, reason: "Revoked" | "Not found" }
-- Note: trả HTTP 200 cả 2 case để FE dễ handle
```

---

#### 3.5 Dashboard KPI

**GET `/api/lms/dashboard`**
```
Query: { tenant_id?, course_id?, date_from?, date_to? }
Response 200: {
  total_learners_active,
  total_certs_issued,
  avg_final_score,
  completion_rate_pct,
  step_distribution: { "1": 12, "2": 8, ... "7": 45 },
  top_courses: [{ course_name, learner_count, completion_rate }]
}
```

---

#### 3.6 Workflow Config

**PUT `/api/lms/courses/:id/workflow`**
```
Body: {
  workflow_config: {
    email_welcome_template_id,
    email_cert_template_id,
    sms_reminder_enabled: true,
    quiz_pass_score_override: 75,
    cert_validity_years: null
  },
  cert_template_id
}
Response 200: { course_id, workflow_config, cert_template_id }
```

---

## Section 4: 8 UI Page Wireframe

### 4.1 `/admin/lms/dashboard`

```
┌─────────────────────────────────────────────────────────────┐
│  LMS Dashboard — Passion Link Academy           [Filter ▼]  │
├──────────┬──────────┬──────────┬──────────────────────────┤
│ 🟢 142   │ 🎓 89    │ 📊 78.4% │ ✅ 63%                   │
│ Học viên │ Cert đã  │ Avg Score│ Completion Rate           │
│ active   │ cấp      │          │                           │
├──────────┴──────────┴──────────┴──────────────────────────┤
│  Step Distribution (bar chart)                              │
│  S1 ████ 12  S2 ██ 8  S3 ██ 9  S4 █████████ 38            │
│  S5 ████ 15  S6 ██ 5  S7 ██████████████ 55                 │
├─────────────────────────────────────────────────────────────┤
│  Top Khoá học                                               │
│  Pha chế Cơ Bản  │ 45 HV │ 72% complete │ Score avg 76.2  │
│  Trà Sữa Nâng Cao│ 28 HV │ 68% complete │ Score avg 81.5  │
└─────────────────────────────────────────────────────────────┘
```

---

### 4.2 `/admin/lms/courses/[id]/workflow`

```
┌─────────────────────────────────────────────────────────────┐
│  Cấu hình Workflow: Pha Chế Cơ Bản              [Lưu]      │
├─────────────────────────────────────────────────────────────┤
│  BƯỚC 1 — Đăng ký                                          │
│  Email welcome: [Template: PL-Welcome-01      ▼]            │
│  SMS:          [☑ Bật]                                      │
├─────────────────────────────────────────────────────────────┤
│  BƯỚC 5 — Quiz                                              │
│  Giữa khoá: [Quiz Lý Thuyết Mid          ▼] Pass: [70] %   │
│  Cuối khoá: [Quiz Thực Hành Final        ▼] Pass: [75] %   │
│  Retry tối đa: [2] lần                                      │
├─────────────────────────────────────────────────────────────┤
│  BƯỚC 6 — Chứng chỉ                                        │
│  Template cert: [PL-Certificate-v2       ▼]                 │
│  Email cert:    [Template: PL-Cert-Email ▼]                 │
│  Hiệu lực cert: [Vô thời hạn ▼]                            │
├─────────────────────────────────────────────────────────────┤
│  BƯỚC 7 — Upsell                                           │
│  Khoá nâng cao: [Pha Chế Nâng Cao       ▼]                 │
│  Gửi sau cert:  [7] ngày                                    │
└─────────────────────────────────────────────────────────────┘
```

---

### 4.3 `/admin/lms/learners`

```
┌─────────────────────────────────────────────────────────────┐
│  Danh sách Học Viên                [Tìm kiếm] [Lọc step ▼] │
├──────────────┬──────────────┬──────────┬────────────────────┤
│ Học viên     │ Khoá         │ Step     │ Tiến trình         │
├──────────────┼──────────────┼──────────┼────────────────────┤
│ Nguyễn Văn A │ Pha Chế CB   │ 4/7 🟡   │ ████████░░░░ 57%  │
│ Trần Thị B   │ Trà Sữa NC   │ 6/7 🟢   │ ███████████░ 86%  │
│ Lê Văn C     │ Pha Chế CB   │ 2/7 🔴   │ ███░░░░░░░░░ 28%  │
│ Phạm Thị D   │ Pha Chế CB   │ 7/7 ✅   │ ████████████ 100% │
├──────────────┴──────────────┴──────────┴────────────────────┤
│ [← Prev]  Trang 1/12  [Next →]                Tổng: 142 HV │
└─────────────────────────────────────────────────────────────┘
```

---

### 4.4 `/admin/lms/learners/[id]`

```
┌─────────────────────────────────────────────────────────────┐
│  Nguyễn Văn A — Pha Chế Cơ Bản              [Export PDF]   │
├──────────┬──────────────────────────────────────────────────┤
│ Info     │  SĐT: 0901..   Email: abc@gmail.com             │
├──────────┴──────────────────────────────────────────────────┤
│  Timeline 7 bước                                            │
│  ✅ B1 Đăng ký   01/05  ✅ B2 Cọc    02/05                 │
│  ✅ B3 Onboard   05/05  🔄 B4 Học    đang (5/8 buổi)       │
│  ⏳ B5 Quiz      chưa   ⏳ B6 Cert   chưa   ⏳ B7 Upsell   │
├─────────────────────────────────────────────────────────────┤
│  Điểm danh: 5/8 buổi (62.5%) ⚠️ Cần ≥ 80% để nhận cert    │
│  Buổi 1 ✅  Buổi 2 ✅  Buổi 3 ❌  Buổi 4 ✅               │
│  Buổi 5 ✅  Buổi 6 ✅  Buổi 7 ⏳  Buổi 8 ⏳               │
├─────────────────────────────────────────────────────────────┤
│  Quiz Scores                                                │
│  Giữa khoá: Chưa thi                                       │
│  Cuối khoá: Chưa thi                                       │
├─────────────────────────────────────────────────────────────┤
│  Chứng chỉ: Chưa cấp                                       │
└─────────────────────────────────────────────────────────────┘
```

---

### 4.5 `/admin/lms/quizzes`

```
┌─────────────────────────────────────────────────────────────┐
│  Quản lý Quiz                              [+ Tạo Quiz mới] │
├───────────────────────┬───────────┬────────┬────────────────┤
│ Tên Quiz              │ Khoá      │ Vị trí │ Pass / Retry   │
├───────────────────────┼───────────┼────────┼────────────────┤
│ Lý Thuyết Cơ Bản Mid  │ PL-CB-01  │ mid    │ 70% / 2 lần   │
│ Thực Hành Final       │ PL-CB-01  │ final  │ 75% / 2 lần   │
│ Trà Sữa Mid Quiz      │ PL-TS-02  │ mid    │ 70% / 2 lần   │
├───────────────────────┴───────────┴────────┴────────────────┤
│          [Detail]    = xem/edit câu hỏi (question bank)     │
└─────────────────────────────────────────────────────────────┘

[Quiz Detail Drawer]
┌──────────────────────────────────────────────┐
│ Quiz: Lý Thuyết Cơ Bản Mid    [+ Thêm câu]  │
│ Câu 1: Nhiệt độ pha trà xanh đúng chuẩn?    │
│   A. 60°C  B. 70°C  C. 80°C* D. 95°C        │
│ Điểm: 10 / Đáp án: C                        │
│ [Sửa] [Xóa]                                 │
└──────────────────────────────────────────────┘
```

---

### 4.6 `/admin/lms/certificates`

```
┌─────────────────────────────────────────────────────────────┐
│  Danh sách Chứng Chỉ         [Lọc ▼] [Export CSV]          │
├──────────────┬──────────────┬───────────────┬───────────────┤
│ Học viên     │ Khoá         │ Cert Code     │ Trạng thái   │
├──────────────┼──────────────┼───────────────┼───────────────┤
│ Trần Thị B   │ Trà Sữa NC   │ PL-2026-00089 │ ✅ Hợp lệ   │
│ Phạm Thị D   │ Pha Chế CB   │ PL-2026-00088 │ ✅ Hợp lệ   │
│ Hoàng Văn E  │ Pha Chế CB   │ PL-2026-00081 │ ❌ Đã thu   │
├──────────────┴──────────────┴───────────────┴───────────────┤
│  [Xem PDF] [Xem QR] [Thu hồi]                               │
└─────────────────────────────────────────────────────────────┘
```

---

### 4.7 `/cert/verify/[code]` — PUBLIC

```
┌─────────────────────────────────────────────────────────────┐
│          🍵 Passion Link Academy                            │
│                                                             │
│     ✅ CHỨNG CHỈ HỢP LỆ                                   │
│                                                             │
│     Họ tên:    Trần Thị B                                  │
│     Khoá học:  Trà Sữa Nâng Cao                            │
│     Cấp ngày:  15/05/2026                                   │
│     Mã số:     PL-2026-00089                               │
│                                                             │
│     [QR code]  Quét để xác thực lại                        │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│  ❌ CHỨNG CHỈ ĐÃ BỊ THU HỒI  (nếu is_revoked=true)       │
│     Lý do: Vi phạm quy định đào tạo                        │
└─────────────────────────────────────────────────────────────┘
```

---

### 4.8 PWA Mobile — NV Attendance Check-in QR

```
┌──────────────────────────┐
│  📷 Điểm Danh Học Viên   │
│  Khoá: Pha Chế Cơ Bản   │
│  Buổi 5 — 2026-05-10    │
│                          │
│  ┌──────────────────┐    │
│  │                  │    │
│  │   [Camera QR]    │    │
│  │                  │    │
│  └──────────────────┘    │
│                          │
│  Hoặc nhập thủ công:     │
│  [Learner ID / SĐT    ]  │
│                          │
│  [✅ Check-in]           │
│                          │
│  ─────────────────────── │
│  Đã check-in hôm nay: 6  │
│  Nguyễn Văn A ✅ 09:02   │
│  Trần Thị B   ✅ 09:05   │
└──────────────────────────┘
```

---

## Section 5: Cron Jobs

### Cron 1: Reminder học viên stuck

```
Schedule: daily 06:00 (Asia/Ho_Chi_Minh)
Logic:
  - SELECT learner_progress WHERE current_step IN (1,2,3,4)
    AND updated_at < NOW() - INTERVAL '7 days'
    AND passed IS NULL
  - Foreach: queue email reminder theo step
    - Step 1: "Bạn chưa xác nhận cọc, deadline..."
    - Step 2: "Lịch học của bạn sắp đến..."
    - Step 3-4: "Bạn đang học buổi X, nhớ điểm danh..."
  - Log job vào bảng job_logs
```

### Cron 2: Auto trigger gen cert

```
Schedule: realtime job (triggered sau quiz pass) + check daily 07:00
Logic:
  - SELECT progress WHERE passed IS NULL
    AND attendance_count / total_sessions >= 0.8
    AND EXISTS (SELECT 1 FROM lms_quiz_attempts
                WHERE learner_id = progress.learner_id
                AND passed = true
                AND quiz_id IN (SELECT id FROM lms_quizzes
                                WHERE course_id = progress.course_id
                                AND position = 'final'))
  - Foreach eligible: POST /api/lms/certificates/generate
```

### Cron 3: Upsell step 7

```
Schedule: daily 08:00
Logic:
  - SELECT cert WHERE cert_issued_at < NOW() - INTERVAL '7 days'
    AND learner NOT IN (step_completed_at->>'7' IS NOT NULL)
  - Foreach: gửi email upsell (template config trong workflow_config)
  - Update step_completed_at->>'7' = NOW()
```

---

## Section 6: PDF Certificate Generator Spec

### Tech choice: [Letri quyết — xem Section 9]

### Cert Template HTML (Puppeteer option)

```html
<!-- Template: cert-template.html -->
<!-- [Detail trong code — worker triển khai] -->

Layout gồm:
- Background: ảnh tea garden phache.com.vn (watermark 20% opacity)
- Logo Wecha (top-left 80x80) + Logo Passion Link (top-right 80x80)
- Font: Be Vietnam Pro (heading) + Lexend (body)
- Color: Matcha green #4CAF50 header border, Tea Gold #D4A373 accent
- Nội dung:
  - "CHỨNG CHỈ HOÀN THÀNH" (heading 32px)
  - "Khoá học: {{course_name}}" (24px)
  - "Cấp cho: {{learner_name}}" (28px bold)
  - "Ngày cấp: {{issued_at | format}}"
  - "Điểm: {{final_score}}/100"
  - "Mã số: {{cert_code}}"
  - Chữ ký giám đốc (image scan)
  - QR code 100x100 → link /cert/verify/{{cert_code}}
  - Watermark chéo "PASSION LINK ACADEMY" (nếu draft)
```

### Cert Code Pattern

```
Format: PL-{YYYY}-{5_digit_seq}
Ví dụ: PL-2026-00089
Sequence: auto-increment per year, reset 00001 đầu năm
```

### Upload flow

```
Gen PDF bytes → upload S3 (hoặc local /uploads/certs/) → lưu url vào lms_certificates.pdf_url
QR verify URL: https://erp.wecha.vn/cert/verify/{cert_code}
```

---

## Section 7: Edge Cases

| # | Tình huống | Xử lý |
|---|-----------|--------|
| E1 | Quiz fail lần 1 | retry_remaining = max_retry - 1, cho phép retry sau 24h (config) |
| E2 | Quiz fail hết retry | status = BLOCKED, email NV CN để xét xử thủ công, CEO có thể override thêm lần |
| E3 | Attendance < 80% dù pass quiz | Block cert, show thông báo "Cần đủ 80% điểm danh" |
| E4 | Cert revoke sau khi cấp | Soft delete: is_revoked=true, /cert/verify trả "Đã thu hồi + lý do" |
| E5 | KH đăng ký 2 lần cùng khoá | POST /enroll trả 400 "Already enrolled", không tạo record trùng |
| E6 | NV quét QR cùng buổi 2 lần | POST /attendance trả 409, không tăng attendance_count |
| E7 | Quiz mid chưa pass nhưng đủ attendance | Không trigger cert, chờ final quiz pass |
| E8 | Xóa khoá khi có learner active | BLOCK delete, phải archive khoá + notify learner |
| E9 | PDF gen fail (S3 down) | Retry 3 lần với backoff, alert NV nếu vẫn fail, không block step |
| E10 | cert_code collision | ON CONFLICT DO NOTHING + append random 3 char suffix |

---

## Section 8: Effort Decomposition (~35h)

| Sub-task | Mô tả | Effort | File chính |
|----------|-------|--------|-----------|
| T1 | Migration SQL + schema Drizzle types | 3h | `drizzle/migrations/XXXX_lms_workflow.sql` |
| T2 | BE service: enroll, progress, attendance | 6h | `lms/lms.service.ts`, `lms.controller.ts` |
| T3 | BE service: quiz CRUD + quiz attempt + auto-score | 5h | `lms/quiz.service.ts` |
| T4 | BE service: cert gen + PDF + QR + upload | 6h | `lms/cert.service.ts`, `lms/pdf.service.ts` |
| T5 | BE: dashboard KPI + workflow config + cron jobs | 4h | `lms/dashboard.service.ts`, `lms/cron.service.ts` |
| T6 | FE admin: 7 page (dashboard, list, detail, quiz, cert, workflow, verify) | 9h | `app/admin/lms/**` |
| T7 | PWA mobile attendance QR + public cert verify page | 4h | `app/cert/verify/[code]`, PWA manifest |
| **Total** | | **37h** | ±2h buffer included |

**Thứ tự thực thi:** T1 → T2 → T3 → T4 → T5 (song song T3+T4 được) → T6 → T7

---

## Section 9: 4 Câu Letri PHẢI Quyết

### Q1: Tên brand trên chứng chỉ PDF

Hiện tại spec ghi "Passion Link Academy". Xác nhận:
- A. **Passion Link Academy** (đào tạo riêng)
- B. **Wecha — Passion Link** (kết hợp 2 brand)
- C. Khác: _________________

**Letri chọn:** ___

---

### Q2: Pass score default = 70% OK?

Hiện spec: quiz mid và final đều default 70%, config per course.
- A. **Giữ 70%** cho cả hai
- B. Mid 60%, Final 75% (strict hơn cuối khoá)
- C. Khác: _________________

**Letri chọn:** ___

---

### Q3: Chứng chỉ có thời hạn?

- A. **Vô thời hạn** (không expire)
- B. Có hạn **X năm** → X = ___ năm (sau đó KH cần renew/retake)
- C. Có hạn nhưng chỉ cảnh báo, không thu hồi tự động

**Letri chọn:** ___

---

### Q4: Thư viện PDF — pdfkit hay puppeteer?

| | pdfkit | puppeteer |
|---|--------|-----------|
| **Ưu** | Nhỏ (~2MB), fast, ít RAM | Render HTML đẹp, giống browser |
| **Nhược** | Code layout tay, khó custom | Nặng (~300MB Chrome), slow |
| **Phù hợp** | Cert đơn giản text+QR | Cert đẹp có ảnh nền, gradient |
| **RAM VPS** | <50MB/cert | ~200MB/cert (cần đủ RAM) |

**Letri chọn:** ___

---

*File này do C14 QA Architect soạn. Worker Sonnet triển khai sau khi Letri chốt Section 9.*
*Mọi thay đổi spec phải update file này trước khi code.*
