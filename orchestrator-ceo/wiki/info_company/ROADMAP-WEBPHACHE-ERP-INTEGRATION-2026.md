# 🗺️ ROADMAP — Webphache.com.vn ↔ ERP Wecha INTEGRATION

> **Cập nhật**: 2026-05-07 sau session Wave 1→106 landing v8 production-ready (3 khoá tổng hợp Cao Cấp / Chuyên Nghiệp / Thương Hiệu)
>
> **Mục đích**: Chuyển từ landing tĩnh (HTML+CSS+JS standalone) → web app động sync 2 chiều với ERP Wecha. Lưu enrollment/cohort/menu master/giảng viên/testimonial từ ERP làm SoT (Single source of truth).
>
> **Owner**: Letri (decision) + C12 webphache (FE owner) + C5 customer-lms ERP (BE owner) + Opus orchestrate

---

## 📌 STATUS HIỆN TẠI (2026-05-07)

### ✅ Đã xong
- 3 landing v8 production tại `https://phache.com.vn/khoa-tong-hop/{cao-cap,chuyen-nghiep,thuong-hieu}.html`
- Trang index landing chọn 3 khoá `https://phache.com.vn/khoa-tong-hop/`
- SEO chuẩn (title/meta/og/keywords) + Schema.org Course + FAQ + Organization
- Sitemap.xml + robots.txt
- Video YouTube embed in-card 1-tap (Wave 102 + 105)
- Background mobile glass morphism tối ưu (Wave 106)
- Form đăng ký UI sẵn sàng (modal step 1+2)

### ⚠️ CHƯA WIRE BACKEND
- **Form submit chỉ lưu localStorage browser khách** → anh không thấy data
- **API endpoint `/api/customer-lms/enrollments` placeholder** → fetch fail silent
- Lịch khai giảng cố định = banner placeholder "đang đồng bộ ERP"
- Menu / giảng viên / testimonial / video YouTube đều hardcode HTML

---

## 🎯 PHASE A — APPS SCRIPT TRUNG GIAN (1-2 TUẦN, NHANH)

> **Mục đích**: Có data flow ngay, không chờ ERP rebuild module.

### A1. Form đăng ký → Google Sheets + Telegram

**Backend**: Apps Script Web App (free)
- Sheet `ENROLLMENTS_2026` — schema:
  | Cột | Field | Ví dụ |
  |---|---|---|
  | A | created_at | 2026-05-07 14:23 |
  | B | name | Nguyễn Văn A |
  | C | phone_normalized | 0901234567 |
  | D | email | a@gmail.com |
  | E | course_code | 552 / 553 / 635 |
  | F | course_name | Tổng Hợp Chuyên Nghiệp |
  | G | location | TP.HCM / HN / CT / DN / Online |
  | H | preferred_month | 2026-06 |
  | I | preferred_week | tuan-2 |
  | J | preferred_time | sang / chieu / toi / cuoi-tuan |
  | K | note | "Em bận T3-T5" |
  | L | source | landing-v8 / index |
  | M | status | NEW / CONTACTED / CONFIRMED / CANCELLED |
  | N | assigned_to | Tên nhân viên |
  | O | utm_source / utm_campaign | fb-ads / google-ads |

**Frontend**: đổi 1 dòng trong 3 file landing
```js
const ENROLL_ENDPOINT = 'https://script.google.com/macros/s/{ID}/exec';
```

**Notification**: Apps Script → Telegram Bot API → push group "Sales Passion Link" mỗi enrollment trong 5 giây.

### A2. Lịch khai giảng → Google Sheets

Sheet `COHORTS_OPEN` — schema đã design ở [`COHORT-API-INTEGRATION-PLAN.md`](COHORT-API-INTEGRATION-PLAN.md).

Apps Script Web App `doGet?course=552` → JSON → 3 landing fetch + render section "Đợt cố định sắp tới".

### A3. Menu MASTER → Google Sheets

Sheet `MENU_MASTER` (file đã có ở `c12-webphache/data/menu-master-passion-link-3-comprehensive-courses-claude-excell.xlsx` — chuyển sang Google Sheets):
- 18 nhóm × ~149 món × 3 khoá
- Cột: course_code, group_name, dish_name, image_url, recipe_brief, is_signature, sort_order

Apps Script `doGet?course=553&group=brulee-tea` → JSON → render trên landing.

**Effort**: ~3-5 ngày C12 build.

### A4. Giảng viên / Testimonial / YouTube videos → Google Sheets

Sheet `INSTRUCTORS`, `TESTIMONIALS`, `YOUTUBE_VIDEOS`. Apps Script API → landing render dynamic. Ngừng hardcode HTML.

**Effort**: ~5-7 ngày.

---

## 🚀 PHASE B — REWRITE FRONTEND THÀNH SPA (1-2 THÁNG, MEDIUM)

> **Mục đích**: Code lại UI từ HTML standalone → React/Next.js để dễ maintain + scale 10+ landing pages.

### B1. Stack
- **Framework**: Next.js 15 (App Router) + TypeScript
- **Style**: Tailwind CSS + shadcn/ui (giữ Crystal Glass + matcha green design system)
- **State**: Zustand (cart, modal, user)
- **Form**: react-hook-form + Zod validation
- **Auth khách**: Magic link email (NextAuth) — chỉ cần để track lịch sử đơn
- **Hosting**: Vercel (free tier) hoặc VPS phache (Nginx + PM2)

### B2. File structure
```
apps/webphache/
├── app/
│   ├── page.tsx                    # Trang chủ phache.com.vn
│   ├── khoa-tong-hop/
│   │   ├── page.tsx                # Landing chọn 3 khoá (= index hiện tại)
│   │   ├── [slug]/page.tsx         # Cao Cấp / Chuyên Nghiệp / Thương Hiệu (dynamic)
│   ├── khoa-le/[slug]/page.tsx     # 12+ khoá lẻ (Trà Sữa / Cà Phê / Sinh Tố / Smoothie...)
│   ├── lich-khai-giang/page.tsx
│   ├── giang-vien/[slug]/page.tsx
│   ├── blog/[slug]/page.tsx
│   ├── api/
│   │   ├── enrollments/route.ts    # POST → ERP customer-lms
│   │   ├── cohorts/route.ts        # GET ?course=552
│   │   ├── menu/route.ts           # GET ?course=553
│   ├── tai-khoan/page.tsx          # Khách xem lịch sử đăng ký + thanh toán
├── components/                     # CourseCard, CohortCard, EnrollmentForm...
├── lib/erp-client.ts               # Client gọi ERP Wecha API
├── locales/vi.json
```

### B3. SEO + Performance
- ISR (Incremental Static Regen) — pre-render 15+ trang khoá học, revalidate mỗi 1h khi ERP cập nhật
- Image optimization (next/image) — auto WebP, lazy load
- LCP < 1.5s, CLS < 0.05 — chuẩn Core Web Vitals

### B4. Design system kế thừa
- 100% giữ Crystal Glass (matcha green #4CAF50 + nâu #8B5E3C + tea gold #D4A373)
- Be Vietnam Pro + Lexend font
- Background ảnh trà / cà phê / sinh tố / nước ép / trà sữa
- Memory rule: `feedback_ui_wecha_crystal_glass`

**Effort**: ~6-8 tuần (1 dev fulltime hoặc 2 dev parttime).

---

## 🏗️ PHASE C — ERP MODULE customer-lms (2-3 THÁNG, LONG-TERM SoT)

> **Mục đích**: Chuyển từ Apps Script intermediate → ERP module thật. ERP là Single Source of Truth.

### C1. Database schema (Postgres ERP Wecha)

```sql
-- Khoá học
CREATE TABLE lms_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_code TEXT UNIQUE NOT NULL,        -- 552 / 553 / 635 / 34 (trà sữa) ...
  slug TEXT UNIQUE NOT NULL,               -- cao-cap / chuyen-nghiep
  course_type TEXT NOT NULL,               -- TONG_HOP / LE / CHUYEN_DE / CEO_MENTOR
  name TEXT NOT NULL,
  short_name TEXT,
  description TEXT,
  hero_video_youtube_id TEXT,
  base_price BIGINT NOT NULL,
  discount_price BIGINT,
  duration_days INT,
  total_sessions INT,
  group_size_min INT DEFAULT 2,
  group_size_max INT DEFAULT 5,
  total_dishes INT,
  total_groups INT,
  has_certificate BOOLEAN DEFAULT TRUE,
  warranty_months INT DEFAULT 2,            -- 2 cho 552/553, ∞ cho 635
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Đợt khai giảng
CREATE TABLE lms_cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_code TEXT UNIQUE NOT NULL,        -- C-2026-05-001
  course_id UUID REFERENCES lms_courses(id),
  course_code TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_seats INT NOT NULL,
  seats_left INT NOT NULL,
  branch_id UUID REFERENCES branches(id), -- HCM / HN / CT / DN
  time_slot TEXT,                           -- MORNING / AFTERNOON / EVENING / WEEKEND
  status TEXT DEFAULT 'OPEN',               -- OPEN / FULL / CLOSED / ARCHIVED
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_cohort_course_status_date ON lms_cohorts(course_code, status, start_date);

-- Đăng ký (lead → enrolled → completed)
CREATE TABLE lms_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_code TEXT UNIQUE NOT NULL,    -- E-2026-05-001234
  -- Thông tin khách
  customer_id UUID REFERENCES customers(id), -- Link sang module CRM khi confirm
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  phone_normalized TEXT NOT NULL,           -- Index search
  email TEXT,
  -- Khoá đăng ký
  course_id UUID REFERENCES lms_courses(id),
  course_code TEXT NOT NULL,
  cohort_id UUID REFERENCES lms_cohorts(id), -- NULL khi PENDING_SCHEDULE
  -- Lịch linh động khách chọn
  preferred_month TEXT,
  preferred_week TEXT,
  preferred_time TEXT,
  preferred_branch_id UUID REFERENCES branches(id),
  note TEXT,
  -- Status flow
  status TEXT DEFAULT 'NEW',                -- NEW → CONTACTED → CONFIRMED → DEPOSITED → ENROLLED → COMPLETED → CERTIFIED
  assigned_to UUID REFERENCES users(id),    -- Nhân viên sales
  -- Tài chính
  total_price BIGINT,
  deposit_amount BIGINT DEFAULT 500000,
  deposit_paid_at TIMESTAMPTZ,
  full_paid_at TIMESTAMPTZ,
  refund_at TIMESTAMPTZ,
  -- Tracking
  source TEXT,                              -- landing-v8 / fb-ads / google-ads / referral
  utm_source TEXT, utm_campaign TEXT, utm_medium TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Menu master (149+ món)
CREATE TABLE lms_dishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES lms_courses(id),
  group_name TEXT,                          -- 18 nhóm: Trà sữa Đài Loan / Brulee Tea / Cafe máy ...
  dish_name TEXT NOT NULL,
  image_url TEXT,
  recipe_brief TEXT,                        -- Public OK
  recipe_full TEXT,                         -- Internal only — bảo mật, RBAC
  cost_per_serving BIGINT,                  -- Internal
  suggested_price BIGINT,
  is_signature BOOLEAN DEFAULT FALSE,
  sort_order INT
);

-- Giảng viên
CREATE TABLE lms_instructors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  display_name TEXT,                        -- "Cô Vy" / "Thầy Đức Anh"
  slug TEXT UNIQUE,
  job_title TEXT,
  bio TEXT,
  avatar_url TEXT,
  years_experience INT,
  specialties TEXT[],
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT
);

-- Testimonial / Khai trương quán
CREATE TABLE lms_testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT,                       -- "Anh T. — TP.HCM" (anonymous OK)
  shop_name TEXT,                           -- "Quán Trà Sữa Guihua"
  location TEXT,
  graduated_course_id UUID REFERENCES lms_courses(id),
  graduated_year INT,
  youtube_id TEXT,
  thumbnail_url TEXT,
  testimonial_text TEXT,
  rating INT,                               -- 1-5
  is_featured BOOLEAN DEFAULT FALSE,
  sort_order INT
);
```

### C2. API endpoints

```
PUBLIC (no auth):
GET  /api/public/courses                    # List 15+ khoá
GET  /api/public/courses/:slug              # Detail
GET  /api/public/cohorts?course=552&from=now&limit=8
GET  /api/public/dishes?course=553&group=brulee
GET  /api/public/instructors
GET  /api/public/testimonials?course=552&featured=true&limit=10
POST /api/public/enrollments                # Tạo lead

CUSTOMER (magic link auth):
GET  /api/customer/me/enrollments
POST /api/customer/me/upload-payment-proof

ADMIN (RBAC):
GET  /api/admin/lms/enrollments?status=NEW&assigned_to=me
PATCH /api/admin/lms/enrollments/:id        # Update status, assign
POST  /api/admin/lms/cohorts                # CRUD đợt
POST  /api/admin/lms/dishes                 # CRUD menu
```

### C3. ERP UI module mới

```
apps/erp/admin/lms/
├── enrollments/page.tsx                    # Kanban: NEW → CONTACTED → CONFIRMED → DEPOSITED → ENROLLED
├── cohorts/page.tsx                        # Calendar view + table
├── courses/page.tsx                        # CRUD course detail
├── dishes/page.tsx                         # CRUD menu + image upload
├── instructors/page.tsx
├── testimonials/page.tsx
├── reports/page.tsx                        # Doanh thu tháng / tỉ lệ chốt / ROI marketing
```

**Effort**: ~10-12 tuần (1 BE + 1 FE).

### C4. Workflow khách → nhân viên → cohort

```
1. Khách điền form landing → POST /api/public/enrollments
2. ERP tạo enrollment status=NEW + push notification cho sales theo location khách chọn
3. Sales gọi trong 15 phút → status=CONTACTED, ghi note
4. Khách đồng ý → sales tạo QR cọc 500k → status=CONFIRMED khi nhận tiền
5. Sales match cohort phù hợp:
   - Có cohort OPEN khớp → assign cohort_id, status=ENROLLED
   - Không có → mở cohort mới (cần ≥2 HV) hoặc đề xuất cohort gần nhất
6. Học xong → status=COMPLETED, cấp chứng chỉ → CERTIFIED
```

---

## 📅 TIMELINE ĐỀ XUẤT

| Phase | Task | Effort | Đề xuất bắt đầu |
|---|---|---|---|
| **A1** | Form → Sheets + Telegram | 1-2 ngày | NGAY (tuần này) |
| **A2** | Cohort sheet → JSON API | 2-3 ngày | Sau A1 |
| **A3** | Menu Master → JSON | 3-5 ngày | Tuần 2 |
| **A4** | Instructors / Testimonials → JSON | 5-7 ngày | Tuần 3 |
| **B1-4** | Rewrite SPA Next.js | 6-8 tuần | Tháng 6/2026 |
| **C1-2** | ERP DB schema + API | 4 tuần | Song song với B (tháng 6) |
| **C3** | ERP admin UI | 6 tuần | Sau C1-2 (tháng 7-8) |
| **C4** | Migrate Sheets → ERP | 1 tuần | Cuối tháng 8 |

---

## 💰 BUDGET ƯỚC LƯỢNG (chỉ Letri ra quyết định)

| Phase | Cost | Note |
|---|---|---|
| A | 0₫ | Apps Script + Sheets + Telegram đều free |
| B | ~80-120tr | 6-8 tuần dev fulltime |
| C | ~150-200tr | BE + FE 10-12 tuần |
| Hosting B+C | ~500k/tháng | VPS tăng tier hoặc Vercel Pro |

---

## ⚠️ DECISION POINTS — ANH CHỐT TRƯỚC KHI EM TRIỂN KHAI

1. **Phase A1 (Sheets + Telegram)** — anh share Sheets MENU MASTER + Telegram bot token? → em wire trong 1 ngày.
2. **Phase B (Rewrite SPA)** — code lại bằng Next.js hay giữ HTML standalone scale lên 15+ landing? Khi quyết Next.js, cần thuê 1-2 dev fulltime.
3. **Phase C** — module ERP customer-lms này có conflict với module C5 Khách hàng đang build không? (Letri đã chốt 4/5 customer-lms riêng vì khách lead chưa thành customer chính thức).
4. **Migration data cũ** — có 3000+ học viên cũ ở đâu? Excel? Cần import vào ERP khi C-1 ready.

---

**📍 File path**: `orchestrator-ceo/wiki/info_company/ROADMAP-WEBPHACHE-ERP-INTEGRATION-2026.md`
**👤 Owner**: Letri (decision) + C12 (FE) + C5 (BE ERP) + Opus orchestrate
**📅 Created**: 2026-05-07 sau Wave 106 production-ready
**🔗 Related**:
- [`COHORT-API-INTEGRATION-PLAN.md`](COHORT-API-INTEGRATION-PLAN.md) — 3-phase chi tiết hơn cho riêng cohort
- [`HANDOVER-LANDING-V8-2026-05-06-EOD.md`](../../ceos/handovers/HANDOVER-LANDING-V8-2026-05-06-EOD.md) — handover landing v8
- Memory `project_2_websites_sync_to_erp` — phache + nguyenlieuantoan cùng sync ERP
- Memory `project_landing_v8_passion_link` — quy ước landing
