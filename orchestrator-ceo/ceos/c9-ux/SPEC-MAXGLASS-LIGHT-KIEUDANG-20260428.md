# SPEC — Sửa giao diện MẶT TRĂNG (`maxglass-light`) trắng xoá → STYLE KieuDang.html

**Ngày**: 2026-04-28
**Owner**: C9 UX → dispatch worker UI
**Trigger**: Letri 28/4 attach `KieuDang.html` — yêu cầu áp style này thay cho nền trắng xoá hiện tại
**Priority**: P0 (Letri tăng tốc)

---

## Source of truth

File mẫu CHUẨN: `/Users/letri/Projects/erp-project/claude/project-google-apps-script-lms/lms-english-rebuid-ahy/KieuDang.html` (3295 dòng)

> **Quote từ KieuDang**:
> "WECHA CRYSTAL GLASS STYLE (Hoàn thiện) — RULE: CHỈ THAY ĐỔI MÀU SẮC & HIỆU ỨNG TRONG SUỐT"

## Quy ước Letri (BẮT BUỘC)

- "Mặt trăng" = `[data-theme="maxglass-light"]` (theo cách Letri gọi 28/4 — hiện đang trắng xoá → CẦN FIX)
- "Mặt trời" = `[data-theme="dark-glass"]` (đẹp rồi → KHÔNG ĐỘNG)
- Spec 24/4 (`WECHA-CRYSTAL-GLASS-DARK-THEME-REFERENCE.md`) = đã dùng cho dark mode

## Token chuyển từ KieuDang.html → maxglass-light

### Background (key)
```css
[data-theme="maxglass-light"] {
  /* Nền chính = ảnh phache + radial gradient */
  --theme-body-bg-image: url('https://phache.com.vn/upload/gallery/file-2026-04-01t153432-171.jpg');
  
  /* Tone chuyển: nâu nhẹ + xanh moss + nền kem cuối */
  --theme-body-bg-radial:
    radial-gradient(circle at 20% 30%, rgba(139,94,60,0.15), transparent 40%),
    radial-gradient(circle at 80% 70%, rgba(58,143,0,0.15), transparent 40%);
  --theme-body-base: #f2ede4;  /* kem nền cuối */
  
  /* Overlay đen NHẸ để chữ đọc được trên ảnh */
  --theme-body-overlay: rgba(0,0,0,0.22);
  
  /* Glass cards */
  --theme-glass-bg: rgba(255,255,255,0.10);
  --theme-glass-border: rgba(255,255,255,0.22);
  --theme-glass-effect: blur(28px) saturate(180%) brightness(1.08);
  
  /* Sidebar tone nâu nhẹ */
  --theme-sidebar-bg: rgba(139,94,60,0.15);
  
  /* Card */
  --theme-card-bg: rgba(255,255,255,0.10);
  
  /* Text — opacity-based để xuyên kính */
  --theme-text-primary: rgba(255,255,255,0.92);
  --theme-text-secondary: rgba(255,255,255,0.70);
  --theme-text-muted: rgba(255,255,255,0.52);
}

[data-theme="maxglass-light"] body {
  background: 
    var(--theme-body-bg-radial),
    var(--theme-body-bg-image) center/cover no-repeat fixed;
}

[data-theme="maxglass-light"] body::before {
  content: '';
  position: fixed;
  inset: 0;
  background: var(--theme-body-overlay);
  z-index: 0;
  pointer-events: none;
}
```

### Glass card pattern (KieuDang line 314-322)
```css
[data-theme="maxglass-light"] .glass-card,
[data-theme="maxglass-light"] .card,
[data-theme="maxglass-light"] .stat-card {
  background: rgba(255,255,255,0.10) !important;
  backdrop-filter: var(--theme-glass-effect);
  -webkit-backdrop-filter: var(--theme-glass-effect);
  border: 1px solid var(--theme-glass-border);
  border-radius: 12px;
}
```

### Sidebar (KieuDang line 323-326)
```css
[data-theme="maxglass-light"] .sidebar,
[data-theme="maxglass-light"] aside {
  background: rgba(10,18,10,0.28) !important;
  backdrop-filter: blur(24px) saturate(160%);
}
```

### Override hardcode color (KieuDang line 124-160)
```css
[data-theme="maxglass-light"] [style*="color:#6b7280"],
[data-theme="maxglass-light"] [style*="color: #6b7280"] {
  color: rgba(255,255,255,0.55) !important;
}
[data-theme="maxglass-light"] [style*="color:#9ca3af"] { color: rgba(255,255,255,0.45) !important; }
[data-theme="maxglass-light"] [style*="color:#000"]    { color: rgba(255,255,255,0.88) !important; }
[data-theme="maxglass-light"] [style*="color:black"]   { color: rgba(255,255,255,0.88) !important; }
/* … (xem KieuDang line 124-160 để chép tiếp) */
```

## Scope SỬA

- File DUY NHẤT: `apps/web/src/app/globals.css`
- Block DUY NHẤT: `[data-theme="maxglass-light"] { ... }` + selectors `[data-theme="maxglass-light"] <selector>`
- TUYỆT ĐỐI KHÔNG động:
  - `:root` block
  - `[data-theme="dark-glass"]` block (mặt trời — đẹp rồi)
  - Components `.tsx` (không sửa JSX)
  - File `tokens-v3-tea-garden.css`

## Acceptance test

1. Toggle theme:
   - Click ☀️ → đang `dark-glass` → KHÔNG đổi vs git HEAD
   - Click 🌙 → đang `maxglass-light` → có ảnh nền phache + glass card trong suốt + chữ trắng đọc được + sidebar nâu nhẹ
2. Build PASS: `cd apps/web && pnpm build`
3. Diff check:
   - `[data-theme="dark-glass"]` block vs git HEAD = EMPTY
   - `:root` block vs git HEAD = EMPTY
   - `[data-theme="maxglass-light"]` block vs git HEAD = CÓ THAY ĐỔI lớn
4. Pages mẫu test trên localhost:
   - `/` Tổng quan
   - `/admin/databases`
   - `/pos`
   - `/admin/products`

## Lưu ý quan trọng

- KieuDang.html dùng nền KEM `#f2ede4` (light) NHƯNG có ảnh phache + overlay đen 0.22 → kết quả nhìn TỐI VỪA, đẹp như "kính trong suốt"
- Đây không phải "light mode trắng" — là **Crystal Glass biến thể**
- Letri 28/4 nhắc trong message khác: spec 24/4 nói "light giữ nguyên" NHƯNG cập nhật mới = light áp KieuDang style để hết trắng xoá

## Reference

- File mẫu: `/Users/letri/Projects/erp-project/claude/project-google-apps-script-lms/lms-english-rebuid-ahy/KieuDang.html`
- Spec 24/4 dark: `orchestrator-ceo/ceos/c9-ux/references/WECHA-CRYSTAL-GLASS-DARK-THEME-REFERENCE.md`
- BRIEF rollout cũ: `orchestrator-ceo/ceos/c9-ux/BRIEF-20260425-CRYSTAL-GLASS-ROLLOUT.md`
- Memory icon quy ước Letri: `feedback_dark_mode_must_be_dark.md`
