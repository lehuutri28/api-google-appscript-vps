// Màn 17 — Máy móc thiết bị (Asset Register)
// 17A: Danh sách máy  |  17B: Detail máy  |  17C: QR code tag

// ============================================================
// DATA MẪU
// ============================================================
const MAY_DATA = [
  {
    id:'MÁY-001', ten:'Nồi nấu syrup #1', loai:'Nồi nấu', line:'Line 1 — Syrup',
    congSuat:'500L/mẻ · 18kW', hangSX:'Inox Việt Á', model:'NND-500-SS',
    ngayMua:'12/03/2020', nguyenGia:185000000, thoiGianKhauHao:10,
    giaTriConLai:92500000, gioChay:14280, trangThai:'ok',
    lastBt:'22/04/2026', nextBt:'22/05/2026', oee:87,
    soSuCo:3, chiPhiBtLuyKe:18400000,
    thongSo:[
      {k:'Dung tích',v:'500 L'},{k:'Công suất điện',v:'18 kW'},{k:'Áp suất',v:'2.5 bar'},
      {k:'Nhiệt độ max',v:'120°C'},{k:'Chất liệu',v:'SS 304'},{k:'Khuấy trộn',v:'Tốc độ biến tần'},
    ],
    lichBt:[
      {ngay:'22/04/2026',loai:'Định kỳ',nd:'Thay gioăng, kiểm tra van',nguoi:'Trần Văn Đức',tg:'2.5h',cp:1200000,ok:true},
      {ngay:'25/03/2026',loai:'Đột xuất',nd:'Van xả bị rỉ — thay mới',nguoi:'Trần Văn Đức',tg:'4h',cp:3800000,ok:true},
      {ngay:'22/02/2026',loai:'Định kỳ',nd:'Vệ sinh coil, kiểm tra motor khuấy',nguoi:'Nguyễn Văn Phong',tg:'3h',cp:900000,ok:true},
    ],
  },
  {
    id:'MÁY-002', ten:'Máy lọc tinh syrup', loai:'Máy lọc', line:'Line 1 — Syrup',
    congSuat:'300L/h · 5.5kW', hangSX:'PALL Vietnam', model:'PF-300-HF',
    ngayMua:'15/06/2021', nguyenGia:220000000, thoiGianKhauHao:8,
    giaTriConLai:165000000, gioChay:9840, trangThai:'ok',
    lastBt:'18/04/2026', nextBt:'18/06/2026', oee:98,
    soSuCo:1, chiPhiBtLuyKe:4200000,
    thongSo:[
      {k:'Lưu lượng',v:'300 L/h'},{k:'Độ lọc',v:'0.2 µm'},{k:'Áp suất',v:'6 bar'},
      {k:'Công suất',v:'5.5 kW'},{k:'Chất liệu',v:'SS 316L'},{k:'Màng lọc',v:'PTFE'},
    ],
    lichBt:[
      {ngay:'18/04/2026',loai:'Định kỳ',nd:'Thay màng lọc 0.2µm',nguoi:'Nguyễn Văn Phong',tg:'1.5h',cp:4200000,ok:true},
      {ngay:'18/01/2026',loai:'Định kỳ',nd:'Thay màng lọc, vệ sinh housing',nguoi:'Nguyễn Văn Phong',tg:'2h',cp:3900000,ok:true},
    ],
  },
  {
    id:'MÁY-003', ten:'Bồn ủ trà #1', loai:'Bồn ủ', line:'Line 2 — Trà',
    congSuat:'800L · 12kW', hangSX:'Inox Phương Nam', model:'BU-800-PN',
    ngayMua:'08/01/2021', nguyenGia:145000000, thoiGianKhauHao:10,
    giaTriConLai:101500000, gioChay:12560, trangThai:'ok',
    lastBt:'10/04/2026', nextBt:'10/05/2026', oee:94,
    soSuCo:2, chiPhiBtLuyKe:8700000,
    thongSo:[
      {k:'Dung tích',v:'800 L'},{k:'Nhiệt độ ủ',v:'35–40°C'},{k:'Cảm biến',v:'PT100 x4'},
      {k:'Công suất gia nhiệt',v:'12 kW'},{k:'Chất liệu',v:'SS 304'},{k:'Cửa vệ sinh',v:'Manholes DN500'},
    ],
    lichBt:[
      {ngay:'10/04/2026',loai:'Định kỳ',nd:'Vệ sinh CIP, kiểm tra sensor nhiệt',nguoi:'Trần Văn Đức',tg:'3h',cp:1100000,ok:true},
    ],
  },
  {
    id:'MÁY-004', ten:'Bồn ủ trà #2', loai:'Bồn ủ', line:'Line 2 — Trà',
    congSuat:'800L · 12kW', hangSX:'Inox Phương Nam', model:'BU-800-PN',
    ngayMua:'08/01/2021', nguyenGia:145000000, thoiGianKhauHao:10,
    giaTriConLai:101500000, gioChay:11820, trangThai:'fault',
    lastBt:'21/03/2026', nextBt:'QUÁ HẠN', oee:76,
    soSuCo:5, chiPhiBtLuyKe:22100000,
    thongSo:[
      {k:'Dung tích',v:'800 L'},{k:'Nhiệt độ ủ',v:'35–40°C'},{k:'Cảm biến',v:'PT100 x4'},
      {k:'Công suất gia nhiệt',v:'12 kW'},{k:'Chất liệu',v:'SS 304'},{k:'Cửa vệ sinh',v:'Manholes DN500'},
    ],
    lichBt:[
      {ngay:'24/04/2026',loai:'Đột xuất',nd:'Sensor nhiệt PT100 #3 sai lệch +2°C — đang chờ linh kiện',nguoi:'Trần Văn Đức',tg:'—',cp:0,ok:false},
      {ngay:'21/03/2026',loai:'Định kỳ',nd:'Vệ sinh CIP — phát hiện vết ăn mòn nhẹ vỏ ngoài',nguoi:'Trần Văn Đức',tg:'3.5h',cp:1800000,ok:true},
    ],
  },
  {
    id:'MÁY-005', ten:'Máy nghiền bột', loai:'Máy nghiền', line:'Line 3 — Bột',
    congSuat:'200kg/h · 22kW', hangSX:'Bühler AG', model:'DLAB-200',
    ngayMua:'20/07/2019', nguyenGia:380000000, thoiGianKhauHao:12,
    giaTriConLai:222000000, gioChay:18440, trangThai:'warn',
    lastBt:'25/03/2026', nextBt:'25/04/2026', oee:89,
    soSuCo:4, chiPhiBtLuyKe:31200000,
    thongSo:[
      {k:'Năng suất',v:'200 kg/h'},{k:'Độ mịn',v:'80–200 mesh'},{k:'Công suất',v:'22 kW'},
      {k:'Vật liệu dao',v:'Tungsten Carbide'},{k:'Làm mát',v:'Nước vòng kín'},{k:'Tiêu chuẩn',v:'GMP/FDA'},
    ],
    lichBt:[
      {ngay:'25/03/2026',loai:'Định kỳ',nd:'Mài dao, thay vòng bi trục chính',nguoi:'Nguyễn Văn Phong',tg:'5h',cp:8400000,ok:true},
      {ngay:'20/01/2026',loai:'Đột xuất',nd:'Rung bất thường — cân bằng lại rotor',nguoi:'KTV Bühler',tg:'6h',cp:12000000,ok:true},
    ],
  },
  {
    id:'MÁY-006', ten:'Máy chiết chai tự động', loai:'Máy chiết rót', line:'Line 4 — Đóng gói',
    congSuat:'2400 chai/h · 8.5kW', hangSX:'Zenith Machinery', model:'ZF-2400L',
    ngayMua:'14/04/2022', nguyenGia:420000000, thoiGianKhauHao:10,
    giaTriConLai:294000000, gioChay:7680, trangThai:'ok',
    lastBt:'12/04/2026', nextBt:'26/04/2026', oee:93,
    soSuCo:2, chiPhiBtLuyKe:9800000,
    thongSo:[
      {k:'Năng suất',v:'2,400 chai/h'},{k:'Thể tích',v:'250ml–2L'},{k:'Độ chính xác',v:'±0.5%'},
      {k:'Công suất',v:'8.5 kW'},{k:'Đầu chiết',v:'16 vòi'},{k:'Vệ sinh',v:'CIP tự động'},
    ],
    lichBt:[
      {ngay:'12/04/2026',loai:'Định kỳ',nd:'Vệ sinh toàn bộ đầu chiết, kiểm tra seal',nguoi:'Nguyễn Văn Phong',tg:'4h',cp:2200000,ok:true},
    ],
  },
  {
    id:'MÁY-007', ten:'Máy đóng gói bột tự động', loai:'Máy đóng gói', line:'Line 3 — Bột',
    congSuat:'60 gói/ph · 11kW', hangSX:'Nichrome India', model:'N-FFS-60',
    ngayMua:'30/09/2020', nguyenGia:310000000, thoiGianKhauHao:10,
    giaTriConLai:170500000, gioChay:13200, trangThai:'ok',
    lastBt:'20/04/2026', nextBt:'20/05/2026', oee:91,
    soSuCo:3, chiPhiBtLuyKe:14600000,
    thongSo:[
      {k:'Năng suất',v:'60 gói/ph'},{k:'Trọng lượng',v:'5g–1kg'},{k:'Màng dùng',v:'BOPP/PET/NY'},
      {k:'Hàn nhiệt',v:'3 cặp dao'},{k:'Công suất',v:'11 kW'},{k:'Bộ cân',v:'Multihead 14 đầu'},
    ],
    lichBt:[
      {ngay:'20/04/2026',loai:'Định kỳ',nd:'Thay dao hàn, kiểm tra bộ cân',nguoi:'Trần Văn Đức',tg:'3h',cp:3600000,ok:true},
    ],
  },
  {
    id:'MÁY-008', ten:'Máy dán nhãn', loai:'Máy dán nhãn', line:'Line 4 — Đóng gói',
    congSuat:'3000 chai/h · 2.2kW', hangSX:'Herma GmbH', model:'H400A',
    ngayMua:'14/04/2022', nguyenGia:95000000, thoiGianKhauHao:8,
    giaTriConLai:71250000, gioChay:7680, trangThai:'ok',
    lastBt:'12/04/2026', nextBt:'12/05/2026', oee:99,
    soSuCo:1, chiPhiBtLuyKe:1200000,
    thongSo:[
      {k:'Năng suất',v:'3,000 chai/h'},{k:'Độ chính xác',v:'±0.1mm'},{k:'Nhãn',v:'Wrap-around'},
      {k:'Công suất',v:'2.2 kW'},{k:'Cảm biến',v:'Fiber optic'},{k:'Xuất xứ',v:'Đức'},
    ],
    lichBt:[
      {ngay:'12/04/2026',loai:'Định kỳ',nd:'Vệ sinh đầu dán, căn chỉnh lại sensor',nguoi:'Nguyễn Văn Phong',tg:'1h',cp:350000,ok:true},
    ],
  },
  {
    id:'MÁY-009', ten:'Detector kim loại', loai:'Detector', line:'Line 3 — Bột',
    congSuat:'60 gói/ph · 0.3kW', hangSX:'Mettler-Toledo', model:'Safeline Profile',
    ngayMua:'30/09/2020', nguyenGia:145000000, thoiGianKhauHao:10,
    giaTriConLai:79750000, gioChay:13200, trangThai:'ok',
    lastBt:'01/04/2026', nextBt:'01/07/2026', oee:100,
    soSuCo:0, chiPhiBtLuyKe:2400000,
    thongSo:[
      {k:'Độ nhạy Fe',v:'≥1.0mm'},{k:'Độ nhạy Non-Fe',v:'≥1.2mm'},{k:'Độ nhạy SS',v:'≥2.0mm'},
      {k:'Băng tải',v:'400mm × 200mm'},{k:'Reject',v:'Tự động đẩy'},{k:'Chuẩn',v:'HACCP + BRC'},
    ],
    lichBt:[
      {ngay:'01/04/2026',loai:'Định kỳ',nd:'Hiệu chuẩn bằng mẫu chuẩn Fe/Non-Fe/SS',nguoi:'QC Nguyễn T.Mai',tg:'1h',cp:0,ok:true},
    ],
  },
  {
    id:'MÁY-010', ten:'Máy sấy hương trà', loai:'Máy sấy', line:'Line 2 — Trà',
    congSuat:'120kg/mẻ · 35kW', hangSX:'Buchi Switzerland', model:'Mini-Spray B-290',
    ngayMua:'22/11/2022', nguyenGia:890000000, thoiGianKhauHao:12,
    giaTriConLai:741700000, gioChay:5120, trangThai:'ok',
    lastBt:'15/04/2026', nextBt:'15/05/2026', oee:95,
    soSuCo:1, chiPhiBtLuyKe:12600000,
    thongSo:[
      {k:'Công suất',v:'120 kg/mẻ'},{k:'Nhiệt độ vào',v:'160–180°C'},{k:'Nhiệt độ ra',v:'80–90°C'},
      {k:'Độ ẩm TP',v:'≤5%'},{k:'Hiệu suất thu hồi',v:'≥95%'},{k:'Lọc HEPA',v:'H14'},
    ],
    lichBt:[
      {ngay:'15/04/2026',loai:'Định kỳ',nd:'Thay tấm lọc HEPA, vệ sinh buồng sấy',nguoi:'KTV Buchi',tg:'6h',cp:12600000,ok:true},
    ],
  },
];

const LINE_COLORS = {
  'Line 1 — Syrup': '#6b8e4e',
  'Line 2 — Trà': '#5a7a8a',
  'Line 3 — Bột': '#c89838',
  'Line 4 — Đóng gói': '#c77b5a',
};

const STATUS_MAP = {
  ok: {label:'Hoạt động', color:'#6b8e4e', bg:'#6b8e4e18', dot:'#6b8e4e'},
  warn: {label:'Sắp BT', color:'#c89838', bg:'#c8983818', dot:'#c89838'},
  fault: {label:'Lỗi', color:'#c77b5a', bg:'#c77b5a18', dot:'#c77b5a'},
};

// ============================================================
// SHARED MINI COMPONENTS
// ============================================================
const OeeRing = ({pct, size=52, color}) => {
  const r = (size-6)/2, circ = 2*Math.PI*r;
  const fill = circ * pct/100;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(45,42,30,0.08)" strokeWidth={5}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={5}
        strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}/>
      <text x={size/2} y={size/2+4} textAnchor="middle" fontSize={11} fontWeight={700} fill={color} fontFamily="Inter,sans-serif">{pct}%</text>
    </svg>
  );
};

const StatusDot = ({status, size=7}) => (
  <span style={{display:'inline-block', width:size, height:size, borderRadius:'50%',
    background:STATUS_MAP[status].dot,
    boxShadow: status==='fault'?`0 0 0 3px ${STATUS_MAP[status].dot}30`:'none'}}/>
);

// ============================================================
// 17A — DANH SÁCH MÁY
// ============================================================
window.V3MayMocList = function V3MayMocList() {
  const [view, setView] = React.useState('grid'); // 'grid' | 'list'
  const [filterLine, setFilterLine] = React.useState('Tất cả');
  const [filterStatus, setFilterStatus] = React.useState('Tất cả');
  const [search, setSearch] = React.useState('');

  const lines = ['Tất cả','Line 1 — Syrup','Line 2 — Trà','Line 3 — Bột','Line 4 — Đóng gói'];
  const statuses = ['Tất cả','ok','warn','fault'];

  const filtered = MAY_DATA.filter(m => {
    const matchLine = filterLine==='Tất cả' || m.line===filterLine;
    const matchSt = filterStatus==='Tất cả' || m.trangThai===filterStatus;
    const matchQ = !search || m.ten.toLowerCase().includes(search.toLowerCase()) || m.id.includes(search.toUpperCase());
    return matchLine && matchSt && matchQ;
  });

  const kpis = [
    {l:'Tổng thiết bị', v:MAY_DATA.length, s:'10 máy · 4 line', c:V3.TEA_DK},
    {l:'Đang hoạt động', v:MAY_DATA.filter(m=>m.trangThai==='ok').length, s:'tốt', c:V3.TEA_DK},
    {l:'Sắp bảo trì', v:MAY_DATA.filter(m=>m.trangThai==='warn').length, s:'cần lên lịch', c:V3.WARN},
    {l:'Đang lỗi', v:MAY_DATA.filter(m=>m.trangThai==='fault').length, s:'ưu tiên xử lý', c:V3.CLAY_DK},
    {l:'OEE trung bình', v:Math.round(MAY_DATA.reduce((a,m)=>a+m.oee,0)/MAY_DATA.length)+'%', s:'↑ vs tháng 3', c:V3.TEA_DK},
    {l:'Chi phí BT lũy kế', v:'125M đ', s:'ytd 2026', c:V3.INK},
  ];

  return (
    <V3Shell label="17A Danh sách máy">
      <SxMiniSide active={5}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="Máy móc thiết bị" actions={
          <>
            <div style={{display:'flex', background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.85)', borderRadius:9, overflow:'hidden'}}>
              {['grid','list'].map(v=>(
                <button key={v} onClick={()=>setView(v)} style={{padding:'7px 13px', background:view===v?V3.TEA_DK:'transparent', color:view===v?V3.CREAM:V3.INK, border:'none', fontSize:12, cursor:'pointer', fontFamily:'inherit', fontWeight:600}}>
                  {v==='grid'?'▦ Grid':'☰ List'}
                </button>
              ))}
            </div>
            <button style={{padding:'8px 14px', borderRadius:9, background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Thêm máy</button>
          </>
        }/>

        <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0, padding:'14px 20px', gap:12, overflow:'auto'}}>
          {/* KPI row */}
          <div style={{display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:9}}>
            {kpis.map((k,i)=>(
              <div key={i} style={{padding:'10px 12px', borderRadius:12, ...V3.glass}}>
                <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase'}}>{k.l}</div>
                <div style={{fontSize:22, fontWeight:800, color:k.c, letterSpacing:'-0.02em', marginTop:2}}>{k.v}</div>
                <div style={{fontSize:9.5, color:V3.INK_SOFT}}>{k.s}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div style={{display:'flex', gap:10, alignItems:'center', flexWrap:'wrap'}}>
            <div style={{...V3.glass, borderRadius:9, padding:'7px 12px', display:'flex', alignItems:'center', gap:7, flex:'0 0 200px'}}>
              <span style={{fontSize:12, color:V3.INK_MUTE}}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm máy, mã..." style={{border:'none', outline:'none', background:'transparent', fontSize:11, fontFamily:'inherit', color:V3.INK, width:'100%'}}/>
            </div>
            <div style={{display:'flex', gap:5}}>
              {lines.map(l=>(
                <button key={l} onClick={()=>setFilterLine(l)} style={{padding:'6px 11px', borderRadius:16, background:filterLine===l?V3.TEA_DK:'rgba(255,255,255,0.6)', color:filterLine===l?V3.CREAM:V3.INK, border:'1px solid rgba(255,255,255,0.85)', fontSize:10.5, cursor:'pointer', fontFamily:'inherit', fontWeight:500, whiteSpace:'nowrap'}}>
                  {l==='Tất cả'?'Tất cả':l.split('—')[0].trim()}
                </button>
              ))}
            </div>
            <div style={{display:'flex', gap:5}}>
              {statuses.map(s=>(
                <button key={s} onClick={()=>setFilterStatus(s)} style={{padding:'6px 11px', borderRadius:16, background:filterStatus===s?(s==='Tất cả'?V3.INK_SOFT:STATUS_MAP[s].dot):'rgba(255,255,255,0.6)', color:filterStatus===s?V3.CREAM:V3.INK, border:'1px solid rgba(255,255,255,0.85)', fontSize:10.5, cursor:'pointer', fontFamily:'inherit', fontWeight:500}}>
                  {s==='Tất cả'?'Mọi trạng thái':STATUS_MAP[s].label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid / List */}
          {view==='grid' ? (
            <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12}}>
              {filtered.map(m=>{
                const st = STATUS_MAP[m.trangThai];
                const lineColor = LINE_COLORS[m.line] || V3.TEA_DK;
                const pctKhauHao = Math.round((1 - m.giaTriConLai/m.nguyenGia)*100);
                return (
                  <div key={m.id} style={{...V3.glass, borderRadius:14, overflow:'hidden', cursor:'pointer', transition:'box-shadow 0.2s'}}>
                    {/* Header stripe */}
                    <div style={{height:5, background:`linear-gradient(90deg, ${lineColor}, ${lineColor}88)`}}/>
                    <div style={{padding:'12px 14px'}}>
                      {/* Icon + status */}
                      <div style={{display:'flex', alignItems:'flex-start', gap:10, marginBottom:10}}>
                        <div style={{width:44, height:44, borderRadius:11, background:`linear-gradient(135deg, ${lineColor}25, ${lineColor}10)`, border:`1.5px solid ${lineColor}35`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0}}>
                          {m.loai==='Nồi nấu'?'🫕':m.loai==='Máy lọc'?'🔬':m.loai==='Bồn ủ'?'🧪':m.loai==='Máy nghiền'?'⚙️':m.loai==='Máy chiết rót'?'🧴':m.loai==='Máy đóng gói'?'📦':m.loai==='Máy dán nhãn'?'🏷️':m.loai==='Detector'?'🔍':'🔧'}
                        </div>
                        <div style={{flex:1, minWidth:0}}>
                          <div style={{fontSize:10, fontFamily:'monospace', color:V3.INK_MUTE, fontWeight:700}}>{m.id}</div>
                          <div style={{fontSize:12.5, fontWeight:700, color:V3.INK, lineHeight:1.3, marginTop:1}}>{m.ten}</div>
                          <div style={{fontSize:9.5, color:lineColor, fontWeight:600, marginTop:2}}>{m.line.split('—')[1]?.trim()}</div>
                        </div>
                        <div style={{display:'flex', alignItems:'center', gap:4, padding:'3px 8px', borderRadius:8, background:st.bg, flexShrink:0}}>
                          <StatusDot status={m.trangThai} size={6}/>
                          <span style={{fontSize:9.5, color:st.color, fontWeight:700}}>{st.label}</span>
                        </div>
                      </div>

                      {/* OEE + thống số */}
                      <div style={{display:'flex', alignItems:'center', gap:12, padding:'8px 10px', borderRadius:9, background:'rgba(45,42,30,0.04)', marginBottom:10}}>
                        <OeeRing pct={m.oee} size={48} color={m.oee>=90?V3.TEA_DK:m.oee>=80?V3.WARN:V3.CLAY_DK}/>
                        <div style={{flex:1}}>
                          <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase', letterSpacing:0.3}}>Công suất</div>
                          <div style={{fontSize:10.5, color:V3.INK, fontWeight:600, marginTop:1}}>{m.congSuat}</div>
                          <div style={{fontSize:9.5, color:V3.INK_SOFT, marginTop:2}}>{m.gioChay.toLocaleString('vi-VN')}h tích lũy</div>
                        </div>
                      </div>

                      {/* Khấu hao bar */}
                      <div style={{marginBottom:10}}>
                        <div style={{display:'flex', justifyContent:'space-between', fontSize:9.5, color:V3.INK_SOFT, marginBottom:4}}>
                          <span>Khấu hao {pctKhauHao}%</span>
                          <span style={{color:V3.INK, fontWeight:600}}>{(m.giaTriConLai/1e6).toFixed(0)}M đ còn lại</span>
                        </div>
                        <div style={{height:4, borderRadius:2, background:'rgba(45,42,30,0.08)', overflow:'hidden'}}>
                          <div style={{height:'100%', width:pctKhauHao+'%', borderRadius:2, background:pctKhauHao>80?V3.CLAY_DK:pctKhauHao>50?V3.WARN:V3.TEA_DK}}/>
                        </div>
                      </div>

                      {/* BT info */}
                      <div style={{display:'flex', justifyContent:'space-between', fontSize:10, color:V3.INK_SOFT, padding:'6px 0', borderTop:'1px dashed rgba(45,42,30,0.08)'}}>
                        <div>BT gần nhất: <b style={{color:V3.INK}}>{m.lastBt}</b></div>
                        <div>Tiếp theo: <b style={{color:m.trangThai==='fault'?V3.CLAY_DK:m.trangThai==='warn'?V3.WARN:V3.INK}}>{m.nextBt}</b></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* LIST VIEW */
            <div style={{...V3.glass, borderRadius:14}}>
              <div style={{display:'grid', gridTemplateColumns:'90px 1.8fr 1.4fr 100px 60px 90px 90px 90px 90px', gap:8, padding:'10px 14px', fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.4, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
                <div>Mã</div><div>Tên máy</div><div>Line</div><div>Trạng thái</div><div style={{textAlign:'center'}}>OEE</div><div style={{textAlign:'right'}}>Giờ chạy</div><div style={{textAlign:'right'}}>BT cuối</div><div style={{textAlign:'right'}}>BT tiếp</div><div style={{textAlign:'right'}}>Chi phí BT</div>
              </div>
              {filtered.map((m,i)=>{
                const st = STATUS_MAP[m.trangThai];
                return (
                  <div key={m.id} style={{display:'grid', gridTemplateColumns:'90px 1.8fr 1.4fr 100px 60px 90px 90px 90px 90px', gap:8, padding:'10px 14px', alignItems:'center', borderBottom:i<filtered.length-1?'1px dashed rgba(45,42,30,0.06)':'none', cursor:'pointer'}}>
                    <div style={{fontSize:10.5, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{m.id}</div>
                    <div>
                      <div style={{fontSize:11.5, color:V3.INK, fontWeight:600}}>{m.ten}</div>
                      <div style={{fontSize:9.5, color:V3.INK_MUTE}}>{m.loai} · {m.hangSX}</div>
                    </div>
                    <div style={{fontSize:10.5, color:LINE_COLORS[m.line]||V3.INK, fontWeight:600}}>{m.line}</div>
                    <div style={{display:'flex', alignItems:'center', gap:5}}>
                      <StatusDot status={m.trangThai}/>
                      <span style={{fontSize:10.5, color:st.color, fontWeight:600}}>{st.label}</span>
                    </div>
                    <div style={{textAlign:'center'}}><OeeRing pct={m.oee} size={38} color={m.oee>=90?V3.TEA_DK:m.oee>=80?V3.WARN:V3.CLAY_DK}/></div>
                    <div style={{textAlign:'right', fontSize:11, color:V3.INK_SOFT, fontVariantNumeric:'tabular-nums'}}>{m.gioChay.toLocaleString('vi-VN')}h</div>
                    <div style={{textAlign:'right', fontSize:10.5, color:V3.INK, fontFamily:'monospace'}}>{m.lastBt}</div>
                    <div style={{textAlign:'right', fontSize:10.5, color:m.trangThai==='fault'?V3.CLAY_DK:m.trangThai==='warn'?V3.WARN:V3.INK, fontFamily:'monospace', fontWeight:m.trangThai!=='ok'?700:400}}>{m.nextBt}</div>
                    <div style={{textAlign:'right', fontSize:11, color:V3.INK, fontVariantNumeric:'tabular-nums'}}>{(m.chiPhiBtLuyKe/1e6).toFixed(1)}M đ</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </V3Shell>
  );
};

// ============================================================
// 17B — DETAIL MÁY
// ============================================================
window.V3MayMocDetail = function V3MayMocDetail() {
  const [selId, setSelId] = React.useState('MÁY-004'); // bồn ủ #2 đang lỗi
  const [tab, setTab] = React.useState('overview');
  const m = MAY_DATA.find(x=>x.id===selId) || MAY_DATA[0];
  const st = STATUS_MAP[m.trangThai];
  const lineColor = LINE_COLORS[m.line] || V3.TEA_DK;
  const pctKhauHao = Math.round((1 - m.giaTriConLai/m.nguyenGia)*100);
  const namConLai = m.thoiGianKhauHao - Math.round(pctKhauHao/100*m.thoiGianKhauHao);

  // OEE mini chart — 12 tháng giả lập
  const oeeHistory = [82,85,88,84,87,89,91,86,90,88,79,m.oee].map((v,i)=>({m:`T${i+5>12?i-7:i+5}`,v}));

  return (
    <V3Shell label="17B Chi tiết máy">
      <SxMiniSide active={5}/>
      <div style={{flex:1, display:'flex', minWidth:0}}>
        {/* Left nav panel — mini list */}
        <div style={{width:200, flexShrink:0, background:'rgba(255,252,245,0.5)', borderRight:'1px solid rgba(255,255,255,0.85)', padding:'12px 8px', overflow:'auto', display:'flex', flexDirection:'column', gap:4}}>
          <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase', padding:'0 6px', marginBottom:4}}>Chọn máy</div>
          {MAY_DATA.map(x=>{
            const s = STATUS_MAP[x.trangThai];
            return (
              <div key={x.id} onClick={()=>setSelId(x.id)} style={{padding:'8px 10px', borderRadius:10, cursor:'pointer', background:selId===x.id?`${V3.TEA_DK}15`:'transparent', border:selId===x.id?`1px solid ${V3.TEA_DK}30`:'1px solid transparent'}}>
                <div style={{display:'flex', alignItems:'center', gap:6}}>
                  <StatusDot status={x.trangThai} size={6}/>
                  <div style={{fontSize:10, fontFamily:'monospace', color:V3.INK_MUTE, fontWeight:700}}>{x.id}</div>
                </div>
                <div style={{fontSize:11, color:V3.INK, fontWeight:600, marginTop:2, lineHeight:1.3}}>{x.ten}</div>
                <div style={{fontSize:9.5, color:LINE_COLORS[x.line]||V3.INK, marginTop:1}}>{x.line.split('—')[1]?.trim()}</div>
              </div>
            );
          })}
        </div>

        {/* Main content */}
        <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
          <SxTopbar crumb={`${m.id} · ${m.ten}`} actions={
            <>
              <button style={{padding:'7px 12px', borderRadius:9, background:'rgba(255,255,255,0.7)', border:'1px solid rgba(45,42,30,0.1)', fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.INK}}>🖨 In QR tag</button>
              <button style={{padding:'7px 12px', borderRadius:9, background:`${V3.CLAY_DK}18`, border:`1px solid ${V3.CLAY_DK}30`, fontSize:11, cursor:'pointer', fontFamily:'inherit', color:V3.CLAY_DK, fontWeight:600}}>⚠ Báo sự cố</button>
              <button style={{padding:'8px 14px', borderRadius:9, background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Tạo lệnh BT</button>
            </>
          }/>

          {/* Alert nếu đang lỗi */}
          {m.trangThai==='fault' && (
            <div style={{margin:'10px 20px 0', padding:'10px 14px', borderRadius:10, background:`${V3.CLAY_DK}15`, border:`1px solid ${V3.CLAY_DK}40`, display:'flex', alignItems:'center', gap:10}}>
              <span style={{fontSize:18}}>🚨</span>
              <div style={{flex:1}}>
                <div style={{fontSize:11.5, fontWeight:700, color:V3.CLAY_DK}}>Thiết bị đang có sự cố — ưu tiên xử lý</div>
                <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:2}}>Ticket #142 đang mở · Sensor nhiệt PT100 #3 sai lệch · Trần Văn Đức đang xử lý</div>
              </div>
              <button style={{padding:'6px 12px', borderRadius:8, background:V3.CLAY_DK, border:'none', color:V3.CREAM, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Xem CAPA →</button>
            </div>
          )}

          {m.trangThai==='warn' && (
            <div style={{margin:'10px 20px 0', padding:'10px 14px', borderRadius:10, background:`${V3.WARN}15`, border:`1px solid ${V3.WARN}40`, display:'flex', alignItems:'center', gap:10}}>
              <span style={{fontSize:18}}>⏰</span>
              <div style={{flex:1, fontSize:11, color:V3.INK}}>Đến hạn bảo trì định kỳ hôm nay (<b>25/04/2026</b>) — vui lòng lên lịch ngay</div>
              <button style={{padding:'6px 12px', borderRadius:8, background:V3.WARN, border:'none', color:V3.CREAM, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>Lên lịch BT</button>
            </div>
          )}

          <div style={{flex:1, overflow:'auto', padding:'14px 20px', display:'flex', flexDirection:'column', gap:12}}>
            {/* Hero card */}
            <div style={{...V3.glass, borderRadius:16, overflow:'hidden'}}>
              <div style={{height:4, background:`linear-gradient(90deg, ${lineColor}, ${lineColor}55)`}}/>
              <div style={{padding:'14px 18px', display:'flex', gap:18, alignItems:'flex-start'}}>
                {/* Placeholder image */}
                <div style={{width:130, height:100, borderRadius:12, background:`linear-gradient(135deg, ${lineColor}20, ${lineColor}08)`, border:`1.5px dashed ${lineColor}40`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontSize:36, flexShrink:0, color:lineColor}}>
                  {m.loai==='Nồi nấu'?'🫕':m.loai==='Máy lọc'?'🔬':m.loai==='Bồn ủ'?'🧪':m.loai==='Máy nghiền'?'⚙️':m.loai==='Máy chiết rót'?'🧴':m.loai==='Máy đóng gói'?'📦':m.loai==='Máy dán nhãn'?'🏷️':m.loai==='Detector'?'🔍':'🔧'}
                  <div style={{fontSize:9, color:lineColor, fontWeight:600, marginTop:4}}>Hình minh họa</div>
                </div>
                <div style={{flex:1}}>
                  <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:4}}>
                    <span style={{fontSize:11, fontFamily:'monospace', color:V3.INK_MUTE, fontWeight:700}}>{m.id}</span>
                    <span style={{fontSize:9.5, color:st.color, background:st.bg, padding:'2px 8px', borderRadius:6, fontWeight:700}}>{st.label}</span>
                    <span style={{fontSize:9.5, color:lineColor, background:`${lineColor}15`, padding:'2px 8px', borderRadius:6, fontWeight:600}}>{m.line}</span>
                  </div>
                  <div style={{fontSize:22, fontWeight:800, color:V3.INK, letterSpacing:'-0.02em', marginBottom:2}}>{m.ten}</div>
                  <div style={{fontSize:11, color:V3.INK_SOFT}}>{m.hangSX} · Model <b style={{color:V3.INK, fontFamily:'monospace'}}>{m.model}</b></div>
                  <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:2}}>Ngày mua: {m.ngayMua} · Thời gian khấu hao: {m.thoiGianKhauHao} năm · Nguyên giá: <b style={{color:V3.INK}}>{(m.nguyenGia/1e6).toFixed(0)}M đ</b></div>
                </div>
                {/* KPI mini row */}
                <div style={{display:'flex', flexDirection:'column', gap:8, flexShrink:0}}>
                  <div style={{textAlign:'center'}}>
                    <OeeRing pct={m.oee} size={64} color={m.oee>=90?V3.TEA_DK:m.oee>=80?V3.WARN:V3.CLAY_DK}/>
                    <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, marginTop:2}}>OEE THÁNG NÀY</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{display:'flex', gap:4}}>
              {[{k:'overview',l:'Tổng quan'},{k:'specs',l:'Thông số kỹ thuật'},{k:'bt',l:`Lịch sử BT (${m.lichBt.length})`},{k:'cost',l:'Chi phí & khấu hao'}].map(t=>(
                <button key={t.k} onClick={()=>setTab(t.k)} style={{padding:'8px 14px', borderRadius:9, background:tab===t.k?V3.TEA_DK:'rgba(255,255,255,0.65)', color:tab===t.k?V3.CREAM:V3.INK, border:'1px solid rgba(255,255,255,0.85)', fontSize:11.5, cursor:'pointer', fontFamily:'inherit', fontWeight:600}}>
                  {t.l}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {tab==='overview' && (
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12}}>
                {/* Giờ chạy */}
                <div style={{...V3.glass, borderRadius:14, padding:14}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:10}}>⏱ Giờ hoạt động</div>
                  <div style={{fontSize:30, fontWeight:800, color:V3.TEA_DK, letterSpacing:'-0.02em'}}>{m.gioChay.toLocaleString('vi-VN')}<span style={{fontSize:14, fontWeight:500, color:V3.INK_SOFT}}> h</span></div>
                  <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:4}}>Tích lũy từ ngày mua</div>
                  <div style={{marginTop:10, fontSize:10.5, color:V3.INK_SOFT, display:'flex', flexDirection:'column', gap:4}}>
                    <div style={{display:'flex', justifyContent:'space-between'}}><span>Tháng này:</span><b style={{color:V3.INK}}>~360 h</b></div>
                    <div style={{display:'flex', justifyContent:'space-between'}}><span>Số sự cố gặp:</span><b style={{color:m.soSuCo>3?V3.CLAY_DK:V3.INK}}>{m.soSuCo} lần</b></div>
                    <div style={{display:'flex', justifyContent:'space-between'}}><span>MTTR TB:</span><b style={{color:V3.INK}}>2.4 h</b></div>
                  </div>
                </div>
                {/* OEE trend */}
                <div style={{...V3.glass, borderRadius:14, padding:14}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:8}}>📈 OEE 12 tháng qua</div>
                  <svg viewBox="0 0 180 80" style={{width:'100%', height:80}}>
                    {oeeHistory.map((d,i)=>(
                      <rect key={i} x={i*15} y={80-d.v*0.72} width={12} height={d.v*0.72}
                        fill={d.v>=90?V3.TEA_DK:d.v>=80?V3.WARN:V3.CLAY_DK} opacity={i===11?1:0.7} rx={2}/>
                    ))}
                    <line x1={0} y1={80-80*0.72} x2={180} y2={80-80*0.72} stroke={V3.INK_MUTE} strokeDasharray="3 3" strokeWidth={0.8}/>
                    <text x={182} y={80-80*0.72+3} fontSize={7} fill={V3.INK_MUTE}>80%</text>
                  </svg>
                  <div style={{display:'flex', justifyContent:'space-between', fontSize:9.5, color:V3.INK_SOFT, marginTop:4}}>
                    <span>T5/2025</span><span style={{color:m.oee>=90?V3.TEA_DK:V3.WARN, fontWeight:700}}>Hiện tại: {m.oee}%</span>
                  </div>
                </div>
                {/* Next BT */}
                <div style={{...V3.glass, borderRadius:14, padding:14}}>
                  <div style={{fontSize:11, fontWeight:700, color:V3.INK, marginBottom:10}}>🔧 Bảo trì tiếp theo</div>
                  <div style={{fontSize:22, fontWeight:800, color:m.trangThai==='fault'?V3.CLAY_DK:m.trangThai==='warn'?V3.WARN:V3.TEA_DK}}>{m.nextBt}</div>
                  <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:4}}>BT gần nhất: {m.lastBt}</div>
                  <div style={{marginTop:10, padding:8, borderRadius:8, background:`${V3.TEA}10`, fontSize:10, color:V3.INK, lineHeight:1.5}}>
                    Chu kỳ BT định kỳ: mỗi {m.loai==='Máy lọc'?'60':m.loai==='Detector'?'90':'30'} ngày<br/>
                    Chi phí BT lũy kế: <b style={{color:V3.TEA_DK}}>{(m.chiPhiBtLuyKe/1e6).toFixed(1)}M đ</b>
                  </div>
                </div>
              </div>
            )}

            {tab==='specs' && (
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
                <div style={{...V3.glass, borderRadius:14, padding:16}}>
                  <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:12}}>⚙ Thông số kỹ thuật</div>
                  {m.thongSo.map((s,i)=>(
                    <div key={i} style={{display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:i<m.thongSo.length-1?'1px dashed rgba(45,42,30,0.07)':'none', fontSize:11}}>
                      <span style={{color:V3.INK_SOFT}}>{s.k}</span>
                      <span style={{color:V3.INK, fontWeight:600, fontFamily:'monospace'}}>{s.v}</span>
                    </div>
                  ))}
                </div>
                <div style={{...V3.glass, borderRadius:14, padding:16}}>
                  <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:12}}>📋 Hồ sơ thiết bị</div>
                  {[
                    {k:'Nhà sản xuất', v:m.hangSX},{k:'Model', v:m.model},
                    {k:'Ngày mua', v:m.ngayMua},{k:'Line gán', v:m.line},
                    {k:'Công suất', v:m.congSuat},{k:'Thời gian KH', v:m.thoiGianKhauHao+' năm'},
                    {k:'Nguyên giá', v:(m.nguyenGia/1e6).toFixed(0)+'M đ'},
                    {k:'Trị còn lại', v:(m.giaTriConLai/1e6).toFixed(0)+'M đ'},
                  ].map((s,i)=>(
                    <div key={i} style={{display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:i<7?'1px dashed rgba(45,42,30,0.07)':'none', fontSize:11}}>
                      <span style={{color:V3.INK_SOFT}}>{s.k}</span>
                      <span style={{color:V3.INK, fontWeight:600}}>{s.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab==='bt' && (
              <div style={{display:'flex', flexDirection:'column', gap:10}}>
                {m.lichBt.map((bt,i)=>(
                  <div key={i} style={{...V3.glass, borderRadius:12, padding:14, borderLeft:`3px solid ${bt.ok?V3.TEA_DK:V3.CLAY_DK}`}}>
                    <div style={{display:'flex', alignItems:'flex-start', gap:12}}>
                      <div style={{textAlign:'center', flexShrink:0}}>
                        <div style={{fontSize:11, fontFamily:'monospace', color:V3.INK, fontWeight:700}}>{bt.ngay}</div>
                        <div style={{fontSize:9, color:bt.ok?V3.TEA_DK:V3.CLAY_DK, fontWeight:700, padding:'2px 6px', borderRadius:4, background:bt.ok?`${V3.TEA}15`:`${V3.CLAY}15`, marginTop:3}}>{bt.loai}</div>
                      </div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12, fontWeight:700, color:V3.INK}}>{bt.nd}</div>
                        <div style={{fontSize:10.5, color:V3.INK_SOFT, marginTop:4}}>
                          👤 {bt.nguoi} · ⏱ {bt.tg} · {bt.cp>0?`💰 ${bt.cp.toLocaleString('vi-VN')}đ`:'Miễn phí / nội bộ'}
                        </div>
                      </div>
                      <div style={{fontSize:14}}>{bt.ok?'✅':'⏳'}</div>
                    </div>
                  </div>
                ))}
                <button style={{padding:'10px', borderRadius:10, background:'rgba(255,255,255,0.6)', border:'1.5px dashed rgba(45,42,30,0.15)', color:V3.TEA_DK, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>+ Thêm ghi nhận bảo trì</button>
              </div>
            )}

            {tab==='cost' && (
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
                <div style={{...V3.glass, borderRadius:14, padding:16}}>
                  <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:12}}>💰 Khấu hao tài sản</div>
                  <div style={{marginBottom:10}}>
                    <div style={{display:'flex', justifyContent:'space-between', fontSize:11, marginBottom:6}}>
                      <span style={{color:V3.INK_SOFT}}>Đã khấu hao</span>
                      <b style={{color:V3.INK}}>{pctKhauHao}% · {((m.nguyenGia-m.giaTriConLai)/1e6).toFixed(0)}M đ</b>
                    </div>
                    <div style={{height:8, borderRadius:4, background:'rgba(45,42,30,0.08)', overflow:'hidden'}}>
                      <div style={{height:'100%', width:pctKhauHao+'%', borderRadius:4, background:`linear-gradient(90deg, ${pctKhauHao>80?V3.CLAY_DK:pctKhauHao>50?V3.WARN:V3.TEA_DK}, ${pctKhauHao>80?V3.CLAY:V3.TEA})`}}/>
                    </div>
                  </div>
                  {[
                    {k:'Nguyên giá', v:(m.nguyenGia/1e6).toFixed(0)+'M đ'},
                    {k:'Giá trị còn lại', v:(m.giaTriConLai/1e6).toFixed(0)+'M đ'},
                    {k:'Khấu hao/năm', v:(m.nguyenGia/m.thoiGianKhauHao/1e6).toFixed(1)+'M đ'},
                    {k:'Còn lại ~', v:namConLai+' năm'},
                  ].map((r,i)=>(
                    <div key={i} style={{display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:i<3?'1px dashed rgba(45,42,30,0.07)':'none', fontSize:11}}>
                      <span style={{color:V3.INK_SOFT}}>{r.k}</span><b style={{color:V3.INK}}>{r.v}</b>
                    </div>
                  ))}
                </div>
                <div style={{...V3.glass, borderRadius:14, padding:16}}>
                  <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginBottom:12}}>🔧 Chi phí bảo trì tích lũy</div>
                  <div style={{fontSize:28, fontWeight:800, color:V3.CLAY_DK, letterSpacing:'-0.02em', marginBottom:4}}>
                    {(m.chiPhiBtLuyKe/1e6).toFixed(1)}<span style={{fontSize:13, fontWeight:500, color:V3.INK_SOFT}}> M đ</span>
                  </div>
                  <div style={{fontSize:10.5, color:V3.INK_SOFT, marginBottom:12}}>Tích lũy từ {m.ngayMua} · {m.lichBt.length} lần BT</div>
                  <div style={{fontSize:11, color:V3.INK_SOFT, lineHeight:1.7}}>
                    <div style={{display:'flex', justifyContent:'space-between'}}><span>TB/lần BT:</span><b style={{color:V3.INK}}>{m.lichBt.filter(b=>b.cp>0).length?Math.round(m.chiPhiBtLuyKe/Math.max(m.lichBt.filter(b=>b.cp>0).length,1)/1000)+'K đ':'—'}</b></div>
                    <div style={{display:'flex', justifyContent:'space-between'}}><span>% so nguyên giá:</span><b style={{color:m.chiPhiBtLuyKe/m.nguyenGia>0.15?V3.CLAY_DK:V3.INK}}>{(m.chiPhiBtLuyKe/m.nguyenGia*100).toFixed(1)}%</b></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </V3Shell>
  );
};

// ============================================================
// 17C — QR CODE TAG
// ============================================================
window.V3MayMocQR = function V3MayMocQR() {
  const [selId, setSelId] = React.useState('MÁY-004');
  const [mode, setMode] = React.useState('tag'); // 'tag' | 'app'
  const m = MAY_DATA.find(x=>x.id===selId) || MAY_DATA[0];
  const st = STATUS_MAP[m.trangThai];
  const lineColor = LINE_COLORS[m.line] || V3.TEA_DK;

  // Fake QR (SVG pattern)
  const QRMockup = ({size=160, color='#2d2a1e'}) => (
    <svg viewBox="0 0 40 40" width={size} height={size}>
      {/* Outer frame */}
      <rect x={0} y={0} width={40} height={40} fill="white"/>
      {/* Random cells */}
      {[
        [0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],
        [0,1],[6,1],[0,2],[2,2],[3,2],[4,2],[6,2],
        [0,3],[2,3],[4,3],[6,3],[0,4],[2,4],[3,4],[4,4],[6,4],
        [0,5],[6,5],[0,6],[1,6],[2,6],[3,6],[4,6],[5,6],[6,6],
        [9,0],[10,0],[11,0],[8,1],[12,1],[9,2],[11,2],[8,3],[9,3],[10,3],[12,3],
        [8,4],[8,5],[10,5],[11,5],[12,5],
        [0,9],[2,9],[4,9],[6,9],[1,10],[3,10],[5,10],[0,11],[4,11],[5,11],
        [0,12],[1,12],[2,12],[3,12],[4,12],[6,12],
        [28,0],[29,0],[30,0],[31,0],[32,0],[33,0],[34,0],
        [28,1],[34,1],[28,2],[30,2],[31,2],[32,2],[34,2],
        [28,3],[30,3],[32,3],[34,3],[28,4],[30,4],[31,4],[32,4],[34,4],
        [28,5],[34,5],[28,6],[29,6],[30,6],[31,6],[32,6],[33,6],[34,6],
        [10,8],[11,8],[12,8],[13,8],[14,8],[16,8],[17,8],[18,8],[19,8],
        [8,10],[10,10],[12,10],[14,10],[16,10],[18,10],[20,10],
        [9,12],[10,12],[11,12],[13,12],[15,12],[17,12],[19,12],
      ].map(([x,y],i)=><rect key={i} x={x} y={y} width={1} height={1} fill={color}/>)}
      {/* Corner squares */}
      <rect x={1} y={1} width={5} height={5} fill={color} rx={0.3}/>
      <rect x={2} y={2} width={3} height={3} fill="white" rx={0.2}/>
      <rect x={2.5} y={2.5} width={2} height={2} fill={color} rx={0.1}/>

      <rect x={29} y={1} width={5} height={5} fill={color} rx={0.3}/>
      <rect x={30} y={2} width={3} height={3} fill="white" rx={0.2}/>
      <rect x={30.5} y={2.5} width={2} height={2} fill={color} rx={0.1}/>

      <rect x={1} y={29} width={5} height={5} fill={color} rx={0.3}/>
      <rect x={2} y={30} width={3} height={3} fill="white" rx={0.2}/>
      <rect x={2.5} y={30.5} width={2} height={2} fill={color} rx={0.1}/>
    </svg>
  );

  return (
    <V3Shell label="17C QR Code Tag">
      <SxMiniSide active={5}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', minWidth:0}}>
        <SxTopbar crumb="QR Tag máy móc · scan tại xưởng" actions={
          <>
            <div style={{display:'flex', background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.85)', borderRadius:9, overflow:'hidden'}}>
              {[{k:'tag',l:'🏷 Mẫu tag in'},{k:'app',l:'📱 App scan'}].map(v=>(
                <button key={v.k} onClick={()=>setMode(v.k)} style={{padding:'7px 13px', background:mode===v.k?V3.TEA_DK:'transparent', color:mode===v.k?V3.CREAM:V3.INK, border:'none', fontSize:11.5, cursor:'pointer', fontFamily:'inherit', fontWeight:600}}>{v.l}</button>
              ))}
            </div>
            <button style={{padding:'8px 14px', borderRadius:9, background:`linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>🖨 In tất cả tag</button>
          </>
        }/>

        <div style={{flex:1, display:'flex', gap:0, minHeight:0}}>
          {/* Machine selector */}
          <div style={{width:200, flexShrink:0, background:'rgba(255,252,245,0.5)', borderRight:'1px solid rgba(255,255,255,0.85)', padding:'12px 8px', overflow:'auto'}}>
            <div style={{fontSize:9, color:V3.INK_MUTE, fontWeight:700, letterSpacing:0.5, textTransform:'uppercase', padding:'0 6px', marginBottom:6}}>Chọn máy</div>
            {MAY_DATA.map(x=>(
              <div key={x.id} onClick={()=>setSelId(x.id)} style={{padding:'8px 10px', borderRadius:10, cursor:'pointer', marginBottom:3, background:selId===x.id?`${V3.TEA_DK}15`:'transparent', border:selId===x.id?`1px solid ${V3.TEA_DK}30`:'1px solid transparent', display:'flex', alignItems:'center', gap:7}}>
                <StatusDot status={x.trangThai} size={6}/>
                <div>
                  <div style={{fontSize:10, fontFamily:'monospace', color:V3.INK_MUTE, fontWeight:700}}>{x.id}</div>
                  <div style={{fontSize:10.5, color:V3.INK, fontWeight:600, lineHeight:1.3}}>{x.ten}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Preview area */}
          <div style={{flex:1, padding:'30px', display:'flex', alignItems:'flex-start', justifyContent:'center', gap:40, overflow:'auto', background:'rgba(45,42,30,0.04)'}}>

            {mode==='tag' && (
              <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:20}}>
                <div style={{fontSize:11, color:V3.INK_SOFT, fontWeight:600}}>Preview tag in (thực tế 10×7 cm)</div>
                {/* Tag printable */}
                <div style={{width:320, background:'white', borderRadius:16, overflow:'hidden', boxShadow:'0 8px 40px rgba(0,0,0,0.15)', border:'1px solid rgba(0,0,0,0.08)'}}>
                  {/* Header stripe */}
                  <div style={{height:8, background:`linear-gradient(90deg, ${lineColor}, ${lineColor}aa)`}}/>
                  <div style={{padding:'16px 18px', display:'flex', gap:14, alignItems:'flex-start'}}>
                    <div>
                      <QRMockup size={110} color='#1a1a1a'/>
                      <div style={{textAlign:'center', fontSize:9, color:'#666', marginTop:4, fontFamily:'monospace'}}>{m.id}</div>
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:8, fontWeight:700, color:lineColor, textTransform:'uppercase', letterSpacing:0.5, marginBottom:2}}>PASSION LINK · VUA AN TOÀN</div>
                      <div style={{fontSize:14, fontWeight:800, color:'#1a1a1a', lineHeight:1.2, marginBottom:6}}>{m.ten}</div>
                      <div style={{fontSize:9, color:'#555', lineHeight:1.6}}>
                        <div>Model: <b style={{color:'#1a1a1a', fontFamily:'monospace'}}>{m.model}</b></div>
                        <div>Line: <b style={{color:lineColor}}>{m.line}</b></div>
                        <div>Ngày mua: <b style={{color:'#1a1a1a'}}>{m.ngayMua}</b></div>
                      </div>
                      <div style={{marginTop:8, padding:'5px 8px', borderRadius:6, background:`${st.color}15`, display:'inline-flex', alignItems:'center', gap:5}}>
                        <StatusDot status={m.trangThai} size={6}/>
                        <span style={{fontSize:9, color:st.color, fontWeight:700}}>{st.label}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{padding:'10px 18px', background:'#f8f5f0', borderTop:'1px solid #e8e0d0', display:'flex', alignItems:'center', gap:8}}>
                    <div style={{fontSize:9, color:'#777', flex:1}}>
                      Scan QR → báo sự cố ngay trên điện thoại<br/>
                      <span style={{color:'#aaa', fontSize:8}}>erp.passionlink.vn/may/{m.id.toLowerCase().replace('á','a').replace('Á','A')}</span>
                    </div>
                    <div style={{fontSize:20}}>📷</div>
                  </div>
                </div>

                <div style={{fontSize:10.5, color:V3.INK_SOFT, textAlign:'center', maxWidth:340, lineHeight:1.6}}>
                  Tag được in bằng nhãn chịu nhiệt, gắn cố định lên máy.<br/>
                  Công nhân scan QR = mở form báo sự cố ngay lập tức.
                </div>
              </div>
            )}

            {mode==='app' && (
              <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:20}}>
                <div style={{fontSize:11, color:V3.INK_SOFT, fontWeight:600}}>Màn hình app sau khi scan QR</div>
                {/* Phone mockup */}
                <div style={{width:280, background:'#1a1a1a', borderRadius:36, padding:8, boxShadow:'0 20px 60px rgba(0,0,0,0.3)'}}>
                  <div style={{background:'white', borderRadius:28, overflow:'hidden', minHeight:520}}>
                    {/* Status bar */}
                    <div style={{height:40, background:lineColor, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 16px 0'}}>
                      <div style={{fontSize:11, color:'white', fontWeight:700}}>9:41</div>
                      <div style={{width:80, height:18, background:'black', borderRadius:9}}/>
                      <div style={{fontSize:11, color:'white'}}>☰</div>
                    </div>
                    {/* Machine header */}
                    <div style={{padding:'14px 16px 12px', background:lineColor}}>
                      <div style={{fontSize:10, color:'rgba(255,255,255,0.8)', fontWeight:700}}>{m.id} · {m.loai}</div>
                      <div style={{fontSize:17, fontWeight:800, color:'white', lineHeight:1.2, marginTop:2}}>{m.ten}</div>
                      <div style={{fontSize:10, color:'rgba(255,255,255,0.85)', marginTop:3}}>{m.line}</div>
                    </div>
                    {/* Body */}
                    <div style={{padding:'14px 14px', display:'flex', flexDirection:'column', gap:10}}>
                      {/* Status pill */}
                      <div style={{display:'flex', alignItems:'center', gap:8, padding:'8px 12px', borderRadius:10, background:st.bg, border:`1px solid ${st.color}30`}}>
                        <StatusDot status={m.trangThai}/>
                        <div>
                          <div style={{fontSize:11, fontWeight:700, color:st.color}}>{st.label}</div>
                          <div style={{fontSize:9.5, color:V3.INK_SOFT}}>Cập nhật lúc 14:35 · 25/04/2026</div>
                        </div>
                      </div>
                      {/* Quick info */}
                      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
                        {[{l:'BT gần nhất',v:m.lastBt},{l:'BT tiếp theo',v:m.nextBt},{l:'OEE tháng này',v:m.oee+'%'},{l:'Giờ chạy',v:m.gioChay.toLocaleString('vi-VN')+'h'}].map((x,i)=>(
                          <div key={i} style={{padding:'8px 10px', borderRadius:10, background:'rgba(45,42,30,0.05)', border:'1px solid rgba(45,42,30,0.06)'}}>
                            <div style={{fontSize:8.5, color:V3.INK_MUTE, fontWeight:700, textTransform:'uppercase'}}>{x.l}</div>
                            <div style={{fontSize:12, fontWeight:700, color:V3.INK, marginTop:2}}>{x.v}</div>
                          </div>
                        ))}
                      </div>
                      {/* CTA buttons */}
                      <button style={{width:'100%', padding:'12px', borderRadius:12, background:`linear-gradient(135deg, ${V3.CLAY_DK}, ${V3.CLAY})`, border:'none', color:'white', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:8}}>
                        <span>⚠</span> Báo sự cố ngay
                      </button>
                      <button style={{width:'100%', padding:'10px', borderRadius:12, background:'rgba(45,42,30,0.05)', border:'1px solid rgba(45,42,30,0.1)', color:V3.INK, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>
                        📋 Xem lịch sử bảo trì
                      </button>
                      <button style={{width:'100%', padding:'10px', borderRadius:12, background:'rgba(45,42,30,0.05)', border:'1px solid rgba(45,42,30,0.1)', color:V3.INK, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>
                        📊 Thông số kỹ thuật
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </V3Shell>
  );
};
