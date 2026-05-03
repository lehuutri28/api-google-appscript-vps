/**
 * KhoiTao.gs — Tự tạo TOÀN BỘ sheet khởi tạo cho quán Wecha POS.
 *
 * Idempotent guarantees (Letri yêu cầu 2026-05-03):
 *   1. Sheet đã tồn tại → KHÔNG tạo lại, KHÔNG xoá data
 *   2. Header thiếu cột → thêm cột mới (KHÔNG xoá cột thừa)
 *   3. Seed data → check uniqueColumn → chỉ insert row CHƯA có
 *   4. Chạy lại nhiều lần → kết quả như nhau, KHÔNG ghi đè
 *
 * Gọi sau Bước 3 Wizard (chọn ngành) — Letri yêu cầu khởi tạo sớm
 * để khi vào Bước 4 / Dashboard, các sheet đã sẵn sàng.
 */

/**
 * Schema 8 sheet khởi tạo + seed data mẫu.
 * Thứ tự property quyết định thứ tự tab hiển thị trong Spreadsheet.
 */
var SHEET_SCHEMAS = {
  Menu: {
    headers: ['SKU', 'Tên món', 'Nhóm', 'Giá bán (đ)', 'Đơn vị', 'Hoạt động', 'Mô tả'],
    columnWidths: [110, 240, 130, 110, 80, 90, 220],
    uniqueColumn: 0,  // SKU
    seedRows: [
      ['M001', 'Trà sữa trân châu', 'Trà sữa', 30000, 'Ly', true, 'Món chủ đạo, công thức gốc'],
      ['M002', 'Cà phê sữa đá',     'Cà phê', 25000, 'Ly', true, 'Cà phê rang xay tươi'],
      ['M003', 'Trà đào cam sả',    'Trà',    35000, 'Ly', true, 'Mát lạnh giải nhiệt'],
      ['M004', 'Bánh mì thịt',      'Đồ ăn',  20000, 'Cái', true, 'Pate + chả + dưa leo'],
      ['M005', 'Sữa chua đá',       'Tráng miệng', 15000, 'Hũ', true, 'Sữa chua nhà làm']
    ]
  },

  KhachHang: {
    headers: ['Mã KH', 'Họ tên', 'SĐT', 'Email', 'Hạng', 'Điểm tích luỹ', 'Sinh nhật', 'Ghi chú'],
    columnWidths: [110, 200, 130, 200, 90, 110, 110, 200],
    uniqueColumn: 0,  // Mã KH
    seedRows: []  // Khách thật do POS tự tạo, không seed mẫu
  },

  ThuChi: {
    headers: ['Ngày', 'Loại', 'Hạng mục', 'Số tiền (đ)', 'Phương thức', 'Người thực hiện', 'Ghi chú', 'Chứng từ'],
    columnWidths: [100, 80, 180, 120, 110, 130, 220, 120],
    uniqueColumn: -1,  // Không có unique column (mỗi giao dịch độc lập)
    seedRows: []
  },

  Kho: {
    headers: ['Mã NVL', 'Tên NVL', 'Đơn vị', 'Tồn hiện tại', 'Tồn min (cảnh báo)', 'Giá nhập gần nhất', 'NCC', 'Ghi chú'],
    columnWidths: [110, 220, 80, 110, 130, 130, 150, 200],
    uniqueColumn: 0,  // Mã NVL
    seedRows: [
      ['NVL001', 'Trà ô long', 'kg', 0, 1, 0, '', 'Nguyên liệu chính trà sữa'],
      ['NVL002', 'Sữa đặc',    'lon', 0, 5, 0, '', 'Pha trà sữa, cà phê'],
      ['NVL003', 'Trân châu',  'kg', 0, 2, 0, '', 'Topping mặc định']
    ]
  },

  KhuyenMai: {
    headers: ['Mã KM', 'Tên chương trình', 'Loại', 'Giá trị', 'Min đơn (đ)', 'Hạn dùng', 'Hoạt động', 'Lượt dùng'],
    columnWidths: [110, 220, 90, 100, 110, 110, 90, 100],
    uniqueColumn: 0,  // Mã KM
    seedRows: [
      ['KM001', 'Khai trương -10%', 'percent', 10, 50000,  '', true, 0],
      ['KM002', 'Mua 5 tặng 1',     'combo',   1,  150000, '', true, 0]
    ]
  },

  DonHang: {
    headers: ['Mã đơn', 'Ngày giờ', 'Khách', 'Bàn/Phòng', 'Tổng tiền (đ)', 'Giảm', 'Thanh toán', 'Trạng thái', 'Nhân viên'],
    columnWidths: [120, 140, 180, 100, 120, 90, 110, 110, 130],
    uniqueColumn: 0,  // Mã đơn
    seedRows: []
  },

  BaoCao: {
    headers: ['Ngày', 'Doanh thu', 'Số đơn', 'KH mới', 'Chi phí', 'Lợi nhuận', 'Ghi chú'],
    columnWidths: [100, 130, 90, 90, 130, 130, 220],
    uniqueColumn: 0,  // Ngày
    seedRows: []
  },

  NhanVien: {
    headers: ['Mã NV', 'Họ tên', 'Vị trí', 'SĐT', 'Lương cơ bản', 'Ngày vào làm', 'Hoạt động', 'Ghi chú'],
    columnWidths: [110, 200, 130, 130, 130, 120, 90, 200],
    uniqueColumn: 0,  // Mã NV
    seedRows: []
  }
};

// =====================================================================
// PUBLIC API
// =====================================================================

/**
 * Tạo TOÀN BỘ sheet khởi tạo + seed mặc định.
 * Gọi sau Bước 3 Wizard (chọn ngành) hoặc menu Cài đặt → Khởi tạo lại sheet.
 *
 * Idempotent: chạy nhiều lần kết quả như nhau, KHÔNG ghi đè data đã có.
 *
 * @returns {Object} { success, created: [], existed: [], inserted_seed: N, message }
 */
function khoiTao_initAllSheets() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var report = {
      created: [],
      existed_kept: [],
      headers_extended: [],
      inserted_seed: 0,
      skipped_seed_existed: []
    };

    Object.keys(SHEET_SCHEMAS).forEach(function (sheetName) {
      var schema = SHEET_SCHEMAS[sheetName];
      var sheet = ss.getSheetByName(sheetName);

      if (!sheet) {
        // === Tạo sheet mới ===
        sheet = ss.insertSheet(sheetName);
        _writeHeaders(sheet, schema);
        report.created.push(sheetName);
      } else {
        // === Sheet đã có — giữ nguyên data, chỉ verify header ===
        report.existed_kept.push(sheetName);
        var added = _ensureHeaders(sheet, schema);
        if (added > 0) report.headers_extended.push(sheetName + ' (+' + added + ' cột)');
      }

      // === Seed data idempotent ===
      if (schema.seedRows && schema.seedRows.length > 0) {
        var inserted = _seedDataIdempotent(sheet, schema);
        report.inserted_seed += inserted;
        if (inserted === 0 && schema.seedRows.length > 0) {
          report.skipped_seed_existed.push(sheetName);
        }
      }
    });

    return {
      success: true,
      message: '✅ Đã khởi tạo ' + report.created.length + ' sheet mới, giữ ' +
               report.existed_kept.length + ' sheet cũ. Insert ' + report.inserted_seed + ' row seed.',
      report: report
    };
  } catch (e) {
    return { success: false, message: 'Lỗi khởi tạo sheet: ' + e.message };
  }
}

/**
 * Wrapper Letri gọi từ menu (chạy lại bất kỳ lúc nào — an toàn).
 */
function moKhoiTaoLaiSheet() {
  var result = khoiTao_initAllSheets();
  SpreadsheetApp.getUi().alert(
    result.success ? '✅ Khởi tạo sheet' : '❌ Lỗi',
    result.message + '\n\n' +
    'Đã tạo: ' + (result.report ? result.report.created.join(', ') || '(không có)' : '') + '\n' +
    'Đã giữ nguyên: ' + (result.report ? result.report.existed_kept.join(', ') || '(không có)' : '') + '\n' +
    'Header mở rộng: ' + (result.report ? result.report.headers_extended.join(', ') || '(không có)' : ''),
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

// =====================================================================
// INTERNAL HELPERS
// =====================================================================

/**
 * Ghi header lần đầu + format đẹp (matcha green).
 */
function _writeHeaders(sheet, schema) {
  var headers = schema.headers;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Format header: bold + nền matcha + chữ trắng
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#4CAF50')
    .setFontColor('white')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  // Set độ rộng cột
  if (schema.columnWidths) {
    schema.columnWidths.forEach(function (w, i) {
      sheet.setColumnWidth(i + 1, w);
    });
  }

  sheet.setFrozenRows(1);

  // Xoá row mặc định nếu chỉ có 1 row trống dưới header
  var maxRows = sheet.getMaxRows();
  if (maxRows > 100) {
    sheet.deleteRows(101, maxRows - 100);
  }
}

/**
 * Verify header — nếu thiếu cột so với schema thì THÊM (không xoá cột thừa user đã thêm).
 * @returns {number} số cột đã thêm mới
 */
function _ensureHeaders(sheet, schema) {
  var existing = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var headers = schema.headers;
  var added = 0;

  headers.forEach(function (h) {
    if (existing.indexOf(h) < 0) {
      // Cột thiếu → append vào cuối
      var newCol = sheet.getLastColumn() + 1;
      sheet.getRange(1, newCol)
        .setValue(h)
        .setFontWeight('bold')
        .setBackground('#4CAF50')
        .setFontColor('white')
        .setHorizontalAlignment('center');
      added++;
    }
  });

  return added;
}

/**
 * Insert seed data BỎ QUA row đã tồn tại (theo uniqueColumn).
 * Rà từng dòng — chỉ thêm row có key chưa có trong sheet.
 *
 * @returns {number} số row mới đã insert
 */
function _seedDataIdempotent(sheet, schema) {
  var seedRows = schema.seedRows || [];
  if (seedRows.length === 0) return 0;

  var uCol = schema.uniqueColumn;
  if (uCol === undefined || uCol < 0) {
    // Không có unique column → KHÔNG seed lại (tránh duplicate)
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) return 0;  // đã có data → bỏ qua
    sheet.getRange(2, 1, seedRows.length, seedRows[0].length).setValues(seedRows);
    return seedRows.length;
  }

  // Lấy danh sách key đã có
  var lastRow = sheet.getLastRow();
  var existingKeys = [];
  if (lastRow >= 2) {
    var keyValues = sheet.getRange(2, uCol + 1, lastRow - 1, 1).getValues();
    keyValues.forEach(function (row) {
      if (row[0] !== '' && row[0] !== null) existingKeys.push(String(row[0]));
    });
  }

  // Filter row mới
  var newRows = seedRows.filter(function (r) {
    return existingKeys.indexOf(String(r[uCol])) < 0;
  });

  if (newRows.length === 0) return 0;

  // Append vào cuối — KHÔNG đè
  var startRow = lastRow + 1;
  sheet.getRange(startRow, 1, newRows.length, newRows[0].length).setValues(newRows);
  return newRows.length;
}
