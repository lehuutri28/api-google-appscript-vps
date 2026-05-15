# 📊 KIẾN TRÚC MENU TỔNG QUAN DASHBOARD CHÍNH — 4 CẤP CHI TIẾT + GAP

**Phiên bản**: v1.0
**Ngày**: 2026-05-15
**Áp dụng cho**: Trang Tổng quan Dashboard chính — ERP Wecha (TNHH Vua An Toàn, MST 0313334177)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục 1 "Tổng quan Dashboard"
**Lưu ý đặc biệt**: Dashboard KHÔNG có sub-layout riêng — vẫn ở root `/admin`. Widget cards link sang module khác. KHÔNG nhân đôi sidebar chính.

---

## 📐 NGUYÊN TẮC TỔNG THỂ

1. **Trang root `/admin`** — KHÔNG tạo sub-layout riêng, dùng layout admin chung
2. **3 zone widget** (label mờ): HÔM NAY / NHIỆM VỤ CỦA TÔI / THÔNG TIN KINH DOANH
3. **MAX 12 widget** trên 1 màn hình — phân trang nếu thêm (tuân thủ memory `feedback_mobile_safe_css_limits.md`)
4. **Mỗi widget** có perm RBAC + link sang module gốc + icon mdi + label tiếng Việt
5. **Tự ẩn widget** nếu người dùng không có perm xem module gốc (RBAC tự động — KHÔNG show lỗi 403)
6. **Header context**: dropdown Chi nhánh → widget filter theo (KHÔNG hardcode chi nhánh)
7. **Brand Crystal Glass**: matcha #4CAF50 + nâu #8B5E3C + vàng #FFC107 + Be Vietnam Pro
8. **1 entry root sidebar chính** — Dashboard là nhóm 1 ERP master, giữ 1 entry "📊 Tổng quan" (memory `feedback_no_duplicate_sidebar_entries.md`)

---

## 🗂 CẤU TRÚC 4 CẤP — CHA → CON → CHÁU → CHẮT

```
Tổng quan Dashboard (/admin)                          ← CẤP 1: Root page (không sub-layout)
│
├─ ☀️ HÔM NAY                                          ← CẤP 2: Zone divider (label mờ)
│   ├─ Widget: Doanh Thu Hôm Nay                       ← CẤP 3: Widget card
│   │   ├─ Số DT hôm nay (VNĐ)                         ← CẤP 4: Nội dung widget
│   │   ├─ % so hôm qua (up/down arrow)
│   │   ├─ Biểu đồ mini: bar 7 ngày gần nhất
│   │   └─ [🔗 Xem chi tiết → /admin/reports/revenue]
│   ├─ Widget: Đơn Hàng Hôm Nay
│   │   ├─ Số đơn hôm nay / Giá trị TB đơn
│   │   ├─ Trạng thái: Mới / Đang xử lý / Hoàn thành
│   │   └─ [🔗 Xem tất cả → /admin/all-orders?filter=today]
│   ├─ Widget: Tồn Kho Cảnh Báo
│   │   ├─ Số mặt hàng dưới ngưỡng tồn tối thiểu
│   │   ├─ Danh sách 3 hàng cảnh báo đầu (tên SP + số tồn)
│   │   └─ [🔗 Xem quy tắc → /admin/inventory/rules]
│   ├─ Widget: Sự Kiện Hôm Nay
│   │   ├─ Số lớp học / buổi đào tạo hôm nay
│   │   ├─ Danh sách tên lớp + giờ (tối đa 3)
│   │   └─ [🔗 Xem lịch → /admin/lms/calendar?date=today]
│   └─ Widget: Mua Hàng Đang Chờ
│       ├─ Số đơn mua hàng chờ duyệt
│       ├─ Tổng giá trị (VNĐ)
│       └─ [🔗 Xem đơn → /admin/purchase-orders?status=pending]
│
├─ 👤 NHIỆM VỤ CỦA TÔI                                ← Zone cá nhân theo user
│   ├─ Widget: Việc Của Tôi
│   │   ├─ Số việc chưa hoàn thành (hôm nay)
│   │   ├─ Số việc quá hạn (màu đỏ)
│   │   └─ [🔗 Xem tất cả → /admin/hr/my-work]
│   ├─ Widget: Cảnh Báo Bảo Mật
│   │   ├─ Số sự kiện bảo mật cần xem xét (24h gần nhất)
│   │   ├─ Mức nghiêm trọng: Cao / Trung / Thấp
│   │   └─ [🔗 Xem log → /admin/audit-logs/critical]
│   ├─ Widget: Chờ Phê Duyệt
│   │   ├─ Số yêu cầu chờ tôi phê duyệt
│   │   ├─ Loại: Đơn hàng / Nghỉ phép / Chi phí
│   │   └─ [🔗 Vào hộp thư → /admin/approvals/inbox]
│   └─ Widget: Góp Ý Chưa Xử Lý
│       ├─ Số góp ý khách hàng / nội bộ chưa phản hồi
│       ├─ Mới nhất: tên + tóm tắt (1 dòng)
│       └─ [🔗 Xem góp ý → /admin/feedback?status=open]
│
└─ 📈 THÔNG TIN KINH DOANH                            ← Zone BI tổng quan (nhanh)
    ├─ Widget: Top Sản Phẩm Tuần
    │   ├─ Danh sách top 5 SP bán chạy (tên + SL + DT)
    │   └─ [🔗 Báo cáo đầy đủ → /admin/reports/by-product]
    ├─ Widget: Top Khách Hàng Tuần
    │   ├─ Danh sách top 5 KH (tên + tổng đơn + DT)
    │   └─ [🔗 Báo cáo đầy đủ → /admin/reports/by-customer]
    └─ Widget: Tin Tức & Thông Báo
        ├─ Danh sách 3 thông báo mới nhất (tiêu đề + ngày)
        ├─ Loại: Nội bộ / Hệ thống / Công ty
        └─ [🔗 Xem tất cả → /admin/knowledge?type=news]
```

---

## 🎨 LOẠI WIDGET + PATTERN CHUẨN

### 🟩 Loại A — Widget SỐ LIỆU (Metric card)
**Áp dụng:** Doanh Thu Hôm Nay / Đơn Hàng Hôm Nay / Việc Của Tôi / Chờ Phê Duyệt / Cảnh Báo Bảo Mật / Góp Ý Chưa Xử

**Layout card:**
```
┌─────────────────────────────────┐
│ icon  Tiêu đề widget      [🔗]  │
│                                 │
│    [Số liệu lớn]   ↑ +12%       │
│    [Mô tả phụ ngắn]             │
└─────────────────────────────────┘
```
**Cache**: 5 phút — fetch lại khi reload trang
**Loading state**: skeleton card (KHÔNG layout shift)

### 🟨 Loại B — Widget DANH SÁCH (List card)
**Áp dụng:** Tồn Kho Cảnh Báo / Sự Kiện Hôm Nay / Mua Hàng Đang Chờ / Top Sản Phẩm / Top Khách Hàng / Tin Tức

**Layout card:**
```
┌─────────────────────────────────┐
│ icon  Tiêu đề widget      [🔗]  │
│ ─────────────────────────────── │
│  • Tên mục 1        Giá trị 1   │
│  • Tên mục 2        Giá trị 2   │
│  • Tên mục 3        Giá trị 3   │
│  + N mục khác...                │
└─────────────────────────────────┘
```
**Giới hạn**: tối đa 5 dòng trong widget — còn lại hiện "N mục khác"
**Cache**: 5 phút

---

## 📊 BẢNG CHI TIẾT WIDGET

### Zone 1 — HÔM NAY (5 widget)

| Tên Widget | Link đích | Perm gốc | Perm widget | Status |
|-----------|-----------|----------|-------------|--------|
| Doanh Thu Hôm Nay | `/admin/reports/revenue` | `reports.revenue.view` | `dashboard.today.revenue` | 🔴 Chưa có |
| Đơn Hàng Hôm Nay | `/admin/all-orders?filter=today` | `orders.view` | `dashboard.today.orders` | 🟢 Ref 3.4.1 |
| Tồn Kho Cảnh Báo | `/admin/inventory/rules` | `inventory.rules.view` | `dashboard.today.inventory` | 🟢 Ref 3.3.4 |
| Sự Kiện Hôm Nay | `/admin/lms/calendar?date=today` | `lms.calendar.view` | `dashboard.today.events` | 🟢 Ref 6.2.1 |
| Mua Hàng Đang Chờ | `/admin/purchase-orders?status=pending` | `purchase.view` | `dashboard.today.purchase` | 🟢 Ref 5.6.2 |

### Zone 2 — NHIỆM VỤ CỦA TÔI (4 widget)

| Tên Widget | Link đích | Perm gốc | Perm widget | Status |
|-----------|-----------|----------|-------------|--------|
| Việc Của Tôi | `/admin/hr/my-work` | `hr.my-work.view` | `dashboard.me.tasks` | 🟢 Ref 8.6.5 |
| Cảnh Báo Bảo Mật | `/admin/audit-logs/critical` | `system.audit.view` | `dashboard.me.security` | 🟢 Ref 10.3.3 |
| Chờ Phê Duyệt | `/admin/approvals/inbox` | `approvals.view` | `dashboard.me.approvals` | 🟢 Ref 2.1 |
| Góp Ý Chưa Xử Lý | `/admin/feedback?status=open` | `feedback.view` | `dashboard.me.feedback` | 🟡 Partial (Ref 10.6.1) |

### Zone 3 — THÔNG TIN KINH DOANH (3 widget)

| Tên Widget | Link đích | Perm gốc | Perm widget | Status |
|-----------|-----------|----------|-------------|--------|
| Top Sản Phẩm Tuần | `/admin/reports/by-product` | `reports.sales.view` | `dashboard.bi.top-product` | 🔴 Chưa có |
| Top Khách Hàng Tuần | `/admin/reports/by-customer` | `reports.sales.view` | `dashboard.bi.top-customer` | 🔴 Chưa có |
| Tin Tức & Thông Báo | `/admin/knowledge?type=news` | `knowledge.view` | `dashboard.bi.news` | 🟡 Partial (Ref 8.7 + 10.4.2) |

---

## 🔍 GAP ANALYSIS — 12 WIDGET

### 🔴 Cấp 1 — BUILD MỚI hoàn toàn (3 widget)

| Widget | Lý do | Phụ thuộc |
|--------|-------|-----------|
| Doanh Thu Hôm Nay | API `/admin/reports/revenue` chưa có | Cần Phase 1 module Báo cáo Tổng xong trước |
| Top Sản Phẩm Tuần | API `/admin/reports/by-product` chưa có | Cần Phase 2 module Báo cáo Tổng xong trước |
| Top Khách Hàng Tuần | API `/admin/reports/by-customer` chưa có | Cần Phase 2 module Báo cáo Tổng xong trước |

### 🟡 Cấp 2 — PARTIAL (2 widget)

| Widget | Status hiện tại | Cần làm |
|--------|-----------------|---------|
| Góp Ý Chưa Xử Lý | Trang `/admin/feedback` có nhưng filter `?status=open` chưa ổn định | Verify filter param + link đúng |
| Tin Tức & Thông Báo | Trang Knowledge có nhưng filter `?type=news` cần kiểm tra | Verify API endpoint + data type |

### 🟢 Cấp 3 — ĐỦ ĐIỀU KIỆN, chỉ cần wire vào Dashboard (7 widget)

| Widget | Module gốc | Cần làm |
|--------|-----------|---------|
| Đơn Hàng Hôm Nay | Đơn hàng (ref 3.4.1) | Tạo API endpoint `/api/dashboard/today-orders` + widget component |
| Tồn Kho Cảnh Báo | Tồn kho (ref 3.3.4) | Tạo API endpoint `/api/dashboard/inventory-alerts` + widget component |
| Sự Kiện Hôm Nay | LMS Calendar (ref 6.2.1) | Tạo API endpoint `/api/dashboard/today-events` + widget component |
| Mua Hàng Đang Chờ | Mua hàng (ref 5.6.2) | Tạo API endpoint `/api/dashboard/pending-purchase` + widget component |
| Việc Của Tôi | HR (ref 8.6.5) | Tạo API endpoint `/api/dashboard/my-tasks` + widget component |
| Cảnh Báo Bảo Mật | Audit (ref 10.3.3) | Tạo API endpoint `/api/dashboard/security-alerts` + widget component |
| Chờ Phê Duyệt | Approvals (ref 2.1) | Tạo API endpoint `/api/dashboard/pending-approvals` + widget component |

---

## 🚀 ROADMAP — 4 PHASE

### PHASE 1 (2-3 ngày) — Dashboard shell + 5 widget Zone HÔM NAY
**Build mới:**
- Component `DashboardGrid.tsx` — grid 3 zone × max 12 widget + responsive
- Component `MetricCard.tsx` (Loại A) — skeleton loading + auto-hide nếu thiếu perm
- Component `ListCard.tsx` (Loại B) — giới hạn 5 dòng + link đích
- Context `useBranchContext()` — dropdown Chi nhánh filter toàn dashboard
- 5 API endpoints `/api/dashboard/today-*` + widget components
- Wire RBAC: widget tự ẩn nếu thiếu perm (KHÔNG hiện lỗi)

**Test:** mở `/admin` với 3 role (admin/manager/staff) → widget hiện/ẩn đúng

### PHASE 2 (1-2 ngày) — Zone NHIỆM VỤ CỦA TÔI (4 widget)
- 4 API endpoints `/api/dashboard/me-*`
- Verify filter `?status=open` cho widget Góp ý
- Test trên mobile thật (anim ≤5, backdrop ≤15 — memory rule)

### PHASE 3 (phụ thuộc Báo cáo Tổng Phase 1-2) — Zone THÔNG TIN KINH DOANH
- Widget Top SP + Top KH cần API từ module Báo cáo Tổng
- Chỉ build sau khi `/admin/reports/by-product` và `/admin/reports/by-customer` xong
- Verify `/admin/knowledge?type=news` endpoint

### PHASE 4 (tuỳ chọn) — Cá nhân hoá + Mobile PWA
- Cho phép user kéo-thả sắp xếp widget (C7 đề xuất — chờ Letri duyệt)
- Thêm widget Lịch tháng mini (C7 đề xuất — chờ Letri duyệt)
- Notification badge realtime qua WebSocket (C7 đề xuất — chờ Letri duyệt)

**Tổng ETA (Phase 1-3):** 5-8 ngày làm việc (sau khi Báo cáo Tổng Phase 2 xong).

---

## 🚫 CẤM ĐẶC THÙ TỔNG QUAN DASHBOARD

1. **CẤM hardcode 5 chi nhánh** — widget filter theo branch context header; gọi API `/api/branches?active=true` khi load
2. **CẤM render quá 12 widget** — nếu role có nhiều hơn → phân trang hoặc tab zone; tránh scroll dài trên mobile
3. **CẤM hiện widget mà người dùng không có perm xem module gốc** — RBAC kiểm tra perm gốc; widget tự ẩn hoàn toàn (KHÔNG hiện "Bạn không có quyền")
4. **CẤM hardcode data trong widget** — mọi số liệu fetch từ API real-time; cache tối đa 5 phút; KHÔNG mock data tĩnh
5. **CẤM vi phạm CSS mobile** — animation ≤5 instance, backdrop-filter ≤15 element, bg-fixed = 0 (memory `feedback_mobile_safe_css_limits.md`); test trên mobile thật trước báo hoàn thành

---

## 🔄 LỊCH SỬ THAY ĐỔI

| Ngày | Người | Thay đổi |
|------|-------|----------|
| 2026-05-15 | Worker Sonnet B | v1.0 — Tạo lần đầu theo brief CEO C7. 3 zone × 12 widget. GAP analysis 4 cấp. Roadmap Phase 1-4. Ref: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md` |

---

## 📚 LIÊN QUAN

- [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) v2.3 — master ERP sidebar (mục 1 Dashboard)
- [`KIEN-TRUC-MENU-BAO-CAO-TONG-WECHA.md`](./KIEN-TRUC-MENU-BAO-CAO-TONG-WECHA.md) v1.0 — module Báo cáo Tổng (phụ thuộc Phase 3)
- [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0 — mẫu clone format
- [`LUAT-CODE-VA-DEPLOY.md`](./LUAT-CODE-VA-DEPLOY.md) — luật code & deploy
- Memory rules liên quan: `feedback_no_duplicate_sidebar_entries.md` · `feedback_mobile_safe_css_limits.md` · `feedback_test_each_button_before_deploy.md`

— Worker Sonnet B, 2026-05-15 | Ref: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`
