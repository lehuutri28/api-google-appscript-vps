// V3 — Lệnh sản xuất (Manufacturing Orders)
function V3MfgOrders() {
  const [selected, setSelected] = React.useState('MO-2604-018');
  const [tab, setTab] = React.useState('all');

  const mos = [
    {id:'MO-2604-018', p:'Syrup đào Piura 1L', code:'SYR-DAO-1L', qty:'400 L', done:272, unit:'L', start:'24/04 06:00', eta:'24/04 16:30', prog:68, team:'Tổ A · 4 người', lead:'Ng.V.Hùng', qc:'pass', status:'running', line:'Line 1', priority:'high'},
    {id:'MO-2604-019', p:'Trà lài ướp hương', code:'TEA-LAI-100', qty:'120 kg', done:42, unit:'kg', start:'24/04 08:30', eta:'24/04 22:00', prog:34, team:'Tổ B · 3 người', lead:'Tr.T.Mai', qc:'pending', status:'running', line:'Line 2', priority:'normal'},
    {id:'MO-2604-020', p:'Bột matcha premium 20g', code:'BOT-MAT-20', qty:'2.000 gói', done:1820, unit:'gói', start:'24/04 14:00', eta:'24/04 16:15', prog:91, team:'Tổ C · 2 người', lead:'L.V.Nam', qc:'hold', status:'running', line:'Line 3', priority:'normal'},
    {id:'MO-2604-021', p:'Syrup đào · đóng chai', code:'PKG-SYR-1L', qty:'1.200 chai', done:624, unit:'chai', start:'24/04 13:00', eta:'24/04 18:00', prog:52, team:'Tổ A · 2 người', lead:'Ng.V.Hùng', qc:'pass', status:'running', line:'Line 4', priority:'normal'},
    {id:'MO-2604-022', p:'Syrup vải — R&D thử nghiệm', code:'RND-SYR-VAI', qty:'20 L', done:3, unit:'L', start:'24/04 15:00', eta:'24/04 17:30', prog:15, team:'R&D · 1 người', lead:'Ph.M.Khang', qc:'—', status:'running', line:'R&D Lab', priority:'low'},
    {id:'MO-2604-023', p:'Syrup dưa lưới 1L', code:'SYR-DLU-1L', qty:'300 L', done:0, unit:'L', start:'25/04 06:00', eta:'25/04 15:00', prog:0, team:'Tổ A', lead:'—', qc:'—', status:'planned', line:'Line 1', priority:'normal'},
    {id:'MO-2604-024', p:'Trà ô long ướp sen', code:'TEA-OLO-100', qty:'80 kg', done:0, unit:'kg', start:'25/04 08:00', eta:'26/04 18:00', prog:0, team:'Tổ B', lead:'—', qc:'—', status:'planned', line:'Line 2', priority:'normal'},
    {id:'MO-2604-017', p:'Bột sữa thực vật 500g', code:'BOT-SUA-500', qty:'800 gói', done:800, unit:'gói', start:'23/04 06:00', eta:'23/04 18:00', prog:100, team:'Tổ C', lead:'L.V.Nam', qc:'pass', status:'done', line:'Line 3', priority:'normal'},
    {id:'MO-2604-016', p:'Syrup dâu 1L', code:'SYR-DAU-1L', qty:'400 L', done:384, unit:'L', start:'22/04 06:00', eta:'22/04 18:00', prog:100, team:'Tổ A', lead:'Ng.V.Hùng', qc:'hold', status:'done', line:'Line 1', priority:'normal'},
  ];

  const filtered = tab==='all' ? mos : mos.filter(m=>m.status===tab);
  const cur = mos.find(m=>m.id===selected) || mos[0];

  const qcStyle = (qc) => {
    if (qc==='pass') return {bg:`${V3.TEA}22`, c:V3.TEA_DK, l:'✓ Đạt'};
    if (qc==='pending') return {bg:`${V3.WARN}22`, c:'#8a6620', l:'⏳ Chờ'};
    if (qc==='hold') return {bg:`${V3.CLAY}22`, c:V3.CLAY_DK, l:'⚠ Giữ lô'};
    return {bg:'rgba(45,42,30,0.08)', c:V3.INK_MUTE, l:'—'};
  };
  const statusStyle = (s) => {
    if (s==='running') return {bg:`${V3.TEA}18`, c:V3.TEA_DK, l:'● Đang chạy', dot:V3.TEA};
    if (s==='planned') return {bg:`${V3.CLAY}18`, c:V3.CLAY_DK, l:'◷ Đã lên kế hoạch', dot:V3.CLAY};
    if (s==='done') return {bg:'rgba(45,42,30,0.08)', c:V3.INK_SOFT, l:'✓ Hoàn tất', dot:V3.INK_MUTE};
    return {bg:'rgba(45,42,30,0.08)', c:V3.INK_MUTE, l:s, dot:V3.INK_MUTE};
  };

  // BOM for selected
  const bom = [
    {n:'Đường cát trắng', code:'RM-***-2', need:'180 kg', used:'122 kg', left:'58 kg', ok:true},
    {n:'Hương đào tự nhiên', code:'RM-***-7', need:'4.8 L', used:'3.3 L', left:'1.5 L', ok:true},
    {n:'Acid citric', code:'RM-***-9', need:'1.2 kg', used:'0.81 kg', left:'0.39 kg', ok:true},
    {n:'Nước RO', code:'RM-***-1', need:'180 L', used:'122 L', left:'58 L', ok:true},
    {n:'Chất bảo quản (E202)', code:'RM-***-14', need:'0.12 kg', used:'0.08 kg', left:'0.04 kg', ok:true},
  ];

  const steps = [
    {s:'Cân đong NVL', at:'06:00', by:'Tổ A', done:true},
    {s:'Nấu đường (90°C)', at:'06:30 → 08:00', by:'Máy nấu #1', done:true},
    {s:'Lọc tinh', at:'08:00 → 08:45', by:'Máy lọc', done:true},
    {s:'Phối hương + acid', at:'08:45 → 10:00', by:'Tổ A', done:true, qc:'lấy mẫu 1'},
    {s:'Đun tiệt trùng 92°C', at:'10:00 → đang', by:'Line 1', now:true},
    {s:'Làm nguội', at:'dự kiến 13:00', by:'Hệ thống', done:false},
    {s:'Chiết chai + dán nhãn', at:'dự kiến 14:00', by:'Line 4', done:false},
    {s:'QC cuối + đóng thùng', at:'dự kiến 16:00', by:'QC + Tổ A', done:false, qc:'lấy mẫu 2'},
  ];

  return (
    <V3Shell label="V3 · Lệnh sản xuất">
      {/* Sidebar (collapsed mini) */}
      <aside style={{width:60, flexShrink:0, padding:'14px 6px', background:'linear-gradient(180deg, rgba(255,252,245,0.78) 0%, rgba(245,239,226,0.6) 100%)', backdropFilter:'blur(24px)', borderRight:'1px solid rgba(255,255,255,0.8)', display:'flex', flexDirection:'column', gap:6, alignItems:'center', zIndex:2}}>
        <div style={{width:36, height:36, borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, marginBottom:6}}>🏭</div>
        {['▦','⌬','◈','▢','⚐','⚙','▨'].map((ic,i)=>(
          <div key={i} style={{width:38, height:38, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, color: i===1?V3.TEA_DK:V3.INK_SOFT, background: i===1?`${V3.TEA_DK}18`:'transparent', cursor:'pointer'}}>{ic}</div>
        ))}
      </aside>

      {/* Main */}
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, zIndex:1}}>
        {/* Topbar */}
        <div style={{padding:'12px 20px', display:'flex', alignItems:'center', gap:12, background:'rgba(255,252,245,0.5)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12, color:V3.INK_SOFT}}>
            Sản xuất <span style={{color:V3.INK_MUTE, margin:'0 6px'}}>/</span>
            <span style={{color:V3.INK, fontWeight:600}}>Lệnh sản xuất</span>
          </div>
          <div style={{flex:1}}/>
          <div style={{...V3.glass, borderRadius:10, padding:'6px 12px', display:'flex', alignItems:'center', gap:8, minWidth:260}}>
            <span style={{color:V3.INK_MUTE, fontSize:11}}>🔍</span>
            <input placeholder="Tìm mã MO, sản phẩm, tổ..." style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:11.5, color:V3.INK, fontFamily:'inherit'}}/>
          </div>
          <button style={{padding:'7px 12px', borderRadius:9, ...V3.glass, color:V3.INK, fontSize:11, cursor:'pointer', fontFamily:'inherit', fontWeight:500}}>⇣ Xuất Excel</button>
          <button style={{padding:'8px 14px', borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 4px 12px ${V3.TEA}50`}}>+ Tạo lệnh SX</button>
        </div>

        {/* Content: 2 columns */}
        <div style={{flex:1, display:'grid', gridTemplateColumns:'1.4fr 1fr', minHeight:0}}>
          {/* LEFT: list */}
          <div style={{padding:'14px 18px', display:'flex', flexDirection:'column', gap:12, overflow:'hidden'}}>
            {/* Tabs */}
            <div style={{display:'flex', alignItems:'center', gap:12}}>
              <div style={{display:'flex', gap:4, padding:3, borderRadius:10, background:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.85)'}}>
                {[
                  {id:'all', l:'Tất cả', n:mos.length},
                  {id:'running', l:'Đang chạy', n:mos.filter(m=>m.status==='running').length},
                  {id:'planned', l:'Kế hoạch', n:mos.filter(m=>m.status==='planned').length},
                  {id:'done', l:'Hoàn tất', n:mos.filter(m=>m.status==='done').length},
                ].map(t=>(
                  <button key={t.id} onClick={()=>setTab(t.id)} style={{
                    padding:'6px 12px', borderRadius:7, border:'none',
                    background: tab===t.id ? V3.TEA_DK : 'transparent',
                    color: tab===t.id ? V3.CREAM : V3.INK,
                    fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit',
                    display:'flex', alignItems:'center', gap:5,
                  }}>
                    {t.l}
                    <span style={{fontSize:9.5, padding:'1px 5px', borderRadius:3, background: tab===t.id?'rgba(255,255,255,0.25)':'rgba(45,42,30,0.08)', color:tab===t.id?V3.CREAM:V3.INK_SOFT}}>{t.n}</span>
                  </button>
                ))}
              </div>
              <div style={{flex:1}}/>
              <div style={{fontSize:10.5, color:V3.INK_SOFT}}>View:</div>
              <div style={{display:'flex', gap:2, padding:2, borderRadius:7, background:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.85)'}}>
                <button style={{padding:'4px 9px', borderRadius:5, border:'none', background:V3.TEA_DK, color:V3.CREAM, fontSize:10, cursor:'pointer', fontFamily:'inherit'}}>Bảng</button>
                <button style={{padding:'4px 9px', borderRadius:5, border:'none', background:'transparent', color:V3.INK_SOFT, fontSize:10, cursor:'pointer', fontFamily:'inherit'}}>Gantt</button>
                <button style={{padding:'4px 9px', borderRadius:5, border:'none', background:'transparent', color:V3.INK_SOFT, fontSize:10, cursor:'pointer', fontFamily:'inherit'}}>Kanban</button>
              </div>
            </div>

            {/* List */}
            <div style={{flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:6, paddingRight:4}}>
              {filtered.map(m=>{
                const isSel = m.id===selected;
                const ss = statusStyle(m.status);
                const qs = qcStyle(m.qc);
                return (
                  <div key={m.id} onClick={()=>setSelected(m.id)} style={{
                    padding:12, borderRadius:12,
                    background: isSel ? `linear-gradient(135deg, rgba(255,252,245,0.9), ${V3.TEA}12)` : 'rgba(255,255,255,0.55)',
                    border: isSel ? `1.5px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.85)',
                    boxShadow: isSel ? `0 10px 24px ${V3.TEA}22` : '0 4px 12px rgba(90,70,30,0.05)',
                    cursor:'pointer', display:'flex', flexDirection:'column', gap:8,
                    borderLeft: m.priority==='high' ? `3px solid ${V3.CLAY_DK}` : undefined,
                  }}>
                    <div style={{display:'flex', alignItems:'center', gap:8}}>
                      <div style={{fontSize:10.5, fontFamily:'monospace', fontWeight:700, color:V3.INK, padding:'2px 7px', borderRadius:5, background:'rgba(45,42,30,0.06)'}}>{m.id}</div>
                      <span style={{fontSize:9, padding:'2px 7px', borderRadius:4, background:ss.bg, color:ss.c, fontWeight:700, letterSpacing:0.3, display:'inline-flex', alignItems:'center', gap:4}}>
                        <span style={{width:5, height:5, borderRadius:'50%', background:ss.dot}}/>{ss.l}
                      </span>
                      {m.priority==='high' && <span style={{fontSize:9, padding:'2px 6px', borderRadius:4, background:`${V3.CLAY_DK}18`, color:V3.CLAY_DK, fontWeight:700}}>⚡ Ưu tiên</span>}
                      <div style={{flex:1}}/>
                      <span style={{fontSize:9, padding:'2px 6px', borderRadius:4, background:qs.bg, color:qs.c, fontWeight:700}}>{qs.l}</span>
                    </div>
                    <div style={{display:'flex', alignItems:'flex-start', gap:10}}>
                      <div style={{flex:1, minWidth:0}}>
                        <div style={{fontSize:13, fontWeight:700, color:V3.INK, letterSpacing:'-0.01em'}}>{m.p}</div>
                        <div style={{fontSize:10, color:V3.INK_MUTE, fontFamily:'monospace', marginTop:1}}>{m.code}</div>
                        <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:4, display:'flex', gap:10, flexWrap:'wrap'}}>
                          <span>📦 {m.qty}</span>
                          <span>🏭 {m.line}</span>
                          <span>👥 {m.team}</span>
                        </div>
                      </div>
                      <div style={{textAlign:'right', minWidth:90}}>
                        <div style={{fontSize:18, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em', fontVariantNumeric:'tabular-nums'}}>{m.prog}%</div>
                        <div style={{fontSize:9, color:V3.INK_SOFT}}>{m.done}/{m.qty.split(' ')[0]} {m.unit}</div>
                      </div>
                    </div>
                    <div style={{display:'flex', alignItems:'center', gap:8}}>
                      <div style={{flex:1, height:5, borderRadius:3, background:'rgba(45,42,30,0.08)', overflow:'hidden'}}>
                        <div style={{width:m.prog+'%', height:'100%', background:`linear-gradient(90deg, ${V3.TEA}, ${V3.TEA_DK})`, borderRadius:3}}/>
                      </div>
                      <div style={{fontSize:9.5, color:V3.INK_SOFT, fontFamily:'monospace', minWidth:120, textAlign:'right'}}>{m.start} → {m.eta}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: detail panel */}
          <div style={{background:'rgba(255,252,245,0.35)', borderLeft:'1px solid rgba(255,255,255,0.85)', overflow:'hidden', display:'flex', flexDirection:'column'}}>
            <div style={{padding:'14px 18px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
              <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:6}}>
                <div style={{fontSize:11, fontFamily:'monospace', fontWeight:700, color:V3.INK, padding:'2px 8px', borderRadius:5, background:V3.TEA_DK+'18'}}>{cur.id}</div>
                <span style={{fontSize:9, padding:'2px 7px', borderRadius:4, background:statusStyle(cur.status).bg, color:statusStyle(cur.status).c, fontWeight:700}}>{statusStyle(cur.status).l}</span>
              </div>
              <div style={{fontSize:17, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em'}}>{cur.p}</div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:3}}>Bắt đầu {cur.start} · Dự kiến xong {cur.eta} · Tổ trưởng <b style={{color:V3.INK}}>{cur.lead}</b></div>

              {/* progress bar big */}
              <div style={{marginTop:12}}>
                <div style={{display:'flex', justifyContent:'space-between', fontSize:10, color:V3.INK_SOFT, marginBottom:4}}>
                  <span>Tiến độ sản xuất</span>
                  <span><b style={{color:V3.INK}}>{cur.done} {cur.unit}</b> / {cur.qty}</span>
                </div>
                <div style={{height:10, borderRadius:5, background:'rgba(45,42,30,0.08)', overflow:'hidden'}}>
                  <div style={{width:cur.prog+'%', height:'100%', background:`linear-gradient(90deg, ${V3.TEA}, ${V3.TEA_DK})`, borderRadius:5, display:'flex', alignItems:'center', justifyContent:'flex-end', paddingRight:6}}>
                    <span style={{fontSize:9, fontWeight:700, color:V3.CREAM}}>{cur.prog}%</span>
                  </div>
                </div>
              </div>

              <div style={{display:'flex', gap:6, marginTop:12}}>
                <button style={{flex:1, padding:'8px 10px', borderRadius:8, background:`${V3.CLAY_DK}18`, border:`1px solid ${V3.CLAY_DK}30`, color:V3.CLAY_DK, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>⏸ Tạm dừng</button>
                <button style={{flex:1, padding:'8px 10px', borderRadius:8, background:`${V3.WARN}18`, border:`1px solid ${V3.WARN}30`, color:'#8a6620', fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>⚠ Báo sự cố</button>
                <button style={{flex:1, padding:'8px 10px', borderRadius:8, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 3px 8px ${V3.TEA}40`}}>✓ Ghi nhận SX</button>
              </div>
            </div>

            <div style={{flex:1, overflowY:'auto', padding:'14px 18px', display:'flex', flexDirection:'column', gap:14}}>
              {/* BOM */}
              <div>
                <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:8}}>
                  <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>◈ Công thức (BOM) · định mức vs thực tế</div>
                  <span style={{fontSize:9, color:V3.INK_MUTE}}>🔒 tên NCC đã ẩn</span>
                </div>
                <div style={{...V3.glass, borderRadius:10, padding:8}}>
                  <div style={{display:'grid', gridTemplateColumns:'1.4fr 60px 60px 60px', gap:6, padding:'4px 6px 6px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                    <div>NVL</div><div style={{textAlign:'right'}}>Định mức</div><div style={{textAlign:'right'}}>Đã dùng</div><div style={{textAlign:'right'}}>Còn lại</div>
                  </div>
                  {bom.map((b,i)=>(
                    <div key={i} style={{display:'grid', gridTemplateColumns:'1.4fr 60px 60px 60px', gap:6, padding:'6px', fontSize:10.5, alignItems:'center', borderBottom:i<bom.length-1?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                      <div>
                        <div style={{color:V3.INK, fontWeight:500}}>{b.n}</div>
                        <div style={{fontSize:9, color:V3.INK_MUTE, fontFamily:'monospace'}}>{b.code}</div>
                      </div>
                      <div style={{textAlign:'right', color:V3.INK_SOFT}}>{b.need}</div>
                      <div style={{textAlign:'right', color:V3.INK, fontWeight:600}}>{b.used}</div>
                      <div style={{textAlign:'right', color:V3.TEA_DK, fontWeight:600}}>{b.left}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Steps timeline */}
              <div>
                <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>▦ Quy trình công đoạn</div>
                <div style={{...V3.glass, borderRadius:10, padding:'10px 12px'}}>
                  {steps.map((s,i)=>(
                    <div key={i} style={{display:'grid', gridTemplateColumns:'22px 1fr 110px', gap:8, padding:'5px 0', alignItems:'center'}}>
                      <div style={{display:'flex', flexDirection:'column', alignItems:'center'}}>
                        <div style={{
                          width:14, height:14, borderRadius:'50%',
                          background: s.done ? V3.TEA_DK : s.now ? V3.WARN : 'rgba(45,42,30,0.12)',
                          border: s.now ? `2px solid ${V3.WARN}` : 'none',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          color:V3.CREAM, fontSize:8, fontWeight:700,
                          boxShadow: s.now ? `0 0 0 3px ${V3.WARN}25` : 'none',
                          animation: s.now ? 'pulse 2s infinite' : 'none',
                        }}>{s.done?'✓':''}</div>
                        {i<steps.length-1 && <div style={{width:2, flex:1, minHeight:8, background: s.done ? V3.TEA_DK : 'rgba(45,42,30,0.1)'}}/>}
                      </div>
                      <div>
                        <div style={{fontSize:11, color: s.done||s.now?V3.INK:V3.INK_SOFT, fontWeight: s.now?700:s.done?600:500}}>{s.s}</div>
                        {s.qc && <span style={{fontSize:8.5, padding:'1px 5px', borderRadius:3, background:`${V3.CLAY}25`, color:V3.CLAY_DK, fontWeight:700, letterSpacing:0.3, marginTop:2, display:'inline-block'}}>QC · {s.qc}</span>}
                      </div>
                      <div style={{textAlign:'right', fontSize:9.5, color:V3.INK_SOFT, fontFamily:'monospace'}}>
                        <div>{s.at}</div>
                        <div style={{fontSize:8.5, color:V3.INK_MUTE}}>{s.by}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Environment + traceability */}
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10}}>
                <div style={{...V3.glass, borderRadius:10, padding:10}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:6}}>🌡 Môi trường · HACCP</div>
                  {[
                    {l:'Nhiệt độ nồi', v:'92°C', ok:true, range:'90-95°C'},
                    {l:'pH thành phẩm', v:'3.8', ok:true, range:'3.5-4.0'},
                    {l:'Brix', v:'64°', ok:true, range:'62-66°'},
                    {l:'Độ ẩm phòng', v:'58%', ok:true, range:'≤65%'},
                  ].map((e,i)=>(
                    <div key={i} style={{display:'flex', justifyContent:'space-between', fontSize:10, padding:'3px 0', borderBottom:i<3?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                      <span style={{color:V3.INK_SOFT}}>{e.l}</span>
                      <div style={{display:'flex', gap:6, alignItems:'baseline'}}>
                        <span style={{color:V3.INK, fontWeight:700, fontFamily:'monospace'}}>{e.v}</span>
                        <span style={{fontSize:8.5, color:e.ok?V3.TEA_DK:V3.CLAY_DK}}>{e.ok?'✓':'✕'} {e.range}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{...V3.glass, borderRadius:10, padding:10}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:6}}>⋈ Truy xuất · Chất lượng</div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, marginBottom:4}}>Lô sản xuất: <b style={{color:V3.INK, fontFamily:'monospace'}}>LOT-SYR-2404-018</b></div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, marginBottom:4}}>HSD dự kiến: <b style={{color:V3.INK}}>24/04/2027</b></div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, marginBottom:4}}>Công bố: <b style={{color:V3.TEA_DK}}>Số 12/2024/VATHCM</b></div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, marginBottom:8}}>Kiểm nghiệm: <b style={{color:V3.TEA_DK}}>QUATEST 3 · 15/03/2025</b></div>
                  <div style={{padding:'6px 8px', borderRadius:6, background:`${V3.TEA}15`, fontSize:9.5, color:V3.TEA_DK, fontWeight:600, display:'flex', alignItems:'center', gap:6}}>
                    <span>📱</span> QR truy xuất đã tạo · in trên nhãn
                  </div>
                </div>
              </div>

              {/* Cost preview */}
              <div style={{...V3.glass, borderRadius:10, padding:10}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>₫ Giá thành dự kiến</div>
                  <div style={{fontSize:9, color:V3.INK_MUTE}}>Cập nhật theo thực tế</div>
                </div>
                <div style={{display:'flex', gap:10, alignItems:'baseline'}}>
                  <div style={{fontSize:20, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em'}}>9.840.000đ</div>
                  <div style={{fontSize:10, color:V3.INK_SOFT}}><b style={{color:V3.INK}}>24.600đ</b>/L</div>
                  <div style={{flex:1}}/>
                  <span style={{fontSize:9.5, padding:'2px 7px', borderRadius:4, background:`${V3.TEA}20`, color:V3.TEA_DK, fontWeight:700}}>▼ 2.1% vs định mức</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </V3Shell>
  );
}
window.V3MfgOrders = V3MfgOrders;
