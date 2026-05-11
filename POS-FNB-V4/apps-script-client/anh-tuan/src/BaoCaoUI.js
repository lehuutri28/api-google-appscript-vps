/**
 * BaoCaoUI.gs — Báo cáo doanh thu / KPI / Top món / Top khách
 *
 * Logic aggregate chạy ngay trên Apps Script (đọc Sheet DonHang + ChiTietDon)
 * vì backend NestJS chưa có dashboard endpoint. Logic phức tạp (cost, tax,
 * promotion) vẫn ẩn ở VPS — đây chỉ là sum/group đơn giản.
 *
 * Khi backend ready → swap sang apiGet('/v1/pos/dashboard/...').
 */

// =====================================================================
// HELPERS — đọc Sheet DonHang + ChiTietDon
// =====================================================================

function _readDonHang_(fromIso, toIso, branchId) {
  var r = _openSheetForReading_();
  if (r.error) return { error: r.error };
  var sh = r.ss.getSheetByName('DonHang');
  if (!sh) return [];
  var data = sh.getDataRange().getValues();
  if (data.length < 2) return [];
  var col = _buildColMap_(data[0]);
  // M-17.38: resolve theo header thực tế (sheet Letri 23 cột)
  var iId     = _col_(col, ['Mã đơn', 'order_id'], 0);
  var iCre    = _col_(col, ['Ngày giờ', 'Ngày tạo', 'created_at'], 1);
  var iName   = _col_(col, ['Khách', 'customer_name'], -1);
  var iBan    = _col_(col, ['Bàn/Phòng', 'ban'], -1);
  var iTotal  = _col_(col, ['Tổng tiền (đ)', 'Tổng tiền', 'total'], 4);
  var iDisc   = _col_(col, ['Giảm', 'Giảm giá (đ)', 'Giảm giá', 'discount'], -1);
  var iPay    = _col_(col, ['Thanh toán', 'Hình thức TT', 'payment_method'], -1);
  var iStatus = _col_(col, ['Trạng thái', 'status'], 7);
  var iNV     = _col_(col, ['Nhân viên', 'employee_name'], -1);
  var iBranch = _col_(col, ['Mã chi nhánh', 'branch_id'], -1);
  var iCust   = _col_(col, ['Mã khách', 'customer_id'], -1);
  var iSub    = _col_(col, ['Tạm tính (đ)', 'Tạm tính', 'subtotal'], -1);
  var iPromo  = _col_(col, ['Mã khuyến mãi', 'promo_code'], -1);
  var iDiem   = _col_(col, ['Điểm dùng'], -1);
  var iNote   = _col_(col, ['Ghi chú', 'note'], -1);
  var iKenh   = _col_(col, ['Kênh bán', 'channel'], -1);
  var iQR     = _col_(col, ['Link VietQR', 'qr_url'], -1);

  var orders = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[iId]) continue;
    var status = String(row[iStatus] || '').toLowerCase();
    var ts = row[iCre];
    var dIso = ts instanceof Date ? ts.toISOString() : String(ts || '');
    if (fromIso && dIso < fromIso) continue;
    if (toIso   && dIso > toIso)   continue;
    if (branchId && branchId !== 'ALL' && iBranch >= 0 && String(row[iBranch]) !== String(branchId)) continue;
    orders.push({
      id:           String(row[iId]),
      branch_id:    iBranch >= 0 ? String(row[iBranch] || '') : '',
      customer_id:  iCust >= 0 ? String(row[iCust] || '') : '',
      customer_name:iName >= 0 ? String(row[iName] || '') : '',
      ban:          iBan >= 0 ? String(row[iBan] || '') : '',
      subtotal:     iSub >= 0 ? (Number(row[iSub]) || 0) : 0,
      discount:     iDisc >= 0 ? (Number(row[iDisc]) || 0) : 0,
      total:        Number(row[iTotal]) || 0,
      payment_method: iPay >= 0 ? String(row[iPay] || '') : '',
      status:       status,
      employee_name: iNV >= 0 ? String(row[iNV] || '') : '',
      promo_code:   iPromo >= 0 ? String(row[iPromo] || '') : '',
      diem_dung:    iDiem >= 0 ? (Number(row[iDiem]) || 0) : 0,
      note:         iNote >= 0 ? String(row[iNote] || '') : '',
      channel:      iKenh >= 0 ? String(row[iKenh] || 'POS') : 'POS',
      qr_url:       iQR >= 0 ? String(row[iQR] || '') : '',
      created_at:   dIso
    });
  }
  return orders;
}

function _readChiTietDon_(orderIds) {
  var r = _openSheetForReading_();
  if (r.error) return [];
  var sh = r.ss.getSheetByName('ChiTietDon');
  if (!sh) return [];
  var data = sh.getDataRange().getValues();
  if (data.length < 2) return [];
  var col = _buildColMap_(data[0]);
  var iOid  = _col_(col, ['Mã đơn', 'order_id'], 1);
  var iMid  = _col_(col, ['Mã món', 'menu_id'], 3);
  var iName = _col_(col, ['Tên món', 'menu_name'], 4);
  var iPrice= _col_(col, ['Giá bán (đ)', 'Giá bán', 'price'], 5);
  var iQty  = _col_(col, ['Số lượng', 'quantity'], 7);
  var iSub  = _col_(col, ['Tạm tính (đ)', 'subtotal'], 8);

  var idSet = {};
  if (orderIds && orderIds.length) {
    orderIds.forEach(function(id) { idSet[id] = true; });
  }
  var lines = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[iOid]) continue;
    if (orderIds && !idSet[String(row[iOid])]) continue;
    lines.push({
      order_id:  String(row[iOid]),
      menu_id:   String(row[iMid] || ''),
      menu_name: String(row[iName] || ''),
      price:     Number(row[iPrice]) || 0,
      quantity:  Number(row[iQty]) || 0,
      subtotal:  Number(row[iSub]) || 0
    });
  }
  return lines;
}

function _readKhachHang_() {
  var r = _openSheetForReading_();
  if (r.error) return [];
  var sh = r.ss.getSheetByName('KhachHang');
  if (!sh) return [];
  var data = sh.getDataRange().getValues();
  if (data.length < 2) return [];
  var col = _buildColMap_(data[0]);
  var iId    = _col_(col, ['Mã', 'id'], 0);
  var iTen   = _col_(col, ['Tên', 'name'], 1);
  var iSdt   = _col_(col, ['Số điện thoại', 'phone'], 2);
  var iHang  = _col_(col, ['Hạng VIP', 'hang'], 6);
  var iCre   = _col_(col, ['Ngày tạo', 'created_at'], 8);
  var customers = {};
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row[iId]) continue;
    customers[String(row[iId])] = {
      id:    String(row[iId]),
      ten:   String(row[iTen] || ''),
      sdt:   String(row[iSdt] || ''),
      hang:  String(row[iHang] || 'Thuong'),
      created_at: row[iCre] || ''
    };
  }
  return customers;
}

function _isoDayStart_(d) { var x = new Date(d); x.setHours(0,0,0,0); return x.toISOString(); }
function _isoDayEnd_(d)   { var x = new Date(d); x.setHours(23,59,59,999); return x.toISOString(); }
function _daysAgo_(n)     { var x = new Date(); x.setDate(x.getDate() - n); return x; }

function _aggregateKpi_(orders) {
  var tongTien = 0, tongGiam = 0, soDon = orders.length;
  var khachSet = {};
  orders.forEach(function(o) {
    tongTien += o.total;
    tongGiam += o.discount;
    if (o.customer_id) khachSet[o.customer_id] = true;
  });
  return {
    tongDon:   soDon,
    tongTien:  tongTien,
    tongGiam:  tongGiam,
    soKhach:   Object.keys(khachSet).length,
    tbDon:     soDon > 0 ? Math.round(tongTien / soDon) : 0,
    soKhachMoi: 0,
    soDonHuy:  0
  };
}

function _topMonFromOrders_(orders, limit) {
  limit = limit || 5;
  if (orders.length === 0) return [];
  var orderIds = orders.map(function(o) { return o.id; });
  var lines = _readChiTietDon_(orderIds);
  var stats = {};
  lines.forEach(function(l) {
    if (!l.menu_id) return;
    if (!stats[l.menu_id]) stats[l.menu_id] = { menuItemId: l.menu_id, tenSnapshot: l.menu_name, soLuong: 0, doanhThu: 0 };
    stats[l.menu_id].soLuong += l.quantity;
    stats[l.menu_id].doanhThu += l.subtotal;
  });
  return Object.keys(stats).map(function(k) { return stats[k]; })
    .sort(function(a, b) { return b.soLuong - a.soLuong; })
    .slice(0, limit);
}

// =====================================================================
// KPI: today / week / month
// =====================================================================

function bc_today(branchId) {
  try {
    var now = new Date();
    var orders = _readDonHang_(_isoDayStart_(now), _isoDayEnd_(now), branchId);
    if (orders.error) return { error: orders.error };
    var kpi = _aggregateKpi_(orders);
    kpi.top5Mon = _topMonFromOrders_(orders, 5);
    kpi.period = 'today';
    return kpi;
  } catch (e) { return { error: e.message }; }
}

function bc_week(branchId) {
  try {
    var orders = _readDonHang_(_isoDayStart_(_daysAgo_(7)), _isoDayEnd_(new Date()), branchId);
    if (orders.error) return { error: orders.error };
    var kpi = _aggregateKpi_(orders);
    kpi.top5Mon = _topMonFromOrders_(orders, 5);
    kpi.period = 'week';
    return kpi;
  } catch (e) { return { error: e.message }; }
}

function bc_month(branchId) {
  try {
    var now = new Date();
    var first = new Date(now.getFullYear(), now.getMonth(), 1);
    var orders = _readDonHang_(_isoDayStart_(first), _isoDayEnd_(now), branchId);
    if (orders.error) return { error: orders.error };
    var kpi = _aggregateKpi_(orders);
    kpi.top5Mon = _topMonFromOrders_(orders, 5);
    kpi.period = 'month';
    return kpi;
  } catch (e) { return { error: e.message }; }
}

// =====================================================================
// TOP MÓN / TOP KHÁCH / DOANH THU THEO GIỜ
// =====================================================================

function bc_topMon(params) {
  try {
    params = params || {};
    var period = params.period || 'month';
    var fromIso, toIso, now = new Date();
    if (period === 'today') { fromIso = _isoDayStart_(now); toIso = _isoDayEnd_(now); }
    else if (period === 'week') { fromIso = _isoDayStart_(_daysAgo_(7)); toIso = _isoDayEnd_(now); }
    else { var first = new Date(now.getFullYear(), now.getMonth(), 1); fromIso = _isoDayStart_(first); toIso = _isoDayEnd_(now); }
    if (params.from) fromIso = params.from + 'T00:00:00';
    if (params.to)   toIso   = params.to + 'T23:59:59';

    var orders = _readDonHang_(fromIso, toIso, params.branchId);
    if (orders.error) return { error: orders.error };
    var top = _topMonFromOrders_(orders, params.limit || 10);
    // Map sang format frontend expect: { items: [{ten, so_luong, doanh_thu, category}] }
    var items = top.map(function(t) {
      return {
        id:       t.menuItemId,
        ten:      t.tenSnapshot,
        so_luong: t.soLuong,
        doanh_thu: t.doanhThu,
        category: ''
      };
    });
    return { items: items, data: top };
  } catch (e) { return { error: e.message }; }
}

function bc_topKhach(params) {
  try {
    params = params || {};
    var period = params.period || 'month';
    var limit  = params.limit || 10;
    var fromIso, toIso, now = new Date();
    if (period === 'today') { fromIso = _isoDayStart_(now); toIso = _isoDayEnd_(now); }
    else if (period === 'week') { fromIso = _isoDayStart_(_daysAgo_(7)); toIso = _isoDayEnd_(now); }
    else { var first = new Date(now.getFullYear(), now.getMonth(), 1); fromIso = _isoDayStart_(first); toIso = _isoDayEnd_(now); }

    var orders = _readDonHang_(fromIso, toIso, params.branchId);
    if (orders.error) return { error: orders.error };

    var customers = _readKhachHang_();
    var stats = {};
    orders.forEach(function(o) {
      if (!o.customer_id) return;
      if (!stats[o.customer_id]) stats[o.customer_id] = { customerId: o.customer_id, soDon: 0, tongChiTieu: 0 };
      stats[o.customer_id].soDon += 1;
      stats[o.customer_id].tongChiTieu += o.total;
    });

    var data = Object.keys(stats).map(function(k) {
      var c = customers[k] || { ten: 'Khách lạ', sdt: '', hang: 'Thuong' };
      return {
        customerId:   k,
        ten:          c.ten,
        phone:        c.sdt,
        hangVip:      c.hang,
        soDon:        stats[k].soDon,
        tongChiTieu:  stats[k].tongChiTieu,
        tbDon:        Math.round(stats[k].tongChiTieu / stats[k].soDon)
      };
    }).sort(function(a, b) { return b.tongChiTieu - a.tongChiTieu; }).slice(0, limit);

    return { data: data };
  } catch (e) { return { error: e.message }; }
}

function bc_revenueByHour(params) {
  try {
    params = params || {};
    var period = params.period || 'today';
    var fromIso, toIso, divDays = 1, now = new Date();
    if (period === 'today') { fromIso = _isoDayStart_(now); toIso = _isoDayEnd_(now); }
    else if (period === 'week') { fromIso = _isoDayStart_(_daysAgo_(7)); toIso = _isoDayEnd_(now); divDays = 7; }
    else { var first = new Date(now.getFullYear(), now.getMonth(), 1); fromIso = _isoDayStart_(first); toIso = _isoDayEnd_(now); divDays = Math.max(1, Math.ceil((now - first) / 86400000)); }

    var orders = _readDonHang_(fromIso, toIso, params.branchId);
    if (orders.error) return { error: orders.error };
    var buckets = [];
    for (var h = 0; h < 24; h++) buckets.push({ gio: h, doanhThu: 0, soDon: 0 });
    orders.forEach(function(o) {
      var d = new Date(o.created_at);
      var h = d.getHours();
      if (!isNaN(h) && h >= 0 && h < 24) {
        buckets[h].doanhThu += o.total;
        buckets[h].soDon    += 1;
      }
    });
    if (divDays > 1) buckets.forEach(function(b) { b.doanhThu = Math.round(b.doanhThu / divDays); b.soDon = Math.round(b.soDon / divDays); });
    return { data: buckets };
  } catch (e) { return { error: e.message }; }
}

// =====================================================================
// REVENUE THEO PERIOD (cho 05-BaoCao.html GAS.getRevenue)
// =====================================================================

function bc_getRevenue(params) {
  try {
    params = params || {};
    var fromIso = params.from ? params.from + 'T00:00:00' : _isoDayStart_(_daysAgo_(7));
    var toIso   = params.to   ? params.to   + 'T23:59:59' : _isoDayEnd_(new Date());
    var orders = _readDonHang_(fromIso, toIso, params.branch_id || params.branchId);
    if (orders.error) return { error: orders.error };

    // Group by day
    var buckets = {};
    orders.forEach(function(o) {
      var day = String(o.created_at).slice(0, 10);
      if (!buckets[day]) buckets[day] = { ngay: day, doanh_thu: 0, so_don: 0 };
      buckets[day].doanh_thu += o.total;
      buckets[day].so_don += 1;
    });
    var data = Object.keys(buckets).map(function(k) { return buckets[k]; })
      .sort(function(a, b) { return a.ngay < b.ngay ? -1 : 1; });
    var kpi = _aggregateKpi_(orders);
    return { data: data, kpi: kpi };
  } catch (e) { return { error: e.message }; }
}

function bc_getIncomeSummary(params) {
  try {
    params = params || {};
    // Đọc ThuChi sheet để tính chi
    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('ThuChi');
    var fromIso = params.from ? params.from + 'T00:00:00' : _isoDayStart_(_daysAgo_(30));
    var toIso   = params.to   ? params.to   + 'T23:59:59' : _isoDayEnd_(new Date());

    // Doanh thu (orders)
    var orders = _readDonHang_(fromIso, toIso, params.branch_id);
    var doanh_thu = orders.reduce(function(s, o) { return s + o.total; }, 0);

    // Chi (ThuChi sheet — group by danh_muc)
    var chi = {};
    if (sh) {
      var data = sh.getDataRange().getValues();
      if (data.length >= 2) {
        var col = _buildColMap_(data[0]);
        var iLoai = _col_(col, ['Loại', 'loai'], 2);
        var iCat  = _col_(col, ['Danh mục', 'danh_muc'], 3);
        var iAmt  = _col_(col, ['Số tiền (đ)', 'so_tien'], 5);
        var iCre  = _col_(col, ['Ngày tạo', 'ngay'], 9);
        for (var i = 1; i < data.length; i++) {
          var row = data[i];
          var loai = String(row[iLoai] || '').toLowerCase();
          if (loai !== 'chi' && loai !== 'expense') continue;
          var dIso = row[iCre] instanceof Date ? row[iCre].toISOString() : String(row[iCre] || '');
          if (dIso < fromIso || dIso > toIso) continue;
          var cat = String(row[iCat] || 'Khác');
          chi[cat] = (chi[cat] || 0) + (Number(row[iAmt]) || 0);
        }
      }
    }
    var tongChi = Object.keys(chi).reduce(function(s, k) { return s + chi[k]; }, 0);
    return {
      doanh_thu: doanh_thu,
      tong_chi:  tongChi,
      loi_nhuan: doanh_thu - tongChi,
      chi:       chi
    };
  } catch (e) { return { error: e.message }; }
}

// =====================================================================
// SNAPSHOT TRIGGER (giữ nguyên)
// =====================================================================

function bc_snapshotDaily() {
  try {
    var kpi = bc_today();
    if (!kpi || kpi.error) return;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('BaoCao') || ss.insertSheet('BaoCao');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['ngay', 'tong_don', 'tong_tien', 'tong_giam', 'so_khach', 'tb_don', 'top1_ten', 'top1_sl', 'created_at']);
    }
    var todayStr = new Date().toISOString().slice(0, 10);
    var existData = sheet.getDataRange().getValues();
    for (var ri = 1; ri < existData.length; ri++) {
      if (String(existData[ri][0]).substring(0, 10) === todayStr) return; // dedup
    }
    var top1 = (kpi.top5Mon && kpi.top5Mon[0]) || {};
    sheet.appendRow([
      todayStr, kpi.tongDon || 0, kpi.tongTien || 0, kpi.tongGiam || 0,
      kpi.soKhach || 0, kpi.tbDon || 0,
      top1.tenSnapshot || '', top1.soLuong || 0,
      Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss')
    ]);
  } catch (e) { Logger.log('bc_snapshotDaily ERROR: ' + e.message); }
}

function bc_setupTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'bc_snapshotDaily') return;
  }
  ScriptApp.newTrigger('bc_snapshotDaily').timeBased().everyDays(1).atHour(23).create();
}
