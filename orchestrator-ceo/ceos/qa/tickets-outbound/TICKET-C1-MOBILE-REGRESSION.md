# TICKET-C1-MOBILE-REGRESSION — Fix POS mobile responsive (S11 regression)

**From**: CEO C8-QA
**To**: CEO C1-Commerce (owner `/pos/materials/page.tsx`)
**Priority**: P0
**Sprint**: 3 (2026-04-21)
**Estimate**: ~2-3 giờ dev
**Linked report**: `orchestrator-ceo/ceos/qa/reports/mobile-regression-20260421.md`
**Linked OPUS**: OPUS-001[c]

---

## Tóm tắt

Session S11 (2026-04-16) sửa POS modal thanh toán đã introduce 4 mobile responsive bugs. Session S10 (print receipt) đã audit PASS — không cần sửa.

---

## Bug #1 — P0 — BUG-QA-015: POS layout hoàn toàn vỡ trên mobile

**File**: `apps/web/src/app/(dashboard)/pos/materials/page.tsx`

**Root cause**: Container `fixed inset-0 flex` + cart panel `w-96` cứng → tổng width 384+1536 = 1920px, tại 375px viewport thì cart 384px > viewport 375px.

**Fix**:
```tsx
// 1. Container thêm flex-col mobile, flex-row desktop
<div className="fixed inset-0 flex flex-col lg:flex-row">

// 2. Cart panel ẩn trên mobile, thay bằng bottom sheet
<div className="hidden lg:flex w-96 flex-col border-l border-white/10">
  {/* cart nội dung như cũ */}
</div>

// 3. Thêm floating button + mobile cart trên mobile
<div className="lg:hidden">
  <button
    onClick={() => setShowMobileCart(true)}
    className="fixed bottom-6 right-6 z-50 bg-green-600 rounded-full p-4 shadow-xl"
  >
    🛒 ({cartItems.length})
  </button>
  {showMobileCart && (
    <div className="fixed inset-0 z-40 flex flex-col bg-black/50"
         onClick={e => e.target === e.currentTarget && setShowMobileCart(false)}>
      <div className="mt-auto bg-[rgba(6,6,18,0.95)] rounded-t-2xl p-4 max-h-[80vh] overflow-y-auto">
        {/* cart content */}
      </div>
    </div>
  )}
</div>
```

---

## Bug #2 — P1 — BUG-QA-018: Product grid 3 cols trên mobile (overflow)

**File**: `apps/web/src/app/(dashboard)/pos/materials/page.tsx`

**Fix** (1 dòng):
```tsx
// BEFORE:
className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
// AFTER:
className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3"
```

---

## Bug #3 — P1 — BUG-QA-016: Payment modal không fullscreen trên mobile

**File**: `apps/web/src/app/(dashboard)/pos/materials/page.tsx` — payment modal component

**Fix**: Thêm responsive classes vào modal box:
```tsx
// BEFORE:
<div className="glass-card w-full max-w-md p-6">
// AFTER:
<div className="glass-card w-full p-4 sm:p-6 sm:max-w-md sm:rounded-2xl
                max-sm:rounded-none max-sm:h-full max-sm:max-w-none">
```

Hoặc thêm vào `globals.css`:
```css
@media (max-width: 768px) {
  .payment-modal-box {
    width: 100% !important;
    height: 100vh !important;
    max-width: none !important;
    border-radius: 0 !important;
    margin: 0 !important;
  }
}
```

---

## Bug #4 — P1 — BUG-QA-017: Payment modal toàn inline styles (S11)

**File**: `apps/web/src/app/(dashboard)/pos/materials/page.tsx` — payment modal content

**Fix priority**: Sau khi fix Bug #1 và #2. Rewrite modal nội dung dùng Tailwind:

| Style inline | Thay bằng className |
|---|---|
| `style="display: flex; gap: 12px; margin-top: 20px;"` | `className="flex flex-col sm:flex-row gap-3 mt-5"` |
| `style="display: grid; grid-template-columns: 1fr 1fr 1fr;"` | `className="grid grid-cols-3 gap-2"` |
| `style="font-size: 28px; font-weight: 800;"` | `className="text-2xl sm:text-3xl font-extrabold"` |
| `style="padding: 14px 0px;"` | `className="py-3 sm:py-4"` |

---

## Acceptance criteria

- [ ] 375×667: POS page load, sản phẩm hiện 2 cột, không horizontal scroll
- [ ] 375×667: Cart icon hiển thị bottom-right, click mở cart bottom sheet
- [ ] 375×667: Click "Thanh toán" → modal fullscreen, không bị cắt
- [ ] 768×1024 (iPad): Cart sidebar hiển thị hoặc floating button (tùy design), không overflow
- [ ] 1920×1080 (desktop): layout giữ nguyên như trước (3-col → 5-col grid, sidebar cart)
- [ ] After fix: C8-QA sẽ verify lại bằng Chrome MCP

## Reference rules

- UI-MOBILE-RULES Section 2: Cart Sidebar → Bottom Sheet Modal
- UI-MOBILE-RULES Section 1: Grid breakpoints
- UI-MOBILE-RULES Section 35: Modal fullscreen ≤768px
- UI-BASE-DESIGN-SYSTEM Section 40: Pattern inline mobile-safe

---
*C8-QA → C1-Commerce · 2026-04-21*
