/**
 * WebApp.gs — Endpoint Web App của Apps Script (Triển khai → Ứng dụng web).
 *
 * Khi Letri "Triển khai" Apps Script như Web App, URL `/exec` cần có
 * function `doGet()` hoặc `doPost()` để serve HTTP request.
 *
 * Mặc định web app này chỉ hiển thị landing đơn giản với hướng dẫn
 * mở Google Sheet để dùng Wecha POS (KHÔNG phải app web đầy đủ).
 *
 * Trang đăng ký landing chính thức cho khách mới sẽ ở:
 *   https://phache.com.vn/dang-ky/pos-app  (CEO FE đang làm)
 */

/**
 * Web App handler — GET request.
 * URL: https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec
 *
 * Mặc định: render Index.html (full SPA Wecha POS) — Letri yêu cầu mở app trực tiếp.
 * Query `?info=1`: hiện landing giới thiệu (marketing share link).
 * Query `?key=<LICENSE>`: truyền license key vào UserProperties để dùng API.
 */
/**
 * Helper Letri chạy 1 lần để fix UserProperties cho user đã activate license trước.
 * Mở Apps Script editor → chọn function này → Run → chọn account vuaantoan →
 * UserProperties được set SHEET_ID + LICENSE_KEY từ Sheet hiện tại + Document.
 * Sau đó mở Web App /exec cùng account → load POS auto.
 */
function fixUserPropertiesForWebApp() {
  var sheetId = SpreadsheetApp.getActiveSpreadsheet().getId();
  var docKey = PropertiesService.getDocumentProperties().getProperty('LICENSE_KEY');
  var caiDatKey = caiDat_get('LICENSE_KEY');
  var key = docKey || caiDatKey || '';

  if (!key) {
    SpreadsheetApp.getUi().alert('Chưa có LICENSE_KEY trong Sheet hiện tại. Hãy chạy Wizard kích hoạt trước.');
    return;
  }

  // Lưu CẢ 3 scope: UserProperties (per-user) + ScriptProperties (cross-user) + DocumentProperties (per-Sheet)
  // → Web App /exec /dev mọi user (kể cả account khác) trong cùng project đều đọc được
  var u  = PropertiesService.getUserProperties();
  var sp = PropertiesService.getScriptProperties();
  var dp = PropertiesService.getDocumentProperties();

  u.setProperty('LICENSE_KEY', key);
  u.setProperty('SHEET_ID', sheetId);
  try { sp.setProperty('LICENSE_KEY', key); } catch (e) {}
  try { sp.setProperty('SHEET_ID', sheetId); } catch (e) {}
  try { dp.setProperty('LICENSE_KEY', key); } catch (e) {}
  try { dp.setProperty('SHEET_ID', sheetId); } catch (e) {}

  SpreadsheetApp.getUi().alert(
    '✅ Đã sync LICENSE_KEY + SHEET_ID vào CẢ 3 scope (User+Script+Document Properties).\n\n' +
    'License: ' + key.slice(0, 18) + '...\n' +
    'Sheet ID: ' + sheetId.slice(0, 18) + '...\n\n' +
    'Bây giờ MỌI user (kể cả account khác login) mở Web App /exec /dev sẽ load POS auto.'
  );
}

function doGet(e) {
  e = e || {};
  var params = e.parameter || {};

  // ⭐ AUTO-SYNC UserProperties cho Web App standalone — KHÔNG cần khách paste ?key= URL.
  // Logic:
  //   1. Nếu URL có ?key= → ưu tiên save (override).
  //   2. Else nếu UserProperties đã có LICENSE_KEY (Wizard activate trước) → check SHEET_ID.
  //      Nếu SHEET_ID trống → call backend lookup → save tự động.
  // → Khách bookmark URL `/exec` plain (cùng Google account đã activate) → load POS auto.
  var props = PropertiesService.getUserProperties();
  var existingKey = (params.key && params.key.length >= 10)
    ? params.key.trim()
    : (props.getProperty('LICENSE_KEY') || '');

  if (existingKey) {
    try {
      // Save license từ URL nếu có
      if (params.key) props.setProperty('LICENSE_KEY', existingKey);

      // Nếu UserProperties chưa có SHEET_ID → lookup từ backend
      var existingSheet = props.getProperty('SHEET_ID') || '';
      if (!existingSheet) {
        var lookupUrl = _getApiUrl_() + '/v1/license/lookup?license_key=' + encodeURIComponent(existingKey);
        var resp = UrlFetchApp.fetch(lookupUrl, {
          method: 'get',
          muteHttpExceptions: true,
          connectionTimeout: 10,
        });
        if (resp.getResponseCode() === 200) {
          var body = JSON.parse(resp.getContentText());
          var info = body && body.data ? body.data : null;
          if (info && info.bound_sheet_id) {
            props.setProperty('SHEET_ID', info.bound_sheet_id);
            props.setProperty('LICENSE_PLAN', info.plan || 'basic');
            if (info.business_name) props.setProperty('BUSINESS_NAME', info.business_name);
            if (info.bound_exec_url) props.setProperty('EXEC_URL', info.bound_exec_url);
          }
        }
      }
    } catch (err) {
      // Fail silently — Index.html JS sẽ retry nếu cần
    }
  }

  // Mode default: render full SPA Wecha POS
  if (!params.info) {
    var template = HtmlService.createTemplateFromFile('html/Index');
    template.WEB_APP_MODE = true;          // flag JS biết mình đang chạy web app
    template.LICENSE_KEY = params.key || '';  // truyền vào template
    return template
      .evaluate()
      .setTitle('Wecha POS — Bán hàng dễ, quản thuế nhàn')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }

  // Mode 2: ?info=1 → hiện landing giới thiệu (cho marketing share link)
  var html = '<!DOCTYPE html>'
    + '<html lang="vi">'
    + '<head>'
    + '<meta charset="UTF-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>Wecha POS — Bán hàng dễ, quản thuế nhàn</title>'
    + '<style>'
    + '* { margin:0; padding:0; box-sizing:border-box; }'
    + 'body { font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; background:linear-gradient(135deg,#4CAF50 0%,#2e7d32 100%); min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px; color:#fff; }'
    + '.card { background:rgba(255,255,255,0.95); color:#222; padding:40px 32px; border-radius:20px; max-width:520px; width:100%; box-shadow:0 20px 60px rgba(0,0,0,0.3); text-align:center; }'
    + 'img.logo { width:96px; height:96px; border-radius:18px; margin-bottom:16px; }'
    + 'h1 { font-size:28px; font-weight:800; color:#2e7d32; margin-bottom:8px; }'
    + '.tag { font-size:14px; color:#666; margin-bottom:28px; }'
    + '.feat { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin:20px 0; text-align:left; }'
    + '.feat-item { background:#f5f9f5; padding:14px; border-radius:12px; font-size:13px; }'
    + '.feat-item .icon { font-size:24px; display:block; margin-bottom:6px; }'
    + '.btn { display:inline-block; background:#4CAF50; color:white; padding:14px 32px; border-radius:12px; text-decoration:none; font-weight:700; font-size:15px; margin-top:12px; box-shadow:0 6px 20px rgba(76,175,80,0.4); transition:transform 0.2s; }'
    + '.btn:hover { transform:translateY(-2px); }'
    + '.btn-zalo { background:#0068FF; box-shadow:0 6px 20px rgba(0,104,255,0.4); margin-left:8px; }'
    + '.footer { margin-top:24px; font-size:12px; color:#999; }'
    + '.footer a { color:#1a73e8; text-decoration:none; }'
    + '</style>'
    + '</head>'
    + '<body>'
    + '<div class="card">'
    + '<img src="https://wecha.vn/wp-content/uploads/2025/07/cropped-logo-wecha.png" class="logo" alt="Wecha">'
    + '<h1>Wecha POS</h1>'
    + '<div class="tag">Bán hàng dễ — Quản thuế nhàn · Mua 1 lần dùng trọn đời</div>'
    + '<div class="feat">'
    + '<div class="feat-item"><span class="icon">🛒</span><strong>POS bán hàng</strong><br>Tạo đơn nhanh, in hoá đơn, tích điểm khách</div>'
    + '<div class="feat-item"><span class="icon">📦</span><strong>Quản lý kho</strong><br>NL/BTP, nhập xuất, cảnh báo tồn thấp</div>'
    + '<div class="feat-item"><span class="icon">💸</span><strong>Sổ thu chi</strong><br>Theo dõi dòng tiền, nhiều ví</div>'
    + '<div class="feat-item"><span class="icon">🧮</span><strong>Tính thuế TT 40</strong><br>4 mốc cảnh báo, xuất sổ Excel</div>'
    + '</div>'
    + '<a href="https://docs.google.com/spreadsheets/d/' + getSheetId() + '/edit" target="_blank" class="btn">📊 Mở Google Sheet POS</a>'
    + '<a href="https://zalo.me/3220655805902356836" target="_blank" class="btn btn-zalo">💬 Liên hệ Zalo Wecha để đăng ký</a>'
    + '<div class="footer">'
    + '© 2026 Wecha POS · <a href="https://wecha.vn" target="_blank">wecha.vn</a><br>'
    + 'Đăng ký miễn phí: nhắn tin Zalo OA Wecha'
    + '</div>'
    + '</div>'
    + '</body>'
    + '</html>';

  return HtmlService
    .createHtmlOutput(html)
    .setTitle('Wecha POS — Bán hàng dễ, quản thuế nhàn')
    .setSandboxMode(HtmlService.SandboxMode.IFRAME)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Web App handler — POST request (placeholder).
 * Letri sẽ dùng cho webhook nội bộ nếu cần (vd Sepay test).
 */
function doPost(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      success: true,
      message: 'Wecha POS Web App nhận POST request',
      received_at: new Date().toISOString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
