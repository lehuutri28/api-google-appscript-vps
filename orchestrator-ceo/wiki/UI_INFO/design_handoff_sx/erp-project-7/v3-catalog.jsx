// Catalog hàng hoá — Đúng design system: nền #0d1a0e, vàng #C9A84C, xanh rêu #3A6B2A
function V3Catalog() {
  const [search, setSearch] = React.useState('');
  const [statusTab, setStatusTab] = React.useState('all');
  const [catTab, setCatTab] = React.useState('all');

  // ── Design tokens ──────────────────────────────
  const C = {
    bgBase:    '#0d1a0e',
    bgSurface: '#152116',
    gold:      '#C9A84C',
    green:     '#3A6B2A',
    greenLt:   '#4CAF50',
    amber:     '#D4813A',
    textH:     '#C9A84C',
    textP:     '#E8E0D0',
    textS:     '#9A9080',
    textM:     '#5A5448',
    warn:      '#F5A623',
    err:       '#E53935',
    info:      '#42A5F5',
    glass: {
      background: 'rgba(15,28,15,0.70)',
      backdropFilter: 'blur(16px) saturate(1.4)',
      WebkitBackdropFilter: 'blur(16px) saturate(1.4)',
      border: '1px solid rgba(90,130,60,0.35)',
      borderRadius: 14,
      boxShadow: '0 8px 32px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.05)',
    },
  };

  const STATUS_TABS = [
    { id:'all',      l:'TẤT CẢ' },
    { id:'active',   l:'ĐANG BÁN' },
    { id:'soon',     l:'SẮP NGỪNG' },
    { id:'stopped',  l:'ĐÃ NGỪNG' },
    { id:'inactive', l:'CHƯA HIỆU LỰC' },
  ];

  const CAT_TABS = [
    { id:'all',      l:'TẤT CẢ' },
    { id:'nvlsx',    l:'NVL SX' },
    { id:'hvatsx',   l:'HÀNG VẬT SX' },
    { id:'hvattm',   l:'HÀNG VẬT TM' },
    { id:'maysx',    l:'MÁY SX' },
    { id:'maytm',    l:'MÁY TM' },
    { id:'dcsx',     l:'DỤNG CỤ SX' },
    { id:'dctm',     l:'DỤNG CỤ TM' },
    { id:'baobì',    l:'BAO BÌ' },
    { id:'khoahoc',  l:'KHOÁ HỌC' },
  ];

  const STATUS_CFG = {
    active:   { bg:'#4CAF50', color:'#fff', label:'ĐANG BÁN' },
    soon:     { bg:'#D4813A', color:'#fff', label:'SẮP NGỪNG' },
    stopped:  { bg:'#E53935', color:'#fff', label:'ĐÃ NGỪNG' },
    inactive: { bg:'#5A5448', color:'#fff', label:'CHƯA HIỆU LỰC' },
  };

  const products = [
    { id:1,  name:'Trà Olong Premium',         cat:'NVL SX',      catId:'nvlsx',   status:'active',   ncc:3, ton:'280 kg',   price:'18.000đ/kg',       img:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80', warn:null },
    { id:2,  name:'Cà Phê Arabica',             cat:'HÀNG VẬT SX', catId:'hvatsx',  status:'soon',     ncc:1, ton:'45 kg',    price:'250.000đ/kg',      img:'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&q=80', warn:'Ngừng từ 30/04/2026' },
    { id:3,  name:'Syrup Đào Piura',            cat:'HÀNG VẬT TM', catId:'hvattm',  status:'active',   kho:4, ton:'320 L',    price:'85.000đ/L',        img:null, warn:null },
    { id:4,  name:'Máy Ép Trà Pro',             cat:'MÁY SX',      catId:'maysx',   status:'stopped',  ton:'0',               price:'46.000.000đ',      img:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80', warn:'Ngừng 01/04/2026 · Lý do: EOL' },
    { id:5,  name:'Bột Matcha Premium',         cat:'NVL SX',      catId:'nvlsx',   status:'active',   ncc:2, ton:'28 kg',    price:'380.000đ/kg',      img:null, warn:null },
    { id:6,  name:'Hộp Carton 5kg',             cat:'BAO BÌ',      catId:'baobì',   status:'active',   ncc:1, ton:'1.200 cái',price:'8.500đ/cái',       img:null, warn:null },
    { id:7,  name:'Cốc Nhựa 500ml',             cat:'BAO BÌ',      catId:'baobì',   status:'soon',     ton:null,              price:'1.200đ/cái',       img:'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&q=80', warn:'Ngừng từ 15/05/2026' },
    { id:8,  name:'Khoá Pha Chế Cơ Bản',       cat:'KHOÁ HỌC',    catId:'khoahoc', status:'active',   hv:'20 HV', days:'5 ngày', price:'5.000.000đ',  img:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80', warn:null },
    { id:9,  name:'Máy Đóng Gói Túi Zip',      cat:'MÁY TM',      catId:'maytm',   status:'inactive', ton:null,              price:'28.000.000đ',      img:'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&q=80', warn:'Hiệu lực từ 01/05/2026' },
    { id:10, name:'Trà Sencha Nhật',            cat:'NVL SX',      catId:'nvlsx',   status:'active',   ncc:2, ton:'65 kg',    price:'220.000đ/kg',      img:null, warn:null },
    { id:11, name:'Dụng Cụ Pha Chế Set 12 Món',cat:'DỤNG CỤ TM',  catId:'dctm',    status:'active',   ton:'40 set',          price:'1.600.000đ/set',   img:'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80', warn:null },
    { id:12, name:'Trà Lài Tân Cương',          cat:'NVL SX',      catId:'nvlsx',   status:'active',   ncc:4, ton:'180 kg',   price:'95.000đ/kg',       img:'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400&q=80', warn:null },
  ];

  const filtered = products.filter(p => {
    const ms = statusTab==='all' || p.status===statusTab;
    const mc = catTab==='all' || p.catId===catTab;
    const mq = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return ms && mc && mq;
  });

  // Placeholder khung kẻ sọc + icon ảnh
  const ImgPlaceholder = ({ name }) => (
    <div style={{
      width:'100%', height:'100%',
      background:'repeating-linear-gradient(45deg, #f8fafc 0px, #f8fafc 10px, #f1f5f9 10px, #f1f5f9 20px)',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8,
    }}>
      <svg width="44" height="44" viewBox="0 0 48 48" fill="none">
        <rect x="6" y="10" width="36" height="28" rx="4" stroke="#cbd5e1" strokeWidth="2" fill="rgba(255,255,255,0.8)"/>
        <circle cx="17" cy="21" r="4" fill="#e2e8f0"/>
        <path d="M6 32l12-10 9 9 6-5 9 9H6z" fill="#e2e8f0"/>
      </svg>
      <span style={{fontSize:10,color:'#94a3b8',fontFamily:'monospace',textAlign:'center',maxWidth:90,lineHeight:1.4}}>ẢNH SP</span>
    </div>
  );

  return (
    <div style={{
      width:'100%', height:'100%',
      background:`linear-gradient(160deg, ${C.bgBase} 0%, #0f200f 60%, ${C.bgBase} 100%)`,
      fontFamily:"'Be Vietnam Pro','Nunito','Inter',sans-serif",
      color: C.textP,
      display:'flex', flexDirection:'column',
      overflow:'hidden',
    }}>

      {/* ── Topbar ─────────────────────────────── */}
      <div style={{
        padding:'14px 28px',
        display:'flex', alignItems:'center', gap:14,
        background:'rgba(5,15,5,0.80)',
        backdropFilter:'blur(20px)',
        WebkitBackdropFilter:'blur(20px)',
        borderBottom:'1px solid rgba(90,130,60,0.25)',
        flexShrink:0,
      }}>
        <div style={{fontSize:22}}>📦</div>
        <div>
          <div style={{fontSize:20, fontWeight:700, color: C.gold, letterSpacing:'-0.02em'}}>Catalog hàng hoá</div>
          <div style={{fontSize:11, color: C.textS, marginTop:1}}>Quản lý vòng đời sản phẩm — bán / SX / dạy / mua</div>
        </div>
        <div style={{flex:1}}/>
        <button style={{
          padding:'10px 20px', borderRadius:10,
          background:`linear-gradient(135deg, ${C.green}, #2D5020)`,
          border:'1px solid rgba(90,160,50,0.40)',
          color:'#E8FFD0', fontSize:13, fontWeight:600,
          cursor:'pointer', fontFamily:'inherit',
          boxShadow:'0 4px 16px rgba(58,107,42,0.50)',
          display:'flex', alignItems:'center', gap:6,
        }}>
          <span style={{fontSize:16,lineHeight:1}}>+</span> Thêm hàng hoá
        </button>
      </div>

      {/* ── Filter bar ─────────────────────────── */}
      <div style={{
        padding:'12px 28px',
        borderBottom:'1px solid rgba(90,130,60,0.18)',
        flexShrink:0,
        display:'flex', flexDirection:'column', gap:10,
        background:'rgba(10,22,10,0.50)',
      }}>
        {/* Search + advanced */}
        <div style={{display:'flex', alignItems:'center', gap:10}}>
          <div style={{
            display:'flex', alignItems:'center', gap:8,
            background:'rgba(10,22,10,0.65)',
            backdropFilter:'blur(8px)',
            border:'1px solid rgba(120,160,80,0.40)',
            borderRadius:10, padding:'10px 14px',
            flex:1, maxWidth:440,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.textM} strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Tìm theo tên / mã SKU / nhóm hàng..."
              style={{flex:1,border:'none',outline:'none',background:'transparent',fontSize:12.5,color:C.textP,fontFamily:'inherit'}}
            />
          </div>
          <button style={{
            padding:'10px 14px', borderRadius:10,
            background:'rgba(10,22,10,0.65)',
            border:'1px solid rgba(120,160,80,0.30)',
            color:C.textS, fontSize:12, cursor:'pointer', fontFamily:'inherit',
            display:'flex', alignItems:'center', gap:6,
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
            </svg>
            Bộ lọc nâng cao
          </button>
        </div>

        {/* Status tabs */}
        <div style={{display:'flex', gap:6, flexWrap:'wrap'}}>
          {STATUS_TABS.map(t=>(
            <button key={t.id} onClick={()=>setStatusTab(t.id)} style={{
              padding:'5px 16px', borderRadius:999,
              background: statusTab===t.id ? C.green : 'rgba(255,255,255,0.05)',
              border: statusTab===t.id ? `1px solid rgba(90,160,50,0.5)` : '1px solid rgba(90,130,60,0.20)',
              color: statusTab===t.id ? '#E8FFD0' : C.textS,
              fontSize:11, fontWeight: statusTab===t.id ? 700 : 500,
              cursor:'pointer', fontFamily:'inherit', letterSpacing:'0.06em',
              transition:'all 0.15s',
            }}>{t.l}</button>
          ))}
        </div>

        {/* Category tabs */}
        <div style={{display:'flex', gap:6, flexWrap:'wrap'}}>
          {CAT_TABS.map(t=>(
            <button key={t.id} onClick={()=>setCatTab(t.id)} style={{
              padding:'4px 12px', borderRadius:6,
              background: catTab===t.id ? 'rgba(58,107,42,0.30)' : 'rgba(255,255,255,0.04)',
              border: catTab===t.id ? '1px solid rgba(58,107,42,0.60)' : '1px solid rgba(90,130,60,0.15)',
              color: catTab===t.id ? '#A8C880' : C.textM,
              fontSize:11, fontWeight: catTab===t.id ? 600 : 400,
              cursor:'pointer', fontFamily:'inherit',
              transition:'all 0.15s',
            }}>{t.l}</button>
          ))}
        </div>
      </div>

      {/* ── Grid ───────────────────────────────── */}
      <div style={{flex:1, overflowY:'auto', padding:'20px 28px'}}>
        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(4,1fr)',
          gap:16,
        }}>
          {filtered.map(p=>{
            const st = STATUS_CFG[p.status];
            return (
              <div key={p.id}
                style={{
                  borderRadius:14,
                  background:'rgba(15,28,15,0.70)',
                  backdropFilter:'blur(16px) saturate(1.4)',
                  WebkitBackdropFilter:'blur(16px) saturate(1.4)',
                  border:'1px solid rgba(90,130,60,0.35)',
                  boxShadow:'0 8px 32px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.05)',
                  overflow:'hidden',
                  display:'flex', flexDirection:'column',
                  cursor:'pointer',
                  transition:'transform 0.20s ease, box-shadow 0.20s ease',
                }}
                onMouseEnter={e=>{
                  e.currentTarget.style.transform='translateY(-2px)';
                  e.currentTarget.style.boxShadow='0 0 0 1px rgba(201,168,76,0.4), 0 12px 40px rgba(0,0,0,0.50)';
                }}
                onMouseLeave={e=>{
                  e.currentTarget.style.transform='';
                  e.currentTarget.style.boxShadow='0 8px 32px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.05)';
                }}
              >
                {/* Khung vuông trắng chứa ảnh — aspect-ratio 1:1 */}
                <div style={{
                  width:'100%', aspectRatio:'1/1',
                  background:'#ffffff',
                  overflow:'hidden', position:'relative', flexShrink:0,
                }}>
                  {p.img
                    ? <img src={p.img} alt={p.name} style={{width:'100%',height:'100%',objectFit:'cover',display:'block'}}/>
                    : <ImgPlaceholder name={p.name}/>
                  }
                  {/* Status badge đè lên góc ảnh */}
                  <div style={{
                    position:'absolute', top:8, left:8,
                    padding:'3px 9px', borderRadius:999,
                    background: st.bg, color: st.color,
                    fontSize:9, fontWeight:700, letterSpacing:'0.06em',
                    boxShadow:'0 2px 8px rgba(0,0,0,0.30)',
                  }}>{st.label}</div>
                </div>

                {/* Card body */}
                <div style={{padding:'12px 14px 14px', display:'flex', flexDirection:'column', gap:7, flex:1}}>
                  {/* Tên sản phẩm */}
                  <div style={{fontSize:13.5, fontWeight:700, color:C.textP, letterSpacing:'-0.01em', lineHeight:1.3}}>{p.name}</div>

                  {/* Category tag */}
                  <div style={{display:'flex', gap:5, flexWrap:'wrap'}}>
                    <span style={{
                      fontSize:10, padding:'2px 8px', borderRadius:6,
                      background:'rgba(58,107,42,0.20)',
                      border:'1px solid rgba(58,107,42,0.50)',
                      color:'#A8C880', fontWeight:600, letterSpacing:'0.03em',
                    }}>{p.cat}</span>
                  </div>

                  {/* Meta info */}
                  <div style={{fontSize:11, color:C.textS, lineHeight:1.7}}>
                    {p.ncc != null && <div>{p.ncc} NCC · Tồn: <span style={{color:C.textP,fontWeight:500}}>{p.ton}</span></div>}
                    {p.kho != null && <div>{p.kho} kho · Tồn: <span style={{color:C.textP,fontWeight:500}}>{p.ton}</span></div>}
                    {p.hv  != null && <div>Tối đa <span style={{color:C.textP,fontWeight:500}}>{p.hv}</span> · {p.days}</div>}
                    {!p.ncc && !p.kho && !p.hv && p.ton && <div>Tồn: <span style={{color:C.textP,fontWeight:500}}>{p.ton}</span></div>}
                    {p.warn && (
                      <div style={{color:C.warn, display:'flex', alignItems:'flex-start', gap:4, marginTop:2}}>
                        <span style={{fontSize:10,marginTop:1}}>⚠</span>
                        <span style={{fontSize:10,lineHeight:1.4}}>{p.warn}</span>
                      </div>
                    )}
                  </div>

                  {/* Giá + Chi tiết */}
                  <div style={{
                    display:'flex', alignItems:'center', justifyContent:'space-between',
                    marginTop:'auto', paddingTop:10,
                    borderTop:'1px solid rgba(90,130,60,0.18)',
                  }}>
                    <span style={{fontSize:14, fontWeight:700, color:C.gold, letterSpacing:'-0.01em'}}>{p.price}</span>
                    <span style={{
                      fontSize:11.5, color:C.gold, fontWeight:500, cursor:'pointer',
                      textDecoration:'underline dotted',
                    }}>Chi tiết →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Footer status bar ──────────────────── */}
      <div style={{
        padding:'8px 28px',
        borderTop:'1px solid rgba(90,130,60,0.20)',
        display:'flex', alignItems:'center', gap:14,
        fontSize:11.5, color:C.textM,
        background:'rgba(5,12,5,0.90)',
        backdropFilter:'blur(20px)',
        flexShrink:0,
      }}>
        <span>Tổng <b style={{color:C.textP}}>166 hàng hoá</b></span>
        <span style={{color:C.textM}}>·</span>
        <span style={{color:'#4CAF50'}}>● 142 đang bán</span>
        <span style={{color:C.textM}}>·</span>
        <span style={{color:C.warn}}>● 8 sắp ngừng</span>
        <span style={{color:C.textM}}>·</span>
        <span style={{color:'#E53935'}}>● 4 đã ngừng</span>
        <span style={{color:C.textM}}>·</span>
        <span style={{color:C.textM}}>● 2 chưa hiệu lực</span>
        <div style={{flex:1}}/>
        <span style={{color:C.textM, fontSize:10.5}}>Wacho ERP · Cô Kinh Hiện Đại Design · Mockup 25/04/2026</span>
      </div>
    </div>
  );
}
window.V3Catalog = V3Catalog;
