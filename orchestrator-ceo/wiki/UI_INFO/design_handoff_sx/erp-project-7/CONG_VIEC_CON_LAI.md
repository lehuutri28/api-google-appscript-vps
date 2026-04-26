# 📋 Công việc còn lại — Module Sản Xuất Passion Link

> **Cho Claude/Developer tiếp theo:** Đây là danh sách các màn hình chưa thiết kế trong module Sản Xuất của hệ thống ERP Passion Link.
> Brand: **Passion Link / Vua An Toàn** — F&B, sản xuất syrup, trà khô ướp hương, bột pha chế, đóng gói nguyên liệu cho đại lý & quán.
> Phong cách đã chọn: **V3 Tea Garden** (glassmorphism nền kem/ngà, accent xanh trà `#6b8e4e` + đất nung `#c77b5a`).

---

## ✅ Đã hoàn thành (16/22 màn)

| # | Màn | File HTML | Trạng thái |
|---|-----|-----------|-----------|
| 1 | Dashboard SX | `Dashboard San Xuat V3.html` | ✅ |
| 2 | Lệnh SX (list + Gantt + Kanban) | `Lenh San Xuat V3.html` | ✅ |
| 3 | Wizard tạo lệnh SX (4 bước) | `Wizard Tao Lenh SX V3.html`, `Wizard B3 Gantt V3.html`, `Wizard B4 Xac Nhan V3.html` | ✅ |
| 4–9 | Kho NVL, HACCP, MRP, Truy xuất lô, Giá thành, BOM, CMMS | `San Xuat 7 Man V3.html` | ✅ |
| 10 | Kế hoạch SX (Weekly / Monthly / Import) | `Ke Hoach SX V3.html` | ✅ |
| 11 | Lịch trình máy & ca (Gantt + OEE Heatmap + Roster) | `Lich Trinh May Ca V3.html` | ✅ |
| 12 | Ca/tổ SX (Team + Attendance) | `Ca To SX V3.html` | ✅ |
| 13 | QC Chất lượng (Inprocess + TP + CAPA + Trends) | `QC Chat Luong V3.html` | ✅ |
| 15 | Tồn WIP Kanban | `WIP Kanban V3.html` | ✅ |
| 16 | Phiếu nhập/xuất SX | `Phieu Nhap Xuat SX V3.html` | ✅ |

---

## ⏳ Còn lại — 6 màn cần thiết kế

### Màn 17 · Máy móc thiết bị (Asset Register)
**Nhóm:** Vận hành · **Độ phức tạp:** ★★
**Mục tiêu:** Quản lý danh mục máy móc của xưởng, lịch sử sửa chữa, khấu hao.

**Artboard đề xuất:**
- **17A · Danh sách máy** — grid card + list view, filter theo line/loại (nồi nấu, máy lọc, bồn ủ, máy đóng gói, máy nghiền...)
- **17B · Detail máy** — thông số kỹ thuật, hình ảnh, lịch sử bảo trì, OEE, chi phí BT tích lũy, khấu hao
- **17C · QR code tag** — mỗi máy có QR để scan tại xưởng → lên app báo sự cố

**Data cần có:**
- Mã máy, tên, loại, công suất, ngày mua, nguyên giá, khấu hao, line gán, trạng thái (chạy/bảo trì/dừng)
- Lịch sử: lần BT cuối, lần BT tiếp theo, số giờ chạy tích lũy, sự cố đã gặp

---

### Màn 18 · Hao hụt (Waste / Loss tracking)
**Nhóm:** Vận hành · **Độ phức tạp:** ★★
**Mục tiêu:** Theo dõi và phân tích nguyên nhân hao hụt NVL / WIP / TP.

**Artboard đề xuất:**
- **18A · Dashboard hao hụt** — KPI % hao hụt tháng, top 5 SP hao hụt nhiều, line chart theo ngày
- **18B · Ghi nhận hao hụt** — form nhập: lô, SP, bước SX, số lượng mất, nguyên nhân (dropdown), ảnh chứng minh
- **18C · Phân tích** — Pareto chart nguyên nhân (lọc không qua, sai lô, rơi vỡ, quá hạn, nhiễm bẩn...), heatmap theo tổ / ca / line

**Data cần có:**
- Định mức hao hụt chuẩn theo BOM (ví dụ syrup = 2%, trà = 1.5%)
- Hao hụt thực tế từng lô
- Nguyên nhân + ảnh minh chứng
- Chi phí quy đổi (VND)

---

### Màn 19 · Định mức tiêu hao (Norm Management)
**Nhóm:** Tri thức · **Độ phức tạp:** ★★
**Mục tiêu:** Quản lý định mức NVL cho mỗi SP — phiên bản, lịch sử thay đổi, áp dụng theo line/ca.

**Artboard đề xuất:**
- **19A · Danh sách định mức** — table per SP × NVL, cột: định mức chuẩn, thực tế TB 30 ngày, % lệch, xu hướng
- **19B · Chi tiết SP** — BOM breakdown, bảng tham số (nhiệt độ, thời gian, độ ẩm...), version history
- **19C · So sánh phiên bản** — diff viewer giữa v1.0 và v1.1

**Data cần có:**
- BOM đầy đủ (đã có trong dữ liệu cũ)
- Version control: người duyệt, ngày áp dụng, lý do thay đổi
- Hiệu lực từ ngày nào → ngày nào

---

### Màn 20 · SOP & Video quy trình
**Nhóm:** Tri thức · **Độ phức tạp:** ★★★
**Mục tiêu:** Kho tài liệu SOP + video hướng dẫn cho công nhân, phân quyền xem.

**Artboard đề xuất:**
- **20A · Thư viện SOP** — card grid theo loại SOP (Nấu syrup, Ủ trà, Đóng gói, QC, An toàn, Vệ sinh), thumbnail + icon video/PDF
- **20B · Player SOP** — video player lớn + bảng timeline các bước, checklist tick, câu hỏi kiểm tra cuối bài
- **20C · Tracking học** — danh sách nhân viên × SOP, trạng thái đã học/chưa/quá hạn, chứng chỉ

**Data cần có:**
- File SOP (PDF/DOCX/MP4)
- Phân quyền xem (tổ A/B/C, line cụ thể, role)
- Lịch sử xem, điểm kiểm tra
- **🔒 BẢO MẬT:** Công thức syrup → chỉ R&D + tổ trưởng được xem

---

### Màn 21 · R&D công thức mới (Formula R&D)
**Nhóm:** Tri thức · **Độ phức tạp:** ★★★★ (phức tạp nhất)
**Mục tiêu:** Nghiên cứu công thức mới, thử nghiệm mẻ nhỏ, công bố chất lượng, chuyển production.

**Artboard đề xuất:**
- **21A · Danh sách công thức R&D** — status pipeline: Ý tưởng → Thử nghiệm → Kiểm nghiệm → Công bố → Chuyển SX hàng loạt
- **21B · Detail công thức** — BOM draft, bảng ghi nhận các lần thử (lô 1, 2, 3... với kết quả cảm quan), file công bố chất lượng upload
- **21C · So sánh phiên bản thử nghiệm** — tabular compare các batch test, chọn batch "winner"
- **21D · Handoff sang Production** — wizard convert công thức R&D → BOM chính thức → tạo SOP → training tổ SX

**Data cần có:**
- Draft BOM với thông số linh hoạt (có thể tinh chỉnh)
- Batch log (ngày, người thử, kết quả cảm quan, ảnh)
- File công bố chất lượng (PDF scan)
- **🔒 BẢO MẬT CAO NHẤT:** Chỉ R&D + CEO xem được, log mọi lượt truy cập

---

### Màn 22 · Báo cáo SX (Production Reports)
**Nhóm:** Báo cáo · **Độ phức tạp:** ★★★
**Mục tiêu:** Dashboard báo cáo tổng hợp cho CEO/Giám đốc xưởng, xuất PDF/Excel.

**Artboard đề xuất:**
- **22A · Dashboard tháng** — KPI row, line chart doanh thu/sản lượng, top SP, bảng hiệu suất line
- **22B · Báo cáo chi tiết** — table pivot: SP × tháng, SP × line, CP sản xuất theo khoản mục
- **22C · Xuất báo cáo** — form chọn: loại báo cáo (MRP, OEE, hao hụt, giá thành, QC), khoảng thời gian, định dạng (PDF/Excel/CSV), gửi email tự động

**Data cần có:**
- Aggregate từ tất cả module trên (lệnh SX, WIP, QC, hao hụt, giá thành, BOM)
- Template báo cáo có thể custom
- Lịch gửi tự động (hàng tuần/tháng)

---

## 🎨 Design System đã thiết lập

Tất cả màn mới **PHẢI** dùng:

```js
// Import chung
<script type="text/babel" src="v3-common.jsx"></script>
<script type="text/babel" src="v3-sx-all.jsx"></script>
// ← trong đó có: V3, V3Shell, SxMiniSide (sidebar SX)

// Palette — DARK GLASS (cập nhật 25/04/2026)
V3.TEA      = '#6b8e4e'   // Xanh trà chính
V3.TEA_DK   = '#4a6b35'
V3.CLAY     = '#c77b5a'   // Đất nung — warning/error
V3.CLAY_DK  = '#a56043'
V3.CREAM    = '#f5efe2'   // Cream ngà (dùng cho text highlight)
V3.INK      = '#f0e8d8'   // Text chính — SÁNG (trên nền tối)
V3.INK_SOFT = 'rgba(240,232,216,0.72)'
V3.INK_MUTE = 'rgba(240,232,216,0.48)'
V3.WARN     = '#c89838'   // Vàng cảnh báo

// Glass card — dark translucent (kính màu tối)
V3.glass = {
  background: 'linear-gradient(135deg, rgba(20,32,26,0.72), rgba(28,40,32,0.78))',
  backdropFilter: 'blur(20px) saturate(130%)',
  border: '1px solid rgba(255,240,200,0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,240,200,0.08)',
}

// Input / select / textarea — dark
{
  background: 'rgba(15,25,20,0.55)',
  border: '1px solid rgba(255,240,200,0.18)',
  color: V3.INK,
}

// Separator / divider
borderBottom: '1px dashed rgba(255,240,200,0.08)'

// Nền tổng (V3Shell)
background: 'linear-gradient(135deg, rgba(35,55,40,0.78), rgba(25,45,38,0.82)), url(bg.jpg)'
```

### Component dùng chung
- `<V3Shell label="17 Máy móc">` — wrapper full-screen với nền blur
- `<SxMiniSide active={N}>` — sidebar SX, truyền index active
- `<DesignCanvas>` + `<DCSection>` + `<DCArtboard>` — layout canvas pan/zoom

### Layout chuẩn
```
┌─ V3Shell ─────────────────────────────────┐
│ ┌SxMiniSide┐ ┌─Main────────────────────┐ │
│ │ (22px)  │ │ Topbar (breadcrumb + btn) │ │
│ │         │ ├───────────────────────────┤ │
│ │         │ │ Content (flex 1, auto)    │ │
│ └─────────┘ └───────────────────────────┘ │
└───────────────────────────────────────────┘
```

---

## 🔒 Quy tắc bảo mật quan trọng

- **Kho NVL** (mã RM-*) → **ẨN TÊN NHÀ CUNG CẤP** mặc định (chỉ admin toggle)
- **Công thức syrup / R&D** → chỉ R&D + CEO xem, log truy cập
- **Giá thành chi tiết** → chỉ GĐ xưởng + Kế toán
- Mã NVL có chữ `***` biểu thị phần bị ẩn cho user không đủ quyền

---

## 📦 Handoff cho Claude Code

Khi thiết kế xong từng màn, **phải tạo/cập nhật** handoff package tại `design_handoff_sx/`:
- Copy file HTML vào folder
- Cập nhật `README.md` với mô tả tính năng mới
- Liệt kê data models cần có
- Present folder for download

---

## 🚀 Đề xuất thứ tự làm

**Sprint 1 (dễ, có dữ liệu sẵn):**
1. Màn 17 — Máy móc thiết bị (tái sử dụng data CMMS đã có)
2. Màn 19 — Định mức tiêu hao (tái sử dụng BOM đã có)

**Sprint 2 (trung bình):**
3. Màn 18 — Hao hụt
4. Màn 22 — Báo cáo SX (tổng hợp từ các module đã có)

**Sprint 3 (phức tạp, yêu cầu bảo mật cao):**
5. Màn 20 — SOP & Video quy trình
6. Màn 21 — R&D công thức mới ⭐ (phức tạp nhất)

---

## ⚡ Tip cho Claude tiếp theo

1. **KHÔNG ĐƯỢC** tạo màn mới từ đầu — luôn import `v3-common.jsx` và `v3-sx-all.jsx`
2. Dùng `<DCArtboard width={1440} height={900}>` làm size chuẩn desktop
3. Mỗi màn ≥ 2 artboard để thể hiện đa state (list + detail, form + preview, empty + filled)
4. Dữ liệu mẫu phải **thực tế với F&B syrup/trà VN** — không dùng placeholder generic
5. Khi làm xong → `done()` → `fork_verifier_agent()` → pause chờ user
6. Cập nhật file `CONG_VIEC_CON_LAI.md` này sau mỗi màn: tick ✅ và ghi lại file name

---

*Tài liệu này do Claude viết lại ngày 25/04/2026 để bàn giao cho phiên làm việc tiếp theo. Giữ nguyên cấu trúc khi cập nhật.*
