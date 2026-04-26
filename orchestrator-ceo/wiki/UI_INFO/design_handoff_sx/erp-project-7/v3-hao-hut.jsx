// Màn 18 — Hao hụt (Waste / Loss tracking)
// 18A: Dashboard hao hụt  |  18B: Form ghi nhận  |  18C: Phân tích Pareto + heatmap

const HH_NGUYEN_NHAN = [
  {code:'NN-01', label:'Lọc không qua', color:'#c77b5a'},
  {code:'NN-02', label:'Sai lô / nhầm NVL', color:'#c89838'},
  {code:'NN-03', label:'Rơi vỡ vận chuyển', color:'#8b7355'},
  {code:'NN-04', label:'Quá hạn / NVL hỏng', color:'#a56043'},
  {code:'NN-05', label:'Nhiễm bẩn / vi sinh', color:'#5a7a8a'},
  {code:'NN-06', label:'Cân/đong sai', color:'#9a7c5a'},
  {code:'NN-07', label:'Lỗi máy chiết/đóng', color:'#6b8e4e'},
  {code:'NN-08', label:'Khác', color:'#7d7d7d'},
];

const HH_GHI_NHAN = [
  {id:'HH-2604-018', ngay:'25/04 09:12', lo:'LOT-SYR-2604-018', sp:'Syrup đào Piura 1L', buoc:'Lọc tinh', sl:8.5, dvi:'L', vnd:209000, nn:'NN-01', to:'Tổ A', ca:'Sáng', line:'Line 1', who:'Lê T.Hà'},
  {id:'HH-2604-017', ngay:'25/04 08:30', lo:'LOT-TRA-2604-012', sp:'Trà lài Tân Cương 100g', buoc:'Sấy', sl:1.2, dvi:'kg', vnd:280000, nn:'NN-04', to:'Tổ B', ca:'Sáng', line:'Line 2', who:'Ng.V.Nam'},
  {id:'HH-2604-016', ngay:'24/04 16:45', lo:'LOT-BOT-2604-009', sp:'Bột matcha 20g', buoc:'Đóng gói', sl:0.4, dvi:'kg', vnd:960000, nn:'NN-07', to:'Tổ C', ca:'Chiều', line:'Line 3', who:'Ph.T.Mai'},
  {id:'HH-2604-015', ngay:'24/04 14:20', lo:'LOT-SYR-2604-017', sp:'Syrup dâu 1L', buoc:'Phối', sl:5.0, dvi:'L', vnd:122500, nn:'NN-06', to:'Tổ A', ca:'Chiều', line:'Line 1', who:'Lê T.Hà'},
  {id:'HH-2604-014', ngay:'24/04 11:05', lo:'LOT-SYR-2604-016', sp:'Syrup đào Piura 1L', buoc:'Đóng chai', sl:3.2, dvi:'chai', vnd:78400, nn:'NN-03', to:'Tổ D', ca:'Sáng', line:'Line 4', who:'Tr.M.Phú'},
  {id:'HH-2604-013', ngay:'23/04 15:30', lo:'LOT-TRA-2604-011', sp:'Trà lài Tân Cương 100g', buoc:'Ủ hương', sl:2.5, dvi:'kg', vnd:580000, nn:'NN-05', to:'Tổ B', ca:'Chiều', line:'Line 2', who:'Ng.V.Nam'},
  {id:'HH-2604-012', ngay:'23/04 10:15', lo:'LOT-BOT-2604-008', sp:'Bột sữa TV 500g', buoc:'Nghiền', sl:0.8, dvi:'kg', vnd:48000, nn:'NN-02', to:'Tổ C', ca:'Sáng', line:'Line 3', who:'Ph.T.Mai'},
  {id:'HH-2604-011', ngay:'22/04 17:20', lo:'LOT-SYR-2604-015', sp:'Syrup đào Piura 1L', buoc:'Lọc tinh', sl:6.8, dvi:'L', vnd:167000, nn:'NN-01', to:'Tổ A', ca:'Chiều', line:'Line 1', who:'Lê T.Hà'},
];

const SP_HAOHUT_TOP = [
  {sp:'Syrup đào Piura 1L', dm:2.0, tt:2.4, vnd:1240000, lots:14},
  {sp:'Trà lài Tân Cương 100g', dm:1.5, tt:2.1, vnd:980000, lots:8},
  {sp:'Bột matcha 20g', dm:1.8, tt:1.6, vnd:760000, lots:6},
  {sp:'Syrup dâu 1L', dm:2.0, tt:2.2, vnd:540000, lots:5},
  {sp:'Bột sữa TV 500g', dm:1.5, tt:1.7, vnd:320000, lots:4},
];

// ============================================================
// 18A — DASHBOARD HAO HỤT
// ============================================================
window.V3HaoHutDash = function V3HaoHutDash() {
  const last30 = Array.from({length:30}, (_,i)=>{
    const v = 2.0 + Math.sin(i*0.4)*0.5 + (i===22?1.2:0) + (i>25?0.3:0);
    return v;
  });
  const max = Math.max(...last30);

  return (
    <V3Shell label="18A Dashboard hao hụt">
      <SxMiniSide active={5}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, position:'relative', zIndex:1}}>
        <SxTopbar crumb="Hao hụt · Dashboard tháng 4/2026" actions={
          <>
            <button style={{padding:'7px 12px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>📥 Xuất Excel</button>
            <button style={{padding:'8px 14px', borderRadius:9, background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Ghi nhận hao hụt</button>
          </>
        }/>
        <div style={{flex:1, padding:'14px 20px', overflow:'auto', display:'flex', flexDirection:'column', gap:12}}>
          {/* Hero KPI */}
          <div style={{display:'grid', gridTemplateColumns:'1.4fr 1fr 1fr 1fr', gap:10}}>
            <div style={{padding:16, borderRadius:16, background:`linear-gradient(135deg, ${V3.CLAY_DK}, ${V3.CLAY})`, color:V3.CREAM}}>
              <div style={{fontSize:10, opacity:0.85, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase'}}>% Hao hụt tháng 4</div>
              <div style={{display:'flex', alignItems:'baseline', gap:8, marginTop:4}}>
                <span style={{fontSize:38, fontWeight:800, letterSpacing:'-0.03em'}}>2.18</span>
                <span style={{fontSize:18, opacity:0.85}}>%</span>
                <span style={{fontSize:11, padding:'3px 8px', borderRadius:5, background:'rgba(255,255,255,0.2)', fontWeight:700, marginLeft:'auto'}}>▲ 0.4% vs T3</span>
              </div>
              <div style={{fontSize:11, opacity:0.9, marginTop:3}}>Định mức TB: 1.85% · Vượt định mức 0.33pp</div>
            </div>
            {[
              {l:'Chi phí hao hụt T4', v:'3.84M đ', s:'47 ghi nhận · 8 SP', c:V3.CLAY_DK},
              {l:'SP vượt định mức', v:'4', s:'/8 SP đang SX', c:V3.WARN},
              {l:'Nguyên nhân top', v:'Lọc', s:'31% · NN-01', c:V3.INK},
            ].map((k,i)=>(
              <div key={i} style={{padding:14, borderRadius:14, ...V3.glass}}>
                <div style={{fontSize:9.5, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:24, fontWeight:800, color:k.c, letterSpacing:'-0.02em', marginTop:2}}>{k.v}</div>
                <div style={{fontSize:10, color:V3.INK_SOFT}}>{k.s}</div>
              </div>
            ))}
          </div>

          {/* Trend chart + Pareto */}
          <div style={{display:'grid', gridTemplateColumns:'1.4fr 1fr', gap:12}}>
            <div style={{...V3.glass, borderRadius:14, padding:16}}>
              <div style={{display:'flex', alignItems:'center', marginBottom:10}}>
                <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>📈 % Hao hụt 30 ngày qua</div>
                <div style={{flex:1}}/>
                <div style={{fontSize:10, color:V3.INK_SOFT}}>Định mức <b style={{color:V3.TEA_DK}}>1.85%</b> ·  Vượt <b style={{color:V3.CLAY_DK}}>3 ngày</b></div>
              </div>
              <svg viewBox="0 0 600 160" style={{width:'100%', height:160}}>
                <line x1={0} y1={160-1.85/max*120} x2={600} y2={160-1.85/max*120} stroke={V3.TEA_DK} strokeDasharray="4 4" strokeWidth={1.2}/>
                <text x={580} y={160-1.85/max*120-4} fontSize={10} fill={V3.TEA_DK} textAnchor="end" fontWeight={700}>1.85% ĐM</text>
                {last30.map((v,i)=>{
                  const h = v/max*120;
                  return <rect key={i} x={i*20+4} y={160-h-15} width={14} height={h} fill={v>1.85?V3.CLAY_DK:V3.TEA_DK} opacity={0.85} rx={2}/>;
                })}
                {last30.map((v,i)=>i%5===0?<text key={'l'+i} x={i*20+11} y={158} fontSize={8} fill={V3.INK_MUTE} textAnchor="middle">{i+1}</text>:null)}
              </svg>
            </div>
            {/* Pareto */}
            <div style={{...V3.glass, borderRadius:14, padding:16}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:10}}>🎯 Pareto nguyên nhân</div>
              {[
                {n:'Lọc không qua', v:31, c:V3.CLAY_DK},
                {n:'Quá hạn NVL', v:22, c:V3.CLAY},
                {n:'Lỗi máy chiết', v:18, c:V3.WARN},
                {n:'Cân/đong sai', v:12, c:'#9a7c5a'},
                {n:'Nhiễm bẩn', v:9, c:'#5a7a8a'},
                {n:'Khác', v:8, c:V3.INK_MUTE},
              ].map((r,i)=>(
                <div key={i} style={{marginBottom:7}}>
                  <div style={{display:'flex', justifyContent:'space-between', fontSize:10.5, marginBottom:3}}>
                    <span style={{color:V3.INK}}>{r.n}</span>
                    <b style={{color:r.c, fontFamily:'monospace'}}>{r.v}%</b>
                  </div>
                  <div style={{height:6, borderRadius:3, background:'rgba(45,42,30,0.06)', overflow:'hidden'}}>
                    <div style={{height:'100%', width:r.v*2.5+'%', borderRadius:3, background:r.c}}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top SP haohut + Heatmap */}
          <div style={{display:'grid', gridTemplateColumns:'1.4fr 1fr', gap:12}}>
            <div style={{...V3.glass, borderRadius:14}}>
              <div style={{padding:'12px 14px', borderBottom:'1px solid rgba(45,42,30,0.08)', display:'flex', alignItems:'center'}}>
                <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>🥤 Top 5 SP hao hụt nhiều nhất</div>
                <div style={{flex:1}}/>
                <a style={{fontSize:10.5, color:V3.TEA_DK, fontWeight:600, cursor:'pointer'}}>Xem đầy đủ →</a>
              </div>
              <div style={{display:'grid', gridTemplateColumns:'1.8fr 90px 90px 1fr 90px', gap:8, padding:'8px 14px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.06)'}}>
                <div>Sản phẩm</div><div style={{textAlign:'right'}}>Định mức</div><div style={{textAlign:'right'}}>Thực tế</div><div>Chênh lệch</div><div style={{textAlign:'right'}}>Chi phí</div>
              </div>
              {SP_HAOHUT_TOP.map((s,i)=>{
                const over = s.tt > s.dm;
                const diff = ((s.tt-s.dm)/s.dm*100).toFixed(0);
                return (
                  <div key={i} style={{display:'grid', gridTemplateColumns:'1.8fr 90px 90px 1fr 90px', gap:8, padding:'10px 14px', alignItems:'center', borderBottom:i<4?'1px dashed rgba(45,42,30,0.06)':'none', fontSize:11}}>
                    <div>
                      <div style={{color:V3.INK, fontWeight:600}}>{s.sp}</div>
                      <div style={{fontSize:9.5, color:V3.INK_MUTE}}>{s.lots} lô ghi nhận</div>
                    </div>
                    <div style={{textAlign:'right', color:V3.INK_SOFT, fontFamily:'monospace'}}>{s.dm}%</div>
                    <div style={{textAlign:'right', color:over?V3.CLAY_DK:V3.TEA_DK, fontWeight:700, fontFamily:'monospace'}}>{s.tt}%</div>
                    <div style={{display:'flex', alignItems:'center', gap:6}}>
                      <div style={{flex:1, height:5, borderRadius:3, background:'rgba(45,42,30,0.06)', overflow:'hidden', position:'relative'}}>
                        <div style={{position:'absolute', left:'50%', top:0, bottom:0, width:Math.min(Math.abs(diff)*1.2,50)+'%', background:over?V3.CLAY_DK:V3.TEA_DK, borderRadius:3, transformOrigin:over?'left':'right', transform:over?'none':'translateX(-100%)'}}/>
                        <div style={{position:'absolute', left:'50%', top:-2, bottom:-2, width:1, background:V3.INK_MUTE}}/>
                      </div>
                      <span style={{fontSize:10, color:over?V3.CLAY_DK:V3.TEA_DK, fontWeight:700, minWidth:38, textAlign:'right', fontFamily:'monospace'}}>{over?'+':''}{diff}%</span>
                    </div>
                    <div style={{textAlign:'right', fontSize:11, color:V3.INK, fontWeight:600, fontVariantNumeric:'tabular-nums'}}>{(s.vnd/1e6).toFixed(2)}M đ</div>
                  </div>
                );
              })}
            </div>

            {/* Heatmap to/ca/line */}
            <div style={{...V3.glass, borderRadius:14, padding:16}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:10}}>🔥 Heatmap tổ × ca</div>
              <div style={{display:'grid', gridTemplateColumns:'60px repeat(3,1fr)', gap:4, fontSize:10}}>
                <div></div>
                {['Sáng','Chiều','Tối'].map(c=><div key={c} style={{textAlign:'center', color:V3.INK_MUTE, fontWeight:700, fontSize:9.5, textTransform:'uppercase'}}>{c}</div>)}
                {[
                  ['Tổ A',[2.4,2.1,1.8]],
                  ['Tổ B',[1.6,2.5,2.0]],
                  ['Tổ C',[1.4,1.6,1.5]],
                  ['Tổ D',[1.9,1.7,2.3]],
                ].map(([tn,vals])=>(
                  <React.Fragment key={tn}>
                    <div style={{fontSize:10.5, color:V3.INK, fontWeight:700, display:'flex', alignItems:'center'}}>{tn}</div>
                    {vals.map((v,i)=>{
                      const intensity = Math.min(v/3, 1);
                      return (
                        <div key={i} style={{padding:'10px 4px', borderRadius:6, background:`rgba(199,123,90,${0.15+intensity*0.6})`, color:intensity>0.6?V3.CREAM:V3.INK, fontSize:11, fontWeight:700, textAlign:'center', fontFamily:'monospace'}}>{v}%</div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
              <div style={{marginTop:12, padding:8, borderRadius:8, background:`${V3.CLAY_DK}10`, fontSize:10, color:V3.INK_SOFT, lineHeight:1.5}}>
                ⚠ <b>Tổ A ca sáng (2.4%)</b> và <b>Tổ B ca chiều (2.5%)</b> đang vượt định mức. Đề xuất training lại quy trình lọc.
              </div>
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
};

// ============================================================
// 18B — FORM GHI NHẬN HAO HỤT
// ============================================================
window.V3HaoHutForm = function V3HaoHutForm() {
  const [nn, setNn] = React.useState('NN-01');
  const [sl, setSl] = React.useState('8.5');
  const [buoc, setBuoc] = React.useState('Lọc tinh');

  return (
    <V3Shell label="18B Form ghi nhận">
      <SxMiniSide active={5}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, position:'relative', zIndex:1}}>
        <SxTopbar crumb="Ghi nhận hao hụt mới · HH-2604-019"/>
        <div style={{flex:1, display:'grid', gridTemplateColumns:'1.4fr 1fr', minHeight:0}}>
          {/* Form */}
          <div style={{padding:'18px 22px', overflow:'auto', display:'flex', flexDirection:'column', gap:14}}>
            <div style={{...V3.glass, borderRadius:14, padding:18}}>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK, marginBottom:14}}>📝 Thông tin cơ bản</div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:14}}>
                <div>
                  <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', marginBottom:5}}>Lô SX *</div>
                  <select style={{width:'100%', padding:'10px 12px', borderRadius:9, border:'1px solid rgba(255,240,200,0.18)', background:'rgba(15,25,20,0.55)', fontFamily:'inherit', fontSize:12, color:V3.INK, fontWeight:500}}>
                    <option style={{background:'#1a2620'}}>LOT-SYR-2604-018 · Syrup đào Piura 1L</option>
                    <option style={{background:'#1a2620'}}>LOT-TRA-2604-012 · Trà lài Tân Cương</option>
                  </select>
                </div>
                <div>
                  <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', marginBottom:5}}>Bước SX *</div>
                  <select value={buoc} onChange={e=>setBuoc(e.target.value)} style={{width:'100%', padding:'10px 12px', borderRadius:9, border:'1px solid rgba(255,240,200,0.18)', background:'rgba(15,25,20,0.55)', fontFamily:'inherit', fontSize:12, color:V3.INK, fontWeight:500}}>
                    {['Phối','Nấu','Lọc tinh','Tiệt trùng','Đóng chai','Dán nhãn','Sấy','Ủ hương','Đóng gói','Nghiền'].map(x=><option key={x} style={{background:'#1a2620'}}>{x}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', marginBottom:5}}>Số lượng mất *</div>
                  <div style={{display:'flex', gap:6}}>
                    <input value={sl} onChange={e=>setSl(e.target.value)} style={{flex:1, padding:'10px 12px', borderRadius:9, border:'1px solid rgba(255,240,200,0.18)', background:'rgba(15,25,20,0.55)', fontFamily:'inherit', fontSize:14, color:V3.INK, fontWeight:700, fontVariantNumeric:'tabular-nums'}}/>
                    <select style={{padding:'10px 12px', borderRadius:9, border:'1px solid rgba(255,240,200,0.18)', background:'rgba(15,25,20,0.55)', fontFamily:'inherit', fontSize:12, color:V3.INK, width:80}}>
                      <option style={{background:'#1a2620'}}>L</option><option style={{background:'#1a2620'}}>kg</option><option style={{background:'#1a2620'}}>chai</option><option style={{background:'#1a2620'}}>gói</option>
                    </select>
                  </div>
                </div>
                <div>
                  <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', marginBottom:5}}>Quy đổi VND (tự động)</div>
                  <div style={{padding:'10px 12px', borderRadius:9, background:'rgba(199,123,90,0.18)', border:`1px solid ${V3.CLAY}50`, fontSize:14, color:'#f4b896', fontWeight:800, fontFamily:'monospace'}}>209.000 đ</div>
                </div>
              </div>
            </div>

            <div style={{...V3.glass, borderRadius:14, padding:18}}>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK, marginBottom:10}}>🎯 Nguyên nhân</div>
              <div style={{display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:8}}>
                {HH_NGUYEN_NHAN.map(n=>(
                  <div key={n.code} onClick={()=>setNn(n.code)} style={{padding:'10px 12px', borderRadius:10, cursor:'pointer', background:nn===n.code?`${n.color}30`:'rgba(15,25,20,0.45)', border:nn===n.code?`1.5px solid ${n.color}`:'1px solid rgba(255,240,200,0.10)', display:'flex', alignItems:'center', gap:8}}>
                    <div style={{width:14, height:14, borderRadius:'50%', border:`2px solid ${n.color}`, background:nn===n.code?n.color:'transparent', flexShrink:0}}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:11, color:V3.INK, fontWeight:600}}>{n.label}</div>
                      <div style={{fontSize:9, fontFamily:'monospace', color:V3.INK_MUTE}}>{n.code}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:12}}>
                <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', marginBottom:5}}>Mô tả chi tiết</div>
                <textarea defaultValue="Mẻ syrup đào hôm nay có 8.5L bị kẹt lại trên màng lọc tinh do màng đã dùng quá 80h, đã thay màng mới và chuyển BT cho KTV." rows={3} style={{width:'100%', padding:'10px 12px', borderRadius:9, border:'1px solid rgba(255,240,200,0.18)', background:'rgba(15,25,20,0.55)', fontFamily:'inherit', fontSize:11.5, color:V3.INK, lineHeight:1.5, resize:'vertical'}}/>
              </div>
            </div>

            <div style={{...V3.glass, borderRadius:14, padding:18}}>
              <div style={{fontSize:13, fontWeight:700, color:V3.INK, marginBottom:10}}>📷 Ảnh minh chứng</div>
              <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8}}>
                {[1,2,3].map(i=>(
                  <div key={i} style={{aspectRatio:'1', borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}40, ${V3.CLAY}25)`, border:'1px solid rgba(255,240,200,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24, color:V3.CREAM, position:'relative'}}>
                    📷
                    <div style={{position:'absolute', bottom:6, left:6, fontSize:8, fontFamily:'monospace', color:V3.INK, background:'rgba(15,25,20,0.85)', padding:'1px 5px', borderRadius:3}}>IMG_{i.toString().padStart(2,'0')}.jpg</div>
                  </div>
                ))}
                <div style={{aspectRatio:'1', borderRadius:10, background:'rgba(15,25,20,0.45)', border:'2px dashed rgba(255,240,200,0.2)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', cursor:'pointer', color:V3.INK_SOFT}}>
                  <span style={{fontSize:24}}>+</span>
                  <span style={{fontSize:9.5, fontWeight:600}}>Thêm ảnh</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preview/info panel */}
          <div style={{background:'linear-gradient(135deg, rgba(15,25,20,0.55), rgba(20,32,26,0.65))', backdropFilter:'blur(20px)', borderLeft:'1px solid rgba(255,240,200,0.10)', padding:18, overflow:'auto'}}>
            <div style={{fontSize:11, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase', marginBottom:10}}>Preview ghi nhận</div>

            <div style={{padding:14, borderRadius:12, background:`linear-gradient(135deg, ${V3.CLAY_DK}, ${V3.CLAY})`, color:V3.CREAM, marginBottom:14}}>
              <div style={{fontSize:9.5, opacity:0.85, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase'}}>Hao hụt mới</div>
              <div style={{fontSize:11, fontFamily:'monospace', opacity:0.9, marginTop:2}}>HH-2604-019 · 25/04 14:38</div>
              <div style={{fontSize:24, fontWeight:800, letterSpacing:'-0.02em', marginTop:8}}>8.5 L · 209K đ</div>
              <div style={{fontSize:11, opacity:0.9}}>Syrup đào Piura · {buoc} · {HH_NGUYEN_NHAN.find(n=>n.code===nn)?.label}</div>
            </div>

            <div style={{...V3.glass, borderRadius:12, padding:12, marginBottom:10}}>
              <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:8}}>📊 So với định mức lô này</div>
              <div style={{display:'flex', alignItems:'baseline', gap:8, marginBottom:6}}>
                <span style={{fontSize:22, fontWeight:800, color:'#f4b896', fontFamily:'monospace'}}>2.13%</span>
                <span style={{fontSize:11, color:V3.INK_SOFT}}>vs ĐM 2.0%</span>
                <span style={{fontSize:10, padding:'2px 6px', borderRadius:4, background:'rgba(199,123,90,0.25)', color:'#f4b896', fontWeight:700, marginLeft:'auto'}}>+6.5%</span>
              </div>
              <div style={{height:6, borderRadius:3, background:'rgba(255,240,200,0.10)', overflow:'hidden', position:'relative'}}>
                <div style={{height:'100%', width:'100%', background:`linear-gradient(90deg, ${V3.TEA} 0% 94%, ${V3.CLAY} 94% 100%)`, borderRadius:3}}/>
                <div style={{position:'absolute', left:'94%', top:-2, bottom:-2, width:1.5, background:V3.CREAM}}/>
              </div>
            </div>

            <div style={{...V3.glass, borderRadius:12, padding:12, marginBottom:10}}>
              <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:8}}>👤 Tự động ghi nhận</div>
              {[
                {l:'Người ghi', v:'Lê T.Hà'}, {l:'Tổ', v:'Tổ A'}, {l:'Ca', v:'Chiều · 14:00–22:00'},
                {l:'Line', v:'Line 1 — Syrup'}, {l:'Máy liên quan', v:'Máy lọc tinh syrup'},
              ].map((r,i)=>(
                <div key={i} style={{display:'flex', justifyContent:'space-between', padding:'5px 0', fontSize:10.5, borderBottom:i<4?'1px dashed rgba(255,240,200,0.08)':'none'}}>
                  <span style={{color:V3.INK_SOFT}}>{r.l}</span>
                  <b style={{color:V3.INK}}>{r.v}</b>
                </div>
              ))}
            </div>

            <div style={{padding:10, borderRadius:10, background:'rgba(200,152,56,0.18)', border:`1px solid ${V3.WARN}40`, fontSize:10, color:V3.INK, lineHeight:1.5, marginBottom:14}}>
              💡 <b>Đề xuất:</b> Lô này đã vượt định mức. Hệ thống sẽ tạo task CAPA tự động cho tổ trưởng xem xét.
            </div>

            <button style={{width:'100%', padding:'12px', borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:12.5, fontWeight:700, cursor:'pointer', fontFamily:'inherit', marginBottom:6}}>✓ Lưu ghi nhận</button>
            <button style={{width:'100%', padding:'10px', borderRadius:10, background:'rgba(15,25,20,0.55)', border:'1px solid rgba(255,240,200,0.15)', color:V3.INK, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Lưu nháp</button>
          </div>
        </div>
      </div>
    </V3Shell>
  );
};

// ============================================================
// 18C — PHÂN TÍCH (PARETO + LIST)
// ============================================================
window.V3HaoHutAnalysis = function V3HaoHutAnalysis() {
  return (
    <V3Shell label="18C Phân tích">
      <SxMiniSide active={5}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, position:'relative', zIndex:1}}>
        <SxTopbar crumb="Hao hụt · Phân tích chi tiết" actions={
          <>
            <select style={{padding:'7px 12px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, fontFamily:'inherit', color:V3.INK}}>
              <option>30 ngày qua</option><option>Tháng 4/2026</option><option>Q1 2026</option>
            </select>
            <button style={{padding:'8px 14px', borderRadius:9, background:V3.TEA_DK, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>📥 Xuất báo cáo</button>
          </>
        }/>
        <div style={{flex:1, padding:'14px 20px', overflow:'auto', display:'flex', flexDirection:'column', gap:12}}>
          {/* Pareto chart hero */}
          <div style={{...V3.glass, borderRadius:14, padding:18}}>
            <div style={{display:'flex', alignItems:'center', marginBottom:12}}>
              <div>
                <div style={{fontSize:13, fontWeight:700, color:V3.INK}}>📊 Pareto chart — Nguyên nhân hao hụt theo chi phí</div>
                <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:2}}>Dữ liệu 30 ngày · 3.84M đ tổng · 47 ghi nhận</div>
              </div>
              <div style={{flex:1}}/>
              <div style={{fontSize:10, color:V3.INK_SOFT, padding:'4px 10px', borderRadius:6, background:`${V3.WARN}15`, border:`1px solid ${V3.WARN}40`}}>
                <b style={{color:V3.WARN}}>80/20:</b> 3 nguyên nhân hàng đầu chiếm <b>71%</b> tổng chi phí
              </div>
            </div>
            <svg viewBox="0 0 800 220" style={{width:'100%', height:220}}>
              {(() => {
                const data = [
                  {n:'NN-01 Lọc không qua', v:1190, p:31},
                  {n:'NN-04 Quá hạn NVL', v:845, p:22},
                  {n:'NN-07 Lỗi máy chiết', v:691, p:18},
                  {n:'NN-06 Cân/đong sai', v:461, p:12},
                  {n:'NN-05 Nhiễm bẩn', v:346, p:9},
                  {n:'NN-03 Rơi vỡ', v:154, p:4},
                  {n:'NN-02 Sai NVL', v:115, p:3},
                  {n:'NN-08 Khác', v:38, p:1},
                ];
                let cum=0;
                const cumPts=[];
                data.forEach(d=>{cum+=d.p; cumPts.push(cum);});
                const maxV = data[0].v;
                return (
                  <>
                    {/* Y axis lines */}
                    {[0,25,50,75,100].map(y=>(
                      <g key={y}>
                        <line x1={50} y1={20+(100-y)*1.6} x2={760} y2={20+(100-y)*1.6} stroke="rgba(45,42,30,0.07)" strokeWidth={1}/>
                        <text x={42} y={24+(100-y)*1.6} fontSize={9} fill={V3.INK_MUTE} textAnchor="end">{y}%</text>
                      </g>
                    ))}
                    {/* Bars */}
                    {data.map((d,i)=>{
                      const x = 60+i*88;
                      const h = d.v/maxV*160;
                      return (
                        <g key={i}>
                          <rect x={x} y={180-h} width={66} height={h} fill={i<3?V3.CLAY_DK:i<5?V3.CLAY:V3.WARN} opacity={0.85} rx={3}/>
                          <text x={x+33} y={180-h-6} fontSize={9.5} fill={V3.INK} textAnchor="middle" fontWeight={700} fontFamily="monospace">{d.p}%</text>
                          <text x={x+33} y={196} fontSize={9} fill={V3.INK_SOFT} textAnchor="middle">{d.n.split(' ')[0]}</text>
                          <text x={x+33} y={208} fontSize={8.5} fill={V3.INK_MUTE} textAnchor="middle">{d.n.split(' ').slice(1).join(' ').slice(0,12)}</text>
                        </g>
                      );
                    })}
                    {/* Cumulative line */}
                    <polyline points={cumPts.map((c,i)=>`${60+i*88+33},${180-c*1.6}`).join(' ')} fill="none" stroke={V3.TEA_DK} strokeWidth={2}/>
                    {cumPts.map((c,i)=>(
                      <circle key={i} cx={60+i*88+33} cy={180-c*1.6} r={3.5} fill={V3.TEA_DK} stroke="white" strokeWidth={1.5}/>
                    ))}
                    {/* 80% marker */}
                    <line x1={50} y1={180-80*1.6} x2={760} y2={180-80*1.6} stroke={V3.WARN} strokeDasharray="4 4" strokeWidth={1.2}/>
                    <text x={758} y={180-80*1.6-4} fontSize={9.5} fill={V3.WARN} textAnchor="end" fontWeight={700}>80% tích lũy</text>
                  </>
                );
              })()}
            </svg>
          </div>

          {/* Recent records list */}
          <div style={{...V3.glass, borderRadius:14}}>
            <div style={{padding:'12px 14px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>📋 8 ghi nhận hao hụt gần nhất</div>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'130px 1fr 80px 100px 80px 90px 90px', gap:8, padding:'8px 14px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.06)'}}>
              <div>Mã · Ngày</div><div>Sản phẩm · Lô</div><div style={{textAlign:'right'}}>SL mất</div><div>Nguyên nhân</div><div>Tổ/Ca</div><div style={{textAlign:'right'}}>Chi phí</div><div style={{textAlign:'right'}}>Người ghi</div>
            </div>
            {HH_GHI_NHAN.map((r,i)=>{
              const nn = HH_NGUYEN_NHAN.find(x=>x.code===r.nn);
              return (
                <div key={r.id} style={{display:'grid', gridTemplateColumns:'130px 1fr 80px 100px 80px 90px 90px', gap:8, padding:'10px 14px', alignItems:'center', borderBottom:i<HH_GHI_NHAN.length-1?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <div>
                    <div style={{fontSize:10, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{r.id}</div>
                    <div style={{fontSize:9.5, color:V3.INK_MUTE}}>{r.ngay}</div>
                  </div>
                  <div>
                    <div style={{fontSize:11, color:V3.INK, fontWeight:600}}>{r.sp}</div>
                    <div style={{fontSize:9.5, color:V3.INK_MUTE, fontFamily:'monospace'}}>{r.lo} · {r.buoc}</div>
                  </div>
                  <div style={{textAlign:'right', fontSize:11.5, color:V3.CLAY_DK, fontWeight:700, fontFamily:'monospace'}}>{r.sl} {r.dvi}</div>
                  <div style={{display:'flex', alignItems:'center', gap:5}}>
                    <span style={{width:8, height:8, borderRadius:'50%', background:nn?.color, flexShrink:0}}/>
                    <span style={{fontSize:10, color:V3.INK, lineHeight:1.2}}>{nn?.label}</span>
                  </div>
                  <div style={{fontSize:10, color:V3.INK_SOFT}}>{r.to}<br/>{r.ca}</div>
                  <div style={{textAlign:'right', fontSize:11, color:V3.INK, fontWeight:600, fontVariantNumeric:'tabular-nums'}}>{r.vnd.toLocaleString('vi-VN')}đ</div>
                  <div style={{textAlign:'right', fontSize:10, color:V3.INK_SOFT}}>{r.who}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </V3Shell>
  );
};
