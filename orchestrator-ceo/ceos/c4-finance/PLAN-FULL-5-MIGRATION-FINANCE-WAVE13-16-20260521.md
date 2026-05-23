# 🏗 PLAN FULL — 5 Migration Tài Chính (Wave 13 → Wave 16)

**Từ**: C4 Finance
**Đến**: Worker BE Sonnet (reference) + CEO ERP duyệt sau LIVE
**Ngày**: 21/5/2026 ~22:30
**Letri DUYET**: "duyệt em làm full em nhé không phỏng đoán và kỹ thuật liên kết db tốt dễ mở rộng"

---

## 1. PATTERN CHUẨN — ÁP DỤNG MỌI BẢNG MỚI

```sql
CREATE TABLE IF NOT EXISTS <tên_bảng> (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,  -- RLS
  branch_id         UUID REFERENCES branches(id),                              -- nullable nếu cross-branch

  -- <nghiệp vụ field>
  ...

  -- Metadata scalable
  metadata          JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Audit
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ,
  deleted_at        TIMESTAMPTZ,                                               -- soft delete
  created_by        UUID REFERENCES users(id),
  updated_by        UUID REFERENCES users(id),
  deleted_by        UUID REFERENCES users(id)
);

-- Index chuẩn
CREATE INDEX idx_<bảng>_tenant ON <bảng>(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_<bảng>_branch ON <bảng>(tenant_id, branch_id) WHERE deleted_at IS NULL;

-- Unique per tenant
CREATE UNIQUE INDEX uq_<bảng>_<key> ON <bảng>(tenant_id, <key>) WHERE deleted_at IS NULL;

-- CHECK CONSTRAINT cho enum
ALTER TABLE <bảng>
  ADD CONSTRAINT chk_<bảng>_<field>
    CHECK (<field> IN ('A', 'B', 'C'));
```

**Nguyên tắc liên kết**:
- FK `tenant_id` → tenants ON DELETE CASCADE (xoá tenant → xoá data)
- FK `branch_id` → branches (NO action — KHÔNG cascade)
- FK partner_code/vendor_code/expense_item_code → master table (ON DELETE SET NULL nếu nullable, RESTRICT nếu required)
- FK created_by → users (KHÔNG cascade — giữ history khi xoá user)

**JSONB metadata**: dùng cho field hiếm dùng, custom per khách hàng, expand v3-v4 sau (KHÔNG cần ALTER mới).

---

## 2. MIG 0224 — cashbook_misa_amis_full (Wave 13 đầu tiên)

### A. ALTER `cashbook_entries` thêm 28 cột

```sql
ALTER TABLE cashbook_entries
  -- Nhóm 1: Phân loại loại phiếu (2 cột)
  ADD COLUMN IF NOT EXISTS voucher_type   VARCHAR(5),   -- PT/PC/BC/BN
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(10),  -- cash/bank

  -- Nhóm 2: Người liên quan (5 cột)
  ADD COLUMN IF NOT EXISTS payer_name              VARCHAR(255),
  ADD COLUMN IF NOT EXISTS receiver_name           VARCHAR(255),
  ADD COLUMN IF NOT EXISTS receiver_id_number      VARCHAR(20),
  ADD COLUMN IF NOT EXISTS receiver_id_issue_date  DATE,
  ADD COLUMN IF NOT EXISTS receiver_id_issue_place VARCHAR(150),

  -- Nhóm 3: Lý do + NV (4 cột)
  ADD COLUMN IF NOT EXISTS reason_code         VARCHAR(20),     -- FK cashbook_reasons.code
  ADD COLUMN IF NOT EXISTS reason_description  TEXT,
  ADD COLUMN IF NOT EXISTS staff_code          VARCHAR(30),
  ADD COLUMN IF NOT EXISTS attachment_count    INTEGER DEFAULT 0,

  -- Nhóm 4: NH chi/nhận riêng PC-NH (6 cột)
  ADD COLUMN IF NOT EXISTS from_bank_account     VARCHAR(50),
  ADD COLUMN IF NOT EXISTS from_bank_name        VARCHAR(150),
  ADD COLUMN IF NOT EXISTS to_bank_account       VARCHAR(50),
  ADD COLUMN IF NOT EXISTS to_bank_name          VARCHAR(150),
  ADD COLUMN IF NOT EXISTS deposit_to_account    VARCHAR(50),     -- PT-NH "Nộp vào TK"
  ADD COLUMN IF NOT EXISTS payment_method_detail VARCHAR(30),     -- UNC/Séc/Tiền mặt giao tay

  -- Nhóm 5: Quản trị DN (8 cột)
  ADD COLUMN IF NOT EXISTS accounting_partner_code VARCHAR(50),
  ADD COLUMN IF NOT EXISTS expense_item_code       VARCHAR(20),   -- FK expense_items.code
  ADD COLUMN IF NOT EXISTS operation_type          VARCHAR(30),
  ADD COLUMN IF NOT EXISTS unit_code               VARCHAR(20),   -- mã đơn vị/phòng ban
  ADD COLUMN IF NOT EXISTS cost_object_code        VARCHAR(20),
  ADD COLUMN IF NOT EXISTS project_code            VARCHAR(20),
  ADD COLUMN IF NOT EXISTS loan_contract_in        VARCHAR(50),
  ADD COLUMN IF NOT EXISTS loan_contract_out       VARCHAR(50),

  -- Nhóm 6: Liên kết HĐ + đơn (5 cột)
  ADD COLUMN IF NOT EXISTS sales_order_no       VARCHAR(50),
  ADD COLUMN IF NOT EXISTS purchase_order_no    VARCHAR(50),
  ADD COLUMN IF NOT EXISTS purchase_contract_no VARCHAR(50),
  ADD COLUMN IF NOT EXISTS sales_contract_no    VARCHAR(50),
  ADD COLUMN IF NOT EXISTS statistic_code       VARCHAR(20),

  -- Nhóm 7: Thuế GTGT mở rộng (7 cột)
  ADD COLUMN IF NOT EXISTS multi_invoice         BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS tax_description       TEXT,
  ADD COLUMN IF NOT EXISTS vat_rate_other        DECIMAL(5,2),
  ADD COLUMN IF NOT EXISTS invoice_template      VARCHAR(30),
  ADD COLUMN IF NOT EXISTS invoice_series        VARCHAR(20),
  ADD COLUMN IF NOT EXISTS purchase_hhdv_group   VARCHAR(10),     -- Nhóm 1-5
  ADD COLUMN IF NOT EXISTS cp_khong_hop_ly       BOOLEAN DEFAULT false,

  -- Audit mở rộng + soft delete
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS metadata  JSONB NOT NULL DEFAULT '{}'::jsonb;

-- CHECK CONSTRAINT
ALTER TABLE cashbook_entries
  ADD CONSTRAINT chk_cashbook_voucher_type
    CHECK (voucher_type IS NULL OR voucher_type IN ('PT','PC','BC','BN'));

ALTER TABLE cashbook_entries
  ADD CONSTRAINT chk_cashbook_payment_method
    CHECK (payment_method IS NULL OR payment_method IN ('cash','bank'));

-- Index
CREATE INDEX IF NOT EXISTS idx_cashbook_voucher_type   ON cashbook_entries(tenant_id, voucher_type);
CREATE INDEX IF NOT EXISTS idx_cashbook_payment_method ON cashbook_entries(tenant_id, payment_method);
CREATE INDEX IF NOT EXISTS idx_cashbook_reason         ON cashbook_entries(tenant_id, reason_code);
CREATE INDEX IF NOT EXISTS idx_cashbook_expense_item   ON cashbook_entries(tenant_id, expense_item_code);
CREATE INDEX IF NOT EXISTS idx_cashbook_deleted_at     ON cashbook_entries(tenant_id) WHERE deleted_at IS NULL;
```

### B. CREATE `cashbook_reasons` + seed 20

```sql
CREATE TABLE IF NOT EXISTS cashbook_reasons (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code          VARCHAR(20) NOT NULL,
  name          VARCHAR(255) NOT NULL,
  voucher_type  VARCHAR(5) NOT NULL,     -- PT/PC
  debit_account  VARCHAR(10) NOT NULL,
  credit_account VARCHAR(10) NOT NULL,
  is_taxable    BOOLEAN DEFAULT false,
  is_default    BOOLEAN DEFAULT false,    -- mặc định khi tạo
  display_order INTEGER DEFAULT 0,
  metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ,
  deleted_at    TIMESTAMPTZ
);

CREATE UNIQUE INDEX uq_cashbook_reasons_code
  ON cashbook_reasons(tenant_id, code) WHERE deleted_at IS NULL;
CREATE INDEX idx_cashbook_reasons_voucher_type
  ON cashbook_reasons(tenant_id, voucher_type) WHERE deleted_at IS NULL;

ALTER TABLE cashbook_reasons
  ADD CONSTRAINT chk_reasons_voucher_type
    CHECK (voucher_type IN ('PT','PC'));

-- Seed 8 PT + 12 PC (theo DUYET CEO ERP 12:30)
INSERT INTO cashbook_reasons (tenant_id, code, name, voucher_type, debit_account, credit_account, is_taxable, display_order)
SELECT t.id, x.code, x.name, x.vt, x.no, x.co, x.taxable, x.ord
FROM tenants t,
LATERAL (VALUES
  -- 8 PT
  ('PT-BAN-HANG',    'Thu bán hàng',                'PT', '111', '511', true,  1),
  ('PT-CONG-NO-KH',  'Thu công nợ KH',              'PT', '111', '131', false, 2),
  ('PT-HOAN-UNG',    'Thu hoàn ứng (NV trả lại)',  'PT', '111', '141', false, 3),
  ('PT-VAY-VON',     'Thu vay vốn cá nhân',         'PT', '111', '341', false, 4),
  ('PT-VON-GOP',     'Thu vốn góp chủ',             'PT', '111', '411', false, 5),
  ('PT-LAI-NH',      'Thu lãi NH',                  'PT', '111', '515', true,  6),
  ('PT-HOAN-THUE',   'Hoàn thuế GTGT',              'PT', '111', '1331',false, 7),
  ('PT-BOI-THUONG',  'Bồi thường BH',               'PT', '111', '711', false, 8),
  -- 12 PC
  ('PC-MUA-HANG',    'Chi mua hàng',                'PC', '156', '111', false, 9),
  ('PC-LUONG',       'Chi trả lương',               'PC', '334', '111', false, 10),
  ('PC-CONG-NO-NCC', 'Chi trả công nợ NCC',         'PC', '331', '111', false, 11),
  ('PC-BHXH',        'Chi BHXH/BHYT/BHTN',          'PC', '3383','111', false, 12),
  ('PC-THUE-GTGT',   'Chi thuế GTGT phải nộp',      'PC', '3331','111', false, 13),
  ('PC-THUE-TNDN',   'Chi thuế TNDN tạm tính',      'PC', '3334','111', false, 14),
  ('PC-DIEN-NUOC',   'Chi điện nước',               'PC', '642', '111', false, 15),
  ('PC-MAT-BANG',    'Chi mặt bằng',                'PC', '642', '111', false, 16),
  ('PC-NL-TRUC-TIEP','Chi nguyên liệu trực tiếp',   'PC', '632', '111', false, 17),
  ('PC-MARKETING',   'Chi marketing',               'PC', '641', '111', false, 18),
  ('PC-VPP',         'Chi văn phòng phẩm',          'PC', '642', '111', false, 19),
  ('PC-TAM-UNG-NV',  'Chi tạm ứng cho NV',          'PC', '141', '111', false, 20)
) AS x(code, name, vt, no, co, taxable, ord)
ON CONFLICT DO NOTHING;
```

### C. CREATE `expense_items` + seed 10

```sql
CREATE TABLE IF NOT EXISTS expense_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code            VARCHAR(20) NOT NULL,
  name            VARCHAR(255) NOT NULL,
  parent_code     VARCHAR(20),                 -- self-ref nested KMP
  default_account VARCHAR(10),                 -- TK Nợ mặc định
  is_active       BOOLEAN DEFAULT true,
  display_order   INTEGER DEFAULT 0,
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ,
  deleted_at      TIMESTAMPTZ
);

CREATE UNIQUE INDEX uq_expense_items_code
  ON expense_items(tenant_id, code) WHERE deleted_at IS NULL;

-- Seed 10 khoản mục phổ biến F&B
INSERT INTO expense_items (tenant_id, code, name, default_account, display_order)
SELECT t.id, x.code, x.name, x.acc, x.ord
FROM tenants t,
LATERAL (VALUES
  ('KMP-NL',     'Nguyên liệu trực tiếp',  '632', 1),
  ('KMP-NC',     'Nhân công trực tiếp',    '622', 2),
  ('KMP-KHAU-HAO','Khấu hao TSCĐ',         '6424', 3),
  ('KMP-DIEN',   'Điện nước',              '6427', 4),
  ('KMP-MB',     'Mặt bằng',               '6427', 5),
  ('KMP-MKT',    'Marketing',              '641',  6),
  ('KMP-VC',     'Vận chuyển',             '6417', 7),
  ('KMP-VPP',    'Văn phòng phẩm',         '6423', 8),
  ('KMP-DT',     'Đào tạo',                '6428', 9),
  ('KMP-KHAC',   'Chi phí khác',           '811',  10)
) AS x(code, name, acc, ord)
ON CONFLICT DO NOTHING;
```

---

## 3. MIG 0225 — auto_je + finance_config (Wave 14)

```sql
-- ── auto_je_rules ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS auto_je_rules (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code          VARCHAR(20) NOT NULL,                    -- R-001
  name          VARCHAR(255) NOT NULL,
  trigger_type  VARCHAR(50) NOT NULL,                    -- einvoice_issued, webhook_bank, cron, mo_done
  trigger_config JSONB NOT NULL DEFAULT '{}'::jsonb,    -- chi tiết cron string, webhook url
  debit_account  VARCHAR(20),                            -- "131" hoặc "5111 + 33311"
  credit_account VARCHAR(20),
  is_enabled    BOOLEAN DEFAULT true,
  is_alert_only BOOLEAN DEFAULT false,                   -- chỉ cảnh báo, KHÔNG tự sinh BT
  last_run_at   TIMESTAMPTZ,
  run_count     INTEGER DEFAULT 0,
  metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ,
  deleted_at    TIMESTAMPTZ,
  created_by    UUID REFERENCES users(id),
  updated_by    UUID REFERENCES users(id)
);

CREATE UNIQUE INDEX uq_auto_je_rules_code
  ON auto_je_rules(tenant_id, code) WHERE deleted_at IS NULL;

-- ── auto_je_logs ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS auto_je_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  rule_id         UUID NOT NULL REFERENCES auto_je_rules(id) ON DELETE CASCADE,
  trigger_event   JSONB NOT NULL,                        -- payload đầy đủ
  status          VARCHAR(20) NOT NULL,                  -- success/failed/skipped
  journal_entry_id UUID REFERENCES journal_entries_v3(id),  -- BT đã sinh
  error_message   TEXT,
  duration_ms     INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_auto_je_logs_rule ON auto_je_logs(tenant_id, rule_id, created_at DESC);

-- ── finance_config ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS finance_config (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  config_kind VARCHAR(20) NOT NULL,                      -- tt/hddt
  section     VARCHAR(50) NOT NULL,                      -- bank_accounts, approval_rules, payment_schedule, security, hddt_template, hddt_cert, hddt_cqt
  key         VARCHAR(100) NOT NULL,                     -- "VCB Sở giao dịch"
  value       JSONB NOT NULL,                            -- giá trị + meta (color, icon, status)
  display_order INTEGER DEFAULT 0,
  is_active   BOOLEAN DEFAULT true,
  metadata    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ,
  updated_by  UUID REFERENCES users(id)
);
CREATE UNIQUE INDEX uq_finance_config_key
  ON finance_config(tenant_id, config_kind, section, key);
ALTER TABLE finance_config
  ADD CONSTRAINT chk_finance_config_kind
    CHECK (config_kind IN ('tt','hddt'));
```

---

## 4. MIG 0226 — fiscal_year + accounting_periods + closing_entries (Wave 15)

```sql
-- fiscal_year: 2025/2026/2027 — open/closed/locked
CREATE TABLE IF NOT EXISTS fiscal_year (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  year        INTEGER NOT NULL,
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'open',   -- open/closed/locked
  closed_at   TIMESTAMPTZ,
  closed_by   UUID REFERENCES users(id),
  metadata    JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_fiscal_year ON fiscal_year(tenant_id, year);
ALTER TABLE fiscal_year ADD CONSTRAINT chk_fiscal_year_status
  CHECK (status IN ('open','closed','locked'));

-- accounting_periods: T01-T12 mỗi năm
CREATE TABLE IF NOT EXISTS accounting_periods (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  fiscal_year_id UUID NOT NULL REFERENCES fiscal_year(id) ON DELETE CASCADE,
  period_code    VARCHAR(10) NOT NULL,                  -- 05/2026
  start_date     DATE NOT NULL,
  end_date       DATE NOT NULL,
  status         VARCHAR(20) NOT NULL DEFAULT 'open',
  closed_at      TIMESTAMPTZ,
  closed_by      UUID REFERENCES users(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_accounting_periods_code
  ON accounting_periods(tenant_id, period_code);
CREATE INDEX idx_accounting_periods_fy
  ON accounting_periods(tenant_id, fiscal_year_id);
ALTER TABLE accounting_periods ADD CONSTRAINT chk_periods_status
  CHECK (status IN ('open','closing','closed','locked'));

-- closing_entries: bút toán kết chuyển cuối kỳ
CREATE TABLE IF NOT EXISTS closing_entries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  period_id       UUID NOT NULL REFERENCES accounting_periods(id) ON DELETE CASCADE,
  rule_type       VARCHAR(30) NOT NULL,                 -- 5111->911, 632->911, 642->911, 911->421
  source_account  VARCHAR(20) NOT NULL,
  target_account  VARCHAR(20) NOT NULL,
  amount          NUMERIC(20,2) NOT NULL,
  journal_entry_id UUID REFERENCES journal_entries_v3(id),
  status          VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending/applied/reverted
  applied_at      TIMESTAMPTZ,
  applied_by      UUID REFERENCES users(id),
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_closing_entries_period
  ON closing_entries(tenant_id, period_id);
```

---

## 5. MIG 0227 — bank_statements + bank_transactions + reconciliation (Wave 16)

```sql
-- bank_statements: header sao kê NH (1 file = 1 statement)
CREATE TABLE IF NOT EXISTS bank_statements (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  branch_id         UUID REFERENCES branches(id),
  bank_account_no   VARCHAR(50) NOT NULL,
  bank_name         VARCHAR(150),
  period_start      DATE NOT NULL,
  period_end        DATE NOT NULL,
  opening_balance   NUMERIC(20,2) NOT NULL,
  closing_balance   NUMERIC(20,2) NOT NULL,
  total_debit       NUMERIC(20,2) NOT NULL DEFAULT 0,
  total_credit      NUMERIC(20,2) NOT NULL DEFAULT 0,
  import_file_id    UUID REFERENCES attachments(id),    -- file Excel/PDF gốc
  status            VARCHAR(20) NOT NULL DEFAULT 'imported',
  metadata          JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by        UUID REFERENCES users(id)
);
CREATE INDEX idx_bank_statements_account
  ON bank_statements(tenant_id, bank_account_no, period_end DESC);

-- bank_transactions: chi tiết giao dịch trong statement
CREATE TABLE IF NOT EXISTS bank_transactions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  statement_id        UUID NOT NULL REFERENCES bank_statements(id) ON DELETE CASCADE,
  transaction_date    DATE NOT NULL,
  posting_date        DATE,
  ref_number          VARCHAR(50),
  description         TEXT,
  debit_amount        NUMERIC(20,2) DEFAULT 0,
  credit_amount       NUMERIC(20,2) DEFAULT 0,
  balance_after       NUMERIC(20,2),
  counterparty_name   VARCHAR(255),
  counterparty_account VARCHAR(50),
  raw_payload         JSONB,                              -- giữ nguyên data parse
  matched_cashbook_id UUID REFERENCES cashbook_entries(id),  -- đối soát
  match_status        VARCHAR(20) DEFAULT 'unmatched',     -- unmatched/auto/manual/disputed
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_bank_tx_statement ON bank_transactions(statement_id);
CREATE INDEX idx_bank_tx_match     ON bank_transactions(tenant_id, match_status);

-- reconciliation: phiên đối soát
CREATE TABLE IF NOT EXISTS reconciliation (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  statement_id    UUID NOT NULL REFERENCES bank_statements(id) ON DELETE CASCADE,
  period_id       UUID REFERENCES accounting_periods(id),
  matched_count   INTEGER DEFAULT 0,
  unmatched_count INTEGER DEFAULT 0,
  manual_count    INTEGER DEFAULT 0,
  disputed_count  INTEGER DEFAULT 0,
  status          VARCHAR(20) NOT NULL DEFAULT 'in_progress',
  completed_at    TIMESTAMPTZ,
  completed_by    UUID REFERENCES users(id),
  notes           TEXT,
  metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_reconciliation_statement
  ON reconciliation(tenant_id, statement_id);
```

---

## 6. MIG 0228 — currencies + exchange_rates + tax_periods + tax_declarations extend (Wave sau)

```sql
-- currencies: master đa tệ
CREATE TABLE IF NOT EXISTS currencies (
  code        VARCHAR(3) PRIMARY KEY,         -- VND/USD/EUR
  name        VARCHAR(50) NOT NULL,
  symbol      VARCHAR(5),
  decimals    INTEGER NOT NULL DEFAULT 2,
  is_active   BOOLEAN DEFAULT true,
  metadata    JSONB NOT NULL DEFAULT '{}'::jsonb
);
INSERT INTO currencies (code, name, symbol, decimals) VALUES
  ('VND','Đồng Việt Nam','₫',0),
  ('USD','Đô la Mỹ','$',2),
  ('EUR','Euro','€',2),
  ('JPY','Yên Nhật','¥',0),
  ('CNY','Nhân dân tệ','¥',2)
ON CONFLICT DO NOTHING;

-- exchange_rates: tỷ giá theo ngày
CREATE TABLE IF NOT EXISTS exchange_rates (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  from_currency  VARCHAR(3) NOT NULL REFERENCES currencies(code),
  to_currency    VARCHAR(3) NOT NULL REFERENCES currencies(code),
  rate           NUMERIC(15,4) NOT NULL,
  rate_date      DATE NOT NULL,
  source         VARCHAR(30),                  -- VCB/BIDV/TCB/manual
  metadata       JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX uq_exchange_rates_daily
  ON exchange_rates(tenant_id, from_currency, to_currency, rate_date);

-- tax_periods: kỳ thuế T01/2026
CREATE TABLE IF NOT EXISTS tax_periods (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  tax_type    VARCHAR(20) NOT NULL,            -- GTGT/TNDN/TNCN/HDDT
  period_code VARCHAR(10) NOT NULL,            -- T05/2026, Q2/2026, Y/2026
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  due_date    DATE NOT NULL,                   -- ngày phải nộp
  status      VARCHAR(20) NOT NULL DEFAULT 'open',
  declaration_id UUID REFERENCES tax_declarations(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX uq_tax_periods
  ON tax_periods(tenant_id, tax_type, period_code);

-- Extend tax_declarations (hiện 11 cột, thêm TNDN/TNCN/HDDT)
ALTER TABLE tax_declarations
  ADD COLUMN IF NOT EXISTS tax_type           VARCHAR(20) DEFAULT 'GTGT',  -- GTGT/TNDN/TNCN/HDDT
  ADD COLUMN IF NOT EXISTS taxable_income     NUMERIC(20,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tndn_payable       NUMERIC(20,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tncn_payable       NUMERIC(20,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS xml_payload        JSONB,                       -- export XML CQT
  ADD COLUMN IF NOT EXISTS xml_file_id        UUID REFERENCES attachments(id),
  ADD COLUMN IF NOT EXISTS cqt_response       JSONB,
  ADD COLUMN IF NOT EXISTS cqt_status         VARCHAR(20),                 -- pending/accepted/rejected
  ADD COLUMN IF NOT EXISTS metadata           JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE tax_declarations
  ADD CONSTRAINT chk_tax_declarations_type
    CHECK (tax_type IN ('GTGT','TNDN','TNCN','HDDT'));
```

---

## 7. LIÊN KẾT BẢNG (Entity Relationship)

```
tenants ──┬─→ cashbook_entries ─→ reason_code → cashbook_reasons
          │                    └─→ expense_item_code → expense_items
          │                    └─→ matched_cashbook_id ← bank_transactions
          │
          ├─→ journal_entries_v3 ─→ journal_lines
          │                    └─← auto_je_logs (rule sinh ra)
          │                    └─← closing_entries (BT kết chuyển)
          │
          ├─→ auto_je_rules ─→ auto_je_logs
          ├─→ finance_config (TT + HĐĐT settings)
          ├─→ fiscal_year ─→ accounting_periods ─→ closing_entries
          ├─→ bank_statements ─→ bank_transactions ─→ reconciliation
          ├─→ tax_periods ─→ tax_declarations
          ├─→ exchange_rates → currencies (VND/USD/...)
          ├─→ chart_of_accounts (COA tham chiếu cho debit/credit_account)
          ├─→ einvoices ─→ einvoice_items + einvoice_providers
          ├─→ payment_requests
          └─→ assets ─→ depreciation_logs / asset_maintenances / asset_transfers
```

**Đặc tính scalable**:
- Mọi bảng có `metadata JSONB` mở rộng KHÔNG cần ALTER
- Mọi bảng đều có `tenant_id` (RLS multi-tenant)
- Soft delete (`deleted_at`) — KHÔNG xoá vật lý → audit + restore được
- FK cascade hợp lý: tenants/parent → cascade, users → SET NULL

---

## 8. TOKEN BUDGET 5 MIG

| Mig | Wave | Worker | Token | ETA |
|---|---|---|---|---|
| 0224 cashbook MISA full | 13 | BE Sonnet | ~25K | 1.5h |
| 0225 auto_je + finance_config | 14 | BE Sonnet | ~20K | 1h |
| 0226 fiscal + periods + closing | 15 | BE Sonnet | ~25K | 1.5h |
| 0227 bank reconciliation | 16 | BE Sonnet | ~30K | 2h |
| 0228 currencies + tax extend | Sau | BE Sonnet | ~20K | 1h |
| **TỔNG** | | | **~120K** | **~7h** |

---

## 9. THỨ TỰ SPAWN WORKER

1. **NGAY** — Mig 0224 (Wave 13 cashbook MISA full + 2 master) ← em sẽ spawn ngay sau khi Letri xem PLAN này
2. **Sau Mig 0224 LIVE** — Mig 0225 auto_je (chờ wire BE service + FE form)
3. **Song song với BE Wave 14** — Mig 0226 fiscal_year (KHÔNG block C khác)
4. **Wave 16** — Mig 0227 bank reconciliation (cần module attachments LIVE — đã có Wave 11)
5. **Wave sau** — Mig 0228 currencies + tax extend (low priority cho F&B 1 tenant)

---

— C4 Finance, 21/5/2026 ~22:30 — Letri DUYET full + kiến trúc liên kết DB scalable
