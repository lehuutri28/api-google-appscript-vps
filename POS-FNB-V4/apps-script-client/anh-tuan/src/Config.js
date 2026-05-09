/**
 * Config.gs — Cấu hình trung tâm POS-FNB v4
 *
 * API URL được encode base64 + tách chunks để khó grep.
 * License key lưu trong DocumentProperties (gắn với Sheet cụ thể).
 * KHÔNG hardcode URL hoặc key trực tiếp trong code.
 */

// === API URL (obfuscated base64 chunks) ===
// Decode: https://api.phache.com.vn
// Tách thành 3 chunks để khó grep toàn bộ URL
var _C1_ = 'aHR0cHM6Ly9hcGku';  // https://api.
var _C2_ = 'cGhhY2hlLmNvbS52'; // phache.com.v
var _C3_ = 'bg==';               // n

/**
 * Lấy API base URL (giải mã từ base64 chunks)
 * @returns {string} URL dạng https://api.phache.com.vn
 */
function _getApiUrl_() {
  var encoded = [_C1_, _C2_, _C3_].join('');
  var bytes = Utilities.base64Decode(encoded);
  return Utilities.newBlob(bytes).getDataAsString();
}

/**
 * Lấy license key — ưu tiên DocumentProperties (Sheet bound),
 * fallback UserProperties (web app /exec mode).
 * @returns {string|null}
 */
function getLicenseKey() {
  try {
    var docKey = PropertiesService.getDocumentProperties().getProperty('LICENSE_KEY');
    if (docKey) return docKey;
  } catch (e) {}
  // Web app context: không có DocumentProperties → fallback UserProperties
  return PropertiesService.getUserProperties().getProperty('LICENSE_KEY');
}

/**
 * Lưu license key — ghi cả DocumentProperties (Sheet) + UserProperties (web app).
 * @param {string} key
 */
function setLicenseKey(key) {
  var k = (key || '').trim();
  try {
    PropertiesService.getDocumentProperties().setProperty('LICENSE_KEY', k);
  } catch (e) {}
  PropertiesService.getUserProperties().setProperty('LICENSE_KEY', k);
}

/**
 * Lấy Sheet ID hiện tại — fallback UserProperties cho web app mode.
 * @returns {string}
 */
function getSheetId() {
  // 1. Active Spreadsheet (Sheet bound mode — menu Wecha POS)
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) return ss.getId();
  } catch (e) {}

  // 2. UserProperties (per-user, set bởi Wizard hoặc helper)
  var u = PropertiesService.getUserProperties().getProperty('SHEET_ID');
  if (u) return u;

  // 3. ScriptProperties (per-Apps-Script-project, share CROSS-USER trong cùng project)
  // → Web App standalone /exec /dev đọc được dù user khác account chủ Wizard
  try {
    var s = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
    if (s) return s;
  } catch (e) {}

  // 4. DocumentProperties (per-Sheet bound — fallback cuối)
  try {
    var d = PropertiesService.getDocumentProperties().getProperty('SHEET_ID');
    if (d) return d;
  } catch (e) {}

  return '';
}

/**
 * Set Sheet ID — lưu CẢ 3 scope (UserProperties + ScriptProperties + DocumentProperties)
 * → Web App standalone load mọi user (cross-user) đều đọc được SHEET_ID.
 * ScriptProperties = per-Apps-Script-project, mỗi khách project riêng → an toàn.
 * @param {string} sheetId
 */
function setSheetId(sheetId) {
  var s = (sheetId || '').trim();
  PropertiesService.getUserProperties().setProperty('SHEET_ID', s);
  try { PropertiesService.getScriptProperties().setProperty('SHEET_ID', s); } catch (e) {}
  try { PropertiesService.getDocumentProperties().setProperty('SHEET_ID', s); } catch (e) {}
}

/**
 * Detect đang chạy ở Sheet mode hay Web App mode.
 * @returns {boolean} true nếu có Sheet active
 */
function hasActiveSheet() {
  try {
    SpreadsheetApp.getActiveSpreadsheet().getId();
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Kiểm tra xem đã có license key chưa
 * @returns {boolean}
 */
function hasLicenseKey() {
  var key = getLicenseKey();
  return key !== null && key.length > 0;
}

/**
 * Lấy ngôn ngữ hiển thị (mặc định 'vi')
 * @returns {string}
 */
function getLocale() {
  return PropertiesService.getDocumentProperties().getProperty('LOCALE') || 'vi';
}

/**
 * Lưu branch đang chọn vào session (ScriptProperties để share giữa các function)
 * @param {string} branchId
 */
function setActiveBranch(branchId) {
  // Lưu CẢ UserProperties (per-user) + DocumentProperties (per-Sheet) cho cross-user
  PropertiesService.getUserProperties().setProperty('ACTIVE_BRANCH_ID', branchId);
  try {
    PropertiesService.getDocumentProperties().setProperty('ACTIVE_BRANCH_ID', branchId);
  } catch (e) {}
}

/**
 * Lấy branch đang chọn — fallback đa tầng (Letri 9/5/2026 chốt):
 *   1. UserProperties (user đã chọn riêng — ưu tiên cao nhất, vd nhân viên chọn CN khác)
 *   2. DocumentProperties (per-Sheet — share cross-user trong cùng Sheet)
 *   3. Sheet CaiDat row 'BRANCH_DEFAULT_ID' (Wizard step 4 lưu — per-Sheet)
 *
 * Lý do fallback: Wizard chỉ chạy 1 lần cho user CHỦ → UserProperties chỉ có cho user đó.
 * User KHÁC (vd lehuutri28 admin Wecha test thay khách) mở Sheet → UserProperties trống → fail.
 * Phải fallback Sheet CaiDat row BRANCH_DEFAULT_ID (per-Sheet, share cross-user).
 *
 * @returns {string|null}
 */
function getActiveBranch() {
  // 1. UserProperties (user đã chọn riêng)
  var userBranch = PropertiesService.getUserProperties().getProperty('ACTIVE_BRANCH_ID');
  if (userBranch) return userBranch;

  // 2. DocumentProperties (per-Sheet, share cross-user)
  try {
    var docBranch = PropertiesService.getDocumentProperties().getProperty('ACTIVE_BRANCH_ID');
    if (docBranch) return docBranch;
  } catch (e) {}

  // 3. Sheet CaiDat row BRANCH_DEFAULT_ID (Wizard lưu khi step 4)
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) {
      var caiDat = ss.getSheetByName('CaiDat');
      if (caiDat && caiDat.getLastRow() >= 2) {
        var data = caiDat.getRange(2, 1, caiDat.getLastRow() - 1, 2).getValues();
        for (var i = 0; i < data.length; i++) {
          if (data[i][0] === 'BRANCH_DEFAULT_ID' && data[i][1]) {
            return String(data[i][1]);
          }
        }
      }
    }
  } catch (e) {}

  return null;
}

/**
 * Lưu trạng thái setup đã hoàn thành chưa
 * @param {boolean} done
 */
function setSetupDone(done) {
  PropertiesService.getDocumentProperties().setProperty('SETUP_DONE', done ? '1' : '0');
}

/**
 * Kiểm tra đã setup xong chưa (wizard 4 bước)
 * @returns {boolean}
 */
function isSetupDone() {
  return PropertiesService.getDocumentProperties().getProperty('SETUP_DONE') === '1';
}
