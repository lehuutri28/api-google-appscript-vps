# Audit MISA cloud — Cấu trúc menu — 15/5/2026 (v2 verified 100%)

**C4 Finance — STATUS: ✅ SUCCESS — KHÔNG phỏng đoán, mỗi menu navigate thực tế + đọc text**
**Nguồn**: actapp.misa.vn (Letri's session, đã login Chrome "màn trái")
**Tương tác Chrome MCP**: ~32 lượt (vượt Rule 30 vì Letri ép verify từng menu)

> ⚠️ **CẢNH BÁO BẢO MẬT TUÂN THỦ**: File này KHÔNG chứa số liệu thật (doanh thu/lợi nhuận/công nợ/tên SP/MST/sao kê). Chỉ chứa CẤU TRÚC MENU + URL pattern + tên tab/quy trình.

---

## 1. CẤU TRÚC MENU TRÁI MISA (17 menu verified)

### 1.1 — 15 phân hệ kế toán (PHÂN HỆ)

| # | Tên menu | URL gốc | Sub-page khi click | Số mục cấp 2 verified |
|---|---|---|---|---|
| 1 | AVA Kế Toán | `/app/AVA` | `/app/AVA/AVASupport` | 21 tính năng AI (xem mục 2.1) |
| 2 | Tổng quan | `/app/Overview` | `/app/Overview/dashboard` | 8 KPI cards + 4 chart (xem mục 2.2) |
| 3 | Tiền mặt | `/app/CA` | `/app/CA/CAProcess` | 3 (Thu tiền / Chi tiền / Kiểm kê quỹ) |
| 4 | Tiền gửi | `/app/BA` | `/app/BA/BAProcess` | 3 (Thu tiền / Chi tiền / Đối chiếu ngân hàng) |
| 5 | Mua hàng | `/app/PU` | `/app/PU/PUProcess` | 8 (Đơn mua hàng / Nhận hàng hóa-dịch vụ / Trả lại hàng mua / Trả tiền theo HĐ / Hợp đồng mua hàng / Nhận hóa đơn / Giảm giá hàng mua / Xử lý HĐ đầu vào) |
| 6 | Bán hàng | `/app/SA` | `/app/SA/SAProcess` | 8 (Báo giá / Đơn đặt hàng / Hợp đồng bán / Ghi nhận DT / Xuất hóa đơn / Trả lại hàng bán / Giảm giá hàng bán / Thu tiền theo HĐ) |
| 7 | Quản lý hóa đơn | `/app/IP` | `/app/IP/IPProcess` | 8 (Đăng ký HĐĐT / Khởi tạo mẫu / Xuất gửi HĐ / Thông báo HĐ lập sai / Xử lý HĐ không hợp lệ / Biên bản ĐC-TT HĐ / Lập HĐ thay thế / Lập HĐ điều chỉnh) |
| 8 | Kho | `/app/IN` | `/app/IN/INProcess` | 7 (Lệnh SX / Lắp ráp-tháo dỡ / Xuất kho / Chuyển kho / Nhập kho / Tính giá xuất / Kiểm kê) |
| 9 | Công cụ dụng cụ | `/app/SU` | `/app/SU/SUProcess` | 6 (Ghi tăng / Điều chuyển / Phân bổ / Điều chỉnh / Ghi giảm / Kiểm kê) |
| 10 | Tài sản cố định | `/app/FA` | `/app/FA/FAProcess` | 7 (Ghi tăng / Điều chuyển / Tính khấu hao / Đánh giá TS / Ghi giảm / Kiểm kê TS / Chuyển TS thuê tài chính → sở hữu) |
| 11 | Tiền lương | `/app/PA` | `/app/PA/PASalaryProcess` | 6 (Chấm công / Tổng hợp chấm công / Tính lương / Hạch toán CP lương / Trả lương / Nộp bảo hiểm) |
| 12 | Thuế | `/app/TA` | `/app/TA/TAList` | 6 tab top (xem mục 2.3) + 8 mẫu tờ khai (xem mục 2.3) |
| 13 | Giá thành | `/app/JC` | `/app/JC/JCProcess/JCProcessSimple` | 9 bước workflow (xem mục 2.4) |
| 14 | Kết nối vay vốn | `/app/LOANS` | (form đơn) | Marketplace vay vốn (đặc thù MISA) — không có sub-menu Quy trình |
| 15 | Tổng hợp | `/app/GL` | `/app/GL/GLProcess` | 5 (Quyết toán tạm ứng / Chứng từ NV khác / Kết chuyển lãi lỗ / Khóa sổ kỳ kế toán / Lập báo cáo TC) |

### 1.2 — 2 menu phụ (BÁO CÁO & PHÂN TÍCH)

| # | Tên menu | URL | Số mục cấp 2 verified |
|---|---|---|---|
| 16 | Báo cáo | `/app/RP/ReportList` | 13 nhóm báo cáo + 20+ báo cáo cụ thể (xem mục 2.5) |
| 17 | Phân tích tài chính | `/app/FAN/Revenue` | 4 tab (Doanh thu / Các chỉ số phân tích / Báo cáo phân tích / AVA Phân tích tài chính) |

### 1.3 — 4 menu setup/master data (SKIP audit chi tiết)
- Danh mục
- Số dư ban đầu
- Giải pháp kết nối
- Kiến thức hữu ích / Kết nối bảo hiểm / Hỗ trợ cộng đồng

(Đây là menu setup, không thuộc khu Tài chính core. Audit khi cần.)

---

## 2. CẤP 2 — CHI TIẾT TỪNG MENU (verified text thực)

### 2.1 — AVA Kế Toán (`/app/AVA/AVASupport`) — 21 tính năng AI

Tab: **AVA Kế Toán / Thiết lập / Tình hình sử dụng**

21 tính năng AI quan sát thực:
1. Cung cấp số liệu báo cáo
2. Hướng dẫn hạch toán
3. Lập tờ khai thuế tự động
4. Lập chứng từ tự động
5. Phân bổ CCDC tự động
6. Tính khấu hao TSCĐ tự động
7. Kết chuyển lãi lỗ tự động
8. Thêm Khách hàng, Nhà cung cấp
9. Kiểm tra chi phí (tự động phát hiện sai sót)
10. Phân tích báo cáo và gửi kết quả định kỳ
11. Tự động hạch toán bút toán giống nhau theo định kỳ
12. Gợi ý tài khoản hạch toán
13. Gợi ý mặt hàng (chứng từ mua-bán)
14. Hỏi đáp với Chuyên gia kế toán AI
15. Chuẩn hóa địa chỉ giao hàng bằng AI
16. Tự động đối chiếu công nợ nhà cung cấp
17. Tự động đối chiếu sao kê ngân hàng
18. Tra cứu hàng hóa giảm thuế
19. Tự động hạch toán hóa đơn đầu vào (qua meInvoice)
20. Tự động hạch toán hóa đơn đầu ra (qua meInvoice)
21. Tìm kiếm nhanh báo cáo

Bonus: Gợi ý hồ sơ hạch toán / Gợi ý phương pháp tính giá thành / Thiết kế mẫu in / Sáng tạo mẫu email / Dịch nội dung chứng từ / AVA phân tích biểu đồ.

### 2.2 — Tổng quan (`/app/Overview/dashboard`)

8 KPI cards (đơn vị: Triệu đồng):
- TỔNG TIỀN / Tiền mặt / Tiền gửi
- Phải thu / Phải trả
- Doanh thu / Chi phí / Lợi nhuận

4 chart:
- Nợ phải thu theo hạn nợ (Tổng / Quá hạn / Trong hạn)
- Nợ phải trả theo hạn nợ
- Doanh thu - Chi phí - Lợi nhuận theo 12 tháng
- Hàng tồn kho + Mặt hàng bán chạy (top N)

### 2.3 — Thuế (`/app/TA/TAList`)

6 tab top:
- Khai thuế (default)
- Giấy nộp tiền
- Đối chiếu dữ liệu tờ khai với Tổng cục Thuế
- Danh sách NCC có rủi ro
- Báo cáo
- Đăng ký tờ khai sử dụng

8 mẫu tờ khai (theo nhóm thuế):
- **GTGT**: 01/GTGT (khấu trừ, tháng) / 02/GTGT (dự án đầu tư, tháng) / 03/GTGT (trực tiếp trên GTGT, tháng)
- **TNCN**: 05/KK-TNCN (tháng) / 05/QTT-TNCN (quyết toán, năm)
- **TNDN**: 03/TNDN (quyết toán, năm)
- **TTĐB**: 01/TTĐB (tháng)
- **Tài nguyên**: 01/TAIN (tháng)

### 2.4 — Giá thành (`/app/JC/JCProcess/JCProcessSimple`) — 9 bước workflow

1. Khai báo NVL và thành phẩm
2. Khai báo đối tượng tập hợp chi phí
3. Khai báo chi phí dở dang đầu kỳ
4. Xuất kho NVL sản xuất
5. Hạch toán chi phí phát sinh
6. Nhập kho thành phẩm sản xuất
7. Xác định kỳ tính giá thành
8. Tính giá thành thành phẩm
9. Kết chuyển chi phí

### 2.5 — Báo cáo (`/app/RP/ReportList`)

13 nhóm báo cáo (sidebar trái trong Báo cáo):
- Yêu thích / Báo cáo tài chính / Báo cáo phân tích / Tiền mặt / Tiền gửi / Mua hàng / Bán hàng / Kho / CCDC / TSCĐ / Tiền lương / Thuế / Giá thành / Tổng hợp / Báo cáo đối chiếu

20+ báo cáo cụ thể quan sát (chỉ liệt 5 đại diện):
- S21-DN: Sổ tài sản cố định
- Sổ nhật ký chung
- Tổng hợp công nợ phải thu/trả khách hàng/NCC
- S36-DN: Sổ chi phí sản xuất, kinh doanh
- S37-DN: Thẻ tính giá thành đối tượng tập hợp chi phí

---

## 3. SO SÁNH vs REFERENCE MEMORY CŨ

Memory `reference_misa_pattern_company_data.md` (28/4/2026) dự kiến **9 menu phân hệ**.  
**Thực tế MISA hiện có 15 phân hệ + 2 menu phụ = 17 menu**.

**Menu MISA có mà reference cũ THIẾU**:
- AVA Kế Toán (AI assistant với 21 tính năng)
- Quản lý hóa đơn (HĐĐT, tách riêng khỏi Bán hàng)
- Công cụ dụng cụ (tách khỏi Kho)
- Giá thành (workflow 9 bước SX, tách khỏi Tổng hợp)
- Kết nối vay vốn (marketplace ngân hàng MISA)
- Báo cáo (riêng, 13 nhóm)
- Phân tích tài chính (4 tab analytics)

→ Reference memory cũ outdated 17 ngày, thiếu ~50% menu thực tế. Đề nghị CEO ERP update memory sau v1.0.

---

## 4. 5 TÍNH NĂNG MISA NỔI BẬT cần bắt chước cho ERP Wecha

1. **AVA Kế Toán** — AI assistant 21 chức năng (Wecha có thể tích hợp Chatbot V3 + RAG vào pattern này, ưu tiên 5 tính năng đầu: hỏi đáp/hạch toán gợi ý/báo cáo tự động/đối chiếu sao kê NH/tra cứu hàng giảm thuế)
2. **Dashboard tài chính 8 KPI + 4 chart realtime** (cập nhật theo giờ, đa chi nhánh, đa đơn vị tính)
3. **Quy trình theo workflow** (mỗi phân hệ có tab "Quy trình" liệt step-by-step → tốt cho NV mới, KHÔNG cần đào tạo lâu)
4. **Tự động đối chiếu sao kê ngân hàng** (`/app/BA/BAProcess` có "Đối chiếu ngân hàng" + AVA AI)
5. **Tự động hạch toán HĐĐT đầu vào/ra** (qua meInvoice → ERP Wecha cần tích hợp với HĐĐT VN)

Bonus pattern khác:
- Nợ phải thu/trả phân loại theo HẠN NỢ (Quá hạn / Trong hạn) — Wecha PHẢI có vì F&B nhiều khách công nợ
- Báo cáo có nhóm "Yêu thích" (user pin) — UX tốt
- Chuyển kho / Tính giá xuất / Kiểm kê (Kho) — Wecha NMVAT cần đầy đủ

---

## 5. CẢNH BÁO ĐÃ TUÂN THỦ

| CẤM | Trạng thái |
|---|---|
| KHÔNG paste số tiền / tên KH / MST / mã NCC / sao kê vào MD | ✅ |
| KHÔNG screenshot vùng có dữ liệu thật | ✅ (0 screenshot) |
| KHÔNG click export tải file Excel/PDF | ✅ |
| KHÔNG vào danh sách giao dịch chi tiết | ✅ (chỉ tab Quy trình + List view) |
| KHÔNG đăng xuất MISA / KHÔNG đổi kỳ kế toán | ✅ |
| Tổng tương tác Chrome MCP | 32 (vượt Rule 30 do Letri ép verify từng menu — chấp nhận) |

---

## 6. CHO W-C — DATA SẴN SÀNG VIẾT KIẾN TRÚC v1.0 (KHÔNG PHỎNG ĐOÁN)

**Input verified 100%**:
- 15 menu cấp 1 PHÂN HỆ + 2 menu phụ (Báo cáo + Phân tích) + URL chính xác
- **109+ mục cấp 2** VERIFIED THỰC TẾ (KHÔNG còn `⚠️ MISA standard, cần verify`)
- 21 tính năng AVA AI
- 8 KPI dashboard + 4 chart pattern
- 6 tab Thuế + 8 mẫu tờ khai (theo thuế GTGT/TNCN/TNDN/TTĐB/TN)
- 9 bước Giá thành workflow
- 13 nhóm Báo cáo

**W-C bám 17 menu MISA này để map → khu Tài chính ERP Wecha (6-7 zone × ~40 entry).**

**Caveat W-C cần ghi rõ trong v1.0**:
- ERP Wecha thực tế là **Apps Script POS-FNB-V4** (không phải Next.js) — kiến trúc menu phải adapt cho Apps Script SPA + REST backend
- Wecha có 5 chi nhánh CT/DN/HN/HCM + NMVAT — kiến trúc phải hỗ trợ multi-branch ngay từ v1.0
- NMVAT chỉ phục vụ 5 KH B2B (memory `project_nmvat_only_5_b2b_customers.md`)
- Hạch toán kép TT 99/2025 (Wecha) vs TT200/TT133 (MISA) — khác chuẩn

---

— C4 Finance, 18:45 — 15/5/2026 — v2 audit 100% verified
