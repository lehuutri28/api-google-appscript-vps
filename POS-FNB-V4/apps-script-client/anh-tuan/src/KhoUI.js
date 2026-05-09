/**
 * KhoUI.gs — Apps Script wrapper gọi /v1/pos/inventory/* endpoints
 *
 * Module 4: Kho NL/BTP CRUD + Cảnh báo tồn thấp
 * Tất cả hàm có prefix kho_ để tránh conflict với module khác.
 * KHÔNG dùng template literal — chỉ dùng string concatenation.
 */

// === LIST ===

/**
 * Lấy toàn bộ NL + BTP từ backend
 * @param {string} [branchId] - UUID chi nhánh (tuỳ chọn)
 * @returns {Object} { nl: [], btp: [], total, low_stock_count, out_of_stock_count, total_value }
 */
function kho_list(branchId) {
  try {
    // Backend không có root /v1/pos/inventory — tự gộp NL + BTP
    var params = {};
    if (branchId) params.branchId = branchId;
    var nl = [];
    var btp = [];
    try { nl = apiGet('/v1/pos/inventory/nguyen-lieu', params) || []; } catch (e1) {}
    try { btp = apiGet('/v1/pos/inventory/btp', params) || []; } catch (e2) {}
    var totalValue = 0, lowCount = 0, outCount = 0;
    nl.concat(btp).forEach(function(it) {
      var ton = Number(it.ton_kho || it.tonKho || 0);
      var nguong = Number(it.ton_toi_thieu || it.tonToiThieu || 0);
      totalValue += ton * Number(it.don_gia_tb || it.donGiaTb || it.gia_thanh || 0);
      if (ton <= 0) outCount++;
      else if (ton <= nguong) lowCount++;
    });
    return {
      nl: nl,
      btp: btp,
      total: nl.length + btp.length,
      total_value: totalValue,
      low_stock_count: lowCount,
      out_of_stock_count: outCount
    };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Danh sách NVL theo chi nhánh
 * @param {string} [branchId]
 * @returns {Array}
 */
function kho_listNL(branchId) {
  try {
    var params = {};
    if (branchId) params.branchId = branchId;
    return apiGet('/v1/pos/inventory/nguyen-lieu', params);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Danh sách BTP theo chi nhánh
 * @param {string} [branchId]
 * @returns {Array}
 */
function kho_listBTP(branchId) {
  try {
    var params = {};
    if (branchId) params.branchId = branchId;
    return apiGet('/v1/pos/inventory/btp', params);
  } catch (e) {
    return { error: e.message };
  }
}

// === CREATE ===

/**
 * Tạo nguyên liệu mới trong danh mục
 * @param {Object} nlData - { ten, don_vi, nguong_canh_bao?, ghi_chu? }
 * @returns {Object} Nguyên liệu vừa tạo
 */
function kho_createNL(nlData) {
  try {
    if (!nlData || !nlData.ten) {
      return { error: 'Tên nguyên liệu không được để trống.' };
    }
    if (!nlData.don_vi) {
      return { error: 'Đơn vị tính không được để trống.' };
    }
    var result = apiPost('/v1/pos/inventory/items', nlData);
    // Sync vào sheet KhoNguyenLieu
    if (result && result.id) {
      try {
        sheetSync_appendRow('KhoNguyenLieu', {
          id:              result.id,
          code:            result.code,
          ten:             result.ten,
          don_vi:          result.don_vi,
          ton_kho:         result.tonKho || 0,
          ton_toi_thieu:   result.tonToiThieu || 0,
          don_gia_tb:      result.donGiaTb || 0,
          ghi_chu:         result.ghi_chu || '',
          created_at:      result.createdAt || new Date().toISOString()
        });
      } catch (syncErr) {
        Logger.log('SheetSync KhoNguyenLieu error: ' + syncErr.message);
      }
    }
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Tạo bán thành phẩm mới
 * @param {Object} btpData - { ten, don_vi?, nguong_canh_bao?, ghi_chu? }
 * @returns {Object} BTP vừa tạo
 */
function kho_createBTP(btpData) {
  try {
    if (!btpData || !btpData.ten) {
      return { error: 'Tên BTP không được để trống.' };
    }
    return apiPost('/v1/pos/inventory/btp-items', btpData);
  } catch (e) {
    return { error: e.message };
  }
}

// === NHẬP KHO ===

/**
 * Nhập kho nguyên liệu
 * @param {Object} importData - { nguyenLieuId, soLuong, donGia, nhaCungCap?, branchId?, walletId?, ghiChu? }
 * @returns {Object} { success } hoặc { error }
 */
function kho_nhap(importData) {
  try {
    if (!importData.nguyenLieuId) return { error: 'Thiếu ID nguyên liệu.' };
    if (!importData.soLuong || importData.soLuong <= 0) return { error: 'Số lượng nhập phải > 0.' };
    if (importData.donGia === undefined || importData.donGia < 0) return { error: 'Đơn giá không hợp lệ.' };

    var result = apiPost('/v1/pos/inventory/import', importData);

    // Sync vào sheet NhapKho
    try {
      sheetSync_appendRow('NhapKho', {
        ngay:           new Date().toISOString().slice(0, 10),
        nguyen_lieu_id: importData.nguyenLieuId,
        so_luong:       importData.soLuong,
        don_gia:        importData.donGia,
        nha_cung_cap:   importData.nhaCungCap || '',
        ghi_chu:        importData.ghiChu || '',
        created_at:     new Date().toISOString()
      });
    } catch (syncErr) {
      Logger.log('SheetSync NhapKho error: ' + syncErr.message);
    }

    // Cập nhật tồn trong sheet KhoNguyenLieu
    try {
      var nlData = apiGet('/v1/pos/inventory/nguyen-lieu', {});
      if (nlData && Array.isArray(nlData)) {
        var nl = null;
        for (var i = 0; i < nlData.length; i++) {
          if (nlData[i].id === importData.nguyenLieuId) { nl = nlData[i]; break; }
        }
        if (nl) {
          sheetSync_updateRow('KhoNguyenLieu', nl.id, { ton_kho: nl.tonKho, don_gia_tb: nl.donGiaTb });
        }
      }
    } catch (refreshErr) {
      Logger.log('Refresh KhoNguyenLieu error: ' + refreshErr.message);
    }

    return { success: true };
  } catch (e) {
    return { error: e.message };
  }
}

// === XUẤT KHO ===

/**
 * Xuất kho thủ công (hao hụt, hỏng, kiểm kho)
 * @param {Object} exportData - { itemId, itemType, soLuong, lyDo?, branchId?, ghiChu? }
 * @returns {Object} { success } hoặc { error }
 */
function kho_xuat(exportData) {
  try {
    if (!exportData.itemId) return { error: 'Thiếu ID nguyên liệu/BTP.' };
    if (!exportData.soLuong || exportData.soLuong <= 0) return { error: 'Số lượng xuất phải > 0.' };

    var result = apiPost('/v1/pos/inventory/export', exportData);

    // Sync vào sheet XuatKho
    try {
      sheetSync_appendRow('XuatKho', {
        ngay:      new Date().toISOString().slice(0, 10),
        item_id:   exportData.itemId,
        item_type: exportData.itemType || 'nguyen_lieu',
        so_luong:  exportData.soLuong,
        ly_do:     exportData.lyDo || 'hao_hut',
        ghi_chu:   exportData.ghiChu || '',
        created_at: new Date().toISOString()
      });
    } catch (syncErr) {
      Logger.log('SheetSync XuatKho error: ' + syncErr.message);
    }

    return { success: true };
  } catch (e) {
    return { error: e.message };
  }
}

// === CẢNH BÁO TỒN THẤP ===

/**
 * Lấy danh sách NL/BTP có tồn thấp hơn ngưỡng cảnh báo
 * @param {string} [branchId]
 * @returns {Object} { nguyenLieu: [], btp: [] }
 */
function kho_alertLowStock(branchId) {
  try {
    var params = {};
    if (branchId) params.branchId = branchId;
    // Backend route: GET /v1/pos/inventory/alerts (không phải /alerts/low-stock)
    var alerts = apiGet('/v1/pos/inventory/alerts', params) || {};
    // Normalize shape về { nguyenLieu: [], btp: [] } cho frontend
    return {
      nguyenLieu: alerts.nguyenLieu || alerts.nl || [],
      btp:        alerts.btp || []
    };
  } catch (e) {
    return { error: e.message };
  }
}

// === LOG KHO ===

/**
 * Lịch sử thay đổi tồn kho của 1 item
 * @param {string} itemId - UUID nguyên liệu hoặc BTP
 * @param {number} [days=30]
 * @returns {Array}
 */
function kho_getLog(itemId, days) {
  try {
    if (!itemId) return { error: 'Thiếu itemId.' };
    var params = {};
    if (days) params.days = days;
    return apiGet('/v1/pos/inventory/log/' + itemId, params);
  } catch (e) {
    return { error: e.message };
  }
}
