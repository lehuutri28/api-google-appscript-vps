/**
 * ApiClient.gs — HTTP client lõi gọi backend POS-FNB v4
 *
 * Bảo mật 3 lớp:
 *   1. X-License-Key: license bind với sheet_id, backend verify
 *   2. X-Sheet-Id: backend kiểm tra license có thuộc sheet này không
 *   3. HMAC-SHA256 signature: timestamp + nonce chống replay attack
 *
 * KHÔNG để logic tính toán ở client — chỉ gọi API và hiển thị kết quả.
 */

var API_TIMEOUT_MS = 15000;  // 15s timeout
var API_MAX_RETRY  = 2;       // retry tối đa 2 lần khi 5xx/network error

/**
 * Tạo chữ ký HMAC-SHA256 cho request
 * Secret = license_key + ':' + sheet_id (bind cứng với sheet)
 *
 * @param {Object|null} payload - Request body (hoặc {} nếu GET)
 * @param {string} timestamp - Unix ms
 * @param {string} nonce - UUID ngẫu nhiên
 * @returns {string} Base64-encoded signature
 */
function _hmacSign_(payload, timestamp, nonce) {
  var licenseKey = getLicenseKey();
  var sheetId    = getSheetId();
  if (!licenseKey) {
    throw new Error('LICENSE_NOT_SET');
  }
  var secret = licenseKey + ':' + sheetId;
  var data   = JSON.stringify(payload || {}) + timestamp + nonce;

  // Sử dụng HMAC_SHA_256 của Apps Script (native, không cần lib ngoài)
  var sig = Utilities.computeHmacSha256Signature(
    Utilities.newBlob(data).getBytes(),
    Utilities.newBlob(secret).getBytes()
  );
  return Utilities.base64Encode(sig);
}

/**
 * Hàm gọi API chính (có retry + HMAC sign)
 *
 * @param {string} method - 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
 * @param {string} path   - Ví dụ '/v1/pos/menu'
 * @param {Object|null} payload - Body cho POST/PATCH/PUT
 * @param {number} [retryCount=0] - Internal: đếm số lần retry
 * @returns {Object} Parsed JSON response
 * @throws {ApiError} Khi server trả lỗi
 */
function callApi(method, path, payload, retryCount) {
  retryCount = retryCount || 0;

  var url       = _getApiUrl_() + path;
  var timestamp = Date.now().toString();
  var nonce     = Utilities.getUuid();
  var body      = payload ? JSON.stringify(payload) : undefined;

  var headers = {
    'X-License-Key': getLicenseKey() || '',
    'X-Sheet-Id':    getSheetId(),
    'X-Timestamp':   timestamp,
    'X-Nonce':       nonce,
    'X-Signature':   _hmacSign_(payload || {}, timestamp, nonce),
    'Content-Type':  'application/json',
    'Accept':        'application/json'
  };

  var options = {
    method:              method.toLowerCase(),
    headers:             headers,
    muteHttpExceptions:  true,
    followRedirects:     true
  };

  if (body && method !== 'GET' && method !== 'DELETE') {
    options.payload = body;
  }

  try {
    var response = UrlFetchApp.fetch(url, options);
    var code     = response.getResponseCode();
    var respBody = response.getContentText('UTF-8');

    // Thành công 2xx
    if (code >= 200 && code < 300) {
      if (!respBody || respBody.trim() === '') return {};
      try {
        return JSON.parse(respBody);
      } catch (e) {
        // Response text thuần (vd "OK")
        return { raw: respBody };
      }
    }

    // Server error 5xx → retry
    if (code >= 500 && retryCount < API_MAX_RETRY) {
      Utilities.sleep(1000 * (retryCount + 1)); // backoff: 1s, 2s
      return callApi(method, path, payload, retryCount + 1);
    }

    // Lỗi client hoặc hết retry
    throw new ApiError(code, respBody);

  } catch (e) {
    if (e.name === 'ApiError') throw e;
    // Network error hoặc UrlFetch exception
    if (retryCount < API_MAX_RETRY) {
      Utilities.sleep(1500);
      return callApi(method, path, payload, retryCount + 1);
    }
    // Bọc thành ApiError để ErrorMapper xử lý
    var netErr = new ApiError(0, e.message);
    netErr.isNetworkError = true;
    throw netErr;
  }
}

// === Convenience helpers ===

/**
 * GET /path?key=value&key2=value2
 * @param {string} path
 * @param {Object} [params] - Query string params
 * @returns {Object}
 */
function apiGet(path, params) {
  var fullPath = path;
  if (params) {
    var qs = Object.keys(params)
      .filter(function(k) { return params[k] !== null && params[k] !== undefined; })
      .map(function(k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
      .join('&');
    if (qs) fullPath = path + '?' + qs;
  }
  return callApi('GET', fullPath, null);
}

/**
 * POST /path với body
 * @param {string} path
 * @param {Object} body
 * @returns {Object}
 */
function apiPost(path, body) {
  return callApi('POST', path, body);
}

/**
 * PATCH /path với body (partial update)
 * @param {string} path
 * @param {Object} body
 * @returns {Object}
 */
function apiPatch(path, body) {
  return callApi('PATCH', path, body);
}

/**
 * PUT /path với body (full replace)
 * @param {string} path
 * @param {Object} body
 * @returns {Object}
 */
function apiPut(path, body) {
  return callApi('PUT', path, body);
}

/**
 * DELETE /path
 * @param {string} path
 * @returns {Object}
 */
function apiDelete(path) {
  return callApi('DELETE', path, null);
}

// === Token-bearing variants (M-17.14) — gọi endpoint cần JWT user ===

/**
 * Gọi backend với header Authorization: Bearer <token>.
 * Dùng cho /v1/admin/me, /v1/admin/logout sau khi login.
 */
function _callApiWithToken_(method, path, token, payload) {
  var url       = _getApiUrl_() + path;
  var timestamp = Date.now().toString();
  var nonce     = Utilities.getUuid();
  var body      = payload ? JSON.stringify(payload) : undefined;

  var headers = {
    'Authorization': 'Bearer ' + token,
    'X-License-Key': getLicenseKey() || '',
    'X-Sheet-Id':    getSheetId(),
    'X-Timestamp':   timestamp,
    'X-Nonce':       nonce,
    'X-Signature':   _hmacSign_(payload || {}, timestamp, nonce),
    'Content-Type':  'application/json',
    'Accept':        'application/json'
  };

  var options = {
    method: method.toLowerCase(),
    headers: headers,
    muteHttpExceptions: true,
    followRedirects: true
  };
  if (body && method !== 'GET' && method !== 'DELETE') options.payload = body;

  var response = UrlFetchApp.fetch(url, options);
  var code = response.getResponseCode();
  var respBody = response.getContentText('UTF-8');
  if (code >= 200 && code < 300) {
    if (!respBody || respBody.trim() === '') return {};
    try { return JSON.parse(respBody); } catch (e) { return { raw: respBody }; }
  }
  throw new ApiError(code, respBody);
}

function apiGetWithToken(path, token) {
  return _callApiWithToken_('GET', path, token, null);
}

function apiPostWithToken(path, token, body) {
  return _callApiWithToken_('POST', path, token, body || {});
}

// === Wrappers cụ thể hay dùng ===

/** Lấy thông tin quán hiện tại */
function getCustomerInfo() {
  return apiGet('/v1/customers/me');
}

/** Lấy danh sách chi nhánh */
function getBranches() {
  return apiGet('/v1/admin/branches');
}

/** Lấy menu items theo chi nhánh */
function getMenuItems(branchId, params) {
  params = params || {};
  params.branch_id = branchId || getActiveBranch();
  return apiGet('/v1/pos/menu', params);
}

/** Gửi đơn hàng mới */
function createOrder(orderData) {
  return apiPost('/v1/pos/orders', orderData);
}

/** Lấy thông tin tính thuế hiện tại */
function getTaxSummary(params) {
  return apiGet('/v1/tax/summary', params);
}

/** Lấy số dư các ví — graceful fallback nếu endpoint yêu cầu admin auth */
function getWallets() {
  try {
    return apiGet('/v1/finance/wallets');
  } catch (e) {
    return [];
  }
}
