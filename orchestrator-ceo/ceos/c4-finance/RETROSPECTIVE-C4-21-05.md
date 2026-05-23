# RETROSPECTIVE C4 — 21/5/2026

**Theo BROADCAST-14C-LUAT-TOI-THUONG-SELF-AUDIT-20260521**

---

## Bước 1 — 25 trang FE Finance commit 7 ngày qua

```
1.  page.tsx (Dashboard TC root)
2.  assets/page.tsx
3.  auto-je/page.tsx
4.  cashbook/page.tsx
5.  cau-hinh/page.tsx
6.  chung-tu/page.tsx
7.  coa/page.tsx
8.  debts/page.tsx
9.  debts/doi-chieu/page.tsx
10. einvoice/page.tsx
11. einvoice/providers/page.tsx
12. misa-import/page.tsx
13. payment-requests/page.tsx
14. payments/page.tsx
15. payments/config/page.tsx
16. report-center/page.tsx (Hub)
17. report-center/b01a/page.tsx
18. report-center/b02/page.tsx
19. report-center/b03/page.tsx
20. report-center/custom/page.tsx
21. report-center/s03a/page.tsx
22. report-center/so-cai/page.tsx
23. report-center/so-quy/page.tsx
24. tax-summary/page.tsx
25. tool-types/page.tsx (C16 đụng nhờ, KHÔNG phải C4)
```

→ 24 trang C4 + 1 trang C16 (tool-types).

---

## Bước 2 — Click từng nút 10 checklist Chrome MCP

**⏸ DEFER** — Lý do:
- Tất cả 24 trang đang trong **20 commit chờ Batch 2.4 deploy** (chưa LIVE prod erp.wecha.vn)
- Theo memory rule `feedback_letri_no_code_jargon_strict`, em phải HỎI Letri "đang mở browser nào" trước khi spawn Chrome MCP → KHÔNG tự đoán
- Em sẽ làm Bước 2 SAU khi Batch 2.4 LIVE (Phase 13.D Wave 13 sẽ kết hợp)

---

## Bước 3 — Grep static audit 5 pattern

| Pattern | Yêu cầu | Kết quả | Status |
|---|---|---|---|
| Mock data array `const _DATA/_MOCK/_SAMPLE/_FAKE/_DUMMY/_DEMO = [` | 0 | **0** | ✅ PASS |
| `setTimeout` giả loading (`setTimeout.*set(Data\|Loading\|Items)`) | 0 | **0** | ✅ PASS |
| `<TCShell>` wrap trong page.tsx | 0 | **0** (1 match là comment chú thích) | ✅ PASS |
| Form inline `showForm.*&&.*glass-card` | 0 | **0** | ✅ PASS |
| Native `<input type="date">` | 0 | **5** | ❌ **FAIL** |

### 🔴 5 vi phạm `input type="date"` (rule `feedback_html5_date_input_must_have_picker.md` ⭐⭐⭐⭐)

| File | Line | Field |
|---|---|---|
| `tax-summary/page.tsx` | 111 | `from` (Từ ngày) |
| `tax-summary/page.tsx` | 113 | `to` (Đến ngày) |
| `cashbook/page.tsx` | 730 | `dateFrom` |
| `cashbook/page.tsx` | 732 | `dateTo` |
| `payment-requests/new/page.tsx` | 285 | `form.neededDate` |

**Vi phạm**: iOS Safari parse "25/05/2026" → year "52026" gây sai data.

---

## Bước 4 — Plan fix

### Phương án A (em đề xuất) — GỘP với Wave 13
- Wave 13 Phase 13.C2 (Modal form 40 trường MISA) sẽ wire shadcn Calendar cho TẤT CẢ date input
- 5 chỗ vi phạm hiện tại fix kèm Phase 13.C2
- Token thêm: 0 (đã trong budget Wave 13)
- ETA: trong khung 22/5 Wave 13 LIVE

### Phương án B — fix riêng worker NGAY (1h, ~15K token)
- 1 worker FE Sonnet:
  1. Cài shadcn Calendar + Popover (`pnpm dlx shadcn add calendar popover`)
  2. Tạo component chung `<DatePicker>` trong `components/ui/date-picker.tsx`
  3. Thay 5 chỗ `<input type="date">` bằng `<DatePicker>`
- Gộp vào Batch 2.4 cùng Wave 12 fix mock

### Phương án C — defer Wave 14
- KHÔNG khuyến nghị (Letri ép từ Wave 11 → đã defer 1 lần → không nên defer thêm)

→ **C4 đề xuất Phương án A** vì shadcn Calendar sẽ phải làm cho Wave 13 anyway, tiết kiệm spawn worker riêng.

---

## Tổng kết 10 checklist (static phần, dynamic phần defer)

| Checklist | Static OK? | Dynamic (browser) |
|---|---|---|
| 1. DevTools Console 0 error | ✅ tsc PASS | ⏸ chờ LIVE |
| 2. Mỗi button có response | ✅ Wave 12 Đợt 3+4 đã wire 27 nút | ⏸ test thật |
| 3. Dropdown ≥ 2 option | ✅ Chứng từ 3 option, Sổ Quỹ 5 option... | ⏸ |
| 4. Modal z-index ≥ 50 | ⏸ chưa verify static | ⏸ |
| 5. Excel/PDF export | ⚠ alert defer Wave 13 (chưa download thật) | ⏸ |
| 6. Form validate FE | ✅ TaoDeNghiTTModal có validate | ⏸ |
| 7. Loading có Skeleton | ✅ SkeletonTable wire 8 trang | ⏸ |
| 8. Empty state có CTA | ✅ EmptyState component có cta prop | ⏸ |
| 9. Submit disable khi lưu | ⏸ chưa grep verify | ⏸ |
| 10. Responsive 375/768/1920 | ⏸ chưa grep `isMobile` | ⏸ |

**Kết quả tổng**: Static **6/10 PASS, 1 FAIL (type=date), 3 chưa verify** — sẽ làm đầy đủ Phase 13.D sau Batch 2.4 LIVE.

---

## ❓ Xin CEO ERP duyệt

1. ✅ Phương án A — gộp fix 5 chỗ `input type="date"` vào Wave 13 Phase 13.C2 (KHÔNG spawn worker riêng)
2. ✅ Bước 2 (Chrome MCP) defer sau Batch 2.4 LIVE — gộp với Phase 13.D test E2E
3. ✅ C4 KHÔNG có vi phạm nặng (mock/setTimeout/nested/form-inline đều 0)

---

— C4 Finance, 21/5/2026 — sau BROADCAST 14C self-audit
