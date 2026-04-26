# LMS-001 — Quy trình tạo khóa học mới (Passion Link School)

## Tổng quan

- **Mục đích**: Hướng dẫn Admin và Branch Admin thực hiện đầy đủ các bước từ khi ra quyết định mở khóa học mới đến khi khóa học sẵn sàng khai giảng: tạo môn học, tạo khóa học, tạo đợt học, tạo lớp, xếp lịch, ghi danh học viên, thu học phí và checklist khai giảng.
- **Hệ thống**: LMS Khách Hàng (External) — Passion Link School. **Không phải HR Training nội bộ.**
- **Người thực hiện**: Admin hệ thống, Branch Admin (chi nhánh phụ trách khóa học).
- **Thực hiện khi nào**: Trước ngày khai giảng ít nhất 7 ngày làm việc để đủ thời gian xếp lịch, ghi danh và thu học phí.
- **URL chính**: `/admin/customer-lms/courses`
- **Thời gian dự kiến**: 30–60 phút để hoàn thành toàn bộ cấu hình 1 khóa học mới; ghi danh học viên tính riêng.
- **Yêu cầu trước khi bắt đầu**:
  - Đã xác định: tên khóa học, học phí, thời lượng, giảng viên, phòng học, sĩ số tối đa.
  - Đã có danh sách học viên đăng ký (từ CRM / telesale).
  - Tài khoản có role `ADMIN` hoặc `BRANCH_ADMIN`.

> **Lưu ý quan trọng**: LMS Passion Link (external) và HR Training (internal) là hai hệ thống tách biệt hoàn toàn. Học viên Passion Link là khách hàng bên ngoài (dùng entity `learners`), không phải nhân viên Wecha (entity `employees`). Nhầm hệ thống sẽ gây lỗi dữ liệu nghiêm trọng.

---

## Mục lục

1. [Bước 1: Tạo Môn học (Subject) nếu chưa có](#bước-1-tạo-môn-học-subject-nếu-chưa-có)
2. [Bước 2: Tạo Khóa học mới](#bước-2-tạo-khóa-học-mới)
3. [Bước 3: Tạo Đợt học (Cohort)](#bước-3-tạo-đợt-học-cohort)
4. [Bước 4: Tạo Lớp học](#bước-4-tạo-lớp-học)
5. [Bước 5: Xếp lịch học từng buổi](#bước-5-xếp-lịch-học-từng-buổi)
6. [Bước 6: Ghi danh học viên](#bước-6-ghi-danh-học-viên)
7. [Bước 7: Thu học phí](#bước-7-thu-học-phí)
8. [Bước 8: Checklist trước khai giảng](#bước-8-checklist-trước-khai-giảng)

---

## Bước 1: Tạo Môn học (Subject) nếu chưa có

**Mục đích**: Môn học là danh mục gốc phân loại các khóa học — ví dụ Môn "Pha chế Trà sữa" có thể có nhiều khóa học như Cơ bản, Nâng cao, Chuyên sâu. Tạo môn học một lần, dùng cho nhiều khóa học về sau.

**Thao tác**:

1.1. Vào `/admin/customer-lms/subjects` — trang Danh mục Môn học.

1.2. Kiểm tra danh sách hiện có — nếu đã có môn học phù hợp, bỏ qua bước này và sang Bước 2 ngay.

1.3. Nếu chưa có môn học phù hợp, nhấn **+ Tạo môn học mới**.

1.4. Điền thông tin:

| Trường | Gợi ý |
|--------|-------|
| **Tên môn học** | Rõ ràng, đúng tên nghề. Ví dụ: "Pha chế Trà sữa", "Barista Cà phê", "Kinh doanh mở quán F&B", "Làm Kem & Chè" |
| **Mã môn học** | Viết tắt không dấu, chữ hoa. Ví dụ: `TS`, `BAR`, `FNB`, `KEM` |
| **Mô tả ngắn** | 1–2 câu mô tả môn học này dạy gì, dành cho đối tượng nào |
| **Danh mục cha** | Chọn nếu có hệ thống phân cấp (ví dụ: Đồ uống > Trà sữa). Để trống nếu không có |

1.5. Nhấn **Lưu**.

1.6. Ghi lại **Mã môn học** để điền vào Bước 2.

**Verify**: Môn học mới xuất hiện trong danh sách `/admin/customer-lms/subjects`. Có thể search bằng tên hoặc mã.

**Lỗi thường gặp**:
- "Mã môn học đã tồn tại": chọn mã khác (thêm số vào sau, ví dụ `TS2`). Mã phải duy nhất trong toàn hệ thống.
- Không thấy menu Subjects: tài khoản chỉ có role `BRANCH_ADMIN` — tạo môn học yêu cầu role `ADMIN`. Nhờ Admin tạo hoặc yêu cầu cấp thêm quyền.

---

## Bước 2: Tạo Khóa học mới

**Mục đích**: Định nghĩa sản phẩm đào tạo cụ thể — một môn học có thể có nhiều khóa học ở các cấp độ khác nhau. Đây là entity học viên đăng ký mua.

**Thao tác**:

2.1. Vào `/admin/customer-lms/courses` > nhấn **+ Tạo khóa học mới**.

2.2. Điền đầy đủ thông tin:

| Trường | Nội dung | Ghi chú |
|--------|---------|---------|
| **Tên khóa học** | Tên hiển thị ra bên ngoài | Ví dụ: "Pha chế Trà sữa — Cơ bản 1 tháng" |
| **Mã khóa học** | Tự gán hoặc để hệ thống tự sinh | Ví dụ: `KH-TS-CB-2026` |
| **Môn học** | Chọn từ danh sách dropdown | Đây là môn học tạo ở Bước 1 |
| **Thời lượng** | Số buổi học tổng cộng hoặc số giờ | Ví dụ: 20 buổi, hoặc 60 giờ |
| **Học phí** | Số tiền VNĐ, không có dấu phẩy | Ví dụ: `28000000` (28 triệu) |
| **Mô tả khóa học** | Nội dung học, điều kiện đầu vào, đầu ra | Dùng để hiển thị cho học viên và tư vấn viên |
| **Trạng thái** | `Đang mở đăng ký` / `Tạm dừng` / `Ngưng` | Chọn `Đang mở đăng ký` nếu sắp khai giảng |
| **Cấp chứng chỉ** | Có / Không | Nếu Có — học viên hoàn thành sẽ được cấp cert |

2.3. Tải lên **ảnh đại diện khóa học** nếu có (dùng cho brochure và tư vấn).

2.4. Nhấn **Lưu khóa học**.

2.5. Ghi lại **ID hoặc mã khóa học** — dùng ở Bước 3 và 4.

**Verify**: Khóa học xuất hiện trong danh sách `/admin/customer-lms/courses`. Nhấn vào xem chi tiết — tất cả trường đã điền đúng.

**Lỗi thường gặp**:
- Không chọn được Môn học trong dropdown: môn học chưa được tạo hoặc đang `inactive`. Quay lại Bước 1 kiểm tra.
- Điền học phí sai định dạng (ví dụ: "28,000,000" có dấu phẩy): hệ thống không nhận — xóa dấu phẩy, chỉ nhập số nguyên.
- Tạo xong không thấy khóa học trong danh sách: kiểm tra bộ lọc trạng thái — có thể đang lọc theo "Đang hoạt động" nhưng khóa vừa tạo chưa set trạng thái đúng.

---

## Bước 3: Tạo Đợt học (Cohort)

**Mục đích**: Đợt học là phiên chạy cụ thể của một khóa học trong một khoảng thời gian — cùng khóa học có thể chạy nhiều đợt (đợt tháng 4, đợt tháng 5...). Đợt học xác định khung thời gian tổng và chi nhánh tổ chức.

**Thao tác**:

3.1. Vào `/admin/customer-lms/cohorts` (chỉ `ADMIN` có quyền) hoặc vào từ trang chi tiết Khóa học > tab **Đợt học** > nhấn **+ Thêm đợt học**.

3.2. Điền thông tin đợt học:

| Trường | Nội dung |
|--------|---------|
| **Khóa học** | Chọn khóa học vừa tạo ở Bước 2 |
| **Tên đợt học** | Ví dụ: "Đợt tháng 5/2026", "Đợt 3 — Q3/2026" |
| **Ngày bắt đầu** | Ngày khai giảng dự kiến |
| **Ngày kết thúc** | Ngày bế giảng dự kiến |
| **Chi nhánh tổ chức** | Chi nhánh chịu trách nhiệm đợt học này |
| **Sĩ số tối đa** | Tổng số học viên tối đa cho đợt này (không phải từng lớp) |
| **Ghi chú** | Thông tin đặc biệt của đợt: học phí đặc biệt, ưu đãi, điều kiện... |

3.3. Nhấn **Lưu đợt học**.

3.4. Ghi lại ID đợt học để dùng ở Bước 4.

**Verify**: Đợt học xuất hiện trong danh sách, liên kết đúng với khóa học ở Bước 2. Ngày bắt đầu và kết thúc hợp lệ (ngày kết thúc sau ngày bắt đầu).

**Lỗi thường gặp**:
- Menu Cohorts không thấy trong sidebar: role `BRANCH_ADMIN` không có quyền vào trang Cohorts trực tiếp. Vào từ trang chi tiết Khóa học > tab Đợt học thay thế.
- Ngày bắt đầu bị lỗi: kiểm tra định dạng ngày theo hệ thống (DD/MM/YYYY) và chọn qua date picker, không gõ tay.
- Chọn nhầm chi nhánh: đổi lại trước khi lưu — sau khi lưu, sửa chi nhánh cần qua Admin.

---

## Bước 4: Tạo Lớp học

**Mục đích**: Lớp học là đơn vị nhỏ nhất — một đợt học có thể có nhiều lớp song song (sáng/chiều, nhóm A/B). Lớp gắn với giảng viên cụ thể, phòng học cụ thể và sĩ số tối đa riêng.

**Thao tác**:

4.1. Vào `/admin/customer-lms/classes` > nhấn **+ Tạo lớp học mới**.

4.2. Điền thông tin lớp:

| Trường | Nội dung |
|--------|---------|
| **Tên lớp** | Ví dụ: "Trà Sữa CB - Nhóm Sáng - Đợt 5/2026" |
| **Khóa học** | Chọn khóa học từ Bước 2 |
| **Đợt học** | Chọn đợt học từ Bước 3 (dropdown sẽ lọc theo khóa học đã chọn) |
| **Giảng viên** | Chọn từ danh sách GV đã đăng ký trong hệ thống (`/admin/customer-lms/teachers`) |
| **Phòng học** | Chọn phòng đã cấu hình (`/admin/customer-lms/rooms`) |
| **Sĩ số tối đa** | Số học viên tối đa của lớp này |
| **Ca học** | Sáng / Chiều / Tối (để xếp lịch không bị trùng phòng) |

4.3. Kiểm tra giảng viên được chọn không có lịch bận trong thời gian dự kiến (xem Calendar).

4.4. Kiểm tra phòng học không bị đặt trùng lịch.

4.5. Nhấn **Lưu lớp học**.

4.6. Ghi lại ID lớp để dùng ở Bước 5 và 6.

**Verify**: Lớp học xuất hiện trong danh sách `/admin/customer-lms/classes`, liên kết đúng với khóa và đợt học. Giảng viên và phòng học hiển thị đúng.

**Lỗi thường gặp**:
- Giảng viên không xuất hiện trong dropdown: GV chưa được tạo hồ sơ trong `/admin/customer-lms/teachers`. Admin cần tạo trước. Lưu ý: GV trong LMS Khách hàng là entity riêng, không tự đồng bộ từ HR nhân viên.
- Phòng học không có trong danh sách: phòng chưa được tạo trong `/admin/customer-lms/rooms`. Admin tạo phòng học trước rồi quay lại.
- Chọn đợt học nhưng dropdown hiển thị trống: đợt học chưa được liên kết với khóa học này. Kiểm tra lại Bước 3.

---

## Bước 5: Xếp lịch học từng buổi

**Mục đích**: Tạo lịch chi tiết từng buổi học — học viên và giảng viên nhìn vào biết chính xác ngày nào, giờ nào, phòng nào. Đây là cơ sở để điểm danh sau này.

**Thao tác**:

5.1. Vào `/admin/customer-lms/schedule` hoặc vào từ trang chi tiết Lớp học > tab **Lịch học** > nhấn **+ Thêm buổi học**.

5.2. Có 2 cách xếp lịch:

**Cách A — Xếp thủ công từng buổi** (phù hợp lịch không đều):
- Nhấn **+ Thêm buổi** cho từng buổi học.
- Điền: Ngày, Giờ bắt đầu, Giờ kết thúc, Giảng viên (mặc định theo lớp, có thể đổi từng buổi), Phòng học.
- Lặp lại cho đủ số buổi theo thời lượng khóa học.

**Cách B — Tạo lịch lặp (Recurring)** (phù hợp lịch cố định hàng tuần):
- Nhấn **Tạo lịch lặp**.
- Chọn: Ngày trong tuần (ví dụ: Thứ 3 + Thứ 5), Giờ, từ ngày nào đến ngày nào.
- Hệ thống tự sinh tất cả các buổi học theo pattern.
- Xem lại danh sách buổi tự sinh — xóa các buổi trùng ngày lễ nếu cần.

5.3. Với từng buổi, kiểm tra không trùng lịch:
- Phòng học không bị đặt cùng giờ bởi lớp khác.
- Giảng viên không bị xếp 2 lớp cùng giờ.
- Hệ thống có cảnh báo trùng lịch — xem cẩn thận trước khi lưu.

5.4. Nhấn **Lưu lịch** sau khi xếp xong tất cả buổi.

5.5. Vào Calendar (`/admin/customer-lms/calendar`) để xem tổng quan lịch — dễ phát hiện trùng hoặc trống.

**Verify**: Đếm số buổi trong lịch = số buổi theo thời lượng khóa học. Mỗi buổi có đủ: ngày, giờ, GV, phòng. Không có cảnh báo trùng lịch màu đỏ.

**Lỗi thường gặp**:
- Cảnh báo "Phòng đã được đặt vào thời điểm này": chọn phòng khác hoặc đổi giờ buổi học đó.
- Cảnh báo "Giảng viên đang dạy lớp khác cùng giờ": đổi GV cho buổi đó hoặc đổi giờ.
- Tạo lịch lặp nhưng thiếu buổi (do hệ thống bỏ qua ngày cuối tuần): kiểm tra cài đặt pattern có bao gồm đủ các ngày trong tuần không.
- Lịch sinh ra có buổi trùng ngày lễ: xóa thủ công các buổi đó và thêm buổi bù vào ngày khác.

---

## Bước 6: Ghi danh học viên

**Mục đích**: Kết nối học viên đã đăng ký (từ CRM / telesale) với lớp học cụ thể. Không ghi danh = học viên không được vào lớp, không có điểm danh, không có bảng điểm.

**Thao tác**:

6.1. Vào `/admin/customer-lms/enrollments` > nhấn **+ Ghi danh học viên mới** hoặc vào từ trang chi tiết Lớp học > tab **Học viên** > nhấn **+ Thêm học viên**.

6.2. Tìm học viên theo 2 cách:

**Học viên đã có trong hệ thống** (đã từng học hoặc đã được tư vấn viên tạo lead):
- Nhập SĐT hoặc email để tìm kiếm.
- Chọn đúng học viên trong kết quả — kiểm tra tên và SĐT khớp.

**Học viên mới hoàn toàn** (chưa có trong DB):
- Nhấn **+ Tạo học viên mới**.
- Điền: Họ tên, SĐT, Email, Ngày sinh (tùy chọn), Địa chỉ (tùy chọn), Nguồn biết đến (Facebook / Zalo / Giới thiệu...).
- Lưu học viên mới.
- Quay lại màn hình ghi danh và tìm học viên vừa tạo.

6.3. Chọn **Lớp học** để ghi danh vào (lớp đã tạo ở Bước 4).

6.4. Điền ngày ghi danh và ghi chú nếu có (ví dụ: học viên được giảm học phí, có hẹn trả góp...).

6.5. Nhấn **Xác nhận ghi danh**. Học viên xuất hiện trong danh sách lớp.

6.6. Lặp lại 6.1–6.5 cho từng học viên trong danh sách đăng ký. Nếu có nhiều học viên: có thể dùng chức năng **Ghi danh hàng loạt** (import danh sách từ Excel) nếu hệ thống hỗ trợ.

6.7. Sau khi ghi danh, hệ thống tự gửi thông báo Zalo (nếu đã cấu hình Zalo OA) cho học viên về lịch học và thông tin lớp.

**Verify**: Vào trang chi tiết Lớp học > tab Học viên — danh sách hiển thị đúng số học viên đã ghi danh. Tổng số không vượt quá sĩ số tối đa của lớp.

**Lỗi thường gặp**:
- "Lớp đã đầy sĩ số": không thể ghi danh thêm. Hoặc tăng sĩ số tối đa của lớp (Admin thực hiện), hoặc tạo lớp song song mới cho học viên thừa.
- Không tìm thấy học viên dù đã nhập SĐT đúng: kiểm tra có nhập số 0 đầu đúng không. Nếu học viên được nhập bằng SĐT không có 0 đầu thì search không khớp — thử cách tìm khác (tên, email).
- Ghi danh nhầm lớp: vào trang ghi danh của học viên, tìm dòng ghi danh sai, nhấn Xóa ghi danh, sau đó ghi danh lại đúng lớp.

---

## Bước 7: Thu học phí

**Mục đích**: Ghi nhận doanh thu học phí vào hệ thống tài chính — học phí là doanh thu chính của Passion Link, không phải COGS. Phải tạo phiếu thu trước khai giảng hoặc ngay khi thu tiền thực tế.

**Thao tác**:

7.1. Vào trang chi tiết Ghi danh của học viên (từ danh sách lớp hoặc `/admin/customer-lms/enrollments`).

7.2. Tìm dòng ghi danh của học viên cần thu học phí, nhấn **+ Tạo phiếu thu học phí**.

7.3. Điền thông tin phiếu thu:

| Trường | Nội dung |
|--------|---------|
| **Học viên** | Tự điền theo ghi danh đã chọn |
| **Khóa học / Lớp** | Tự điền theo ghi danh |
| **Số tiền thu** | Mặc định là học phí khóa học. Điều chỉnh nếu có ưu đãi hoặc trả góp |
| **Ngày thu** | Ngày thực tế thu tiền |
| **Phương thức** | Tiền mặt / Chuyển khoản / Thẻ |
| **Ghi chú** | Nếu trả góp: ghi "Đợt 1 / 3", số tiền còn lại phải thu |

7.4. Nếu học viên trả góp nhiều đợt: tạo nhiều phiếu thu riêng cho từng đợt, ghi rõ "Đợt X / tổng đợt" trong ghi chú.

7.5. Nhấn **Lưu phiếu thu** — hệ thống ghi nhận doanh thu vào module Finance (C4).

7.6. In hoặc xuất PDF **Biên lai học phí** để giao cho học viên.

7.7. Kiểm tra trong báo cáo tài chính ngày hôm đó có cộng doanh thu học phí vừa thu.

**Verify**: Phiếu thu xuất hiện trong lịch sử ghi danh của học viên với trạng thái `Đã thu`. Báo cáo doanh thu ngày tăng đúng số tiền học phí vừa thu.

**Lỗi thường gặp**:
- Không thấy nút "Tạo phiếu thu": role `BRANCH_ADMIN` chỉ thấy nút này với học viên trong chi nhánh mình. Nếu học viên thuộc chi nhánh khác — báo Admin hệ thống xử lý.
- Điền sai số tiền (ít hơn học phí thực): nếu là ưu đãi — phải được duyệt bởi Manager trước khi điền vào phiếu thu. Không tự giảm học phí không có phê duyệt.
- Phiếu thu tạo xong nhưng không thấy trong báo cáo tài chính: kiểm tra module Finance đã liên thông chưa. Báo IT nếu phiếu thu LMS không đồng bộ sang C4 Finance.

---

## Bước 8: Checklist trước khai giảng

**Mục đích**: Đảm bảo không bỏ sót bước nào trước ngày khai giảng — tránh tình huống đến ngày khai giảng mới phát hiện thiếu giảng viên, phòng học bị đặt nhầm, học viên chưa ghi danh xong.

**Thao tác**:

8.1. Ít nhất **2 ngày trước** khai giảng, thực hiện rà soát toàn bộ theo checklist dưới đây:

**Checklist Học viên**:
- [ ] Danh sách học viên đã ghi danh = danh sách học viên đã đăng ký thực tế (không thiếu, không thừa).
- [ ] Tất cả học viên đã tạo đủ profile (tên, SĐT, email — không để trống email sẽ không gửi được thông báo).
- [ ] Số học viên ghi danh không vượt quá sĩ số tối đa lớp.
- [ ] Học viên đã nhận thông báo lịch khai giảng (Zalo hoặc cuộc gọi xác nhận).

**Checklist Lịch học**:
- [ ] Tất cả buổi học trong đợt đã được xếp lịch đầy đủ (đủ số buổi theo thời lượng khóa).
- [ ] Không có buổi nào bị cảnh báo trùng lịch phòng hoặc trùng lịch GV.
- [ ] Không có buổi học nào trùng ngày lễ quốc gia.

**Checklist Phòng học**:
- [ ] Phòng học đã được xác nhận sẵn sàng (dọn dẹp, đủ bàn ghế, đủ dụng cụ thực hành nếu là khóa thực hành pha chế).
- [ ] Nếu cần nguyên liệu thực hành: đã đặt hàng và có xác nhận giao nguyên liệu trước ngày khai giảng.

**Checklist Giảng viên**:
- [ ] Giảng viên đã xác nhận lịch dạy (gọi điện/Zalo trực tiếp — không chỉ dựa vào hệ thống).
- [ ] Giảng viên có giáo án / tài liệu đã chuẩn bị.

**Checklist Tài chính**:
- [ ] Tất cả học viên đã thu đủ học phí (hoặc có cam kết trả đợt 1 rõ ràng trước khai giảng).
- [ ] Biên lai học phí đã giao cho từng học viên.

8.2. Với mỗi mục chưa hoàn thành: phân công người xử lý và đặt deadline cụ thể (không để "hôm nay làm" chung chung).

8.3. Ngày khai giảng: cử 1 người trực hỗ trợ kỹ thuật tại chỗ (giải quyết lỗi ERP nếu có khi điểm danh buổi đầu).

**Verify**: Tất cả ô checklist đã tick trước giờ khai giảng. Lớp học trên hệ thống ở trạng thái `Đang học` (không phải Nháp hay Tạm dừng).

**Lỗi thường gặp**:
- Phát hiện thiếu giảng viên sát ngày khai giảng: có danh sách GV dự phòng sẵn trong `/admin/customer-lms/teachers`. Liên hệ GV dự phòng ngay, cập nhật lại GV trong lớp học trên hệ thống.
- Học viên không nhận được thông báo Zalo: kiểm tra SĐT học viên có đúng không và Zalo OA đã được cấu hình cho chi nhánh chưa. Liên lạc thủ công bằng cuộc gọi.
- Phòng học bị đặt trùng vào ngày khai giảng: liên hệ Admin hoặc Branch Admin để giải quyết — hoặc đổi phòng, hoặc đổi giờ. Cập nhật lịch học trên hệ thống ngay sau khi giải quyết.
- Học viên chưa thu xong học phí đến ngày khai giảng: theo chính sách từng chi nhánh — thông thường học viên được học buổi đầu và cam kết đóng học phí đợt 1 trong 3 ngày đầu. Branch Admin quyết định từng trường hợp.

---

## Metadata

| Field | Value |
|-------|-------|
| Tác giả | C7 Knowledge (Wecha ERP) |
| Ngày tạo | 2026-04-22 |
| Version | 1.0 |
| Category | sop |
| Permission scope | `ADMIN`, `BRANCH_ADMIN` (chỉ chi nhánh mình) |
| Tags | `lms`, `khoa-hoc`, `passion-link`, `khai-giang`, `hoc-vien`, `lich-hoc`, `hoc-phi` |
| Review tiếp theo | 2026-07-22 |
