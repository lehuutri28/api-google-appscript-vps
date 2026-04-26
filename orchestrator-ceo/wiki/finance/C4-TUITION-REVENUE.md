# C4-TUITION-REVENUE: Hoc Phi Passion Link - Revenue Recognition

```
Status: DRAFT-UPDATED | Sprint: 4 | Owner: C4-FINANCE | Date: 2026-04-21
Applies to: Passion Link (LMS/Education business unit)
Standards: TT 200/2014, VAS 14 (Revenue), TT 99/2025 (Bien nhan dien tu)
Dependencies: C5 (LMS enrollment), C2 (MISA payment IPN), C4-EINVOICE-FLOW.md
```

---

## 1. Tong Quan Mo Hinh Thu Hoc Phi

### 1.1 LTV Alumni Context

```
LTV per alumni (Base tier) ~ 888M VND / 10 nam
Revenue stream sequence theo thoi gian:

  Year 1:
    → Hoc phi cohort (one-time):  ~30,000,000 VND  [5115]
    → Sau khoa: ERP subscription starts

  Year 1-10:
    → Supply recurring:     ~60M/nam x 10 nam = 600M  [5116]
    → ERP Wecha license:    ~6M/nam x 10 nam  = 60M   [5118]
    → Marketing service:    ~10M/nam x 5 nam  = 50M   [5117]
    → Ops support:          ~5M/nam x 10 nam  = 50M   [5119]

  Year 2-3 (one-time):
    → Equipment / may moc:  ~50M               [5120]
  ──────────────────────────────────────────────────
  Tong LTV Base:            ~840M (target 888M)

Chien luoc: Hoc phi (5115) la "customer acquisition cost" —
  margin thap hon supply recurring, nhung mo ra 10 nam LTV.
  → Finance KHONG nen toi uu standalone margin hoc phi.
  → Phai nhin LTV toan bo khi xet gia hoc phi.
```

### 1.2 Cac Kieu Thu Hoc Phi

| Kieu thanh toan | Mo ta | Revenue Recognition | TK su dung |
|---|---|---|---|
| **One-time full** | Dong toan bo ngay dang ky | Ghi nhan toan bo (< 30 ngay) hoac deferred (> 30 ngay) | 112 → 3387.1 → 5115 |
| **Installment** | Chia 2-3 dot | Ghi nhan tung dot khi nhan tien + cung cap xong | 112 → 3387.1 → 5115 |
| **Upfront deferred** | Thu truoc, khoa chua bat dau | Vao 3387.1, phan bo hang thang | 112 → 3387.1 → 5115 |
| **Subscription** | Theo thang | Ghi nhan cuoi thang | 3387.1 → 5115 monthly |
| **Sponsor/B2B** | Cong ty tra cho nhan vien | Ghi nhan theo hop dong va delivery | 131 (cong ty) → 5115 |

### 1.3 Revenue Recognition Principle (VAS 14 + TT 200)

```
DT duoc ghi nhan khi: Dich vu da duoc thuc hien (teaching delivery completed)
KHONG ghi nhan khi:   Chi thu tien (tru truong hop khoa hoc < 30 ngay)
3387.1 la BUFFER BAT BUOC cho moi hoc phi thu truoc khoa hoc bat dau

Revenue stream sequence per alumni:
  5115 (hoc phi) → unlock → 5118 (ERP) → 5116 (supply) → 5117/5119 (services)
  Chuoi nay quan trong: khi hoc vien dong hoc phi → trigger LMS enrollment (C5 dependency)
```

---

## 2. Bien Nhan Dien Tu — TT 99/2025

### 2.1 Trigger HDDТ (E-Invoice Issuance)

Theo TT 99/2025, khi thu hoc phi bat buoc phat hanh bien nhan dien tu (e-receipt):

```
Trigger: Khi giao dich thanh toan hoc phi duoc ghi nhan (status = RECEIVED)
  → He thong tu dong tao bien nhan dien tu
  → Gui bien nhan qua email / SMS cho hoc vien
  → Luu bien nhan vao einvoice system

Luu y:
  - Giao duc thuong MIEN VAT (Nghi dinh 123) → vat_amount = 0 tren bien nhan
  - TT 99/2025 yeu cau phat hanh bien nhan trong 24h ke tu khi nhan tien
  - Bien nhan phai co: so bien nhan, ngay, ten hoc vien, ten khoa, so tien, phuong thuc TT
```

### 2.2 Truong Bat Buoc Theo TT 99/2025

```
==============================================
          BIEN NHAN HOC PHI DIEN TU
          (E-TUITION RECEIPT — TT 99/2025)
==============================================
So bien nhan:    BN-[YYYY]-[BRANCH]-[NNNN]
                 Vi du: BN-2026-HN-0001
Ky hieu:         BH/24E (theo format NĐ 70/2025)
Ma so thue DNphat hanh: [MST Passion Link]
Ngay:            21/04/2026

----------------------------------------------
THONG TIN HOC VIEN:
  Ho va ten:     Tran Van C
  Ma hoc vien:   HV-20260001
  So dien thoai: 0901234567
  Email:         tran.van.c@email.com

THONG TIN KHOA HOC:
  Ten khoa:      Incubator F&B Safety Cohort #12
  Ma khoa:       INC-FS-2026-04
  Ngay bat dau:  01/05/2026
  Ngay ket thuc: 31/07/2026
  Thoi han:      3 thang

THONG TIN THANH TOAN:
  Hoc phi:       30,000,000 VND
  Chiet khau:         0 VND
  Thue GTGT:          0 VND  (Giao duc mien VAT — ND 123)
  Tong thu:      30,000,000 VND
  (Bang chu: Ba muoi trieu dong chan)

  Hinh thuc TT:  Chuyen khoan ngan hang
  Ngan hang:     Vietcombank
  So tham chieu: VCB-20260421-0042

  Ghi chu:       Hoc phi Incubator cohort #12 - Dot 1

----------------------------------------------
[Chu ky so cua don vi phat hanh]
Passion Link Education — MST: XXXXXXXXXX
==============================================
```

### 2.3 C5 Dependency — LMS Enrollment Trigger

```
Flow bat buoc:
  1. Hoc vien dong hoc phi → tuition_receipt.status = RECEIVED
  2. He thong phat hanh HDDТ bien nhan (TT 99/2025)
  3. Dong thoi: post JE (Dr 112 / Cr 3387.1)
  4. [C4 → C5] Trigger LMS enrollment event:
     {
       student_id, course_id, enrollment_date,
       payment_confirmed: true,
       receipt_number: "BN-2026-HN-0001"
     }
  5. C5 (LMS) mo khoa hoc cho hoc vien

  KHONG mo khoa truoc khi c4 confirm payment — tranh rui ro mat DT.
```

### 2.4 So Truong Database Bien Nhan

| Field | Type | Bat buoc | Mo ta |
|---|---|---|---|
| `receipt_number` | VARCHAR(30) | Y | BN-YYYY-BRANCH-NNNN |
| `einvoice_serial` | VARCHAR(30) | Y | Serial HDDТ (gen boi einvoice system) |
| `receipt_date` | DATE | Y | Ngay thu |
| `student_id` | UUID FK | Y | FK to students |
| `student_name` | VARCHAR(200) | Y | Cache |
| `student_code` | VARCHAR(20) | Y | Ma hoc vien |
| `course_id` | UUID FK | Y | FK to courses |
| `course_name` | VARCHAR(300) | Y | Cache |
| `course_start_date` | DATE | Y | Ngay bat dau khoa |
| `course_end_date` | DATE | Y | Ngay ket thuc |
| `enrollment_id` | UUID FK | Y | FK to enrollments |
| `amount_gross` | BIGINT | Y | Hoc phi goc (VND) |
| `discount_amount` | BIGINT | N | Chiet khau |
| `vat_amount` | BIGINT | Y | Thue GTGT (thuong = 0) |
| `amount_net` | BIGINT | Y | So tien thuc thu |
| `payment_method` | ENUM | Y | CASH/BANK_TRANSFER/CARD/MOMO/ZALOPAY |
| `bank_reference` | VARCHAR(100) | N | So tham chieu chuyen khoan |
| `payment_status` | ENUM | Y | PENDING/RECEIVED/BOUNCED |
| `collector_id` | UUID FK | Y | Nguoi thu (user) |
| `branch_id` | UUID FK | Y | Chi nhanh thu |
| `deferred_revenue_id` | UUID FK | N | Link to 3387.1 record |
| `journal_entry_id` | UUID FK | N | Link to JE khi post |
| `lms_enrollment_triggered` | BOOLEAN | Y | Da trigger LMS enrollment chua |
| `lms_enrollment_at` | TIMESTAMPTZ | N | Thoi diem trigger |
| `notes` | TEXT | N | Ghi chu |

---

## 3. Student Receivable Tracking

### 3.1 Trang Thai Cong No Hoc Phi

```
ENROLLED → INVOICED → PARTIAL_PAID → FULLY_PAID
          ↘ OVERDUE (qua han)        → WRITTEN_OFF
          ↘ CANCELLED                → REFUNDED
```

### 3.2 Receivable Lifecycle

```
Buoc 1: Hoc vien dang ky → Tao enrollment (C5)
  → Tao student_receivable: status=PENDING
  → C4 nhan webhook tu C5

Buoc 2: Phat hoa don / Bien nhan
  → Tao tuition_receipt (payment_status=PENDING)
  → But toan: Dr 1313 / Cr 3387.1

Buoc 3: Thu tien
  → Update payment_status = RECEIVED
  → But toan: Dr 112 / Cr 1313
  → Trigger: Phat hanh HDDТ bien nhan (TT 99/2025)
  → Trigger: LMS enrollment confirmation (C5)

Buoc 4: Phan bo DT (deferred)
  → Chay cuoi thang: Dr 3387.1 / Cr 5115 (pro-rata)

Buoc 5: Khoa hoc ket thuc
  → 3387.1 ve 0, toan bo DT da vao 5115
  → Update student_receivable.status = FULLY_PAID
```

### 3.3 Installment Tracking

```typescript
// student_receivable_installments
{
  id: uuid,
  receivable_id: uuid,
  installment_number: 1 | 2 | 3,
  due_date: Date,
  amount: number,
  paid_amount: number,
  paid_date: Date | null,
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'WAIVED',
  receipt_id: uuid | null,
  einvoice_issued: boolean,   // TT 99/2025 — bien nhan phat hanh chua
}
```

---

## 4. Revenue Recognition Rules

### 4.1 Nguyen Tac Tong Quat

```typescript
function determineRecognitionMethod(receipt: TuitionReceipt, course: Course): RecognitionMethod {
  const courseDays = differenceInDays(course.end_date, course.start_date);
  const paymentBeforeCourseStart = receipt.receipt_date < course.start_date;

  if (courseDays <= 30) {
    // Khoa ngan: ghi nhan toan bo ngay thu tien
    return { method: 'IMMEDIATE', amount: receipt.amount_net };
  } else if (paymentBeforeCourseStart) {
    // Thu truoc: bat buoc qua 3387.1
    return {
      method: 'DEFERRED_PRO_RATA',
      monthly_schedule: calculateProRata(receipt.amount_net, course.start_date, course.end_date)
    };
  } else {
    // Thu trong qua trinh hoc: ghi nhan tung lan thu
    return { method: 'AS_RECEIVED', amount: receipt.amount_net };
  }
}
```

### 4.2 Pro-rata Monthly Recognition

```
Vi du: Cohort 3 thang (01/05 - 31/07/2026), hoc phi 30,000,000

Schedule:
  Thang 5 (01/05 - 31/05): 30,000,000 * (31/92) = 10,108,696
  Thang 6 (01/06 - 30/06): 30,000,000 * (30/92) =  9,782,609
  Thang 7 (01/07 - 31/07): 30,000,000 * (31/92) = 10,108,695
                             ─────────────────────────────────
                             Tong:                  30,000,000

But toan thang 5:
Dr 3387.1  DT hoc phi chua TH   10,108,696
  Cr 5115  DT hoc phi              10,108,696
```

### 4.3 Edge Cases Revenue Recognition

| Tinh huong | Xu ly |
|---|---|
| Hoc vien nghi giua chung (ly do chinh dang) | Pro-rate DT den ngay nghi, hoan phan con lai |
| Khoa hoc bi huy boi Passion Link | Hoan toan bo, reverse 3387.1 ve 112 |
| Hoc vien bi dinh chi (vi pham) | Khong hoan, ghi nhan DT het 3387.1 (forfeited) |
| Gia han khoa hoc | Tinh lai pro-rate schedule tu ngay gia han |
| Chuyen khoa | Khop 3387.1 tu khoa cu sang khoa moi, tinh lai schedule |
| HDDТ da phat hanh khi hoan | Phai lam bien ban dieu chinh / hoa don dieu chinh (xem C4-EINVOICE-FLOW.md) |

---

## 5. Refund Flow

### 5.1 Chinh Sach Hoan Tien

```
Timeline tu ngay dang ky:
  ≤ 3 ngay:   Hoan 100%  (Full refund — admin error)
  4-7 ngay:   Hoan 80%   (20% phi hanh chinh)
  8-14 ngay (truoc khi hoc): Hoan 50%
  Sau khi hoc ≤ 1 tuan:  Hoan 30%
  Sau 1 tuan dau:         Khong hoan
```

### 5.2 But Toan Hoan Tien

```
Full refund (chua hoc, trong 3 ngay):
  Dr 3387.1  DT hoc phi chua TH   30,000,000
    Cr 112   Tien gui ngan hang       30,000,000

Partial refund (da hoc 1 thang — 3387.1 con lai 20M):
  Dr 3387.1   20,000,000
    Cr 112     20,000,000

Partial voi phi hanh chinh (hoan 80% phan con lai):
  Dr 3387.1   DT chua TH        20,000,000
    Cr 112    Hoan              16,000,000
    Cr 5117   DT khac (phi HC)   4,000,000

[Luu y: Neu HDDТ bien nhan da phat hanh → phai huy / dieu chinh HDDТ
         Xem C4-EINVOICE-FLOW.md cho quy trinh cancel bien nhan]
```

### 5.3 Refund Approval

```
Hoan < 1,000,000:  Manager approve (trong ngay)
Hoan 1M - 5M:      Director approve (1-2 ngay)
Hoan > 5M:         CEO approve (3-5 ngay)
Hoan > 5M + HDDТ da phat hanh: CFO + CEO + Ke toan truong
```

---

## 6. Aging Report (Bao Cao Tuoi No)

### 6.1 Aging Buckets

| Nhom | Thoi gian qua han | Hanh dong |
|---|---|---|
| Current | Chua den han | Theo doi binh thuong |
| 0-30 days | 1-30 ngay | SMS/email nhac nho (auto) |
| 31-60 days | 31-60 ngay | Goi dien thoai, xep lich gap |
| 61-90 days | 61-90 ngay | Gui thong bao chinh thuc |
| 90+ days | > 90 ngay | Xem xet ngung dich vu / xoa no |

### 6.2 Report Format

```
BAO CAO TUOI NO HOC PHI — PASSION LINK
Ky bao cao: Thang 4/2026 | In ngay: 21/04/2026

| Ma HV  | Ho Ten HV     | Ma Khoa    | Tong No | Current | 0-30  | 31-60  | 61-90  | 90+   |
|--------|---------------|------------|---------|---------|-------|--------|--------|-------|
| HV0001 | Nguyen Van A  | INC-FS-001 |  30,000K|  30,000K|       |        |        |       |
| HV0002 | Tran Thi B    | INC-FS-001 |  15,000K|         |15,000K|        |        |       |
|--------|---------------|------------|---------|---------|-------|--------|--------|-------|
| TONG   |               |            |  45,000K|  30,000K|15,000K|      0 |      0 |     0 |
|        |               | % Tong     |   100%  |  66.7%  |33.3%  |   0%   |   0%   |  0%   |
```

---

## 7. Tich Hop LMS — C5 Dependency

### 7.1 Integration Points

| Su kien LMS (C5) | Hanh dong ERP (C4) | But toan |
|---|---|---|
| Student ENROLLED (C5 webhook) | Tao student_receivable | Dr 1313 / Cr 3387.1 (neu KH dat coc) |
| Payment CONFIRMED (C4 internal) | Trigger C5 enrollment activation | — |
| Monthly cron | Phan bo DT pro-rata | Dr 3387.1 / Cr 5115 |
| Course COMPLETED (C5 webhook) | Kiem tra 3387.1 = 0 | Dr 3387.1 / Cr 5115 (neu con du) |
| Student DROPPED (C5 webhook) | Tinh hoan theo policy | Refund flow |
| Course CANCELLED by school (C5) | Hoan toan bo | Dr 3387.1 / Cr 112 |

### 7.2 LMS Integration Interface

```typescript
// C4 listens to C5 enrollment events via webhook / event bus
interface LMSEnrollmentEvent {
  event_type: 'ENROLLED' | 'COMPLETED' | 'DROPPED' | 'SUSPENDED';
  student_id: string;
  course_id: string;
  enrollment_date: Date;
  course_start_date: Date;
  course_end_date: Date;
  list_price: number;            // VND
  discount_applied: number;
  final_price: number;
  payment_plan: 'FULL' | 'INSTALLMENT' | 'UPFRONT_DEFERRED';
}

// C4 sends to C5 after payment confirmed
interface PaymentConfirmedEvent {
  student_id: string;
  course_id: string;
  receipt_number: string;
  amount_paid: number;
  paid_at: Date;
  payment_method: string;
  einvoice_serial: string;       // TT 99/2025 bien nhan serial
}
```

### 7.3 Student ID Mapping

```typescript
{
  erp_student_id: uuid,
  lms_student_id: string,        // External C5 LMS ID
  name: string,
  email: string,
  phone: string,
  sync_status: 'SYNCED' | 'PENDING' | 'ERROR',
  last_synced_at: Date,
}
```

---

## 8. Database Schema

### Table: `tuition_receipts` (UPDATED)

```typescript
@Entity('tuition_receipts')
export class TuitionReceipt {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ length: 30, unique: true }) receipt_number: string;      // BN-2026-HN-0001
  @Column({ length: 30, nullable: true }) einvoice_serial: string;   // TT 99/2025 HDDТ serial
  @Column({ type: 'date' }) receipt_date: Date;
  @Column({ type: 'uuid' }) student_id: string;
  @Column({ length: 200 }) student_name: string;
  @Column({ length: 20 }) student_code: string;
  @Column({ type: 'uuid' }) course_id: string;
  @Column({ length: 300 }) course_name: string;
  @Column({ type: 'date' }) course_start_date: Date;
  @Column({ type: 'date' }) course_end_date: Date;
  @Column({ type: 'uuid' }) enrollment_id: string;
  @Column({ type: 'bigint' }) amount_gross: number;
  @Column({ type: 'bigint', default: 0 }) discount_amount: number;
  @Column({ type: 'bigint', default: 0 }) vat_amount: number;
  @Column({ type: 'bigint' }) amount_net: number;
  @Column({ type: 'enum', enum: ['CASH', 'BANK_TRANSFER', 'CARD', 'MOMO', 'ZALOPAY'] })
  payment_method: PaymentMethod;
  @Column({ length: 100, nullable: true }) bank_reference: string;
  @Column({ type: 'enum', enum: ['PENDING', 'RECEIVED', 'BOUNCED', 'REFUNDED'], default: 'PENDING' })
  payment_status: ReceiptStatus;
  @Column({ type: 'enum', enum: ['FULL', 'INSTALLMENT', 'UPFRONT_DEFERRED'] })
  payment_plan: PaymentPlan;
  @Column({ type: 'uuid' }) collector_id: string;
  @Column({ type: 'uuid' }) branch_id: string;
  @Column({ type: 'uuid', nullable: true }) deferred_revenue_record_id: string;
  @Column({ type: 'uuid', nullable: true }) journal_entry_id: string;
  // C5 LMS integration
  @Column({ type: 'boolean', default: false }) lms_enrollment_triggered: boolean;
  @Column({ type: 'timestamptz', nullable: true }) lms_enrollment_at: Date;
  @Column({ type: 'text', nullable: true }) notes: string;
  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}
```

### Table: `student_receivables`, `revenue_recognition_schedule`

(Xem schema trong phien ban truoc — khong co thay doi trong update nay)

---

## 9. API Endpoints

```
POST   /api/finance/tuition/receipts              - Tao bien nhan hoc phi
GET    /api/finance/tuition/receipts              - List (filter: date, student, course)
GET    /api/finance/tuition/receipts/:id          - Chi tiet bien nhan
POST   /api/finance/tuition/receipts/:id/confirm  - Xac nhan nhan tien → trigger HDDТ + LMS
POST   /api/finance/tuition/refunds               - Xu ly hoan tien

GET    /api/finance/tuition/receivables           - Danh sach cong no
GET    /api/finance/tuition/receivables/aging     - Aging report
GET    /api/finance/tuition/receivables/overdue   - Danh sach qua han

GET    /api/finance/tuition/recognition-schedule  - Lich phan bo DT
POST   /api/finance/tuition/recognition/run-month - Chay job phan bo thang

GET    /api/finance/tuition/reports/revenue       - Bao cao DT theo ky / khoa / stream
GET    /api/finance/tuition/reports/collection    - Hieu qua thu hoc phi
GET    /api/finance/tuition/reports/ltv           - LTV dashboard per alumni
```

---

## 10. Ghi Chu Tuan Thu Phap Ly

1. **Mien VAT giao duc**: Theo Nghi dinh 123, dich vu dao tao theo chuong trinh Nha nuoc quy dinh thuong mien VAT. Kiem tra cu the tung khoa — incubator F&B safety co the duoc mien.

2. **Bien nhan dien tu (TT 99/2025)**: Bat buoc phat hanh e-receipt trong 24h ke tu khi nhan tien hoc phi. Luu so serial trong tuition_receipts.einvoice_serial.

3. **Revenue recognition (VAS 14)**: PHAI ghi nhan DT khi "hoan thanh phan phan dich vu tuong ung". KHONG ghi 5115 ngay khi thu tien neu khoa > 30 ngay.

4. **C5 dependency**: Khong duoc mo khoa hoc tren LMS truoc khi C4 xac nhan payment. Flow: C4 confirm → trigger C5 activation. Tranh truong hop hoc vien hoc roi khong tra tien.

5. **HDDТ khi hoan**: Neu bien nhan da phat hanh → phai huy hoac dieu chinh bien nhan theo NĐ 70/2025 quy trinh cancellation. Xem C4-EINVOICE-FLOW.md.

6. **Alumni supply conversion tracking**: Sau khi khoa hoc ket thuc, finance tracking xem hoc vien co chuyen sang khach hang supply (5116) khong → input cho LTV calculation.

---

*End of C4-TUITION-REVENUE.md — Updated 2026-04-21*
