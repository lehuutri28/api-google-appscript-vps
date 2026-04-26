# Compliance: TT 99/2025/TT-BTC — Chế độ kế toán DN

> Ban hành: 27/10/2025 | Hiệu lực: 01/01/2026 | Thay thế: TT 200/2014

---

## 1. Tổng quan

TT 99/2025 thay thế **toàn bộ** TT 200/2014 áp dụng cho năm tài chính 2026 trở đi.

**WECHA bắt buộc tuân thủ.** KHÔNG dùng TT 200 trong code, schema, comment, document mới.

---

## 2. Bảng so sánh nhanh TT 200 vs TT 99

| TT 200/2014 (cũ) | TT 99/2025 (mới) |
|---|---|
| Bảng cân đối kế toán | **Báo cáo tình hình tài chính** |
| Báo cáo kết quả HĐKD | **Báo cáo kết quả hoạt động toàn diện** |
| Báo cáo lưu chuyển tiền tệ | (giữ tên) |
| Bản thuyết minh BCTC | Thuyết minh BCTC |
| Hệ thống TK chi tiết bắt buộc | **Tự thiết kế chi tiết** theo bản chất |
| TK 161, 611, 631 | **LOẠI BỎ** |
| - | TK 215 (TS sinh học) MỚI |
| - | TK 332 (Cổ tức phải trả) MỚI |
| - | TK 821 cấp 3 (Top-up tax BEPS) MỚI |
| Doanh thu khi xuất hoá đơn | **Doanh thu khi giao hàng** (IFRS 15) |
| - | Contract Asset / Contract Liability MỚI |

---

## 3. Mapping migration tài khoản

### TK loại bỏ
```sql
-- TK 161 Chi sự nghiệp → MIGRATE sang TK 642 (CP quản lý) hoặc 811 (CP khác)
UPDATE accounts SET active = false WHERE code = '161';

-- TK 611 Mua hàng → đã merge vào quy trình tồn kho thường (151, 152, 156)
UPDATE accounts SET active = false WHERE code = '611';

-- TK 631 Giá thành sản xuất → tính qua TK 154 (CP SXKD dở dang)
UPDATE accounts SET active = false WHERE code = '631';
```

### TK bổ sung
```sql
INSERT INTO accounts (code, name, type, level) VALUES
  ('215', 'Tài sản sinh học', 'asset', 1),
  ('332', 'Phải trả cổ tức, lợi nhuận', 'liability', 1),
  ('8213', 'Chi phí thuế TNDN tối thiểu toàn cầu', 'expense', 3);
```

---

## 4. Sample journal entries TT 99 + IFRS 15

### Trường hợp 1: Bán trà sữa POS (giao ngay)

```
Bút toán khi khách hàng nhận trà sữa (= revenue recognized):
  Nợ TK 1111 (Tiền mặt): 50,000
  Có TK 5111 (Doanh thu BH): 46,296
  Có TK 33311 (VAT 8% đầu ra): 3,704
```

### Trường hợp 2: Khoá học LMS thanh toán trước, học sau

```
Bút toán khi user thanh toán (CHƯA học):
  Nợ TK 1121 (Tiền NH): 5,000,000
  Có TK 3387 (Contract Liability - Doanh thu chưa thực hiện): 4,629,630
  Có TK 33311 (VAT 8%): 370,370

Bút toán khi user complete khoá (= revenue recognized):
  Nợ TK 3387 (Contract Liability): 4,629,630
  Có TK 5113 (Doanh thu cung cấp dịch vụ): 4,629,630
```

### Trường hợp 3: Bán máy pha chế trả góp 6 tháng

```
Bút toán khi giao máy (revenue recognized ngay):
  Nợ TK 131 (Phải thu KH): 60,000,000  
  Có TK 5112 (Doanh thu BH): 55,555,556
  Có TK 33311 (VAT 8%): 4,444,444

Mỗi tháng khách trả 10tr:
  Nợ TK 1121: 10,000,000
  Có TK 131: 10,000,000

Lãi suất implicit (nếu có):
  Nợ TK 131: X
  Có TK 515 (Doanh thu HĐ tài chính): X
```

### Trường hợp 4: Royalty franchise

```
Cuối tháng franchise báo cáo doanh thu 200tr:
Bút toán bên VUA AN TOÀN:
  Nợ TK 131-FRANCHISE-001: 10,800,000  (5% royalty + 8% VAT)
  Có TK 5113 (DT cung cấp DV - royalty): 10,000,000
  Có TK 33311 (VAT): 800,000
```

### Trường hợp 5: Hoàn tiền do refund

```
Nợ TK 5212 (Hàng bán bị trả lại): 46,296
Nợ TK 33311 (VAT giảm): 3,704
  Có TK 1111: 50,000
```

---

## 5. Báo cáo tình hình tài chính (sample)

```
BÁO CÁO TÌNH HÌNH TÀI CHÍNH
CÔNG TY TNHH VUA AN TOÀN
Tại ngày 31/12/2026
                                           Đơn vị: VND

A. TÀI SẢN
  I. Tài sản ngắn hạn                      X
     1. Tiền và tương đương tiền           ...
     2. Các khoản phải thu ngắn hạn        ...
     3. Hàng tồn kho                       ...
     4. Tài sản hợp đồng (MỚI TT 99)       ...
     5. Tài sản ngắn hạn khác              ...
  
  II. Tài sản dài hạn                      Y
     1. Phải thu dài hạn                   ...
     2. TSCĐ hữu hình                      ...
     3. TSCĐ vô hình                       ...
     4. Tài sản sinh học (MỚI TT 99)       ...
     5. Đầu tư tài chính dài hạn           ...
     6. Tài sản thuế thu nhập hoãn lại     ...

  TỔNG CỘNG TÀI SẢN                       X+Y

B. NỢ PHẢI TRẢ
  I. Nợ ngắn hạn                           A
     1. Phải trả người bán ngắn hạn        ...
     2. Người mua trả tiền trước           ...
     3. Nợ phải trả hợp đồng (MỚI TT 99)   ...
     4. Phải trả cổ tức (MỚI TT 99)        ...
     5. Thuế và các khoản phải nộp NN      ...
     6. Phải trả khác                      ...
  
  II. Nợ dài hạn                           B

C. VỐN CHỦ SỞ HỮU                          C
  1. Vốn góp của chủ sở hữu                ...
  2. Lợi nhuận chưa phân phối              ...
  3. Quỹ dự phòng                          ...

  TỔNG CỘNG NGUỒN VỐN                     A+B+C

(A+B+C = X+Y phải bằng nhau)
```

---

## 6. Báo cáo kết quả hoạt động TOÀN DIỆN (mới)

Khác TT 200 ở chỗ TT 99 yêu cầu **comprehensive income** (thu nhập toàn diện), tức bao gồm:
- Lợi nhuận / lỗ thông thường
- + OCI (Other Comprehensive Income): chênh lệch tỷ giá, đánh giá lại tài sản, ...

```
BÁO CÁO KẾT QUẢ HOẠT ĐỘNG TOÀN DIỆN
                                  Năm 2026          Năm 2025
1. Doanh thu thuần              ...               ...
2. Giá vốn                      (...)             (...)
3. Lợi nhuận gộp                ...               ...
4. CP bán hàng                  (...)             (...)
5. CP quản lý DN                (...)             (...)
6. Lợi nhuận thuần từ HĐKD      ...               ...
7. DT/CP tài chính              ...               ...
8. Lợi nhuận khác               ...               ...
9. Lợi nhuận trước thuế         ...               ...
10. CP thuế TNDN                (...)             (...)
11. CP thuế TNDN tối thiểu (MỚI)(...)             (...)
12. LỢI NHUẬN SAU THUẾ          ...               ...

13. THU NHẬP TOÀN DIỆN KHÁC (OCI):
    - Chênh lệch tỷ giá          ...               ...
    - Đánh giá lại TS            ...               ...

14. TỔNG THU NHẬP TOÀN DIỆN     ...               ...
```

---

## 7. Thuế tối thiểu toàn cầu (BEPS Pillar 2)

Áp dụng cho DN có doanh thu hợp nhất > **750M EUR** trong 3/4 năm gần nhất.

WECHA hiện tại CHƯA đạt ngưỡng. Tuy nhiên:
- Schema database đã ready (`tax_adjustments` table, TK 8213)
- Khi đạt ngưỡng → activate logic tính top-up tax

**Logic top-up tax:**
- Effective Tax Rate (ETR) = Tax / Profit
- Nếu ETR < 15% → phải nộp top-up tax = (15% - ETR) × Profit

---

## 8. Audit retention (TT 99 Điều 41)

| Loại | Retention | WECHA action |
|---|---|---|
| Sổ kế toán chi tiết | 10 năm | DB partition + R2 archive |
| Sổ kế toán tổng hợp | 10 năm | Same |
| Báo cáo tài chính | **Vĩnh viễn** | R2 cold storage forever |
| Chứng từ kế toán | 10 năm | R2 archive |
| Hoá đơn | 10 năm | MISA + R2 backup |
| Bảng kê khai thuế | 10 năm | R2 archive |

---

## 9. Hệ thống TK đề xuất cho WECHA

```
LOẠI 1: TÀI SẢN
  111 Tiền mặt
    1111 Tiền VND
    1112 Ngoại tệ
  112 Tiền gửi NH
    1121 VND
  131 Phải thu KH
  152 Nguyên liệu vật liệu
  155 Thành phẩm
  156 Hàng hoá
  211 TSCĐ hữu hình
    2111 Máy móc thiết bị
  213 TSCĐ vô hình
    2131 Phần mềm
    2132 Thương hiệu

LOẠI 3: NỢ PHẢI TRẢ
  331 Phải trả NCC
  333 Thuế phải nộp NN
    33311 Thuế GTGT đầu ra
    33312 Thuế GTGT NK
    3334 Thuế TNDN
    3335 Thuế TNCN
  3387 Doanh thu chưa thực hiện (Contract Liability) ⭐ Tích cực dùng
  
LOẠI 4: VỐN CHỦ SỞ HỮU
  411 Vốn góp
  421 LN chưa phân phối

LOẠI 5: DOANH THU
  5111 Doanh thu BH (sản phẩm SX)
  5112 Doanh thu BH (hàng hoá)
  5113 Doanh thu cung cấp dịch vụ (LMS, royalty, bảo trì)
  515 Doanh thu HĐ tài chính

LOẠI 6: CHI PHÍ
  621 CP NVL trực tiếp
  622 CP nhân công trực tiếp
  627 CP SX chung
  632 Giá vốn hàng bán
  641 CP bán hàng
  642 CP quản lý DN

LOẠI 8: CHI PHÍ KHÁC
  811 CP khác
  821 CP thuế TNDN
    8211 Hiện hành
    8212 Hoãn lại
    8213 Top-up tax (BEPS) ⭐ MỚI
```

---

## 10. Action items cho WECHA ERP

- [x] Update Rule 15 (Compliance VN) referencing TT 99
- [x] Update Skill accounting-tt99
- [ ] Migrate chart of accounts từ TT 200 → TT 99
- [ ] Update report templates (Bảng cân đối → Báo cáo tình hình tài chính)
- [ ] Implement contract_asset / contract_liability columns
- [ ] Implement revenue_recognized_at logic theo IFRS 15
- [ ] Verify MISA support TT 99
- [ ] Đào tạo team kế toán + dev about TT 99
- [ ] Test end-to-end năm tài chính 2026

---

## Tham khảo
- TT 99/2025/TT-BTC - Bộ Tài chính
- IFRS 15: Revenue from Contracts with Customers
- OECD BEPS Pillar 2 Model Rules
