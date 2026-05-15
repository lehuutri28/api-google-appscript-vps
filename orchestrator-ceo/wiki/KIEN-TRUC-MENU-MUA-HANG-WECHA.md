# 🛒 KIẾN TRÚC MENU MUA HÀNG & CUNG ỨNG WECHA — 4 CẤP CHI TIẾT + GAP

**Phiên bản**: v1.0
**Ngày**: 2026-05-15
**Áp dụng cho**: Module Mua hàng & Cung ứng Wecha ERP (TNHH VUA AN TOÀN, MST 0313334177)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục 5.6 "Mua hàng & Cung ứng"
**Tham chiếu brief**: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`

---

## 📐 NGUYÊN TẮC TỔNG THỂ

1. **Sidebar phụ DỌC** bên trong `/admin/purchasing/*` (sticky bên trái)
2. **5 zone divider** (label uppercase mờ): NCC / ĐƠN MUA / KHO MUA / GIÁ MUA & HĐ / BÁO CÁO MUA HÀNG
3. **MAX 6 zone**, **MAX 8 trang/zone**
4. **Mỗi trang có `perm` RBAC + icon mdi + label tiếng Việt**
5. **Header context**: dropdown "Chi nhánh đang dùng" — mọi dữ liệu lọc theo chi nhánh, KHÔNG hardcode
6. **Brand Crystal Glass**: matcha #4CAF50 + nâu #8B5E3C + vàng #D4A373 + Be Vietnam Pro
7. **1 entry root sidebar chính** — sidebar chính ERP rút còn "🛒 Mở hệ Mua hàng" → `/admin/purchasing`; sidebar phụ chứa toàn bộ 22 entry chi tiết (quy tắc `feedback_no_duplicate_sidebar_entries.md`)

---

## 🗂 CẤU TRÚC 4 CẤP — CHA → CON → CHÁU → CHẮT

```
Mua hàng & Cung ứng (root /admin/purchasing)            ← CẤP 1: Sidebar phụ root
│
├─ 🏭 NCC                                                ← CẤP 2: Zone divider
│   ├─ Danh sách NCC (mdi-account-group)                 ← CẤP 3: Page
│   │   ├─ Tab "Đang hợp tác" / "Tạm ngưng"              ← CẤP 4: Tab/Section
│   │   ├─ Filter: tên / mã số thuế / ngành hàng
│   │   ├─ [➕ Thêm NCC] [📤 Xuất Excel]
│   │   └─ Hành động dòng: 👁 Xem / ✏️ Sửa / 🚫 Tạm ngưng
│   ├─ Hồ sơ NCC chi tiết (mdi-account-details)
│   │   ├─ Tab "Thông tin" / "Đơn mua" / "Lịch sử giá"
│   │   ├─ Thông tin: tên, MST, địa chỉ, người liên hệ, tài khoản ngân hàng
│   │   └─ [✏️ Sửa] [📋 Lịch sử đơn]
│   ├─ Đánh giá NCC (mdi-star-check)
│   │   ├─ Filter: năm / quý / NCC
│   │   ├─ Cột: NCC / Chất lượng / Giao hàng đúng hạn / Giá / Hỗ trợ / TB
│   │   ├─ [➕ Thêm đánh giá]
│   │   └─ Biểu đồ radar tổng hợp
│   ├─ Chính sách NCC (mdi-file-document-check)
│   │   ├─ Filter: NCC / loại chính sách
│   │   ├─ Cột: NCC / Chính sách / Ngày hiệu lực / Hết hạn / Trạng thái
│   │   ├─ [➕ Thêm chính sách]
│   │   └─ Hành động: Xem / Sửa / Vô hiệu hóa
│   └─ Thiết lập NCC (mdi-cog-outline)
│       ├─ Tab "Danh mục ngành" / "Điều khoản mặc định" / "Vùng cung ứng"
│       └─ [💾 Lưu cài đặt]
│
├─ 📋 ĐƠN MUA                                            ← CẤP 2: Zone divider
│   ├─ Yêu cầu mua hàng — PR (mdi-clipboard-plus)        ← CẤP 3: Page
│   │   ├─ Tab "Chờ duyệt" / "Đã duyệt" / "Từ chối"
│   │   ├─ Filter: bộ phận / ngày / trạng thái
│   │   ├─ [➕ Tạo PR]
│   │   └─ Hành động: Xem / Sửa / Duyệt / Từ chối
│   ├─ Đơn đặt hàng — PO (mdi-cart-check)
│   │   ├─ Tab "Nháp" / "Chờ duyệt" / "Đã đặt" / "Hoàn thành" / "Huỷ"
│   │   ├─ Filter: NCC / ngày / số PO
│   │   ├─ [➕ Tạo PO] [📤 Xuất Excel]
│   │   └─ Hành động: Xem / Sửa / Duyệt / Huỷ / [🖨️ In PO]
│   ├─ Phiếu nhận hàng (mdi-package-down)
│   │   ├─ Tab "Chờ nhận" / "Đã nhận một phần" / "Đã nhận đủ"
│   │   ├─ Filter: số PO / NCC / ngày nhận
│   │   ├─ [➕ Tạo phiếu nhận]
│   │   └─ Hành động: Xác nhận nhận / Ghi chú thiếu hụt
│   ├─ Quyết toán đơn (mdi-cash-check)
│   │   ├─ Tab "Chờ thanh toán" / "Đã thanh toán một phần" / "Đã xong"
│   │   ├─ Filter: NCC / ngày / số hóa đơn
│   │   ├─ [➕ Ghi nhận thanh toán]
│   │   └─ Cột: Số PO / Giá trị / Đã TT / Còn nợ / Hạn TT
│   └─ Trả hàng NCC (mdi-package-up)
│       ├─ Tab "Đang xử lý" / "Đã xác nhận" / "Hoàn tiền"
│       ├─ Filter: NCC / ngày / số PO gốc
│       ├─ [➕ Tạo phiếu trả]
│       └─ Hành động: Xem / Duyệt / Ghi nhận hoàn tiền
│
├─ 🏪 KHO MUA                                            ← CẤP 2: Zone divider
│   ├─ Nhập kho từ NCC (mdi-inbox-arrow-down)            ← CẤP 3: Page
│   │   ├─ Tab "Chờ nhập" / "Đã nhập" / "Từ chối"
│   │   ├─ Filter: kho / NCC / ngày nhập
│   │   ├─ [➕ Tạo phiếu nhập]
│   │   └─ Hành động: Xem chi tiết / Xác nhận nhập
│   ├─ Kho chờ kiểm (mdi-magnify-scan)
│   │   ├─ Tab "Chờ kiểm" / "Đạt" / "Không đạt"
│   │   ├─ Filter: SKU / NCC / ngày nhận
│   │   ├─ [➕ Tạo phiếu kiểm]
│   │   └─ Hành động: Ghi kết quả / Đẩy vào kho / Trả hàng
│   ├─ Chuyển kho mua (mdi-transfer)
│   │   ├─ Tab "Đang vận chuyển" / "Hoàn thành"
│   │   ├─ Filter: kho nguồn / kho đích / ngày
│   │   └─ [➕ Tạo lệnh chuyển]
│   └─ Báo cáo kho mua (mdi-chart-bar)
│       ├─ Filter: kho / mặt hàng / khoảng ngày
│       ├─ KPI cards: Tổng nhập / Trả hàng / Đang kiểm / Tồn kho mua
│       └─ [📤 Xuất Excel]
│
├─ 💰 GIÁ MUA & HĐ                                       ← CẤP 2: Zone divider
│   ├─ Lịch sử giá mua (mdi-history)                     ← CẤP 3: Page
│   │   ├─ Filter: SKU / NCC / khoảng ngày
│   │   ├─ Cột: SKU / Tên HH / NCC / Giá / Ngày / PO ref
│   │   ├─ Biểu đồ đường giá theo thời gian
│   │   └─ [📤 Xuất Excel]
│   ├─ So sánh giá NCC (mdi-compare)
│   │   ├─ Filter: SKU
│   │   ├─ Bảng so sánh: NCC × Giá gần nhất × Giá TB 3 tháng × Lead time
│   │   └─ [📋 Gợi ý NCC tốt nhất]
│   ├─ Bảng giá NCC (mdi-format-list-bulleted)
│   │   ├─ Filter: NCC / ngành hàng / hiệu lực
│   │   ├─ Cột: SKU / Tên / Giá niêm yết / Chiết khấu / Giá cuối / Hiệu lực
│   │   ├─ [➕ Nhập bảng giá]
│   │   └─ Hành động: Sửa / Vô hiệu hóa
│   └─ Hợp đồng NCC (mdi-file-sign)
│       ├─ Tab "Đang hiệu lực" / "Sắp hết hạn" / "Đã hết hạn"
│       ├─ Filter: NCC / ngày ký / ngày hết hạn
│       ├─ [➕ Tạo hợp đồng] [📎 Đính kèm file]
│       └─ Hành động: Xem / Sửa / Gia hạn / Kết thúc
│
└─ 📊 BÁO CÁO MUA HÀNG                                   ← CẤP 2: Zone divider
    ├─ Báo cáo lượng mua (mdi-chart-line)                 ← CẤP 3: Page
    │   ├─ Filter: chi nhánh / NCC / ngành hàng / khoảng ngày
    │   ├─ KPI: Tổng đơn / Tổng SL / Tổng chi phí / TB/đơn
    │   ├─ Biểu đồ cột theo tháng
    │   └─ [📤 Xuất Excel]
    ├─ Báo cáo chi phí mua (mdi-cash-multiple)
    │   ├─ Filter: chi nhánh / ngành hàng / tháng
    │   ├─ Biểu đồ tròn theo nhóm chi phí
    │   ├─ Bảng chi tiết: NCC / HH / Số tiền / % tổng
    │   └─ [📤 Xuất Excel] [📤 Xuất MISA]
    ├─ Hiệu quả NCC — KPI (mdi-trophy-outline)
    │   ├─ Filter: quý / năm / chi nhánh
    │   ├─ Cột: NCC / Tổng đơn / Đúng hạn% / Chất lượng% / Điểm TB
    │   └─ [📤 Xuất Excel]
    └─ Dashboard tổng (mdi-view-dashboard)
        ├─ KPI: Đơn chờ duyệt / Đơn đang thực hiện / Nợ NCC / NCC sắp hết HĐ
        ├─ Biểu đồ xu hướng mua theo tuần
        └─ Danh sách cảnh báo (hàng tồn thấp / hóa đơn sắp đến hạn)
```

---

## 📋 BẢNG CHI TIẾT THEO ZONE

### ZONE 1 — NCC

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Danh sách NCC | `/admin/suppliers` | `purchasing.supplier.view` | 🟢 Đã có |
| Hồ sơ NCC chi tiết | `/admin/suppliers/[id]` | `purchasing.supplier.view` | 🟡 Partial |
| Đánh giá NCC | `/admin/suppliers/ratings` | `purchasing.supplier.rate` | 🔴 Chưa có |
| Chính sách NCC | `/admin/suppliers/policies` | `purchasing.supplier.policy` | 🔴 Chưa có — C7 đề xuất |
| Thiết lập NCC | `/admin/suppliers/operations` | `purchasing.supplier.admin` | 🟢 Đã có |

### ZONE 2 — ĐƠN MUA

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Yêu cầu mua hàng (PR) | `/admin/purchase-requests` | `purchasing.pr.view` | 🔴 Chưa có — ERP v1.0 note |
| Đơn đặt hàng (PO) | `/admin/purchase-orders` | `purchasing.po.view` | 🟢 Đã có |
| Phiếu nhận hàng | `/admin/purchase-orders/receipts` | `purchasing.receipt.view` | 🔴 Chưa có |
| Quyết toán đơn | `/admin/purchase-orders/settlement` | `purchasing.settlement.view` | 🔴 Chưa có |
| Trả hàng NCC | `/admin/purchase-orders/returns` | `purchasing.return.view` | 🔴 Chưa có |

### ZONE 3 — KHO MUA

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Nhập kho từ NCC | `/admin/warehouse/inward` | `purchasing.warehouse.inward` | 🟢 Đã có — ref 3.3.2 |
| Kho chờ kiểm | `/admin/warehouse/inspection` | `purchasing.warehouse.inspect` | 🔴 Chưa có |
| Chuyển kho mua | `/admin/warehouse/transfer` | `purchasing.warehouse.transfer` | 🟢 Đã có — ref 3.3.2 |
| Báo cáo kho mua | `/admin/warehouse/reports?type=purchase` | `purchasing.warehouse.report` | 🟡 Partial |

### ZONE 4 — GIÁ MUA & HĐ

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Lịch sử giá mua | `/admin/purchase-orders/price-history` | `purchasing.price.view` | 🔴 Chưa có |
| So sánh giá NCC | `/admin/suppliers/price-compare` | `purchasing.price.compare` | 🔴 Chưa có |
| Bảng giá NCC | `/admin/suppliers/pricelists` | `purchasing.pricelist.view` | 🔴 Chưa có |
| Hợp đồng NCC | `/admin/suppliers/contracts` | `purchasing.contract.view` | 🔴 Chưa có |

### ZONE 5 — BÁO CÁO MUA HÀNG

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Báo cáo lượng mua | `/admin/reports/purchase` | `purchasing.report.volume` | 🔴 Chưa có |
| Báo cáo chi phí mua | `/admin/reports/purchase-cost` | `purchasing.report.cost` | 🔴 Chưa có |
| Hiệu quả NCC (KPI) | `/admin/reports/supplier-kpi` | `purchasing.report.kpi` | 🔴 Chưa có |
| Dashboard tổng | `/admin/purchasing` | `purchasing.dashboard.view` | 🔴 Chưa có — ROOT sub-layout đề xuất |

---

## 🔍 GAP ANALYSIS 4 CẤP

### CẤP 1 — Sidebar root

| Hạng mục | Hiện trạng | Cần làm |
|----------|-----------|---------|
| Entry root sidebar chính | `3 entry rải rác` (`/admin/suppliers`, `/admin/purchase-orders`, `/admin/suppliers/operations`) | Rút về `1 entry` "🛒 Mở hệ Mua hàng" → `/admin/purchasing` |
| Sub-layout sidebar phụ | Chưa có | Tạo mới với 5 zone + 22 entry |

### CẤP 2 — Zone

| Zone | Số entry | 🟢 | 🟡 | 🔴 | ♻️ |
|------|---------|----|----|----|----|
| NCC | 5 | 2 | 1 | 2 | 0 |
| ĐƠN MUA | 5 | 1 | 0 | 4 | 0 |
| KHO MUA | 4 | 2 | 1 | 1 | 0 |
| GIÁ MUA & HĐ | 4 | 0 | 0 | 4 | 0 |
| BÁO CÁO MUA HÀNG | 4 | 0 | 0 | 4 | 0 |
| **Tổng** | **22** | **5** | **2** | **15** | **0** |

### CẤP 3 — Page / Trang

- **5 trang đã có** cần review UX theo Crystal Glass standard: tabs, filter, action buttons
- **15 trang chưa có** — ưu tiên build theo Phase roadmap bên dưới
- **2 trang partial** (`/admin/suppliers/[id]`, `/admin/warehouse/reports?type=purchase`) — cần bổ sung tab và data binding đầy đủ

### CẤP 4 — Tab / Button / Nút chức năng

| Trang | Tab cần có | Nút cần có | Thiếu |
|-------|-----------|-----------|-------|
| Danh sách NCC | Đang hợp tác / Tạm ngưng | ➕ Thêm / 📤 Xuất | Tab trạng thái chưa chia |
| Đơn đặt hàng PO | Nháp/Chờ/Đã đặt/Xong/Huỷ | ➕ Tạo / 🖨️ In / 📤 Xuất | In PO chưa có |
| Hồ sơ NCC [id] | Thông tin / Đơn mua / Lịch sử giá | ✏️ Sửa / 📋 Lịch sử | Tab lịch sử giá chưa bind |

---

## 🗓 ROADMAP PHASE 1–4

### Phase 1 — Ổn định nền (ETA: 2026-06)
- Rút sidebar chính về 1 entry root "🛒 Mở hệ Mua hàng"
- Tạo sub-layout sidebar phụ 5 zone
- Refactor 3 trang đã có (Danh sách NCC / PO / Thiết lập NCC) về Crystal Glass
- Fix partial: Hồ sơ NCC [id] đủ 3 tab + Báo cáo kho mua filter hoàn chỉnh

### Phase 2 — Luồng mua cốt lõi (ETA: 2026-07)
- Build PR (Yêu cầu mua hàng) + flow duyệt approval
- Build Phiếu nhận hàng + Quyết toán đơn
- Build Trả hàng NCC
- Build Đánh giá NCC

### Phase 3 — Kho & Giá (ETA: 2026-08)
- Build Kho chờ kiểm
- Build Lịch sử giá + So sánh giá + Bảng giá NCC
- Build Hợp đồng NCC + alert hết hạn

### Phase 4 — Báo cáo & Dashboard (ETA: 2026-09)
- Build 3 báo cáo (lượng mua / chi phí / KPI NCC)
- Build Dashboard tổng `/admin/purchasing`
- Tích hợp xuất MISA mapping cột chuẩn
- Chính sách NCC (C7 đề xuất — chờ Letri duyệt)

---

## 🚫 CẤM ĐẶC THÙ MODULE MUA HÀNG

1. **KHÔNG leak chi phí mua NL sản xuất ra POS / staff** không có quyền — 4 lớp defense bắt buộc: `products.is_for_sale` + `category.is_for_sale` + `branch_products.link_purpose=sale` + RBAC (`purchasing.price.*` role riêng). Tham chiếu: `feedback_security_nl_sx_no_leak_pos.md`
2. **KHÔNG hardcode 5 chi nhánh** (CT/DN/HN/HCM/NMVAT) — mọi filter/view đọc từ branch context header động
3. **KHÔNG duplicate path** `/admin/purchase-orders` (mua hàng) với `/admin/orders` (bán hàng) — tên label UI phải phân biệt rõ "Đơn MUA" vs "Đơn BÁN"
4. **KHÔNG xoá NCC cũ** — chỉ archive bằng cờ `is_active=false`; giao diện có toggle "Hiển thị NCC tạm ngưng"
5. **Sub-layout sidebar chính rút còn 1 entry root** khi module mở rộng — không để 3+ entry riêng lẻ trong sidebar chính (quy tắc `feedback_no_duplicate_sidebar_entries.md`)

---

## 📝 LỊCH SỬ THAY ĐỔI

| Phiên bản | Ngày | Nội dung | Tác giả |
|-----------|------|---------|---------|
| v1.0 | 2026-05-15 | Khởi tạo kiến trúc 5 zone × 22 entry — brief CEO ERP C7 | Worker Sonnet A |

---

— Worker Sonnet A, 2026-05-15
Ref brief: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`
