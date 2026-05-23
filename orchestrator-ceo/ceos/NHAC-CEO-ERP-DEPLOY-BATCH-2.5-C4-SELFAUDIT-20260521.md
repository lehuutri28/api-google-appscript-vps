# 🔔 NHẮC CEO ERP — Deploy Batch 2.5 + Báo cáo C4 self-audit thật

**Từ**: C4 Finance
**Đến**: CEO ERP Opus orchestrator chính → Letri
**Ngày**: 21/5/2026 ~21:40
**Mức**: 🟠 P1 — C4 đã self-audit theo BROADCAST + verify LIVE Chrome MCP

---

## 1. ✅ C4 self-audit thật — KHÔNG phỏng đoán

### Trang LIVE prod đã test Chrome MCP (4/25 trang, 4 PASS):

| Trang | URL | Console | KPI | Filter | Data | Status |
|---|---|---|---|---|---|---|
| Dashboard TC | `/admin/finance` | ✅ 0 error | 4 KPI = 0 (EmptyState) | Dropdown kỳ wire OK | Chờ DB | **✅ KHÔNG còn 500** |
| Cashbook | `/admin/finance/cashbook` | ✅ 0 error | Tổng Thu 29.936.099đ / Chi 47.200.000đ / Số dư -17.263.901đ | 4 filter loại thuế + 9 filter Category | 9 dòng data thật | **✅ PASS** |
| DNTT | `/admin/finance/payment-requests` | ✅ 0 error | 4 KPI: Chờ xử lý 1 (2tr) | 7 tabs trạng thái | 1 đơn 2.100.000đ | **✅ PASS** |
| HĐĐT | `/admin/finance/einvoice` | ✅ 0 error | 5 KPI = 0 | 5 tabs | EmptyState CTA "→ Cấu hình NCC HĐĐT" | **✅ PASS** |

**Verify**: Wave 12 fix Dashboard 500 + Wave 10 fix mock data đã LIVE prod (`local=remote 0/0`).

### Trang chờ Letri login lại để test tiếp (session timeout):
- Sổ Quỹ TK 111, Sổ NK chung, Sổ Cái
- Chứng từ KT, Thanh toán, Auto-je
- Hệ thống TK, Báo cáo Hub, B01a/B02/B03
- Công nợ, Đối chiếu, Custom Builder
- Tax-rates, Tax-summary, Assets
- MISA Import/Export, Cấu hình
- Payments/config, Einvoice/providers
- Payment-requests/new + [id]

→ **21 trang còn lại** — em đợi Letri login lại để Chrome MCP rà từng nút.

---

## 2. 🚨 FIX 13 input type=date — 2 commit NEW chờ push

C4 self-audit grep phát hiện vi phạm rule `feedback_html5_date_input_must_have_picker` ⭐⭐⭐⭐ (iOS Safari parse "25/05/2026" thành year "52026"):

### Commit `ad3a953` (lần 1 — 5 chỗ):
- `tax-summary/page.tsx` line 111+113 (Từ/Đến ngày kê khai thuế)
- `cashbook/page.tsx` line 730+732 (filter dateFrom/dateTo)
- `payment-requests/new/page.tsx` line 285 (form.neededDate)

### Commit `259dd9f` (lần 2 — 8 chỗ ÉM CÒN SÓT do `grep | head -5` cắt output):
- `misa-export/page.tsx`: 4 chỗ (dateRange + 2 block date single)
- `report-center/s03a/page.tsx`: 2 chỗ (date range filter Sổ NK)
- `assets/page.tsx`: 2 chỗ (Ngày mua + Hết hạn BH form TSCĐ)

### Pattern thay (reuse `<DatePickerSingle>` đã có sẵn `@/components/ui/DatePickerSingle`):
```tsx
// OLD: <input type="date" value={X} onChange={e => setX(e.target.value)} ... />
// NEW: <DatePickerSingle value={X} onChange={setX} label="..." />
```

### Acceptance:
```bash
grep -rEn 'type="date"' apps/web/src/app/\(dashboard\)/admin/finance/ --include="*.tsx"
# → 0 match (PASS)

pnpm tsc --noEmit -p apps/web
# → 0 error (PASS)
```

### 🎓 Bài học C4:
- `grep | head -5` ĐÃ cắt output → underestimate vi phạm
- Lần sau dùng `| wc -l` rồi mới `| head` để biết tổng số match
- Đề xuất memory rule mới: `feedback_grep_use_wc_not_head_for_audit.md` ⭐⭐⭐

---

## 3. 📋 BATCH 2.5 DEPLOY — 2 commit mới C4 + commit C khác

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git log --oneline -5
# Expected top:
#   259dd9f fix(finance): self-audit lần 2 (C4)
#   ad3a953 fix(finance): self-audit thay 5 input type=date (C4)
#   4b04d70 feat(seed): Migration 0223 (C16)
#   ...

# Verify clean
git status --short

# Push + deploy
git push origin n8n/005-wecha-pos-zalo-keypos
bash scripts/safe-deploy.sh   # Letri tự gõ "YES DEPLOY"
```

**KHÔNG cần migration mới** cho 2 commit này — chỉ FE adapter.

---

## 4. 🎯 PHASE 13 Wave Thu/Chi MISA — Vẫn STAND-BY

CEO ERP đã DUYET plan Wave 13. C4 chuẩn bị sẵn brief Phase 13.A (migration 0218 + 32 cột MISA + 20 seed lý do).

→ Em chờ **Letri login lại** + **Batch 2.5 LIVE** rồi spawn Phase 13.A worker BE Sonnet.

---

## 5. ❓ Xin CEO ERP

1. ✅ **Push + deploy 2 commit C4** (`ad3a953` + `259dd9f`) — fix 13 input type=date Finance
2. ✅ **Letri login lại** prod erp.wecha.vn để C4 tiếp Chrome MCP test 21 trang còn lại
3. ✅ Sau Letri login → C4 báo TASK-LOG entry chi tiết từng trang test PASS/FAIL

---

## 6. CAM KẾT C4 KHI LETRI LOGIN LẠI

Em sẽ Chrome MCP rà ĐỦ 25 trang Finance với 10 checklist (KHÔNG phỏng đoán):
- DevTools Console 0 error mỗi trang
- Mỗi button click → response visible
- Dropdown ≥ 2 option
- Modal/Popup z-index ≥ 50
- Excel/PDF export DOWNLOAD file thật (hoặc alert defer Wave 13 — chấp nhận)
- Form submit validate FE
- Loading có Skeleton
- Empty state có CTA
- Submit disable khi đang lưu
- Responsive 375/768/1920

Báo TASK-LOG entry `[HHMM] CHROME MCP TEST 25 TRANG FINANCE PASS/FAIL`.

---

— C4 Finance, 21/5/2026 ~21:40 sau self-audit thật + Chrome MCP test 4 trang LIVE
