# 🔍 AUDIT — Module Khuyến mãi (Promotions)

**Ngày:** 29/4/2026 đêm
**Người audit:** Opus session CRM
**Mục đích:** Verify POS pilot HCM tuần 6/5 áp KM được không

---

## 🚨 BUG NGHIÊM TRỌNG — POS checkout HOÀN TOÀN KHÔNG WIRE API

### Phát hiện

[`apps/web/src/app/(dashboard)/pos/checkout/page.tsx:142-152`](apps/web/src/app/(dashboard)/pos/checkout/page.tsx#L142):

```ts
// Voucher apply (mock)
const applyVoucher = async () => {
  const result = await mockFetch(
    voucherCode.toUpperCase() === 'WECHA10'
      ? { discount: Math.round(subtotal * 0.1), msg: 'Giảm 10% đơn hàng' }
      : { discount: 0, msg: 'Mã không hợp lệ' },
    500
  );
  setVoucherDiscount(result.discount);
  setVoucherMsg(result.msg);
};
```

**HIỆN TRẠNG:**
- POS checkout có ô nhập mã KM
- Người dùng gõ mã → bấm "Áp dụng"
- **KHÔNG gọi API `/promotions/validate`**
- **Hardcode CHỈ chấp nhận mã `WECHA10`** (giảm 10%)
- Mọi mã khác → "Mã không hợp lệ"

### Hậu quả nếu mở pilot mà không fix

- Sếp tạo 100 mã KM trên `/admin/promotions` → **POS không nhận mã nào** ngoài `WECHA10`
- KH đến quán, đưa mã giảm 50.000đ → NV gõ → POS báo "không hợp lệ"
- KH bực, NV không hiểu sao
- Doanh thu mock + audit log không có record

### Fix cần làm

Thay `mockFetch` bằng real API call:

```ts
const applyVoucher = async () => {
  try {
    const result: any = await apiFetch(`/promotions/validate?code=${voucherCode}&amount=${subtotal}`);
    if (result.valid) {
      setVoucherDiscount(result.discountAmount);
      setVoucherMsg(result.message);
    } else {
      setVoucherDiscount(0);
      setVoucherMsg(result.message || 'Mã không hợp lệ');
    }
  } catch (e: any) {
    setVoucherDiscount(0);
    setVoucherMsg('Lỗi kiểm mã: ' + e.message);
  }
};
```

**Effort fix:** 15 phút.
**Risk:** 🟢 LOW — chỉ FE, không động BE/schema.

---

## 🟡 BUG TRUNG BÌNH — Backend KHÔNG INCREMENT `used_count` khi đơn dùng KM

### Phát hiện

[`promotions.service.ts:73-92`](apps/api/src/modules/promotions/promotions.service.ts#L73) — chỉ có `validate()` đọc `used_count`, **KHÔNG có method nào INCREMENT** sau khi đơn được tạo.

```ts
async validate(...) {
  const usageLimit = Number(promo.usageLimit || 0);
  const usedCount = Number(promo.usedCount || 0);
  if (usageLimit > 0 && usedCount >= usageLimit) {
    return { valid: false, message: 'Mã khuyến mãi đã hết lượt sử dụng' };
  }
  // ... chỉ check, KHÔNG ++used_count
}
```

### Hậu quả

- Sếp tạo KM "WECHA20" với `usageLimit=100` (giới hạn 100 đơn dùng)
- 100 KH dùng → `used_count` vẫn = 0 → mã KHÔNG bao giờ "hết lượt"
- Sếp mất kiểm soát chi phí KM, có thể bị lỗ

### Fix cần làm

Thêm method `incrementUsedCount(promotionId)` + gọi từ `orders.service` khi tạo đơn có `promotion_id`:

```ts
async incrementUsedCount(id: string, tenantId: string) {
  await this.db.update(promotions)
    .set({ usedCount: sql`${promotions.usedCount}::int + 1` })
    .where(and(eq(promotions.id, id), eq(promotions.tenantId, tenantId)));
}
```

**Effort fix:** 30 phút (thêm method + wire vào orders.service).
**Risk:** 🟡 MEDIUM — đụng orders.service, cần test workflow đầy đủ.

---

## 🟢 LIVE OK — Trang `/admin/promotions` quản lý

### Tốt

- Service có đủ `validate()` logic 4 loại (`percent_discount`, `fixed_discount`, `free_shipping`)
- Validate đúng: hết hạn, chưa bắt đầu, hết lượt, dưới `min_order_amount`
- Calculate đúng: percent có `max_discount` cap, fixed trừ thẳng
- CRUD đầy đủ
- DTO/controller đầy đủ

### Trường thiếu (nice-to-have)

- `applyTo` + `applyIds` (giảm 10% cho 1 nhóm SP cụ thể) — schema có nhưng `validate()` chưa filter theo applyIds → mã KM giảm cho ALL SP trong đơn
- `channels` (chỉ áp dụng cho POS / online / đại lý) — schema có nhưng `validate()` không check
- `usage_per_customer` (mỗi KH chỉ dùng 1 lần) — không có

**Defer post-pilot.**

---

## ❌ KHÔNG có audit log Promotion

KM thay đổi không có log "ai sửa mã, đổi từ X→Y, lúc nào". Khi sếp phát hiện bị lạm dụng → không tra được ai sửa.

**Defer post-pilot.** Áp dụng pattern `product_audit_log` (em mới tạo cho products) — copy sang `promotion_audit_log`.

---

## 📊 Tổng kết

| Bug | Mức độ | Effort fix | Block pilot? |
|-----|--------|-----------|--------------|
| POS checkout dùng mockFetch hardcode `WECHA10` | 🚨 CRITICAL | 15 phút | ✅ **PHẢI FIX** trước 6/5 |
| Backend không increment `used_count` | 🟡 MEDIUM | 30 phút | ⚠️ Nên fix nếu sếp set `usageLimit` |
| `applyTo`/`applyIds`/`channels` trong validate | 🟢 NICE | 1h | ❌ Defer |
| `usage_per_customer` | 🟢 NICE | 30 phút | ❌ Defer |
| Audit log promotion | 🟢 NICE | 1h | ❌ Defer |

## 🎯 Action

**Trước 6/5 (PHẢI):**
1. Fix `applyVoucher` POS checkout dùng `apiFetch('/promotions/validate?...')` thay mock
2. Increment `used_count` từ `orders.service` khi tạo đơn có promotion_id

**Sau 6/5 (defer post-pilot):**
3. Filter `applyTo`/`applyIds`/`channels` trong `validate()`
4. `usage_per_customer` check
5. Audit log `promotion_audit_log`

**Em chưa code fix.** Đợi Letri OK em làm bug 1+2 mai sáng (45 phút).

---

## 📌 Note cho Đợt 1 plan

Cập nhật T4 từ "audit only" → "audit + fix bug critical":
- T4.1: Fix POS apply voucher real API (15p)
- T4.2: Fix increment used_count (30p)
- Effort tổng T4: tăng từ 1-2h → **2h**

---

**Source code reviewed:**
- `apps/api/src/modules/promotions/promotions.service.ts` (125 dòng)
- `apps/api/src/modules/promotions/promotions.controller.ts` (34 dòng)
- `apps/web/src/app/(dashboard)/admin/promotions/page.tsx` (196 dòng)
- `apps/web/src/app/(dashboard)/pos/checkout/page.tsx` (đoạn 119-152)
