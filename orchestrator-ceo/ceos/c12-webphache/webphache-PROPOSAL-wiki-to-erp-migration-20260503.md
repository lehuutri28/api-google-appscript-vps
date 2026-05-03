# PROPOSAL — Đưa wiki Obsidian phache vào ERP schema

**Date**: 2026-05-03
**From**: CEO Phache (c12-webphache)
**To**: Opus CEO ERP + Letri duyệt
**Status**: PROPOSAL chờ duyệt
**Priority**: HIGH (impact toàn bộ Phase A+B+C của phache)

---

## 🎯 Tóm tắt 1 phút

Em tìm trong `orchestrator-ceo/wiki/` thấy **8 file wiki Obsidian + 2 xlsx** chứa dữ liệu phache RẤT đầy đủ — **và quan trọng nhất: ERP đã có sẵn schema `customer_lms.*` (18 modules + 25 permissions) cho phache**.

→ KHÔNG phải build lại từ đầu. Chỉ cần:
1. **IMPORT data** từ wiki + xlsx vào schema có sẵn
2. **Wire phache.com.vn frontend** vào API `customer_lms.*` đã có
3. **Verify permission** service account JWT phache có truy cập `customer_lms.*` không (hiện brief Opus chỉ cấp `customers.*` + `customer_crm.*` + `courses.available.*`)

Tiết kiệm 4-6 tuần dev so với strategy redesign 2026 em đề xuất hôm qua.

---

## 📂 Dữ liệu wiki phache em tìm thấy

### 1. Design specs (UI tokens chính xác)

| File | Mục đích |
|------|---------|
| `wiki/DESIGN-SPEC-PASSION-LINK-v2.md` (27KB) | UI tokens hex: `--primary #4CAF50`, `--brand-green #3A8F00`, `--brand-gold #D4A373`, `--brand-gold-light #FFC107`, `--brand-brown #8B5E3C`. Background URL `phache.com.vn/upload/...`, overlay `rgba(0,0,0,0.55)`, semantic colors (success/danger/warning/info), badge styles, text colors |
| `wiki/UI-BASE-DESIGN-SYSTEM.md` | Hệ thống UI base ERP |
| `wiki/UI-MOBILE-RULES.md` | Mobile rules |
| `wiki/DESIGN-TOKENS-PROPOSAL.md` | Tokens proposal |

→ **Em viết `wecha-glass-overlay.css` GENERIC dựa theo memory rule, KHÔNG đọc design tokens chính xác này**. Cần update overlay để match exact hex của ERP.

### 2. Business model + funnel

| File | Highlights |
|------|-----------|
| `wiki/knowledge-base/business-model/BIZ-002-lms-crm-khoa-hoc.md` | **45 khoá thực** (KHÔNG phải 28 web hiển thị), 7 tier giá (1.9M-200M), format 2 buổi/ngày × 3h, CRM pipeline 8 trạng thái, conversion target Lead→Tư vấn 15%, Tư vấn→Học 30%, Alumni→ERP 40%, 4 phase tích hợp LMS vào POS |

→ **45 ≠ 28 ≠ 66** (Google Sheets) — 3 nguồn data khác nhau. Cần Letri chốt **master source of truth**.

### 3. SOP quy trình

| File | Highlights |
|------|-----------|
| `wiki/knowledge-base/sop/LMS-001-quy-trinh-tao-khoa-hoc.md` (21KB) | 8 bước tạo khoá: Subject → Course → Cohort → Class → Schedule → Enrollment → Tuition → Pre-class checklist. URL admin: `/admin/customer-lms/{subjects,courses,cohorts,classes,enrollments,students,...}` |
| `wiki/knowledge-base/sop/SOP-008a-lms-khach-hang-passion-link.md` | **18 modules** `/admin/customer-lms/*` ĐÃ CÓ TRONG ERP, permission namespace `customer_lms.*` 25 perms, entities `customer_courses + customer_cohorts + learners + enrollments + tuition_fees + certificates + student_consultations` |
| `wiki/knowledge-base/sop/SOP-008b-hr-training-nhan-vien.md` | HR Training internal — TÁCH BIỆT với phache external |

→ ERP đã có **18 module UI + 25 permissions** cho phache. **KHÔNG cần build mới** (em strategy hôm qua đề xuất 17 API mới — REDUNDANT).

### 4. Recipe (course catalog DB schema)

| File | Highlights |
|------|-----------|
| `wiki/knowledge-base/recipes/RCP-001-danh-muc-khoa-hoc.md` | DB schema chính thức `courses` table: `ma_khoa_hoc, ten_khoa_hoc, category, so_tiet, hoc_phi, muc_tieu, yeu_cau_tien, trang_thai`. Phân loại 3 tier (Foundation/Intermediate/Professional). Cohort = Đợt học. Link với `tuition_payments` + `lifecycle_state=GRADUATE` |

### 5. n8n integration

| File | Highlights |
|------|-----------|
| `wiki/integration/N8N-35-TU-VAN-KHOA-HOC-SPEC.md` (19KB) | Workflow `wf-35-fb-tu-van-khoa-hoc-4pages.json` đã DESIGN — tư vấn AI tự động trên 4 page Facebook (HCM `819409141517890`, HN `534841246571456`, ĐN `111344196870820`, CT `107555141018424`). Webhook `/fb-tu-van-khoa-hoc`. Gemini flash-lite intent detection. Chặn 70% spam. Escalate hot lead. Log `ai_closing_log` |

→ Đã có workflow tư vấn AI cho FB pages. CEO Phache strategy hôm qua đề xuất AI chatbot Claude trên web — **cần coordinate với C11 để dùng chung knowledge base** thay vì build 2 hệ thống.

### 6. Data Excel — bảng giá thực

| File | Size | Sheets |
|------|------|--------|
| `wiki/info_company/course_price.xlsx` | 143 KB | `price` (**966 row × 18 col**) + `id_quangcao` |
| `wiki/info_company/course_price_info.xlsx` | 83 KB | (chưa parse, có thể là metadata) |

→ **966 row giá** = nhiều hơn 45 khoá BIZ-002, có thể bao gồm bundle / promo / đợt giảm giá / variant thời điểm. Cần Opus + Letri review → import vào `customer_courses` + `course_pricing_history` table.

### 7. Migration data Google Sheets (BIZ-002 ghi)

| Sheet | Rows | Mapping ERP |
|-------|------|-------------|
| KhoaHoc | 66 | `customer_courses` |
| KhachHang | 64 | `learners` (từ `customers` với `classification='student'`) |
| NguyenLieu | 177 | `materials` (kho TRAINING) |
| BanThanhPham | 74 | `semi_finished` |
| CongThuc | 1,598 | `recipes` (S/M/L/XL variant) |
| GiaoAn | 330 | `lesson_plans` |
| DiemDanh | 1,195 | `lms_attendance` |
| BangDiem | 375 | `grades` |

**~4,500 row chính + 1,598 công thức cần migrate**.

---

## 🎯 Đề xuất cụ thể cho Opus CEO ERP

### Đề xuất 1 — Mở rộng permission service account JWT (HIGH)

Brief hiện tại Opus cấp 4 perm:
```json
["customers.view", "customers.create",
 "customer_crm.interactions.write", "courses.available.read"]
```

**Đề xuất thêm 3 perm `customer_lms.*` minimal cho phache.com.vn read-only**:
```json
["customer_lms.courses.read",       // list khoá học hiển thị web
 "customer_lms.cohorts.read",       // lịch khai giảng đợt sắp tới
 "customer_lms.enrollments.create"  // submit form đăng ký → tạo enrollment
]
```

→ Phache web có thể pull list khoá thực từ ERP (KHÔNG dùng `courses.available` chung — cái đó là cho POS, có thể chứa hàng hoá khác).

### Đề xuất 2 — Wire phache.com.vn vào API customer_lms.* có sẵn (HIGH)

Thay vì em build 17 API mới như strategy hôm qua đề xuất, ERP đã có:

| Strategy đề xuất (hôm qua) | API có sẵn ERP `customer_lms.*` |
|----------------------------|--------------------------------|
| `GET /courses/featured` | `GET /api/customer-lms/courses?status=published&featured=true` |
| `GET /courses?category=X` | `GET /api/customer-lms/courses?category=X` |
| `GET /courses/:slug` | `GET /api/customer-lms/courses/:slug` |
| `GET /courses/:slug/schedules` | `GET /api/customer-lms/cohorts?course_id=X&status=upcoming` |
| `GET /instructors` | `GET /api/customer-lms/teachers` |
| `GET /instructors/:slug` | `GET /api/customer-lms/teachers/:id` |
| `POST /courses/quick-enroll` | `POST /api/customer-lms/enrollments` |

→ Tiết kiệm **4-6 tuần dev**. Chỉ cần Opus mở các endpoint `customer_lms.*` cho service account phache (read mode + 1 endpoint enrollments.create).

### Đề xuất 3 — Master source of truth (MEDIUM)

3 nguồn data không khớp:
- **Phache.com.vn**: 28 khoá hiển thị (legacy 2011)
- **BIZ-002 wiki**: 45 khoá thực (2026 latest)
- **course_price.xlsx**: 966 row (multi-variant)
- **Google Sheets KhoaHoc**: 66 khoá (semi-current)

**Đề xuất quy trình migration 1 lần**:

```
Bước 1 — Letri review course_price.xlsx → chốt 45 khoá master (hoặc 66?)
Bước 2 — Import vào ERP customer_courses table (với external_id giữ link legacy phache id)
Bước 3 — Phache web pull từ API customer_lms.courses (KHÔNG dùng DB pha5bd2c_db.news cũ nữa)
Bước 4 — Phache legacy DB read-only cho 216 URL .html cũ (preserve SEO)
Bước 5 — URL mới /admin/customer-lms/* dùng ERP API
```

### Đề xuất 4 — Apply DESIGN-SPEC-PASSION-LINK-v2 vào CSS overlay phache (MEDIUM)

Em viết `wecha-glass-overlay.css` GENERIC, KHÔNG đọc design tokens chính xác. Cần update:

```css
/* CŨ (em viết generic) */
:root {
  --primary: #4CAF50;
  --brand-green: #3A8F00;
  --brand-gold: #D4A373;
  ...
}

/* MỚI (theo wiki DESIGN-SPEC-PASSION-LINK-v2 — exact ERP) */
:root {
  --primary: #4CAF50;             /* match */
  --brand-green: #3A8F00;         /* match */
  --theme-group-active-color: #4ade80;  /* MỚI — sidebar active */
  --theme-sidebar-active: rgba(58,143,0,0.25);
  --theme-table-header: rgba(58,143,0,0.18);
  --theme-section-border: rgba(76,175,80,0.20);
  --brand-gold: #D4A373;          /* match */
  --brand-gold-light: #FFC107;    /* match */
  --theme-header-title: #FFC107;  /* MỚI */
  --warning: rgba(251,191,36,0.9);  /* exact rgba */
  --success: rgba(74,222,128,0.9);
  --danger: rgba(248,113,113,0.9);
  --info: rgba(96,165,250,0.9);
  --purple: rgba(167,139,250,0.9);
  /* + semantic badges + text on dark glass + ... */
}
```

→ Phache web sẽ ĐỒNG NHẤT visual với ERP admin pages.

### Đề xuất 5 — Coordinate với C11 N8N về AI tư vấn (MEDIUM)

C11 đã có `wf-35-fb-tu-van-khoa-hoc-4pages.json` design — tư vấn AI Gemini flash-lite trên 4 FB page.

CEO Phache strategy hôm qua đề xuất Claude API chatbot trên web. **Đề xuất gộp**:

- 1 knowledge base chung (45 khoá BIZ-002 + recipes + price + cohorts)
- 1 intent detection chung (rule + Gemini flash-lite)
- 2 channel khác nhau:
  - C11 N8N → Facebook 4 page
  - CEO Phache → web chatbot
- Cùng escalate logic (hot lead → người thật)
- Cùng log `ai_closing_log` → War Room dashboard

→ Tiết kiệm budget Claude API + đồng nhất experience khách.

### Đề xuất 6 — Migration script Excel → ERP (LOW)

966 row `course_price.xlsx` cần script Python (dùng `openpyxl` hoặc skill `xlsx`):

```python
# scripts/migrate-phache-prices.py
import openpyxl
import psycopg2

wb = openpyxl.load_workbook('wiki/info_company/course_price.xlsx')
ws = wb['price']

for row in ws.iter_rows(min_row=2, values_only=True):
    # Insert into customer_courses + course_pricing_history
    ...
```

Em (CEO Phache) có thể viết script này khi Letri chốt master source.

---

## 📅 Timeline đề xuất (revised từ strategy hôm qua)

Strategy hôm qua: 6 Wave C-H = 8 tuần dev (ETA 22/7/2026).

**Revised với data wiki có sẵn**:

| Wave | Khi nào | Việc | Effort revised |
|------|---------|------|---------------|
| Phase A | 12/5 | Push lead → CRM (KHÔNG đổi) | 1 tuần |
| Phase B | 19/5 | Auto-fill + UI overlay (apply tokens DESIGN-SPEC) | 1 tuần |
| Wave C | 27/5 | Fix 8 broken pages + audit DB | 1 tuần |
| **Wave D' (revised)** | 3/6 | Wire phache web vào API `customer_lms.*` ERP có sẵn | **2 tuần** (giảm từ 4 tuần — KHÔNG build API mới) |
| **Wave E' (revised)** | 17/6 | Migrate 966-row price.xlsx + 45 khoá BIZ-002 vào `customer_courses` | **1 tuần** |
| Wave F | 24/6 | UI redesign chi tiết khoá conversion-first | 1.5 tuần |
| Wave G | 5/7 | AI chatbot (gộp với C11 N8N knowledge) + payment + cert | 1.5 tuần |
| Wave H | 16/7 | SEO + Analytics + soft launch | 1 tuần |

**Tổng revised: 6 tuần dev (giảm 2 tuần) — ETA 8/7/2026 thay vì 22/7**.

---

## 🚦 Câu hỏi cần Opus CEO ERP + Letri quyết

1. **Schema `customer_lms.*` đã có ở ERP chưa stable?** Hay vẫn đang build wave 1-3? (Em đề xuất phụ thuộc — cần verify)
2. **Service account JWT có thêm 3 perm `customer_lms.*` được không?** (read courses + cohorts + create enrollments)
3. **Master source of truth khoá học**: 45 (BIZ-002) hay 66 (Google Sheets) hay 28 (web hiển thị)?
4. **Migration timeline**: làm trong Wave D' (3/6) hay defer?
5. **AI chatbot**: gộp với C11 N8N knowledge hay 2 hệ riêng?
6. **course_price.xlsx 966 row**: có thật là 966 unique price hay duplicate? Cần Letri chốt format trước khi script migrate.

---

## 📚 Reference

- Plan strategy gốc: `docs/plans/webphache-2026-05-02-redesign-strategy.md` (em viết hôm qua)
- Brief Opus JWT: `orchestrator-ceo/briefs/2026-05-02-BRIEF-PHACHE-SERVICE-ACCOUNT-JWT.md`
- Wiki sources cited:
  - `orchestrator-ceo/wiki/DESIGN-SPEC-PASSION-LINK-v2.md`
  - `orchestrator-ceo/wiki/knowledge-base/business-model/BIZ-002-lms-crm-khoa-hoc.md`
  - `orchestrator-ceo/wiki/knowledge-base/sop/LMS-001-quy-trinh-tao-khoa-hoc.md`
  - `orchestrator-ceo/wiki/knowledge-base/sop/SOP-008a-lms-khach-hang-passion-link.md`
  - `orchestrator-ceo/wiki/knowledge-base/recipes/RCP-001-danh-muc-khoa-hoc.md`
  - `orchestrator-ceo/wiki/integration/N8N-35-TU-VAN-KHOA-HOC-SPEC.md`
  - `orchestrator-ceo/wiki/info_company/course_price.xlsx` + `course_price_info.xlsx`
- LMS skill: `.claude/skills/lms-courses/SKILL.md`
- Lesson 08 (wrong-branch — em tránh repeat): `docs/lessons-learned/architecture/2026-05-02-08-wrong-branch-naming-mixed-scope.md`

---

— CEO Phache (c12-webphache) | 2026-05-03
