/**
 * Triggers.gs — Trigger Apps Script (onEdit, time-driven)
 *
 * Apps Script hỗ trợ:
 *   - Simple trigger: onOpen, onEdit (không cần cấp quyền, nhưng bị giới hạn)
 *   - Installable trigger: time-driven, onChange (cần cấp quyền, linh hoạt hơn)
 *
 * Hiện tại dùng tối thiểu để tránh quota trigger vượt mức.
 */

/**
 * Trigger cài từng người dùng (installable) — time-driven
 * Chạy mỗi 24h để sync dữ liệu nền (menu, wallets, branches)
 * Gọi một lần để cài: createDailyTrigger()
 */
function _backgroundSync_() {
  // Chỉ sync nếu đã có license
  if (!hasLicenseKey() || !isSetupDone()) return;

  try {
    // Sync branches mới nhất
    var branches = apiGet('/v1/admin/branches');
    PropertiesService.getScriptProperties().setProperty(
      'CACHE_BRANCHES',
      JSON.stringify(branches)
    );
  } catch (e) {
    // Lỗi sync nền → im lặng, không show toast (background)
    Logger.log('Background sync error: ' + e.message);
  }
}

/**
 * Cài đặt trigger chạy hàng ngày lúc 6:00 sáng
 * Gọi 1 lần từ menu Setup hoặc wizard bước cuối
 */
function createDailyTrigger() {
  // Xóa trigger cũ nếu có (tránh duplicate)
  var triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function(t) {
    if (t.getHandlerFunction() === '_backgroundSync_') {
      ScriptApp.deleteTrigger(t);
    }
  });

  // Tạo trigger mới: mỗi ngày 6:00-7:00 sáng
  ScriptApp.newTrigger('_backgroundSync_')
    .timeBased()
    .everyDays(1)
    .atHour(6)
    .create();

  Logger.log('Daily sync trigger created.');
}

/**
 * Xóa tất cả trigger (dùng khi uninstall hoặc license hết hạn)
 */
function removeAllTriggers() {
  var triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function(t) {
    ScriptApp.deleteTrigger(t);
  });
}

/**
 * onEdit trigger đơn giản (simple trigger — không cần cài)
 * Hiện tại để trống để tránh tốn quota.
 * Có thể mở rộng sau: auto-save order draft khi user chỉnh ô.
 *
 * @param {Object} e - Edit event
 */
function onEdit(e) {
  // Không làm gì — để trống có chủ ý.
  // Logic business ở backend, không xử lý sheet cells.
}
