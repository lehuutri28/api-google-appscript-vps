# ADR-0022: Financial Planning + AR/AP Aging Module

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ kế toán Nhi verify TK TT 99/2025 + Letri cấp credit limit 5 KH NMVAT + Opus CEO ACK)
> Reviewers: Opus CEO ERP, C1 BE, C9 FE/UX, Kế toán Nhi, Letri

---

## Bối cảnh

**Vua An Toàn** vận hành 5 chi nhánh (PLHCM / PLHN / PLCT / PLDN / NMVAT). NMVAT là chi nhánh sản xuất, bán B2B cho 5 KH lớn (PLHCM, PLHN, PLCT, PLDN, KH_AV — Anh Việt) và B2C qua website. Mỗi chi nhánh có tài khoản ngân hàng riêng — doanh thu phải gán đúng location_id theo TK NH nhận tiền (memory rule: bank account per location).

**Vấn đề hiện tại (2026-Q2):**

1. **Công nợ KH (AR)**: 5 KH B2B NMVAT có công nợ tích lũy nhưng không có hạn mức tín dụng kiểm soát, không có aging report tự động → kế toán theo dõi thủ công Excel.
2. **Công nợ NCC (AP)**: Không tracking độ tuổi khoản phải trả → có rủi ro trả trễ, mất ưu đãi NCC.
3. **Ngân sách**: Không có budget per chi nhánh → không biết vượt chi hay không.
4. **Đối chiếu NH**: 5 TK ngân hàng đối chiếu thủ công tháng 1 lần → chậm phát hiện sai lệch.
5. **Dự báo cash flow**: CEO không thấy trước được thanh khoản 30/60/90 ngày.
6. **Tuân thủ TT 99/2025**: Chế độ kế toán mới yêu cầu hạch toán đúng TK 131 (AR) / TK 331 (AP) / TK 1121-1122 (Bank) — hiện chưa map đầy đủ trong ERP.
7. **Thu phải phân loại chịu thuế**: Cờ `chiu_thue=TRUE` chỉ áp dụng cho thu có doanh thu thuế. Hoàn NCC / vốn góp / bồi thường BH KHÔNG cộng vào DT thuế — module tài chính phải tuân thủ rule này.

**Tại sao quyết định ngay:**

- Module commerce/payments đã có `payments` + `invoices` skeleton → tích hợp native thay vì build riêng.
- Mở rộng B2B tăng giá trị đơn hàng → risk AR ngày càng lớn nếu không có credit limit control.
- Audit log tài chính yêu cầu lưu trữ 10 năm theo luật kế toán VN → cần bắt đầu ngay.

---

## Quyết định

**Xây dựng module Financial Planning + AR/AP Aging tích hợp trong ERP**, với:

1. **10 bảng schema** (migrations 0177-0186) quản lý toàn bộ: budget → cash flow forecast → AR invoice/payment → AP bill/payment → credit limit → bank reconciliation.
2. **15-18 endpoint REST** dưới namespace `/admin/finance/*`, phân quyền RBAC role `FINANCE_MANAGER`, `ACCOUNTANT`, `ADMIN`.
3. **AR Aging 5 bucket** (Current / 1-30 / 31-60 / 61-90 / 90+) với action tier tự động.
4. **Credit limit control** cho 5 KH NMVAT — block tạo đơn mới nếu vượt hạn mức.
5. **Bank reconciliation auto-match** với confidence score — auto-accept >90%, manual review 50-90%.
6. **Invoice void-only** — TUYỆT ĐỐI KHÔNG hard-delete invoice (audit trail + luật kế toán).
7. **Cron daily AR reminder** (07:00-21:59, tránh giờ kiêng 22h-7h).
8. **Multi-tenant + RLS Wave 3** — mọi query BẮT BUỘC filter `tenant_id`.

---

## Schema Design (10 bảng)

### Migration sequence: 0177-0186

---

### 0177 — `budget_categories`

```sql
CREATE TABLE budget_categories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  code          VARCHAR(32) NOT NULL,     -- NL / NHAN_CONG / MARKETING / VAN_HANH / KHAC
  name          VARCHAR(128) NOT NULL,    -- Nguyên liệu / Nhân công / Marketing / Vận hành / Khác
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, code)
);

CREATE INDEX idx_budget_categories_tenant ON budget_categories(tenant_id);
```

---

### 0178 — `budgets`

```sql
CREATE TABLE budgets (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  location_id         UUID NOT NULL REFERENCES branches(id),   -- 1 trong 5 CN
  category_id         UUID NOT NULL REFERENCES budget_categories(id),
  period_type         VARCHAR(8) NOT NULL,   -- MONTHLY / QUARTERLY / YEARLY
  period_label        VARCHAR(16) NOT NULL,  -- '2026-04' / '2026-Q2' / '2026'
  period_start        DATE NOT NULL,
  period_end          DATE NOT NULL,
  allocated_amount    NUMERIC(18,2) NOT NULL DEFAULT 0,
  spent_amount        NUMERIC(18,2) NOT NULL DEFAULT 0,   -- cập nhật khi ap_payment ghi sổ
  alert_threshold_pct INT NOT NULL DEFAULT 80,            -- cảnh báo khi spent >= 80% allocated
  status              VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',  -- ACTIVE / CLOSED / FROZEN
  created_by          UUID REFERENCES users(id),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, location_id, category_id, period_label)
);

CREATE INDEX idx_budgets_tenant_loc_period ON budgets(tenant_id, location_id, period_label);
CREATE INDEX idx_budgets_status ON budgets(tenant_id, status);
```

---

### 0179 — `cash_flow_forecasts`

```sql
CREATE TABLE cash_flow_forecasts (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  location_id           UUID REFERENCES branches(id),    -- NULL = toàn công ty
  period_start          DATE NOT NULL,
  period_end            DATE NOT NULL,
  -- Dự báo
  forecasted_inflow     NUMERIC(18,2) NOT NULL DEFAULT 0,   -- AR expected + advance
  forecasted_outflow    NUMERIC(18,2) NOT NULL DEFAULT 0,   -- AP expected + payroll
  forecasted_net        NUMERIC(18,2) GENERATED ALWAYS AS (forecasted_inflow - forecasted_outflow) STORED,
  -- Thực tế (cập nhật cuối kỳ)
  actual_inflow         NUMERIC(18,2),
  actual_outflow        NUMERIC(18,2),
  actual_net            NUMERIC(18,2) GENERATED ALWAYS AS
                          (COALESCE(actual_inflow,0) - COALESCE(actual_outflow,0)) STORED,
  -- Metadata
  model_version         VARCHAR(16) DEFAULT 'v1',          -- khi có ML forecast sau
  generated_at          TIMESTAMPTZ DEFAULT NOW(),
  notes                 TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, location_id, period_start, period_end)
);

CREATE INDEX idx_cf_forecasts_tenant_period ON cash_flow_forecasts(tenant_id, period_start, period_end);
```

---

### 0180 — `ar_invoices`

```sql
CREATE TABLE ar_invoices (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  invoice_no            VARCHAR(32) NOT NULL,             -- VAT-2026-001234
  customer_id           UUID NOT NULL REFERENCES customers(id),
  location_id_revenue   UUID NOT NULL REFERENCES branches(id),  -- CN nơi phát sinh DT
  issue_date            DATE NOT NULL,
  due_date              DATE NOT NULL,
  -- Tài chính
  subtotal              NUMERIC(18,2) NOT NULL DEFAULT 0,
  tax_amount            NUMERIC(18,2) NOT NULL DEFAULT 0,
  total                 NUMERIC(18,2) NOT NULL DEFAULT 0,
  paid                  NUMERIC(18,2) NOT NULL DEFAULT 0,
  balance               NUMERIC(18,2) GENERATED ALWAYS AS (total - paid) STORED,
  -- Phân loại thuế (memory rule: chiu_thue=TRUE mới cộng DT thuế)
  chiu_thue             BOOLEAN NOT NULL DEFAULT TRUE,
  -- Aging
  days_outstanding      INT GENERATED ALWAYS AS
                          (CASE WHEN status = 'PAID' THEN 0
                                ELSE GREATEST(0, CURRENT_DATE - issue_date) END) STORED,
  aging_bucket          VARCHAR(16),  -- CURRENT / D1_30 / D31_60 / D61_90 / D90_PLUS
  -- Trạng thái
  status                VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
  -- DRAFT / SENT / PARTIAL / PAID / OVERDUE / VOID
  void_reason           TEXT,
  void_at               TIMESTAMPTZ,
  void_by               UUID REFERENCES users(id),
  -- Late fee
  late_fee_applied      NUMERIC(18,2) NOT NULL DEFAULT 0,
  late_fee_rate_pct     NUMERIC(5,2) DEFAULT 1.0,  -- 1% theo tier 31-60
  -- Liên kết đơn hàng gốc
  source_order_id       UUID REFERENCES orders(id),
  source_type           VARCHAR(16) DEFAULT 'SALE',  -- SALE / ADJUSTMENT / LATE_FEE
  -- Hạch toán TT 99/2025
  accounting_tk_debit   VARCHAR(8) DEFAULT '131',   -- TK 131 Phải thu KH
  accounting_tk_credit  VARCHAR(8) DEFAULT '511',   -- TK 511 Doanh thu
  -- Audit
  sent_at               TIMESTAMPTZ,
  reminder_count        INT NOT NULL DEFAULT 0,
  last_reminder_at      TIMESTAMPTZ,
  created_by            UUID REFERENCES users(id),
  updated_at            TIMESTAMPTZ DEFAULT NOW(),
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, invoice_no)
);

CREATE INDEX idx_ar_invoices_tenant_customer ON ar_invoices(tenant_id, customer_id);
CREATE INDEX idx_ar_invoices_tenant_status ON ar_invoices(tenant_id, status);
CREATE INDEX idx_ar_invoices_tenant_loc_period ON ar_invoices(tenant_id, location_id_revenue, issue_date);
CREATE INDEX idx_ar_invoices_due_date ON ar_invoices(tenant_id, due_date) WHERE status NOT IN ('PAID','VOID');
-- Partial index cho aging query hiệu suất cao
CREATE INDEX idx_ar_invoices_aging ON ar_invoices(tenant_id, aging_bucket) WHERE status NOT IN ('PAID','VOID');
```

---

### 0181 — `ar_payments`

```sql
CREATE TABLE ar_payments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  invoice_id            UUID NOT NULL REFERENCES ar_invoices(id),
  payment_date          DATE NOT NULL,
  amount                NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  method                VARCHAR(16) NOT NULL,  -- TRANSFER / CASH / CARD / OFFSET
  bank_account_received_id UUID REFERENCES bank_accounts(id),  -- TK NH CN nhận tiền
  reference_no          VARCHAR(64),            -- số tham chiếu NH
  notes                 TEXT,
  -- Hạch toán TT 99/2025
  accounting_tk_debit   VARCHAR(8) DEFAULT '1121',  -- TK 1121 Tiền gửi NH
  accounting_tk_credit  VARCHAR(8) DEFAULT '131',   -- TK 131 Phải thu KH
  -- Reconciliation link
  reconciliation_item_id UUID,  -- link sau khi bank rec xác nhận
  created_by            UUID REFERENCES users(id),
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ar_payments_tenant_invoice ON ar_payments(tenant_id, invoice_id);
CREATE INDEX idx_ar_payments_tenant_date ON ar_payments(tenant_id, payment_date);
CREATE INDEX idx_ar_payments_bank_account ON ar_payments(bank_account_received_id, payment_date);
```

---

### 0182 — `ap_bills`

```sql
CREATE TABLE ap_bills (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  bill_no               VARCHAR(32) NOT NULL,              -- số chứng từ NCC
  vendor_id             UUID NOT NULL REFERENCES vendors(id),
  location_id           UUID REFERENCES branches(id),      -- CN chịu chi phí
  category_id           UUID REFERENCES budget_categories(id),  -- link budget
  issue_date            DATE NOT NULL,
  due_date              DATE NOT NULL,
  subtotal              NUMERIC(18,2) NOT NULL DEFAULT 0,
  tax_amount            NUMERIC(18,2) NOT NULL DEFAULT 0,
  total                 NUMERIC(18,2) NOT NULL DEFAULT 0,
  paid                  NUMERIC(18,2) NOT NULL DEFAULT 0,
  balance               NUMERIC(18,2) GENERATED ALWAYS AS (total - paid) STORED,
  -- Aging
  days_outstanding      INT GENERATED ALWAYS AS
                          (CASE WHEN status = 'PAID' THEN 0
                                ELSE GREATEST(0, CURRENT_DATE - issue_date) END) STORED,
  aging_bucket          VARCHAR(16),  -- CURRENT / D1_30 / D31_60 / D61_90 / D90_PLUS
  status                VARCHAR(16) NOT NULL DEFAULT 'DRAFT',
  -- DRAFT / APPROVED / PARTIAL / PAID / OVERDUE / VOID
  void_reason           TEXT,
  -- Hạch toán TT 99/2025
  accounting_tk_debit   VARCHAR(8) DEFAULT '154',   -- TK 154 hoặc 6xx chi phí
  accounting_tk_credit  VARCHAR(8) DEFAULT '331',   -- TK 331 Phải trả NCC
  -- Link với purchase order
  source_po_id          UUID,
  -- Budget impact flag
  budget_updated        BOOLEAN NOT NULL DEFAULT FALSE,
  created_by            UUID REFERENCES users(id),
  updated_at            TIMESTAMPTZ DEFAULT NOW(),
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, bill_no, vendor_id)
);

CREATE INDEX idx_ap_bills_tenant_vendor ON ap_bills(tenant_id, vendor_id);
CREATE INDEX idx_ap_bills_tenant_status ON ap_bills(tenant_id, status);
CREATE INDEX idx_ap_bills_tenant_loc_period ON ap_bills(tenant_id, location_id, issue_date);
CREATE INDEX idx_ap_bills_aging ON ap_bills(tenant_id, aging_bucket) WHERE status NOT IN ('PAID','VOID');
```

---

### 0183 — `ap_payments`

```sql
CREATE TABLE ap_payments (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id               UUID NOT NULL REFERENCES tenants(id),
  bill_id                 UUID NOT NULL REFERENCES ap_bills(id),
  payment_date            DATE NOT NULL,
  amount                  NUMERIC(18,2) NOT NULL CHECK (amount > 0),
  method                  VARCHAR(16) NOT NULL,   -- TRANSFER / CASH / OFFSET
  bank_account_paid_from_id UUID REFERENCES bank_accounts(id),  -- TK NH chi trả
  reference_no            VARCHAR(64),
  notes                   TEXT,
  -- Hạch toán TT 99/2025
  accounting_tk_debit     VARCHAR(8) DEFAULT '331',   -- TK 331 Phải trả NCC
  accounting_tk_credit    VARCHAR(8) DEFAULT '1121',  -- TK 1121 Tiền gửi NH
  -- Budget link: cập nhật budgets.spent_amount sau khi thanh toán
  budget_id               UUID REFERENCES budgets(id),
  reconciliation_item_id  UUID,
  created_by              UUID REFERENCES users(id),
  created_at              TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ap_payments_tenant_bill ON ap_payments(tenant_id, bill_id);
CREATE INDEX idx_ap_payments_tenant_date ON ap_payments(tenant_id, payment_date);
CREATE INDEX idx_ap_payments_bank_account ON ap_payments(bank_account_paid_from_id, payment_date);
```

---

### 0184 — `customer_credit_limits`

```sql
CREATE TABLE customer_credit_limits (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  customer_id         UUID NOT NULL REFERENCES customers(id),
  credit_limit        NUMERIC(18,2) NOT NULL DEFAULT 0,   -- VND, Letri set thủ công
  current_outstanding NUMERIC(18,2) NOT NULL DEFAULT 0,   -- tổng balance ar_invoices chưa PAID
  available_credit    NUMERIC(18,2) GENERATED ALWAYS AS
                        (credit_limit - current_outstanding) STORED,
  grace_period_days   INT NOT NULL DEFAULT 7,             -- số ngày gia hạn sau due_date
  auto_block_enabled  BOOLEAN NOT NULL DEFAULT TRUE,      -- block đơn nếu vượt limit
  last_review_at      DATE,
  last_review_by      UUID REFERENCES users(id),
  notes               TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, customer_id)
);

CREATE INDEX idx_credit_limits_tenant ON customer_credit_limits(tenant_id);
CREATE INDEX idx_credit_limits_outstanding ON customer_credit_limits(tenant_id, current_outstanding)
  WHERE auto_block_enabled = TRUE;
```

---

### 0185 — `bank_reconciliations`

```sql
CREATE TABLE bank_reconciliations (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id               UUID NOT NULL REFERENCES tenants(id),
  bank_account_id         UUID NOT NULL REFERENCES bank_accounts(id),
  period_start            DATE NOT NULL,
  period_end              DATE NOT NULL,
  -- Số dư
  opening_balance_book    NUMERIC(18,2) NOT NULL DEFAULT 0,
  ending_balance_book     NUMERIC(18,2) NOT NULL DEFAULT 0,   -- sổ ERP
  ending_balance_bank     NUMERIC(18,2),                       -- sao kê NH thật (manual entry)
  difference              NUMERIC(18,2) GENERATED ALWAYS AS
                            (COALESCE(ending_balance_bank,0) - ending_balance_book) STORED,
  -- Trạng thái
  status                  VARCHAR(16) NOT NULL DEFAULT 'PENDING',
  -- PENDING / IN_PROGRESS / RECONCILED / DISCREPANCY
  statement_file_url      TEXT,       -- URL file sao kê upload (S3/Drive)
  auto_match_run_at       TIMESTAMPTZ,
  auto_match_count        INT DEFAULT 0,   -- số giao dịch auto-match thành công
  manual_review_count     INT DEFAULT 0,   -- số giao dịch cần review
  reconciled_by           UUID REFERENCES users(id),
  reconciled_at           TIMESTAMPTZ,
  notes                   TEXT,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (tenant_id, bank_account_id, period_start, period_end)
);

CREATE INDEX idx_bank_recs_tenant_account ON bank_reconciliations(tenant_id, bank_account_id);
CREATE INDEX idx_bank_recs_status ON bank_reconciliations(tenant_id, status);
```

---

### 0186 — `bank_reconciliation_items`

```sql
CREATE TABLE bank_reconciliation_items (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  rec_id            UUID NOT NULL REFERENCES bank_reconciliations(id) ON DELETE CASCADE,
  -- Loại item
  transaction_type  VARCHAR(24) NOT NULL,
  -- MATCH / MISSING_BOOK / MISSING_BANK / PARTIAL_MATCH
  -- Giao dịch NH (từ statement)
  bank_date         DATE,
  bank_amount       NUMERIC(18,2),
  bank_description  TEXT,
  bank_ref_no       VARCHAR(64),
  -- Giao dịch ERP (ar_payment hoặc ap_payment)
  erp_payment_id    UUID,             -- UUID của ar_payments hoặc ap_payments
  erp_payment_type  VARCHAR(8),       -- AR / AP
  erp_date          DATE,
  erp_amount        NUMERIC(18,2),
  erp_ref_no        VARCHAR(64),
  -- Confidence
  match_confidence  INT,              -- 0-100, tính bởi auto-match algorithm
  -- Resolve
  status            VARCHAR(16) NOT NULL DEFAULT 'PENDING',
  -- PENDING / CONFIRMED / DISPUTED / IGNORED
  resolved_by       UUID REFERENCES users(id),
  resolved_at       TIMESTAMPTZ,
  notes             TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_rec_items_rec_id ON bank_reconciliation_items(rec_id);
CREATE INDEX idx_rec_items_tenant_type ON bank_reconciliation_items(tenant_id, transaction_type);
CREATE INDEX idx_rec_items_status ON bank_reconciliation_items(tenant_id, status);
```

---

### Audit Log Coverage

Mọi mutation trên 10 bảng trên BẮT BUỘC ghi vào bảng `audit_logs` hiện có với:

```
table_name, record_id, action (INSERT/UPDATE/VOID), changed_by, changed_at, old_value JSONB, new_value JSONB
```

Retention: **10 năm** theo Luật Kế Toán VN 2015, Điều 41.

---

## Endpoints REST (15 endpoint)

### Budget

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/admin/finance/budgets?period=2026-Q2&location=HCM` | Danh sách ngân sách theo CN/kỳ |
| POST | `/admin/finance/budgets` | Tạo budget mới (FINANCE_MANAGER) |
| PUT | `/admin/finance/budgets/:id` | Cập nhật allocated_amount / threshold |
| GET | `/admin/finance/budgets/alerts` | Budget đang vượt/sắp vượt threshold (spent >= alert_threshold_pct%) |

### Cash Flow Forecast

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/admin/finance/cash-flow-forecast?period=next-90-days&location=HCM` | Dự báo 30/60/90 ngày |
| POST | `/admin/finance/cash-flow-forecast/generate` | Trigger tái tính forecast từ AR/AP data |

### AR — Accounts Receivable

| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/admin/finance/ar-invoices` | Tạo invoice mới (tự động gắn aging_bucket) |
| POST | `/admin/finance/ar-invoices/:id/send` | Gửi invoice qua email + Zalo KH |
| POST | `/admin/finance/ar-payments` | Ghi nhận thanh toán (cập nhật ar_invoices.paid + credit limit) |
| GET | `/admin/finance/ar-aging?location=HCM&customer=PLHCM` | Báo cáo aging 5 bucket |
| POST | `/admin/finance/ar-invoices/:id/late-fee` | Apply phạt trễ hạn (tạo invoice mới type=LATE_FEE) |
| POST | `/admin/finance/ar-invoices/:id/void` | Void invoice (KHÔNG delete, ghi void_reason) |

### AP — Accounts Payable

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/admin/finance/ap-aging?vendor_category=NL` | Báo cáo aging AP theo nhóm NCC |
| POST | `/admin/finance/ap-payments` | Ghi nhận thanh toán NCC (cập nhật ap_bills.paid + budgets.spent_amount) |

### Credit Limit

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/admin/finance/credit-limits/:customerId` | Xem hạn mức + outstanding hiện tại |
| PUT | `/admin/finance/credit-limits/:customerId` | Cập nhật credit_limit (chỉ ADMIN / Letri) |
| POST | `/admin/finance/credit-limits/:customerId/check?order_amount=X` | Check trước khi tạo đơn B2B — trả `{allowed: bool, available_credit, shortage}` |

### Bank Reconciliation

| Method | Path | Mô tả |
|--------|------|-------|
| POST | `/admin/finance/bank-reconciliations` | Mở kỳ đối chiếu + upload file sao kê |
| POST | `/admin/finance/bank-reconciliations/:id/auto-match` | Chạy thuật toán auto-match |
| PUT | `/admin/finance/bank-reconciliations/items/:itemId/resolve` | Kế toán confirm / dispute 1 item |
| POST | `/admin/finance/bank-reconciliations/:id/close` | Đóng kỳ, ghi reconciled_by + reconciled_at |

### Financial Dashboard & Reports

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/admin/finance/dashboard?period=2026-04&location=HCM` | P&L tháng: DT / CP / lợi nhuận / AR tổng / AP tổng |
| GET | `/admin/finance/financial-statement?type=cash_flow&period=2026-Q1` | Báo cáo tài chính: cash_flow / income_statement / balance_sheet_summary |

**Tổng: 18 endpoint** (vượt tối thiểu 15, phủ đầy đủ các module).

---

## AR Aging Buckets (Standard)

| Bucket | Days Outstanding | TK Hạch Toán | Action Tier |
|--------|-----------------|--------------|-------------|
| CURRENT | 0 | 131 | Không cần |
| D1_30 | 1-30 ngày | 131 | Gửi reminder nhẹ (1 lần) |
| D31_60 | 31-60 ngày | 131 | Reminder quyết liệt + late fee 1%/tháng |
| D61_90 | 61-90 ngày | 131 | Block tạo đơn mới + gọi điện KH |
| D90_PLUS | > 90 ngày | 1311 (khó thu) | Chuyển TK khó thu + cân nhắc pháp lý |

**Cron daily reminder (07:00 sáng):**

```
FOR each ar_invoice WHERE status IN ('SENT','PARTIAL','OVERDUE') AND balance > 0:
  recalculate days_outstanding
  update aging_bucket
  IF aging_bucket = 'D1_30' AND reminder_count = 0:
    send gentle_reminder → email
    reminder_count++, last_reminder_at = NOW()
  IF aging_bucket = 'D31_60' AND last_reminder_at < NOW() - 7 days:
    send firm_reminder + late_fee_notice → email + Zalo
    trigger apply_late_fee (1%) if not yet applied
  IF aging_bucket = 'D61_90':
    flag customer_credit_limits.auto_block = TRUE
    send collection notice
  IF aging_bucket = 'D90_PLUS':
    flag LEGAL_REVIEW for accountant dashboard
```

Giờ gửi thực tế: **07:00-21:59** (tránh khung kiêng 22:00-06:59).

---

## Bank Reconciliation Auto-Match Algorithm

```
INPUT: CSV/Excel statement upload (date, amount, description, ref_no)

STEP 1 — Parse:
  - Normalize date format (dd/mm/yyyy → ISO)
  - Strip formatting từ amount (1.000.000 → 1000000)
  - Extract ref_no bằng regex: [A-Z]{2,4}-\d{4,10}

STEP 2 — Exact Match (confidence = 100):
  - amount = ar_payment.amount AND date BETWEEN (payment_date - 1) AND (payment_date + 3)
  - AND description CONTAINS invoice_no
  → Auto-confirm, reconciliation_item.status = CONFIRMED

STEP 3 — High Confidence (70-99):
  - amount match EXACT + date window ±3 ngày (không có ref match) → 85
  - amount match EXACT + ref_no match (không có date match) → 80
  - amount ±0.5% + date ±3 ngày + ref_no → 75
  → status = PENDING, hiển thị để kế toán 1-click confirm

STEP 4 — Low Confidence (50-69):
  - amount match ±1% + date ±7 ngày → 55
  → status = PENDING, gắn cờ REVIEW_NEEDED

STEP 5 — Flag MISSING_BOOK (bank có, ERP không có):
  - Nếu không match được bất kỳ payment nào → tạo item type=MISSING_BOOK
  - Alert kế toán để kiểm tra và tạo entry nếu cần

STEP 6 — Flag MISSING_BANK (ERP có, bank không có):
  - ar_payment / ap_payment trong kỳ chưa matched → item type=MISSING_BANK
  - Alert: giao dịch đã ghi sổ nhưng chưa có trên sao kê NH

OUTPUT: {
  total_rows: N,
  auto_confirmed: X,
  pending_review: Y,
  missing_book: Z,
  missing_bank: W,
  reconciliation_status: 'IN_PROGRESS' | 'RECONCILED'
}
```

---

## Lý do

### Tại sao tích hợp ERP thay vì phần mềm kế toán riêng?

| Tiêu chí | Tích hợp ERP | Phần mềm KT riêng (MISA, Fast) |
|----------|-------------|-------------------------------|
| Link với đơn hàng, kho | Native FK, real-time | API sync, độ trễ 1 ngày |
| Credit limit block đơn | 1 middleware check | Webhook + sync phức tạp |
| Audit log thống nhất | Shared table | Duplicate + reconcile |
| AR aging tự động | 1 cron + query | Export → tính Excel thủ công |
| Multi-tenant RLS | Dùng RBAC hiện có | Re-implement |
| Budget per chi nhánh | FK branches | Cấu trúc chart of accounts khác |

MISA AMIS vẫn được dùng để **xuất báo cáo thuế + quyết toán** (ADR-0010). Module này xử lý **operational finance** — không thay thế MISA, mà bổ sung.

### Tại sao void thay vì delete?

- Luật Kế Toán VN 2015, Điều 19: chứng từ kế toán không được hủy trong thời gian lưu trữ.
- Audit trail bắt buộc — kế toán viên cần xem lịch sử mọi invoice kể cả đã hủy.
- MISA AMIS export validator (ADR-0010) cần ID invoice nhất quán.

### Tại sao NUMERIC(18,2) thay vì FLOAT?

- Float có sai số dấu phẩy động → sai tiền tệ. NUMERIC chính xác tuyệt đối.

### Tại sao bank reconciliation trong ERP thay vì spreadsheet?

- 5 TK × 12 tháng = 60 lần đối chiếu/năm thủ công → quá tốn thời gian kế toán.
- Auto-match algorithm giảm 60-80% workload thủ công (estimate từ benchmark industry).
- MISSING_BOOK alert phát hiện gian lận / nhầm lẫn giao dịch sớm hơn.

---

## Hệ quả

### Tích cực

1. **AR Aging tự động** — kế toán không cần Excel tính tay, alert đúng bucket.
2. **Credit limit B2B** — tránh rủi ro 5 KH NMVAT nợ vượt hạn mức.
3. **Budget control per CN** — CEO thấy ngay CN nào over-budget.
4. **Bank rec tốc độ** — auto-match giảm 60-80% thời gian đối chiếu.
5. **Cash flow forecast** — thanh khoản 30/60/90 ngày visible.
6. **TT 99/2025 compliance** — TK 131/331/1121 được map đúng ngay từ đầu.

### Rủi ro / Hệ quả cần chú ý

1. **Migration 0177-0186** — 10 migration phải coordinate với các CEO khác đang có migration đang pending (xem TASK_LOG để check số tiếp theo).
2. **Bank accounts table** — ADR này reference `bank_accounts` table. Nếu chưa tồn tại cần tạo migration riêng trước 0177 (check schema hiện tại).
3. **Customers/vendors table** — Reference `customers` và `vendors` — verify FK tồn tại.
4. **MISA sync** — Module này KHÔNG tự đẩy sang MISA. Kế toán Nhi cần export thủ công theo quy trình ADR-0010 sau khi reconcile.
5. **Late fee legal** — Tỷ lệ late fee 1%/tháng cần kế toán Nhi verify có phù hợp điều khoản hợp đồng B2B với 5 KH NMVAT không.
6. **Credit limit values** — Letri phải cung cấp credit limit cụ thể cho 5 KH (PLHCM/PLHN/PLCT/PLDN/KH_AV) trước khi go-live feature block đơn.

---

## Alternatives đã xem xét

### Alt 1: Dùng MISA AMIS làm AR/AP chính

**Bác bỏ vì:** MISA không có API real-time để block đơn hàng khi credit limit vượt. Không link với order flow ERP native. Đã có ADR-0010 cho vai trò MISA (export thuế).

### Alt 2: Build module tài chính standalone (microservice riêng)

**Bác bỏ vì:** Tạo phụ thuộc network + sync phức tạp. RBAC phải duplicate. Audit log phân tán. Với scale hiện tại (5 CN, <1000 invoice/tháng) không cần microservice.

### Alt 3: Quickbooks / Xero tích hợp qua API

**Bác bỏ vì:** Chi phí SaaS $50-200/tháng + data ở ngoài → vi phạm data residency nội bộ + phụ thuộc vendor nước ngoài. Không có tiếng Việt + TT 99/2025 mapping.

### Alt 4: Chỉ làm AR Aging, defer budget + bank rec

**Bác bỏ vì:** 3 module (AR aging + credit limit + bank rec) có data overlap — build cùng 1 lần tránh migration sau này phức tạp hơn. Effort tăng thêm 20% nếu tách phase.

---

## Tham khảo

- **TT 99/2025/TT-BTC** — Thông tư hướng dẫn chế độ kế toán doanh nghiệp mới
- **Luật Kế Toán VN 2015** (88/2015/QH13) — Điều 19 (chứng từ), Điều 41 (lưu trữ 10 năm)
- **ADR-0010** — MISA AMIS Excel Export Validator (vai trò xuất thuế của MISA)
- **ADR-0009** — Payroll 3P Compliance VN (pattern multi-tenant + audit log)
- **Memory rule:** `project_thu_phai_phan_loai_chiu_thue` — cờ `chiu_thue=TRUE` phân loại DT thuế
- **Memory rule:** `project_nmvat_only_5_b2b_customers` — 5 KH NMVAT hợp lệ
- **Memory rule:** `bank account per location` — mỗi TK NH gắn 1 location_id
- **Industry benchmark:** SAP B1 AR Aging report, QuickBooks bank reconciliation UX
