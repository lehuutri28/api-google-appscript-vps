/**
 * ErrorMapper.gs — Ánh xạ lỗi HTTP → tiếng Việt thân thiện
 *
 * Khách F&B không cần hiểu 401/403, cần biết phải làm gì tiếp theo.
 * Mọi lỗi đều có "hành động gợi ý" để khách tự xử lý trước khi gọi support.
 */

// Số Zalo hỗ trợ Wecha (hiển thị trong thông báo lỗi)
var WECHA_SUPPORT_ZALO = 'https://zalo.me/3220655805902356836';

/**
 * Class lỗi API tùy chỉnh
 */
function ApiError(code, body) {
  this.code = code;
  this.body = body;
  this.message = mapErrorMessage(code, body);
  this.name = 'ApiError';
}

/**
 * Ánh xạ mã lỗi HTTP → thông báo tiếng Việt thân thiện
 * @param {number} code - HTTP status code
 * @param {string} body - Response body (có thể chứa thêm chi tiết)
 * @returns {string} Thông báo tiếng Việt
 */
function mapErrorMessage(code, body) {
  // Thử parse body để lấy message chi tiết từ backend
  var detail = '';
  try {
    var parsed = JSON.parse(body);
    detail = parsed.message || parsed.error || '';
  } catch (e) {
    // body không phải JSON, bỏ qua
  }

  switch (code) {
    case 400:
      return detail
        ? 'Dữ liệu không hợp lệ: ' + detail
        : 'Thông tin nhập vào không đúng. Vui lòng kiểm tra lại.';

    case 401:
      return 'License key không hợp lệ hoặc đã hết hạn.\n' +
             'Liên hệ Zalo hỗ trợ Wecha: ' + WECHA_SUPPORT_ZALO;

    case 403:
      if (detail && detail.indexOf('sheet') !== -1) {
        return 'License này không thuộc Sheet hiện tại.\n' +
               'Mỗi license chỉ dùng được 1 Sheet. Liên hệ Zalo: ' + WECHA_SUPPORT_ZALO;
      }
      if (detail && detail.indexOf('expir') !== -1) {
        return 'License đã hết hạn sử dụng.\n' +
               'Gia hạn để tiếp tục: liên hệ Zalo ' + WECHA_SUPPORT_ZALO;
      }
      return 'Không có quyền thực hiện thao tác này.\n' +
             'Liên hệ admin quán hoặc Wecha: ' + WECHA_SUPPORT_ZALO;

    case 404:
      return 'Không tìm thấy dữ liệu yêu cầu.\n' +
             'Có thể đã bị xóa hoặc chưa được tạo.';

    case 409:
      return detail || 'Dữ liệu bị trùng lặp. Kiểm tra lại thông tin đã nhập.';

    case 422:
      return detail
        ? 'Lỗi validation: ' + detail
        : 'Dữ liệu không đúng định dạng yêu cầu.';

    case 429:
      return 'Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn.\n' +
             'Vui lòng chờ vài giây rồi thử lại. Quota reset lúc 00:00.';

    case 500:
    case 502:
    case 503:
      return 'Hệ thống đang bảo trì hoặc gặp sự cố.\n' +
             'Vui lòng thử lại sau 5 phút. Nếu vẫn lỗi liên hệ Zalo: ' + WECHA_SUPPORT_ZALO;

    case 504:
      return 'Kết nối đến server quá lâu (timeout).\n' +
             'Kiểm tra mạng internet và thử lại.';

    default:
      if (code >= 500) {
        return 'Lỗi server (mã ' + code + '). Thử lại sau hoặc liên hệ Zalo: ' + WECHA_SUPPORT_ZALO;
      }
      return 'Đã xảy ra lỗi (mã ' + code + '). Vui lòng thử lại.';
  }
}

/**
 * Xử lý lỗi network (không kết nối được)
 * @returns {string}
 */
function networkErrorMessage() {
  return 'Không kết nối được đến máy chủ.\n' +
         'Kiểm tra kết nối internet và thử lại.\n' +
         '(Nếu đang dùng VPN, thử tắt VPN)';
}

/**
 * Hiển thị lỗi thân thiện cho user (qua UiHelpers)
 * @param {ApiError|Error} err
 */
function showFriendlyError(err) {
  var msg;
  if (err instanceof ApiError || err.name === 'ApiError') {
    msg = err.message;
  } else if (err.message && err.message.indexOf('UrlFetch') !== -1) {
    msg = networkErrorMessage();
  } else {
    msg = err.message || 'Lỗi không xác định. Vui lòng thử lại.';
  }
  showToast('Lỗi', msg, 'error');
}
