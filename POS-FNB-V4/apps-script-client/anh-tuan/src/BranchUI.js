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
function sheet_branchCreate(data) {
  try {
    data = data || {};
    if (!data.ten) return { error: 'Cần điền tên chi nhánh' };
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('ChiNhanh');
    if (!sh) return { error: 'Sheet ChiNhanh chưa khởi tạo' };
    var existing = sh.getDataRange().getValues();
    var maxN = 0;
    for (var i = 1; i < existing.length; i++) {
      var m = /^BR(\d+)$/.exec(String(existing[i][0] || ''));
      if (m) { var n = parseInt(m[1], 10); if (n > maxN) maxN = n; }
    }
    var newId = 'BR' + ('00' + (maxN + 1)).slice(-3);
    sh.appendRow([newId, data.ten, data.dia_chi || '', data.phone || data.sdt || '', true, new Date().toISOString()]);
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
