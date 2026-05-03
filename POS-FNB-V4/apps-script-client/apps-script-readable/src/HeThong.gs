/**
 * HeThong.gs — Menu "🔗 Hệ thống" link sang Sheet HRM/ERP/Phachê
 *
 * Chỉ hiện khi license plan >= 'pro' (cho phép tích hợp).
 * Link Sheet lấy từ backend (không hardcode) để admin có thể thay đổi.
 */

/**
 * Mở Sheet HRM (quản lý nhân viên, chấm công)
 * Lấy sheet_id từ API → mở tab mới qua dialog HTML
 */
function moHRM() {
  if (!checkLicenseGuard()) return;
  try {
    var integrations = apiGet('/v1/customers/me/integrations');
    if (integrations.hrm && integrations.hrm.sheet_id) {
      _openGoogleSheet(integrations.hrm.sheet_id, 'Sheet HRM');
    } else {
      showAlert(
        '🔗 Chưa tích hợp HRM',
        'Bạn chưa được cấp quyền truy cập Sheet HRM.\n\n' +
        'Liên hệ Zalo Wecha để được kích hoạt tính năng này.'
      );
    }
  } catch (e) {
    showFriendlyError(e);
  }
}

/**
 * Mở Sheet ERP (quản lý kho, xuất nhập, kế toán nội bộ)
 */
function moERP() {
  if (!checkLicenseGuard()) return;
  try {
    var integrations = apiGet('/v1/customers/me/integrations');
    if (integrations.erp && integrations.erp.sheet_id) {
      _openGoogleSheet(integrations.erp.sheet_id, 'Sheet ERP');
    } else {
      showAlert(
        '🔗 Chưa tích hợp ERP',
        'Bạn chưa được cấp quyền truy cập Sheet ERP.\n\n' +
        'Liên hệ Zalo Wecha để nâng cấp gói.'
      );
    }
  } catch (e) {
    showFriendlyError(e);
  }
}

/**
 * Mở trang Phachê.com.vn (cổng thương mại điện tử Wecha)
 */
function moPhache() {
  if (!checkLicenseGuard()) return;
  try {
    // Phachê luôn mở được, không cần check integration
    var url = 'https://phache.com.vn';
    _openExternalUrl(url, 'Phachê.com.vn');
  } catch (e) {
    showFriendlyError(e);
  }
}

/**
 * Mở trang quản lý license của quán (xem hạn dùng, nâng cấp plan)
 */
function moQuanLyLicense() {
  if (!checkLicenseGuard()) return;
  try {
    var url = _getApiUrl_().replace('/api', '') + '/dashboard?sheet_id=' + getSheetId();
    _openExternalUrl(url, 'Quản lý license Wecha');
  } catch (e) {
    showFriendlyError(e);
  }
}

/**
 * Liên hệ hỗ trợ qua Zalo OA Wecha
 */
function moHoTroZalo() {
  // TODO: Letri cấp link Zalo OA Wecha
  _openExternalUrl('https://zalo.me/3220655805902356836', 'Hỗ trợ Zalo Wecha');
}

// === Private helpers ===

/**
 * Mở Google Sheet bằng sheet_id trong dialog modal
 * (Apps Script không thể window.open trực tiếp → dùng HTML bridge)
 * @param {string} sheetId
 * @param {string} label
 */
function _openGoogleSheet(sheetId, label) {
  var url = 'https://docs.google.com/spreadsheets/d/' + sheetId + '/edit';
  _openExternalUrl(url, label);
}

/**
 * Mở URL ngoài bằng HTML dialog bridge (window.open trong iframe)
 * @param {string} url
 * @param {string} label
 */
function _openExternalUrl(url, label) {
  // Escape URL để chống XSS
  var safeUrl = url.replace(/['"<>]/g, '');
  var html = HtmlService.createHtmlOutput(
    '<html><body style="font-family: sans-serif; padding: 20px; background: #1a1a2e; color: #fff;">' +
    '<p style="margin-bottom: 12px;">Đang mở <strong>' + label + '</strong>...</p>' +
    '<a href="' + safeUrl + '" target="_blank" style="color: #4CAF50;">' + safeUrl + '</a>' +
    '<script>' +
    '  window.open("' + safeUrl + '", "_blank");' +
    '  setTimeout(function(){ google.script.host.close(); }, 1500);' +
    '</script>' +
    '</body></html>'
  ).setWidth(400).setHeight(120);
  SpreadsheetApp.getUi().showModalDialog(html, 'Mở ' + label);
}

/**
 * Kiểm tra plan hiện tại có cho phép tính năng tích hợp không
 * @returns {boolean}
 */
function _hasIntegrationAccess() {
  var plan = PropertiesService.getDocumentProperties().getProperty('LICENSE_PLAN') || 'basic';
  return plan === 'pro' || plan === 'enterprise';
}
