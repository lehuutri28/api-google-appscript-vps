# 📋 BRIEF C4 — WAVE 13: HỆ THU/CHI (PHIẾU THU + PHIẾU CHI) MISA PATTERN

**Ngày**: 21/5/2026 12:05
**Trigger**: Letri 11:55 — "giao C4 LÀM THÊM HỆ THU CHI (2 file mẫu MISA AMIS)"
**Liên kết**: `wiki/GAP-HE-THU-CHI-MISA-VS-ERP-20260521.md` (GAP đầy đủ + đề xuất 3 Phase)
**Ưu tiên**: SAU khi Wave 12 fix mock data xong (`NHAC-C4-FIX-MOCK-CON-SOT-6-TRANG-LAN-2-20260521.md`)

---

## ⚠️ THỨ TỰ ƯU TIÊN

1. **Wave 12** — Fix mock data 6 trang (`BRIEF-C4-WAVE12-FIX-MOCK-CON-SOT-6-TRANG-20260521.md`) — **đang chạy**
2. **Wave 13** — Hệ Thu/Chi MISA (file này) — **kế hoạch, START sau Wave 12**

---

## 🎯 SCOPE — 3 PHASE

### Phase 13.A — Backend Schema + Service + Controller

**Worker**: BE Sonnet (~50K token, ETA 1.5h)

**Việc 1: Migration 0216** `cashbook_entries_expand_misa_thu_chi.sql`

```sql
-- ══════════════════════════════════════════════════════════════════════
-- 0216 C4 Wave 13 — Expand cashbook_entries cho MISA Phiếu Thu/Phiếu Chi
-- Thêm 21 cột MISA chưa có (đã có 22 cột từ 0060). Idempotent.
-- ══════════════════════════════════════════════════════════════════════

ALTER TABLE cashbook_entries
  ADD COLUMN IF NOT EXISTS payer_payee_name      VARCHAR(200),
  ADD COLUMN IF NOT EXISTS staff_code            VARCHAR(50),
  ADD COLUMN IF NOT EXISTS attachment_count      INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS partner_code_je       VARCHAR(50),
  ADD COLUMN IF NOT EXISTS loan_in_contract_no   VARCHAR(50),
  ADD COLUMN IF NOT EXISTS loan_out_contract_no  VARCHAR(50),
  ADD COLUMN IF NOT EXISTS expense_item_code     VARCHAR(50),
  ADD COLUMN IF NOT EXISTS cost_object_code      VARCHAR(50),
  ADD COLUMN IF NOT EXISTS project_code          VARCHAR(50),
  ADD COLUMN IF NOT EXISTS sale_order_no         VARCHAR(50),
  ADD COLUMN IF NOT EXISTS purchase_order_no     VARCHAR(50),
  ADD COLUMN IF NOT EXISTS purchase_contract_no  VARCHAR(50),
  ADD COLUMN IF NOT EXISTS sale_contract_no      VARCHAR(50),
  ADD COLUMN IF NOT EXISTS stat_code             VARCHAR(50),
  ADD COLUMN IF NOT EXISTS is_invalid_cost       BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS combined_invoice      BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS vat_description       TEXT,
  ADD COLUMN IF NOT EXISTS vat_rate_other        NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS invoice_template      VARCHAR(20),
  ADD COLUMN IF NOT EXISTS invoice_symbol        VARCHAR(20),
  ADD COLUMN IF NOT EXISTS goods_type            VARCHAR(50);

-- Index cho filter
CREATE INDEX IF NOT EXISTS idx_cashbook_type_date
  ON cashbook_entries(tenant_id, type, voucher_date DESC);

CREATE INDEX IF NOT EXISTS idx_cashbook_partner
  ON cashbook_entries(tenant_id, partner_code)
  WHERE partner_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_cashbook_expense_item
  ON cashbook_entries(tenant_id, expense_item_code)
  WHERE expense_item_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_cashbook_project
  ON cashbook_entries(tenant_id, project_code)
  WHERE project_code IS NOT NULL;

COMMENT ON COLUMN cashbook_entries.payer_payee_name IS
  '0216 Wave 13 — Người nộp (Phiếu Thu) / Người nhận (Phiếu Chi). Tách biệt với partner_name (đối tượng pháp lý).';
COMMENT ON COLUMN cashbook_entries.combined_invoice IS
  '0216 Wave 13 — Hạch toán gộp nhiều HĐ (chỉ Phiếu Chi). TRUE = 1 phiếu cover nhiều HĐ.';
```

+ File down `0216_cashbook_entries_expand_misa_thu_chi_down.sql`: DROP 21 cột + DROP 4 index.

**Việc 2: Migration 0217** `cashbook_attachments.sql`

```sql
CREATE TABLE IF NOT EXISTS cashbook_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  cashbook_entry_id UUID NOT NULL REFERENCES cashbook_entries(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size BIGINT,
  mime_type VARCHAR(100),
  uploaded_by UUID REFERENCES users(id),
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cashbook_attachments_entry
  ON cashbook_attachments(cashbook_entry_id);

CREATE INDEX IF NOT EXISTS idx_cashbook_attachments_tenant
  ON cashbook_attachments(tenant_id);

-- Sau khi insert/delete attachment, trigger update cashbook_entries.attachment_count
CREATE OR REPLACE FUNCTION update_cashbook_attachment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE cashbook_entries
      SET attachment_count = attachment_count + 1
      WHERE id = NEW.cashbook_entry_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE cashbook_entries
      SET attachment_count = GREATEST(attachment_count - 1, 0)
      WHERE id = OLD.cashbook_entry_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_cashbook_attachment_count ON cashbook_attachments;
CREATE TRIGGER trg_update_cashbook_attachment_count
  AFTER INSERT OR DELETE ON cashbook_attachments
  FOR EACH ROW EXECUTE FUNCTION update_cashbook_attachment_count();
```

**Việc 3: Extend BE module** `apps/api/src/modules/cashbook/`

3 file mới + 2 file modify:

```typescript
// apps/api/src/modules/cashbook/dto/phieu-thu.dto.ts (NEW)
import { IsString, IsNumber, IsOptional, IsBoolean, IsDateString, MaxLength, Min } from 'class-validator';

export class CreatePhieuThuDto {
  @IsDateString() accountingDate!: string;       // Ngày hạch toán (*)
  @IsDateString() voucherDate!: string;          // Ngày chứng từ (*)
  @IsOptional() @IsString() @MaxLength(20) voucherNumber?: string; // auto-gen nếu rỗng
  
  // Đối tượng
  @IsOptional() @IsString() @MaxLength(50) partnerCode?: string;
  @IsOptional() @IsString() @MaxLength(200) partnerName?: string;
  @IsOptional() @IsString() @MaxLength(200) payerPayeeName?: string;
  @IsOptional() @IsString() @MaxLength(500) partnerAddress?: string;
  
  // Lý do + diễn giải
  @IsOptional() @IsString() @MaxLength(50) reasonCategory?: string;  // map vào `category`
  @IsOptional() @IsString() reasonDescription?: string;              // map vào `description`
  @IsOptional() @IsString() @MaxLength(50) staffCode?: string;
  @IsOptional() @IsNumber() @Min(0) attachmentCount?: number;
  
  // Hạch toán
  @IsOptional() @IsString() journalDescription?: string;
  @IsString() @MaxLength(10) debitAccount!: string;   // (*)
  @IsString() @MaxLength(10) creditAccount!: string;  // (*)
  @IsNumber() @Min(0) amount!: number;
  @IsOptional() @IsString() @MaxLength(50) partnerCodeJe?: string;
  
  // Ngân hàng
  @IsOptional() @IsString() @MaxLength(50) bankAccountNo?: string;
  @IsOptional() @IsString() @MaxLength(100) bankName?: string;
  
  // Khế ước
  @IsOptional() @IsString() @MaxLength(50) loanInContractNo?: string;
  @IsOptional() @IsString() @MaxLength(50) loanOutContractNo?: string;
  
  // Phân bổ
  @IsOptional() @IsString() @MaxLength(50) expenseItemCode?: string;
  @IsOptional() @IsString() @MaxLength(50) departmentCode?: string;  // map sang branch_id qua lookup
  @IsOptional() @IsString() @MaxLength(50) costObjectCode?: string;
  @IsOptional() @IsString() @MaxLength(50) projectCode?: string;
  @IsOptional() @IsString() @MaxLength(50) saleOrderNo?: string;
  @IsOptional() @IsString() @MaxLength(50) purchaseOrderNo?: string;
  @IsOptional() @IsString() @MaxLength(50) purchaseContractNo?: string;
  @IsOptional() @IsString() @MaxLength(50) saleContractNo?: string;
  @IsOptional() @IsString() @MaxLength(50) statCode?: string;
  
  // Flags
  @IsOptional() @IsBoolean() isInvalidCost?: boolean;
}

// apps/api/src/modules/cashbook/dto/phieu-chi.dto.ts (NEW)
export class CreatePhieuChiDto extends CreatePhieuThuDto {
  // Thuế (chỉ Phiếu Chi)
  @IsOptional() @IsBoolean() combinedInvoice?: boolean;
  @IsOptional() @IsString() vatDescription?: string;
  @IsOptional() @IsBoolean() hasInvoice?: boolean;
  @IsOptional() @IsNumber() pretaxAmount?: number;
  @IsOptional() @IsNumber() vatRate?: number;          // 0 / 5 / 8 / 10 hoặc 'KHAC'
  @IsOptional() @IsNumber() vatRateOther?: number;
  @IsOptional() @IsNumber() vatAmount?: number;
  @IsOptional() @IsString() @MaxLength(10) vatAccount?: string;
  
  // Hoá đơn
  @IsOptional() @IsDateString() invoiceDate?: string;
  @IsOptional() @IsString() @MaxLength(50) invoiceNumber?: string;
  @IsOptional() @IsString() @MaxLength(20) invoiceTemplate?: string;
  @IsOptional() @IsString() @MaxLength(20) invoiceSymbol?: string;
  @IsOptional() @IsString() @MaxLength(50) goodsType?: string;
  
  // NCC
  @IsOptional() @IsString() @MaxLength(50) vendorCode?: string;
  @IsOptional() @IsString() @MaxLength(200) vendorName?: string;
  @IsOptional() @IsString() @MaxLength(20) vendorTaxCode?: string;
}
```

```typescript
// apps/api/src/modules/cashbook/cashbook.service.ts (MOD — thêm methods)
async createPhieuThu(tenantId: string, dto: CreatePhieuThuDto, userId: string) {
  // Auto-generate voucher_number nếu chưa có
  const voucherNumber = dto.voucherNumber || await this.nextVoucherNumber(tenantId, 'PT');
  // Insert into cashbook_entries với type='THU'
  // ...
}

async createPhieuChi(tenantId: string, dto: CreatePhieuChiDto, userId: string) { ... }

async importExcel(tenantId: string, file: Express.Multer.File, type: 'THU' | 'CHI', userId: string) {
  const workbook = XLSX.read(file.buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }).slice(8); // skip 8 dòng hướng dẫn
  
  const results = { success: 0, failed: 0, errors: [] as Array<{row: number, error: string}> };
  for (let i = 0; i < rows.length; i++) {
    try {
      const dto = type === 'THU' 
        ? this.mapRowToPhieuThuDto(rows[i] as any[])
        : this.mapRowToPhieuChiDto(rows[i] as any[]);
      if (type === 'THU') await this.createPhieuThu(tenantId, dto, userId);
      else await this.createPhieuChi(tenantId, dto, userId);
      results.success++;
    } catch (e) {
      results.failed++;
      results.errors.push({ row: i + 9, error: e.message }); // +9 vì sheet bắt đầu row 8
    }
  }
  return results;
}

async exportExcel(tenantId: string, type: 'THU' | 'CHI', filter: ExportFilter) {
  const entries = await this.findByFilter(tenantId, { ...filter, type });
  const headers = type === 'THU' ? PHIEU_THU_HEADERS : PHIEU_CHI_HEADERS;
  const rows = entries.map(e => this.entryToRow(e, type));
  return this.generateXlsx(headers, rows);
}

async exportTemplate(type: 'THU' | 'CHI') {
  const headers = type === 'THU' ? PHIEU_THU_HEADERS : PHIEU_CHI_HEADERS;
  // Generate empty XLSX với 8 dòng hướng dẫn + header
  return this.generateXlsx(headers, [], { withGuide: true });
}

private async nextVoucherNumber(tenantId: string, prefix: 'PT' | 'PC'): Promise<string> {
  // Pattern: PT0001 / PT0002 (4 digits, reset đầu năm) — TODO Letri confirm format
  const year = new Date().getFullYear().toString().slice(-2);  // 26 for 2026
  const lastVoucher = await this.db.query.cashbookEntries.findFirst({
    where: and(
      eq(cashbookEntries.tenantId, tenantId),
      sql`voucher_number LIKE ${prefix + year + '%'}`
    ),
    orderBy: [desc(cashbookEntries.voucherNumber)],
  });
  const lastSeq = lastVoucher ? parseInt(lastVoucher.voucherNumber!.slice(4)) : 0;
  return `${prefix}${year}${String(lastSeq + 1).padStart(4, '0')}`;  // PT260001, PC260002...
}
```

```typescript
// apps/api/src/modules/cashbook/cashbook.controller.ts (MOD — thêm routes)
@Post('phieu-thu')
@RequirePermission('cashbook.create')
async createPhieuThu(@Body() dto: CreatePhieuThuDto, @Req() req) {
  return this.service.createPhieuThu(req.user.tenantId, dto, req.user.id);
}

@Post('phieu-chi')
@RequirePermission('cashbook.create')
async createPhieuChi(@Body() dto: CreatePhieuChiDto, @Req() req) {
  return this.service.createPhieuChi(req.user.tenantId, dto, req.user.id);
}

@Post('import')
@RequirePermission('cashbook.import')
@UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))  // 10MB max
async import(@UploadedFile() file: Express.Multer.File, @Query('type') type: 'THU' | 'CHI', @Req() req) {
  return this.service.importExcel(req.user.tenantId, file, type, req.user.id);
}

@Get('export')
@RequirePermission('cashbook.export')
async export(@Query() filter: ExportFilter, @Res() res) {
  const buffer = await this.service.exportExcel(req.user.tenantId, filter.type, filter);
  res.set({
    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'Content-Disposition': `attachment; filename="phieu-${filter.type.toLowerCase()}-${Date.now()}.xlsx"`,
  });
  res.send(buffer);
}

@Get('template')
async template(@Query('type') type: 'THU' | 'CHI', @Res() res) {
  const buffer = await this.service.exportTemplate(type);
  res.set({ /* same as export */ });
  res.send(buffer);
}

@Post(':id/attachments')
@RequirePermission('cashbook.update')
@UseInterceptors(FileInterceptor('file'))
async uploadAttachment(@Param('id') id: string, @UploadedFile() file: Express.Multer.File, @Req() req) {
  return this.service.uploadAttachment(req.user.tenantId, id, file, req.user.id);
}
```

---

### Phase 13.B — Frontend 2 trang + 4 modal (1 worker FE Sonnet, ~50K, ETA 2h)

**File mới**:
1. `apps/web/src/app/(dashboard)/admin/finance/phieu-thu/page.tsx`
2. `apps/web/src/app/(dashboard)/admin/finance/phieu-chi/page.tsx`
3. `apps/web/src/components/finance/PhieuThuModal.tsx` (form 30 trường, 4 tab)
4. `apps/web/src/components/finance/PhieuChiModal.tsx` (form 47 trường, 5 tab có Tab Thuế)
5. `apps/web/src/components/finance/ImportThuChiModal.tsx` (drag-drop + preview + submit)

**Pattern**:
- Crystal Glass UI (matcha + tea-gold)
- Date input dùng shadcn Calendar (rule `feedback_html5_date_input_must_have_picker`)
- layout.tsx wrap TCShell, page.tsx KHÔNG wrap (rule `feedback_page_must_not_wrap_layout_shell`)
- Verify FE wire BE path: `/api/cashbook/phieu-thu`, `/api/cashbook/import?type=THU` (rule `feedback_verify_be_deploy_with_fe`)
- KHÔNG hardcode mock data (rule `feedback_no_hardcode_mock_data_in_production`)
- useEffect + apiFetch + Skeleton + EmptyState pattern

**Sidebar update** — thêm link vào 10.8 Danh mục → Tài chính:
```tsx
// hoặc Nhóm 7 Tài chính → 7.1 Sổ quỹ & Dòng tiền:
{ label: 'Phiếu Thu', href: '/admin/finance/phieu-thu', perm: 'cashbook.view' },
{ label: 'Phiếu Chi', href: '/admin/finance/phieu-chi', perm: 'cashbook.view' },
```

---

### Phase 13.C — DEFER Wave 14 (không gấp)

- Đối soát với sao kê NH
- Báo cáo tổng hợp theo expense_item_code / project_code
- Lịch sử thay đổi (audit_log)

---

## 📋 CONSTRAINTS

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — CẤM `git add .`
3. `pnpm tsc --noEmit` PASS API + Web TRƯỚC commit
4. Migration **idempotent**: `IF NOT EXISTS` cho column + index
5. **KHÔNG `git push`** — CEO ERP gộp Batch 2.5 deploy
6. Sample data **chỉ chạy local test**, KHÔNG đưa vào migration UP
7. Báo TASK-LOG-20260521.md mỗi worker DONE

---

## 📋 ACCEPTANCE

### Phase 13.A — BE

1. ✅ Migration 0216 + 0217 idempotent (chạy 2 lần không lỗi)
2. ✅ POST /api/cashbook/phieu-thu → 201 + return entry + voucher_number auto-gen format `PT26NNNN`
3. ✅ POST /api/cashbook/phieu-chi → 201 + return entry với 17 cột thuế
4. ✅ POST /api/cashbook/import?type=THU → return {success, failed, errors[]}
5. ✅ GET /api/cashbook/template?type=THU → download empty XLSX 30 cột header
6. ✅ GET /api/cashbook/export?type=THU&period=... → download XLSX có data
7. ✅ POST /api/cashbook/:id/attachments → upload file + auto update attachment_count
8. ✅ tsc API PASS

### Phase 13.B — FE

1. ✅ Trang `/admin/finance/phieu-thu` mở OK, hiện table list (EmptyState nếu rỗng)
2. ✅ Filter bar: period, partner, expense_item, project, has_invoice, range amount
3. ✅ Nút "Thêm phiếu thu" → mở modal 4 tab (Chứng từ / Đối tượng / Hạch toán / Phân bổ)
4. ✅ Submit modal → POST BE → toast success + table refresh
5. ✅ Nút "Import Excel" → mở modal drag-drop → preview 5 dòng → confirm → POST BE → hiện kết quả
6. ✅ Nút "Tải template" → download `phieu-thu-template.xlsx`
7. ✅ Nút "Xuất Excel" → download phiếu thu theo filter hiện tại
8. ✅ Tương tự `/admin/finance/phieu-chi` với 47 cột
9. ✅ tsc Web PASS

---

## ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| Sau khi C4 xong Wave 12 (~13:30) | C4 đọc brief này + spawn 1 worker BE Phase 13.A |
| 15:00 | Phase 13.A xong (migration + service + controller) |
| 15:00-17:00 | Phase 13.B (1 worker FE 2 trang + 4 modal) |
| 17:15 | Phase 13.B xong + tsc PASS → C4 báo CEO ERP |
| 17:30 | CEO ERP gộp Batch 2.5 deploy |

---

## 🔗 LIÊN KẾT

- File mẫu MISA Letri gửi: `/Users/letri/Downloads/phieu_thu_tien_mat_full.xls` (30 cột) + `phieu_chi_full.xls` (47 cột)
- GAP đầy đủ: `wiki/GAP-HE-THU-CHI-MISA-VS-ERP-20260521.md`
- DB hiện tại: Migration 0004 (gốc) + 0060 (expand 22 cột MISA)
- Module BE đã có: `apps/api/src/modules/cashbook/`

---

## ❓ XIN C4

1. C4 đọc brief này + GAP wiki
2. Confirm với CEO ERP qua TASK-LOG-20260521.md entry `[HHMM] NHẬN BRIEF WAVE 13 — STAND-BY chờ Wave 12 xong`
3. Sau khi Wave 12 commit xong → spawn 1 worker BE Phase 13.A NGAY
4. Báo CEO ERP entry `[HHMM] PHASE 13.A KICKOFF` / `[HHMM] PHASE 13.A DONE`

KHÔNG đợi Letri trả lời 5 câu hỏi trong GAP — em sẽ chốt giúp:
1. Tên cột tiếng Anh (vì BE convention)
2. Voucher number format `PT26NNNN` / `PC26NNNN` (year + 4 digit, reset đầu năm)
3. File đính kèm: lưu local `/opt/pos-system/uploads/cashbook/` (S3/MinIO sau Wave 15)
4. Import Excel: Append + skip duplicate voucher_number
5. 17 cột thuế Phiếu Chi: làm đầy đủ Wave 13 (không tách)

---

— CEO ERP, 21/5/2026 12:05
