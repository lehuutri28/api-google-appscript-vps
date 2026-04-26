# C8-QA Mobile Regression Report — OPUS-001[c]

**Date**: 2026-04-21
**Auditor**: CEO C8-QA (Sonnet 4.6)
**Scope**: S10/S11 (2026-04-16) regression trên `/pos/materials` + `/admin/dashboard`
**Method**: Chrome MCP DOM audit (JS computed styles + class inspection)

> ⚠️ **Tooling note**: `resize_window` Chrome MCP không thay đổi CSS viewport (`window.innerWidth` vẫn = 1920 sau resize). Screenshots viewport thực không lấy được. Sử dụng DOM inspection để xác định class/style violations — kết quả chính xác hơn screenshot vì detect được source bug.

---

## 🔴 FAIL — 4 bugs mới phát hiện

---

### BUG-QA-015 · P0 · POS layout KHÔNG có mobile responsive

| Field | Value |
|---|---|
| **Severity** | P0 — Layout broken on all mobile viewports |
| **File** | `apps/web/src/app/(dashboard)/pos/materials/page.tsx` (S11) |
| **Viewport vỡ** | ≤768px (375, 390, 768) |
| **Rule vi phạm** | UI-MOBILE-RULES Section 2 "Cart Sidebar → Bottom Sheet Modal" |

**Vấn đề**: Main POS container dùng `fixed inset-0 flex` (horizontal flex) với 2 con:
- Left: `flex-1 flex flex-col min-w-0` → 1536px trên desktop
- Right (cart): `w-96 flex flex-col` → **384px cố định, KHÔNG có responsive class**

Tại 375px: 384px cart > 375px viewport → **layout overflow hoàn toàn**, left panel âm.

**Không có**:
- `sm:flex-col` hoặc `lg:flex-row` trên container
- Floating cart button cho mobile
- Bottom sheet modal cho cart
- `hasMobileFlexWrap: false` (confirmed)

**Fix đề xuất** (`pos/materials/page.tsx`):
```tsx
// BEFORE (broken):
<div className="fixed inset-0 flex">
  <div className="flex-1 flex flex-col min-w-0">...</div>
  <div className="w-96 flex flex-col">...</div>  {/* CART */}
</div>

// AFTER (fixed):
<div className="fixed inset-0 flex flex-col lg:flex-row">
  <div className="flex-1 flex flex-col min-w-0 overflow-hidden">...</div>
  {/* Desktop: sidebar cart */}
  <div className="hidden lg:flex w-96 flex-col">...</div>
  {/* Mobile: floating button + bottom sheet */}
  <div className="lg:hidden">
    <button className="fixed bottom-6 right-6 z-50 bg-green-600 rounded-full p-4 shadow-lg">
      🛒 Giỏ hàng ({cartCount})
    </button>
    {showMobileCart && <MobileCartBottomSheet />}
  </div>
</div>
```

---

### BUG-QA-016 · P1 · Payment modal không fullscreen trên mobile (S11)

| Field | Value |
|---|---|
| **Severity** | P1 |
| **File** | `apps/web/src/app/(dashboard)/pos/materials/page.tsx` — payment modal |
| **Viewport vỡ** | ≤768px |
| **Rule vi phạm** | UI-MOBILE-RULES Section 35 "Modal Full-screen Mobile" |

**Vấn đề**: Modal dùng `glass-card w-full max-w-md p-6` bên trong `fixed inset-0 z-50 flex items-center justify-center`.
- `max-w-md` = 448px (Tailwind) → lớn hơn 375px viewport
- Modal centered (không fullscreen) trên mobile
- Nội dung `p-6` (48px padding) → content area = 375-48 = **327px**, rất chật
- Rule: ≤768px modal phải `width:100%; height:100vh; border-radius:0`

**Fix đề xuất**:
```tsx
// BEFORE:
<div className="glass-card w-full max-w-md p-6">

// AFTER:
<div className="glass-card w-full max-w-md p-4 sm:p-6
                sm:max-w-md sm:rounded-2xl
                max-sm:max-w-none max-sm:h-full max-sm:rounded-none max-sm:m-0">
// Hoặc dùng media query trong globals.css:
// @media (max-width: 768px) { .payment-modal { width:100%; height:100vh; border-radius:0; max-width:none; } }
```

---

### BUG-QA-017 · P1 · Payment modal all-inline-styles — S11 không dùng Tailwind (S11)

| Field | Value |
|---|---|
| **Severity** | P1 |
| **File** | `apps/web/src/app/(dashboard)/pos/materials/page.tsx` — payment modal content |
| **Viewport vỡ** | ≤480px |
| **Rule vi phạm** | UI-MOBILE-RULES Section 34 (toolbar), UI-BASE Section 40 (pattern inline mobile-safe) |

**Vấn đề**: 25 inline `style=` attributes trong payment modal — S11 viết toàn bộ modal bằng inline styles, không dùng Tailwind responsive classes:

| Inline style | Vấn đề | Fix |
|---|---|---|
| `style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;"` | 3 cols payment methods, không wrap mobile | `className="grid grid-cols-3 sm:grid-cols-3 gap-2"` |
| `style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;"` | 2 cols order type | OK trên mobile, nhưng nên dùng Tailwind |
| `style="display: flex; gap: 12px; margin-top: 20px;"` | Action btns (Huỷ + Xác Nhận) nằm ngang, không stack mobile | `className="flex flex-col sm:flex-row gap-3 mt-5"` |
| `style="font-size: 28px; font-weight: 800;"` | Hardcode font size | `className="text-2xl sm:text-3xl font-extrabold"` |
| `style="padding: 14px 0px;"` | Hardcode padding | `className="py-3 sm:py-4"` |

**Fix đề xuất**: Rewrite modal content dùng Tailwind classes theo pattern `UI-BASE-DESIGN-SYSTEM Section 40`.

---

### BUG-QA-018 · P1 · Product grid thiếu mobile breakpoint

| Field | Value |
|---|---|
| **Severity** | P1 |
| **File** | `apps/web/src/app/(dashboard)/pos/materials/page.tsx` — product grid |
| **Viewport vỡ** | ≤768px |
| **Rule vi phạm** | UI-MOBILE-RULES Section 1 (`@media max-width: 768px { grid-template-columns: repeat(2,1fr) }`) |

**Vấn đề**: `grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3`
- Computed tại desktop: `gridTemplateColumns: 290px 290px 290px 290px 290px` (5 cols)
- Tại 375px: Tailwind không có `sm:` override → vẫn render **3 cols × ~290px = 870px** → horizontal overflow

**Fix đề xuất**:
```tsx
// BEFORE:
className="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"

// AFTER:
className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3"
```

---

## 🟡 Bugs Sprint 2 xác nhận vẫn còn mở

| Bug | Status | Ghi chú |
|---|---|---|
| BUG-QA-002 P0 — login form method=GET | **VẪN MỞ** | Confirmed khi login: `formMethod: "get"` |
| BUG-QA-007 P0 — /admin/dashboard 404 | **VẪN MỞ** | Confirmed: `text: "404 Không tìm thấy trang"` |

---

## ✅ S10 Print Receipt — PASS

- `globals.css` print CSS dùng `body.printing-A5/80mm` selector → hoàn toàn isolated
- `print-receipt.tsx` responsive, không có fixed width inline style
- **Không có bug mobile từ S10**

---

## Tóm tắt

| | Count |
|---|---|
| Bugs mới (S11 source) | **4** (1 P0, 3 P1) |
| Bugs Sprint 2 xác nhận vẫn mở | **2** (BUG-QA-002, BUG-QA-007) |
| S10 audit | **PASS** |
| Screenshots viewport thực | **0** (tooling limitation — resize_window không affect CSS viewport) |

**Verdict OPUS-001[c]**: **FAIL — cần fix trước deploy production**

## Assign

Tất cả 4 bugs mới → **CEO C1-Commerce** (owner `/pos/materials/page.tsx`)
Priority fix order: BUG-QA-015 (P0) → BUG-QA-018 → BUG-QA-016 → BUG-QA-017

---
*C8-QA · 2026-04-21 · Sonnet 4.6 + Haiku 4.5 (S10 audit)*
