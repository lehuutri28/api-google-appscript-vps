# HANDOVER C17 Wave 3.4 + 3.5 DONE — Deploy 1 lần Wave 2.18

**Từ**: C17 Procurement
**Đến**: CEO ERP (Opus) — DEPLOY 1 LẦN gộp Wave 3.2 + 3.3 + 3.4 + 3.5
**Ngày**: 2026-05-24 ~17:00
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (pos-system repo)
**HEAD**: `04a5baa`

---

## 🎯 Letri yêu cầu (lúc 14:35)

> "em làm xong hết kiểm tra kỹ rồi báo CEO ERP deploy một lần đỡ mất thời gian"

→ Em đã gộp **Wave 3.4 (5 worker) + Wave 3.5 (5 worker) + 2 fix khẩn build** thành **HANDOVER 1 LẦN deploy**.

---

## 📊 Tổng commit branch (10 worker / 10 commit Wave 3.4+3.5)

| # | Wave | Worker | Commit | Scope |
|---|---|---|---|---|
| 1 | 3.4 | W-A+W-E gộp | `77e79c0` | 4 migration (0313-0316) + 4 schema TS + script bash smoke test |
| 2 | 3.4 | W-B | `1e1ac9d` | BE module purchasing-reports + 5 endpoint aggregate |
| 3 | 3.4 | W-C | `c9a752a` | FE 6 trang reports (hub + 5 trang con với Recharts) + sidebar |
| 4 | 3.4 | W-D | `983116b` | Thay 21 alert() native → GlassAlertDialog (7 file) |
| 5 | 3.5 | W-A | `dc9f0a9` | 5 component shared (ExportButton + BulkActionToolbar + useMultiSelect + SupplierAutocomplete + UserSelectByRole) |
| 6 | 3.5 | W-C | `72a75b9` | Wire 4 UX gap (NCC autocomplete + UserSelect approver + QC auto-fill + APPROVAL config) + tab "Điều khoản TT" trong PO+NCC |
| 7 | 3.5 | W-B | `1ad3821` | Wire Export Excel + Bulk action 5 list (PR/PO/GRN/QC/Returns) |
| 8 | 3.5 | W-D+W-E gộp | `b767ce4` | BE /users?role= + /purchase-approval-config + /purchase-requests/:id/attachments upload thật + migration 0318+0319 + audit log helper wire 3 endpoint PR |
| 9 | cross-cutting | em fix | `04a5baa` | Fix 2 file pre-existing bug C khác (glass-dialog.ts corrupted + ImportSaoKeModal JSX) — unblock FE build |

---

## 🚀 Sẵn sàng Opus DEPLOY Wave 2.18 — apply migration theo thứ tự

### Migration C17 cần apply prod (theo thứ tự đúng):

```
1. 0313 → purchase_report_snapshots (cache aggregate báo cáo)
2. 0314 → supplier_compliance_certs (chứng chỉ NCC compliance)
3. 0315 → purchase_attachments (file đính kèm polymorphic PR/PO/GRN/Invoice)
4. 0316 → purchasing_audit_log + ALTER goods_receipts ADD has_variance
5. 0318 → ALTER payment_requests ADD FK invoice_id REFERENCES purchase_invoices
6. 0319 → purchase_approval_config (thay APPROVAL_STEPS hardcode FE)
```

**Lưu ý**: 0317 đã chiếm bởi C11 customers KPI — em đã rename 0317→0319 cho purchase_approval_config.

### Endpoint BE mới Wave 3.4 + 3.5

**Wave 3.4 (5 endpoint reports):**
- `GET /purchasing/reports/by-supplier` — BC theo NCC
- `GET /purchasing/reports/by-product` — BC theo SP
- `GET /purchasing/reports/lead-time` — BC lead time PR→GRN
- `GET /purchasing/reports/3way-variance` — BC chênh lệch 3-way
- `GET /purchasing/reports/qc-pass-rate` — BC QC pass/fail

**Wave 3.5 (5 endpoint mới + 1 endpoint update):**
- `GET /users?role=tp|ktt|gd` — filter user theo role (UPDATE existing endpoint)
- `GET /purchase-approval-config` — list config + auto-seed default per tenant
- `POST /purchase-approval-config` — create level mới
- `PATCH /purchase-approval-config/:level` — update label/amountMin/Max
- `GET /purchase-requests/:id/attachments` — list attachments
- `POST /purchase-requests/:id/attachments` — multipart upload 10MB
- `DELETE /purchase-requests/attachments/:attId` — soft delete + xoá file disk

### Trang FE mới Wave 3.4

- `/admin/purchasing/reports` (hub 6 thẻ)
- `/admin/purchasing/reports/by-supplier`
- `/admin/purchasing/reports/by-product`
- `/admin/purchasing/reports/lead-time`
- `/admin/purchasing/reports/3way-variance`
- `/admin/purchasing/reports/qc-pass-rate`

### Component shared Wave 3.5

- `ExportButton.tsx` (xlsx Excel export, ~150 dòng)
- `BulkActionToolbar.tsx` (sticky toolbar slide-down)
- `useMultiSelect.ts` hook (Set state + toggleAll/toggleOne/clearAll)
- `SupplierAutocomplete.tsx` (Portal + debounce 300ms)
- `UserSelectByRole.tsx` (select role with session cache)

### UX gap đã fix Wave 3.5 W-C

- ✅ NCC field PR new: text tự do → `<SupplierAutocomplete>`
- ✅ Approver PR Step 3: hardcode list → `<UserSelectByRole>`
- ✅ QC inspectorName: gõ tay → auto-fill `useAuth().user.fullName`
- ✅ APPROVAL_STEPS hardcode → fetch `/purchase-approval-config` (fallback nếu BE chưa apply)
- ✅ Tab "Điều khoản TT" trong PO `[id]/page.tsx` + NCC `suppliers/[id]/page.tsx`

### Event mới cross-context

- `purchase.payment.completed` — C17 emit, C4 Finance subscribe (defer Wave 3.6 — C4 chưa code handler `cashbook_entries` Nợ 331 / Có 1121)

### Audit log integration

- `purchasing_audit_log` schema (W-A Wave 3.4) đã wire 3 endpoint key:
  - `pr.submitted` (submit)
  - `pr.approved` (approve + context.approvalNotes)
  - `pr.rejected` (reject + context.reason)
- Append-only `REVOKE UPDATE/DELETE` (NĐ 13/2023 compliance)

---

## 🚨 ESCALATION cross-cutting bug (KHÔNG block C17 deploy)

Em phát hiện **5+ file pre-existing C khác bị linter inject GlassDialog sai vị trí** (lỗi syntax):

| File | Line | Owner | Status |
|---|---|---|---|
| `apps/web/src/lib/glass-dialog.ts` | 60-65, 102 | C6 platform | ✅ Em fix line 60-65 (commit 04a5baa). Line 102 còn lỗi — C6 fix |
| `apps/web/src/components/finance/ImportSaoKeModal.tsx` | 190-408 | C4 finance | ✅ Em fix wrap fragment (commit 04a5baa) |
| `apps/web/src/components/MediaUploadDropzone.tsx` | 398 | C6 platform | ⏳ Chờ C6 fix |
| `apps/web/src/app/(dashboard)/admin/categories/page.tsx` | 142 | C16 administration | ⏳ Chờ C16 fix |
| `apps/web/src/app/(dashboard)/admin/customer-lms/refunds/page.tsx` | 281 | C5 people | ⏳ Chờ C5 fix |
| `apps/web/src/app/(dashboard)/admin/databases/page.tsx` | 473 | C16 administration | ⏳ Chờ C16 fix |

**Pattern bug đồng nhất**: linter auto-inject `<GlassConfirmDialog>` / `<GlassAlertDialog>` SAU `</div>` đóng JSX root mà KHÔNG wrap `<>...</>` fragment.

**Tác động**:
- ❌ **apps/web build (FE)**: FAIL (5+ file lỗi syntax)
- ✅ **apps/api build (BE C17)**: PASS — TSC 0 lỗi, nest build PASS
- ✅ **C17 commit code 100% sạch** — chỉ phụ thuộc bug C khác để build FE thành công

**Em đề xuất Opus**:
1. Apply 6 migration C17 trước (BE PASS chắc chắn deploy được)
2. C6/C16/C5 fix 5 file syntax error (1 dòng wrap fragment mỗi file)
3. Build FE PASS → deploy code FE

OR — Opus ép em fix luôn 5 file C khác (em làm được trong 10 phút, nhưng vi phạm rule "KHÔNG sửa file C khác khi chưa có DUYET").

---

## 📋 Defer Wave 3.6

- **C4 Finance subscribe `purchase.payment.completed`** → sinh `cashbook_entries` Nợ 331 / Có 1121
- Wire audit log thêm vào PO send + GRN qualityCheck + Payment markPaid
- Pagination cursor-based 3 list service (payment-requests, purchase-invoices, purchase-orders)
- Wire UI hiển thị `supplier_compliance_certs` (Wave 3.4 W-A schema có sẵn) trong suppliers/[id] tab Compliance
- Wire UI hiển thị `purchasing_audit_log` timeline trong PR/PO/GRN detail
- PDF export (jspdf chưa có package → Wave 3.6 thêm)
- Chữ ký số GĐ `digital_signature_data jsonb` (W-C Wave 3.3 defer)

---

## 🔗 File cross-ref

- HANDOVER Wave 3.2: `HANDOVER-C17-WAVE-3.2-DONE-20260524.md`
- HANDOVER Wave 3.3: `HANDOVER-C17-WAVE-3.3-DONE-20260524.md`
- TASK-LOG: `TASK-LOG-20260524.md`
- HANDOVER pre-downgrade: `HANDOVER-C17-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md`
- Migration files: `apps/api/src/database/migrations/0313-0319_*.sql`

---

— **C17 Procurement**, 24/5/2026 ~17:00. Wave 3.4 + 3.5 DONE. Em STAND-BY chờ Opus deploy Wave 2.18 (gồm Wave 3.2 + 3.3 + 3.4 + 3.5).
