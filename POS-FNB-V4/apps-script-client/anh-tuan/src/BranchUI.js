/**
 * BranchUI.gs — CRUD chi nhánh
 *
 * Backend NestJS chưa có endpoint /v1/customers/me/branches → tạm ghi trực tiếp
 * Sheet "ChiNhanh" qua sheetSync_*. Khi backend ready, swap sang apiPost/Patch
 * mà không cần đổi frontend.
 *
 * Schema Sheet "ChiNhanh" (verify Anh Tuấn):
 *   Mã | Tên chi nhánh | Địa chỉ | Số điện thoại | Hoạt động | Ngày tạo
 */

/**
 * Tạo chi nhánh mới — ghi vào Sheet "ChiNhanh".
 * @param {string} _id - Không dùng (để giữ signature đồng nhất với update)
 * @param {Object} data - { id, ten, dia_chi, sdt }
 * @returns {Object} { success, id } hoặc { error }
 */
/**
 * M-17.29: Auto-gen Mã CN BRxxx rồi tạo. Dùng cho gate POS quick-add.
 * @param {Object} data - { ten, dia_chi, phone }
 */
/**
 * M-17.31: Đọc thông tin ngân hàng của 1 CN.
 */
function _getBranchBankInfo_(branchId) {
  try {
    if (!branchId) return {};
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('ChiNhanh');
    if (!sh) return {};
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return {};
    var col = _buildColMap_(data[0]);
    var iId = _col_(col, ['Mã', 'id'], 0);
    var iBN = _col_(col, ['Tên ngân hàng', 'Bank', 'bank_name'], -1);
    var iBC = _col_(col, ['Mã ngân hàng', 'bank_id'], -1);
    var iBA = _col_(col, ['Số tài khoản', 'STK', 'bank_account'], -1);
    var iAN = _col_(col, ['Chủ tài khoản', 'account_name'], -1);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iId]) === String(branchId)) {
        return {
          bank_name:    iBN >= 0 ? String(data[i][iBN] || '') : '',
          bank_id:      iBC >= 0 ? String(data[i][iBC] || '') : '',
          bank_account: iBA >= 0 ? String(data[i][iBA] || '') : '',
          account_name: iAN >= 0 ? String(data[i][iAN] || '') : ''
        };
      }
    }
    return {};
  } catch (e) { return { error: e.message }; }
}

/**
 * M-17.31: Get thông tin 1 CN đầy đủ (cho UI Cài đặt).
 */
function sheet_branchGet(branchId) {
  try {
    if (!branchId) return { error: 'Thiếu Mã CN' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('ChiNhanh');
    if (!sh) return { error: 'Sheet ChiNhanh chưa có' };
    // M-17.54: auto-migrate — thêm 4 cột bank nếu sheet cũ chỉ có 6 cột
    var lastCol = sh.getLastColumn();
    if (lastCol < 10) {
      var headerRow = sh.getRange(1, 1, 1, lastCol).getValues()[0];
      var toAdd = ['Tên ngân hàng', 'Mã ngân hàng', 'Số tài khoản', 'Chủ tài khoản'];
      var existing = headerRow.map(function(h){ return String(h||'').trim(); });
      var addThese = toAdd.filter(function(h){ return existing.indexOf(h) === -1; });
      if (addThese.length) {
        sh.getRange(1, lastCol + 1, 1, addThese.length).setValues([addThese]);
      }
    }
    var data = sh.getDataRange().getValues();
    var col = _buildColMap_(data[0]);
    var iId = _col_(col, ['Mã', 'id'], 0);
    var iTen= _col_(col, ['Tên chi nhánh', 'Tên', 'branch_name'], 1);
    var iAddr= _col_(col, ['Địa chỉ', 'address'], 2);
    var iSdt = _col_(col, ['Số điện thoại', 'SĐT', 'phone'], 3);
    var iAct = _col_(col, ['Hoạt động', 'is_active'], 4);
    var iBN = _col_(col, ['Tên ngân hàng', 'bank_name'], -1);
    var iBC = _col_(col, ['Mã ngân hàng', 'bank_id'], -1);
    var iBA = _col_(col, ['Số tài khoản', 'bank_account'], -1);
    var iAN = _col_(col, ['Chủ tài khoản', 'account_name'], -1);
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iId]) === String(branchId)) {
        return {
          id:           String(data[i][iId]),
          ten:          String(data[i][iTen] || ''),
          dia_chi:      String(data[i][iAddr] || ''),
          phone:        String(data[i][iSdt] || ''),
          is_active:    data[i][iAct],
          bank_name:    iBN >= 0 ? String(data[i][iBN] || '') : '',
          bank_id:      iBC >= 0 ? String(data[i][iBC] || '') : '',
          bank_account: iBA >= 0 ? String(data[i][iBA] || '') : '',
          account_name: iAN >= 0 ? String(data[i][iAN] || '') : ''
        };
      }
    }
    return { error: 'Không tìm thấy CN ' + branchId };
  } catch (e) { return { error: e.message }; }
}

/**
 * M-17.31: Update CN (bao gồm thông tin ngân hàng).
 */
function sheet_branchUpdateBank(branchId, data) {
  try {
    if (!branchId) return { error: 'Thiếu Mã CN' };
    data = data || {};
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('ChiNhanh');
    if (!sh) return { error: 'Sheet ChiNhanh chưa có' };
    var rng = sh.getDataRange();
    var rows = rng.getValues();
    var col = _buildColMap_(rows[0]);
    var iId = _col_(col, ['Mã', 'id'], 0);
    var map = {
      ten:          _col_(col, ['Tên chi nhánh', 'branch_name'], -1),
      dia_chi:      _col_(col, ['Địa chỉ', 'address'], -1),
      phone:        _col_(col, ['Số điện thoại', 'phone'], -1),
      bank_name:    _col_(col, ['Tên ngân hàng', 'bank_name'], -1),
      bank_id:      _col_(col, ['Mã ngân hàng', 'bank_id'], -1),
      bank_account: _col_(col, ['Số tài khoản', 'bank_account'], -1),
      account_name: _col_(col, ['Chủ tài khoản', 'account_name'], -1)
    };
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][iId]) === String(branchId)) {
        Object.keys(map).forEach(function(k) {
          if (data[k] != null && map[k] >= 0) {
            sh.getRange(i + 1, map[k] + 1).setValue(data[k]);
          }
        });
        return { success: true, id: branchId };
      }
    }
    return { error: 'Không tìm thấy CN ' + branchId };
  } catch (e) { return { error: e.message }; }
}

/**
 * M-17.60: Load tất cả CN từ sheet ChiNhanh — dùng cho Cài đặt → Chi nhánh.
 */
function sheet_branchList() {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('ChiNhanh');
    if (!sh) return { items: [] };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [] };
    var col = _buildColMap_(data[0]);
    var iId   = _col_(col, ['Mã', 'id'], 0);
    var iTen  = _col_(col, ['Tên chi nhánh', 'branch_name'], 1);
    var iAddr = _col_(col, ['Địa chỉ', 'address'], 2);
    var iSdt  = _col_(col, ['Số điện thoại', 'phone'], 3);
    var iAct  = _col_(col, ['Hoạt động', 'is_active'], 4);
    var iBN   = _col_(col, ['Tên ngân hàng', 'bank_name'], -1);
    var iBC   = _col_(col, ['Mã ngân hàng', 'bank_id'], -1);
    var iBA   = _col_(col, ['Số tài khoản', 'bank_account'], -1);
    var iAN   = _col_(col, ['Chủ tài khoản', 'account_name'], -1);
    var items = [];
    for (var i = 1; i < data.length; i++) {
      if (!data[i][iId]) continue;
      items.push({
        id:           String(data[i][iId]),
        ten:          String(data[i][iTen] || ''),
        dia_chi:      String(data[i][iAddr] || ''),
        phone:        String(data[i][iSdt] || ''),
        is_active:    data[i][iAct] === true || data[i][iAct] === 'TRUE' || data[i][iAct] === 1,
        bank_name:    iBN >= 0 ? String(data[i][iBN] || '') : '',
        bank_id:      iBC >= 0 ? String(data[i][iBC] || '') : '',
        bank_account: iBA >= 0 ? String(data[i][iBA] || '') : '',
        account_name: iAN >= 0 ? String(data[i][iAN] || '') : ''
      });
    }
    return { items: items };
  } catch (e) { return { error: e.message, items: [] }; }
}

/**
 * M-17.60: Load thông tin quán từ sheet CaiDat key-value.
 */
function sheet_shopInfoGet() {
  try {
    var cd = (typeof caiDat_getAll === 'function') ? caiDat_getAll() : {};
    return {
      ten_quan: cd.BUSINESS_NAME || '',
      sdt:      cd.PHONE || '',
      dia_chi:  cd.ADDRESS || '',
      zalo:     cd.ZALO_PHONE || '',
      website:  cd.WEBSITE || cd.FANPAGE || ''
    };
  } catch (e) { return { error: e.message }; }
}

/**
 * M-17.60: Save thông tin quán vào sheet CaiDat.
 */
function sheet_shopInfoSet(data) {
  try {
    data = data || {};
    if (!data.ten_quan) return { error: 'Cần điền tên quán' };
    if (typeof caiDat_set !== 'function') return { error: 'caiDat_set chưa load' };
    caiDat_set('BUSINESS_NAME', data.ten_quan);
    caiDat_set('PHONE', data.sdt || '');
    caiDat_set('ADDRESS', data.dia_chi || '');
    caiDat_set('ZALO_PHONE', data.zalo || '');
    caiDat_set('WEBSITE', data.website || '');
    caiDat_set('SHOP_INFO_AT', new Date().toISOString());
    return { success: true };
  } catch (e) { return { error: e.message }; }
}

function sheet_branchCreate(data) {
  // M-17.51: append đủ 10 cột (6 cũ + 4 cột bank). Resolve theo header để tương thích cả sheet cũ 6 cột + mới 10 cột.
  try {
    data = data || {};
    if (!data.ten) return { error: 'Cần điền tên chi nhánh' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('ChiNhanh');
    if (!sh) return { error: 'Sheet ChiNhanh chưa khởi tạo' };
    var existing = sh.getDataRange().getValues();
    var headers = existing[0] || [];
    var maxN = 0;
    for (var i = 1; i < existing.length; i++) {
      var m = /^BR(\d+)$/.exec(String(existing[i][0] || ''));
      if (m) { var n = parseInt(m[1], 10); if (n > maxN) maxN = n; }
    }
    var newId = 'BR' + ('00' + (maxN + 1)).slice(-3);
    var rm = {
      'Mã': newId, 'id': newId,
      'Tên chi nhánh': data.ten, 'ten': data.ten, 'branch_name': data.ten,
      'Địa chỉ': data.dia_chi || '', 'address': data.dia_chi || '',
      'Số điện thoại': data.phone || data.sdt || '', 'SĐT': data.phone || '', 'phone': data.phone || '',
      'Hoạt động': true, 'is_active': true,
      'Ngày tạo': new Date().toISOString(), 'created_at': new Date().toISOString(),
      'Tên ngân hàng': data.bank_name || '', 'Bank': data.bank_name || '', 'bank_name': data.bank_name || '',
      'Mã ngân hàng': (data.bank_id || '').toUpperCase(), 'Mã NH': data.bank_id || '', 'bank_id': data.bank_id || '',
      'Số tài khoản': data.bank_account || '', 'STK': data.bank_account || '', 'bank_account': data.bank_account || '',
      'Chủ tài khoản': (data.account_name || '').toUpperCase(), 'Chủ TK': data.account_name || '', 'account_name': data.account_name || ''
    };
    var row = headers.map(function(h) { return rm[String(h).trim()] != null ? rm[String(h).trim()] : ''; });
    sh.appendRow(row);
    return { success: true, id: newId, ten: data.ten };
  } catch (e) {
    return { error: e.message };
  }
}

function branch_create(_id, data) {
  try {
    data = data || {};
    if (!data.id || !data.ten) return { error: 'Thiếu Mã chi nhánh hoặc Tên.' };

    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('ChiNhanh');
    if (!sh) return { error: 'Sheet "ChiNhanh" chưa khởi tạo.' };

    // Check duplicate ID
    var existing = sh.getDataRange().getValues();
    for (var i = 1; i < existing.length; i++) {
      if (String(existing[i][0]).trim() === String(data.id).trim()) {
        return { error: 'Mã chi nhánh "' + data.id + '" đã tồn tại.' };
      }
    }

    sh.appendRow([
      data.id,
      data.ten,
      data.dia_chi || '',
      data.sdt || '',
      true,
      new Date().toISOString()
    ]);

    return { success: true, id: data.id };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Cập nhật chi nhánh — tìm row theo Mã, update các cột thay đổi.
 * @param {string} id - Mã chi nhánh
 * @param {Object} data - Partial { ten, dia_chi, sdt, is_active }
 * @returns {Object} { success } hoặc { error }
 */
function branch_update(id, data) {
  try {
    if (!id) return { error: 'Thiếu Mã chi nhánh.' };
    data = data || {};

    var r = _openSheetForReading_();
    if (r.error) return { error: r.error };
    var sh = r.ss.getSheetByName('ChiNhanh');
    if (!sh) return { error: 'Sheet "ChiNhanh" chưa khởi tạo.' };

    var values = sh.getDataRange().getValues();
    var col = _buildColMap_(values[0]);
    var iId   = _col_(col, ['Mã', 'ID', 'id'], 0);
    var iTen  = _col_(col, ['Tên chi nhánh', 'Tên'], 1);
    var iAddr = _col_(col, ['Địa chỉ'], 2);
    var iSdt  = _col_(col, ['Số điện thoại', 'SĐT'], 3);
    var iAct  = _col_(col, ['Hoạt động'], 4);

    for (var i = 1; i < values.length; i++) {
      if (String(values[i][iId]).trim() === String(id).trim()) {
        var rowNum = i + 1; // 1-indexed
        if (data.ten     !== undefined) sh.getRange(rowNum, iTen + 1).setValue(data.ten);
        if (data.dia_chi !== undefined) sh.getRange(rowNum, iAddr + 1).setValue(data.dia_chi);
        if (data.sdt     !== undefined) sh.getRange(rowNum, iSdt + 1).setValue(data.sdt);
        if (data.is_active !== undefined) sh.getRange(rowNum, iAct + 1).setValue(data.is_active);
        return { success: true, id: id };
      }
    }
    return { error: 'Không tìm thấy chi nhánh "' + id + '"' };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Xoá chi nhánh — soft delete (set is_active = false).
 * @param {string} id
 * @returns {Object}
 */
function branch_delete(id) {
  return branch_update(id, { is_active: false });
}
