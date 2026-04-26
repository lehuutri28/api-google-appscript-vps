# C9 Feature Proposals — ERP Wecha
Date: 2026-04-21 | Author: C9 UX-AUDITOR | Context: F&B multi-channel franchise

> Đề xuất dựa trên: (1) gap từ DOM audit, (2) ERP F&B franchise context, (3) pattern cạnh tranh phổ biến.
> Priority: **P0** = blocker/data integrity | **P1** = high business value | **P2** = competitive edge

---

## 1. Core & Settings (core-dashboard, core-csdl, core-settings)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P1 | Dashboard widget drag-drop (customize KPI theo role) | core-dashboard | Mỗi role (CEO/kho/HR) thấy KPI khác nhau — giảm noise | L (5-8 ngày) |
| P1 | Dashboard date-range picker toàn cục | core-dashboard | So sánh period-over-period nhanh hơn | M (2-3 ngày) |
| P1 | Notification center (bell icon + unread badge) | core-dashboard | Alert tồn kho thấp, đơn hàng pending, lương đến hạn | M (3-4 ngày) |
| P2 | Dark/Light theme toggle | core-settings | User preference, giảm eye strain ca đêm | S (1 ngày) |
| P2 | Audit trail viewer — xem log thay đổi master data | core-settings | Truy soát ai sửa gì, khi nào | L (7-10 ngày) |

---

## 2. Commerce (com-products, com-categories, com-customers, com-suppliers, com-online, com-orders)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P0 | Import sản phẩm từ Excel/CSV | com-products | Onboard menu mới (100+ món) — không thể nhập tay | M (3-4 ngày) |
| P1 | Bulk action: select all + batch delete/export/update giá | com-products, com-customers | Promotion theo mùa, cleanup SKU lỗi thời | M (3-4 ngày) |
| P1 | Sort cột (tên, giá, ngày tạo, tồn kho) | com-products, com-orders | Tìm hàng bán chậm / sắp xếp ưu tiên xử lý | S (2 ngày) |
| P1 | Advanced filter panel (danh mục, khoảng giá, trạng thái, ngày) | com-products, com-orders | Giảm thời gian lookup từ 2 phút xuống 10 giây | M (3-5 ngày) |
| P1 | Customer segment tự động (RFM: Recency/Frequency/Monetary) | com-customers | Upsell đúng nhóm khách — tăng LTV | L (7-10 ngày) |
| P2 | AI price suggestion (dựa trên cost + margin target + competitor) | com-products, fin-pricelists | Định giá menu đúng margin mục tiêu F&B (>60%) | XL (>10 ngày) |
| P2 | Omnichannel order timeline (GrabFood, ShopeeFood, bán tại quầy) | com-online, com-orders | Visualize vòng đời đơn từ đặt → giao → hoàn thành | L (7 ngày) |

---

## 3. Finance (fin-einvoice, fin-debts, fin-payments, fin-cashbook, fin-pricelists)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P1 | Import giao dịch ngân hàng (bank statement CSV) | fin-cashbook, fin-payments | Đối soát tự động thay vì nhập tay | M (4-5 ngày) |
| P1 | Filter nâng cao: khoảng ngày + loại giao dịch + chi nhánh | fin-cashbook, fin-debts | Báo cáo tháng/quý nhanh hơn | M (3 ngày) |
| P1 | Alert công nợ quá hạn (email/in-app khi debt > X ngày) | fin-debts | Thu hồi công nợ chủ động, giảm bad debt | M (3-4 ngày) |
| P1 | Bảng tổng hợp P&L theo chi nhánh | fin-cashbook | Franchise cần so sánh lời/lỗ từng cơ sở | L (7 ngày) |
| P2 | Forecast dòng tiền 30/60/90 ngày (AI) | fin-cashbook | Dự báo thiếu hụt cash trước khi xảy ra | XL (>10 ngày) |

---

## 4. HR (hr-employees, hr-departments, hr-attendance, hr-kpi, hr-salary, hr-rewards, hr-competency, hr-okr, hr-tasks)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P0 | Delete Phòng ban + Chức danh | hr-departments | Xóa phòng ban/chức danh lỗi thời — data integrity | S (< 1 ngày) |
| P1 | Import nhân viên hàng loạt từ Excel | hr-employees | Onboard chi nhánh mới 20-50 nhân viên cùng lúc | M (3-4 ngày) |
| P1 | Xuất bảng lương PDF có chữ ký số | hr-salary | Hợp lệ pháp lý BHXH, nhân viên lưu | M (3-4 ngày) |
| P1 | Chấm công tích hợp (QR / face ID → hr-attendance) | hr-attendance | F&B ca đông người — chấm công tự động giảm gian lận | L (8 ngày) |
| P2 | OKR cascade (CEO → dept → cá nhân) với progress tracking | hr-okr | Alignment chiến lược rõ ràng hơn | L (7 ngày) |
| P2 | Skill gap analysis (competency vs role requirement) | hr-competency | Lên kế hoạch training có cơ sở | L (7-10 ngày) |

---

## 5. Manufacturing / Operations (mfg-warehouses, mfg-branches, mfg-boms, mfg-production, mfg-inventory, mfg-dms, mfg-assets)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P0 | Edit + Delete kho hàng | mfg-warehouses | CRUD cơ bản — không thể vận hành thiếu | S (< 1 ngày) |
| P0 | Delete chi nhánh | mfg-branches | Xóa chi nhánh đóng cửa — data hygiene | S (< 1 ngày) |
| P1 | Alert tồn kho thấp (threshold per SKU per kho) | mfg-inventory | F&B: hết nguyên liệu = ngừng bán — cần alert sớm | M (3-4 ngày) |
| P1 | Transfer kho (chuyển hàng giữa warehouse) | mfg-inventory, mfg-warehouses | Cân bằng hàng giữa chi nhánh | M (4-5 ngày) |
| P1 | Demand forecast (AI, dựa trên lịch sử bán + mùa vụ) | mfg-production, mfg-inventory | Đặt nguyên liệu đúng lượng — giảm lãng phí F&B | XL (>10 ngày) |
| P2 | Asset maintenance schedule (nhắc bảo trì định kỳ) | mfg-assets | Thiết bị bếp, máy pha cà phê — giảm downtime | M (4 ngày) |
| P2 | Supplier scorecard (giao hàng đúng hạn, chất lượng) | mfg-dms | Chọn supplier tốt, đàm phán giá tốt hơn | M (4-5 ngày) |

---

## 6. LMS (lms-courses, lms-students, lms-enrollments)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P1 | Progress tracking per nhân viên (% hoàn thành khóa học) | lms-enrollments | Manager theo dõi team training | M (3-4 ngày) |
| P1 | Quiz / assessment sau mỗi khóa + chứng chỉ PDF | lms-courses | Gamification, nhân viên có động lực học | L (7 ngày) |
| P1 | Tích hợp HR: hoàn thành LMS → cập nhật hr-competency | lms-enrollments, hr-competency | Đồng bộ dữ liệu năng lực tự động | M (4 ngày) |
| P2 | Lộ trình học theo vị trí (Cashier / Barista / Manager path) | lms-courses | Onboarding nhân viên mới nhanh hơn | L (7 ngày) |

---

## 7. Knowledge & Marketing (kn-wiki, kn-monitoring, kn-ads, kn-campaigns, kn-care)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P0 | Fix API error kn-wiki + kn-monitoring | kn-wiki, kn-monitoring | Cả 2 trang không load — blocker hoàn toàn | S (< 2 giờ — debug) |
| P1 | Wiki: full-text search nội dung | kn-wiki | Tra cứu SOP, công thức nhanh hơn tìm trong folder | M (3 ngày) |
| P1 | Campaign ROI tracking (spend vs revenue per channel) | kn-campaigns | F&B: đo được Grab Ads vs Facebook vs Zalo | M (4-5 ngày) |
| P1 | Care reminders tự động (birthday, ngày kỷ niệm, inactive) | kn-care | Tăng retention khách hàng trung thành | M (3-4 ngày) |
| P2 | AI-powered customer segment cho ads targeting | kn-ads | Nhắm đúng tệp khách — giảm CAC | XL (>10 ngày) |

---

## 8. RBAC & Security (crit-roles, core-settings)

| Priority | Feature | Trang | Business Value | Est. Effort |
|----------|---------|-------|----------------|-------------|
| P0 | Delete role | crit-roles | Xóa role rác/lỗi thời — hygiene phân quyền | S (< 1 ngày) |
| P1 | PermissionGate trên tất cả action button | com-suppliers, mọi trang chứa CRUD | Hiện suppliers thiếu gate — security risk | M (3-5 ngày audit + fix) |
| P1 | Role clone (duplicate role rồi chỉnh) | crit-roles | Tạo role mới nhanh hơn từ base template | S (1 ngày) |
| P1 | Permission matrix view (role × resource × action) | crit-roles | Visualize toàn bộ phân quyền — dễ audit bảo mật | M (3-4 ngày) |
| P2 | Session management (xem + revoke active session) | core-settings | Bảo mật — revoke session khi nhân viên nghỉ | M (3 ngày) |
| P2 | 2FA (TOTP / SMS) cho tài khoản admin | core-settings | Bảo vệ ERP khỏi credential leak | L (5-7 ngày) |

---

## Summary — Effort Sizing

| Ký hiệu | Thời gian |
|---------|-----------|
| S (Small) | < 1 ngày |
| M (Medium) | 2-5 ngày |
| L (Large) | 5-10 ngày |
| XL (Extra Large) | > 10 ngày |

**P0 quick wins (tất cả dưới 1 ngày):**
1. Edit + Delete kho hàng (mfg-warehouses)
2. Delete chi nhánh (mfg-branches)
3. Delete phòng ban/chức danh (hr-departments)
4. Delete role (crit-roles)
5. Fix API error wiki + monitoring (debug, ước < 2 giờ)
