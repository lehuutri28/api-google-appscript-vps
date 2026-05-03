/**
 * PosUI.gs — Wrapper gọi /v1/pos/* endpoints
 *
 * Mỗi function là 1 handler được gọi từ HTML qua google.script.run
 * Logic tính tiền, tính thuế, tồn kho đều ở backend.
 * Client chỉ gửi input → nhận kết quả → render.
 */

// === MENU ===

/**
 * Lấy danh sách món theo chi nhánh + filter
 * @param {Object} params - { branch_id, category_id, search, page, limit }
 * @returns {Object} { items: [], categories: [], total }
 */
function pos_getMenu(params) {
  try {
    var branchId = params.branch_id || getActiveBranch();
    if (!branchId) {
      return { error: 'Chưa chọn chi nhánh. Vào Cài đặt → Chọn chi nhánh.' };
    }
    return apiGet('/v1/pos/menu', {
      branch_id:   branchId,
      category_id: params.category_id || null,
      search:      params.search || null,
      page:        params.page || 1,
      limit:       params.limit || 50
    });
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy options của 1 món (đường, đá, topping, size...)
 * @param {string} menuItemId
 * @returns {Array} [{ group_code, group_name, group_type, required, choices }]
 */
function pos_getMenuOptions(menuItemId) {
  try {
    return apiGet('/v1/pos/menu/' + menuItemId + '/options');
  } catch (e) {
    return { error: e.message };
  }
}

// === ORDERS ===

/**
 * Tạo đơn hàng mới
 * @param {Object} orderData - { branch_id, items, promotion_codes, note, phuong_thuc_thanh_toan, wallet_id }
 *   items: [{ menu_item_id, qty, options: [{ choice_id, value_text }] }]
 * @returns {Object} { order_id, total, discount, final_total, items, gifts }
 */
function pos_createOrder(orderData) {
  try {
    if (!orderData.items || orderData.items.length === 0) {
      return { error: 'Giỏ hàng trống. Thêm món trước khi thanh toán.' };
    }
    orderData.branch_id = orderData.branch_id || getActiveBranch();
    return apiPost('/v1/pos/orders', orderData);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Kiểm tra & áp dụng mã khuyến mãi
 * @param {string} orderId
 * @param {string} promoCode
 * @returns {Object} { discount, final_total, promo_name, gifts }
 */
function pos_applyPromo(orderId, promoCode) {
  try {
    return apiPost('/v1/pos/orders/' + orderId + '/apply-promo', {
      promo_code: promoCode
    });
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Thanh toán đơn hàng (chuyển trạng thái → hoan_thanh)
 * @param {string} orderId
 * @param {Object} paymentData - { wallet_id, so_tien_nhan, ghi_chu }
 * @returns {Object} { success, tien_thua, invoice_url }
 */
function pos_checkout(orderId, paymentData) {
  try {
    return apiPost('/v1/pos/orders/' + orderId + '/checkout', paymentData);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Huỷ đơn hàng
 * @param {string} orderId
 * @param {string} lyDo
 * @returns {Object} { success }
 */
function pos_cancelOrder(orderId, lyDo) {
  try {
    return apiPatch('/v1/pos/orders/' + orderId + '/cancel', { ly_do: lyDo });
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy lịch sử đơn hàng hôm nay
 * @param {Object} params - { branch_id, from, to, status, page }
 * @returns {Object} { orders: [], total, tong_tien }
 */
function pos_getOrders(params) {
  try {
    params = params || {};
    params.branch_id = params.branch_id || getActiveBranch();
    // Mặc định lấy đơn hôm nay
    if (!params.from) {
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      params.from = today.toISOString();
    }
    return apiGet('/v1/pos/orders', params);
  } catch (e) {
    return { error: e.message };
  }
}

// === KHÁCH HÀNG VIP ===

/**
 * Tìm khách VIP theo SĐT (khi nhập SĐT lúc thanh toán)
 * @param {string} sdt
 * @returns {Object|null} { id, ten, hang_vip, diem, uu_dai_hien_tai }
 */
function pos_findCustomer(sdt) {
  try {
    return apiGet('/v1/pos/customers/lookup', { sdt: sdt });
  } catch (e) {
    if (e.code === 404) return null;
    return { error: e.message };
  }
}

// === IN HOÁ ĐƠN ===

/**
 * Lấy dữ liệu để render bill (trả HTML string hoặc data)
 * @param {string} orderId
 * @returns {Object} bill data để render
 */
function pos_getBillData(orderId) {
  try {
    return apiGet('/v1/pos/orders/' + orderId + '/bill');
  } catch (e) {
    return { error: e.message };
  }
}

// === BÁOCÁO NHANH (POS dashboard) ===

/**
 * Lấy tóm tắt doanh thu hôm nay cho header POS
 * @returns {Object} { tong_don, tong_tien, so_don_hoan_thanh, so_don_huy }
 */
function pos_getTodaySummary() {
  try {
    var branchId = getActiveBranch();
    return apiGet('/v1/pos/dashboard/today', { branch_id: branchId });
  } catch (e) {
    // Endpoint dashboard/today chưa code (Phase 2) → trả empty thay vì throw
    // để KHÔNG hiện lỗi "Không tìm thấy dữ liệu" trên POS dashboard
    return {
      tong_don: 0,
      tong_tien: 0,
      so_don_hoan_thanh: 0,
      so_don_huy: 0,
      doanh_thu: 0,
      _placeholder: true
    };
  }
}

/**
 * Lấy danh sách ví / tài khoản tài chính cho POS thanh toán.
 * @returns {Array} list wallet — empty nếu chưa setup
 */
function fin_getWallets() {
  try {
    return apiGet('/v1/finance/wallets');
  } catch (e) {
    // Endpoint yêu cầu admin JWT, Apps Script chỉ có license key → 401
    // Trả empty array để POS UI fallback "Tiền mặt" mặc định
    return [];
  }
}
