// Screen 2: COMBO / Topping - sản phẩm tặng kèm
function V3Combo() {
  const [ice, setIce] = React.useState(70);
  const [sugar, setSugar] = React.useState(50);
  const [size, setSize] = React.useState('M');
  const [toppings, setToppings] = React.useState(['pearl','cheese']);

  const toggle = (id) => setToppings(t => t.includes(id) ? t.filter(x=>x!==id) : [...t, id]);

  const TOPPINGS = [
    {id:'pearl', n:'Trân châu đen', p:10000, stock:42},
    {id:'white', n:'Trân châu trắng', p:10000, stock:28},
    {id:'cheese', n:'Kem cheese', p:15000, stock:15},
    {id:'pudding', n:'Pudding trứng', p:12000, stock:22},
    {id:'jelly', n:'Thạch dẻo', p:8000, stock:38},
    {id:'coco', n:'Dừa nạo', p:8000, stock:0},
    {id:'shot', n:'Espresso shot', p:12000, stock:99},
    {id:'foam', n:'Sữa tươi foam', p:10000, stock:30},
  ];
  const COMBO = [
    {n:'Combo Trà Sữa + Bánh', d:'Trà sữa size L + 1 bánh nướng', p:25000, save:18000},
    {n:'Combo Đôi Vị', d:'2 ly trà sữa bất kỳ', p:20000, save:12000},
  ];

  const basePrice = 45000;
  const toppingTotal = toppings.reduce((s,id)=> s+(TOPPINGS.find(t=>t.id===id)?.p||0), 0);
  const sizeAdd = size==='L' ? 8000 : size==='XL' ? 15000 : 0;
  const total = basePrice + toppingTotal + sizeAdd;

  return (
    <V3Shell label="V3 · Topping & Combo">
      <div style={{flex:1, padding:24, display:'flex', gap:20, zIndex:1, minWidth:0}}>
        {/* Left: item header + options */}
        <section style={{flex:1, display:'flex', flexDirection:'column', gap:14, minWidth:0}}>
          <div style={{...V3.glass, borderRadius:20, padding:20, display:'flex', gap:16, alignItems:'center'}}>
            <div style={{
              width:100, height:100, borderRadius:14,
              background:`repeating-linear-gradient(135deg, ${V3.TEA}15 0 6px, ${V3.TEA}08 6px 12px)`,
              border:`1px solid ${V3.TEA}25`,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:10, color:V3.TEA_DK, fontFamily:'monospace',
            }}>ẢNH SP</div>
            <div style={{flex:1}}>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, fontWeight:600, letterSpacing:1}}>TRÀ SỮA</div>
              <div style={{fontSize:22, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em', marginTop:2}}>
                Trà Sữa Trân Châu Đường Đen
              </div>
              <div style={{fontSize:11.5, color:V3.INK_SOFT, marginTop:4}}>
                Vị signature · Bán chạy #1 · 4.9★ (1,248 đánh giá)
              </div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:10, color:V3.INK_SOFT}}>Giá cơ bản</div>
              <div style={{fontSize:24, fontWeight:700, color:V3.TEA_DK, letterSpacing:'-0.02em'}}>
                {V3.fmt(basePrice)}
              </div>
            </div>
          </div>

          {/* Size */}
          <div style={{...V3.glass, borderRadius:18, padding:18}}>
            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10}}>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>Kích cỡ <span style={{color:V3.CLAY, fontSize:11}}>*</span></div>
              <div style={{fontSize:10, color:V3.INK_SOFT}}>Bắt buộc chọn 1</div>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10}}>
              {[
                {id:'M', l:'Size M', d:'500ml', p:0},
                {id:'L', l:'Size L', d:'700ml · phổ biến', p:8000},
                {id:'XL', l:'Size XL', d:'1 lít', p:15000},
              ].map(s=>(
                <button key={s.id} onClick={()=>setSize(s.id)} style={{
                  padding:'14px 12px', borderRadius:12, textAlign:'left',
                  background: size===s.id ? `linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})` : 'rgba(255,255,255,0.6)',
                  border: size===s.id ? `1px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.9)',
                  color: size===s.id ? V3.CREAM : V3.INK, cursor:'pointer', fontFamily:'inherit',
                }}>
                  <div style={{fontSize:14, fontWeight:700, letterSpacing:'-0.01em'}}>{s.l}</div>
                  <div style={{fontSize:10.5, opacity:0.75, marginTop:2}}>{s.d}</div>
                  <div style={{fontSize:11, fontWeight:600, marginTop:4}}>
                    {s.p===0 ? 'Không phụ thu' : `+${V3.fmt(s.p)}`}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Ice/Sugar sliders */}
          <div style={{...V3.glass, borderRadius:18, padding:18, display:'flex', gap:20}}>
            {[
              {l:'Đá', v:ice, set:setIce, color:'#9ec5e8'},
              {l:'Đường', v:sugar, set:setSugar, color:V3.CLAY},
            ].map((s,i)=>(
              <div key={i} style={{flex:1}}>
                <div style={{display:'flex', justifyContent:'space-between', marginBottom:8}}>
                  <span style={{fontSize:12, fontWeight:600, color:V3.INK}}>{s.l}</span>
                  <span style={{fontSize:12, fontWeight:700, color:s.color}}>{s.v}%</span>
                </div>
                <div style={{display:'flex', gap:4}}>
                  {[0,25,50,70,100].map(v=>(
                    <button key={v} onClick={()=>s.set(v)} style={{
                      flex:1, padding:'7px 4px', borderRadius:7,
                      background: s.v===v ? s.color : 'rgba(255,255,255,0.55)',
                      border: s.v===v ? `1px solid ${s.color}` : '1px solid rgba(255,255,255,0.9)',
                      color: s.v===v ? '#fff' : V3.INK_SOFT,
                      fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit',
                    }}>{v}%</button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Toppings */}
          <div style={{...V3.glass, borderRadius:18, padding:18, flex:1, minHeight:0, display:'flex', flexDirection:'column'}}>
            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12}}>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>
                Topping thêm <span style={{color:V3.INK_SOFT, fontWeight:400, fontSize:11}}>· chọn nhiều</span>
              </div>
              <div style={{fontSize:11, color:V3.TEA_DK, fontWeight:600}}>Đã chọn {toppings.length}</div>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, overflowY:'auto'}}>
              {TOPPINGS.map(t=>{
                const active = toppings.includes(t.id);
                const out = t.stock === 0;
                return (
                  <button key={t.id} onClick={()=>!out && toggle(t.id)} style={{
                    padding:'12px 10px', borderRadius:12, textAlign:'left',
                    background: active ? `${V3.TEA_DK}15` : 'rgba(255,255,255,0.6)',
                    border: active ? `1.5px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.9)',
                    color: V3.INK, cursor: out?'not-allowed':'pointer', fontFamily:'inherit',
                    opacity: out?0.4:1, position:'relative',
                  }}>
                    {active && (
                      <div style={{
                        position:'absolute', top:8, right:8,
                        width:18, height:18, borderRadius:'50%',
                        background:V3.TEA_DK, color:V3.CREAM,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:11, fontWeight:700,
                      }}>✓</div>
                    )}
                    <div style={{fontSize:12, fontWeight:600, lineHeight:1.3, paddingRight: active?22:0}}>{t.n}</div>
                    <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:2}}>
                      {out ? 'Hết hàng' : `Tồn ${t.stock}`}
                    </div>
                    <div style={{fontSize:12, fontWeight:700, color:V3.TEA_DK, marginTop:4}}>
                      +{V3.fmt(t.p)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: combo suggestion + summary */}
        <section style={{width:340, flexShrink:0, display:'flex', flexDirection:'column', gap:12}}>
          {/* Combo upsell */}
          <div style={{
            ...V3.glass, borderRadius:18, padding:16,
            background:`linear-gradient(135deg, ${V3.CLAY}18, ${V3.CLAY}05)`,
            border:`1px solid ${V3.CLAY}35`,
          }}>
            <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:8}}>
              <span style={{fontSize:14}}>🎁</span>
              <div style={{fontSize:12, fontWeight:700, color:V3.CLAY_DK, letterSpacing:0.3, textTransform:'uppercase'}}>
                Gợi ý combo tiết kiệm
              </div>
            </div>
            <div style={{display:'flex', flexDirection:'column', gap:8}}>
              {COMBO.map((c,i)=>(
                <div key={i} style={{
                  padding:'10px 12px', borderRadius:10,
                  background:'rgba(255,255,255,0.6)',
                  border:'1px solid rgba(255,255,255,0.9)',
                  cursor:'pointer',
                }}>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'baseline'}}>
                    <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>{c.n}</div>
                    <div style={{fontSize:11, fontWeight:700, color:V3.CLAY_DK}}>+{V3.fmt(c.p)}</div>
                  </div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:3}}>{c.d}</div>
                  <div style={{
                    display:'inline-block', marginTop:5,
                    fontSize:9.5, padding:'2px 6px', borderRadius:4,
                    background:V3.TEA_DK, color:V3.CREAM, fontWeight:700,
                  }}>TIẾT KIỆM {V3.fmt(c.save)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div style={{...V3.glass, borderRadius:18, padding:16, flex:1, display:'flex', flexDirection:'column', gap:10}}>
            <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>Tóm tắt món</div>
            <div style={{flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:4, fontSize:11.5}}>
              <div style={{display:'flex', justifyContent:'space-between', color:V3.INK_SOFT}}>
                <span>Trà sữa trân châu đường đen (Size {size})</span>
                <span>{V3.fmt(basePrice + sizeAdd)}</span>
              </div>
              <div style={{color:V3.INK_MUTE, fontSize:10.5, paddingLeft:4}}>
                · Đá {ice}% · Đường {sugar}%
              </div>
              {toppings.map(id=>{
                const t = TOPPINGS.find(x=>x.id===id);
                return (
                  <div key={id} style={{display:'flex', justifyContent:'space-between', color:V3.INK_SOFT}}>
                    <span>+ {t.n}</span><span>{V3.fmt(t.p)}</span>
                  </div>
                );
              })}
            </div>
            <div style={{height:1, background:'rgba(45,42,30,0.12)'}}/>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'baseline'}}>
              <span style={{fontSize:12, color:V3.INK_SOFT}}>Tổng</span>
              <span style={{fontSize:24, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em'}}>
                {V3.fmt(total)}
              </span>
            </div>
            <button style={{
              padding:'13px', borderRadius:12,
              background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`,
              border:'none', color:V3.CREAM,
              fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit',
              boxShadow:`0 6px 18px ${V3.TEA}45`,
            }}>
              Thêm vào đơn · {V3.fmt(total)}
            </button>
          </div>
        </section>
      </div>
    </V3Shell>
  );
}
window.V3Combo = V3Combo;
