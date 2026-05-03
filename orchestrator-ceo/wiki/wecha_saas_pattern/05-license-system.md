# Wecha SaaS — License System

> Format key, guard, plan, sheet binding.
> Cập nhật: 2026-05-03 | Version: 1.0

---

## Format license key

**Pattern:** `{PREFIX}-{YYMM}-{XXXXXX}-{XXXXXX}`

| Segment | Ví dụ | Ý nghĩa |
|---------|-------|---------|
| PREFIX | `WECHA` | Tên app (4-5 ký tự) |
| YYMM | `2605` | Năm-tháng cấp key (26 = 2026, 05 = tháng 5) |
| XXXXXX | `A3BF29` | 6 ký tự random uppercase hex |
| XXXXXX | `9D1C74` | 6 ký tự random uppercase hex |

**Ví dụ đầy đủ:**
- POS: `WECHA-2605-A3BF29-9D1C74`
- HRM: `WHRM-2605-B91A44-3F2C09`
- LMS: `WLMS-2605-C04D87-1E5A33`
- ERP: `WERP-2605-D76E12-8B3F90`

**Quy tắc sinh key:**
```typescript
function generateLicenseKey(prefix: string): string {
  const now = new Date();
  const yymm = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const part1 = randomBytes(3).toString('hex').toUpperCase();
  const part2 = randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${yymm}-${part1}-${part2}`;
}
// POS:  generateLicenseKey('WECHA')
// HRM:  generateLicenseKey('WHRM')
// LMS:  generateLicenseKey('WLMS')
// ERP:  generateLicenseKey('WERP')
```

---

## 4 plan codes

| plan_code | Thời hạn | expires_at | Ghi chú |
|-----------|---------|------------|---------|
| `trial` | 30 ngày | NOW() + 30d | Auto-cấp không cần thanh toán |
| `6m` | 6 tháng | NOW() + 180d | |
| `1y` | 12 tháng | NOW() + 365d | |
| `lifetime` | Vĩnh viễn | NULL | expires_at = null = không hết hạn |

**Check expiry trong guard:**
```typescript
// expires_at = null → lifetime, luôn valid
if (license.expiresAt !== null && license.expiresAt < new Date()) {
  throw new UnauthorizedException('License expired');
}
```

---

## LicenseKeyGuard chi tiết

**Luồng verify mỗi request từ Apps Script:**

```
Request đến Backend
    │
    ▼ Lấy header X-License-Key
    │
    ├─ header thiếu → 401 'Missing license key'
    │
    ▼ Check Redis cache key `license:{key}` (TTL 5 phút)
    │
    ├─ cache hit → attach customer → next()
    │
    ▼ cache miss → query DB
    │
    ├─ không tìm thấy → 401 'Invalid license key'
    ├─ status != 'active' → 401 'License inactive'
    ├─ expires_at < now → 401 'License expired'
    │
    ▼ Verify HMAC (nếu có header X-Hmac-Signature)
    │
    ├─ HMAC invalid → 401 'Invalid signature'
    │
    ▼ Set cache + attach request.customer
    │
    ▼ next() → vào controller
```

**Rate limiting per license:**
```typescript
// Áp dụng ThrottlerModule của NestJS
@UseGuards(LicenseKeyGuard, ThrottlerGuard)
@Throttle({ default: { limit: 60, ttl: 60000 } })  // 60 req/phút
@Controller('v1/pos')
```

---

## Sheet binding — 1 license bind nhiều sheet

**Use case:** Khách có chain quán, mỗi chi nhánh 1 Google Sheet riêng, nhưng chỉ 1 license key.

**DB schema:**
```sql
-- license_keys.sheet_ids = TEXT[] (array of Google Sheet IDs)
UPDATE apipos_license_keys
  SET sheet_ids = array_append(sheet_ids, 'NEW_SHEET_ID')
  WHERE license_key = 'WECHA-2605-XXXXXX-XXXXXX';
```

**Apps Script gửi kèm Sheet ID:**
```
Header: X-Sheet-Id: {SpreadsheetApp.getActiveSpreadsheet().getId()}
```

**Backend verify:**
```typescript
// Trong LicenseKeyGuard, sau khi xác thực key
const sheetId = request.headers['x-sheet-id'];
if (sheetId && !license.sheetIds.includes(sheetId)) {
  // Sheet ID chưa bind — auto-bind nếu dưới limit
  if (license.sheetIds.length < MAX_SHEETS_PER_LICENSE) {
    await this.licenseRepo.update(license.id, {
      sheetIds: () => `array_append(sheet_ids, '${sheetId}')`,
    });
  } else {
    throw new ForbiddenException('Sheet limit reached for this license');
  }
}
```

**Limit sheet per plan:**

| plan_code | Max sheets | Use case |
|-----------|-----------|---------|
| trial | 1 | Test 1 quán |
| 6m | 3 | Chain nhỏ |
| 1y | 5 | Chain vừa |
| lifetime | 10 | Chain lớn |

---

## Reset workflow

**Khi nào reset:** khách mất key, muốn đổi sheet mới, hoặc bị nghi ngờ share key.

**Quy trình:**
1. Ops vào admin dashboard → Customer → License → Reset
2. Backend: sinh key mới, deactivate key cũ
3. Clear sheet_ids (binding lại từ đầu)
4. Email + Zalo OA gửi key mới cho khách
5. Log reset event với lý do

**Admin API:**
```
POST /v1/admin/licenses/{id}/reset
Body: { reason: "customer request" }
Response: { newKey: "WECHA-2605-NEWKEY-XXXXXX" }
```

---

## License status lifecycle

```
[pending] → (thanh toán) → [active] → (hết hạn) → [expired]
                                  ↓
                           (admin deactivate) → [inactive]
                                  ↓
                           (admin reset) → [active] (key mới)
                                  ↓
                           (fraud) → [banned]
```

| status | Quyền truy cập | Hành động được phép |
|--------|---------------|---------------------|
| pending | Không | Chờ thanh toán |
| active | Đầy đủ | Tất cả |
| expired | Readonly | Chỉ xem data cũ |
| inactive | Không | Liên hệ support |
| banned | Không | Liên hệ support |

---

## Cron job tự động

**Chạy hằng ngày lúc 8:00 AM:**

```typescript
@Cron('0 8 * * *')
async checkExpiringLicenses() {
  // Warning 7 ngày trước hết hạn
  const expiringSoon = await this.licenseRepo.find({
    where: {
      status: 'active',
      expiresAt: Between(new Date(), addDays(new Date(), 7)),
    },
    relations: ['customer'],
  });

  for (const license of expiringSoon) {
    const daysLeft = differenceInDays(license.expiresAt, new Date());
    await this.mailerService.sendExpiryWarning(license.customer, daysLeft);
    await this.notificationsService.sendZaloExpiry(license.customer, daysLeft);
  }
}

@Cron('0 9 * * *')
async deactivateExpiredLicenses() {
  // Mark expired sau ngày hết hạn
  await this.licenseRepo.update(
    {
      status: 'active',
      expiresAt: LessThan(new Date()),
    },
    { status: 'expired' }
  );
}
```

---

## Trial key — cấp không cần thanh toán

**Trigger:** `planCode = 'trial'` → Backend sinh key ngay sau POST `/v1/public/orders`, không cần chờ Sepay.

```typescript
// orders.service.ts
async createOrder(dto: CreateOrderDto) {
  // ... tạo customer, tạo order record

  if (dto.planCode === 'trial' || dto.promoCode === 'free_lifetime') {
    // Cấp key ngay
    const key = await this.licenseService.createKey(order);
    await this.mailerService.sendLicenseEmail(customer, key);
    return { ...orderResponse, licenseKey: key.key, autoGranted: true };
  }

  // Plan có phí → sinh QR, chờ thanh toán
  const qr = await this.vietqrService.generateQR(order);
  return { ...orderResponse, qrImageUrl: qr.imageUrl, qrContent: qr.content };
}
```
