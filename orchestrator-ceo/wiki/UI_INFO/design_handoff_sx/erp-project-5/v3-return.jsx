// Screen 5: RETURN / CANCEL - Đổi trả / huỷ đơn
function V3Return() {
  const [mode, setMode] = React.useState('return');
  const [selected, setSelected] = React.useState([0,2]);
  const [reason, setReason] = React.useState('wrong');

  const items = [
    {n:'3Q Caramel 2kg', q:2, p:185000, sn:'...5279'},
    {n:'3Q Dâu 2kg', q:1, p:166000, sn:'...5447'},
    {n:'Americano', q:2, p:35000, sn:'MN006'},
  ];

  const reasons = [
    {id:'wrong', l:'Khách lấy nhầm món', c:V3.WARN},
    {id:'quality', l:'Sản phẩm bị lỗi / hư', c:V3.CLAY},
    {id:'taste', l:'Không hợp khẩu vị khách', c:V3.INK_SOFT},
    {id:'staff', l:'Nhân viên làm sai đơn', c:V3.CLAY},
    {id:'other', l:'Lý do khác', c:V3.INK_SOFT},
  ];

  const refund = selected.reduce((s,i)=> s + items[i].p * items[i].q, 0);

  return (
    <V3Shell label="V3 · Đổi trả / Huỷ đơn">
      <div style={{flex:1, padding:24, display:'flex', flexDirection:'column', gap:14, zIndex:1, minWidth:0}}>
        <div style={{display:'flex', alignItems:'center', gap:12}}>
          <button style={{width:38, height:38, borderRadius:10, background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.9)', cursor:'pointer', fontSize:15}}>←</button>
          <div>
            <div style={{fontSize:20, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em'}}>Đổi trả / Huỷ đơn #2048</div>
            <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:2}}>Đã thanh toán 09:42 · 554.400đ · Tiền mặt</div>
          </div>
          <div style={{flex:1}}/>
          <div style={{display:'flex', gap:4, padding:3, borderRadius:10, background:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.8)'}}>
            {[{id:'return', l:'Đổi trả'},{id:'cancel', l:'Huỷ cả đơn'}].map(t=>(
              <button key={t.id} onClick={()=>setMode(t.id)} style={{
                padding:'7px 16px', borderRadius:7,
                background: mode===t.id ? V3.TEA_DK : 'transparent',
                color: mode===t.id ? V3.CREAM : V3.INK, border:'none',
                fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit',
              }}>{t.l}</button>
            ))}
          </div>
        </div>

        <div style={{flex:1, display:'flex', gap:16, minHeight:0}}>
          {/* Left: items */}
          <section style={{flex:1, ...V3.glass, borderRadius:20, padding:18, display:'flex', flexDirection:'column', gap:12}}>
            <div style={{fontSize:12.5, fontWeight:700, color:V3.INK}}>
              {mode==='return' ? 'Chọn món cần đổi / trả' : 'Các món sẽ được huỷ'}
            </div>
            <div style={{flex:1, display:'flex', flexDirection:'column', gap:8, overflowY:'auto'}}>
              {items.map((it,i)=>{
                const active = mode==='cancel' || selected.includes(i);
                return (
                  <div key={i} onClick={()=> mode==='return' && setSelected(s=>s.includes(i)?s.filter(x=>x!==i):[...s,i])}
                    style={{
                      padding:'12px 14px', borderRadius:12,
                      background: active ? `${V3.TEA_DK}15` : 'rgba(255,255,255,0.55)',
                      border: active ? `1.5px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.9)',
                      cursor: mode==='return' ? 'pointer' : 'default',
                      display:'flex', alignItems:'center', gap:12,
                    }}>
                    <div style={{width:22, height:22, borderRadius:6, background: active?V3.TEA_DK:'rgba(255,255,255,0.9)', border: active?'none':'1px solid rgba(45,42,30,0.2)', display:'flex', alignItems:'center', justifyContent:'center', color:V3.CREAM, fontSize:13, fontWeight:700}}>
                      {active ? '✓' : ''}
                    </div>
                    <div style={{width:40, height:40, borderRadius:9, background:`${V3.TEA}15`, border:`1px solid ${V3.TEA}25`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, color:V3.TEA_DK, fontFamily:'monospace'}}>SP</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:12.5, fontWeight:600, color:V3.INK}}>{it.n}</div>
                      <div style={{fontSize:10, color:V3.INK_MUTE, fontFamily:'monospace', marginTop:2}}>{it.sn} · SL {it.q}</div>
                    </div>
                    {mode==='return' && active && (
                      <div style={{display:'flex', gap:5, background:'rgba(255,255,255,0.7)', borderRadius:7, padding:3}}>
                        <button style={{width:22, height:22, borderRadius:4, background:'transparent', border:'none', cursor:'pointer', fontSize:13}}>−</button>
                        <div style={{minWidth:20, textAlign:'center', fontSize:11, fontWeight:700, color:V3.INK, lineHeight:'22px'}}>{it.q}</div>
                        <button style={{width:22, height:22, borderRadius:4, background:V3.TEA_DK, color:V3.CREAM, border:'none', cursor:'pointer', fontSize:13}}>+</button>
                      </div>
                    )}
                    <div style={{fontSize:13, fontWeight:700, color:V3.TEA_DK, minWidth:80, textAlign:'right'}}>{V3.fmt(it.p*it.q)}</div>
                  </div>
                );
              })}
            </div>

            <div style={{fontSize:12.5, fontWeight:700, color:V3.INK, marginTop:4}}>Lý do</div>
            <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8}}>
              {reasons.map(r=>(
                <button key={r.id} onClick={()=>setReason(r.id)} style={{
                  padding:'10px 12px', borderRadius:10, textAlign:'left',
                  background: reason===r.id ? `${r.c}20` : 'rgba(255,255,255,0.55)',
                  border: reason===r.id ? `1.5px solid ${r.c}` : '1px solid rgba(255,255,255,0.9)',
                  color: V3.INK, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit',
                }}>{r.l}</button>
              ))}
            </div>
            <textarea placeholder="Ghi chú thêm (không bắt buộc)..." style={{
              padding:'10px 12px', borderRadius:10, minHeight:60,
              background:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.9)',
              color:V3.INK, fontSize:11.5, fontFamily:'inherit', outline:'none', resize:'vertical',
            }}/>
          </section>

          {/* Right: refund summary */}
          <aside style={{width:340, flexShrink:0, ...V3.glass, borderRadius:20, padding:18, display:'flex', flexDirection:'column', gap:12}}>
            <div style={{fontSize:12.5, fontWeight:700, color:V3.INK}}>Tóm tắt</div>
            <div style={{
              padding:14, borderRadius:12,
              background: mode==='cancel' ? `${V3.CLAY}15` : `${V3.TEA}15`,
              border: `1px solid ${mode==='cancel'?V3.CLAY:V3.TEA}30`,
            }}>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, letterSpacing:0.5, textTransform:'uppercase', fontWeight:600}}>
                Hoàn tiền khách
              </div>
              <div style={{fontSize:28, fontWeight:800, color: mode==='cancel'?V3.CLAY_DK:V3.TEA_DK, letterSpacing:'-0.025em', marginTop:4}}>
                {V3.fmt(mode==='cancel' ? 554400 : refund)}
              </div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:3}}>
                {mode==='cancel' ? 'Toàn bộ đơn hàng' : `${selected.length}/${items.length} món`}
              </div>
            </div>

            <div style={{fontSize:11, fontWeight:600, color:V3.INK_SOFT, letterSpacing:0.5, textTransform:'uppercase', marginTop:4}}>Hình thức hoàn</div>
            {[
              {l:'Tiền mặt trả ngay', d:'Khách nhận tại quầy', active:true},
              {l:'Chuyển khoản', d:'Hoàn về tài khoản trong 24h'},
              {l:'Voucher nội bộ', d:'Đổi lấy voucher giá trị tương đương'},
            ].map((o,i)=>(
              <div key={i} style={{
                padding:'10px 12px', borderRadius:10,
                background: o.active ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.4)',
                border: o.active ? `1.5px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.8)',
                cursor:'pointer',
              }}>
                <div style={{fontSize:12, fontWeight:600, color:V3.INK}}>{o.l}</div>
                <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:2}}>{o.d}</div>
              </div>
            ))}

            <div style={{flex:1}}/>

            <div style={{padding:10, borderRadius:10, background:`${V3.WARN}15`, border:`1px solid ${V3.WARN}35`, fontSize:10.5, color:V3.INK, display:'flex', gap:8}}>
              <span>⚠</span>
              <div>Thao tác này sẽ ghi nhận vào nhật ký và trừ điểm tích luỹ của khách. Cần quản lý duyệt nếu &gt; 500k.</div>
            </div>

            <button style={{
              padding:'13px', borderRadius:12,
              background: `linear-gradient(135deg, ${mode==='cancel'?V3.CLAY:V3.TEA}, ${mode==='cancel'?V3.CLAY_DK:V3.TEA_DK})`,
              border:'none', color:V3.CREAM, fontSize:13, fontWeight:700,
              cursor:'pointer', fontFamily:'inherit',
              boxShadow: `0 6px 18px ${mode==='cancel'?V3.CLAY:V3.TEA}45`,
            }}>
              {mode==='cancel' ? 'Xác nhận huỷ đơn' : 'Xác nhận đổi trả'}
            </button>
          </aside>
        </div>
      </div>
    </V3Shell>
  );
}
window.V3Return = V3Return;
