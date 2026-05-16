# AUDIT — HR SETTINGS production (Wecha) 2026-05-15

**Mục đích**: Verify production TRƯỚC khi viết wiki `KIEN-TRUC-MENU-THIET-LAP-NHAN-SU-WECHA.md` (theo memory `feedback_verify_production_before_wiki.md`).
**Phương pháp**: Browser MCP "màn trái" (Letri admin login sẵn) → navigate 4 URL ứng viên cho sidebar "Thiết lập Nhân sự" + grep code.

---

## 1. 4 URL ỨNG VIÊN — kết quả

| # | URL | HTTP | Title | Nội dung |
|---|-----|------|-------|----------|
| 1 | /admin/hr/settings | 200 | Passion Link — Vua An Toàn | "404 — Không tìm thấy" |
| 2 | /admin/hr/configs | 200 | Passion Link — Vua An Toàn | "404 — Không tìm thấy" |
| 3 | /admin/settings/hr | 200 | Passion Link — Vua An Toàn | "404 — Không tìm thấy" |
| 4 | /admin/settings | 200 | Passion Link — Vua An Toàn | redirect /login (session timeout — không suy ra được trạng thái) |

**Kết luận**: 3/4 URL XÁC NHẬN 404. URL #4 redirect login → không xét.

→ **Production HIỆN CHƯA CÓ sidebar/sub-layout "Thiết lập Nhân sự"**. Cấu hình HR (BHXH/TNCN/lương cơ bản/chấm công…) đang HARDCODE trong code hoặc rải rác chưa có entry centralized.

---

## 2. CODE GREP — folder Next.js + module API

### 2.1 `apps/web/src/app/(dashboard)/admin/hr/` (28 folder + 2 file)
```
attendance / attendance-report / bhxh / business-trip / competency / contracts
daily-board / departments / employees / kpi / kpi-board / my-work / notifications
okr / overtime / payroll / payslips / recruitment / rewards / salary / salary-3p
shift-schedule / shifts / tasks / tax / training / work-catalog
layout.tsx / page.tsx
```
→ **KHÔNG có folder `settings/` riêng cho HR.**

### 2.2 `apps/web/src/app/(dashboard)/admin/settings/` (chỉ có)
```
_archive/  page.tsx
```
→ Tồn tại trang `/admin/settings` tổng (1 file), KHÔNG có sub-route HR.

### 2.3 Folder con liên quan compliance HR đã tồn tại
- `/admin/hr/tax/withholding` + `/admin/hr/tax/settlement`
- `/admin/hr/bhxh/declarations` + `/admin/hr/bhxh/reports`
- `/admin/hr/payroll/page.tsx` (đã hiện cấu hình BHXH 10.5%/21.5% — verify qua audit ngày 15/5)
→ **Là trang NGHIỆP VỤ, KHÔNG phải trang cấu hình tham số (rate/bậc/cap)**.

### 2.4 API modules
```
chatbot-hrm / hr-attendance / hr-business-trip / hr-competency / hr-contracts
hr-daily-work / hr-departments / hr-employees / hr-kpi / hr-okr / hr-overtime
hr-payroll / hr-payslips / hr-recruitment / hr-rewards / hr-salary / hr-tasks
hr-training / hr-work-system
```
→ **KHÔNG có module `hr-settings`, `hr-compliance-config`, `hr-tax-config`**. Module duy nhất tên "settings" là `system/settings` (settings hệ thống chung, không phải HR).

---

## 3. GAP 4 CẤP

| Cấp | Tên gap | Mức độ | Hành động |
|-----|---------|--------|-----------|
| 1 | Sidebar UI | KHÔNG có entry "Thiết lập Nhân sự" | 🔴 P0 build mới Zone 7 trong HrSidebar (sub-layout HR sub-sub-layout) |
| 2 | Trang Next.js | KHÔNG có `/admin/hr/settings/*` | 🔴 P0 tạo route + page mới (~28-36 entry) |
| 3 | API module | KHÔNG có module `hr-settings` | 🔴 P0 tạo module mới + 14 bảng versioned theo `effective_year` |
| 4 | Hardcode hiện tại | Rate BHXH 10.5%/21.5% đã hiện UI nhưng CHƯA verify đọc DB hay hardcode | 🟡 P0 grep `hr-payroll` service xem đọc từ đâu. Nếu hardcode → migration tạo `hr_settings_bhxh_rate` + seed |

---

## 4. CÂU HỎI cần verify thêm khi build

1. Rate BHXH/BHYT/BHTN ở `/admin/hr/payroll` đọc từ table hay hardcode trong file `.ts`?
2. Bậc thuế TNCN 7 bậc khai báo ở đâu? (nếu chưa có → P0 build trước Quyết toán cuối năm)
3. Lương tối thiểu vùng V1 = 4.96tr — có lưu DB hay hardcode constant?
4. Ngày chốt lương tháng (cutoff) — hiện hardcode hay config?
5. Holiday calendar 11 ngày lễ — đã có entry/module nào?

→ Phase 1 BẮT BUỘC verify 5 câu trên TRƯỚC khi tạo migration mới.

---

## 5. NOTE CHẶN

- Không paste data NV thật (đã follow `feedback_marketing_no_pii_in_md.md`)
- Không click Export/Delete trong audit
- Đã navigate 4 URL, không retry (theo luật ≤2 lần)
- Audit dài đúng <100 dòng

— C9 HR (agent audit) | 2026-05-15
