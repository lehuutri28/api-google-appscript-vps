# KIEN TRUC MENU — NHAN SU HR (Wecha) v1.1

**Ngay**: 2026-05-15 | **Tac gia**: C9 HR (worker Sonnet 4.6) | **Trang thai**: v1.1 — bump sau audit production thuc te
**Audit**: [`AUDIT-PRODUCTION-HR-20260515.md`](../ceos/c9-hr/AUDIT-PRODUCTION-HR-20260515.md) — 6 URL all 🟢, lech ~45%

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

## 4. GAP 4 CAP — REWRITE v1.1 (audit production thuc te 15/5/2026)

### Phuong phap audit

- Browser MCP "màn trái" (Letri admin login san) → navigate 6 URL → get_page_text + read_page
- File audit chi tiet: [`AUDIT-PRODUCTION-HR-20260515.md`](../ceos/c9-hr/AUDIT-PRODUCTION-HR-20260515.md)
- Phat hien lon: production CO 28 entry HR THAT trong sidebar chinh (KHONG sub-layout) — nhieu hon wiki nhung VI PHAM rule `feedback_no_duplicate_sidebar_entries.md`

---

### 4.1 Sidebar HR THUC TE production (28 entry — read tu /admin/hr)

**CANH BAO**: 28 entry HR dang nam trong sidebar CHINH ERP (group "Nhân sự HR" expand/collapse — button ref_166 → ref_206). Khi build sub-layout sidebar phu DOC, PHAI an 28 entry nay khoi sidebar chinh (giong pattern C5 LMS Phase 1).

| # | Entry production | URL prod | Wiki entry | Status |
|---|------------------|----------|------------|--------|
| 1 | Tổng quan HR | /admin/hr | (ngam) | 🟢 |
| 2 | Nhân viên | /admin/hr/employees | 1.1 Danh sach NV | 🟢 |
| 3 | Phòng ban | /admin/hr/departments | (KHONG co) | ♻️ them wiki |
| 4 | Ca làm việc | /admin/hr/shifts | 2.2 Dang ky ca | 🟢 |
| 5 | Phân ca | /admin/hr/shift-schedule | 2.3 Phan ca | 🟢 |
| 6 | Chấm công | /admin/hr/attendance | 2.1 Bang cham cong | 🟢 |
| 7 | Báo cáo CC | /admin/hr/attendance-report | 2.6 | 🟢 |
| 8 | Dashboard KPI | /admin/hr/kpi | 6.1 Muc tieu KPI | 🟢 |
| 9 | Công việc KPI | /admin/hr/kpi/jobs | (KHONG) | ♻️ |
| 10 | Phân việc | /admin/hr/kpi/assignments | (KHONG) | ♻️ |
| 11 | Kỳ đánh giá | /admin/hr/kpi/periods | (KHONG) | ♻️ |
| 12 | Tasks KPI | /admin/hr/kpi/tasks | (KHONG) | ♻️ |
| 13 | Kết quả | /admin/hr/kpi/results | (KHONG) | ♻️ |
| 14 | Cài đặt KPI | /admin/hr/kpi/settings | (KHONG) | ♻️ |
| 15 | Bảng lương | /admin/hr/salary | 3.4 Luong thang | 🟢 (rename) |
| 16 | Xét tăng lương | /admin/hr/salary/reviews | 6.3 De xuat tang luong | 🟢 |
| 17 | Khen thưởng | /admin/hr/rewards | (KHONG) | ♻️ |
| 18 | Đề cử thưởng | /admin/hr/rewards/nominate | (KHONG) | ♻️ |
| 19 | Lương 3P | /admin/hr/payroll | 3.3 Performance | 🟢 (rename) |
| 20 | Bảng KPI 3P | /admin/hr/kpi-board | (KHONG) | ♻️ |
| 21 | Năng lực 360 | /admin/hr/competency | 6.2 Danh gia quy | 🟢 |
| 22 | OKR Mục tiêu | /admin/hr/okr | (KHONG) | ♻️ |
| 23 | Thông báo HR | /admin/hr/notifications | (KHONG) | ♻️ |
| 24 | Giao việc | /admin/hr/tasks | (KHONG) | ♻️ |
| 25 | Việc của tôi | /admin/hr/tasks/my | (KHONG) | ♻️ |
| 26 | Danh mục CV | /admin/hr/work-catalog | (KHONG) | ♻️ |
| 27 | Việc hàng ngày | /admin/hr/daily-board | (KHONG) | ♻️ |
| 28 | Não công ty | /admin/knowledge | (link cross) | ♻️ chu thich |

---

### 4.2 Wiki entry CHUA co trong production — 15 entry 🔴

**Uu tien cao (compliance BLLĐ 2019 + ND 145/2020 + TT 10/2020 BAT BUOC):**

| Entry | Path de xuat | Compliance |
|-------|--------------|------------|
| Hop dong LD | /admin/hr/contracts | TT 10/2020 — ky toi da 2 lan co thoi han |
| Phieu luong | /admin/hr/payslips | TT 10/2020 — phieu luong qua SSO portal |
| OT tang ca | /admin/hr/overtime | ND 145/2020 — max 200h/nam, canh bao 80% |
| Khai bao BHXH | /admin/hr/bhxh/declarations | 30 ngay phai khai tang/giam |
| Bang ke BHXH | /admin/hr/bhxh/reports | doi chieu hang thang |
| Khau tru TNCN | /admin/hr/tax/withholding | luy tien 7 bac |
| Quyet toan cuoi nam | /admin/hr/tax/settlement | truoc 31/3 |
| Position (P1) | /admin/hr/salary/position | 3P split co dinh vi tri |
| Person (P2) | /admin/hr/salary/competency | 3P split nang luc |

**Uu tien trung — chuc nang HR can thiet:**

| Entry | Path |
|-------|------|
| Thong tin gia dinh | /admin/hr/employees/[id]/family |
| Audit log NV | /admin/hr/employees/[id]/audit |
| CV upload | /admin/hr/employees/[id]/cv |
| Cong tac | /admin/hr/business-trip |

**Uu tien thap — Phase 4 (nice-to-have):**

| Entry | Path |
|-------|------|
| Tuyen dung 4 trang | /admin/hr/recruitment/jobs, candidates, interviews, onboarding |
| Dao tao noi bo 4 trang | /admin/hr/training/schedule, lessons, certifications, results |

---

### 4.3 ♻️ REFACTOR — schema 3P (van giu nguyen tu v1.0)

Schema can them vao `hr_salary` (KHONG dung drizzle-kit push — PHAI migration SQL so tang dan):

```
position_grade       TEXT      -- P1: bac luong vi tri (A1-A5, B1-B5)
position_amount      DECIMAL   -- P1
competency_level     TEXT      -- P2: bac nang luc
competency_amount    DECIMAL   -- P2
kpi_period_id        UUID FK   -- link kpi/periods
kpi_score            DECIMAL   -- % KPI hoan thanh
performance_amount   DECIMAL   -- P3
allowance_meal       DECIMAL
allowance_transport  DECIMAL
allowance_phone      DECIMAL
bonus_13th           DECIMAL
deduction_bhxh       DECIMAL   -- 8% NV
deduction_bhyt       DECIMAL   -- 1.5% NV
deduction_bhtn       DECIMAL   -- 1% NV
deduction_tncn       DECIMAL
gross_total          DECIMAL
net_total            DECIMAL
```

**Trang thai schema production hien tai (audit /admin/hr/salary):**
- Co: TÊN BẬC / CẤP / LƯƠNG MIN / LƯƠNG MAX (khai niem "Bậc lương" — co the map vao position_grade)
- Co: MÃ NV / NHÂN VIÊN / BẬC / LƯƠNG CB / PHỤ CẤP / TỔNG (flat, chua tach P1/P2/P3)
- Tai /admin/hr/payroll: cau hinh "Ngay cong 26 / Thuong co ban 1tr / BHXH NLD 10.5% / BHXH NSDLD 21.5%" (khop luat) + table "Ky luong" voi GROSS/NET
- **Verify can lam**: rate BHXH co read tu `hr_compliance_config` table khong? Hay hardcode trong code?

---

### 4.4 Tong ket lech vs wiki v1.0

| Category | Count | % |
|----------|-------|---|
| 🟢 Match wiki | 11 entry | ~32% |
| ♻️ Production co them — wiki bo sung | 15 entry | ~45% |
| 🔴 Wiki co — production chua | 15 entry (7 compliance bat buoc) | ~45% |

**Lech tong ~45%** — bump v1.0 → v1.1 (giu khung, rewrite section 4 + 5)

---

## 5. ROADMAP PHASE 1-4 — REWRITE v1.1 (bam trang thai production thuc te)

### Phase 1 (Tuan 1-2) — TACH sidebar phu + dep data test + verify config

**Trang thai prod**: 28 entry HR dang nam trong sidebar CHINH ERP, KHONG co sub-layout.

**Muc tieu:** Tach 28 entry vao sub-layout DOC + dep data rac + verify compliance config.

Build moi (P0):
- `apps/web/src/app/(dashboard)/admin/hr/layout.tsx` — layout HR voi `<HrSidebar />`
- `apps/web/src/components/hr/HrSidebar.tsx` — sidebar phu DOC sticky 240px (8 zone × 28 entry production thuc te)
- Mo rong `isInSubLayout()` trong `(dashboard)/layout.tsx` them prefix `/admin/hr` → AN nhom "Nhân sự HR" khoi sidebar chinh (pattern C5 LMS)
- Nut "← Quay menu ERP" o dau HrSidebar (Crystal Glass tea gold)

Verify (P0):
- Compliance config BHXH 10.5%/21.5% o /admin/hr/payroll: doc tu `hr_compliance_config` table HAY hardcode? Neu hardcode → TASK migration tao table + seed
- Bang luong "Xuất Excel" o /admin/hr/employees: co watermark + password? Neu khong → P1 fix

Don data test (P0):
- /admin/hr/departments co row "QA-I-PB-Test" rac → spawn task xoa khoi prod

Test acceptance:
- Mo /admin/hr → sidebar chinh AN nhom "Nhân sự HR", sidebar phu HIEN ben trai 240px voi 28 entry
- Click bat ky link nao trong sub-sidebar → URL update + highlight dung
- Click "← Quay menu ERP" → /admin (sidebar chinh hien lai)

---

### Phase 2 (Tuan 3-4) — Compliance BAT BUOC: HDLD + Phieu luong + 3P split

**Trang thai prod**: hr_salary flat (TEN BAC/CAP/MIN/MAX/CB/PC/TONG), khong co P1/P2/P3 field. /admin/hr/payroll skeleton co cau hinh + ky luong nhung chua co engine.

**Muc tieu:** Tuan thu TT 10/2020 + ND 145/2020 + 3P framework.

Build P0 (compliance — sai = phat 5-150tr):
- `/admin/hr/contracts` — Hop dong LD: ky toi da 2 lan co thoi han, lan 3 PHAI khong xac dinh thoi han, archive >5 nam, KHONG xoa
- `/admin/hr/payslips` — Phieu luong qua SSO portal noi bo (KHONG email/Zalo public)
- `/admin/hr/employees/[id]/family` — Thong tin gia dinh (giam tru gia canh TNCN 4.4tr/nguoi)
- `/admin/hr/employees/[id]/audit` — Audit log immutable

REWORK schema (P0 — KHONG drizzle-kit push, PHAI migration SQL):
- Them 16 field 3P vao `hr_salary` (xem section 4.3)
- Engine `/admin/hr/payroll`: formula P1+P2+P3+phu cap, khau tru BHXH/BHYT/BHTN/TNCN, sinh ky luong → GROSS/NET
- Khau tru TNCN luy tien 7 bac (5/10/15/20/25/30/35%) — BUILD `/admin/hr/tax/withholding`

Compliance check tu dong:
- Canh bao khi luong NV < luong toi thieu vung V1 HCM (4.96tr/thang)
- Canh bao khi OT NV >= 80% gioi han 200h/nam (160h)
- Canh bao khi HDLD co thoi han da ky 2 lan, lan 3 PHAI khong xac dinh

---

### Phase 3 (Tuan 5-6) — BHXH module + OT + Cong tac

**Trang thai prod**: chua co bat ky module BHXH/OT/cong tac nao.

Build P1:
- `/admin/hr/bhxh/declarations` — Khai bao tang/giam lao dong (30 ngay deadline) + form Phu luc 01-TS
- `/admin/hr/bhxh/reports` — Bang ke BHXH thang + export PDF doi chieu co quan
- `/admin/hr/tax/settlement` — Quyet toan TNCN cuoi nam (mau 02/QTT-TNCN cho NV, 05/QTT-TNCN cho DN, deadline 31/3)
- `/admin/hr/overtime` — OT request/approve flow + canh bao 80% gioi han + tinh OT pay (x1.5 ngay thuong, x2.0 nghi/le)
- `/admin/hr/business-trip` — Phu cap cong tac theo quy che noi bo + bien ban xac nhan

Tich hop (neu co API e-BHXH chinh phu):
- Push declarations qua API e-BHXH
- Receive ack + reconcile

---

### Phase 4 (Tuan 7-8) — KPI/OKR engine + Khen thuong + Tuyen dung + Dao tao

**Trang thai prod**: KPI co skeleton 7 sub-page (jobs/assignments/periods/tasks/results/settings/dashboard), nhung chua biet engine hoat dong toi dau. Khen thuong/OKR/Giao viec/Viec hang ngay/Danh muc CV co URL nhung chua audit chi tiet.

Audit them (Phase 4.1):
- Audit chi tiet 7 sub-page KPI: tao ky → giao tasks → cham diem → ket qua → link sang P3
- Audit OKR: muc tieu cap cong ty/phong ban/ca nhan
- Audit /admin/hr/tasks (Giao viec) — co kanban/list mode? Link voi KPI?
- Audit /admin/hr/competency Nang luc 360 — co engine 360 do thuc su?

Build P2 (mo rong ho sinh thai):
- Tuyen dung 4 trang: `/admin/hr/recruitment/jobs|candidates|interviews|onboarding`
- Dao tao noi bo 4 trang: `/admin/hr/training/schedule|lessons|certifications|results`
- Link chung chi dao tao → P2 (Nang luc) tu dong cap nhat

Tich hop:
- Promotion flow: KPI score >= 80% 4 quy → trigger de xuat tang luong (audit log immutable)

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

## 8. PRODUCTION AUDIT (15/5/2026)

**Audit thuc te qua Chrome MCP browser "màn trái" (Letri admin login san) — 6 URL all 🟢 render OK:**

| URL | Status | DOM tom tat |
|-----|--------|-------------|
| /admin/hr | 🟢 | Tong quan + 4 KPI card + Phong ban + Thao tac nhanh |
| /admin/hr/employees | 🟢 | Filter PB+TT, 4 button (Them/Tai mau/Nhap Excel/Xuat Excel), table 9 cot, 0 NV |
| /admin/hr/attendance | 🟢 | Calendar T2-CN×31 ngay, 8 chu thich trang thai, 3 button cham cong |
| /admin/hr/salary | 🟢 | 2 panel (Bac luong + Luong NV) — flat schema, chua co P1/P2/P3 |
| /admin/hr/payroll | 🟢 | Cau hinh 4 tham so (BHXH 10.5%/21.5% KHOP luat) + Ky luong table |
| /admin/hr/departments | 🟢 | 2 panel (Phong ban + Chuc danh) — co data test "QA-I-PB-Test" can don |

**Phat hien chinh:**
1. Production CO 28 entry HR THAT (richer than wiki nhung VI PHAM rule sidebar — dang nam o sidebar chinh, can tach sub-layout)
2. Production THIEU 15 entry wiki dang yeu cau (7 entry compliance BLLĐ/TT 10 BAT BUOC: HDLD, Phieu luong, BHXH×2, TNCN×2, OT)
3. Schema hr_salary FLAT — chua tach P1/P2/P3, can REWORK
4. /admin/hr/payroll DA HIEN sang ten "Bảng lương 3P" + cau hinh BHXH dung % luat → engine skeleton san
5. KPI/OKR/Khen thuong/Giao viec/Nang luc 360 — production co nhung wiki v1.0 chua note

**File audit chi tiet**: [`AUDIT-PRODUCTION-HR-20260515.md`](../ceos/c9-hr/AUDIT-PRODUCTION-HR-20260515.md)

**Khuyen nghi cho C9:**
- P0: tach 28 entry vao sub-layout (Phase 1)
- P0: build 7 trang compliance bat buoc (Phase 2-3)
- P0: REWORK schema 3P (migration SQL)
- P0: verify BHXH rate doc tu DB hay hardcode
- P1: don data test "QA-I-PB-Test"
- P1: verify Excel export co watermark + password

---

## 9. LICH SU

| Ngay | Tac gia | Thay doi |
|------|---------|----------|
| 2026-05-15 | C9 HR (worker Sonnet 4.6) | v1.0 — khoi tao 7 zone × 34 entry + compliance BLLĐ 2019 + ND 145/2020 + TT 10/2020 + BHXH/TNCN. GAP analysis thuc te: grep web/api code. 11 🟢 / 2 🟡 / 18 🔴 / 3 ♻️ |
| 2026-05-15 | C9 HR (audit worker) | v1.1 — bump sau audit production thuc te 6 URL bang Chrome MCP "màn trái". Lech ~45%. REWRITE section 4 (GAP — 28 entry prod + 15 entry wiki chua co) + section 5 (Roadmap bam thuc te). THEM section 9 PRODUCTION AUDIT. Phat hien: prod RICHER (KPI/OKR/Khen thuong/Giao viec) nhung VI PHAM sidebar rule + THIEU compliance BAT BUOC. |

---

## LIEN QUAN

- [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) v2.4 — master ERP sidebar, nhom 8 Nhan su
- [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0 — mau clone pattern sub-layout
- [`LUAT-CODE-VA-DEPLOY.md`](./LUAT-CODE-VA-DEPLOY.md) — luat code & deploy
- Memory: `project_payroll_3p_compliance_vietnam.md` — 3P framework + compliance
- Memory: `feedback_no_duplicate_sidebar_entries.md` — luat sidebar
- Handover: `c5-people/HANDOVER-C5-2026-05-15-NIGHT-1740-P0-AN-SIDEBAR.md` — pattern an sidebar

— C9 HR, worker Sonnet 4.6, 2026-05-15
