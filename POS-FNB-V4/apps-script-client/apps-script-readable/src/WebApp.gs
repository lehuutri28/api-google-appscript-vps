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

// Sheet POS chính của Wecha (template + Letri's active sheet)
// Khách click /exec → tự redirect vào Sheet này (mở POS ngay)
var WECHA_POS_SHEET_ID = '1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk';

/**
 * Web App handler — GET request.
 * URL: https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec
 *
 * Mặc định: AUTO redirect vào Sheet POS (mở app ngay).
 * Query `?info=1`: hiện landing giới thiệu thay vì redirect.
 * Query `?sheet=<ID>`: redirect vào sheet ID khác (vd dev/test).
 */
function doGet(e) {
  e = e || {};
  var params = e.parameter || {};
  var sheetId = params.sheet || WECHA_POS_SHEET_ID;
  var sheetUrl = 'https://docs.google.com/spreadsheets/d/' + sheetId + '/edit';

  // Mode 1: redirect ngay vào Sheet (mặc định — Letri yêu cầu)
  if (!params.info) {
    var redirectHtml = '<!DOCTYPE html>'
      + '<html lang="vi"><head>'
      + '<meta charset="UTF-8">'
      + '<meta http-equiv="refresh" content="0; url=' + sheetUrl + '">'
      + '<title>Wecha POS — Đang mở...</title>'
      + '<style>'
      + 'body { font-family:-apple-system,sans-serif; background:linear-gradient(135deg,#4CAF50,#2e7d32); color:white; min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; margin:0; }'
      + 'img { width:96px; height:96px; border-radius:18px; margin-bottom:20px; }'
      + '.spinner { border:4px solid rgba(255,255,255,0.3); border-top-color:white; border-radius:50%; width:40px; height:40px; animation:spin 0.8s linear infinite; margin-top:20px; }'
      + '@keyframes spin { to { transform:rotate(360deg); } }'
      + 'a { color:#fff; text-decoration:underline; margin-top:24px; font-size:14px; }'
      + '</style>'
      + '</head><body>'
      + '<img src="https://wecha.vn/wp-content/uploads/2025/07/cropped-logo-wecha.png" alt="Wecha">'
      + '<h1 style="margin:0;font-size:28px">Đang mở Wecha POS...</h1>'
      + '<div class="spinner"></div>'
      + '<a href="' + sheetUrl + '" target="_top">Nhấn vào đây nếu không tự chuyển</a>'
      + '<script>setTimeout(function(){ window.top.location.href = "' + sheetUrl + '"; }, 100);</script>'
      + '</body></html>';

    return HtmlService
      .createHtmlOutput(redirectHtml)
      .setTitle('Wecha POS — Đang mở...')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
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
