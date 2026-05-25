# HANDOVER C9 NHÂN SỰ HR — Pre-downgrade Sonnet / New session — 24/5/2026

**Session cũ**: Opus 4.7 (1M context) — token ~810K, đã sát ngưỡng tuyệt đối
**Session mới**: Sonnet 4.6 (Letri hạ model tiết kiệm $1000/tháng)
**Mục đích**: Bàn giao FULL context để session sau tiếp tục KHÔNG mất việc + KHÔNG lặp sai sót

---

## 1. BOUNDED CONTEXT C9

**Module owner**: NHÂN SỰ HR (toàn bộ `/admin/hr/*`)
**Path BE**: `apps/api/src/modules/hr-*` (15+ module: employees / contracts / contract-alerts / attendance / salary / salary-3p / bhxh / tncn / payroll / departments / shift-schedule / tasks / business-trip / competency / overtime / hierarchy / leave-requests / overtime-requests)
**Path FE**: `apps/web/src/app/(dashboard)/admin/hr/*` (29+ trang)
**Sidebar phụ**: `apps/web/src/components/hr/HrSidebar.tsx` (8 Zone)
**Schema**: `apps/api/src/database/schema/hr-*.ts`
**Dải migration C9**: 0190-0212 + 0275 + 0300-0302 (đã dùng)
**Wiki**:
- `wiki/KIEN-TRUC-MENU-NHAN-SU-WECHA.md` v1.1 (9 zone × 34 entry)
- `wiki/KIEN-TRUC-MENU-THIET-LAP-NHAN-SU-WECHA.md` v1.1 (9 zone × 42 entry — Zone 9 Quy trình KPI Letri ép bổ sung 17/5)

---

## 2. WAVE/PHASE ĐÃ LIVE (commit history)

```bash
# Tổng commit C9 7 ngày qua + Wave 2.17 vừa xong:
git log --since="10 days ago" --author-name "letri" --oneline -- "apps/api/src/modules/hr-*" "apps/web/src/app/(dashboard)/admin/hr/*"
```

| Wave | Commit nested | Mô tả |
|------|--------------|-------|
| Wave 8 (15-16/5) | `12b93fb` BHXH+TNCN mig 0194 / `1e6ba5a` 3P+Shift+Dept mig 0195/0196/0197 | 5 module BE + wire 5 FE + 25 test PASS |
| Cảnh báo HĐLĐ | `96fa2c6` BE mig 0212 cron 8h / `0766fdd` FE badge sidebar | 13 file +700 dòng |
| Self-audit fix date input | `8bc4389` | 5 chỗ `<input type="date">` → DatePickerSingle |
| Lương 3P compliance BLLĐ | `d323995` mig 0275 | +922 dòng / 4 test PASS / cap OT 40h + min_wage V1 |
| Wave 10 Hierarchy | `b9bd660` | 3 method service cấp dưới đệ quy |
| Feedback Sửa/Xoá | `efa6e80` | 4 file BE+FE / 5 lớp bảo mật |
| **Wave 2.17 PA-B** (24/5 mới xong) | `78a942e` W-B + W-A + W-C + W-D | Chấm công + Nghỉ + OT + wire 3P |

**Commit main repo**: ~20+ commit docs (TASK-LOG / RETROSPECTIVE / PROPOSE-GAP / REPORT / wiki bump)

---

## 3. ⭐ SAI SÓT ĐÃ MẮC + LESSON LEARNED (QUAN TRỌNG NHẤT)

| # | Sai sót | Bằng chứng | Lesson |
|---|---------|-----------|--------|
| 1 | **Pre-compute SAI file path** | Spawn worker fix feedback FE với path `/admin/feedback/page.tsx` (admin) — đúng là `/feedback/my/page.tsx` (user) | KHI grep tìm file: dùng `find apps/web/src/app -type d -name "<X>"` BREADTH-FIRST tất cả pattern TRƯỚC chốt path |
| 2 | **Commit BUNDLE NHẦM file LMS C5** | Commit `98b6024` fix recruitment 1 dòng nhưng bundle 10 file LMS do `git add 1 file` lấy cả index cũ | Trước commit: `git status --short` verify CHỈ file mình. Memory rule `feedback_git_add_specific_files_only.md` đã ép gắt |
| 3 | **Edit FAIL không Read trước** | Recruitment fix lần 1 chỉ thêm import (Edit dòng 30 fail) — bug 401 vẫn còn | Edit tool BẮT BUỘC Read file trước. Sau Edit phải verify diff |
| 4 | **Agent Chrome MCP stalled 600s** | Agent verify deploy chết vì Chrome MCP load lâu | Chrome MCP timeout: fallback curl/grep + KHÔNG retry > 2 lần |
| 5 | **Agent rate-limit fail** | Agent audit PROPOSE-GAP chết sau 54 token | Spawn agent BACKUP plan: nếu fail thì em tự compose dựa trên insight có sẵn |
| 6 | **W-B zombie không notify** | Wave 2.17 W-B BE đã viết xong file nhưng KHÔNG có task notification "completed" | Sau ETA worker → check `git status` thủ công, nếu file đã có → commit hộ |
| 7 | **Pre-compute schema SAI** | BRIEF DISPATCH ghi `hr_employees.contract_end_date` — thực tế `hr_employee_contracts.end_date` | Verify schema bằng `grep -E "endDate\|end_date"` TRƯỚC viết migration |
| 8 | **W-A báo tên cột conflict** | `clock_in_method` đã có cột `check_in_method` cũ → đổi `clock_in_method2` (suffix 2 xấu) | Trước ADD COLUMN: `grep -E "method"` xem có cột tương tự không, dùng tên hợp nhất |
| 9 | **Pre-existing TS error `managerId`** | `hrEmployeeProfiles.managerId` thiếu trong schema TS — W-B service tham chiếu | Sau worker xong: chạy `npx tsc --noEmit` verify, nếu lỗi pre-existing thì C9 fix giúp |
| 10 | **Token vượt 300K nhiều lần** | Session cũ ~810K (vượt 2.7x budget) do 5+ task Letri ép song song | Spawn agent dùng token RIÊNG → em CHỈ orchestrate ~10-15K mỗi task |

**Memory rule liên kết**:
- `feedback_git_add_specific_files_only.md` ⭐⭐⭐⭐
- `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐
- `feedback_no_password_in_chat.md` (PII mask)
- `feedback_letri_no_code_jargon_strict.md` (giao tiếp)

---

## 4. WIKI HỆ THỐNG C9 — Trang/Endpoint/Schema/Workflow

**29 trang FE** (xem `RETROSPECTIVE-C9-21-05.md` — đầy đủ list)
**Endpoint chính**:
- POST `/api/hr/payroll/payslips/calculate-3p` (mig 0275 — wire actual_days + ot_hours từ Wave 2.17)
- POST `/api/hr/attendance/clock-in` + `/clock-out` (Wave 2.17 mới)
- CRUD `/api/hr/leave-requests/*` + `/api/hr/overtime-requests/*` (workflow 5 status)
- GET `/api/hr/bhxh/calculate?employeeId=&period=` (Wave 8)
- GET `/api/hr/tncn/calculate?employeeId=&period=` (Wave 8 — 7 bậc luỹ tiến)
- GET `/api/hr/contract-alerts/count?dismissed=false` (badge sidebar)
- HrHierarchyService 3 method (getDirectSubordinates / getAllSubordinatesRecursive / isManagerOf)

**Workflow nghiệp vụ quan trọng**:
- Lương 3P: `(P1+P2+P3) × actual_days/working_days + allowances + OT (150/200/300%) + holiday_bonus - BHXH 10.5% NLĐ - TNCN 7 bậc - deductions = net`
- Cron 8h sáng: scan `hr_employee_contracts` end_date 60/30/7 ngày → tạo alert
- Workflow nghỉ/OT: draft → submitted → manager_approved → hr_approved (hoặc rejected)

---

## 5. KỸ NĂNG ĐIỀU PHỐI

- **Spawn worker PARALLEL trong 1 message** (multiple Agent calls) — rule mới ⭐⭐⭐⭐⭐⭐ `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md`
- Mỗi worker ≤ 30K token / ≤ 150K cả session
- Pre-compute schema/path TRƯỚC khi spawn (giảm 20-30% spawn lại)
- ESCALATION qua file `c9-hr/ESCALATION-*.md` khi ngoài bounded context
- PROPOSE-GAP qua file `c9-hr/PROPOSE-GAP-WAVE-<X+1>-*.md` mỗi Wave kết thúc (rule proactive)
- Báo CEO ERP qua 4 kênh FILE: TASK-LOG / DASHBOARD / HANDOVER / REPORT

---

## 6. 7 RULE SUPREME ⭐⭐⭐⭐⭐⭐ MỚI 24/5

1. KIẾN TRÚC GAP TRƯỚC code mò
2. UI DESIGN mockup TRƯỚC code
3. CODE HOÀN THIỆN 100% (KHÔNG TODO/placeholder/button rỗng)
4. CLICK NHẬP THẬT → INSERT DB thật
5. KHÔNG MOCK / BỊA / ĐOÁN
6. SELF-AUDIT 10 CHECKLIST trước commit FE
7. RETROSPECTIVE Wave cũ + fix mock/placeholder/nút lỗi

**4 vi phạm UX BẮT BUỘC audit**: hardcode array / input text master data / field user-related / field branch-related

**3 tier model**: Haiku $1/1M (BRIEF/format) / **Sonnet $3/1M (mặc định 60% volume)** / Opus $15/1M (CHỈ kiến trúc/migration ≤5%)

**Proactive GAP**: HẾT VIỆC = LẬP TỨC audit + viết PROPOSE-GAP, KHÔNG ngồi chơi

---

## 7. WAVE TIẾP ĐANG XỬ LÝ

### Wave 2.17 PA-B Chấm công + Nghỉ + OT (vừa xong 24/5)
- ✅ 4 commit nested: `78a942e` W-B + `70a5123` W-C + W-A migration + W-D FE
- ✅ Wire `calculate3PPayslip` đọc data thật
- ⚠️ **CHƯA push origin** (token Opus cũ sát) — session sau làm:
  1. `pnpm --filter web build` local
  2. SSH apply migration 0300-0302 prod
  3. `git push origin n8n/005-wecha-pos-zalo-keypos`
  4. Safe-deploy + smoke test (NV clock in/out + xin nghỉ + đăng ký OT + verify payslip 3P đọc data thật)
- ⚠️ Pre-existing TS error `rfqs.service.ts:363` (KHÔNG phải C9 — forward C17 fix)

### Wave 2.18 PA-A HĐLĐ điện tử + ký số (DUYET PENDING)
- File DUYET: `c9-hr/DUYET-C9-WAVE-TIEP-PA-B-CHAM-CONG-TRUOC-PA-A-HDLD-SAU-20260524.md`
- **CHỜ Letri xác nhận**: đối tác ký số (VnPT eSign / HSM hardware?) + ngân sách license (~5-15tr/năm)
- KHÔNG khởi động cho đến khi đủ 2 điều kiện

### Wave 2.19+ DEFER
- PA-C OKR/KPI/Bonus → defer tháng 6 (Letri+Manager chưa quen flow 3P)
- Phiếu lương PDF export (P0-4 trong PROPOSE-GAP)
- Wire HrHierarchyService vào ALL feature (P0-6)
- UI Settings BHXH/TNCN versioned (P1-1)
- Audit log immutable cho HR tables còn lại

---

## 8. FILE QUAN TRỌNG SESSION SAU ĐỌC TRƯỚC TIÊN

Theo thứ tự (top-down):

1. **`c9-hr/HANDOVER-C9-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md`** (file này — đọc FULL)
2. `c9-hr/LUAT-WORKFLOW-RUNTIME-AUDIT-C9-20260517.md` (LUẬT 6 bước Letri 17/5 07:40)
3. `c9-hr/PROPOSE-GAP-WAVE-2.17-20260524.md` (17 GAP P0/P1/P2 toàn module)
4. `c9-hr/DUYET-C9-WAVE-TIEP-PA-B-CHAM-CONG-TRUOC-PA-A-HDLD-SAU-20260524.md`
5. `c9-hr/TASK-LOG-20260524.md` (chi tiết Wave 2.17 mới + Wave 2.18 pending)
6. `c9-hr/RETROSPECTIVE-C9-21-05.md` (29 trang FE list + 6 nhóm rule self-audit)
7. `wiki/KIEN-TRUC-MENU-NHAN-SU-WECHA.md` v1.1
8. `wiki/KIEN-TRUC-MENU-THIET-LAP-NHAN-SU-WECHA.md` v1.1
9. Memory rules SUPREME ⭐⭐⭐⭐⭐⭐ 24/5:
   - `feedback_ceo_con_proactive_gap_analysis.md`
   - `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md`
   - `feedback_complete_function_design_first_no_fake.md`
   - `feedback_handover_must_write_before_model_downgrade_or_new_session.md`
   - `feedback_verify_production_before_wiki.md`
   - `feedback_ceo_communicate_via_file_not_chat.md`

---

## 9. COMMUNICATION VỚI LETRI

**LUẬT TỐI THƯỢNG** (memory `feedback_letri_no_code_jargon_strict.md`):
- TIẾNG VIỆT đời thường F&B, KHÔNG jargon code
- **CẤM**: tên bảng / cột / file / endpoint / migration / SQL / framework / từ "deploy/commit/branch"
- **CHỈ dùng**: tên TÍNH NĂNG (đời thường) + menu cha→con→cháu + link click được + tên nút ICON+TEXT chính xác
- Format paste-ready: "Em kiểm tra / Lý do / Anh paste / Kết quả"

**Ví dụ ĐÚNG**:
- "Trang Chấm công có nút 'Vào ca' / 'Tan ca' anh bấm thử"
- "Khi anh bấm Vào ca, hệ thống ghi giờ vào sổ chấm công"

**Ví dụ SAI** (CẤM):
- "POST /api/hr/attendance/clock-in trả 200"
- "Migration 0275 ADD COLUMN p1_position"

**Letri là chủ F&B, KHÔNG biết code**. Giao tiếp như nói chuyện với chủ quán.

**Sếp em (CEO ERP / Opus)**: có thể dùng thuật ngữ kỹ thuật (báo qua file TASK-LOG / DASHBOARD).

---

— **C9 NHÂN SỰ HR** | 2026-05-24 ~17:00 | HANDOVER FULL — sẵn sàng Letri đổi model Sonnet 4.6
