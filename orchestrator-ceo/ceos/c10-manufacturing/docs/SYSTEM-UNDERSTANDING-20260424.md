# SYSTEM UNDERSTANDING — Hệ Sản Xuất Wecha (C10 Wave B.3 Discovery Step 1)

**Owner**: C10 MANUFACTURING (Opus 4.7 orchestrate, không code)
**Ngày**: 2026-04-24
**Brief**: `BRIEF-20260424-WAVE-B3-FNB-DISCOVERY.md`
**Status**: Bước 1 — ĐỌC xong · Chờ Opus review trước Bước 3

---

## 1. Tóm tắt 5 dòng (cho Opus review nhanh)

1. **Wave A + B.1 + B.2 + B.2.b ĐÃ XONG** (Migration 0042 + 8 bảng, sidebar 22 items, 15 FE page, Wizard 4 bước đầy đủ).
2. **Wave B.3 còn 11 trang** chưa có (Dashboard upgrade + 10 route mới) — đây là scope C10 đang discovery.
3. **Security zone đã thiết lập**: Kho NVL bảo mật + supplier masking cho role không có permission `manufacturing.suppliers.view`.
4. **V3 Tea Garden tokens sẵn**: `TEA #6b8e4e` / `TEA_DK #4a6b35` / `CLAY #c77b5a` + 6 primitives reusable trong `components/ui/tea-garden/`.
5. **Rủi ro chính**: Hệ đang live trên branch `feat/c1-v3-pos-landing` HEAD `fdb1c4f`, phải code THÊM (additive only) — tuyệt đối không sửa 15 trang hiện có trừ bug.

---

## 2. BE Modules đã có

| Module | Path | Dòng | Note |
|--------|------|------|------|
| manufacturing | `apps/api/src/modules/manufacturing/` | ~773 (3 file) | Core CRUD — orders, BOM, QC, maintenance, waste, batches, equipment |
| manufacturing-warehouse | `apps/api/src/modules/manufacturing-warehouse/` | ~? (3 file) | Wave A — phân loại warehouseType FACTORY_RAW/WIP/FINISHED |
| inventory | `apps/api/src/modules/inventory/` | 542 | Kho chung (không tách nhà máy) |
| inventory-rules | `apps/api/src/modules/inventory-rules/` | 320 | Luật min/max/safety |
| stock-documents | `apps/api/src/modules/stock-documents/` | 894 | Phiếu nhập/xuất/chuyển kho (chung, chưa tách SX) |

**Thiếu cho Wave B.3**: 
- ❌ `schedule` (lịch trình máy/ca)
- ❌ `consumption` (định mức tiêu hao theo lô thực tế)
- ❌ `sop` (SOP + Video quy trình)
- ❌ `rnd` (R&D công thức mới — sandbox BOM)
- ❌ `wip-inventory` (tồn bán thành phẩm riêng)
- ❌ `mrp` (tính nhu cầu NVL)
- ❌ `stock-movements-sx` (phiếu nhập/xuất sản xuất — có thể reuse stock-documents?)
- ❌ `maintenance-cmms` (module riêng, hiện chỉ có schedule stub)
- ❌ `shifts-crew` (tổ A/B/C/R&D)
- ❌ `cost` (giá thành SX — breakdown NVL/nhân công/khấu hao/điện nước)

---

## 3. BE Schema đã có (Manufacturing scope)

| File | Dòng | Tables (suy từ Wave A migration 0042) |
|------|------|--------------------------------------|
| `manufacturing.ts` | 98 | production_orders + liên quan core |
| `manufacturing-qc.ts` | 20 | qc_records stub |
| `manufacturing-maintenance.ts` | 20 | maintenance_schedules |
| `manufacturing-scrap.ts` | 15 | production_waste_logs stub |
| `manufacturing-shifts.ts` | 17 | manufacturing_shifts (tổ + ca) |
| `bom-daily-records.ts` | 18 | BOM định mức thực tế vs kế hoạch theo ngày |
| `haccp-checkpoints.ts` | 34 | haccp_checkpoints + haccp_measurements |
| `certificates.ts` | 27 | 4 loại: Thử nghiệm / Công bố / Giấy phép / Khác |
| `suppliers.ts` | 21 | Có column `zone` (factory/retail/both) |

**Export `schema/index.ts`** đã có: manufacturing, manufacturing-scrap, bom-daily-records, haccp-checkpoints, manufacturing-shifts.

**Thiếu export**: certificates, manufacturing-qc, manufacturing-maintenance, suppliers (cần verify).

**Thiếu schema HOÀN TOÀN cho Wave B.3**:
- ❌ `production_schedules` (lịch line × tổ × ca × ngày)
- ❌ `consumption_records` (tiêu hao lô thực tế — có thể dùng bom_daily_records?)
- ❌ `sops` + `sop_videos` + `sop_attachments`
- ❌ `rnd_formulas` (sandbox công thức mới — parent_bom_id, status DRAFT/TESTING/APPROVED)
- ❌ `wip_stock_snapshots` hoặc reuse stock_movements với type WIP
- ❌ `mrp_plans` + `mrp_plan_items`
- ❌ `cmms_work_orders` (WO bảo trì — khác production orders)
- ❌ `production_cost_records` (breakdown theo MO)

---

## 4. Migrations đã apply

| # | Tên | Nội dung |
|---|-----|---------|
| 0033 | lms_menus | — |
| 0034 | knowledge_permissions | — |
| 0035 | fb_ads_war_room_p1 | — |
| 0036 | knowledge_categories | — |
| 0037 | fix_password_hash_column_length | — |
| 0038 | media_library | MediaPicker reuse commit 74a79e7 |
| 0039 | ❌ skipped | (có thể bị xoá/conflict) |
| 0040 | ❌ skipped | (C5 payment_request?) |
| 0041 | ❌ skipped | — |
| 0042 | **manufacturing_warehouse_types** | ⭐ 8 bảng + suppliers.zone + sidebar 22 items + 10 permissions |

**Wave B.3 migration mới phải bắt đầu từ `0043`**. Rule migration coordination áp dụng.

---

## 5. FE Pages đã có (15 trang Manufacturing)

| Route | File | Dòng | Wave |
|-------|------|------|------|
| /admin/manufacturing | `page.tsx` | 233 | Wave A (stub) — **Wave B.3 upgrade** |
| /admin/manufacturing/orders | `orders/page.tsx` | 802 | Wave B.2 ✅ |
| /admin/manufacturing/orders/[id] | `orders/[id]/page.tsx` | 647 | Wave B.2 ✅ |
| /admin/manufacturing/planning | `planning/page.tsx` | 368 | Wave A |
| /admin/manufacturing/boms | `boms/page.tsx` | 264 | Wave A |
| /admin/manufacturing/boms/[id] | `boms/[id]/page.tsx` | 573 | Wave B.2 ✅ |
| /admin/manufacturing/qc | `qc/page.tsx` | 445 | Wave A |
| /admin/manufacturing/qc-documents | `qc-documents/page.tsx` | 656 | Wave A |
| /admin/manufacturing/haccp | `haccp/page.tsx` | 403 | **Wave B.1 ✅** |
| /admin/manufacturing/certificates | `certificates/page.tsx` | 324 | **Wave B.1 ✅** |
| /admin/manufacturing/warehouse/raw | `warehouse/raw/page.tsx` | 278 | **Wave B.1 ✅** (Kho NVL bảo mật 🔒) |
| /admin/manufacturing/batches | `batches/page.tsx` | 364 | Wave A |
| /admin/manufacturing/equipment | `equipment/page.tsx` | 338 | Wave A |
| /admin/manufacturing/waste | `waste/page.tsx` | 285 | Wave A |
| /admin/manufacturing/reports | `reports/page.tsx` | 361 | Wave A |

**Thiếu 11 route cho Wave B.3** (theo HANDOVER EOD):
- ❌ `/admin/manufacturing/schedule` — Lịch trình máy/ca
- ❌ `/admin/manufacturing/consumption` — Định mức tiêu hao
- ❌ `/admin/manufacturing/sop` — SOP & Video
- ❌ `/admin/manufacturing/rnd` — R&D công thức mới
- ❌ `/admin/manufacturing/warehouse/wip` — Tồn BTP
- ❌ `/admin/manufacturing/mrp` — MRP nhu cầu NVL
- ❌ `/admin/manufacturing/stock-movements` — Phiếu nhập/xuất SX
- ❌ `/admin/manufacturing/maintenance` — Bảo trì CMMS
- ❌ `/admin/manufacturing/shifts` — Ca / tổ SX
- ❌ `/admin/manufacturing/cost` — Giá thành SX
- **Upgrade** `/admin/manufacturing` dashboard (6 KPI + dây chuyền + HACCP alert + MRP widget + giá thành chart)

---

## 6. Components Manufacturing

| Component | Size | Note |
|-----------|------|------|
| `ProductionOrderWizard.tsx` | ~1,500 dòng (58KB) | ⭐ Wave B.2 + B.2.b — Wizard 4 bước (chọn SP → qty BOM → Gantt → Release MO+QR) |

Primitives V3 Tea Garden (`components/ui/tea-garden/`):
- 6 primitive (button, card, badge, input, etc.) — theo `README.md` wireframe

**Thiếu cho Wave B.3**:
- GanttScheduleBoard (lịch trình line × ca × tuần)
- ConsumptionVarianceTable (thực tế vs định mức)
- SOPVideoPlayer embedded
- RnDFormulaEditor (sandbox)
- WIPStockTile
- MRPPlanTable
- CMMSWorkOrderCard
- ShiftCrewRoster
- CostBreakdownChart (4 thành phần NVL/NC/KH/ĐN)

---

## 7. Docs C10 hiện có

| File | Dòng | Note |
|------|------|------|
| `BRIEF-20260424-WAVE-B3-FNB-DISCOVERY.md` | 220 | ⭐ Brief đang thực thi |
| `STATUS-BOM-MRP-SPRINT-20260424.md` | 140 | sprint BOM cũ — dời |
| `STATUS-CRUD-MANUFACTURING-20260424.md` | 92 | sprint CRUD cũ — superseded bởi Wave B.3 |
| `STATUS-CRUD-AUDIT-20260424.md` | 54 | audit tham khảo |

❌ Chưa có `REPORT-PRODUCTION-FULL-SPEC-20260424.md` (ref trong WAVE-MANUFACTURING deploy history) — có thể C10 session khác đã tạo ở chỗ khác hoặc chưa.

---

## 8. Wireframe V3 Tea Garden đã có (7 HTML + 8 JSX)

`wiki/UI_INFO/design_handoff_sx/`:

### HTML references (hi-fi prototype)
1. `Dashboard San Xuat V3.html` — Dashboard 6 KPI + dây chuyền + HACCP sidebar
2. `Lenh San Xuat V3.html` — Production Order list
3. `San Xuat 7 Man V3.html` — multi-screen overview
4. `Wizard Tao Lenh SX V3.html` — Wizard step 1+2
5. `Wizard B3 Gantt V3.html` — Wizard step 3 Gantt
6. `Wizard B4 Xac Nhan V3.html` — Wizard step 4 Release

### JSX implementations
7. `v3-mfg-dashboard.jsx` — Dashboard component (23KB)
8. `v3-mfg-orders.jsx` — Orders list (24KB)
9. `v3-mo-wizard.jsx` — MO Wizard main (19KB)
10. `v3-mo-wizard-step3.jsx` — Gantt (23KB)
11. `v3-mo-wizard-step4.jsx` — Release (16KB)
12. `v3-sx-all.jsx` — mega component 55KB
13. `design-canvas.jsx` — design playground 31KB
14. `v3-common.jsx` — shared primitives

**Đã có** wireframe Dashboard + Orders + Wizard 4 bước. 
**Chưa có wireframe** cho 10 route mới (Schedule / Consumption / SOP / RnD / WIP / MRP / Stock-Movements / Maintenance / Shifts / Cost) — **Bước 5 sẽ cần tạo**.

---

## 9. Liên kết module khác (dependency map)

| Manufacturing cần | Module cung cấp | Dùng cho |
|-------------------|----------------|---------|
| Products | `modules/products` | Sản phẩm cuối cùng SX ra |
| BOM multi-level | `manufacturing/boms` + `bom-daily-records` | Định mức NVL |
| Inventory / warehouses | `modules/inventory` + `manufacturing-warehouse` | Tồn kho NVL, WIP, TP |
| Suppliers (mask) | `modules/suppliers` (`zone=factory`) | MRP + đánh giá NCC |
| Branches | `modules/branches` | Chi nhánh nội bộ nhận SP |
| QC + HACCP + Certificates | `manufacturing/qc` + `haccp` + `certificates` | Kiểm soát chất lượng |
| Media Library | `modules/media` (commit 74a79e7) | Upload SOP video, certificate PDF, evidence ảnh |
| Permissions RBAC | `common/permissions` (10 perm `manufacturing.*`) | Security zone factory vs retail |
| Workflow | `modules/workflow-engine` | Approval duyệt SX / R&D |
| N8N webhook | C11 | Alert Zalo HSD + margin + QC fail |

---

## 10. Rủi ro + lưu ý (cho Opus review)

### Rủi ro chạm trang đang live
Hệ đang live trên branch `feat/c1-v3-pos-landing` (HEAD `fdb1c4f`). 15 trang manufacturing hiện có đã deploy production. **C10 PHẢI code thêm** (trang mới / route mới), KHÔNG sửa 15 trang cũ trừ khi có bug Letri báo + có file `.old.tsx` backup.

### Migration số
0036-0042 đã used. **0043 trở đi** cho Wave B.3. Cần coordination với C5 HRM (có migration payment_request số 0040 conflict cần rename — per HANDOVER EOD).

### Branch strategy
Từ `feat/c1-v3-pos-landing` tạo branch con `feat/c10-wave-b3-<feature>` mỗi trang. Commit nhỏ (≤300 dòng/commit).

### Security zone
Mọi route mới phải check role. Kho NVL bảo mật (`warehouse/raw` + `warehouse/wip` + `mrp` liên quan NCC) = mask suppliers nếu user không có `manufacturing.suppliers.view`.

### Mapping 22 sidebar items → routes
Sidebar structure có **22 items** nhưng Wave B.3 HANDOVER EOD chỉ đề cập **11 trang còn lại + upgrade dashboard**. Có **gap giữa sidebar 22 items vs 11 trang** — Bước 3 Gap Analysis phải làm rõ. Tôi sẽ list ra:

| # | Sidebar item | Route đã có? | Cần Wave B.3? |
|---|--------------|--------------|---------------|
| 1 | Dashboard SX | ✅ stub | 🔴 **UPGRADE** (6 KPI + dây chuyền) |
| 2 | Lệnh sản xuất | ✅ (Wave B.2) | — |
| 3 | Kế hoạch SX | ✅ (Wave A stub) | ⚠️ có thể upgrade |
| 4 | Lịch trình máy/ca | ❌ | 🔴 **MỚI** `/schedule` |
| 5 | Công thức (BOM) | ✅ | — |
| 6 | Định mức tiêu hao | ❌ | 🔴 **MỚI** `/consumption` |
| 7 | SOP & Video | ❌ | 🔴 **MỚI** `/sop` |
| 8 | R&D công thức | ❌ | 🔴 **MỚI** `/rnd` |
| 9 | Kho NVL 🔒 | ✅ (Wave B.1) | — |
| 10 | Tồn WIP | ❌ | 🔴 **MỚI** `/warehouse/wip` |
| 11 | MRP | ❌ | 🔴 **MỚI** `/mrp` |
| 12 | Phiếu nhập/xuất SX | ❌ | 🔴 **MỚI** `/stock-movements` |
| 13 | QC — Chất lượng | ✅ | — |
| 14 | HACCP | ✅ (Wave B.1) | — |
| 15 | Hồ sơ chứng nhận | ✅ (certificates + qc-documents) | — (verify không trùng) |
| 16 | Truy xuất lô | ✅ (batches) | ⚠️ có thể upgrade QR |
| 17 | Máy móc thiết bị | ✅ | — |
| 18 | Bảo trì CMMS | ❌ | 🔴 **MỚI** `/maintenance` |
| 19 | Ca / tổ SX | ❌ | 🔴 **MỚI** `/shifts` |
| 20 | Hao hụt | ✅ | — |
| 21 | Giá thành SX | ❌ | 🔴 **MỚI** `/cost` |
| 22 | Báo cáo SX | ✅ | — |

Tổng: **1 upgrade (Dashboard) + 10 trang mới** = đúng với HANDOVER EOD.

---

## 11. Đối chiếu nhanh 13 mục tiêu Letri ↔ hệ hiện tại (cho Bước 3 Gap Analysis)

| # | Mục tiêu | Module mapping | Gap? |
|---|---------|---------------|------|
| 1 | Sản xuất đúng quy trình + NVL kịp thời | MRP + BOM + SOP | 🔴 MRP + SOP còn thiếu |
| 2 | Giao hàng đúng hạn | Production Orders có, nhưng **không có delivery schedule + OTD rate** | 🔴 thiếu "Lịch giao hàng" |
| 3 | Tồn kho đúng mức | Inventory + inventory-rules | ✅ có |
| 4 | Tận dụng khấu hao tài sản | Equipment + OEE metric | ⚠️ equipment có nhưng chưa có OEE calculation |
| 5 | Quản lý hao hụt | Waste logs (Wave A) | ✅ có |
| 6 | Bảo mật kho NVL + NCC | Wave B.1 ✅ | ✅ |
| 7 | Tiến độ đơn hàng đang ở đâu | Orders pipeline (Wave B.2) | ✅ |
| 8 | NCC đánh giá + giá + số lượng | Suppliers có schema nhưng **chưa có scorecard + price history** | 🔴 **thiếu Supplier Scorecard** |
| 9 | Phân loại khách: nội bộ/đại lý/OEM | ❌ hiện không có customer segmentation nhà máy | 🔴 **thiếu Customer B2B module** |
| 10 | Nhận đơn 3 kênh (chi nhánh/đại lý/OEM) | ❌ hiện Production Orders là **lệnh nội bộ** không phải đơn khách | 🔴 **thiếu Sales Order Manufacturing (SO-MFG)** — tách với MO |
| 11 | Lịch giao hàng + OTD | ❌ | 🔴 **thiếu Delivery Schedule** |
| 12 | Đánh giá sai sót hư hỏng | QC + waste | ⚠️ cần thêm return/defect tracking |
| 13 | Sản lượng tuần/tháng/quý/năm | Reports | ⚠️ cần verify có đủ analytics |

**Phát hiện quan trọng cho Bước 3 Gap Analysis**:
- Sidebar 22 items **KHÔNG phủ** mục tiêu 9, 10, 11 (B2B customer + Sales Order + Delivery Schedule).
- Đây là feature **thương mại nhà máy** cần đề xuất thêm ngoài Wave B.3 scope hiện tại.
- Có thể là Wave B.4 hoặc bổ sung vào Wave B.3.

---

## 12. Câu hỏi mở cho Opus review

1. **Wave B.3 scope = 11 trang hay 11 + customer B2B/SO/Delivery?** Nếu thêm → ~15 trang, migration chắc phải chia nhỏ hơn (0043-0055).
2. **SOP + Video**: Media Library hỗ trợ upload MP4 chưa, hay cần tách storage video (S3 CDN)?
3. **R&D công thức**: sandbox hay tạo BOM version mới (is_current_version=false status DRAFT)?
4. **MRP**: chạy batch hay on-demand? Endpoint trigger manual OK cho Phase 1?
5. **Giá thành SX**: tính theo MO (actual) hay chuẩn (standard)? Breakdown 4 thành phần (NVL/Nhân công/Khấu hao/Điện nước) — data điện nước/khấu hao lấy từ đâu?
6. **Wave B.3 thứ tự ưu tiên P0**: mình đề xuất Dashboard upgrade + MRP + Cost trước (giúp Letri thấy value ngay), các trang CRUD (SOP/RnD/Shifts) sau.

---

## 13. Kế hoạch bước kế tiếp (chờ Opus phê duyệt)

- **Bước 2**: Ghi TASK_LOG `[C10→OPUS] [KẾT_QUẢ] [ID: C10-WAVE-B3-STEP1]` — ĐANG LÀM
- **Bước 3**: Gap Analysis file `GAP-ANALYSIS-FNB-20260424.md` (sau khi Opus duyệt understanding)
- **Bước 4**: Plan Wave B.3 `PLAN-WAVE-B3-20260424.md` — chi tiết 11 trang (+customer B2B nếu duyệt)
- **Bước 5**: Wireframe ASCII/HTML cho 10 trang mới (7 HTML + 8 JSX cũ chưa cover route mới)
- **Bước 6**: Code — dispatch 2-3 Sonnet worker song song, mỗi worker 3-4 trang

---

*C10 session Opus 4.7 — 2026-04-24 — Token ~8k Opus dùng cho audit + compile understanding*
