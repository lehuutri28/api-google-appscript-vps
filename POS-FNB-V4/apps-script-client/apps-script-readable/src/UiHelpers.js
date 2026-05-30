/**
 * UiHelpers.gs — Helpers UI cho Apps Script (toast, dialog, sidebar)
 *
 * Tất cả text hiển thị bằng tiếng Việt thân thiện.
 * Dùng SpreadsheetApp.getUi() cho native dialog.
 * Dùng HtmlService cho dialog rich HTML (POS, báo cáo, v.v.)
 */

var DIALOG_WIDTH_FULL  = 1280;
var DIALOG_HEIGHT_FULL = 800;
var DIALOG_WIDTH_MED   = 800;
var DIALOG_HEIGHT_MED  = 600;
var DIALOG_WIDTH_SM    = 480;
var DIALOG_HEIGHT_SM   = 400;

/**
 * Hiển thị toast thông báo nhanh (góc phải màn hình Sheet)
 * @param {string} title
 * @param {string} message
 * @param {'success'|'error'|'info'|'warning'} type
 * @param {number} [seconds=5]
 */
function showToast(title, message, type, seconds) {
  seconds = seconds || 5;
  var prefix = {
    success: '✅ ',
    error:   '❌ ',
    info:    'ℹ️ ',
    warning: '⚠️ '
  }[type] || '';

  SpreadsheetApp.getActiveSpreadsheet()
    .toast(prefix + message, title, seconds);
}

/**
 * Hiển thị hộp thoại alert đơn giản (native)
 * @param {string} title
 * @param {string} message
 */
function showAlert(title, message) {
  SpreadsheetApp.getUi().alert(title, message, SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Hiển thị hộp thoại xác nhận Yes/No
 * @param {string} title
 * @param {string} message
 * @returns {boolean} true nếu chọn OK/Yes
 */
function showConfirm(title, message) {
  var ui = SpreadsheetApp.getUi();
  var result = ui.alert(title, message, ui.ButtonSet.YES_NO);
  return result === ui.Button.YES;
}

/**
 * Mở modal dialog full-screen (1280×800) — dùng cho POS, Báo cáo
 * @param {string} htmlFileName - Tên file HtmlTemplate không có .html
 * @param {string} title
 * @param {Object} [data] - Data để inject vào template (template.evaluate())
 */
function showFullDialog(htmlFileName, title, data) {
  var template = HtmlService.createTemplateFromFile(htmlFileName);
  if (data) {
    Object.keys(data).forEach(function(k) { template[k] = data[k]; });
  }
  var html = template.evaluate()
    .setWidth(DIALOG_WIDTH_FULL)
    .setHeight(DIALOG_HEIGHT_FULL)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  SpreadsheetApp.getUi().showModalDialog(html, title);
}

/**
 * Mở modal dialog cỡ vừa (800×600) — dùng cho wizard, thuế
 * @param {string} htmlFileName
 * @param {string} title
 * @param {Object} [data]
 */
function showMediumDialog(htmlFileName, title, data) {
  var template = HtmlService.createTemplateFromFile(htmlFileName);
  if (data) {
    Object.keys(data).forEach(function(k) { template[k] = data[k]; });
  }
  var html = template.evaluate()
    .setWidth(DIALOG_WIDTH_MED)
    .setHeight(DIALOG_HEIGHT_MED)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  SpreadsheetApp.getUi().showModalDialog(html, title);
}

/**
 * Mở modal dialog nhỏ (480×400) — dùng cho cài đặt nhanh, confirm
 * @param {string} htmlFileName
 * @param {string} title
 * @param {Object} [data]
 */
function showSmallDialog(htmlFileName, title, data) {
  var template = HtmlService.createTemplateFromFile(htmlFileName);
  if (data) {
    Object.keys(data).forEach(function(k) { template[k] = data[k]; });
  }
  var html = template.evaluate()
    .setWidth(DIALOG_WIDTH_SM)
    .setHeight(DIALOG_HEIGHT_SM)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  SpreadsheetApp.getUi().showModalDialog(html, title);
}

/**
 * Mở sidebar phải (320px) — dùng cho help, hướng dẫn
 * @param {string} htmlFileName
 * @param {string} title
 */
function showSidebar(htmlFileName, title) {
  var html = HtmlService.createTemplateFromFile(htmlFileName)
    .evaluate()
    .setTitle(title)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  SpreadsheetApp.getUi().showSidebar(html);
}

/**
 * Helper include file HTML vào template khác (dùng trong <?!= include('file') ?>)
 * @param {string} filename
 * @returns {string} HTML string
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Format số tiền VND
 * @param {number} amount
 * @returns {string} Ví dụ "125.000đ"
 */
function formatVND(amount) {
  return amount.toLocaleString('vi-VN') + 'đ';
}

/**
 * Format ngày theo tiếng Việt
 * @param {string|Date} dateVal
 * @returns {string} Ví dụ "01/05/2026"
 */
function formatDate(dateVal) {
  var d = (dateVal instanceof Date) ? dateVal : new Date(dateVal);
  var day   = String(d.getDate()).padStart(2, '0');
  var month = String(d.getMonth() + 1).padStart(2, '0');
  var year  = d.getFullYear();
  return day + '/' + month + '/' + year;
}

/**
 * Kiểm tra license trước khi mở tính năng
 * Trả false và hiển thị thông báo nếu chưa có license
 * @returns {boolean}
 */
function checkLicenseGuard() {
  if (!hasLicenseKey()) {
    showAlert(
      '🍵 Chưa kích hoạt',
      'Bạn chưa nhập license key.\n\n' +
      'Vào menu → ⚙️ Cài đặt quán → Kích hoạt phần mềm\n' +
      'hoặc liên hệ Zalo Wecha để được cấp key.'
    );
    return false;
  }
  return true;
}
