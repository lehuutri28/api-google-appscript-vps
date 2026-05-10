
/**
 * AuthUI.gs — Đăng nhập / đăng xuất / kiểm tra session (M-17.12)
 * Wrapper sheet_sessionLogin/Validate/Logout để gọi từ frontend.
 */

/**
 * Đăng nhập user vào Apps Script POS.
 * @param {Object} payload - { username, password, branch_id, ttl_minutes }
 * @returns {Object} { token, user_id, username, role_id, branch_id, expires_at } | { error }
 */
function auth_login(payload) {
  try {
    payload = payload || {};
    return sheet_sessionLogin(
      payload.username,
      payload.password,
      payload.branch_id || payload.branchId || '',
      payload.ttl_minutes || 720
    );
  } catch (e) { return { error: e.message }; }
}

function auth_validate(token) {
  try { return sheet_sessionValidate(token); }
  catch (e) { return { valid: false, error: e.message }; }
}

function auth_logout(token) {
  try { return sheet_sessionLogout(token); }
  catch (e) { return { error: e.message }; }
}

