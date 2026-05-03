# Wecha SaaS — Apps Script Skeleton

> Template client Google Sheet cho mọi app Wecha SaaS.
> Học từ POS-FNB v4 (src/*.gs). Áp dụng cho HRM, LMS, ERP.
> Cập nhật: 2026-05-03 | Version: 1.0

---

## Cấu trúc folder Apps Script readable

Khi dùng `clasp` để quản lý code locally, tổ chức như sau:

```
apps-script-readable/
├── src/
│   ├── Code.gs            # Entry: onOpen(), doGet(), moApp(), khoiTaoVaCapQuyen()
│   ├── Auth.gs            # Login/logout/session — hashPassword, login, validateSession
│   ├── Config.gs          # API URL obfuscated + HMAC secret + constants
│   ├── Constants.gs       # SHEET_NAMES, hằng số app (đổi theo nghiệp vụ)
│   ├── KhoiTao.gs         # setupAllSheets() — tạo N sheet + seed demo data
│   ├── RBAC.gs            # getUserPermissions(), hasPermission()
│   ├── SheetUtils.gs      # sheetToJSON(), appendToSheet(), updateRowById(), generateId()
│   │
│   ├── XuLyCaiDat.gs      # Đọc/ghi sheet CaiDat — shop_name, logo_url, key
│   ├── XuLyChiNhanh.gs    # CRUD chi nhánh (nếu app có multi-branch)
│   │
│   └── XuLy[Domain].gs    # Module nghiệp vụ riêng (đổi theo app)
│       # POS-FNB: XuLyDonHang, XuLyMenu, XuLyKho, XuLyKhachHang, XuLyKhuyenMai
│       # HRM:     XuLyChamCong, XuLyLuong, XuLyCa, XuLyNghiPhep
│       # LMS:     XuLyKhoaHoc, XuLyBaiHoc, XuLyHocVien, XuLyChungChi
│       # ERP:     XuLyKeToan, XuLyThuChi, XuLyKho, XuLyBaoCao
│
├── html/
│   ├── Index.html         # Entry point SPA — load KieuDang + SpaRouter
│   ├── KieuDang.html      # Crystal Glass CSS — matcha green #4CAF50
│   ├── SpaRouter.html     # Client-side routing theo URL hash
│   ├── TienIchJS.html     # Shared JS utilities (format số, ngày, toast)
│   │
│   ├── SpaPages_Auth.html     # Trang login + màn hình chờ
│   ├── SpaPages_CaiDat.html   # Trang cài đặt: key, shop info, logo
│   ├── SpaPages_Admin.html    # Admin panel (quản lý user, roles)
│   │
│   └── SpaPages_[Domain].html # Pages theo nghiệp vụ
│       # POS: _POS, _Menu, _DonHang, _Kho, _KH, _KM, _BC, _Thue, _Chuoi
│       # HRM: _ChamCong, _Luong, _Ca, _NghiPhep, _BC_Luong
│       # LMS: _KhoaHoc, _BaiHoc, _HocVien, _TienDo, _ChungChi
│       # ERP: _KeToan, _ThuChi, _Kho, _BaoCao, _Thue
│
└── appsscript.json        # clasp manifest
```

---

## Config.gs — dấu URL backend

**Vấn đề:** Apps Script là Google-hosted, khách có thể xem source nếu có quyền editor. Cần obfuscate URL backend để không lộ địa chỉ server.

```javascript
// Config.gs — SKELETON

// URL backend dạng base64 chunks, ghép lại khi runtime
// KHÔNG ghi URL thẳng vào code — khách không biết server thật
var _API_PARTS = [
  'aHR0cHM6Ly9hcGkt',   // https://api-
  'cG9zLnBoYWNoZS5j',   // pos.phache.c
  'b20udm4v',            // om.vn/
  'djE='                 // v1
];

/**
 * Trả về API base URL.
 * Khách không đọc được URL server từ code này nếu xem source.
 */
function getApiBaseUrl() {
  return _API_PARTS.map(function(p) {
    return Utilities.newBlob(
      Utilities.base64Decode(p)
    ).getDataAsString();
  }).join('');
}

// Timeout và retry config
var API_CONFIG = {
  TIMEOUT_MS: 30000,     // 30 giây
  MAX_RETRIES: 3,
  RETRY_DELAY_MS: 1000,
  RATE_LIMIT_WAIT_MS: 2000
};

// App info (thay đổi theo từng app)
var APP_INFO = {
  name: 'Wecha POS',            // đổi: HRM / LMS / ERP
  version: '4.0.0',
  sheet_template_id: '<GOOGLE_SHEET_ID>',  // ID template gốc
  support_email: 'support@wecha.vn',
  support_zalo: 'https://zalo.me/wecha'
};
```

---

## ApiClient.gs — HMAC + retry + nonce

```javascript
// ApiClient.gs — SKELETON

/**
 * Gọi Backend API với HMAC signing + retry logic.
 *
 * @param {string} endpoint - path sau /v1/ (vd: 'pos/menu')
 * @param {string} method   - 'GET' | 'POST' | 'PUT' | 'DELETE'
 * @param {Object} body     - request body (null cho GET)
 * @return {Object}          response parsed JSON
 */
function apiCall(endpoint, method, body) {
  var licenseKey = getLicenseKey();  // từ sheet CaiDat
  if (!licenseKey) throw new Error('Chưa nhập license key. Vào Cài Đặt để nhập.');

  var url = getApiBaseUrl() + '/' + endpoint;
  var nonce = Utilities.getUuid();
  var timestamp = Date.now().toString();

  var payload = body ? JSON.stringify(body) : '';
  var hmacSecret = getHmacSecret();  // lưu trong PropertiesService, không trong sheet

  // Tạo HMAC signature: sha256(method + url + nonce + timestamp + payload)
  var message = [method, url, nonce, timestamp, payload].join(':');
  var signature = computeHmacSha256(message, hmacSecret);

  var options = {
    method: method.toLowerCase(),
    headers: {
      'Content-Type': 'application/json',
      'X-License-Key': licenseKey,
      'X-Nonce': nonce,
      'X-Timestamp': timestamp,
      'X-Hmac-Signature': signature,
    },
    muteHttpExceptions: true,
    payload: payload || undefined
  };

  // Retry logic
  var lastError;
  for (var attempt = 1; attempt <= API_CONFIG.MAX_RETRIES; attempt++) {
    try {
      var response = UrlFetchApp.fetch(url, options);
      var code = response.getResponseCode();

      if (code === 429) {
        // Rate limited — đợi rồi retry
        Utilities.sleep(API_CONFIG.RATE_LIMIT_WAIT_MS * attempt);
        continue;
      }

      var result = JSON.parse(response.getContentText());

      if (!result.success) {
        throw new Error(result.message || 'API error: ' + result.code);
      }

      return result.data;

    } catch (e) {
      lastError = e;
      if (attempt < API_CONFIG.MAX_RETRIES) {
        Utilities.sleep(API_CONFIG.RETRY_DELAY_MS * attempt);
      }
    }
  }

  throw lastError || new Error('API call failed after ' + API_CONFIG.MAX_RETRIES + ' attempts');
}

/**
 * Tính HMAC SHA-256.
 */
function computeHmacSha256(message, secret) {
  var bytes = Utilities.computeHmacSha256Signature(message, secret);
  return bytes.map(function(b) {
    return ('0' + ((b < 0 ? b + 256 : b).toString(16))).slice(-2);
  }).join('');
}
```

---

## Wizard 4 bước — setup lần đầu

Khách nhận sheet template → chạy menu "Khởi tạo" → Wizard 4 bước:

```
Bước 1: Nhập License Key
  → Validate với Backend: GET /v1/license/verify?key=WECHA-...
  → Nếu valid: hiện thông tin plan + ngày hết hạn
  → Lưu key vào sheet CaiDat row "license_key"

Bước 2: Thông tin cửa hàng / tổ chức
  → Nhập: tên quán, địa chỉ, SĐT, logo URL
  → Ghi vào sheet CaiDat
  → Auto preview logo trong sidebar

Bước 3: Ngành nghề / mô hình (THAY ĐỔI theo từng app)
  POS-FNB: loại quán (cà phê / trà sữa / nhà hàng / bánh)
            → load menu template phù hợp
  HRM:     loại tổ chức (quán F&B / cửa hàng bán lẻ / văn phòng)
            → load shift template phù hợp
  LMS:     loại khoá học (pha chế / mở quán / kế toán)
            → load curriculum template phù hợp
  ERP:     loại doanh nghiệp (hộ KD / công ty TNHH / cổ phần)
            → cấu hình thuế + sơ đồ TK phù hợp

Bước 4: Chi nhánh đầu tiên
  → Nhập: tên chi nhánh, địa chỉ, người quản lý
  → Ghi vào sheet ChiNhanh
  → App sẵn sàng hoạt động
```

**Code wizard trong `KhoiTao.gs`:**
```javascript
// Hàm entry — gọi từ menu
function runWizard() {
  var ui = SpreadsheetApp.getUi();
  // Mở modal dialog chứa SPA wizard
  var html = HtmlService.createHtmlOutputFromFile('Index')
    .setWidth(800).setHeight(600);
  // Pass initial page = wizard_step_1
  ui.showModalDialog(html, 'Thiết lập ban đầu — Wecha [APP_NAME]');
}
```

---

## Sheet schema — 29-32 sheets chuẩn POS-FNB

Tham khảo `src/Constants.gs` (SHEET_NAMES) + `src/KhoiTao.gs` (SHEET_HEADERS).

**Nhóm sheets bắt buộc (mọi app):**

| Sheet name | Tiếng Việt hiển thị | Key English | Ghi chú |
|------------|---------------------|-------------|---------|
| `NguoiDung` | Người Dùng | users | Auth + RBAC |
| `ChucVu` | Chức Vụ | roles | |
| `Quyen` | Quyền | permissions | 29 quyền |
| `QuyenChucVu` | Quyền Chức Vụ | role_perms | |
| `Sessions` | Phiên Đăng Nhập | sessions | TTL 6h |
| `CaiDat` | Cài Đặt | settings | key, shop_name, logo_url |
| `CaiDatCN` | Cài Đặt Chi Nhánh | branch_settings | |
| `ChiNhanh` | Chi Nhánh | branches | |

**Nhóm sheets domain (thêm theo nghiệp vụ):**

- POS-FNB: Menu, DanhMuc, KhoNguyenLieu, DonHang, KhachHang, KhuyenMai, ThuChi, CauHinhThue...
- HRM: NhanVien, Ca, ChamCong, BangLuong, NghiPhep, HopDongLaoDong...
- LMS: KhoaHoc, BaiHoc, HocVien, TienDo, ChungChi, CauHoi, KetQuaThi...
- ERP: TaiKhoanKeToan, NhatKyChungTu, HoaDon, HangTonKho, BaoCaoTC...

**Quy tắc headers:**
- Dòng 1 = headers tiếng Anh (key, dùng trong code)
- Tên sheet = tiếng Việt (người dùng đọc)
- Cột đầu tiên LUÔN là `id`
- Cột cuối thường là `created_at` hoặc `updated_at`

---

## appsscript.json — manifest chuẩn

```json
{
  "timeZone": "Asia/Ho_Chi_Minh",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  },
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/script.container.ui",
    "https://www.googleapis.com/auth/drive.readonly",
    "https://www.googleapis.com/auth/cache",
    "https://www.googleapis.com/auth/script.external_request"
  ]
}
```

**Lưu ý:** `access: ANYONE_ANONYMOUS` cho phép Web App /exec truy cập không cần Google login. Bảo mật qua license key.

---

## Brand UI Crystal Glass — bắt buộc

Tham chiếu file master: `src/KieuDang.html` (POS-FNB v4).

**Màu chuẩn:**
```css
--color-primary: #4CAF50;    /* matcha green */
--color-secondary: #8B5E3C;  /* brown */
--color-accent: #D4A373;     /* tea gold */
--bg-image: url('https://phache.com.vn/bg-pattern.jpg');
```

**Font:**
```css
font-family: 'Be Vietnam Pro', 'Lexend', sans-serif;
```

**NGHIÊM CẤM:** indigo, purple, Segoe UI, bất kỳ màu không trong palette trên.

**Logo:**
- Đọc từ `CaiDat.logo_url` (sheet của khách)
- Fallback: Wecha default logo
- Kích thước: splash 72×72px, header brand-mini 28×28px

---

## Dark mode rule

- Icon `☀️` = light mode đang bật
- Icon `🌙` = dark mode đang bật
- Nền sáng + icon `🌙` = BUG (memory: `feedback_dark_mode_must_be_dark.md`)
- KHÔNG động `maxglass-light` class khi toggle dark mode
- Test cả 2 theme trước khi deploy
