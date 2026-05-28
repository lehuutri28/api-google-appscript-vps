# HANDOVER C17 Procurement — Bàn giao 28/5/2026

**Từ**: C17 Procurement (session hiện tại)
**Đến**: Session sau / CEO ERP (Opus)
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (pos-system) — HEAD `26a78e7`
**Branch docs**: `feat/bank-reconciliation` (orchestrator-ceo main repo)

---

## 🔴 VIỆC ĐANG DỞ — CẦN LÀM TIẾP

### 1. Returns API error (P0 — CHƯA fix, cần SSH prod)

NHAC: `NHAC-C17-URGENT-P0-FIX-2-API-ERROR-INVOICES-RETURNS-20260527.md`

- ✅ **invoices** ĐÃ FIX (commit `26a78e7`) — root cause Case C FE bug `r.ok`/`r.json()` sai
- ❌ **returns** CHƯA fix — `returns/page.tsx` line 505 dùng ĐÚNG `apiFetch<PurchaseReturn[]>()` pattern
  → KHÔNG phải FE bug. Nghi BE:
  - **Case A**: migration `0282_purchase_returns.sql` chưa apply prod
  - **Case B**: GRANT thiếu cho user app trên bảng `purchase_returns`
  - Cần Opus/Letri SSH prod verify (em C17 KHÔNG có quyền SSH):
    ```bash
    ssh root@erp.wecha.vn 'cd /opt/pos-system/apps/api && set -a && . ./.env && set +a && psql "$DATABASE_URL" -c "SELECT to_regclass('"'"'public.purchase_returns'"'"');"'
    ```
  - Nếu `null` → `pnpm db:migrate` prod. Nếu có bảng → check GRANT + đọc pm2 log lỗi 500.

---

## ✅ COMMIT SESSION 27-28/5 (đã push origin, chờ deploy Wave 2.20)

| # | Commit | Việc |
|---|---|---|
| 1 | `73565a5` | **Reports timeout >15s fix** — Migration 0329 (6 composite index) + wire cache `purchase_report_snapshots` TTL 5 phút |
| 2 | `e9c7b42` | **NCC field cursor jump LẦN 6** — useEvent pattern (cbRef) + useMemo inputBase cho Supplier/ProductAutocomplete |
| 3 | `93382cb` | **Auto-compress ảnh >5MB** wizard PR — util image-compress.ts + wire addFiles |
| 4 | `f5f3416` | **Phạm vi không reload LẦN 2** — key remount `<main key={branchId-dbYear}>` nuclear |
| 5 | `26a78e7` | **invoices API error P0** — fix 10 chỗ r.ok/r.json sai apiFetch |

Commit docs main repo: TASK-LOG-20260527.md + TASK-LOG-20260528.md + các HANDOVER.

---

## 🚀 MIGRATION CẦN APPLY PROD (Opus deploy Wave 2.20)

| Migration | Nội dung | Breaking? |
|---|---|---|
| 0329 | 6 composite index reports (purchase_orders/items/gr/invoices/qc/snapshots) | KHÔNG (chỉ CREATE INDEX) |
| (cũ) 0282 | purchase_returns — **verify đã apply prod chưa** (returns API error) | — |
| (cũ) 0310-0319 | Wave 3.3-3.5 (payment_terms/invoices/approval_config...) | verify apply đủ |

---

## 📊 TỔNG QUAN C17 — 29 trang FE + ~110 endpoint BE

### Trang LIVE prod (curl 200 verify 27/5):
18 trang: Dashboard + Tổng quan P2P + p2p-flow + PR(list/new/[id]) + RFQ(list/[id]) + PO(list/[id]) + GRN(list/[id]) + invoices(list/[id]) + payments(list/[id]) + qc-inspections + returns + suppliers(list/[id]) + supplier-policies + supplier-ratings + settings + payment-terms + reports(hub + 5 con)

### Filter 3 chiều (Phạm vi + Tháng + CSDL) — Wave 3.6:
- Phạm vi (chi nhánh): 18/18 trang + permission lock theo user.roles[].branchId
- Tháng/Date range: Dashboard (17 option) + 5 báo cáo + 5 list
- CSDL năm: Dashboard + 5 báo cáo + 8 list
- **Reload cơ chế**: setBranch() → router.refresh() + `<main key>` remount (double-safety)

---

## ⭐ 9 SAI SÓT ĐÃ MẮC (đọc TRƯỚC khi code — tránh lặp)

| # | Sai | Lesson |
|---|---|---|
| 1 | apiFetch dùng `r.ok`/`r.json()` như Response (invoices bug) | apiFetch trả JSON đã parse + tự throw. Dùng `const data = await apiFetch<T>(...)` |
| 2 | Cursor jump LẦN 6 (NCC field) — callback recreate mỗi render | useEvent pattern: cbRef.current + useCallback EMPTY deps |
| 3 | Phạm vi không reload — router.refresh() KHÔNG reset client state | Thêm `key` prop force remount |
| 4 | Commit chứa file C khác (3 lần) | git add file CỤ THỂ + reset --mixed nếu lỡ |
| 5 | Reports timeout — thiếu index + KHÔNG dùng cache có sẵn | Verify EXPLAIN + wire cache snapshot |
| 6 | Worker Haiku BLOCKED không hiểu workspace | Pre-compute path tuyệt đối + dùng Sonnet cho task cần grep |
| 7 | Linter inject GlassDialog sai vị trí (JSX root / object literal) | Wrap fragment `<>...</>` đúng + verify balance div |
| 8 | Hardcode DEPARTMENTS/APPROVAL_STEPS → wire BE | 4 vi phạm UX audit |
| 9 | Worker miss type=date / native confirm rule | Grep verify trước commit |

---

## 📋 GAP DEFER (Wave 3.7+)

1. **Returns API error** (P0 — đang dở, cần SSH prod verify migration 0282)
2. C4 Finance subscribe `purchase.payment.completed` → cashbook_entries Nợ 331/Có 1121
3. UI timeline `purchasing_audit_log` trong PR/PO/GRN detail
4. Alert hết hạn `supplier_compliance_certs`
5. Pagination cursor-based 3 service (payment-requests/invoices/purchase-orders)
6. React.memo wrap Autocomplete nếu cursor jump LẦN 7
7. 4 file C khác block FE build (saas/customers, saas/dashboard, glass-dialog:102, MediaUploadDropzone) — C5/C6/C12/C16 fix

---

## 📁 FILE ĐỌC TRƯỚC TIÊN (session sau)

1. **HANDOVER này** (việc dở + commit + lesson)
2. `TASK-LOG-20260528.md` + `TASK-LOG-20260527.md` (chi tiết fix gần nhất)
3. `HANDOVER-C17-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md` (bounded context đầy đủ)
4. `NHAC-C17-URGENT-P0-FIX-2-API-ERROR-INVOICES-RETURNS-20260527.md` (returns chưa fix)

---

## 🔧 PATTERN QUAN TRỌNG

**apiFetch** (`apps/web/src/lib/api.ts`):
```typescript
// ĐÚNG:
const data = await apiFetch<T[]>(`/endpoint?${params}`);  // trả data, tự throw lỗi
// SAI:
const r = await apiFetch(...); if (!r.ok) ...  // r KHÔNG có .ok
```

**Branch reload** (purchasing-branch-context + layout):
- setBranch() → setCurrentBranchIdState + router.refresh()
- layout `<main key={branchId-dbYear}>` → remount khi đổi

**Cursor jump fix** (Autocomplete):
- cbRef pattern + useMemo inputBase + useCallback EMPTY deps

---

— **C17 Procurement**, 28/5/2026. Bàn giao. Việc dở: **returns API error (cần SSH prod verify migration 0282)**. invoices ĐÃ fix `26a78e7`.
