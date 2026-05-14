/**
 * =====================================================================
 * POSTRANSFERUI.gs — Module: điều chuyển kho 4 bước (Wave M-3)
 * =====================================================================
 *
 * Workflow status:
 *   cho_duyet → da_duyet → dang_van_chuyen → da_nhan
 *                                          ↓
 *                                       tu_choi (mọi bước trừ da_nhan đều có thể từ chối)
 *
 * Endpoint backend (port 3110):
 *   GET    /v1/pos/inventory/transfer        — list (filter status, branchId)
 *   GET    /v1/pos/inventory/transfer/:id    — chi tiết
 *   POST   /v1/pos/inventory/transfer        — tạo phiếu (cho_duyet)
 *   PATCH  /v1/pos/inventory/transfer/:id/approve  — duyệt (da_duyet)
 *   PATCH  /v1/pos/inventory/transfer/:id/ship     — xuất kho (dang_van_chuyen)
 *   PATCH  /v1/pos/inventory/transfer/:id/receive  — nhận kho (da_nhan)
 *   PATCH  /v1/pos/inventory/transfer/:id/reject   — từ chối (cần lý do)
 */

'use strict';

/**
 * Lấy danh sách phiếu điều chuyển.
 * @param {Object} [filter] - { status?, branchId? }
 */
function transfer_list(filter) {
  var qs = '';
  if (filter && filter.status) qs += (qs ? '&' : '?') + 'status=' + encodeURIComponent(filter.status);
  if (filter && filter.branchId) qs += (qs ? '&' : '?') + 'branchId=' + encodeURIComponent(filter.branchId);
  return callApi('GET', '/v1/pos/inventory/transfer' + qs);
}

function transfer_get(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  return callApi('GET', '/v1/pos/inventory/transfer/' + id);
}

/**
 * Tạo phiếu điều chuyển.
 * @param {Object} data - { to_branch_id, from_branch_id?, items[], reason? }
 */
function transfer_create(data) {
  if (!data || !data.to_branch_id) return { success: false, message: 'Thiếu kho đích' };
  if (!Array.isArray(data.items) || data.items.length === 0) {
    return { success: false, message: 'Cần thêm ít nhất 1 mặt hàng' };
  }
  return callApi('POST', '/v1/pos/inventory/transfer', data);
}

function transfer_approve(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  return callApi('PATCH', '/v1/pos/inventory/transfer/' + id + '/approve', {});
}

function transfer_ship(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  return callApi('PATCH', '/v1/pos/inventory/transfer/' + id + '/ship', {});
}

function transfer_receive(id) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  return callApi('PATCH', '/v1/pos/inventory/transfer/' + id + '/receive', {});
}

function transfer_reject(id, reason) {
  if (!id) return { success: false, message: 'Thiếu transfer id' };
  if (!reason || String(reason).trim().length < 3) {
    return { success: false, message: 'Cần nhập lý do từ chối (≥ 3 ký tự)' };
  }
  return callApi('PATCH', '/v1/pos/inventory/transfer/' + id + '/reject', { reason: String(reason).trim() });
}
