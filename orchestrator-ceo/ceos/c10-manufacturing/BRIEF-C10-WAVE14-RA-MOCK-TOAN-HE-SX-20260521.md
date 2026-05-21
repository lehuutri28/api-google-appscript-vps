# 🔴 BRIEF C10 — WAVE 14: RÀ MOCK DATA TOÀN HỆ SẢN XUẤT

**Ngày**: 21/5/2026 15:00
**Trigger**: Letri screenshot Dashboard SX `/admin/manufacturing` — TOÀN số liệu bịa (Sản lượng 1.842/2.420, OEE 84.2%, Line 1 Syrup đào Piura 92°C pH 3.8, 3 cảnh báo HACCP Lot SYR-2603-041, Bồn ủ trà số 2, Hương đào PN-7)
**Mức**: 🔴 P0 — Letri thấy NGAY trên Dashboard
**CEO ERP audit**: 15 file × 47 mock points (chi tiết bên dưới)

---

## ⚠️ THỨ TỰ ƯU TIÊN C10 (cập nhật)

1. **Wave 12 fix 7 P0 SX** (DUYET 14:35) — đang chạy
2. **Wave 14 RÀ MOCK toàn SX** (file này) — SAU Wave 12, ưu tiên hơn Wave 13 wire attachment
3. **Wave 13 wire Attachment** — sau Wave 14
4. **Wave 15 Procurement (C17)** — DEFER

---

## 📋 15 FILE VI PHẠM — Phân loại 3 mức

### 🔴 CẤP 1 — Dashboard + cốt lõi (Letri thấy ngay)

| # | File | Mock data | Wire BE? |
|---|---|---|---|
| 1 | `manufacturing/page.tsx` Dashboard SX | **8 MOCK const** (KPI 1842/2420 + 4 LINES "Syrup đào Piura"/"Trà lài Tân Cương"/"Bột matcha"/"chai 1L" + 3 ALERTS Lot SYR-2603-041 + 3 MOs + MRP_SHORTAGE + 2 PENDING_LOTS + 2 MAINTENANCE) | ❌ KHÔNG có apiFetch |
| 2 | `schedule/page.tsx` | `LINES` + `MOCK` fallback | ⚠️ Có apiFetch nhưng MOCK fallback |
| 3 | `warehouse/wip/page.tsx` | Hardcoded WIP items 92°C/37°C/42°C | ❌ |

### 🟡 CẤP 2 — Trung bình

| # | File | Mock data | Wire BE? |
|---|---|---|---|
| 4 | `planning/page.tsx` | `MOCK_FORECAST` + `MOCK_WEEK_ORDERS` | ⚠️ MOCK fallback |
| 5 | `mrp/page.tsx` | `MOCK_RUNS` + `MOCK_ITEMS` (TODO comment) | ❌ KHÔNG |
| 6 | `cost/page.tsx` | `MOCK_COSTS` + `marginAvg = 38 // mock` | ❌ KHÔNG |
| 7 | `batches/page.tsx` | `MOCK_BATCHES` + `MOCK_DETAIL` | ⚠️ MOCK fallback |
| 8 | `orders/page.tsx` | `LINES` const (minor) | ✅ Mostly OK |

### 🟢 CẤP 3 — Phụ trợ

| # | File | Mock data |
|---|---|---|
| 9 | `qc/page.tsx` | Hardcoded QC batch |
| 10 | `equipment/page.tsx` | `MOCK_EQUIPMENT` |
| 11 | `stock-movements/page.tsx` | `MOCK_MOVEMENTS` (TODO) |
| 12 | `waste/page.tsx` | `MOCK_WASTE` fallback |
| 13 | `planning-remaining/page.tsx` | `MOCK_UNSCHEDULED` + `MOCK_KPI` |
| 14 | `maintenance/page.tsx` | Có apiFetch |
| 15 | `reports/page.tsx` | MOCK usage |

---

## 🎯 SCOPE — 3 WORKER PARALLEL

### Worker W-DASHBOARD (CẤP 1, ~40K, 90p) ⭐ ƯU TIÊN

**File**: `apps/web/src/app/(dashboard)/admin/manufacturing/page.tsx`

**Việc**:
1. **XOÁ HẾT 8 MOCK const** (lines 38-86): MOCK_KPI / MOCK_LINES_INITIAL / MOCK_ALERTS / MOCK_MOS / MOCK_MRP_SHORTAGE / MOCK_PENDING_LOTS / MOCK_MAINTENANCE
2. **Wire 7 endpoint BE** (verify trước, bổ sung nếu chưa có):
   ```typescript
   const branch_id = useBranchContext();
   const today = format(new Date(), 'yyyy-MM-dd');
   
   useEffect(() => {
     Promise.all([
       apiFetch(`/api/manufacturing/dashboard/kpi?branch_id=${branch_id}&date=${today}`),
       apiFetch(`/api/manufacturing/dashboard/lines?branch_id=${branch_id}`),
       apiFetch(`/api/manufacturing/haccp/alerts?branch_id=${branch_id}&status=active`),
       apiFetch(`/api/manufacturing/orders?status=in_progress&branch_id=${branch_id}`),
       apiFetch(`/api/manufacturing/mrp/shortage?branch_id=${branch_id}`),
       apiFetch(`/api/manufacturing/batches?status=pending_publish&branch_id=${branch_id}`),
       apiFetch(`/api/manufacturing/maintenance?status=scheduled&within_days=7`),
     ]).then(([kpi, lines, alerts, mos, shortage, pending, maintenance]) => {
       setKpi(kpi.data);
       setLines(lines.data || []);
       // ...
     }).catch(e => {
       setError(e.message);
       setKpi(null);  // hiện EmptyState/Skeleton thay vì mock
     });
   }, [branch_id]);
   ```
3. **Loading state**: Skeleton có shimmer matcha cho 6 KPI cards + 4 lines + 3 alerts
4. **EmptyState từng widget**:
   - KPI = null → "Chưa có dữ liệu sản xuất hôm nay"
   - Lines = [] → "Chưa có lệnh sản xuất đang chạy"
   - Alerts = [] → "Không có cảnh báo HACCP"
   - MOs = [] → "Chưa có lệnh SX đang chạy"
   - Shortage = [] → "Tất cả NVL đủ tồn kho"
5. **KHÔNG hardcode** tên SP / nhiệt độ / pH / số lượng

**Acceptance**:
- Mở `/admin/manufacturing` → KHÔNG còn 1.842 / 2.420 / 84.2% / Syrup đào Piura / SYR-2603-041 BỊA
- Nếu DB rỗng → EmptyState từng widget
- Nếu DB có data → hiển thị THẬT (lấy từ tenant Vua An Toàn branch hiện chọn)

### Worker W-CORE (CẤP 1+2, ~50K, 120p)

**5 file**: schedule + wip + planning + mrp + cost

**Việc**:
1. **`schedule/page.tsx`**:
   - XOÁ `LINES` + `MOCK` fallback → fetch `/api/manufacturing/schedule?branch_id=X&date=Y`
   - Loading → Skeleton calendar
   - Empty → EmptyState "Chưa có lịch sản xuất tuần này"

2. **`warehouse/wip/page.tsx`**:
   - XOÁ hardcoded "Syrup đào 1L 92°C", "Trà lài 100g 37°C"...
   - Fetch `/api/manufacturing/wip?branch_id=X`
   - Nếu temp > HACCP CCP-3 (≤40°C) → highlight đỏ + alert

3. **`planning/page.tsx`**:
   - XOÁ MOCK_FORECAST + MOCK_WEEK_ORDERS
   - Fetch `/api/manufacturing/planning/forecast` + `/planning/week-orders`
   - Empty → EmptyState

4. **`mrp/page.tsx`**:
   - XOÁ MOCK_RUNS + MOCK_ITEMS (xoá luôn TODO comments)
   - Fetch `/api/manufacturing/mrp/runs` + `/mrp/runs/:id/items`
   - Nút "Chạy MRP" → POST `/api/manufacturing/mrp/run` thật (KHÔNG setTimeout fake)
   - Loading → Spinner "Đang phân tích..."

5. **`cost/page.tsx`**:
   - XOÁ MOCK_COSTS + marginAvg
   - Fetch `/api/manufacturing/cost-records?month=YYYY-MM`
   - Tính marginAvg từ data thật (sum / count)
   - Empty → "Chưa có chi phí SX tháng này"

### Worker W-SUPPORT (CẤP 2+3, ~50K, 120p)

**7 file**: batches + orders/LINES + qc + equipment + stock-movements + waste + planning-remaining + maintenance + reports

**Việc** (pattern giống nhau):
- XOÁ MOCK const + MOCK fallback
- Wire endpoint BE (verify đã có hoặc spawn bổ sung BE stub)
- Skeleton loading + EmptyState
- KHÔNG silent fallback to MOCK on error (toast error rõ ràng + setData([]))

Endpoint cần verify (grep trước):
```bash
cd apps/api/src/modules/manufacturing
grep -rE "@(Get|Post)" -- 'manufacturing*'
```

Endpoint nào BE chưa có → stub trả `[]` (giống pattern C4 Wave 12 W-FIX-COA).

---

## 📋 LIÊN KẾT TOÀN HỆ — Cross-module data

C10 phải đảm bảo data Manufacturing LINK đúng với các module khác:

| Module gốc | Dùng cho | Endpoint |
|---|---|---|
| **C1 Commerce** — `products` | Lệnh SX chọn SP từ catalog (filter `product_type=finished_goods`) | `/api/products?is_for_purchase=true&product_type=finished_goods` |
| **C10 Manufacturing** — `boms` | Lệnh SX phát hành → BOM define NVL cần | `/api/manufacturing/boms?product_id=X` |
| **C10/C1** — `branch_inventory` | MRP check shortage so với tồn kho hiện tại | `/api/inventory/branch?branch_id=X&product_id=Y` |
| **C9 HR** — `hr_employees` | Phân ca, gán NV vào line | `/api/hr/employees?role=production_worker` |
| **C4 Finance** — `cost_records` | Tính giá thành SX (NVL + nhân công + khấu hao) | `/api/finance/cost-records?period=X` |

→ C10 KHÔNG copy data từ C khác — luôn fetch qua API (rule bounded context).

---

## 🎨 UI REFERENCE

**Style hiện tại**: Dark glass theme (matcha border + tea-gold accent) — như ảnh Letri screenshot. **GIỮ NGUYÊN STYLE** chỉ thay data.

**Component reuse**: 
- `<SkeletonTable>` / `<SkeletonCard>` — đã có
- `<EmptyState>` — đã có (rule `feedback_fallback_data_mau_must_be_obvious` — fallback PHẢI obvious + disable action)
- `<KpiCard>` — đã có pattern Crystal Glass

**KHÔNG được dùng**:
- `<input type="date">` native (rule cấm — dùng shadcn Calendar)
- Bg-fixed (vỡ mobile)
- Indigo / purple (vi phạm brand)

---

## 📋 CONSTRAINTS

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — KHÔNG `git add .`
3. `pnpm tsc --noEmit -p apps/web` PASS API + Web
4. KHÔNG `git push` — CEO ERP gộp Batch 2.6 deploy
5. Verify BE endpoint khớp FE (rule `feedback_verify_be_deploy_with_fe`)
6. Skeleton + EmptyState pattern (rule `feedback_no_hardcode_mock_data_in_production`)
7. Mỗi worker token ≤ 50K
8. KHÔNG audit BUG khác — Wave 14 này CHỈ fix mock data 15 file
9. Báo TASK-LOG-20260521.md entry mỗi worker DONE

---

## ✅ ACCEPTANCE TOÀN WAVE 14

### Grep verify (CEO ERP sẽ chạy)

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system

# Mock const = 0 match toàn manufacturing
grep -rEn "const [A-Z_]+_(DATA|MOCK|SAMPLE|FAKE|DUMMY|DEMO)\s*=\s*\[" apps/web/src/app/\(dashboard\)/admin/manufacturing/ --include="*.tsx" --exclude="*.bak"
# → 0 match

# Hardcoded SP names = 0
grep -rEn "Syrup đào Piura|Trà lài Tân Cương|Bột matcha premium|Hương đào PN-7|SYR-2603|Bồn ủ trà" apps/web/src/app/\(dashboard\)/admin/manufacturing/ --include="*.tsx" --exclude="*.bak"
# → 0 match

# Pattern wire BE: useEffect + apiFetch + Skeleton + EmptyState
grep -cE "useEffect|apiFetch|Skeleton|EmptyState" apps/web/src/app/\(dashboard\)/admin/manufacturing/page.tsx
# → ≥ 4 match
```

### Test browser (Phase D sau)

- Mở `/admin/manufacturing` → KHÔNG còn số bịa
- Nếu DB rỗng → EmptyState từng widget (KHÔNG còn 4 lines bịa)
- Tạo Lệnh SX TEST → hiện trong widget "Lệnh SX đang chạy" thật
- Tạo Lot HACCP TEST → hiện trong "Cảnh báo HACCP" thật

---

## ⏰ TIMELINE

| Phase | Worker | ETA | Token |
|---|---|---|---|
| 14.A — Dashboard cốt lõi | W-DASHBOARD | 90p | 40K |
| 14.B — Core 5 file | W-CORE | 120p | 50K |
| 14.C — Support 7 file | W-SUPPORT | 120p | 50K |
| **TỔNG** | 3 worker parallel | **~2h wall-clock** | **140K** |

---

## 🔗 Sau Wave 14 — Wave 15 wire BE thật

Sau khi Wave 14 xong (FE wire endpoint sạch), **Wave 15** sẽ:
1. BE bổ sung endpoint còn thiếu (vd `/manufacturing/dashboard/kpi`, `/manufacturing/dashboard/lines`...)
2. Aggregate data từ nhiều bảng (manufacturing_orders + bom + branch_inventory + qc_records + haccp_logs)
3. Real-time update qua WebSocket cho Dashboard (Letri yêu cầu "Refresh 15s" trong screenshot)

→ Tách Wave 15 vì BE aggregate phức tạp hơn.

---

## 📞 BÁO CEO ERP

C10 báo TASK-LOG-20260521.md sau mỗi worker DONE:
- `[HHMM] WAVE 14.A W-DASHBOARD DONE — Dashboard SX wire 7 endpoint + skeleton + emptystate`
- `[HHMM] WAVE 14.B W-CORE DONE — schedule/wip/planning/mrp/cost wire BE`
- `[HHMM] WAVE 14.C W-SUPPORT DONE — 7 file phụ trợ wire BE`

CEO ERP gộp Batch 2.6 deploy sau cả 3 worker xong + tsc PASS.

---

— CEO ERP, 21/5/2026 15:00 sau Letri screenshot Dashboard SX bịa
