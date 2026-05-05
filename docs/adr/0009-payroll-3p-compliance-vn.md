# ADR-0009: Lương 3P (Position + Person + Performance) — HR Payroll Module

> Created: 2026-05-03
> Author: Worker Sonnet 4.6 (ADR-0009-PAYROLL-3P-20260504)
> Status: **Proposed** (chờ Opus CEO review + Letri + Luật sư lao động ACK trước khi implement)
> Reviewers: Opus CEO ERP, C5 People, C4 Finance, Letri, Luật sư lao động (review HĐLĐ template)

---

## Bối cảnh

**Vua An Toàn có 5 chi nhánh với nhiều nhóm lao động khác nhau:**
- **NMVAT** (Nhà máy) — công nhân sản xuất, ca kíp, thưởng sản lượng
- **HCM / HN / DN / CT** — nhân viên bán hàng, thưởng doanh số
- **Admin / Kế toán** — nhân viên văn phòng, KPI mục tiêu công việc

**2 phân hệ hiện có (`hr-salary` + `hr-payroll`) chưa đủ:**
- Không có cơ chế bậc lương theo vị trí (job grading)
- Không có cơ chế năng lực cá nhân (kinh nghiệm, chứng chỉ)
- Không link được với KPI/OKR module hiện tại
- Không export được sang MISA AMIS (kế toán đang nhập tay)
- Không sinh phiếu lương chuẩn TT 10/2020

**Tại sao phải quyết định bây giờ:**
- HR module đang trong Sprint thiết kế — rework sau khi implement sẽ tốn gấp 5 lần
- Cần spec rõ trước khi C5 People bắt đầu code `hr-salary` + `hr-payroll`
- 8 văn bản pháp lý VN buộc phải tuân thủ (xem section Compliance bên dưới)

---

## Quyết định

### D1. Công thức lương 3P là nền tảng duy nhất

```
Lương gross = P1 + P2 + P3 + Phụ cấp
P1 = Bậc lương vị trí       (cố định theo salary_positions grading)
P2 = Năng lực cá nhân       (% hệ số × P1 theo salary_competencies)
P3 = Hiệu suất KPI/OKR      (% target đạt được × salary_performance_periods.base_amount)
Phụ cấp = từ bảng salary_allowances (ăn ca, đi lại, điện thoại, v.v.)

Lương thực = Gross - BHXH NV 8% - BHYT NV 1.5% - BHTN NV 1% - TNCN (lũy tiến)
```

Lý do chọn 3P: linh hoạt cho cả 3 nhóm lao động, minh bạch khi giải thích cho NV, hỗ trợ bởi TT 96/2015 (P1+P2+P3 đều là chi phí hợp lý).

### D2. BHXH/BHYT/BHTN tỉ lệ lưu trong bảng config — không hardcode

Tỉ lệ 2026 (theo Nghị quyết 03/NQ-HĐND và xác nhận hiệu lực):
- NV đóng: BHXH 8%, BHYT 1.5%, BHTN 1% (tổng 10.5%)
- DN đóng: BHXH 17.5%, BHYT 3%, BHTN 1% (tổng 21.5%)
- Trần lương đóng BHXH/BHTN 2026: 20 × mức lương cơ sở = 20 × 2.340.000 = 46.800.000 VND/tháng
- Trần lương đóng BHYT: 75 × 2.340.000 = không áp dụng giới hạn trần thực tế (vì BHYT tính theo mức lương ghi trong HĐLĐ, trần thực tế rất cao)

Luật thay đổi mỗi năm — phải config per year trong bảng `insurance_rate_configs`.

### D3. Lương tối thiểu vùng config per branch — không hardcode

Lương tối thiểu vùng 2026 theo NĐ 74/2024/NĐ-CP (hiệu lực 1/7/2024):
- Vùng I (HCM, HN nội thành): 4.960.000 VND/tháng
- Vùng II (HN ngoại thành, Đà Nẵng): 4.410.000 VND/tháng
- Vùng III (Cần Thơ, Đồng Nai): 3.860.000 VND/tháng
- Vùng IV (các tỉnh khác): 3.450.000 VND/tháng

Branches NMVAT/HCM/HN cần check V1 = 4.960.000. DN/CT cần check V2/V3. Validate trong service khi calculate payroll.

### D4. Kỳ lương = tháng dương lịch (payroll_runs)

Mỗi kỳ tạo 1 `payroll_runs` record. Trạng thái: `DRAFT → CALCULATING → PENDING_APPROVAL → APPROVED → EXPORTED → PAID`. Không cho phép sửa sau `APPROVED` — tạo payroll adjustment run riêng.

### D5. Export MISA AMIS theo định dạng cố định (Excel template)

MISA AMIS nhập lương qua Excel template chuẩn. Cột bắt buộc: Mã NV, Tên NV, Lương CB, Phụ cấp, Thưởng, BHXH NV, BHYT NV, BHTN NV, TNCN, Thực lĩnh. Hạch toán theo TT 99/2025: TK 334 (Phải trả NV), TK 622 (Chi phí SX), TK 627 (SXC), TK 642 (Quản lý).

### D6. Audit log mọi mutation — retention 7 năm cho HR, 10 năm cho tài chính

Theo Luật Kế toán 88/2015 và NĐ 12/2022. Mọi thay đổi bảng lương (calculate, adjust, approve) đều append vào `payroll_audit_log`. Không UPDATE/DELETE payroll_items sau khi approved.

### D7. Payslip tự phục vụ cho NV qua `/staff/payslip/:periodId`

TT 10/2020 Điều 21 quy định DN phải cung cấp phiếu lương cho NV. Endpoint staff tự xem (không xem của người khác). Phiếu lương ghi đầy đủ: gross, từng khoản khấu trừ, thực lĩnh, ký công ty.

### D8. P3 tính từ KPI/OKR module hiện có (hr-kpi + hr-okr)

Không tạo KPI lại trong payroll module. Query `kpi_results` + `okr_key_results` theo period → tính % hoàn thành → nhân base_amount P3. Link qua `salary_performance_periods.source_type` = `KPI | OKR | MANUAL`.

---

## Compliance VN — 8 Văn bản Bắt buộc

### L1. Bộ Luật Lao động 2019 (BLLĐ 2019)

**Điều 90**: Tiền lương do hai bên thỏa thuận, không thấp hơn lương tối thiểu vùng.
**Điều 94**: Trả lương đúng hạn, đủ số lượng.
**Điều 98**: Làm thêm giờ = x1.5 (ngày thường), x2.0 (cuối tuần), x3.0 (lễ tết).
**Rủi ro nếu sai**: Phạt 20-40 triệu/vi phạm (NĐ 12/2022 Điều 17). Lao động kiện ra Toà.
**Implement**: Validate P1 + P2 >= lương_tối_thiểu_vùng trước khi approve. Overtime rate config per branch.

### L2. NĐ 145/2020/NĐ-CP (Hướng dẫn BLLĐ)

**Điều 4-8**: Quy định cụ thể hình thức trả lương (tiền mặt, ngân hàng), kỳ hạn trả.
**Điều 9-13**: Phụ cấp và trợ cấp không tính vào lương làm căn cứ đóng BHXH.
**Rủi ro nếu sai**: Sai hạch toán BHXH → truy thu + lãi 0.03%/ngày.
**Implement**: Phân loại `salary_allowances.is_included_in_si_base` = TRUE/FALSE. Chỉ cộng các phụ cấp có flag này vào base đóng BHXH.

### L3. NĐ 38/2022/NĐ-CP (Lương tối thiểu vùng — hiệu lực đến 6/2024, sau đó NĐ 74/2024)

**Lương tối thiểu giờ**: Vùng I = 22.500 VND/giờ.
**Rủi ro nếu sai**: Phạt 20-75 triệu (NĐ 12/2022 Điều 17).
**Implement**: `branch_min_wage_configs` — validate trong payroll calculate service. Hard block nếu lương thấp hơn tối thiểu vùng.

### L4. TT 10/2020/TT-BLĐTBXH (HĐLĐ mẫu)

**Điều 12**: Hợp đồng lao động phải ghi rõ mức lương, phụ cấp, hình thức trả lương.
**Điều 21**: DN phải cung cấp phiếu lương cho NV.
**Rủi ro nếu sai**: Phạt 3-7 triệu/NV không có HĐLĐ đúng mẫu.
**Implement**: `payroll_items` link với `hr_contracts` — không generate payslip nếu NV không có HĐLĐ hiệu lực. Endpoint `/staff/payslip/:periodId` chuẩn TT 10.

### L5. Luật BHXH + BHYT + BHTN (hiện hành 2024)

**BHXH**: NV 8%, DN 17.5%. Trần = 20 × lương cơ sở.
**BHYT**: NV 1.5%, DN 3%.
**BHTN**: NV 1%, DN 1%. Trần = 20 × lương tối thiểu vùng.
**Rủi ro nếu sai**: Truy thu + lãi suất + phạt 12-20% số tiền trốn đóng (BHXH Điều 216 BLHS nếu nghiêm trọng — hình sự).
**Implement**: Bảng `insurance_rate_configs` per year + per insurance_type. Auto-validate trong calculate service. Trần BHXH = MIN(gross, 46.800.000).

### L6. TT 96/2015/TT-BTC (Chi phí lương được trừ thuế TNDN)

**Điều 4.2.6**: Chi phí lương được trừ khi: (1) có hợp đồng LĐ/THOẢ ƯỚC, (2) có chứng từ ngân hàng hoặc tiền mặt ký nhận, (3) ghi rõ trong quy chế lương.
**Rủi ro nếu sai**: Thuế vụ bác chi phí → phải nộp thêm thuế TNDN 20% + phạt.
**Implement**: Payroll phải link với payment batch (ngân hàng). Export hạch toán TK 334 đủ 3 điều kiện TT 96.

### L7. NĐ 12/2022/NĐ-CP (Xử phạt vi phạm lao động)

**Điều 17**: Phạt 20-40 triệu trả lương không đúng hạn.
**Điều 17**: Phạt 50-75 triệu không đóng BHXH.
**Điều 38**: Phạt 5-150 triệu các vi phạm liên quan hồ sơ lao động.
**Rủi ro**: Thanh tra lao động phát hiện → đình chỉ hoạt động + truy thu.
**Implement**: Payroll audit log, soft-delete chỉ (không xóa), retention 7-10 năm.

### L8. TT 99/2025/TT-BTC (Chế độ kế toán doanh nghiệp — mới nhất)

**Tài khoản bắt buộc:**
- TK 334: Phải trả người lao động (Nợ khi trả, Có khi tích lũy)
- TK 622: Chi phí nhân công trực tiếp (NV sản xuất NMVAT)
- TK 627: Chi phí sản xuất chung (bảo hiểm DN đóng NV SX)
- TK 642: Chi phí quản lý doanh nghiệp (lương văn phòng, quản lý)
- TK 641: Chi phí bán hàng (lương nhân viên bán hàng chi nhánh)
**Rủi ro nếu sai**: Sai hạch toán → báo cáo tài chính sai → kiểm toán không chấp nhận.
**Implement**: `payroll_items.account_code` mapping theo `employee.department_type` (PRODUCTION/SALES/ADMIN). Export file MISA có cột TK Nợ/Có.

---

## Schema Design

### Bảng 1: `salary_positions` — Bậc lương vị trí (P1 Grading)

```sql
CREATE TABLE salary_positions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),

  -- Job grading info
  code             VARCHAR(50) NOT NULL,         -- vd: 'NV-KD-B2', 'TP-KT-A1'
  name             VARCHAR(200) NOT NULL,         -- vd: 'Nhân viên kinh doanh bậc 2'
  department_type  VARCHAR(50) NOT NULL,          -- PRODUCTION | SALES | ADMIN | MANAGEMENT
  grade_level      SMALLINT NOT NULL,             -- 1-10 (1=thấp nhất)
  
  -- P1 base salary range
  base_salary_min  NUMERIC(15,2) NOT NULL,        -- tối thiểu cho bậc này
  base_salary_max  NUMERIC(15,2) NOT NULL,        -- tối đa cho bậc này
  base_salary      NUMERIC(15,2) NOT NULL,        -- mức chuẩn (dùng cho P1 tính toán)
  
  -- Wage region validation
  wage_region      SMALLINT NOT NULL DEFAULT 1,   -- 1/2/3/4 — kiểm tra với NĐ 74/2024
  
  -- Validity period (salary revision mỗi năm)
  effective_from   DATE NOT NULL,
  effective_to     DATE,                          -- NULL = đang áp dụng

  -- Metadata
  description      TEXT,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,

  -- Soft-delete (N14)
  deleted_at       TIMESTAMPTZ,

  -- Audit (N6)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),
  updated_by       UUID REFERENCES users(id),

  CONSTRAINT uq_salary_position_code UNIQUE (tenant_id, code, effective_from)
);

CREATE INDEX idx_salary_positions_tenant         ON salary_positions(tenant_id);
CREATE INDEX idx_salary_positions_tenant_active  ON salary_positions(tenant_id, is_active, deleted_at)
  WHERE deleted_at IS NULL;
CREATE INDEX idx_salary_positions_dept_grade     ON salary_positions(tenant_id, department_type, grade_level);
```

### Bảng 2: `salary_competencies` — Hệ số năng lực cá nhân (P2)

```sql
CREATE TABLE salary_competencies (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  employee_id      UUID NOT NULL REFERENCES hr_employees(id),

  -- P2 components (additive, tổng = hệ số P2)
  experience_coeff  NUMERIC(5,4) NOT NULL DEFAULT 0,  -- vd: 0.05 = +5% P1 mỗi năm kinh nghiệm
  experience_years  SMALLINT NOT NULL DEFAULT 0,       -- số năm kinh nghiệm được công nhận
  
  certificate_coeff NUMERIC(5,4) NOT NULL DEFAULT 0,  -- tổng hệ số từ chứng chỉ
  certificates      JSONB NOT NULL DEFAULT '[]',       -- array [{name, issued_by, coeff, verified_at}]
  
  performance_coeff NUMERIC(5,4) NOT NULL DEFAULT 0,  -- hệ số từ đánh giá năng lực định kỳ
  
  total_p2_coeff    NUMERIC(5,4) NOT NULL DEFAULT 0,  -- = experience + certificate + performance (computed)
  
  -- Validity
  effective_from    DATE NOT NULL,
  effective_to      DATE,                             -- NULL = đang áp dụng

  -- Soft-delete (N14)
  deleted_at        TIMESTAMPTZ,

  -- Audit (N6)
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by        UUID REFERENCES users(id),
  updated_by        UUID REFERENCES users(id),

  CONSTRAINT uq_salary_competency_emp_period UNIQUE (tenant_id, employee_id, effective_from)
);

CREATE INDEX idx_salary_competencies_tenant      ON salary_competencies(tenant_id);
CREATE INDEX idx_salary_competencies_emp         ON salary_competencies(tenant_id, employee_id);
CREATE INDEX idx_salary_competencies_emp_active  ON salary_competencies(tenant_id, employee_id, deleted_at)
  WHERE deleted_at IS NULL AND effective_to IS NULL;
```

### Bảng 3: `salary_performance_periods` — Kỳ KPI/OKR (P3)

```sql
CREATE TABLE salary_performance_periods (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  employee_id      UUID NOT NULL REFERENCES hr_employees(id),

  -- Period info
  period_year      SMALLINT NOT NULL,         -- 2026
  period_month     SMALLINT NOT NULL,         -- 1-12
  
  -- P3 source
  source_type      VARCHAR(20) NOT NULL,      -- KPI | OKR | MANUAL
  source_ref_id    UUID,                      -- FK đến kpi_results.id hoặc okr_key_results.id
  
  -- KPI/OKR result
  target_score     NUMERIC(5,2) NOT NULL,     -- điểm mục tiêu (vd: 100)
  actual_score     NUMERIC(5,2) NOT NULL,     -- điểm thực tế (vd: 87.5)
  achievement_pct  NUMERIC(5,4) NOT NULL,     -- = actual/target (vd: 0.875 = 87.5%)
  
  -- P3 calculation
  p3_base_amount   NUMERIC(15,2) NOT NULL,    -- số tiền base P3 (config từ salary_positions)
  p3_amount        NUMERIC(15,2) NOT NULL,    -- = p3_base_amount × achievement_pct
  
  -- Review info
  reviewed_by      UUID REFERENCES users(id),
  reviewed_at      TIMESTAMPTZ,
  notes            TEXT,

  -- Soft-delete (N14)
  deleted_at       TIMESTAMPTZ,

  -- Audit (N6)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),
  updated_by       UUID REFERENCES users(id),

  CONSTRAINT uq_salary_perf_emp_period UNIQUE (tenant_id, employee_id, period_year, period_month)
);

CREATE INDEX idx_salary_perf_tenant          ON salary_performance_periods(tenant_id);
CREATE INDEX idx_salary_perf_emp             ON salary_performance_periods(tenant_id, employee_id);
CREATE INDEX idx_salary_perf_period          ON salary_performance_periods(tenant_id, period_year, period_month);
CREATE INDEX idx_salary_perf_emp_period      ON salary_performance_periods(tenant_id, employee_id, period_year, period_month);
```

### Bảng 4: `salary_components` — Cấu phần lương per NV per kỳ

```sql
CREATE TABLE salary_components (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  employee_id      UUID NOT NULL REFERENCES hr_employees(id),

  -- Period
  period_year      SMALLINT NOT NULL,
  period_month     SMALLINT NOT NULL,
  
  -- References
  position_id      UUID REFERENCES salary_positions(id),     -- bậc lương tháng này
  competency_id    UUID REFERENCES salary_competencies(id),  -- năng lực tháng này
  performance_id   UUID REFERENCES salary_performance_periods(id),

  -- P1 (position base)
  p1_amount        NUMERIC(15,2) NOT NULL,    -- = salary_positions.base_salary
  
  -- P2 (competency)
  p2_coeff         NUMERIC(5,4) NOT NULL,     -- = salary_competencies.total_p2_coeff
  p2_amount        NUMERIC(15,2) NOT NULL,    -- = p1_amount × p2_coeff
  
  -- P3 (performance)
  p3_amount        NUMERIC(15,2) NOT NULL DEFAULT 0,

  -- Phụ cấp (allowances — từ salary_allowances aggregate)
  allowances_total NUMERIC(15,2) NOT NULL DEFAULT 0,
  allowances_si_base NUMERIC(15,2) NOT NULL DEFAULT 0,  -- phần phụ cấp TÍNH vào base BHXH

  -- Thưởng (bonus — từ hr_rewards)
  bonus_total      NUMERIC(15,2) NOT NULL DEFAULT 0,
  
  -- Gross
  gross_salary     NUMERIC(15,2) NOT NULL,    -- = p1 + p2 + p3 + allowances_total + bonus_total

  -- BHXH base (để tính đúng NĐ 145/2020)
  si_base          NUMERIC(15,2) NOT NULL,    -- = p1 + p2 + allowances_si_base (không có p3/bonus)
  si_base_capped   NUMERIC(15,2) NOT NULL,    -- = MIN(si_base, 46.800.000)

  -- Deductions NV đóng
  bhxh_employee    NUMERIC(15,2) NOT NULL,    -- = si_base_capped × 0.08
  bhyt_employee    NUMERIC(15,2) NOT NULL,    -- = si_base_capped × 0.015
  bhtn_employee    NUMERIC(15,2) NOT NULL,    -- = si_base_capped × 0.01
  pit_amount       NUMERIC(15,2) NOT NULL DEFAULT 0,  -- TNCN lũy tiến

  -- DN đóng (hạch toán TK 622/627/641/642)
  bhxh_employer    NUMERIC(15,2) NOT NULL,    -- = si_base_capped × 0.175
  bhyt_employer    NUMERIC(15,2) NOT NULL,    -- = si_base_capped × 0.03
  bhtn_employer    NUMERIC(15,2) NOT NULL,    -- = si_base_capped × 0.01
  
  -- Net
  net_salary       NUMERIC(15,2) NOT NULL,    -- = gross - bhxh_emp - bhyt_emp - bhtn_emp - pit
  
  -- Accounting code (TT 99/2025)
  debit_account    VARCHAR(10) NOT NULL,      -- 622/627/641/642 theo department_type
  credit_account   VARCHAR(10) NOT NULL DEFAULT '334',

  -- Status
  is_locked        BOOLEAN NOT NULL DEFAULT FALSE,  -- TRUE sau khi payroll approved

  -- Soft-delete (N14)
  deleted_at       TIMESTAMPTZ,

  -- Audit (N6)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),
  updated_by       UUID REFERENCES users(id),

  CONSTRAINT uq_salary_component_emp_period UNIQUE (tenant_id, employee_id, period_year, period_month)
);

CREATE INDEX idx_salary_components_tenant      ON salary_components(tenant_id);
CREATE INDEX idx_salary_components_emp         ON salary_components(tenant_id, employee_id);
CREATE INDEX idx_salary_components_period      ON salary_components(tenant_id, period_year, period_month);
CREATE INDEX idx_salary_components_emp_period  ON salary_components(tenant_id, employee_id, period_year, period_month);
CREATE INDEX idx_salary_components_locked      ON salary_components(tenant_id, is_locked, deleted_at)
  WHERE deleted_at IS NULL;
```

### Bảng 5: `payroll_runs` — Kỳ lương (batch)

```sql
CREATE TABLE payroll_runs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  branch_id        UUID REFERENCES branches(id),     -- NULL = toàn công ty

  -- Period
  period_year      SMALLINT NOT NULL,
  period_month     SMALLINT NOT NULL,
  run_type         VARCHAR(20) NOT NULL DEFAULT 'REGULAR',
                   -- REGULAR | ADJUSTMENT | BONUS | FINAL_SETTLEMENT
  run_code         VARCHAR(50) NOT NULL,              -- vd: 'PAY-2026-05-001'

  -- Status flow: DRAFT → CALCULATING → PENDING_APPROVAL → APPROVED → EXPORTED → PAID
  status           VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  
  -- Aggregate totals (snapshot khi approve)
  total_employees  INTEGER NOT NULL DEFAULT 0,
  total_gross      NUMERIC(15,2),
  total_net        NUMERIC(15,2),
  total_bhxh_emp   NUMERIC(15,2),
  total_bhxh_dn    NUMERIC(15,2),
  total_pit        NUMERIC(15,2),

  -- Workflow
  calculated_at    TIMESTAMPTZ,
  calculated_by    UUID REFERENCES users(id),
  approved_at      TIMESTAMPTZ,
  approved_by      UUID REFERENCES users(id),
  exported_at      TIMESTAMPTZ,
  exported_by      UUID REFERENCES users(id),
  paid_at          TIMESTAMPTZ,
  paid_by          UUID REFERENCES users(id),
  
  -- Rejection (nếu sếp từ chối)
  rejected_at      TIMESTAMPTZ,
  rejected_by      UUID REFERENCES users(id),
  rejection_reason TEXT,

  -- Soft-delete (N14)
  deleted_at       TIMESTAMPTZ,

  -- Audit (N6)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),
  updated_by       UUID REFERENCES users(id),

  CONSTRAINT uq_payroll_run_period UNIQUE (tenant_id, branch_id, period_year, period_month, run_type)
);

CREATE INDEX idx_payroll_runs_tenant          ON payroll_runs(tenant_id);
CREATE INDEX idx_payroll_runs_branch          ON payroll_runs(tenant_id, branch_id);
CREATE INDEX idx_payroll_runs_period          ON payroll_runs(tenant_id, period_year, period_month);
CREATE INDEX idx_payroll_runs_status          ON payroll_runs(tenant_id, status, deleted_at)
  WHERE deleted_at IS NULL;
```

### Bảng 6: `payroll_items` — Chi tiết per NV trong kỳ lương

```sql
CREATE TABLE payroll_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  payroll_run_id   UUID NOT NULL REFERENCES payroll_runs(id),
  employee_id      UUID NOT NULL REFERENCES hr_employees(id),
  component_id     UUID NOT NULL REFERENCES salary_components(id),  -- snapshot lương tháng

  -- Employee info snapshot (tránh phụ thuộc vào hr_employees sau này)
  employee_code    VARCHAR(50) NOT NULL,
  employee_name    VARCHAR(200) NOT NULL,
  position_name    VARCHAR(200) NOT NULL,
  department_name  VARCHAR(200) NOT NULL,
  branch_name      VARCHAR(200) NOT NULL,

  -- Attendance deduction (từ hr-attendance module)
  working_days_standard  SMALLINT NOT NULL,     -- ngày công chuẩn tháng này
  working_days_actual    NUMERIC(5,2) NOT NULL, -- ngày công thực tế (có thể 0.5)
  absent_days            NUMERIC(5,2) NOT NULL DEFAULT 0,
  overtime_hours         NUMERIC(7,2) NOT NULL DEFAULT 0,
  overtime_amount        NUMERIC(15,2) NOT NULL DEFAULT 0,

  -- Lương (snapshot từ salary_components)
  p1_amount        NUMERIC(15,2) NOT NULL,
  p2_amount        NUMERIC(15,2) NOT NULL,
  p3_amount        NUMERIC(15,2) NOT NULL,
  allowances_total NUMERIC(15,2) NOT NULL,
  bonus_total      NUMERIC(15,2) NOT NULL,
  gross_salary     NUMERIC(15,2) NOT NULL,
  
  -- Deductions
  bhxh_employee    NUMERIC(15,2) NOT NULL,
  bhyt_employee    NUMERIC(15,2) NOT NULL,
  bhtn_employee    NUMERIC(15,2) NOT NULL,
  pit_amount       NUMERIC(15,2) NOT NULL,
  other_deductions NUMERIC(15,2) NOT NULL DEFAULT 0,  -- tạm ứng thu hồi, khoản phạt, v.v.
  
  -- Employer cost
  bhxh_employer    NUMERIC(15,2) NOT NULL,
  bhyt_employer    NUMERIC(15,2) NOT NULL,
  bhtn_employer    NUMERIC(15,2) NOT NULL,

  -- Net thực lĩnh
  net_salary       NUMERIC(15,2) NOT NULL,
  
  -- Accounting (TT 99/2025)
  debit_account    VARCHAR(10) NOT NULL,   -- 622/627/641/642
  credit_account   VARCHAR(10) NOT NULL DEFAULT '334',
  
  -- Payment
  bank_account     VARCHAR(50),
  bank_name        VARCHAR(100),
  is_paid          BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at          TIMESTAMPTZ,

  -- Soft-delete (N14) — KHÔNG XÓA SAU APPROVED, chỉ ADJUSTMENT run
  deleted_at       TIMESTAMPTZ,

  -- Audit (N6) — retention 10 năm
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),
  updated_by       UUID REFERENCES users(id),

  CONSTRAINT uq_payroll_item_run_emp UNIQUE (tenant_id, payroll_run_id, employee_id)
);

CREATE INDEX idx_payroll_items_tenant         ON payroll_items(tenant_id);
CREATE INDEX idx_payroll_items_run            ON payroll_items(tenant_id, payroll_run_id);
CREATE INDEX idx_payroll_items_emp            ON payroll_items(tenant_id, employee_id);
CREATE INDEX idx_payroll_items_run_emp        ON payroll_items(tenant_id, payroll_run_id, employee_id);
CREATE INDEX idx_payroll_items_unpaid         ON payroll_items(tenant_id, is_paid, deleted_at)
  WHERE is_paid = FALSE AND deleted_at IS NULL;
```

### Bảng 7: `insurance_rate_configs` — Tỉ lệ BHXH/BHYT/BHTN theo năm

```sql
CREATE TABLE insurance_rate_configs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  
  config_year      SMALLINT NOT NULL,
  insurance_type   VARCHAR(20) NOT NULL,       -- BHXH | BHYT | BHTN
  
  employee_rate    NUMERIC(5,4) NOT NULL,       -- 0.08 / 0.015 / 0.01
  employer_rate    NUMERIC(5,4) NOT NULL,       -- 0.175 / 0.03 / 0.01
  
  -- Cap
  cap_multiplier   NUMERIC(5,2),               -- 20 (× mức lương cơ sở)
  cap_base_amount  NUMERIC(15,2),              -- mức lương cơ sở năm đó (2.340.000 cho 2026)
  cap_amount       NUMERIC(15,2),              -- = cap_multiplier × cap_base_amount

  effective_from   DATE NOT NULL,
  effective_to     DATE,
  
  legal_reference  VARCHAR(200),               -- vd: 'Luật BHXH 2024, NĐ 115/2024'

  -- Audit (N6)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),
  updated_by       UUID REFERENCES users(id),

  CONSTRAINT uq_insurance_rate_year_type UNIQUE (tenant_id, config_year, insurance_type)
);

CREATE INDEX idx_insurance_rate_tenant       ON insurance_rate_configs(tenant_id);
CREATE INDEX idx_insurance_rate_year         ON insurance_rate_configs(tenant_id, config_year);
```

### Bảng 8: `salary_allowances` — Bảng phụ cấp per NV per kỳ

```sql
CREATE TABLE salary_allowances (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  employee_id      UUID NOT NULL REFERENCES hr_employees(id),

  period_year      SMALLINT NOT NULL,
  period_month     SMALLINT NOT NULL,
  
  allowance_type   VARCHAR(50) NOT NULL,        -- MEAL | TRANSPORT | PHONE | HOUSING | OTHER
  allowance_name   VARCHAR(200) NOT NULL,       -- 'Phụ cấp ăn ca', 'Phụ cấp điện thoại'
  amount           NUMERIC(15,2) NOT NULL,

  -- NĐ 145/2020 compliance: phụ cấp nào tính vào base BHXH
  is_included_in_si_base  BOOLEAN NOT NULL DEFAULT FALSE,
  
  -- Miễn thuế TNCN (TT 111/2013 — ăn ca ≤ 730k/tháng miễn)
  is_pit_exempt    BOOLEAN NOT NULL DEFAULT FALSE,
  pit_exempt_limit NUMERIC(15,2),              -- giới hạn miễn (730.000 cho ăn ca)

  -- Soft-delete (N14)
  deleted_at       TIMESTAMPTZ,

  -- Audit (N6)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by       UUID REFERENCES users(id),
  updated_by       UUID REFERENCES users(id)
);

CREATE INDEX idx_salary_allowances_tenant    ON salary_allowances(tenant_id);
CREATE INDEX idx_salary_allowances_emp       ON salary_allowances(tenant_id, employee_id);
CREATE INDEX idx_salary_allowances_period    ON salary_allowances(tenant_id, period_year, period_month);
CREATE INDEX idx_salary_allowances_emp_period ON salary_allowances(tenant_id, employee_id, period_year, period_month);
```

### Bảng 9: `payroll_audit_log` — Audit immutable (N6 — 10 năm)

```sql
CREATE TABLE payroll_audit_log (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id),
  
  -- Reference
  entity_type      VARCHAR(50) NOT NULL,        -- payroll_runs | payroll_items | salary_components
  entity_id        UUID NOT NULL,
  
  -- Action
  action           VARCHAR(50) NOT NULL,        -- CALCULATE | APPROVE | REJECT | EXPORT | ADJUST | LOCK
  
  -- Snapshot (before/after)
  old_value        JSONB,
  new_value        JSONB,
  
  -- Actor
  performed_by     UUID REFERENCES users(id),
  performed_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address       INET,
  user_agent       TEXT,
  
  reason           TEXT                         -- bắt buộc điền khi action = ADJUST
);

-- NOTE: KHÔNG có deleted_at — audit log là immutable
CREATE INDEX idx_payroll_audit_tenant        ON payroll_audit_log(tenant_id);
CREATE INDEX idx_payroll_audit_entity        ON payroll_audit_log(tenant_id, entity_type, entity_id);
CREATE INDEX idx_payroll_audit_time          ON payroll_audit_log(tenant_id, performed_at);
CREATE INDEX idx_payroll_audit_actor         ON payroll_audit_log(tenant_id, performed_by, performed_at);
```

---

## REST Endpoints

### EP-1. GET `/admin/hr/salary/positions`

List bậc lương vị trí có phân trang + filter.

```
Query: ?department_type=SALES&grade_level=2&is_active=true&page=1&limit=20
Response: { data: SalaryPosition[], total, page, limit }
Auth: ADMIN | HR_MANAGER
```

### EP-2. GET `/admin/hr/salary/positions/:id`

Chi tiết 1 bậc lương.

```
Response: SalaryPosition + employees_count (số NV đang ở bậc này)
Auth: ADMIN | HR_MANAGER
```

### EP-3. POST `/admin/hr/salary/employee/:id/p1`

Assign bậc lương vị trí cho NV. Tạo bản ghi mới với effective_from.

```
Body: { position_id, effective_from, notes }
Validation:
  - position.base_salary >= branch_min_wage (NĐ 74/2024)
  - effective_from không được trong kỳ đã APPROVED
Response: 201 salary_component updated
Auth: HR_MANAGER | ADMIN
Audit: append payroll_audit_log
```

### EP-4. POST `/admin/hr/salary/employee/:id/p2`

Update hệ số năng lực cá nhân.

```
Body: {
  experience_years, experience_coeff,
  certificates: [{ name, issued_by, coeff, verified_at }],
  performance_coeff,
  effective_from
}
Validation: total_p2_coeff = sum of all coefficients, MAX = 0.5 (50% P1)
Response: 201 salary_competency updated
Auth: HR_MANAGER | ADMIN
Audit: append payroll_audit_log
```

### EP-5. POST `/admin/hr/salary/employee/:id/p3`

Input kết quả KPI/OKR cho NV tháng này (hoặc link tự động từ KPI module).

```
Body: {
  period_year, period_month,
  source_type: 'KPI' | 'OKR' | 'MANUAL',
  source_ref_id?,
  target_score, actual_score,
  p3_base_amount, notes
}
Response: 201 salary_performance_period created
Auth: HR_MANAGER | DEPARTMENT_MANAGER
Audit: append payroll_audit_log
```

### EP-6. POST `/admin/hr/payroll/runs`

Tạo kỳ lương mới.

```
Body: { period_year, period_month, branch_id?, run_type }
Validation:
  - Không trùng run_type trong cùng period+branch
  - Không tạo kỳ quá xa trong tương lai (> 2 tháng)
Response: 201 PayrollRun { id, status: 'DRAFT', run_code }
Auth: HR_MANAGER | PAYROLL_ADMIN
```

### EP-7. POST `/admin/hr/payroll/runs/:id/calculate`

Tính toán bảng lương: đọc attendance + P1/P2/P3 + phụ cấp + thưởng → sinh payroll_items.

```
Body: { recalculate?: boolean }  -- nếu TRUE thì xóa items cũ và tính lại (chỉ khi DRAFT/CALCULATING)
Process:
  1. Lấy danh sách NV active của branch trong kỳ
  2. Kiểm tra HĐLĐ hiệu lực (TT 10/2020)
  3. Lấy P1/P2/P3 + allowances cho từng NV
  4. Tính attendance deduction từ hr-attendance
  5. Tính BHXH/BHYT/BHTN từ insurance_rate_configs
  6. Tính TNCN lũy tiến (giảm trừ gia cảnh 11M + 4.4M/người phụ thuộc)
  7. Sinh payroll_items
  8. Validate MIN_WAGE per branch
  9. Update payroll_runs totals + status = PENDING_APPROVAL
Response: 200 { items_count, total_gross, total_net, warnings: [] }
Auth: PAYROLL_ADMIN
Audit: log CALCULATE action
```

### EP-8. GET `/admin/hr/payroll/runs/:id/items`

List chi tiết bảng lương kỳ.

```
Query: ?branch_id=&department=&search=&page=&limit=
Response: {
  run: PayrollRun,
  items: PayrollItem[],
  summary: { total_gross, total_net, total_bhxh, total_pit }
}
Auth: HR_MANAGER | PAYROLL_ADMIN | FINANCE_MANAGER
```

### EP-9. POST `/admin/hr/payroll/runs/:id/approve`

Sếp duyệt bảng lương. Lock toàn bộ payroll_items.

```
Body: { notes? }
Validation:
  - status == 'PENDING_APPROVAL'
  - Người duyệt có role PAYROLL_APPROVER hoặc ADMIN
  - Không thể approve kỳ của chính mình (nếu có trong danh sách NV)
Process:
  1. Set status = APPROVED
  2. Lock tất cả salary_components.is_locked = TRUE
  3. Tạo audit log APPROVE
Response: 200 PayrollRun { status: 'APPROVED', approved_at }
Auth: PAYROLL_APPROVER | ADMIN
Audit: log APPROVE action
```

### EP-10. POST `/admin/hr/payroll/runs/:id/export-misa`

Export Excel bảng lương sang định dạng MISA AMIS.

```
Body: { format: 'MISA_AMIS' | 'BANK_TRANSFER' | 'PAYSLIP_BATCH' }
Process:
  1. Query payroll_items + snapshot
  2. Map debit_account theo department_type (TT 99/2025)
  3. Generate Excel với template MISA chuẩn
  4. Trả về file URL (S3 hoặc local temp)
  5. Log EXPORT action
Response: 200 { download_url, expires_in: 3600 }
Auth: PAYROLL_ADMIN | FINANCE_MANAGER
Audit: log EXPORT action
```

### EP-11. GET `/staff/payslip/:periodId`

NV tự xem phiếu lương của mình (TT 10/2020 compliance).

```
Param: periodId = payroll_runs.id
Auth: NV chỉ xem của mình (employee_id = current_user.employee_id)
Response: {
  period: { year, month },
  employee: { code, name, position, department },
  earnings: { p1, p2, p3, allowances, bonus, gross },
  deductions: { bhxh, bhyt, bhtn, pit, other },
  net_salary,
  company_contribution: { bhxh, bhyt, bhtn }  -- thông tin tham khảo
}
Format: JSON hoặc PDF download (nếu query ?format=pdf)
Audit: log VIEW action (NV xem phiếu của mình)
```

---

## Lý do

### Tại sao chọn 3P thay vì lương theo thang bậc truyền thống?

Thang bậc truyền thống VN (Thông tư 02/2007 cũ) chỉ dựa vào thâm niên và chức danh, không khuyến khích hiệu suất. 3P cho phép:
1. Giữ P1 ổn định → NV yên tâm về lương cơ bản
2. P2 tăng dần theo năng lực thực → NV có động lực học tập
3. P3 biến động theo KPI → NV có động lực làm tốt
4. Dễ giải thích: NV biết chính xác tại sao lương tháng này X

### Tại sao không nhúng payroll vào hr-employees module?

Payroll liên quan attendance (hr-attendance), KPI (hr-kpi), OKR (hr-okr), finance (TK 334/622/642). Nếu nhúng vào hr-employees, module này sẽ import từ 4 module khác → circular dependency. Module riêng với internal events giữ bounded context sạch.

### Tại sao audit log immutable (không update/delete)?

Payroll là dữ liệu tài chính. Luật Kế toán 88/2015 Điều 26 yêu cầu không được sửa chứng từ đã hạch toán. Mọi điều chỉnh phải thực hiện qua ADJUSTMENT run mới, không sửa run cũ.

### Tại sao snapshot employee info trong payroll_items?

Nếu NV sau này thay đổi chức danh, phòng ban, thì payroll lịch sử vẫn phản ánh đúng thực tế thời điểm đó. Tránh báo cáo lịch sử bị ảnh hưởng khi cập nhật hr_employees.

---

## Alternatives Đã Xem Xét

### ALT-1. Dùng phần mềm HRMS bên thứ 3 (MISA HRM, Base HRM, Bamboo HR)

**Pros**: Có sẵn compliance VN, không tốn dev.
**Cons**: Không integrate được với KPI/OKR module tùy chỉnh của Vua An Toàn. Chi phí license ongoing. Dữ liệu NV phải đồng bộ 2 chiều (phức tạp, error-prone). Không tùy chỉnh được 3P theo quy chế nội bộ.
**Rejected vì**: Vua An Toàn có quy trình KPI đặc thù (sản lượng NMVAT + doanh số chi nhánh), cần integrate chặt.

### ALT-2. Lương 2P (Position + Performance, bỏ Person)

**Pros**: Đơn giản hơn, ít bảng hơn.
**Cons**: Không công nhận kinh nghiệm và chứng chỉ → NV lâu năm không được trả xứng đáng → turnover cao. Vi phạm tinh thần NĐ 145/2020 khuyến khích ghi nhận năng lực.
**Rejected vì**: Vua An Toàn có NV kỹ thuật pha chế nhiều kinh nghiệm — P2 là công cụ giữ chân quan trọng.

### ALT-3. Tính lương trực tiếp từ attendance (giờ công × đơn giá)

**Pros**: Đơn giản cho NV thời vụ.
**Cons**: Không phù hợp NV fulltime có lương cố định P1. Không có cơ chế KPI. Không tách được P1/P2/P3 cho báo cáo quản trị.
**Rejected vì**: Vua An Toàn có đa dạng loại NV — cần mô hình linh hoạt hơn. Overtime vẫn tính được từ attendance_deduction trong payroll_items.

### ALT-4. Lưu tỉ lệ BHXH hardcode trong code

**Pros**: Đơn giản, không cần bảng config.
**Cons**: Tỉ lệ BHXH thay đổi theo luật (2024→2025→2026). Mỗi lần thay đổi phải deploy lại. Không có lịch sử tỉ lệ → không tính lại payroll kỳ cũ chính xác.
**Rejected vì**: Đã có tiền lệ (tỉ lệ BHXH đã thay đổi 3 lần trong 5 năm qua).

### ALT-5. Export payroll ra Google Sheets thay vì MISA AMIS

**Pros**: Flexible hơn.
**Cons**: Kế toán Vua An Toàn đang dùng MISA AMIS — phải nhập lại từ Google Sheets vào MISA (double work). MISA có API/Excel import chuẩn.
**Rejected vì**: Memory rule `project_misa_amis_excel_export_critical` — MISA là source of truth kế toán, không bypass.

---

## Hệ quả

### Tích cực
- Minh bạch lương → NV hiểu và tin tưởng
- Compliance đầy đủ 8 văn bản pháp lý → giảm rủi ro thanh tra lao động
- Integrate với KPI/OKR → lương gắn với hiệu suất thực
- Export MISA → kế toán không nhập tay
- Phiếu lương self-service → giảm câu hỏi HR

### Rủi ro + Mitigation
1. **P3 tính không đúng nếu KPI module chưa có data** → Cho phép source_type = MANUAL, HR nhập tay P3
2. **TNCN lũy tiến phức tạp** → Cần đơn vị kế toán review formula lũy tiến 7 bậc VN trước khi go-live
3. **BHXH trần cap sai** → Hardcode validate cap = 20 × 2.340.000 = 46.800.000 trong service + unit test riêng
4. **Phê duyệt không đúng người** → PAYROLL_APPROVER role phân biệt với HR_MANAGER role

---

## Tham khảo

- BLLĐ 2019 (Luật số 45/2019/QH14)
- NĐ 145/2020/NĐ-CP ngày 14/12/2020
- NĐ 74/2024/NĐ-CP (Lương tối thiểu vùng hiệu lực 1/7/2024)
- TT 10/2020/TT-BLĐTBXH (HĐLĐ mẫu)
- Luật BHXH 58/2014/QH13 + sửa đổi 2024
- TT 96/2015/TT-BTC (chi phí lương trừ TNDN)
- NĐ 12/2022/NĐ-CP (xử phạt lao động)
- TT 99/2025/TT-BTC (chế độ kế toán mới — TK 334/622/627/641/642)
- TT 111/2013/TT-BTC (TNCN từ tiền lương tiền công — lũy tiến 7 bậc)
- Luật Kế toán 88/2015/QH13 (retention chứng từ)

---

*ADR-0009 — Worker Sonnet 4.6 — 2026-05-03*
