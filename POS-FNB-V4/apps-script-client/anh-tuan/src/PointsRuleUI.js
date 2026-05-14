/**
 * PointsRuleUI.gs — M-17.56
 * Quy định tích điểm + rule engine cho LogDiem.
 *
 * Logic tính điểm khi đơn hoàn thành (gọi từ sheet_orderFinalize):
 *   1. Duyệt rule 'theo_tien' active → cộng floor(total / gia_tri) * diem
 *   2. Duyệt rule 'theo_bill' active → nếu total >= gia_tri thì cộng diem
 *   3. Duyệt rule 'theo_km' active → nếu đơn áp KM mã Z thì cộng diem
 *   4. Duyệt rule 'theo_hang' active → nhân hệ số theo hạng KH (chỉ áp 1 lần với rule khớp đúng hạng)
 *
 * CẤM nhập điểm bằng tay — chỉ rule engine ghi LogDiem.
 */

'use strict';

function pointsRule_list() {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('QuyDinhDiem');
    // M-17.79: auto-tạo sheet với 5 seed rule nếu chưa có
    if (!sh) sh = _pointsRule_ensureSheet_(ss);
    var rng = sh.getDataRange().getValues();
    if (rng.length < 2) {
      // Sheet trống (chỉ header) → seed 5 rule mặc định
      _pointsRule_seedDefault_(sh);
      rng = sh.getDataRange().getValues();
    }
    var headers = rng[0];
    var items = [];
    for (var i = 1; i < rng.length; i++) {
      var row = rng[i];
      if (!row[0]) continue;
      var obj = {};
      headers.forEach(function(h, idx) { obj[String(h).trim()] = row[idx]; });
      items.push({
        id:         String(obj['Mã'] || obj['id'] || ''),
        ten:        String(obj['Tên quy định'] || obj['ten'] || ''),
        loai:       String(obj['Loại'] || obj['loai'] || ''),
        gia_tri:    Number(obj['Giá trị (đ)'] || obj['gia_tri'] || 0),
        diem:       Number(obj['Điểm'] || obj['diem'] || 0),
        ma_km:      String(obj['Mã KM'] || obj['ma_km'] || ''),
        hang:       String(obj['Hạng VIP'] || obj['hang'] || ''),
        he_so:      Number(obj['Hệ số'] || obj['he_so'] || 1),
        is_active:  obj['Hoạt động'] === true || obj['Hoạt động'] === 'TRUE' || obj['Hoạt động'] === 1,
        thu_tu:     Number(obj['Thứ tự'] || obj['thu_tu'] || 0),
        mo_ta:      String(obj['Mô tả'] || obj['mo_ta'] || ''),
        created_at: obj['Ngày tạo'] || obj['created_at'] || ''
      });
    }
    items.sort(function(a, b) { return (a.thu_tu || 0) - (b.thu_tu || 0); });
    return { items: items };
  } catch (e) { return { error: e.message, items: [] }; }
}

// M-17.79: helper auto-tạo sheet QuyDinhDiem nếu chưa có
function _pointsRule_ensureSheet_(ss) {
  var sh = ss.insertSheet('QuyDinhDiem');
  var headers = ['Mã', 'Tên quy định', 'Loại', 'Giá trị (đ)', 'Điểm', 'Mã KM',
                 'Hạng VIP', 'Hệ số', 'Hoạt động', 'Thứ tự', 'Mô tả', 'Ngày tạo'];
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  sh.setFrozenRows(1);
  SpreadsheetApp.flush();
  return sh;
}

// M-17.79: seed 5 rule mặc định cho khách mới
function _pointsRule_seedDefault_(sh) {
  var now = new Date().toISOString();
  var rows = [
    ['QDD001', 'Tích điểm cơ bản 10.000đ = 1 điểm', 'theo_tien', 10000, 1, '', '',         1,   true, 1, 'Mỗi 10.000đ bill được 1 điểm',  now],
    ['QDD002', 'Bill từ 200K tặng 5 điểm',          'theo_bill', 200000, 5, '', '',         1,   true, 2, 'Bonus khi bill >= 200.000đ',     now],
    ['QDD003', 'KH Bạc nhân hệ số 1.2',             'theo_hang', 0,      0, '', 'Bạc',      1.2, true, 3, 'KH hạng Bạc tích điểm x1.2',     now],
    ['QDD004', 'KH Vàng nhân hệ số 1.5',            'theo_hang', 0,      0, '', 'Vàng',     1.5, true, 4, 'KH hạng Vàng tích điểm x1.5',    now],
    ['QDD005', 'KH Bạch Kim nhân hệ số 2',          'theo_hang', 0,      0, '', 'Bạch Kim', 2,   true, 5, 'KH Bạch Kim tích điểm x2',       now]
  ];
  sh.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  SpreadsheetApp.flush();
}

function pointsRule_upsert(data) {
  try {
    data = data || {};
    if (!data.ten) return { error: 'Cần điền tên quy định' };
    if (!data.loai) return { error: 'Cần chọn loại quy định' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('QuyDinhDiem');
    // M-17.79: auto-tạo sheet nếu chưa có (không cần seed vì user đang thêm 1 rule)
    if (!sh) sh = _pointsRule_ensureSheet_(ss);
    var rng = sh.getDataRange().getValues();
    var headers = rng[0];

    var id = data.id || '';
    if (!id) {
      var maxN = 0;
      for (var i = 1; i < rng.length; i++) {
        var m = /^QDD(\d+)$/.exec(String(rng[i][0] || ''));
        if (m) { var n = parseInt(m[1], 10); if (n > maxN) maxN = n; }
      }
      id = 'QDD' + ('00' + (maxN + 1)).slice(-3);
    }

    var rm = {
      'Mã': id, 'id': id,
      'Tên quy định': data.ten,
      'Loại': data.loai,
      'Giá trị (đ)': Number(data.gia_tri || 0),
      'Điểm': Number(data.diem || 0),
      'Mã KM': data.ma_km || '',
      'Hạng VIP': data.hang || '',
      'Hệ số': Number(data.he_so || 1),
      'Hoạt động': data.is_active !== false,
      'Thứ tự': Number(data.thu_tu || 0),
      'Mô tả': data.mo_ta || '',
      'Ngày tạo': data.created_at || new Date().toISOString()
    };

    // Update nếu đã có ID
    for (var j = 1; j < rng.length; j++) {
      if (String(rng[j][0]) === id) {
        var row = headers.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : rng[j][headers.indexOf(h)]; });
        sh.getRange(j + 1, 1, 1, headers.length).setValues([row]);
        return { success: true, id: id };
      }
    }
    // Insert mới
    var newRow = headers.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
    sh.appendRow(newRow);
    return { success: true, id: id };
  } catch (e) { return { error: e.message }; }
}

function pointsRule_delete(id) {
  try {
    if (!id) return { error: 'Thiếu ID' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('QuyDinhDiem');
    if (!sh) return { error: 'Sheet QuyDinhDiem chưa có' };
    var rng = sh.getDataRange().getValues();
    for (var i = 1; i < rng.length; i++) {
      if (String(rng[i][0]) === String(id)) {
        sh.deleteRow(i + 1);
        return { success: true };
      }
    }
    return { error: 'Không tìm thấy ' + id };
  } catch (e) { return { error: e.message }; }
}

function pointsRule_toggle(id, active) {
  try {
    if (!id) return { error: 'Thiếu ID' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('QuyDinhDiem');
    if (!sh) return { error: 'Sheet QuyDinhDiem chưa có' };
    var rng = sh.getDataRange().getValues();
    var headers = rng[0];
    var idxAct = headers.indexOf('Hoạt động');
    if (idxAct < 0) return { error: 'Schema thiếu cột Hoạt động' };
    for (var i = 1; i < rng.length; i++) {
      if (String(rng[i][0]) === String(id)) {
        sh.getRange(i + 1, idxAct + 1).setValue(active === true);
        return { success: true };
      }
    }
    return { error: 'Không tìm thấy ' + id };
  } catch (e) { return { error: e.message }; }
}

/**
 * Rule engine — tính điểm tích cho 1 đơn.
 * @param {Object} ctx - { total, ma_km, hang_vip }
 * @returns {Object} { diem, breakdown:[{rule_id, ten, diem}] }
 */
function pointsRule_calcForOrder(ctx) {
  ctx = ctx || {};
  var total   = Number(ctx.total || 0);
  var maKM    = String(ctx.ma_km || '').trim();
  var hangVip = String(ctx.hang_vip || '').trim();

  var rules = pointsRule_list().items || [];
  var active = rules.filter(function(r) { return r.is_active; });

  var diemBase = 0;
  var breakdown = [];

  // 1. theo_tien
  active.filter(function(r) { return r.loai === 'theo_tien'; }).forEach(function(r) {
    if (r.gia_tri > 0 && r.diem > 0 && total >= r.gia_tri) {
      var d = Math.floor(total / r.gia_tri) * r.diem;
      diemBase += d;
      breakdown.push({ rule_id: r.id, ten: r.ten, diem: d });
    }
  });

  // 2. theo_bill (bonus 1 lần)
  active.filter(function(r) { return r.loai === 'theo_bill'; }).forEach(function(r) {
    if (r.gia_tri > 0 && r.diem > 0 && total >= r.gia_tri) {
      diemBase += r.diem;
      breakdown.push({ rule_id: r.id, ten: r.ten, diem: r.diem });
    }
  });

  // 3. theo_km
  if (maKM) {
    active.filter(function(r) { return r.loai === 'theo_km'; }).forEach(function(r) {
      if (r.ma_km && String(r.ma_km).toUpperCase() === maKM.toUpperCase() && r.diem > 0) {
        diemBase += r.diem;
        breakdown.push({ rule_id: r.id, ten: r.ten, diem: r.diem });
      }
    });
  }

  // 4. theo_hang (nhân hệ số — chỉ áp 1 rule khớp đúng hạng)
  var heSo = 1;
  if (hangVip) {
    var matched = active.filter(function(r) {
      return r.loai === 'theo_hang' && String(r.hang).toLowerCase() === hangVip.toLowerCase();
    });
    if (matched.length > 0 && matched[0].he_so > 0) {
      heSo = matched[0].he_so;
      breakdown.push({ rule_id: matched[0].id, ten: matched[0].ten + ' (x' + heSo + ')', diem: 0, he_so: heSo });
    }
  }

  var diemFinal = Math.floor(diemBase * heSo);
  return { diem: diemFinal, diem_base: diemBase, he_so: heSo, breakdown: breakdown };
}
