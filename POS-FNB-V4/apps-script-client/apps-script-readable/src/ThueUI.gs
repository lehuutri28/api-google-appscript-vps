/**
 * ThueUI.gs — Wrapper gọi /v1/tax/* + /v1/finance/* endpoints
 *
 * Tính thuế NĐ 141/2013 + TT 40/2021 cho hộ kinh doanh F&B.
 * 4 mốc cảnh báo: 100tr, 200tr, 300tr, 500tr/năm.
 * Client KHÔNG tính thuế — chỉ gửi kỳ → nhận kết quả từ backend.
 */

// === TÍNH THUẾ ===

/**
 * Lấy tóm tắt doanh thu chịu thuế theo kỳ
 * @param {Object} params - { from, to, branch_id }
 * @returns {Object} { doanh_thu_chiu_thue, thue_gtgt, thue_tncn, canh_bao }
 */
function thue_getSummary(params) {
  try {
    params = params || {};
    if (!params.branch_id) params.branch_id = getActiveBranch() || 'ALL';
    return apiGet('/v1/tax/summary', params);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Tính thuế theo 2 phương pháp (dành cho so sánh)
 * @param {Object} data - { doanh_thu, industry_code, ky }
 * @returns {Object} { method1: {...}, method2: {...}, khuyen_nghi }
 */
function thue_calculate(data) {
  try {
    return apiPost('/v1/tax/calculate', data);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Dự phóng thuế cuối năm dựa trên doanh thu hiện tại
 * @param {Object} params - { branch_id, as_of_date }
 * @returns {Object} { du_phong_nam, ngay_hit_moc: [100tr, 200tr, 300tr, 500tr] }
 */
function thue_getForecast(params) {
  try {
    params = params || {};
    params.branch_id = params.branch_id || getActiveBranch() || 'ALL';
    return apiGet('/v1/tax/forecast', params);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy mức cảnh báo ngưỡng thuế hiện tại (4 mốc theo NĐ 141)
 * @returns {Object} { moc_hien_tai, phan_tram_den_moc_tiep, ngay_con_lai }
 */
function thue_getThresholdAlert() {
  try {
    return apiGet('/v1/tax/threshold-alert', {
      branch_id: getActiveBranch() || 'ALL'
    });
  } catch (e) {
    return { error: e.message };
  }
}

// === THU CHI ===

/**
 * Lấy danh mục thu/chi (để populate dropdown form nhập)
 * @returns {Object} { thu: [], chi: [] }
 */
function thuChi_getCategories() {
  try {
    return apiGet('/v1/finance/categories');
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy danh sách ví + số dư
 * @returns {Array} [{ id, name, icon, loai, so_du_hien_tai }]
 */
function thuChi_getWallets() {
  try {
    return apiGet('/v1/finance/wallets');
  } catch (e) {
    // Endpoint yêu cầu admin JWT, Apps Script chỉ có license key → 401/404
    // Fallback empty array để UI render "Tiền mặt" mặc định, KHÔNG hiện banner lỗi
    return [];
  }
}

/**
 * Tạo phiếu thu/chi thủ công
 * @param {Object} phieu - { loai, category_id, mo_ta, so_tien, wallet_id, ngay, chiu_thue_override }
 * @returns {Object} { success, id }
 */
function thuChi_create(phieu) {
  try {
    if (!phieu.so_tien || phieu.so_tien <= 0) {
      return { error: 'Số tiền phải lớn hơn 0.' };
    }
    if (!phieu.category_id) {
      return { error: 'Vui lòng chọn danh mục thu/chi.' };
    }
    if (!phieu.wallet_id) {
      return { error: 'Vui lòng chọn hình thức thanh toán (ví).' };
    }
    phieu.branch_id = phieu.branch_id || getActiveBranch();
    return apiPost('/v1/finance/thuchi', phieu);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy danh sách phiếu thu/chi
 * @param {Object} params - { from, to, branch_id, loai, category_id, page, limit }
 * @returns {Object} { items: [], total, tong_thu, tong_chi }
 */
function thuChi_getList(params) {
  try {
    params = params || {};
    params.branch_id = params.branch_id || getActiveBranch();
    return apiGet('/v1/finance/thuchi', params);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Chuyển tiền giữa ví (vd rút ngân hàng → tiền mặt)
 * @param {Object} data - { from_wallet_id, to_wallet_id, so_tien, ghi_chu }
 * @returns {Object} { success, transfer_group_id }
 */
function thuChi_transfer(data) {
  try {
    if (data.from_wallet_id === data.to_wallet_id) {
      return { error: 'Không thể chuyển tiền vào cùng 1 ví.' };
    }
    return apiPost('/v1/finance/wallets/transfer', data);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy tóm tắt thu/chi phân theo hình thức thanh toán
 * @param {Object} params - { from, to, branch_id }
 * @returns {Object} { wallets: [{ name, tong_thu, tong_chi, so_du }] }
 */
function thuChi_getWalletSummary(params) {
  try {
    params = params || {};
    params.branch_id = params.branch_id || getActiveBranch();
    return apiGet('/v1/finance/wallet-summary', params);
  } catch (e) {
    return { error: e.message };
  }
}

// === THU CHI NHANH (qua license key — không cần admin JWT) ===

/**
 * Tạo phiếu thu/chi nhanh từ Apps Script Wizard
 * Gọi /v1/customers/me/finance/thuchi (LicenseKeyGuard)
 * @param {Object} phieu - { loai, category_id, wallet_id, so_tien, ngay?, mo_ta?, branch_id? }
 * @returns {Object} { id, success } hoặc { error }
 */
function thuChi_createNhanh(phieu) {
  try {
    if (!phieu.so_tien || phieu.so_tien <= 0) {
      return { error: 'So tien phai lon hon 0.' };
    }
    if (!phieu.category_id) {
      return { error: 'Vui long chon danh muc thu/chi.' };
    }
    if (!phieu.wallet_id) {
      return { error: 'Vui long chon hinh thuc thanh toan (vi).' };
    }
    var result = apiPost('/v1/customers/me/finance/thuchi', phieu);
    // Sync vào sheet ThuChi
    if (result && result.id) {
      try {
        sheetSync_appendRow('ThuChi', {
          id:          result.id,
          loai:        phieu.loai,
          category_id: phieu.category_id,
          wallet_id:   phieu.wallet_id,
          so_tien:     phieu.so_tien,
          ngay:        phieu.ngay || new Date().toISOString().slice(0, 10),
          mo_ta:       phieu.mo_ta || '',
          created_at:  new Date().toISOString()
        });
      } catch (syncErr) {
        Logger.log('SheetSync ThuChi error: ' + syncErr.message);
      }
    }
    return result;
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy danh sách phiếu thu/chi (qua license key)
 * @param {Object} filter - { loai?, from?, to?, wallet_id?, page?, limit? }
 * @returns {Object} { items, total, tong_thu, tong_chi }
 */
function thuChi_listNhanh(filter) {
  try {
    filter = filter || {};
    return apiGet('/v1/customers/me/finance/thuchi', filter);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Danh mục thu/chi (qua license key)
 * @returns {Object} { thu: [], chi: [] }
 */
function thuChi_getCategoriesNhanh() {
  try {
    return apiGet('/v1/customers/me/finance/categories', {});
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Tóm tắt sổ quỹ hôm nay (qua license key)
 * @returns {Object} { today, tong_thu, tong_chi, con_lai }
 */
function thuChi_getSoQuy() {
  try {
    return apiGet('/v1/customers/me/finance/so-quy', {});
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Xoá phiếu thu/chi thủ công (qua license key)
 * @param {string} id - UUID phiếu
 * @returns {Object} { success: true }
 */
function thuChi_delete(id) {
  try {
    if (!id) return { error: 'Thieu ID phieu.' };
    return callApi('DELETE', '/v1/customers/me/finance/thuchi/' + id, null);
  } catch (e) {
    return { error: e.message };
  }
}

// === BÁO CÁO ===

/**
 * Lấy báo cáo doanh thu theo kỳ
 * @param {Object} params - { from, to, branch_id, group_by: 'day'|'week'|'month' }
 * @returns {Object} { chart_data: [], total_revenue, total_profit, top_items }
 */
function baoCao_getRevenue(params) {
  try {
    params = params || {};
    params.branch_id = params.branch_id || getActiveBranch();
    return apiGet('/v1/reports/revenue', params);
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Lấy báo cáo thu chi phân chia chịu thuế / không chịu thuế
 * @param {Object} params - { from, to, branch_id }
 * @returns {Object} { chiu_thue: {}, khong_chiu_thue: {}, chi: {} }
 */
function baoCao_getIncomeSummary(params) {
  try {
    params = params || {};
    params.branch_id = params.branch_id || getActiveBranch();
    return apiGet('/v1/finance/income-summary', params);
  } catch (e) {
    return { error: e.message };
  }
}
