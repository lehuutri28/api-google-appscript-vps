// Shared design tokens + helpers + icons for V3 Tea Garden family
window.V3 = {
  TEA: '#6b8e4e',
  TEA_DK: '#4a6b35',
  CLAY: '#c77b5a',
  CLAY_DK: '#a56043',
  INK: '#f0e8d8',
  INK_SOFT: 'rgba(240,232,216,0.72)',
  INK_MUTE: 'rgba(240,232,216,0.48)',
  CREAM: '#f5efe2',
  CREAM_DK: '#e8dcc6',
  WARN: '#c89838',
  OK: '#6b8e4e',

  bgImage: 'https://phache.com.vn/upload/gallery/file-2026-04-01t153331-687.jpg',
  bgBase: `linear-gradient(135deg, rgba(35,55,40,0.78) 0%, rgba(25,45,38,0.82) 100%), url('https://phache.com.vn/upload/gallery/file-2026-04-01t153331-687.jpg')`,

  glass: {
    background: 'linear-gradient(135deg, rgba(20,32,26,0.72) 0%, rgba(28,40,32,0.78) 100%)',
    backdropFilter: 'blur(20px) saturate(130%)',
    WebkitBackdropFilter: 'blur(20px) saturate(130%)',
    border: '1px solid rgba(255,240,200,0.12)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,240,200,0.08)',
  },

  fmt: (n) => n.toLocaleString('vi-VN') + 'đ',
  font: "'Inter', -apple-system, sans-serif",
};

// Screen shell: viewport container with bg + botanical circles
window.V3Shell = function V3Shell({ children, style, label }) {
  return (
    <div data-screen-label={label} style={{
      width:'100%', height:'100%',
      background: V3.bgBase,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      fontFamily: V3.font,
      color: V3.INK,
      display:'flex', overflow:'hidden',
      position:'relative',
      ...style,
    }}>
      <div style={{
        position:'absolute', inset:0,
        background:'radial-gradient(ellipse at 30% 20%, rgba(107,142,78,0.18) 0%, transparent 60%), radial-gradient(ellipse at 80% 90%, rgba(199,123,90,0.12) 0%, transparent 55%)',
        pointerEvents:'none',
      }}/>
      {children}
    </div>
  );
};
