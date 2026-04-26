// POS V3 — Tea Garden: tươi sáng, xanh trà + kem
// Glassmorphism nền kem, accent xanh trà matcha + terracotta
// Ban ngày dễ đọc, vibe "thảo mộc"

const POS_V3_BG = `radial-gradient(ellipse at 20% 15%, #d8e4cc 0%, transparent 55%),
  radial-gradient(ellipse at 85% 85%, #e8d9c4 0%, transparent 50%),
  radial-gradient(ellipse at 50% 50%, #f0e8d8 0%, transparent 60%),
  linear-gradient(135deg, #f5efe2 0%, #e8dcc6 100%)`;

const v3Styles = {
  root: {
    width: '100%', height: '100%',
    background: POS_V3_BG,
    fontFamily: '"Inter", -apple-system, sans-serif',
    color: '#3a3528',
    display: 'flex',
    overflow: 'hidden',
    position: 'relative',
  },
  glass: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,250,235,0.3) 100%)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.7)',
    boxShadow: '0 8px 32px rgba(90,70,30,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
  },
};

const TEA = '#6b8e4e';
const TEA_DK = '#4a6b35';
const CLAY = '#c77b5a';
const INK = '#2d2a1e';

function PosV3({ brand = 'Passion Link', branch = 'Vua An Toàn · 2056', user = 'Minh Toàn' }) {
  const [activeCat, setActiveCat] = React.useState('pearl');

  const cats = [
    { id: 'all', label: 'Tất cả', icon: '☰', count: 248 },
    { id: 'coffee', label: 'Cà Phê', icon: '◉', count: 34 },
    { id: 'tea', label: 'Trà', icon: '❋', count: 62 },
    { id: 'pearl', label: 'Trân Châu', icon: '●', count: 38 },
    { id: 'syrup', label: 'Siro', icon: '◐', count: 28 },
    { id: 'fruit', label: 'Trái Cây', icon: '✿', count: 19 },
    { id: 'powder', label: 'Bột', icon: '▦', count: 26 },
  ];

  const products = [
    { name: '3Q Caramel 2kg', sku: '...5279', price: 185000, stock: 42, tag: 'Best' },
    { name: '3Q Caramel 60g', sku: '...5359', price: 8500, stock: 156 },
    { name: '3Q Caramel Safe King', sku: '...5386', price: 65000, stock: 28 },
    { name: '3Q Dâu 2kg', sku: '...5447', price: 166000, stock: 31, tag: 'New' },
    { name: '3Q Ngọc Trai 2kg', sku: '...5568', price: 146000, stock: 19 },
    { name: '3Q Ngọc Trai 60g', sku: '...5448', price: 8500, stock: 203 },
    { name: '3Q Trà Safe King', sku: '...5585', price: 65000, stock: 14 },
    { name: '3Q Vải 2kg', sku: '...5325', price: 152000, stock: 22 },
    { name: 'Americano', sku: 'MN006', price: 35000, stock: 0 },
  ];

  const cart = [
    { name: '3Q Caramel 2kg', qty: 2, price: 185000 },
    { name: '3Q Dâu 2kg', qty: 1, price: 166000 },
    { name: 'Americano', qty: 2, price: 35000 },
  ];

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total = subtotal - 48000;
  const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';

  return (
    <div style={v3Styles.root}>
      {/* Botanical accent */}
      <div style={{
        position: 'absolute', top: -60, right: -60, width: 320, height: 320,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${TEA}15 0%, transparent 65%)`,
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: -80, left: -40, width: 280, height: 280,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${CLAY}18 0%, transparent 60%)`,
        pointerEvents: 'none',
      }} />

      {/* Sidebar */}
      <aside style={{
        width: 200, flexShrink: 0, padding: 16,
        display: 'flex', flexDirection: 'column', gap: 14, zIndex: 2,
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 6px' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: `linear-gradient(135deg, ${TEA}, ${TEA_DK})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#f5efe2', fontSize: 15, fontWeight: 700,
            letterSpacing: '-0.03em',
            boxShadow: `0 4px 14px ${TEA}40`,
          }}>立</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: INK, letterSpacing: '-0.02em' }}>{brand}</div>
            <div style={{ fontSize: 9.5, color: 'rgba(45,42,30,0.55)' }}>POS · v2.4</div>
          </div>
        </div>

        {/* User card */}
        <div style={{
          ...v3Styles.glass,
          borderRadius: 14, padding: 12,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: `linear-gradient(135deg, ${CLAY}, #a56043)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 13, fontWeight: 600,
          }}>MT</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: INK }}>{user}</div>
            <div style={{ fontSize: 9.5, color: 'rgba(45,42,30,0.55)' }}>Thu ngân · Ca sáng</div>
          </div>
        </div>

        {/* Nav */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: 9.5, color: 'rgba(45,42,30,0.45)', letterSpacing: 1.2, fontWeight: 600, padding: '4px 10px 6px' }}>
            BÁN HÀNG
          </div>
          {[
            { label: 'POS bán hàng', icon: '◧', active: true, badge: 3 },
            { label: 'Đơn hàng', icon: '▤' },
            { label: 'Khách hàng', icon: '◎' },
            { label: 'Bàn / Phòng', icon: '⊞' },
          ].map((n, i) => (
            <button key={i} style={{
              padding: '9px 12px', borderRadius: 10,
              background: n.active ? `linear-gradient(90deg, ${TEA}22, ${TEA}08)` : 'transparent',
              border: 'none',
              color: n.active ? TEA_DK : 'rgba(45,42,30,0.75)',
              fontSize: 12, fontWeight: n.active ? 600 : 500,
              textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 13, width: 16, textAlign: 'center', color: n.active ? TEA : 'rgba(45,42,30,0.5)' }}>{n.icon}</span>
              <span style={{ flex: 1 }}>{n.label}</span>
              {n.badge && (
                <span style={{
                  fontSize: 9, padding: '1px 6px', borderRadius: 10,
                  background: CLAY, color: '#fff', fontWeight: 600,
                }}>{n.badge}</span>
              )}
            </button>
          ))}

          <div style={{ fontSize: 9.5, color: 'rgba(45,42,30,0.45)', letterSpacing: 1.2, fontWeight: 600, padding: '12px 10px 6px' }}>
            QUẢN TRỊ
          </div>
          {[
            { label: 'Sản phẩm', icon: '⬢' },
            { label: 'Kho & Tồn', icon: '▦' },
            { label: 'Báo cáo', icon: '◈' },
            { label: 'Cài đặt', icon: '⚙' },
          ].map((n, i) => (
            <button key={i} style={{
              padding: '9px 12px', borderRadius: 10,
              background: 'transparent', border: 'none',
              color: 'rgba(45,42,30,0.75)',
              fontSize: 12, fontWeight: 500,
              textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 13, width: 16, textAlign: 'center', color: 'rgba(45,42,30,0.5)' }}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        {/* Store status */}
        <div style={{
          ...v3Styles.glass,
          borderRadius: 14, padding: 12,
          display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: TEA, boxShadow: `0 0 8px ${TEA}` }} />
            <span style={{ fontSize: 10.5, fontWeight: 600, color: INK }}>Cửa hàng mở</span>
          </div>
          <div style={{ fontSize: 10, color: 'rgba(45,42,30,0.6)', lineHeight: 1.4 }}>
            {branch}<br />Mở từ 08:00 · còn 8h
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: '16px 16px 16px 0', display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0, zIndex: 1 }}>
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: '-0.025em' }}>
              Bán hàng tại quầy
            </div>
            <div style={{ fontSize: 11, color: 'rgba(45,42,30,0.6)', marginTop: 2 }}>
              Thứ năm, 23/04/2026 · 38 đơn hôm nay · Doanh thu 4.820.000đ
            </div>
          </div>

          <div style={{
            flex: 1, maxWidth: 380, marginLeft: 'auto',
            ...v3Styles.glass,
            borderRadius: 12, padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(45,42,30,0.5)" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" /><path d="M21 21l-5-5" />
            </svg>
            <input placeholder="Tìm sản phẩm, quét mã vạch..." style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: INK, fontSize: 12.5, fontFamily: 'inherit',
            }} />
          </div>

          <button style={{
            padding: '10px 14px', borderRadius: 12,
            ...v3Styles.glass,
            color: INK, fontSize: 11.5, fontWeight: 500,
            display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            fontFamily: 'inherit',
          }}>◫ Quét QR</button>

          <button style={{
            padding: '10px 16px', borderRadius: 12,
            background: `linear-gradient(135deg, ${TEA}, ${TEA_DK})`,
            border: 'none', color: '#f5efe2',
            fontSize: 11.5, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
            boxShadow: `0 4px 14px ${TEA}45`,
            fontFamily: 'inherit',
          }}>+ Đơn mới</button>
        </div>

        {/* Category chips */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: 'rgba(45,42,30,0.55)', letterSpacing: 1, marginRight: 6 }}>
            DANH MỤC
          </div>
          {cats.map(c => (
            <button key={c.id}
              onClick={() => setActiveCat(c.id)}
              style={{
                padding: '7px 14px', borderRadius: 20,
                background: activeCat === c.id ? TEA_DK : 'rgba(255,255,255,0.55)',
                border: activeCat === c.id ? `1px solid ${TEA_DK}` : '1px solid rgba(255,255,255,0.8)',
                color: activeCat === c.id ? '#f5efe2' : INK,
                fontSize: 11.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', gap: 7,
                boxShadow: activeCat === c.id ? `0 4px 12px ${TEA_DK}35` : '0 2px 6px rgba(90,70,30,0.06)',
              }}>
              <span style={{ fontSize: 11, opacity: 0.85 }}>{c.icon}</span>
              {c.label}
              <span style={{
                fontSize: 9.5,
                color: activeCat === c.id ? 'rgba(245,239,226,0.7)' : 'rgba(45,42,30,0.5)',
                fontFamily: 'monospace',
              }}>{c.count}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex: 1, display: 'flex', gap: 14, minHeight: 0 }}>
          {/* Products */}
          <div style={{
            flex: 1,
            ...v3Styles.glass,
            borderRadius: 20, padding: 16,
            display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0,
          }}>
            {/* KPI row */}
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { l: 'Đơn đã tạo', v: '38', sub: '+6 so với hôm qua', c: TEA },
                { l: 'Doanh thu', v: '4.82tr', sub: '↑ 12%', c: CLAY },
                { l: 'TB / đơn', v: '126.800đ', sub: '↑ 4%', c: TEA },
                { l: 'Sắp hết', v: '7 SKU', sub: 'cần nhập', c: '#c89838' },
              ].map((k, i) => (
                <div key={i} style={{
                  flex: 1, padding: '10px 12px', borderRadius: 12,
                  background: `linear-gradient(135deg, ${k.c}18, ${k.c}05)`,
                  border: `1px solid ${k.c}25`,
                }}>
                  <div style={{ fontSize: 10, color: 'rgba(45,42,30,0.6)', marginBottom: 4 }}>{k.l}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: INK, letterSpacing: '-0.02em' }}>{k.v}</div>
                  <div style={{ fontSize: 9.5, color: k.c, marginTop: 2, fontWeight: 500 }}>{k.sub}</div>
                </div>
              ))}
            </div>

            {/* Section title */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: INK }}>
                Trân Châu · <span style={{ color: 'rgba(45,42,30,0.5)', fontWeight: 400 }}>38 sản phẩm</span>
              </div>
              <div style={{ fontSize: 10.5, color: 'rgba(45,42,30,0.55)' }}>Sắp xếp: Bán chạy ↓</div>
            </div>

            <div style={{
              flex: 1, display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 10, overflowY: 'auto',
            }}>
              {products.map((p, i) => (
                <div key={i} style={{
                  background: 'rgba(255,255,255,0.7)',
                  border: '1px solid rgba(255,255,255,0.9)',
                  borderRadius: 14, padding: 12,
                  display: 'flex', flexDirection: 'column', gap: 8,
                  cursor: p.stock === 0 ? 'not-allowed' : 'pointer',
                  opacity: p.stock === 0 ? 0.5 : 1,
                  position: 'relative',
                  boxShadow: '0 4px 14px rgba(90,70,30,0.06)',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => p.stock > 0 && (e.currentTarget.style.transform = 'translateY(-3px)', e.currentTarget.style.boxShadow = '0 8px 22px rgba(90,70,30,0.12)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)', e.currentTarget.style.boxShadow = '0 4px 14px rgba(90,70,30,0.06)')}>
                  {p.tag && (
                    <div style={{
                      position: 'absolute', top: 8, left: 8,
                      fontSize: 8.5, fontWeight: 700,
                      padding: '2px 7px', borderRadius: 5,
                      background: p.tag === 'New' ? CLAY : TEA_DK,
                      color: '#f5efe2', letterSpacing: 0.5,
                    }}>{p.tag.toUpperCase()}</div>
                  )}
                  <div style={{
                    aspectRatio: '1.3',
                    borderRadius: 10,
                    background: `
                      repeating-linear-gradient(135deg,
                        ${TEA}12 0,
                        ${TEA}12 5px,
                        ${TEA}06 5px,
                        ${TEA}06 10px)`,
                    border: `1px solid ${TEA}20`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9.5, color: `${TEA_DK}`,
                    fontFamily: 'monospace', letterSpacing: 1,
                  }}>
                    ẢNH SP
                  </div>
                  <div style={{ minHeight: 30 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: INK, lineHeight: 1.3 }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: 9.5, color: 'rgba(45,42,30,0.45)', fontFamily: 'monospace', marginTop: 2 }}>
                      {p.sku}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: TEA_DK, letterSpacing: '-0.01em' }}>
                      {fmt(p.price)}
                    </div>
                    <div style={{
                      fontSize: 9.5, padding: '2px 6px', borderRadius: 4,
                      background: p.stock === 0 ? `${CLAY}20` : p.stock < 20 ? '#c8983820' : `${TEA}18`,
                      color: p.stock === 0 ? CLAY : p.stock < 20 ? '#8a6a28' : TEA_DK,
                      fontWeight: 600,
                    }}>
                      {p.stock === 0 ? 'Hết' : p.stock}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div style={{
            width: 324, flexShrink: 0,
            ...v3Styles.glass,
            borderRadius: 20, padding: 16,
            display: 'flex', flexDirection: 'column', gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: INK }}>Đơn #2048</div>
                <div style={{ fontSize: 10.5, color: 'rgba(45,42,30,0.55)', marginTop: 2 }}>{cart.length} món · Bán tại quầy</div>
              </div>
              <button style={{
                padding: '5px 10px', borderRadius: 8,
                background: 'rgba(255,255,255,0.6)',
                border: '1px solid rgba(255,255,255,0.9)',
                color: CLAY, fontSize: 10.5, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>Xoá hết</button>
            </div>

            {/* Customer */}
            <div style={{
              background: `linear-gradient(135deg, ${TEA}12, transparent)`,
              border: `1px solid ${TEA}25`,
              borderRadius: 12, padding: '10px 12px',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: `linear-gradient(135deg, ${CLAY}, #a56043)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700, color: '#fff',
              }}>AH</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: INK, display: 'flex', alignItems: 'center', gap: 5 }}>
                  Anh Hoàng
                  <span style={{ fontSize: 8.5, padding: '1px 5px', borderRadius: 3, background: TEA_DK, color: '#f5efe2', fontWeight: 700, letterSpacing: 0.4 }}>VIP</span>
                </div>
                <div style={{ fontSize: 10, color: 'rgba(45,42,30,0.55)', marginTop: 1 }}>1.248 điểm thưởng</div>
              </div>
              <button style={{
                background: 'transparent', border: 'none',
                color: TEA_DK, fontSize: 10.5, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>Đổi</button>
            </div>

            {/* items */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', minHeight: 0 }}>
              {cart.map((item, i) => (
                <div key={i} style={{
                  padding: '10px 12px', borderRadius: 10,
                  background: 'rgba(255,255,255,0.55)',
                  border: '1px solid rgba(255,255,255,0.8)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: INK, flex: 1 }}>{item.name}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: TEA_DK, marginLeft: 8 }}>
                      {fmt(item.price * item.qty)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 10, color: 'rgba(45,42,30,0.55)' }}>{fmt(item.price)} / món</div>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      background: '#f0e8d8', borderRadius: 6, padding: 2,
                    }}>
                      <button style={{ width: 20, height: 20, borderRadius: 4, background: 'transparent', border: 'none', color: INK, cursor: 'pointer', fontSize: 13 }}>−</button>
                      <div style={{ minWidth: 18, textAlign: 'center', fontSize: 11, fontWeight: 700, color: INK }}>{item.qty}</div>
                      <button style={{ width: 20, height: 20, borderRadius: 4, background: TEA_DK, border: 'none', color: '#f5efe2', cursor: 'pointer', fontSize: 13 }}>+</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{
              padding: '10px 2px',
              borderTop: '1px dashed rgba(45,42,30,0.15)',
              display: 'flex', flexDirection: 'column', gap: 5,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(45,42,30,0.65)' }}>
                <span>Tạm tính</span><span>{fmt(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: TEA_DK, fontWeight: 500 }}>
                <span>Giảm (VIP)</span><span>-{fmt(48000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
                <span style={{ fontSize: 12, color: INK, fontWeight: 500 }}>Tổng</span>
                <span style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: '-0.02em' }}>
                  {fmt(total)}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
              {['Tiền mặt', 'Chuyển khoản', 'Thẻ'].map((m, i) => (
                <button key={i} style={{
                  padding: '8px 4px', borderRadius: 9,
                  background: i === 1 ? `${TEA_DK}18` : 'rgba(255,255,255,0.5)',
                  border: i === 1 ? `1px solid ${TEA_DK}45` : '1px solid rgba(255,255,255,0.8)',
                  color: i === 1 ? TEA_DK : 'rgba(45,42,30,0.75)',
                  fontSize: 10.5, fontWeight: i === 1 ? 600 : 500,
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>{m}</button>
              ))}
            </div>

            <button style={{
              padding: '14px', borderRadius: 12,
              background: `linear-gradient(135deg, ${TEA} 0%, ${TEA_DK} 100%)`,
              border: 'none', color: '#f5efe2',
              fontSize: 14, fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: `0 6px 18px ${TEA}40`,
              letterSpacing: '-0.01em',
            }}>
              Thanh toán · {fmt(total)}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

window.PosV3 = PosV3;
