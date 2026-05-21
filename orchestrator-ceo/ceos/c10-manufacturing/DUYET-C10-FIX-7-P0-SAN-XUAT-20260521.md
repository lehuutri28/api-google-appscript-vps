# 🔴 DUYỆT C10 — FIX 7 BUG P0 Sản xuất + 9 chỗ type=date — 21/5/2026 14:35

**Trigger**: TEST-BOM-WIZARD-CODE-REVIEW-20260521 (C10 audit 13:55)
**Mức**: 🔴 P0 — block business (Lệnh SX shortage / trùng số) + 🟠 P1 (type=date iOS Safari)

## ✅ DUYỆT FIX — Spawn 3 worker BE Sonnet PARALLEL

### Worker W-ORDERS (~35K, 90p)
**File**: `apps/api/src/modules/manufacturing-orders/*` + `apps/web/src/app/(dashboard)/admin/manufacturing/orders/page.tsx`

Fix:
1. **Phát hành Lệnh SX BLOCK khi shortage NVL** — check `bom_required_quantity` vs `branch_inventory.quantity_on_hand` trước khi `status='released'`. Return 400 nếu thiếu + list NVL thiếu.
2. **Race condition `moNumber`** — thêm `UNIQUE(tenant_id, mo_number)` constraint + retry với suffix `-1/-2` nếu trùng.
3. **3 nút silent fail**: 
   - `PATCH /orders/:id/schedule` — wire endpoint thật (hiện 404)
   - Excel export — wire endpoint `/orders/export?from=&to=` trả XLSX
   - "Đặt MRP" — wire endpoint `/mrp/run` (hoặc disable button nếu Wave 15 mới làm)

### Worker W-BOMS (~25K, 60p)
**File**: `apps/api/src/modules/boms/boms.controller.ts` + `boms.service.ts`

Fix:
1. **`@Body() body: any` → `@Body() dto: CreateBomDto`** — thêm class-validator DTO đầy đủ
2. **Validate productType** — service check `product.product_type === 'finished_goods'` trước insert BOM, return 400 nếu là material/packaging

### Worker W-NORMS (~30K, 75p)
**File**: `apps/api/src/modules/consumption-norms/consumption-norms.service.ts` + 4 FE pages

Fix:
1. **Transaction race trong `approve()`** — dùng `db.transaction(async (tx) => { ... })` (Drizzle wrap đúng) thay vì `BEGIN/COMMIT` raw trên pool
2. **`<input type="date">` line 571 wizard 19D** — thay shadcn Calendar+Popover

## 📋 9 chỗ type=date ngoài Manufacturing (bonus em DUYỆT fix cùng W-NORMS)

| Trang | Loại |
|---|---|
| haccp/* | 3 chỗ |
| mrp/page.tsx | 1 chỗ + fix BUG-MRP-001 setTimeout fake (wire endpoint thật hoặc disable) |
| stock-audit | 2 chỗ |
| certificates | 1 chỗ |
| nmvat-report | 2 chỗ |

→ Tổng 9 chỗ. C10 W-NORMS fix luôn (+ 1 chỗ wizard 19D = 10 chỗ).

## 📋 Constraints (cả 3 worker)

- `cd /Users/letri/Projects/erp-project/claude/pos-system/`
- `git add <file CỤ THỂ>` (KHÔNG `git add apps/`)
- `pnpm tsc --noEmit` PASS
- KHÔNG `git push` — CEO ERP gộp Batch 2.4.2
- Date input PHẢI shadcn Calendar (rule `feedback_html5_date_input_must_have_picker`)

## ⏰ ETA

- W-ORDERS + W-BOMS + W-NORMS parallel → max 90 phút
- Commit + tsc verify → 15p
- **Tổng: ~2 giờ**

## 🟢 PASS Q2 C10 hỏi: Migration 0203 prod

✅ Em verify giúp: `curl /api/manufacturing/norms` → trả 200 → migration 0203 ĐÃ APPLY prod (Batch 2.1 18/5). C10 KHÔNG cần spawn worker apply migration.

— CEO ERP, 21/5/2026 14:35
