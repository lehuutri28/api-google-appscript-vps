// POS V1 — Olive Warm Glassmorphism (giống ảnh mẫu)
// Tông: nâu đất + olive + accent vàng-xanh
// Nền: blur gradient ấm

const POS_V1_BG = `radial-gradient(ellipse at 20% 20%, #5a4a2a 0%, transparent 50%),
  radial-gradient(ellipse at 80% 80%, #3d3520 0%, transparent 60%),
  radial-gradient(ellipse at 60% 40%, #6b5a35 0%, transparent 55%),
  linear-gradient(135deg, #2a2418 0%, #1a160e 100%)`;

const v1Styles = {
  root: {
    width: '100%', height: '100%',
    background: POS_V1_BG,
    fontFamily: '"Inter", -apple-system, sans-serif',
    color: '#e8dfc7',
    display: 'flex',
    overflow: 'hidden',
    position: 'relative',
  },
  glass: {
    background: 'linear-gradient(135deg, rgba(255,240,200,0.08) 0%, rgba(180,150,100,0.04) 100%)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(232,223,199,0.12)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 8px 32px rgba(0,0,0,0.3)',
  },
};

const PRODUCTS_V1 = [
  { name: '3Q Caramel 2kg', sku: '8938511825279', price: '185.000đ', stock: 42, cat: 'Trân Châu', tint: '#a8c257' },
  { name: '3Q Caramel 60 gram', sku: '8938511825359', price: '8.500đ', stock: 156, cat: 'Trân Châu', tint: '#e8b84a' },
  { name: '3Q Caramel Safe King 2kg', sku: '8938511825386', price: '65.000đ', stock: 28, cat: 'Trân Châu', tint: '#c77b5a' },
  { name: '3Q Dâu 2kg', sku: '8938511825447', price: '166.000đ', stock: 31, cat: 'Trân Châu', tint: '#d66b7a' },
  { name: '3Q Ngọc Trai 2kg', sku: '8938511825568', price: '146.000đ', stock: 19, cat: 'Trân Châu', tint: '#b8a87a' },
  { name: '3Q Ngọc Trai 60g', sku: '8938511825448', price: '8.500đ', stock: 203, cat: 'Trân Châu', tint: '#d4c89e' },
  { name: '3Q Trà Safe King 2kg', sku: '8938511825585', price: '65.000đ', stock: 14, cat: 'Trà', tint: '#7a9258' },
  { name: '3Q Vải 2kg', sku: '8938511825325', price: '152.000đ', stock: 22, cat: 'Trân Châu', tint: '#e4c67a' },
  { name: 'Americano', sku: 'MN006', price: '35.000đ', stock: 0, cat: 'Cà Phê', tint: '#4a3828' },
  { name: 'Ấm Trà Sứ Nướng', sku: '6756', price: '140.000đ', stock: 8, cat: 'Máy Móc', tint: '#c49460' },
];

const CATEGORIES_V1 = [
  { id: 'all', label: 'Tất cả', count: 248 },
  { id: 'coffee', label: 'Cà Phê', count: 34 },
  { id: 'machine', label: 'Máy Móc', count: 12 },
  { id: 'syrup', label: 'Siro', count: 28 },
  { id: 'wholesale', label: 'Tổng Hợp', count: 45 },
  { id: 'tea', label: 'Trà', count: 62 },
  { id: 'fruit', label: 'Trái Cây', count: 19 },
  { id: 'pearl', label: 'Trân Châu', count: 38, active: true },
];

const CART_V1 = [
  { name: '3Q Caramel 2kg', qty: 2, price: 185000, sku: '...5279' },
  { name: '3Q Dâu 2kg', qty: 1, price: 166000, sku: '...5447' },
  { name: 'Americano', qty: 3, price: 35000, sku: 'MN006' },
];

function IconV1({ name, size = 18, color = 'currentColor' }) {
  const paths = {
    dash: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    box: 'M3 7l9-4 9 4v10l-9 4-9-4V7zM12 3v18M3 7l9 4 9-4',
    chart: 'M3 21V9m6 12V3m6 18v-8m6 8V11',
    card: 'M3 6h18v12H3zM3 10h18M7 15h3',
    bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M9 21h6',
    chat: 'M21 12a9 9 0 1 1-3.5-7L21 3v6h-6',
    gear: 'M12 8v0a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM3 12h2M19 12h2M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
    back: 'M12 19l-7-7 7-7M5 12h14',
    search: 'M21 21l-5-5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
    plus: 'M12 5v14M5 12h14',
    cart: 'M6 6h15l-1.5 9H7.5zM6 6l-1-3H2M9 20a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM18 20a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    receipt: 'M6 2h12v20l-3-2-3 2-3-2-3 2V2zM9 7h6M9 11h6M9 15h4',
    scan: 'M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4M7 7h1M7 12h10M16 7h1M7 17h10',
    clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
    minus: 'M5 12h14',
    down: 'M6 9l6 6 6-6',
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

function PosV1({ brand = 'Passion Link', branch = 'Vua An Toàn · 2056', user = 'Minh Toàn' }) {
  const [activeCat, setActiveCat] = React.useState('pearl');
  const [activeTab, setActiveTab] = React.useState('pos');

  const sidebarItems = [
    { id: 'overview', icon: 'dash', label: 'Tổng quan' },
    { id: 'pos', icon: 'box', label: 'Bán hàng', active: true },
    { id: 'inventory', icon: 'chart', label: 'Kho & Tồn' },
    { id: 'customer', icon: 'card', label: 'Khách hàng' },
    { id: 'notify', icon: 'bell', label: 'Thông báo', badge: 3 },
    { id: 'chat', icon: 'chat', label: 'Tin nhắn' },
  ];

  const subtotal = CART_V1.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = 45000;
  const total = subtotal - discount;
  const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';

  return (
    <div style={v1Styles.root}>
      {/* Noise / grain overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(circle at 15% 85%, rgba(232,184,74,0.12) 0%, transparent 35%), radial-gradient(circle at 85% 15%, rgba(168,194,87,0.08) 0%, transparent 40%)',
        mixBlendMode: 'screen',
      }} />

      {/* ═══ SIDEBAR ═══ */}
      <aside style={{
        width: 72, flexShrink: 0,
        padding: '20px 14px',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 6,
        zIndex: 2,
      }}>
        {/* Avatar */}
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          background: 'linear-gradient(135deg, #a8c257 0%, #7a9258 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 600, color: '#1a160e',
          border: '2px solid rgba(232,223,199,0.25)',
          marginBottom: 12,
          letterSpacing: '-0.02em',
        }}>MT</div>

        {sidebarItems.map(item => (
          <button key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              width: 44, height: 44, borderRadius: 12,
              background: activeTab === item.id
                ? 'linear-gradient(135deg, rgba(168,194,87,0.25), rgba(168,194,87,0.12))'
                : 'transparent',
              border: activeTab === item.id ? '1px solid rgba(168,194,87,0.35)' : '1px solid transparent',
              color: activeTab === item.id ? '#c8dc7a' : 'rgba(232,223,199,0.55)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              position: 'relative',
              transition: 'all 0.15s',
            }}>
            <IconV1 name={item.icon} size={19} />
            {item.badge && (
              <span style={{
                position: 'absolute', top: 6, right: 6,
                width: 7, height: 7, borderRadius: '50%',
                background: '#e8b84a',
                boxShadow: '0 0 6px rgba(232,184,74,0.8)',
              }} />
            )}
          </button>
        ))}

        <div style={{ flex: 1 }} />
        <button style={{
          width: 44, height: 44, borderRadius: 12,
          background: 'transparent', border: 'none',
          color: 'rgba(232,223,199,0.5)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}><IconV1 name="gear" size={19} /></button>
        <button style={{
          width: 44, height: 44, borderRadius: 12,
          background: 'transparent', border: 'none',
          color: 'rgba(232,223,199,0.5)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}><IconV1 name="back" size={19} /></button>
      </aside>

      {/* ═══ MAIN CONTENT ═══ */}
      <main style={{ flex: 1, padding: '20px 20px 20px 0', display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0, zIndex: 1 }}>
        {/* Top bar */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: '#f4ead0' }}>
              Xin chào, {user}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(232,223,199,0.55)', marginTop: 2 }}>
              {branch} · Thứ năm, 23/04/2026
            </div>
          </div>

          <div style={{
            flex: 1, maxWidth: 420, marginLeft: 'auto',
            ...v1Styles.glass,
            borderRadius: 14, padding: '10px 16px',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <IconV1 name="search" size={16} color="rgba(232,223,199,0.5)" />
            <input placeholder="Quét mã vạch, tên sản phẩm, SKU..." style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: '#f4ead0', fontSize: 13, fontFamily: 'inherit',
            }} />
            <div style={{
              padding: '3px 8px', borderRadius: 6,
              background: 'rgba(232,223,199,0.1)',
              fontSize: 10, fontFamily: 'monospace', color: 'rgba(232,223,199,0.6)',
            }}>⌘K</div>
          </div>

          <button style={{
            ...v1Styles.glass,
            borderRadius: 12, padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: 8,
            color: '#f4ead0', fontSize: 12, cursor: 'pointer',
            fontFamily: 'inherit',
          }}>
            <IconV1 name="scan" size={15} />
            Quét QR
          </button>

          <button style={{
            padding: '10px 14px', borderRadius: 12,
            background: 'linear-gradient(135deg, #a8c257 0%, #7a9258 100%)',
            border: '1px solid rgba(168,194,87,0.4)',
            color: '#1a160e', fontSize: 12, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(168,194,87,0.25)',
            fontFamily: 'inherit',
          }}>
            <IconV1 name="clock" size={14} />
            Ca sáng · 08:00
          </button>
        </div>

        {/* KPI strip */}
        <div style={{ display: 'flex', gap: 14 }}>
          {[
            { label: 'Doanh thu hôm nay', val: '4.820.000đ', delta: '+12%', up: true, bar: [40,55,48,62,58,70,85] },
            { label: 'Đơn đã tạo', val: '38', delta: '+6', up: true, bar: [30,45,35,50,42,48,55] },
            { label: 'Trung bình/đơn', val: '126.800đ', delta: '+4%', up: true, bar: [50,48,52,49,55,53,58] },
            { label: 'Sắp hết hàng', val: '7 SKU', delta: 'cần nhập', up: false, bar: [22,30,18,25,15,20,12] },
          ].map((k, i) => (
            <div key={i} style={{
              ...v1Styles.glass,
              flex: 1, borderRadius: 18, padding: '14px 16px',
              display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              <div style={{ fontSize: 11, color: 'rgba(232,223,199,0.6)', letterSpacing: 0.3 }}>
                {k.label}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: '#f4ead0', letterSpacing: '-0.02em' }}>
                  {k.val}
                </div>
                <div style={{
                  fontSize: 10, padding: '2px 7px', borderRadius: 6,
                  color: k.up ? '#c8dc7a' : '#e8b84a',
                  background: k.up ? 'rgba(168,194,87,0.12)' : 'rgba(232,184,74,0.12)',
                  border: `1px solid ${k.up ? 'rgba(168,194,87,0.2)' : 'rgba(232,184,74,0.2)'}`,
                  fontWeight: 500,
                }}>
                  {k.delta}
                </div>
              </div>
              {/* mini sparkline */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 18, marginTop: 2 }}>
                {k.bar.map((h, j) => (
                  <div key={j} style={{
                    flex: 1, height: `${h}%`, borderRadius: 1.5,
                    background: k.up
                      ? `linear-gradient(to top, rgba(168,194,87,0.5), rgba(168,194,87,0.15))`
                      : `linear-gradient(to top, rgba(232,184,74,0.5), rgba(232,184,74,0.15))`,
                  }} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Body grid */}
        <div style={{ flex: 1, display: 'flex', gap: 16, minHeight: 0 }}>
          {/* ── PRODUCT PANEL ── */}
          <section style={{
            ...v1Styles.glass,
            flex: 1, borderRadius: 22, padding: 18,
            display: 'flex', flexDirection: 'column', gap: 14,
            minWidth: 0,
          }}>
            {/* Category pills */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#f4ead0', letterSpacing: '-0.01em' }}>
                Quản Lý Nguyên Liệu
              </div>
              <div style={{ fontSize: 11, color: '#c8dc7a', cursor: 'pointer' }}>+ Tạo sản phẩm</div>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {CATEGORIES_V1.map(c => (
                <button key={c.id}
                  onClick={() => setActiveCat(c.id)}
                  style={{
                    padding: '6px 12px', borderRadius: 9,
                    background: activeCat === c.id
                      ? 'linear-gradient(135deg, rgba(168,194,87,0.28), rgba(168,194,87,0.12))'
                      : 'rgba(232,223,199,0.04)',
                    border: activeCat === c.id
                      ? '1px solid rgba(168,194,87,0.4)'
                      : '1px solid rgba(232,223,199,0.08)',
                    color: activeCat === c.id ? '#dce9a8' : 'rgba(232,223,199,0.7)',
                    fontSize: 11.5, fontWeight: 500,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                  {c.label}
                  <span style={{
                    fontSize: 9.5, padding: '0 5px', borderRadius: 4,
                    background: activeCat === c.id ? 'rgba(26,22,14,0.35)' : 'rgba(232,223,199,0.08)',
                    color: activeCat === c.id ? '#dce9a8' : 'rgba(232,223,199,0.5)',
                  }}>{c.count}</span>
                </button>
              ))}
            </div>

            {/* Product grid */}
            <div style={{
              flex: 1, display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 10,
              overflowY: 'auto',
            }}>
              {PRODUCTS_V1.map((p, i) => (
                <div key={i} style={{
                  background: 'linear-gradient(135deg, rgba(255,240,200,0.06) 0%, rgba(60,50,30,0.2) 100%)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(232,223,199,0.1)',
                  borderRadius: 14, padding: 10,
                  display: 'flex', flexDirection: 'column', gap: 6,
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(168,194,87,0.4)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(232,223,199,0.1)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}>
                  {/* Product image placeholder - color+initial */}
                  <div style={{
                    aspectRatio: '1.3',
                    borderRadius: 10,
                    background: `linear-gradient(135deg, ${p.tint}28 0%, ${p.tint}12 100%)`,
                    border: `1px solid ${p.tint}35`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      fontSize: 22, fontWeight: 700, color: p.tint,
                      letterSpacing: '-0.05em',
                      textShadow: `0 2px 12px ${p.tint}50`,
                    }}>
                      {p.name.split(' ').slice(0, 2).map(w => w[0]).join('')}
                    </div>
                    {/* stock badge */}
                    <div style={{
                      position: 'absolute', top: 5, right: 5,
                      fontSize: 9, padding: '1px 6px', borderRadius: 4,
                      background: p.stock === 0 ? 'rgba(230,100,80,0.25)' : p.stock < 20 ? 'rgba(232,184,74,0.22)' : 'rgba(26,22,14,0.5)',
                      color: p.stock === 0 ? '#ffaa90' : p.stock < 20 ? '#f4d078' : 'rgba(232,223,199,0.7)',
                      border: `1px solid ${p.stock === 0 ? 'rgba(230,100,80,0.3)' : p.stock < 20 ? 'rgba(232,184,74,0.3)' : 'rgba(232,223,199,0.1)'}`,
                      fontWeight: 500,
                    }}>
                      {p.stock === 0 ? 'Hết' : `×${p.stock}`}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 500, color: '#f4ead0', lineHeight: 1.3, marginBottom: 2 }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: 9, color: 'rgba(232,223,199,0.4)', fontFamily: 'monospace' }}>
                      {p.sku}
                    </div>
                  </div>
                  <div style={{
                    fontSize: 13, fontWeight: 600, color: '#e8b84a',
                    letterSpacing: '-0.01em',
                  }}>
                    {p.price}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── CART PANEL ── */}
          <section style={{
            ...v1Styles.glass,
            width: 340, borderRadius: 22, padding: 18,
            display: 'flex', flexDirection: 'column', gap: 14,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#f4ead0' }}>
                  Đơn hàng #2048
                </div>
                <div style={{ fontSize: 10.5, color: 'rgba(232,223,199,0.5)', marginTop: 2 }}>
                  {CART_V1.length} sản phẩm · Bán tại quầy
                </div>
              </div>
              <button style={{
                width: 30, height: 30, borderRadius: 8,
                background: 'rgba(232,223,199,0.06)',
                border: '1px solid rgba(232,223,199,0.1)',
                color: 'rgba(232,223,199,0.7)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
              }}><IconV1 name="trash" size={13} /></button>
            </div>

            {/* Customer */}
            <div style={{
              background: 'rgba(232,223,199,0.04)',
              border: '1px solid rgba(232,223,199,0.08)',
              borderRadius: 12, padding: '10px 12px',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'linear-gradient(135deg, #e8b84a, #c49430)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 600, color: '#1a160e',
              }}>AH</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: '#f4ead0' }}>
                  Anh Hoàng · VIP Gold
                </div>
                <div style={{ fontSize: 10, color: 'rgba(232,223,199,0.5)' }}>
                  0912 345 678 · 1.248 điểm
                </div>
              </div>
              <div style={{ fontSize: 10, color: '#c8dc7a' }}>Đổi</div>
            </div>

            {/* Cart items */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', minHeight: 0 }}>
              {CART_V1.map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 10px', borderRadius: 10,
                  background: 'rgba(232,223,199,0.03)',
                  border: '1px solid rgba(232,223,199,0.06)',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: 'linear-gradient(135deg, rgba(168,194,87,0.2), rgba(168,194,87,0.05))',
                    border: '1px solid rgba(168,194,87,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 600, color: '#c8dc7a',
                  }}>{item.name.split(' ').slice(0,2).map(w=>w[0]).join('')}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 500, color: '#f4ead0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 10, color: 'rgba(232,223,199,0.45)', fontFamily: 'monospace' }}>
                      {item.sku}
                    </div>
                  </div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    background: 'rgba(26,22,14,0.4)', borderRadius: 7, padding: 2,
                  }}>
                    <button style={{ width: 20, height: 20, borderRadius: 5, background: 'transparent', border: 'none', color: 'rgba(232,223,199,0.7)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconV1 name="minus" size={11} /></button>
                    <div style={{ minWidth: 20, textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#f4ead0' }}>{item.qty}</div>
                    <button style={{ width: 20, height: 20, borderRadius: 5, background: 'rgba(168,194,87,0.2)', border: 'none', color: '#c8dc7a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconV1 name="plus" size={11} /></button>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#e8b84a', minWidth: 60, textAlign: 'right' }}>
                    {fmt(item.price * item.qty)}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{
              display: 'flex', flexDirection: 'column', gap: 6,
              padding: '10px 2px',
              borderTop: '1px dashed rgba(232,223,199,0.12)',
            }}>
              {[
                ['Tạm tính', fmt(subtotal), false],
                ['Giảm giá (VIP 10%)', '-' + fmt(discount), false],
                ['Thuế VAT (đã bao gồm)', fmt(Math.round(total * 0.08)), false],
              ].map(([l, v], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'rgba(232,223,199,0.65)' }}>
                  <span>{l}</span><span>{v}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
                <span style={{ fontSize: 12, color: 'rgba(232,223,199,0.7)' }}>Tổng cộng</span>
                <span style={{ fontSize: 22, fontWeight: 700, color: '#e8b84a', letterSpacing: '-0.02em' }}>
                  {fmt(total)}
                </span>
              </div>
            </div>

            {/* Payment methods */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {['Tiền mặt', 'Chuyển khoản', 'Thẻ'].map((m, i) => (
                <button key={i} style={{
                  padding: '8px 4px', borderRadius: 9,
                  background: i === 1 ? 'rgba(168,194,87,0.18)' : 'rgba(232,223,199,0.04)',
                  border: i === 1 ? '1px solid rgba(168,194,87,0.35)' : '1px solid rgba(232,223,199,0.08)',
                  color: i === 1 ? '#dce9a8' : 'rgba(232,223,199,0.7)',
                  fontSize: 10.5, fontWeight: 500,
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>{m}</button>
              ))}
            </div>

            <button style={{
              padding: '14px', borderRadius: 14,
              background: 'linear-gradient(135deg, #a8c257 0%, #7a9258 100%)',
              border: 'none', color: '#1a160e',
              fontSize: 14, fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: '0 6px 20px rgba(168,194,87,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
              letterSpacing: '-0.01em',
            }}>
              Thanh toán · {fmt(total)}
              <IconV1 name="receipt" size={15} color="#1a160e" />
            </button>
          </section>
        </div>
      </main>
    </div>
  );
}

window.PosV1 = PosV1;
