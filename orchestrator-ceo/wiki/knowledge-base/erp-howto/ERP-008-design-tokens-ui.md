---
id: ERP-008
title: Design System — Tokens, Colors, Components (Dark Glass)
category: erp-howto
tags: [design, UI, CSS, glass-morphism, tokens, Passion-Link, dark-glass]
source: DESIGN-SPEC-PASSION-LINK-v2.md
related: [ERP-001, ERP-003]
embedding_ready: true
confidentiality: internal
---

# Design System — Dark Glass UI Wecha ERP

Toàn bộ ERP dùng theme **Dark Glass Morphism** — nền ảnh F&B gold coins + dark overlay + glass blur cards. Source of truth: `apps/web/src/app/globals.css`.

## Brand Colors

| Token | Hex / RGBA | Dùng cho |
|-------|-----------|---------|
| `--primary` | `#4CAF50` | Nút CTA, nav active, success action |
| `--brand-green` | `#3A8F00` | Hover/pressed primary |
| `--brand-gold-light` | `#FFC107` | Page title, table th, KPI label |
| `--brand-gold` | `#D4A373` | Sub-label, sidebar hover |
| `--brand-brown` | `#8B5E3C` | Tertiary accent (coin/wood) |
| `--success` | `rgba(74,222,128,0.9)` | Badge "Hoạt động", trend up |
| `--danger` | `rgba(248,113,113,0.9)` | Xóa, critical state |
| `--warning` | `rgba(251,191,36,0.9)` | Pending, caution |
| `--info` | `rgba(96,165,250,0.9)` | Info badge, blue action |

⚠️ **CRITICAL**: Tailwind override `primary-500` = `#3b82f6` (blue). KHÔNG dùng `bg-primary-*` — luôn dùng `var(--primary)` hoặc `.btn-glass-primary`.

## Glass Card

```css
.glass-card {
  background: rgba(12,12,24,0.82);
  backdrop-filter: blur(28px) saturate(180%) brightness(1.08);
  border: 1px solid rgba(255,255,255,0.22);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12);
}
```

## Buttons

| Class | Màu nền | Dùng khi |
|-------|---------|---------|
| `.btn-glass-primary` | Green `rgba(74,222,128,0.2)` | Thêm mới, Xác nhận |
| `.btn-glass-blue` | Blue `rgba(96,165,250,0.2)` | Sửa, Info |
| `.btn-glass-danger` | Red `rgba(248,113,113,0.15)` | Xóa, Hủy |
| `.btn-glass-outline` | Transparent | Hủy thứ cấp |

Base: `border-radius: 10px`, `padding: 8px 16px`, `font-size: 13px`, `font-weight: 600`

## Badges Trạng Thái

Base: `border-radius: 20px`, `padding: 3px 10px`, `font-size: 11px`, `font-weight: 700`

| Class | Dùng cho |
|-------|---------|
| `.badge-green` | Hoạt động, Đã hoàn thành |
| `.badge-red` | Ngừng hoạt động, Lỗi |
| `.badge-blue` | Đang xử lý, Info |
| `.badge-yellow` | Chờ duyệt, Pending |
| `.badge-purple` | KPI accent, Special |

## Bugs Đã Biết (Fix Sprint 4)

| Bug ID | Vấn đề | Fix |
|--------|--------|-----|
| P0-A | Tailwind primary = blue thay vì green | Sửa `tailwind.config.ts` |
| P0-B | Input focus ring màu blue | Đổi thành `rgba(74,222,128,0.5)` trong `globals.css` |
| P0-C | Dashboard dùng `maxglass-light` | Đổi thành `dark-glass` |
| P0-D | Table `th` màu muted thay vì gold | Dùng `var(--theme-table-header-text)` = `#FFC107` |

## Icon Library

- **React (.tsx)**: Lucide React — `import { Plus, Pencil } from 'lucide-react'`
- **Legacy HTML**: Material Design Icons (MDI) class
- KHÔNG mix 2 library trên cùng 1 trang

## KPI Card

```css
.kpi-card {
  background: var(--theme-glass-bg);
  border-radius: 16px;
  padding: 20px 22px;
  min-width: 155px; min-height: 90px;
}
```

Grid: `4 cols` desktop → `3 cols` tablet → `2 cols` mobile

*Source: DESIGN-SPEC-PASSION-LINK-v2.md (awaiting Letri approval)*
