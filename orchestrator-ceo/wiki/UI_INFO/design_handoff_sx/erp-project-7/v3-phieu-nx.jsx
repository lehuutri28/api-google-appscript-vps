// Màn 16 — Phiếu nhập/xuất SX
// Artboard 1: Danh sách phiếu + form tạo phiếu xuất NVL
// Artboard 2: Preview phiếu in (PDF-like)

const PX_TYPES = {
  xuat_nvl: { label: 'Xuất NVL', color: '#a56043', icon: '📤' },
  nhap_tp:  { label: 'Nhập TP',  color: '#4a6b35', icon: '📥' },
  tra_nvl:  { label: 'Trả NVL',  color: '#4a6878', icon: '↩' },
};
const PX_STATUS = {
  draft:    { label: 'Nháp',        color: 'rgba(45,42,30,0.4)' },
  pending:  { label: 'Chờ duyệt',   color: '#c89838' },
  approved: { label: '✓ Đã duyệt',  color: '#4a6b35' },
  rejected: { label: '✕ Từ chối',   color: '#a56043' },
};

const PX_LIST = [
  { id:'PX-2604-018', type:'xuat_nvl', mo:'MO-018', date:'24/04', by:'Ng.V.Hùng', status:'approved', items:7, note:null },
  { id:'PX-2604-019', type:'xuat_nvl', mo:'MO-020', date:'24/04', by:'Ph.T.Hoa',  status:'pending',  items:5, note:null },
  { id:'PN-2604-012', type:'nhap_tp',  mo:'MO-019', date:'23/04', by:'Lê T.Hà',   status:'approved', items:1, note:null },
  { id:'PT-2604-004', type:'tra_nvl',  mo:'MO-016', date:'22/04', by:'Tr.T.Mai',  status:'approved', items:3, note:'Trả 18L hương dâu dư' },
  { id:'PX-2604-017', type:'xuat_nvl', mo:'MO-023', date:'22/04', by:'Ng.V.Hùng', status:'approved', items:4, note:null },
  { id:'PX-2604-016', type:'xuat_nvl', mo:'MO-028', date:'21/04', by:'Đ.M.Tuấn',  status:'approved', items:6, note:null },
  { id:'PN-2604-011', type:'nhap_tp',  mo:'MO-023', date:'21/04', by:'Lê T.Hà',   status:'rejected', items:1, note:'QC chưa release lô' },
];

// Form items for MO-020 (Syrup dâu 750ml, 300L)
const FORM_ITEMS = [
  { code:'RM-***-2', name:'Đường cát trắng', plan:135, actual:135, unit:'kg', lot:'SBT-2403', ok:true },
  { code:'RM-***-1', name:'Nước RO', plan:135, actual:135, unit:'L', lot:'—', ok:true },
  { code:'RM-***-8', name:'Hương dâu tự nhiên', plan:3.6, actual:3.6, unit:'L', lot:'DA-2601', ok:true },
  { code:'RM-***-9', name:'Acid citric', plan:0.9, actual:0.9, unit:'kg', lot:'EN-2502', ok:true },
  { code:'RM-***-14', name:'Kali sorbat E202', plan:0.09, actual:0.08, unit:'kg', lot:'CE-2512', ok:false },
];

// ═══════════════════════════════════════════════
// ARTBOARD 1 — LIST + FORM
// ═══════════════════════════════════════════════
function PxList() {
  const [sel, setSel] = React.useState('PX-2604-019');
  const [tab, setTab] = React.useState('form'); // 'detail' | 'form'
  const cur = PX_LIST.find(p => p.id === sel);

  return (
    <V3Shell label="16 Phiếu nx · List">
      <SxMiniSide active={3}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>

        {/* Topbar */}
        <div style={{padding:'10px 20px', display:'flex', alignItems:'center', gap:12, background:'rgba(255,252,245,0.5)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12, color:V3.INK_SOFT}}>Sản xuất <span style={{color:V3.INK_MUTE, margin:'0 6px'}}>/</span><span style={{color:V3.INK, fontWeight:600}}>Phiếu nhập/xuất SX</span></div>
          <div style={{flex:1}}/>
          {/* Type filter */}
          <div style={{display:'flex', gap:4}}>
            {['Tất cả','Xuất NVL','Nhập TP','Trả NVL'].map((v,i)=>(
              <button key={v} style={{padding:'5px 10px', borderRadius:7, background:i===0?V3.TEA_DK:'rgba(255,255,255,0.6)', color:i===0?V3.CREAM:V3.INK, border:'1px solid rgba(255,255,255,0.85)', fontSize:10.5, cursor:'pointer', fontFamily:'inherit', fontWeight:500}}>{v}</button>
            ))}
          </div>
          <button style={{padding:'8px 14px', borderRadius:9, background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Tạo phiếu mới</button>
        </div>

        <div style={{flex:1, display:'flex', minHeight:0}}>
          {/* Left: list */}
          <div style={{width:300, flexShrink:0, borderRight:'1px solid rgba(255,255,255,0.85)', overflow:'auto', padding:'12px 10px', display:'flex', flexDirection:'column', gap:5}}>
            {PX_LIST.map(p => {
              const tc = PX_TYPES[p.type];
              const sc = PX_STATUS[p.status];
              const isSel = sel === p.id;
              return (
                <div key={p.id} onClick={()=>setSel(p.id)}
                  style={{padding:'10px 12px', borderRadius:11, cursor:'pointer', background:isSel?`${tc.color}12`:'rgba(255,255,255,0.4)', border:`1.5px solid ${isSel?tc.color+'50':'rgba(255,255,255,0.7)'}`, borderLeft:`3px solid ${tc.color}`}}>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4}}>
                    <span style={{fontSize:10.5, fontFamily:'monospace', fontWeight:700, color:V3.INK}}>{p.id}</span>
                    <span style={{fontSize:9, padding:'1px 6px', borderRadius:4, background:`${sc.color}18`, color:sc.color, fontWeight:700}}>{sc.label}</span>
                  </div>
                  <div style={{display:'flex', justifyContent:'space-between', fontSize:10.5}}>
                    <span style={{color:tc.color, fontWeight:600}}>{tc.icon} {tc.label}</span>
                    <span style={{color:V3.INK_SOFT, fontFamily:'monospace'}}>{p.date}/04</span>
                  </div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:3}}>MO: <b style={{color:V3.INK}}>{p.mo}</b> · {p.by} · {p.items} dòng</div>
                  {p.note && <div style={{fontSize:9.5, color:V3.INK_MUTE, marginTop:2, fontStyle:'italic'}}>{p.note}</div>}
                </div>
              );
            })}
          </div>

          {/* Right: form / detail */}
          <div style={{flex:1, display:'flex', flexDirection:'column', overflow:'hidden'}}>
            {cur && (
              <>
                {/* Tab bar */}
                <div style={{display:'flex', gap:0, padding:'0 20px', borderBottom:'1px solid rgba(255,255,255,0.7)', background:'rgba(255,252,245,0.3)'}}>
                  {[['form','📝 Nội dung phiếu'],['approve','✓ Duyệt & xác nhận']].map(([k,l])=>(
                    <button key={k} onClick={()=>setTab(k)} style={{padding:'11px 16px', background:'none', border:'none', borderBottom:tab===k?`2px solid ${V3.TEA_DK}`:'2px solid transparent', color:tab===k?V3.TEA_DK:V3.INK_SOFT, fontSize:11.5, fontWeight:tab===k?700:400, cursor:'pointer', fontFamily:'inherit', marginBottom:-1}}>{l}</button>
                  ))}
                  <div style={{flex:1}}/>
                  <div style={{display:'flex', alignItems:'center', gap:8, padding:'8px 0'}}>
                    <span style={{fontSize:10, color:PX_STATUS[cur.status].color, fontWeight:700, padding:'3px 9px', borderRadius:5, background:`${PX_STATUS[cur.status].color}15`}}>{PX_STATUS[cur.status].label}</span>
                    <button style={{padding:'7px 12px', borderRadius:8, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>🖨 In phiếu</button>
                  </div>
                </div>

                <div style={{flex:1, padding:'16px 20px', overflow:'auto', display:'flex', flexDirection:'column', gap:14}}>
                  {/* Phiếu header */}
                  <div style={{padding:'14px 16px', borderRadius:14, ...V3.glass, display:'flex', gap:14, alignItems:'center'}}>
                    <div style={{width:52, height:52, borderRadius:13, background:`linear-gradient(135deg,${PX_TYPES[cur.type].color}80,${PX_TYPES[cur.type].color})`, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22}}>{PX_TYPES[cur.type].icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', letterSpacing:0.4}}>Phiếu {PX_TYPES[cur.type].label}</div>
                      <div style={{fontSize:20, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em', fontFamily:'monospace'}}>{cur.id}</div>
                      <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:2}}>Lệnh SX: <b>{cur.mo}</b> · Ngày: {cur.date}/04/2026 · Người tạo: {cur.by}</div>
                    </div>
                    <div style={{textAlign:'right', fontSize:11, color:V3.INK_SOFT}}>
                      <div>Kho trưởng duyệt</div>
                      <div style={{fontSize:13, fontWeight:700, color:cur.status==='approved'?V3.TEA_DK:V3.INK_MUTE}}>{cur.status==='approved'?'Lê T.Hà ✓':'Chờ duyệt'}</div>
                    </div>
                  </div>

                  {tab==='form' && (
                    <>
                      {/* Items table */}
                      <div style={{...V3.glass, borderRadius:12}}>
                        <div style={{display:'grid', gridTemplateColumns:'100px 1.8fr 90px 90px 80px 100px 60px', gap:8, padding:'10px 14px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', letterSpacing:0.4, borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                          <div>Mã NVL</div><div>Tên nguyên vật liệu</div><div style={{textAlign:'right'}}>KH xuất</div><div style={{textAlign:'right'}}>Thực xuất</div><div>Đơn vị</div><div>Lô xuất</div><div style={{textAlign:'center'}}>OK</div>
                        </div>
                        {FORM_ITEMS.map((r,i)=>(
                          <div key={i} style={{display:'grid', gridTemplateColumns:'100px 1.8fr 90px 90px 80px 100px 60px', gap:8, padding:'11px 14px', alignItems:'center', borderBottom:i<FORM_ITEMS.length-1?'1px dashed rgba(45,42,30,0.06)':'none', background:!r.ok?`${V3.CLAY_DK}05`:'transparent'}}>
                            <div style={{fontSize:10.5, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{r.code}</div>
                            <div style={{fontSize:11.5, color:V3.INK, fontWeight:500}}>{r.name} <span style={{fontSize:8.5, color:V3.INK_MUTE}}>🔒</span></div>
                            <div style={{textAlign:'right', fontSize:11, color:V3.INK_SOFT, fontVariantNumeric:'tabular-nums'}}>{r.plan}</div>
                            <div style={{textAlign:'right', fontSize:12, color:r.ok?V3.INK:V3.CLAY_DK, fontWeight:700, fontVariantNumeric:'tabular-nums'}}>{r.actual}</div>
                            <div style={{fontSize:11, color:V3.INK_SOFT}}>{r.unit}</div>
                            <div style={{fontSize:10, fontFamily:'monospace', color:V3.INK_SOFT}}>{r.lot}</div>
                            <div style={{textAlign:'center', fontSize:15, color:r.ok?V3.TEA_DK:V3.CLAY_DK}}>{r.ok?'✓':'✕'}</div>
                          </div>
                        ))}
                        <div style={{padding:'10px 14px', borderTop:'1px solid rgba(45,42,30,0.08)', display:'flex', justifyContent:'flex-end', gap:8}}>
                          <button style={{padding:'6px 14px', borderRadius:8, background:`${V3.TEA}18`, border:`1px dashed ${V3.TEA_DK}`, color:V3.TEA_DK, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Thêm dòng</button>
                        </div>
                      </div>

                      {/* Warning */}
                      {FORM_ITEMS.some(r=>!r.ok) && (
                        <div style={{padding:'10px 14px', borderRadius:10, background:`${V3.CLAY_DK}12`, border:`1px solid ${V3.CLAY_DK}30`, fontSize:11, color:V3.INK}}>
                          <b style={{color:V3.CLAY_DK}}>⚠ E202 thiếu 0.01kg</b> — Kho chỉ còn 0.08kg (kế hoạch 0.09kg). Tiếp tục xuất với số lượng thực tế, hoặc tạm hoãn lệnh.
                        </div>
                      )}
                    </>
                  )}

                  {tab==='approve' && (
                    <div style={{display:'flex', flexDirection:'column', gap:12}}>
                      {/* Approval flow */}
                      <div style={{...V3.glass, borderRadius:12, padding:14}}>
                        <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:12}}>🔐 Quy trình duyệt 2 bước</div>
                        {[
                          {step:1, role:'Tổ trưởng SX', who:'Ng.V.Hùng', action:'Xác nhận đã nhận NVL', status:'done', time:'24/04 06:05'},
                          {step:2, role:'Kho trưởng', who:'Lê T.Hà', action:'Xác nhận đã xuất kho', status:'pending', time:'—'},
                        ].map((s,i)=>(
                          <div key={i} style={{display:'flex', gap:12, padding:'10px 0', borderBottom:i===0?'1px dashed rgba(45,42,30,0.08)':'none'}}>
                            <div style={{width:32, height:32, borderRadius:'50%', background:s.status==='done'?V3.TEA_DK:'rgba(45,42,30,0.1)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, flexShrink:0}}>{s.status==='done'?'✓':s.step}</div>
                            <div style={{flex:1}}>
                              <div style={{fontSize:11.5, fontWeight:700, color:V3.INK}}>{s.role}: {s.who}</div>
                              <div style={{fontSize:10.5, color:V3.INK_SOFT}}>{s.action}</div>
                              <div style={{fontSize:10, color:V3.INK_MUTE, fontFamily:'monospace', marginTop:2}}>{s.time}</div>
                            </div>
                            {s.status==='pending' && (
                              <div style={{display:'flex', gap:6, alignItems:'center'}}>
                                <button style={{padding:'7px 12px', borderRadius:8, background:V3.TEA_DK, border:'none', color:'#fff', fontSize:11, fontWeight:700, cursor:'pointer', fontFamily:'inherit'}}>✓ Duyệt</button>
                                <button style={{padding:'7px 12px', borderRadius:8, background:`${V3.CLAY_DK}15`, border:`1px solid ${V3.CLAY_DK}`, color:V3.CLAY_DK, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>✕</button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div style={{padding:12, borderRadius:10, background:`${V3.WARN}10`, fontSize:10.5, color:V3.INK, lineHeight:1.55}}>
                        <b>💡 Sau khi duyệt:</b> Tồn kho NVL sẽ tự động giảm. Phiếu được lock, không thể sửa. Lịch sử xuất kho được ghi vào truy xuất lô {cur.mo}.
                      </div>
                    </div>
                  )}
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
// ARTBOARD 2 — PHIẾU IN (PDF-LIKE PREVIEW)
// ═══════════════════════════════════════════════
function PxPrint() {
  return (
    <V3Shell label="16 Phiếu nx · Print Preview">
      <SxMiniSide active={3}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, background:'rgba(200,195,185,0.3)'}}>

        {/* Topbar */}
        <div style={{padding:'10px 20px', display:'flex', alignItems:'center', gap:12, background:'rgba(255,252,245,0.5)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
          <div style={{fontSize:12, color:V3.INK_SOFT}}>Phiếu nhập/xuất <span style={{color:V3.INK_MUTE, margin:'0 6px'}}>/</span><span style={{color:V3.INK, fontWeight:600}}>Preview phiếu in · PX-2604-018</span></div>
          <div style={{flex:1}}/>
          <button style={{padding:'8px 14px', borderRadius:9, background:V3.TEA_DK, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>🖨 In / Xuất PDF</button>
          <button style={{padding:'8px 12px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>← Quay lại</button>
        </div>

        {/* Paper */}
        <div style={{flex:1, overflow:'auto', padding:'24px', display:'flex', justifyContent:'center'}}>
          <div style={{width:720, background:'#fff', borderRadius:4, boxShadow:'0 8px 40px rgba(0,0,0,0.12)', padding:'36px 40px', fontFamily:"'Inter',sans-serif", color:'#2d2a1e'}}>

            {/* Header */}
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24, paddingBottom:16, borderBottom:'2px solid #4a6b35'}}>
              <div>
                <div style={{fontSize:9, fontWeight:700, color:'#4a6b35', letterSpacing:1.2, textTransform:'uppercase', marginBottom:4}}>PASSION LINK — CÔNG TY TNHH SẢN XUẤT ĐỒ UỐNG</div>
                <div style={{fontSize:22, fontWeight:900, color:'#2d2a1e', letterSpacing:'-0.02em'}}>PHIẾU XUẤT KHO NVL</div>
                <div style={{fontSize:11, color:'rgba(45,42,30,0.6)', marginTop:4}}>Dùng nội bộ — Lưu hành trong công ty</div>
              </div>
              <div style={{textAlign:'right'}}>
                {/* QR placeholder */}
                <div style={{width:70, height:70, background:'#f5efe2', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:6, marginLeft:'auto'}}>
                  <svg viewBox="0 0 30 30" width={60} height={60}>
                    {Array.from({length:49}).map((_,i)=>{
                      const x=(i%7)*4, y=Math.floor(i/7)*4;
                      return (i*11+3)%4!==0 ? <rect key={i} x={x} y={y} width={3.5} height={3.5} fill="#2d2a1e"/> : null;
                    })}
                    <rect x={0} y={0} width={10} height={10} fill="#fff" stroke="#2d2a1e" strokeWidth={1.5}/><rect x={2} y={2} width={6} height={6} fill="#4a6b35"/>
                    <rect x={18} y={0} width={10} height={10} fill="#fff" stroke="#2d2a1e" strokeWidth={1.5}/><rect x={20} y={2} width={6} height={6} fill="#4a6b35"/>
                    <rect x={0} y={18} width={10} height={10} fill="#fff" stroke="#2d2a1e" strokeWidth={1.5}/><rect x={2} y={20} width={6} height={6} fill="#4a6b35"/>
                  </svg>
                </div>
                <div style={{fontSize:10, color:'rgba(45,42,30,0.5)', fontFamily:'monospace'}}>PX-2604-018</div>
              </div>
            </div>

            {/* Info grid */}
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:0, marginBottom:20, border:'1px solid #e0d8c8', borderRadius:6, overflow:'hidden'}}>
              {[
                ['Số phiếu', 'PX-2604-018'], ['Ngày lập', '24/04/2026'],
                ['Lệnh sản xuất', 'MO-018'], ['Ca sản xuất', 'Ca sáng · Tổ A'],
                ['Sản phẩm', 'Syrup đào Piura 1L'], ['Số lượng lệnh', '400L'],
                ['Người lập phiếu', 'Ng.V.Hùng'], ['Kho xuất', 'Kho NVL A · Xưởng A'],
              ].map(([l,v],i)=>(
                <div key={i} style={{padding:'8px 12px', borderBottom:i<6?'1px solid #f0e8d8':'none', borderRight:i%2===0?'1px solid #f0e8d8':'none', background:i%2===0?'#faf8f4':'#fff'}}>
                  <div style={{fontSize:9, fontWeight:700, color:'rgba(45,42,30,0.4)', textTransform:'uppercase', letterSpacing:0.4}}>{l}</div>
                  <div style={{fontSize:12, fontWeight:600, color:'#2d2a1e', marginTop:2}}>{v}</div>
                </div>
              ))}
            </div>

            {/* Items table */}
            <table style={{width:'100%', borderCollapse:'collapse', fontSize:11, marginBottom:20}}>
              <thead>
                <tr style={{background:'#4a6b35', color:'#fff'}}>
                  {['STT','Mã NVL','Tên nguyên vật liệu','ĐVT','KH xuất','Thực xuất','Số lô','Ghi chú'].map(h=>(
                    <th key={h} style={{padding:'8px 10px', textAlign:'left', fontWeight:700, fontSize:10, letterSpacing:0.3}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FORM_ITEMS.map((r,i)=>(
                  <tr key={i} style={{background:i%2===0?'#faf8f4':'#fff', borderBottom:'1px solid #f0e8d8'}}>
                    <td style={{padding:'8px 10px', color:'rgba(45,42,30,0.5)'}}>{i+1}</td>
                    <td style={{padding:'8px 10px', fontFamily:'monospace', fontSize:10, fontWeight:700}}>{r.code}</td>
                    <td style={{padding:'8px 10px', fontWeight:500}}>{r.name}</td>
                    <td style={{padding:'8px 10px', color:'rgba(45,42,30,0.6)'}}>{r.unit}</td>
                    <td style={{padding:'8px 10px', textAlign:'right', fontVariantNumeric:'tabular-nums'}}>{r.plan}</td>
                    <td style={{padding:'8px 10px', textAlign:'right', fontWeight:700, color:r.ok?'#2d2a1e':'#a56043', fontVariantNumeric:'tabular-nums'}}>{r.actual}</td>
                    <td style={{padding:'8px 10px', fontFamily:'monospace', fontSize:10, color:'rgba(45,42,30,0.5)'}}>{r.lot}</td>
                    <td style={{padding:'8px 10px', fontSize:10, color:'rgba(45,42,30,0.5)'}}>{!r.ok?'Thiếu 0.01kg':''}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Signatures */}
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:20, marginTop:24, paddingTop:16, borderTop:'1px solid #e0d8c8'}}>
              {['Người lập phiếu\n(Tổ trưởng SX)','Thủ kho\n(Người xuất)','Kho trưởng\n(Người duyệt)'].map((r,i)=>(
                <div key={i} style={{textAlign:'center'}}>
                  <div style={{fontSize:10, fontWeight:700, color:'#2d2a1e', whiteSpace:'pre-line', marginBottom:40}}>{r}</div>
                  <div style={{height:1, background:'#d0c8b8', marginBottom:6}}/>
                  <div style={{fontSize:10, color:'rgba(45,42,30,0.5)'}}>
                    {i===0?'Ng.V.Hùng':i===1?'Lê T.Hà':'—'}
                  </div>
                </div>
              ))}
            </div>

            <div style={{marginTop:20, paddingTop:12, borderTop:'1px dashed #e0d8c8', fontSize:9, color:'rgba(45,42,30,0.4)', display:'flex', justifyContent:'space-between'}}>
              <span>In lúc: 24/04/2026 06:30 · Passion Link ERP v2.4</span>
              <span>PX-2604-018 · Trang 1/1</span>
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

window.PxList = PxList;
window.PxPrint = PxPrint;
