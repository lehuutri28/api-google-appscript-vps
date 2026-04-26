// POS V2 — Cacao Gold Glassmorphism
// Tông: cà phê đen + gold accent + đỏ brick phụ
// Cảm giác: sang trọng, high-end F&B (speciality coffee / premium tea house)

const POS_V2_BG = `radial-gradient(ellipse at 25% 30%, #4a2f1c 0%, transparent 55%),
  radial-gradient(ellipse at 75% 70%, #2a1810 0%, transparent 60%),
  radial-gradient(ellipse at 50% 50%, #3a2515 0%, transparent 50%),
  linear-gradient(135deg, #1a0e08 0%, #0d0604 100%)`;

const v2Styles = {
  root: {
    width: '100%', height: '100%',
    background: POS_V2_BG,
    fontFamily: '"Inter", -apple-system, sans-serif',
    color: '#efe3ce',
    display: 'flex',
    overflow: 'hidden',
    position: 'relative',
  },
  glass: {
    background: 'linear-gradient(135deg, rgba(220,180,110,0.06) 0%, rgba(60,30,15,0.15) 100%)',
    backdropFilter: 'blur(28px)',
    WebkitBackdropFilter: 'blur(28px)',
    border: '1px solid rgba(212,175,55,0.12)',
    boxShadow: 'inset 0 1px 0 rgba(255,220,160,0.08), 0 10px 40px rgba(0,0,0,0.45)',
  },
};

const GOLD = '#d4af37';
const GOLD_LITE = '#e8c968';
const BRICK = '#c77b5a';

function PosV2({ brand = 'Passion Link', branch = 'Vua An Toàn · 2056', user = 'Minh Toàn' }) {
  const [activeCat, setActiveCat] = React.useState('pearl');

  const categories = [
    { id: 'all', label: 'Tất cả', count: 248 },
    { id: 'coffee', label: 'Cà Phê', count: 34 },
    { id: 'machine', label: 'Máy Móc', count: 12 },
    { id: 'syrup', label: 'Siro', count: 28 },
    { id: 'tea', label: 'Trà', count: 62 },
    { id: 'pearl', label: 'Trân Châu', count: 38 },
    { id: 'fruit', label: 'Trái Cây', count: 19 },
    { id: 'powder', label: 'Bột', count: 26 },
  ];

  const products = [
    { name: '3Q Caramel 2kg', sku: '8938511825279', price: 185000, stock: 42, hot: true },
    { name: '3Q Caramel 60g', sku: '8938511825359', price: 8500, stock: 156 },
    { name: '3Q Caramel Safe King', sku: '8938511825386', price: 65000, stock: 28 },
    { name: '3Q Dâu 2kg', sku: '8938511825447', price: 166000, stock: 31, hot: true },
    { name: '3Q Ngọc Trai 2kg', sku: '8938511825568', price: 146000, stock: 19 },
    { name: '3Q Ngọc Trai 60g', sku: '8938511825448', price: 8500, stock: 203 },
    { name: '3Q Trà Safe King', sku: '8938511825585', price: 65000, stock: 14 },
    { name: '3Q Vải 2kg', sku: '8938511825325', price: 152000, stock: 22 },
    { name: 'Americano', sku: 'MN006', price: 35000, stock: 0 },
  ];

  const cart = [
    { name: '3Q Caramel 2kg', qty: 2, price: 185000 },
    { name: 'Americano', qty: 3, price: 35000 },
    { name: '3Q Vải 2kg', qty: 1, price: 152000 },
  ];

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total = subtotal - 50000;
  const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';

  return (
    <div style={v2Styles.root}>
      {/* Warm highlights */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(circle at 12% 88%, rgba(212,175,55,0.1) 0%, transparent 30%), radial-gradient(circle at 88% 12%, rgba(199,123,90,0.08) 0%, transparent 35%)',
      }} />

      {/* Top bar full width */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 56, padding: '0 24px',
        display: 'flex', alignItems: 'center', gap: 20,
        borderBottom: '1px solid rgba(212,175,55,0.1)',
        background: 'linear-gradient(to bottom, rgba(20,10,4,0.5), transparent)',
        backdropFilter: 'blur(12px)',
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: `linear-gradient(135deg, ${GOLD}, #a07f20)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: '#1a0e08',
            boxShadow: `0 2px 12px ${GOLD}40`,
          }}>VA</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#f5e6c8', letterSpacing: '-0.01em' }}>{brand}</div>
            <div style={{ fontSize: 9.5, color: 'rgba(239,227,206,0.5)', marginTop: -1 }}>POS · {branch}</div>
          </div>
        </div>

        <div style={{ width: 1, height: 24, background: 'rgba(212,175,55,0.15)' }} />

        {['Bán hàng', 'Sản phẩm', 'Đơn hàng', 'Khách hàng', 'Kho'].map((l, i) => (
          <button key={i} style={{
            padding: '6px 12px', borderRadius: 8,
            background: i === 0 ? 'rgba(212,175,55,0.12)' : 'transparent',
            border: i === 0 ? `1px solid ${GOLD}40` : '1px solid transparent',
            color: i === 0 ? GOLD_LITE : 'rgba(239,227,206,0.6)',
            fontSize: 11.5, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
          }}>{l}</button>
        ))}

        <div style={{ flex: 1 }} />

        <div style={{
          padding: '5px 10px', borderRadius: 8,
          background: 'rgba(212,175,55,0.08)',
          border: `1px solid ${GOLD}25`,
          fontSize: 10.5, color: GOLD_LITE, letterSpacing: 0.3,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#7dc17d', boxShadow: '0 0 8px #7dc17d' }} />
          LIVE · Ca sáng 08:00
        </div>

        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: `linear-gradient(135deg, ${GOLD}, ${BRICK})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700, color: '#1a0e08',
          border: `1.5px solid ${GOLD}50`,
        }}>MT</div>
      </div>

      {/* Content */}
      <div style={{
        marginTop: 56, flex: 1, display: 'flex', gap: 16, padding: 16,
        minWidth: 0, zIndex: 1,
      }}>
        {/* Left: categories as vertical rail */}
        <aside style={{
          width: 168, flexShrink: 0,
          ...v2Styles.glass,
          borderRadius: 20, padding: 12,
          display: 'flex', flexDirection: 'column', gap: 4,
        }}>
          <div style={{ fontSize: 10, color: 'rgba(239,227,206,0.5)', letterSpacing: 1, padding: '6px 10px 8px', fontWeight: 600 }}>
            DANH MỤC
          </div>
          {categories.map(c => (
            <button key={c.id}
              onClick={() => setActiveCat(c.id)}
              style={{
                padding: '10px 12px', borderRadius: 10,
                background: activeCat === c.id
                  ? `linear-gradient(90deg, ${GOLD}22 0%, transparent 100%)`
                  : 'transparent',
                border: 'none',
                borderLeft: activeCat === c.id ? `2px solid ${GOLD}` : '2px solid transparent',
                color: activeCat === c.id ? GOLD_LITE : 'rgba(239,227,206,0.7)',
                fontSize: 12, fontWeight: activeCat === c.id ? 600 : 400,
                textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
              <span>{c.label}</span>
              <span style={{ fontSize: 10, color: 'rgba(239,227,206,0.4)', fontFamily: 'monospace' }}>{c.count}</span>
            </button>
          ))}

          <div style={{ flex: 1 }} />
          <div style={{
            margin: 6, padding: 10, borderRadius: 10,
            background: `linear-gradient(135deg, ${GOLD}15, ${BRICK}10)`,
            border: `1px solid ${GOLD}25`,
          }}>
            <div style={{ fontSize: 10, color: 'rgba(239,227,206,0.6)' }}>Doanh thu hôm nay</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: GOLD_LITE, letterSpacing: '-0.02em', marginTop: 2 }}>
              4.820.000đ
            </div>
            <div style={{ fontSize: 9.5, color: '#7dc17d', marginTop: 2 }}>↑ 12% so với hôm qua</div>
          </div>
        </aside>

        {/* Center: search + products */}
        <section style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          {/* search row */}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{
              flex: 1,
              ...v2Styles.glass,
              borderRadius: 14, padding: '12px 16px',
              display: 'flex', alignItems: 'center', gap: 10,
              border: `1px solid ${GOLD}20`,
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" /><path d="M21 21l-5-5" />
              </svg>
              <input placeholder="Quét mã vạch hoặc tìm theo tên, SKU..." style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: '#f5e6c8', fontSize: 13, fontFamily: 'inherit',
              }} />
              <div style={{ fontSize: 10, fontFamily: 'monospace', color: 'rgba(239,227,206,0.5)' }}>⌘ K</div>
            </div>
            {[
              { icon: '⚡', label: 'Nhanh' },
              { icon: '📋', label: 'Lịch sử' },
              { icon: '⇋', label: 'Đổi trả' },
            ].map((a, i) => (
              <button key={i} style={{
                padding: '0 14px', borderRadius: 14,
                ...v2Styles.glass,
                color: 'rgba(239,227,206,0.85)', fontSize: 11.5, fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: 6,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
                <span style={{ fontSize: 14 }}>{a.icon}</span> {a.label}
              </button>
            ))}
          </div>

          {/* product grid */}
          <div style={{
            ...v2Styles.glass,
            flex: 1, borderRadius: 20, padding: 16,
            display: 'flex', flexDirection: 'column', gap: 12,
            minHeight: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#f5e6c8', letterSpacing: '-0.01em' }}>
                  {categories.find(c => c.id === activeCat)?.label} · {categories.find(c => c.id === activeCat)?.count} sản phẩm
                </div>
                <div style={{ fontSize: 10.5, color: 'rgba(239,227,206,0.5)', marginTop: 2 }}>
                  Sắp xếp theo: bán chạy tuần này
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                {['Grid', 'List'].map((v, i) => (
                  <button key={i} style={{
                    padding: '5px 10px', borderRadius: 7,
                    background: i === 0 ? `${GOLD}18` : 'transparent',
                    border: `1px solid ${i === 0 ? GOLD + '35' : 'rgba(239,227,206,0.08)'}`,
                    color: i === 0 ? GOLD_LITE : 'rgba(239,227,206,0.55)',
                    fontSize: 10.5, cursor: 'pointer', fontFamily: 'inherit',
                  }}>{v}</button>
                ))}
              </div>
            </div>

            <div style={{
              flex: 1, display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 12, overflowY: 'auto',
            }}>
              {products.map((p, i) => (
                <div key={i} style={{
                  background: 'linear-gradient(155deg, rgba(60,30,12,0.4) 0%, rgba(20,8,4,0.6) 100%)',
                  border: `1px solid ${p.stock === 0 ? 'rgba(199,123,90,0.2)' : 'rgba(212,175,55,0.12)'}`,
                  borderRadius: 16, padding: 14,
                  display: 'flex', flexDirection: 'column', gap: 10,
                  cursor: p.stock === 0 ? 'not-allowed' : 'pointer',
                  opacity: p.stock === 0 ? 0.55 : 1,
                  position: 'relative', overflow: 'hidden',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => p.stock > 0 && (e.currentTarget.style.borderColor = GOLD + '40')}
                onMouseLeave={e => p.stock > 0 && (e.currentTarget.style.borderColor = 'rgba(212,175,55,0.12)')}>
                  {p.hot && (
                    <div style={{
                      position: 'absolute', top: 0, right: 0,
                      padding: '3px 8px 3px 10px',
                      fontSize: 9, fontWeight: 700, color: '#1a0e08',
                      background: `linear-gradient(90deg, ${GOLD}, ${GOLD_LITE})`,
                      borderBottomLeftRadius: 10, letterSpacing: 0.5,
                    }}>HOT</div>
                  )}
                  <div style={{
                    aspectRatio: '1.4',
                    borderRadius: 10,
                    background: `
                      repeating-linear-gradient(45deg,
                        rgba(212,175,55,0.08) 0,
                        rgba(212,175,55,0.08) 6px,
                        rgba(212,175,55,0.03) 6px,
                        rgba(212,175,55,0.03) 12px)`,
                    border: `1px dashed ${GOLD}25`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, color: 'rgba(212,175,55,0.5)',
                    fontFamily: 'monospace', letterSpacing: 1,
                  }}>
                    ẢNH SP
                  </div>
                  <div>
                    <div style={{ fontSize: 11.5, fontWeight: 500, color: '#f5e6c8', lineHeight: 1.35, minHeight: 30 }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: 9, color: 'rgba(239,227,206,0.35)', fontFamily: 'monospace', marginTop: 2 }}>
                      {p.sku}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: GOLD_LITE, letterSpacing: '-0.01em' }}>
                      {fmt(p.price)}
                    </div>
                    <div style={{
                      fontSize: 9.5, padding: '2px 7px', borderRadius: 5,
                      background: p.stock === 0 ? 'rgba(220,90,70,0.2)' : p.stock < 20 ? 'rgba(232,184,74,0.15)' : 'rgba(125,193,125,0.15)',
                      color: p.stock === 0 ? '#ec9080' : p.stock < 20 ? '#e8b84a' : '#8dd08d',
                      fontWeight: 500,
                    }}>
                      {p.stock === 0 ? 'Hết' : `Tồn ${p.stock}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right: cart */}
        <section style={{
          width: 320, flexShrink: 0,
          ...v2Styles.glass,
          borderRadius: 20, padding: 16,
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#f5e6c8' }}>Hoá đơn #2048</div>
              <div style={{ fontSize: 10.5, color: 'rgba(239,227,206,0.5)', marginTop: 2 }}>
                Bàn số 3 · {cart.length} món
              </div>
            </div>
            <div style={{
              fontSize: 10, padding: '3px 8px', borderRadius: 6,
              background: `${GOLD}15`, color: GOLD_LITE,
              border: `1px solid ${GOLD}25`,
            }}>Tạm lưu</div>
          </div>

          {/* Customer */}
          <div style={{
            background: `linear-gradient(135deg, ${GOLD}10, transparent)`,
            border: `1px solid ${GOLD}25`,
            borderRadius: 12, padding: '10px 12px',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: `linear-gradient(135deg, ${GOLD}, ${BRICK})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: '#1a0e08',
            }}>AH</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#f5e6c8', display: 'flex', alignItems: 'center', gap: 6 }}>
                Anh Hoàng
                <span style={{
                  fontSize: 8.5, padding: '1px 5px', borderRadius: 3,
                  background: `${GOLD}25`, color: GOLD_LITE, fontWeight: 700,
                  letterSpacing: 0.5,
                }}>VIP</span>
              </div>
              <div style={{ fontSize: 10, color: 'rgba(239,227,206,0.5)', marginTop: 1 }}>
                0912 345 678 · 1.248 điểm
              </div>
            </div>
          </div>

          {/* Items */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', minHeight: 0 }}>
            {cart.map((item, i) => (
              <div key={i} style={{
                padding: '10px 12px', borderRadius: 10,
                background: 'rgba(239,227,206,0.03)',
                borderLeft: `2px solid ${GOLD}40`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 500, color: '#f5e6c8', flex: 1 }}>{item.name}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: GOLD_LITE, marginLeft: 8 }}>
                    {fmt(item.price * item.qty)}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: 10, color: 'rgba(239,227,206,0.5)' }}>
                    {fmt(item.price)} × {item.qty}
                  </div>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'rgba(10,4,2,0.4)', borderRadius: 6, padding: 2,
                  }}>
                    <button style={{ width: 20, height: 20, borderRadius: 4, background: 'transparent', border: 'none', color: 'rgba(239,227,206,0.6)', cursor: 'pointer', fontSize: 13, lineHeight: 1 }}>−</button>
                    <div style={{ minWidth: 18, textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#f5e6c8' }}>{item.qty}</div>
                    <button style={{ width: 20, height: 20, borderRadius: 4, background: `${GOLD}25`, border: 'none', color: GOLD_LITE, cursor: 'pointer', fontSize: 13, lineHeight: 1 }}>+</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div style={{
            padding: 12, borderRadius: 12,
            background: 'rgba(10,4,2,0.35)',
            border: '1px solid rgba(212,175,55,0.1)',
            display: 'flex', flexDirection: 'column', gap: 5,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(239,227,206,0.65)' }}>
              <span>Tạm tính</span><span>{fmt(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#8dd08d' }}>
              <span>Giảm (VIP Gold)</span><span>-{fmt(50000)}</span>
            </div>
            <div style={{ height: 1, background: 'rgba(212,175,55,0.1)', margin: '4px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 12, color: 'rgba(239,227,206,0.7)' }}>Khách cần trả</span>
              <span style={{ fontSize: 22, fontWeight: 700, color: GOLD_LITE, letterSpacing: '-0.02em' }}>
                {fmt(total)}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {[
              { l: 'Tiền mặt', k: 'F1' },
              { l: 'Chuyển khoản', k: 'F2', active: true },
              { l: 'Thẻ', k: 'F3' },
            ].map((m, i) => (
              <button key={i} style={{
                padding: '9px 4px', borderRadius: 9,
                background: m.active ? `${GOLD}18` : 'rgba(239,227,206,0.04)',
                border: m.active ? `1px solid ${GOLD}45` : '1px solid rgba(239,227,206,0.08)',
                color: m.active ? GOLD_LITE : 'rgba(239,227,206,0.7)',
                fontSize: 11, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', flexDirection: 'column', gap: 1,
              }}>
                <span>{m.l}</span>
                <span style={{ fontSize: 8.5, opacity: 0.55, fontFamily: 'monospace' }}>{m.k}</span>
              </button>
            ))}
          </div>

          <button style={{
            padding: '14px', borderRadius: 12,
            background: `linear-gradient(135deg, ${GOLD} 0%, #b89028 100%)`,
            border: 'none', color: '#1a0e08',
            fontSize: 14, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit',
            boxShadow: `0 6px 24px ${GOLD}35, inset 0 1px 0 rgba(255,240,180,0.3)`,
            letterSpacing: '-0.01em',
          }}>
            Thanh toán · {fmt(total)}
          </button>
        </section>
      </div>
    </div>
  );
}

window.PosV2 = PosV2;
