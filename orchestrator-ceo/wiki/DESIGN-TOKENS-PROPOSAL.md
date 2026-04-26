# DESIGN TOKENS PROPOSAL — ERP Passion Link (Glass Morphism)

> Proposed tokens để các CEO C1-C7 dùng khi code UI. C9 tổng hợp từ 5 hình mẫu Letri + base design system LMS + ERP extensions.
> Trạng thái: **CHỜ LETRI DUYỆT**. Sau khi duyệt → CEO code theo.
> **2026-04-21** — C9 UX AUDITOR

---

## 1. Color Tokens

### 1.1 Brand Primary (Accent — CTA button, active state)

| Token | Proposed | Current (audit) | Ghi chú |
|---|---|---|---|
| `--color-primary` | `#4CAF50` (xanh lá) | `#3B82F6` (blue) | Theo hình mẫu: nút "+ THÊM" + chip active dùng green, KHÔNG blue |
| `--color-primary-light` | `#6FCF74` | — | hover state |
| `--color-primary-dark` | `#3A8F00` | — | pressed state |

### 1.2 Heading Gold (Page title + labels)

| Token | Proposed | Ghi chú |
|---|---|---|
| `--color-accent-gold` | `#FFC107` | Page title, table header label |
| `--color-accent-gold-deep` | `#D4A373` | sub-label, permission chip text, sidebar hover |

### 1.3 Semantic (glass rgba)

| Token | rgba | Dùng cho |
|---|---|---|
| `--color-success` | `rgba(74,222,128,0.9)` | Badge "Hoạt động", trend up, icon tint green |
| `--color-danger` | `rgba(248,113,113,0.9)` | ADMIN badge, delete button, trash icon, trend down |
| `--color-warning` | `rgba(251,191,36,0.9)` | Alert chờ xử lý, warning badge |
| `--color-info` | `rgba(96,165,250,0.9)` | Badge info, BRANCH_ADMIN (CONSULTANT), icon tint blue |
| `--color-purple` | `rgba(167,139,250,0.9)` | KPI card purple (Tổng Bài Tập), icon tint purple |

### 1.4 SystemRole Badges (RBAC table)

| Role | Color | rgba | Ghi chú |
|---|---|---|---|
| ADMIN | Red | `rgba(248,113,113,0.9)` | 🔴 Sếp Tổng |
| BRANCH_ADMIN | Orange | `rgba(255,152,67,0.9)` | 🏢 Sếp Chi Nhánh, TP ĐT, KTV, NV HC |
| TEACHER | Green | `rgba(74,222,128,0.9)` | 🎓 Giáo Viên |
| CONSULTANT | Blue | `rgba(96,165,250,0.9)` | 💼 Tư Vấn Viên |
| STUDENT | White muted | `rgba(255,255,255,0.6)` | 👤 Học Viên |

### 1.5 Scope Badges

| Scope | Color | Icon | Ghi chú |
|---|---|---|---|
| ALL | Cyan | `rgba(56,200,220,0.9)` | 🌐 Toàn hệ thống |
| OWN | Orange | `rgba(255,152,67,0.9)` | 🏢 Chi nhánh |
| CLASS | Green | `rgba(74,222,128,0.9)` | 🎓 Lớp học |
| SELF | Gray | `rgba(160,160,170,0.9)` | 👤 Bản thân |

### 1.6 Text on Glass

| Token | rgba | Dùng cho |
|---|---|---|
| `--text-primary` | `rgba(255,255,255,0.92)` | Body, value, main content |
| `--text-secondary` | `rgba(255,255,255,0.70)` | Sub-text, secondary label |
| `--text-muted` | `rgba(255,255,255,0.52)` | Null "--", placeholder, muted label |

---

## 2. Typography Tokens

| Token | Size | Weight | Line height | Dùng cho |
|---|---|---|---|---|
| `--font-body` | 12px | 400 | 1.5 | Body text, table td/th, form input |
| `--font-small` | 10px | 400 | 1.4 | Subtitle, badge, legend, helper text |
| `--font-h1` | 20px | 700 | 1.2 | Page title (⭕ Quản Lý Khoá Học) |
| `--font-h2` | 17px | 600 | 1.2 | Section title, page subtitle |
| `--font-h3` | 14px | 600 | 1.2 | Card header, modal title |
| `--font-h4` | 13px | 600 | 1.2 | Sub-section, group title |
| `--font-label` | 10px | 600 | 1 | Form label (uppercase + tracking 0.5px) |
| `--font-stat-number` | 24-30px | 700 | 1.1 | KPI card number |
| `--font-code` | 10px | 600 | 1 | Badge code CV001/Q001/ND027 (monospace) |

**Font family**:
- `--font-family-body`: `'Be Vietnam Pro', sans-serif`
- `--font-family-heading`: `'Lexend', sans-serif`
- `--font-family-mono`: `'Courier New', monospace`

**Letter spacing**:
- `--letter-spacing-label`: `0.5px` (form label, table header)
- `--letter-spacing-badge`: `0.3px` (badge code chip)
- `--letter-spacing-section-divider`: `1.5px` (sidebar group divider)

---

## 3. Spacing Tokens (4px grid)

| Token | Value | Dùng cho |
|---|---|---|
| `--space-1` | 4px | Gap icon-text, tight spacing |
| `--space-2` | 8px | Button padding nhỏ, chip padding |
| `--space-3` | 12px | Card padding mobile, form field gap |
| `--space-4` | 16px | Card padding desktop, form field gap, padding standard |
| `--space-6` | 24px | Modal/page padding, section gap |
| `--space-8` | 32px | Page body padding desktop, large section gap |
| `--space-12` | 48px | Section separator, large vertical gap |
| `--space-16` | 64px | Page hero, full-screen padding |

---

## 4. Border Radius

| Token | Value | Dùng cho |
|---|---|---|
| `--radius-sm` | 4px | Calendar cell, small chip, checkbox |
| `--radius-md` | 8px | Input, button icon (32x32), badge code |
| `--radius-lg` | 12px | Card, toolbar, icon tinted circle |
| `--radius-xl` | 16px | Modal, stat card, large card |
| `--radius-pill` | 20px | Filter chip, status pill, overflow "+N" chip |
| `--radius-full` | 50% | Avatar, icon circle |

---

## 5. Shadow

| Token | Value | Dùng cho |
|---|---|---|
| `--shadow-soft` | `0 8px 32px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.18)` | Card, glass surface |
| `--shadow-modal` | `0 20px 60px rgba(0,0,0,0.45)` | Modal, full-screen overlay |
| `--shadow-hover` | `0 20px 60px rgba(0,0,0,0.20)` | Card hover lift, table row hover |
| `--shadow-focus` | `0 0 0 3px rgba(76,175,80,0.18)` | Input focus ring (green tint) |
| `--shadow-table-row-hover` | `inset 0 -2px 0 rgba(212,163,115,0.35)` | Table row hover underline gold |

---

## 6. Glass Effect

| Token | Value | Dùng cho |
|---|---|---|
| `--glass-bg` | `rgba(255,255,255,0.08-0.10)` | Main glass surface (card, container) |
| `--glass-effect` | `blur(28px) saturate(180%) brightness(1.08)` | Backdrop filter standard |
| `--glass-border` | `1px solid rgba(255,255,255,0.22)` | Card border, glass edge |
| `--glass-sidebar` | `rgba(10,18,10,0.72)` + blur(32px) | Sidebar dark green tint + backdrop |
| `--glass-header` | `rgba(8,8,20,0.55)` + blur(28px) | Page header glass (optional) |

**Glass Opacity Layers** (từ BASELINE-SPEC):

| Layer | bg | blur | Dùng cho |
|---|---|---|---|
| L0 (Body overlay) | `rgba(0,0,0,0.22)` | — | Dark mask trên coin background |
| L4 (Card) | `rgba(255,255,255,0.08)` | 16px | Product card, glass container |
| L5 (Card hover) | `rgba(255,255,255,0.10)` | — | Card hover state |
| L8 (Table header) | `rgba(255,255,255,0.04)` | — | Table th background |
| L10 (Badge bg) | `rgba(color,0.15-0.20)` | — | Badge background tint |
| L11 (Button outline) | `rgba(255,255,255,0.05)` | — | Button outline bg |
| L12 (Button hover) | `rgba(255,255,255,0.10)` | — | Button hover state |

---

## 7. Responsive Breakpoint

| Token | Breakpoint | Viewport range | Dùng cho |
|---|---|---|---|
| `--bp-small-mobile` | `max-width: 480px` | iPhone SE (375), iPhone 12 mini | Compact mobile layout |
| `--bp-mobile` | `max-width: 768px` | iPhone Pro (390-430), small tablet | Mobile layout |
| `--bp-tablet` | `max-width: 1024px` | iPad portrait/landscape | Tablet layout |
| `--bp-desktop` | `min-width: 1025px` | Desktop monitor | Desktop layout |

**Grid responsive**:
- Mobile 375px: 2 cột (min-width: 155px flex:1)
- Tablet 768px: 3 cột
- Desktop 1024px+: 4-7 cột (auto-fit minmax(220px, 1fr))

---

## 8. Component Tokens

### 8.1 Button

| Variant | Background | Border | Text | Hover |
|---|---|---|---|---|
| Primary (green) | `#4CAF50` | — | white | `#3A8F00` |
| Outline (white) | transparent | `rgba(255,255,255,0.22)` | `rgba(255,255,255,0.92)` | `rgba(255,255,255,0.15)` |
| Danger (red) | `rgba(248,113,113,0.9)` | — | white | `rgba(220,50,50,0.9)` |
| Icon small (32x32) | `rgba(255,255,255,0.05)` | `rgba(255,255,255,0.12)` | `rgba(255,255,255,0.70)` | `rgba(255,255,255,0.10)` |

### 8.2 Badge / Chip

| Type | Background | Text | Font size | Padding |
|---|---|---|---|---|
| Code (CV001, Q001) | `rgba(255,255,255,0.06)` | `#FFC107` | 10px mono | 3px 8px |
| Permission (+11 overflow) | `rgba(212,163,115,0.18)` | `#D4A373` | 9px | 2px 6px |
| Status (Hoạt động) | `rgba(74,222,128,0.18)` | `rgba(74,222,128,0.9)` | 10px | 4px 10px |
| System role (ADMIN) | `rgba(248,113,113,0.18)` | `rgba(248,113,113,0.9)` | 10px | 4px 10px |

### 8.3 Input / Form

| State | Background | Border | Text | Focus ring |
|---|---|---|---|---|
| Default | `rgba(255,255,255,0.06)` | `rgba(255,255,255,0.12)` | `rgba(255,255,255,0.92)` | — |
| Hover | `rgba(255,255,255,0.08)` | `rgba(255,255,255,0.18)` | — | — |
| Focus | `rgba(255,255,255,0.10)` | `rgba(96,165,250,0.5)` | — | `rgba(96,165,250,0.15)` 3px |
| Disabled | `rgba(255,255,255,0.04)` | `rgba(255,255,255,0.08)` | `rgba(255,255,255,0.52)` | — |

### 8.4 Table

| Element | Background | Border | Text color | Font size |
|---|---|---|---|---|
| Header (th) | `rgba(255,255,255,0.04)` | `rgba(255,255,255,0.08)` | `rgba(255,255,255,0.52)` | 10px uppercase |
| Row (td) | — | `rgba(255,255,255,0.04)` | `rgba(255,255,255,0.70)` | 12px |
| Row hover | `rgba(212,163,115,0.08)` | — | — | — |

---

## 9. Current vs Proposed Diff (từ AUDIT-REPORT.md)

| Thuộc tính | Current (production) | Proposed | Ảnh hưởng | Audit note |
|---|---|---|---|---|
| Primary color | `#3B82F6` (blue) | `#4CAF50` (green) | Mọi CTA button + chip active + icon tint cần đổi | BUG #8, #9 trong audit |
| Stat card bg | Gần đen opaque | `rgba(255,255,255,0.08)` + blur 28px | Mất vibe glass → cần apply | BUG #3, #4 |
| Font-family | (chưa xác định chính xác) | `Be Vietnam Pro` + `Lexend` | Import Google Fonts | Confirm từ DevTools |
| Page title color | (muted white) | `#FFC107` gold | Đổi h1 color, thêm heading gold | BUG #6 (missing) |
| Button "+ THÊM" | (missing) | Green outline `#4CAF50` | Thêm ở header mọi trang | BUG #7 |
| Sidebar AppShell | (missing on /pos/materials) | Present 256px desktop / 64px tablet / hamburger mobile | Restore full layout | BUG #2 |
| SystemRole badge | (không color-coded) | 5 màu theo role (red/orange/green/blue/white) | Map từ role → color | Dùng section 1.4 |
| Scope badge | (không có) | 4 icon + màu (cyan/orange/green/gray) | Thêm vào RBAC display | Dùng section 1.5 |
| Dark overlay (coin bg) | Quá đậm (~0.6) | `rgba(0,0,0,0.22)` | Giảm opacity → coin bg xuyên qua | BUG #4 |

---

## 10. Migration Checklist

### Phase 1: Token Definition (C1 CSS/UI infra)
- [ ] Create `apps/web/src/styles/design-tokens.css` với CSS variables từ sections 1-8
- [ ] Create `tailwind.config.js` extend với theme object (colors, spacing, borderRadius, etc.)
- [ ] Test var resolution: `var(--color-primary)` trả về `#4CAF50`

### Phase 2: Component Updates (C1-C7 by route owner)
- [ ] Replace hardcoded colors → token reference (e.g., `bg-white` → `bg-glass-primary`)
- [ ] Replace font sizes → token reference (e.g., `text-sm` → `text-body`)
- [ ] C1 POS: Fix bugs #3,#4,#5,#6,#7,#8,#9 từ audit report
- [ ] C1 Dashboard: Fix bug #1 (404 route recovery)
- [ ] UI-1 AppShell: Fix bug #2 (sidebar layout)

### Phase 3: Verification (C9 audit)
- [ ] Re-audit /pos/materials TẤT CẢ 5 viewport
- [ ] Re-audit /admin/dashboard TẤT CẢ 5 viewport
- [ ] Re-audit /admin/users + /admin/positions (hình mẫu 3-4)
- [ ] Verify glass effect blur, color accuracy, responsive layout
- [ ] Verify RBAC badge color-coded match section 1.4

### Phase 4: Deployment
- [ ] Commit file này (DESIGN-TOKENS-PROPOSAL.md) → reviewed status
- [ ] Merge CSS vars + tailwind config (C1)
- [ ] Deploy to staging → C9 smoke test
- [ ] Deploy to production → C9 final audit

---

## 11. Brand Voice

**Primary (Green `#4CAF50`)**
- Positive, action-oriented (CTA, success state, active navigation)
- Icon tint: achievements, progress, active elements
- Usage: button primary, chip active, badge success, icon tint green

**Heading Gold (`#FFC107`)**
- Authoritative, premium, informational
- High contrast on glass background
- Usage: page title (h1), table header, section divider label, stat number

**Semantic colors**
- Success (green): positive feedback, active status
- Danger (red): delete, critical alert, admin role
- Warning (yellow): pending action, caution badge
- Info (blue): informational badge, consultant role, helper icon
- Purple: accent for KPI cards, secondary stats

**Sidebar dark green (`rgba(10,18,10,0.72)`)**
- Dark variant of primary color
- Visual weight to navigation
- Separate nav space from content

---

## 12. Next Steps

1. **Letri review & duyệt**: Comment/update sections, confirm tone, approve tokens
2. **Commit proposal**: Mark as `APPROVED — 2026-04-21`
3. **C1 infra (CSS/Tailwind)**: Create token definition files
4. **C1-C7 migration**: Apply tokens component-by-component per bug fix
5. **C9 re-audit**: Screenshot all pages, verify brand consistency
6. **Deploy → Production**: After C9 smoke test passing

---

## 13. References

- **Base design system**: `wiki/UI-BASE-DESIGN-SYSTEM.md` (sections 22-24 palette, opacity, font size)
- **ERP extensions**: `wiki/ERP-UI-DESIGN-EXTENSIONS.md` (8 patterns: modal gradient, badge code, permission overflow, etc.)
- **Mobile rules**: `wiki/UI-MOBILE-RULES.md` (breakpoints, responsive patterns, table→card)
- **Baseline spec**: `/tmp/c9-ux/mobile-regression-20260421/BASELINE-SPEC.md` (5 hình mẫu Letri)
- **Audit report**: `/tmp/c9-ux/mobile-regression-20260421/AUDIT-REPORT.md` (17 bugs, diff current vs proposed)
- **Invariant rules**: `ceos/CONTEXT-PACK-INVARIANT-RULES.md` (RBAC, routing, z-index)

---

> **Created**: 2026-04-21 — C9 UX AUDITOR (worker C9-060)
> 
> **Status**: ⏳ CHỜ LETRI DUYỆT
> 
> Sau khi Letri approve → ghi vào markdown header "✅ APPROVED — 2026-04-21" → CEO code theo tokens này.
