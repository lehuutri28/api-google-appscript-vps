// Màn 11 — Lịch trình máy / ca sản xuất
// Artboard 1: Daily Gantt (machines × 24h, shift bands)
// Artboard 2: Weekly overview (machines × 5 days heatmap)
// Artboard 3: Shift roster (ca/tổ phân công)

// ── Constants ─────────────────────────────────
const M11_LINE_COLORS = {
  'L1': '#4a6b35', 'L2': '#a56043', 'L3': '#c89838', 'L4': '#4a6878', 'BT': '#888',
};
const M11_SHIFTS = [
  { id: 'S', label: 'Ca sáng', start: 6, end: 14, bg: 'rgba(107,142,78,0.08)', color: '#4a6b35' },
  { id: 'C', label: 'Ca chiều', start: 14, end: 22, bg: 'rgba(200,152,56,0.08)', color: '#c89838' },
  { id: 'D', label: 'Ca đêm', start: 22, end: 30, bg: 'rgba(74,104,120,0.1)', color: '#4a6878' }, // 30 = 6am next day
];

const M11_MACHINES = [
  { id: 'M01', name: 'Nồi nấu #1', line: 'L1', floor: 'Xưởng A' },
  { id: 'M02', name: 'Nồi nấu #2', line: 'L1', floor: 'Xưởng A' },
  { id: 'M03', name: 'Máy lọc tinh', line: 'L1', floor: 'Xưởng A' },
  { id: 'M04', name: 'Bồn ủ trà #1', line: 'L2', floor: 'Xưởng B' },
  { id: 'M05', name: 'Bồn ủ trà #2', line: 'L2', floor: 'Xưởng B' },
  { id: 'M06', name: 'Máy sấy hương', line: 'L2', floor: 'Xưởng B' },
  { id: 'M07', name: 'Máy nghiền bột', line: 'L3', floor: 'Xưởng C' },
  { id: 'M08', name: 'Máy đóng gói bột', line: 'L3', floor: 'Xưởng C' },
  { id: 'M09', name: 'Máy chiết chai', line: 'L4', floor: 'Xưởng D' },
  { id: 'M10', name: 'Máy dán nhãn', line: 'L4', floor: 'Xưởng D' },
];

// [machineId, startH, durH, product, moId, line, type]
// type: 'run' | 'maint' | 'idle' | 'setup'
const M11_TODAY_BLOCKS = [
  ['M01', 6,  8,  'Syrup đào 1L',      'MO-018', 'L1', 'run'],
  ['M01', 14, 6,  'Syrup lài 1L',      'MO-019', 'L1', 'run'],
  ['M01', 20, 2,  'Vệ sinh cuối ca',   '—',       'BT', 'maint'],
  ['M02', 6,  2,  'Setup mẻ mới',      '—',       'L1', 'setup'],
  ['M02', 8,  10, 'Syrup dâu 750ml',   'MO-020', 'L1', 'run'],
  ['M02', 18, 4,  'Chờ NVL',           '—',       'L1', 'idle'],
  ['M03', 14, 8,  'Lọc syrup đào',     'MO-018', 'L1', 'run'],
  ['M04', 6,  12, 'Ủ trà lài 100g',    'MO-023', 'L2', 'run'],
  ['M04', 18, 6,  'Ủ trà đào xanh',   'MO-024', 'L2', 'run'],
  ['M05', 6,  8,  'Ủ trà lài batch 2', 'MO-025', 'L2', 'run'],
  ['M05', 14, 2,  'BT định kỳ',        '—',       'BT', 'maint'],
  ['M05', 16, 8,  'Ủ trà chanh gừng',  'MO-026', 'L2', 'run'],
  ['M06', 8,  6,  'Sấy hương đào',     'MO-018', 'L2', 'run'],
  ['M06', 22, 4,  'Sấy hương vải',     'MO-022', 'L2', 'run'],
  ['M07', 6,  6,  'Nghiền bột matcha', 'MO-028', 'L3', 'run'],
  ['M07', 14, 8,  'Nghiền bột cacao',  'MO-030', 'L3', 'run'],
  ['M08', 8,  4,  'Đóng gói 20g',      'MO-028', 'L3', 'run'],
  ['M08', 12, 2,  'Setup thay khuôn',  '—',       'L3', 'setup'],
  ['M08', 14, 8,  'Đóng gói 200g',     'MO-030', 'L3', 'run'],
  ['M09', 6,  6,  'Chiết chai đào 1L', 'MO-018', 'L4', 'run'],
  ['M09', 12, 10, 'Chiết chai lài 1L', 'MO-019', 'L4', 'run'],
  ['M10', 6,  16, 'Dán nhãn batch T',  'MO-018', 'L4', 'run'],
];

// Weekly summary [machineId, day(0=Mon), runH, maintH, setupH, oee]
const M11_WEEK_OEE = [
  ['M01',0,8,2,0,0.88],['M01',1,10,0,0,0.92],['M01',2,6,0,2,0.75],['M01',3,12,0,0,0.95],['M01',4,8,2,0,0.84],
  ['M02',0,10,0,2,0.82],['M02',1,8,0,0,0.88],['M02',2,14,0,0,0.96],['M02',3,4,4,0,0.55],['M02',4,10,0,2,0.80],
  ['M03',0,8,0,0,0.90],['M03',1,6,0,0,0.85],['M03',2,8,2,0,0.78],['M03',3,10,0,0,0.92],['M03',4,8,0,0,0.88],
  ['M04',0,16,0,0,0.97],['M04',1,12,2,0,0.86],['M04',2,14,0,0,0.94],['M04',3,10,0,2,0.82],['M04',4,12,0,0,0.91],
  ['M05',0,12,2,0,0.78],['M05',1,0,8,0,0.00],['M05',2,10,0,0,0.88],['M05',3,14,0,0,0.96],['M05',4,8,0,2,0.80],
  ['M06',0,10,0,0,0.93],['M06',1,8,0,2,0.82],['M06',2,12,0,0,0.95],['M06',3,6,0,0,0.88],['M06',4,10,2,0,0.84],
  ['M07',0,12,0,0,0.90],['M07',1,10,2,0,0.78],['M07',2,8,0,2,0.82],['M07',3,14,0,0,0.91],['M07',4,10,0,0,0.88],
  ['M08',0,6,0,2,0.72],['M08',1,12,0,0,0.92],['M08',2,8,0,2,0.80],['M08',3,10,0,0,0.88],['M08',4,8,2,0,0.78],
  ['M09',0,16,0,0,0.97],['M09',1,14,0,2,0.90],['M09',2,16,0,0,0.98],['M09',3,12,0,0,0.95],['M09',4,14,0,2,0.88],
  ['M10',0,16,0,0,0.99],['M10',1,16,0,0,0.99],['M10',2,16,0,0,0.99],['M10',3,16,0,0,0.98],['M10',4,14,0,2,0.95],
];

const M11_DAYS = ['T2 28/4','T3 29/4','T4 30/4','T5 01/5','T6 02/5'];

// ── Block type config ──────────────────────────
const BLOCK_STYLE = {
  run:   { opacity: 0.92 },
  maint: { pattern: true, bg: 'rgba(165,96,67,0.25)', border: '#a56043', text: '#a56043', label: '🔧 BT' },
  idle:  { bg: 'rgba(45,42,30,0.08)', border: 'rgba(45,42,30,0.2)', text: 'rgba(45,42,30,0.4)', label: 'Chờ' },
  setup: { bg: 'rgba(200,152,56,0.2)', border: '#c89838', text: '#a57a28', label: '⚙ Setup' },
};

// ═══════════════════════════════════════════════
// ARTBOARD 1 — DAILY GANTT (Today)
// ═══════════════════════════════════════════════
function M11Daily() {
  const [hov, setHov] = React.useState(null);
  const [selM, setSelM] = React.useState(null);
  const [tooltip, setTooltip] = React.useState(null);

  const H_START = 0, H_END = 24, H_TOTAL = 24;
  const ROW_H = 48;
  const LABEL_W = 130;
  const AXIS_H = 36;

  // OEE per machine today
  const todayOee = {};
  M11_TODAY_BLOCKS.forEach(b => {
    if (!todayOee[b[0]]) todayOee[b[0]] = { run: 0, maint: 0, setup: 0, idle: 0 };
    todayOee[b[0]][b[6]] = (todayOee[b[0]][b[6]] || 0) + b[2];
  });

  return (
    <V3Shell label="11 Lịch trình · Daily">
      <SxMiniSide active={2}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <div style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,252,245,0.5)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.7)' }}>
          <div style={{ fontSize: 12, color: V3.INK_SOFT }}>Sản xuất <span style={{ color: V3.INK_MUTE, margin: '0 6px' }}>/</span><span style={{ color: V3.INK, fontWeight: 600 }}>Lịch trình máy/ca</span></div>
          <div style={{ flex: 1 }} />
          {/* Date nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 9, ...V3.glass }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13 }}>‹</button>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: V3.INK, minWidth: 160, textAlign: 'center' }}>Thứ 5 · 24/04/2026</span>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13 }}>›</button>
          </div>
          {/* View toggle */}
          <div style={{ display: 'flex', borderRadius: 9, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.7)' }}>
            {['Ngày', 'Tuần'].map((v, i) => (
              <button key={v} style={{ padding: '6px 14px', background: i === 0 ? V3.TEA_DK : 'rgba(255,255,255,0.5)', color: i === 0 ? V3.CREAM : V3.INK, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 11, fontWeight: 600 }}>{v}</button>
            ))}
          </div>
          <button style={{ padding: '8px 14px', borderRadius: 9, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(45,42,30,0.1)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', color: V3.INK }}>+ Thêm lịch nghỉ máy</button>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>

          {/* Gantt */}
          <div style={{ flex: 1, overflow: 'auto', padding: '14px 16px' }}>

            {/* Shift legend */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 10, marginLeft: LABEL_W }}>
              {M11_SHIFTS.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: s.bg, border: `1px solid ${s.color}40` }} />
                  <span style={{ fontSize: 10, color: V3.INK_SOFT }}>{s.label} ({s.start}h–{s.end > 24 ? s.end - 24 : s.end}h)</span>
                </div>
              ))}
              {Object.entries({ run: [V3.TEA_DK, 'Sản xuất'], maint: ['#a56043', 'Bảo trì'], setup: ['#c89838', 'Setup'], idle: ['rgba(45,42,30,0.3)', 'Chờ'] }).map(([k, [c, l]]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
                  <span style={{ fontSize: 10, color: V3.INK_SOFT }}>{l}</span>
                </div>
              ))}
            </div>

            <div style={{ position: 'relative' }}>
              {/* Time axis header */}
              <div style={{ display: 'flex', marginLeft: LABEL_W, marginBottom: 2, position: 'relative' }}>
                {/* Shift bands behind */}
                {M11_SHIFTS.map(s => (
                  <div key={s.id} style={{ position: 'absolute', top: 0, bottom: -M11_MACHINES.length * (ROW_H + 4) - 10, left: `${((Math.min(s.start, 24) - H_START) / H_TOTAL) * 100}%`, width: `${((Math.min(s.end, 24) - Math.min(s.start, 24)) / H_TOTAL) * 100}%`, background: s.bg, pointerEvents: 'none', zIndex: 0 }} />
                ))}
                {/* Hour ticks */}
                {Array.from({ length: 13 }).map((_, i) => {
                  const h = i * 2;
                  return (
                    <div key={h} style={{ position: 'absolute', left: `${(h / H_TOTAL) * 100}%`, top: 0, height: AXIS_H, borderLeft: '1px solid rgba(45,42,30,0.1)', paddingLeft: 4 }}>
                      <div style={{ fontSize: 10, color: V3.INK_MUTE, fontFamily: 'monospace' }}>{String(h).padStart(2, '0')}:00</div>
                    </div>
                  );
                })}
                {/* Current time marker */}
                <div style={{ position: 'absolute', left: `${(15.2 / H_TOTAL) * 100}%`, top: 0, bottom: -M11_MACHINES.length * (ROW_H + 4), width: 2, background: V3.CLAY_DK, zIndex: 10 }}>
                  <div style={{ position: 'absolute', top: 0, left: -18, fontSize: 9, color: V3.CLAY_DK, fontWeight: 700, fontFamily: 'monospace', whiteSpace: 'nowrap', background: V3.CREAM, padding: '1px 3px', borderRadius: 2 }}>15:12</div>
                </div>
                <div style={{ height: AXIS_H, width: '100%' }} />
              </div>

              {/* Machine rows */}
              {M11_MACHINES.map((m) => {
                const blocks = M11_TODAY_BLOCKS.filter(b => b[0] === m.id);
                const lc = M11_LINE_COLORS[m.line];
                const oee = todayOee[m.id] || {};
                const runH = oee.run || 0;
                const oeeVal = Math.round((runH / 16) * 100);
                const isSel = selM === m.id;

                return (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 4, position: 'relative', zIndex: 1 }}>
                    {/* Label */}
                    <div onClick={() => setSelM(isSel ? null : m.id)} style={{ width: LABEL_W, flexShrink: 0, paddingRight: 10, cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: lc, flexShrink: 0 }} />
                        <div style={{ fontSize: 11, fontWeight: isSel ? 700 : 500, color: isSel ? V3.INK : V3.INK_SOFT, lineHeight: 1.2 }}>{m.name}</div>
                      </div>
                      <div style={{ fontSize: 9, color: V3.INK_MUTE, marginLeft: 14 }}>{m.id} · OEE {oeeVal}%</div>
                    </div>

                    {/* Timeline row */}
                    <div style={{ flex: 1, height: ROW_H, borderRadius: 8, background: isSel ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)', border: `1px solid ${isSel ? V3.TEA_DK + '40' : 'rgba(255,255,255,0.6)'}`, position: 'relative', overflow: 'visible' }}>
                      {blocks.map((b, bi) => {
                        const isRun = b[6] === 'run';
                        const isMaint = b[6] === 'maint';
                        const isSetup = b[6] === 'setup';
                        const isIdle = b[6] === 'idle';
                        const left = `${((b[1] - H_START) / H_TOTAL) * 100}%`;
                        const width = `${(b[2] / H_TOTAL) * 100}%`;
                        const blockColor = isRun ? M11_LINE_COLORS[b[5]] : isMaint ? '#a56043' : isSetup ? '#c89838' : 'rgba(45,42,30,0.15)';
                        const textColor = (isMaint || isSetup || isRun) ? '#f5efe2' : 'rgba(45,42,30,0.4)';
                        const key = `${m.id}-${bi}`;

                        return (
                          <div key={bi}
                            onMouseEnter={e => setHov(key)}
                            onMouseLeave={() => setHov(null)}
                            style={{ position: 'absolute', left, width, top: 4, bottom: 4, borderRadius: 5, background: isIdle ? 'repeating-linear-gradient(45deg, rgba(45,42,30,0.05) 0px, rgba(45,42,30,0.05) 4px, transparent 4px, transparent 8px)' : blockColor, border: `1px solid ${blockColor}dd`, overflow: 'hidden', cursor: 'pointer', boxShadow: hov === key ? `0 2px 8px ${blockColor}60` : 'none', zIndex: hov === key ? 5 : 2, transform: hov === key ? 'scaleY(1.05)' : 'none', transition: 'transform 0.1s, box-shadow 0.1s' }}>
                            <div style={{ padding: '2px 5px', fontSize: 9, fontWeight: 600, color: textColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.3 }}>
                              {isIdle ? 'Chờ' : isSetup ? '⚙' : isMaint ? '🔧' : b[4]}<br/>
                              <span style={{ fontSize: 8, opacity: 0.8, fontFamily: 'monospace' }}>{b[1]}h–{b[1]+b[2]}h</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right panel */}
          <div style={{ width: 270, flexShrink: 0, background: 'rgba(255,252,245,0.35)', borderLeft: '1px solid rgba(255,255,255,0.85)', padding: 14, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Today KPIs */}
            <div style={{ padding: 14, borderRadius: 14, background: `linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})`, color: V3.CREAM }}>
              <div style={{ fontSize: 10, opacity: 0.85, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>Hôm nay 24/04</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                {[['Máy chạy', '9/10'], ['OEE TB', '87.4%'], ['BT', '2 máy'], ['Chờ', '1 slot']].map(([l, v]) => (
                  <div key={l}>
                    <div style={{ fontSize: 9, opacity: 0.8, fontWeight: 700, textTransform: 'uppercase' }}>{l}</div>
                    <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ca hôm nay */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Ca làm việc hôm nay</div>
              {M11_SHIFTS.map(s => (
                <div key={s.id} style={{ padding: '8px 10px', borderRadius: 8, marginBottom: 6, background: s.bg, border: `1px solid ${s.color}30` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: s.color }}>{s.label}</div>
                      <div style={{ fontSize: 10, color: V3.INK_SOFT }}>{s.start}:00 – {s.end > 24 ? s.end - 24 : s.end}:00</div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 10, color: V3.INK_SOFT }}>
                      {s.id === 'S' ? 'Tổ A · Ng.V.Hùng' : s.id === 'C' ? 'Tổ B · Tr.T.Mai' : 'Tổ C · Lê V.Đức'}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Machine alerts */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>⚠ Cảnh báo</div>
              {[
                { m: 'Bồn ủ #2', t: 'BT quá hạn — dừng ca chiều để sửa', c: V3.CLAY_DK },
                { m: 'Nồi nấu #2', t: 'Chờ NVL 18h–22h — 4h lãng phí', c: V3.WARN },
              ].map((a, i) => (
                <div key={i} style={{ padding: '8px 10px', borderRadius: 8, background: `${a.c}12`, borderLeft: `2px solid ${a.c}`, marginBottom: 6 }}>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: a.c }}>{a.m}</div>
                  <div style={{ fontSize: 10, color: V3.INK_SOFT, marginTop: 2 }}>{a.t}</div>
                </div>
              ))}
            </div>

            {/* Per-line utilization */}
            <div style={{ ...V3.glass, borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Tải theo line hôm nay</div>
              {[['Line 1', 'L1', 74], ['Line 2', 'L2', 88], ['Line 3', 'L3', 65], ['Line 4', 'L4', 94]].map(([l, k, p]) => (
                <div key={l} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontSize: 10.5, color: V3.INK, fontWeight: 600 }}>{l}</span>
                    <span style={{ fontSize: 10.5, color: M11_LINE_COLORS[k], fontWeight: 700, fontFamily: 'monospace' }}>{p}%</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'rgba(45,42,30,0.08)', overflow: 'hidden' }}>
                    <div style={{ width: p + '%', height: '100%', background: M11_LINE_COLORS[k], borderRadius: 3 }} />
                  </div>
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
// ARTBOARD 2 — WEEKLY OEE HEATMAP
// ═══════════════════════════════════════════════
function M11Weekly() {
  const [selCell, setSelCell] = React.useState(null);

  const oeeColor = (v) => {
    if (v === 0) return '#a56043';
    if (v >= 0.95) return '#2d5a1e';
    if (v >= 0.85) return '#4a6b35';
    if (v >= 0.75) return '#6b8e4e';
    if (v >= 0.60) return '#c89838';
    return '#a56043';
  };

  // Build lookup
  const oeeMap = {};
  M11_WEEK_OEE.forEach(([m, d, rh, mh, sh, oee]) => { oeeMap[`${m}-${d}`] = { run: rh, maint: mh, setup: sh, oee }; });

  return (
    <V3Shell label="11 Lịch trình · Weekly OEE">
      <SxMiniSide active={2}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <div style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,252,245,0.5)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.7)' }}>
          <div style={{ fontSize: 12, color: V3.INK_SOFT }}>Lịch trình máy/ca <span style={{ color: V3.INK_MUTE, margin: '0 6px' }}>/</span><span style={{ color: V3.INK, fontWeight: 600 }}>OEE Heatmap · Tuần 18</span></div>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 9, ...V3.glass }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13 }}>‹</button>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: V3.INK, minWidth: 160, textAlign: 'center' }}>Tuần 18 · 28/04 – 02/05</span>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13 }}>›</button>
          </div>
          <div style={{ display: 'flex', borderRadius: 9, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.7)' }}>
            {['Ngày', 'Tuần'].map((v, i) => (
              <button key={v} style={{ padding: '6px 14px', background: i === 1 ? V3.TEA_DK : 'rgba(255,255,255,0.5)', color: i === 1 ? V3.CREAM : V3.INK, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 11, fontWeight: 600 }}>{v}</button>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, padding: '16px 20px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* OEE color scale */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 10, color: V3.INK_MUTE, fontWeight: 700 }}>OEE:</span>
            {[[0, '#a56043', 'Lỗi/BT'], [0.6, '#c89838', '<75%'], [0.75, '#6b8e4e', '75–85%'], [0.85, '#4a6b35', '85–95%'], [0.95, '#2d5a1e', '≥95%']].map(([v, c, l]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 16, height: 16, borderRadius: 4, background: c }} />
                <span style={{ fontSize: 10, color: V3.INK_SOFT }}>{l}</span>
              </div>
            ))}
          </div>

          {/* Heatmap table */}
          <div style={{ ...V3.glass, borderRadius: 14, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '140px repeat(5, 1fr) 100px', borderBottom: '1px solid rgba(45,42,30,0.08)' }}>
              <div style={{ padding: '10px 14px', fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase' }}>Máy</div>
              {M11_DAYS.map(d => (
                <div key={d} style={{ padding: '10px 8px', fontSize: 10.5, fontWeight: 700, color: V3.INK, textAlign: 'center' }}>{d.split(' ')[0]}<br/><span style={{ fontSize: 9, color: V3.INK_MUTE, fontWeight: 400 }}>{d.split(' ')[1]}</span></div>
              ))}
              <div style={{ padding: '10px 8px', fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', textAlign: 'center' }}>TB tuần</div>
            </div>

            {M11_MACHINES.map((m, mi) => {
              const lc = M11_LINE_COLORS[m.line];
              const weekAvg = [0,1,2,3,4].reduce((s,d) => s + ((oeeMap[`${m.id}-${d}`] || {}).oee || 0), 0) / 5;
              return (
                <div key={m.id} style={{ display: 'grid', gridTemplateColumns: '140px repeat(5, 1fr) 100px', borderBottom: mi < M11_MACHINES.length - 1 ? '1px dashed rgba(45,42,30,0.06)' : 'none' }}>
                  {/* Machine label */}
                  <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: lc, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: V3.INK }}>{m.name}</div>
                      <div style={{ fontSize: 9, color: V3.INK_MUTE }}>{m.id} · {m.line}</div>
                    </div>
                  </div>

                  {/* Day cells */}
                  {[0,1,2,3,4].map(d => {
                    const cell = oeeMap[`${m.id}-${d}`] || { oee: 0, run: 0, maint: 0, setup: 0 };
                    const key = `${m.id}-${d}`;
                    const isSel = selCell === key;
                    return (
                      <div key={d} onClick={() => setSelCell(isSel ? null : key)}
                        style={{ padding: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: isSel ? 'rgba(255,255,255,0.4)' : 'transparent', position: 'relative' }}>
                        {/* OEE cell */}
                        <div style={{ width: 44, height: 44, borderRadius: 8, background: oeeColor(cell.oee), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: isSel ? `0 0 0 2px #fff, 0 0 0 4px ${oeeColor(cell.oee)}` : 'none' }}>
                          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#fff' }}>{cell.oee === 0 ? '—' : Math.round(cell.oee * 100) + '%'}</span>
                        </div>
                        {/* Mini bar: run/maint/setup */}
                        <div style={{ display: 'flex', gap: 1, marginTop: 4, width: 44, height: 4, borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ flex: cell.run, background: lc }} />
                          <div style={{ flex: cell.maint, background: '#a56043' }} />
                          <div style={{ flex: cell.setup, background: '#c89838' }} />
                          <div style={{ flex: Math.max(0, 16 - cell.run - cell.maint - cell.setup), background: 'rgba(45,42,30,0.1)' }} />
                        </div>
                      </div>
                    );
                  })}

                  {/* Weekly avg */}
                  <div style={{ padding: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 8, background: oeeColor(weekAvg), display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid rgba(255,255,255,0.3)` }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#fff' }}>{Math.round(weekAvg * 100)}%</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Footer: daily avg */}
            <div style={{ display: 'grid', gridTemplateColumns: '140px repeat(5, 1fr) 100px', borderTop: '1px solid rgba(45,42,30,0.1)', background: 'rgba(255,255,255,0.25)' }}>
              <div style={{ padding: '10px 14px', fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase' }}>OEE TB ngày</div>
              {[0,1,2,3,4].map(d => {
                const avg = M11_MACHINES.reduce((s, m) => s + ((oeeMap[`${m.id}-${d}`] || {}).oee || 0), 0) / M11_MACHINES.length;
                return (
                  <div key={d} style={{ padding: '10px 8px', textAlign: 'center', fontSize: 13, fontWeight: 800, color: oeeColor(avg), fontFamily: 'monospace' }}>
                    {Math.round(avg * 100)}%
                  </div>
                );
              })}
              <div style={{ padding: '10px 8px', textAlign: 'center', fontSize: 14, fontWeight: 800, color: V3.TEA_DK, fontFamily: 'monospace' }}>87.4%</div>
            </div>
          </div>

          {/* Bottom row: top performers & issues */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ ...V3.glass, borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: V3.INK, marginBottom: 8 }}>🏆 Máy hiệu suất cao nhất</div>
              {[['M10', 'Máy dán nhãn', 98], ['M09', 'Máy chiết chai', 95], ['M04', 'Bồn ủ trà #1', 92]].map(([id, n, v]) => (
                <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px dashed rgba(45,42,30,0.06)', fontSize: 10.5 }}>
                  <div style={{ color: V3.INK }}>{n} <span style={{ color: V3.INK_MUTE, fontSize: 9, fontFamily: 'monospace' }}>{id}</span></div>
                  <div style={{ color: V3.TEA_DK, fontWeight: 700, fontFamily: 'monospace' }}>{v}%</div>
                </div>
              ))}
            </div>
            <div style={{ ...V3.glass, borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: V3.INK, marginBottom: 8 }}>⚠ Máy cần chú ý</div>
              {[['M05', 'Bồn ủ trà #2', 53, 'BT thứ 3 — OEE 0%'], ['M08', 'Máy đóng gói bột', 78, 'Setup nhiều, kẽm năng suất']].map(([id, n, v, note]) => (
                <div key={id} style={{ padding: '6px 0', borderBottom: '1px dashed rgba(45,42,30,0.06)', fontSize: 10.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ color: V3.INK }}>{n} <span style={{ color: V3.INK_MUTE, fontSize: 9, fontFamily: 'monospace' }}>{id}</span></div>
                    <div style={{ color: V3.CLAY_DK, fontWeight: 700, fontFamily: 'monospace' }}>{v}%</div>
                  </div>
                  <div style={{ fontSize: 9.5, color: V3.INK_MUTE, marginTop: 2 }}>{note}</div>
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
// ARTBOARD 3 — SHIFT ROSTER (Ca / tổ phân công)
// ═══════════════════════════════════════════════
const ROSTER_DATA = [
  { name: 'Ng.V.Hùng', role: 'Tổ trưởng', skills: ['L1', 'L2'], schedule: ['S','S','S','S','S','—','—'] },
  { name: 'Tr.T.Mai', role: 'Tổ trưởng', skills: ['L3', 'L4'], schedule: ['—','—','S','C','C','C','C'] },
  { name: 'Lê V.Đức', role: 'KTV bảo trì', skills: ['BT'], schedule: ['D','D','—','—','D','D','D'] },
  { name: 'Ph.T.Hoa', role: 'Vận hành', skills: ['L1'], schedule: ['S','S','C','C','—','—','S'] },
  { name: 'Đ.M.Tuấn', role: 'Vận hành', skills: ['L2', 'L3'], schedule: ['C','—','—','S','S','C','C'] },
  { name: 'Ng.T.Lan', role: 'QC', skills: ['L1','L2','L3','L4'], schedule: ['S','S','S','S','S','—','—'] },
  { name: 'Tr.V.Nam', role: 'Vận hành', skills: ['L4'], schedule: ['C','C','C','—','—','S','S'] },
  { name: 'Lê T.Hà', role: 'Kho NVL', skills: ['L1','L2'], schedule: ['S','S','—','S','S','—','—'] },
];

const SHIFT_COLORS = { S: { bg: '#4a6b3528', color: '#4a6b35', label: 'Sáng' }, C: { bg: '#c8983828', color: '#c89838', label: 'Chiều' }, D: { bg: '#4a687828', color: '#4a6878', label: 'Đêm' }, '—': { bg: 'transparent', color: 'rgba(45,42,30,0.2)', label: 'Nghỉ' } };
const WEEK_DAYS2 = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function M11ShiftRoster() {
  return (
    <V3Shell label="11 Lịch trình · Shift Roster">
      <SxMiniSide active={2}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <div style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,252,245,0.5)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.7)' }}>
          <div style={{ fontSize: 12, color: V3.INK_SOFT }}>Lịch trình máy/ca <span style={{ color: V3.INK_MUTE, margin: '0 6px' }}>/</span><span style={{ color: V3.INK, fontWeight: 600 }}>Phân công ca · Tuần 18</span></div>
          <div style={{ flex: 1 }} />
          <button style={{ padding: '8px 14px', borderRadius: 9, background: `linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border: 'none', color: V3.CREAM, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>💾 Lưu lịch phân công</button>
        </div>

        <div style={{ flex: 1, padding: '16px 20px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Shift legend */}
          <div style={{ display: 'flex', gap: 14 }}>
            {Object.entries(SHIFT_COLORS).filter(([k]) => k !== '—').map(([k, v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 26, height: 20, borderRadius: 5, background: v.bg, border: `1px solid ${v.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9.5, fontWeight: 700, color: v.color }}>{k}</div>
                <span style={{ fontSize: 10.5, color: V3.INK_SOFT }}>{v.label}</span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 26, height: 20, borderRadius: 5, background: 'rgba(45,42,30,0.04)', border: '1px dashed rgba(45,42,30,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9.5, color: 'rgba(45,42,30,0.3)' }}>—</div>
              <span style={{ fontSize: 10.5, color: V3.INK_SOFT }}>Nghỉ</span>
            </div>
          </div>

          {/* Roster table */}
          <div style={{ ...V3.glass, borderRadius: 14 }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '160px 110px 120px repeat(7, 1fr)', gap: 4, padding: '10px 14px', borderBottom: '1px solid rgba(45,42,30,0.08)' }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.4 }}>Nhân viên</div>
              <div style={{ fontSize: 9, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.4 }}>Vai trò</div>
              <div style={{ fontSize: 9, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.4 }}>Kỹ năng line</div>
              {WEEK_DAYS2.map(d => <div key={d} style={{ textAlign: 'center', fontSize: 10.5, fontWeight: 700, color: V3.INK }}>{d}</div>)}
            </div>

            {ROSTER_DATA.map((r, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '160px 110px 120px repeat(7, 1fr)', gap: 4, padding: '10px 14px', alignItems: 'center', borderBottom: i < ROSTER_DATA.length - 1 ? '1px dashed rgba(45,42,30,0.06)' : 'none' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: V3.INK }}>{r.name}</div>
                <div style={{ fontSize: 10, color: V3.INK_SOFT }}>{r.role}</div>
                <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  {r.skills.map(s => (
                    <span key={s} style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: `${M11_LINE_COLORS[s]}22`, color: M11_LINE_COLORS[s], fontWeight: 700, border: `1px solid ${M11_LINE_COLORS[s]}40` }}>{s}</span>
                  ))}
                </div>
                {r.schedule.map((s, di) => {
                  const sc = SHIFT_COLORS[s];
                  return (
                    <div key={di} style={{ display: 'flex', justifyContent: 'center' }}>
                      <div style={{ width: 30, height: 28, borderRadius: 6, background: sc.bg, border: s === '—' ? '1px dashed rgba(45,42,30,0.15)' : `1px solid ${sc.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: sc.color, cursor: 'pointer' }}>{s}</div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Ca coverage summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[
              { id: 'S', label: 'Ca sáng', members: ['Ng.V.Hùng', 'Ph.T.Hoa', 'Ng.T.Lan', 'Lê T.Hà'], lines: 'L1 L2 L3 L4 ✓ QC', color: '#4a6b35' },
              { id: 'C', label: 'Ca chiều', members: ['Tr.T.Mai', 'Đ.M.Tuấn', 'Tr.V.Nam'], lines: 'L3 L4 · thiếu L1', color: '#c89838' },
              { id: 'D', label: 'Ca đêm', members: ['Lê V.Đức'], lines: 'BT · Không SX', color: '#4a6878' },
            ].map(c => (
              <div key={c.id} style={{ padding: 14, borderRadius: 12, ...V3.glass, borderLeft: `3px solid ${c.color}` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: c.color, marginBottom: 6 }}>{c.label}</div>
                <div style={{ fontSize: 10.5, color: V3.INK, marginBottom: 4 }}>{c.members.join(' · ')}</div>
                <div style={{ fontSize: 10, color: V3.INK_MUTE }}>{c.lines}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

window.M11Daily = M11Daily;
window.M11Weekly = M11Weekly;
window.M11ShiftRoster = M11ShiftRoster;
