# C4-COST-ALLOCATION-RULE: Cost Allocation for 5 Disposal Types

```
Status: DRAFT-UPDATED | Sprint: 4 | Owner: C4-FINANCE | Date: 2026-04-21
Applies to: Passion Link + Vua An Toan (Both business units)
Reference: ADR-003 (Inventory Disposal Decision Record — APPROVED)
Standards: TT 200/2014, TT 133/2016
```

---

## 1. Tong Quan 5 Loai Xuat/Huy Hang (Disposal Types)

### 1.1 Dinh Nghia 5 Loai — APPROVED (ADR-003)

> **QUAN TRONG**: 5 disposal type duoi day THAY THE hoan toan DISP-01 → DISP-05 trong phien ban cu. Enum trong DB phai duoc migrate sang ten moi.

| Disposal Type | Mo ta | Phan Bo Chi Phi | TK Ghi No |
|---|---|---|---|
| **WASTE_EXPIRED** | Nguyen lieu het han, bi hong, mat gia tri | 100% Training Expense | 642.dao_tao |
| **STAFF_CONSUMPTION** | Hang hoa tieu dung boi nhan vien (phuc loi, sinh hoat) | 100% HR Benefit / Staff Welfare | 642.phuc_loi |
| **STUDENT_TAKEHOME** | Hang mau hoc vien mang ve sau buoi hoc | 50% Training Expense + 50% Marketing Expense | 642.dao_tao (50%) + 641 (50%) |
| **CUSTOMER_SAMPLING** | Hang mau tang cho khach hang / doi tac (sampling event) | 100% Marketing Expense | 641 |
| **WORKSHOP_TASTING** | Hang dung trong buoi workshop, demo, tasting event | 80% Marketing Expense + 20% Training Expense | 641 (80%) + 642.dao_tao (20%) |

### 1.2 DB Constraint — COST_RECONCILE (BAT BUOC GIU)

Constraint nay dam bao tong phan bo = gia von thuc te (sai so < 0.01 VND do lam tron).

```sql
CONSTRAINT cost_reconcile CHECK (
  ABS((training_expense_amount + marketing_expense_amount + staff_benefit_amount) - material_cost) < 0.01
)
```

**Ap dung cho cac split:**
- STUDENT_TAKEHOME: `training_expense_amount = material_cost * 0.50`, `marketing_expense_amount = material_cost * 0.50`, `staff_benefit_amount = 0`
- WORKSHOP_TASTING: `marketing_expense_amount = material_cost * 0.80`, `training_expense_amount = material_cost * 0.20`, `staff_benefit_amount = 0`
- WASTE_EXPIRED: `training_expense_amount = material_cost`, `marketing_expense_amount = 0`, `staff_benefit_amount = 0`
- STAFF_CONSUMPTION: `staff_benefit_amount = material_cost`, `training_expense_amount = 0`, `marketing_expense_amount = 0`
- CUSTOMER_SAMPLING: `marketing_expense_amount = material_cost`, `training_expense_amount = 0`, `staff_benefit_amount = 0`

---

## 2. Chi Tiet But Toan Cho Tung Loai

### 2.1 WASTE_EXPIRED (Nguyen Lieu Het Han / Hong)

**Mo ta**: Nguyen lieu / BTP het han su dung, bi hong trong qua trinh luu kho dao tao, mat gia tri su dung cho muc dich dao tao.

**Phan bo chi phi**: 100% Training Expense (TK 642.dao_tao)

**Tai khoan ke toan**:
```
Dr 642.dao_tao  Chi phi dao tao (6429)          [material_cost]
  Cr 152.BTP    Nguyen lieu ban thanh pham DAO TAO  [material_cost]
  -- hoac Cr 156 Hang hoa neu la hang thuong pham --
```

**Vi du: Xuat huy 20kg bot mi dao tao het han, gia von 800,000**
```
Dr 6429  CP dao tao (WASTE_EXPIRED)    800,000
  Cr 152.BTP  NVL ban thanh pham dao tao  800,000

[Kiem tra COST_RECONCILE]:
  training_expense_amount = 800,000
  marketing_expense_amount = 0
  staff_benefit_amount = 0
  material_cost = 800,000
  ABS((800,000 + 0 + 0) - 800,000) = 0 < 0.01  ✓
```

**Chung tu bat buoc**:
- Bien ban xac nhan het han (ky boi: thu kho + ke toan + quan ly dao tao)
- Hinh anh chung minh (han su dung tren bao bi)
- Quyet dinh xu ly (huy tai cho, tra nha cung cap)

**VAT Treatment**:
- Nguyen lieu da khau tru VAT dau vao khi mua → phai dieu chinh lai:
  ```
  Dr 6429  CP dao tao (VAT dieu chinh)    [VAT da khau tru]
    Cr 1331  Thue GTGT dau vao                [VAT da khau tru]
  ```

---

### 2.2 STAFF_CONSUMPTION (Phuc Loi Nhan Vien)

**Mo ta**: Hang hoa / nguyen vat lieu dung cho phuc loi nhan vien: qua tang, sinh nhat, sinh hoat van phong, bua an nhan vien.

**Phan bo chi phi**: 100% HR Benefit / Staff Welfare (TK 642.phuc_loi)

**Tai khoan ke toan**:
```
Dr 642.phuc_loi  Chi phi phuc loi nhan su (6428)  [material_cost]
  Cr 152.BTP     Nguyen lieu BTP                     [material_cost]
  -- hoac Cr 156 Hang hoa --
```

**Vi du: Tang 50 nhan vien moi nguoi 1 hop bao tay nhan dip Quoc te Lao dong, gia von 2,900,000**
```
Dr 6428  CP phuc loi NS (STAFF_CONSUMPTION)  2,900,000
  Cr 152.BTP  NVL ban thanh pham                2,900,000

[COST_RECONCILE]: staff_benefit_amount=2,900,000, rest=0, material_cost=2,900,000 ✓
```

**Recipient Tracking (BAT BUOC)**:
- Danh sach nhan vien nhan (recipient_name, recipient_phone)
- Thue TNCN: qua > 5,000,000 VND/nam/nguoi phai khai bao

**VAT Treatment**:
- Phuc loi nhan vien KHONG duoc khau tru VAT dau vao
- Ghi nhan ca phan VAT vao chi phi: Dr 6428 (toan bo gia incl. VAT) / Cr 331/156

---

### 2.3 STUDENT_TAKEHOME (Hang Mau Hoc Vien Mang Ve)

**Mo ta**: Nguyen lieu / BTP hoc vien duoc mang ve sau buoi thuc hanh — vua co gia tri dao tao (hoc vien dung de luyen tap tiep), vua co gia tri marketing (quang ba san pham Vua An Toan den gia dinh hoc vien).

**Phan bo chi phi**: 50% Training Expense (642.dao_tao) + 50% Marketing Expense (641)

**Tai khoan ke toan**:
```
Dr 642.dao_tao  CP dao tao (50%)    [material_cost * 0.50]
Dr 641          CP ban hang/MKT (50%)  [material_cost * 0.50]
  Cr 152.BTP    Nguyen lieu BTP         [material_cost]
```

**Vi du: 30 hoc vien mang ve 30 goi nguyen lieu thuc hanh, gia von 3,000,000 (100,000/goi)**
```
Dr 6429  CP dao tao (STUDENT_TAKEHOME 50%)   1,500,000
Dr 6416  CP marketing (STUDENT_TAKEHOME 50%)  1,500,000
  Cr 152.BTP  NVL ban thanh pham               3,000,000

[COST_RECONCILE]: training=1,500,000 + marketing=1,500,000 + staff=0 = 3,000,000 ✓
```

**Marketing Conversion Tracking (BAT BUOC)**:
- Link den `marketing_campaign_id` (nao thuoc campaign gi)
- Sau 30 ngay: follow-up xem hoc vien co mua hang khong (alumni_supply_conversion)
- KPI: Conversion rate STUDENT_TAKEHOME → first_supply_order

**Recipient Tracking**:
- `recipient_type` = 'STUDENT'
- `recipient_name`, `recipient_phone`, `recipient_customer_id` (neu da la KH)

**VAT Treatment**:
- Phan marketing (50%) → tinh vao xuat lieu quan tac → can VAT dau ra:
  ```
  Dr 641  CP marketing (VAT tren phan marketing)  [1,500,000 * 10%]
    Cr 3331  Thue GTGT dau ra                        [150,000]
  ```

---

### 2.4 CUSTOMER_SAMPLING (Hang Mau Marketing)

**Mo ta**: Hang hoa / san pham xuat lam mau tang cho khach hang, doi tac, bao chi, influencer; hang trung bay tai su kien.

**Phan bo chi phi**: 100% Marketing Expense (TK 641) + VAT dau ra bat buoc

**Tai khoan ke toan**:
```
Dr 641    Chi phi ban hang - Marketing (6416)  [material_cost]
Dr 641    CP marketing (VAT phan)               [material_cost * 10%]
  Cr 152.BTP  Nguyen lieu BTP                      [material_cost]
  Cr 3331   Thue GTGT dau ra (BAT BUOC)            [material_cost * 10%]
```

**Vi du: Tang 50 goi san pham mau cho 50 cua hang doi tac, gia von 5,000,000**
```
Dr 6416  CP marketing (CUSTOMER_SAMPLING)    5,000,000
Dr 6416  CP marketing (VAT dau ra)             500,000
  Cr 152.BTP  NVL BTP                          5,000,000
  Cr 3331   Thue GTGT dau ra                     500,000

[COST_RECONCILE]: marketing=5,000,000, training=0, staff=0, material_cost=5,000,000 ✓
NOTE: VAT dau ra ghi nhan tach biet, KHONG dua vao material_cost de tinh constraint
```

**Marketing Conversion Tracking (BAT BUOC)**:
- Link den `marketing_campaign_id` (thuoc campaign nao)
- `recipient_type` = 'CUSTOMER' | 'PARTNER' | 'INFLUENCER'
- `recipient_name`, `recipient_phone`, `recipient_customer_id`
- Theo doi: sau sampling co chuyen doi thanh don hang khong?

**VAT Treatment**:
- KHONG DUOC BO QUA VAT dau ra — hang mau tang cho KH = xuat lieu quan tac
- VAT tinh tren gia von (gia ban = 0, base = material_cost)
- Rui ro neu bo qua: truy thu + phat 20% so VAT thieu

---

### 2.5 WORKSHOP_TASTING (Hang Dung Trong Workshop / Demo)

**Mo ta**: Nguyen lieu / san pham dung trong buoi workshop cong khai, demo, tasting event — co dong thoi muc dich marketing (thu hut KH moi) va dao tao (thuc hanh ky nang).

**Phan bo chi phi**: 80% Marketing Expense (641) + 20% Training Expense (642.dao_tao)

**Tai khoan ke toan**:
```
Dr 641          CP ban hang - Marketing (80%)    [material_cost * 0.80]
Dr 642.dao_tao  CP dao tao (20%)                 [material_cost * 0.20]
  Cr 152.BTP    Nguyen lieu BTP                    [material_cost]
```

**Revenue offset**: Neu workshop co thu phi tham du (entry fee):
```
[Thu phi tham du workshop]
Dr 111/112  Tien mat / ngan hang   [entry_fee_total]
  Cr 511    Doanh thu (5115)           [entry_fee_excl_VAT]
  Cr 3331   Thue GTGT dau ra           [entry_fee_VAT]

[Offset net: Chi phi 641 duoc giam tuong ung voi entry fee revenue]
-- Ghi chu trong memo: "Net marketing cost = WORKSHOP expense - entry fee revenue"
```

**Vi du: Workshop 30 nguoi, nguyen lieu gia von 6,000,000, entry fee 200,000/nguoi**
```
Dr 6416  CP marketing (WORKSHOP_TASTING 80%)     4,800,000
Dr 6429  CP dao tao (WORKSHOP_TASTING 20%)       1,200,000
  Cr 152.BTP  NVL BTP                             6,000,000

[COST_RECONCILE]: marketing=4,800,000 + training=1,200,000 + staff=0 = 6,000,000 ✓

[Thu phi tham du 30 nguoi x 200,000 = 6,000,000]
Dr 112   Tien gui ngan hang   6,000,000
  Cr 511   DT workshop (5115)    5,454,545
  Cr 3331  VAT dau ra              545,455

Net marketing cost = 4,800,000 - 5,454,545 = (654,545) → workshop tiet kiem chi phi!
```

**Marketing Conversion Tracking (BAT BUOC)**:
- `workshop_id` FK bat buoc (link den bang workshops)
- `marketing_campaign_id` FK (workshop thuoc campaign nao)
- Theo doi: nguoi tham du co chuyen doi thanh hoc vien / KH sau workshop?

---

## 3. Rule Matrix Tong Hop — Theo 5 Disposal Type ADR-003

| Disposal Type | TK Ghi No | TK Ghi Co | Training % | Marketing % | Staff % | VAT Out | VAT In Adjust | Approval Min |
|---|---|---|---|---|---|---|---|---|
| **WASTE_EXPIRED** | 642.dao_tao (6429) | 152.BTP / 156 | 100% | 0% | 0% | Khong | Dieu chinh | L3 (moi truong hop) |
| **STAFF_CONSUMPTION** | 642.phuc_loi (6428) | 152.BTP / 156 | 0% | 0% | 100% | Khong | Khong duoc KT | L2 |
| **STUDENT_TAKEHOME** | 642.dao_tao (50%) + 641 (50%) | 152.BTP | 50% | 50% | 0% | Co (phan MKT) | Giu | L2 |
| **CUSTOMER_SAMPLING** | 641 (6416) | 152.BTP / 156 | 0% | 100% | 0% | Co (bat buoc) | Giu | L2 |
| **WORKSHOP_TASTING** | 641 (80%) + 642.dao_tao (20%) | 152.BTP | 20% | 80% | 0% | Neu co entry fee | Giu | L2 |

---

## 4. TK 152.BTP — Ban Thanh Pham Dao Tao

TK 152.BTP (Nguyen lieu ban thanh pham dao tao) la sub-account rieng biet cua TK 152, chi dung cho kho TRAINING warehouse.

```
152         Nguyen lieu, vat lieu
  152.1521  NVL chinh (SX)
  152.1522  NVL phu (SX)
  152.BTP   Ban thanh pham dao tao (Passion Link TRAINING warehouse)
            → Nguyen lieu da so che, dong goi san sang cho buoi hoc
            → Tach biet voi kho SX va kho ban
            → Gia von cap nhat theo lo (lot tracking)
```

---

## 5. Marketing Conversion Tracking Requirement

Ap dung cho: STUDENT_TAKEHOME, CUSTOMER_SAMPLING, WORKSHOP_TASTING

### 5.1 Fields Bat Buoc

```sql
-- Them vao disposal_records table
ALTER TABLE disposal_records ADD COLUMN IF NOT EXISTS
  marketing_campaign_id UUID REFERENCES marketing_campaigns(id),
  workshop_id UUID REFERENCES workshops(id),
  -- Recipient tracking
  recipient_type VARCHAR(30) CHECK (recipient_type IN ('STUDENT','CUSTOMER','PARTNER','INFLUENCER','STAFF','OTHER')),
  recipient_name VARCHAR(200),
  recipient_phone VARCHAR(20),
  recipient_customer_id UUID REFERENCES customers(id),
  -- Conversion tracking
  converted_to_order_id UUID REFERENCES sales_orders(id),
  conversion_tracked_at TIMESTAMPTZ,
  -- Cost split (for COST_RECONCILE constraint)
  training_expense_amount BIGINT NOT NULL DEFAULT 0,
  marketing_expense_amount BIGINT NOT NULL DEFAULT 0,
  staff_benefit_amount BIGINT NOT NULL DEFAULT 0,
  material_cost BIGINT NOT NULL,
  CONSTRAINT cost_reconcile CHECK (
    ABS((training_expense_amount + marketing_expense_amount + staff_benefit_amount) - material_cost) < 0.01
  );
```

### 5.2 Conversion Tracking KPI

| Disposal Type | Follow-up SLA | KPI Can Do |
|---|---|---|
| STUDENT_TAKEHOME | 30 ngay sau khi xuat | % alumni chuyen thanh supply KH trong 60 ngay |
| CUSTOMER_SAMPLING | 14 ngay sau khi tang | % nguoi nhan tao don hang dau tien |
| WORKSHOP_TASTING | 7 ngay sau workshop | % nguoi tham du dang ky khoa hoc / dat hang |

---

## 6. Approval Workflow theo Nguong Gia Tri

### 6.1 Nguong Phe Duyet

| Muc | Nguong | Nguoi phe duyet | SLA phe duyet |
|---|---|---|---|
| **L1** | < 500,000 VND | Giam sat (Supervisor) | Trong ngay lam viec |
| **L2** | 500,000 - 5,000,000 VND | Quan ly (Manager) | 1 ngay lam viec |
| **L3** | 5,000,000 - 50,000,000 VND | Giam doc (Director) | 2 ngay lam viec |
| **L4** | > 50,000,000 VND | Tong giam doc (CEO) | 3-5 ngay lam viec |

### 6.2 Nguong Bat Buoc Per Disposal Type

| Disposal Type | Min Level Required | Ly do |
|---|---|---|
| WASTE_EXPIRED | **L3 moi truong hop** | Rui ro phap ly cao, can bien ban 3 nguoi |
| STAFF_CONSUMPTION | L2 | Anh huong quy phuc loi + thue TNCN |
| STUDENT_TAKEHOME | L2 | Co phan VAT dau ra, can xem xet |
| CUSTOMER_SAMPLING | L2 | VAT dau ra bat buoc, marketing campaign |
| WORKSHOP_TASTING | L2 | Phan bo 80/20, can workshop_id link |

### 6.3 Transfer Cross-Type (Tu Kho TRAINING Sang SALES / PRODUCTION)

Cross-warehouse transfer yeu cau phe duyet cao hon:
- `ACCOUNTANT_CHIEF` hoac `FINANCE_DIRECTOR` hoac `SUPER_ADMIN`
- Phat sinh but toan chuyen kho noi bo (xem C4-ACCOUNTING-FLOW.md Section 8)

---

## 7. Cost Center Allocation

### 7.1 Ma Cost Center

| Ma CC | Ten | Business Unit |
|---|---|---|
| CC-FIN | Phong Tai Chinh | Shared |
| CC-HR | Phong Nhan Su | Shared |
| CC-IT | Phong CNTT | Shared |
| CC-MKT-PL | Marketing - Passion Link | LMS |
| CC-OPS-PL | Dieu hanh - Passion Link | LMS |
| CC-EDU-PL | Giao vien / Noi dung - Passion Link | LMS |
| CC-MKT-VAT | Marketing - Vua An Toan | Supply |
| CC-WH-VAT | Kho van - Vua An Toan | Supply |
| CC-SALES-VAT | Kinh doanh - Vua An Toan | Supply |

### 7.2 Default Cost Center Per Disposal Type

| Disposal Type | Default Cost Center | Override cho phep |
|---|---|---|
| WASTE_EXPIRED | CC-EDU-PL (neu LMS), CC-WH-VAT (neu Supply) | Khong |
| STAFF_CONSUMPTION | CC cua phong ban nhan phuc loi | Khong |
| STUDENT_TAKEHOME | CC-EDU-PL (phan dao tao) + CC-MKT-PL (phan marketing) | Co, neu chuong trinh chung |
| CUSTOMER_SAMPLING | CC-MKT-VAT hoac CC-MKT-PL | Co, neu campaign chung |
| WORKSHOP_TASTING | CC-MKT-PL (80%) + CC-EDU-PL (20%) | Co |

---

## 8. Database Schema

### Table: `disposal_records` (UPDATED)

```typescript
@Entity('disposal_records')
export class DisposalRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 30, unique: true })
  disposal_number: string;        // DISP-2026-04-0001

  @Column({
    type: 'enum',
    enum: ['WASTE_EXPIRED', 'STAFF_CONSUMPTION', 'STUDENT_TAKEHOME', 'CUSTOMER_SAMPLING', 'WORKSHOP_TASTING'],
  })
  disposal_type: DisposalType;   // ADR-003 approved enum values

  @Column({ type: 'date' })
  disposal_date: Date;

  @Column({ type: 'uuid' })
  sku_id: string;

  @Column({ length: 50 })
  sku_code: string;

  @Column({ length: 300 })
  sku_name: string;               // Cache

  @Column({ type: 'int' })
  quantity: number;

  @Column({ length: 30 })
  unit: string;

  @Column({ type: 'uuid', nullable: true })
  lot_id: string;                 // Lot tracking

  @Column({ type: 'bigint' })
  unit_cost: number;              // Gia von tai thoi diem xuat (from lot)

  @Column({ type: 'bigint' })
  material_cost: number;          // quantity * unit_cost (= tong gia von NVL)

  // Cost split — phai thoa man COST_RECONCILE constraint
  @Column({ type: 'bigint', default: 0 })
  training_expense_amount: number;   // TK 642.dao_tao

  @Column({ type: 'bigint', default: 0 })
  marketing_expense_amount: number;  // TK 641

  @Column({ type: 'bigint', default: 0 })
  staff_benefit_amount: number;      // TK 642.phuc_loi

  // Primary journal accounts
  @Column({ length: 20 })
  debit_account_primary: string;     // TK ghi No chinh

  @Column({ length: 20, nullable: true })
  debit_account_secondary: string;   // TK ghi No thu 2 (split entries)

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  split_ratio_secondary: number;     // 0.5 for STUDENT_TAKEHOME, 0.8 for WORKSHOP_TASTING (phan chinh)

  @Column({ length: 20 })
  credit_account: string;            // TK ghi Co (152.BTP hoac 156)

  // VAT
  @Column({ type: 'boolean', default: false })
  vat_out_required: boolean;         // CUSTOMER_SAMPLING + STUDENT_TAKEHOME (phan MKT)

  @Column({ type: 'bigint', default: 0 })
  vat_out_amount: number;

  // Foreign keys for tracking
  @Column({ type: 'uuid', nullable: true })
  marketing_campaign_id: string;     // FK to marketing_campaigns — REQUIRED for CUSTOMER_SAMPLING, WORKSHOP_TASTING, STUDENT_TAKEHOME

  @Column({ type: 'uuid', nullable: true })
  workshop_id: string;               // FK to workshops — REQUIRED for WORKSHOP_TASTING

  // Recipient tracking
  @Column({ length: 30, nullable: true })
  recipient_type: string;            // 'STUDENT' | 'CUSTOMER' | 'PARTNER' | 'INFLUENCER' | 'STAFF' | 'OTHER'

  @Column({ length: 200, nullable: true })
  recipient_name: string;

  @Column({ length: 20, nullable: true })
  recipient_phone: string;

  @Column({ type: 'uuid', nullable: true })
  recipient_customer_id: string;     // FK to customers (neu nguoi nhan da la KH)

  // Conversion tracking (cap nhat sau khi theo doi)
  @Column({ type: 'uuid', nullable: true })
  converted_to_order_id: string;     // FK to sales_orders

  @Column({ type: 'timestamptz', nullable: true })
  conversion_tracked_at: Date;

  // Cost center & branch
  @Column({ type: 'uuid' })
  cost_center_id: string;

  @Column({ type: 'uuid' })
  branch_id: string;

  @Column({ length: 50 })
  business_unit: string;             // 'LMS' | 'SUPPLY'

  @Column({
    type: 'enum',
    enum: ['DRAFT', 'PENDING_L1', 'PENDING_L2', 'PENDING_L3', 'PENDING_L4',
           'APPROVED', 'REJECTED', 'POSTED', 'CANCELLED'],
    default: 'DRAFT',
  })
  status: DisposalStatus;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @Column({ type: 'text', nullable: true })
  rejection_reason: string;

  @Column({ type: 'boolean', default: false })
  has_physical_document: boolean;

  @Column({ type: 'text', nullable: true })
  document_reference: string;

  @Column({ type: 'uuid', nullable: true })
  journal_entry_id: string;

  // Approval
  @Column({ type: 'uuid', nullable: true })
  l1_approver_id: string;
  @Column({ type: 'timestamptz', nullable: true })
  l1_approved_at: Date;

  @Column({ type: 'uuid', nullable: true })
  l2_approver_id: string;
  @Column({ type: 'timestamptz', nullable: true })
  l2_approved_at: Date;

  @Column({ type: 'uuid', nullable: true })
  l3_approver_id: string;
  @Column({ type: 'timestamptz', nullable: true })
  l3_approved_at: Date;

  @Column({ type: 'uuid', nullable: true })
  requested_by: string;

  @Column({ type: 'uuid' })
  tenant_id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

### Table: `cost_allocation_rules` (UPDATED)

```typescript
@Entity('cost_allocation_rules')
export class CostAllocationRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ['WASTE_EXPIRED', 'STAFF_CONSUMPTION', 'STUDENT_TAKEHOME', 'CUSTOMER_SAMPLING', 'WORKSHOP_TASTING'],
  })
  disposal_type: DisposalType;

  @Column({ length: 20 })
  debit_account_primary: string;    // Ma TK ghi No chinh

  @Column({ length: 20, nullable: true })
  debit_account_secondary: string;  // TK ghi No thu 2 (cho split)

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 1.0 })
  training_pct: number;             // 0.00-1.00 (1.0 = 100%)

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0.0 })
  marketing_pct: number;

  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0.0 })
  staff_benefit_pct: number;

  @Column({ length: 20 })
  credit_account: string;           // TK ghi Co mac dinh (152.BTP hoac 156)

  @Column({ type: 'boolean', default: false })
  vat_out_required: boolean;

  @Column({ type: 'boolean', default: false })
  vat_in_adjustment: boolean;

  @Column({ type: 'boolean', default: false })
  requires_marketing_campaign: boolean;  // CUSTOMER_SAMPLING, WORKSHOP_TASTING, STUDENT_TAKEHOME

  @Column({ type: 'boolean', default: false })
  requires_workshop_id: boolean;         // WORKSHOP_TASTING

  @Column({ type: 'boolean', default: false })
  requires_recipient_tracking: boolean;  // STUDENT_TAKEHOME, CUSTOMER_SAMPLING

  @Column({ type: 'bigint' })
  l1_threshold: number;

  @Column({ type: 'bigint' })
  l2_threshold: number;

  @Column({ type: 'bigint' })
  l3_threshold: number;

  @Column({ type: 'boolean', default: false })
  requires_physical_doc: boolean;

  @Column({ type: 'boolean', default: false })
  requires_photo: boolean;

  @Column({ type: 'int', default: 3 })
  min_signatories: number;

  @Column({ default: true })
  is_active: boolean;

  @Column({ type: 'uuid' })
  tenant_id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

**Seed data cho `cost_allocation_rules`:**
```sql
INSERT INTO cost_allocation_rules (disposal_type, debit_account_primary, debit_account_secondary,
  training_pct, marketing_pct, staff_benefit_pct, credit_account,
  vat_out_required, requires_marketing_campaign, requires_workshop_id, requires_recipient_tracking,
  l1_threshold, l2_threshold, l3_threshold)
VALUES
  ('WASTE_EXPIRED',     '6429', NULL,   1.00, 0.00, 0.00, '152.BTP', false, false, false, false, 0,        0,         500000),
  ('STAFF_CONSUMPTION', '6428', NULL,   0.00, 0.00, 1.00, '152.BTP', false, false, false, true,  500000,   5000000,   50000000),
  ('STUDENT_TAKEHOME',  '6429', '6416', 0.50, 0.50, 0.00, '152.BTP', true,  true,  false, true,  500000,   5000000,   50000000),
  ('CUSTOMER_SAMPLING', '6416', NULL,   0.00, 1.00, 0.00, '152.BTP', true,  true,  false, true,  500000,   5000000,   50000000),
  ('WORKSHOP_TASTING',  '6416', '6429', 0.20, 0.80, 0.00, '152.BTP', false, true,  true,  false, 500000,   5000000,   50000000);
```

---

## 9. Monthly Cost Allocation Report

### 9.1 Mau Bao Cao Hang Thang

```
BAO CAO PHAN BO CHI PHI XUAT/HUY - THANG 04/2026
Don vi: Vua An Toan + Passion Link
In ngay: 21/04/2026

==========================================================================
TONG HOP THEO LOAI DISPOSAL TYPE (ADR-003)
==========================================================================
| Disposal Type      | Su kien | Material Cost | Training Exp | MKT Exp  | Staff Exp | VAT Out |
|--------------------|---------|---------------|--------------|----------|-----------|---------|
| WASTE_EXPIRED      |    3    |   4,000,000   |  4,000,000   |        0 |         0 |       0 |
| STAFF_CONSUMPTION  |    5    |   8,000,000   |          0   |        0 | 8,000,000 |       0 |
| STUDENT_TAKEHOME   |    2    |   3,000,000   |  1,500,000   |1,500,000 |         0 | 150,000 |
| CUSTOMER_SAMPLING  |    4    |  10,000,000   |          0   |10,000,000|         0 |1,000,000|
| WORKSHOP_TASTING   |    1    |   6,000,000   |  1,200,000   |4,800,000 |         0 |       0 |
|--------------------|---------|---------------|--------------|----------|-----------|---------|
| TONG               |   15    |  31,000,000   |  6,700,000   |16,300,000| 8,000,000 |1,150,000|
```

---

## 10. Ghi Chu Quan Trong

1. **COST_RECONCILE constraint**: Se enforce o tang DB — khong the post JE neu training + marketing + staff != material_cost (±0.01). Code phai tinh split chinh xac truoc khi insert.

2. **152.BTP vs 156**: Kho TRAINING dung 152.BTP (ban thanh pham dao tao). Kho SALES dung 156 (hang hoa). Chuyen kho can approval cross-type.

3. **VAT CUSTOMER_SAMPLING**: Khong duoc bo qua — hang mau tang KH la xuat lieu quan tac theo Luat Thue GTGT dieu 3.4. Rui ro truy thu + phat.

4. **WORKSHOP_TASTING offset**: Entry fee revenue tu nguoi tham du offset vao 641 (net marketing cost). Ke toan can theo doi net cost per workshop.

5. **Migration note**: Enum trong bang disposal_records va cost_allocation_rules phai duoc migrate tu `TRAINING/MARKETING/STAFF_BENEFIT/WRITE_OFF/INTERNAL_USE` sang 5 ten moi trong ADR-003. Viet migration script rieng.

---

*End of C4-COST-ALLOCATION-RULE.md — Updated 2026-04-21*
