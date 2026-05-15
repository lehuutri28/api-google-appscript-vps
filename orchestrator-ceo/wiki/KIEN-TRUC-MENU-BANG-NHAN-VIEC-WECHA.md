# 📋 KIẾN TRÚC MENU BẢNG NHẬN VIỆC (TASK BOARD) WECHA — 4 CẤP CHI TIẾT + GAP

**Phiên bản**: v1.0
**Ngày**: 2026-05-15
**Áp dụng cho**: Module Bảng nhận việc (Task Board) Wecha ERP (TNHH VUA AN TOÀN, MST 0313334177)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục 2.4 "Việc của tôi / Cải tiến"
**Tham chiếu brief**: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`

---

## 📐 NGUYÊN TẮC TỔNG THỂ

1. **Sidebar phụ DỌC** bên trong `/admin/tasks/*` và `/admin/projects/*` (sticky bên trái)
2. **4 zone divider** (label uppercase mờ): VIỆC CỦA TÔI / DỰ ÁN / DUYỆT / BÁO CÁO HIỆU SUẤT
3. **MAX 6 zone**, **MAX 8 trang/zone**
4. **Mỗi trang có `perm` RBAC + icon mdi + label tiếng Việt**
5. **Header context**: dropdown "Bộ phận" — trang BÁO CÁO filter theo bộ phận
6. **Brand Crystal Glass**: matcha #4CAF50 + nâu #8B5E3C + vàng #D4A373 + Be Vietnam Pro
7. **1 entry root sidebar chính** — sidebar chính ERP rút còn "📋 Mở hệ Task Board" → `/admin/tasks`; sidebar phụ chứa toàn bộ 15 entry chi tiết (quy tắc `feedback_no_duplicate_sidebar_entries.md`)
8. **Phân ranh giới HR 8.6 / Task Board**: Task Board = giao việc nhanh cross-module (không gắn lương); HR 8.6 = giao việc chính thức có KPI tính lương. Hai module KHÔNG duplicate nhau

---

## 🗂 CẤU TRÚC 4 CẤP — CHA → CON → CHÁU → CHẮT

```
Bảng nhận việc (root /admin/tasks)                      ← CẤP 1: Sidebar phụ root
│
├─ ✅ VIỆC CỦA TÔI                                       ← CẤP 2: Zone divider
│   ├─ Việc hôm nay (mdi-calendar-today)                 ← CẤP 3: Page
│   │   ├─ Danh sách việc ngày hiện tại                  ← CẤP 4: Tab/Section
│   │   ├─ Cột: Tiêu đề / Ưu tiên / Hạn / Trạng thái / Người giao
│   │   ├─ Badge đếm việc chưa làm (header icon)
│   │   └─ Hành động: [✅ Hoàn thành] / [📝 Ghi chú] / [🔄 Chuyển]
│   ├─ Việc tuần này (mdi-calendar-week)
│   │   ├─ View danh sách / Kanban (Chưa làm / Đang làm / Xong)
│   │   ├─ Filter: Ưu tiên (P0–P3) / Người giao
│   │   └─ [📤 Xuất Excel tuần]
│   ├─ Việc quá hạn (mdi-alert-circle-outline)
│   │   ├─ Highlight đỏ theo số ngày trễ
│   │   ├─ Filter: bộ phận (nếu có quyền xem team)
│   │   └─ Hành động: [Gia hạn + lý do] / [Hoàn thành] / [Báo cáo trễ]
│   └─ Việc đã xong (mdi-check-circle-outline)
│       ├─ Filter: tháng / quý
│       ├─ Cột: Tiêu đề / Ngày giao / Ngày xong / Đúng hạn?
│       └─ [📤 Xuất Excel]
│
├─ 🗂 DỰ ÁN                                              ← CẤP 2: Zone divider
│   ├─ Danh sách dự án (mdi-folder-multiple-outline)     ← CẤP 3: Page
│   │   ├─ Tab "Đang chạy" / "Sắp bắt đầu" / "Hoàn thành" / "Tạm dừng"
│   │   ├─ Filter: bộ phận / người phụ trách
│   │   ├─ [➕ Tạo dự án]
│   │   └─ Hành động: Xem / Sửa / Lưu trữ
│   ├─ Gantt Chart (mdi-chart-gantt)
│   │   ├─ View theo dự án (chọn từ dropdown)
│   │   ├─ Zoom: Ngày / Tuần / Tháng
│   │   ├─ Kéo thả timeline task
│   │   └─ [📤 Xuất ảnh] [📤 Xuất PDF]
│   ├─ Kanban Board (mdi-view-column-outline)
│   │   ├─ Cột: Backlog / Đang làm / Review / Xong
│   │   ├─ Card: Tiêu đề / Ưu tiên / Người nhận / Hạn
│   │   ├─ Kéo thả card giữa cột
│   │   └─ [➕ Thêm việc] (trong mỗi cột)
│   └─ Timeline tổng (mdi-timeline-outline)
│       ├─ Xem song song tất cả dự án đang chạy
│       ├─ Màu theo bộ phận
│       └─ Click dự án → modal chi tiết milestone
│
├─ ☑️ DUYỆT                                              ← CẤP 2: Zone divider
│   ├─ Inbox duyệt phiếu (mdi-inbox-full)                ← CẤP 3: Page
│   │   ├─ Tab "Chờ tôi duyệt" / "Đã giao cho người khác"
│   │   ├─ Filter: loại phiếu (mua hàng / chi tiền / nghỉ phép / ...)
│   │   ├─ Badge đếm chờ duyệt (header icon)
│   │   └─ Hành động: [✅ Duyệt] / [❌ Từ chối + lý do] / [💬 Hỏi thêm]
│   ├─ Đã duyệt (mdi-check-decagram)
│   │   ├─ Filter: loại phiếu / tháng / người gửi
│   │   └─ Cột: Tiêu đề / Người gửi / Ngày duyệt / Người duyệt
│   ├─ Từ chối (mdi-close-circle-outline)
│   │   ├─ Filter: loại phiếu / tháng
│   │   └─ Cột: Tiêu đề / Người gửi / Lý do từ chối / Ngày
│   └─ Lịch sử duyệt (mdi-history)
│       ├─ Filter: loại phiếu / người duyệt / khoảng ngày
│       ├─ Cột: Tiêu đề / Trạng thái / Người duyệt / Ngày / Thời gian xử lý
│       └─ [📤 Xuất Excel]
│
└─ 📊 BÁO CÁO HIỆU SUẤT                                  ← CẤP 2: Zone divider
    ├─ KPI nhân viên tuần (mdi-account-star-outline)      ← CẤP 3: Page
    │   ├─ Filter: bộ phận / tuần
    │   ├─ Cột: NV / Việc giao / Xong / Đúng hạn% / Trễ / Điểm
    │   ├─ ⚠️ KHÔNG hiển thị thông tin lương / thu nhập
    │   └─ [📤 Xuất Excel]
    ├─ KPI bộ phận (mdi-chart-bar)
    │   ├─ Filter: bộ phận / tháng / quý
    │   ├─ Biểu đồ cột so sánh bộ phận
    │   ├─ Cột: Bộ phận / Tổng việc / Xong / Trễ / Hoàn thành%
    │   └─ [📤 Xuất Excel]
    └─ Top nhân viên xuất sắc (mdi-trophy-outline)
        ├─ Filter: tháng / quý / bộ phận
        ├─ Top 10 NV: Tên / Điểm / Việc xong đúng hạn / Huy hiệu
        └─ [📤 Xuất Excel] — chỉ admin xem
```

---

## 📋 BẢNG CHI TIẾT THEO ZONE

### ZONE 1 — VIỆC CỦA TÔI

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Việc hôm nay | `/admin/tasks/today` | `tasks.my.view` | 🔴 Chưa có |
| Việc tuần này | `/admin/tasks/week` | `tasks.my.view` | 🔴 Chưa có |
| Việc quá hạn | `/admin/tasks/overdue` | `tasks.my.view` | 🔴 Chưa có |
| Việc đã xong | `/admin/tasks/done` | `tasks.my.view` | 🔴 Chưa có |

### ZONE 2 — DỰ ÁN

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Danh sách dự án | `/admin/projects` | `tasks.project.view` | 🔴 Chưa có |
| Gantt Chart | `/admin/projects/gantt` | `tasks.project.view` | 🔴 Chưa có |
| Kanban Board | `/admin/projects/kanban` | `tasks.project.view` | 🔴 Chưa có |
| Timeline tổng | `/admin/projects/timeline` | `tasks.project.view` | 🔴 Chưa có |

### ZONE 3 — DUYỆT

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Inbox duyệt phiếu | `/admin/approvals/inbox` | `tasks.approval.approve` | 🟢 Đã có — ref 2.1 |
| Đã duyệt | `/admin/approvals/approved` | `tasks.approval.view` | 🔴 Chưa có |
| Từ chối | `/admin/approvals/rejected` | `tasks.approval.view` | 🔴 Chưa có |
| Lịch sử duyệt | `/admin/approvals/history` | `tasks.approval.view` | 🔴 Chưa có — ERP v1.0 |

### ZONE 4 — BÁO CÁO HIỆU SUẤT

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| KPI nhân viên tuần | `/admin/tasks/kpi-weekly` | `tasks.report.view` | 🔴 Chưa có |
| KPI bộ phận | `/admin/tasks/kpi-department` | `tasks.report.view` | 🔴 Chưa có |
| Top nhân viên xuất sắc | `/admin/tasks/top-performers` | `tasks.report.admin` | 🔴 Chưa có |

---

## 🔍 GAP ANALYSIS 4 CẤP

### CẤP 1 — Sidebar root

| Hạng mục | Hiện trạng | Cần làm |
|----------|-----------|---------|
| Entry root sidebar chính | `/admin/improvement-requests` (2.4) nằm rải rác trong "Việc của tôi" | Tạo entry "📋 Mở hệ Task Board" → `/admin/tasks` |
| Sub-layout sidebar phụ | Chưa có | Tạo mới với 4 zone + 15 entry |

### CẤP 2 — Zone

| Zone | Số entry | 🟢 | 🟡 | 🔴 | ♻️ |
|------|---------|----|----|----|----|
| VIỆC CỦA TÔI | 4 | 0 | 0 | 4 | 0 |
| DỰ ÁN | 4 | 0 | 0 | 4 | 0 |
| DUYỆT | 4 | 1 | 0 | 3 | 0 |
| BÁO CÁO HIỆU SUẤT | 3 | 0 | 0 | 3 | 0 |
| **Tổng** | **15** | **1** | **0** | **14** | **0** |

### CẤP 3 — Page / Trang

- **1 trang đã có** (Inbox duyệt phiếu) — cần thêm tab "Đã giao cho người khác"
- **14 trang chưa có** — build theo Phase roadmap
- Phân biệt rõ Task Board vs HR 8.6: Task Board không có cột lương, không gắn hệ số KPI lương

### CẤP 4 — Tab / Button / Nút chức năng

| Trang | Tab cần có | Nút cần có | Ghi chú |
|-------|-----------|-----------|---------|
| Inbox duyệt phiếu | Chờ tôi duyệt / Đã giao | ✅ Duyệt / ❌ Từ chối / 💬 Hỏi thêm | Tab "Đã giao" chưa có |
| Kanban Board | Backlog / Đang / Review / Xong | ➕ Thêm việc (mỗi cột) | Kéo thả — dùng lib DnD |
| KPI nhân viên tuần | — | 📤 Xuất Excel | Bắt buộc ẩn cột lương |

---

## 🗓 ROADMAP PHASE 1–4

### Phase 1 — Nền tảng cá nhân (ETA: 2026-06)
- Tạo entry root sidebar chính + sub-layout sidebar phụ 4 zone
- Build Việc hôm nay + Việc tuần này (dạng danh sách đơn giản)
- Build Inbox duyệt phiếu (bổ sung tab "Đã giao")
- Build Đã duyệt + Từ chối

### Phase 2 — Task đầy đủ (ETA: 2026-07)
- Build Việc quá hạn + Việc đã xong
- Build Lịch sử duyệt
- Tích hợp badge đếm chờ duyệt ở header icon

### Phase 3 — Quản lý dự án (ETA: 2026-08)
- Build Danh sách dự án + Kanban Board
- Build Gantt Chart (tích hợp thư viện timeline)
- Build Timeline tổng

### Phase 4 — Báo cáo hiệu suất (ETA: 2026-09)
- Build KPI nhân viên tuần + KPI bộ phận
- Build Top nhân viên xuất sắc (chỉ admin xem)
- Tích hợp phân biệt rõ với HR 8.6 (tài liệu phân ranh giới)

---

## 🚫 CẤM ĐẶC THÙ MODULE TASK BOARD

1. **KHÔNG trùng với HR 8.6 Giao việc** — phân ranh giới: Task Board = quick cross-module (không gắn KPI lương), HR 8.6 = giao việc chính thức có hệ số KPI tính lương. Hai module cần tài liệu phân biệt rõ khi onboard nhân viên
2. **KHÔNG hiển thị thông tin lương** trong bất kỳ báo cáo KPI nào của Task Board — chỉ hiện số việc, tỉ lệ hoàn thành, điểm hiệu suất task
3. **Sub-layout sidebar chính rút còn 1 entry root** khi module mở rộng — không để nhiều entry Task Board rải rác trong sidebar chính
4. **KHÔNG xoá task** — chỉ archive bằng cờ `is_archived=true`; giữ lịch sử đầy đủ để audit

---

## 📝 LỊCH SỬ THAY ĐỔI

| Phiên bản | Ngày | Nội dung | Tác giả |
|-----------|------|---------|---------|
| v1.0 | 2026-05-15 | Khởi tạo kiến trúc 4 zone × 15 entry — brief CEO ERP C7 | Worker Sonnet A |

---

— Worker Sonnet A, 2026-05-15
Ref brief: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`
