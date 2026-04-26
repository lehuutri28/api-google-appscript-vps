# Sidebar Sản Xuất — Structure từ Claude Design (24/04/2026)

Nhóm 6 section, 16 items (7 cái MỚI):

## VẬN HÀNH
- Dashboard SX (active)
- Lệnh sản xuất
- Kế hoạch SX
- **Lịch trình máy/ca** [MỚI] — schedule theo máy + tổ

## CÔNG THỨC & ĐỊNH MỨC
- Công thức (BOM)
- **Định mức tiêu hao** [MỚI] — định mức NVL/thành phẩm
- **SOP & Video quy trình** [MỚI] — standard operating procedure
- **R&D công thức mới** [MỚI] — công thức thử nghiệm

## NGUYÊN LIỆU & WIP (bảo mật cao)
- Kho NVL (bảo mật) 🔒 — chỉ 4 quản lý thấy NCC, hiện tên nội bộ ẩn NCC
- Tồn bán thành phẩm (WIP)
- MRP — nhu cầu NVL
- Phiếu nhập/xuất SX

## CHẤT LƯỢNG & HSD
- QC — Chất lượng
- **HACCP checkpoints** [MỚI] — điểm kiểm soát tới hạn
- Hồ sơ chứng nhận (Thử nghiệm / Công bố / Giấy phép / Khác)
- Truy xuất lô

## MÁY MÓC & NHÂN CÔNG
- Máy móc thiết bị
- **Bảo trì (CMMS)** [MỚI] — lịch bảo trì máy
- **Ca / tổ SX** [MỚI] — quản lý tổ A/B/C/R&D

## KẾT QUẢ
- Hao hụt
- **Giá thành SX** [MỚI] — breakdown NVL/Nhân công/Khấu hao/Điện nước
- Báo cáo SX

## Dashboard SX widgets (screen chính)

### 6 KPI tiles top
1. Sản lượng hôm nay (đơn vị + KH + % hoàn thành + OEE)
2. Lệnh SX (đếm + sắp xong)
3. Hao hụt (% + chuẩn ≤3%)
4. QC Fail (đếm / tổng mẫu test)
5. Lô chờ công bố (đếm + tên lab)
6. NVL sắp hết (đếm + cần MRP)

### Dây chuyền đang chạy
Table 4 line: tên line, sản phẩm, nhiệt độ/pH, tiến độ %, ETA, nút Chi tiết
- Refresh auto 15s

### Cảnh báo HACCP (sidebar phải)
3 cấp:
- CẢNH BÁO (lot chờ QUATEST)
- VI PHẠM (nhiệt độ vượt ngưỡng HACCP → đã gửi tổ B)
- THÔNG TIN (NVL đủ N ngày)
- Kho NVL bảo mật note: "Chỉ 4 quản lý thấy đầy đủ NCC"

### Lệnh sản xuất đang mở (table)
Columns: Mã lệnh / Sản phẩm / Số lượng / Bắt đầu / Tiến độ / Tổ / QC (Đạt/Chờ/Giữ/—)

### 3 widgets bottom
- MRP · NVL cần đặt (list ưu tiên theo số ngày còn lại)
- Lô chờ công bố chất lượng (list lot + trạng thái QUATEST)
- Giá thành SX hôm nay (số tổng + bar chart breakdown 4 thành phần)
- Bảo trì sắp đến (reminder)

## Tokens dùng (V3 Tea Garden)
- Primary: tea-dk `#4a6b35` cho active nav + CTA
- Accent: clay `#c77b5a` cho cảnh báo VI PHẠM
- Warn: `#c89838` cho CẢNH BÁO
- KHÔNG dùng cho sales/cashier role
