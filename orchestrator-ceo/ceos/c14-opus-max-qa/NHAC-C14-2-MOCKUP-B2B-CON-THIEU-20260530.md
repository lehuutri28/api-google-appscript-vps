# NHAC C14 — Vẽ 2 mockup A + B (hệ Bán Nguyên Liệu B2B)

**Ngày:** 2026-05-30 | **Từ:** Opus CEO ERP | **Cho:** C14 Opus MAX
**Cơ sở:** chính C14 audit `AUDIT-LIVE-HE-BAN-NGUYEN-LIEU-20260530.md` (mục "MOCKUP CẦN VẼ").
**Brand:** Glass Wecha (matcha #4CAF50 + tea gold #D4A373 + Be Vietnam Pro), React+Babel CDN standalone, QC preview như mọi lần.

> ✅ XÁC NHẬN: chỉ vẽ 2 mockup A + B dưới đây. Các màn "đã tốt" (POS nguyên liệu, thêm KH, sửa SP) KHÔNG vẽ lại. GAP lỗi logic (NL-1 lọc kho, NL-3 badge đếm) = C1 sửa BE, KHÔNG cần mockup.

---

## Mockup A — Phân bổ sản phẩm → chi nhánh/kho (hàng loạt)
**Giải:** GAP-NL-1 + GAP-NL-4 (gán tay 3190 SP từng món là bất khả thi).
Phải có:
- Danh sách SP có chọn nhiều (checkbox + chọn tất cả + lọc theo danh mục/kho)
- Chọn nhiều SP → nút "Phân bổ vào chi nhánh/kho" → popup chọn 1 hay nhiều chi nhánh/kho
- 2 chế độ: "Gán vào kho cụ thể" HOẶC "Để mặc định tất cả kho" (hiện mọi chi nhánh)
- Hiển thị SP nào đang ở kho nào (badge), bỏ gán được
- Glass popup, validate chọn ≥1 SP + ≥1 kho, toast kết quả "đã phân bổ N SP vào M kho"
- Liên kết DB: SP + chi nhánh + kho từ master (KHÔNG hardcode)
- Đặt ở submenu Sản phẩm (cạnh: Tất cả SP · Danh mục · Bảng giá · Bảo hành)

## Mockup B — Gán SP vào Bảng giá sỉ/lẻ + đặt giá
**Giải:** GAP-NL-2 (bảng giá "giá sỉ" đang áp dụng nhưng 0 SP → B2B không có giá sỉ thật).
Phải có:
- Mở 1 bảng giá (vd "giá sỉ") → danh sách SP trong bảng giá đó + giá riêng từng SP
- Nút "Thêm SP vào bảng giá" → chọn nhiều SP (autocomplete master) → nhập giá sỉ riêng
- Cột: SP · giá gốc (lẻ) · giá trong bảng này · % chênh · đơn vị
- Sửa giá inline hoặc popup, validate giá ≥ 0 (giá sỉ ≤ giá lẻ — cảnh báo nếu ngược)
- Thể hiện rõ "bảng giá này áp cho loại khách nào" (Sỉ / Lẻ / Đại lý) + hiệu lực thời gian
- Ghi chú: POS sẽ tự áp giá theo loại khách (B2B=sỉ) — thể hiện luồng áp giá
- Glass popup, mobile-friendly

---

## CHUẨN
- Layout header (logo + CSDL selector + breadcrumb + bell + user) + bảng + popup Glass (CẤM window.confirm)
- Mobile-friendly (bảng→card ≤860px), mobile-safe CSS (keyframes ≤5, backdrop-filter ≤5 chỗ)
- QC tự kiểm qua preview — liệt kê hạng mục PASS
- KHÔNG code production. Output: `MOCKUP-phan-bo-sp-chi-nhanh.html` + `MOCKUP-gan-sp-bang-gia.html`

## SAU KHI XONG
Báo CEO ERP → forward Letri duyệt 2 mockup → giao C1 code (cùng với sửa GAP-NL-1/NL-3 logic).

— Opus CEO ERP, 30/5/2026
