---
id: RCP-003
title: Database Schema LMS — Bảng Khóa Học & Giáo Án
category: recipes
tags: [database, schema, lms, giao-an, lesson, attendance]
source: 03-DATABASE-SCHEMA-POSTGRESQL.md, C5-GAS-AUDIT-MIGRATION.md
related: [ERP-002, SOP-008, RCP-001]
embedding_ready: true
confidentiality: internal
---

## 1. Tổng Quan Schema LMS

LMS Module trong Wecha Ecosystem quản lý:
- **Courses & Cohorts**: Khóa học, đợt học (batch)
- **Classes & Schedules**: Lớp, lịch học, phòng học
- **Lessons & Curriculum**: Bài giảng, giáo án, nội dung
- **Students & Enrollment**: Học viên, đăng ký lớp
- **Attendance & Grades**: Điểm danh, điểm số
- **Assignments & Certificates**: Bài tập, chứng chỉ

## 2. Core Tables

### 2.1 courses (Khóa Học)

```sql
CREATE TABLE courses (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                VARCHAR(50) UNIQUE NOT NULL,  -- K001, K101
  name                VARCHAR(255) NOT NULL,        -- Coffee Master, Tea Brewing
  description         TEXT,
  category            VARCHAR(100),                 -- Coffee, Tea, Bakery
  total_hours         INTEGER DEFAULT 0,
  tuition_fee         NUMERIC(15,2) DEFAULT 0,
  prerequisites       TEXT,                         -- Yêu cầu tiên quyết
  status              VARCHAR(20) DEFAULT 'active',
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.2 cohorts (Đợt Học)

```sql
CREATE TABLE cohorts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                VARCHAR(50) UNIQUE NOT NULL, -- K001-2026-Q2
  course_id           UUID NOT NULL REFERENCES courses(id),
  start_date          DATE NOT NULL,
  end_date            DATE NOT NULL,
  max_capacity        INTEGER DEFAULT 20,
  status              VARCHAR(20) DEFAULT 'active', -- active|completed|cancelled
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(course_id, start_date)
);
```

### 2.3 classes (Lớp Học)

```sql
CREATE TABLE classes (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                VARCHAR(50) UNIQUE NOT NULL,  -- L001, L002
  name                VARCHAR(255) NOT NULL,
  cohort_id           UUID NOT NULL REFERENCES cohorts(id),
  instructor_id       UUID NOT NULL REFERENCES staff(id),
  room_id             UUID REFERENCES facilities(id),  -- Phòng học
  start_date          DATE NOT NULL,
  end_date            DATE,
  session_count       INTEGER DEFAULT 0,            -- Tổng buổi lên kế hoạch
  status              VARCHAR(20) DEFAULT 'active', -- active|completed|cancelled
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  created_at          TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.4 lesson_sessions (Buổi Học Thực Tế)

```sql
CREATE TABLE lesson_sessions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id            UUID NOT NULL REFERENCES classes(id),
  lesson_number       INTEGER NOT NULL,            -- Buổi thứ bao nhiêu
  scheduled_date      DATE NOT NULL,
  start_time          TIME,
  end_time            TIME,
  room_id             UUID REFERENCES facilities(id),
  instructor_id       UUID NOT NULL REFERENCES staff(id),
  
  status              VARCHAR(20) DEFAULT 'scheduled',
                      -- scheduled|in_progress|completed|cancelled
  
  lesson_recipe_id    UUID REFERENCES lesson_recipes(id),
  estimated_students  INTEGER,
  actual_attendees    INTEGER DEFAULT 0,
  
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(class_id, lesson_number)
);
```

### 2.5 lessons (Bài Giảng / Giáo Án)

```sql
CREATE TABLE lessons (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                VARCHAR(50) UNIQUE NOT NULL,  -- L-CF-001 (Lesson Coffee 1)
  course_id           UUID NOT NULL REFERENCES courses(id),
  sequence_number     INTEGER NOT NULL,            -- Buổi thứ bao nhiêu trong khóa
  title               VARCHAR(255) NOT NULL,
  description         TEXT,
  learning_objectives TEXT,                        -- Mục tiêu bài học
  
  -- Giáo Án
  content             TEXT,                        -- Nội dung chi tiết
  estimated_duration_mins INTEGER DEFAULT 120,
  lesson_recipe_id    UUID REFERENCES lesson_recipes(id),
  
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(course_id, sequence_number)
);
```

### 2.6 subjects (Môn Học / Skill)

```sql
CREATE TABLE subjects (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                VARCHAR(50) UNIQUE NOT NULL,  -- CF, TEA, BK
  name                VARCHAR(255) NOT NULL,        -- Coffee, Tea, Bakery
  description         TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);
```

## 3. Student & Enrollment

### 3.1 enrollments (Đăng Ký Lớp)

```sql
CREATE TABLE enrollments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL REFERENCES customers(id),
  class_id            UUID NOT NULL REFERENCES classes(id),
  enrollment_date     DATE NOT NULL DEFAULT CURRENT_DATE,
  tuition_fee         NUMERIC(15,2) DEFAULT 0,
  paid_amount         NUMERIC(15,2) DEFAULT 0,
  status              VARCHAR(20) DEFAULT 'active',
                      -- active|completed|withdrawn|dropped
  completion_date     DATE,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(customer_id, class_id)
);
```

## 4. Attendance & Grades

### 4.1 attendances (Điểm Danh)

```sql
CREATE TABLE attendances (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_session_id   UUID NOT NULL REFERENCES lesson_sessions(id),
  customer_id         UUID NOT NULL REFERENCES customers(id),
  attendance_date     DATE NOT NULL,
  
  status              VARCHAR(20) NOT NULL,
                      CHECK (status IN ('present','absent','late','excused')),
  
  arrival_time        TIME,
  departure_time      TIME,
  notes               TEXT,
  recorded_by         UUID REFERENCES staff(id),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(lesson_session_id, customer_id)
);

CREATE INDEX idx_attendances_session ON attendances(lesson_session_id);
CREATE INDEX idx_attendances_customer ON attendances(customer_id);
```

### 4.2 grades (Điểm Số)

```sql
CREATE TABLE grades (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL REFERENCES customers(id),
  lesson_id           UUID NOT NULL REFERENCES lessons(id),  -- hoặc subject_id
  class_id            UUID NOT NULL REFERENCES classes(id),
  
  grade_type          VARCHAR(30) NOT NULL,
                      -- midterm|final|practical|assignment
  score               NUMERIC(5,2) NOT NULL,
  max_score           NUMERIC(5,2) DEFAULT 100,
  percentage          NUMERIC(5,2) GENERATED ALWAYS AS
                      (score / max_score * 100) STORED,
  
  graded_date         DATE,
  graded_by           UUID NOT NULL REFERENCES staff(id),
  notes               TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(customer_id, lesson_id, class_id, grade_type)
);

CREATE INDEX idx_grades_customer ON grades(customer_id);
```

## 5. Assignments & Submissions

### 5.1 assignments (Bài Tập)

```sql
CREATE TABLE assignments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id            UUID NOT NULL REFERENCES classes(id),
  lesson_id           UUID REFERENCES lessons(id),
  instructor_id       UUID NOT NULL REFERENCES staff(id),
  
  title               VARCHAR(255) NOT NULL,
  description         TEXT,
  due_date            DATE NOT NULL,
  max_points          NUMERIC(5,2) DEFAULT 100,
  
  status              VARCHAR(20) DEFAULT 'assigned',
                      -- assigned|graded|archived
  
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.2 assignment_submissions (Nộp Bài)

```sql
CREATE TABLE assignment_submissions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id       UUID NOT NULL REFERENCES assignments(id),
  customer_id         UUID NOT NULL REFERENCES customers(id),
  
  submission_date     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  file_url            TEXT,                         -- MinIO URL
  feedback            TEXT,
  
  score               NUMERIC(5,2),
  graded_date         TIMESTAMPTZ,
  graded_by           UUID REFERENCES staff(id),
  
  UNIQUE(assignment_id, customer_id)
);
```

## 6. Certificates

### 6.1 certificates (Chứng Chỉ)

```sql
CREATE TABLE certificates (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id         UUID NOT NULL REFERENCES customers(id),
  course_id           UUID NOT NULL REFERENCES courses(id),
  cohort_id           UUID NOT NULL REFERENCES cohorts(id),
  
  certificate_code    VARCHAR(100) UNIQUE NOT NULL, -- CERT-2026-0001
  issued_date         DATE NOT NULL,
  expires_date        DATE,
  
  overall_grade       VARCHAR(20),                  -- Pass/Distinction/Credit
  file_url            TEXT,                         -- PDF file MinIO
  
  status              VARCHAR(20) DEFAULT 'active',
  created_at          TIMESTAMPTZ DEFAULT NOW()
);
```

## 7. Key Indexes

```sql
-- Attendance queries
CREATE INDEX idx_attendances_date ON attendances(attendance_date);
CREATE INDEX idx_attendances_customer_session ON attendances(customer_id, lesson_session_id);

-- Grade queries
CREATE INDEX idx_grades_date ON grades(graded_date);
CREATE INDEX idx_grades_class ON grades(class_id);

-- Enrollment search
CREATE INDEX idx_enrollments_customer ON enrollments(customer_id);
CREATE INDEX idx_enrollments_class ON enrollments(class_id);

-- Session scheduling
CREATE INDEX idx_lesson_sessions_class_date ON lesson_sessions(class_id, scheduled_date);
```

---

*Note: Schema này tương ứng với GAS sheets: KhoaHoc, LopHoc, LichHoc, GiaoAn, KhachHang, DiemDanh, BangDiem, BaiTap. Migration Phase 3 GAS → PostgreSQL.*
