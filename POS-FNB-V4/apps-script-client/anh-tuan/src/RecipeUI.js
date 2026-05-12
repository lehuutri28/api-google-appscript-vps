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
