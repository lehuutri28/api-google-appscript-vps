# Hướng dẫn Wecha ERP — Dành cho Anh Letri (chủ hệ thống)

> Hướng dẫn này viết theo kiểu người bình thường — không có từ kỹ thuật.  
> Đọc từ đầu xuống cuối lần đầu. Sau đó mỗi khi cần, tìm theo mục.

---

## Trước khi bắt đầu — Cần biết 3 điều

**1. Hệ thống có mấy "cửa vào"?**

- Cửa chính: **trang quản lý** (admin) — cho sếp và nhân viên văn phòng
- Cửa quầy: **POS** (màn hình bán hàng) — cho thu ngân đứng quầy
- Cả hai đều ở cùng một địa chỉ web, chỉ khác phần menu

**2. Đăng nhập bằng gì?**

Tài khoản email + mật khẩu. Email và mật khẩu do anh hoặc em tạo cho từng người.

**3. "CSDL" là gì?**

CSDL = "Cơ sở dữ liệu" = giống như "năm tài chính". Mỗi năm em tạo một CSDL mới. Khi đăng nhập, chọn đúng CSDL năm hiện tại.

---

## BƯỚC 1 — Vào hệ thống lần đầu

Trình tự 4 bước bắt buộc khi mới dùng, làm **một lần duy nhất**:

### Bước 1.1 — Tạo CSDL năm

Giống như lấy cuốn sổ mới cho năm nay.

1. Vào menu bên trái → cuộn xuống tìm **"Hệ thống"** → chọn **"CSDL"**
2. Bấm nút **"Tạo CSDL mới"** (góc trên phải)
3. Điền tên: ví dụ `Wecha 2026`
4. Bấm **Lưu**

### Bước 1.2 — Tạo chi nhánh

Hệ thống cần biết công ty có những chi nhánh nào.

1. Menu bên trái → **"Hệ thống"** → **"Chi nhánh"**
2. Bấm **"Thêm chi nhánh"**
3. Điền: tên chi nhánh, địa chỉ, số điện thoại
4. Chọn CSDL vừa tạo ở bước trên
5. Bấm **Lưu**

> 5 chi nhánh hiện có: Cần Thơ, Đà Nẵng, Hà Nội, HCM, Nhà máy NMVAT

### Bước 1.3 — Tạo kho

Mỗi chi nhánh có ít nhất 1 kho. Kho là nơi hàng hoá nằm.

1. Menu bên trái → **"Hệ thống"** → **"Kho"**
2. Bấm **"Tạo kho"**
3. Điền tên kho, chọn chi nhánh, chọn loại kho (bán hàng / nguyên liệu / máy móc)
4. Bấm **Lưu**

### Bước 1.4 — Tạo tài khoản nhân viên

1. Menu bên trái → **"Hệ thống"** → **"Tài khoản NV"**
2. Bấm **"Thêm tài khoản"**
3. Điền: họ tên, email, số điện thoại, mật khẩu
4. Chọn **Vai trò** (quản lý / thu ngân / thủ kho / kế toán…)
5. Chọn **Chi nhánh** nhân viên đó làm việc
6. Bấm **Lưu**

---

## BƯỚC 2 — Nhập hàng vào hệ thống

Sau khi có kho và chi nhánh, cần có hàng hoá.

### Bước 2.1 — Thêm sản phẩm vào danh mục

Giống như "lập danh sách hàng" trước khi cho vào kho.

1. Menu bên trái → **"Vận hành"** → **"Catalog hàng hoá"**
2. Bấm **"Thêm hàng"**
3. Điền tên, đơn vị tính, giá bán, loại hàng (sản phẩm / nguyên liệu / khoá học...)
4. Tick vào ô **"Cho phép bán"** nếu muốn hàng xuất hiện ở quầy POS
5. Bấm **Lưu**

### Bước 2.2 — Nhập hàng vào kho

Sau khi có tên hàng, nhập số lượng thực tế vào kho.

1. Menu bên trái → **"Bán hàng"** → **"Kho & Tồn"** → **"Kho hàng"**
2. Bấm **"Nhập kho"**
3. Chọn hàng, nhập số lượng
4. Bấm **Lưu**

---

## BƯỚC 3 — Bắt đầu bán hàng

Sau khi có hàng trong kho:

1. Menu bên trái → **"Bán hàng"** → **"POS Bán hàng"**
2. Hệ thống mở màn hình POS — chọn loại bán:
   - **Bán hàng thông thường** (trà đóng gói, máy móc...)
   - **Đồ uống tại quầy** (nếu có pha chế)
   - **Khoá học** (nếu có đào tạo)
3. Thu ngân bấm vào sản phẩm → thêm vào giỏ → thu tiền → in hoá đơn

---

## Xem báo cáo hàng ngày

Cuối ngày hoặc khi cần kiểm tra:

1. Menu bên trái → **"Tổng quan"** (dòng đầu tiên)
2. Trang chính hiện: doanh thu hôm nay, đơn hàng, top sản phẩm bán chạy
3. Muốn xem chi tiết hơn → **"Báo cáo"** → **"Báo cáo bán hàng"**

---

## Các việc anh làm thường xuyên

| Việc | Vào đâu | Bấm gì |
|---|---|---|
| Xem doanh thu hôm nay | Menu → Tổng quan | Nhìn vào các ô số |
| Xem đơn hàng mới nhất | Menu → Bán hàng → Đơn hàng → Tất cả đơn | Danh sách đơn mới nhất trên cùng |
| Thêm nhân viên mới | Menu → Hệ thống → Tài khoản NV | Bấm "Thêm tài khoản" |
| Đặt hàng từ nhà cung cấp | Menu → Bán hàng → Kho & Tồn → Đặt hàng NCC | Bấm "Tạo phiếu đặt hàng" |
| Kiểm tra tồn kho | Menu → Bán hàng → Kho & Tồn → Kho hàng | Nhìn cột "Tồn kho" |
| Xem sổ quỹ (thu chi) | Menu → Tài chính → Sổ quỹ | Danh sách thu chi theo ngày |
| Xem danh sách khách hàng | Menu → Khách hàng → Danh sách KH | Tìm tên hoặc số điện thoại |

---

## Lưu ý khi dùng

- Mỗi lần vào hệ thống: **chọn đúng chi nhánh** (góc trên hoặc khi đăng nhập hỏi)
- Khi thấy trang trắng hoặc lỗi: thử **tải lại trang** (F5 trên máy tính)
- Không biết nhân viên nào đang dùng tài khoản gì: vào **Hệ thống → Tài khoản NV** để kiểm tra
- Muốn đổi mật khẩu nhân viên: vào **Hệ thống → Tài khoản NV** → bấm nút sửa cạnh tên nhân viên

---

## Cần giúp đỡ?

- Gặp lỗi lạ: chụp màn hình gửi cho em (CEO Opus) — em sẽ xử lý
- Muốn thêm tính năng mới: nói cho em biết — em giao cho thợ làm
- Hỏi "trang X ở đâu": xem mục danh sách ở trên hoặc nhìn vào menu bên trái
