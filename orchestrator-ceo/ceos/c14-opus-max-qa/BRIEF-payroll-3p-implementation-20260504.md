# BRIEF: Payroll 3P Implementation — Spec cho Opus CEO ERP + C5 People

> Created: 2026-05-03
> Author: Worker Sonnet 4.6 (ADR-0009-PAYROLL-3P-20260504)
> ADR ref: `docs/adr/0009-payroll-3p-compliance-vn.md`
> Recipient: C14 QA + Opus CEO ERP + C5 People + C4 Finance
> Status: Ready for implementation planning

---

## Tóm tắt bằng tiếng đời thường

Hệ thống tính lương mới cho nhân viên Vua An Toàn gồm 3 phần rõ ràng:
1. **Lương vị trí (P1)**: dựa vào chức danh — nhân viên bán hàng, quản lý, thợ sản xuất có mức khác nhau
2. **Lương năng lực (P2)**: thâm niên + chứng chỉ — làm lâu năm và có bằng cấp thì được cộng thêm %
3. **Lương hiệu suất (P3)**: đạt KPI bao nhiêu % thì được thêm bấy nhiêu

Hệ thống tự động tính BHXH, BHYT, BHTN, thuế thu nhập đúng luật. Kế toán có thể export trực tiếp vào MISA không cần nhập tay. Nhân viên tự xem phiếu lương trên app.

---

## Sơ đồ phụ thuộc module

```
hr-attendance ──┐
hr-kpi ─────────┤
hr-okr ──────────┼──→ hr-salary (P1/P2/P3 components) ──→ hr-payroll (runs + items) ──→ MISA export
hr-employees ───┘                                                                      ──→ payslip API
hr-rewards ─────┘                                                                      ──→ bank transfer
```

**C5 People** phụ trách: hr-employees, hr-attendance, hr-kpi, hr-okr, hr-rewards
**C4 Finance** phụ trách: MISA export, hạch toán TK 334/622/627/641/642, payment batch
**hr-salary + hr-payroll REWORK**: cần C5 + C4 phối hợp

---

## Effort Estimate (4-6 tuần)

| Task | Module | Người | Ước tính |
|---|---|---|---|
| Migration 0111-0115 (9 bảng) | DB | C5 People | 0.5 ngày |
| SalaryPositionService (CRUD P1 grading) | hr-salary | C5 | 1 ngày |
| SalaryCompetencyService (P2 per NV) | hr-salary | C5 | 1 ngày |
| SalaryPerformanceService (P3 từ KPI/OKR) | hr-salary | C5 | 1.5 ngày |
| SalaryAllowanceService (phụ cấp) | hr-salary | C5 | 0.5 ngày |
| InsuranceRateConfigService (BHXH/BHYT/BHTN config) | hr-salary | C5 | 0.5 ngày |
| EP-1/EP-2 GET positions + detail | hr-salary | C5 | 0.5 ngày |
| EP-3/EP-4/EP-5 POST P1/P2/P3 assign | hr-salary | C5 | 1 ngày |
| PayrollRunService (create + status flow) | hr-payroll | C5 | 1 ngày |
| PayrollCalculateService (tính gross + khấu trừ + TNCN lũy tiến) | hr-payroll | C5+C4 | 3 ngày |
| PayrollApproveService (lock + audit) | hr-payroll | C5 | 0.5 ngày |
| EP-6 GET payroll runs | hr-payroll | C5 | 0.5 ngày |
| EP-7 GET payroll items | hr-payroll | C5+C4 | 0.5 ngày |
| EP-8 POST calculate (trigger) | hr-payroll | C5 | 0.5 ngày |
| EP-9 POST approve | hr-payroll | C5 | 0.5 ngày |
| EP-10 POST export-misa (Excel template) | hr-payroll | C4 | 2 ngày |
| EP-11 GET staff payslip (TT 10/2020) | hr-payroll | C5 | 1 ngày |
| TNCN lũy tiến 7 bậc + giảm trừ gia cảnh | hr-payroll | C4 + Kế toán verify | 2 ngày |
| Unit tests + compliance checks | all | C14 QA | 3 ngày |
| Integration test với hr-attendance + hr-kpi | all | C14 QA | 2 ngày |
| **Tổng** | | | **~23 ngày = 4-5 tuần** |

Thêm 1 tuần buffer cho: review luật sư + feedback từ kế toán + sửa MISA template.

---

## Migration Numbers — Đề xuất Reserve 0111-0115

```
0111 — salary_positions, salary_competencies
0112 — salary_performance_periods, salary_components
0113 — salary_allowances, insurance_rate_configs
0114 — payroll_runs, payroll_items
0115 — payroll_audit_log + indexes + initial data (rate configs 2026)
```

**QUAN TRỌNG**: C5 People phải check số migration cao nhất hiện tại trong codebase trước khi dùng. Nếu đã có migration >= 0111, reserve số tiếp theo. (Lesson từ WAVE 2 — trùng số migration gây conflict.)

```bash
# Check số migration cao nhất
find apps/api/src -name "*.migration.ts" | grep -oP '\d{4}' | sort -n | tail -5
```

---

## 10 Test Scenarios (C14 QA)

### TC-01: Lương không thấp hơn tối thiểu vùng

```
Setup: NV chi nhánh HCM (vùng I), P1 = 4.500.000 (dưới tối thiểu 4.960.000)
Action: POST /admin/hr/payroll/runs/:id/calculate
Expected: HTTP 400 + error "P1+P2 < mức lương tối thiểu vùng I (4.960.000)"
         Không tạo payroll_items
Compliance: BLLĐ 2019 Điều 90, NĐ 74/2024
```

### TC-02: Tính BHXH đúng trần

```
Setup: NV lương gross = 100.000.000 (trên trần BHXH 46.800.000)
Action: POST calculate
Expected:
  si_base_capped = 46.800.000
  bhxh_employee = 46.800.000 × 0.08 = 3.744.000
  bhxh_employer = 46.800.000 × 0.175 = 8.190.000
  (KHÔNG tính trên 100 triệu)
Compliance: Luật BHXH, trần 2026
```

### TC-03: P3 = 0 nếu chưa có KPI data

```
Setup: NV có P1 + P2, chưa input P3 tháng này
Action: POST calculate
Expected: p3_amount = 0, tính được nhưng warning "P3 chưa có — dùng mặc định 0"
         HR admin có thể nhập thủ công sau
```

### TC-04: Không approve nếu thiếu HĐLĐ

```
Setup: NV không có hr_contract hiệu lực trong kỳ lương
Action: POST calculate
Expected: HTTP 422 + error "NV [X] không có HĐLĐ hiệu lực trong tháng 05/2026"
Compliance: TT 10/2020
```

### TC-05: Audit log khi thay đổi P1

```
Action: POST /admin/hr/salary/employee/:id/p1 (thay bậc lương)
Expected: payroll_audit_log có 1 record với:
  entity_type = 'salary_components'
  action = 'P1_ASSIGN'
  old_value = { position_id: ..., base_salary: 6.000.000 }
  new_value = { position_id: ..., base_salary: 7.000.000 }
  performed_by = current_user
Compliance: N6 audit retention
```

### TC-06: Không sửa payroll đã APPROVED

```
Setup: payroll_run.status = APPROVED
Action: POST calculate với body { recalculate: true }
Expected: HTTP 409 "Kỳ lương đã được duyệt, không thể tính lại. Tạo ADJUSTMENT run."
Compliance: Luật Kế toán 88/2015 Điều 26
```

### TC-07: Staff chỉ xem payslip của mình

```
Setup: NV A đăng nhập, gọi GET /staff/payslip/:periodId của NV B
Expected: HTTP 403 Forbidden
Compliance: Bảo mật thông tin lương
```

### TC-08: Export MISA đúng tài khoản kế toán

```
Setup: payroll_run với 3 NV:
  - NV sản xuất NMVAT → debit 622
  - NV bán hàng HCM → debit 641
  - NV kế toán admin → debit 642
Action: POST export-misa
Expected: Excel có 3 dòng, cột TK Nợ đúng theo từng NV
Compliance: TT 99/2025
```

### TC-09: Phụ cấp ăn ca không vào base BHXH

```
Setup: NV có phụ cấp ăn ca 730.000/tháng (is_included_in_si_base = FALSE)
Action: POST calculate
Expected:
  si_base = P1 + P2 (không có 730.000)
  allowances_si_base = 0
  bhxh_employee tính không bao gồm 730.000
Compliance: NĐ 145/2020 Điều 9
```

### TC-10: Tỉ lệ BHXH đúng năm

```
Setup: insurance_rate_configs có 2026 và 2025 (khác nhau)
Action: Tính payroll kỳ 05/2026
Expected: Lấy config năm 2026, không lấy 2025
Action: Tính lại payroll cũ kỳ 12/2025
Expected: Lấy config năm 2025
```

---

## Câu hỏi cần confirm trước khi implement

### Q1. TNCN lũy tiến — ai sẽ verify formula?

Formula TNCN 7 bậc VN khá phức tạp (giảm trừ gia cảnh 11M + 4.4M/người phụ thuộc, quy đổi thu nhập, lũy tiến 5%-35%). **Đề xuất**: Code formula, cho kế toán Vua An Toàn verify kết quả với 5 NV mẫu trước khi go-live. C14 QA cần test case riêng với số liệu thực.

**Cần Letri xác nhận**: kế toán nào sẽ verify TNCN formula?

### Q2. Luật sư review HĐLĐ template

TT 10/2020 yêu cầu HĐLĐ ghi rõ mức lương 3P. Template HĐLĐ hiện tại (nếu có) cần cập nhật để ghi "Lương = P1 + P2 + P3" với định nghĩa rõ ràng.

**Cần Letri xác nhận**: công ty có luật sư lao động để review không?

### Q3. Branch NMVAT — lương tối thiểu vùng nào?

NMVAT (Nhà máy Vua An Toàn) đóng tại địa chỉ nào? Vùng I, II hay III? Cần biết để validate đúng mức lương tối thiểu.

**Cần C5 People xác nhận**: địa chỉ NMVAT + vùng lương.

### Q4. P3 base amount — config ở đâu?

P3 base amount (số tiền tối đa P3 khi đạt 100% KPI) — đây là quyết định kinh doanh:
- Có phải % cố định của P1? (vd: P3_max = 20% P1)
- Hay là số tiền cố định theo vị trí?
- Hay là input tay mỗi tháng?

**Cần Letri + C5 People xác nhận**: quy chế P3 của công ty là gì?

### Q5. Overtime có tính vào payroll_items không?

BLLĐ 2019 Điều 98 quy định làm thêm giờ = hệ số nhân. Hệ thống hr-attendance có track giờ OT không? Nếu có, EP-7 calculate cần tích hợp OT từ attendance.

**Cần C5 People xác nhận**: hr-attendance đã có OT tracking chưa?

---

## Coordinate Plan

```
Tuần 1: C5 People bắt đầu schema + hr-salary services
         C4 Finance thiết kế MISA Excel template
         C14 QA viết test scenarios chi tiết

Tuần 2-3: C5 People EP-3/EP-4/EP-5 (assign P1/P2/P3)
           C4 Finance PayrollCalculateService (BHXH/BHYT/BHTN)
           Kế toán verify TNCN formula với số liệu mẫu

Tuần 4: C5 People EP-6/EP-7/EP-8/EP-9 (payroll run flow)
         C4 Finance EP-10 export MISA
         C5 People EP-11 staff payslip

Tuần 5: C14 QA integration test + compliance check 10 TC
         Luật sư review HĐLĐ template (nếu có)
         Kế toán UAT với dữ liệu thật 1 chi nhánh pilot

Tuần 6 (buffer): Fix bugs từ UAT + chạy pilot 1 tháng thật
```

---

## Security Notes

- **Payroll data = nhạy cảm cấp cao**: chỉ HR_MANAGER/PAYROLL_ADMIN xem bảng lương tổng hợp
- **Staff endpoint `/staff/payslip`**: validate `employee_id = req.user.employee_id` tại service layer, không chỉ dựa vào JWT role
- **Audit log** mọi truy cập payroll_items (không chỉ mutation)
- **Export MISA file**: URL presigned S3 với TTL 1 giờ, không public permanent link
- **TNCN số liệu**: không log raw pit_amount trong application logs (chỉ trong payroll_audit_log có encryption-at-rest)

---

## Dependency Check

Trước khi bắt đầu implement, C5 People cần verify:

1. `hr_employees` table có `department_type` field chưa? (cần để map TK 622/641/642)
2. `hr_contracts` table có `effective_from/effective_to` + link với `employees` chưa?
3. `hr_attendance` table có tracking theo ngày công + giờ OT chưa?
4. `kpi_results` table (hr-kpi module) có `employee_id + period_year + period_month + score` chưa?
5. `branches` table có `wage_region` field chưa?

Nếu thiếu field nào → cần thêm migration trước migration 0111.

---

*BRIEF-payroll-3p-implementation-20260504 — Worker Sonnet 4.6 — 2026-05-03*
