# INV-001 — Quy trình nhập kho nguyên liệu

## Tổng quan

- **Mục đích**: Hướng dẫn Thủ kho và Kế toán kho thực hiện đúng trình tự khi nhận hàng từ nhà cung cấp: kiểm tra thực tế hàng nhận → tạo phiếu nhập trong hệ thống → xác nhận để kho cộng tồn → xử lý các trường hợp bất thường (hàng thiếu, hàng hỏng, cần chuyển kho cấp tốc).
- **Người thực hiện**: Thủ kho (Warehouse Staff), Kế toán kho (Accountant), Branch Admin.
- **Thực hiện khi nào**: Mỗi khi nhận hàng từ nhà cung cấp (NCC) hoặc khi cần điều phối hàng giữa các chi nhánh.
- **Thời gian dự kiến**: 10–20 phút cho 1 phiếu nhập thông thường (tùy số lượng mặt hàng).
- **URL chính**: `/admin/warehouse/receipts`
- **Áp dụng cho**: Môi trường HTTM (Hệ Thống Thương Mại) và NMSX (Nhà Máy Sản Xuất).
- **Yêu cầu trước khi bắt đầu**:
  - Có hóa đơn / phiếu giao hàng từ nhà cung cấp.
  - Đã kiểm đếm hàng thực tế trước khi vào hệ thống.
  - Tài khoản có role `WAREHOUSE_STAFF` hoặc `ACCOUNTANT`.

---

## Mục lục

1. [Bước 1: Chọn đúng CSDL, Chi nhánh và Kho đích](#bước-1-chọn-đúng-csdl-chi-nhánh-và-kho-đích)
2. [Bước 2: Tạo phiếu nhập kho mới](#bước-2-tạo-phiếu-nhập-kho-mới)
3. [Bước 3: Thêm mặt hàng vào phiếu](#bước-3-thêm-mặt-hàng-vào-phiếu)
4. [Bước 4: Kiểm tra tổng tiền so với hóa đơn NCC](#bước-4-kiểm-tra-tổng-tiền-so-với-hóa-đơn-ncc)
5. [Bước 5: Lưu nháp hoặc Xác nhận phiếu](#bước-5-lưu-nháp-hoặc-xác-nhận-phiếu)
6. [Bước 6: Xử lý trường hợp hàng bị thiếu hoặc hỏng](#bước-6-xử-lý-trường-hợp-hàng-bị-thiếu-hoặc-hỏng)
7. [Bước 7: Chuyển kho cấp tốc khi chi nhánh báo thiếu](#bước-7-chuyển-kho-cấp-tốc-khi-chi-nhánh-báo-thiếu)
8. [Bước 8: Verify tồn kho sau khi nhập](#bước-8-verify-tồn-kho-sau-khi-nhập)

---

## Bước 1: Chọn đúng CSDL, Chi nhánh và Kho đích

**Mục đích**: Đây là bước quan trọng nhất — chọn sai CSDL hoặc kho sẽ ghi tồn nhầm chi nhánh, rất khó đối soát sau. Mọi thao tác sau đều phụ thuộc vào lựa chọn ở bước này.

**Thao tác**:

1.1. Đăng nhập ERP tại [https://erp.wecha.vn](https://erp.wecha.vn) bằng tài khoản cá nhân.

1.2. Màn hình đầu tiên yêu cầu chọn **CSDL (Cơ sở dữ liệu)**:
- **HTTM**: Hệ Thống Thương Mại — dùng cho kho nguyên liệu bán hàng, kho quầy bar.
- **TCT**: Trung Tâm — dùng cho kho trung tâm tổng, kho nhà máy sản xuất (NMSX).
- Nếu không chắc: hỏi Quản lý kho hoặc xem phân công trong nhóm Zalo chi nhánh.

1.3. Tiếp theo chọn **Chi nhánh** — chọn đúng chi nhánh có kho đang tiếp nhận hàng.

1.4. Vào `/admin/warehouse/receipts` — trang Phiếu Nhập Kho.

1.5. Trước khi tạo phiếu, kiểm tra lại trên header hệ thống: **CSDL** và **Chi nhánh** đang hiển thị phải đúng với kho tiếp nhận hàng thực tế.

1.6. Nếu thấy sai: đăng xuất → đăng nhập lại → chọn lại đúng từ đầu (không có cách đổi CSDL/Chi nhánh giữa chừng).

**Verify**: Header trang web hiển thị tên chi nhánh đúng. Danh sách phiếu nhập kho đang hiển thị là phiếu của chi nhánh đó (kiểm tra bằng cách tìm phiếu gần nhất xem khớp không).

**Lỗi thường gặp**:
- Không thấy menu Kho trong sidebar: tài khoản thiếu role `WAREHOUSE_STAFF` hoặc `ACCOUNTANT`. Báo HR Admin để gán quyền (HR-001 Bước 3).
- Trang hiển thị phiếu của chi nhánh khác: đã chọn nhầm chi nhánh lúc đăng nhập. Đăng xuất và chọn lại.

---

## Bước 2: Tạo phiếu nhập kho mới

**Mục đích**: Khởi tạo phiếu nhập — mã phiếu tự sinh để có thể truy xuất và đối soát sau này.

**Thao tác**:

2.1. Trong trang `/admin/warehouse/receipts`, nhấn nút **+ Tạo phiếu nhập** (hoặc **+ Thêm mới**, góc trên bên phải).

2.2. Hệ thống tự sinh **Mã Phiếu** theo định dạng: `PN-YYYYMMDD-XXXX` (ví dụ: `PN-20260422-0015`). Ghi lại mã này vào hóa đơn giấy của NCC để tiện đối chiếu.

2.3. Điền thông tin phiếu:

| Trường | Cách điền |
|--------|-----------|
| **Ngày nhập kho** | Mặc định là hôm nay — điều chỉnh nếu hàng thực nhận khác ngày (ví dụ: nhận cuối ngày hôm qua, sáng nay mới nhập) |
| **Nhà cung cấp (NCC)** | Tìm kiếm theo tên hoặc mã NCC trong danh sách dropdown. Nếu NCC chưa có trong hệ thống: báo kế toán tạo mới NCC trước |
| **Kho đích** | Chọn kho sẽ nhận hàng (ví dụ: "Kho Nguyên Liệu Quận 10", "Kho Bar Bình Dương"). **Kho nguồn để trống** — hàng từ NCC không có kho nguồn |
| **Số hóa đơn NCC** | Ghi số hóa đơn / phiếu giao hàng của NCC để đối soát kế toán |
| **Ghi chú** | Tùy chọn — ghi tên xe giao hàng, tên tài xế, thời gian nhận thực tế nếu cần |

2.4. Nhấn **Tiếp theo** hoặc **Lưu header** (tùy giao diện phiên bản hiện tại) để chuyển sang bước nhập danh sách mặt hàng.

**Verify**: Phiếu mới xuất hiện trong danh sách với trạng thái **Nháp** (Draft) và mã phiếu đã được gán. Thông tin NCC và Kho đích hiển thị đúng.

**Lỗi thường gặp**:
- Không tìm thấy NCC trong dropdown: NCC chưa được tạo trong danh mục. Yêu cầu kế toán vào `/admin/suppliers` tạo NCC mới trước, sau đó quay lại tạo phiếu.
- Không thấy kho mình cần trong danh sách Kho đích: kho chưa được tạo hoặc chưa gắn với chi nhánh đang chọn. Báo Admin hệ thống.
- Quên điền số hóa đơn NCC: có thể bổ sung sau bằng cách mở phiếu nháp và chỉnh sửa.

---

## Bước 3: Thêm mặt hàng vào phiếu

**Mục đích**: Ghi nhận từng mặt hàng nhận được từ NCC — số lượng và giá nhập phải khớp với hóa đơn NCC và hàng thực tế đếm được.

**Thao tác**:

3.1. Trong phiếu vừa tạo (trạng thái Nháp), tìm khu vực **Danh sách mặt hàng** phía dưới.

3.2. Nhấn **+ Thêm mặt hàng** hoặc **+ Thêm dòng**.

3.3. Tìm sản phẩm theo một trong 2 cách:
- **Nhập SKU** vào ô Mã SKU — sản phẩm tự động điền tên, đơn vị tính.
- **Search tên sản phẩm** bằng ô tìm kiếm — chọn sản phẩm đúng trong danh sách gợi ý.

3.4. Sau khi chọn sản phẩm, điền 2 trường quan trọng:
- **Số lượng**: số lượng thực tế đã đếm khi nhận hàng (không phải số lượng trên đơn đặt hàng nếu khác).
- **Giá nhập**: giá trên hóa đơn NCC, tính theo đơn vị nhỏ nhất của sản phẩm (ví dụ: 1 kg, 1 chai, 1 thùng).

3.5. Cột **Thành tiền** tự tính: `Số lượng × Giá nhập`.

3.6. Lặp lại 3.2–3.5 cho từng mặt hàng trong lô hàng nhận.

3.7. Nếu hàng có **Hạn sử dụng (HSD)**: điền vào trường HSD nếu có — hệ thống có thể cảnh báo khi tồn gần hết hạn.

3.8. Sau khi nhập đủ tất cả mặt hàng, kiểm tra lại toàn bộ danh sách trước khi sang Bước 4.

**Verify**: Đếm số dòng mặt hàng trong phiếu phải bằng số loại mặt hàng thực tế nhận. Mỗi dòng có số lượng và giá đúng, thành tiền tính chính xác.

**Lỗi thường gặp**:
- Không tìm thấy SKU: sản phẩm chưa có trong danh mục hoặc `is_active = false`. Báo kỹ thuật qua Chatbot nội bộ để kích hoạt hoặc tạo SKU mới.
- Nhập sai đơn vị tính (gõ số lượng theo gói nhưng đơn vị hệ thống là kg): kiểm tra trường "Đơn vị tính" bên cạnh SKU. Nếu sai, cần kỹ thuật sửa đơn vị trong danh mục sản phẩm.
- Thêm nhầm dòng mặt hàng: nhấn biểu tượng **X** ở cuối dòng để xóa dòng đó — chỉ làm được khi phiếu còn ở trạng thái Nháp.

---

## Bước 4: Kiểm tra tổng tiền so với hóa đơn NCC

**Mục đích**: Đảm bảo không nhập sai giá hoặc số lượng trước khi xác nhận — sau khi xác nhận phiếu, việc sửa lại rất phức tạp và cần qua Manager duyệt.

**Thao tác**:

4.1. Cuối trang phiếu nhập, hệ thống hiển thị **Tổng tiền** (tổng thành tiền của tất cả mặt hàng trong phiếu).

4.2. So sánh với **Tổng tiền trên hóa đơn giấy của NCC**:

| Kết quả so sánh | Hành động |
|----------------|-----------|
| **Khớp nhau** | Tiếp tục sang Bước 5 |
| **Hệ thống thấp hơn hóa đơn NCC** | Kiểm tra lại từng dòng: có mặt hàng bị thiếu không? Số lượng đúng chưa? Giá đúng chưa? |
| **Hệ thống cao hơn hóa đơn NCC** | Kiểm tra lại: có nhập nhầm dòng thừa không? Giá nhập sai không? |

4.3. Nếu lệch nhỏ do làm tròn đơn vị (ví dụ: chênh ≤ 1,000đ trên đơn hàng >5 triệu): chấp nhận được — ghi chú lý do vào trường Ghi chú phiếu.

4.4. Nếu lệch lớn: dừng lại, không xác nhận phiếu. Gọi cho NCC hoặc kiểm tra lại hàng vật lý trước.

4.5. Nếu NCC có **chiết khấu thương mại** hoặc **phụ phí vận chuyển** trên hóa đơn: ghi vào trường Ghi chú — kế toán sẽ xử lý bút toán riêng.

**Verify**: Tổng tiền trên phiếu ERP chênh lệch so với hóa đơn NCC không quá 1%. Nếu chênh lệch đã giải thích được và được ghi chú rõ, tiếp tục xác nhận.

**Lỗi thường gặp**:
- Không nhớ giá nhập từng mặt hàng: xem giá trên hóa đơn giấy NCC theo từng dòng mặt hàng, đối chiếu với từng dòng trong phiếu ERP.
- Hóa đơn NCC tính cả VAT nhưng hệ thống chưa cộng: kiểm tra xem phiếu ERP có trường Thuế VAT không. Nếu giá nhập vào là giá chưa VAT thì tổng sẽ thấp hơn hóa đơn NCC. Điều chỉnh cột Giá nhập sang giá có VAT, hoặc báo kế toán xử lý bút toán thuế riêng.

---

## Bước 5: Lưu nháp hoặc Xác nhận phiếu

**Mục đích**: Phân biệt rõ 2 trạng thái: Nháp (chưa ảnh hưởng tồn kho) và Đã xác nhận (kho cộng tồn ngay lập tức). Không xác nhận nhầm khi chưa kiểm tra xong.

**Thao tác**:

5.1. Chọn một trong 2 hành động:

**Lưu nháp** — dùng khi:
- Đang nhập dở, cần xác minh thêm thông tin.
- Hàng đã về nhưng Manager chưa duyệt để nhập tồn.
- Nhập giờ nhưng kế toán sẽ kiểm tra lại giá sau.

Thao tác: nhấn nút **Lưu nháp** — phiếu lưu với trạng thái `Nháp`, tồn kho **chưa thay đổi**. Có thể mở lại và chỉnh sửa bất cứ lúc nào.

**Xác nhận phiếu** — dùng khi:
- Hàng đã nhận đầy đủ, giá và số lượng đã kiểm tra khớp.
- Sẵn sàng để tồn kho được cập nhật ngay.

Thao tác: nhấn nút **Xác nhận** (hoặc **Duyệt**) — hệ thống hiện hộp thoại xác nhận lần cuối. Nhấn **Đồng ý** → trạng thái phiếu đổi thành `Đã xác nhận`, tồn kho kho đích **cộng ngay lập tức**.

5.2. Sau khi xác nhận, phiếu **không thể chỉnh sửa trực tiếp**. Nếu phát hiện sai sau khi xác nhận:
- Báo Quản lý kho hoặc Kế toán.
- Cần tạo phiếu điều chỉnh (phiếu xuất kho bù trừ) — không tự ý xóa phiếu đã xác nhận.

**Verify**: Phiếu hiển thị trạng thái `Đã xác nhận` và không còn nút chỉnh sửa. Tồn kho được cập nhật — kiểm tra tại Bước 8.

**Lỗi thường gặp**:
- Nhấn Xác nhận nhầm khi chưa xong: báo ngay Quản lý kho và kế toán để tạo phiếu điều chỉnh. Không tự sửa DB.
- Nút Xác nhận bị xám không nhấn được: phiếu đang thiếu thông tin bắt buộc (thường là Kho đích hoặc chưa có dòng mặt hàng nào). Điền đủ thông tin rồi thử lại.
- Phiếu nháp bị mất sau khi đăng xuất: không mất — đăng nhập lại, vào `/admin/warehouse/receipts`, lọc theo trạng thái "Nháp" để tìm lại.

---

## Bước 6: Xử lý trường hợp hàng bị thiếu hoặc hỏng

**Mục đích**: Ghi nhận đúng số lượng thực tế nhận được và lưu bằng chứng cho việc khiếu nại NCC sau — không nhập số lượng theo đơn đặt hàng nếu thực nhận ít hơn.

**Thao tác**:

6.1. Khi kiểm tra hàng nhận thực tế phát hiện bất thường:

**Trường hợp hàng thiếu** (NCC giao thiếu số lượng):
- Nhập **số lượng thực tế nhận được** vào phiếu (không phải số lượng đặt hàng).
- Ghi vào trường **Ghi chú** của dòng mặt hàng đó: `"Đặt 50 thùng, thực nhận 45 thùng. Thiếu 5 thùng. NCC xác nhận giao bù ngày [dd/mm/yyyy]."`.
- Ghi vào trường **Ghi chú phiếu** tổng thể: `"Phiếu này thiếu hàng từ NCC [tên NCC], đã thông báo NCC ngày [dd/mm/yyyy]."`.

**Trường hợp hàng hỏng / kém chất lượng**:
- Nhập số lượng hàng **còn sử dụng được** vào phiếu.
- Hàng hỏng: chụp ảnh, báo cáo bằng văn bản gửi NCC.
- Ghi chú vào phiếu: `"Nhận 50 thùng, 3 thùng bị vỡ không sử dụng được. Đã chụp ảnh báo NCC. Nhập tồn 47 thùng."`.

**Trường hợp hàng thừa** (NCC giao thừa):
- Nhập đúng số lượng thực nhận (kể cả phần thừa) nếu đã đồng ý nhận.
- Ghi chú rõ để kế toán xử lý đúng phần tiền phát sinh.
- Nếu không nhận phần thừa: trả lại ngay, nhập đúng số lượng đặt.

6.2. Liên hệ NCC để xác nhận bằng văn bản (tin nhắn Zalo/email đều được) về phần thiếu/hỏng.

6.3. Lưu ảnh chụp hàng hỏng và xác nhận của NCC vào nhóm Zalo chi nhánh để lưu bằng chứng.

**Verify**: Phiếu nhập ghi đúng số lượng thực nhận. Trường Ghi chú có đủ thông tin về bất thường. Báo cáo bất thường đã được gửi lên Quản lý và NCC.

**Lỗi thường gặp**:
- Nhập số lượng theo đơn đặt hàng thay vì thực nhận: dẫn đến tồn ảo trên hệ thống, kiểm kê sẽ lệch. Luôn nhập số lượng thực tế đếm được.
- Quên ghi chú vào phiếu: không có bằng chứng để khiếu nại NCC sau này. Ghi chú ngay tại chỗ khi phát hiện.

---

## Bước 7: Chuyển kho cấp tốc khi chi nhánh báo thiếu

**Mục đích**: Điều phối hàng giữa các kho trong cùng doanh nghiệp khi một chi nhánh thiếu hàng đột xuất — cần xử lý nhanh, không phải đặt hàng NCC chờ 1–2 ngày.

**Thao tác**:

7.1. Nhận được yêu cầu thiếu hàng từ chi nhánh khác (qua Zalo hoặc Chatbot nội bộ).

7.2. Xác nhận kho của chi nhánh mình có đủ hàng để chuyển: vào **Báo cáo** > **Tồn kho** > lọc theo mặt hàng cần chuyển.

7.3. Nếu đủ tồn để chuyển, vào `/admin/warehouse/transfers` hoặc menu **Kho** > **Chuyển kho** > nhấn **+ Lập phiếu chuyển**.

7.4. Điền thông tin phiếu chuyển:

| Trường | Nội dung |
|--------|---------|
| **Kho xuất (Kho nguồn)** | Kho của chi nhánh mình (nơi có hàng) |
| **Kho nhận (Kho đích)** | Kho của chi nhánh đang thiếu hàng |
| **Mặt hàng + Số lượng** | Nhập SKU và số lượng cần chuyển |
| **Ghi chú** | "Chuyển khẩn theo yêu cầu [tên chi nhánh] ngày [dd/mm/yyyy]" |

7.5. Kiểm tra lại phiếu chuyển, đặc biệt Kho xuất và Kho nhận — chuyển nhầm chiều rất khó hoàn tác.

7.6. Nhấn **Approve** (Duyệt phiếu chuyển):
- Tồn kho kho xuất **bị trừ ngay lập tức**.
- Tồn kho kho nhận **được cộng ngay lập tức**.
- Không cần chờ hàng vật lý đến nơi — cập nhật hệ thống trước, hàng đi theo sau.

7.7. Báo cho chi nhánh nhận biết đã Approve, thông báo thời gian shipper/xe giao hàng sẽ đến.

**Verify**: Mở báo cáo tồn kho của cả 2 kho — kho xuất đã giảm đúng số lượng, kho nhận đã tăng đúng số lượng. Phiếu chuyển hiển thị trạng thái `Đã duyệt`.

**Lỗi thường gặp**:
- Không thấy kho của chi nhánh kia trong danh sách: chỉ được chuyển kho trong cùng Tenant (cùng CSDL). Không thể chuyển giữa HTTM và TCT. Nếu cần, phải tạo phiếu xuất kho ở HTTM + phiếu nhập kho ở TCT riêng.
- Chuyển nhầm chiều (xuất/nhận ngược): nếu chưa Approve — xóa phiếu và tạo lại. Nếu đã Approve — phải tạo phiếu chuyển ngược lại để cân bằng, báo Quản lý kho xử lý.
- Tồn kho kho xuất không đủ: hệ thống có thể cho phép chuyển âm tồn (tùy cấu hình). Nếu âm tồn — hủy phiếu chuyển ngay, tìm nguồn hàng khác.

---

## Bước 8: Verify tồn kho sau khi nhập

**Mục đích**: Xác nhận hệ thống đã ghi nhận đúng số lượng nhập — đây là bước kiểm soát cuối cùng trước khi đóng phiếu.

**Thao tác**:

8.1. Sau khi xác nhận phiếu nhập (Bước 5), vào **Báo cáo** > **Tồn kho** hoặc `/admin/reports/inventory`.

8.2. Lọc báo cáo theo:
- **Kho**: kho đích vừa nhập hàng vào.
- **Ngày**: hôm nay.
- **Mặt hàng**: tìm từng SKU vừa nhập.

8.3. So sánh tồn kho hiển thị trên báo cáo với:
- Tồn kho trước khi nhập (nếu nhớ hoặc có ghi lại) + Số lượng vừa nhập = Tồn kho hiện tại mới.

8.4. Nếu có chênh lệch: kiểm tra xem phiếu nhập đã ở trạng thái `Đã xác nhận` chưa (không phải Nháp). Báo cáo tồn kho chỉ tính phiếu đã xác nhận.

8.5. In hoặc chụp màn hình báo cáo tồn kho sau nhập — lưu cùng hóa đơn NCC để đối soát tháng.

**Verify**: Tồn kho từng mặt hàng trên báo cáo = Tồn trước + Số lượng vừa nhập. Không có mặt hàng nào bị bỏ sót.

**Lỗi thường gặp**:
- Tồn kho báo cáo không thay đổi dù đã nhập: phiếu còn ở trạng thái Nháp, chưa Xác nhận. Mở lại phiếu và bấm Xác nhận.
- Tồn kho tăng thêm nhưng không đúng mặt hàng: nhập nhầm SKU ở Bước 3. Tạo phiếu xuất kho bù trừ cho SKU nhầm, sau đó tạo phiếu nhập đúng SKU — báo Quản lý kho phê duyệt.
- Báo cáo tồn kho tải chậm hoặc không tải: F5 trang, thử lại sau 1–2 phút. Nếu vẫn lỗi báo IT qua Chatbot.

---

## Metadata

| Field | Value |
|-------|-------|
| Tác giả | C7 Knowledge (Wecha ERP) |
| Ngày tạo | 2026-04-22 |
| Version | 1.0 |
| Category | sop |
| Permission scope | `WAREHOUSE_STAFF`, `ACCOUNTANT`, `BRANCH_ADMIN`, `ADMIN` |
| Tags | `kho`, `nhap-kho`, `nguyen-lieu`, `phieu-nhap`, `ton-kho`, `nha-cung-cap` |
| Review tiếp theo | 2026-07-22 |
