// Quản lý dữ liệu - Data management (V3 Tea Garden redesign)
function V3DataMgmt() {
  const [tab, setTab] = React.useState('manage');
  const dbs = [
    {n:'Hệ Thống', code:'HTTM', year:'2026', kho:36, cn:4, active:true, color:V3.TEA},
    {n:'Trung Tâm', code:'TTDT', year:'2026', kho:2, cn:1, active:true, color:V3.CLAY},
    {n:'VUA AT', code:'VAT2026', year:'2026', kho:0, cn:0, active:false, color:V3.INK_SOFT},
    {n:'VUA AT HCM', code:'VAT2026', year:'2026', kho:26, cn:6, active:true, current:true, color:V3.TEA_DK},
    {n:'Kế Toán', code:'KTCT', year:'2025', kho:18, cn:3, active:true, color:V3.CLAY_DK},
    {n:'Lịch Sử', code:'LSBH', year:'2024', kho:0, cn:0, active:false, color:V3.INK_MUTE},
  ];

  const nav = [
    {g:'Điều hành', items:[{i:'◉', l:'Quản lý dữ liệu', a:true},{i:'◎', l:'Tổng quan'}]},
    {g:'Kinh doanh', items:[{i:'◈', l:'Bán hàng'},{i:'◇', l:'Online'},{i:'◊', l:'Khách hàng'},{i:'◆', l:'Tài chính'},{i:'◅', l:'Quảng cáo'}]},
    {g:'Nội bộ', items:[{i:'◦', l:'Nhân sự'},{i:'●', l:'Đào tạo'},{i:'○', l:'Học liệu F&B'},{i:'⊙', l:'Báo cáo ĐT'}]},
    {g:'Vận hành', items:[{i:'▣', l:'Monitor'},{i:'▤', l:'Kho Enterprise'},{i:'▥', l:'Sản xuất'},{i:'▦', l:'Báo cáo'},{i:'▧', l:'Vận hành'}]},
    {g:'Hệ thống', items:[{i:'⚙', l:'Hệ thống'}]},
  ];

  return (
    <V3Shell label="V3 · Quản lý dữ liệu">
      {/* Sidebar */}
      <aside style={{
        width:230, flexShrink:0, padding:'18px 12px',
        background:'linear-gradient(180deg, rgba(255,252,245,0.75) 0%, rgba(245,239,226,0.6) 100%)',
        backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
        borderRight:'1px solid rgba(255,255,255,0.8)',
        boxShadow:'2px 0 20px rgba(90,70,30,0.05)',
        display:'flex', flexDirection:'column', gap:14, zIndex:2,
        overflowY:'auto',
      }}>
        <div style={{display:'flex', alignItems:'center', gap:10, padding:'4px 6px 12px', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
          <div style={{width:36, height:36, borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:700, boxShadow:`0 4px 12px ${V3.TEA}40`}}>P</div>
          <div>
            <div style={{fontSize:13, fontWeight:700, color:V3.INK, letterSpacing:'-0.01em'}}>Passion Link</div>
            <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:1}}>Vua An Toàn</div>
          </div>
        </div>

        {nav.map((sec, si) => (
          <div key={si}>
            <div style={{fontSize:9, fontWeight:700, color:V3.INK_MUTE, letterSpacing:1.2, textTransform:'uppercase', padding:'0 10px 6px'}}>{sec.g}</div>
            <div style={{display:'flex', flexDirection:'column', gap:1}}>
              {sec.items.map((it, i) => (
                <div key={i} style={{
                  display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:8,
                  background: it.a ? `${V3.TEA_DK}15` : 'transparent',
                  borderLeft: it.a ? `2.5px solid ${V3.TEA_DK}` : '2.5px solid transparent',
                  cursor:'pointer',
                }}>
                  <span style={{fontSize:13, color: it.a ? V3.TEA_DK : V3.INK_SOFT, width:14, textAlign:'center'}}>{it.i}</span>
                  <span style={{fontSize:12, color: it.a ? V3.INK : V3.INK_SOFT, fontWeight: it.a ? 600 : 500}}>{it.l}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </aside>

      {/* Main */}
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, zIndex:1}}>
        {/* Topbar */}
        <div style={{
          padding:'12px 24px', display:'flex', alignItems:'center', gap:14,
          background:'rgba(255,252,245,0.5)', backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
          borderBottom:'1px solid rgba(255,255,255,0.7)',
        }}>
          <div style={{display:'flex', alignItems:'center', gap:6, fontSize:12, color:V3.INK_SOFT}}>
            <span>Chi nhánh Cần Thơ</span><span style={{color:V3.INK_MUTE}}>▾</span>
            <span style={{margin:'0 6px', color:V3.INK_MUTE}}>/</span>
            <span style={{color:V3.INK, fontWeight:600}}>Kế toán</span><span style={{color:V3.INK_MUTE}}>▾</span>
          </div>
          <div style={{flex:1}}/>
          <div style={{...V3.glass, borderRadius:10, padding:'7px 12px', display:'flex', alignItems:'center', gap:8, minWidth:260}}>
            <span style={{color:V3.INK_MUTE, fontSize:12}}>🔍</span>
            <input placeholder="Tìm cơ sở dữ liệu..." style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:12, color:V3.INK, fontFamily:'inherit'}}/>
            <span style={{fontSize:10, color:V3.INK_MUTE, padding:'2px 6px', borderRadius:4, background:'rgba(45,42,30,0.06)', fontFamily:'monospace'}}>⌘K</span>
          </div>
          <button style={{width:34, height:34, borderRadius:9, ...V3.glass, cursor:'pointer', fontSize:14}}>☀</button>
          <button style={{width:34, height:34, borderRadius:9, ...V3.glass, cursor:'pointer', fontSize:14, position:'relative'}}>
            🔔<span style={{position:'absolute', top:6, right:7, width:7, height:7, borderRadius:'50%', background:V3.CLAY}}/>
          </button>
          <div style={{...V3.glass, borderRadius:20, padding:'5px 14px 5px 5px', display:'flex', alignItems:'center', gap:8, cursor:'pointer'}}>
            <div style={{width:26, height:26, borderRadius:'50%', background:`linear-gradient(135deg, ${V3.CLAY}, ${V3.CLAY_DK})`, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700}}>A</div>
            <span style={{fontSize:11.5, color:V3.INK, fontWeight:600}}>Admin Vua An Toàn</span>
            <span style={{fontSize:10, color:V3.INK_MUTE}}>▾</span>
          </div>
        </div>

        {/* Content */}
        <div style={{flex:1, padding:24, display:'flex', flexDirection:'column', gap:16, overflowY:'auto'}}>
          {/* Page header */}
          <div style={{display:'flex', alignItems:'flex-start', gap:16}}>
            <div style={{flex:1}}>
              <div style={{display:'flex', alignItems:'center', gap:10}}>
                <div style={{width:40, height:40, borderRadius:11, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, boxShadow:`0 5px 14px ${V3.TEA}40`}}>▤</div>
                <div>
                  <div style={{fontSize:22, fontWeight:700, color:V3.INK, letterSpacing:'-0.025em'}}>Quản lý dữ liệu</div>
                  <div style={{fontSize:11.5, color:V3.INK_SOFT, marginTop:1}}>Chọn cơ sở dữ liệu để bắt đầu làm việc · 6 cơ sở đang hoạt động</div>
                </div>
              </div>
            </div>
            <button style={{padding:'9px 14px', borderRadius:10, background:`${V3.WARN}18`, border:`1px solid ${V3.WARN}40`, color:V3.INK, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', gap:6}}>
              <span style={{color:V3.WARN}}>⟳</span> Cập nhật TT 99/2025/TT-BTC
            </button>
            <button style={{padding:'9px 14px', borderRadius:10, ...V3.glass, color:V3.INK, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>📤 Tham gia từ mã mời</button>
            <button style={{padding:'9px 16px', borderRadius:10, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 5px 14px ${V3.TEA}45`}}>+ Thêm dữ liệu</button>
          </div>

          {/* Tabs */}
          <div style={{display:'flex', gap:2, borderBottom:'1px solid rgba(45,42,30,0.1)'}}>
            {[
              {id:'manage', l:'Quản lý dữ liệu'},
              {id:'backup', l:'Sao lưu và phục hồi dữ liệu', badge:'Beta'},
              {id:'migrate', l:'Di chuyển / đồng bộ'},
              {id:'audit', l:'Nhật ký truy cập'},
            ].map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)} style={{
                padding:'10px 16px', background:'transparent', border:'none',
                borderBottom: tab===t.id ? `2px solid ${V3.TEA_DK}` : '2px solid transparent',
                color: tab===t.id ? V3.INK : V3.INK_SOFT,
                fontSize:12, fontWeight: tab===t.id ? 700 : 500,
                cursor:'pointer', fontFamily:'inherit',
                display:'flex', alignItems:'center', gap:6, marginBottom:-1,
              }}>
                {t.l}
                {t.badge && <span style={{fontSize:8.5, padding:'1px 5px', borderRadius:3, background:`${V3.CLAY}25`, color:V3.CLAY_DK, fontWeight:700, letterSpacing:0.4}}>{t.badge}</span>}
              </button>
            ))}
          </div>

          {/* KPI strip */}
          <div style={{display:'flex', gap:12}}>
            {[
              {l:'Tổng CSDL', v:'6', s:'4 đang làm việc', c:V3.TEA},
              {l:'Tổng kho', v:'82', s:'14 chi nhánh', c:V3.TEA_DK},
              {l:'Dung lượng', v:'2.4 GB', s:'/ 10 GB gói hiện tại', c:V3.CLAY},
              {l:'Sao lưu gần nhất', v:'06:00', s:'Hôm nay · tự động', c:V3.INK_SOFT},
              {l:'Người dùng online', v:'12', s:'Trong 1h qua', c:V3.WARN},
            ].map((k,i)=>(
              <div key={i} style={{flex:1, padding:'12px 14px', borderRadius:14, background:`linear-gradient(135deg, ${k.c}15, ${k.c}03)`, border:`1px solid ${k.c}28`}}>
                <div style={{fontSize:10, color:V3.INK_SOFT, fontWeight:500, letterSpacing:0.3}}>{k.l}</div>
                <div style={{fontSize:20, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em', marginTop:3}}>{k.v}</div>
                <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:2}}>{k.s}</div>
              </div>
            ))}
          </div>

          {/* Filter row */}
          <div style={{display:'flex', alignItems:'center', gap:8}}>
            <div style={{fontSize:11, color:V3.INK_SOFT}}>Lọc:</div>
            {['Tất cả (6)','Đang làm việc (4)','Không làm việc (2)','2026','2025','Thương mại'].map((f,i)=>(
              <button key={i} style={{
                padding:'6px 12px', borderRadius:18,
                background: i===0 ? V3.TEA_DK : 'rgba(255,255,255,0.55)',
                color: i===0 ? V3.CREAM : V3.INK,
                border: i===0 ? `1px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.9)',
                fontSize:11, fontWeight:500, cursor:'pointer', fontFamily:'inherit',
              }}>{f}</button>
            ))}
            <div style={{flex:1}}/>
            <div style={{fontSize:11, color:V3.INK_SOFT}}>Sắp xếp:</div>
            <button style={{padding:'6px 12px', borderRadius:8, ...V3.glass, color:V3.INK, fontSize:11, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>Mới nhất ▾</button>
            <div style={{display:'flex', gap:2, padding:3, borderRadius:8, background:'rgba(255,255,255,0.5)', border:'1px solid rgba(255,255,255,0.9)'}}>
              <button style={{padding:'4px 8px', borderRadius:5, background:V3.TEA_DK, color:V3.CREAM, border:'none', fontSize:10, cursor:'pointer', fontFamily:'inherit'}}>⊞</button>
              <button style={{padding:'4px 8px', borderRadius:5, background:'transparent', color:V3.INK_SOFT, border:'none', fontSize:10, cursor:'pointer', fontFamily:'inherit'}}>☰</button>
            </div>
          </div>

          {/* DB cards grid */}
          <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:14}}>
            {dbs.map((db, i) => {
              const highlight = db.current;
              return (
                <div key={i} style={{
                  padding:16, borderRadius:16,
                  background: highlight
                    ? `linear-gradient(135deg, rgba(255,252,245,0.85) 0%, ${V3.TEA}15 100%)`
                    : 'linear-gradient(135deg, rgba(255,252,245,0.7) 0%, rgba(245,239,226,0.5) 100%)',
                  backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)',
                  border: highlight ? `1.5px solid ${V3.TEA_DK}` : '1px solid rgba(255,255,255,0.85)',
                  boxShadow: highlight ? `0 12px 32px ${V3.TEA}25, 0 2px 8px rgba(90,70,30,0.06)` : '0 6px 20px rgba(90,70,30,0.06)',
                  cursor:'pointer', position:'relative',
                  display:'flex', flexDirection:'column', gap:10,
                  opacity: db.active ? 1 : 0.72,
                }}>
                  {highlight && (
                    <div style={{position:'absolute', top:10, right:10, fontSize:9, padding:'3px 8px', borderRadius:5, background:V3.TEA_DK, color:V3.CREAM, fontWeight:700, letterSpacing:0.5, display:'flex', alignItems:'center', gap:4}}>
                      <span style={{width:5, height:5, borderRadius:'50%', background:V3.CREAM, animation:'pulse 2s infinite'}}/>
                      ĐANG MỞ
                    </div>
                  )}
                  <div style={{display:'flex', alignItems:'flex-start', gap:10}}>
                    <div style={{width:40, height:40, borderRadius:10, background:`linear-gradient(135deg, ${db.color}, ${db.color}aa)`, color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, boxShadow:`0 4px 12px ${db.color}40`, flexShrink:0}}>▤</div>
                    <div style={{flex:1, minWidth:0}}>
                      <div style={{fontSize:13.5, fontWeight:700, color:V3.INK, letterSpacing:'-0.01em', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{db.n}</div>
                      <div style={{fontSize:10, color:V3.INK_MUTE, fontFamily:'monospace', marginTop:2}}>{db.code}</div>
                    </div>
                    {!highlight && <button style={{background:'transparent', border:'none', cursor:'pointer', color:V3.INK_MUTE, fontSize:14, padding:2}}>⋯</button>}
                  </div>

                  <div style={{display:'flex', flexWrap:'wrap', gap:5}}>
                    <span style={{fontSize:9.5, padding:'2px 7px', borderRadius:4, background:`${V3.CLAY}15`, color:V3.CLAY_DK, fontWeight:600}}>Năm {db.year}</span>
                    <span style={{fontSize:9.5, padding:'2px 7px', borderRadius:4, background:'rgba(45,42,30,0.06)', color:V3.INK_SOFT, fontWeight:500}}>Thương mại</span>
                  </div>

                  <div style={{fontSize:10.5, color:V3.INK_SOFT}}>
                    Ngày tạo: <span style={{color:V3.INK, fontWeight:500}}>12/04/2026</span>
                  </div>

                  <div style={{display:'flex', alignItems:'center', gap:8, paddingTop:8, borderTop:'1px dashed rgba(45,42,30,0.12)'}}>
                    <div style={{display:'flex', alignItems:'center', gap:4, fontSize:10.5, color:V3.INK_SOFT}}>
                      <span>▤</span><span style={{color:V3.INK, fontWeight:600}}>{db.kho}</span> kho
                    </div>
                    <div style={{display:'flex', alignItems:'center', gap:4, fontSize:10.5, color:V3.INK_SOFT}}>
                      <span>◇</span><span style={{color:V3.INK, fontWeight:600}}>{db.cn}</span> chi nhánh
                    </div>
                    <div style={{flex:1}}/>
                    <span style={{
                      fontSize:9.5, padding:'3px 8px', borderRadius:10,
                      background: db.active ? `${V3.TEA}20` : 'rgba(45,42,30,0.08)',
                      color: db.active ? V3.TEA_DK : V3.INK_MUTE,
                      fontWeight:600, display:'flex', alignItems:'center', gap:4,
                    }}>
                      <span style={{width:5, height:5, borderRadius:'50%', background: db.active ? V3.TEA : V3.INK_MUTE}}/>
                      {db.active ? 'Hoạt động' : 'Không làm việc'}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Add new card */}
            <div style={{
              padding:16, borderRadius:16,
              background:'rgba(255,252,245,0.35)',
              border:`1.5px dashed ${V3.TEA}55`,
              cursor:'pointer',
              display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8,
              minHeight:178,
            }}>
              <div style={{width:48, height:48, borderRadius:'50%', background:`${V3.TEA}20`, color:V3.TEA_DK, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:300}}>+</div>
              <div style={{fontSize:12.5, fontWeight:600, color:V3.INK}}>Thêm dữ liệu mới</div>
              <div style={{fontSize:10, color:V3.INK_SOFT, textAlign:'center', maxWidth:140, lineHeight:1.4}}>Tạo CSDL kế toán mới cho năm hoặc chi nhánh</div>
            </div>
          </div>

          {/* Footer links */}
          <div style={{display:'flex', justifyContent:'center', gap:20, padding:'8px 0', fontSize:11, color:V3.INK_SOFT}}>
            <a style={{color:V3.TEA_DK, textDecoration:'none', cursor:'pointer'}}>📖 Hướng dẫn phân quyền người dùng</a>
            <span style={{color:V3.INK_MUTE}}>·</span>
            <a style={{color:V3.TEA_DK, textDecoration:'none', cursor:'pointer'}}>🕐 Lịch sử quản lý CSDL</a>
          </div>
        </div>
      </div>

      {/* Floating support */}
      <div style={{
        position:'absolute', bottom:20, right:20,
        width:48, height:48, borderRadius:'50%',
        background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`,
        color:V3.CREAM, display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:20, cursor:'pointer',
        boxShadow:`0 8px 22px ${V3.TEA}50`,
        zIndex:3,
      }}>💬</div>

      <style>{`@keyframes pulse { 0%,100% {opacity:1} 50% {opacity:0.4} }`}</style>
    </V3Shell>
  );
}
window.V3DataMgmt = V3DataMgmt;
