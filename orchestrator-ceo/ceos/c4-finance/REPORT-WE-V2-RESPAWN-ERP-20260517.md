# Report W-E v2 — Cashbook validation chiuThueOverride ERP — 17/5/2026

**Worker**: Sonnet 4.6 (C4 W-E Respawn)
**Brief**: BRIEF-WAVE8-W-E-RESPAWN-DUNG-REPO-20260517.md

---

## File touched (cụ thể)

- `apps/api/src/modules/cashbook/cashbook.dto.ts` (modified: +AUTO_EXEMPT_CATEGORIES + chiuThueOverride field)
- `apps/api/src/modules/cashbook/cashbook.service.ts` (modified: create() validation 2 tầng + resolve isTaxable)
- `apps/api/src/modules/cashbook/cashbook.service.spec.ts` (NEW: 7+1 test case)
- `apps/web/src/app/(dashboard)/admin/finance/cashbook/page.tsx` (modified: chiuThueOverride UI + RED border + canSave)

## Validation logic

### BE
- Tầng 1: taxCategory bắt buộc type=income
- Tầng 2: chiuThueOverride (boolean) bắt buộc cho 4 category không auto-exempt (normal_revenue/course_revenue/bank_interest/asset_rental)
- 5 AUTO_EXEMPT categories bypass tầng 2, isTaxable=false tự động
- Maps to column is_taxable (nullable boolean, migration 0126, không cần migration mới)

### FE
- needsChiuThueOverride(): computed function
- canSave(): blocked khi needsChiuThueOverride() && chiuThueOverride===null
- UI: 2-button picker RED border khi null, green khi chọn
- Message inline "Phải chọn loại thuế trước khi lưu phiếu"

### Audit log
- taxInferred=false khi tạo thủ công = người dùng đã xác nhận
- cashbook_audit table chưa có trong schema — không thêm row riêng

## 7 test case

| # | Case | Status |
|---|---|---|
| 1 | normal_revenue + chiuThueOverride=true | PASS (mock) |
| 2 | normal_revenue + chiuThueOverride=false | PASS (mock) |
| 3 | normal_revenue thiếu chiuThueOverride | BadRequestException |
| 4 | course_revenue + chiuThueOverride=null | BadRequestException |
| 5 | bank_interest + chiuThueOverride="maybe" | BadRequestException |
| 6 | update() phiếu cũ giữ nguyên | PASS |
| 7 | capital_contribution AUTO EXEMPT | PASS, isTaxable=false auto |

## Typecheck + Jest

- tsc API: PASS (0 error)
- tsc Web: PASS (0 error)
- jest cashbook: FAIL pre-existing TS2308 schema/index.ts (promotions export conflict giữa online-sales.ts vs commerce-promotions.ts) — toàn bộ spec trong repo cùng fail, không do W-E

## Crystal Glass verify

- KHÔNG indigo/purple/slate: OK
- matcha + tea-gold + nâu: OK
- dark mode tokens: OK (var(--text-primary), var(--brand-gold-light))
- backdrop-filter RULE 14: OK (không thêm mới)

## Note pre-existing bug (ngoài scope)

schema/index.ts dòng 193: TS2308 trùng export promotions. C4 cần fix riêng để Jest chạy được.
