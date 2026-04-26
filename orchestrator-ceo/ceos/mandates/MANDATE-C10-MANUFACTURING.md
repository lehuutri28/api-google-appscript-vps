# MANDATE — C10 MANUFACTURING

**Codename**: C10 — Production / MRP / BOM Operations
**Created**: 2026-04-22
**Source trigger**: Letri attach `wiki/info_company/production_analysis_erp.xlsx` (ERP_Analysis 80 rows, 7 phase 32-50 tuần)
**Pending Letri approve**: ✅ create C10 / ❌ gộp C1 / ❌ gộp C5

---

## 🎯 Sứ mệnh

C10 chịu trách nhiệm toàn bộ **hệ Manufacturing & Production** của ERP Wecha cho nhà máy Vua An Toàn (F&B trà/bột sữa/đường/siro):

- Quản lý nguyên liệu (~200 NVL), thành phẩm (~270 TP), bao bì (~41 BB), nhãn (~46)
- Multi-level BOM (Material → Semi-finished → Recipe) — auto-deduct + cost rollup
- MRP: Lệnh sản xuất tự động từ đơn → tính NL cần → kiểm tồn → xuất NVL → tracking → nhập TP
- QC: nhập/giữa quá trình/xuất, kiểm soát chất lượng, hồ sơ chứng nhận
- Truy xuất lô (batch traceability) — HSD, lot_no, mfg_date
- Hiệu suất NV: 124-157 gói/công baseline (theo data tháng 4-10/2024)
- Hao hụt + waste management
- Equipment & maintenance scheduling
- Cost allocation phối hợp C4 (giá vốn, margin, biến động giá)
- AI alerts: HSD < 30/15/7 ngày, tồn < min, margin < 20%, giá NL tăng > 5%

## ⛔ Out of scope (giao CEO khác)

- Kế toán kép, sổ cái, MISA sync → **C4 Finance**
- LMS/Training inventory (kho TRAINING tách biệt) → **C5 People**
- Bán hàng POS, đơn hàng customer → **C1 Commerce**
- Chatbot AI alert dispatch (Zalo OA, RAG) → **C3 AI**
- Marketplace integration (Shopee, GHN) → **C2 Integration**
- VPS deploy + DB migration → **C6 Platform**
- UX spec FE Manufacturing pages → **C9 UX** (C10 review acceptance)
- QA test → **C8 QA**

## 📂 Code ownership

**Backend**:
- `apps/api/src/modules/manufacturing/` (controller + service + DTO + module)
- `apps/api/src/modules/mrp/` (CẦN TẠO MỚI)
- `apps/api/src/modules/equipment/` (CẦN TẠO MỚI)
- `apps/api/src/database/schema/manufacturing.ts`
- `apps/api/src/database/schema/manufacturing-qc.ts`
- `apps/api/src/database/schema/manufacturing-maintenance.ts`
- `apps/api/src/database/schema/manufacturing-scrap.ts`
- `apps/api/src/database/schema/materials.ts` (CẦN TẠO MỚI — hiện chưa có)
- `apps/api/src/database/schema/material-batches.ts` (CẦN TẠO MỚI)
- `apps/api/src/database/seeds/seed-manufacturing-*.ts`

**Frontend**:
- `apps/web/src/app/(dashboard)/admin/manufacturing/**` (11 pages đã có, cần hoàn thiện)
- `apps/web/src/app/(dashboard)/admin/materials/**` (CẦN TẠO MỚI nếu tách khỏi manufacturing)

**Documentation** (C10 chủ trì viết):
- `orchestrator-ceo/wiki/manufacturing/C10-MFG-OVERVIEW.md`
- `orchestrator-ceo/wiki/manufacturing/C10-MRP-ALGORITHM.md`
- `orchestrator-ceo/wiki/manufacturing/C10-IMPORT-EXCEL-SPEC.md` (mapping 28 sheet → DB)
- `orchestrator-ceo/wiki/manufacturing/C10-PERMISSION-MATRIX.md`
- `orchestrator-ceo/wiki/manufacturing/C10-AI-ALERT-RULES.md`

## 🗓️ Roadmap 7 Phase (theo spec Letri)

Tham chiếu: `wiki/info_company/production_analysis_erp.xlsx` Phần 3.

| Phase | Tuần | Nội dung | Sheet Excel migrate | Output |
|-------|------|----------|----------------------|--------|
| **P1** | 4-6 | DB Schema + Auth + Import master data | DSNL, DSTP, DSBB, DSNhan, DSNCC, DSKH, TonNVL, TonTP, SoDuBanDau* | Schema 10 bảng, RBAC, master data sạch |
| **P2** | 6-8 | Kho NVL + TP, nhập/xuất + cảnh báo HSD/tồn | DLNK(1303), DLXK(5606), DLHangTra(261), HDNK, HDXK, DLCongNoNCC | Module kho, barcode, HSD alert Zalo |
| **P3** | 6-8 | Giá vốn + Margin alert + Tài chính | DLGiaVon(974), DLDinhLuong(9677), DLChiPhi(621), BDGiaVon(758) | AI Cost Alert Engine, dashboard margin |
| **P4** | 4-6 | MRP: Lệnh SX + Tracking | DLTPSX(1597), DLDinhLuong, DLHieuSuat, BangSanLuong, KHSX | Work Order auto, MRP tính NL, KPI NV |
| **P5** | 4-6 | AI Agent: báo cáo ngày + Zalo OA | All tables | Claude API, báo cáo 7h sáng auto Zalo |
| **P6** | 4-6 | HR + Lương + Mua hàng NCC | DLChamCong, BangLuong, DLCongNoNCC, HDNK | Chấm công, lương auto, Supplier Portal |
| **P7** | 4-6 | LMS Đào tạo + QC | DDHCaFe, DLCongThuc, GiaoAn, DLQLMau | LMS công thức bảo mật, certificate |

**Tổng ETA**: 32-50 tuần (~8-12 tháng) với 1 worker-sonnet full-time + dispatch worker-haiku format/import.

## 🔐 Permission catalog tối thiểu (C10 design)

```
manufacturing.view              — Xem dashboard
manufacturing.bom.view          — Xem BOM
manufacturing.bom.create        — Tạo BOM mới
manufacturing.bom.edit          — Sửa BOM
manufacturing.bom.delete        — Xoá BOM
manufacturing.bom.approve       — Duyệt BOM v.X (chỉ QLSX/CEO)
manufacturing.mo.view           — Xem lệnh SX
manufacturing.mo.create         — Tạo lệnh SX
manufacturing.mo.start          — Start production
manufacturing.mo.complete       — Đóng lệnh + nhập TP
manufacturing.mo.cancel         — Huỷ lệnh
manufacturing.qc.view           — Xem QC log
manufacturing.qc.record         — Ghi nhận QC checkpoint
manufacturing.qc.approve        — Duyệt qua QC stage
manufacturing.equipment.view    — Xem máy móc
manufacturing.equipment.maintain — Schedule bảo trì
manufacturing.batch.trace       — Truy xuất lô
manufacturing.scrap.record      — Ghi hao hụt
manufacturing.cost.view         — Xem giá vốn (chỉ CEO/QLSX/KT)
manufacturing.cost.adjust       — Điều chỉnh cost rollup
materials.view                  — Xem NVL
materials.create / .edit / .delete
materials.batch.import          — Import lô NVL
materials.opening_balance.set   — Set số dư đầu kỳ migration
mrp.run                         — Chạy MRP engine
mrp.plan.view / .approve
```

→ ~28 perm mới, append vào `apps/api/src/common/permissions.ts`.

## 🎚️ Cross-CEO dependencies

| Cần từ | Việc | Block | Owner |
|--------|------|-------|-------|
| C5 | Schema training BOM (đã spec) — share `bom_items` schema không? Hay tách `training_recipe_bom`? | P1 | C5 |
| C4 | Endpoint cost allocation: nhận signal từ MO complete → ghi journal entry | P3 | C4 |
| C6 | Apply migration 0035+ manufacturing schema mới + seed materials/products import 28 sheet | P1, P2 | C6 |
| C3 | API webhook nhận alert từ C10 → format → push Zalo OA | P5 | C3 |
| C2 | MISA sync 2 chiều cho expenses + supplier_payables | P3 | C2 |
| C1 | Sales orders trigger MRP demand | P4 | C1 |
| C9 | UX spec MRP planning page (Gantt chart, drag-drop schedule) | P4 | C9 |
| C8 | QA test BOM auto-deduct integrity (FIFO, no negative stock) | P1-P7 | C8 |

## 📋 Communication

- TASK_LOG ID prefix: `C10-NNN`
- Wiki path: `orchestrator-ceo/wiki/manufacturing/`
- Handover path: `orchestrator-ceo/ceos/handovers/HANDOVER-C10-YYYYMMDD-HHMM.md`
- Model default: Sonnet 4.6 (Opus 4.7 chỉ khi MRP algorithm complex)
- Worker dispatch: worker-sonnet cho code feature, worker-haiku cho format/import data, Antigravity (máy Danh) cho long-context analysis sheet Excel

## 🚦 KPI thành công

- ✅ P1 done: 100% master data 28 sheet import vào DB không miss row
- ✅ P2 done: 0 stock negative, FIFO trace 100% transaction
- ✅ P3 done: cost rollup match Excel ±0.5%, AI alert margin trigger trong 5 phút
- ✅ P4 done: MRP run < 10s cho 100 đơn hàng, suggest PO chính xác > 95%
- ✅ P5 done: báo cáo Zalo 7h sáng đúng giờ 30 ngày liên tục, 0 fail
- ✅ P6-P7 done: HR + LMS + QC integrated, Supplier Portal live

## 🔗 Tham chiếu spec gốc

- `wiki/info_company/production_analysis_erp.xlsx` (ERP_Analysis sheet) — **MEGA spec Letri làm sẵn**
- `wiki/info_company/production_formula_info_vuaantoan.xlsx` — công thức chi tiết
- `wiki/info_company/Mẫu_Phiếu Nhập Kho.xlsx` — template phiếu nhập
- `wiki/ecosystem/C5-TRAINING-RECIPE-BOM-SPEC.md` (cross-ref training BOM)
- `wiki/ecosystem/C5-TRAINING-INVENTORY-SPEC.md` (cross-ref kho training)
- `memory/project_warehouse_hierarchy.md` (4-tier warehouse)
- ADR-002 Multi-level BOM auto-deduct
- ADR-003 Disposal + Marketing Funnel 5 outlet (cross-ref scrap → marketing reuse)

---

*Mandate v1.0 — chờ Letri approve qua TASK_LOG. Sau approve, Opus tạo brief paste-ready cho session C10 đầu tiên.*
