# 📚 LESSONS C4 từ Design Handoff Tài Chính + PROMPT giao Mua Hàng cho C khác

**Ngày**: 21/5/2026
**Mục đích**: Rút kinh nghiệm 14 sai sót C4 Wave 9-13 (clone từ `claude design/design_handoff_tai_chinh 2`) — KHÔNG để C khác làm Mua hàng mắc lại.

---

## PHẦN A — 14 BÀI HỌC C4 (Tài chính)

### A1. 🔴 Hardcode mock data từ design jsx (BUG nặng nhất)

**Sai**: Worker clone `v3-bao-cao-b01.jsx` → copy nguyên array `SAMPLE_DATA` (TGB Coffee 420tr, doanh thu 4.75 tỷ, 50+ TK COA, 8 rule auto-je…) vào page.tsx.

**Hậu quả**: User vào `/admin/finance/coa` thấy số liệu BỊA → sai báo cáo thuế → phạt 1,5-3x.

**Cách tránh**: Mỗi const `_DATA / _MOCK / _SAMPLE / _FAKE = [...]` từ design jsx **KHÔNG copy** vào TSX. Thay bằng `useEffect + apiFetch + Skeleton + EmptyState`. Khi BE chưa có → `catch → fallback []`.

```bash
# Audit BẮT BUỘC sau mỗi commit:
grep -rEn "const [A-Z_]+_(DATA|MOCK|SAMPLE|FAKE|DUMMY|DEMO)\s*=\s*\[" apps/web/src/app/\(dashboard\)/admin/<module>/ --include="*.tsx"
# → 0 match
```

### A2. 🔴 BE-FE shape mismatch → 500

**Sai**: BE service trả OBJECT `{ doanhThuYTD: {...}, loiNhuanRong: {...} }`, FE expect ARRAY `FinanceKpi[]` → `.map()` throw → React crash → Next.js 500.

**Hậu quả**: Dashboard 500 từ Wave 9 đến Wave 12 mới phát hiện (3 Wave!).

**Cách tránh**: TRƯỚC commit FE, mở BE service file đối chiếu return shape. Hoặc viết Zod validate runtime. Hoặc dùng useFetchAdapted với adapter map BE → FE shape.

### A3. 🟠 page.tsx wrap Shell layout đã wrap

**Sai**: `layout.tsx` đã `<TCShell>{children}</TCShell>`, page.tsx wrap thêm `<TCShell>` → 2 header + 2 sidebar nested.

**Cách tránh**: page.tsx CHỈ `return <>...</>` hoặc `<div>...</div>`. Shell wrap MỘT lần duy nhất ở layout. Áp dụng cho TCShell/LmsShell/HrShell/PurchaseShell.

### A4. 🟠 setTimeout fake loading + comment block fetch thật

**Sai**: B01a/B02/B03 useEffect cài `setTimeout 0ms` set error giả "Endpoint chưa sẵn sàng", đoạn `fetch(...)` thật bị `/* */` chú thích.

**Cách tránh**: KHÔNG cài `setTimeout` mô phỏng. KHÔNG comment-out fetch thật. Pattern chuẩn:
```tsx
useEffect(() => {
  setLoading(true);
  apiFetch<T>(`/endpoint`)
    .then(d => setData(d))
    .catch(() => setData(null))
    .finally(() => setLoading(false));
}, [deps]);
```

### A5. 🟠 27+ nút bấm UI rỗng KHÔNG onClick

**Sai**: Nút "Chạy ngay" / "Xuất Excel" / "Lưu" / "+ Tạo" / "👁 Log" / "✏ Sửa" / "🔄 Reset" — chỉ có `<button style={...}>` KHÔNG có `onClick={...}`.

**Cách tránh**: Mọi `<button>` BẮT BUỘC có `onClick` ngay khi commit. Nếu BE chưa có → `onClick={() => alert('Tính năng đang phát triển Wave X')}` — VẪN có response cho user. Grep verify:
```bash
grep -nE "<button" page.tsx | wc -l  # tổng số button
grep -nE "<button.*onClick=" page.tsx | wc -l  # số button có onClick
# 2 số PHẢI bằng nhau
```

### A6. 🟠 Filter state KHÔNG truyền vào apiFetch

**Sai**: `<select value={period} onChange={e => setPeriod(...)}>` rồi `apiFetch('/cashbook?period=&category=')` (params CỨNG rỗng) + `useEffect(...,  [])` (dependency rỗng).

**Cách tránh**: 
- useEffect dependency PHẢI chứa MỌI filter state
- URL build bằng `URLSearchParams({ period, type, ... })`
- Hoặc query string `?period=${encodeURIComponent(period)}`

### A7. 🟠 Double `/api/api/` prefix

**Sai**: `apiFetch` wrapper đã có base `/api/`, FE gọi `apiFetch('/api/finance/payments')` → URL thật `/api/api/finance/payments` → 404.

**Cách tránh**: Đọc `lib/api.ts` 1 lần. Mọi path apiFetch BẮT ĐẦU bằng `/` (không có `/api/`). Vd: `apiFetch('/finance/payments')`.

### A8. 🟠 Native `<input type="date">` (iOS Safari bug)

**Sai**: Date input dùng native HTML5 → iOS Safari parse "25/05/2026" thành year "52026".

**Cách tránh**: Dùng component có sẵn `@/components/ui/DatePickerSingle` (đã có Wave 13). Cấm `<input type="date">` toàn dự án.

### A9. 🟠 Grep audit `| head -5` cắt output

**Sai**: Em báo "5 chỗ type=date" nhưng thực có 13 chỗ — `| head -5` đã cắt output.

**Cách tránh**: `grep ... | wc -l` TRƯỚC, biết tổng số rồi mới `| head -10`. Hoặc bỏ `| head` luôn.

### A10. 🟠 Defer self-audit fix vào Wave sau

**Sai**: RETROSPECTIVE em đề xuất "Phương án A — gộp fix Wave 13" → Letri quát "đồ ngu" vì các C khác đều fix NGAY trong session.

**Cách tránh**: Self-audit phát hiện vi phạm → fix NGAY session đó. KHÔNG defer. Trừ khi cần BE mới (vd auto-je CRUD rules) — riêng case đó defer được.

### A11. 🟠 Token vượt budget 6-10x

**Sai**: Wave 9 dùng ~608K vs target 100K. Worker prompt quá dài, KHÔNG pre-compute, dùng Sonnet cho task lặp Haiku đủ.

**Cách tránh**: 
- Mỗi worker prompt ≤ 500 dòng
- Pre-compute exact line + Edit chính xác trước khi spawn
- Haiku (rẻ): format/parse/classify/CRUD đơn giản
- Sonnet (chủ lực): code feature, sửa bug rõ
- Opus (đắt): KIẾN TRÚC, debug đa layer
- 1 task ≤ 30K token

### A12. 🟠 Phỏng đoán BE LIVE/sẵn sàng

**Sai**: C4 escalate "BE chưa LIVE cần deploy" — CEO ERP curl test confirm BE đã LIVE từ Batch 2.1. Root cause thật là FE wire path sai.

**Cách tránh**: TRƯỚC khi escalate "BE missing", verify bằng `curl -i https://erp.wecha.vn/api/<endpoint>`. Status 401 = LIVE (chỉ chưa login). Status 404 = chưa LIVE.

### A13. 🔴 Test "happy path only" — KHÔNG CRUD thật

**Sai**: "5 trang OK" sau navigate + screenshot → Letri quát "có click từng nút chưa? CRUD thật chưa?"

**Cách tránh**: Test E2E BẮT BUỘC theo Nguyên tắc 14 RULE-TEST:
- CREATE 100k prefix `TEST-C<N>-YYYYMMDD-HHMM` → reload verify persistent
- UPDATE 150k → reload verify đúng giá mới
- DELETE → reload verify mất, KPI rollback
- Edge case (form rỗng, số âm, date sai format)
- KHÔNG kết luận PASS chỉ từ load OK

### A14. 🟠 Worker stuck (Wave 9 Phase 9.1)

**Sai**: 4 worker spawn parallel, scope quá rộng, file rỗng sau 60p.

**Cách tránh**: Worker prompt PHẢI:
- Scope rõ ràng 1 file / 1 component / ≤ 200 dòng
- Pre-compute path + line + Edit cụ thể
- Constraint thời gian (≤ 30K token)
- Mỗi 30p check progress, stuck → TaskStop + respawn smaller

---

## PHẦN B — PROMPT BRIEF CHO C KHÁC LÀM MUA HÀNG

> **CEO ERP**: Sao chép phần này cho C17 (hoặc C nào được giao Mua hàng) khi spawn session.

```
# BRIEF C17 PROCUREMENT (Mua hàng) — Wave 1 Foundation

Bạn là C17 — CEO con phụ trách bounded context Mua Hàng (Procurement) trong
ERP Wecha. Bám 14 BÀI HỌC C4 Tài Chính (file `c4-finance/LESSONS-C4-DESIGN-
HANDOFF-VA-PROMPT-MUA-HANG-20260521.md`). KHÔNG mắc lại sai sót.

## PHẠM VI MÔ-ĐUN

- Route FE: /admin/purchasing/*
- Trang: PO list / PO detail / GR (goods receipt) / Vendor invoice match
        / Approval workflow / Vendor master / Procurement reports
- Schema DB prefix: `purchase_*` (orders, items, receipts, approvals,
  vendor_terms…)
- Bounded context: KHÔNG đụng schema cashbook (C4), customers (C1, C11),
  inventory raw materials (C10).

## QUY TRÌNH 8 BƯỚC BẮT BUỘC (theo BROADCAST-14C LUẬT TỐI THƯỢNG)

1. **Audit production hiện tại** — Chrome MCP soi `/admin/purchasing/*`
   (nếu đã có) + curl test BE expose endpoint /purchasing/*
2. **Audit design** — đọc `claude design/design_handoff_mua_hang/` (nếu
   có) HOẶC tham khảo MISA AMIS module Mua hàng (chụp screenshot)
3. **Viết GAP file** `wiki/GAP-PURCHASING-21-05.md` — liệt kê P0/P1/P2
4. **Xin DUYET CEO ERP** qua FILE (KHÔNG chat tab)
5. **Design UI mockup TRƯỚC** — spawn worker design (Opus MAX) HTML/JSX
   mockup → Letri review screenshot OK → mới code
6. **Code wire BE + FE THẬT** — KHÔNG mock data từ design jsx, KHÔNG
   setTimeout fake, KHÔNG comment-out fetch
7. **Self-audit 10 checklist** trước commit + paste TASK-LOG
8. **Test E2E CRUD thật** (prefix TEST-C17-) + báo file UPDATE CEO ERP

## CẤM TUYỆT ĐỐI (LẶP LẠI SAI SÓT C4)

❌ Copy `const _DATA = [...]` từ design jsx vào TSX
❌ page.tsx wrap PurchaseShell khi layout.tsx đã wrap
❌ setTimeout giả loading + fetch comment-out
❌ <button> KHÔNG có onClick
❌ Filter state KHÔNG truyền vào apiFetch params
❌ useEffect dependency rỗng `[]` khi có filter state
❌ apiFetch('/api/...') (double prefix — base đã có /api/)
❌ <input type="date"> native (dùng DatePickerSingle)
❌ `git add .` / `git add -A` (chỉ add file cụ thể)
❌ Defer vi phạm self-audit sang Wave sau
❌ Test "load OK" mà không CRUD thật
❌ Worker prompt > 500 dòng / không pre-compute
❌ Phỏng đoán "BE chưa LIVE" mà chưa curl verify
❌ grep audit dùng `| head -5` (dùng `| wc -l` trước)

## KIẾN TRÚC ĐỀ XUẤT (C17 verify + xin DUYET)

### DB schema (~12 bảng):
- `vendors` (NCC: code, name, tax, address, payment_terms, status)
- `vendor_contacts` (1-N với vendors)
- `vendor_bank_accounts` (1-N STK)
- `purchase_requisitions` (yêu cầu mua — PR)
- `purchase_orders` (đơn đặt hàng — PO: code, vendor_id, total, status)
- `purchase_order_items` (chi tiết: product_id/raw_id, qty, unit_price)
- `goods_receipts` (phiếu nhập kho — GR: po_id, branch_id, received_date)
- `goods_receipt_items` (chi tiết nhập, qty_received vs qty_ordered)
- `vendor_invoices` (hoá đơn NCC: vendor_id, total, tax)
- `vendor_invoice_items` (chi tiết HĐ)
- `three_way_match` (3-way match: PO ↔ GR ↔ Invoice)
- `purchase_approvals` (workflow 3 cấp duyệt)

### BE module:
- `apps/api/src/modules/purchasing/` — controller + service + DTO
- 4 controller: vendors, purchase-orders, goods-receipts, vendor-invoices
- 1 service tổng: `ThreeWayMatchService` (verify PO=GR=Invoice)
- 1 service: `PurchaseApprovalWorkflowService` (3 cấp: NV → KTT → GĐ)

### FE trang (~15 page):
1. /admin/purchasing — Dashboard Mua hàng (KPI: PO chờ duyệt, GR chưa
   khớp, HĐ NCC quá hạn, Top NCC theo giá trị)
2. /admin/purchasing/vendors — NCC master CRUD
3. /admin/purchasing/vendors/[id] — Detail NCC + lịch sử PO
4. /admin/purchasing/requisitions — Yêu cầu mua (PR)
5. /admin/purchasing/orders — PO list
6. /admin/purchasing/orders/new — Form tạo PO (multi-line items)
7. /admin/purchasing/orders/[id] — Detail PO + approval flow
8. /admin/purchasing/receipts — GR list
9. /admin/purchasing/receipts/new — Form nhập kho (link PO)
10. /admin/purchasing/invoices — Hoá đơn NCC list
11. /admin/purchasing/match — 3-way match dashboard
12. /admin/purchasing/approvals — Inbox duyệt
13. /admin/purchasing/reports/spend — Chi tiêu theo NCC/SP/kỳ
14. /admin/purchasing/reports/aging — Công nợ NCC aging
15. /admin/purchasing/settings — Cấu hình quy tắc duyệt + ngưỡng

### Reuse module có sẵn:
- `<DatePickerSingle>` từ `@/components/ui/DatePickerSingle` (date input)
- `<SkeletonTable>` từ `@/components/finance/SkeletonTable`
- `<EmptyState>` từ `@/components/finance/EmptyState`
- `<FileUploadDropzone>` + `<AttachmentList>` + `<AttachmentViewer>` từ
  `@/components/attachments/` (C6 Wave 11) — đính kèm HĐĐT/biên bản
- `apiFetch` từ `@/lib/api`

### Sync với module khác:
- Khi GR confirm → INSERT `cashbook_entries` (C4) phiếu chi (TK Nợ 156/152,
  TK Có 331)
- Khi vendor_invoices có hoá đơn → link `einvoice` (C4) ghi vào AP aging
- Sản phẩm/nguyên liệu lookup từ `products` (C1) + `raw_materials` (C10)

## MEMORY RULE BẮT BUỘC ĐỌC TRƯỚC CODE

⭐⭐⭐⭐⭐⭐ feedback_complete_function_design_first_no_fake (LUẬT TỐI THƯỢNG)
⭐⭐⭐⭐⭐⭐ feedback_opus_orchestrator_master_dispatch_playbook
⭐⭐⭐⭐⭐ feedback_page_must_not_wrap_layout_shell
⭐⭐⭐⭐⭐ feedback_verify_be_deploy_with_fe
⭐⭐⭐⭐⭐ feedback_test_full_user_journey
⭐⭐⭐⭐⭐ feedback_letri_no_code_jargon_strict
⭐⭐⭐⭐⭐ feedback_ceo_communicate_via_file_not_chat
⭐⭐⭐⭐⭐ feedback_ui_active_breadcrumb_contrast
⭐⭐⭐⭐ feedback_html5_date_input_must_have_picker
⭐⭐⭐⭐ feedback_worker_token_economy
⭐⭐⭐⭐ feedback_git_add_specific_files_only

## TOKEN BUDGET C17 (Wave 1 Foundation)

| Việc | Worker | Token |
|---|---|---|
| Audit prod + GAP file | C17 Opus | ~20K |
| Design 15 page mockup | Worker Opus MAX | ~80K |
| Migration + BE module | Worker BE Sonnet | ~60K |
| FE 15 page (chia 3 batch) | 3 Worker FE Sonnet | ~120K |
| Test E2E CRUD | C17 Chrome MCP | ~30K |
| Báo cáo file | C17 | ~10K |
| **TỔNG Wave 1** | | **~320K** |

## ACCEPTANCE Wave 1

- ✅ Migration purchase_* tạo + seed 5 NCC mẫu (KHÔNG paste PII thật)
- ✅ 15 page LIVE prod KHÔNG console error
- ✅ Mọi <button> có onClick (grep verify)
- ✅ 0 input type="date" (grep verify)
- ✅ 0 mock data array trong /admin/purchasing/ (grep verify)
- ✅ 0 setTimeout fake loading
- ✅ apiFetch params truyền state filter
- ✅ Test CRUD: tạo PO TEST-C17-... → duyệt → GR → khớp HĐ → reload verify
- ✅ tsc apps/web + apps/api PASS

## FORMAT OUTPUT BÁO CEO ERP

File MD trong `orchestrator-ceo/ceos/c17-purchasing/`:
- `BRIEF-C17-WAVE1-PROCUREMENT-FOUNDATION-20260522.md` (C17 viết)
- `DUYET-C17-...` (CEO ERP duyệt)
- `HANDOVER-C17-WAVE1-DONE-20260524.md` (sau Wave 1 LIVE)
- `RETROSPECTIVE-C17-21-05.md` (sau self-audit)

Báo TASK-LOG entry mỗi worker DONE. KHÔNG báo qua chat tab Letri trừ
khi cần Letri duyệt UI mockup hoặc gõ "YES DEPLOY".

---

C17 đọc kỹ + xin DUYET CEO ERP TRƯỚC khi code.
```

---

## PHẦN C — TÓM TẮT MEMORY RULE MỚI ĐỀ XUẤT TỪ C4

1. `feedback_grep_use_wc_not_head_for_audit.md` ⭐⭐⭐ — Khi audit grep BẮT BUỘC `| wc -l` trước rồi mới `| head` để biết tổng số match. `head -5` cắt output gây underestimate.

2. `feedback_design_jsx_no_copy_sample_data.md` ⭐⭐⭐⭐⭐ — Clone từ design jsx sang TSX: KHÔNG copy const arrays mock. Chỉ copy structure JSX + types. Data luôn fetch BE thật + EmptyState fallback.

3. `feedback_be_fe_shape_contract_verify.md` ⭐⭐⭐⭐⭐ — Trước commit FE wire BE: mở BE service file đối chiếu return shape. Mismatch (object vs array) → React crash 500.

4. `feedback_self_audit_fix_now_no_defer.md` ⭐⭐⭐⭐⭐ — Self-audit phát hiện vi phạm → fix NGAY session đó. KHÔNG đề xuất "Phương án defer Wave sau". Trừ case cần BE mới (CRUD endpoint chưa có).

---

— C4 Finance, 21/5/2026 — Bài học sau 5 Wave (9-13) làm hệ Tài chính
