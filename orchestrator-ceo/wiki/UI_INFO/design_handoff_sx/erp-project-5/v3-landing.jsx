// V3 Tea Garden — POS Landing (chọn loại hình bán hàng)
function V3Landing() {
  const [hover, setHover] = React.useState(null);

  const modes = [
    {
      id: 'ingredients',
      accent: V3.TEA,
      accentDk: V3.TEA_DK,
      icon: '▤',
      badge: 'B2B · Bán sỉ',
      title: 'Nguyên liệu · Dụng cụ · Máy móc',
      desc: 'Bán nguyên liệu pha chế, dụng cụ, thiết bị. Quét barcode, bảng giá sỉ/lẻ, quản lý kho nhiều chi nhánh.',
      revenue: {today: '12.4M', yesterday: '10.8M', orders: 48, trend: [40,55,42,60,52,68,72], up: 14.8},
      cta: 'Bắt đầu bán',
      tags: ['Barcode', 'Sỉ/Lẻ', 'Đa kho'],
    },
    {
      id: 'education',
      accent: V3.CLAY,
      accentDk: V3.CLAY_DK,
      icon: '◈',
      badge: 'Học viện · F&B',
      title: 'Khoá học · Đào tạo',
      desc: 'Đăng ký khoá pha chế, quản lý học viên, lịch học và thanh toán học phí theo đợt.',
      revenue: {today: '3.2M', yesterday: '4.1M', orders: 5, trend: [30,42,38,50,35,48,32], up: -22.0},
      cta: 'Bắt đầu bán',
      tags: ['Lịch học', 'Học phí', 'Chứng chỉ'],
    },
    {
      id: 'beverage',
      accent: V3.WARN,
      accentDk: '#a57a26',
      icon: '◉',
      badge: 'F&B · Bán lẻ',
      title: 'Đồ uống · Bán tại quầy',
      desc: 'Menu đồ uống, chọn size/topping, ghi chú pha chế, hàng đợi chế biến theo thứ tự.',
      revenue: {today: '4.82M', yesterday: '4.35M', orders: 87, trend: [55,48,62,58,70,75,82], up: 10.8},
      cta: 'Bắt đầu bán',
      recommended: true,
      tags: ['Size/Topping', 'Hàng đợi', 'In bill'],
    },
  ];

  return (
    <V3Shell label="V3 · POS Landing">
      {/* Top bar — minimal */}
      <div style={{
        position:'absolute', top:20, left:20, right:20, zIndex:3,
        display:'flex', alignItems:'center', justifyContent:'space-between',
      }}>
        <button style={{
          padding:'8px 14px', borderRadius:10,
          ...V3.glass, color:V3.INK, fontSize:12, fontWeight:500,
          cursor:'pointer', fontFamily:'inherit',
          display:'flex', alignItems:'center', gap:6,
        }}>
          <span style={{fontSize:13}}>←</span> Về trang chủ
        </button>
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <div style={{...V3.glass, borderRadius:10, padding:'7px 12px', display:'flex', alignItems:'center', gap:8, fontSize:11, color:V3.INK_SOFT}}>
            <span style={{width:6, height:6, borderRadius:'50%', background:V3.TEA, boxShadow:`0 0 8px ${V3.TEA}`}}/>
            Hệ thống hoạt động bình thường
          </div>
          <div style={{...V3.glass, borderRadius:20, padding:'5px 14px 5px 5px', display:'flex', alignItems:'center', gap:8, cursor:'pointer'}}>
            <div style={{width:26, height:26, borderRadius:'50%', background:`linear-gradient(135deg, ${V3.CLAY}, ${V3.CLAY_DK})`, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700}}>T</div>
            <span style={{fontSize:11.5, color:V3.INK, fontWeight:600}}>Thu Hà · Thu ngân</span>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 40px 40px', position:'relative', zIndex:2}}>
        {/* Logo + title */}
        <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:14, marginBottom:44}}>
          <div style={{
            width:72, height:72, borderRadius:18,
            background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`,
            color:V3.CREAM,
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:32, fontWeight:800, letterSpacing:'-0.04em',
            boxShadow:`0 12px 32px ${V3.TEA}50, inset 0 1px 0 rgba(255,255,255,0.3)`,
            position:'relative',
          }}>
            P
            <div style={{
              position:'absolute', bottom:-3, right:-3, width:22, height:22,
              borderRadius:'50%', background:V3.WARN,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:10, fontWeight:700, color:V3.INK,
              border:'3px solid #f5efe2',
            }}>☕</div>
          </div>
          <div style={{textAlign:'center'}}>
            <div style={{
              fontSize:42, fontWeight:800, letterSpacing:'-0.035em',
              background:`linear-gradient(135deg, ${V3.TEA_DK} 0%, ${V3.CLAY_DK} 100%)`,
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
              lineHeight:1.1,
            }}>POS Bán hàng</div>
            <div style={{fontSize:14, color:V3.INK_SOFT, marginTop:8, fontWeight:500}}>
              Chọn loại hình bán hàng để bắt đầu ca làm việc · <span style={{color:V3.INK, fontWeight:600}}>Vua An Toàn · HCM</span>
            </div>
          </div>
          <div style={{display:'flex', alignItems:'center', gap:6, fontSize:11, color:V3.INK_MUTE, marginTop:4}}>
            <span>🕐 15:46 · Thứ Sáu, 24/04/2026</span>
            <span style={{color:V3.INK_MUTE}}>·</span>
            <span>Ca chiều (14:00 — 22:00)</span>
          </div>
        </div>

        {/* 3 cards */}
        <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:20, width:'100%', maxWidth:1080}}>
          {modes.map((m) => {
            const isHover = hover === m.id;
            return (
              <div key={m.id}
                onMouseEnter={()=>setHover(m.id)}
                onMouseLeave={()=>setHover(null)}
                style={{
                  padding:26, borderRadius:20,
                  background: `linear-gradient(145deg, rgba(255,252,245,0.75) 0%, ${m.accent}0c 100%)`,
                  backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
                  border: `1.5px solid ${isHover ? m.accent : 'rgba(255,255,255,0.85)'}`,
                  boxShadow: isHover
                    ? `0 24px 48px ${m.accent}30, 0 4px 12px rgba(90,70,30,0.08), inset 0 1px 0 rgba(255,255,255,0.9)`
                    : `0 12px 32px rgba(90,70,30,0.08), inset 0 1px 0 rgba(255,255,255,0.9)`,
                  cursor:'pointer', position:'relative',
                  transform: isHover ? 'translateY(-4px)' : 'translateY(0)',
                  transition:'all 200ms ease',
                  display:'flex', flexDirection:'column', gap:14,
                }}>
                {m.recommended && (
                  <div style={{
                    position:'absolute', top:-10, right:20, zIndex:2,
                    padding:'4px 10px', borderRadius:10,
                    background:`linear-gradient(135deg, ${m.accent}, ${m.accentDk})`,
                    color:'#fff', fontSize:10, fontWeight:700, letterSpacing:0.6,
                    boxShadow:`0 6px 14px ${m.accent}50`,
                    display:'flex', alignItems:'center', gap:4,
                  }}>
                    ★ CA NÀY ĐỀ XUẤT
                  </div>
                )}

                {/* Icon */}
                <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:10}}>
                  <div style={{
                    width:56, height:56, borderRadius:14,
                    background:`linear-gradient(135deg, ${m.accent}, ${m.accentDk})`,
                    color:V3.CREAM,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:24, fontWeight:700,
                    boxShadow:`0 8px 22px ${m.accent}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
                  }}>{m.icon}</div>
                  <div style={{
                    padding:'4px 9px', borderRadius:6,
                    background:`${m.accent}18`,
                    color:m.accentDk, fontSize:9.5, fontWeight:700, letterSpacing:0.5,
                    alignSelf:'flex-start', marginTop:4,
                  }}>{m.badge}</div>
                </div>

                {/* Title + desc */}
                <div>
                  <div style={{fontSize:17, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em', lineHeight:1.25}}>{m.title}</div>
                  <div style={{fontSize:12, color:V3.INK_SOFT, marginTop:8, lineHeight:1.55}}>{m.desc}</div>
                </div>

                {/* Tags */}
                <div style={{display:'flex', flexWrap:'wrap', gap:5}}>
                  {m.tags.map((t,i)=>(
                    <span key={i} style={{
                      fontSize:10, padding:'3px 8px', borderRadius:5,
                      background:'rgba(255,255,255,0.55)',
                      border:'1px solid rgba(255,255,255,0.9)',
                      color:V3.INK_SOFT, fontWeight:500,
                    }}>{t}</span>
                  ))}
                </div>

                {/* KPI — revenue today + sparkline */}
                <div style={{paddingTop:12, borderTop:'1px dashed rgba(45,42,30,0.12)'}}>
                  <div style={{display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:10}}>
                    <div>
                      <div style={{fontSize:9.5, color:V3.INK_MUTE, fontWeight:600, letterSpacing:0.5, textTransform:'uppercase'}}>Doanh thu hôm nay</div>
                      <div style={{display:'flex', alignItems:'baseline', gap:6, marginTop:2}}>
                        <span style={{fontSize:22, fontWeight:800, color:V3.INK, letterSpacing:'-0.025em', fontVariantNumeric:'tabular-nums'}}>{m.revenue.today}</span>
                        <span style={{fontSize:11, color:V3.INK_SOFT, fontWeight:500}}>đ</span>
                      </div>
                      <div style={{display:'flex', alignItems:'center', gap:5, marginTop:3, fontSize:10, color:V3.INK_SOFT}}>
                        <span style={{
                          padding:'1px 6px', borderRadius:4,
                          background: m.revenue.up >= 0 ? `${V3.TEA}20` : `${V3.CLAY}22`,
                          color: m.revenue.up >= 0 ? V3.TEA_DK : V3.CLAY_DK,
                          fontWeight:700, fontSize:9.5, display:'inline-flex', alignItems:'center', gap:2,
                        }}>
                          {m.revenue.up >= 0 ? '▲' : '▼'} {Math.abs(m.revenue.up).toFixed(1)}%
                        </span>
                        <span>vs hôm qua ({m.revenue.yesterday}đ)</span>
                      </div>
                    </div>
                    {/* Sparkline */}
                    <svg width="76" height="32" viewBox="0 0 76 32" style={{flexShrink:0}}>
                      <defs>
                        <linearGradient id={`sp-${m.id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={m.accent} stopOpacity="0.45"/>
                          <stop offset="100%" stopColor={m.accent} stopOpacity="0"/>
                        </linearGradient>
                      </defs>
                      {(() => {
                        const max = Math.max(...m.revenue.trend);
                        const min = Math.min(...m.revenue.trend);
                        const range = max - min || 1;
                        const pts = m.revenue.trend.map((v, i) => {
                          const x = (i/(m.revenue.trend.length-1))*70 + 3;
                          const y = 28 - ((v - min)/range)*22;
                          return [x, y];
                        });
                        const linePath = pts.map((p,i) => (i===0?'M':'L')+p[0]+' '+p[1]).join(' ');
                        const fillPath = linePath + ` L ${pts[pts.length-1][0]} 30 L ${pts[0][0]} 30 Z`;
                        return (
                          <>
                            <path d={fillPath} fill={`url(#sp-${m.id})`}/>
                            <path d={linePath} fill="none" stroke={m.accentDk} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="2.5" fill={m.accentDk}/>
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                  <div style={{display:'flex', gap:14, marginTop:8, fontSize:10.5, color:V3.INK_SOFT}}>
                    <div><span style={{color:V3.INK, fontWeight:700}}>{m.revenue.orders}</span> đơn</div>
                    <div style={{color:V3.INK_MUTE}}>·</div>
                    <div>TB <span style={{color:V3.INK, fontWeight:700}}>{(parseFloat(m.revenue.today)*1000/m.revenue.orders).toFixed(0)}K</span>/đơn</div>
                    <div style={{flex:1}}/>
                    <a style={{color:m.accentDk, fontWeight:600, cursor:'pointer', textDecoration:'none'}}>Xem báo cáo →</a>
                  </div>
                </div>

                {/* CTA */}
                <button style={{
                  marginTop:4, padding:'11px 14px', borderRadius:11,
                  background:`linear-gradient(135deg, ${m.accent}, ${m.accentDk})`,
                  border:'none', color:V3.CREAM,
                  fontSize:13, fontWeight:600,
                  cursor:'pointer', fontFamily:'inherit',
                  boxShadow:`0 6px 18px ${m.accent}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
                  display:'flex', alignItems:'center', justifyContent:'center', gap:6,
                }}>
                  {m.cta} <span style={{fontSize:14}}>→</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer quick links */}
        <div style={{marginTop:32, display:'flex', alignItems:'center', gap:10}}>
          <button style={{
            padding:'9px 16px', borderRadius:10, ...V3.glass,
            color:V3.INK, fontSize:12, fontWeight:500,
            cursor:'pointer', fontFamily:'inherit',
            display:'flex', alignItems:'center', gap:8,
          }}>⌂ Trang chủ</button>
          <button style={{
            padding:'9px 16px', borderRadius:10, ...V3.glass,
            color:V3.INK, fontSize:12, fontWeight:500,
            cursor:'pointer', fontFamily:'inherit',
            display:'flex', alignItems:'center', gap:8,
          }}>▤ Lịch sử đơn hàng</button>
          <button style={{
            padding:'9px 16px', borderRadius:10, ...V3.glass,
            color:V3.INK, fontSize:12, fontWeight:500,
            cursor:'pointer', fontFamily:'inherit',
            display:'flex', alignItems:'center', gap:8,
          }}>◷ Mở ca làm việc</button>
          <button style={{
            padding:'9px 16px', borderRadius:10, ...V3.glass,
            color:V3.INK, fontSize:12, fontWeight:500,
            cursor:'pointer', fontFamily:'inherit',
            display:'flex', alignItems:'center', gap:8,
          }}>✦ Khách hàng thân thiết</button>
        </div>

        {/* Recent activity strip */}
        <div style={{
          marginTop:20, padding:'10px 16px', borderRadius:12,
          ...V3.glass,
          display:'flex', alignItems:'center', gap:14,
          fontSize:11, color:V3.INK_SOFT,
        }}>
          <span style={{fontWeight:600, color:V3.INK}}>Ca hôm nay:</span>
          <span>Doanh thu <b style={{color:V3.TEA_DK}}>4.82M</b></span>
          <span style={{color:V3.INK_MUTE}}>·</span>
          <span>Đơn <b style={{color:V3.INK}}>87</b></span>
          <span style={{color:V3.INK_MUTE}}>·</span>
          <span>Khách mới <b style={{color:V3.CLAY_DK}}>12</b></span>
          <span style={{color:V3.INK_MUTE}}>·</span>
          <span>Đang pha chế <b style={{color:V3.WARN}}>3 ly</b></span>
        </div>
      </div>

      {/* FAB chat */}
      <div style={{
        position:'absolute', bottom:20, left:20,
        width:48, height:48, borderRadius:'50%',
        background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`,
        color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:20, cursor:'pointer',
        boxShadow:`0 8px 22px ${V3.TEA}50`,
        zIndex:3,
      }}>💬</div>
    </V3Shell>
  );
}
window.V3Landing = V3Landing;
