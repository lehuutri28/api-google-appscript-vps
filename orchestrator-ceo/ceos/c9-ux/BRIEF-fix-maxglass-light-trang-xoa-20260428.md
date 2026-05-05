# BRIEF — C9 UX/UI Fix giao diện MẶT TRĂNG (`maxglass-light`) trắng xoá

**Ngày**: 2026-04-28
**Owner**: C9 UX/UI (orchestrator) → dispatch worker UI implement
**Trigger**: Letri 28/4 chụp screenshot — `maxglass-light` (icon 🌙 trên header) đang TRẮNG XOÁ phẳng, không đẹp
**Priority**: P0 — Letri yêu cầu tăng tốc
**ETA**: 4-6h Sonnet

---

## Bối cảnh CRITICAL (đọc trước, KHÔNG nhầm)

**Quy ước Letri** (memory: `feedback_dark_mode_must_be_dark.md`):
- "Giao diện MẶT TRỜI" = icon ☀️ trên header = theme `dark-glass` (nền tối xanh rêu) → ✅ ĐẸP, **TUYỆT ĐỐI KHÔNG ĐỘNG**
- "Giao diện MẶT TRĂNG" = icon 🌙 trên header = theme `maxglass-light` (nền trắng xoá) → ❌ CẦN FIX

Code icon: `apps/web/src/components/header.tsx:934` — `{theme === 'dark-glass' ? '☀️' : '🌙'}`

## Mục tiêu

Làm cho `maxglass-light` (giao diện mặt trăng) đẹp hơn:
- KHÔNG còn nền trắng phẳng vô hồn
- Có chiều sâu (gradient nhẹ, glass card border, subtle shadow)
- Tone xanh rêu nhẹ tương đồng với dark-glass nhưng SÁNG (Tea Garden Light)
- Chữ phải DỄ ĐỌC (contrast đủ với nền sáng)
- Card/header/sidebar có texture giống dark-glass (Crystal Glass light variant)

## Scope

### File ĐƯỢC PHÉP sửa
- `apps/web/src/app/globals.css` — CHỈ block `[data-theme="maxglass-light"] { ... }` và `[data-theme="maxglass-light"] <selector> { ... }`
- `apps/web/src/styles/design-tokens.css` — nếu cần thêm light tokens
- `apps/web/src/app/tokens-v3-tea-garden.css` — light variants

### File TUYỆT ĐỐI KHÔNG ĐỘNG
- `[data-theme="dark-glass"]` block trong globals.css
- `:root` block trong globals.css (baseline)
- Bất kỳ component nào có inline style hardcoded (vd header.tsx) — KHÔNG sửa
- Các page riêng (apps/web/src/app/...) — KHÔNG sửa

### Pages cần test sau khi fix
- `/` Tổng quan (dashboard) — screenshot Letri vừa gửi
- `/admin/databases` (CSDL) — verify
- `/admin/branches` — verify
- `/pos/*` — POS phải đọc được trên light mode
- `/admin/catalog` — table phải đọc được

## Approach kỹ thuật

1. **Audit hiện tại**: đọc block `[data-theme="maxglass-light"]` trong globals.css → list các CSS vars hiện có
2. **Hardcoded bg trong JSX**: dùng grep tìm `bg-white`, `bg-gray-50`, `bg-gray-100`, `#fff`, `#ffffff` trong `apps/web/src/` (KHÔNG SỬA — chỉ liệt kê để biết scope)
3. **Update theme variables** trong `[data-theme="maxglass-light"]`:
   - `--theme-body-bg`: gradient mềm xanh rêu nhạt (vd `linear-gradient(135deg, #f5f7f3, #ecf0e8)`)
   - `--theme-card-bg`: trắng đục có texture (vd `rgba(255,255,255,0.85)` + backdrop-filter blur)
   - `--theme-glass-border`: viền nhẹ tone xanh rêu
   - `--theme-text-primary/secondary/muted`: dark olive (#2d3a25, #4a5a3d, #6b7a5e)
   - `--theme-header-bg`: trắng đục blur
   - `--theme-sidebar-bg`: trắng đục với accent xanh rêu nhạt
4. **Pattern tương đồng dark-glass**: cùng cấu trúc (gradient + radial), chỉ đảo tone (sáng thay vì tối)

## Acceptance Test (BẮT BUỘC)

1. Toggle theme → click icon 🌙 → check `[data-theme="maxglass-light"]` apply
2. Screenshot mỗi trang ở 2 theme:
   - Tab dark-glass: KHÔNG ĐỔI vs trước (em sẽ diff git verify)
   - Tab maxglass-light: NỀN có chiều sâu, chữ đọc được, card có border
3. Build PASS: `cd apps/web && pnpm build`
4. Diff `[data-theme="dark-glass"]` block vs git HEAD = EMPTY (không động)
5. Diff `:root` block vs git HEAD = EMPTY (không động)

## KHÔNG ĐƯỢC

- Tự deploy production (Opus deploy)
- Sửa `[data-theme="dark-glass"]` (Letri chốt)
- Sửa `:root` baseline
- Sửa inline style trong components (defer)
- Commit (Opus review trước)

## REPORT

Sau khi xong, dispatch worker phải báo:
- Diff git globals.css (chỉ `maxglass-light` block thay đổi)
- Build PASS/FAIL
- Path/screenshot 5 trang trên localhost:3000
- Token used + model

## Reference

- Memory: `feedback_dark_mode_must_be_dark.md` (quy ước Letri)
- Memory: `feedback_letri_prefer_dark_mode.md` (Letri thích dark — light chỉ là backup)
- Lessons learned: `docs/lessons-learned/ui/2026-04-28-confused-icon-with-theme-name.md` (sẽ tạo)
