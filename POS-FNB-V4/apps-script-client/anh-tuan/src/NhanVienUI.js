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
 * Lấy danh sách nhân viên.
 * @return {Object} { success, data: [...staff] }
 */
function staff_list() {
  return callApi('GET', '/v1/admin/staff');
}

/**
 * Tạo nhân viên mới.
 * @param {Object} data - { username, password, full_name, role_code, branch_id?, phone?, email? }
 * @return {Object} { success, id, username, ... }
 */
function staff_create(data) {
  if (!data || !data.username || !data.password || !data.full_name || !data.role_code) {
    return { success: false, message: 'Thiếu thông tin bắt buộc: username, password, full_name, role_code' };
  }
  if (STAFF_ROLES.indexOf(data.role_code) === -1) {
    return { success: false, message: 'role_code không hợp lệ. Hợp lệ: ' + STAFF_ROLES.join(', ') };
  }
  return callApi('POST', '/v1/admin/staff', data);
}

/**
 * Cập nhật nhân viên.
 * @param {string} staffId - UUID nhân viên
 * @param {Object} updates - { full_name?, role_code?, branch_id?, phone?, email?, is_active?, new_password? }
 * @return {Object} { success, ... }
 */
function staff_update(staffId, updates) {
  if (!staffId) return { success: false, message: 'Thiếu staffId' };
  return callApi('PATCH', '/v1/admin/staff/' + staffId, updates);
}

/**
 * Xoá mềm nhân viên.
 * @param {string} staffId - UUID nhân viên
 * @return {Object} { success, deleted }
 */
function staff_delete(staffId) {
  if (!staffId) return { success: false, message: 'Thiếu staffId' };
  return callApi('DELETE', '/v1/admin/staff/' + staffId);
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
  return callApi('POST', '/v1/admin/staff/' + staffId + '/reset-password', {
    new_password: String(newPassword)
  });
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
