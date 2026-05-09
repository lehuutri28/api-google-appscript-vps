/**
 * KhuyenMaiUI.gs — Apps Script wrapper gọi /v1/pos/promotions endpoints
 *
 * Module 6: Chủ quán tự quản lý khuyến mãi của quán mình.
 * Tất cả gọi với X-License-Key, không cần admin JWT.
 * KHÔNG dùng template literal — chỉ dùng string concatenation.
 */

// === LIST ===

/**
 * Lấy danh sách khuyến mãi của quán
 * @returns {Object} { data: [], total }
 */
function km_list() {
  try {
    // Đọc Sheet trực tiếp (Letri 9/5: Sheet = source of truth).
    // Backend /v1/pos/promotions chưa wire cho per-customer scope → đọc Sheet KhuyenMai.
    return sheet_getPromotions({});
  } catch (e) {
    return { error: e.message };
  }
}

// === CREATE ===

/**
 * Tạo khuyến mãi mới
 * @param {Object} kmData - { ten_km, loai, gia_tri?, value_amount?, min_order?, max_discount?,
 *                            ngay_bat_dau?, ngay_ket_thuc?, so_lan_toi_da?, kenh_ap_dung?, code? }
 * @returns {Object} KM vừa tạo
 */
function km_create(kmData) {
  try {
    if (!kmData || !kmData.ten_km) {
      return { error: 'Tên khuyến mãi không được để trống.' };
    }
    if (!kmData.loai) {
      return { error: 'Loại khuyến mãi không được để trống.' };
    }

    // Ghi Sheet KhuyenMai trực tiếp (Sheet = source of truth)
    var result = sheet_createPromotion(kmData);
    if (result && result.error) return result;

    // Sync vào sheet KhuyenMai
    if (result && result.id) {
      try {
        sheetSync_appendRow('KhuyenMai', {
          id:            result.id,
          code:          result.code,
          ten_km:        result.tenKm,
          loai:          result.loai,
          gia_tri:       result.valuePct || result.valueAmount || 0,
          min_order:     result.minOrder || 0,
          max_discount:  result.maxDiscount || 0,
          ngay_bat_dau:  result.ngayBatDau || '',
          ngay_ket_thuc: result.ngayKetThuc || '',
          trang_thai:    result.trangThai || 'active',
          created_at:    result.createdAt || new Date().toISOString()
        });
      } catch (syncErr) {
        Logger.log('SheetSync KhuyenMai error: ' + syncErr.message);
      }
    }

    return result;
  } catch (e) {
    return { error: e.message };
  }
}

// === UPDATE ===

/**
 * Cập nhật khuyến mãi
 * @param {string} id - UUID khuyến mãi
 * @param {Object} updateData - Các field cần cập nhật (partial)
 * @returns {Object} KM sau khi cập nhật
 */
function km_update(id, updateData) {
  try {
    if (!id) return { error: 'Thiếu ID khuyến mãi.' };
    if (!updateData || Object.keys(updateData).length === 0) {
      return { error: 'Không có field nào cần cập nhật.' };
    }

    var result = apiPatch('/v1/pos/promotions/' + id, updateData);

    // Update sheet KhuyenMai
    if (result && result.id) {
      try {
        sheetSync_updateRow('KhuyenMai', result.id, {
          ten_km:        result.tenKm,
          gia_tri:       result.valuePct || result.valueAmount || 0,
          min_order:     result.minOrder || 0,
          max_discount:  result.maxDiscount || 0,
          ngay_bat_dau:  result.ngayBatDau || '',
          ngay_ket_thuc: result.ngayKetThuc || '',
          trang_thai:    result.trangThai || 'active'
        });
      } catch (syncErr) {
        Logger.log('SheetSync KhuyenMai update error: ' + syncErr.message);
      }
    }

    return result;
  } catch (e) {
    return { error: e.message };
  }
}

// === DELETE ===

/**
 * Xoá (soft) khuyến mãi — đặt trạng thái EXPIRED
 * @param {string} id - UUID khuyến mãi
 * @returns {Object} { success: true }
 */
function km_delete(id) {
  try {
    if (!id) return { error: 'Thiếu ID khuyến mãi.' };
    var result = callApi('DELETE', '/v1/pos/promotions/' + id, null);

    // Update sheet KhuyenMai
    try {
      sheetSync_updateRow('KhuyenMai', id, { trang_thai: 'expired' });
    } catch (syncErr) {
      Logger.log('SheetSync KhuyenMai delete error: ' + syncErr.message);
    }

    return result;
  } catch (e) {
    return { error: e.message };
  }
}

// === APPLY ===

/**
 * Áp dụng mã KM vào đơn hàng (delegate sang POS apply-promo endpoint)
 * @param {string} orderId - UUID đơn hàng
 * @param {string} code - Mã KM
 * @returns {Object} Kết quả áp dụng KM
 */
function km_apply(orderId, code) {
  try {
    if (!orderId) return { error: 'Thiếu ID đơn hàng.' };
    if (!code) return { error: 'Thiếu mã khuyến mãi.' };
    return apiPost('/v1/pos/orders/' + orderId + '/apply-promo', { code: code });
  } catch (e) {
    return { error: e.message };
  }
}
