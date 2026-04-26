# C4-COA-SPEC: Chart of Accounts Specification

```
Status: DRAFT-UPDATED | Sprint: 4 | Owner: C4-FINANCE | Date: 2026-04-21
Applies to: Passion Link (LMS/Education) + Vua An Toan (F&B Manufacturing Supply)
Standards: Thong tu 200/2014/TT-BTC (large enterprise) + TT 133/2016/TT-BTC (SME)
```

---

## 1. Tong Quan He Thong Tai Khoan

### 1.1 TT 200 vs TT 133 — Context Cho Tung Business Unit

| Tieu chi | TT 200 (Passion Link) | TT 133 (Vua An Toan SME) |
|---|---|---|
| Quy mo doanh nghiep | Lon / vua (LMS + training school) | Vua / nho (F&B manufacturing supply) |
| So tai khoan | Day du 4-5 digit, phan tach tung revenue stream | Don gian hoa, gop nhom |
| Bao cao tai chinh | BCTC day du + thuyet minh (nha dau tu) | Don gian hoa (thue + ngan hang) |
| Ke toan thue | Phan tach chi tiet (6 revenue streams) | Gop nho hon |
| Ap dung tu | 2015 | 2017 |
| Revenue account | 5115-5120 (6 streams rieng biet) | 5111-5116 (don gian) |

**Luu y cho LMS (Passion Link)**: TT 200 ap dung de co the phan tach DT theo 6 revenue stream, phat hanh BCTC dua nha dau tu / doi tac ERP. Phan TT 133 chi dung tham chieu cheo cho Vua An Toan.

---

## 2. Cau Truc Tai Khoan Toan Bo

### LOAI 1 - TAI SAN NGAN HAN

| Ma TK | Ten Tai Khoan | Cap | Ghi chu |
|---|---|---|---|
| **111** | **Tien mat** | 1 | Cash on hand |
| 1111 | Tien Viet Nam | 2 | VND cash |
| 1112 | Ngoai te | 2 | USD/EUR cash |
| 1113 | Vang, bac, da quy | 2 | Precious metals |
| **112** | **Tien gui ngan hang** | 1 | Bank deposits |
| 1121 | Tien gui VND | 2 | VND bank account |
| 1122 | Tien gui ngoai te | 2 | Foreign currency account |
| **113** | **Tien dang chuyen** | 1 | Cash in transit |
| **121** | **Chung khoan kinh doanh** | 1 | Trading securities |
| **128** | **Dau tu ngan han** | 1 | Short-term investments |
| **131** | **Phai thu cua khach hang** | 1 | Accounts receivable |
| 1311 | Phai thu KH noi dia | 2 | Domestic customers |
| 1312 | Phai thu KH xuat khau | 2 | Export customers |
| 1313 | Phai thu hoc phi (LMS) | 2 | Tuition receivable - Passion Link |
| 1314 | Phai thu hang cung cap (VAT) | 2 | Supply receivable - Vua An Toan |
| **133** | **Thue GTGT duoc khau tru** | 1 | Deductible VAT input |
| 1331 | Thue GTGT hang hoa, dich vu mua vao | 2 | VAT on purchases |
| 1332 | Thue GTGT TSCĐ | 2 | VAT on fixed assets |
| **136** | **Phai thu noi bo** | 1 | Intercompany receivables |
| **138** | **Phai thu khac** | 1 | Other receivables |
| 1381 | Tai san thieu cho xuyen ly | 2 | Shortage pending investigation |
| 1388 | Phai thu khac | 2 | Other misc receivables |
| **141** | **Tam ung** | 1 | Staff advances |
| **151** | **Hang mua dang di duong** | 1 | Goods in transit |
| **152** | **Nguyen lieu, vat lieu** | 1 | Raw materials |
| 1521 | Nguyen vat lieu chinh (SX) | 2 | Main raw materials — Production |
| 1522 | Vat lieu phu (SX) | 2 | Subsidiary materials |
| 1523 | Nhien lieu | 2 | Fuel |
| 1524 | Phu tung thay the | 2 | Spare parts |
| 1525 | Vat lieu xay dung | 2 | Construction materials |
| 1526 | NVL dao tao (LMS general) | 2 | Training materials - Passion Link |
| **152.BTP** | **Ban thanh pham dao tao** | 2 | **[KEY] NVL da so che cho buoi hoc — kho TRAINING rieng biet. Dung cho tat ca 5 disposal types. Tach biet khoi 156 (hang hoa ban) va 152.1521 (NVL SX)** |
| **153** | **Cong cu, dung cu** | 1 | Tools and instruments |
| **154** | **Chi phi SXKD do dang** | 1 | Work-in-process (WIP) |
| 1541 | Chi phi NVL truc tiep | 2 | Direct material costs |
| 1542 | Chi phi nhan cong truc tiep | 2 | Direct labor costs |
| 1543 | Chi phi may thi cong | 2 | Equipment costs |
| 1544 | Chi phi SX chung | 2 | Manufacturing overhead |
| **155** | **Thanh pham** | 1 | Finished goods (production output — Vua An Toan) |
| **156** | **Hang hoa** | 1 | Merchandise inventory (mua vao ban ra) |
| 1561 | Gia mua hang hoa | 2 | Purchase cost of goods |
| 1562 | Chi phi mua hang | 2 | Purchasing costs |
| **157** | **Hang gui di ban** | 1 | Consignment goods |
| **158** | **Hang hoa kho bao thue** | 1 | Bonded warehouse |

### LOAI 2 - TAI SAN DAI HAN

| Ma TK | Ten Tai Khoan | Cap | Ghi chu |
|---|---|---|---|
| **211** | **TSCĐ huu hinh** | 1 | Tangible fixed assets |
| 2111 | Nha cua, vat kien truc | 2 | Buildings |
| 2112 | May moc, thiet bi | 2 | Machinery |
| 2113 | Phuong tien van tai | 2 | Vehicles |
| 2114 | Thiet bi van phong | 2 | Office equipment |
| 2115 | TSCĐ khac | 2 | Other fixed assets |
| **212** | **TSCĐ thue tai chinh** | 1 | Finance lease assets |
| **213** | **TSCĐ vo hinh** | 1 | Intangible fixed assets |
| 2131 | Quyen su dung dat | 2 | Land use rights |
| 2132 | Quyen phat hanh | 2 | Publishing rights |
| 2133 | Ban quyen, bang sang che | 2 | Patents/copyrights |
| 2134 | Nhan hieu hang hoa | 2 | Trademarks |
| 2135 | Phan mem may tinh | 2 | Computer software (incl. ERP Wecha) |
| 2136 | Giay phep va gian phep | 2 | Licenses |
| **214** | **Hao mon luy ke TSCĐ** | 1 | Accumulated depreciation |
| 2141 | Hao mon TSCĐ huu hinh | 2 | |
| 2142 | Hao mon TSCĐ thue TC | 2 | |
| 2143 | Hao mon TSCĐ vo hinh | 2 | |
| **242** | **Chi phi tra truoc** | 1 | Prepaid expenses |
| **244** | **Coc, ky quy** | 1 | Deposits and collateral |

### LOAI 3 - NO PHAI TRA

| Ma TK | Ten Tai Khoan | Cap | Ghi chu |
|---|---|---|---|
| **311** | **Vay ngan han** | 1 | Short-term borrowings |
| **331** | **Phai tra cho nguoi ban** | 1 | Accounts payable |
| 3311 | Phai tra NCC hang hoa | 2 | Goods/raw material suppliers |
| 3312 | Phai tra NCC dich vu | 2 | Service suppliers |
| 3313 | Phai tra NCC ngoai nuoc | 2 | Foreign suppliers |
| **333** | **Thue va cac khoan phai nop NN** | 1 | Taxes payable |
| 3331 | Thue GTGT phai nop | 2 | VAT payable |
| 33311 | Thue GTGT hang ban noi dia | 3 | Domestic VAT |
| 33312 | Thue GTGT hang nhap khau | 3 | Import VAT |
| 3334 | Thue TNDN | 2 | Corporate income tax |
| 3335 | Thue thu nhap ca nhan | 2 | Personal income tax |
| 3338 | Cac loai thue khac | 2 | Other taxes |
| **334** | **Phai tra nguoi lao dong** | 1 | Employee payables |
| 3341 | Phai tra luong cong nhan vien | 2 | Salary payable |
| **335** | **Chi phi phai tra** | 1 | Accrued expenses |
| **338** | **Phai tra, phai nop khac** | 1 | Other payables |
| 3382 | Kinh phi cong doan | 2 | Trade union fee (2%) |
| 3383 | Bao hiem xa hoi | 2 | Social insurance (17.5%) |
| 3384 | Bao hiem y te | 2 | Health insurance (3%) |
| **3387** | **Doanh thu chua thuc hien (Deferred Revenue)** | 1 | Unearned revenue — KEY account cho Passion Link |
| **3387.1** | **DT hoc phi chua thuc hien** | 2 | **[KEY] Unearned tuition revenue** — Hoc phi thu truoc khi khoa hoc bat dau hoac khi dich vu chua duoc phan phat day du. Credit khi nhan tien, Debit khi ghi nhan DT hang thang (→ 5115). |
| **3387.2** | **DT ERP subscription chua thuc hien** | 2 | **[KEY] Unearned ERP subscription** — Phi ERP Wecha thu truoc theo nam / quy. Pro-rata hang thang sang 5118. Vi du: KH tra 12 thang = 1 lan → ghi 3387.2, phan bo 1/12 moi thang sang 5118. |
| 3387.3 | DT dich vu khac chua TH | 2 | Unearned other service revenue (Marketing Service, Ops Support) |
| 3388 | Phai tra, phai nop khac | 2 | Other payables |
| **341** | **Vay va no thue tai chinh** | 1 | Long-term debt |
| **352** | **Du phong phai tra** | 1 | Provisions |
| **353** | **Quy khen thuong, phuc loi** | 1 | Bonus and welfare funds |

### LOAI 4 - VON CHU SO HUU

| Ma TK | Ten Tai Khoan | Cap | Ghi chu |
|---|---|---|---|
| **411** | **Von gop cua chu so huu** | 1 | Owner's contributed capital |
| **421** | **Loi nhuan sau thue chua phan phoi** | 1 | Retained earnings |
| 4211 | LNST nam truoc | 2 | |
| 4212 | LNST nam nay | 2 | |

### LOAI 5 - DOANH THU — 6 REVENUE STREAMS PASSION LINK + VUA AN TOAN

> **Cap nhat quan trong**: 6 revenue stream co tai khoan rieng biet de tracking P&L per stream.

| Ma TK | Ten Tai Khoan | Cap | Business Unit | Mo ta Chi Tiet |
|---|---|---|---|---|
| **511** | **Doanh thu ban hang va cung cap DV** | 1 | Both | |
| 5111 | DT ban hang hoa (general) | 2 | Both | Hang hoa thuong mai khong thuoc cac stream rieng |
| 5112 | DT ban thanh pham | 2 | Supply | Thanh pham SX Vua An Toan ban ra |
| 5113 | DT cung cap dich vu (general) | 2 | Both | |
| **5115** | **DT hoc phi (Incubator / LMS)** | 2 | LMS | **[Stream 1 — Passion Link]** Hoc phi cac khoa incubator / dao tao. Ghi nhan sau khi phan bo tu 3387.1. ~30M VND per cohort (base tier). Mien VAT (Nghi dinh 123). |
| **5116** | **DT hang cung cap nguyen lieu** | 2 | Supply | **[Stream 2 — recurring]** DT ban nguyen lieu Vua An Toan cho alumni / doi tac. Margin 40-60% (NHA SAN XUAT). Tier PA-B/C/D. Ghi nhan khi confirmed delivery. |
| **5117** | **DT Marketing Service** | 2 | LMS | **[Stream 3 — retainer]** Phi dich vu marketing retainer cho doi tac, cua hang, alumni business. Thu theo thang / quy. |
| **5118** | **DT ERP Wecha License** | 2 | LMS | **[Stream 4 — subscription]** Phi ERP subscription hang thang/nam. Ghi nhan pro-rata tu 3387.2. |
| **5119** | **DT Ops Support** | 2 | LMS | **[Stream 5 — tier subscription]** Phi ho tro van hanh (tier: Basic / Standard / Premium). |
| **5120** | **DT Equipment / May moc** | 2 | LMS | **[Stream 6 — one-time]** DT ban / cho thue may moc, thiet bi. Ghi nhan khi giao hang + xac nhan. |
| **515** | **Doanh thu hoat dong tai chinh** | 1 | Both | |
| 5151 | Lai tien gui | 2 | | |
| 5152 | Lai cho vay | 2 | | |
| 5153 | Lai ty gia hoi doai | 2 | | |
| **521** | **Cac khoan giam tru DT** | 1 | Both | |
| 5211 | Chiet khau thuong mai | 2 | | |
| 5212 | Hang ban bi tra lai | 2 | | |
| 5213 | Giam gia hang ban | 2 | | |

**LTV per alumni (Base tier)**: ~888M VND / 10 nam
```
Phan ra theo stream:
  5115 Hoc phi:           30M (one-time cohort, Year 1)
  5116 Supply recurring:  ~60M/nam x 10 nam = 600M
  5118 ERP license:       ~6M/nam x 10 nam  = 60M
  5117 Marketing service: ~10M/nam x 5 nam  = 50M
  5119 Ops support:       ~5M/nam x 10 nam  = 50M
  5120 Equipment:         ~50M (one-time, Year 2-3)
  ─────────────────────────────────────────────────
  Tong LTV Base:          ~840M (~ = 888M target)
```

### LOAI 6 - CHI PHI SXKD

| Ma TK | Ten Tai Khoan | Cap | Ghi chu |
|---|---|---|---|
| **621** | **Chi phi NVL truc tiep** | 1 | Direct material — Vua An Toan SX |
| **622** | **Chi phi nhan cong truc tiep** | 1 | Direct labor |
| **627** | **Chi phi san xuat chung** | 1 | Manufacturing overhead |
| 6271 | Chi phi nhan vien phan xuong | 2 | |
| 6272 | Chi phi nguyen vat lieu | 2 | |
| 6273 | Chi phi cong cu san xuat | 2 | |
| 6274 | Chi phi khau hao TSCĐ | 2 | |
| 6277 | Chi phi dich vu mua ngoai | 2 | |
| 6278 | Chi phi bang tien khac | 2 | |
| **631** | **Gia thanh san xuat** | 1 | Production cost (periodic) |
| **632** | **Gia von hang ban (COGS)** | 1 | COGS — Vua An Toan NHA SAN XUAT |
| 6321 | GVHB hang hoa (mua ngoai) | 2 | COGS merchandise purchased externally |
| 6322 | GVHB thanh pham (tu SX) | 2 | COGS finished goods from own production |
| 6323 | GVHB dich vu | 2 | COGS services |
| 6324 | GVHB hoc phi (cost of delivery) | 2 | Course delivery costs — LMS |
| **635** | **Chi phi hoat dong tai chinh** | 1 | Financial expenses |
| **641** | **Chi phi ban hang** | 1 | Selling expenses |
| 6411 | Chi phi nhan vien ban hang | 2 | |
| 6412 | Chi phi vat lieu, bao bi | 2 | |
| 6415 | Chi phi bao hanh | 2 | |
| 6416 | Chi phi marketing | 2 | Marketing — includes disposal marketing cost |
| 6417 | Chi phi van chuyen hang ban | 2 | |
| 6418 | Chi phi dich vu mua ngoai | 2 | |
| 6419 | Chi phi bang tien khac | 2 | |
| **642** | **Chi phi quan ly doanh nghiep** | 1 | General & Admin |
| 6421 | Chi phi nhan vien quan ly | 2 | |
| 6422 | Chi phi vat lieu quan ly | 2 | |
| 6424 | Chi phi khau hao TSCĐ | 2 | |
| 6425 | Thue, phi, le phi | 2 | |
| 6427 | Chi phi dich vu mua ngoai | 2 | |
| 6428 | **Chi phi phuc loi nhan su** | 2 | **Staff welfare — STAFF_CONSUMPTION disposal type** |
| 6429 | **Chi phi dao tao** | 2 | **Training expense — WASTE_EXPIRED, STUDENT_TAKEHOME, WORKSHOP_TASTING (phan 20%)** |

### LOAI 7, 8, 9

| Ma TK | Ten Tai Khoan | Cap | Ghi chu |
|---|---|---|---|
| **711** | **Thu nhap khac** | 1 | Other income |
| 7111 | Thu tu nhuong ban TSCĐ | 2 | |
| 7115 | Thu khac | 2 | |
| **811** | **Chi phi khac** | 1 | Other expenses |
| 8114 | Chi phi phat sinh tu hang ton kho hong | 2 | Inventory write-off (WASTE_EXPIRED phan ngoai TRAINING context) |
| **821** | **Chi phi thue thu nhap doanh nghiep** | 1 | CIT |
| 8211 | Chi phi thue TNDN hien hanh | 2 | |
| 8212 | Chi phi thue TNDN hoan lai | 2 | |
| **911** | **Xac dinh ket qua kinh doanh** | 1 | P&L closing |

---

## 3. Accounts Schema — cost_center_id Column

`cost_center_id` trong bang `accounts` link den warehouse hierarchy C4 Finance:

```typescript
@Entity('accounts')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 20, unique: true })
  code: string;                    // '131', '1311', '152.BTP', '5115', etc.

  @Column({ length: 255 })
  name_vi: string;

  @Column({ length: 255, nullable: true })
  name_en: string;

  @Column({ type: 'int' })
  level: number;                   // 1, 2, 3, 4

  @Column({ length: 20, nullable: true })
  parent_code: string;

  @Column({
    type: 'enum',
    enum: ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE', 'OTHER_INCOME', 'OTHER_EXPENSE', 'CLOSING'],
  })
  account_type: AccountType;

  @Column({ type: 'enum', enum: ['DEBIT', 'CREDIT'] })
  normal_balance: 'DEBIT' | 'CREDIT';

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: false })
  is_detail: boolean;              // true = posting account, false = header only

  @Column({ type: 'enum', enum: ['TT200', 'TT133', 'BOTH'], default: 'BOTH' })
  standard: AccountingStandard;

  @Column({ length: 50, nullable: true })
  business_unit: string;           // 'LMS', 'SUPPLY', 'ALL'

  // NEW: cost_center_id link den warehouse cost center
  @Column({ type: 'uuid', nullable: true })
  cost_center_id: string;          // Link to warehouse/cost_center trong hierarchy:
                                   // FACTORY branch → PRODUCTION kho (TK 621/622/627)
                                   // FACTORY branch → SALES kho (TK 156, 5116)
                                   // STORE branch → SALES kho (TK 156)
                                   // STORE branch → TRAINING kho (TK 152.BTP, 5115)
                                   // null = shared / all branches

  @Column({ length: 500, nullable: true })
  description: string;

  @Column({ type: 'uuid', nullable: true })
  tenant_id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

**cost_center_id per warehouse type:**
```
FACTORY branch:
  PRODUCTION warehouse → cost_center: CC-OPS-VAT (TK 621, 622, 627, 154, 155)
  SALES warehouse      → cost_center: CC-SALES-VAT (TK 156, 5112, 5116, 632)

STORE branch:
  SALES warehouse      → cost_center: CC-SALES-VAT (TK 156, 5111, 5116, 6321)
  TRAINING warehouse   → cost_center: CC-EDU-PL (TK 152.BTP, 5115, 6324, 6429)
```

---

## 4. Tai Khoan Dac Thu Theo Business

### 4.1 Passion Link (LMS / Giao duc) — TT 200

| Ma TK | Mo ta | Ly do | Revenue Stream |
|---|---|---|---|
| 1313 | Phai thu hoc phi | Theo doi cong no hoc vien | Stream 1 |
| 152.BTP | Ban thanh pham dao tao | Kho TRAINING, nguyen lieu da so che | Disposal |
| 3387.1 | DT hoc phi chua TH | Upfront tuition — deferred | Stream 1 |
| 3387.2 | DT ERP subscription chua TH | ERP license thu truoc | Stream 4 |
| 3387.3 | DT dich vu khac chua TH | Marketing service, Ops support tra truoc | Stream 3, 5 |
| 5115 | DT hoc phi | Incubator cohort, ~30M/cohort | Stream 1 |
| 5116 | DT hang cung cap | Supply alumni recurring | Stream 2 |
| 5117 | DT Marketing Service | Marketing retainer | Stream 3 |
| 5118 | DT ERP Wecha License | Subscription monthly/annual | Stream 4 |
| 5119 | DT Ops Support | Tier subscription | Stream 5 |
| 5120 | DT Equipment / May moc | One-time equipment | Stream 6 |
| 6324 | Chi phi giao dao tao | Cost to deliver course | Stream 1 |
| 6429 | CP dao tao | Disposal training expense | Disposal |

### 4.2 Vua An Toan (F&B Manufacturing — NHA SAN XUAT) — TT 133

> Vua An Toan la NHA SAN XUAT (khong phai nha phan phoi). COGS = chi phi san xuat thuc te, KHONG phai gia mua. Margin 40-60%.

| Ma TK | Mo ta | Ly do |
|---|---|---|
| 1314 | Phai thu hang cung cap | KH theo tung tier PA-B/C/D |
| 154 | Chi phi SXKD do dang (WIP) | San xuat noi bo |
| 155 | Thanh pham | Output tu day chuyen san xuat |
| 5112 | DT ban thanh pham | Thanh pham SX ban ra (tier pricing) |
| 5116 | DT hang cung cap | Alumni supply recurring (co the la 5112 hoac 5116 tuy nghiep vu) |
| 621 | CP NVL truc tiep | Nguyen vat lieu dua vao SX |
| 622 | CP nhan cong truc tiep | Luong cong nhan SX |
| 627 | CP san xuat chung | Overhead phan xuong |
| 6321 | GVHB hang hoa mua ngoai | Neu mua ngoai de ban lai (khong SX) |
| 6322 | GVHB thanh pham tu SX | COGS cua thanh pham tu day chuyen noi bo |
| 8114 | CP hang hong / het han | Write-off — outside training context |

---

## 5. Tai Khoan 3387: Unearned Revenue — Chi Tiet

### 5.1 3387.1 — Unearned Tuition Revenue (Hoc Phi Nhan Truoc)

```
Su dung khi: Thu hoc phi truoc khi khoa hoc bat dau hoac truoc khi cung cap xong dich vu.
Ghi Co khi: Nhan tien hoc phi (Dr 112 / Cr 3387.1)
Ghi No khi: Hang thang chuyen sang DT (Dr 3387.1 / Cr 5115) theo pro-rata days
Chuyen het khi: Khoa hoc ket thuc — so du 3387.1 = 0

Tinh huong kho: Hoc vien boi hoc → xu ly theo refund policy:
  - Ghi No 3387.1 (phan chua phan bo) / Cr 112 (hoan)
  - Phan da phan bo vao 5115 → khong hoan
```

### 5.2 3387.2 — Unearned ERP Subscription (ERP License Thu Truoc)

```
Su dung khi: KH tra phi ERP Wecha theo nam / quy, chua di qua het ky.
Ghi Co khi: Nhan phi ERP (Dr 112 / Cr 3387.2)
Ghi No khi: Hang thang chuyen 1/12 (hoac 1/3 neu quy) sang 5118

Vi du: KH tra 12 thang ERP = 72,000,000 VND (6M/thang)
  Nhan tien: Dr 112 72,000,000 / Cr 3387.2 72,000,000
  Thang 1:   Dr 3387.2 6,000,000 / Cr 5118 6,000,000
  ...thang 12: 3387.2 ve 0

Huy subscribe: Hoan phan chua dung (Dr 3387.2 / Cr 112)
              Phan da dung → giu trong 5118
```

### 5.3 3387.3 — DT Dich Vu Khac Chua TH

```
Ap dung cho: Marketing Service retainer, Ops Support tra truoc, Equipment deposit
Xu ly: Tuong tu 3387.1 va 3387.2 — pro-rata theo thoi gian hoc vu / contract
```

---

## 6. Quy Uoc Danh So Sub-Account

```
[TK cap 1][TK cap 2][Ma chi nhanh/phong ban][So thu tu]
```

Vi du:
```
5115-HN  = DT hoc phi chi nhanh Ha Noi
5115-HCM = DT hoc phi chi nhanh Ho Chi Minh
5116-B   = DT supply tier PA-B
5116-C   = DT supply tier PA-C
1121-VCB = Tien gui Vietcombank
1121-TCB = Tien gui Techcombank
6429-HN  = CP dao tao chi nhanh Ha Noi
```

---

## 7. Database Schema

### Table: `accounts` (See Section 3 for full schema with cost_center_id)

### Table: `account_mapping_rules`

```typescript
@Entity('account_mapping_rules')
export class AccountMappingRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  transaction_type: string;   // 'SALES_INVOICE', 'TUITION_RECEIPT', 'DISPOSAL_WASTE_EXPIRED', etc.

  @Column({ length: 20 })
  debit_account: string;

  @Column({ length: 20 })
  credit_account: string;

  @Column({ length: 20, nullable: true })
  debit_account_secondary: string;  // For split entries (STUDENT_TAKEHOME, WORKSHOP_TASTING)

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  secondary_split_pct: number;      // e.g. 0.5 for 50/50 split

  @Column({ length: 200, nullable: true })
  description: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ length: 50, nullable: true })
  business_unit: string;
}
```

**Mapping rules seed — disposal types:**
```
DISPOSAL_WASTE_EXPIRED     → Dr 6429     / Cr 152.BTP
DISPOSAL_STAFF_CONSUMPTION → Dr 6428     / Cr 152.BTP
DISPOSAL_STUDENT_TAKEHOME  → Dr 6429+6416 (50/50) / Cr 152.BTP
DISPOSAL_CUSTOMER_SAMPLING → Dr 6416     / Cr 152.BTP  [+ Dr 6416 VAT / Cr 3331]
DISPOSAL_WORKSHOP_TASTING  → Dr 6416+6429 (80/20) / Cr 152.BTP

Revenue recognition:
TUITION_DEFERRED_RECEIVE   → Dr 112     / Cr 3387.1
TUITION_RECOGNIZE_MONTHLY  → Dr 3387.1  / Cr 5115
ERP_SUBSCRIPTION_RECEIVE   → Dr 112     / Cr 3387.2
ERP_SUBSCRIPTION_RECOGNIZE → Dr 3387.2  / Cr 5118

Production (Vua An Toan):
PRODUCTION_ISSUE_MATERIAL  → Dr 621     / Cr 152.1521
PRODUCTION_LABOR           → Dr 622     / Cr 3341
PRODUCTION_OVERHEAD        → Dr 627     / Cr 334/214/112
PRODUCTION_WIP_COMPLETE    → Dr 155     / Cr 154
PRODUCTION_SALE_COGS       → Dr 632.6322/ Cr 155
```

---

## 8. TT 200 vs TT 133 — Context Cho Training / LMS

| Khoan muc | TT 200 (Passion Link) | TT 133 (Vua An Toan) | Ghi chu |
|---|---|---|---|
| Doanh thu hoc phi | 5115 rieng biet | Gop vao 5113 | TT 200 cho phan tach stream |
| DT ERP, Marketing, Ops | 5117-5120 rieng | Gop vao 5113 | 6 streams can tach |
| Deferred revenue | 3387.1, 3387.2, 3387.3 | 3387 gop | TT 200 chi tiet hon |
| NVL dao tao | 152.BTP rieng biet | Gop vao 152 | Chuyen kho can tach |
| COGS | 6322 (tu SX), 6321 (mua ngoai) | 6321 gop | Manufacturer PHAI tach |
| Phai thu hoc phi | 1313 rieng | 131 gop | Follow-up aging |
| VAT giao duc | Mien (Nghi dinh 123) | Mien | Kiem tra tung khoa |

---

## 9. API Endpoints

```
GET    /api/finance/accounts                    - List all accounts (filterable by standard, type, BU)
GET    /api/finance/accounts/:code              - Get account detail
GET    /api/finance/accounts/:code/balance      - Get current balance
GET    /api/finance/accounts/tree               - Hierarchical tree view
POST   /api/finance/accounts                    - Create custom sub-account
PUT    /api/finance/accounts/:code              - Update account
DELETE /api/finance/accounts/:code              - Deactivate account

GET    /api/finance/accounts/standard/:std      - By TT200 or TT133
GET    /api/finance/accounts/type/:type         - By type (ASSET, REVENUE, etc.)
GET    /api/finance/accounts/stream/:stream     - By revenue stream (5115-5120)
GET    /api/finance/accounts/cost-center/:id    - By cost_center_id
```

---

## 10. Ghi Chu Quan Trong

1. **TK 3387.1 vs 3387.2**: 3387.1 cho hoc phi LMS, 3387.2 cho ERP subscription. KHONG gop chung — bao cao deferred revenue phai tach biet.

2. **152.BTP la tai khoan dac thu kho TRAINING**: Chi dung cho kho TRAINING warehouse cua STORE branch. Khong the dung 152.1521 (kho SX) hay 156 (hang hoa) de ghi xuat disposal tu kho training.

3. **5115-5120 la 6 revenue streams bat buoc tach biet**: CFO can bao cao per-stream P&L. Khong duoc gop vao 5113 (general service).

4. **cost_center_id per warehouse**: Moi warehouse co 1 cost_center_id. JE tu warehouse do mac dinh dung cost_center_id tuong ung. Override khi co ly do ro rang.

5. **TK 911**: Chi su dung trong ky ket chuyen cuoi thang/quy/nam, khong phat sinh giao dich thuong xuyen.

---

*End of C4-COA-SPEC.md — Updated 2026-04-21*
