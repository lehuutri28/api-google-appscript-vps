# BRIEF — Batch 3 — 3 flow Sàn TMĐT COMPLEX (opus tier)

**Date**: 2026-05-04
**Author**: C11 N8N AUTOMATION
**Worker target**: worker-opus 4.7 (cost ~$4.50, ETA 18-24h tuần tự)
**Reference**: `docs/plans/n8n_2026-05-04-22-flow-worker-dispatch-plan.md`

→ Header bắt buộc đọc: xem Batch 1 brief (lặp).

## 🔴 Lý do dùng OPUS

- Schema 3 sàn rất khác nhau (variant, promotion, fulfillment status)
- HMAC signing pattern phức tạp
- Idempotency BẮT BUỘC (đơn không được tạo 2 lần)
- Rate limit + retry với exponential backoff
- Error handling phải multi-layer

## ⚠️ THỨ TỰ TUẦN TỰ (KHÔNG parallel)

```
1. Build wf-50 Shopee → test 5 case → Letri OK
2. Học pattern từ wf-50 → áp wf-51 Lazada (nhanh hơn 30%)
3. Áp wf-52 Tiki (tận dụng pattern)
```

→ Chia parallel sẽ tốn token gấp 3 + bị conflict idempotency table.

---

# BRIEF #1 — wf-50 Shopee Sync Orders ⭐ ĐẦU TIÊN

**Mục đích**: Sync mọi đơn Shopee → ERP orders với status mapping + product mapping + customer mapping.

**Trigger**:
- **Webhook** Shopee push (real-time): `/webhook/shopee-order-event`
- **Cron poll** backup mỗi 30 phút: `*/30 * * * *` (đối soát đơn webhook miss)

**Schema Shopee event** (reference https://open.shopee.com/documents):
```json
{
  "shop_id": 123,
  "code": "order.update",
  "data": {
    "ordersn": "201234567",
    "status": "READY_TO_SHIP",
    "update_time": 1700000000
  },
  "timestamp": 1700000000
}
```

**Steps wf-50**:
1. Webhook receiver
2. Verify HMAC SHA256 (header `Authorization` = HMAC(partner_key, body))
3. Switch theo `code`:
   - `order.update` → fetch chi tiết
   - `order.cancel` → mark cancel
   - `order.ship` → trigger shipping
4. HTTP GET Shopee `/api/v2/order/get_order_detail`:
   ```
   ?partner_id=...&shop_id=...&order_sn_list=...&access_token=...&sign=HMAC...
   ```
5. Map Shopee → ERP order:
   - `customer`: lookup `customers.shopee_user_id` HOẶC create new
   - `items`: map SKU `item_sku` → `products.sku` ERP. IF không match → flag manual
   - `shipping_address`: parse từ `recipient_address`
   - `payment_method`: 'cod' / 'transfer'
6. **Idempotency check**: SELECT `webhook_idempotency` WHERE key = `shopee-{ordersn}` → IF exists, SKIP
7. POST `/api/v1/admin/orders` với header `X-Idempotency-Key: shopee-{ordersn}`
8. INSERT `webhook_idempotency` (key, processed_at)
9. INSERT `shopee_sync_log` (ordersn, action, status, result_id, error)
10. IF order.status='READY_TO_SHIP' → trigger wf-61 shipping
11. Telegram alert sale "Đơn Shopee {ordersn} 250k synced #1234"

**Cron poll backup** (mỗi 30 phút):
1. SELECT max processed_at từ `shopee_sync_log` last 24h
2. HTTP GET Shopee `/api/v2/order/get_order_list?time_range_field=update_time&from=...&to=NOW`
3. Loop orders → check idempotency → process

**Failure modes**:
- Shopee API 429 → retry exponential 30s/60s/120s/240s/480s (5 lần max)
- Shopee API 5xx → retry 3 lần wait 60s
- ERP API 500 → save vào `shopee_sync_dlq` + Telegram alert dev
- HMAC sai → 401 + log spam
- Product SKU không map → flag pending_review, KHÔNG abort
- Customer không có địa chỉ → tạo order WHERE shipping_required=false, alert sale

**Test plan** (10 case):
1. Webhook order.create new → ERP order tạo OK
2. Webhook order.update status=ship → ERP order update status
3. Webhook duplicate (same ordersn 2 lần) → idempotency block, KHÔNG tạo 2 order
4. Webhook HMAC sai → 401
5. Item SKU không tồn tại trong ERP → flag pending_review
6. Customer Shopee mới → create customer + order
7. API Shopee timeout → retry exponential
8. Cron poll backfill missing 1 order → tạo OK
9. 100 orders cùng lúc → KHÔNG vượt rate limit
10. Order cancel → ERP update status=cancelled

**Output**: `n8n_wf-50-shopee-sync-orders.json` (~40-50 nodes)

**Migration cần**:
- `n8n_NNNN_shopee_sync_log.sql` — table log
- Reuse `webhook_idempotency` đã có

---

# BRIEF #2 — wf-51 Lazada Sync Orders (sau khi wf-50 OK)

**Khác biệt với Shopee**:
- API endpoint: `https://api.lazada.vn/rest`
- Auth: `app_key` + `sign_method=sha256` + `timestamp`
- Webhook event tên: `tradeOrderListUpdated`
- Status mapping khác:
  - Lazada: `pending`, `ready_to_ship`, `shipped`, `delivered`, `returned`
  - ERP: `pending`, `processing`, `shipped`, `completed`, `returned`

**Steps**: clone wf-50 pattern, sửa adapter Lazada

**Output**: `n8n_wf-51-lazada-sync-orders.json`

---

# BRIEF #3 — wf-52 Tiki Sync Orders (sau wf-51 OK)

**Khác biệt**:
- API: `https://api.tiki.vn/integration/v2`
- Auth: Bearer token + `X-Tiki-Service-Key`
- Webhook: ít hơn, chủ yếu poll
- Schema items có `seller_id` → cần filter chỉ shop Wecha

**Output**: `n8n_wf-52-tiki-sync-orders.json`

---

## 🛡 PATTERN CHUNG (worker phải apply cho cả 3)

### Idempotency
```javascript
// Mọi POST tới ERP có header X-Idempotency-Key
// Format key: <platform>-<order_id>
// Save vào webhook_idempotency table TRƯỚC khi POST
// IF SELECT trả 1 row → SKIP toàn bộ
```

### Rate limit retry
```javascript
// Shopee: 1000 req/h
// Lazada: 500 req/min
// Tiki: 200 req/min
// → Set node Wait giữa các batch + retry exponential
```

### Audit log
```sql
INSERT INTO platform_sync_log (
  platform, event_type, ordersn, action, status,
  request_payload, response_payload, error, created_at
) VALUES (...);
```

### Customer dedupe
```sql
-- Lookup theo (phone, platform_user_id) trước khi tạo mới
SELECT id FROM customers
WHERE phone = $1 OR shopee_user_id = $2 OR lazada_user_id = $3 OR tiki_user_id = $4
LIMIT 1;
```

### Product SKU mapping
```sql
-- Mọi sàn dùng cùng SKU = barcode 893xxx
-- Flag `pending_review` nếu sàn trả SKU không match
SELECT id FROM products WHERE sku = $1 OR ANY(barcode_alts) = $1;
```

---

## 📋 CHECKLIST OPUS WORKER

- [ ] Đọc 3 brief Batch 3
- [ ] Đọc 3 lesson đặc biệt:
  - `n8n_2026-05-01-dangling-node-reference-after-rename.md`
  - `n8n_2026-04-28-postgres-queryreplacement-array-trap.md`
  - `n8n_2026-05-02-c11-multiple-ia-violations.md`
- [ ] Build wf-50 Shopee FIRST (40-50 node)
- [ ] Test 10 case Shopee → giao Letri test thật với 1 đơn live
- [ ] Letri OK Shopee → chuyển wf-51 Lazada (clone pattern)
- [ ] Letri OK Lazada → chuyển wf-52 Tiki (clone pattern)
- [ ] Mỗi flow commit branch riêng `n8n/<NN>-<platform>-sync`

## 🚦 DEPENDENCY

Trước khi spawn opus:
1. Letri cấp **partner_key Shopee** (env n8n container)
2. Letri cấp **app_key Lazada**
3. Letri cấp **Tiki service key**
4. Letri tạo credential ERP API JWT trong n8n

→ Em ghi sẵn TASK_LOG dependency block until Letri provide.

---

## 💰 COST BREAKDOWN

| Flow | Token estimate | Cost USD |
|---|---|---|
| wf-50 Shopee (40-50 node, 8h) | ~50k input + 30k output | $1.80 |
| wf-51 Lazada (clone, 6h) | ~30k input + 20k output | $1.20 |
| wf-52 Tiki (clone, 4h) | ~25k input + 15k output | $0.90 |
| **Tổng** | ~170k token | **$3.90** |

(Em ước thấp hơn $4.50 plan cũ vì opus reuse pattern wf-50 cho 51+52.)

---

*C11 — Brief Batch 3 — 2026-05-04*
