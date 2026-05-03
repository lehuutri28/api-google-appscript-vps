# Apps Script Client — Wecha POS v4

Client mỏng chạy trong Google Sheet. Backend NestJS tại `https://api.phache.com.vn`.

## Cấu trúc

```
apps-script-readable/
├── appsscript.json     # Manifest GAS (V8 runtime, OAuth scopes)
├── .clasp.json         # clasp config — điền scriptId trước khi push
├── Code.gs             # onOpen() menu + entry handlers
├── src/
│   ├── Config.gs       # API URL base64, PropertiesService wrappers
│   ├── ErrorMapper.gs  # HTTP code → tiếng Việt
│   ├── ApiClient.gs    # HMAC-SHA256 + nonce + retry
│   ├── UiHelpers.gs    # toast, dialog, include()
│   ├── Wizard.gs       # Onboarding 4 bước
│   ├── PosUI.gs        # /v1/pos/* wrappers
│   ├── ThueUI.gs       # /v1/tax/* + /v1/finance/* wrappers
│   ├── HeThong.gs      # Link HRM/ERP/Phachê
│   └── Triggers.gs     # onEdit, time-driven sync
└── html/
    ├── KieuDang.html   # CSS Wecha Crystal Glass (dùng chung)
    ├── Index.html      # SPA root + router hash-based
    ├── ApiClientJs.html# JS bridge google.script.run → GAS.xxx()
    ├── 01-Login.html   # Wizard kích hoạt + onboarding
    ├── 02-POS.html     # POS bán hàng chính
    ├── 03-Thue.html    # Thuế & cảnh báo ngưỡng
    ├── 04-KhuyenMai.html
    ├── 05-BaoCao.html
    ├── 06-ThuChi.html
    ├── 07-Kho.html
    ├── 08-Menu.html
    ├── 09-KhachHang.html
    └── 10-CaiDat.html
```

## Deploy lên Google Sheet (lần đầu)

### Bước 1 — Cài clasp

```bash
npm install -g @google/clasp
clasp login
```

### Bước 2 — Tạo Sheet template mới

1. Vào https://sheets.google.com → tạo Sheet mới
2. Đặt tên: `Wecha POS Template`
3. Vào Extensions → Apps Script
4. Copy Script ID từ URL: `https://script.google.com/home/projects/[SCRIPT_ID]/edit`

### Bước 3 — Điền Script ID

Mở `.clasp.json`, thay `ĐIỀN_SCRIPT_ID_CỦA_SHEET_TEMPLATE_VÀO_ĐÂY`:

```json
{
  "scriptId": "1BxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxXXX",
  "rootDir": "."
}
```

### Bước 4 — Push code

```bash
cd apps-script-client/apps-script-readable
clasp push
```

### Bước 5 — Deploy web app (cho HtmlService)

```bash
clasp deploy --description "v4.0.0"
```

### Bước 6 — Mở Sheet và test

1. Reload Sheet (F5)
2. Menu "📊 Wecha POS @wecha.vn" sẽ xuất hiện
3. Click "🚀 Khởi tạo & Kích hoạt phần mềm"
4. Nhập license key test: liên hệ team Wecha

## Bảo mật

| Lớp | Cơ chế |
|-----|--------|
| 1 | License key bind sheet_id — backend trả 403 nếu mismatch |
| 2 | HMAC-SHA256 signature mỗi request (timestamp + nonce) |
| 3 | Apps Script obfuscated ở bản production (Sprint 6) |

## API URL

URL được encode base64 chunks trong `src/Config.gs`. KHÔNG hardcode trực tiếp.

Dev: `http://localhost:3110`
Prod: `https://api.phache.com.vn` (decode từ chunks)

## Cần Letri quyết

- [ ] Script ID của Sheet template chính thức
- [ ] Số Zalo Wecha hỗ trợ (thay `0901234567` trong `ErrorMapper.gs`)
- [ ] Link Zalo OA Wecha (thay trong `HeThong.gs` → `moHoTroZalo()`)
- [ ] Logo Wecha PNG thật (hiện dùng emoji 🍵 tạm)

## Sprint tiếp theo

- Sprint 5: Wire đủ API endpoints còn thiếu (inventory, reports)
- Sprint 6: Obfuscate → copy sang `apps-script-production/`
- Sprint 6: n8n inject license_key vào Sheet khách tự động
