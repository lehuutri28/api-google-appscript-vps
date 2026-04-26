// Màn 15 — Tồn WIP (Kanban 4 cột + countdown timer)

const WIP_COLS = [
  { id:'nau',   label:'🔥 Đang nấu',      sub:'Nồi / thiết bị nhiệt', color:'#a56043' },
  { id:'loc',   label:'🌀 Đang lọc/ép',   sub:'Máy lọc tinh', color:'#c89838' },
  { id:'u',     label:'⏳ Đang ủ',         sub:'Bồn ủ / phòng ủ', color:'#4a6878' },
  { id:'ready', label:'✅ Sẵn sàng ĐG',   sub:'Chờ chuyển đóng gói', color:'#4a6b35' },
];

// now = 15:12 (912 mins from midnight)
// startedAt in minutes, totalMin = total duration
const WIP_CARDS = [
  { id:'W01', mo:'MO-018', sp:'Syrup đào 1L', qty:'400L', col:'nau', machine:'Nồi nấu #1', startedAt:906, totalMin:480, line:'L1', batch:'B1', temp:'92°C', note:null },
  { id:'W02', mo:'MO-020', sp:'Syrup dâu 750ml', qty:'300L', col:'nau', machine:'Nồi nấu #2', startedAt:840, totalMin:480, line:'L1', batch:'B1', temp:'91°C', note:null },
  { id:'W03', mo:'MO-023', sp:'Trà lài 100g', qty:'800kg', col:'u', machine:'Bồn ủ trà #1', startedAt:480, totalMin:720, line:'L2', batch:'B2', temp:'37°C', note:null },
  { id:'W04', mo:'MO-024', sp:'Trà đào xanh 100g', qty:'400kg', col:'u', machine:'Bồn ủ trà #2', startedAt:360, totalMin:720, line:'L2', batch:'B1', temp:'42°C', note:'⚠ Nhiệt quá chuẩn — CCP-3' },
  { id:'W05', mo:'MO-028', sp:'Bột matcha 20g', qty:'2000 gói', col:'loc', machine:'Máy nghiền #1', startedAt:756, totalMin:180, line:'L3', batch:'B1', temp:'—', note:null },
  { id:'W06', mo:'MO-019', sp:'Syrup lài 1L', qty:'500L', col:'ready', machine:'Tank chứa C3', startedAt:120, totalMin:600, line:'L1', batch:'B1', temp:'25°C', note:null },
  { id:'W07', mo:'MO-025', sp:'Trà lài 100g (B2)', qty:'600kg', col:'u', machine:'Bồn ủ trà #3', startedAt:660, totalMin:720, line:'L2', batch:'B2', temp:'38°C', note:null },
  { id:'W08', mo:'MO-030', sp:'Bột cacao 200g', qty:'1200 gói', col:'loc', machine:'Máy nghiền #2', startedAt:828, totalMin:180, line:'L3', batch:'B1', temp:'—', note:null },
  { id:'W09', mo:'MO-022', sp:'Syrup vải 1L', qty:'600L', col:'ready', machine:'Tank chứa C4', startedAt:0, totalMin:600, line:'L1', batch:'B1', temp:'24°C', note:'⚠ Đã ủ 15h12 — quá 10h định mức' },
];

const LINE_C = { L1:'#4a6b35', L2:'#a56043', L3:'#c89838', L4:'#4a6878' };
const NOW_MIN = 912; // 15:12

function minToHms(m) {
  const h = Math.floor(Math.abs(m)/60), mm = Math.abs(m)%60;
  return `${h}h${String(mm).padStart(2,'0')}m`;
}

// ── WIP Card ──────────────────────────────────
function WipCard({ card, onClick, selected }) {
  const elapsed = NOW_MIN - card.startedAt;
  const remaining = card.totalMin - elapsed;
  const pct = Math.min((elapsed / card.totalMin) * 100, 100);
  const isOverdue = remaining < 0;
  const isWarning = remaining < 60 && remaining >= 0;
  const lc = LINE_C[card.line];
  const timerColor = isOverdue ? '#a56043' : isWarning ? '#c89838' : '#4a6b35';
  const colConfig = WIP_COLS.find(c => c.id === card.col);

  return (
    <div onClick={onClick} style={{
      padding:'14px', borderRadius:14,
      background: selected ? `${lc}18` : 'linear-gradient(135deg, rgba(255,255,255,0.65), rgba(255,250,235,0.4))',
      backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
      border: selected ? `2px solid ${lc}` : card.note ? `1.5px solid ${timerColor}60` : '1px solid rgba(255,255,255,0.75)',
      boxShadow:'0 4px 16px rgba(90,70,30,0.08)',
      cursor:'pointer', marginBottom:8,
    }}>
      {/* Header */}
      <div style={{display:'flex', alignItems:'flex-start', gap:8, marginBottom:10}}>
        <div style={{width:32, height:32, borderRadius:9, background:lc, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:800, flexShrink:0}}>{card.line}</div>
        <div style={{flex:1}}>
          <div style={{fontSize:11.5, fontWeight:700, color:'#2d2a1e', lineHeight:1.2}}>{card.sp}</div>
          <div style={{fontSize:9.5, color:'rgba(45,42,30,0.55)', fontFamily:'monospace'}}>{card.mo} · {card.qty}</div>
        </div>
        {card.note && <span style={{fontSize:8, padding:'1px 5px', borderRadius:3, background:`${timerColor}22`, color:timerColor, fontWeight:700, flexShrink:0}}>!</span>}
      </div>

      {/* Timer */}
      <div style={{textAlign:'center', marginBottom:10}}>
        <div style={{fontSize:9, color:'rgba(45,42,30,0.45)', fontWeight:700, textTransform:'uppercase', letterSpacing:0.5, marginBottom:2}}>
          {isOverdue ? '⏰ Quá hạn' : isWarning ? '⚠ Sắp xong' : '⏳ Còn lại'}
        </div>
        <div style={{fontSize:28, fontWeight:800, color:timerColor, letterSpacing:'-0.03em', lineHeight:1}}>
          {isOverdue ? '+'+minToHms(-remaining) : minToHms(remaining)}
        </div>
        <div style={{fontSize:9.5, color:'rgba(45,42,30,0.4)', marginTop:2}}>
          Đã chạy {minToHms(elapsed)} / {minToHms(card.totalMin)}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{height:6, borderRadius:3, background:'rgba(45,42,30,0.08)', overflow:'hidden', marginBottom:8}}>
        <div style={{width:Math.min(pct,100)+'%', height:'100%', background:isOverdue?'#a56043':isWarning?'#c89838':lc, borderRadius:3, transition:'width 0.3s'}}/>
      </div>

      {/* Machine + temp */}
      <div style={{display:'flex', justifyContent:'space-between', fontSize:9.5, color:'rgba(45,42,30,0.55)'}}>
        <span>📍 {card.machine}</span>
        {card.temp !== '—' && <span style={{fontFamily:'monospace', color: card.note?'#a56043':'rgba(45,42,30,0.55)', fontWeight:card.note?700:400}}>{card.temp}</span>}
      </div>

      {card.note && <div style={{marginTop:6, fontSize:9.5, color:'#a56043', fontWeight:600, lineHeight:1.4}}>{card.note}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════
// ARTBOARD 1 — KANBAN BOARD
// ═══════════════════════════════════════════════
function WipKanban() {
  const [sel, setSel] = React.useState(null);
  const [tick, setTick] = React.useState(0);

  // Simulate timer ticking
  React.useEffect(() => {
    const t = setInterval(() => setTick(n => n+1), 10000);
    return () => clearInterval(t);
  }, []);

  const selCard = WIP_CARDS.find(c => c.id === sel);

  return (
    <V3Shell label="15 WIP Kanban">
      <SxMiniSide active={2}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>

        {/* Topbar */}
        <div style={{padding:'10px 20px', display:'flex', alignItems:'center', gap:12, background:'rgba(255,252,245,0.5)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12, color:'rgba(45,42,30,0.65)'}}>Sản xuất <span style={{color:'rgba(45,42,30,0.45)', margin:'0 6px'}}>/</span><span style={{color:'#2d2a1e', fontWeight:600}}>Tồn bán thành phẩm (WIP)</span></div>
          <div style={{flex:1}}/>
          {/* Live indicator */}
          <div style={{display:'flex', alignItems:'center', gap:6, fontSize:10.5, color:'#4a6b35', fontWeight:600}}>
            <span style={{width:7, height:7, borderRadius:'50%', background:'#4a6b35', animation:'pulse 2s infinite', display:'inline-block'}}/>
            LIVE · 15:12
          </div>
          <button style={{padding:'8px 14px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:'#2d2a1e'}}>+ Thêm WIP thủ công</button>
        </div>

        {/* KPI strip */}
        <div style={{display:'flex', gap:10, padding:'10px 20px', borderBottom:'1px solid rgba(255,255,255,0.7)', background:'rgba(255,252,245,0.3)'}}>
          {[
            {l:'WIP đang xử lý', v:'9', c:'#2d2a1e'},
            {l:'Sẵn sàng đóng gói', v:'2', c:'#4a6b35'},
            {l:'Quá định mức', v:'1', c:'#a56043'},
            {l:'Cảnh báo CCP', v:'1', c:'#c89838'},
            {l:'Tổng khối lượng', v:'5,100 L/kg', c:'#2d2a1e'},
          ].map((k,i) => (
            <div key={i} style={{display:'flex', alignItems:'center', gap:8, padding:'6px 14px', borderRadius:9, background:'linear-gradient(135deg,rgba(255,255,255,0.6),rgba(255,250,235,0.3))', border:'1px solid rgba(255,255,255,0.75)', flex:1}}>
              <div>
                <div style={{fontSize:9, color:'rgba(45,42,30,0.45)', fontWeight:700, textTransform:'uppercase', letterSpacing:0.4}}>{k.l}</div>
                <div style={{fontSize:18, fontWeight:800, color:k.c, letterSpacing:'-0.02em'}}>{k.v}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Kanban */}
        <div style={{flex:1, display:'flex', gap:0, minHeight:0, overflow:'hidden'}}>
          {WIP_COLS.map((col, ci) => {
            const cards = WIP_CARDS.filter(c => c.col === col.id);
            const isReady = col.id === 'ready';
            return (
              <div key={col.id} style={{flex:1, display:'flex', flexDirection:'column', borderRight:ci<WIP_COLS.length-1?'1px solid rgba(255,255,255,0.7)':'none', background:isReady?`${col.color}08`:'transparent'}}>
                {/* Column header */}
                <div style={{padding:'12px 14px', borderBottom:'1px solid rgba(255,255,255,0.7)', background:isReady?`${col.color}12`:'rgba(255,252,245,0.3)'}}>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div style={{fontSize:13, fontWeight:700, color:col.color}}>{col.label}</div>
                    <div style={{width:22, height:22, borderRadius:'50%', background:`${col.color}22`, color:col.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700}}>{cards.length}</div>
                  </div>
                  <div style={{fontSize:10, color:'rgba(45,42,30,0.5)', marginTop:2}}>{col.sub}</div>
                </div>

                {/* Cards */}
                <div style={{flex:1, padding:'10px', overflow:'auto'}}>
                  {cards.map(card => (
                    <WipCard key={card.id} card={card} selected={sel===card.id} onClick={()=>setSel(sel===card.id?null:card.id)}/>
                  ))}
                  {cards.length === 0 && (
                    <div style={{padding:'24px 0', textAlign:'center', color:'rgba(45,42,30,0.25)', fontSize:11}}>Không có WIP</div>
                  )}
                  {isReady && cards.length > 0 && (
                    <button style={{width:'100%', padding:'10px', borderRadius:10, background:`${col.color}18`, border:`1px dashed ${col.color}60`, color:col.color, fontSize:11.5, fontWeight:700, cursor:'pointer', fontFamily:'inherit', marginTop:4}}>
                      ▶ Chuyển tất cả sang Đóng gói
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Detail panel */}
          {selCard && (
            <div style={{width:300, flexShrink:0, background:'rgba(255,252,245,0.5)', backdropFilter:'blur(24px)', borderLeft:'1px solid rgba(255,255,255,0.85)', padding:16, overflow:'auto', display:'flex', flexDirection:'column', gap:12}}>
              <div style={{fontSize:10, fontWeight:700, color:'rgba(45,42,30,0.45)', textTransform:'uppercase', letterSpacing:0.5}}>Chi tiết WIP</div>

              {/* Timer hero */}
              {(() => {
                const elapsed = NOW_MIN - selCard.startedAt;
                const remaining = selCard.totalMin - elapsed;
                const isOverdue = remaining < 0;
                const pct = Math.min((elapsed / selCard.totalMin) * 100, 100);
                const tc = isOverdue ? '#a56043' : remaining<60 ? '#c89838' : '#4a6b35';
                return (
                  <div style={{padding:16, borderRadius:14, background:`linear-gradient(135deg,${tc}25,${tc}08)`, border:`1px solid ${tc}40`, textAlign:'center'}}>
                    <div style={{fontSize:10, color:tc, fontWeight:700, textTransform:'uppercase', letterSpacing:0.5}}>{isOverdue?'⏰ Quá hạn':'⏳ Còn lại'}</div>
                    <div style={{fontSize:42, fontWeight:900, color:tc, letterSpacing:'-0.04em', lineHeight:1.1, marginTop:4}}>
                      {isOverdue?'+':''}{minToHms(Math.abs(remaining))}
                    </div>
                    <div style={{height:8, borderRadius:4, background:'rgba(45,42,30,0.1)', overflow:'hidden', margin:'10px 0 6px'}}>
                      <div style={{width:pct+'%', height:'100%', background:tc, borderRadius:4}}/>
                    </div>
                    <div style={{fontSize:10, color:'rgba(45,42,30,0.5)'}}>{pct.toFixed(0)}% · {minToHms(elapsed)} / {minToHms(selCard.totalMin)}</div>
                  </div>
                );
              })()}

              {/* Info */}
              <div style={{background:'linear-gradient(135deg,rgba(255,255,255,0.55),rgba(255,250,235,0.3))', backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.7)', borderRadius:12, padding:12}}>
                {[
                  ['Sản phẩm', selCard.sp],
                  ['Lệnh SX', selCard.mo],
                  ['Số lượng', selCard.qty],
                  ['Máy / bồn', selCard.machine],
                  ['Nhiệt độ', selCard.temp],
                  ['Line', selCard.line],
                ].map(([l,v]) => (
                  <div key={l} style={{display:'flex', justifyContent:'space-between', padding:'5px 0', fontSize:10.5, borderBottom:'1px dashed rgba(45,42,30,0.06)'}}>
                    <span style={{color:'rgba(45,42,30,0.55)'}}>{l}</span>
                    <span style={{color:'#2d2a1e', fontWeight:600}}>{v}</span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div style={{display:'flex', flexDirection:'column', gap:6}}>
                {selCard.col !== 'ready' && (
                  <button style={{padding:'10px', borderRadius:10, background:'#4a6b35', border:'none', color:'#fff', fontSize:11.5, fontWeight:700, cursor:'pointer', fontFamily:'inherit'}}>▶ Chuyển sang bước tiếp</button>
                )}
                {selCard.col === 'ready' && (
                  <button style={{padding:'10px', borderRadius:10, background:'#4a6b35', border:'none', color:'#fff', fontSize:11.5, fontWeight:700, cursor:'pointer', fontFamily:'inherit'}}>📦 Chuyển sang Đóng gói</button>
                )}
                <button style={{padding:'8px', borderRadius:10, background:'rgba(165,96,67,0.12)', border:'1px solid #a5604340', color:'#a56043', fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>⚠ Báo cáo vấn đề</button>
                <button style={{padding:'8px', borderRadius:10, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', color:'#2d2a1e', fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>📋 Xem lịch sử di chuyển</button>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
    </V3Shell>
  );
}

window.WipKanban = WipKanban;
