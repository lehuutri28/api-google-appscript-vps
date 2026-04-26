# CLAUDE.md — Module Payments

> ⚠️ **Folder này CHỈ chứa doc.** Code thật ở `claude/pos-system/apps/api/...` (gitignored).
> Khi làm việc với code → cd vào pos-system. File này là rule/gotcha, không phải implementation.


> Đây là module SHARP EDGE TÀI CHÍNH. Bug = mất tiền thật.

---

## Cảnh báo

🔴 Module này:
- Tạo payment URL (VNPay, MoMo)
- Verify IPN webhook callback
- Process refund
- Track payment status
- Reconcile với accounting

**Bug = mất tiền, double-charge user, hoặc thất thoát.**

---

## Rules áp dụng

- [Rule 01: Security](../../../../../../.claude/rules/01-security.md)
- [Rule 03: Database (Drizzle 0.38)](../../../../../../.claude/rules/03-database-drizzle.md) — Decimal cho money, transactions
- [Rule 10: Error Handling](../../../../../../.claude/rules/10-error-handling.md) — Idempotency
- [Rule 14: Event-driven](../../../../../../.claude/rules/14-event-driven.md) — Outbox pattern
- [Rule 15: Compliance VN](../../../../../../.claude/rules/15-compliance-vn.md) — TT 99, NĐ 70
- [PCI DSS scope](../../../../../../docs/compliance/pci-dss-scope.md)

---

## 🔴 Quy tắc đặc biệt — CHỈ áp dụng module Payments

> **CẢNH BÁO: Trước khi sửa bất kỳ file nào trong module này, BẮT BUỘC hỏi Letri (financial CRITICAL).**
> Sửa sai = mất tiền thật hoặc vi phạm compliance (TT 99, NĐ 70).

1. **Mọi mutation payment phải có audit-log + event emit** — ghi vào `payment_audit_logs` table và emit outbox event. KHÔNG chỉ update record.
2. **VNPay/MoMo signature verify BẮT BUỘC** trước khi cập nhật DB — IPN không verify = MITM attack, kẻ tấn công có thể fake payment success
3. **amount luôn dùng Decimal, KHÔNG Float** — `new Decimal(amount)`, DB type `decimal(15, 2)` — vi phạm là lỗi nghiêm trọng gây sai số tài chính
4. **Mọi thay đổi file trong folder này trigger hook** `.claude/hooks/on-edit/02-alert-payment-changes.sh` → gửi cảnh báo Telegram. Không tắt hook này.
5. **Deploy payments module** phải trong maintenance window — tránh giờ peak (17:00-22:00, cuối tuần)

**Tham chiếu bắt buộc đọc trước khi code:**
- [Rule 01 — Security](../../../../../../.claude/rules/01-security.md) — PCI scope
- [Rule 15 — Compliance VN](../../../../../../.claude/rules/15-compliance-vn.md) — TT 99, NĐ 70
- [Skill: api-development](../../../../../../.claude/skills/api-development/SKILL.md) — Idempotency patterns

---

## Constraints cứng

- ❌ KHÔNG dùng `float` / `number` cho money — chỉ `Decimal` + DB `decimal(15, 2)`
- ❌ KHÔNG store card number / CVV / expiry — outsource VNPay/MoMo
- ❌ KHÔNG xử lý IPN không verify signature → MITM attack
- ❌ KHÔNG charge user khi đã charge rồi (idempotent key bắt buộc)
- ❌ KHÔNG refund > số đã charge
- ❌ KHÔNG mark payment success khi chỉ có status từ FE (phải có IPN từ gateway)
- ❌ KHÔNG hard delete payment record — chỉ status update + audit

---

## Patterns bắt buộc

### Idempotent payment creation
```typescript
async createPayment(input: CreatePaymentInput, idempotencyKey: string) {
  // Check existing
  const existing = await this.paymentsRepo.findByIdempotencyKey(
    this.tenantId, idempotencyKey
  );
  if (existing) return existing;  // Trả về result cũ
  
  // Create new
  return this.db.transaction(async (tx) => {
    const [payment] = await tx.insert(payments).values({
      tenant_id: this.tenantId,
      idempotency_key: idempotencyKey,
      order_id: input.order_id,
      amount: new Decimal(input.amount).toString(),
      currency: 'VND',
      method: input.method,
      status: 'pending',
    }).returning();
    
    // Create gateway URL
    const url = await this.gatewayService.createCheckoutUrl(payment);
    
    return { payment, url };
  });
}
```

### IPN webhook
```typescript
@Post('/ipn/:gateway')
@Public()
async handleIpn(
  @Param('gateway') gateway: 'vnpay' | 'momo',
  @Body() payload: any,
  @Headers() headers: any,
) {
  // 1. Verify signature
  if (!this.gatewayService.verifySignature(payload, headers, gateway)) {
    throw new UnauthorizedException('Invalid signature');
  }
  
  // 2. Idempotent processing
  const existing = await this.processedIpnsRepo.findByExternalId(payload.transaction_id);
  if (existing) return { received: true };  // Đã xử lý rồi
  
  return this.db.transaction(async (tx) => {
    // 3. Update payment status
    const payment = await this.paymentsRepo.findByGatewayTxId(payload.transaction_id, tx);
    
    if (!payment) {
      this.logger.warn('IPN cho payment không tồn tại', { tx_id: payload.transaction_id });
      return { received: true };  // ACK để gateway không retry
    }
    
    await tx.update(payments).set({
      status: payload.status === 'success' ? 'paid' : 'failed',
      gateway_transaction_id: payload.transaction_id,
      paid_at: payload.status === 'success' ? new Date() : null,
      raw_response: payload,
    }).where(eq(payments.id, payment.id));
    
    // 4. Mark IPN processed
    await tx.insert(processedIpns).values({
      gateway,
      external_id: payload.transaction_id,
      payment_id: payment.id,
      raw_payload: payload,
    });
    
    // 5. Emit event (outbox)
    if (payload.status === 'success') {
      await tx.insert(outboxEvents).values({
        aggregate_type: 'Payment',
        aggregate_id: payment.id,
        event_type: 'payment.succeeded',
        payload: { payment_id: payment.id, order_id: payment.order_id },
      });
    }
    
    return { received: true };
  });
}
```

---

## Refund

```typescript
async refund(paymentId: string, amount: Decimal, reason: string) {
  return this.db.transaction(async (tx) => {
    const payment = await this.paymentsRepo.findByIdForUpdate(paymentId, tx);
    
    if (payment.status !== 'paid') {
      throw new BadRequestException('Chỉ refund được payment đã paid');
    }
    
    const refundedSoFar = new Decimal(payment.refunded_amount ?? 0);
    const remaining = new Decimal(payment.amount).minus(refundedSoFar);
    
    if (amount.gt(remaining)) {
      throw new BadRequestException(`Số refund vượt quá khả dụng (max ${remaining})`);
    }
    
    // Call gateway refund API
    const refundResult = await this.gatewayService.refund(payment, amount, reason);
    
    // Update
    await tx.update(payments).set({
      refunded_amount: refundedSoFar.plus(amount).toString(),
      status: refundedSoFar.plus(amount).eq(payment.amount) ? 'refunded' : 'partially_refunded',
    }).where(eq(payments.id, paymentId));
    
    // Insert refund record
    await tx.insert(refunds).values({
      payment_id: paymentId,
      amount: amount.toString(),
      reason,
      gateway_refund_id: refundResult.refund_id,
      status: 'completed',
    });
    
    // Emit event
    await tx.insert(outboxEvents).values({
      aggregate_type: 'Payment',
      aggregate_id: paymentId,
      event_type: 'payment.refunded',
      payload: { payment_id: paymentId, refund_amount: amount.toString() },
    });
  });
}
```

---

## Workflow khi sửa

1. Đọc PCI scope strategy ([docs/compliance/pci-dss-scope.md](../../../../../../docs/compliance/pci-dss-scope.md))
2. Test idempotency với duplicate request
3. Test IPN với invalid signature → must reject
4. Test partial refund + full refund
5. Reconcile với accounting (TK 131, 1121, 5111)
6. Code review ≥ 2 reviewers
7. **Deploy windowed**: tránh deploy thời gian peak (chiều tối, cuối tuần)

---

## Common pitfalls

- Float arithmetic: `0.1 + 0.2 !== 0.3` → user mất 0.000001 VND × 1M giao dịch = 1 VND mất 😱
- IPN không verify → fake success từ attacker
- Không idempotent → user click 2 lần = charge 2 lần
- Refund flow không update accounting → reconcile lệch
- Quên rollback transaction khi gateway call fail

---

## Liên hệ
Mất tiền: ping Trí + ops team NGAY.
