# SPEC: V3 Tea Garden — Design Tokens & Reusable Primitives

> **Status:** Wave 0 — Token + Primitive Spec  
> **Owner:** C9 UX  
> **Next:** C1 implement primitives as TSX in `apps/web/src/components/ui/`  
> **Date:** 2026-04-24  

---

## 1. CSS Token File

**Path:** `apps/web/src/styles/tokens-v3-tea-garden.css`  
**Scope selector:** `[data-theme="tea-garden"]` hoặc `:root.theme-tea-garden`

Xem file CSS đầy đủ tại path trên. Tóm tắt token groups:

| Group | Token count | Ghi chú |
|-------|-------------|---------|
| Colors (brand + semantic) | 10 | --tg-tea, --tg-tea-dk, --tg-clay, --tg-clay-dk, --tg-ink, --tg-ink-soft, --tg-ink-mute, --tg-cream, --tg-cream-dk, --tg-warn |
| Background gradients | 2 | bgBase (root), glass surface |
| Typography | 9 | scale H1→Micro, mono, weight |
| Radii | 4 | sm/md/lg/xl |
| Spacing | 10 | 4–24px |
| Shadows | 3 | card/hover/cta |
| Status colors | 5 | active/warn/returned/cancelled/inactive |
| Animation | 3 | lift/press/pulse durations |

**Prefix convention:** `--tg-*` (tea-garden) để tránh conflict với `design-tokens.css` hiện có (dùng `--color-*`, `--glass-*`).

---

## 2. Full CSS Tokens (nguồn gốc)

Trích từ `README.md` + `v3-common.jsx`:

```
/* Colors */
--tg-tea:        #6b8e4e   /* primary accent, success, in-stock */
--tg-tea-dk:     #4a6b35   /* CTA, active nav, highlight */
--tg-clay:       #c77b5a   /* secondary accent, avatar gradient, warning soft */
--tg-clay-dk:    #a56043   /* secondary dark, cancelled state */
--tg-ink:        #2d2a1e   /* text primary */
--tg-ink-soft:   rgba(45,42,30,0.65)  /* text secondary */
--tg-ink-mute:   rgba(45,42,30,0.45)  /* tertiary, placeholders */
--tg-cream:      #f5efe2   /* surface base, text on dark bg */
--tg-cream-dk:   #e8dcc6   /* surface dark variant */
--tg-warn:       #c89838   /* warnings, low-stock */

/* Background Root */
background:
  radial-gradient(ellipse at 20% 15%, #d8e4cc 0%, transparent 55%),
  radial-gradient(ellipse at 85% 85%, #e8d9c4 0%, transparent 50%),
  radial-gradient(ellipse at 50% 50%, #f0e8d8 0%, transparent 60%),
  linear-gradient(135deg, #f5efe2 0%, #e8dcc6 100%);

/* Glass Surface (card, sidebar, topbar, input) */
background:   linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,250,235,0.3) 100%);
backdrop-filter: blur(20px);
-webkit-backdrop-filter: blur(20px);
border:       1px solid rgba(255,255,255,0.7);
box-shadow:   0 8px 32px rgba(90,70,30,0.08), inset 0 1px 0 rgba(255,255,255,0.8);

/* Typography */
font-family: 'Inter', -apple-system, sans-serif;
--tg-fs-h1:     22px / 700 / -0.025em   (page title)
--tg-fs-h2:     16px / 700 / -0.02em    (section header)
--tg-fs-body:   12px / 500              (default body)
--tg-fs-small:  11px / 500              (helper text)
--tg-fs-micro:  10px / 500-700          (labels, KPI captions)
--tg-fs-mono:   monospace / 700         (SKU, numeric totals 20-28px)

/* Radii */
--tg-r-sm:  7px    (chips, small buttons)
--tg-r-md:  11px   (inputs, buttons, list rows)
--tg-r-lg:  15px   (cards)
--tg-r-xl:  20px   (main panels)

/* Spacing (giống 4px grid hiện có) */
4 / 6 / 8 / 10 / 12 / 14 / 16 / 18 / 20 / 24px

/* Shadows */
--tg-sh-card:   0 6px 20px rgba(90,70,30,0.06)
--tg-sh-hover:  0 12px 32px rgba(90,70,30,0.12)
--tg-sh-cta-tea:  0 6px 18px rgba(107,142,78,0.45)
--tg-sh-cta-clay: 0 6px 18px rgba(199,123,90,0.40)
```

---

## 3. Status Color Semantics

| State | Text color | Background | Dùng khi |
|-------|-----------|------------|---------|
| Active / In stock / Success | `--tg-tea` | `rgba(107,142,78, 0.15)` | Đơn hoàn tất, còn hàng |
| Warning / Low stock | `--tg-warn` | `rgba(200,152,56, 0.15)` | Sắp hết hàng, cảnh báo |
| Returned | `--tg-warn` | `rgba(200,152,56, 0.15)` | Đổi trả |
| Cancelled / Out of stock | `--tg-clay-dk` | `rgba(165,96,67, 0.12)` | Đã huỷ, hết hàng |
| Inactive / Neutral | `--tg-ink-mute` | `rgba(45,42,30, 0.06)` | Không hoạt động |

---

## 4. Reusable Primitives Spec (6 components)

### 4.1 GlassCard

**Mô tả:** Container chính cho mọi panel, sidebar, modal, widget.

```
Props:
  variant:   'default' | 'highlight' | 'active'
  padding:   string (default '16px')
  className: string
  children:  ReactNode
  as:        ElementType (default 'div')
```

**Variants:**

| Variant | Background | Border | Shadow | Dùng khi |
|---------|-----------|--------|--------|---------|
| `default` | glass gradient 55%→30% | `rgba(255,255,255,0.7)` 1px | `--tg-sh-card` | Card sản phẩm, panel tổng quát |
| `highlight` | glass gradient 65%→40% + tea-tint 5% | `rgba(107,142,78,0.35)` 1px | `--tg-sh-hover` | Card được chọn, hover |
| `active` | `rgba(74,107,53,0.08)` over glass | `--tg-tea-dk` 1.5px | `--tg-sh-hover` + tea-tint | DB card đang mở, row active |

**Tailwind class mapping:**
```
default:   bg-white/55 backdrop-blur-[20px] border border-white/70 shadow-[0_6px_20px_rgba(90,70,30,0.06)] rounded-[15px]
highlight: bg-white/65 backdrop-blur-[20px] border border-[#6b8e4e]/35 shadow-[0_12px_32px_rgba(90,70,30,0.12)] rounded-[15px]
active:    bg-[#4a6b35]/8 backdrop-blur-[20px] border-[1.5px] border-[#4a6b35] shadow-[0_12px_32px_rgba(90,70,30,0.12)] rounded-[15px]
```

**Accessibility:** `backdrop-filter` fallback = `background: rgba(245,239,226,0.88)` khi browser không hỗ trợ.

---

### 4.2 KpiTile

**Mô tả:** Tile hiển thị số liệu KPI — dùng trong strip 5-6 tiles ở đầu màn.

```
Props:
  label:    string         (tiêu đề KPI, 10px micro)
  value:    string|number  (số lớn, 20-22px bold)
  subtext?: string         (phụ chú, 10px muted)
  icon?:    ReactNode
  color:    'tea' | 'clay' | 'tea-dk' | 'warn' | 'ink-soft'
  size:     'sm' | 'md'
```

**Colors:**

| Color | Icon/value color | Background tint |
|-------|-----------------|-----------------|
| `tea` | `#6b8e4e` | `rgba(107,142,78,0.10)` |
| `clay` | `#c77b5a` | `rgba(199,123,90,0.10)` |
| `tea-dk` | `#4a6b35` | `rgba(74,107,53,0.10)` |
| `warn` | `#c89838` | `rgba(200,152,56,0.10)` |
| `ink-soft` | `rgba(45,42,30,0.65)` | `rgba(45,42,30,0.06)` |

**Sizes:**

| Size | Padding | Value font | Label font | Min-width |
|------|---------|-----------|------------|-----------|
| `sm` | 10px 12px | 18px/700 | 9.5px/500 | 100px |
| `md` | 12px 16px | 22px/800 | 10px/600 | 130px |

**Dùng ở màn:** History (6 KPI), Inventory (5 KPI), Data Mgmt (5 KPI)

---

### 4.3 StatusPill

**Mô tả:** Badge trạng thái dạng pill — inline với text.

```
Props:
  state:   'active' | 'inactive' | 'warning' | 'returned' | 'cancelled'
  label?:  string  (override default label)
  dot?:    boolean (hiện animated pulse dot — chỉ dùng cho 'active' đặc biệt)
  size:    'sm' | 'md'  (default 'sm')
```

**Variants:**

| State | Label mặc định | Text | Background | Dot |
|-------|---------------|------|-----------|-----|
| `active` | Hoạt động | `#4a6b35` | `rgba(107,142,78,0.18)` | optional |
| `inactive` | Không hoạt động | `rgba(45,42,30,0.45)` | `rgba(45,42,30,0.08)` | — |
| `warning` | Sắp hết | `#c89838` | `rgba(200,152,56,0.15)` | — |
| `returned` | Đổi trả | `#c89838` | `rgba(200,152,56,0.15)` | — |
| `cancelled` | Đã huỷ | `#a56043` | `rgba(165,96,67,0.12)` | — |

**Sizes:**

| Size | Font | Padding | Radius |
|------|------|---------|--------|
| `sm` | 10px/600 | 2px 7px | 20px |
| `md` | 11px/600 | 3px 10px | 20px |

**Animation dot** (khi `dot=true` và `state='active'`):
```css
@keyframes tg-pulse { 0%,100% { opacity:1 } 50% { opacity:0.4 } }
.tg-pulse-dot { animation: tg-pulse 2s infinite; }
```

**Dùng ở màn:** History (order status), Inventory (stock status), Data Mgmt (DB status, ĐANG MỞ)

---

### 4.4 CategoryChip

**Mô tả:** Chip lọc danh mục — dùng trong horizontal pill row.

```
Props:
  label:    string
  icon?:    ReactNode
  count?:   number    (badge số lượng — hiện khi > 0)
  state:    'default' | 'active'
  onClick?: () => void
```

**States:**

| State | Background | Text | Border | Count badge |
|-------|-----------|------|--------|------------|
| `default` | `rgba(255,255,255,0.45)` | `rgba(45,42,30,0.65)` | `rgba(255,255,255,0.6)` 1px | `rgba(45,42,30,0.25)` bg |
| `active` | `#4a6b35` | `#f5efe2` | none | `rgba(255,255,255,0.25)` bg |

**Dimensions:** padding 6px 12px, radius `--tg-r-sm` (7px), font 12px/600  
**Count badge:** 9.5px/700, padding 1px 5px, radius 20px, absolute top-right hoặc inline

**Dùng ở màn:** POS main (category filter), Inventory (category filter), History (status filter), Data Mgmt (DB filter)

---

### 4.5 QtyStepper

**Mô tả:** Control tăng/giảm số lượng — dạng pill nhỏ `[−] n [+]`.

```
Props:
  value:    number
  min?:     number  (default 1)
  max?:     number  (default 999)
  onChange: (value: number) => void
  disabled?: boolean
  size:     'sm' | 'md'  (default 'sm')
```

**Visual:**
- Container: pill glass `rgba(255,255,255,0.5)`, border `rgba(255,255,255,0.7)`, radius 20px
- Buttons `−` / `+`: circular `--tg-tea-dk` fill, cream text, 20px (sm) / 24px (md) diameter
- Value: center, 12px/700 `--tg-ink`, min-width 24px text-center

**States:**

| State | Opacity | Pointer events |
|-------|---------|----------------|
| Normal | 1 | auto |
| Disabled | 0.45 | none |
| At min (`value === min`) | `−` button opacity 0.35 | `−` pointer-events none |
| At max (`value === max`) | `+` button opacity 0.35 | `+` pointer-events none |

**Animation:** value change → brief scale 1.1→1 on counter, 120ms  
**Dùng ở màn:** POS cart line items, Return/Cancel item list

---

### 4.6 GradientButton

**Mô tả:** Button chính với gradient — CTA primary và các action button.

```
Props:
  variant:  'primary' | 'secondary' | 'outline'
  size:     'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?:  boolean
  icon?:    ReactNode
  iconPos?: 'left' | 'right'
  children: ReactNode
  onClick?: () => void
  type?:    'button' | 'submit'
```

**Variants:**

| Variant | Background | Text | Border | Shadow |
|---------|-----------|------|--------|--------|
| `primary` | `linear-gradient(135deg, #6b8e4e 0%, #4a6b35 100%)` | `#f5efe2` | none | `--tg-sh-cta-tea` |
| `secondary` | `linear-gradient(135deg, #c77b5a 0%, #a56043 100%)` | `#f5efe2` | none | `--tg-sh-cta-clay` |
| `outline` | `rgba(255,255,255,0.45)` | `#4a6b35` | `1.5px solid #4a6b35` | `--tg-sh-card` |

**Sizes:**

| Size | Height | Padding H | Font | Radius |
|------|--------|-----------|------|--------|
| `sm` | 30px | 12px | 11px/600 | `--tg-r-md` (11px) |
| `md` | 38px | 16px | 12px/600 | `--tg-r-md` (11px) |
| `lg` | 46px | 20px | 13px/600 | `--tg-r-md` (11px) |

**States:**
- Hover: lift 1px + shadow intensifies, 150ms ease
- Press: `transform: scale(0.97)`, 100ms
- Disabled: opacity 0.45, pointer-events none, no shadow
- Loading: spinner icon + opacity 0.75, pointer-events none

**Dùng ở màn:** POS (Thanh toán — lg primary), Checkout (Xác nhận — lg primary), Return/Cancel (CTA), Data Mgmt (+ Thêm dữ liệu — md primary)

---

## 5. Responsive Rules

### Desktop (≥ 1440px) — Target chính
- POS: 3-column layout (sidebar 90px + center flex-1 + cart 340px)
- Data Mgmt: sidebar 230px + content area, DB card grid 4 cols
- Inventory/History: full-width table + 320px detail sidebar

### Tablet (1024px – 1439px)
- POS: cart collapse thành drawer (toggle button bottom bar), 2-col layout
- Tablet variant riêng: `V3Tablet` — top bar branding, 3-col product grid, cart 260px
- Data Mgmt: DB card grid 3 cols
- KPI strip: wrap sang 2 hàng nếu không đủ chỗ

### Mobile (390px – 767px)
- Mobile variant riêng: `V3Mobile` — portrait, bottom tab bar 4 icons
- POS: không hiện desktop POS — redirect sang mobile variant
- KPI: stack dọc, 2-col grid
- GlassCard: full-width, giảm padding về 12px

### Breakpoint tokens:
```css
--tg-bp-mobile:  390px
--tg-bp-tablet:  1024px
--tg-bp-desktop: 1440px
```

---

## 6. Dark Mode Note

**V3 Tea Garden CHỈ dành cho Light mode.**

Letri đã có **Wecha Crystal Glass Dark** cho Dark mode (existing dark theme). Khi user toggle dark mode:
- Switch sang Wecha Crystal Glass Dark tokens (scope `[data-theme="crystal-glass-dark"]`)
- KHÔNG invert V3 Tea Garden — đây là 2 theme riêng biệt hoàn toàn
- Theme toggle button trong topbar cần dispatch `data-theme` attribute change trên `<html>` hoặc root container

---

## 7. Component → Screen Mapping

| Primitive | POS Main | Combo | Checkout | Bill | History | Return | Inventory | Devices | Data Mgmt |
|-----------|---------|-------|---------|------|---------|--------|-----------|---------|-----------|
| GlassCard | ✓ cart, sidebar | ✓ modal | ✓ panels | ✓ receipt | ✓ detail sidebar | ✓ summary | ✓ panels | ✓ | ✓ DB cards, panels |
| KpiTile | — | — | — | — | ✓ 6 tiles | — | ✓ 5 tiles | ✓ mobile hero | ✓ 5 tiles |
| StatusPill | ✓ stock badge | — | — | — | ✓ order status | ✓ mode | ✓ stock status | ✓ | ✓ DB status |
| CategoryChip | ✓ category row | — | ✓ method tabs | — | ✓ status filter | ✓ reason chips | ✓ category filter | — | ✓ DB filter |
| QtyStepper | ✓ cart items | ✓ topping qty | — | — | — | ✓ return items | — | — | — |
| GradientButton | ✓ Thanh toán | ✓ Thêm vào đơn | ✓ Xác nhận | ✓ actions | ✓ In lại bill | ✓ CTA | ✓ actions | ✓ | ✓ + Thêm |

---

## 8. Implementation Notes cho C1

1. **Token file trước tiên** — import `tokens-v3-tea-garden.css` vào `globals.css` sau `design-tokens.css`
2. **Không conflict** — prefix `--tg-*` không đụng `--color-*` / `--glass-*` / `--radius-*` hiện có
3. **backdrop-filter fallback** — dùng `@supports (backdrop-filter: blur(1px))` để fallback solid surface
4. **Font Inter** — đã declare trong Google Fonts link, không cần install thêm
5. **Currency format** — `Intl.NumberFormat('vi-VN').format(n) + 'đ'` (không dùng custom fmt)
6. **Icon set** — dùng Lucide (đã có trong codebase) thay emoji placeholder trong prototype
7. **Aria** — mọi GradientButton phải có `aria-label` nếu icon-only; QtyStepper cần `aria-live="polite"` cho value
