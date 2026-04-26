# SALES-001 — Quy trình bán hàng POS tại quầy

## Tổng quan

- **Mục đích**: Hướng dẫn Thu ngân và Nhân viên tư vấn bán hàng thực hiện đúng quy trình từ mở ca đến đóng ca, bao gồm bán hàng, thanh toán, in hóa đơn và xử lý sự cố thường gặp.
- **Người thực hiện**: Cashier (Thu ngân), Consultant (Tư vấn bán hàng), Shift Leader (Trưởng ca).
- **Thực hiện khi nào**: Đầu mỗi ca làm việc (sáng/chiều/tối). URL chính: [https://erp.wecha.vn/pos/materials](https://erp.wecha.vn/pos/materials).
- **Thời gian dự kiến**: Mở ca 2 phút; mỗi giao dịch bán hàng 1–3 phút; đóng ca 5 phút.
- **Yêu cầu trước khi bắt đầu**:
  - Đã đăng nhập ERP bằng tài khoản cá nhân.
  - Biết mình thuộc chi nhánh nào và ca mấy.
  - Máy in hoạt động bình thường (kiểm tra giấy trước ca).

---

## Mục lục

1. [Bước 1: Mở ca — chọn đúng CSDL và Chi nhánh](#bước-1-mở-ca--chọn-đúng-csdl-và-chi-nhánh)
2. [Bước 2: Tìm sản phẩm và thêm vào giỏ hàng](#bước-2-tìm-sản-phẩm-và-thêm-vào-giỏ-hàng)
3. [Bước 3: Điều chỉnh số lượng và xóa sản phẩm](#bước-3-điều-chỉnh-số-lượng-và-xóa-sản-phẩm)
4. [Bước 4: Xác nhận thanh toán — chọn phương thức](#bước-4-xác-nhận-thanh-toán--chọn-phương-thức)
5. [Bước 5: Chọn loại đơn — Bán tại quầy vs Giao hàng](#bước-5-chọn-loại-đơn--bán-tại-quầy-vs-giao-hàng)
6. [Bước 6: In hóa đơn — chọn đúng khổ giấy](#bước-6-in-hóa-đơn--chọn-đúng-khổ-giấy)
7. [Bước 7: Xử lý sự cố trong ca](#bước-7-xử-lý-sự-cố-trong-ca)
8. [Bước 8: Đóng ca và xuất báo cáo doanh thu](#bước-8-đóng-ca-và-xuất-báo-cáo-doanh-thu)

---

## Bước 1: Mở ca — chọn đúng CSDL và Chi nhánh

**Mục đích**: Đảm bảo mọi giao dịch trong ca được ghi vào đúng chi nhánh và đúng năm tài chính. Chọn sai CSDL dẫn đến doanh thu bị ghi nhầm chi nhánh, rất khó đối soát sau.

**Thao tác**:

1.1. Mở trình duyệt, truy cập [https://erp.wecha.vn](https://erp.wecha.vn). Đăng nhập bằng tài khoản cá nhân (email + mật khẩu). Không dùng tài khoản của đồng nghiệp.

1.2. Ngay sau khi đăng nhập, hệ thống yêu cầu chọn **CSDL (Cơ sở dữ liệu)**:
- **TCT**: dùng cho bộ phận Trung tâm / văn phòng chính.
- **HTTM**: dùng cho quầy bán hàng trực tiếp, POS cửa hàng.
- Nếu không chắc: hỏi Trưởng ca hoặc xem bảng phân công ca trên Zalo nhóm chi nhánh.

1.3. Tiếp theo chọn **Chi nhánh** — chọn đúng chi nhánh quầy đang trực (ví dụ: Quận 10, Bình Dương, Cần Thơ).

1.4. Sau khi chọn xong, nhấn **Vào hệ thống** — hệ thống chuyển về Dashboard.

1.5. Điều hướng đến POS: sidebar trái > **Bán hàng** > **POS** hoặc truy cập trực tiếp [https://erp.wecha.vn/pos/materials](https://erp.wecha.vn/pos/materials).

1.6. Kiểm tra header màn hình POS hiển thị đúng tên chi nhánh và kho hàng đang chọn — nếu sai nhấn biểu tượng đổi chi nhánh ở góc trên.

**Verify**: Header POS hiển thị tên chi nhánh đúng. Tab trên POS hiện đủ 3 danh mục: **Nguyên Liệu**, **Đồ Uống**, **Khóa Học** (tùy chi nhánh có thể thiếu tab Khóa Học nếu không kinh doanh LMS).

**Lỗi thường gặp**:
- Không thấy menu POS trong sidebar: tài khoản chưa có role `CASHIER` hoặc `CONSULTANT`. Báo HR Admin để gán role (xem HR-001 Bước 3).
- Chọn nhầm CSDL: phải đăng xuất và đăng nhập lại — không có cách đổi CSDL giữa chừng mà không logout.
- POS hiển thị danh sách sản phẩm trống: đã chọn sai chi nhánh hoặc kho. Đổi lại kho bằng nút đổi kho trên header POS.

---

## Bước 2: Tìm sản phẩm và thêm vào giỏ hàng

**Mục đích**: Chọn đúng sản phẩm khách mua, tránh nhầm mã hàng hay đơn vị tính — đặc biệt với nguyên liệu bán theo gói/kg/thùng.

**Thao tác**:

2.1. Trong màn hình POS, chọn đúng tab sản phẩm:
- **Nguyên Liệu**: nguyên liệu pha chế bán lẻ/sỉ.
- **Đồ Uống**: thức uống pha sẵn bán tại quầy.
- **Khóa Học**: ghi danh học viên mua khóa học.

2.2. **3 cách tìm sản phẩm** (dùng cách nào nhanh nhất):

   a. **Quét barcode**: đặt con trỏ vào ô tìm kiếm, dùng máy quét barcode quét mã vạch trên sản phẩm/bao bì. Sản phẩm tự động thêm vào giỏ với số lượng 1.

   b. **Nhấn vào ảnh sản phẩm**: kéo scroll tìm ảnh sản phẩm trên lưới sản phẩm, nhấn 1 lần để thêm 1 đơn vị vào giỏ.

   c. **Search tên**: nhập tên hoặc mã SKU vào ô tìm kiếm phía trên — danh sách lọc theo thời gian thực. Nhấn vào sản phẩm trong kết quả để thêm vào giỏ.

2.3. Mỗi lần thêm, cột giỏ hàng bên phải cập nhật ngay — kiểm tra nhanh tên sản phẩm và đơn vị tính.

2.4. Nếu khách mua combo hoặc bộ sản phẩm (được giảm giá): nhấn nút **"Bán Bộ"** hoặc tìm combo trong danh mục riêng — hệ thống tự áp dụng giá combo, không cần giảm tay.

**Verify**: Cột giỏ hàng bên phải hiển thị đầy đủ: tên sản phẩm, số lượng, đơn giá, thành tiền. Tổng tiền cuối giỏ phải khớp với phép nhân thủ công bạn tự kiểm tra nhanh.

**Lỗi thường gặp**:
- Barcode quét không nhận: bộ gõ đang ở tiếng Việt, hệ thống bắt ký tự sai. Chuyển bộ gõ sang **tiếng Anh (English)** rồi quét lại.
- Sản phẩm không xuất hiện trong danh sách dù search: sản phẩm đó chưa được kích hoạt `is_active = true` hoặc chưa có trong kho chi nhánh này. Nhắn qua Chatbot nội bộ báo kỹ thuật kiểm tra.
- Thêm nhầm sản phẩm: xem cách xóa ở Bước 3.

---

## Bước 3: Điều chỉnh số lượng và xóa sản phẩm

**Mục đích**: Đảm bảo giỏ hàng chính xác trước khi thanh toán — sai số lượng không thể sửa sau khi đã bấm thanh toán, phải hủy đơn và làm lại.

**Thao tác**:

3.1. **Tăng số lượng**: trong cột giỏ hàng bên phải, nhấn nút `+` bên cạnh sản phẩm cần tăng. Mỗi lần nhấn tăng 1 đơn vị. Hoặc nhấn thẳng vào ô số lượng và gõ số mong muốn.

3.2. **Giảm số lượng**: nhấn nút `-`. Nếu số lượng về 0, sản phẩm sẽ tự xóa khỏi giỏ.

3.3. **Xóa thủ công một sản phẩm**: nhấn biểu tượng thùng rác (trash icon) hoặc nút **X** bên cạnh dòng sản phẩm đó trong giỏ hàng.

3.4. **Xóa toàn bộ giỏ hàng**: nhấn nút **Reset giỏ hàng** (hoặc **Xóa tất cả**) ở cuối cột giỏ. Hệ thống hiện popup xác nhận — nhấn **Đồng ý** để xóa sạch. Dùng khi khách đổi ý hoàn toàn.

3.5. Sau khi chỉnh xong, đọc lại toàn bộ giỏ một lần trước khi tiến hành thanh toán.

**Verify**: Tổng số tiền hiển thị cuối giỏ hàng chính xác. Số lượng từng mặt hàng đúng với những gì khách yêu cầu.

**Lỗi thường gặp**:
- Không thấy nút `+` / `-`: màn hình bị thu nhỏ quá, thiếu không gian hiển thị. Zoom out trình duyệt xuống 90% hoặc 80% để thấy đủ nút.
- Nhập số lượng bằng bàn phím nhưng không nhận: click chuột vào ô số lượng trước rồi mới gõ — trình duyệt cần focus vào ô đó.

---

## Bước 4: Xác nhận thanh toán — chọn phương thức

**Mục đích**: Ghi nhận giao dịch vào hệ thống và kết thúc đơn hàng. Chọn đúng phương thức thanh toán để đối soát cuối ca không bị lệch.

**Thao tác**:

4.1. Sau khi giỏ hàng đã chính xác, nhấn nút **Xác Nhận Thanh Toán** (nút lớn màu xanh lá, thường ở cuối cột giỏ hàng bên phải).

4.2. Modal xác nhận hiện lên. Kiểm tra tổng tiền lần cuối.

4.3. Chọn **Phương thức thanh toán**:

| Phương thức | Khi nào dùng | Thao tác thêm |
|-------------|-------------|---------------|
| **Tiền mặt** | Khách trả tiền mặt | Nhập số tiền khách đưa — hệ thống tự tính tiền thối |
| **Chuyển khoản QR** | Khách quét QR qua app ngân hàng | Hệ thống hiện QR tự động theo chi nhánh; chờ nhận thông báo chuyển khoản thành công |
| **Thẻ quẹt** | Khách dùng thẻ ATM/tín dụng qua máy POS vật lý | Thực hiện quẹt thẻ song song trên máy POS vật lý, sau đó bấm **Xác nhận** trên màn hình ERP |

4.4. Nếu khách thanh toán kết hợp (ví dụ: một phần tiền mặt + một phần chuyển khoản): chọn phương thức chính, ghi số tiền từng phần vào ô ghi chú — không có tính năng split payment tự động ở phiên bản hiện tại.

4.5. Nhấn nút **Thanh Toán [Số tiền] đ** để hoàn tất giao dịch.

4.6. Hệ thống hiện xác nhận "Thanh toán thành công" và tạo mã đơn hàng.

**Verify**: Màn hình hiện thông báo xanh "Thanh toán thành công" kèm mã đơn hàng (ví dụ: `DH-20260422-0045`). Nếu chuyển khoản QR: kiểm tra số dư tài khoản ngân hàng chi nhánh đã cộng tiền chưa trước khi để khách ra về.

**Lỗi thường gặp**:
- Nhấn Thanh Toán nhưng vòng xoay cứ quay mãi (loading không dừng): mất kết nối mạng giữa chừng. Đừng nhấn lại liên tục — F5 trình duyệt, kiểm tra đơn hàng đã tạo chưa trong lịch sử đơn, tránh tạo đơn trùng.
- QR hiện ra nhưng không nhận được tiền sau 5 phút: yêu cầu khách kiểm tra lại ứng dụng ngân hàng, thử chuyển theo số tài khoản thủ công nếu QR lỗi.
- Không chọn được phương thức Thẻ quẹt: tính năng này cần cấu hình máy POS vật lý cho chi nhánh. Nếu chưa cấu hình, báo Branch Admin.

---

## Bước 5: Chọn loại đơn — Bán tại quầy vs Giao hàng

**Mục đích**: Phân loại đơn hàng đúng để hệ thống xử lý phù hợp — đơn giao hàng cần thêm thông tin người nhận, shipper có thể in phiếu giao.

**Thao tác**:

5.1. Trong modal xác nhận thanh toán (Bước 4), tìm phần **Loại đơn hàng**:

5.2. Chọn **"Mua tại quầy"** nếu:
- Khách trực tiếp nhận hàng tại quầy.
- Đây là trường hợp phổ biến nhất (≥80% giao dịch).
- Không cần điền thêm thông tin gì.

5.3. Chọn **"Giao hàng đi xa"** nếu:
- Khách đặt hàng để shipper giao tận nơi.
- Khi chọn, bắt buộc điền thêm:
  - **SĐT người nhận**: số điện thoại để shipper liên hệ.
  - **Địa chỉ giao hàng**: địa chỉ cụ thể.
  - **Ghi chú cho shipper** (tùy chọn): thời gian giao, hướng dẫn đặc biệt.

5.4. Nhấn **Xác nhận** để tiếp tục sang bước thanh toán.

5.5. Đơn giao hàng sau khi thanh toán sẽ xuất hiện trong tab **Đơn chờ giao** — shipper nhận ở đây, không cần báo tay.

**Verify**: Sau khi tạo xong, vào **Lịch sử đơn hàng**, mở đơn vừa tạo — kiểm tra trường "Loại đơn" hiển thị đúng (Tại quầy / Giao hàng). Đơn giao hàng phải có SĐT người nhận.

**Lỗi thường gặp**:
- Chọn "Giao hàng" nhưng quên nhập SĐT: hệ thống không cho lưu, hiện cảnh báo đỏ bên cạnh ô SĐT. Điền số điện thoại trước khi nhấn Xác nhận.
- Tạo nhầm loại đơn (chọn Giao hàng thay vì Tại quầy): nếu đơn chưa thanh toán, quay lại chọn lại. Nếu đã thanh toán, báo Trưởng ca để ghi chú đính chính — không tự sửa vào DB.

---

## Bước 6: In hóa đơn — chọn đúng khổ giấy

**Mục đích**: Cấp bằng chứng giao dịch cho khách và lưu cho ca — sai khổ giấy gây lãng phí giấy hoặc in bị cắt mất thông tin.

**Thao tác**:

6.1. Sau khi thanh toán thành công (Bước 4), màn hình hiện nút **In Hóa Đơn**.

6.2. Nhấn **In Hóa Đơn** — hộp thoại chọn khổ giấy hiện lên.

6.3. Chọn đúng khổ giấy theo máy in của quầy:

| Khổ giấy | Máy in | Dùng khi |
|----------|--------|----------|
| **A5** (148 × 210 mm) | Máy in laser / phun | Giao sỉ, in kèm nhiều thông tin chi tiết, giao hàng xa |
| **80mm** (khổ nhiệt) | Máy in nhiệt tại quầy POS | Bán lẻ tại quầy, đồ uống, giao dịch nhanh |

6.4. Nhấn **In** — trình duyệt mở dialog in hệ thống. Chọn đúng máy in (không chọn "Save as PDF" nhầm).

6.5. Nhấn **Print** để in.

6.6. Bill in ra kèm thông tin: tên sản phẩm, số lượng, đơn giá, tổng tiền, QR CODE ngân hàng chi nhánh (tiện cho đơn giao hàng shipper cầm đi thu tiền).

6.7. Trường hợp khách không cần bill giấy: bỏ qua bước này, đơn hàng vẫn được lưu trong hệ thống.

**Verify**: Bill in ra đầy đủ thông tin: số đơn hàng, ngày giờ, tên sản phẩm, tổng tiền, tên chi nhánh. Không bị cắt xén thông tin.

**Lỗi thường gặp**:
- Vòng xoay loading khi nhấn In Hóa Đơn: hệ thống đang tạo file bill, chờ 5–10 giây. Nếu quá 30 giây vẫn không ra: F5, vào Lịch sử đơn tìm đơn vừa bán, in lại từ đó.
- Bill in ra bị cắt mất nội dung (in 80mm nhưng chọn A5 hoặc ngược lại): hủy lệnh in, chọn lại đúng khổ giấy.
- Máy in không nhận lệnh in từ trình duyệt: kiểm tra cáp USB máy in còn cắm không, driver máy in còn hoạt động không. Thử in 1 trang test từ Windows. Nếu vẫn lỗi báo IT.
- Giấy nhiệt 80mm hết giấy: thay cuộn giấy mới — cuộn giấy dự phòng để trong ngăn kéo quầy.

---

## Bước 7: Xử lý sự cố trong ca

**Mục đích**: Tránh mất dữ liệu đơn hàng và không làm khách chờ lâu khi gặp sự cố kỹ thuật.

**Thao tác theo từng tình huống**:

### 7A — Giỏ hàng tự reset giữa chừng

7A.1. Tình trạng: đang chọn sản phẩm thì giỏ hàng bị xóa sạch không rõ lý do.

7A.2. Nguyên nhân thường gặp: phiên đăng nhập hết hạn, hoặc F5 trình duyệt vô tình.

7A.3. Xử lý: tạo lại giỏ hàng từ đầu. Kiểm tra thanh địa chỉ còn đang ở `/pos/materials` không — nếu bị chuyển về login thì đăng nhập lại và chọn lại CSDL + chi nhánh (Bước 1).

### 7B — Thanh toán lỗi (bấm xong không thấy xác nhận)

7B.1. Không nhấn nút Thanh Toán lần 2 liên tục — có thể tạo ra 2 đơn trùng nhau.

7B.2. Mở tab mới, vào **Lịch sử đơn hàng** tìm theo số tiền và thời gian vừa rồi — kiểm tra đơn đã được tạo chưa.

7B.3. Nếu đơn đã có: thanh toán thành công, chỉ là màn hình xác nhận bị mất. Tiến hành in bill bình thường.

7B.4. Nếu đơn chưa có: quay lại POS, làm lại giỏ hàng và thanh toán từ đầu.

### 7C — Máy in nhiệt không in ra bill

7C.1. Kiểm tra cuộn giấy: kéo cuộn giấy lên, đầu giấy phải có màu sẫm hơn (mặt nhiệt) — nếu cho vào ngược chiều sẽ in ra tờ trắng.

7C.2. Kiểm tra cáp USB kết nối máy in với máy tính.

7C.3. Thử in 1 trang test: nhấn nút Test trên máy in (thường là nút Feed + Power).

7C.4. Nếu vẫn không in được: ghi chú thông tin đơn tay, in lại sau khi sửa máy. Đơn hàng vẫn lưu trong ERP không mất.

7C.5. Báo IT qua Chatbot nội bộ: mô tả lỗi + chi nhánh + mã đơn hàng.

### 7D — Sản phẩm không hiện trong danh sách POS

7D.1. Nhắn vào Chatbot nội bộ ERP: "Sản phẩm [tên] không hiện trong POS chi nhánh [tên]".

7D.2. Bộ phận kỹ thuật xử lý thường trong 15–30 phút giờ làm việc.

7D.3. Trong thời gian chờ: ghi tay đơn hàng, thu tiền mặt trước, cập nhật hệ thống sau khi sản phẩm được kích hoạt.

**Verify**: Sau khi xử lý sự cố, tạo 1 giao dịch test nhỏ (nếu được phép) để xác nhận hệ thống trở lại bình thường.

**Lỗi thường gặp**:
- Sự cố xảy ra giờ cao điểm: ưu tiên phục vụ khách bằng cách ghi tay, không để khách chờ quá 5 phút. Cập nhật hệ thống sau khi xử lý khách xong.

---

## Bước 8: Đóng ca và xuất báo cáo doanh thu

**Mục đích**: Đối soát doanh thu thực tế với hệ thống trước khi bàn giao ca — phát hiện sai lệch ngay trong ca để xử lý kịp thời.

**Thao tác**:

8.1. Trước khi rời quầy, vào **Báo cáo** > **Doanh thu ca** hoặc truy cập `/admin/reports/shift`.

8.2. Lọc theo: Chi nhánh đang trực + Ngày hôm nay + Ca (sáng/chiều/tối) của mình.

8.3. Hệ thống hiển thị:
- Tổng số đơn hàng trong ca.
- Tổng doanh thu (phân theo phương thức: tiền mặt, chuyển khoản, thẻ).
- Danh sách chi tiết từng đơn.

8.4. Đối soát thực tế:
- **Tiền mặt**: đếm tiền trong két, so với số hệ thống.
- **Chuyển khoản**: kiểm tra sao kê ngân hàng chi nhánh, so với tổng chuyển khoản trên báo cáo.
- Nếu lệch: tìm ngay đơn hàng gây lệch trong danh sách, báo Trưởng ca xử lý trước khi bàn giao.

8.5. Nhấn **Xuất báo cáo PDF** hoặc **Xuất Excel** — lưu hoặc gửi vào group ca trực theo quy định chi nhánh.

8.6. Nhấn **Đóng ca** (nếu hệ thống có nút này) hoặc chỉ cần đăng xuất tài khoản sau khi đã xuất báo cáo.

8.7. Bàn giao cho ca sau: tình trạng máy in, tình trạng két tiền, sự cố nào chưa xử lý xong.

**Verify**: Báo cáo ca đã được xuất và lưu. Tiền mặt khớp với hệ thống (chênh lệch ≤ 5,000đ do lẻ). Không còn đơn hàng nào ở trạng thái "Đang xử lý" mà chưa hoàn tất.

**Lỗi thường gặp**:
- Báo cáo hiển thị thiếu đơn hàng: kiểm tra lại bộ lọc ngày và ca — đôi khi ca đêm chạy qua nửa đêm, cần lọc 2 ngày.
- Tiền mặt lệch nhiều (>50,000đ): không tự cân bằng bằng cách thêm/bớt tiền trong két — báo ngay Trưởng ca và ghi biên bản để xử lý đúng quy trình tài chính.
- Không xuất được báo cáo PDF: thử xuất Excel thay thế, gửi file Excel vào nhóm ca trực.

---

## Metadata

| Field | Value |
|-------|-------|
| Tác giả | C7 Knowledge (Wecha ERP) |
| Ngày tạo | 2026-04-22 |
| Version | 1.0 |
| Category | sop |
| Permission scope | `CASHIER`, `CONSULTANT`, `BRANCH_ADMIN`, `ADMIN` |
| Tags | `pos`, `ban-hang`, `thanh-toan`, `hoa-don`, `thu-ngan`, `ca-ban-hang` |
| Review tiếp theo | 2026-07-22 |
