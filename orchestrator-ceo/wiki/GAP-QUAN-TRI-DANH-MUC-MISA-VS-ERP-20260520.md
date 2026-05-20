# 📊 GAP — Cấu trúc Quản trị Danh mục: MISA AMIS chuẩn vs ERP Wecha hiện tại

**Ngày**: 20/5/2026
**Người soạn**: CEO ERP (Opus)
**Nguồn MISA**: Screenshot Letri gửi 16:25 (10 nhóm × 33 mục con)
**Nguồn ERP**: Audit code repo `apps/web/src/app/(dashboard)/admin/*` (xác thực file tồn tại)

> ⚠️ GAP này dựa **audit code repo** — chưa verify UI live production. Cần Letri xác nhận browser để Chrome MCP soi sau (rule `feedback_verify_production_before_wiki.md`).

---

## 🎯 TÓM TẮT 1 PHÚT

| Chỉ số | Số liệu |
|---|---|
| MISA chuẩn | **10 nhóm × 33 mục** danh mục |
| ERP đã có | **15 mục** ≈ 45% |
| ERP thiếu hẳn | **18 mục** ≈ 55% |
| ERP có thừa (không MISA chuẩn) | 20+ trang nghiệp vụ (báo cáo + vận hành) |

→ **Kết luận**: Anh đang thiếu **18 danh mục then chốt** để kế toán Wecha làm đúng chuẩn MISA. Nếu thiếu → khai thuế lệch + sổ sách sai + xuất MISA AMIS không khớp (phạt thuế 1.5–3× thuế thiếu).

---

## 🗂️ 10 NHÓM MISA — Mapping chi tiết

### 1. ĐỐI TƯỢNG (4 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Khách hàng | `/admin/customers` | ✅ CÓ | + chi tiết KH + thao tác |
| Nhà cung cấp | `/admin/suppliers` | ✅ CÓ | + thao tác NCC |
| Nhân viên | `/admin/hr/employees` | ⚠️ NẰM RIÊNG | Hiện nằm trong hệ Nhân sự — cần thêm link tắt từ Danh mục |
| Nhóm khách hàng, nhà cung cấp | `/admin/customer-groups` | ⚠️ MỘT NỬA | Chỉ có Nhóm KH — **thiếu Nhóm NCC** |

**Việc cần làm**: 1 trang Nhóm NCC + 1 link Nhân viên → /admin/hr/employees từ trang Danh mục tổng.

---

### 2. VẬT TƯ HÀNG HOÁ (4 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Vật tư hàng hoá | `/admin/products` | ✅ CÓ | + chi tiết + barcode + thuộc tính |
| Kho | `/admin/warehouses` | ✅ CÓ | + thiết lập kho chi nhánh |
| Nhóm vật tư, hàng hoá, dịch vụ | `/admin/product-groups` | ✅ CÓ | C16 vừa hoàn thiện 20/5 |
| Đơn vị tính | ❌ KHÔNG CÓ | ❌ THIẾU | Cần — kế toán nhập "kg", "lít", "thùng" |

**Việc cần làm**: 1 trang **Đơn vị tính** (`/admin/units`) — danh sách + thêm + sửa.

---

### 3. TÀI KHOẢN (3 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Hệ thống tài khoản (COA) | `/admin/finance/coa` | ✅ CÓ | C4 đã làm chuẩn TT133 |
| Tài khoản kết chuyển | ❌ KHÔNG CÓ | ❌ THIẾU | Cuối kỳ kết chuyển 511→911→421 |
| Tài khoản ngầm định | ❌ KHÔNG CÓ | ❌ THIẾU | TK mặc định cho mỗi loại nghiệp vụ |

**Việc cần làm**: 2 trang **TK kết chuyển** + **TK ngầm định** (C4 owner).

---

### 4. CHI PHÍ (4 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Đối tượng tập hợp chi phí | ❌ KHÔNG CÓ | ❌ THIẾU | Phân bổ chi phí theo sản phẩm/dịch vụ |
| Khoản mục chi phí | ❌ KHÔNG CÓ | ❌ THIẾU | Chi tiền điện/nước/lương... |
| Công trình | ❌ KHÔNG CÓ | ❌ THIẾU | Nếu Wecha có dự án dài hạn |
| Loại công trình | ❌ KHÔNG CÓ | ❌ THIẾU | |

**Việc cần làm**: 4 trang chi phí (C4 owner). **Ưu tiên**: Khoản mục chi phí + Đối tượng tập hợp (cần cho báo cáo lãi/lỗ).

---

### 5. NGÂN HÀNG (2 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Ngân hàng | ❌ KHÔNG CÓ | ❌ THIẾU | Danh sách NH: Vietcombank, Techcombank... |
| Tài khoản ngân hàng | ❌ KHÔNG CÓ | ❌ THIẾU | TK của Wecha ở từng NH |

**Việc cần làm**: 2 trang **NH** + **TK NH** (C4 owner) — cần cho **đối soát sao kê** và **chuyển khoản DNTT**.

---

### 6. CHI NHÁNH, PHÒNG BAN (1 mục — gộp Cơ cấu)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Cơ cấu tổ chức | `/admin/companies` + `/admin/branches` | ✅ CÓ | 5 CN: CT/DN/HN/HCM/NMVAT |

**Việc cần làm**: Verify UI hiện có gom 2 trang về 1 cây cơ cấu hay không. Nếu chưa → C16 gom.

---

### 7. TÀI SẢN (2 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Loại công cụ dụng cụ | ❌ KHÔNG CÓ | ❌ THIẾU | Dụng cụ <30tr (tủ lạnh, máy pha cà phê...) |
| Loại tài sản cố định | `/admin/assets` | ✅ CÓ | ≥30tr (xe, máy lớn) |

**Việc cần làm**: 1 trang **Loại CCDC** (C4/C16 owner) — Wecha có nhiều dụng cụ pha chế cần phân loại.

---

### 8. THUẾ (2 mục — chuyên ngành)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Biểu thuế tiêu thụ đặc biệt | ❌ KHÔNG CÓ | ❌ THIẾU | Rượu/bia — nếu Wecha bán Trà sữa cồn trở lên |
| Biểu thuế tài nguyên | ❌ KHÔNG CÓ | ❌ THIẾU | Khai thác tài nguyên — Wecha **KHÔNG cần** |
| (Bonus) Thuế GTGT/TNDN/TNCN | `/admin/finance/tax-rates` | ✅ CÓ | C4 đã làm |

**Việc cần làm**: Cả 2 mục MISA này Wecha **chưa cần** (chưa bán cồn, không khai thác tài nguyên). DEFER. Khi nào Letri quyết bán nước có cồn → mới làm.

---

### 9. KHÁC (5 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Điều khoản thanh toán | ❌ KHÔNG CÓ | ❌ THIẾU | Net30, Net60, COD... cho HĐ NCC |
| Mục thu/chi | ❌ KHÔNG CÓ | ❌ THIẾU | Phân loại thu/chi (lương, tiền điện, doanh thu bán hàng...) |
| Mã thống kê | ❌ KHÔNG CÓ | ❌ THIẾU | Tag thống kê cho báo cáo nội bộ |
| Loại tiền | ❌ KHÔNG CÓ | ❌ THIẾU | VND/USD/EUR — Wecha hiện chỉ VND |
| Loại chứng từ | `/admin/finance/chung-tu` | ⚠️ MỘT NỬA | Có trang chứng từ nhưng chưa có **danh mục loại chứng từ** |

**Việc cần làm**: 4 trang (DEFER **Loại tiền** vì Wecha chỉ VND). C4 owner.

---

### 10. TIỀN LƯƠNG (2 mục)

| Mục con MISA | ERP đường dẫn | Trạng thái | Ghi chú |
|---|---|---|---|
| Ký hiệu chấm công | ❌ KHÔNG CÓ | ❌ THIẾU | X = đi làm, P = phép, O = nghỉ, OT = tăng ca... |
| Biểu tính thuế thu nhập (TNCN) | ❌ KHÔNG CÓ | ❌ THIẾU | Bậc thuế luỹ tiến 5%–35% |

**Việc cần làm**: 2 trang (C9 HR owner) — chuẩn bị cho Lương 3P + compliance BLLĐ 2019.

---

## 📋 DANH SÁCH 18 MỤC THIẾU — Sắp xếp theo độ ưu tiên

### 🔴 P0 — Khẩn (kế toán dùng hàng ngày, ảnh hưởng MISA export)

1. **Đơn vị tính** (`/admin/units`) — C16 owner
2. **TK kết chuyển + TK ngầm định** — C4 owner — cuối kỳ kế toán cần
3. **Ngân hàng + TK Ngân hàng** — C4 owner — đối soát sao kê
4. **Khoản mục chi phí** + **Đối tượng tập hợp CP** — C4 owner — báo cáo lãi/lỗ
5. **Loại chứng từ** (danh mục) — C4 owner — phiếu thu chi đúng loại

### 🟡 P1 — Cao (nghiệp vụ phụ trợ)

6. **Mục thu/chi** — C4 owner — phân loại thu chi
7. **Điều khoản thanh toán** — C4 owner — DNTT chuẩn
8. **Nhóm nhà cung cấp** — C16 owner — quản lý NCC theo nhóm
9. **Loại công cụ dụng cụ** — C4/C16 — Wecha nhiều dụng cụ pha chế
10. **Ký hiệu chấm công** — C9 owner — chuẩn bị Lương 3P

### 🟢 P2 — Trung bình

11. **Biểu thuế TNCN** — C9 owner — tính lương cuối tháng
12. **Mã thống kê** — C4 owner — báo cáo nội bộ
13. **Công trình + Loại công trình** — C4 owner — nếu Wecha có dự án dài

### ⚫ P3 — DEFER (chưa cần ngay)

14. **Loại tiền** — Wecha chỉ VND
15. **Biểu thuế tiêu thụ đặc biệt** — Khi bán cồn
16. **Biểu thuế tài nguyên** — Không khai thác tài nguyên

---

## 🎯 ĐỀ XUẤT WAVE LÀM

### Wave 11 (sau khi C4 xong fix 4 BUG Tài chính hôm nay)
- C16: Đơn vị tính + Nhóm NCC + Loại CCDC (3 trang đơn giản)
- C4: TK kết chuyển + TK ngầm định + Loại chứng từ danh mục (3 trang)

### Wave 12
- C4: Ngân hàng + TK NH + Khoản mục CP + Đối tượng tập hợp CP (4 trang)
- C9: Ký hiệu chấm công + Biểu thuế TNCN (2 trang)

### Wave 13
- C4: Mục thu/chi + Điều khoản TT + Mã thống kê (3 trang)
- C9 hoặc Letri quyết: Lương 3P → cần đủ Ký hiệu CC + Biểu thuế TNCN trước

### Wave 14+
- Công trình + Loại công trình (nếu Wecha có dự án)
- Loại tiền + Biểu thuế TTĐB + Thuế TN (khi cần)

---

## 🏗️ KIẾN TRÚC ĐỀ XUẤT — Trang Danh mục tổng

Em đề xuất tạo 1 trang TỔNG `/admin/catalog/danh-muc` (hoặc gọn hơn `/admin/master-data`) hiển thị cây 10 nhóm × các mục con như MISA — click vào mục con dẫn đến trang chi tiết.

Cấu trúc giống ảnh Letri gửi:
- 4 cột × 10 nhóm (tự co theo độ rộng màn hình)
- Mỗi nhóm có heading đen đậm + danh sách link xanh
- Mỗi link click sang trang quản lý

→ Pattern MISA quen với kế toán + 1 cửa duy nhất → KHÔNG lạc menu.

---

## 📝 GHI CHÚ THÊM

### Nhân sự nằm rời
ERP hiện tại gom Nhân viên trong **Hệ Nhân sự** (`/admin/hr/*`). MISA chuẩn gom Nhân viên trong **Danh mục → Đối tượng**.

→ Đề xuất: Giữ trang chính ở /admin/hr/employees nhưng **thêm link tắt** ở Danh mục → Đối tượng → Nhân viên.

### Cơ cấu tổ chức
MISA gom **Cơ cấu tổ chức** thành 1 mục duy nhất chứa cây Công ty → Chi nhánh → Phòng ban. ERP hiện chia 2 trang `/admin/companies` + `/admin/branches`. Em đề xuất tạo trang gộp `/admin/organization` (C16) hiển thị cây cả 3 tầng.

### Sản phẩm xuất hiện 2 nơi
ERP có `/admin/products` (chính) + `/admin/catalog` (hub tổng). MISA chỉ có 1 trang Vật tư hàng hoá. Em đề xuất giữ /admin/products là chính, /admin/catalog là hub.

---

## ❓ XIN Ý KIẾN LETRI

1. **Wave 11 sau khi C4 xong**: bắt đầu 3 trang đơn giản P0 (Đơn vị tính + Nhóm NCC + Loại CCDC) hay 6 trang luôn (gồm cả TK kết chuyển/ngầm định + Loại chứng từ)?

2. **Trang Danh mục tổng** kiểu MISA: làm ngay hay đợi đủ 18 mục mới làm? (Em đề xuất làm ngay với khung trống → mỗi mục thêm dần sẽ tự hiện).

3. **Nhân viên + Cơ cấu tổ chức**: gộp về Danh mục theo MISA hay giữ ở Hệ Nhân sự + Hệ thống như hiện tại?

4. **Loại tiền / Thuế TTĐB / Thuế TN**: defer P3 đúng chưa, hay anh muốn làm sớm phòng tương lai?

---

— CEO ERP, 20/5/2026 16:30 sau Letri gửi screenshot MISA Danh mục
