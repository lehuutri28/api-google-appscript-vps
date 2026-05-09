/**
 * Wizard.gs — Onboarding 4 bước cho quán mới
 *
 * Bước 1: Nhập license key → backend verify bind với sheet_id
 * Bước 2: Tên quán + SĐT + Zalo + Địa chỉ (customer info)
 * Bước 3: Chọn nhóm ngành (5 nhóm TT 40 — ảnh hưởng thuế suất)
 * Bước 4: Tạo chi nhánh đầu tiên
 *
 * MỖI bước success → ghi vào Sheet "CaiDat" (caiDat_setMany).
 * Mở lại Wizard → caiDat_getAll() trả config có sẵn → JS auto-fill,
 * KHÔNG bắt khách nhập lại. Bước nào đã làm → bỏ qua, vào bước kế tiếp.
 */

// =====================================================================
// AUTO-LOAD: gọi khi Wizard mở → trả tất cả config có sẵn
// =====================================================================

/**
 * Wizard load — return config + status từng bước để UI biết skip hay không.
 * Gọi từ html/01-Login.html onLoad.
 *
 * @returns {Object} {
 *   config: { LICENSE_KEY, BUSINESS_NAME, PHONE, ZALO_PHONE, ADDRESS,
 *             INDUSTRY_CODE, BRANCH_DEFAULT_ID, BRANCH_DEFAULT_NAME, ... },
 *   status: {
 *     step1_license: true|false,
 *     step2_customer: true|false,
 *     step3_industry: true|false,
 *     step4_branch: true|false,
 *     setup_done: true|false
 *   },
 *   next_step: 1|2|3|4|0  // 0 = đã setup xong, vào dashboard
 * }
 */
function wizard_loadExistingConfig() {
  try {
    var config = caiDat_getAll();

    var step1 = !!config.LICENSE_KEY;
    var step2 = !!(config.BUSINESS_NAME && config.PHONE);
    var step3 = !!config.INDUSTRY_CODE;
    var step4 = !!config.BRANCH_DEFAULT_ID;
    var setupDone = step1 && step2 && step3 && step4;

    var nextStep = 1;
    if (step1 && !step2) nextStep = 2;
    else if (step1 && step2 && !step3) nextStep = 3;
    else if (step1 && step2 && step3 && !step4) nextStep = 4;
    else if (setupDone) nextStep = 0;  // vào dashboard

    return {
      success: true,
      config: config,
      status: {
        step1_license: step1,
        step2_customer: step2,
        step3_industry: step3,
        step4_branch: step4,
        setup_done: setupDone
      },
      next_step: nextStep
    };
  } catch (e) {
    return {
      success: false,
      message: e.message,
      config: {},
      status: { step1_license: false, step2_customer: false, step3_industry: false, step4_branch: false, setup_done: false },
      next_step: 1
    };
  }
}

/**
 * Mở wizard onboarding nếu chưa setup xong.
 * Gọi từ onOpen() hoặc menu "Kích hoạt".
 *
 * Nếu setup đã xong → mở thẳng dashboard POS (KHÔNG hiện wizard).
 */
function moWizardOnboarding() {
  var loaded = wizard_loadExistingConfig();
  if (loaded.status && loaded.status.setup_done) {
    // Đã setup xong rồi → mở POS dashboard luôn
    showFullDialog('html/Index', '🍵 Wecha POS — Dashboard');
    return;
  }
  // Chưa setup → mở Index.html (router auto detect next_step)
  var stepLabel = loaded.next_step > 0 ? loaded.next_step : 1;
  showFullDialog('html/Index', '🍵 Khởi tạo Wecha POS — Bước ' + stepLabel + '/4');
}

// =====================================================================
// BƯỚC 1: Kích hoạt license
// =====================================================================

/**
 * Validate + lưu license key + TẠO Sheet CaiDat ngay khi success.
 * Gọi từ html/01-Login.html qua google.script.run
 *
 * @param {string} licenseKey - Key từ form nhập
 * @returns {Object} { success, message, plan, expiry_date }
 */
function wizard_activateLicense(licenseKey) {
  try {
    if (!licenseKey || licenseKey.trim().length < 10) {
      return { success: false, message: 'License key quá ngắn. Vui lòng kiểm tra lại.' };
    }

    // Tạm lưu key vào Properties để ApiClient gửi header X-License-Key
    setLicenseKey(licenseKey.trim());

    // ⭐ Apps Script TỰ LẤY 3 ID của chính Sheet/Project khách:
    //   1. sheet_id  — Spreadsheet hiện tại
    //   2. script_id — Apps Script project bound vào Sheet này (clone theo Sheet)
    //   3. exec_url  — Web App URL (NULL nếu khách chưa Triển khai → step 5 sẽ update)
    // → Backend lưu cả 3 vào row của khách → admin Wecha tracking đầy đủ
    var currentSheetId = getSheetId();
    var currentScriptId = ScriptApp.getScriptId();  // tự lấy script ID project hiện tại
    var currentExecUrl = null;
    try {
      currentExecUrl = ScriptApp.getService().getUrl() || null;  // null nếu chưa deploy Web App
    } catch (e) { currentExecUrl = null; }

    setSheetId(currentSheetId);

    // Gọi backend activate — backend verify key + bind sheet_id + lưu script_id + exec_url
    var result = apiPost('/v1/license/activate', {
      sheet_id: currentSheetId,
      license_key: licenseKey.trim(),
      script_id: currentScriptId,
      exec_url: currentExecUrl
    });

    // Lưu vào Properties (legacy compat)
    PropertiesService.getDocumentProperties().setProperty('LICENSE_PLAN', result.plan || 'basic');
    PropertiesService.getDocumentProperties().setProperty('LICENSE_EXPIRY', result.expiry_date || '');

    // ⭐ TẠO Sheet CaiDat + ghi license info NGAY khi kích hoạt thành công
    caiDat_setMany({
      LICENSE_KEY: licenseKey.trim(),
      LICENSE_PLAN: result.plan || 'basic',
      LICENSE_EXPIRY: result.expiry_date || '',
      LICENSE_BOUND_AT: result.bound_at || new Date().toISOString(),
      SHEET_ID: getSheetId(),
      ACTIVATED_AT: new Date().toISOString()
    });

    return {
      success: true,
      message: 'Kích hoạt thành công! Plan: ' + (result.plan || 'basic'),
      plan: result.plan,
      expiry_date: result.expiry_date,
      next_step: 2
    };

  } catch (e) {
    // Xóa key đã lưu tạm nếu kích hoạt thất bại
    setLicenseKey('');
    return {
      success: false,
      message: e.message || 'Kích hoạt thất bại. Kiểm tra lại key hoặc liên hệ Wecha.'
    };
  }
}

// =====================================================================
// BƯỚC 2: Thông tin quán
// =====================================================================

/**
 * Cập nhật thông tin quán + lưu vào Sheet CaiDat.
 * @param {Object} info - { ten_quan, sdt, zalo, dia_chi }
 * @returns {Object} { success, message, next_step }
 */
function wizard_saveCustomerInfo(info) {
  try {
    if (!info.ten_quan || !info.sdt) {
      return { success: false, message: 'Vui lòng nhập tên quán và số điện thoại.' };
    }

    apiPatch('/v1/customers/me', {
      ten_quan:  info.ten_quan.trim(),
      sdt:       info.sdt.trim(),
      zalo:      info.zalo ? info.zalo.trim() : null,
      dia_chi:   info.dia_chi ? info.dia_chi.trim() : null
    });

    // ⭐ Lưu vào Sheet CaiDat
    caiDat_setMany({
      BUSINESS_NAME: info.ten_quan.trim(),
      PHONE: info.sdt.trim(),
      ZALO_PHONE: info.zalo ? info.zalo.trim() : '',
      ADDRESS: info.dia_chi ? info.dia_chi.trim() : '',
      CUSTOMER_INFO_AT: new Date().toISOString()
    });

    return { success: true, message: 'Đã lưu thông tin quán.', next_step: 3 };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

// =====================================================================
// BƯỚC 3: Nhóm ngành (ảnh hưởng thuế suất TT 40)
// =====================================================================

/**
 * Lấy danh sách nhóm ngành từ backend (5 nhóm theo TT 40/2021)
 * @returns {Array} [{ code, name, mo_ta, thue_gtgt, thue_tncn }]
 */
function wizard_getIndustryGroups() {
  try {
    return apiGet('/v1/admin/industry-groups');
  } catch (e) {
    // Fallback hardcoded nếu backend lỗi (data ít thay đổi)
    return [
      { code: 'PHAN_PHOI', name: 'Phân phối hàng hóa', thue_gtgt: 1.0, thue_tncn: 0.5,
        mo_ta: 'Bán hàng tạp hóa, phân phối đồ uống đóng gói' },
      { code: 'DV_CATERING', name: 'Dịch vụ ăn uống tại chỗ', thue_gtgt: 5.0, thue_tncn: 2.0,
        mo_ta: 'Nhà hàng, quán cafe, trà sữa phục vụ tại chỗ' },
      { code: 'SAN_XUAT', name: 'Sản xuất thực phẩm', thue_gtgt: 3.0, thue_tncn: 1.5,
        mo_ta: 'Tự sản xuất, đóng gói thực phẩm, đồ uống' },
      { code: 'XAY_DUNG', name: 'Xây dựng & Dịch vụ kỹ thuật', thue_gtgt: 2.0, thue_tncn: 2.0,
        mo_ta: 'Thi công, lắp đặt, sửa chữa' },
      { code: 'KHAC', name: 'Hoạt động kinh doanh khác', thue_gtgt: 2.0, thue_tncn: 1.0,
        mo_ta: 'Ngành nghề khác chưa phân loại vào 4 nhóm trên' }
    ];
  }
}

/**
 * Lưu nhóm ngành đã chọn + ghi Sheet CaiDat.
 * @param {string} industryCode
 * @returns {Object} { success, message, next_step }
 */
function wizard_saveIndustry(industryCode) {
  try {
    if (!industryCode) {
      return { success: false, message: 'Vui lòng chọn nhóm ngành kinh doanh.' };
    }
    apiPatch('/v1/customers/me/industry', { industry_code: industryCode });

    // ⭐ Lưu vào Sheet CaiDat
    caiDat_setMany({
      INDUSTRY_CODE: industryCode,
      INDUSTRY_AT: new Date().toISOString()
    });

    // ⭐ TỰ TẠO TOÀN BỘ sheet khởi tạo NGAY sau Bước 3 (Letri yêu cầu 2026-05-03)
    // Idempotent: nếu sheet đã có giữ nguyên data, chỉ thêm cái thiếu.
    var initResult = { success: false };
    try {
      initResult = khoiTao_initAllSheets();
    } catch (eInit) {
      // KHÔNG block Bước 3 nếu khởi tạo sheet lỗi — chỉ log
      console.warn('khoiTao_initAllSheets fail (non-blocking):', eInit && eInit.message);
    }

    return {
      success: true,
      message: 'Đã lưu nhóm ngành: ' + industryCode,
      next_step: 4,
      sheet_init: initResult.success ? initResult.report : null
    };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

// =====================================================================
// BƯỚC 4: Tạo chi nhánh đầu tiên
// =====================================================================

/**
 * Tạo chi nhánh đầu tiên + ghi Sheet CaiDat + đánh dấu setup hoàn tất.
 * @param {Object} branch - { ten_chi_nhanh, dia_chi, sdt }
 * @returns {Object} { success, message, branch_id, next_step }
 */
function wizard_createFirstBranch(branch) {
  try {
    if (!branch.ten_chi_nhanh) {
      return { success: false, message: 'Vui lòng nhập tên chi nhánh.' };
    }

    var result = apiPost('/v1/admin/branches', {
      ten_cn:    branch.ten_chi_nhanh.trim(),
      dia_chi:   branch.dia_chi ? branch.dia_chi.trim() : null,
      sdt:       branch.sdt ? branch.sdt.trim() : null
    });

    // Lưu branch mặc định
    if (result && result.id) {
      setActiveBranch(result.id);
    }

    // Đánh dấu setup hoàn tất
    setSetupDone(true);

    // ⭐ Lưu vào Sheet CaiDat
    caiDat_setMany({
      BRANCH_DEFAULT_ID: result.id || '',
      BRANCH_DEFAULT_NAME: branch.ten_chi_nhanh.trim(),
      BRANCH_DEFAULT_ADDRESS: branch.dia_chi || '',
      BRANCH_DEFAULT_PHONE: branch.sdt || '',
      SETUP_DONE: '1',
      SETUP_AT: new Date().toISOString()
    });

    return {
      success: true,
      message: 'Đã tạo chi nhánh "' + branch.ten_chi_nhanh + '"! Setup hoàn tất.',
      branch_id: result.id,
      next_step: 5  // 5 = bước Triển khai Web App (xem wizard_saveExecUrl)
    };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

// =====================================================================
// BƯỚC 5: Triển khai Web App + lưu exec_url (Letri 9/5/2026 chốt)
// =====================================================================

/**
 * Lấy URL Web App `/exec` hiện tại (sau khi khách click Triển khai trên Apps Script editor).
 * Trả về null nếu chưa deploy → frontend hiển thị hướng dẫn deploy.
 *
 * @returns {Object} { exec_url: string|null, has_deployed: boolean }
 */
function wizard_getExecUrl() {
  try {
    var url = ScriptApp.getService().getUrl();
    return {
      exec_url: url || null,
      has_deployed: !!url,
    };
  } catch (e) {
    return { exec_url: null, has_deployed: false, error: e.message };
  }
}

/**
 * Sau khi khách deploy Web App xong → gọi hàm này để lưu exec_url vào backend + CaiDat.
 * Backend cập nhật bảng apipos_lic_sheet_bindings.exec_url cho row license + sheet hiện tại.
 *
 * @returns {Object} { success, exec_url, message }
 */
function wizard_saveExecUrl() {
  try {
    var url = ScriptApp.getService().getUrl();
    if (!url) {
      return {
        success: false,
        message: 'Anh/Chị chưa Triển khai Web App. Vui lòng làm theo hướng dẫn ở trên rồi quay lại bấm "Tôi đã xong".',
      };
    }

    var licenseKey = getLicenseKey();
    var sheetId = getSheetId();
    if (!licenseKey || !sheetId) {
      return {
        success: false,
        message: 'License hoặc Sheet ID chưa có — chạy lại Wizard từ Bước 1 (Kích hoạt phần mềm).',
      };
    }

    // POST backend lưu exec_url
    var result = apiPost('/v1/license/exec-url', {
      license_key: licenseKey,
      sheet_id: sheetId,
      exec_url: url,
    });

    // Lưu vào Sheet CaiDat cho khách thấy
    caiDat_setMany({
      EXEC_URL: url,
      EXEC_URL_SAVED_AT: new Date().toISOString(),
    });

    return {
      success: true,
      exec_url: url,
      message: 'Đã lưu URL phần mềm vào hệ thống Wecha! Anh/Chị bookmark URL này để dùng từ điện thoại.',
      next_step: 0,  // 0 = vào dashboard
    };
  } catch (e) {
    return { success: false, message: e.message || 'Không lưu được URL phần mềm.' };
  }
}

// =====================================================================
// REALTIME SAVE: Lưu draft từng field ngay khi user gõ (không mất nếu F5)
// =====================================================================

/**
 * Lưu 1 field tạm vào Sheet CaiDat (khách gõ chưa xong).
 * Frontend gọi onBlur / onInput debounce 500ms.
 *
 * Dùng để KHÔNG mất dữ liệu nếu khách F5 / đóng dialog giữa chừng.
 * Lần sau load Wizard sẽ thấy dữ liệu đã gõ và auto-fill.
 *
 * @param {string} key - Tên trường (BUSINESS_NAME, PHONE, ZALO_PHONE, ADDRESS, ...)
 * @param {string} value - Giá trị
 * @returns {Object} { success, message }
 */
function wizard_saveDraft(key, value) {
  try {
    if (!key) return { success: false, message: 'Thiếu tên trường' };
    // Whitelist tên trường để chống ghi bậy
    var ALLOWED = [
      'BUSINESS_NAME', 'PHONE', 'ZALO_PHONE', 'ADDRESS',
      'INDUSTRY_CODE',
      'BRANCH_DEFAULT_NAME', 'BRANCH_DEFAULT_ADDRESS', 'BRANCH_DEFAULT_PHONE',
      'LICENSE_KEY_DRAFT'  // key user đang gõ chưa kích hoạt
    ];
    if (ALLOWED.indexOf(key) < 0) {
      return { success: false, message: 'Tên trường không hợp lệ: ' + key };
    }
    caiDat_set(key, value || '');
    return { success: true };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

/**
 * Lưu nhiều field cùng lúc (batch) — tối ưu khi user click Tiếp tục.
 * @param {Object} draft - { BUSINESS_NAME, PHONE, ZALO_PHONE, ADDRESS }
 */
function wizard_saveDraftMany(draft) {
  try {
    var ALLOWED = [
      'BUSINESS_NAME', 'PHONE', 'ZALO_PHONE', 'ADDRESS',
      'INDUSTRY_CODE',
      'BRANCH_DEFAULT_NAME', 'BRANCH_DEFAULT_ADDRESS', 'BRANCH_DEFAULT_PHONE',
      'LICENSE_KEY_DRAFT'
    ];
    var filtered = {};
    Object.keys(draft).forEach(function (k) {
      if (ALLOWED.indexOf(k) >= 0) filtered[k] = draft[k] || '';
    });
    caiDat_setMany(filtered);
    return { success: true };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

// =====================================================================
// HELPER: Reset config (Letri muốn đăng ký lại từ đầu)
// =====================================================================

/**
 * Reset toàn bộ wizard về Bước 1 (xóa key + setup flag — Sheet CaiDat giữ nguyên để khôi phục).
 * Letri gọi từ menu "Đặt lại kích hoạt" nếu cần.
 */
function wizard_reset() {
  setLicenseKey('');
  setSetupDone(false);
  PropertiesService.getDocumentProperties().deleteProperty('LICENSE_PLAN');
  PropertiesService.getDocumentProperties().deleteProperty('LICENSE_EXPIRY');
  // KHÔNG xóa Sheet CaiDat — giữ làm backup; chỉ xóa key trong sheet
  caiDat_delete('LICENSE_KEY');
  caiDat_delete('SETUP_DONE');
  return { success: true, message: 'Đã đặt lại. Mở lại Wecha POS để kích hoạt key mới.' };
}
