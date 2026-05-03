/**
 * SheetSync.gs — Helper đồng bộ dữ liệu vào Google Sheets (idempotent, audit trail).
 *
 * Nguyên tắc:
 *   1. KHÔNG xoá row thật — chỉ đánh dấu is_deleted=true
 *   2. Idempotent: gọi 2 lần cùng input → kết quả như nhau
 *   3. Map key → column dựa vào SHEET_SCHEMAS.keys[] từ KhoiTao.gs
 *      Header row 1 là tiếng Việt; code nội bộ dùng English key (schema.keys[i])
 *   4. uniqueKey (English) → vị trí cột = schema.keys.indexOf(uniqueKey)
 *
 * BACKWARD COMPAT:
 *   Caller truyền rowObject với English key (vd: { id: 'X', phone: '09...' })
 *   SheetSync map sang column index qua schema.keys — KHÔNG cần biết header tiếng Việt.
 *
 * Public API:
 *   sheetSync_appendRow(sheetName, rowObject)            → append idempotent
 *   sheetSync_updateRow(sheetName, uniqueValue, rowObject) → update / upsert
 *   sheetSync_deleteRow(sheetName, uniqueValue)          → soft delete (is_deleted=true)
 *   sheetSync_findByKey(sheetName, keyName, value)       → Object (English keys) | null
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
 * Lấy schema từ SHEET_SCHEMAS. Throw nếu không tồn tại hoặc thiếu keys[].
 * @param {string} sheetName
 * @returns {{ headers: string[], keys: string[], uniqueColumn: number, uniqueKey: string }}
 */
function _ss_getSchema_(sheetName) {
  var schema = SHEET_SCHEMAS[sheetName];
  if (!schema) {
    throw new Error('SheetSync: Khong tim thay schema cho sheet "' + sheetName + '".');
  }
  if (!schema.keys || schema.keys.length === 0) {
    throw new Error('SheetSync: Schema "' + sheetName + '" thieu keys[]. Kiem tra KhoiTao.gs.');
  }
  return schema;
}

/**
 * Map rowObject (English key) → array values theo thứ tự schema.keys.
 * Field không có trong keys → bỏ qua.
 * Field undefined / null → ''.
 *
 * @param {Object} rowObject
 * @param {string[]} keys  - schema.keys
 * @returns {Array}
 */
function _ss_mapRowToArray_(rowObject, keys) {
  return keys.map(function (k) {
    var val = rowObject[k];
    if (val === undefined || val === null) return '';
    if (val instanceof Date) return val.toISOString();
    return val;
  });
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
 * Tìm row number (1-based) chứa giá trị uniqueValue tại cột colIdx (0-based).
 * Bỏ qua row is_deleted = true (trừ khi includeDeleted = true).
 * Return 0 nếu không tìm thấy.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {string[]} keys         - schema.keys (để tìm vị trí is_deleted)
 * @param {number}   colIdx       - 0-based, vị trí cột unique trong sheet
 * @param {*}        uniqueValue
 * @param {boolean}  [includeDeleted=false]
 * @returns {number} 1-based row number, 0 = không tìm thấy
 */
function _ss_findRowNum_(sheet, keys, colIdx, uniqueValue, includeDeleted) {
  if (colIdx < 0) return 0;
  var rows = _ss_getAllDataRows_(sheet);
  // is_deleted index (vị trí cột trong sheet = vị trí trong keys)
  var deletedIdx = keys.indexOf('is_deleted');
  var uvStr = String(uniqueValue).trim();

  for (var i = 0; i < rows.length; i++) {
    var cellVal = String(rows[i][colIdx]).trim();
    if (cellVal === uvStr) {
      if (!includeDeleted && deletedIdx >= 0) {
        var delVal = rows[i][deletedIdx];
        if (delVal === true || delVal === 'true' || delVal === 1) continue;
      }
      return i + 2; // +2 vì row 1 là header
    }
  }
  return 0;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Append 1 row vào sheet (idempotent theo schema.uniqueKey).
 *
 * @param {string} sheetName
 * @param {Object} rowObject  - { english_key: value, ... }
 * @returns {{ action: 'appended'|'skipped', rowNum: number }}
 */
function sheetSync_appendRow(sheetName, rowObject) {
  try {
    var sheet  = _ss_getSheet_(sheetName);
    var schema = _ss_getSchema_(sheetName);
    var keys   = schema.keys;

    // Kiểm tra trùng theo uniqueKey
    var uKey    = schema.uniqueKey;
    var uColIdx = (uKey && uKey !== '') ? keys.indexOf(uKey) : schema.uniqueColumn;

    if (uColIdx >= 0 && uKey && rowObject[uKey] !== undefined && rowObject[uKey] !== '') {
      var existingRow = _ss_findRowNum_(sheet, keys, uColIdx, rowObject[uKey], false);
      if (existingRow > 0) {
        return { action: 'skipped', rowNum: existingRow };
      }
    }

    // Tự điền created_at nếu chưa có
    if (keys.indexOf('created_at') >= 0 && !rowObject['created_at']) {
      rowObject['created_at'] = new Date().toISOString();
    }

    var rowArray  = _ss_mapRowToArray_(rowObject, keys);
    var newRowNum = sheet.getLastRow() + 1;
    sheet.getRange(newRowNum, 1, 1, keys.length).setValues([rowArray]);

    return { action: 'appended', rowNum: newRowNum };
  } catch (e) {
    Logger.log('sheetSync_appendRow ERROR [' + sheetName + ']: ' + e.message);
    throw e;
  }
}

/**
 * Cập nhật row tìm được theo uniqueValue (partial update, merge).
 * Nếu không tìm thấy → tự động append (upsert).
 *
 * @param {string} sheetName
 * @param {*}      uniqueValue  - Giá trị của uniqueKey để tìm row
 * @param {Object} rowObject    - { english_key: value, ... }
 * @returns {{ action: 'updated'|'inserted', rowNum: number }}
 */
function sheetSync_updateRow(sheetName, uniqueValue, rowObject) {
  try {
    var sheet  = _ss_getSheet_(sheetName);
    var schema = _ss_getSchema_(sheetName);
    var keys   = schema.keys;

    var uKey    = schema.uniqueKey;
    var uColIdx = (uKey && uKey !== '') ? keys.indexOf(uKey) : schema.uniqueColumn;

    if (uColIdx < 0) {
      // Không có unique column → fallback append
      return sheetSync_appendRow(sheetName, rowObject);
    }

    var rowNum = _ss_findRowNum_(sheet, keys, uColIdx, uniqueValue, false);
    if (rowNum === 0) {
      return sheetSync_appendRow(sheetName, rowObject);
    }

    // Đọc row hiện tại → merge partial update
    var existingRange  = sheet.getRange(rowNum, 1, 1, keys.length);
    var existingValues = existingRange.getValues()[0];

    keys.forEach(function (k, idx) {
      if (rowObject[k] !== undefined) {
        var val = rowObject[k];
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
    var updatedAtIdx = keys.indexOf('updated_at');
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
 * Nếu schema.keys không có 'is_deleted' → thêm cột "Đã xoá" vào sheet + keys runtime.
 * Nếu không tìm thấy uniqueValue → return { action: 'not_found' }.
 *
 * @param {string} sheetName
 * @param {*}      uniqueValue
 * @returns {{ action: 'deleted'|'not_found', rowNum: number }}
 */
function sheetSync_deleteRow(sheetName, uniqueValue) {
  try {
    var sheet  = _ss_getSheet_(sheetName);
    var schema = _ss_getSchema_(sheetName);
    var keys   = schema.keys;  // mảng runtime (có thể push thêm)

    var uKey    = schema.uniqueKey;
    var uColIdx = (uKey && uKey !== '') ? keys.indexOf(uKey) : schema.uniqueColumn;

    if (uColIdx < 0) {
      Logger.log('sheetSync_deleteRow: Sheet ' + sheetName + ' khong co uniqueColumn. Bo qua.');
      return { action: 'not_found', rowNum: 0 };
    }

    var rowNum = _ss_findRowNum_(sheet, keys, uColIdx, uniqueValue, false);
    if (rowNum === 0) {
      return { action: 'not_found', rowNum: 0 };
    }

    // Đảm bảo cột is_deleted tồn tại trong sheet
    var deletedIdx = keys.indexOf('is_deleted');
    if (deletedIdx < 0) {
      var newCol = sheet.getLastColumn() + 1;
      sheet.getRange(1, newCol)
        .setValue('Đã xoá')
        .setFontWeight('bold')
        .setBackground('#4CAF50')
        .setFontColor('white');
      // Thêm vào runtime keys để các lần gọi tiếp theo trong cùng session biết
      keys.push('is_deleted');
      deletedIdx = keys.length - 1;
    }

    sheet.getRange(rowNum, deletedIdx + 1).setValue(true);

    // Ghi deleted_at nếu key tồn tại
    var deletedAtIdx = keys.indexOf('deleted_at');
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
 * Tìm 1 row theo English key + giá trị bất kỳ.
 * Return Object { english_key: value } hoặc null nếu không tìm thấy.
 * Bỏ qua row is_deleted=true.
 *
 * @param {string} sheetName
 * @param {string} keyName  - English key (vd: 'phone', 'order_id')
 * @param {*}      value
 * @returns {Object|null}
 */
function sheetSync_findByKey(sheetName, keyName, value) {
  try {
    var sheet  = _ss_getSheet_(sheetName);
    var schema = _ss_getSchema_(sheetName);
    var keys   = schema.keys;

    var colIdx = keys.indexOf(keyName);
    if (colIdx < 0) {
      Logger.log('sheetSync_findByKey: Key "' + keyName + '" khong ton tai trong schema ' + sheetName);
      return null;
    }

    var rows       = _ss_getAllDataRows_(sheet);
    var deletedIdx = keys.indexOf('is_deleted');
    var valStr     = String(value).trim();

    for (var i = 0; i < rows.length; i++) {
      // Bỏ row đã xoá mềm
      if (deletedIdx >= 0) {
        var delVal = rows[i][deletedIdx];
        if (delVal === true || delVal === 'true' || delVal === 1) continue;
      }

      if (String(rows[i][colIdx]).trim() === valStr) {
        // Trả về object với English key (backward compat với caller)
        var obj = {};
        keys.forEach(function (k, idx) {
          obj[k] = rows[i][idx];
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
