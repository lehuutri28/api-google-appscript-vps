# 📈 KIẾN TRÚC MENU BÁO CÁO & PHÂN TÍCH TỔNG — 4 CẤP CHI TIẾT + GAP

**Phiên bản**: v1.0
**Ngày**: 2026-05-15
**Áp dụng cho**: Module Báo cáo & Phân tích — ERP Wecha (TNHH Vua An Toàn, MST 0313334177)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục 9 "Báo cáo & Phân tích"
**Sidebar chính**: 1 entry root duy nhất "📈 Mở Báo cáo & Phân tích" → `/admin/reports`

---

## 📐 NGUYÊN TẮC TỔNG THỂ

1. **Sidebar phụ DỌC** bên trong `/admin/reports/*` (sticky bên trái)
2. **5 zone divider** (label uppercase mờ): DASHBOARD EXEC / BÁO CÁO BÁN HÀNG / BÁO CÁO SẢN XUẤT / BÁO CÁO TÀI CHÍNH / AI INSIGHTS
3. **MAX 5 zone**, **MAX 6 trang/zone**
4. **Mỗi trang có `perm` RBAC + icon mdi + label tiếng Việt**
5. **Header context**: dropdown kỳ báo cáo (7d/30d/Year/Custom) + dropdown Chi nhánh → trang EXEC/BÁO CÁO BÁN filter theo
6. **Brand Crystal Glass**: matcha #4CAF50 + nâu #8B5E3C + vàng #FFC107 + Be Vietnam Pro
7. **1 entry root sidebar chính** — module có sub-layout chỉ giữ root (memory `feedback_no_duplicate_sidebar_entries.md`)

---

## 🗂 CẤU TRÚC 4 CẤP — CHA → CON → CHÁU → CHẮT

```
Báo cáo & Phân tích (root /admin/reports)           ← CẤP 1: Sidebar phụ root
│
├─ 📊 DASHBOARD EXEC                                  ← CẤP 2: Zone divider
│   ├─ KPI Tổng Quan (mdi-view-dashboard)             ← CẤP 3: Page
│   │   ├─ 6 KPI card: DT/Lợi nhuận/Đơn/Tồn/NV/HV   ← CẤP 4: Section/Widget
│   │   ├─ Biểu đồ doanh thu theo kỳ
│   │   └─ [📤 Xuất báo cáo] [📧 Gửi mail]
│   ├─ Doanh Thu Tổng (mdi-currency-usd)
│   │   ├─ Filter: Kỳ (7d/30d/Year/Custom) + Chi nhánh
│   │   ├─ KPI: Tổng DT / DT bình quân / % so kỳ trước
│   │   ├─ Biểu đồ: line chart theo ngày
│   │   └─ [📤 Xuất Excel] [🖨 In]
│   ├─ Lợi Nhuận (mdi-trending-up)
│   │   ├─ Filter: Kỳ + Chi nhánh
│   │   ├─ KPI: Lợi nhuận gộp / Lợi nhuận ròng / Biên lợi nhuận %
│   │   ├─ Biểu đồ: bar chart so sánh DT vs Chi phí
│   │   └─ [📤 Xuất Excel] [🖨 In] (yêu cầu perm finance.view)
│   └─ Tăng Trưởng Theo Kỳ (mdi-chart-line)
│       ├─ Filter: Nhóm so sánh (YoY/MoM/QoQ) + Chi nhánh
│       ├─ Biểu đồ: dual-axis DT + % tăng trưởng
│       └─ [📤 Xuất Excel]
│
├─ 🛒 BÁO CÁO BÁN HÀNG                               ← Zone bán hàng chi tiết
│   ├─ Theo Sản Phẩm (mdi-package-variant)
│   │   ├─ Filter: Kỳ + Chi nhánh + Danh mục
│   │   ├─ Cột: Tên SP / SKU / SL bán / DT / Tỉ trọng %
│   │   ├─ Tab: Top 10 / Tất cả / Tệ nhất
│   │   └─ [📤 Xuất Excel]
│   ├─ Theo Khách Hàng (mdi-account-multiple)
│   │   ├─ Filter: Kỳ + Chi nhánh + Loại KH
│   │   ├─ Cột: Tên KH / SĐT / Tổng đơn / Tổng DT / Hạng
│   │   ├─ Tab: Top KH / Khách mới / Khách quay lại
│   │   └─ [📤 Xuất Excel]
│   ├─ Theo Chi Nhánh (mdi-store)
│   │   ├─ Filter: Kỳ + Nhóm chi nhánh
│   │   ├─ Cột: Chi nhánh / DT / Đơn hàng / Giá trị TB đơn / Tăng trưởng %
│   │   ├─ Biểu đồ: bar chart so sánh ngang
│   │   └─ [📤 Xuất Excel]
│   └─ Theo Kênh Bán (mdi-sitemap)
│       ├─ Filter: Kỳ + Chi nhánh
│       ├─ Cột: Kênh (POS/Online/Zalo/Sàn TMĐT) / DT / Đơn / Tỉ trọng %
│       ├─ Biểu đồ: pie chart phân bổ kênh
│       └─ [📤 Xuất Excel]
│
├─ 🏭 BÁO CÁO SẢN XUẤT                               ← Zone sản xuất
│   ├─ Lệnh SX Hoàn Thành (mdi-factory)
│   │   ├─ Filter: Kỳ + Chi nhánh + Sản phẩm SX
│   │   ├─ Cột: Mã lệnh / SP / SL kế hoạch / SL thực tế / Tỉ lệ HT%
│   │   ├─ Tab: Tất cả / Đúng hạn / Trễ hạn
│   │   └─ [📤 Xuất Excel]
│   ├─ Hiệu Suất Sản Xuất (mdi-gauge)
│   │   ├─ Filter: Kỳ + Dây chuyền + Chi nhánh SX
│   │   ├─ KPI: OEE% / Hiệu suất TB / Thời gian downtime
│   │   ├─ Biểu đồ: trend hiệu suất theo ngày
│   │   └─ [📤 Xuất Excel]
│   ├─ Tiêu Hao Nguyên Liệu (mdi-flask)
│   │   ├─ Filter: Kỳ + NL + Sản phẩm
│   │   ├─ Cột: Tên NL / Định mức / Thực tiêu / Chênh lệch / % Hao hụt
│   │   ├─ Cảnh báo đỏ: tiêu hao > 10% so định mức
│   │   └─ [📤 Xuất Excel]
│   └─ Phế Phẩm & Hao Hụt (mdi-recycle)
│       ├─ Filter: Kỳ + Loại hao hụt + Chi nhánh
│       ├─ Cột: Ngày / SP / Loại / SL / Chi phí thiệt hại / Nguyên nhân
│       ├─ KPI: Tổng hao hụt / % so SL SX
│       └─ [📤 Xuất Excel] [🖨 In]
│
├─ 💰 BÁO CÁO TÀI CHÍNH                              ← Zone tài chính nhạy cảm (perm finance)
│   ├─ Lãi & Lỗ P&L (mdi-file-chart)
│   │   ├─ Filter: Kỳ tài chính + Công ty
│   │   ├─ Khu: Doanh thu / Chi phí / Lợi nhuận (từng dòng)
│   │   ├─ So sánh: Kỳ này vs Kỳ trước / Ngân sách
│   │   └─ [📤 Xuất Excel] [🖨 In] (audit log bắt buộc)
│   ├─ Dòng Tiền (mdi-bank-transfer)
│   │   ├─ Filter: Kỳ + Loại (hoạt động/đầu tư/tài chính)
│   │   ├─ Biểu đồ: waterfall inflow vs outflow
│   │   ├─ KPI: Cash in / Cash out / Net cash flow
│   │   └─ [📤 Xuất Excel] (audit log bắt buộc)
│   ├─ Công Nợ Tổng Hợp (mdi-account-cash)
│   │   ├─ Tab: Phải thu (AR) / Phải trả (AP)
│   │   ├─ Cột: Đối tác / Số tiền / Ngày đến hạn / Tuổi nợ / Trạng thái
│   │   ├─ Cảnh báo: quá hạn > 30 ngày màu đỏ
│   │   └─ [📤 Xuất Excel]
│   └─ Thuế Tổng Hợp (mdi-receipt)
│       ├─ Filter: Kỳ + Loại thuế (GTGT/TNDN/TNCN/Khác)
│       ├─ Cột: Kỳ / Loại thuế / DT chịu thuế / Thuế phát sinh / Đã nộp / Còn nợ
│       ├─ Chú ý: chỉ cộng thu có cờ chiu_thue=TRUE (memory rule)
│       └─ [📤 Xuất Excel] [🖨 In] (audit log bắt buộc)
│
└─ 🤖 AI INSIGHTS                                     ← Zone AI (perm ai.view riêng)
    ├─ Dự Báo Doanh Thu (mdi-chart-areaspline)
    │   ├─ Filter: Kỳ dự báo (7d/30d/90d) + Chi nhánh
    │   ├─ Biểu đồ: actual vs predicted + confidence band
    │   ├─ Độ tin cậy %
    │   └─ [📤 Xuất Excel] [🔁 Chạy lại dự báo]
    ├─ Phát Hiện Bất Thường (mdi-alert-circle)
    │   ├─ Danh sách cảnh báo theo độ ưu tiên (Cao/Trung/Thấp)
    │   ├─ Cột: Loại / Mô tả / Giá trị / Ngưỡng / Phát hiện lúc
    │   ├─ [Đánh dấu đã xem] [Bỏ qua]
    │   └─ Audit log mọi cảnh báo (bắt buộc)
    ├─ Đề Xuất Tối Ưu (mdi-lightbulb-on)
    │   ├─ Danh sách đề xuất AI (tối ưu tồn kho / SP bán chậm / KH rời bỏ)
    │   ├─ Cột: Đề xuất / Tiết kiệm ước tính / Mức ưu tiên / Trạng thái
    │   ├─ [Duyệt] [Từ chối] [Xem chi tiết]
    │   └─ Audit log mọi recommendation (memory CLAUDE.md nguyên tắc #4)
    └─ Chi Phí & Sử Dụng AI (mdi-robot)
        ├─ Cột: Model / Tháng / Token tiêu thụ / Chi phí (USD/VNĐ) / Tác vụ
        ├─ KPI: Tổng chi phí / Chi phí TB/tác vụ
        └─ [📤 Xuất Excel]

🏠 Dashboard Báo cáo root (`/admin/reports`)
   └─ 5 KPI card + 3 biểu đồ tổng quan (đã ref từ ERP master 9.1)
```

---

## 🎨 4 LOẠI TRANG + PATTERN NÚT CHUẨN

### 🟦 Loại 1 — BÁO CÁO BẢNG (dạng danh sách có filter)
**Áp dụng:** by-product / by-customer / by-branch / by-channel / manufacturing / raw-material-consumption / scrap / debts

**Header buttons chuẩn:**
| Nút | Hành động |
|-----|-----------|
| 📤 Xuất Excel | Download .xlsx |
| 🖨 In | Print view |
| 📧 Gửi mail | Email báo cáo |

**Filter:** Dropdown kỳ (7d/30d/Year/Custom) + Chi nhánh + Bộ lọc đặc thù
**Cột chuẩn:** Tên / Giá trị / % so sánh / Xu hướng

### 🟨 Loại 2 — BÁO CÁO BIỂU ĐỒ (KPI + Chart)
**Áp dụng:** executive / revenue / profit / growth / manufacturing-efficiency / ai-forecast

**Header:** Filter kỳ + Chi nhánh
**Khu KPI:** 3-6 thẻ số liệu lớn
**Khu biểu đồ:** 1-3 chart (line/bar/pie)
**Nút:** 📤 Xuất Excel / 🖨 In / 🔁 Làm mới / 📧 Gửi mail

### 🟧 Loại 3 — BÁO CÁO TÀI CHÍNH (perm gate chặt + audit log)
**Áp dụng:** pnl / cashflow / tax

**Bắt buộc thêm:**
| Bước | Hành động |
|------|-----------|
| Kiểm tra perm | reports.finance.view trước khi render |
| Ghi audit log | Mọi lần mở trang + xuất file |
| Watermark file xuất | "[TÀI LIỆU NỘI BỘ — KHÔNG PHÁT TÁN]" |

### 🟪 Loại 4 — AI INSIGHTS (audit log + human approval)
**Áp dụng:** ai-forecast / ai-anomaly / ai-recommendations / ai-cost

**Nút bổ sung:** 🔁 Chạy lại / ✅ Duyệt / ❌ Từ chối / 📜 Xem log
**Audit log:** Bắt buộc ghi mọi recommendation + action người dùng

---

## 📊 BẢNG CHI TIẾT ZONE

### Zone 1 — DASHBOARD EXEC

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| KPI Tổng Quan | `/admin/reports/executive` | `reports.executive.view` | 🔴 Chưa có |
| Doanh Thu Tổng | `/admin/reports/revenue` | `reports.revenue.view` | 🔴 Chưa có |
| Lợi Nhuận | `/admin/reports/profit` | `reports.finance.view` | 🔴 Chưa có |
| Tăng Trưởng Theo Kỳ | `/admin/reports/growth` | `reports.revenue.view` | 🔴 Chưa có |

### Zone 2 — BÁO CÁO BÁN HÀNG

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Theo Sản Phẩm | `/admin/reports/by-product` | `reports.sales.view` | 🔴 Chưa có (cũ: `/admin/reports/top`) |
| Theo Khách Hàng | `/admin/reports/by-customer` | `reports.sales.view` | 🔴 Chưa có |
| Theo Chi Nhánh | `/admin/reports/by-branch` | `reports.sales.view` | 🔴 Chưa có |
| Theo Kênh Bán | `/admin/reports/by-channel` | `reports.sales.view` | 🟡 Partial (cũ: `/admin/reports/online`) |

### Zone 3 — BÁO CÁO SẢN XUẤT

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Lệnh SX Hoàn Thành | `/admin/reports/manufacturing` | `reports.manufacturing.view` | 🔴 Chưa có |
| Hiệu Suất Sản Xuất | `/admin/reports/manufacturing-efficiency` | `reports.manufacturing.view` | 🔴 Chưa có |
| Tiêu Hao Nguyên Liệu | `/admin/reports/raw-material-consumption` | `reports.manufacturing.view` | 🔴 Chưa có |
| Phế Phẩm & Hao Hụt | `/admin/reports/scrap` | `reports.manufacturing.view` | 🔴 Chưa có |

### Zone 4 — BÁO CÁO TÀI CHÍNH

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Lãi & Lỗ P&L | `/admin/reports/pnl` | `reports.finance.view` | 🔴 Chưa có |
| Dòng Tiền | `/admin/reports/cashflow` | `reports.finance.view` | 🔴 Chưa có |
| Công Nợ Tổng Hợp | `/admin/reports/debts` | `reports.finance.view` | 🔴 Chưa có |
| Thuế Tổng Hợp | `/admin/reports/tax` | `reports.finance.view` + `reports.tax.view` | 🔴 Chưa có |

### Zone 5 — AI INSIGHTS

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Dự Báo Doanh Thu | `/admin/reports/ai-forecast` | `reports.ai.view` | 🔴 Chưa có |
| Phát Hiện Bất Thường | `/admin/reports/ai-anomaly` | `reports.ai.view` | 🔴 Chưa có |
| Đề Xuất Tối Ưu | `/admin/reports/ai-recommendations` | `reports.ai.view` | 🔴 Chưa có |
| Chi Phí & Sử Dụng AI | `/admin/reports/ai-cost` | `reports.ai.admin` | 🔴 Chưa có |

---

## 🔍 GAP ANALYSIS — 20 TRANG

### 🔴 Cấp 1 — BUILD MỚI hoàn toàn (17 trang)

| Trang | Lý do | Ưu tiên |
|-------|-------|---------|
| executive | Chưa có sidebar entry, chỉ có `/admin` root chung | Cao — CEO dùng hàng ngày |
| revenue | Chưa sidebar entry (ERP v1.0 chưa có) | Cao |
| profit | Chưa sidebar entry, cần perm gate finance | Cao |
| growth | Trang mới hoàn toàn | Trung |
| by-product | Cũ tên `/admin/reports/top` — cần redirect + rebuild đầy đủ | Cao |
| by-customer | Chưa có | Cao |
| by-branch | Chưa có | Cao |
| manufacturing | Chưa sidebar entry (ERP v1.0) | Trung |
| manufacturing-efficiency | Trang mới | Trung |
| raw-material-consumption | Trang mới | Trung |
| scrap | Chưa sidebar entry (ERP v1.0) | Trung |
| pnl | Chưa sidebar entry (ERP v1.0), cần audit log | Cao |
| cashflow | Chưa sidebar entry (ERP v1.0), cần audit log | Cao |
| debts | Trang mới | Trung |
| tax | Chưa sidebar entry (ERP v1.0), cần audit log | Cao |
| ai-forecast | Trang mới — cần AI backend | Thấp |
| ai-anomaly | Trang mới — cần AI backend | Thấp |
| ai-recommendations | Trang mới — cần AI backend + audit log | Thấp |
| ai-cost | Trang mới — admin only | Thấp |

### 🟡 Cấp 2 — PARTIAL / Cần di chuyển (1 trang)

| Trang | Status hiện tại | Cần làm |
|-------|-----------------|---------|
| by-channel | Đã có `/admin/reports/online` nhưng chỉ báo cáo kênh online | Mở rộng + đổi path + redirect cũ |

### ♻️ Cấp 3 — Cần REFACTOR path + sidebar entry (2 trang cũ)

| Trang cũ | Path cũ | Vấn đề | Fix |
|----------|---------|--------|-----|
| Báo cáo bán hàng | `/admin/reports` | Root không có sub-layout sidebar | Build sub-layout + sidebar 5 zone |
| Báo cáo hàng ngày | `/admin/daily-reports` | Tách rời, không nằm trong sub-layout | Tích hợp vào zone DASHBOARD EXEC |

### 🟢 Cấp 4 — Các trang hiện có cần kế thừa

| Trang | Path hiện có | Action |
|-------|-------------|--------|
| Monitor hệ thống | `/admin/monitoring` | Giữ nguyên ở nhóm 10 HỆ THỐNG, KHÔNG di chuyển vào Báo cáo |
| Chatbot monitor | `/admin/monitoring/chatbot` | Giữ nguyên |
| Media monitor | `/admin/monitoring/media` | Giữ nguyên |

---

## 🚀 ROADMAP — 4 PHASE

### PHASE 1 (2-3 ngày) — Sub-layout + Sidebar + 4 trang EXEC
**Build mới:**
- Sub-layout `/admin/reports/layout.tsx` — sidebar phụ 5 zone
- `ReportsSidebar.tsx` — 20 entry, zone divider
- `ReportsHeader.tsx` — dropdown kỳ (7d/30d/Year/Custom) + Chi nhánh
- Trang `/admin/reports/executive` — KPI tổng + 3 biểu đồ
- Trang `/admin/reports/revenue` — DT line chart
- Redirect `/admin/reports/top` → `/admin/reports/by-product`

**Test:** mở `/admin/reports` → sidebar phụ hiện 5 zone × 20 entry

### PHASE 2 (3-4 ngày) — Zone BÁN HÀNG + SẢN XUẤT
- Trang `by-product` (mở rộng từ `/admin/reports/top`)
- Trang `by-customer`
- Trang `by-branch`
- Trang `by-channel` (mở rộng từ `/admin/reports/online`)
- Trang `manufacturing` + `scrap` (từ ERP v1.0)
- Trang `manufacturing-efficiency` + `raw-material-consumption` (mới)

### PHASE 3 (2-3 ngày) — Zone TÀI CHÍNH (perm gate + audit log)
- Trang `pnl` + `cashflow` + `tax` (từ ERP v1.0 skeleton)
- Trang `debts` (mới)
- Wire perm gate `reports.finance.view` toàn zone
- Wire audit log mọi lần xem + xuất file tài chính

### PHASE 4 (4-6 ngày) — Zone AI INSIGHTS (sau khi có AI backend)
- Trang `ai-forecast` — tích hợp pgvector + forecasting model
- Trang `ai-anomaly` — detection rules
- Trang `ai-recommendations` — engine đề xuất + audit log
- Trang `ai-cost` — dashboard token/cost tracking

**Tổng ETA toàn module:** 11-16 ngày làm việc.

---

## 🚫 CẤM ĐẶC THÙ MODULE BÁO CÁO TỔNG

1. **CẤM cho nhân viên thường thấy báo cáo tài chính / lợi nhuận / chi phí** — toàn zone 4 phải gate bởi perm `reports.finance.view`, thiếu perm → redirect 403 + ẩn menu
2. **CẤM hardcode kỳ báo cáo** — bắt buộc dropdown 7d/30d/Year/Custom (theo LMS Loại 2 báo cáo); KHÔNG có kỳ mặc định "tháng 1/2026"
3. **CẤM xuất báo cáo nhạy cảm (P&L/cashflow/tax) không qua audit log** — mọi lần download phải ghi user/thời gian/IP vào bảng audit_logs
4. **CẤM AI insights tự áp dụng đề xuất không có approval** — trang ai-recommendations phải có nút [Duyệt]/[Từ chối] và ghi audit log trước khi thực thi
5. **CẤM hardcode 5 chi nhánh** — tất cả filter chi nhánh lấy từ branch context header (gọi API `/api/branches?active=true`)

---

## 🔄 LỊCH SỬ THAY ĐỔI

| Ngày | Người | Thay đổi |
|------|-------|----------|
| 2026-05-15 | Worker Sonnet B | v1.0 — Tạo lần đầu theo brief CEO C7. 5 zone × 20 entry. GAP analysis 4 cấp. Roadmap Phase 1-4. Ref: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md` |

---

## 📚 LIÊN QUAN

- [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) v2.3 — master ERP sidebar
- [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0 — mẫu clone format
- [`LUAT-CODE-VA-DEPLOY.md`](./LUAT-CODE-VA-DEPLOY.md) — luật code & deploy
- Memory rules liên quan: `feedback_no_duplicate_sidebar_entries.md` · `project_thu_phai_phan_loai_chiu_thue.md` · `feedback_mobile_safe_css_limits.md`

— Worker Sonnet B, 2026-05-15 | Ref: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`
