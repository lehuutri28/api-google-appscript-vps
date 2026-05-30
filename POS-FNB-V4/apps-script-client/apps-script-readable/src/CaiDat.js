/**
 * CaiDat.gs — Quản lý Sheet "CaiDat" làm source of truth cho config quán
 *
 * Thiết kế theo memory rule `feedback_ui_logo_shop_dynamic.md`:
 *   Apps Script đọc shop_name + logo_url + license + thông tin quán từ Sheet "CaiDat".
 *   Mọi nơi cần config (header brand, dialog, báo cáo) đều đọc từ đây.
 *
 * Schema Sheet "CaiDat" (2 cột):
 *   A: Key      (LICENSE_KEY, BUSINESS_NAME, PHONE, INDUSTRY_CODE, ...)
 *   B: Value
 *
 * Wizard 4 bước → mỗi bước success → ghi cập nhật Sheet CaiDat.
 * Mở dialog wizard lần sau → đọc CaiDat → auto-fill, KHÔNG bắt nhập lại.
 */

var CAIDAT_SHEET_NAME = 'CaiDat';

/**
 * Lấy hoặc tạo Sheet CaiDat (lần đầu sau khi kích hoạt license).
 * Header: A1=Key, B1=Value. Format đẹp: bold + nền matcha.
 *
 * @returns {Sheet}
 */
function caiDat_getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(CAIDAT_SHEET_NAME);
  if (sheet) return sheet;

  // Tạo mới — đặt ở vị trí đầu tiên cho dễ tìm
  sheet = ss.insertSheet(CAIDAT_SHEET_NAME, 0);
  sheet.getRange('A1:B1').setValues([['Key', 'Value']]);
  sheet.getRange('A1:B1')
    .setFontWeight('bold')
    .setBackground('#4CAF50')
    .setFontColor('white')
    .setHorizontalAlignment('center');
  sheet.setColumnWidth(1, 220);
  sheet.setColumnWidth(2, 480);
  sheet.setFrozenRows(1);

  // Ghi note thân thiện cho khách
  sheet.getRange('A1').setNote(
    'Sheet này lưu cài đặt quán Wecha POS. KHÔNG xóa hoặc sửa tay.\n' +
    'Mọi thay đổi qua menu Wecha POS → Cài đặt.'
  );

  return sheet;
}

/**
 * Đọc giá trị 1 key từ Sheet CaiDat.
 * @param {string} key
 * @returns {string|null} value, hoặc null nếu không có
 */
function caiDat_get(key) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CAIDAT_SHEET_NAME);
  if (!sheet) return null;

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {  // skip header row 0
    if (data[i][0] === key) {
      var val = data[i][1];
      return val !== '' && val !== null && val !== undefined ? String(val) : null;
    }
  }
  return null;
}

/**
 * Đọc TẤT CẢ key/value từ Sheet CaiDat.
 * @returns {Object} { LICENSE_KEY: 'WECHA-...', BUSINESS_NAME: '...', ... }
 */
function caiDat_getAll() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CAIDAT_SHEET_NAME);
  if (!sheet) return {};

  var data = sheet.getDataRange().getValues();
  var result = {};
  for (var i = 1; i < data.length; i++) {
    var key = data[i][0];
    var val = data[i][1];
    if (key && val !== '' && val !== null && val !== undefined) {
      result[String(key)] = String(val);
    }
  }
  return result;
}

/**
 * Upsert 1 key vào Sheet CaiDat (tạo sheet nếu chưa có, ghi đè value nếu key đã tồn tại).
 * @param {string} key
 * @param {string|number} value
 */
function caiDat_set(key, value) {
  var sheet = caiDat_getOrCreateSheet();
  var lastRow = sheet.getLastRow();
  var data = lastRow >= 2 ? sheet.getRange(2, 1, lastRow - 1, 1).getValues() : [];

  // Tìm row có key trùng
  for (var i = 0; i < data.length; i++) {
    if (data[i][0] === key) {
      sheet.getRange(i + 2, 2).setValue(value);  // +2 vì offset header + 1-indexed
      return;
    }
  }

  // Chưa có → append row mới
  sheet.appendRow([key, value]);
}

/**
 * Upsert nhiều key cùng lúc (batch) — hiệu quả hơn gọi caiDat_set nhiều lần.
 * @param {Object} obj - { KEY1: value1, KEY2: value2, ... }
 */
function caiDat_setMany(obj) {
  var sheet = caiDat_getOrCreateSheet();
  Object.keys(obj).forEach(function (key) {
    caiDat_set(key, obj[key]);
  });
}

/**
 * Kiểm tra Sheet CaiDat tồn tại + có key hợp lệ chưa.
 * @returns {boolean}
 */
function caiDat_exists() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CAIDAT_SHEET_NAME);
  return sheet !== null && sheet.getLastRow() >= 2;
}

/**
 * Helper xóa 1 key khỏi Sheet CaiDat (vd reset license).
 * @param {string} key
 */
function caiDat_delete(key) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CAIDAT_SHEET_NAME);
  if (!sheet) return;
  var lastRow = sheet.getLastRow();
  var data = lastRow >= 2 ? sheet.getRange(2, 1, lastRow - 1, 1).getValues() : [];
  for (var i = 0; i < data.length; i++) {
    if (data[i][0] === key) {
      sheet.deleteRow(i + 2);
      return;
    }
  }
}
