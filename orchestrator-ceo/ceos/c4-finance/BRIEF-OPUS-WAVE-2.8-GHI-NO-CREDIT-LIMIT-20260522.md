# [Opus → C4 Finance] BRIEF Wave 2.8 — Ghi công nợ + Check creditLimit

**Từ**: Opus CEO ERP
**Đến**: C4 Finance
**Ngày**: 22/5/2026 14:50
**Priority**: P1 (Letri ép — KH B2B mua sỉ cần ghi nợ)
**ETA mong muốn**: 60 phút
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (HEAD `5c802a0`)
**Migration reserve**: 0231 (Wave 2.8 C4)

---

## 🎯 BỐI CẢNH

Letri screenshot modal Thanh toán POS Bán hàng B2B `/pos/materials`:
- Phương thức thanh toán hiện chỉ có **3 option**: Tiền mặt / Chuyển khoản / Thẻ
- KHÔNG có option **"Ghi nợ"** — KH B2B đặt hàng nhưng chưa trả tiền liền, được nợ theo hạn mức tín dụng

Schema `customers` đã có sẵn 2 field quan trọng (đã verify):
- `creditLimit` (decimal 15,2) — hạn mức nợ tối đa cho phép
- `totalDebt` (decimal 15,2) — tổng nợ hiện tại của KH

Letri quy định: "khách hàng được nợ ..." (số tiền theo `creditLimit` từng KH).

---

## 📋 SCOPE 5 VIỆC

### Việc 1 — Migration 0231 (nếu cần)
**KIỂM TRA TRƯỚC**: schema `orders` đã có column `paymentMethod` chưa? Có enum `'credit'` chưa?

```bash
grep -n "paymentMethod\|payment_method" apps/api/src/database/schema/orders.ts
grep -n "'credit'\|'cash'\|'transfer'" apps/api/src/database/schema/orders.ts
```

Nếu schema đã có enum mở rộng (cash/transfer/card/credit) → SKIP migration 0231.
Nếu chưa có `'credit'` → tạo migration thêm enum value HOẶC mở rộng varchar.

Đồng thời thêm bảng `customer_debt_transactions` để audit công nợ (rule 11):
```sql
CREATE TABLE customer_debt_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  order_id UUID REFERENCES orders(id),     -- NULL nếu là điều chỉnh thủ công
  type VARCHAR(20) NOT NULL,               -- 'debt_increase' (lên nợ) | 'payment_received' (trả nợ) | 'adjustment'
  amount DECIMAL(15,2) NOT NULL,
  balance_after DECIMAL(15,2) NOT NULL,    -- totalDebt sau giao dịch
  reason TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX customer_debt_tx_customer_idx ON customer_debt_transactions(tenant_id, customer_id, created_at DESC);
ALTER TABLE customer_debt_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_customer_debt_tx ON customer_debt_transactions
  USING (tenant_id::text = current_setting('app.current_tenant', true))
  WITH CHECK (tenant_id::text = current_setting('app.current_tenant', true));
```

REVOKE UPDATE/DELETE (append-only — rule 11 audit).

### Việc 2 — Service Order create logic
File: `apps/api/src/modules/orders/orders.service.ts` (hoặc tương đương — verify)

Khi nhận `paymentMethod === 'credit'`:
1. **Bắt buộc** có `customerId` → throw 400 nếu thiếu
2. Fetch KH → `customer.creditLimit` và `customer.totalDebt`
3. Check `customer.totalDebt + order.total <= customer.creditLimit`
   - Nếu vượt → throw 422 với message: `"KH ${name} chỉ được nợ tối đa ${creditLimit}đ. Hiện đang nợ ${totalDebt}đ. Đơn này ${order.total}đ vượt mức ${(totalDebt + order.total - creditLimit)}đ."`
4. Transaction (rule 03):
   - INSERT order với `paymentMethod='credit', status='unpaid', amountPaid=0`
   - UPDATE `customers.totalDebt = totalDebt + order.total`
   - INSERT `customer_debt_transactions` (`type='debt_increase', amount, balance_after, order_id, created_by`)
5. Audit log (`audit_logs` table): `action='order.credit_created', actor_id, resource_id=orderId, context={customerId, amount, creditLimit, totalDebtBefore, totalDebtAfter}`

### Việc 3 — Service trả nợ (KH thanh toán nợ)
Endpoint MỚI `POST /customers/:id/debt-payment`:
```typescript
{
  amount: number,             // số tiền KH trả
  paymentMethod: 'cash' | 'transfer' | 'card',
  notes?: string,
  branchId?: string,
}
```

Logic:
1. Check user có quyền `finance.debt.collect` (thêm vào migration 0231 nếu chưa có)
2. Transaction:
   - UPDATE `customers.totalDebt = MAX(0, totalDebt - amount)`
   - INSERT `customer_debt_transactions` (`type='payment_received', amount, balance_after, created_by, reason: notes`)
   - Optional: tạo `payment_receipts` record (nếu module này có)
3. Audit log.

### Việc 4 — FE Payment modal (CHỈ phần "Phương thức thanh toán")
File: `claude/pos-system/apps/web/src/app/(dashboard)/pos/materials/page.tsx`

Block grid 3 button hiện tại (line ~1200 tìm `paymentMethod === m.v`):
- Thêm option thứ 4: `{ v: 'credit', l: 'Ghi nợ', i: 'mdi-account-cash' }`
- Khi user chọn `'credit'`:
  - Nếu KHÔNG có `selectedCustomer` → disable button + tooltip "Cần chọn khách hàng trước"
  - Nếu có `selectedCustomer`:
    - Fetch `GET /customers/${selectedCustomer.id}` để lấy `creditLimit` + `totalDebt` realtime
    - Hiện info box bên dưới:
      ```
      ┌─────────────────────────────────────┐
      │ 💳 Hạn mức nợ: 5.000.000đ           │
      │ 📊 Đang nợ:   2.300.000đ            │
      │ 🟢 Còn được nợ: 2.700.000đ          │
      │ 📝 Đơn này:   378.000đ              │
      │ ✅ Sau đơn:    2.678.000đ (OK)      │
      └─────────────────────────────────────┘
      ```
    - Nếu vượt mức → cảnh báo Glass UI đỏ + DISABLE nút "Xác nhận thanh toán"
    - Nếu OK → cho phép submit

### Việc 5 — Trang xem công nợ KH
File MỚI `claude/pos-system/apps/web/src/app/(dashboard)/admin/finance/customer-debts/page.tsx`:
- List `customer_debt_transactions` của tất cả KH
- Filter theo KH / CN / khoảng thời gian
- Hiển thị: KH | Type | Amount | Balance after | Reason | Created at
- Nút "💰 Ghi nhận trả nợ" → modal POST /customers/:id/debt-payment

(Trang này có thể defer Wave 2.9 nếu Wave 2.8 đã quá nhiều — Letri quyết.)

---

## 🚨 RULES CỨNG
1. **KHÔNG `window.confirm/alert/prompt`** — Glass UI (W18)
2. KHÔNG `git reset --hard`, KHÔNG `git add . / -A`
3. KHÔNG đụng materials/page.tsx ngoài block Payment Method buttons
4. RLS bật cho `customer_debt_transactions`
5. REVOKE UPDATE/DELETE table — append-only (rule 11)
6. Audit log MỌI action (rule 06 + 11)
7. Transaction wrap tất cả thay đổi DB liên quan (rule 03)
8. Money column DECIMAL(15,2) — KHÔNG float/numeric (rule 03)
9. Permission code: `customer_debt.create`, `customer_debt.read`, `customer_debt.collect`

---

## ✅ TỰ VERIFY

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
pnpm tsc --noEmit -p apps/api 2>&1 | tail -5
pnpm tsc --noEmit -p apps/web 2>&1 | tail -5
pnpm --filter web build 2>&1 | tail -10
```

**TEST CASE BẮT BUỘC**:
- KH A creditLimit=1tr, totalDebt=500k → tạo order 600k credit → throw 422
- KH A creditLimit=1tr, totalDebt=500k → tạo order 400k credit → success, totalDebt=900k
- Trả 900k → totalDebt=0

---

## 📤 OUTPUT — TASK_LOG

Tạo `orchestrator-ceo/ceos/c4-finance/TASK-LOG-20260522.md`:

```markdown
## [C4 → OPUS] [KẾT_QUẢ] [ID: C4-W2.8-CREDIT-DEBT-22052026]
- Việc: Ghi công nợ + creditLimit check + audit
- Migration: 0231 (em đã reserve)
- Files NEW: ...
- Files MODIFIED: orders.service.ts, materials/page.tsx (block payment method only)
- Test cases pass: 3/3 (overflow, accept, payment received)
- Commit hash: <hash>
- Push origin: ✅
```

C4 TỰ QUYẾT worker. BLOCK → ESCALATION file.

---

## 🔗 Cross-ref
- Schema customers: `apps/api/src/database/schema/customers.ts` (creditLimit + totalDebt)
- Schema orders: verify path
- Rule audit log: `.claude/rules/11-logging-observability.md`
- Memory rule TT99: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/...` (compliance kế toán)

— Opus, 22/5/2026 14:50
