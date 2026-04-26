# Compliance: TT 200/2014/TT-BTC — Chế độ kế toán DN (LEGACY)

> Ban hành: 22/12/2014 | Hiệu lực: 01/01/2015 | **Hết hiệu lực: 31/12/2025**
> **THAY THẾ BỞI: TT 99/2025/TT-BTC** từ 01/01/2026

---

## ⚠️ TRẠNG THÁI HIỆN TẠI (04/2026)

🔴 **TT 200 đã HẾT HIỆU LỰC** từ 01/01/2026.

**Mục đích của file này:**
- Tham khảo cho **dữ liệu legacy** (BCTC năm 2025 trở về trước)
- Hỗ trợ **migration** từ TT 200 → TT 99
- Audit lịch sử (sổ sách, hoá đơn, BCTC trước 2026)

**TUYỆT ĐỐI KHÔNG dùng TT 200 cho:**
- Năm tài chính 2026 trở đi
- Code mới, schema mới, document mới
- Quyết định kế toán hiện tại

---

## 1. Đối tượng áp dụng (lúc còn hiệu lực)

TT 200 áp dụng cho **mọi DN** thuộc mọi lĩnh vực, mọi thành phần kinh tế (trừ DN siêu nhỏ có chế độ riêng).

### Khác biệt với TT 133
- TT 200: áp dụng được cho **MỌI DN** (kể cả SME nếu DN tự nguyện)
- TT 133: chỉ cho **SME** (tự chọn TT 133 hoặc TT 200)

### WECHA position trong giai đoạn TT 200
- CÔNG TY TNHH VUA AN TOÀN có thể đã dùng TT 200 hoặc TT 133 trong giai đoạn 2015-2025
- Cần check sổ sách + thông báo cơ quan thuế để xác định
- Từ 01/01/2026: **bắt buộc** chuyển sang TT 99 (nếu trước đó dùng TT 200)

---

## 2. Hệ thống tài khoản TT 200

### Số lượng: ~76 TK cấp 1 (nhiều nhất trong 3 chế độ)

### Hệ thống TK chi tiết

```
LOẠI 1: TÀI SẢN NGẮN HẠN
  111 Tiền mặt
    1111 Tiền VND
    1112 Ngoại tệ
    1113 Vàng tiền tệ                    ⚠️ Có ở TT 200, KHÔNG có ở TT 133
  112 Tiền gửi ngân hàng
    1121 VND
    1122 Ngoại tệ
    1123 Vàng tiền tệ                    ⚠️ Có ở TT 200, KHÔNG có ở TT 133
  113 Tiền đang chuyển
    1131 VND
    1132 Ngoại tệ
  121 Chứng khoán kinh doanh
  128 Đầu tư nắm giữ đến ngày đáo hạn
  131 Phải thu khách hàng
  133 Thuế GTGT được khấu trừ
    1331 GTGT đầu vào của HHDV
    1332 GTGT đầu vào của TSCĐ
  136 Phải thu nội bộ
    1361 Vốn KD ở đơn vị trực thuộc
    1362 Phải thu nội bộ về chênh lệch tỷ giá
    1363 Phải thu nội bộ về CP đi vay đủ điều kiện
    1368 Phải thu nội bộ khác
  138 Phải thu khác
    1381 Tài sản thiếu chờ xử lý
    1385 Phải thu về cổ phần hoá          ⚠️ Có ở TT 200, KHÔNG có ở TT 133
    1388 Phải thu khác
  141 Tạm ứng
  151 Hàng mua đang đi đường
  152 Nguyên liệu, vật liệu
  153 Công cụ, dụng cụ
  154 Chi phí SXKD dở dang
  155 Thành phẩm
  156 Hàng hoá
    1561 Giá mua hàng hoá
    1562 Chi phí thu mua hàng hoá
    1567 Hàng hoá BĐS
  157 Hàng gửi đi bán
  158 Hàng hoá kho bảo thuế              ⚠️ Có ở TT 200, KHÔNG có ở TT 133
  161 Chi sự nghiệp                      ⚠️ Có ở TT 200, BỎ ở TT 99
    1611 Chi sự nghiệp năm trước
    1612 Chi sự nghiệp năm nay
  171 Giao dịch mua bán lại trái phiếu CP

LOẠI 2: TÀI SẢN DÀI HẠN
  211 TSCĐ hữu hình
    2111 Nhà cửa, vật kiến trúc
    2112 Máy móc, thiết bị
    2113 Phương tiện vận tải, truyền dẫn
    2114 Thiết bị, dụng cụ quản lý
    2115 Cây lâu năm, súc vật làm việc và cho sản phẩm
    2118 TSCĐ khác
  212 TSCĐ thuê tài chính
  213 TSCĐ vô hình
    2131 Quyền sử dụng đất
    2132 Quyền phát hành
    2133 Bản quyền, bằng sáng chế
    2134 Nhãn hiệu, tên thương mại
    2135 Chương trình phần mềm
    2136 Giấy phép và giấy phép nhượng quyền
    2138 TSCĐ vô hình khác
  214 Hao mòn TSCĐ
    2141 Hao mòn TSCĐ hữu hình
    2142 Hao mòn TSCĐ thuê tài chính
    2143 Hao mòn TSCĐ vô hình
    2147 Hao mòn BĐS đầu tư
  217 Bất động sản đầu tư
  221 Đầu tư vào công ty con
  222 Đầu tư vào công ty liên doanh, liên kết
  228 Đầu tư khác
    2281 Đầu tư góp vốn vào đơn vị khác
    2288 Đầu tư khác
  229 Dự phòng tổn thất tài sản
    2291 DP giảm giá chứng khoán KD
    2292 DP tổn thất đầu tư vào đơn vị khác
    2293 DP phải thu khó đòi
    2294 DP giảm giá hàng tồn kho
  241 Xây dựng cơ bản dở dang
    2411 Mua sắm TSCĐ
    2412 XDCB
    2413 Sửa chữa lớn TSCĐ
  242 Chi phí trả trước
  243 Tài sản thuế thu nhập hoãn lại
  244 Cầm cố, thế chấp, ký quỹ, ký cược  ⚠️ Có ở TT 200, KHÔNG có ở TT 133 (dùng 1386)

LOẠI 3: NỢ PHẢI TRẢ
  331 Phải trả người bán
  333 Thuế và các khoản phải nộp NN
    3331 Thuế GTGT phải nộp
      33311 GTGT đầu ra
      33312 GTGT NK
    3332 Thuế tiêu thụ đặc biệt
    3333 Thuế xuất nhập khẩu
    3334 Thuế TNDN
    3335 Thuế TNCN
    3336 Thuế tài nguyên
    3337 Thuế nhà đất, tiền thuê đất
    3338 Thuế bảo vệ môi trường + thuế khác
    3339 Phí, lệ phí + phải nộp khác
  334 Phải trả người lao động
    3341 Phải trả công nhân viên
    3348 Phải trả người lao động khác
  335 Chi phí phải trả
  336 Phải trả nội bộ
    3361 Phải trả nội bộ về vốn KD
    3362 Phải trả nội bộ về chênh lệch tỷ giá
    3363 Phải trả nội bộ về CP đi vay
    3368 Phải trả nội bộ khác
  337 Thanh toán theo tiến độ KH HĐ XD
  338 Phải trả, phải nộp khác
    3381 Tài sản thừa chờ xử lý
    3382 Kinh phí công đoàn
    3383 BHXH
    3384 BHYT
    3385 Phải trả về cổ phần hoá          ⚠️ Khác TT 133 (3385 là BHTN)
    3386 BHTN                              ⚠️ Khác TT 133 (3386 là nhận ký quỹ)
    3387 Doanh thu chưa thực hiện
    3388 Phải trả khác
  341 Vay và nợ thuê tài chính
    3411 Các khoản đi vay
    3412 Nợ thuê tài chính
  343 Trái phiếu phát hành
    3431 Trái phiếu thường
    3432 Trái phiếu chuyển đổi
  344 Nhận ký quỹ, ký cược dài hạn       ⚠️ Có ở TT 200, KHÔNG có ở TT 133 (dùng 3386)
  347 Thuế TNDN hoãn lại phải trả
  352 Dự phòng phải trả
    3521 DP bảo hành sản phẩm hàng hoá
    3522 DP bảo hành công trình XD
    3523 DP tái cơ cấu DN
    3524 DP phải trả khác
  353 Quỹ khen thưởng phúc lợi
    3531 Quỹ khen thưởng
    3532 Quỹ phúc lợi
    3533 Quỹ phúc lợi đã hình thành TSCĐ
    3534 Quỹ thưởng ban quản lý điều hành
  356 Quỹ phát triển khoa học công nghệ
  357 Quỹ bình ổn giá

LOẠI 4: VỐN CHỦ SỞ HỮU
  411 Vốn đầu tư của chủ sở hữu
    4111 Vốn góp của CSH
      41111 Cổ phiếu phổ thông có quyền biểu quyết
      41112 Cổ phiếu ưu đãi
    4112 Thặng dư vốn cổ phần
    4113 Quyền chọn chuyển đổi trái phiếu
    4118 Vốn khác
  412 Chênh lệch đánh giá lại tài sản
  413 Chênh lệch tỷ giá hối đoái
  414 Quỹ đầu tư phát triển
  417 Quỹ hỗ trợ sắp xếp DN
  418 Các quỹ khác thuộc vốn CSH
  419 Cổ phiếu quỹ
  421 LN sau thuế chưa phân phối
    4211 LN chưa phân phối năm trước
    4212 LN chưa phân phối năm nay
  441 Nguồn vốn đầu tư XDCB
  461 Nguồn kinh phí sự nghiệp           ⚠️ Có ở TT 200, BỎ ở TT 99
    4611 Nguồn KP sự nghiệp năm trước
    4612 Nguồn KP sự nghiệp năm nay
  466 Nguồn KP đã hình thành TSCĐ        ⚠️ Có ở TT 200, BỎ ở TT 99

LOẠI 5: DOANH THU
  511 Doanh thu bán hàng và CCDV
    5111 Doanh thu bán hàng hoá
    5112 Doanh thu bán thành phẩm
    5113 Doanh thu cung cấp dịch vụ
    5114 Doanh thu trợ cấp, trợ giá
    5117 Doanh thu KD BĐS đầu tư
    5118 Doanh thu khác
  515 Doanh thu hoạt động tài chính
  521 Các khoản giảm trừ doanh thu
    5211 Chiết khấu thương mại
    5212 Hàng bán bị trả lại
    5213 Giảm giá hàng bán

LOẠI 6: CHI PHÍ SẢN XUẤT KINH DOANH
  611 Mua hàng                            ⚠️ Có ở TT 200, BỎ ở TT 99
    6111 Mua nguyên liệu vật liệu
    6112 Mua hàng hoá
  621 Chi phí NVL trực tiếp
  622 Chi phí nhân công trực tiếp
  623 Chi phí sử dụng máy thi công
    6231 Chi phí nhân công
    6232 Chi phí vật liệu
    6233 Chi phí dụng cụ SX
    6234 Chi phí khấu hao máy thi công
    6237 Chi phí dịch vụ mua ngoài
    6238 Chi phí bằng tiền khác
  627 Chi phí sản xuất chung
    6271 Chi phí nhân viên phân xưởng
    6272 Chi phí vật liệu
    6273 Chi phí dụng cụ SX
    6274 Chi phí khấu hao TSCĐ
    6277 Chi phí dịch vụ mua ngoài
    6278 Chi phí bằng tiền khác
  631 Giá thành sản xuất                  ⚠️ Có ở TT 200, BỎ ở TT 99
  632 Giá vốn hàng bán
  635 Chi phí tài chính
  641 Chi phí bán hàng                    ⚠️ Khác TT 133 (gộp với 642)
    6411 Chi phí nhân viên
    6412 Chi phí vật liệu, bao bì
    6413 Chi phí dụng cụ, đồ dùng
    6414 Chi phí khấu hao TSCĐ
    6415 Chi phí bảo hành
    6417 Chi phí dịch vụ mua ngoài
    6418 Chi phí bằng tiền khác
  642 Chi phí quản lý DN
    6421 Chi phí nhân viên quản lý
    6422 Chi phí vật liệu quản lý
    6423 Chi phí đồ dùng văn phòng
    6424 Chi phí khấu hao TSCĐ
    6425 Thuế, phí và lệ phí
    6426 Chi phí dự phòng
    6427 Chi phí dịch vụ mua ngoài
    6428 Chi phí bằng tiền khác

LOẠI 7: THU NHẬP KHÁC
  711 Thu nhập khác

LOẠI 8: CHI PHÍ KHÁC
  811 Chi phí khác
  821 Chi phí thuế TNDN
    8211 Chi phí thuế TNDN hiện hành
    8212 Chi phí thuế TNDN hoãn lại
                                          ⚠️ Không có 8213 Top-up tax (TT 99 mới có)

LOẠI 9: XÁC ĐỊNH KẾT QUẢ KINH DOANH
  911 Xác định kết quả kinh doanh

LOẠI 0: TÀI KHOẢN NGOÀI BẢNG
  001 Tài sản thuê ngoài
  002 Vật tư hàng hoá nhận giữ hộ, gia công
  003 Hàng hoá nhận bán hộ, ký gửi, ký cược
  004 Nợ khó đòi đã xử lý
  007 Ngoại tệ các loại
  008 Dự toán chi sự nghiệp, dự án
```

---

## 3. Đặc điểm nổi bật TT 200 (so với TT 99)

### A. Tài khoản

| Đặc điểm | TT 200 | TT 99 |
|---|---|---|
| Số lượng TK cấp 1 | ~76 | 71 (ít hơn 5) |
| TK 112 | "Tiền gửi ngân hàng" | "Tiền gửi không kỳ hạn" (đổi tên) |
| TK 161, 461, 466 (kinh phí sự nghiệp) | CÓ | **LOẠI BỎ** |
| TK 215 (TS sinh học) | KHÔNG | **MỚI** |
| TK 332 (Phải trả cổ tức) | KHÔNG (gộp 338) | **MỚI** |
| TK 8213 (Top-up tax BEPS) | KHÔNG | **MỚI** |
| TK 611, 631 (kiểm kê định kỳ) | CÓ | **LOẠI BỎ** |
| TK 1113, 1123 (vàng tiền tệ) | CÓ | CÓ (giữ) |
| TK 1385 (Phải thu cổ phần hoá) | CÓ | Có thể được sắp xếp lại |
| TK 158 (HH kho bảo thuế) | CÓ | CÓ |

### B. Báo cáo tài chính

| Báo cáo | TT 200 | TT 99 |
|---|---|---|
| Tài sản & nguồn vốn | **Bảng cân đối kế toán** | Báo cáo tình hình tài chính |
| Lãi/lỗ | Báo cáo kết quả HĐKD | **Báo cáo kết quả HĐ TOÀN DIỆN** |
| OCI (Comprehensive Income) | KHÔNG | **CÓ** |

### C. Doanh thu

| | TT 200 | TT 99 |
|---|---|---|
| Cơ sở ghi nhận | VAS 14 | **IFRS 15** |
| Contract Asset/Liability | Hạn chế (3387 chỉ có doanh thu chưa thực hiện) | **CÓ rõ ràng** |
| Trả góp dài hạn | Có hướng dẫn | Theo IFRS 15 với present value |

### D. Linh hoạt sửa TK

| | TT 200 | TT 99 |
|---|---|---|
| Sửa TK cấp 1, 2 | Cần BTC chấp thuận | **Tự thiết kế chi tiết** (linh hoạt nhất) |
| Mở thêm TK cấp 2, 3 | Tự do | Tự do |

---

## 4. Sample bút toán TT 200 (legacy)

### Bán hàng đơn giản (TT 200)

```
Khi bán hàng + xuất hoá đơn:
  Nợ TK 131 (Phải thu KH): 110,000,000
    Có TK 5111 (Doanh thu BH hàng hoá): 100,000,000
    Có TK 33311 (Thuế GTGT đầu ra): 10,000,000

(TT 200 cho phép ghi nhận khi xuất hoá đơn — đơn giản hơn IFRS 15)
```

### Bán hàng theo TT 99 (so sánh)

```
Khi giao hàng (chuyển giao quyền kiểm soát):
  Nợ TK 131: 110,000,000
    Có TK 5111: 100,000,000
    Có TK 33311: 10,000,000

(TT 99 yêu cầu giao hàng XONG mới ghi doanh thu — nghiêm ngặt hơn)
```

### Doanh thu chưa thực hiện (TT 200)

```
Khách trả trước cho khoá học LMS 6 tháng:
  Nợ TK 1121 (TGNH): 12,000,000
    Có TK 3387 (Doanh thu chưa thực hiện): 10,909,091
    Có TK 33311 (VAT): 1,090,909

Mỗi tháng phân bổ 1/6:
  Nợ TK 3387: 1,818,182
    Có TK 5113 (DT cung cấp DV): 1,818,182
```

---

## 5. Báo cáo tài chính TT 200

### Bộ báo cáo bắt buộc:
1. **Bảng cân đối kế toán** (Mẫu B01-DN) — *KHÁC TT 99 đổi tên thành "Báo cáo tình hình tài chính"*
2. **Báo cáo kết quả hoạt động kinh doanh** (Mẫu B02-DN) — *KHÁC TT 99 thêm "toàn diện"*
3. **Báo cáo lưu chuyển tiền tệ** (Mẫu B03-DN, có 2 phương pháp: trực tiếp + gián tiếp)
4. **Bản thuyết minh báo cáo tài chính** (Mẫu B09-DN)

### Mẫu báo cáo:
- B01-DN, B02-DN, B03-DN, B09-DN cho DN hoạt động liên tục
- B01a-DNN nếu DN không liên tục (thường gặp ít)

### Thời hạn nộp:
- 90 ngày kể từ ngày kết thúc năm tài chính
- Cơ quan tiếp nhận: thuế + ĐKKD + thống kê + Sở Tài chính (DN nhà nước)

---

## 6. Migration từ TT 200 → TT 99 (BẮT BUỘC từ 01/01/2026)

### Mapping tài khoản chi tiết

| TT 200 (cũ) | TT 99 (mới) | Hành động |
|---|---|---|
| **161** Chi sự nghiệp | KHÔNG TƯƠNG ĐƯƠNG | Migrate sang **642** (CP QLDN) hoặc **811** (CP khác) |
| **461** Nguồn KP sự nghiệp | KHÔNG TƯƠNG ĐƯƠNG | Đóng số dư, transfer vào vốn chủ |
| **466** Nguồn KP đã hình thành TSCĐ | KHÔNG TƯƠNG ĐƯƠNG | Đóng số dư, transfer vào **411** |
| **611** Mua hàng (kê khai định kỳ) | KHÔNG TƯƠNG ĐƯƠNG | Chuyển sang quy trình **kiểm kê thường xuyên** (151, 152, 156) |
| **631** Giá thành sản xuất | KHÔNG TƯƠNG ĐƯƠNG | Tính qua **154** (CP SXKD dở dang) |
| **112** Tiền gửi NH | **112** Tiền gửi không kỳ hạn | Đổi tên, không đổi mã |
| **1113, 1123** Vàng tiền tệ | **1113, 1123** Vàng tiền tệ | Giữ nguyên |
| **244** Cầm cố ký quỹ DH | **244** | Giữ nguyên |
| **344** Nhận ký quỹ DH | **344** | Giữ nguyên |
| **3386** BHTN | **3386** BHTN | Giữ nguyên |
| **641, 642** | **641, 642** | Giữ nguyên (KHÁC TT 133 gộp) |

### TK mới cần thêm (TT 99)

| TK mới | Tên | Khi nào dùng |
|---|---|---|
| **215** | Tài sản sinh học | DN nông nghiệp (cây trồng lâu năm, vật nuôi) |
| **332** | Phải trả cổ tức, lợi nhuận | Khi có quyết định chia cổ tức |
| **8213** | Chi phí thuế TNDN tối thiểu toàn cầu (BEPS) | DN doanh thu hợp nhất > 750M EUR |

### Migration script (sample)

```typescript
async migrateTT200toTT99(tenantId: string, effectiveDate: Date) {
  // Phải vào 01/01 đầu năm tài chính
  if (effectiveDate.getMonth() !== 0 || effectiveDate.getDate() !== 1) {
    throw new BadRequestException('Phải đổi vào 01/01 đầu năm tài chính');
  }
  
  return this.db.transaction(async (tx) => {
    // 1. Snapshot toàn bộ chart of accounts trước migration
    await this.snapshotChartOfAccounts(tenantId, 'pre-tt99-migration', tx);
    
    // 2. Đóng các TK bị loại bỏ
    const removedAccounts = ['161', '1611', '1612', '461', '4611', '4612', '466', '611', '6111', '6112', '631'];
    
    for (const code of removedAccounts) {
      const account = await this.findAccountByCode(tenantId, code, tx);
      if (!account) continue;
      
      const balance = await this.getAccountBalance(account.id, tx);
      
      if (!balance.isZero()) {
        // Tạo bút toán transfer số dư
        await this.createTransferEntry(account, balance, tx);
      }
      
      // Mark inactive (không xoá để giữ lịch sử)
      await tx.update(accounts).set({
        is_active: false,
        deactivated_at: new Date(),
        deactivation_reason: `TT 99 không còn sử dụng TK này từ ${effectiveDate.toISOString()}`,
      }).where(eq(accounts.id, account.id));
    }
    
    // 3. Đổi tên TK 112
    await tx.update(accounts).set({
      name: 'Tiền gửi không kỳ hạn',
      tt_reference: 'TT 99/2025 Điều 6',
    }).where(and(
      eq(accounts.tenant_id, tenantId),
      eq(accounts.code, '112'),
    ));
    
    // 4. Bổ sung TK mới
    const newAccountsTT99 = [
      { code: '215', name: 'Tài sản sinh học', type: 'asset', parent: '21' },
      { code: '332', name: 'Phải trả cổ tức, lợi nhuận', type: 'liability', parent: '33' },
      { code: '8213', name: 'CP thuế TNDN tối thiểu toàn cầu (BEPS)', type: 'expense', parent: '821' },
    ];
    
    await tx.insert(accounts).values(newAccountsTT99.map(a => ({
      ...a,
      tenant_id: tenantId,
      level: a.code.length - 2,
      is_active: true,
      applicable_regimes: ['tt99_large'],
      tt_reference: 'TT 99/2025',
    })));
    
    // 5. Update tenant config
    await tx.update(tenantAccountingConfig).set({
      current_regime: 'tt99_large',
      applied_from: effectiveDate,
      regime_history: sql`regime_history || ${JSON.stringify([{
        from: 'tt200_legacy',
        to: 'tt99_large',
        changed_at: new Date().toISOString(),
        reason: 'TT 200 hết hiệu lực, bắt buộc chuyển TT 99 từ 01/01/2026',
      }])}::jsonb`,
    }).where(eq(tenantAccountingConfig.tenant_id, tenantId));
    
    // 6. Audit log
    await tx.insert(auditLogs).values({
      tenant_id: tenantId,
      action: 'accounting_regime_migration',
      from_regime: 'tt200_legacy',
      to_regime: 'tt99_large',
      effective_date: effectiveDate,
      details: { removed_accounts: removedAccounts, added_accounts: newAccountsTT99.map(a => a.code) },
    });
    
    // 7. Notify cơ quan thuế (manual step — flag for accountant)
    await this.notifyService.flagTaxAuthorityNotificationRequired(tenantId);
  });
}
```

---

## 7. Audit retention cho TT 200 legacy data

Theo Luật Kế toán 2015 (vẫn áp dụng):

| Loại | Retention | Note |
|---|---|---|
| Sổ kế toán chi tiết TT 200 | 10 năm | Giữ đến hết 2035 với BCTC 2025 |
| Sổ kế toán tổng hợp TT 200 | 10 năm | |
| BCTC theo TT 200 (≤2025) | **Vĩnh viễn** | Lưu R2 cold storage |
| Chứng từ kế toán TT 200 | 10 năm | |
| Hoá đơn TT 200 | 10 năm | |

**Quan trọng:** legacy data không được sửa! Chỉ giữ để audit + xem.

---

## 8. Anti-patterns

- ❌ Dùng TT 200 cho năm tài chính 2026 trở đi (đã hết hiệu lực)
- ❌ Tạo TK mới theo schema TT 200 trong code/database mới
- ❌ Reference TT 200 trong document mới (dùng TT 99)
- ❌ Migration không backup trước → mất dữ liệu legacy
- ❌ Migrate journal entries cũ (trước 01/01/2026) → SAI, chỉ migrate forward
- ❌ Xoá TK loại bỏ thay vì mark inactive → mất lịch sử audit
- ❌ Không thông báo cơ quan thuế về việc chuyển chế độ

---

## 9. Sử dụng TT 200 trong WECHA ERP hiện tại

### Trường hợp 1: WECHA chưa từng dùng TT 200
- Nếu WECHA bắt đầu kinh doanh sau 2014 và chọn TT 133 (vì SME) → KHÔNG ảnh hưởng
- Bỏ qua file này, focus TT 133 + TT 99

### Trường hợp 2: WECHA đã dùng TT 200 (2015-2025)
- Có dữ liệu legacy theo TT 200
- BẮT BUỘC migrate sang TT 99 trước 01/01/2026 (đã trễ nếu chưa làm)
- Schema phải hỗ trợ cả 2 (đọc legacy + write theo TT 99)

### Action items WECHA cần làm
- [ ] Check sổ sách hiện tại: WECHA dùng TT 200 hay TT 133 từ 2015?
- [ ] Nếu TT 200: làm migration script ngay
- [ ] Schema accounts có `applicable_regimes` để mark legacy TKs
- [ ] Báo cáo legacy (BCTC ≤2025) vẫn xem được theo TT 200
- [ ] Báo cáo mới (BCTC 2026+) phải theo TT 99

---

## 10. Tham khảo

- **TT 200/2014/TT-BTC** - Bộ Tài chính (đã hết hiệu lực)
- TT 53/2016/TT-BTC - Sửa đổi bổ sung TT 200
- TT 75/2015/TT-BTC - Sửa đổi điều 128 TT 200
- TT 177/2015/TT-BTC - Sửa đổi BCTC theo TT 200
- **TT 99/2025/TT-BTC** - Thay thế TT 200 từ 01/01/2026
- Luật Kế toán 2015

---

**END Compliance: TT 200/2014 (LEGACY)**
