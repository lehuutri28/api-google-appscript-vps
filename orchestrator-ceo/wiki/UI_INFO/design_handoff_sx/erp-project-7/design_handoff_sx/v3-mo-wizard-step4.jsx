// V3 — Wizard Bước 4: Xác nhận & Phát hành lệnh SX
function V3MoWizardStep4() {
  return (
    <V3Shell label="V3 · Wizard B4 Xác nhận">
      <div style={{position:'absolute', inset:0, background:'rgba(45,42,30,0.28)', backdropFilter:'blur(6px)'}}/>
      <div style={{
        position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)',
        width:1200, height:880,
        borderRadius:20,
        background:'linear-gradient(145deg, rgba(255,252,245,0.98), rgba(245,239,226,0.95))',
        backdropFilter:'blur(32px)',
        border:'1px solid rgba(255,255,255,0.9)',
        boxShadow:'0 30px 80px rgba(45,42,30,0.25)',
        display:'flex', flexDirection:'column', overflow:'hidden',
      }}>
        {/* Header */}
        <div style={{padding:'16px 24px 12px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
          <div style={{display:'flex', alignItems:'center', gap:10}}>
            <div style={{width:36, height:36, borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16}}>⌬</div>
            <div style={{flex:1}}>
              <div style={{fontSize:16, fontWeight:700, color:V3.INK}}>Tạo lệnh sản xuất · <span style={{color:V3.TEA_DK}}>Bước 4/4 — Xác nhận & phát hành</span></div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT}}>Kiểm tra lại toàn bộ rồi phát hành lệnh</div>
            </div>
            {[1,2,3,4].map(n=>(
              <React.Fragment key={n}>
                <div style={{width:22, height:22, borderRadius:'50%', background: n<4?V3.TEA_DK : `linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, boxShadow:n===4?`0 3px 8px ${V3.TEA}55`:'none'}}>{n<4?'✓':n}</div>
                {n<4 && <div style={{width:24, height:2, background:V3.TEA_DK}}/>}
              </React.Fragment>
            ))}
            <button style={{marginLeft:8, width:30, height:30, borderRadius:7, background:'rgba(45,42,30,0.06)', border:'none', fontSize:14, cursor:'pointer'}}>✕</button>
          </div>
        </div>

        {/* Body — 2 cols */}
        <div style={{flex:1, display:'grid', gridTemplateColumns:'1fr 420px', minHeight:0}}>
          {/* LEFT — summary sections */}
          <div style={{padding:'16px 22px', overflowY:'auto', display:'flex', flexDirection:'column', gap:12}}>

            {/* Hero MO card */}
            <div style={{padding:18, borderRadius:16, background:`linear-gradient(135deg, ${V3.TEA_DK} 0%, ${V3.TEA} 100%)`, color:V3.CREAM, boxShadow:`0 12px 30px ${V3.TEA}40`, position:'relative', overflow:'hidden'}}>
              <div style={{position:'absolute', top:-30, right:-30, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.08)'}}/>
              <div style={{display:'flex', alignItems:'flex-start', gap:14, position:'relative'}}>
                <div style={{flex:1}}>
                  <div style={{fontSize:10, opacity:0.85, fontWeight:700, letterSpacing:0.8, textTransform:'uppercase'}}>Mã lệnh sản xuất</div>
                  <div style={{fontSize:26, fontWeight:800, fontFamily:'monospace', letterSpacing:'-0.01em', marginTop:2}}>MO-2604-025</div>
                  <div style={{fontSize:14, fontWeight:600, marginTop:8}}>Syrup đào Piura · <b>400 Lít</b></div>
                  <div style={{fontSize:11, opacity:0.85, marginTop:2}}>Lô: LOT-SYR-2604-025 · HSD dự kiến 26/04/2027</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{width:76, height:76, borderRadius:8, background:V3.CREAM, padding:6, display:'flex', alignItems:'center', justifyContent:'center'}}>
                    {/* QR placeholder */}
                    <svg viewBox="0 0 40 40" width="64" height="64">
                      {Array.from({length:64}).map((_,i)=>{
                        const x=(i%8)*5, y=Math.floor(i/8)*5;
                        const filled = (i*7+3)%3!==0;
                        return <rect key={i} x={x} y={y} width={4.4} height={4.4} fill={filled?V3.INK:'transparent'}/>;
                      })}
                      <rect x={0} y={0} width={14} height={14} fill="none" stroke={V3.INK} strokeWidth={2}/>
                      <rect x={4} y={4} width={6} height={6} fill={V3.TEA_DK}/>
                      <rect x={26} y={0} width={14} height={14} fill="none" stroke={V3.INK} strokeWidth={2}/>
                      <rect x={30} y={4} width={6} height={6} fill={V3.TEA_DK}/>
                      <rect x={0} y={26} width={14} height={14} fill="none" stroke={V3.INK} strokeWidth={2}/>
                      <rect x={4} y={30} width={6} height={6} fill={V3.TEA_DK}/>
                    </svg>
                  </div>
                  <div style={{fontSize:9, opacity:0.85, marginTop:4}}>QR truy xuất lô</div>
                </div>
              </div>
            </div>

            {/* Review sections — 2x2 grid */}
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10}}>
              {/* Thời gian */}
              <div style={{...V3.glass, borderRadius:12, padding:12}}>
                <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:8}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>🕐 Thời gian & dây chuyền</div>
                  <div style={{flex:1}}/>
                  <a style={{fontSize:9.5, color:V3.TEA_DK, fontWeight:600, cursor:'pointer'}}>Sửa</a>
                </div>
                <div style={{fontSize:10.5, color:V3.INK_SOFT, lineHeight:1.7}}>
                  <div><b style={{color:V3.INK}}>Line 1 · Syrup</b></div>
                  <div>Bắt đầu: <b style={{color:V3.INK, fontFamily:'monospace'}}>T.Bảy 26/04 · 06:00</b></div>
                  <div>Xong dự kiến: <b style={{color:V3.INK, fontFamily:'monospace'}}>26/04 · 16:30</b> (10.5h)</div>
                  <div>Ca Ngày · Tổ A (Ng.V.Hùng) · 4 người</div>
                </div>
              </div>

              {/* NVL */}
              <div style={{...V3.glass, borderRadius:12, padding:12}}>
                <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:8}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>📦 Nguyên vật liệu</div>
                  <div style={{flex:1}}/>
                  <a style={{fontSize:9.5, color:V3.TEA_DK, fontWeight:600, cursor:'pointer'}}>Sửa BOM</a>
                </div>
                <div style={{fontSize:10.5, color:V3.INK_SOFT, lineHeight:1.7}}>
                  <div><b style={{color:V3.INK}}>7 NVL</b> (bí mật NCC 🔒)</div>
                  <div>Đường 180kg · Hương đào 4.8L · Acid 1.2kg</div>
                  <div>Nước RO 180L · E202 0.12kg <span style={{color:V3.CLAY_DK, fontWeight:700}}>(MRP đã gửi)</span></div>
                  <div>1.200 chai + nhãn</div>
                </div>
              </div>

              {/* Chất lượng */}
              <div style={{...V3.glass, borderRadius:12, padding:12}}>
                <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:8}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>⊠ Chất lượng & công bố</div>
                </div>
                <div style={{fontSize:10.5, color:V3.INK_SOFT, lineHeight:1.7}}>
                  <div>Công thức: <b style={{color:V3.INK, fontFamily:'monospace'}}>v3.2</b></div>
                  <div>Công bố: <b style={{color:V3.TEA_DK}}>12/2024/VATHCM</b> ✓</div>
                  <div>Kiểm nghiệm: QUATEST 3 · 15/03/2025</div>
                  <div>HACCP: 6 điểm kiểm soát · 2 lấy mẫu</div>
                </div>
              </div>

              {/* Giá thành */}
              <div style={{...V3.glass, borderRadius:12, padding:12}}>
                <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:8}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>₫ Giá thành dự kiến</div>
                </div>
                <div style={{display:'flex', alignItems:'baseline', gap:6}}>
                  <span style={{fontSize:22, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em'}}>9.84M</span>
                  <span style={{fontSize:10, color:V3.INK_SOFT}}><b style={{color:V3.INK}}>24.600đ</b>/L</span>
                </div>
                <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:4, lineHeight:1.6}}>
                  NVL 7.84M · NC 1.2M · Khấu hao+điện 0.8M<br/>
                  Chuẩn định mức: 25.100đ/L → <b style={{color:V3.TEA_DK}}>▼ 2.0%</b>
                </div>
              </div>
            </div>

            {/* Final checklist */}
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:10}}>✓ Sẵn sàng phát hành</div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:6}}>
                {[
                  {ok:true, l:'NVL đủ (E202 đang đặt)'},
                  {ok:true, l:'Line 1 rảnh trong khung giờ'},
                  {ok:true, l:'Tổ A không trùng lệnh khác'},
                  {ok:true, l:'Công bố chất lượng còn hiệu lực'},
                  {ok:true, l:'Máy nấu #1 đã bảo trì 22/04'},
                  {ok:true, l:'HACCP checklist đầy đủ'},
                  {ok:true, l:'QR truy xuất đã tạo'},
                  {ok:false, warn:true, l:'Nhắc Tổ A họp đầu ca 05:45'},
                ].map((c,i)=>(
                  <div key={i} style={{display:'flex', gap:6, alignItems:'center', fontSize:10.5, color:V3.INK}}>
                    <span style={{width:16, height:16, borderRadius:'50%', background: c.ok?V3.TEA_DK:c.warn?V3.WARN:V3.CLAY_DK, color:V3.CREAM, fontSize:9, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center'}}>{c.ok?'✓':c.warn?'i':'✕'}</span>
                    {c.l}
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:4}}>Ghi chú cho tổ (không bắt buộc)</div>
              <textarea placeholder="VD: Lô này dùng cho đơn hàng đại lý Cà Mau, giao chậm nhất 30/04..." style={{width:'100%', minHeight:54, padding:10, borderRadius:8, border:'1px solid rgba(45,42,30,0.12)', background:'rgba(255,255,255,0.7)', fontSize:11, color:V3.INK, fontFamily:'inherit', resize:'none', outline:'none'}}/>
            </div>
          </div>

          {/* RIGHT — publish panel */}
          <div style={{background:'rgba(255,255,255,0.4)', borderLeft:'1px solid rgba(45,42,30,0.08)', padding:18, display:'flex', flexDirection:'column', gap:14, overflowY:'auto'}}>
            <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.6, textTransform:'uppercase'}}>Khi phát hành</div>

            {/* Timeline */}
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              {[
                {i:'📋', l:'Tạo MO + QR truy xuất', desc:'In phiếu lệnh SX (PDF)'},
                {i:'📦', l:'Xuất phiếu xuất kho NVL', desc:'Đường, hương, acid, chai, nhãn...'},
                {i:'🛒', l:'Gửi đơn MRP cho NVL thiếu', desc:'E202 → NCC nội bộ #14'},
                {i:'👥', l:'Thông báo Tổ A (SMS + app)', desc:'5 người · Ng.V.Hùng nhận trước'},
                {i:'📅', l:'Khoá khung Gantt Line 1', desc:'T.Bảy 26/04 · 06:00-16:30'},
                {i:'🌡', l:'Kích hoạt HACCP monitor', desc:'Sensor nhiệt nồi #1 + phòng đóng'},
              ].map((s,i)=>(
                <div key={i} style={{display:'flex', gap:10, padding:'7px 0', borderBottom:i<5?'1px dashed rgba(45,42,30,0.08)':'none', alignItems:'flex-start'}}>
                  <div style={{width:24, height:24, borderRadius:6, background:`${V3.TEA}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, flexShrink:0}}>{s.i}</div>
                  <div style={{flex:1, minWidth:0}}>
                    <div style={{fontSize:11, fontWeight:600, color:V3.INK}}>{s.l}</div>
                    <div style={{fontSize:9.5, color:V3.INK_SOFT}}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Notifications */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:6}}>Gửi thông báo cho</div>
              <div style={{display:'flex', flexDirection:'column', gap:4}}>
                {[
                  {l:'Tổ A (5 người)', on:true},
                  {l:'QC trưởng — Ph.T.Lan', on:true},
                  {l:'Thủ kho NVL — Lê T.Hà', on:true},
                  {l:'Kế toán giá thành', on:false},
                ].map((n,i)=>(
                  <label key={i} style={{display:'flex', alignItems:'center', gap:8, padding:'5px 8px', borderRadius:6, background:'rgba(255,255,255,0.6)', cursor:'pointer', fontSize:10.5, color:V3.INK}}>
                    <div style={{width:30, height:16, borderRadius:10, background: n.on?V3.TEA_DK:'rgba(45,42,30,0.15)', position:'relative', flexShrink:0, transition:'all 180ms'}}>
                      <div style={{position:'absolute', top:2, left: n.on?16:2, width:12, height:12, borderRadius:'50%', background:V3.CREAM, boxShadow:'0 1px 3px rgba(0,0,0,0.2)', transition:'all 180ms'}}/>
                    </div>
                    <span>{n.l}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* In tài liệu */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:6}}>In / Xuất tài liệu</div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:5}}>
                {['📄 Phiếu MO','📋 Phiếu xuất NVL','🏷 Tem + QR lô','📊 Bảng HACCP'].map((d,i)=>(
                  <button key={i} style={{padding:'7px 8px', borderRadius:7, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:10, color:V3.INK, cursor:'pointer', fontFamily:'inherit', textAlign:'left'}}>{d}</button>
                ))}
              </div>
            </div>

            <div style={{flex:1}}/>

            {/* Final publish */}
            <div style={{padding:12, borderRadius:12, background:`linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})`, color:V3.CREAM, boxShadow:`0 8px 24px ${V3.TEA}45`}}>
              <div style={{fontSize:10, opacity:0.9, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase'}}>Sau khi phát hành</div>
              <div style={{fontSize:11, marginTop:4, lineHeight:1.5, opacity:0.95}}>Lệnh sẽ xuất hiện ở dashboard SX với trạng thái <b>"Đã lên kế hoạch"</b>. Tổ trưởng có thể bắt đầu ghi nhận SX vào 06:00 T.Bảy.</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{padding:'14px 24px', borderTop:'1px solid rgba(45,42,30,0.08)', display:'flex', alignItems:'center', gap:10, background:'rgba(255,252,245,0.5)'}}>
          <button style={{padding:'9px 14px', borderRadius:9, background:'transparent', border:'1px solid rgba(45,42,30,0.15)', color:V3.INK_SOFT, fontSize:11.5, cursor:'pointer', fontFamily:'inherit'}}>Huỷ</button>
          <div style={{flex:1}}/>
          <button style={{padding:'9px 14px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.12)', color:V3.INK, fontSize:11.5, cursor:'pointer', fontFamily:'inherit'}}>💾 Lưu nháp</button>
          <button style={{padding:'9px 14px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.12)', color:V3.INK, fontSize:11.5, cursor:'pointer', fontFamily:'inherit'}}>← Quay lại Gantt</button>
          <button style={{padding:'10px 24px', borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 6px 16px ${V3.TEA}55`, display:'flex', alignItems:'center', gap:6}}>
            ✓ Phát hành lệnh SX
          </button>
        </div>
      </div>
    </V3Shell>
  );
}
window.V3MoWizardStep4 = V3MoWizardStep4;
