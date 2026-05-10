/**
 * AuthUI.gs — Đăng nhập / đăng xuất / kiểm tra session (M-17.14)
 *
 * KIẾN TRÚC: logic verify ẨN backend NestJS VPS, Apps Script chỉ wrapper.
 *  - Backend: POST /v1/admin/login (bcrypt + JWT signed) — đã có sẵn
 *  - Backend: GET  /v1/admin/me   (verify JWT)
 *  - Backend: POST /v1/admin/logout (revoke session DB)
 *  - Apps Script: chỉ forward request + cache snapshot token vào Sheet Sessions để audit
 *
 * KHÔNG còn so password / sinh token / lưu password trong Apps Script.
 * Đã revert M-17.12 vì vi phạm rule "logic ẨN VPS" + "no password in code".
 */

/**
 * Đăng nhập — gọi backend, KHÔNG verify locally.
 * @param {Object} payload - { username, password, branch_id }
 * @returns {Object} { token, user_id, username, role, branch_id, expires_at } | { error }
 */
function auth_login(payload) {
  try {
    payload = payload || {};
    if (!payload.username || !payload.password) {
      return { error: 'Thiếu tên đăng nhập hoặc mật khẩu' };
    }

    // Gọi backend NestJS — bcrypt verify + JWT signed
    var res = apiPost('/v1/admin/login', {
      username: payload.username,
      password: payload.password
    });

    if (!res || !res.token) {
      return { error: (res && res.message) || 'Đăng nhập thất bại' };
    }

    // Lấy thông tin user qua /me (decode JWT phía backend)
    var me = null;
    try {
      me = apiGetWithToken('/v1/admin/me', res.token);
    } catch (e) {
      // Không block — token đã có, có thể /me chưa wire
    }

    // Tính expires_at từ res.expiresIn (vd "8h")
    var expHours = parseInt(String(res.expiresIn || '8h').replace(/h.*/, ''), 10) || 8;
    var expiresAt = new Date(Date.now() + expHours * 3600 * 1000).toISOString();

    var sessionInfo = {
      token:      res.token,
      user_id:    (me && me.id) || '',
      username:   (me && me.username) || payload.username,
      role:       (me && me.role) || '',
      role_id:    (me && me.role) || '',
      branch_id:  payload.branch_id || (me && me.branchId) || '',
      expires_at: expiresAt
    };

    // Audit cache vào Sheet Sessions (chỉ ghi log để khách thấy lịch sử login)
    try { sheet_sessionAuditLog(sessionInfo); } catch (e) {}

    return sessionInfo;
  } catch (e) {
    return { error: e.message || 'Lỗi kết nối backend' };
  }
}

/**
 * Validate token còn hạn không — gọi backend /me, KHÔNG đọc Sheet.
 */
function auth_validate(token) {
  try {
    if (!token) return { valid: false, error: 'Thiếu token' };
    var me = apiGetWithToken('/v1/admin/me', token);
    if (!me || !me.id) return { valid: false, error: 'Token không hợp lệ' };
    return {
      valid:    true,
      user_id:  me.id,
      username: me.username,
      role:     me.role,
      role_id:  me.role,
      branch_id: me.branchId || ''
    };
  } catch (e) {
    return { valid: false, error: e.message || 'Token đã hết hạn' };
  }
}

/**
 * Đăng xuất — gọi backend revoke session.
 */
function auth_logout(token) {
  try {
    if (!token) return { ok: true };
    try {
      apiPostWithToken('/v1/admin/logout', token, {});
    } catch (e) {
      // Best-effort — backend down vẫn cho client clear local
    }
    return { ok: true };
  } catch (e) {
    return { error: e.message };
  }
}
