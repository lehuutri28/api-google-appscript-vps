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

// === MENU CRUD ===

/**
 * Tạo món mới + ghi vào sheet Menu
 * @param {Object} data - { ten, gia_ban, mo_ta, category_id, ... }
 * @returns {Object} menu item từ backend
 */
function pos_createMenuItem(data) {
  try {
    var result = apiPost('/v1/pos/menu', {
      ten:        data.ten || data.name,
      giaBan:     data.gia_ban || data.giaBan || data.price,
      mota:       data.mo_ta || data.mota || data.description,
      categoryId: data.category_id || data.categoryId,
      sortOrder:  data.sort_order || 0,
      isActive:   true,
      isAvailable: true
    });
    // Sync vào sheet Menu
    if (result && result.id) {
      sheetSync_appendRow('Menu', {
        id:          result.id,
        name:        result.ten,
        category_id: result.categoryId || result.category_id || '',
        price:       result.giaBan || result.gia_ban || 0,
        cost:        result.giaVon || result.gia_von || 0,
        unit:        result.unit || 'Ly',
        image_url:   result.image_url || '',
        is_active:   true,
        description: result.mo_ta || '',
        created_at:  new Date().toISOString()
      });
    }
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Cập nhật món + sync sheet Menu
 * @param {string} menuItemId
 * @param {Object} data - partial update fields
 * @returns {Object} menu item đã cập nhật
 */
function pos_updateMenuItem(menuItemId, data) {
  try {
    if (!menuItemId) return { error: 'menuItemId bat buoc' };
    var payload = {};
    if (data.ten    !== undefined) payload.ten    = data.ten;
    if (data.name   !== undefined) payload.name   = data.name;
    if (data.gia_ban !== undefined) payload.giaBan = data.gia_ban;
    if (data.giaBan !== undefined) payload.giaBan  = data.giaBan;
    if (data.price  !== undefined) payload.price   = data.price;
    if (data.mo_ta  !== undefined) payload.mota    = data.mo_ta;
    if (data.mota   !== undefined) payload.mota    = data.mota;
    if (data.category_id !== undefined) payload.categoryId = data.category_id;
    if (data.isActive    !== undefined) payload.isActive    = data.isActive;
    if (data.isAvailable !== undefined) payload.isAvailable = data.isAvailable;

    var result = apiPatch('/v1/pos/menu/' + menuItemId, payload);

    // Sync vào sheet Menu (partial update)
    if (result && result.id) {
      var syncData = {};
      if (result.ten)    syncData.name   = result.ten;
      if (result.giaBan) syncData.price  = result.giaBan;
      if (result.giaVon) syncData.cost   = result.giaVon;
      if (result.mo_ta)  syncData.description = result.mo_ta;
      if (result.categoryId) syncData.category_id = result.categoryId;
      syncData.is_active = result.isActive !== undefined ? result.isActive : true;
      sheetSync_updateRow('Menu', result.id, syncData);
    }
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Soft delete món + sync sheet Menu (is_deleted=true)
 * @param {string} menuItemId
 * @returns {Object} { id, deleted }
 */
function pos_deleteMenuItem(menuItemId) {
  try {
    if (!menuItemId) return { error: 'menuItemId bat buoc' };
    var result = apiDelete('/v1/pos/menu/' + menuItemId);
    // Soft delete trong sheet Menu — đánh dấu is_active=false + is_deleted=true
    sheetSync_updateRow('Menu', menuItemId, { is_active: false });
    sheetSync_deleteRow('Menu', menuItemId);
    return result;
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

/**
 * Tra cứu hoặc tạo khách hàng theo SĐT (upsert).
 * - Nếu đã có trong sheet KhachHang → trả thẳng từ sheet (nhanh hơn)
 * - Nếu chưa có → gọi backend POST /v1/pos/customers → ghi sheet
 *
 * @param {string} phone - SĐT khách
 * @param {string} [name] - Tên khách (dùng khi tạo mới)
 * @returns {Object} customer data hoặc { error }
 */
function pos_lookupCustomer(phone, name) {
  try {
    if (!phone) return { error: 'SĐT bat buoc' };

    // Thử tìm trong sheet trước (offline-friendly)
    var fromSheet = sheetSync_findByKey('KhachHang', 'phone', phone);
    if (fromSheet && fromSheet.id) {
      return {
        id:     fromSheet.id,
        ten:    fromSheet.name,
        phone:  fromSheet.phone,
        points: fromSheet.points || 0,
        hang:   fromSheet.hang || 'Thuong',
        _source: 'sheet'
      };
    }

    // Gọi backend lookup theo SĐT
    var existing = null;
    try {
      existing = apiGet('/v1/pos/customers/lookup', { sdt: phone });
    } catch (e) {
      // 404 = chưa có → tiếp tục tạo mới. Lỗi khác thì throw lại.
      if (e && e.statusCode !== 404) throw e;
    }

    if (existing && existing.id) {
      var cust = existing;
      // Ghi/cập nhật vào sheet KhachHang
      sheetSync_updateRow('KhachHang', cust.phone || cust.id, {
        id:          cust.id,
        name:        cust.ten,
        phone:       cust.phone,
        email:       '',
        points:      cust.points || cust.diemVip || 0,
        total_spent: cust.tongChiTieu || cust.totalSpent || 0,
        hang:        cust.hangVip || cust.hang || 'THUONG',
        created_at:  cust.createdAt || new Date().toISOString()
      });
      return {
        id:     cust.id,
        ten:    cust.ten,
        phone:  cust.phone,
        points: cust.points || cust.diemVip || 0,
        hang:   cust.hang || cust.hangVip || 'THUONG',
        _source: 'backend'
      };
    }

    // Tạo mới nếu chưa có
    var newCust = apiPost('/v1/pos/customers', {
      ten:   name || ('Khach ' + phone),
      phone: phone
    });

    if (newCust && newCust.id) {
      sheetSync_appendRow('KhachHang', {
        id:     newCust.id,
        name:   newCust.ten,
        phone:  newCust.phone || phone,
        email:  '',
        points: 0,
        total_spent: 0,
        hang:   'THUONG',
        created_at: new Date().toISOString()
      });
    }
    return {
      id:     newCust.id,
      ten:    newCust.ten,
      phone:  newCust.phone,
      points: 0,
      hang:   'THUONG',
      _source: 'created'
    };
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Đổi điểm thành tiền giảm.
 * Ghi log vào sheet LogDiem.
 *
 * @param {string} customerId - UUID khách hàng
 * @param {number} points - Số điểm đổi (phải là bội số 100)
 * @param {string} [orderId] - ID đơn hàng tham chiếu (optional)
 * @returns {Object} { soTienGiam } hoặc { error }
 */
function pos_redeemPoints(customerId, points, orderId) {
  try {
    if (!customerId) return { error: 'customerId bat buoc' };
    if (!points || points <= 0) return { error: 'So diem phai > 0' };

    var result = apiPost('/v1/pos/customers/' + customerId + '/redeem-points', {
      points: points
    });

    if (result && result.soTienGiam !== undefined) {
      // Ghi log vào sheet LogDiem
      sheetSync_appendRow('LogDiem', {
        id:          Utilities.getUuid(),
        customer_id: customerId,
        loai:        'doi_diem',
        diem:        -points,
        ly_do:       'Doi ' + points + ' diem lay ' + result.soTienGiam + 'đ giam gia',
        order_id:    orderId || '',
        ngay:        new Date().toISOString()
      });

      // Cập nhật điểm trong sheet KhachHang
      // Không biết phone → update theo id (dùng sheetSync_findByKey rồi update)
      var custRow = sheetSync_findByKey('KhachHang', 'id', customerId);
      if (custRow) {
        var newPoints = (custRow.points || 0) - points;
        sheetSync_updateRow('KhachHang', custRow.phone, { points: newPoints });
      }
    }
    return result;
  } catch (e) {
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
