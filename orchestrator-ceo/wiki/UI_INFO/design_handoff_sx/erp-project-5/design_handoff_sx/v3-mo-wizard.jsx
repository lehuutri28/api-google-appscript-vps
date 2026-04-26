// V3 — Tạo lệnh sản xuất mới (wizard 4 bước)
function V3MoWizard() {
  const [step, setStep] = React.useState(2); // show step 2 by default for richest preview
  const [qty, setQty] = React.useState(400);

  const products = [
    {id:'SYR-DAO', n:'Syrup đào Piura', cat:'Syrup', yield:'1 mẻ = 400L', time:'10.5h', sel:true},
    {id:'SYR-DAU', n:'Syrup dâu tây', cat:'Syrup', yield:'1 mẻ = 400L', time:'10h'},
    {id:'SYR-VAI', n:'Syrup vải thiều', cat:'Syrup', yield:'1 mẻ = 300L', time:'9h'},
    {id:'TEA-LAI', n:'Trà lài ướp hương', cat:'Trà ướp', yield:'1 mẻ = 120kg', time:'13.5h'},
    {id:'TEA-OLO', n:'Trà ô long ướp sen', cat:'Trà ướp', yield:'1 mẻ = 80kg', time:'34h'},
    {id:'BOT-MAT', n:'Bột matcha premium', cat:'Bột', yield:'1 mẻ = 2.000g', time:'2.5h'},
    {id:'BOT-SUA', n:'Bột sữa thực vật', cat:'Bột', yield:'1 mẻ = 800g', time:'12h'},
    {id:'PKG-SYR', n:'Đóng chai syrup 1L', cat:'Đóng gói', yield:'1.200 chai/ca', time:'5h'},
  ];

  // BOM for syrup đào with qty=400L
  const scale = qty/400;
  const bom = [
    {n:'Đường cát trắng', code:'RM-***-2', need:180*scale, u:'kg', stock:420, price:22000, ok:true},
    {n:'Hương đào tự nhiên', code:'RM-***-7', need:4.8*scale, u:'L', stock:38, price:1850000, ok:true, critical:true},
    {n:'Acid citric', code:'RM-***-9', need:1.2*scale, u:'kg', stock:8.5, price:85000, ok:true},
    {n:'Nước RO', code:'RM-***-1', need:180*scale, u:'L', stock:9999, price:1200, ok:true},
    {n:'Chất bảo quản (E202)', code:'RM-***-14', need:0.12*scale, u:'kg', stock:0.08, price:520000, ok:false},
    {n:'Chai PET 1L + nắp', code:'PKG-21', u:'chai', need:qty*1.02, stock:5200, price:4800, ok:true},
    {n:'Nhãn + tem QR', code:'PKG-45', u:'cái', need:qty, stock:6800, price:850, ok:true},
  ];
  const totalCost = bom.reduce((s,b)=>s+b.need*b.price,0);
  const labor = 1200000;
  const overhead = 800000;
  const grand = totalCost + labor + overhead;
  const allOk = bom.every(b=>b.ok);

  const Step = ({n, l, active, done}) => (
    <div style={{display:'flex', alignItems:'center', gap:8, flex:1}}>
      <div style={{
        width:26, height:26, borderRadius:'50%',
        background: done ? V3.TEA_DK : active ? `linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})` : 'rgba(45,42,30,0.08)',
        color: (done||active) ? V3.CREAM : V3.INK_MUTE,
        display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:11, fontWeight:700,
        boxShadow: active ? `0 4px 12px ${V3.TEA}55` : 'none',
      }}>{done?'✓':n}</div>
      <div style={{flex:1}}>
        <div style={{fontSize:11, fontWeight:700, color: active||done ? V3.INK : V3.INK_MUTE}}>{l}</div>
      </div>
      {n<4 && <div style={{width:30, height:2, background: done ? V3.TEA_DK : 'rgba(45,42,30,0.1)'}}/>}
    </div>
  );

  return (
    <V3Shell label="V3 · Tạo lệnh SX wizard">
      {/* Dimmed backdrop showing parent list */}
      <div style={{position:'absolute', inset:0, background:'rgba(45,42,30,0.28)', backdropFilter:'blur(6px)', zIndex:1}}/>

      {/* Modal */}
      <div style={{
        position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)',
        width:1100, maxHeight:880, zIndex:2,
        borderRadius:20,
        background:'linear-gradient(145deg, rgba(255,252,245,0.98), rgba(245,239,226,0.95))',
        backdropFilter:'blur(32px)',
        border:'1px solid rgba(255,255,255,0.9)',
        boxShadow:'0 30px 80px rgba(45,42,30,0.25), inset 0 1px 0 rgba(255,255,255,0.9)',
        display:'flex', flexDirection:'column', overflow:'hidden',
      }}>
        {/* Header */}
        <div style={{padding:'18px 24px 14px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
          <div style={{display:'flex', alignItems:'center', gap:10}}>
            <div style={{width:38, height:38, borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, boxShadow:`0 5px 14px ${V3.TEA}45`}}>⌬</div>
            <div style={{flex:1}}>
              <div style={{fontSize:18, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em'}}>Tạo lệnh sản xuất mới</div>
              <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:1}}>Wizard 4 bước · tự động tính BOM và kiểm tra NVL</div>
            </div>
            <button style={{width:32, height:32, borderRadius:8, background:'rgba(45,42,30,0.06)', border:'none', fontSize:16, cursor:'pointer', color:V3.INK_SOFT}}>✕</button>
          </div>
          <div style={{display:'flex', alignItems:'center', gap:0, marginTop:14, padding:'0 8px'}}>
            <Step n={1} l="Chọn sản phẩm" done={step>1} active={step===1}/>
            <Step n={2} l="Số lượng & BOM" done={step>2} active={step===2}/>
            <Step n={3} l="Gán line/tổ & thời gian" done={step>3} active={step===3}/>
            <Step n={4} l="Xác nhận" done={step>4} active={step===4}/>
          </div>
        </div>

        {/* Body */}
        <div style={{flex:1, overflowY:'auto', padding:'18px 24px', display:'grid', gridTemplateColumns:'1.4fr 1fr', gap:20, minHeight:0}}>
          {/* LEFT — current step content */}
          <div style={{display:'flex', flexDirection:'column', gap:14}}>
            {step===1 && (
              <>
                <div style={{fontSize:12, color:V3.INK_SOFT}}>Chọn sản phẩm muốn sản xuất — BOM sẽ được tự động tải từ công thức chuẩn.</div>
                <div style={{display:'flex', gap:6, flexWrap:'wrap'}}>
                  {['Tất cả','Syrup','Trà ướp','Bột','Đóng gói','R&D mới'].map((c,i)=>(
                    <button key={i} style={{padding:'5px 11px', borderRadius:18, background: i===0?V3.TEA_DK:'rgba(255,255,255,0.7)', color:i===0?V3.CREAM:V3.INK, border:'1px solid rgba(255,255,255,0.9)', fontSize:10.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>{c}</button>
                  ))}
                </div>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
                  {products.map(p=>(
                    <div key={p.id} style={{padding:12, borderRadius:12, background: p.sel?`linear-gradient(135deg, rgba(255,252,245,0.9), ${V3.TEA}12)`:'rgba(255,255,255,0.65)', border: p.sel?`1.5px solid ${V3.TEA_DK}`:'1px solid rgba(255,255,255,0.85)', cursor:'pointer'}}>
                      <div style={{display:'flex', alignItems:'center', gap:6}}>
                        <div style={{fontSize:9.5, padding:'1px 6px', borderRadius:4, background:`${V3.CLAY}20`, color:V3.CLAY_DK, fontWeight:700}}>{p.cat}</div>
                        {p.sel && <span style={{fontSize:10, color:V3.TEA_DK, fontWeight:700}}>✓ Đã chọn</span>}
                      </div>
                      <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginTop:4}}>{p.n}</div>
                      <div style={{fontSize:9.5, color:V3.INK_MUTE, fontFamily:'monospace', marginTop:1}}>{p.id}</div>
                      <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:4}}>⚖ {p.yield} · ⏱ {p.time}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
            {step===2 && (
              <>
                <div style={{...V3.glass, borderRadius:14, padding:14}}>
                  <div style={{fontSize:11, color:V3.INK_SOFT, marginBottom:4}}>SẢN PHẨM</div>
                  <div style={{display:'flex', alignItems:'center', gap:10}}>
                    <div style={{width:42, height:42, borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18}}>◈</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14, fontWeight:700, color:V3.INK}}>Syrup đào Piura</div>
                      <div style={{fontSize:10, color:V3.INK_MUTE, fontFamily:'monospace'}}>SYR-DAO · Công thức v3.2 · cập nhật 12/03/2026</div>
                    </div>
                    <a style={{fontSize:10.5, color:V3.TEA_DK, fontWeight:600, cursor:'pointer'}}>Đổi sản phẩm</a>
                  </div>
                </div>

                <div>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK_SOFT, letterSpacing:0.5, textTransform:'uppercase', marginBottom:6}}>Số lượng sản xuất</div>
                  <div style={{display:'flex', alignItems:'stretch', gap:8}}>
                    <button onClick={()=>setQty(Math.max(50, qty-50))} style={{width:44, borderRadius:10, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:16, cursor:'pointer', color:V3.INK}}>−</button>
                    <div style={{flex:1, ...V3.glass, borderRadius:10, display:'flex', alignItems:'center', gap:10, padding:'0 14px'}}>
                      <input type="number" value={qty} onChange={e=>setQty(Math.max(50, +e.target.value||0))} style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:22, fontWeight:800, color:V3.INK, fontFamily:'inherit', letterSpacing:'-0.02em'}}/>
                      <span style={{fontSize:14, color:V3.INK_SOFT, fontWeight:600}}>Lít</span>
                      <span style={{fontSize:10, color:V3.INK_MUTE, padding:'2px 8px', borderRadius:4, background:'rgba(45,42,30,0.06)'}}>= {(qty/400).toFixed(2)} mẻ chuẩn</span>
                    </div>
                    <button onClick={()=>setQty(qty+50)} style={{width:44, borderRadius:10, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:16, cursor:'pointer', color:V3.INK}}>+</button>
                  </div>
                  <div style={{display:'flex', gap:6, marginTop:8}}>
                    {[200,400,600,800,1200].map(v=>(
                      <button key={v} onClick={()=>setQty(v)} style={{padding:'5px 10px', borderRadius:7, background:v===qty?`${V3.TEA}25`:'rgba(255,255,255,0.6)', color:v===qty?V3.TEA_DK:V3.INK_SOFT, border:v===qty?`1px solid ${V3.TEA}`:'1px solid rgba(255,255,255,0.9)', fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>{v}L</button>
                    ))}
                  </div>
                </div>

                {/* BOM auto-calc */}
                <div>
                  <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:6}}>
                    <div style={{fontSize:11, fontWeight:700, color:V3.INK_SOFT, letterSpacing:0.5, textTransform:'uppercase'}}>BOM tự động tính</div>
                    <span style={{fontSize:9, padding:'1px 6px', borderRadius:3, background:`${V3.TEA}20`, color:V3.TEA_DK, fontWeight:700}}>🔒 ẩn NCC</span>
                    <div style={{flex:1}}/>
                    <span style={{fontSize:10, color:V3.INK_SOFT}}>7 NVL · {bom.filter(b=>!b.ok).length>0?<b style={{color:V3.CLAY_DK}}>{bom.filter(b=>!b.ok).length} thiếu</b>:<b style={{color:V3.TEA_DK}}>đủ hàng</b>}</span>
                  </div>
                  <div style={{...V3.glass, borderRadius:12, padding:8}}>
                    <div style={{display:'grid', gridTemplateColumns:'1.5fr 70px 70px 90px 30px', gap:6, padding:'4px 8px 6px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                      <div>NVL</div><div style={{textAlign:'right'}}>Cần</div><div style={{textAlign:'right'}}>Tồn</div><div style={{textAlign:'right'}}>Chi phí</div><div/>
                    </div>
                    {bom.map((b,i)=>(
                      <div key={i} style={{display:'grid', gridTemplateColumns:'1.5fr 70px 70px 90px 30px', gap:6, padding:'6px 8px', alignItems:'center', borderBottom:i<bom.length-1?'1px dashed rgba(45,42,30,0.06)':'none', background: !b.ok?`${V3.CLAY}10`:'transparent'}}>
                        <div>
                          <div style={{fontSize:10.5, color:V3.INK, fontWeight:500}}>{b.n} {b.critical && <span style={{fontSize:8, color:V3.WARN}}>★</span>}</div>
                          <div style={{fontSize:8.5, color:V3.INK_MUTE, fontFamily:'monospace'}}>{b.code}</div>
                        </div>
                        <div style={{textAlign:'right', fontSize:10.5, color:V3.INK, fontWeight:600, fontVariantNumeric:'tabular-nums'}}>{b.need.toFixed(b.need<10?2:1)} {b.u}</div>
                        <div style={{textAlign:'right', fontSize:10, color: b.ok?V3.INK_SOFT:V3.CLAY_DK, fontWeight: b.ok?500:700, fontVariantNumeric:'tabular-nums'}}>{b.stock.toLocaleString('vi-VN')} {b.u}</div>
                        <div style={{textAlign:'right', fontSize:10, color:V3.INK_SOFT, fontVariantNumeric:'tabular-nums'}}>{(b.need*b.price).toLocaleString('vi-VN')}đ</div>
                        <div style={{textAlign:'center'}}>
                          {b.ok ? <span style={{color:V3.TEA_DK, fontSize:12}}>✓</span> : <span style={{color:V3.CLAY_DK, fontSize:12}}>✕</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                  {!allOk && (
                    <div style={{marginTop:8, padding:'9px 12px', borderRadius:10, background:`${V3.CLAY}15`, borderLeft:`3px solid ${V3.CLAY_DK}`, display:'flex', alignItems:'center', gap:10}}>
                      <span style={{fontSize:16}}>⚠</span>
                      <div style={{flex:1, fontSize:11, color:V3.INK}}>
                        <b>Thiếu 1 NVL:</b> Chất bảo quản E202 — cần 0.12kg, còn 0.08kg.
                      </div>
                      <button style={{padding:'5px 10px', borderRadius:6, background:V3.CLAY_DK, color:V3.CREAM, border:'none', fontSize:10, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Đặt MRP →</button>
                    </div>
                  )}
                </div>
              </>
            )}
            {step===3 && (
              <>
                <div style={{fontSize:11, color:V3.INK_SOFT}}>Chọn dây chuyền, tổ sản xuất và khung thời gian</div>
                {/* Placeholder */}
                <div style={{...V3.glass, borderRadius:12, padding:40, textAlign:'center', color:V3.INK_SOFT, fontSize:12}}>(Line · Tổ · Gantt chọn khung thời gian)</div>
              </>
            )}
          </div>

          {/* RIGHT — live summary */}
          <div style={{background:'rgba(255,255,255,0.4)', borderRadius:14, padding:16, display:'flex', flexDirection:'column', gap:12, alignSelf:'start', position:'sticky', top:0}}>
            <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.6, textTransform:'uppercase'}}>TÓM TẮT LỆNH</div>

            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT}}>Sản phẩm</div>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>Syrup đào Piura</div>
              <div style={{fontSize:10, color:V3.INK_MUTE, fontFamily:'monospace'}}>MO-2604-025 · tự sinh</div>
            </div>

            <div style={{padding:12, borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}15, ${V3.TEA}05)`, border:`1px solid ${V3.TEA}30`}}>
              <div style={{fontSize:10.5, color:V3.INK_SOFT}}>Số lượng</div>
              <div style={{display:'flex', alignItems:'baseline', gap:6}}>
                <span style={{fontSize:24, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em'}}>{qty}</span>
                <span style={{fontSize:11, color:V3.INK_SOFT}}>Lít = {qty} chai 1L</span>
              </div>
            </div>

            {/* Cost breakdown */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:6}}>Giá thành dự kiến</div>
              <div style={{display:'flex', alignItems:'baseline', gap:8}}>
                <span style={{fontSize:22, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em', fontVariantNumeric:'tabular-nums'}}>{(grand/1e6).toFixed(2)}M</span>
                <span style={{fontSize:11, color:V3.INK_SOFT}}><b style={{color:V3.INK}}>{Math.round(grand/qty).toLocaleString('vi-VN')}đ</b>/L</span>
              </div>
              <div style={{display:'flex', flexDirection:'column', gap:4, marginTop:8}}>
                {[
                  {l:'NVL (7 loại)', v:totalCost, c:V3.TEA_DK},
                  {l:'Nhân công (10.5h)', v:labor, c:V3.CLAY_DK},
                  {l:'Khấu hao + điện', v:overhead, c:V3.WARN},
                ].map((x,i)=>(
                  <div key={i} style={{display:'flex', alignItems:'center', gap:8, fontSize:10.5}}>
                    <div style={{width:7, height:7, borderRadius:'50%', background:x.c}}/>
                    <span style={{flex:1, color:V3.INK_SOFT}}>{x.l}</span>
                    <span style={{color:V3.INK, fontWeight:600, fontVariantNumeric:'tabular-nums'}}>{x.v.toLocaleString('vi-VN')}đ</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{padding:10, borderRadius:10, background:`${V3.WARN}15`, fontSize:10.5, color:V3.INK}}>
              <b>📦 Kho NVL:</b> {allOk ? '✓ Đủ hàng' : '⚠ Thiếu 1 NVL'}<br/>
              <b>🏭 Line khả dụng:</b> Line 1 (Syrup) rảnh từ 06:00 mai<br/>
              <b>👥 Tổ đề xuất:</b> Tổ A (Ng.V.Hùng)<br/>
              <b>⏱ Thời gian dự kiến:</b> 10.5 giờ (1 ca ngày)
            </div>

            <div style={{padding:10, borderRadius:10, background:`${V3.TEA}15`, fontSize:10.5, color:V3.INK}}>
              <b>⊠ Chất lượng:</b> Dùng công bố <b>12/2024/VATHCM</b>, không cần kiểm nghiệm mới<br/>
              <b>🏷 HSD:</b> 12 tháng kể từ ngày SX
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div style={{padding:'14px 24px', borderTop:'1px solid rgba(45,42,30,0.08)', display:'flex', alignItems:'center', gap:10, background:'rgba(255,252,245,0.5)'}}>
          <button style={{padding:'9px 14px', borderRadius:9, background:'transparent', border:'1px solid rgba(45,42,30,0.15)', color:V3.INK_SOFT, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>Huỷ</button>
          <div style={{flex:1}}/>
          <button style={{padding:'9px 14px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.12)', color:V3.INK, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>💾 Lưu nháp</button>
          <button onClick={()=>setStep(Math.max(1,step-1))} style={{padding:'9px 14px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.12)', color:V3.INK, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>← Quay lại</button>
          <button onClick={()=>setStep(Math.min(4,step+1))} style={{padding:'9px 20px', borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 5px 14px ${V3.TEA}50`}}>Tiếp theo →</button>
        </div>
      </div>
    </V3Shell>
  );
}
window.V3MoWizard = V3MoWizard;
