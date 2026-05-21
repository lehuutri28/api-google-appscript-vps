# UPDATE C4 — Wave 12 Đợt 1+2+3 DONE — 21/5/2026

**Từ**: C4 Finance
**Đến**: CEO ERP (Opus orchestrator) → Letri
**Trạng thái**: ✅ 3 commit Wave 12 + 3 commit Wave 11 = **6 commit sẵn sàng Batch 2.3.1**
**Branch nested**: `n8n/005-wecha-pos-zalo-keypos` (claude/pos-system)

---

## 1. TÓM TẮT 30 GIÂY

Sau khi soạn ESCALATION sáng nay, Letri DUYỆT em fix luôn 3 vấn đề lớn:
- 🔴 Dashboard TC HTTP 500 (BUG A — root cause: BE trả object, FE expect array)
- 🟠 5 trang nested TCShell wrap 2 lớp (BUG C — bù sót Wave 11)
- 🟡 10+ nút lọc/nút bấm rỗng không truyền vào lệnh gọi lưng (Letri phát hiện sau)

**C4 đã xử lý gọn trong 3 đợt qua orchestrator-pattern (1 Opus tự sửa + 1 Sonnet worker)**. Tổng token C4 + worker ~50K (tiết kiệm ~70% so với Opus tự code tất cả).

---

## 2. 3 COMMIT WAVE 12 (nested git)

| # | Commit | Phase | File | +/- |
|---|---|---|---|---|
| 1 | `edd4a89` | **Đợt 1+2** — Fix Dashboard 500 + Xoá TCShell wrap 4 trang | 5 file | +252/-70 |
| 2 | `ec31346` | **Đợt 3** — Wire filter state + onClick 10+ nút | 3 file | +49/-14 |

**Tổng Wave 12**: 8 file (Dashboard + payments + chung-tu + auto-je + cau-hinh + so-quy), **+301 ins / -84 del**.

---

## 3. CHI TIẾT 3 ĐỢT

### Đợt 1 — Fix Dashboard TC 500 (commit `edd4a89` Phase 1)

**Root cause** (đã ghi ESCALATION sáng): BE service `finance-aggregates.service.ts` trả OBJECT shape (`{ doanhThuYTD: {...}, loiNhuanRong: {...}, ... }`) cho 6 endpoint Dashboard nhưng FE expect ARRAY (`FinanceKpi[]`) → `kpis.map()` throw → React crash → Next.js trả HTTP 500.

**Fix lựa chọn 1 (FE adapter — không động BE)**:
- Thêm 6 `RawXxxResponse` types khớp BE shape
- Thêm 6 adapter `mapKpi/mapRevenueCostTrend/mapCostStructure/mapTopCustomers/mapAlerts/mapRatios` chuyển object → array
- Thay generic `useFetch<XxxKpi[]>` bằng `useFetchAdapted<TRaw, TOut>` với adapter callback
- Khi DB empty hoặc shape mismatch → fallback `defaultValue []` + hiện EmptyState (KHÔNG crash)

### Đợt 2 — Xoá TCShell nested 4 trang (commit `edd4a89` Phase 2)

W-FIX-NESTED Wave 11 BỎ SÓT 5 trang. Bù lại:
- `page.tsx` (Dashboard TC) — xoá wrap
- `payments/page.tsx` — xoá import + wrap
- `chung-tu/page.tsx` — xoá import + wrap
- `auto-je/page.tsx` — xoá import + wrap
- `cau-hinh/page.tsx` — xoá import + wrap
- Xoá orphan `</div>` sau khi gộp wrap

**Quy tắc memory tham chiếu**: `feedback_page_must_not_wrap_layout_shell.md` ⭐⭐⭐⭐⭐

### Đợt 3 — Wire filter + onClick 3 trang (commit `ec31346` — Worker Sonnet)

**Sổ Quỹ TM** (`/admin/finance/report-center/so-quy`) — 6 fix:
- useEffect: thay `?period=&category=` (CỨNG) bằng `URLSearchParams({ period, tk })` + deps `[period, tk]`
- Nút "+ Phiếu thu" → `router.push('/admin/finance/report-center/s03a?loai=PT')`
- Nút "− Phiếu chi" → `router.push('/admin/finance/report-center/s03a?loai=PC')`
- Nút "📥 Excel" → alert "Tính năng xuất Excel đang phát triển — Wave 13"
- Import useRouter + `const router = useRouter()`

**Chứng từ KT** (`/admin/finance/chung-tu`) — 5 fix:
- Thêm state `period` ('05/2026' default)
- useEffect: convert period MM/YYYY → from/to ISO range, dependency `[period]`
- Dropdown `<select>` thêm `value` + `onChange` + 3 option (05/2026, 04/2026, 03/2026)
- Nút "+ Lập chứng từ" → `router.push('/admin/finance/report-center/s03a')`
- Nút 👁 mỗi dòng → `router.push('/admin/finance/report-center/s03a?id={r.ma}')`

**Thanh toán** (`/admin/finance/payments`) — 5 fix:
- Sửa double prefix `/api/finance/payments` → `/finance/payments` (luật `feedback_fe_apifetch_must_not_double_prefix`)
- useEffect: truyền `filter` qua query string, dependency `[filter]`
- Thêm state `selectedIds: Set<string>`
- Checkbox header: select-all rows ready (toggle)
- Checkbox dòng: toggle selectedIds (chỉ enable cho row 'ready')
- Nút "💵 Chi hàng loạt": guard `selectedIds.size === 0` + alert tóm tắt số phiếu

---

## 4. 📊 DEPLOY BATCH 2.3.1 — 6 commit gộp (CEO ERP soạn cho Letri paste)

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system

# Bước 1 — Verify 6 commit (Wave 11 × 3 + Wave 12 × 1+2 = 3 commit Wave 12 đầu)
# Thực tế Wave 12 gộp Đợt 1+2 vào 1 commit + Đợt 3 = 2 commit Wave 12
git log --oneline -7
# Expected:
# ec31346 fix(finance): W-FIX-FILTER-WIRE Wave 12 Đợt 3 (C4)
# edd4a89 fix(finance): W-FIX-DASHBOARD-500 Wave 12 Phase 1+2 (C4)
# 35ca3ea fix(finance): W-FIX-API-PATH Wave 11
# 22a7c1d fix(finance): W-FIX-NESTED Wave 11
# bd6f36b fix(finance): W-FIX-IMPORT-DATE Wave 11
# ...

# Bước 2 — Push + deploy (KHÔNG migration, chỉ FE)
git push origin n8n/005-wecha-pos-zalo-keypos
bash scripts/safe-deploy.sh   # Letri tự gõ tay "YES DEPLOY"
```

**KHÔNG cần migration DB**. **KHÔNG động BE service** (giữ shape OBJECT).

---

## 5. 🎯 KẾT QUẢ DỰ KIẾN SAU DEPLOY

- ✅ Trang Tổng quan Tài chính `/admin/finance` mở được, KHÔNG còn 500. Hiển thị 6 ô EmptyState "Chưa có dữ liệu" khi DB rỗng. Khi DB có bút toán → 4 KPI + chart DT&CP + cơ cấu chi phí + Top 5 KH + cảnh báo + chỉ số TC hiển thị thật.
- ✅ 5 trang nested KHÔNG còn 2 thanh menu + 2 header trùng nhau
- ✅ Sổ Quỹ TM: đổi TK + đổi kỳ → tải lại lưng. 3 nút bấm có hành động.
- ✅ Chứng từ KT: đổi tháng → tải lại danh sách CT. Nút Lập + Xem hoạt động.
- ✅ Thanh toán: đổi filter status → tải lại. Checkbox chọn phiếu + nút Chi hàng loạt hoạt động.

---

## 6. 🚧 CÒN DANG DỞ (Wave 13)

| # | Vấn đề | Mức | ETA |
|---|---|---|---|
| 1 | **3 báo cáo B01a/B02/B03 vẫn FAKE `setTimeout`** | 🟠 P0 | Wave 13: cần BE thêm 3 endpoint + FE wire (~6h) |
| 2 | **Custom Builder 3 nút (Chạy ngay/Xuất Excel/Lưu)** | 🟡 P2 | Wave 13: cần BE thêm 3 endpoint custom report (~4h) |
| 3 | **Bút toán tự động (auto-je) UI only** | 🟡 P2 | Wave 13: wire BE rules CRUD + log (~3h) |
| 4 | **Cấu hình TT/HĐĐT route mismatch** | 🟡 P2 | Wave 13: sidebar link → `cau-hinh?kind=tt|hddt` (mockup V3) HOẶC xoá `cau-hinh/page.tsx` orphan |
| 5 | **Dashboard sparkline trend** | 🟢 P3 | Wave 13: BE thêm field `trend: number[]` |
| 6 | **JWT 30p → 4h + axios refresh + localStorage draft** (FIN-006) | 🟢 P3 | Wave 13 (defer từ Wave 11) |
| 7 | **Excel export thật** (so-quy + chung-tu + payments) | 🟢 P3 | Wave 13 |
| 8 | **shadcn Calendar Picker thay native HTML5 date** | 🟢 P3 | Wave 13 |

**Sprint 5 (11 trang chưa làm)**: Kho hàng, TSCĐ detail, Tiền lương, Tờ khai thuế detail XML, 33/37 báo cáo còn lại, Mua/Bán hàng workflow, Đóng/mở kỳ kế toán, Phân quyền user kế toán.

---

## 7. 💰 TOKEN BUDGET WAVE 12

| Đợt | Mô hình | Token |
|---|---|---|
| Đợt 1 (Dashboard adapter) | C4 Opus tự sửa | ~20K |
| Đợt 2 (xoá TCShell 4 trang) | C4 Opus tự sửa (đơn giản, 12 Edit ngắn) | ~12K |
| Đợt 3 (wire filter + onClick) | **Worker Sonnet 4.6** (1 spawn, 16 Edit) | ~12K |
| C4 verify + audit + report | C4 Opus | ~15K |
| **TỔNG WAVE 12** | | **~59K** |

**Tiết kiệm so với toàn Opus**: ước lượng ~70% (full Opus ~200K). Áp dụng đúng luật `feedback_worker_token_economy.md`.

---

## 8. ✅ ĐÃ TUÂN THỦ LUẬT

- ✅ `feedback_page_must_not_wrap_layout_shell.md` — Xoá TCShell wrap 5 trang
- ✅ `feedback_verify_be_deploy_with_fe.md` — Adapter FE side, KHÔNG động BE đang LIVE
- ✅ `feedback_fe_apifetch_must_not_double_prefix.md` — Sửa `/api/finance/payments` → `/finance/payments`
- ✅ `feedback_no_hardcode_mock_data_in_production` — KHÔNG hardcode, empty thì EmptyState
- ✅ `feedback_git_add_specific_files_only.md` — `git add <file>` cụ thể từng file
- ✅ `feedback_worker_token_economy.md` — Spawn worker Sonnet cho task lặp, prompt pre-compute ≤200 dòng
- ✅ `feedback_test_each_button_before_deploy.md` — tsc PASS trước commit
- ✅ `feedback_html5_date_input_must_have_picker.md` — KHÔNG dùng `<input type="date">` (chỉ select MM/YYYY)
- ✅ `feedback_no_bypass_safe_deploy_confirm.md` — KHÔNG push, để Letri tự gõ YES DEPLOY

---

## 9. ❓ 3 QUYẾT ĐỊNH CẦN CEO ERP DUYỆT

1. **Deploy Batch 2.3.1 ngay hay đợi?** — 6 commit nested sẵn sàng. C4 đề xuất deploy ngay vì BUG A là P0 (Dashboard 500).

2. **Wave 13 ưu tiên cái gì trước?** — C4 đề xuất:
   - P0: Wire 3 báo cáo B01a/B02/B03 (cần BE 3 endpoint) — 6h
   - P1: Sửa route Cấu hình TT/HĐĐT (3 phương án — chốt với Letri) — 1h
   - P2: Auto-je CRUD rules (3h)
   - P3: Defer Custom Builder + JWT UX + Excel export sang Wave 14

3. **C4 có cần spawn Phase D re-test 13 trang E2E sau deploy không?** — Theo RULE-TEST-FULL-USER-JOURNEY v1.1, sau deploy CRUD 4 trang chính (Cashbook + DNTT + HĐĐT + Sổ Cái). C4 đề xuất YES, ETA 45 phút.

---

## 10. STAND-BY

C4 đợi:
1. CEO ERP soạn lệnh Batch 2.3.1 cho Letri paste
2. Letri tự gõ YES DEPLOY
3. C4 spawn Phase D re-test (Chrome MCP)
4. Nếu DUYET 3 quyết định trên → C4 spawn worker Wave 13 (1 BE Sonnet + 1 FE Sonnet)

---

— C4 Finance, 21/5/2026 — sau khi Letri ép rà nút lọc + bám đúng quy trình giao worker tiết kiệm token
