// Màn 10 — Kế hoạch Sản xuất
// 3 artboards: Weekly Gantt · Monthly Calendar · Demand Import

// ── Line color map ──────────────────────────────
const LINE_COLORS = {
  'Line 1': { bg: '#4a6b35', light: '#6b8e4e22', border: '#4a6b35', label: '#f5efe2' },
  'Line 2': { bg: '#a56043', light: '#c77b5a22', border: '#a56043', label: '#f5efe2' },
  'Line 3': { bg: '#c89838', light: '#c8983822', border: '#c89838', label: '#2d2a1e' },
  'Line 4': { bg: '#4a6878', light: '#4a687822', border: '#4a6878', label: '#f5efe2' },
};

const LINE_NAMES = {
  'Line 1': 'Syrup',
  'Line 2': 'Trà',
  'Line 3': 'Bột',
  'Line 4': 'Đóng gói',
};

// ── Sample data ─────────────────────────────────
const WEEK_ORDERS = [
  // [line, day(0=T2), startHour, durationH, product, moId, qty, status]
  ['Line 1', 0,  6, 8,  'Syrup đào 1L',       'MO-018', '400L',  'running'],
  ['Line 1', 1,  6, 10, 'Syrup lài 1L',        'MO-019', '500L',  'planned'],
  ['Line 1', 2, 14,  8, 'Syrup dâu 750ml',     'MO-020', '300L',  'planned'],
  ['Line 1', 3,  6,  6, 'Syrup matcha 1L',     'MO-021', '200L',  'draft'],
  ['Line 1', 4,  6, 12, 'Syrup vải 1L',        'MO-022', '600L',  'planned'],
  ['Line 2', 0,  6, 12, 'Trà lài 100g',        'MO-023', '800kg', 'running'],
  ['Line 2', 1, 14,  8, 'Trà đào xanh 100g',   'MO-024', '400kg', 'planned'],
  ['Line 2', 2,  6, 10, 'Trà lài 100g',        'MO-025', '600kg', 'planned'],
  ['Line 2', 3,  6, 14, 'Trà chanh gừng 80g',  'MO-026', '500kg', 'draft'],
  ['Line 2', 4, 14,  6, 'Trà bạc hà 100g',     'MO-027', '300kg', 'planned'],
  ['Line 3', 0, 14,  8, 'Bột matcha 20g',      'MO-028', '2000g', 'running'],
  ['Line 3', 1,  6,  6, 'Bột sữa tươi 500g',   'MO-029', '800g',  'planned'],
  ['Line 3', 2, 14, 10, 'Bột cacao 200g',      'MO-030', '1200g', 'planned'],
  ['Line 3', 3,  6,  8, 'Bột matcha 20g',      'MO-031', '2400g', 'draft'],
  ['Line 3', 4,  6, 12, 'Bột trà đen 200g',    'MO-032', '900g',  'planned'],
  ['Line 4', 0,  8,  6, 'Đóng gói syrup đào',  'MO-018', '400 ch','running'],
  ['Line 4', 1, 14,  6, 'Đóng gói trà lài',    'MO-023', '800pk', 'planned'],
  ['Line 4', 2,  8,  8, 'Đóng gói bột matcha', 'MO-028', '2000pk','planned'],
  ['Line 4', 3, 14,  6, 'Đóng gói syrup lài',  'MO-019', '500 ch','draft'],
  ['Line 4', 4,  8, 10, 'Đóng gói mix T4',     'MO-033', 'batch', 'planned'],
];

const DAY_LABELS = ['T2\n28/04', 'T3\n29/04', 'T4\n30/04', 'T5\n01/05', 'T6\n02/05'];
const LINES = ['Line 1', 'Line 2', 'Line 3', 'Line 4'];

// ── CAPACITY data ────────────────────────────────
const CAPACITY = [
  { line: 'Line 1', planned: 44, total: 60, unit: 'giờ/tuần' },
  { line: 'Line 2', planned: 50, total: 60, unit: 'giờ/tuần' },
  { line: 'Line 3', planned: 44, total: 60, unit: 'giờ/tuần' },
  { line: 'Line 4', planned: 36, total: 60, unit: 'giờ/tuần' },
];

// ── STATUS helpers ───────────────────────────────
const STATUS_STYLE = {
  running: { bg: '#4a6b35', border: '#2d4a20', label: 'Đang chạy', text: '#f5efe2' },
  planned: { bg: '#6b8e4e', border: '#4a6b35', label: 'Kế hoạch', text: '#f5efe2' },
  draft:   { bg: 'rgba(200,152,56,0.35)', border: '#c89838', label: 'Nháp', text: '#2d2a1e' },
  done:    { bg: 'rgba(45,42,30,0.18)', border: 'rgba(45,42,30,0.25)', label: 'Hoàn thành', text: 'rgba(45,42,30,0.65)' },
};

// ═══════════════════════════════════════════════
// ARTBOARD 1 — WEEKLY GANTT VIEW
// ═══════════════════════════════════════════════
function KhWeekly() {
  const [selOrder, setSelOrder] = React.useState(null);
  const [hovDay, setHovDay] = React.useState(null);

  // Hours axis: 6 → 22 = 16 columns
  const H_START = 6, H_END = 22, H_TOTAL = H_END - H_START;
  const ROW_H = 72;
  const GANTT_W = 800; // px
  const pxPerH = GANTT_W / H_TOTAL;

  const ordersForLine = (line) => WEEK_ORDERS.filter(o => o[0] === line);

  return (
    <V3Shell label="10 Kế hoạch SX · Weekly">
      <SxMiniSide active={1}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <div style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,252,245,0.5)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.7)' }}>
          <div style={{ fontSize: 12, color: V3.INK_SOFT }}>Sản xuất <span style={{ color: V3.INK_MUTE, margin: '0 6px' }}>/</span><span style={{ color: V3.INK, fontWeight: 600 }}>Kế hoạch SX</span></div>
          <div style={{ flex: 1 }} />
          {/* Week nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 9, ...V3.glass }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13, padding: '0 4px' }}>‹</button>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: V3.INK, minWidth: 140, textAlign: 'center' }}>Tuần 18 · 28/04 – 02/05/2026</span>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13, padding: '0 4px' }}>›</button>
          </div>
          {/* View toggle */}
          <div style={{ display: 'flex', borderRadius: 9, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.7)' }}>
            {['Tuần', 'Tháng'].map((v, i) => (
              <button key={v} style={{ padding: '6px 14px', background: i === 0 ? V3.TEA_DK : 'rgba(255,255,255,0.5)', color: i === 0 ? V3.CREAM : V3.INK, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 11, fontWeight: 600 }}>{v}</button>
            ))}
          </div>
          <button style={{ padding: '8px 14px', borderRadius: 9, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(45,42,30,0.1)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', color: V3.INK, fontWeight: 500 }}>📥 Import đơn hàng</button>
          <button style={{ padding: '8px 14px', borderRadius: 9, background: `linear-gradient(135deg,${V3.TEA},${V3.TEA_DK})`, border: 'none', color: V3.CREAM, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>✓ Duyệt tất cả nháp (3)</button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>

          {/* ── GANTT AREA ── */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto', padding: '14px 0 14px 16px' }}>

            {/* Day headers */}
            <div style={{ display: 'flex', marginLeft: 88, marginBottom: 0 }}>
              {DAY_LABELS.map((d, i) => (
                <div key={i} style={{ flex: 1, padding: '6px 0', textAlign: 'center', fontSize: 10.5, fontWeight: 700, color: i === 0 ? V3.TEA_DK : V3.INK, lineHeight: 1.4, whiteSpace: 'pre' }}>{d}</div>
              ))}
            </div>

            {/* Line rows */}
            {LINES.map((line) => {
              const lc = LINE_COLORS[line];
              const lineOrders = ordersForLine(line);
              return (
                <div key={line} style={{ display: 'flex', marginBottom: 8, alignItems: 'stretch', minHeight: ROW_H }}>
                  {/* Line label */}
                  <div style={{ width: 88, flexShrink: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingRight: 10 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: lc.bg }}>{line}</div>
                    <div style={{ fontSize: 9.5, color: V3.INK_MUTE }}>{LINE_NAMES[line]}</div>
                  </div>

                  {/* Day cells */}
                  {[0, 1, 2, 3, 4].map((dayIdx) => {
                    const dayOrders = lineOrders.filter(o => o[1] === dayIdx);
                    const totalH = dayOrders.reduce((s, o) => s + o[3], 0);
                    const loadPct = Math.round((totalH / 16) * 100);
                    const isOver = loadPct > 100;

                    return (
                      <div key={dayIdx} onMouseEnter={() => setHovDay(`${line}-${dayIdx}`)} onMouseLeave={() => setHovDay(null)}
                        style={{ flex: 1, marginRight: 4, borderRadius: 10, background: hovDay === `${line}-${dayIdx}` ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.25)', border: `1px solid ${isOver ? V3.CLAY_DK + '60' : 'rgba(255,255,255,0.6)'}`, position: 'relative', overflow: 'hidden', minHeight: ROW_H, display: 'flex', flexDirection: 'column', gap: 3, padding: 4 }}>

                        {/* Load indicator strip */}
                        <div style={{ height: 3, borderRadius: 2, background: 'rgba(45,42,30,0.08)', overflow: 'hidden', flexShrink: 0 }}>
                          <div style={{ width: Math.min(loadPct, 100) + '%', height: '100%', background: isOver ? V3.CLAY_DK : lc.bg, borderRadius: 2 }} />
                        </div>

                        {/* Order blocks */}
                        {dayOrders.map((o, oi) => {
                          const ss = STATUS_STYLE[o[7]] || STATUS_STYLE.planned;
                          return (
                            <div key={oi} onClick={() => setSelOrder(selOrder === o[5] ? null : o[5])}
                              style={{ borderRadius: 6, padding: '4px 6px', background: ss.bg, border: `1px solid ${ss.border}`, cursor: 'pointer', flexShrink: 0, position: 'relative', boxShadow: selOrder === o[5] ? `0 0 0 2px #fff, 0 0 0 4px ${lc.bg}` : 'none' }}>
                              <div style={{ fontSize: 9.5, fontWeight: 700, color: ss.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{o[4]}</div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 1 }}>
                                <span style={{ fontSize: 8.5, color: ss.text, opacity: 0.8, fontFamily: 'monospace' }}>{o[5]}</span>
                                <span style={{ fontSize: 8.5, color: ss.text, opacity: 0.8 }}>{o[2]}h–{o[2] + o[3]}h</span>
                              </div>
                            </div>
                          );
                        })}

                        {/* Overload warning */}
                        {isOver && (
                          <div style={{ position: 'absolute', top: 4, right: 4, fontSize: 9, color: V3.CLAY_DK, fontWeight: 700 }}>⚠{loadPct}%</div>
                        )}
                        {dayOrders.length === 0 && (
                          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: 10, color: 'rgba(45,42,30,0.2)' }}>+ kéo lệnh vào</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Legend */}
            <div style={{ display: 'flex', gap: 12, marginTop: 8, marginLeft: 88 }}>
              {Object.entries(STATUS_STYLE).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: v.bg, border: `1px solid ${v.border}` }} />
                  <span style={{ color: V3.INK_SOFT }}>{v.label}</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: V3.CLAY_DK }} />
                <span style={{ color: V3.INK_SOFT }}>Quá tải (&gt;100%)</span>
              </div>
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div style={{ width: 300, flexShrink: 0, background: 'rgba(255,252,245,0.35)', borderLeft: '1px solid rgba(255,255,255,0.85)', padding: 16, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Capacity per line */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Tải năng lực tuần này</div>
              {CAPACITY.map((c) => {
                const lc = LINE_COLORS[c.line];
                const pct = Math.round((c.planned / c.total) * 100);
                const isHigh = pct > 80;
                return (
                  <div key={c.line} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: V3.INK }}>{c.line} · {LINE_NAMES[c.line]}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: isHigh ? V3.WARN : lc.bg, fontFamily: 'monospace' }}>{pct}%</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, background: 'rgba(45,42,30,0.08)', overflow: 'hidden' }}>
                      <div style={{ width: pct + '%', height: '100%', background: `linear-gradient(90deg, ${lc.bg}, ${lc.bg}dd)`, borderRadius: 4 }} />
                    </div>
                    <div style={{ fontSize: 9.5, color: V3.INK_MUTE, marginTop: 3 }}>{c.planned}h / {c.total}h · còn {c.total - c.planned}h trống</div>
                  </div>
                );
              })}
            </div>

            {/* Order detail panel */}
            {selOrder ? (
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Chi tiết lệnh</div>
                {(() => {
                  const o = WEEK_ORDERS.find(x => x[5] === selOrder);
                  if (!o) return null;
                  const lc = LINE_COLORS[o[0]];
                  const ss = STATUS_STYLE[o[7]] || STATUS_STYLE.planned;
                  return (
                    <div style={{ padding: 14, borderRadius: 12, ...V3.glass }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 9, background: lc.bg, color: lc.label, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{o[0].replace('Line ', 'L')}</div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: V3.INK }}>{o[4]}</div>
                          <div style={{ fontSize: 10, color: V3.INK_SOFT, fontFamily: 'monospace' }}>{o[5]}</div>
                        </div>
                      </div>
                      {[
                        ['📍 Line', o[0]],
                        ['📅 Ngày', DAY_LABELS[o[1]].replace('\n', ' ')],
                        ['🕐 Giờ', `${o[2]}:00 – ${o[2] + o[3]}:00 (${o[3]}h)`],
                        ['📦 SL', o[6]],
                        // qty is o[6], status is o[7]
                        ['⚡ Trạng thái', ss.label],
                      ].map(([l, v]) => (
                        <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 10.5, borderBottom: '1px dashed rgba(45,42,30,0.06)' }}>
                          <span style={{ color: V3.INK_SOFT }}>{l}</span>
                          <span style={{ color: V3.INK, fontWeight: 600 }}>{v}</span>
                        </div>
                      ))}
                      {o[7] === 'draft' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 10 }}>
                          <button style={{ padding: '7px', borderRadius: 8, background: V3.TEA_DK, border: 'none', color: V3.CREAM, fontSize: 10.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>✓ Duyệt</button>
                          <button style={{ padding: '7px', borderRadius: 8, background: 'rgba(165,96,67,0.15)', border: `1px solid ${V3.CLAY_DK}`, color: V3.CLAY_DK, fontSize: 10.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>✕ Từ chối</button>
                        </div>
                      )}
                      {o[7] === 'planned' && (
                        <button style={{ width: '100%', padding: '7px', borderRadius: 8, background: 'rgba(45,42,30,0.06)', border: '1px solid rgba(45,42,30,0.12)', color: V3.INK, fontSize: 10.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', marginTop: 10 }}>✏ Chỉnh sửa lịch</button>
                      )}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div style={{ padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.25)', border: '1px dashed rgba(45,42,30,0.1)', textAlign: 'center' }}>
                <div style={{ fontSize: 20, marginBottom: 6 }}>👆</div>
                <div style={{ fontSize: 11, color: V3.INK_SOFT }}>Click vào lệnh SX để xem chi tiết & duyệt</div>
              </div>
            )}

            {/* Demand alerts */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>⚡ Cảnh báo kế hoạch</div>
              {[
                { type: 'warn', msg: 'MO-026 (Trà chanh gừng) chưa đủ NVL trước 01/05', action: 'Xem MRP' },
                { type: 'info', msg: '3 lệnh nháp chờ duyệt', action: 'Duyệt tất cả' },
                { type: 'ok', msg: 'Line 4 còn 24h trống tuần này', action: 'Thêm lệnh' },
              ].map((a, i) => {
                const c = a.type === 'warn' ? V3.CLAY_DK : a.type === 'info' ? V3.WARN : V3.TEA_DK;
                return (
                  <div key={i} style={{ padding: '8px 10px', borderRadius: 8, background: `${c}12`, borderLeft: `2px solid ${c}`, marginBottom: 6 }}>
                    <div style={{ fontSize: 10.5, color: V3.INK, lineHeight: 1.4 }}>{a.msg}</div>
                    <button style={{ marginTop: 4, fontSize: 9.5, color: c, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>{a.action} →</button>
                  </div>
                );
              })}
            </div>

            {/* Weekly KPIs */}
            <div style={{ ...V3.glass, borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Tổng tuần 18</div>
              {[
                ['Lệnh kế hoạch', '20'],
                ['Lệnh đang chạy', '4'],
                ['Lệnh nháp', '3'],
                ['Sản lượng ước', '~8,400 đơn vị'],
                ['Tổng giờ máy', '174 / 240h'],
              ].map(([l, v], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 10.5, borderBottom: i < 4 ? '1px dashed rgba(45,42,30,0.06)' : 'none' }}>
                  <span style={{ color: V3.INK_SOFT }}>{l}</span>
                  <span style={{ color: V3.INK, fontWeight: 700, fontFamily: 'monospace' }}>{v}</span>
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
// ARTBOARD 2 — MONTHLY CALENDAR VIEW
// ═══════════════════════════════════════════════
const MONTH_DATA = (() => {
  // April 2026: starts Wednesday (3), 30 days
  const data = {};
  const orders = [
    [1,  'Line 1', 'Syrup đào', 'done'],
    [2,  'Line 2', 'Trà lài', 'done'],
    [3,  'Line 1', 'Syrup dâu', 'done'],
    [7,  'Line 1', 'Syrup matcha', 'done'],
    [7,  'Line 3', 'Bột cacao', 'done'],
    [8,  'Line 2', 'Trà đào xanh', 'done'],
    [9,  'Line 4', 'Đóng gói', 'done'],
    [14, 'Line 1', 'Syrup vải', 'done'],
    [15, 'Line 2', 'Trà bạc hà', 'done'],
    [16, 'Line 3', 'Bột matcha', 'done'],
    [21, 'Line 1', 'Syrup lài', 'done'],
    [22, 'Line 2', 'Trà chanh gừng', 'done'],
    [23, 'Line 3', 'Bột sữa tươi', 'done'],
    [24, 'Line 1', 'Syrup đào', 'running'],
    [24, 'Line 2', 'Trà lài 100g', 'running'],
    [24, 'Line 3', 'Bột matcha', 'running'],
    [28, 'Line 1', 'Syrup lài', 'planned'],
    [28, 'Line 2', 'Trà đào xanh', 'planned'],
    [29, 'Line 1', 'Syrup dâu', 'planned'],
    [29, 'Line 3', 'Bột cacao', 'planned'],
    [30, 'Line 2', 'Trà bạc hà', 'planned'],
    [30, 'Line 4', 'Đóng gói', 'planned'],
  ];
  orders.forEach(([d, line, prod, status]) => {
    if (!data[d]) data[d] = [];
    data[d].push({ line, prod, status });
  });
  return data;
})();

function KhMonthly() {
  const [selDay, setSelDay] = React.useState(24);
  // April 2026: April 1 = Wednesday = offset 2 (0=Mon)
  const OFFSET = 2;
  const DAYS_IN_MONTH = 30;
  const cells = Array.from({ length: OFFSET + DAYS_IN_MONTH }, (_, i) => i < OFFSET ? null : i - OFFSET + 1);
  // pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <V3Shell label="10 Kế hoạch SX · Monthly">
      <SxMiniSide active={1}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <div style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,252,245,0.5)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.7)' }}>
          <div style={{ fontSize: 12, color: V3.INK_SOFT }}>Sản xuất <span style={{ color: V3.INK_MUTE, margin: '0 6px' }}>/</span><span style={{ color: V3.INK, fontWeight: 600 }}>Kế hoạch SX</span></div>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 9, ...V3.glass }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13 }}>‹</button>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: V3.INK, minWidth: 140, textAlign: 'center' }}>Tháng 4 / 2026</span>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: V3.INK, fontSize: 13 }}>›</button>
          </div>
          <div style={{ display: 'flex', borderRadius: 9, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.7)' }}>
            {['Tuần', 'Tháng'].map((v, i) => (
              <button key={v} style={{ padding: '6px 14px', background: i === 1 ? V3.TEA_DK : 'rgba(255,255,255,0.5)', color: i === 1 ? V3.CREAM : V3.INK, border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 11, fontWeight: 600 }}>{v}</button>
            ))}
          </div>
          <button style={{ padding: '8px 14px', borderRadius: 9, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(45,42,30,0.1)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', color: V3.INK }}>📊 Xuất kế hoạch tháng</button>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>

          {/* Calendar */}
          <div style={{ flex: 1, padding: '14px 16px', overflow: 'auto' }}>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
              {Object.entries(LINE_COLORS).map(([line, lc]) => (
                <div key={line} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: lc.bg }} />
                  <span style={{ fontSize: 10, color: V3.INK_SOFT }}>{line} · {LINE_NAMES[line]}</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: 'rgba(45,42,30,0.15)', border: '1px dashed rgba(45,42,30,0.3)' }} />
                <span style={{ fontSize: 10, color: V3.INK_SOFT }}>Nháp</span>
              </div>
            </div>

            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, padding: '4px 0' }}>{d}</div>
              ))}
            </div>

            {/* Weeks */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {weeks.map((week, wi) => (
                <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
                  {week.map((day, di) => {
                    const isToday = day === 24;
                    const isPast = day && day < 24;
                    const isSel = day === selDay;
                    const dayOrders = day ? (MONTH_DATA[day] || []) : [];
                    return (
                      <div key={di} onClick={() => day && setSelDay(day)}
                        style={{ minHeight: 90, borderRadius: 10, padding: '6px 7px', background: day ? (isSel ? `${V3.TEA}18` : isPast ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.4)') : 'transparent', border: day ? `1px solid ${isSel ? V3.TEA_DK : isToday ? V3.TEA_DK + '80' : 'rgba(255,255,255,0.7)'}` : 'none', cursor: day ? 'pointer' : 'default', position: 'relative' }}>
                        {day && (
                          <>
                            <div style={{ fontSize: 11, fontWeight: isToday ? 800 : 600, color: isToday ? V3.TEA_DK : isPast ? V3.INK_MUTE : V3.INK, marginBottom: 4 }}>
                              {day}
                              {isToday && <span style={{ marginLeft: 4, fontSize: 8.5, padding: '1px 4px', borderRadius: 3, background: V3.TEA_DK, color: V3.CREAM, fontWeight: 700 }}>HÔM NAY</span>}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              {dayOrders.slice(0, 3).map((o, oi) => {
                                const lc = LINE_COLORS[o.line];
                                const isDraft = o.status === 'draft';
                                return (
                                  <div key={oi} style={{ borderRadius: 4, padding: '2px 5px', background: isDraft ? 'transparent' : lc.bg, border: isDraft ? `1px dashed ${lc.bg}` : 'none', fontSize: 9, color: isDraft ? lc.bg : lc.label, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', opacity: isPast ? 0.5 : 1 }}>
                                    {o.line.replace('Line ', 'L')} · {o.prod}
                                  </div>
                                );
                              })}
                              {dayOrders.length > 3 && (
                                <div style={{ fontSize: 8.5, color: V3.INK_MUTE, padding: '1px 4px' }}>+{dayOrders.length - 3} lệnh khác</div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Day detail panel */}
          <div style={{ width: 280, flexShrink: 0, background: 'rgba(255,252,245,0.35)', borderLeft: '1px solid rgba(255,255,255,0.85)', padding: 16, overflow: 'auto' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: V3.INK, marginBottom: 12 }}>
              {selDay ? `📅 Ngày ${selDay}/04/2026` : 'Chọn ngày để xem'}
            </div>
            {selDay && (MONTH_DATA[selDay] || []).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(MONTH_DATA[selDay] || []).map((o, i) => {
                  const lc = LINE_COLORS[o.line];
                  const ss = STATUS_STYLE[o.status] || STATUS_STYLE.planned;
                  return (
                    <div key={i} style={{ padding: 12, borderRadius: 10, ...V3.glass, borderLeft: `3px solid ${lc.bg}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 7, background: lc.bg, color: lc.label, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>{o.line.replace('Line ', 'L')}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 11.5, fontWeight: 700, color: V3.INK }}>{o.prod}</div>
                          <div style={{ fontSize: 9.5, color: V3.INK_SOFT }}>{o.line} · {LINE_NAMES[o.line]}</div>
                        </div>
                        <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, background: `${ss.bg}`, color: ss.text, fontWeight: 700 }}>{ss.label}</span>
                      </div>
                    </div>
                  );
                })}
                <button style={{ width: '100%', padding: '9px', borderRadius: 9, background: `${V3.TEA}18`, border: `1px dashed ${V3.TEA_DK}`, color: V3.TEA_DK, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ Thêm lệnh ngày này</button>
              </div>
            ) : selDay ? (
              <div style={{ padding: 20, textAlign: 'center', borderRadius: 10, background: 'rgba(255,255,255,0.3)', border: '1px dashed rgba(45,42,30,0.1)' }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>📭</div>
                <div style={{ fontSize: 11, color: V3.INK_SOFT, marginBottom: 10 }}>Chưa có lệnh SX ngày này</div>
                <button style={{ padding: '8px 16px', borderRadius: 8, background: V3.TEA_DK, border: 'none', color: V3.CREAM, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ Tạo lệnh</button>
              </div>
            ) : null}

            {/* Monthly summary */}
            <div style={{ marginTop: 16, ...V3.glass, borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Tháng 4 · tổng kết</div>
              {[
                ['Tổng lệnh', '22'],
                ['Đã hoàn thành', '16'],
                ['Đang chạy', '3'],
                ['Kế hoạch', '3'],
                ['Hoàn thành %', '72.7%'],
              ].map(([l, v], i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 10.5, borderBottom: i < 4 ? '1px dashed rgba(45,42,30,0.06)' : 'none' }}>
                  <span style={{ color: V3.INK_SOFT }}>{l}</span>
                  <span style={{ color: V3.INK, fontWeight: 700 }}>{v}</span>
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
// ARTBOARD 3 — DEMAND IMPORT & BULK APPROVE
// ═══════════════════════════════════════════════
const DEMAND_ROWS = [
  { sp: 'Syrup đào 1L', soId: 'SO-0482', khach: 'Quán Bubble A3', qty: '600L', deadline: '05/05', line: 'Line 1', moExist: 'MO-022', daysLeft: 11, ok: true },
  { sp: 'Trà lài 100g', soId: 'SO-0483', khach: 'Quán Lily Tea', qty: '400kg', deadline: '06/05', line: 'Line 2', moExist: null, daysLeft: 12, ok: true },
  { sp: 'Bột matcha 20g', soId: 'SO-0484', khach: 'Cửa hàng Xanh', qty: '1200 gói', deadline: '03/05', line: 'Line 3', moExist: null, daysLeft: 9, ok: false, warn: 'Lead time NVL 14 ngày — nguy cơ trễ' },
  { sp: 'Syrup vải 1L', soId: 'SO-0481', khach: 'Chuỗi Sữa Tươi B', qty: '800L', deadline: '08/05', line: 'Line 1', moExist: null, daysLeft: 14, ok: true },
  { sp: 'Trà chanh gừng 80g', soId: 'SO-0485', khach: 'Distributor CT', qty: '600kg', deadline: '01/05', line: 'Line 2', moExist: 'MO-026', daysLeft: 7, ok: false, warn: 'NVL thiếu — E202 chỉ còn 0.08kg' },
];

const DRAFT_ORDERS = [
  { id: 'MO-D01', sp: 'Syrup đào 1L', line: 'Line 1', qty: '600L', date: '28/04', dur: '10h', nvl: 'ok' },
  { id: 'MO-D02', sp: 'Bột matcha 20g', line: 'Line 3', qty: '1200 gói', date: '30/04', dur: '8h', nvl: 'warn' },
  { id: 'MO-D03', sp: 'Syrup vải 1L', line: 'Line 1', qty: '800L', date: '02/05', dur: '12h', nvl: 'ok' },
];

function KhDemandImport() {
  const [checked, setChecked] = React.useState({ 'MO-D01': true, 'MO-D02': false, 'MO-D03': true });

  return (
    <V3Shell label="10 Kế hoạch SX · Demand Import">
      <SxMiniSide active={1}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Topbar */}
        <div style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,252,245,0.5)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.7)' }}>
          <div style={{ fontSize: 12, color: V3.INK_SOFT }}>Sản xuất / Kế hoạch SX <span style={{ color: V3.INK_MUTE, margin: '0 6px' }}>/</span><span style={{ color: V3.INK, fontWeight: 600 }}>Import đơn hàng → Lệnh SX</span></div>
          <div style={{ flex: 1 }} />
          <button style={{ padding: '8px 14px', borderRadius: 9, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(45,42,30,0.1)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', color: V3.INK }}>← Quay lại kế hoạch</button>
        </div>

        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>

          {/* Left: Demand from orders */}
          <div style={{ flex: 1, padding: '14px 16px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Step indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
              {[
                { n: '1', l: 'Đơn hàng cần SX', a: true },
                { n: '2', l: 'Tạo lệnh nháp', a: true },
                { n: '3', l: 'Duyệt lệnh', a: false },
              ].map((s, i, arr) => (
                <React.Fragment key={i}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: s.a ? V3.TEA_DK : 'rgba(45,42,30,0.1)', color: s.a ? V3.CREAM : V3.INK_MUTE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>{s.n}</div>
                    <span style={{ fontSize: 11.5, fontWeight: s.a ? 700 : 400, color: s.a ? V3.INK : V3.INK_MUTE }}>{s.l}</span>
                  </div>
                  {i < arr.length - 1 && <div style={{ flex: 1, height: 1, background: 'rgba(45,42,30,0.1)', margin: '0 12px' }} />}
                </React.Fragment>
              ))}
            </div>

            {/* Demand table */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: V3.INK, marginBottom: 8 }}>📋 Đơn hàng cần tạo lệnh SX (tự tính từ Module Bán hàng)</div>
              <div style={{ ...V3.glass, borderRadius: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1.6fr 100px 1fr 90px 90px 80px 1fr', gap: 8, padding: '10px 14px', fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, borderBottom: '1px solid rgba(45,42,30,0.08)' }}>
                  <div>Đơn hàng</div><div>Sản phẩm</div><div>SL cần</div><div>Khách</div><div>Deadline</div><div>Line đề xuất</div><div>Lệnh SX</div><div>Trạng thái</div>
                </div>
                {DEMAND_ROWS.map((r, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '120px 1.6fr 100px 1fr 90px 90px 80px 1fr', gap: 8, padding: '10px 14px', alignItems: 'center', borderBottom: i < DEMAND_ROWS.length - 1 ? '1px dashed rgba(45,42,30,0.06)' : 'none', background: r.warn ? `${V3.CLAY_DK}05` : 'transparent' }}>
                    <div style={{ fontSize: 10.5, fontFamily: 'monospace', color: V3.INK, fontWeight: 700 }}>{r.soId}</div>
                    <div style={{ fontSize: 11, color: V3.INK, fontWeight: 500 }}>{r.sp}</div>
                    <div style={{ fontSize: 11, color: V3.INK, fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums' }}>{r.qty}</div>
                    <div style={{ fontSize: 10.5, color: V3.INK_SOFT }}>{r.khach}</div>
                    <div style={{ fontSize: 11, color: r.daysLeft < 10 ? V3.CLAY_DK : V3.INK, fontWeight: r.daysLeft < 10 ? 700 : 400, fontFamily: 'monospace' }}>{r.deadline}</div>
                    <div style={{ fontSize: 10.5, color: LINE_COLORS[r.line].bg, fontWeight: 600 }}>{r.line}</div>
                    <div style={{ fontSize: 10, fontFamily: 'monospace', color: r.moExist ? V3.TEA_DK : V3.INK_MUTE }}>{r.moExist || '—'}</div>
                    <div>
                      {r.warn ? (
                        <div style={{ fontSize: 9.5, color: V3.CLAY_DK, fontWeight: 600 }}>⚠ {r.warn}</div>
                      ) : r.moExist ? (
                        <span style={{ fontSize: 9.5, color: V3.TEA_DK, fontWeight: 700 }}>✓ Đã có lệnh</span>
                      ) : (
                        <button style={{ padding: '4px 10px', borderRadius: 6, background: `${V3.TEA}18`, border: `1px solid ${V3.TEA_DK}30`, color: V3.TEA_DK, fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>+ Tạo lệnh</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Draft orders to approve */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: V3.INK }}>📝 Lệnh nháp chờ duyệt ({DRAFT_ORDERS.length})</div>
                <button style={{ padding: '6px 12px', borderRadius: 8, background: V3.TEA_DK, border: 'none', color: V3.CREAM, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>✓ Duyệt {Object.values(checked).filter(Boolean).length} lệnh đã chọn</button>
              </div>
              <div style={{ ...V3.glass, borderRadius: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '32px 100px 1.4fr 80px 100px 80px 80px 80px', gap: 8, padding: '10px 14px', fontSize: 9, color: V3.INK_MUTE, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, borderBottom: '1px solid rgba(45,42,30,0.08)' }}>
                  <div/>
                  <div>Mã lệnh</div><div>Sản phẩm</div><div>SL</div><div>Line</div><div>Ngày SX</div><div>Thời lượng</div><div>NVL</div>
                </div>
                {DRAFT_ORDERS.map((r, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '32px 100px 1.4fr 80px 100px 80px 80px 80px', gap: 8, padding: '10px 14px', alignItems: 'center', borderBottom: i < DRAFT_ORDERS.length - 1 ? '1px dashed rgba(45,42,30,0.06)' : 'none', background: checked[r.id] ? `${V3.TEA}08` : 'transparent' }}>
                    <input type="checkbox" checked={!!checked[r.id]} onChange={e => setChecked(p => ({ ...p, [r.id]: e.target.checked }))} style={{ width: 15, height: 15, accentColor: V3.TEA_DK, cursor: 'pointer' }}/>
                    <div style={{ fontSize: 10.5, fontFamily: 'monospace', color: V3.INK, fontWeight: 700 }}>{r.id}</div>
                    <div style={{ fontSize: 11.5, color: V3.INK, fontWeight: 500 }}>{r.sp}</div>
                    <div style={{ fontSize: 11, color: V3.INK, fontFamily: 'monospace' }}>{r.qty}</div>
                    <div style={{ fontSize: 10.5, color: LINE_COLORS[r.line].bg, fontWeight: 600 }}>{r.line}</div>
                    <div style={{ fontSize: 10.5, color: V3.INK, fontFamily: 'monospace' }}>{r.date}</div>
                    <div style={{ fontSize: 10.5, color: V3.INK_SOFT }}>{r.dur}</div>
                    <div>
                      <span style={{ fontSize: 9.5, padding: '2px 6px', borderRadius: 4, background: r.nvl === 'ok' ? `${V3.TEA}20` : `${V3.WARN}20`, color: r.nvl === 'ok' ? V3.TEA_DK : V3.WARN, fontWeight: 700 }}>{r.nvl === 'ok' ? '✓ Đủ' : '⚠ Thiếu'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Summary panel */}
          <div style={{ width: 280, flexShrink: 0, background: 'rgba(255,252,245,0.35)', borderLeft: '1px solid rgba(255,255,255,0.85)', padding: 16, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 14, background: `linear-gradient(135deg, ${V3.TEA_DK}, ${V3.TEA})`, color: V3.CREAM }}>
              <div style={{ fontSize: 10, opacity: 0.85, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>Tóm tắt import</div>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 4 }}>5 đơn hàng</div>
              <div style={{ fontSize: 11, opacity: 0.9, marginTop: 2 }}>Cần tạo 3 lệnh SX mới · 2 đã có</div>
            </div>
            <div style={{ ...V3.glass, borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: V3.INK_MUTE, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Vấn đề cần xử lý</div>
              {[
                { i: '🔴', t: 'NVL thiếu (E202)', d: 'MO-026 Trà chanh gừng', c: V3.CLAY_DK },
                { i: '🟡', t: 'Lead time nguy hiểm', d: 'Bột matcha 20g deadline 03/05', c: V3.WARN },
                { i: '🟢', t: 'Sẵn sàng duyệt', d: '2/3 lệnh nháp đủ điều kiện', c: V3.TEA_DK },
              ].map((x, i) => (
                <div key={i} style={{ padding: '8px 0', fontSize: 10.5, borderBottom: i < 2 ? '1px dashed rgba(45,42,30,0.06)' : 'none' }}>
                  <div style={{ fontWeight: 700, color: x.c }}>{x.i} {x.t}</div>
                  <div style={{ color: V3.INK_SOFT, fontSize: 10, marginTop: 2 }}>{x.d}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: 12, borderRadius: 12, background: `${V3.WARN}12`, fontSize: 10.5, color: V3.INK, lineHeight: 1.55 }}>
              <b>💡 Gợi ý hệ thống:</b><br/>
              Đặt hàng khẩn E202 trước khi duyệt MO-026 — hoặc dời deadline đơn SO-0485 sang 05/05.
            </div>
          </div>
        </div>
      </div>
    </V3Shell>
  );
}

window.KhWeekly = KhWeekly;
window.KhMonthly = KhMonthly;
window.KhDemandImport = KhDemandImport;
