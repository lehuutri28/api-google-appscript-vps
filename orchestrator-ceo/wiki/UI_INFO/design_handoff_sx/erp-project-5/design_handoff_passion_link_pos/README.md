# Handoff: Passion Link POS + Data Management (V3 Tea Garden)

## Overview
A glassmorphism-style redesign for **Passion Link — Vua An Toàn** (F&B POS + ERP cho chuỗi trà sữa/cà phê):
- A complete **Point-of-Sale (POS)** flow — 6 core screens from product browsing to receipt, plus tablet and mobile-staff variants.
- A **Data Management** screen (Quản lý dữ liệu) that lists accounting databases per year/branch.

Visual direction is **"V3 Tea Garden"**: cream + tea-green glass cards on a warm botanical background, optimized for long 8-hour shifts (low eye fatigue) while keeping a premium F&B feel.

## About the Design Files
The files in this bundle are **design references created as HTML + inline React (via Babel standalone)** — prototypes showing intended look and behavior, **not production code to copy directly**. Your job is to **recreate these designs in the target codebase's existing environment** (most likely the Passion Link web app — React/Vue/Angular, with its own design system, icon library, and API layer) using its established patterns. If no environment exists yet, pick the most appropriate framework for the project and implement there.

Do **not** copy the `.jsx` files verbatim — they use inline-style React, window globals, and Babel runtime transpilation that are only suitable for prototyping.

## Fidelity
**High-fidelity (hi-fi).** All colors, typography, spacing, radii, shadows, and component layouts are final. Copy is in Vietnamese and should be preserved. Product images in the prototypes are placeholders labeled `ẢNH SP` — replace with real product photography during implementation.

## Design Tokens

```
/* Colors */
--tea:        #6b8e4e   /* primary accent, status OK, success */
--tea-dk:     #4a6b35   /* primary dark, CTAs, active nav */
--clay:       #c77b5a   /* secondary accent, warnings soft, avatar */
--clay-dk:    #a56043   /* secondary dark */
--ink:        #2d2a1e   /* primary text */
--ink-soft:   rgba(45,42,30,0.65)  /* secondary text */
--ink-mute:   rgba(45,42,30,0.45)  /* tertiary text, placeholders */
--cream:      #f5efe2   /* light text on dark bg, surface */
--cream-dk:   #e8dcc6
--warn:       #c89838   /* warnings, low-stock */

/* Background (applied to root Shell) */
background:
  radial-gradient(ellipse at 20% 15%, #d8e4cc 0%, transparent 55%),
  radial-gradient(ellipse at 85% 85%, #e8d9c4 0%, transparent 50%),
  radial-gradient(ellipse at 50% 50%, #f0e8d8 0%, transparent 60%),
  linear-gradient(135deg, #f5efe2 0%, #e8dcc6 100%);

/* Glass surface (used on cards, sidebar, topbar, inputs) */
background: linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,250,235,0.3) 100%);
backdrop-filter: blur(20px);
border: 1px solid rgba(255,255,255,0.7);
box-shadow: 0 8px 32px rgba(90,70,30,0.08),
            inset 0 1px 0 rgba(255,255,255,0.8);

/* Typography */
font-family: 'Inter', -apple-system, sans-serif;
/* Scales used:
   H1 page title  22px / 700 / -0.025em
   H2 section     16px / 700 / -0.02em
   Body           12px / 500
   Small          11px / 500
   Micro          9.5-10px / 500-700 (labels, KPI captions)
   Numeric total  20-28px / 700-800 / -0.02em  (monospace for SKU/IDs)
*/

/* Radii */
--r-sm:  6-8px   (chips, small buttons)
--r-md:  10-12px (inputs, buttons, list rows)
--r-lg:  14-16px (cards)
--r-xl:  20px    (main panels)

/* Spacing */
4 / 6 / 8 / 10 / 12 / 14 / 16 / 18 / 20 / 24 px

/* Shadows */
--sh-card:   0 6px 20px rgba(90,70,30,0.06)
--sh-hover:  0 12px 32px rgba(90,70,30,0.12)
--sh-cta:    0 5-6px 14-18px <accent>40-45  /* accent-tinted */
```

### Status colors
- Active / In stock / Success → `--tea` on `rgba(tea, 0.2)` background
- Warning / Low stock → `--warn`
- Returned → `--warn`
- Cancelled / Out of stock → `--clay-dk`
- Neutral / Inactive → `--ink-mute`

## Screens

### POS Flow (desktop, 1440×860)

All POS screens share the same shell: a **cream/tea gradient background** with two soft botanical radial gradients (tea-green top-right, clay bottom-left), Inter font, and glass surfaces.

#### 0 · POS chính (main sell screen) — `pos-v3-tea.jsx`
The primary cashier view. Three-column layout.

**Left sidebar (~90px):** vertical nav with logo, category icons (Tất cả, Trà, Trân châu, Cà phê, Siro, Nguyên liệu), and user avatar at bottom.

**Center column (flex 1):**
- Top bar: breadcrumb "Passion Link › Vua An Toàn · HCM", search input with QR-scan button, staff chip.
- Category pill row (horizontal chips, active = tea-dk fill with cream text).
- Product grid: 4 columns, square-ish cards with image placeholder (`aspect-ratio: 1.2`, diagonal-stripe placeholder using `repeating-linear-gradient` in tea tones), product name (12.5px / 600), price (13px / 700 in `--tea-dk`), and stock badge top-right (numeric on `tea-20` background if OK, `warn-20` if low, `clay-20` if out).

**Right cart (~340px):** glass card with:
- Header "Đơn #2048 · 3 món" + table number.
- Customer chip — avatar gradient (clay→clay-dk), name, VIP tag (tea-dk pill with cream text).
- Line items: product name (bold), price × qty, ± qty stepper (small pill with tea-dk + on right).
- Subtotal / VIP discount (-10%) / Total block (20px bold).
- Payment-method radio row: Tiền mặt / Chuyển khoản QR / Thẻ (selected = tea-dk border + tea-15 background).
- Primary CTA "Thanh toán" (linear-gradient tea→tea-dk, cream text, 13px, shadow `0 6px 18px tea45`).

#### 1 · Combo / topping upsell — `v3-combo.jsx`
Modal-style overlay on top of POS. Product detail on the left (large image placeholder + description), customizations on the right (size radios, sugar/ice sliders 0-100%, topping checkboxes with +price). Bottom bar shows running total + "Thêm vào đơn".

#### 2 · Checkout (thanh toán) — `v3-checkout.jsx`
Full-screen overlay. Left: order summary (all line items, subtotal, tax, VIP discount, total). Right: payment workflow:
- Method tabs at top.
- For cash: numpad (3×4 grid, glass buttons, monospace digits), "tiền khách đưa" input, live-calculated change (large 28px `tea-dk`), quick-amount chips (50k, 100k, 200k, 500k, vừa đủ).
- For QR: generated QR code placeholder (200×200 tea-dk dashed border) + instructions.
- For card: card-terminal illustration + status.
- Bottom: "Xác nhận thanh toán" CTA.

#### 3 · Bill preview — `v3-bill.jsx`
Receipt shown in a white paper-like card (cream-white, drop-shadow, serrated bottom via `mask-image` with repeating triangles). Left column: receipt body (logo mark, branch, datetime, order #, line items in monospace, totals). Right column: action buttons (In bill, Gửi qua Zalo, Gửi email, Đơn mới).

#### 4 · Lịch sử đơn hàng (order history) — `v3-history.jsx`
Desktop table view:
- Header with date picker, export button.
- KPI strip (6 tiles): Đơn hoàn tất, Đổi trả, Huỷ, Tiền mặt, QR, Thẻ.
- Filter: search + status chips (All, Done, Returned, Cancelled).
- Main area split 2-way: left = order table (7-col grid: #, time, customer, items count, total, payment method, status pill), right = detail sidebar (320px) showing selected order's items, customer info, totals, and actions (In lại bill / Đổi trả).
- Row hover: tea-dk-12 bg + 3px tea-dk left border.

#### 5 · Đổi trả / huỷ đơn (return / cancel) — `v3-return.jsx`
Two-mode screen with a toggle at top (Đổi trả ↔ Huỷ cả đơn). Left: checkable list of items (6-item list with ± qty stepper when selected), reason chips (Khách lấy nhầm / Sản phẩm lỗi / Không hợp khẩu vị / Nhân viên sai đơn / Khác) + free-text note. Right sidebar: refund summary with large amount (28px `tea-dk` or `clay-dk` for cancel mode), refund method radios, warning banner, CTA.

#### 6 · Tồn kho chi tiết (inventory) — `v3-inventory.jsx`
Table-heavy screen:
- Header with actions: Xuất Excel, Kiểm kê, + Nhập kho.
- KPI strip (5 tiles): Tổng giá trị kho, Sắp hết, Hết hàng, Sắp hết hạn, Đã nhập tháng này.
- Filter: search + category chips + "Sắp hết" warning chip.
- Table (7-col grid): product (with SKU), category, stock bar (min/current/max visual with threshold line), 7-day sales, cost price, sell price, row actions (+ and ⋯).
- Stock bar: 90×6px pill with vertical tick at `min` threshold; fill color = tea if OK, warn if < min, clay if 0.

### Tablet POS (iPad landscape, 1180×820) — `v3-devices.jsx::V3Tablet`
Simplified two-column layout: larger touch targets, 3-col product grid, compact 260px cart. No left icon-rail (top bar carries branding + total).

### Mobile Staff (390×844) — `v3-devices.jsx::V3Mobile`
Portrait phone view for floor staff:
- Greeting header + notification bell.
- Hero KPI card (tea gradient): today's revenue 4.82M, order count, 9-bar sparkline.
- Quick-action grid (4 tiles): Bán hàng / Đơn hàng / Kho / Khách.
- Live orders list (2 cards: ID badge, customer, items summary, status pill).
- Shift reminder banner (clay-tinted).
- Bottom tab bar (4 icons: Trang chủ / Bán / Đơn / Tôi).

---

### Data Management — `v3-data-mgmt.jsx`

Full app chrome: left sidebar (230px) with grouped nav (Điều hành, Kinh doanh, Nội bộ, Vận hành, Hệ thống), topbar (breadcrumb + search + theme toggle + notifications + user chip), and content area.

**Content:**
- Page header: icon tile + title "Quản lý dữ liệu" + subtitle + 4 action buttons (Cập nhật TT 99/2025/TT-BTC in warn tint, Tham gia từ mã mời, + Thêm dữ liệu in tea-dk gradient).
- Tab bar (Quản lý dữ liệu / Sao lưu & phục hồi [Beta] / Di chuyển / Nhật ký).
- KPI strip (5 tiles): Tổng CSDL (6), Tổng kho (82), Dung lượng (2.4GB/10GB), Sao lưu gần nhất (06:00), Người dùng online (12).
- Filter row: chips (Tất cả, Đang làm việc, Không làm việc, 2026, 2025, Thương mại) + sort dropdown + view toggle (grid/list).
- **DB card grid (4 cols):** each card has
  - Icon tile (colored gradient specific to DB)
  - Name (bold) + code (monospace, muted)
  - Year badge + category badge
  - Created date
  - Divider (dashed)
  - Stats: kho count + chi nhánh count + status pill (Hoạt động tea-20 / Không làm việc ink-mute).
  - Currently-open card: tea-dk border, tea-tinted gradient bg, `ĐANG MỞ` pill top-right with pulsing dot.
  - Inactive cards: 0.72 opacity.
- "+ Thêm dữ liệu mới" ghost card (dashed tea border) as the last grid cell.
- Footer links: Hướng dẫn phân quyền + Lịch sử quản lý.
- FAB chat bubble bottom-right (tea gradient, 💬 icon).

## Interactions & Behavior

- **Product card click** → adds to cart (or opens customization modal if it has toppings/sizes).
- **Qty stepper** → updates line total immediately, animates.
- **Category chip click** → filters grid, smooth transition.
- **Search** → client-side filter by name or SKU; focus ring uses `tea-dk` outline.
- **Payment method change** → swaps right-column content (numpad ↔ QR ↔ card terminal).
- **Checkout confirm** → navigates to Bill preview.
- **Order row click (history)** → populates detail sidebar on right.
- **Return/cancel mode toggle** → smoothly crossfades item-checkable state.
- **DB card click (Data Mgmt)** → opens that database (loads context, navigates to dashboard).
- **"+ Thêm dữ liệu"** → opens wizard modal (loại sổ, năm, chi nhánh, template).
- **Theme toggle** → swaps to dark mode (not yet designed; placeholder button).
- **Tweaks panel** (already wired in HTML prototypes) lets manager rename brand / branch / staff — not needed in production unless you want a white-label admin.

### Animation
- Card hover: lift 2px + shadow intensifies (~150ms ease).
- Button press: `transform: scale(0.97)` 100ms.
- "ĐANG MỞ" dot: `pulse 2s infinite` (opacity 1 → 0.4 → 1).
- Page transitions: 200-300ms ease out.
- Numpad button tap: brief `tea-dk` flash.

## State Management

Per POS session:
- `cart: {id, name, price, qty, modifiers[]}[]`
- `customer: {id, name, phone, tier, points} | null`
- `paymentMethod: 'cash' | 'qr' | 'card'`
- `cashTendered: number` (derives change)
- `currentOrder: {id, items, subtotal, discount, total, createdAt, staff, table?}`
- `activeCategory: string | 'all'`
- `searchQuery: string`
- `branch: {id, name}`, `staff: {id, name}`

Data management:
- `databases: DB[]` (each with id, name, code, year, type, createdAt, kho count, branch count, active, currentlyOpen)
- `currentDbId: string`
- Tab state, filter state, sort, view-mode.

Data fetching: expect REST or GraphQL calls for products, categories, stock levels, customers, orders, payment intents, and receipt PDF generation.

## Assets

- **Fonts:** Inter 400/500/600/700/800 (Google Fonts)
- **Icons:** currently emoji + geometric glyphs (◉ ◎ ◈ ◇ ◊ ◆ ▣ ▤) as placeholders. Replace with a proper icon set (Lucide / Phosphor / Heroicons recommended — pick ones with thin-stroke, rounded style to match the soft aesthetic).
- **Product images:** all `ẢNH SP` placeholders; use real photography in production.
- **Logo:** "P" mark in a tea-gradient tile — replace with Passion Link's real logo.
- **Receipt mark:** generate a small square on the receipt header from the brand mark.

## Files in this bundle

| File | Purpose |
|------|---------|
| `POS V3 - Full Flow.html` | Main deliverable: design canvas with all 9 POS artboards (0-6 + tablet + mobile) |
| `Quan ly du lieu V3.html` | Data management redesign canvas |
| `v3-common.jsx` | Shared tokens (V3 object), shell, background |
| `pos-v3-tea.jsx` | POS main screen (screen 0) |
| `v3-combo.jsx` | Topping/combo modal (screen 1) |
| `v3-checkout.jsx` | Payment screen (screen 2) |
| `v3-bill.jsx` | Receipt preview (screen 3) |
| `v3-history.jsx` | Order history (screen 4) |
| `v3-return.jsx` | Return/cancel (screen 5) |
| `v3-inventory.jsx` | Stock detail (screen 6) |
| `v3-devices.jsx` | Tablet + mobile staff variants |
| `v3-data-mgmt.jsx` | Data management screen |
| `design-canvas.jsx` | Canvas scaffold (not production — can ignore) |

Open either `.html` file in a modern browser to explore the prototypes interactively.

## Implementation notes

- The look relies heavily on `backdrop-filter: blur()` — confirm target browsers support it (add `-webkit-backdrop-filter` fallbacks; on older Edge/Firefox it degrades to solid translucent). For SSR apps, render a fallback solid surface for no-JS.
- **Do not** reuse the window-global React component pattern from the prototypes. Port each screen into the target codebase's component system, breaking each "shell + panels" layout into reusable primitives (e.g. `GlassCard`, `KpiTile`, `StatusPill`, `CategoryChip`, `QtyStepper`).
- Build a token file (`tokens.ts` / `variables.css`) from the Design Tokens section above before porting screens.
- Vietnamese currency formatting: use `Intl.NumberFormat('vi-VN')` + append `đ` suffix (the prototypes use a small helper `V3.fmt`).
- Accessibility: increase contrast on `--ink-soft` text (currently AA on cream but borderline on glass); add visible focus rings using `outline: 2px solid var(--tea-dk)`; ensure all action buttons have `aria-label`; numpad must be keyboard-navigable.
- Responsive: POS is designed for 1440×860 minimum — below that, the right cart should collapse into a drawer. Tablet and Mobile are already designed separately.
