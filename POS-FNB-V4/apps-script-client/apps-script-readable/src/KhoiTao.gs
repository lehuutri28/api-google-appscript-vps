/**
 * KhoiTao.gs — Tự tạo 29 SHEETS chuẩn cho quán Wecha POS.
 *
 * Schema chuẩn copy từ POS-FNB legacy (script-google-cham-cong-tang-hoc-vien/POS-FNB).
 *
 * Idempotent guarantees (Letri yêu cầu 2026-05-03):
 *   1. Sheet đã tồn tại → KHÔNG tạo lại, KHÔNG xoá data
 *   2. Header thiếu cột → thêm cột mới (KHÔNG xoá cột thừa)
 *   3. Seed data → check uniqueColumn → chỉ insert row CHƯA có
 *   4. Chạy lại nhiều lần → kết quả như nhau, KHÔNG ghi đè
 *
 * Gọi sau Bước 3 Wizard (chọn ngành) hoặc menu "Khởi tạo lại sheet".
 */

// =====================================================================
// SCHEMA 29 SHEETS (đồng bộ POS-FNB legacy)
// =====================================================================
//
// Mỗi schema có:
//   headers:       array tên cột
//   uniqueColumn:  index cột (0-based) dùng làm key idempotent. -1 = không có.
//   seedRows:      array row mẫu (optional)
//   columnWidths:  optional, default 120

var SHEET_SCHEMAS = {
  // === RBAC + nhân viên ===
  NguoiDung: {
    headers: ['id', 'username', 'password_hash', 'full_name', 'role_id',
              'branch_id', 'phone', 'email', 'status', 'created_at'],
    uniqueColumn: 0
  },
  ChucVu: {
    headers: ['id', 'role_code', 'role_name', 'description'],
    uniqueColumn: 1,
    seedRows: [
      ['R001', 'OWNER',    'Chủ quán',           'Toàn quyền'],
      ['R002', 'MANAGER',  'Quản lý',            'Quản lý chi nhánh + báo cáo'],
      ['R003', 'CASHIER',  'Thu ngân',           'Tạo đơn + thanh toán'],
      ['R004', 'BARISTA',  'Pha chế',            'Xem đơn + báo món xong'],
      ['R005', 'WAREHOUSE','Thủ kho',            'Nhập/xuất/kiểm kho'],
      ['R006', 'ACCOUNTANT','Kế toán',           'Thu chi + báo cáo thuế']
    ]
  },
  Quyen: {
    headers: ['id', 'code', 'name', 'module'],
    uniqueColumn: 1
  },
  QuyenChucVu: {
    headers: ['id', 'role_id', 'permission_code'],
    uniqueColumn: -1
  },
  QuyenCaNhan: {
    headers: ['id', 'user_id', 'permission_code', 'granted'],
    uniqueColumn: -1
  },
  Sessions: {
    headers: ['token', 'user_id', 'username', 'role_id', 'branch_id', 'created_at', 'expires_at'],
    uniqueColumn: 0
  },

  // === Chi nhánh + danh mục ===
  ChiNhanh: {
    headers: ['id', 'branch_name', 'address', 'phone', 'is_active', 'created_at'],
    uniqueColumn: 0
  },
  DanhMuc: {
    headers: ['id', 'name', 'icon', 'sort_order', 'is_active'],
    uniqueColumn: 0,
    seedRows: [
      ['C001', 'Trà sữa',     '🧋', 1, true],
      ['C002', 'Cà phê',      '☕', 2, true],
      ['C003', 'Trà',         '🍵', 3, true],
      ['C004', 'Đồ ăn nhẹ',   '🥪', 4, true],
      ['C005', 'Tráng miệng', '🍰', 5, true],
      ['C006', 'Topping',     '🟤', 6, true]
    ]
  },

  // === Menu + công thức + cost ===
  Menu: {
    headers: ['id', 'name', 'category_id', 'price', 'cost', 'unit',
              'image_url', 'is_active', 'description', 'created_at'],
    uniqueColumn: 0,
    seedRows: [
      ['M001', 'Trà sữa trân châu', 'C001', 30000, 0, 'Ly', '', true, 'Món chủ đạo, công thức gốc', new Date().toISOString()],
      ['M002', 'Cà phê sữa đá',     'C002', 25000, 0, 'Ly', '', true, 'Cà phê rang xay tươi',       new Date().toISOString()],
      ['M003', 'Trà đào cam sả',    'C003', 35000, 0, 'Ly', '', true, 'Mát lạnh giải nhiệt',        new Date().toISOString()],
      ['M004', 'Bánh mì thịt',      'C004', 20000, 0, 'Cái',  '', true, 'Pate + chả + dưa leo',       new Date().toISOString()],
      ['M005', 'Sữa chua đá',       'C005', 15000, 0, 'Hũ',  '', true, 'Sữa chua nhà làm',           new Date().toISOString()]
    ]
  },
  CongThucBTP: {
    headers: ['id', 'btp_id', 'nl_id', 'so_luong', 'don_vi'],
    uniqueColumn: -1
  },
  CongThucMon: {
    headers: ['id', 'menu_id', 'loai', 'ingredient_id', 'so_luong', 'don_vi'],
    uniqueColumn: -1
  },
  CostCache: {
    headers: ['menu_id', 'menu_name', 'cost', 'has_error', 'updated_at'],
    uniqueColumn: 0
  },

  // === Kho ===
  KhoNguyenLieu: {
    headers: ['id', 'ten', 'don_vi', 'ton_kho', 'gia_nhap_tb',
              'nguong_canh_bao', 'branch_id', 'updated_at'],
    uniqueColumn: 0,
    seedRows: [
      ['NL001', 'Trà ô long',  'kg',  0, 0, 1, '', new Date().toISOString()],
      ['NL002', 'Sữa đặc',     'lon', 0, 0, 5, '', new Date().toISOString()],
      ['NL003', 'Trân châu',   'kg',  0, 0, 2, '', new Date().toISOString()],
      ['NL004', 'Đường nâu',   'kg',  0, 0, 3, '', new Date().toISOString()],
      ['NL005', 'Cà phê hạt',  'kg',  0, 0, 1, '', new Date().toISOString()]
    ]
  },
  KhoBTP: {
    headers: ['id', 'btp_id', 'ten', 'don_vi', 'ton_kho', 'gia_thanh',
              'branch_id', 'updated_at'],
    uniqueColumn: 0
  },
  NhapKho: {
    headers: ['id', 'ngay', 'loai', 'item_id', 'ten', 'so_luong',
              'don_gia', 'thanh_tien', 'branch_id', 'ghi_chu', 'created_by', 'supplier_id'],
    uniqueColumn: 0
  },
  XuatKho: {
    headers: ['id', 'ngay', 'loai', 'item_id', 'ten', 'so_luong',
              'branch_id', 'ly_do', 'created_by'],
    uniqueColumn: 0
  },
  LogKho: {
    headers: ['id', 'ngay', 'item_id', 'loai', 'ten', 'ton_truoc',
              'so_luong', 'ton_sau', 'ly_do', 'branch_id', 'created_by'],
    uniqueColumn: 0
  },
  NhaCungCap: {
    headers: ['id', 'supplier_id', 'name', 'phone', 'email',
              'id_nguyenlieu', 'branch_id', 'created_at', 'ghi_chu'],
    uniqueColumn: 1
  },
  DieuChuyenKho: {
    headers: ['id', 'ngay', 'tu_cn', 'den_cn', 'trang_thai',
              'ghi_chu', 'created_by', 'approved_by', 'created_at'],
    uniqueColumn: 0
  },
  CTDieuChuyen: {
    headers: ['id', 'dc_id', 'loai', 'item_id', 'ten', 'so_luong', 'don_vi'],
    uniqueColumn: -1
  },

  // === Đơn hàng ===
  DonHang: {
    headers: ['id', 'order_id', 'branch_id', 'customer_id', 'user_id',
              'subtotal', 'discount', 'tax', 'total', 'payment_method',
              'status', 'promo_id', 'points_used', 'note', 'channel', 'created_at'],
    uniqueColumn: 1  // order_id
  },
  ChiTietDon: {
    headers: ['id', 'order_id', 'branch_id', 'menu_id', 'menu_name', 'price',
              'cost', 'quantity', 'subtotal', 'status', 'note', 'created_at'],
    uniqueColumn: 0
  },
  ThanhToan: {
    headers: ['id', 'order_id', 'phuong_thuc', 'so_tien', 'ngay', 'ghi_chu', 'branch_id'],
    uniqueColumn: 0
  },

  // === Khách hàng + KM + điểm ===
  KhachHang: {
    headers: ['id', 'name', 'phone', 'email', 'points', 'total_spent',
              'hang', 'branch_id', 'created_at', 'ghi_chu'],
    uniqueColumn: 2  // phone (chống trùng SĐT)
  },
  KhuyenMai: {
    headers: ['id', 'ten_km', 'loai', 'gia_tri', 'min_order', 'max_discount',
              'is_active', 'ngay_bat_dau', 'ngay_ket_thuc', 'description',
              'so_lan_toi_da', 'da_su_dung', 'trang_thai', 'branch_id',
              'kenh_ap_dung', 'dieu_kien'],
    uniqueColumn: 0,
    seedRows: [
      ['KM001', 'Khai trương -10%', 'percent', 10, 50000,  10000, true, '', '', 'Giảm 10% tất cả món', 100, 0, 'active', '', 'all', ''],
      ['KM002', 'Mua 5 tặng 1',     'combo',   1,  150000, 0,     true, '', '', 'Combo 5+1',          50,  0, 'active', '', 'all', '']
    ]
  },
  LogDiem: {
    headers: ['id', 'customer_id', 'loai', 'diem', 'ly_do', 'order_id', 'ngay'],
    uniqueColumn: 0
  },

  // === Tài chính ===
  ThuChi: {
    headers: ['id', 'ngay', 'loai', 'danh_muc', 'mo_ta', 'so_tien',
              'phuong_thuc', 'branch_id', 'created_by', 'created_at'],
    uniqueColumn: 0
  },

  // === Cài đặt cấu hình + giá theo chi nhánh ===
  CaiDatCN: {
    headers: ['branch_id', 'branch_name', 'receipt_header', 'receipt_footer',
              'printer_type', 'tax_enabled', 'point_enabled'],
    uniqueColumn: 0
  },
  GiaBanCN: {
    headers: ['id', 'menu_id', 'branch_id', 'price', 'is_active'],
    uniqueColumn: 0
  },

  // === Cấu hình thuế động (TT 40 / NĐ 141) ===
  CauHinhThue: {
    headers: ['key', 'value', 'label', 'mo_ta', 'is_active', 'updated_at'],
    uniqueColumn: 0,
    seedRows: [
      ['THRESHOLD_TAX_FREE',     500000000,    'Ngưỡng miễn thuế', 'Doanh thu < 500tr/năm: miễn thuế hộ kinh doanh', true, new Date().toISOString()],
      ['THRESHOLD_E_INVOICE',    1000000000,   'Ngưỡng HĐĐT',      'Doanh thu > 1 tỷ: bắt buộc hoá đơn điện tử',      true, new Date().toISOString()],
      ['VAT_RATE',               0.05,         'Tỷ lệ VAT',         'F&B: 5% (TT 40 nhóm III)',                         true, new Date().toISOString()],
      ['TNCN_PERCENT',           0.02,         'Tỷ lệ TNCN',        'TNCN khoán 2%',                                    true, new Date().toISOString()]
    ]
  },
  MocCanhBaoThue: {
    headers: ['moc_id', 'nguong_min', 'nguong_max', 'ten', 'mau', 'icon',
              'mo_ta', 'ke_khai', 'ke_khai_chu_ky', 'hddt', 'so_sach', 'phat',
              'is_active', 'updated_at'],
    uniqueColumn: 0,
    seedRows: [
      ['MOC1', 0,           500000000,    'An toàn',     'green',  '✅', 'Dưới 500tr/năm — miễn thuế',         'Không cần', '-',     'Không', 'Không',    'Không', true, new Date().toISOString()],
      ['MOC2', 500000000,   1000000000,   'Có thuế',     'yellow', '⚠️', '500tr-1 tỷ — kê khai 5% VAT + 2% TNCN','Bắt buộc',  'Quý',   'Không', 'Đơn giản', 'Có',    true, new Date().toISOString()],
      ['MOC3', 1000000000,  3000000000,   'Bắt buộc HĐĐT','orange', '🔶', '1 tỷ-3 tỷ — bắt buộc hoá đơn điện tử','Bắt buộc',  'Tháng', 'Có',    'Đầy đủ',   'Cao',   true, new Date().toISOString()],
      ['MOC4', 3000000000,  null,         'PP chi phí',  'red',    '🔴', 'Trên 3 tỷ — chuyển phương pháp chi phí','Bắt buộc',  'Tháng', 'Có',    'Sổ kép',   'Rất cao', true, new Date().toISOString()]
    ]
  }
};

// =====================================================================
// PUBLIC API
// =====================================================================

/**
 * Tạo TOÀN BỘ 29 sheet chuẩn (idempotent).
 * Gọi sau Bước 3 Wizard (chọn ngành) hoặc menu Khởi tạo lại sheet.
 *
 * @returns {Object} { success, message, report }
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
        sheet = ss.insertSheet(sheetName);
        _writeHeaders(sheet, schema);
        report.created.push(sheetName);
      } else {
        report.existed_kept.push(sheetName);
        var added = _ensureHeaders(sheet, schema);
        if (added > 0) report.headers_extended.push(sheetName + ' (+' + added + ' cột)');
      }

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
      message: '✅ ' + report.created.length + ' sheet mới + giữ ' +
               report.existed_kept.length + ' sheet cũ + ' + report.inserted_seed + ' row seed.',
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
  var ui = SpreadsheetApp.getUi();
  ui.alert(
    result.success ? '✅ Khởi tạo sheet' : '❌ Lỗi',
    result.message + '\n\n' +
    'Tạo mới (' + result.report.created.length + '): ' + (result.report.created.join(', ') || '(không)') + '\n\n' +
    'Giữ nguyên (' + result.report.existed_kept.length + '): ' + (result.report.existed_kept.join(', ') || '(không)') + '\n\n' +
    'Header mở rộng: ' + (result.report.headers_extended.join(', ') || '(không)'),
    ui.ButtonSet.OK
  );
}

// =====================================================================
// INTERNAL HELPERS
// =====================================================================

function _writeHeaders(sheet, schema) {
  var headers = schema.headers;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#4CAF50')
    .setFontColor('white')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  // Default column width 120 (override nếu schema có columnWidths)
  var widths = schema.columnWidths || headers.map(function () { return 120; });
  widths.forEach(function (w, i) {
    sheet.setColumnWidth(i + 1, w);
  });

  sheet.setFrozenRows(1);

  // Cleanup excess rows (limit 100 cho sheet trống)
  var maxRows = sheet.getMaxRows();
  if (maxRows > 100) sheet.deleteRows(101, maxRows - 100);
}

function _ensureHeaders(sheet, schema) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    // Sheet trống chưa có header → ghi luôn
    _writeHeaders(sheet, schema);
    return schema.headers.length;
  }
  var existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var headers = schema.headers;
  var added = 0;

  headers.forEach(function (h) {
    if (existing.indexOf(h) < 0) {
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

function _seedDataIdempotent(sheet, schema) {
  var seedRows = schema.seedRows || [];
  if (seedRows.length === 0) return 0;

  var uCol = schema.uniqueColumn;
  if (uCol === undefined || uCol < 0) {
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) return 0;
    sheet.getRange(2, 1, seedRows.length, seedRows[0].length).setValues(seedRows);
    return seedRows.length;
  }

  var lastRow = sheet.getLastRow();
  var existingKeys = [];
  if (lastRow >= 2) {
    var keyValues = sheet.getRange(2, uCol + 1, lastRow - 1, 1).getValues();
    keyValues.forEach(function (row) {
      if (row[0] !== '' && row[0] !== null) existingKeys.push(String(row[0]));
    });
  }

  var newRows = seedRows.filter(function (r) {
    return existingKeys.indexOf(String(r[uCol])) < 0;
  });

  if (newRows.length === 0) return 0;

  var startRow = lastRow + 1;
  sheet.getRange(startRow, 1, newRows.length, newRows[0].length).setValues(newRows);
  return newRows.length;
}
