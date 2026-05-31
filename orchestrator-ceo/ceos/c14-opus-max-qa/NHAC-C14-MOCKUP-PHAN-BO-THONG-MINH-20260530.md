# NHAC C14 — Mockup "PHÂN BỔ THÔNG MINH" (gán SP vào nhiều nhóm/danh mục/chi nhánh)

**Ngày:** 2026-05-30 | **Từ:** Opus CEO ERP | **Cho:** C14 Opus MAX
**Yêu cầu gốc (Letri):** "giống phân bổ ngành nghề / phân quyền — 1 thứ được gán nhiều quyền, xem được nhiều thứ. Phân bổ làm sao cho THÔNG MINH."
**Brand:** Glass Wecha (matcha #4CAF50 + tea gold #D4A373 + Be Vietnam Pro), React+Babel CDN standalone, QC preview.

---

## TƯ DUY CỐT LÕI — Letri CHỐT 30/5 (KHÔNG đổi)
| Trục | Quan hệ | Ghi chú |
|---|---|---|
| **NHÓM SP** | **NHIỀU-NHIỀU** | 1 SP thuộc nhiều nhóm: "Khuyến mãi T6" + "Bán chạy" + "Hàng sỉ" (tag linh động). Cần bảng nối |
| **DANH MỤC** | **1 SP = 1 DANH MỤC chính** | Cây phân loại: cà phê / trà / topping / máy móc... 1 SP chỉ 1 danh mục. Gán hàng loạt = ĐỔI danh mục (thay thế, KHÔNG cộng dồn) |
| **CHI NHÁNH/KHO** | **NHIỀU-NHIỀU** | 1 SP bán ở nhiều chi nhánh/kho (đã có mockup A) |

→ Vẽ **1 màn "Phân bổ thông minh" TÁI DÙNG** — 3 tab: **[Nhóm SP] [Danh mục] [Chi nhánh/Kho]**. Tab Nhóm + Chi nhánh = many-to-many (hỏi bổ sung/thay thế/gỡ). Tab Danh mục = gán 1 (hỏi "đổi danh mục?" vì SP đã có danh mục cũ).

---

## LUỒNG BẮT BUỘC (thể hiện trong mockup)
1. **Lọc** SP: ô tìm theo tên/mã + dropdown lọc theo nhóm/danh mục hiện có
2. **Chọn**: checkbox từng SP + "Chọn tất cả (theo bộ lọc)" + hiển thị "đã chọn N SP"
3. Bấm **"Phân bổ vào..."** → popup chọn đối tượng (1 hay nhiều Nhóm/Danh mục/Chi nhánh)
4. **HỎI THÔNG MINH** khi SP đã có sẵn phân bổ:
   - **Tab Nhóm + Chi nhánh** (nhiều-nhiều) → 3 lựa chọn: **Bổ sung** (thêm, giữ cũ — mặc định) · **Thay thế** (xoá cũ gán mới) · **Gỡ bỏ** (bỏ khỏi nhóm đã chọn)
   - **Tab Danh mục** (1 SP = 1 danh mục) → SP đã có danh mục cũ → hỏi: **"Đổi danh mục từ [X] sang [Y]?"** (thay thế, KHÔNG cộng dồn). Cảnh báo nếu SP đang ở danh mục khác.
5. **Xem trước tác động**: "120 SP sẽ thêm nhóm X · 8 SP đã có nhóm này (bỏ qua) · 0 lỗi" → rồi mới Xác nhận
6. Toast kết quả + cập nhật badge nhóm/danh mục trên từng SP

## CHI TIẾT UI
- Mỗi dòng SP hiển thị **các nhãn (chip) nhóm/danh mục/chi nhánh đang có** — bấm X trên chip để gỡ nhanh 1 cái
- Popup chọn đối tượng: search được + chọn nhiều (multi-select chip) + nút "+ Tạo nhóm mới" nhanh
- Phân biệt rõ 3 trục bằng tab: **[Nhóm SP] [Danh mục] [Chi nhánh/Kho]** — cùng cơ chế, khác dữ liệu
- Liên kết DB: SP + nhóm + danh mục + chi nhánh đọc từ master (KHÔNG hardcode)
- Glass popup (CẤM window.confirm), validate chọn ≥1 SP + ≥1 đối tượng, mobile-friendly (bảng→card ≤860px)

## GỘP với mockup A đã có
Mockup `MOCKUP-phan-bo-sp-chi-nhanh.html` (gán chi nhánh) là 1 NHÁNH của màn này → C14 nâng cấp thành màn phân bổ thông minh chung (3 tab), HOẶC vẽ file mới `MOCKUP-phan-bo-thong-minh.html` thay thế. C14 chọn cách gọn hơn, báo rõ.

---

## 🔁 ÁP CHO CẢ KHÁCH HÀNG (Letri chốt 30/5 — cùng pattern)
Màn "Phân bổ thông minh" này dùng cho **2 đối tượng** — chọn đối tượng ở đầu màn (Sản phẩm / Khách hàng):

| Đối tượng | Trục nhiều-nhiều | Trục 1-chính | Trục chi nhánh |
|---|---|---|---|
| **Sản phẩm** | Nhóm SP | Danh mục (1) | Chi nhánh/Kho (nhiều) |
| **Khách hàng** | Nhóm KH / segment (VIP/Thân thiết/Sinh viên...) | **Loại KH (1): Lẻ / Sỉ / Đại lý** | — (KH không gán kho) |

→ Luồng GIỐNG HỆT: lọc theo tên → chọn tất cả → "Phân bổ vào..." → hỏi Bổ sung/Thay thế/Gỡ (nhóm) hoặc "Đổi loại KH [X]→[Y]?" (loại — thay thế).
→ C14 vẽ 1 màn tái dùng (chuyển đối tượng SP↔KH), HOẶC 2 file riêng dùng chung component. C14 chọn cách gọn, báo rõ.

**Kiến trúc KH (cho C11/C1):**
- Nhóm KH = bảng nối nhiều-nhiều `segment_members` (ĐÃ CÓ: product/customer × segment). Cần thêm **bulk**: `POST /segments/bulk-members` body `{segmentIds[], customerIds[], mode:'add'|'replace'|'remove'}` (hiện chỉ có `POST /:id/members` thêm 1 KH/lần).
- Loại KH = cột đơn trên `customers` (1 KH = 1 loại) — gán hàng loạt = UPDATE (thay thế).

## SAU KHI XONG
QC preview (liệt kê PASS) → báo CEO ERP → forward Letri duyệt → giao code:
- **SP:** C1 (BE bulk-assign + bảng nối product_group_map) + C16 (master data nhóm/danh mục)
- **KH:** C11 (BE bulk-members segment + master nhóm KH) + C1 (loại KH trên customers + nút bulk ở list khách hàng)

> Ghi chú kiến trúc cho C1/C16 (theo chốt Letri):
> - **Nhóm SP** = bảng NỐI nhiều-nhiều `product_group_map` (product_id × group_id) + bảng `product_groups`.
> - **Chi nhánh/kho** = bảng nối nhiều-nhiều (đã có pattern).
> - **Danh mục** = GIỮ cột đơn `category_id` trên `products` (1 SP = 1 danh mục) — gán hàng loạt = UPDATE category_id (thay thế). KHÔNG cần bảng nối cho danh mục.
> - Endpoint bulk: `POST /products/bulk-assign` body `{productIds[], target:'group'|'category'|'branch', targetIds[], mode:'add'|'replace'|'remove'}`. Danh mục chỉ nhận mode replace.

— Opus CEO ERP, 30/5/2026
