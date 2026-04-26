// Screen 1: CHECKOUT — chọn phương thức, nhập tiền khách đưa, tiền thối
function V3Checkout() {
  const [method, setMethod] = React.useState('cash');
  const [given, setGiven] = React.useState(500000);
  const total = 584000;
  const change = Math.max(0, given - total);

  return (
    <V3Shell label="V3 · Thanh toán">
      <div style={{flex:1, display:'flex', padding:24, gap:20, zIndex:1, minWidth:0}}>
        {/* Left: summary */}
        <section style={{
          flex:1, ...V3.glass, borderRadius:22, padding:24,
          display:'flex', flexDirection:'column', gap:16,
        }}>
          <div style={{display:'flex', alignItems:'center', gap:10}}>
            <button style={{
              width:38, height:38, borderRadius:10,
              background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.9)',
              cursor:'pointer', fontSize:15,
            }}>←</button>
            <div>
              <div style={{fontSize:20, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em'}}>
                Thanh toán đơn #2048
              </div>
              <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:2}}>
                3 món · Bàn 3 · Anh Hoàng (VIP Gold)
              </div>
            </div>
          </div>

          {/* items recap */}
          <div style={{
            flex:1, overflowY:'auto',
            background:'rgba(255,255,255,0.4)',
            border:'1px solid rgba(255,255,255,0.7)',
            borderRadius:14, padding:14,
            display:'flex', flexDirection:'column', gap:8,
          }}>
            {[
              {n:'3Q Caramel 2kg', q:2, p:185000, topping:'+ Trân châu size M'},
              {n:'3Q Dâu 2kg', q:1, p:166000},
              {n:'Americano', q:2, p:35000, topping:'+ Ít đá, thêm shot'},
            ].map((it,i)=>(
              <div key={i} style={{padding:'8px 10px', borderRadius:9, background:'rgba(255,255,255,0.5)'}}>
                <div style={{display:'flex', justifyContent:'space-between', fontSize:12}}>
                  <span style={{fontWeight:600, color:V3.INK}}>{it.n} × {it.q}</span>
                  <span style={{fontWeight:700, color:V3.TEA_DK}}>{V3.fmt(it.p*it.q)}</span>
                </div>
                {it.topping && <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:2}}>{it.topping}</div>}
              </div>
            ))}
          </div>

          {/* totals */}
          <div style={{display:'flex', flexDirection:'column', gap:6}}>
            {[
              ['Tạm tính', '616.000đ'],
              ['Giảm VIP Gold (10%)', '-61.600đ', V3.TEA_DK],
              ['Thuế VAT 8% (đã bao gồm)', '29.600đ'],
            ].map(([l,v,c],i)=>(
              <div key={i} style={{display:'flex', justifyContent:'space-between', fontSize:12, color: c || V3.INK_SOFT}}>
                <span>{l}</span><span style={{fontWeight: c?600:400}}>{v}</span>
              </div>
            ))}
            <div style={{height:1, background:'rgba(45,42,30,0.12)', margin:'4px 0'}} />
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'baseline'}}>
              <span style={{fontSize:14, color:V3.INK, fontWeight:500}}>Khách cần trả</span>
              <span style={{fontSize:32, fontWeight:800, color:V3.INK, letterSpacing:'-0.025em'}}>
                {V3.fmt(total)}
              </span>
            </div>
          </div>
        </section>

        {/* Right: payment */}
        <section style={{
          width:440, flexShrink:0,
          ...V3.glass, borderRadius:22, padding:20,
          display:'flex', flexDirection:'column', gap:14,
        }}>
          <div style={{fontSize:13, fontWeight:700, color:V3.INK, letterSpacing:'-0.01em'}}>
            PHƯƠNG THỨC THANH TOÁN
          </div>

          <div style={{display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:8}}>
            {[
              {id:'cash', l:'Tiền mặt', s:'Nhập số tiền khách đưa', k:'F1', ic:'💵'},
              {id:'qr', l:'QR / Chuyển khoản', s:'VietQR · sinh QR tự động', k:'F2', ic:'◫'},
              {id:'card', l:'Thẻ ATM / Visa', s:'Máy POS ngân hàng', k:'F3', ic:'▭'},
              {id:'voucher', l:'Voucher / Ví', s:'Momo, ShopeePay, ZaloPay', k:'F4', ic:'◉'},
            ].map(m=>(
              <button key={m.id} onClick={()=>setMethod(m.id)} style={{
                padding:'14px 12px', borderRadius:12, textAlign:'left',
                background: method===m.id ? `linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})` : 'rgba(255,255,255,0.6)',
                border: method===m.id ? `1px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.9)',
                color: method===m.id ? V3.CREAM : V3.INK,
                cursor:'pointer', fontFamily:'inherit',
                display:'flex', flexDirection:'column', gap:4,
                boxShadow: method===m.id ? `0 6px 18px ${V3.TEA}40` : '0 2px 8px rgba(90,70,30,0.05)',
              }}>
                <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                  <span style={{fontSize:18}}>{m.ic}</span>
                  <span style={{fontSize:9, opacity:0.7, fontFamily:'monospace'}}>{m.k}</span>
                </div>
                <div style={{fontSize:12.5, fontWeight:600, marginTop:2}}>{m.l}</div>
                <div style={{fontSize:10, opacity:0.75}}>{m.s}</div>
              </button>
            ))}
          </div>

          {/* cash input */}
          {method === 'cash' && (
            <>
              <div style={{marginTop:4}}>
                <div style={{fontSize:11, color:V3.INK_SOFT, marginBottom:6, fontWeight:500}}>Tiền khách đưa</div>
                <div style={{
                  background:'#fff', borderRadius:12,
                  border:`1.5px solid ${V3.TEA_DK}35`, padding:'12px 14px',
                  display:'flex', alignItems:'baseline', gap:8,
                }}>
                  <input value={given.toLocaleString('vi-VN')} onChange={e=>setGiven(+e.target.value.replace(/\D/g,''))} style={{
                    flex:1, border:'none', outline:'none', background:'transparent',
                    fontSize:26, fontWeight:700, color:V3.INK, fontFamily:'inherit',
                    letterSpacing:'-0.02em',
                  }}/>
                  <span style={{fontSize:13, color:V3.INK_SOFT}}>đ</span>
                </div>
              </div>
              <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:6}}>
                {[200000, 500000, 600000, 1000000].map(v=>(
                  <button key={v} onClick={()=>setGiven(v)} style={{
                    padding:'8px 4px', borderRadius:8,
                    background:'rgba(255,255,255,0.55)',
                    border:'1px solid rgba(255,255,255,0.9)',
                    color:V3.INK, fontSize:11, fontWeight:600, fontFamily:'inherit',
                    cursor:'pointer',
                  }}>{(v/1000)+'k'}</button>
                ))}
              </div>
              <div style={{
                padding:'12px 14px', borderRadius:12,
                background: change>0 ? `linear-gradient(135deg, ${V3.TEA}18, ${V3.TEA}08)` : 'rgba(255,255,255,0.4)',
                border: `1px solid ${change>0 ? V3.TEA+'40' : 'rgba(255,255,255,0.9)'}`,
                display:'flex', justifyContent:'space-between', alignItems:'center',
              }}>
                <span style={{fontSize:12, color:V3.INK_SOFT, fontWeight:500}}>Tiền thối trả khách</span>
                <span style={{fontSize:22, fontWeight:800, color:change>0?V3.TEA_DK:V3.INK_MUTE, letterSpacing:'-0.02em'}}>
                  {V3.fmt(change)}
                </span>
              </div>
            </>
          )}

          {method === 'qr' && (
            <div style={{
              padding:20, borderRadius:14,
              background:'rgba(255,255,255,0.6)',
              border:'1px solid rgba(255,255,255,0.9)',
              textAlign:'center',
            }}>
              <div style={{
                width:180, height:180, margin:'0 auto 12px',
                background:'#fff', borderRadius:10,
                backgroundImage:`repeating-linear-gradient(0deg, ${V3.INK} 0 3px, transparent 3px 8px), repeating-linear-gradient(90deg, ${V3.INK} 0 3px, transparent 3px 8px)`,
                border:`2px solid ${V3.INK}`,
              }}/>
              <div style={{fontSize:12, color:V3.INK, fontWeight:600}}>VietQR · Vietcombank</div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:2, fontFamily:'monospace'}}>
                9704 1234 5678 90 · VUA AN TOAN
              </div>
            </div>
          )}

          <div style={{flex:1}}/>

          <button style={{
            padding:'16px', borderRadius:14,
            background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`,
            border:'none', color:V3.CREAM,
            fontSize:15, fontWeight:700, cursor:'pointer',
            fontFamily:'inherit', letterSpacing:'-0.01em',
            boxShadow:`0 8px 22px ${V3.TEA}45`,
            display:'flex', alignItems:'center', justifyContent:'center', gap:8,
          }}>
            Xác nhận thanh toán · {V3.fmt(total)}
          </button>
          <div style={{fontSize:10, color:V3.INK_MUTE, textAlign:'center'}}>
            Phím tắt: Enter để xác nhận · Esc để huỷ
          </div>
        </section>
      </div>
    </V3Shell>
  );
}
window.V3Checkout = V3Checkout;
