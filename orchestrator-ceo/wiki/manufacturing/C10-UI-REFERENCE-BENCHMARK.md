# C10-UI-REFERENCE-BENCHMARK — SAP + Odoo + Bravo cho ERP Wecha Vua An Toàn

**Owner**: C10 MANUFACTURING
**Version**: 1.0 (merged from R1 skeleton + R2 deep research)
**Date**: 2026-04-22
**Status**: REVIEWED — sẵn sàng làm input cho T0.2 co-design C9

---

## 🎯 Mục đích

Benchmark UI/UX 3 hệ Manufacturing lớn nhất thế giới + VN để làm reference cho redesign 11 page Manufacturing của ERP Wecha (nhà máy F&B Vua An Toàn, ~200 NVL / ~270 TP / margin 40-60%).

---

## 📚 3 file benchmark chi tiết (mỗi file ~1000 dòng, đọc riêng)

| # | Hệ | File | Dòng | Chất lượng nguồn |
|---|-----|------|------|-----|
| 1 | **SAP S/4HANA PP-PI** | [BENCHMARK-SAP-PP-PI.md](benchmark/BENCHMARK-SAP-PP-PI.md) | 1119 | ⚠️ 10/10 screen suy luận (SAP Fiori SPA chặn curl), 2 app ID sửa chính xác F1983→F1984, F0244→F2380 |
| 2 | **Odoo 17 MRP** | [BENCHMARK-ODOO-17-MRP.md](benchmark/BENCHMARK-ODOO-17-MRP.md) | 1220 | ⭐ 7 GitHub XML verified fetch thật, 65 mapping Odoo→shadcn, Shop Floor 200 dòng deep |
| 3 | **Bravo 8R3 Sản Xuất VN** | [BENCHMARK-BRAVO-8R3-SX.md](benchmark/BENCHMARK-BRAVO-8R3-SX.md) | 923 | ✅ 8 URL bravo.com.vn fetch thật + 4 WebSearch + TT200 reference thật |

**Tổng**: 3262 dòng deep analysis.

---

## 🏆 Executive Summary — Verdict chắt lọc cho Wecha

### Bảng so sánh 3 hệ

| Tiêu chí | SAP PP-PI | Odoo 17 MRP | Bravo 8R3 | **→ Wecha chọn** |
|----------|-----------|-------------|-----------|-----------------|
| IA & Navigation | Phức tạp, drill-down sâu | Phẳng, Kanban-driven | Tree panel VN-style | **Odoo base + Bravo tree cho kế toán** |
| Mobile / Shop-floor | Fiori responsive | ⭐ Shop Floor tablet sẵn | Desktop-first | **Copy Odoo Shop Floor 100%** |
| BOM multi-level | Tree detail logic chặt | Notebook tab expandable | Grid flat | **SAP pattern tree + Odoo notebook** |
| Gantt / Scheduling | Advanced Planning Board | Kanban + Gantt cơ bản | Bảng tiến độ cổ | **Odoo Gantt + kéo thả** |
| Batch Traceability | ⭐ Batch Cockpit 2-chiều | Lot tracking cơ bản | Chứng từ tĩnh | **Copy SAP Batch Cockpit** |
| Giá thành VN (Z) | Không có TT200 | Không có TT200 | ⭐ Z 3 vòng (case Tiến Nông) | **Copy Bravo 100% cho kế toán** |
| Ngôn ngữ + chứng từ | EN, global | Multi-lang OK | ⭐ VN chuẩn TT200, mẫu 02-VT | **Bravo terminology 100%** |
| AI / Alert pattern | Situation Handling push | Trigger hardcode | SQL trigger cứng | **SAP Situation Handling mới nhất** |
| Cost | $500k-2M license | Free community | ~200-500tr/năm | **Open-source base** |

### 🎨 Quyết định kiến trúc UI cho Wecha

```
┌────────────────────────────────────────────────────────────────────┐
│ LAYER 1 — Design System base: Odoo 17 (OWL → React)                │
│   + shadcn/ui + Tailwind + Wecha Gold #FFC107 Crystal Glass        │
├────────────────────────────────────────────────────────────────────┤
│ LAYER 2 — IA & Navigation: Odoo sidebar + Bravo tree panel         │
│   Kanban pipeline cho MO · Notebook tab cho form                   │
├────────────────────────────────────────────────────────────────────┤
│ LAYER 3 — Business logic VN: Bravo Sản Xuất 100%                   │
│   TT200 + mẫu 01/02-VT + TK 152/154/155/621/622/627                │
│   Giá thành Z vòng lặp · MISA sync · Auto-fill BOM                 │
├────────────────────────────────────────────────────────────────────┤
│ LAYER 4 — Advanced F&B features: SAP PP-PI patterns                │
│   Batch Information Cockpit · Material Coverage · Situation Handle │
├────────────────────────────────────────────────────────────────────┤
│ LAYER 5 — Shop Floor Mobile: Odoo Shop Floor tablet UI 100%        │
│   Nút MARK AS DONE khổng lồ · Barcode scan · Lot selector FIFO     │
└────────────────────────────────────────────────────────────────────┘
```

---

## 📋 11 page Manufacturing redesign plan

| Route Wecha | Pattern lấy từ | Priority | File reference |
|-------------|---------------|----------|----------------|
| `/admin/manufacturing` (dashboard) | Odoo Kanban Dashboard + SAP Cockpit KPI header | P0 | Odoo Screen 1 + SAP F2335 |
| `/admin/materials` (MỚI) | Odoo Inventory + Bravo danh mục NVL | P0 | Odoo Screen 2 mods + Bravo Screen 2 |
| `/admin/manufacturing/boms` | SAP F1813 tree + Odoo Notebook tab BOM | P0 | SAP Screen 4 + Odoo Screen 4 |
| `/admin/manufacturing/orders` | Odoo Kanban pipeline MO + Statusbar | P0 | Odoo Screen 2+3 |
| `/admin/manufacturing/planning` | SAP Advanced Planning Board (simplified) | P2 | SAP Screen 1 |
| `/admin/manufacturing/qc` | SAP F1984 Inspection + Bravo phiếu kiểm | P3 | SAP Screen 7 + Bravo Screen 4 |
| `/admin/manufacturing/equipment` | SAP Work Center + Odoo Work Center | P4 | Odoo Screen 6 |
| `/admin/manufacturing/batches` | SAP F0247A Batch Cockpit 2-chiều | P2 | SAP Screen 8 ⭐ |
| `/admin/manufacturing/waste` | Bravo báo cáo hao hụt TT200 | P2 | Bravo Screen 9 |
| `/admin/manufacturing/reports` | Bravo Z + Odoo Pivot+Graph | P3 | Bravo Screen 6 ⭐ + Odoo Screen 9 |
| `/admin/manufacturing/qc-documents` | Custom VN | P5 | — |
| `/admin/manufacturing/shop-floor` (MỚI) | **Odoo Shop Floor tablet 100%** | P2 | Odoo Screen 7 ⭐⭐ |

---

## 🧩 Component library cần xây (priority order)

### P0 (Phase 1 — 4 component)
1. **BOMTreeViewer** — multi-level expandable tree, cost rollup inline (SAP F1813 + Odoo mrp.bom)
2. **KanbanPipeline** — column by MO state (Draft/Confirmed/Running/QC/Done) (Odoo)
3. **MaterialShortageAlert** — visual red highlight khi tồn < định mức (SAP F0251A)
4. **AutoFillBOMForm** — chọn lệnh SX → auto pull NVL theo định mức (Bravo)

### P1 (Phase 2 — 3 component)
5. **BatchFIFOSelector** — dropdown lô có HSD sort + visual vàng/đỏ (SAP F0247A)
6. **BatchCockpit2Way** — truy vết từ lô → SX + SX → lô (SAP)
7. **CostRollupCard** — hiển thị Z giá thành cascade NVL → BTP → TP (Bravo)

### P2 (Phase 4-5 — 4 component)
8. **ShopFloorTabletUI** — nút MARK AS DONE khổng lồ + barcode + Lot FIFO (Odoo Shop Floor)
9. **MOGanttChart** — kéo thả work order (Odoo Gantt)
10. **QCCheckpointForm** — mobile QC log với photo + signature (SAP F1984)
11. **SituationHandlingToast** — AI alert push với suggested action (SAP)

---

## 🔑 Top patterns MUST-HAVE cho Wecha

### Từ SAP PP-PI (5 pattern)
- Object Page header với KPI cards ghim
- Batch Information Cockpit truy vết 2 chiều
- Situation Handling toast với AI suggested action
- Material Coverage visual red highlight
- Multi-level BOM tree expandable với cost cascade

### Từ Odoo 17 (7 pattern)
- Kanban pipeline by state (Draft→Confirmed→Running→Done)
- Statusbar widget với clickable transition button
- Notebook tabs trong form (Components/Work Orders/Operations/Misc)
- Shop Floor tablet UI nút DONE xanh lá khổng lồ
- Stat buttons (By-Products, Cost Analysis, Related Routing)
- ControlPanel với search facet + groupby + favorites
- Component availability color inline (xanh/vàng/đỏ)

### Từ Bravo 8R3 (7 pattern VN)
- Tree panel phân hệ (Kế toán / Kho / Sản xuất / Mua / Bán)
- Ngôn ngữ VN chuẩn TT200 (Lệnh SX, Phiếu xuất kho, Định mức NVL, Giá thành Z)
- Auto-fill BOM khi chọn lệnh SX trong phiếu xuất NVL
- Định khoản kế toán auto (Nợ 621 / Có 152) inline
- In phiếu A4 mẫu 01-VT, 02-VT, 08-VT chuẩn Thông tư 200
- MISA meInvoice sync chứng từ (qua REST API trực tiếp, không HexaSync middleware)
- Z giá thành vòng lặp (TP → TP, ví dụ trân châu → trà sữa)

---

## ⛔ Anti-patterns cần TRÁNH

### SAP
- Advanced Heuristics MRP scheduler (quá phức tạp cho SME)
- Variant Management cho list (khó code, ít dùng)
- FCL 3-column (mobile khó, chỉ dùng 2-column hoặc Flex)

### Odoo
- OWL framework architecture (reimagine bằng Next.js route thường)
- QWeb template inheritance (dùng React composition)
- Gantt view auto-scheduling (manual dates Phase 1, auto Phase 3+)

### Bravo
- UI WinForms legacy (Next.js + shadcn thay)
- Ribbon toolbar Windows style (ActionBar top thay)
- F-keys shortcut (Ctrl+K Command Palette + Ctrl+S/Enter/Esc web standard)

---

## 🚦 Next steps — T0.2 Co-design với C9

1. **C9 đọc file này + 3 sub-file benchmark** (ước ~2-3h)
2. **C9 + C10 co-design session** (1 ngày):
   - Convert 11 page spec thành Figma wireframe hoặc ASCII chi tiết hơn
   - Component library spec full: props + variants + Storybook-style
   - Mobile/tablet flow cho Shop Floor (ưu tiên cao nhất Phase 2+)
   - AI Alert pattern cụ thể (Toast + suggested action + Zalo push integration C3)
3. **Letri review + approve** design spec trước khi code FE
4. **Worker-sonnet code** 11 page theo design spec (phân 3-5 worker song song)

---

## 📎 Phụ lục — Từ điển thuật ngữ VN chuẩn TT200 cho Wecha

| Thuật ngữ kế toán TT200 | Mã TK | Wecha label (tiếng Việt) | English fallback |
|-----|-----|-----|-----|
| Nguyên liệu, vật liệu | 152 | NVL / Nguyên vật liệu | Raw Materials |
| Thành phẩm | 155 | Thành phẩm | Finished Goods |
| CP SX kinh doanh dở dang | 154 | CPSX dở dang | WIP |
| CP NVL trực tiếp | 621 | CP NVL trực tiếp | Direct Materials Cost |
| CP nhân công trực tiếp | 622 | CP nhân công TT | Direct Labor Cost |
| CP sản xuất chung | 627 | CP SXC | Manufacturing Overhead |
| Phiếu nhập kho | Mẫu 01-VT | Phiếu nhập kho | Goods Receipt Note |
| Phiếu xuất kho | Mẫu 02-VT | Phiếu xuất kho | Goods Issue Note |
| Biên bản kiểm kê | Mẫu 08-VT | Biên bản kiểm kê | Stock Count Report |
| Lệnh sản xuất | — | Lệnh SX | Manufacturing Order (MO) |
| Định mức NVL (BOM) | — | Định mức NVL | Bill of Materials |
| Giá thành sản xuất | — | Giá thành (Z) | Production Cost / COGS |

(Full bảng trong `benchmark/BENCHMARK-BRAVO-8R3-SX.md` phụ lục cuối file)

---

## 📍 Change log

- **2026-04-22** — v1.0: merge R1 Antigravity skeleton + R2 deep research 3 hệ (SAP/Odoo/Bravo). C10 review + Opus aggregate.

---

*File này là source of truth cho UI benchmark C10 Manufacturing. Mọi thay đổi quyết định UI phải reference back vào đây.*
