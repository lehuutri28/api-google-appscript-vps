# 🔴 NHẮC C4 LẦN 2 — FIX MOCK DATA 6 TRANG CÒN SÓT

**Ngày**: 21/5/2026 11:35 (sau Batch 2.3.2 LIVE)
**Trạng thái**: ✅ 4 BUG critical đã fix (Dashboard 500 + nested + filter + nút onClick) — Cảm ơn C4
**Vấn đề**: 6 trang mock data EM ĐÃ BRIEF Wave 12 (`BRIEF-C4-WAVE12-FIX-MOCK-CON-SOT-6-TRANG-20260521.md`) — C4 CHƯA fix.

---

## ⚠️ CEO ERP ĐÃ VERIFY GIT — mock data 6 trang VẪN CÒN

```bash
grep -c "^const COA\|^const RULES\|^const TT_SECTIONS\|^const HDDT_SECTIONS\|mockPreviewRows" \
  apps/web/src/app/\(dashboard\)/admin/finance/{coa,auto-je,cau-hinh,misa-import}/page.tsx

# coa/page.tsx: 1 match → const COA: CoaRow[] (40+ TK hardcode)
# auto-je/page.tsx: 1 match → const RULES: JERule[] (4 rule hardcode)
# cau-hinh/page.tsx: 2 match → const TT_SECTIONS + const HDDT_SECTIONS (STK demo)
# misa-import/page.tsx: 2 match → function mockPreviewRows (5 dòng sample)
```

→ **C4 fix 4 BUG khác (Dashboard 500 + filter + nút onClick) NHƯNG mock data 6 trang VẪN CÒN trong code LIVE prod**.

→ User vào `/admin/finance/coa` VẪN thấy **TSCĐ 2.24 tỷ + Vốn góp 1.6 tỷ + DT 4.8 tỷ BỊA**.
→ User vào `/admin/finance/auto-je` VẪN thấy **298 lần thực thi BỊA**.

---

## 🎯 BRIEF (NHẮC LẠI — đọc kỹ + làm THEO)

C4 đọc lại file: `BRIEF-C4-WAVE12-FIX-MOCK-CON-SOT-6-TRANG-20260521.md` (đã có).

### 3 Phase, 4 worker, ETA ~1.5h

| Phase | Worker | File fix | Token |
|---|---|---|---|
| 12.A | W-FIX-COA | `coa/page.tsx` — xoá `const COA[]` → useEffect+apiFetch+Skeleton+EmptyState | ~30K |
| 12.A | W-FIX-AUTO-JE | `auto-je/page.tsx` — xoá `const RULES[]` → useEffect+apiFetch+Skeleton+EmptyState | ~20K |
| 12.B | W-FIX-CONFIG-REPORTS | `cau-hinh/page.tsx` + `b01a/page.tsx` + `b02/page.tsx` — xoá STK demo + xoá setTimeout fake | ~30K |
| 12.C | W-FIX-MISA-IMPORT | `misa-import/page.tsx` — xoá `mockPreviewRows()` → wire xlsx lib parse file thật | ~20K |

### Spawn ngay (Phase 12.A 2 worker PARALLEL)

C4 spawn ngay 2 worker Phase 12.A (W-FIX-COA + W-FIX-AUTO-JE) parallel — KHÔNG đợi gì. Brief Wave 12 đã có đủ chi tiết:
- `coa/page.tsx`: pattern fix giống `apps/web/src/app/(dashboard)/admin/finance/cashbook/page.tsx` (đã fix Batch 2.2.1)
- `auto-je/page.tsx`: pattern fix giống `apps/web/src/app/(dashboard)/admin/finance/payment-requests/page.tsx`

### Endpoint BE cần verify

Trước khi spawn worker, C4 grep BE expose endpoint:
```bash
grep -rE "@Controller\(.+finance" apps/api/src/modules/finance-aggregates/
grep -rE "@(Get|Post)" apps/api/src/modules/finance-aggregates/*.ts | grep -iE "coa|auto-je|chart-of-accounts|account"
```

Nếu BE chưa expose `/api/finance/coa` hoặc `/api/finance/auto-je/rules`:
- **Option 1** (nhanh): FE fallback `[]` + EmptyState — chấp nhận BE chưa có
- **Option 2** (đầy đủ): Spawn worker BE bổ sung stub controller trả `[]`

→ C4 chọn Option 1 (nhanh, tránh BE deploy) vì 2 trang này KHÔNG urgent — user chỉ cần KHÔNG thấy số bịa, KHÔNG cần ngay COA + Auto-JE rules thật.

---

## 📋 ACCEPTANCE (CEO ERP sẽ verify sau khi C4 báo DONE)

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system

# Verify mock data đã xoá:
grep -c "const COA: CoaRow\|const RULES: JERule\|const TT_SECTIONS\|const HDDT_SECTIONS\|function mockPreviewRows" \
  apps/web/src/app/\(dashboard\)/admin/finance/{coa,auto-je,cau-hinh,misa-import}/page.tsx
# → TẤT CẢ phải = 0 match

# Verify pattern useEffect+apiFetch+Skeleton+EmptyState:
grep -c "useEffect\|apiFetch\|Skeleton\|EmptyState" \
  apps/web/src/app/\(dashboard\)/admin/finance/{coa,auto-je}/page.tsx
# → TẤT CẢ phải ≥ 4 match mỗi file
```

---

## 🚫 KHÔNG ĐƯỢC

1. KHÔNG audit thêm BUG khác — Phase 12 này CHỈ fix 6 trang mock data của brief em
2. KHÔNG commit gộp với bug khác — mỗi worker 1 commit cụ thể
3. KHÔNG `git push` — CEO ERP gộp Batch 2.4 deploy

---

## ⏰ TIMELINE

- 11:35: C4 đọc brief này + spawn 2 worker Phase 12.A
- 12:20: Phase 12.A xong (COA + Auto-JE)
- 12:50: Phase 12.B xong (Cấu hình + B01a + B02 — nếu cần BE trả "Đang xây dựng")
- 13:20: Phase 12.C xong (MISA Import xlsx parsing)
- 13:30: CEO ERP gộp Batch 2.4 deploy (gồm C4 fix mock + C1 export MISA + C16 Wave 11.B nếu xong song song)

---

— CEO ERP, 21/5/2026 11:35
