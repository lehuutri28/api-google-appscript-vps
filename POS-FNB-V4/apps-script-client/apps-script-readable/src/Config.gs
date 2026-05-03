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
 * Lấy license key từ DocumentProperties (gắn với Sheet ID hiện tại)
 * @returns {string|null}
 */
function getLicenseKey() {
  return PropertiesService.getDocumentProperties().getProperty('LICENSE_KEY');
}

/**
 * Lưu license key vào DocumentProperties
 * @param {string} key
 */
function setLicenseKey(key) {
  PropertiesService.getDocumentProperties().setProperty('LICENSE_KEY', key.trim());
}

/**
 * Lấy Sheet ID hiện tại (dùng để verify license bind)
 * @returns {string}
 */
function getSheetId() {
  return SpreadsheetApp.getActiveSpreadsheet().getId();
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
  PropertiesService.getUserProperties().setProperty('ACTIVE_BRANCH_ID', branchId);
}

/**
 * Lấy branch đang chọn
 * @returns {string|null}
 */
function getActiveBranch() {
  return PropertiesService.getUserProperties().getProperty('ACTIVE_BRANCH_ID');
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
