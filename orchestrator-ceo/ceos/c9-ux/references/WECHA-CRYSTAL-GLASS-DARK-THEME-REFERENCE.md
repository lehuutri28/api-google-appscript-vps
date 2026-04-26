# WECHA CRYSTAL GLASS — Dark Mode (Mặt Trăng) — CHUẨN CHÍNH THỨC

> **Letri cung cấp 24/4/2026**: đây là file CSS reference chuẩn cho Dark mode toàn bộ Wecha ERP / Passion Link.
> Light mode (mặt trời) GIỮ NGUYÊN — chỉ áp dụng theme này cho Dark mode.

## Bảng màu chính

| Token | Mã | Dùng cho |
|-------|----|----|
| `--brand-green` | `#3A8F00` | Primary action, sidebar gradient |
| `--brand-green-light` | `#4CAF50` | Active state, highlight |
| `--brand-green-dark` | `#2F6F00` | Hover primary |
| `--brand-brown` | `#8B5E3C` | Secondary, coffee tint |
| `--brand-brown-light` | `#A67C52` | Border đất |
| `--brand-brown-dark` | `#6B4226` | Login gradient |
| `--brand-gold` | `#D4A373` | Accent trà/vàng |
| `--brand-gold-light` | `#FFC107` | **Tiêu đề page/card/table header** |
| `--brand-navy` | `#1a365d` | Info, score-mid |
| Earthy Red | `#BC4749` | Danger, error |

## Background
```css
background: url('https://phache.com.vn/upload/gallery/file-2026-04-01t153432-171.jpg') center/cover no-repeat fixed;
body::before: rgba(0,0,0,0.22) overlay toàn màn hình
```

## Glass tokens
- `--glass-bg: rgba(255,255,255,0.10)`
- `--glass-border: 1px solid rgba(255,255,255,0.22)`
- `--glass-effect: blur(28px) saturate(180%) brightness(1.08)`
- Sidebar: `rgba(10,18,10,0.28)` + `blur(24px) saturate(160%)`
- Card: `rgba(255,255,255,0.10)` + `blur(18px) saturate(160%)`

## Text
- Primary: `rgba(255,255,255,0.92)`
- Secondary: `rgba(255,255,255,0.70)`
- Muted: `rgba(255,255,255,0.52)`
- Page header + card header + table th: `--brand-gold-light` (không glow)
- Link: trắng + glow `text-shadow 0 0 6px rgba(255,255,255,0.35)`

## Typography
- Font main: `Be Vietnam Pro`
- Font display: `Lexend` (headings)
- Table cell: 12px, weight 400, opacity 0.70 (hiệu ứng kính)
- Small/muted: 10px, weight 400, opacity 0.55
- Badge: 12px pill, glass backdrop-filter

## Components coverage
- Sidebar (nav item glass hover, active green glow)
- Page header (sticky + glass)
- Stat card (indicator bar left 4px, organic colors)
- Data table (header green tint, row hover coffee mist, zebra brown silk)
- Badge (pill glass, trong td bỏ khung chỉ giữ màu chữ)
- Button (primary green glass, secondary coffee, danger red, outline)
- Form control (glass + green focus ring)
- Modal (overlay coffee mist đậm, header moss green gradient)
- Toast (corner glass, 4 màu organic)
- Typeahead `_tsBox_` `_tsDrop_` glass
- Login screen (coffee → moss green gradient + gold accent)

## Full CSS
File đầy đủ đã được Letri paste — toàn bộ ~1800 dòng CSS, lưu trong message trigger 24/4. CEO C1 khi implement PHẢI giữ nguyên 100% color token + glass effect + layout size.

**Nguyên tắc áp dụng**:
1. Dark mode = applies this theme
2. Light mode = giữ theme hiện tại (sáng, đã đúng)
3. Toggle bằng `[data-theme="dark"]` ở `<html>` hoặc `<body>`
4. KHÔNG đổi layout/spacing/size — chỉ đổi màu + glass effect
5. Giữ `Be Vietnam Pro` + `Lexend` Google Font import
