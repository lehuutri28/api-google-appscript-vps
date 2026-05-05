# 📋 MENU FUNCTIONALITY MATRIX — WECHA ERP

**Owner:** Lê Hữu Trí (CEO)
**Tạo bởi:** Opus orchestrator (theo yêu cầu Letri 28/04/2026)
**Source:** 2026-04-28-menu-redesign-and-flow-map.md (Phần I)
**Mục đích:** Liệt kê CHI TIẾT 131 items + tính năng + ai dùng + liên kết

**Cấu trúc:**
- 📂 = Menu CHA (15 group)
- 📁 = Menu CON (sub-item)
- 📄 = Menu CHÁU (sub-sub-item, level 3)

---

## 📂 1. TỔNG QUAN

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Dashboard CEO `/admin` | Trang chủ tổng hợp doanh nghiệp - 8 KPI cards: doanh thu, lợi nhuận, sản lượng SX, tồn kho, học viên, công nợ | CEO, Quản lý cấp cao | Aggregate từ tất cả module |

---

## 📂 2. BÁN HÀNG (10 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 POS Bán hàng `/pos` | Bán hàng tại quán + thu tiền + in hoá đơn | Thu ngân chi nhánh | Trừ kho TP, ghi cashbook, customer |
| 📁 Đơn hàng tổng `/admin/all-orders` | Xem TẤT CẢ đơn từ 7 kênh (POS/Online/Shopee/Lazada/Tiki/DMS/B2B) | Quản lý chi nhánh, CEO | Tổng hợp orders từ nhiều nguồn |
| 📁 Đơn POS `/admin/orders` | Quản lý đơn từ POS chi nhánh | Quản lý chi nhánh | Filter orders.channel='pos' |
| 📁 Đơn Online `/admin/online-orders` | Đơn từ web b2b nguyenlieuantoan.com | Sale online | orders.channel='online' |
| 📁 Đơn DMS (sell-out) `/admin/dms/sell-out` | Đơn bán ra của NPP cho khách lẻ | Quản lý DMS | orders.channel='dms_sellout' |
| 📁 Đổi/Trả `/admin/returns` | Xử lý đơn đổi/trả - hoàn tiền hoặc đổi sản phẩm | Thu ngân, Quản lý | orders.is_return, hoàn kho TP |
| 📁 Vận đơn `/admin/shipments` | Theo dõi vận chuyển GHN/AhaMove/Lalamove | Sale, Vận hành | Liên kết orders.shipping |
| 📁 Khuyến mãi `/admin/promotions` | Tạo và quản lý chương trình KM | Marketing, CEO | Áp dụng vào POS + Online |
| 📁 Bảng giá `/admin/pricelists` | Bảng giá theo nhóm KH (sỉ/lẻ/VIP) | CEO, Sale | Override price tại POS |
| 📁 Kênh bán `/admin/sales-channels` | Cấu hình 7 kênh bán + thiết lập commission | Admin | Liên kết với từng order channel |

---

## 📂 3. SẢN PHẨM (6 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Catalog hàng hoá `/admin/catalog` | Master SP - 1 chỗ duy nhất quản lý 2153 SP | Admin SP | products table - assign kho/NCC |
| 📁 Tất cả SP `/admin/products` | Bảng list SP có filter theo brand/category/status | Admin SP, Sale | View only catalog |
| 📁 Danh mục `/admin/categories` | Cây danh mục SP (28 nhóm hiện tại) | Admin SP | Liên kết products.category_id |
| 📁 Danh mục hàng SX `/admin/manufacturing/categories` | Phân loại riêng cho SP tự SX (SAFE KING/WECHA Brand) | Quản lý SX | Subset of products WHERE is_manufactured |
| 📁 Bảo hành `/admin/warranties` | Quản lý chính sách bảo hành (cho máy móc, thiết bị) | Sale, Vận hành | Linked với order_items |
| 📁 Tài sản `/admin/assets` | Quản lý tài sản công ty (máy tính, máy móc) - khấu hao | Kế toán | Khác kho hàng hoá |

---

## 📂 4. KHÁCH HÀNG (8 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Danh sách KH `/admin/customers` | Master KH - tổng hợp từ POS/Online/Shopee | Sale, CSKH | customers table |
| 📁 CRM Dashboard `/admin/crm` | Funnel KH: lead → pros → KH → VIP | Sale lead | customer_lifecycle |
| 📁 Nhóm KH `/admin/customer-groups` | Phân nhóm: Sỉ/Lẻ/VIP/Member để áp bảng giá | Admin KH | customers.group_id |
| 📁 Phân khúc `/admin/customer-segments` | Phân khúc theo hành vi (RFM analysis) | Marketing | customer_segments auto-calc |
| 📁 Chiến dịch CSKH `/admin/care-reminders` | Lịch nhắc CSKH (sinh nhật, kỷ niệm, follow-up) | CSKH | care_tasks |
| 📁 Live Chat `/admin/chatbot/live` | Chat trực tiếp với KH | CSKH 24/7 | chat_messages |
| 📁 Chatbot `/admin/chatbot/config` | Cấu hình bot tự động trả lời | Admin chatbot | chatbot_intents |
| 📁 Theo dõi chat `/admin/conversations` | Lịch sử cuộc hội thoại với KH | CSKH, Quản lý | conversations log |

---

## 📂 5. KHO (13 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Tổng quan kho `/admin/warehouse/dashboard` | Dashboard tồn kho 64 kho × 13 loại | CEO, Quản lý kho | Aggregate inventory |
| 📁 Danh sách kho `/admin/warehouses` | Master kho - 1 chỗ duy nhất | Admin kho | warehouses table |
| 📁 Tồn kho hiện tại `/admin/inventory` | Realtime tồn từng SP từng kho | Tất cả | inventory_stock |
| 📁 Nhập kho `/admin/warehouse/inward` | Phiếu nhập kho NL/TP/Bao bì | NV kho | stock_in transaction |
| 📁 Xuất kho `/admin/warehouse/outward` | Phiếu xuất kho (cho SX, bán, chuyển) | NV kho | stock_out transaction |
| 📁 Chuyển kho `/admin/stock-transfers` | Chuyển hàng giữa kho (VD: nhà máy → chi nhánh) | NV kho | stock_transfer |
| 📁 Kiểm kê `/admin/stock-audits` | Audit định kỳ - so sánh thực tế vs hệ thống | Kế toán + Quản lý kho | stock_audits |
| 📁 Bulk thêm SP vào kho `/admin/warehouses/[id]/products` | Bulk assign nhiều SP vào 1 kho | Admin SP | warehouse_products M2M |
| 📁 Cảnh báo kho `/admin/inventory/rules` | Setup ngưỡng cảnh báo low_stock, expiry | Admin kho | inventory_rules |
| 📁 Đồng bộ tồn kho `/admin/inventory-sync` | Sync tồn giữa POS/Online/Shopee | Admin | sync jobs |
| 📁 Nhà cung cấp `/admin/suppliers` | Master 57 NCC | Mua hàng | suppliers table |
| 📁 Đặt hàng NCC `/admin/purchase-orders` | Tạo đơn đặt hàng NCC (PO) | Mua hàng | purchase_orders |
| 📁 Báo cáo kho `/admin/warehouse/reports` | Báo cáo nhập/xuất/tồn theo kỳ | Quản lý kho | reports.warehouse |

---

## 📂 6. SẢN XUẤT (23 items - 4 dây chuyền OEE 84.2%)

### Sub-group 6A: SX Chính (3)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Dashboard SX `/admin/manufacturing` | OEE realtime 4 dây chuyền, sản lượng hôm nay | Quản lý SX | manufacturing_orders |
| 📁 Lệnh sản xuất `/admin/manufacturing/orders` | Tạo + theo dõi 1654 lệnh SX | NV nhà máy | production_orders |
| 📁 Kế hoạch SX `/admin/manufacturing/planning` | Lập kế hoạch tuần/tháng | Quản lý SX | production_plans |

### Sub-group 6B: Lịch & BOM (4)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Lịch trình máy/ca `/admin/manufacturing/schedule` | Schedule 4 dây chuyền theo ca | Quản lý SX | machine_schedule |
| 📁 Công thức (BOM) `/admin/manufacturing/boms` | 971 dòng BOM per_unit + versioning | Quản lý SX, R&D | bom_per_unit |
| 📁 Định mức tiêu hao `/admin/manufacturing/consumption` | 489 BOM theo mẻ (batch) | Quản lý SX | bom_batch |
| 📁 R&D công thức mới `/admin/manufacturing/rnd` | Phát triển BOM mới, A/B test | R&D | bom drafts |

### Sub-group 6C: Kho SX (4)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Kho NVL (bảo mật) `/admin/manufacturing/warehouse/raw` | 198 NL - ACL CHẶN NV chi nhánh | NV nhà máy | inventory_materials, ACL strict |
| 📁 Tồn bán thành phẩm (WIP) `/admin/manufacturing/warehouse/wip` | Tồn WIP đang SX dở | Quản lý SX | inventory_wip |
| 📁 MRP — nhu cầu NVL `/admin/manufacturing/mrp` | Cảnh báo NL hết, gợi ý đặt hàng | Quản lý SX, Mua hàng | MRP calc - 71/269 NL hiện đang dưới min |
| 📁 Phiếu nhập/xuất SX `/admin/manufacturing/stock-movements` | Phiếu N/X riêng cho SX | NV nhà máy | manufacturing_stock_movements |

### Sub-group 6D: Chất lượng (4)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 QC — Chất lượng `/admin/manufacturing/qc` | 244 mẫu test - kết quả QC | QC | qc_samples |
| 📁 HACCP checkpoints `/admin/manufacturing/haccp` | Checkpoint nhiệt độ, áp suất - chặn SX nếu vượt | QC, Quản lý SX | haccp_checkpoints |
| 📁 Hồ sơ chứng nhận (CO/CQ) `/admin/manufacturing/certificates` | 299 hồ sơ + cảnh báo hết hạn | QC, Pháp lý | certificates - cần S3 storage |
| 📁 Truy xuất lô + Recall `/admin/manufacturing/batches` | Truy xuất ngược TP → NL → NCC | QC, CSKH | manufacturing_batches |

### Sub-group 6E: Vận hành SX (4)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Máy móc thiết bị `/admin/manufacturing/equipment` | 4 dây chuyền + máy phụ trợ | Quản lý SX | equipment master |
| 📁 Bảo trì (CMMS) `/admin/manufacturing/maintenance` | Lịch bảo trì + cảnh báo | KT bảo trì | maintenance_schedule |
| 📁 Ca / tổ SX `/admin/manufacturing/shifts` | Phân ca cho 4 NV nhà máy | Quản lý SX | shifts |
| 📁 SOP & Video quy trình `/admin/manufacturing/sop` | Hướng dẫn quy trình SX | NV nhà máy | sop_videos - cần S3 |

### Sub-group 6F: Cost & Reports (4)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Hao hụt SX `/admin/manufacturing/waste` | Tracking hao hụt từng lệnh + báo cáo | Quản lý SX | manufacturing_scrap (auto Wave 1A) |
| 📁 Giá thành SX `/admin/manufacturing/cost` | Tính giá vốn TP từ BOM + nhân công | Kế toán, CEO | cost_per_product (auto recalc) |
| 📁 Báo cáo SX `/admin/manufacturing/reports` | Báo cáo SX theo tháng/quý | Quản lý SX, CEO | manufacturing_reports |

---

## 📂 7. TÀI CHÍNH (9 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Tổng quan TC `/admin/finance` | Dashboard cash flow, công nợ | Kế toán, CEO | Aggregate finance |
| 📁 Sổ quỹ `/admin/cashbook` | Ghi thu/chi tiền mặt + ngân hàng | Kế toán | cashbook_entries |
| 📁 Đề nghị thanh toán (TT 133) `/admin/finance/payment-requests` | Workflow 3 cấp duyệt: NV → KTT → PGĐ | NV → KTT → PGĐ | payment_requests + Mẫu 05-TT PDF |
| 📁 Công nợ `/admin/debts` | Theo dõi công nợ KH + NCC | Kế toán | customer_debts + supplier_debts |
| 📁 Thanh toán `/admin/payments` | Lịch sử thanh toán | Kế toán | payments log |
| 📁 Hoá đơn ĐT (HĐĐT) `/admin/einvoice` | Phát hành hoá đơn điện tử | Kế toán | einvoices - tích hợp Viettel/VNPT |
| 📁 Cấu hình HĐĐT `/admin/einvoice/providers` | Setup nhà cung cấp HĐĐT | Admin | einvoice_providers |
| 📁 MISA AMIS Export `/admin/finance/misa-export` | Cron 23:00 đêm sync ERP → MISA AMIS | Auto | sync job MISA |
| 📁 MISA AMIS Import `/admin/finance/misa-import` | Import data từ MISA về ERP (đối chiếu) | Kế toán | reconcile MISA |

---

## 📂 8. ĐÀO TẠO (LMS) - 22 items - GROWTH DRIVER 10x

### Sub-group 8A: Dashboard & Khoá học (4)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Dashboard LMS `/admin/lms` | Tổng quan: học viên, lớp đang chạy, doanh thu | Quản lý LMS, CEO | Aggregate LMS |
| 📁 Khoá học `/admin/lms/courses` | 26 khoá - tên, mô tả, học phí, giáo trình | Admin LMS | lms_courses |
| 📁 Đợt học `/admin/lms/semesters` | Đợt mở khoá (tháng 1, 2, 3...) | Admin LMS | lms_semesters |
| 📁 Lớp học `/admin/lms/classes` | Lớp cụ thể trong đợt - sĩ số | Giáo viên, Admin | lms_classes |

### Sub-group 8B: Học viên & GV (5)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Học viên `/admin/lms/students` | Master học viên - 0 hiện tại | Admin LMS | lms_students |
| 📁 Tư vấn `/admin/lms/consultants` | Sale tư vấn khoá học | Sale LMS | consultants |
| 📁 Giáo viên `/admin/lms/teachers` | Master GV (NV nhà máy + thuê ngoài) | Admin LMS | lms_teachers |
| 📁 Phòng học `/admin/lms/rooms` | Quản lý phòng học vật lý | Admin LMS | lms_rooms |
| 📁 CRM Học viên `/admin/lms/crm-students` | Funnel học viên: lead → pros → ĐK | Sale LMS | student_lifecycle |

### Sub-group 8C: Vận hành lớp (5)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Xếp lịch học `/admin/lms/schedule` | Schedule GV-Phòng-Lớp | Admin LMS | lms_schedule |
| 📁 Lịch Calendar `/admin/lms/calendar` | View calendar dạng tuần/tháng | GV, Học viên | calendar view |
| 📁 Điểm danh `/admin/lms/attendance` | Điểm danh từng buổi | GV | lms_attendance |
| 📁 Quản lý thi `/admin/lms/exams` | Quản lý kỳ thi cuối khoá | Admin LMS | lms_exams |
| 📁 Bảng điểm `/admin/lms/grades` | Điểm thi của học viên | GV, Admin | lms_grades |

### Sub-group 8D: Chứng chỉ & Học phí (3)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Cấp chứng chỉ `/admin/lms/cert-issue` | In/cấp chứng chỉ tốt nghiệp | Admin LMS | lms_certificates |
| 📁 Học phí `/admin/lms/tuition` | Theo dõi học phí thu/nợ | Sale + Kế toán | lms_payments |
| 📁 Thống kê `/admin/lms/statistics` | Báo cáo LMS chi tiết | Quản lý LMS | LMS reports |

### Sub-group 8E: Học liệu FnB (5 menu cháu) ⭐
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📄 Môn học `/admin/lms/recipes` | Định nghĩa môn học (vd: "Pha trà sữa") | R&D LMS | lms_recipes |
| 📄 Nguyên liệu `/admin/lms/ingredients` | NL học tập (khác NL SX) | Admin LMS | lms_ingredients |
| 📄 Bán thành phẩm `/admin/lms/semi-products` | BTP cho dạy học | Admin LMS | lms_semi_products |
| 📄 Công thức `/admin/lms/formulas` | Công thức món học - liên kết môn học | R&D LMS | lms_formulas |
| 📄 Giáo án `/admin/lms/curriculum` | Giáo án bài giảng | GV, R&D | lms_curriculum |
| 📄 Làm Menu Quán `/admin/lms/menus` | Tư vấn menu mở quán cho HV | Sale, R&D | lms_menus |

---

## 📂 9. NHÂN SỰ (7 sub-groups)

### Sub-group 9A: HR Master (3)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Tổng quan HR `/admin/hr` | Dashboard HR | HR, CEO | Aggregate HR |
| 📁 Nhân viên `/admin/hr/employees` | Master NV toàn công ty | HR | employees |
| 📁 Phòng ban `/admin/hr/departments` | Cây phòng ban | HR | departments |

### Sub-group 9B: Chấm công (4 menu cháu)
| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📄 Ca làm việc `/admin/hr/shifts` | Định nghĩa ca | HR | hr_shifts |
| 📄 Phân ca `/admin/hr/shift-schedule` | Phân NV vào ca | Quản lý CN | shift_schedule |
| 📄 Chấm công `/admin/hr/attendance` | Chấm công thực tế | NV, HR | attendance log |
| 📄 Báo cáo CC `/admin/hr/attendance-report` | Báo cáo chấm công | HR, Kế toán | attendance reports |

### Sub-group 9C: KPI (7 menu cháu) - chi tiết trong file con
| 📁 KPI `/admin/hr/kpi/...` | KPI từng vị trí + đo lường | HR, Quản lý | kpi_targets, kpi_actuals |

### Sub-group 9D: Lương & Thưởng (6 menu cháu)
| 📁 Lương & Thưởng `/admin/hr/salary, payroll, rewards` | Tính lương + thưởng + thưởng theo KPI | Kế toán | payroll |

### Sub-group 9E: Năng lực & OKR (3 menu cháu)
| 📁 Năng lực & OKR `/admin/hr/competency, okr` | Đánh giá năng lực + OKR quý | HR, CEO | hr_okr |

### Sub-group 9F: Giao việc (5 menu cháu)
| 📁 Giao việc `/admin/hr/tasks, daily-board, work-catalog` | Task management + giao việc hàng ngày | Quản lý CN | tasks |

---

## 📂 10. QUẢNG CÁO (3 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Dashboard Ads `/admin/ads` | Tổng quan FB/Google Ads | Marketing | ads_metrics |
| 📁 Quản lý Leads `/admin/ads/leads` | Quản lý leads từ form/landing page | Marketing, Sale | leads pipeline |
| 📁 Chiến dịch `/admin/campaigns` | Tạo và theo dõi campaign | Marketing | campaigns |

---

## 📂 11. ONLINE (Marketplace) - 5 items

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Kết nối sàn TMĐT `/admin/platforms` | OAuth connect Shopee/Lazada/Tiki | Admin | platform_connections |
| 📄 Shopee `/admin/platform-shopee` | Quản lý đơn Shopee + tồn kho sync | Sale Online | shopee_orders, shopee_inventory |
| 📄 Lazada `/admin/platform-lazada` | Quản lý Lazada | Sale Online | lazada_orders |
| 📄 Tiki `/admin/platform-tiki` | Quản lý Tiki | Sale Online | tiki_orders |
| 📁 Omnichannel `/admin/omnichannel` | Tổng hợp đơn từ 3 sàn về 1 chỗ | Sale Online, CEO | unified order view |

---

## 📂 12. PHÂN PHỐI (DMS) - 5 items - OEM 10x growth

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Tổng quan DMS `/admin/dms` | Dashboard 1-3 chuỗi → target 10+ | CEO, Quản lý DMS | dms_metrics |
| 📁 NPP `/admin/dms/distributors` | Master nhà phân phối | Quản lý DMS | distributors |
| 📁 Vùng miền `/admin/dms/territories` | Phân vùng địa lý cho NPP | Quản lý DMS | territories |
| 📁 Sell-in `/admin/dms/sell-in` | Đơn từ công ty bán cho NPP | Quản lý DMS | sell_in_orders |
| 📁 Sell-out `/admin/dms/sell-out` | Đơn từ NPP bán cho khách lẻ | Quản lý DMS | sell_out_orders |

---

## 📂 13. BÁO CÁO (5 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Báo cáo ngày (CEO Cockpit 8 tab) `/admin/daily-reports` | 8 tabs: Tổng/Bán hàng/SX/Kho/LMS/MKT/TC/So sánh | CEO | Aggregate ALL |
| 📁 Báo cáo bán hàng `/admin/reports` | Báo cáo doanh thu chi tiết | CEO, Quản lý | sales_reports |
| 📁 Doanh thu đa kênh `/admin/reports/online` | Doanh thu 7 kênh: POS/Online/Shopee/Lazada/Tiki/DMS/B2B | CEO | omnichannel_revenue |
| 📁 Tồn kho dashboard `/admin/inventory-dashboard` | Dashboard kho realtime | Quản lý kho | inventory_dashboard |
| 📁 Doanh thu dashboard `/admin/revenue-dashboard` | Dashboard doanh thu realtime | CEO | revenue_dashboard |

---

## 📂 14. MONITOR (5 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Tổng quan monitor `/admin/monitoring` | Health check hệ thống | Admin IT | system_health |
| 📁 Chatbot Log `/admin/monitoring/chatbot` | Log chatbot - tra cứu lỗi | Admin chatbot | chatbot_logs |
| 📁 Thư viện Media `/admin/media` | 1248 file/4.7GB - quản lý chứng từ | Kế toán, NV | media library |
| 📁 Bảng nhận việc `/admin/improvement-requests` | Tickets cải tiến từ NV | CEO, Tech lead | improvement_requests |
| 📁 Second Brain (KB) `/admin/knowledge` | Knowledge base nội bộ | Tất cả | wiki_pages |

---

## 📂 15. HỆ THỐNG (9 items)

| Item | Tính năng | Ai dùng | Liên kết |
|------|-----------|---------|----------|
| 📁 Wiki Hệ Thống `/admin/wiki` | Hướng dẫn dùng ERP | Tất cả | system_wiki |
| 📁 Đơn vị (Companies) `/admin/companies` | 2 đơn vị: Vua An Toàn + Passion Link | Admin | companies (multi-tenant) |
| 📁 Cơ sở dữ liệu (CSDL) `/admin/databases` | Quản lý CSDL kế toán theo loại DN | Admin KT | accounting_databases |
| 📁 Chi nhánh `/admin/branches` | 5 chi nhánh + cấu hình kho/SP/danh mục | Admin | branches + 5 sub-tabs |
| 📁 Tài khoản NV `/admin/users` | Master users + roles | Admin | users |
| 📁 Phân quyền `/admin/roles` | RBAC + ACL theo chi nhánh | Admin | roles + permissions |
| 📁 Menu đồ uống POS `/admin/drinks-menu` | Menu hiển thị tại POS | Quản lý CN | pos_menu |
| 📁 Cấu hình vận chuyển `/admin/shipping/config` | Setup GHN/AhaMove API | Admin | shipping_config |
| 📁 Cài đặt `/admin/settings` | Cài đặt chung hệ thống | Admin | system_settings |

---

## 📊 TỔNG KẾT

```
15 menu CHA (groups)
~100 menu CON (sub-items chính)
~20 menu CHÁU (sub-sub - chỉ có ở Online + LMS Học liệu + HR)
─────────────────────────────────
Tổng: ~120-131 items
```

### Phân chia theo VAI TRÒ chính

| Role | Menu CHÍNH thấy được |
|------|----------------------|
| CEO (Letri) | TẤT CẢ + Dashboard CEO + Báo cáo ngày 8 tab |
| Quản lý Chi nhánh | Bán hàng + Khách hàng + Kho (chi nhánh) + Báo cáo + HR (NV CN) |
| Kế toán | Tài chính + Sổ quỹ + Đề nghị TT + MISA + Báo cáo |
| Kế toán trưởng | Tài chính ALL + Approve workflow + MISA |
| NV Nhà máy SX | Sản xuất ALL + Kho NVL/WIP + QC + HACCP + Truy xuất lô |
| NV POS Chi nhánh | POS + Đơn hàng + Khách hàng (CN) + Tồn kho (CN) |
| Sale Online | Đơn Online + Marketplace + Vận đơn + Khuyến mãi |
| Marketing | Quảng cáo + Live Chat + Chatbot + CRM + Khuyến mãi |
| Giáo viên LMS | LMS Lớp + Điểm danh + Bảng điểm + Calendar |
| Admin LMS | TẤT CẢ LMS + Học liệu FnB + Cấp chứng chỉ |
| HR | Nhân sự + Chấm công + KPI + Lương |
| Admin IT | Hệ thống + Monitor + Phân quyền |

---

## 🎯 ĐÁNH GIÁ TÍNH PHÙ HỢP CÔNG TY

### ✅ TỐT cho công ty 30 mảng:
- Bao trùm 100% nghiệp vụ hiện tại
- Match với 22 bảng schema nhà máy
- Phân quyền rõ theo role
- Workflow TT 133 (đề nghị TT)
- Multi-tenant 2 đơn vị (Đơn vị / CSDL / Chi nhánh)

### ⚠️ CÒN THIẾU (để bổ sung sau):
- B2B Web (nguyenlieuantoan.com) chưa có integration menu riêng
- Live Shopee/TikTok stream - chỉ có Marketplace, chưa có Live Stream
- WECHA Brand premium - chưa tách menu ưu tiên
- OEM scale 1→10 - chỉ có DMS chung

### 🟡 VƯỢT QUY TẮC < 15 children (cần tách):
- Sản xuất: 23 items → ĐÃ TÁCH 6 sub-groups ✅
- LMS: 22 items → ĐÃ TÁCH 5 sub-groups ✅
- HR: 7 sub items với menu cháu nhiều ✅

---

## 💡 LỜI NHẮN OPUS

Sếp,

Đây là **PHÂN TÍCH MENU CHI TIẾT** sếp yêu cầu. Em đã liệt kê:
- 15 menu CHA
- ~100 menu CON
- ~20 menu CHÁU
- Tính năng từng cái
- Ai dùng chính
- Liên kết với data nào

→ Tổng ~131 items.

Sếp xem qua, có gì thiếu/sai em chỉnh ngay.
