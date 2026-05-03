# Auto-cấp PosKey + Wizard 4 bước — End-to-End Flow

**Updated**: 2026-05-03 sau khi deploy 8 endpoint license + customer-me + industry + branches

---

## 🎯 Tổng quan 2 luồng

### Luồng A: Khách MỚI đăng ký qua landing (FE chưa làm)

```
[Khách điền form landing] → POST /v1/public/orders
  → orderToken (8 ký tự A-Z0-9)
  → backend ghi apipos_lic_orders (status=pending)
  → response: order_token + final_amount

[Apply mã KM] → POST /v1/public/orders/:token/promo
  - free_lifetime / free_1m → status=paid + license tự cấp ⭐
  - percent / amount → trừ tiền, giữ pending
  - không hợp lệ → 400 lỗi tiếng Việt

[Trả phí] → GET /:token/qr → VietQR image (970436-1152189999)
  Khách CK → Sepay webhook → POST /v1/webhooks/bank/sepay
    → match memo "WECHA <token>" + amount → status=paid + license cấp

[Polling] → GET /:token/status mỗi 3s
  → khi status=paid → response có pos_key + sheet_url
  → FE hiển thị "Đăng ký thành công, đây là key của bạn"
```

### Luồng B: Khách kích hoạt key trong Apps Script Wizard

```
[Khách mở Wecha POS Sheet → menu Khởi tạo]
  → Apps Script moWizardOnboarding()
  → wizard_loadExistingConfig() đọc Sheet CaiDat

  Nếu setup_done=1 → mở Dashboard POS thẳng (KHÔNG hiện Wizard)
  Nếu chưa → router goto bước CHƯA hoàn thành
```

#### Bước 1 — Kích hoạt license

```
User nhập key WECHA-XXXX-XXXX-XXXX → bấm "🚀 Kích hoạt"
  ↓
Apps Script wizard_activateLicense()
  ↓
POST /v1/license/activate
  Body: { license_key, sheet_id }
  → backend lookup apipos_lic_keys
  → verify active=true + chưa hết hạn
  → upsert apipos_lic_sheet_bindings (license_id + sheet_id)
  → update last_used_at
  → return { plan, expiry_date, license_key, bound_at }
  ↓
Apps Script:
  - setLicenseKey() vào DocumentProperties
  - caiDat_setMany() ghi LICENSE_KEY/PLAN/EXPIRY/BOUND_AT/ACTIVATED_AT vào Sheet CaiDat
  - goto Bước 2
```

#### Bước 2 — Thông tin quán

```
User điền: tên quán, sđt, zalo, địa chỉ
  ↓ (mỗi field onBlur 600ms)
Apps Script wizard_saveDraft(KEY, value) → caiDat_set ngay vào Sheet CaiDat
  ↓ User bấm "Tiếp tục →"
PATCH /v1/customers/me
  Header: X-License-Key
  Body: { ten_quan, sdt, zalo, dia_chi }
  → LicenseKeyGuard verify → resolve customerId
  → CustomerMeService update (map ten_quan→business_name, dia_chi→address, zalo→zalo_phone)
  → return updated customer
  ↓
Apps Script wizard_saveCustomerInfo() ghi BUSINESS_NAME/PHONE/ZALO_PHONE/ADDRESS vào CaiDat
  → goto Bước 3
```

#### Bước 3 — Chọn nhóm ngành

```
Apps Script load list:
  GET /v1/admin/industry-groups (public, không cần auth)
  → trả 5 nhóm DB seed: I/II/III/IV/V (TT 40/2021)
  ↓
User chọn 1 nhóm (vd "Sản xuất, ăn uống" = code III)
  ↓ Bấm "Tiếp tục →"
PATCH /v1/customers/me/industry
  Header: X-License-Key
  Body: { industry_code: "III" }
  → backend verify code tồn tại + isActive trong DB
  → update apipos_customers.industry_code
  ↓
caiDat_set INDUSTRY_CODE → goto Bước 4
```

#### Bước 4 — Tạo chi nhánh đầu tiên

```
User nhập: tên chi nhánh, địa chỉ, sđt
  ↓ Bấm "🎉 Hoàn tất"
POST /v1/admin/branches
  Header: X-License-Key
  Body: { ten_cn, dia_chi, sdt }
  → BranchesService.create
  → auto is_main=true (vì branch đầu tiên)
  → return branch.id
  ↓
caiDat_setMany BRANCH_DEFAULT_ID/NAME/ADDRESS/PHONE + SETUP_DONE=1 + SETUP_AT
setSetupDone(true) trong DocumentProperties
setActiveBranch(branch.id) trong UserProperties
  ↓
navigateTo('pos') → vào Dashboard POS
```

---

## 📋 Sheet CaiDat — Source of Truth

Sheet `CaiDat` tự tạo trong Spreadsheet ngay sau Bước 1. Schema 2 cột (Key | Value):

| Key | Mô tả | Set bởi |
|---|---|---|
| `LICENSE_KEY` | License key đã active | Bước 1 |
| `LICENSE_PLAN` | trial / 1m / 6m / 1y / lifetime | Bước 1 |
| `LICENSE_EXPIRY` | ISO date hoặc rỗng (lifetime) | Bước 1 |
| `LICENSE_BOUND_AT` | Khi license bind sheet này | Bước 1 |
| `SHEET_ID` | ID Spreadsheet hiện tại | Bước 1 |
| `ACTIVATED_AT` | Timestamp khi kích hoạt thành công | Bước 1 |
| `BUSINESS_NAME` | Tên quán | Bước 2 |
| `PHONE` | Số điện thoại quán | Bước 2 |
| `ZALO_PHONE` | Sđt Zalo (nhận cảnh báo thuế) | Bước 2 |
| `ADDRESS` | Địa chỉ quán | Bước 2 |
| `CUSTOMER_INFO_AT` | Khi lưu Bước 2 | Bước 2 |
| `INDUSTRY_CODE` | I / II / III / IV / V | Bước 3 |
| `INDUSTRY_AT` | Khi lưu Bước 3 | Bước 3 |
| `BRANCH_DEFAULT_ID` | UUID chi nhánh chính | Bước 4 |
| `BRANCH_DEFAULT_NAME` | Tên chi nhánh | Bước 4 |
| `BRANCH_DEFAULT_ADDRESS` | Địa chỉ chi nhánh | Bước 4 |
| `BRANCH_DEFAULT_PHONE` | Sđt chi nhánh | Bước 4 |
| `SETUP_DONE` | "1" nếu cả 4 bước xong | Bước 4 |
| `SETUP_AT` | Timestamp setup hoàn tất | Bước 4 |

**Draft keys** (lưu khi user gõ chưa bấm Tiếp tục):
- `LICENSE_KEY_DRAFT` — key user đang gõ chưa kích hoạt

---

## 🔁 Auto-load + Auto-save behavior

### Auto-load (khi mở Wizard lần thứ 2+)

`wizard_loadExistingConfig()` trả:
```json
{
  "config": { "LICENSE_KEY": "...", "BUSINESS_NAME": "...", ... },
  "status": {
    "step1_license": true,
    "step2_customer": true,
    "step3_industry": false,
    "step4_branch": false,
    "setup_done": false
  },
  "next_step": 3
}
```

Frontend `01-Login.html onMount_login`:
1. Bind onBlur + onInput debounce 600ms cho 8 input → tự `wizard_saveDraft`
2. Auto-fill 8 input từ config có sẵn
3. Banner "✅ Đã khôi phục dữ liệu trước đó"
4. Goto bước `next_step` (skip bước đã hoàn thành)

### Auto-save (mỗi field user gõ)

```javascript
// Whitelist field name chống ghi bậy:
ALLOWED = ['BUSINESS_NAME', 'PHONE', 'ZALO_PHONE', 'ADDRESS',
           'INDUSTRY_CODE',
           'BRANCH_DEFAULT_NAME', 'BRANCH_DEFAULT_ADDRESS', 'BRANCH_DEFAULT_PHONE',
           'LICENSE_KEY_DRAFT'];

el.addEventListener('blur', debounce(() => {
  GAS.saveDraft(key, el.value);  // → wizard_saveDraft → caiDat_set
}, 600));
```

→ Đóng dialog giữa chừng → mở lại → tự fill cái đã gõ.

---

## 🔧 8 Endpoint backend phục vụ Wizard

| # | Method | Path | Auth | Mô tả |
|---|---|---|---|---|
| 1 | POST | `/v1/license/activate` | Public | Kích hoạt key + bind sheet |
| 2 | GET | `/v1/admin/industry-groups` | Public | List 5 nhóm ngành TT 40 |
| 3 | GET | `/v1/customers/me` | LicenseKeyGuard | Lấy info quán |
| 4 | PATCH | `/v1/customers/me` | LicenseKeyGuard | Cập nhật info quán |
| 5 | PATCH | `/v1/customers/me/industry` | LicenseKeyGuard | Set nhóm ngành |
| 6 | POST | `/v1/admin/branches` | LicenseKeyGuard | Tạo chi nhánh |
| 7 | GET | `/v1/admin/branches` | LicenseKeyGuard | List chi nhánh |
| 8 | POST | `/v1/license/admin/...` | AdminJwtGuard | (CRUD admin Letri qua Swagger) |

**LicenseKeyGuard** (`src/common/guards/license-key.guard.ts`):
- Đọc header `X-License-Key`
- Lookup `apipos_lic_keys` → verify `active=true` + chưa expired
- Set `req.customerId` từ license.customerId
- Update `last_used_at` async (fire-and-forget)
- Throw `UnauthorizedException` nếu fail

---

## 🛡️ Reset workflow (Letri muốn đăng ký lại từ đầu)

`wizard_reset()` (Apps Script):
- `setLicenseKey('')` → xoá DocumentProperties LICENSE_KEY
- `setSetupDone(false)`
- `caiDat_delete('LICENSE_KEY')` + `caiDat_delete('SETUP_DONE')`
- KHÔNG xoá Sheet CaiDat (giữ làm backup)

→ Mở lại Wizard → quay về Bước 1 nhập key mới.

---

## 🔗 Reference

- API reference đầy đủ: `03-api-reference.md`
- Backend code: `POS-FNB-V4/backend/src/modules/{license,customer-me,branches,tax}/`
- Apps Script: `POS-FNB-V4/apps-script-client/apps-script-readable/src/{Wizard,CaiDat,Config}.gs`
- HTML: `POS-FNB-V4/apps-script-client/apps-script-readable/html/01-Login.html`
- Memory rules: `feedback_ui_logo_shop_dynamic.md` (Sheet CaiDat dynamic)
