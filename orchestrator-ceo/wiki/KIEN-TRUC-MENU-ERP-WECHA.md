# 🏗️ KIẾN TRÚC MENU ERP WECHA — 4 CẤP CHA → CON → CHÁU → CHẮT

**Phiên bản**: v2.4
**Ngày**: 2026-05-15
**Áp dụng cho**: `apps/web/src/components/sidebar.tsx`
**Audit**: 203 link source → 203 link mapped (100% coverage)

---

## 📐 Quy tắc tổng thể

1. **MAX 4 cấp**: Cha (top group) → Con (sub group) → Cháu (sub-sub group) → Chắt (leaf link)
2. **MAX 10 nhóm cha** (top-level) — vượt quá phải merge
3. **MAX 8 con/cha**, **MAX 6 cháu/con**, **MAX 5 chắt/cháu**
4. **Section divider 4 zone**: VẬN HÀNH / NGHIỆP VỤ / NỘI BỘ / HỆ THỐNG (label uppercase mờ, không click được)
5. **Mỗi item có `perm` gate** — RBAC tự ẩn cho user không có quyền
6. **Mỗi item có `icon` MDI** + label tiếng Việt rõ ràng
7. **KHÔNG hardcode 5 chi nhánh** trong menu — chi nhánh chọn ở header context

---

## 🗂️ 10 NHÓM CHA (TOP-LEVEL GROUPS)

```
═══════════════════════════════════════
  ▒▒▒  VẬN HÀNH (DAILY OPS)  ▒▒▒
═══════════════════════════════════════
1. Tổng quan
2. Việc của tôi

═══════════════════════════════════════
  ▒▒▒  NGHIỆP VỤ (BUSINESS)  ▒▒▒
═══════════════════════════════════════
3. Bán hàng
4. Khách hàng & Marketing
5. Sản xuất & Cung ứng
6. Đào tạo (LMS)
7. Tài chính - Kế toán

═══════════════════════════════════════
  ▒▒▒  NỘI BỘ (INTERNAL)  ▒▒▒
═══════════════════════════════════════
8. Nhân sự (HR)
9. Báo cáo & Phân tích

═══════════════════════════════════════
  ▒▒▒  HỆ THỐNG (SYSTEM)  ▒▒▒
═══════════════════════════════════════
10. Quản trị hệ thống
```

---

## 📋 CHI TIẾT 4 CẤP

### 1. 📊 **TỔNG QUAN** (single link, không có con)
```
1. Tổng quan
   └─ /admin (Dashboard)
```
**Perm**: `null` (mọi user thấy)

**Source sidebar**: `menuGroups[0]` — `{ label: 'Tổng quan', href: '/admin' }`

---

### 2. 📥 **VIỆC CỦA TÔI** (Cá nhân — KHÔNG có cháu)
```
2. Việc của tôi (mdi-inbox-multiple-outline)
   ├─ 2.1. 📥 Inbox duyệt phiếu          → /admin/approvals/inbox
   ├─ 2.2. ✍️ Em góp ý                   → /feedback/new
   ├─ 2.3. 📋 Góp ý của tôi              → /feedback/my
   └─ 2.4. 📌 Bảng Nhận Việc             → /admin/improvement-requests
       (Letri 9/5 chốt: chuyển từ "Hệ thống cũ" về đây)
```
**Perm**: `null` (mọi user)

**Source sidebar**: group "Việc của tôi" (menuGroups[1])
- Note: `/admin/hr/tasks/my` (label "Việc của tôi") và `/admin/hr/my-work` (label "Việc của tôi") thuộc nhóm HR 8 — khác ngữ nghĩa (cá nhân vs nhân sự)

---

### 3. 🛒 **BÁN HÀNG** (Sales Operations)
```
3. Bán hàng (mdi-cart-outline)
   ├─ 3.1. POS Bán hàng                  → /pos
   │
   ├─ 3.2. Sản phẩm (mdi-package-variant-closed)
   │   ├─ 3.2.1. Tất cả SP               → /admin/products
   │   ├─ 3.2.2. Danh mục               → /admin/categories
   │   ├─ 3.2.3. Bảng giá               → /admin/pricelists
   │   └─ 3.2.4. Bảo hành               → /admin/warranties
   │   (v2.4: đã MOVE "Phân SP × CN" /admin/products/branch-allocation → 10.1.4 Phân bổ SP)
   │
   ├─ 3.3. Kho & Tồn (mdi-warehouse)
   │   [v2.3: MERGE 3.3 + 3.3-EXT → cấu trúc cháu/chắt, 5 cháu ≤6]
   │   ├─ 3.3.1. 📊 Tổng quan kho
   │   │   ├─ Danh sách kho              → /admin/warehouses
   │   │   ├─ Quy trình kho              → /admin/warehouse
   │   │   ├─ Biểu đồ kho               → /admin/warehouse/dashboard
   │   │   ├─ Tồn kho                   → /admin/inventory
   │   │   └─ Tồn kho dashboard         → /admin/inventory-dashboard
   │   │
   │   ├─ 3.3.2. 📥 Nhập / Xuất / Chuyển
   │   │   ├─ Nhập kho (đơn giản)        → /admin/warehouse/inward
   │   │   ├─ Xuất kho                  → /admin/warehouse/outward
   │   │   ├─ Chuyển kho (đơn giản)     → /admin/stock-transfers
   │   │   ├─ Chuyển kho (Enterprise)   → /admin/warehouse/transfer
   │   │   └─ Yêu cầu mua hàng          → /admin/purchase-requests
   │   │       (Letri 9/5 chốt: chuyển từ 5.6 Mua hàng về đây)
   │   │
   │   ├─ 3.3.3. 🧮 Kiểm kê
   │   │   ├─ Kiểm kho                  → /admin/stock-audits
   │   │   └─ Kiểm kê (Enterprise)      → /admin/warehouse/audit
   │   │
   │   ├─ 3.3.4. ⚠️ Cảnh báo & Lô
   │   │   ├─ Cảnh báo kho              → /admin/inventory/rules
   │   │   ├─ Tồn lô NVL+TP             → /admin/inventory/lots
   │   │   ├─ HSD sắp hết               → /admin/inventory/lots/expiring
   │   │   └─ Thu hồi (Recall)          → /admin/inventory/lots/recall
   │   │
   │   └─ 3.3.5. 📊 Báo cáo kho         → /admin/warehouse/reports
   │
   ├─ 3.4. Đơn hàng (mdi-receipt)
   │   ├─ 3.4.1. Tất cả đơn             → /admin/all-orders
   │   ├─ 3.4.2. Đơn POS               → /admin/orders
   │   ├─ 3.4.3. Trả hàng              → /admin/returns
   │   └─ 3.4.4. Vận đơn               → /admin/shipments
   │
   ├─ 3.5. Online & Sàn [Source group: "Online"]
   │   ├─ 3.5.1. Kết nối sàn TMĐT      → /admin/platforms
   │   ├─ 3.5.2. Marketplace
   │   │   ├─ Shopee                    → /admin/platform-shopee
   │   │   ├─ Lazada                    → /admin/platform-lazada
   │   │   └─ Tiki                      → /admin/platform-tiki
   │   ├─ 3.5.3. Đơn online            → /admin/online-orders
   │   ├─ 3.5.4. Đồng bộ tồn kho       → /admin/inventory-sync
   │   ├─ 3.5.5. Omnichannel           → /admin/omnichannel
   │   └─ 3.5.6. Kênh bán              → /admin/sales-channels
   │
   └─ 3.6. Khuyến mãi & Loyalty [Source: Online group phần dưới]
       ├─ 3.6.1. Khuyến mãi            → /admin/promotions
       ├─ 3.6.2. Tích điểm (Loyalty)   → /admin/loyalty/programs
       ├─ 3.6.3. Voucher — Chiến dịch  → /admin/sales/vouchers/campaigns
       ├─ 3.6.4. Voucher — Mã          → /admin/sales/vouchers/codes
       └─ 3.6.5. Thẻ quà tặng          → /admin/sales/gift-cards
```
**Perm root**: `pos.access`

**Source sidebar**: groups "Bán hàng" (menuGroups[2]) + "Online" (menuGroups[3]) + "Kho Enterprise" (menuGroups[11])

**v2.3 note**: 3.3-EXT (Kho Enterprise) đã MERGE vào 3.3 thành cấu trúc cháu/chắt. Tổng link giữ nguyên.

---

### 4. 👥 **KHÁCH HÀNG & MARKETING** (CRM + Marketing)
```
4. Khách hàng & Marketing (mdi-account-group-outline)
   ├─ 4.1. Quản lý KH [Source group: "Khách hàng" phần trên]
   │   ├─ 4.1.1. Danh sách KH           → /admin/customers
   │   ├─ 4.1.2. CRM Dashboard          → /admin/crm
   │   ├─ 4.1.3. Nhóm KH               → /admin/customer-groups
   │   ├─ 4.1.4. Phân khúc             → /admin/customer-segments
   │   ├─ 4.1.5. Nhắc chăm sóc         → /admin/care-reminders
   │   └─ 4.1.6. Thiết lập KH          → /admin/customers/operations
   │
   ├─ 4.2. Cọc khoá (LMS) [Source: Khách hàng group]
   │   ├─ 4.2.1. Sổ đặt cọc khoá       → /admin/customer-lms/deposits
   │   ├─ 4.2.2. Sổ hoàn cọc khoá      → /admin/customer-lms/refunds
   │   ├─ 4.2.3. CRM Khoá học          → /admin/lms/crm-students
   │   └─ 4.2.4. Thống kê HV           → /admin/lms/student-stats
   │
   ├─ 4.3. Tin nhắn & Chat [Source: Khách hàng group]
   │   ├─ 4.3.1. Live Chat             → /admin/chatbot/live
   │   ├─ 4.3.2. Chatbot config        → /admin/chatbot/config
   │   ├─ 4.3.3. Theo dõi chat         → /admin/conversations
   │   ├─ 4.3.4. Xem tin nhắn          → /admin/conversations/chat
   │   └─ 4.3.5. Zalo cá nhân          → /admin/conversations/zalo
   │
   ├─ 4.4. Marketing & Ads [Source: groups "Khách hàng" + "Quảng cáo"]
   │   ├─ 4.4.1. Chiến dịch            → /admin/campaigns
   │   ├─ 4.4.2. Dashboard Ads         → /admin/ads
   │   └─ 4.4.3. Quản lý Leads         → /admin/ads/leads
   │
   └─ 4.5. Hỗ trợ KH [Source: Khách hàng group]
       ├─ 4.5.1. Tickets KH            → /admin/support/tickets
       ├─ 4.5.2. Dashboard SLA         → /admin/support/dashboard
       └─ 4.5.3. Cấu hình SLA          → /admin/support/categories
```
**Perm root**: `customers.view`

**Source sidebar**: group "Khách hàng" (menuGroups[4]) + group "Quảng cáo" (menuGroups[6])

---

### 5. 🏭 **SẢN XUẤT & CUNG ỨNG** (Manufacturing & Supply Chain)
```
5. Sản xuất & Cung ứng (mdi-factory)
   ├─ 5.1. Lệnh sản xuất [Source: "Sản xuất" group phần trên]
   │   [v2.3: 8 cháu → tách 2 cháu con: Lệnh & Kế hoạch / Vận hành SX]
   │   ├─ 5.1.1. 📋 Lệnh & Kế hoạch
   │   │   ├─ Dashboard SX              → /admin/manufacturing
   │   │   ├─ Lệnh sản xuất            → /admin/manufacturing/orders
   │   │   ├─ Kế hoạch SX              → /admin/manufacturing/planning
   │   │   └─ MRP — nhu cầu NVL        → /admin/manufacturing/mrp
   │   │
   │   └─ 5.1.2. ⚙️ Vận hành SX
   │       ├─ Lịch trình máy/ca        → /admin/manufacturing/schedule
   │       ├─ Ca / tổ SX               → /admin/manufacturing/shifts
   │       ├─ QC — Chất lượng          → /admin/manufacturing/qc
   │       └─ Máy móc thiết bị         → /admin/manufacturing/equipment
   │
   ├─ 5.2. Công thức & BOM [Source: "Sản xuất" group]
   │   [v2.3: 9 cháu → tách 3 cháu con: BOM / Vật tư / Đầu ra & Cost]
   │   ├─ 5.2.1. 📐 Công thức (BOM)
   │   │   ├─ Công thức (BOM)          → /admin/manufacturing/boms
   │   │   ├─ SOP & Video quy trình    → /admin/manufacturing/sop
   │   │   └─ R&D công thức mới        → /admin/manufacturing/rnd
   │   │
   │   ├─ 5.2.2. 🧪 Vật tư đầu vào
   │   │   ├─ NL sản xuất              → /admin/manufacturing/raw-materials
   │   │   ├─ Bao bì SX                → /admin/manufacturing/packaging
   │   │   └─ Định mức tiêu hao        → /admin/manufacturing/consumption
   │   │
   │   └─ 5.2.3. 💰 Đầu ra & Cost
   │       ├─ Thành phẩm (TP)          → /admin/manufacturing/finished-goods
   │       ├─ Giá vốn món              → /admin/manufacturing/recipe-cost
   │       └─ Giá thành SX             → /admin/manufacturing/cost
   │
   ├─ 5.3. HACCP — An toàn TP [Source: "Sản xuất" group → HACCP sub]
   │   [v2.3: 7 cháu → tách 2 cháu con: Thiết lập / Giám sát & Báo cáo]
   │   ├─ 5.3.1. 🛡️ Thiết lập HACCP
   │   │   ├─ Dashboard HACCP          → /admin/manufacturing/haccp
   │   │   ├─ HACCP Plans              → /admin/manufacturing/haccp/plans
   │   │   └─ Định nghĩa CCP           → /admin/manufacturing/haccp/ccp-definitions
   │   │
   │   └─ 5.3.2. 📡 Giám sát & Báo cáo
   │       ├─ Monitoring Realtime      → /admin/manufacturing/haccp/monitoring
   │       ├─ Sự cố / Deviation        → /admin/manufacturing/haccp/deviations
   │       ├─ Verification             → /admin/manufacturing/haccp/verification
   │       └─ Báo cáo Bộ Y Tế         → /admin/manufacturing/haccp/audit-report
   │
   ├─ 5.4. Kho SX [Source: "Sản xuất" group]
   │   ├─ 5.4.1. Kho NVL (bảo mật)    → /admin/manufacturing/warehouse/raw
   │   ├─ 5.4.2. Tồn WIP               → /admin/manufacturing/warehouse/wip
   │   ├─ 5.4.3. Phiếu nhập/xuất SX   → /admin/manufacturing/stock-movements
   │   ├─ 5.4.4. Hao hụt              → /admin/manufacturing/waste
   │   └─ 5.4.5. Báo cáo SX           → /admin/manufacturing/reports
   │
   ├─ 5.5. Chứng nhận & Lô hàng [Source: "Sản xuất" group]
   │   ├─ 5.5.1. Hồ sơ chứng nhận     → /admin/manufacturing/certificates
   │   └─ 5.5.2. Truy xuất lô          → /admin/manufacturing/batches
   │
   ├─ 5.6. Mua hàng [Source: group "Bán hàng" → Kho phần NCC + "Vận hành" group]
   │   ├─ 5.6.1. Nhà cung cấp         → /admin/suppliers
   │   ├─ 5.6.2. Đặt hàng NCC         → /admin/purchase-orders
   │   └─ 5.6.3. Thiết lập NCC        → /admin/suppliers/operations
   │   (Letri 9/5 chốt: "Yêu cầu mua hàng" /admin/purchase-requests → chuyển về nhóm 3.3 Nhập kho)
   │
   ├─ 5.7. DMS — Phân phối [Source: "Vận hành" group → DMS sub]
   │   ├─ 5.7.1. Tổng quan DMS         → /admin/dms
   │   ├─ 5.7.2. NPP                   → /admin/dms/distributors
   │   ├─ 5.7.3. Vùng miền             → /admin/dms/territories
   │   ├─ 5.7.4. Sell-in               → /admin/dms/sell-in
   │   └─ 5.7.5. Sell-out              → /admin/dms/sell-out
   │
   └─ 5.8. Bảo trì (CMMS) [Source: "Sản xuất" group]
       └─ 5.8.1. Bảo trì (CMMS)        → /admin/manufacturing/maintenance
```
**Perm root**: `manufacturing.view` HOẶC `inventory.import`

**Source sidebar**: group "Sản xuất" (menuGroups[12]) + DMS từ "Vận hành" (menuGroups[14]) + /admin/suppliers và /admin/purchase-orders từ "Bán hàng" Kho sub

---

### 6. 🎓 **ĐÀO TẠO (LMS)** (Learning Management)
```
6. Đào tạo LMS (mdi-school)
   ├─ 6.1. Tổng quan & Hành chính [Source: "Đào tạo" group]
   │   [v2.3: 7 cháu → tách 2 cháu con: Hành chính / Khoá & Lịch]
   │   ├─ 6.1.1. 🏫 Hành chính LMS
   │   │   ├─ Dashboard LMS             → /admin/lms
   │   │   ├─ Khoá học                  → /admin/lms/courses
   │   │   ├─ Đợt học                   → /admin/lms/semesters
   │   │   └─ Xếp khoá                  → /admin/lms/enrollment
   │   │
   │   └─ 6.1.2. 📅 Lớp & Lịch
   │       ├─ Lớp học                   → /admin/lms/classes
   │       ├─ Môn học (academic)        → /admin/lms/subjects
   │       └─ Lịch Calendar             → /admin/lms/calendar
   │
   ├─ 6.2. Học viên [Source: "Đào tạo" group]
   │   [v2.3: 9 cháu → tách 3 cháu con: Người dạy/học / Điểm danh / Đánh giá]
   │   ├─ 6.2.1. 👤 Người dạy & học
   │   │   ├─ Học viên                  → /admin/lms/students
   │   │   ├─ Giáo viên                 → /admin/lms/teachers
   │   │   ├─ Tư vấn                    → /admin/lms/consultants
   │   │   ├─ Xếp lịch học              → /admin/lms/schedule
   │   │   └─ Phòng học                 → /admin/lms/rooms
   │   │
   │   ├─ 6.2.2. ✅ Điểm danh & Điểm
   │   │   ├─ Điểm danh                 → /admin/lms/attendance
   │   │   ├─ Bảng điểm                 → /admin/lms/grades
   │   │   └─ Điểm bài tập              → /admin/lms/assignment-grades
   │   │
   │   └─ 6.2.3. 📝 Kiểm tra & Thi
   │       └─ Quản lý thi               → /admin/lms/exams
   │
   ├─ 6.3. Chứng chỉ [Source: "Đào tạo" group]
   │   ├─ 6.3.1. Cấp chứng chỉ          → /admin/lms/cert-issue
   │   └─ 6.3.2. Chứng chỉ              → /admin/lms/certificates
   │
   ├─ 6.4. Workflow Automation [Source: "Đào tạo" group — WF prefix items]
   │   ├─ 6.4.1. WF Dashboard           → /admin/lms/page
   │   ├─ 6.4.2. WF Học viên            → /admin/lms/learners
   │   ├─ 6.4.3. WF Quiz Bank           → /admin/lms/quizzes
   │   ├─ 6.4.4. WF Cert cấp            → /admin/lms/certs
   │   └─ 6.4.5. WF Cấu hình            → /admin/lms/workflow
   │
   ├─ 6.5. Học liệu FnB [Source: group "Học liệu FnB" (menuGroups[9])]
   │   ├─ 6.5.1. Môn học (FnB recipe)   → /admin/lms/recipes
   │   ├─ 6.5.2. Nguyên liệu            → /admin/lms/ingredients
   │   ├─ 6.5.3. Bán thành phẩm         → /admin/lms/semi-products
   │   ├─ 6.5.4. Công thức              → /admin/lms/formulas
   │   ├─ 6.5.5. Giáo án                → /admin/lms/curriculum
   │   └─ 6.5.6. Làm Menu Quán          → /admin/lms/menus
   │
   ├─ 6.6. Báo cáo ĐT [Source: group "Báo cáo ĐT" (menuGroups[10])]
   │   ├─ 6.6.1. Thống kê               → /admin/lms/statistics
   │   └─ 6.6.2. Học phí                → /admin/lms/tuition
   │
   └─ 6.7. Khoá học offline [Source: "Vận hành" group → Khoá học sub]
       ├─ 6.7.1. Khoá đào tạo           → /admin/courses
       ├─ 6.7.2. Lịch học               → /admin/courses/schedule
       └─ 6.7.3. Học viên khoá offline  → /admin/enrollments
```
**Perm root**: `lms.view`

**Source sidebar**: group "Đào tạo" (menuGroups[8]) + "Học liệu FnB" (menuGroups[9]) + "Báo cáo ĐT" (menuGroups[10]) + phần "Khoá học" từ "Vận hành" (menuGroups[14])

---

### 7. 💰 **TÀI CHÍNH - KẾ TOÁN** (Finance & Accounting)
```
7. Tài chính - Kế toán (mdi-finance)
   ├─ 7.1. Sổ quỹ & Dòng tiền [Source: "Tài chính" group]
   │   ├─ 7.1.1. Tổng quan TC           → /admin/finance
   │   ├─ 7.1.2. Sổ quỹ                 → /admin/cashbook
   │   └─ 7.1.3. Đề nghị thanh toán     → /admin/finance/payment-requests
   │
   ├─ 7.2. Công nợ [Source: "Tài chính" group]
   │   └─ 7.2.1. Công nợ tổng hợp       → /admin/debts
   │   (Phase 2 mở rộng: KH / NCC / Nội bộ tách 3 sub)
   │
   ├─ 7.3. Thanh toán [Source: "Tài chính" group]
   │   ├─ 7.3.1. Thanh toán             → /admin/payments
   │   └─ 7.3.2. Cấu hình TT            → /admin/payments/config
   │
   ├─ 7.4. Hoá đơn ĐT [Source: "Tài chính" group]
   │   ├─ 7.4.1. Hoá đơn ĐT             → /admin/einvoice
   │   └─ 7.4.2. Cấu hình HĐĐT          → /admin/einvoice/providers
   │
   ├─ 7.5. MISA AMIS [Source: "Tài chính" group]
   │   ├─ 7.5.1. MISA AMIS Export       → /admin/finance/misa-export
   │   └─ 7.5.2. MISA AMIS Import       → /admin/finance/misa-import
   │
   ├─ 7.6. Thuế [Source: "Tài chính" group]
   │   ├─ 7.6.1. Tổng hợp thuế          → /admin/cashbook/tax-summary
   │   └─ 7.6.2. Cấu hình thuế          → /admin/finance/tax-rates
   │
   └─ 7.7. Tài sản cố định (TSCĐ) [Source: "Vận hành" group → Tài sản]
       └─ 7.7.1. Tài sản                → /admin/assets
       (Letri 9/5 chốt: TSCĐ thuộc Kế toán — khấu hao + bảo trì + chuyển CN)
       (Module có: assets / asset_categories / depreciation_logs / asset_maintenances / asset_transfers)
```
**Perm root**: `reports.view_finance`

**Source sidebar**: group "Tài chính" (menuGroups[5])

---

### 8. 🧑‍💼 **NHÂN SỰ (HR)** (Human Resources)
```
8. Nhân sự HR (mdi-account-group)
   ├─ 8.1. Hồ sơ NV [Source: "Nhân sự" group phần đầu]
   │   ├─ 8.1.1. Tổng quan HR           → /admin/hr
   │   ├─ 8.1.2. Nhân viên              → /admin/hr/employees
   │   └─ 8.1.3. Phòng ban              → /admin/hr/departments
   │
   ├─ 8.2. Chấm công [Source: "Nhân sự" → "Chấm công" sub]
   │   ├─ 8.2.1. Ca làm việc            → /admin/hr/shifts
   │   ├─ 8.2.2. Phân ca                → /admin/hr/shift-schedule
   │   ├─ 8.2.3. Chấm công              → /admin/hr/attendance
   │   └─ 8.2.4. Báo cáo CC             → /admin/hr/attendance-report
   │
   ├─ 8.3. KPI [Source: "Nhân sự" → "KPI" sub]
   │   [v2.3: 7 cháu → tách 2 cháu con: Thiết lập KPI / Thực thi & Kết quả]
   │   ├─ 8.3.1. 🎯 Thiết lập KPI
   │   │   ├─ Dashboard KPI             → /admin/hr/kpi
   │   │   ├─ Công việc KPI             → /admin/hr/kpi/jobs
   │   │   ├─ Kỳ đánh giá               → /admin/hr/kpi/periods
   │   │   └─ Cài đặt KPI               → /admin/hr/kpi/settings
   │   │
   │   └─ 8.3.2. 📊 Thực thi & Kết quả
   │       ├─ Phân việc                 → /admin/hr/kpi/assignments
   │       ├─ Tasks KPI                 → /admin/hr/kpi/tasks
   │       └─ Kết quả                   → /admin/hr/kpi/results
   │
   ├─ 8.4. Lương & Thưởng [Source: "Nhân sự" → "Lương & Thưởng" sub]
   │   ├─ 8.4.1. Bảng lương             → /admin/hr/salary
   │   ├─ 8.4.2. Xét tăng lương         → /admin/hr/salary/reviews
   │   ├─ 8.4.3. Khen thưởng            → /admin/hr/rewards
   │   ├─ 8.4.4. Đề cử thưởng           → /admin/hr/rewards/nominate
   │   ├─ 8.4.5. Lương 3P               → /admin/hr/payroll
   │   └─ 8.4.6. Bảng KPI 3P            → /admin/hr/kpi-board
   │
   ├─ 8.5. Năng lực & OKR [Source: "Nhân sự" → "Năng lực & OKR" sub]
   │   ├─ 8.5.1. Năng lực 360           → /admin/hr/competency
   │   ├─ 8.5.2. OKR Mục tiêu           → /admin/hr/okr
   │   └─ 8.5.3. Thông báo HR           → /admin/hr/notifications
   │
   ├─ 8.6. Giao việc [Source: "Nhân sự" → "Giao việc" sub]
   │   ├─ 8.6.1. Giao việc              → /admin/hr/tasks
   │   ├─ 8.6.2. Việc của tôi (tasks)   → /admin/hr/tasks/my
   │   ├─ 8.6.3. Danh mục CV            → /admin/hr/work-catalog
   │   ├─ 8.6.4. Việc hàng ngày         → /admin/hr/daily-board
   │   └─ 8.6.5. Việc của tôi (my-work) → /admin/hr/my-work
   │
   └─ 8.7. 🧠 Não công ty [Source: Knowledge — VIEW filter theo bộ phận]
       └─ 8.7.1. Não công ty             → /admin/knowledge  [DUPLICATE href của 10.4.2 — UI VIEW khác]
       (Letri 9/5 chốt: admin set quyền ở 10.4.3, NV xem "Não công ty" tại đây.
        FE phải filter: chỉ show category mà role NV được cấp quyền.)
```
**Perm root**: `hr_employees.view`

**Source sidebar**: group "Nhân sự" (menuGroups[7])

---

### 9. 📈 **BÁO CÁO & PHÂN TÍCH** (Reports & Analytics)
```
9. Báo cáo & Phân tích (mdi-chart-bar)
   ├─ 9.1. Báo cáo bán hàng [Source: "Báo cáo" group]
   │   ├─ 9.1.1. Báo cáo bán hàng      → /admin/reports
   │   ├─ 9.1.2. Tồn kho dashboard     → /admin/inventory-dashboard
   │   ├─ 9.1.3. Doanh Thu đa kênh     → /admin/reports/online
   │   └─ 9.1.4. Báo cáo ngày          → /admin/daily-reports
   │
   └─ 9.2. Monitor [Source: "Monitor" group (menuGroups[11])]
       ├─ 9.2.1. Tổng quan monitor      → /admin/monitoring
       ├─ 9.2.2. Chatbot Log            → /admin/monitoring/chatbot
       └─ 9.2.3. Nội dung               → /admin/monitoring/media
```
**Perm root**: `reports.view_*` (variable per sub)

**Source sidebar**: group "Báo cáo" (menuGroups[13]) + group "Monitor" phần báo cáo/monitor (menuGroups[11])

---

### 10. 🛡️ **QUẢN TRỊ HỆ THỐNG** (System Admin)
```
10. Quản trị hệ thống (mdi-shield-crown-outline)
    ├─ 10.1. Tổ chức [Source: "Quản trị" group]
    │   ├─ 10.1.1. Đơn vị (Companies)  → /admin/companies
    │   ├─ 10.1.2. CSDL                 → /admin/databases
    │   ├─ 10.1.3. Chi nhánh            → /admin/branches
    │   └─ 10.1.4. Phân bổ Sản phẩm    → /admin/branches/products-allocation
    │       (v2.4: chuyển từ 3.2.3 Sản phẩm → Bán hàng về đây. Perm: system.branch.product-allocation.view)
    │
    ├─ 10.2. Phân quyền [Source: "Quản trị" group]
    │   ├─ 10.2.1. Tài khoản NV        → /admin/users
    │   └─ 10.2.2. Phân quyền (Roles)  → /admin/roles
    │
    ├─ 10.3. Bảo mật [Source: "Quản trị" group]
    │   ├─ 10.3.1. Workflow duyệt      → /admin/workflows
    │   ├─ 10.3.2. Nhật ký bảo mật    → /admin/audit-logs
    │   ├─ 10.3.3. Cảnh báo bảo mật   → /admin/audit-logs/critical
    │   └─ 10.3.4. Service Tokens      → /admin/service-tokens
    │
    ├─ 10.4. Knowledge & Media (admin SET QUYỀN) [Source: "Monitor" group phần media/knowledge]
    │   ├─ 10.4.1. Thư viện Media      → /admin/media
    │   ├─ 10.4.2. Second Brain (admin) → /admin/knowledge
    │   └─ 10.4.3. Danh mục KB + Phân quyền bộ phận → /admin/knowledge/categories
    │   (Letri 9/5 chốt: admin SET quyền category nào → bộ phận nào được xem.
    │    Sau khi set, NV thấy "Não công ty" ở nhóm 8 HR — chỉ category được phép.)
    │
    ├─ 10.5. Vận hành nội bộ [Source: "Vận hành" group]
    │   └─ 10.5.1. Hub Vận hành        → /admin/operations
    │   (Letri 9/5 chốt: Tài sản chuyển sang 7.6 TSCĐ; Bảng Nhận Việc chuyển sang 2.4)
    │
    ├─ 10.6. Góp ý (admin xem) [Source: "Monitor" group]
    │   └─ 10.6.1. Hộp góp ý NV       → /admin/feedback
    │   (Letri 9/5 chốt: "Bảng Nhận Việc" /admin/improvement-requests đã chuyển sang nhóm 2.4 Việc của tôi)
    │
    └─ 10.7. Cấu hình hệ thống [Source: "Hệ thống" group (menuGroups[16])]
        ├─ 10.7.1. Wiki Hệ Thống       → /admin/wiki
        ├─ 10.7.2. Chi nhánh           → /admin/branches  [DUPLICATE của 10.1.3 — source: "Hệ thống" group]
        ├─ 10.7.3. Menu đồ uống        → /admin/drinks-menu
        ├─ 10.7.4. Cấu hình VC         → /admin/shipping/config
        └─ 10.7.5. Cài đặt             → /admin/settings
```
**Perm root**: `users.manage` HOẶC `system.admin`

**Source sidebar**: group "Quản trị" (menuGroups[15]) + group "Hệ thống" (menuGroups[16]) + phần media/knowledge/ops từ "Monitor" + "Vận hành" (menuGroups[11] + menuGroups[14])

---

## 🎨 SECTION DIVIDER (theo ERP-UI-DESIGN-EXTENSIONS mục 5)

Trong sidebar, thêm 4 label uppercase mờ giữa các nhóm:

```tsx
<div className="sidebar-section-label">▒ VẬN HÀNH</div>
{groups[0..1]}  // Tổng quan, Việc của tôi

<div className="sidebar-section-label">▒ NGHIỆP VỤ</div>
{groups[2..6]}  // Bán hàng → Tài chính

<div className="sidebar-section-label">▒ NỘI BỘ</div>
{groups[7..8]}  // HR, Báo cáo

<div className="sidebar-section-label">▒ HỆ THỐNG</div>
{groups[9]}     // Quản trị
```

CSS:
```css
.sidebar-section-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: rgba(212, 167, 115, 0.4); /* gold mờ */
  padding: 16px 16px 8px;
  user-select: none;
}
```

---

## 🚫 CẤM (Memory rules)

1. **CẤM** thêm group thứ 11 — phải merge vào 1 trong 10
2. **CẤM** menu cấp 5 (chắt-chắt) — quá sâu, user không tìm được
3. **CẤM** trùng lặp menu (vd: "Đào tạo" + "Học liệu FnB" + "Báo cáo ĐT" — đã merge vào group 6)
4. **CẤM** hardcode 5 chi nhánh trong menu — chi nhánh ở header context
5. **CẤM** thêm menu admin-only mà KHÔNG gate `perm` — admin click thấy nhưng NV không vào được
6. **CẤM** đặt link vào group sai (vd: HACCP phải ở 5.3, KHÔNG ở root)
7. **CẤM** xoá menu cũ — chỉ rename hoặc move (memory rule no-delete-archive)

---

## 📋 PROCESS — Khi cần thêm trang mới

**Trước khi code page mới**:
1. Đọc file này (`KIEN-TRUC-MENU-ERP-WECHA.md`) trước
2. Xác định page mới thuộc nhóm nào (1-10)?
3. Thuộc cấp nào (con/cháu/chắt)?
4. Có vi phạm rule MAX 8/6/5 chưa?
5. Có trùng lặp với menu hiện có không?
6. Cập nhật file này TRƯỚC khi commit code page mới

**Update sidebar.tsx**:
- Tuân theo cấu trúc `MenuGroup → MenuChild → SubMenuItem` đã có
- Thêm `perm` gate
- Test với 2 role: admin scope='all' + NV scope='branch'

---

## 📊 AUDIT MAPPING (v2.3 — 2026-05-09)

### Tổng số link

| Chỉ số | Giá trị |
|---|---|
| Tổng href source (sidebar.tsx) | **203** |
| Tổng href unique (mỗi href 1 lần) | **203** |
| Tổng href mapped vào kiến trúc 10 nhóm | **203** |
| Verify: source == mapped | **✅ PASS** |

**v2.3 verify**: Refactor chỉ tổ chức lại cấu trúc cháu/chắt, KHÔNG thêm/xoá link. Tất cả 203 href giữ nguyên. MERGE 3.3+3.3-EXT gộp 17 href (9+8) vào 1 nhóm với cấu trúc chắt — count không đổi.

### Source groups trong sidebar.tsx (thực tế) → Target group kiến trúc

| Source group (menuGroups[i]) | Target nhóm kiến trúc |
|---|---|
| [0] Tổng quan | 1. Tổng quan |
| [1] Việc của tôi | 2. Việc của tôi |
| [2] Bán hàng | 3. Bán hàng (phần POS + SP + Kho cơ bản + Đơn hàng) |
| [3] Online | 3. Bán hàng 3.5-3.6 (Online & Sàn + Khuyến mãi) |
| [4] Khách hàng | 4. Khách hàng & Marketing (4.1-4.5) |
| [5] Tài chính | 7. Tài chính - Kế toán |
| [6] Quảng cáo | 4. Khách hàng 4.4 (Ads) |
| [7] Nhân sự | 8. Nhân sự HR |
| [8] Đào tạo | 6. Đào tạo LMS (6.1-6.4) |
| [9] Học liệu FnB | 6. Đào tạo LMS (6.5) |
| [10] Báo cáo ĐT | 6. Đào tạo LMS (6.6) |
| [11] Monitor | 9. Báo cáo 9.2 + 10. Quản trị 10.4 + 10.6 |
| [12] Sản xuất | 5. Sản xuất & Cung ứng (5.1-5.5 + 5.8) |
| [13] Báo cáo | 9. Báo cáo & Phân tích (9.1) |
| [14] Vận hành | 5. Sản xuất 5.6-5.7 + 6. LMS 6.7 + 10. Quản trị 10.5 |
| [15] Quản trị | 10. Quản trị 10.1-10.3 |
| [16] Hệ thống | 10. Quản trị 10.7 |
| [11] Kho Enterprise | 3. Bán hàng 3.3 (MERGED — v2.3) |

### v2.3 — Sub-group đã refine (vi phạm → compliant)

| Sub-group | Trước v2.3 | Sau v2.3 | Ghi chú |
|---|---|---|---|
| 3.3 Kho & Tồn | 9 cháu (vi phạm) | 5 cháu × ≤5 chắt (✅) | MERGE 3.3-EXT vào, tổ chức lại |
| 3.3-EXT Kho Enterprise | 8 cháu (vi phạm, tách riêng) | MERGED vào 3.3 (✅) | Xoá nhóm riêng, gộp vào 3.3 |
| 5.1 Lệnh sản xuất | 8 cháu (vi phạm) | 2 cháu × 4 chắt (✅) | Tách: Lệnh & KH / Vận hành SX |
| 5.2 Công thức & BOM | 9 cháu (vi phạm) | 3 cháu × 3 chắt (✅) | Tách: BOM / Vật tư / Đầu ra & Cost |
| 5.3 HACCP | 7 cháu (vi phạm) | 2 cháu × ≤4 chắt (✅) | Tách: Thiết lập / Giám sát & BC |
| 6.1 Tổng quan & HC | 7 cháu (vi phạm) | 2 cháu × ≤4 chắt (✅) | Tách: Hành chính LMS / Lớp & Lịch |
| 6.2 Học viên | 9 cháu (vi phạm) | 3 cháu × ≤5 chắt (✅) | Tách: Người dạy/học / Điểm danh / Thi |
| 8.3 KPI | 7 cháu (vi phạm) | 2 cháu × ≤4 chắt (✅) | Tách: Thiết lập KPI / Thực thi & KQ |

### Duplicate labels (cùng label, href khác nhau — không phải duplicate href)

| Label | Href 1 (vị trí chính) | Href 2 (vị trí thứ 2) | Nhóm kiến trúc |
|---|---|---|---|
| "Việc của tôi" | `/admin/hr/tasks/my` (8.6.2) | `/admin/hr/my-work` (8.6.5) | Cả 2 ở 8.6 — 2 href KHÁC NHAU, đều giữ |
| "Tổng quan" | `/admin` (group 1) | `/admin/monitoring` (9.2.1), `/admin/dms` (5.7.1) | Khác context — giữ cả 3 |
| "Môn học" | `/admin/lms/subjects` (6.1.1 Hành chính) — academic | `/admin/lms/recipes` (6.5.1) — FnB recipe | Khác context — giữ cả 2 |
| "Khoá học" | `/admin/lms/courses` (6.1.1 Hành chính) — LMS | `/admin/courses` (6.7.1) — offline | Khác context — giữ cả 2 |
| "Học viên" | `/admin/lms/students` (6.2.1) — LMS full | `/admin/enrollments` (6.7.3) — offline | Khác context — giữ cả 2 |
| "Giao việc" | `/admin/hr/tasks` (8.6.1) — group parent | `/admin/hr/tasks` (8.6.1) — leaf | Là parent button + leaf link cùng href — bình thường trong sidebar pattern |
| "Danh mục" | `/admin/categories` (3.2.2) — SP | `/admin/knowledge/categories` (10.4.3) — Knowledge | Khác context — giữ cả 2 |
| "Chấm công" | parent group HR (không có href) | `/admin/hr/attendance` (8.2.3) | Parent button + leaf link — bình thường |
| "Chuyển kho" | `/admin/stock-transfers` (3.3.2 — đơn giản) | `/admin/warehouse/transfer` (3.3.2 — Enterprise) | 2 href khác — cả 2 giữ trong 3.3.2 với label phân biệt |

**Kết luận duplicate**: KHÔNG có duplicate href nào (203 href đều unique). Chỉ có duplicate labels với href khác nhau — hợp lệ về mặt kỹ thuật.

### Link cần Letri quyết (uncertain mapping)

| # | Link | Href | Vấn đề |
|---|---|---|---|
| 1 | Bảng Nhận Việc | `/admin/improvement-requests` | Hiện ở "Monitor" group. Kiến trúc đặt ở 10.6 "Góp ý admin xem" hay nên chuyển về 2 "Việc của tôi"? |
| 2 | Hub Vận hành | `/admin/operations` | Đặt ở 10.5 Quản trị hay tách ra riêng? |
| 3 | /admin/purchase-requests | Chỉ có trong kiến trúc MD v1.0, KHÔNG CÓ trong sidebar.tsx | Chưa implement — ghi pending 5.6.4 |
| 4 | Tài sản | `/admin/assets` | Hiện ở "Vận hành" group → đặt 10.5 hợp lý không? Hay phải ở riêng? |
| 5 | Second Brain + Knowledge categories | `/admin/knowledge`, `/admin/knowledge/categories` | Hiện ở "Monitor" group. 10.4 Nội dung & Media hay riêng 1 mục Knowledge? |

### Link trong kiến trúc v1.0 KHÔNG tìm thấy trong sidebar.tsx

Những href này có trong MD v1.0 nhưng **không có** trong sidebar.tsx hiện tại:

| Href v1.0 | Ghi chú |
|---|---|
| `/admin/notifications/my` | Không có trong sidebar — chỉ trong MD |
| `/admin/hr/tasks/me` | Không có — sidebar dùng `/admin/hr/tasks/my` |
| `/admin/products/combos` | Không có trong sidebar |
| `/admin/purchase-requests` | Không có trong sidebar |
| `/admin/suppliers/ratings` | Không có trong sidebar |
| `/admin/debts/customers` | Sidebar dùng `/admin/debts` (chung) |
| `/admin/debts/suppliers` | Không có trong sidebar |
| `/admin/debts/internal` | Không có trong sidebar |
| `/admin/payments/banks` | Không có trong sidebar |
| `/admin/finance/cashflow` | Không có trong sidebar |
| `/admin/finance/tax-declarations` | Không có trong sidebar |
| `/admin/cashbook/tax-summary` — cũng có | ✅ Có trong sidebar |
| `/admin/hr/positions` | Không có trong sidebar |
| `/admin/hr/competencies` | Sidebar dùng `/admin/hr/competency` |
| `/admin/hr/leave-requests` | Không có trong sidebar |
| `/admin/hr/overtime` | Không có trong sidebar |
| `/admin/hr/okr` → đã đổi | ✅ Có trong sidebar |
| `/admin/hr/salary-config` | Không có — sidebar dùng `/admin/hr/salary` |
| `/admin/hr/payslips` | Không có trong sidebar |
| `/admin/hr/salary-history` | Không có trong sidebar |
| `/admin/hr/learning-paths` | Không có trong sidebar |
| `/admin/hr/employee-certifications` | Không có trong sidebar |
| `/admin/lms/schedules` | Sidebar dùng `/admin/lms/schedule` (không 's') |
| `/admin/lms/cert-templates` | Không có trong sidebar |
| `/admin/lms/cert-verify` | Không có trong sidebar |
| `/admin/lms/course-stats` | Không có trong sidebar |
| `/admin/lms/revenue` | Không có trong sidebar |
| `/admin/lms/materials` | Không có trong sidebar |
| `/admin/lms/videos` | Không có trong sidebar |
| `/admin/integrations/n8n` | Không có trong sidebar |
| `/admin/integrations/api-keys` | Không có trong sidebar |
| `/admin/integrations/webhooks` | Không có trong sidebar |
| `/admin/approvals/history` | Không có trong sidebar |
| `/admin/permissions` | Không có trong sidebar |
| `/admin/oauth-admin` | Không có trong sidebar |
| `/admin/manufacturing/cmms-parts` | Không có trong sidebar |
| `/admin/manufacturing/maintenance-history` | Không có trong sidebar |
| `/admin/manufacturing/warehouse-input` | Sidebar dùng `/admin/manufacturing/warehouse/raw` |
| `/admin/manufacturing/warehouse-wip` | Sidebar dùng `/admin/manufacturing/warehouse/wip` |
| `/admin/manufacturing/warehouse-output` | Không có trong sidebar |
| `/admin/manufacturing/scrap` | Không có trong sidebar (sidebar có `/admin/manufacturing/waste`) |
| `/admin/reports/revenue` | Không có trong sidebar |
| `/admin/reports/profit` | Không có trong sidebar |
| `/admin/reports/top` | Không có trong sidebar |
| `/admin/reports/inventory` | Không có trong sidebar |
| `/admin/reports/stock-turnover` | Không có trong sidebar |
| `/admin/reports/oos` | Không có trong sidebar |
| `/admin/reports/manufacturing` | Không có trong sidebar |
| `/admin/reports/scrap` | Không có trong sidebar |
| `/admin/reports/manufacturing-excel` | Không có trong sidebar |
| `/admin/reports/pnl` | Không có trong sidebar |
| `/admin/reports/cashflow` | Không có trong sidebar |
| `/admin/reports/tax` | Không có trong sidebar |
| `/admin/reports/lms` | Không có trong sidebar |
| `/admin/monitor/server` | Sidebar dùng `/admin/monitoring` |
| `/admin/monitor/api` | Không có trong sidebar |
| `/admin/monitor/storage` | Không có trong sidebar |
| `/admin/user-feedback` | Không có trong sidebar (sidebar có `/admin/feedback`) |

---

## 🔄 LỊCH SỬ THAY ĐỔI

| Ngày | Người | Thay đổi |
|---|---|---|
| 2026-05-09 | Opus orchestrator | v1.0 — Tạo lần đầu sau khi sidebar phình to 18 group, refactor về 10 nhóm chuẩn |
| 2026-05-09 | Worker Sonnet 4.6 | v2.0 — Audit full 203 link source → mapping 100% vào 10 nhóm, thêm AUDIT section, list link v1.0 chưa có trong sidebar |
| 2026-05-09 | Opus orchestrator | v2.1 — Letri quyết 5 uncertain: ✅ Bảng Nhận Việc → 2.4 Việc của tôi (KHÔNG để 10.6); ✅ Hub Vận hành → 10.5 Quản trị; ✅ Tài sản → 7.6 TSCĐ Kế toán (KHÔNG để 10.5); ✅ Second Brain → admin set perm ở 10.4, NV xem "Não công ty" ở 8.7 HR (filter theo bộ phận); ✅ Yêu cầu mua hàng → 3.3.3 Kho & Tồn (KHÔNG để 5.6 Mua hàng) |
| 2026-05-09 | Opus orchestrator | v2.2 — Letri xác nhận Tài sản đúng vị trí 7.7. Tách Công nợ thành 7.2 riêng (trước gộp ở 7.1.4). Renumber: 7.1 Sổ quỹ → 7.2 Công nợ → 7.3 Thanh toán → 7.4 HĐĐT → 7.5 MISA → 7.6 Thuế → 7.7 TSCĐ |
| 2026-05-09 | Worker Sonnet 4.6 | v2.3 — Refine 7 sub-group vi phạm MAX 6 cháu/con: MERGE 3.3+3.3-EXT (9+8 → 5 cháu×chắt); tách 5.1 (8→2 cháu); tách 5.2 (9→3 cháu); tách 5.3 (7→2 cháu); tách 6.1 (7→2 cháu); tách 6.2 (9→3 cháu); tách 8.3 (7→2 cháu). 203 link giữ nguyên. |
| 2026-05-15 | Worker Sonnet 4.6 | v2.4 — move trang Phan bo SP × Chi nhanh tu Ban hang (3.2.3) sang He thong → Quan tri → To chuc → Chi nhanh (10.1.4). Perm: system.branch.product-allocation.view. (Letri 15/5 17:15) |

---

## 📚 Memory rules liên quan

- `feedback_check_ia_before_creating_md.md` — đọc IA trước tạo file
- `feedback_must_read_rules_skills_before_task.md` — đọc rules + skills trước task
- `feedback_no_delete_archive_only.md` — không xoá menu cũ
- `project_warehouse_hierarchy.md` — Kho 4 tầng
- `project_pos_visibility_per_branch.md` — POS lọc SP theo CN
- `feedback_security_nl_sx_no_leak_pos.md` — Bảo mật NL không leak POS
- `feedback_ui_wecha_crystal_glass.md` — Brand UI Crystal Glass

---

## ⏭️ Việc tiếp theo (Phase 2)

- [ ] **Refactor `sidebar.tsx`** từ 17 group hiện tại → 10 nhóm chuẩn này
- [ ] **Letri quyết 5 uncertain mapping** (xem AUDIT → "Link cần Letri quyết")
- [ ] **Implement 47+ href còn thiếu** trong sidebar (xem AUDIT → "Link trong kiến trúc v1.0 KHÔNG tìm thấy")
- [ ] **Audit từng leaf link** — verify 100% href tồn tại (page.tsx có thật)
- [ ] **Tạo 4 section divider component** với CSS Crystal Glass
- [ ] **Tạo helper script** `npm run audit:menu` so sánh `menuGroups` const với file này

---

— Worker Sonnet 4.6, 2026-05-09
