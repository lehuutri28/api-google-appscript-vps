// Màn 19 — Định mức tiêu hao (Norm Management)
// 19A: Danh sách định mức  |  19B: Chi tiết SP  |  19C: So sánh phiên bản

const DM_SP_LIST = [
  {
    ma:'SP-SYR-001', ten:'Syrup đào Piura 1L', dvt:'chai', line:'Line 1',
    version:'v2.1', ngayAD:'01/04/2026', status:'active',
    nvl:[
      {ma:'RM-DAO-001', ten:'Đào Piura cô đặc', dm:420, tt:438, dvt:'g/chai', gia:85},
      {ma:'RM-DUO-002', ten:'Đường tinh luyện RE', dm:380, tt:375, dvt:'g/chai', gia:18},
      {ma:'RM-XIT-001', ten:'Axit citric', dm:4.2, tt:4.5, dvt:'g/chai', gia:32},
      {ma:'RM-BAO-003', ten:'Chai PET 1L', dm:1, tt:1.01, dvt:'cái/chai', gia:4200},
      {ma:'RM-NUT-001', ten:'Nắp xoáy 38mm', dm:1, tt:1.02, dvt:'cái/chai', gia:380},
    ],
    haohut:2.13, dmHaohut:2.0, chiPhi:24500,
    trend:[1.85,1.90,2.05,1.98,2.10,2.13],
  },
  {
    ma:'SP-TRA-001', ten:'Trà lài Tân Cương 100g', dvt:'gói', line:'Line 2',
    version:'v1.3', ngayAD:'15/03/2026', status:'active',
    nvl:[
      {ma:'RM-TRA-001', ten:'Trà Tân Cương cấp 1', dm:95, tt:96.2, dvt:'g/gói', gia:420},
      {ma:'RM-HOA-001', ten:'Hoa lài tươi sấy', dm:8, tt:8.5, dvt:'g/gói', gia:180},
      {ma:'RM-BAO-010', ten:'Túi zip bạc 100g', dm:1, tt:1.01, dvt:'cái/gói', gia:850},
    ],
    haohut:2.10, dmHaohut:1.5, chiPhi:38200,
    trend:[1.45,1.55,1.80,1.95,2.05,2.10],
  },
  {
    ma:'SP-BOT-001', ten:'Bột matcha Uji 20g', dvt:'hộp', line:'Line 3',
    version:'v3.0', ngayAD:'01/02/2026', status:'active',
    nvl:[
      {ma:'RM-MAT-001', ten:'Matcha Uji grade A', dm:21, tt:20.8, dvt:'g/hộp', gia:1200},
      {ma:'RM-BAO-020', ten:'Hộp thiếc 20g', dm:1, tt:1.0, dvt:'cái/hộp', gia:8500},
      {ma:'RM-DEC-001', ten:'Nhãn decal UV', dm:1, tt:1.02, dvt:'cái/hộp', gia:320},
    ],
    haohut:1.60, dmHaohut:1.8, chiPhi:15800,
    trend:[1.90,1.85,1.75,1.68,1.62,1.60],
  },
  {
    ma:'SP-SYR-002', ten:'Syrup dâu tây 1L', dvt:'chai', line:'Line 1',
    version:'v1.2', ngayAD:'10/03/2026', status:'active',
    nvl:[
      {ma:'RM-DAU-001', ten:'Puree dâu tây', dm:450, tt:462, dvt:'g/chai', gia:72},
      {ma:'RM-DUO-002', ten:'Đường tinh luyện RE', dm:360, tt:355, dvt:'g/chai', gia:18},
      {ma:'RM-BAO-003', ten:'Chai PET 1L', dm:1, tt:1.01, dvt:'cái/chai', gia:4200},
    ],
    haohut:2.20, dmHaohut:2.0, chiPhi:19600,
    trend:[1.95,2.00,2.08,2.12,2.18,2.20],
  },
  {
    ma:'SP-BOT-002', ten:'Bột sữa TV 500g', dvt:'hộp', line:'Line 3',
    version:'v2.0', ngayAD:'01/01/2026', status:'active',
    nvl:[
      {ma:'RM-SUA-001', ten:'Bột sữa gầy nhập', dm:490, tt:489, dvt:'g/hộp', gia:62},
      {ma:'RM-DUO-003', ten:'Đường bột siêu mịn', dm:15, tt:14.8, dvt:'g/hộp', gia:24},
      {ma:'RM-BAO-030', ten:'Hộp carton 500g', dm:1, tt:1.0, dvt:'cái/hộp', gia:3200},
    ],
    haohut:1.70, dmHaohut:1.5, chiPhi:8900,
    trend:[1.48,1.50,1.55,1.60,1.65,1.70],
  },
];

const DM_VERSIONS = [
  {ver:'v2.1', ngay:'01/04/2026', nguoi:'Nguyễn T.Hương (R&D)', ly:'Tăng axit citric +0.3g/chai để ổn định pH. Giảm hàm lượng đào cô đặc 5g/chai vì lô nhà cung cấp mới đặc hơn.', status:'active'},
  {ver:'v2.0', ngay:'15/01/2026', nguoi:'Trần M.Khoa (R&D)', ly:'Đổi nhà cung cấp đào cô đặc → điều chỉnh tỷ lệ phù hợp với độ Brix mới (68 → 72°Bx). Cập nhật thông số nhiệt độ nấu.', status:'archived'},
  {ver:'v1.2', ngay:'01/10/2025', nguoi:'Phạm T.Mai (QC)', ly:'Bổ sung NVL bảo quản natri benzoat 0.5g/chai sau kết quả kiểm nghiệm vi sinh.', status:'archived'},
  {ver:'v1.0', ngay:'01/06/2025', nguoi:'Nguyễn T.Hương (R&D)', ly:'Phiên bản khởi tạo — chuyển từ công thức R&D sang SX hàng loạt.', status:'archived'},
];

// ============================================================
// 19A — DANH SÁCH ĐỊNH MỨC
// ============================================================
window.V3DinhMucList = function V3DinhMucList({ onSelectSP }) {
  const [selected, setSelected] = React.useState(null);
  const [filter, setFilter] = React.useState('all');

  const filtered = filter === 'all' ? DM_SP_LIST
    : filter === 'over' ? DM_SP_LIST.filter(s => s.haohut > s.dmHaohut)
    : DM_SP_LIST.filter(s => s.haohut <= s.dmHaohut);

  const TrendSparkline = ({ data, over }) => {
    const max = Math.max(...data), min = Math.min(...data);
    const range = max - min || 0.1;
    const pts = data.map((v, i) => `${i * 14},${24 - ((v - min) / range) * 18}`).join(' ');
    return (
      <svg viewBox={`0 0 ${(data.length - 1) * 14} 28`} style={{ width: 70, height: 28 }}>
        <polyline points={pts} fill="none" stroke={over ? V3.CLAY : V3.TEA} strokeWidth={1.8} strokeLinejoin="round" />
        {data.map((v, i) => i === data.length - 1 ? (
          <circle key={i} cx={i * 14} cy={24 - ((v - min) / range) * 18} r={3} fill={over ? V3.CLAY : V3.TEA} />
        ) : null)}
      </svg>
    );
  };

  return (
    <V3Shell label="19A Danh sách định mức">
      <SxMiniSide active={6} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
        <SxTopbar crumb="Định mức tiêu hao · Danh sách" actions={
          <>
            <div style={{ display: 'flex', gap: 2, background: 'rgba(15,25,20,0.55)', borderRadius: 8, padding: 2, border: '1px solid rgba(255,240,200,0.12)' }}>
              {[['all', 'Tất cả'], ['over', '⚠ Vượt ĐM'], ['ok', '✓ Đạt ĐM']].map(([v, l]) => (
                <button key={v} onClick={() => setFilter(v)} style={{ padding: '5px 12px', borderRadius: 6, border: 'none', background: filter === v ? V3.TEA_DK : 'transparent', color: filter === v ? V3.CREAM : V3.INK_SOFT, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{l}</button>
              ))}
            </div>
            <button style={{ padding: '7px 12px', borderRadius: 9, background: 'rgba(15,25,20,0.55)', border: '1px solid rgba(255,240,200,0.18)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', color: V3.INK }}>📥 Xuất Excel</button>
            <button style={{ padding: '8px 14px', borderRadius: 9, background: `linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border: 'none', color: V3.CREAM, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ Tạo định mức mới</button>
          </>
        } />

        {/* KPI row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, padding: '12px 20px 0' }}>
          {[
            { l: 'SP đang quản lý ĐM', v: '5 SP', s: '12 NVL theo dõi', c: V3.TEA },
            { l: 'SP vượt định mức', v: '3 / 5', s: 'Cần xem xét điều chỉnh', c: V3.CLAY },
            { l: '% lệch TB toàn hệ', v: '+8.4%', s: 'vs tháng trước +5.1%', c: V3.WARN },
            { l: 'Version đang live', v: 'v1.0 – v3.0', s: '4 phiên bản lưu trữ', c: V3.INK_SOFT },
          ].map((k, i) => (
            <div key={i} style={{ ...V3.glass, borderRadius: 12, padding: '12px 14px' }}>
              <div style={{ fontSize: 9.5, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4 }}>{k.l}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: k.c, letterSpacing: '-0.02em', marginTop: 2 }}>{k.v}</div>
              <div style={{ fontSize: 10, color: V3.INK_SOFT }}>{k.s}</div>
            </div>
          ))}
        </div>

        {/* Main table */}
        <div style={{ flex: 1, padding: '12px 20px', overflow: 'auto' }}>
          <div style={{ ...V3.glass, borderRadius: 14, overflow: 'hidden' }}>
            {/* Table header */}
            <div style={{ display: 'grid', gridTemplateColumns: '220px 80px 70px 1fr 90px 90px 90px 80px 100px', gap: 8, padding: '10px 16px', fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,240,200,0.10)' }}>
              <div>Sản phẩm</div><div>Version</div><div>Line</div><div>NVL chính</div>
              <div style={{ textAlign: 'right' }}>ĐM hao hụt</div>
              <div style={{ textAlign: 'right' }}>TT 30 ngày</div>
              <div style={{ textAlign: 'right' }}>% lệch</div>
              <div style={{ textAlign: 'center' }}>Xu hướng</div>
              <div style={{ textAlign: 'right' }}>CP/đvt</div>
            </div>

            {filtered.map((sp, i) => {
              const over = sp.haohut > sp.dmHaohut;
              const lech = ((sp.haohut - sp.dmHaohut) / sp.dmHaohut * 100).toFixed(1);
              const isSelected = selected === sp.ma;
              return (
                <React.Fragment key={sp.ma}>
                  <div
                    onClick={() => { setSelected(isSelected ? null : sp.ma); if (onSelectSP) onSelectSP(sp); }}
                    style={{ display: 'grid', gridTemplateColumns: '220px 80px 70px 1fr 90px 90px 90px 80px 100px', gap: 8, padding: '12px 16px', alignItems: 'center', cursor: 'pointer', background: isSelected ? 'rgba(107,142,78,0.15)' : 'transparent', borderBottom: '1px solid rgba(255,240,200,0.06)', transition: 'background 0.15s' }}>
                    <div>
                      <div style={{ fontSize: 12, color: V3.INK, fontWeight: 700 }}>{sp.ten}</div>
                      <div style={{ fontSize: 9.5, color: V3.INK_MUTE, fontFamily: 'monospace' }}>{sp.ma} · {sp.dvt}</div>
                    </div>
                    <div>
                      <span style={{ fontSize: 10.5, padding: '3px 8px', borderRadius: 5, background: `${V3.TEA}30`, border: `1px solid ${V3.TEA}50`, color: V3.TEA, fontWeight: 700, fontFamily: 'monospace' }}>{sp.version}</span>
                    </div>
                    <div style={{ fontSize: 11, color: V3.INK_SOFT }}>{sp.line}</div>
                    <div style={{ fontSize: 10.5, color: V3.INK_SOFT }}>{sp.nvl[0].ten}<br /><span style={{ fontSize: 9, fontFamily: 'monospace', color: V3.INK_MUTE }}>{sp.nvl.length} NVL</span></div>
                    <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: V3.INK_SOFT, fontWeight: 600 }}>{sp.dmHaohut}%</div>
                    <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 13, color: over ? '#f4b896' : V3.TEA, fontWeight: 800 }}>{sp.haohut}%</div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, fontFamily: 'monospace', color: over ? '#f4b896' : V3.TEA }}>
                        {over ? '+' : ''}{lech}%
                      </span>
                      <div style={{ marginTop: 3, height: 4, borderRadius: 2, background: 'rgba(255,240,200,0.10)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: Math.min(Math.abs(Number(lech)) * 4, 100) + '%', background: over ? V3.CLAY : V3.TEA, borderRadius: 2 }} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <TrendSparkline data={sp.trend} over={over} />
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 11.5, color: V3.INK, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{sp.chiPhi.toLocaleString('vi-VN')}đ</div>
                  </div>

                  {/* Expanded NVL detail */}
                  {isSelected && (
                    <div style={{ background: 'rgba(15,25,20,0.45)', borderBottom: '1px solid rgba(255,240,200,0.10)', padding: '12px 16px 12px 48px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 100px 100px 80px 100px', gap: 8, fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8, borderBottom: '1px dashed rgba(255,240,200,0.08)', paddingBottom: 6 }}>
                        <div>Mã NVL</div><div>Tên NVL</div><div style={{ textAlign: 'right' }}>ĐM</div><div style={{ textAlign: 'right' }}>Thực tế</div><div style={{ textAlign: 'right' }}>Lệch</div><div style={{ textAlign: 'right' }}>Đơn giá</div>
                      </div>
                      {sp.nvl.map((n, j) => {
                        const diff = ((n.tt - n.dm) / n.dm * 100).toFixed(1);
                        const nOver = n.tt > n.dm;
                        return (
                          <div key={j} style={{ display: 'grid', gridTemplateColumns: '160px 1fr 100px 100px 80px 100px', gap: 8, padding: '6px 0', fontSize: 11, borderBottom: j < sp.nvl.length - 1 ? '1px dashed rgba(255,240,200,0.05)' : 'none', alignItems: 'center' }}>
                            <div style={{ fontFamily: 'monospace', fontSize: 10, color: V3.INK_MUTE }}>{n.ma}</div>
                            <div style={{ color: V3.INK }}>{n.ten}</div>
                            <div style={{ textAlign: 'right', fontFamily: 'monospace', color: V3.INK_SOFT }}>{n.dm} {n.dvt}</div>
                            <div style={{ textAlign: 'right', fontFamily: 'monospace', color: nOver ? '#f4b896' : V3.TEA, fontWeight: 700 }}>{n.tt} {n.dvt}</div>
                            <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 10.5, color: nOver ? '#f4b896' : V3.TEA, fontWeight: 700 }}>{nOver ? '+' : ''}{diff}%</div>
                            <div style={{ textAlign: 'right', fontFamily: 'monospace', color: V3.INK_SOFT }}>{n.gia.toLocaleString('vi-VN')}đ</div>
                          </div>
                        );
                      })}
                      <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                        <button style={{ padding: '6px 14px', borderRadius: 7, background: `${V3.TEA_DK}50`, border: `1px solid ${V3.TEA}50`, color: V3.TEA, fontSize: 10.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Chi tiết SP →</button>
                        <button style={{ padding: '6px 14px', borderRadius: 7, background: 'rgba(15,25,20,0.55)', border: '1px solid rgba(255,240,200,0.18)', color: V3.INK_SOFT, fontSize: 10.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>So sánh phiên bản →</button>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </V3Shell>
  );
};

// ============================================================
// 19B — CHI TIẾT SP (BOM + params + version history)
// ============================================================
window.V3DinhMucDetail = function V3DinhMucDetail() {
  const sp = DM_SP_LIST[0]; // Syrup đào Piura
  const [tab, setTab] = React.useState('bom');

  const PARAMS = [
    { ten: 'Nhiệt độ nấu', dm: '85–90°C', tt: '87°C', ok: true },
    { ten: 'Thời gian nấu', dm: '25–30 phút', tt: '28 phút', ok: true },
    { ten: 'pH sau nấu', dm: '3.2–3.5', tt: '3.4', ok: true },
    { ten: 'Độ Brix', dm: '68–72°Bx', tt: '70.5°Bx', ok: true },
    { ten: 'Nhiệt độ lọc', dm: '≥60°C', tt: '58°C', ok: false },
    { ten: 'Áp suất lọc', dm: '0.8–1.2 bar', tt: '0.95 bar', ok: true },
    { ten: 'Nhiệt độ chiết', dm: '≤25°C', tt: '24°C', ok: true },
  ];

  return (
    <V3Shell label="19B Chi tiết SP">
      <SxMiniSide active={6} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
        <SxTopbar crumb={`Định mức · ${sp.ten} · ${sp.version}`} actions={
          <>
            <button style={{ padding: '7px 12px', borderRadius: 9, background: 'rgba(15,25,20,0.55)', border: '1px solid rgba(255,240,200,0.18)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', color: V3.INK }}>📄 Xuất PDF</button>
            <button style={{ padding: '8px 14px', borderRadius: 9, background: `linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border: 'none', color: V3.CREAM, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>✏ Tạo phiên bản mới</button>
          </>
        } />

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 340px', minHeight: 0, overflow: 'hidden' }}>
          {/* Main content */}
          <div style={{ padding: '16px 20px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* SP header card */}
            <div style={{ ...V3.glass, borderRadius: 14, padding: 18, display: 'flex', gap: 20, alignItems: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: `linear-gradient(135deg, ${V3.TEA}50, ${V3.CLAY}30)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>🍑</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: V3.INK }}>{sp.ten}</div>
                  <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 6, background: `${V3.TEA}30`, border: `1px solid ${V3.TEA}50`, color: V3.TEA, fontWeight: 700 }}>{sp.version} · Live</span>
                  <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 6, background: 'rgba(199,123,90,0.25)', border: `1px solid ${V3.CLAY}50`, color: '#f4b896', fontWeight: 700 }}>⚠ Hao hụt +6.5%</span>
                </div>
                <div style={{ fontSize: 11, color: V3.INK_SOFT, marginTop: 4 }}>
                  {sp.ma} · {sp.line} · {sp.dvt} · Áp dụng từ {sp.ngayAD}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, color: V3.INK_MUTE, textTransform: 'uppercase', fontWeight: 700 }}>Chi phí/đvt</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: V3.INK, fontFamily: 'monospace' }}>{sp.chiPhi.toLocaleString('vi-VN')}đ</div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 2, borderBottom: '1px solid rgba(255,240,200,0.10)' }}>
              {[['bom', '📦 BOM định mức'], ['params', '⚙ Tham số kỹ thuật'], ['history', '🕐 Lịch sử phiên bản']].map(([v, l]) => (
                <button key={v} onClick={() => setTab(v)} style={{ padding: '8px 16px', borderRadius: '8px 8px 0 0', border: 'none', background: tab === v ? 'rgba(107,142,78,0.2)' : 'transparent', color: tab === v ? V3.TEA : V3.INK_MUTE, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', borderBottom: tab === v ? `2px solid ${V3.TEA}` : '2px solid transparent' }}>{l}</button>
              ))}
            </div>

            {/* Tab: BOM */}
            {tab === 'bom' && (
              <div style={{ ...V3.glass, borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 90px 90px 90px 90px 100px', gap: 8, padding: '10px 16px', fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,240,200,0.10)' }}>
                  <div>Mã NVL</div><div>Tên NVL</div><div style={{ textAlign: 'right' }}>ĐM/đvt</div><div style={{ textAlign: 'right' }}>TT 30 ngày</div><div style={{ textAlign: 'right' }}>% lệch</div><div style={{ textAlign: 'right' }}>ĐV tính</div><div style={{ textAlign: 'right' }}>Đơn giá</div>
                </div>
                {sp.nvl.map((n, j) => {
                  const diff = ((n.tt - n.dm) / n.dm * 100).toFixed(1);
                  const nOver = n.tt > n.dm;
                  return (
                    <div key={j} style={{ display: 'grid', gridTemplateColumns: '160px 1fr 90px 90px 90px 90px 100px', gap: 8, padding: '12px 16px', alignItems: 'center', borderBottom: j < sp.nvl.length - 1 ? '1px dashed rgba(255,240,200,0.07)' : 'none' }}>
                      <div style={{ fontFamily: 'monospace', fontSize: 10, color: V3.INK_MUTE }}>{n.ma}</div>
                      <div style={{ fontSize: 12, color: V3.INK, fontWeight: 600 }}>{n.ten}</div>
                      <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: V3.INK_SOFT, fontWeight: 600 }}>{n.dm}</div>
                      <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: nOver ? '#f4b896' : V3.TEA, fontWeight: 700 }}>{n.tt}</div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, fontFamily: 'monospace', padding: '2px 7px', borderRadius: 5, background: nOver ? 'rgba(199,123,90,0.2)' : 'rgba(107,142,78,0.2)', color: nOver ? '#f4b896' : V3.TEA }}>
                          {nOver ? '+' : ''}{diff}%
                        </span>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: 10.5, color: V3.INK_MUTE }}>{n.dvt}</div>
                      <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 11, color: V3.INK_SOFT }}>{n.gia.toLocaleString('vi-VN')}đ</div>
                    </div>
                  );
                })}
                <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,240,200,0.10)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 10.5, color: V3.INK_SOFT }}>Hao hụt định mức: <b style={{ color: V3.INK }}>{sp.dmHaohut}%</b> · Thực tế: <b style={{ color: '#f4b896' }}>{sp.haohut}%</b></div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: V3.INK }}>Tổng CP/đvt: <span style={{ fontFamily: 'monospace', color: V3.WARN }}>{sp.chiPhi.toLocaleString('vi-VN')}đ</span></div>
                </div>
              </div>
            )}

            {/* Tab: Params */}
            {tab === 'params' && (
              <div style={{ ...V3.glass, borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '200px 140px 140px 80px', gap: 8, padding: '10px 16px', fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,240,200,0.10)' }}>
                  <div>Thông số</div><div style={{ textAlign: 'right' }}>Định mức</div><div style={{ textAlign: 'right' }}>Thực tế TB</div><div style={{ textAlign: 'center' }}>Trạng thái</div>
                </div>
                {PARAMS.map((p, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '200px 140px 140px 80px', gap: 8, padding: '12px 16px', alignItems: 'center', borderBottom: i < PARAMS.length - 1 ? '1px dashed rgba(255,240,200,0.07)' : 'none' }}>
                    <div style={{ fontSize: 12, color: V3.INK, fontWeight: 600 }}>{p.ten}</div>
                    <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: V3.INK_SOFT }}>{p.dm}</div>
                    <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: p.ok ? V3.TEA : '#f4b896', fontWeight: 700 }}>{p.tt}</div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: 10, padding: '3px 8px', borderRadius: 5, background: p.ok ? 'rgba(107,142,78,0.2)' : 'rgba(199,123,90,0.2)', color: p.ok ? V3.TEA : '#f4b896', fontWeight: 700 }}>
                        {p.ok ? '✓ Đạt' : '⚠ Lệch'}
                      </span>
                    </div>
                  </div>
                ))}
                <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(255,240,200,0.10)', fontSize: 10.5, color: V3.INK_SOFT }}>
                  ⚠ <b style={{ color: '#f4b896' }}>Nhiệt độ lọc</b> thấp hơn định mức → liên quan đến tỷ lệ hao hụt lọc tăng.
                </div>
              </div>
            )}

            {/* Tab: History */}
            {tab === 'history' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {DM_VERSIONS.map((v, i) => (
                  <div key={i} style={{ ...V3.glass, borderRadius: 12, padding: '14px 16px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: v.status === 'active' ? `${V3.TEA}40` : 'rgba(255,240,200,0.08)', border: `1.5px solid ${v.status === 'active' ? V3.TEA : 'rgba(255,240,200,0.15)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: v.status === 'active' ? V3.TEA : V3.INK_MUTE, fontFamily: 'monospace', flexShrink: 0 }}>{v.ver}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: V3.INK }}>{v.ver}</span>
                        {v.status === 'active' && <span style={{ fontSize: 9.5, padding: '2px 7px', borderRadius: 4, background: `${V3.TEA}30`, color: V3.TEA, fontWeight: 700 }}>LIVE</span>}
                        <span style={{ fontSize: 10, color: V3.INK_MUTE }}>{v.ngay} · {v.nguoi}</span>
                      </div>
                      <div style={{ fontSize: 11, color: V3.INK_SOFT, lineHeight: 1.5 }}>{v.ly}</div>
                    </div>
                    {i > 0 && (
                      <button style={{ padding: '5px 10px', borderRadius: 7, background: 'rgba(15,25,20,0.55)', border: '1px solid rgba(255,240,200,0.18)', color: V3.INK_SOFT, fontSize: 10, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>So sánh →</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Side panel: Stats */}
          <div style={{ background: 'linear-gradient(135deg, rgba(15,25,20,0.55), rgba(20,32,26,0.65))', backdropFilter: 'blur(20px)', borderLeft: '1px solid rgba(255,240,200,0.10)', padding: 18, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 11, color: V3.INK_MUTE, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>Phân tích hao hụt</div>

            <div style={{ padding: 14, borderRadius: 12, background: `linear-gradient(135deg, ${V3.CLAY_DK}, ${V3.CLAY})`, color: V3.CREAM }}>
              <div style={{ fontSize: 9.5, opacity: 0.85, fontWeight: 700, textTransform: 'uppercase' }}>Hao hụt thực tế</div>
              <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 4 }}>{sp.haohut}%</div>
              <div style={{ fontSize: 11, opacity: 0.9 }}>Định mức {sp.dmHaohut}% · Lệch +{((sp.haohut - sp.dmHaohut) / sp.dmHaohut * 100).toFixed(1)}%</div>
              <div style={{ marginTop: 8, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: (sp.dmHaohut / sp.haohut * 100) + '%', background: 'rgba(255,255,255,0.7)', borderRadius: 3 }} />
              </div>
            </div>

            <div style={{ ...V3.glass, borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: V3.INK, marginBottom: 10 }}>📈 Xu hướng 6 tháng</div>
              <svg viewBox="0 0 240 80" style={{ width: '100%', height: 80 }}>
                {(() => {
                  const data = sp.trend;
                  const max = Math.max(...data), min = Math.min(...data);
                  const range = max - min || 0.1;
                  const pts = data.map((v, i) => `${i * 46 + 10},${65 - ((v - min) / range) * 45}`).join(' ');
                  return (
                    <>
                      <line x1={10} y1={65 - ((sp.dmHaohut - min) / range) * 45} x2={240} y2={65 - ((sp.dmHaohut - min) / range) * 45} stroke={V3.TEA} strokeDasharray="3 3" strokeWidth={1} />
                      <polyline points={pts} fill="none" stroke={V3.CLAY} strokeWidth={2} strokeLinejoin="round" />
                      {data.map((v, i) => (
                        <g key={i}>
                          <circle cx={i * 46 + 10} cy={65 - ((v - min) / range) * 45} r={3.5} fill={v > sp.dmHaohut ? V3.CLAY : V3.TEA} stroke="rgba(20,32,26,0.8)" strokeWidth={1.5} />
                          <text x={i * 46 + 10} y={78} fontSize={9} fill={V3.INK_MUTE} textAnchor="middle">T{i + 1}</text>
                        </g>
                      ))}
                      <text x={238} y={65 - ((sp.dmHaohut - min) / range) * 45 - 4} fontSize={8.5} fill={V3.TEA} textAnchor="end" fontWeight={700}>ĐM {sp.dmHaohut}%</text>
                    </>
                  );
                })()}
              </svg>
            </div>

            <div style={{ ...V3.glass, borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: V3.INK, marginBottom: 8 }}>🏭 Thông tin version</div>
              {[
                { l: 'Phiên bản', v: sp.version },
                { l: 'Ngày áp dụng', v: sp.ngayAD },
                { l: 'Người duyệt', v: 'Nguyễn T.Hương' },
                { l: 'Số lô đã SX', v: '47 lô' },
                { l: 'Tổng sản lượng', v: '12,400 chai' },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 10.5, borderBottom: i < 4 ? '1px dashed rgba(255,240,200,0.08)' : 'none' }}>
                  <span style={{ color: V3.INK_SOFT }}>{r.l}</span>
                  <b style={{ color: V3.INK }}>{r.v}</b>
                </div>
              ))}
            </div>

            <div style={{ padding: 10, borderRadius: 10, background: 'rgba(200,152,56,0.18)', border: `1px solid ${V3.WARN}40`, fontSize: 10, color: V3.INK, lineHeight: 1.5 }}>
              💡 <b>Đề xuất:</b> Nhiệt độ lọc thấp (58°C vs ĐM ≥60°C) có thể là nguyên nhân hao hụt tăng. Đề nghị QC kiểm tra thiết bị và điều chỉnh.
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
};

// ============================================================
// 19C — SO SÁNH PHIÊN BẢN (DIFF VIEWER)
// ============================================================
window.V3DinhMucDiff = function V3DinhMucDiff() {
  const sp = DM_SP_LIST[0];
  const [leftVer, setLeftVer] = React.useState('v2.0');
  const [rightVer, setRightVer] = React.useState('v2.1');

  // Fake BOM data for v2.0 and v2.1
  const BOMS = {
    'v2.0': [
      { ma: 'RM-DAO-001', ten: 'Đào Piura cô đặc', dm: 425, dvt: 'g/chai', gia: 85 },
      { ma: 'RM-DUO-002', ten: 'Đường tinh luyện RE', dm: 380, dvt: 'g/chai', gia: 18 },
      { ma: 'RM-XIT-001', ten: 'Axit citric', dm: 3.9, dvt: 'g/chai', gia: 32 },
      { ma: 'RM-BAO-003', ten: 'Chai PET 1L', dm: 1, dvt: 'cái/chai', gia: 4200 },
      { ma: 'RM-NUT-001', ten: 'Nắp xoáy 38mm', dm: 1, dvt: 'cái/chai', gia: 380 },
    ],
    'v2.1': [
      { ma: 'RM-DAO-001', ten: 'Đào Piura cô đặc', dm: 420, dvt: 'g/chai', gia: 85 },
      { ma: 'RM-DUO-002', ten: 'Đường tinh luyện RE', dm: 380, dvt: 'g/chai', gia: 18 },
      { ma: 'RM-XIT-001', ten: 'Axit citric', dm: 4.2, dvt: 'g/chai', gia: 32 },
      { ma: 'RM-BAO-003', ten: 'Chai PET 1L', dm: 1, dvt: 'cái/chai', gia: 4200 },
      { ma: 'RM-NUT-001', ten: 'Nắp xoáy 38mm', dm: 1, dvt: 'cái/chai', gia: 380 },
    ],
  };

  const PARAMS_V = {
    'v2.0': [
      { ten: 'Nhiệt độ nấu', dm: '80–88°C' },
      { ten: 'Thời gian nấu', dm: '25–30 phút' },
      { ten: 'pH sau nấu', dm: '3.2–3.5' },
      { ten: 'Độ Brix', dm: '65–70°Bx' },
      { ten: 'Hao hụt định mức', dm: '2.2%' },
    ],
    'v2.1': [
      { ten: 'Nhiệt độ nấu', dm: '85–90°C' },
      { ten: 'Thời gian nấu', dm: '25–30 phút' },
      { ten: 'pH sau nấu', dm: '3.2–3.5' },
      { ten: 'Độ Brix', dm: '68–72°Bx' },
      { ten: 'Hao hụt định mức', dm: '2.0%' },
    ],
  };

  const leftBom = BOMS[leftVer] || [];
  const rightBom = BOMS[rightVer] || [];
  const leftP = PARAMS_V[leftVer] || [];
  const rightP = PARAMS_V[rightVer] || [];

  const getDiff = (l, r) => {
    if (l === r) return 'same';
    return r > l ? 'up' : 'down';
  };

  return (
    <V3Shell label="19C So sánh phiên bản">
      <SxMiniSide active={6} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, position: 'relative', zIndex: 1 }}>
        <SxTopbar crumb={`Định mức · ${sp.ten} · So sánh phiên bản`} actions={
          <button style={{ padding: '8px 14px', borderRadius: 9, background: `linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border: 'none', color: V3.CREAM, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>📄 Xuất diff PDF</button>
        } />

        <div style={{ padding: '16px 20px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Version picker */}
          <div style={{ ...V3.glass, borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: V3.INK }}>So sánh phiên bản:</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <select value={leftVer} onChange={e => setLeftVer(e.target.value)} style={{ padding: '8px 14px', borderRadius: 9, border: '1px solid rgba(255,240,200,0.18)', background: 'rgba(15,25,20,0.55)', fontFamily: 'monospace', fontSize: 13, color: V3.INK, fontWeight: 700 }}>
                {DM_VERSIONS.map(v => <option key={v.ver} value={v.ver} style={{ background: '#1a2620' }}>{v.ver} ({v.ngay})</option>)}
              </select>
              <span style={{ fontSize: 18, color: V3.INK_MUTE }}>→</span>
              <select value={rightVer} onChange={e => setRightVer(e.target.value)} style={{ padding: '8px 14px', borderRadius: 9, border: '1px solid rgba(255,240,200,0.18)', background: 'rgba(15,25,20,0.55)', fontFamily: 'monospace', fontSize: 13, color: V3.INK, fontWeight: 700 }}>
                {DM_VERSIONS.map(v => <option key={v.ver} value={v.ver} style={{ background: '#1a2620' }}>{v.ver} ({v.ngay})</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', gap: 10 }}>
              {[['#f4b896', '▲ Tăng'], [V3.TEA, '▼ Giảm'], [V3.INK_MUTE, '— Không đổi']].map(([c, l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, color: V3.INK_SOFT }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: 'inline-block' }} />{l}
                </div>
              ))}
            </div>
          </div>

          {/* BOM Diff */}
          <div style={{ ...V3.glass, borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,240,200,0.10)', fontSize: 12, fontWeight: 700, color: V3.INK }}>📦 BOM — Định mức NVL</div>
            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 130px 130px 80px', gap: 8, padding: '8px 16px', fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,240,200,0.08)' }}>
              <div>Mã NVL</div><div>Tên NVL</div>
              <div style={{ textAlign: 'right', color: V3.INK_SOFT }}>{leftVer}</div>
              <div style={{ textAlign: 'right', color: V3.INK_SOFT }}>{rightVer}</div>
              <div style={{ textAlign: 'center' }}>Thay đổi</div>
            </div>
            {leftBom.map((l, i) => {
              const r = rightBom[i];
              const changed = l.dm !== r?.dm;
              const diff = r ? getDiff(l.dm, r.dm) : 'same';
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '160px 1fr 130px 130px 80px', gap: 8, padding: '11px 16px', alignItems: 'center', borderBottom: i < leftBom.length - 1 ? '1px dashed rgba(255,240,200,0.07)' : 'none', background: changed ? (diff === 'up' ? 'rgba(199,123,90,0.08)' : 'rgba(107,142,78,0.08)') : 'transparent' }}>
                  <div style={{ fontFamily: 'monospace', fontSize: 10, color: V3.INK_MUTE }}>{l.ma}</div>
                  <div style={{ fontSize: 12, color: V3.INK, fontWeight: 600 }}>{l.ten}</div>
                  <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: V3.INK_SOFT }}>{l.dm} {l.dvt}</div>
                  <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: changed ? (diff === 'up' ? '#f4b896' : V3.TEA) : V3.INK_SOFT, fontWeight: changed ? 700 : 400 }}>{r?.dm} {r?.dvt}</div>
                  <div style={{ textAlign: 'center' }}>
                    {changed ? (
                      <span style={{ fontSize: 11, fontWeight: 700, color: diff === 'up' ? '#f4b896' : V3.TEA }}>
                        {diff === 'up' ? '▲' : '▼'} {Math.abs(((r.dm - l.dm) / l.dm * 100)).toFixed(1)}%
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: V3.INK_MUTE }}>—</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Params Diff */}
          <div style={{ ...V3.glass, borderRadius: 14, overflow: 'hidden' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,240,200,0.10)', fontSize: 12, fontWeight: 700, color: V3.INK }}>⚙ Tham số kỹ thuật</div>
            <div style={{ display: 'grid', gridTemplateColumns: '200px 160px 160px 100px', gap: 8, padding: '8px 16px', fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,240,200,0.08)' }}>
              <div>Thông số</div>
              <div style={{ textAlign: 'right', color: V3.INK_SOFT }}>{leftVer}</div>
              <div style={{ textAlign: 'right', color: V3.INK_SOFT }}>{rightVer}</div>
              <div style={{ textAlign: 'center' }}>Trạng thái</div>
            </div>
            {leftP.map((p, i) => {
              const rp = rightP[i];
              const changed = p.dm !== rp?.dm;
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '200px 160px 160px 100px', gap: 8, padding: '11px 16px', alignItems: 'center', borderBottom: i < leftP.length - 1 ? '1px dashed rgba(255,240,200,0.07)' : 'none', background: changed ? 'rgba(200,152,56,0.08)' : 'transparent' }}>
                  <div style={{ fontSize: 12, color: V3.INK, fontWeight: 600 }}>{p.ten}</div>
                  <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: V3.INK_SOFT }}>{p.dm}</div>
                  <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: 12, color: changed ? V3.WARN : V3.INK_SOFT, fontWeight: changed ? 700 : 400 }}>{rp?.dm}</div>
                  <div style={{ textAlign: 'center' }}>
                    {changed ? (
                      <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 5, background: 'rgba(200,152,56,0.2)', color: V3.WARN, fontWeight: 700 }}>● Thay đổi</span>
                    ) : (
                      <span style={{ fontSize: 10, color: V3.INK_MUTE }}>— Giữ nguyên</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Change summary */}
          <div style={{ ...V3.glass, borderRadius: 12, padding: '14px 18px', display: 'flex', gap: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: V3.INK, marginBottom: 2 }}>📋 Tóm tắt thay đổi {leftVer} → {rightVer}</div>
          </div>
          <div style={{ ...V3.glass, borderRadius: 12, padding: '14px 18px' }}>
            <div style={{ display: 'flex', gap: 20 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#f4b896', marginBottom: 8 }}>▲ Tăng</div>
                {[
                  'Axit citric: 3.9 → 4.2 g/chai (+7.7%)',
                  'Nhiệt độ nấu: 80–88°C → 85–90°C',
                  'Độ Brix: 65–70 → 68–72°Bx',
                ].map((t, i) => <div key={i} style={{ fontSize: 11, color: V3.INK_SOFT, padding: '4px 0', borderBottom: '1px dashed rgba(255,240,200,0.07)' }}>• {t}</div>)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: V3.TEA, marginBottom: 8 }}>▼ Giảm</div>
                {[
                  'Đào Piura cô đặc: 425 → 420 g/chai (−1.2%)',
                  'Hao hụt ĐM: 2.2% → 2.0%',
                ].map((t, i) => <div key={i} style={{ fontSize: 11, color: V3.INK_SOFT, padding: '4px 0', borderBottom: '1px dashed rgba(255,240,200,0.07)' }}>• {t}</div>)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: V3.INK_MUTE, marginBottom: 8 }}>— Không đổi</div>
                {[
                  'Đường tinh luyện RE: 380 g/chai',
                  'Chai PET 1L, Nắp xoáy 38mm',
                  'Thời gian nấu: 25–30 phút',
                  'pH sau nấu: 3.2–3.5',
                ].map((t, i) => <div key={i} style={{ fontSize: 11, color: V3.INK_MUTE, padding: '4px 0', borderBottom: '1px dashed rgba(255,240,200,0.07)' }}>• {t}</div>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
};
