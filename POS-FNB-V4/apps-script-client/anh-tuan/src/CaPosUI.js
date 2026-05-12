/**
 * =====================================================================
 * CAPOSUI.gs — Module: Ca làm POS (Wave M-7, 10/5/2026)
 * =====================================================================
 *
 * Quản lý ca làm theo chi nhánh + gán nhân viên + tracking doanh thu/ca/NV.
 *
 * Workflow:
 *   1. Mở ca: chọn CN + multi-select NV + tiền lẻ trong két → status=dang_mo
 *   2. Bán hàng POS: mỗi đơn gắn ma_ca = ca dang_mo của CN hiện tại
 *   3. Đóng ca: nhập tiền đếm thực → service tính chênh lệch + tổng kết
 *
 * Sheet "CaPos" được auto-init bởi SheetIO khi gọi lần đầu.
 *
 * Functions:
 *   - capos_list(filter)              → list ca (filter status, branch, date, staff)
 *   - capos_currentOpen(branchId)     → ca đang mở của CN
 *   - capos_open(data)                → mở ca mới
 *   - capos_close(maCa, data)         → đóng ca + tính DT
 *   - capos_assignStaff(maCa, ids)    → cập nhật danh sách NV trong ca
 *   - capos_revenueByStaff(maCa)      → doanh thu chia theo NV
 */

'use strict';

function capos_list(filter) {
  return sheet_caposList(filter || {});
}

function capos_currentOpen(branchId) {
  return sheet_caposCurrentOpen(branchId || '');
}

// M-17.47: lấy tiền đóng ca cuối cùng làm gợi ý tiền mở ca tiếp theo (bàn giao két)
function capos_lastClosedCash(branchId) {
  return sheet_caposLastClosedCash(branchId || '');
}

function capos_open(data) {
  if (!data || !data.branch_id) return { error: 'Vui lòng chọn chi nhánh' };
  if (!Array.isArray(data.nhan_vien) || data.nhan_vien.length === 0) {
    return { error: 'Cần gán ít nhất 1 nhân viên vào ca' };
  }
  if (data.tien_mo !== undefined && (Number(data.tien_mo) < 0 || isNaN(Number(data.tien_mo)))) {
    return { error: 'Tiền mở ca phải >= 0' };
  }
  return sheet_caposOpen(data);
}

function capos_close(maCa, data) {
  if (!maCa) return { error: 'Thiếu mã ca' };
  data = data || {};
  if (data.tien_dong !== undefined && (Number(data.tien_dong) < 0 || isNaN(Number(data.tien_dong)))) {
    return { error: 'Tiền đóng ca phải >= 0' };
  }
  return sheet_caposClose(maCa, data);
}

function capos_assignStaff(maCa, staffIds) {
  if (!maCa) return { error: 'Thiếu mã ca' };
  if (!Array.isArray(staffIds)) return { error: 'staffIds phải là mảng' };
  return sheet_caposAssignStaff(maCa, staffIds);
}

function capos_revenueByStaff(maCa) {
  if (!maCa) return { error: 'Thiếu mã ca' };
  return sheet_caposRevenueByStaff(maCa);
}
