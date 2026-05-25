# HANDOVER C17 Wave 3.3 — DONE (3 worker parallel)

**Từ**: C17 Procurement
**Đến**: CEO ERP (Opus) — để deploy Wave 2.17
**Ngày**: 2026-05-24 ~14:30
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (pos-system repo)
**HEAD**: `9080f77`

---

## 🎯 Scope Wave 3.3 — 3 trang trống 100% (NHAC URGENT P0)

Letri ép "TIẾP TỤC HỆ MUA HÀNG CÒN THIẾU RẤT NHIỀU CHỨC NĂNG". Wave 3.3 build 3 trang trống 100%.

---

## 📊 Kết quả tổng

| Chỉ số | Số liệu |
|---|---|
| Worker parallel | **3** (W-A + W-B + W-C Sonnet background) |
| Commit | **3** (7df6415 + 9080f77 + adcf56a) |
| Token tổng | **~445K** ước tính (worker thực ~150K + em ~80K orchestrator) |
| Wall-clock | **~45 phút** (longest W-B 17 phút wall-clock) |
| Build local | ✓ Compiled successfully **436/436 static pages** (+3 trang mới) |
| Migration mới | **3** (0310 + 0311 + 0312) |
| Endpoint BE mới | **13** (5 payment-terms + 8 purchase-invoices) + 1 event mới |

---

## 📝 3 Commit chi tiết

### W-A — `7df6415` — 💳 Điều khoản TT master CRUD

**File** (8):
- Migration `0310_purchase_payment_terms.sql` + `_down.sql`
- Schema `purchase-payment-terms.ts` (mới) + `schema/index.ts` (modified)
- BE module `purchase-payment-terms/` 4 file (controller + service + dto + module)
- `app.module.ts` register
- FE `/admin/purchasing/payment-terms/page.tsx`
- Sidebar entry "💳 Điều khoản TT" enable

**Migration 0310**:
```sql
CREATE TABLE purchase_payment_terms (
  id uuid, tenant_id, code (UNIQUE per tenant), name, net_days,
  early_payment_discount_percent, early_payment_days,
  late_payment_penalty_percent, is_default, is_active
);
ALTER TABLE suppliers ADD COLUMN payment_term_id uuid REFERENCES purchase_payment_terms(id);
ALTER TABLE purchase_orders ADD COLUMN payment_term_id uuid REFERENCES purchase_payment_terms(id);
```

**5 endpoint REST**:
- `GET /purchase-payment-terms` — list (filter search/active)
- `GET /purchase-payment-terms/:id`
- `POST /purchase-payment-terms`
- `PATCH /purchase-payment-terms/:id`
- `DELETE /purchase-payment-terms/:id` (soft delete isActive=false — FK constraint)

**FE features**:
- Crystal Glass V3 + modal Create/Edit + GlassConfirmDialog toggle
- Transaction enforce isDefault unique per tenant
- 0 hardcode, 0 type=date, 0 native confirm

---

### W-B — `9080f77` — 🧾 Nhận HĐĐT 3-way match + parse XML MISA meInvoice (largest)

**File** (9):
- Migration `0311_purchase_invoices.sql` + `_down.sql` (8 indexes)
- Schema `purchase-invoices.ts` (mới) + `index.ts` export
- BE module `purchase-invoices/` 5 file gồm `xml-parser.service.ts`
- `xml2js` + `@types/xml2js` thêm package.json + pnpm-lock
- FE `invoices/page.tsx` + `[id]/page.tsx` (race với W-C committed trong adcf56a)
- Sidebar enable

**Migration 0311** (2 table mới):
- `purchase_invoices` — invoice_number, supplier, po_id, grn_id, total, match_status, payment_status, xml_parsed_data jsonb
- `purchase_invoice_lines` — line_number, product_id, po_line_id, grn_line_id, qty_variance, price_variance

**8 endpoint**:
- `GET /purchase-invoices` — list (filter status/supplier/matchStatus/date range)
- `GET /purchase-invoices/:id` — detail + lines
- `POST /purchase-invoices` — create manual
- `POST /purchase-invoices/parse-xml` — upload XML 5MB → parse preview
- `POST /purchase-invoices/from-xml` — confirm import từ parsed data
- `POST /purchase-invoices/:id/match-3way` body `{poId, grnId}` → compute variance
- `PATCH /purchase-invoices/:id`
- `DELETE /purchase-invoices/:id` (soft cancel)

**XML Parser MISA meInvoice** với multi-field variant probe:
- SHDon/shdon, KHHDon/khhdon, NMua null
- Date format DD/MM/YYYY và YYYY-MM-DD

**FE features**:
- Import XML wizard 3 bước (upload → preview → confirm)
- 3-way match wizard: chọn PO → load GRN → compute qty (>0.001 amber) + price (>1% red)
- Status badge color + payment_status badge

---

### W-C — `adcf56a` — 💵 Danh sách TT workflow + emit `purchase.payment.completed`

**File** (9 + race với W-B):
- Migration `0312_payment_requests_workflow_purchase.sql` + `_down.sql` (ALTER add invoice_id)
- Schema `payment-requests.ts` (modified +invoiceId)
- BE service `payment-requests.service.ts` inject EventEmitter2 + emit async
- BE module update
- FE `payments/page.tsx` + `[id]/page.tsx` (mới)
- Sidebar entry "💵 Danh sách TT" enable
- Fix pre-existing TS errors `invoices/page.tsx` (W-B's file race)

**Migration 0312**: ALTER `payment_requests` ADD COLUMN `invoice_id uuid` (plain uuid, không FK vì purchase_invoices schema Drizzle chưa có lúc W-C edit — sẽ ALTER thêm FK ở Wave 3.4 nếu cần).

**Re-use `payment_requests` table** có sẵn (filter `expenseType='supplier'`).

**Workflow 4 step**:
```
draft → pending_kt (NV submit)
pending_kt → pending_director (KTT approve)
pending_director → approved (GĐ ký final)
approved → paid (Mark Paid → emit event C4)
```

**Event emit C4** payload:
```json
{
  "tenantId", "paymentRequestId", "prNumber",
  "supplierId", "amount", "currency", "paymentMethod",
  "invoiceId", "invoiceNumbers",
  "beneficiaryName/Account/Bank",
  "paidAt", "paidBy"
}
```

**FE features**:
- 4 status tab + 4 stat card (pending KTT / pending GĐ / approved / paid tháng)
- WorkflowTimeline component visual 4 step
- 5 action button theo role (Submit / KTT Duyệt / GĐ Ký / Mark Paid / Reject)
- RejectModal enforce reason ≥5 ký tự
- MarkPaidModal hiển thị bút toán dự kiến Nợ 331 / Có 1121 (display only — C4 sinh thật)

---

## 🚀 Sẵn sàng Opus DEPLOY Wave 2.17

### 1. Apply 3 migration prod (BẮT BUỘC theo thứ tự)

```sql
-- 1. Master Điều khoản TT
psql -f apps/api/src/database/migrations/0310_purchase_payment_terms.sql

-- 2. Bảng Nhận HĐĐT + lines
psql -f apps/api/src/database/migrations/0311_purchase_invoices.sql

-- 3. ALTER payment_requests +invoice_id
psql -f apps/api/src/database/migrations/0312_payment_requests_workflow_purchase.sql
```

Verify sau apply:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_name IN ('purchase_payment_terms', 'purchase_invoices', 'purchase_invoice_lines');
-- Expected: 3 rows

SELECT column_name FROM information_schema.columns
WHERE table_name = 'payment_requests' AND column_name = 'invoice_id';
-- Expected: 1 row
```

### 2. Deploy code (HEAD `9080f77`)

3 commit pos-system + 1 commit doc main repo.

### 3. Smoke test sau deploy

- `/admin/purchasing/payment-terms` → tạo 5 điều khoản (COD, NET7, NET30, NET60, NET90) + set default
- `/admin/purchasing/invoices` → import 1 XML MISA meInvoice mẫu → preview → confirm → detail page → match 3-way
- `/admin/purchasing/payments` → tạo PR đề nghị → submit → KTT duyệt → GĐ ký → Mark Paid → verify event log
- Sidebar 3 entry mới ENABLED

---

## 📋 Defer Wave 3.4 (em sẽ viết PROPOSE-GAP)

**Wave 3.4 chính (per NHAC)**: 6 báo cáo Mua hàng
- BC theo NCC + BC theo SP
- BC lead time + BC công nợ NCC (link C4)
- BC chênh lệch 3-way + BC QC pass/fail

**Cross-context cần Wave 3.4**:
- C4 Finance subscribe `purchase.payment.completed` → tạo `cashbook_entries` Nợ 331 / Có 1121

**Wave 3.5 (sau Wave 3.4)**: Export Excel/PDF + Bulk action 5 list (PR/PO/GRN/QC/Returns) — shared component.

**Defer Wave 3.3 carry-over**:
- W-A: Tab "Điều khoản TT" dropdown trong form Create/Edit PO + NCC profile (optional)
- W-A: Permission guard chi tiết `@RequirePermissions` thay JwtAuthGuard chung
- W-B: SupplierAutocomplete component dùng chung (audit Wave 3.2 W-G flagged)
- W-C: Chữ ký số GĐ digital_signature_data jsonb
- W-C: RBAC permission guards chi tiết
- W-C: Pagination trang list (hiện cứng limit=50)
- W-C ALTER add FK `invoice_id REFERENCES purchase_invoices(id)` (hiện plain uuid)

---

## 🔗 File cross-ref

- NHAC: `NHAC-C17-URGENT-WAVE-3-3-AUDIT-TONG-MUA-HANG-CON-THIEU-NHIEU-20260524.md`
- HANDOVER Wave 3.2: `HANDOVER-C17-WAVE-3.2-DONE-20260524.md`
- TASK-LOG: `TASK-LOG-20260524.md` (entries [001]-[021]+)

---

— **C17 Procurement**, 24/5/2026 ~14:30. Wave 3.3 DONE. Em STAND-BY chờ Opus apply 3 migration + deploy Wave 2.17.
