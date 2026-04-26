# C4-EINVOICE-FLOW: Hoa Don Dien Tu (HDDТ) Integration Spec

```
Status: DRAFT-UPDATED | Sprint: 4 | Owner: C4-FINANCE | Date: 2026-04-21
Applies to: Passion Link + Vua An Toan (Both business units)
Legal references: NĐ 70/2025, TT 99/2025, Luat Thue GTGT 2024
Dependencies: C2 (MISA credentials + payment IPN), C1 (Order data auto-trigger)
Bug ref: einvoice.service.ts:404 — cancel() method incomplete
```

---

## 1. Legal Framework

### 1.1 NĐ 70/2025 — Yeu Cau HDDТ

| Quy dinh | Noi dung | Anh huong den He Thong |
|---|---|---|
| **Huy HDDТ da phat hanh** | Phai thong bao CQT (Co quan Thue) trong 24h ke tu khi KH + DN dong y huy | cancel() PHAI goi provider API |
| **7-day grace period** | HDDТ <= 7 ngay tuoi: co the tu huy co bien ban dieu chinh (bieu mau 04/SS-HDDT) | Check `issued_at < now - 7 days` |
| **HDDТ > 7 ngay** | Can: (1) Giay thoả thuan KH, (2) Thong bao CQT truoc khi huy | Flag `manual_review_required = true` |
| **Thong bao huy** | Mau 04/SS-HDDT, gui den CQT qua portal | `cancellation_notice_url` luu URL PDF |
| **Bien ban dieu chinh** | HDDТ sai thong tin: dung bien ban dieu chinh, KHONG huy + phat lai | Tao `credit_note` thay vi cancel |
| **Hoa don dieu chinh (HD DDC)** | Thay the HDDТ khi hang da giao nhung can sua | status = 'ADJUSTED', phat hanh HDDТ moi loai DDC |

### 1.2 TT 99/2025 — Fields Bat Buoc Bien Nhan Hoc Phi

| Field | Bat buoc | Ghi chu |
|---|---|---|
| So bien nhan | Y | Format: BN-[YYYY]-[BRANCH]-[NNNN] |
| Ky hieu serie | Y | Format: AA/24E (vi du: BH/24E, BN/24E) |
| Ngay phat hanh | Y | Ngay KH thanh toan |
| Ten va MST don vi phat hanh | Y | Passion Link MST |
| Ten hoc vien | Y | |
| Ma hoc vien | Y | ERP student code |
| Ten khoa hoc | Y | |
| Thoi gian khoa hoc (start/end) | Y | |
| So tien hoc phi | Y | VND |
| Thue GTGT | Y | = 0 neu mien (ghi ro mien theo ND 123) |
| Hinh thuc thanh toan | Y | CASH / BANK_TRANSFER / CARD |
| So tham chieu thanh toan | Y (neu chuyen khoan) | Bank ref code |

### 1.3 Tax Code va Series Format Validation

```typescript
// MST (Ma so thue) validation
function validateTaxCode(mst: string): boolean {
  // Format: 10 digits (DN) or 13 digits (chi nhanh = 10 + '-' + 3)
  return /^\d{10}$/.test(mst) || /^\d{10}-\d{3}$/.test(mst);
}

// Series format (Ky hieu HDDТ) — NĐ 70/2025
// Format: CC/YYT
//   CC = 2 letter alpha (loai hoa don: C=co thue, B=bien nhan)
//   YY = 2 digit nam (24 for 2024, 25 for 2025)
//   T  = 1 letter form type (E=dien tu)
// Vi du: CC/24E, BH/24E, BN/25E
function validateInvoiceSeries(series: string): boolean {
  return /^[A-Z]{2}\/\d{2}E$/.test(series);
}

// HDDТ serial number format
// Format: [Provider_prefix][YYYYMM][NNNNNN] — provider dependent
// Vi du MISA: M[YYYYMM][8-digit-seq]
```

### 1.4 Cancellation Rules Summary

```
Status DRAFT → cancel: OK, no CQT notification needed
Status PENDING_APPROVAL → cancel: OK, no CQT notification needed

Status PUBLISHED (submitted to CQT):
  Case A: issued_at <= 7 days ago
    → Tu huy duoc voi bien ban dieu chinh (mau 04/SS-HDDT)
    → Phai goi provider.cancelInvoice() de thong bao CQT
    → Phat hanh HDDТ dieu chinh neu can

  Case B: issued_at > 7 days ago
    → Can giay thoa thuan cua KH (buyer agreement)
    → Gui thong bao CQT truoc khi huy
    → FLAG: manual_review_required = true
    → He thong KHONG tu dong huy — doi ke toan truong xu ly thu cong

Status SENT (emailed to buyer):
  → Giong PUBLISHED, them buoc: thong bao email huy den KH

Status CANCELLED / ADJUSTED:
  → Khong the huy them
```

---

## 2. Provider Architecture

### 2.1 Interface Chuan

```typescript
interface EinvoiceProviderInterface {
  /**
   * Phat hanh HDDТ moi (DRAFT → PUBLISHED tren he thong CQT)
   */
  issueInvoice(data: InvoiceDto): Promise<{
    serial: string;           // Ma HDDТ do provider cap
    pdf_url: string;          // URL download PDF
    xml_url: string;          // URL download XML (CQT standard)
    cqt_transaction_id: string; // Ma giao dich CQT xac nhan
    issued_at: Date;
  }>;

  /**
   * Huy HDDТ da phat hanh — gui thong bao CQT
   * Chi goi khi status = PUBLISHED / SENT
   */
  cancelInvoice(serial: string, reason: string): Promise<CancellationNotice>;

  /**
   * Lay trang thai HDDТ tu CQT
   */
  getInvoiceStatus(serial: string): Promise<InvoiceStatus>;

  /**
   * Gui email HDDТ cho KH (sau khi da PUBLISHED)
   */
  sendToCustomer(serial: string, email: string): Promise<{ sent_at: Date }>;
}

interface CancellationNotice {
  notice_number: string;
  notice_date: Date;
  cancellation_notice_url: string;  // PDF mau 04/SS-HDDT
  cqt_confirmed: boolean;
  cqt_confirmed_at?: Date;
}

type InvoiceStatus =
  | 'DRAFT'           // Tao tren ERP, chua gui CQT
  | 'PENDING'         // Dang cho CQT phe duyet
  | 'PUBLISHED'       // CQT da chap nhan
  | 'SENT'            // Da gui email cho KH
  | 'CANCELLING'      // Dang cho CQT xac nhan huy
  | 'CANCELLED'       // CQT da xac nhan huy
  | 'ADJUSTED';       // Da phat hanh HDDТ dieu chinh
```

### 2.2 Provider Implementations

| Provider | Role | Status | Luu Y |
|---|---|---|---|
| **MISA eSign** | Primary | BLOCKER — can credential tu C2 | C2 phai cung cap API key + cert trust |
| **VNPT eBilling** | Backup | Ready | Dung khi MISA unavailable |
| **BKAV eHoaDon** | Backup | Ready | Option thu 3 |

```typescript
// Provider registry
class EinvoiceProviderRegistry {
  private providers = new Map<string, EinvoiceProviderInterface>();

  register(name: string, provider: EinvoiceProviderInterface) {
    this.providers.set(name, provider);
  }

  getActive(): EinvoiceProviderInterface {
    // Config-driven: primary = MISA, fallback = VNPT
    const primaryName = config.get('EINVOICE_PRIMARY_PROVIDER'); // 'misa'
    const primary = this.providers.get(primaryName);
    if (!primary) throw new Error(`Provider ${primaryName} not configured`);
    return primary;
  }

  // Failover: neu MISA down, tu dong switch VNPT
  async withFailover<T>(fn: (p: EinvoiceProviderInterface) => Promise<T>): Promise<T> {
    try {
      return await fn(this.providers.get('misa'));
    } catch (err) {
      logger.warn('MISA provider failed, trying VNPT', err);
      return await fn(this.providers.get('vnpt'));
    }
  }
}
```

---

## 3. Bug Fix — cancel() at einvoice.service.ts:404

### 3.1 Current Bug Description

```typescript
// BUG — current implementation (einvoice.service.ts:404)
async cancel(id: string, tenantId: string) {
  const invoice = await this.einvoiceRepo.findOne({ where: { id, tenantId } });
  if (!invoice) throw new NotFoundException();

  // BUG 1: Allows cancelling "published" invoices without notifying CQT
  if (invoice.status === 'cancelled') {
    throw new BadRequestException('Invoice already cancelled');
  }
  // MISSING: Check if status = 'published' → MUST call provider.cancelInvoice()
  // MISSING: 7-day grace period check
  // MISSING: Create cancellation notice (mau 04/SS-HDDT)
  // MISSING: reason parameter

  await this.einvoiceRepo.update(id, { status: 'cancelled' });
  // BUG 2: No audit log
  // BUG 3: No lot reservation cancellation
}
```

### 3.2 Proposed Fix Spec

```typescript
// FIXED cancel() spec — einvoice.service.ts
async cancel(id: string, tenantId: string, reason: string, cancelledBy: string): Promise<void> {

  // Step 1: Fetch invoice with full data
  const invoice = await this.einvoiceRepo.findOne({
    where: { id, tenant_id: tenantId },
    relations: ['lines'],
  });
  if (!invoice) throw new NotFoundException(`Invoice ${id} not found`);

  // Step 2: Guard — already in terminal state
  if (['cancelled', 'adjusted'].includes(invoice.status)) {
    throw new BadRequestException(`Invoice already in state: ${invoice.status}`);
  }

  // Step 3: DRAFT / PENDING_APPROVAL → local cancel only, no CQT
  if (['draft', 'pending_approval'].includes(invoice.status)) {
    await this.einvoiceRepo.update(id, {
      status: 'cancelled',
      cancelled_at: new Date(),
      cancellation_reason: reason,
    });
    await this.auditLog(id, 'CANCEL_LOCAL', cancelledBy, { reason });
    // Cancel lot reservation if any
    await this.cancelLotReservations(invoice);
    return;
  }

  // Step 4: PUBLISHED / SENT → MUST notify CQT via provider
  if (['published', 'sent'].includes(invoice.status)) {

    const daysSinceIssue = differenceInDays(new Date(), invoice.issued_at);

    // Step 4a: Check 7-day grace period
    if (daysSinceIssue > 7) {
      // Cannot self-cancel — need buyer agreement + manual CQT process
      await this.einvoiceRepo.update(id, {
        cancellation_reason: reason,
        manual_review_required: true,
        manual_review_note: `Invoice > 7 days old (${daysSinceIssue} days). Requires buyer agreement + CQT manual process.`,
      });
      await this.auditLog(id, 'CANCEL_BLOCKED_7DAY', cancelledBy, { reason, daysSinceIssue });
      throw new BadRequestException(
        `HDDТ da qua 7 ngay (${daysSinceIssue} ngay). Can giay thoa thuan KH va xu ly thu cong qua CQT portal. Da danh dau de ke toan truong xu ly.`
      );
    }

    // Step 4b: Within 7 days — call provider API to notify CQT
    let cancellationNotice: CancellationNotice;
    try {
      cancellationNotice = await this.providerRegistry.withFailover(provider =>
        provider.cancelInvoice(invoice.serial, reason)
      );
    } catch (providerErr) {
      await this.auditLog(id, 'CANCEL_PROVIDER_ERROR', cancelledBy, { reason, error: providerErr.message });
      throw new ServiceUnavailableException(
        `Provider cancellation API failed: ${providerErr.message}. HDDТ chua duoc huy tren CQT.`
      );
    }

    // Step 5: Create einvoice_cancellations record
    await this.cancellationRepo.insert({
      einvoice_id: id,
      reason,
      provider_response: cancellationNotice,
      cancellation_notice_url: cancellationNotice.cancellation_notice_url,
      cqt_confirmed_at: cancellationNotice.cqt_confirmed ? cancellationNotice.cqt_confirmed_at : null,
      cancelled_by: cancelledBy,
      tenant_id: tenantId,
    });

    // Step 6: Update invoice status
    await this.einvoiceRepo.update(id, {
      status: cancellationNotice.cqt_confirmed ? 'cancelled' : 'cancelling',
      cancelled_at: new Date(),
      cancellation_reason: reason,
    });

    // Step 7: Cancel lot reservations (inventory)
    await this.cancelLotReservations(invoice);

    // Step 8: If lot already shipped → create credit note (HDDТ dieu chinh)
    const hasShippedLots = await this.checkShippedLots(invoice);
    if (hasShippedLots) {
      await this.createAdjustmentNoteFlag(invoice, reason);
    }

    // Step 9: Audit log
    await this.auditLog(id, 'CANCEL_PUBLISHED', cancelledBy, {
      reason,
      daysSinceIssue,
      provider_response: cancellationNotice,
    });
  }
}

// Helper: cancel lot reservations
private async cancelLotReservations(invoice: Einvoice): Promise<void> {
  for (const line of invoice.lines) {
    if (line.lot_id) {
      await this.inventoryService.releaseReservation(line.lot_id, invoice.id);
    }
  }
}
```

### 3.3 Breaking Change Summary

| Cu | Moi |
|---|---|
| `cancel(id, tenantId)` | `cancel(id, tenantId, reason, cancelledBy)` |
| Cho cancel moi status != 'cancelled' | Block cancel neu da qua 7 ngay (published) |
| Khong goi provider API | Goi `provider.cancelInvoice()` khi published/sent |
| Khong tao cancellation record | Insert `einvoice_cancellations` |
| Khong audit log | Audit log day du who/when/reason/provider_response |
| Khong release lot | `cancelLotReservations()` sau cancel |

---

## 4. Lot Tracking for eInvoice

### 4.1 Invoice Line → Lot Link

```
Moi invoice line item lien ket voi lot_id (tu inventory):
  einvoice_lines.lot_id → lots.id

Muc dich:
  1. Truy vet: invoice nao ban lo hang nao
  2. Khi cancel invoice → release lot reservation
  3. Neu lot da ship → can HDDТ dieu chinh (credit note)
```

### 4.2 Cancellation vs Lot State

```
Ket hop lot_state va invoice_state:

  invoice.status = 'published' AND lot.status = 'RESERVED' (chua ship):
    → Cancel invoice → release lot → inventory ve kho
    → Tao einvoice_cancellations record

  invoice.status = 'published' AND lot.status = 'SHIPPED':
    → Hang da ra khoi kho, KH da nhan
    → KHONG the don gian cancel — phai lam HDDТ dieu chinh
    → Set invoice.needs_adjustment = true
    → Ke toan tao HD dieu chinh (loai DDC) manual

  invoice.status = 'published' AND lot.status = 'PARTIALLY_SHIPPED':
    → Phan da ship: HDDТ dieu chinh cho phan do
    → Phan chua ship: cancel lot reservation
```

---

## 5. Invoice Status Machine

```
DRAFT ─────────────────────────────────────────────────────────►
  │                                                              │
  ▼                                                             [LOCAL CANCEL]
PENDING_APPROVAL ──────────────────────────────────────────────►│
  │                                                             │
  ▼                                                             ▼
PUBLISHED (submitted to CQT) ──────────────────────────► CANCELLED (confirmed by CQT)
  │                    │
  │                    │ [issued_at > 7 days + buyer agreement]
  │                    ▼
  │              CANCELLING (waiting CQT confirmation)
  │                    │
  │                    ▼ [CQT confirms]
  │              CANCELLED
  │
  ▼ [email sent to buyer]
SENT ────────────────────────────────────────────────────► CANCELLING → CANCELLED
  │
  ▼ [dispute / correction needed + lot shipped]
ADJUSTED (Hoa don dieu chinh — loai DDC — issued separately)
```

**Transition rules:**
```
DRAFT → PENDING_APPROVAL: submit for approval (nếu có approval flow)
DRAFT → PUBLISHED: direct publish (nếu không cần approve)
PENDING_APPROVAL → PUBLISHED: approver duyệt
PUBLISHED → SENT: send email
PUBLISHED → CANCELLING: cancel() called (provider notified)
SENT → CANCELLING: cancel() called (provider notified + notify KH)
CANCELLING → CANCELLED: CQT xác nhận (webhook from provider)
PUBLISHED / SENT → ADJUSTED: tạo HDDТ điều chỉnh mới
DRAFT / PENDING → CANCELLED: local cancel (no CQT)
```

---

## 6. API Endpoints Spec

```
# Invoice CRUD
POST   /api/einvoice
  Body: { invoice_type, customer_id, lines[], notes }
  → Create DRAFT invoice
  Response: { id, invoice_number, status: 'draft' }

PUT    /api/einvoice/:id
  Body: partial invoice update fields
  → Update DRAFT (blocked if status != 'draft')
  Response: { id, updated fields }

# Workflow actions
POST   /api/einvoice/:id/publish
  Body: {}
  → DRAFT/PENDING → PUBLISHED (calls provider.issueInvoice())
  → Triggers VAT journal entry (Dr 3331)
  Response: { serial, pdf_url, xml_url, issued_at }

POST   /api/einvoice/:id/send-email
  Body: { email?: string }  (optional override — defaults to customer.email)
  → PUBLISHED → SENT (calls provider.sendToCustomer())
  Response: { sent_at }

DELETE /api/einvoice/:id/cancel
  Body: { reason: string }
  → Fixed cancel() — see Section 3
  → Returns 200 OK | 400 blocked (>7 days) | 503 provider error
  Response: { status, cancellation_notice_url?, manual_review_required? }

POST   /api/einvoice/:id/adjust
  Body: { reason: string, adjustment_lines: [...] }
  → PUBLISHED/SENT → ADJUSTED
  → Tao HDDТ dieu chinh (loai DDC) moi
  Response: { adjustment_invoice_id, new_serial }

# Downloads
GET    /api/einvoice/:id/pdf
  → Download PDF HDDТ
  Response: PDF file stream

GET    /api/einvoice/:id/xml
  → Download XML HDDТ (CQT format)
  Response: XML file stream

# Reports
GET    /api/einvoice/dashboard
  Query: { from_date, to_date, status?, provider? }
  Response: {
    total_issued, total_cancelled, total_adjusted,
    by_status: { draft, pending, published, sent, cancelling, cancelled, adjusted },
    vat_total_output,
    pending_manual_review: number  // HDDТ > 7 ngay can xu ly
  }

GET    /api/einvoice
  Query: { status, date_from, date_to, customer_id, invoice_number, serial }
  Response: paginated invoice list
```

---

## 7. Dependency Map

| Phu thuoc | Nhu cau | Trang thai | Action |
|---|---|---|---|
| **C2: MISA credentials** | API key + digital cert cho MISA eSign integration | BLOCKER — chua co | C2 cung cap truoc khi bat dau MISA integration |
| **C2: Payment IPN** | Khi KH thanh toan → auto trigger invoice publishing | Dependency | C2 map IPN → `POST /api/einvoice/:id/publish` |
| **C1: Order data** | `order_complete` event → auto tao draft HDDТ | Dependency | C1 publish event, C4 subscribe |
| **C4: VAT journal** | Khi invoice PUBLISHED → Dr 131/112 / Cr 511 + Cr 3331 | Internal | Auto-trigger JE khi publish |
| **NĐ 70/2025** | Cancellation notice trong 24h sau CQT confirm | Legal | Implement webhook tu provider |
| **TT 99/2025** | Bien nhan hoc phi fields bat buoc | Legal | Ap dung cho tuition receipts |
| **Inventory/Lots** | cancel → release lot reservation | Internal | `cancelLotReservations()` trong cancel() |

### 7.1 VAT Journal Entry khi Publish

```typescript
// Tự động sau khi provider.issueInvoice() thành công
async postVatJournalOnPublish(invoice: Einvoice): Promise<void> {
  // Dr 131 (phai thu KH) / Cr 511 (doanh thu) + Cr 3331 (VAT dau ra)
  const je = {
    description: `HDDТ ${invoice.serial} - ${invoice.customer_name}`,
    reference: invoice.invoice_number,
    source_document_type: 'EINVOICE',
    source_document_id: invoice.id,
    lines: [
      { account_code: '131', dr_cr: 'DEBIT',  amount: invoice.total_amount_incl_vat },
      { account_code: getRevenueAccount(invoice), dr_cr: 'CREDIT', amount: invoice.subtotal },
      { account_code: '3331', dr_cr: 'CREDIT', amount: invoice.vat_amount },
    ]
  };
  await this.journalService.createAndPost(je);
}

function getRevenueAccount(invoice: Einvoice): string {
  // Map invoice type to revenue stream account
  const mapping = {
    'SUPPLY': '5116',
    'TUITION': '5115',
    'ERP_LICENSE': '5118',
    'MARKETING_SERVICE': '5117',
    'OPS_SUPPORT': '5119',
    'EQUIPMENT': '5120',
  };
  return mapping[invoice.invoice_category] ?? '5113';
}
```

---

## 8. Database Schema

### Table: `einvoices`

```sql
CREATE TABLE einvoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number VARCHAR(30) NOT NULL UNIQUE,  -- INV-2026-04-0001
  serial VARCHAR(50),                           -- Provider serial (gen after publish)
  invoice_type VARCHAR(30) NOT NULL,            -- 'VAT_INVOICE', 'RECEIPT', 'ADJUSTMENT'
  invoice_category VARCHAR(30),                 -- 'SUPPLY', 'TUITION', 'ERP_LICENSE', etc.
  customer_id UUID REFERENCES customers(id),
  customer_name VARCHAR(300) NOT NULL,
  customer_tax_code VARCHAR(20),
  customer_email VARCHAR(200),
  customer_address TEXT,
  subtotal BIGINT NOT NULL,                     -- Chua VAT
  vat_rate DECIMAL(5,2) DEFAULT 10.00,
  vat_amount BIGINT NOT NULL DEFAULT 0,
  total_amount_incl_vat BIGINT NOT NULL,
  currency VARCHAR(10) DEFAULT 'VND',
  invoice_series VARCHAR(10),                   -- 'CC/24E' format
  notes TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','pending_approval','published','sent','cancelling','cancelled','adjusted')),
  provider VARCHAR(20),                          -- 'misa', 'vnpt', 'bkav'
  provider_response JSONB,                       -- Raw provider response
  pdf_url VARCHAR(500),
  xml_url VARCHAR(500),
  cqt_transaction_id VARCHAR(200),
  issued_at TIMESTAMPTZ,                         -- When CQT accepted
  sent_at TIMESTAMPTZ,                           -- When emailed to buyer
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  manual_review_required BOOLEAN DEFAULT false,
  manual_review_note TEXT,
  needs_adjustment BOOLEAN DEFAULT false,
  adjusted_by_invoice_id UUID REFERENCES einvoices(id),
  journal_entry_id UUID,
  tenant_id UUID NOT NULL,
  branch_id UUID,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

### Table: `einvoice_lines`

```sql
CREATE TABLE einvoice_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  einvoice_id UUID REFERENCES einvoices(id) ON DELETE CASCADE,
  line_number INT NOT NULL,
  sku_id UUID,
  sku_code VARCHAR(50),
  description VARCHAR(500) NOT NULL,
  quantity DECIMAL(18,4) NOT NULL,
  unit VARCHAR(30),
  unit_price BIGINT NOT NULL,                    -- Excl. VAT
  line_total BIGINT NOT NULL,                    -- quantity * unit_price
  vat_rate DECIMAL(5,2) DEFAULT 10.00,
  vat_amount BIGINT NOT NULL DEFAULT 0,
  lot_id UUID,                                   -- Inventory lot tracking
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Table: `einvoice_cancellations`

```sql
CREATE TABLE einvoice_cancellations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  einvoice_id UUID NOT NULL REFERENCES einvoices(id),
  reason TEXT NOT NULL,
  provider_response JSONB,                       -- Raw cancellation response from MISA/VNPT
  buyer_agreement_document VARCHAR(500),         -- URL to giay thoả thuan KH (if > 7 days)
  cancellation_notice_url VARCHAR(500),          -- URL to PDF mau 04/SS-HDDT
  cqt_confirmed_at TIMESTAMPTZ,                  -- Khi CQT xac nhan huy thanh cong
  cancelled_by UUID NOT NULL,                    -- User who initiated cancel
  tenant_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast lookup by invoice
CREATE INDEX idx_einvoice_cancellations_invoice ON einvoice_cancellations(einvoice_id);
```

### Table: `einvoice_audit_log`

```sql
CREATE TABLE einvoice_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  einvoice_id UUID NOT NULL REFERENCES einvoices(id),
  action VARCHAR(50) NOT NULL,
    -- Values: CREATE, UPDATE, SUBMIT, PUBLISH, SEND_EMAIL,
    --         CANCEL_LOCAL, CANCEL_PUBLISHED, CANCEL_BLOCKED_7DAY,
    --         CANCEL_PROVIDER_ERROR, CQT_CONFIRM_CANCEL, ADJUST
  performed_by UUID NOT NULL,
  details JSONB,                                  -- reason, old_status, new_status, provider_response
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_einvoice_audit_invoice ON einvoice_audit_log(einvoice_id);
CREATE INDEX idx_einvoice_audit_action ON einvoice_audit_log(action, created_at);
```

---

## 9. Provider Webhooks

### 9.1 CQT Confirmation Webhook (MISA / VNPT goi ve)

```typescript
// POST /api/einvoice/webhooks/cqt-confirm
// Goi boi provider khi CQT xu ly xong yeu cau huy
@Post('webhooks/cqt-confirm')
async handleCqtConfirm(@Body() body: CqtWebhookBody) {
  const { serial, action, status, confirmed_at, transaction_id } = body;

  const invoice = await this.einvoiceRepo.findOne({ where: { serial } });
  if (!invoice) return { status: 'not_found' };

  if (action === 'CANCEL' && status === 'CONFIRMED') {
    await this.einvoiceRepo.update(invoice.id, {
      status: 'cancelled',
      cancelled_at: new Date(confirmed_at),
    });
    await this.cancellationRepo.update(
      { einvoice_id: invoice.id },
      { cqt_confirmed_at: new Date(confirmed_at) }
    );
    await this.auditLog(invoice.id, 'CQT_CONFIRM_CANCEL', 'SYSTEM', { transaction_id });
  }

  return { status: 'ok' };
}
```

---

## 10. Dashboard Stats

```typescript
// GET /api/einvoice/dashboard
interface EinvoiceDashboard {
  period: { from: Date; to: Date };

  // Volume
  total_issued: number;
  total_cancelled: number;
  total_adjusted: number;
  total_pending_manual_review: number;   // HDDТ > 7 ngay can ke toan xu ly

  // Financial
  vat_output_total: number;              // Tong VAT dau ra ky bao cao
  revenue_by_stream: {
    tuition_5115: number;
    supply_5116: number;
    marketing_5117: number;
    erp_5118: number;
    ops_5119: number;
    equipment_5120: number;
  };

  // Status breakdown
  by_status: Record<InvoiceStatus, number>;

  // Provider stats
  by_provider: {
    misa: number;
    vnpt: number;
    bkav: number;
  };

  // Alerts
  cancelling_awaiting_cqt: number;      // HDDТ dang cho CQT xac nhan huy
  overdue_cancellation: number;          // > 24h tu khi goi cancel, CQT chua xac nhan
}
```

---

## 11. Ghi Chu Trien Khai

1. **MISA Blocker**: MISA eSign can API credentials tu C2. KHONG the trien khai production MISA integration truoc khi co credential. Dung VNPT lam primary tam thoi.

2. **cancel() breaking change**: Ham `cancel()` cu nhan 2 tham so → doi 4 tham so. Tat ca caller phai duoc cap nhat. Tim tat ca diem goi bang grep: `cancel(id, tenantId)`.

3. **7-day check**: `issued_at` phai duoc luu chinh xac khi CQT xac nhan (tu provider response), KHONG phai khi he thong tao draft.

4. **VAT journal auto-trigger**: Khi invoice PUBLISHED → tu dong tao JE. Kiem tra de tranh double-posting neu provider goi webhook 2 lan.

5. **Lot reservation**: Neu invoice cancel thanh cong → lot phai duoc release ve trang thai AVAILABLE (neu chua ship) hoac FLAG_FOR_ADJUSTMENT (neu da ship).

6. **TT 99/2025 compliance check**: Truoc khi publish bien nhan hoc phi, validate tat ca required fields. Return validation error ro rang cho client.

7. **Audit trail**: Moi hanh dong (publish, cancel, send, adjust) deu phai ghi `einvoice_audit_log`. Bat buoc cho compliance va cho phep SUPER_ADMIN audit.

---

*End of C4-EINVOICE-FLOW.md — Created 2026-04-21*
