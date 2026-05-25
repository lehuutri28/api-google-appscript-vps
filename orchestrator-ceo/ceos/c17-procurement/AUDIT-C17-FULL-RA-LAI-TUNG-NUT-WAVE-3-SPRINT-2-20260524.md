# AUDIT C17 — 4 Vi phạm UX Toàn Module Mua hàng
**Wave 3 Sprint 2 | Worker G | 2026-05-25**
**Scope:** 10 trang FE purchasing (trừ purchase-requests/new đã có P0 FIX 24/5)

---

## Phương pháp audit

Grep pattern 4 loại vi phạm theo rule `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham`:
1. Hardcode array lẽ ra wire BE
2. Input text tự do cho master data (NCC/SP/User) → cần autocomplete
3. Field user-related không auto-fill currentUser
4. Field branch-related không auto-fill currentBranchId

Verify từng match theo context file thực tế.

---

## Tổng quan kết quả

| Loại vi phạm | Số lượng | Priority cao nhất |
|---|---|---|
| HARDCODE ARRAY lẽ ra wire BE | 3 | P1 |
| INPUT TEXT TỰ DO master data | 2 | P0 |
| USER-RELATED không auto-fill | 2 | P1 |
| BRANCH-RELATED không auto-fill | 0 | — |

**Tổng: 7 vi phạm thực sự** (sau khi loại bỏ false positive)

---

## Chi tiết từng vi phạm

| # | Trang | Loại vi phạm | File:line | Mô tả | Priority |
|---|---|---|---|---|---|
| 1 | `/admin/purchasing` (dashboard) | HARDCODE ARRAY — master data | `purchasing/page.tsx:84` | `APPROVAL_STEPS` hardcode chức danh NV/TP/KTT/GĐ — cần lấy từ cấu hình approval workflow BE; hiện sai nếu tenant có hierarchy khác | P1 |
| 2 | `/admin/purchasing` (dashboard) | HARDCODE ARRAY — master data | `purchasing/page.tsx:93` | `APPROVAL_THRESHOLDS` hardcode ngưỡng 5tr/20tr VND — phải đọc từ `purchasing_settings.approval_thresholds` BE, mỗi tenant config khác nhau | P1 |
| 3 | `/admin/purchasing/settings` | HARDCODE ARRAY — enum tĩnh | `settings/page.tsx:45` | `CURRENCY_OPTIONS` hardcode 7 loại tiền — OK tạm thời (ít thay đổi, không per-tenant), đánh dấu LOW | LOW |
| 4 | `/admin/purchasing/purchase-orders/[id]` | HARDCODE ARRAY — master data | `purchase-orders/[id]/page.tsx:60` | `WORKFLOW_STEPS` hardcode 5 bước duyệt PO với chức danh TP/KTT/GĐ — cùng vấn đề như #1, phải lấy từ approval config BE | P1 |
| 5 | `/admin/purchasing/purchase-requests/new` | INPUT TEXT TỰ DO — master data NCC | `purchase-requests/new/page.tsx:1428` | Input `NCC...` free text (field `r.ncc`) — NCC là master data của bảng `suppliers`, phải dùng `SupplierAutocomplete` (đã có component?) thay input text | **P0** |
| 6 | `/admin/purchasing/qc-inspections` | USER-RELATED không auto-fill | `qc-inspections/page.tsx:789` | `inspectorName` = `useState('')` — form tạo QC inspection bắt user gõ tay "Tên nhân viên kiểm tra". Phải auto-fill từ `useAuth().user.fullName` khi open form; user chỉ đổi khi kiểm tra hộ người khác | P1 |
| 7 | `/admin/purchasing/qc-inspections` | INPUT TEXT TỰ DO — user name | `qc-inspections/page.tsx:1229` | Render `<input>` với placeholder "Nhập tên nhân viên kiểm tra..." — gắn với vi phạm #6. Nếu fix auto-fill thì field này chỉ cần disabled/readonly khi = currentUser, editable khi cần đổi | P1 |

---

## Phân tích chi tiết từng vi phạm

### Vi phạm #1 và #4 — APPROVAL_STEPS / WORKFLOW_STEPS hardcode

**File:** `purchasing/page.tsx:84-101` và `purchase-orders/[id]/page.tsx:60-70`

```
APPROVAL_STEPS = [
  { label: 'Tạo PO', icon: '✏', sub: 'NV Mua hàng' },
  { label: 'Trưởng phòng', icon: '📋', sub: 'Kiểm tra ngân sách' },
  { label: 'KTT duyệt', icon: '💰', sub: '≤ 20tr' },  // ← hardcode ngưỡng tiền
  { label: 'GĐ duyệt', icon: '✓', sub: '> 20tr' },     // ← hardcode ngưỡng tiền
  { label: 'Gửi NCC', icon: '📤', sub: 'Email/Zalo' },
]
```

**Vấn đề:** Hai tenant khác nhau có thể có số bước duyệt khác nhau (vd: tenant nhỏ chỉ cần GĐ ký, không qua KTT). Ngưỡng 20tr hardcode sẽ sai với tenant có ngưỡng khác.

**Fix cần làm:** Đọc cấu hình từ `GET /purchasing-settings` response (field `approvalSteps: [{role, label, threshold}]`). Backend đã có bảng `purchasing_settings`.

---

### Vi phạm #2 — APPROVAL_THRESHOLDS hardcode

**File:** `purchasing/page.tsx:93-97`

```
APPROVAL_THRESHOLDS = [
  { label: '≤ 5 triệu', desc: 'Trưởng phòng duyệt là đủ', color: TC.info },
  { label: '5 – 20 triệu', desc: 'TP + KTT cùng duyệt', color: TC.warn },
  { label: '> 20 triệu', desc: 'Cần Giám đốc ký', color: TC.gold },
]
```

**Vấn đề:** Dashboard hiển thị thông tin sai với tenant config ngưỡng khác. Người dùng đọc nhầm quy trình.

---

### Vi phạm #5 — NCC input text tự do (P0)

**File:** `purchase-requests/new/page.tsx:1428`

```tsx
<input
  value={r.ncc}
  onChange={(e) => updateItem(r.id, 'ncc', e.target.value)}
  placeholder="NCC..."
  aria-label={`NCC gợi ý dòng ${i + 1}`}
/>
```

**Vấn đề:** NCC (Nhà cung cấp) là master data trong bảng `suppliers`. Cho nhập tự do → typo, không link được FK `supplier_id` khi PR → RFQ → PO. Field "gợi ý" nhưng không có autocomplete → vô nghĩa.

**Fix:** Thêm `SupplierAutocomplete` component (tương tự `ProductAutocomplete` đã có ở line 1337). Khi chọn → lưu `supplier_id` + `supplier_name` vào line item.

---

### Vi phạm #6 và #7 — QC inspectorName không auto-fill

**File:** `qc-inspections/page.tsx:789` (form tạo mới) và `:262` (form edit)

```tsx
// Form tạo mới
const [inspectorName, setInspectorName] = useState('');  // ← không auto-fill
// ...
<input value={inspectorName} placeholder="Nhập tên nhân viên kiểm tra..." />
```

**Vấn đề:** Nhân viên mở form QC, phải tự gõ tên mình. Gõ sai → dữ liệu không khớp user. `useAuth()` hook đã available trong module (PR new page dùng ở line 217).

**Fix:**
```tsx
// Thêm import useAuth + auto-fill
const { user } = useAuth();
const [inspectorName, setInspectorName] = useState(user?.fullName ?? '');
```

---

## Items FALSE POSITIVE (không phải vi phạm)

| Item | Lý do không vi phạm |
|---|---|
| `STATUS_TABS` ở purchase-orders, rfqs, goods-receipts, purchase-requests | Enum trạng thái đồng bộ với BE const — UI filter tab, không phải master data. OK. |
| `QUARTERS = [1, 2, 3, 4]` ở supplier-ratings | Tháng trong năm — constant vĩnh viễn, không per-tenant. OK. |
| `PAYMENT_FILTER_OPTIONS`, `INVOICE_FILTER_OPTIONS` ở goods-receipts | UI filter option enum — không phải master data. OK. |
| `BULK_ACTIONS` ở goods-receipts | Action button list — không phải master data. OK. |
| `SUPPLIER_IMPORT_COLUMNS` ở suppliers/page | Column header cho Excel import — định nghĩa template, không phải master data. OK. |
| `POLICY_TYPES` ở supplier-policies | `Object.keys(POLICY_TYPE_LABELS)` — lấy từ config object đã define, không hardcode array. OK. |
| `SEV_FILTERS` ở returns/CreateReturnModal | Lấy từ `SEV_CFG` object, không hardcode. OK. |
| `approveNote`, `rejectReason`, `returnNote` useState('') | Note/ghi chú — user nhập mô tả hành động, không phải master data field. OK. |
| `currentBranchId` usage | Module đã có `PurchasingBranchProvider` + `usePurchasingBranch()` wired đúng trên toàn layout. Không có vi phạm branch. OK. |

---

## TOP 5 Vi phạm ưu tiên fix Wave 3.3

| Rank | # | Vi phạm | Impact | Effort |
|---|---|---|---|---|
| 1 | #5 | NCC input text tự do trong PR new | P0 — không link FK supplier_id → RFQ/PO workflow broken | Medium (tạo SupplierAutocomplete hoặc reuse existing) |
| 2 | #6+7 | QC inspectorName không auto-fill | P1 — data quality kém, user phải gõ tay mỗi lần | Low (thêm useAuth + useState init) |
| 3 | #1 | APPROVAL_STEPS hardcode chức danh | P1 — multi-tenant sai khi config khác | Medium (đọc từ /purchasing-settings) |
| 4 | #4 | WORKFLOW_STEPS hardcode trong PO detail | P1 — cùng vấn đề #1, nhưng ít visible hơn | Medium |
| 5 | #2 | APPROVAL_THRESHOLDS hardcode | P1 — dashboard hiển thị thông tin sai | Low (cùng fix với #1/#3) |

---

## Đề xuất Wave 3.3

### Task W-H.1 (P0) — Fix NCC autocomplete trong PR new
- Tạo `SupplierAutocomplete` component (pattern tương tự `ProductAutocomplete`)
- Wire vào line item `r.ncc` → lưu `r.supplierId` + `r.ncc`
- BE đã có `GET /suppliers?q=&limit=10`

### Task W-H.2 (P1) — Fix QC inspectorName auto-fill
- `qc-inspections/page.tsx` form tạo mới + form edit
- Import `useAuth`, init `useState(user?.fullName ?? '')`
- Input vẫn editable (để ghi tên khi kiểm tra hộ)

### Task W-H.3 (P1) — Wire approval config từ BE
- `GET /purchasing-settings` trả về approval workflow
- Dashboard + PO detail đọc dynamic thay hardcode
- Cần BE expose field `approvalSteps` trong settings response

---

*Audit thực hiện bởi Worker G — Wave 3.2 — 2026-05-25*
*Verify method: grep + đọc file context thực tế (không đoán)*
