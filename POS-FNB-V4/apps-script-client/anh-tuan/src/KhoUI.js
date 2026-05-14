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
  // Đọc Sheet trực tiếp (Sheet = source of truth)
  return sheet_getInventory(branchId);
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
    // Backend hiện chưa có endpoint create NL — ghi Sheet KhoNguyenLieu trực tiếp
    var r = _openSheetForReading_();
    if (r && !r.error) {
      var sh = r.ss.getSheetByName('KhoNguyenLieu');
      if (sh) {
        var newId = nlData.id || ('NL' + Date.now().toString().slice(-8));
        sh.appendRow([
          newId,
          nlData.ten,
          nlData.don_vi,
          Number(nlData.ton_kho) || 0,
          Number(nlData.gia_nhap_tb) || 0,
          Number(nlData.nguong_canh_bao) || 0,
          nlData.branch_id || '',
          new Date().toISOString()
        ]);
        return { success: true, id: newId, ten: nlData.ten };
      }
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

/**
 * Pha chế BTP — gọi backend produce endpoint (logic ẨN VPS: trừ NL theo công thức + cộng tồn BTP).
 * @param {string} btpId
 * @param {number} soMe - Số mẻ pha (1+)
 * @returns {Object} { success, da_san_xuat, chi_phi, warnings }
 */
function kho_produceBTP(btpId, soMe) {
  try {
    if (!btpId) return { error: 'Thiếu BTP ID' };
    var soMeNum = Number(soMe) || 1;
    return apiPost('/v1/pos/inventory/btp/' + encodeURIComponent(btpId) + '/produce', { so_me: soMeNum });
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
  // M-17.80: Ghi THẲNG sheet (đúng pattern stateless 80/20 — Apps Script viết sheet, KHÔNG đụng backend)
  try {
    if (!importData.nguyenLieuId) return { error: 'Thiếu ID nguyên liệu.' };
    if (!importData.soLuong || importData.soLuong <= 0) return { error: 'Số lượng nhập phải > 0.' };
    if (importData.donGia === undefined || importData.donGia < 0) return { error: 'Đơn giá không hợp lệ.' };

    var lock = LockService.getDocumentLock();
    if (!lock.tryLock(10000)) return { error: 'Lock timeout — thử lại' };

    try {
      var ss = SpreadsheetApp.getActive();
      var nlId    = String(importData.nguyenLieuId);
      var soLuong = Number(importData.soLuong);
      var donGia  = Number(importData.donGia) || 0;
      var nccId   = String(importData.nhaCungCapId || '');
      var nccTen  = String(importData.nhaCungCap || '');
      var ghiChu  = String(importData.ghiChu || '');
      var thanhTien = soLuong * donGia;
      var now = new Date();

      // 1. Lookup NL hiện tại trong KhoNguyenLieu (NL hoặc BTP)
      var shKho = ss.getSheetByName('KhoNguyenLieu');
      var shBTP = ss.getSheetByName('KhoBTP');
      var sourceSheet = null;
      var rowIdx = -1;
      var tonCu = 0, giaCu = 0, tenNL = '', donVi = '';

      if (shKho) {
        var dKho = shKho.getDataRange().getValues();
        var cKho = _buildColMap_(dKho[0] || []);
        var iId  = _col_(cKho, ['Mã', 'id'], 0);
        var iTen = _col_(cKho, ['Tên', 'name'], 1);
        var iDV  = _col_(cKho, ['Đơn vị', 'don_vi'], 2);
        var iTon = _col_(cKho, ['Tồn hiện tại', 'ton_kho'], 3);
        var iGia = _col_(cKho, ['Giá nhập TB (đ)', 'gia_nhap_tb'], 4);
        for (var i = 1; i < dKho.length; i++) {
          if (String(dKho[i][iId]) === nlId) {
            sourceSheet = shKho;
            rowIdx = i;
            tenNL = String(dKho[i][iTen] || '');
            donVi = String(dKho[i][iDV] || '');
            tonCu = Number(dKho[i][iTon]) || 0;
            giaCu = Number(dKho[i][iGia]) || 0;
            break;
          }
        }
      }
      // Tìm trong BTP nếu chưa thấy
      if (rowIdx < 0 && shBTP) {
        var dBTP2 = shBTP.getDataRange().getValues();
        var cBTP2 = _buildColMap_(dBTP2[0] || []);
        var iBId  = _col_(cBTP2, ['Mã bán thành phẩm', 'btp_id'], 1);
        var iBTen = _col_(cBTP2, ['Tên', 'name'], 2);
        var iBDV  = _col_(cBTP2, ['Đơn vị', 'don_vi'], 3);
        var iBTon = _col_(cBTP2, ['Tồn hiện tại', 'ton_kho'], 4);
        var iBGia = _col_(cBTP2, ['Giá thành (đ)', 'gia_thanh'], 5);
        for (var j = 1; j < dBTP2.length; j++) {
          if (String(dBTP2[j][iBId]) === nlId) {
            sourceSheet = shBTP;
            rowIdx = j;
            tenNL = String(dBTP2[j][iBTen] || '');
            donVi = String(dBTP2[j][iBDV] || '');
            tonCu = Number(dBTP2[j][iBTon]) || 0;
            giaCu = Number(dBTP2[j][iBGia]) || 0;
            break;
          }
        }
      }
      if (!sourceSheet) {
        lock.releaseLock();
        return { error: 'Không tìm thấy NL/BTP có mã ' + nlId };
      }

      // 2. Ghi NhapKho
      var shNhap = ss.getSheetByName('NhapKho');
      if (!shNhap) {
        shNhap = ss.insertSheet('NhapKho');
        shNhap.getRange(1, 1, 1, 12).setValues([['Mã', 'Ngày', 'Loại', 'Mã hàng', 'Tên', 'Số lượng', 'Đơn giá (đ)', 'Thành tiền (đ)', 'Mã chi nhánh', 'Ghi chú', 'Người tạo', 'Mã nhà cung cấp']]);
        shNhap.setFrozenRows(1);
        SpreadsheetApp.flush();
      }
      var dNhap0 = shNhap.getDataRange().getValues();
      var headersNhap = dNhap0[0];
      var maxN = 0;
      for (var k = 1; k < dNhap0.length; k++) {
        var m = /^NK(\d+)$/.exec(String(dNhap0[k][0] || ''));
        if (m) { var n = parseInt(m[1], 10); if (n > maxN) maxN = n; }
      }
      var nhapId = 'NK' + ('000' + (maxN + 1)).slice(-4);
      var loaiHang = sourceSheet === shBTP ? 'BTP' : 'NL';
      var rmNhap = {
        'Mã': nhapId, 'id': nhapId,
        'Ngày': now, 'ngay': now.toISOString(),
        'Loại': loaiHang, 'loai': loaiHang,
        'Mã hàng': nlId, 'item_id': nlId,
        'Tên': tenNL, 'ten': tenNL,
        'Số lượng': soLuong, 'so_luong': soLuong,
        'Đơn giá (đ)': donGia, 'don_gia': donGia,
        'Thành tiền (đ)': thanhTien, 'thanh_tien': thanhTien,
        'Mã chi nhánh': '', 'branch_id': '',
        'Ghi chú': ghiChu, 'ghi_chu': ghiChu,
        'Người tạo': (Session.getActiveUser().getEmail() || 'POS'), 'created_by': '',
        'Mã nhà cung cấp': nccId, 'supplier_id': nccId
      };
      var rowNhap = headersNhap.map(function(h) { return rmNhap[String(h).trim()] != null ? rmNhap[String(h).trim()] : ''; });
      shNhap.appendRow(rowNhap);

      // 3. Update tồn + giá TB (weighted average) trong KhoNguyenLieu/KhoBTP
      var tonMoi = tonCu + soLuong;
      var giaTBMoi = tonMoi > 0
        ? Math.round((giaCu * tonCu + donGia * soLuong) / tonMoi)
        : donGia;

      // Lookup lại cột index (vì sourceSheet đã xác định)
      var dSrc = sourceSheet.getDataRange().getValues();
      var cSrc = _buildColMap_(dSrc[0] || []);
      var iSrcTon, iSrcGia, iSrcUp;
      if (sourceSheet === shKho) {
        iSrcTon = _col_(cSrc, ['Tồn hiện tại', 'ton_kho'], 3);
        iSrcGia = _col_(cSrc, ['Giá nhập TB (đ)', 'gia_nhap_tb'], 4);
        iSrcUp  = _col_(cSrc, ['Ngày cập nhật', 'updated_at'], -1);
      } else {
        iSrcTon = _col_(cSrc, ['Tồn hiện tại', 'ton_kho'], 4);
        iSrcGia = _col_(cSrc, ['Giá thành (đ)', 'gia_thanh'], 5);
        iSrcUp  = _col_(cSrc, ['Ngày cập nhật', 'updated_at'], -1);
      }
      sourceSheet.getRange(rowIdx + 1, iSrcTon + 1).setValue(tonMoi);
      sourceSheet.getRange(rowIdx + 1, iSrcGia + 1).setValue(giaTBMoi);
      if (iSrcUp >= 0) sourceSheet.getRange(rowIdx + 1, iSrcUp + 1).setValue(now.toISOString());

      lock.releaseLock();
      return {
        success: true,
        id: nhapId,
        ten: tenNL,
        ton_moi: tonMoi,
        gia_nhap_tb_moi: giaTBMoi
      };
    } catch (eIn) {
      try { lock.releaseLock(); } catch (eL) { /* noop */ }
      return { error: 'kho_nhap inner: ' + eIn.message };
    }
  } catch (e) {
    return { error: 'kho_nhap: ' + e.message };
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
  return sheet_alertLowStock(branchId);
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

// === M-18.5: Lịch sử nhập/xuất kho — đọc thẳng sheet (Hướng C stateless) ===

/**
 * Đọc sheet NhapKho → list phiếu nhập gần nhất (sắp xếp mới nhất trước).
 * @param {number} [limit=50] - Max 200
 * @returns {Object} { items: [{id, ngay, loai, ma_hang, ten, so_luong, don_gia, thanh_tien, ncc_id, ghi_chu}] }
 */
function sheet_listNhapKho(limit) {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('NhapKho');
    if (!sh) return { items: [] };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [] };
    var col = _buildColMap_(data[0]);
    var iId    = _col_(col, ['Mã', 'id'], 0);
    var iNgay  = _col_(col, ['Ngày', 'ngay'], 1);
    var iLoai  = _col_(col, ['Loại', 'loai'], 2);
    var iMa    = _col_(col, ['Mã hàng', 'item_id'], 3);
    var iTen   = _col_(col, ['Tên', 'ten'], 4);
    var iSL    = _col_(col, ['Số lượng', 'so_luong'], 5);
    var iDG    = _col_(col, ['Đơn giá (đ)', 'don_gia'], 6);
    var iTT    = _col_(col, ['Thành tiền (đ)', 'thanh_tien'], 7);
    var iNcc   = _col_(col, ['Mã nhà cung cấp', 'supplier_id'], -1);
    var iGhiChu = _col_(col, ['Ghi chú', 'ghi_chu'], -1);
    var lim = Math.min(Math.max(parseInt(limit) || 50, 1), 200);
    var items = [];
    for (var i = data.length - 1; i >= 1 && items.length < lim; i--) {
      if (!data[i][iId]) continue;
      items.push({
        id:         String(data[i][iId]),
        ngay:       data[i][iNgay] instanceof Date ? data[i][iNgay].toISOString() : String(data[i][iNgay] || ''),
        loai:       String(data[i][iLoai] || ''),
        ma_hang:    String(data[i][iMa] || ''),
        ten:        String(data[i][iTen] || ''),
        so_luong:   Number(data[i][iSL]) || 0,
        don_gia:    Number(data[i][iDG]) || 0,
        thanh_tien: Number(data[i][iTT]) || 0,
        ncc_id:     iNcc >= 0 ? String(data[i][iNcc] || '') : '',
        ghi_chu:    iGhiChu >= 0 ? String(data[i][iGhiChu] || '') : ''
      });
    }
    return { items: items };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}

/**
 * Đọc sheet XuatKho tương tự NhapKho.
 * @param {number} [limit=50]
 * @returns {Object} { items: [...] }
 */
function sheet_listXuatKho(limit) {
  try {
    var ss = SpreadsheetApp.getActive();
    var sh = ss.getSheetByName('XuatKho');
    if (!sh) return { items: [] };
    var data = sh.getDataRange().getValues();
    if (data.length < 2) return { items: [] };
    var col = _buildColMap_(data[0]);
    var iId    = _col_(col, ['Mã', 'id'], 0);
    var iNgay  = _col_(col, ['Ngày', 'ngay'], 1);
    var iMa    = _col_(col, ['Mã hàng', 'item_id'], 2);
    var iLoai  = _col_(col, ['Loại', 'item_type', 'loai'], 3);
    var iSL    = _col_(col, ['Số lượng', 'so_luong'], 4);
    var iLyDo  = _col_(col, ['Lý do', 'ly_do'], 5);
    var iGhiChu = _col_(col, ['Ghi chú', 'ghi_chu'], -1);
    var lim = Math.min(Math.max(parseInt(limit) || 50, 1), 200);
    var items = [];
    for (var i = data.length - 1; i >= 1 && items.length < lim; i--) {
      if (!data[i][iId] && !data[i][iMa]) continue;
      items.push({
        id:       String(data[i][iId] || ''),
        ngay:     data[i][iNgay] instanceof Date ? data[i][iNgay].toISOString() : String(data[i][iNgay] || ''),
        ma_hang:  String(data[i][iMa] || ''),
        loai:     String(data[i][iLoai] || ''),
        so_luong: Number(data[i][iSL]) || 0,
        ly_do:    String(data[i][iLyDo] || ''),
        ghi_chu:  iGhiChu >= 0 ? String(data[i][iGhiChu] || '') : ''
      });
    }
    return { items: items };
  } catch (e) {
    return { error: e.message, items: [] };
  }
}
