# 🏪 QUY TRÌNH VẬN HÀNH: Chi Nhánh → Kho → Hàng → POS

> **Letri chốt 2026-04-27** | **Owner:** Lê Hữu Trí
> **Bắt buộc:** mọi worker AI, dev, BA, CEO con
> Vi phạm = data dirty + POS bán sai SP + báo cáo lệch

---

## 1. KIẾN TRÚC TẦNG (4 cấp, làm theo thứ tự)

```
TẦNG 1 — CSDL (theo NĂM)
  └─ VUA AN TOÀN 2026 (current active)
     └─ TẦNG 2 — CHI NHÁNH (5 chi nhánh active)
        ├─ Chi Nhánh Cần Thơ (CT)
        ├─ Chi Nhánh Đà Nẵng (DN)
        ├─ Chi Nhánh Hà Nội (HN)
        ├─ Chi Nhánh HCM (HCM)
        └─ Nhà Máy Vua An Toàn – Xã Bà Điểm (NMVAT) ⭐ DUY NHẤT có sản xuất
           └─ TẦNG 3 — KHO (mỗi chi nhánh có 5 kho thật, KHÔNG copy 13 loại)
              ├─ Kho Hàng Hoá (bán quán)
              ├─ Kho Nguyên Liệu Pha Chế (cho POS)
              ├─ Kho Nguyên Liệu Dạy Học (cho lớp đào tạo)
              ├─ Kho Dụng Cụ + Bao Bì (cốc, ống hút, hộp)
              └─ Kho Máy Móc Bán (máy cafe, máy lắc trà)

              + Riêng NMVAT có thêm:
              ├─ Kho Nguyên Liệu SX (mua về để chế biến)
              ├─ Kho Bao Bì SX (đóng gói)
              ├─ Kho Bán Thành Phẩm WIP (đang chế biến)
              ├─ Kho Thành Phẩm (sau SX, sẵn sàng phân phối)
              └─ Kho Máy Móc + CSVC (dây chuyền)
                 └─ TẦNG 4 — HÀNG HOÁ (assign vào kho cụ thể)
                    └─ POS chỉ hiển thị hàng có trong KHO của chi nhánh đó
```

---

## 2. QUY TRÌNH THIẾT LẬP (BẮT BUỘC theo thứ tự — KHÔNG được nhảy bước)

### Bước 1 — Tạo CSDL (theo năm)
- 1 CSDL/năm: `VUA AN TOÀN 2026`, `VUA AN TOÀN 2027`, ...
- Các CSDL CŨ: ARCHIVE (không xoá, theo memory `no-delete-archive-only`)
- Tool: admin/databases

### Bước 2 — Tạo Chi Nhánh trong CSDL
- 5 chi nhánh hiện active: Cần Thơ, Đà Nẵng, Hà Nội, HCM, **Nhà Máy Bà Điểm (DUY NHẤT có SX)**
- Mỗi chi nhánh có code riêng (CT, DN, HN, HCM, NMVAT)
- Tool: admin/branches

### Bước 3 — Trong "Vận Hành", quy định CHI NHÁNH có MẤY KHO
- Mở `/admin/warehouses` → "Thêm kho" → chọn loại + chi nhánh
- Mỗi chi nhánh: 5 loại kho (theo bảng tầng 3)
- NMVAT: 5 loại kho cộng thêm 5 loại kho SX
- **KHÔNG copy paste 13 loại kho cho mọi chi nhánh** — sai logic

### Bước 4 — Chọn Danh Mục Hàng Hoá CHO KHO ĐÓ
- Mở `/admin/catalog` → chọn SP → assign vào warehouse cụ thể
- Mỗi SP có thể assign nhiều kho (nhiều chi nhánh)
- TP từ NMVAT: assign Kho Thành Phẩm Bà Điểm
- TP đã chuyển chi nhánh: assign thêm Kho Hàng Hoá chi nhánh đó (qua stock_transfer)

### Bước 5 — Hàng vào Kho thực tế
- Phiếu Nhập Kho từ NCC → tăng inventory
- Chuyển kho NMVAT → chi nhánh (có approval)
- Production order: NL → WIP → TP

### Bước 6 — POS hiển thị hàng theo chi nhánh
- POS user login → chọn chi nhánh
- POS chỉ hiển thị SP có `inventory > 0` trong KHO của chi nhánh đó
- KHÔNG hiển thị toàn bộ catalog (sai hiện tại)

---

## 3. LOGIC POS — CHỈ HIỂN THỊ HÀNG CỦA CHI NHÁNH

### ❌ Hiện tại (SAI)
```
POS query: SELECT * FROM products WHERE is_for_sale=true AND is_active=true
```
→ POS quận 1 hiện cả SP chỉ có ở quận 7. Bán xong fail vì hết hàng.

### ✅ Sửa đúng
```sql
SELECT p.*
FROM products p
JOIN inventory inv ON inv.product_id = p.id
WHERE inv.warehouse_id IN (
  SELECT id FROM warehouses
  WHERE branch_id = :current_branch_id
    AND is_active = true
)
AND inv.quantity > 0
AND p.is_for_sale = true
AND p.is_active = true
```

### Hoặc: assign explicit "POS Visibility"
- Bảng `pos_visible_products(branch_id, product_id, pos_id)` — admin chọn SP nào hiện ở POS nào
- UI: `/admin/pos/configure` → chọn POS device → tick SP hiển thị

---

## 4. CLEANUP CẦN LÀM (theo Letri 27/4)

### CSDL
- ✅ Giữ: `VUA AN TOÀN 2026`
- 🗄 Archive: tất cả CSDL khác (HTTM, TCT cũ, ...)

### Chi Nhánh trong VUA AN TOÀN 2026
- ✅ Giữ 5 chi nhánh: Cần Thơ, Đà Nẵng, Hà Nội, HCM, Nhà Máy Bà Điểm
- 🗄 Archive chi nhánh khác (nếu có)

### Kho hiện tại (64 kho)
- 🚨 Xoá dư: 4 chi nhánh có 13 kho mỗi nhánh = 52 kho thừa (5 PROD_* không cần ở chi nhánh)
- ✅ Giữ kho thật: 5 chi nhánh × 5 kho cơ bản + NMVAT có thêm 5 kho SX = 30 kho

### Hàng hoá
- 106 TP em insert sai → CHƯA assign warehouse → INVISIBLE
- Cần: assign vào Kho Thành Phẩm NMVAT trước, sau đó chuyển kho ra chi nhánh

### POS filter
- Update POS query lọc theo `branch_id + warehouse + inventory > 0`
- Hoặc thêm bảng `pos_visible_products`

---

## 5. CHẾ ĐỘ LÀM VIỆC (từ screenshot)

User login → chọn:
1. **CSDL** (vd VUA AN TOÀN 2026)
2. **Chi Nhánh** (vd Chi Nhánh Cần Thơ)
3. **Chế độ làm việc**:
   - **Kế toán** — Quản lý tài chính, sổ sách
   - **Thủ kho** — Nhập xuất kho, kiểm kê
   - (mở rộng tương lai: POS, CSKH, Quản lý đào tạo, ...)

Mỗi chế độ có quyền + UI khác nhau (RBAC).

---

## 6. REFERENCE

- Memory: `~/.claude/.../memory/project_warehouse_logic_factory_vs_branch.md` (sẽ tạo)
- Memory: `project_warehouse_hierarchy.md` (đã có 4 tầng)
- SOP cũ: `wiki/knowledge-base/sop/SOP-003-kho-nhap-xuat.md`, `INV-001-quy-trinh-nhap-kho.md`
- Lesson: `docs/lessons-learned/classification/2026-04-27-pos-show-all-products-wrong.md` (sẽ tạo)
