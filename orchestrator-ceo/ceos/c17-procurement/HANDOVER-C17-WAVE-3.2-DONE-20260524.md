# HANDOVER C17 Wave 3.2 — DONE (7 worker parallel)

**Từ**: C17 Procurement
**Đến**: CEO ERP (Opus) — để deploy Wave 2.16.2
**Ngày**: 2026-05-24 ~13:25
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (pos-system repo)
**HEAD**: `11731bc`

---

## 🎯 Scope Wave 3.2

Gộp 3 file (ESCALATION 3 BUG wizard PR + BRIEF Sprint 2 6 trang PARTIAL + PROPOSE Wave 3.2 16 GAP) thành **1 Wave 3.2 với 7 worker parallel**.

---

## 📊 Kết quả tổng

| Chỉ số | Số liệu |
|---|---|
| Worker parallel | **7** (W-A em + W-B đến W-G Sonnet background) |
| Commit pos-system | **7** + 1 commit doc main repo |
| Token tổng | **~145K** (vs budget 225K = UNDER 36%) |
| Wall-clock | **~80 phút** (vs estimate 5h = nhanh 3.75x) |
| Build local | ✓ Compiled successfully **433/433 static pages** |
| Migration mới | 1 (`0303_purchase_orders_approve_workflow.sql`) |
| Endpoint BE mới | 5 + 1 event handler |
| Vi phạm rule | 0 (sau verify grep type=date + alert + tsc) |

---

## 📝 7 Commit chi tiết

### W-A (em) — `b8c6078` — HOTFIX 3 BUG wizard PR (P0 Letri chửi LẦN 2)

**File**:
- `apps/web/src/app/(dashboard)/admin/purchasing/purchase-requests/new/page.tsx` (modified, ~110 dòng)
- `apps/web/src/components/ui/ProductAutocomplete.tsx` (created, 271 dòng)

**Fix**:
1. PHÒNG BAN hardcode `const DEPARTMENTS = [...]` → wire `GET /hr/departments` (BE module có sẵn từ C9)
2. NGƯỜI ĐỀ NGHỊ bắt user gõ tay → auto-fill `useAuth().user.fullName` display only (avatar + email)
3. TÊN HÀNG text tự do → `<ProductAutocomplete>` debounce 300ms fetch `/products?search=&limit=10`
4. Bonus: auto-fill Chi nhánh từ `currentBranchId` với badge "(auto)"

---

### W-B — `bacbd8a` — 03 PO bulk send + side panel + workflow approve TP/KTT/GĐ (P0.6)

**File** (6):
- `apps/api/src/database/migrations/0303_purchase_orders_approve_workflow.sql` (created)
- `apps/api/src/database/migrations/0303_purchase_orders_approve_workflow_down.sql` (created)
- `apps/api/src/database/schema/stock-advanced.ts` (modified, +10 cột)
- `apps/api/src/modules/purchase-orders/purchase-orders.service.ts` (modified, +4 method)
- `apps/api/src/modules/purchase-orders/purchase-orders.controller.ts` (modified, +4 endpoint)
- `apps/web/src/app/(dashboard)/admin/purchasing/purchase-orders/[id]/page.tsx` (modified, workflow timeline + role-gated buttons)

**Migration 0303** thêm 10 cột vào `purchase_orders`:
- `approval_level` enum
- `approved_by_tp/ktt/gd` UUID FK users
- `approved_at_tp/ktt/gd` timestamp
- `rejected_by` UUID, `rejected_at` timestamp, `rejected_reason` text

**Endpoint mới**:
- `POST /purchase-orders/:id/approve-tp` (validate amount ≤5tr + role check)
- `POST /purchase-orders/:id/approve-ktt` (validate 5-20tr)
- `POST /purchase-orders/:id/approve-gd` (validate >20tr)
- `POST /purchase-orders/:id/reject` (reason min 5 ký tự)

**FE detail PO**:
- Xoá `window.alert()` → `showAlert()` toast (tuân rule no_native_confirm)
- Role gating: button KHÔNG hiện nếu user thiếu role (không chỉ disable)
- 3 GlassConfirmDialog riêng TP/KTT/GĐ
- Reject modal custom với textarea + inline validation

---

### W-C — `c92efb6` — 04 Tạo PR Step 3 file attachment + Step 4 preview

**File** (2):
- `apps/web/src/app/(dashboard)/admin/purchasing/purchase-requests/new/page.tsx` (modified, Step 3+4)
- `apps/web/src/app/(dashboard)/admin/purchasing/purchase-orders/page.tsx` (fix DatePickerSingle import bug pre-existing)

**Step 3 File attachment**:
- Drag-drop + `<input type="file" multiple>` ẩn + useRef
- Validate MIME whitelist (PDF/XLSX/JPG/PNG/WebP/CSV) + 5MB limit + MAX 10 files
- File list với icon theo ext, error message inline

**Step 3 Approval chain**:
- `APPROVAL_PERSONS` dropdown người cụ thể TP/KTT/GĐ (hardcode TẠM, note defer wire `GET /users?role=`)
- `approverPerson` state, gửi `approverPersonId` + `approvalLevel` trong body

**Step 4 Preview**:
- Table items đầy đủ với `<tfoot>` tổng VAT 8%
- Files hợp lệ preview chip

---

### W-D — `11731bc` — 05+07 GRN 3-way match + bulk + **P0.2 Inventory update event** (longest 5h)

**File** (6):
- `apps/api/src/modules/goods-receipts/goods-receipts.service.ts` (modified, inject EventEmitter2 + emit event)
- `apps/api/src/modules/goods-receipts/goods-receipts.module.ts` (modified, add EventEmitterModule)
- `apps/api/src/modules/inventory/grn-inbound.handler.ts` (created, @OnEvent handler)
- `apps/api/src/modules/inventory/inventory.module.ts` (modified, register handler)
- `apps/web/src/app/(dashboard)/admin/purchasing/goods-receipts/page.tsx` (modified, bulk + filter)
- `apps/web/src/app/(dashboard)/admin/purchasing/goods-receipts/[id]/page.tsx` (modified, 3-way + QC modal)

**P0.2 BE fix** (TODO Phase 3 line 254 cũ):
- Service emit `purchasing.grn.quality_check_passed` khi QC passed
- Payload: `{ tenantId, grId, branchId, warehouseId, items[]{productId, quantityReceived} }`
- Handler upsert `inventory_stock` ON CONFLICT (branchId, productId) cộng qty
- Insert `inventory_transactions` type='import', referenceType='goods_receipt', referenceId=grId

**FE list GRN**:
- Filter chip HĐĐT đã nhận (all/true/false)
- Warehouse dropdown wire `GET /warehouses?branchId=`
- DatePickerSingle x2 từ/đến (KHÔNG `<input type="date">`)
- Bulk action toolbar 6 nút (Approve/Reject/Cancel/Print/Export/Email) + GlassConfirmDialog
- Row badge `⚠ LỆCH` khi `hasVariance === true`

**FE detail GRN**:
- Section 3-way match collapsible: PO / GRN / Invoice với row amber (qty lệch >0.001) + red (price lệch >1%)
- QC modal 4 slider (1-5) + auto-suggest + ĐẠT/KHÔNG ĐẠT toggle + textarea

---

### W-E — `d6e5e7b` — 06 DS PR 3 modal + urgency chip + **P0.3 Convert FE wire**

**File** (4):
- `apps/web/src/app/(dashboard)/admin/purchasing/purchase-requests/page.tsx` (3 modal + urgency chip + sort)
- `apps/web/src/app/(dashboard)/admin/purchasing/purchase-requests/[id]/page.tsx` (Convert PR→PO button)
- `apps/web/src/app/(dashboard)/admin/purchasing/rfqs/[id]/page.tsx` (Convert RFQ→PO button)
- `apps/web/src/app/(dashboard)/admin/purchasing/purchase-orders/[id]/page.tsx` (Convert PO→GRN button)

**3 modal hành động trong DS PR**:
- Modal Duyệt (note tuỳ chọn)
- Modal Từ chối (reason bắt buộc, inline validation)
- Modal Trả lại (PATCH status='draft' workaround vì endpoint `return-to-author` chưa xác nhận BE)

**P0.3 Convert button wire** — 3 endpoint BE đã LIVE từ Phase 3A:
- PR detail status='approved' → button "→ Tạo PO" → POST `/purchase-requests/:id/convert-to-po` → redirect
- RFQ detail status='awarded' + chưa có PO → button → POST `/rfqs/:id/convert-to-po` → redirect
- PO detail status='ordered'|'partial' → button "→ Tạo GRN" → POST `/goods-receipts/from-po` → redirect

---

### W-F — `3368160` — 08 NCC import Excel + compliance tab + nhóm hàng + 3 tab detail

**File** (3):
- `apps/web/src/app/(dashboard)/admin/purchasing/suppliers/page.tsx` (modified)
- `apps/web/src/app/(dashboard)/admin/purchasing/suppliers/[id]/page.tsx` (modified)
- `apps/api/src/modules/suppliers/suppliers.controller.ts` (modified, +1 endpoint)

**List page**:
- Tab "Compliance" với sub-filter dropdown (GPKD đủ/thiếu, MST đủ/thiếu, HSSE đủ/thiếu)
- Filter "Nhóm hàng" dropdown wire `GET /supplier-groups`
- Button "📥 Import Excel" — modal 3 bước drag-drop → preview 5 dòng → confirm → summary `{inserted, skipped, errors}`
- Button "📤 Export Excel" via `XLSX.writeFile`

**Detail page** (3 tab lazy load):
- Tab "Thông tin" — section Hồ sơ pháp lý (3 badge GPKD/MST/HSSE + form upload)
- Tab "Lịch sử PO" — wire `GET /purchase-orders?supplier_id=:id&limit=10`
- Tab "Đánh giá" — wire `GET /supplier-ratings?supplier_id=:id` (5-star visual + quý breakdown)

**Endpoint mới**:
- `POST /suppliers/:id/upload-cert` — multipart 10MB validate MIME, lưu disk `/opt/pos-system/uploads/supplier_cert/:id/`

---

### W-G — `ea1c7dd` (pos-system) + `402ab32` (main repo) — RFQ fix BE + AUDIT 4 vi phạm UX

**File** (3):
- `apps/api/src/modules/rfqs/dto/rfq.dto.ts` (modified, thêm `QuoteLinePriceDto` + field `linePrices`)
- `apps/api/src/modules/rfqs/rfqs.service.ts` (modified, upsert + transform Record + adapt convertToPo)
- `orchestrator-ceo/ceos/c17-procurement/AUDIT-C17-FULL-RA-LAI-TUNG-NUT-WAVE-3-SPRINT-2-20260524.md` (created)

**P0.5 ROOT CAUSE 3 lỗi BE** (KHÔNG phải FE confirmDelete như em đoán trong PROPOSE):
1. `UpdateQuoteDto` thiếu `linePrices` field → class-validator strip payload
2. `updateQuote()` service KHÔNG có logic upsert `rfq_quote_line_prices`
3. `findOne()` trả array `{quoteId, rfqItemId, unitPrice}[]` nhưng FE expect Record keyed by rfqItemId

**Fix**:
- DTO thêm `QuoteLinePriceDto` class + `linePrices?: QuoteLinePriceDto[]`
- Service `updateQuote()` UPSERT với `onConflictDoUpdate`, tự tính totalAmount, auto set status='quoted' + RFQ status='receiving'
- `findOne()` transform array → Record
- `convertToPo()` adapt lookup dùng Record

**AUDIT 4 vi phạm UX** kết quả (sau lọc 8 false positive):

| Loại | Số vi phạm | Priority Wave 3.3 |
|---|---|---|
| Hardcode array (APPROVAL_STEPS x2 + APPROVAL_THRESHOLDS) | 3 | P1 |
| Input text tự do master data (NCC field PR new) | 1 | **P0 (SupplierAutocomplete)** |
| Field user-related KHÔNG auto-fill (QC inspectorName) | 2 | P1 |
| Field branch-related KHÔNG auto-fill | 0 | ✅ PASS (PurchasingBranchProvider OK) |

---

## 🚀 Sẵn sàng Opus DEPLOY Wave 2.16.2

### 1. Apply migration prod (BẮT BUỘC trước deploy code)

```sql
-- File: apps/api/src/database/migrations/0303_purchase_orders_approve_workflow.sql
-- 10 cột mới trên purchase_orders
```

Verify sau apply:
```sql
SELECT column_name FROM information_schema.columns
WHERE table_name = 'purchase_orders'
AND column_name LIKE 'approv%' OR column_name LIKE 'reject%';
-- Expected: 10 rows
```

### 2. Deploy code (HEAD `11731bc` branch `n8n/005-wecha-pos-zalo-keypos`)

7 commit Wave 3.2 + commit doc audit `402ab32` main repo.

### 3. Smoke test sau deploy

- 13 trang Mua hàng FE → 200
- 14 endpoint Mua hàng BE → 401 (gồm 5 endpoint mới)
- Test browser flow Convert PR→PO + RFQ→PO + PO→GRN
- Test workflow approve PO TP/KTT/GĐ
- Test QC pass → verify inventory_stock cộng + inventory_transactions có row
- Test wizard PR new → dropdown phòng ban load DB + autocomplete SP

---

## 📋 Defer Wave 3.3 (em sẽ viết PROPOSE-GAP sau khi Wave 2.16.2 LIVE)

**P0 phát hiện trong Wave 3.2:**
- W-H.1 SupplierAutocomplete component cho NCC field PR new (audit UX flagged)
- BE endpoint `POST /purchase-requests/:id/attachments` upload thật

**P1:**
- QC inspectorName auto-fill `useAuth().user.fullName` (W-G AUDIT)
- Wire `GET /users?role=tp|ktt|gd` thay APPROVAL_PERSONS hardcode (W-C)
- Wire approval config dynamic từ BE thay APPROVAL_STEPS hardcode (W-G AUDIT)
- Wave 3.3 Invoice line items 3-way match (cần endpoint `GET /invoices?grId=`) (W-D)
- Bảng `supplier_certs` DB + HSSE compliance real status (W-F)
- Migration column `has_variance` vào `goods_receipts` (W-D, BE calculate)
- Idempotency bulk action endpoint (W-D)

**Đã defer cũ (PROPOSE-GAP-WAVE-3.2 P1):**
- Invoices module (3-way match PO ↔ GRN ↔ Invoice)
- Lead time TB compute
- Activity feed module
- Audit log purchasing
- Email/Zalo gửi PO NCC

---

## 🔗 File cross-ref

- BRIEF Sprint 2 cũ: `BRIEF-OPUS-C17-PHASE-3-SPRINT-2-BO-SUNG-GAP-6-TRANG-PARTIAL-20260524.md`
- ESCALATION 3 BUG: `ESCALATION-C17-CRITICAL-3-BUG-WIZARD-PR-LETRI-CHUI-LAN-2-20260524.md`
- PROPOSE Wave 3.2: `PROPOSE-GAP-WAVE-3.2-20260524.md`
- DUYET Wave 3.2: `DUYET-C17-WAVE-3-2-GOP-SPRINT-2-ESCALATION-3-BUG-WIZARD-20260524.md`
- AUDIT 4 vi phạm UX: `AUDIT-C17-FULL-RA-LAI-TUNG-NUT-WAVE-3-SPRINT-2-20260524.md`
- TASK-LOG: `TASK-LOG-20260524.md` (entries [001]-[020])
- RETROSPECTIVE Wave 3.1: `RETROSPECTIVE-C17-24-05.md`

---

— **C17 Procurement**, 24/5/2026 ~13:25. Wave 3.2 DONE. Em STAND-BY chờ Opus apply migration + deploy Wave 2.16.2.
