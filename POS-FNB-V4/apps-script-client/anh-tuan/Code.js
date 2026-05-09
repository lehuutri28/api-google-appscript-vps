/**
 * Code.gs — Entry point chính POS-FNB v4 Apps Script
 *
 * onOpen() tạo menu "📊 Quản lý bán hàng F&B @wecha.vn"
 * Mỗi menu item → mở dialog HTML đúng trang.
 *
 * Triết lý: Apps Script là client mỏng.
 *   - Không tính toán ở đây
 *   - Chỉ mở dialog HTML + gọi API qua google.script.run
 *   - Logic phức tạp ở backend NestJS
 */

/**
 * onOpen — Tạo menu khi mở Sheet
 * Simple trigger: không cần install, tự chạy khi open
 */
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  var menu = ui.createMenu('📊 Wecha POS @wecha.vn');

  // Chưa setup → hiện menu tối thiểu
  if (!hasLicenseKey() || !isSetupDone()) {
    menu
      .addItem('🚀 Khởi tạo & Kích hoạt phần mềm', 'moWizardOnboarding')
      .addSeparator()
      .addItem('💬 Hỗ trợ Zalo Wecha', 'moHoTroZalo')
      .addToUi();
    return;
  }

  // Đã setup → hiện full menu
  menu
    .addItem('🛒 Mở POS bán hàng', 'moPosBanHang')
    .addSeparator()
    .addItem('📈 Báo cáo doanh thu', 'moBaoCao')
    .addItem('🧮 Tính thuế nhanh', 'moThueNhanh')
    .addItem('⚠️ Cảnh báo ngưỡng thuế', 'moCanhBaoThue')
    .addSeparator()
    .addItem('💸 Sổ Thu Chi', 'moThuChi')
    .addItem('📦 Quản lý Kho', 'moKho')
    .addItem('🍔 Menu & Công thức', 'moMenuCongThuc')
    .addItem('👥 Khách hàng VIP', 'moKhachHangVip')
    .addItem('🎟️ Khuyến mãi', 'moKhuyenMai')
    .addSeparator()
    .addItem('⚙️ Cài đặt quán', 'moCaiDat')
    .addItem('🔄 Khởi tạo / Cập nhật toàn bộ sheet mẫu', 'moKhoiTaoLaiSheet')
    .addSubMenu(
      ui.createMenu('🔗 Hệ thống')
        .addItem('👔 HRM — Quản lý nhân sự', 'moHRM')
        .addItem('📊 ERP — Kế toán nội bộ', 'moERP')
        .addItem('🔑 Quản lý license', 'moQuanLyLicense')
        .addSeparator()
        .addItem('🔄 Khởi tạo lại 29 sheet (idempotent)', 'moKhoiTaoLaiSheet')
        .addItem('🗑️ Đặt lại Wizard (giữ Sheet)', 'moResetWizard')
        .addItem('🔧 Sync Web App (chạy 1 lần cho user cũ)', 'fixUserPropertiesForWebApp')
    )
    .addSeparator()
    .addItem('💬 Hỗ trợ Zalo Wecha', 'moHoTroZalo')
    .addToUi();

  // Chạy sync nền nhẹ khi mở (async không block UI)
  // Không gọi _backgroundSync_ trực tiếp — để trigger cron làm
}

// === Handlers mở dialog từng trang ===

/** Mở POS bán hàng (dialog 1280×800) */
function moPosBanHang() {
  if (!checkLicenseGuard()) return;
  showFullDialog('html/Index', '🛒 POS Bán hàng — Wecha');
}

/** Mở trang báo cáo doanh thu */
function moBaoCao() {
  if (!checkLicenseGuard()) return;
  showFullDialog('html/Index', '📈 Báo cáo doanh thu — Wecha');
}

/** Mở trang tính thuế nhanh */
function moThueNhanh() {
  if (!checkLicenseGuard()) return;
  showMediumDialog('html/Index', '🧮 Tính thuế — Wecha');
}

/** Mở trang cảnh báo ngưỡng thuế */
function moCanhBaoThue() {
  if (!checkLicenseGuard()) return;
  showMediumDialog('html/Index', '⚠️ Cảnh báo thuế — Wecha');
}

/** Mở sổ thu chi */
function moThuChi() {
  if (!checkLicenseGuard()) return;
  showFullDialog('html/Index', '💸 Sổ Thu Chi — Wecha');
}

/** Mở quản lý kho */
function moKho() {
  if (!checkLicenseGuard()) return;
  showFullDialog('html/Index', '📦 Quản lý Kho — Wecha');
}

/** Mở quản lý menu & công thức */
function moMenuCongThuc() {
  if (!checkLicenseGuard()) return;
  showFullDialog('html/Index', '🍔 Menu & Công thức — Wecha');
}

/** Mở danh sách khách hàng VIP */
function moKhachHangVip() {
  if (!checkLicenseGuard()) return;
  showFullDialog('html/Index', '👥 Khách hàng VIP — Wecha');
}

/** Mở quản lý khuyến mãi */
function moKhuyenMai() {
  if (!checkLicenseGuard()) return;
  showFullDialog('html/Index', '🎟️ Khuyến mãi — Wecha');
}

/** Mở cài đặt quán */
function moCaiDat() {
  if (!checkLicenseGuard()) return;
  showMediumDialog('html/Index', '⚙️ Cài đặt quán — Wecha');
}

/** Đặt lại Wizard (giữ Sheet CaiDat làm backup) — gọi wizard_reset() từ Wizard.gs */
function moResetWizard() {
  var ui = SpreadsheetApp.getUi();
  var confirm = ui.alert(
    '⚠️ Xác nhận đặt lại',
    'Đặt lại Wizard sẽ xoá license key + setup_done.\n' +
    'Sheet CaiDat giữ nguyên làm backup.\n\n' +
    'Tiếp tục?',
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;
  var result = wizard_reset();
  ui.alert(
    result.success ? '✅ Đã đặt lại' : '❌ Lỗi',
    result.message || 'Mở lại Wecha POS để kích hoạt key mới.',
    ui.ButtonSet.OK
  );
}

// === Server-side functions được gọi từ HTML ===
// (Các function này được google.script.run gọi trực tiếp)
// Đã khai báo ở PosUI.gs, ThueUI.gs, Wizard.gs — không cần khai báo lại

/**
 * Hàm include CSS/HTML cho HtmlTemplate
 * Dùng trong template: <?!= include('html/KieuDang') ?>
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Lấy trạng thái app để client biết render trang nào
 * @returns {Object} { hasLicense, isSetupDone, activeBranch, plan, shopConfig }
 */
function getAppState() {
  return {
    hasLicense:    hasLicenseKey(),
    isSetupDone:   isSetupDone(),
    activeBranch:  getActiveBranch(),
    plan:          PropertiesService.getDocumentProperties().getProperty('LICENSE_PLAN') || 'basic',
    sheetId:       getSheetId(),
    shopConfig:    getShopConfig()
  };
}

/**
 * Đọc cấu hình quán từ sheet CaiDat (key-value).
 * Fallback Wecha defaults nếu sheet chưa có (trước khi khởi tạo).
 *
 * Sheet CaiDat schema:
 *   key | value | description
 *   shop_name | WECHA ... | Tên cửa hàng
 *   logo_url | https://... | URL logo
 *   dia_chi | ... | Địa chỉ
 *   so_dien_thoai | 0777... | SĐT
 *   bank_id, bank_account, bank_name | ... | Ngân hàng
 *   momo_phone, printer_name | ... | Khác
 *
 * @returns {Object} { shop_name, logo_url, dia_chi, so_dien_thoai, ... }
 */
function getShopConfig() {
  // Defaults: dùng khi chưa khởi tạo sheet CaiDat
  var defaults = {
    shop_name:      'Wecha POS',
    logo_url:       'https://wecha.vn/wp-content/uploads/2025/07/cropped-logo-wecha.png',
    dia_chi:        '',
    so_dien_thoai:  '',
    bank_id:        '',
    bank_account:   '',
    bank_name:      '',
    momo_phone:     '',
    printer_name:   '',
    is_initialized: false
  };

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('CaiDat');
    if (!sheet) return defaults;

    var data = sheet.getDataRange().getValues();
    if (data.length < 2) return defaults;

    // Header row 1: key | value | description
    var result = Object.assign({}, defaults);
    for (var i = 1; i < data.length; i++) {
      var key = String(data[i][0] || '').trim();
      var val = data[i][1];
      if (key && val !== undefined && val !== '') {
        result[key] = String(val);
      }
    }
    result.is_initialized = true;
    return result;
  } catch (e) {
    return defaults;
  }
}
