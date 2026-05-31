# NHAC C14 — Nâng cấp mockup Phân bổ SP → Wizard chọn KHO trong chi nhánh

**Ngày:** 2026-05-30 | **Từ:** Opus CEO ERP | **Cho:** C14 Opus MAX
**File nâng cấp:** `MOCKUP-phan-bo-sp-chi-nhanh.html` (đã có — chỉ thêm bước, KHÔNG vẽ lại từ đầu).
**Yêu cầu gốc (Letri):** thêm các bước → lọc SP → chọn hàng loạt → chọn NHIỀU chi nhánh cùng lúc → **bước tiếp: chọn KHO nào trong từng chi nhánh đó** → rồi mới Thêm.

---

## LUỒNG WIZARD MỚI (thêm bước chọn kho — đây là điểm chính)

### Bước 1 — Lọc + chọn SP hàng loạt (đã có, giữ)
- Ô tìm theo tên/mã + lọc danh mục
- Checkbox từng SP + "Chọn tất cả (theo bộ lọc)" + đếm "đã chọn N SP"

### Bước 2 — Chọn NHIỀU chi nhánh cùng lúc (đã có, giữ)
- Multi-select chi nhánh (HCM + Hà Nội + Đà Nẵng...) — chọn được nhiều

### Bước 3 — MỚI: Chọn KHO trong TỪNG chi nhánh đã chọn 🔴
- Với MỖI chi nhánh vừa chọn ở bước 2 → hiện danh sách **kho thuộc chi nhánh đó** → chọn 1 hay nhiều kho
- Ví dụ: chọn "Chi Nhánh HCM" → hiện [Kho A HCM] [Kho B HCM]; "Hà Nội" → [Kho HN1]
- Mỗi chi nhánh là 1 khối, có kho riêng (kho con thuộc chi nhánh — quan hệ cha-con)
- Có option "Tất cả kho của chi nhánh này" cho nhanh
- Nếu chi nhánh chưa có kho → cảnh báo "Chi nhánh X chưa có kho — tạo kho trước"

### Bước 4 — Xác nhận + chế độ
- Chế độ: Bổ sung (thêm, giữ cũ — mặc định) / Thay thế / Gỡ bỏ
- Xem trước tác động: "12 SP × 2 chi nhánh × 3 kho = 72 phân bổ · 5 đã tồn tại (bỏ qua)"
- Nút "Thêm" → toast kết quả

---

## UI
- Dạng **wizard 4 bước** (stepper ngang trên đầu: ① Chọn SP → ② Chi nhánh → ③ Kho → ④ Xác nhận), nút Tiếp/Quay lại
- HOẶC 1 màn cuộn dọc có section đánh số rõ — C14 chọn cách mượt hơn trên tablet, báo rõ
- Glass Wecha (CẤM window.confirm), mobile-friendly (≤860px), mobile-safe CSS (keyframes ≤5)
- Quan hệ chi nhánh→kho: dữ liệu mẫu cha-con rõ (mỗi chi nhánh 1-3 kho)

## KIẾN TRÚC (cho C1/C16 khi code)
- Phân bổ SP gắn tới **KHO** (không chỉ chi nhánh) — kho thuộc chi nhánh. Bảng nối `product_warehouse_map` (product_id × warehouse_id) HOẶC mở rộng bảng tồn kho hiện có.
- Endpoint: `POST /products/bulk-allocate` body `{productIds[], allocations:[{branchId, warehouseIds[]}], mode}`.
- POS lọc SP theo kho của chi nhánh đang bán (gỡ GAP-NL-1).

---

## SAU KHI XONG
QC preview (liệt kê PASS, đặc biệt bước 3 chọn kho) → báo CEO ERP → forward Letri duyệt → giao C1.

— Opus CEO ERP, 30/5/2026
