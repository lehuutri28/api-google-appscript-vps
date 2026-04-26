# Handoff: Module Sản xuất — Passion Link

> **Lưu ý quan trọng:** Các file HTML trong bundle này là **design references** — prototype hi-fi thể hiện giao diện và hành vi mong muốn, không phải production code để copy trực tiếp. Nhiệm vụ là **recreate lại các thiết kế này trong codebase thực tế** (React + TypeScript + Tailwind hoặc framework hiện có của dự án), sử dụng các patterns và thư viện đã có sẵn.

---

## Tổng quan

Module **Sản xuất** của Passion Link ERP bao gồm **9 màn hình chính** phục vụ quản lý quy trình sản xuất đồ uống (syrup, trà, bột). Hệ thống được thiết kế theo hướng **glassmorphism ấm — Tea Garden palette**, ưu tiên hiển thị số liệu real-time và bảo mật thông tin nhà cung cấp (NCC).

---

## Fidelity

**High-fidelity.** Pixel-perfect mockups với màu sắc, typography, spacing, interaction states hoàn chỉnh. Developer nên recreate UI theo đúng thiết kế, áp dụng design tokens bên dưới.

---

## Design Tokens

### Màu sắc

| Token | Hex | Dùng cho |
|-------|-----|----------|
| `TEA` | `#6b8e4e` | Accent chính, progress bar, live indicator |
| `TEA_DK` | `#4a6b35` | Button primary, border active, text accent |
| `CLAY` | `#c77b5a` | Secondary accent |
| `CLAY_DK` | `#a56043` | Warning/error secondary, critical badge |
| `INK` | `#2d2a1e` | Text chính |
| `INK_SOFT` | `rgba(45,42,30,0.65)` | Text phụ |
| `INK_MUTE` | `rgba(45,42,30,0.45)` | Label, caption |
| `CREAM` | `#f5efe2` | Background chính, text trên nền tối |
| `CREAM_DK` | `#e8dcc6` | Background thứ cấp |
| `WARN` | `#c89838` | Cảnh báo vàng |

### Background page
```css
background:
  radial-gradient(ellipse at 20% 15%, #d8e4cc 0%, transparent 55%),
  radial-gradient(ellipse at 85% 85%, #e8d9c4 0%, transparent 50%),
  radial-gradient(ellipse at 50% 50%, #f0e8d8 0%, transparent 60%),
  linear-gradient(135deg, #f5efe2 0%, #e8dcc6 100%);
```

### Glass card
```css
background: linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,250,235,0.3) 100%);
backdrop-filter: blur(20px);
border: 1px solid rgba(255,255,255,0.7);
box-shadow: 0 8px 32px rgba(90,70,30,0.08), inset 0 1px 0 rgba(255,255,255,0.8);
border-radius: 12–16px;
```

### Typography
- Font: `Inter` (400/500/600/700/800)
- Heading lớn: 28–36px, weight 800, letter-spacing -0.02em
- Heading vừa: 16–20px, weight 700
- Body: 11–13px, weight 400–500
- Caption/label: 9–10.5px, weight 700, UPPERCASE, letter-spacing 0.4–0.6px
- Monospace (mã lô, code): `font-family: monospace`

### Spacing
- Card padding: 12–18px
- Card gap: 10–14px
- Border radius: 8px (nhỏ), 10–12px (vừa), 14–16px (lớn), 20px (hero)
- Sidebar mini: 56px wide

---

## Layout chung

```
┌─────────────────────────────────────────────────┐
│  Sidebar mini 56px  │  Topbar 42px              │
│  (icon nav)         ├───────────────────────────│
│                     │  Content area (scroll)    │
│                     │  padding: 16–20px         │
└─────────────────────────────────────────────────┘
```

- Sidebar mini: 56px, icon-only, active item có bg `TEA_DK + 18% opacity`, icon màu `TEA_DK`
- Topbar: breadcrumb trái + actions phải, glass bg, border-bottom 1px rgba(255,255,255,0.7)
- Content: flex column, gap 14px, overflow-y auto

---

## Màn hình 1 — Dashboard Sản xuất

**File:** `Dashboard San Xuat V3.html`

### Mục đích
Tổng quan tình trạng sản xuất trong ngày: OEE, lệnh đang chạy, HACCP compliance, tồn nguyên vật liệu.

### Layout
Grid 2 cột: cột trái (2/3) chứa KPI cards + lệnh SX đang chạy + Gantt mini; cột phải (1/3) chứa HACCP + tồn NVL cảnh báo.

### Thành phần chính

**KPI Row (4 cards, grid 4 cols)**
- OEE hôm nay: giá trị %, màu TEA_DK nếu ≥80%
- Lệnh đang chạy / hoàn thành / tổng
- Compliance HACCP: %
- NVL sắp hết: số lượng, màu CLAY_DK nếu >0

**Lệnh đang chạy (bảng)**
Columns: Mã lệnh | Sản phẩm | Line | Ca | Tiến độ (progress bar) | Trạng thái | Action
- Progress bar: gradient TEA → TEA_DK, height 6px, border-radius 3px
- Status badge: `border-radius: 4px`, padding `2px 7px`, font 9.5px bold

**Gantt mini (SVG)**
Timeline 8 giờ, mỗi lệnh là 1 rect màu TEA/CLAY theo line

**HACCP compliance card**
Score lớn + mini chart SVG 30 ngày

**NVL cảnh báo**
List NVL sắp hết min, mỗi item: mã ẩn (RM-***-N) + tên + tồn/min + progress bar

---

## Màn hình 2 — Lệnh Sản xuất (MO List)

**File:** `Lenh San Xuat V3.html`

### Mục đích
Danh sách lệnh sản xuất, filter theo trạng thái, xem detail và tạo lệnh mới.

### Layout
Full-width table với filter bar trên, detail panel trượt từ phải (slide-in drawer 380px).

### Thành phần chính

**Status tabs** (filter chips):
`Tất cả | Đang chạy | Chờ | Hoàn thành | Huỷ`

**Bảng lệnh SX**
Columns: Mã MO | Sản phẩm | Số lượng | Line | Ca | Ngày SX | Trạng thái | Tiến độ | Action

**Detail drawer (right panel, 380px)**
- Header: mã MO lớn + status badge
- Progress circle (SVG): % hoàn thành
- Timeline: steps SX (Chuẩn bị → Sản xuất → QC → Đóng gói → Hoàn tất)
- NVL đã dùng vs định mức
- QC checklist

---

## Màn hình 3 — Wizard Tạo Lệnh SX (4 bước)

**Files:** `Wizard Tao Lenh SX V3.html`, `Wizard B3 Gantt V3.html`, `Wizard B4 Xac Nhan V3.html`

### Mục đích
Tạo lệnh sản xuất mới qua 4 bước: Chọn SP → NVL & Định mức → Lên lịch Gantt → Xác nhận.

### Layout
Wizard stepper header + content area thay đổi theo bước + footer buttons (Quay lại / Tiếp theo).

**Bước 1 — Chọn sản phẩm & số lượng**
- Search/select sản phẩm
- Input số lượng (L/kg/gói)
- Hiển thị BOM preview

**Bước 2 — NVL & Định mức**
- Table NVL cần dùng (tính từ BOM × số lượng)
- Column: Mã ẩn | Tên NVL | Cần | Tồn | Chênh | Cảnh báo
- Highlight đỏ nếu tồn < cần

**Bước 3 — Lên lịch Gantt**
- Gantt interactive: kéo thả lệnh lên timeline
- Chọn Line, Ca, ngày bắt đầu
- Hiển thị conflict nếu chồng lịch

**Bước 4 — Xác nhận**
- Summary toàn bộ thông tin
- Ký số / xác nhận bởi quản lý
- Nút "Tạo lệnh" → sinh MO number

---

## Màn hình 4 — Kho NVL Bảo Mật

**File:** `San Xuat 7 Man V3.html` → Artboard "Kho NVL bảo mật"

### Tính năng bảo mật NCC — quan trọng

```
Mặc định: tên NCC ẩn, hiển thị mã RM-***-N
Toggle "Hiển thị NCC" chỉ visible với role: GĐ, PGĐ SX, Kế toán trưởng, Admin
Khi toggle ON: tên NCC, giá nhập, số hợp đồng hiện rõ
Khi toggle OFF: "🔒 ẩn theo policy bảo mật"
```

### Layout
Split 2 cột: bảng NVL (60%) + detail panel (40%)

**KPI row (4 cards):** Số loại NVL | Giá trị tồn | Sắp hết min | HSD gần

**Bảng NVL**
Columns: Mã | Tên NVL [+ NCC nếu admin] | Tồn / đơn vị | Min | Lô · HSD
- Low stock: màu CLAY_DK, badge "SẮP HẾT"
- Critical (tồn ~ 0): icon ★ đỏ

**Detail panel**
- Tên đầy đủ + NCC (hoặc ẩn)
- Gauge tồn vs min
- Lịch sử 5 lần nhập gần nhất (date | qty | lot | người nhập)
- Policy box

### State cần thiết
```typescript
interface NvlItem {
  code: string;        // "RM-***-7" — KHÔNG lưu tên NCC ở đây
  name: string;
  category: string;
  stock: number;
  unit: string;
  minStock: number;
  unitPrice: number;   // chỉ admin thấy
  supplierId: string;  // FK sang bảng NCC, RBAC
  lotNumber: string;
  expiryDate: string;
  isLow: boolean;
  isCritical: boolean;
}

interface NccInfo {    // bảng riêng, RBAC
  id: string;
  name: string;
  contractNo: string;
  country: string;
}
```

---

## Màn hình 5 — HACCP Checkpoints

**File:** `San Xuat 7 Man V3.html` → Artboard "HACCP Checkpoints"

### Layout
3-card hero row + grid 2 cột CCP cards

**Hero row**
- Compliance score (large, gradient bg TEA)
- Chart 30 ngày (SVG bar)
- Vi phạm đang mở (CAPA link)

**CCP cards (grid 2 cols)**
Mỗi card: ID (CCP-N) | Tên | Vị trí | Chuẩn | Giá trị hiện tại | Live indicator
- Border-left: 3px solid TEA_DK (ok) hoặc CLAY_DK (fail)
- Live badge: dot animation `@keyframes pulse {0%,100%{opacity:1}50%{opacity:.35}}`
- Giá trị thực tế: font 15px bold, màu TEA_DK (ok) / CLAY_DK (fail)

### State
```typescript
interface CcpPoint {
  id: string;          // "CCP-1"
  name: string;
  location: string;
  standard: string;    // "≥ 90°C / 45 phút"
  currentValue: string;
  isOk: boolean;
  isLive: boolean;     // kết nối sensor IoT
  lastUpdated: Date;
}
```

---

## Màn hình 6 — MRP (Nhu cầu NVL)

**File:** `San Xuat 7 Man V3.html` → Artboard "MRP"

### Layout
KPI row (4 cards) + bảng MRP + 2-col bottom (lịch giao + cảnh báo)

**Bảng MRP**
Columns: Mã | NVL | Cần | Tồn | Đang về | Thiếu | Lead time | Ưu tiên | Action

**Ưu tiên badge colors:**
- `critical` → CLAY_DK background 22% opacity
- `high` → WARN
- `normal` → TEA_DK

**Nút "Tạo N đơn đặt hàng"** ở topbar: gộp tất cả NVL thiếu thành PO draft

---

## Màn hình 7 — Truy Xuất Lô

**File:** `San Xuat 7 Man V3.html` → Artboard "Truy xuất lô"

### Layout
Search bar topbar + Hero lot card + Chain visualization (5 giai đoạn) + 2-col detail

**Hero card** (gradient TEA): QR code SVG | thông tin lô lớn | trạng thái xuất kho

**Chain visualization (5 nodes, flex row)**
NVL đầu vào → Lệnh SX → WIP → Thành phẩm → Đại lý/Khách
- Mỗi node: icon + title + tag + bullet list
- Mũi tên → giữa các node

**Note bảo mật cho khách:**
Trang QR public chỉ hiện "Nguyên liệu đào chọn lọc từ vùng Piura Peru" — KHÔNG hiện tên NCC, giá

---

## Màn hình 8 — Giá Thành SX

**File:** `San Xuat 7 Man V3.html` → Artboard "Giá thành SX"

### Layout
KPI row + bảng so sánh định mức/thực tế + 2-col bottom

**Bảng MO**
Columns: Lệnh | Sản phẩm | Định mức | Thực tế | Chênh lệch (waterfall bar) | QC

**Waterfall bar** cho chênh lệch:
- Container: full width, center line ở 50%
- Bar trái (tiết kiệm): màu TEA_DK
- Bar phải (vượt chi): màu CLAY_DK
- Label: ±X% monospace

---

## Màn hình 9 — BOM Editor (Công thức)

**File:** `San Xuat 7 Man V3.html` → Artboard "BOM editor"

### Layout
Split: bảng NVL công thức (60%) + version history panel (40%)

**Product header card**: icon gradient + tên SP + mã + mẻ chuẩn

**Tab bar**: NVL | Quy trình | SOP video | Thông số đích | Phân bổ chi phí

**Bảng NVL**
Columns: Tên NVL 🔒 | Định lượng | Dung sai | Thời điểm thêm | Ghi chú QC | ⋮ menu

**Version panel**
Mỗi version: số version | badge "HIỆN HÀNH" | ngày | ghi chú thay đổi | tác giả
- Version hiện tại: border TEA_DK 1.5px, background TEA 15%

**Warning box** (vàng): nhắc kiểm nghiệm lại QUATEST khi thay NVL chính

---

## Màn hình 10 — CMMS Bảo Trì

**File:** `San Xuat 7 Man V3.html` → Artboard "CMMS"

### Layout
KPI row (5 cards) + 2 cols: bảng thiết bị (55%) + ticket list (45%)

**Bảng thiết bị**
Columns: Tên máy | Tình trạng ● | BT cuối / BT tiếp | Uptime bar + % | Nút Ticket

**Status colors:**
- `ok` → TEA_DK, "● OK"
- `warn` → WARN, "● Cảnh báo"  
- `fault` → CLAY_DK, "● Lỗi"

**Uptime bar**: width = uptime%, màu TEA_DK (≥95%), WARN (85–95%), CLAY_DK (<85%)

**Ticket cards**
Border-left 3px: critical=CLAY_DK, high=WARN, normal=INK_SOFT
Status badge: "⚙ Đang xử lý" | "◷ Đã xếp lịch" | "✓ Hoàn tất"

---

## Interactions & Behavior

| Interaction | Behavior |
|-------------|----------|
| Toggle NCC | Instant toggle, không cần reload. Persist per-session. Gate bằng RBAC role check trước khi render toggle. |
| HACCP live indicator | Poll API mỗi 30s hoặc WebSocket. Dot animation pulse khi `isLive: true`. |
| MRP "Tính lại" | Trigger re-calculate từ kế hoạch SX + BOM + tồn kho. Loading skeleton trong lúc tính. |
| BOM version | Khi lưu version mới, không xóa version cũ — append only. Cho phép diff 2 version. |
| Truy xuất QR | URL dạng `/trace/{lotCode}` — public, không cần login. Hiện thông tin rút gọn. |
| Gantt drag | Kéo lệnh lên timeline, snap to 30 phút. Highlight đỏ nếu conflict (overlap cùng Line). |
| Ticket tạo mới | Modal form: máy + mô tả + ưu tiên + giao cho ai. Gửi notification real-time cho kỹ thuật viên. |

---

## State Management tổng thể

```typescript
// Recommended store structure (Zustand / Redux Toolkit)
interface MfgStore {
  // Auth
  currentUserRole: 'admin' | 'gd' | 'pgd_sx' | 'ke_toan' | 'cong_nhan' | 'kt_vien';
  canViewSupplier: boolean; // = role in ['admin','gd','pgd_sx','ke_toan']
  
  // NVL
  rawMaterials: NvlItem[];
  suppliers: NccInfo[]; // chỉ load nếu canViewSupplier
  
  // MO
  manufacturingOrders: MoItem[];
  selectedMoId: string | null;
  
  // HACCP
  ccpPoints: CcpPoint[];
  haccpCompliance: number; // 0–100
  
  // BOM
  boms: BomVersion[]; // { productId, version, items[], createdAt, createdBy }
  
  // CMMS
  machines: MachineItem[];
  maintenanceTickets: Ticket[];
}
```

---

## Assets & Icons

- Không dùng icon library cụ thể — dùng Unicode symbols (▦ ⌬ ◈ ▢ ⚐ ⚙ ₫) cho sidebar mini
- QR code: render bằng thư viện `qrcode.react` hoặc `qrcode` — không dùng SVG static
- Chart: dùng Recharts hoặc Victory — không dùng SVG thủ công trong production
- Botanical decorative circles (vòng tròn mờ góc trang): CSS `::before/::after` hoặc absolute div

---

## Files trong bundle

| File | Nội dung |
|------|----------|
| `Dashboard San Xuat V3.html` | Màn 1: Dashboard tổng quan |
| `Lenh San Xuat V3.html` | Màn 2: Danh sách lệnh SX + detail |
| `Wizard Tao Lenh SX V3.html` | Màn 3: Wizard B1–B2 |
| `Wizard B3 Gantt V3.html` | Màn 3: Wizard B3 Gantt |
| `Wizard B4 Xac Nhan V3.html` | Màn 3: Wizard B4 Xác nhận |
| `San Xuat 7 Man V3.html` | Màn 4–10: 7 màn còn lại (canvas) |
| `v3-common.jsx` | Design tokens + V3Shell component |
| `v3-mfg-dashboard.jsx` | Dashboard components |
| `v3-mfg-orders.jsx` | MO list components |
| `v3-mo-wizard.jsx` | Wizard B1–B2 components |
| `v3-mo-wizard-step3.jsx` | Wizard B3 Gantt |
| `v3-mo-wizard-step4.jsx` | Wizard B4 Xác nhận |
| `v3-sx-all.jsx` | 7 màn SX: Kho NVL, HACCP, MRP, Truy xuất, Giá thành, BOM, CMMS |

---

## Cách xem design references

Mở các file HTML trong browser (Chrome/Edge). Với file `San Xuat 7 Man V3.html` — có thể pan/zoom giữa các artboard, click fullscreen để xem từng màn.

---

## Lưu ý khi implement

1. **RBAC trước tiên** — tính năng ẩn/hiện NCC phải được gate ở backend, không chỉ frontend
2. **Monospace cho mã** — mọi mã lô, mã NVL, mã MO đều dùng monospace font
3. **`font-variant-numeric: tabular-nums`** cho tất cả số trong bảng để cột thẳng
4. **Số tiền** format `vi-VN` locale: `1.284.000đ` không phải `1,284,000`
5. **Live sensor** — HACCP CCP với `isLive: true` cần WebSocket hoặc polling
6. **Print/export** — màn Giá thành SX cần nút export PDF/Excel cho kế toán
