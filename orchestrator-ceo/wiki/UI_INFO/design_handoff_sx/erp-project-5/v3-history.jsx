// Screen 6: ORDER HISTORY - Lịch sử đơn hàng
function V3History() {
  const [sel, setSel] = React.useState(2);
  const orders = [
    {id:2048, time:'09:42', cus:'Anh Hoàng', vip:true, items:5, total:554400, method:'Tiền mặt', status:'done'},
    {id:2047, time:'09:35', cus:'Khách lẻ', items:2, total:186000, method:'QR', status:'done'},
    {id:2046, time:'09:28', cus:'Chị Lan', items:3, total:248000, method:'QR', status:'returned'},
    {id:2045, time:'09:15', cus:'Anh Đức', items:1, total:35000, method:'Tiền mặt', status:'done'},
    {id:2044, time:'09:08', cus:'Khách lẻ', items:4, total:412000, method:'Thẻ', status:'done'},
    {id:2043, time:'08:55', cus:'Anh Tâm · VIP', vip:true, items:6, total:725000, method:'QR', status:'done'},
    {id:2042, time:'08:42', cus:'Khách lẻ', items:2, total:158000, method:'Tiền mặt', status:'cancelled'},
    {id:2041, time:'08:30', cus:'Chị Mai', items:3, total:248000, method:'QR', status:'done'},
    {id:2040, time:'08:18', cus:'Khách lẻ', items:1, total:85000, method:'Tiền mặt', status:'done'},
    {id:2039, time:'08:05', cus:'Anh Nam', items:5, total:482000, method:'QR', status:'done'},
  ];

  const status = {done:{l:'Hoàn tất',c:V3.TEA,bg:V3.TEA+'20'},returned:{l:'Đã đổi/trả',c:V3.WARN,bg:V3.WARN+'20'},cancelled:{l:'Đã huỷ',c:V3.CLAY,bg:V3.CLAY+'20'}};

  return (
    <V3Shell label="V3 · Lịch sử đơn hàng">
      <div style={{flex:1, padding:24, display:'flex', flexDirection:'column', gap:14, zIndex:1, minWidth:0}}>
        {/* Header */}
        <div style={{display:'flex', alignItems:'center', gap:12}}>
          <div>
            <div style={{fontSize:22, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em'}}>Lịch sử đơn hàng</div>
            <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:2}}>38 đơn hôm nay · Doanh thu 4.820.000đ · CN Hồ Chí Minh</div>
          </div>
          <div style={{flex:1}}/>
          <div style={{...V3.glass, borderRadius:11, padding:'8px 14px', display:'flex', alignItems:'center', gap:8}}>
            <span style={{fontSize:11, color:V3.INK_SOFT}}>📅</span>
            <span style={{fontSize:11.5, color:V3.INK, fontWeight:500}}>Hôm nay · 23/04/2026</span>
            <span style={{fontSize:11, color:V3.INK_MUTE}}>▾</span>
          </div>
          <button style={{padding:'9px 14px', borderRadius:11, ...V3.glass, color:V3.INK, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>↓ Xuất báo cáo</button>
        </div>

        {/* KPIs */}
        <div style={{display:'flex', gap:12}}>
          {[
            {l:'Đơn hoàn tất', v:'34', c:V3.TEA},
            {l:'Đơn đổi trả', v:'2', c:V3.WARN},
            {l:'Đơn huỷ', v:'2', c:V3.CLAY},
            {l:'Tiền mặt', v:'1.82M', c:V3.INK_SOFT},
            {l:'Chuyển khoản', v:'2.14M', c:V3.INK_SOFT},
            {l:'Thẻ', v:'860K', c:V3.INK_SOFT},
          ].map((k,i)=>(
            <div key={i} style={{flex:1, padding:'10px 14px', borderRadius:12, background:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.85)'}}>
              <div style={{fontSize:10, color:V3.INK_SOFT}}>{k.l}</div>
              <div style={{fontSize:17, fontWeight:700, color:k.c, letterSpacing:'-0.02em', marginTop:2}}>{k.v}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <div style={{flex:1, ...V3.glass, borderRadius:11, padding:'9px 14px', display:'flex', alignItems:'center', gap:8}}>
            <span style={{color:V3.INK_MUTE}}>🔍</span>
            <input placeholder="Tìm theo số đơn, SĐT khách, tên sản phẩm..." style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:12, color:V3.INK, fontFamily:'inherit'}}/>
          </div>
          {['Tất cả','Hoàn tất','Đổi/trả','Đã huỷ'].map((f,i)=>(
            <button key={i} style={{padding:'8px 12px', borderRadius:9, background: i===0?V3.TEA_DK:'rgba(255,255,255,0.6)', color:i===0?V3.CREAM:V3.INK, border:i===0?`1px solid ${V3.TEA_DK}`:'1px solid rgba(255,255,255,0.9)', fontSize:11, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>{f}</button>
          ))}
        </div>

        {/* Table + detail */}
        <div style={{flex:1, display:'flex', gap:14, minHeight:0}}>
          <div style={{flex:1, ...V3.glass, borderRadius:20, padding:4, display:'flex', flexDirection:'column', minWidth:0}}>
            <div style={{display:'grid', gridTemplateColumns:'0.8fr 0.7fr 1.5fr 0.6fr 1fr 1fr 0.9fr', padding:'12px 16px', fontSize:10, fontWeight:700, color:V3.INK_SOFT, letterSpacing:0.6, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
              <div>Đơn</div><div>Giờ</div><div>Khách</div><div>Món</div><div>Tổng</div><div>PT</div><div>Trạng thái</div>
            </div>
            <div style={{flex:1, overflowY:'auto'}}>
              {orders.map((o,i)=>(
                <div key={o.id} onClick={()=>setSel(i)} style={{
                  display:'grid', gridTemplateColumns:'0.8fr 0.7fr 1.5fr 0.6fr 1fr 1fr 0.9fr',
                  padding:'11px 16px', alignItems:'center', cursor:'pointer',
                  background: sel===i ? `${V3.TEA_DK}12` : 'transparent',
                  borderLeft: sel===i ? `3px solid ${V3.TEA_DK}` : '3px solid transparent',
                  borderBottom:'1px solid rgba(45,42,30,0.05)', fontSize:12,
                }}>
                  <div style={{fontWeight:700, color:V3.INK, fontFamily:'monospace'}}>#{o.id}</div>
                  <div style={{color:V3.INK_SOFT, fontFamily:'monospace'}}>{o.time}</div>
                  <div style={{display:'flex', alignItems:'center', gap:6}}>
                    <span style={{color:V3.INK}}>{o.cus}</span>
                    {o.vip && <span style={{fontSize:8, padding:'1px 5px', borderRadius:3, background:V3.TEA_DK, color:V3.CREAM, fontWeight:700, letterSpacing:0.4}}>VIP</span>}
                  </div>
                  <div style={{color:V3.INK_SOFT}}>{o.items}</div>
                  <div style={{fontWeight:700, color:V3.TEA_DK, fontFamily:'monospace'}}>{V3.fmt(o.total)}</div>
                  <div style={{color:V3.INK_SOFT, fontSize:11}}>{o.method}</div>
                  <div>
                    <span style={{fontSize:10, padding:'3px 9px', borderRadius:5, background:status[o.status].bg, color:status[o.status].c, fontWeight:600}}>
                      {status[o.status].l}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detail */}
          <aside style={{width:320, ...V3.glass, borderRadius:20, padding:18, display:'flex', flexDirection:'column', gap:10, flexShrink:0}}>
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, fontWeight:600, letterSpacing:1, textTransform:'uppercase'}}>CHI TIẾT ĐƠN</div>
              <div style={{fontSize:20, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em', marginTop:3, fontFamily:'monospace'}}>#{orders[sel].id}</div>
              <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:2}}>23/04/2026 · {orders[sel].time} · Minh Toàn</div>
            </div>
            <div style={{padding:'10px 12px', borderRadius:10, background:`${V3.TEA}12`, border:`1px solid ${V3.TEA}25`, display:'flex', alignItems:'center', gap:10}}>
              <div style={{width:32, height:32, borderRadius:'50%', background:`linear-gradient(135deg, ${V3.CLAY}, ${V3.CLAY_DK})`, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700}}>AH</div>
              <div style={{flex:1}}>
                <div style={{fontSize:12, fontWeight:600, color:V3.INK}}>{orders[sel].cus}</div>
                <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:1}}>0912 345 678 · VIP</div>
              </div>
            </div>
            <div style={{flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:6, fontSize:11.5}}>
              {[{n:'3Q Caramel 2kg', q:2, p:185000},{n:'3Q Dâu 2kg', q:1, p:166000},{n:'Americano',q:2,p:35000}].map((it,i)=>(
                <div key={i} style={{padding:'8px 10px', borderRadius:8, background:'rgba(255,255,255,0.5)'}}>
                  <div style={{display:'flex', justifyContent:'space-between'}}>
                    <span style={{fontWeight:600, color:V3.INK}}>{it.n}</span>
                    <span style={{color:V3.TEA_DK, fontWeight:600}}>{V3.fmt(it.p*it.q)}</span>
                  </div>
                  <div style={{fontSize:10, color:V3.INK_MUTE, marginTop:1}}>{V3.fmt(it.p)} × {it.q}</div>
                </div>
              ))}
            </div>
            <div style={{padding:10, borderRadius:10, background:'rgba(255,255,255,0.55)'}}>
              <div style={{display:'flex', justifyContent:'space-between', fontSize:11, color:V3.INK_SOFT}}><span>Tạm tính</span><span>616.000đ</span></div>
              <div style={{display:'flex', justifyContent:'space-between', fontSize:11, color:V3.TEA_DK}}><span>Giảm VIP</span><span>-61.600đ</span></div>
              <div style={{display:'flex', justifyContent:'space-between', fontSize:14, fontWeight:700, color:V3.INK, marginTop:4}}><span>Tổng</span><span>{V3.fmt(orders[sel].total)}</span></div>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:6}}>
              <button style={{padding:'9px', borderRadius:9, background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.9)', color:V3.INK, fontSize:11, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>In lại bill</button>
              <button style={{padding:'9px', borderRadius:9, background:`${V3.WARN}20`, border:`1px solid ${V3.WARN}40`, color:V3.WARN, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Đổi trả</button>
            </div>
          </aside>
        </div>
      </div>
    </V3Shell>
  );
}
window.V3History = V3History;
