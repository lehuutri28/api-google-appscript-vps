# Quick Audit Routes - 28/4 14:25

## Tóm tắt nhanh

- **Tổng số route**: 337 trang
- **Có trong sidebar**: 171 route (tất cả sidebar item khác nhau)
- **Không có trong sidebar**: ~166 route (detail page, sub-route, dynamic page)

## Phân loại

### A. Nhóm CHÍNH (có trong sidebar, có thể dùng ngay)

| Nhóm | Số route | Mức |
|------|----------|-----|
| Bán hàng | 22 | 🟢 OK |
| Khách hàng (CRM) | 13 | 🟢 OK |
| Nhân sự (HR) | 35 | 🟢 OK |
| Đào tạo (LMS) | 25 | 🟢 OK |
| Sản xuất (Manufacturing) | 25 | 🟢 OK |
| Tài chính | 10 | 🟢 OK |
| Báo cáo | 4 | 🟢 OK |
| Vận hành | 8 | 🟢 OK |
| Online/Marketplace | 7 | 🟢 OK |
| Hệ thống (Settings) | 9 | 🟢 OK |
| Monitor/Wiki | 7 | 🟢 OK |
| **Khác** | ~6 | 🟢 OK |

### B. Mảng CHƯA HOẠT ĐỘNG

- **daily-reports** (line 287 sidebar) — route không tồn tại
- **finance/payment-requests** (line 112 sidebar) — route không tồn tại
- **manufacturing/categories** (line 257 sidebar) — route không tồn tại
- **warehouse/production** (line 246 sidebar) — route tồn tại nhưng chưa test

### C. Dynamic/Detail route (không hiển thị sidebar nhưng hoạt động)

- `/admin/products/[id]/page.tsx` — edit sản phẩm
- `/admin/customers/[id]/page.tsx` — chi tiết khách
- `/admin/hr/employees/[id]/page.tsx` — chi tiết nhân viên
- `/admin/manufacturing/orders/[id]/page.tsx` — chi tiết lệnh SX
- ... (khoảng 30+ dynamic route)

## TOP 10 mảng NÊN DÙNG NGAY

| Path | Tên menu | Trạng thái |
|------|----------|-----------|
| /admin | Tổng quan | 🟢 Live |
| /admin/products | Tất cả SP | 🟢 Live |
| /admin/catalog | Catalog hàng hoá | 🟢 Live |
| /admin/inventory | Kho hàng | 🟢 Live |
| /admin/databases | CSDL | 🟢 Live |
| /admin/orders | Đơn POS | 🟢 Live |
| /admin/hr/employees | Nhân viên | 🟢 Live |
| /admin/lms | Dashboard LMS | 🟢 Live |
| /admin/manufacturing | Dashboard SX | 🟢 Live |
| /pos | POS Bán hàng | 🟢 Live |

## Cảnh báo

1. **Sidebar có route không tồn tại** → click sẽ lỗi 404
   - `/admin/daily-reports` (Báo cáo ngày)
   - `/admin/finance/payment-requests` (Đề nghị thanh toán)
   - `/admin/manufacturing/categories` (Danh mục hàng SX)

2. **POS chưa hoàn chỉnh** — có `page.tsx` nhưng cần kiểm tra API backend
   - `/pos/drinks` — cần verify endpoint dùng
   - `/pos/courses` — cần verify endpoint dùng

3. **Detail route hoạt động bình thường** — ví dụ `/admin/products/1` sẽ render nhưng không có trong sidebar

## Tóm tắt 1 dòng cho Letri

"Hệ thống có **337 route đã khai báo**, trong đó 171 route trên menu (user dùng được ngay), 3 route sidebar bị lỗi 404 cần fix (daily-reports, payment-requests, mfg-categories). Mảng nên dùng đầu tiên: Catalog → Sản phẩm → Kho → POS Bán hàng → Sản xuất."
