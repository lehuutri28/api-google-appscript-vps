# Template Thông Báo Thu Hồi Sản Phẩm
> Tuân thủ Nghị định 15/2018/NĐ-CP về An toàn thực phẩm
> Worker Sonnet 4.6 — 2026-05-05
> **CẢNH BÁO: Letri / Nhi PHẢI review và duyệt nội dung pháp lý trước khi dùng thật**

---

## SMS Templates (60-150 ký tự)

### SMS-01: Thông báo thu hồi ngắn (60 ký tự)
```
Wecha: SP {ten_sp} lo {so_lo} ban ngay {ngay_mua} co su co. Mang den CN gan nhat doi/hoan tien. LH: {hotline}
```
**Biến cần điền:** `{ten_sp}`, `{so_lo}`, `{ngay_mua}`, `{hotline}`
**Khi dùng:** Khi KH chỉ có SĐT, không có email. Mức độ low/medium.

---

### SMS-02: Thu hồi khẩn cấp (90 ký tự)
```
KHAN: Wecha thu hoi {ten_sp} lo {so_lo}. Ban da mua {ngay_mua}. KHONG su dung. Mang ve CN: hoan tien 100% hoac doi hang. Hotline {hotline} (8h-22h)
```
**Biến cần điền:** `{ten_sp}`, `{so_lo}`, `{ngay_mua}`, `{hotline}`
**Khi dùng:** Mức độ high/critical. Cần dừng sử dụng ngay.

---

### SMS-03: Thu hồi kèm link tra cứu (120 ký tự)
```
Wecha: Lo {so_lo} SP {ten_sp} ban ngay {ngay_mua} can thu hoi. Ly do: {ly_do_ngan}. Tra cuu va dang ky hoan tien: {link_recall}. LH {hotline}
```
**Biến cần điền:** `{so_lo}`, `{ten_sp}`, `{ngay_mua}`, `{ly_do_ngan}` (max 20 ký tự), `{link_recall}`, `{hotline}`
**Khi dùng:** Khi có landing page tra cứu recall. Mọi mức độ.

---

## Email Templates (đầy đủ theo NĐ 15/2018)

### EMAIL-01: Thông báo thu hồi tiêu chuẩn
```
Subject: [THÔNG BÁO QUAN TRỌNG] Thu hồi sản phẩm {ten_sp} – Lô {so_lo}

Kính gửi Quý khách {ten_kh},

Chúng tôi – Công ty TNHH Wecha (hoặc thương hiệu phù hợp) – xin trân trọng thông báo về việc thu hồi sản phẩm bạn đã mua.

──────────────────────────────────────────
THÔNG TIN SẢN PHẨM BỊ THU HỒI
──────────────────────────────────────────
Tên sản phẩm : {ten_sp}
Mã lô         : {so_lo}
Ngày sản xuất : {ngay_sx}
Hạn sử dụng   : {han_sd}
Ngày mua       : {ngay_mua}
Số lượng đã mua: {so_luong} {don_vi}

──────────────────────────────────────────
LÝ DO THU HỒI
──────────────────────────────────────────
{ly_do_day_du}

(Tuân thủ Điều 55, Nghị định 15/2018/NĐ-CP về An toàn thực phẩm)

──────────────────────────────────────────
HƯỚNG XỬ LÝ
──────────────────────────────────────────
1. DỪNG sử dụng sản phẩm ngay lập tức.
2. Mang sản phẩm (kèm hộp / túi còn lại nếu có) đến CHI NHÁNH WECHA gần nhất.
3. Xuất trình tin nhắn/email này để nhận hỗ trợ.

Chúng tôi cam kết:
  ✓ Hoàn tiền 100% theo giá mua
  ✓ Đổi hàng tương đương (nếu có hàng thay thế)
  ✓ Xử lý trong vòng 24 giờ tại chi nhánh

──────────────────────────────────────────
LIÊN HỆ HOTLINE: {hotline}
Giờ tiếp nhận: 08:00 – 22:00 mỗi ngày
Email hỗ trợ: {email_hotro}
──────────────────────────────────────────

Chúng tôi thành thật xin lỗi vì bất tiện này và cam kết nâng cao chất lượng kiểm soát lô hàng để không tái diễn.

Trân trọng,
Bộ phận Chất lượng & Dịch vụ KH
Wecha / Passion Link
```

**Biến cần điền:**
- `{ten_kh}` — tên khách hàng
- `{ten_sp}` — tên đầy đủ sản phẩm (theo quy tắc đặt tên)
- `{so_lo}` — mã lô (vd: HVT-202605-001)
- `{ngay_sx}` — ngày sản xuất (DD/MM/YYYY)
- `{han_sd}` — hạn sử dụng (DD/MM/YYYY)
- `{ngay_mua}` — ngày khách mua
- `{so_luong}` + `{don_vi}` — vd: "2 kg"
- `{ly_do_day_du}` — mô tả chi tiết lý do thu hồi (1-3 câu)
- `{hotline}` — đường dây hỗ trợ
- `{email_hotro}` — email hỗ trợ

---

### EMAIL-02: Thu hồi khẩn cấp (mức critical)
```
Subject: 🚨 KHẨN CẤP – Dừng sử dụng ngay: {ten_sp} lô {so_lo}

Kính gửi Quý khách {ten_kh},

ĐÂY LÀ THÔNG BÁO KHẨN CẤP.

Lô sản phẩm {ten_sp} (mã lô: {so_lo}) bạn đã mua ngày {ngay_mua} cần DỪNG SỬ DỤNG NGAY LẬP TỨC.

LÝ DO: {ly_do_day_du}

MỨC ĐỘ: Nguy hiểm — cần xử lý trong 24 giờ

HÀNH ĐỘNG NGAY:
1. Không sử dụng, không chia sẻ sản phẩm cho người khác
2. Đặt vào túi/hộp riêng, đánh dấu "KHÔNG DÙNG"
3. Gọi ngay {hotline} để được hướng dẫn thu hồi và hoàn tiền

Chúng tôi chịu hoàn toàn trách nhiệm và đảm bảo bồi thường đầy đủ.

Hotline khẩn cấp: {hotline} (24/7)
Email: {email_hotro}

Xin lỗi vì sự cố này.
Wecha / Passion Link
Bộ phận An toàn Thực phẩm
```

**Dùng khi:** severity = critical. Cần phản ứng nhanh trong 24h.

---

### EMAIL-03: Thu hồi + link đăng ký trực tuyến
```
Subject: Thông báo thu hồi sản phẩm – Đăng ký nhận hoàn tiền tại đây

Kính gửi Quý khách {ten_kh},

Wecha thông báo thu hồi sản phẩm sau:

▸ Sản phẩm: {ten_sp}
▸ Lô: {so_lo} | Ngày SX: {ngay_sx} | HSD: {han_sd}
▸ Ngày bạn mua: {ngay_mua}

Lý do: {ly_do_ngan}

ĐỂ NHẬN HOÀN TIỀN / ĐỔI HÀNG:
Đăng ký tại: {link_form_recall}
(hoặc mang hàng đến chi nhánh, xuất trình email này)

Thời hạn đăng ký: {ngay_het_han_dang_ky}

Hotline: {hotline} | 08:00–22:00

Trân trọng,
Wecha / Passion Link
```

**Biến thêm:**
- `{ly_do_ngan}` — 1 câu ngắn gọn
- `{link_form_recall}` — link Google Form hoặc landing page
- `{ngay_het_han_dang_ky}` — vd "31/05/2026"

---

## Ghi chú pháp lý

- Theo **Điều 55, NĐ 15/2018**: doanh nghiệp phải thông báo thu hồi đến người tiêu dùng trong vòng **24 giờ** kể từ khi phát hiện sự cố.
- Lưu lại bằng chứng đã gửi thông báo (log SMS/email) ít nhất **3 năm**.
- Template cần được **Letri hoặc Nhi review** về nội dung pháp lý trước mỗi đợt thu hồi thật — đặc biệt phần "Lý do" và "Hướng xử lý".
- **KHÔNG** dùng template này để test trong môi trường production.
