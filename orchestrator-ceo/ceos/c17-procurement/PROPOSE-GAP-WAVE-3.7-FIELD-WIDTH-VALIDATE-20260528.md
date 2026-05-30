# PROPOSE-GAP C17 Procurement — Wave 3.7
## Audit Field Width + Validate Email/Phone (Broadcast 27/5/2026)

**Ngày audit:** 28/5/2026  
**C17 owner:** Procurement (Mua hàng)  
**Broadcast:** BROADCAST-14C-LUAT-MOI-FIELD-WIDTH-DONG-DEU-VALIDATE-EMAIL-PHONE-20260527.md  
**Gộp vào:** Wave 2.21 (không cần Wave riêng)

---

## 📊 Kết quả Audit — 12 file procurement

### Luật 1 — Email validate

| Form/Modal | Email field? | Validate? | Vi phạm |
|---|---|---|---|
| PR wizard (purchase-requests/new) | ❌ không có | N/A | — |
| PO detail ([id]) | ❌ không có | N/A | — |
| GRN detail ([id]) | ❌ không có | N/A | — |
| Returns / CreateReturnModal | ❌ không có | N/A | — |
| suppliers/page | ✅ hiển thị email NCC | Import Excel (không nhập tay) | — |
| Tất cả forms còn lại | ❌ | N/A | — |

**Kết luận Luật 1:** ✅ **KHÔNG VI PHẠM** — Procurement không có form nhập email trực tiếp. Email NCC được import qua Excel bulk-import, không qua form input UI. BE bulk-import cần validate (scope BE riêng).

---

### Luật 2 — Phone/SĐT validate

| Form/Modal | SĐT field? | Validate? | Vi phạm |
|---|---|---|---|
| Tất cả 12 file | ❌ không có | N/A | — |

**Kết luận Luật 2:** ✅ **KHÔNG VI PHẠM** — Procurement không có form nhập SĐT.

---

### Luật 3 — Field width đồng đều

#### 🔴 VI PHẠM: PR wizard (purchase-requests/new/page.tsx)

**Vấn đề:** `inputSt.height = 32px` → nên 44px (h-11)

```typescript
// HIỆN TẠI — VI PHẠM
const inputSt: React.CSSProperties = {
  width: '100%',
  padding: '7px 10px',
  height: 32,  // ❌ nên 44 (h-11)
  // ...
};
```

```typescript
// ĐÚNG — sau fix
const inputSt: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',  // px-3 py-2.5
  height: 44,  // ✅ h-11 = 44px
  // ...
};
```

**Phạm vi ảnh hưởng:** ~12 input fields trong PR wizard (Mã hàng, Số lượng, Đơn giá, Ghi chú, v.v.)

#### ✅ KHÔNG VI PHẠM: Table column widths

Các file PO/GRN/RFQ/Invoices/QC dùng `style={{ width: Npx }}` trong `<th>`/`<col>` — đây là **chuẩn cho table layout**, KHÔNG phải vi phạm Luật 3 (Luật 3 áp dụng cho form inputs, không cho table columns).

---

## 🎯 Action Fix (Wave 2.21)

| # | Vi phạm | File | Fix | Priority |
|---|---|---|---|---|
| 1 | `inputSt.height = 32` → nên 44 | `purchase-requests/new/page.tsx` line 77 | Đổi `height: 32` → `height: 44`, `padding: '7px 10px'` → `'10px 12px'` | 🟠 HIGH |

**Gộp vào:** Commit wave tiếp theo (Wave 2.21) — không cần Wave riêng.  
**Token estimate:** ≤5K (1 dòng sửa, test visual).

---

## 📝 Ghi chú

- Khi C6 publish `<FormField>` + `<FormGrid>` chuẩn → C17 migrate PR wizard sang component mới (Wave 3.8+)
- Bulk-import suppliers: cần validate email/phone ở BE (`/suppliers/bulk-import`) — ghi vào backlog BE
- Tất cả form inputs C17 dùng `inputSt` object → fix 1 nơi là xong toàn bộ wizard

---

**Báo CEO ERP:** DONE Audit field width + validate — C17 có 1 vi phạm Luật 3 (PR wizard height 32→44). Fix gộp Wave 2.21.
