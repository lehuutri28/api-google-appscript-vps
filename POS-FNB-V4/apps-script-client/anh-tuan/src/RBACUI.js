/**
 * =====================================================================
 * RBACUI.gs — Module: ma trận phân quyền (Wave M-2)
 * =====================================================================
 *
 * Chức năng:
 *  - rbac_getMatrix()                   → GET /v1/admin/permissions/matrix
 *  - rbac_saveRolePermissions(role,k[]) → PUT /v1/admin/permissions/role/:role
 *  - rbac_getUserPermissions(userId)    → GET /v1/admin/permissions/user/:id
 *  - rbac_saveUserOverrides(uid, list)  → PUT /v1/admin/permissions/user/:id/override
 *
 * Phụ thuộc:
 *  - ApiClient.gs (callApi)
 *  - Config.gs    (API_BASE, getLicenseKey)
 */

'use strict';

/**
 * Lấy ma trận role × permission đầy đủ.
 * @return {Object} { permissions, groups, roles: [{role, permissions: {key→bool}}] }
 */
function rbac_getMatrix() {
  return callApi('GET', '/v1/admin/permissions/matrix');
}

/**
 * Lưu toàn bộ permission cho 1 role.
 * @param {string} role - role code (UPPERCASE)
 * @param {string[]} allowedKeys - mảng permission_key cho phép
 * @return {Object} { success, role, updated }
 */
function rbac_saveRolePermissions(role, allowedKeys) {
  if (!role) return { success: false, message: 'Thiếu role code' };
  if (!Array.isArray(allowedKeys)) return { success: false, message: 'allowed_keys phải là mảng' };
  return callApi('PUT', '/v1/admin/permissions/role/' + encodeURIComponent(role), {
    allowed_keys: allowedKeys,
  });
}

/**
 * Lấy resolved permissions của 1 user (role default + override).
 * @param {string} userId - UUID staff
 * @return {Object} { userId, username, roleCode, permissions, overrides }
 */
function rbac_getUserPermissions(userId) {
  if (!userId) return { success: false, message: 'Thiếu userId' };
  return callApi('GET', '/v1/admin/permissions/user/' + userId);
}

/**
 * Lưu override permissions cho 1 user.
 * @param {string} userId - UUID staff
 * @param {Array<{permission_key:string, allowed:boolean}>} overrides
 * @return {Object} { success, userId, count }
 */
function rbac_saveUserOverrides(userId, overrides) {
  if (!userId) return { success: false, message: 'Thiếu userId' };
  if (!Array.isArray(overrides)) return { success: false, message: 'overrides phải là mảng' };
  return callApi('PUT', '/v1/admin/permissions/user/' + userId + '/override', {
    overrides: overrides,
  });
}
