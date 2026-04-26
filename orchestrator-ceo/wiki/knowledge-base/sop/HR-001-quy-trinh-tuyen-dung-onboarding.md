# HR-001 — Quy trình tuyển dụng & onboarding nhân viên mới

## Tổng quan

- **Mục đích**: Hướng dẫn HR Admin và Manager thực hiện đúng trình tự từ khi có quyết định tuyển đến khi nhân viên mới bắt đầu làm việc đầy đủ: tạo hồ sơ, cấp tài khoản, phân quyền, kích hoạt chấm công, ghi danh đào tạo, giao việc tuần 1.
- **Người thực hiện**: HR Admin, Branch Admin, Manager trực tiếp.
- **Thực hiện khi nào**: Sau khi có quyết định nhận việc chính thức (offer letter đã ký hoặc biên bản tuyển dụng được duyệt).
- **Thời gian dự kiến**: 30–45 phút cho các bước hệ thống; tuần 1 theo dõi thêm.
- **Yêu cầu trước khi bắt đầu**:
  - Có CCCD/CMT của nhân viên mới.
  - Đã xác định: chi nhánh, phòng ban, vị trí, mức lương P1 cơ bản.
  - Tài khoản thực hiện có role `HR_ADMIN` hoặc `BRANCH_ADMIN`.

---

## Mục lục

1. [Bước 1: Tạo hồ sơ nhân viên trong ERP](#bước-1-tạo-hồ-sơ-nhân-viên-trong-erp)
2. [Bước 2: Tạo tài khoản ERP cho nhân viên mới](#bước-2-tạo-tài-khoản-erp-cho-nhân-viên-mới)
3. [Bước 3: Phân quyền role phù hợp theo vị trí](#bước-3-phân-quyền-role-phù-hợp-theo-vị-trí)
4. [Bước 4: Kích hoạt chấm công](#bước-4-kích-hoạt-chấm-công)
5. [Bước 5: Ghi danh khóa đào tạo HR Onboarding](#bước-5-ghi-danh-khóa-đào-tạo-hr-onboarding)
6. [Bước 6: Giao checklist tuần 1 trong hệ thống](#bước-6-giao-checklist-tuần-1-trong-hệ-thống)

---

## Bước 1: Tạo hồ sơ nhân viên trong ERP

**Mục đích**: Tạo record nhân viên chính thức trong hệ thống — đây là bước nền tảng, tất cả bước sau đều phụ thuộc vào hồ sơ này.

**Thao tác**:

1.1. Đăng nhập ERP tại [https://erp.wecha.vn](https://erp.wecha.vn), chọn đúng **CSDL** (TCT hoặc HTTM) và **Chi nhánh** đang quản lý.

1.2. Vào menu sidebar: **HR & Nhân sự** > **Nhân viên** hoặc truy cập trực tiếp `/admin/hr/employees`.

1.3. Nhấn nút **+ Thêm mới** (góc trên bên phải).

1.4. Điền đầy đủ các trường bắt buộc (thiếu bất kỳ trường nào hệ thống sẽ không cho lưu):

| Trường | Ghi chú |
|--------|---------|
| **Họ và tên** | Đúng theo CCCD, viết hoa chữ cái đầu |
| **Ngày sinh** | Định dạng DD/MM/YYYY |
| **Số CCCD** | 12 chữ số, không nhập dấu gạch ngang |
| **Số điện thoại** | Số cá nhân, bắt đầu bằng 0 |
| **Email** | Email cá nhân hoặc email công ty (nếu đã cấp trước) |
| **Chi nhánh** | Chọn chi nhánh nhân viên sẽ làm việc chính |
| **Phòng ban** | Chọn đúng phòng ban — ảnh hưởng đến phân luồng task |
| **Vị trí / Chức danh** | Ví dụ: Thu ngân, Thủ kho, Tư vấn bán hàng, Giảng viên |
| **Ngày vào làm** | Ngày bắt đầu hợp đồng chính thức |
| **Lương P1 cơ bản** | Số tiền nguyên, không nhập dấu phẩy |

1.5. Các trường tùy chọn nên điền luôn nếu có: Địa chỉ, Ngân hàng + Số tài khoản (dùng cho trả lương), Ảnh đại diện, Ghi chú hợp đồng.

1.6. Nhấn **Lưu**. Hệ thống tự sinh **Mã nhân viên** (ví dụ: `NV-00123`). Ghi lại mã này để dùng ở các bước sau.

**Verify**: Mở lại hồ sơ vừa tạo tại `/admin/hr/employees`, tìm theo tên hoặc mã nhân viên — các trường phải hiển thị đúng như đã nhập. Trạng thái phải là `Đang làm việc`.

**Lỗi thường gặp**:
- "Email đã tồn tại trong hệ thống": email này đã dùng cho tài khoản khác. Kiểm tra nhân viên cũ có cùng email chưa bị xóa khỏi hệ thống. Dùng email khác hoặc báo IT để kiểm tra.
- "Số CCCD đã tồn tại": trùng CCCD với nhân viên khác đã có trong DB. Xác minh lại CCCD thật của nhân viên và báo HR Manager xử lý.
- Form không cho lưu dù đã điền đủ: kiểm tra kỹ trường Ngày sinh — phải chọn qua date picker, không gõ tay trực tiếp.

---

## Bước 2: Tạo tài khoản ERP cho nhân viên mới

**Mục đích**: Cấp credential để nhân viên đăng nhập vào hệ thống. Tài khoản được liên kết với hồ sơ nhân viên ở Bước 1.

**Thao tác**:

2.1. Từ trang hồ sơ nhân viên vừa tạo, nhấn nút **Tạo tài khoản** (hoặc vào `/admin/users` > **+ Thêm mới**).

2.2. Điền thông tin tài khoản:
- **Username / Email đăng nhập**: dùng email công ty nếu có (ví dụ: `ten.nhanvien@wecha.vn`), hoặc email cá nhân đã đăng ký ở Bước 1.
- **Mật khẩu tạm thời**: đặt mật khẩu mạnh tạm thời theo chuẩn: ít nhất 8 ký tự, có chữ hoa + số. Ví dụ: `Wecha@2026`.
- **Liên kết nhân viên**: chọn đúng hồ sơ nhân viên vừa tạo (tìm theo mã NV hoặc tên).

2.3. Bật tùy chọn **Yêu cầu đổi mật khẩu lần đăng nhập đầu** — bắt buộc phải bật, không được bỏ qua.

2.4. Nhấn **Tạo tài khoản**.

2.5. Gửi thông tin đăng nhập cho nhân viên qua kênh bảo mật (Zalo trực tiếp hoặc gặp mặt). **Không gửi qua group chat chung hay email công khai**.

**Verify**: Đăng nhập thử bằng tài khoản mới vào [https://erp.wecha.vn](https://erp.wecha.vn) — hệ thống phải hiện màn hình yêu cầu đổi mật khẩu ngay lần đầu. Sau khi đổi mật khẩu thành công, nhân viên vào được dashboard.

**Lỗi thường gặp**:
- "Tài khoản không liên kết được với nhân viên": hồ sơ nhân viên ở Bước 1 chưa được lưu thành công. Quay lại kiểm tra hồ sơ có tồn tại không.
- Nhân viên không nhận được mật khẩu tạm: HR tự gửi trực tiếp, không có cơ chế gửi tự động qua email ở phiên bản hiện tại.
- "Mật khẩu không đủ mạnh": phải có ít nhất 1 chữ hoa, 1 số, tổng 8 ký tự trở lên.

---

## Bước 3: Phân quyền role phù hợp theo vị trí

**Mục đích**: Gán đúng role để nhân viên thấy đúng menu và chức năng cần thiết — không thừa (bảo mật), không thiếu (làm việc được).

**Thao tác**:

3.1. Vào `/admin/users`, tìm tài khoản nhân viên vừa tạo.

3.2. Nhấn **Chỉnh sửa** > tab **Phân quyền**.

3.3. Gán role dựa theo bảng gợi ý dưới đây:

| Vị trí công việc | Role gán |
|-----------------|----------|
| Thu ngân / Nhân viên bán hàng | `CASHIER` |
| Tư vấn bán hàng | `CONSULTANT` |
| Thủ kho / Nhân viên kho | `WAREHOUSE_STAFF` |
| Kế toán kho | `ACCOUNTANT` |
| Giảng viên Passion Link | `TEACHER` |
| Nhân viên kinh doanh / Telesale | `SALES_STAFF` |
| Trưởng ca / Tổ trưởng | `SHIFT_LEADER` |
| Quản lý chi nhánh | `BRANCH_ADMIN` |
| HR Admin | `HR_ADMIN` |

3.4. Một tài khoản có thể có nhiều role nếu nhân viên kiêm nhiệm. Ví dụ: tư vấn viên kiêm thu ngân → gán cả `CONSULTANT` + `CASHIER`.

3.5. Nhấn **Lưu phân quyền**.

3.6. Hỏi nhân viên đăng nhập lại và kiểm tra menu hiển thị đúng chức năng cần dùng không.

**Verify**: Đăng nhập bằng tài khoản nhân viên → sidebar phải hiển thị đúng module được phép. Ví dụ: CASHIER chỉ thấy POS và lịch sử đơn hàng của mình, không thấy HR hay Finance.

**Lỗi thường gặp**:
- Nhân viên thấy quá nhiều menu không cần thiết: kiểm tra lại có gán role `ADMIN` hay `SUPER_ADMIN` nhầm không — xóa ngay role thừa.
- Nhân viên không thấy POS: thiếu role `CASHIER` hoặc `CONSULTANT`. Gán thêm rồi yêu cầu F5 lại trình duyệt.
- Phân quyền gán xong nhưng chưa thấy thay đổi: nhân viên cần đăng xuất và đăng nhập lại để session cập nhật role mới.

---

## Bước 4: Kích hoạt chấm công

**Mục đích**: Để hệ thống ghi nhận giờ vào ca / ra ca của nhân viên — là cơ sở tính lương P1 cuối tháng. Nếu không kích hoạt, nhân viên sẽ bị thiếu công và trừ lương.

**Thao tác**:

4.1. Vào `/admin/hr/attendance` hoặc menu **HR & Nhân sự** > **Chấm công**.

4.2. Tìm nhân viên mới theo tên hoặc mã NV.

4.3. Nhấn **Kích hoạt chấm công** — nút sẽ chuyển màu xanh, trạng thái đổi thành `Đang hoạt động`.

4.4. Cấu hình ca làm việc mặc định (nếu hệ thống yêu cầu):
- Chọn **Ca làm việc** phù hợp: Ca sáng (6h–14h), Ca chiều (14h–22h), Ca tối (22h–6h), hoặc Hành chính (8h–17h).
- Xác nhận **Ngày bắt đầu tính công**: thường là ngày vào làm ghi trong hợp đồng.

4.5. Nhấn **Lưu cấu hình chấm công**.

4.6. Hướng dẫn nhân viên cách chấm công:
- Vào ca: đăng nhập ERP, chọn chi nhánh, hệ thống tự ghi nhận thời điểm đăng nhập.
- Nếu chi nhánh có máy quét vân tay: hướng dẫn đăng ký vân tay tại máy.
- Nếu quên chấm hoặc thiếu công: vào `/admin/hr/attendance` > **Yêu cầu bù công** để gửi request cho Manager duyệt.

**Verify**: Cuối ngày đầu tiên nhân viên đi làm, vào `/admin/hr/attendance` xem bảng chấm công của nhân viên đó — phải có dòng ghi nhận ngày + giờ vào ca.

**Lỗi thường gặp**:
- Không thấy nút "Kích hoạt chấm công": hồ sơ nhân viên chưa có ngày vào làm. Quay lại Bước 1, bổ sung trường Ngày vào làm.
- Chấm công ghi nhận nhưng sai ca: kiểm tra ca làm việc mặc định đã cấu hình đúng chưa (Bước 4.4). Manager có thể điều chỉnh ca trong tháng nếu sai.
- Nhân viên làm ở nhiều chi nhánh trong tháng: hệ thống ghi nhận theo chi nhánh đăng nhập tại thời điểm chấm, không cần cấu hình thêm.

---

## Bước 5: Ghi danh khóa đào tạo HR Onboarding

**Mục đích**: Đảm bảo nhân viên mới được học các nội dung bắt buộc: nội quy công ty, sử dụng ERP cơ bản, quy trình nghiệp vụ vị trí. Lưu ý: đây là HR Training nội bộ (SOP-008b), **không phải** LMS Passion Link (SOP-008a).

**Thao tác**:

5.1. Vào menu **HR & Nhân sự** > **Đào tạo nội bộ** hoặc `/admin/hr/training`.

5.2. Tìm chương trình **"Onboarding — Nhân viên mới"** trong danh sách (do HR Admin tạo sẵn).

5.3. Nhấn **Ghi danh học viên** > tìm nhân viên theo mã NV hoặc tên > **Xác nhận ghi danh**.

5.4. Hệ thống tự gửi thông báo cho nhân viên (nếu đã có tài khoản từ Bước 2) về lịch học tuần 1.

5.5. Theo dõi tiến độ tại tab **Tiến độ đào tạo** — mỗi module hoàn thành sẽ đánh dấu xanh.

5.6. Nội dung onboarding tối thiểu phải hoàn thành trong tuần 1:

| STT | Module | Thời lượng |
|-----|--------|-----------|
| 1 | Nội quy & Văn hóa Wecha | 30 phút |
| 2 | Sử dụng ERP — Đăng nhập, chấm công, xem lương | 45 phút |
| 3 | Quy trình nghiệp vụ vị trí (xem SOP tương ứng) | 60 phút |
| 4 | An toàn thông tin & Bảo mật tài khoản | 20 phút |

**Verify**: Vào tab **Tiến độ đào tạo** của nhân viên, kiểm tra 4 module trên đã hoàn thành (trạng thái `Đã học`). Nếu tuần 1 kết thúc mà chưa xong, gửi nhắc nhở qua Zalo và kéo deadline thêm 3 ngày.

**Lỗi thường gặp**:
- Không tìm thấy chương trình "Onboarding — Nhân viên mới": chương trình chưa được tạo. Yêu cầu HR Manager tạo template này trong `/admin/hr/training/programs` trước khi làm onboarding lần sau.
- Nhân viên không nhận được thông báo lịch học: kiểm tra email tài khoản đã điền đúng chưa (Bước 1 + Bước 2).
- Nhân viên hoàn thành module nhưng hệ thống không cập nhật: yêu cầu nhân viên nhấn nút **Đánh dấu hoàn thành** ở cuối mỗi module, không chỉ đóng tab lại.

---

## Bước 6: Giao checklist tuần 1 trong hệ thống

**Mục đích**: Đảm bảo nhân viên có task cụ thể ngay từ ngày đầu — tránh tình trạng ngồi chơi vì không biết làm gì. Đồng thời tạo lịch sử KPI P3 từ tuần 1.

**Thao tác**:

6.1. Vào `/admin/hr/tasks` > nhấn **+ Tạo Task mới**.

6.2. Giao từng task trong danh sách checklist tuần 1 dưới đây. Mỗi task điền đầy đủ:
- **Tiêu đề task**: tên công việc cụ thể.
- **Người được giao**: nhân viên mới.
- **Hạn hoàn thành**: trong vòng 5 ngày làm việc đầu.
- **Mức ưu tiên**: Thường (không giao task Khẩn hay Cấp bách ngay tuần 1).
- **Mô tả / Checklist**: hướng dẫn cụ thể cách làm.

6.3. Checklist tuần 1 gợi ý (Manager tùy chỉnh theo vị trí):

| Task | Hạn |
|------|-----|
| Đọc và ký nội quy công ty (file trong hệ thống) | Ngày 1 |
| Hoàn thành 4 module đào tạo onboarding | Ngày 3 |
| Thực hành đăng nhập + chấm công tự thành công 1 lần | Ngày 1 |
| Shadow (theo sát) đồng nghiệp 1 ca đầy đủ | Ngày 2 |
| Thực hành nghiệp vụ có giám sát (1 ca thật) | Ngày 3–4 |
| Báo cáo tuần 1: điều gì học được, khó khăn gặp phải | Ngày 5 |

6.4. Sau khi tạo đủ task, nhấn **Gửi thông báo** để nhân viên nhận notification trên ERP.

6.5. Manager theo dõi tiến độ tại `/admin/hr/tasks` — lọc theo nhân viên để xem trạng thái từng task.

6.6. Cuối tuần 1: duyệt các task đã hoàn thành → điểm KPI P3 được cộng vào lương tháng đầu.

**Verify**: Vào `/admin/hr/tasks`, lọc theo tên nhân viên mới — phải thấy toàn bộ task đã tạo với trạng thái `Đang thực hiện`. Nhân viên thấy các task này trong notification bell trên header.

**Lỗi thường gặp**:
- Nhân viên không thấy task: kiểm tra tài khoản được giao đúng người chưa (Bước 2 + Bước 3). Nếu role chưa đúng, nhân viên không có quyền xem `/admin/hr/tasks`.
- Task tạo xong nhưng không thể gán cho nhân viên mới: hồ sơ nhân viên chưa được liên kết với tài khoản (Bước 2 bị bỏ qua). Hoàn thành Bước 2 trước.
- Nhân viên hoàn thành task nhưng điểm không được cộng: nhân viên phải nhấn nút **Submit hoàn thành** trong task, Manager phải nhấn **Duyệt** — thiếu bước duyệt thì điểm không tính.

---

## Metadata

| Field | Value |
|-------|-------|
| Tác giả | C7 Knowledge (Wecha ERP) |
| Ngày tạo | 2026-04-22 |
| Version | 1.0 |
| Category | sop |
| Permission scope | `HR_ADMIN`, `BRANCH_ADMIN`, `MANAGER` |
| Tags | `hr`, `tuyen-dung`, `onboarding`, `nhan-vien-moi`, `tai-khoan` |
| Review tiếp theo | 2026-07-22 |
