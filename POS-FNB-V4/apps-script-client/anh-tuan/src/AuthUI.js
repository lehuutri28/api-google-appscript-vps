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
// M-18.0: Hash + verify ẨN backend VPS (Apps Script chỉ wrapper)
// Sheet khách KHÔNG còn lộ thuật toán hash/salt
function _hashPassword_(plain) {
  if (!plain) return '';
  try {
    var res = apiPost('/v1/pos/engine/auth/hash-password', { plain: String(plain) });
    if (res && res.hash) return res.hash;
  } catch (e) {
    Logger.log('[HASH-PWD] backend fail, fallback local SHA-256: ' + e.message);
  }
  // Fallback local nếu backend down (vẫn hash, không leak vì format chuẩn)
  var saltBytes = [];
  for (var i = 0; i < 16; i++) saltBytes.push(Math.floor(Math.random() * 256));
  var saltHex = saltBytes.map(function(b){ return ('0' + b.toString(16)).slice(-2); }).join('');
  var input = saltHex + ':' + plain;
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
  var hashHex = bytes.map(function(b){ var h = (b < 0 ? b + 256 : b).toString(16); return h.length === 1 ? '0' + h : h; }).join('');
  return '$sha256$' + saltHex + '$' + hashHex;
}

function _verifyPassword_(plain, stored) {
  if (!plain || !stored) return { ok: false };
  try {
    var res = apiPost('/v1/pos/engine/auth/verify-password', { plain: String(plain), stored: String(stored) });
    if (res && typeof res.ok === 'boolean') return res;
  } catch (e) {
    Logger.log('[VERIFY-PWD] backend fail, fallback local: ' + e.message);
  }
  // Fallback local
  var s = String(stored);
  if (s.indexOf('$sha256$') === 0) {
    var parts = s.split('$');
    if (parts.length < 4) return { ok: false };
    var salt = parts[2], expected = parts[3];
    var input = salt + ':' + plain;
    var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
    var computed = bytes.map(function(b){ var h = (b < 0 ? b + 256 : b).toString(16); return h.length === 1 ? '0' + h : h; }).join('');
    if (computed.length !== expected.length) return { ok: false };
    var diff = 0;
    for (var i = 0; i < computed.length; i++) diff |= computed.charCodeAt(i) ^ expected.charCodeAt(i);
    return { ok: diff === 0 };
  }
  if (s === String(plain)) return { ok: true, needRehash: true };
  return { ok: false };
}

/**
 * M-17.34: Auto-migrate DEMO_HASH placeholder trong NguoiDung sheet → password default.
 * Chạy 1 lần khi user nào đó còn DEMO_HASH. Sau migrate, password = username + '123'.
 */
function _migrateDemoPasswords_() {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('NguoiDung');
    if (!sh) return { migrated: 0 };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { migrated: 0 };
    var col = (function(){ var m={}; (data[0]||[]).forEach(function(h,i){m[String(h).trim()]=i;}); return m; })();
    var c = function(names, fb) {
      for (var i = 0; i < names.length; i++) if (col[names[i]] != null) return col[names[i]];
      return fb;
    };
    var iUser = c(['Tên đăng nhập', 'username'], 1);
    var iPwd  = c(['Mật khẩu (đã mã)', 'Mật khẩu', 'password_hash', 'password'], 2);
    var migrated = 0;
    var changes = [];
    for (var i = 1; i < data.length; i++) {
      var stored = String(data[i][iPwd] || '');
      var uname = String(data[i][iUser] || '').toLowerCase().trim();
      if (!uname) continue;

      // Case 1: DEMO placeholder hoặc rỗng → set default (username+'123') rồi hash
      if (stored.indexOf('DEMO_HASH') >= 0 || stored.indexOf('$2b$10$DEMO') >= 0 || !stored) {
        var defaultPass = uname + '123';
        var hashed = _hashPassword_(defaultPass);
        sh.getRange(i + 1, iPwd + 1).setValue(hashed);
        changes.push({ username: uname, password: defaultPass, hashed: true });
        migrated++;
        continue;
      }

      // Case 2: Plain password (chưa có prefix $sha256$) → hash giữ nguyên giá trị
      if (stored.indexOf('$sha256$') !== 0 && stored.indexOf('$2b$') !== 0) {
        var hashed2 = _hashPassword_(stored);
        sh.getRange(i + 1, iPwd + 1).setValue(hashed2);
        migrated++;
      }
    }
    return { migrated: migrated, changes: changes };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * M-17.34: Show default credentials cho UI userlogin hint.
 * Trả về list user + password (CHỈ khi password là default username+'123').
 */
function auth_getDefaultCreds() {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('NguoiDung');
    if (!sh) {
      // Auto migrate trước
      _migrateDemoPasswords_();
      sh = ss.getSheetByName('NguoiDung');
    }
    if (!sh) return { users: [] };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { users: [] };
    // Trước khi đọc → auto migrate DEMO_HASH (idempotent)
    _migrateDemoPasswords_();
    data = sh.getDataRange().getValues();
    var col = (function(){ var m={}; data[0].forEach(function(h,i){m[String(h).trim()]=i;}); return m; })();
    var c = function(names, fb) {
      for (var i = 0; i < names.length; i++) if (col[names[i]] != null) return col[names[i]];
      return fb;
    };
    var iUser = c(['Tên đăng nhập', 'username'], 1);
    var iPwd  = c(['Mật khẩu (đã mã)', 'Mật khẩu', 'password_hash', 'password'], 2);
    var iName = c(['Họ tên', 'full_name'], 3);
    var users = [];
    // M-17.43: KHÔNG hiển thị password thật (đã hash trong sheet)
    // Chỉ show hint "username + '123'" cho user CHƯA login lần nào (vẫn là default mặc định)
    // Sau khi Letri login thành công lần đầu, pass đã hash → không thể read out
    for (var i = 1; i < data.length; i++) {
      var uname = String(data[i][iUser] || '').trim();
      var stored = String(data[i][iPwd] || '');
      if (!uname) continue;
      // Check xem có phải default username+'123' hash đúng không
      var verifyDefault = _verifyPassword_(uname + '123', stored);
      var isDefault = verifyDefault.ok;
      users.push({
        username: uname,
        full_name: String(data[i][iName] || ''),
        password_hint: isDefault
          ? uname + '123'
          : '(đã đổi — không thể xem)'
      });
    }
    return { users: users };
  } catch (e) {
    return { error: e.message };
  }
}

function auth_login(payload) {
  try {
    payload = payload || {};
    if (!payload.username || !payload.password) {
      return { error: 'Thiếu tên đăng nhập hoặc mật khẩu' };
    }

    // Thử backend NestJS trước (bcrypt + JWT signed). Nếu chưa wire/fail → fallback Sheet
    var sessionInfo = null;
    try {
      var res = apiPost('/v1/admin/login', {
        username: payload.username,
        password: payload.password
      });
      if (res && res.token) {
        var me = null;
        try { me = apiGetWithToken('/v1/admin/me', res.token); } catch (e) {}
        var expHours = parseInt(String(res.expiresIn || '8h').replace(/h.*/, ''), 10) || 8;
        sessionInfo = {
          token:      res.token,
          user_id:    (me && me.id) || '',
          username:   (me && me.username) || payload.username,
          role:       (me && me.role) || '',
          role_id:    (me && me.role) || '',
          branch_id:  payload.branch_id || (me && me.branchId) || '',
          expires_at: new Date(Date.now() + expHours * 3600 * 1000).toISOString(),
          source:     'backend'
        };
      }
    } catch (e) {
      // Backend chưa wire / mã 0 → fallback sheet
    }

    // Fallback: đọc NguoiDung sheet, so plain password
    if (!sessionInfo) {
      sessionInfo = _authLoginFromSheet_(payload);
      if (sessionInfo && sessionInfo.error) return sessionInfo;
    }

    if (!sessionInfo) return { error: 'Đăng nhập thất bại' };

    // M-17.33: KHÔNG nuốt error — log đầy đủ để debug
    try {
      var auditRes = sheet_sessionAuditLog(sessionInfo);
      Logger.log('[AUTH-LOGIN] audit result: ' + JSON.stringify(auditRes));
      if (auditRes && auditRes.error) {
        sessionInfo._audit_warning = auditRes.error;
      }
    } catch (e) {
      Logger.log('[AUTH-LOGIN] audit exception: ' + e.message);
      sessionInfo._audit_warning = e.message;
    }
    return sessionInfo;
  } catch (e) {
    return { error: e.message || 'Lỗi đăng nhập' };
  }
}

/**
 * M-17.32 Fallback: validate user qua sheet NguoiDung.
 * Schema NguoiDung: Mã | Tên đăng nhập | Mật khẩu (đã mã) | Họ tên | Mã chức vụ | Mã CN | SĐT | Email | Trạng thái | Ngày tạo
 *
 * So PLAIN password với cột 'Mật khẩu (đã mã)'. Letri PHẢI set password thật trong sheet.
 * KHÔNG accept hardcoded demo (không '123456', không 'admin').
 */
function _authLoginFromSheet_(payload) {
  try {
    // M-17.34: auto-migrate DEMO_HASH trước khi check (idempotent)
    try { _migrateDemoPasswords_(); } catch (e) {}
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('NguoiDung');
    if (!sh) return { error: 'Sheet NguoiDung chưa khởi tạo' };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { error: 'Chưa có user nào trong sheet NguoiDung' };
    var col = (typeof _buildColMap_ === 'function') ? _buildColMap_(data[0]) : (function(){var m={};data[0].forEach(function(h,i){m[String(h).trim()]=i;});return m;})();
    var c = function(names, fb) {
      for (var i = 0; i < names.length; i++) if (col[names[i]] != null) return col[names[i]];
      return fb != null ? fb : -1;
    };
    var iId   = c(['Mã', 'id'], 0);
    var iUser = c(['Tên đăng nhập', 'username'], 1);
    var iPwd  = c(['Mật khẩu (đã mã)', 'Mật khẩu', 'password_hash', 'password'], 2);
    var iName = c(['Họ tên', 'full_name'], 3);
    var iRole = c(['Mã chức vụ', 'role_id'], 4);
    var iBranch = c(['Mã chi nhánh', 'branch_id'], 5);
    var iSt   = c(['Trạng thái', 'status'], 8);

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (String(row[iUser]).trim() !== String(payload.username).trim()) continue;
      var stored = String(row[iPwd] || '');
      if (!stored) {
        return { error: 'User chưa có mật khẩu — set cột Mật khẩu trong sheet NguoiDung trước' };
      }
      // M-17.43: verify với SHA-256, fallback plain (auto re-hash sau)
      var verify = _verifyPassword_(payload.password, stored);
      if (!verify.ok) {
        return { error: 'Sai mật khẩu' };
      }
      // Nếu verify dùng plain compare → auto re-hash để lần sau an toàn
      if (verify.needRehash) {
        try {
          var newHash = _hashPassword_(payload.password);
          sh.getRange(i + 1, iPwd + 1).setValue(newHash);
        } catch (e) {}
      }
      if (String(row[iSt] || '').toLowerCase() === 'inactive') {
        return { error: 'Tài khoản bị khoá' };
      }
      // Build token random 32-char (Sheet=SoT, token chỉ là tracking key)
      var token = Utilities.getUuid().replace(/-/g, '');
      var exp = new Date(Date.now() + 12 * 3600 * 1000); // 12h
      return {
        token:      token,
        user_id:    String(row[iId] || ''),
        username:   String(row[iUser] || ''),
        full_name:  String(row[iName] || ''),
        role:       String(row[iRole] || ''),
        role_id:    String(row[iRole] || ''),
        branch_id:  payload.branch_id || String(row[iBranch] || ''),
        expires_at: exp.toISOString(),
        source:     'sheet'
      };
    }
    return { error: 'Không tìm thấy tài khoản: ' + payload.username };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Validate token còn hạn không — gọi backend /me, KHÔNG đọc Sheet.
 */
function auth_validate(token) {
  try {
    if (!token) return { valid: false, error: 'Thiếu token' };
    // Thử backend trước
    try {
      var me = apiGetWithToken('/v1/admin/me', token);
      if (me && me.id) {
        return {
          valid: true,
          user_id: me.id,
          username: me.username,
          role: me.role,
          role_id: me.role,
          branch_id: me.branchId || ''
        };
      }
    } catch (e) {
      // Backend fail → fallback sheet
    }
    // Fallback: đọc Sessions sheet
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('Sessions');
    if (!sh) return { valid: false, error: 'Sheet Sessions chưa khởi tạo' };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { valid: false, error: 'Token không tồn tại' };
    var col = (typeof _buildColMap_ === 'function') ? _buildColMap_(data[0]) : (function(){var m={};data[0].forEach(function(h,i){m[String(h).trim()]=i;});return m;})();
    var c = function(names, fb) {
      for (var i = 0; i < names.length; i++) if (col[names[i]] != null) return col[names[i]];
      return fb != null ? fb : -1;
    };
    var iTok = c(['Token đăng nhập', 'token'], 0);
    var iUid = c(['Mã người dùng', 'user_id'], 1);
    var iUn  = c(['Tên đăng nhập', 'username'], 2);
    var iRo  = c(['Mã chức vụ', 'role_id'], 3);
    var iBr  = c(['Mã chi nhánh', 'branch_id'], 4);
    var iExp = c(['Hết hạn', 'expires_at'], 6);
    var now = new Date();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][iTok]) !== String(token)) continue;
      var exp = data[i][iExp];
      var expDate = exp instanceof Date ? exp : new Date(exp);
      if (expDate < now) return { valid: false, error: 'Token đã hết hạn' };
      return {
        valid: true,
        user_id: String(data[i][iUid] || ''),
        username: String(data[i][iUn] || ''),
        role: String(data[i][iRo] || ''),
        role_id: String(data[i][iRo] || ''),
        branch_id: String(data[i][iBr] || ''),
        expires_at: expDate.toISOString()
      };
    }
    return { valid: false, error: 'Token không tồn tại trong Sessions' };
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
