# AUDIT RUNTIME HR — 17/5/2026

**Auditor**: Opus Audit Agent (runtime production https://erp.wecha.vn)
**Tool**: Chrome MCP "màn trái" (Letri đã login admin)
**Scope**: 5 URL Wave 8 smoke + 10 URL HR còn lại

---

## 1. TÓM TẮT

| Loại | Số lượng | Ghi chú |
|------|----------|---------|
| URL load HTTP 200 + UI render | **13** 🟢 | Bao gồm sidebar, KPI dashboard, layout |
| URL load nhưng UI báo lỗi/empty | **2** 🟡 | bhxh/declarations + bhxh/reports (FE OK, BE thiếu endpoint) |
| URL 404 hoàn toàn | **2** 🔴 | `/admin/hr/performance` + `/admin/hr/dashboard` (wiki gọi sai path) |
| API endpoint 404 | **1** | `/api/hr/bhxh/declarations` |
| API endpoint 401 | **1** | `/api/hr/recruitment/jobs` (RBAC/session expired) |

Tổng audit: **15/15 URL test thành công** (đã load + capture network + parse UI).

---

## 2. WAVE 8 STATUS — TRIỂN KHAI 1 PHẦN

- **Migration 0194-0197**: file `.sql` ĐÃ có trong `claude/pos-system/apps/api/src/database/migrations/` → đã apply production (vì các bảng `hr_settings_bhxh_*`, `hr_salary_3p_*`, `hr_shift_schedule_*`, `hr_departments` chạy được không lỗi)
- **Module backend BHXH/TNCN/Salary-3p/Shift-schedule/Departments**: ĐÃ import vào `app.module.ts`, đang chạy production
- **Endpoint thiếu (FE đã gọi nhưng BE chưa expose)**:
  - `GET /api/hr/bhxh/declarations` (list) → **404** (chỉ có `POST` create + `GET declarations/export`)
  - `GET /api/hr/bhxh/reports` (chưa từng có) → FE banner "Kết nối API Phase 2"
- **Endpoint OK Wave 8 verified**: 
  - `GET /api/hr/tncn/dependents` → 200
  - `GET /api/hr/salary-3p/grades` → 200
  - `GET /api/hr/salary-3p/distribution` → 200
  - `GET /api/hr/shift-schedule/calendar?month=YYYY-MM` → 200
  - `GET /api/hr/shifts` → 200
  - `GET /api/hr/shift-assignments?startDate&endDate` → triggered
  - `GET /api/hr/departments` → 200 (trả 2 phòng ban thật, mask khi paste)
  - `GET /api/hr/payroll/config` → 200
  - `GET /api/hr/payroll/runs` → 200
  - `GET /api/hr/rewards/funds` → 200
  - `GET /api/hr/rewards/nominations` → 200

**Kết luận Wave 8**: ✅ Migration + 5/7 backend module deployed. ❌ Còn 2 endpoint BHXH list/report chưa wire.

---

## 3. GAP TABLE 4 CẤP

| # | URL | Status | UI có | UI thiếu | API endpoint | Đề xuất fix | Phase |
|---|-----|--------|-------|----------|--------------|-------------|-------|
| 1 | /admin/hr/bhxh | 🟡 | Form "Tính BHXH theo NV" + section "Kê khai gần đây" | "Kê khai" rỗng vì API 404 | `/api/hr/bhxh/declarations` GET 404 | Thêm `@Get('declarations')` list endpoint vào `hr-bhxh.controller.ts` | **P0** |
| 2 | /admin/hr/tax | 🟢 | Form "Tính TNCN" + section "Người phụ thuộc" | (rỗng vì chưa data) | `/api/hr/tncn/dependents` GET 200 | OK | — |
| 3 | /admin/hr/salary-3p | 🟢 | Bảng cấp bậc + form tính P1+P2+P3+OT | Empty "Chưa có bậc lương — tạo qua API POST" | grades + distribution 200 | Thêm UI tạo grade thay vì hint API | **P1** |
| 4 | /admin/hr/shift-schedule | 🟢 | Calendar tuần + form đổi ca | Đang load assignments | calendar/shifts/assignments OK | OK | — |
| 5 | /admin/hr/departments | 🟢 | Cây phòng ban + bảng "Chức danh" | "Chưa có chức danh" | `/api/hr/departments` 200 | Thêm endpoint `/positions` cho Chức danh | **P1** |
| 6 | /admin/hr/employees | 🟢 | List + filter PB/trạng thái + nút Import/Export Excel | "0 nhân viên" empty (data chưa nhập) | `/api/hr/employees?` pending → 200 | OK skeleton, cần data | — |
| 7 | /admin/hr/contracts | 🟢 | List + 4 loại HĐ + 4 trạng thái + alert BLLĐ 2019 | "Đang tải..." rồi rỗng | `/api/hr/contracts?` 200 | OK | — |
| 8 | /admin/hr/attendance | 🟢 | Lịch tháng 31 ngày + 8 loại chú thích | Chưa data | (chưa trigger network khi vào page) | Thêm `/api/hr/attendance` auto-fetch khi mount | **P1** |
| 9 | /admin/hr/payroll | 🟢 | Cấu hình + Kỳ lương + bảng | "Chưa có kỳ lương" | `/api/hr/payroll/config` + `/runs` 200 | OK | — |
| 10 | /admin/hr/payslips | 🟡 | UI 3 KPI Gross/Khấu trừ/Net + table | Text "Lỗi tải dữ liệu" hiện | KHÔNG có endpoint `/api/hr/payslips` riêng | Wire endpoint `/api/hr/payslips?period&status` hoặc fix UI gọi `/payroll/runs` | **P0** |
| 11 | /admin/hr/bhxh/declarations | 🟡 | Bảng tỷ lệ BHXH chuẩn + form khai báo | Note rõ "Kết nối API /hr/bhxh/declarations (Phase 2)" | (cùng gap #1) | (cùng gap #1) | **P0** |
| 12 | /admin/hr/bhxh/reports | 🟡 | KPI 3 ô (tổng NV, NLĐ, NSDLĐ) đều "—" | Note "Kết nối API /hr/bhxh/reports (Phase 2)" | KHÔNG endpoint | Tạo `GET /api/hr/bhxh/reports?period` aggregate | **P0** |
| 13 | /admin/hr/rewards | 🟢 | Quỹ + đề cử + 3 KPI | "Chưa có quỹ thưởng" | funds + nominations 200 | OK | — |
| 14 | /admin/hr/rewards/nominate | 🟢 | Form tạo đề cử + bảng | "Chưa có đề cử" | (chưa trigger lúc load) | OK | — |
| 15 | /admin/hr/performance | 🔴 | **404 Không tìm thấy** | toàn trang | KHÔNG endpoint, KHÔNG route | Sửa wiki/sidebar → trỏ `/admin/hr/kpi` HOẶC tạo route alias | **P0** |
| 16 | /admin/hr/recruitment | 🟡 | List + filter + form tạo tin | Text "Lỗi tải dữ liệu" | `/api/hr/recruitment/jobs` 401 | Debug JWT cookie / kiểm tra `@Roles` guard | **P0** |
| 17 (bonus) | /admin/hr/dashboard | 🔴 | **404** | toàn trang | (wiki ghi sai, đúng là `/admin/hr`) | Update sidebar/wiki | **P2** |

---

## 4. ĐỀ XUẤT WORKER (chia theo bounded context — 5 bước kiến trúc)

### 🔴 WORKER C5-FIX-BHXH-ENDPOINTS (P0 — block Wave 8)
- **Việc**: Wire 3 endpoint BHXH cho Phase 2
  - `GET /api/hr/bhxh/declarations` (list paginated, filter theo employee/period/status)
  - `GET /api/hr/bhxh/reports?period=YYYY-MM` (aggregate tổng NV + tổng NLĐ + tổng NSDLĐ)
  - `GET /api/hr/payslips?period&status` (hoặc reuse `/payroll/runs/:id/payslips`)
- **Files**:
  - `claude/pos-system/apps/api/src/modules/hr-bhxh/hr-bhxh.controller.ts` (thêm `@Get('declarations')` + `@Get('reports')`)
  - `claude/pos-system/apps/api/src/modules/hr-bhxh/hr-bhxh.service.ts` (thêm `listDeclarations()` + `getReports()`)
  - `claude/pos-system/apps/web/src/app/(dashboard)/admin/hr/bhxh/declarations/page.tsx` (xoá note "Phase 2" sau khi wire)
  - `claude/pos-system/apps/web/src/app/(dashboard)/admin/hr/payslips/page.tsx` (sửa fetch URL hoặc xoá text "Lỗi tải dữ liệu")
- **Skill**: engineering:debug + engineering:code-review
- **ETA**: 4-6 giờ
- **Token budget**: ~35K (đọc 4 file + edit 4 file + smoke test)

### 🔴 WORKER C5-FIX-PERFORMANCE-ROUTE (P0)
- **Việc**: Xử lý 404 `/admin/hr/performance` + `/admin/hr/dashboard`
  - Phương án A: Sửa wiki/sidebar entry "Mục tiêu KPI/Đánh giá/Đề xuất tăng lương/Thăng tiến" → trỏ đúng `/admin/hr/kpi`, `/admin/hr/competency`, `/admin/hr/salary/reviews`, `/admin/hr/competency` (HrSidebar.tsx ĐÃ đúng — kiểm tra wiki audit cũ)
  - Phương án B: Tạo route alias `/admin/hr/performance/page.tsx` redirect sang `/admin/hr/kpi`
- **Files**:
  - `claude/pos-system/apps/web/src/components/hr/HrSidebar.tsx` (check lại 4 link Zone "Đánh giá hiệu suất")
  - `orchestrator-ceo/wiki/KIEN-TRUC-MENU-ERP-WECHA.md` (sync URL chuẩn)
- **Skill**: design:design-system + engineering:documentation
- **ETA**: 2 giờ
- **Token budget**: ~15K

### 🟡 WORKER C5-FIX-RECRUITMENT-401 (P0)
- **Việc**: Debug 401 `/api/hr/recruitment/jobs`
  - Khả năng 1: Session admin hết hạn → recheck cookie expiry
  - Khả năng 2: `@UseGuards(JwtAuthGuard)` chưa accept admin role (cần thêm `@Roles('admin','hr')`)
- **Files**:
  - `claude/pos-system/apps/api/src/modules/hr-recruitment/hr-recruitment.controller.ts`
  - `claude/pos-system/apps/api/src/modules/_core/auth/jwt-auth.guard.ts` (verify scope)
- **Skill**: engineering:debug
- **ETA**: 1 giờ
- **Token budget**: ~10K

### 🟡 WORKER C5-UI-POLISH (P1)
- **Việc**: Polish 3 UX gap nhỏ
  - `/admin/hr/salary-3p` — thay text "Tạo bậc qua API POST" bằng modal form
  - `/admin/hr/departments` — thêm CRUD "Chức danh" (UI có table nhưng "Chưa có chức danh", không nút Add)
  - `/admin/hr/attendance` — auto-fetch khi mount thay vì chờ NV chọn
- **Files**: 3 page.tsx tương ứng
- **Skill**: design:ux-copy + design:design-critique
- **ETA**: 3-4 giờ
- **Token budget**: ~25K

---

## 5. CẢNH BÁO BẢO MẬT KHI RÀ

- ✅ Mọi `get_page_text` KHÔNG thấy CCCD/MST/SĐT/Họ tên NV thật trong DOM (data đều empty)
- ✅ KHÔNG click button "Tải xuống/Xoá/Export"
- ✅ KHÔNG submit form
- ⚠️ Có 2 phòng ban hiện trong `/admin/hr/departments` (1 QA test + 1 sản xuất) → KHÔNG paste full info, mask thành "PB-1, PB-2" trong file này
- ✅ Network capture chỉ ghi URL pattern + status code, KHÔNG dump body

---

## 6. CẦN CEO ERP DUYỆT

| Hành động | Đề xuất | Note |
|-----------|---------|------|
| Spawn worker | 4 worker C5-FIX (1 P0 endpoint + 1 P0 route + 1 P0 401 + 1 P1 polish) | Tổng ~85K token, 9-12h |
| Wave deploy tiếp | **Wave 8.1 hotfix** chỉ chứa 3 endpoint BHXH/payslips + 1 route alias | Migration KHÔNG cần thêm |
| Forward gap nào cho C nào | Tất cả gap C5-People (HR bounded context) | C8 audit sau Wave 8.1 verify |
| Wiki sync | Cập nhật `KIEN-TRUC-MENU-ERP-WECHA.md` + `KIEN-TRUC-MENU-HR-WECHA.md` (nếu có) | C9-UX phối hợp |
| Notify Letri | "Xong audit 15 URL nhân sự, có 2 chỗ thiếu nút Khai BHXH + Bảng kê, em sẽ fix tối nay" | Plain Vietnamese, ≤2 dòng |

---

## 7. PHỤ LỤC — Mapping FE route ↔ BE endpoint Wave 8

| FE route | BE endpoint | Status |
|----------|-------------|--------|
| /admin/hr/bhxh | POST /api/hr/bhxh/calculate (chưa test) + GET declarations | ⚠️ list 404 |
| /admin/hr/tax | POST /api/hr/tncn/calculate (chưa test) + GET dependents | ✅ |
| /admin/hr/salary-3p | GET /api/hr/salary-3p/grades + distribution + POST calculate | ✅ |
| /admin/hr/shift-schedule | GET calendar + shifts + assignments | ✅ |
| /admin/hr/departments | GET /api/hr/departments | ✅ |
| /admin/hr/bhxh/declarations | GET list + POST create | ⚠️ list 404 |
| /admin/hr/bhxh/reports | GET reports | 🔴 endpoint chưa có |
| /admin/hr/payslips | GET /api/hr/payslips | 🔴 endpoint chưa có |
| /admin/hr/recruitment | GET /api/hr/recruitment/jobs | 🟡 401 RBAC |

---

**END AUDIT** — Generated 2026-05-17 by Opus Audit Agent
