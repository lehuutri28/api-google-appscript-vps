# KIEN TRUC MENU — NHAN SU HR (Wecha) v1.0

**Ngay**: 2026-05-15 | **Tac gia**: C9 HR (worker Sonnet 4.6) | **Trang thai**: v1.0 — khoi tao

---

## 1. TONG QUAN

### Vi tri trong ERP

- Zone **NOI BO** → nhom cha so 8 "Nhan su HR" (xem `KIEN-TRUC-MENU-ERP-WECHA.md` v2.4)
- Perm root: `hr_employees.view`
- Source sidebar: group "Nhan su" (menuGroups[7])

### Luat sidebar (bat buoc)

- Sidebar chinh chi co **1 entry root**: "👥 Mo he Nhan su" → `/admin/hr`
- Luật: `feedback_no_duplicate_sidebar_entries.md` — CẤM thêm 34 entry HR vào sidebar chinh
- Sub-layout: **sidebar phu DOC** ben trong `/admin/hr/*` (sticky ben trai) gom **7 zone x 34 entry**
- Pattern an sidebar chinh: `pathname.startsWith('/admin/hr')` trong `(dashboard)/layout.tsx` (xem HANDOVER-C5-2026-05-15-NIGHT-1740-P0-AN-SIDEBAR.md)
- Nut dau sub-sidebar: "← Quay menu ERP" → `/admin` (Crystal Glass tea gold)

### Luu y compliance — SAI = PHAT 5-150 TRIEU/VI PHAM

| Van ban | Ap dung | Risk |
|---------|---------|------|
| BLLĐ 2019 (Luat 45/2019/QH14) | HDLD + thoi gio lam + nghi phep + cham dut HD | NV kien ra toa |
| ND 145/2020/ND-CP | Chi tiet BLLD — quan he lao dong | Vi pham hanh chinh |
| ND 38/2022/ND-CP | Muc luong toi thieu vung (cap nhat moi nam) | BHXH tu choi, phat |
| TT 10/2020/TT-BLDTBXH | Hop dong lao dong (mau, bat buoc) | HDLD vo hieu |
| Luat BHXH 58/2014 + BHYT + BHTN | Dong bao hiem bat buoc | Bi truy thu, phat |
| ND 12/2022/ND-CP | Xu phat vi pham hanh chinh lao dong | Phat 5-150 trieu/vi pham |

**Ti le bao hiem (KHONG hardcode — lay tu `hr_compliance_config`):**
- BHXH: 8% NV + 17.5% DN
- BHYT: 1.5% NV + 3% DN
- BHTN: 1% NV + 1% DN
- Tong NV dong: 10.5% | Tong DN dong: 21.5%
- TNCN: luy tien 7 bac 5%-35% + giam tru gia canh 11 tr/thang ca nhan, 4.4 tr/nguoi phu thuoc

**Luong toi thieu vung 2026 (can verify so moi nhat moi nam):**
- Vung 1 (HCM, HN...): 4.96 trieu/thang — Wecha HCM = Vung 1, PHAI >= muc nay

---

## 2. MOCKUP ASCII SUB-LAYOUT

```
┌──────────────────────────────────────┬────────────────────────────────────────────────────┐
│  HR SIDEBAR (sticky, 240px)          │  CONTENT AREA                                      │
│                                      │                                                    │
│  [← Quay menu ERP]                   │  (trang hien tai)                                  │
│  ─────────────────────               │                                                    │
│  [👥 Dashboard Nhan su]              │                                                    │
│                                      │                                                    │
│  ▒ HO SO NHAN VIEN                   │                                                    │
│    Danh sach NV                      │                                                    │
│    Ho so chi tiet                    │                                                    │
│    Hop dong LD                       │                                                    │
│    CV upload                         │                                                    │
│    Thong tin gia dinh                │                                                    │
│    Audit log NV                      │                                                    │
│                                      │                                                    │
│  ▒ CHAM CONG                         │                                                    │
│    Bang cham cong                    │                                                    │
│    Dang ky ca                        │                                                    │
│    Dang ky nghi                      │                                                    │
│    OT tang ca                        │                                                    │
│    Cong tac                          │                                                    │
│    Vang mat                          │                                                    │
│                                      │                                                    │
│  ▒ LUONG 3P                          │                                                    │
│    Position (vi tri)                 │                                                    │
│    Person (nang luc)                 │                                                    │
│    Performance (hieu suat)           │                                                    │
│    Luong thang                       │                                                    │
│    Bang luong                        │                                                    │
│    Phieu luong                       │                                                    │
│                                      │                                                    │
│  ▒ BHXH & THUE TNCN                  │                                                    │
│    Khai bao BHXH                     │                                                    │
│    Bang ke BHXH                      │                                                    │
│    Khau tru TNCN                     │                                                    │
│    Quyet toan cuoi nam               │                                                    │
│                                      │                                                    │
│  ▒ DAO TAO NOI BO                    │                                                    │
│    Lich dao tao NV                   │                                                    │
│    Bai hoc noi bo                    │                                                    │
│    Bang cap chung chi                │                                                    │
│    Ket qua dao tao                   │                                                    │
│                                      │                                                    │
│  ▒ DANH GIA HIEU SUAT                │                                                    │
│    Muc tieu KPI                      │                                                    │
│    Danh gia quy                      │                                                    │
│    De xuat tang luong                │                                                    │
│    Promotion                         │                                                    │
│                                      │                                                    │
│  ▒ TUYEN DUNG                        │                                                    │
│    Job posting                       │                                                    │
│    Ho so ung vien                    │                                                    │
│    Lich phong van                    │                                                    │
│    Onboarding                        │                                                    │
│                                      │                                                    │
└──────────────────────────────────────┴────────────────────────────────────────────────────┘
```

---

## 3. CHI TIET 7 ZONE (BANG)

### Zone 1 — HO SO NHAN VIEN (6 entry)

| # | Ten | Path | Perm | Status | Compliance Note |
|---|-----|------|------|--------|-----------------|
| 1.1 | Danh sach NV | /admin/hr/employees | hr.employees.list.view | 🟢 | TT 10/2020 luu HDLD; ND 145/2020 ho so NV |
| 1.2 | Ho so chi tiet | /admin/hr/employees/[id] | hr.employees.detail.view | 🟢 | CCCD/MST ma hoa; chi HR Manager xem full |
| 1.3 | Hop dong LD | /admin/hr/contracts | hr.contracts.view | 🔴 | TT 10/2020 — HD co thoi han ≤36 thang, gia han 1 lan; KHONG xoa, chi archive 5 nam |
| 1.4 | CV upload | /admin/hr/employees/[id]/cv | hr.employees.cv.view | 🟡 | Folder [id] co nhung sub-path cv chua verify |
| 1.5 | Thong tin gia dinh | /admin/hr/employees/[id]/family | hr.employees.family.view | 🔴 | TNCN giam tru gia canh 4.4 tr/nguoi phu thuoc; luu ma so nguoi phu thuoc |
| 1.6 | Audit log NV | /admin/hr/employees/[id]/audit | hr.employees.audit.view | 🔴 | Immutable audit log — moi thay doi ho so phai ghi timestamp + user + truoc/sau |

**Luu y zone 1:**
- OT max 200h/nam (300h nganh dac thu) — BLLĐ 2019 Dieu 107
- Nghi phep 12 ngay/nam sau 12 thang thu viec — BLLĐ 2019 Dieu 113
- HDLD co thoi han: chi duoc ky 2 lan toi da, lan 3 PHAI chuyen khong thoi han

---

### Zone 2 — CHAM CONG (6 entry)

| # | Ten | Path | Perm | Status | Compliance Note |
|---|-----|------|------|--------|-----------------|
| 2.1 | Bang cham cong | /admin/hr/attendance | hr.attendance.view | 🟢 | BLLĐ 2019 — 48h/tuan binh thuong; ghi log ngay/gio vao ra |
| 2.2 | Dang ky ca | /admin/hr/shifts | hr.shifts.view | 🟢 | ND 145/2020 — bao truoc lich ca 1 tuan toi thieu |
| 2.3 | Phan ca | /admin/hr/shift-schedule | hr.shift-schedule.view | 🟢 | KHONG duoc ep ca dem >6 ngay lien tuc |
| 2.4 | OT tang ca | /admin/hr/overtime | hr.overtime.view | 🔴 | ND 145/2020 Dieu 68 — OT max 50h/thang, 200h/nam; phai co van ban dong y NV; OT pay x1.5 ngay thuong, x2.0 nghi/le |
| 2.5 | Cong tac | /admin/hr/business-trip | hr.business-trip.view | 🔴 | Phu cap cong tac theo quy che noi bo; luu bien ban/phieu xac nhan |
| 2.6 | Vang mat | /admin/hr/attendance-report | hr.attendance-report.view | 🟢 | Phan biet: nghi phep nam / nghi khong luong / nghi om / nghi le; anh huong khac nhau den luong |

**Luu y zone 2:**
- Thoi gian lam them tich luy: he thong phai tinh tu dau nam, canh bao khi tiep can 200h
- Gio lam toi da: 8h/ngay hoac 48h/tuan; vuot phai vao OT co hop dong phu
- Nghi om co BHXH tra: NV duoc huong 75% tien luong dong BHXH (KHONG phai luong thuc nhan)

---

### Zone 3 — LUONG 3P (6 entry)

Compliance: Luong toi thieu vung HCM (V1) >= muc Chinh phu cong bo. CAM hardcode rate — phai doc tu `hr_compliance_config` duoc cap nhat moi nam.

| # | Ten | Path | Perm | Status | Compliance Note |
|---|-----|------|------|--------|-----------------|
| 3.1 | Position (vi tri) | /admin/hr/salary/position | hr.salary.position.view | ♻️ | P1 = luong co dinh theo bac vi tri (A1-A5, B1-B5); can REWORK schema hr-salary |
| 3.2 | Person (nang luc) | /admin/hr/salary/competency | hr.salary.competency.view | ♻️ | P2 = luong nang luc; link voi hr-competency; can REWORK |
| 3.3 | Performance (hieu suat) | /admin/hr/payroll | hr.payroll.view | ♻️ | P3 = base_p3 x % KPI hoan thanh; link voi hr-kpi/hr-okr; can REWORK |
| 3.4 | Luong thang | /admin/hr/salary | hr.salary.view | 🟢 | Bao gom P1+P2+P3+phu cap+thuong; KHONG hardcode % |
| 3.5 | Bang luong | /admin/hr/salary/history | hr.salary.history.view | 🟢 | Bang luong da ky KHONG sua — phai tao bang dieu chinh moi; luu >5 nam |
| 3.6 | Phieu luong | /admin/hr/payslips | hr.payslips.view | 🔴 | TT 10/2020 — phai co phieu luong ro rang; chi xem qua SSO portal noi bo (KHONG email/Zalo public) |

**Luu y zone 3:**
- Cong thuc luong: `GROSS = P1 + P2 + P3 + Phu_cap`; `NET = GROSS - BHXH_8% - BHYT_1.5% - BHTN_1% - TNCN`
- Phu cap khong tinh BHXH: phu cap an trua, xang xe, dien thoai (≤ muc quy dinh)
- Thuong tháng 13: khong bat buoc nhung phai co quy dinh ro; tinh vao thu nhap chiu TNCN
- Schema can REWORK (memory rule): hr-salary va hr-payroll phai tach P1/P2/P3 rieng

---

### Zone 4 — BHXH & THUE TNCN (4 entry)

| # | Ten | Path | Perm | Status | Compliance Note |
|---|-----|------|------|--------|-----------------|
| 4.1 | Khai bao BHXH | /admin/hr/bhxh/declarations | hr.bhxh.declare.view | 🔴 | Khai bao tang/giam lao dong trong 30 ngay; dung mau Phu luc 01-TS |
| 4.2 | Bang ke BHXH | /admin/hr/bhxh/reports | hr.bhxh.report.view | 🔴 | Bao cao thu chi BHXH thang; doi chieu so voi co quan BHXH |
| 4.3 | Khau tru TNCN | /admin/hr/tax/withholding | hr.tax.withholding.view | 🔴 | TNCN luy tien 7 bac (5%/10%/15%/20%/25%/30%/35%); giam tru gia canh truoc khi tinh |
| 4.4 | Quyet toan cuoi nam | /admin/hr/tax/settlement | hr.tax.settlement.view | 🔴 | NV quyet toan bang mau 02/QTT-TNCN truoc 31/3 nam sau; DN quyet toan mau 05/QTT-TNCN; sai = phat tu choi tru phi |

**Ti le BHXH/BHYT/BHTN (ghi vao `hr_compliance_config`, cap nhat moi nam):**
```
BHXH:  NV 8%  + DN 17.5% = 25.5% tong
BHYT:  NV 1.5% + DN 3%   = 4.5%  tong
BHTN:  NV 1%   + DN 1%   = 2%    tong
Tong:  NV 10.5% + DN 21.5% = 32% tren luong dong BHXH
```

**TNCN 7 bac luy tien (ghi vao `hr_compliance_config`):**
```
≤ 5 trieu:        5%
5-10 trieu:      10%
10-18 trieu:     15%
18-32 trieu:     20%
32-52 trieu:     25%
52-80 trieu:     30%
> 80 trieu:      35%
Thu nhap = Thu nhap chiu thue - Giam tru ca nhan (11 tr/thang) - Giam tru nguoi phu thuoc (4.4 tr/nguoi/thang)
```

---

### Zone 5 — DAO TAO NOI BO (4 entry)

Luu y: Day khac voi LMS Passion Link. LMS `/admin/lms/*` = dao tao khach hang (hoc vien tra phi). Zone nay = dao tao NV noi bo Wecha. Link sang LMS qua perm `lms.internal.view` neu can.

| # | Ten | Path | Perm | Status | Compliance Note |
|---|-----|------|------|--------|-----------------|
| 5.1 | Lich dao tao NV | /admin/hr/training/schedule | hr.training.schedule.view | 🔴 | NV tham gia dao tao trong gio: tinh gio lam; ngoai gio: tinh OT neu bat buoc |
| 5.2 | Bai hoc noi bo | /admin/hr/training/lessons | hr.training.lessons.view | 🔴 | Video/tai lieu noi bo — KHONG dung chung voi LMS khach hang |
| 5.3 | Bang cap chung chi | /admin/hr/training/certifications | hr.training.certifications.view | 🔴 | Chung chi NV dat duoc; link voi P2 (Person nang luc); cap nhat tr so P2 khi co chung chi moi |
| 5.4 | Ket qua dao tao | /admin/hr/training/results | hr.training.results.view | 🔴 | Diem/ket qua thi noi bo; dung lam co so xet tang P2 hoac P3 bonus |

---

### Zone 6 — DANH GIA HIEU SUAT (4 entry)

| # | Ten | Path | Perm | Status | Compliance Note |
|---|-----|------|------|--------|-----------------|
| 6.1 | Muc tieu KPI | /admin/hr/kpi | hr.kpi.view | 🟢 | Thiet lap KPI ky/quy; link voi hr-kpi module; dung tinh P3 |
| 6.2 | Danh gia quy | /admin/hr/competency | hr.competency.view | 🟢 | Danh gia 360 do; link voi hr-competency; co reviews va results |
| 6.3 | De xuat tang luong | /admin/hr/salary/reviews | hr.salary.reviews.view | 🟢 | PHAI co audit log immutable khi duyet; KHONG sua ban luong da ky; tao ban dieu chinh moi |
| 6.4 | Promotion | /admin/hr/competency/reviews | hr.competency.promotion.view | 🟡 | Sub-path cua competency/reviews; can tach rieng trang Promotion neu scope lon |

**Luu y zone 6:**
- Moi thao tac tang luong/promotion PHAI co audit log ghi: nguoi de xuat / nguoi duyet / luong truoc / luong sau / ngay hieu luc
- CHI HR Manager moi co perm `hr.salary.view.others` (xem luong nguoi khac)
- NV chi duoc xem luong ban than qua SSO portal noi bo

---

### Zone 7 — TUYEN DUNG (4 entry)

| # | Ten | Path | Perm | Status | Compliance Note |
|---|-----|------|------|--------|-----------------|
| 7.1 | Job posting | /admin/hr/recruitment/jobs | hr.recruitment.jobs.view | 🔴 | BLLĐ 2019 Dieu 18 — quang cao viec lam phai ghi ro dieu kien lam viec; KHONG phan biet doi xu |
| 7.2 | Ho so ung vien | /admin/hr/recruitment/candidates | hr.recruitment.candidates.view | 🔴 | KHONG luu qua 6 thang ho so nguoi khong duoc nhan; xu ly theo Luat BVTT ca nhan 2023 |
| 7.3 | Lich phong van | /admin/hr/recruitment/interviews | hr.recruitment.interviews.view | 🔴 | Bao thi tuyen dung 15 ngay truoc (neu thu phi) — ND 145/2020 Dieu 18 |
| 7.4 | Onboarding | /admin/hr/recruitment/onboarding | hr.recruitment.onboarding.view | 🔴 | Ky HDLD trong 30 ngay dau lam viec; thu viec max 60 ngay (ky su/CD/CG) hoac 30 ngay (LĐ khac); HDLD thu viec phai doc lap |

---

## 4. GAP 4 CAP

### Ghi chu quan trong

**GAP danh gia theo:**
- API modules: grep `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/modules/hr*`
- Web pages: grep `/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/hr/*`
- Cac path chua ton tai trong web/api duoc danh gia 🔴

---

### Tong ket theo zone

| Zone | 🟢 Co roi | 🟡 Partial | 🔴 Chua co | ♻️ Refactor |
|------|-----------|-----------|-----------|-------------|
| 1. Ho so NV | 2 (employees, [id]) | 1 (cv) | 3 (contracts, family, audit) | 0 |
| 2. Cham cong | 4 (attendance, shifts, shift-schedule, attendance-report) | 0 | 2 (overtime, business-trip) | 0 |
| 3. Luong 3P | 2 (salary, salary/history) | 0 | 1 (payslips) | 3 (position, competency, payroll) |
| 4. BHXH & TNCN | 0 | 0 | 4 (declarations, reports, withholding, settlement) | 0 |
| 5. Dao tao noi bo | 0 | 0 | 4 (schedule, lessons, certifications, results) | 0 |
| 6. Danh gia HS | 3 (kpi, competency, salary/reviews) | 1 (promotion) | 0 | 0 |
| 7. Tuyen dung | 0 | 0 | 4 (jobs, candidates, interviews, onboarding) | 0 |
| **Tong** | **11** | **2** | **18** | **3** |

---

### Chi tiet gap theo muc do khan

#### 🟢 Co roi (11 entry — folder + page.tsx + module.ts xac nhan)

| Entry | API module | Web page |
|-------|-----------|----------|
| Danh sach NV | hr-employees | /admin/hr/employees |
| Ho so chi tiet | hr-employees | /admin/hr/employees/[id] |
| Bang cham cong | hr-attendance | /admin/hr/attendance |
| Dang ky ca | — | /admin/hr/shifts |
| Phan ca | — | /admin/hr/shift-schedule |
| Bao cao cham cong | hr-attendance | /admin/hr/attendance-report |
| Bang luong | hr-salary | /admin/hr/salary/history |
| Luong thang | hr-salary | /admin/hr/salary |
| Muc tieu KPI | hr-kpi | /admin/hr/kpi (va cac sub: periods/tasks/assignments/results/jobs/settings) |
| Danh gia nang luc | hr-competency | /admin/hr/competency (va sub: results/reviews) |
| De xuat tang luong | — | /admin/hr/salary/reviews |

#### 🟡 Partial (2 entry)

| Entry | Van de |
|-------|--------|
| CV upload | Folder /admin/hr/employees/[id] co nhung sub-path /cv chua verify page.tsx ton tai |
| Promotion | Dung chung /admin/hr/competency/reviews — can tach rieng khi scope mo rong |

#### 🔴 Chua co — uu tien BUILD MOI (18 entry)

**Uu tien cao (compliance bat buoc):**
- `/admin/hr/contracts` — Hop dong LD (TT 10/2020 bat buoc)
- `/admin/hr/overtime` — OT tang ca (ND 145/2020 max 200h/nam)
- `/admin/hr/bhxh/declarations` — Khai bao BHXH (30 ngay phai khai)
- `/admin/hr/bhxh/reports` — Bang ke BHXH (doi chieu hang thang)
- `/admin/hr/tax/withholding` — Khau tru TNCN (bat buoc tinh hang thang)
- `/admin/hr/tax/settlement` — Quyet toan cuoi nam (hanh 31/3)
- `/admin/hr/payslips` — Phieu luong (TT 10/2020 bat buoc co phieu luong)

**Uu tien trung (chuc nang HR can thiet):**
- `/admin/hr/employees/[id]/family` — Thong tin gia dinh (giam tru gia canh TNCN)
- `/admin/hr/employees/[id]/audit` — Audit log NV
- `/admin/hr/business-trip` — Cong tac
- `/admin/hr/recruitment/jobs` — Job posting
- `/admin/hr/recruitment/candidates` — Ho so ung vien
- `/admin/hr/recruitment/interviews` — Lich phong van
- `/admin/hr/recruitment/onboarding` — Onboarding

**Uu tien thap (nice-to-have Phase 4):**
- `/admin/hr/training/schedule` — Lich dao tao NV
- `/admin/hr/training/lessons` — Bai hoc noi bo
- `/admin/hr/training/certifications` — Bang cap chung chi
- `/admin/hr/training/results` — Ket qua dao tao

#### ♻️ Refactor (3 entry — hr-salary + hr-payroll can REWORK theo memory)

| Entry | Van de | De xuat |
|-------|--------|---------|
| Position (vi tri) | hr-salary flat, chua tach P1 | Them field: position_grade, position_amount |
| Person (nang luc) | hr-salary flat, chua tach P2 | Them field: competency_level, competency_amount |
| Performance (hieu suat) | hr-payroll chua link kpi_score → P3 | Them field: kpi_period_id, kpi_score, performance_amount |

**Schema can them vao hr_salary (KHONG dung drizzle-kit push — phai migration SQL):**
```
position_grade       TEXT      -- bac luong vi tri (A1-A5, B1-B5...)
position_amount      DECIMAL   -- P1
competency_level     TEXT      -- bac nang luc
competency_amount    DECIMAL   -- P2
kpi_period_id        UUID FK   -- ky KPI
kpi_score            DECIMAL   -- % KPI hoan thanh
performance_amount   DECIMAL   -- P3
allowance_meal       DECIMAL   -- phu cap an trua
allowance_transport  DECIMAL   -- phu cap xang xe
allowance_phone      DECIMAL   -- phu cap dien thoai
bonus_13th           DECIMAL   -- thuong thang 13
deduction_bhxh       DECIMAL   -- khau tru BHXH NV 8%
deduction_bhyt       DECIMAL   -- khau tru BHYT NV 1.5%
deduction_bhtn       DECIMAL   -- khau tru BHTN NV 1%
deduction_tncn       DECIMAL   -- khau tru thue TNCN
gross_total          DECIMAL   -- tong truoc thue
net_total            DECIMAL   -- tong thuc lanh
```

---

## 5. ROADMAP PHASE 1-4

### Phase 1 (Tuan 1-2) — Sub-layout sidebar + 4 trang core

**Muc tieu:** NV co the su dung HR hang ngay.

Build moi:
- `apps/web/src/app/(dashboard)/admin/hr/layout.tsx` — layout HR
- `apps/web/src/components/hr/HrSidebar.tsx` — sidebar 7 zone × 34 entry
- Mo rong `isInSubLayout()` trong `(dashboard)/layout.tsx` them `/admin/hr` (pattern C5 da co)
- Nut "← Quay menu ERP" o dau HrSidebar

4 trang core bat buoc:
1. `/admin/hr/employees` — Danh sach NV (🟢 co roi, giu y)
2. `/admin/hr/attendance` — Bang cham cong (🟢 co roi)
3. `/admin/hr/salary` — Luong thang (🟢 co roi)
4. `/admin/hr/contracts` — Hop dong LD (🔴 BUILD MOI — compliance bat buoc)

Test: mo 🟢 trang hien co → sidebar phu hien + highlight dung + nut quay menu hoat dong.

---

### Phase 2 (Tuan 3-4) — Luong 3P engine + TNCN

**Muc tieu:** Tinh luong dung — compliance.

- REWORK hr-salary: them P1/P2/P3 field (migration SQL)
- REWORK hr-payroll: formula P1+P2+P3+phu cap; tinh BHXH/BHYT/BHTN tu config
- BUILD: `/admin/hr/payslips` — Phieu luong (SSO portal, KHONG email)
- BUILD: `/admin/hr/tax/withholding` — Khau tru TNCN luy tien 7 bac
- BUILD: `/admin/hr/employees/[id]/family` — Thong tin gia dinh (giam tru gia canh)
- BUILD: `/admin/hr/employees/[id]/audit` — Audit log immutable

Compliance check: luong nhan vien >= luong toi thieu vung V1 HCM (4.96 trieu/thang).

---

### Phase 3 (Tuan 5-6) — BHXH module + Cham cong OT

**Muc tieu:** Compliance bao hiem + chon cong day du.

- BUILD: `/admin/hr/bhxh/declarations` — Khai bao tang/giam NV (30 ngay deadline)
- BUILD: `/admin/hr/bhxh/reports` — Bang ke BHXH thang
- BUILD: `/admin/hr/tax/settlement` — Quyet toan TNCN cuoi nam (truoc 31/3)
- BUILD: `/admin/hr/overtime` — OT tang ca voi limit 200h/nam + canh bao
- BUILD: `/admin/hr/business-trip` — Cong tac
- Tich hop e-BHXH (neu co API tu co quan BHXH)

---

### Phase 4 (Tuan 7-8) — Tuyen dung + Dao tao noi bo

**Muc tieu:** Vong doi NV day du tu ung tuyen → nghi viec.

- BUILD: `/admin/hr/recruitment/jobs` — Job posting
- BUILD: `/admin/hr/recruitment/candidates` — Ho so ung vien
- BUILD: `/admin/hr/recruitment/interviews` — Lich phong van
- BUILD: `/admin/hr/recruitment/onboarding` — Onboarding
- BUILD: `/admin/hr/training/*` — 4 trang dao tao noi bo
- Link chung chi dao tao → P2 (nang luc) tu dong cap nhat

---

## 6. PERMISSIONS (~34 perm code)

Pattern: `hr.<zone>.<page>.view` / `.create` / `.edit` / `.delete` / `.approve`

### Zone 1 — Ho so NV
```
hr.employees.list.view
hr.employees.detail.view
hr.contracts.view          / hr.contracts.create / hr.contracts.archive
hr.employees.cv.view       / hr.employees.cv.upload
hr.employees.family.view   / hr.employees.family.edit
hr.employees.audit.view
```

### Zone 2 — Cham cong
```
hr.attendance.view         / hr.attendance.edit
hr.shifts.view             / hr.shifts.create / hr.shifts.edit
hr.shift-schedule.view     / hr.shift-schedule.edit
hr.overtime.view           / hr.overtime.request / hr.overtime.approve
hr.business-trip.view      / hr.business-trip.request / hr.business-trip.approve
hr.attendance-report.view  / hr.attendance-report.export
```

### Zone 3 — Luong 3P
```
hr.salary.position.view    / hr.salary.position.edit
hr.salary.competency.view  / hr.salary.competency.edit
hr.payroll.view            / hr.payroll.run
hr.salary.view             / hr.salary.view.others  -- chi HR Manager
hr.salary.history.view
hr.payslips.view           -- NV chi xem ban than; HR Manager xem tat ca
```

### Zone 4 — BHXH & TNCN
```
hr.bhxh.declare.view       / hr.bhxh.declare.submit
hr.bhxh.report.view        / hr.bhxh.report.export
hr.tax.withholding.view    / hr.tax.withholding.edit
hr.tax.settlement.view     / hr.tax.settlement.submit
```

### Zone 5 — Dao tao noi bo
```
hr.training.schedule.view  / hr.training.schedule.create
hr.training.lessons.view   / hr.training.lessons.create
hr.training.certifications.view
hr.training.results.view   / hr.training.results.enter
```

### Zone 6 — Danh gia hieu suat
```
hr.kpi.view                / hr.kpi.create / hr.kpi.approve
hr.competency.view         / hr.competency.review / hr.competency.approve
hr.salary.reviews.view     / hr.salary.reviews.propose / hr.salary.reviews.approve
hr.competency.promotion.view / hr.competency.promotion.approve
```

### Zone 7 — Tuyen dung
```
hr.recruitment.jobs.view   / hr.recruitment.jobs.create / hr.recruitment.jobs.publish
hr.recruitment.candidates.view / hr.recruitment.candidates.edit
hr.recruitment.interviews.view / hr.recruitment.interviews.schedule
hr.recruitment.onboarding.view / hr.recruitment.onboarding.complete
```

**Tong: 34 perm code chinh** (moi perm co the mo rong `.view / .create / .edit / .delete / .approve` theo nghiep vu)

---

## 7. CAM DAC THU HR

1. **KHONG hardcode luong / BHXH rate / muc TNCN** — toa bo config phai trong bang `hr_compliance_config` duoc cap nhat moi nam boi HR Manager + CEO
2. **KHONG paste CCCD / MST / so luong cu the trong MD / chat / log** — dung placeholder `<CCCD_NV>` trong test case
3. **KHONG approve tang luong / promotion ma khong co audit log immutable** — ghi: nguoi de xuat / nguoi duyet / truoc / sau / ngay hieu luc
4. **KHONG xoa HDLD** — chi archive (git mv vao `_archive/`, luu >5 nam theo Luat Ke toan)
5. **KHONG sua bang luong da ky** — phai tao ban luong dieu chinh moi voi timestamp + nguoi duyet moi
6. **KHONG cho NV xem luong nguoi khac** — RBAC `hr.salary.view.others` chi cap cho HR Manager, Truong phong BO PHAN, CEO
7. **KHONG dung `drizzle-kit push` cho schema HR** — moi thay doi phai qua migration SQL so tang dan
8. **KHONG hardcode 5 chi nhanh** — doc tu branch context (CT/DN/HN/HCM/NMVAT); chi nhanh chon o header context
9. **KHONG gui phieu luong qua email/Zalo public** — chi SSO portal noi bo co xac thuc
10. **KHONG export bang luong ra Excel public** — chi XLSX co password + watermark MST NV ma hoa
11. **KHONG ky HDLD qua 2 lan co thoi han** — lan 3 PHAI la HDLD khong xac dinh thoi han (BLLĐ 2019 Dieu 20)
12. **KHONG de NV tang ca vuot 200h/nam** — he thong PHAI canh bao khi dat 80% gioi han (160h)

---

## 8. LICH SU

| Ngay | Tac gia | Thay doi |
|------|---------|----------|
| 2026-05-15 | C9 HR (worker Sonnet 4.6) | v1.0 — khoi tao 7 zone × 34 entry + compliance BLLĐ 2019 + ND 145/2020 + TT 10/2020 + BHXH/TNCN. GAP analysis thuc te: grep web/api code. 11 🟢 / 2 🟡 / 18 🔴 / 3 ♻️ |

---

## LIEN QUAN

- [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) v2.4 — master ERP sidebar, nhom 8 Nhan su
- [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0 — mau clone pattern sub-layout
- [`LUAT-CODE-VA-DEPLOY.md`](./LUAT-CODE-VA-DEPLOY.md) — luat code & deploy
- Memory: `project_payroll_3p_compliance_vietnam.md` — 3P framework + compliance
- Memory: `feedback_no_duplicate_sidebar_entries.md` — luat sidebar
- Handover: `c5-people/HANDOVER-C5-2026-05-15-NIGHT-1740-P0-AN-SIDEBAR.md` — pattern an sidebar

— C9 HR, worker Sonnet 4.6, 2026-05-15
