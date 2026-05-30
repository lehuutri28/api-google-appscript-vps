# AUDIT LIVE — Hệ Bán Nguyên Liệu (B2B sỉ) · erp.wecha.vn

**Ngày:** 30/5/2026 | **C14 Opus MAX** | **Cách:** soi LIVE trên trình duyệt (Letri đăng nhập, C14 thao tác thật) — KHÔNG đọc code.
**Chi nhánh test:** Chi Nhánh HCM · CSDL VUA AN TOÀN 2026.

> Letri chốt: hệ CHƯA chạy thật (không sợ mất data) → ưu tiên **Bán Nguyên Liệu**, chỉ làm **trang chưa có/hỏng**, KHÔNG làm lại trang tốt.

---

## ✅ ĐÃ TỐT — KHÔNG làm lại (verify 🖥 live)

| Mục | Tình trạng |
|---|---|
| **POS Nguyên liệu** (`/pos/materials`, B2B bán sỉ) | Cấu trúc đầy đủ: ô quét barcode/tìm SKU, ~15 tab danh mục (Bột Safe King, Cà Phê Rang Xay, Trà…), giỏ hàng, tìm khách. |
| **POS hub 3 loại bán** (`/pos`) | Tách rõ: Đồ uống (lẻ) · **Nguyên liệu·Dụng cụ·Máy móc (B2B sỉ)** · Khoá học. Đẹp, đúng nghiệp vụ. |
| **Thêm khách hàng mới** (popup POS) | Xuất sắc: auto-fill **Chi nhánh quản lý = HCM**, **tự sinh mã KH**, có **Mã số thuế** (cho B2B), Nguồn/Nhóm KH có nút **[+]** thêm nhanh. Đúng luật 4 vi phạm UX. |
| **Sửa sản phẩm** (`/admin/products/:id`) | Form đầy đủ: SKU, Barcode, Loại=Nguyên liệu, Danh mục (+), VAT (gợi ý 5% cho NL), Giá nhập, Giá bán, HSD, NCC (+). Có tab Vòng đời / Nhà cung cấp / **Kho được dùng** / Lịch sử. |
| **Cấu trúc Bảng giá sỉ/lẻ** | Có khung 2 loại: Bán sỉ + Bán lẻ, quy tắc "giá đặc biệt từng SP" / "giảm % toàn bộ". |

→ **Bán hàng + thêm khách + sửa SP đã tốt** — em KHÔNG vẽ lại các màn này.

---

## 🔴 P0 — CHẶN VẬN HÀNH (phải sửa mới bán được nguyên liệu)

### GAP-NL-1 · Sản phẩm KHÔNG hiện ở chi nhánh cụ thể → POS nguyên liệu 0 SP 🔴
**Hiện tượng (🖥 verify):**
- `/admin/products` chọn **"Chi Nhánh HCM"** → bảng **"Không có sản phẩm"** (rỗng).
- Chọn **"Tất Cả Chi Nhánh"** → **hiện 3190 SP** (3Q Caramel, Công thức…).
- `/pos/materials` tại HCM → **"Không tìm thấy sản phẩm" · 0 SẢN PHẨM** → **không thêm được gì vào giỏ → không bán được**.

**Gốc rễ (🖥 verify):** Mở 1 SP → tab **"Kho được dùng"** ghi *"Chưa gán kho — mặc định cho phép tất cả kho"*. Tức SP để mặc định = bán mọi kho. NHƯNG bộ lọc chi nhánh **loại** các SP "mặc định tất cả" ra → ở từng chi nhánh thấy rỗng.

**C1 sửa:** logic lọc theo chi nhánh/kho phải **bao gồm SP "mặc định tất cả kho"** (không gán kho = hiện ở MỌI chi nhánh). Đây là **lỗi BE/query**, không phải thiếu UI. Sửa xong → 3190 SP hiện ở HCM + POS nguyên liệu có hàng để bán.

### GAP-NL-2 · Bảng giá có nhưng RỖNG + POS không áp 🔴
**Hiện tượng (🖥):** `/admin/pricelists` có 2 bảng:
- **"giá sỉ"** · Bán sỉ · *Đang áp dụng* · **SỐ SP = 0**
- **"Bảng giá bán lẻ"** · Bán lẻ · giảm 2% · *Nháp* · hết hạn 15→16/5 · **SỐ SP = 0**

→ Giá sỉ "đang áp dụng" cho **0 sản phẩm** = B2B không có giá sỉ thật. + (audit code) POS Materials lấy `sellingPrice` gốc, **không áp bảng giá**.

**C1 sửa + cần MOCKUP:** (a) UI **gán SP vào bảng giá** + đặt giá sỉ riêng từng SP; (b) POS **tự áp giá sỉ/lẻ theo loại khách** (B2B = sỉ).

---

## 🟠 P1 — Quan trọng

| # | Gap | Verify |
|---|---|---|
| GAP-NL-3 | Badge đếm **"Tất cả (3190)"** KHÔNG đổi theo chi nhánh (luôn 3190) trong khi bảng rỗng → **gây hiểu lầm** "có 3190 SP" nhưng không thấy gì | 🖥 |
| GAP-NL-4 | KHÔNG có menu/công cụ **"Phân bổ SP → chi nhánh/kho hàng loạt"** (submenu Sản phẩm chỉ có: Tất cả SP · Danh mục · Bảng giá · Bảo hành). Gán tay từng SP cho 3190 món = bất khả thi | 🖥 |
| GAP-NL-5 | (audit code) POS Thanh toán chưa wire thật · breadcrumb thiếu vài trang · `type=date` | 📖 |

---

## 🎨 MOCKUP CẦN VẼ (chức năng THIẾU — giao C1)

| # | Mockup | Giải quyết |
|---|---|---|
| **A** | **Phân bổ sản phẩm → chi nhánh/kho (hàng loạt)** — chọn nhiều SP → gán vào chi nhánh/kho để hiện ở POS | GAP-NL-1, NL-4 |
| **B** | **Gán SP vào Bảng giá sỉ/lẻ + đặt giá** — bảng giá hiện 0 SP → thêm SP + giá sỉ riêng + POS áp đúng theo loại KH | GAP-NL-2 |
| (đã có) | 5 mockup POS Bán hàng (checkout/combo/đơn hàng/thêm SP/flow) — commit `448a38d` | GAP-NL-5 phần POS |

> Các gap LỖI LOGIC (NL-1 lọc kho, NL-3 badge đếm) → C1 sửa BE/query, **không cần mockup**.

---

## ⏭️ ĐỀ NGHỊ CEO ERP điều phối
1. **C1 sửa GAP-NL-1 NGAY** (lỗi lọc kho) — đây là chặn lớn nhất, sửa xong nguyên liệu mới bán được.
2. C14 vẽ **mockup A + B** (phân bổ chi nhánh + bảng giá) → Letri duyệt → C1 code.
3. Sau khi NL-1 fix + có SP ở POS → C8 test lại full luồng bán nguyên liệu thật.

— C14 Opus MAX · soi live để vẽ đúng. Soi sâu QA từng nút vẫn là C8.
