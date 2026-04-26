// V3 — Wizard Bước 3: Gantt chọn line/ca/tổ
function V3MoWizardStep3() {
  const days = ['T.Năm 24/04','T.Sáu 25/04','T.Bảy 26/04','CN 27/04','T.Hai 28/04','T.Ba 29/04','T.Tư 30/04'];
  const hours = 24;
  const totalHours = 7 * hours;
  const lines = [
    {id:'L1', n:'Line 1 · Syrup', sub:'Nồi nấu 500L · chiết 1200ch/h', compat:true},
    {id:'L2', n:'Line 2 · Trà ướp', sub:'Bồn ủ 150kg · buồng sấy', compat:false},
    {id:'L3', n:'Line 3 · Bột pha chế', sub:'Nghiền + đóng gói', compat:false},
    {id:'L4', n:'Line 4 · Đóng gói', sub:'Chiết chai + dán nhãn', compat:true},
  ];
  // existing MOs (day idx, startHour, durHours, label, color)
  const existing = {
    L1: [
      {d:0, s:6, dur:10.5, mo:'MO-018', p:'Syrup đào 400L', team:'A', shift:'ngày'},
      {d:1, s:18, dur:9, mo:'MO-023', p:'Syrup dưa lưới 300L', team:'A', shift:'đêm'},
      {d:4, s:6, dur:10, mo:'MO-028', p:'Syrup dâu 400L', team:'A', shift:'ngày'},
    ],
    L2: [
      {d:0, s:8.5, dur:13.5, mo:'MO-019', p:'Trà lài 120kg', team:'B', shift:'ngày'},
      {d:2, s:8, dur:34, mo:'MO-024', p:'Trà ô long ướp sen', team:'B', shift:'ngày+đêm'},
    ],
    L3: [
      {d:0, s:14, dur:2.5, mo:'MO-020', p:'Bột matcha 2000 gói', team:'C', shift:'ngày'},
      {d:3, s:6, dur:12, mo:'MO-027', p:'Bột sữa TV 800g', team:'C', shift:'ngày'},
    ],
    L4: [
      {d:0, s:13, dur:5, mo:'MO-021', p:'Chiết syrup đào', team:'A', shift:'ngày'},
      {d:5, s:6, dur:6, mo:'MO-031', p:'Chiết trà cô đặc', team:'A', shift:'ngày'},
    ],
  };
  // New MO placement (draggable preview)
  const [place, setPlace] = React.useState({line:'L1', d:2, s:6, dur:10.5}); // Sat 26/04 6am → ~16:30
  const [team, setTeam] = React.useState('A');
  const [shift, setShift] = React.useState('ngày');

  const pxPerHour = 4;  // 24h * 4 = 96px wide per day column
  const rowH = 56;
  const colW = hours * pxPerHour;

  // Conflict check: does new placement overlap existing on same line?
  const newStartAbs = place.d*24 + place.s;
  const newEndAbs = newStartAbs + place.dur;
  const conflicts = (existing[place.line]||[]).filter(b=>{
    const bs = b.d*24 + b.s;
    const be = bs + b.dur;
    return !(newEndAbs <= bs || newStartAbs >= be);
  });

  const blockColor = (team) => team==='A'?V3.TEA_DK : team==='B'?V3.CLAY_DK : team==='C'?V3.WARN : V3.INK_SOFT;

  return (
    <V3Shell label="V3 · Wizard B3 Gantt">
      {/* Modal with stepper */}
      <div style={{position:'absolute', inset:0, background:'rgba(45,42,30,0.28)', backdropFilter:'blur(6px)'}}/>
      <div style={{
        position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)',
        width:1340, height:900,
        borderRadius:20,
        background:'linear-gradient(145deg, rgba(255,252,245,0.98), rgba(245,239,226,0.95))',
        backdropFilter:'blur(32px)',
        border:'1px solid rgba(255,255,255,0.9)',
        boxShadow:'0 30px 80px rgba(45,42,30,0.25)',
        display:'flex', flexDirection:'column', overflow:'hidden',
      }}>
        {/* Header + stepper */}
        <div style={{padding:'16px 22px 12px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
          <div style={{display:'flex', alignItems:'center', gap:10}}>
            <div style={{width:36, height:36, borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16}}>⌬</div>
            <div style={{flex:1}}>
              <div style={{fontSize:16, fontWeight:700, color:V3.INK}}>Tạo lệnh sản xuất · <span style={{color:V3.TEA_DK}}>Bước 3/4 — Gán line & thời gian</span></div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT}}>Syrup đào Piura · 400L · MO-2604-025</div>
            </div>
            {[1,2,3,4].map(n=>(
              <React.Fragment key={n}>
                <div style={{width:22, height:22, borderRadius:'50%', background: n<3?V3.TEA_DK : n===3?`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`:'rgba(45,42,30,0.08)', color: n<=3?V3.CREAM:V3.INK_MUTE, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, boxShadow:n===3?`0 3px 8px ${V3.TEA}55`:'none'}}>{n<3?'✓':n}</div>
                {n<4 && <div style={{width:24, height:2, background: n<3?V3.TEA_DK:'rgba(45,42,30,0.1)'}}/>}
              </React.Fragment>
            ))}
            <button style={{marginLeft:8, width:30, height:30, borderRadius:7, background:'rgba(45,42,30,0.06)', border:'none', fontSize:14, cursor:'pointer'}}>✕</button>
          </div>
        </div>

        {/* Body */}
        <div style={{flex:1, display:'grid', gridTemplateColumns:'1fr 320px', minHeight:0}}>
          {/* LEFT — Gantt */}
          <div style={{padding:'14px 18px', display:'flex', flexDirection:'column', gap:10, minWidth:0}}>
            {/* Toolbar */}
            <div style={{display:'flex', alignItems:'center', gap:10}}>
              <div style={{display:'flex', gap:4, padding:3, borderRadius:9, background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.85)'}}>
                {['Ngày','Tuần','Tháng'].map((p,i)=>(
                  <button key={p} style={{padding:'5px 11px', borderRadius:6, border:'none', background:i===1?V3.TEA_DK:'transparent', color:i===1?V3.CREAM:V3.INK, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>{p}</button>
                ))}
              </div>
              <div style={{...V3.glass, borderRadius:8, padding:'5px 10px', fontSize:10.5, color:V3.INK}}>← 24/04 – 30/04/2026 →</div>
              <div style={{flex:1}}/>
              {/* Legend */}
              <div style={{display:'flex', gap:10, fontSize:9.5, color:V3.INK_SOFT}}>
                {[{l:'Tổ A',c:V3.TEA_DK},{l:'Tổ B',c:V3.CLAY_DK},{l:'Tổ C',c:V3.WARN},{l:'R&D',c:V3.INK_SOFT}].map((x,i)=>(
                  <div key={i} style={{display:'flex', alignItems:'center', gap:4}}><span style={{width:10, height:10, borderRadius:2, background:x.c}}/>{x.l}</div>
                ))}
              </div>
            </div>

            {/* Gantt grid */}
            <div style={{...V3.glass, borderRadius:12, padding:10, flex:1, overflow:'hidden', display:'flex', flexDirection:'column'}}>
              {/* Date header */}
              <div style={{display:'grid', gridTemplateColumns:`180px repeat(${days.length}, ${colW}px)`, borderBottom:'1px solid rgba(45,42,30,0.08)', paddingBottom:6}}>
                <div style={{fontSize:9.5, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase', padding:'0 8px'}}>Dây chuyền</div>
                {days.map((d,i)=>(
                  <div key={i} style={{borderLeft:'1px solid rgba(45,42,30,0.1)', padding:'0 6px'}}>
                    <div style={{fontSize:10.5, color:V3.INK, fontWeight:700}}>{d}</div>
                    <div style={{display:'flex', fontSize:7.5, color:V3.INK_MUTE, marginTop:2, fontFamily:'monospace'}}>
                      <span style={{flex:1}}>00</span><span style={{flex:1}}>06</span><span style={{flex:1}}>12</span><span style={{flex:1}}>18</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Rows */}
              <div style={{flex:1, overflowY:'auto', position:'relative'}}>
                {lines.map((ln, li)=>(
                  <div key={ln.id} style={{
                    display:'grid', gridTemplateColumns:`180px repeat(${days.length}, ${colW}px)`,
                    height:rowH, alignItems:'stretch',
                    borderBottom:li<lines.length-1?'1px solid rgba(45,42,30,0.06)':'none',
                    background: !ln.compat ? 'rgba(45,42,30,0.02)' : 'transparent',
                    opacity: !ln.compat ? 0.55 : 1,
                  }}>
                    <div style={{padding:'8px 10px', display:'flex', flexDirection:'column', justifyContent:'center', borderRight:'1px solid rgba(45,42,30,0.08)'}}>
                      <div style={{display:'flex', alignItems:'center', gap:6}}>
                        <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>{ln.n}</div>
                        {!ln.compat && <span style={{fontSize:8, padding:'1px 5px', borderRadius:3, background:'rgba(45,42,30,0.12)', color:V3.INK_SOFT, fontWeight:700}}>KHÔNG PHÙ HỢP</span>}
                        {ln.compat && ln.id==='L1' && <span style={{fontSize:8, padding:'1px 5px', borderRadius:3, background:`${V3.TEA}25`, color:V3.TEA_DK, fontWeight:700}}>ĐỀ XUẤT</span>}
                      </div>
                      <div style={{fontSize:9, color:V3.INK_MUTE, marginTop:2}}>{ln.sub}</div>
                    </div>
                    {/* Day cells */}
                    {days.map((_, di)=>(
                      <div key={di} style={{borderRight:'1px solid rgba(45,42,30,0.06)', position:'relative'}}>
                        {/* hour ticks */}
                        <div style={{position:'absolute', inset:0, display:'flex', pointerEvents:'none'}}>
                          {[0,1,2,3].map(k=><div key={k} style={{flex:1, borderRight:k<3?'1px dashed rgba(45,42,30,0.05)':'none'}}/>)}
                        </div>
                        {/* shift shading — night 18-06 */}
                        <div style={{position:'absolute', left:0, top:0, width:6*pxPerHour, bottom:0, background:'rgba(45,42,30,0.04)'}}/>
                        <div style={{position:'absolute', left:18*pxPerHour, top:0, width:6*pxPerHour, bottom:0, background:'rgba(45,42,30,0.04)'}}/>
                      </div>
                    ))}
                    {/* Existing MO blocks on this line */}
                    {(existing[ln.id]||[]).map((b,bi)=>{
                      const left = 180 + (b.d*24 + b.s)*pxPerHour;
                      const w = b.dur*pxPerHour;
                      return (
                        <div key={bi} style={{
                          position:'absolute',
                          left, top: li*rowH + 6, width:w, height: rowH-12,
                          borderRadius:6,
                          background: `linear-gradient(135deg, ${blockColor(b.team)}, ${blockColor(b.team)}cc)`,
                          boxShadow:`0 3px 8px ${blockColor(b.team)}40`,
                          padding:'4px 7px',
                          overflow:'hidden',
                          color:V3.CREAM,
                          display:'flex', flexDirection:'column', justifyContent:'center',
                          cursor:'grab',
                        }}>
                          <div style={{fontSize:9, fontWeight:700, letterSpacing:0.3, opacity:0.9, whiteSpace:'nowrap'}}>{b.mo}</div>
                          <div style={{fontSize:10, fontWeight:600, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{b.p}</div>
                          <div style={{fontSize:8.5, opacity:0.85}}>Tổ {b.team} · ca {b.shift}</div>
                        </div>
                      );
                    })}
                  </div>
                ))}

                {/* NEW MO placement preview */}
                {(() => {
                  const li = lines.findIndex(l=>l.id===place.line);
                  if (li<0) return null;
                  const left = 180 + (place.d*24 + place.s)*pxPerHour;
                  const w = place.dur*pxPerHour;
                  const hasConflict = conflicts.length>0;
                  return (
                    <div style={{
                      position:'absolute',
                      left, top: li*rowH + 4, width:w, height: rowH-8,
                      borderRadius:7,
                      background: hasConflict ? `repeating-linear-gradient(45deg, ${V3.CLAY_DK}, ${V3.CLAY_DK} 6px, ${V3.CLAY} 6px, ${V3.CLAY} 12px)` : `linear-gradient(135deg, rgba(255,252,245,0.98), ${V3.TEA}33)`,
                      border: hasConflict ? `2px solid ${V3.CLAY_DK}` : `2px dashed ${V3.TEA_DK}`,
                      boxShadow: hasConflict ? `0 5px 16px ${V3.CLAY_DK}55` : `0 6px 18px ${V3.TEA_DK}35`,
                      padding:'5px 8px',
                      overflow:'hidden',
                      color: hasConflict ? V3.CREAM : V3.INK,
                      display:'flex', flexDirection:'column', justifyContent:'center',
                      cursor:'grabbing',
                      zIndex:5,
                    }}>
                      <div style={{fontSize:9, fontWeight:700, letterSpacing:0.5, opacity:0.9}}>★ LỆNH MỚI · MO-025</div>
                      <div style={{fontSize:11, fontWeight:700, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>Syrup đào 400L</div>
                      <div style={{fontSize:9, opacity:0.85}}>Tổ {team} · ca {shift} · {place.dur}h</div>
                    </div>
                  );
                })()}

                {/* Now line */}
                <div style={{position:'absolute', left: 180 + (0*24 + 15.5)*pxPerHour, top:0, bottom:0, width:2, background:V3.CLAY_DK, zIndex:4}}>
                  <div style={{position:'absolute', top:-4, left:-4, width:10, height:10, borderRadius:'50%', background:V3.CLAY_DK, boxShadow:`0 0 0 3px ${V3.CLAY_DK}30`}}/>
                  <div style={{position:'absolute', top:-14, left:8, fontSize:8.5, color:V3.CLAY_DK, fontWeight:700, whiteSpace:'nowrap', padding:'1px 5px', borderRadius:3, background:V3.CREAM}}>NOW 15:30</div>
                </div>
              </div>
            </div>

            {/* Conflict banner */}
            {conflicts.length===0 ? (
              <div style={{padding:'10px 14px', borderRadius:10, background:`${V3.TEA}15`, borderLeft:`3px solid ${V3.TEA_DK}`, fontSize:11, color:V3.INK, display:'flex', gap:10, alignItems:'center'}}>
                <span style={{fontSize:16}}>✓</span>
                <div style={{flex:1}}>Khung thời gian <b>không xung đột</b>. Line 1 rảnh từ {days[place.d]} {String(Math.floor(place.s)).padStart(2,'0')}:00. NVL đã có (trừ E202 — đã tạo MRP).</div>
              </div>
            ) : (
              <div style={{padding:'10px 14px', borderRadius:10, background:`${V3.CLAY_DK}15`, borderLeft:`3px solid ${V3.CLAY_DK}`, fontSize:11, color:V3.INK, display:'flex', gap:10, alignItems:'center'}}>
                <span style={{fontSize:16}}>⚠</span>
                <div style={{flex:1}}><b>Xung đột với {conflicts.length} lệnh:</b> {conflicts.map(c=>c.mo).join(', ')} trên {place.line}. Kéo sang khe trống khác hoặc đổi line.</div>
                <button style={{padding:'4px 10px', borderRadius:6, background:V3.CLAY_DK, color:V3.CREAM, border:'none', fontSize:10, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Tự động sắp xếp</button>
              </div>
            )}
          </div>

          {/* RIGHT — config panel */}
          <div style={{background:'rgba(255,255,255,0.4)', borderLeft:'1px solid rgba(45,42,30,0.08)', padding:16, display:'flex', flexDirection:'column', gap:14, overflowY:'auto'}}>
            <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.6, textTransform:'uppercase'}}>Cấu hình lệnh mới</div>

            {/* Line select */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:6}}>Dây chuyền</div>
              <div style={{display:'flex', flexDirection:'column', gap:5}}>
                {lines.map(ln=>(
                  <button key={ln.id} onClick={()=>ln.compat && setPlace({...place, line:ln.id})} disabled={!ln.compat} style={{
                    padding:'8px 10px', borderRadius:8, textAlign:'left',
                    background: place.line===ln.id ? `${V3.TEA_DK}18` : 'rgba(255,255,255,0.6)',
                    border: place.line===ln.id ? `1.5px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.85)',
                    cursor: ln.compat?'pointer':'not-allowed',
                    opacity: ln.compat?1:0.5, fontFamily:'inherit',
                  }}>
                    <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>{ln.n}</div>
                    <div style={{fontSize:9, color:V3.INK_MUTE, marginTop:2}}>{ln.compat?'✓ Tương thích':'✕ Không phù hợp với Syrup'}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Shift */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:6}}>Ca làm việc</div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:6}}>
                {[
                  {id:'ngày', l:'Ca Ngày', t:'06:00 – 18:00'},
                  {id:'đêm', l:'Ca Đêm', t:'18:00 – 06:00'},
                ].map(s=>(
                  <button key={s.id} onClick={()=>setShift(s.id)} style={{
                    padding:'8px 10px', borderRadius:8, textAlign:'center',
                    background: shift===s.id ? `${V3.TEA_DK}18` : 'rgba(255,255,255,0.6)',
                    border: shift===s.id ? `1.5px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.85)',
                    cursor:'pointer', fontFamily:'inherit',
                  }}>
                    <div style={{fontSize:11, fontWeight:700, color:V3.INK}}>{s.l}</div>
                    <div style={{fontSize:9, color:V3.INK_MUTE, fontFamily:'monospace', marginTop:2}}>{s.t}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Start time */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:6}}>Bắt đầu</div>
              <div style={{display:'grid', gridTemplateColumns:'1.3fr 1fr', gap:6}}>
                <select value={place.d} onChange={e=>setPlace({...place, d:+e.target.value})} style={{padding:'8px 10px', borderRadius:8, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, color:V3.INK, fontFamily:'inherit', cursor:'pointer'}}>
                  {days.map((d,i)=><option key={i} value={i}>{d}</option>)}
                </select>
                <select value={place.s} onChange={e=>setPlace({...place, s:+e.target.value})} style={{padding:'8px 10px', borderRadius:8, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, color:V3.INK, fontFamily:'inherit', cursor:'pointer'}}>
                  {[6,7,8,9,10,12,14,16,18,20,22].map(h=><option key={h} value={h}>{String(h).padStart(2,'0')}:00</option>)}
                </select>
              </div>
              <div style={{fontSize:9.5, color:V3.INK_MUTE, marginTop:4}}>⏱ Dự kiến xong: {days[place.d]} · {String(Math.floor((place.s+place.dur)%24)).padStart(2,'0')}:{String(Math.round(((place.s+place.dur)%1)*60)).padStart(2,'0')}</div>
            </div>

            {/* Team */}
            <div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:6}}>Tổ sản xuất</div>
              <div style={{display:'flex', flexDirection:'column', gap:4}}>
                {[
                  {id:'A', n:'Tổ A', lead:'Ng.V.Hùng', load:78, rec:true},
                  {id:'B', n:'Tổ B', lead:'Tr.T.Mai', load:92},
                  {id:'C', n:'Tổ C', lead:'L.V.Nam', load:45},
                ].map(t=>(
                  <button key={t.id} onClick={()=>setTeam(t.id)} style={{
                    padding:'7px 10px', borderRadius:8, textAlign:'left',
                    background: team===t.id ? `${blockColor(t.id)}20` : 'rgba(255,255,255,0.6)',
                    border: team===t.id ? `1.5px solid ${blockColor(t.id)}` : '1px solid rgba(255,255,255,0.85)',
                    cursor:'pointer', fontFamily:'inherit',
                    display:'flex', alignItems:'center', gap:8,
                  }}>
                    <div style={{width:22, height:22, borderRadius:5, background:blockColor(t.id), color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700}}>{t.id}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:10.5, fontWeight:700, color:V3.INK, display:'flex', gap:5, alignItems:'center'}}>{t.n} {t.rec && <span style={{fontSize:8, padding:'1px 5px', borderRadius:3, background:`${V3.TEA}25`, color:V3.TEA_DK, fontWeight:700}}>Đề xuất</span>}</div>
                      <div style={{fontSize:9, color:V3.INK_MUTE}}>TT: {t.lead}</div>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <div style={{fontSize:10, fontWeight:700, color: t.load>85?V3.CLAY_DK:t.load>70?V3.WARN:V3.TEA_DK}}>{t.load}%</div>
                      <div style={{fontSize:8, color:V3.INK_MUTE}}>tải tuần</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Summary card */}
            <div style={{padding:10, borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}15, ${V3.TEA}03)`, border:`1px solid ${V3.TEA}30`}}>
              <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', letterSpacing:0.4, marginBottom:4}}>LỊCH ĐÃ CHỌN</div>
              <div style={{fontSize:11, color:V3.INK, lineHeight:1.55}}>
                <b>{lines.find(l=>l.id===place.line)?.n}</b><br/>
                {days[place.d]} · {String(place.s).padStart(2,'0')}:00 · {place.dur}h<br/>
                Tổ {team} · ca {shift}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{padding:'12px 22px', borderTop:'1px solid rgba(45,42,30,0.08)', display:'flex', alignItems:'center', gap:10, background:'rgba(255,252,245,0.5)'}}>
          <button style={{padding:'9px 14px', borderRadius:9, background:'transparent', border:'1px solid rgba(45,42,30,0.15)', color:V3.INK_SOFT, fontSize:11.5, cursor:'pointer', fontFamily:'inherit'}}>Huỷ</button>
          <div style={{flex:1}}/>
          <button style={{padding:'9px 14px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.12)', color:V3.INK, fontSize:11.5, cursor:'pointer', fontFamily:'inherit'}}>💾 Lưu nháp</button>
          <button style={{padding:'9px 14px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.12)', color:V3.INK, fontSize:11.5, cursor:'pointer', fontFamily:'inherit'}}>← Quay lại BOM</button>
          <button disabled={conflicts.length>0} style={{padding:'9px 20px', borderRadius:9, background: conflicts.length>0 ? 'rgba(45,42,30,0.15)' : `linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color: conflicts.length>0?V3.INK_MUTE:V3.CREAM, fontSize:12, fontWeight:600, cursor: conflicts.length>0?'not-allowed':'pointer', fontFamily:'inherit', boxShadow: conflicts.length>0?'none':`0 5px 14px ${V3.TEA}50`}}>Xác nhận → Bước 4</button>
        </div>
      </div>
    </V3Shell>
  );
}
window.V3MoWizardStep3 = V3MoWizardStep3;
