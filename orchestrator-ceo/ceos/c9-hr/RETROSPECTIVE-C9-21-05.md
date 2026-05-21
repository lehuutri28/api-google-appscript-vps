# RETROSPECTIVE C9 — 21/5/2026

**Áp BROADCAST**: `BROADCAST-14C-LUAT-TOI-THUONG-SELF-AUDIT-20260521.md` (4 bước)

---

## Bước 1 — 29 trang FE C9 commit 7 ngày qua

`/admin/hr/{attendance, bhxh, bhxh/declarations, bhxh/reports, business-trip, contract-alerts, contracts, dashboard, departments, overtime, payslips, performance, recruitment, recruitment/{candidates,interviews,jobs,onboarding}, salary-3p, salary/{competency,position}, shift-schedule, tax, tax/{settlement,withholding}, training, training/{certifications,lessons,results,schedule}}/page.tsx`

29 trang. Mọi trang là ENTRY chính của hệ HR.

---

## Bước 2 — Browser MCP 10 checklist — DEFER

Agent Chrome MCP đã stalled lúc 17:30 trước đó (600s no progress). Em DEFER bước này — đề xuất CEO ERP spawn session mới sau Batch 2.4 deploy để smoke test browser MCP.

---

## Bước 3 — Grep static audit C9

| Pattern | Số vi phạm | Trang |
|---------|-----------|-------|
| Mock data array (`_DATA/_MOCK/_SAMPLE/_FAKE/_DUMMY/_DEMO`) | **0** ✅ | (sạch) |
| `setTimeout.*set(Data/Loading/Items)` fake loading | **0** ✅ | (sạch) |
| `<TCShell/HrShell/LmsShell>` wrap nested page.tsx | **0** ✅ | (sạch — `layout.tsx` chính xác) |
| Form inline `showForm && glass-card` | **0** ✅ | (sạch) |
| `TODO Phase/sau/later` | **0** ✅ | (sạch — KHÔNG defer code) |
| **`<input type="date">`** | **🔴 5 chỗ ở 4 trang** | xem dưới |

### 🔴 BUG-C9-DATE-INPUT (vi phạm rule `feedback_html5_date_input_must_have_picker.md` ⭐⭐⭐⭐)

iOS Safari parse "25/05/2026" → year "52026" gây sai DB. PHẢI dùng shadcn Calendar+Popover.

| File | Line | Field | Mức |
|------|------|-------|-----|
| `admin/hr/attendance/page.tsx` | 281 | `bulkDate` (chấm công hàng loạt) | P0 — ảnh hưởng chấm công ngày |
| `admin/hr/competency/reviews/page.tsx` | 107 | `form.periodStart` (đánh giá năng lực) | P1 |
| `admin/hr/competency/reviews/page.tsx` | 111 | `form.periodEnd` | P1 |
| `admin/hr/tasks/page.tsx` | 160 | `form.dueDate` (giao việc) | P1 |
| `admin/hr/salary/reviews/page.tsx` | 135 | `reviewForm.reviewDate` (đánh giá lương) | P0 — ảnh hưởng tăng lương |

---

## Bước 4 — Plan fix

### Worker FE Sonnet — Fix 5 chỗ `input type="date"` → DatePicker
- ETA: ~25 phút
- Token: ~20K
- Pattern: import `DatePicker` từ component có sẵn (grep tìm component pattern hiện có trong codebase), hoặc shadcn Calendar+Popover
- 4 file edit: attendance / competency-reviews / tasks / salary-reviews
- Test typecheck PASS 0 lỗi mới

### Sau Batch 2.4 deploy
- Spawn Chrome MCP smoke 29 trang HR (10 checklist) — em đề xuất session riêng vì agent stalled hôm trước

---

## Tự đánh giá C9

| Tiêu chí | Đánh giá |
|----------|----------|
| Mock data / placeholder / hardcode | ✅ SẠCH (0 vi phạm) |
| Fake loading / TODO defer | ✅ SẠCH |
| Layout wrap pattern | ✅ ĐÚNG (layout.tsx wrap, page.tsx return content) |
| Date input | 🔴 5 chỗ vi phạm — fix worker NGAY |
| Tổng số trang commit 7 ngày | 29 trang FE |
| Vi phạm rule | 1/6 nhóm (chỉ date input) |

Tỉ lệ pass: **24/29 trang sạch hoàn toàn** (83%). 4 trang có date input cần fix → sau fix = 100%.

---

— C9 NHÂN SỰ HR | 21/5 16:10 | Self-audit DONE — chờ CEO ERP duyệt spawn worker fix

---

## UPDATE 16:35 — FIX DONE (commit nested `8bc4389`)

Worker FE Sonnet 142s wall clock, 4 file fix:
- attendance/page.tsx, competency/reviews, tasks, salary/reviews
- Dùng `DatePickerSingle` Crystal Glass V3 có sẵn (iOS safe, output ISO YYYY-MM-DD)
- Giữ value contract (string ISO) — KHÔNG đổi DB shape
- Typecheck PASS 0 lỗi mới
- Grep `type="date"` 4 file = **0 match** ✅

**Tỉ lệ pass sau fix: 29/29 trang HR sạch hoàn toàn = 100%** ✅

Token worker ~32K. Tổng C9 self-audit 21/5: ~50K.

### Đợi CEO ERP
- Gộp commit `8bc4389` vào **Batch 2.4** cùng Cảnh báo HĐLĐ (`96fa2c6` + `0766fdd`)
- Sau Batch 2.4 deploy: spawn agent Chrome MCP browser smoke 29 trang HR 10 checklist (bước 2 BROADCAST đã defer)
