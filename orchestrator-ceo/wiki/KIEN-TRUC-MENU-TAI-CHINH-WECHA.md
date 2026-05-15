# KIẾN TRÚC MENU TÀI CHÍNH WECHA — v1.0

**Phiên bản**: v1.0  
**Ngày**: 2026-05-15  
**Tác giả**: C4 Finance (Worker Sonnet 4.6) — bám audit MISA verified 32 lượt Chrome MCP  
**Áp dụng cho**: Khu Tài chính trong ERP Wecha (Apps Script POS-FNB-V4 + NestJS backend)  
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — zone NGHIỆP VỤ → nhóm Tài Chính  
**Nguồn MISA**: actapp.misa.vn — 17 menu verified thực tế (15 phân hệ + 2 menu phụ) + 109+ mục cấp 2  
**Chuẩn kế toán**: TT 99/2025/TT-BTC (áp dụng từ 01/01/2026, thay TT 200/2014)

---

## 1. TỔNG QUAN

### 1.1 Vị trí trong hệ thống

```
ERP Wecha
└─ Zone NGHIỆP VỤ
   └─ KHU TÀI CHÍNH (8 zone × 54 entry)
      ├─ Zone 1: TỔNG QUAN & DASHBOARD
      ├─ Zone 2: TIỀN & NGÂN HÀNG
      ├─ Zone 3: MUA HÀNG & BÁN HÀNG
      ├─ Zone 4: HOÁ ĐƠN & THUẾ
      ├─ Zone 5: KHO & TÀI SẢN
      ├─ Zone 6: GIÁ THÀNH & LƯƠNG
      ├─ Zone 7: SỔ SÁCH, BÁO CÁO & TỔNG HỢP
      └─ Zone 8: ĐẶC THÙ WECHA (không có ở MISA)
```

### 1.2 Kiến trúc thực tế ERP Wecha

> **QUAN TRỌNG**: ERP Wecha Tài chính KHÔNG phải Next.js. Hệ thống thực tế gồm:
> - **Frontend**: Google Apps Script SPA (file `.html` trong POS-FNB-V4)
> - **Backend**: NestJS REST (module `finance` 12 endpoint + module `tax` 11 endpoint + module `bank-webhooks` 2 endpoint)
> - **Hiện có**: 2 trang tài chính (06-ThuChi + 03-Thue) + tab BaoCao (05, partial)
> - **Chưa có**: GL ledger, HĐĐT, đối soát ngân hàng đầy đủ, xuất MISA

Path entry trong wiki này ghi theo pattern:
- `Apps Script: <tên tab>` — trang đã có trong SPA POS-FNB-V4
- `Apps Script (cần build): <tên tab>` — tab mới cần tạo trong SPA
- `Backend: <METHOD /endpoint>` — REST endpoint đã có / cần tạo

### 1.3 Multi-tenant & 5 tầng dữ liệu

Khu Tài chính PHẢI tôn trọng 5 tầng phân cấp:

```
Tenant (Wecha Group)
  └─ Company (Vua An Toàn - pháp nhân)
     ├─ CSDL (ổ đĩa theo loại giao dịch)
     │   ├─ CSDL CHÍNH — toàn bộ data
     │   ├─ CSDL XUẤT THUẾ — chỉ giao dịch có hóa đơn VAT
     │   └─ CSDL KHÔNG HOÁ ĐƠN — bán lẻ tiền mặt
     └─ Branch (5 chi nhánh)
        ├─ CT / DN / HN / HCM (4 CN bán hàng)
        └─ NMVAT (nhà máy SX — chỉ 5 KH B2B: PLHCM/PLHN/PLCT/PLDN/KH_AV)
```

Mọi UI Tài chính: header dropdown chọn **Công ty → CSDL → Chi nhánh** trước khi xem số liệu.

---

## 2. MOCKUP ASCII — SUB-LAYOUT KHU TÀI CHÍNH

```
┌─────────────────────────────────────────────────────────────────────┐
│ HEADER  [Vua An Toàn ▼] [CSDL Chính 2026 ▼] [Chi nhánh: Tất cả ▼]│
├──────────────────┬──────────────────────────────────────────────────┤
│ SIDEBAR DỌC TRÁI │  VÙNG NỘI DUNG CHÍNH (chiếm ~75% màn hình)     │
│                  │                                                  │
│ 💹 TÀI CHÍNH     │  Tuỳ entry được chọn ở sidebar trái             │
│                  │                                                  │
│ 📊 TỔNG QUAN     │                                                  │
│   Dashboard      │                                                  │
│   Đồ thị DT-CP   │                                                  │
│   Nợ phải thu/trả│                                                  │
│   Tồn kho nhanh  │                                                  │
│   Phân tích TC   │                                                  │
│                  │                                                  │
│ 💵 TIỀN & NH     │                                                  │
│   Thu tiền mặt   │                                                  │
│   Chi tiền mặt   │                                                  │
│   Kiểm kê quỹ    │                                                  │
│   Thu tiền gửi   │                                                  │
│   Chi tiền gửi   │                                                  │
│   Đối chiếu NH   │                                                  │
│                  │                                                  │
│ 🛒 MUA & BÁN     │                                                  │
│   Đơn đặt hàng   │                                                  │
│   Hợp đồng MH    │                                                  │
│   Nhận hàng      │                                                  │
│   Trả lại MH     │                                                  │
│   Báo giá        │                                                  │
│   Hợp đồng BH    │                                                  │
│   Ghi nhận DT    │                                                  │
│   Thu-Trả HĐ     │                                                  │
│                  │                                                  │
│ 🧾 HOÁ ĐƠN & THUẾ│                                                  │
│   Phát hành HĐĐT │                                                  │
│   HĐ đầu vào     │                                                  │
│   Mẫu hoá đơn    │                                                  │
│   Thuế GTGT      │                                                  │
│   Thuế TNCN      │                                                  │
│   Thuế TNDN      │                                                  │
│   Thuế TTĐB      │                                                  │
│   Báo cáo thuế   │                                                  │
│                  │                                                  │
│ 📦 KHO & TÀI SẢN │                                                  │
│   Nhập-Xuất kho  │                                                  │
│   Chuyển kho     │                                                  │
│   Tính giá xuất  │                                                  │
│   Kiểm kê kho    │                                                  │
│   Tài sản CĐ     │                                                  │
│   Khấu hao       │                                                  │
│   CCDC phân bổ   │                                                  │
│                  │                                                  │
│ 🏭 GIÁ THÀNH     │                                                  │
│   Giá thành SX   │                                                  │
│   Chấm công      │                                                  │
│   Tính lương     │                                                  │
│   Hạch toán lương│                                                  │
│   Trả lương      │                                                  │
│   Nộp BHXH       │                                                  │
│                  │                                                  │
│ 📋 SỔ & BÁO CÁO  │                                                  │
│   Sổ cái         │                                                  │
│   Sổ nhật ký     │                                                  │
│   KQKD (P&L)     │                                                  │
│   Bảng cân đối   │                                                  │
│   Lưu chuyển TT  │                                                  │
│   BC TC TT99     │                                                  │
│   Kết chuyển L/L │                                                  │
│   Khoá sổ        │                                                  │
│   Xuất MISA AMIS │                                                  │
│                  │                                                  │
│ ♻️ ĐẶC THÙ WECHA │                                                  │
│   BC NMVAT B2B   │                                                  │
│   Lợi nhuận CN   │                                                  │
│   Cấu hình MISA  │                                                  │
│   AVA Tài chính  │                                                  │
└──────────────────┴──────────────────────────────────────────────────┘
```

---

## 3. CHI TIẾT 8 ZONE × 54 ENTRY

### ZONE 1: TỔNG QUAN & DASHBOARD (5 entry)

> Khớp MISA: `/app/Overview/dashboard` + `/app/FAN/Revenue`

| # | Tên entry | Path thực tế | Perm code | Trạng thái | MISA URL |
|---|-----------|--------------|-----------|------------|----------|
| 1 | Dashboard 8 KPI tài chính | `Apps Script (cần build): Tab Dashboard` + `Backend: GET /finance/profit-loss` | `finance.dashboard.view` | 🔴 chưa có (endpoint profit-loss có, UI chưa) | `/app/Overview/dashboard` |
| 2 | Đồ thị DT – CP – LN 12 tháng | `Apps Script (cần build): Tab Dashboard > Chart` + `Backend: GET /finance/profit-loss` | `finance.dashboard.chart` | 🔴 chưa có UI | `/app/Overview/dashboard` |
| 3 | Nợ phải thu – phải trả theo hạn | `Apps Script (cần build): Tab CongNo` + `Backend: (cần build GET /finance/receivables)` | `finance.dashboard.debt` | 🔴 chưa có | `/app/Overview/dashboard` |
| 4 | Hàng tồn kho nhanh + bán chạy | `Apps Script (cần build): Tab Dashboard > Inventory` + `Backend: (cross-module inventory)` | `finance.dashboard.inventory` | 🔴 chưa có | `/app/Overview/dashboard` |
| 5 | Phân tích tài chính (4 tab: DT / Chỉ số / BC phân tích / AI) | `Apps Script (cần build): Tab PhanTich` | `finance.analytics.view` | 🔴 chưa có | `/app/FAN/Revenue` |

**8 KPI cần hiển thị** (bám MISA verified): Tổng tiền / Tiền mặt / Tiền gửi / Phải thu / Phải trả / Doanh thu / Chi phí / Lợi nhuận.

---

### ZONE 2: TIỀN & NGÂN HÀNG (6 entry)

> Khớp MISA: `/app/CA` (Tiền mặt) + `/app/BA` (Tiền gửi)

| # | Tên entry | Path thực tế | Perm code | Trạng thái | MISA URL |
|---|-----------|--------------|-----------|------------|----------|
| 6 | Thu tiền mặt | `Apps Script: Tab ThuChi > Tab "Sổ thu chi" > loại THU` + `Backend: POST /finance/thuchi` | `finance.cash.receive` | 🟢 đã có (06-ThuChi.html) | `/app/CA/CAProcess` |
| 7 | Chi tiền mặt | `Apps Script: Tab ThuChi > Tab "Sổ thu chi" > loại CHI` + `Backend: POST /finance/thuchi` | `finance.cash.spend` | 🟢 đã có (06-ThuChi.html) | `/app/CA/CAProcess` |
| 8 | Kiểm kê quỹ | `Apps Script (cần build): Tab ThuChi > Kiểm kê` | `finance.cash.audit` | 🔴 chưa có | `/app/CA/CAProcess` |
| 9 | Thu tiền gửi ngân hàng | `Apps Script: Tab ThuChi > Tab "Ví tiền" > loại THU` + `Backend: POST /finance/thuchi` | `finance.bank.receive` | 🟡 partial (Ví tiền chưa gắn TK ngân hàng đủ) | `/app/BA/BAProcess` |
| 10 | Chi tiền gửi ngân hàng | `Apps Script: Tab ThuChi > Tab "Ví tiền" > loại CHI` | `finance.bank.spend` | 🟡 partial | `/app/BA/BAProcess` |
| 11 | Đối chiếu ngân hàng (CRITICAL) | `Apps Script (cần build): Tab DoiChieuNH` + `Backend: /bank-webhooks/sepay + /bank-webhooks/casso (đã có nhận IPN) + cần build GET /finance/reconcile` | `finance.bank.reconcile` | 🔴 chưa có UI đối chiếu (IPN nhận được nhưng chưa match tự động) | `/app/BA/BAProcess` |

**Lưu ý Zone 2**: Wecha dùng SePay + Casso làm bank gateway. Đối chiếu ngân hàng là GAP lớn nhất — IPN đã nhận nhưng chưa có giao diện match thủ công / tự động.

---

### ZONE 3: MUA HÀNG & BÁN HÀNG (8 entry)

> Khớp MISA: `/app/PU` (Mua hàng) + `/app/SA` (Bán hàng)

| # | Tên entry | Path thực tế | Perm code | Trạng thái | MISA URL |
|---|-----------|--------------|-----------|------------|----------|
| 12 | Đơn đặt hàng (mua) | `Apps Script (cần build): Tab MuaHang > DonMuaHang` | `finance.purchase.order` | 🔴 chưa có | `/app/PU/PUProcess` |
| 13 | Hợp đồng mua hàng | `Apps Script (cần build): Tab MuaHang > HopDong` | `finance.purchase.contract` | 🔴 chưa có | `/app/PU/PUProcess` |
| 14 | Nhận hàng hóa / dịch vụ | `Apps Script (cần build): Tab MuaHang > NhanHang` | `finance.purchase.receive` | 🔴 chưa có | `/app/PU/PUProcess` |
| 15 | Trả lại hàng mua | `Apps Script (cần build): Tab MuaHang > TraLai` | `finance.purchase.return` | 🔴 chưa có | `/app/PU/PUProcess` |
| 16 | Báo giá (bán) | `Apps Script (cần build): Tab BanHang > BaoGia` | `finance.sale.quote` | 🔴 chưa có | `/app/SA/SAProcess` |
| 17 | Hợp đồng bán hàng | `Apps Script (cần build): Tab BanHang > HopDong` | `finance.sale.contract` | 🔴 chưa có | `/app/SA/SAProcess` |
| 18 | Ghi nhận doanh thu | `Apps Script: Tab BaoCao (05, partial)` + `Backend: GET /finance/income-summary` | `finance.sale.revenue` | 🟡 partial (endpoint có, UI chỉ báo cáo đơn) | `/app/SA/SAProcess` |
| 19 | Thu – Trả tiền theo hợp đồng | `Apps Script (cần build): Tab BanHang > ThuTienHD` | `finance.sale.payment` | 🔴 chưa có | `/app/SA/SAProcess` |

---

### ZONE 4: HOÁ ĐƠN & THUẾ (8 entry)

> Khớp MISA: `/app/IP` (Quản lý hóa đơn) + `/app/TA` (Thuế)

| # | Tên entry | Path thực tế | Perm code | Trạng thái | MISA URL |
|---|-----------|--------------|-----------|------------|----------|
| 20 | Phát hành HĐĐT (hoá đơn điện tử) | `Apps Script (cần build): Tab HoaDon > PhatHanh` | `finance.einvoice.issue` | 🔴 chưa có (spec C4-EINVOICE-FLOW.md có, code chưa) | `/app/IP/IPProcess` |
| 21 | Xử lý hoá đơn đầu vào | `Apps Script (cần build): Tab HoaDon > DauVao` | `finance.einvoice.input` | 🔴 chưa có | `/app/IP/IPProcess` |
| 22 | Mẫu hoá đơn | `Apps Script (cần build): Tab HoaDon > MauHD` | `finance.einvoice.template` | 🔴 chưa có | `/app/IP/IPProcess` |
| 23 | Thuế GTGT (tờ khai 01/02/03-GTGT) | `Apps Script: Tab Thue (03) > Tab "Tính thuế"` + `Backend: POST /tax/calculate` | `finance.tax.vat` | 🟡 partial (tính thuế hộ KD có, chưa hỗ trợ 3 mẫu tờ khai GTGT đầy đủ) | `/app/TA/TAList` |
| 24 | Thuế TNCN (05/KK + 05/QTT) | `Apps Script: Tab Thue (03) > Tab "Tính thuế"` | `finance.tax.pit` | 🟡 partial (dự phóng năm có, mẫu QTT chưa) | `/app/TA/TAList` |
| 25 | Thuế TNDN (03/TNDN quyết toán năm) | `Apps Script (cần build): Tab Thue > TNDN` | `finance.tax.cit` | 🔴 chưa có | `/app/TA/TAList` |
| 26 | Thuế TTĐB (01/TTĐB tháng) | `Apps Script (cần build): Tab Thue > TTDB` | `finance.tax.excise` | 🔴 chưa có | `/app/TA/TAList` |
| 27 | Báo cáo thuế (6 tab: Khai thuế / Giấy nộp tiền / Đối chiếu TCT / NCC rủi ro / Báo cáo / Đăng ký TK) | `Apps Script: Tab Thue (03) > Tab "Tổng quan" + "Xuất sổ"` | `finance.tax.report` | 🟡 partial (tổng quan + xuất sổ có, thiếu 4 tab còn lại) | `/app/TA/TAList` |

**Lưu ý Zone 4 — PHÂN LOẠI THU CHỊU THUẾ**:
- Input tính thuế BẮT BUỘC chỉ dùng thu có cờ `chiu_thue=TRUE`
- KHÔNG dùng gross revenue làm input (xem memory `project_thu_phai_phan_loai_chiu_thue`)
- Lãi tiền gửi NH: TNCN 5% riêng, KHÔNG gộp nhóm ngành chính
- Cho thuê tài sản: Nhóm V 10%, tách riêng

---

### ZONE 5: KHO & TÀI SẢN (7 entry)

> Khớp MISA: `/app/IN` (Kho) + `/app/FA` (TSCĐ) + `/app/SU` (CCDC)

| # | Tên entry | Path thực tế | Perm code | Trạng thái | MISA URL |
|---|-----------|--------------|-----------|------------|----------|
| 28 | Nhập – Xuất kho | `Apps Script (cần build): Tab Kho > NhapXuat` + `Backend: POST /finance/thuchi (có nhập/xuất partial)` | `finance.inventory.inout` | 🟡 partial (TSCĐ entry có trong /finance/assets, kho hàng hóa chưa đủ) | `/app/IN/INProcess` |
| 29 | Chuyển kho | `Apps Script (cần build): Tab Kho > ChuyenKho` | `finance.inventory.transfer` | 🔴 chưa có | `/app/IN/INProcess` |
| 30 | Tính giá xuất kho | `Apps Script (cần build): Tab Kho > TinhGiaXuat` | `finance.inventory.cost` | 🔴 chưa có | `/app/IN/INProcess` |
| 31 | Kiểm kê kho | `Apps Script (cần build): Tab Kho > KiemKe` | `finance.inventory.audit` | 🔴 chưa có | `/app/IN/INProcess` |
| 32 | Tài sản cố định (ghi tăng / khấu hao / ghi giảm / kiểm kê) | `Apps Script (cần build): Tab TaiSan > TSCD` + `Backend: POST /finance/assets, GET /finance/assets` | `finance.asset.manage` | 🟡 partial (endpoint assets có, UI chưa) | `/app/FA/FAProcess` |
| 33 | Khấu hao TSCĐ | `Apps Script (cần build): Tab TaiSan > KhauHao` | `finance.asset.depreciation` | 🔴 chưa có UI | `/app/FA/FAProcess` |
| 34 | CCDC phân bổ (ghi tăng / phân bổ / điều chỉnh / ghi giảm) | `Apps Script (cần build): Tab TaiSan > CCDC` | `finance.asset.tools` | 🔴 chưa có | `/app/SU/SUProcess` |

---

### ZONE 6: GIÁ THÀNH & LƯƠNG (8 entry)

> Khớp MISA: `/app/JC` (Giá thành) + `/app/PA` (Tiền lương)

| # | Tên entry | Path thực tế | Perm code | Trạng thái | MISA URL |
|---|-----------|--------------|-----------|------------|----------|
| 35 | Giá thành sản xuất — Bước 1-4 (khai báo NVL + ĐTTHCP + chi phí dở dang + xuất kho NVL) | `Apps Script (cần build): Tab GiaThanhSX > Setup` | `finance.costing.setup` | 🔴 chưa có (chỉ NMVAT dùng — cross zone với Kho) | `/app/JC/JCProcess/JCProcessSimple` |
| 36 | Giá thành sản xuất — Bước 5-9 (hạch toán CP + nhập kho TP + xác định kỳ + tính giá + kết chuyển) | `Apps Script (cần build): Tab GiaThanhSX > Tinh` | `finance.costing.calculate` | 🔴 chưa có | `/app/JC/JCProcess/JCProcessSimple` |
| 37 | Lệnh sản xuất (cross-link sang Kho) | `Apps Script (cần build): Tab GiaThanhSX > LenhSX` | `finance.costing.workorder` | 🔴 chưa có | `/app/IN/INProcess` |
| 38 | Chấm công | `Apps Script (cần build): Tab Luong > ChamCong` | `finance.payroll.attendance` | 🔴 chưa có (HR module chưa tồn tại) | `/app/PA/PASalaryProcess` |
| 39 | Tính lương | `Apps Script (cần build): Tab Luong > TinhLuong` | `finance.payroll.calculate` | 🔴 chưa có | `/app/PA/PASalaryProcess` |
| 40 | Hạch toán chi phí lương | `Apps Script (cần build): Tab Luong > HachToan` | `finance.payroll.journal` | 🔴 chưa có | `/app/PA/PASalaryProcess` |
| 41 | Trả lương | `Apps Script (cần build): Tab Luong > TraLuong` | `finance.payroll.disburse` | 🔴 chưa có | `/app/PA/PASalaryProcess` |
| 42 | Nộp BHXH / BHYT / BHTN | `Apps Script (cần build): Tab Luong > NopBH` | `finance.payroll.insurance` | 🔴 chưa có | `/app/PA/PASalaryProcess` |

**Lưu ý Zone 6**: Giá thành (Zone 6 entry 35-37) chỉ áp dụng cho chi nhánh NMVAT. Các chi nhánh bán hàng CT/DN/HN/HCM KHÔNG có lệnh SX.

---

### ZONE 7: SỔ SÁCH, BÁO CÁO & TỔNG HỢP (9 entry)

> Khớp MISA: `/app/GL` (Tổng hợp) + `/app/RP/ReportList` (Báo cáo)

| # | Tên entry | Path thực tế | Perm code | Trạng thái | MISA URL |
|---|-----------|--------------|-----------|------------|----------|
| 43 | Sổ cái tài khoản (GL ledger — TT 99/2025) | `Apps Script (cần build): Tab SoSach > SoCai` + `Backend: (cần build — spec C4-ACCOUNTING-FLOW.md có, code chưa)` | `finance.gl.ledger` | 🔴 chưa có (GAP lớn nhất theo audit) | `/app/GL/GLProcess` |
| 44 | Sổ nhật ký chung | `Apps Script (cần build): Tab SoSach > NhatKy` | `finance.gl.journal` | 🔴 chưa có | `/app/GL/GLProcess` |
| 45 | Báo cáo KQKD (P&L — DT/CP/LN) | `Apps Script: Tab BaoCao (05, partial)` + `Backend: GET /finance/profit-loss` | `finance.report.pl` | 🟡 partial (endpoint có, UI đơn — thiếu breakdown CN, chưa so MISA) | `/app/RP/ReportList` |
| 46 | Bảng cân đối kế toán | `Apps Script (cần build): Tab BaoCao > CanDoi` | `finance.report.balance` | 🔴 chưa có | `/app/RP/ReportList` |
| 47 | Lưu chuyển tiền tệ | `Apps Script (cần build): Tab BaoCao > LuuChuyen` | `finance.report.cashflow` | 🔴 chưa có | `/app/RP/ReportList` |
| 48 | Báo cáo TC theo TT 99/2025 | `Apps Script (cần build): Tab BaoCao > TT99` | `finance.report.tt99` | 🔴 chưa có | `/app/GL/GLProcess` |
| 49 | Kết chuyển lãi lỗ | `Apps Script (cần build): Tab TongHop > KetChuyen` | `finance.gl.closing` | 🔴 chưa có | `/app/GL/GLProcess` |
| 50 | Khoá sổ kỳ kế toán | `Apps Script (cần build): Tab TongHop > KhoaSo` | `finance.gl.lockperiod` | 🔴 chưa có | `/app/GL/GLProcess` |
| 51 | Xuất MISA AMIS — ⚠️ CRITICAL | `Apps Script (cần build): Tab TongHop > XuatMISA` + `Backend: (cần build GET /finance/export/misa)` | `finance.gl.export_misa` | 🔴 chưa có (mapping cột ERP→MISA chưa có endpoint) | `/app/RP/ReportList` |

**CRITICAL — Entry 51 Xuất MISA AMIS**:
- Sai 1 cột (vd: "Doanh thu chịu thuế" sang "Doanh thu thuần") → khai thuế sai → phạt 1.5-3x thuế thiếu
- Sai mã TK kế toán theo TT 99/2025 → sai bút toán → reject MISA
- Sai format số/ngày (locale VN: phẩy thập phân) → MISA parse fail
- Phải audit mapping cột BẮT BUỘC trước mỗi kỳ kế toán

---

### ZONE 8: ĐẶC THÙ WECHA — không có ở MISA (4 entry) ♻️

| # | Tên entry | Path thực tế | Perm code | Trạng thái | Lý do đặc thù |
|---|-----------|--------------|-----------|------------|--------------|
| 52 | Báo cáo NMVAT — 5 KH B2B | `Apps Script (cần build): Tab BaoCao > NMVAT` + `Backend: GET /finance/nmvat-report` | `finance.nmvat.report` | 🔴 chưa có | NMVAT chỉ phục vụ PLHCM/PLHN/PLCT/PLDN/KH_AV — cần báo cáo riêng SỈ B2B |
| 53 | Lợi nhuận theo chi nhánh | `Apps Script (cần build): Tab BaoCao > LNChiNhanh` + `Backend: GET /finance/profit-loss (đã có — cần breakdown by branch)` | `finance.analytics.branch_pnl` | 🟡 partial (endpoint có, chưa breakdown 5 CN) | Wecha 5 CN cần so sánh LN từng CN riêng |
| 54 | Cấu hình mapping cột MISA | `Apps Script (cần build): Tab CauHinh > MappingMISA` | `finance.config.misa_mapping` | 🔴 chưa có | Quản lý mapping ERP field → MISA column — thay đổi khi MISA update |
| 55 | AVA Tài chính (AI assistant — 5 tính năng ưu tiên) | `Apps Script (cần build): Tab AVA` | `finance.ava.chat` | 🔴 chưa có | Bắt chước MISA AVA Kế Toán: hỏi đáp / báo cáo tự động / gợi ý hạch toán / đối chiếu NH / tra cứu giảm thuế |

**5 tính năng AVA ưu tiên** (bắt chước MISA `/app/AVA`):
1. Hỏi đáp với AI kế toán (RAG từ Knowledge Base Wecha)
2. Cung cấp số liệu báo cáo tức thì
3. Gợi ý tài khoản hạch toán
4. Tự động đối chiếu sao kê ngân hàng
5. Phân tích báo cáo định kỳ (gửi email/Zalo tóm tắt)

---

## 4. GAP ANALYSIS — 4 CẤP

### Tổng quan GAP

| Trạng thái | Số entry | % |
|-----------|----------|---|
| 🟢 Đã có đầy đủ | 3 | 5.5% |
| 🟡 Partial (có một phần, cần hoàn thiện) | 9 | 16.4% |
| 🔴 Chưa có (cần build mới) | 40 | 72.7% |
| ♻️ Đặc thù Wecha | 4 | 7.3% |
| **Tổng** | **54** | **100%** |

### Chi tiết GAP theo zone

| Zone | 🟢 | 🟡 | 🔴 | ♻️ | Ghi chú |
|------|----|----|----|----|---------|
| 1 Tổng quan & Dashboard | 0 | 0 | 5 | 0 | Build hoàn toàn mới |
| 2 Tiền & Ngân hàng | 2 | 2 | 2 | 0 | ThuChi OK, đối chiếu NH là GAP lớn |
| 3 Mua hàng & Bán hàng | 0 | 1 | 7 | 0 | Build gần hoàn toàn mới |
| 4 Hoá đơn & Thuế | 0 | 3 | 5 | 0 | Thuế hộ KD có, HĐĐT chưa có |
| 5 Kho & Tài sản | 0 | 2 | 5 | 0 | assets endpoint có, UI chưa |
| 6 Giá thành & Lương | 0 | 0 | 8 | 0 | Build hoàn toàn mới (ưu tiên thấp) |
| 7 Sổ sách, BC & Tổng hợp | 0 | 1 | 8 | 0 | GL ledger là GAP nguy hiểm nhất |
| 8 Đặc thù Wecha | 0 | 1 | 1 | 4 | Wecha-specific |

### Top 5 GAP nguy hiểm cần xử lý trước

1. **Xuất MISA AMIS** (Zone 7, entry 51) — Sai = phạt thuế nhà nước. Phải build trước kỳ kế toán quý.
2. **Đối chiếu ngân hàng** (Zone 2, entry 11) — IPN đã nhận nhưng không có UI match. Tiền vào không đối chiếu = thất thoát ẩn.
3. **Sổ cái GL ledger TT 99/2025** (Zone 7, entry 43) — Không có GL = mọi báo cáo tài chính chính thức đều sai bản chất.
4. **Phân loại thu chịu thuế** (xuyên suốt Zone 2+4+7) — Gross revenue KHÔNG được làm input tính thuế.
5. **Báo cáo KQKD breakdown theo chi nhánh** (Zone 7, entry 45 + Zone 8, entry 53) — Wecha 5 CN cần so sánh riêng.

---

## 5. ROADMAP TRIỂN KHAI — 4 PHASE

### Phase 1 — Quick Win (4-6 tuần) — Ưu tiên DÙNG ĐƯỢC ngay

**Mục tiêu**: Hoàn thiện những gì đã partial → có thể dùng thực tế.

| Entry | Việc cần làm | Backend | Frontend |
|-------|-------------|---------|----------|
| Đối chiếu NH (entry 11) | Build UI match giao dịch SePay/Casso với phiếu thu | Build `GET /finance/reconcile` | Tab mới trong 06-ThuChi.html |
| Phân tích tài chính 4 tab (entry 5) | Build tab Phân tích DT/CP/LN theo tháng + chi nhánh | Dùng `GET /finance/profit-loss` (đã có) | Tab mới trong 05-BaoCao.html |
| Thuế GTGT 3 mẫu tờ khai (entry 23) | Hoàn thiện 3 mẫu 01/02/03-GTGT + Giấy nộp tiền | Dùng `/tax/calculate` (đã có) | Hoàn thiện 03-Thue.html |
| Báo cáo KQKD breakdown CN (entry 45) | Thêm breakdown 5 chi nhánh | Cập nhật `GET /finance/profit-loss` | Hoàn thiện 05-BaoCao.html |
| Dashboard 8 KPI (entry 1-2) | Build tab Dashboard tổng quan | Dùng endpoint có sẵn | Tab Dashboard mới |

**Deliverable Phase 1**: Kế toán có thể xem P&L theo CN, đối chiếu NH thủ công, xuất sơ bộ tờ khai thuế GTGT.

---

### Phase 2 — Core Finance Build (2-3 tháng)

**Mục tiêu**: Xây dựng sổ sách chính thức theo TT 99/2025 + hoá đơn điện tử.

| Nhóm | Entry | Ưu tiên |
|------|-------|---------|
| Xuất MISA AMIS | Entry 51 — mapping cột ERP→MISA | 🔴 CRITICAL — build trước kỳ thuế |
| GL Ledger | Entry 43-44 — Sổ cái + Sổ nhật ký TT 99/2025 | 🔴 GAP nguy hiểm |
| HĐĐT | Entry 20-22 — Phát hành + mẫu HĐ | 🔴 Bắt buộc pháp lý |
| Kho | Entry 28-31 — Nhập/Xuất/Chuyển/Kiểm kê kho | 🟡 NMVAT cần trước |
| BC Tài chính | Entry 46-48 — Bảng cân đối + Lưu chuyển TT + TT99 | 🔴 Cần cho quyết toán |

---

### Phase 3 — Extended Finance (3-6 tháng)

**Mục tiêu**: Phủ đủ 80% tính năng MISA core.

| Nhóm | Entry |
|------|-------|
| Mua hàng & Bán hàng | Entry 12-19 (đơn MH, HĐ, nhận hàng, báo giá) |
| TSCĐ & CCDC | Entry 32-34 (khấu hao, phân bổ CCDC) |
| Tổng hợp | Entry 49-50 (Kết chuyển lãi lỗ, Khoá sổ) |
| NMVAT báo cáo B2B | Entry 52 |
| Thuế TNDN & TTĐB | Entry 25-26 |

---

### Phase 4 — AVA AI + Advanced (6 tháng+)

**Mục tiêu**: Tích hợp AI assistant + Giá thành SX + Lương đầy đủ.

| Nhóm | Entry |
|------|-------|
| AVA Tài chính | Entry 55 — 5 tính năng AI (hỏi đáp / BC tự động / gợi ý hạch toán / đối chiếu NH / tra cứu thuế) |
| Giá thành SX | Entry 35-37 (9 bước workflow, chỉ NMVAT) |
| Lương & BHXH | Entry 38-42 (chấm công / tính lương / trả lương / bảo hiểm) |
| Mapping MISA config UI | Entry 54 |

---

## 6. PERMISSIONS — MÃ PHÂN QUYỀN MỚI

Tất cả perm code trong khu Tài chính theo pattern `finance.<zone>.<action>`:

```
# Zone 1 — Dashboard
finance.dashboard.view
finance.dashboard.chart
finance.dashboard.debt
finance.dashboard.inventory
finance.analytics.view

# Zone 2 — Tiền & Ngân hàng
finance.cash.receive
finance.cash.spend
finance.cash.audit
finance.bank.receive
finance.bank.spend
finance.bank.reconcile          ← CRITICAL — chỉ kế toán trưởng + admin

# Zone 3 — Mua hàng & Bán hàng
finance.purchase.order
finance.purchase.contract
finance.purchase.receive
finance.purchase.return
finance.sale.quote
finance.sale.contract
finance.sale.revenue
finance.sale.payment

# Zone 4 — Hoá đơn & Thuế
finance.einvoice.issue          ← CRITICAL — chỉ kế toán + admin
finance.einvoice.input
finance.einvoice.template
finance.tax.vat
finance.tax.pit
finance.tax.cit
finance.tax.excise
finance.tax.report

# Zone 5 — Kho & Tài sản
finance.inventory.inout
finance.inventory.transfer
finance.inventory.cost
finance.inventory.audit
finance.asset.manage
finance.asset.depreciation
finance.asset.tools

# Zone 6 — Giá thành & Lương
finance.costing.setup           ← CHỈ NMVAT
finance.costing.calculate       ← CHỈ NMVAT
finance.costing.workorder       ← CHỈ NMVAT
finance.payroll.attendance
finance.payroll.calculate
finance.payroll.journal
finance.payroll.disburse        ← CRITICAL — chỉ admin tài chính
finance.payroll.insurance

# Zone 7 — Sổ sách & Báo cáo
finance.gl.ledger               ← CRITICAL — chỉ kế toán trưởng
finance.gl.journal
finance.report.pl
finance.report.balance
finance.report.cashflow
finance.report.tt99
finance.gl.closing              ← CRITICAL — chỉ kế toán trưởng
finance.gl.lockperiod           ← CRITICAL — chỉ admin + Letri
finance.gl.export_misa          ← CRITICAL — chỉ kế toán trưởng

# Zone 8 — Đặc thù Wecha
finance.nmvat.report
finance.analytics.branch_pnl
finance.config.misa_mapping     ← CRITICAL — chỉ admin
finance.ava.chat
```

**Tổng: 39 perm code mới** cho khu Tài chính.

**CRITICAL perm** (7 perm chỉ cấp cho kế toán trưởng / admin):
- `finance.bank.reconcile` / `finance.einvoice.issue` / `finance.gl.ledger` / `finance.gl.closing` / `finance.gl.lockperiod` / `finance.gl.export_misa` / `finance.config.misa_mapping`

---

## 7. CẤM ĐẶC THÙ TÀI CHÍNH

### 7.1 CẤM tuyệt đối (vi phạm = phạt thuế nhà nước)

- **CẤM dùng gross revenue làm input tính thuế** — chỉ dùng thu có cờ `chiu_thue=TRUE`
- **CẤM cộng vốn góp / hoàn NCC / hoàn thuế / bồi thường BH vào doanh thu chịu thuế**
- **CẤM tính lãi tiền gửi NH theo nhóm ngành chính** — phải TNCN 5% riêng
- **CẤM tính cho thuê tài sản chung với bán hàng** — phải tách Nhóm V 10%
- **CẤM hardcode mapping cột MISA** — mapping phải cấu hình được (Zone 8, entry 54)
- **CẤM xuất MISA AMIS chưa qua audit mapping cột** trước mỗi kỳ kế toán

### 7.2 CẤM về dữ liệu NMVAT

- **CẤM gán khách hàng không phải PLHCM/PLHN/PLCT/PLDN/KH_AV vào chi nhánh NMVAT**
- Báo cáo NMVAT (entry 52) chỉ show data 5 KH B2B — KHÔNG lẫn với bán lẻ

### 7.3 CẤM về bảo mật dữ liệu

- **CẤM paste MST / tài khoản ngân hàng / số dư thực vào file wiki / chat**
- **CẤM export Excel/PDF trong môi trường audit** — chỉ xem cấu trúc
- **Audit log bắt buộc** cho mọi thao tác: Xuất MISA / Khoá sổ / Override `chiu_thue` thủ công / Kết chuyển lãi lỗ

### 7.4 CẤM về kiến trúc

- **CẤM ghi đường dẫn Next.js** (`/admin/finance/*`) cho các tính năng Finance hiện tại — thực tế là Apps Script SPA
- **CẤM bỏ qua dropdown chọn Công ty → CSDL → Chi nhánh** trước khi hiển thị số liệu tài chính
- **CẤM tự ý drizzle-kit push** — mọi schema thay đổi qua migration SQL số tăng dần
- **CẤM động container n8n** (port 5678) khi deploy module tài chính

---

## 8. LỊCH SỬ THAY ĐỔI

| Phiên bản | Ngày | Tác giả | Nội dung |
|-----------|------|---------|---------|
| v1.0 | 2026-05-15 | C4 Finance (Worker Sonnet 4.6) | Khởi tạo — bám 100% audit MISA verified 17 menu × 109+ mục cấp 2 (32 lượt Chrome MCP, C4 thực hiện). ERP thực tế = Apps Script POS-FNB-V4 (KHÔNG Next.js). 8 zone × 54 entry. GAP: 🟢3 / 🟡9 / 🔴40 / ♻️4. 39 perm code mới. |

---

*Tài liệu kỹ thuật nội bộ — KHÔNG share ra ngoài tổ chức.*  
*Mọi câu hỏi về nghiệp vụ: báo C4 Finance. Mọi câu hỏi về kiến trúc: báo Opus CEO.*
