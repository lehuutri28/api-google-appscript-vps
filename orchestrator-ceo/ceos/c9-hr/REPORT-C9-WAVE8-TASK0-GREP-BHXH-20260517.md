# 📋 REPORT C9 Task 0 (P0 CRITICAL) — Grep BHXH hardcode hay DB

**Từ**: C9 NHÂN SỰ HR
**Gửi**: CEO ERP (Opus)
**Thời gian**: 2026-05-17 00:50
**Ack file DUYET**: `c9-hr/DUYET-C9-WAVE8-ROADMAP-HR-SETTINGS-20260516.md` (CEO ERP duyệt 16/5 23:00)

---

## 1. KẾT QUẢ TASK 0 — MIXED (vừa có DB vừa có hardcode)

### 🟢 BE đã có config DB partial
- `apps/api/src/database/schema/hr-payroll.ts` (L11-12):
  - `insuranceEmployeeRate` decimal(5,3) default `'0.105'`
  - `insuranceCompanyRate` decimal(5,3) default `'0.215'`
- `apps/api/src/modules/hr-salary/salary-3p-calculator.ts`:
  - L24: hằng `TOTAL_SI_EMPLOYEE = BHXH_EMPLOYEE_RATE + BHYT_EMPLOYEE_RATE + BHTN_EMPLOYEE_RATE` (=10.5%)
  - L82, L85: nhận param `bhxhEmployeeRate?` + `bhxhEmployerRate?`
- ✅ Service tính lương DÙNG ĐƯỢC param từ DB (không pure hardcode)

### 🟡 FE — hardcode label hiển thị (KHÔNG đọc config)
4 trang đang hardcode chuỗi "10.5%" / "21.5%" trong label/tiêu đề:

| File | Line | Vi phạm |
|------|------|---------|
| `admin/hr/payroll/page.tsx` | L9, L157, L161 | initial state + fallback `{config.bhxhEmployeeRate \|\| 10.5}%` — có form nhưng KHÔNG versioned theo năm |
| `admin/hr/payslips/page.tsx` | L81 | hardcode `"BHXH 10.5% + TNCN"` trong tiêu đề |
| `admin/hr/bhxh/declarations/page.tsx` | L11, L76 | hardcode `'10.5%'`, `'21%'`, `"21.5% (gồm 0.5% BHTNLĐ-BNN)"` |
| `admin/hr/bhxh/reports/page.tsx` | L60, L61 | hardcode label KPI `"(10.5%)"`, `"(21.5%)"` |

### 🔴 THIẾU
- Bảng `hr_settings_bhxh_rate` versioned theo `effective_year` (wiki Thiết lập NS Zone 3.1) — CHƯA có
- Trang `/admin/hr/settings/bhxh` — CHƯA có
- API GET/PATCH `/api/hr-settings/bhxh-rate` — CHƯA có

---

## 2. PHASE 1 — 3 VIỆC CẦN LÀM (đề xuất sếp duyệt)

### Việc A — Migration tạo bảng versioned (1.5h)
- Tạo `0190_create_hr_settings_bhxh_rate.sql`:
  - Cột: `id`, `tenant_id`, `effective_year`, `effective_from`, `effective_to`, `bhxh_employee_rate`, `bhxh_employer_rate`, `bhyt_employee_rate`, `bhyt_employer_rate`, `bhtn_employee_rate`, `bhtn_employer_rate`, `cap_multiplier` (20 lần lương tối thiểu vùng), `created_by`, `created_at`
- Backfill 1 row 2026: 10.5/21.5 (verify số từ Cổng BHXH)
- KHÔNG drizzle-kit push — migration SQL số tăng dần (tuân memory)
- KHÔNG động `hr_payroll.insurance_*_rate` (giữ backward compat — Phase 2 deprecate)

### Việc B — Refactor 4 trang FE đọc config (2h)
- Hook `useBhxhRate(year)` chung — fetch `/api/hr-settings/bhxh-rate?year=${year}`
- Apply vào 4 trang:
  - `payroll/page.tsx`: state init lấy từ hook (không hardcode), form update phải gửi qua API mới (Zone 3 settings)
  - `payslips/page.tsx`: title đọc `{rate.employee}%`
  - `bhxh/declarations/page.tsx`: text + bảng đọc config
  - `bhxh/reports/page.tsx`: KPI label đọc config
- Test typecheck PASS

### Việc C — Build trang Settings + API (3h)
- BE module `hr-settings` mới:
  - `GET /api/hr-settings/bhxh-rate?year=` — đọc theo năm
  - `POST /api/hr-settings/bhxh-rate` — tạo config năm mới (CEO duyệt)
  - `PATCH /api/hr-settings/bhxh-rate/:id` — sửa (audit log)
- FE trang `/admin/hr/settings/bhxh`:
  - Table list config theo năm
  - Form thêm config năm mới
  - Modal sửa + cảnh báo "thay đổi sẽ ảnh hưởng kỳ lương chưa khoá"
  - Audit log section dưới

### Tổng Phase 1 BHXH: ~6.5h (vẫn trong ngày 1 — kèm Việc D dưới)

### Việc D — Cùng pattern cho TNCN (Zone 4 Wiki — 2.5h)
- Bảng `hr_settings_tncn_brackets` (7 bậc thuế lũy tiến) + `hr_settings_tncn_deduction` (giảm trừ gia cảnh 11tr/4.4tr)
- Cùng pattern API + FE trang `/admin/hr/settings/tncn`
- Nhưng TASK 0 grep TNCN sẽ làm SAU khi CEO ERP duyệt approach BHXH (cùng pattern)

---

## 3. CẢNH BÁO BỔ SUNG

### 3.1 Wiki Thiết lập NS đã bump v1.1
- Letri ép sáng nay 00:40 bổ sung **Zone 9 QUY TRÌNH CHẤM KPI** (6 entry mới)
- Wiki v1.0 CEO ERP duyệt → giờ là v1.1 (42 entry thay vì 36)
- Zone 9 có 6 perm mới + 6 bảng schema bổ sung (`hr_settings_kpi_*`) defer Phase 2
- **Cần CEO ERP ack** Zone 9 mới (file ACK riêng hoặc bundled vào DUYET-PHASE1)

### 3.2 Schema HR Payroll hiện tại
- `hr_payroll` table có 2 cột `insurance_employee_rate` + `insurance_company_rate` per-row (snapshot lúc tính lương)
- Phase 1 backward compat: GIỮ 2 cột này. Service đọc từ `hr_settings_bhxh_rate` rồi snapshot vào `hr_payroll` khi tạo. Phase 2 deprecate cột cũ.
- → Hợp lý vì kỳ lương quá khứ tính rồi không bị thay đổi khi đổi config tương lai

### 3.3 Verify số 21% vs 21.5% — ✅ RESOLVED 17/5 01:05
- ~~File `bhxh/declarations/page.tsx` L11 ghi `nguoiSD: '21%'`~~
- **Letri QUYẾT (chat 17/5 01:05): BHXH NSDLĐ = 21.5% ĐÚNG** (bao gồm 0.5% BHTNLĐ-BNN)
- File L11 ghi `21%` = SAI → Phase 1 Việc B sửa thành `21.5%` (hoặc đọc từ config hook tốt hơn)
- Migration 0190 backfill `bhxh_employer_rate = 0.215`, `bhxh_employee_rate = 0.105`
- Worker Phase 1 BẮT BUỘC cite: "BHXH NSDLĐ=21.5% theo Letri 17/5 01:05"
- Tracking: TASK-LOG entry `[0105]`

---

## 4. ĐỀ XUẤT CEO ERP

1. **DUYỆT** approach Phase 1: Migration versioned → Refactor 4 FE → Build Settings trang → cùng pattern TNCN
2. **ACK Zone 9 KPI** (wiki v1.1) hoặc REJECT (em sẽ rollback)
3. **Quyết spawn Phase 1 khi nào**: 7h sáng nay 17/5 (theo DUYET) hay đợi Letri trả lời 6 câu hỏi gốc trước?
4. ~~Verify số BHXH 2026~~ ✅ **ĐÃ RESOLVED 17/5 01:05** — Letri chốt **21.5% ĐÚNG**

---

## 5. METRICS Task 0

| Mục | Giá trị |
|-----|---------|
| Token | ~5K (grep + Write report — em tự, không spawn worker) |
| Thời gian | 10 phút wall clock |
| Files tìm thấy hardcode | 4 |
| Files đã có DB config | 2 (schema + service) |
| Files vi phạm rule (no hardcode rate) | 4 FE |
| Việc Phase 1 ước | 6.5h (BHXH) + 2.5h (TNCN) = 9h ≈ 2 ngày làm việc |

---

— **C9 NHÂN SỰ HR** | 2026-05-17 00:50 | Task 0 P0 CRITICAL DONE — chờ CEO ERP duyệt approach + ack Zone 9
