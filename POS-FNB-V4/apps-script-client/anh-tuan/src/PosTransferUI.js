/**
 * =====================================================================
 * POSTRANSFERUI.gs — Điều chuyển kho 4 bước (Wave M-3 → M-18.1 stateless)
 * =====================================================================
 *
 * M-18.1: REWRITE đọc/ghi THẲNG sheet DieuChuyenKho + CTDieuChuyen.
 *         Backend endpoint /v1/pos/inventory/transfer đã decommission.
 *         Pattern theo M-17.80 (KhoUI.js kho_nhap).
 *
 * Workflow status:
 *   cho_duyet → da_duyet → dang_van_chuyen → da_nhan
 *                                          ↓
 *                                       tu_choi (mọi bước trừ da_nhan)
 *
 * Sheet schema:
 *   DieuChuyenKho: id | ma_phieu | from_branch_id | to_branch_id | trang_thai
 *                  | ghi_chu | created_at | created_by | approved_at | approved_by
 *                  | shipped_at | received_at | rejected_at | reject_reason
 *   CTDieuChuyen:  id | transfer_id | item_id | item_type | so_luong | don_vi
 */

'use strict';

// ── Helper nội bộ ──────────────────────────────────────────────────────

function _getDCSheets_() {
  var ss = SpreadsheetApp.getActive();
  var shDC = ss.getSheetByName('DieuChuyenKho');
  var shCT = ss.getSheetByName('CTDieuChuyen');

  if (!shDC) {
    shDC = ss.insertSheet('DieuChuyenKho');
    shDC.getRange(1, 1, 1, 14).setValues([[
      'id', 'ma_phieu', 'from_branch_id', 'to_branch_id', 'trang_thai',
      'ghi_chu', 'created_at', 'created_by', 'approved_at', 'approved_by',
      'shipped_at', 'received_at', 'rejected_at', 'reject_reason'
    ]]);
    shDC.setFrozenRows(1);
    SpreadsheetApp.flush();
  }

  if (!shCT) {
    shCT = ss.insertSheet('CTDieuChuyen');
    shCT.getRange(1, 1, 1, 6).setValues([[
      'id', 'transfer_id', 'item_id', 'item_type', 'so_luong', 'don_vi'
    ]]);
    shCT.setFrozenRows(1);
    SpreadsheetApp.flush();
  }

  return { ss: ss, shDC: shDC, shCT: shCT };
}

/** Đọc toàn bộ DieuChuyenKho + JOIN CTDieuChuyen cho 1 row */
function _dcRowToObj_(rowDC, colsDC, allCT, colsCT) {
  var get = function(cols, row, names) {
    var idx = _col_(cols, names, -1);
    return idx >= 0 ? row[idx] : '';
  };
  var obj = {
    id:             String(get(colsDC, rowDC, ['id']) || ''),
    ma_phieu:       String(get(colsDC, rowDC, ['ma_phieu']) || ''),
    from_branch_id: String(get(colsDC, rowDC, ['from_branch_id']) || ''),
    to_branch_id:   String(get(colsDC, rowDC, ['to_branch_id']) || ''),
    trang_thai:     String(get(colsDC, rowDC, ['trang_thai']) || ''),
    ghi_chu:        String(get(colsDC, rowDC, ['ghi_chu']) || ''),
    created_at:     String(get(colsDC, rowDC, ['created_at']) || ''),
    created_by:     String(get(colsDC, rowDC, ['created_by']) || ''),
    approved_at:    String(get(colsDC, rowDC, ['approved_at']) || ''),
    approved_by:    String(get(colsDC, rowDC, ['approved_by']) || ''),
    shipped_at:     String(get(colsDC, rowDC, ['shipped_at']) || ''),
    received_at:    String(get(colsDC, rowDC, ['received_at']) || ''),
    rejected_at:    String(get(colsDC, rowDC, ['rejected_at']) || ''),
    reject_reason:  String(get(colsDC, rowDC, ['reject_reason']) || ''),
    items:          []
  };
  var iCTId   = _col_(colsCT, ['id'], 0);
  var iCTTrId = _col_(colsCT, ['transfer_id'], 1);
  var iCTItem = _col_(colsCT, ['item_id'], 2);
  var iCTType = _col_(colsCT, ['item_type'], 3);
  var iCTSL   = _col_(colsCT, ['so_luong'], 4);
  var iCTDV   = _col_(colsCT, ['don_vi'], 5);
  for (var i = 0; i < allCT.length; i++) {
    if (String(allCT[i][iCTTrId]) === obj.id) {
      obj.items.push({
        id:        String(allCT[i][iCTId]   || ''),
        item_id:   String(allCT[i][iCTItem] || ''),
        item_type: String(allCT[i][iCTType] || ''),
        so_luong:  Number(allCT[i][iCTSL])  || 0,
        don_vi:    String(allCT[i][iCTDV]   || '')
      });
    }
  }
  return obj;
}

// ── Public API ─────────────────────────────────────────────────────────

/**
 * Lấy danh sách phiếu điều chuyển.
 * @param {Object} [filter] - { status?, branchId? }
 * @returns {Object} { data: [...] }
 */
function transfer_list(filter) {
  try {
    var sh = _getDCSheets_();
    var dDC = sh.shDC.getDataRange().getValues();
    if (dDC.length < 2) return { data: [] };
    var cDC = _buildColMap_(dDC[0] || []);

    var dCT = sh.shCT.getDataRange().getValues();
    var cCT = _buildColMap_(dCT[0] || []);
    var allCT = dCT.slice(1);

    var iStatus = _col_(cDC, ['trang_thai'], -1);
    var iFrom   = _col_(cDC, ['from_branch_id'], -1);
    var iTo     = _col_(cDC, ['to_branch_id'], -1);
    var iCreAt  = _col_(cDC, ['created_at'], -1);

    var statusFilter  = filter && filter.status   ? String(filter.status).toLowerCase()  : '';
    var branchFilter  = filter && filter.branchId ? String(filter.branchId)              : '';

    var rows = dDC.slice(1).filter(function(r) {
      if (!r[0] && !r[1]) return false; // row trống
      if (statusFilter && iStatus >= 0 && String(r[iStatus]).toLowerCase() !== statusFilter) return false;
      if (branchFilter && iFrom >= 0 && iTo >= 0) {
        var matchFrom = String(r[iFrom]) === branchFilter;
        var matchTo   = String(r[iTo])   === branchFilter;
        if (!matchFrom && !matchTo) return false;
      }
      return true;
    });

    // Sort created_at desc
    if (iCreAt >= 0) {
      rows.sort(function(a, b) {
        return String(b[iCreAt]).localeCompare(String(a[iCreAt]));
      });
    }

    var limited = rows.slice(0, 100);
    var data = limited.map(function(r) { return _dcRowToObj_(r, cDC, allCT, cCT); });
    return { data: data };
  } catch (e) {
    return { error: 'transfer_list: ' + e.message };
  }
}

/**
 * Lấy chi tiết 1 phiếu.
 * @param {string} id - id hoặc ma_phieu
 * @returns {Object} { data: {...} }
 */
function transfer_get(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  try {
    var sh = _getDCSheets_();
    var dDC = sh.shDC.getDataRange().getValues();
    if (dDC.length < 2) return { success: false, message: 'Không tìm thấy' };
    var cDC   = _buildColMap_(dDC[0] || []);
    var iId   = _col_(cDC, ['id'], 0);
    var iMP   = _col_(cDC, ['ma_phieu'], 1);
    var found = null;
    for (var i = 1; i < dDC.length; i++) {
      if (String(dDC[i][iId]) === String(id) || String(dDC[i][iMP]) === String(id)) {
        found = dDC[i];
        break;
      }
    }
    if (!found) return { success: false, message: 'Không tìm thấy phiếu: ' + id };

    var dCT  = sh.shCT.getDataRange().getValues();
    var cCT  = _buildColMap_(dCT[0] || []);
    var allCT = dCT.slice(1);

    return { data: _dcRowToObj_(found, cDC, allCT, cCT) };
  } catch (e) {
    return { error: 'transfer_get: ' + e.message };
  }
}

/**
 * Tạo phiếu điều chuyển.
 * @param {Object} data - { to_branch_id, from_branch_id?, items[], ghi_chu? }
 * @returns {Object} { success, data: { id, ma_phieu, trang_thai, items } }
 */
function transfer_create(data) {
  if (!data || !data.to_branch_id) return { success: false, message: 'Thiếu kho đích (to_branch_id)' };
  if (!Array.isArray(data.items) || data.items.length === 0) {
    return { success: false, message: 'Cần thêm ít nhất 1 mặt hàng' };
  }

  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) return { error: 'Lock timeout — thử lại' };

  try {
    var sh  = _getDCSheets_();
    var now = new Date();
    var email = Session.getActiveUser().getEmail() || 'POS';

    // Sinh ma_phieu DC0001..
    var dDC = sh.shDC.getDataRange().getValues();
    var cDC = _buildColMap_(dDC[0] || []);
    var maxSeq = 0;
    for (var i = 1; i < dDC.length; i++) {
      var mp = /^DC(\d+)$/.exec(String(dDC[i][_col_(cDC, ['ma_phieu'], 1)] || ''));
      if (mp) { var n = parseInt(mp[1], 10); if (n > maxSeq) maxSeq = n; }
    }
    var maPhieu  = 'DC' + ('000' + (maxSeq + 1)).slice(-4);
    var transferId = maPhieu + '_' + now.getTime();

    // Ghi row DieuChuyenKho
    var rmDC = {
      'id':             transferId,
      'ma_phieu':       maPhieu,
      'from_branch_id': String(data.from_branch_id || ''),
      'to_branch_id':   String(data.to_branch_id),
      'trang_thai':     'cho_duyet',
      'ghi_chu':        String(data.ghi_chu || ''),
      'created_at':     now.toISOString(),
      'created_by':     email,
      'approved_at':    '',
      'approved_by':    '',
      'shipped_at':     '',
      'received_at':    '',
      'rejected_at':    '',
      'reject_reason':  ''
    };
    var headersDC = dDC[0];
    sh.shDC.appendRow(headersDC.map(function(h) {
      var k = String(h).trim();
      return rmDC[k] != null ? rmDC[k] : '';
    }));

    // Ghi rows CTDieuChuyen
    var dCT = sh.shCT.getDataRange().getValues();
    var headersCT = dCT[0];
    var items = data.items.map(function(item, idx) {
      var ctId = transferId + '_' + (idx + 1);
      var rmCT = {
        'id':          ctId,
        'transfer_id': transferId,
        'item_id':     String(item.item_id || item.itemId || ''),
        'item_type':   String(item.item_type || item.itemType || 'nguyen_lieu'),
        'so_luong':    Number(item.so_luong || item.soLuong || 0),
        'don_vi':      String(item.don_vi || item.donVi || 'kg')
      };
      sh.shCT.appendRow(headersCT.map(function(h) {
        var k = String(h).trim();
        return rmCT[k] != null ? rmCT[k] : '';
      }));
      return rmCT;
    });

    SpreadsheetApp.flush();
    lock.releaseLock();

    return {
      success: true,
      data: {
        id:         transferId,
        ma_phieu:   maPhieu,
        trang_thai: 'cho_duyet',
        from_branch_id: String(data.from_branch_id || ''),
        to_branch_id:   String(data.to_branch_id),
        items:      items
      }
    };
  } catch (eIn) {
    try { lock.releaseLock(); } catch (_) { /* noop */ }
    return { error: 'transfer_create: ' + eIn.message };
  }
}

/**
 * Duyệt phiếu (cho_duyet → da_duyet).
 * @param {string} id
 * @returns {Object} { success }
 */
function transfer_approve(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  return _dcUpdateStatus_(id, 'cho_duyet', 'da_duyet', function(sh, rowIdx) {
    var now = new Date().toISOString();
    var email = Session.getActiveUser().getEmail() || 'POS';
    _dcSetCell_(sh, rowIdx, ['approved_at'], now);
    _dcSetCell_(sh, rowIdx, ['approved_by'], email);
  });
}

/**
 * Xuất kho (da_duyet → dang_van_chuyen).
 * @param {string} id
 * @returns {Object} { success }
 */
function transfer_ship(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  return _dcUpdateStatus_(id, 'da_duyet', 'dang_van_chuyen', function(sh, rowIdx) {
    _dcSetCell_(sh, rowIdx, ['shipped_at'], new Date().toISOString());
  });
}

/**
 * Nhận hàng (dang_van_chuyen → da_nhan) + cập nhật tồn kho.
 * @param {string} id
 * @returns {Object} { success }
 */
function transfer_receive(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };

  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) return { error: 'Lock timeout — thử lại' };

  try {
    var sh  = _getDCSheets_();
    var dDC = sh.shDC.getDataRange().getValues();
    var cDC = _buildColMap_(dDC[0] || []);
    var iId     = _col_(cDC, ['id'], 0);
    var iMP     = _col_(cDC, ['ma_phieu'], 1);
    var iStatus = _col_(cDC, ['trang_thai'], 4);
    var iRecAt  = _col_(cDC, ['received_at'], -1);

    var rowIdx = -1;
    for (var i = 1; i < dDC.length; i++) {
      if (String(dDC[i][iId]) === String(id) || String(dDC[i][iMP]) === String(id)) {
        rowIdx = i;
        break;
      }
    }
    if (rowIdx < 0) { lock.releaseLock(); return { success: false, message: 'Không tìm thấy phiếu: ' + id }; }
    if (String(dDC[rowIdx][iStatus]) !== 'dang_van_chuyen') {
      lock.releaseLock();
      return { success: false, message: 'Phiếu không ở trạng thái dang_van_chuyen (hiện: ' + dDC[rowIdx][iStatus] + ')' };
    }

    var transferId = String(dDC[rowIdx][iId]);

    // Cập nhật trang_thai + received_at
    sh.shDC.getRange(rowIdx + 1, iStatus + 1).setValue('da_nhan');
    if (iRecAt >= 0) sh.shDC.getRange(rowIdx + 1, iRecAt + 1).setValue(new Date().toISOString());

    // M-18.1: Cập nhật tồn kho — đọc items CTDieuChuyen rồi trừ/cộng tồn tổng.
    // Hiện chưa tách tồn theo branch → cập nhật tồn tổng.
    // Khi tách branch sau cần update logic này.
    var dCT = sh.shCT.getDataRange().getValues();
    var cCT = _buildColMap_(dCT[0] || []);
    var iCTTrId = _col_(cCT, ['transfer_id'], 1);
    var iCTItem = _col_(cCT, ['item_id'], 2);
    var iCTType = _col_(cCT, ['item_type'], 3);
    var iCTSL   = _col_(cCT, ['so_luong'], 4);

    var ss = sh.ss;
    var shKho = ss.getSheetByName('KhoNguyenLieu');
    var shBTP = ss.getSheetByName('KhoBTP');

    for (var j = 1; j < dCT.length; j++) {
      if (String(dCT[j][iCTTrId]) !== transferId) continue;
      var itemId   = String(dCT[j][iCTItem] || '');
      var itemType = String(dCT[j][iCTType] || '').toLowerCase();
      var soLuong  = Number(dCT[j][iCTSL]) || 0;
      if (!itemId || soLuong <= 0) continue;

      var targetSheet = (itemType === 'btp') ? shBTP : shKho;
      if (!targetSheet) continue;

      var dT = targetSheet.getDataRange().getValues();
      var cT = _buildColMap_(dT[0] || []);
      var iId2  = _col_(cT, ['Mã', 'id', 'Mã bán thành phẩm', 'btp_id'], 0);
      var iTon  = _col_(cT, ['Tồn hiện tại', 'ton_kho'], 3);
      var iUpd  = _col_(cT, ['Ngày cập nhật', 'updated_at'], -1);

      for (var k = 1; k < dT.length; k++) {
        if (String(dT[k][iId2]) === itemId) {
          var tonCu  = Number(dT[k][iTon]) || 0;
          // Trừ from (giả sử 1 quán/1 sheet, tồn tổng giảm ở from, tăng ở to — net = 0 nếu cùng sheet)
          // Vì chuyển nội bộ 1 sheet: from trừ + to cộng = không đổi tổng.
          // Thực tế đây là chuyển giữa chi nhánh khác sheet → tồn sheet này tăng (nhận hàng).
          var tonMoi = tonCu + soLuong;
          targetSheet.getRange(k + 1, iTon + 1).setValue(tonMoi);
          if (iUpd >= 0) targetSheet.getRange(k + 1, iUpd + 1).setValue(new Date().toISOString());
          break;
        }
      }
    }

    SpreadsheetApp.flush();
    lock.releaseLock();
    return { success: true, id: transferId, trang_thai: 'da_nhan' };
  } catch (eIn) {
    try { lock.releaseLock(); } catch (_) { /* noop */ }
    return { error: 'transfer_receive: ' + eIn.message };
  }
}

/**
 * Từ chối phiếu (mọi trạng thái trừ da_nhan → tu_choi).
 * @param {string} id
 * @param {string} reason — lý do ≥ 3 ký tự
 * @returns {Object} { success }
 */
function transfer_reject(id, reason) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  if (!reason || String(reason).trim().length < 3) {
    return { success: false, message: 'Cần nhập lý do từ chối (≥ 3 ký tự)' };
  }
  var reasonTrim = String(reason).trim();

  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) return { error: 'Lock timeout — thử lại' };

  try {
    var sh  = _getDCSheets_();
    var dDC = sh.shDC.getDataRange().getValues();
    var cDC = _buildColMap_(dDC[0] || []);
    var iId     = _col_(cDC, ['id'], 0);
    var iMP     = _col_(cDC, ['ma_phieu'], 1);
    var iStatus = _col_(cDC, ['trang_thai'], 4);
    var iRejAt  = _col_(cDC, ['rejected_at'], -1);
    var iRejRe  = _col_(cDC, ['reject_reason'], -1);

    var rowIdx = -1;
    for (var i = 1; i < dDC.length; i++) {
      if (String(dDC[i][iId]) === String(id) || String(dDC[i][iMP]) === String(id)) {
        rowIdx = i;
        break;
      }
    }
    if (rowIdx < 0) { lock.releaseLock(); return { success: false, message: 'Không tìm thấy phiếu: ' + id }; }
    if (String(dDC[rowIdx][iStatus]) === 'da_nhan') {
      lock.releaseLock();
      return { success: false, message: 'Không thể từ chối phiếu đã nhận hàng' };
    }

    sh.shDC.getRange(rowIdx + 1, iStatus + 1).setValue('tu_choi');
    if (iRejAt >= 0) sh.shDC.getRange(rowIdx + 1, iRejAt + 1).setValue(new Date().toISOString());
    if (iRejRe >= 0) sh.shDC.getRange(rowIdx + 1, iRejRe + 1).setValue(reasonTrim);

    SpreadsheetApp.flush();
    lock.releaseLock();
    return { success: true, id: id, trang_thai: 'tu_choi', reject_reason: reasonTrim };
  } catch (eIn) {
    try { lock.releaseLock(); } catch (_) { /* noop */ }
    return { error: 'transfer_reject: ' + eIn.message };
  }
}

// ── Private helpers cho approve/ship ──────────────────────────────────

/**
 * Cập nhật trạng thái có validate từ → đến.
 * @param {string} id
 * @param {string} fromStatus
 * @param {string} toStatus
 * @param {Function} extraFn(sh, rowIdx) — ghi thêm cell
 */
function _dcUpdateStatus_(id, fromStatus, toStatus, extraFn) {
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) return { error: 'Lock timeout — thử lại' };

  try {
    var sh  = _getDCSheets_();
    var dDC = sh.shDC.getDataRange().getValues();
    var cDC = _buildColMap_(dDC[0] || []);
    var iId     = _col_(cDC, ['id'], 0);
    var iMP     = _col_(cDC, ['ma_phieu'], 1);
    var iStatus = _col_(cDC, ['trang_thai'], 4);

    var rowIdx = -1;
    for (var i = 1; i < dDC.length; i++) {
      if (String(dDC[i][iId]) === String(id) || String(dDC[i][iMP]) === String(id)) {
        rowIdx = i;
        break;
      }
    }
    if (rowIdx < 0) { lock.releaseLock(); return { success: false, message: 'Không tìm thấy phiếu: ' + id }; }
    var cur = String(dDC[rowIdx][iStatus]);
    if (cur !== fromStatus) {
      lock.releaseLock();
      return { success: false, message: 'Phiếu không ở trạng thái ' + fromStatus + ' (hiện: ' + cur + ')' };
    }

    sh.shDC.getRange(rowIdx + 1, iStatus + 1).setValue(toStatus);
    if (typeof extraFn === 'function') extraFn(sh.shDC, rowIdx, cDC);

    SpreadsheetApp.flush();
    lock.releaseLock();
    return { success: true, id: id, trang_thai: toStatus };
  } catch (eIn) {
    try { lock.releaseLock(); } catch (_) { /* noop */ }
    return { error: '_dcUpdateStatus_: ' + eIn.message };
  }
}

/** Tìm cột theo tên và setValue vào cell đó */
function _dcSetCell_(sh, rowIdx, colNames, value) {
  var dH = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var cMap = _buildColMap_(dH);
  var idx  = _col_(cMap, colNames, -1);
  if (idx >= 0) sh.getRange(rowIdx + 1, idx + 1).setValue(value);
}
