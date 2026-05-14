# Kiến trúc PHACHE API — Hide Code (POS-FNB-V4)

> Ngày: 13/5/2026 · Owner: Letri · Build: C13
> Mục đích: Ẩn 80% logic core trên VPS, mỗi khách giữ data ở Sheet riêng, đối thủ clone Apps Script chỉ thấy "build payload → POST → parse response"

---

## 1. Sơ đồ tổng

```
┌─────────────────────────────────────────────────────────────┐
│  KHÁCH HÀNG (mỗi khách 1 license + 1 Google Sheet riêng)   │
│                                                              │
│  [Sheet khách A]    [Sheet khách B]    [Sheet khách C]      │
│       │                  │                  │                │
│       └──────┬───────────┴──────────────────┘                │
│              │                                                │
│              ▼                                                │
│  ┌─────────────────────────────────────────┐                 │
│  │  APPS SCRIPT WEB APP (UI 20%)           │                 │
│  │  • Sheet I/O                            │                 │
│  │  • Glass UI (modal, banner, spinner)    │                 │
│  │  • Build payload → POST API             │                 │
│  │  • Receive response → ghi Sheet riêng   │                 │
│  │  • Feature flag FEATURE_VPS_* fallback  │                 │
│  └─────────────────────────────────────────┘                 │
└──────────────┬───────────────────────────────────────────────┘
               │ HTTPS POST
               │ Headers:
               │   X-Wecha-License: WECHA-xxxx-xxxx-xxxx
               │   X-Wecha-Signature: HMAC-SHA256(body, HMAC_SECRET)
               │ Body: { input từ sheet khách }
               ▼
┌─────────────────────────────────────────────────────────────┐
│  VPS phache.com.vn — PHACHE API (Compute 80%)               │
│  /opt/phache-pos/backend  ·  PM2 phache-api  ·  port 3110   │
│                                                              │
│  ┌─────────────────────────────────────────┐                 │
│  │  Guard chain                             │                 │
│  │  1. HmacGuard verify signature           │                 │
│  │  2. License verify (DB apipos_lic_keys)  │                 │
│  │  3. Rate limit per license               │                 │
│  └─────────────────────────────────────────┘                 │
│                  │                                            │
│                  ▼                                            │
│  ┌─────────────────────────────────────────┐                 │
│  │  COMPUTE SERVICES (LOGIC ẨN)             │                 │
│  │  • compute-cost      (giá vốn)           │                 │
│  │  • compute-finalize  (chốt đơn)          │                 │
│  │  • compute-tax-nd68  (thuế)              │                 │
│  │  • compute-promo     (KM stack)          │                 │
│  │  • compute-rank      (hạng VIP)          │                 │
│  └─────────────────────────────────────────┘                 │
│                  │                                            │
│                  ▼                                            │
│  ┌─────────────────────────────────────────┐                 │
│  │  DB phache_pos_db (Postgres :5433)      │                 │
│  │  CHỈ chứa:                               │                 │
│  │  • apipos_lic_keys     (license)         │                 │
│  │  • apipos_tax_*        (config thuế)     │                 │
│  │  • apipos_pos_audit    (HASH payload)    │                 │
│  │  • idempotency_keys                      │                 │
│  │  ❌ KHÔNG menu/recipe/KH/order khách    │                 │
│  └─────────────────────────────────────────┘                 │
│                  │                                            │
│                  ▼ Response JSON (KHÔNG ghi data khách)      │
└──────────────────┬───────────────────────────────────────────┘
                   │
                   ▼ Apps Script ghi vào Sheet RIÊNG của khách
```

---

## 2. Luật bất khả xâm phạm

### Luật 1 — Stateless compute
- Backend nhận payload từ Apps Script → tính → trả response
- **CẤM** lưu data khách (menu, recipe, KH, order, NL...) vào DB
- DB chỉ giữ: license, tax config, audit hash, idempotency key

### Luật 2 — Mỗi khách 1 sheet riêng = SoT (Source of Truth) của khách đó
- Sheet là nguồn truth của data nghiệp vụ
- Apps Script đọc/ghi sheet sau khi nhận response API
- Backend KHÔNG biết menu của khách trông như thế nào

### Luật 3 — HMAC + License double check
- Mọi request POST `/v1/pos/compute/*` phải có:
  - `X-Wecha-License`: license key của khách
  - `X-Wecha-Signature`: HMAC-SHA256(body, HMAC_SECRET shared)
- Backend verify cả 2 trước khi compute. Sai 1 trong 2 → 401.

### Luật 4 — Fallback Sheet khi VPS fail
- Apps Script gọi API có timeout 5s
- Nếu fail/timeout → fallback đọc/ghi Sheet trực tiếp (logic cũ M-17.x)
- Toggle qua PropertiesService: `FEATURE_VPS_COST_RECIPE = true/false`
- Letri có thể rollback bất kỳ lúc nào không cần redeploy

### Luật 5 — Audit hash, không audit raw
- Mỗi compute call ghi `apipos_pos_audit`:
  - `license_id` (FK license)
  - `endpoint`
  - `payload_hash` = SHA-256(body) base64 — KHÔNG raw body
  - `response_hash` (optional)
  - `duration_ms`
  - `created_at`
- VPS bị hack → đối thủ KHÔNG có raw data khách

### Luật 6 — Tenant isolation qua License
- 1 license = 1 sheet (memory `rule_license_key_bind_strict_1_to_1.md`)
- Backend dùng `license_id` làm scope mọi operation
- KHÔNG share data giữa license khác nhau

### Luật 7 — Deploy phải qua safe-deploy.sh
- Memory `feedback_no_bypass_safe_deploy_confirm.md`
- Letri tự gõ "YES DEPLOY" terminal
- CẤM scp file + ssh pm2 restart trực tiếp
- CẤM bypass bằng expect/printf/heredoc

### Luật 7.5 — Per-license HMAC_SECRET (chống đối thủ giả mua)

**Threat:** Đối thủ mua 1 license → mở Apps Script editor → VIEW source → tìm HMAC_SECRET → giả request cho license khác.

**Defense (5 lớp):**

1. **Mỗi license 1 HMAC_SECRET riêng:**
   - Khi cấp license → backend sinh `crypto.randomBytes(32).hex()` → lưu `apipos_lic_keys.hmac_secret` (encrypted at rest qua pgcrypto)
   - Migration M-18.0a: `ALTER TABLE apipos_lic_keys ADD COLUMN hmac_secret_encrypted bytea`

2. **HMAC_SECRET lưu `PropertiesService` Apps Script, KHÔNG trong source code:**
   - Khi khách activate license → Apps Script gọi `POST /v1/pos/license/bootstrap` lấy về HMAC_SECRET của license đó
   - `PropertiesService.getScriptProperties().setProperty('HMAC_SECRET', secret)`
   - Đối thủ view source Apps Script chỉ thấy: `PropertiesService.getScriptProperties().getProperty('HMAC_SECRET')` — KHÔNG thấy value
   - Google encrypt PropertiesService at rest, chỉ owner script đọc được

3. **Backend lookup secret per license:**
   ```
   POST /v1/pos/compute/recipe-cost
   Headers: X-Wecha-License: LIC_AAA
            X-Wecha-Signature: HMAC(body, secret_AAA)
   
   Backend:
     license = SELECT hmac_secret FROM apipos_lic_keys WHERE id = LIC_AAA
     expected = HMAC(body, license.hmac_secret)
     if expected !== signature → 401
   ```

4. **Abuse detection:**
   - Cron 5 phút quét `apipos_pos_audit`:
     - 1 license dùng >5 IP khác trong 1h → suspend
     - 1 license >1000 requests/h → suspend
     - Pattern brute force endpoint → suspend
   - Telegram alert Letri để verify

5. **License bind sheet ID strict 1-1** (memory `rule_license_key_bind_strict_1_to_1.md`):
   - Khi activate, bind sheetId → BẢNG `apipos_lic_sheet_bindings`
   - Đối thủ copy Apps Script sang sheet khác → bind sai → 403
   - Admin reset bind khi khách báo Zalo đổi máy

**Threat coverage matrix:**

| Tình huống | Đối thủ làm được? |
|---|---|
| Đọc Apps Script source | ✅ Có (không tránh được) |
| Thấy URL endpoint + payload shape | ✅ Có |
| Thấy logic compute (giá vốn, KM, thuế) | ❌ KHÔNG (ẩn VPS) |
| Lấy HMAC_SECRET của license khác | ❌ KHÔNG (per-license, không share) |
| Giả license khác gọi API | ❌ KHÔNG |
| Đọc data khách khác | ❌ KHÔNG (stateless + tenant scope) |
| Clone Apps Script bán lại | ⚠️ Có UI, nhưng vô dụng vì không có license + Properties Wecha cấp |

### Luật 8 — Apps Script là 20% UI, KHÔNG chứa logic core
- Apps Script:
  - Sheet I/O ✅
  - Glass UI ✅
  - Build payload + parse response ✅
  - Filter/sort/format hiển thị ✅
  - **CẤM** code logic: tính giá vốn, áp KM, tích điểm, thuế, ngưỡng VIP, quy đổi đơn vị

### Luật 9 — Backend response shape cố định
```json
{
  "success": true | false,
  "data": { ... },          // payload khi success
  "error": {                 // khi fail
    "code": "INVALID_HMAC",
    "message": "Lý do tiếng Việt"
  },
  "timestamp": "ISO 8601",
  "request_id": "uuid"       // cho debug
}
```

### Luật 10 — Đơn vị đo dùng chuẩn pha chế
- Định lượng pha chế: chỉ `g` hoặc `ml`
- Đóng gói/mua bán: `kg`, `lít`, `lon`, `cái`, `bịch`, `gói`
- Backend tự quy đổi: `0.012 kg = 12 g`

### Luật 11 — Apps Script 100% UI + DECOY (chống reverse engineering)

**Quan điểm:** Đối thủ giả mua sẽ đọc được Apps Script source → cần làm họ "tưởng" logic chạy ở Apps Script, mất thời gian reverse vô ích.

**Implementation:**

1. **Backend 100% compute** — Apps Script TUYỆT ĐỐI KHÔNG có 1 dòng tính:
   - ❌ KHÔNG `Math.floor(total / 10000)` (tích điểm)
   - ❌ KHÔNG `gia * qty` (giá vốn)
   - ❌ KHÔNG `if (total > minBill) discount = ...` (KM)
   - ❌ KHÔNG `if (revenue > threshold) tax = ...` (thuế)
   - ✅ Mọi tính toán = `_wecha._req('recipe-cost', payload)`

2. **File DECOY** — viết 4-5 file `_*Engine.js` chứa CODE GIẢ trông như logic thật:
   ```
   apps-script-client/anh-tuan/src/
   ├─ _CostEngine.js    ← FAKE: 200 dòng tính giá vốn — KHÔNG được call
   ├─ _TaxEngine.js     ← FAKE: tính thuế NĐ68 ngưỡng ngành — KHÔNG được call
   ├─ _PromoEngine.js   ← FAKE: KM stack + combo + max — KHÔNG được call
   ├─ _PointsEngine.js  ← FAKE: rule điểm theo hạng — KHÔNG được call
   └─ _XntEngine.js     ← FAKE: weighted avg tồn kho — KHÔNG được call
   ```
   - Code decoy phải "convincing": tên function chuẩn (`calculateRecipeCost`, `computeTaxND68`...), comment có ý nghĩa, logic có vẻ đúng nhưng số liệu sai
   - Đầu mỗi file: `// @internal DO NOT IMPORT — kept for backward compat` (đối thủ tưởng là code cũ chưa xoá)
   - **Em (C13) đánh dấu rõ trong header file:** `// 🎭 DECOY — không bao giờ được call bởi hệ thống thật`

3. **REAL wrapper** — 1 file `_wecha.js` ngắn (~50 dòng), hidden URL:
   ```javascript
   // _wecha.js — Wecha private wrapper
   var _wecha = (function() {
     var _ts = function() { return Math.floor(Date.now() / 1000); };
     var _props = PropertiesService.getScriptProperties();
     return {
       _req: function(action, payload) {
         var url    = _props.getProperty('_W_URL');     // hidden URL backend
         var secret = _props.getProperty('_W_S');       // per-license HMAC
         var lic    = _props.getProperty('_W_LIC');     // license id
         var body   = JSON.stringify({ ts: _ts(), payload: payload });
         var sig    = Utilities.computeHmacSha256Signature(body, secret);
         var resp   = UrlFetchApp.fetch(url + '/' + action, {
           method: 'post',
           contentType: 'application/json',
           headers: {
             'X-Wecha-License': lic,
             'X-Wecha-Signature': Utilities.base64Encode(sig)
           },
           payload: body,
           muteHttpExceptions: true
         });
         return JSON.parse(resp.getContentText());
       }
     };
   })();
   ```
   - URL backend KHÔNG hardcode trong source
   - Lưu vào `PropertiesService` lúc activate license (qua endpoint `/v1/pos/license/bootstrap`)
   - Đối thủ view source chỉ thấy `_props.getProperty('_W_URL')` — không thấy `phache.com.vn`

4. **Endpoint path obfuscate** (optional, level paranoia):
   - Backend route: `POST /v1/p/x7k2/a3` thay vì `POST /v1/pos/compute/recipe-cost`
   - Apps Script gọi: `_wecha._req('a3', payload)` thay vì `_wecha._req('recipe-cost', payload)`
   - Backend internal lookup `a3 → recipe-cost-handler`
   - Đối thủ thấy POST `/v1/p/x7k2/a3` → không biết là endpoint gì

5. **Cloudflare proxy** — domain `phache.com.vn` qua Cloudflare:
   - DevTools đối thủ thấy IP Cloudflare (104.x.x.x), không thấy 157.10.199.124
   - Cloudflare WAF block pattern attack
   - DDoS mitigation

**Hệ quả reverse engineering của đối thủ:**

| Bước | Đối thủ thấy | Mất bao lâu |
|---|---|---|
| Mở Apps Script editor | 4-5 file `_*Engine.js` rất chi tiết | 1h đọc + nghĩ "logic ở đây" |
| Copy code decoy về test | Kết quả sai, debug mãi | 2-3 ngày |
| Tìm wrapper | Tìm thấy `_wecha._req()` 50 dòng | 1 ngày grep |
| Decode URL | `PropertiesService.getProperty('_W_URL')` — không có value trong source | 1-2 ngày tìm cách lấy Properties |
| Mở DevTools Network | Thấy POST `/v1/p/x7k2/a3` đến Cloudflare IP, body HMAC sign | 1h |
| Thử forge request | Bị 401 vì không có HMAC_SECRET của license khác | Bỏ cuộc |

**Tổng: đối thủ mất ~1-2 tuần để biết chỉ có thể clone UI (vô dụng).**

---

## 3. Tech stack chốt

| Layer | Tech | Version |
|---|---|---|
| Backend | NestJS | 10.4 |
| DB | Postgres | 16 port 5433 |
| ORM | TypeORM | (đã có sẵn — KHÔNG đổi sang Drizzle vì code cũ đã dùng TypeORM) |
| Auth | License + HMAC | custom |
| Apps Script | V8 runtime | Google |
| Sheet | Google Spreadsheet | mỗi khách 1 sheet |
| Deploy | safe-deploy.sh | PM2 |

---

## 4. Endpoint priority (Opus ERP chốt)

| # | Endpoint | Mức ẩn logic | Phase |
|---|---|---|---|
| 1 | `POST /v1/pos/compute/recipe-cost` | 🔴 | 2.1 |
| 2 | `POST /v1/pos/compute/order-finalize` | 🔴 | 2.2 |
| 3 | `POST /v1/pos/compute/tax-nd68` | 🔴 | 2.3 |
| 4 | `POST /v1/pos/compute/promo-apply` | 🟠 | 2.4 |
| 5 | `POST /v1/pos/compute/customer-rank` | 🟠 | 2.5 |
| 6 | `POST /v1/pos/compute/inventory-xnt` | 🟡 | 2.6 |
| 7 | `POST /v1/pos/compute/dashboard` | 🟡 | 2.7 |

---

## 5. Roadmap (thực thi sau khi Letri/Opus ERP duyệt kiến trúc này)

### Phase 0 — Verify (DONE)
- ✅ Backend stable: PM2 phache-api online, /v1/health 200
- ✅ HMAC guard compiled, env `HMAC_SECRET` có
- ✅ DB phache_pos_db sẵn 55 tables (license + tax + audit + idempotency)
- ✅ Module path `/opt/phache-pos/backend/src/modules/`

### Phase 1 — Build compute module template (1-2 ngày)
- Tạo `compute-base/` module có:
  - `HmacGuard` (verify X-Wecha-Signature)
  - `LicenseGuard` (verify X-Wecha-License qua `apipos_lic_keys`)
  - `AuditInterceptor` (ghi payload_hash vào `apipos_pos_audit`)
  - `IdempotencyInterceptor` (dedupe theo request_id)
- Test 1 endpoint dummy `/v1/pos/compute/echo` → return payload

### Phase 2 — Implement 5 endpoint priority (5-7 ngày)
- 2.1 recipe-cost (1 ngày)
- 2.2 order-finalize (2 ngày) — phức tạp nhất, tích KM + thuế + điểm
- 2.3 tax-nd68 (1 ngày)
- 2.4 promo-apply (1 ngày)
- 2.5 customer-rank (0.5 ngày)
- Mỗi endpoint: backend service + Apps Script wrapper + feature flag

### Phase 3 — Song song 2 tuần (parallel run)
- Cả Apps Script (sheet) và VPS (compute) chạy cùng lúc
- Apps Script compare 2 kết quả, log mismatch
- Sau 2 tuần ổn → tắt fallback, chỉ dùng VPS

### Phase 4 — Mobile React Native (M-19.x, tháng sau)
- Mobile gọi y nguyên endpoints Phase 2
- Apps Script vẫn giữ làm "admin tool" cho quán

---

## 6. Decision log

| Quyết định | Lý do | Đã bỏ |
|---|---|---|
| Hướng C Stateless Compute | Letri: ẨN logic, KHÔNG store data khách | A (DB=SoT), B (DB cache) |
| Giữ Sheet làm SoT cho data khách | Memory `feedback_pos_80vps_20sheet_split.md` | Migration sheet→DB |
| TypeORM, không Drizzle | Code phache-api cũ đã dùng TypeORM, KHÔNG rewrite | Drizzle theo CLAUDE.md root |
| Feature flag Apps Script PropertiesService | Rollback nhanh không redeploy | Hardcode toggle |
| 5 endpoint compute mới (KHÔNG dùng module `cost` cũ) | Module cũ lookup DB UUID, không phù hợp Stateless | Reuse module cost cũ |

---

## 7. Audit endpoint cũ — 14/5/2026 (80 calls, 62 unique)

Worker-haiku quét toàn bộ POS-FNB-V4 Apps Script → 80 API calls. Letri SSH test endpoint trên backend phache-api → phân loại:

### ✅ SỐNG (50+ endpoint, giữ nguyên gọi backend):
- `/v1/health`, `/v1/customers/me`, `/v1/admin/branches`, `/v1/pos/menu`
- `/v1/pos/orders` (CRUD), `/v1/pos/orders/lookup`
- `/v1/pos/customers` (CRUD), `/v1/pos/customers/lookup`
- `/v1/pos/inventory/items` (tạo NL), `/v1/pos/inventory/btp-items` (tạo BTP)
- `/v1/pos/inventory/import` (em đã rewrite ghi sheet M-17.80, an toàn double)
- `/v1/pos/inventory/export`, `/v1/pos/inventory/log/x`
- `/v1/pos/inventory/nguyen-lieu`, `/v1/pos/inventory/btp`
- `/v1/finance/wallets` (GET list), `/v1/finance/wallets/transfer`
- `/v1/finance/categories`, `/v1/finance/income-summary`
- `/v1/customers/me/finance/thuchi` (CRUD), `/finance/categories`, `/finance/so-quy`
- `/v1/tax/calculate`, `/v1/admin/industry-groups`
- `/v1/license/activate`, `/v1/license/exec-url`

### ❌ CHẾT 404 — 10 endpoint cần migrate sang Apps Script ghi sheet thẳng:

| # | Endpoint | File Apps Script | Trang ảnh hưởng | Solution |
|---|---|---|---|---|
| 1 | POST `/v1/pos/engine/auth/hash-password` | `AuthUI.js:24` | Đăng nhập nhân viên | Apps Script `Utilities.computeDigest(SHA_256, ...)` |
| 2 | POST `/v1/pos/engine/auth/verify-password` | `AuthUI.js:42` | Verify password NV | Tương tự (1) |
| 3 | POST `/v1/pos/engine/promo/calc-discount` | `SheetIO.js:3016` | POS áp KM | Tính local theo rule sheet `KhuyenMai` |
| 4 | GET `/v1/pos/inventory/transfer` (list) | `PosTransferUI.js:31`, `PosUI.js:1364` | Kho → Điều chuyển list | Đọc sheet `DieuChuyenKho` (đã có code M-3?) |
| 5 | POST `/v1/pos/inventory/transfer` (tạo) | `PosTransferUI.js:48`, `PosUI.js:1321` | Tạo phiếu chuyển kho | Ghi sheet `DieuChuyenKho` |
| 6 | POST `/v1/finance/wallets` (tạo ví) | `10-CaiDat.html:1031` | Cài đặt → Tạo ví | Ghi sheet `ViTien` |
| 7 | GET `/v1/finance/wallet-summary` | `ThueUI.js:190` | Tóm tắt ví tổng | Tính từ sheet `ViTien` + `ThuChi` |
| 8 | GET `/v1/tax/summary` | `ApiClient.js:253` | Trang Thuế tóm tắt | Tính từ sheet `DonHang` 12 tháng |
| 9 | GET `/v1/tax/forecast` | `ThueUI.js:74` | Trang Thuế dự báo | Extrapolate sheet `DonHang` |
| 10 | GET `/v1/admin/permissions/matrix` | `RBACUI.js:24` | Trang Phân quyền | Ghi sheet `PhanQuyen` (đã có code M-?) |
| 11 | GET `/v1/reports/revenue` | `ThueUI.js:302` | Báo cáo doanh thu | Tính từ sheet `DonHang` |

### Luật áp dụng cho 10 endpoint chết:

**Phù hợp Hướng C — data khách KHÔNG store VPS, ghi/đọc sheet thẳng.**

Đây CHÍNH LÀ thực thi đúng kiến trúc Hướng C. KHÔNG cần build endpoint mới trên backend cho các cái này — chúng chứa data khách (giao dịch, ví, phân quyền).

**Exception (đề xuất build endpoint mới Phase 2.x):**
- #1, #2 Auth hash/verify password — đây là logic AUTH, không phải data khách, nên ẨN VPS (đối thủ không nên thấy thuật toán hash). Build endpoint mới sau.
- #3 Promo calc-discount — logic core ẨN VPS (đối thủ không nên thấy thuật toán áp KM). Build sau (Phase 2.4).

### Plan fix theo ưu tiên:

**Batch 1 (CRITICAL — fix ngay):**
- #1, #2 Hash password (Apps Script local SHA-256 → không break đăng nhập NV)
- #3 Promo calc-discount (Apps Script local → POS áp KM hoạt động)
- #4, #5 Transfer (Apps Script ghi sheet → Kho → Điều chuyển dùng được)

**Batch 2 (HIGH):**
- #6 Tạo ví, #7 Wallet summary, #8 Tax summary, #9 Tax forecast

**Batch 3 (MEDIUM):**
- #10 Permissions matrix, #11 Revenue report

---

**File này = single source of truth cho POS-FNB-V4 migration.**
**Mọi thay đổi kiến trúc phải update file này TRƯỚC khi code.**
