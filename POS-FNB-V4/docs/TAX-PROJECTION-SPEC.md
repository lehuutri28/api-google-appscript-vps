# TAX-PROJECTION-SPEC.md — Spec dự phóng + cảnh báo Tax Engine v4

> **Bổ sung Sprint 2**, viết theo yêu cầu Letri 2026-05-01.
> Diễn giải tiếng Việt đời thường + ví dụ số → anh verify trước khi code.

---

## 1. Vấn đề code hiện tại

Code `XuLyThue.gs` v3 đang tính dự phóng năm = YTD + (TB/ngày kỳ lọc) × ngày còn lại.
→ Nếu kỳ lọc lệch (vd anh chọn 1 tuần ế) → dự phóng SAI.

## 2. Logic mới Letri yêu cầu

**Nguyên tắc**: Lấy DT của kỳ hiện tại → nhân với SỐ KỲ CÒN LẠI trong năm → cộng YTD đã thực có → ra dự phóng cuối năm.

### 2.1 Theo NGÀY

```
Số ngày đã qua trong năm   = N_day  (vd 121 ngày tới 1/5)
Số ngày còn lại            = 365 - N_day  (vd 244 ngày)
DT hôm nay                 = R_today  (vd 2 triệu)
DT YTD đã có               = R_ytd  (vd 200 triệu — từ 1/1 đến hôm qua)

Dự phóng năm = R_ytd + R_today × (365 - N_day)
            = 200tr + 2tr × 244 = 688 triệu
            → Vùng An Toàn (≤1 tỷ NĐ 141)
```

### 2.2 Theo TUẦN

```
Số tuần đã qua trong năm   = N_week  (vd tuần 18 tới 1/5)
Số tuần còn lại            = 52 - N_week  (vd 34 tuần)
DT tuần này                = R_week  (vd 14 triệu, T2-CN)
DT YTD đã có               = R_ytd  (vd 198 triệu — từ tuần 1 đến hết tuần 17)

Dự phóng năm = R_ytd + R_week × (52 - N_week)
            = 198tr + 14tr × 34 = 674 triệu
```

### 2.3 Theo THÁNG

```
Số tháng đã qua            = N_month  (vd tháng 5 → đã qua 4 tháng)
Số tháng còn lại           = 12 - N_month  (vd 8 tháng)
DT tháng này               = R_month  (vd 60 triệu)
DT YTD đã có               = R_ytd  (từ 1/1 đến hết tháng trước, vd 200tr)

Dự phóng năm = R_ytd + R_month × (12 - N_month)
            = 200tr + 60tr × 8 = 680 triệu
```

### 2.4 Theo QUÝ

```
Số quý đã qua              = N_quarter  (vd 1/5 → đã hết Q1, đang Q2)
Số quý còn lại             = 4 - N_quarter  (vd 3 quý)
DT quý này                 = R_quarter  (vd 80 triệu, từ 1/4 đến nay)
DT YTD đã có               = R_ytd  (Q1, vd 240tr)

Dự phóng năm = R_ytd + R_quarter × (4 - N_quarter)
            = 240tr + 80tr × 3 = 480 triệu
```

### 2.5 ⚠️ Câu hỏi cần Letri xác nhận

**Trường hợp kỳ hiện tại CHƯA HẾT** (vd ngày 1/5 chưa hết, tuần 18 chưa hết...):
- **Phương án A** (em đề xuất): chia tỷ lệ — DT hôm nay tới 14h × 24/14 = ước tính DT cả ngày → dùng số đó nhân
- **Phương án B**: dùng nguyên DT hiện tại (chưa đủ ngày/tuần/tháng) → dự phóng thấp giả tạo
- **Phương án C**: dùng DT của ngày/tuần/tháng/quý GẦN NHẤT đã đầy đủ (vd hôm qua, tuần trước, tháng trước)

→ Em nghĩ **C** là đúng nhất (số liệu thật, đầy đủ).

---

## 3. Cảnh báo NGÀY (mới — chưa có trong v3)

Endpoint `POST /v1/tax/projection` thêm `khoang='day'`:

```
Input:  { khoang: 'day', date: '2026-05-01', branch_id: 'CN001' }
Output: {
  ngay_chon: '2026-05-01',
  doanh_thu_ngay: 2000000,
  loi_nhuan_ngay: 600000,
  ngay_da_qua: 121,
  ngay_con_lai: 244,
  du_phong_nam: 688000000,
  loi_nhuan_du_phong_nam: 206400000,
  moc: { id: 1, ten: 'An Toàn', mau: 'green' },
  thue_du_kien: 0,  // miễn vì <1 tỷ
  canh_bao: 'Doanh thu hôm nay tốt, dự phóng năm 688tr — an toàn'
}
```

---

## 4. Cảnh báo TỐC ĐỘ (so với kỳ trước)

Endpoint `POST /v1/tax/velocity`:

```
Input:  { khoang: 'week', cur_period: 'W18-2026', branch_id }
Output: {
  ky_hien_tai:   { ten: 'Tuần 18', dt: 14000000 },
  ky_truoc:      { ten: 'Tuần 17', dt: 11000000 },
  thay_doi_pct:  +27.3%,
  toc_do:        'tang_nhanh',  // tang_nhanh | tang_nhe | giam_nhe | giam_nhanh | on_dinh
  du_phong_neu_giu_toc_do: 850000000,
  canh_bao: 'Tốc độ tăng 27% — nếu giữ thì dự phóng 850tr cuối năm, sát mốc 1 tỷ. Cần theo dõi.'
}
```

### Quy tắc phân loại tốc độ

| Tên | % thay đổi | Màu | Hành động |
|---|---|---|---|
| Tăng nhanh | > +20% | 🔴 đỏ | Cảnh báo có thể vượt mốc sớm |
| Tăng nhẹ | +5% đến +20% | 🟡 vàng | Theo dõi |
| Ổn định | -5% đến +5% | 🟢 xanh | OK |
| Giảm nhẹ | -20% đến -5% | 🟡 vàng | Lưu ý |
| Giảm nhanh | < -20% | 🔴 đỏ | Cảnh báo ngược (kinh doanh đi xuống) |

---

## 5. Nhắc hạn nộp tờ khai

Endpoint `GET /v1/tax/upcoming-deadlines?days=14`:

```
Output: [
  {
    loai: 'to_khai_quy',
    ky: 'Q2-2026',
    han_chot: '2026-07-30',
    con_lai_ngay: 7,
    so_tien_du_kien: 45000000,
    moc_yeu_cau: 'Mốc 2 trở lên (>1 tỷ)',
    huong_dan: 'Truy cập etax.gdt.gov.vn để nộp Mẫu 01/CNKD'
  },
  {
    loai: 'to_khai_thang',
    ky: '07-2026',
    han_chot: '2026-08-20',
    con_lai_ngay: 28,
    so_tien_du_kien: 25000000,
    moc_yeu_cau: 'Mốc 4 (>3 tỷ)'
  }
]
```

### Lịch hạn nộp chuẩn (TT 80/2021/TT-BTC)

| Loại | Hạn chót | Áp dụng cho mốc nào |
|---|---|---|
| Tờ khai TÁNG | Ngày 20 tháng sau | Mốc 4 (>3 tỷ) |
| Tờ khai QUÝ | Ngày cuối tháng đầu quý sau (30/4, 30/7, 30/10, 30/1 năm sau) | Mốc 2-3 (>1 tỷ) |
| Báo cáo doanh thu NĂM | 31/3 năm sau | Mốc 1 (≤1 tỷ) |

→ App tự tính sắp đến hạn nào → push notify trước 7 ngày.

---

## 6. Tổng hợp endpoints Sprint 2 (cập nhật)

| Endpoint | Mục đích | Khoang hỗ trợ |
|---|---|---|
| `POST /v1/tax/calculate` | Tính thuế thực tế | — |
| `POST /v1/tax/check-threshold` | Phân Mốc theo DT YTD | — |
| `POST /v1/tax/recommend-method` | So sánh Cách 1 vs Cách 2 | — |
| `POST /v1/tax/projection` ⭐ | Dự phóng năm theo kỳ | **day, week, month, quarter, year, custom** |
| `POST /v1/tax/velocity` ⭐ | Cảnh báo tốc độ | day vs day, week vs week, month vs month, quarter vs quarter |
| `POST /v1/tax/multi-industry` | Hỗn hợp ngành | — |
| `GET /v1/tax/upcoming-deadlines` ⭐ | Nhắc hạn nộp | — |
| `GET /v1/tax/config` | Trả config (cache 1 ngày) | — |

⭐ = mới, chưa có trong v3.

---

## 7. Test case bắt buộc Sprint 2 (bổ sung)

Thêm vào 12 case ND141-DELTA:

| # | Test | Expected |
|---|---|---|
| 13 | day mode: hôm nay 2tr, ngày 121, YTD 200tr | dự phóng 688tr → An Toàn |
| 14 | week mode: tuần này 14tr, tuần 18, YTD 198tr | dự phóng 674tr → An Toàn |
| 15 | month mode: tháng 5 60tr, YTD 200tr | dự phóng 680tr → An Toàn |
| 16 | quarter mode: Q2 80tr, YTD 240tr | dự phóng 480tr → An Toàn |
| 17 | velocity: W17=11tr, W18=14tr | tăng nhanh +27%, đề xuất theo dõi |
| 18 | velocity: tháng giảm 30% | giảm nhanh, cảnh báo ngược |
| 19 | upcoming-deadlines: ngày 23/7 | trả Q2 còn 7 ngày + dự kiến số tiền |
| 20 | day mode hôm nay chưa hết (đang 14h) | dùng DT hôm qua thay (Phương án C) |

---

## 8. Câu hỏi Letri trước Sprint 2

1. **Phương án A/B/C** ở mục 2.5 (kỳ chưa hết)? Em đề xuất **C** (dùng kỳ gần nhất đầy đủ)
2. **Tốc độ tăng nhanh ngưỡng** (em đề xuất >20%) có phù hợp không? Hay ngưỡng khác?
3. **Push notification** Zalo/email có làm Sprint 2 hay defer Sprint 5+? Anh đã chọn KHÔNG ở câu trước nên em **defer Sprint 5 webhook + n8n**.
4. **Năm nhuận** (366 ngày) có cần xử riêng? Em đề xuất tự detect nhưng dùng 365 cho đơn giản (sai số <0.3%).
