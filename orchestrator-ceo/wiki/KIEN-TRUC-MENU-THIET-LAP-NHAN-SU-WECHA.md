# Kien truc Menu — THIET LAP NHAN SU (Wecha) v1.1

**Ngay**: 2026-05-17 | **Tac gia**: C9 NHAN SU HR | **Trang thai**: v1.1 — bo sung Zone 9 Quy trinh cham KPI (Letri nhac thieu 2026-05-17 sang som)
**Audit production**: [`AUDIT-HR-SETTINGS-PRODUCTION-20260515.md`](../ceos/c9-hr/AUDIT-HR-SETTINGS-PRODUCTION-20260515.md) — 3/4 URL 404 + 0 folder `settings/` HR + 0 module API → BUILD MOI 100%
**Wiki cha**: [`KIEN-TRUC-MENU-NHAN-SU-WECHA.md`](./KIEN-TRUC-MENU-NHAN-SU-WECHA.md) v1.1 — sub-wiki nay expand Zone HE THONG (settings) cua HR
**Tra loi 6 cau hoi Letri**: [`QUESTION-C9-HR-6-CAU-HOI-LETRI-20260515.md`](../ceos/c9-hr/QUESTION-C9-HR-6-CAU-HOI-LETRI-20260515.md) — moi cau map 1 cum config trong wiki nay

---

## 1. TONG QUAN

### Vi tri trong he ERP

- **Sub-module** cua Nhan su HR — la **Zone 8** (HE THONG & CAU HINH) cua sub-layout `/admin/hr/*`
- Khac voi 7 zone nghiep vu (Ho so / Cham cong / Luong 3P / BHXH-TNCN / Dao tao / Danh gia / Tuyen dung): Zone nay CHI chua CAU HINH THAM SO, KHONG chua data nghiep vu
- **Path goc**: `/admin/hr/settings` (de xuat — production hien chua co, 3 URL ung vien deu 404)
- **Sidebar phu**: rieng cua HR Settings (sub-sub-layout) — sticky 240px ben trai, 8 zone × ~36 entry

### Vai tro

- **TU thiet lap qua UI** 6 cau hoi goc Letri (TNCN / cham cong SX / part-time / thuong doanh so / NH chuyen khoan / lich su luong) — KHONG hardcode trong code
- **Versioned theo nam** (`effective_year` + `effective_from` + `effective_to`) — tinh luong thang nao dung config nam do, doi config khong pha data qua khu
- **Compliance** bam BLLD 2019 + ND 145/2020 + TT 10/2020 + ND 38/2022 + Luat BHXH 58/2014 — moi config thuoc loai phap luat PHAI co `legal_ref` link van ban
- **Audit log immutable** moi thay doi (theo nguyen tac #4 root CLAUDE.md + memory `feedback_security_stability_ask_first.md`)

### Nguoi dung & quyen

| Role | Phan quyen |
|------|-----------|
| **HR Manager** | Toan quyen view/edit/lock 8 zone (tru zone 8 chi CEO) |
| **CFO** | Chi xem 8 zone (perm `.view` only) |
| **Truong chi nhanh** | View zone 5 (Cham cong) + zone 6 (Thuong) cua chi nhanh minh |
| **NV thuong** | View zone 4 (TNCN) phan PERSONAL cua minh (vd: bac thue + giam tru gia canh dang ap dung) |
| **Letri / CEO ERP** | Toan quyen + ONLY duyet zone 8 (Quyen + Audit luong) |

### Compliance — sai = PHAT 5-150 trieu/vi pham

| Loai config | Van ban | Risk |
|------------|---------|------|
| Luong toi thieu vung | ND 38/2022/ND-CP (cap nhat moi nam) | BHXH tu choi, phat |
| Bac thue TNCN | Luat thue TNCN + cap nhat NQ Quoc hoi | Khai sai → phat 1.5-3x |
| Ti le BHXH/BHYT/BHTN | Luat BHXH 58/2014 + ND 58/2020 | Truy thu + phat hanh chinh |
| OT cap 200h/300h | BLLD 2019 Dieu 107 + ND 145/2020 Dieu 60 | Phat 5-75 trieu |
| Khoa ky luong | TT 10/2020 + Luat Ke toan | Khong chinh sua ban da ky |

---

## 2. MOCKUP ASCII SUB-SIDEBAR THIET LAP NS

```
┌───────────────────────────────────────────────────────────────────┐
│  HR > THIET LAP NS  (sticky sub-sub-sidebar, 240px)              │
│                                                                   │
│  [← Quay menu NHAN SU]                                            │
│  ────────────────────────────                                     │
│  [⚙️ Dashboard Thiet lap]                                          │
│                                                                   │
│  ▒ 1. NAM TAI CHINH HR                                            │
│    1.1 Khoa ky luong theo nam                                     │
│    1.2 Lich nghi Le/Tet theo nam                                  │
│    1.3 Lich chot luong thang                                      │
│                                                                   │
│  ▒ 2. LUONG CO BAN THEO VUNG                                      │
│    2.1 Luong toi thieu vung (V1/V2/V3/V4)                         │
│    2.2 Bang chuc vu × range luong CB                              │
│    2.3 % luong thu viec                                           │
│    2.4 Audit log thay doi luong CB                                │
│                                                                   │
│  ▒ 3. BAO HIEM (BHXH + BHYT + BHTN)                               │
│    3.1 Ti le BHXH                                                 │
│    3.2 Ti le BHYT                                                 │
│    3.3 Ti le BHTN                                                 │
│    3.4 Tran luong dong BHXH                                       │
│                                                                   │
│  ▒ 4. THUE TNCN                                                   │
│    4.1 Che do khau tru TNCN (cau 1 Letri)                         │
│    4.2 Bac thue TNCN 7 bac                                        │
│    4.3 Giam tru gia canh ban than                                 │
│    4.4 Giam tru gia canh nguoi phu thuoc                          │
│    4.5 Quyet toan TNCN cuoi nam                                   │
│                                                                   │
│  ▒ 5. CHAM CONG                                                   │
│    5.1 Phuong phap cham cong theo CN (cau 3 Letri)                │
│    5.2 Dinh nghia 3 loai ngay                                     │
│    5.3 Cap OT toi da                                              │
│    5.4 Ca lam viec part-time (cau 3 Letri)                        │
│    5.5 Cong doan san xuat (NMVAT — cau 2 Letri)                   │
│    5.6 San luong dinh muc cong doan × ca                          │
│                                                                   │
│  ▒ 6. THUONG                                                      │
│    6.1 Che do thuong doanh so (cau 4 Letri)                       │
│    6.2 % thuong DS theo nhom NV                                   │
│    6.3 Bang KPI 3P (P×P×P)                                        │
│    6.4 Thuong Le/Tet config theo dip                              │
│    6.5 Thuong dac biet (Khen thuong / De cu)                      │
│                                                                   │
│  ▒ 7. NGAN HANG + CHUYEN KHOAN                                    │
│    7.1 Danh sach ngan hang cong ty (cau 5 Letri)                  │
│    7.2 Template export lenh CK theo NH                            │
│    7.3 Cau hinh doi soat sao ke                                   │
│    7.4 Tai khoan cong ty chuyen luong                             │
│    7.5 Lich chuyen khoan tu dong                                  │
│                                                                   │
│  ▒ 8. QUYEN + AUDIT LUONG  (CHI CEO duyet)                        │
│    8.1 Ai xem luong ai (cau 6 Letri — 3 muc)                      │
│    8.2 Khoa ky luong sau X ngay (cau 6 Letri)                     │
│    8.3 Password Excel xuat bang luong                             │
│    8.4 Audit log thay doi config                                  │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 3. CHI TIET 9 ZONE × 42 ENTRY (v1.1 — bo sung Zone 9 Quy trinh cham KPI)

### Zone 1 — NAM TAI CHINH HR (3 entry)

| # | Ten | Path | Perm | Mo ta | Audit log |
|---|-----|------|------|-------|-----------|
| 1.1 | Khoa ky luong theo nam | /admin/hr/settings/fiscal-year | hr.settings.fiscal_year.view | Mo/khoa ky 12 thang. Khoa roi khong sua bang luong duoc, phai tao dieu chinh moi (dap CAU 6 Letri ve khoa ky) | YES |
| 1.2 | Lich nghi Le/Tet theo nam | /admin/hr/settings/holidays | hr.settings.holidays.view | Config 11 ngay le theo ND Chinh phu + ngay nghi bu. Anh huong tinh luong, OT | YES |
| 1.3 | Lich chot luong thang | /admin/hr/settings/payroll-cutoff | hr.settings.payroll_cutoff.view | Ngay chot moi thang (vd 25) — anh huong cham cong, BHXH | YES |

---

### Zone 2 — LUONG CO BAN THEO VUNG (4 entry)

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 2.1 | Luong toi thieu vung (V1/V2/V3/V4) | /admin/hr/settings/min-wage-zone | hr.settings.min_wage.view | 4 vung theo ND 38/2022 cap nhat moi nam. Wecha HCM = V1, NMVAT BD = V1, DN/HN/CT theo vung tuong ung | YES |
| 2.2 | Bang chuc vu × range luong CB | /admin/hr/settings/position-salary-range | hr.settings.position_salary.view | Master danh muc chuc vu (Pha che / Ke toan / QL...) × range min-max luong co ban. Lien ket Zone 3 wiki HR (P1 Position) | YES |
| 2.3 | % luong thu viec | /admin/hr/settings/probation-pct | hr.settings.probation.view | Mac dinh 85% (BLLD 2019 Dieu 26). Co the cau hinh cao hon (90/100%) | YES |
| 2.4 | Audit log thay doi luong CB | /admin/hr/settings/min-wage-audit | hr.settings.audit.view | View log thay doi luong toi thieu + chuc vu — immutable | NO (chinh la audit) |

---

### Zone 3 — BAO HIEM (BHXH + BHYT + BHTN) (4 entry)

> Dap CAU 1 Letri (phan BHXH) + xac nhan ti le 10.5%/21.5% hien hien tren `/admin/hr/payroll` co read tu DB hay hardcode.

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 3.1 | Ti le BHXH | /admin/hr/settings/bhxh-rate | hr.settings.bhxh.view | NV 8% + DN 17.5% = 25.5% (luat 2026). Versioned theo nam | YES |
| 3.2 | Ti le BHYT | /admin/hr/settings/bhyt-rate | hr.settings.bhyt.view | NV 1.5% + DN 3% = 4.5% | YES |
| 3.3 | Ti le BHTN | /admin/hr/settings/bhtn-rate | hr.settings.bhtn.view | NV 1% + DN 1% = 2% | YES |
| 3.4 | Tran luong dong BHXH | /admin/hr/settings/bhxh-cap | hr.settings.bhxh_cap.view | 20 lan luong toi thieu vung (Luat BHXH 58/2014 Dieu 89) | YES |

---

### Zone 4 — THUE TNCN (5 entry) — dap CAU 1 Letri (TNCN)

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 4.1 | Che do khau tru TNCN | /admin/hr/settings/tncn-mode | hr.settings.tncn_mode.view | **DAP CAU 1 LETRI** — Letri chon 1 trong 3: A. KHONG khau tru (NV tu khai) / B. Khau tru tu dong / C. File khac (chi tinh khi nop) | YES |
| 4.2 | Bac thue TNCN 7 bac | /admin/hr/settings/tncn-brackets | hr.settings.tncn_brackets.view | 5%/10%/15%/20%/25%/30%/35% theo Luat thue TNCN. Versioned theo nam (NQ Quoc hoi co the dieu chinh) | YES |
| 4.3 | Giam tru gia canh ban than | /admin/hr/settings/tncn-self-deduction | hr.settings.tncn_self.view | Mac dinh 11tr/thang (NQ Quoc hoi 2020). Tang theo CPI | YES |
| 4.4 | Giam tru gia canh nguoi phu thuoc | /admin/hr/settings/tncn-dependent-deduction | hr.settings.tncn_dependent.view | Mac dinh 4.4tr/nguoi/thang. Lien ket Zone 1 wiki HR (Thong tin gia dinh NV) | YES |
| 4.5 | Quyet toan TNCN cuoi nam | /admin/hr/settings/tncn-settlement-config | hr.settings.tncn_settlement.view | Template mau 02/QTT-TNCN + 05/QTT-TNCN + lich nhac (deadline 31/3 nam sau) | YES |

---

### Zone 5 — CHAM CONG (6 entry) — dap CAU 2 + CAU 3 Letri

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 5.1 | Phuong phap cham cong theo chi nhanh | /admin/hr/settings/attendance-method | hr.settings.attendance_method.view | **DAP CAU 3 LETRI** — moi chi nhanh chon: theo NGAY (HCM/DN/HN) hay theo GIO (CT). Config 5 CN khac nhau | YES |
| 5.2 | Dinh nghia 3 loai ngay | /admin/hr/settings/day-types | hr.settings.day_types.view | Ngay cong thuc / ngay phep / ngay OT — config rule tinh luong moi loai khac nhau | YES |
| 5.3 | Cap OT toi da | /admin/hr/settings/ot-cap | hr.settings.ot_cap.view | 200h/nam mac dinh (BLLD Dieu 107). 300h/nam cho nganh dac thu (ND 145/2020 Dieu 61). Canh bao tu dong khi NV dat 80% | YES |
| 5.4 | Ca lam viec part-time | /admin/hr/settings/shifts-config | hr.settings.shifts.view | **DAP CAU 3 LETRI** — config ca sang/chieu/toi cho NV part-time (chu yeu CT). Moi ca co gio bat dau-ket thuc | YES |
| 5.5 | Cong doan san xuat (NMVAT) | /admin/hr/settings/sx-stages | hr.settings.sx_stages.view | **DAP CAU 2 LETRI** — dinh nghia cong doan dong: dung may / pha tron / dong goi / kiem chat luong. Config dong (them/bot duoc) | YES |
| 5.6 | San luong dinh muc cong doan × ca | /admin/hr/settings/sx-stage-quota | hr.settings.sx_quota.view | Dinh muc san luong moi cong doan × moi ca (vd: pha tron 50kg/ca). Dung tinh KPI 3P (P3) NMVAT | YES |

---

### Zone 6 — THUONG (5 entry) — dap CAU 4 Letri

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 6.1 | Che do thuong doanh so | /admin/hr/settings/bonus-mode | hr.settings.bonus_mode.view | **DAP CAU 4 LETRI** — 3 che do: tu dong tu POS / nhap tay HR / ca 2 (HR review POS data). Lien ket C1 Ban hang | YES |
| 6.2 | % thuong DS theo nhom NV | /admin/hr/settings/bonus-pct-by-group | hr.settings.bonus_pct.view | **DAP CAU 4 LETRI** — 3 nhom NV khac nhau: ban hang (POS) / SX (NMVAT) / admin. Moi nhom % rieng | YES |
| 6.3 | Bang KPI 3P (P×P×P) | /admin/hr/settings/kpi-3p | hr.settings.kpi_3p.view | Dinh muc diem cho Position × Person × Performance. Lien ket Zone 3 wiki HR (Luong 3P) | YES |
| 6.4 | Thuong Le/Tet config theo dip | /admin/hr/settings/bonus-holiday | hr.settings.bonus_holiday.view | Config tung dip (30/04, 02/09, Tet Am...): so tien co dinh hay % luong. Mac dinh Le 30/4 + 1/5 = 1 ngay luong (xem da co cot Excel cua Letri) | YES |
| 6.5 | Thuong dac biet (Khen thuong / De cu) | /admin/hr/settings/bonus-special | hr.settings.bonus_special.view | Config flow Khen thuong + De cu thuong (da co `/admin/hr/rewards` + `/admin/hr/rewards/nominate` o production). Day la THIET LAP TIEU CHI duyet | YES |

---

### Zone 7 — NGAN HANG + CHUYEN KHOAN (5 entry) — dap CAU 5 Letri

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 7.1 | Danh sach ngan hang chinh cong ty | /admin/hr/settings/banks | hr.settings.banks.view | **DAP CAU 5 LETRI** — chon tu danh muc 30+ NH VN (MB / VCB / BIDV / ACB / Techcombank / VPB / TPB / Sacombank...). 5 CN co the dung NH khac nhau | YES |
| 7.2 | Template export lenh CK theo NH | /admin/hr/settings/bank-template | hr.settings.bank_template.view | Moi NH 1 template Excel/CSV upload (MB co format rieng, VCB co format rieng...). Letri co the chon template phu hop CN | YES |
| 7.3 | Cau hinh doi soat sao ke | /admin/hr/settings/reconcile-mode | hr.settings.reconcile.view | **DAP CAU 5 LETRI** — 2 che do: tu dong (webhook NH) / nhap tay. Lien ket C4 Tai chinh (module doi soat sao ke da co) | YES |
| 7.4 | Tai khoan cong ty chuyen luong | /admin/hr/settings/payroll-bank-accounts | hr.settings.payroll_accounts.view | So TK + Ten NH cua tung CN (CT/DN/HN/HCM/NMVAT). PII cao — MASK trong UI (chi hien 4 so cuoi) | YES |
| 7.5 | Lich chuyen khoan tu dong | /admin/hr/settings/payroll-transfer-schedule | hr.settings.transfer_schedule.view | Config ngay co dinh moi thang (vd 10 hang thang) + thoi gian tu dong tao lenh + xin duyet HR Manager → CEO | YES |

---

### Zone 8 — QUYEN + AUDIT LUONG (4 entry) — dap CAU 6 Letri — CHI CEO duyet

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 8.1 | Ai xem luong ai | /admin/hr/settings/salary-visibility | hr.settings.salary_visibility.approve | **DAP CAU 6 LETRI** — 3 muc: A. CHI HR Manager / B. + Truong CN xem CN minh / C. + Sep truc tiep xem cap duoi. CHI CEO duyet thay doi | YES |
| 8.2 | Khoa ky luong sau X ngay | /admin/hr/settings/period-lock-days | hr.settings.period_lock.approve | **DAP CAU 6 LETRI** — sau X ngay tu chot luong (mac dinh 7 ngay) thi khong sua duoc, phai tao dieu chinh moi | YES |
| 8.3 | Password Excel xuat bang luong | /admin/hr/settings/excel-password-policy | hr.settings.excel_password.approve | Mac dinh 8 ky tu + auto-rotate moi thang. Letri co the doi policy (12 ky tu / 2FA bat buoc) | YES |
| 8.4 | Audit log thay doi config | /admin/hr/settings/config-audit-log | hr.settings.config_audit.view | View log: ai doi / khi nao / tu gia tri X sang Y / li do. IMMUTABLE — append-only, KHONG sua KHONG xoa | NO (chinh la audit) |

---

### Zone 9 — QUY TRINH CHAM KPI (6 entry) — bo sung v1.1 sau Letri nhac thieu

> **Tai sao tach rieng**: Zone 6 THUONG chi DEFINE **WHAT** (% thuong / dinh muc diem KPI 3P). Zone 9 dinh nghia **WHO + WHEN + HOW** — quy trinh cham KPI lien ket truc tiep voi `/admin/hr/performance` (Zone 6 wiki HR chinh — Danh gia hieu suat — production audit da liet).

| # | Ten | Path | Perm | Mo ta | Audit |
|---|-----|------|------|-------|-------|
| 9.1 | Mau KPI theo chuc vu | /admin/hr/settings/kpi-template | hr.settings.kpi_template.view | Moi chuc vu 1 template KPI rieng (vd: NV Pha che = 10 tieu chi / Quan ly CN = 15 tieu chi / Ke toan = 8 tieu chi). Clone tu mau co san hoac tu them. Link voi Zone 2.2 (Bang chuc vu) | YES |
| 9.2 | Trong so 4 nhom tieu chi | /admin/hr/settings/kpi-weights | hr.settings.kpi_weights.view | Quantity (san luong/doanh so) / Quality (chat luong/loi/hai long KH) / Time (dung han) / Behavior (tuan thu noi quy/team work). Tong = 100%. Moi chuc vu trong so khac nhau (vd Pha che: Quality 50% / NV ban: Quantity 60%) | YES |
| 9.3 | Chu ky cham KPI | /admin/hr/settings/kpi-cycle | hr.settings.kpi_cycle.view | Cau hinh chu ky: **Thang** (NV ca/SX) / **Quy** (NV van phong) / **Nam** (Manager). Co the bat/tat tung chu ky. Cau hinh hien thi ket qua tinh thuong thang ngay/khi/sau chot ky | YES |
| 9.4 | **Ai cham KPI** (config 4 cap) | /admin/hr/settings/kpi-evaluators | hr.settings.kpi_evaluators.approve | **CHO LETRI CHON 1 trong 4 mo hinh**: A. **CHI sep truc tiep** (don gian) / B. **Sep + tu danh gia** (NV cham truoc, Sep duyet) / C. **360 do** (Sep + dong nghiep + tu + cap duoi neu co) / D. **HR Manager chot** (Sep de xuat, HR Manager duyet). Mac dinh = B. Lien ket org chart Zone 1 wiki HR chinh | YES |
| 9.5 | Quy trinh duyet KPI (workflow) | /admin/hr/settings/kpi-workflow | hr.settings.kpi_workflow.approve | Bao buoc qua 4 buoc: **CHAM** (NV/Sep cham) → **REVIEW** (Sep cap tren xem) → **DUYET** (HR Manager / CEO theo nguong tien) → **KHOA** (sau khoa khong sua, phai mo khoa moi audit). Config thoi han moi buoc (vd CHAM = 5 ngay sau chot ky, REVIEW = 3 ngay, DUYET = 2 ngay). Tu dong nhac qua noti | YES |
| 9.6 | Phan hoi + Khang nghi NV | /admin/hr/settings/kpi-feedback-policy | hr.settings.kpi_feedback.view | Sau buoc DUYET, NV co X ngay (mac dinh 3 ngay) de xem diem + phan hoi. Neu khong dong y -> mo ticket khang nghi -> Manager review lai. Cau hinh: cho phep khang nghi? / so lan khang nghi toi da / nguoi xu khang nghi | YES |

---

**TONG: 3 + 4 + 4 + 5 + 6 + 5 + 5 + 4 + 6 = 42 entry** ✅ (v1.1 bo sung Zone 9)

---

## 4. GAP 4 CAP (bam audit production 2026-05-15)

| Cap | Ten gap | Trang thai | Hanh dong | Phase |
|-----|---------|-----------|-----------|-------|
| **1** | Sidebar UI sub-sub-layout "Thiet lap NS" | KHONG co | Tao moi `HrSettingsSidebar.tsx` 8 zone × 36 entry | P1 |
| **2** | Route `/admin/hr/settings/*` (Next.js) | 3/4 URL 404, KHONG folder | Tao 36 page.tsx + 1 layout.tsx + 1 dashboard page | P1-P4 (theo Phase) |
| **3** | API module `hr-settings` | KHONG co (chi co `system/settings` chung) | Tao module moi NestJS + 14+ bang versioned theo `effective_year` | P1-P4 |
| **4** | Hardcode hien tai BHXH/TNCN/luong vung | UI hien BHXH 10.5%/21.5% nhung CHUA verify doc DB hay hardcode | P0 grep `hr-payroll.service.ts` xem source. Neu hardcode → migration tao `hr_settings_bhxh_rate` + seed + replace | P1 |

**Tom tat**: BUILD MOI 100% — KHONG co code/UI/data san. Production hien dung skeleton + co the hardcode → can audit tiep + replace.

---

## 5. ROADMAP 4 PHASE

| Phase | Thoi gian | Noi dung | Dap cau Letri |
|-------|-----------|---------|---------------|
| **Phase 1** | 2 ngay | Zone 1 (Nam) + Zone 2 (Luong CB) + Zone 3 (BHXH) + Zone 4 (TNCN) — **16 entry** | Cau 1 (TNCN) — quan trong nhat |
| **Phase 2** | 2 ngay | Zone 5 (Cham cong) + Zone 6 (Thuong) — **11 entry** | Cau 2 (cham cong SX) + Cau 3 (part-time) + Cau 4 (thuong DS) |
| **Phase 3** | 1 ngay | Zone 7 (NH + chuyen khoan) — **5 entry** | Cau 5 (NH) — lien ket C4 Tai chinh |
| **Phase 4** | 1 ngay | Zone 8 (Quyen + Audit) — **4 entry** — siet bao mat cuoi | Cau 6 (lich su luong + khoa ky) |

**Tong: 6 ngay lam viec** (cho 36 entry settings + 14 bang DB).

**Pre-requisite**: Letri tra loi 6 cau hoi (file `QUESTION-C9-HR-6-CAU-HOI-LETRI-20260515.md`) — KHONG bat dau Phase 1 khi chua co cau 1 (TNCN mode).

---

## 6. SCHEMA DB (de xuat, KHONG tao migration ngay)

### 14 bang `hr_settings_*` + 1 bang audit

```
hr_settings_fiscal_year         -- Zone 1.1
hr_settings_holidays            -- Zone 1.2
hr_settings_payroll_cutoff      -- Zone 1.3
hr_settings_min_wage_zone       -- Zone 2.1
hr_settings_position_salary_range -- Zone 2.2
hr_settings_probation_pct       -- Zone 2.3
hr_settings_bhxh_rate           -- Zone 3.1
hr_settings_bhyt_rate           -- Zone 3.2
hr_settings_bhtn_rate           -- Zone 3.3
hr_settings_bhxh_cap            -- Zone 3.4
hr_settings_tncn_mode           -- Zone 4.1
hr_settings_tncn_brackets       -- Zone 4.2
hr_settings_tncn_deduction      -- Zone 4.3 + 4.4 (1 bang co flag self/dependent)
hr_settings_attendance_method   -- Zone 5.1
hr_settings_ot_cap              -- Zone 5.3
hr_settings_shifts              -- Zone 5.4
hr_settings_sx_stages           -- Zone 5.5
hr_settings_sx_stage_quota      -- Zone 5.6
hr_settings_bonus_mode          -- Zone 6.1
hr_settings_bonus_pct_by_group  -- Zone 6.2
hr_settings_kpi_3p              -- Zone 6.3
hr_settings_bonus_holiday       -- Zone 6.4
hr_settings_bonus_special       -- Zone 6.5
hr_settings_bank                -- Zone 7.1
hr_settings_bank_template       -- Zone 7.2
hr_settings_reconcile_mode      -- Zone 7.3
hr_settings_payroll_bank_accounts -- Zone 7.4 (MASK PII trong UI)
hr_settings_transfer_schedule   -- Zone 7.5
hr_settings_salary_visibility   -- Zone 8.1
hr_settings_period_lock_days    -- Zone 8.2
hr_settings_excel_password_policy -- Zone 8.3
hr_settings_audit_log           -- Zone 8.4 (IMMUTABLE, append-only, RIENG cho audit)
```

### Pattern moi bang (versioned)

```
id              UUID PK
tenant_id       UUID NOT NULL                       -- multi-tenant ready
effective_year  INT NOT NULL                        -- nam ap dung (vd 2026)
effective_from  DATE NOT NULL                       -- ngay bat dau hieu luc
effective_to    DATE NULL                           -- NULL = van dang ap dung
config_json     JSONB NOT NULL                      -- noi dung config (linh hoat moi zone)
legal_ref       VARCHAR(255) NULL                   -- link van ban PL (vd "ND 38/2022/ND-CP")
created_by      UUID NOT NULL                       -- snapshot user tao
approved_by     UUID NULL                           -- snapshot user duyet (neu can — vd zone 8)
created_at      TIMESTAMP NOT NULL DEFAULT now()
updated_at      TIMESTAMP NULL                      -- moi update tao record moi (immutable), KHONG sua in-place
```

### Pattern bang audit (RIENG)

```
hr_settings_audit_log
─────────────────────────────────────
id              UUID PK
tenant_id       UUID
table_name      VARCHAR(100)  -- vd "hr_settings_bhxh_rate"
record_id       UUID          -- record vua doi
field_name      VARCHAR(100)  -- field cu the doi
old_value       TEXT          -- gia tri cu (mask neu PII)
new_value       TEXT          -- gia tri moi
changed_by      UUID          -- user_id thay doi
changed_at      TIMESTAMP DEFAULT now()
reason          TEXT          -- ly do thay doi
ip_address      INET          -- IP truy cap
user_agent      TEXT          -- trinh duyet
APPEND-ONLY     -- KHONG ALTER KHONG DROP KHONG UPDATE row cu
```

### Cach query luong thang cu the

```sql
-- VD: tinh luong thang 03/2026 — dung rate hieu luc tai 31/03/2026
SELECT config_json
FROM hr_settings_bhxh_rate
WHERE tenant_id = $1
  AND effective_from <= '2026-03-31'
  AND (effective_to IS NULL OR effective_to >= '2026-03-31')
ORDER BY effective_from DESC
LIMIT 1;
```

→ Tinh luong thang 03/2026 LUON dung config hieu luc thang do. Doi config thang 06/2026 KHONG anh huong bang luong thang 03/2026.

---

## 7. PERMISSIONS (~36 perm code)

### Pattern

```
hr.settings.<zone>.<action>
```

- `<action>` = view / edit / lock / approve (zone 8 chi co approve)

### Zone 1 (3 perm)
```
hr.settings.fiscal_year.view / .edit / .lock
hr.settings.holidays.view / .edit
hr.settings.payroll_cutoff.view / .edit
```

### Zone 2 (4 perm)
```
hr.settings.min_wage.view / .edit
hr.settings.position_salary.view / .edit
hr.settings.probation.view / .edit
hr.settings.audit.view  -- chi view audit log
```

### Zone 3 (4 perm)
```
hr.settings.bhxh.view / .edit
hr.settings.bhyt.view / .edit
hr.settings.bhtn.view / .edit
hr.settings.bhxh_cap.view / .edit
```

### Zone 4 (5 perm)
```
hr.settings.tncn_mode.view / .edit / .approve  -- doi mode = CEO duyet
hr.settings.tncn_brackets.view / .edit
hr.settings.tncn_self.view / .edit
hr.settings.tncn_dependent.view / .edit
hr.settings.tncn_settlement.view / .edit
```

### Zone 5 (6 perm)
```
hr.settings.attendance_method.view / .edit
hr.settings.day_types.view / .edit
hr.settings.ot_cap.view / .edit
hr.settings.shifts.view / .edit
hr.settings.sx_stages.view / .edit
hr.settings.sx_quota.view / .edit
```

### Zone 6 (5 perm)
```
hr.settings.bonus_mode.view / .edit
hr.settings.bonus_pct.view / .edit
hr.settings.kpi_3p.view / .edit
hr.settings.bonus_holiday.view / .edit
hr.settings.bonus_special.view / .edit
```

### Zone 7 (5 perm)
```
hr.settings.banks.view / .edit
hr.settings.bank_template.view / .edit
hr.settings.reconcile.view / .edit
hr.settings.payroll_accounts.view  -- view MASK / .edit (CHI HR Manager + 2FA)
hr.settings.transfer_schedule.view / .edit
```

### Zone 8 (4 perm — CHI CEO approve)
```
hr.settings.salary_visibility.view / .approve  -- KHONG co .edit
hr.settings.period_lock.view / .approve
hr.settings.excel_password.view / .approve
hr.settings.config_audit.view  -- KHONG co .edit (immutable log)
```

### Zone 9 (6 perm — bo sung v1.1 Quy trinh cham KPI)
```
hr.settings.kpi_template.view / .edit           -- Mau KPI theo chuc vu (HR Manager edit)
hr.settings.kpi_weights.view / .edit            -- Trong so 4 nhom tieu chi (HR Manager edit)
hr.settings.kpi_cycle.view / .edit              -- Chu ky cham (HR Manager edit)
hr.settings.kpi_evaluators.view / .approve      -- AI cham KPI — CHI CEO duyet mo hinh A/B/C/D
hr.settings.kpi_workflow.view / .approve        -- Quy trinh duyet — CHI CEO duyet
hr.settings.kpi_feedback.view / .edit           -- Phan hoi + khang nghi (HR Manager edit)
hr.settings.config_audit.view  -- chi view audit log
```

### Mapping role → perm

| Role | View | Edit | Approve |
|------|------|------|---------|
| HR Manager | All 36 | Zone 1-7 (27 entry) | KHONG (zone 8 chi CEO) |
| CFO | All 36 | KHONG | KHONG |
| Truong CN | Zone 5 + 6 (cua CN minh) | KHONG | KHONG |
| NV thuong | Zone 4 (personal) | KHONG | KHONG |
| CEO / Letri | All 36 | All 27 | Zone 8 (4) |

---

## 8. CAM DAC THU HR SETTINGS (10 muc)

1. **KHONG hardcode bat ky ti le/bac/gioi han nao** — moi config phai doc tu DB `hr_settings_*`. Hien tai BHXH 10.5%/21.5% tren `/admin/hr/payroll` PHAI verify nguon (P1 audit Phase 1)
2. **KHONG xoa config** — chi archive (set `effective_to`). Du khi sai cung tao record moi cover dung tu `effective_from` moi
3. **KHONG cho NV xem config bao mat** — Zone 7 (NH + so TK) + Zone 8 (Quyen + Audit) RBAC chat. NV thuong CHI thay Zone 4 personal
4. **KHONG paste % BHXH cu the cua NV / luong ca nhan** trong UI public / log / MD — mask theo `feedback_marketing_no_pii_in_md.md` pattern (`1*.500.000` / `9704••••9012`)
5. **KHONG sua config khi chu ky luong da khoa** — phai mo khoa truoc, mo khoa = audit log + CEO duyet (zone 8.2)
6. **KHONG paste config qua chat / email / Zalo** — chi qua SSO portal noi bo co xac thuc. Vi pham = lessons-learned + rotate access
7. **KHONG cho phep import config tu Excel khong co signature / checksum** — moi file import phai co hash + nguoi tai len signed
8. **KHONG dung `drizzle-kit push` cho schema `hr_settings_*`** — moi thay doi PHAI migration SQL so tang dan (theo `feedback_deploy_8_buoc_bat_buoc.md`)
9. **KHONG hardcode "5 chi nhanh"** — doc tu branch context (CT/DN/HN/HCM/NMVAT). 5 CN co the cau hinh khac nhau Zone 5.1 (cham cong) + 7.1 (NH) + 7.4 (so TK)
10. **KHONG ghi config co chua MST/CCCD/SDT ca nhan vao `audit_log` dang plain text** — hash hoac mask. So TK Zone 7.4 chi hien 4 so cuoi trong audit log

---

## 9. CROSS-REFERENCE

### Lien ket wiki khac

- **Wiki HR chinh** ([`KIEN-TRUC-MENU-NHAN-SU-WECHA.md`](./KIEN-TRUC-MENU-NHAN-SU-WECHA.md)) v1.1 — sub-wiki nay la Zone 8 (HE THONG) expand
  - Wiki HR Zone 3 (Luong 3P) doc Zone 2 (Luong CB) + Zone 4 (TNCN) cua sub-wiki nay
  - Wiki HR Zone 2 (Cham cong) doc Zone 5 (Cham cong settings)
  - Wiki HR Zone 4 (BHXH-TNCN) doc Zone 3 + 4

### Lien ket CEO con khac

- **C4 Tai chinh**: Zone 7.3 (doi soat sao ke) lien ket module doi soat NH cua C4. C4 expose API webhook NH → C9 HR doc xac nhan
- **C1 Ban hang**: Zone 6.1-6.2 (thuong doanh so) doc bao cao doanh so POS theo NV tu C1 Ban hang
- **C6 Platform**: KHONG conflict — C6 lo VPS/security cap ha tang, day la SETTINGS NGHIEP VU HR (cap ung dung)
- **C11 Marketing**: KHONG anh huong — C11 dung schema `marketing.*` rieng (memory `project_c11_marketing_owns_schema_marketing_star.md`)

### Memory tham chieu

- `project_payroll_3p_compliance_vietnam.md` — 3P framework + compliance VN
- `feedback_security_stability_ask_first.md` — settings bao mat = hoi Letri truoc khi doi
- `feedback_no_duplicate_sidebar_entries.md` — luat sidebar (sub-sub-layout van follow)
- `feedback_marketing_no_pii_in_md.md` — mask PII
- `feedback_verify_production_before_wiki.md` — audit production truoc khi viet wiki (da follow trong sub-wiki nay)
- `feedback_deploy_8_buoc_bat_buoc.md` — migration SQL khong drizzle-kit push

### File audit kem theo

- [`AUDIT-HR-SETTINGS-PRODUCTION-20260515.md`](../ceos/c9-hr/AUDIT-HR-SETTINGS-PRODUCTION-20260515.md) — audit 4 URL ung vien (3/4 404) + grep code

---

## 10. LICH SU

| Ngay | Tac gia | Thay doi |
|------|---------|----------|
| 2026-05-17 | C9 NHAN SU HR | **v1.1** — Bo sung **Zone 9 QUY TRINH CHAM KPI** (6 entry) sau khi Letri nhac thieu sang som: Zone 6 cu chi DEFINE WHAT (% thuong + dinh muc KPI 3P), CHUA dinh nghia WHO/WHEN/HOW. Zone 9 bo sung: 9.1 Mau KPI theo chuc vu / 9.2 Trong so 4 nhom tieu chi (Quantity/Quality/Time/Behavior) / 9.3 Chu ky cham (thang/quy/nam) / 9.4 **AI CHAM KPI 4 mo hinh** (Sep / Sep+tu / 360 / HR chot) — CHI CEO duyet / 9.5 Workflow 4 buoc (CHAM→REVIEW→DUYET→KHOA) — CHI CEO duyet / 9.6 Phan hoi + khang nghi NV. Tang 6 entry + 6 perm. Tong 8→9 zone, 36→42 entry. Schema bo sung 6 bang `hr_settings_kpi_*` (defer Phase 2). |
| 2026-05-15 | C9 NHAN SU HR (agent general-purpose) | **v1.0 — khoi tao sub-wiki Thiet lap Nhan su**. 8 zone × 36 entry. 14 bang `hr_settings_*` versioned theo `effective_year`. 36 perm code (4 perm CHI CEO approve). 10 CAM dac thu. Audit production 4 URL — 3/4 404 → BUILD MOI 100%. Dap 6 cau hoi Letri map vao 8 zone (cau 1 → Zone 4 / cau 2 → Zone 5.5 / cau 3 → Zone 5.1+5.4 / cau 4 → Zone 6.1+6.2 / cau 5 → Zone 7 / cau 6 → Zone 8). Roadmap 6 ngay 4 Phase. |

---

— C9 NHAN SU HR (agent) | 2026-05-15
