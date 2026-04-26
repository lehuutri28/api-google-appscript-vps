# SPEC — POS Glassmorphism Light Mode
Date: 2026-04-22
ID: C9-POS-GLASSMORPHISM-LIGHT-001
Owner: C9 UX
Status: PENDING LETRI APPROVAL — chọn A / B / C

---

## Section 1: AUDIT-PRE-CODE

Files đã đọc (dark mode reference):
- `apps/web/src/app/pos/page.tsx`
- `apps/web/src/app/pos/drinks/page.tsx`
- `apps/web/src/app/pos/materials/page.tsx`

Dark mode tokens đã map (xem Section 2)

Rule confirmed: KHÔNG đụng `apps/web` trong phase preview. 3 file HTML mock tạo tại:
- `orchestrator-ceo/ceos/c9-ux/previews/pos-glass-A.html`
- `orchestrator-ceo/ceos/c9-ux/previews/pos-glass-B.html`
- `orchestrator-ceo/ceos/c9-ux/previews/pos-glass-C.html`

---

## Section 2: Dark Mode Tokens Hiện Tại (KHÔNG thay đổi)

| Token | Giá trị | Dùng ở đâu |
|-------|---------|-----------|
| Body bg | `rgba(8,8,16,0.95)` | Toàn trang |
| Product card bg | `rgba(255,255,255,0.06)` | Card sản phẩm |
| Cart panel bg | `rgba(255,255,255,0.04)` | Panel phải |
| Header bg | `rgba(8,8,18,0.88)` | Header sticky |
| Glass blur | `backdrop-filter: blur(8-24px)` | Card, modal |
| Glass border | `1px solid rgba(255,255,255,0.1)` | Tất cả card |
| Text chính | `rgba(255,255,255,0.90-0.92)` | Label, tên SP |
| Text phụ | `rgba(255,255,255,0.55)` | Mô tả, label nhỏ |
| Text muted | `rgba(255,255,255,0.40)` | Placeholder |
| Price / accent | `rgba(251,191,36,0.95)` | Giá tiền |
| Action blue | `rgba(96,165,250,0.90)` | Button action |
| Tab active | `rgba(96,165,250,0.15)` | Category selected |
| Inset highlight | `inset 0 1px 0 rgba(255,255,255,0.05)` | Card shadow |

---

## Section 3: Light Mode Design Decisions

**WHY**: Letri yêu cầu thêm light mode cho POS, dark mode giữ nguyên (không đụng).

**HOW**: Thêm class scope `.pos-light` hoặc attribute `[data-pos-theme="light"]` bọc ngoài page wrapper. Tất cả CSS light mode nằm trong scope đó — không ảnh hưởng dark mode hiện tại.

**Glassmorphism approach**: Light mode dùng background gradient pastel thay vì dark solid. Cards từ `rgba(255,255,255,0.06)` lên `rgba(255,255,255,0.50-0.65)` với blur cao hơn để glass effect visible trên background sáng.

**Text flip**: Dark mode dùng white text — light mode flip sang dark text (`#1a1a2a`, `#374937`, v.v.) để contrast đạt WCAG AA.

**Scope isolation**:
```css
/* ĐÚNG — chỉ ảnh hưởng khi có class .pos-light */
.pos-light .product-card { background: rgba(255,255,255,0.55); }

/* SAI — sẽ ảnh hưởng dark mode */
.product-card { background: rgba(255,255,255,0.55); }
```

---

## Section 4: So Sánh 3 Palette

| Palette | Background | Accent chính | Accent phụ | Glass opacity | Checkout btn | Phù hợp |
|---------|-----------|-------------|-----------|--------------|-------------|---------|
| A — Mint/Gold | `#a8edca` → `#fff8e1` | `#2e7d32` (xanh lá) | `#f9a825` (vàng đồng) | 0.55 | Vàng + dark text | Tự nhiên, F&B thân thiện |
| B — Lavender/Rose | `#e8d5f5` → `#fff0fb` | `#6a1b9a` (tím) | `#c2185b` (hồng) | 0.60 | Hồng đỏ + white text | Sang trọng, premium |
| C — Sky/Coral | `#bbdefb` → `#fbe9e7` | `#1565c0` (navy) | `#e64a19` (coral) | 0.50 | Cam coral + white text | Tươi sáng, năng động |

**Gợi ý**: Palette A phù hợp F&B nhất (màu tự nhiên, vàng gợi đồ uống). Palette C tươi và dễ đọc nhất.

---

## Section 5: CSS Tokens Template (palette được chọn điền vào)

```css
/* Scope: .pos-light hoặc [data-pos-theme="light"] */
[data-pos-theme="light"] {
  /* === BACKGROUND === */
  --pos-bg: [gradient của palette chọn];

  /* === GLASS CARD === */
  --pos-glass-bg: rgba(255,255,255,[0.50-0.65]);
  --pos-glass-border: rgba(255,255,255,[0.65-0.75]);
  --pos-glass-blur: blur([16-20]px) saturate([180-200]%);
  --pos-card-shadow:
    0 4px 24px rgba(0,0,0,0.06),
    inset 0 1px 0 rgba(255,255,255,0.85);

  /* === TEXT (dark text on light bg) === */
  --pos-text-main: [dark color #1a...];
  --pos-text-sub: [medium dark];
  --pos-text-muted: [muted];

  /* === ACCENT === */
  --pos-accent-primary: [hex];
  --pos-accent-secondary: [hex];
  --pos-price-color: [hex];

  /* === COMPONENTS === */
  --pos-tab-active: linear-gradient(135deg, [color1], [color2]);
  --pos-btn-add: linear-gradient(135deg, [color1], [color2]);
  --pos-btn-checkout: linear-gradient(135deg, [color1], [color2]);
  --pos-icon-bg: rgba([r],[g],[b],0.10);
  --pos-icon-border: rgba([r],[g],[b],0.20);
  --pos-heading-gradient: linear-gradient(135deg, [dark], [accent]);
}
```

---

## Section 6: Component Mapping

| Component | Dark Mode | Light Mode (thay đổi) |
|-----------|----------|----------------------|
| Product card | `rgba(255,255,255,0.06)` | `rgba(255,255,255,0.55)` + `blur(16px)` |
| Cart panel | `rgba(255,255,255,0.04)` | `rgba(255,255,255,0.60)` + `blur(18px)` |
| Header | `rgba(8,8,18,0.88)` | `rgba(255,255,255,0.70)` + `blur(20px)` |
| Category tab default | `rgba(255,255,255,0.06)` | `rgba(255,255,255,0.45)` |
| Category tab active | `rgba(96,165,250,0.15)` | Gradient fill (palette) |
| Search bar | `rgba(255,255,255,0.06)` | `rgba(255,255,255,0.55)` |
| Glass border | `rgba(255,255,255,0.10)` | `rgba(255,255,255,0.65-0.75)` |
| Body text chính | `rgba(255,255,255,0.92)` | `#1a1a2a` (dark) |
| Text phụ | `rgba(255,255,255,0.55)` | `#374937` hoặc palette tương ứng |
| Text muted | `rgba(255,255,255,0.40)` | `#6b7c6b` hoặc palette tương ứng |
| Price text | `rgba(251,191,36,0.95)` | `--pos-price-color` (per palette) |
| CTA / Add button | Green glass | Gradient fill (per palette) |
| Checkout button | Green gradient | Accent-secondary gradient |
| Mobile bottom bar | Dark glass | `rgba(255,255,255,0.80)` + blur |

---

## Section 7: Implementation Notes cho C1

**Toggle light/dark** (JavaScript):
```javascript
// Set light mode
document.querySelector('.pos-wrapper').dataset.posTheme = 'light';

// Set dark mode (default)
document.querySelector('.pos-wrapper').dataset.posTheme = 'dark';

// Toggle
const wrapper = document.querySelector('.pos-wrapper');
const current = wrapper.dataset.posTheme;
wrapper.dataset.posTheme = current === 'light' ? 'dark' : 'light';
```

**CSS structure** — thêm vào file CSS riêng `pos-light-theme.css`, import sau `pos-dark.css`:
```css
/* pos-light-theme.css */
[data-pos-theme="light"] {
  /* --- token overrides --- */
}
[data-pos-theme="light"] .product-card { /* ... */ }
[data-pos-theme="light"] .cart-panel  { /* ... */ }
/* v.v. */
```

**QUAN TRỌNG**: KHÔNG dùng Tailwind `dark:` class (sẽ conflict với dark mode hệ thống). KHÔNG override `:root` — chỉ scope dưới `[data-pos-theme="light"]`.

**Verify dark mode còn sống**: Sau khi add light theme CSS, test bằng cách load page với `data-pos-theme="dark"` (default) — phải render y chang trước khi có thay đổi.

**Background attachment**: Trên mobile `background-attachment: fixed` có thể không support — dùng fallback:
```css
[data-pos-theme="light"] body {
  background: var(--pos-bg);
  background-attachment: fixed;
}
@media (max-width: 768px) {
  [data-pos-theme="light"] body {
    background-attachment: scroll; /* iOS fix */
  }
}
```

---

## Section 8: Acceptance Criteria (Phase Preview)

1. Mở file `pos-glass-A.html`, `pos-glass-B.html`, `pos-glass-C.html` trong browser → render đúng, không lỗi console, không broken layout.
2. 3 palette có visual khác biệt rõ ràng: màu background khác nhau, accent button khác nhau, checkout button màu khác nhau.
3. Glassmorphism effect visible: glass card trông nổi trên background gradient (blur + transparency rõ khi kéo cửa sổ).
4. Responsive: resize về 375px → product grid 2 cột, cart panel ẩn, mobile bottom bar hiện.
5. Text readable: dark text trên light glass, contrast đủ để đọc tên sản phẩm và giá tiền (không nhòe, không bị merge màu).

---

## Section 9: Next Steps

```
Letri mở 3 file HTML → xem → gõ A / B / C vào chat
    ↓
Opus nhận quyết định → forward C1 implement
    ↓
C1 tạo [data-pos-theme="light"] CSS scope trong apps/web
C1 thêm toggle button vào POS header
C1 lưu preference vào localStorage
    ↓
C8 QA: verify dark mode KHÔNG bị ảnh hưởng
C8 QA: test 5 acceptance criteria ở Section 8
C8 QA: test mobile 375px + iPad 768px
    ↓
C9 final visual verify → report Letri
```

**Estimated effort C1**: ~3-4 giờ (CSS scope + toggle UI + localStorage)
**Risk**: Backdrop-filter không support IE/Firefox cũ — cần fallback `background: rgba(255,255,255,0.85)` khi không có backdrop-filter.
