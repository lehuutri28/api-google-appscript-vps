# Audit static toàn bộ admin pages — 4/5/2026

> Static code review 203 trang `apps/web/src/app/(dashboard)/admin/**/page.tsx` của ERP Wecha.
> Trigger: Letri 4/5 báo bug `/admin/customers` không lọc theo chi nhánh header. Audit để biết còn trang nào cùng pattern bug + thiếu sót khác.
> Owner: Opus CEO ERP (spawn Explore agent). Người nhận fix: Opus MAX QA + worker theo phân công.

---

## Tổng kết

| Chỉ số | Số lượng | % |
|--------|----------|---|
| Tổng trang admin | 203 | 100% |
| Trang LIVE đầy đủ | ~120 | 59% |
| Trang có bug CRITICAL | 58 | 29% |
| Trang thiếu tính năng (search/loading/error) | 83 | 41% |

---

## TOP 10 bug CRITICAL (ưu tiên fix)

| # | Trang | Bug | File:line | Severity |
|---|-------|-----|-----------|----------|
| 1 | `/admin/manufacturing/...` (5 trang) | Dùng MOCK 100%, không gọi API thật | manufacturing/{page, cost, maintenance, stock-movements, mrp} | 🔴 CRITICAL |
| 2 | `/admin/finance/misa-import` | mockPreviewRows() — Phase 1 mock chưa load XLSX | finance/misa-import/page.tsx:150+ | 🟠 HIGH |
| 3 | 58 trang (29%) | KHÔNG filter theo `activeBranchId` từ header (đồng bug Letri báo /admin/customers) | ads/, assets/, branches/, campaigns/, care-reminders/... | 🔴 CRITICAL |
| 4 | 150 trang (74%) | KHÔNG có `<PermissionGate>` — bảo mật lỏng lẻo | Hầu hết trang | 🟠 HIGH |
| 5 | 35 trang | Vi phạm Crystal Glass — `indigo`/`purple`/`bg-indigo`/`text-purple` | customers, settings, shipments, payments, ... | 🟡 MEDIUM |
| 6 | 16 trang | KHÔNG có loading state | dashboards/, wiki/, ... | 🟡 MEDIUM |
| 7 | 14 trang | KHÔNG có `.catch()` — silent crash khi API fail | knowledge/[id]/page.tsx, ... | 🟠 HIGH |
| 8 | `/admin/manufacturing` | Permission gate stub — TODO wire | manufacturing/page.tsx:109 | 🟠 HIGH |
| 9 | 5 trang manufacturing | TODO inline (recalc, approve nút chưa hoạt động) | manufacturing/{cost, mrp, maintenance, stock-movements} | 🟡 MEDIUM |
| 10 | 143 trang (70%) | Thiếu search box trên list pages | List pages | 🟡 MEDIUM |

---

## Trang còn dùng MOCK data

| Trang | Mock pattern | File:line |
|-------|-------------|-----------|
| Manufacturing Dashboard | `MOCK_KPI`, `MOCK_LINES_INITIAL`, `MOCK_ALERTS`, `MOCK_MOS`, `MOCK_MRP_SHORTAGE` | manufacturing/page.tsx:38–86 |
| Manufacturing Cost | `const marginAvg = 38; // mock` | manufacturing/cost/page.tsx:29 |
| Manufacturing Stock Movements | `// mock data (TODO: replace with API ...)` | manufacturing/stock-movements/page.tsx:147 |
| Manufacturing Maintenance | `// mock data (TODO: GET /api/manufacturing/maintenance)` | manufacturing/maintenance/page.tsx:246 |
| Finance MISA Import | `function mockPreviewRows()` — Phase 1 mock | finance/misa-import/page.tsx:150–180 |

---

## 58 trang chưa filter theo chi nhánh

> ⚠️ Lưu ý cho Opus MAX: **KHÔNG fix mù 58 trang.** Phải phân loại 2 nhóm:
>
> 1. **Cần filter CN** (data theo chi nhánh): orders, customers, inventory, cashbook, reports, lms/students, hr-attendance, ...
> 2. **Không cần filter CN** (config toàn hệ thống): branches/, categories/, settings/, products catalog, suppliers, ...

Danh sách rút gọn:
- `/admin/ads/` (3 trang)
- `/admin/assets/` (2 trang)
- `/admin/branches/` (2 trang) — config chung, KHÔNG cần filter
- `/admin/campaigns`, `/admin/care-reminders`
- `/admin/catalog/` (3 trang) — config chung
- `/admin/categories` — config chung
- ...38 trang khác

→ Opus MAX cần audit business rule mỗi trang trước khi đề xuất fix.

---

## 35 trang vi phạm Crystal Glass

| Trang | Màu sai | File:line |
|-------|--------|-----------|
| /admin/customers | `badge-purple` | customers/page.tsx:17 |
| /admin/shipments | `indigo`, `purple` | shipments/page.tsx |
| /admin/payments | `bg-indigo` | payments/page.tsx |
| /admin/online-orders | `text-indigo` | online-orders/page.tsx |
| /admin/warehouses | `indigo-*` classes | warehouses/page.tsx, warehouses/[id]/page.tsx |
| ...30 trang khác | Tương tự | — |

→ Cần đổi sang token Crystal Glass (matcha #4CAF50, terracotta, tea gold #D4A373).

---

## 15 TODO/FIXME/HACK comments inline

| Comment | File:line | Ưu tiên |
|---------|-----------|--------|
| `// TODO: replace with GET /api/manufacturing/line-status` | manufacturing/page.tsx:49 | CRITICAL |
| `// TODO: replace with GET /api/manufacturing/haccp-alerts` | manufacturing/page.tsx:57 | CRITICAL |
| `// TODO: replace with GET /api/manufacturing/orders?status=in_progress` | manufacturing/page.tsx:64 | HIGH |
| `// TODO: wire to actual permission check` | manufacturing/page.tsx:109 | HIGH |
| `// TODO: replace with GET /api/manufacturing/mrp/runs` | manufacturing/mrp/page.tsx:28 | HIGH |
| `// TODO: replace with GET /api/manufacturing/cost-records?month=2026-04` | manufacturing/cost/page.tsx:29 | HIGH |
| `// TODO: replace with useSWR('/api/manufacturing/stock-movements...')` | manufacturing/stock-movements/page.tsx:147 | HIGH |
| `// TODO: replace with useSWR('/api/manufacturing/maintenance')` | manufacturing/maintenance/page.tsx:246 | HIGH |
| ...7 TODO khác | manufacturing/{mrp, cost, stock-movements, maintenance} | Mixed |

---

## Đề xuất ưu tiên cho Opus MAX QA

### Wave A — CRITICAL fix trước pilot HCM 6/5

1. **Fix branch filter** — chọn 8-10 trang cần thiết nhất (orders, inventory, cashbook, reports), apply pattern fix giống commit `f78c325` (sync activeBranchId mount-only)
2. **Wire 5 trang manufacturing** với API thật (Opus CEO ERP đã có module, FE chỉ wire fetch)
3. **Permission gate** cho 30 trang nhạy cảm (financial, HR, manufacturing recipe)

### Wave B — sau pilot HCM (post-11/5)

4. **Crystal Glass sweep** 35 trang vi phạm — defer cho C9 UX/UI batch
5. **Loading + error handling** 30 trang — pattern `<LoadingSkeleton />` + toast
6. **Search box** rollout 100 list pages — pattern reuse từ /admin/customers

### Wave C — không gấp

7. **Permission gate** rollout 150 trang còn lại — wave nhỏ theo module
8. **Audit data leak** chính xác từng trang (cần verify với Letri trang nào CẦN filter CN)

---

## File reference

- Lessons branch filter bug: `docs/lessons-learned/architecture/2026-05-02-08-wrong-branch-naming-mixed-scope.md`
- Fix pattern reference: commit `f78c325` (sync activeBranchId mount-only)
- Memory rule UX QA gap: `feedback_c8_qa_gap_ux_navigation.md`
- Memory rule Crystal Glass: `feedback_ui_wecha_crystal_glass.md`

---

**End audit** — chạy bởi Explore agent (Haiku 4.5), tổng 14 tool calls, 80s. Báo cáo tin cậy ở mức "định hướng fix" — Opus MAX QA cần verify từng case trước khi assign worker.
