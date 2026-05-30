# NHAC C14 — QA Audit Hệ Bán Hàng (C1): Hoàn Thiện Đưa Vào Hoạt Động

**Từ:** CEO ERP (Opus)
**Cho:** C14 (Opus MAX QA)
**Ngày:** 30/05/2026
**Ưu tiên:** P0 — Letri muốn đưa Hệ Bán Hàng vào hoạt động thật NGAY

---

## 1. BỐI CẢNH & MỤC TIÊU

Letri ưu tiên hoàn thiện **Hệ Bán Hàng (C1)** trước tất cả. C14 phải audit toàn bộ hệ theo 6 nhóm tiêu chí, phát hiện gap, phân loại P0/P1/P2, rồi báo CEO ERP qua file để giao C1 fix.

**C14 audit ở tầng:** spec nghiệp vụ + đọc code + đánh giá UX. KHÔNG code, KHÔNG test browser (ghi "C8 verify" cho gap cần test thực tế). KHÔNG spawn worker.

---

## 2. PHẠM VI AUDIT — DANH SÁCH TRANG C1

### Khu Admin (`/admin/`)
| Trang | Path code | Dòng |
|-------|-----------|------|
| Danh sách sản phẩm | `admin/products/page.tsx` | 1174 dòng |
| Tạo SP mới | `admin/products/new/page.tsx` → `ProductForm` component | 14 dòng (wrapper) |
| Sửa SP | `admin/products/[id]/page.tsx` | 679 dòng |
| Thuộc tính SP | `admin/products/attributes/` | |
| Barcode | `admin/products/barcodes/` | |
| Phân bổ chi nhánh | `admin/products/branch-allocation/` | |
| Danh mục | `admin/categories/page.tsx` | 438 dòng |
| Quản lý đơn hàng | `admin/orders/page.tsx` | 138 dòng |
| Bảng giá | `admin/pricelists/page.tsx` | 685 dòng |
| Khuyến mãi | `admin/promotions/page.tsx` | N/A |
| Sales / Gift cards | `admin/sales/gift-cards/page.tsx` | 438 dòng |
| Sales / Vouchers | `admin/sales/vouchers/page.tsx` | 26 dòng (stub?) |
| Sales / Promotions | `admin/sales/promotions/page.tsx` | 530 dòng |
| Sales / Returns | `admin/sales/returns/page.tsx` | 222 dòng |
| Sales / Reservations | `admin/sales/reservations/page.tsx` | 305 dòng |

### Khu POS (`/pos/`)
| Trang | Path code | Dòng |
|-------|-----------|------|
| POS Hub | `pos/page.tsx` | — |
| POS Đồ uống | `pos/drinks/page.tsx` | 919 dòng |
| POS Nguyên liệu | `pos/materials/page.tsx` | 1691 dòng |
| POS Khoá học | `pos/courses/page.tsx` | 529 dòng |
| POS Checkout (bill chung) | `pos/checkout/page.tsx` | ⚠️ có INITIAL_CART mock |
| POS Bill | `pos/bill/page.tsx` | 433 dòng — wired /orders/:id/receipt |
| POS History | `pos/history/page.tsx` | 520 dòng |
| POS Drafts | `pos/drafts/page.tsx` | 356 dòng |
| POS Combo | `pos/combo/page.tsx` | 509 dòng — MOCK |
| POS Return | `pos/return/page.tsx` | 618 dòng |

**Code base:** `/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/`

---

## 3. THÔNG TIN ĐÃ BIẾT (pre-computed, C14 đọc không cần grep lại)

### Lỗi & gap đã xác nhận qua đọc code:

**P0 — Chặn vận hành:**
1. `pos/checkout/page.tsx`: `INITIAL_CART` hardcode 2 sản phẩm "Trà Oolong" + "Matcha Latte" làm giỏ mặc định. Hàm `genOrderId()` dùng `Math.random()` thay BE sequence. TODO comment line 196: "wire POST /orders/draft in a future wave" → trang Checkout CHƯA wire BE thật.
2. `pos/combo/page.tsx`: `MOCK_COMBOS` + `MOCK_PRODUCTS` hardcode, không có `apiFetch` nào → trang Combo hoàn toàn là mock.
3. `pos/drinks/page.tsx`: KHÔNG có customer selector (0 kết quả grep "customer") → không gán KH vào đơn đồ uống, không tích điểm loyalty.
4. `admin/sales/vouchers/page.tsx`: chỉ 26 dòng, nghi là stub/placeholder → C14 kiểm tra nội dung thực.

**P1 — Quan trọng:**
5. `type="date"` vi phạm rule iOS Safari ở 6+ trang: `admin/orders`, `admin/pricelists`, `admin/promotions`, `admin/sales/gift-cards`, `admin/sales/promotions` (×2), `admin/sales/reports/sales-by-channel` (×2).
6. **Toàn bộ 12 trang C1 KHÔNG có breadcrumb** (0 kết quả grep Breadcrumb trên tất cả).
7. `admin/orders/page.tsx`: KHÔNG có filter theo trạng thái (chỉ lọc ngày). Chỉ hiển thị badge "Hoàn thành" cho `completed`, các trạng thái khác (`confirmed`, `pending`, `cancelled`) hiển thị raw string. Không có status badge màu phân biệt.
8. `admin/pricelists/page.tsx`: bảng giá có `effectiveFrom`/`effectiveTo` nhưng POS materials chỉ lấy `sellingPrice` thẳng từ SP, không áp bảng giá → bảng giá tạo ra nhưng POS không dùng.

**P2 — Nice-to-have:**
9. `pos/drinks/page.tsx`: không hiển thị VAT breakdown, chỉ tổng cuối.
10. `pos/drinks/page.tsx`: không hỗ trợ QR payment (chỉ có cash/transfer/card), trong khi POS materials có QR.
11. `admin/orders/page.tsx`: "Doanh thu trang này" (chỉ tính trang hiện tại, không phải toàn bộ) → misleading label.

### Luồng đã xác nhận hoạt động:
- **POS Materials (nguyên liệu):** Wired hoàn toàn — customer search, discount per item + tổng, promotions, loyalty, `apiFetch('/orders', POST)`, inventory deduct ngay khi tạo đơn (atomic, guard race condition), cashbook entry, draft save. ✅
- **POS Return:** Wired — tìm đơn gốc, tạo return qua `/returns`. ✅
- **POS Bill:** Wired — load `/orders/:id/receipt`. ✅
- **POS Drafts:** Wired — CRUD `/pos/drafts`. ✅
- **BE Orders Service:** Inventory trừ atomic, VAT tính theo `taxRate` của SP (default 8%), tạo cashbook entry, loyalty points. ✅
- **Admin Quản lý đơn:** List + cancel (DELETE). Thiếu detail view (link "Xem" trỏ `/pos/orders/:id` — đúng).
- **Admin Sales/Returns:** Approve/Reject flow qua `/admin/sales/returns/:id/approve|reject`. ✅

---

## 4. YÊU CẦU OUTPUT C14

### File 1 — Audit chi tiết:
**Path:** `orchestrator-ceo/ceos/c14-opus-max-qa/AUDIT-HE-BAN-HANG-20260530.md`

Gồm 2 phần:

#### Phần A — Bảng điểm từng trang × 6 nhóm tiêu chí

Mỗi trang có bảng:

| Tiêu chí | Điểm (0–10) | Gap cụ thể | Mức |
|----------|------------|-----------|-----|
| 1. Luồng nghiệp vụ đầy đủ | | | |
| 2. 4 vi phạm UX | | | |
| 3. Field + Form | | | |
| 4. Điều hướng + trạng thái | | | |
| 5. Tính toán + dữ liệu | | | |
| 6. Mobile + hiệu năng | | | |

**6 nhóm tiêu chí cụ thể:**

**Nhóm 1 — Luồng nghiệp vụ đầy đủ:**
- POS Drinks: tìm SP → size/topping → thêm giỏ → [THIẾU: chọn KH] → chiết khấu → thanh toán → in bill → lưu đơn. Đứt ở đâu?
- POS Combo: hoàn toàn mock, không vận hành được?
- POS Checkout: INITIAL_CART mock, không nhận cart từ trang trước?
- Admin Orders: tạo đơn từ đâu? (chỉ có list, không có nút "Tạo đơn" trong admin)
- Đơn hàng có đủ trạng thái vận hành: draft → confirmed → completed → cancelled + return?
- Sản phẩm: tạo → set giá → phân bổ chi nhánh → barcode → xem trong POS?

**Nhóm 2 — 4 vi phạm UX (rule memory 24/5):**
- Hardcode array: `promoTypes` trong promotions page có hardcode không?
- Input text master data: POS Materials customer search có autocomplete + FK không? (đã có ✅) — kiểm tra các trang khác
- Auto-fill user: form tạo đơn/trả hàng có auto-fill currentUser chưa?
- Auto-fill branch: form tạo SP/bảng giá có auto-fill currentBranchId chưa?

**Nhóm 3 — Field + Form:**
- `type="date"` vi phạm: đã biết 6+ trang, C14 liệt kê đầy đủ
- Field width đồng đều: grid 2 cột, cùng `w-full`?
- Validate: form tạo SP có validate giá > 0, tên không rỗng?
- Calendar picker đã dùng chưa hay vẫn native date?

**Nhóm 4 — Điều hướng + trạng thái:**
- Breadcrumb: 0/12 trang — cần thêm ở đâu (tất cả admin pages)
- Sidebar active: khi vào `/admin/products` sidebar có highlight "Sản phẩm" không? (C14 đánh giá từ layout config)
- Status badge: orders page chỉ render text, cần badge màu (completed=xanh, cancelled=đỏ, confirmed=vàng)
- Loading/Empty/Error state: products, orders, POS pages có đủ 3 state?
- Glass dialog đã dùng thay confirm/alert native chưa? (đã có GlassConfirmDialog ✅ — kiểm tra còn chỗ nào dùng native)

**Nhóm 5 — Tính toán + dữ liệu:**
- POS Drinks: tạm tính = unitPrice + sizePrice + toppingTotal đúng? VAT có hiển thị breakdown?
- POS Materials: chiết khấu per item + tổng order đúng? Promotion discount tính đúng?
- Bảng giá: tạo bảng giá → POS có áp dụng không hay lấy giá gốc `sellingPrice`?
- Tồn kho: BE trừ atomic khi tạo đơn ✅ — POS có hiển thị tồn kho còn lại trước khi thêm giỏ?
- `Math.random()` cho order number trong checkout → cần xóa, dùng BE sequence

**Nhóm 6 — Mobile + hiệu năng:**
- POS Drinks: grid 2 cột mobile ✅ — modal size/topping có responsive không?
- POS Materials: layout responsive lg:flex-row ✅ — cart panel mobile có dùng được?
- Admin Products: 1174 dòng, có pagination/lazy load không? Load 500 SP cùng lúc trong pricelists (`limit=500`) — tốc độ?
- POS Combo: mock data — không đánh giá được

#### Phần B — Danh sách GAP ưu tiên (tổng hợp từ bảng)

Format:

```
## GAP P0 — Chặn vận hành (phải fix trước khi live)
- [ ] [POS-001] pos/checkout: INITIAL_CART mock + genOrderId Math.random → wire BE thật
- [ ] [POS-002] pos/combo: toàn bộ MOCK_COMBOS + MOCK_PRODUCTS → wire /combos API hoặc ẩn trang
- [ ] [POS-003] pos/drinks: không có customer selector → không gán KH, không loyalty
- [ ] [POS-004] admin/sales/vouchers: 26 dòng stub → xác nhận có đủ CRUD không
- (thêm gap P0 C14 phát hiện)

## GAP P1 — Quan trọng (cần fix trong sprint tới)
- [ ] [UI-001] type="date" vi phạm iOS Safari: liệt kê đủ file:dòng
- [ ] [UI-002] 0/12 trang có breadcrumb: liệt kê ưu tiên admin pages trước
- [ ] [UI-003] admin/orders: thiếu filter trạng thái + status badge màu
- [ ] [BIZ-001] bảng giá không được áp dụng trong POS Materials
- (thêm P1)

## GAP P2 — Nice-to-have
- [ ] [UI-004] pos/drinks: thiếu VAT breakdown, thiếu QR payment
- [ ] [UI-005] orders KPI "doanh thu trang này" label misleading
- (thêm P2)
```

---

## 5. CÁCH LÀM

1. **Đọc code** từ path đã cung cấp ở mục 2. Grep thêm nếu cần (đọc, KHÔNG Bash phức tạp)
2. **Kiểm tra** các gap đã biết ở mục 3 — xác nhận + bổ sung context
3. **Phát hiện thêm** gap mới qua đọc code (đặc biệt: `admin/sales/vouchers` stub, `admin/products/attributes`, bảng giá → POS wire)
4. **Đánh giá** luồng nghiệp vụ end-to-end — đặt câu hỏi: "Nhân viên quầy có thể vận hành ngay không?"
5. **Ghi "C8 verify"** cho gap cần test browser thực tế (visual, contrast, click flow)
6. **Viết file output** → báo CEO ERP qua TASK-LOG

---

## 6. RULE QUAN TRỌNG

- CẤM tự code, tự sửa, tự chạy app
- CẤM spawn worker (audit 1 mình đủ)
- Gap P0 → CEO ERP gom → giao C1 fix ngay
- Gap P1/P2 → CEO ERP xếp vào sprint tiếp
- Budget: Opus MAX — đọc kỹ, audit đúng, KHÔNG vội

---

## 7. BÁO CÁO

Sau khi viết xong `AUDIT-HE-BAN-HANG-20260530.md`, ghi vào TASK-LOG:

```
[XIN-DUYET][30/05] C14 hoàn thành audit Hệ Bán Hàng
- File: orchestrator-ceo/ceos/c14-opus-max-qa/AUDIT-HE-BAN-HANG-20260530.md
- Tổng gap: P0=X, P1=Y, P2=Z
- Gap nghiêm trọng nhất: [tóm tắt 1 dòng]
- Đề nghị CEO ERP: gom gap P0 → giao C1 fix
```

---

**Deadline:** Ưu tiên cao — làm ngay trong session này.
