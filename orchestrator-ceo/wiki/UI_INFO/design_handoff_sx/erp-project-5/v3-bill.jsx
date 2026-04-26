// Screen 3: BILL PREVIEW - preview hoá đơn trước khi in
function V3Bill() {
  return (
    <V3Shell label="V3 · Bill preview">
      <div style={{flex:1, padding:24, display:'flex', gap:20, zIndex:1, minWidth:0}}>
        {/* Receipt preview */}
        <div style={{flex:1, display:'flex', alignItems:'center', justifyContent:'center', minWidth:0}}>
          <div style={{
            width:340, background:'#fdfbf5',
            padding:'24px 20px', color:'#1a1a12',
            fontFamily:'"Courier New", monospace', fontSize:11.5,
            boxShadow:'0 20px 60px rgba(90,70,30,0.18), 0 0 0 1px rgba(0,0,0,0.06)',
            borderRadius:4,
            lineHeight:1.5,
          }}>
            <div style={{textAlign:'center', marginBottom:10}}>
              <div style={{fontSize:16, fontWeight:700, letterSpacing:1}}>VUA AN TOÀN</div>
              <div style={{fontSize:10, marginTop:2}}>Passion Link · CN Hồ Chí Minh</div>
              <div style={{fontSize:9.5, marginTop:2, opacity:0.75}}>
                123 Nguyễn Văn A, Q.1, TP.HCM<br/>ĐT: 028 1234 5678 · MST: 0301234567
              </div>
            </div>
            <div style={{borderTop:'1px dashed #999', borderBottom:'1px dashed #999', padding:'8px 0', margin:'10px 0', textAlign:'center'}}>
              <div style={{fontSize:14, fontWeight:700, letterSpacing:3}}>HOÁ ĐƠN BÁN LẺ</div>
              <div style={{fontSize:10, marginTop:3}}>#2048 · 23/04/2026 · 09:42:18</div>
            </div>
            <div style={{fontSize:10, marginBottom:8}}>
              Thu ngân: Minh Toàn · Ca sáng<br/>
              Khách: Anh Hoàng (VIP Gold · 1248đ)<br/>
              Bàn số 3
            </div>
            <div style={{borderTop:'1px dashed #999', padding:'6px 0', display:'grid', gridTemplateColumns:'1fr 30px 70px', fontSize:10, fontWeight:700}}>
              <div>TÊN MÓN</div><div style={{textAlign:'center'}}>SL</div><div style={{textAlign:'right'}}>T.TIỀN</div>
            </div>
            <div style={{borderTop:'1px dashed #999', padding:'8px 0'}}>
              {[
                {n:'3Q Caramel 2kg', q:2, p:185000, add:'+ Trân châu M'},
                {n:'3Q Dâu 2kg', q:1, p:166000},
                {n:'Americano', q:2, p:35000, add:'+ Ít đá, shot'},
              ].map((it,i)=>(
                <div key={i} style={{marginBottom:6}}>
                  <div style={{display:'grid', gridTemplateColumns:'1fr 30px 70px', fontSize:10.5}}>
                    <div>{it.n}</div>
                    <div style={{textAlign:'center'}}>{it.q}</div>
                    <div style={{textAlign:'right', fontWeight:600}}>{V3.fmt(it.p*it.q)}</div>
                  </div>
                  {it.add && <div style={{fontSize:9.5, opacity:0.65, paddingLeft:4}}>{it.add}</div>}
                </div>
              ))}
            </div>
            <div style={{borderTop:'1px dashed #999', padding:'8px 0'}}>
              {[['Tạm tính','616.000đ'],['Giảm VIP','-61.600đ'],['VAT 8%','(đã gồm)']].map(([l,v],i)=>(
                <div key={i} style={{display:'flex', justifyContent:'space-between', fontSize:10.5}}>
                  <span>{l}</span><span>{v}</span>
                </div>
              ))}
            </div>
            <div style={{borderTop:'1px solid #000', padding:'8px 0', display:'flex', justifyContent:'space-between', fontSize:13, fontWeight:700}}>
              <span>TỔNG CỘNG</span><span>554.400đ</span>
            </div>
            <div style={{fontSize:10.5, display:'flex', justifyContent:'space-between', marginTop:4}}>
              <span>Khách đưa (tiền mặt)</span><span>600.000đ</span>
            </div>
            <div style={{fontSize:10.5, display:'flex', justifyContent:'space-between'}}>
              <span>Tiền thối</span><span>45.600đ</span>
            </div>
            <div style={{borderTop:'1px dashed #999', margin:'10px 0', paddingTop:8, textAlign:'center', fontSize:10}}>
              <div style={{
                width:90, height:90, margin:'6px auto',
                backgroundImage:`repeating-linear-gradient(0deg, #000 0 2px, transparent 2px 5px), repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 5px)`,
                border:'1.5px solid #000',
              }}/>
              <div style={{fontSize:9.5, opacity:0.75, marginTop:4}}>Quét QR tích điểm · nhận ưu đãi</div>
              <div style={{marginTop:8, fontSize:11, fontWeight:700, letterSpacing:1}}>CẢM ƠN QUÝ KHÁCH!</div>
              <div style={{fontSize:9, opacity:0.65, marginTop:2}}>Hẹn gặp lại · Hotline: 1900 1234</div>
            </div>
          </div>
        </div>

        {/* Actions panel */}
        <aside style={{width:300, flexShrink:0, ...V3.glass, borderRadius:20, padding:18, display:'flex', flexDirection:'column', gap:12}}>
          <div>
            <div style={{fontSize:11, color:V3.TEA_DK, fontWeight:700, letterSpacing:1, textTransform:'uppercase'}}>Thanh toán thành công</div>
            <div style={{fontSize:20, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em', marginTop:4}}>Đơn #2048</div>
            <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:2}}>23/04/2026 · 09:42 · Minh Toàn</div>
          </div>

          <div style={{display:'flex', flexDirection:'column', gap:6}}>
            <div style={{fontSize:10.5, fontWeight:700, color:V3.INK_SOFT, letterSpacing:0.6, textTransform:'uppercase', marginTop:4}}>Gửi bill cho khách</div>
            {[
              {i:'🖨', l:'In hoá đơn giấy', d:'Máy in nhiệt 80mm', k:'F5', primary:true},
              {i:'✉', l:'Gửi email', d:'hoang@gmail.com'},
              {i:'💬', l:'Gửi SMS / Zalo', d:'0912 345 678'},
              {i:'📎', l:'Bill điện tử · eInvoice', d:'Lưu vào hệ thống thuế'},
            ].map((a,i)=>(
              <button key={i} style={{
                padding:'10px 12px', borderRadius:10, textAlign:'left',
                background: a.primary ? `linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})` : 'rgba(255,255,255,0.6)',
                border: a.primary ? `1px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.9)',
                color: a.primary ? V3.CREAM : V3.INK,
                cursor:'pointer', fontFamily:'inherit',
                display:'flex', alignItems:'center', gap:10,
              }}>
                <span style={{fontSize:16}}>{a.i}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:12, fontWeight:600}}>{a.l}</div>
                  <div style={{fontSize:10, opacity:0.72, marginTop:1}}>{a.d}</div>
                </div>
                {a.k && <div style={{fontSize:9, fontFamily:'monospace', opacity:0.6}}>{a.k}</div>}
              </button>
            ))}
          </div>

          <div style={{flex:1}}/>

          <div style={{padding:12, borderRadius:12, background:`${V3.TEA}12`, border:`1px solid ${V3.TEA}30`, display:'flex', gap:10, alignItems:'center'}}>
            <div style={{width:36, height:36, borderRadius:'50%', background:V3.TEA_DK, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:700}}>+</div>
            <div style={{flex:1}}>
              <div style={{fontSize:11.5, fontWeight:600, color:V3.INK}}>Khách đã được cộng 55 điểm</div>
              <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:1}}>Tổng điểm hiện tại: 1,303</div>
            </div>
          </div>

          <button style={{
            padding:'13px', borderRadius:12,
            background:'rgba(255,255,255,0.6)',
            border:`1.5px solid ${V3.TEA_DK}`,
            color:V3.TEA_DK, fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit',
          }}>
            Tạo đơn mới (N)
          </button>
        </aside>
      </div>
    </V3Shell>
  );
}
window.V3Bill = V3Bill;
