// Màn 12 — Ca / tổ sản xuất
// Artboard 1: Quản lý tổ & thành viên (team management)
// Artboard 2: Lịch phân công + chấm công tuần

const M12_TO = [
  {
    id: 'T-A', name: 'Tổ A', truong: 'Ng.V.Hùng', ca: 'Sáng (6–14h)', color: '#4a6b35',
    members: [
      { name: 'Ng.V.Hùng', role: 'Tổ trưởng', skills: ['L1','L2'], phone: '0901.234.567', joined: '01/2022', status: 'active' },
      { name: 'Ph.T.Hoa', role: 'Vận hành', skills: ['L1'], phone: '0912.345.678', joined: '03/2022', status: 'active' },
      { name: 'Ng.T.Lan', role: 'QC', skills: ['L1','L2','L3','L4'], phone: '0923.456.789', joined: '06/2021', status: 'active' },
      { name: 'Lê T.Hà', role: 'Kho NVL', skills: ['L1','L2'], phone: '0934.567.890', joined: '09/2023', status: 'active' },
    ]
  },
  {
    id: 'T-B', name: 'Tổ B', truong: 'Tr.T.Mai', ca: 'Chiều (14–22h)', color: '#c89838',
    members: [
      { name: 'Tr.T.Mai', role: 'Tổ trưởng', skills: ['L3','L4'], phone: '0945.678.901', joined: '05/2020', status: 'active' },
      { name: 'Đ.M.Tuấn', role: 'Vận hành', skills: ['L2','L3'], phone: '0956.789.012', joined: '11/2022', status: 'active' },
      { name: 'Tr.V.Nam', role: 'Vận hành', skills: ['L4'], phone: '0967.890.123', joined: '02/2023', status: 'active' },
      { name: 'Ng.V.Phong', role: 'Vận hành', skills: ['L1','L4'], phone: '0978.901.234', joined: '08/2023', status: 'leave' },
    ]
  },
  {
    id: 'T-C', name: 'Tổ C', truong: 'Lê V.Đức', ca: 'Đêm (22–6h)', color: '#4a6878',
    members: [
      { name: 'Lê V.Đức', role: 'KTV bảo trì', skills: ['BT'], phone: '0989.012.345', joined: '04/2019', status: 'active' },
      { name: 'Ng.T.Bình', role: 'Vận hành', skills: ['L2','L3'], phone: '0990.123.456', joined: '07/2024', status: 'active' },
    ]
  },
];

const M12_SKILLS_COLOR = { 'L1':'#4a6b35','L2':'#a56043','L3':'#c89838','L4':'#4a6878','BT':'#888' };

const M12_ATTENDANCE = [
  // [name, to, day0-6: S=sáng C=chiều D=đêm O=OT AL=nghỉ phép AB=vắng]
  ['Ng.V.Hùng','T-A',['S','S','S','S','S','—','—'],  [0,0,0,0,1,0,0]],
  ['Ph.T.Hoa',  'T-A',['S','S','C','C','S','—','—'],  [0,0,2,2,0,0,0]],
  ['Ng.T.Lan',  'T-A',['S','S','S','S','S','—','—'],  [0,0,0,0,0,0,0]],
  ['Lê T.Hà',   'T-A',['S','S','—','S','S','—','—'],  [0,0,0,0,0,0,0]],
  ['Tr.T.Mai',  'T-B',['—','—','C','C','C','C','—'],  [0,0,0,0,1,1,0]],
  ['Đ.M.Tuấn',  'T-B',['C','—','—','S','C','C','—'],  [0,0,0,2,1,0,0]],
  ['Tr.V.Nam',  'T-B',['C','C','C','—','—','S','S'],  [0,0,0,0,0,0,0]],
  ['Ng.V.Phong','T-B',['AL','AL','AL','AL','AL','—','—'],[0,0,0,0,0,0,0]],
  ['Lê V.Đức',  'T-C',['D','D','—','—','D','D','D'],  [0,0,0,0,2,2,2]],
  ['Ng.T.Bình', 'T-C',['D','D','D','D','D','—','—'],  [0,0,0,0,0,0,0]],
];

const M12_WEEK = ['T2\n28/4','T3\n29/4','T4\n30/4','T5\n01/5','T6\n02/5','T7\n03/5','CN\n04/5'];

const SHIFT_C = {
  S: { bg:'#4a6b3522', color:'#4a6b35', border:'#4a6b3540' },
  C: { bg:'#c8983822', color:'#c89838', border:'#c8983840' },
  D: { bg:'#4a687822', color:'#4a6878', border:'#4a687840' },
  '—': { bg:'transparent', color:'rgba(45,42,30,0.2)', border:'rgba(45,42,30,0.1)' },
  AL: { bg:'#6478a022', color:'#6478a0', border:'#6478a040' },
  AB: { bg:'#a5604322', color:'#a56043', border:'#a5604340' },
};

// ═══════════════════════════════════════════════
// ARTBOARD 1 — TEAM MANAGEMENT
// ═══════════════════════════════════════════════
function M12Teams() {
  const [selTo, setSelTo] = React.useState('T-A');
  const [selMem, setSelMem] = React.useState(null);
  const to = M12_TO.find(t => t.id === selTo);

  return (
    <V3Shell label="12 Ca/tổ SX · Teams">
      <SxMiniSide active={6}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0}}>

        {/* Topbar */}
        <div style={{padding:'10px 20px',display:'flex',alignItems:'center',gap:12,background:'rgba(255,252,245,0.5)',backdropFilter:'blur(16px)',borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12,color:V3.INK_SOFT}}>Sản xuất <span style={{color:V3.INK_MUTE,margin:'0 6px'}}>/</span><span style={{color:V3.INK,fontWeight:600}}>Ca / Tổ sản xuất</span></div>
          <div style={{flex:1}}/>
          <div style={{display:'flex',borderRadius:9,overflow:'hidden',border:'1px solid rgba(255,255,255,0.7)'}}>
            {['Quản lý tổ','Lịch phân công','Chấm công'].map((v,i)=>(
              <button key={v} style={{padding:'6px 14px',background:i===0?V3.TEA_DK:'rgba(255,255,255,0.5)',color:i===0?V3.CREAM:V3.INK,border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:11,fontWeight:600}}>{v}</button>
            ))}
          </div>
          <button style={{padding:'8px 14px',borderRadius:9,background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`,border:'none',color:V3.CREAM,fontSize:11.5,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>+ Thêm nhân viên</button>
        </div>

        <div style={{flex:1,display:'flex',minHeight:0}}>

          {/* Left: tổ list */}
          <div style={{width:220,flexShrink:0,padding:'14px 10px',borderRight:'1px solid rgba(255,255,255,0.85)',display:'flex',flexDirection:'column',gap:8}}>
            <div style={{fontSize:10,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase',letterSpacing:0.5,padding:'0 4px',marginBottom:4}}>Danh sách tổ</div>
            {M12_TO.map(t=>(
              <div key={t.id} onClick={()=>{setSelTo(t.id);setSelMem(null);}}
                style={{padding:'12px 12px',borderRadius:12,cursor:'pointer',background:selTo===t.id?`${t.color}18`:'rgba(255,255,255,0.4)',border:`1.5px solid ${selTo===t.id?t.color+'60':'rgba(255,255,255,0.7)'}`}}>
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <div style={{width:32,height:32,borderRadius:9,background:t.color,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:800}}>{t.id}</div>
                  <div>
                    <div style={{fontSize:12,fontWeight:700,color:V3.INK}}>{t.name}</div>
                    <div style={{fontSize:9.5,color:V3.INK_SOFT}}>{t.ca}</div>
                  </div>
                </div>
                <div style={{marginTop:8,display:'flex',justifyContent:'space-between',fontSize:10,color:V3.INK_SOFT}}>
                  <span>👤 Tổ trưởng: <b style={{color:V3.INK}}>{t.truong}</b></span>
                  <span>{t.members.length} người</span>
                </div>
              </div>
            ))}

            {/* Summary */}
            <div style={{marginTop:'auto',...V3.glass,borderRadius:10,padding:10}}>
              <div style={{fontSize:9.5,color:V3.INK_MUTE,fontWeight:700,textTransform:'uppercase',marginBottom:6}}>Tổng nhân sự SX</div>
              {[['Tổng', M12_TO.reduce((s,t)=>s+t.members.length,0)+' người'],
                ['Đang đi làm', '9 người'],
                ['Nghỉ phép', '1 người'],
              ].map(([l,v])=>(
                <div key={l} style={{display:'flex',justifyContent:'space-between',fontSize:10,padding:'3px 0',borderBottom:'1px dashed rgba(45,42,30,0.06)'}}>
                  <span style={{color:V3.INK_SOFT}}>{l}</span>
                  <span style={{color:V3.INK,fontWeight:600}}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Center: team detail */}
          <div style={{flex:1,padding:'14px 18px',overflow:'auto',display:'flex',flexDirection:'column',gap:12}}>
            {to && (
              <>
                {/* Team header */}
                <div style={{padding:'16px 18px',borderRadius:16,background:`linear-gradient(135deg, ${to.color}25, ${to.color}08)`,border:`1px solid ${to.color}30`,display:'flex',alignItems:'center',gap:16}}>
                  <div style={{width:56,height:56,borderRadius:14,background:to.color,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,fontWeight:800}}>{to.id}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:18,fontWeight:800,color:V3.INK,letterSpacing:'-0.02em'}}>{to.name}</div>
                    <div style={{fontSize:11,color:V3.INK_SOFT,marginTop:2}}>{to.ca} · Tổ trưởng: <b style={{color:to.color}}>{to.truong}</b></div>
                  </div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                    {[
                      ['Thành viên', to.members.length+' người'],
                      ['Ca phụ trách', to.ca.split(' ')[0]],
                    ].map(([l,v])=>(
                      <div key={l} style={{textAlign:'center'}}>
                        <div style={{fontSize:9.5,color:V3.INK_MUTE,fontWeight:700,textTransform:'uppercase'}}>{l}</div>
                        <div style={{fontSize:16,fontWeight:700,color:to.color}}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Members */}
                <div style={{fontSize:12,fontWeight:700,color:V3.INK}}>Thành viên tổ</div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                  {to.members.map((m,i)=>{
                    const isSel = selMem === m.name;
                    const isLeave = m.status === 'leave';
                    return (
                      <div key={i} onClick={()=>setSelMem(isSel?null:m.name)}
                        style={{padding:'14px 16px',borderRadius:14,...V3.glass,cursor:'pointer',border:isSel?`1.5px solid ${to.color}`:'1px solid rgba(255,255,255,0.7)',background:isSel?`${to.color}10`:'',opacity:isLeave?0.65:1}}>
                        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
                          {/* Avatar */}
                          <div style={{width:42,height:42,borderRadius:'50%',background:`linear-gradient(135deg,${to.color}80,${to.color})`,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:700,flexShrink:0}}>
                            {m.name.split('.').pop()[0]}
                          </div>
                          <div style={{flex:1}}>
                            <div style={{fontSize:13,fontWeight:700,color:V3.INK}}>{m.name}</div>
                            <div style={{fontSize:10.5,color:V3.INK_SOFT}}>{m.role}</div>
                          </div>
                          {isLeave && <span style={{fontSize:9,padding:'2px 6px',borderRadius:4,background:'#6478a022',color:'#6478a0',fontWeight:700}}>Nghỉ phép</span>}
                        </div>
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                          <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                            {m.skills.map(s=>(
                              <span key={s} style={{fontSize:9,padding:'2px 6px',borderRadius:4,background:`${M12_SKILLS_COLOR[s]}22`,color:M12_SKILLS_COLOR[s],fontWeight:700,border:`1px solid ${M12_SKILLS_COLOR[s]}40`}}>{s}</span>
                            ))}
                          </div>
                          <span style={{fontSize:9.5,color:V3.INK_MUTE}}>từ {m.joined}</span>
                        </div>
                        {isSel && (
                          <div style={{marginTop:10,paddingTop:10,borderTop:'1px dashed rgba(45,42,30,0.1)',display:'flex',flexDirection:'column',gap:4}}>
                            {[['📱 SĐT',m.phone],['📅 Vào',m.joined],['🏭 Line',m.skills.join(', ')]].map(([l,v])=>(
                              <div key={l} style={{display:'flex',justifyContent:'space-between',fontSize:10.5}}>
                                <span style={{color:V3.INK_SOFT}}>{l}</span>
                                <span style={{color:V3.INK,fontWeight:600}}>{v}</span>
                              </div>
                            ))}
                            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,marginTop:6}}>
                              <button style={{padding:'6px',borderRadius:7,background:`${to.color}18`,border:`1px solid ${to.color}40`,color:to.color,fontSize:10,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>✏ Chỉnh sửa</button>
                              <button style={{padding:'6px',borderRadius:7,background:'rgba(45,42,30,0.06)',border:'1px solid rgba(45,42,30,0.12)',color:V3.INK,fontSize:10,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>🔀 Chuyển tổ</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Skills coverage for this team */}
                <div style={{...V3.glass,borderRadius:12,padding:14}}>
                  <div style={{fontSize:11,fontWeight:700,color:V3.INK,marginBottom:8}}>📊 Phủ kỹ năng của {to.name}</div>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:8}}>
                    {['L1','L2','L3','L4','BT'].map(sk=>{
                      const count = to.members.filter(m=>m.skills.includes(sk) && m.status!=='leave').length;
                      const c = M12_SKILLS_COLOR[sk];
                      return (
                        <div key={sk} style={{textAlign:'center',padding:10,borderRadius:10,background:`${c}12`,border:`1px solid ${c}25`}}>
                          <div style={{fontSize:12,fontWeight:700,color:c}}>{sk}</div>
                          <div style={{fontSize:20,fontWeight:800,color:V3.INK,marginTop:2}}>{count}</div>
                          <div style={{fontSize:9,color:V3.INK_MUTE}}>người</div>
                          {count===0 && <div style={{fontSize:8,color:V3.CLAY_DK,fontWeight:700,marginTop:2}}>⚠ Thiếu</div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// ═══════════════════════════════════════════════
// ARTBOARD 2 — ATTENDANCE + OT TRACKING
// ═══════════════════════════════════════════════
function M12Attendance() {
  const totalHours = (row) => {
    const shifts = row[2];
    const ot = row[3];
    let h = 0;
    shifts.forEach((s,i) => {
      if (s==='S'||s==='C') h+=8;
      else if (s==='D') h+=8;
      h += ot[i]*2;
    });
    return h;
  };

  return (
    <V3Shell label="12 Ca/tổ SX · Attendance">
      <SxMiniSide active={6}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0}}>

        <div style={{padding:'10px 20px',display:'flex',alignItems:'center',gap:12,background:'rgba(255,252,245,0.5)',backdropFilter:'blur(16px)',borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12,color:V3.INK_SOFT}}>Ca/tổ SX <span style={{color:V3.INK_MUTE,margin:'0 6px'}}>/</span><span style={{color:V3.INK,fontWeight:600}}>Chấm công · Tuần 18</span></div>
          <div style={{flex:1}}/>
          <div style={{display:'flex',alignItems:'center',gap:6,padding:'5px 10px',borderRadius:9,...V3.glass}}>
            <button style={{background:'none',border:'none',cursor:'pointer',color:V3.INK,fontSize:13}}>‹</button>
            <span style={{fontSize:11.5,fontWeight:700,color:V3.INK,minWidth:160,textAlign:'center'}}>Tuần 18 · 28/04 – 04/05</span>
            <button style={{background:'none',border:'none',cursor:'pointer',color:V3.INK,fontSize:13}}>›</button>
          </div>
          <div style={{display:'flex',borderRadius:9,overflow:'hidden',border:'1px solid rgba(255,255,255,0.7)'}}>
            {['Quản lý tổ','Lịch phân công','Chấm công'].map((v,i)=>(
              <button key={v} style={{padding:'6px 14px',background:i===2?V3.TEA_DK:'rgba(255,255,255,0.5)',color:i===2?V3.CREAM:V3.INK,border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:11,fontWeight:600}}>{v}</button>
            ))}
          </div>
          <button style={{padding:'8px 14px',borderRadius:9,background:'rgba(255,255,255,0.7)',border:'1px solid rgba(45,42,30,0.1)',fontSize:11,cursor:'pointer',fontFamily:'inherit',color:V3.INK}}>📊 Xuất bảng chấm công</button>
        </div>

        <div style={{flex:1,padding:'16px 20px',overflow:'auto',display:'flex',flexDirection:'column',gap:14}}>

          {/* KPI row */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:10}}>
            {[
              {l:'Tổng nhân sự',v:'10',s:'3 tổ'},
              {l:'Có mặt hôm nay',v:'9',s:'1 nghỉ phép',c:V3.TEA_DK},
              {l:'Giờ làm TB/tuần',v:'38.4h',s:'chuẩn 40h'},
              {l:'Giờ OT tuần này',v:'14h',s:'5 nhân viên',c:V3.WARN},
              {l:'Nghỉ phép',v:'1',s:'Ng.V.Phong',c:'#6478a0'},
            ].map((k,i)=>(
              <div key={i} style={{padding:'12px 14px',borderRadius:14,...V3.glass}}>
                <div style={{fontSize:9.5,color:V3.INK_MUTE,fontWeight:700,textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:22,fontWeight:800,color:k.c||V3.INK,letterSpacing:'-0.02em',marginTop:2}}>{k.v}</div>
                <div style={{fontSize:9.5,color:V3.INK_SOFT}}>{k.s}</div>
              </div>
            ))}
          </div>

          {/* Attendance table */}
          <div style={{...V3.glass,borderRadius:14}}>
            {/* Header */}
            <div style={{display:'grid',gridTemplateColumns:'140px 80px repeat(7,1fr) 80px 60px',gap:4,padding:'10px 14px',borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
              <div style={{fontSize:9,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase',letterSpacing:0.4}}>Nhân viên</div>
              <div style={{fontSize:9,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase',letterSpacing:0.4}}>Tổ</div>
              {M12_WEEK.map(d=>(
                <div key={d} style={{textAlign:'center',fontSize:10,fontWeight:700,color:V3.INK,lineHeight:1.3,whiteSpace:'pre'}}>{d}</div>
              ))}
              <div style={{textAlign:'right',fontSize:9,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase'}}>Tổng h</div>
              <div style={{textAlign:'center',fontSize:9,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase'}}>OT</div>
            </div>

            {M12_ATTENDANCE.map((row,ri)=>{
              const [name, toId, shifts, ots] = row;
              const to = M12_TO.find(t=>t.id===toId);
              const totalH = totalHours(row);
              const totalOT = ots.reduce((s,v)=>s+v*2,0);
              return (
                <div key={ri} style={{display:'grid',gridTemplateColumns:'140px 80px repeat(7,1fr) 80px 60px',gap:4,padding:'9px 14px',alignItems:'center',borderBottom:ri<M12_ATTENDANCE.length-1?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <div style={{fontSize:11.5,fontWeight:600,color:V3.INK}}>{name}</div>
                  <div>
                    <span style={{fontSize:9.5,padding:'2px 6px',borderRadius:4,background:`${to.color}18`,color:to.color,fontWeight:700}}>{toId}</span>
                  </div>
                  {shifts.map((s,di)=>{
                    const sc = SHIFT_C[s]||SHIFT_C['—'];
                    const ot = ots[di];
                    return (
                      <div key={di} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:2}}>
                        <div style={{width:32,height:28,borderRadius:6,background:sc.bg,border:`1px solid ${sc.border}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700,color:sc.color}}>
                          {s}
                        </div>
                        {ot>0 && <div style={{fontSize:8.5,color:V3.WARN,fontWeight:700}}>+{ot*2}h</div>}
                      </div>
                    );
                  })}
                  <div style={{textAlign:'right',fontSize:12,fontWeight:700,color:totalH>=40?V3.INK:V3.WARN,fontFamily:'monospace'}}>{totalH}h</div>
                  <div style={{textAlign:'center',fontSize:11,fontWeight:700,color:totalOT>0?V3.WARN:V3.INK_MUTE,fontFamily:'monospace'}}>{totalOT>0?'+'+totalOT+'h':'—'}</div>
                </div>
              );
            })}
          </div>

          {/* Legend + OT summary */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <div style={{...V3.glass,borderRadius:12,padding:12}}>
              <div style={{fontSize:11,fontWeight:700,color:V3.INK,marginBottom:8}}>Ký hiệu chấm công</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
                {[['S','Ca sáng 6–14h'],['C','Ca chiều 14–22h'],['D','Ca đêm 22–6h'],['AL','Nghỉ phép'],['AB','Vắng'],['—','Nghỉ lịch']].map(([k,l])=>{
                  const sc = SHIFT_C[k]||SHIFT_C['—'];
                  return (
                    <div key={k} style={{display:'flex',alignItems:'center',gap:6}}>
                      <div style={{width:26,height:20,borderRadius:4,background:sc.bg,border:`1px solid ${sc.border}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:9.5,fontWeight:700,color:sc.color}}>{k}</div>
                      <span style={{fontSize:10,color:V3.INK_SOFT}}>{l}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{...V3.glass,borderRadius:12,padding:12}}>
              <div style={{fontSize:11,fontWeight:700,color:V3.INK,marginBottom:8}}>⏱ OT tuần 18</div>
              {M12_ATTENDANCE.filter(r=>r[3].some(v=>v>0)).map((row,i)=>{
                const totalOT = row[3].reduce((s,v)=>s+v*2,0);
                const to = M12_TO.find(t=>t.id===row[1]);
                return (
                  <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'5px 0',borderBottom:'1px dashed rgba(45,42,30,0.06)',fontSize:10.5}}>
                    <div>
                      <span style={{color:V3.INK,fontWeight:600}}>{row[0]}</span>
                      <span style={{marginLeft:6,fontSize:9,padding:'1px 5px',borderRadius:3,background:`${to.color}15`,color:to.color,fontWeight:700}}>{row[1]}</span>
                    </div>
                    <span style={{color:V3.WARN,fontWeight:700,fontFamily:'monospace'}}>+{totalOT}h OT</span>
                  </div>
                );
              })}
              <div style={{marginTop:10,padding:'8px 10px',borderRadius:8,background:`${V3.WARN}12`,fontSize:10.5,color:V3.INK}}>
                <b>Tổng OT tuần 18:</b> 14 giờ · cần xác nhận lương OT trước 05/05
              </div>
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

window.M12Teams = M12Teams;
window.M12Attendance = M12Attendance;
