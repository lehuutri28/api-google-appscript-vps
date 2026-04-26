// Shared design tokens + helpers + icons for V3 Tea Garden family
window.V3 = {
  TEA: '#6b8e4e',
  TEA_DK: '#4a6b35',
  CLAY: '#c77b5a',
  CLAY_DK: '#a56043',
  INK: '#2d2a1e',
  INK_SOFT: 'rgba(45,42,30,0.65)',
  INK_MUTE: 'rgba(45,42,30,0.45)',
  CREAM: '#f5efe2',
  CREAM_DK: '#e8dcc6',
  WARN: '#c89838',
  OK: '#6b8e4e',

  bgBase: `radial-gradient(ellipse at 20% 15%, #d8e4cc 0%, transparent 55%),
    radial-gradient(ellipse at 85% 85%, #e8d9c4 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, #f0e8d8 0%, transparent 60%),
    linear-gradient(135deg, #f5efe2 0%, #e8dcc6 100%)`,

  glass: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,250,235,0.3) 100%)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.7)',
    boxShadow: '0 8px 32px rgba(90,70,30,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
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
      fontFamily: V3.font,
      color: V3.INK,
      display:'flex', overflow:'hidden',
      position:'relative',
      ...style,
    }}>
      <div style={{
        position:'absolute', top:-60, right:-60, width:320, height:320,
        borderRadius:'50%',
        background:`radial-gradient(circle, ${V3.TEA}15 0%, transparent 65%)`,
        pointerEvents:'none',
      }} />
      <div style={{
        position:'absolute', bottom:-80, left:-40, width:280, height:280,
        borderRadius:'50%',
        background:`radial-gradient(circle, ${V3.CLAY}18 0%, transparent 60%)`,
        pointerEvents:'none',
      }} />
      {children}
    </div>
  );
};
