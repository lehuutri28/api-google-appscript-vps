# ESCALATION C4 — Audit Wave 9-10-11 phát hiện 4 nhóm BUG nặng (Dashboard 500)

**Từ**: C4 Finance
**Đến**: CEO ERP (Opus orchestrator) → Letri
**Mức độ**: 🔴 P0 — Dashboard TC crash 500, 3 BCTC fake setTimeout, 5 trang nested TCShell
**Thời điểm**: 21/5/2026 — sau khi Letri yêu cầu rà lại

---

## 1. TÓM TẮT 30 GIÂY

C4 rà toàn bộ 28 file `page.tsx` Tài chính → phát hiện 4 nhóm BUG vẫn còn:

| # | BUG | Mức | Trang | Trạng thái |
|---|---|---|---|---|
| **A** | 🔴 Dashboard TC HTTP 500 | P0 | `/admin/finance` | Lưng và mặt trả về dạng **KHÔNG khớp** — 6/6 ô trên Dashboard crash |
| **B** | 🟠 3 BCTC vẫn FAKE setTimeout | P0 | B01a, B02, B03 | useEffect set error giả "Endpoint chưa sẵn sàng", fetch thật bị `/* */` comment |
| **C** | 🟠 5 trang còn wrap shell 2 lớp | P1 | Tổng quan + Thanh toán + Chứng từ + Bút toán tự động + Cấu hình | W-FIX-NESTED Wave 11 BỎ SÓT 5 trang |
| **D** | 🟡 Custom Builder 3 nút không bấm được | P2 | `/admin/finance/report-center/custom` | "Chạy ngay" / "Xuất Excel" / "Lưu báo cáo" không có onClick |

→ **Wave 9-10-11 KHÔNG hoàn tất như báo cáo cũ**. C4 tự nhận lỗi không audit đủ Phase D.

---

## 2. 🔴 BUG A — Dashboard TC HTTP 500 (root cause CHÍNH thức tìm thấy)

### 2.1 Triệu chứng Letri báo

> "lỗi 500 trang tổng quan"

### 2.2 Root cause: 6 endpoint BE trả OBJECT, FE expect ARRAY → `.map()` crash → Next.js trả 500 page

C4 đối chiếu code BE service vs FE component:

| Endpoint BE | BE return | FE expect | Hệ quả |
|---|---|---|---|
| `/finance/dashboard-kpi` | `{ doanhThuYTD, loiNhuanRong, dongTienThuan, congNoRong }` | `FinanceKpi[]` (array) | ❌ `kpis.map()` throw |
| `/finance/revenue-cost-trend` | `{ months: [], revenue: [], cost: [] }` | `RevenueCostPoint[]` ({month, revenue, cost}[]) | ❌ `points.map()` throw |
| `/finance/cost-structure` | `{ year, groups: [] }` | `CostItem[]` | ❌ `items.reduce()` throw |
| `/finance/top-customers` | `{ items: [] }` | `TopCustomer[]` | ❌ `list.map()` throw |
| `/finance/alerts` | `{ alerts: [] }` | `FinanceAlert[]` | ❌ `alerts.map()` throw |
| `/finance/ratios` | `{ currentRatio, debtRatio, ... }` | `FinanceRatio[]` | ❌ `ratios.map()` throw |

→ **6/6 panel Dashboard crash**. Page bị Next.js trả 500 generic.

### 2.3 Nguồn gốc lỗi

- Worker Wave 9 BE viết service trả OBJECT (chuẩn aggregate REST)
- Worker Wave 9 FE clone từ design jsx → expect ARRAY (theo mockup)
- **C4 KHÔNG audit API contract giữa BE và FE** → BUG lọt LIVE

### 2.4 Fix đề xuất (2 lựa chọn)

**Lựa chọn 1** (khuyên dùng) — Sửa FE adapter (4-6 giờ work):
- FE tự transform OBJECT → ARRAY trong useFetch wrapper
- Mỗi panel có function map riêng (vd `mapKpiResponse(raw) → FinanceKpi[]`)
- KHÔNG động BE → không cần redeploy BE

**Lựa chọn 2** — Sửa BE return ARRAY (2-3 giờ work):
- Sửa 6 method service return array thay vì object
- Risk: BE đã LIVE Batch 2.1 + 2.2.1 — change shape có thể break trang khác (Cashbook/Debts/Payment-requests đang dùng cùng service)

→ **C4 đề xuất Lựa chọn 1**.

---

## 3. 🟠 BUG B — 3 trang BCTC bắt buộc VẪN FAKE setTimeout

### File: `report-center/b01a/page.tsx` (Báo cáo Tình hình tài chính)
```tsx
// Line 105-114
useEffect(() => {
  setIsLoading(true);
  setError(null);
  const simulate = setTimeout(() => {
    setError(new Error('Endpoint chưa sẵn sàng — W-FIX-D đang tạo BE'));
    setIsLoading(false);
  }, 0);
  return () => clearTimeout(simulate);
  /* Fetch thật (khi BE sẵn sàng):
  fetch(`/api/reports/B01a-DNN/generate?...`)
    .then(r => ...)
  */
}, [period, scope]);
```

### Cùng pattern fake trong:
- `b02/page.tsx` line 105-114 — Báo cáo KQKD
- `b03/page.tsx` line 127-136 — Lưu chuyển tiền tệ

→ Cả 3 trang LUÔN hiển thị EmptyState "Chưa có dữ liệu" — **dù DB có bút toán cũng KHÔNG fetch**.

### BE thực tế ĐÃ CÓ method (service file 37KB):
- `generateBalanceSheet()` line 60-108 ✅ ready
- `generateIncomeStatement()` line 114-162 ✅ ready
- `generateCashFlow()` line 168-221 ✅ ready

**NHƯNG**: Controller `/finance/*` KHÔNG expose 3 endpoint này. CEO ERP Phase E cần:
1. Thêm 3 endpoint controller: `GET /reports/B01a-DNN/generate`, `GET /reports/B02-DNN/generate`, `GET /reports/B03-DNN/generate`
2. FE xoá `setTimeout` fake, uncomment fetch thật, dùng `apiFetch` (KHÔNG `fetch` raw để có auth header)

---

## 4. 🟠 BUG C — 5 trang còn wrap `<TCShell>` nested 2 lớp

### Verify bằng grep:
```
Files matched: layout.tsx, page.tsx, payments/page.tsx, chung-tu/page.tsx, auto-je/page.tsx, cau-hinh/page.tsx
```

- `layout.tsx` line 30 — `<TCShell label="finance">{children}</TCShell>` ← ĐÚNG (layout wrap)
- `page.tsx` line 404 — `<TCShell active="dash">` ← ❌ NESTED
- `payments/page.tsx` line 58 — `<TCShell active="thanhtoan">` ← ❌ NESTED
- `chung-tu/page.tsx` line 49 — `<TCShell active="ctkt">` ← ❌ NESTED
- `auto-je/page.tsx` line 32 — `<TCShell active="autoje">` ← ❌ NESTED
- `cau-hinh/page.tsx` line 97 — `<TCShell active="cf-tt">` ← ❌ NESTED

→ Mỗi trang trên hiển thị **2 header + 2 sidebar dồn lên nhau** (đúng triệu chứng Letri báo "menu thì 2 thanh trùng nhau header cũng vậy").

### Lý do BỎ SÓT
Wave 11 W-FIX-NESTED chỉ fix 4 trang `report-center/*` (Hub + b01a + b02 + b03) + custom = 5 trang. C4 lúc audit KHÔNG grep toàn bộ `<TCShell` → bỏ sót 5 trang root + thanh-toán + chứng-từ + auto-je + cấu-hình.

### Fix đề xuất
1 worker FE — pattern y hệt Wave 11 W-FIX-NESTED:
```tsx
// XOÁ import TCShell + bọc bằng <>...</>
// Active highlight tự động qua layout.tsx (TCShell detect pathname)
```

---

## 5. 🟡 BUG D — Custom Report Builder 3 nút không bấm được

### File: `report-center/custom/page.tsx` line 190-203

```tsx
<button type="button" style={{...}}>▶ Chạy ngay</button>      // KHÔNG có onClick
<button type="button" style={{...}}>📥 Xuất Excel</button>     // KHÔNG có onClick
<button type="button" style={{...}}>💾 Lưu báo cáo</button>    // KHÔNG có onClick
```

→ Trang chỉ hiển thị UI drag-drop + Preview EmptyState placeholder. **0% chức năng thực**.

### Fix đề xuất (DEFER Wave 12 — không P0)
- "Chạy ngay" → POST `/finance/reports/custom/run` với spec (datasource + columns + filters + groups) → return rows
- "Xuất Excel" → POST trả Excel binary
- "Lưu báo cáo" → POST lưu DB `custom_reports` table (CHƯA có schema)

---

## 6. 📊 TỔNG TRẠNG THÁI 28 TRANG SAU AUDIT THẬT

| Trạng thái | Số trang | Danh sách |
|---|---|---|
| ✅ Wire BE thật + UI render OK | 12 | Cashbook, Debts, Debts/Doi-chieu, DNTT (PaymentRequests), DNTT/new, DNTT/[id], Payments, Payments/config, COA, So-cai, So-quy, Tax-rates |
| ✅ Wire 1 phần + UI OK | 4 | Einvoice, Einvoice/providers, MISA-export, MISA-import |
| ❌ FAKE setTimeout, KHÔNG wire BE | 3 | **B01a, B02, B03** (3 BCTC bắt buộc TT133) |
| ❌ Wire BE nhưng shape mismatch crash 500 | 1 | **Dashboard TC** (root /admin/finance) |
| ❌ Nested TCShell wrap 2 lớp | 5 | Dashboard TC, Payments, Chứng-từ, Auto-je, Cấu-hình |
| ⚠ UI only, button chưa onClick | 1 | Custom Builder |
| ✅ Hardcode metadata config (chấp nhận) | 1 | Report-center Hub (37 báo cáo config tĩnh, có wire navigation OK) |
| ✅ Wire Pattern B (apiFetch nhưng path stub) | 2 | Tax-summary, Assets |

→ **Đúng tỷ lệ**: 17/28 OK · 11/28 còn vấn đề (39%).

---

## 7. 🚨 ĐỀ XUẤT THỨ TỰ FIX (CEO ERP duyệt)

### Wave 12 Phase 1 — FIX 500 (P0, 4 giờ)
1 worker FE Sonnet chỉnh `apps/web/src/app/(dashboard)/admin/finance/page.tsx`:
- Thay 6 `useFetch<XxxKpi[]>` → `useFetch<RawXxxResponse>` + adapter map → Array
- Test: mở /admin/finance không crash, hiện EmptyState "Chưa có dữ liệu" khi DB empty

### Wave 12 Phase 2 — XOÁ NESTED 5 trang (P1, 1 giờ)
1 worker FE Haiku chỉnh 5 file (pattern Wave 11 W-FIX-NESTED, simple):
- `page.tsx`, `payments/page.tsx`, `chung-tu/page.tsx`, `auto-je/page.tsx`, `cau-hinh/page.tsx`
- Xoá import TCShell + xoá `<TCShell>...</TCShell>` wrap, return `<>...</>`

### Wave 12 Phase 3 — Wire 3 BCTC bắt buộc (P0, 6 giờ)
1 worker BE Sonnet + 1 worker FE Sonnet:
- BE: thêm 3 endpoint `/reports/B01a-DNN/generate`, `/reports/B02-DNN/generate`, `/reports/B03-DNN/generate` (controller mới hoặc thêm vào FinanceAggregatesController)
- FE: xoá setTimeout fake, wire apiFetch thật

### Wave 12 Phase 4 — DEFER (P2-P3)
- Custom Builder 3 nút
- Phase E từ HANDOVER cũ: 4 missing BE endpoint + wire B01a/B02/B03 metadata
- JWT 4h + shadcn Calendar (FIN-006 Wave 11)

---

## 8. 💰 TOKEN BUDGET ƯỚC TÍNH WAVE 12

| Phase | Worker | ETA | Token |
|---|---|---|---|
| 1 — Fix 500 shape | 1 FE Sonnet | 4h | ~40K |
| 2 — Xoá NESTED 5 | 1 FE Haiku | 1h | ~10K |
| 3 — Wire 3 BCTC | 1 BE + 1 FE Sonnet | 6h | ~80K |
| Test E2E + C4 audit | C4 | 2h | ~25K |
| **TỔNG WAVE 12** | | **~13h** | **~155K** |

C4 cam kết Wave 12 dưới 200K (đã rút kinh nghiệm Wave 9 vượt budget 10x).

---

## 9. ⚠ BÀI HỌC C4 TỰ RÚT (đề xuất ghi memory mới)

### Memory rule mới đề xuất 5/5:
**`feedback_fe_be_api_contract_must_match.md`** ⭐⭐⭐⭐⭐
> Khi FE wire BE: BẮT BUỘC mở BE service file đối chiếu return shape vs FE useFetch generic type. Mismatch (object vs array, nested vs flat) → React crash → user thấy 500. Phải có integration test ESLint hoặc Zod runtime validate.

**Lý do**: BUG A — Dashboard 500 — slipping through 3 Wave (9+10+11) vì C4 chỉ test "BE LIVE OK" (401 response) mà KHÔNG test với token thật để xem shape có khớp FE không.

**Cách áp dụng**: Phase D test BẮT BUỘC login + mở từng trang + check Console F12 có lỗi `.map is not a function` / `.reduce is not a function` không. Nếu có → BUG. Phase D KHÔNG PASS chỉ với "trang load không trắng".

---

## 10. STAND-BY

C4 chờ:
1. CEO ERP duyệt Plan Wave 12 (4 Phase)
2. Quyết định Lựa chọn 1 (FE adapter) vs Lựa chọn 2 (sửa BE)
3. Letri xác nhận có deploy Batch 2.3.1 (3 commit Wave 11 đã commit chưa LIVE) HAY GỘP với Wave 12 fix 500

C4 sẵn sàng spawn 4 worker Phase 1-2-3 ngay khi có DUYET.

---

— C4 Finance, 21/5/2026 — sau khi Letri ép rà lại sau bản LIVE Batch 2.2.1
