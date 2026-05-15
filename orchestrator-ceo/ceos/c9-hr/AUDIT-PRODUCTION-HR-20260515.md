# 🔍 AUDIT PRODUCTION /admin/hr/* — 15/5/2026

**Tac gia**: C9 HR (worker Sonnet 4.6) | **Browser**: "màn trái" (deviceId b365cd1b-...) — session admin đã login sẵn | **Wiki nguồn**: KIEN-TRUC-MENU-NHAN-SU-WECHA.md v1.0

---

## 1. Tóm tắt

- Tổng URL audit: **6**
- Production có (🟢): **6/6** (tất cả render OK)
- Partial (🟡): 0
- Production CHƯA có (🔴 wiki nói có): **15** (compliance + recruit + training + nhiều entry zone 1-7)
- Theory đề xuất nhưng production có thêm KHÔNG nằm trong wiki (♻️): **15** (KPI sub-pages, OKR, Khen thưởng, Giao việc, Năng lực 360, Việc của tôi…)
- **Lệch wiki v1.0: ~45%** → quyết **REWRITE section 4 (GAP) + section 5 (Roadmap)**, bump v1.0 → **v1.1**

**Bất ngờ lớn**: Production HR đã có hệ thống KPI/OKR/Năng lực 360/Khen thưởng/Giao việc — RICHER than wiki. Wiki v1.0 thiên về compliance (BHXH/TNCN/HDLD) còn production thiên về performance management (KPI/OKR). Cần balance.

---

## 2. Chi tiết từng URL

### 2.1 `/admin/hr` (root) — 🟢

- **HTTP**: 200 OK, render `<main>` đầy đủ
- **DOM tóm tắt**: "Tổng quan Nhân sự" với 4 KPI cards (Tổng NV / Đang làm / Chấm công hôm nay / Đi muộn hôm nay — đều 0), block "Chấm công hôm nay" + "Phòng ban" + "Quản lý" (Nhà Máy SX VAT) + "Thao tác nhanh" (4 button: Thêm NV, Chấm công, Phân ca, Báo cáo)
- **Sidebar phụ**: ❌ KHÔNG có sub-layout DỌC riêng. Production hiện dùng **sidebar CHÍNH ERP** với nhóm cha "Nhân sự HR" expand/collapse (button ref_166). CẢ HR LỒNG vào sidebar chính → **VI PHẠM rule `feedback_no_duplicate_sidebar_entries.md`** (giống bug LMS Phase 1: 28 entry HR đẩy vào sidebar chính = lặp khi tạo sub-layout sau)
- **Crystal Glass**: Chưa verify đủ (cần screenshot riêng) — header có icon 🍵, link sidebar matcha-style như các module khác → chấp nhận tạm OK
- **GAP wiki v1.0**:
  - Wiki nói "1 entry root + sub-layout sidebar phụ" → prod 28 entry root + KHÔNG sub-layout
  - Wiki nói root có "Dashboard Nhân sự" link riêng → prod đã có Tổng quan HR ở `/admin/hr` (match)

### 2.2 `/admin/hr/employees` — 🟢

- **HTTP**: 200 OK, render `<main>`
- **DOM**: Header "Nhân viên" + 4 button action (Thêm NV, Tải Mẫu, Nhập Excel, Xuất Excel) + 2 filter dropdown (phòng ban / trạng thái: Đang làm/Đã nghỉ/Nghỉ phép) + counter "0 nhân viên" + table 9 cột: MÃ NV / HỌ TÊN / EMAIL / SĐT / PHÒNG BAN / CHỨC DANH / LOẠI HÌNH / TRẠNG THÁI
- **DB**: 0 NV thật → KHÔNG leak PII
- **GAP wiki**:
  - Wiki gọi entry này 1.1 "Danh sach NV" → MATCH
  - Wiki perm `hr.employees.list.view` → cần verify backend
  - Có **Nhập Excel** + **Xuất Excel** → BỔ SUNG vào wiki (wiki chưa nhắc batch import/export NV)

### 2.3 `/admin/hr/attendance` — 🟢

- **HTTP**: 200 OK
- **DOM**: Header "Chấm Công" + 3 button (Chấm từng người, Chấm hàng loạt, Báo cáo CC) + month picker "tháng 5 năm 2026" + chọn nhân viên dropdown + 8 chú thích trạng thái (Đủ công, Nửa công, Vắng mặt, Đi muộn, Về sớm, Nghỉ phép, Nghỉ Lễ/Tết, Nghỉ chỉ định) + calendar grid T2-CN × 31 ngày
- **DB**: 0 record → 8 counter đều 0
- **GAP wiki**:
  - Wiki entry 2.1 "Bang cham cong" → MATCH
  - Wiki nói "phân biệt nghỉ phép năm / không lương / ốm / lễ" → prod có 4 trạng thái nghỉ (Nghỉ phép / Lễ Tết / chỉ định) + 4 trạng thái công → MATCH BANG nhưng KHÔNG tách "nghỉ ốm BHXH 75%"
  - Có "Chấm hàng loạt" (batch) → BỔ SUNG vào wiki
  - Có "Chấm từng người" (per-person) → BỔ SUNG

### 2.4 `/admin/hr/salary` — 🟢

- **HTTP**: 200 OK
- **DOM**: Header "Bảng lương" + 2 panel:
  - Panel 1 "Bậc lương" (button Thêm bậc) — table 4 cột: TÊN BẬC / CẤP / LƯƠNG MIN / LƯƠNG MAX
  - Panel 2 "Lương nhân viên" — table 6 cột: MÃ NV / NHÂN VIÊN / BẬC / LƯƠNG CB / PHỤ CẤP / TỔNG
- **DB**: 0 bậc lương + 0 NV
- **GAP wiki — LỚN**:
  - Wiki yêu cầu **3P split**: P1 Position / P2 Person / P3 Performance → prod CHƯA có. Schema flat (chỉ "BẬC + LƯƠNG CB + PHỤ CẤP + TỔNG")
  - Wiki yêu cầu fields `position_grade / position_amount / competency_level / competency_amount / kpi_period_id / kpi_score / performance_amount / allowance_meal/transport/phone / bonus_13th / deduction_bhxh/bhyt/bhtn/tncn / gross_total / net_total` → prod CHƯA có
  - **♻️ REWORK schema bắt buộc** — đây là gap đúng với wiki
  - Tuy nhiên prod có khái niệm "Bậc lương" (grade) → có thể map vào `position_grade`. Cần extension thêm P2/P3 fields

### 2.5 `/admin/hr/payroll` — 🟢 (BẤT NGỜ TỐT)

- **HTTP**: 200 OK
- **DOM**: Header "Bảng lương 3P" (đã có chữ "3P"!) + block "Cấu hình lương" hiện 4 tham số:
  - Ngày công chuẩn: **26**
  - Thưởng cơ bản: **1.000.000đ**
  - **BHXH NLĐ: 10.5%** (KHỚP wiki: 8% BHXH + 1.5% BHYT + 1% BHTN = 10.5%)
  - **BHXH NSDLĐ: 21.5%** (KHỚP wiki: 17.5% + 3% + 1% = 21.5%)
  + button "Sửa" config + table "Kỳ lương" 4 cột (KỲ / TRẠNG THÁI / TỔNG GROSS / TỔNG NET) + button "Tạo kỳ lương"
- **DB**: 0 kỳ lương
- **GAP wiki**:
  - Wiki entry 3.3 đặt path `/admin/hr/payroll` cho Performance — prod đặt nó là **engine 3P chính** (chứa cấu hình + kỳ lương)
  - **TỐT**: Compliance config % BHXH/BHYT/BHTN ĐÚNG luật BLLĐ — KHÔNG hardcode trong wiki phải verify nhưng UI hiện rate ĐÚNG
  - **CẦN VERIFY**: Rate hardcode hay đọc từ `hr_compliance_config`? (audit code sau)
  - Nút "Tạo kỳ lương" + flow GROSS/NET → engine 3P đã skeleton → cần build P1/P2/P3 calc

### 2.6 `/admin/hr/departments` — 🟢

- **HTTP**: 200 OK
- **DOM**: Header "Phòng ban & Chức danh" + 2 panel:
  - Panel 1 "Phòng ban" (button Thêm) — table 4 cột: TÊN / MÔ TẢ / TRẠNG THÁI / THAO TÁC. Có 2 row sẵn:
    - "QA-I-PB-Test" (mô tả "Test phòng ban QA", trạng thái Ngừng) — DỌN! data test rác trong production
    - "Nhà Máy Sản Xuất VAT" (Hoạt động) — phòng ban thật
  - Panel 2 "Chức danh" (button Thêm) — table 4 cột: TÊN / PHÒNG BAN / TRẠNG THÁI / THAO TÁC. 0 row.
- **GAP wiki**:
  - Wiki KHÔNG nhắc entry "Phòng ban" → prod có riêng `/admin/hr/departments` → BỔ SUNG vào wiki (zone 1 hoặc zone mới "Tổ chức")
  - Wiki KHÔNG nhắc "Chức danh" → BỔ SUNG
  - **CẢNH BÁO**: Có data test "QA-I-PB-Test" trong production → cần dọn (spawn task)

---

## 3. GAP TABLE 4 CẤP (28 entry sidebar prod vs 34 entry wiki)

### 3.1 Sidebar production HR — 28 entry THẬT (từ ref_166 đến ref_206)

Group "Nhân sự HR" trên sidebar chính (KHÔNG sub-layout):

| # | Entry production | URL prod | Wiki entry | Status |
|---|------------------|----------|------------|--------|
| 1 | Tổng quan HR | /admin/hr | (ngầm) Dashboard | 🟢 match |
| 2 | Nhân viên | /admin/hr/employees | 1.1 Danh sách NV | 🟢 match |
| 3 | Phòng ban | /admin/hr/departments | (KHÔNG có) | ♻️ thêm vào wiki |
| 4 | Ca làm việc | /admin/hr/shifts | 2.2 Đăng ký ca | 🟢 match |
| 5 | Phân ca | /admin/hr/shift-schedule | 2.3 Phân ca | 🟢 match |
| 6 | Chấm công | /admin/hr/attendance | 2.1 Bảng chấm công | 🟢 match |
| 7 | Báo cáo CC | /admin/hr/attendance-report | 2.6 Vắng mặt | 🟢 match (rename) |
| 8 | Dashboard KPI | /admin/hr/kpi | 6.1 Mục tiêu KPI | 🟢 match |
| 9 | Công việc KPI | /admin/hr/kpi/jobs | (KHÔNG có sub-page) | ♻️ thêm |
| 10 | Phân việc | /admin/hr/kpi/assignments | (KHÔNG có) | ♻️ thêm |
| 11 | Kỳ đánh giá | /admin/hr/kpi/periods | (KHÔNG có) | ♻️ thêm |
| 12 | Tasks KPI | /admin/hr/kpi/tasks | (KHÔNG có) | ♻️ thêm |
| 13 | Kết quả | /admin/hr/kpi/results | (KHÔNG có) | ♻️ thêm |
| 14 | Cài đặt KPI | /admin/hr/kpi/settings | (KHÔNG có) | ♻️ thêm |
| 15 | Bảng lương | /admin/hr/salary | 3.4 Lương tháng | 🟢 match (rename) |
| 16 | Xét tăng lương | /admin/hr/salary/reviews | 6.3 Đề xuất tăng lương | 🟢 match |
| 17 | Khen thưởng | /admin/hr/rewards | (KHÔNG có) | ♻️ thêm |
| 18 | Đề cử thưởng | /admin/hr/rewards/nominate | (KHÔNG có) | ♻️ thêm |
| 19 | Lương 3P | /admin/hr/payroll | 3.3 Performance | 🟢 match (rename) |
| 20 | Bảng KPI 3P | /admin/hr/kpi-board | (KHÔNG có) | ♻️ thêm |
| 21 | Năng lực 360 | /admin/hr/competency | 6.2 Đánh giá quý | 🟢 match |
| 22 | OKR Mục tiêu | /admin/hr/okr | (KHÔNG có) | ♻️ thêm |
| 23 | Thông báo HR | /admin/hr/notifications | (KHÔNG có) | ♻️ thêm |
| 24 | Giao việc | /admin/hr/tasks | (KHÔNG có) | ♻️ thêm |
| 25 | Việc của tôi | /admin/hr/tasks/my | (KHÔNG có) | ♻️ thêm |
| 26 | Danh mục CV | /admin/hr/work-catalog | (KHÔNG có) | ♻️ thêm |
| 27 | Việc hàng ngày | /admin/hr/daily-board | (KHÔNG có) | ♻️ thêm |
| 28 | Não công ty | /admin/knowledge | (link cross-module) | ♻️ thêm chú thích |

### 3.2 Wiki entry CHƯA có trong production (15 entry — 🔴)

| Wiki entry | Path đề xuất | Lý do CẦN |
|------------|--------------|-----------|
| 1.3 Hợp đồng LD | /admin/hr/contracts | TT 10/2020 BẮT BUỘC — compliance |
| 1.4 CV upload | /admin/hr/employees/[id]/cv | nice-to-have |
| 1.5 Thông tin gia đình | /admin/hr/employees/[id]/family | giảm trừ TNCN |
| 1.6 Audit log NV | /admin/hr/employees/[id]/audit | immutable log |
| 2.4 OT tăng ca | /admin/hr/overtime | NĐ 145/2020 max 200h/năm |
| 2.5 Công tác | /admin/hr/business-trip | phụ cấp công tác |
| 3.1 Position (P1) | /admin/hr/salary/position | 3P split |
| 3.2 Person (P2) | /admin/hr/salary/competency | 3P split |
| 3.6 Phiếu lương | /admin/hr/payslips | TT 10/2020 BẮT BUỘC |
| 4.1 Khai báo BHXH | /admin/hr/bhxh/declarations | 30 ngày khai |
| 4.2 Bảng kê BHXH | /admin/hr/bhxh/reports | đối chiếu hàng tháng |
| 4.3 Khấu trừ TNCN | /admin/hr/tax/withholding | luỹ tiến 7 bậc |
| 4.4 Quyết toán cuối năm | /admin/hr/tax/settlement | 31/3 BẮT BUỘC |
| 5.1-5.4 Đào tạo NV nội bộ | /admin/hr/training/* | nice-to-have |
| 7.1-7.4 Tuyển dụng | /admin/hr/recruitment/* | nice-to-have |

### 3.3 Tổng kết GAP

| Category | Count | % |
|----------|-------|---|
| 🟢 Match wiki | 11 entry | ~32% |
| ♻️ Production có thêm — wiki cần bổ sung | 15 entry | ~45% |
| 🔴 Wiki có — production chưa | 15 entry | ~45% (compliance bắt buộc 7 entry) |

**Lệch tổng = ~45%** (rơi vào range 30-50% → REWRITE section 4 + 5, KHÔNG full rewrite v2.0)

---

## 4. ĐỀ XUẤT BUMP

- **Lệch**: ~45% (sub-layout missing + 3P chưa split + KPI/OKR/Khen thưởng/Giao việc thiếu trong wiki)
- **Quyết**: v1.0 → **v1.1** với:
  - REWRITE section 4 (GAP 4 cấp): thay bảng cũ bằng 28 entry production thật + 15 entry wiki cần build
  - REWRITE section 5 (Roadmap): điều chỉnh Phase 1-4 theo trạng thái production thực
  - GIỮ section 1 (Tổng quan), 3 (Compliance), 6 (Permissions), 7 (CẤM)
  - THÊM section 9 "PRODUCTION AUDIT (15/5/2026)" với link tới file này
  - THÊM zone mới vào section 3: "Zone 0 — TỔ CHỨC" (Phòng ban + Chức danh) + "Zone 8 — GIAO VIỆC + OKR" (gom 7 entry mới)
  - Cập nhật bảng zone 6 (Đánh giá HS) thêm Năng lực 360, Khen thưởng, Đề cử thưởng

---

## 5. CẢNH BÁO BẢO MẬT

- **PII trong DOM**: ❌ KHÔNG thấy CCCD/MST/lương/SĐT/email NV thật → DB rỗng (0 NV) → SAFE
- **Data test rác trong prod**: ⚠️ "QA-I-PB-Test" phòng ban → spawn task dọn
- **Compliance rate hiển thị**: BHXH 10.5% NLĐ + 21.5% NSDLĐ ĐÚNG luật → cần verify rate ĐỌC TỪ DB hay HARDCODE (memory rule cấm hardcode)
- **Sub-layout missing**: 28 entry HR trong sidebar chính → rule `feedback_no_duplicate_sidebar_entries.md` sẽ vi phạm khi build sub-layout sau (giống LMS Phase 1)
- **Browser session**: Em dùng "màn trái" — Letri đã login admin sẵn, KHÔNG paste password, KHÔNG click Export/Download

---

## 6. KHUYẾN NGHỊ KỸ THUẬT (cho C9 phân việc)

1. **P0 (compliance)**: Build `/admin/hr/contracts` + `/admin/hr/payslips` + `/admin/hr/bhxh/declarations` + `/admin/hr/tax/*` (TT 10/2020 + ND 145/2020 BẮT BUỘC)
2. **P0 (3P)**: REWORK schema `hr_salary` thêm P1/P2/P3 fields theo wiki (migration SQL số tăng dần, KHÔNG drizzle-kit push)
3. **P1 (sidebar)**: Tách 28 entry HR khỏi sidebar chính, xây sub-layout `/admin/hr/layout.tsx` + `HrSidebar.tsx` 240px sticky theo pattern C5 LMS
4. **P1 (compliance config)**: Verify BHXH rate đọc từ `hr_compliance_config` table (chưa biết có table này chưa) hay hardcode trong code
5. **P2 (data dọn)**: Xoá phòng ban "QA-I-PB-Test" trên prod
6. **P2 (Excel export)**: Verify "Xuất Excel" NV có watermark + password protect (CẤM export raw)

---

— C9 HR worker, audit production thực tế bằng Chrome MCP browser "màn trái" (admin Letri đã login), 15/5/2026
