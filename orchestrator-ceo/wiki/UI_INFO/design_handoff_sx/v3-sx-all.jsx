// V3 — 7 màn còn lại của module Sản xuất (compact multi-screen file)
// 1. Kho NVL bảo mật  2. HACCP  3. MRP  4. Truy xuất lô  5. Giá thành  6. BOM editor  7. CMMS

// =============== Shared mini helpers ===============
const SxTopbar = ({crumb, actions}) => (
  <div style={{padding:'11px 20px', display:'flex', alignItems:'center', gap:12, background:'rgba(255,252,245,0.5)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(255,255,255,0.7)'}}>
    <div style={{fontSize:12, color:V3.INK_SOFT}}>Sản xuất <span style={{color:V3.INK_MUTE, margin:'0 6px'}}>/</span><span style={{color:V3.INK, fontWeight:600}}>{crumb}</span></div>
    <div style={{flex:1}}/>
    {actions}
  </div>
);

const SxMiniSide = ({active}) => (
  <aside style={{width:56, flexShrink:0, padding:'14px 6px', background:'linear-gradient(180deg, rgba(255,252,245,0.78), rgba(245,239,226,0.6))', backdropFilter:'blur(24px)', borderRight:'1px solid rgba(255,255,255,0.8)', display:'flex', flexDirection:'column', gap:6, alignItems:'center'}}>
    <div style={{width:34, height:34, borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, marginBottom:4}}>🏭</div>
    {['▦','⌬','◈','▢','⚐','⚙','₫','▨'].map((ic,i)=>(
      <div key={i} style={{width:36, height:36, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, color:i===active?V3.TEA_DK:V3.INK_SOFT, background:i===active?`${V3.TEA_DK}18`:'transparent', cursor:'pointer'}}>{ic}</div>
    ))}
  </aside>
);

// =============== 1. KHO NVL BẢO MẬT ===============
function V3Warehouse() {
  const [showNcc, setShowNcc] = React.useState(false);
  const nvls = [
    {code:'RM-***-7', n:'Hương đào tự nhiên', cat:'Hương', stock:38, unit:'L', min:20, price:1850000, ncc:'TP NCC Thái — contract #TH-2022-04', lot:'LH-2601', hsd:'06/2027'},
    {code:'RM-***-2', n:'Đường cát trắng Biên Hoà', cat:'Đường', stock:420, unit:'kg', min:200, price:22000, ncc:'Biên Hoà SBT', lot:'SBT-2403', hsd:'03/2027'},
    {code:'RM-***-12', n:'Trà lài khô hạng đặc biệt', cat:'Trà', stock:180, unit:'kg', min:80, price:340000, ncc:'Tân Cương Thái Nguyên · farm A7', lot:'TN-A7-2404', hsd:'04/2028'},
    {code:'RM-***-3', n:'Matcha Uji premium', cat:'Bột', stock:12, unit:'kg', min:20, price:2400000, ncc:'Uji Kyoto · Marukyu-Koyamaen', lot:'UJ-2601', hsd:'12/2026', low:true},
    {code:'RM-***-9', n:'Acid citric monohydrate', cat:'Phụ gia', stock:8.5, unit:'kg', min:5, price:85000, ncc:'Weifang Ensign CN', lot:'EN-2502', hsd:'02/2028'},
    {code:'RM-***-14', n:'Kali sorbat (E202)', cat:'Phụ gia', stock:0.08, unit:'kg', min:1, price:520000, ncc:'Celanese DE', lot:'CE-2512', hsd:'12/2027', low:true, critical:true},
    {code:'RM-***-1', n:'Nước RO đã xử lý', cat:'Nước', stock:9999, unit:'L', min:500, price:1200, ncc:'Hệ thống nội bộ', lot:'—', hsd:'—'},
    {code:'RM-***-21', n:'Hương vải tự nhiên', cat:'Hương', stock:22, unit:'L', min:10, price:2100000, ncc:'IFF US', lot:'IFF-2512', hsd:'12/2027'},
  ];
  const [sel, setSel] = React.useState(0);
  const cur = nvls[sel];

  return (
    <V3Shell label="01 Kho NVL">
      <SxMiniSide active={3}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="Kho NVL bảo mật" actions={
          <>
            <label style={{display:'flex', alignItems:'center', gap:8, padding:'6px 12px', borderRadius:9, background: showNcc?`${V3.CLAY_DK}18`:'rgba(255,255,255,0.6)', border: showNcc?`1px solid ${V3.CLAY_DK}`:'1px solid rgba(255,255,255,0.85)', cursor:'pointer', fontSize:11, color:showNcc?V3.CLAY_DK:V3.INK, fontWeight:600}}>
              <div style={{width:28, height:15, borderRadius:10, background:showNcc?V3.CLAY_DK:'rgba(45,42,30,0.15)', position:'relative'}}>
                <div style={{position:'absolute', top:2, left:showNcc?15:2, width:11, height:11, borderRadius:'50%', background:V3.CREAM}}/>
              </div>
              🔒 Hiển thị NCC (chỉ admin)
              <input type="checkbox" checked={showNcc} onChange={e=>setShowNcc(e.target.checked)} style={{display:'none'}}/>
            </label>
            <button style={{padding:'8px 14px', borderRadius:9, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Nhập kho</button>
          </>
        }/>
        <div style={{flex:1, display:'grid', gridTemplateColumns:'1.4fr 1fr', minHeight:0}}>
          <div style={{padding:'14px 18px', overflow:'auto'}}>
            {/* KPI bar */}
            <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:10, marginBottom:12}}>
              {[
                {l:'NVL đang quản', v:'128', s:'8 loại · 34 mã'},
                {l:'Giá trị tồn', v:'842M', s:'đ · cập nhật 15 phút'},
                {l:'Sắp hết min', v:'4', s:'cần đặt gấp', c:V3.CLAY_DK},
                {l:'HSD gần', v:'7', s:'≤ 3 tháng', c:V3.WARN},
              ].map((k,i)=>(
                <div key={i} style={{padding:'10px 12px', borderRadius:10, ...V3.glass}}>
                  <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase'}}>{k.l}</div>
                  <div style={{fontSize:20, fontWeight:800, color:k.c||V3.INK, letterSpacing:'-0.02em', marginTop:2}}>{k.v}</div>
                  <div style={{fontSize:9.5, color:V3.INK_SOFT}}>{k.s}</div>
                </div>
              ))}
            </div>
            {/* Filter chips */}
            <div style={{display:'flex', gap:5, flexWrap:'wrap', marginBottom:10}}>
              {['Tất cả','Hương','Đường','Trà','Bột','Phụ gia','Nước'].map((c,i)=>(
                <button key={c} style={{padding:'4px 10px', borderRadius:14, background:i===0?V3.TEA_DK:'rgba(255,255,255,0.6)', color:i===0?V3.CREAM:V3.INK, border:'1px solid rgba(255,255,255,0.85)', fontSize:10.5, cursor:'pointer', fontFamily:'inherit', fontWeight:500}}>{c}</button>
              ))}
            </div>
            {/* Table */}
            <div style={{...V3.glass, borderRadius:12}}>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1.6fr 80px 80px 1fr', gap:8, padding:'8px 12px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                <div>Mã</div><div>Tên NVL {showNcc && <span style={{color:V3.CLAY_DK}}>· NCC</span>}</div><div style={{textAlign:'right'}}>Tồn</div><div style={{textAlign:'right'}}>Min</div><div>Lô · HSD</div>
              </div>
              {nvls.map((r,i)=>(
                <div key={i} onClick={()=>setSel(i)} style={{display:'grid', gridTemplateColumns:'1fr 1.6fr 80px 80px 1fr', gap:8, padding:'9px 12px', alignItems:'center', borderBottom:i<nvls.length-1?'1px dashed rgba(45,42,30,0.06)':'none', cursor:'pointer', background:sel===i?`${V3.TEA}10`:'transparent'}}>
                  <div style={{fontSize:10.5, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{r.code} {r.critical && <span style={{color:V3.CLAY_DK}}>★</span>}</div>
                  <div>
                    <div style={{fontSize:11, color:V3.INK, fontWeight:500}}>{r.n}</div>
                    <div style={{fontSize:9.5, color:showNcc?V3.CLAY_DK:V3.INK_MUTE, fontStyle:showNcc?'normal':'italic'}}>{showNcc?r.ncc:'🔒 ẩn theo policy bảo mật'}</div>
                  </div>
                  <div style={{textAlign:'right', fontSize:11, color:r.low?V3.CLAY_DK:V3.INK, fontWeight:r.low?700:500, fontVariantNumeric:'tabular-nums'}}>{r.stock.toLocaleString('vi-VN')} {r.unit}</div>
                  <div style={{textAlign:'right', fontSize:10, color:V3.INK_SOFT, fontVariantNumeric:'tabular-nums'}}>{r.min} {r.unit}</div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, fontFamily:'monospace'}}>{r.lot}<br/><span style={{color:V3.INK_MUTE}}>{r.hsd}</span></div>
                </div>
              ))}
            </div>
          </div>
          {/* detail */}
          <div style={{background:'rgba(255,252,245,0.35)', borderLeft:'1px solid rgba(255,255,255,0.85)', padding:16, overflow:'auto'}}>
            <div style={{fontSize:10.5, fontFamily:'monospace', color:V3.INK_SOFT, fontWeight:700}}>{cur.code}</div>
            <div style={{fontSize:18, fontWeight:700, color:V3.INK, marginTop:2, letterSpacing:'-0.02em'}}>{cur.n}</div>
            <div style={{fontSize:11, color:showNcc?V3.CLAY_DK:V3.INK_MUTE, fontStyle:showNcc?'normal':'italic', marginTop:2}}>{showNcc?<>🏢 NCC: <b>{cur.ncc}</b></>:'🔒 Tên nhà cung cấp đã được ẩn'}</div>

            <div style={{marginTop:14, padding:12, borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}15, ${V3.TEA}03)`, border:`1px solid ${V3.TEA}30`}}>
              <div style={{display:'flex', alignItems:'baseline', gap:6}}>
                <span style={{fontSize:26, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em'}}>{cur.stock}</span>
                <span style={{fontSize:13, color:V3.INK_SOFT}}>{cur.unit}</span>
                {cur.low && <span style={{fontSize:9, padding:'2px 7px', borderRadius:4, background:V3.CLAY_DK, color:V3.CREAM, fontWeight:700, marginLeft:'auto'}}>SẮP HẾT</span>}
              </div>
              <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:4}}>Min: {cur.min} {cur.unit} · Giá trị tồn: <b style={{color:V3.INK}}>{(cur.stock*cur.price/1e6).toFixed(1)}M đ</b></div>
            </div>

            <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginTop:14, marginBottom:6}}>📜 Lịch sử 5 lần nhập gần nhất</div>
            <div style={{...V3.glass, borderRadius:10, padding:10}}>
              {[
                {d:'22/04/2026', q:'+20 L', lot:'LH-2604', who:'Lê T.Hà'},
                {d:'15/04/2026', q:'+15 L', lot:'LH-2603', who:'Lê T.Hà'},
                {d:'28/03/2026', q:'+30 L', lot:'LH-2602', who:'Ng.V.Nam'},
                {d:'10/03/2026', q:'+25 L', lot:'LH-2601', who:'Lê T.Hà'},
              ].map((h,i)=>(
                <div key={i} style={{display:'grid', gridTemplateColumns:'80px 60px 1fr 70px', gap:8, padding:'5px 0', fontSize:10, color:V3.INK_SOFT, borderBottom:i<3?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <div style={{fontFamily:'monospace'}}>{h.d}</div>
                  <div style={{color:V3.TEA_DK, fontWeight:700}}>{h.q}</div>
                  <div style={{fontFamily:'monospace'}}>{h.lot}</div>
                  <div style={{fontSize:9.5}}>{h.who}</div>
                </div>
              ))}
            </div>

            <div style={{marginTop:12, padding:10, borderRadius:10, background:`${V3.WARN}12`, fontSize:10.5, color:V3.INK, lineHeight:1.5}}>
              <b>🔐 Policy bảo mật NCC:</b><br/>
              Chỉ 4 tài khoản (GĐ, PGĐ SX, Kế toán trưởng, Admin hệ thống) xem được tên NCC, giá nhập, hợp đồng.<br/>
              Mọi người khác chỉ thấy mã ẩn (RM-***-N), tồn, HSD.
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// =============== 2. HACCP ===============
function V3Haccp() {
  const ccps = [
    {id:'CCP-1', n:'Nhiệt độ nấu đường', loc:'Nồi #1 Line 1', param:'≥ 90°C / 45 phút', cur:'92°C', ok:true, live:true},
    {id:'CCP-2', n:'pH thành phẩm syrup', loc:'Line 1 sau phối', param:'3.5 – 4.0', cur:'3.8', ok:true},
    {id:'CCP-3', n:'Nhiệt độ ủ trà', loc:'Bồn ủ #2 Line 2', param:'35 – 40°C', cur:'42°C', ok:false, live:true},
    {id:'CCP-4', n:'Độ ẩm phòng sấy trà', loc:'Phòng sấy B', param:'≤ 65%', cur:'58%', ok:true},
    {id:'CCP-5', n:'Tiệt trùng chai rỗng', loc:'Line 4 đóng gói', param:'≥ 85°C / 30s', cur:'88°C', ok:true},
    {id:'CCP-6', n:'Kiểm tra kim loại bột', loc:'Line 3 đóng gói', param:'Detector on', cur:'ON · 0 fault', ok:true},
    {id:'CCP-7', n:'Nhiệt độ kho thành phẩm', loc:'Kho TP', param:'≤ 25°C', cur:'23°C', ok:true},
    {id:'PRP-1', n:'Vệ sinh đầu ca', loc:'Toàn xưởng', param:'Checklist 14 mục', cur:'14/14', ok:true},
  ];
  return (
    <V3Shell label="02 HACCP">
      <SxMiniSide active={4}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="HACCP Checkpoints · giám sát thời gian thực" actions={<button style={{padding:'8px 14px', borderRadius:9, background:V3.TEA_DK, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>📥 Xuất biểu mẫu HACCP</button>}/>
        <div style={{flex:1, padding:'16px 20px', overflow:'auto', display:'flex', flexDirection:'column', gap:14}}>
          {/* Hero: compliance + violations */}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12}}>
            <div style={{padding:18, borderRadius:16, background:`linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})`, color:V3.CREAM}}>
              <div style={{fontSize:10, opacity:0.85, fontWeight:700, letterSpacing:0.6, textTransform:'uppercase'}}>Compliance hôm nay</div>
              <div style={{display:'flex', alignItems:'baseline', gap:6, marginTop:4}}>
                <span style={{fontSize:36, fontWeight:800, letterSpacing:'-0.03em'}}>87.5</span>
                <span style={{fontSize:16, opacity:0.85}}>%</span>
              </div>
              <div style={{fontSize:10.5, opacity:0.9, marginTop:2}}>7/8 điểm đạt · 1 vi phạm đang xử lý</div>
            </div>
            <div style={{...V3.glass, borderRadius:16, padding:14}}>
              <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:8}}>📊 30 ngày qua</div>
              <svg viewBox="0 0 200 80" style={{width:'100%', height:70}}>
                {Array.from({length:30}).map((_,i)=>{
                  const v = 85 + Math.sin(i*0.6)*8 + (i===22?-15:0);
                  return <rect key={i} x={i*6.5} y={80-v*0.7} width={5} height={v*0.7} fill={v<80?V3.CLAY_DK:V3.TEA_DK} opacity={0.85}/>;
                })}
                <line x1={0} y1={80-80*0.7} x2={200} y2={80-80*0.7} stroke={V3.CLAY_DK} strokeDasharray="3 3" strokeWidth={1}/>
              </svg>
              <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:4}}>Trung bình <b style={{color:V3.INK}}>91.2%</b> · thấp nhất 24/04 (68%)</div>
            </div>
            <div style={{...V3.glass, borderRadius:16, padding:14}}>
              <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:8}}>⚠ Vi phạm đang mở</div>
              <div style={{padding:10, borderRadius:8, background:`${V3.CLAY_DK}15`, borderLeft:`3px solid ${V3.CLAY_DK}`}}>
                <div style={{fontSize:10.5, fontWeight:700, color:V3.CLAY_DK}}>CCP-3 · Bồn ủ #2 vượt nhiệt</div>
                <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:2}}>42°C vs chuẩn ≤40°C · phát hiện 15:12 · chưa khắc phục</div>
                <button style={{marginTop:6, padding:'4px 10px', borderRadius:6, background:V3.CLAY_DK, color:V3.CREAM, border:'none', fontSize:9.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Xem CAPA →</button>
              </div>
            </div>
          </div>

          {/* CCPs grid */}
          <div>
            <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>Điểm kiểm soát tới hạn (CCP) — cập nhật live từ sensor</div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10}}>
              {ccps.map((c,i)=>(
                <div key={i} style={{padding:12, borderRadius:12, ...V3.glass, borderLeft:`3px solid ${c.ok?V3.TEA_DK:V3.CLAY_DK}`}}>
                  <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:4}}>
                    <div style={{fontSize:9.5, fontFamily:'monospace', fontWeight:700, color:V3.INK, padding:'2px 6px', borderRadius:4, background:'rgba(45,42,30,0.06)'}}>{c.id}</div>
                    <div style={{fontSize:12, fontWeight:700, color:V3.INK, flex:1}}>{c.n}</div>
                    {c.live && <div style={{display:'flex', alignItems:'center', gap:4, fontSize:9, color:V3.TEA_DK, fontWeight:700}}><span style={{width:6, height:6, borderRadius:'50%', background:V3.TEA, animation:'pulse 2s infinite'}}/>LIVE</div>}
                  </div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, marginBottom:8}}>📍 {c.loc}</div>
                  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
                    <div>
                      <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase'}}>Chuẩn</div>
                      <div style={{fontSize:11, color:V3.INK, fontWeight:600, fontFamily:'monospace'}}>{c.param}</div>
                    </div>
                    <div>
                      <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase'}}>Hiện tại</div>
                      <div style={{fontSize:15, color:c.ok?V3.TEA_DK:V3.CLAY_DK, fontWeight:800, fontFamily:'monospace', letterSpacing:'-0.02em'}}>{c.cur} {c.ok?'✓':'✕'}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
      </div>
    </V3Shell>
  );
}

// =============== 3. MRP ===============
function V3Mrp() {
  const rows = [
    {code:'RM-***-14', n:'Kali sorbat E202', need:12, stock:0.08, onOrder:0, gap:11.92, unit:'kg', leadDays:7, urg:'critical'},
    {code:'RM-***-3', n:'Matcha Uji premium', need:45, stock:12, onOrder:0, gap:33, unit:'kg', leadDays:14, urg:'high'},
    {code:'RM-***-7', n:'Hương đào tự nhiên', need:65, stock:38, onOrder:0, gap:27, unit:'L', leadDays:21, urg:'high'},
    {code:'RM-***-12', n:'Trà lài Tân Cương A7', need:240, stock:180, onOrder:50, gap:10, unit:'kg', leadDays:10, urg:'med'},
    {code:'RM-***-2', n:'Đường Biên Hoà SBT', need:2400, stock:420, onOrder:1500, gap:480, unit:'kg', leadDays:3, urg:'med'},
    {code:'PKG-21', n:'Chai PET 1L + nắp', need:8500, stock:5200, onOrder:0, gap:3300, unit:'chai', leadDays:5, urg:'high'},
  ];
  return (
    <V3Shell label="03 MRP">
      <SxMiniSide active={3}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="MRP · Nhu cầu NVL từ kế hoạch SX 30 ngày" actions={<><button style={{padding:'7px 12px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>⟳ Tính lại MRP</button><button style={{padding:'8px 14px', borderRadius:9, background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>✓ Tạo 6 đơn đặt hàng</button></>}/>
        <div style={{flex:1, padding:'16px 20px', overflow:'auto', display:'flex', flexDirection:'column', gap:14}}>
          <div style={{display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:10}}>
            <div style={{padding:14, borderRadius:14, background:`linear-gradient(135deg, ${V3.CLAY_DK}, ${V3.CLAY})`, color:V3.CREAM}}>
              <div style={{fontSize:10, opacity:0.9, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase'}}>Cần đặt hàng</div>
              <div style={{fontSize:30, fontWeight:800, letterSpacing:'-0.02em', marginTop:2}}>6 NVL · 342M đ</div>
              <div style={{fontSize:10.5, opacity:0.9, marginTop:2}}>Tính từ 28 lệnh SX kế hoạch 30 ngày tới</div>
            </div>
            {[{l:'Gấp (critical)',v:'1',c:V3.CLAY_DK},{l:'Ưu tiên cao',v:'3',c:V3.WARN},{l:'Bình thường',v:'2',c:V3.TEA_DK}].map((k,i)=>(
              <div key={i} style={{padding:12, borderRadius:14, ...V3.glass}}>
                <div style={{fontSize:9.5, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:28, fontWeight:800, color:k.c, letterSpacing:'-0.03em'}}>{k.v}</div>
              </div>
            ))}
          </div>

          <div style={{...V3.glass, borderRadius:14}}>
            <div style={{display:'grid', gridTemplateColumns:'100px 1.5fr 80px 80px 80px 90px 90px 90px 110px', gap:8, padding:'10px 14px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
              <div>Mã</div><div>NVL</div><div style={{textAlign:'right'}}>Cần</div><div style={{textAlign:'right'}}>Tồn</div><div style={{textAlign:'right'}}>Đang về</div><div style={{textAlign:'right'}}>Thiếu</div><div style={{textAlign:'right'}}>Lead</div><div style={{textAlign:'right'}}>Ưu tiên</div><div style={{textAlign:'right'}}>Action</div>
            </div>
            {rows.map((r,i)=>{
              const urgColor = r.urg==='critical'?V3.CLAY_DK:r.urg==='high'?V3.WARN:V3.TEA_DK;
              const urgL = r.urg==='critical'?'GẤP':r.urg==='high'?'Cao':'BT';
              return (
                <div key={i} style={{display:'grid', gridTemplateColumns:'100px 1.5fr 80px 80px 80px 90px 90px 90px 110px', gap:8, padding:'10px 14px', alignItems:'center', borderBottom:i<rows.length-1?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <div style={{fontSize:10.5, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{r.code}</div>
                  <div style={{fontSize:11, color:V3.INK, fontWeight:500}}>{r.n} <span style={{fontSize:9, color:V3.INK_MUTE}}>🔒</span></div>
                  <div style={{textAlign:'right', fontSize:11, color:V3.INK_SOFT, fontVariantNumeric:'tabular-nums'}}>{r.need.toLocaleString()} {r.unit}</div>
                  <div style={{textAlign:'right', fontSize:11, color:V3.INK_SOFT, fontVariantNumeric:'tabular-nums'}}>{r.stock.toLocaleString()}</div>
                  <div style={{textAlign:'right', fontSize:11, color:r.onOrder>0?V3.TEA_DK:V3.INK_MUTE, fontVariantNumeric:'tabular-nums'}}>{r.onOrder.toLocaleString()}</div>
                  <div style={{textAlign:'right', fontSize:12, color:V3.CLAY_DK, fontWeight:700, fontVariantNumeric:'tabular-nums'}}>{r.gap.toLocaleString()}</div>
                  <div style={{textAlign:'right', fontSize:10.5, color:V3.INK_SOFT}}>{r.leadDays} ngày</div>
                  <div style={{textAlign:'right'}}><span style={{padding:'2px 8px', borderRadius:4, background:`${urgColor}22`, color:urgColor, fontSize:9.5, fontWeight:700}}>{urgL}</span></div>
                  <div style={{textAlign:'right'}}><button style={{padding:'4px 10px', borderRadius:6, background:`${V3.TEA_DK}18`, border:`1px solid ${V3.TEA_DK}30`, color:V3.TEA_DK, fontSize:10, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Đặt hàng</button></div>
                </div>
              );
            })}
          </div>

          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>📅 Lịch giao dự kiến (14 ngày)</div>
              {[{d:'26/04',n:'Đường 1500kg · từ NCC A'},{d:'28/04',n:'Chai PET 3300 + nắp'},{d:'30/04',n:'E202 12kg (GẤP · air ship)'},{d:'02/05',n:'Trà lài 60kg'},{d:'08/05',n:'Matcha 33kg (lead 14 ngày)'}].map((x,i)=>(
                <div key={i} style={{display:'grid', gridTemplateColumns:'70px 1fr', gap:10, padding:'6px 0', fontSize:10.5, borderBottom:i<4?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <div style={{color:V3.TEA_DK, fontWeight:700, fontFamily:'monospace'}}>{x.d}</div>
                  <div style={{color:V3.INK}}>{x.n}</div>
                </div>
              ))}
            </div>
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>⚠ Cảnh báo</div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, lineHeight:1.6}}>
                <div style={{padding:'6px 8px', background:`${V3.CLAY_DK}12`, borderLeft:`2px solid ${V3.CLAY_DK}`, marginBottom:5}}>• E202 chỉ còn <b>0.08kg</b> — lệnh MO-025 (thứ 7) sẽ thiếu nếu NCC không giao trước 26/04</div>
                <div style={{padding:'6px 8px', background:`${V3.WARN}12`, borderLeft:`2px solid ${V3.WARN}`, marginBottom:5}}>• Matcha lead 14 ngày — nên đặt ngay để đủ cho lệnh tháng 5</div>
                <div style={{padding:'6px 8px', background:`${V3.TEA}12`, borderLeft:`2px solid ${V3.TEA}`}}>• Đường & chai đang về đúng tiến độ</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// =============== 4. TRUY XUẤT LÔ ===============
function V3Traceability() {
  return (
    <V3Shell label="04 Truy xuất lô">
      <SxMiniSide active={4}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="Truy xuất lô · từ NVL → thành phẩm → khách" actions={
          <div style={{...V3.glass, borderRadius:10, padding:'6px 12px', display:'flex', alignItems:'center', gap:8, minWidth:280}}>
            <span>🔍</span>
            <input value="LOT-SYR-2404-018" readOnly style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:11, fontFamily:'monospace', color:V3.INK}}/>
          </div>
        }/>
        <div style={{flex:1, padding:'16px 20px', overflow:'auto'}}>
          {/* Hero lot */}
          <div style={{padding:18, borderRadius:16, background:`linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})`, color:V3.CREAM, marginBottom:14, display:'flex', gap:18, alignItems:'center'}}>
            <div style={{width:110, height:110, borderRadius:12, background:V3.CREAM, padding:10}}>
              <svg viewBox="0 0 40 40" width="90" height="90">
                {Array.from({length:100}).map((_,i)=>{const x=(i%10)*4, y=Math.floor(i/10)*4; return (i*13+7)%3!==0 ? <rect key={i} x={x} y={y} width={3.6} height={3.6} fill={V3.INK}/> : null;})}
                <rect x={0} y={0} width={12} height={12} fill={V3.CREAM} stroke={V3.INK} strokeWidth={2}/><rect x={3} y={3} width={6} height={6} fill={V3.TEA_DK}/>
                <rect x={28} y={0} width={12} height={12} fill={V3.CREAM} stroke={V3.INK} strokeWidth={2}/><rect x={31} y={3} width={6} height={6} fill={V3.TEA_DK}/>
                <rect x={0} y={28} width={12} height={12} fill={V3.CREAM} stroke={V3.INK} strokeWidth={2}/><rect x={3} y={31} width={6} height={6} fill={V3.TEA_DK}/>
              </svg>
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:10, opacity:0.85, fontWeight:700, letterSpacing:0.6, textTransform:'uppercase'}}>Lô thành phẩm</div>
              <div style={{fontSize:28, fontWeight:800, letterSpacing:'-0.02em', marginTop:2, fontFamily:'monospace'}}>LOT-SYR-2404-018</div>
              <div style={{fontSize:13, marginTop:6}}>Syrup đào Piura 1L · 400 chai · SX 24/04/2026 · HSD 24/04/2028</div>
              <div style={{fontSize:11, opacity:0.9, marginTop:2}}>Công bố 12/2024/VATHCM · Kiểm nghiệm QUATEST 3 · 15/03/2025</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:10, opacity:0.85, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase'}}>Trạng thái</div>
              <div style={{fontSize:14, fontWeight:700, marginTop:2}}>✓ Đã xuất kho</div>
              <div style={{fontSize:10.5, opacity:0.9, marginTop:2}}>→ 3 đại lý · 47 chai tồn kho</div>
            </div>
          </div>

          {/* Chain visualization */}
          <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:10}}>Chuỗi truy xuất</div>
          <div style={{...V3.glass, borderRadius:14, padding:18, position:'relative'}}>
            <div style={{display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:0, position:'relative'}}>
              {[
                {i:'🏭', t:'NVL đầu vào', l:['Đường LH-SBT-2403','Hương đào LH-2601','Trà khô TN-A7-2404','+4 NVL khác'], tag:'7 lô NVL'},
                {i:'⌬', t:'Lệnh SX', l:['MO-2604-018','Line 1 · Tổ A','24/04 · 06:00-16:30','Ng.V.Hùng chỉ đạo'], tag:'10.5 giờ'},
                {i:'⚗', t:'WIP · đóng chai', l:['Lô WIP 2404-018-W1','Line 4 · 14:00','QC pass 2/2 mẫu'], tag:'400L → 400 chai'},
                {i:'📦', t:'Thành phẩm', l:['400 chai · nhập kho TP','QC cuối pass','QR in trên nhãn'], tag:'Xuất 24/04 18:00'},
                {i:'🚚', t:'Đại lý · khách', l:['Đại lý Cần Thơ 200 ch','Đại lý HCM 100 ch','Quán Coffee X 53 ch','Tồn 47 ch'], tag:'353 chai đã xuất'},
              ].map((s,i,arr)=>(
                <div key={i} style={{position:'relative', padding:'0 10px'}}>
                  {i<arr.length-1 && <div style={{position:'absolute', right:-1, top:28, width:2, height:100, background:`linear-gradient(180deg, ${V3.TEA_DK}, transparent)`, zIndex:0}}/>}
                  <div style={{position:'absolute', right:-8, top:22, fontSize:14, color:V3.TEA_DK, zIndex:2}}>→</div>
                  <div style={{width:50, height:50, borderRadius:12, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, marginBottom:8, boxShadow:`0 5px 14px ${V3.TEA}45`}}>{s.i}</div>
                  <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>{s.t}</div>
                  <div style={{fontSize:9.5, color:V3.CLAY_DK, fontWeight:700, marginBottom:6}}>{s.tag}</div>
                  <div style={{fontSize:10, color:V3.INK_SOFT, lineHeight:1.55}}>
                    {s.l.map((ll,j)=><div key={j}>• {ll}</div>)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:14}}>
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>🌡 Thông số QC lô này</div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, fontSize:10.5}}>
                {[{l:'Nhiệt độ nấu',v:'92°C',o:1},{l:'pH',v:'3.8',o:1},{l:'Brix',v:'64°',o:1},{l:'Độ ẩm phòng đóng',v:'58%',o:1},{l:'Kim loại nặng',v:'Đạt',o:1},{l:'Vi sinh',v:'Đạt',o:1}].map((x,i)=>(
                  <div key={i} style={{display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px dashed rgba(45,42,30,0.06)'}}>
                    <span style={{color:V3.INK_SOFT}}>{x.l}</span>
                    <span style={{color:x.o?V3.TEA_DK:V3.CLAY_DK, fontWeight:700, fontFamily:'monospace'}}>{x.v} {x.o?'✓':'✕'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>📱 Trải nghiệm khách cuối</div>
              <div style={{fontSize:10.5, color:V3.INK_SOFT, lineHeight:1.6}}>Khách quét QR trên chai sẽ thấy: tên SP, ngày SX, HSD, số công bố chất lượng, chứng nhận QUATEST, xuất xứ vùng nguyên liệu (ẩn NCC cụ thể).</div>
              <div style={{marginTop:8, padding:10, borderRadius:8, background:`${V3.TEA}12`, fontSize:10, color:V3.INK}}>
                🔒 <b>Bảo mật:</b> khách chỉ thấy "Nguyên liệu đào chọn lọc từ vùng Piura Peru" — không thấy tên NCC cụ thể, không thấy giá.
              </div>
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// =============== 5. GIÁ THÀNH SX ===============
function V3Costing() {
  const mos = [
    {id:'MO-018', p:'Syrup đào 400L', plan:10040000, act:9840000, diff:-2.0, qc:'pass'},
    {id:'MO-017', p:'Bột sữa TV 800g', plan:4800000, act:5120000, diff:+6.7, qc:'pass'},
    {id:'MO-016', p:'Syrup dâu 400L', plan:9800000, act:10150000, diff:+3.6, qc:'hold'},
    {id:'MO-015', p:'Trà lài 120kg', plan:28400000, act:27980000, diff:-1.5, qc:'pass'},
    {id:'MO-014', p:'Bột matcha 2000 gói', plan:18200000, act:18410000, diff:+1.2, qc:'pass'},
  ];
  return (
    <V3Shell label="05 Giá thành SX">
      <SxMiniSide active={6}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="Giá thành SX · định mức vs thực tế" actions={<button style={{padding:'8px 14px', borderRadius:9, background:V3.TEA_DK, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>⟶ Kết chuyển sang Kế toán</button>}/>
        <div style={{flex:1, padding:'16px 20px', overflow:'auto', display:'flex', flexDirection:'column', gap:14}}>
          {/* KPIs */}
          <div style={{display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:10}}>
            <div style={{padding:16, borderRadius:16, background:`linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})`, color:V3.CREAM}}>
              <div style={{fontSize:10, opacity:0.85, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase'}}>Giá thành thực tế tháng 4</div>
              <div style={{fontSize:30, fontWeight:800, letterSpacing:'-0.02em', marginTop:2}}>1.284M đ</div>
              <div style={{fontSize:11, opacity:0.9, marginTop:2}}>vs định mức 1.320M · <b>▼ 2.7%</b> tiết kiệm 36M</div>
            </div>
            {[{l:'NVL',v:'58%',s:'744M'},{l:'Nhân công',v:'22%',s:'283M'},{l:'Khấu hao + điện',v:'20%',s:'257M'}].map((k,i)=>(
              <div key={i} style={{padding:12, borderRadius:14, ...V3.glass}}>
                <div style={{fontSize:9.5, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:24, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em'}}>{k.v}</div>
                <div style={{fontSize:10, color:V3.INK_SOFT}}>{k.s} đ</div>
              </div>
            ))}
          </div>

          {/* MO table */}
          <div style={{...V3.glass, borderRadius:14}}>
            <div style={{display:'flex', alignItems:'center', padding:'10px 14px 0'}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>So sánh định mức vs thực tế · 5 lệnh gần nhất</div>
              <div style={{flex:1}}/>
              <a style={{fontSize:10.5, color:V3.TEA_DK, fontWeight:600}}>Xem đầy đủ →</a>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'100px 2fr 140px 140px 1fr 80px', gap:8, padding:'10px 14px 6px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', letterSpacing:0.4, borderBottom:'1px solid rgba(45,42,30,0.08)', marginTop:8}}>
              <div>Lệnh</div><div>Sản phẩm</div><div style={{textAlign:'right'}}>Định mức</div><div style={{textAlign:'right'}}>Thực tế</div><div>Chênh lệch</div><div style={{textAlign:'right'}}>QC</div>
            </div>
            {mos.map((m,i)=>{
              const up = m.diff>0;
              return (
                <div key={i} style={{display:'grid', gridTemplateColumns:'100px 2fr 140px 140px 1fr 80px', gap:8, padding:'10px 14px', alignItems:'center', borderBottom:i<mos.length-1?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <div style={{fontSize:11, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{m.id}</div>
                  <div style={{fontSize:11.5, color:V3.INK}}>{m.p}</div>
                  <div style={{textAlign:'right', fontSize:11, color:V3.INK_SOFT, fontVariantNumeric:'tabular-nums'}}>{m.plan.toLocaleString('vi-VN')}đ</div>
                  <div style={{textAlign:'right', fontSize:11.5, color:V3.INK, fontWeight:700, fontVariantNumeric:'tabular-nums'}}>{m.act.toLocaleString('vi-VN')}đ</div>
                  <div style={{display:'flex', alignItems:'center', gap:6}}>
                    <div style={{flex:1, height:5, borderRadius:3, background:'rgba(45,42,30,0.06)', overflow:'hidden', position:'relative'}}>
                      <div style={{position:'absolute', left:'50%', top:0, bottom:0, width: Math.min(Math.abs(m.diff)*6, 50)+'%', background: up?V3.CLAY_DK:V3.TEA_DK, borderRadius:3, transform: up?'none':'translateX(-100%)', transformOrigin:'right'}}/>
                      <div style={{position:'absolute', left:'50%', top:-2, bottom:-2, width:1, background:V3.INK_MUTE}}/>
                    </div>
                    <span style={{fontSize:10.5, color: up?V3.CLAY_DK:V3.TEA_DK, fontWeight:700, minWidth:48, textAlign:'right', fontFamily:'monospace'}}>{up?'+':''}{m.diff}%</span>
                  </div>
                  <div style={{textAlign:'right'}}><span style={{fontSize:9.5, padding:'2px 7px', borderRadius:4, background: m.qc==='pass'?`${V3.TEA}20`:`${V3.CLAY}20`, color:m.qc==='pass'?V3.TEA_DK:V3.CLAY_DK, fontWeight:700}}>{m.qc==='pass'?'✓ Đạt':'⚠ Giữ'}</span></div>
                </div>
              );
            })}
          </div>

          {/* Variance breakdown */}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>📊 Phân tích biến động</div>
              {[{l:'NVL giá tăng',v:'+18M',c:V3.CLAY_DK,d:'Hương đào +8%, matcha +12%'},{l:'Hao hụt giảm',v:'−12M',c:V3.TEA_DK,d:'2.4% vs định mức 3%'},{l:'Năng suất tăng',v:'−22M',c:V3.TEA_DK,d:'OEE 84% vs 78% tháng trước'},{l:'Điện tăng',v:'+5M',c:V3.WARN,d:'Bồn ủ #2 hoạt động thêm'}].map((r,i)=>(
                <div key={i} style={{display:'grid', gridTemplateColumns:'1.4fr 80px 1fr', gap:10, padding:'6px 0', fontSize:10.5, borderBottom:i<3?'1px dashed rgba(45,42,30,0.06)':'none', alignItems:'center'}}>
                  <div style={{color:V3.INK, fontWeight:600}}>{r.l}</div>
                  <div style={{textAlign:'right', color:r.c, fontWeight:700, fontFamily:'monospace'}}>{r.v}</div>
                  <div style={{color:V3.INK_MUTE, fontSize:10}}>{r.d}</div>
                </div>
              ))}
            </div>
            <div style={{...V3.glass, borderRadius:12, padding:14}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:8}}>💰 Giá thành đơn vị theo SP</div>
              {[{n:'Syrup đào 1L',v:'24.600đ/L',bench:'25.100đ'},{n:'Trà lài 100g',v:'233.000đ/kg',bench:'238.000đ'},{n:'Bột matcha 20g',v:'9.200đ/gói',bench:'9.500đ'},{n:'Bột sữa 500g',v:'6.400đ/gói',bench:'6.000đ',over:true}].map((x,i)=>(
                <div key={i} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 0', fontSize:10.5, borderBottom:i<3?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                  <div>
                    <div style={{color:V3.INK, fontWeight:600}}>{x.n}</div>
                    <div style={{color:V3.INK_MUTE, fontSize:9}}>Chuẩn {x.bench}</div>
                  </div>
                  <div style={{fontSize:13, fontWeight:700, color: x.over?V3.CLAY_DK:V3.TEA_DK, fontFamily:'monospace'}}>{x.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// =============== 6. BOM EDITOR ===============
function V3BomEditor() {
  return (
    <V3Shell label="06 BOM editor">
      <SxMiniSide active={2}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="Công thức (BOM) · Syrup đào Piura · v3.2" actions={<><button style={{padding:'7px 12px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>📜 Lịch sử 12 phiên bản</button><button style={{padding:'8px 14px', borderRadius:9, background:V3.TEA_DK, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>💾 Lưu v3.3 nháp</button></>}/>
        <div style={{flex:1, display:'grid', gridTemplateColumns:'1fr 340px', minHeight:0}}>
          <div style={{padding:'14px 18px', overflow:'auto', display:'flex', flexDirection:'column', gap:12}}>
            <div style={{padding:'12px 14px', borderRadius:12, ...V3.glass, display:'flex', gap:16, alignItems:'center'}}>
              <div style={{width:52, height:52, borderRadius:12, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22}}>◈</div>
              <div style={{flex:1}}>
                <div style={{fontSize:16, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em'}}>Syrup đào Piura 1L</div>
                <div style={{fontSize:10.5, color:V3.INK_SOFT}}>Mã SP <b style={{fontFamily:'monospace'}}>SYR-DAO-1L</b> · Công thức v3.2 · tạo 12/03/2026 · Ph.M.Khang (R&D)</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontSize:9, color:V3.INK_MUTE, textTransform:'uppercase', fontWeight:700}}>Mẻ chuẩn</div>
                <div style={{fontSize:18, fontWeight:800, color:V3.INK}}>400 L</div>
              </div>
            </div>

            <div style={{display:'flex', gap:6}}>
              {[{t:'NVL',a:1},{t:'Quy trình 8 bước',a:0},{t:'SOP video',a:0},{t:'Thông số đích',a:0},{t:'Phân bổ chi phí',a:0}].map((t,i)=>(
                <button key={i} style={{padding:'7px 12px', borderRadius:8, background:t.a?V3.TEA_DK:'rgba(255,255,255,0.6)', color:t.a?V3.CREAM:V3.INK, border:'1px solid rgba(255,255,255,0.85)', fontSize:11, cursor:'pointer', fontFamily:'inherit', fontWeight:600}}>{t.t}</button>
              ))}
            </div>

            <div style={{...V3.glass, borderRadius:12}}>
              <div style={{display:'grid', gridTemplateColumns:'1.6fr 90px 90px 80px 90px 40px', gap:8, padding:'10px 14px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', letterSpacing:0.4, borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                <div>NVL</div><div style={{textAlign:'right'}}>Định lượng</div><div style={{textAlign:'right'}}>Dung sai</div><div>Thời điểm</div><div style={{textAlign:'right'}}>Ghi chú QC</div><div/>
              </div>
              {[
                {n:'Nước RO', q:'180 L', tol:'±2%', when:'Đầu mẻ', qc:'—'},
                {n:'Đường cát trắng', q:'180 kg', tol:'±0.5%', when:'Sau nước', qc:'Brix sau nấu 60-66°'},
                {n:'Acid citric', q:'1.2 kg', tol:'±1%', when:'Phối', qc:'pH target 3.8'},
                {n:'Hương đào tự nhiên', q:'4.8 L', tol:'±2%', when:'Phối sau nguội', qc:'Cảm quan TL/mùi'},
                {n:'Kali sorbat E202', q:'0.12 kg', tol:'±0.5%', when:'Tiệt trùng', qc:'≤ 0.1% khối lượng'},
                {n:'Tinh bột biến tính', q:'0.8 kg', tol:'±1%', when:'Phối', qc:'Tạo độ sánh'},
              ].map((r,i)=>(
                <div key={i} style={{display:'grid', gridTemplateColumns:'1.6fr 90px 90px 80px 90px 40px', gap:8, padding:'10px 14px', alignItems:'center', borderBottom:i<5?'1px dashed rgba(45,42,30,0.06)':'none', fontSize:11}}>
                  <div style={{color:V3.INK, fontWeight:500}}>{r.n} <span style={{fontSize:8.5, color:V3.INK_MUTE}}>🔒</span></div>
                  <div style={{textAlign:'right', color:V3.INK, fontWeight:700, fontFamily:'monospace'}}>{r.q}</div>
                  <div style={{textAlign:'right', color:V3.INK_SOFT, fontFamily:'monospace'}}>{r.tol}</div>
                  <div style={{color:V3.INK_SOFT, fontSize:10}}>{r.when}</div>
                  <div style={{textAlign:'right', fontSize:10, color:V3.CLAY_DK}}>{r.qc}</div>
                  <div style={{textAlign:'center', color:V3.INK_MUTE, cursor:'pointer'}}>⋮</div>
                </div>
              ))}
              <button style={{width:'100%', padding:'10px 14px', background:'transparent', border:'none', borderTop:'1px dashed rgba(45,42,30,0.12)', color:V3.TEA_DK, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Thêm NVL</button>
            </div>
          </div>

          {/* right panel — version control */}
          <div style={{background:'rgba(255,252,245,0.35)', borderLeft:'1px solid rgba(255,255,255,0.85)', padding:16, overflow:'auto'}}>
            <div style={{fontSize:10, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase', marginBottom:8}}>Lịch sử phiên bản</div>
            {[
              {v:'3.2', d:'12/03/2026', by:'Ph.M.Khang', note:'Tăng hương đào từ 4.5 → 4.8L · giảm E202 0.15→0.12kg (khách phản hồi)', cur:true},
              {v:'3.1', d:'04/02/2026', by:'Ph.M.Khang', note:'Thêm tinh bột biến tính tạo độ sánh'},
              {v:'3.0', d:'15/12/2025', by:'Ph.M.Khang', note:'Đổi NCC hương đào từ IFF sang Thái'},
              {v:'2.3', d:'20/09/2025', by:'Ph.M.Khang', note:'Tăng đường 175 → 180kg'},
            ].map((h,i)=>(
              <div key={i} style={{padding:10, borderRadius:10, marginBottom:6, background:h.cur?`${V3.TEA}15`:'rgba(255,255,255,0.6)', border:h.cur?`1.5px solid ${V3.TEA_DK}`:'1px solid rgba(255,255,255,0.85)'}}>
                <div style={{display:'flex', alignItems:'center', gap:6}}>
                  <div style={{fontSize:12, fontWeight:800, color:V3.INK, fontFamily:'monospace'}}>v{h.v}</div>
                  {h.cur && <span style={{fontSize:9, padding:'1px 6px', borderRadius:3, background:V3.TEA_DK, color:V3.CREAM, fontWeight:700}}>HIỆN HÀNH</span>}
                  <div style={{flex:1}}/>
                  <div style={{fontSize:9.5, color:V3.INK_MUTE, fontFamily:'monospace'}}>{h.d}</div>
                </div>
                <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:4}}>{h.note}</div>
                <div style={{fontSize:9, color:V3.INK_MUTE, marginTop:3}}>bởi {h.by}</div>
              </div>
            ))}
            <div style={{marginTop:12, padding:12, borderRadius:10, background:`${V3.WARN}12`, fontSize:10.5, color:V3.INK, lineHeight:1.5}}>
              <b>⚠ Lưu ý:</b> Thay đổi công thức ảnh hưởng đến <b>số công bố chất lượng</b>. Nếu thay NVL chính hoặc phụ gia, phải gửi kiểm nghiệm lại QUATEST.
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

// =============== 7. CMMS BẢO TRÌ ===============
function V3Cmms() {
  const machines = [
    {n:'Nồi nấu #1', line:'Line 1 Syrup', status:'ok', lastM:'22/04', nextM:'22/05', uptime:94.2},
    {n:'Máy lọc tinh', line:'Line 1 Syrup', status:'ok', lastM:'18/04', nextM:'18/06', uptime:98.8},
    {n:'Bồn ủ trà #1', line:'Line 2 Trà', status:'ok', lastM:'10/04', nextM:'10/05', uptime:96.5},
    {n:'Bồn ủ trà #2', line:'Line 2 Trà', status:'fault', lastM:'21/03', nextM:'QUÁ HẠN', uptime:78.0},
    {n:'Máy sấy hương', line:'Line 2 Trà', status:'ok', lastM:'15/04', nextM:'15/05', uptime:93.1},
    {n:'Máy nghiền bột', line:'Line 3 Bột', status:'warn', lastM:'25/03', nextM:'25/04 (nay)', uptime:91.0},
    {n:'Máy đóng gói bột', line:'Line 3 Bột', status:'ok', lastM:'20/04', nextM:'20/05', uptime:95.5},
    {n:'Máy chiết chai', line:'Line 4 Đóng gói', status:'ok', lastM:'12/04', nextM:'26/04', uptime:97.2},
    {n:'Máy dán nhãn', line:'Line 4 Đóng gói', status:'ok', lastM:'12/04', nextM:'12/05', uptime:99.1},
    {n:'Detector kim loại', line:'Line 3 Bột', status:'ok', lastM:'01/04', nextM:'01/07', uptime:100},
  ];
  const tickets = [
    {id:'#142', m:'Bồn ủ trà #2', t:'Sensor nhiệt độ sai lệch', who:'Tr.V.Đức', status:'in-progress', pri:'critical', open:'24/04 14:30'},
    {id:'#141', m:'Máy nghiền bột', t:'Phát tiếng kêu bất thường', who:'Tr.V.Đức', status:'scheduled', pri:'high', open:'23/04 09:15'},
    {id:'#140', m:'Nồi nấu #1', t:'Thay gioăng định kỳ', who:'Ng.V.Phong', status:'done', pri:'normal', open:'22/04 06:00'},
    {id:'#139', m:'Máy dán nhãn', t:'Nhãn lệch 2mm', who:'Ng.V.Phong', status:'done', pri:'low', open:'20/04 11:40'},
  ];
  return (
    <V3Shell label="07 CMMS">
      <SxMiniSide active={5}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="Bảo trì CMMS · thiết bị · ticket" actions={<><button style={{padding:'7px 12px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>📅 Lịch bảo trì tháng</button><button style={{padding:'8px 14px', borderRadius:9, background:V3.TEA_DK, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Tạo ticket</button></>}/>
        <div style={{flex:1, padding:'16px 20px', overflow:'auto', display:'flex', flexDirection:'column', gap:14}}>
          {/* KPIs */}
          <div style={{display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:10}}>
            {[
              {l:'Thiết bị',v:'24',s:'8 đang chạy',c:V3.TEA_DK},
              {l:'Lỗi hiện tại',v:'1',s:'Bồn ủ #2',c:V3.CLAY_DK},
              {l:'Bảo trì quá hạn',v:'2',s:'cần làm ngay',c:V3.WARN},
              {l:'Uptime TB',v:'94.5%',s:'+1.2% vs T3',c:V3.TEA_DK},
              {l:'MTTR',v:'2.4h',s:'thời gian sửa TB',c:V3.INK},
            ].map((k,i)=>(
              <div key={i} style={{padding:'12px 14px', borderRadius:14, ...V3.glass}}>
                <div style={{fontSize:9.5, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:22, fontWeight:800, color:k.c, letterSpacing:'-0.02em', marginTop:2}}>{k.v}</div>
                <div style={{fontSize:9.5, color:V3.INK_SOFT}}>{k.s}</div>
              </div>
            ))}
          </div>

          {/* 2 cols: machines + tickets */}
          <div style={{display:'grid', gridTemplateColumns:'1.3fr 1fr', gap:12}}>
            {/* Machines */}
            <div style={{...V3.glass, borderRadius:14, padding:0}}>
              <div style={{padding:'12px 14px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>🛠 Thiết bị · tình trạng</div>
              </div>
              <div style={{maxHeight:460, overflow:'auto'}}>
                {machines.map((m,i)=>{
                  const sc = m.status==='fault'?V3.CLAY_DK : m.status==='warn'?V3.WARN : V3.TEA_DK;
                  const sl = m.status==='fault'?'● Lỗi' : m.status==='warn'?'● Cảnh báo' : '● OK';
                  return (
                    <div key={i} style={{display:'grid', gridTemplateColumns:'1.6fr 90px 90px 1fr 60px', gap:8, padding:'10px 14px', alignItems:'center', borderBottom:i<machines.length-1?'1px dashed rgba(45,42,30,0.06)':'none'}}>
                      <div>
                        <div style={{fontSize:11.5, color:V3.INK, fontWeight:600}}>{m.n}</div>
                        <div style={{fontSize:9.5, color:V3.INK_MUTE}}>{m.line}</div>
                      </div>
                      <div style={{fontSize:10, color:sc, fontWeight:700}}>{sl}</div>
                      <div style={{fontSize:9.5, color:V3.INK_SOFT, fontFamily:'monospace'}}>BT: {m.lastM}<br/><span style={{color:m.nextM.includes('QUÁ')?V3.CLAY_DK:m.nextM.includes('nay')?V3.WARN:V3.INK_MUTE, fontWeight:m.nextM.includes('QUÁ')?700:400}}>→ {m.nextM}</span></div>
                      <div style={{display:'flex', alignItems:'center', gap:6}}>
                        <div style={{flex:1, height:4, borderRadius:2, background:'rgba(45,42,30,0.08)', overflow:'hidden'}}>
                          <div style={{width:m.uptime+'%', height:'100%', background:m.uptime>95?V3.TEA_DK:m.uptime>85?V3.WARN:V3.CLAY_DK, borderRadius:2}}/>
                        </div>
                        <span style={{fontSize:9.5, color:V3.INK_SOFT, fontFamily:'monospace', minWidth:30, textAlign:'right'}}>{m.uptime}%</span>
                      </div>
                      <div style={{textAlign:'right'}}><button style={{padding:'3px 8px', borderRadius:5, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:9.5, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>Ticket</button></div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tickets */}
            <div style={{display:'flex', flexDirection:'column', gap:10}}>
              <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>🎫 Ticket bảo trì</div>
              {tickets.map((t,i)=>{
                const sc = t.status==='done'?V3.TEA_DK : t.status==='in-progress'?V3.WARN : V3.CLAY_DK;
                const sl = t.status==='done'?'✓ Hoàn tất' : t.status==='in-progress'?'⚙ Đang xử lý' : '◷ Đã xếp lịch';
                const pc = t.pri==='critical'?V3.CLAY_DK : t.pri==='high'?V3.WARN : V3.INK_SOFT;
                return (
                  <div key={i} style={{padding:12, borderRadius:12, ...V3.glass, borderLeft:`3px solid ${pc}`}}>
                    <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:6}}>
                      <div style={{fontSize:10.5, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{t.id}</div>
                      <span style={{fontSize:9, padding:'2px 6px', borderRadius:4, background:`${sc}22`, color:sc, fontWeight:700}}>{sl}</span>
                      <div style={{flex:1}}/>
                      <span style={{fontSize:9, color:pc, fontWeight:700, textTransform:'uppercase'}}>{t.pri}</span>
                    </div>
                    <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>{t.t}</div>
                    <div style={{fontSize:10, color:V3.INK_SOFT, marginTop:2}}>📍 {t.m} · 👷 {t.who} · mở {t.open}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

window.V3Warehouse = V3Warehouse;
window.V3Haccp = V3Haccp;
window.V3Mrp = V3Mrp;
window.V3Traceability = V3Traceability;
window.V3Costing = V3Costing;
window.V3BomEditor = V3BomEditor;
window.V3Cmms = V3Cmms;
