# 🔍 AUDIT — Module Đổi/Trả (Returns)

**Ngày:** 29/4/2026 đêm
**Người audit:** Opus session CRM
**Mục đích:** Verify POS pilot HCM tuần 6/5 NV làm được trả hàng

---

## 🚨 BUG NGHIÊM TRỌNG — `/pos/return` dùng `mockFetch`, KHÔNG gọi API

### Phát hiện

[`apps/web/src/app/(dashboard)/pos/return/page.tsx:60,141,160`](apps/web/src/app/(dashboard)/pos/return/page.tsx):

```ts
async function mockFetch<T>(data: T, delay = 500): Promise<T> { ... }
// ...
await mockFetch(null, 300);   // line 141 - submit mock
await mockFetch(null, 800);   // line 160 - confirm mock
```

**HIỆN TRẠNG:** Trang POS Return (NV bán dùng tại quầy) **HOÀN TOÀN MOCK** — không gọi `apiFetch('/returns', { POST })`. NV bấm "Xác nhận trả" → fake delay → router.push → đơn return KHÔNG ghi vào DB.

### Hậu quả nếu mở pilot không fix

- KH trả hàng tại quầy HCM → NV gõ vào POS → POS báo "Đã xác nhận" 
- Nhưng DB không có row `returns` → kho không cộng lại tồn, KH không được hoàn tiền tracked
- Cuối ngày sếp xem báo cáo → 0 đơn trả → sếp tưởng KH không trả hàng nào

### Fix cần làm

Thay 2 chỗ `mockFetch` bằng `apiFetch('/returns', { method: 'POST', body: JSON.stringify({...}) })`. Code BE đã sẵn sàng — chỉ cần wire FE.

**Effort fix:** 30-45 phút (cần đọc đầy đủ 2 file POS return để wire data flow).
**Risk:** 🟡 MEDIUM — đụng workflow giao dịch tại quầy, cần test kỹ.

---

## 🟢 TỐT — `/admin/returns` đã wire real API

[`apps/web/src/app/(dashboard)/admin/returns/page.tsx:26-57`](apps/web/src/app/(dashboard)/admin/returns/page.tsx):

```ts
apiFetch(`/returns?branch_id=${currentBranchId}`).then(setReturns)...
apiFetch('/returns', { method: 'POST', body: ... })
apiFetch(`/returns/${id}/${action}`, { method: 'PATCH' })
apiFetch(`/returns/${id}`, { method: 'DELETE' })
```

→ Quản lý CN HCM dùng `/admin/returns` **OK ngay** trong pilot. NV chỉ tạm dùng cách này.

---

## 🟢 TỐT — Backend service đầy đủ logic

[`apps/api/src/modules/returns/returns.service.ts`](apps/api/src/modules/returns/returns.service.ts):

| Logic | Status |
|-------|--------|
| Auto-generate `returnNumber` (DT + YYYYMMDD + seq 4 chữ số) | ✅ |
| Insert `returns` + nhiều `return_items` | ✅ |
| **Cộng tồn kho lại** cho items có `condition='good'` | ✅ Line 126-140 |
| Calculate `totalRefund` từ items | ✅ |
| Tracking `createdBy` user_id | ✅ |
| Status workflow `pending` → `approved`/`rejected` | ✅ |
| Filter theo `branchId` (cho ACL CN khi pilot) | ✅ |

---

## 🟡 BUG TRUNG BÌNH — KHÔNG check inventory trước khi cộng lại

### Phát hiện

`returns.service.ts:128-138`:

```ts
await this.db
  .update(inventoryStock)
  .set({
    quantity: sql`(${inventoryStock.quantity}::numeric + ${item.quantity})::text`,
  })
  .where(
    and(
      eq(inventoryStock.branchId, data.branchId),
      eq(inventoryStock.productId, item.productId),
    ),
  );
```

**Vấn đề:** UPDATE chỉ chạy nếu đã có row `inventory_stock(branch, product)`. **Nếu KH trả hàng SP chưa từng có ở CN → KHÔNG INSERT row mới → mất hàng khỏi sổ.**

### Fix

Dùng `INSERT ... ON CONFLICT UPDATE` thay vì plain UPDATE:

```ts
await this.db.execute(sql`
  INSERT INTO inventory_stock (tenant_id, warehouse_id, branch_id, product_id, quantity)
  SELECT ${tenantId}, w.id, ${data.branchId}, ${item.productId}, ${item.quantity}::numeric
  FROM warehouses w WHERE w.branch_id = ${data.branchId} LIMIT 1
  ON CONFLICT (tenant_id, branch_id, product_id) DO UPDATE
    SET quantity = (inventory_stock.quantity::numeric + EXCLUDED.quantity)::text
`);
```

**Effort fix:** 30 phút.
**Risk:** 🟡 MEDIUM — đụng inventory, cần test scenario SP chưa có ở CN.

---

## 🟡 BUG NHỎ — Rejected return KHÔNG hoàn tác inventory

### Phát hiện

`updateStatus()` line 145-153 — chỉ UPDATE `returns.status`. Không có logic:
- Nếu `pending` → `approved`: thực hiện gì đó (hiện tại đã cộng inventory ngay khi `create`, nên approved chỉ là duyệt giấy tờ)
- Nếu `pending` → `rejected`: PHẢI **trừ inventory đã cộng vào lúc create** (vì hàng không nhận lại)

### Hậu quả

- NV tạo return cho 5 SP → service cộng 5 SP vào kho HCM
- Sếp xem → **REJECT** (không nhận hàng) → status='rejected' nhưng kho vẫn cộng 5 SP → **kho ảo dư 5 SP**

### Fix

`updateStatus()` cần check trạng thái mới = 'rejected' → trừ ngược inventory + log rejection reason.

**Effort fix:** 45 phút.
**Risk:** 🟡 MEDIUM.

---

## 📊 Tổng kết

| Bug | Mức độ | Effort | Block pilot? |
|-----|--------|--------|--------------|
| `/pos/return` dùng mockFetch | 🚨 CRITICAL | 30-45p | ⚠️ Tạm OK nếu NV dùng `/admin/returns` thay |
| Inventory không INSERT khi SP chưa có ở CN | 🟡 MEDIUM | 30p | ⚠️ Edge case, ít gặp |
| Reject không hoàn tác inventory | 🟡 MEDIUM | 45p | ⚠️ Sếp pilot ít reject |

## 🎯 Action

**Trước 6/5 (NÊN):**
1. Fix `/pos/return` wire real API (30-45p)

**Trong pilot tuần 2 (defer được):**
2. Fix inventory INSERT/UPDATE pattern
3. Fix reject hoàn tác inventory

**Workaround cho pilot tuần 2:**
- Dạy 2 NV pilot HCM: trả hàng dùng `/admin/returns` (làm việc), KHÔNG dùng `/pos/return` cho đến khi fix
- Sếp pilot KHÔNG reject return — tất cả approve nếu hợp lý

---

## 📌 Note cho Đợt 1 plan

Cập nhật T5:
- T5.1: Smoke test `/admin/returns` workflow (30p) — verify cộng inventory đúng
- T5.2: Fix `/pos/return` wire real API (45p)
- Effort tổng T5: **1h15p** (tăng từ 1h)

---

**Source code reviewed:**
- `apps/api/src/modules/returns/returns.service.ts` (154 dòng)
- `apps/api/src/modules/returns/returns.controller.ts` (29 dòng)
- `apps/web/src/app/(dashboard)/admin/returns/page.tsx` (real API ✅)
- `apps/web/src/app/(dashboard)/pos/return/page.tsx` (mockFetch ❌)
