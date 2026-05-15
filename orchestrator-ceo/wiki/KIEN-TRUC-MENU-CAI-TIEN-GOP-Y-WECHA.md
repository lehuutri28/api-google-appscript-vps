# 💬 KIẾN TRÚC MENU CẢI TIẾN GÓP Ý WECHA — 4 CẤP CHI TIẾT + GAP

**Phiên bản**: v1.0
**Ngày**: 2026-05-15
**Áp dụng cho**: Module Cải tiến & Góp ý Wecha ERP (TNHH VUA AN TOÀN, MST 0313334177)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục 10.6 "Góp ý NV" + mục 2.2–2.3 "Việc của tôi"
**Tham chiếu brief**: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`

---

## 📐 NGUYÊN TẮC TỔNG THỂ

1. **Sidebar phụ DỌC** bên trong `/admin/feedback/*` (sticky bên trái)
2. **3 zone divider** (label uppercase mờ): TIẾP NHẬN / XỬ LÝ / BÁO CÁO
3. **MAX 6 zone**, **MAX 8 trang/zone**
4. **Mỗi trang có `perm` RBAC + icon mdi + label tiếng Việt**
5. **Header context**: không có dropdown bổ sung — feedback là toàn hệ thống
6. **Brand Crystal Glass**: matcha #4CAF50 + nâu #8B5E3C + vàng #D4A373 + Be Vietnam Pro
7. **1 entry root sidebar chính** — sidebar chính ERP rút còn "💬 Mở hệ Góp ý" → `/admin/feedback`; sidebar phụ chứa toàn bộ 10 entry chi tiết (quy tắc `feedback_no_duplicate_sidebar_entries.md`)
8. **Ẩn danh theo cài đặt**: NV gửi feedback có thể chọn ẩn tên — hệ thống lưu identity nhưng báo cáo public không hiển thị (tuân thủ NĐ 13/2023 PII)

---

## 🗂 CẤU TRÚC 4 CẤP — CHA → CON → CHÁU → CHẮT

```
Cải tiến & Góp ý (root /admin/feedback)                ← CẤP 1: Sidebar phụ root
│
├─ 📬 TIẾP NHẬN                                          ← CẤP 2: Zone divider
│   ├─ Hộp góp ý NV — admin xem (mdi-inbox)              ← CẤP 3: Page
│   │   ├─ Tab "Chưa đọc" / "Đã đọc" / "Đã xử lý"       ← CẤP 4: Tab/Section
│   │   ├─ Filter: chi nhánh / loại góp ý / mức ưu tiên
│   │   ├─ Badge đếm chưa đọc (header icon)
│   │   └─ Hành động: [📖 Đọc] / [🔖 Phân loại] / [📤 Chuyển xử lý]
│   ├─ NV gửi mới (mdi-message-plus-outline)
│   │   ├─ Form: Loại góp ý / Tiêu đề / Nội dung / Đính kèm ảnh
│   │   ├─ Checkbox "Gửi ẩn danh" (lưu identity, ẩn khỏi báo cáo public)
│   │   └─ [📤 Gửi góp ý]
│   ├─ Góp ý của tôi (mdi-message-text-outline)
│   │   ├─ Tab "Đang xử lý" / "Đã phản hồi" / "Đã đóng"
│   │   ├─ Timeline trạng thái mỗi góp ý
│   │   └─ Hành động: [💬 Hỏi thêm] / [✅ Xác nhận đã xử lý]
│   └─ Khiếu nại khách hàng (mdi-alert-box-outline)
│       ├─ Tab "Mới" / "Đang xử lý" / "Đã giải quyết"
│       ├─ Filter: chi nhánh / kênh tiếp nhận (trực tiếp/Zalo/hotline)
│       ├─ Cột: Mã / KH / Nội dung / Mức ưu tiên / Ngày / Trạng thái
│       ├─ [➕ Ghi nhận khiếu nại]
│       └─ Hành động: Xem / Giao xử lý / Đóng case
│
├─ ⚙️ XỬ LÝ                                              ← CẤP 2: Zone divider
│   ├─ Phân loại + Phản hồi (mdi-tag-multiple-outline)   ← CẤP 3: Page
│   │   ├─ Tab "Chưa phân loại" / "Đã phân loại"
│   │   ├─ Cột: Mã / Nội dung / Loại / Mức ưu tiên / Người xử lý / SLA
│   │   ├─ Gắn tag: Cải tiến quy trình / Lỗi hệ thống / Môi trường / Đãi ngộ / Khác
│   │   ├─ Gắn mức ưu tiên: P0 critical / P1 cao / P2 thường / P3 thấp
│   │   └─ [✏️ Phân loại + Giao xử lý] / [💬 Phản hồi NV]
│   ├─ Đang xử lý (mdi-progress-clock)
│   │   ├─ Filter: người xử lý / loại / mức ưu tiên
│   │   ├─ Cột: Mã / Tiêu đề / Người xử lý / Ngày nhận / Hạn SLA / Quá hạn?
│   │   ├─ Highlight đỏ khi quá SLA
│   │   └─ Hành động: [Cập nhật tiến độ] / [Yêu cầu hỗ trợ] / [Đóng case]
│   └─ Đã đóng case (mdi-check-circle-outline)
│       ├─ Filter: loại / tháng / người xử lý
│       ├─ Cột: Mã / Tiêu đề / Kết quả / Ngày đóng / Thời gian xử lý
│       └─ [📤 Xuất Excel]
│
└─ 📊 BÁO CÁO                                            ← CẤP 2: Zone divider
    ├─ Theo người gửi (mdi-account-details)               ← CẤP 3: Page
    │   ├─ Filter: bộ phận / tháng
    │   ├─ Cột: Bộ phận / Số góp ý / Đã xử lý / Đang xử lý / Quá hạn
    │   ├─ ⚠️ KHÔNG hiển thị tên cá nhân — chỉ tổng hợp theo bộ phận
    │   └─ [📤 Xuất Excel]
    ├─ Theo chi nhánh (mdi-office-building-outline)
    │   ├─ Filter: chi nhánh / khoảng ngày
    │   ├─ Biểu đồ cột: số góp ý theo chi nhánh theo tháng
    │   ├─ Cột: Chi nhánh / Loại phổ biến / Tổng / Giải quyết% / TB xử lý (ngày)
    │   └─ [📤 Xuất Excel]
    └─ Xu hướng tháng (mdi-chart-line)
        ├─ Filter: năm / loại góp ý
        ├─ Biểu đồ đường: số góp ý theo tháng + tỉ lệ giải quyết đúng hạn
        ├─ Top 5 loại góp ý nhiều nhất
        └─ [📤 Xuất Excel]
```

---

## 📋 BẢNG CHI TIẾT THEO ZONE

### ZONE 1 — TIẾP NHẬN

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Hộp góp ý NV (admin xem) | `/admin/feedback` | `feedback.view` | 🟢 Đã có — ref 10.6.1 |
| NV gửi mới | `/feedback/new` | `feedback.submit` | 🟢 Đã có — ref 2.2 |
| Góp ý của tôi | `/feedback/my` | `feedback.my.view` | 🟢 Đã có — ref 2.3 |
| Khiếu nại khách hàng | `/admin/feedback/complaints` | `feedback.complaint.view` | 🔴 Chưa có |

### ZONE 2 — XỬ LÝ

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Phân loại + Phản hồi | `/admin/feedback/triage` | `feedback.triage` | 🔴 Chưa có |
| Đang xử lý | `/admin/feedback/in-progress` | `feedback.process` | 🔴 Chưa có |
| Đã đóng case | `/admin/feedback/closed` | `feedback.view` | 🔴 Chưa có |

### ZONE 3 — BÁO CÁO

| Tên | Path | Perm | Status |
|-----|------|------|--------|
| Theo người gửi | `/admin/feedback/by-user` | `feedback.report.view` | 🔴 Chưa có |
| Theo chi nhánh | `/admin/feedback/by-branch` | `feedback.report.view` | 🔴 Chưa có |
| Xu hướng tháng | `/admin/feedback/trends` | `feedback.report.view` | 🔴 Chưa có |

---

## 🔍 GAP ANALYSIS 4 CẤP

### CẤP 1 — Sidebar root

| Hạng mục | Hiện trạng | Cần làm |
|----------|-----------|---------|
| Entry root sidebar chính | 3 entry rải rác (10.6 + 2.2 + 2.3) ở 2 zone khác nhau | Tạo "💬 Mở hệ Góp ý" → `/admin/feedback`; sub-layout ôm 10 entry |
| Sub-layout sidebar phụ | Chưa có | Tạo mới với 3 zone + 10 entry |

### CẤP 2 — Zone

| Zone | Số entry | 🟢 | 🟡 | 🔴 | ♻️ |
|------|---------|----|----|----|----|
| TIẾP NHẬN | 4 | 3 | 0 | 1 | 0 |
| XỬ LÝ | 3 | 0 | 0 | 3 | 0 |
| BÁO CÁO | 3 | 0 | 0 | 3 | 0 |
| **Tổng** | **10** | **3** | **0** | **7** | **0** |

### CẤP 3 — Page / Trang

- **3 trang đã có** (Hộp góp ý admin / NV gửi mới / Góp ý của tôi) — cần review UX: tab trạng thái, badge đếm, timeline
- **7 trang chưa có** — build theo Phase roadmap
- Cần cơ chế gắn SLA cho từng mức ưu tiên (P0: 4h / P1: 24h / P2: 72h / P3: 7 ngày)

### CẤP 4 — Tab / Button / Nút chức năng

| Trang | Tab cần có | Nút cần có | Ghi chú |
|-------|-----------|-----------|---------|
| Hộp góp ý admin | Chưa đọc / Đã đọc / Đã xử lý | 📖 Đọc / 🔖 Phân loại / 📤 Chuyển | Badge đếm chưa đọc |
| NV gửi mới | — | 📤 Gửi / Checkbox ẩn danh | Checkbox ẩn danh PII |
| Góp ý của tôi | Đang xử lý / Đã phản hồi / Đã đóng | 💬 Hỏi thêm / ✅ Xác nhận | Timeline trạng thái |
| Phân loại + Phản hồi | Chưa phân loại / Đã phân loại | ✏️ Phân loại / 💬 Phản hồi | Tag + SLA bắt buộc |

---

## 🗓 ROADMAP PHASE 1–4

### Phase 1 — Nâng cấp trang đã có (ETA: 2026-06)
- Tạo entry root sidebar chính + sub-layout sidebar phụ 3 zone
- Nâng cấp Hộp góp ý admin: thêm tab 3 trạng thái + badge đếm chưa đọc
- Nâng cấp NV gửi mới: thêm checkbox ẩn danh (lưu identity, ẩn báo cáo public)
- Nâng cấp Góp ý của tôi: thêm tab + timeline trạng thái

### Phase 2 — Luồng xử lý (ETA: 2026-07)
- Build Phân loại + Phản hồi (triage) với tag + mức ưu tiên P0–P3
- Build Đang xử lý + highlight quá SLA
- Build Đã đóng case
- Cấu hình SLA: P0=4h / P1=24h / P2=72h / P3=7 ngày

### Phase 3 — Khiếu nại KH (ETA: 2026-08)
- Build Khiếu nại khách hàng với đa kênh (trực tiếp / Zalo / hotline)
- Tích hợp giao case cho nhân viên xử lý
- Alert tự động khi case sắp quá SLA

### Phase 4 — Báo cáo & Phân tích (ETA: 2026-09)
- Build 3 báo cáo (theo bộ phận ẩn tên / theo chi nhánh / xu hướng tháng)
- Dashboard tổng góp ý
- Xuất Excel định kỳ tự động gửi quản lý

---

## 🚫 CẤM ĐẶC THÙ MODULE CẢI TIẾN GÓP Ý

1. **KHÔNG hiển thị tên cá nhân** trong bất kỳ báo cáo public nào — báo cáo chỉ tổng hợp theo bộ phận/chi nhánh. Identity lưu trong DB cho admin xem khi cần điều tra, nhưng export Excel chỉ có bộ phận (tuân thủ NĐ 13/2023 PDPD PII)
2. **KHÔNG xoá feedback** — chỉ archive bằng cờ `is_archived=true`. Giữ toàn bộ lịch sử để audit (quy tắc `feedback_no_delete_archive_only.md`)
3. **KHÔNG để khách hàng** thấy nội dung feedback nội bộ nhân viên — hai luồng riêng biệt: NV (`/feedback/*`) và KH (`/admin/feedback/complaints`), phân quyền RBAC khác nhau
4. **Cấp ưu tiên SLA bắt buộc** — P0 critical (4h) / P1 (24h) / P2 (72h) / P3 (7 ngày). Mọi case triage PHẢI gán mức ưu tiên trước khi chuyển sang trạng thái "Đang xử lý"

---

## 📝 LỊCH SỬ THAY ĐỔI

| Phiên bản | Ngày | Nội dung | Tác giả |
|-----------|------|---------|---------|
| v1.0 | 2026-05-15 | Khởi tạo kiến trúc 3 zone × 10 entry — brief CEO ERP C7 | Worker Sonnet A |

---

— Worker Sonnet A, 2026-05-15
Ref brief: `BRIEF-C7-KIEN-TRUC-5-MODULE-CON-THIEU-20260515.md`
