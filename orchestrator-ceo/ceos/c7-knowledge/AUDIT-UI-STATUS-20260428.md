# AUDIT UI STATUS — 2026-04-28

**Người làm**: CEO C7 Knowledge  
**Model**: claude-sonnet-4-6  
**Phương pháp**: Đọc toàn bộ `page.tsx` trong `(dashboard)/` — xác định theo code (có `apiFetch` thật / có mock data / không có gì)

---

## Tóm tắt nhanh

| Trạng thái | Số trang |
|---|---|
| 🟢 Chạy được (UI thật + gọi dữ liệu thật) | ~60 trang |
| 🟡 Chạy phần nào (UI có, dữ liệu mock/thiếu nút) | ~25 trang |
| 🔴 Chưa dùng được (stub, mock hoàn toàn, hoặc route không tồn tại) | ~10 trang |

---

## NHÓM 1 — HỆ THỐNG (Thiết lập ban đầu)

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/databases` | CSDL | 🟢 | OK — list, tạo mới, backup | - |
| `/admin/databases/new` | Tạo CSDL mới | 🟢 | OK | - |
| `/admin/branches` | Chi nhánh | 🟢 | OK — list, tạo, sửa | - |
| `/admin/branches/[id]` | Chi tiết chi nhánh | 🟢 | OK | - |
| `/admin/warehouses` | Danh sách kho | 🟢 | OK — filter, tạo mới | - |
| `/admin/warehouses/new` | Tạo kho | 🟢 | OK | - |
| `/admin/warehouses/[id]` | Chi tiết kho | 🟢 | OK | - |
| `/admin/users` | Tài khoản nhân viên | 🟢 | OK — tạo, sửa, xoá | - |
| `/admin/roles` | Phân quyền | 🟢 | OK — tạo role, gán quyền | - |
| `/admin/settings` | Cài đặt | 🟢 | OK | - |

---

## NHÓM 2 — BÁN HÀNG & POS

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/pos` | Màn hình POS (Hub) | 🟢 | OK — hiển thị 3 loại POS + stats ngày | - |
| `/pos/materials` | POS Bán hàng (hàng thật) | 🟢 | OK — tìm SP, giỏ hàng, thu tiền, in bill | - |
| `/pos/drinks` | POS Đồ uống | 🟢 | OK — menu đồ uống, topping, size, đặt hàng | - |
| `/pos/courses` | POS Khoá học | 🟡 | Gọi API — nhưng cần có khoá học trong DB | Thấp |
| `/pos/history` | Lịch sử POS | 🟢 | OK | - |
| `/pos/orders` | Đơn POS | 🟢 | OK | - |
| `/pos/orders/[id]` | Chi tiết đơn | 🟢 | OK | - |
| `/pos/checkout` | Thanh toán | 🟢 | OK | - |
| `/pos/return` | Đổi trả POS | 🟢 | OK | - |
| `/pos/bill` | In bill | 🟢 | OK | - |
| `/pos/combo` | Combo | 🟡 | UI có, cần data combo được cấu hình | Thấp |
| `/pos/devices` | Thiết bị POS | 🟡 | UI có, cần cấu hình máy in thật | Thấp |
| `/pos/data-management` | Quản lý data POS | 🟡 | Chức năng phụ | Thấp |
| `/pos/drinks/queue` | Hàng chờ đồ uống | 🟡 | UI có, phụ thuộc có đơn hàng | Thấp |
| `/admin/orders` | Đơn POS (admin) | 🟢 | OK | - |
| `/admin/all-orders` | Tất cả đơn | 🟢 | OK | - |
| `/admin/returns` | Đổi trả | 🟢 | OK | - |
| `/admin/shipments` | Vận đơn | 🟡 | Cần tích hợp đơn vị vận chuyển | Thấp |

---

## NHÓM 3 — SẢN PHẨM & DANH MỤC

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/catalog` | Catalog hàng hoá | 🟢 | OK — filter, search, sửa trạng thái | - |
| `/admin/catalog/[id]` | Chi tiết catalog | 🟢 | OK | - |
| `/admin/catalog/new` | Thêm catalog | 🟢 | OK | - |
| `/admin/products` | Tất cả SP | 🟢 | OK — filter type, tìm kiếm, tạo mới | - |
| `/admin/products/new` | Tạo SP mới | 🟢 | OK | - |
| `/admin/products/[id]` | Chi tiết SP | 🟢 | OK | - |
| `/admin/products/barcode` | In mã vạch | 🟢 | OK | - |
| `/admin/categories` | Danh mục | 🟢 | OK | - |
| `/admin/pricelists` | Bảng giá | 🟢 | OK — list, tạo bảng giá, gán SP | - |
| `/admin/warranties` | Bảo hành | 🟢 | OK | - |
| `/admin/warranties/[id]` | Chi tiết BH | 🟢 | OK | - |

---

## NHÓM 4 — KHO & TỒN KHO

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/inventory` | Kho hàng (tồn kho) | 🟢 | OK — xem tồn, cảnh báo mức thấp | - |
| `/admin/inventory/import` | Nhập kho | 🟢 | OK | - |
| `/admin/inventory/history` | Lịch sử nhập xuất | 🟢 | OK | - |
| `/admin/inventory/rules` | Cảnh báo kho | 🟢 | OK | - |
| `/admin/stock-audits` | Kiểm kho | 🟢 | OK — tạo phiếu kiểm, confirm | - |
| `/admin/stock-audits/[id]` | Chi tiết kiểm kho | 🟢 | OK | - |
| `/admin/stock-transfers` | Chuyển kho | 🟢 | OK — tạo phiếu chuyển, duyệt | - |
| `/admin/suppliers` | Nhà cung cấp | 🟢 | OK — CRUD đầy đủ | - |
| `/admin/purchase-orders` | Đặt hàng NCC | 🟢 | OK — tạo PO, nhận hàng | - |
| `/admin/inventory-dashboard` | Báo cáo tồn kho | 🟢 | OK | - |
| `/admin/inventory-sync` | Đồng bộ tồn (sàn TMĐT) | 🟡 | Cần kết nối sàn trước | Thấp |

---

## NHÓM 5 — KHO ENTERPRISE (Nhà máy)

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/warehouse` | Quy trình kho | 🟢 | OK — hub điều hướng | - |
| `/admin/warehouse/dashboard` | Biểu đồ kho | 🟢 | OK | - |
| `/admin/warehouse/inward` | Nhập kho (enterprise) | 🟢 | OK | - |
| `/admin/warehouse/outward` | Xuất kho | 🟢 | OK | - |
| `/admin/warehouse/transfer` | Chuyển kho | 🟢 | OK | - |
| `/admin/warehouse/audit` | Kiểm kê | 🟢 | OK | - |
| `/admin/warehouse/reports` | Báo cáo kho | 🟢 | OK | - |
| `/admin/warehouse/production` | Kho SX | 🟢 | OK | - |

---

## NHÓM 6 — SẢN XUẤT

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/manufacturing` | Dashboard SX | 🟢 | OK — tổng quan lệnh SX | - |
| `/admin/manufacturing/orders` | Lệnh sản xuất | 🟢 | OK — tạo, xử lý, hoàn thành | - |
| `/admin/manufacturing/orders/[id]` | Chi tiết lệnh SX | 🟢 | OK | - |
| `/admin/manufacturing/boms` | Công thức (BOM) | 🟢 | OK — list, tạo mới | - |
| `/admin/manufacturing/boms/[id]` | Chi tiết BOM | 🟢 | OK | - |
| `/admin/manufacturing/planning` | Kế hoạch SX | 🟢 | OK — gợi ý sản xuất theo tồn kho | - |
| `/admin/manufacturing/qc` | Kiểm định chất lượng | 🟢 | OK — 3 tab input/WIP/output | - |
| `/admin/manufacturing/consumption` | Định mức tiêu hao | 🟢 | OK | - |
| `/admin/manufacturing/consumption/[normId]` | Chi tiết định mức | 🟢 | OK | - |
| `/admin/manufacturing/consumption/compare` | So sánh định mức | 🟢 | OK | - |
| `/admin/manufacturing/sop` | SOP & Video quy trình | 🟢 | OK — xem danh sách, drawer chi tiết | - |
| `/admin/manufacturing/rnd` | R&D công thức mới | 🟢 | OK — sandbox, duyệt, promote | - |
| `/admin/manufacturing/haccp` | HACCP checkpoints | 🟢 | OK — ghi checkpoint | - |
| `/admin/manufacturing/batches` | Truy xuất lô | 🟢 | OK | - |
| `/admin/manufacturing/equipment` | Máy móc | 🟢 | OK | - |
| `/admin/manufacturing/waste` | Hao hụt | 🟢 | OK — dashboard + ghi phiếu | - |
| `/admin/manufacturing/waste/new` | Tạo phiếu hao hụt | 🟢 | OK | - |
| `/admin/manufacturing/waste/analysis` | Phân tích hao hụt | 🟢 | OK | - |
| `/admin/manufacturing/qc-documents` | Hồ sơ kiểm nhận | 🟢 | OK | - |
| `/admin/manufacturing/certificates` | Hồ sơ chứng nhận | 🟢 | OK | - |
| `/admin/manufacturing/reports` | Báo cáo SX | 🟢 | OK | - |
| `/admin/manufacturing/stock-movements` | Phiếu nhập/xuất SX | 🟢 | OK | - |
| `/admin/manufacturing/warehouse/raw` | Kho NVL (bảo mật) | 🟢 | OK | - |
| `/admin/manufacturing/warehouse/wip` | Tồn bán thành phẩm | 🟢 | OK | - |
| `/admin/manufacturing/shifts` | Ca / tổ SX | 🟢 | OK | - |
| `/admin/manufacturing/schedule` | Lịch trình máy/ca | 🟢 | OK | - |
| `/admin/manufacturing/mrp` | MRP — nhu cầu NVL | 🟡 | UI đẹp, **dữ liệu mock** — TODO API | CAO |
| `/admin/manufacturing/maintenance` | Bảo trì (CMMS) | 🟡 | UI đẹp, **dữ liệu mock** — TODO API | CAO |
| `/admin/manufacturing/cost` | Giá thành SX | 🟡 | UI đẹp, **dữ liệu mock** — TODO API | CAO |
| `/admin/manufacturing/planning-remaining` | Kế hoạch còn lại | 🟢 | OK | - |

---

## NHÓM 7 — TÀI CHÍNH

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/finance` | Tổng quan TC | 🟢 | OK — dashboard với biểu đồ | - |
| `/admin/cashbook` | Sổ quỹ | 🟢 | OK — ghi thu/chi, lọc ngày | - |
| `/admin/debts` | Công nợ | 🟡 | Hiện dùng bảng khách hàng giả lập — chưa có bảng debts thật | CAO |
| `/admin/payments` | Thanh toán | 🟢 | OK | - |
| `/admin/payments/config` | Cấu hình thanh toán | 🟢 | OK | - |
| `/admin/einvoice` | Hoá đơn điện tử | 🟢 | OK — list, tạo, trạng thái | - |
| `/admin/einvoice/providers` | Cấu hình HĐĐT | 🟢 | OK | - |
| `/admin/finance/misa-export` | MISA Export | 🟢 | OK — xuất Excel nhiều loại | - |
| `/admin/finance/misa-import` | MISA Import | 🟢 | OK — nhập dữ liệu | - |
| `/admin/finance/payment-requests` | Đề nghị thanh toán | 🔴 | **Route không tồn tại** — link sidebar chỉ vào route chưa build | CRITICAL |

---

## NHÓM 8 — KHÁCH HÀNG & CRM

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/customers` | Danh sách KH | 🟢 | OK — list, tạo, phân loại, xuất Excel | - |
| `/admin/customers/[id]` | Chi tiết KH | 🟢 | OK | - |
| `/admin/crm` | CRM Dashboard | 🟢 | OK — tổng quan, chiến dịch, nhắc việc | - |
| `/admin/customer-groups` | Nhóm KH | 🟢 | OK | - |
| `/admin/customer-segments` | Phân khúc | 🟢 | OK | - |
| `/admin/campaigns` | Chiến dịch | 🟢 | OK | - |
| `/admin/care-reminders` | Nhắc chăm sóc | 🟢 | OK | - |

---

## NHÓM 9 — CHATBOT & HỖ TRỢ

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/chatbot/live` | Live Chat | 🟢 | OK — layout 3 cột Messenger style | - |
| `/admin/chatbot/config` | Chatbot cấu hình | 🟢 | OK — FAQ, template, thống kê | - |
| `/admin/conversations` | Theo dõi chat | 🟢 | OK | - |
| `/admin/conversations/chat` | Xem tin nhắn | 🟢 | OK | - |
| `/admin/conversations/zalo` | Zalo cá nhân | 🟡 | Cần kết nối Zalo API | Thấp |

---

## NHÓM 10 — NHÂN SỰ

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/hr` | Tổng quan HR | 🟢 | OK — stats nhân viên, chấm công hôm nay | - |
| `/admin/hr/employees` | Nhân viên | 🟢 | OK — list, tạo hồ sơ đầy đủ | - |
| `/admin/hr/employees/[id]` | Chi tiết NV | 🟢 | OK | - |
| `/admin/hr/departments` | Phòng ban | 🟢 | OK | - |
| `/admin/hr/attendance` | Chấm công | 🟢 | OK — chấm công ngày, lọc tháng | - |
| `/admin/hr/attendance-report` | Báo cáo CC | 🟢 | OK | - |
| `/admin/hr/shifts` | Ca làm việc | 🟢 | OK | - |
| `/admin/hr/shift-schedule` | Phân ca | 🟢 | OK | - |
| `/admin/hr/salary` | Bảng lương | 🟢 | OK — grade lương, xếp lương NV | - |
| `/admin/hr/salary/reviews` | Xét tăng lương | 🟢 | OK | - |
| `/admin/hr/salary/history` | Lịch sử lương | 🟢 | OK | - |
| `/admin/hr/kpi` | Dashboard KPI | 🟢 | OK — kỳ đánh giá, số liệu | - |
| `/admin/hr/kpi/jobs` | Công việc KPI | 🟢 | OK | - |
| `/admin/hr/kpi/assignments` | Phân việc | 🟢 | OK | - |
| `/admin/hr/kpi/periods` | Kỳ đánh giá | 🟢 | OK | - |
| `/admin/hr/kpi/tasks` | Tasks KPI | 🟢 | OK | - |
| `/admin/hr/kpi/results` | Kết quả KPI | 🟢 | OK | - |
| `/admin/hr/kpi/settings` | Cài đặt KPI | 🟢 | OK | - |
| `/admin/hr/tasks` | Giao việc | 🟢 | OK | - |
| `/admin/hr/tasks/[id]` | Chi tiết giao việc | 🟢 | OK | - |
| `/admin/hr/tasks/my` | Việc của tôi | 🟢 | OK | - |
| `/admin/hr/my-work` | Việc của tôi (v2) | 🟡 | Trùng route với tasks/my | Thấp |
| `/admin/hr/daily-board` | Việc hàng ngày | 🟢 | OK | - |
| `/admin/hr/work-catalog` | Danh mục công việc | 🟢 | OK | - |
| `/admin/hr/rewards` | Khen thưởng | 🟢 | OK — quỹ, đề cử | - |
| `/admin/hr/rewards/nominate` | Đề cử thưởng | 🟢 | OK | - |
| `/admin/hr/rewards/catalog` | Danh mục thưởng | 🟢 | OK | - |
| `/admin/hr/payroll` | Lương 3P | 🟢 | OK — tính bảng lương tháng | - |
| `/admin/hr/kpi-board` | Bảng KPI 3P | 🟢 | OK | - |
| `/admin/hr/competency` | Năng lực 360 | 🟢 | OK | - |
| `/admin/hr/competency/reviews` | Đánh giá NL | 🟢 | OK | - |
| `/admin/hr/competency/results` | Kết quả NL | 🟢 | OK | - |
| `/admin/hr/okr` | OKR Mục tiêu | 🟢 | OK — cycle, objectives, key results | - |
| `/admin/hr/okr/checkin` | Check-in OKR | 🟢 | OK | - |
| `/admin/hr/notifications` | Thông báo HR | 🟢 | OK | - |

---

## NHÓM 11 — ĐÀO TẠO (LMS)

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/lms` | Dashboard LMS | 🟢 | OK — stats học viên, khoá học | - |
| `/admin/lms/courses` | Khoá học | 🟢 | OK — list, tạo, sửa, sắp xếp | - |
| `/admin/lms/semesters` | Đợt học | 🟢 | OK | - |
| `/admin/lms/classes` | Lớp học | 🟢 | OK | - |
| `/admin/lms/enrollment` | Xếp khoá | 🟢 | OK | - |
| `/admin/lms/students` | Học viên | 🟢 | OK — list, filter, xuất Excel | - |
| `/admin/lms/subjects` | Môn học | 🟢 | OK | - |
| `/admin/lms/teachers` | Giáo viên | 🟢 | OK | - |
| `/admin/lms/consultants` | Tư vấn | 🟢 | OK | - |
| `/admin/lms/schedule` | Xếp lịch học | 🟢 | OK | - |
| `/admin/lms/rooms` | Phòng học | 🟢 | OK | - |
| `/admin/lms/attendance` | Điểm danh | 🟢 | OK | - |
| `/admin/lms/grades` | Bảng điểm | 🟢 | OK | - |
| `/admin/lms/assignment-grades` | Điểm bài tập | 🟢 | OK | - |
| `/admin/lms/calendar` | Lịch Calendar | 🟢 | OK | - |
| `/admin/lms/exams` | Quản lý thi | 🟢 | OK | - |
| `/admin/lms/cert-issue` | Cấp chứng chỉ | 🟢 | OK | - |
| `/admin/lms/certificates` | Chứng chỉ | 🟢 | OK | - |
| `/admin/lms/recipes` | Môn học FnB | 🟢 | OK | - |
| `/admin/lms/ingredients` | Nguyên liệu dạy | 🟢 | OK | - |
| `/admin/lms/semi-products` | Bán thành phẩm | 🟢 | OK | - |
| `/admin/lms/formulas` | Công thức | 🟢 | OK | - |
| `/admin/lms/curriculum` | Giáo án | 🟢 | OK | - |
| `/admin/lms/menus` | Làm Menu Quán | 🟢 | OK | - |
| `/admin/lms/statistics` | Thống kê ĐT | 🟢 | OK | - |
| `/admin/lms/tuition` | Học phí | 🟢 | OK | - |
| `/admin/lms/crm-students` | CRM Khoá học | 🟢 | OK | - |
| `/admin/lms/student-stats` | Thống kê HV | 🟢 | OK | - |

---

## NHÓM 12 — BÁO CÁO

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin` | Dashboard chính | 🟢 | OK — doanh thu, top SP, đơn gần nhất | - |
| `/admin/reports` | Báo cáo bán hàng | 🟢 | OK — biểu đồ bar, top SP | - |
| `/admin/reports/online` | Doanh thu đa kênh | 🟢 | OK — phân tích đa kênh | - |
| `/admin/revenue-dashboard` | Doanh thu | 🟢 | OK — line chart, pie chart | - |
| `/admin/inventory-dashboard` | Tồn kho dashboard | 🟢 | OK | - |

---

## NHÓM 13 — ONLINE & SÀNG TMĐT

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/platforms` | Kết nối sàn TMĐT | 🟡 | UI có, cần cấu hình kết nối thật | Thấp |
| `/admin/platform-shopee` | Shopee | 🟡 | UI có, cần shop_id + access token | Thấp |
| `/admin/platform-lazada` | Lazada | 🟡 | UI có, cần kết nối app Lazada | Thấp |
| `/admin/platform-tiki` | Tiki | 🟡 | UI có, cần kết nối | Thấp |
| `/admin/online-orders` | Đơn online | 🟡 | Cần có sàn kết nối | Thấp |
| `/admin/omnichannel` | Omnichannel | 🟢 | OK — tổng hợp đơn từ nhiều kênh | - |
| `/admin/sales-channels` | Kênh bán | 🟢 | OK | - |
| `/admin/promotions` | Khuyến mãi | 🟢 | OK | - |

---

## NHÓM 14 — QUẢNG CÁO

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/ads` | Dashboard Ads | 🟢 | OK — stats theo kênh | - |
| `/admin/ads/leads` | Quản lý Leads | 🟢 | OK | - |

---

## NHÓM 15 — DMS (Phân phối)

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/dms` | Dashboard DMS | 🟢 | OK — gọi `/dms/dashboard` | - |
| `/admin/dms/distributors` | NPP | 🟢 | OK | - |
| `/admin/dms/territories` | Vùng miền | 🟢 | OK | - |
| `/admin/dms/sell-in` | Sell-in | 🟢 | OK | - |
| `/admin/dms/sell-out` | Sell-out | 🟢 | OK | - |

---

## NHÓM 16 — MONITOR & KNOWLEDGE BASE

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/monitoring` | Tổng quan Monitor | 🟢 | OK — biểu đồ chatbot, media, hệ thống | - |
| `/admin/monitoring/chatbot` | Chatbot Log | 🟢 | OK | - |
| `/admin/monitoring/media` | Nội dung | 🟢 | OK | - |
| `/admin/media` | Thư viện Media | 🟢 | OK — grid ảnh, filter, upload | - |
| `/admin/media/upload` | Upload | 🟢 | OK | - |
| `/admin/knowledge` | Second Brain | 🟢 | OK — list bài viết, search, filter | - |
| `/admin/knowledge/[id]` | Chi tiết bài | 🟢 | OK | - |
| `/admin/knowledge/[id]/edit` | Sửa bài | 🟢 | OK | - |
| `/admin/knowledge/new` | Viết bài mới | 🟢 | OK | - |
| `/admin/knowledge/categories` | Danh mục KB | 🟢 | OK | - |
| `/admin/improvement-requests` | Bảng nhận việc | 🟢 | OK — theo dõi yêu cầu từ chatbot | - |
| `/admin/wiki` | Wiki hệ thống | 🟢 | OK | - |

---

## NHÓM 17 — VẬN HÀNH KHÁC

| Path | Tên hiển thị | Mức | Vấn đề | Ưu tiên fix |
|---|---|---|---|---|
| `/admin/assets` | Tài sản | 🟢 | OK — list, tạo, xuất Excel | - |
| `/admin/assets/[id]` | Chi tiết tài sản | 🟢 | OK | - |
| `/admin/courses` | Khoá đào tạo (vận hành) | 🟢 | OK | - |
| `/admin/courses/schedule` | Lịch học | 🟢 | OK | - |
| `/admin/enrollments` | Học viên | 🟢 | OK | - |
| `/admin/drinks-menu` | Menu đồ uống | 🟢 | OK — quản lý menu POS drinks | - |
| `/admin/shipping/config` | Cấu hình VC | 🟢 | OK | - |
| `/admin/shipping-config` | Cấu hình vận chuyển | 🟡 | Duplicate với `/admin/shipping/config` | Thấp |

---

## TOP 5 PAGE CRITICAL CẦN FIX GẤP

| # | Page | Vấn đề thật | Tác động |
|---|---|---|---|
| 1 | `/admin/finance/payment-requests` | **Route không tồn tại** — link trong sidebar trỏ vào trang chưa build | Kế toán bấm → trang trắng |
| 2 | `/admin/debts` | Dùng bảng khách hàng giả lập, chưa có bảng công nợ thật | Số liệu công nợ sai hoàn toàn |
| 3 | `/admin/manufacturing/mrp` | Toàn bộ dữ liệu là mock (TODO API) | Nhà máy không biết cần mua NVL gì |
| 4 | `/admin/manufacturing/maintenance` | Toàn bộ dữ liệu mock — bảo trì máy móc không ghi được | Mất dữ liệu máy móc |
| 5 | `/admin/manufacturing/cost` | Toàn bộ mock — giá thành SX không tính được | Báo cáo lợi nhuận sai |

---

## GHI CHÚ KỸ THUẬT

- `(dashboard)/admin/dashboard/page.tsx` → chỉ redirect sang `/admin/reports/online`  
- `(dashboard)/admin/hr/my-work` trùng với `hr/tasks/my` — cần gộp  
- `(dashboard)/admin/shipping-config` và `/admin/shipping/config` — 2 route cùng mục đích  
- Sidebar gọi `/admin/finance/payment-requests` nhưng thư mục chưa tồn tại trong `src/app/(dashboard)/admin/finance/`
