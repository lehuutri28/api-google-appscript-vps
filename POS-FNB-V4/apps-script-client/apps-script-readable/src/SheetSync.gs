/**
 * SheetSync.gs — Helper đồng bộ dữ liệu vào Google Sheets (idempotent, audit trail).
 *
 * Nguyên tắc:
 *   1. KHÔNG xoá row thật — chỉ đánh dấu is_deleted=true
 *   2. Idempotent: gọi 2 lần cùng input → kết quả như nhau
 *   3. Map key → column dựa vào SHEET_SCHEMAS từ KhoiTao.gs (toàn cục)
 *   4. uniqueColumn từ schema dùng làm khoá tìm/tránh trùng
 *
 * Public API:
 *   sheetSync_appendRow(sheetName, rowObject)   → append idempotent
 *   sheetSync_updateRow(sheetName, uniqueValue, rowObject) → update tại chỗ
 *   sheetSync_deleteRow(sheetName, uniqueValue) → soft delete (is_deleted=true)
 *   sheetSync_findByKey(sheetName, columnName, value) → Object | null
 */

// ─── Helpers nội bộ ──────────────────────────────────────────────────────────

/**
 * Lấy sheet theo tên. Throw nếu không tồn tại.
 * @param {string} sheetName
 * @returns {GoogleAppsScript.Spreadsheet.Sheet}
 */
function _ss_getSheet_(sheetName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('SheetSync: Sheet "' + sheetName + '" chua ton tai. Chay khoiTao_initAllSheets() truoc.');
  }
  return sheet;
}

/**
 * Đọc header row 1 (mảng string, lowercase trim).
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @returns {string[]}
 */
function _ss_getHeaders_(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) return [];
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function(h) {
    return String(h).trim();
  });
}

/**
 * Map rowObject (key=columnName) → array values theo thứ tự headers.
 * Field không có trong headers thì bỏ qua (safe).
 * Field undefined → giữ giá trị '' (blank).
 *
 * @param {Object} rowObject
 * @param {string[]} headers
 * @returns {Array}
 */
function _ss_mapRowToArray_(rowObject, headers) {
  return headers.map(function(h) {
    var val = rowObject[h];
    if (val === undefined || val === null) return '';
    if (val instanceof Date) return val.toISOString();
    return val;
  });
}

/**
 * Lấy index cột unique từ schema (0-based). Return -1 nếu không có.
 * @param {string} sheetName
 * @returns {number}
 */
function _ss_getUniqueColIdx_(sheetName) {
  var schema = SHEET_SCHEMAS[sheetName];
  if (!schema) return -1;
  return (schema.uniqueColumn !== undefined) ? schema.uniqueColumn : -1;
}

/**
 * Đọc toàn bộ data rows (bỏ row 1 header) dưới dạng array of arrays.
 * Return [] nếu sheet trống.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @returns {Array[][]}
 */
function _ss_getAllDataRows_(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var lastCol = sheet.getLastColumn();
  return sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
}

/**
 * Tìm row number (1-based) chứa giá trị uniqueValue tại cột uniqueColIdx (0-based).
 * Return 0 nếu không tìm thấy hoặc row đã bị soft-delete.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {string[]} headers
 * @param {number} uniqueColIdx - 0-based
 * @param {*} uniqueValue
 * @param {boolean} [includeDeleted=false] - nếu true thì kể cả row is_deleted=true
 * @returns {number} 1-based row number, 0 = không tìm thấy
 */
function _ss_findRowNum_(sheet, headers, uniqueColIdx, uniqueValue, includeDeleted) {
  if (uniqueColIdx < 0) return 0;
  var rows = _ss_getAllDataRows_(sheet);
  var deletedIdx = headers.indexOf('is_deleted');
  var uvStr = String(uniqueValue).trim();

  for (var i = 0; i < rows.length; i++) {
    var cellVal = String(rows[i][uniqueColIdx]).trim();
    if (cellVal === uvStr) {
      // Kiểm tra is_deleted nếu không includeDeleted
      if (!includeDeleted && deletedIdx >= 0) {
        var delVal = rows[i][deletedIdx];
        if (delVal === true || delVal === 'true' || delVal === 1) {
          continue; // row đã bị xoá mềm → bỏ qua
        }
      }
      return i + 2; // +2 vì row 1 là header
    }
  }
  return 0;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Append 1 row vào sheet (idempotent theo uniqueColumn).
 * Nếu uniqueColumn tồn tại và giá trị đã có trong sheet → bỏ qua (không thêm trùng).
 * Nếu chưa có → append row mới.
 *
 * @param {string} sheetName - Tên sheet (phải có trong SHEET_SCHEMAS)
 * @param {Object} rowObject - { column_name: value, ... }
 * @returns {{ action: 'appended'|'skipped', rowNum: number }}
 */
function sheetSync_appendRow(sheetName, rowObject) {
  try {
    var sheet = _ss_getSheet_(sheetName);
    var headers = _ss_getHeaders_(sheet);
    var uniqueColIdx = _ss_getUniqueColIdx_(sheetName);

    // Kiểm tra trùng theo uniqueColumn
    if (uniqueColIdx >= 0 && uniqueColIdx < headers.length) {
      var uniqueKey = headers[uniqueColIdx];
      var uniqueVal = rowObject[uniqueKey];
      if (uniqueVal !== undefined && uniqueVal !== null && uniqueVal !== '') {
        var existingRow = _ss_findRowNum_(sheet, headers, uniqueColIdx, uniqueVal, false);
        if (existingRow > 0) {
          return { action: 'skipped', rowNum: existingRow };
        }
      }
    }

    // Thêm timestamp nếu headers có created_at
    if (headers.indexOf('created_at') >= 0 && !rowObject['created_at']) {
      rowObject['created_at'] = new Date().toISOString();
    }

    var rowArray = _ss_mapRowToArray_(rowObject, headers);
    var newRowNum = sheet.getLastRow() + 1;
    sheet.getRange(newRowNum, 1, 1, headers.length).setValues([rowArray]);

    return { action: 'appended', rowNum: newRowNum };
  } catch (e) {
    Logger.log('sheetSync_appendRow ERROR [' + sheetName + ']: ' + e.message);
    throw e;
  }
}

/**
 * Cập nhật row tìm được theo uniqueValue.
 * Chỉ ghi đè các field có trong rowObject (partial update).
 * Nếu không tìm thấy → tự động append (upsert).
 *
 * @param {string} sheetName
 * @param {*} uniqueValue - Giá trị unique column để tìm row
 * @param {Object} rowObject - { column_name: value, ... }
 * @returns {{ action: 'updated'|'inserted', rowNum: number }}
 */
function sheetSync_updateRow(sheetName, uniqueValue, rowObject) {
  try {
    var sheet = _ss_getSheet_(sheetName);
    var headers = _ss_getHeaders_(sheet);
    var uniqueColIdx = _ss_getUniqueColIdx_(sheetName);

    if (uniqueColIdx < 0) {
      // Không có unique column → fallback append
      return sheetSync_appendRow(sheetName, rowObject);
    }

    var rowNum = _ss_findRowNum_(sheet, headers, uniqueColIdx, uniqueValue, false);
    if (rowNum === 0) {
      // Không tìm thấy → append mới
      return sheetSync_appendRow(sheetName, rowObject);
    }

    // Đọc row hiện tại để merge
    var existingRange = sheet.getRange(rowNum, 1, 1, headers.length);
    var existingValues = existingRange.getValues()[0];

    // Merge: chỉ cập nhật field có trong rowObject
    headers.forEach(function(h, idx) {
      if (rowObject[h] !== undefined) {
        var val = rowObject[h];
        if (val === null) {
          existingValues[idx] = '';
        } else if (val instanceof Date) {
          existingValues[idx] = val.toISOString();
        } else {
          existingValues[idx] = val;
        }
      }
    });

    // Tự cập nhật updated_at nếu có
    var updatedAtIdx = headers.indexOf('updated_at');
    if (updatedAtIdx >= 0) {
      existingValues[updatedAtIdx] = new Date().toISOString();
    }

    existingRange.setValues([existingValues]);
    return { action: 'updated', rowNum: rowNum };
  } catch (e) {
    Logger.log('sheetSync_updateRow ERROR [' + sheetName + ']: ' + e.message);
    throw e;
  }
}

/**
 * Soft delete: đánh dấu is_deleted=true thay vì xoá row thật.
 * Nếu sheet không có cột is_deleted → thêm cột ngay (idempotent).
 * Nếu không tìm thấy uniqueValue → return { action: 'not_found' }.
 *
 * @param {string} sheetName
 * @param {*} uniqueValue
 * @returns {{ action: 'deleted'|'not_found', rowNum: number }}
 */
function sheetSync_deleteRow(sheetName, uniqueValue) {
  try {
    var sheet = _ss_getSheet_(sheetName);
    var headers = _ss_getHeaders_(sheet);
    var uniqueColIdx = _ss_getUniqueColIdx_(sheetName);

    if (uniqueColIdx < 0) {
      Logger.log('sheetSync_deleteRow: Sheet ' + sheetName + ' khong co uniqueColumn. Bo qua.');
      return { action: 'not_found', rowNum: 0 };
    }

    var rowNum = _ss_findRowNum_(sheet, headers, uniqueColIdx, uniqueValue, false);
    if (rowNum === 0) {
      return { action: 'not_found', rowNum: 0 };
    }

    // Đảm bảo cột is_deleted tồn tại
    var deletedIdx = headers.indexOf('is_deleted');
    if (deletedIdx < 0) {
      // Thêm cột is_deleted ở cuối
      var newCol = sheet.getLastColumn() + 1;
      sheet.getRange(1, newCol).setValue('is_deleted')
        .setFontWeight('bold')
        .setBackground('#4CAF50')
        .setFontColor('white');
      headers.push('is_deleted');
      deletedIdx = headers.length - 1;
    }

    // Đặt is_deleted=true + deleted_at nếu có
    sheet.getRange(rowNum, deletedIdx + 1).setValue(true);

    var deletedAtIdx = headers.indexOf('deleted_at');
    if (deletedAtIdx >= 0) {
      sheet.getRange(rowNum, deletedAtIdx + 1).setValue(new Date().toISOString());
    }

    return { action: 'deleted', rowNum: rowNum };
  } catch (e) {
    Logger.log('sheetSync_deleteRow ERROR [' + sheetName + ']: ' + e.message);
    throw e;
  }
}

/**
 * Tìm 1 row theo cột + giá trị bất kỳ (không nhất thiết phải là uniqueColumn).
 * Return Object (key=columnName) hoặc null nếu không tìm thấy.
 * Bỏ qua row is_deleted=true.
 *
 * @param {string} sheetName
 * @param {string} columnName - Tên cột cần tìm
 * @param {*} value - Giá trị cần match (so sánh string)
 * @returns {Object|null}
 */
function sheetSync_findByKey(sheetName, columnName, value) {
  try {
    var sheet = _ss_getSheet_(sheetName);
    var headers = _ss_getHeaders_(sheet);
    var colIdx = headers.indexOf(columnName);
    if (colIdx < 0) {
      Logger.log('sheetSync_findByKey: Cot "' + columnName + '" khong ton tai trong sheet ' + sheetName);
      return null;
    }

    var rows = _ss_getAllDataRows_(sheet);
    var deletedIdx = headers.indexOf('is_deleted');
    var valStr = String(value).trim();

    for (var i = 0; i < rows.length; i++) {
      // Bỏ row đã xoá mềm
      if (deletedIdx >= 0) {
        var delVal = rows[i][deletedIdx];
        if (delVal === true || delVal === 'true' || delVal === 1) continue;
      }

      if (String(rows[i][colIdx]).trim() === valStr) {
        // Map thành object key=header, value=cell
        var obj = {};
        headers.forEach(function(h, idx) {
          obj[h] = rows[i][idx];
        });
        return obj;
      }
    }
    return null;
  } catch (e) {
    Logger.log('sheetSync_findByKey ERROR [' + sheetName + ']: ' + e.message);
    return null;
  }
}
