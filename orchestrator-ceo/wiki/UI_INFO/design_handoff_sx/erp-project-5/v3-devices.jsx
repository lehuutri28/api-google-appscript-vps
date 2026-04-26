// Tablet POS + Mobile staff (condensed)
function V3Tablet() {
  const products = Array.from({length:9}).map((_,i)=>({n:`Sản phẩm ${i+1}`, p: (50+i*15)*1000, stock:20+i*3}));
  return (
    <V3Shell label="V3 · Tablet POS" style={{flexDirection:'column'}}>
      {/* top */}
      <div style={{padding:'12px 16px', display:'flex', alignItems:'center', gap:10, borderBottom:'1px solid rgba(45,42,30,0.08)', zIndex:2}}>
        <div style={{width:34, height:34, borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700}}>立</div>
        <div style={{flex:1}}>
          <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>Passion Link POS</div>
          <div style={{fontSize:10, color:V3.INK_SOFT}}>Vua An Toàn · HCM · Minh Toàn</div>
        </div>
        <div style={{fontSize:18, fontWeight:700, color:V3.TEA_DK}}>4.82M</div>
      </div>

      <div style={{flex:1, display:'flex', gap:12, padding:12, zIndex:1, minHeight:0}}>
        <div style={{flex:1, display:'flex', flexDirection:'column', gap:10, minWidth:0}}>
          <div style={{...V3.glass, borderRadius:14, padding:'10px 14px', display:'flex', alignItems:'center', gap:8}}>
            <span>🔍</span><input placeholder="Tìm sản phẩm..." style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:13, color:V3.INK, fontFamily:'inherit'}}/>
          </div>
          <div style={{display:'flex', gap:6, flexWrap:'wrap'}}>
            {['Tất cả','Trà','Trân châu','Cà phê','Siro'].map((c,i)=>(
              <button key={i} style={{padding:'8px 14px', borderRadius:16, background: i===2?V3.TEA_DK:'rgba(255,255,255,0.6)', color:i===2?V3.CREAM:V3.INK, border:'none', fontSize:12, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>{c}</button>
            ))}
          </div>
          <div style={{flex:1, display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, overflowY:'auto', minHeight:0}}>
            {products.map((p,i)=>(
              <div key={i} style={{padding:10, borderRadius:14, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(255,255,255,0.9)', boxShadow:'0 3px 10px rgba(90,70,30,0.06)', display:'flex', flexDirection:'column', gap:6}}>
                <div style={{aspectRatio:'1.2', borderRadius:9, background:`repeating-linear-gradient(135deg, ${V3.TEA}12 0 6px, ${V3.TEA}06 6px 12px)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, color:V3.TEA_DK, fontFamily:'monospace'}}>ẢNH SP</div>
                <div style={{fontSize:11.5, fontWeight:600, color:V3.INK, lineHeight:1.3}}>{p.n}</div>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                  <div style={{fontSize:13, fontWeight:700, color:V3.TEA_DK}}>{V3.fmt(p.p)}</div>
                  <div style={{fontSize:9.5, padding:'1px 6px', borderRadius:4, background:`${V3.TEA}18`, color:V3.TEA_DK, fontWeight:600}}>{p.stock}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside style={{width:260, ...V3.glass, borderRadius:16, padding:14, display:'flex', flexDirection:'column', gap:10}}>
          <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>Đơn #2048 · 3 món</div>
          <div style={{flex:1, display:'flex', flexDirection:'column', gap:6, overflowY:'auto'}}>
            {[{n:'3Q Caramel 2kg',q:2,p:370000},{n:'3Q Dâu',q:1,p:166000},{n:'Americano',q:2,p:70000}].map((it,i)=>(
              <div key={i} style={{padding:'8px 10px', borderRadius:9, background:'rgba(255,255,255,0.55)'}}>
                <div style={{display:'flex', justifyContent:'space-between', fontSize:11}}><span style={{fontWeight:600, color:V3.INK}}>{it.n}</span><span style={{color:V3.TEA_DK, fontWeight:600}}>{V3.fmt(it.p)}</span></div>
                <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:1}}>× {it.q}</div>
              </div>
            ))}
          </div>
          <div style={{padding:10, borderRadius:10, background:'rgba(255,255,255,0.5)', display:'flex', justifyContent:'space-between', alignItems:'baseline'}}>
            <span style={{fontSize:11, color:V3.INK_SOFT}}>Tổng</span>
            <span style={{fontSize:20, fontWeight:800, color:V3.INK}}>606.000đ</span>
          </div>
          <button style={{padding:13, borderRadius:11, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 5px 14px ${V3.TEA}40`}}>Thanh toán</button>
        </aside>
      </div>
    </V3Shell>
  );
}
window.V3Tablet = V3Tablet;

function V3Mobile() {
  return (
    <V3Shell label="V3 · Mobile staff" style={{flexDirection:'column'}}>
      <div style={{padding:'14px 16px', display:'flex', alignItems:'center', gap:10, zIndex:2}}>
        <div style={{width:32, height:32, borderRadius:'50%', background:`linear-gradient(135deg, ${V3.CLAY}, ${V3.CLAY_DK})`, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700}}>MT</div>
        <div style={{flex:1}}>
          <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>Xin chào Toàn</div>
          <div style={{fontSize:10, color:V3.INK_SOFT}}>Ca sáng · 08:00 → 14:00</div>
        </div>
        <div style={{width:32, height:32, borderRadius:'50%', background:'rgba(255,255,255,0.6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14}}>🔔</div>
      </div>

      <div style={{padding:'0 16px', zIndex:1, display:'flex', flexDirection:'column', gap:12, flex:1, minHeight:0, overflowY:'auto'}}>
        {/* KPI */}
        <div style={{padding:'14px 16px', borderRadius:16, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, boxShadow:`0 8px 22px ${V3.TEA}40`}}>
          <div style={{fontSize:10.5, opacity:0.85}}>DOANH THU HÔM NAY</div>
          <div style={{fontSize:26, fontWeight:800, letterSpacing:'-0.02em', marginTop:3}}>4.820.000đ</div>
          <div style={{fontSize:10.5, opacity:0.85, marginTop:3}}>38 đơn · ↑ 12% so với hôm qua</div>
          <div style={{display:'flex', alignItems:'flex-end', gap:3, height:24, marginTop:8}}>
            {[40,55,48,62,58,70,85,72,68].map((h,i)=>(<div key={i} style={{flex:1, height:`${h}%`, borderRadius:1.5, background:'rgba(255,255,255,0.6)'}}/>))}
          </div>
        </div>

        {/* quick actions */}
        <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8}}>
          {[
            {i:'🛒', l:'Bán hàng'},
            {i:'📋', l:'Đơn hàng'},
            {i:'📦', l:'Kho'},
            {i:'👥', l:'Khách'},
          ].map((a,i)=>(
            <button key={i} style={{padding:'14px 8px', borderRadius:13, ...V3.glass, color:V3.INK, fontSize:11, fontWeight:500, cursor:'pointer', fontFamily:'inherit', display:'flex', flexDirection:'column', alignItems:'center', gap:4, border:'1px solid rgba(255,255,255,0.8)'}}>
              <span style={{fontSize:22}}>{a.i}</span>{a.l}
            </button>
          ))}
        </div>

        {/* live orders */}
        <div>
          <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <span>Đơn đang xử lý</span><span style={{fontSize:10, color:V3.TEA_DK}}>Xem tất cả →</span>
          </div>
          <div style={{display:'flex', flexDirection:'column', gap:8}}>
            {[
              {id:2049, cus:'Bàn 5', items:'2 trà sữa + 1 americano', t:'Đang pha', c:V3.WARN},
              {id:2050, cus:'Khách lẻ', items:'1 matcha latte', t:'Mới nhận', c:V3.TEA},
            ].map((o,i)=>(
              <div key={i} style={{padding:12, borderRadius:12, ...V3.glass, display:'flex', alignItems:'center', gap:10}}>
                <div style={{width:44, height:44, borderRadius:10, background:`${o.c}20`, color:o.c, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, fontFamily:'monospace'}}>#{o.id}</div>
                <div style={{flex:1, minWidth:0}}>
                  <div style={{fontSize:12, fontWeight:600, color:V3.INK}}>{o.cus}</div>
                  <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:1}}>{o.items}</div>
                </div>
                <div style={{fontSize:9.5, padding:'3px 8px', borderRadius:5, background:`${o.c}20`, color:o.c, fontWeight:600}}>{o.t}</div>
              </div>
            ))}
          </div>
        </div>

        {/* shift */}
        <div style={{padding:14, borderRadius:14, background:`${V3.CLAY}15`, border:`1px solid ${V3.CLAY}30`, display:'flex', alignItems:'center', gap:10}}>
          <div style={{fontSize:20}}>⏰</div>
          <div style={{flex:1}}>
            <div style={{fontSize:12, fontWeight:600, color:V3.INK}}>Hết ca trong 3h 45p</div>
            <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:1}}>Nhớ kiểm kê tồn trước khi giao ca</div>
          </div>
          <button style={{padding:'7px 12px', borderRadius:8, background:V3.CLAY_DK, color:V3.CREAM, border:'none', fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Giao ca</button>
        </div>
      </div>

      {/* bottom nav */}
      <div style={{padding:'8px 16px 16px', display:'flex', justifyContent:'space-around', borderTop:'1px solid rgba(45,42,30,0.08)', background:'rgba(255,255,255,0.5)', zIndex:2}}>
        {[{i:'🏠', l:'Trang chủ', a:true},{i:'🛒', l:'Bán'},{i:'📋', l:'Đơn'},{i:'👤', l:'Tôi'}].map((n,i)=>(
          <div key={i} style={{display:'flex', flexDirection:'column', alignItems:'center', gap:2, color: n.a?V3.TEA_DK:V3.INK_SOFT, fontSize:10, fontWeight: n.a?600:500}}>
            <span style={{fontSize:18}}>{n.i}</span>{n.l}
          </div>
        ))}
      </div>
    </V3Shell>
  );
}
window.V3Mobile = V3Mobile;
