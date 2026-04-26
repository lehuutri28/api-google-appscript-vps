// Màn 13 — QC Chất lượng
// 5 artboards: Inprocess · Thành phẩm · Phiếu QC · CAPA · Trends

const QC_PASS = '#4a6b35', QC_HOLD = '#c89838', QC_FAIL = '#a56043';
const qcBadge = (r) => {
  const c = r==='pass'?QC_PASS:r==='hold'?QC_HOLD:QC_FAIL;
  const l = r==='pass'?'✓ Đạt':r==='hold'?'⚠ Giữ':'✕ Fail';
  return <span style={{padding:'2px 8px',borderRadius:4,background:`${c}22`,color:c,fontSize:9.5,fontWeight:700}}>{l}</span>;
};

// ═══════════════════════════════════════════════
// ARTBOARD 1 — QC INPROCESS
// ═══════════════════════════════════════════════
const INPROCESS_STEPS = [
  { step: 1, name: 'Kiểm tra NVL đầu vào', mo: 'MO-018', status: 'pass', time: '05:55', by: 'Ng.T.Lan',
    checks: [
      { param: 'Ngoại quan đường', spec: 'Trắng, không vón', result: 'Đạt', ok: true },
      { param: 'Mùi hương đào', spec: 'Đặc trưng, không lạ', result: 'Đạt', ok: true },
      { param: 'Màu sắc NVL', spec: 'Đúng màu chuẩn', result: 'Đạt', ok: true },
    ]
  },
  { step: 2, name: 'Kiểm tra nấu syrup', mo: 'MO-018', status: 'pass', time: '08:30', by: 'Ng.T.Lan',
    checks: [
      { param: 'Nhiệt độ nấu', spec: '≥90°C / 45 phút', result: '92°C / 47 phút', ok: true },
      { param: 'Brix sau nấu', spec: '60–66°Bx', result: '64°Bx', ok: true },
      { param: 'Màu syrup', spec: 'Vàng nhạt, trong', result: 'Vàng nhạt ✓', ok: true },
    ]
  },
  { step: 3, name: 'Kiểm tra phối trộn', mo: 'MO-018', status: 'pass', time: '11:15', by: 'Ng.T.Lan',
    checks: [
      { param: 'pH sau phối', spec: '3.5–4.0', result: '3.8', ok: true },
      { param: 'Cảm quan mùi hương', spec: 'Hương đào rõ, tự nhiên', result: 'Đạt', ok: true },
      { param: 'Hàm lượng E202', spec: '≤0.1% kl', result: '0.08% ✓', ok: true },
    ]
  },
  { step: 4, name: 'Kiểm tra đóng chai', mo: 'MO-018', status: 'hold', time: '14:02', by: 'Ng.T.Lan',
    checks: [
      { param: 'Nhiệt độ tiệt trùng chai', spec: '≥85°C / 30s', result: '83°C ✕', ok: false },
      { param: 'Độ kín nắp', spec: '100% không rò', result: 'Đạt', ok: true },
      { param: 'Nhãn vị trí', spec: 'Lệch ≤2mm', result: 'Đạt', ok: true },
    ]
  },
  { step: 5, name: 'QC cuối lô', mo: 'MO-018', status: 'pending', time: '—', by: '—',
    checks: [
      { param: 'pH thành phẩm', spec: '3.5–4.0', result: '—', ok: null },
      { param: 'Brix thành phẩm', spec: '60–66°Bx', result: '—', ok: null },
      { param: 'Vi sinh tổng số', spec: '≤100 CFU/mL', result: '—', ok: null },
    ]
  },
];

function QcInprocess() {
  const [selStep, setSelStep] = React.useState(3);
  const cur = INPROCESS_STEPS[selStep];

  return (
    <V3Shell label="13 QC · Inprocess">
      <SxMiniSide active={5}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0}}>
        <div style={{padding:'10px 20px',display:'flex',alignItems:'center',gap:12,background:'rgba(255,252,245,0.5)',backdropFilter:'blur(16px)',borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12,color:V3.INK_SOFT}}>Sản xuất <span style={{color:V3.INK_MUTE,margin:'0 6px'}}>/</span><span style={{color:V3.INK,fontWeight:600}}>QC — Chất lượng</span></div>
          <div style={{flex:1}}/>
          <div style={{display:'flex',borderRadius:9,overflow:'hidden',border:'1px solid rgba(255,255,255,0.7)'}}>
            {['Inprocess','Thành phẩm','Phiếu QC','CAPA','Trends'].map((v,i)=>(
              <button key={v} style={{padding:'6px 12px',background:i===0?V3.TEA_DK:'rgba(255,255,255,0.5)',color:i===0?V3.CREAM:V3.INK,border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:10.5,fontWeight:600,whiteSpace:'nowrap'}}>{v}</button>
            ))}
          </div>
          <button style={{padding:'8px 14px',borderRadius:9,background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`,border:'none',color:V3.CREAM,fontSize:11.5,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>+ Nhập kết quả QC</button>
        </div>

        <div style={{flex:1,display:'flex',minHeight:0}}>
          {/* Step timeline */}
          <div style={{width:260,flexShrink:0,padding:'14px 12px',borderRight:'1px solid rgba(255,255,255,0.85)',overflow:'auto'}}>
            <div style={{fontSize:11,fontWeight:700,color:V3.INK,marginBottom:4}}>MO-018 · Syrup đào 1L</div>
            <div style={{fontSize:10,color:V3.INK_SOFT,marginBottom:14}}>400L · Ca sáng 24/04</div>
            {INPROCESS_STEPS.map((s,i)=>{
              const sc = s.status==='pass'?QC_PASS:s.status==='hold'?QC_HOLD:s.status==='pending'?V3.INK_MUTE:QC_FAIL;
              const isSel = selStep===i;
              return (
                <div key={i} onClick={()=>setSelStep(i)} style={{display:'flex',gap:10,marginBottom:6,cursor:'pointer'}}>
                  {/* line + dot */}
                  <div style={{display:'flex',flexDirection:'column',alignItems:'center',width:20,flexShrink:0}}>
                    <div style={{width:20,height:20,borderRadius:'50%',background:s.status==='pending'?'rgba(45,42,30,0.1)':sc,border:`2px solid ${sc}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,color:'#fff',fontWeight:700,flexShrink:0}}>
                      {s.status==='pass'?'✓':s.status==='hold'?'!':s.status==='pending'?'':s.step}
                    </div>
                    {i<INPROCESS_STEPS.length-1 && <div style={{width:2,flex:1,background:`${sc}40`,marginTop:2}}/>}
                  </div>
                  <div style={{flex:1,padding:'8px 10px',borderRadius:10,background:isSel?`${sc}12`:'rgba(255,255,255,0.4)',border:`1px solid ${isSel?sc+'60':'rgba(255,255,255,0.7)'}`,marginBottom:2}}>
                    <div style={{fontSize:11,fontWeight:700,color:V3.INK}}>{s.name}</div>
                    <div style={{display:'flex',justifyContent:'space-between',marginTop:3}}>
                      <span style={{fontSize:9.5,color:V3.INK_MUTE}}>{s.time} · {s.by}</span>
                      {qcBadge(s.status)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Step detail */}
          <div style={{flex:1,padding:'16px 20px',overflow:'auto',display:'flex',flexDirection:'column',gap:14}}>
            <div style={{padding:'14px 16px',borderRadius:14,...V3.glass,display:'flex',alignItems:'center',gap:14}}>
              <div style={{width:48,height:48,borderRadius:12,background:cur.status==='pass'?QC_PASS:cur.status==='hold'?QC_HOLD:cur.status==='pending'?'rgba(45,42,30,0.1)':QC_FAIL,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,fontWeight:700}}>
                {cur.status==='pass'?'✓':cur.status==='hold'?'!':cur.status==='pending'?'…':cur.step}
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:16,fontWeight:700,color:V3.INK}}>Bước {cur.step}: {cur.name}</div>
                <div style={{fontSize:11,color:V3.INK_SOFT,marginTop:2}}>{cur.mo} · {cur.time !== '—' ? cur.time : 'Chưa thực hiện'} · KSV: {cur.by !== '—' ? cur.by : '—'}</div>
              </div>
              {qcBadge(cur.status)}
            </div>

            {/* Checks table */}
            <div style={{...V3.glass,borderRadius:12}}>
              <div style={{display:'grid',gridTemplateColumns:'1.6fr 1.4fr 1.4fr 80px',gap:8,padding:'10px 14px',fontSize:9,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase',letterSpacing:0.4,borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                <div>Thông số kiểm tra</div><div>Tiêu chuẩn</div><div>Kết quả thực tế</div><div style={{textAlign:'center'}}>Đánh giá</div>
              </div>
              {cur.checks.map((c,i)=>(
                <div key={i} style={{display:'grid',gridTemplateColumns:'1.6fr 1.4fr 1.4fr 80px',gap:8,padding:'12px 14px',alignItems:'center',borderBottom:i<cur.checks.length-1?'1px dashed rgba(45,42,30,0.06)':'none',background:c.ok===false?`${QC_FAIL}06`:'transparent'}}>
                  <div style={{fontSize:11.5,color:V3.INK,fontWeight:500}}>{c.param}</div>
                  <div style={{fontSize:11,color:V3.INK_SOFT,fontFamily:'monospace'}}>{c.spec}</div>
                  <div style={{fontSize:12,color:c.ok===false?QC_FAIL:c.ok===true?QC_PASS:V3.INK_MUTE,fontWeight:c.ok!==null?700:400,fontFamily:'monospace'}}>{c.result}</div>
                  <div style={{textAlign:'center'}}>
                    {c.ok===true && <span style={{fontSize:16,color:QC_PASS}}>✓</span>}
                    {c.ok===false && <span style={{fontSize:16,color:QC_FAIL}}>✕</span>}
                    {c.ok===null && <span style={{fontSize:12,color:V3.INK_MUTE}}>—</span>}
                  </div>
                </div>
              ))}
            </div>

            {cur.status==='hold' && (
              <div style={{padding:14,borderRadius:12,background:`${QC_HOLD}15`,border:`1px solid ${QC_HOLD}40`}}>
                <div style={{fontSize:12,fontWeight:700,color:QC_HOLD,marginBottom:6}}>⚠ Bước này đang HOLD — cần xử lý</div>
                <div style={{fontSize:11,color:V3.INK,marginBottom:10}}>Nhiệt độ tiệt trùng chai đạt 83°C (chuẩn ≥85°C). Dừng đóng gói, kiểm tra lại bộ gia nhiệt.</div>
                <div style={{display:'flex',gap:8}}>
                  <button style={{padding:'8px 14px',borderRadius:8,background:QC_PASS,border:'none',color:'#fff',fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>✓ Đã khắc phục — Tiếp tục</button>
                  <button style={{padding:'8px 14px',borderRadius:8,background:`${QC_FAIL}18`,border:`1px solid ${QC_FAIL}`,color:QC_FAIL,fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>✕ Huỷ lô — Tạo CAPA</button>
                </div>
              </div>
            )}

            {cur.status==='pending' && (
              <div style={{padding:14,borderRadius:12,...V3.glass,border:'1px dashed rgba(45,42,30,0.15)'}}>
                <div style={{fontSize:12,fontWeight:700,color:V3.INK,marginBottom:8}}>📝 Nhập kết quả QC cuối lô</div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10}}>
                  {cur.checks.map((c,i)=>(
                    <div key={i}>
                      <div style={{fontSize:10,color:V3.INK_SOFT,marginBottom:4}}>{c.param}</div>
                      <div style={{display:'flex',alignItems:'center',gap:6,padding:'6px 10px',borderRadius:8,background:'rgba(255,255,255,0.6)',border:'1px solid rgba(45,42,30,0.1)'}}>
                        <input readOnly value="" placeholder={c.spec} style={{flex:1,border:'none',background:'transparent',fontSize:11,outline:'none',fontFamily:'inherit',color:V3.INK}}/>
                        <span style={{fontSize:9.5,color:V3.INK_MUTE}}>chuẩn: {c.spec}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <button style={{marginTop:10,padding:'8px 14px',borderRadius:8,background:V3.TEA_DK,border:'none',color:'#fff',fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>💾 Lưu kết quả QC cuối lô</button>
              </div>
            )}
          </div>

          {/* Right: MO summary */}
          <div style={{width:240,flexShrink:0,background:'rgba(255,252,245,0.35)',borderLeft:'1px solid rgba(255,255,255,0.85)',padding:14,overflow:'auto',display:'flex',flexDirection:'column',gap:12}}>
            <div style={{padding:14,borderRadius:12,background:`linear-gradient(135deg,${V3.TEA_DK},${V3.TEA})`,color:'#fff'}}>
              <div style={{fontSize:9.5,opacity:0.85,fontWeight:700,textTransform:'uppercase',letterSpacing:0.5}}>QC Progress</div>
              <div style={{display:'flex',alignItems:'baseline',gap:4,marginTop:4}}>
                <span style={{fontSize:32,fontWeight:800,letterSpacing:'-0.03em'}}>3</span>
                <span style={{fontSize:14,opacity:0.85}}>/ 5 bước</span>
              </div>
              <div style={{height:5,borderRadius:3,background:'rgba(255,255,255,0.2)',marginTop:8,overflow:'hidden'}}>
                <div style={{width:'60%',height:'100%',background:'rgba(255,255,255,0.8)',borderRadius:3}}/>
              </div>
            </div>
            <div style={{...V3.glass,borderRadius:12,padding:12}}>
              <div style={{fontSize:10,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase',letterSpacing:0.5,marginBottom:8}}>Tóm tắt lô MO-018</div>
              {[['Pass','3 bước'],['Hold','1 bước (B4)'],['Chờ','1 bước (B5)'],['Lô','LOT-SYR-2404-018'],['Sản lượng','400L / 400 chai']].map(([l,v],i)=>(
                <div key={i} style={{display:'flex',justifyContent:'space-between',padding:'4px 0',fontSize:10,borderBottom:i<4?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <span style={{color:V3.INK_SOFT}}>{l}</span>
                  <span style={{color:V3.INK,fontWeight:600}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// ═══════════════════════════════════════════════
// ARTBOARD 2 — QC THÀNH PHẨM
// ═══════════════════════════════════════════════
const FP_LOTS = [
  { lot:'LOT-SYR-2404-018', sp:'Syrup đào 1L', qty:'400 chai', date:'24/04', status:'hold', ph:'3.8', brix:'64', visinh:'wait', smell:'Đạt', color:'Đạt', issue:'Tiệt trùng 83°C < 85°C' },
  { lot:'LOT-TRA-2404-015', sp:'Trà lài 100g', qty:'800 gói', date:'22/04', status:'pass', ph:'—', brix:'—', visinh:'<50', smell:'Đạt', color:'Đạt', issue:null },
  { lot:'LOT-BOT-2404-012', sp:'Bột matcha 20g', qty:'2000 gói', date:'21/04', status:'pass', ph:'—', brix:'—', visinh:'<20', smell:'Đạt', color:'Xanh chuẩn', issue:null },
  { lot:'LOT-SYR-2404-017', sp:'Syrup dâu 750ml', qty:'300 chai', date:'20/04', status:'fail', ph:'4.3', brix:'61', visinh:'>500', smell:'Lạ nhẹ', color:'Đạt', issue:'Vi sinh vượt 500 CFU/mL · Tạo CAPA' },
  { lot:'LOT-SYR-2404-016', sp:'Syrup matcha 1L', qty:'200 chai', date:'18/04', status:'pass', ph:'3.9', brix:'63', visinh:'<30', smell:'Đạt', color:'Đạt', issue:null },
];

function QcFp() {
  const [selLot, setSelLot] = React.useState(0);
  const cur = FP_LOTS[selLot];

  return (
    <V3Shell label="13 QC · Thành phẩm">
      <SxMiniSide active={5}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0}}>
        <div style={{padding:'10px 20px',display:'flex',alignItems:'center',gap:12,background:'rgba(255,252,245,0.5)',backdropFilter:'blur(16px)',borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12,color:V3.INK_SOFT}}>QC — Chất lượng <span style={{color:V3.INK_MUTE,margin:'0 6px'}}>/</span><span style={{color:V3.INK,fontWeight:600}}>Kiểm tra thành phẩm</span></div>
          <div style={{flex:1}}/>
          <div style={{display:'flex',borderRadius:9,overflow:'hidden',border:'1px solid rgba(255,255,255,0.7)'}}>
            {['Inprocess','Thành phẩm','Phiếu QC','CAPA','Trends'].map((v,i)=>(
              <button key={v} style={{padding:'6px 12px',background:i===1?V3.TEA_DK:'rgba(255,255,255,0.5)',color:i===1?V3.CREAM:V3.INK,border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:10.5,fontWeight:600}}>{v}</button>
            ))}
          </div>
          <button style={{padding:'8px 14px',borderRadius:9,background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`,border:'none',color:'#fff',fontSize:11.5,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>+ Tạo phiếu QC mới</button>
        </div>

        <div style={{flex:1,display:'flex',minHeight:0}}>
          {/* Lot list */}
          <div style={{width:320,flexShrink:0,padding:'14px 12px',borderRight:'1px solid rgba(255,255,255,0.85)',overflow:'auto',display:'flex',flexDirection:'column',gap:6}}>
            <div style={{fontSize:10,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase',letterSpacing:0.5,marginBottom:4}}>Lô gần đây</div>
            {FP_LOTS.map((lot,i)=>{
              const sc = lot.status==='pass'?QC_PASS:lot.status==='hold'?QC_HOLD:QC_FAIL;
              const isSel = selLot===i;
              return (
                <div key={i} onClick={()=>setSelLot(i)}
                  style={{padding:'10px 12px',borderRadius:12,cursor:'pointer',background:isSel?`${sc}12`:'rgba(255,255,255,0.4)',border:`1.5px solid ${isSel?sc+'60':'rgba(255,255,255,0.7)'}`,borderLeft:`3px solid ${sc}`}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4}}>
                    <div style={{fontSize:10.5,fontFamily:'monospace',fontWeight:700,color:V3.INK}}>{lot.lot}</div>
                    {qcBadge(lot.status)}
                  </div>
                  <div style={{fontSize:11,color:V3.INK,fontWeight:500}}>{lot.sp}</div>
                  <div style={{fontSize:10,color:V3.INK_SOFT,marginTop:2}}>{lot.qty} · {lot.date}/2026</div>
                  {lot.issue && <div style={{fontSize:9.5,color:sc,marginTop:4,fontWeight:600}}>⚠ {lot.issue}</div>}
                </div>
              );
            })}
          </div>

          {/* Detail */}
          <div style={{flex:1,padding:'16px 20px',overflow:'auto',display:'flex',flexDirection:'column',gap:14}}>
            {/* Header */}
            <div style={{padding:'14px 18px',borderRadius:14,...V3.glass,display:'flex',gap:14,alignItems:'center'}}>
              <div style={{flex:1}}>
                <div style={{fontSize:11,fontFamily:'monospace',color:V3.INK_SOFT}}>{cur.lot}</div>
                <div style={{fontSize:20,fontWeight:800,color:V3.INK,letterSpacing:'-0.02em'}}>{cur.sp}</div>
                <div style={{fontSize:11,color:V3.INK_SOFT,marginTop:2}}>{cur.qty} · SX {cur.date}/04/2026</div>
              </div>
              <div style={{textAlign:'right'}}>
                {qcBadge(cur.status)}
                {cur.issue && <div style={{fontSize:10,color:QC_FAIL,marginTop:6,maxWidth:200,textAlign:'right'}}>{cur.issue}</div>}
              </div>
            </div>

            {/* Test results grid */}
            <div style={{fontSize:12,fontWeight:700,color:V3.INK}}>Kết quả kiểm nghiệm thành phẩm</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10}}>
              {[
                {name:'pH', val:cur.ph, spec:'3.5–4.0', unit:'', ok: cur.ph!=='—'?parseFloat(cur.ph)>=3.5&&parseFloat(cur.ph)<=4.0:null},
                {name:'Brix', val:cur.brix, spec:'60–66°Bx', unit:'°', ok: cur.brix!=='—'?parseInt(cur.brix)>=60&&parseInt(cur.brix)<=66:null},
                {name:'Vi sinh tổng', val:cur.visinh, spec:'≤100 CFU/mL', unit:'', ok: cur.visinh==='wait'?null:cur.visinh==='<50'||cur.visinh==='<20'||cur.visinh==='<30'},
                {name:'Cảm quan mùi', val:cur.smell, spec:'Đặc trưng', unit:'', ok: cur.smell==='Đạt'},
                {name:'Màu sắc', val:cur.color, spec:'Đúng chuẩn', unit:'', ok: cur.color==='Đạt'||cur.color==='Xanh chuẩn'},
                {name:'Độ sánh', val:'Đạt', spec:'Đạt chuẩn BOM', unit:'', ok: true},
              ].map((t,i)=>{
                const c = t.ok===true?QC_PASS:t.ok===false?QC_FAIL:V3.INK_MUTE;
                return (
                  <div key={i} style={{padding:14,borderRadius:12,...V3.glass,borderLeft:`3px solid ${c}`}}>
                    <div style={{fontSize:10,fontWeight:700,color:V3.INK_MUTE,textTransform:'uppercase',letterSpacing:0.4}}>{t.name}</div>
                    <div style={{fontSize:26,fontWeight:800,color:c,letterSpacing:'-0.02em',marginTop:2}}>{t.val}{t.unit}</div>
                    <div style={{fontSize:9.5,color:V3.INK_MUTE}}>chuẩn: {t.spec}</div>
                    <div style={{marginTop:6,fontSize:11,fontWeight:700,color:c}}>
                      {t.ok===true?'✓ Đạt':t.ok===false?'✕ Không đạt':'⏳ Chờ kết quả'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action buttons */}
            <div style={{display:'flex',gap:10}}>
              {cur.status==='hold' && <>
                <button style={{padding:'10px 18px',borderRadius:10,background:QC_PASS,border:'none',color:'#fff',fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>✓ Release lô — Đạt</button>
                <button style={{padding:'10px 18px',borderRadius:10,background:`${QC_FAIL}18`,border:`1px solid ${QC_FAIL}`,color:QC_FAIL,fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>✕ Reject lô — Tạo CAPA</button>
              </>}
              {cur.status==='fail' && <button style={{padding:'10px 18px',borderRadius:10,background:`${QC_FAIL}18`,border:`1px solid ${QC_FAIL}`,color:QC_FAIL,fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>📋 Xem CAPA đã tạo →</button>}
              <button style={{padding:'10px 18px',borderRadius:10,background:'rgba(255,255,255,0.7)',border:'1px solid rgba(45,42,30,0.1)',color:V3.INK,fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'inherit',marginLeft:'auto'}}>🖨 In phiếu QC</button>
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// ═══════════════════════════════════════════════
// ARTBOARD 3 — CAPA
// ═══════════════════════════════════════════════
const CAPAS = [
  { id:'CAPA-024', lot:'LOT-SYR-2404-017', issue:'Vi sinh vượt 500 CFU/mL — Syrup dâu 750ml', root:'Vòi chiết không được tiệt trùng đủ thời gian sau sửa chữa BT', action:'1. Tiệt trùng lại toàn bộ line chiết 2. Review quy trình vệ sinh sau BT 3. Cập nhật checklist CCP-5', assign:'Lê V.Đức', deadline:'28/04/2026', status:'in-progress', priority:'critical', opened:'20/04', closed:null, verify:'Ng.T.Lan' },
  { id:'CAPA-023', lot:'LOT-SYR-2404-018', issue:'Nhiệt độ tiệt trùng chai đạt 83°C (chuẩn ≥85°C)', root:'Bộ gia nhiệt line 4 bị lỗi sensor nhiệt độ', action:'1. Thay sensor 2. Hiệu chuẩn lại nhiệt kế 3. Thêm check điểm trong SOP bước 4', assign:'Lê V.Đức', deadline:'26/04/2026', status:'open', priority:'high', opened:'24/04', closed:null, verify:'Ng.T.Lan' },
  { id:'CAPA-022', lot:'LOT-TRA-2404-009', issue:'Độ ẩm bột trà 8.2% vượt spec ≤7%', root:'Máy sấy cài sai thời gian — operator mới thiếu training', action:'1. Training lại SOP máy sấy 2. Thêm checklist xác nhận thông số trước khi sấy', assign:'Tr.T.Mai', deadline:'15/04/2026', status:'done', priority:'normal', opened:'08/04', closed:'14/04', verify:'Ng.T.Lan' },
];

function QcCapa() {
  const [selCapa, setSelCapa] = React.useState(0);
  const cur = CAPAS[selCapa];
  const stc = {open:QC_FAIL, 'in-progress':QC_HOLD, done:QC_PASS};
  const stl = {open:'Mới mở', 'in-progress':'Đang xử lý', done:'Đã đóng'};

  return (
    <V3Shell label="13 QC · CAPA">
      <SxMiniSide active={5}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0}}>
        <div style={{padding:'10px 20px',display:'flex',alignItems:'center',gap:12,background:'rgba(255,252,245,0.5)',backdropFilter:'blur(16px)',borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12,color:V3.INK_SOFT}}>QC — Chất lượng <span style={{color:V3.INK_MUTE,margin:'0 6px'}}>/</span><span style={{color:V3.INK,fontWeight:600}}>CAPA — Hành động khắc phục</span></div>
          <div style={{flex:1}}/>
          <div style={{display:'flex',borderRadius:9,overflow:'hidden',border:'1px solid rgba(255,255,255,0.7)'}}>
            {['Inprocess','Thành phẩm','Phiếu QC','CAPA','Trends'].map((v,i)=>(
              <button key={v} style={{padding:'6px 12px',background:i===3?V3.TEA_DK:'rgba(255,255,255,0.5)',color:i===3?V3.CREAM:V3.INK,border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:10.5,fontWeight:600}}>{v}</button>
            ))}
          </div>
          <button style={{padding:'8px 14px',borderRadius:9,background:`linear-gradient(135deg,${V3.CLAY},${V3.CLAY_DK})`,border:'none',color:'#fff',fontSize:11.5,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>+ Tạo CAPA mới</button>
        </div>

        <div style={{flex:1,display:'flex',minHeight:0}}>
          {/* List */}
          <div style={{width:300,flexShrink:0,padding:'14px 12px',borderRight:'1px solid rgba(255,255,255,0.85)',overflow:'auto',display:'flex',flexDirection:'column',gap:6}}>
            {CAPAS.map((c,i)=>{
              const sc = stc[c.status];
              const isSel = selCapa===i;
              return (
                <div key={i} onClick={()=>setSelCapa(i)}
                  style={{padding:'10px 12px',borderRadius:12,cursor:'pointer',background:isSel?`${sc}12`:'rgba(255,255,255,0.4)',border:`1.5px solid ${isSel?sc+'60':'rgba(255,255,255,0.7)'}`,borderLeft:`3px solid ${sc}`}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                    <span style={{fontSize:10.5,fontFamily:'monospace',fontWeight:700,color:V3.INK}}>{c.id}</span>
                    <span style={{fontSize:9,padding:'1px 6px',borderRadius:4,background:`${sc}22`,color:sc,fontWeight:700}}>{stl[c.status]}</span>
                  </div>
                  <div style={{fontSize:11,color:V3.INK,fontWeight:500,lineHeight:1.35}}>{c.issue}</div>
                  <div style={{fontSize:10,color:V3.INK_SOFT,marginTop:4}}>Giao: <b>{c.assign}</b> · Hạn: {c.deadline.slice(0,5)}</div>
                </div>
              );
            })}
          </div>

          {/* CAPA detail */}
          <div style={{flex:1,padding:'16px 20px',overflow:'auto',display:'flex',flexDirection:'column',gap:12}}>
            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <div style={{fontSize:18,fontWeight:800,color:V3.INK,fontFamily:'monospace'}}>{cur.id}</div>
              <span style={{fontSize:10,padding:'3px 9px',borderRadius:5,background:`${stc[cur.status]}22`,color:stc[cur.status],fontWeight:700}}>{stl[cur.status]}</span>
              <span style={{fontSize:9.5,padding:'2px 7px',borderRadius:4,background:cur.priority==='critical'?`${QC_FAIL}20`:cur.priority==='high'?`${QC_HOLD}20`:'rgba(45,42,30,0.06)',color:cur.priority==='critical'?QC_FAIL:cur.priority==='high'?QC_HOLD:V3.INK_SOFT,fontWeight:700,textTransform:'uppercase'}}>{cur.priority}</span>
            </div>

            {[
              ['🔴 Vấn đề phát hiện', cur.issue, QC_FAIL],
              ['🔍 Phân tích nguyên nhân gốc rễ', cur.root, QC_HOLD],
              ['✅ Hành động khắc phục & phòng ngừa', cur.action, QC_PASS],
            ].map(([l,v,c])=>(
              <div key={l} style={{padding:14,borderRadius:12,...V3.glass,borderLeft:`3px solid ${c}`}}>
                <div style={{fontSize:10.5,fontWeight:700,color:c,marginBottom:6}}>{l}</div>
                <div style={{fontSize:11.5,color:V3.INK,lineHeight:1.6}}>{v}</div>
              </div>
            ))}

            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
              {[
                ['📦 Lô liên quan', cur.lot],
                ['👷 Giao cho', cur.assign],
                ['📅 Hạn xử lý', cur.deadline.slice(0,5)+'/'+cur.deadline.slice(-4)],
                ['🔍 KSV xác nhận', cur.verify],
              ].map(([l,v])=>(
                <div key={l} style={{padding:10,borderRadius:10,...V3.glass}}>
                  <div style={{fontSize:9.5,color:V3.INK_MUTE,fontWeight:700,textTransform:'uppercase'}}>{l}</div>
                  <div style={{fontSize:12,fontWeight:700,color:V3.INK,marginTop:3}}>{v}</div>
                </div>
              ))}
            </div>

            {/* Timeline */}
            <div style={{...V3.glass,borderRadius:12,padding:14}}>
              <div style={{fontSize:11,fontWeight:700,color:V3.INK,marginBottom:10}}>📅 Timeline xử lý</div>
              <div style={{display:'flex',gap:0}}>
                {[
                  {l:'Mở CAPA',d:cur.opened+'/04',done:true,c:QC_FAIL},
                  {l:'Phân công',d:cur.opened+'/04',done:true,c:QC_HOLD},
                  {l:'Đang xử lý',d:'→',done:cur.status!=='open',c:QC_HOLD},
                  {l:'Xác nhận',d:'KSV',done:cur.status==='done',c:QC_PASS},
                  {l:'Đóng CAPA',d:cur.closed||'—',done:cur.status==='done',c:QC_PASS},
                ].map((s,i,arr)=>(
                  <React.Fragment key={i}>
                    <div style={{textAlign:'center',flex:1}}>
                      <div style={{width:28,height:28,borderRadius:'50%',background:s.done?s.c:'rgba(45,42,30,0.1)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,margin:'0 auto'}}>{s.done?'✓':'○'}</div>
                      <div style={{fontSize:9.5,color:s.done?V3.INK:V3.INK_MUTE,fontWeight:600,marginTop:4}}>{s.l}</div>
                      <div style={{fontSize:9,color:V3.INK_MUTE,fontFamily:'monospace'}}>{s.d}</div>
                    </div>
                    {i<arr.length-1 && <div style={{flex:0.5,height:2,background:s.done?s.c+'40':'rgba(45,42,30,0.08)',alignSelf:'flex-start',marginTop:13}}/>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {cur.status!=='done' && (
              <div style={{display:'flex',gap:8}}>
                <button style={{padding:'10px 18px',borderRadius:10,background:V3.TEA_DK,border:'none',color:'#fff',fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>✓ Xác nhận đã xử lý xong</button>
                <button style={{padding:'10px 18px',borderRadius:10,background:'rgba(255,255,255,0.7)',border:'1px solid rgba(45,42,30,0.1)',color:V3.INK,fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>📝 Thêm ghi chú</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// ═══════════════════════════════════════════════
// ARTBOARD 4 — TRENDS
// ═══════════════════════════════════════════════
function QcTrends() {
  // Fake trend data: 30 days pH readings for Syrup đào
  const phData = Array.from({length:30},(_,i)=>3.6+Math.sin(i*0.4)*0.15+(i===19?0.45:0)+(Math.random()-0.5)*0.08);
  const brixData = Array.from({length:30},(_,i)=>62+Math.sin(i*0.3+1)*1.5+(Math.random()-0.5)*0.8);
  const passRateData = [94,96,100,100,88,96,100,100,96,92,100,96,88,100,96,100,100,88,92,80,96,100,100,96,92,100,88,96,100,96];

  const phMin=3.5, phMax=4.0, brixMin=60, brixMax=66;
  const W=560, H=110;

  const linePoints = (data, min, max) =>
    data.map((v,i)=>`${(i/(data.length-1))*W},${H-((v-min)/(max-min))*H}`).join(' ');

  const passColor = (v) => v>=95?QC_PASS:v>=85?QC_HOLD:QC_FAIL;

  return (
    <V3Shell label="13 QC · Trends">
      <SxMiniSide active={5}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0}}>
        <div style={{padding:'10px 20px',display:'flex',alignItems:'center',gap:12,background:'rgba(255,252,245,0.5)',backdropFilter:'blur(16px)',borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12,color:V3.INK_SOFT}}>QC — Chất lượng <span style={{color:V3.INK_MUTE,margin:'0 6px'}}>/</span><span style={{color:V3.INK,fontWeight:600}}>Trends · 30 ngày</span></div>
          <div style={{flex:1}}/>
          <div style={{display:'flex',borderRadius:9,overflow:'hidden',border:'1px solid rgba(255,255,255,0.7)'}}>
            {['Inprocess','Thành phẩm','Phiếu QC','CAPA','Trends'].map((v,i)=>(
              <button key={v} style={{padding:'6px 12px',background:i===4?V3.TEA_DK:'rgba(255,255,255,0.5)',color:i===4?V3.CREAM:V3.INK,border:'none',cursor:'pointer',fontFamily:'inherit',fontSize:10.5,fontWeight:600}}>{v}</button>
            ))}
          </div>
          <select style={{padding:'7px 12px',borderRadius:9,background:'rgba(255,255,255,0.7)',border:'1px solid rgba(45,42,30,0.1)',fontSize:11,color:V3.INK,fontFamily:'inherit'}}>
            <option>Syrup đào 1L</option><option>Trà lài 100g</option><option>Bột matcha 20g</option>
          </select>
          <button style={{padding:'8px 14px',borderRadius:9,background:'rgba(255,255,255,0.7)',border:'1px solid rgba(45,42,30,0.1)',fontSize:11,cursor:'pointer',fontFamily:'inherit',color:V3.INK}}>📥 Xuất báo cáo QC</button>
        </div>

        <div style={{flex:1,padding:'16px 20px',overflow:'auto',display:'flex',flexDirection:'column',gap:14}}>

          {/* KPI row */}
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
            {[
              {l:'Pass rate tháng',v:'88.9%',s:'8/9 lô đạt',c:QC_PASS},
              {l:'Lô Hold',v:'1',s:'đang chờ xử lý',c:QC_HOLD},
              {l:'Lô Fail',v:'1',s:'LOT-SYR-017 vi sinh',c:QC_FAIL},
              {l:'CAPA đang mở',v:'2',s:'1 critical · 1 high',c:QC_HOLD},
            ].map((k,i)=>(
              <div key={i} style={{padding:'12px 14px',borderRadius:14,...V3.glass}}>
                <div style={{fontSize:9.5,color:V3.INK_MUTE,fontWeight:700,textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:24,fontWeight:800,color:k.c,letterSpacing:'-0.02em',marginTop:2}}>{k.v}</div>
                <div style={{fontSize:9.5,color:V3.INK_SOFT}}>{k.s}</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
            {/* pH trend */}
            <div style={{...V3.glass,borderRadius:14,padding:16}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                <div style={{fontSize:12,fontWeight:700,color:V3.INK}}>pH theo lô · 30 ngày</div>
                <div style={{fontSize:10,color:V3.INK_SOFT}}>Spec: 3.5–4.0</div>
              </div>
              <svg viewBox={`0 0 ${W} ${H+20}`} style={{width:'100%',height:130}}>
                {/* Spec zone */}
                <rect x={0} y={H-((phMax-phMin)/(phMax-phMin))*H} width={W} height={H} fill={`${QC_PASS}10`}/>
                {/* Upper spec line */}
                <line x1={0} y1={0} x2={W} y2={0} stroke={`${QC_FAIL}80`} strokeDasharray="4 4" strokeWidth={1}/>
                {/* Lower spec */}
                <line x1={0} y1={H} x2={W} y2={H} stroke={`${QC_FAIL}80`} strokeDasharray="4 4" strokeWidth={1}/>
                {/* Data line */}
                <polyline points={linePoints(phData,phMin-0.2,phMax+0.2)} fill="none" stroke={QC_PASS} strokeWidth={2} strokeLinejoin="round"/>
                {/* Dots */}
                {phData.map((v,i)=>{
                  const x=(i/(phData.length-1))*W;
                  const y=H-((v-phMin+0.2)/((phMax+0.2)-(phMin-0.2)))*H;
                  const ok=v>=phMin&&v<=phMax;
                  return <circle key={i} cx={x} cy={y} r={ok?3:5} fill={ok?QC_PASS:QC_FAIL}/>;
                })}
                {/* Axis labels */}
                <text x={2} y={H+14} fontSize="9" fill={`${V3.INK}80`}>1</text>
                <text x={W-10} y={H+14} fontSize="9" fill={`${V3.INK}80`}>30</text>
              </svg>
            </div>

            {/* Brix trend */}
            <div style={{...V3.glass,borderRadius:14,padding:16}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                <div style={{fontSize:12,fontWeight:700,color:V3.INK}}>Brix theo lô · 30 ngày</div>
                <div style={{fontSize:10,color:V3.INK_SOFT}}>Spec: 60–66°Bx</div>
              </div>
              <svg viewBox={`0 0 ${W} ${H+20}`} style={{width:'100%',height:130}}>
                <rect x={0} y={0} width={W} height={H} fill={`${QC_PASS}10`}/>
                <line x1={0} y1={0} x2={W} y2={0} stroke={`${QC_FAIL}80`} strokeDasharray="4 4" strokeWidth={1}/>
                <line x1={0} y1={H} x2={W} y2={H} stroke={`${QC_FAIL}80`} strokeDasharray="4 4" strokeWidth={1}/>
                <polyline points={linePoints(brixData,58,68)} fill="none" stroke={QC_HOLD} strokeWidth={2} strokeLinejoin="round"/>
                {brixData.map((v,i)=>{
                  const x=(i/(brixData.length-1))*W;
                  const y=H-((v-58)/10)*H;
                  const ok=v>=brixMin&&v<=brixMax;
                  return <circle key={i} cx={x} cy={y} r={ok?3:5} fill={ok?QC_HOLD:QC_FAIL}/>;
                })}
                <text x={2} y={H+14} fontSize="9" fill={`${V3.INK}80`}>1</text>
                <text x={W-10} y={H+14} fontSize="9" fill={`${V3.INK}80`}>30</text>
              </svg>
            </div>
          </div>

          {/* Pass rate heatmap */}
          <div style={{...V3.glass,borderRadius:14,padding:16}}>
            <div style={{fontSize:12,fontWeight:700,color:V3.INK,marginBottom:10}}>Pass rate theo lô · 30 ngày (màu xanh=đạt, vàng=cảnh báo, đỏ=fail)</div>
            <div style={{display:'flex',gap:3,flexWrap:'wrap'}}>
              {passRateData.map((v,i)=>(
                <div key={i} title={`Lô ${i+1}: ${v}%`}
                  style={{width:38,height:38,borderRadius:8,background:passColor(v),display:'flex',alignItems:'center',justifyContent:'center',fontSize:9.5,fontWeight:700,color:'#fff',cursor:'pointer'}}>
                  {v}%
                </div>
              ))}
            </div>
            <div style={{display:'flex',gap:14,marginTop:8}}>
              {[[QC_PASS,'≥95% Đạt'],[QC_HOLD,'85–95% Cảnh báo'],[QC_FAIL,'<85% Fail']].map(([c,l])=>(
                <div key={l} style={{display:'flex',alignItems:'center',gap:5}}>
                  <div style={{width:10,height:10,borderRadius:2,background:c}}/>
                  <span style={{fontSize:10,color:V3.INK_SOFT}}>{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

window.QcInprocess = QcInprocess;
window.QcFp = QcFp;
window.QcCapa = QcCapa;
window.QcTrends = QcTrends;
