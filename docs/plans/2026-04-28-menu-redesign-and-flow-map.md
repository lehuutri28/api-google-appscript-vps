# 🗺 Sơ đồ Menu — Chức năng — Liên kết — Luật design (Wecha ERP)

**Ngày**: 2026-04-28 18:00
**Owner**: Opus orchestrator (em viết, sau khi đọc full sidebar.tsx)
**Trigger**: Letri 28/4 phát hiện trùng "Catalog hàng hoá" x2 trong "Vận hành" + yêu cầu em (Opus) tự vẽ lại sơ đồ trước khi sửa code.

---

## I. SƠ ĐỒ MENU CHUẨN (đề xuất sau khi gộp trùng)

> Theo pattern **MISA AMIS** + quy ước Letri (CSDL=Ổ ĐĨA LƯU + Đơn vị=Pháp nhân).
> Tổng **9 group cha** (giảm từ 16), **~120 item** (giảm từ ~150 do gộp trùng).

```
1. TỔNG QUAN
   └─ /admin (Dashboard CEO)

2. BÁN HÀNG
   ├─ POS Bán hàng                    /pos
   ├─ Đơn hàng tổng                   /admin/all-orders
   ├─ Đơn POS                         /admin/orders
   ├─ Đơn Online                      /admin/online-orders
   ├─ Đơn DMS (sell-out)              /admin/dms/sell-out
   ├─ Đổi/Trả                         /admin/returns
   ├─ Vận đơn                         /admin/shipments
   ├─ Khuyến mãi                      /admin/promotions
   ├─ Bảng giá                        /admin/pricelists
   └─ Kênh bán                        /admin/sales-channels

3. SẢN PHẨM (mới — gom từ Bán hàng + Vận hành cũ)
   ├─ Catalog hàng hoá                /admin/catalog        ⭐ 1 chỗ duy nhất (gộp 2 entry trùng)
   ├─ Tất cả SP                       /admin/products
   ├─ Danh mục                        /admin/categories
   ├─ Danh mục hàng SX (NEW)          /admin/manufacturing/categories
   ├─ Bảo hành                        /admin/warranties
   └─ Tài sản                         /admin/assets

4. KHÁCH HÀNG
   ├─ Danh sách KH                    /admin/customers
   ├─ CRM Dashboard                   /admin/crm
   ├─ Nhóm KH                         /admin/customer-groups
   ├─ Phân khúc                       /admin/customer-segments
   ├─ Chiến dịch CSKH                 /admin/care-reminders
   ├─ Live Chat                       /admin/chatbot/live
   ├─ Chatbot                         /admin/chatbot/config
   └─ Theo dõi chat                   /admin/conversations

5. KHO (gộp "Kho & Tồn" + "Kho Enterprise" → 1 group)
   ├─ Tổng quan kho                   /admin/warehouse/dashboard
   ├─ Danh sách kho                   /admin/warehouses        ⭐ 1 chỗ duy nhất
   ├─ Tồn kho hiện tại                /admin/inventory
   ├─ Nhập kho                        /admin/warehouse/inward
   ├─ Xuất kho                        /admin/warehouse/outward
   ├─ Chuyển kho                      /admin/stock-transfers
   ├─ Kiểm kê                         /admin/stock-audits
   ├─ Bulk thêm SP vào kho (NEW)      /admin/warehouses/[id]/products
   ├─ Cảnh báo kho                    /admin/inventory/rules
   ├─ Đồng bộ tồn kho                 /admin/inventory-sync
   ├─ Nhà cung cấp                    /admin/suppliers
   ├─ Đặt hàng NCC                    /admin/purchase-orders
   └─ Báo cáo kho                     /admin/warehouse/reports

6. SẢN XUẤT (giữ nguyên + thêm mới)
   ├─ Dashboard SX                    /admin/manufacturing
   ├─ Lệnh sản xuất                   /admin/manufacturing/orders
   ├─ Kế hoạch SX                     /admin/manufacturing/planning
   ├─ Lịch trình máy/ca               /admin/manufacturing/schedule
   ├─ Công thức (BOM)                 /admin/manufacturing/boms
   ├─ Định mức tiêu hao               /admin/manufacturing/consumption
   ├─ MRP — nhu cầu NVL               /admin/manufacturing/mrp
   ├─ Phiếu nhập/xuất SX              /admin/manufacturing/stock-movements
   ├─ Kho NVL (bảo mật)               /admin/manufacturing/warehouse/raw  ⭐ ACL chặn NV chi nhánh
   ├─ Tồn bán thành phẩm (WIP)        /admin/manufacturing/warehouse/wip
   ├─ Hao hụt SX                      /admin/manufacturing/waste
   ├─ Giá thành SX                    /admin/manufacturing/cost
   ├─ QC — Chất lượng                 /admin/manufacturing/qc
   ├─ HACCP checkpoints               /admin/manufacturing/haccp
   ├─ Hồ sơ chứng nhận (CO/CQ)        /admin/manufacturing/certificates
   ├─ Truy xuất lô + Recall (NEW)     /admin/manufacturing/batches
   ├─ Máy móc thiết bị                /admin/manufacturing/equipment
   ├─ Bảo trì (CMMS)                  /admin/manufacturing/maintenance
   ├─ Ca / tổ SX                      /admin/manufacturing/shifts
   ├─ R&D công thức mới               /admin/manufacturing/rnd
   ├─ SOP & Video quy trình           /admin/manufacturing/sop
   └─ Báo cáo SX                      /admin/manufacturing/reports

7. TÀI CHÍNH
   ├─ Tổng quan TC                    /admin/finance
   ├─ Sổ quỹ                          /admin/cashbook
   ├─ Đề nghị thanh toán (TT 133)     /admin/finance/payment-requests
   ├─ Công nợ                         /admin/debts
   ├─ Thanh toán                      /admin/payments
   ├─ Hoá đơn ĐT (HĐĐT)               /admin/einvoice
   ├─ Cấu hình HĐĐT                   /admin/einvoice/providers
   ├─ MISA AMIS Export                /admin/finance/misa-export
   └─ MISA AMIS Import                /admin/finance/misa-import

8. ĐÀO TẠO (LMS — gộp tất cả LMS rải rác về 1 group)
   ├─ Dashboard LMS                   /admin/lms
   ├─ Khoá học                        /admin/lms/courses
   ├─ Đợt học                         /admin/lms/semesters
   ├─ Lớp học                         /admin/lms/classes
   ├─ Học viên                        /admin/lms/students
   ├─ Tư vấn                          /admin/lms/consultants
   ├─ Giáo viên                       /admin/lms/teachers
   ├─ Phòng học                       /admin/lms/rooms
   ├─ Xếp lịch học                    /admin/lms/schedule
   ├─ Lịch Calendar                   /admin/lms/calendar
   ├─ Điểm danh                       /admin/lms/attendance
   ├─ Quản lý thi                     /admin/lms/exams
   ├─ Bảng điểm                       /admin/lms/grades
   ├─ Cấp chứng chỉ                   /admin/lms/cert-issue
   ├─ Học phí                         /admin/lms/tuition
   ├─ Thống kê                        /admin/lms/statistics
   ├─ Học liệu FnB
   │   ├─ Môn học                     /admin/lms/recipes
   │   ├─ Nguyên liệu                 /admin/lms/ingredients
   │   ├─ Bán thành phẩm              /admin/lms/semi-products
   │   ├─ Công thức                   /admin/lms/formulas
   │   ├─ Giáo án                     /admin/lms/curriculum
   │   └─ Làm Menu Quán               /admin/lms/menus
   └─ CRM Học viên                    /admin/lms/crm-students

9. NHÂN SỰ
   ├─ Tổng quan HR                    /admin/hr
   ├─ Nhân viên                       /admin/hr/employees
   ├─ Phòng ban                       /admin/hr/departments
   ├─ Chấm công
   │   ├─ Ca làm việc                 /admin/hr/shifts
   │   ├─ Phân ca                     /admin/hr/shift-schedule
   │   ├─ Chấm công                   /admin/hr/attendance
   │   └─ Báo cáo CC                  /admin/hr/attendance-report
   ├─ KPI (7 sub)                     /admin/hr/kpi/...
   ├─ Lương & Thưởng (6 sub)          /admin/hr/salary, payroll, rewards
   ├─ Năng lực & OKR (3 sub)          /admin/hr/competency, okr
   └─ Giao việc (5 sub)               /admin/hr/tasks, daily-board, work-catalog

10. QUẢNG CÁO
    ├─ Dashboard Ads                  /admin/ads
    ├─ Quản lý Leads                  /admin/ads/leads
    └─ Chiến dịch                     /admin/campaigns

11. ONLINE (Marketplace)
    ├─ Kết nối sàn TMĐT               /admin/platforms
    ├─ Marketplace
    │   ├─ Shopee                     /admin/platform-shopee
    │   ├─ Lazada                     /admin/platform-lazada
    │   └─ Tiki                       /admin/platform-tiki
    └─ Omnichannel                    /admin/omnichannel

12. PHÂN PHỐI (DMS)
    ├─ Tổng quan DMS                  /admin/dms
    ├─ NPP                            /admin/dms/distributors
    ├─ Vùng miền                      /admin/dms/territories
    ├─ Sell-in                        /admin/dms/sell-in
    └─ Sell-out                       /admin/dms/sell-out

13. BÁO CÁO (gộp 3 group cũ)
    ├─ Báo cáo ngày (CEO Cockpit 8 tab)  /admin/daily-reports
    ├─ Báo cáo bán hàng                  /admin/reports
    ├─ Doanh thu đa kênh                 /admin/reports/online
    ├─ Tồn kho dashboard                 /admin/inventory-dashboard
    └─ Doanh thu dashboard               /admin/revenue-dashboard

14. MONITOR
    ├─ Tổng quan monitor                 /admin/monitoring
    ├─ Chatbot Log                       /admin/monitoring/chatbot
    ├─ Thư viện Media (chứng từ)         /admin/media
    ├─ Bảng nhận việc                    /admin/improvement-requests
    └─ Second Brain (KB)                 /admin/knowledge

15. HỆ THỐNG
    ├─ Wiki Hệ Thống                     /admin/wiki
    ├─ Đơn vị (Companies — NEW)          /admin/companies
    ├─ Cơ sở dữ liệu (CSDL)              /admin/databases
    ├─ Chi nhánh                         /admin/branches
    ├─ Tài khoản NV                      /admin/users
    ├─ Phân quyền                        /admin/roles
    ├─ Menu đồ uống POS                  /admin/drinks-menu
    ├─ Cấu hình vận chuyển               /admin/shipping/config
    └─ Cài đặt                           /admin/settings
```

---

## II. SƠ ĐỒ CHỨC NĂNG (mỗi item → mục đích — ai dùng)

(File quá dài nếu liệt 120 item. Em chỉ liệt **các item then chốt** + ai dùng. Nhân viên đọc file con `wiki/onboarding/HUONG-DAN-NV-...`)

| Item | Mục đích | Ai dùng chính |
|------|----------|---------------|
| POS | Bán hàng tại quán + thu tiền | Thu ngân |
| Đơn hàng tổng | Xem tất cả đơn 7 kênh trong 1 chỗ | Quản lý |
| Catalog hàng hoá | Master SP — assign kho/NCC | Admin sản phẩm |
| Lệnh sản xuất | Tạo + theo dõi lệnh SX | NV nhà máy |
| Công thức BOM | Định nghĩa NL cho mỗi TP | Quản lý SX |
| MRP | Cảnh báo NL hết → đề xuất đặt | Quản lý SX |
| Sổ quỹ | Ghi thu/chi tiền mặt | Kế toán |
| Đề nghị thanh toán | Workflow 3 cấp duyệt chi (TT 133) | NV → KTT → PGĐ |
| MISA Export | Xuất Excel sang MISA AMIS | Kế toán |
| LMS Lớp học | Quản lý lớp đào tạo | Giáo viên |
| Học phí | Theo dõi học phí thu/nợ | Sale + kế toán |
| Đơn vị | Quản lý pháp nhân (Vua An Toàn / Passion Link) | Admin hệ thống |
| CSDL | Quản lý ổ đĩa lưu theo loại DN (chính/xuất thuế/không HĐ) | Admin hệ thống |
| Chi nhánh | Quản lý 5 chi nhánh + 5 tab (TT/CSDL/Kho/DM/Hàng) | Admin |
| Phân quyền | Gán role cho NV + ACL chi nhánh | Admin |
| Báo cáo ngày (Cockpit) | CEO xem 8 tab tổng hợp 1 phút | CEO |

---

## III. SƠ ĐỒ LIÊN KẾT CHỨC NĂNG (data flow)

```
┌────────────────────────────────────────────────────────────────┐
│  TỔNG SƠ ĐỒ LIÊN KẾT NGHIỆP VỤ                                │
└────────────────────────────────────────────────────────────────┘

[1] CATALOG (master SP)
       │
       ├─→ assign kho ───→ [KHO TỒN] (inventory_stock)
       │                        │
       │                        ├─→ Cảnh báo MRP khi tồn < min
       │                        │
       │                        ├─→ POS query: chỉ show SP có inventory>0 trong kho chi nhánh
       │                        │
       │                        └─→ Ghi vào Cockpit Tab Kho

[2] LỆNH SẢN XUẤT (manufacturing_orders)
       │
       ├── TẠO ─────→ check tồn NL (BOM) — chặn nếu thiếu (Wave 1D)
       │
       ├── BẮT ĐẦU ─→ check HACCP — chặn nếu vượt ngưỡng (Wave 1D)
       │
       └── HOÀN THÀNH ──┬─→ TRỪ kho NL (inventory_stock --)
                        │
                        ├─→ CỘNG kho TP (inventory_stock ++)
                        │
                        ├─→ INSERT manufacturing_scrap (hao hụt auto, Wave 1A)
                        │
                        ├─→ recalcMOCost (giá vốn auto, Wave 1A)
                        │
                        ├─→ INSERT manufacturing_batches (truy xuất lô, Wave 3)
                        │
                        └─→ Emit INVENTORY_UPDATED → POS sync, Cockpit refresh

[3] BÁN HÀNG POS
       │
       ├─→ TRỪ kho TP (inventory_stock --)
       │
       ├─→ INSERT orders + order_items
       │
       ├─→ INSERT cashbook_entry (nếu trả tiền mặt)
       │
       ├─→ INSERT customer (nếu có đăng ký)
       │
       └─→ Cockpit Tab Bán hàng + Tab Tổng quan

[4] ĐỀ NGHỊ THANH TOÁN (TT 133)
       │
       ├─→ TẠO bởi NV → status='pending_kt'
       │
       ├─→ KTT duyệt → status='pending_director'
       │
       ├─→ PGĐ duyệt → status='approved'
       │
       └─→ Kế toán mark-paid → status='paid'
                        │
                        ├─→ INSERT cashbook_entry (chi tiền mặt/CK)
                        │
                        ├─→ Update supplier_debt (nếu trả NCC)
                        │
                        └─→ MISA Export sync (định kỳ hằng ngày)

[5] LMS HỌC VIÊN
       │
       ├─→ ĐĂNG KÝ → INSERT enrollment
       │
       ├─→ THU HỌC PHÍ → INSERT cashbook_entry + lms_payment
       │
       ├─→ ĐIỂM DANH → INSERT lms_attendance (mỗi buổi)
       │
       ├─→ HOÀN THÀNH KHOÁ → CẤP chứng chỉ
       │
       └─→ Cockpit Tab LMS

[6] CHI NHÁNH (5 cái) — Ràng buộc
       │
       ├─→ Mỗi chi nhánh thuộc 1 Đơn vị (Company)
       │
       ├─→ Mỗi chi nhánh ghi vào nhiều CSDL (M2M branch_databases)
       │
       ├─→ Mỗi chi nhánh có các kho (warehouses.branch_id)
       │
       ├─→ Mỗi chi nhánh có các SP cho phép (branch_products M2M)
       │
       ├─→ Mỗi chi nhánh có các category cho phép (branch_categories M2M)
       │
       └─→ Wave 5 ACL: NV chi nhánh CHỈ vào kho của chi nhánh mình
            └─→ NMVAT (nhà máy) — KHÔNG cho NV chi nhánh khác vào kho NL/WIP/TP/BB
```

---

## IV. LUẬT DESIGN (khi thêm menu/chức năng mới)

### Quy tắc 1 — KHÔNG trùng lặp menu
- Mỗi href chỉ xuất hiện **1 LẦN** trong sidebar
- Pre-commit script: `grep "href: '/admin/" sidebar.tsx | sort | uniq -c | awk '$1>1'` phải EMPTY

### Quy tắc 2 — Mỗi chức năng thuộc 1 group cha duy nhất
- KHÔNG đặt LMS vừa ở "Đào tạo" vừa ở "Vận hành > Khoá học" vừa ở "Khách hàng > LMS CRM"
- Nếu cần CROSS-LINK → dùng "shortcut" trong dashboard, KHÔNG sidebar

### Quy tắc 3 — Naming chuẩn MISA
- "Đơn vị" thay "Tenant/Company" — tiếng Việt
- "Cơ sở dữ liệu" / "Dữ liệu kế toán" thay "Database"
- "Chi nhánh" thay "Branch"
- "Kho" thay "Warehouse"
- KHÔNG dùng từ tiếng Anh trong sidebar (trừ kỹ thuật như "POS", "DMS", "MRP", "OEE", "BOM" — viết tắt nghề nghiệp)

### Quy tắc 4 — Permission scope
- Mỗi item có `perm` cụ thể (vd `manufacturing.view`)
- KHÔNG để `perm: null` (trừ trang public như Wiki/Tổng quan)
- Wave 5 ACL kiểm thêm `branch_id` cho item liên quan kho/SX

### Quy tắc 5 — Thêm menu mới phải qua 4 bước
1. **Cập nhật sơ đồ menu** (file này) — đề xuất vị trí + parent
2. **Letri duyệt** vị trí + tên
3. **Thiết kế UI** — mockup HTML
4. **Code** — sau khi mockup duyệt
5. **Verify**: grep duplicate href + test 3 role (admin/manager/staff)

### Quy tắc 6 — Cross-link thay vì duplicate menu
Vd thay vì để "Catalog" ở 2 chỗ, dùng:
- `Vận hành` group có **shortcut card** "Catalog hàng hoá → /admin/catalog" (dạng card trên hub page, KHÔNG sidebar)

### Quy tắc 7 — Group cha đầy đủ thông tin
- Mỗi group có: `label`, `icon`, `perm` (visible khi có perm)
- KHÔNG gán children với count > 15 — cần tách sub-group

### Quy tắc 8 — Cập nhật sơ đồ này khi thêm menu
Mỗi PR thêm menu mới PHẢI:
1. Update file này (Phần I + III nếu có liên kết mới)
2. Update `INFORMATION-ARCHITECTURE.md` nếu có folder mới
3. Update memory `feedback_kieudang_must_commit_immediately.md` nếu có CSS mới

---

## V. ACTION TIẾP THEO (Letri quyết)

| Việc | ETA |
|------|-----|
| Em sửa sidebar.tsx theo sơ đồ đề xuất Phần I (xoá 2 trùng + reorganize 16→9 group) | 1h |
| Letri duyệt từng group → sửa | - |
| Update wiki + memory | 30 phút |

| Anh gõ | Em làm |
|--------|--------|
| **"OK sơ đồ, sửa sidebar"** | Em sửa sidebar.tsx theo Phần I + commit + build verify + xin deploy |
| **"sửa Z trong group X"** | Em chỉnh sơ đồ trước khi sửa code |
| **"đẩy lại Danh mục SX trước"** | Em commit hết file dở + deploy lượt 5 (gồm KieuDang + Danh mục SX + Wave 5 + Operations + Cockpit Shell) — chưa sửa sidebar |

Em đợi anh.
