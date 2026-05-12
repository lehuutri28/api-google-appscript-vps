/**
 * RecipeUI.gs — M-17.57
 *  - Quick add NL từ modal công thức món
 *  - Tính Giá vốn TB 30 ngày từ NhapKho
 *  - Check tồn kho khi finalize đơn (chặn bán nếu hết NL)
 */

'use strict';

/**
 * Quick add NL từ recipe modal (không cần qua trang Kho).
 * @param {Object} data - { ten, don_vi, gia_nhap_tb?, nguong_canh_bao? }
 * @returns {Object} { success, id, ten, don_vi, gia }
 */
function sheet_ingredientQuickAdd(data) {
  try {
    data = data || {};
    if (!data.ten) return { error: 'Cần điền tên NL' };
    if (!data.don_vi) return { error: 'Cần chọn đơn vị' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('KhoNguyenLieu');
    if (!sh) return { error: 'Sheet KhoNguyenLieu chưa khởi tạo' };
    var rng = sh.getDataRange().getValues();
    var headers = rng[0];
    // Auto-gen NLxxx
    var maxN = 0;
    for (var i = 1; i < rng.length; i++) {
      var m = /^NL(\d+)$/.exec(String(rng[i][0] || ''));
      if (m) { var n = parseInt(m[1], 10); if (n > maxN) maxN = n; }
      // Check trùng tên (case-insensitive)
      if (String(rng[i][1] || '').toLowerCase().trim() === String(data.ten).toLowerCase().trim()) {
        return { error: 'NL "' + data.ten + '" đã tồn tại (' + rng[i][0] + ')' };
      }
    }
    var newId = 'NL' + ('00' + (maxN + 1)).slice(-3);
    var rm = {
      'Mã': newId, 'id': newId,
      'Tên': data.ten, 'name': data.ten,
      'Đơn vị': data.don_vi, 'don_vi': data.don_vi,
      'Tồn hiện tại': 0, 'ton_kho': 0,
      'Giá nhập TB (đ)': Number(data.gia_nhap_tb || 0), 'gia_nhap_tb': Number(data.gia_nhap_tb || 0),
      'Ngưỡng cảnh báo': Number(data.nguong_canh_bao || 1), 'nguong_canh_bao': Number(data.nguong_canh_bao || 1),
      'Mã chi nhánh': data.branch_id || '', 'branch_id': data.branch_id || '',
      'Ngày cập nhật': new Date().toISOString(), 'updated_at': new Date().toISOString()
    };
    var row = headers.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
    sh.appendRow(row);
    return { success: true, id: newId, ten: data.ten, don_vi: data.don_vi, gia: Number(data.gia_nhap_tb || 0), loai: 'NL' };
  } catch (e) { return { error: e.message }; }
}

/**
 * Tính giá vốn TB của 1 NL trong N ngày gần nhất (default 30).
 * Đọc NhapKho, weighted average theo số lượng.
 */
function sheet_ingredientAvgCost30d(itemId, days) {
  try {
    if (!itemId) return { gia: 0 };
    days = Number(days) || 30;
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('NhapKho');
    if (!sh) return { gia: 0, count: 0 };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { gia: 0, count: 0 };
    var col = _buildColMap_(data[0]);
    var iNgay = _col_(col, ['Ngày', 'ngay'], 1);
    var iItem = _col_(col, ['Mã hàng', 'item_id'], 3);
    var iSL   = _col_(col, ['Số lượng', 'so_luong'], 5);
    var iDG   = _col_(col, ['Đơn giá (đ)', 'don_gia'], 6);
    var cutoff = new Date(Date.now() - days * 86400000);
    var totalTien = 0, totalSL = 0, count = 0;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iItem]) !== String(itemId)) continue;
      var ngay = data[i][iNgay] instanceof Date ? data[i][iNgay] : new Date(data[i][iNgay]);
      if (isNaN(ngay.getTime()) || ngay < cutoff) continue;
      var sl = Number(data[i][iSL]) || 0;
      var dg = Number(data[i][iDG]) || 0;
      if (sl > 0 && dg > 0) {
        totalTien += sl * dg;
        totalSL   += sl;
        count++;
      }
    }
    var avg = totalSL > 0 ? Math.round(totalTien / totalSL) : 0;
    return { gia: avg, count: count, total_sl: totalSL, days: days };
  } catch (e) { return { error: e.message, gia: 0 }; }
}

/**
 * M-17.62: List BTP từ KhoBTP + tính giá thành cập nhật từ công thức.
 */
function sheet_btpList() {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('KhoBTP');
    if (!sh) return { items: [] };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [] };
    var col = _buildColMap_(data[0]);
    var iId   = _col_(col, ['Mã bán thành phẩm', 'btp_id'], 1);
    var iTen  = _col_(col, ['Tên', 'name'], 2);
    var iDV   = _col_(col, ['Đơn vị', 'don_vi'], 3);
    var iTon  = _col_(col, ['Tồn hiện tại', 'ton_kho'], 4);
    var iGia  = _col_(col, ['Giá thành (đ)', 'gia_thanh'], 5);
    var items = [];
    for (var i = 1; i < data.length; i++) {
      var id = String(data[i][iId] || '');
      if (!id) continue;
      items.push({
        id: id,
        ten: String(data[i][iTen] || ''),
        don_vi: String(data[i][iDV] || ''),
        ton_kho: Number(data[i][iTon]) || 0,
        gia_thanh: Number(data[i][iGia]) || 0
      });
    }
    return { items: items };
  } catch (e) { return { error: e.message, items: [] }; }
}

/**
 * M-17.62: Đọc công thức 1 BTP + tính giá thành.
 */
function sheet_btpRecipeGet(btpId) {
  try {
    if (!btpId) return { error: 'Thiếu btpId' };
    var ss = SpreadsheetApp.getActive();
    var shCT = ss.getSheetByName('CongThucBTP');
    var lines = [];
    if (shCT) {
      var d = shCT.getDataRange().getValues();
      if (d.length > 1) {
        var c = _buildColMap_(d[0]);
        var iId  = _col_(c, ['Mã', 'id'], 0);
        var iBId = _col_(c, ['Mã bán thành phẩm', 'btp_id'], 1);
        var iNl  = _col_(c, ['Mã nguyên liệu', 'nl_id'], 2);
        var iSL  = _col_(c, ['Số lượng', 'so_luong'], 3);
        var iDV  = _col_(c, ['Đơn vị', 'don_vi'], 4);
        for (var i = 1; i < d.length; i++) {
          if (String(d[i][iBId]) !== String(btpId)) continue;
          lines.push({
            id:     String(d[i][iId] || ''),
            nl_id:  String(d[i][iNl] || ''),
            so_luong: Number(d[i][iSL]) || 0,
            don_vi: String(d[i][iDV] || '')
          });
        }
      }
    }
    // Lookup gia NL
    var nlList = (typeof sheet_ingredientList === 'function') ? (sheet_ingredientList().items || []) : [];
    var nlMap = {};
    nlList.forEach(function(n) { nlMap[n.id] = n; });
    var tongGiaThanh = 0;
    lines.forEach(function(l) {
      var nl = nlMap[l.nl_id];
      l.ten = nl ? nl.ten : l.nl_id;
      l.gia = nl ? (nl.gia || 0) : 0;
      l.thanh_tien = l.gia * l.so_luong;
      tongGiaThanh += l.thanh_tien;
    });
    return { btp_id: btpId, lines: lines, tong_gia_thanh: tongGiaThanh };
  } catch (e) { return { error: e.message, lines: [] }; }
}

/**
 * M-17.62: Save công thức BTP — replace toàn bộ rows của btpId + cập nhật Giá thành KhoBTP.
 */
function sheet_btpRecipeSave(btpId, lines) {
  var lock = null;
  try {
    if (!btpId) return { error: 'Thiếu btpId' };
    lines = lines || [];
    lock = LockService.getDocumentLock();
    if (!lock.tryLock(10000)) return { error: 'Lock timeout' };
    var ss = SpreadsheetApp.getActive();
    var shCT = ss.getSheetByName('CongThucBTP');
    if (!shCT) {
      shCT = ss.insertSheet('CongThucBTP');
      shCT.getRange(1, 1, 1, 5).setValues([['Mã', 'Mã bán thành phẩm', 'Mã nguyên liệu', 'Số lượng', 'Đơn vị']]);
      SpreadsheetApp.flush();
    }
    var d = shCT.getDataRange().getValues();
    var c = _buildColMap_(d[0]);
    var iBId = _col_(c, ['Mã bán thành phẩm', 'btp_id'], 1);
    // Xoá row cũ
    for (var i = d.length - 1; i >= 1; i--) {
      if (String(d[i][iBId]) === String(btpId)) shCT.deleteRow(i + 1);
    }
    // Insert new
    var headers = shCT.getRange(1, 1, 1, shCT.getLastColumn()).getValues()[0];
    lines.forEach(function(l, idx) {
      if (!l.nl_id || !l.so_luong) return;
      var ctId = btpId + '-' + (idx + 1);
      var rm = {
        'Mã': ctId, 'id': ctId,
        'Mã bán thành phẩm': btpId, 'btp_id': btpId,
        'Mã nguyên liệu': l.nl_id, 'nl_id': l.nl_id,
        'Số lượng': Number(l.so_luong) || 0,
        'Đơn vị': l.don_vi || ''
      };
      var row = headers.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
      shCT.appendRow(row);
    });
    // Cập nhật Giá thành KhoBTP
    var calc = sheet_btpRecipeGet(btpId);
    var shB = ss.getSheetByName('KhoBTP');
    if (shB) {
      var dB = shB.getDataRange().getValues();
      var cB = _buildColMap_(dB[0]);
      var iBI = _col_(cB, ['Mã bán thành phẩm', 'btp_id'], 1);
      var iGT = _col_(cB, ['Giá thành (đ)', 'gia_thanh'], 5);
      var iUp = _col_(cB, ['Ngày cập nhật', 'updated_at'], -1);
      for (var k = 1; k < dB.length; k++) {
        if (String(dB[k][iBI]) === String(btpId)) {
          shB.getRange(k + 1, iGT + 1).setValue(calc.tong_gia_thanh || 0);
          if (iUp >= 0) shB.getRange(k + 1, iUp + 1).setValue(new Date().toISOString());
          break;
        }
      }
    }
    lock.releaseLock();
    return { success: true, btp_id: btpId, tong_gia_thanh: calc.tong_gia_thanh };
  } catch (e) {
    try { if (lock) lock.releaseLock(); } catch (eL) {}
    return { error: e.message };
  }
}

/**
 * M-17.62: Tạo/update BTP trong KhoBTP.
 */
function sheet_btpUpsert(data) {
  try {
    data = data || {};
    if (!data.ten) return { error: 'Cần điền tên BTP' };
    if (!data.don_vi) return { error: 'Cần đơn vị' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('KhoBTP');
    if (!sh) {
      sh = ss.insertSheet('KhoBTP');
      sh.getRange(1, 1, 1, 8).setValues([['Mã', 'Mã bán thành phẩm', 'Tên', 'Đơn vị', 'Tồn hiện tại', 'Giá thành (đ)', 'Mã chi nhánh', 'Ngày cập nhật']]);
      SpreadsheetApp.flush();
    }
    var d = sh.getDataRange().getValues();
    var headers = d[0];
    var btpId = data.id || data.btp_id || '';
    if (!btpId) {
      var maxN = 0;
      for (var i = 1; i < d.length; i++) {
        var m = /^BTP(\d+)$/.exec(String(d[i][1] || ''));
        if (m) { var n = parseInt(m[1], 10); if (n > maxN) maxN = n; }
      }
      btpId = 'BTP' + ('00' + (maxN + 1)).slice(-3);
    }
    var rm = {
      'Mã': btpId, 'id': btpId,
      'Mã bán thành phẩm': btpId, 'btp_id': btpId,
      'Tên': data.ten, 'name': data.ten,
      'Đơn vị': data.don_vi, 'don_vi': data.don_vi,
      'Tồn hiện tại': Number(data.ton_kho || 0),
      'Giá thành (đ)': Number(data.gia_thanh || 0),
      'Mã chi nhánh': data.branch_id || '',
      'Ngày cập nhật': new Date().toISOString()
    };
    // Update nếu có
    for (var j = 1; j < d.length; j++) {
      if (String(d[j][1]) === btpId) {
        var row = headers.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : d[j][headers.indexOf(h)]; });
        sh.getRange(j + 1, 1, 1, headers.length).setValues([row]);
        return { success: true, id: btpId };
      }
    }
    // Insert
    var newRow = headers.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
    sh.appendRow(newRow);
    return { success: true, id: btpId };
  } catch (e) { return { error: e.message }; }
}

/**
 * Check tồn kho NL đủ cho các món trong cart hay không.
 * @param {Array} items - [{ menu_id, qty }]
 * @returns {Object} { ok, missing:[{nl_id, ten, can, ton}] }
 */
function sheet_checkOrderStock(items) {
  try {
    items = items || [];
    if (!items.length) return { ok: true, missing: [] };
    var ss = SpreadsheetApp.getActive();
    // 1. Load công thức tất cả menu_id
    var shCT = ss.getSheetByName('CongThucMon');
    if (!shCT) return { ok: true, missing: [] }; // Chưa có công thức → cho qua
    var dCT = shCT.getDataRange().getValues();
    if (dCT.length < 2) return { ok: true, missing: [] };
    var cCT = _buildColMap_(dCT[0]);
    var iMid = _col_(cCT, ['Mã món', 'menu_id'], 1);
    var iNlid = _col_(cCT, ['Mã nguyên liệu', 'ingredient_id'], 3);
    var iSL = _col_(cCT, ['Số lượng', 'so_luong'], 4);

    // Aggregate: nl_id → tổng cần
    var need = {};
    items.forEach(function(it) {
      var qtyMon = Number(it.qty) || 0;
      if (!qtyMon) return;
      for (var i = 1; i < dCT.length; i++) {
        if (String(dCT[i][iMid]) !== String(it.menu_id)) continue;
        var nlid = String(dCT[i][iNlid] || '');
        var slPerLy = Number(dCT[i][iSL]) || 0;
        if (!nlid || !slPerLy) continue;
        need[nlid] = (need[nlid] || 0) + slPerLy * qtyMon;
      }
    });

    // 2. Load tồn KhoNguyenLieu + KhoBTP
    var ton = {};
    var name = {};
    var shNL = ss.getSheetByName('KhoNguyenLieu');
    if (shNL) {
      var dNL = shNL.getDataRange().getValues();
      if (dNL.length > 1) {
        var cNL = _buildColMap_(dNL[0]);
        var iNLid = _col_(cNL, ['Mã', 'id'], 0);
        var iNLTen = _col_(cNL, ['Tên', 'name'], 1);
        var iNLTon = _col_(cNL, ['Tồn hiện tại', 'ton_kho'], 3);
        for (var k = 1; k < dNL.length; k++) {
          var id = String(dNL[k][iNLid] || '');
          if (id) { ton[id] = Number(dNL[k][iNLTon]) || 0; name[id] = String(dNL[k][iNLTen] || ''); }
        }
      }
    }
    var shBTP = ss.getSheetByName('KhoBTP');
    if (shBTP) {
      var dBTP = shBTP.getDataRange().getValues();
      if (dBTP.length > 1) {
        var cBTP = _buildColMap_(dBTP[0]);
        var iBId = _col_(cBTP, ['Mã bán thành phẩm', 'btp_id'], 1);
        var iBTen = _col_(cBTP, ['Tên', 'name'], 2);
        var iBTon = _col_(cBTP, ['Tồn hiện tại', 'ton_kho'], 4);
        for (var kk = 1; kk < dBTP.length; kk++) {
          var bid = String(dBTP[kk][iBId] || '');
          if (bid) { ton[bid] = Number(dBTP[kk][iBTon]) || 0; name[bid] = String(dBTP[kk][iBTen] || ''); }
        }
      }
    }

    // 3. So sánh
    var missing = [];
    Object.keys(need).forEach(function(nlid) {
      var can = need[nlid];
      var co = ton[nlid] || 0;
      if (co < can) {
        missing.push({ nl_id: nlid, ten: name[nlid] || nlid, can: can, ton: co, thieu: can - co });
      }
    });

    return { ok: missing.length === 0, missing: missing };
  } catch (e) { return { error: e.message, ok: true, missing: [] }; }
}
