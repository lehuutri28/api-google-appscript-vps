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
 * (Đã xoá menu Phachê.com.vn — domain nội bộ công ty, không hiển thị cho khách)
 */

/**
 * Hiển thị info license trực tiếp từ Sheet CaiDat (không mở URL ngoài).
 * Trang web /dashboard chưa code — Phase 2 sẽ làm landing quản lý license.
 */
function moQuanLyLicense() {
  if (!checkLicenseGuard()) return;
  try {
    var config = caiDat_getAll();
    var key = config.LICENSE_KEY || '(chưa kích hoạt)';
    var plan = config.LICENSE_PLAN || '-';
    var expiry = config.LICENSE_EXPIRY || 'Vĩnh viễn 💎';
    var boundAt = config.LICENSE_BOUND_AT ? new Date(config.LICENSE_BOUND_AT).toLocaleString('vi-VN') : '-';
    var sheetId = getSheetId();
    var maskedKey = key.length > 8 ? key.slice(0, 8) + '...' + key.slice(-6) : key;

    var html = '<div style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;padding:20px;line-height:1.7">'
      + '<h2 style="color:#4CAF50;margin-top:0">🔑 Thông tin license quán</h2>'
      + '<table style="width:100%;border-collapse:collapse">'
      + '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600;width:40%">License key</td>'
      + '<td style="padding:8px;border-bottom:1px solid #eee;font-family:monospace;color:#1a73e8">' + maskedKey + '</td></tr>'
      + '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600">Gói</td>'
      + '<td style="padding:8px;border-bottom:1px solid #eee">' + plan + '</td></tr>'
      + '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600">Hạn dùng</td>'
      + '<td style="padding:8px;border-bottom:1px solid #eee">' + expiry + '</td></tr>'
      + '<tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600">Kích hoạt lúc</td>'
      + '<td style="padding:8px;border-bottom:1px solid #eee">' + boundAt + '</td></tr>'
      + '<tr><td style="padding:8px;font-weight:600">Sheet ID</td>'
      + '<td style="padding:8px;font-family:monospace;font-size:11px;color:#666">' + sheetId + '</td></tr>'
      + '</table>'
      + '<div style="margin-top:20px;padding:12px;background:#f0f9ff;border-left:4px solid #1a73e8;border-radius:4px">'
      + '💡 Nâng cấp gói hoặc gia hạn → liên hệ Wecha qua Zalo OA: '
      + '<a href="https://zalo.me/3220655805902356836" target="_blank" style="color:#1a73e8">zalo.me/wecha</a>'
      + '</div>'
      + '</div>';

    var htmlOutput = HtmlService.createHtmlOutput(html).setWidth(540).setHeight(380);
    SpreadsheetApp.getUi().showModalDialog(htmlOutput, '🔑 License — Wecha POS');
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
