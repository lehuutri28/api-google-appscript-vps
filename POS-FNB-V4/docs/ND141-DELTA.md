# ND141-DELTA.md — So sánh NĐ 68 vs NĐ 141 + 5 nhóm ngành TT 40

> **Mục đích**: Source of truth pháp luật cho Sprint 2 (Tax Engine) — anh Trí review trước khi code.
> **Ngày soạn**: 2026-05-01 | **Worker**: Sonnet (WebSearch + WebFetch)
> **⚠️ Anh Letri PHẢI verify với kế toán thuế trước khi deploy production** — em chỉ tham mưu data mẫu.

---

## 1. Nghị định 141/2026/NĐ-CP — Tóm tắt thay đổi

| Hạng mục | NĐ 68/2026 (cũ) | **NĐ 141/2026 (mới)** | Tác động |
|---|---|---|---|
| Ban hành | đầu 2026 | **29/4/2026** | |
| Hiệu lực | đã có hiệu lực | **1/1/2026 (hồi tố)** | Áp ngay cho năm 2026 |
| Ngưỡng miễn thuế | 500 triệu/năm | **1 tỷ/năm** | ↑ **2x** |
| Ngưỡng HĐĐT bắt buộc | 1 tỷ | **1 tỷ** (giữ) | Không đổi |
| Ngưỡng quản lý như DN | 3 tỷ | **3 tỷ** (giữ) | Không đổi |

### Điều khoản sửa đổi cụ thể

NĐ 141 **chỉ thay cụm từ "500 triệu đồng" → "01 tỷ đồng"** trong các điều của NĐ 68:
- Điều 3 (Thuế GTGT)
- Điều 4 (Thuế TNCN)
- Khoản 1 Điều 8
- Điều 9, Điều 10
- Khoản 3 Điều 11
- Khoản 1, 2 Điều 12
- Khoản 4 Điều 17
- Khoản 3 Điều 18

Ngoài ngưỡng, NĐ 141 còn **bổ sung**: doanh nghiệp/tổ chức có DT ≤ 1 tỷ/năm cũng được miễn thuế TNDN (mở rộng phạm vi).

### Đối tượng & quy mô

- ~**2.56 triệu** hộ kinh doanh + cá nhân kinh doanh có DT < 1 tỷ → được miễn thuế từ 1/1/2026
- Hộ DT > 1 tỷ vẫn phải dùng **HĐĐT có mã hoặc HĐĐT từ máy tính tiền** kết nối cơ quan thuế

---

## 2. Cập nhật `apipos_tax_thresholds` (4 mốc cảnh báo)

### Cũ (NĐ 68) — code hiện tại trong KhoiTao.gs

| Mốc | Min | Max | Tên | Màu |
|---|---|---|---|---|
| 1 | 0 | **500.000.000** | Vùng An Toàn | green |
| 2 | 500.000.000 | 1.000.000.000 | Vùng Linh Hoạt | yellow |
| 3 | 1.000.000.000 | 3.000.000.000 | Vùng Cảnh Báo | orange |
| 4 | 3.000.000.000 | ∞ | Vùng Nguy Hiểm | red |

### Mới (NĐ 141) — Letri chốt 2026-05-01 ⭐ CHÍNH THỨC

```javascript
const MOC_CANH_BAO_v141 = [
  // [moc_id, nguong_min, nguong_max, ten, mau, icon, mo_ta, ke_khai, ke_khai_chu_ky, hddt, so_sach, phat, is_active]
  [1, 0, 999999999, 'Vùng An Toàn', 'green', '✅',
    'DT năm < 1 tỷ: Miễn GTGT + TNCN. Chỉ thông báo doanh thu năm cho cơ quan thuế.',
    'Báo cáo năm', 'nam', 'KHÔNG', 'KHÔNG',
    'Phạt 2-5tr nếu không thông báo doanh thu', true],

  [2, 1000000000, 3000000000, 'Vùng Linh Hoạt', 'yellow', '⚠️',
    'DT 1-3 tỷ: Đóng GTGT 3% (toàn bộ DT) + TNCN 1.5% (phần vượt 1 tỷ). Bắt buộc HĐĐT từ máy tính tiền.',
    'Theo Quý', 'quy', 'BẮT BUỘC', 'Tùy chọn',
    'Phạt 10-20tr nếu không HĐĐT', true],

  [3, 3000000001, 50000000000, 'Vùng Cảnh Báo', 'orange', '🚨',
    'DT 3-50 tỷ: Bắt buộc kê khai theo lợi nhuận. Cần sổ sách kế toán đầy đủ. Cân nhắc chuyển lên Doanh nghiệp.',
    'Theo Quý', 'quy', 'BẮT BUỘC', 'BẮT BUỘC',
    'Phạt 10-30tr + truy thu', true],

  [4, 50000000001, 999999999999, 'Vùng Nguy Hiểm', 'red', '🔴',
    'DT > 50 tỷ: Tạm nộp TNCN theo tháng (thay vì quý). Nên chuyển lên Doanh nghiệp ngay.',
    'Theo Tháng', 'thang', 'BẮT BUỘC', 'BẮT BUỘC',
    'Phạt theo NĐ 125, có thể bị thanh tra', true]
];
```

### Bảng diễn giải (cho dễ đọc)

| Mốc | Khoảng DT/năm | Tên | Màu | Thuế | HĐĐT | Sổ sách | Kê khai |
|---|---|---|---|---|---|---|---|
| 1 | 0 — <1 tỷ | An Toàn | 🟢 green | **MIỄN HOÀN TOÀN** | KHÔNG | KHÔNG | Báo cáo năm |
| 2 | 1 tỷ — 3 tỷ | Linh Hoạt | 🟡 yellow | GTGT 3% (toàn bộ) + TNCN 1.5% (phần vượt 1 tỷ) | BẮT BUỘC máy tính tiền | Tùy chọn | Theo Quý |
| 3 | 3 tỷ — 50 tỷ | Cảnh Báo | 🟠 orange | Kê khai theo **Lợi nhuận** (Cách 2) | BẮT BUỘC | BẮT BUỘC | Theo Quý |
| 4 | > 50 tỷ | Nguy Hiểm | 🔴 red | Tạm nộp TNCN theo **THÁNG** | BẮT BUỘC | BẮT BUỘC | Theo Tháng |

### Điểm quan trọng cần lưu ý khi code

1. **Mốc 3 mở rộng tới 50 tỷ** (không phải đến vô cực như em viết trước). Trên 50 tỷ là Mốc 4.
2. **Mốc 4 dùng cận trên hữu hạn** `999999999999` (~1000 tỷ) — quá ngưỡng này thực tế là DN lớn, không còn HKD nữa.
3. **Min/max liên tiếp cẩn thận**: Mốc 2 max = 3.000.000.000, Mốc 3 min = 3.000.000.001 → DT = 3 tỷ tròn vẫn ở Mốc 2 (Linh Hoạt). DT = 3.000.000.001đ mới sang Mốc 3.
4. **Biên Mốc 1**: max = 999.999.999 (< 1 tỷ). DT = 1 tỷ tròn → Mốc 2 (phải đóng thuế).
5. **Cách tính thuế Mốc 2**:
   - GTGT = DT × 3% (tính từ ĐỒNG ĐẦU TIÊN, không trừ ngưỡng)
   - TNCN = (DT - 1.000.000.000) × 1.5% (chỉ phần VƯỢT 1 tỷ)
   - Ví dụ DT 1.5 tỷ: GTGT = 45tr, TNCN = 7.5tr, tổng 52.5tr

---

## 3. Cập nhật `apipos_tax_config` (4 mốc — Letri chốt)

| Key | Giá trị cũ (NĐ 68) | **Giá trị mới (NĐ 141)** |
|---|---|---|
| `MOC_1` | 500.000.000 | **999.999.999** (< 1 tỷ = An Toàn) ⬆ |
| `MOC_2` | 1.000.000.000 | **3.000.000.000** (1-3 tỷ = Linh Hoạt) |
| `MOC_3` | 3.000.000.000 | **50.000.000.000** (3-50 tỷ = Cảnh Báo) ⬆ MỞ RỘNG |
| `MOC_4` | (chưa có) | **999.999.999.999** (>50 tỷ = Nguy Hiểm) MỚI |
| `VAT_RATE` | 0.03 | 0.03 (Nhóm III F&B, không đổi) |
| `TNCN_PCT_REV` | 0.015 | 0.015 (Nhóm III F&B, không đổi) |
| `TNCN_PCT_PROFIT` | 0.20 | 0.20 (không đổi) |

→ **Migration script** Sprint 2 phải UPDATE `apipos_tax_config WHERE key='MOC_1' SET value=1000000000`.

---

## 4. 5 nhóm ngành TT 40/2021/TT-BTC (đã xác minh)

> **Đây là phần quan trọng nhất** — wizard onboarding bước 3 cho khách chọn ngành để seed cảnh báo thuế đúng.

### Bảng tỷ lệ chính thức (verified từ thuvienphapluat.vn)

| Nhóm | Tên ngành | Mã ngành | VAT | TNCN | Tổng | Ví dụ ngành nghề |
|---|---|---|---|---|---|---|
| **I** | Phân phối, cung cấp hàng hoá | 45, 46, 47 | **1%** | **0.5%** | 1.5% | Tạp hoá, quần áo, mỹ phẩm, điện tử, nội thất, thực phẩm bán lẻ |
| **II** | Dịch vụ, xây dựng KHÔNG bao thầu nguyên vật liệu | 55, 68-82, 85-96 | **5%** | **2%** | 7% | Khách sạn, homestay, spa, **đào tạo**, quảng cáo, tư vấn |
| **III** ⭐ | Sản xuất, vận tải, **dịch vụ có gắn hàng hoá**, xây dựng có bao thầu nguyên vật liệu | 10-33, 41-43, 49-50, **56** | **3%** | **1.5%** | 4.5% | **Nhà hàng, quán cafe, trà sữa, quán ăn (mã 56)**, vận chuyển, sản xuất nội thất |
| **IV** | Hoạt động kinh doanh khác | 64-66, 92 | **2%** | **1%** | 3% | Hoạt động tài chính cá nhân, sổ xố, cá cược |
| **V** | Cho thuê tài sản | 68 (chuyên biệt) | **5%** | **5%** | 10% | Cho thuê nhà, mặt bằng, thiết bị |

### F&B Wecha = NHÓM III ⭐

- Mã ngành **56** (Dịch vụ ăn uống) thuộc Nhóm III "Sản xuất + vận tải + ăn uống"
- VAT **3%** + TNCN **1.5%** = tổng **4.5%**
- Ví dụ: cafe DT 1.5 tỷ/năm → VAT 45tr + TNCN 15tr = 60tr/năm
- ⚠️ Có nguồn (luatnguyen.vn) ghi sai F&B thuộc Nhóm II (5% + 2%) — **KHÔNG tin** nguồn này, dùng phụ lục I TT 40 chính thức

### Lưu ý hỗn hợp ngành

Hộ KD có thể bán nhiều thứ thuộc nhiều nhóm:
- Quán cafe (Nhóm III) bán thêm voucher học pha chế (Nhóm II) → tách doanh thu, áp tỷ lệ riêng
- Quán cafe + cho thuê 1 phòng làm event (Nhóm V) → tách

→ Sprint 2 endpoint `POST /v1/tax/multi-industry` xử case này.

---

## 5. Logic tính thuế Sprint 2 (theo NĐ 141 + TT 40)

### Quy tắc chung (cho 1 nhóm ngành đơn)

```
DT_year = doanh thu năm
Group = nhóm ngành (I/II/III/IV/V)
VAT_RATE = bảng trên theo Group
TNCN_PCT_REV = bảng trên theo Group
MOC_1 = 1.000.000.000 (NĐ 141)
MOC_3 = 3.000.000.000

NẾU DT_year ≤ MOC_1:
  → MIỄN THUẾ HOÀN TOÀN (cả VAT + TNCN)
  → Chỉ báo cáo doanh thu năm

NẾU DT_year > MOC_1:
  VAT = DT_year × VAT_RATE  (tính từ đồng đầu tiên, KHÔNG trừ ngưỡng)
  TNCN = (DT_year - MOC_1) × TNCN_PCT_REV  (chỉ tính phần VƯỢT 1 tỷ — Cách 1)
  Tổng = VAT + TNCN

NẾU DT_year > MOC_3:
  → Bắt buộc kê khai theo LỢI NHUẬN (Cách 2)
  → TNCN = Lợi nhuận × 20%
  → Phải có sổ sách kế toán đầy đủ
```

### Cách 1 vs Cách 2 (recommend method)

| | Cách 1 — % Doanh thu | Cách 2 — % Lợi nhuận |
|---|---|---|
| Áp dụng | DT 1tỷ-3tỷ | DT > 3tỷ bắt buộc |
| Công thức | (DT - 1tỷ) × 1.5% | LN × 20% |
| Sổ sách | KHÔNG bắt buộc | BẮT BUỘC |
| Khi nào lợi | DT vừa qua ngưỡng, biên LN cao | Biên LN thấp (<7.5%), DT lớn |

→ Endpoint `/v1/tax/recommend-method` so sánh số tiền 2 cách rồi chọn cách thấp hơn.

### 14 case test bắt buộc Sprint 2 (cập nhật biên mốc Letri chốt)

| # | DT/năm | Nhóm | Mốc | Expect | Lý do |
|---|---|---|---|---|---|
| 1 | 999.999.999 | III | 1 An Toàn | Miễn thuế | Sát biên < 1 tỷ |
| 2 | 1.000.000.000 | III | 2 Linh Hoạt | GTGT 30tr + TNCN 0 | Đúng 1 tỷ tròn → Mốc 2 |
| 3 | 1.500.000.000 | III | 2 | GTGT 45tr + TNCN 7.5tr | Mức trung bình |
| 4 | 3.000.000.000 | III | 2 | GTGT 90tr + TNCN 30tr | Đúng 3 tỷ tròn → vẫn Mốc 2 |
| 5 | 3.000.000.001 | III | 3 Cảnh Báo | Bắt buộc Cách 2 (LN) | Vượt 3 tỷ → Mốc 3 |
| 6 | 25.000.000.000 | III | 3 | Cách 2 LN, sổ sách BB | Giữa Mốc 3 |
| 7 | 50.000.000.000 | III | 3 | Cách 2 LN | Sát biên 50 tỷ → vẫn Mốc 3 |
| 8 | 50.000.000.001 | III | 4 Nguy Hiểm | Tạm nộp THÁNG | Vượt 50 tỷ → Mốc 4 |
| 9 | 1.500.000.000 | I | 2 | GTGT 15tr + TNCN 2.5tr | Phân phối, tỷ lệ thấp |
| 10 | 1.500.000.000 | II | 2 | GTGT 75tr + TNCN 10tr | Dịch vụ, tỷ lệ cao |
| 11 | 1.500.000.000 | V | 2 | GTGT 75tr + TNCN 25tr | Cho thuê, tổng 10% |
| 12 | Hỗn hợp III=1.2tỷ + II=400tr | III+II | 2 | Tách: III GTGT 36tr+TNCN 3tr, II GTGT 20tr+TNCN 8tr | Multi-industry |
| 13 | 0 | III | 1 | Tất cả 0 | Chưa hoạt động |
| 14 | -1.000.000 | bất kỳ | error | Throw "DT không thể âm" | Validation |

---

## 6. Hồ sơ pháp lý phải nộp theo Mốc

| Mốc | Báo cáo | Chu kỳ | HĐĐT | Sổ sách | Phạt |
|---|---|---|---|---|---|
| 1 (≤1tỷ) | Báo cáo DT năm | NĂM | KHÔNG | KHÔNG | 2-5tr nếu không nộp |
| 2 (1tỷ-3tỷ) | Tờ khai thuế | QUÝ | **BẮT BUỘC HĐĐT từ máy tính tiền** | Bắt buộc nếu chọn Cách 2 | 10-20tr không lập HĐĐT, 2-25tr chậm tờ khai |
| 3 (>3tỷ) | Tờ khai thuế | THÁNG | BẮT BUỘC | BẮT BUỘC đầy đủ chuẩn KT | 10-30tr vi phạm sổ sách, 1-3 lần thuế nếu chi phí ảo |

---

## 7. Câu hỏi cần Letri verify với kế toán thuế

1. **NĐ 141 hồi tố 1/1/2026** → khách đã nộp thuế Q1/2026 theo NĐ 68 (ngưỡng 500tr) → có được hoàn lại không?
2. **3 mốc hay 4 mốc cảnh báo?** (Phương án A/B/C ở mục 2)
3. **Cảnh báo sớm**: app cảnh báo khi DT đạt **80% ngưỡng** (800tr/năm hoặc 2.4tỷ) hay 100%?
4. **Khách kinh doanh hỗn hợp**: lúc onboarding wizard, cho chọn 1 ngành chính + nhiều ngành phụ, hay chọn checkbox nhiều ngành?
5. **Mã ngành VSIC chi tiết**: app có cần dropdown mã ngành 4 chữ số (5610 nhà hàng / 5630 quán cafe) hay chỉ cần 5 nhóm thô?

---

## 8. Nguồn

- [Nghị định 141/2026/NĐ-CP toàn văn](https://thuvienphapluat.vn/hoi-dap-phap-luat/toan-van-nghi-dinh-1412026ndcp-sua-doi-bo-sung-nghi-dinh-68-ve-thue-ho-kinh-doanh-ca-nhan-kinh-doan-138087154.html)
- [Báo Chính phủ — NĐ 141 quy định mới](https://xaydungchinhsach.chinhphu.vn/nghi-dinh-so-141-2026-nd-cp-quy-dinh-moi-ve-chinh-sach-thue-doi-voi-ho-kinh-doanh-doanh-nghiep-119260430091642895.htm)
- [Cục Thuế hướng dẫn triển khai NĐ 141](https://baochinhphu.vn/cuc-thue-can-trien-khai-ngay-quy-dinh-nang-mien-thue-quy-mo-lon-tu-nam-2026-102260429201354166.htm)
- [Thông tư 40/2021/TT-BTC toàn văn](https://thuvienphapluat.vn/van-ban/Thue-Phi-Le-Phi/Thong-tu-40-2021-TT-BTC-huong-dan-thue-gia-tri-gia-tang-thue-thu-nhap-ca-nhan-477635.aspx)
- [Phụ lục I TT 40 — bảng tỷ lệ ngành (PDF)](https://gonnapass.com/wp-content/uploads/2021/08/PH%E1%BB%A4-L%E1%BB%A4C-I-Thong-tu-40-2021-TT-BTC.pdf)
- [Haravan — Cách tính thuế 5 nhóm hộ KD](https://www.haravan.com/blogs/thue-cho-ho-kinh-doanh/cach-tinh-thue-gtgt-va-tncn-cho-4-nhom-ho-kinh-doanh-theo-nghi-dinh-68)
