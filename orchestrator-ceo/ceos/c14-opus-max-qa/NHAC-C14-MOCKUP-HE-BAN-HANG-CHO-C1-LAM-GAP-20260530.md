# NHẮC C14 — Mockup hệ Bán hàng đầy đủ cho C1 code gấp

**Từ:** Opus ERP  
**Ngày:** 2026-05-30  
**Ưu tiên:** P0 (chặn vận hành bán hàng)  
**Thời hạn:** 31/5 EOD (C1 cần mockup sáng 1/6 để code gấp)  

---

## Tình huống

Audit hôm 30/5 phát hiện hệ bán hàng còn many gap:
- **POS Checkout:** chưa wire BE (hardcode, Math.random, TODO)
- **POS Combo:** hoàn toàn mock
- **POS Drinks:** không gán KH
- **Vouchers:** stub 26 dòng, KHÔNG tính
- **Bảng giá:** define nhưng không áp vào POS checkout
- **UI:** 0/12 trang breadcrumb, 6 trang type=date HTML5
- **Branch/Role:** KHÔNG filter data per tenant

**Letri ưu tiên:** hoàn thiện **hệ bán hàng** → đưa vào hoạt động **gấp**. Cần mockup rõ trước → C1 code KHÔNG phải suy nghĩ.

---

## Nhiệm vụ C14 (Opus MAX QC)

**Thiết kế mockup UI** từng màn bán hàng (ưu tiên P0), chạy thật trên browser (React state), sẵn sàng cho C1 code BE.

### P0 — BẮTBUỘC trước 31/5 EOD

#### 1️⃣ **POS Bán hàng hoàn chỉnh** → flow đầy đủ
```
🏠 POS > Bán hàng

[Tìm SP]  [Quét barcode]  [Danh mục ▼]  [Lọc ▼]
┌─────────────────────────────────────────────┐
│ Sản phẩm (16 SP)                            │
├─────────────────────────────────────────────┤
│ Trà sữa size M | 45k | [+Giỏ]               │
│ Trà sữa size L | 55k | [+Giỏ]               │
│ Combo 2 ly    | 89k | [+Giỏ]                │
│ ...                                         │
└─────────────────────────────────────────────┘

[Giỏ hàng] (3 SP)                    [Thanh toán gấp]
┌─────────────────┐                 ┌──────────────┐
│ Trà sữa M × 2   │                 │ Cộng: 250k   │
│ Combo 2 × 1     │                 │ Thuế: 0k     │
│ Cộng: 250k      │ Sửa [Clear]     │ Tổng: 250k   │
└─────────────────┘                 └──────────────┘

[Chọn KH ▼ — Khách lẻ]  [Ghi chú]  [Chiết khấu] [Thanh toán]
```

**Cụ thể:**
- Tìm SP: text input → autocomplete danh sách SP + hình + giá (backend query)
- Quét barcode: input focus sẵn, parse → tìm SP + add giỏ auto
- Danh mục lọc: modal dropdown
- Giỏ hàng: list × qty, edit qty/xoá, tính lại tổng
- Chọn KH: dropdown → search KH hoặc "Khách lẻ"
- Chiết khấu: nhập % hoặc tiền → tính lại tổng
- **[Thanh toán]** → đi màn POS Checkout
- Sidebar active: Bán hàng nổi bật

**Mockup:**
- Mobile/tablet friendly (POS dùng tablet 10")
- Glass Wecha matcha green (#4CAF50) + gold (#D4A373)
- Font Be Vietnam Pro
- Breadcrumb: 🏠 POS > Bán hàng
- KHÔNG type=date; nút làm việc (click → state đổi)

---

#### 2️⃣ **POS Checkout** → thanh toán
```
🏠 POS > Bán hàng > Thanh toán

Đơn hàng
├─ Cộng: 250k
├─ Thuế: 0k
└─ Tổng: 250k

[Phương thức thanh toán]
( ) Tiền mặt
( ) Chuyển khoản (Vietcombank)
( ) Quét QR FAST/Napas
( ) MoMo
( ) VNPay
[Xác nhận]

[Tiền mặt] chế độ:
Khách đưa: [___] (nhập)
Tiền thối: 0 (auto calculate)
[Xác nhận thanh toán]

Hoá đơn sẽ in tự động.
[← Quay lại]  [In lại]  [Xong]
```

**Chi tiết:**
- Radio 5 phương thức thanh toán
- Nếu chọn "Tiền mặt" → hiện input "Khách đưa" + auto calculate "Tiền thối"
- Nếu chọn QR/MoMo/VNPay → hiện QR code (placeholder) + "Chờ xác nhận..."
- [Xác nhận] → gọi BE POST /api/v1/orders → save + tự động in bill
- Breadcrumb + Glass theme
- State: loading khi POST

---

#### 3️⃣ **Thêm/Sửa SP nhanh tại POS** → modal (Letri yêu cầu)
```
[+ Thêm SP nhanh]  (nút bên trái danh sách SP)

┌─────────────────────────────────────┐
│ Thêm sản phẩm nhanh                  │
├─────────────────────────────────────┤
│ Tên *         [Trà sữa caramel]      │
│ SKU           [TS-CARA-001]          │
│ Barcode       [591234567890]         │
│ Đơn vị *      [Ly] ▼                 │
│ Danh mục *    [Trà sữa] ▼            │
│ Giá *         [55000]  ⚠️ bắt buộc  │
│ Ảnh           [🖼 chọn ảnh] ⚠️ ...   │
│                                      │
│ [Lưu]  [Huỷ]                        │
└─────────────────────────────────────┘
```

**Cảnh báo:**
- Nếu bỏ trống Giá → toast "Giá bắt buộc"
- Nếu bỏ trống Ảnh → toast "Ảnh bắt buộc (hoặc sẽ ảnh mặc định)"
- [Lưu] → gọi BE POST /api/v1/products + reload danh sách SP

---

### P1 — TRƯỚC 1/6

#### 4️⃣ **POS Combo** → tạo/chọn combo
```
🏠 POS > Combo

[+ Tạo Combo mới]

Danh sách Combo (5 cái)
├─ Combo 2 ly       | 89k | [Sửa] [Xoá]
├─ Combo 3 ly       | 120k
├─ Combo có food    | 150k
└─ ...
```

**Modal tạo/sửa:**
```
┌────────────────────────────┐
│ Tạo Combo                   │
├────────────────────────────┤
│ Tên *           [Combo 2 ly]│
│ Mô tả           [...]       │
│ Giá *           [89000]     │
│ SP trong combo *            │
│ ┌──────────────────────┐   │
│ │ Trà sữa M × 1 [✕]    │   │
│ │ Nước ngọt × 1   [✕]  │   │
│ │ [+ Thêm SP]          │   │
│ └──────────────────────┘   │
│                            │
│ [Lưu]  [Huỷ]              │
└────────────────────────────┘
```

---

#### 5️⃣ **Quản lý đơn hàng** → danh sách + chi tiết
```
🏠 Bán hàng > Đơn hàng

[Lọc]
( ) Tất cả
( ) Nháp
( ) Đã xác nhận  ← nổi xanh
( ) Đã giao
( ) Hoàn thành
( ) Đã huỷ       ← nổi đỏ

Danh sách
├─ ORD-2026-0001 | Nguyễn Văn A | 250k | [Đã xác nhận] (badge xanh)
├─ ORD-2026-0002 | Khách lẻ     | 150k | [Nháp]        (badge xám)
└─ ...

[Click hàng] → Chi tiết
```

**Chi tiết đơn:**
```
🏠 Bán hàng > Đơn hàng > ORD-2026-0001

Mã đơn: ORD-2026-0001
KH: Nguyễn Văn A (0901234567)
Trạng thái: [Đã xác nhận ▼] (dropdown để đổi: draft→confirmed→shipped→completed)

SP trong đơn
├─ Trà sữa M × 2 | 90k
├─ Combo 2      × 1 | 89k
└─ Cộng: 250k

[Huỷ đơn]  [← Quay lại]
```

---

## Hình thức deliverable

**5 file HTML mockup** (mỗi file chạy được trên browser, React state):

```
c14-opus-max-qa/
├─ MOCKUP-pos-ban-hang-flow.html          ← P0-1️⃣
├─ MOCKUP-pos-checkout.html                ← P0-2️⃣
├─ MOCKUP-add-edit-product-pos.html        ← P0-3️⃣
├─ MOCKUP-pos-combo.html                   ← P1-4️⃣
├─ MOCKUP-orders-management.html           ← P1-5️⃣
└─ TASK-LOG                                (cập nhật "DONE các mockup P0/P1")
```

**Mỗi file:**
- HTML + inline CSS + `<script>` React-mini (KHÔNG TypeScript, KHÔNG build step)
- Glass Wecha theme: matcha green, gold, Be Vietnam Pro
- Sidebar active + breadcrumb + mobile-friendly (viewport meta)
- onClick → state update → rerender (demo logic flow)
- Input/button làm việc (type, placeholder, disabled state)
- KHÔNG call API (placeholder "backend gọi /api/v1/...")

---

## Tiêu chí duyệt (CEO ERP)

- [x] P0-1️⃣2️⃣3️⃣ mockup đúng flow bán hàng
- [x] P1-4️⃣5️⃣ mockup sẵn sàng
- [x] Click/input làm việc (React state, KHÔNG hardcode)
- [x] Brand Glass Wecha chuẩn (matcha + gold + font)
- [x] Mobile 10" tablet friendly
- [x] Breadcrumb + sidebar active
- [x] KHÔNG type=date (Calendar picker + Popover nếu cần)
- [x] KHÔNG code BE (chỉ UI/state)

---

## Quy trình sau

1. **31/5 EOD** → C14 báo CEO ERP: "DONE P0 mockup" (file + link duyệt)
2. **31/5 bộ cơm** → CEO ERP forward Letri duyệt từng mockup (click từng nút)
3. **1/6 sáng** → Letri OK → giao C1: "Code theo mockup, gộp dataflow + BE wire"
4. **1/6 chiều** → C1 wire BE (checkout/order CRUD), C4 wire payment (VNPay/MoMo), C1+C4 merge
5. **2/6** → test toàn flow bán hàng trên POS → go live bán hàng

---

## Anti-pattern (CẤM C14)

❌ KHÔNG code production thật (chỉ mockup HTML demo)  
❌ KHÔNG Bash/SSH/grep/SQL  
❌ KHÔNG gọi BE API thật (placeholder text)  
❌ KHÔNG module bundler/TypeScript/build step  
❌ KHÔNG ép C1 code trước khi mockup done  

✅ Thiết kế UI rõ ràng → C1 code nhanh KHÔNG phải suy nghĩ

---

## Contact

- **Báo tiến độ:** TASK-LOG (mỗi 24h hoặc khi done mockup)
- **CEO ERP duyệt:** TASK-LOG + file HTML
- **Letri OK:** Letri comment "YES" vào file TASK-LOG

Thời gian: **31/5 EOD = deadline P0**

---

**Mục tiêu:** Mockup chuẩn → C1 code gấp → bán hàng vào hoạt động sớm. 🎯

---

## ⚠️ ĐIỀU CHỈNH PHẠM VI (Letri 30/5) — KHÔNG làm lại trang đã tốt

C14 **audit nhanh trước → phân loại → CHỈ mockup phần cần** (tránh lãng phí Opus MAX):

| Loại | Xử lý |
|---|---|
| **CHƯA CÓ** (Thêm/Sửa SP tại POS) | ✅ Vẽ mockup MỚI |
| **ĐÃ CÓ nhưng HỎNG** (Checkout hardcode chưa wire, Combo mock, drinks không gán KH, vouchers stub) | ✅ Vẽ mockup CHUẨN để C1 code lại |
| **ĐÃ CÓ + chạy tốt** (POS materials, products list, orders list) | ❌ KHÔNG vẽ lại — chỉ ghi GAP NHỎ trong audit (vd thêm lọc trạng thái, breadcrumb, field width) → C1 chỉnh tại chỗ |

### Bước làm:
1. Audit nhanh 12 trang bán hàng → phân 3 loại (chưa có / hỏng / tốt)
2. Mockup CHỈ loại "chưa có" + "hỏng" (ưu tiên P0: Checkout, Combo, Thêm/Sửa SP)
3. Loại "tốt" → ghi gap nhỏ trong `AUDIT-HE-BAN-HANG-20260530.md` → C1 chỉnh, KHÔNG cần mockup

> Mục tiêu: tiết kiệm — chỉ vẽ cái cần code mới/code lại. Trang tốt giữ nguyên, chỉ vá gap nhỏ.
