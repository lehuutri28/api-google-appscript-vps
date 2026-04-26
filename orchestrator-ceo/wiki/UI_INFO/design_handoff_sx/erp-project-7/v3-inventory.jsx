// Screen 4: INVENTORY - Tồn kho chi tiết
function V3Inventory() {
  const items = [
    {n:'3Q Caramel 2kg', sku:'8938511825279', cat:'Trân Châu', stock:42, min:20, max:100, price:185000, cost:145000, sold7:28, status:'ok'},
    {n:'3Q Caramel 60g', sku:'8938511825359', cat:'Trân Châu', stock:156, min:50, max:300, price:8500, cost:5500, sold7:412, status:'ok'},
    {n:'3Q Dâu 2kg', sku:'8938511825447', cat:'Trân Châu', stock:31, min:20, max:80, price:166000, cost:128000, sold7:22, status:'ok'},
    {n:'3Q Ngọc Trai 2kg', sku:'8938511825568', cat:'Trân Châu', stock:19, min:20, max:80, price:146000, cost:112000, sold7:18, status:'low'},
    {n:'3Q Trà Safe King', sku:'8938511825585', cat:'Trà', stock:14, min:15, max:60, price:65000, cost:48000, sold7:24, status:'low'},
    {n:'3Q Vải 2kg', sku:'8938511825325', cat:'Trân Châu', stock:22, min:15, max:80, price:152000, cost:118000, sold7:12, status:'ok'},
    {n:'Americano', sku:'MN006', cat:'Cà Phê', stock:0, min:10, max:50, price:35000, cost:18000, sold7:0, status:'out'},
    {n:'Ấm Trà Sứ Nướng', sku:'6756', cat:'Máy Móc', stock:8, min:5, max:20, price:140000, cost:95000, sold7:2, status:'ok'},
    {n:'Áo Thun ATK-H', sku:'ATKH', cat:'Khác', stock:0, min:10, max:30, price:157000, cost:85000, sold7:0, status:'out'},
    {n:'Atiso Đỏ', sku:'TP58351152', cat:'Nguyên Liệu', stock:0, min:5, max:30, price:0, cost:0, sold7:0, status:'out'},
  ];

  const stockBar = (s, min, max) => {
    const pct = Math.min(100, (s/max)*100);
    const minPct = (min/max)*100;
    const color = s === 0 ? V3.CLAY : s < min ? V3.WARN : V3.TEA;
    return (
      <div style={{position:'relative', width:90, height:6, borderRadius:3, background:'rgba(45,42,30,0.1)'}}>
        <div style={{position:'absolute', left:`${minPct}%`, top:-2, width:1, height:10, background:V3.CLAY_DK, opacity:0.5}}/>
        <div style={{width:`${pct}%`, height:'100%', borderRadius:3, background:color}}/>
      </div>
    );
  };

  return (
    <V3Shell label="V3 · Tồn kho chi tiết">
      <div style={{flex:1, padding:24, display:'flex', flexDirection:'column', gap:14, zIndex:1, minWidth:0}}>
        {/* Header */}
        <div style={{display:'flex', alignItems:'center', gap:12}}>
          <div>
            <div style={{fontSize:22, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em'}}>Quản lý tồn kho</div>
            <div style={{fontSize:11, color:V3.INK_SOFT, marginTop:2}}>248 SKU · Cập nhật lần cuối 09:42 · CN Hồ Chí Minh</div>
          </div>
          <div style={{flex:1}}/>
          <button style={{padding:'10px 14px', borderRadius:11, ...V3.glass, color:V3.INK, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>↓ Xuất Excel</button>
          <button style={{padding:'10px 14px', borderRadius:11, ...V3.glass, color:V3.INK, fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>📋 Kiểm kê</button>
          <button style={{padding:'10px 16px', borderRadius:11, background:`linear-gradient(135deg, ${V3.TEA}, ${V3.TEA_DK})`, border:'none', color:V3.CREAM, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', boxShadow:`0 4px 14px ${V3.TEA}45`}}>+ Nhập kho</button>
        </div>

        {/* KPI */}
        <div style={{display:'flex', gap:12}}>
          {[
            {l:'Tổng giá trị kho', v:'284.5M', s:'8.420 món', c:V3.TEA},
            {l:'Sắp hết hàng', v:'7 SKU', s:'Cần nhập sớm', c:V3.WARN},
            {l:'Hết hàng', v:'3 SKU', s:'Mất doanh thu ~ 4M', c:V3.CLAY},
            {l:'Sắp hết hạn', v:'12 lô', s:'Trong 30 ngày', c:'#c89838'},
            {l:'Đã nhập tháng này', v:'+48.2M', s:'18 lần nhập', c:V3.TEA},
          ].map((k,i)=>(
            <div key={i} style={{flex:1, padding:'12px 14px', borderRadius:14, background:`linear-gradient(135deg, ${k.c}18, ${k.c}05)`, border:`1px solid ${k.c}28`}}>
              <div style={{fontSize:10, color:V3.INK_SOFT}}>{k.l}</div>
              <div style={{fontSize:18, fontWeight:700, color:V3.INK, letterSpacing:'-0.02em', marginTop:3}}>{k.v}</div>
              <div style={{fontSize:9.5, color:k.c, marginTop:2, fontWeight:500}}>{k.s}</div>
            </div>
          ))}
        </div>

        {/* Filter bar */}
        <div style={{display:'flex', gap:10, alignItems:'center'}}>
          <div style={{flex:1, ...V3.glass, borderRadius:12, padding:'10px 14px', display:'flex', alignItems:'center', gap:8}}>
            <span style={{color:V3.INK_MUTE}}>🔍</span>
            <input placeholder="Tìm theo tên, SKU, nhà cung cấp..." style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:12.5, color:V3.INK, fontFamily:'inherit'}}/>
          </div>
          {['Tất cả','Trân Châu','Trà','Cà Phê','Nguyên Liệu'].map((f,i)=>(
            <button key={i} style={{padding:'8px 14px', borderRadius:10, background: i===0?V3.TEA_DK:'rgba(255,255,255,0.6)', color:i===0?V3.CREAM:V3.INK, border:i===0?`1px solid ${V3.TEA_DK}`:'1px solid rgba(255,255,255,0.9)', fontSize:11.5, fontWeight:500, cursor:'pointer', fontFamily:'inherit'}}>{f}</button>
          ))}
          <button style={{padding:'8px 14px', borderRadius:10, background:`${V3.WARN}20`, color:V3.WARN, border:`1px solid ${V3.WARN}45`, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit'}}>⚠ Sắp hết</button>
        </div>

        {/* Table */}
        <div style={{flex:1, ...V3.glass, borderRadius:20, padding:4, display:'flex', flexDirection:'column', minHeight:0}}>
          <div style={{display:'grid', gridTemplateColumns:'3fr 1fr 1.4fr 1fr 1fr 1fr 0.8fr', padding:'12px 16px', fontSize:10, fontWeight:700, color:V3.INK_SOFT, letterSpacing:0.6, textTransform:'uppercase', borderBottom:'1px solid rgba(45,42,30,0.08)'}}>
            <div>Sản phẩm</div><div>Danh mục</div><div>Tồn kho</div><div>Bán 7 ngày</div><div>Giá vốn</div><div>Giá bán</div><div></div>
          </div>
          <div style={{flex:1, overflowY:'auto'}}>
            {items.map((it,i)=>(
              <div key={i} style={{display:'grid', gridTemplateColumns:'3fr 1fr 1.4fr 1fr 1fr 1fr 0.8fr', padding:'12px 16px', alignItems:'center', borderBottom:'1px solid rgba(45,42,30,0.06)', fontSize:12}}>
                <div style={{display:'flex', alignItems:'center', gap:10}}>
                  <div style={{width:34, height:34, borderRadius:8, background:`${V3.TEA}15`, border:`1px solid ${V3.TEA}25`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, color:V3.TEA_DK, fontFamily:'monospace'}}>SP</div>
                  <div>
                    <div style={{fontWeight:600, color:V3.INK}}>{it.n}</div>
                    <div style={{fontSize:9.5, color:V3.INK_MUTE, fontFamily:'monospace', marginTop:1}}>{it.sku}</div>
                  </div>
                </div>
                <div style={{fontSize:11, color:V3.INK_SOFT}}>{it.cat}</div>
                <div style={{display:'flex', alignItems:'center', gap:10}}>
                  {stockBar(it.stock, it.min, it.max)}
                  <div>
                    <div style={{fontWeight:700, color: it.status==='out'?V3.CLAY:it.status==='low'?V3.WARN:V3.INK}}>{it.stock}</div>
                    <div style={{fontSize:9, color:V3.INK_MUTE}}>min {it.min}</div>
                  </div>
                </div>
                <div>
                  <div style={{fontWeight:600, color:V3.INK}}>{it.sold7}</div>
                  <div style={{fontSize:9, color:V3.INK_MUTE}}>sp/tuần</div>
                </div>
                <div style={{color:V3.INK_SOFT, fontFamily:'monospace', fontSize:11}}>{V3.fmt(it.cost)}</div>
                <div style={{color:V3.TEA_DK, fontFamily:'monospace', fontWeight:600, fontSize:11}}>{V3.fmt(it.price)}</div>
                <div style={{display:'flex', gap:4, justifyContent:'flex-end'}}>
                  <button style={{width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.9)', cursor:'pointer', fontSize:11}}>+</button>
                  <button style={{width:28, height:28, borderRadius:7, background:'rgba(255,255,255,0.6)', border:'1px solid rgba(255,255,255,0.9)', cursor:'pointer', fontSize:11}}>⋯</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </V3Shell>
  );
}
window.V3Inventory = V3Inventory;
