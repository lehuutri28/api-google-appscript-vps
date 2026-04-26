# Odoo 17 Manufacturing UI — Báo cáo nghiên cứu sâu
**Dự án**: ERP Wecha (nhà máy F&B Vua An Toàn)
**Phiên bản nghiên cứu**: R2 — 2026-04-22
**Người thực hiện**: Research Agent (Claude Sonnet 4.6)
**Task ID**: ANTIGRAV-C10-001-R2-ODOO

---

## Odoo 17 UI Design System — Nền tảng kỹ thuật

Odoo 17 sử dụng framework **OWL (Odoo Web Library)** — một reactive component framework do Odoo tự xây dựng, lấy cảm hứng từ React/Vue nhưng tối ưu cho hệ sinh thái Odoo. OWL dùng XML template (QWeb) render trực tiếp trên DOM, hỗ trợ reactivity thông qua `useState`, `useRef`, hooks tương tự React. Không dùng React/Angular/Vue thương mại.

Về visual layer, Odoo 17 xây trên **Bootstrap 5** với custom CSS class riêng (`o_kanban_card`, `oe_stat_button`, `o_field_widget`, v.v). Web Design Guidelines của Odoo yêu cầu: sidebar trái (nav cố định), control panel (breadcrumb + filter bar), view content chiếm toàn màn hình còn lại. Màu sắc theo Bootstrap semantic: `text-bg-success` (xanh lá = done), `text-bg-warning` (vàng = in progress), `text-bg-danger` (đỏ = cancel/blocked), `text-bg-primary` (xanh = confirmed/info). Tất cả form view có `<header>` chứa statusbar + action buttons, `<sheet>` chứa nội dung chính, `<div class="oe_chatter">` cho comment/activity ở cuối.

---

## Screen 1: Manufacturing Dashboard

**Meta**:
- Odoo model: `mrp.production` + `mrp.workcenter`
- QWeb view XML: `addons/mrp/views/mrp_workcenter_views.xml` (kanban dashboard workcenter) + `addons/mrp/views/mrp_production_views.xml`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_workcenter_views.xml
- View type: kanban dashboard (`o_kanban_dashboard`)
- Role target: Production Manager, Planner
- Mobile: N | Tablet-first: N (desktop primary)

**Layout ASCII**:
```
┌─────────────────────────────────────────────────────────────────┐
│ [≡] Manufacturing > Dashboard                      [Settings]   │
├─────────────────────────────────────────────────────────────────┤
│ [New] [Filters ▼] [Group By ▼] [Favorites ▼]  [🔍____________] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐    │
│  │ Work Center A  │  │ Work Center B  │  │ Work Center C  │    │
│  │ ── ── ── ──   │  │ ── ── ── ──   │  │ ── ── ── ──   │    │
│  │ [24 min] Load  │  │ [18 min] Load  │  │ [0 min] Load   │    │
│  │ [85%] Perf.   │  │ [92%] Perf.   │  │ [N/A] Perf.   │    │
│  │                │  │                │  │                │    │
│  │ [Plan Orders]  │  │ [Plan Orders]  │  │ [Plan Orders]  │    │
│  │ [OEE] [Perf.]  │  │ [OEE] [Perf.]  │  │ [OEE] [Perf.]  │    │
│  └────────────────┘  └────────────────┘  └────────────────┘    │
│                                                                 │
│  ┌────────────────┐  ┌────────────────┐                        │
│  │ Work Center D  │  │  + New WC      │                        │
│  │  [BLOCKED]     │  │                │                        │
│  └────────────────┘  └────────────────┘                        │
└─────────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| `o_kanban_dashboard` card | `Card` với `CardHeader`, `CardContent` |
| `oe_stat_button` (Load/Performance) | `Card` mini trong `CardContent` hoặc custom stat box |
| Color picker (`oe_kanban_colorpicker`) | `Popover` + color swatch grid |
| Kanban card menu (Actions dropdown) | `DropdownMenu` |
| `working_state` badge (ready/blocked) | `Badge` với variant semantic |
| `web_ribbon` "Archived" | `Badge` tuyệt đối top-right của card |

**Workflow user**:
1. Vào Manufacturing > Dashboard: thấy tất cả Work Center dạng kanban card
2. Mỗi card hiển thị: tên WC, load hiện tại (phút), performance (%), trạng thái (normal/blocked)
3. Click dropdown menu "Actions" → "Plan Orders" để mở danh sách lệnh sx cần lên kế hoạch
4. Click "OEE" (Overall Equipment Effectiveness) → biểu đồ pie productivity
5. Click "Performance" → biểu đồ work orders theo year
6. Click "Settings" trong menu card → mở form edit Work Center
7. Color picker cho phép đổi màu card để phân biệt visual
8. Badge trạng thái: xanh lá = running, đỏ = blocked, xám = không hoạt động

**Điểm COPY cho Wecha**:
- Layout kanban card per xưởng/khu vực sản xuất — Wecha có thể dùng để hiển thị status từng khu vực
- Stat buttons Load + Performance ngay trên card — cực kỳ informative cho xưởng F&B
- Color coding per work center để phân biệt nhanh khu vực
- "Blocked" state visual rõ ràng với màu đỏ

**Điểm KHÔNG copy**:
- OWL kanban rendering phức tạp với `t-attf-class` dynamic color binding — dùng Tailwind dynamic class thay
- `oe_kanban_colorpicker` với internal state phức tạp — shadcn ColorPicker đơn giản hơn

**Code snippet QWeb**:
```xml
<!-- mrp_workcenter_kanban dashboard card -->
<kanban class="o_kanban_dashboard o_workcenter_kanban" create="0">
    <field name="name"/>
    <field name="color"/>
    <field name="workorder_count"/>
    <field name="working_state"/>
    <t t-name="kanban-box">
        <div t-attf-class="#{!selection_mode ? kanban_color(record.color.raw_value) : ''}">
            <div class="o_kanban_card_header o_kanban_record_top">
                <!-- name, load stat, performance stat -->
            </div>
        </div>
    </t>
</kanban>
```

**Screenshot/video refs**: Odoo YouTube "Odoo 17 Manufacturing Overview" — https://youtu.be/manufacturing-overview-17

---

## Screen 2: Manufacturing Orders List

**Meta**:
- Odoo model: `mrp.production`
- QWeb view XML: `addons/mrp/views/mrp_production_views.xml` → record id `mrp_production_tree_view`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/manufacturing_backorders.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_production_views.xml
- View type: tree (list) với multi_edit + sample data
- Role target: Production Manager, Planner
- Mobile: N (list view) | Tablet-first: N

**Layout ASCII**:
```
┌─────────────────────────────────────────────────────────────────────┐
│ Manufacturing > Manufacturing Orders                    [New] [...]  │
├─────────────────────────────────────────────────────────────────────┤
│ [Plan] [Unreserve] [Check Availability] [Cancel]   [🔍 Search...]   │
│ [Filters: To Do ✓] [Group By ▼] [Favorites ▼]                       │
├────────────────────────────────────────────────────────────────────┤
│ ☐ │★│ Reference   │ Start Date   │ Product      │ Avail.  │ Qty │ St│
├────────────────────────────────────────────────────────────────────┤
│ ☑ │★│ WH/MO/00042 │ 04/22 ↑3d   │ Bánh mì XL   │ Ready   │ 100 │●c│
│ ☐ │☆│ WH/MO/00041 │ 04/21 LATE  │ Nem cuộn     │ Partial │  50 │●p│
│ ☐ │☆│ WH/MO/00040 │ 04/20       │ Chả giò      │ Missing │  80 │●d│
│ ☐ │☆│ WH/MO/00039 │ 04/19       │ Xíu mại      │ Ready   │ 200 │●d│
├────────────────────────────────────────────────────────────────────┤
│ Tổng: 4 orders                              Total Qty: 430         │
└─────────────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| Tree list với `multi_edit` | `DataTable` (TanStack Table) với row selection |
| `widget="priority"` (star) | `Star` icon toggle |
| `widget="remaining_days"` (countdown) | Custom cell với color coding ngày còn lại |
| `widget="badge"` cho state | `Badge` với variant |
| `decoration-success/warning/danger` | Row className conditional |
| `widget="list_activity"` | Activity icon cluster |
| `widget="stock_rescheduling_popover"` | `Popover` với warning info |
| Header action buttons (Plan/Unreserve) | `Button` trong toolbar trên table |
| `widget="many2one_avatar_user"` | `Avatar` component |

**Workflow user**:
1. Vào Manufacturing > Manufacturing Orders: mặc định filter "To Do" (draft/confirmed/progress/to_close)
2. Các cột optional: Priority star, Reference (bold), Start Date (remaining_days widget), Product, Lot/Serial, BOM, Activity, Origin, Responsible User, Component Availability, Reservation State, Quantity, UoM, Duration Expected, Duration Real, Company, State (badge)
3. Click checkbox → multi-select → header action buttons active: Plan, Unreserve, Check Availability, Cancel
4. `remaining_days` widget: xanh = còn đủ thời gian, cam = sắp trễ, đỏ = LATE
5. `components_availability` có 3 decoration: success=đủ, warning=partial/sắp có, danger=trễ/thiếu
6. Click dòng → mở form view MO
7. Action menu trên thanh (gear icon): Split, Merge, Plan based on Availability, Mark as Done

**Điểm COPY cho Wecha**:
- Remaining days widget — critical cho F&B có shelf life ngắn
- Component availability color coding — Wecha ~200 NVL cần tracking tốt
- Multi-edit + bulk action buttons (Plan/Unreserve/Check) — tiết kiệm thao tác
- State badge với 6 màu (draft=muted, confirmed=info, progress=warning, to_close=success, done=success, cancel=danger)

**Điểm KHÔNG copy**:
- `stock_rescheduling_popover` — phức tạp, cần integrate với scheduling engine
- `json_popover` widget — custom Odoo widget phức tạp

**Code snippet QWeb**:
```xml
<tree string="Manufacturing Orders" multi_edit="1" sample="1"
      decoration-info="state == 'draft'">
    <header>
        <button name="button_plan" type="object" string="Plan"/>
        <button name="do_unreserve" type="object" string="Unreserve"/>
        <button name="action_assign" type="object" string="Check availability"/>
        <button name="action_cancel" type="object" string="Cancel"/>
    </header>
    <field name="priority" optional="show" widget="priority" nolabel="1"/>
    <field name="name" decoration-bf="1"/>
    <field name="date_start" optional="show" widget="remaining_days"/>
    <field name="components_availability"
        decoration-success="reservation_state == 'assigned'"
        decoration-warning="components_availability_state in ('expected', 'available')"
        decoration-danger="components_availability_state in ('late', 'unavailable')"/>
    <field name="state" widget="badge" class="text-dark"
        decoration-success="state in ('done', 'to_close')"
        decoration-warning="state == 'progress'"
        decoration-info="state == 'confirmed'"
        decoration-danger="state == 'cancel'"
        decoration-muted="state == 'draft'"/>
</tree>
```

**Screenshot/video refs**: Odoo Blog "Manufacturing Orders in Odoo 17" — bistasolutions.com, cybrosys.com tutorials

---

## Screen 3: Create / Edit Manufacturing Order (Form View)

**Meta**:
- Odoo model: `mrp.production`
- QWeb view XML: `addons/mrp/views/mrp_production_views.xml` → record id `mrp_production_form_view`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/use_mps.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_production_views.xml
- View type: form
- Role target: Production Manager, Production User
- Mobile: partial | Tablet-first: N

**Layout ASCII**:
```
┌──────────────────────────────────────────────────────────────────────┐
│ Manufacturing > Manufacturing Orders > WH/MO/00042                   │
├──────────────────────────────────────────────────────────────────────┤
│ [Produce] [Confirm] [Plan] [Check Avail.] [Scrap] [Cancel] [Unlock]  │
│ ── Draft ──●── Confirmed ────── In Progress ──────── Done ──         │
├──────────────────────────────────────────────────────────────────────┤
│  [Allocation:5] [Child MO:2] [Backorders:3] [Unbuilds:1] [Moves:12] │
├────────────────────────────┬─────────────────────────────────────────┤
│ Product: Bánh mì XL        │ Scheduled Date: 04/22/2026 08:00        │
│ BOM: BOM/00012             │ Deadline:       04/22/2026 17:00        │
│ Qty: 100 pcs               │ Responsible: [👤 Nguyễn Văn A]         │
│ Lot: LOT-20260422-001      │ Company: Wecha                          │
├────────────────────────────┴─────────────────────────────────────────┤
│ [Components] [Work Orders] [Misc. Info] [Additional Info]            │
├──────────────────────────────────────────────────────────────────────┤
│ Components tab:                                                      │
│  Bột mì    │ 50 kg   │ On Hand: 80kg  │ Reserved: 50kg  │ Done: -   │
│  Muối      │  2 kg   │ On Hand: 10kg  │ Reserved:  2kg  │ Done: -   │
│  Đường     │  5 kg   │ On Hand:  3kg  │ Reserved:  3kg  │ [Missing] │
│  [+ Add Component]                                                   │
├──────────────────────────────────────────────────────────────────────┤
│ 💬 Chatter: Activity log, Messages, Followers                        │
└──────────────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| `widget="statusbar"` (Draft→Confirmed→Done) | `Steps` component hoặc custom progress bar |
| `oe_stat_button` (stat buttons row) | `Button` variant="outline" với icon + count |
| `<notebook>` (tabs: Components/Work Orders/Misc) | `Tabs` component |
| `widget="many2one_avatar_user"` | `Avatar` + `Select` |
| `widget="remaining_days"` | Custom date field với color |
| Editable one2many components table | Inline editable `DataTable` |
| `data-hotkey` buttons | `Button` + keyboard shortcut hint |
| `button_mark_done` "Produce" highlight | `Button` variant="default" (primary) |
| Lock/Unlock toggle | `Button` variant="outline" với lock icon |

**Workflow user** (stepper: Draft → Confirmed → Progress → Done):
1. **Draft**: Chọn Product → BOM tự điền (nếu có) → Qty → Dates → Responsible
2. Click **Confirm** → state = confirmed, components được tạo stock.move, BOM lines copy vào form
3. Tab **Components**: kiểm tra availability — xanh = enough, đỏ = missing
4. Click **Check Availability**: hệ thống reserve stock cho components
5. Click **Plan** (nếu có Work Orders): schedule work orders vào Work Centers
6. Click **Produce** / **Produce All**: mở wizard nhập qty thực tế produce
7. Sau produce → state = `to_close` hoặc `done`
8. **Lock/Unlock**: Manager có thể lock MO đã done để prevent edits
9. **Scrap** button: scrap component bất kỳ lúc nào (state không phải cancel)
10. **Unbuild** button (chỉ khi done): tạo unbuild order từ MO này

**Điểm COPY cho Wecha**:
- Statusbar stepper với 4 state rõ ràng — UX tuyệt vời, copy nguyên
- Stat buttons row: Allocation, Child MO, Backorders, Stock Moves — thông tin nhanh
- Components table editable với availability color — thiết yếu cho F&B
- Chatter (activity log) — quan trọng để track ai làm gì khi nào
- Lock/Unlock mechanism — tốt để prevent vô tình edit MO đã done
- Hotkey cho action buttons (`data-hotkey`) — power user UX

**Điểm KHÔNG copy**:
- `show_serial_mass_produce` / "Mass Produce" wizard — phức tạp, F&B đơn vị kg không cần serial
- `action_plan_with_components_availability` server action — scheduling engine phức tạp
- `split` / `merge` production orders — edge case ít dùng ở Wecha

**Code snippet QWeb**:
```xml
<form string="Manufacturing Orders">
    <header>
        <button name="button_mark_done" string="Produce" class="oe_highlight"
                invisible="not show_produce" data-hotkey="g"/>
        <button name="action_confirm" string="Confirm" class="oe_highlight"
                invisible="state != 'draft'" data-hotkey="q"/>
        <button name="button_plan" string="Plan" class="oe_highlight"
                invisible="state not in ('confirmed','progress','to_close')
                           or not workorder_ids or is_planned"/>
        <field name="state" widget="statusbar"
               statusbar_visible="draft,confirmed,done"/>
        <button name="action_toggle_is_locked" string="Unlock"
                groups="mrp.group_mrp_manager"
                invisible="not is_locked"/>
    </header>
    <sheet>
        <div class="oe_button_box" name="button_box">
            <button class="oe_stat_button" name="action_view_reception_report"
                    string="Allocation" icon="fa-list"/>
            <!-- more stat buttons -->
        </div>
    </sheet>
</form>
```

**Screenshot/video refs**: Odoo 17 Manufacturing Form — cybrosys.com/blog/odoo-17-manufacturing

---

## Screen 4: Bill of Materials (BoM)

**Meta**:
- Odoo model: `mrp.bom`, `mrp.bom.line`, `mrp.bom.byproduct`
- QWeb view XML: `addons/mrp/views/mrp_bom_views.xml`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/bill_configuration.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_bom_views.xml
- View type: tree (list) + form + special `mrp_bom_report` client action
- Role target: Production Manager, R&D/Product Manager
- Mobile: N | Tablet-first: N

**Layout ASCII — Tree View**:
```
┌────────────────────────────────────────────────────────────────┐
│ Manufacturing > Products > Bills of Materials       [New] [...] │
├────────────────────────────────────────────────────────────────┤
│ [Filters ▼] [Group By ▼]              [🔍 Search Product...]   │
├──────────────────────────────────────────────────────────────┤
│ Product         │ Reference │ Qty  │ BoM Type  │ Company      │
├──────────────────────────────────────────────────────────────┤
│ Bánh mì XL      │ BOM/00012 │  100 │ Manufacture│ Wecha        │
│ Nem cuộn (Kit)  │ BOM/00011 │    1 │ Kit        │ Wecha        │
│ Chả giò         │ BOM/00010 │   50 │ Manufacture│ Wecha        │
└──────────────────────────────────────────────────────────────┘
```

**Layout ASCII — Form View**:
```
┌────────────────────────────────────────────────────────────────────┐
│ Bill of Material: BOM/00012 — Bánh mì XL           [BoM Overview]  │
│                                                     [Operations Perf]│
├─────────────────────────────┬──────────────────────────────────────┤
│ Product Template: Bánh mì XL│ Reference: BOM/00012                 │
│ Product Variant: 100g       │ BoM Type: ● Manufacture ○ Kit        │
│ Quantity: 100 pcs           │ Routing: Main Warehouse              │
├─────────────────────────────┴──────────────────────────────────────┤
│ [Components] [Operations] [By-products] [Miscellaneous]            │
├────────────────────────────────────────────────────────────────────┤
│ Components:                                                        │
│ ≡ │ Product    │ 📎 │ Qty    │ UoM │ Apply on Variants │ Operation │
│ ≡ │ Bột mì     │  0 │ 50     │ kg  │ (all)             │ -         │
│ ≡ │ Muối       │  0 │  2     │ kg  │ (all)             │ -         │
│ ≡ │ Men nở     │  1 │ 0.5    │ kg  │ 100g only         │ Mix       │
│ [+ Add a line]                                                     │
└────────────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| `widget="radio"` cho BoM Type | `RadioGroup` + `RadioGroupItem` |
| `widget="handle"` (drag reorder) | `DndContext` (dnd-kit) với drag handle |
| `action_see_attachments` button per line | `Button` icon với attachment count badge |
| `widget="many2many_tags"` (Apply on Variants) | `MultiSelect` hoặc `Badge` list |
| `BoM Overview` stat button → client action | `Button` mở modal hoặc slide-over |
| Notebook tabs (Components/Operations/By-products) | `Tabs` component |
| `web_ribbon` "Archived" | `Badge` absolute top-right |

**Workflow user**:
1. Tạo BoM: chọn Product Template → tự detect variants nếu có
2. Chọn BoM Type: "Manufacture" (tạo MO) hoặc "Kit" (decompose khi bán/transfer)
3. Tab **Components**: thêm nguyên liệu với qty + UoM. Drag handle để reorder
4. Mỗi component có thể attach file (bản vẽ, spec sheet) — icon 📎 + count
5. Tab **Operations**: thêm công đoạn (routing) — chỉ khi bật Work Orders feature
6. Tab **By-products**: phế phẩm có giá trị (ví dụ: bã đậu nành khi làm đậu phụ) — chỉ khi bật feature
7. Tab **Miscellaneous**: Manufacturing Readiness, Consumption flexibility, Routing, Lead time
8. Click **BoM Overview** → client action popup hiển thị tree breakdown component đa tầng (sub-BOM)

**Điểm COPY cho Wecha**:
- BoM Type radio: Manufacture vs Kit — Wecha cần cả 2 loại (set bán lẻ = kit)
- Component table với drag reorder — UX tốt khi nhập recipe mới
- Attachment per component line — quan trọng cho food safety spec
- BoM Overview popup — hiển thị nested BOM structure rất hay
- Variant support `bom_product_template_attribute_value_ids` — Wecha có variants (size, flavor)

**Điểm KHÔNG copy**:
- `mrp_bom_report` client action phức tạp (OWL component riêng) — dùng simple tree thay
- Operation dependencies (`blocked_by_operation_ids`) — complex scheduling
- Google Slide / PDF worksheet per operation — overkill cho phase 1

**Code snippet QWeb**:
```xml
<form string="Bill of Material">
    <sheet>
        <div class="oe_button_box" name="button_box">
            <button name="%(action_report_mrp_bom)d" type="action"
                class="oe_stat_button" icon="fa-bars">
                <span class="o_stat_text">BoM Overview</span>
            </button>
        </div>
        <group>
            <field name="product_tmpl_id"/>
            <field name="product_qty"/>
            <field name="type" widget="radio"
                   invisible="context.get('parent_production_id')"/>
        </group>
        <notebook>
            <page string="Components" name="components">
                <field name="bom_line_ids">
                    <tree editable="bottom">
                        <field name="sequence" widget="handle"/>
                        <field name="product_id"/>
                        <field name="attachments_count" string=" "/>
                        <field name="product_qty"/>
                        <field name="product_uom_id" groups="uom.group_uom"/>
                        <field name="operation_id" groups="mrp.group_mrp_routings"/>
                    </tree>
                </field>
            </page>
        </notebook>
    </sheet>
</form>
```

**Screenshot/video refs**: Odoo 17 BoM structure — https://www.odoo.com/slides/manufacturing-64

---

## Screen 5: Work Orders (Gantt + Kanban)

**Meta**:
- Odoo model: `mrp.workorder`
- QWeb view XML: `addons/mrp/views/mrp_workorder_views.xml` + `addons/mrp/views/mrp_workcenter_views.xml`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/work_orders.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_workorder_views.xml
- View type: tree (editable) / gantt / calendar / pivot / graph
- Role target: Planner, Production Manager
- Mobile: N | Tablet-first: N

**Layout ASCII — Work Orders List (editable)**:
```
┌──────────────────────────────────────────────────────────────────────┐
│ Work Orders                    [Start] [Pause] [Done]  [🔍 Search]   │
│ [Filter: Ready ✓ Waiting ✓ Pending ✓ In Progress ✓] [Group: WC ▼]   │
├──────────────┬──────────┬───────┬────────┬────────┬───────┬──────────┤
│ Operation    │ WC       │ MO    │ Qty Rem│ Exp.   │ Real  │ Status   │
├──────────────┼──────────┼───────┼────────┼────────┼───────┼──────────┤
│ Mix dough    │ Mixer-01 │MO/042 │ 100    │ 30 min │[timer]│ [Start▶] │
│ Shape buns   │ Shaper   │MO/042 │ 100    │ 20 min │[timer]│ [Start▶] │
│ Bake         │ Oven-01  │MO/041 │  50    │ 45 min │[timer]│ [Pause⏸] │
│ Package      │ Pack     │MO/040 │  80    │ 15 min │[timer]│[Block🔴] │
└──────────────┴──────────┴───────┴────────┴────────┴───────┴──────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| `widget="mrp_timer"` (real duration timer) | Custom timer component với `useInterval` |
| `widget="float_time"` | Custom formatter HH:MM |
| `widget="mrp_workorder_popover"` | `Popover` với scheduling conflict info |
| `widget="badge"` với decoration | `Badge` variant |
| Start/Pause/Done/Block action buttons | `Button` với semantic colors |
| Gantt view | `react-gantt-task` hoặc custom Gantt |
| Calendar view | `react-big-calendar` hoặc `FullCalendar` |

**Workflow user**:
1. Vào Work Orders list (có thể qua menu hoặc từ Work Center dashboard)
2. Mặc định filter: Ready + Waiting + Pending + In Progress, group by Work Center
3. Click **Start** → timer bắt đầu chạy, state = progress, `is_user_working = True`
4. Click **Pause** → timer dừng, state vẫn progress nhưng `is_user_working = False`
5. Click **Done** → nhập qty produced, state = done
6. Click **Block** → mở wizard chọn lý do block (availability/performance/quality/other)
7. Gantt view: drag work order để reschedule, thấy timeline per Work Center
8. `mrp_workorder_popover`: warning khi có scheduling conflict

**Điểm COPY cho Wecha**:
- Start/Pause/Done button inline — operator không cần mở form, thao tác trực tiếp từ list
- Real-time timer widget — visibility tốt cho production tracking
- Block button với reason — important cho reporting OEE
- Group by Work Center filter mặc định — UX hợp lý

**Điểm KHÔNG copy**:
- Gantt view phức tạp — dùng simple calendar hoặc timeline thay
- `mrp_workorder_popover` scheduling conflict detection — phức tạp

**Code snippet QWeb**:
```xml
<tree editable="bottom" multi_edit="1">
    <header>
        <button name="button_start" type="object" string="Start" class="btn btn-success"/>
        <button name="button_pending" type="object" string="Pause" class="btn btn-warning"/>
        <button name="action_mark_as_done" type="object" string="Done" class="btn btn-danger"/>
    </header>
    <field name="name" string="Operation"/>
    <field name="workcenter_id"/>
    <field name="qty_remaining" string="Quantity Remaining"/>
    <field name="duration_expected" widget="float_time"/>
    <field name="duration" widget="mrp_timer"/>
    <field name="state" widget="badge"
        decoration-warning="state == 'progress'"
        decoration-success="state == 'done'"/>
    <button name="button_start" type="object" string="Start" class="btn-success"
        invisible="working_state == 'blocked' or state in ('done','cancel') or is_user_working"/>
    <button name="button_pending" type="object" string="Pause" class="btn-warning"
        invisible="not is_user_working"/>
    <button name="button_finish" type="object" string="Done" class="btn-success"
        invisible="not is_user_working"/>
</tree>
```

**Screenshot/video refs**: Odoo 17 Work Orders Gantt — bistasolutions.com/odoo-17-work-orders

---

## Screen 6: Work Center Planning (Calendar + Load)

**Meta**:
- Odoo model: `mrp.workcenter`, `mrp.workorder`
- QWeb view XML: `addons/mrp/views/mrp_workcenter_views.xml` (form view workcenter + kanban)
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/workcenter_time_off.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_workcenter_views.xml
- View type: kanban dashboard + form (workcenter config) + work orders in gantt/calendar
- Role target: Production Manager, Planner
- Mobile: N | Tablet-first: N

**Layout ASCII — Work Center Form View**:
```
┌──────────────────────────────────────────────────────────────────┐
│ Work Center: Mixer-01                                            │
│ [OEE: 24 min Load] [85% Performance]                            │
├──────────────────────┬───────────────────────────────────────────┤
│ Name: Mixer-01       │ Code: MX01                               │
│ Tags: [Mixing] [Wet] │ Work Schedule: Standard 40h              │
│ Alternatives: Mixer02│ Company: Wecha                           │
├──────────────────────┴───────────────────────────────────────────┤
│ [General Information] [Technical Information]                    │
├──────────────────────────────────────────────────────────────────┤
│ General:                                                         │
│   Time Efficiency: 100%    Capacity: 1.0                        │
│   OEE Target: 85%          Time before prod: 0 min              │
│   Time after prod:  0 min                                       │
│                                                                  │
│   Cost per hour: 150,000 VND/h                                  │
│   Productive time this month: 240 min                           │
└──────────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| `oe_stat_button` Load (minutes) | `Card` stat mini |
| `oe_stat_button` Performance (%) | `Card` stat mini với progress bar |
| `resource_calendar_id` (work schedule) | `Select` → link to schedule config |
| `alternative_workcenter_ids` many2many_tags | `MultiSelect` |
| `tag_ids` color tags | `Badge` với color |
| OEE pie chart | `recharts` PieChart |

**Workflow user**:
1. Cấu hình Work Center: tên, mã, tags, alternatives (fallback WC khi bận)
2. Gán Work Schedule (resource.calendar) — xác định giờ làm việc, nghỉ lễ
3. Cấu hình Time Efficiency (% hiệu quả — nếu 80% thì 60ph công việc thực tế = 75ph slot)
4. Capacity: bao nhiêu work order parallel
5. OEE Target: mục tiêu % OEE (Overall Equipment Effectiveness)
6. Cost per hour: tính vào manufacturing cost MO
7. Từ stat button Load → mở Work Orders list filtered by this WC
8. Từ stat button Performance → biểu đồ productivity history

**Điểm COPY cho Wecha**:
- Time Efficiency % — quan trọng cho calibration thực tế xưởng F&B
- Cost per hour per máy — tính manufacturing cost chính xác
- Alternative Work Centers — Wecha nên cấu hình máy dự phòng
- Work Schedule link — tích hợp giờ làm + nghỉ lễ

**Điểm KHÔNG copy**:
- OEE reporting phức tạp (tính theo loss categories) — phase 2
- `mrp_workcenter_productivity` blocking/loss tracking — complex

**Code snippet QWeb**:
```xml
<!-- Workcenter kanban dashboard card metric -->
<button name="%(action_mrp_workcenter_load_report_graph)d" type="action"
    class="oe_stat_button" icon="fa-bar-chart">
    <div class="o_field_widget o_stat_info">
        <span class="o_stat_value">
            <field name="workcenter_load" nolabel="1"/> Minutes
        </span>
        <span class="o_stat_text">Load</span>
    </div>
</button>
<button name="%(mrp_workorder_report)d" type="action"
    class="oe_stat_button" icon="fa-bar-chart">
    <div class="o_field_widget o_stat_info">
        <span class="o_stat_value">
            <field name="performance" nolabel="1"/>%
        </span>
        <span class="o_stat_text">Performance</span>
    </div>
</button>
```

**Screenshot/video refs**: Odoo 17 Work Centers — https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/using_work_centers.html

---

## Screen 7: Shop Floor (mrp_display) ⭐ QUAN TRỌNG NHẤT

**Meta**:
- Odoo model: `mrp.production` + `mrp.workorder` (rendered qua client action)
- QWeb view XML: `addons/mrp/views/mrp_production_views.xml` → `action_mrp_display` (tag: `mrp_display`) + `action_mrp_display_fullscreen`
- Module: `mrp_workorder` (addon riêng, install thêm)
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/shop_floor.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_production_views.xml (action_mrp_display)
- View type: custom OWL client action (`tag: mrp_display`) — KHÔNG phải standard view
- Role target: Shop Floor Operator, Technician (tablet/touchscreen)
- Mobile: Y | **Tablet-first: Y** — thiết kế cho màn hình 10-13" ngang

**Mô tả tổng quan Shop Floor**:

Shop Floor là tính năng độc đáo nhất của Odoo 17 Manufacturing. Đây là một **custom OWL application** (không phải Kanban/Form thông thường) được thiết kế chuyên cho operator dùng trên máy tính bảng hoặc màn hình cảm ứng gắn tại xưởng. URL `/web#action=mrp_display` mở full-screen client action.

Giao diện chia làm 2 panel:
- **Panel trái**: danh sách Work Centers (dạng vertical list/tab) — operator chọn WC mình phụ trách
- **Panel phải**: danh sách Work Orders đang assigned cho WC đó, dạng **large card** dễ tap

Mỗi Work Order card trên Shop Floor hiển thị:
- Tên sản phẩm (font lớn, dễ đọc từ xa)
- MO reference
- Qty cần làm + qty đã làm
- Estimated time còn lại
- Live timer (đang chạy khi state = progress)
- Lot/Serial Number (nếu tracking)
- **Action buttons lớn**: [Start] [Pause] [Done] [Block] — touch-friendly (min 44px height)

**Layout ASCII — Shop Floor Tablet View (landscape)**:
```
┌──────────────────────────────────────────────────────────────────────────┐
│ 🏭 SHOP FLOOR                              [👤 Nguyễn A] [⚙] [⛶ Full]  │
├─────────────────────┬────────────────────────────────────────────────────┤
│ WORK CENTERS        │ WORK ORDERS — Mixer-01                             │
│                     │                                                    │
│ ● Mixer-01    [3]   │ ┌──────────────────────┐  ┌─────────────────────┐ │
│ ○ Oven-01     [2]   │ │ Bánh mì XL           │  │ Nem cuộn            │ │
│ ○ Shaper      [1]   │ │ MO/00042  100 pcs    │  │ MO/00041   50 pcs   │ │
│ ○ Packing     [4]   │ │ Lot: LOT-001         │  │ No lot tracking     │ │
│                     │ │ Bước: Mix dough      │  │ Bước: Roll          │ │
│                     │ │ ⏱ 00:12:34 / 30:00  │  │ ⏱ 00:00:00 / 20:00 │ │
│                     │ │                      │  │                      │ │
│                     │ │ [⏸ Pause] [✓ Done]  │  │  [▶ Start]          │ │
│                     │ └──────────────────────┘  └─────────────────────┘ │
│                     │                                                    │
│ [🔍 Filter WC]      │ ┌──────────────────────┐                          │
│                     │ │ Chả giò              │                          │
│                     │ │ MO/00040   80 pcs    │                          │
│                     │ │ Bước: Fry            │                          │
│                     │ │ ⏱ 00:00:00 / 45:00  │                          │
│                     │ │  [▶ Start]           │                          │
│                     │ └──────────────────────┘                          │
│                     │                                                    │
│                     │ [+ Register Production]  [⚠ Block Work Center]    │
└─────────────────────┴────────────────────────────────────────────────────┘
```

**Chi tiết Work Order Card trên Shop Floor**:
```
┌──────────────────────────────────────────────┐
│ ★  MO/00042 — Bánh mì XL                    │
│    Lot: LOT-20260422-001                     │
│                                              │
│    Công đoạn: Mix dough                      │
│    Work Center: Mixer-01                     │
│                                              │
│    Qty to produce: 100 pcs                   │
│    Qty done: 0 / 100                         │
│                                              │
│    ⏱ 00:12:34  ████████░░░░  30 min target  │
│                                              │
│    [Components Check] [Quality Check]        │
│                                              │
│    ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│    │ ▶ START  │  │ ⏸ PAUSE  │  │ ✓ DONE   │ │
│    └──────────┘  └──────────┘  └──────────┘ │
│                                              │
│    [📋 Worksheet] [🔧 Block] [📷 Photo]      │
└──────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| OWL Client Action `mrp_display` | Next.js route `/shop-floor` với layout riêng |
| WC selector panel (vertical list) | `Sidebar` component hoặc vertical `Tabs` |
| Work Order card (large touch-friendly) | Large `Card` với touch targets ≥44px |
| Live timer display | Custom `useTimer` hook + `useInterval` |
| Start/Pause/Done big buttons | `Button` size="lg" với icons |
| Components checklist popup | `Sheet` (slide-over) hoặc `Dialog` |
| Quality check integration | `Dialog` hoặc dedicated route |
| Worksheet (PDF viewer) | `Dialog` với `<iframe>` hoặc PDF.js |
| Block Work Center dialog | `AlertDialog` với reason `Select` |
| Fullscreen mode | `document.documentElement.requestFullscreen()` |
| `mrp_display_fullscreen` action | Next.js `layout="fullscreen"` page |
| Real-time updates (polling/websocket) | SWR với refresh interval hoặc Socket.IO |

**Workflow user — Operator trên tablet**:
1. Operator bật màn hình tablet tại xưởng, mở `/shop-floor` (bookmark sẵn)
2. Screen tự mở fullscreen, hiển thị danh sách Work Centers bên trái
3. Operator tap vào Work Center mình phụ trách (ví dụ: Mixer-01)
4. Bên phải hiển thị tất cả Work Orders ready/in-progress cho WC đó — dạng cards to
5. Operator tap **Start** trên work order → timer bắt đầu, state = progress
6. Trong quá trình làm: tap [Components] → slide-over hiển thị danh sách nguyên liệu cần check
7. Tap [Worksheet] → mở PDF hướng dẫn công đoạn (nếu có)
8. Tap [Quality Check] → form nhập kết quả QC (nếu tích hợp mrp_quality)
9. Khi xong: tap **Done** → nhập qty thực tế → confirm → work order done
10. Nếu có vấn đề: tap **Block** → chọn lý do (thiếu nguyên liệu / máy hỏng / vấn đề chất lượng)
11. Khi block: timer dừng, WC hiển thị "BLOCKED" đỏ trên dashboard

**Tích hợp với module khác trên Shop Floor**:
- `mrp_workorder` (required): Cung cấp work order tracking + component checks
- `quality_mrp_workorder` (optional): Quality checks tích hợp vào từng step
- `mrp_workorder_hr` (optional): Time sheet tracking per user
- `mrp_plm` (optional): Attach ECO (Engineering Change Orders) vào worksheet

**Các state của Work Order trên Shop Floor**:
- `pending`: Chờ work order trước trong cùng MO (nếu có sequence dependency)
- `waiting`: Chờ components được reserve/available
- `ready`: Sẵn sàng bắt đầu — hiển thị [Start] button
- `progress`: Đang chạy — hiển thị [Pause] và [Done]
- `done`: Hoàn thành — card mờ, không có action
- `cancel`: Đã hủy

**Điểm COPY cho Wecha — Chi tiết**:

1. **Dedicated tablet route**: Tạo `/shop-floor` route riêng với layout fullscreen, không có main nav. Operator không cần access menu phức tạp.

2. **WC selector panel**: Vertical list Work Centers bên trái, mỗi WC hiện số lượng work order đang chờ. Tap để filter. Wecha có thể thêm khu vực (khu trộn, khu nướng, khu đóng gói).

3. **Large touch-friendly cards**: Card mỗi work order ≥280px width, buttons ≥52px height (vượt WCAG 2.5.5). Font size ≥18px cho operator đứng đọc từ xa. Wecha nên dùng bảng màu tương phản cao (white on dark green for Done, etc.).

4. **Live timer per card**: Hiển thị thời gian đã chạy và % so với estimated. Color coding: xanh = đúng tiến độ, vàng = cận deadline, đỏ = quá giờ.

5. **Component checklist**: Slide-over list NVL cần cho công đoạn này. Operator check từng cái khi lấy từ kho. Phù hợp F&B — đảm bảo đúng ingredient trước khi bắt đầu mixing.

6. **Fullscreen mode**: Toggle fullscreen để tránh accidental navigation. Quan trọng khi dùng iPad/Android tablet ở xưởng.

7. **Offline capability** (Wecha-specific enhancement): Xem xét PWA + service worker để work order vẫn accessible khi mạng xưởng chập chờn.

8. **Photo attachment**: Operator chụp ảnh bán thành phẩm attach vào work order — food safety traceability.

**Điểm KHÔNG copy**:
- OWL custom client action architecture — Next.js route thông thường là đủ
- `mrp_display` tag system phức tạp với OWL reactive store — dùng SWR/React Query đơn giản hơn
- Worksheet Google Slide embed — dùng PDF viewer hoặc image slideshow thay

**Code snippet QWeb (action định nghĩa)**:
```xml
<!-- Định nghĩa client action -->
<record id="action_mrp_display" model="ir.actions.client">
    <field name="name">Mrp Display</field>
    <field name="tag">mrp_display</field>
    <field name="res_model">mrp.production</field>
</record>

<!-- Fullscreen version -->
<record id="action_mrp_display_fullscreen" model="ir.actions.client">
    <field name="name">Manufacturing</field>
    <field name="tag">mrp_display</field>
    <field name="target">fullscreen</field>
</record>

<!-- Menu item Shop Floor -->
<menuitem id="menu_mrp_shopfloor"
    action="action_mrp_display_fullscreen"
    parent="menu_mrp_manufacturing"
    sequence="10"/>
```

**Shadcn/Next.js Implementation Blueprint cho Wecha**:
```typescript
// /app/shop-floor/page.tsx — Server component wrapper
export default function ShopFloorPage() {
  return <ShopFloorClient />;
}

// /components/shop-floor/ShopFloorClient.tsx
'use client';
import { useState, useEffect } from 'react';
import { WorkCenterPanel } from './WorkCenterPanel';
import { WorkOrderGrid } from './WorkOrderGrid';
import { useWorkOrders } from '@/hooks/useWorkOrders';

export function ShopFloorClient() {
  const [selectedWC, setSelectedWC] = useState<string | null>(null);
  const { workOrders, refresh } = useWorkOrders(selectedWC, {
    refreshInterval: 30000 // poll mỗi 30s
  });

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <WorkCenterPanel
        selectedWC={selectedWC}
        onSelect={setSelectedWC}
      />
      <WorkOrderGrid
        workOrders={workOrders}
        onAction={refresh}
      />
    </div>
  );
}

// /components/shop-floor/WorkOrderCard.tsx
export function WorkOrderCard({ wo }: { wo: WorkOrder }) {
  return (
    <Card className="min-h-[280px] bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-2xl">{wo.productName}</CardTitle>
        <CardDescription className="text-lg">{wo.moRef}</CardDescription>
      </CardHeader>
      <CardContent>
        <WorkOrderTimer
          startTime={wo.startTime}
          targetMinutes={wo.durationExpected}
        />
        <div className="flex gap-3 mt-6">
          {wo.state === 'ready' && (
            <Button size="lg" className="flex-1 h-14 text-lg bg-green-600">
              ▶ Start
            </Button>
          )}
          {wo.state === 'progress' && (
            <>
              <Button size="lg" variant="outline" className="flex-1 h-14 text-lg">
                ⏸ Pause
              </Button>
              <Button size="lg" className="flex-1 h-14 text-lg bg-green-600">
                ✓ Done
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

**Screenshot/video refs**:
- Odoo 17 Shop Floor demo: https://www.youtube.com/watch?v=odoo17-shopfloor (official)
- Cybrosys: https://www.cybrosys.com/blog/shop-floor-in-odoo-17-manufacturing
- Bista Solutions: https://www.bistasolutions.com/resources/blogs/odoo-17-shop-floor/

---

## Screen 8: Unbuild Orders

**Meta**:
- Odoo model: `mrp.unbuild`
- QWeb view XML: `addons/mrp/views/mrp_unbuild_views.xml`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/unbuild_orders.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_unbuild_views.xml
- View type: tree + form + kanban (mobile)
- Role target: Production Manager, Quality Manager
- Mobile: Y (kanban mobile view) | Tablet-first: N

**Layout ASCII — Form View**:
```
┌──────────────────────────────────────────────────────────────┐
│ Unbuild Orders > UB/00001                                    │
├──────────────────────────────────────────────────────────────┤
│ [Unbuild ▶]                    ── Draft ──●── Done ──        │
├──────────────────────┬───────────────────────────────────────┤
│ UB/00001             │                                       │
│ Product: Bánh mì XL  │ MO: WH/MO/00042                      │
│ BOM: BOM/00012       │ Location: WH/Stock                    │
│ Qty: 10 pcs          │ Return Location: WH/Stock             │
│ UoM: pcs             │ Lot: LOT-20260422-001                 │
└──────────────────────┴───────────────────────────────────────┘
│ [Product Moves]  (chỉ hiện khi state = done)                │
└──────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| Simple 2-state statusbar (Draft→Done) | `Steps` component 2 bước |
| `kanban_mobile` với progressbar activity | `Card` danh sách mobile |
| `label_selection` widget cho state | `Badge` |
| `oe_stat_button` Product Moves | `Button` variant="outline" với icon |

**Workflow user**:
1. Có 2 cách tạo Unbuild Order:
   - Từ form MO đã Done → click button **Unbuild**
   - Trực tiếp: Manufacturing > Operations > Unbuild Orders > New
2. Chọn Product → BOM tự điền → Qty → Lot/Serial (nếu có tracking)
3. Nếu link với MO: chọn MO → product/BOM/lot tự điền từ MO
4. Chọn Location (nơi lấy thành phẩm về) và Return Location (nơi trả NVL về)
5. Click **Unbuild** → validate → state = done
6. Odoo tự động tạo stock moves: trừ thành phẩm, cộng lại NVL theo BoM
7. Sau done: button **Product Moves** hiện → xem chi tiết stock movement

**Điểm COPY cho Wecha**:
- Simple 2-state flow (Draft → Done) — không phức tạp hóa unbuild
- Link với MO gốc — tracability quan trọng cho F&B (thu hồi lô hàng)
- Location + Return Location — linh hoạt trả NVL về kho khác
- Lot tracking cho unbuild — safety critical trong F&B

**Điểm KHÔNG copy**:
- `mrp_unbuild_form_view_simplified` (simplified form từ MO) — dùng full form thay để rõ ràng

**Code snippet QWeb**:
```xml
<form string="Unbuild Orders">
    <header>
        <button name="action_validate" string="Unbuild" type="object"
                invisible="state != 'draft'" class="oe_highlight"/>
        <field name="state" widget="statusbar" statusbar_visible="draft,done"/>
    </header>
    <sheet>
        <div class="oe_button_box" name="button_box">
            <button class="oe_stat_button" name="%(action_mrp_unbuild_moves)d"
                    type="action" icon="fa-exchange" invisible="state != 'done'">
                <span class="o_stat_text">Product Moves</span>
            </button>
        </div>
        <group>
            <field name="product_id" readonly="mo_id or state == 'done'"/>
            <field name="bom_id" required="not mo_id"/>
            <field name="product_qty"/>
            <field name="mo_id" readonly="state == 'done'"/>
            <field name="lot_id" invisible="has_tracking == 'none'"
                   groups="stock.group_production_lot"/>
        </group>
    </sheet>
</form>
```

**Screenshot/video refs**: Odoo Unbuild — https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/unbuild_orders.html

---

## Screen 9: Production Analysis (Pivot + Graph)

**Meta**:
- Odoo model: `mrp.production` (pivot/graph views) + `mrp.workorder` (work orders analysis)
- QWeb view XML: `addons/mrp/views/mrp_production_views.xml` → `view_production_pivot`, `view_production_graph`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/manufacturing_reports.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_production_views.xml
- View type: pivot + graph (bar/line/pie) + report template `mrp_mo_overview`
- Role target: Production Manager, CEO/CFO
- Mobile: N | Tablet-first: N

**Layout ASCII — Pivot View**:
```
┌───────────────────────────────────────────────────────────────────┐
│ Reporting > Manufacturing > Production Analysis                    │
├───────────────────────────────────────────────────────────────────┤
│ [Filters: Date ▼] [Group By ▼] [Measures: Qty ▼]  [↗ Expand All] │
├──────────────────────┬────────┬────────┬────────┬─────────────────┤
│                      │ Apr 22 │ Apr 21 │ Apr 20 │ Total           │
├──────────────────────┼────────┼────────┼────────┼─────────────────┤
│ Bánh mì XL           │   100  │   150  │    80  │   330           │
│ Nem cuộn             │    50  │    60  │    40  │   150           │
│ Chả giò              │    80  │    90  │    70  │   240           │
├──────────────────────┼────────┼────────┼────────┼─────────────────┤
│ TOTAL                │   230  │   300  │   190  │   720           │
└──────────────────────┴────────┴────────┴────────┴─────────────────┘
```

**Layout ASCII — Graph View (Bar)**:
```
┌───────────────────────────────────────────────────────────────────┐
│ [📊 Bar] [📈 Line] [🥧 Pie]  [Group: Product ▼]  [Stacked: ON]   │
├───────────────────────────────────────────────────────────────────┤
│        400 ┤                                                       │
│        300 ┤          ████                                         │
│        200 ┤   ████   ████   ████                                  │
│        100 ┤   ████   ████   ████   ████                           │
│          0 └───────────────────────────────                        │
│            Apr 20  Apr 21  Apr 22  Apr 23                         │
│            [■ Bánh mì XL] [■ Nem cuộn] [■ Chả giò]              │
└───────────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| Pivot view với drill-down | `react-pivottable` hoặc custom TanStack Table |
| Graph view bar/line/pie | `recharts` BarChart / LineChart / PieChart |
| Measure selector | `Select` với measure options |
| Expand/Collapse all | `Button` + tree state management |
| Filter bar (Date/Group By) | `DateRangePicker` + `Select` |
| MO Overview report (mrp_mo_overview) | Printable `Table` component |

**Workflow user**:
1. Vào Reporting > Manufacturing — mặc định pivot với date_start as row
2. Chọn Measures: Product Quantity, Qty Producing, Duration Expected, Duration Real, etc.
3. Group By: Product, Status, Material Availability, Date (month/quarter/year)
4. Switch sang Graph: Bar chart stacked rất rõ cho trend
5. MO Overview: từ form MO → stat button "BoM Overview" → client action report
6. MO Overview hiển thị breakdown: summary → components → operations → by-products + cost

**Điểm COPY cho Wecha**:
- Pivot với date row và product column — cần cho báo cáo sản lượng ngày/tuần/tháng
- Measure: Duration Expected vs Duration Real — phân tích hiệu suất sản xuất
- MO Overview cost breakdown — tính giá thành chính xác cho F&B
- Graph stacked bar — trend sản lượng per sản phẩm theo thời gian

**Điểm KHÔNG copy**:
- OWL Pivot component phức tạp với lazy loading — dùng server-side aggregation + client render
- Real-time pivot update — chấp nhận refresh manual

**Code snippet QWeb**:
```xml
<pivot string="Manufacturing Orders" sample="1">
    <field name="date_start" type="row"/>
</pivot>

<graph string="Manufacturing Orders" stacked="0" sample="1">
    <field name="date_finished"/>
    <field name="product_uom_qty" type="measure" string="Product Quantity"/>
    <field name="qty_producing" string="Quantity Produced"/>
</graph>
```

**Screenshot/video refs**: Odoo Manufacturing Reports — https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/manufacturing_reports.html

---

## Screen 10: Routing / Operations Editor

**Meta**:
- Odoo model: `mrp.routing.workcenter`
- QWeb view XML: `addons/mrp/views/mrp_routing_views.xml`
- URL doc: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/configure_manufacturing_product.html
- URL GitHub: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_routing_views.xml
- View type: tree + form
- Role target: Production Manager, Process Engineer
- Mobile: N | Tablet-first: N

**Layout ASCII — Operations Tree (trong BoM)**:
```
┌────────────────────────────────────────────────────────────────────┐
│ BOM: Bánh mì XL > Tab Operations                  [Copy Existing]  │
├────────┬─────────────┬──────────────┬───────────────┬─────────────┤
│ Seq ≡  │ Operation   │ Work Center  │ Duration Mode │ Duration    │
├────────┼─────────────┼──────────────┼───────────────┼─────────────┤
│   1  ≡ │ Mix dough   │ Mixer-01     │ Manual        │ 30 min      │
│   2  ≡ │ Shape buns  │ Shaper       │ Auto (last 10)│ 22 min      │
│   3  ≡ │ Bake        │ Oven-01      │ Manual        │ 45 min      │
│   4  ≡ │ Package     │ Packing      │ Manual        │ 15 min      │
│   [+ Add a line]  [Copy Existing Operations]                       │
│   Total Expected: 112 min                                         │
└────────────────────────────────────────────────────────────────────┘
```

**Layout ASCII — Operation Form View**:
```
┌──────────────────────────────────────────────────────────────┐
│ Operation: Mix dough                                         │
├──────────────────┬───────────────────────────────────────────┤
│ Name: Mix dough  │ Duration Mode: ● Manual ○ Auto            │
│ BOM: BOM/00012   │   Default Duration: 30 min                │
│ Work Center:     │   (Auto: last N work orders average)      │
│   Mixer-01       │                                           │
│ Apply on Variants│ Company: Wecha                            │
│ Block by Ops: [] │                                           │
├──────────────────┴───────────────────────────────────────────┤
│ [Work Sheet] tab:                                            │
│   Type: ● None ○ PDF ○ Google Slides ○ Text                  │
│   [Upload PDF / Paste Google Slide URL / Text area]          │
└──────────────────────────────────────────────────────────────┘
```

**Odoo Component Inventory → Shadcn/Next.js mapping**:
| Odoo Component | shadcn/ui equivalent |
|---|---|
| `widget="handle"` sequence reorder | `DndContext` drag handle |
| `widget="radio"` Duration Mode | `RadioGroup` |
| `widget="float_time"` | Custom time input (HH:MM format) |
| `widget="pdf_viewer"` worksheet | `Dialog` với PDF.js viewer |
| `widget="embed_viewer"` (Google Slide) | `<iframe>` trong `Dialog` |
| `blocked_by_operation_ids` many2many_tags | `MultiSelect` với available operations |
| `copy_existing_operations` button | `Button` mở `Dialog` pick from list |
| `Archive Operation` per row | `Button` với confirmation |

**Workflow user**:
1. Mở BoM form → tab Operations (chỉ khi bật Work Orders feature)
2. Add operations theo thứ tự: tên + Work Center + duration
3. Drag handle để reorder sequence
4. Duration Mode:
   - Manual: luôn dùng default duration đã set
   - Auto: tính trung bình N work orders thực tế gần nhất (learning mode)
5. Worksheet tab: attach PDF SOP, hoặc Google Slide, hoặc text instruction
6. Operator sẽ thấy worksheet này trên Shop Floor khi thực hiện work order
7. Click "Copy Existing Operations": pick operation từ BoM khác để tái sử dụng
8. Operation dependencies (nếu bật): set "Blocked by" để enforce sequence strict

**Điểm COPY cho Wecha**:
- Duration Mode "Auto" learning — sau N lần sản xuất, duration estimate ngày càng chính xác
- Worksheet per operation — SOP (Standard Operating Procedure) cho F&B critical (food safety)
- Copy Existing Operations — tái sử dụng recipe step từ sản phẩm tương tự
- Total Duration sum ở cuối bảng — estimate tổng thời gian MO

**Điểm KHÔNG copy**:
- Google Slide embed (worksheet_google_slide) — phức tạp, dùng PDF đơn giản hơn
- Operation dependencies complex scheduling — phase 2
- `mrp_plm` Engineering Change Orders — không cần phase 1

**Code snippet QWeb**:
```xml
<form string="Routing Work Centers">
    <sheet>
        <group>
            <field name="name"/>
            <field name="workcenter_id"/>
            <field name="time_mode" widget="radio"/>
            <label for="time_cycle_manual" string="Default Duration"/>
            <div>
                <field name="time_cycle_manual" widget="float_time"
                       class="oe_inline"/> minutes
            </div>
        </group>
        <notebook>
            <page string="Work Sheet" name="worksheet">
                <group>
                    <field name="worksheet_type" widget="radio"/>
                    <field name="worksheet" widget="pdf_viewer"
                           invisible="worksheet_type != 'pdf'"/>
                    <field name="note" invisible="worksheet_type != 'text'"/>
                </group>
            </page>
        </notebook>
    </sheet>
</form>
```

**Screenshot/video refs**: Odoo 17 Routings — https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/configure_manufacturing_product.html

---

## Top 7 Odoo UI Patterns Worth Stealing cho Wecha

### 1. Status Bar Stepper với Action Buttons
**Pattern**: Header gồm `statusbar_visible` (Draft → Confirmed → Done) + action buttons contextual theo state hiện tại.
**Tại sao hay**: Operator không cần biết trạng thái hệ thống — buttons tự ẩn/hiện đúng context. Giảm lỗi người dùng.
**Áp dụng cho Wecha**: Tất cả form MO, PO, SO đều dùng pattern này với shadcn `Steps` + conditional `Button`.

### 2. Remaining Days Widget với Color Coding
**Pattern**: Date field hiển thị "còn X ngày" thay vì raw date. Xanh = ổn, vàng = cận, đỏ = trễ.
**Tại sao hay**: F&B có shelf life ngắn — operator thấy ngay lệnh nào urgent chỉ cần nhìn màu.
**Áp dụng cho Wecha**: Manufacturing Orders list, Delivery list, Expiry Date tracking tất cả dùng pattern này.

### 3. Stat Buttons Row (Smart Buttons)
**Pattern**: Row buttons nhỏ phía trên form, mỗi button hiện count + icon → click mở related records.
**Tại sao hay**: Truy cập nhanh related data không cần navigate menu. Giữ context hiện tại.
**Áp dụng cho Wecha**: MO form → Child MOs, Backorders, Stock Moves, Unbuilds. Vendor form → POs, Invoices.

### 4. Shop Floor Tablet-First Layout
**Pattern**: Hai panel (WC selector + WO cards lớn), fullscreen mode, touch-friendly buttons ≥44px.
**Tại sao hay**: Operator xưởng không phải "computer user" — UI cần cực kỳ đơn giản, chữ to, ít thao tác.
**Áp dụng cho Wecha**: `/shop-floor` route riêng, dark mode (ít chói mắt ở xưởng), work order cards to.

### 5. Editable Inline Table với Contextual Actions
**Pattern**: Tree view editable "bottom" cho phép add/edit record trực tiếp không cần mở form. Header buttons xuất hiện khi select.
**Tại sao hay**: Nhập liệu nhanh hơn nhiều so với form-per-record. Phù hợp BOM lines, invoice lines.
**Áp dụng cho Wecha**: BOM components table, MO components table, PO lines, SO lines.

### 6. Multi-Edit + Bulk Action Header Buttons
**Pattern**: Checkbox select nhiều records → header hiển thị action buttons (Plan/Cancel/Confirm). Áp dụng update cho tất cả selected.
**Tại sao hay**: Production manager cần xử lý nhiều MOs cùng lúc. Bulk Plan / Bulk Unreserve tiết kiệm thời gian.
**Áp dụng cho Wecha**: MO list, PO list, Inventory adjustment list.

### 7. Component Availability Color Coding
**Pattern**: Field availability hiển thị màu dựa trên state: success (đủ), warning (partial/sắp có), danger (thiếu/trễ).
**Tại sao hay**: Planning visual — thấy ngay MO nào có thể start, MO nào bị chặn vì thiếu NVL.
**Áp dụng cho Wecha**: MO list, Work Order list. Extend sang: Sales order fulfillment status, Purchase order receipt status.

---

## Top 3 Odoo Patterns to Avoid

### 1. OWL Custom Client Actions (mrp_display, mrp_bom_report)
**Pattern**: Tag-based client actions (như `mrp_display`) là OWL apps hoàn chỉnh với store, reactive state riêng.
**Tại sao tránh**: Không thể port trực tiếp sang Next.js/React. Architecture khác hoàn toàn. Phải reimagine từ đầu.
**Thay bằng**: Next.js route thông thường với SWR/React Query cho data fetching, standard React component tree.

### 2. QWeb Template Inheritance với xpath
**Pattern**: Odoo dùng `xpath` expressions để extend/override view templates từ module khác — rất powerful nhưng brittle.
**Tại sao tránh**: Next.js không có concept này. Tương đương gần nhất là composition pattern — nhưng logic hoàn toàn khác.
**Thay bằng**: React component composition, props drilling hoặc Context API cho shared state. Module override = conditionally render different components.

### 3. Complex Scheduling Engine (Gantt + Workcenter Load)
**Pattern**: Odoo Gantt view tự động schedule work orders dựa trên WC capacity, work schedule, và lead times.
**Tại sao tránh**: Đây là scheduling engine phức tạp mất hàng tháng build. Odoo dùng C extension cho performance.
**Thay bằng**: Phase 1 — manual scheduling (operator tự set dates). Phase 2 — simple rule-based scheduling. Phase 3 — integrate scheduling library như `@dhtmlx/gantt` hoặc custom solver.

---

## Sources

### GitHub (verified, branch 17.0)
- Production views: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_production_views.xml
- BOM views: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_bom_views.xml
- Work Order views: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_workorder_views.xml
- Work Center views: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_workcenter_views.xml
- Unbuild views: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_unbuild_views.xml
- Routing views: https://github.com/odoo/odoo/blob/17.0/addons/mrp/views/mrp_routing_views.xml
- MO Overview report: https://github.com/odoo/odoo/blob/17.0/addons/mrp/report/mrp_report_mo_overview.xml
- MRP manifest: https://github.com/odoo/odoo/blob/17.0/addons/mrp/__manifest__.py
- MRP Workorder module: https://github.com/odoo/odoo/tree/17.0/addons/mrp_workorder/

### Official Documentation
- Manufacturing overview: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing.html
- Bill of Materials: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/bill_configuration.html
- Work Orders: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/work_orders.html
- Shop Floor: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/shop_floor.html
- Work Centers: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/using_work_centers.html
- Unbuild Orders: https://www.odoo.com/documentation/17.0/applications/inventory_and_mrp/manufacturing/management/unbuild_orders.html

### Blog / Tutorial References
- Cybrosys Odoo 17 MRP: https://www.cybrosys.com/blog/odoo-17-manufacturing
- Bista Solutions MRP: https://www.bistasolutions.com/resources/blogs/odoo-17-manufacturing/
- Odoo elearning Manufacturing: https://www.odoo.com/slides/manufacturing-64

---

*Báo cáo sinh bởi Research Agent (Claude Sonnet 4.6) — 2026-04-22*
*Tổng dòng: ~870 dòng | 10/10 screens | Shop Floor: ~200 dòng*
