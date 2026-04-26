# C4-SUPPLY-MARGIN: Vua An Toan Supply Tier Accounting

```
Status: DRAFT-UPDATED | Sprint: 4 | Owner: C4-FINANCE | Date: 2026-04-21
Applies to: Vua An Toan (F&B Manufacturing Supply — NHA SAN XUAT, not distributor)
Standards: TT 133/2016 (SME) + TT 200/2014 reference
Key distinction: COGS = production cost (621+622+627), NOT purchase price (PA-A)
```

---

## 1. Tong Quan Mo Hinh 4-Tier Pricing

### 1.1 Vua An Toan la Nha San Xuat — KHONG PHAI Nha Phan Phoi

```
PHÂN BIỆT QUAN TRỌNG:
┌─────────────────────────────────────────────────────────────┐
│  NHÀ PHÂN PHỐI (NOT Vua An Toan):                          │
│    Mua PA-A từ nhà máy → COGS = PA-A purchase price        │
│    Margin ~ 15-25%                                          │
│    COGS dùng TK 6321 / Cr 156                               │
├─────────────────────────────────────────────────────────────┤
│  NHÀ SẢN XUẤT (Vua An Toan — ĐÚNG):                       │
│    Tự sản xuất từ NVL thô → COGS = production cost         │
│    = Chi phí NVL (621) + Nhân công (622) + Overhead (627)  │
│    Margin 40-60%                                            │
│    COGS dùng TK 6322 / Cr 155 (từ kho thành phẩm)         │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Cau Truc Gia 4-Tier (PA-A → PA-D)

```
[Nguyen lieu tho / NVL]
        |
        | [Vua An Toan SAN XUAT]
        | Dr 621 (NVL truc tiep)
        | Dr 622 (Nhan cong SX)
        | Dr 627 (Overhead phan xuong)
        ↓
[Thanh pham — TK 155]  ← Gia thanh SX = COGS goc
        |
        |──→ PA-A: Gia xuong (Factory Direct) → Dung lam gia tham chieu noi bo
        |           KH PA-A: Dai ly doc quyen / hop dong dac biet
        |
        |──→ PA-B: Gia ban buon (Wholesale)
        |           KH: Dai ly lon, phan phoi khu vuc
        |
        |──→ PA-C: Gia ban le doi tac (Retail Partner)
        |           KH: Dai ly nho, cua hang ban le, alumni co cua hang
        |
        └──→ PA-D: Gia ban le cuoi (End Customer)
                    KH: Nguoi dung cuoi, ban le truc tiep
```

### 1.3 Bang Gia Tier — Vi Du SKU (So sanh Nha SX vs Nha PP)

| SKU | Ten San Pham | Production Cost (COGS) | PA-A | PA-B | PA-C | PA-D |
|---|---|---|---|---|---|---|
| VAT-001 | Bao tay nitrile M (box 100c) | 38,000 | 55,000 | 75,000 | 85,000 | 110,000 |
| VAT-002 | Khan khu trung 70% (goi 50c) | 14,000 | 25,000 | 38,000 | 45,000 | 60,000 |
| VAT-003 | Khau trang 3 lop (hop 50c) | 11,000 | 20,000 | 30,000 | 36,000 | 50,000 |
| VAT-004 | Nuoc rua tay 500ml | 16,000 | 28,000 | 42,000 | 50,000 | 65,000 |

### 1.4 Margin % Per Tier — Manufacturer Margin

| Tier | Ten | Production COGS (vi du VAT-001) | Gia Ban | Margin | % |
|---|---|---|---|---|---|
| PA-A | Factory Direct | 38,000 | 55,000 | 17,000 | 30.9% |
| PA-B | Wholesale | 38,000 | 75,000 | 37,000 | 49.3% |
| PA-C | Retail Partner | 38,000 | 85,000 | 47,000 | 55.3% |
| PA-D | End Customer | 38,000 | 110,000 | 72,000 | 65.5% |

```
Manufacturer avg margin range: 40-60% (vs distributor 15-25%)
COGS = production cost per unit, KHONG phai PA-A price
```

---

## 2. Production Cost Flow — COGS Calculation

### 2.1 Thanh Phan Chi Phi San Xuat (COGS Components)

```
PRODUCTION COST per unit =
    Direct Material Cost    (TK 621 / NVL thô vào SX)
  + Direct Labor Cost       (TK 622 / Nhân công trực tiếp)
  + Manufacturing Overhead  (TK 627 / Khấu hao máy, quản lý phân xưởng, utilities)
  ─────────────────────────────────────────────────────
  = Total Production Cost → nhập TK 154 (WIP) → TK 155 (Thành phẩm)

Lưu ý:
  - PA-A = gia tham chieu khi muon biet gia thi truong NVL, KHONG phai COGS
  - Inbound freight cho NVL → phan bo vao gia von NVL (Dr 621 / Cr 152 + freight)
  - Storage finished goods → co the tinh them chi phi luu kho vao COGS hoac la CP khac
```

### 2.2 Production Cost Journal Flow

```
[Buoc 1: Xuat NVL vao SX]
Dr 621  Chi phi NVL truc tiep   [nvl_cost]
  Cr 152.1521  NVL chinh            [nvl_cost]

[Buoc 2: Nhan cong SX]
Dr 622  Chi phi nhan cong TT    [labor_cost]
  Cr 3341  Phai tra luong NLD       [labor_cost]

[Buoc 3: Chi phi SX chung (overhead)]
Dr 627  Chi phi SX chung        [overhead]
  Cr 214   Khau hao TSCĐ may moc   [depreciation]
  Cr 3341  Luong quan ly PX         [mgmt_labor]
  Cr 112   Chi phi tien mat PX      [cash_costs]
  Cr 152   NVL phu, nhien lieu      [supplies]

[Buoc 4: Ket chuyen vao WIP]
Dr 154  Chi phi SXKD do dang   [nvl + labor + overhead]
  Cr 621                            [nvl_cost]
  Cr 622                            [labor_cost]
  Cr 627                            [overhead]

[Buoc 5: Nhap kho thanh pham]
Dr 155  Thanh pham              [total_production_cost]
  Cr 154  WIP                       [total_production_cost]

[Buoc 6: Xuat ban — ghi COGS tu TK 155]
Dr 632.6322  GVHB thanh pham tu SX  [production_cost * qty_sold]
  Cr 155     Thanh pham                 [production_cost * qty_sold]
```

### 2.3 Standard vs Actual Costing

```
De don gian hoa (Vua An Toan SME — TT 133):
  Su dung STANDARD COST per SKU per batch

  Thang → cuoi thang tinh actual cost → cap nhat standard
  Chenh lech (variance):
    Dr/Cr 632  (phan bo variance vao COGS thang do)

Vi du: Standard 38,000/hop, thuc te 40,000/hop (NVL tang gia)
  Batch 1,000 hop:
    Standard COGS: 38,000,000
    Actual COGS:   40,000,000
    Variance:       2,000,000 → Dr 632 / Cr 154 (variance adjustment)
```

---

## 3. COGS Calculation Per SKU Per Tier

### 3.1 Margin Calculation

| Chi tieu | Cong thuc | Vi du (VAT-001 — PA-B) |
|---|---|---|
| **Revenue** | Gia ban x So luong | 75,000 x 1,000 = 75,000,000 |
| **COGS (SX)** | Production cost x So luong | 38,000 x 1,000 = 38,000,000 |
| **Gross Profit** | Revenue - COGS | 37,000,000 |
| **Gross Margin %** | GP / Revenue * 100 | 49.3% |
| **Selling Cost Alloc** | ~5% Revenue estimate | 3,750,000 |
| **Admin Cost Alloc** | ~3% Revenue estimate | 2,250,000 |
| **Net Margin** | GP - Selling - Admin | ~31,000,000 |
| **Net Margin %** | NM / Revenue * 100 | ~41% |

---

## 4. Monthly Margin Report Structure

### 4.1 Bao Cao Bien Lai Gop Hang Thang

```
BAO CAO BIEN LAI GOP — VUA AN TOAN (NHA SAN XUAT)
Thang: 04/2026 | Chi nhanh: Toan quoc | In ngay: 21/04/2026

=============================================================================
DOANH THU THEO SKU X TIER
=============================================================================
| SKU     | Ten SP          | TIER | SL  | Gia ban  | Doanh thu  | COGS SX  | Bien lai  | BL%   |
|---------|-----------------|------|-----|----------|------------|----------|-----------|-------|
| VAT-001 | Bao tay nitrile | PA-B | 5K  | 75,000   | 375,000K   | 190,000K | 185,000K  | 49.3% |
| VAT-001 | Bao tay nitrile | PA-C | 2K  | 85,000   | 170,000K   |  76,000K |  94,000K  | 55.3% |
| VAT-001 | Bao tay nitrile | PA-D | 500 | 110,000  |  55,000K   |  19,000K |  36,000K  | 65.5% |
| VAT-002 | Khan khu trung  | PA-B | 3K  | 38,000   | 114,000K   |  42,000K |  72,000K  | 63.2% |
|---------|-----------------|------|-----|----------|------------|----------|-----------|-------|
| TONG    |                 | ALL  |     |          | 714,000K   | 327,000K | 387,000K  | 54.2% |

NOTE: COGS = production cost (TK 6322), KHONG phai gia mua PA-A
```

---

## 5. Alumni Supply Subscription — Revenue Recognition

### 5.1 Nguyen Tac Ghi Nhan DT Alumni Supply

```
DT DUOC ghi nhan khi: Giao hang + Xac nhan nhan hang (Delivery Confirmed)
KHONG ghi nhan khi:   Alumni dat hang / PO placed
KHONG ghi nhan khi:   Xuat kho (chua den tay alumni)

Dac biet cho alumni (khach hang tu LMS):
  - Lan dat hang dau tien sau khoa hoc → co the co discount uu dai
  - Recurring monthly order → auto SO generation
  - Revenue ghi nhan tren confirmation, KHONG tren order date
```

### 5.2 Recurring Order Automation

```typescript
interface AlumniRecurringOrder {
  order_id: string;
  customer_id: string;            // Alumni customer
  alumni_graduation_date: Date;   // Ngay tot nghiep (for LTV tracking)
  tier: 'PA_B' | 'PA_C' | 'PA_D';
  delivery_date: Date;
  confirmation_date: Date;        // Alumni confirm nhan hang
  auto_confirm_after_days: 3;     // Auto-confirm sau 3 ngay khong co khieu nai
  revenue_recognition_date: Date; // = confirmation_date (or auto-confirm)
  status: 'PENDING_CONFIRM' | 'REVENUE_RECOGNIZED';

  // LTV tracking
  months_since_graduation: number; // De tinh LTV progress
  cumulative_supply_revenue: number; // Tong DT supply tu alumni nay
}
```

---

## 6. Journal Entries — Supply Chain

### 6.1 Order Placed — No Journal Entry

```
[Tao SO — chi ghi commitment, KHONG but toan]
// Phat sinh but toan chi khi giao hang xac nhan
// Ly do: chua chuyen giao quyen so huu
```

### 6.2 Production & Finished Goods Receipt

```
[Thanh pham nhap kho tu SX — xem Section 2.2 day du]
Dr 155  Thanh pham    [production_cost]
  Cr 154  WIP             [production_cost]
```

### 6.3 Sales Invoice (Xuat Hoa Don — Tu Thanh Pham SX)

```
Vi du: Ban 500 hop PA-B, gia 75,000/hop
  DT = 37,500,000 (excl. VAT)
  VAT 10% = 3,750,000
  COGS (SX) = 500 * 38,000 = 19,000,000

[Ghi nhan DT ban hang — TK 5116 cho alumni supply]
Dr 131  Phai thu KH (dai ly / alumni)  41,250,000
  Cr 5116  DT hang cung cap              37,500,000
  Cr 3331  Thue GTGT dau ra               3,750,000

[Ghi nhan COGS — TU TK 155, dung 6322 (khong phai 6321)]
Dr 632.6322  GVHB thanh pham tu SX     19,000,000
  Cr 155     Thanh pham                    19,000,000
```

### 6.4 Return / Credit Note (Hang Tra Ve)

```
[Reverse DT va VAT]
Dr 5212  Hang ban bi tra lai    7,500,000
Dr 3331  Thue GTGT dau ra         750,000
  Cr 131   Phai thu KH              8,250,000

[Nhap lai kho thanh pham]
Dr 155   Thanh pham             3,800,000  (production cost, khong phai gia ban)
  Cr 632.6322  GVHB                3,800,000

[Neu hang bi hong sau khi tra ve]
Dr 632.6322  GVHB hang hong      3,800,000
  Cr 155     Thanh pham              3,800,000
```

### 6.5 Thu Tien KH / Thanh Toan NCC

```
Dr 112  Tien gui ngan hang   41,250,000
  Cr 131  Phai thu KH            41,250,000

Dr 331  Phai tra NCC         [tong thanh toan]
  Cr 112  Tien gui ngan hang     [tong thanh toan]
```

---

## 7. Supply Revenue vs Customer Payment Timing

### 7.1 Timing Mismatch

```
T0:   Dat hang tu NCC → Khong JE
T+7:  NVL ve kho → Dr 152 / Cr 331
T+14: SX xong → Dr 155 / Cr 154
T+17: Xuat kho ban, giao hang → Dr 131 / Cr 5116, Dr 6322 / Cr 155
T+20: Alumni confirm nhan → Revenue confirmed
T+40: Thanh toan NCC → Dr 331 / Cr 112
T+50: Alumni thanh toan (net 30 tu ngay giao) → Dr 112 / Cr 131

Working Capital Gap: T+40 (tra NCC) - T+50 (thu KH) = -10 ngay (OK)
vs. Nha Phan Phoi: gap co the lon hon vi mua truoc ban sau lau hon
```

### 7.2 Cash Flow Monitor

```
Key metrics:
  DSO (Days Sales Outstanding): So ngay trung binh thu cong no KH supply
  DPO (Days Payable Outstanding): So ngay trung binh tra NCC NVL
  Cash Conversion Cycle = DSO + SX_cycle - DPO
  Target: CCC < 30 ngay

Bao cao hang tuan:
  - AR due this week (phai thu alumni den han)
  - AP due this week (phai tra NCC NVL den han)
  - Cash position projection
```

---

## 8. Database Schema

### Table: `supply_margin_tracking` (UPDATED — production COGS)

```typescript
@Entity('supply_margin_tracking')
export class SupplyMarginTracking {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) sales_order_id: string;
  @Column({ type: 'uuid' }) sales_order_line_id: string;
  @Column({ type: 'uuid' }) sku_id: string;
  @Column({ length: 50 }) sku_code: string;
  @Column({ type: 'uuid' }) customer_id: string;

  @Column({ type: 'enum', enum: ['PA_A', 'PA_B', 'PA_C', 'PA_D'] })
  pricing_tier: PricingTier;

  @Column({ type: 'int' }) quantity: number;
  @Column({ type: 'bigint' }) unit_selling_price: number;   // VND, excl. VAT

  // COGS = production cost — NOT PA-A purchase price
  @Column({ type: 'bigint' }) unit_production_cost: number; // From TK 155 (Thanh pham)
  @Column({ type: 'bigint', nullable: true }) unit_pa_a_reference: number; // PA-A for reference only

  @Column({ type: 'bigint' }) revenue_amount: number;
  @Column({ type: 'bigint' }) cogs_amount: number;          // = unit_production_cost * quantity
  @Column({ type: 'bigint' }) gross_profit_amount: number;
  @Column({ type: 'decimal', precision: 8, scale: 4 }) gross_margin_pct: number;

  // Alumni LTV tracking
  @Column({ type: 'boolean', default: false }) is_alumni_customer: boolean;
  @Column({ type: 'uuid', nullable: true }) lms_student_id: string;  // For LTV calculation
  @Column({ type: 'int', nullable: true }) months_since_graduation: number;

  @Column({ type: 'date' }) sale_date: Date;
  @Column({ type: 'int' }) period_month: number;
  @Column({ type: 'int' }) period_year: number;
  @Column({ type: 'uuid', nullable: true }) branch_id: string;
  @Column({ type: 'uuid', nullable: true }) lot_id: string;          // Lot tracking per batch
  @Column({ type: 'uuid', nullable: true }) journal_entry_id: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}
```

### Table: `tier_pricing_history`

```typescript
@Entity('tier_pricing_history')
export class TierPricingHistory {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) sku_id: string;
  @Column({ length: 50 }) sku_code: string;
  @Column({ type: 'enum', enum: ['PA_A', 'PA_B', 'PA_C', 'PA_D'] })
  tier: PricingTier;
  @Column({ type: 'bigint' }) price: number;          // VND per unit
  @Column({ type: 'bigint', nullable: true }) production_cost_at_time: number;  // COGS when price was set
  @Column({ type: 'date' }) effective_from: Date;
  @Column({ type: 'date', nullable: true }) effective_to: Date;
  @Column({ type: 'decimal', precision: 8, scale: 4, nullable: true })
  min_margin_pct: number;                             // Floor margin cho tier nay
  @Column({ length: 300, nullable: true }) change_reason: string;
  @Column({ type: 'uuid' }) approved_by: string;
  @Column({ type: 'uuid' }) tenant_id: string;
  @CreateDateColumn() created_at: Date;
}
```

### Table: `production_cost_records`

```typescript
@Entity('production_cost_records')
export class ProductionCostRecord {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) production_order_id: string;
  @Column({ type: 'uuid' }) sku_id: string;
  @Column({ length: 50 }) sku_code: string;
  @Column({ type: 'int' }) batch_quantity: number;
  @Column({ type: 'bigint' }) direct_material_cost: number;   // TK 621 total
  @Column({ type: 'bigint' }) direct_labor_cost: number;      // TK 622 total
  @Column({ type: 'bigint' }) manufacturing_overhead: number; // TK 627 total
  @Column({ type: 'bigint' }) total_production_cost: number;  // sum of above
  @Column({ type: 'bigint' }) unit_production_cost: number;   // total / batch_qty
  @Column({ type: 'date' }) production_date: Date;
  @Column({ type: 'uuid', nullable: true }) lot_id: string;
  @Column({ type: 'uuid', nullable: true }) journal_entry_id: string;
  @CreateDateColumn() created_at: Date;
}
```

---

## 9. API Endpoints

```
GET    /api/finance/supply/margin-report           - Monthly margin by SKU/tier
GET    /api/finance/supply/margin-report/pivot     - SKU x Tier x Month pivot
GET    /api/finance/supply/pricing/current         - Current tier pricing
GET    /api/finance/supply/pricing/history/:sku    - Price history for SKU

POST   /api/finance/supply/pricing                 - Set new tier price (with approval)
GET    /api/finance/supply/production-costs/:sku   - Production cost history per SKU
POST   /api/finance/supply/production-costs        - Record production cost for batch

GET    /api/finance/supply/receivables             - AR from supply customers / alumni
GET    /api/finance/supply/cash-flow-projection    - DSO/DPO/CCC dashboard
GET    /api/finance/supply/alumni-ltv              - LTV progress per alumni
```

---

## 10. Alert Rules (Canh Bao Bien Lai)

| Dieu kien | Muc | Nguoi nhan |
|---|---|---|
| Bien lai < 35% (PA-A) | CRITICAL | CFO + CEO |
| Bien lai < 40% (PA-B) | CRITICAL | CFO + Sales Manager |
| Bien lai < 45% (PA-C) | WARNING | Sales Manager |
| Bien lai < 50% (PA-D) | WARNING | Account Manager |
| Production cost tang > 10% vs standard | WARNING | Procurement + Finance |
| Alumni chua dat order trong 60 ngay sau tot nghiep | INFO | Alumni Success Team + Finance |
| DSO > 45 ngay | WARNING | Finance + Account Manager |
| Ton kho thanh pham > 60 ngay (Dead stock) | WARNING | Procurement + Finance |

---

## 11. Ghi Chu Quan Trong

1. **Manufacturer COGS**: Vua An Toan dung TK 6322 (GVHB thanh pham tu SX) / Cr 155. KHONG dung 6321 (GVHB hang hoa mua ngoai). Neu C4 phat hien 6321 duoc dung cho thanh pham SX → bao loi ke toan.

2. **Margin reference vs distributor**: KHI ROI bao cao margin, phai ghi ro "Manufacturer margin (production cost basis)" de tranh nham lan voi distributor margin.

3. **PA-A luu trong tier_pricing_history.production_cost_at_time**: De track gia thanh SX tai thoi diem dat gia ban PA-A (reference).

4. **Alumni first order discount**: Neu alumni duoc discount dau tien → ghi nhan Dr 5211 (chiet khau TM) / Cr 131. Margin calculation dung gia sau chiet khau.

5. **Alumni supply conversion KPI**: Finance phoi hop voi C9 (LMS/Marketing) theo doi: % alumni dat hang supply trong 60 ngay sau khoa → la KPI quan trong cua LTV model.

---

*End of C4-SUPPLY-MARGIN.md — Updated 2026-04-21*
