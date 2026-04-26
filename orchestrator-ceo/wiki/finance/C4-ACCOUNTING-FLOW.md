# C4-ACCOUNTING-FLOW: Double-Entry Journal Rules

```
Status: DRAFT-UPDATED | Sprint: 4 | Owner: C4-FINANCE | Date: 2026-04-21
Applies to: Passion Link (LMS/Education) + Vua An Toan (F&B Manufacturing Supply)
Standards: Thong tu 200/2014/TT-BTC + TT 133/2016/TT-BTC
```

---

## 1. Journal Entry Template Format

### Dinh dang chuan:

```
JOURNAL ENTRY #[JE-YYYY-MM-NNNN]
Date: [date]
Description: [mo ta giao dich]
Reference: [source document ref - SO#, PO#, INV#, DISP#, etc.]
Created by: [user]
Branch: [branch code]
Cost Center: [CC code]

Dr  [Account Code]  [Account Name]              [Amount VND]
Cr  [Account Code]  [Account Name]              [Amount VND]
                                         Total: [Amount VND]

Status: DRAFT | POSTED | REVERSED
```

---

## 2. Bang Anh Xa Giao Dich → But Toan (Transaction → Journal Mapping)

### 2.1 GIAO DICH BAN HANG

#### A. Ban hang (Sales Invoice)

```
Dr 131   Phai thu KH          10,000,000
  Cr 511   Doanh thu                9,090,909
  Cr 3331  Thue GTGT dau ra           909,091

Dr 632   Gia von hang ban      6,000,000
  Cr 156   Hang hoa                  6,000,000
```

#### B. Ban hang tra tien ngay

```
Dr 111  Tien mat / Dr 112 Tien gui  10,000,000
  Cr 511   Doanh thu                    9,090,909
  Cr 3331  Thue GTGT dau ra               909,091

Dr 632   GVHB                   6,000,000
  Cr 156   Hang hoa                   6,000,000
```

#### C. Chiet khau thuong mai

```
Dr 5211  Chiet khau thuong mai    500,000
  Cr 131   Phai thu KH                 500,000
```

#### D. Hang ban bi tra lai

```
Dr 5212  Hang ban bi tra lai      9,090,909
Dr 3331  Thue GTGT dau ra           909,091
  Cr 131   Phai thu KH              10,000,000

Dr 156   Hang hoa nhap lai        6,000,000
  Cr 632   GVHB                        6,000,000
```

---

### 2.2 GIAO DICH THU TIEN

#### A. Thu cong no KH

```
Dr 111 / 112    10,000,000
  Cr 131  Phai thu KH  10,000,000
```

#### C. KH dat coc

```
Dr 112  Tien gui ngan hang  5,000,000
  Cr 131  Phai thu KH (hoac 3388)  5,000,000
```

---

### 2.3 GIAO DICH MUA HANG

#### A. Mua hang nhap kho (VAT invoice)

```
Dr 156  Hang hoa          10,000,000
Dr 1331 Thue GTGT dau vao  1,000,000
  Cr 331  Phai tra NCC         11,000,000
```

#### B. Mua NVL san xuat

```
Dr 152  Nguyen lieu, vat lieu   5,000,000
Dr 1331 Thue GTGT dau vao         500,000
  Cr 331  Phai tra NCC              5,500,000
```

---

### 2.4 GIAO DICH THANH TOAN NCC

```
Dr 331  Phai tra NCC     [tong]
  Cr 112  Tien gui ngan hang  [tong]
```

---

### 2.5 CHI PHI LUONG (PAYROLL)

```
[Ghi nhan luong gross]
Dr 642  CP QLDN / 641 / 627   20,000,000
  Cr 3341  Phai tra luong NLD       20,000,000

[BHXH don vi]
Dr 642   4,640,000
  Cr 3382 Kinh phi CĐ (2%)    400,000
  Cr 3383 BHXH DN (17.5%)   3,500,000
  Cr 3384 BHYT DN (3%)        600,000
  Cr 3338 BHTN DN (1%)        200,000 (tam thoi 3338)

[Trich khau NLD]
Dr 3341  Phai tra luong     2,100,000
  Cr 3383 BHXH NLD (8%)     1,600,000
  Cr 3384 BHYT NLD (1.5%)     300,000
  Cr 3338 BHTN NLD (1%)       200,000

[Thue TNCN]
Dr 3341                    1,000,000
  Cr 3335 Thue TNCN          1,000,000

[Chi luong]
Dr 3341  16,900,000
  Cr 112   16,900,000
```

---

### 2.6 KHAU HAO TSCĐ

```
Dr 642  CP QLDN         2,000,000  (van phong)
Dr 641  CP ban hang       500,000  (kho, ban hang)
Dr 627  CP SX chung     1,000,000  (phan xuong)
  Cr 214  Hao mon luy ke TSCĐ   3,500,000
```

---

### 2.7 HOC PHI PASSION LINK (TUITION — LMS)

#### A. Thu hoc phi mot lan (khoa < 30 ngay)

```
Dr 1313 Phai thu hoc phi  10,000,000
  Cr 5115 DT hoc phi           9,090,909  (hoac toan bo neu mien VAT)
  Cr 3331 Thue GTGT (neu co)     909,091

Dr 112  Tien gui           10,000,000
  Cr 1313 Phai thu hoc phi     10,000,000
```

#### B. Thu hoc phi truoc — Deferred Revenue (khoa > 30 ngay)

```
[Nhan tien — VUI LONG DUNG 3387.1, khong ghi 5115 luc nay]
Dr 112  Tien gui ngan hang  30,000,000
  Cr 3387.1  DT hoc phi chua TH   30,000,000

[Hang thang ghi nhan DT pro-rata]
Dr 3387.1  DT hoc phi chua TH   10,000,000
  Cr 5115   DT hoc phi              10,000,000

[Luu y: Trigger phat hanh HDDТ bien nhan hoc phi (TT 99/2025) khi Dr 112 post — xem C4-EINVOICE-FLOW.md]
```

#### C. ERP Subscription — Deferred Revenue

```
[KH tra 12 thang ERP Wecha = 72,000,000]
Dr 112  Tien gui           72,000,000
  Cr 3387.2  DT ERP sub chua TH  72,000,000

[Hang thang ghi nhan 1/12]
Dr 3387.2  DT ERP sub chua TH   6,000,000
  Cr 5118   DT ERP Wecha License  6,000,000
```

#### D. Hoan tra hoc phi

```
[Hoan phan chua ghi nhan DT]
Dr 3387.1  DT hoc phi chua TH   8,000,000
  Cr 112   Tien gui ngan hang       8,000,000
```

---

### 2.8 SAN XUAT (MANUFACTURING — Vua An Toan)

> Vua An Toan la NHA SAN XUAT. COGS = chi phi san xuat thuc te tu cac TK 621+622+627.
> KHONG ghi COGS = gia mua PA-A (do la raw material cost, khong phai finished goods cost).

#### A. Xuat NVL vao san xuat (Material Issue to WIP)

```
Dr 621  Chi phi NVL truc tiep   5,000,000
  Cr 152.1521  NVL chinh             5,000,000
```

#### B. Ghi nhan chi phi nhan cong truc tiep

```
Dr 622  Chi phi nhan cong TT    3,000,000
  Cr 3341  Phai tra NLD              3,000,000
```

#### C. Ghi nhan chi phi san xuat chung

```
Dr 627  Chi phi SX chung       2,000,000
  Cr 3341  Phai tra NLD (PX)       500,000
  Cr 214   Khau hao TSCĐ may moc  1,000,000
  Cr 111/112 Chi phi tien mat       500,000
```

#### D. Ket chuyen chi phi vao WIP cuoi ky

```
Dr 154  Chi phi SXKD do dang  10,000,000
  Cr 621  CP NVL truc tiep         5,000,000
  Cr 622  CP nhan cong TT          3,000,000
  Cr 627  CP SX chung              2,000,000
```

#### E. Nhap kho thanh pham (WIP → Finished Goods)

```
Dr 155  Thanh pham            10,000,000
  Cr 154  Chi phi SXKD do dang     10,000,000
```

#### F. Xuat thanh pham de ban (Own Production → COGS)

```
[COGS tu thanh pham SX noi bo — dung TK 6322]
Dr 632.6322  GVHB thanh pham tu SX    8,000,000
  Cr 155     Thanh pham                   8,000,000

[Khac voi COGS hang mua ngoai — dung TK 6321]
Dr 632.6321  GVHB hang hoa mua ngoai  6,000,000
  Cr 156     Hang hoa                     6,000,000
```

---

### 2.9 VAT (THUE GTGT)

#### A. Khai bao VAT hang thang

```
[Nop them (DT ra > DT vao)]
Dr 3331  Thue GTGT phai nop   5,000,000
  Cr 1331 Thue GTGT dau vao         5,000,000
[Neu con thieu]
Dr 3331  2,000,000
  Cr 112   2,000,000

[Duoc hoan — giu so du No TK 1331, xin hoan ve sau]
```

---

## 3. But Toan 5 Disposal Types (ADR-003)

### 3.1 WASTE_EXPIRED

```
[Xuat huy NVL het han tu kho TRAINING]
Dr 6429  CP dao tao (WASTE_EXPIRED)    [material_cost]
  Cr 152.BTP  Ban thanh pham dao tao      [material_cost]

[VAT dieu chinh — neu da khau tru VAT dau vao khi mua]
Dr 6429  CP dao tao (VAT dieu chinh)   [vat_amount]
  Cr 1331  Thue GTGT dau vao              [vat_amount]

Vi du: Huy 5kg nguyen lieu het han, gia von 500,000, VAT da khau tru 50,000
Dr 6429  CP dao tao   500,000
Dr 6429  VAT adj       50,000
  Cr 152.BTP   500,000
  Cr 1331       50,000
```

### 3.2 STAFF_CONSUMPTION

```
Dr 6428  CP phuc loi nhan su (STAFF_CONSUMPTION)  [material_cost]
  Cr 152.BTP  Ban thanh pham dao tao                  [material_cost]
  -- hoac Cr 156 neu tu kho SALES --

[Khong duoc khau tru VAT dau vao cho phuc loi]
[Ghi nhan ca phan VAT vao chi phi khi mua: Dr 6428 (incl. VAT) / Cr 331]
```

### 3.3 STUDENT_TAKEHOME

```
[50% Training + 50% Marketing — PHAI thoa man COST_RECONCILE]
Dr 6429  CP dao tao (50%)               [material_cost * 0.50]
Dr 6416  CP marketing (50%)             [material_cost * 0.50]
  Cr 152.BTP  Ban thanh pham dao tao      [material_cost]

[VAT dau ra tren phan marketing (50%)]
Dr 6416  CP marketing (VAT phan marketing)   [material_cost * 0.50 * 10%]
  Cr 3331  Thue GTGT dau ra                    [material_cost * 0.50 * 10%]

Vi du: 30 hoc vien mang ve, gia von 3,000,000
  Dr 6429   1,500,000
  Dr 6416   1,500,000
    Cr 152.BTP   3,000,000
  Dr 6416     150,000  (VAT dau ra phan MKT)
    Cr 3331     150,000

[COST_RECONCILE]: 1,500,000 + 1,500,000 + 0 = 3,000,000 ✓
```

### 3.4 CUSTOMER_SAMPLING

```
[100% Marketing + VAT dau ra BAT BUOC]
Dr 6416  CP marketing (CUSTOMER_SAMPLING)  [material_cost]
Dr 6416  CP marketing (VAT phan)           [material_cost * 10%]
  Cr 152.BTP  Ban thanh pham dao tao          [material_cost]
  Cr 3331   Thue GTGT dau ra (BAT BUOC)       [material_cost * 10%]

Vi du: Tang 50 goi mau, gia von 5,000,000
  Dr 6416   5,000,000
  Dr 6416     500,000  (VAT)
    Cr 152.BTP   5,000,000
    Cr 3331        500,000

[COST_RECONCILE]: 0 + 5,000,000 + 0 = 5,000,000 ✓
NOTE: 500,000 VAT khong tinh vao material_cost, la khoan tach biet
```

### 3.5 WORKSHOP_TASTING

```
[80% Marketing + 20% Training]
Dr 6416  CP marketing (80%)          [material_cost * 0.80]
Dr 6429  CP dao tao (20%)            [material_cost * 0.20]
  Cr 152.BTP  Ban thanh pham dao tao    [material_cost]

[COST_RECONCILE]: marketing + training + 0 = material_cost ✓

[Neu co thu entry fee — offset against 641 marketing cost]
Dr 111/112  Tien                     [entry_fee_total]
  Cr 5115   DT hoc phi / workshop     [entry_fee_excl_VAT]
  Cr 3331   Thue GTGT                  [entry_fee_VAT]

Vi du: Workshop nguyen lieu 6,000,000, entry fee 30 nguoi x 200,000 = 6,000,000
  [Chi phi]
  Dr 6416   4,800,000
  Dr 6429   1,200,000
    Cr 152.BTP   6,000,000

  [Thu phi]
  Dr 112    6,000,000
    Cr 5115   5,454,545
    Cr 3331     545,455

  Net marketing cost = 4,800,000 (chi) - 5,454,545 (DT workshop) = net benefit
```

---

## 4. Workshop Revenue Recognition

### 4.1 Entry Fee Recognition

```
Workshop co thu phi tham du:
  - Ghi nhan DT ngay khi nhan tien (su kien ngay, khong deferred)
  - Dr 111/112 / Cr 5115 + 3331

Workshop DT = 0 (mien phi, marketing only):
  - Khong co but toan DT
  - Toan bo chi phi ghi vao 641 (marketing)

Workshop deferred (series / multi-session):
  - Thu truoc: Dr 112 / Cr 3387.1
  - Moi session: Dr 3387.1 / Cr 5115 (pro-rata)
```

---

## 5. ERP Subscription Revenue Recognition

```
Monthly pro-rata recognition tu 3387.2 → 5118:

Cong thuc:
  monthly_amount = annual_fee / 12  (hoac actual_days / contract_days * quarterly_fee)

JE hang thang (chay cuoi thang):
  Dr 3387.2  DT ERP sub chua TH   [monthly_amount]
    Cr 5118   DT ERP Wecha License  [monthly_amount]

Huy subscribe giua ki:
  1. Ghi nhan DT den ngay huy: Dr 3387.2 / Cr 5118 (phan con lai den ngay huy)
  2. Hoan phan chua dung: Dr 3387.2 / Cr 112

Upgrade plan:
  1. Huy plan cu: reverse remaining 3387.2 → 112
  2. Thu plan moi: Dr 112 / Cr 3387.2 (moi)
  3. Ghi nhan tu plan moi
```

---

## 6. Cross-Warehouse Transfer Cost Accounting

### 6.1 Chuyen Kho Noi Bo — Same Warehouse Type

```
Chuyen hang tu kho SALES (FACTORY) sang kho SALES (STORE):
  [Khong thay doi gia von — chi update location]
  Dr 156   Hang hoa (STORE branch)   [gia von]
    Cr 156   Hang hoa (FACTORY branch)  [gia von]

  [Neu co chi phi van chuyen]
  Dr 156   Hang hoa (STORE branch)   [phi VC]
  Dr 1331  VAT phi VC                 [VAT phi VC]
    Cr 331   Phai tra NCC van tai       [tong]
```

### 6.2 Chuyen Kho Cross-Type — PRODUCTION → TRAINING (BAT BUOC APPROVAL)

```
Chuyen thanh pham tu kho SX sang kho TRAINING de dung dao tao:
  [Approval required: ACCOUNTANT_CHIEF / FINANCE_DIRECTOR / SUPER_ADMIN]

  [Ghi nhan xuat kho SX]
  Dr 152.BTP  Ban thanh pham dao tao  [gia thanh SX]
    Cr 155    Thanh pham               [gia thanh SX]

  Note: Hang chuyen tu 155 (thanh pham) sang 152.BTP (NVL dao tao)
  Gia von dung theo gia thanh SX (khong phai gia ban)
  Bao cao tai chinh: the hien la chi phi dao tao, khong phai doanh thu

  [Chuyen tu kho SALES (156) sang kho TRAINING (152.BTP)]
  Dr 152.BTP  Ban thanh pham dao tao  [gia von hang hoa]
    Cr 156    Hang hoa                  [gia von hang hoa]
```

### 6.3 Approval Flow Cross-Type Transfer

```
[Nhan vien kho] → Tao transfer request
→ [System] Flag as CROSS_TYPE_TRANSFER
→ [ACCOUNTANT_CHIEF] Duyet (ky so)
   neu can: [FINANCE_DIRECTOR] Duyet
   neu > 50M: [SUPER_ADMIN] Duyet
→ [System] Post JE sau khi co du chu ky
```

---

## 7. Manufacturer Cost Structure — Vua An Toan (NHA SAN XUAT)

### 7.1 Production Cost Flow

```
Raw Materials (152.1521)
    ↓ Dr 621 (Chi phi NVL truc tiep)
Direct Labor (3341)
    ↓ Dr 622 (Chi phi NC truc tiep)
Manufacturing Overhead (214, 3341, 112...)
    ↓ Dr 627 (Chi phi SX chung)
          ↓
   WIP (154)  ← Dr 154 / Cr 621+622+627 (ket chuyen cuoi ky)
          ↓
Finished Goods (155)  ← Dr 155 / Cr 154 (nhap kho thanh pham)
          ↓
COGS (632.6322)  ← Dr 632.6322 / Cr 155 (xuat ban)
```

### 7.2 COGS Calculation Principle

```
Vua An Toan — NHA SAN XUAT (KHONG PHAI NHA PHAN PHOI):

COGS = Production Cost per unit (khong phai PA-A purchase price)
     = (Total 621 + Total 622 + Total 627 for batch) / Units produced

Margin = (Selling Price - COGS per unit) / Selling Price
       = 40-60% (manufacturer margin)

SO SANH VOI NHA PHAN PHOI:
  Nha phan phoi: COGS = PA-A purchase price → margin ~15-25%
  Vua An Toan: COGS = production cost → margin 40-60%
  → Che do ke toan 621/622/627 → 154 → 155 → 632 la BAT BUOC
```

### 7.3 Production Cost Journal Summary

```
[Hang thang — sau khi nhan lenh san xuat]
1. Dr 621 / Cr 152.1521  [NVL dau vao]
2. Dr 622 / Cr 3341       [Luong cong nhan SX]
3. Dr 627 / Cr 214+3341+112 [Overhead: khau hao + nhan vien PX + tien mat]
4. Dr 154 / Cr 621+622+627  [Ket chuyen vao WIP]
5. Dr 155 / Cr 154          [Nhap kho thanh pham]
6. [Khi ban] Dr 632.6322 / Cr 155  [Ghi COGS]
```

---

## 8. Quy Trinh Ket Chuyen Cuoi Ky (Period Close)

### 8.1 Trinh Tu Ket Chuyen

```
Buoc 1: Kiem tra so du cac TK truoc khi ket chuyen
Buoc 2: Chay monthly recognition jobs:
         - Dr 3387.1 / Cr 5115 (tuition pro-rata)
         - Dr 3387.2 / Cr 5118 (ERP sub pro-rata)
         - Dr 3387.3 / Cr 5117/5119 (other services)
Buoc 3: Ket chuyen chi phi san xuat (Dr 154 / Cr 621+622+627)
Buoc 4: Nhap kho thanh pham (Dr 155 / Cr 154) neu co
Buoc 5: Ket chuyen DT va chi phi SXKD sang 911
Buoc 6: Tinh thue TNDN tam tinh
Buoc 7: Ket chuyen ket qua KQKD
Buoc 8: Lap bao cao tai chinh so bo
```

### 8.2 Ket Chuyen Doanh Thu

```
[Ket chuyen DT cac stream sang 911]
Dr 5115  DT hoc phi          [so du Cr]
Dr 5116  DT hang cung cap    [so du Cr]
Dr 5117  DT Marketing Svc    [so du Cr]
Dr 5118  DT ERP License      [so du Cr]
Dr 5119  DT Ops Support      [so du Cr]
Dr 5120  DT Equipment        [so du Cr]
Dr 515   DT tai chinh        [so du Cr]
Dr 711   Thu nhap khac       [so du Cr]
  Cr 911  Xac dinh KQ KD         [tong DT]
```

### 8.3 Ket Chuyen Chi Phi

```
Dr 911  Xac dinh KQ KD     [tong CP]
  Cr 632  Gia von hang ban       [GVHB]
  Cr 635  CP tai chinh           [tai chinh]
  Cr 641  CP ban hang            [ban hang + marketing]
  Cr 642  CP QLDN                [QLDN + dao tao + phuc loi]
  Cr 811  CP khac                [khac]
  Cr 821  CP thue TNDN           [CIT]
```

### 8.4 Thue TNDN

```
[Tam tinh cuoi quy — 20% tren LN truoc thue]
Dr 8211  CP thue TNDN hien hanh   [20% * LNTT]
  Cr 3334  Thue TNDN phai nop         [20% * LNTT]

[Nop thue]
Dr 3334    [so tien]
  Cr 112     [so tien]
```

---

## 9. Trial Balance → Balance Sheet → P&L Flow

### 9.1 Can Doi Phat Sinh (Trial Balance)

```
| TK    | Ten TK           | Du Dau No | Du Dau Co | PS No    | PS Co    | Du Cuoi No | Du Cuoi Co |
|-------|------------------|-----------|-----------|----------|----------|------------|------------|
| 111   | Tien mat         | 5,000,000 |           |2,000,000 |1,500,000 | 5,500,000  |            |
| 131   | Phai thu KH      |10,000,000 |           |20,000,000|15,000,000|15,000,000  |            |
| 3387.1| Deferred tuition |           |12,000,000 |4,000,000 |8,000,000 |            |16,000,000  |
| 3387.2| Deferred ERP sub |           |36,000,000 |6,000,000 |          |            |30,000,000  |
| 5115  | DT hoc phi       |           |           |          |4,000,000 |            | 4,000,000  |
| 5118  | DT ERP License   |           |           |          |6,000,000 |            | 6,000,000  |
...
```

---

## 10. Database Schema

```typescript
@Entity('journal_entries')
export class JournalEntry {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ length: 30, unique: true }) entry_number: string;  // 'JE-2026-04-0001'
  @Column({ type: 'date' }) entry_date: Date;
  @Column({ length: 500 }) description: string;
  @Column({ length: 100, nullable: true }) reference: string;
  @Column({ length: 50, nullable: true }) source_document_type: string;
  @Column({ type: 'uuid', nullable: true }) source_document_id: string;
  @Column({ type: 'enum', enum: ['DRAFT', 'POSTED', 'REVERSED', 'VOID'], default: 'DRAFT' })
  status: JournalStatus;
  @Column({ type: 'decimal', precision: 18, scale: 0 }) total_amount: number;
  @Column({ type: 'uuid' }) tenant_id: string;
  @Column({ type: 'uuid', nullable: true }) branch_id: string;
  @Column({ type: 'uuid', nullable: true }) cost_center_id: string;
  @Column({ type: 'uuid', nullable: true }) created_by: string;
  @Column({ type: 'uuid', nullable: true }) posted_by: string;
  @Column({ type: 'timestamptz', nullable: true }) posted_at: Date;
  @Column({ type: 'uuid', nullable: true }) reversed_by_entry_id: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
  @OneToMany(() => JournalEntryLine, line => line.journal_entry, { cascade: true })
  lines: JournalEntryLine[];
}

@Entity('journal_entry_lines')
export class JournalEntryLine {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => JournalEntry) @JoinColumn({ name: 'journal_entry_id' })
  journal_entry: JournalEntry;
  @Column({ type: 'int' }) line_number: number;
  @Column({ length: 20 }) account_code: string;
  @Column({ length: 255 }) account_name: string;
  @Column({ type: 'enum', enum: ['DEBIT', 'CREDIT'] }) dr_cr: 'DEBIT' | 'CREDIT';
  @Column({ type: 'decimal', precision: 18, scale: 0 }) amount: number;
  @Column({ length: 300, nullable: true }) line_description: string;
  @Column({ type: 'uuid', nullable: true }) cost_center_id: string;
  @Column({ type: 'uuid', nullable: true }) lot_id: string;  // For inventory disposal JE lines
  @Column({ type: 'uuid', nullable: true }) partner_id: string;
}
```

---

## 11. API Endpoints

```
POST   /api/finance/journal-entries              - Create JE (DRAFT)
PUT    /api/finance/journal-entries/:id          - Update DRAFT
POST   /api/finance/journal-entries/:id/post     - DRAFT → POSTED
POST   /api/finance/journal-entries/:id/reverse  - Reverse posted
GET    /api/finance/journal-entries              - List (filter: date, account, status, stream)
GET    /api/finance/journal-entries/:id          - Detail with lines

GET    /api/finance/reports/trial-balance        - Trial balance by period
GET    /api/finance/reports/balance-sheet        - Balance sheet at date
GET    /api/finance/reports/pnl                  - P&L by period + by revenue stream (5115-5120)
GET    /api/finance/reports/general-ledger/:code - Sổ cái TK

POST   /api/finance/period/close                 - Run month-close jobs (deferred recognition + ket chuyen)
```

---

## 12. Business Rules & Validation

| Rule | Mo ta | Error khi vi pham |
|---|---|---|
| BALANCED | Tong Dr = Tong Cr trong moi JE | `JOURNAL_NOT_BALANCED` |
| NO_PAST_LOCKED | Khong post vao ky da dong so | `PERIOD_LOCKED` |
| ACTIVE_ACCOUNT | Chi post vao TK is_active=true | `ACCOUNT_INACTIVE` |
| DETAIL_ONLY | Chi post vao TK is_detail=true | `NOT_DETAIL_ACCOUNT` |
| NO_TK911 | TK 911 chi dung cho closing entries | `TK911_RESTRICTED` |
| POSITIVE_AMOUNT | Amount > 0 tren moi line | `NEGATIVE_AMOUNT` |
| COST_RECONCILE | Disposal split thoa man constraint | `COST_RECONCILE_VIOLATION` |
| CROSS_TYPE_APPROVAL | Chuyen kho cross-type can du chu ky | `CROSS_TRANSFER_NOT_APPROVED` |
| DEFERRED_BEFORE_REVENUE | Thu hoc phi / sub truoc → PHAI vao 3387 truoc | `SKIP_DEFERRED_ACCOUNT` |
| MANUFACTURER_COGS | Vua An Toan dung 6322 (SX) khong dung 6321 (mua ngoai) cho TP | `WRONG_COGS_ACCOUNT` |

---

*End of C4-ACCOUNTING-FLOW.md — Updated 2026-04-21*
