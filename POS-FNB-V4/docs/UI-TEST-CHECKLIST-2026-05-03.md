# UI Test Checklist — 15 Module Wecha POS sau deploy 3/5/2026

**Production**: `https://api.phache.com.vn` ✅ live
**Sheet test**: `api_pos_fnb` của Letri (key `WECHA-2605-V7S8WY-Z5KYLQ`)
**Backend E2E**: 23/23 PASS
**Cách test**: Letri F5 Sheet → menu Wecha POS → click từng tab → tick từng dòng dưới đây

---

## 0️⃣ Pre-test (1 phút)

- [ ] F5 Sheet `api_pos_fnb` (Cmd+R)
- [ ] Menu **Wecha POS @wecha.vn** hiện đầy đủ (KHÔNG còn Phachê.com.vn)
- [ ] Submenu **Hệ thống** chỉ có 3 mục (HRM / ERP / Quản lý license)

---

## 1️⃣ Module 2 — Menu CRUD

Menu Wecha POS → **🍔 Menu & Công thức**

- [ ] List món hiện ra (data từ DB, KHÔNG phải seed Sheet)
- [ ] Click **+ Thêm món** → nhập "Trà sữa Kem Cheese" + giá 35.000 → Lưu → hiện trong list
- [ ] Click ✏️ trên 1 món → đổi giá → Lưu → giá cập nhật
- [ ] Click 🗑️ → xác nhận xoá → món ẩn khỏi list (soft delete)
- [ ] Mở Sheet `Menu` (tab) → thấy row mới có ID UUID

---

## 2️⃣ Module 3 — Tích điểm khách

Menu → **🛒 Mở POS bán hàng**

- [ ] Nhập SĐT `0901234567` → tự lookup (404 OK lần đầu, hiện form thêm)
- [ ] Tạo khách mới với tên — submit → hiện box điểm = 0
- [ ] Tạo 1 đơn nhỏ → checkout → khách tự cộng điểm
- [ ] Mở Sheet `KhachHang` → thấy row khách mới
- [ ] Mở Sheet `LogDiem` → thấy row tích điểm

---

## 3️⃣ Module 4 — Kho NL/BTP + Cảnh báo

Menu → **📦 Quản lý Kho**

- [ ] Tab **Nguyên liệu** → list NL có 5 NVL seed (Trà ô long, Sữa đặc, Trân châu, Đường nâu, Cà phê hạt)
- [ ] Click **+ Thêm NL** → "Trà Ô Long Đài Loan" + đơn vị "kg" + ngưỡng 1 → Lưu
- [ ] Tab **Nhập kho** → form nhập 5kg trà ô long, đơn giá 200k, NCC "Test" → Lưu → tồn cập nhật
- [ ] Tab **Xuất kho** → xuất 1kg, lý do "Hỏng" → tồn giảm
- [ ] Tab **Cảnh báo** → list NL tồn < ngưỡng (ban đầu rỗng, sau khi xuất hết sẽ hiện)
- [ ] Mở Sheet `KhoNguyenLieu` + `NhapKho` + `XuatKho` → thấy data sync

---

## 4️⃣ Module 5 — Thu Chi nhanh + Sổ quỹ

Menu → **💸 Sổ Thu Chi**

- [ ] Form thu/chi: chọn loại "Thu" → danh mục "Bán hàng" → 100.000đ → Lưu
- [ ] Footer "Sổ quỹ hôm nay" cập nhật: Tổng thu / Tổng chi / Còn lại
- [ ] Tab Lịch sử → thấy row vừa thêm
- [ ] Mở Sheet `ThuChi` → thấy row mới

---

## 5️⃣ Module 6 — Khuyến mãi quán

Menu → **🎟️ Khuyến mãi**

- [ ] Click **+ Tạo KM** → "KM Tết 2026" loại "Giảm %" giá trị 10 → Lưu
- [ ] List KM hiện ra
- [ ] Click ✏️ → đổi giá trị 15% → Lưu → cập nhật
- [ ] Click 🚫 → KM đổi trạng thái EXPIRED (soft delete)
- [ ] Mở Sheet `KhuyenMai` → thấy row sync

---

## 6️⃣ Module 7 — Dashboard "Hôm nay"

Menu → **📈 Báo cáo doanh thu**

- [ ] Tab **Hôm nay** → hiện 4 KPI: Doanh thu, Số đơn, Khách mới, Số món bán
- [ ] Tab **Top khách** → list 10 khách chi nhiều nhất (rỗng nếu chưa có đơn)
- [ ] Tab **Doanh thu theo giờ** → biểu đồ 24 cột giờ
- [ ] Trigger 23h hàng ngày → snapshot vào Sheet `BaoCao` (em đã setup, Letri verify ngày mai)

---

## 7️⃣ Module 8 — Báo cáo thuế Excel + Cảnh báo mốc

Menu → **🧮 Tính thuế nhanh** + **⚠️ Cảnh báo ngưỡng thuế**

- [ ] Widget cảnh báo hiện mức hiện tại (xanh "An toàn" nếu DT < 500tr)
- [ ] % đến mốc tiếp theo + ngày còn lại
- [ ] Click **Xuất sổ thuế tháng** → chọn 5/2026 → file Excel download (4 sheet)
- [ ] Mở Excel → verify Sổ doanh thu, Sổ chi phí, Tờ khai, Tổng hợp

---

## 8️⃣ Module 9 — Cảnh báo Zalo OA + Telegram (background)

> KHÔNG có UI test trực tiếp — Letri verify khi nhận tin nhắn Zalo/Telegram thực tế.

- [ ] Cron 8h sáng — quét doanh thu YTD → nếu vượt mốc 500tr → gửi Zalo "Quán đã vượt mốc 500tr/năm"
- [ ] Cron 20h tối — quét NVL tồn thấp → gửi Zalo list NL cần nhập
- [ ] Khi tạo đơn > 500.000đ → gửi Zalo OA realtime "Đơn lớn vừa thanh toán"
- [ ] Mở DB `apipos_canh_bao_log` → audit dedup history

---

## 9️⃣ Module 10 — Nhân viên RBAC

Menu → **🔗 Hệ thống → 🔑 Quản lý license** (em đã port chỗ này, có thể là tab Cài đặt)

- [ ] Form thêm nhân viên: username "thunga01" + password 8 ký tự + tên "Thu Ngân 1" + role "CASHIER" → Lưu
- [ ] List nhân viên hiện ra (chỉ filter theo customer Letri)
- [ ] Click ✏️ → đổi role "MANAGER" → Lưu → cập nhật
- [ ] Click 🗑️ → soft delete (isActive=false)
- [ ] Username trùng → báo lỗi "đã tồn tại"

---

## 🔟 Module 11 — In hoá đơn

Menu → **🛒 Mở POS bán hàng**

- [ ] Tạo đơn → thanh toán → click 🖨️ "In hoá đơn"
- [ ] Hiện dialog HTML thermal 72mm
- [ ] Cmd+P → preview thấy: tên quán, địa chỉ, list món, subtotal, tổng, QR (nếu chưa paid)
- [ ] In thử trên máy in nếu có

---

## 1️⃣1️⃣ Module 12 — CaiDatCN (Cài đặt chi nhánh)

Menu → **⚙️ Cài đặt quán → tab Chi nhánh**

- [ ] Chọn chi nhánh dropdown
- [ ] Form: receipt header / footer / printer type / tax_enabled / point_enabled
- [ ] Lưu → cập nhật DB
- [ ] Sheet `CaiDatCN` sync row

---

## 1️⃣2️⃣ Module 13 — GiaBanCN (giá theo chi nhánh)

Menu → **🍔 Menu** → click món → tab "Giá theo chi nhánh"

- [ ] Override giá cho 1 chi nhánh: "Trà sữa" giá mặc định 30k → tại HCM 28k
- [ ] Lưu → DB ghi `apipos_pos_menu_branch_prices`
- [ ] Khi POS HCM tạo đơn → tự lấy giá 28k
- [ ] Set giá = 0 → xoá override → revert giá gốc

---

## 1️⃣3️⃣ Module 14 — Điều chuyển kho

Menu → **📦 Kho → tab Điều chuyển**

- [ ] Form: từ chi nhánh A → đến chi nhánh B → chọn NVL + số lượng → Lưu
- [ ] Tồn từ chi nhánh A giảm + chi nhánh B tăng
- [ ] Sheet `DieuChuyenKho` + `CTDieuChuyen` sync

---

## 1️⃣4️⃣ Module 15 — Cost recalc cron

> Background — em đã setup cron 30 phút.

- [ ] Mở 1 món có recipe (CongThucMon) → set NVL "Trà ô long 50g, Sữa đặc 30ml"
- [ ] Đợi 30 phút (hoặc trigger manual)
- [ ] Sheet `CostCache` cập nhật giá vốn món
- [ ] Sheet `Menu` cột "cost" hiện giá vốn

---

## 🛡️ Test bảo mật

- [ ] Letri thử gọi API với key sai → 401 "License không hợp lệ"
- [ ] Letri thử tạo nhân viên với username đã tồn tại → 409 "Username đã có"
- [ ] Tạo KM với code đã có → 400
- [ ] Xuất sổ thuế tháng vượt thẩm quyền → 403

---

## 📝 Letri báo lại em

Format: `Module X - "tên nút" - PASS/FAIL: [mô tả lỗi nếu fail]`

Em sẽ fix ngay nếu có lỗi. Khi tất cả PASS → hệ thống **bán cho khách thật**.

---

**Backend live**: `https://api.phache.com.vn`
**Sheet test**: api_pos_fnb của Letri
**Apps Script**: đã clasp push (verify ở Apps Script editor → 27 file)
