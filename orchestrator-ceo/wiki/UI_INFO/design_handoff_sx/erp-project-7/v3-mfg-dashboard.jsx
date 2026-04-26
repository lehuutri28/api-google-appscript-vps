// V3 Tea Garden — Dashboard Sản xuất (syrup / trà ướp / bột pha chế / đóng gói)
function V3MfgDashboard() {
  // Nav items for Sản xuất module (existing + missing marked with *NEW*)
  const mfgNav = [
    {g:'Vận hành', items:[
      {i:'▦', l:'Dashboard SX', a:true},
      {i:'⌬', l:'Lệnh sản xuất'},
      {i:'▤', l:'Kế hoạch SX'},
      {i:'⌧', l:'Lịch trình máy/ca', neu:true},
    ]},
    {g:'Công thức & Định mức', items:[
      {i:'◈', l:'Công thức (BOM)'},
      {i:'◇', l:'Định mức tiêu hao', neu:true},
      {i:'◉', l:'SOP & Video quy trình', neu:true},
      {i:'◆', l:'R&D công thức mới', neu:true},
    ]},
    {g:'Nguyên liệu & WIP', items:[
      {i:'▢', l:'Kho NVL (bảo mật)', neu:true, lock:true},
      {i:'◐', l:'Tồn bán thành phẩm (WIP)', neu:true},
      {i:'◪', l:'MRP — nhu cầu NVL', neu:true},
      {i:'▥', l:'Phiếu nhập/xuất SX', neu:true},
    ]},
    {g:'Chất lượng & HSD', items:[
      {i:'⚐', l:'QC — Chất lượng'},
      {i:'⛊', l:'HACCP checkpoints', neu:true},
      {i:'⊠', l:'Hồ sơ chứng nhận'},
      {i:'⋈', l:'Truy xuất lô'},
    ]},
    {g:'Máy móc & Nhân công', items:[
      {i:'⚙', l:'Máy móc thiết bị'},
      {i:'⚒', l:'Bảo trì (CMMS)', neu:true},
      {i:'◷', l:'Ca / tổ SX', neu:true},
    ]},
    {g:'Kết quả', items:[
      {i:'▲', l:'Hao hụt'},
      {i:'₫', l:'Giá thành SX', neu:true},
      {i:'▨', l:'Báo cáo SX'},
    ]},
  ];

  // Live production lines
  const lines = [
    {n:'Line 1 · Syrup', cur:'Syrup đào Piura', pct:68, eta:'42 phút', qty:'280/400 L', status:'ok', temp:'92°C', ph:'3.8'},
    {n:'Line 2 · Trà ướp hương', cur:'Trà lài Tân Cương', pct:34, eta:'4h 20p', qty:'42/120 kg', status:'ok', temp:'38°C (ủ)', ph:'—'},
    {n:'Line 3 · Bột pha chế', cur:'Bột matcha premium', pct:91, eta:'8 phút', qty:'1.820/2.000 gói', status:'warn', temp:'—', ph:'—'},
    {n:'Line 4 · Đóng gói', cur:'Syrup đào · chai 1L', pct:52, eta:'1h 15p', qty:'624/1.200 chai', status:'ok', temp:'—', ph:'—'},
  ];

  // Active MOs
  const mos = [
    {id:'MO-2604-018', p:'Syrup đào Piura 1L', qty:'400 L', start:'06:00', eta:'16:30', prog:68, team:'Tổ A', qc:'pass'},
    {id:'MO-2604-019', p:'Trà lài ướp hương', qty:'120 kg', start:'08:30', eta:'22:00', prog:34, team:'Tổ B', qc:'pending'},
    {id:'MO-2604-020', p:'Bột matcha premium 20g', qty:'2.000 gói', start:'14:00', eta:'16:15', prog:91, team:'Tổ C', qc:'hold'},
    {id:'MO-2604-021', p:'Syrup đào · đóng chai', qty:'1.200 chai', start:'13:00', eta:'18:00', prog:52, team:'Tổ A', qc:'pass'},
    {id:'MO-2604-022', p:'Syrup vải — R&D thử nghiệm', qty:'20 L', start:'15:00', eta:'17:30', prog:15, team:'R&D', qc:'—'},
  ];

  const alerts = [
    {t:'warn', msg:'Lot SYR-2603-041 (Syrup dâu) đang chờ kết quả kiểm nghiệm công bố — gửi QUATEST 3 từ 22/04'},
    {t:'danger', msg:'Bồn ủ trà số 2: nhiệt độ 42°C vượt ngưỡng HACCP (≤40°C) — đã gửi cảnh báo Tổ B'},
    {t:'info', msg:'NVL "Hương đào tự nhiên PN-7" còn đủ cho 3 ngày SX — MRP đề xuất đặt hàng'},
  ];

  return (
    <V3Shell label="V3 · Dashboard Sản xuất">
      {/* Sidebar */}
      <aside style={{
        width:250, flexShrink:0, padding:'18px 12px',
        background:'linear-gradient(180deg, rgba(255,252,245,0.78) 0%, rgba(245,239,226,0.6) 100%)',
        backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
        borderRight:'1px solid rgba(255,255,255,0.8)',
        boxShadow:'2px 0 20px rgba(90,70,30,0.05)',
        display:'flex', flexDirection:'column', gap:14, zIndex:2, overflowY:'auto',
      }}>
        <div style={{display:'flex', alignItems:'center', gap:10, padding:'4px 6px 12px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
          <div style={{width:34, height:34, borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700}}>🏭</div>
          <div>
            <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>Sản xuất</div>
            <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:1}}>Xưởng Cần Thơ · Vua An Toàn</div>
          </div>
        </div>
        {mfgNav.map((sec, si) => (
          <div key={si}>
            <div style={{fontSize:9, fontWeight:700, color:V3.INK_MUTE, letterSpacing:1.2, textTransform:'uppercase', padding:'0 10px 6px'}}>{sec.g}</div>
            <div style={{display:'flex', flexDirection:'column', gap:1}}>
              {sec.items.map((it, i) => (
                <div key={i} style={{
                  display:'flex', alignItems:'center', gap:9, padding:'7px 10px', borderRadius:7,
                  background: it.a ? `${V3.TEA_DK}15` : 'transparent',
                  borderLeft: it.a ? `2.5px solid ${V3.TEA_DK}` : '2.5px solid transparent',
                  cursor:'pointer',
                }}>
                  <span style={{fontSize:12, color: it.a ? V3.TEA_DK : V3.INK_SOFT, width:14, textAlign:'center'}}>{it.i}</span>
                  <span style={{flex:1, fontSize:11.5, color: it.a ? V3.INK : V3.INK_SOFT, fontWeight: it.a ? 600 : 500}}>{it.l}</span>
                  {it.lock && <span style={{fontSize:9, color:V3.WARN}}>🔒</span>}
                  {it.neu && <span style={{fontSize:8, padding:'1px 5px', borderRadius:3, background:`${V3.CLAY}30`, color:V3.CLAY_DK, fontWeight:700, letterSpacing:0.4}}>MỚI</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </aside>

      {/* Main */}
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, zIndex:1, overflow:'hidden'}}>
        {/* Topbar */}
        <div style={{padding:'12px 24px', display:'flex', alignItems:'center', gap:14, background:'rgba(255,252,245,0.5)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12, color:V3.INK_SOFT}}>
            <span>Sản xuất</span> <span style={{color:V3.INK_MUTE, margin:'0 6px'}}>/</span>
            <span style={{color:V3.INK, fontWeight:600}}>Dashboard SX</span>
          </div>
          <div style={{flex:1}}/>
          <div style={{display:'flex', alignItems:'center', gap:6, padding:'5px 10px', borderRadius:8, background:`${V3.TEA}18`}}>
            <span style={{width:6, height:6, borderRadius:'50%', background:V3.TEA, boxShadow:`0 0 8px ${V3.TEA}`}}/>
            <span style={{fontSize:11, color:V3.TEA_DK, fontWeight:600}}>4/4 line đang chạy</span>
          </div>
          <div style={{...V3.glass, borderRadius:10, padding:'6px 12px', display:'flex', alignItems:'center', gap:6, fontSize:11, color:V3.INK}}>
            <span style={{color:V3.INK_MUTE}}>Ca:</span><b>Ngày (06:00-18:00)</b>
          </div>
          <button style={{padding:'8px 14px', borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 4px 12px ${V3.TEA}50`}}>+ Lệnh SX mới</button>
        </div>

        {/* Content */}
        <div style={{flex:1, padding:'18px 24px 24px', display:'flex', flexDirection:'column', gap:14, overflowY:'auto'}}>
          {/* Hero KPI */}
          <div style={{display:'grid', gridTemplateColumns:'1.4fr repeat(5, 1fr)', gap:12}}>
            <div style={{padding:'14px 18px', borderRadius:16, background:`linear-gradient(135deg, ${V3.TEA_DK} 0%, ${V3.TEA} 100%)`, color:V3.CREAM, display:'flex', flexDirection:'column', justifyContent:'space-between', boxShadow:`0 10px 28px ${V3.TEA}40`}}>
              <div style={{fontSize:10, opacity:0.85, fontWeight:600, letterSpacing:0.6, textTransform:'uppercase'}}>Sản lượng hôm nay</div>
              <div>
                <div style={{display:'flex', alignItems:'baseline', gap:6}}>
                  <span style={{fontSize:28, fontWeight:800, letterSpacing:'-0.03em'}}>1.842</span>
                  <span style={{fontSize:12, opacity:0.85}}>đơn vị / 2.420 KH</span>
                </div>
                <div style={{height:6, borderRadius:3, background:'rgba(255,255,255,0.22)', marginTop:6, overflow:'hidden'}}>
                  <div style={{width:'76%', height:'100%', background:V3.CREAM, borderRadius:3}}/>
                </div>
                <div style={{fontSize:10, opacity:0.9, marginTop:4}}>76% kế hoạch · OEE 84.2%</div>
              </div>
            </div>
            {[
              {l:'Lệnh SX', v:'5', s:'2 sắp xong', c:V3.TEA_DK},
              {l:'Hao hụt', v:'2.4%', s:'Chuẩn ≤ 3%', c:V3.TEA},
              {l:'QC fail', v:'3', s:'/ 42 mẫu test', c:V3.WARN},
              {l:'Lô chờ công bố', v:'2', s:'QUATEST 3', c:V3.CLAY},
              {l:'NVL sắp hết', v:'4', s:'Cần MRP', c:V3.CLAY_DK},
            ].map((k,i)=>(
              <div key={i} style={{padding:'12px 14px', borderRadius:14, background:`linear-gradient(135deg, ${k.c}14, ${k.c}03)`, border:`1px solid ${k.c}28`}}>
                <div style={{fontSize:9.5, color:V3.INK_SOFT, fontWeight:600, letterSpacing:0.4, textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:22, fontWeight:700, color:V3.INK, letterSpacing:'-0.025em', marginTop:2}}>{k.v}</div>
                <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:1}}>{k.s}</div>
              </div>
            ))}
          </div>

          {/* Row 2: Live lines + Alerts */}
          <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:14}}>
            {/* Lines */}
            <div style={{...V3.glass, borderRadius:16, padding:16, display:'flex', flexDirection:'column', gap:10}}>
              <div style={{display:'flex', alignItems:'center', gap:10}}>
                <div style={{fontSize:14, fontWeight:700, color:V3.INK}}>🏭 Dây chuyền đang chạy</div>
                <div style={{flex:1}}/>
                <div style={{fontSize:10, color:V3.INK_SOFT}}>Cập nhật 15 giây trước</div>
              </div>
              <div style={{display:'flex', flexDirection:'column', gap:8}}>
                {lines.map((ln, i) => (
                  <div key={i} style={{
                    padding:'10px 12px', borderRadius:12,
                    background:'rgba(255,255,255,0.5)',
                    border:'1px solid rgba(255,255,255,0.85)',
                    display:'grid', gridTemplateColumns:'160px 1fr 200px 90px', gap:12, alignItems:'center',
                  }}>
                    <div>
                      <div style={{fontSize:11.5, fontWeight:700, color:V3.INK}}>{ln.n}</div>
                      <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:1, display:'flex', gap:8}}>
                        <span>🌡 {ln.temp}</span>
                        {ln.ph!=='—' && <span>pH {ln.ph}</span>}
                      </div>
                    </div>
                    <div>
                      <div style={{fontSize:11, color:V3.INK, fontWeight:600}}>{ln.cur}</div>
                      <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:1}}>{ln.qty}</div>
                    </div>
                    <div>
                      <div style={{display:'flex', alignItems:'center', gap:6}}>
                        <div style={{flex:1, height:8, borderRadius:4, background:'rgba(45,42,30,0.08)', overflow:'hidden'}}>
                          <div style={{width:ln.pct+'%', height:'100%', background: ln.status==='warn' ? V3.WARN : `linear-gradient(90deg, ${V3.TEA}, ${V3.TEA_DK})`, borderRadius:4, transition:'width 400ms'}}/>
                        </div>
                        <span style={{fontSize:11, fontWeight:700, color:V3.INK, minWidth:32, textAlign:'right'}}>{ln.pct}%</span>
                      </div>
                      <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:2}}>Còn {ln.eta}</div>
                    </div>
                    <div style={{display:'flex', gap:4, justifyContent:'flex-end'}}>
                      <button style={{padding:'4px 8px', borderRadius:6, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:10, color:V3.INK, cursor:'pointer', fontFamily:'inherit'}}>Chi tiết</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alerts */}
            <div style={{...V3.glass, borderRadius:16, padding:16, display:'flex', flexDirection:'column', gap:10}}>
              <div style={{fontSize:14, fontWeight:700, color:V3.INK}}>⚠ Cảnh báo · HACCP</div>
              <div style={{display:'flex', flexDirection:'column', gap:8}}>
                {alerts.map((a,i)=>{
                  const c = a.t==='danger' ? V3.CLAY_DK : a.t==='warn' ? V3.WARN : V3.TEA_DK;
                  return (
                    <div key={i} style={{padding:10, borderRadius:10, background:`${c}12`, borderLeft:`3px solid ${c}`}}>
                      <div style={{fontSize:10, fontWeight:700, color:c, letterSpacing:0.5, textTransform:'uppercase'}}>{a.t==='danger'?'Vi phạm':a.t==='warn'?'Cảnh báo':'Thông tin'}</div>
                      <div style={{fontSize:11, color:V3.INK, marginTop:3, lineHeight:1.45}}>{a.msg}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{padding:10, borderRadius:10, background:`${V3.TEA}12`, display:'flex', gap:8, alignItems:'center'}}>
                <span style={{fontSize:14}}>🔒</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>Kho NVL bảo mật</div>
                  <div style={{fontSize:9.5, color:V3.INK_SOFT}}>Chỉ hiển thị tên nội bộ, ẩn NCC · 4 quản lý có quyền xem đầy đủ</div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: MO table + HACCP strip */}
          <div style={{...V3.glass, borderRadius:16, padding:16}}>
            <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:10}}>
              <div style={{fontSize:14, fontWeight:700, color:V3.INK}}>⌬ Lệnh sản xuất đang mở</div>
              <span style={{padding:'2px 8px', borderRadius:5, background:`${V3.CLAY}20`, color:V3.CLAY_DK, fontSize:10, fontWeight:700}}>5 lệnh</span>
              <div style={{flex:1}}/>
              <a style={{fontSize:11, color:V3.TEA_DK, fontWeight:600, cursor:'pointer'}}>Xem tất cả →</a>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'120px 2fr 100px 100px 1.2fr 80px 100px', gap:10, padding:'8px 10px', fontSize:9.5, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
              <div>Mã lệnh</div><div>Sản phẩm</div><div>Số lượng</div><div>Bắt đầu</div><div>Tiến độ / Dự kiến xong</div><div>Tổ</div><div style={{textAlign:'right'}}>QC</div>
            </div>
            {mos.map((m,i)=>{
              const qcColor = m.qc==='pass'?V3.TEA_DK:m.qc==='pending'?V3.WARN:m.qc==='hold'?V3.CLAY_DK:V3.INK_MUTE;
              const qcLabel = m.qc==='pass'?'✓ Đạt':m.qc==='pending'?'⏳ Chờ':m.qc==='hold'?'⚠ Giữ':'—';
              return (
                <div key={i} style={{display:'grid', gridTemplateColumns:'120px 2fr 100px 100px 1.2fr 80px 100px', gap:10, padding:'10px', alignItems:'center', borderBottom:i<mos.length-1?'1px dashed rgba(45,42,30,0.08)':'none'}}>
                  <div style={{fontFamily:'monospace', fontSize:11, color:V3.INK, fontWeight:600}}>{m.id}</div>
                  <div style={{fontSize:11.5, color:V3.INK, fontWeight:500}}>{m.p}</div>
                  <div style={{fontSize:11, color:V3.INK_SOFT}}>{m.qty}</div>
                  <div style={{fontSize:11, color:V3.INK_SOFT, fontFamily:'monospace'}}>{m.start}</div>
                  <div style={{display:'flex', alignItems:'center', gap:6}}>
                    <div style={{flex:1, height:6, borderRadius:3, background:'rgba(45,42,30,0.08)', overflow:'hidden'}}>
                      <div style={{width:m.prog+'%', height:'100%', background:`linear-gradient(90deg, ${V3.TEA}, ${V3.TEA_DK})`, borderRadius:3}}/>
                    </div>
                    <span style={{fontSize:10, color:V3.INK_SOFT, minWidth:36, textAlign:'right'}}>→ {m.eta}</span>
                  </div>
                  <div style={{fontSize:10.5, color:V3.INK_SOFT}}>{m.team}</div>
                  <div style={{textAlign:'right', fontSize:10, fontWeight:700, color:qcColor}}>{qcLabel}</div>
                </div>
              );
            })}
          </div>

          {/* Row 4: 3 mini panels */}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14}}>
            {/* MRP */}
            <div style={{...V3.glass, borderRadius:16, padding:14}}>
              <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:10}}>
                <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>◪ MRP · NVL cần đặt</div>
                <span style={{padding:'1px 6px', borderRadius:4, background:`${V3.CLAY}25`, color:V3.CLAY_DK, fontSize:9, fontWeight:700}}>MỚI</span>
              </div>
              {[
                {n:'Hương đào tự nhiên', code:'RM-***-7', d:'3 ngày', q:'120 L'},
                {n:'Trà lài ướp', code:'RM-***-12', d:'5 ngày', q:'80 kg'},
                {n:'Matcha bột premium', code:'RM-***-3', d:'1 ngày', q:'40 kg'},
                {n:'Chai PET 1L', code:'PKG-21', d:'7 ngày', q:'5.000 chai'},
              ].map((r,i)=>(
                <div key={i} style={{display:'flex', gap:10, padding:'7px 0', alignItems:'center', borderBottom:i<3?'1px dashed rgba(45,42,30,0.08)':'none'}}>
                  <div style={{flex:1, minWidth:0}}>
                    <div style={{fontSize:11, color:V3.INK, fontWeight:600, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{r.n}</div>
                    <div style={{fontSize:9, color:V3.INK_MUTE, fontFamily:'monospace'}}>{r.code} 🔒</div>
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontSize:10.5, color:V3.INK, fontWeight:600}}>{r.q}</div>
                    <div style={{fontSize:9, color:r.d==='1 ngày'?V3.CLAY_DK:V3.INK_SOFT, fontWeight:r.d==='1 ngày'?700:400}}>còn {r.d}</div>
                  </div>
                </div>
              ))}
              <button style={{width:'100%', marginTop:10, padding:'7px 10px', borderRadius:8, background:`${V3.TEA_DK}15`, border:`1px solid ${V3.TEA_DK}40`, color:V3.TEA_DK, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Tạo đơn đặt hàng →</button>
            </div>

            {/* Lô chờ công bố + truy xuất */}
            <div style={{...V3.glass, borderRadius:16, padding:14}}>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK, marginBottom:10}}>⊠ Lô chờ công bố chất lượng</div>
              {[
                {lot:'SYR-2603-041', p:'Syrup dâu 1L', d:'Gửi QUATEST 3 · 22/04', s:'pending'},
                {lot:'TEA-2604-012', p:'Trà lài ướp 100g', d:'Dự kiến công bố 28/04', s:'pending'},
                {lot:'BOT-2604-008', p:'Bột matcha premium', d:'✓ Đã công bố · HSD 11/2027', s:'done'},
              ].map((l,i)=>(
                <div key={i} style={{padding:'8px 10px', borderRadius:8, background: l.s==='done'?`${V3.TEA}10`:`${V3.WARN}10`, marginBottom:6}}>
                  <div style={{display:'flex', alignItems:'center', gap:6}}>
                    <div style={{fontSize:10.5, color:V3.INK, fontWeight:700, fontFamily:'monospace'}}>{l.lot}</div>
                    <span style={{fontSize:8.5, padding:'1px 5px', borderRadius:3, background: l.s==='done'?V3.TEA_DK:V3.WARN, color:V3.CREAM, fontWeight:700, letterSpacing:0.4}}>{l.s==='done'?'ĐÃ CÔNG BỐ':'ĐANG CHỜ'}</span>
                  </div>
                  <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:2}}>{l.p}</div>
                  <div style={{fontSize:9.5, color:V3.INK_MUTE, marginTop:1}}>{l.d}</div>
                </div>
              ))}
              <button style={{width:'100%', marginTop:4, padding:'7px 10px', borderRadius:8, background:'transparent', border:`1px dashed ${V3.CLAY}55`, color:V3.CLAY_DK, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Gửi mẫu kiểm nghiệm</button>
            </div>

            {/* Giá thành + bảo trì */}
            <div style={{...V3.glass, borderRadius:16, padding:14}}>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK, marginBottom:10}}>₫ Giá thành SX hôm nay</div>
              <div style={{display:'flex', alignItems:'baseline', gap:6}}>
                <span style={{fontSize:24, fontWeight:800, color:V3.INK, letterSpacing:'-0.025em'}}>42.6M</span>
                <span style={{fontSize:10, color:V3.TEA_DK, fontWeight:700, padding:'1px 6px', borderRadius:4, background:`${V3.TEA}20`}}>▼ 3.2% vs KH</span>
              </div>
              <div style={{display:'flex', flexDirection:'column', gap:5, marginTop:10}}>
                {[
                  {l:'NVL', v:58, c:V3.TEA_DK},
                  {l:'Nhân công', v:22, c:V3.CLAY_DK},
                  {l:'Khấu hao máy', v:12, c:V3.WARN},
                  {l:'Điện/nước', v:8, c:V3.INK_SOFT},
                ].map((x,i)=>(
                  <div key={i} style={{display:'flex', alignItems:'center', gap:8}}>
                    <div style={{fontSize:10, color:V3.INK_SOFT, width:80}}>{x.l}</div>
                    <div style={{flex:1, height:6, borderRadius:3, background:'rgba(45,42,30,0.06)', overflow:'hidden'}}>
                      <div style={{width:x.v+'%', height:'100%', background:x.c, borderRadius:3}}/>
                    </div>
                    <div style={{fontSize:10, color:V3.INK, fontWeight:600, minWidth:28, textAlign:'right'}}>{x.v}%</div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:12, paddingTop:10, borderTop:'1px dashed rgba(45,42,30,0.08)'}}>
                <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:4}}>⚒ Bảo trì sắp đến</div>
                <div style={{fontSize:10, color:V3.INK_SOFT, lineHeight:1.5}}>
                  <div>• Máy chiết chai Line 4 — <b style={{color:V3.WARN}}>2 ngày</b></div>
                  <div>• Bồn ủ trà #2 — <b style={{color:V3.CLAY_DK}}>quá hạn 3 ngày</b></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes pulse { 0%,100% {opacity:1} 50% {opacity:0.4} }`}</style>
    </V3Shell>
  );
}
window.V3MfgDashboard = V3MfgDashboard;
