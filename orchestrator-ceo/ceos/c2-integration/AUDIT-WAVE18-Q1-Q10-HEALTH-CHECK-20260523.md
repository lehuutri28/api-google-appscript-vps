# 🔍 AUDIT WAVE 18 — Integration Health Q1-Q10 (BRIEF Opus C2 Wave 18)

**Người làm**: C2 Integration (Opus tự grep code BE, KHÔNG worker)
**Ngày**: 2026-05-23
**Method**: grep evidence từ code BE đã commit (Wave 14+16+17 + phache + 4 ĐVVC)
**Source files audited**: 12 file BE integrations + 1 schema + 4 module controller

---

## TỔNG QUAN

| Q | Mục | Trạng thái | Evidence | Action |
|---|---|---|---|---|
| Q1 | API Rate Limit 100 req/min/source/IP | ✅ **PASS** | `webhook-rate-limiter.service.ts:14-15` DEFAULT_LIMIT=100, WINDOW_SECONDS=60 | — |
| Q2 | Webhook Signature HMAC SHA-256 | ✅ **PASS** | `webhook-hmac.util.ts:38` `crypto.timingSafeEqual()` | — |
| Q3 | Idempotency requestId dedup | ✅ **PASS** | `webhook-log.service.ts:64-66` guard empty + `eq(requestId)` (Bug #1 fix Wave 17) | — |
| Q4 | Retry Policy (n8n) | ⚠️ **PARTIAL** | Webhook log có status `pending/processed/failed` nhưng KHÔNG có auto-retry worker | Defer — n8n workflow xử lý, KHÔNG động n8n (memory rule) |
| Q5 | Audit Log Retention 90 ngày | ❌ **FAIL** | KHÔNG có cron retention `delete WHERE created_at < 90d` | **Wave 19** — soft-delete payload, giữ metadata (DUYET cũ section 4 W17) |
| Q6 | Sandbox vs Production isolation | ✅ **PASS** | Wave 16 tách env — `TIKTOK_SHOP_ENV` / `ZALO_OA_ENV` / `SHIPMENT_ENV` + Redis key env-aware | — |
| Q7 | Secret Rotation AES 90 ngày | ❌ **FAIL** | KHÔNG có `rotateKey()` method trong `credential-crypto.service.ts`. AES-256-GCM static 64 hex | **Wave 19** — em đề xuất script rotate v1→v2 (DUYET cũ Q5) |
| Q8 | Monitoring Prometheus + Telegram alert | ❌ **FAIL** | KHÔNG có metric/prometheus. KHÔNG có alert rule | **Wave 20** — defer (cần infra setup riêng) |
| Q9 | Error Recovery — replay endpoint | ⚠️ **PARTIAL** | phache HMAC có replay attack prevention (timestamp lệch ≤60s) nhưng KHÔNG có `POST /admin/webhooks/:id/replay` | **Wave 19** — add replay endpoint |
| Q10 | Throughput SLA 100 req/min sustained | ❓ **UNVERIFIED** | KHÔNG có `apps/api/test/load/` folder. Chưa có ab/k6 test | **Wave 20** — defer (cần test infra) |

**Kết quả**: 4 ✅ PASS / 2 ⚠️ PARTIAL / 4 ❌ FAIL — Wave 18 BRIEF chỉ làm Phase 4 Twilio + Webhook Leads, defer Q5/Q7/Q8/Q9/Q10 sang Wave 19+20.

---

## Q1 — Rate Limit ✅ PASS

**Evidence**: `apps/api/src/modules/integrations/shared/webhook-rate-limiter.service.ts`

```ts
const DEFAULT_LIMIT = 100;      // dòng 14
const WINDOW_SECONDS = 60;      // dòng 15

async check(source: string, ip: string, environment: 'sandbox' | 'production' = 'production'): Promise<boolean> {
  const key = `webhook:rate:${source}:${environment}:${ip}`;
  // Redis INCR + EXPIRE sliding window 60s
  // current > 100 → return false (reject)
}
```

- Algorithm: Redis INCR + EXPIRE (fixed window 60s)
- Fail-open khi Redis down (KHÔNG block prod traffic)
- 3 callers: TikTokShop / ZaloOA / Shipments (4 ĐVVC)

**Caveat**: Naming "sliding-window" thực tế là fixed-window (LOW bug Code Review Wave 17 đã note). KHÔNG block.

## Q2 — HMAC Signature ✅ PASS

**Evidence**: `webhook-hmac.util.ts:38`

```ts
return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(actualSig, 'utf8'));
```

- `timingSafeEqual` chống timing attack
- Prefix-strip sha256=/sha512=
- 6 webhook đã wire: TikTok Shop sha256(timestamp+nonce+rawBody) / Zalo OA / 4 ĐVVC (GHN_WEBHOOK_SECRET, GHTK_WEBHOOK_SECRET, JT_WEBHOOK_SECRET, VIETTELPOST_WEBHOOK_SECRET)
- phache có HMAC guard riêng (`phache-hmac.guard.ts`)

## Q3 — Idempotency requestId ✅ PASS

**Evidence**: `integration_webhook_logs` schema dòng 13 + Bug #1 fix Wave 17 commit `ade1926`

```ts
// schema: requestId varchar(100) -- dedup key
// service updateStatus dòng 64-66:
if (!requestId) {
  this.logger.warn('WebhookLogService.updateStatus called with empty requestId — skipped');
  return;
}
// dòng 78:
.where(eq(integrationWebhookLogs.requestId, requestId))
```

- Bug #1 CRITICAL fix Batch 2.5 LIVE
- 6/6 unit test PASS (Wave 17)

## Q4 — Retry Policy ⚠️ PARTIAL

- Webhook log status: `pending` → `processed` / `failed` / `skipped`
- KHÔNG có auto-retry worker — phụ thuộc n8n workflow (memory rule CẤM động n8n)
- **Action**: Defer — n8n wf-37/38 đã có retry policy riêng. Wave 19 xem xét thêm `replay` endpoint cho manual.

## Q5 — Retention 90 ngày ❌ FAIL

- KHÔNG có cron retention
- DUYET cũ section 4 W17 đã ghi: defer 90 ngày + soft-delete payload, giữ metadata + cron daily 03:00 + index `idx_webhook_logs_retention`
- **Action Wave 19**: viết cron + migration soft-delete column

## Q6 — Sandbox vs Production ✅ PASS

**Evidence**: Wave 16 commit `7c69adf` + verify dòng 27-34 webhook-rate-limiter:

```ts
async check(source: string, ip: string, environment: 'sandbox' | 'production' = 'production')
const key = `webhook:rate:${source}:${environment}:${ip}`;
```

3 callers đọc env:
- `tiktok-shop.controller.ts:47` → `TIKTOK_SHOP_ENV`
- `zalo-oa.service.ts:201` → `ZALO_OA_ENV`
- `shipments.controller.ts:211` → `SHIPMENT_ENV`

Default 'production' backward compat. Sandbox dev test KHÔNG block prod quota.

## Q7 — Secret Rotation ❌ FAIL

- `credential-crypto.service.ts` chỉ encrypt/decrypt static key từ `INTEGRATION_CRED_KEY` env
- KHÔNG có `rotateKey(v1 → v2)` method
- DUYET cũ Q5 đề xuất Wave 17 — defer
- **Action Wave 19**: viết `feedback_aes_credential_rotate_strategy.md` + script rotate

## Q8 — Monitoring ❌ FAIL

- KHÔNG có Prometheus/Grafana metric
- KHÔNG có Telegram alert hook
- **Action Wave 20**: cần infra setup riêng (Letri/CEO ERP duyệt)

## Q9 — Error Recovery Replay ⚠️ PARTIAL

- phache HMAC guard có anti-replay 60s window
- KHÔNG có endpoint `POST /admin/webhooks/:id/replay` để manual replay từ dashboard
- **Action Wave 19**: thêm replay endpoint + queue (pg-boss hoặc BullMQ)

## Q10 — Throughput SLA ❓ UNVERIFIED

- KHÔNG có folder `apps/api/test/load/`
- Chưa có ab/k6 test 100 req/min sustained / 500 peak
- **Action Wave 20**: setup k6 + load test

---

## 📋 TÓM TẮT — Phân loại defer

| Wave | Items |
|---|---|
| **Wave 18** (hôm nay) | Phase 4 Twilio + SendGrid + Webhook Leads 4 channel (BRIEF section 2+3) |
| **Wave 19** | Q5 retention 90d + Q7 AES rotate + Q9 replay endpoint (~5h) |
| **Wave 20** | Q8 Prometheus monitoring + Q10 load test infra (cần Letri duyệt infra) |

C2 đề xuất CEO ERP review + brief Wave 19+20 sau khi Wave 18 LIVE Batch tiếp.

---

— C2 Integration, 2026-05-23
