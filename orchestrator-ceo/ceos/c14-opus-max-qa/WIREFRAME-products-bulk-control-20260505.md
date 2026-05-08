# WIREFRAME — `/admin/products` Bulk Control Extension

**Owner:** C14 Opus MAX QA
**Date:** 2026-05-05
**Target file BE:** `apps/api/src/products/products.service.ts` + controller bulk-action
**Target file FE:** `apps/web/src/app/(dashboard)/admin/products/page.tsx`
**Endpoint reuse:** `POST /products/bulk-action`

---

## 1. Layout thanh bulk action MỞ RỘNG

```
╔═══════════════════════════════════════════════════════════════════════════╗
║  Đã chọn 5 SP                                              [Bỏ chọn tất cả]║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                            ║
║  Vòng đời:    [● Đang bán] [○ Sắp ngưng] [○ Ngừng KD] [⚠ Xoá vĩnh viễn]   ║
║                                                                            ║
║  Cho phép:    [☑ Bật bán]  [☒ Tắt bán]  [☑ Bật mua]  [☒ Tắt mua]          ║
║                                                                            ║
║  Phân loại:   [Đổi loại SP ▼]    [Gán brand ▼]                            ║
║                                                                            ║
║  ─────────────────────────────────────────────────────────────────────── ║
║  ℹ 2/5 SP loại COURSE → nút "Bật mua" sẽ skip 2 SP này                    ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

**Vị trí:** Sticky top, dưới filter tabs, trên table list. Hiện khi `selectedIds.length > 0`, ẩn khi 0.

**Color code:**
- Vòng đời: nhóm trái, viền nâu `#8B5E3C`
- Cho phép: nhóm giữa, viền matcha `#4CAF50`
- Phân loại: nhóm phải, viền tea gold `#D4A373`
- Hint info: bg `#FFF8E1`, border vàng

---

## 2. Modal "Đổi loại SP"

```
┌─ Đổi loại SP cho 5 SP đã chọn ──────────────┐
│                                              │
│  Chọn loại mới:                              │
│   ○ Nguyên liệu (material)                   │
│   ● Thành phẩm bán (finished_goods)          │
│   ○ Bao bì (packaging)                       │
│   ○ Nước uống POS (drink)                    │
│   ○ Khoá đào tạo (course)                    │
│                                              │
│  ⚠ Đổi sang "course" sẽ tự tắt "Cho phép    │
│    mua" vì khoá học không nhập từ NCC.       │
│                                              │
│           [Huỷ]  [Áp dụng cho 5 SP]          │
└──────────────────────────────────────────────┘
```

---

## 3. Modal "Gán brand"

```
┌─ Gán brand cho 5 SP đã chọn ────────────────┐
│                                              │
│  Chọn brand:                                 │
│   ● Wecha                                    │
│   ○ Passion Link                             │
│   ○ M'jolly  (gia công đóng gói)             │
│   ○ Vua An Toàn                              │
│   ○ Khác → [_______________] (nhập tay)     │
│                                              │
│           [Huỷ]  [Áp dụng cho 5 SP]          │
└──────────────────────────────────────────────┘
```

Khi chọn "Khác" → input text required, validate len 2-50, trim, không cho trùng 4 brand chuẩn (case-insensitive).

---

## 4. Confirm dialog (đời thường tiếng Việt)

| Action | Text confirm |
|---|---|
| `set_for_sale` | "Bật cho phép bán cho **5 SP**. Sau khi bật, SP sẽ hiện trên POS các chi nhánh đã gán kho. Tiếp tục?" |
| `set_not_for_sale` | "Tắt bán **5 SP**. POS sẽ ẩn ngay. Tiếp tục?" |
| `set_for_purchase` | "Bật cho phép mua **5 SP**. SP sẽ hiện trong form Phiếu Nhập NCC. Tiếp tục?" |
| `set_not_for_purchase` | "Tắt mua **5 SP**. Tiếp tục?" |
| `change_type` | "Đổi loại **5 SP** sang **Thành phẩm bán**. Lưu ý đổi loại có thể ảnh hưởng báo cáo tồn kho. Tiếp tục?" |
| `set_brand` | "Gán brand **Wecha** cho **5 SP**. Tiếp tục?" |

---

## 5. BE — Endpoint extend

**File:** `apps/api/src/products/dto/bulk-action.dto.ts`

```typescript
// Action enum mở rộng
export enum BulkActionType {
  // existing
  SET_ACTIVE = 'set_active',
  SET_PHASING_OUT = 'set_phasing_out',
  SET_INACTIVE = 'set_inactive',
  HARD_DELETE = 'hard_delete',
  // NEW
  SET_FOR_SALE = 'set_for_sale',
  SET_NOT_FOR_SALE = 'set_not_for_sale',
  SET_FOR_PURCHASE = 'set_for_purchase',
  SET_NOT_FOR_PURCHASE = 'set_not_for_purchase',
  CHANGE_TYPE = 'change_type',
  SET_BRAND = 'set_brand',
}

// Body shape
{
  ids: string[];           // uuid[]
  action: BulkActionType;
  value?: string;          // required cho change_type | set_brand
  customBrand?: string;    // chỉ khi value='Khác'
}
```

**Validation rules (service layer):**
1. `ids.length >= 1 && <= 500` (chunk limit)
2. `change_type` → `value ∈ {material, finished_goods, packaging, drink, course}`
3. `set_brand` → `value ∈ {Wecha, Passion Link, M'jolly, Vua An Toàn, Khác}`; nếu `Khác` → `customBrand` required
4. `set_for_purchase` → filter loại bỏ SP có `product_type='course'` (skip silently, return count skipped)
5. `set_for_sale` → filter loại bỏ SP có `lifecycle_status='inactive'`, return cảnh báo "X SP ngừng KD bị skip, cần Active trước"

**Audit log:** mỗi mutation insert row vào `audit_log` table:
```sql
INSERT INTO audit_log (entity, entity_id, action, before, after, user_id, created_at)
VALUES ('product', $id, 'bulk_set_for_sale', '{"is_for_sale":false}', '{"is_for_sale":true}', $userId, NOW())
```

**Response shape:**
```typescript
{
  success: number;     // số SP update thành công
  skipped: Array<{     // SP bị skip + lý do
    id: string;
    name: string;
    reason: string;    // "course không thể bật mua" | "inactive cần active trước"
  }>;
  errors: Array<{ id: string; message: string }>;
}
```

**Transaction:** dùng `db.transaction()` wrap toàn bộ batch. Nếu >50 SP → split chunks 50 mỗi transaction để tránh lock lâu.

---

## 6. Edge case matrix

| Case | Behavior |
|---|---|
| Chọn 0 SP | Disable toàn bộ thanh bulk (ẩn) |
| Chọn 1 SP | Confirm dialog dùng "1 SP" thay "N SP" |
| Chọn >500 SP | Toast warning "Tối đa 500 SP/lần. Đã chọn 500 SP đầu" + auto trim |
| SP `lifecycle=inactive` + bật bán | Skip + toast "X SP ngừng KD bị skip, vào Lifecycle → Đang bán trước" |
| SP `type=course` + bật mua | Skip + toast "X SP loại Khoá học không thể bật mua" |
| Đổi `type=course` đồng thời SP đang `is_for_purchase=true` | Auto set `is_for_purchase=false` + log warning |
| Brand "Khác" input rỗng | Validate FE chặn submit |
| Brand "Khác" trùng "wecha" (case-insensitive) | Toast lỗi "Brand này đã có trong list chuẩn, chọn radio thay vì gõ tay" |
| Network fail giữa chừng | Hiện partial result + retry button cho IDs lỗi |
| 2 user bulk cùng SP đồng thời | DB transaction last-write-wins, audit_log giữ cả 2 |

---

## 7. UX flow recap

1. User tick checkbox row → thanh bulk hiện sticky
2. Hover nút → tooltip 1 dòng
3. Click action → confirm modal (đời thường text)
4. Confirm → POST endpoint với loading spinner
5. Response success → toast xanh "Đã update X SP, skip Y SP" + refetch list
6. Response error → toast đỏ + giữ selection để retry

---

## 8. Effort ước tính (Sonnet)

| Task | Effort | Model |
|---|---|---|
| BE extend DTO + enum + validation | 1.5h | Sonnet |
| BE service handler 6 action mới + audit log | 2h | Sonnet |
| BE unit test bulk-action 6 case | 1h | Sonnet |
| FE bulk action bar layout + state | 2h | Sonnet |
| FE 2 modal (Đổi loại + Gán brand) | 1.5h | Sonnet |
| FE confirm dialog + toast | 1h | Sonnet |
| FE edge case skip warning UI | 1h | Sonnet |
| QA manual 10 case | 1h | C8 QA |
| **Tổng** | **~11h** | 1 ngày Sonnet |

**Migration:** KHÔNG cần (cột `is_for_sale`, `is_for_purchase`, `product_type`, `brand_name` đã có sẵn).

**Risk:**
- Audit log ghi nhiều row khi bulk 500 SP → consider batch insert
- UI confuse khi cùng lúc thấy 4 nhóm action → cân nhắc collapse "Phân loại" sau dropdown

---

## 9. Task decomposition cho worker tier thấp

- [ ] Sonnet: `apps/api/src/products/dto/bulk-action.dto.ts` — extend enum + validation
- [ ] Sonnet: `apps/api/src/products/products.service.ts` — handler 6 action + audit
- [ ] Sonnet: `apps/api/test/products-bulk.e2e.spec.ts` — 6 case test
- [ ] Sonnet: `apps/web/src/app/(dashboard)/admin/products/_components/BulkActionBar.tsx` — layout
- [ ] Sonnet: `apps/web/src/app/(dashboard)/admin/products/_components/ChangeTypeModal.tsx`
- [ ] Sonnet: `apps/web/src/app/(dashboard)/admin/products/_components/SetBrandModal.tsx`
- [ ] Haiku: i18n VN cho toast/confirm text từ bảng section 4
- [ ] C8 QA: test matrix section 6, screenshot mỗi case

---

## 10. Cần CEO duyệt

- [ ] Confirm 5 brand chuẩn: Wecha / Passion Link / M'jolly / Vua An Toàn / Khác — đúng list không?
- [ ] Confirm 5 product_type: material / finished_goods / packaging / drink / course — có thiếu `service` hay `combo`?
- [ ] Limit 500 SP/lần OK chưa? (nhỏ hơn → an toàn DB, lớn hơn → tiện user)
- [ ] Audit log table `audit_log` đã có chưa? Nếu chưa → cần migration tách
