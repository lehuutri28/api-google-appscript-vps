# DESIGN SPEC — Passion Link ERP v2

**Date**: 2026-04-21
**Status**: REFERENCE DOCUMENT — awaiting Letri approval before implementation
**Auditor**: C9 UX (compiled from globals.css + DESIGN-TOKENS-PROPOSAL.md + screenshot analysis)
**Source of truth**: `claude/pos-system/apps/web/src/app/globals.css`

---

## 1. Background Treatment

| Property | Value | Source |
|---|---|---|
| Background image | `https://phache.com.vn/upload/gallery/file-2026-04-01t153432-171.jpg` | ✅ FROM_CODE |
| Background size | `center/cover no-repeat fixed` | ✅ FROM_CODE |
| Dark overlay (body::before) | `rgba(0,0,0,0.55)` — position: fixed, inset: 0, z-index: 0 | ✅ FROM_CODE |
| Body base bg | `#0a0a14` (--theme-body-bg) — fallback when image fails | ✅ FROM_CODE |
| Image description | Gold coins scattered on warm wooden surface, bokeh blur | 👁️ VISUAL |

**Rule**: ALL admin pages MUST use `data-theme="dark-glass"` (or no attribute, as `:root` defaults to dark-glass). Dashboard currently uses `maxglass-light` — this is the primary visual regression bug.

---

## 2. Color Palette — Exact Values

### 2.1 Brand Primary

| Token | Hex | Usage |
|---|---|---|
| `--primary` | `#4CAF50` | ✅ FROM_CODE — CTA buttons, active nav, success action |
| `--brand-green` | `#3A8F00` | ✅ FROM_CODE — pressed/hover state for primary |
| `--theme-group-active-color` | `#4ade80` | ✅ FROM_CODE — sidebar active item text |
| `--theme-sidebar-active` | `rgba(58,143,0,0.25)` | ✅ FROM_CODE — sidebar active item background |
| `--theme-table-header` | `rgba(58,143,0,0.18)` | ✅ FROM_CODE — table thead background tint |
| `--theme-section-border` | `rgba(76,175,80,0.20)` | ✅ FROM_CODE — sidebar section divider |

**CRITICAL**: Tailwind config overrides `primary-500` to `#3b82f6` (blue). Never use Tailwind `bg-primary-*` — always use CSS var `var(--primary)` or class `.btn-glass-primary`. See section 8.1.

### 2.2 Gold/Amber Accent

| Token | Value | Usage |
|---|---|---|
| `--brand-gold` | `#D4A373` | ✅ FROM_CODE — sub-labels, permission chip text, sidebar hover |
| `--brand-gold-light` | `#FFC107` | ✅ FROM_CODE — page titles, table headers, KPI labels |
| `--theme-header-title` | `#FFC107` | ✅ FROM_CODE — top nav app title |
| `--theme-table-header-text` | `#FFC107` | ✅ FROM_CODE — table `th` text color (see bug: currently overridden by `--text-muted`) |
| `--warning` | `rgba(251,191,36,0.9)` | ✅ FROM_CODE — warning badges, pending state |

### 2.3 Semantic Colors

| Token | Value | Usage |
|---|---|---|
| `--success` | `rgba(74,222,128,0.9)` | ✅ FROM_CODE — "Hoạt động" badge, trend up |
| `--danger` | `rgba(248,113,113,0.9)` | ✅ FROM_CODE — delete action, critical state |
| `--warning` | `rgba(251,191,36,0.9)` | ✅ FROM_CODE — pending, caution |
| `--info` | `rgba(96,165,250,0.9)` | ✅ FROM_CODE — info badge, blue action |
| `--purple` | `rgba(167,139,250,0.9)` | ✅ FROM_CODE — KPI accent, secondary stat |
| `--brand-brown` | `#8B5E3C` | ✅ FROM_CODE — tertiary accent (coin/wood tone) |

### 2.4 Badge Colors (status)

| Badge class | Background | Text color | Source |
|---|---|---|---|
| `.badge-green` | `rgba(74,222,128,0.15)` | `rgba(255,255,255,0.95)` | ✅ FROM_CODE |
| `.badge-red` | `rgba(248,113,113,0.15)` | `rgba(248,113,113,0.95)` | ✅ FROM_CODE |
| `.badge-blue` | `rgba(96,165,250,0.15)` | `rgba(96,165,250,0.95)` | ✅ FROM_CODE |
| `.badge-yellow` | `rgba(251,191,36,0.15)` | `rgba(251,191,36,0.95)` | ✅ FROM_CODE |
| `.badge-purple` | `rgba(167,139,250,0.15)` | `rgba(167,139,250,0.95)` | ✅ FROM_CODE |
| `--theme-badge-success` | `rgba(120,220,100,0.92)` | — | ✅ FROM_CODE |
| `--theme-badge-danger` | `rgba(240,100,100,0.92)` | — | ✅ FROM_CODE |

All badges: `border-radius: 20px`, `padding: 3px 10px`, `font-size: 11px`, `font-weight: 700`

### 2.5 Text on Dark Glass

| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `rgba(255,255,255,0.92)` | ✅ FROM_CODE — body text, values, main content |
| `--text-secondary` | `rgba(255,255,255,0.70)` | ✅ FROM_CODE — sub-text, table td, secondary labels |
| `--text-muted` | `rgba(255,255,255,0.52)` | ✅ FROM_CODE — null "--", placeholder, table th (BUG: should be gold) |
| `--theme-text-primary` | `rgba(255,255,255,0.92)` | ✅ FROM_CODE — theme alias |
| `--theme-text-secondary` | `rgba(255,255,255,0.70)` | ✅ FROM_CODE — theme alias |
| `--theme-text-muted` | `rgba(255,255,255,0.52)` | ✅ FROM_CODE — theme alias |
| `--theme-sidebar-text` | `rgba(255,255,255,0.70)` | ✅ FROM_CODE — inactive sidebar items |
| `--theme-sidebar-active-text` | `rgba(255,255,255,0.95)` | ✅ FROM_CODE — active sidebar items |
| `--theme-child-text` | `rgba(255,255,255,0.65)` | ✅ FROM_CODE — sidebar child nav items |

### 2.6 Role/RBAC Badges

| Role | Color | RGBA | Usage |
|---|---|---|---|
| ADMIN | Red | `rgba(248,113,113,0.9)` | ⚠️ PROPOSED — Sếp Tổng |
| BRANCH_ADMIN | Orange | `rgba(255,152,67,0.9)` | ⚠️ PROPOSED — Sếp Chi Nhánh |
| TEACHER | Green | `rgba(74,222,128,0.9)` | ⚠️ PROPOSED — Giáo Viên |
| CONSULTANT | Blue | `rgba(96,165,250,0.9)` | ⚠️ PROPOSED — Tư Vấn Viên |
| STUDENT | Muted white | `rgba(255,255,255,0.60)` | ⚠️ PROPOSED — Học Viên |

Scope badges: ALL=Cyan `rgba(56,200,220,0.9)`, OWN=Orange `rgba(255,152,67,0.9)`, CLASS=Green `rgba(74,222,128,0.9)`, SELF=Gray `rgba(160,160,170,0.9)` — ⚠️ PROPOSED

---

## 3. Typography

### 3.1 Font Family

| Family | Value | Status |
|---|---|---|
| Body (current) | `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` | ✅ FROM_CODE — active in production |
| Body (proposed) | `'Be Vietnam Pro', sans-serif` | ⚠️ PROPOSED — not loaded, not implemented |
| Heading (proposed) | `'Lexend', sans-serif` | ⚠️ PROPOSED — not loaded, not implemented |
| Mono (proposed) | `'Courier New', monospace` | ⚠️ PROPOSED — for badge codes (CV001, Q001) |

To implement `Be Vietnam Pro`: add to `apps/web/src/app/layout.tsx` `<head>`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

### 3.2 Scale

| Token | Size | Weight | Line-height | Usage |
|---|---|---|---|---|
| `--font-h1` | 20px | 700 | 1.2 | Page title |
| `--font-h2` | 17px | 600 | 1.2 | Section title |
| `--font-h3` | 14px | 600 | 1.2 | Card header, modal title |
| `--font-h4` | 13px | 600 | 1.2 | Sub-section label |
| `--font-body` | 14px | 400 | 1.5 | Table td, input, general text |
| `--font-small` | 11px | 400 | 1.4 | Badge, helper text |
| `--font-label` | 11px | 700 | 1.0 | Table th (uppercase + tracking 0.6px) |
| `--font-stat-number` | 24–30px | 700 | 1.1 | KPI card number |
| `--font-code` | 10px | 600 | 1.0 | Badge code chip (mono) |

Table `th` spec from globals.css: `font-size: 11px`, `font-weight: 700`, `text-transform: uppercase`, `letter-spacing: 0.6px` ✅ FROM_CODE

### 3.3 Heading Style (gold + uppercase)

```css
/* Page title pattern */
h1.page-title {
  color: var(--theme-header-title); /* #FFC107 */
  font-weight: 700;
  font-size: 20px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Table header pattern */
.glass-table th {
  color: var(--theme-table-header-text); /* #FFC107 — PROPOSED, currently uses --text-muted */
  text-transform: uppercase;
  letter-spacing: 0.6px;
}
```

---

## 4. Spacing + Radius + Shadow

### 4.1 Border Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | 4px | Checkbox, calendar cell, tiny chip |
| `--radius-md` | 12px | ✅ FROM_CODE (`--radius-md`) — buttons, inputs, badge code |
| `--radius-lg` | 16px | Glass card, KPI card, modal |
| `--radius-pill` | 20px | Status badges, filter chips |
| `--radius-full` | 50% | Avatar, icon circle |

Button radius override: `10px` (not `--radius-md`) per `.btn-glass` spec ✅ FROM_CODE
Glass card: `16px` ✅ FROM_CODE
Glass card SM: `12px` ✅ FROM_CODE

### 4.2 Glass Blur + Depth

| Layer | Background | Backdrop filter | Usage |
|---|---|---|---|
| Glass card (standard) | `rgba(12,12,24,0.82)` | `blur(28px) saturate(180%) brightness(1.08)` | ✅ FROM_CODE |
| Glass card SM | `rgba(12,12,24,0.80)` | `blur(20px) saturate(160%)` | ✅ FROM_CODE |
| Sidebar | `rgba(8,16,8,0.88)` | (not specified, match header) | ✅ FROM_CODE |
| Header | `rgba(8,8,18,0.88)` | — | ✅ FROM_CODE |
| Modal overlay | `rgba(43,27,16,0.4)` | — | ✅ FROM_CODE |
| Body overlay | `rgba(0,0,0,0.55)` | — | ✅ FROM_CODE |

`--glass-effect` variable: `blur(28px) saturate(180%) brightness(1.08)` — apply as `backdrop-filter` + `-webkit-backdrop-filter`

### 4.3 Shadows

| Token | Value | Source |
|---|---|---|
| `--shadow-soft` | `0 10px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08)` | ✅ FROM_CODE |
| `--shadow-hover` | `0 20px 60px rgba(0,0,0,0.20)` | ✅ FROM_CODE |
| Glass card shadow | `0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12)` | ✅ FROM_CODE |
| Glass card SM shadow | `0 4px 16px rgba(0,0,0,0.35)` | ✅ FROM_CODE |
| KPI card shadow | `0 8px 32px rgba(0,0,0,0.40)` | ✅ FROM_CODE |
| Input focus ring | `0 0 0 3px rgba(96,165,250,0.12)` — BUG: should be green | ✅ FROM_CODE (wrong color) |
| Input focus ring (proposed) | `0 0 0 3px rgba(74,222,128,0.12)` | ⚠️ PROPOSED |

### 4.4 Spacing Scale (4px grid)

| Value | Usage |
|---|---|
| 4px | Icon-to-text gap, tight internal spacing |
| 6px | Badge icon gap, button icon gap |
| 8px | Chip padding, button small gap |
| 10px | Input padding vertical |
| 12px | Table cell padding vertical, card padding mobile |
| 14px | Input padding horizontal |
| 16px | Table cell padding horizontal, card gap, standard padding |
| 20px | KPI card padding vertical |
| 22px | KPI card padding horizontal |
| 24px | Modal padding, page section gap |
| 32px | Page body padding desktop |

---

## 5. CSS Variable Tokens (full list, copy-paste ready)

```css
/* ── globals.css :root (dark-glass default) ─── */

/* Glass Effect */
--glass-bg:     rgba(12,12,24,0.78);
--glass-effect: blur(28px) saturate(180%) brightness(1.08);
--glass-border: 1px solid rgba(255,255,255,0.22);

/* Background layers */
--bg-card:      rgba(12,12,24,0.80);
--bg-secondary: rgba(12,12,24,0.70);
--bg-primary:   rgba(12,12,24,0.60);
--bg-hover:     rgba(255,255,255,0.07);

/* Text */
--text-primary:   rgba(255,255,255,0.92);
--text-secondary: rgba(255,255,255,0.70);
--text-muted:     rgba(255,255,255,0.52);

/* Brand Colors */
--primary:          #4CAF50;
--brand-green:      #3A8F00;
--brand-brown:      #8B5E3C;
--brand-gold:       #D4A373;
--brand-gold-light: #FFC107;

/* Semantic Colors */
--success: rgba(74,222,128,0.9);
--danger:  rgba(248,113,113,0.9);
--warning: rgba(251,191,36,0.9);
--info:    rgba(96,165,250,0.9);
--purple:  rgba(167,139,250,0.9);

/* Shadows */
--shadow-soft:  0 10px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08);
--shadow-hover: 0 20px 60px rgba(0,0,0,0.20);
--radius-md:    12px;

/* Theme tokens [data-theme="dark-glass"] */
--theme-bg-overlay:         rgba(0,0,0,0.60);
--theme-glass-bg:           rgba(12,12,24,0.82);
--theme-glass-blur:         blur(28px) saturate(180%) brightness(1.08);
--theme-glass-border:       rgba(255,255,255,0.22);
--theme-text-primary:       rgba(255,255,255,0.92);
--theme-text-secondary:     rgba(255,255,255,0.70);
--theme-text-muted:         rgba(255,255,255,0.52);
--theme-sidebar-bg:         rgba(8,16,8,0.88);
--theme-sidebar-active:     rgba(58,143,0,0.25);
--theme-sidebar-text:       rgba(255,255,255,0.70);
--theme-sidebar-active-text:rgba(255,255,255,0.95);
--theme-header-title:       #FFC107;
--theme-card-bg:            rgba(12,12,24,0.82);
--theme-table-header:       rgba(58,143,0,0.18);
--theme-table-header-text:  #FFC107;
--theme-badge-success:      rgba(120,220,100,0.92);
--theme-badge-danger:       rgba(240,100,100,0.92);
--theme-input-bg:           rgba(255,255,255,0.09);
--theme-input-border:       rgba(255,255,255,0.18);
--theme-modal-overlay:      rgba(43,27,16,0.4);
--theme-body-bg:            #0a0a14;
--theme-header-bg:          rgba(8,8,18,0.88);
--theme-header-border:      rgba(255,255,255,0.12);
--theme-sidebar-border:     rgba(255,255,255,0.14);
--theme-sidebar-logo-bg:    linear-gradient(135deg, rgba(58,143,0,0.25) 0%, rgba(0,0,0,0.30) 100%);
--theme-sidebar-flyout-bg:  rgba(8,16,8,0.97);
--theme-group-active-color: #4ade80;
--theme-child-text:         rgba(255,255,255,0.65);
--theme-group-expanded-bg:  rgba(255,255,255,0.05);
--theme-section-border:     rgba(76,175,80,0.20);

/* Proposed additions (not yet in globals.css) */
--sidebar-width:            240px;            /* PROPOSED */
--sidebar-width-collapsed:  64px;             /* PROPOSED */
```

---

## 6. Component Specs

### 6.1 Sidebar

| Property | Value | Source |
|---|---|---|
| Width (desktop) | `240px` | 👁️ VISUAL — needs CSS var `--sidebar-width: 240px` |
| Width (tablet collapsed) | `64px` | 👁️ VISUAL |
| Width (mobile) | Hamburger off-canvas | 👁️ VISUAL |
| Background | `rgba(8,16,8,0.88)` — `--theme-sidebar-bg` | ✅ FROM_CODE |
| Border right | `1px solid rgba(255,255,255,0.14)` — `--theme-sidebar-border` | ✅ FROM_CODE |
| Active item bg | `rgba(58,143,0,0.25)` — `--theme-sidebar-active` | ✅ FROM_CODE |
| Active item text | `rgba(255,255,255,0.95)` — `--theme-sidebar-active-text` | ✅ FROM_CODE |
| Active item text color | `#4ade80` — `--theme-group-active-color` | ✅ FROM_CODE |
| Inactive item text | `rgba(255,255,255,0.70)` — `--theme-sidebar-text` | ✅ FROM_CODE |
| Child item text | `rgba(255,255,255,0.65)` — `--theme-child-text` | ✅ FROM_CODE |
| Logo area bg | `linear-gradient(135deg, rgba(58,143,0,0.25) 0%, rgba(0,0,0,0.30) 100%)` | ✅ FROM_CODE |
| Section label | Gray uppercase, small font (`--text-muted`) | 👁️ VISUAL |
| Flyout bg | `rgba(8,16,8,0.97)` — `--theme-sidebar-flyout-bg` | ✅ FROM_CODE |
| Expanded group bg | `rgba(255,255,255,0.05)` — `--theme-group-expanded-bg` | ✅ FROM_CODE |
| Responsive tablet | `.sidebar-desktop { display: none !important }` at `max-width: 1024px` | ✅ FROM_CODE |

### 6.2 Header/Top Nav

| Property | Value | Source |
|---|---|---|
| Background | `rgba(8,8,18,0.88)` — `--theme-header-bg` | ✅ FROM_CODE |
| Border bottom | `1px solid rgba(255,255,255,0.12)` — `--theme-header-border` | ✅ FROM_CODE |
| App title color | `#FFC107` — `--theme-header-title` | ✅ FROM_CODE |
| Height | ~56px | 👁️ VISUAL |
| Backdrop filter | `blur(28px) saturate(180%)` | ⚠️ PROPOSED (matches glass-effect) |

### 6.3 Glass Card

```css
/* Standard (.glass-card) */
background:        rgba(12,12,24,0.82);   /* var(--theme-glass-bg) */
backdrop-filter:   blur(28px) saturate(180%) brightness(1.08);
-webkit-backdrop-filter: blur(28px) saturate(180%) brightness(1.08);
border:            1px solid rgba(255,255,255,0.22);
border-radius:     16px;
box-shadow:        0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12);

/* Small variant (.glass-card-sm) */
backdrop-filter:   blur(20px) saturate(160%);
border-radius:     12px;
box-shadow:        0 4px 16px rgba(0,0,0,0.35);
```

Hover (proposed, not yet implemented):
```css
.glass-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-hover); /* 0 20px 60px rgba(0,0,0,0.20) */
}
```

### 6.4 KPI / Stat Card

```css
.kpi-card {
  background:      var(--theme-glass-bg);  /* rgba(12,12,24,0.82) */
  backdrop-filter: var(--glass-effect);
  border:          1px solid rgba(255,255,255,0.22);
  border-radius:   16px;
  padding:         20px 22px;
  min-width:       155px;
  min-height:      90px;
  flex:            1;
  box-shadow:      0 8px 32px rgba(0,0,0,0.40);
  transition:      transform 0.2s, box-shadow 0.2s;
}
.kpi-card:hover {
  transform:   translateY(-2px);
  box-shadow:  var(--shadow-hover);
}
```

KPI number: `font-size: 24–30px`, `font-weight: 700`, color `--text-primary`
KPI label: `font-size: 11–13px`, color `--text-muted`
KPI icon: `24px`, color matches semantic (`--success`, `--warning`, etc.)

Grid: `repeat(4, 1fr)` desktop, `repeat(3, 1fr)` tablet, `repeat(2, 1fr)` mobile

### 6.5 Table

```css
/* Wrapper */
.glass-table { width: 100%; border-collapse: separate; border-spacing: 0; }

/* Header row */
.glass-table thead tr { background: rgba(58,143,0,0.18); }   /* --theme-table-header */

/* th */
padding:        12px 16px;
font-size:      11px;
font-weight:    700;
text-transform: uppercase;
letter-spacing: 0.6px;
color:          #FFC107;          /* BUG: currently rgba(255,255,255,0.52) — must fix */
border-bottom:  1px solid rgba(255,255,255,0.10);

/* td */
padding:        12px 16px;
font-size:      14px;
color:          rgba(255,255,255,0.70);
border-bottom:  1px solid rgba(255,255,255,0.06);

/* Hover row */
.glass-table tbody tr:hover { background: rgba(255,255,255,0.05); }
```

### 6.6 Buttons

All buttons base: `border-radius: 10px`, `padding: 8px 16px`, `font-size: 13px`, `font-weight: 600`, `display: inline-flex`, `align-items: center`, `gap: 6px`

| Class | Background | Border | Text | Hover bg |
|---|---|---|---|---|
| `.btn-glass-primary` | `rgba(74,222,128,0.2)` | `rgba(74,222,128,0.4)` | `rgba(255,255,255,0.95)` | `rgba(74,222,128,0.3)` |
| `.btn-glass-blue` | `rgba(96,165,250,0.2)` | `rgba(96,165,250,0.4)` | `rgba(96,165,250,0.95)` | `rgba(96,165,250,0.3)` |
| `.btn-glass-danger` | `rgba(248,113,113,0.15)` | `rgba(248,113,113,0.35)` | `rgba(248,113,113,0.9)` | `rgba(248,113,113,0.25)` |
| `.btn-glass-outline` | `rgba(255,255,255,0.06)` | `rgba(255,255,255,0.2)` | `--text-secondary` | `rgba(255,255,255,0.12)` |

All: ✅ FROM_CODE

Naming convention in UI: `btn-glass-primary` = green action (Add, Confirm), `btn-glass-blue` = edit/info action (Sửa), `btn-glass-danger` = destructive (Xóa)

### 6.7 Badges

Base class `.badge-glass`: `display: inline-flex`, `gap: 4px`, `padding: 3px 10px`, `border-radius: 20px`, `font-size: 11px`, `font-weight: 700`

| Class | Background | Text | Source |
|---|---|---|---|
| `.badge-green` | `rgba(74,222,128,0.15)` | `rgba(255,255,255,0.95)` | ✅ FROM_CODE |
| `.badge-red` | `rgba(248,113,113,0.15)` | `rgba(248,113,113,0.95)` | ✅ FROM_CODE |
| `.badge-blue` | `rgba(96,165,250,0.15)` | `rgba(96,165,250,0.95)` | ✅ FROM_CODE |
| `.badge-yellow` | `rgba(251,191,36,0.15)` | `rgba(251,191,36,0.95)` | ✅ FROM_CODE |
| `.badge-purple` | `rgba(167,139,250,0.15)` | `rgba(167,139,250,0.95)` | ✅ FROM_CODE |

"Hoạt động" = `.badge-green`. "Ngừng hoạt động" = `.badge-red`. See section 2.6 for role RBAC badges (proposed).

### 6.8 Input + Select

```css
/* .glass-input */
padding:     10px 14px;
background:  rgba(255,255,255,0.06);
border:      1px solid rgba(255,255,255,0.15);
border-radius: 10px;
color:       var(--text-primary);
font-size:   14px;

/* Placeholder */
color: var(--text-muted);   /* rgba(255,255,255,0.52) */

/* Focus — BUG: blue, should be green */
border-color: rgba(96,165,250,0.5);          /* WRONG — current */
border-color: rgba(74,222,128,0.5);          /* PROPOSED fix */
background:   rgba(255,255,255,0.10);
box-shadow:   0 0 0 3px rgba(96,165,250,0.12);    /* WRONG — current */
box-shadow:   0 0 0 3px rgba(74,222,128,0.12);    /* PROPOSED fix */

/* .glass-select option */
background: #1a1a2e;
color: #fff;
```

### 6.9 Modal + Overlay

| Property | Value | Source |
|---|---|---|
| Overlay backdrop | `rgba(43,27,16,0.4)` — `--theme-modal-overlay` | ✅ FROM_CODE |
| Modal panel bg | `rgba(12,12,24,0.82)` — `var(--theme-glass-bg)` | ✅ FROM_CODE |
| Modal border | `1px solid rgba(255,255,255,0.22)` | ✅ FROM_CODE |
| Modal border-radius | `16px` | 👁️ VISUAL |
| Modal box-shadow | `0 8px 32px rgba(0,0,0,0.45)` (same as glass-card) | ✅ FROM_CODE |
| Modal backdrop-filter | `blur(28px) saturate(180%) brightness(1.08)` | ✅ FROM_CODE |
| Gold total value text | `#FFC107` or `#D4A373` | 👁️ VISUAL (from Thanh toán screenshot) |

**Rule**: All modal overlays MUST use `var(--theme-modal-overlay)`. Remove all hardcoded rgba values for overlays.

### 6.10 Checkbox + Radio

| Property | Value | Source |
|---|---|---|
| Border | `1px solid rgba(255,255,255,0.22)` | ⚠️ PROPOSED |
| Background (unchecked) | `rgba(255,255,255,0.06)` | ⚠️ PROPOSED |
| Background (checked) | `var(--primary)` = `#4CAF50` | ⚠️ PROPOSED |
| Checkmark color | `#ffffff` | ⚠️ PROPOSED |
| Border-radius (checkbox) | `4px` | ⚠️ PROPOSED |
| Border-radius (radio) | `50%` | ⚠️ PROPOSED |
| Focus ring | `0 0 0 3px rgba(74,222,128,0.2)` | ⚠️ PROPOSED (green) |

---

## 7. Icon System

### 7.1 Current State (MDI vs Lucide conflict)

| Library | Import method | Pages using it | Status |
|---|---|---|---|
| Material Design Icons (MDI) | CSS class `mdi mdi-*` via CDN or npm | Legacy HTML pages, some ERP admin pages | Active — not tree-shakeable |
| Lucide React | `import { IconName } from 'lucide-react'` | React components in Next.js app | Active — tree-shakeable |

Problem: Mixed usage on same pages produces inconsistent icon stroke weight (MDI = filled/2px, Lucide = 1.5px stroke outline). No single authoritative source.

### 7.2 Recommended Standard

- **React components** (all `.tsx` files): Lucide React only. Tree-shakeable, consistent 1.5px stroke, TypeScript typed.
- **Legacy HTML pages** (`.html`, server-rendered PHP/JS without React): MDI only (already CDN-loaded).
- **No mixing** on the same page. If migrating a page from HTML to React, replace all MDI class references with Lucide imports.

```tsx
// CORRECT — React component
import { Plus, Pencil, Trash2, ChevronRight } from 'lucide-react'

// WRONG in React — use Lucide instead
<i className="mdi mdi-plus" />
```

### 7.3 Size Rules

| Context | Size | Color rule |
|---|---|---|
| Sidebar nav icon | `20px` (w-5 h-5) | Inherit — `--theme-sidebar-text` when inactive, `--theme-group-active-color` when active |
| Button icon | `16px` (w-4 h-4) | Inherit from button text color |
| Badge icon | `12px` (w-3 h-3) | Inherit from badge text color |
| KPI card icon | `24px` (w-6 h-6) | Semantic color (`--success`, `--warning`, etc.) |
| Table action icon | `14–16px` | Match button color variant |
| Modal close (X) | `20px` | `--text-muted` default, `--text-primary` on hover |

Icon strokeWidth default for Lucide: `1.5` (do not override unless intentional)

---

## 8. Migration Checklist

### 8.1 CRITICAL — Fix First (P0 — blocks visual consistency)

- [ ] **P0-A: Fix `tailwind.config.ts` primary color**
  - File: `claude/pos-system/apps/web/tailwind.config.ts`
  - Current: `primary: { 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8' }`
  - Fix to: `primary: { 500: '#4CAF50', 600: '#3A8F00', 700: '#2d7000' }`
  - Impact: All `bg-primary-*`, `text-primary-*`, `border-primary-*` Tailwind classes will render green instead of blue

- [ ] **P0-B: Fix input focus ring color in globals.css**
  - File: `claude/pos-system/apps/web/src/app/globals.css`
  - Current `.glass-input:focus`: `border-color: rgba(96,165,250,0.5)` + `box-shadow: 0 0 0 3px rgba(96,165,250,0.12)` (blue)
  - Fix to: `border-color: rgba(74,222,128,0.5)` + `box-shadow: 0 0 0 3px rgba(74,222,128,0.12)` (green)

- [ ] **P0-C: Dashboard page — enforce dark-glass theme**
  - Root element of dashboard page (`/dashboard`) must have `data-theme="dark-glass"` (or no attribute)
  - Remove any `data-theme="maxglass-light"` on dashboard layout/page component
  - Dashboard with `maxglass-light` breaks coin background visibility — this is the visual regression noted in screenshots

- [ ] **P0-D: Fix table `th` text color**
  - File: `claude/pos-system/apps/web/src/app/globals.css`
  - Current `.glass-table th`: `color: var(--text-muted)` = `rgba(255,255,255,0.52)` (gray)
  - Fix to: `color: var(--theme-table-header-text)` = `#FFC107` (gold)
  - `--theme-table-header-text` is already defined as `#FFC107` but `.glass-table th` doesn't reference it

### 8.2 HIGH — Sprint 4

- [ ] **P1-A: Load `Be Vietnam Pro` font from Google Fonts**
  - File: `claude/pos-system/apps/web/src/app/layout.tsx`
  - Add `<link rel="preconnect" href="https://fonts.googleapis.com" />` and font link in `<head>`
  - Update `globals.css` body `font-family` to `'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, sans-serif`

- [ ] **P1-B: Define `--sidebar-width` CSS variable**
  - File: `globals.css` `:root` block
  - Add: `--sidebar-width: 240px;` and `--sidebar-width-collapsed: 64px;`
  - Update sidebar component width + main content `margin-left` to use these vars

- [ ] **P1-C: Standardize modal overlays**
  - Audit all modal components for hardcoded `rgba(0,0,0,*)` or `rgba(43,27,*)` overlay values
  - Replace all with `var(--theme-modal-overlay)` = `rgba(43,27,16,0.4)`
  - Ensures theme switch (if implemented) changes modal overlays automatically

- [ ] **P1-D: Standardize icon library per component type**
  - All `.tsx` React components: replace `mdi mdi-*` class icons with Lucide React imports
  - Audit files using both libraries simultaneously — eliminate MDI from React pages

### 8.3 MEDIUM — Sprint 5+

- [ ] **P2-A: Glass card hover lift animation**
  - Add to `.glass-card` in globals.css:
    ```css
    .glass-card { transition: transform 0.2s, box-shadow 0.2s; }
    .glass-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-hover); }
    ```
  - `.kpi-card` already has this — replicate pattern to all `.glass-card` instances

- [ ] **P2-B: RBAC role badge color-coding**
  - Implement 5-color role badge system per section 2.6 (PROPOSED)
  - Add badge variants for ADMIN/BRANCH_ADMIN/TEACHER/CONSULTANT/STUDENT
  - Add scope badge variants for ALL/OWN/CLASS/SELF

- [ ] **P2-C: Scrollbar style consistency**
  - Current scrollbar styles in globals.css only cover webkit — add Firefox `scrollbar-width: thin` + `scrollbar-color`
  - Ensure consistent 6px scrollbar with `rgba(255,255,255,0.15)` thumb across all pages

- [ ] **P2-D: POS price color standardization**
  - POS product grid prices render in amber/gold (from screenshots) — define explicit class `.price-tag` with `color: var(--brand-gold-light)` = `#FFC107`
  - Payment total (Thanh toán modal) — class `.payment-total` with same gold color

---

> Source files referenced:
> - `claude/pos-system/apps/web/src/app/globals.css` (authoritative CSS)
> - `orchestrator-ceo/wiki/DESIGN-TOKENS-PROPOSAL.md` (proposed additions)
> - Screenshots: login, CSDL, nhân viên table, dashboard, thanh toán modal, TMĐT, workflow, POS grid
