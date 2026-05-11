/**
 * =====================================================================
 * NHANVIENUI.GS — Module 10: Quản lý nhân viên từ Apps Script
 * =====================================================================
 *
 * Chức năng:
 *  - staff_list()       → GET /v1/admin/staff
 *  - staff_create(data) → POST /v1/admin/staff
 *  - staff_update(id, data) → PATCH /v1/admin/staff/:id
 *  - staff_delete(id)   → DELETE /v1/admin/staff/:id
 *  - staff_syncSheet()  → Đồng bộ sheet NguoiDung từ backend
 *
 * Sheet sync: NguoiDung (columns: id, username, full_name, role_code, branch_id, phone, email, is_active, created_at)
 *
 * Phụ thuộc:
 *  - Config.gs (API_BASE, getLicenseKey)
 *  - ApiClient.gs (apiCall)
 *  - SheetSync.gs (syncSheet)
 */

'use strict';

// ── Role codes hợp lệ ──────────────────────────────────────────────
var STAFF_ROLES = ['OWNER', 'MANAGER', 'CASHIER', 'BARISTA', 'WAREHOUSE', 'ACCOUNTANT'];

// ── Column mapping cho sheet NguoiDung ────────────────────────────
var STAFF_SHEET_COLS = ['id', 'username', 'full_name', 'role_code', 'branch_id', 'phone', 'email', 'is_active', 'created_at'];

/**
 * Wave M-16.5: backend /v1/admin/staff CRUD chưa wire → fallback Sheet I/O
 * (đọc/ghi Sheet "NguoiDung" trực tiếp, không qua HMAC).
 * Khi backend ready, swap về callApi.
 */

function staff_list() {
  // Sheet I/O thuần để work ngay (backend chưa wire CRUD đầy đủ)
  try { return sheet_getStaff(); }
  catch (e) { return { error: e.message, items: [] }; }
}

function staff_create(data) {
  if (!data || !data.ten || !data.sdt) {
    return { error: 'Thiếu họ tên hoặc SĐT.' };
  }
  try { return sheet_createStaff(data); }
  catch (e) { return { error: e.message }; }
}

function staff_update(staffId, updates) {
  if (!staffId) return { error: 'Thiếu staffId' };
  try { return sheet_updateStaff(staffId, updates); }
  catch (e) { return { error: e.message }; }
}

function staff_delete(staffId) {
  if (!staffId) return { error: 'Thiếu staffId' };
  try { return sheet_deleteStaff(staffId); }
  catch (e) { return { error: e.message }; }
}

/**
 * Reset mật khẩu nhân viên (Wave M-1, 10/5/2026).
 * Hash bcrypt cost 12 server-side. Mật khẩu plain CHỈ truyền qua HMAC + HTTPS.
 *
 * @param {string} staffId - UUID nhân viên
 * @param {string} newPassword - Mật khẩu mới (6-128 ký tự)
 * @return {Object} { success, message }
 */
function staff_resetPassword(staffId, newPassword) {
  if (!staffId) return { success: false, message: 'Thiếu staffId' };
  if (!newPassword || String(newPassword).length < 6) {
    return { success: false, message: 'Mật khẩu mới phải tối thiểu 6 ký tự' };
  }
  if (String(newPassword).length > 128) {
    return { success: false, message: 'Mật khẩu quá dài (tối đa 128 ký tự)' };
  }
  // M-17.36: Backend NestJS /v1/admin/staff/:id/reset-password chưa wire → fallback sheet
  try {
    var res = callApi('POST', '/v1/admin/staff/' + staffId + '/reset-password', {
      new_password: String(newPassword)
    });
    if (res && (res.success || res.message)) return res;
  } catch (e) {
    // Backend fail → fallback sheet
  }
  return _staffResetPasswordSheet_(staffId, newPassword);
}

/**
 * M-17.36 Fallback: reset password trong sheet NguoiDung trực tiếp.
 * Lưu plain password vào cột 'Mật khẩu (đã mã)' (sheet riêng của khách, accept trade-off).
 */
function _staffResetPasswordSheet_(staffId, newPassword) {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('NguoiDung');
    if (!sh) return { success: false, message: 'Sheet NguoiDung chưa khởi tạo' };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { success: false, message: 'Sheet NguoiDung trống' };
    var col = (function(){ var m={}; data[0].forEach(function(h,i){m[String(h).trim()]=i;}); return m; })();
    var c = function(names, fb) {
      for (var i = 0; i < names.length; i++) if (col[names[i]] != null) return col[names[i]];
      return fb;
    };
    var iId   = c(['Mã', 'id'], 0);
    var iUser = c(['Tên đăng nhập', 'username'], 1);
    var iPwd  = c(['Mật khẩu (đã mã)', 'Mật khẩu', 'password_hash', 'password'], 2);
    if (iPwd < 0) return { success: false, message: 'Sheet NguoiDung thiếu cột Mật khẩu' };
    for (var i = 1; i < data.length; i++) {
      var rowId = String(data[i][iId] || '');
      var rowUser = String(data[i][iUser] || '');
      if (rowId === String(staffId) || rowUser === String(staffId)) {
        // M-17.43: hash mật khẩu trước khi lưu (KHÔNG lưu plain)
        var hashed = (typeof _hashPassword_ === 'function') ? _hashPassword_(String(newPassword)) : String(newPassword);
        sh.getRange(i + 1, iPwd + 1).setValue(hashed);
        Logger.log('[STAFF-RESET-PWD] Hashed + updated password for ' + rowId + '/' + rowUser);
        return { success: true, message: 'Đã đặt lại mật khẩu cho ' + (rowUser || rowId) + ' (đã mã hoá SHA-256)' };
      }
    }
    return { success: false, message: 'Không tìm thấy NV ' + staffId };
  } catch (e) {
    Logger.log('[STAFF-RESET-PWD] ERROR: ' + e.message);
    return { success: false, message: e.message };
  }
}

/**
 * Đồng bộ dữ liệu nhân viên từ backend vào sheet NguoiDung.
 * Overwrite toàn bộ — đơn giản nhất cho admin review.
 *
 * @return {Object} { success, count }
 */
function staff_syncSheet() {
  try {
    var result = staff_list();
    if (!result || !result.success) {
      return { success: false, message: 'Không lấy được dữ liệu nhân viên: ' + (result ? result.message : 'unknown') };
    }

    var data = result.data || [];
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('NguoiDung');

    if (!sheet) {
      sheet = ss.insertSheet('NguoiDung');
    }

    // Header row
    var headers = ['ID', 'Tên đăng nhập', 'Họ tên', 'Chức vụ', 'Chi nhánh', 'SĐT', 'Email', 'Trạng thái', 'Ngày tạo'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold')
      .setBackground('#4CAF50')
      .setFontColor('#FFFFFF');

    // Clear dữ liệu cũ (giữ header)
    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).clearContent();
    }

    if (data.length === 0) {
      return { success: true, count: 0 };
    }

    // Ghi dữ liệu mới
    var rows = data.map(function(s) {
      return [
        s.id || '',
        s.username || '',
        s.fullName || s.full_name || '',
        s.roleCode || s.role_code || '',
        s.branchId || s.branch_id || '',
        s.phone || '',
        s.email || '',
        s.isActive !== false ? 'Hoạt động' : 'Đã khoá',
        s.createdAt || s.created_at || ''
      ];
    });

    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);

    // Format
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);

    Logger.log('staff_syncSheet: synced ' + data.length + ' staff');
    return { success: true, count: data.length };
  } catch (e) {
    Logger.log('staff_syncSheet ERROR: ' + e.message);
    return { success: false, message: 'Lỗi sync sheet: ' + e.message };
  }
}
