# DESIGN SPEC — Dialog System (ConfirmDialog + AlertToast) v1

**Date:** 2026-04-23
**Owner:** C9 UX/UI
**Status:** SPEC-READY — awaiting C1 implementation
**Problem:** 93 uses of `window.confirm()`/`alert()` across FE — replace with Crystal Glass UI
**Tech stack:** Next.js 14, shadcn/ui, Tailwind CSS, TypeScript

---

## Section 1: Problem Context

### 1.1 Tại sao native browser dialog tệ

| Vấn đề | Native `window.confirm()` | Crystal Glass component |
|--------|--------------------------|------------------------|
| Visual | OS-level, không match design | Glass morphism, on-brand |
| Animation | Không có | 200ms ease-out scale+opacity |
| A11y | Không kiểm soát được focus | focus trap, aria-labelledby |
| Text | Plain string, không format | ReactNode, bold/highlight |
| Nút | "OK / Cancel" hardcoded OS locale | Custom label, custom color |
| Blocking | Synchronous — block JS thread | Async/Promise, không block |

### 1.2 Ví dụ điển hình cần thay thế (93 chỗ)

1. **Xoá lệnh sản xuất** — `window.confirm("Xoá lệnh SX này?")` trước khi gọi DELETE API
2. **Huỷ chỉnh sửa form** — `window.confirm("Bạn có muốn rời trang? Dữ liệu chưa lưu sẽ mất.")` trong `beforeunload` / router guard
3. **Chuyển trạng thái MO** — `window.confirm("Chuyển Draft → Confirmed?")` trước khi PATCH status
4. **Xoá nhân viên** — `window.confirm("Xoá nhân viên này?")` trong HR management
5. **Lưu phiếu xuất kho** — `window.alert("Lưu thành công!")` sau khi POST warehouse export

### 1.3 Solution

- **ConfirmDialog** — thay `window.confirm()`: modal glass, promise-based, 3 variant (danger/warning/info)
- **AlertToast** — thay `window.alert()`: toast notification stack, 4 variant (success/error/warning/info)
- **Imperative API** — `await confirmDialog(opts)` và `showToast(opts)` dùng được cả trong non-component code

---

## Section 2: ConfirmDialog

### 2.1 Variants

#### Variant "danger" — Xoá vĩnh viễn (red)

```
┌────────────────────────────────────────────────────┐  ← border-top: 3px solid rgba(248,113,113,0.6)
│                                                    │
│          🗑  [Trash2 icon 32px]                    │  ← color: rgba(248,113,113,0.9)
│                                                    │
│  Xác nhận xoá                          [×]        │  ← h2 18px 700 --text-primary | close btn 20px
│                                                    │
│  Khoá học 'ABC' sẽ bị xoá vĩnh viễn.              │
│  Hành động này không thể hoàn tác.                 │  ← p 14px --text-secondary line-height 1.5
│                                                    │
│  ┌──────────────┐    ┌──────────────────────────┐  │
│  │   Huỷ bỏ    │    │          Xoá             │  │
│  │ btn-outline  │    │    btn-glass-danger       │  │
│  │ (auto-focus) │    │  bg rgba(248,113,113,0.15)│  │
│  └──────────────┘    └──────────────────────────┘  │
└────────────────────────────────────────────────────┘
```

#### Variant "warning" — Huỷ thay đổi (amber)

```
┌────────────────────────────────────────────────────┐  ← border-top: 3px solid rgba(251,191,36,0.6)
│                                                    │
│          ⚠  [AlertTriangle icon 32px]              │  ← color: rgba(251,191,36,0.9)
│                                                    │
│  Huỷ thay đổi?                         [×]        │
│                                                    │
│  Dữ liệu chưa lưu sẽ bị mất.                      │
│  Bạn có chắc muốn rời trang này?                   │
│                                                    │
│  ┌──────────────────┐    ┌──────────────────────┐  │
│  │  Tiếp tục chỉnh  │    │    Huỷ thay đổi     │  │
│  │  btn-outline     │    │  btn-glass-warning    │  │
│  │  (auto-focus)    │    │  bg rgba(251,191,36.. │  │
│  └──────────────────┘    └──────────────────────┘  │
└────────────────────────────────────────────────────┘
```

btn-glass-warning: `bg rgba(251,191,36,0.15)`, `border rgba(251,191,36,0.4)`, `text rgba(251,191,36,0.9)`

#### Variant "info" — Lưu/Xác nhận (blue)

```
┌────────────────────────────────────────────────────┐  ← border-top: 3px solid rgba(96,165,250,0.6)
│                                                    │
│          ℹ  [Info icon 32px]                       │  ← color: rgba(96,165,250,0.9)
│                                                    │
│  Xác nhận lệnh sản xuất                [×]        │
│                                                    │
│  Chuyển Lệnh SX #LSX-001 sang trạng thái           │
│  "Đã xác nhận"?                                    │
│                                                    │
│  ┌──────────────┐    ┌──────────────────────────┐  │
│  │   Huỷ bỏ    │    │        Xác nhận          │  │
│  │ btn-outline  │    │    btn-glass-primary      │  │
│  │ (auto-focus) │    │  bg rgba(74,222,128,0.2) │  │
│  └──────────────┘    └──────────────────────────┘  │
└────────────────────────────────────────────────────┘
```

### 2.2 Component Spec

#### Dimensions

| Property | Value |
|----------|-------|
| Min-width | 400px (desktop) |
| Max-width | 560px |
| Width mobile | `calc(100% - 32px)` |
| Padding body | 28px |
| Padding footer | 20px (top 0, sides 28px, bottom 28px) |
| Border-radius | 16px |
| Icon size | 32px |
| Icon margin-bottom | 16px |
| Gap header to body | 12px |
| Gap body to footer | 24px |
| Close button size | 20px icon, 32x32px touch target |

#### Glass card styles

```css
background:      rgba(12, 12, 24, 0.82);
backdrop-filter: blur(28px) saturate(180%) brightness(1.08);
border:          1px solid rgba(255, 255, 255, 0.22);
border-radius:   16px;
box-shadow:      0 8px 32px rgba(0, 0, 0, 0.45),
                 inset 0 1px 0 rgba(255, 255, 255, 0.12);
```

Variant border-top accent:

```css
/* danger  */ border-top: 3px solid rgba(248, 113, 113, 0.6);
/* warning */ border-top: 3px solid rgba(251, 191, 36,  0.6);
/* info    */ border-top: 3px solid rgba(96,  165, 250, 0.6);
```

#### Overlay

```css
background:      rgba(43, 27, 16, 0.4);   /* --theme-modal-overlay */
backdrop-filter: blur(4px);               /* nhẹ hơn main glass để dialog nổi bật */
```

#### Close triggers

Tất cả 3 cách đóng đều resolve promise về `false` (cancelled):

| Trigger | Cách xử lý |
|---------|-----------|
| Click `×` button (top-right) | `onOpenChange(false)` |
| Click overlay backdrop | `onOpenChange(false)` |
| Nhấn phím `ESC` | shadcn AlertDialog xử lý native |

#### Focus behavior

| Timing | Behavior |
|--------|----------|
| Modal mở | Focus trap kích hoạt, focus vào nút "Huỷ bỏ" (safe default) |
| Tab | Cycle: Huỷ bỏ → Confirm → × close → Huỷ bỏ (loop) |
| Shift+Tab | Cycle ngược |
| Modal đóng | Return focus về element đã trigger (ref lưu trước khi mở) |

**Lý do auto-focus vào Huỷ bỏ:** tránh user vô tình nhấn Enter xác nhận hành động destructive.

#### Accessibility

```html
<div role="alertdialog" aria-modal="true"
     aria-labelledby="confirm-dialog-title"
     aria-describedby="confirm-dialog-description">
  <h2 id="confirm-dialog-title">Xác nhận xoá</h2>
  <p  id="confirm-dialog-description">...</p>
  <div aria-hidden="true"><!-- overlay --></div>
  <button aria-label="Đóng hộp thoại">×</button>
</div>
```

#### Animation

```css
/* Open: 200ms ease-out */
@keyframes dialog-open {
  from { opacity: 0; transform: scale(0.95) translateY(-8px); }
  to   { opacity: 1; transform: scale(1.0)  translateY(0);    }
}

/* Close: 150ms ease-in (reverse) */
.dialog-panel[data-state="open"]  { animation: dialog-open 200ms ease-out; }
.dialog-panel[data-state="closed"] {
  animation: dialog-open 150ms ease-in reverse;
}

/* Overlay */
@keyframes overlay-open {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.dialog-overlay[data-state="open"]  { animation: overlay-open 200ms ease; }
.dialog-overlay[data-state="closed"] {
  animation: overlay-open 150ms ease reverse;
}

/* Reduced motion — giữ opacity, bỏ transform */
@media (prefers-reduced-motion: reduce) {
  .dialog-panel,
  .dialog-overlay { animation: none !important; }
}
```

### 2.3 Props Interface

```typescript
interface ConfirmDialogOptions {
  /** Quyết định icon màu sắc và nút confirm */
  variant: 'danger' | 'warning' | 'info';
  /** Tiêu đề ngắn, hiển thị ở h2 */
  title: string;
  /** Mô tả chi tiết — hỗ trợ ReactNode (bold, highlight text) */
  description?: string | React.ReactNode;
  /** Label nút xác nhận. Default: 'Xác nhận' */
  confirmText?: string;
  /** Label nút huỷ. Default: 'Huỷ bỏ' */
  cancelText?: string;
  /** Override icon mặc định theo variant */
  icon?: React.ReactNode;
  /** Callback tuỳ chọn — chạy sau khi user confirm (async OK) */
  onConfirm?: () => void | Promise<void>;
  /** Callback tuỳ chọn — chạy khi user cancel */
  onCancel?: () => void;
}

/** Promise-based API — resolve true nếu confirm, false nếu cancel/ESC/backdrop */
declare function confirmDialog(options: ConfirmDialogOptions): Promise<boolean>;
```

### 2.4 Mobile (viewport < 768px)

| Property | Giá trị |
|----------|---------|
| Width | `calc(100% - 32px)` |
| Max-width | không giới hạn (stretch) |
| Position | centered vertically (KHÔNG dùng bottom-sheet — vì cần focus, không scroll) |
| Buttons | Side-by-side nếu label < 8 ký tự; full-width stacked (Huỷ trên, OK dưới) nếu label dài |
| Padding | 20px (thu nhỏ từ 28px) |
| Font title | 16px (thu từ 18px) |

---

## Section 3: AlertToast

### 3.1 Variants

| Variant | Icon | Color token | Border-left | Auto-dismiss |
|---------|------|-------------|-------------|--------------|
| `success` | CheckCircle | `rgba(74,222,128,0.9)` | `3px solid rgba(74,222,128,0.6)` | 4s |
| `error` | XCircle | `rgba(248,113,113,0.9)` | `3px solid rgba(248,113,113,0.6)` | 6s (dài hơn — user cần đọc lỗi) |
| `warning` | AlertTriangle | `rgba(251,191,36,0.9)` | `3px solid rgba(251,191,36,0.6)` | 5s |
| `info` | Info | `rgba(96,165,250,0.9)` | `3px solid rgba(96,165,250,0.6)` | 4s |

### 3.2 Toast Card Anatomy

```
Desktop (fixed top-right, 320px wide):

┌──────────────────────────────────────────────────────┐
║ ◄ border-left 3px (variant color)                    ║
│ [✅ 20px]  Đã xoá thành công               [× 16px] │  ← title 14px 600 --text-primary
│            Khoá học 'ABC' đã được xoá.              │  ← description 13px --text-muted (optional)
│            [                  Xem →]                 │  ← action button (optional)
│ ──── progress bar 3px (shrinks left→right) ──────── │  ← auto-dismiss countdown
└──────────────────────────────────────────────────────┘
```

**Glass card styles (toast — đậm hơn main glass để nổi bật trên mọi nền):**

```css
background:      rgba(12, 12, 24, 0.92);
backdrop-filter: blur(28px) saturate(180%);
border:          1px solid rgba(255, 255, 255, 0.18);
border-radius:   12px;
padding:         14px 16px;
box-shadow:      0 8px 32px rgba(0, 0, 0, 0.5);
min-width:       300px;
max-width:       420px;
```

**Layout bên trong:**

```
[icon 20px]  [title 14px 600]              [× close 16px]
             [description 13px --text-muted]
             [action btn — nếu có]
[progress bar — full width, 3px, bottom]
```

### 3.3 Progress Bar Auto-Dismiss

```css
.toast-progress {
  position: absolute;
  bottom: 0; left: 0;
  height: 3px;
  background: var(--variant-color-60);   /* opacity 0.6 */
  border-radius: 0 0 12px 12px;
  animation: progress-shrink var(--duration) linear forwards;
}

@keyframes progress-shrink {
  from { width: 100%; }
  to   { width: 0%;   }
}
```

**Hover behavior:**

- Mouse enter toast → `animation-play-state: paused` (countdown đóng băng)
- Mouse leave toast → `animation-play-state: running` (countdown tiếp tục từ chỗ dừng)
- Cách implement: dùng JS `Date.now()` snapshot lúc hover để tính remaining duration

### 3.4 Stacking Behavior

| Rule | Chi tiết |
|------|----------|
| Max visible | 5 toasts cùng lúc |
| Thứ tự desktop | Newest on TOP (newest ở vị trí nhỏ nhất từ top) |
| Thứ tự mobile | Newest on BOTTOM (push cũ lên trên) |
| Overflow | Khi toast thứ 6 vào → oldest toast auto-dismiss ngay lập tức |
| Enter animation | Slide-in từ right (desktop), slide-up từ bottom (mobile) |
| Exit animation | Fade-out + slide-out + collapse height (smooth reflow) |
| Gap giữa toasts | 8px |

### 3.5 Position Spec

| Viewport | Position | Offset |
|---------|---------|--------|
| Desktop ≥ 1024px | `fixed top-right` | `top: 16px; right: 16px` |
| Tablet 768–1023px | `fixed top-right` | `top: 16px; right: 16px` |
| Mobile < 768px | `fixed bottom-center` | `bottom: 72px; left: 50%; transform: translateX(-50%)` |

**Lưu ý mobile `bottom: 72px`:** để không che mobile nav bar (thường cao 56–64px). Điều chỉnh nếu layout thay đổi.

**Z-index:** `9999` — trên cả ConfirmDialog modal (z-index 9000) và sidebar (z-index 100)

### 3.6 Props Interface

```typescript
interface AlertToastOptions {
  /** Quyết định icon, màu border, và default duration */
  variant: 'success' | 'error' | 'warning' | 'info';
  /** Tiêu đề ngắn gọn */
  title: string;
  /** Mô tả chi tiết (optional) */
  description?: string;
  /** Auto-dismiss sau N ms. Default: 4000. Truyền Infinity để không tự đóng. */
  duration?: number;
  /** Nút action trong toast */
  action?: {
    label: string;
    onClick: () => void;
  };
  /** ID để programmatic dismiss. Auto-generated nếu không truyền. */
  id?: string;
}

/** Hiển thị toast, trả về id để dismiss manual */
declare function showToast(options: AlertToastOptions): string;

/** Đóng toast theo id */
declare function dismissToast(id: string): void;

/** Đóng tất cả toasts */
declare function dismissAllToasts(): void;
```

### 3.7 Mobile (viewport < 768px)

| Property | Giá trị |
|----------|---------|
| Width | `calc(100% - 32px)`, centered |
| Position | `bottom: 72px`, `left: 50%`, `translateX(-50%)` |
| Stacking | Newest on top (toast mới push cũ lên trên) |
| Enter animation | slide-up từ bottom |
| Max-width | none (stretch to width formula) |

---

## Section 4: Promise-based API Design

### 4.1 Global Context + Hooks

```typescript
// Layout cấu trúc — thêm vào src/app/layout.tsx:

// src/app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>
        <DialogProvider>
          <ToastProvider>
            {children}
            <ConfirmDialogRoot />  {/* renders via portal into document.body */}
            <ToastContainer />    {/* renders via portal into document.body */}
          </ToastProvider>
        </DialogProvider>
      </body>
    </html>
  );
}

// Hook usage trong React components:
import { useDialog } from '@/hooks/useDialog';

function MyComponent() {
  const { confirmDialog, showToast } = useDialog();
  // ...
}

// Imperative usage trong utilities / server actions callbacks / non-React code:
import { confirmDialog, showToast, dismissToast } from '@/lib/dialog';
```

### 4.2 Usage Examples

```typescript
// ── ConfirmDialog ────────────────────────────────────────────────────────────

// 1. Xoá record
const handleDelete = async (id: string, name: string) => {
  const ok = await confirmDialog({
    variant: 'danger',
    title: 'Xác nhận xoá',
    description: `Khoá học "${name}" sẽ bị xoá vĩnh viễn. Hành động không thể hoàn tác.`,
    confirmText: 'Xoá',
    cancelText: 'Huỷ',
  });
  if (!ok) return;

  await deleteRecord(id);
  showToast({ variant: 'success', title: 'Đã xoá thành công', description: `Khoá học "${name}" đã xoá.` });
};

// 2. Unsaved changes guard (dùng trong router beforeLeave / useBeforeUnload)
const handleNavigateAway = async (): Promise<boolean> => {
  if (!hasUnsavedChanges) return true;
  return confirmDialog({
    variant: 'warning',
    title: 'Huỷ thay đổi?',
    description: 'Dữ liệu chưa lưu sẽ bị mất.',
    confirmText: 'Huỷ thay đổi',
    cancelText: 'Tiếp tục chỉnh sửa',
  });
};

// 3. Chuyển trạng thái MO
const handleConfirmMO = async (mo: ManufacturingOrder) => {
  const ok = await confirmDialog({
    variant: 'info',
    title: 'Xác nhận lệnh sản xuất',
    description: `Chuyển Lệnh SX #${mo.code} sang trạng thái "Đã xác nhận"?`,
    confirmText: 'Xác nhận',
  });
  if (!ok) return;

  await confirmMO(mo.id);
  showToast({ variant: 'success', title: `Lệnh SX #${mo.code} đã xác nhận` });
};

// 4. Lưu phiếu (thay window.confirm trước save)
const handleSave = async () => {
  const ok = await confirmDialog({
    variant: 'info',
    title: 'Lưu phiếu xuất kho?',
    description: 'Phiếu sẽ được lưu và không thể sửa sau khi xác nhận.',
    confirmText: 'Lưu phiếu',
  });
  if (!ok) return;

  await saveWarehouseExport(form);
  showToast({ variant: 'success', title: 'Lưu thành công', description: 'Phiếu xuất kho đã được lưu.' });
};

// ── AlertToast ───────────────────────────────────────────────────────────────

// Success đơn giản
showToast({ variant: 'success', title: 'Lưu thành công' });

// Error với duration dài hơn
showToast({
  variant: 'error',
  title: 'Lỗi kết nối',
  description: 'Không thể kết nối máy chủ. Vui lòng thử lại.',
  duration: 8000,
  action: { label: 'Thử lại', onClick: retryFn },
});

// Warning tồn kho
showToast({
  variant: 'warning',
  title: 'Tồn kho thấp',
  description: 'NVL "Đường cát" còn 50kg < định mức tối thiểu 100kg',
});

// Info với action navigate
showToast({
  variant: 'info',
  title: 'Lệnh SX mới',
  description: 'LSX-2026-001 vừa được tạo bởi Kế toán HCM',
  action: {
    label: 'Xem',
    onClick: () => router.push('/admin/manufacturing/orders/LSX-2026-001'),
  },
});

// Toast không tự đóng — dismiss manual sau async task
const toastId = showToast({ variant: 'info', title: 'Đang xử lý...', duration: Infinity });
await processLongTask();
dismissToast(toastId);
showToast({ variant: 'success', title: 'Hoàn thành!' });
```

### 4.3 Migration Guide — Thay 93 chỗ Native Dialog

#### Pattern thay thế cơ bản

```typescript
// TRƯỚC — native, xấu, không match Crystal Glass
if (!window.confirm('Xoá khoá học này?')) return;

// SAU — Crystal Glass, async
const ok = await confirmDialog({ variant: 'danger', title: 'Xoá khoá học?' });
if (!ok) return;

// ---

// TRƯỚC
window.alert('Lưu thành công!');

// SAU
showToast({ variant: 'success', title: 'Lưu thành công!' });
```

#### Checklist migration

- [ ] `grep -r "window.confirm(" src/` — liệt kê tất cả file cần update
- [ ] `grep -r "window.alert(" src/` — liệt kê tất cả file cần update
- [ ] Mỗi hàm dùng `confirmDialog` cần thêm `async` / `await`
- [ ] Kiểm tra action sau confirm có phụ thuộc kết quả — nếu có, dùng `if (!ok) return`
- [ ] Thêm `DialogProvider` + `ToastProvider` vào root layout một lần duy nhất
- [ ] Run lint check — không còn `window.confirm` / `window.alert` trong `.tsx`

#### Lưu ý async

```typescript
// TRƯỚC — synchronous OK
function handleDelete() {
  if (!window.confirm('Xoá?')) return;
  deleteRecord();
}

// SAU — phải async, handle loading state nếu cần
async function handleDelete() {
  const ok = await confirmDialog({ variant: 'danger', title: 'Xoá?' });
  if (!ok) return;
  setLoading(true);
  await deleteRecord();
  setLoading(false);
}
```

---

## Section 5: shadcn/ui Implementation Notes

| Phần | shadcn Base | Ghi chú |
|------|-------------|---------|
| ConfirmDialog modal | `AlertDialog` | Ưu tiên `AlertDialog` (không phải `Dialog`) — có `role="alertdialog"` và `aria-modal` built-in |
| Dialog overlay | `AlertDialogOverlay` | Override `background` bằng `--theme-modal-overlay`, thêm `backdrop-filter: blur(4px)` |
| Dialog panel | `AlertDialogContent` | Override với glass card styles, bỏ default padding shadcn |
| Dialog title | `AlertDialogTitle` | Map sang `<h2 id="confirm-dialog-title">` |
| Dialog description | `AlertDialogDescription` | Map sang `<p id="confirm-dialog-description">` |
| Buttons | `AlertDialogAction` + `AlertDialogCancel` | Override class với btn-glass-danger / btn-glass-outline |
| Toast | `Toaster` (Sonner) | Recommended: shadcn Sonner — built-in stacking, promise, pause-on-hover |
| Toast container | `ToastViewport` | Override `position` cho desktop/mobile |

**Recommended toast library: Sonner**

```bash
npx shadcn@latest add sonner
```

Cài đặt Sonner với custom glass styles:

```typescript
// src/app/layout.tsx
import { Toaster } from '@/components/ui/sonner';

<Toaster
  position="top-right"
  toastOptions={{
    unstyled: true,              // bỏ hết style Sonner default
    classNames: {
      toast: 'glass-toast',     // class CSS custom
      title: 'toast-title',
      description: 'toast-description',
    },
    duration: 4000,
  }}
/>
```

**Lưu ý:** Sonner tự xử lý stacking, pause-on-hover, và promise toast. Chỉ cần override CSS class.
Nếu dùng `radix-ui/react-toast` thay thế: phải tự implement stacking queue và pause logic.

---

## Section 6: Animation Spec

### ConfirmDialog

```css
/* Open — 200ms ease-out (snappy, không quá nhanh) */
@keyframes dialog-open {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(-8px);
  }
  to {
    opacity: 1;
    transform: scale(1.0) translateY(0);
  }
}

/* Close — 150ms ease-in (nhanh hơn một chút để không chặn user) */
.dialog-panel[data-state="open"]  { animation: dialog-open 200ms ease-out forwards; }
.dialog-panel[data-state="closed"] { animation: dialog-open 150ms ease-in reverse forwards; }

/* Overlay — fade riêng biệt */
@keyframes overlay-open {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.dialog-overlay[data-state="open"]  { animation: overlay-open 200ms ease forwards; }
.dialog-overlay[data-state="closed"] { animation: overlay-open 150ms ease reverse forwards; }

/* Reduced motion — bỏ scale/translate, chỉ giữ opacity */
@media (prefers-reduced-motion: reduce) {
  .dialog-panel   { animation: none !important; opacity: 1; }
  .dialog-overlay { animation: none !important; opacity: 1; }
}
```

### AlertToast

```css
/* Desktop: slide-in từ right */
@keyframes toast-slide-in-right {
  from {
    transform: translateX(calc(100% + 16px));
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Mobile: slide-up từ bottom */
@keyframes toast-slide-up {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Exit — fade + collapse height (smooth reflow khi stack shift) */
@keyframes toast-exit {
  to {
    opacity: 0;
    height: 0;
    margin-top: 0;
    padding-top: 0;
    padding-bottom: 0;
  }
}

/* Apply */
.toast[data-enter] { animation: toast-slide-in-right 250ms ease-out; }
.toast[data-exit]  { animation: toast-exit 200ms ease-in forwards; }

@media (max-width: 767px) {
  .toast[data-enter] { animation: toast-slide-up 250ms ease-out; }
}

@media (prefers-reduced-motion: reduce) {
  .toast { animation: none !important; }
}
```

---

## Section 7: Acceptance Criteria

1. Khi `confirmDialog({ variant: 'danger', ... })` được gọi thì modal hiển thị với `border-top: 3px solid rgba(248,113,113,0.6)`, icon Trash2 màu `rgba(248,113,113,0.9)`, nút confirm có `background: rgba(248,113,113,0.15)`.

2. Khi user nhấn phím `ESC` thì modal đóng với animation 150ms và promise resolve `false`.

3. Khi modal mở thì focus tự động đặt vào nút "Huỷ bỏ" (không phải nút xác nhận) để tránh Enter vô tình confirm.

4. Khi user click backdrop overlay thì modal đóng và promise resolve `false` (tương đương cancel).

5. Khi modal đang mở thì focus trap hoạt động: phím Tab chỉ cycle qua Huỷ → Confirm → Close → Huỷ, không ra ngoài modal.

6. Khi user click nút confirm thì modal đóng với animation 150ms và promise resolve `true`.

7. Khi `showToast({ variant: 'success', ... })` được gọi trên desktop thì toast xuất hiện ở `top-right` với slide-in-from-right animation 250ms.

8. Khi toast hiển thị thì progress bar từ từ thu hẹp (width 100% → 0%) trong đúng `duration` ms với `linear` timing.

9. Khi user đặt chuột (hover) lên toast thì progress bar dừng lại (`paused`) — countdown không tiếp tục cho đến khi mouse leave.

10. Khi user click nút `×` trên toast thì toast dismiss với fade-out + height collapse animation.

11. Khi có 2 toast trở lên thì chúng stack vertically với gap 8px, không overlap nhau.

12. Khi có toast thứ 6 được thêm vào thì toast cũ nhất tự dismiss ngay lập tức để stack luôn tối đa 5.

13. Khi viewport < 768px thì toast xuất hiện ở `bottom-center` với `bottom: 72px` (không che mobile nav bar).

14. Khi `showToast({ variant: 'error', duration: 8000 })` được gọi thì toast tồn tại 8 giây trước khi auto-dismiss, không phải 4 giây mặc định.

15. Khi `showToast` có `action` prop thì toast hiển thị nút action với text màu variant-color (ví dụ: `rgba(96,165,250,0.9)` cho info), và click vào nút đó gọi `action.onClick()`.

---

## Section 8: File Structure

```
src/
├── components/
│   ├── dialog/
│   │   ├── ConfirmDialog.tsx          ← Modal component, render via portal vào document.body
│   │   ├── ConfirmDialog.css          ← Animation keyframes (dialog-open, overlay-open)
│   │   └── ConfirmDialogProvider.tsx  ← Context: state queue, openDialog(), resolve logic
│   │
│   └── toast/
│       ├── AlertToast.tsx             ← Single toast item: icon, title, desc, progress bar, action
│       ├── ToastContainer.tsx         ← Stack manager: queue, stacking, position (desktop/mobile)
│       └── ToastProvider.tsx          ← Context: showToast(), dismissToast(), dismissAll()
│
├── lib/
│   └── dialog.ts                     ← Imperative singleton API: confirmDialog(), showToast()
│                                        Dùng được ngoài React tree (utils, service layer)
│
└── hooks/
    └── useDialog.ts                  ← React hook: { confirmDialog, showToast, dismissToast }
                                         Thin wrapper trên context — dùng trong components
```

### Dependency graph

```
layout.tsx
  └── DialogProvider (ConfirmDialogProvider.tsx)
        └── ToastProvider (ToastProvider.tsx)
              └── {children}
              └── ConfirmDialogRoot  → portal → document.body
              └── ToastContainer    → portal → document.body

lib/dialog.ts
  └── singleton ref → DialogProvider context (set on mount)
  └── export: confirmDialog(), showToast(), dismissToast(), dismissAllToasts()

hooks/useDialog.ts
  └── useContext(DialogContext) → { confirmDialog, showToast, ... }
```

### Key implementation constraint

- `ConfirmDialogRoot` chỉ render 1 dialog tại một thời điểm (queue nếu có nhiều concurrent calls)
- `lib/dialog.ts` phải set singleton ref vào context **sau khi** `DialogProvider` mount
- `ToastContainer` dùng `useReducer` để quản lý queue, tránh stale closure trong setTimeout

---

*Spec version 1.0 — C9 UX/UI — 2026-04-23*
*Next action: C1 implement components per spec. C8 QA theo AC Section 7.*
