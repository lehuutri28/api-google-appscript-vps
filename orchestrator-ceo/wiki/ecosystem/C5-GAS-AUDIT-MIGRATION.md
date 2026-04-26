# C5-GAS-AUDIT-MIGRATION.md

**Owner:** C5 CEO People & Ecosystem  
**Created:** 2026-04-21  
**Status:** DRAFT — Audit baseline, chưa execute migration  
**Scope:** Google Apps Script LMS → Wecha Ecosystem ERP (NestJS + PostgreSQL)

---

## 1. Audit Overview

### Mục tiêu

Audit toàn bộ 8 màn giao diện GAS (bỏ GiaoDienHocKy.html) để:
1. Hiểu UI/UX pattern đang hoạt động tốt → **reuse**, không rewrite
2. Map từng màn sang module Ecosystem mới tương ứng
3. Lập kế hoạch migrate 22 Google Sheets → ~40 PostgreSQL tables
4. Xác định module mới hoàn toàn (không có GAS pattern)
5. Liệt kê risk cao trước khi execute

### Approach: Reuse — Refactor — Extend

```
GAS pattern (UI/UX)          Ecosystem mới (Next.js + NestJS)
──────────────────           ─────────────────────────────────
Glass morphism table    →    Giữ nguyên design system
SPA hash routing        →    Next.js App Router
Inline edit table row   →    React controlled input + PATCH API
Multi-filter bar        →    Server-side filter params
Auto-save debounce      →    useDebounce + optimistic update
Mobile card transform   →    Tailwind responsive breakpoints
```

**Nguyên tắc:** KHÔNG rewrite GAS từ đầu. Mọi pattern đã được user validate → wrap thành component chuẩn trong design system Ecosystem.

---

## 2. Map 7 Màn GAS → Module Ecosystem Mới

### Bảng tổng hợp

| GAS Screen | Core Function | Data Sources (Sheets) | Map sang Ecosystem Module | Migration Note |
|------------|---------------|----------------------|--------------------------|----------------|
| GiaoDienDiem.html | Nhập điểm, xem điểm, tính điểm TB | BangDiem, DiemBaiTap, MonHoc, LopHoc, KhachHang | LMS → Grade Management Module | Giữ UI table + filter, add export CSV |
| GiaoDienDiemDanh.html | Mark attendance, lịch sử, thống kê vắng | DiemDanh, LopHoc, KhachHang, LichHoc | LMS → Attendance Tracking + Session Management | Add `lesson_session_id` → auto trigger BOM deduction |
| GiaoDienHocSinh.html | CRUD học viên, hồ sơ, filter, thống kê | KhachHang, HocSinhStats, LienKetTV, HocPhi | Customer 360 → Learner Profile + Alumni Profile | CRITICAL: unified Customer 360 schema, multi-identity |
| GiaoDienLich.html | Calendar view, xem lịch học, tạo lịch | LichHoc, LopHoc, PhongHoc, GiaoVien | LMS → Schedule Management Module | Add room capacity, instructor availability, lesson_session link |
| GiaoDienLop.html | CRUD lớp, assign học viên, danh sách | LopHoc, KhoaHoc, GiaoVien, KhachHang | LMS → Class Management Module | Add cohort logic, multi-instructor, lesson plan link |
| GiaoDienMon.html | CRUD khoá học, môn học, giáo án | KhoaHoc, MonHoc, GiaoAn, CongThuc, MonHocItem | LMS → Curriculum Module + Lesson Recipe Management | Add BOM link, recipe version control |
| GiaoDienThongKe.html | Dashboard metrics, chart, báo cáo | Tất cả sheets | Analytics → Training Dashboard + Ecosystem Dashboard (2 panel) | Tách rõ: LMS Analytics vs Ecosystem Business Analytics |
| GiaoDienTuVan.html | Quản lý pipeline, KPI tư vấn viên, leads | TuVan, LienKetTV, KhachHang, HocPhi | CRM → Sales Pipeline + Consultant Dashboard | Add lifecycle state, conversion tracking, Alumni transition |

---

### 2.1 GiaoDienDiem.html — Grade Management

**Core function:** Nhập điểm, xem bảng điểm, tính điểm trung bình  
**Map sang:** `LMS → Grade Management Module`

**UI Pattern cần giữ:**
- Table inline edit: click cell → input → blur → auto save
- Filter bar: Lớp / Môn / Đợt học
- Highlight ô điểm thấp (< 5) bằng màu đỏ

**New features:**
- Export CSV / Excel
- Bulk import điểm từ file
- Grade formula tùy chỉnh theo khoá học

---

### 2.2 GiaoDienDiemDanh.html — Attendance Tracking

**Core function:** Mark attendance theo buổi học, xem lịch sử, báo cáo vắng  
**Map sang:** `LMS → Attendance Tracking Module + Session Management`

**UI Pattern cần giữ:**
- Calendar-based mark (checkbox từng học viên)
- Thống kê tỷ lệ có mặt theo lớp

**Migration critical:**
- Thêm `lesson_session_id` vào mỗi record điểm danh
- Khi điểm danh buổi thực hành → auto trigger `BOM Deduction Event` (ADR-002)
- Link với Training Inventory để trừ nguyên liệu tiêu hao

---

### 2.3 GiaoDienHocSinh.html — Customer 360 / Learner Profile

**Core function:** CRUD học viên, xem hồ sơ đầy đủ, filter multi-field, thống kê  
**Map sang:** `Customer 360 → Learner Profile + Alumni Profile`

**UI Pattern cần giữ:**
- Card profile + tab chi tiết (thông tin cá nhân / lịch sử học / thanh toán)
- Tìm kiếm fuzzy theo tên / SĐT / email
- Badge trạng thái (Đang học / Đã tốt nghiệp / Tư vấn)

**Migration CRITICAL:**
- `KhachHang` → unified `customers` table với `customer_identities`
- Một customer có thể có nhiều identity: `LEARNER`, `ALUMNI`, `SUPPLIER`, `B2B_PARTNER`
- Không duplicate record — dùng `phone_hash` làm merge key
- `HocSinhStats` → tính toán lại từ transaction thay vì lưu static

---

### 2.4 GiaoDienLich.html — Schedule Management

**Core function:** Calendar view lịch học, tạo / sửa lịch, xem theo GV/phòng  
**Map sang:** `LMS → Schedule Management Module`

**UI Pattern cần giữ:**
- Calendar weekly/monthly view
- Color coding theo lớp/GV
- Drag-drop thay đổi lịch (nếu GAS có → giữ)

**New features:**
- Room capacity check (không đặt phòng quá sức chứa)
- Instructor availability conflict detection
- Link `LichHoc` → `lesson_session` → trigger BOM khi buổi học thực hành

---

### 2.5 GiaoDienLop.html — Class Management

**Core function:** CRUD lớp, assign học viên vào lớp, xem danh sách  
**Map sang:** `LMS → Class Management Module`

**UI Pattern cần giữ:**
- Table lớp với drill-down vào danh sách học viên
- Quick assign học viên (modal search + add)
- Trạng thái lớp: Đang tuyển / Đang học / Đã kết thúc

**New features:**
- Cohort logic: `LopHoc` thuộc `DotHoc` (cohort), không thuộc HocKy
- Multi-instructor: một lớp có thể có GV chính + GV phụ
- Link lesson plan template theo khoá học

---

### 2.6 GiaoDienMon.html — Curriculum + Lesson Recipe

**Core function:** CRUD khoá học, môn học, giáo án, công thức món học  
**Map sang:** `LMS → Curriculum Module + Lesson Recipe Management`

**UI Pattern cần giữ:**
- Tree view: KhoaHoc → MonHoc → GiaoAn (buổi học)
- Inline edit nội dung giáo án
- Tab CongThuc / MonHocItem (nguyên liệu cần cho buổi thực hành)

**Migration CRITICAL:**
- `CongThuc.ThanhPhan` dạng JSON denormalized → parse + normalize sang `lesson_recipe_bom`
- Add recipe version control (version history khi thay đổi nguyên liệu)
- Link BOM → ADR-002 multi-level BOM engine

---

### 2.7 GiaoDienThongKe.html — Analytics Dashboard (2 Panel)

**Core function:** Dashboard metrics, chart, báo cáo tổng hợp  
**Map sang:** `Analytics → Training Dashboard + Ecosystem Dashboard`

**UI Pattern cần giữ:**
- KPI card top + chart section + table section
- Filter theo thời gian / lớp / khoá học
- Export report PDF / Excel

**Tách thành 2 panel:**

| Panel | Metrics |
|-------|---------|
| Training Dashboard | Tỷ lệ điểm danh, điểm TB, tỷ lệ tốt nghiệp, doanh thu học phí |
| Ecosystem Dashboard | 6 Revenue Stream: học phí / nguyên liệu / ERP license / marketing / equipment / ops |

---

### 2.8 GiaoDienTuVan.html — Sales Pipeline + Consultant Dashboard

**Core function:** Quản lý leads, pipeline tư vấn, KPI tư vấn viên  
**Map sang:** `CRM → Sales Pipeline + Consultant Dashboard`

**UI Pattern cần giữ:**
- Kanban pipeline: Lead → Tư vấn → Đăng ký → Đã học → Alumni
- Table danh sách leads với quick edit
- KPI card tư vấn viên (số lead / conversion rate / doanh thu)

**New features:**
- Lifecycle state machine: `LEAD → PROSPECT → ENROLLED → ACTIVE_LEARNER → ALUMNI → SUPPLY_CUSTOMER`
- Conversion tracking: từ lead → đăng ký mất bao nhiêu ngày, bao nhiêu contact
- Alumni transition: tốt nghiệp → tự động tạo Supply Account nếu opt-in

---

## 3. GAS Pattern Reuse Inventory

| Pattern | Mô tả | Màn GAS | Reuse sang Ecosystem |
|---------|--------|---------|---------------------|
| Glass Morphism table | `backdrop-filter: blur(10px)`, border rgba, shadow kính | Tất cả màn | Giữ nguyên làm design system baseline |
| Mobile card transform | Table collapse → card layout trên màn < 768px | Tất cả màn | Standard responsive pattern — Tailwind `@screen md` |
| SPA hash routing | `#giaodien-diem`, `#giaodien-lop`... navigation | SpaRouter.gs | Adapt sang Next.js App Router + dynamic segments |
| Inline edit | Click cell → `<input>` → blur → auto POST | GiaoDienDiem, DiemDanh | React controlled input + `PATCH /api/...` + optimistic update |
| Multi-filter bar | Dropdown filter theo ngày / lớp / GV + Apply button | ThongKe, DiemDanh | Server-side filter params, URL query string persistence |
| Auto-save | `setTimeout` save khi blur input (giáo án) | GiaoDienMon (GiaoAn) | `useDebounce(500ms)` + `PATCH` API + toast notification |

**Lưu ý:** 6 pattern trên đã được user validate qua thực tế vận hành → **không thay đổi UX flow**, chỉ thay underlying technology.

---

## 4. Data Migration Map

### 4.1 Bảng mapping đầy đủ

| GAS Sheet | PostgreSQL Table | Migration Strategy |
|-----------|-----------------|-------------------|
| KhachHang | `customers` + `customer_identities` | Merge: assign `identity_type=LEARNER`, dùng phone_hash làm merge key |
| HocSinhStats | `customer_ltv_snapshot` | Tính lại từ `financial_transactions` thay vì import static |
| TuVan | `users` (role=CONSULTANT) | Tạo user account, map KPI cũ sang dashboard mới |
| LienKetTV | `customer_assignments` | FK `customers.id` + `users.id` (consultant) |
| KhoaHoc | `courses` | Direct map |
| DotHoc | `cohorts` | Direct map — **DotHoc ≠ HocKy**, dùng `cohort_code` |
| LopHoc | `classes` | Direct map, add `lesson_plan_template_id` |
| MonHoc | `subjects` | Direct map |
| LichHoc | `schedules` | Direct map, add `room_id`, `lesson_session_id` |
| DiemDanh | `attendances` | Direct map, add `lesson_session_id` |
| BangDiem | `grade_records` | Direct map |
| BaiTap | `assignments` | Direct map |
| DiemBaiTap | `assignment_submissions` | Direct map |
| MonHocItem | `lesson_recipes` (prefix: `RCP-*`) | Map với recipe schema mới (ADR-002) |
| NguyenLieu | `training_materials` (prefix: `TRN-*`) | Map với schema ADR-001 |
| BanThanhPham | `training_semi_finished` (prefix: `TRN-SF-*`) | ThanhPhan JSON → `semi_finished_bom` rows |
| CongThuc | `lesson_recipe_bom` | Parse JSON `ThanhPhan` → normalize rows (CRITICAL) |
| GiaoAn | `lesson_plans` | Map buổi học → `lesson_session` |
| QuanLyMenu | `menus` | Direct map |
| HocPhi | `tuition_payments` | Direct map |
| ThuChi | `financial_transactions` | Direct map, add `stream_tag` (6 revenue stream) |
| NguoiDung | `users` | Merge, bcrypt tất cả passwords |
| ChucVu | `roles` | Map sang RBAC enterprise roles |
| Quyen | `permissions` | Map sang namespace `ANTIGRAV-001` |

**Tổng:** 24 sheets → ~40 PostgreSQL tables (do normalize JSON + split identity)

### 4.2 Thứ tự dependency khi migrate

```
Layer 1 (no FK):   roles, permissions, courses, subjects
Layer 2:           users (FK roles), customers (no FK)
Layer 3:           customer_identities (FK customers), cohorts (FK courses)
Layer 4:           classes (FK cohorts, subjects), customer_assignments (FK customers, users)
Layer 5:           schedules (FK classes), lesson_plans (FK classes, subjects)
Layer 6:           attendances (FK schedules, customers), grade_records (FK classes, customers)
Layer 7:           financial_transactions (FK customers), tuition_payments (FK customers, classes)
Layer 8:           training_materials, lesson_recipes, lesson_recipe_bom (ADR-001/002)
```

---

## 5. New Modules Không Có Trong GAS

Các module này cần **build from scratch** — không có GAS pattern để reuse:

| Module | Mô tả | Owner CEO |
|--------|--------|-----------|
| Alumni Profile & Supply Account | Customer chuyển đổi từ LEARNER → ALUMNI → nhà cung cấp nguyên liệu | C5 |
| Training Inventory (ADR-001) | Kho nguyên liệu đào tạo RIÊNG, warehouse_type=TRAINING | C5 |
| Multi-level BOM Engine (ADR-002) | Tính nguyên liệu cho buổi thực hành theo số học viên | C5 + C3 |
| Disposal & Marketing Funnel (ADR-003) | Xử lý thành phẩm dư sau buổi học: staff meal, sale, marketing dish | C5 |
| Customer 360 Unified | Unified identity: LEARNER + ALUMNI + SUPPLIER + B2B_PARTNER | C5 + C1 |
| Ecosystem Dashboard (6 streams) | Revenue tracking: học phí / nguyên liệu / ERP license / marketing / equipment / ops | C5 + C7 |

**Ưu tiên build:** Training Inventory (ADR-001) → BOM Engine (ADR-002) → Customer 360 → Alumni Transition

---

## 6. Migration Risks & Mitigation

| Risk | Mức độ | Mitigation |
|------|--------|-----------|
| `CongThuc.ThanhPhan` dạng JSON denormalized | HIGH | Viết migration script parse JSON → normalize thành rows trong `lesson_recipe_bom` |
| Password plain text trong bảng `NguoiDung` | CRITICAL | bcrypt toàn bộ passwords trước khi insert vào `users`. Không import raw. |
| `DotHoc` vs `HocKy` nhầm lẫn khái niệm | MEDIUM | Map `DotHoc` → `cohorts`. Archive `HocKy` sheet. Không tạo bảng `semesters`. |
| `KhachHang` không có multi-identity | HIGH | Tạo bảng `customer_identities` với `identity_type` enum. Mỗi KhachHang cũ → 1 identity LEARNER. |
| GAS execution time limit (6 phút/chạy) không còn | POSITIVE | Không còn cần workaround. Batch job PostgreSQL chạy thoải mái. |
| 30 Sheets → 40+ PostgreSQL tables theo đúng thứ tự dependency | MEDIUM | Migration script theo Layer 1→8 ở mục 4.2. Test rollback mỗi layer. |
| Dữ liệu điểm danh thiếu `lesson_session_id` (chưa có trong GAS) | MEDIUM | Backfill: match DiemDanh.NgayHoc + DiemDanh.LopId → schedules → tạo lesson_session |
| Duplicate `KhachHang` theo SĐT | MEDIUM | Dedup bằng `phone_hash` trước khi insert. Flag duplicate để admin review. |

---

## 7. Migration Sequence (Phase)

### Phase 1 — Pre-migrate: Schema + Seed
- Design PostgreSQL schema hoàn chỉnh (40 tables)
- Seed: roles, permissions, courses template
- Setup migration script framework (TypeScript + pg)
- Thời gian: 3-5 ngày

### Phase 2 — Auth + RBAC
- Migrate `NguoiDung` → `users` (bcrypt passwords)
- Migrate `ChucVu` → `roles`
- Migrate `Quyen` → `permissions`
- Test login flow
- Thời gian: 1-2 ngày

### Phase 3 — Core LMS
- Migrate `KhoaHoc`, `DotHoc`, `LopHoc`, `MonHoc` → `courses`, `cohorts`, `classes`, `subjects`
- Migrate `KhachHang` → `customers` + `customer_identities`
- Migrate `LienKetTV`, `TuVan` → `customer_assignments`, `users`
- Migrate `LichHoc`, `GiaoAn` → `schedules`, `lesson_plans`
- Migrate `DiemDanh`, `BangDiem` → `attendances`, `grade_records`
- Thời gian: 5-7 ngày

### Phase 4 — Finance + Payments
- Migrate `HocPhi` → `tuition_payments`
- Migrate `ThuChi` → `financial_transactions` (add `stream_tag`)
- Validate số liệu tổng khớp GAS
- Thời gian: 2-3 ngày

### Phase 5 — FnB + Training Inventory (ADR-001/002)
- Migrate `NguyenLieu` → `training_materials` (TRN-* namespace)
- Migrate `BanThanhPham` → `training_semi_finished`
- Parse + normalize `CongThuc.ThanhPhan` JSON → `lesson_recipe_bom`
- Migrate `MonHocItem` → `lesson_recipes` (RCP-*)
- Thời gian: 5-7 ngày (parse JSON là việc nặng)

### Phase 6 — Ecosystem Extensions
- Build Alumni Profile + Supply Account transition flow
- Build Customer 360 unified view
- Build Ecosystem Dashboard (6 revenue stream)
- Migrate `QuanLyMenu` → `menus`
- Thời gian: 7-10 ngày

### Phase 7 — Cutover + Validation
- Chạy song song GAS + ERP trong 2 tuần
- Validate số liệu từng module
- Go-live: tắt GAS write, chỉ đọc GAS làm archive
- Thời gian: 2 tuần

**Tổng ước tính:** 6-8 tuần từ Phase 1 đến Cutover

---

## 8. Baseline Audit Summary

| Metric | GAS Current | Ecosystem Target |
|--------|-------------|-----------------|
| Số màn được map | 7/8 (bỏ GiaoDienHocKy) | 8+ modules (có thêm Alumni, Supply) |
| Số Sheet cần migrate | 24 sheets | ~40 PostgreSQL tables |
| UI Pattern reuse | 6 pattern | 6 pattern → React components |
| Module mới hoàn toàn | — | 6 modules mới |
| Risk HIGH/CRITICAL | 2 (JSON + password) | Giảm về 0 sau Phase 1-2 |
| Thời gian estimate | — | 6-8 tuần |
| GAS rate limit (6 phút) | Blocker | Không còn sau migrate |

---

## 9. Decision Log

| Date | Decision | Lý do |
|------|----------|-------|
| 2026-04-21 | Bỏ GiaoDienHocKy.html | Đào tạo ngắn hạn không dùng khái niệm Học Kỳ |
| 2026-04-21 | DotHoc → cohorts (không phải semesters) | Đợt học ngắn hạn ≠ học kỳ truyền thống |
| 2026-04-21 | KHÔNG rewrite GAS from scratch | 6 UI pattern đã validate — reuse làm design system |
| 2026-04-21 | KhachHang → unified Customer 360 | Một người có thể là học viên + alumni + supplier |
| 2026-04-21 | Training Inventory RIÊNG (warehouse_type=TRAINING) | Cost tách biệt, namespace permission độc lập với SALES/PRODUCTION |

---

## 10. Liên kết tham chiếu

- `C5-CUSTOMER-360-SPEC.md` — Customer 360 unified schema chi tiết
- `C5-ECOSYSTEM-VISION.md` — 6 Revenue Stream vision
- `ADR-001` — Training Inventory schema (TRN-* namespace)
- `ADR-002` — Multi-level BOM Engine spec
- `ADR-003` — Disposal & Marketing Funnel
- `project_lms_training_warehouse.md` — Nguyên tắc kho nguyên liệu đào tạo

---

*C5 CEO People & Ecosystem — Wecha F&B ERP*  
*Audit baseline 2026-04-21 — Review lại sau Phase 3 cutover*
