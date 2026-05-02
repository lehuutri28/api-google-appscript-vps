# API Reference — Wecha POS Auto-PosKey

**Base URL**: `https://api.phache.com.vn` (production), `http://localhost:3110` (dev)
**Global prefix**: `/v1` (tất cả endpoint dưới đây đã include `/v1`)
**Auth**:
- Public endpoints: KHÔNG cần auth (khách gọi từ landing)
- Admin endpoints: `Authorization: Bearer <ADMIN_JWT>` (login `/v1/admin/login`)
- Webhook bank: `Authorization: Apikey <SEPAY_API_KEY>` (header)

---

## 🌐 PUBLIC ENDPOINTS (4) — Landing gọi

### 1. `POST /v1/public/orders` — Tạo đơn đăng ký

```json
// Request body
{
  "email": "khach@example.com",
  "phone": "0901234567",
  "shop_name": "Cà Phê A",
  "owner_name": "Nguyễn A",       // optional
  "address": "...",                // optional
  "zalo_phone": "0901234567",      // optional
  "industry": "fnb",               // 'fnb' | 'retail' | 'spa' | 'other'
  "plan_code": "trial"             // 'trial' | '6m' | '1y' | 'lifetime'
}

// Response 201
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderToken": "DSRQGBKX",      // 8 ký tự A-Z0-9
    "email": "...",
    "planCode": "trial",
    "baseAmount": "0",             // string number — VND
    "finalAmount": "0",
    "status": "pending",
    "expiresAt": "2026-05-03T07:53:37.085Z",  // 24h sau
    "promoCode": null,
    "rawFormJson": { ... }
  },
  "timestamp": "2026-05-02T..."
}
```

Lỗi: 400 nếu validate fail (email/phone format) — message tiếng Việt.

### 2. `POST /v1/public/orders/:token/promo` — Áp mã KM

```json
// Request
{ "code": "GIAM20" }

// Response 200 (mã hợp lệ)
{
  "success": true,
  "data": {
    "orderToken": "4XXJ27VH",
    "baseAmount": "250000",
    "promoCode": "GIAM20",
    "promoDiscount": "50000",     // 250000 × 20%
    "promoGrant": "percent",
    "finalAmount": "200000",
    "status": "pending"
  }
}

// Response 200 (mã free → tự cấp key)
{
  "success": true,
  "data": {
    "orderToken": "GC52COPZ",
    "promoCode": "LIFEVIP",
    "promoGrant": "free_lifetime",
    "finalAmount": "0",
    "status": "paid",              // ⭐ tự paid
    "paidAt": "2026-05-02T...",
    "posKeyId": "uuid"             // ⭐ key đã sinh
  }
}

// Lỗi 400
{
  "statusCode": 400,
  "message": "Mã khuyến mãi không tồn tại hoặc đã bị tắt" // hoặc "Mã đã hết lượt", "Mã không còn hiệu lực"
}
```

Grant types:
- `percent`: giảm % của `base_amount`
- `amount`: trừ số tiền cố định
- `free_1m`/`free_6m`/`free_1y`/`free_lifetime`: tặng gói tương ứng, `final_amount = 0`, status → paid ngay

### 3. `GET /v1/public/orders/:token/qr` — Sinh QR VietQR

```json
// Response
{
  "success": true,
  "data": {
    "qr_url": "https://img.vietqr.io/image/970436-1152189999-compact2.png?amount=200000&addInfo=WECHA+4XXJ27VH&accountName=CT+TNHH+VUA+AN+TOAN",
    "amount": 200000,
    "content": "WECHA 4XXJ27VH",   // memo BẮT BUỘC khách nhập
    "account": "1152189999"
  }
}
```

Format URL VietQR: `{BANK_BIN}-{ACCOUNT}-{TEMPLATE}.png?amount=X&addInfo=Y&accountName=Z`
- BANK_BIN=970436 (Vietcombank), ACCOUNT=1152189999

### 4. `GET /v1/public/orders/:token/status` — Polling status

```json
// pending
{
  "success": true,
  "data": { "status": "pending", "expires_at": "2026-05-03T..." }
}

// paid
{
  "success": true,
  "data": {
    "status": "paid",
    "pos_key": "WECHA-2605-A3F2K1-X9P0Q4",
    "sheet_url": "https://docs.google.com/...", // sau Phase 2 Drive SA
    "expire_date": "2027-05-02T..." // null nếu lifetime
  }
}

// expired / cancelled
{ "success": true, "data": { "status": "expired" } }
```

→ Frontend polling mỗi 3s đến khi `status === 'paid'`.

---

## 🛡️ WEBHOOK BANK (2)

### 5. `POST /v1/webhooks/bank/sepay` — Sepay đối soát

```bash
# Header
Authorization: Apikey <SEPAY_API_KEY>

# Payload (Sepay push)
{
  "id": 12345,                          // external transaction ID
  "gateway": "VCB",
  "transactionDate": "2026-05-02 10:30:00",
  "accountNumber": "1152189999",
  "amount": 200000,
  "transferType": "in",
  "content": "WECHA 4XXJ27VH chuyen tien dang ky",
  "referenceCode": "FT26..."
}
```

Logic backend:
1. Verify Apikey
2. INSERT idempotent vào `apipos_bank_transactions`
3. Parse memo regex `/WECHA\s+([A-Z0-9]{8})/i` → token
4. Match order theo token + amount đúng
5. Transaction: order paid + license_issue + email + Telegram alert

### 6. `POST /v1/webhooks/bank/casso` — placeholder
Trả 501 Not Implemented (chưa dùng).

---

## 🔐 ADMIN ENDPOINTS (8) — Letri qua Swagger

Auth: `POST /v1/admin/login` lấy `access_token` → header `Authorization: Bearer <token>`

### 7. `GET /v1/admin/orders` — list orders + filter
Query: `status=pending&email=foo&page=1&limit=20`

### 8. `GET /v1/admin/orders/:id` — chi tiết order

### 9. `PATCH /v1/admin/orders/:id/cancel` — admin cancel

### 10. `POST /v1/admin/promo-codes` — Tạo mã KM
```json
{
  "code": "TET2026",
  "grant_type": "percent",        // percent | amount | free_1m | free_6m | free_1y | free_lifetime
  "grant_value": 20,              // 20% off, hoặc số VND, hoặc null cho free_*
  "max_uses": 100,                // null = unlimited
  "per_email_limit": 1,
  "valid_until": "2026-12-31",    // null = không giới hạn
  "notes": "KM Tết 2026"
}
```

### 11. `GET /v1/admin/promo-codes` — list

### 12. `GET /v1/admin/promo-codes/:code` — detail

### 13. `PATCH /v1/admin/promo-codes/:id` — update (toggle is_active, đổi max_uses…)

### 14. `DELETE /v1/admin/promo-codes/:id` — soft delete

---

## 📋 OTHER ENDPOINTS (kế thừa Sprint 1-5, KHÔNG đụng)

- `POST /v1/auth/login` (license key validate cho Apps Script)
- `GET /v1/health` (health check)
- `GET /v1/metrics` (Prometheus)
- `GET /v1/docs` (Swagger UI)
- `POST /v1/admin/licenses` (tạo license trực tiếp — vẫn còn để tương thích Apps Script flow cũ)
- ... (xem Swagger UI đầy đủ)

---

## ❌ LƯU Ý quan trọng (memory rule)

- **KHÔNG hardcode** `/v1/` prefix trong client code FE — backend dùng `setGlobalPrefix('v1')`. Nếu refactor, FE chỉ cần đổi 1 chỗ base URL
- **KHÔNG paste** `pos_key` thật của khách / `bank_txn_id` / Sepay API key trong chat / log
- **CORS**: `phache.com.vn` đã whitelist trong `.env` `CORS_ORIGINS` — FE landing gọi từ subdomain này được

---

## 🧪 Test snippets (Letri copy vào terminal)

```bash
# Health
curl https://api.phache.com.vn/v1/health

# Tạo order
curl -X POST https://api.phache.com.vn/v1/public/orders \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@x.com","phone":"0900000000","shop_name":"Test","plan_code":"trial","industry":"fnb"}'

# Apply promo (Letri thay <TOKEN>)
curl -X POST https://api.phache.com.vn/v1/public/orders/<TOKEN>/promo \
  -H 'Content-Type: application/json' \
  -d '{"code":"WELCOME1M"}'

# QR
curl https://api.phache.com.vn/v1/public/orders/<TOKEN>/qr

# Status
curl https://api.phache.com.vn/v1/public/orders/<TOKEN>/status
```

---

**Last updated**: 2026-05-02 sau deploy production
