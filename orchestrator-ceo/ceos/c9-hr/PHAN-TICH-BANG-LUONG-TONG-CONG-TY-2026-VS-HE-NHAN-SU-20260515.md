# 📊 PHÂN TÍCH BẢNG LƯƠNG TỔNG CÔNG TY 2026 vs HỆ NHÂN SỰ HR

**Từ**: C9 NHÂN SỰ HR
**Gửi**: CEO ERP + Letri (qua CEO ERP)
**Thời gian**: 2026-05-15 23:00
**File nguồn**: `/Users/letri/Downloads/BẢNG LƯƠNG TỔNG CÔNG TY 2026.xlsx` (Letri đính kèm)
**Loại file**: PII level CAO (chứa Họ tên / Số TK ngân hàng / Lương cụ thể của ~70 NV) → file phân tích này KHÔNG paste data thật, chỉ note cấu trúc

---

## 1. TÓM TẮT FILE EXCEL

### 1.1 6 sheet × 5 chi nhánh + 1 sheet tổng

| Sheet | Kích thước | Vai trò |
|-------|-----------|---------|
| `BẢNG LƯƠNG TỔNG` | 59 rows × 32 cols | Rollup toàn công ty tháng 4/2026 (~32 NV thấy ở rollup) |
| `VATHCM 2026` | 53 rows × 159 cols | **NMVAT HCM** — chi nhánh SẢN XUẤT (có khung 126 cột reserve cho bảng chấm công 31 ngày × NV — hiện rỗng) |
| `PLHCM 2026` | 57 rows × 71 cols | **Passion Link HCM** — đào tạo + phục vụ KH đăng ký khoá |
| `ĐÀ NẴNG 2026` | 192 rows × 85 cols | Wecha Đà Nẵng |
| `HÀ NỘI 2026` | 597 rows × 70 cols | Wecha Hà Nội (rows nhiều — có thể template + nhiều dòng trống) |
| `CẦN THƠ 2026` | 17 rows × 89 cols | Wecha Cần Thơ — đặc biệt tính theo **GIỜ** thay vì **NGÀY** |

→ 5 chi nhánh đúng theo memory `project_pos_visibility_per_branch.md` (CT/DN/HN/HCM/NMVAT), thêm PLHCM tách riêng đào tạo.

### 1.2 32 cột chuẩn của bảng lương (sheet TỔNG)

| # | Tên cột | Ghi chú |
|---|---------|---------|
| 1 | STT | |
| 2 | Họ và tên | PII |
| 3 | Chức vụ | |
| 4 | Lương cơ bản | Cố định theo HĐLĐ |
| 5 | Lương cơ bản thử việc | BLLĐ: tối thiểu 85% lương chính (NĐ 145/2020) |
| 6 | Số ngày trong tháng | (CT = số GIỜ) |
| 7-10 | Số ngày đi làm (3 sub) | Ngày công / Ngày phép / Ngày OT (merged G3:J6) |
| 11-13 | Lương theo ngày công (3 sub) | (merged K3:M6) |
| 14 | Lương tăng ca | OT |
| 15 | Lương phép năm | |
| 16 | Tổng thưởng KPIs công việc | 3P "Performance" |
| 17 | Thưởng doanh số | Liên kết Bán hàng (C1) |
| 18 | Thưởng Lễ/Tết 30/04 | Config theo dịp |
| 19 | **TỔNG LƯƠNG** | = 11 + 14 + 15 + 16 + 17 + 18 |
| 20 | BHXH DN nộp cho NLĐ | **21.5%** (đúng luật 2026) |
| 21 | BHXH NLĐ nộp | **10.5%** (đúng luật 2026) |
| 22 | Tổng BHXH | = 20 + 21 = 32% |
| 23 | Tổng tiền lương đã bao gồm BHXH | = 19 + 20 |
| 24 | Tổng lương sau BHLĐ | = 19 - 21 |
| 25 | Tạm ứng | |
| 26 | **Thực lãnh** | = 24 - 25 |
| 27 | Ký nhận | Chữ ký |
| 28-30 | Thông tin tài khoản NH | Họ tên TK / Số TK / Tên NH — PII level CAO |
| 31 | Chi nhánh | 1 trong 5 (CT/DN/HN/HCM-VAT/HCM-PL) |
| 32 | Công ty chuyển | Số tiền đã chuyển khoản |

→ **Công ty hiện đang quản lý lương bằng Excel này** = thay thế bằng module ERP.

### 1.3 PHÁT HIỆN CRITICAL

- **KHÔNG có cột TNCN** trong Excel → công ty hiện đang KHÔNG khấu trừ TNCN khi trả lương, hoặc tính riêng ngoài file → **câu hỏi #1 cho Letri**.
- **VATHCM có khung reserve 126 cột** (C34-C159) cho "BẢNG CHẤM CÔNG THÁNG 04/2026" nhưng trống → file chấm công chi tiết theo ngày × NV nằm ở file khác, hoặc chưa fill → **câu hỏi #2**.
- **Cần Thơ tính theo GIỜ** thay vì NGÀY → có NV bán thời gian → **câu hỏi #3**.

---

## 2. SO HỆ NHÂN SỰ HR HIỆN TẠI vs YÊU CẦU EXCEL

Bám audit production HR (file `c9-hr/AUDIT-PRODUCTION-HR-20260515.md` lúc 22:30): 11 entry production có / 15 entry production có thêm wiki phải bổ sung / 15 entry wiki có production chưa.

### 10 NHÓM VIỆC PHẢI LÀM (chia theo cột Excel)

| # | Nhóm việc | Cột Excel | Tình trạng hệ ERP | Mức ưu tiên |
|---|-----------|-----------|-------------------|-------------|
| **1** | **Hồ sơ NV + Tài khoản NH + Chi nhánh** | 2, 28-31 | 🟢 Có Danh sách NV + Hồ sơ — 🔴 CHƯA có ô lưu Tài khoản NH (Họ tên TK / Số TK / Tên NH) + 🔴 CHƯA gắn NV với Chi nhánh | P0 |
| **2** | **Chức vụ + bảng lương cơ bản** | 3-5 | 🟡 Có ô Chức vụ nhưng chưa link "danh mục chức vụ" master (mỗi CV có range lương cơ bản) — 🔴 CHƯA tách lương chính thức vs thử việc 85% — 🔴 CHƯA có lịch sử thay đổi lương | P0 |
| **3** | **Chấm công chi tiết 3 loại ngày** | 6-10 + chi tiết 31 ngày | 🟢 Có Bảng chấm công — 🔴 CHƯA tách 3 loại (ngày công / ngày phép / ngày OT) — 🔴 CHƯA có chấm công chi tiết 31 ngày × NV (cho NMVAT SX) — 🔴 CHƯA hỗ trợ chấm công theo GIỜ (Cần Thơ) | P0 |
| **4** | **Lương theo ngày công + 4 loại thưởng** | 11-18 | 🟡 `/admin/hr/payroll` có skeleton — 🔴 CHƯA có 5 công thức: lương ngày công / OT / phép năm / KPI / Thưởng doanh số / Thưởng Lễ Tết | P0 |
| **5** | **BHXH 10.5%/21.5% tự động** | 20-22 | 🟢 Skeleton đã có BHXH 10.5%/21.5% ĐÚNG luật 2026 (audit production xác nhận) — 🔴 CHƯA có **trang khai báo BHXH** + 🔴 CHƯA có **bảng kê BHXH theo tháng** để nộp e-BHXH | P1 |
| **6** | **Phiếu lương + Tạm ứng + Thực lãnh** | 23-26 | 🔴 CHƯA có **module Phiếu lương cá nhân** (PDF/email gửi từng NV) — 🔴 CHƯA có **module Tạm ứng** (NV xin, HR duyệt, trừ lương) — 🔴 CHƯA có logic Thực lãnh | P0 |
| **7** | **Sinh lệnh chuyển khoản ngân hàng + Ký nhận điện tử** | 27, 32 | 🔴 CHƯA có **module export lệnh chuyển khoản** (template MB/Vietcombank/BIDV/ACB...) — 🔴 CHƯA có **chữ ký điện tử** trong phiếu lương — 🔴 CHƯA có **đối soát "Công ty chuyển" với sao kê** (cần liên kết C4 Tài chính) | P1 |
| **8** | **Đa chi nhánh + rollup tổng** | 31 + 6 sheet | 🔴 CHƯA có **bảng lương theo chi nhánh** (filter theo 5 CN) — 🔴 CHƯA có **rollup tự động** lên bảng tổng công ty | P0 |
| **9** | **Thuế TNCN** | (KHÔNG có trong Excel) | 🔴 CHƯA có module — wiki v1.1 có entry "Khấu trừ TNCN" + "Quyết toán cuối năm" nhưng production chưa — câu hỏi #1 trước khi build | P1-P2 (chờ Letri) |
| **10** | **KPI 3P chi tiết (NMVAT SX 159 cột)** | bảng phụ VATHCM | ♻️ Production đã có KPI sub × 6 + OKR + Khen thưởng + Đề cử thưởng + Bảng KPI 3P (theo audit) — 🟡 cần verify khớp với cấu trúc Excel — 🔴 CHƯA có chấm công SX chi tiết theo công đoạn (đứng máy / pha / đóng gói...) — câu hỏi #2 | P2 |

---

## 3. ROADMAP 4 PHASE

| Phase | Tên | Nội dung | ETA | Phụ thuộc |
|-------|-----|---------|-----|-----------|
| **P1 — CORE** | Hồ sơ + Chấm công + Lương cơ bản | Nhóm 1+2+3 + sub-layout `/admin/hr/*` (sau khi CEO ERP duyệt ESCALATION sidebar duplicate) | Tuần 1-2 (5-7 ngày) | Phương án sidebar duyệt xong |
| **P2 — LƯƠNG ĐẦY ĐỦ** | Bảng lương + BHXH + Phiếu lương + Tạm ứng | Nhóm 4+5+6 + đa chi nhánh nhóm 8 | Tuần 3-4 (5-7 ngày) | P1 xong |
| **P3 — TÍCH HỢP** | Sinh lệnh chuyển khoản + Đối soát NH + Thưởng doanh số (link C1) | Nhóm 7 + một phần nhóm 4 (thưởng doanh số đọc từ POS) | Tuần 5-6 (4-5 ngày) | P2 xong + C4 Tài chính có module đối soát NH + C1 Bán hàng có report doanh số NV |
| **P4 — TNCN + KPI SX** | TNCN + KPI 3P SX chi tiết | Nhóm 9 + 10 (sau khi Letri trả lời câu hỏi #1 #2) | Tuần 7-8 (4-6 ngày) | Câu hỏi cho Letri được duyệt |

**Tổng ETA hệ Nhân sự hoàn chỉnh: 4-6 tuần** = đúng với roadmap wiki v1.1.

---

## 4. 🤔 6 CÂU HỎI BẮT BUỘC LETRI TRẢ LỜI (qua CEO ERP)

### Câu 1: TNCN — công ty hiện đang xử lý ra sao?
Excel KHÔNG có cột TNCN. Có 3 khả năng:
- A. **Lương trong Excel = Lương GROSS, đã trừ TNCN ngầm** trong cột "Tổng lương" → KHÔNG hợp lý vì có BHXH tách riêng nhưng TNCN không
- B. **Công ty chưa khấu trừ TNCN, NV tự khai TNCN cuối năm** → có rủi ro cơ quan thuế phạt
- C. **Tính TNCN trong file khác** (file khai thuế riêng) → chỉ trừ khi nộp hồ sơ thuế

→ Letri vui lòng chọn A / B / C để em thiết kế module TNCN cho đúng.

### Câu 2: Bảng chấm công chi tiết 31 ngày × NV (NMVAT SX)
VATHCM có khung reserve 126 cột cho bảng chấm công nhưng rỗng. Câu hỏi:
- File chấm công chi tiết SX (31 ngày × NV + sản lượng theo công đoạn) đang lưu **ở đâu**? Excel khác? Sổ tay? Apps Script POS-V4?
- Có cần bảng chấm công SX theo **công đoạn** (đứng máy / pha / đóng gói / kiểm)?
- Có chấm sản lượng KPI theo ngày × NV không?

### Câu 3: Cần Thơ tính theo GIỜ — bao nhiêu NV bán thời gian?
- Chi nhánh CT có NV chính thức + NV bán thời gian không?
- Bán thời gian lương theo giờ thì cũng đóng BHXH? Hay chỉ trả lương thuần?
- Có cần module **chấm công theo CA** (ca sáng / chiều / tối) cho NV part-time?

### Câu 4: Thưởng doanh số (cột 17) — công thức gì?
- Tự động tính dựa vào doanh số POS của NV đó (cần liên kết với hệ Bán hàng C1)? Nếu vậy: bao nhiêu % doanh số?
- Hay HR nhập tay mỗi tháng theo quyết định Letri?
- Có khác nhau giữa NV bán hàng vs NV SX vs NV admin?

### Câu 5: Sinh lệnh chuyển khoản — dùng ngân hàng nào để có template export?
- 5 chi nhánh dùng ngân hàng nào? (MB / Vietcombank / BIDV / ACB / Techcombank...?)
- Có muốn module **export file đa dạng** (mỗi ngân hàng 1 template) hay chỉ chốt 1-2 NH chính?
- Đối soát "Công ty chuyển" với **sao kê ngân hàng tự động** (qua webhook NH) hay nhập tay?

### Câu 6: Lịch sử lương + Audit log
- NV tăng/giảm lương có cần lưu **lịch sử** không? (luật: phải có để chứng minh khi tranh chấp lao động)
- Ai có quyền xem lương NV khác? (chỉ HR Manager, hay cả Sếp trực tiếp?)
- Có cần **khoá kỳ lương** (sau khi đóng kỳ thì không sửa được, nếu sai phải tạo điều chỉnh mới)?

---

## 5. 🔐 CẤM BẢO MẬT KHI XÂY MODULE LƯƠNG (10 mục)

1. ❌ KHÔNG paste **CCCD / MST cá nhân / Số TK / SĐT / Email NV** vào MD/chat/log
2. ❌ KHÔNG paste **lương cụ thể của NV** vào MD/chat — chỉ note range hoặc mask `1*.500.000`
3. ❌ KHÔNG xoá HĐLĐ — chỉ archive (Luật Kế toán lưu 5 năm)
4. ❌ KHÔNG sửa kỳ lương đã ký — tạo bảng điều chỉnh mới
5. ❌ KHÔNG cho NV xem lương người khác — RBAC `hr.salary.view.others` chỉ HR Manager
6. ❌ KHÔNG hardcode tỉ lệ BHXH/TNCN/lương tối thiểu — config theo năm trong bảng `hr_compliance_config`
7. ❌ KHÔNG gửi phiếu lương qua email/Zalo public — chỉ SSO portal nội bộ
8. ❌ KHÔNG export bảng lương ra Excel public — chỉ XLSX có password + watermark mã NV
9. ❌ KHÔNG dùng `drizzle-kit push` cho schema HR — phải migration SQL
10. ❌ KHÔNG log STK / lương cụ thể vào console/file log — chỉ log mã NV + hành động

---

## 6. ĐỀ XUẤT NGAY

**Cho CEO ERP (đêm nay)**:
1. Đọc file này + duyệt 10 nhóm việc + roadmap 4 Phase
2. Forward 6 câu hỏi cho Letri (qua kênh đời thường tiếng Việt)
3. Khi Letri trả lời → cập nhật wiki HR v1.1 → v1.2 với answers
4. Spawn C9 Phase 1 (sáng mai) BRIEF chi tiết Nhóm 1+2+3 sau khi sidebar duplicate được duyệt (em đã ESCALATION)

**Cho Letri** (qua CEO ERP, đời thường):
Em đã đọc file lương 6 chi nhánh, có 6 câu hỏi cần anh quyết trước khi xây hệ Nhân sự đầy đủ (đặc biệt câu Thuế TNCN, Cần Thơ tính theo giờ, Thưởng doanh số). Sếp em sẽ chuyển 6 câu hỏi qua đời thường.

---

— C9 NHÂN SỰ HR | 2026-05-15 23:00 | File phân tích lưu `c9-hr/PHAN-TICH-BANG-LUONG-...md`
