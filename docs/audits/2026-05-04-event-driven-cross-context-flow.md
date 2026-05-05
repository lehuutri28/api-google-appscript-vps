# Audit Event-Driven Cross-Context Flow — 2026-05-04

> Auditor: Worker Sonnet 4.6  
> Scope: `/claude/pos-system/apps/api/src/modules/`  
> Rule ref: `.claude/rules/14-event-driven.md`  
> Mode: READ-ONLY — không sửa code

---

## 1. Tổng quan

| Item | Số lượng |
|------|----------|
| Event emit điểm | 12 (11 thực tế + 1 trong comment module) |
| Event name duy nhất | 6 |
| Handler (@OnEvent) thực sự | 1 |
| Bounded context liên quan | 7 (auth, payments, payment-gateway, inventory, inventory-sync, orders, manufacturing, waste) |
| Event có handler | 1/6 |
| Event KHÔNG có handler (dead event) | 5/6 |
| `event_log` table tồn tại | KHÔNG |
| `outbox_events` table tồn tại | KHÔNG |

---

## 2. Event Matrix (full)

| Event name | Emitter (module/file) | Listener (@OnEvent) | Logged to event_log? | Idempotent? | Issue |
|-----------|----------------------|---------------------|----------------------|-------------|-------|
| `inventory.updated` | inventory/inventory.service.ts (4 điểm emit) | inventory-sync/inventory-sync.service.ts | KHÔNG | KHÔNG | Handler thiếu try/catch; emit inside loop không atomic; replay → double platform push |
| `inventory.updated` | orders/orders.service.ts (1 điểm emit) | inventory-sync/inventory-sync.service.ts | KHÔNG | KHÔNG | Emit sau nhiều DB insert trong loop; transaction rollback → event đã bay |
| `inventory.updated` | manufacturing/manufacturing.service.ts (1 điểm emit) | inventory-sync/inventory-sync.service.ts | KHÔNG | KHÔNG | oldQuantity hardcode = 0 → sai nếu SP đã có tồn kho trước SX |
| `payment.completed` | payments/payments.service.ts (1 điểm emit) | KHÔNG CÓ HANDLER | KHÔNG | N/A | Dead event — emit xong không ai nghe; cashbook đã ghi trước khi emit |
| `PAYMENT_COMPLETED` | payment-gateway/payment-gateway.controller.ts (2 điểm: VNPay IPN + MoMo IPN) | KHÔNG CÓ HANDLER | KHÔNG | N/A | **CRITICAL**: tên khác `payment.completed` (uppercase vs lowercase); emit từ IPN — không wire PaymentsService; TODO comment từ BUG-003 chưa xử lý |
| `audit.token.revoked` | auth/auth.service.ts | KHÔNG CÓ HANDLER | KHÔNG | N/A | Dead event — emit xong không ghi đâu; vi phạm rule N9 |
| `audit.security.incident` | auth/auth.service.ts | KHÔNG CÓ HANDLER | KHÔNG | N/A | **CRITICAL**: security event không có handler, không persist → repudiation risk (STRIDE R) |
| `auth.service_token.minted` | auth/auth.service.ts | KHÔNG CÓ HANDLER | KHÔNG | N/A | Dead event — service token minted không trace được |
| `audit.waste.created` | waste/waste.service.ts | KHÔNG CÓ HANDLER | KHÔNG | N/A | Dead event — waste log emit nhưng không ai nghe |

### Ghi chú phân loại tên event

Có 2 vấn đề về naming:
- `payment.completed` (emit từ `payments.service.ts`) vs `PAYMENT_COMPLETED` (emit từ `payment-gateway.controller.ts`) — hai string khác nhau, NestJS EventEmitter2 phân biệt case-sensitive. Đây là bug thực tế, không chỉ là style.
- Tên event không tuân thủ convention rule 14 (`<bounded_context>.<aggregate>.<action>`): ví dụ `inventory.updated` thiếu aggregate, đúng phải là `inventory.stock.updated`.

---

## 3. Event Flow Diagram (text-based)

```
FLOW 1 — Inventory Update (duy nhất flow có handler đầy đủ)
==============================================================

[POS Order] orders/orders.service.ts: createOrder()
  └─emit→ inventory.updated {tenantId, branchId, productId, oldQty, newQty, reason:'sale'}
              └─@OnEvent→ inventory-sync/inventory-sync.service.ts: handleInventoryUpdated()
                             └─pg-boss.enqueue('sync-stock-to-platform')
                                          └─processor: handleSyncToPlatform()
                                                         └─syncLogs INSERT (có try/catch OK)
                                                         └─TODO: push to Shopee/Lazada/Tiki API

[n8n Import] inventory/inventory.service.ts: adjustInventory()
  └─emit→ inventory.updated {tenantId, branchId, productId, oldQty, newQty, reason:'import'|'export'|...}
              └─@OnEvent→ (same handler as above)

[Manufacturing] manufacturing/manufacturing.service.ts: completeManufacturingOrder()
  └─emit→ inventory.updated {tenantId, branchId, productId, oldQty=0(HARD), newQty, reason:'import'}
              └─@OnEvent→ (same handler)
                            ⚠️ oldQuantity ALWAYS 0 — incorrect if product had existing stock


FLOW 2 — Payment Completed (BROKEN — 2 emitters, 0 handlers)
==============================================================

[PaymentsService] payments/payments.service.ts: markTransactionSuccess()
  └─emit→ 'payment.completed' (lowercase, constant PAYMENT_COMPLETED)
              └─NO HANDLER — event dies silently

[VNPay IPN] payment-gateway/payment-gateway.controller.ts: handleVnpayIpn()
  └─emit→ 'PAYMENT_COMPLETED' (UPPERCASE string literal)
              └─NO HANDLER — different key from 'payment.completed'
              ⚠️ NOTE: PaymentsService.markTransactionSuccess() is NOT called from IPN handler
              ⚠️ TODO comment: "wire PAYMENT_COMPLETED event to PaymentsService after C1 merges BUG-003"

[MoMo IPN] payment-gateway/payment-gateway.controller.ts: handleMomoIpn()
  └─emit→ 'PAYMENT_COMPLETED' (UPPERCASE string literal)
              └─NO HANDLER — same as VNPay


FLOW 3 — Auth Audit (COMPLETELY DEAD — 0 handlers)
==============================================================

[Auth logout] auth/auth.service.ts: revokeRefreshToken()
  └─emit→ 'audit.token.revoked' {type, jti, userId, ttl, timestamp}
              └─NO HANDLER

[Auth security] auth/auth.service.ts: revokeAllUserTokens()
  └─emit→ 'audit.security.incident' {type, userId, reason, timestamp, severity:'critical'}
              └─NO HANDLER — CRITICAL security event not persisted anywhere

[Auth service token] auth/auth.service.ts: mintServiceToken()
  └─emit→ 'auth.service_token.minted' {serviceUserId, email, label, ttlDays, mintedBy, issuedAt}
              └─NO HANDLER


FLOW 4 — Waste Audit (DEAD)
==============================================================

[Manufacturing waste] waste/waste.service.ts: create()
  └─emit→ 'audit.waste.created' {tenantId, userId, wasteLogId, materialId, wasteQty}
              └─NO HANDLER
```

---

## 4. Issue Findings

### 4.1 DEAD EVENTS (emit nhưng không có handler)

| Severity | Event | Emitter | Impact |
|----------|-------|---------|--------|
| CRITICAL | `audit.security.incident` | auth/auth.service.ts | Security event `all-tokens-revoked` không persist → không thể audit sau incident; vi phạm STRIDE Repudiation |
| HIGH | `PAYMENT_COMPLETED` (uppercase) | payment-gateway/payment-gateway.controller.ts (2 IPN handlers) | VNPay + MoMo IPN nhận xác nhận thanh toán nhưng KHÔNG gọi PaymentsService → order status không update, cashbook không ghi |
| HIGH | `payment.completed` (lowercase) | payments/payments.service.ts | Emit sau cashbook ghi — có thể listener tương lai nhận double data nếu cả 2 emitter wired |
| MEDIUM | `audit.token.revoked` | auth/auth.service.ts | Token revoke không traceable |
| MEDIUM | `auth.service_token.minted` | auth/auth.service.ts | Service token audit không hoạt động |
| LOW | `audit.waste.created` | waste/waste.service.ts | Waste audit log chỉ trong DB row, không trigger downstream |

### 4.2 KEY NAME MISMATCH (tạo silent failure)

```
payments/payments.service.ts:   emit('payment.completed')  ← lowercase, constant
payment-gateway/controller.ts:  emit('PAYMENT_COMPLETED')  ← uppercase, string literal

NestJS EventEmitter2 phân biệt case → KHÔNG bao giờ match nhau
→ Ngay cả khi có handler lắng nghe 'payment.completed', VNPay/MoMo IPN vẫn không trigger
```

### 4.3 MISSING event_log TABLE (vi phạm Rule 14 section 2 + Rule N9)

Rule 14-event-driven.md định nghĩa schema `event_log` bắt buộc:
```sql
CREATE TABLE event_log (
  id, event_id, tenant_id, aggregate_type, aggregate_id,
  event_type, event_version, payload, metadata,
  occurred_at, recorded_at
);
```

Thực tế: bảng này **KHÔNG TỒN TẠI** trong schema (đã kiểm tra toàn bộ `/database/schema/*.ts`).

Tất cả 12 điểm emit đều KHÔNG ghi vào `event_log`. 100% vi phạm Rule N9.

### 4.4 MISSING TRY/CATCH trong Handler

Handler duy nhất (`inventory-sync.service.ts: handleInventoryUpdated`) KHÔNG có try/catch:

```typescript
// Hiện tại — KHÔNG có error handling
@OnEvent(INVENTORY_UPDATED)
async handleInventoryUpdated(payload: InventoryUpdatedPayload) {
  const configs = await this.db.select()...;  // DB lỗi → exception uncaught
  for (const config of configs) {
    await this.processor.enqueue(...);         // pg-boss down → exception uncaught
  }
}
```

Nếu `this.db` hoặc `this.processor.enqueue` throw, NestJS EventEmitter2 sẽ:
- Swallow exception mặc định (không crash app)
- Nhưng sync job KHÔNG được enqueue
- Không có alert, không retry

Vi phạm Rule N13 (fail loud).

### 4.5 MISSING OUTBOX PATTERN (vi phạm Rule 14 section 1)

Tất cả emit hiện tại đều theo pattern:
```
DB write → emit event (trong cùng service method, NGOÀI explicit transaction)
```

Rủi ro: nếu app crash sau DB write nhưng trước emit, event mất vĩnh viễn.

Ví dụ cụ thể tại `orders/orders.service.ts`:
```typescript
// Loop qua items
for (const item of dto.items) {
  await this.db.update(inventoryStock)...;   // DB write
  await this.db.insert(inventoryTransactions)...;
  this.eventEmitter.emit(INVENTORY_UPDATED, {...}); // emit per item — N emit trong 1 order
}
// Nếu item thứ 3 fail → item 1,2 đã emit nhưng order rollback? Không có explicit tx wrap
```

### 4.6 NON-IDEMPOTENT HANDLERS

`handleInventoryUpdated` KHÔNG có idempotency guard:
- Không check event ID đã xử lý
- Replay/retry → duplicate `sync-stock-to-platform` jobs enqueued
- Downstream: platform nhận 2 lần cùng qty update → OK nếu platform idempotent, nhưng không đảm bảo

Rule 14 section 5 yêu cầu:
```typescript
const processed = await this.cache.get(`evt_processed:${event.eventId}`);
if (processed) return;
```
Hiện tại: KHÔNG implement.

### 4.7 CIRCULAR EVENT RISK

Kiểm tra: `inventory-sync/inventory-sync.processor.ts` inject `EventEmitter2` nhưng KHÔNG emit event nào trong code thực tế. Không có circular risk ở thời điểm audit.

Tuy nhiên, rủi ro tiềm ẩn nếu `handleSyncFromPlatform` (pull stock từ sàn về) được implement mà emit lại `inventory.updated` → loop:
```
inventory.updated → handleInventoryUpdated → enqueue sync-stock-to-platform
→ handleSyncFromPlatform (pull từ sàn) → emit inventory.updated (nếu implement sai)
→ LOOP VÔ HẠN
```
Cần guard khi implement pull flow.

### 4.8 EVENT NAMING KHÔNG TUÂN CONVENTION

Rule 14 section 3 yêu cầu: `<bounded_context>.<aggregate>.<action>`

| Tên hiện tại | Tên đúng theo rule |
|-------------|-------------------|
| `inventory.updated` | `inventory.stock.updated` |
| `payment.completed` | `payments.payment.completed` |
| `PAYMENT_COMPLETED` | (uppercase không đúng convention) |
| `audit.token.revoked` | `auth.token.revoked` |
| `audit.security.incident` | `auth.security.incident` |
| `auth.service_token.minted` | `auth.service_token.minted` (gần đúng) |
| `audit.waste.created` | `manufacturing.waste.created` |

---

## 5. Recommend Outbox Pattern (Wave 3-4)

### Vấn đề hiện tại

```
[OrderService]
  ├─ DB update inventory_stock   ┐
  ├─ DB insert inventory_txn     ├─ không trong 1 explicit Drizzle transaction
  └─ eventEmitter.emit(...)      ┘  → app crash giữa chừng → event lost
```

### Giải pháp Wave 3-4: Outbox + Event Store

**Bước 1 — Tạo 2 bảng (migration mới)**

```sql
-- Outbox: at-least-once delivery
CREATE TABLE outbox_events (
  id          BIGSERIAL PRIMARY KEY,
  event_id    TEXT NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  event_type  TEXT NOT NULL,
  aggregate_type TEXT NOT NULL,
  aggregate_id   TEXT NOT NULL,
  tenant_id   TEXT NOT NULL,
  payload     JSONB NOT NULL,
  metadata    JSONB,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published   BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  attempts    INTEGER NOT NULL DEFAULT 0,
  last_error  TEXT
);
CREATE INDEX outbox_events_unpublished ON outbox_events (published, occurred_at) WHERE NOT published;

-- Event log: append-only audit store (Rule 14 section 2)
CREATE TABLE event_log (
  id            BIGSERIAL PRIMARY KEY,
  event_id      TEXT NOT NULL UNIQUE,
  tenant_id     TEXT NOT NULL,
  aggregate_type TEXT NOT NULL,
  aggregate_id  TEXT NOT NULL,
  event_type    TEXT NOT NULL,
  event_version INT NOT NULL DEFAULT 1,
  payload       JSONB NOT NULL,
  metadata      JSONB,
  occurred_at   TIMESTAMPTZ NOT NULL,
  recorded_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX event_log_tenant_idx ON event_log (tenant_id, aggregate_type, aggregate_id);
CREATE INDEX event_log_type_idx ON event_log (event_type, occurred_at);
REVOKE UPDATE, DELETE ON event_log FROM PUBLIC;
```

**Bước 2 — Pattern emit mới**

```typescript
// Thay vì: this.eventEmitter.emit(INVENTORY_UPDATED, payload)
// Dùng:
await db.transaction(async (tx) => {
  // 1. Business writes
  await tx.update(inventoryStock)...;
  await tx.insert(inventoryTransactions)...;

  // 2. Write outbox (cùng transaction — atomic)
  await tx.insert(outboxEvents).values({
    event_type: 'inventory.stock.updated',
    aggregate_type: 'Stock',
    aggregate_id: productId,
    tenant_id: tenantId,
    payload: { productId, branchId, oldQuantity, newQuantity, reason },
    metadata: { requestId, userId },
  });
});
// Nếu TX rollback → outbox entry cũng rollback → không bao giờ lost
```

**Bước 3 — OutboxPublisher (background worker, mỗi 5s)**

```typescript
@Injectable()
export class OutboxPublisher {
  @Cron('*/5 * * * * *')
  async publishPendingEvents() {
    const events = await this.db.select().from(outboxEvents)
      .where(eq(outboxEvents.published, false))
      .orderBy(asc(outboxEvents.occurred_at))
      .limit(100);

    for (const evt of events) {
      try {
        // Emit đến EventEmitter2 (hoặc BullMQ queue)
        this.eventEmitter.emit(evt.event_type, { ...evt.payload, _eventId: evt.event_id });

        // Mark published
        await this.db.update(outboxEvents)
          .set({ published: true, published_at: new Date() })
          .where(eq(outboxEvents.id, evt.id));

        // Ghi event_log (append-only audit)
        await this.db.insert(eventLog).values({
          event_id: evt.event_id,
          tenant_id: evt.tenant_id,
          aggregate_type: evt.aggregate_type,
          aggregate_id: evt.aggregate_id,
          event_type: evt.event_type,
          payload: evt.payload,
          metadata: evt.metadata,
          occurred_at: evt.occurred_at,
        });
      } catch (err) {
        await this.db.update(outboxEvents)
          .set({
            attempts: sql`${outboxEvents.attempts} + 1`,
            last_error: String(err),
          })
          .where(eq(outboxEvents.id, evt.id));

        if (evt.attempts >= 5) {
          this.logger.error(`Outbox publish failed 5x: eventId=${evt.event_id}`);
          // Alert ops (Telegram/Slack via n8n)
        }
      }
    }
  }
}
```

**Bước 4 — Idempotency guard trong handler**

```typescript
@OnEvent('inventory.stock.updated')
async handleInventoryUpdated(event: InventoryStockUpdatedEvent) {
  const { _eventId, ...payload } = event;
  if (!_eventId) return;  // Safety: reject unidentified events

  // Idempotency check (Redis hoặc DB)
  const alreadyProcessed = await this.redis.get(`evt:${_eventId}`);
  if (alreadyProcessed) return;

  try {
    await this.doSync(payload);
    await this.redis.set(`evt:${_eventId}`, '1', 'EX', 86400);  // 24h TTL
  } catch (err) {
    this.logger.error('handleInventoryUpdated failed', { _eventId, err });
    throw err;  // fail loud — rule N13
  }
}
```

### Timeline Đề Xuất

| Wave | Task | Priority |
|------|------|----------|
| Wave 3 | Tạo migration `event_log` + `outbox_events` | MUST |
| Wave 3 | Fix `PAYMENT_COMPLETED` key mismatch (uppercase → constant) | MUST |
| Wave 3 | Thêm try/catch vào `handleInventoryUpdated` | MUST |
| Wave 3 | Wire IPN → PaymentsService.markTransactionSuccess() (BUG-003) | MUST |
| Wave 3 | Implement handler cho `audit.security.incident` → persist DB | MUST |
| Wave 4 | OutboxPublisher background worker | HIGH |
| Wave 4 | Migrate tất cả emit sang outbox pattern | HIGH |
| Wave 4 | Idempotency guard trong handlers | HIGH |
| Wave 4 | Rename events theo convention rule 14 section 3 | MEDIUM |
| Wave 5 | BullMQ thay EventEmitter2 cho cross-context events | LOW |

---

## 6. Top 10 Cross-Context Flow Cần Audit Thêm

Các flow dưới đây chưa có event, hiện chạy qua direct service call. Khi scale sẽ cần event-driven để decoupled:

1. **Order → Accounting**: `orders.service.ts` tạo order nhưng không emit event cho accounting ghi bút toán. Hiện tại cashbook ghi trực tiếp trong orders.service (tight coupling).

2. **Order → Customer CRM**: Cập nhật `totalSpent + totalOrders` gọi trực tiếp `customers` table trong `orders.service.ts` — cần event `orders.order.completed` để customer-crm service phản ứng độc lập.

3. **Payment → Order Status Update**: IPN nhận xác nhận thanh toán nhưng không update order status (BUG-003 chưa fix). Sau BUG-003 cần flow: `payments.payment.completed` → `orders.order.paid`.

4. **Manufacturing Complete → Stock Adjustment**: `manufacturing.service.ts` emit `inventory.updated` với `oldQuantity=0` sai. Cần audit thực tế tồn kho thành phẩm trước khi SX xong.

5. **Purchase Order Received → Inventory Import**: Module `purchase-orders` chưa audit — cần kiểm tra có emit `inventory.updated` khi GR (Goods Receipt) không hay vẫn write trực tiếp.

6. **Returns → Inventory + Refund**: Module `returns` chưa audit — return nhập lại kho và hoàn tiền có phải qua 2 event riêng không?

7. **Low Stock → Auto PO Draft**: Module `inventory-rules` chưa audit — có trigger event `inventory.stock.depleted` để auto-tạo PO draft không?

8. **Loyalty Points Award**: Không thấy event listener cho loyalty/points sau đơn hàng hoàn thành. Customer spending update trực tiếp, không qua event.

9. **Waste Log → COGS Adjustment**: `audit.waste.created` emit nhưng không có handler → manufacturing cost không được điều chỉnh khi ghi phế liệu.

10. **Stock Transfer → Branch Inventory**: Module `stock-transfers` chưa audit — transfer giữa kho có emit `inventory.updated` cho cả kho nguồn lẫn kho đích không?

---

## 7. Summary Severity Matrix

| Severity | Count | Issues |
|----------|-------|--------|
| CRITICAL | 2 | `audit.security.incident` không persist; `PAYMENT_COMPLETED` uppercase không bao giờ match handler |
| HIGH | 3 | Dead event `payment.completed`; IPN không wire PaymentsService (BUG-003); `handleInventoryUpdated` không try/catch |
| MEDIUM | 4 | Dead events: `audit.token.revoked`, `auth.service_token.minted`, `audit.waste.created`; `oldQuantity=0` sai trong manufacturing emit |
| LOW | 3 | Event naming vi phạm convention; không có idempotency guard; Outbox chưa implement |
| INFO | 1 | `inventory-sync.processor.ts` inject EventEmitter2 nhưng không dùng — unused dependency |

---

*Audit hoàn thành. Không có code nào bị sửa đổi. Tất cả finding dựa trên đọc file thực tế.*
