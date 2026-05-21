# CODE REVIEW BE Phase 3 W42 — Wire 6 San TMDT/DVVC (commit `7948eec`)

**Reviewer**: Worker Sonnet (C2 Integration)
**Ngay**: 2026-05-21
**Commit**: `7948eec` (16/5/2026 16:42, nested `claude/pos-system`)
**Files reviewed**: 6 file core shared + TikTok Shop + Zalo OA + ShipmentsController + migration 0176

---

## 1. PHAM VI REVIEW

| File | Dong | Ghi chu |
|---|---|---|
| `shared/webhook-hmac.util.ts` | 39 | timingSafeEqual + prefix-strip |
| `shared/webhook-rate-limiter.service.ts` | 59 | Redis sliding-window |
| `shared/webhook-log.service.ts` | 97 | audit log + PII mask |
| `shared/credential-crypto.service.ts` | 128 | AES-256-GCM encrypt/decrypt |
| `shared/integrations-shared.module.ts` | 17 | @Global module |
| `tiktok-shop/tiktok-shop.controller.ts` | 76 | webhook endpoint |
| `tiktok-shop/tiktok-shop.service.ts` | 194 | verify + handle |
| `zalo-oa/zalo-oa.controller.ts` | 72 | webhook + 3 ZNS endpoint |
| `zalo-oa/zalo-oa.service.ts` | 237 | ZNS send + webhook handle |
| `shipments/shipments.controller.ts` | dg 158-244 | 4 DVVC webhook nang cap HMAC |
| `schema/integration-webhooks.ts` | 40 | Drizzle schema |
| `migrations/0176_integrations_external_orders.sql` | 52 | migration up |
| `migrations/0176_integrations_external_orders_down.sql` | 6 | rollback script |

---

## 2. BAO MAT — 7 checkpoint

| # | Check | Status | Note |
|---|---|---|---|
| 1 | HMAC `timingSafeEqual` chong timing attack | OK | `webhook-hmac.util.ts:38` + `tiktok-shop.service.ts:61` deu dung dung |
| 2 | HMAC prefix-strip dung (sha256= / sha512=) | OK | `webhook-hmac.util.ts:27-31`: startsWith(prefix) → slice(prefix.length). Logic dung nhung co edge case (xem Bug #1) |
| 3 | Rate limit Redis sliding-window 100/min | WARN | Thuc te dung INCR+EXPIRE (counter window), KHONG phai sliding-window that su. Comment noi "sliding" nhung code la "fixed window". Chap nhan duoc trong thuc te nhung ten goi sai → co the gay nham lan khi scale sau nay |
| 4 | Fail-open rate limiter khi Redis down | OK | `rate-limiter.service.ts:38-41`: catch → return true. Co warn log. Hanh vi dung — khong block production |
| 5 | AES-256-GCM key length 32 byte (64 hex) | OK | `credential-crypto.service.ts:22-27`: check `hexKey.length < 64` → throw InternalServerErrorException. Dung |
| 6 | AES IV unique moi encrypt (KHONG reuse) | OK | `credential-crypto.service.ts:40`: `crypto.randomBytes(IV_BYTES)` moi lan encrypt. Dung |
| 7 | PII mask SDT + email trong log | WARN | `webhook-log.service.ts:84-91`: mask OK cho pattern chuan. Nhung chi mask JSON string level — neu payload co nested object voi field ten la "phone"/"sdt"/etc. duoi dang so thuan tuy (khong khop regex) se LOT qua. Edge case nay chua xu ly (xem Bug #4) |

---

## 3. BUG / EDGE CASE PHAT HIEN

### [CRITICAL] Bug #1 — `updateStatus` trong `WebhookLogService` KHONG CO WHERE clause (vo hieu hoa)

**File**: `shared/webhook-log.service.ts`, dong 57-78

**Van de**:
```typescript
.where(
  (this.db as any).eq
    ? undefined // drizzle eq
    : undefined,
)
```

Ca hai nhanh deu tra `undefined`. Lenh UPDATE se chay KHONG CO WHERE → cap nhat TAT CA ban ghi trong `integration_webhook_logs` sang cung mot `processingStatus`. Day la bug nghiem trong anh huong toan bo audit log.

**Fix de xuat**:
```typescript
import { eq } from 'drizzle-orm';
// ...
.where(eq(integrationWebhookLogs.requestId, requestId))
```

Luu y: requestId co the NULL → can them fallback hoac doi tham so sang `id: string` (UUID chinh xac hon requestId co the trung).

---

### [CRITICAL] Bug #2 — Schema comment `integration_credentials` SAI ve format luu

**File**: `schema/integration-webhooks.ts`, dong 31-32

Comment ghi: `"<hex-iv>:<base64-ciphertext>"`
Nhung `credential-crypto.service.ts:44` thuc te luu: `"<hex-iv>:<hex-authTag>:<base64-ciphertext>"`

Ba phan, KHONG phai hai phan. Neu ai doc comment schema va viet code doc format → split(':') voi limit 2 → bi loi. Cung vay comment trong migration SQL dong 41 cung sai.

**Fix de xuat**: Cap nhat comment ca 2 cho:
```
-- Format: "<hex-iv-24char>:<hex-authTag-32char>:<base64-ciphertext>"
```

---

### [HIGH] Bug #3 — HMAC prefix-strip co the bo prefix sai khi prefix chua trong signature

**File**: `shared/webhook-hmac.util.ts`, dong 27-31

```typescript
const actualSig = prefix
  ? signatureHeader.startsWith(prefix)
    ? signatureHeader.slice(prefix.length)
    : signatureHeader  // <- KHONG boc prefix, dung nguyen gia tri
  : signatureHeader;
```

Neu `prefix = "sha256="` nhung sender gui `"sha512=abcdef"` (sai prefix) → code dung nguyen `"sha512=abcdef"` de so sanh voi expected hex → always fail (do khong match), nhung KHONG throw → tra false. Hanh vi nay dung (fail an toan). Tuy nhien, neu prefix = `""` (chuoi rong, KHONG phai undefined/null) → nhanh ternary chay vao `prefix ?` la falsy → boc qua → dung nguyen header. Edge case nay co the gay loai bo viec boc prefix neu truyen "" thay vi undefined. Nen doi:
```typescript
const actualSig = prefix && signatureHeader.startsWith(prefix)
  ? signatureHeader.slice(prefix.length)
  : signatureHeader;
```

---

### [HIGH] Bug #4 — TikTok HMAC: rawBody fallback lam mat tinh chinh xac

**File**: `tiktok-shop/tiktok-shop.controller.ts`, dong 54

```typescript
const rawBody = req.rawBody ?? Buffer.from(JSON.stringify(body));
```

Neu Express chua cau hinh `rawBody: true` o middleware global → `req.rawBody` se la `undefined` → fallback sang `JSON.stringify(body)`. Van de: NestJS JSON.stringify co the khong giu nguyen byte order / whitespace cua request goc → HMAC se KHONG KHOP voi signature TikTok ky. Tuong tu tai `zalo-oa.controller.ts:34` va `shipments.controller.ts:218`.

**Fix**: Verify `rawBody: true` duoc bat trong `main.ts` hoac global middleware. Can doc file `main.ts` de confirm (chua doc trong review nay).

---

### [HIGH] Bug #5 — Zalo OA: khong co token refresh logic (7 ngay expire)

**File**: `zalo-oa/zalo-oa.service.ts`, dong 44-51

`getAccessToken()` chi doc truc tiep `process.env['ZALO_OA_ACCESS_TOKEN']`. Zalo OA access token expire sau 7 ngay. Hien tai KHONG CO refresh logic → sau 7 ngay tat ca ZNS se that bai im lang (tra `{ success: false, error: 'ZALO_OA_ACCESS_TOKEN not configured' }` neu env bi xoa, hoac tra Zalo error code neu token het han).

**Muc do**: Anh huong nghiem trong voi khach hang nhan ZNS thong bao don hang.

---

### [MEDIUM] Bug #6 — Concurrent webhook cung order KHONG co idempotency / row-level lock

**File**: `tiktok-shop/tiktok-shop.service.ts`, dong 117-133

`handleOrderStatusChange`: SELECT → UPDATE la 2 lenh rieng biet, KHONG trong transaction, KHONG co `SELECT FOR UPDATE`. Neu 2 webhook TikTok cung `order_id` den trong vong < 50ms → co the race condition → 2 UPDATE cung chay → trang thai cuoi la unpredictable.

**Fix de xuat**: Dung `FOR UPDATE` lock hoac bat idempotency bang cach check `requestId` trong `integration_webhook_logs` truoc khi xu ly.

---

### [MEDIUM] Bug #7 — Webhook payload lon (>1MB) chua co validation

Khong tim thay kiem tra kich thuoc payload o bat ky webhook endpoint nao. Nen them `@MaxLength` hoac middleware kiem tra `Content-Length` header de tranh DoS voi payload khong lo.

---

### [LOW] Bug #8 — `TIKTOK_SHOP_APP_SECRET` fallback khi chua set la `''` (chuoi rong)

**File**: `tiktok-shop/tiktok-shop.controller.ts`, dong 53-68

```typescript
const appSecret = process.env['TIKTOK_SHOP_APP_SECRET'] ?? '';
```

Neu env chua set: `appSecret = ''` → `if (appSecret)` la falsy → bao WARN + set `signatureValid = true`. Hanh vi nay dung ve dev mode. Nhung se nguy hiem neu env bi xoa khoi prod ma khong ai phat hien → moi webhook deu "valid". Can them alert/metric khi env bi thieu trong production.

---

## 4. MIGRATION 0176 review

**Ket luan: ACCEPT voi ghi chu**

| Hang muc | Ket qua |
|---|---|
| `integration_webhook_logs` cot bat buoc | OK: source NOT NULL, signature_valid NOT NULL, payload NOT NULL DEFAULT '{}' |
| Index source+created_at | OK: `idx_iwl_source_created (source, created_at DESC)` |
| Index request_id (partial, WHERE NOT NULL) | OK: chong dedup hieu qua |
| Index tenant_id trong logs | THIEU: neu can query "tat ca log theo tenant" se full-scan. Chap nhan duoc bay gio nhung nen bo sung sau |
| `integration_credentials` UNIQUE constraint | OK: `UNIQUE (tenant_id, source)` — 1 tenant 1 credential per source |
| `integration_credentials` partial index active | OK: `WHERE is_active = TRUE` |
| Rollback script down.sql | OK: DROP INDEX truoc DROP TABLE, dung thu tu. Du 6 lenh. |
| apply thu tu len prod | Migration 0176 apply TRUOC code deploy vi code reference 2 bang nay |

---

## 5. CURL TEST CASE — 6 webhook + 3 ZNS send

```bash
# 1. TikTok Shop ORDER_STATUS_CHANGE
curl -X POST https://erp.wecha.vn/api/integrations/webhook/tiktok-shop \
  -H "Content-Type: application/json" \
  -H "x-tts-timestamp: 1716876542" \
  -H "x-tts-nonce: abc123xyz" \
  -H "x-tts-signature: <sha256-hex>" \
  -d '{"type":"ORDER_STATUS_CHANGE","data":{"order_id":"TEST-C2-0521-001","order_status":"DELIVERED"}}'

# 2. Zalo OA webhook receive (user follow event)
curl -X POST https://erp.wecha.vn/api/integrations/webhook/zalo-oa \
  -H "Content-Type: application/json" \
  -H "x-zns-signature: <sha256-hex>" \
  -d '{"event_name":"follow","follower":{"id":"zalo_uid_test","display_name":"TEST User"}}'

# 3. Zalo ZNS send order confirmed (can JWT)
curl -X POST https://erp.wecha.vn/api/integrations/zalo-oa/send-order-confirm \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT>" \
  -d '{"phone":"0901234567","orderCode":"TEST-C2-0521","customerName":"Nguyen Van A","amount":250000}'

# 4. Zalo ZNS shipping update
curl -X POST https://erp.wecha.vn/api/integrations/zalo-oa/send-shipping-update \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT>" \
  -d '{"phone":"0901234567","orderCode":"TEST-C2-0521","trackingNumber":"GHN123456","carrier":"GHN"}'

# 5. Zalo ZNS delivery done
curl -X POST https://erp.wecha.vn/api/integrations/zalo-oa/send-delivery-done \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT>" \
  -d '{"phone":"0901234567","orderCode":"TEST-C2-0521","customerName":"Nguyen Van A"}'

# 6. GHN webhook (DVVC — no auth)
curl -X POST https://erp.wecha.vn/api/shipments/webhook/ghn \
  -H "Content-Type: application/json" \
  -H "x-ghn-signature: <sha256-hex>" \
  -d '{"OrderCode":"TEST-GHN-0521","Status":"delivered","RequestId":"req-test-001"}'

# 7. GHTK webhook
curl -X POST https://erp.wecha.vn/api/shipments/webhook/ghtk \
  -H "Content-Type: application/json" \
  -H "x-ghtk-token: <hmac-token>" \
  -d '{"status":8,"order":{"label":"TEST-GHTK-0521"}}'

# 8. J&T webhook
curl -X POST https://erp.wecha.vn/api/shipments/webhook/jt \
  -H "Content-Type: application/json" \
  -H "x-jt-signature: <sha256-hex>" \
  -d '{"waybillno":"TEST-JT-0521","status":"DELIVERED"}'

# 9. ViettelPost webhook
curl -X POST https://erp.wecha.vn/api/shipments/webhook/viettelpost \
  -H "Content-Type: application/json" \
  -H "x-viettelpost-signature: <sha256-hex>" \
  -d '{"ORDER_NUMBER":"TEST-VP-0521","ORDER_STATUS":501}'
```

---

## 6. ENV BIEN CAN SET PROD (11 bien)

| Bien ENV | Dung trong code | File:line |
|---|---|---|
| `INTEGRATION_CRED_KEY` | AES-256-GCM key (64 hex chars) | `credential-crypto.service.ts:21` |
| `TIKTOK_SHOP_APP_SECRET` | HMAC verify TikTok webhook | `tiktok-shop.controller.ts:53` |
| `ZALO_OA_ACCESS_TOKEN` | Gui ZNS + CS message | `zalo-oa.service.ts:45` |
| `ZALO_OA_SECRET_KEY` | HMAC verify webhook Zalo OA | `zalo-oa.service.ts:208` |
| `GHN_WEBHOOK_SECRET` | HMAC verify webhook GHN | `shipments.controller.ts:164` |
| `GHTK_WEBHOOK_SECRET` | HMAC verify webhook GHTK | `shipments.controller.ts:173` |
| `JT_WEBHOOK_SECRET` | HMAC verify webhook J&T | `shipments.controller.ts:182` |
| `VIETTELPOST_WEBHOOK_SECRET` | HMAC verify webhook ViettelPost | `shipments.controller.ts:191` |
| `ZALO_ZNS_TEMPLATE_ORDER_CONFIRMED` | Template ID ZNS xac nhan don | `zalo-oa.service.ts:72` |
| `ZALO_ZNS_TEMPLATE_SHIPPING_UPDATE` | Template ID ZNS giao hang | `zalo-oa.service.ts:73` |
| `ZALO_ZNS_TEMPLATE_DELIVERY_DONE` | Template ID ZNS giao thanh cong | `zalo-oa.service.ts:74` |

---

## 7. CHECKLIST PRE-DEPLOY

- [ ] **[BLOCK]** Fix Bug #1 (`updateStatus` WHERE clause) TRUOC deploy — neu deploy voi bug nay, moi lan update status se overwrite toan bo bang log
- [ ] Migration 0176 apply prod TRUOC code deploy (CREATE TABLE truoc, roi deploy code)
- [ ] Verify `rawBody: true` bat trong Express/NestJS middleware (`main.ts`) — neu khong bat, HMAC se sai doi voi webhook TikTok/DVVC
- [ ] 11 ENV bien set trong `/opt/.../api/.env` prod (xem Section 6)
- [ ] Redis prod san (port 6379) — rate limiter phu thuoc Redis; neu khong co Redis, fail-open (cho phep tat ca)
- [ ] HMAC secret cho 4 DVVC khop chinh xac voi dashboard DVVC config (copy-paste, khong gan tay)
- [ ] Zalo ZNS template ID da duoc Zalo Business approve (khong dung sandbox ID tren prod)
- [ ] Test smoke 6 webhook + 3 ZNS sau deploy (dung curl o Section 5)
- [ ] Fix comment schema + migration (Bug #2) — khong block deploy nhung can fix tranh nham lan
- [ ] Plan Zalo OA token refresh (Bug #5) — neu khong fix, after 7 ngay ZNS se fail

---

## 8. CAU HOI CEO ERP

**Q1 — [Block deploy]** Bug #1 `updateStatus` WHERE clause = `undefined` → UPDATE all rows. C2 can fix ngay truoc khi deploy hay CEO ERP review + approve fix nhanh?

**Q2 — [Architecture]** Zalo OA access token expire 7 ngay. Cach xu ly: (a) cron job tu dong refresh dung refresh_token, (b) admin manually cap nhat env moi 7 ngay, hay (c) luu token vao `integration_credentials` voi TTL va tu dong refresh khi het han? Option (c) sach nhat nhung ton them 2-3 ngay code.

**Q3 — [Compliance]** Webhook log retention policy: giu bao lau? NĐ 13/2023 yeu cau luu log truy cap PII. De xuat 90 ngay → sau do soft-delete (xoa payload, giu metadata). Can CEO/Letri duyet?

**Q4 — [Rate limit]** Hien tai rate limit 100 req/min/source/IP la shared cho tat ca tenant. Co can tach Sandbox vs Production rate limit khong (TikTok co 2 moi truong)? Hay van dung chung?

**Q5 — [Missing]** `INTEGRATION_CRED_KEY` la AES key de ma hoa credential. Neu key nay bi thay doi (rotate), tat ca credential cu se khong giai ma duoc. Can co migration strategy khi rotate key (re-encrypt all rows). CEO ERP co ke hoach rotate key chua?

---

## 9. DANH GIA TONG

| Tieu chi | Diem /10 | Note |
|---|---|---|
| Bao mat (HMAC + AES + rate limit + PII) | 7.5/10 | timingSafeEqual + AES-GCM dung. Tru: rate limit la fixed window (khong phai sliding), PII mask co the lot so thuan tuy, token refresh thieu |
| Code quality (DRY + naming + error handling) | 8/10 | Shared module gon, DRY tot, naming ro. Tru: comment schema sai format, `updateStatus` WHERE bug nghiem trong |
| Migration safety (rollback + index) | 8.5/10 | Rollback day du, index hop ly. Thieu index tenant_id trong logs nhung chap nhan bay gio |
| Test coverage (unit + e2e) | 3/10 | Khong tim thay file *.spec.ts nao cho integration module trong review scope |
| Production readiness (env + log + monitoring) | 7/10 | ENV duoc document, log co PII mask, fail-soft dung. Tru: thieu alert khi ENV khong set trong prod, thieu metric webhook error rate |

**Tong ket**: Code duoc viet co chu y bao mat (timingSafeEqual, AES-GCM, PII mask, fail-soft log). Nhung co 1 bug critical (Bug #1 — updateStatus WHERE = undefined) phai fix TRUOC khi deploy. Zalo token refresh (Bug #5) can co ke hoach ro rang. Test coverage rat thap can bo sung sau.

---

## 10. LICH SU

| Ngay | Su kien |
|---|---|
| 2026-05-16 16:42 | Commit `7948eec` — C2 Wire 6 san TMDT/DVVC Phase 3 W42 |
| 2026-05-21 | Worker Sonnet review theo dispatch CEO ERP |
