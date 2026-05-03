# Wecha SaaS — Auto-Cấp License Flow

> VietQR + Sepay webhook — không có nhân sự thao tác thủ công.
> Cập nhật: 2026-05-03 | Version: 1.0

---

## Sơ đồ flow tổng

```
Khách điền form
    │
    ▼ POST /v1/public/orders
Backend tạo order + sinh QR
    │
    ▼ trả về QR payload + QR image URL
Khách quét QR / chuyển khoản đúng memo
    │
    ▼ Ngân hàng nhận tiền
    ▼ Sepay detect giao dịch (< 10 giây)
    ▼ POST /v1/webhook/bank (Sepay → Backend)
Backend match memo → xử lý
    │
    ├─ match thành công
    │       ▼ mark order = paid
    │       ▼ sinh license_key
    │       ▼ tạo LicenseKey record trong DB
    │       ▼ gửi email (key + link sheet template)
    │       ▼ gửi Zalo OA notify
    │       ▼ respond 200 OK
    │
    └─ không match
            ▼ log giao dịch vào bank_transactions (để audit)
            ▼ respond 200 OK (tránh Sepay retry vô hạn)
            ▼ Telegram alert ops team
```

---

## Step 1 — Tạo order + QR

**Endpoint:** `POST /v1/public/orders`

**Request body:**
```json
{
  "shopName": "Cà Phê Nhà Mình",
  "email": "owner@gmail.com",
  "phone": "0909123456",
  "planCode": "lifetime",
  "promoCode": "WECHA2026"
}
```

**Backend xử lý:**
```
1. Validate email unique (hoặc đã có account thì link order vào customer cũ)
2. Validate planCode ∈ [trial, 6m, 1y, lifetime]
3. Apply promo code (nếu có):
   - free_lifetime → giá = 0 → sinh key ngay, không cần thanh toán
   - percent → amount = base_price * (1 - discount/100)
   - amount → amount = base_price - discount_amount
4. Tạo order_token = nanoid(32) — UNIQUE
5. Lưu vào DB: orders + customers (upsert by email)
6. Sinh QR VietQR
7. Trả về: { qrImageUrl, qrContent, amount, expiresAt, orderToken }
```

**Bảng giá chuẩn (tham khảo POS-FNB, điều chỉnh theo app):**

| plan_code | Thời hạn | Giá (VND) | Ghi chú |
|-----------|---------|-----------|---------|
| `trial` | 30 ngày | 0 | Key tự động, không cần thanh toán |
| `6m` | 6 tháng | 990,000 | |
| `1y` | 12 tháng | 1,690,000 | Save 17% so với 6m × 2 |
| `lifetime` | Vĩnh viễn | 2,990,000 | Best value |

---

## Step 2 — Sinh QR VietQR

**VietQR payload format:**

```
BIN: 970436  (ví dụ: Vietcombank — xem napas.org.vn/bin-lookup)
Account: <số tài khoản>
Amount: <amount>
Memo: WECHA-<order_token_8_chars>
```

**QUAN TRỌNG — Memo format:**
- Tối đa 25 ký tự (giới hạn nhiều ngân hàng)
- Format: `WECHA-XXXXXXXX` (8 ký tự cuối của order_token)
- Khác app: `WHRM-`, `WLMS-`, `WERP-`
- Backend match bằng startsWith + exact token lookup

**VietQR URL:**
```
https://img.vietqr.io/image/{BIN}-{ACC}-compact2.jpg
  ?amount={AMOUNT}
  &addInfo={MEMO}
  &accountName={ACCOUNT_NAME}
```

---

## Step 3 — Sepay webhook

**Cấu hình Sepay:**
- Dashboard Sepay → Settings → Webhook URL: `https://api-pos.phache.com.vn/v1/webhook/bank`
- Chọn: notify khi nhận tiền
- Secret key: lưu trong ENV `SEPAY_WEBHOOK_SECRET`

**Payload Sepay gửi:**
```json
{
  "id": "TXN_20260503_123456",
  "gateway": "vietcombank",
  "transactionDate": "2026-05-03 14:30:00",
  "accountNumber": "<số TK>",
  "code": "WECHA-ABCD1234",
  "content": "WECHA-ABCD1234 thanh toan goi lifetime",
  "transferType": "in",
  "transferAmount": 2990000,
  "accumulated": 15000000,
  "subAccount": null,
  "referenceCode": "FT26123456789",
  "description": "..."
}
```

**Backend webhook handler:**

```typescript
// bank-webhooks.controller.ts — SKELETON

@Public()  // không cần license key
@Post('/v1/webhook/bank')
async handleBankWebhook(
  @Body() payload: BankWebhookDto,
  @Headers('x-sepay-secret') secret: string,
) {
  // 1. Verify Sepay secret
  if (secret !== this.configService.get('SEPAY_WEBHOOK_SECRET')) {
    // Log warning nhưng vẫn trả 200 — tránh Sepay retry
    this.logger.warn('Invalid Sepay secret');
    return { received: true };
  }

  // 2. Chỉ xử lý transferType = 'in'
  if (payload.transferType !== 'in') return { received: true };

  // 3. Extract memo prefix (code field từ Sepay)
  const memo = payload.code || payload.content;

  // 4. Tìm order token trong memo
  const tokenMatch = memo.match(/W[A-Z]{3,4}-([A-Z0-9]{8})/i);
  if (!tokenMatch) {
    // Giao dịch khác (không phải từ app) — log + alert ops
    await this.notifyOps('Unknown bank transfer', payload);
    return { received: true };
  }

  // 5. Xử lý async (không block webhook response)
  this.processPayment(payload, tokenMatch[0]).catch(err =>
    this.logger.error('processPayment failed', err)
  );

  return { received: true };
}
```

---

## Step 4 — Match order + cấp key (idempotent)

```typescript
// Xử lý async sau khi webhook trả 200

async processPayment(payload: BankWebhookDto, memoToken: string) {
  // LỚPIDEMPOTENT 1: Check bank_txn external_id trước
  const existing = await this.bankTxnRepo.findOne({
    where: { externalId: payload.id }
  });
  if (existing) return; // đã xử lý rồi, bỏ qua

  // LỚPIDEMPOTENT 2: Lock order row với SELECT FOR UPDATE
  await this.dataSource.transaction(async (em) => {
    const order = await em
      .getRepository(Order)
      .createQueryBuilder('o')
      .where('o.orderToken LIKE :token', { token: `%${memoToken.split('-')[1]}%` })
      .setLock('pessimistic_write')  // FOR UPDATE
      .getOne();

    if (!order) {
      // Không tìm thấy order — log + alert, tiền có thể cần hoàn
      await this.notifyOps('Payment without matching order', { payload, memoToken });
      return;
    }

    // LỚPIDEMPOTENT 3: Check status đã paid chưa
    if (order.status === 'paid') return;

    // Verify amount đủ không
    if (payload.transferAmount < order.amount) {
      await this.notifyOps('Underpayment detected', { payload, order });
      return;
    }

    // Mark order paid
    order.status = 'paid';
    order.paidAt = new Date(payload.transactionDate);
    await em.save(order);

    // Lưu bank transaction
    await em.getRepository(BankTransaction).insert({
      externalId: payload.id,
      orderId: order.id,
      amount: payload.transferAmount,
      memo: payload.content,
      bankCode: payload.gateway,
      receivedAt: new Date(payload.transactionDate),
    });

    // Sinh license key
    const licenseKey = await this.licenseService.createKey(order);

    // Gửi email + Zalo
    await Promise.all([
      this.mailerService.sendLicenseEmail(order.customer, licenseKey),
      this.notificationsService.sendZaloLicense(order.customer, licenseKey),
    ]);
  });
}
```

---

## Promo code logic

**4 loại promo:**

| type | Hành động | Ví dụ |
|------|-----------|-------|
| `free_lifetime` | Sinh key ngay, không cần thanh toán | BETATEAM2026 |
| `free_1m` | Thêm 30 ngày vào plan | WELCOME30 |
| `percent` | Giảm % giá | SUMMER20 = giảm 20% |
| `amount` | Giảm số tiền cố định | SAVE500K = giảm 500,000đ |

**Validate promo flow:**
```
POST /v1/public/promo-codes/validate
  body: { code: "SUMMER20", planCode: "1y" }
  response: { valid, discountType, discountValue, finalAmount, message }
```

**Sau khi validate, Frontend hiển thị giá sau giảm → khách confirm → POST /v1/public/orders kèm promoCode.**

---

## Edge case đã xử lý

| Case | Xử lý |
|------|-------|
| Sepay gửi webhook 2 lần (retry) | `bank_txn.external_id` UNIQUE → bỏ qua lần 2 |
| Khách chuyển thiếu tiền | Log + alert ops, KHÔNG cấp key |
| Khách chuyển thừa tiền | Cấp key bình thường, log delta để ops xét hoàn |
| Memo sai format | Log + alert ops team |
| Email gửi fail | Retry queue (Bull/Redis), fallback Zalo OA |
| Zalo gửi fail | Log warning, không block cấp key |
| DB transaction fail | Rollback, Sepay sẽ retry sau → xử lý lại từ đầu |
| Promo code hết lượt | Return lỗi rõ ràng khi validate, trước khi tạo QR |

---

## Alert ops team

Mọi case bất thường → gửi Telegram alert:

```typescript
await this.telegramService.send(
  `[WEBHOOK] ${type}\n` +
  `Amount: ${payload.transferAmount.toLocaleString()}đ\n` +
  `Memo: ${payload.content}\n` +
  `TxnID: ${payload.id}`
);
```

Telegram bot config: `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` trong ENV.
