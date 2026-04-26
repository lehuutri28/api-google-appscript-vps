---
id: SOP-KPI-PAYROLL
title: Quy Trình KPI Ảnh Hưởng Lương (KPI Payroll Calculation)
category: hrm-workflow
tags: [hrm, sop, training-material, kpi, payroll, luong-3P, P3, cron-monthly, tinh-luong]
source: C7-WIKI-SOP-HRM-001
related: [SOP-006, SOP-LEAVE-REQUEST, ERP-002]
embedding_ready: true
confidentiality: internal
created: 2026-04-24
---

# Quy Trình KPI Ảnh Hưởng Lương (KPI Payroll Calculation)

Mô tả toàn bộ vòng đời KPI từ khi giao target → nhân viên thực hiện → đo kết quả → tính tỷ lệ đạt → điều chỉnh thành phần lương P3. Cron tự động chạy ngày 28 hàng tháng.

---

## Tổng Quan Lương 3P

| Thành Phần | Ký Hiệu | Chiếm % | Cơ Sở Tính |
|-----------|---------|---------|------------|
| Lương Cứng | P1 | ~50% | Hợp đồng / Bậc lương, cố định |
| Năng Lực / Rank | P2 | ~20% | Đánh giá năng lực định kỳ (quý/năm) |
| Điểm KPI Tháng | P3 | ~30% | % đạt KPI tháng × Quỹ KPI cá nhân |

**Tổng lương thực lĩnh** = P1 + P2 + P3 × (tỷ_lệ_KPI%) + phụ cấp − khấu trừ

---

## Sơ Đồ Flow (Vòng Lặp Tháng)

```
Đầu tháng (ngày 1-3)         Trong tháng                  Cuối tháng (ngày 28+)
        |                          |                                |
Manager giao KPI Target            |                                |
  - Số lượng bán hàng              |                          [Cron auto-calculate]
  - Số task hoàn thành          Nhân viên                    ngày 28 chạy job:
  - Chỉ tiêu chất lượng         làm việc                    - Tổng hợp điểm task
  - Điểm chăm sóc KH            hàng ngày:                  - So sánh actual vs target
        |                       - Click "Done" task           - Tính tỷ lệ KPI%
        |                       - Submit report               - Tính P3 từng nhân viên
        |                       - KH đánh giá                - Tạo bản nháp payroll
        |                            |                                |
        |                            |                       Manager review (ngày 28-30)
        |                            |                       Xác nhận / Điều chỉnh
        |                            |                                |
        |                            |                       HR Admin approve payroll
        |                            |                                |
        |                            |                       Kế Toán xuất bảng lương
        |                            |                       + Chuyển khoản ngày cuối tháng
        v                            v                                v
  [KPI Targets saved]        [Actual Points tracked]         [Salary disbursed]
```

---

## 5 Bước Chi Tiết

### Bước 1 — Manager Giao KPI Target (Đầu Tháng)

**Ai làm**: Branch Manager / Line Manager (role: MANAGER, BRANCH_ADMIN)  
**Thời hạn**: Ngày 1-3 của tháng  
**Đường dẫn**: `/admin/hr/kpi/targets` → chọn tháng → **"+ Giao KPI"**

**Manager điền**:
- Nhân viên (select từ danh sách branch)
- Danh sách chỉ tiêu:

| Loại KPI | Ví Dụ | Đơn Vị |
|---------|-------|--------|
| Doanh số | Bán được 50 ly/ngày | Số lượng |
| Task hoàn thành | 95% task đúng hạn | % |
| Chất lượng phục vụ | Rating KH ≥ 4.5/5 | Điểm trung bình |
| Đào tạo | Hoàn thành 2 module LMS | Module |
| Chuyên cần | Không nghỉ không phép | Ngày |

- **Trọng số** (weight) cho mỗi chỉ tiêu (tổng = 100%)
- **Target value** cho từng chỉ tiêu

**Sau khi lưu**: Nhân viên nhận notification + xem target tại `/admin/hr/kpi/my-kpi`.

> ⚠️ Manager PHẢI giao KPI trước ngày 3. Sau ngày 3 không giao = nhân viên mặc định đạt 100% P3 tháng đó (quy định bảo vệ nhân viên).

---

### Bước 2 — Nhân Viên Thực Hiện & Ghi Nhận Actual

**Ai làm**: Nhân viên (tự động hoặc thủ công)  
**Trong suốt tháng**  

**Nguồn ghi nhận actual (tự động)**:
- **Task Done**: Nhân viên click "Done" mỗi task → điểm cộng ngay lập tức
- **POS doanh số**: Hệ thống POS đồng bộ số lượng giao dịch ngày
- **KH đánh giá**: Rating sau mỗi giao dịch hoặc cuối ngày
- **LMS module**: Nhân viên hoàn thành bài học → ghi nhận tự động

**Nhân viên tự ghi (thủ công)**:
- Vào `/admin/hr/kpi/my-kpi` → tab "Cập Nhật Tiến Độ"
- Nhập số liệu thực tế (nếu chỉ tiêu không tự động như: báo cáo, đào tạo ngoài)
- Manager cần xác nhận số liệu thủ công

**Xem tiến độ real-time**:
- `/admin/hr/kpi/my-kpi` → biểu đồ tỷ lệ đạt từng chỉ tiêu
- Dashboard nhanh trên Header: badge "KPI tháng này: 78%"

---

### Bước 3 — Cron Auto-Calculate Ngày 28

**Ai làm**: Hệ thống tự động (không cần thao tác)  
**Thời gian**: 23:00 ngày 28 hàng tháng  
**Job**: `@Cron('0 23 28 * *')` → gọi `/api/hr/kpi/auto-calculate`

**Hệ thống tính**:

```
Cho mỗi nhân viên:
  Với mỗi chỉ tiêu KPI:
    tỷ_lệ_chỉ_tiêu = actual / target (capped 120% — không tính vượt quá)
    điểm_chỉ_tiêu  = tỷ_lệ_chỉ_tiêu × weight

  tỷ_lệ_KPI_tổng = SUM(điểm_chỉ_tiêu) / 100
  P3_tháng       = quỹ_KPI_cá_nhân × tỷ_lệ_KPI_tổng

  Ghi vào bảng payroll_calculations:
    - employee_id, month, year
    - kpi_percentage, p3_amount
    - p1_amount (từ salary_grades)
    - p2_amount (từ competency_score hiện tại)
    - total_gross = p1 + p2 + p3 + allowances
    - deductions (bảo hiểm, thuế TNCN)
    - net_salary = total_gross - deductions
```

**Xử lý trường hợp đặc biệt**:
- Nhân viên nghỉ phép (có duyệt) → không trừ KPI chuyên cần
- Nhân viên nghỉ không phép → trừ điểm chuyên cần theo tỷ lệ
- Nhân viên mới (dưới 15 ngày làm) → KPI pro-rata theo ngày

---

### Bước 4 — Manager Review Bản Nháp Payroll (Ngày 28–30)

**Ai làm**: Branch Manager + HR Admin  
**Đường dẫn**: `/admin/hr/payroll?status=draft&month=YYYY-MM`

**Xem và điều chỉnh**:
- Danh sách nhân viên + KPI% + P3 + lương gross + net
- Nếu có số liệu sai → Manager nhập "điều chỉnh thủ công" kèm ghi chú lý do
- Nhân viên có thể xem bản nháp của mình (chỉ xem, không sửa)

**Điều chỉnh cho phép**:
- Cộng thêm thưởng ngoài KPI (thưởng đặc biệt, sinh nhật, ...)
- Trừ thêm (tạm ứng, vi phạm nội quy)
- Ghi chú giải thích cho HR Admin

> ⚠️ Manager KHÔNG được chỉnh sửa KPI% của cấp dưới trực tiếp mà không có ghi chú. HR Admin giám sát audit log.

---

### Bước 5 — HR Admin Approve & Kế Toán Xuất Bảng Lương

**Ai làm**: HR Admin → Kế Toán  
**Thời hạn**: Ngày 30-31  

**HR Admin**:
- Review toàn bộ bảng lương branch
- Kiểm tra tổng quỹ lương có trong ngân sách?
- Click **"Approve Payroll [Tháng]"** → lock bảng lương (không sửa được nữa)

**Kế Toán**:
- Export Excel bảng lương (file chuẩn ngân hàng)
- Tạo file chuyển khoản hàng loạt (bulk transfer)
- Chuyển khoản vào ngày cuối tháng (hoặc ngày 1 tháng sau theo policy)
- Đánh dấu "Đã Trả" → hệ thống notify từng nhân viên

**Auto-posting**:
```
Nợ TK Chi Phí Lương          xxx.xxx.xxx VNĐ
  Có TK Ngân Hàng                             xxx.xxx.xxx VNĐ
```

---

## Bảng Tỷ Lệ KPI → Thưởng/Phạt P3

| KPI% Đạt | P3 Nhận Được | Ghi Chú |
|----------|-------------|---------|
| ≥ 110% | 120% quỹ KPI | Thưởng vượt chỉ tiêu (capped 120%) |
| 100% – 109% | 100% quỹ KPI | Đạt đầy đủ |
| 80% – 99% | 80% quỹ KPI | Thiếu nhẹ |
| 60% – 79% | 60% quỹ KPI | Dưới kỳ vọng |
| < 60% | 0% P3 (chỉ nhận P1+P2) | Không đạt KPI — cần cải thiện |

> Nhân viên đạt < 60% KPI **3 tháng liên tiếp** → HR Admin tự động trigger "Review hiệu suất" với Manager.

---

## Lịch Payroll Chuẩn

| Ngày | Sự Kiện |
|------|---------|
| 1–3 | Manager giao KPI Target tháng mới |
| 1–27 | Nhân viên thực hiện, hệ thống track actual |
| 28 23:00 | Cron auto-calculate, tạo bản nháp payroll |
| 28–30 | Manager review + điều chỉnh |
| 30 | HR Admin approve, lock payroll |
| Cuối tháng / Ngày 1 tháng sau | Kế Toán chuyển lương |

---

## Câu Hỏi Thường Gặp (FAQ cho Chatbot)

**"KPI tháng tôi bao nhiêu?"** → Vào `/admin/hr/kpi/my-kpi` → xem tỷ lệ % hiện tại.

**"Hạn nộp KPI?"** → Không cần "nộp" — hệ thống tự tổng hợp ngày 28. Nhiệm vụ: cập nhật tiến độ trong tháng.

**"Lương tháng này?"** → Ngày 28 sau khi cron chạy, vào `/admin/hr/payroll/my-payroll` xem bản nháp.

**"Tôi đạt bao nhiêu % KPI?"** → Dashboard Header hiển thị badge "KPI: XX%" real-time.

**"Khi nào được trả lương?"** → Cuối tháng (thường ngày 30-31) sau khi HR Admin approve.

**"Thưởng KPI được tính thế nào?"** → P3 = Quỹ KPI cá nhân × Tỷ lệ đạt KPI (tối đa 120%).
