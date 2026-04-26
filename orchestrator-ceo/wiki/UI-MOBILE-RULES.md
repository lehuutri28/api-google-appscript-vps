# UI Mobile Responsive Rules — Tổng Hợp từ TASK-LOG

Nguồn: W34, W25, W18, W15, W13, W35, W37, W39, S11, S10, S7 sessions (2026-04-11 → 2026-04-16)

---

## 1. Responsive Breakpoints (CSS Fixed)

```css
/* Mobile-first approach */
/* Small mobile — 480px and below */
@media (max-width: 480px) {
  /* 1 col grid, 16px padding, compact spacing */
  .grid { grid-template-columns: 1fr; }
  .p-default { padding: 12px; }
  .gap-default { gap: 8px; }
}

/* Mobile — 481px to 768px */
@media (max-width: 768px) {
  /* 2 col grid, responsive padding */
  .grid { grid-template-columns: repeat(2, 1fr); }
  .p-default { padding: 16px; }
  .gap-default { gap: 12px; }
  /* Sidebar collapse */
  .sidebar { width: 0; position: fixed; }
  /* Table scroll */
  table { overflow-x: auto; }
  /* Modal fullscreen */
  .modal { width: 100%; height: 100vh; }
}

/* Tablet/iPad — 769px to 1024px */
@media (max-width: 1024px) {
  /* 3 col grid */
  .grid { grid-template-columns: repeat(3, 1fr); }
  /* Flyout menu (not overlay) */
  .sidebar { width: 64px; }
  .sidebar-menu { position: fixed; left: 64px; }
}

/* Desktop — 1025px and above */
@media (min-width: 1025px) {
  /* 4 col grid, full sidebar */
  .grid { grid-template-columns: repeat(4, 1fr); }
  .sidebar { width: 256px; }
}
```

---

## 2. Component Pattern — Mobile First

### Dashboard KPI Grid (From S7 + W38)

**Rule:** Always 1 div container, not multiple.

```css
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr); /* desktop */
  gap: 16px;
  min-height: 90px;
}

.kpi-card {
  min-height: 90px;
  padding: 16px;
  border-radius: 12px;
}

@media (max-width: 1024px) {
  .kpi-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (max-width: 768px) {
  .kpi-grid { grid-template-columns: repeat(2, 1fr); }
  .kpi-card { min-height: 80px; padding: 12px; }
}

@media (max-width: 480px) {
  .kpi-grid { grid-template-columns: 1fr; }
  .kpi-card { min-height: 70px; padding: 10px; }
}
```

**Why:** S7 fix discovered 8 KPI cards split into 2 separate divs → collapse to 1 column on mobile. Solution: gộp 1 div + responsive grid-cols.

---

### Sidebar Layout (From W34 + W18)

**Rule:** 3 viewport modes (desktop/tablet/mobile) + responsive marginLeft.

```typescript
// React hook
const useViewport = () => {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  if (width < 768) return 'mobile';
  if (width < 1025) return 'tablet';
  return 'desktop';
};

// Component
const Layout = () => {
  const viewport = useViewport();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarWidth = {
    desktop: 256,
    tablet: 64,
    mobile: 0
  }[viewport];

  const mainMarginLeft = mobileOpen ? 256 : sidebarWidth;

  return (
    <>
      <Sidebar
        width={sidebarWidth}
        overlay={viewport === 'mobile'}
      />
      <main style={{ marginLeft: mainMarginLeft, transition: '0.3s' }}>
        {viewport === 'mobile' && (
          <button onClick={() => setMobileOpen(!mobileOpen)}>
            ☰ Menu
          </button>
        )}
      </main>
    </>
  );
};
```

**CSS counterpart:**
```css
/* Desktop: 256px sidebar, main marginLeft */
.layout-desktop .main { margin-left: 256px; }

/* Tablet: 64px sidebar */
@media (max-width: 1024px) {
  .main { margin-left: 64px; }
  .sidebar-label { display: none; } /* hide text */
  .sidebar-icon { display: block; }
}

/* Mobile: overlay sidebar, marginLeft 0 */
@media (max-width: 768px) {
  .main { margin-left: 0; }
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 999;
    background: rgba(10,10,20,0.95);
    width: 256px;
    height: 100vh;
  }
}
```

---

### Chat 3-Column to Tabs (From W34)

**Rule:** Desktop 3 col (contacts | chat | detail) → Mobile tabs (one visible at a time).

```tsx
const ChatLayout = () => {
  const [activeTab, setActiveTab] = useState<'contacts' | 'chat' | 'detail'>('contacts');
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return (
      <>
        <div className="chat-tabs">
          <button onClick={() => setActiveTab('contacts')}>Liên lạc</button>
          <button onClick={() => setActiveTab('chat')}>Chat</button>
          <button onClick={() => setActiveTab('detail')}>Chi tiết</button>
        </div>
        {activeTab === 'contacts' && <ContactsList />}
        {activeTab === 'chat' && <ChatWindow />}
        {activeTab === 'detail' && <ChatDetail />}
      </>
    );
  }

  return (
    <div className="chat-3col">
      <div className="col-1"><ContactsList /></div>
      <div className="col-2"><ChatWindow /></div>
      <div className="col-3"><ChatDetail /></div>
    </div>
  );
};
```

---

### Cart Sidebar → Bottom Sheet Modal (From W34)

**Rule:** Desktop sidebar (right 96px) → Mobile bottom sheet modal (floating button).

```tsx
const POS = () => {
  const [showCartMobile, setShowCartMobile] = useState(false);
  const isMobile = useViewport() === 'mobile';

  if (isMobile) {
    return (
      <>
        {/* Floating add to cart button */}
        <button
          onClick={() => setShowCartMobile(true)}
          className="fixed bottom-6 right-6 z-50 bg-green-600 rounded-full p-4"
        >
          🛒 Cart ({items.length})
        </button>

        {/* Bottom sheet modal */}
        {showCartMobile && (
          <Modal className="mobile-bottom-sheet">
            <CartSummary />
            <CheckoutButton />
          </Modal>
        )}

        {/* Products grid fullwidth */}
        <div className="grid grid-cols-2 gap-3 px-3 pb-20">
          {products.map(p => <ProductCard key={p.id} {...p} />)}
        </div>
      </>
    );
  }

  return (
    <div className="grid grid-cols-3 lg:grid-cols-4">
      <ProductList />
      {/* Sidebar cart on right */}
      <CartSidebar className="col-span-1" />
    </div>
  );
};
```

---

### Tables → Card Layout on Mobile (From W34)

**Rule:** Desktop table scroll → Mobile card list.

```css
/* Desktop: table with overflow-x */
@media (min-width: 769px) {
  .table-container {
    overflow-x: auto;
    min-height: 100%;
  }
  table { width: 100%; }
  table th { white-space: nowrap; }
}

/* Mobile: card layout */
@media (max-width: 768px) {
  table { display: none; }
  .table-cards {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .table-card {
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px;
    padding: 12px;
  }
  .table-card-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  .table-card-label {
    font-weight: 600;
    min-width: 100px;
  }
  .table-card-value {
    text-align: right;
  }
}
```

**React pattern:**
```tsx
const DataTable = ({ data, columns }) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return (
      <div className="table-cards">
        {data.map(row => (
          <div key={row.id} className="table-card">
            {columns.map(col => (
              <div key={col.key} className="table-card-row">
                <span className="table-card-label">{col.label}</span>
                <span className="table-card-value">{row[col.key]}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return <table>...</table>;
};
```

---

## 3. Component Example: materials/page.tsx (POS) — Mobile Best Practice

From W34 + S11 + S10 (but S11/S10 need mobile test).

```tsx
// ✅ DO: Responsive payment modal (S11)
const PaymentModal = () => {
  const isMobile = useViewport() === 'mobile';

  return (
    <Modal className={isMobile ? 'modal-fullscreen' : 'modal-centered'}>
      <div className="payment-modal-content p-4 md:p-6 lg:p-8">
        {/* Method selection: grid responsive */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          {['cash', 'transfer', 'card'].map(method => (
            <button
              key={method}
              className={`
                py-3 px-4 rounded-lg transition
                ${activeMethod === method
                  ? 'bg-green-600 border-2 border-green-400'
                  : 'border border-white/20 hover:border-white/40'
                }
              `}
            >
              {getMethodName(method)}
            </button>
          ))}
        </div>

        {/* Order type: grid responsive */}
        <div className="grid grid-cols-2 gap-3 md:gap-4 mt-4">
          {['counter', 'delivery'].map(type => (
            <button key={type} className="py-3 px-4 rounded-lg">
              {getTypeName(type)}
            </button>
          ))}
        </div>

        {/* Total: responsive font size */}
        <div className="mt-6 pt-4 border-t border-white/10">
          <p className="text-sm md:text-base text-gray-400">TỔNG</p>
          <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-yellow-400">
            {formatVND(total)}
          </p>
        </div>

        {/* Buttons: full width mobile, cân đối desktop */}
        <div className="grid grid-cols-2 gap-2 md:gap-4 mt-6">
          <button className="flex-1 py-3 px-4 rounded-lg border border-white/20">
            Huỷ
          </button>
          <button className="flex-1 py-3 px-4 rounded-lg bg-gradient-to-r from-green-600 to-green-700">
            Xác Nhận
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ❌ DON'T: Inline fixed styles
const BadPaymentModal = () => (
  <Modal style={{ marginLeft: 256 }}>  {/* BREAKS MOBILE! */}
    <div style={{ display: 'flex', gap: '12px' }}>
      <button style={{ flex: 1 }}>Huỷ</button>
      <button style={{ flex: 1 }}>Xác Nhận</button>
    </div>
  </Modal>
);
```

---

## 4. CSS Classes Reference

### Tailwind Responsive Modifiers

```
/* Mobile first */
<div className="
  p-2              /* 8px padding on mobile */
  md:p-4            /* 16px on tablet+ */
  lg:p-6            /* 24px on desktop */
">

<div className="
  grid grid-cols-1  /* 1 col mobile */
  sm:grid-cols-2    /* 2 col @ 640px */
  md:grid-cols-3    /* 3 col @ 768px */
  lg:grid-cols-4    /* 4 col @ 1024px */
">

<div className="
  hidden           /* hidden mobile */
  md:block         /* show @ 768px */
">Content for tablet+</div>

<div className="
  block            /* show mobile */
  lg:hidden        /* hide @ 1024px */
">Mobile menu</div>
```

### Custom CSS Classes

```css
/* Sidebar hide/show label */
.hide-mobile { display: none; }
@media (min-width: 769px) { .hide-mobile { display: block; } }

.show-mobile { display: block; }
@media (min-width: 769px) { .show-mobile { display: none; } }

/* KPI grid unified */
.kpi-grid { /* see Section 2 */ }

/* Calendar grid exclude mobile override */
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  /* Important: don't override on mobile */
}

.modal-fullscreen {
  @media (max-width: 768px) {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }
}
```

---

## 5. Testing Checklist for Mobile

Before commit, verify:

- [ ] Test on max-width: 480px (small phone)
  - [ ] 1 col layouts
  - [ ] Sidebar collapsed / hamburger visible
  - [ ] Buttons full width or 2-col grid
  - [ ] Tables → card layout
  - [ ] Modals fullscreen or bottom sheet
  - [ ] Font sizes readable (min 14px)
  - [ ] Touch targets ≥ 44px (tap-friendly)

- [ ] Test on max-width: 768px (mobile)
  - [ ] 2 col grids
  - [ ] Sidebar icon-only (64px)
  - [ ] Forms stacked vertically
  - [ ] No horizontal scroll (overflow-x: auto OK)

- [ ] Test on max-width: 1024px (iPad)
  - [ ] 3 col grids
  - [ ] Sidebar flyout (not overlay)
  - [ ] Dropdowns positioned correctly

- [ ] Desktop (1025px+)
  - [ ] 4 col grids
  - [ ] Full sidebar (256px)
  - [ ] All features visible

- [ ] Print (@media print)
  - [ ] A5 / 80mm sizes
  - [ ] Receipt format correct
  - [ ] QR code visible

---

## 6. Known Issues Fixed (Avoid Regressions)

| Issue | Root Cause | Fix | Session |
|-------|-----------|-----|---------|
| Mobile sidebar not collapse | CSS breakpoint 768px was 1024px | Use max-width: 768px | W34 |
| Cart sidebar >50% width | Hardcoded w-96 | Bottom sheet modal on mobile | W34 |
| KPI cards 1 col mobile | 2 separate div grids | Gộp 1 div + responsive grid | S7 |
| Modal overflow mobile | No max-width:100% | Add responsive width + padding | S11 |
| Print CSS break mobile | @media print conflicts | Separate print breakpoints | S10 |

---

## 7. Code Review Checklist

When CEO reviews UI code:

- [ ] All `.tsx` files with layout → test `max-width: 768px`
- [ ] Inline style `marginLeft` / `width` / `padding` → use Tailwind
- [ ] Modal / dropdown → check z-index (99999)
- [ ] Grid layout → check Tailwind responsive grid-cols
- [ ] Form input → check touch target ≥ 44px
- [ ] Text → check min font-size 14px mobile
- [ ] Spacing → use `gap` not custom margin
- [ ] Sidebar → use responsive hook, not CSS only

---

*Last Updated: 2026-04-20 (from TASK-LOG analysis W34 + W25 + W18 + S7 + S11 + S10)*
