# Design Brief — Inventory + Spec từng loại trang phache.com.vn

**Date**: 2026-05-03
**Author**: CEO Phache (c12-webphache)
**Đối tượng nhận**: Claude design team / cowork triển khai
**Mục tiêu Letri**: Mỗi trang khoá là **landing page tự chốt** — chạy ad → khách click → trang đó tự bán được

---

## 0. Tóm tắt 1 phút

- **Tổng**: 216 URL chia 12 nhóm trang (đã crawl + phân loại 2/5/2026)
- **9 loại trang cần thiết kế** (homepage + danh sách + chi tiết khoá + giảng viên + testimonial + landing tỉnh + blog + lịch + cam kết hoàn cọc)
- **Cốt lõi**: trang chi tiết khoá học (26 URL hiện có + sẽ thêm 19 khoá từ BIZ-002 = 45 khoá) — mỗi trang là **landing page conversion-first** chạy ad
- **Tone đã chốt**: Cream warm `#F4F0E5` + Forest green muted `#3D6B3D` (giống POS) + accent xanh logo tươi `#1FA84B` cho viền/highlight
- **Mockup chuẩn**: `claude/phache-website/integration/ui/mockup/v2-light-homepage.html` (anh xem rồi OK)

---

## 1. Inventory 216 URL — phân loại + thiết kế

| # | Nhóm trang | Số URL | Mục đích | Priority thiết kế |
|---|-----------|--------|---------|-------------------|
| 01 | **Homepage** `/` | 1 | Entry chính, hero + 4 lý do + courses hot + giảng viên + testimonial + lịch | 🔴 P0 |
| 02 | **Chi tiết khoá học** `/cac-khoa-hoc-day-pha-che/<slug>-<id>.html` | 26 hiện + 19 mới = **45** | ⭐ TRANG CHỐT KHÁCH — mỗi trang là 1 landing page chạy ad | 🔴 P0 |
| 03 | **Quán học viên thành công** `/quan-hoc-vien-thanh-cong/<slug>` | 5 (4 đang vỡ HTTP 500) | Social proof — Royaltea/Gutea/Ilacha/M's Jolly | 🟠 P1 |
| 04 | **Giảng viên** `/doi-ngu-giang-vien/<slug>` | 4 (1 đang vỡ) | Profile chuyên gia — uy tín | 🟠 P1 |
| 05 | **Lịch khai giảng theo thành phố** `/lich-khai-giang/<slug>` | 5 (HCM/HN/CT/ĐN) | Calendar grid pull realtime ERP | 🟡 P2 |
| 06 | **Tin tức** `/tin-tuc/<slug>` | 22 | Blog tin tức brand | 🟡 P2 |
| 07 | **Blog tutorial** `/day-pha-che-tra-sua-ngon/<slug>` | 100 | SEO long-tail — fix "đảo cô đơn" cần internal CTA | 🟠 P1 |
| 08 | **Mở quán** `/mo-quan/<slug>` | 35 (2 đang vỡ) | Tư vấn mở quán — upsell | 🟡 P2 |
| 09 | **Landing folder** `/khoahoc/`, `/day-pha-che-online/`, `/day-pha-che-tai-quan/` | (subfolder) | Landing legacy — gộp về top-page nếu cần | 🟢 P3 |
| 10 | **Pagination** `/<parent>/trang/N` | 9 | Phân trang | (auto, không cần thiết kế) |
| 11 | **Top-level pages** `/<slug>.html` | 8 | Giới thiệu, lịch, mở quán, online, thư viện, danh sách | 🟠 P1 |
| 12 | **Other** | 1 | Lẻ | (skip) |
| **+** | **NEW pages cần tạo** | 4 | Cam kết hoàn cọc / Sau tốt nghiệp / Thanh toán / Cảm ơn đăng ký | 🔴 P0 (Wave B) |

→ **Cần thiết kế 9 layout chính** (P0+P1) + 4 trang mới = **13 layout**.

---

## 2. Spec thiết kế từng loại trang

### 2.1 Homepage `/` ⭐ P0

**Mục đích**: Tạo ấn tượng đầu — khách scroll 1 lần biết Passion Link là gì, có gì hot, ai đã thành công, đăng ký ở đâu.

**Sections** (theo thứ tự scroll):
1. **Header sticky**: logo + nav 5 mục + CTA "Đăng ký tư vấn"
2. **Hero**: tag pill "14 năm — 3000+ quán" + H1 "Học một lần, **mở quán cả đời**" + sub + 2 CTA + 4 stat cards có viền xanh logo
3. **AI tư vấn quick** (card top accent xanh): "Bạn muốn mở quán loại nào?" + 3 button (Trà sữa / Cà phê / Kem)
4. **Khoá học HOT** (Bento 3 cột): 1 featured (gradient cream + viền xanh logo dày + chip "🔥 KHOÁ HOT") + 5 card thường
5. **4 lý do chọn Passion Link** (Bento 4 cột icon): Chứng chỉ điện tử / Hoàn cọc 500k / 3000+ quán / Giảng viên 10+ năm
6. **Đội ngũ giảng viên** (Bento 4 cột avatar): Thầy Trí, Cường, Cô Vy, Thầy Đức Anh
7. **Học viên thành công** (Bento 4 cột): Royaltea, Gutea, Ilacha, M's Jolly
8. **Lịch khai giảng 30 ngày tới** (filter HCM/HN/CT/ĐN/Online + 4-6 calendar cards)
9. **Final CTA** (gradient xanh logo full-width): "Sẵn sàng mở quán riêng?" + nút trắng "Đăng ký giữ chỗ - Cọc 500k"
10. **Footer**: brand + tagline + link + © 2026

**File mockup**: `mockup/v2-light-homepage.html` — Letri đã OK
**Cần làm thêm**: video hero background (nếu có), thay placeholder ảnh

---

### 2.2 Chi tiết khoá học ⭐ P0 — QUAN TRỌNG NHẤT

**Mục đích**: Letri yêu cầu **chạy ad → click vào → tự chốt khách trên trang đó luôn**. Mỗi khoá là 1 landing page độc lập, không đẩy khách sang trang khác.

**Layout — landing page conversion-first (mobile-first)**:

```
┌─ Header sticky (mỏng) ────────────────────────┐
├─ Hero conversion-first (above-fold quan trọng) │
│  ┌─ Trái: video preview 30s + ảnh galery     ┐│
│  └─ Phải: H1 + ⭐rating + 4 info card       ┘│
│     • 💰 Học phí (visible RÕ, font lớn)      │
│     • ⏱️ Thời lượng (5 buổi × 3h)            │
│     • 📅 Khai giảng (15/05) — countdown      │
│     • 👥 Còn slot (3/12 - warning đỏ)        │
│     • Trust badges: Chứng chỉ + Hoàn cọc 500k│
│     • CTA: "Đăng ký - Cọc 500k" + Zalo       │
├─ Tabs sticky scroll (jump to section): Tổng quan / Nội dung / Giảng viên / Lịch / Học phí / Q&A / Reviews
├─ Section "3 lý do chọn khoá này" (Bento 3 cột) │
├─ Section "Nội dung 5 buổi" (accordion, buổi 1 free preview)
├─ Section "Giảng viên" (card link sang profile)│
├─ Section "Lịch khai giảng" (4 cohort cards với slot warning)
├─ Section "Học phí minh bạch" (bảng + REFUND BANNER xanh logo nổi)
├─ Section "Q&A" (5 FAQ accordion)             │
├─ Section "Reviews" (3-5 review học viên có ảnh + rating)
├─ Section "Quán học viên đã học khoá này" (link sang testimonial)
├─ Section "Khoá liên quan" (3 khoá similar)   │
├─ Final CTA full-width gradient xanh logo: "Sẵn sàng mở quán?"
├─ Footer                                      │
└─ Sticky mobile CTA bar bottom (giá + nút)    │
```

**Modal đăng ký**: 3 field 2 bước (Tên + SĐT + Khoá → Step 1 submit → Step 2 optional Email + Birthday + Address)

**Yếu tố CHỐT KHÁCH**:
- ✅ Giá visible NGAY trên hero (không cần scroll)
- ✅ Lịch khai giảng cụ thể ngày/tháng (không generic)
- ✅ Sĩ số/chỗ trống hiển thị rõ → urgency
- ✅ Trust badge: Chứng chỉ điện tử + Hoàn cọc 500k
- ✅ Form ngắn 3 field bước 1
- ✅ Sticky CTA mobile (luôn thấy nút Đăng ký)
- ✅ Review thật của học viên đã mở quán (có ảnh + brand + doanh thu)
- ✅ Cam kết hoàn cọc 500k visible cuối page

**File mockup hiện có**: `mockup/02-course-detail.html` — cần update tone POS + viền xanh logo theo v2

---

### 2.3 Quán học viên thành công 🟠 P1

**Đang vỡ 4/5 trang HTTP 500** — Wave C (27/5) ưu tiên fix data DB + redesign theo template:

**Layout per-brand**:
1. **Hero**: brand logo lớn + tên brand + tagline + meta (năm khai trương, số chi nhánh, địa điểm, link khoá đã học)
2. **Hero image**: ảnh quán thực 1200×600 hoặc video 30s
3. **Story 200 từ**: hành trình từ học viên → mở quán → scaling (có blockquote thầy/HV)
4. **Bảng Trước/Sau học** (2 cột): Vốn ban đầu / Doanh thu / Số chi nhánh / Vai trò
5. **Gallery 6-8 ảnh quán + sản phẩm**
6. **Khoá đã học** (link sang course detail)
7. **3 brand khác** (related testimonial)
8. **Final CTA**: "Bạn cũng muốn mở quán như [brand]?" + link khoá master

**File mockup**: `mockup/03-testimonial.html` (Royaltea) — cần chỉnh tone

---

### 2.4 Giảng viên 🟠 P1

**Đang vỡ 1/4 trang** (Thầy Cường Barista 500).

**Layout**:
1. **Hero profile**: avatar lớn (200×200) + tên + danh hiệu + 2 badge + 2 CTA "Đăng ký khoá thầy" + "Liên hệ"
2. **Bio đầy đủ**: 3 đoạn (xuất thân → kinh nghiệm → triết lý đào tạo) + blockquote
3. **4 stat cards** (viền xanh logo): X năm / Y học viên / Z quán / Rating
4. **4 khoá đang phụ trách**
5. **3 học viên thành công của thầy** (link testimonial)
6. **Timeline 5 mốc** (ví dụ thầy Trí: 2010 du học → 2012 mở Passion Link → ... → 2026)
7. **Final CTA**: "Học trực tiếp từ thầy [tên]"

**File mockup**: `mockup/04-instructor.html` (Thầy Trí) — chỉnh tone POS

---

### 2.5 Lịch khai giảng theo thành phố 🟡 P2

5 trang: HCM, Hà Nội, Cần Thơ, Đà Nẵng + page chính `lich-khai-giang.html`.

**Layout calendar**:
1. Header sticky + breadcrumb
2. Tab filter thành phố + filter loại khoá
3. **Calendar view 30 ngày tới** (grid lịch hoặc list kiểu Google Calendar)
4. Mỗi event: ngày + tên khoá + giảng viên + slot + nút "Đăng ký đợt này"
5. Sync iCal → khách add Google Calendar (button)
6. Section "Sắp khai giảng các thành phố khác" (4 link)

**Cần build**: API ERP `/courses/schedules?branch=X&from=&to=` (P0 Wave D)

---

### 2.6 Blog tutorial 🟠 P1 — Fix "đảo cô đơn"

100 bài blog `day-pha-che-tra-sua-ngon/`.

**Layout**:
1. Header sticky + breadcrumb
2. **Article header**: H1 + meta (8 phút đọc + author + ngày + tags)
3. **Hero image** 16:9
4. **Byline box** glass-card có summary 2 dòng + nút "Đăng ký khoá liên quan"
5. **Body**: H2/H3 rõ, paragraph + nội dung
6. **In-content CTA** giữa bài (sau 50% scroll): box top accent xanh logo với "Muốn vào sâu? Khoá X chỉ Y triệu" + nút "Xem khoá →"
7. **Body tiếp** + share buttons cuối
8. **Related courses** (3 cards với viền xanh logo)
9. **Related articles** (3 bài)
10. **Sticky mobile bar bottom**: "Xem khoá →"

**Mục tiêu**: blog → buy từ 2% → 8-12% (Q3 2026)

**File mockup**: `mockup/05-blog-with-cta.html`

---

### 2.7 Tin tức 🟡 P2

22 bài news. Tương tự blog tutorial nhưng nhẹ hơn — không cần internal CTA mạnh, focus brand storytelling.

---

### 2.8 Mở quán 🟡 P2

35 bài hỗ trợ mở quán + 1 page chính `mo-quan.html`.

**Layout**:
1. Header
2. **Hero**: 3 con đường mở quán (Tự mở / Nhượng quyền Wecha / Thuê concept)
3. **Vốn calculator** (interactive): "Vốn 50tr / 100tr / 200tr — bạn nên mở loại nào?" → form gợi ý
4. **Roadmap 6 bước** (icon + step)
5. **Pricing 3 gói tư vấn**
6. **Form tư vấn 1-1** (3 field) → push CRM
7. **Testimonial mở quán thành công**

---

### 2.9 Top-level pages 🟠 P1

8 page: `cac-khoa-hoc-day-pha-che.html`, `passion-link-lich-su-phat-trien.html`, `lich-khai-giang.html`, `tin-tuc.html`, `hoc-pha-che-online.html`, `thu-vien.html`, `day-pha-che-tra-sua-ngon.html`, `mo-quan.html`.

Mỗi page cần layout riêng, KHÔNG dùng template chung. Spec chi tiết Wave F (24/6).

---

### 2.10 NEW pages cần tạo (P0 Wave B)

**a) `/cam-ket-hoan-tien.html`** ⭐ trust booster
- Hero: "💯 Cam kết hoàn 500k cọc"
- Quy trình hoàn 4 bước (icon)
- FAQ chi tiết (10 câu)
- Form yêu cầu hoàn (4 field) → ERP `POST /api/customer-lms/refunds/request`

**b) `/sau-tot-nghiep.html`** Wave G upsell
- Hero "Tốt nghiệp Passion Link → Mở nhượng quyền Wecha"
- 3 con đường: Wecha franchise / Brand riêng / Cộng tác
- Stats Wecha (số chi nhánh, doanh thu trung bình, ROI)
- Form đăng ký tham gia franchise

**c) `/thanh-toan/<order_id>`** Wave G payment
- VNPay / MoMo / ZaloPay / Chuyển khoản QR động
- Tóm tắt đơn (khoá + đợt + giá)
- Confirmation → email + Zalo OA

**d) `/cam-on-dang-ky/<enrollment_id>`** Wave A.4
- Tự động sau submit form
- Tóm tắt đăng ký + lịch khai giảng + địa chỉ Google Maps
- Link group Zalo lớp + add Google Calendar
- 3 bước chuẩn bị buổi đầu

---

## 3. Course content data (45 khoá BIZ-002 — tối ưu cho ad)

### 3.1 Phân loại 7 tier (theo BIZ-002)

| Tier | Số khoá | Range giá | Đối tượng ad target |
|------|---------|-----------|---------------------|
| **Flagship mở quán** | 5-7 | 30M (giảm từ 55M) | Người sắp mở quán vốn lớn 200M+, doanh nhân |
| **Flagship chuyên sâu** | 3-5 | 69M | Chủ chuỗi, F&B đầu tư lớn |
| **Premium thương hiệu** | 5 | 24.9M (giảm từ 45M) | Chủ quán muốn brand riêng |
| **Enterprise B2B** | 2-3 | 200M | Doanh nghiệp lớn, sản xuất nguyên liệu |
| **Chuyên nghiệp** | 8 | 8.9M (giảm từ 14.8M) | Chủ quán nhỏ, vốn 50-100M |
| **Đơn môn cao cấp** | 10 | 5-15M (giảm 20-40%) | Người học nghề chuyên 1 món |
| **Đơn môn mini** | 8 | 1.9-3M | Sinh viên, mới bắt đầu, vốn < 30M |

**Tổng 45 khoá** (BIZ-002 ghi chính xác).

### 3.2 28 khoá HIỆN CÓ trên phache.com.vn (cần migrate sang ERP)

| URL slug | ID | Tên đề xuất tiếng Việt chuẩn |
|----------|----|-----------------------------|
| `tra-chanh-la-gi-khoa-hoc-menu-tra-chanh-hot-nhat` | 259 | Khoá Pha Chế Trà Chanh — 8 món HOT |
| `khoa-dao-tao-chuyen-gia-ve-tra-va-mo-chuoi-nhuong-quyen` | 245 | **Flagship**: Chuyên Gia Trà & Mở Chuỗi Nhượng Quyền |
| `day-pha-che-tra-sua-tran-chau-tra-thai-ngon` | 34 | Khoá Trà Sữa Trân Châu Trà Thái |
| `khoa-hoc-menu-thuong-hieu-tra-sua` | 223 | **Premium**: Menu Thương Hiệu Trà Sữa |
| `khoa-pha-che-tong-hop-7-menu-thuc-uong-noi-tieng` | 229 | Tổng Hợp 7 Menu Thức Uống Nổi Tiếng |
| `khoa-hoc-cac-mon-an-vat-cho-quan-tra-sua-va-ca-phe` | 241 | Món Ăn Vặt Cho Quán Trà Sữa & Cà Phê |
| `khoa-hoc-tra-trai-cay-nhiet-doi` | 177 | Trà Trái Cây Nhiệt Đới — 10 món HOT |
| `day-hoc-cach-lam-tau-hu-thai-mon-ngon-bi-truyen` | 87 | Tàu Hũ Thái Bí Truyền |
| `khoa-hoc-banh-kem-tra-sua-tran-chau-duong-den` | 220 | Bánh Kem Trà Sữa Trân Châu Đường Đen |
| `day-pha-che-cafe-da-xay-kem-cafe-take-away-smoothies` | 37 | Cà Phê Đá Xay + Take-away + Smoothies |
| `day-hoc-cach-lam-kem-ngon` | 63 | Kem Tươi Bí Quyết Thương Hiệu |
| `day-pha-che-mo-quan-tra-sua-tron-khoa-menu-ngon` | 72 | **Flagship**: Mở Quán Trà Sữa Trọn Khoá |
| `hoc-pha-che-tra-sua-tran-chau-khac-biet-day-bi-quyet-pha-che-tu-rau-cu-trai-cay-hoa-la-organic` | 110 | Trà Sữa Organic Khác Biệt |
| `day-pha-che-sinh-to-nuoc-ep-chuyen-nghiep` | 59 | Sinh Tố & Nước Ép Chuyên Nghiệp |
| `khoa-hoc-che-dai-loan-chuan-hieu-ban-co-biet-meet-fresh-va-blackball` | 120 | Chè Đài Loan (Meet Fresh / Blackball) |
| `day-hoc-cach-lam-bingsu-ngon-de-mo-quan-cao-cap-theo-cong-nghe-han-quoc` | 100 | Bingsu Hàn Quốc Cao Cấp |
| `khoa-ca-phe-barista-chuyen-nghiep` | 137 | **Đơn môn cao cấp**: Cà Phê Barista Chuyên Nghiệp |
| `khoa-hoc-tau-hu-thai-mon-ngon-bi-truyen` | 136 | (Duplicate 87?) |
| `hoc-by-quyet-tra-sua-ngon-chuan-vi-dai-loan-tu-1980-tu-tin-mo-quan-nam-2019` | 219 | Trà Sữa Đài Loan Chuẩn Vị 1980 |
| `day-hoc-cach-lam-thach-cu-nang-thach-cu-mon-thach-khuc-bach-thach-pho-mai-hat-tran-chau` | 99 | Thạch & Trân Châu (Mini) |
| `day-hoc-cach-cat-tia-trai-cay-trang-tri` | 62 | **Mini**: Cắt Tỉa Trái Cây Trang Trí |
| ... | ... | (+5 trang duplicate khác cần dedup) |

**Action**: Wave C (27/5) audit data → Letri review → migrate vào ERP `customer_lms.courses` với mapping trên.

### 3.3 USP (điểm bán) cho ad từng khoá

**Pattern ad copy (Letri chốt)**:
```
[Tên khoá]
[Giá nổi]: 2.500.000₫ (giảm từ 4M)

✅ Học X buổi × 3h → tự pha Y món
✅ Có chứng chỉ điện tử
💯 Cam kết hoàn cọc 500k
👥 Còn Z chỗ → đăng ký gấp!

[CTA: Đăng ký - Cọc 500k giữ chỗ]
```

**Hook hấp dẫn theo tier**:

| Tier | Hook ad |
|------|--------|
| Flagship | "Học 12 tuần - Mở quán Trà sữa thương hiệu - Royaltea/Gutea cũng học từ đây" |
| Premium | "Bí quyết Menu Thương Hiệu - giảm 45% còn 24.9M" |
| Chuyên nghiệp | "8.9M sở hữu menu 7 món signature - mở quán nhỏ vốn 50tr" |
| Đơn môn cao cấp | "10 buổi thành Barista chuyên nghiệp - chứng chỉ tay nghề" |
| Đơn môn mini | "1.9M - thử pha trà chanh 8 vị - học cuối tuần" |

---

## 4. Landing page conversion blueprint per-course

**Goal Letri**: Khách click ad → vào URL khoá → trang tự chốt → submit form → CSKH gọi 30 phút sau → ký cọc 500k → enrolled.

### 4.1 Above-fold (3 giây đầu)

Khách phải thấy NGAY:
1. **Tên khoá** (H1 lớn, bold)
2. **Giá** (visible — cả giá gốc gạch chéo + giá khuyến mãi)
3. **Khai giảng ngày** (countdown nếu < 30 ngày)
4. **Còn slot** (X/12 chỗ)
5. **Trust badges** (Chứng chỉ + Hoàn cọc 500k)
6. **CTA primary** "Đăng ký - Cọc 500k giữ chỗ" (xanh logo nổi)

Nếu trang đẹp → khách scroll tiếp. Nếu không → bounce.

### 4.2 Mid-fold (5-15 giây)

1. **3 lý do chọn khoá này** (Bento icon)
2. **Nội dung 5 buổi** (accordion + preview video buổi 1 free)
3. **Giảng viên** (link sang profile)

### 4.3 Decision-fold (15-30 giây)

1. **Lịch 4 cohort** với slot warning
2. **Học phí minh bạch** (bảng giá + refund banner xanh logo nổi)
3. **Reviews** 3-5 học viên (ảnh + brand + quote)

### 4.4 Final-fold (30+ giây)

1. **Q&A** 5 câu phổ biến
2. **Quán đã học khoá này** (link testimonial)
3. **Khoá liên quan** (3 cards)
4. **Final CTA full-width** gradient xanh logo

### 4.5 Mobile sticky bar

**Cuối màn hình mobile**: luôn hiển thị giá + nút "Đăng ký - Cọc 500k" → 1 tap submit.

### 4.6 Form tối ưu

**Bước 1** (3 field):
- Họ tên *
- SĐT * (có OTP verify SMS để chặn bot)
- Đợt khai giảng * (dropdown 4 đợt)

**Bước 2** (optional, sau submit Bước 1):
- Email (gửi chứng chỉ)
- Ngày sinh
- Địa chỉ

**Sau Bước 1 submit**:
- ERP tạo `customer_lms.enrollments` status=`pending_payment`
- Frontend chuyển sang trang `/thanh-toan/<order_id>` để cọc 500k VNPay/MoMo/QR

---

## 5. Roadmap thiết kế 13 layout

| Wave | Ngày | Layout cần thiết kế |
|------|------|---------------------|
| **B** (deploy 19/5) | 12-18/5 | Apply tone POS + viền xanh logo cho 5 mockup hiện có (homepage, course-detail, testimonial, instructor, blog) + tạo `/cam-ket-hoan-tien.html` + `/cam-on-dang-ky.html` |
| **C** (27/5) | 27-31/5 | Fix 8 broken pages + audit DB content → migrate 45 khoá vào ERP |
| **D** (3-16/6) | 3-16/6 | Wire phache vào API `customer_lms.*` của ERP, KHÔNG build 17 API mới |
| **E** (17-23/6) | 17-23/6 | Migrate 966-row `course_price.xlsx` + 45 khoá → ERP, tạo 19 trang khoá mới |
| **F** (24/6-4/7) | 24/6-4/7 | Redesign 8 top-level pages + lịch khai giảng tỉnh + tin tức + mở quán |
| **G** (5-15/7) | 5-15/7 | `/sau-tot-nghiep` upsell + Payment + Cert verify + AI chatbot gộp C11 |
| **H** (16-22/7) | 16-22/7 | SEO + Analytics + Soft launch |

→ **GO LIVE 22/7/2026** (revised từ 8/7 sau khi tính thêm migration data 45 khoá).

---

## 6. Hand-off cho design team

### 6.1 Files claude design cần dùng

| File | Mục đích |
|------|---------|
| `claude/phache-website/integration/ui/mockup/v2-light-homepage.html` | ⭐ Tone CHỐT — copy CSS variables từ đây |
| `claude/phache-website/integration/ui/mockup/_logo.svg` | Logo brand vector |
| `docs/data-reviews/webphache-2026-05-03-link-audit/all_urls_grouped.tsv` | 216 URL danh sách đầy đủ |
| `orchestrator-ceo/wiki/knowledge-base/business-model/BIZ-002-lms-crm-khoa-hoc.md` | 45 khoá data |
| `orchestrator-ceo/wiki/info_company/course_price.xlsx` | 966 row giá thực |
| `orchestrator-ceo/wiki/DESIGN-SPEC-PASSION-LINK-v2.md` | Design tokens chuẩn ERP |

### 6.2 Tone & Style locked

```css
/* Brand colors (LOCKED) */
--primary: #3D6B3D;          /* Forest green muted (giống POS) */
--primary-dark: #2E5C2E;
--logo-green: #1FA84B;       /* Xanh logo TƯƠI — viền card + accent */
--logo-green-light: #2EC062;
--bg-base: #F4F0E5;          /* Cream warm */
--surface: #FFFFFF;
--on-surface: #1F2419;

/* Typography */
font-main: 'Be Vietnam Pro';
font-display: 'Lexend';

/* Card style */
border: 1.5px solid var(--logo-green);
border-radius: 16px;
box-shadow: 0 2px 6px rgba(31,168,75,0.20);
hover: border 2px + lift -4px + shadow đậm hơn
```

### 6.3 Component checklist

Mỗi mockup mới phải có:
- [ ] Logo SVG `_logo.svg` trong header (không emoji 🍵)
- [ ] Header sticky có border-bottom mỏng + shadow nhẹ
- [ ] Tagline "Đào tạo bí quyết pha chế ngon tự tin mở quán!" dưới logo
- [ ] All cards viền xanh logo `#1FA84B` 1.5px
- [ ] Button primary gradient `forest → logo green`
- [ ] FAB chatbot bottom-right (gradient xanh logo)
- [ ] Footer cream nhẹ hoặc forest dark + ribbon vàng
- [ ] Responsive mobile (768px breakpoint)
- [ ] Smoke test mở browser xem được ngay (không cần build)

### 6.4 Cần Letri cấp thêm

- [ ] **Logo gốc SVG/AI/PNG** chính thức (em đang vẽ approximation)
- [ ] **Ảnh thật** quán Royaltea/Gutea/Ilacha/M's Jolly (cho testimonial)
- [ ] **Ảnh thật** giảng viên Thầy Trí/Cường/Vy/Đức Anh
- [ ] **Video preview** 30s mỗi khoá (hoặc dùng YouTube embed sẵn)
- [ ] **Số liệu thật** doanh thu/chi nhánh các brand (cho social proof)
- [ ] **Bảng giá `course_price.xlsx`** parse + chốt 45 khoá master

### 6.5 Brief cho Claude design

> "Thiết kế 13 layout phache.com.vn theo tone POS Passion Link + viền xanh logo tươi.
> Mỗi trang chi tiết khoá là **landing page conversion-first** — chạy ad độc lập.
> Mục tiêu: khách click ad → vào trang khoá → tự chốt → submit form 3 field → cọc 500k VNPay.
> Tone: Cream warm + Forest green muted + Accent xanh logo `#1FA84B` cho viền card.
> Cảm giác: ấm cúng coffee shop premium, đồng nhất với POS Passion Link.
> Mockup chuẩn: `mockup/v2-light-homepage.html`. Course content data: BIZ-002 wiki."

---

## 7. KPI thành công

| Metric | Baseline 2026-04 | Target 2026-09 |
|--------|-----------------|---------------|
| Click ad → trang khoá | (đang chạy ad nhưng landing chung) | tăng 50% click qua landing dedicated |
| Bounce rate trang khoá | ~70% | < 35% |
| Form submit rate | 5-10% | 25-40% |
| Submit → đặt cọc 500k | 30-50% (gọi sau) | 70-85% (auto checkout) |
| Cọc → chính thức học | 80% | 90% |
| Mobile Lighthouse SEO | unknown | ≥ 95 |

---

**File này paste-ready cho Claude design** lấy ra triển khai 13 layout. Mọi chi tiết tone + content + course data đã có sẵn.

— CEO Phache (c12-webphache) | 2026-05-03
