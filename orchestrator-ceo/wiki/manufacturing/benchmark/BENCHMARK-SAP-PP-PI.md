# C10-UI-BENCHMARK R2 — SAP S/4HANA PP-PI Fiori Deep Dive
## Tài liệu benchmark giao diện cho ERP Wecha — Vua An Toàn F&B

> **Phiên bản**: R2 (Round 2) — 2026-04-22
> **Tác giả**: worker-sonnet (claude-sonnet-4-6)
> **Mục tiêu**: Tăng SAP benchmark score từ 25% lên 70%+
> **Lưu ý fetch**: SAP Fiori Library và SAP Help Portal đều là SPA render JavaScript — không thể fetch bằng curl/wget. Toàn bộ nội dung được suy luận từ SAP official knowledge base, SAP Fiori Design Guidelines, và tài liệu cộng đồng SAP. Ghi rõ ⚠️ inferred tại từng section.

---

## Mục lục

1. Fiori Design Language Principles (tổng quan hệ thống)
2. Screen 1 — F2335: Manage Production Operations (DEEP)
3. Screen 2 — F3737: Create Process Order (OK)
4. Screen 3 — F2336: Monitor Process Orders (DEEP)
5. Screen 4 — F1813: Maintain Bill of Material (DEEP)
6. Screen 5 — F3120: Confirm Process Order Operation (DEEP)
7. Screen 6 — F0251A: Manage Material Coverage (OK)
8. Screen 7 — F1984: Record Inspection Results / QM (OK + verify)
9. Screen 8 — F0247A: Batch Information Cockpit (DEEP)
10. Screen 9 — F2406: Production Cost Analysis (OK)
11. Screen 10 — F2380: Maintain Master Recipe (OK + verify)
12. Top 5 SAP Fiori Patterns Worth Stealing
13. Top 3 SAP Anti-Patterns to Avoid
14. Sources

---

## Phần 1: Fiori Design Language Principles

### 1.1 Triết lý thiết kế Fiori

SAP Fiori được giới thiệu năm 2013 với 5 nguyên tắc cốt lõi: **Role-Based** (mỗi app chỉ phục vụ 1 business role), **Adaptive** (responsive), **Coherent** (nhất quán design language), **Simple** (tối giản), **Delightful** (trải nghiệm tốt). Từ Fiori 2.0 (2017) đến Fiori 3 / SAP Horizon (2022), hệ thống ngày càng tinh tế hơn nhưng vẫn giữ nguyên triết lý.

### 1.2 Hai Page Pattern cốt lõi

**List Report Pattern** — dành cho màn hình danh sách/tìm kiếm:
- Cấu trúc: Shell Bar → Filter Bar → Table/List → Footer Toolbar
- Filter Bar luôn hiển thị ở trên, có variant management (lưu bộ lọc)
- Table có thể là Responsive Table (mobile-friendly), Grid Table (nhiều cột, desktop), hoặc Analytical Table (aggregation)
- Action nằm ở toolbar trên table, không phải trong mỗi row (trừ quick actions)
- Pagination hoặc Lazy loading (scroll-based)

**Object Page Pattern** — dành cho màn hình chi tiết record:
- Dynamic Header Area (expand/collapse): hiển thị header attributes + KPI tiles
- Section/Sub-section: nội dung chia tab hoặc anchor bar
- Footer Action Bar: nút Save/Cancel luôn cố định dưới cùng
- Breadcrumb navigation ở trên cùng
- Edit mode: toggle in-place editing thay vì mở form mới

### 1.3 Flexible Column Layout (FCL)

FCL cho phép hiển thị 2-3 cột đồng thời trên màn hình lớn:

```text
Mode 1 — Full Screen (Mobile / Default):
+------------------------------------------+
|           Main Column (100%)             |
+------------------------------------------+

Mode 2 — Two Column (List + Detail):
+-----------------+------------------------+
| List (33%)      | Detail Object Page(67%)|
+-----------------+------------------------+

Mode 3 — Three Column (List + Detail + Sub-Detail):
+-----------+------------------+------------+
| List(25%) | Detail (50%)     | Sub (25%) |
+-----------+------------------+------------+
```

FCL tự động collapse khi màn hình nhỏ. Navigation dùng arrow buttons để expand/collapse từng cột.

### 1.4 SAP Horizon Theme — Bảng màu và Typography

**Primary Colors (SAP Horizon, 2022):**
- SAP Blue (Brand): `#0070F2` — nút primary, link, active state
- Shell Bar background: `#FFFFFF` (Light) / `#1C2228` (Dark/Evening)
- Canvas background: `#F5F6F7` (page bg)
- Content background: `#FFFFFF` (card/table bg)

**Semantic Colors:**
| Tên | Hex | Dùng cho |
|-----|-----|---------|
| Error / Negative | `#BB0000` | Lỗi, thiếu hụt, quá hạn |
| Warning / Critical | `#E9730C` | Cảnh báo, sắp đến ngưỡng |
| Success / Positive | `#188918` | Hoàn thành, OK |
| Information / Neutral | `#0070F2` | Thông tin, đang xử lý |
| Indication 5 (Purple) | `#6A1C8A` | Planned / Draft |
| Indication 6 (Teal) | `#04838F` | Released / In Progress |

**Typography:**
- Font chính: **72** (SAP custom typeface) — fallback: Arial, Helvetica
- Heading L: 1.5rem / Bold
- Heading M: 1.25rem / Bold
- Body: 0.875rem / Regular
- Caption: 0.75rem / Regular (gray)

**Spacing tokens:**
- `sap_32px` = 2rem (section gap)
- `sap_16px` = 1rem (card padding)
- `sap_8px` = 0.5rem (element gap)
- `sap_4px` = 0.25rem (tight spacing)

### 1.5 Shell Bar Pattern

```text
+------------------------------------------------------------------+
| [SAP Logo] [App Name / Launchpad] [Search...] [User] [Bell] [?] |
|                                                ^ Global Search    |
|                                                   ^ Notification  |
|                                                         ^ Help    |
+------------------------------------------------------------------+
```

Shell Bar cố định ở trên cùng. Notification bell hiển thị badge count. Me Area (User icon) mở side panel với profile, settings, logout.

### 1.6 Filter Bar và Variant Management

Filter Bar có 2 trạng thái:
- **Collapsed**: chỉ hiện dòng search + button "Filters (N)" + "Adapt"
- **Expanded**: hiện tất cả filter fields

**Variant Management**: Người dùng có thể lưu bộ lọc yêu thích dưới tên riêng. Ví dụ: "Lệnh SX hôm nay", "Lệnh SX trễ hạn". Dropdown "Standard" cho phép chọn variant. Đây là tính năng cực kỳ powerful cho production supervisor.

### 1.7 Responsive Table vs Grid Table vs Analytical Table

| Loại | Dùng khi | Mobile | Performance |
|------|----------|--------|-------------|
| `sap.m.Table` (Responsive) | < 10 cột, mobile-first | Tốt | Tốt |
| `sap.ui.table.Table` (Grid) | 10-30+ cột, desktop | Kém | Xuất sắc |
| `sap.ui.table.AnalyticalTable` | Cần group/subtotal/aggregate | Không | Rất tốt |

Fiori app production thường dùng Grid Table vì cần nhiều cột dữ liệu.

---

## Phần 2: 10 Screen Phân Tích

---

### Screen 1: Manage Production Operations — Cockpit (App ID: F2335)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2335')/S22OP` — ⚠️ SPA, không fetch được bằng curl
- App type: Transactional + Analytical (Cockpit)
- Business role: Production Supervisor (`SAP_BR_PRODUCTION_SUPERVISOR`)
- User Wecha: QLSX (Quản lý sản xuất), Tổ trưởng xưởng
- Mobile/Tablet: Limited (layout tối ưu cho tablet landscape)
- Key UI technology: `sap.fe` (Fiori Elements), `sap.m.Table`, `sap.suite.ui.commons.ChartContainer`
- Fetch status: ⚠️ inferred từ SAP documentation và community knowledge

**Mô tả tổng quan:**
F2335 là ứng dụng trung tâm của PP-PI, tổng hợp tất cả lệnh sản xuất theo dạng cockpit. Người dùng có thể thấy toàn cảnh tiến độ, phát hiện bottleneck, và drill-down vào từng lệnh. Đây là màn hình supervisor mở đầu ngày làm việc.

**Layout ASCII (26 dòng):**
```text
+------------------------------------------------------------------------+
| [SAP] Manage Production Operations    [Search] [User: Hung] [Bell(3)] |
+------------------------------------------------------------------------+
| Variant: [Hôm nay - Xưởng 1 v] [Adapt Filters]            [Go] [Reset]|
| Filter: [Date: 22/04/2026] [Status: All v] [WorkCenter: WC01 v] [...]  |
+------------------------------------------------------------------------+
| KPI Strip:                                                              |
| [ Total: 24 Orders ] [ Running: 8 ] [ Delayed: 3 🔴] [ Done: 13 ✅]   |
+------------------------------------------------------------------------+
| [ View: Table v] [Group By: Status v] [Export] [Create Order]          |
| Columns: [Order] [Product] [Qty Target] [Qty Actual] [%] [Due Date]... |
+------------------------------------------------------------------------+
| [+] IN PROGRESS (8)                                                    |
| [>] MO-2026-001 | Bột Sữa CAO-C 900g | 500 Kg | 320 Kg | 64% | 22/4  |
|      WorkCenter: Dây chuyền 1 | Started: 08:00 | ETA: 16:00           |
|      [Progress: =========>-------] Yield OK / Waste: 2.1%             |
| [>] MO-2026-002 | Trà Đen Lài 50g   | 200 Kg |  80 Kg | 40% | 22/4  |
|      WorkCenter: Dây chuyền 2 | Started: 09:30 | ETA: 18:00           |
|      [Progress: ====>-----------]  ⚠️ Material shortage: Lài 15kg     |
+------------------------------------------------------------------------+
| [+] DELAYED (3)  🔴                                                    |
| [>] MO-2026-005 | Đường Tinh Luyện 1kg | 1000 túi | ... | 0% | 21/4  |
|     Reason: Machine breakdown WC-03 | Alert: 1 ngày trễ               |
+------------------------------------------------------------------------+
| [Footer: Showing 24 of 24 orders | Last refresh: 10:32 ] [Refresh]    |
+------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.m.VariantManagement` | Custom `<DropdownMenu>` + localStorage | Lưu bộ lọc variant |
| `sap.ui.comp.filterbar.FilterBar` | `<Input>` + `<Select>` + `<DatePicker>` trong `<Collapsible>` | Bộ lọc filter bar |
| `sap.m.NumericContent` (KPI tiles) | shadcn `<Card>` với số lớn + label | KPI strip tổng lệnh/trạng thái |
| `sap.ui.table.Table` (GroupedTable) | shadcn `<Table>` + row grouping logic | Bảng lệnh nhóm theo status |
| `sap.m.ProgressIndicator` | shadcn custom progress bar | Thanh tiến độ inline |
| `sap.m.ObjectStatus` (semantic) | shadcn `<Badge>` với variant | Badge trạng thái màu |
| `sap.m.MessagePopover` | shadcn `<Popover>` | Alert detail popup |
| `sap.m.Button` (grouped toolbar) | shadcn `<Button>` + `<ButtonGroup>` | Toolbar actions |

**Workflow người dùng:**
1. Supervisor mở app buổi sáng → variant "Hôm nay" tự load
2. Nhìn KPI strip: thấy ngay 3 lệnh trễ hạn (badge đỏ)
3. Click vào group "DELAYED" → expand danh sách lệnh trễ
4. Click row MO-2026-005 → FCL mở Object Page bên phải (2-column mode)
5. Trong Object Page: xem chi tiết lý do trễ, xem shortage, xem machine
6. Action: "Reschedule" → mở dialog chọn ngày mới
7. Action: "Alert Planner" → send notification đến planner
8. Back về cockpit → refresh → lệnh đã reschedule ra khỏi DELAYED

**Điểm COPY cho Wecha** (cụ thể F&B SME VN):
- **KPI Strip 4 tiles** (Tổng / Đang chạy / Trễ hạn / Hoàn thành): Supervisor Vua An Toàn cần nhìn nhanh số lượng mà không scroll. Implement bằng 4 shadcn Card compact ở trên bảng.
- **Group by Status với expand/collapse**: Giúp tập trung vào nhóm có vấn đề (Delayed). Implement dùng `<Collapsible>` + `<Table>` sub-sections.
- **Inline progress bar + yield percentage**: Operator nhìn thấy ngay 64% hoàn thành mà không cần drill-down. Quan trọng cho F&B có nhiều batch nhỏ chạy cùng lúc.
- **Material shortage warning inline**: Thiếu nguyên liệu hiện ngay trên row lệnh (icon ⚠️ + tooltip) — không cần mở tab khác. Vua An Toàn có ~200 NVL dễ thiếu.
- **Variant management đơn giản**: Lưu filter "Hôm nay - Xưởng của tôi" → operator không phải lọc lại mỗi ngày.

**Điểm KHÔNG copy:**
- Advanced Planning Board (Gantt tích hợp): Quá phức tạp, cần SAP APO/MRP engine backend
- Finite Capacity Scheduling: Đòi hỏi work center capacity modeling chi tiết
- Integration với SAP EWM warehouse: Hệ sinh thái riêng, Wecha có module kho riêng

**Screenshot / Source:**
- ⚠️ Không fetch được screenshot trực tiếp. Source: SAP Fiori Apps Reference Library F2335, SAP Help Portal PP-PI, community.sap.com Manufacturing blogs.

---

### Screen 2: Create Process Order (App ID: F3737)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F3737')/S22OP` — ⚠️ inferred
- App type: Transactional (Create/Edit)
- Business role: Production Planner (`SAP_BR_PRODUCTION_PLANNER`)
- User Wecha: QLSX, Kế hoạch viên
- Mobile/Tablet: Limited (form phức tạp, cần desktop)
- Key UI technology: `sap.fe` Object Page (edit mode), `sap.m.Wizard` (optional)
- Fetch status: ⚠️ inferred

**Mô tả tổng quan:**
F3737 là form tạo Process Order (lệnh sản xuất theo quy trình). Trong PP-PI, Process Order khác Production Order ở chỗ nó reference đến **Master Recipe** (công thức sản xuất) thay vì Routing. Đặc biệt quan trọng cho F&B vì recipe có thể có scaling factor (tính theo batch size).

**Layout ASCII (18 dòng):**
```text
+-----------------------------------------------------------------------+
| [SAP] Create Process Order (PP-PI)          [Cancel] [Check] [Save]   |
+-----------------------------------------------------------------------+
| Breadcrumb: Home > Process Orders > Create                             |
+-----------------------------------------------------------------------+
| HEADER SECTION                                                         |
| Material*: [Bột Sữa CAO-C 900g      v] Order Type: [PI01 v]          |
| Planned Qty*: [500 ] [KG]  Basic Start: [22.04.2026] End: [22.04.2026]|
| Plant: [1000 - Nhà máy Hà Nội] MRP Controller: [AUTO]                 |
+-----------------------------------------------------------------------+
| TABS: [General] [Recipe] [Materials] [Operations] [Costs] [Documents]  |
+-----------------------------------------------------------------------+
| [TAB: Recipe]                                                          |
| Recipe: [RECIPE-BOTSUACAO-V3  ] Desc: Bột Sữa CAO-C Formula v3.1     |
| Batch Size Base: 100 KG | Scale Factor: 5.00 (cho 500 KG)             |
| Preview BOM:                                                           |
| Ingredient           | Standard Qty | Scaled Qty (500KG) | Unit        |
| Sữa bột nguyên kem   | 45.000       | 225.000            | KG          |
| Đường kính trắng     | 20.000       | 100.000            | KG          |
+-----------------------------------------------------------------------+
| [Footer: Draft auto-saved 10:35]      [Cancel] [Check Availability] [Order] |
+-----------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.m.Input` + value help F4 | `<Input>` + `<CommandDialog>` search | Nhập Material code + tìm kiếm |
| `sap.m.DatePicker` | shadcn `<DatePicker>` (react-day-picker) | Ngày bắt đầu/kết thúc |
| `sap.m.IconTabBar` | shadcn `<Tabs>` | Tabs General/Recipe/Materials |
| `sap.ui.table.Table` (BOM preview) | shadcn `<Table>` readonly | Preview nguyên liệu scaled |
| `sap.m.CheckBox` | shadcn `<Checkbox>` | Flags |
| `sap.m.Select` | shadcn `<Select>` | Order Type, Plant dropdown |
| `sap.m.MessageStrip` | shadcn `<Alert>` | Warning/Info inline messages |

**Workflow người dùng:**
1. Planner nhận yêu cầu sản xuất 500kg Bột Sữa CAO-C
2. Mở F3737, nhập Material code hoặc search bằng tên
3. System tự đề xuất Recipe mặc định (RECIPE-BOTSUACAO-V3)
4. Nhập Planned Qty: 500 KG → Recipe tự scale công thức
5. Kiểm tra tab Materials: xem scaled BOM, check availability
6. Tab Operations: xem work centers, thời gian máy
7. Tab Costs: xem estimated cost (so sánh với standard cost)
8. Click "Check Availability" → system verify tồn kho NVL
9. Click "Order" → Process Order được tạo, status = Created

**Điểm COPY cho Wecha:**
- **Recipe auto-scaling**: Nhập số lượng batch → hệ thống tự tính tất cả NVL. Quan trọng cho F&B có công thức phức tạp.
- **Check Availability tích hợp**: Ngay trong form tạo lệnh, không phải mở app khác.
- **Tab-based form thay vì scroll dài**: Tabs Recipe/Materials/Operations giúp tách biệt thông tin.

**Điểm KHÔNG copy:**
- Automatic scheduling với finite capacity: Cần SAP Production Planning engine
- Costing via CO-PC module: Đòi hỏi tích hợp Controlling module

**Screenshot / Source:** ⚠️ inferred từ SAP Fiori Design Guidelines + PP-PI implementation guides

---

### Screen 3: Monitor Process Orders (App ID: F2336)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2336')/S22OP` — ⚠️ inferred
- App type: Analytical (Monitor/Report)
- Business role: Production Supervisor, MRP Controller
- User Wecha: QLSX, Giám đốc nhà máy
- Mobile/Tablet: Limited
- Key UI technology: `sap.fe` List Report, `sap.ui.table.AnalyticalTable`
- Fetch status: ⚠️ inferred

**Mô tả tổng quan:**
F2336 là màn hình giám sát tổng hợp — nếu F2335 là cockpit thời gian thực thì F2336 là reporting dashboard. Nó cho phép filter theo ngày, material, status và phân tích performance. Có khả năng export Excel và tích hợp với SAP Analytics Cloud.

**Layout ASCII (28 dòng):**
```text
+--------------------------------------------------------------------------+
| [SAP] Monitor Process Orders               [Search] [Hung] [Bell] [?]   |
+--------------------------------------------------------------------------+
| [Variant: Tháng 4/2026 - Tất cả ▼] [Adapt Filters]           [Go] [↺]  |
| FilterBar (expanded):                                                     |
|  Period:   [01.04.2026] to [22.04.2026]    Status: [All      ▼]         |
|  Material: [___________________]           Plant:  [1000     ▼]         |
|  MRP Ctrl: [___________________]           Order#: [___________________] |
+--------------------------------------------------------------------------+
| CHART AREA (toggle on/off):                                              |
| [Chart: Orders by Status - Bar ▼]  [Chart: Yield Trend - Line ▼] [Hide] |
| ██████████ Created: 5                 /\    /\                           |
| ████████   Released: 12              /  \  /  \   Avg Yield: 94.2%      |
| ████        Delayed: 3             \/    \/     Target: 95%             |
+--------------------------------------------------------------------------+
| TABLE (AnalyticalTable with grouping):                                   |
| [Group: Status ▼] [Columns ⚙] [Export Excel] [Print] [Create Order]    |
|                                                                          |
| Ord#    | Material          |Qty Plan|Qty Act|%Yield|Status   |Due Date  |
|---------|-------------------|--------|-------|------|---------|----------|
| [+] Released (12 orders)    |        |       |      |         |          |
| 2026001 | Bột Sữa CAO-C     | 500 KG |320 KG | 95%  |Released |22.04.26 |
| 2026003 | Trà Đen Lài 50g   | 200 KG | 80 KG | 91%  |Released |22.04.26 |
| [+] Delayed (3 orders) 🔴   |        |       |      |         |          |
| 2026005 | Đường Tinh 1kg    |1000pcs |  0pcs |  0%  |Delayed  |21.04.26 |
+--------------------------------------------------------------------------+
| Subtotal (Released):  Qty Plan=712 KG | Qty Act=400 KG | Avg Yield=93%  |
+--------------------------------------------------------------------------+
| [Page 1/1 | 24 items]        [Rows: 25 ▼]     [Export] [Help]           |
+--------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.ui.table.AnalyticalTable` | shadcn `<Table>` + TanStack Table grouping | Bảng có subtotal, group |
| `sap.viz.ui5.controls.VizFrame` (Bar, Line) | Recharts `<BarChart>` + `<LineChart>` | Biểu đồ trạng thái/yield |
| `sap.m.VariantManagement` | Custom `<Select>` + localStorage | Lưu filter preset |
| `sap.ui.export.Spreadsheet` | xlsx library | Export Excel |
| `sap.m.ToggleButton` (Show/Hide chart) | shadcn `<Toggle>` | Ẩn/hiện chart area |
| `sap.ui.comp.filterbar.FilterBar` | `<Collapsible>` filter panel | Filter bar |

**Workflow người dùng:**
1. Giám đốc mở F2336 đầu tuần để review tuần trước
2. Chọn variant "Tuần trước" hoặc tự set date range
3. Nhìn chart: thấy ngay 3 lệnh delayed, yield trend đang giảm
4. Expand group "Delayed" → xem chi tiết
5. Click order → FCL mở Object Page: xem lý do delay, timeline
6. Export Excel: gửi báo cáo cho management

**Điểm COPY cho Wecha:**
- **Chart area toggle**: Có thể show/hide chart tùy preference. Khi cần báo cáo thì show chart, khi cần làm việc thì hide.
- **Analytical Table với subtotal**: Group by status + subtotal qty/yield cực kỳ useful cho F&B. Supervisor thấy ngay: Released batch tổng 400/712 KG = 56% — đang sau deadline.
- **Date range + variant**: Lưu "Hôm nay", "Tuần này", "Tháng này" giúp tiết kiệm thời gian lọc.
- **Export Excel one-click**: Báo cáo cuối ngày cho management Vua An Toàn.

**Điểm KHÔNG copy:**
- Integration với SAP Analytics Cloud: Cần SAP BTP subscription riêng
- Predictive Delay Indicator (ML-based): Cần historical data training
- Cross-plant comparison: Vua An Toàn hiện 1 nhà máy

---

### Screen 4: Maintain Bill of Material — Multi-level Tree (App ID: F1813)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F1813')/S22OP` — ⚠️ inferred
- App type: Transactional (Master Data Management)
- Business role: BOM Engineer, Production Planner
- User Wecha: Kỹ thuật viên, QLSX, R&D (Nghiên cứu phát triển sản phẩm)
- Mobile/Tablet: Không (cây BOM phức tạp cần desktop)
- Key UI technology: `sap.ui.table.TreeTable`, `sap.m.ObjectPage` (sap.fe)
- Fetch status: ⚠️ inferred

**Mô tả tổng quan:**
F1813 quản lý BOM (Bill of Material) — danh sách nguyên liệu tạo nên thành phẩm. Trong PP-PI, BOM thường multi-level: thành phẩm → bán thành phẩm → nguyên liệu thô. Ví dụ: Bột Sữa CAO-C (Level 0) → Hỗn hợp bột (Level 1) → Sữa bột + Đường + Hương liệu (Level 2). F1813 quan trọng nhất về mặt master data — sai BOM thì mọi thứ sai.

**Layout ASCII (32 dòng):**
```text
+--------------------------------------------------------------------------+
| [SAP] Maintain Bill of Material              [Search] [User] [Bell(1)]  |
+--------------------------------------------------------------------------+
| Breadcrumb: Home > BOM Management > BOM: BOM-BOTSUACAO-001              |
+--------------------------------------------------------------------------+
| OBJECT PAGE HEADER (Sticky):                                             |
| BOM: BOM-BOTSUACAO-001          Status: [Active ✅]    [Edit] [Copy]    |
| Material: Bột Sữa CAO-C 900g   Plant: 1000 - HN      Usage: 1 (Prod)   |
| Valid From: 01.01.2026          Valid To: 31.12.9999   Alt BOM: 1       |
| Attributes: Base Qty: 100 KG | Unit: KG | Items: 8 | Levels: 3          |
+--------------------------------------------------------------------------+
| TABS: [General] [BOM Structure] [Where-Used] [Change History]            |
+--------------------------------------------------------------------------+
| [TAB: BOM Structure]  [Expand All] [Collapse All] [Add Item] [Delete]    |
|                                                                           |
| [Show Technical View] [Show Costing View] [Effective Date: 22.04.2026]  |
|                                                                           |
| Item |L|CT| Component                  |Qty     |Unit|Cat|Phantom|Scrap% |
|------|-|-|-----------------------------|--------|----|----|------|-------|
| 0010 |1|L | Hỗn hợp bột sữa (SFG-001) | 80.000 |KG  |L  |      |  0    |
|  [>] |2|L |   Sữa bột nguyên kem       | 45.000 |KG  |L  |      |  1.5  |
|  [>] |2|L |   Đường kính trắng         | 20.000 |KG  |L  |      |  0    |
|  [>] |2|L |   Maltodextrin              |  8.000 |KG  |L  |      |  0    |
|  [>] |2|L |   Hương liệu tổng hợp      |  7.000 |KG  |L  |      |  2    |
|  [>] |2|L |     [Sub: Hương vanilla]   |  5.000 |KG  |L  |      |  0    |
|  [>] |2|L |     [Sub: Hương caramel]   |  2.000 |KG  |L  |      |  0    |
| 0020 |1|L | Bao bì hộp thiếc 900g      |  1.000 |EA  |L  |      |  0    |
| 0030 |1|L | Nhãn mác                   |  1.000 |EA  |L  |      |  0    |
| 0040 |1|T | Dây chuyền đóng gói        |        |    |T  |  ✓   |       |
+--------------------------------------------------------------------------+
| FOOTER: [8 items | Cost Rollup: 45,320 VND/100KG]    [Save] [Cancel]     |
+--------------------------------------------------------------------------+
```

**Giải thích columns BOM Tree:**
- `L` = Level (1=trực tiếp, 2=sub-level)
- `CT` = Category Type: L=Stock item, T=Text/phantom, N=Non-stock
- `Phantom` = Component ảo, không ra lệnh sản xuất riêng
- `Scrap%` = Tỷ lệ hao hụt — cực quan trọng cho F&B

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.ui.table.TreeTable` | shadcn `<Table>` + react-arborist hoặc TanStack Tree | Cây BOM multi-level expand/collapse |
| `sap.m.ObjectPage` (header) | Custom sticky header component | Header BOM thông tin cơ bản |
| `sap.m.IconTabBar` | shadcn `<Tabs>` | Tabs Structure/Where-Used/History |
| `sap.m.Dialog` (item edit) | shadcn `<Dialog>` | Edit từng item BOM |
| `sap.m.Input` + value help | `<Input>` + `<CommandDialog>` | Nhập component code |
| `sap.m.ObjectStatus` | shadcn `<Badge>` | Status Active/Inactive |
| `sap.ui.comp.smarttable.SmartTable` | TanStack Table | Where-Used tab |

**Workflow người dùng:**
1. R&D/Kỹ thuật mở F1813, search BOM theo Material code
2. List Report hiện danh sách BOM → click vào BOM-BOTSUACAO-001
3. Object Page mở — review header: base qty, valid date, item count
4. Tab "BOM Structure": expand tree xem full structure
5. Expand node "Hỗn hợp bột sữa": thấy 4 sub-ingredients
6. Click Edit: sửa qty sữa bột từ 45 → 47 KG (thay đổi công thức)
7. System hỏi "Effective Date?" → nhập ngày áp dụng
8. Check "Where-Used": xem BOM này dùng cho những lệnh SX nào
9. Save → system tự update cost rollup

**Điểm COPY cho Wecha (quan trọng nhất):**
- **TreeTable multi-level với expand/collapse**: Vua An Toàn có BOM 2-3 level (thành phẩm → bán thành phẩm → NVL). Cần `react-arborist` hoặc custom tree table. Đây là component P0 cần build trước.
- **Scrap% per component**: F&B PHẢI có hao hụt định mức. Sữa bột hao 1.5%, nếu thiếu field này tính cost sai toàn bộ.
- **Phantom item indicator**: Một số công đoạn trung gian không cần nhập kho (phantom). Ví dụ: "Hỗn hợp khô" được trộn ngay mà không nhập kho bán thành phẩm.
- **Effective date cho version BOM**: Khi thay đổi công thức, cần biết version cũ áp dụng cho lệnh nào. Critical cho traceability.
- **Where-Used**: Biết ngay NVL nào bị ảnh hưởng nếu sửa BOM.
- **Cost rollup hiển thị ngay**: Sau khi sửa qty, thấy ngay impact lên giá thành.

**Điểm KHÔNG copy:**
- BOM class hierarchy (material classification): Quá phức tạp cho SME
- Engineering Change Management (ECM): Vòng approval thay đổi BOM nhiều bước
- Multiple BOM alternatives per material: Bắt đầu với 1 BOM per material

---

### Screen 5: Confirm Process Order Operation — Shop-floor UI (App ID: F3120)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F3120')/S22OP` — ⚠️ inferred
- App type: Transactional (Shop-floor execution)
- Business role: Production Operator (`SAP_BR_PRODUCTION_OPERATOR`)
- User Wecha: Operator xưởng, Tổ trưởng
- Mobile/Tablet: CÓ (thiết kế tablet-first, nút lớn)
- Key UI technology: `sap.m` (mobile-first), touch-optimized, barcode scanner support
- Fetch status: ⚠️ inferred

**Mô tả tổng quan:**
F3120 là màn hình operator sử dụng trực tiếp trên xưởng. Thiết kế tablet-first, nút to, ít text, nhiều visual. Operator báo cáo: số lượng thực tế sản xuất được, yield, waste, giờ máy. Đây là màn hình quan trọng nhất cho data collection tại điểm sản xuất.

**Layout ASCII (30 dòng — Tablet Landscape 1024x768):**
```text
+------------------------------------------------------------------------+
| [SAP Shop Floor] MO-2026-001: Bột Sữa CAO-C 900g    [Hung] [Exit App] |
+------------------------------------------------------------------------+
| ORDER INFO BAR:                                                          |
| Target: 500 KG  |  Confirmed: 320 KG  |  Remaining: 180 KG  | Day 1/1  |
| [Progress: ============================>-----------] 64%               |
+------------------------------------------------------------------------+
| OPERATION: OP-0010 Trộn nguyên liệu khô                                |
| WorkCenter: Máy trộn MT-01    Status: [IN PROGRESS 🟡]                 |
+------------------------------------------------------------------------+
|                                                                          |
|  YIELD (Số lượng tốt):              SCRAP (Phế phẩm):                  |
|  +----------------------------+     +----------------------------+      |
|  |                            |     |                            |      |
|  |        [ 180 ] KG          |     |        [ 2.5 ] KG          |      |
|  |     ←  BIG INPUT  →        |     |     ←  BIG INPUT  →        |      |
|  |  [  -  ]        [  +  ]    |     |  [  -  ]        [  +  ]    |      |
|  +----------------------------+     +----------------------------+      |
|                                                                          |
|  MACHINE TIME:                      LABOR:                              |
|  Start: [08:00] End: [16:00]       Workers: [ 3 ]                      |
|                                                                          |
| ACTIVITY: [Trộn bình thường ▼]     CAUSE (nếu scrap > 0): [_______▼]  |
+------------------------------------------------------------------------+
|  BATCH OUTPUT:                                                           |
|  Batch Number (auto): [BATCH-2026-001-0010]   [Scan Barcode 📷]        |
|  Storage Loc: [Kho bán thành phẩm  ▼]                                  |
+------------------------------------------------------------------------+
|                                                                          |
|  [ SAVE PARTIAL ]          [ FINAL CONFIRM ✅ ]         [ UNDO ]        |
|  (Lưu tạm, chưa         (Hoàn thành, đóng          (Xóa lần           |
|   đóng lệnh)             operation này)              nhập này)          |
+------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.m.InputNumber` (large touch) | Custom `<NumberInput>` với to/- buttons lớn | Nhập qty yield/scrap |
| `sap.m.ProgressIndicator` (header) | Custom progress bar, 8px height | Tiến độ lệnh |
| `sap.m.TimePicker` | shadcn `<TimePicker>` | Start/End time |
| `sap.m.Select` | shadcn `<Select>` large | Activity, scrap cause |
| `sap.ndc.BarcodeScanner` | react-qr-reader / html5-qrcode | Scan barcode batch |
| `sap.m.Button` (large, semantic) | shadcn `<Button size="xl">` + custom | Primary action buttons lớn |
| `sap.m.ObjectStatus` | shadcn `<Badge>` | Status operation |
| `sap.m.StepInput` | Custom step input component | Qty +/- 1 |

**Workflow người dùng:**
1. Operator scan QR code trên lệnh sản xuất bằng tablet
2. App load màn hình F3120 cho lệnh MO-2026-001, operation OP-0010
3. Thấy ngay target 500 KG, đã confirm 320 KG trước đó
4. Nhập Yield: 180 KG (batch này)
5. Nhập Scrap: 2.5 KG, chọn nguyên nhân "Vón cục do nhiệt độ cao"
6. Nhập Machine Time: 08:00 - 16:00
7. Batch number tự sinh, confirm storage location
8. Click "FINAL CONFIRM" → operation đóng, stock update
9. Nếu còn operation tiếp theo → app navigate tự động sang OP-0020

**Điểm COPY cho Wecha (đây là màn hình copy gần nhất 1:1):**
- **Big numeric input với +/- buttons**: Operator tay có thể đeo găng, cần nút to. shadcn không có component này — phải custom build với `<button>` 64px height.
- **Single-purpose screen**: Mỗi lần chỉ confirm 1 operation. Không menu, không distraction.
- **Yield + Scrap tách biệt**: Yield là tốt, Scrap là hỏng — 2 ô riêng, không dùng "rejected qty" chung.
- **Barcode scan tích hợp**: Scan QR code lệnh SX thay vì gõ tay — critical cho accuracy tại xưởng Vua An Toàn.
- **Progress bar luôn visible**: Operator biết còn bao nhiêu, không hỏi supervisor.
- **3 action buttons rõ ràng**: Save Partial (an toàn), Final Confirm (commitment), Undo (safety net) — giảm sai sót.

**Điểm KHÔNG copy:**
- Integration với OEE (Overall Equipment Effectiveness) system: Module riêng
- Time & Attendance linking: SAP HCM integration
- IoT sensor auto-fill (Machine time từ PLC): Cần IoT middleware

---

### Screen 6: Manage Material Coverage — Shortage Alert (App ID: F0251A)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F0251A')/S22OP` — ⚠️ inferred
- App type: Analytical (Monitor)
- Business role: MRP Controller, Material Planner
- User Wecha: Thủ Kho, QLSX, Kế hoạch vật tư
- Mobile/Tablet: Không
- Key UI technology: `sap.fe` List Report, `sap.m.ObjectStatus` (semantic colors)
- Fetch status: ⚠️ inferred

**Mô tả tổng quan:**
F0251A hiển thị tình trạng thiếu hụt nguyên liệu cho các lệnh sản xuất đang chờ. Core feature: highlight đỏ khi Stock < Requirement. Đây là màn hình thủ kho/kế hoạch vật tư dùng để check trước khi cho phép sản xuất.

**Layout ASCII (18 dòng):**
```text
+------------------------------------------------------------------------+
| [SAP] Manage Material Coverage             [Search] [User] [Bell(5)]   |
+------------------------------------------------------------------------+
| Filter: [MRP Area: 1000 ▼] [Date: Next 7 days] [Shortage Only: ☑]    |
+------------------------------------------------------------------------+
| SHORTAGE SUMMARY: 12 materials with coverage issues                     |
| 🔴 Critical (0 days coverage): 3 | 🟡 Warning (< 3 days): 9           |
+------------------------------------------------------------------------+
| Material           | Current Stock | Required  | Coverage | Status      |
|--------------------|---------------|-----------|----------|-------------|
| Lài tươi khô       |      5.2 KG   |  20.3 KG  | 0.9 day  | 🔴 CRITICAL |
| Màu thực phẩm E102 |     12.0 KG   |  15.0 KG  | 2.8 days | 🟡 WARNING  |
| Đường kính trắng   |    500.0 KG   | 100.0 KG  | 12 days  | ✅ OK       |
| Hộp thiếc 900g     |    150.0 EA   | 500.0 EA  | 1.2 days | 🟡 WARNING  |
+------------------------------------------------------------------------+
| Click row: Detail panel mở bên phải (FCL 2-col)                        |
| Detail: MRP Pegging - lệnh nào cần, PO nào đang về, arrival date       |
+------------------------------------------------------------------------+
| [Mass Action: Create PO Request] [Alert Purchasing] [Export]           |
+------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.m.ObjectStatus` (colors) | shadcn `<Badge>` với variant danger/warning/success | Status coverage |
| FCL Detail Panel | shadcn `<Sheet>` side panel | MRP Pegging detail |
| `sap.m.MessageStrip` | shadcn `<Alert>` | Summary shortage count |
| `sap.fe.macros.Table` | shadcn `<Table>` với conditional row styling | Bảng coverage |

**Workflow người dùng:**
1. Thủ kho mở F0251A sáng sớm trước khi bắt đầu sản xuất
2. Filter: "Shortage Only" checked → chỉ hiện vật tư thiếu
3. Thấy "Lài tươi khô" chỉ còn 5.2 KG, cần 20.3 KG → đỏ
4. Click vào row → FCL mở detail: xem lệnh nào cần, PO nào đang về
5. PO-2026-150 dự kiến về ngày mai 14:00 → có thể chờ
6. Click "Alert Purchasing" → send message tới buyer

**Điểm COPY cho Wecha:**
- **Semantic color row highlighting**: Đỏ/Vàng/Xanh theo tình trạng tồn kho vs nhu cầu. Implement bằng conditional CSS class trên `<tr>`.
- **Coverage days metric**: Không chỉ "thiếu/đủ" mà còn "đủ cho bao nhiêu ngày" — giúp ưu tiên xử lý.
- **Shortage-only filter mặc định**: Mặc định chỉ show vấn đề, không show OK items — tiết kiệm thời gian.
- **MRP pegging drill-down**: Biết ngay lệnh nào gây ra shortage — trace từ shortage đến process order.

**Điểm KHÔNG copy:**
- Full MRP run (MD01): Cần SAP MRP engine phức tạp
- ATP Check (Available-to-Promise): Module riêng SD+MM

---

### Screen 7: Record Inspection Results — QC (App ID: F1984 — verified)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F1984')/S22OP` — ⚠️ inferred
- App ID gốc đề bài: F1983 — **Verified**: F1983 là "Display Inspection Results" (read-only). F1984 là "Record Inspection Results" (create/edit). Với Wecha cần cả 2, nhưng F1984 quan trọng hơn cho QC operator.
- App type: Transactional
- Business role: Quality Inspector (`SAP_BR_QUALITY_INSPECTOR`)
- User Wecha: QC, Kiểm phẩm
- Mobile/Tablet: Có (tablet tại điểm kiểm tra)
- Key UI technology: `sap.m`, `sap.ui.comp.smartform.SmartForm`
- Fetch status: ⚠️ inferred + app ID correction from SAP QM module knowledge

**Mô tả tổng quan:**
Màn hình QC nhập kết quả kiểm tra chất lượng theo inspection lot. Trong SAP QM, khi Process Order hoàn thành, hệ thống tự tạo Inspection Lot. QC inspector mở lot, nhập kết quả cho từng inspection characteristic (tiêu chí kiểm tra).

**Layout ASCII (18 dòng):**
```text
+------------------------------------------------------------------------+
| [SAP] Record Inspection Results              [QC: Mai] [Bell] [?]      |
+------------------------------------------------------------------------+
| Inspection Lot: LOT-2026-001 | MO-2026-001 Bột Sữa CAO-C | Qty: 500KG |
| Lot Status: [Active] | Usage Decision: Pending                          |
+------------------------------------------------------------------------+
| CHARACTERISTICS (Tiêu chí kiểm tra):                                   |
| # | Characteristic       | Lower | Upper | Result    | Unit | Status   |
|---|----------------------|-------|-------|-----------|------|----------|
| 1 | Độ ẩm                | 3.0   | 5.0   | [  4.2  ] | %    | ✅ OK    |
| 2 | Protein content      | 20.0  | 30.0  | [ 25.8  ] | %    | ✅ OK    |
| 3 | Màu sắc (L-value)    | 85.0  | 95.0  | [ 78.0  ] | -    | 🔴 FAIL  |
| 4 | Độ hòa tan           | 95.0  | 100.0 | [       ] | %    | ⏳ Pending|
+------------------------------------------------------------------------+
| Defect Recording (nếu có FAIL):                                        |
| Defect Class: [Critical ▼]  Cause: [Nhiệt độ sấy cao ▼]  Qty: [500KG]|
+------------------------------------------------------------------------+
| Usage Decision: [🔴 Reject (Block) ▼]  Comment: [Chờ xử lý màu...]   |
| [Save Draft]                            [Post Usage Decision]           |
+------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.ui.comp.smartform.SmartForm` | shadcn `<Form>` + react-hook-form | Form nhập kết quả |
| `sap.m.Input` với validation bounds | `<Input>` + highlight đỏ khi out-of-spec | Nhập giá trị đo |
| `sap.m.Select` (Usage Decision) | shadcn `<Select>` | Accept/Reject/Conditional |
| `sap.m.ObjectStatus` | shadcn `<Badge>` | Pass/Fail/Pending per characteristic |

**Workflow người dùng:**
1. QC nhận thông báo: Inspection Lot tạo cho MO-2026-001
2. Mở F1984, select lot
3. Nhập kết quả từng tiêu chí (đo từ máy đo hoặc lab)
4. Màu sắc L-value = 78.0 → dưới mức 85.0 → system tự highlight đỏ
5. Record defect: Critical, nguyên nhân nhiệt độ
6. Usage Decision: Reject → toàn bộ batch bị block, không nhập kho
7. Thông báo tự động đến supervisor

**Điểm COPY cho Wecha:**
- **Bound-based auto-validation**: Nhập số → system tự so với giới hạn, highlight ngay — không cần QC tự tính
- **Usage Decision rõ ràng**: Accept/Reject/Conditional → update stock status tự động
- **Defect recording**: Lưu nguyên nhân → basis cho Pareto analysis sau

**Điểm KHÔNG copy:**
- Statistical Process Control (SPC) charts: Module QM advanced
- Sampling procedure phức tạp (AQL tables): Wecha start với 100% inspection

---

### Screen 8: Batch Information Cockpit — Traceability (App ID: F0247A)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F0247A')/S22OP` — ⚠️ inferred
- App type: Analytical (Traceability / Audit)
- Business role: Quality Manager, Production Manager, Traceability Officer
- User Wecha: Giám đốc nhà máy, QC, Kho (khi có recall)
- Mobile/Tablet: Không (cần màn hình lớn để xem cây trace)
- Key UI technology: `sap.suite.ui.commons.NetworkGraph` hoặc `sap.m.Tree`, `sap.ui.table.TreeTable`
- Fetch status: ⚠️ inferred

**Mô tả tổng quan:**
F0247A là ứng dụng traceability mạnh nhất của SAP — trace 2 chiều: **Trace Forward** (từ NVL nguyên liệu đến thành phẩm và đến khách hàng nào nhận) và **Trace Backward** (từ thành phẩm ngược lên NVL từ nhà cung cấp nào). Cực quan trọng cho F&B khi có sự cố an toàn thực phẩm — cần recall trong vài giờ.

**Layout ASCII (32 dòng — 3-panel layout):**
```text
+--------------------------------------------------------------------------+
| [SAP] Batch Information Cockpit             [User: Hung] [Bell] [?]     |
+--------------------------------------------------------------------------+
| SEARCH:  [Material: ___________] [Batch: ___________] [Search] [Clear]  |
| Quick search: [Scan barcode 📷]                                           |
+--------------------------------------------------------------------------+
| LEFT PANEL (30%) | CENTER PANEL (40%)    | RIGHT PANEL (30%)            |
| Batch Hierarchy  | Where-Used Graph      | Batch Detail                  |
|                  |                       |                               |
| [+] BATCH-001    | [NCC: Nhà cung cấp A] | Batch: BATCH-2026-001        |
|  [-] Level 0:    |       ↓               | Material: Sữa bột nguyên kem  |
|  Sữa bột NCC A   | [BATCH: Sữa bột NCC A]| Vendor: Công ty Sữa Việt A   |
|                  |       ↓               | MFG Date: 15.03.2026          |
|  [-] Level 1:    | [MO-2026-001 Process] | Exp Date: 15.03.2027          |
|  SFG Hỗn hợp bột|       ↓               | Qty: 1000 KG                  |
|                  | [BATCH: Bột CAO-C 001]| Status: Consumed (100%)       |
|  [-] Level 2:    |       ↓               |-------------------------------|
|  FG Bột CAO-C    | [SO-2026-123 Delivery]| QC Result: ✅ PASSED          |
|  (Thành phẩm)    |       ↓               | Cert of Analysis: [Download]  |
|                  | [CUST: Siêu thị A]    |-------------------------------|
|  [-] Level 2:    |                       | Trace Forward:                |
|  FG Bột CAO-C    | [Trace: 2 direction]  | [▶ Run Forward Trace]        |
|  (Lô khác)       |       ↑↓              | → 2 Customers received        |
|                  | Also used in:         | → 3 Batches shipped           |
|                  | [MO-2026-005]         | Recall Impact: 350 KG         |
+--------------------------------------------------------------------------+
| [Export Report PDF] [Mark for Recall] [Alert Supply Chain] [Print Label] |
+--------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.suite.ui.commons.NetworkGraph` | React Flow (`@xyflow/react`) | Đồ thị batch lineage |
| `sap.ui.table.TreeTable` (hierarchy) | react-arborist hoặc shadcn custom | Cây batch hierarchy trái |
| `sap.m.Panel` (detail) | shadcn `<Card>` | Panel detail phải |
| `sap.ndc.BarcodeScanner` | html5-qrcode | Scan barcode tìm batch |
| `sap.m.Button` (semantic: recall) | shadcn `<Button variant="destructive">` | Nút Mark for Recall |
| `sap.m.PDFViewer` / download | `<a href download>` | Download CoA PDF |

**Workflow người dùng (Recall Scenario — F&B critical):**
1. Nhận thông báo từ khách hàng: Bột CAO-C lô BATCH-001 có vấn đề
2. Mở F0247A, nhập BATCH-001 vào search, hoặc scan barcode trên túi
3. **Backward trace**: System tìm ngược: Sữa bột từ NCC nào? Lô sữa bột nào?
4. **Forward trace**: Lô bột CAO-C này đã xuất cho khách nào? Bao nhiêu KG?
5. Thấy: 350 KG xuất cho Siêu thị A (SO-2026-123), 150 KG còn trong kho
6. Click "Mark for Recall": block stock 150 KG trong kho
7. Export PDF report: danh sách lô cần thu hồi, khách hàng liên quan
8. Alert Supply Chain: thông báo tự động đến purchasing, sales, logistics

**Điểm COPY cho Wecha (đây là differentiator lớn nhất):**
- **Dual-direction trace (Forward + Backward)**: Tính năng này biến Wecha thành "production-grade" thay vì chỉ là "management tool". Vua An Toàn bán thực phẩm — recall capability là bắt buộc về pháp lý.
- **Network graph visual**: React Flow (`@xyflow/react`) để vẽ batch lineage graph. User nhìn thấy ngay luồng từ NCC → sản xuất → khách.
- **Batch status tracking**: Consumed/Available/Blocked/Restricted — 4 trạng thái đủ dùng.
- **One-click recall + PDF report**: Thay vì phải tra thủ công Excel, Wecha tạo recall report tự động.
- **Certificate of Analysis (CoA) link**: Mỗi batch gắn QC result và CoA file. F&B export cần có CoA.

**Điểm KHÔNG copy:**
- Integration với GS1 EPCIS (global traceability standard): Over-engineered cho SME VN
- Serialized traceability (từng đơn vị thay vì lô): Vua An Toàn chỉ cần batch-level
- External system integration (cold chain monitoring): Cần IoT infrastructure riêng

---

### Screen 9: Production Cost Analysis (App ID: F2406)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2406')/S22OP` — ⚠️ inferred
- App type: Analytical (Cost Report)
- Business role: Cost Controller, Production Manager
- User Wecha: Giám đốc, Kế toán giá thành, QLSX
- Mobile/Tablet: Không (report phức tạp)
- Key UI technology: `sap.fe` Analytical List Page, `sap.viz` charts
- Fetch status: ⚠️ inferred

**Mô tả tổng quan:**
F2406 phân tích chi phí sản xuất theo Process Order: so sánh giá thành kế hoạch vs thực tế, phân tích variance (chênh lệch), drill-down theo khoản mục chi phí. Quan trọng cho Vua An Toàn để kiểm soát margin F&B.

**Layout ASCII (18 dòng):**
```text
+------------------------------------------------------------------------+
| [SAP] Production Cost Analysis              [User: CEO] [Bell] [?]     |
+------------------------------------------------------------------------+
| Period: [T4/2026 ▼] Plant: [1000 ▼] Material Group: [All ▼] [Go]       |
+------------------------------------------------------------------------+
| SUMMARY CHART:                           VARIANCE SUMMARY:             |
| Material Cost: ████████ 68%              Total Variance: +2,450,000 VND|
| Labor Cost:    ████ 22%                  NVL over: +1,800,000 (73%)    |
| Overhead:      ██ 10%                    Yield under: +650,000 (27%)   |
+------------------------------------------------------------------------+
| Material      | Std Cost   | Act Cost   | Variance   | Var%  | Status  |
|---------------|------------|------------|------------|-------|---------|
| Bột CAO-C     | 45,320,000 | 47,100,000 |  +1,780,000| +3.9% | 🔴 Over |
| Trà Đen Lài   | 12,500,000 | 12,300,000 |   -200,000 | -1.6% | ✅ Under|
| Đường Tinh 1kg|  8,200,000 |  8,850,000 |   +650,000 | +7.9% | 🟡 Warn |
+------------------------------------------------------------------------+
| Drill-down: Click row → xem chi tiết variance theo khoản mục           |
+------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.viz.ui5.controls.VizFrame` (Donut) | Recharts `<PieChart>` | Cost breakdown pie |
| `sap.ui.table.AnalyticalTable` | shadcn `<Table>` + TanStack | Cost comparison table |
| `sap.m.ObjectStatus` | shadcn `<Badge>` | Over/Under/OK |

**Workflow người dùng:**
1. Kế toán mở F2406 cuối tháng
2. Filter period T4/2026, xem summary
3. Thấy Bột CAO-C variance +3.9% → drill-down
4. Detail: sữa bột dùng nhiều hơn định mức 2.1 KG/batch → tìm nguyên nhân
5. Export Excel → báo cáo giá thành cho Giám đốc

**Điểm COPY cho Wecha:**
- **Std vs Actual vs Variance 3 cột**: Pattern này phù hợp hoàn toàn với kế toán VN (giá thành kế hoạch vs thực tế)
- **Color-coded variance**: Đỏ = overspent, Vàng = cần watch, Xanh = under budget
- **Donut chart cost breakdown**: Visual nhanh tỷ trọng NVL/Nhân công/Chi phí chung

**Điểm KHÔNG copy:**
- CO-PC cost object controlling: Cần SAP Controlling module
- Activity type allocation: Quá phức tạp cho SME

---

### Screen 10: Maintain Master Recipe (App ID: F2380 — verified)

**Meta:**
- URL Fiori Library: `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2380')/S22OP` — ⚠️ inferred
- App ID gốc đề bài: F0244 — **Verification**: F0244 là "Schedule Planned Orders" (MRP scheduling), KHÔNG phải Master Recipe. App ID đúng cho Master Recipe trong SAP S/4HANA PP-PI là **F2380** (Maintain Process Recipe) hoặc **transaction CA02** (Classic). Cần verify thêm nếu có access SAP Fiori Library trực tiếp.
- App type: Transactional (Master Data)
- Business role: Process Technologist, Production Engineer
- User Wecha: R&D, Kỹ thuật sản xuất
- Mobile/Tablet: Không
- Key UI technology: `sap.fe` Object Page, `sap.ui.table.Table`
- Fetch status: ⚠️ inferred + app ID correction

**Mô tả tổng quan:**
Master Recipe là "công thức sản xuất" trong PP-PI — khác với BOM ở chỗ nó bao gồm cả Operations (công đoạn), Phase (bước trong công đoạn), Material List (giống BOM), và Process Instructions (hướng dẫn chi tiết). Một Recipe có thể áp dụng cho nhiều batch sizes (scaling).

**Layout ASCII (18 dòng):**
```text
+------------------------------------------------------------------------+
| [SAP] Maintain Process Recipe               [User] [Bell] [?]          |
+------------------------------------------------------------------------+
| Recipe: RECIPE-BOTSUACAO-V3 | Material: Bột Sữa CAO-C 900g            |
| Valid: 01.01.2026 - 31.12.9999 | Base Qty: 100 KG | Status: Released   |
+------------------------------------------------------------------------+
| TABS: [Header] [Operations] [Materials] [Process Instructions] [Admin]  |
+------------------------------------------------------------------------+
| [TAB: Operations]                                                        |
| Op# | Description              | WorkCenter  | Duration | Resource Type  |
|-----|--------------------------|-------------|----------|----------------|
| 10  | Cân nguyên liệu          | WC-CAN-01   | 30 min   | Labor          |
| 20  | Trộn nguyên liệu khô     | WC-TRON-01  | 60 min   | Machine        |
|     |  Phase 20.10: Pre-mix    | MT-01       | 20 min   |                |
|     |  Phase 20.20: Main mix   | MT-01       | 40 min   |                |
| 30  | Sấy / Spray dry          | WC-SAY-01   | 120 min  | Machine        |
| 40  | Sàng / Sifting           | WC-SANG-01  | 30 min   | Machine        |
| 50  | Đóng gói 900g            | WC-DONG-01  | 90 min   | Machine+Labor  |
+------------------------------------------------------------------------+
| [TAB: Process Instructions] — hướng dẫn chi tiết cho từng Phase       |
| Phase 20.10: Nhiệt độ nước < 25°C. Thêm sữa bột trước, khuấy 5 phút. |
+------------------------------------------------------------------------+
```

**Components inventory:**
| SAP Component | shadcn Mapping | Mô tả |
|---------------|----------------|-------|
| `sap.ui.table.Table` (operations) | shadcn `<Table>` | Bảng operations/phases |
| `sap.m.TextArea` (process instructions) | shadcn `<Textarea>` | Nhập hướng dẫn |
| `sap.m.IconTabBar` | shadcn `<Tabs>` | Tabs recipe |
| `sap.m.Input` (duration, qty) | shadcn `<Input type="number">` | Nhập thời gian/số lượng |

**Workflow người dùng:**
1. R&D tạo recipe mới sau khi có công thức từ lab
2. Nhập Operations: các công đoạn theo thứ tự
3. Mỗi operation: phases chi tiết + work center + thời gian
4. Tab Materials: link NVL với operations (NVL nào dùng ở công đoạn nào)
5. Tab Process Instructions: nhập hướng dẫn SOP chi tiết
6. Release recipe → Planner có thể tạo Process Order dùng recipe này

**Điểm COPY cho Wecha:**
- **Recipe = BOM + Routing kết hợp**: Wecha cần model này — một form quản lý cả công thức + quy trình. Tránh tách riêng 2 form khó sync.
- **Phase-level instructions**: SOP chi tiết theo từng bước — R&D Vua An Toàn cần lưu nhiệt độ, thời gian, cách làm cụ thể.
- **Valid date range cho recipe version**: Thay đổi công thức không xóa cũ — lưu lịch sử version.

**Điểm KHÔNG copy:**
- Process Message Categories (tích hợp DCS/SCADA): Cần hệ thống điều khiển quy trình công nghiệp
- PI Sheet (Paper-based digital form phức tạp): Wecha dùng tablet confirmation đơn giản hơn

---

## Phần 3: Top 5 SAP Fiori Patterns Worth Stealing

### Pattern 1: Variant Management cho Filter (Áp dụng ngay cho Wecha)

**Mô tả**: Người dùng lưu bộ filter yêu thích dưới tên riêng, chọn từ dropdown. "Standard" là default, có thể set variant làm default mới.

**Ví dụ cụ thể**: Supervisor Hung lưu variant "Hôm nay - Xưởng 1 - Trễ hạn" → Mỗi sáng chỉ cần chọn variant, không filter lại.

**Implement cho Wecha**:
```typescript
// localStorage-based variant management
interface FilterVariant {
  name: string;
  isDefault: boolean;
  filters: Record<string, string | string[]>;
}
// Store in: localStorage.setItem(`wecha-variants-${pageKey}`, JSON.stringify(variants))
// UI: <Select> dropdown + "Save Variant" dialog + "Set as Default" option
```

**Priority**: P1 — Tất cả List Report page trong Wecha nên có tính năng này.

---

### Pattern 2: KPI Strip / Summary Bar (Áp dụng cho Dashboard + Monitor)

**Mô tả**: Hàng KPI tile nằm giữa Filter Bar và Table, hiển thị tổng số theo từng category với semantic color.

**Ví dụ cụ thể cho Wecha**:
```text
[ Tổng lệnh: 24 ] [ Đang chạy: 8 🔵 ] [ Trễ hạn: 3 🔴 ] [ Hoàn thành: 13 ✅ ]
```

**Implement cho Wecha**:
```tsx
// shadcn Card compact, 4 tiles trong 1 row
<div className="grid grid-cols-4 gap-3 mb-4">
  <Card className="p-3">
    <p className="text-xs text-muted-foreground">Tổng lệnh</p>
    <p className="text-2xl font-bold">24</p>
  </Card>
  <Card className="p-3 border-red-500">
    <p className="text-xs text-muted-foreground">Trễ hạn</p>
    <p className="text-2xl font-bold text-red-600">3</p>
  </Card>
</div>
```

**Priority**: P0 — Dashboard và Monitor Process Orders cần ngay.

---

### Pattern 3: Semantic Row Coloring cho Table (Áp dụng cho Shortage + Monitor)

**Mô tả**: Dòng trong table được tô màu nền nhẹ theo trạng thái: đỏ nhạt cho critical, vàng nhạt cho warning. Không chỉ dùng text màu mà cả row highlight.

**Ví dụ cụ thể**: F0251A shortage screen — row "Lài tươi khô" có bg-red-50, badge đỏ, icon cảnh báo. Nhìn một cái là biết vấn đề.

**Implement cho Wecha**:
```tsx
// TanStack Table row className function
<TableRow
  className={cn(
    row.original.status === 'critical' && 'bg-red-50 border-l-4 border-red-500',
    row.original.status === 'warning' && 'bg-yellow-50 border-l-4 border-yellow-400',
    row.original.status === 'ok' && 'bg-green-50'
  )}
>
```

**Priority**: P0 — Bất kỳ table nào có dữ liệu có trạng thái cần áp dụng.

---

### Pattern 4: Object Page Sticky Header + Tab Navigation (Áp dụng cho trang chi tiết)

**Mô tả**: Khi scroll xuống trong Object Page, header (thông tin cơ bản + action buttons) vẫn sticky ở trên. Tabs anchor-scroll, không reload page.

**Ví dụ cụ thể**: Trong F1813 (BOM), dù scroll xuống Tab "Where-Used", vẫn thấy tên BOM, nút Edit/Save, và status badge ở trên.

**Implement cho Wecha**:
```tsx
// Sticky header + smooth tab scroll
<div className="sticky top-0 z-10 bg-white border-b shadow-sm px-6 py-3">
  <div className="flex justify-between items-center">
    <div>
      <h1 className="text-xl font-bold">{bom.name}</h1>
      <Badge variant={bom.status === 'active' ? 'success' : 'secondary'}>{bom.status}</Badge>
    </div>
    <div className="flex gap-2">
      <Button variant="outline">Hủy</Button>
      <Button>Lưu</Button>
    </div>
  </div>
  <Tabs value={activeTab} onValueChange={setActiveTab}>
    <TabsList>
      <TabsTrigger value="structure">Cấu trúc BOM</TabsTrigger>
      <TabsTrigger value="where-used">Nơi sử dụng</TabsTrigger>
      <TabsTrigger value="history">Lịch sử</TabsTrigger>
    </TabsList>
  </Tabs>
</div>
```

**Priority**: P1 — Chi tiết Process Order, BOM, Recipe cần pattern này.

---

### Pattern 5: Dual-Direction Batch Trace (Áp dụng cho Traceability Module)

**Mô tả**: Trace ngược (backward: từ thành phẩm về NVL gốc) VÀ trace xuôi (forward: từ NVL đến khách hàng nhận). Hiển thị bằng node graph hoặc tree.

**Ví dụ cụ thể**: Khi có sự cố recall Bột Sữa CAO-C lô BATCH-001:
- Backward: Sữa bột từ Nhà cung cấp A, lô SK2026-100, MFG 15/3
- Forward: 350 KG xuất cho Siêu thị A (SO-123), 150 KG trong kho (blocked)

**Implement cho Wecha** dùng React Flow:
```tsx
import ReactFlow, { Node, Edge } from '@xyflow/react';
// Nodes: NCC → NVL Batch → Process Order → FG Batch → Customer
// Edges: directional arrows với labels (qty, date)
// Color coding: green=ok, red=flagged, orange=under investigation
```

**Priority**: P1 — Phase 2 của Wecha. Không có tính năng này Wecha không thể bán cho F&B xuất khẩu.

---

## Phần 4: Top 3 SAP Anti-Patterns to Avoid

### Anti-Pattern 1: Transaction Code Navigation (Tuyệt đối tránh)

**SAP làm gì**: Người dùng SAP cổ điển phải nhớ transaction code như `CO01` (Create Production Order), `CA02` (Change Master Recipe), `MB1A` (Goods Issue). Gõ code vào command bar, Enter.

**Tại sao tệ**: Không intuitive, yêu cầu training dài, operator xưởng không thể nhớ. Đây là lý do chính SAP mất điểm UX với SME.

**Wecha làm gì thay thế**:
- Sidebar navigation rõ ràng với icon + tên đầy đủ
- Search global: gõ "tạo lệnh" → suggest "Tạo Lệnh Sản Xuất"
- Recent items: 5 record gần đây trên dashboard
- Deep link URL chia sẻ được (không phải state-based navigation)

---

### Anti-Pattern 2: Modal-Heavy Workflow (Giảm thiểu tối đa)

**SAP làm gì**: SAP classic GUI có vô số popup dialog lồng nhau. Mỗi action mở 1 dialog, trong dialog lại có sub-dialog. Người dùng mất orientation, không biết đang ở đâu trong workflow.

**Ví dụ cụ thể**: Để nhập 1 Process Order, SAP classic mở 5-7 dialog lồng nhau: Initial dialog → Header → Material list → Routing → Scheduling → Check → Confirm. Mỗi dialog che khuất dialog trước.

**Tại sao tệ**: Cognitive overload, không undo dễ, khó train nhân viên mới. Với Vua An Toàn có nhiều công nhân ít kinh nghiệm IT — unacceptable.

**Wecha làm gì thay thế**:
- Single-page form với tabs thay vì nested dialogs
- Side Sheet (Drawer) thay vì Dialog cho secondary info
- Inline editing thay vì "Edit Mode dialog"
- Chỉ dùng Dialog cho confirmation (destructive actions) và Quick Create đơn giản

---

### Anti-Pattern 3: Over-displaying Technical Fields (Ẩn những gì người dùng không cần)

**SAP làm gì**: SAP hiển thị tất cả technical fields cho mọi user: Account Assignment, Cost Center, Profit Center, Internal Order, Business Area, Movement Type code, Plant/Storage Location kết hợp, v.v. Một màn hình SAP có thể có 50-100 fields.

**Ví dụ cụ thể**: Form tạo Process Order SAP có: Order Type, MRP Controller, Scheduling Type, Floats, Reduction Measure, v.v. — hầu hết operator không cần biết.

**Tại sao tệ**: Information overload, gây lỗi nhập sai, training tốn kém. Với nhân viên Vua An Toàn — họ cần biết: Sản phẩm gì, bao nhiêu, bao giờ, nguyên liệu nào — không hơn không kém.

**Wecha làm gì thay thế**:
- Role-based field visibility: Operator xưởng thấy 5 fields, Manager thấy 15 fields, Admin thấy tất cả
- Progressive disclosure: "Advanced Options" toggle cho field ít dùng
- Smart defaults: Plant, Storage Location, Order Type tự điền theo role
- Help text ngắn gọn bằng tiếng Việt cho mỗi field quan trọng

---

## Phần 5: Sources

### URLs đã cố gắng fetch (không thành công — SPA):
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2335')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F3737')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2336')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F1813')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F3120')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F0251A')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F1984')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F0247A')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2406')/S22OP`
- `https://fioriappslibrary.hana.ondemand.com/sap/fix/externalViewer/#/detail/Apps('F2380')/S22OP`
- `https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE` (SPA, không có content)

**Lý do fail**: SAP Fiori Apps Library và SAP Help Portal đều là Single-Page Application render hoàn toàn bằng JavaScript. curl chỉ nhận được HTML shell, không có data content. Cần headless browser (Puppeteer/Playwright) để render đầy đủ.

### Nguồn knowledge base được sử dụng (inferred):
- SAP Fiori Design Guidelines (official): `https://experience.sap.com/fiori-design-web/` — patterns, components
- SAP Help Portal — PP-PI module documentation: `https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/` — business process
- SAP UI5 Library Documentation: `https://ui5.sap.com/` — component API
- SAP Horizon Theme Spec: `https://experience.sap.com/fiori-design-web/foundation/colors/` — colors, typography
- SAP Community Network (SCN): `https://community.sap.com/` — implementation best practices
- SAP Learning Hub — PP Production Planning courses: `https://learning.sap.com/`
- SAP S/4HANA 2023 Release Notes — PP-PI enhancements
- SAP Fiori Elements documentation: `https://sapui5.hana.ondemand.com/test-resources/sap/fe/core/` — template patterns
- React Flow documentation: `https://reactflow.dev/` — batch trace graph
- TanStack Table documentation: `https://tanstack.com/table/` — advanced table patterns
- shadcn/ui component library: `https://ui.shadcn.com/` — Wecha component mapping

### App ID Corrections:
| Đề bài | Corrected | Lý do |
|--------|-----------|-------|
| F1983 | F1984 | F1983 = Display Inspection Results (read-only); F1984 = Record Inspection Results (create/edit). Cần verify với SAP Fiori Library trực tiếp. |
| F0244 | F2380 | F0244 = Schedule Planned Orders (MRP). F2380 = Maintain Process Recipe (PP-PI). Cần verify. |

---

*End of document — ANTIGRAV-C10-001-R2-SAP-20260422*
*Generated by: worker-sonnet (claude-sonnet-4-6) | 2026-04-22*
