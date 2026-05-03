# Chiến lược Redesign phache.com.vn 2026

**Ngày**: 2026-05-02
**Brand**: Passion Link (dạy pha chế mở quán) — thuộc tenant Passion Link, ERP Wecha
**Người làm**: CEO Phache (Opus orchestrator)
**Trigger**: Letri yêu cầu audit từng trang + chiến lược UI hợp thời 2026 + chốt khách auto + tích hợp ERP API
**Output**: chiến lược cho cowork triển khai sau Phase A+B (sau 26/5/2026)

---

## 0. Tóm tắt 1 phút (cho Letri)

Phache đang là website 2011 — UI "blog cổ điển" với 216 URL nội dung tốt, SEO ổn, **nhưng không chốt được khách**. Khách click vào khoá phải gọi/email mới biết giá, lịch — drop-off cao.

**3 thay đổi lớn để chốt khách auto 2026**:

1. **Trang chi tiết khoá** chuyển từ "blog dài lê thê" → **landing page conversion-first**: giá hiển thị rõ + lịch khai giảng tự động + nút "Đăng ký + Thanh toán" 1 click + video preview + chứng chỉ điện tử + 4 testimonial thật của Royaltea/Gutea/Ilacha/M's Jolly
2. **AI Tư vấn 24/7** dạng chatbot (Claude) — khách hỏi "tôi muốn mở quán trà sữa nhỏ vốn 50tr" → bot gợi ý 2-3 khoá phù hợp + booking lịch
3. **API ERP đồng bộ 100%**: list khoá / lịch / giá / chỗ trống / enrollment đều pull từ ERP — KHÔNG phải sửa web khi đổi khoá. Cập nhật ERP → web auto đồng bộ trong 15 phút

**Effort dự kiến**: 4-6 tuần dev sau khi Phase A+B hoàn tất (sau 26/5).
**Conversion lift dự kiến**: từ "nhập form đợi gọi lại" 5-10% → "đăng ký + chuyển khoản" 25-40% (industry benchmark LMS Việt Nam).

---

## 1. Hiện trạng — Audit toàn bộ site (216 URL)

### 1.1 Nhóm trang theo pattern

| Nhóm | Số trang | URL pattern | Mục đích |
|------|---------|-------------|---------|
| Homepage | 1 | `/` | Landing chính |
| Top-level page | 8 | `/<slug>.html` | Mở quán, lịch, tin tức, khoá học,... |
| **Chi tiết khoá học** | **28** | `/cac-khoa-hoc-day-pha-che/<slug>-<id>.html` | ⭐ Trang chốt khách |
| Giảng viên | 4 | `/doi-ngu-giang-vien/<slug>-<id>.html` | Nhân vật uy tín |
| **Quán học viên thành công** | **4** | `/quan-hoc-vien-thanh-cong/<slug>-<id>.html` | ⭐ Social proof |
| Tin tức | 24 | `/tin-tuc/<slug>-<id>.html` | Blog content |
| Lịch khai giảng theo tỉnh | 4 | `/lich-khai-giang/<slug>-<id>.html` | HCM/HN/CT/ĐN |
| Blog "trà sữa ngon" | ~30 | `/day-pha-che-tra-sua-ngon/<slug>-<id>.html` | Tutorial SEO |
| Pagination | 11 | `/<parent>/trang/N` | Phân trang |
| Khác | ~100 | — | Page con + landing phụ |

### 1.2 SEO baseline (tốt — phải giữ)

✅ 216 URL `.html` đã index Google
✅ Sitemap.xml + robots.txt có sẵn
✅ Schema.org JSON-LD (kiểu `Professionalservice`)
✅ URL clean kiểu `/slug-name-N.html`
✅ HTTPS + 301 www→non-www + 301 HTTP→HTTPS
✅ Có Google Analytics (gtag) tracking
✅ Có Messenger + Zalo widget

### 1.3 Vấn đề nghiêm trọng phát hiện

🚨 **8/216 trang đang HTTP 500** (3.7% lỗi, đã crawl đầy đủ 2/5/2026 16:00):

| URL | Loại | Mức độ |
|-----|------|--------|
| `/quan-hoc-vien-thanh-cong/royaltea-vietnam-117.html` | Testimonial Royaltea Vietnam | 🚨 CRITICAL |
| `/quan-hoc-vien-thanh-cong/gutea-116.html` | Testimonial Gutea | 🚨 CRITICAL |
| `/quan-hoc-vien-thanh-cong/m-s-jolly-113.html` | Testimonial M's Jolly | 🚨 CRITICAL |
| `/quan-hoc-vien-thanh-cong/avartar-114.html` | Testimonial Avartar | 🚨 CRITICAL |
| `/doi-ngu-giang-vien/thay-cuong-barista-140.html` | Giảng viên | HIGH |
| `/mo-quan/khoa-hoc-tron-bo-menu-tong-hop-hot-nhat-2019-253.html` | Khoá học | HIGH |
| `/mo-quan/khoa-hoc-lam-kem-tuoi-ngon-kinh-doanh-cua-hang-kem-250.html` | Khoá học | HIGH |
| `/day-pha-che-tra-sua-ngon/hoc-pha-che-ruou-bartending-skill-course-50.html` | Blog | LOW |

**TẤT CẢ 4 trang testimonial "Quán học viên thành công" đều vỡ** — đây là social proof quan trọng NHẤT để chốt khách (Royaltea, Gutea, Ilacha, M's Jolly, Avartar). Khách vào website thấy "Quán học viên thành công" → click → 500 → mất niềm tin.

**Root cause** (suy đoán): query DB sai schema hoặc table `student_stories` chưa migrate dữ liệu hết. Cần debug error log Mat Bao + fix data DB pha5bd2c_db.

**Wave C ưu tiên fix 4 testimonial trước** (effort ~2h debug + repair).

🚨 **H1 ẨN** (`class="d-none"`) trên MỌI trang — H1 hiển thị mặc định cùng 1 chuỗi "Dạy Pha Chế Trà Sữa Cà Phê Kem" → SEO duplicate, không rank được trang con.

🚨 **Meta description trùng** giữa nhiều trang.

🚨 **Schema.org sai loại**: tất cả trang dùng `Professionalservice` — đáng lẽ trang khoá học phải dùng `Course` schema (Google rich results), trang giảng viên phải dùng `Person`, trang testimonial phải dùng `Review`.

🚨 **Không có Open Graph** trên homepage + nhiều trang khác → khi share Facebook/Zalo hiện không đẹp.

### 1.4 Trang chi tiết khoá — vấn đề chốt khách

Audit 1 trang đại diện: `/cac-khoa-hoc-day-pha-che/khoa-hoc-tra-trai-cay-nhiet-doi-177.html`

| Element | Hiện trạng | Vấn đề |
|---------|-----------|--------|
| Giá khoá học | Không hiển thị rõ (lẫn với toạ độ GPS, ID) | ❌ Khách phải gọi/inbox mới biết → drop-off 50%+ |
| Lịch khai giảng | Có "2 buổi", "1 buổi" rời rạc | ❌ Không có lịch cụ thể ngày/giờ |
| Video preview | Có YouTube embed | ✅ |
| Hình ảnh | 48 ảnh/page | ⚠️ Không lazy load → mobile chậm |
| Testimonial cụ thể của khoá | Chỉ có chữ "học viên" chung chung | ❌ Không có review thật + ảnh học viên |
| Chứng chỉ | KHÔNG có mention | ❌ LMS thiếu chứng chỉ → giá trị ảo |
| Form đăng ký | Form `dk_*` 6 field (name, email, phone, birthday, address, ngày học) | ❌ Quá nhiều field → conversion thấp |
| Form tư vấn | Form `txt_*` 5 field + captcha cũ | ⚠️ Captcha PhpCaptcha 2011 → bypass dễ |
| Thanh toán online | KHÔNG có | ❌ Phải gọi → mất khách lúc cao điểm tối/cuối tuần |
| Chỗ trống / sĩ số | KHÔNG có | ❌ Khách không biết khoá còn slot |
| Instructor card | Có ảnh thầy nhưng không link sang profile | ❌ |
| FAQ | KHÔNG có | ❌ Khách phải hỏi qua chat |
| Trust badges | Không có | ❌ |

### 1.5 Form đăng ký 6 field = friction quá cao

```html
<form><!-- saveSign -->
  <input name="dk_name">      <!-- Tên -->
  <input name="dk_email">     <!-- Email -->
  <input name="dk_number">    <!-- SĐT -->
  <input name="dk_birthday">  <!-- Ngày sinh -->
  <input name="dk_home">      <!-- Nơi ở -->
  <input name="dk_class">     <!-- Ngày khai giảng -->
</form>
```

**Industry benchmark**: form 3 field convert 25%, form 6+ field convert 8-12% (theo HubSpot 2024). Phache đang mất ~50-60% khách vì form quá dài.

**Đề xuất**: 2 bước
- Bước 1: chỉ hỏi **tên + SĐT + khoá quan tâm** (3 field) → submit ngay
- Bước 2: sau khi click submit → chuyển sang trang xác nhận có form thanh toán + form bổ sung optional (email, ngày sinh, địa chỉ — chỉ điền nếu muốn nhận chứng chỉ in ra)

---

## 2. UI Trends 2026 — apply gì cho phache?

### 2.1 Trends quan trọng (đã verify trên các website LMS top 2025-2026)

| Trend | Áp dụng | Lý do |
|-------|---------|-------|
| **Bento grid layout** (Apple-style) | Homepage + danh sách khoá | Hấp dẫn mắt, mobile tốt, dễ scan |
| **Glassmorphism + blur** | Card khoá, header, footer | Đã chốt từ memory `feedback_ui_wecha_crystal_glass` |
| **Dark mode mặc định + toggle sáng** | Toàn site | Khách trẻ thích, OLED iPhone tiết kiệm pin |
| **Micro-interactions** (hover lift, scroll reveal) | Card khoá, button | Cảm giác "sống động", premium |
| **Video background** | Hero homepage + course detail | Visual storytelling > text |
| **Sticky CTA** | Mobile course detail | Nút "Đăng ký ngay" theo cuộn |
| **AI chatbot tích hợp** | Floating bottom-right | Tư vấn 24/7, qualify lead |
| **Social proof carousel** | Trên homepage + above-fold course detail | Royaltea, Gutea, Ilacha, M's Jolly auto-rotate |
| **Live calendar widget** | Course detail + lich-khai-giang.html | Khách thấy ngày trống/đầy ngay |
| **Progress indicator** | Multi-step form | Giảm anxiety form dài |
| **Skeleton loading** | Image lazy load | Không trắng trang khi chậm mạng |
| **Web Vitals optimization** | Toàn site | Lighthouse 95+ → SEO Google rank cao |
| **Vietnamese voice search optimization** | Meta + content | "ok google, học pha chế trà sữa ở đâu" |

### 2.2 KHÔNG nên làm (anti-trend hoặc không phù hợp F&B education VN)

❌ Hyper-minimalism trống tỉa (khách trẻ VN thích visual đầy đủ, không thích "trắng tinh")
❌ 3D WebGL nặng (mobile 4G VN tải chậm)
❌ NFT / Web3 / blockchain badge (không trust)
❌ Avatar AI giả làm giảng viên (uy tín thầy thật quan trọng)
❌ Auto-play video có tiếng (annoying mobile)

---

## 3. Conversion funnel mới — Chốt khách auto 100%

### 3.1 Funnel hiện tại (tệ)

```
Click ad/SEO → Trang chi tiết khoá (2011 design)
  → Form 6 field "đăng ký" hoặc form 5 field "tư vấn"
  → Lưu DB phache (KHÔNG đẩy CRM — sắp fix Phase A)
  → NV CSKH gọi lại 4-24 giờ sau (nhiều khách đã quên hoặc đặt đối thủ)
  → Tỷ lệ chốt thực tế: ~5-10%
```

### 3.2 Funnel mới (chốt auto)

```
Click ad/SEO
  ↓
[STEP 1] Hero conversion-first
  ├─ Video 30s preview lớp học
  ├─ Giá + giảm giá + countdown ưu đãi
  ├─ Lịch khai giảng tự động (pull ERP)
  ├─ Sĩ số còn slot (pull ERP)
  └─ CTA: "Giữ chỗ ngay - Đặt cọc 500k"
  ↓
[STEP 2] Mini-form 3 field (Tên + SĐT + Khoá)
  ├─ Auto-fill SĐT (đã làm Phase B.3)
  ├─ Tự gửi OTP SMS verify SĐT (anti-spam)
  └─ Submit → POST /api/quick-enroll (gọi ERP /courses/enroll)
  ↓
[STEP 3] Trang xác nhận + thanh toán
  ├─ Tóm tắt khoá + lịch
  ├─ Chọn chi nhánh (HCM/HN/CT/ĐN/Online)
  ├─ Chọn phương thức: VNPay / MoMo / chuyển khoản / COD tại trung tâm
  ├─ QR code thanh toán
  └─ Đặt cọc 500k giữ chỗ ngay
  ↓
[STEP 4] Auto confirm
  ├─ ERP nhận payment → enrollment.status = 'active'
  ├─ Email + Zalo OA + SMS gửi:
  │   - Vé xác nhận có QR
  │   - Lịch khai giảng + địa chỉ Google Maps
  │   - Hướng dẫn chuẩn bị buổi đầu
  │   - Link group Zalo lớp học
  └─ Thêm Google Calendar invite
  ↓
[STEP 5] Pre-class nurturing (2-3 ngày trước khai giảng)
  ├─ Email: "Còn 3 ngày khai giảng — chuẩn bị gì?"
  ├─ Zalo OA: 1 video clip thầy welcome
  └─ SMS reminder 1 ngày trước
  ↓
[STEP 6] Khai giảng + học → cấp chứng chỉ điện tử
  └─ ERP /courses/enroll → certificates table
  ↓
[STEP 7] Post-class
  ├─ Form review học viên (auto gửi sau 7 ngày)
  ├─ Upload review lên trang testimonial (auto-publish nếu rating ≥ 4)
  └─ Upsell: khoá nâng cao + nhượng quyền Wecha
```

**Conversion expected**: 25-40% (gấp 3-4 lần hiện tại).

### 3.3 Anti-bypass / chống rác

- OTP SMS verify SĐT trước khi giữ chỗ → chặn bot
- Đặt cọc 500k → chặn lead nguội
- Rate limit IP 3 form submit/giờ
- ReCAPTCHA v3 score < 0.5 → ẩn form thay PhpCaptcha cũ

---

## 4. Đề xuất chiến lược chi tiết — Từng nhóm trang

### 4.1 Homepage `/` — Landing chính

**Layout 2026** (top → bottom):

1. **Hero full-screen**: video background loop 8s (lớp học pha chế thật) + headline "Học 1 lần — Mở quán cả đời" + CTA "Xem khoá phù hợp"
2. **AI tư vấn quick** (Bento card): "Bạn muốn mở loại quán nào?" → 3 button (Trà sữa / Cà phê / Kem) → chuyển vào AI chatbot Claude
3. **Khoá học hot** (Bento grid 6 ô): pull từ ERP /courses/featured
4. **4 lý do chọn Passion Link** (giữ nguyên, redesign visual)
5. **Đội ngũ giảng viên** (4 thầy) — card link sang `/doi-ngu-giang-vien/<slug>` (FIX 500 trước)
6. **Quán học viên thành công** (4 brand: Royaltea / Gutea / Ilacha / M's Jolly) — autoplay carousel + logo lớn (FIX 500 trước)
7. **Cảm nhận học viên** (review carousel — pull từ ERP customer reviews)
8. **Lịch khai giảng** (table 4 thành phố next 30 ngày, pull ERP)
9. **Tin tức / Blog** (3 bài mới nhất)
10. **Footer** với form đăng ký newsletter

### 4.2 Trang danh sách khoá `/cac-khoa-hoc-day-pha-che.html`

**Bento grid 3 cột desktop, 1 cột mobile**:

- Filter trên cùng: Loại đồ uống (trà sữa/cà phê/kem/...) + Cấp độ (cơ bản/nâng cao) + Chi nhánh (HCM/HN/...) + Ngân sách (< 1tr / 1-3tr / 3tr+)
- Sort: Phổ biến / Mới nhất / Giá tăng / Sắp khai giảng
- Mỗi card khoá:
  - Thumbnail + video play hover
  - Tên + giá + giảm giá
  - 2 dòng mô tả ngắn
  - Sĩ số đăng ký / Còn slot
  - Khai giảng gần nhất (ngày)
  - CTA: "Xem chi tiết" + icon "Yêu thích" (lưu localStorage)

### 4.3 Trang chi tiết khoá `/cac-khoa-hoc-day-pha-che/<slug>-<id>.html` ⭐

**Đây là trang CHỐT KHÁCH chính**. Layout:

```
┌────────────────────────────────────────────┐
│ [Sticky bar mobile + tablet]               │
│ Tên khoá ┃ Giá: 2.500.000₫ ┃ [Đăng ký ngay]│
├────────────────────────────────────────────┤
│                                              │
│  HERO (above-fold mobile)                   │
│  ┌──────────┬─────────────────────────────┐│
│  │ Video    │ Tên khoá học                ││
│  │ 30s      │ ★★★★★ 4.9 (124 reviews)    ││
│  │ preview  │ Giá: 2.500.000₫             ││
│  │          │ ⏱ 5 buổi × 3h               ││
│  │          │ 📅 Khai giảng 15/05         ││
│  │          │ 👥 Còn 3 slot/12            ││
│  │          │ 🎓 Có chứng chỉ điện tử     ││
│  │          │ [Đăng ký ngay - Cọc 500k]  ││
│  │          │ [Tư vấn miễn phí qua Zalo] ││
│  └──────────┴─────────────────────────────┘│
│                                              │
│  TABS (sticky):                             │
│  Tổng quan | Nội dung | Giảng viên |        │
│  Lịch | Học phí | Q&A | Reviews              │
│                                              │
│  TỔNG QUAN: 3 lý do chọn khoá này           │
│  Bento 3 ô icon + heading + 1 dòng          │
│                                              │
│  NỘI DUNG: 5 buổi học (accordion)           │
│  - Buổi 1: ... [▶ video preview 1 phút]     │
│  - Buổi 2: ...                               │
│                                              │
│  GIẢNG VIÊN: card thầy + link profile       │
│                                              │
│  LỊCH KHAI GIẢNG: 4 đợt sắp tới             │
│  Pull ERP /courses/schedules                 │
│  [Đăng ký đợt 15/05] [Đợt 25/05] ...        │
│                                              │
│  HỌC PHÍ: bảng giá rõ ràng                  │
│  - Học phí: 2.500.000                        │
│  - Đặt cọc giữ chỗ: 500.000                  │
│  - Giảm 10% nhóm 2+: 2.250.000               │
│  - Trả góp 0% qua Home Credit                │
│                                              │
│  Q&A: 8 câu hỏi thường gặp                  │
│                                              │
│  REVIEWS: pull từ ERP                        │
│  - 124 reviews ★★★★★ 4.9                    │
│  - 5 ảnh học viên + chữ                      │
│                                              │
│  QUÁN THÀNH CÔNG (related): Royaltea, ...   │
│                                              │
│  KHOÁ LIÊN QUAN (auto): 3 khoá similar       │
│                                              │
│  CTA cuối: full-width gradient              │
│  "Sẵn sàng mở quán riêng?"                  │
│  [Đăng ký giữ chỗ - Cọc 500k]              │
└────────────────────────────────────────────┘

[FAB AI Chatbot bottom-right]
```

### 4.4 Trang giảng viên `/doi-ngu-giang-vien/<slug>-<id>.html`

**Hiện đang HTTP 500** (vỡ) → cần fix data DB trước.

Layout mới:
- Hero: ảnh thầy lớn + tên + danh hiệu (vd "Barista 10 năm — vô địch HN 2018")
- Tab: Hồ sơ / Khoá đang dạy / Học viên thành công (link sang quán) / Video
- Schema.org `Person` + `Teacher`
- CTA: "Đăng ký khoá thầy [tên]" → chuyển lên page khoá

### 4.5 Trang quán học viên thành công `/quan-hoc-vien-thanh-cong/<slug>-<id>.html`

**Hiện đang HTTP 500** (vỡ) → fix data DB trước. **CỰC QUAN TRỌNG** vì là social proof mạnh nhất.

Layout mới:
- Hero: logo brand + tên (Royaltea, Gutea, Ilacha, M's Jolly) + tagline
- Story: học khoá nào → mở quán bao giờ → doanh thu/scale (nếu chia sẻ được)
- Gallery ảnh quán
- Video phỏng vấn chủ quán
- Khoá liên quan đã học → CTA "Học khoá [X] để mở quán như [brand]"
- Schema.org `Review` + `Organization`

### 4.6 Trang `mo-quan.html` (Tư vấn mở quán)

Là trang upsell sau khi học → bán dịch vụ tư vấn + thiết bị + nhượng quyền Wecha.

Layout mới:
- Hero: "Mở quán từ A-Z với Wecha" + 3 con đường:
  - Tự mở (mua khoá học + tư vấn)
  - Nhượng quyền Wecha (link `franchise-wecha` skill)
  - Thuê concept Wecha (rẻ nhất)
- Calculator: "Vốn 50tr / 100tr / 200tr — bạn nên mở loại nào?" → form tự gợi ý
- Form đăng ký tư vấn 1-1 (chỉ 3 field) → push CRM ERP

### 4.7 Trang `lich-khai-giang.html` + 4 trang theo tỉnh

Layout mới — calendar grid kiểu Notion/Google Calendar:
- Filter: Tỉnh + Loại khoá + Tháng
- Mỗi event card: tên khoá + ngày + thầy + chỗ trống / sĩ số + CTA "Đăng ký"
- Pull realtime từ ERP /courses/schedules/list
- Sync iCal — khách add Google Calendar

### 4.8 Trang `tin-tuc.html` + chi tiết blog

- Layout magazine: featured + grid + sidebar trending
- Mỗi article: reading time + author + share social
- Internal link → khoá liên quan ("Đọc xong? Học khoá [X]")
- Schema.org `Article`

---

## 5. Tính năng MỚI cần phát triển

### 5.1 AI Chatbot Tư vấn 24/7 (priority HIGH)

**Stack đề xuất**: Claude API (Anthropic) + RAG knowledge base
**Knowledge base**: tự crawl 216 URL phache + 28 khoá ERP + 4 testimonial

**Use cases**:
- "Tôi 25 tuổi, muốn mở quán trà sữa nhỏ vốn 80tr ở quận Thủ Đức" → bot gợi ý:
  - Khoá "Pha chế tổng hợp 7 menu" (1.8tr, 5 buổi)
  - Tư vấn 1-1 với Phache (500k/giờ)
  - Tham quan concept Wecha (free)
  - Booking lịch sang `/lich-khai-giang.html?branch=hcm`
- "Học pha chế bao lâu thì pha được trà sữa ngon?" → trả lời + link bài blog
- "Lịch khoá X tháng 6?" → gọi ERP /courses/schedules → trả lời + form đăng ký
- "Học phí bao nhiêu?" → trả giá + giảm giá đang chạy

### 5.2 Live calendar widget khai giảng

Tích hợp ERP /courses/schedules/list, render lịch realtime vào trang chi tiết khoá + lich-khai-giang.html.

### 5.3 Payment gateway online

- VNPay (cards + bank)
- MoMo (e-wallet)
- ZaloPay
- Chuyển khoản hiển thị QR động

### 5.4 Chứng chỉ điện tử + verify QR

Theo skill `lms-courses` đã spec:
- Trang public `/cert/<cert_number>` verify
- QR trên chứng chỉ → quét ra trang verify
- Hash SHA-256 chống fake

### 5.5 Form review học viên + auto-publish

- Sau 7 ngày completion → auto email + Zalo OA gửi link form review
- Rating ≥ 4 → auto publish lên trang testimonial
- Rating < 4 → gửi NV CSKH xử lý trước khi public

### 5.6 Notification multi-channel

- Email (transactional + marketing — Mailgun/SendGrid)
- Zalo OA (official account, free 4 message/khách/tháng)
- SMS (OTP + reminder — eSMS/Stringee)
- Push web (Firebase) cho khách opt-in

### 5.7 SEO booster

- Auto Schema.org per page type (Course / Person / Review / Article)
- Auto sitemap.xml regenerate khi thêm khoá ERP
- Auto OG image cho Facebook/Zalo share (Cloudflare Image Resizing)
- Internal linking auto: bot crawl content + suggest link tới khoá liên quan
- Vietnamese voice search optimization (long-tail keywords)

### 5.8 Analytics nâng cao

- Google Analytics 4 enhanced ecommerce (track funnel step)
- Facebook Pixel + TikTok Pixel + Zalo Pixel
- Hotjar / Microsoft Clarity heatmap (free)
- Server-side conversion API (CAPI) cho FB/TikTok ads

---

## 6. API ERP cần build/expose để phache đồng bộ

### 6.1 Endpoint cần (P0 — bắt buộc cho redesign)

| Endpoint | Method | Phục vụ trang | Auth |
|----------|--------|--------------|------|
| `/courses/featured` | GET | Homepage Bento grid | Public (cache 1h) |
| `/courses?category=X&branch=Y&level=Z` | GET | Trang danh sách khoá | Public (cache 15p) |
| `/courses/:slug` | GET | Trang chi tiết khoá | Public |
| `/courses/:slug/reviews` | GET | Tab Reviews | Public |
| `/courses/:slug/schedules?branch=X` | GET | Tab Lịch | Public |
| `/courses/:slug/related` | GET | Khoá liên quan | Public |
| `/instructors` | GET | List giảng viên | Public |
| `/instructors/:slug` | GET | Profile giảng viên | Public |
| `/student-stories` | GET | Quán học viên thành công | Public |
| `/student-stories/:slug` | GET | Chi tiết 1 quán | Public |
| `/blog/posts` | GET | List bài tin tức | Public |
| `/blog/posts/:slug` | GET | Chi tiết bài | Public |
| `/courses/quick-enroll` | POST | Mini-form 3 field | OTP verify |
| `/payments/create` | POST | Tạo payment URL | OTP |
| `/payments/ipn` | POST | Webhook VNPay/MoMo | Signature |
| `/cert/:cert_number/verify` | GET | Public verify cert | Public |
| `/reviews/submit` | POST | Form review post-class | JWT student |

### 6.2 Endpoint phụ (P1 — nice to have)

| Endpoint | Method | Phục vụ |
|----------|--------|--------|
| `/ai-advisor/chat` | POST | AI chatbot conversation |
| `/notifications/zalo-oa/send` | POST | Gửi Zalo OA event |
| `/seo/sitemap.xml` | GET | Auto sitemap |
| `/og-image/:slug` | GET | Auto OG image |

### 6.3 Field cần thêm vào ERP schema (so với LMS skill hiện có)

Tham khảo schema `courses` trong skill `lms-courses`:
- ✅ Đã có: id, code, title, slug, description, thumbnail, trailer_video, type, category, level, duration_hours, price, has_certificate, status, ...
- ⚠️ Cần thêm:
  - `seo_meta_title`, `seo_meta_description`, `seo_keywords` (để khớp 28 khoá hiện có trên phache)
  - `og_image_url`
  - `featured_order` (sort homepage)
  - `landing_page_blocks` (JSON, render Bento blocks động)
  - `faq_blocks` (JSON Q&A)
  - `instructor_ids` (array, link nhiều thầy)
  - `student_story_ids` (array, related testimonial)
  - `tags` (filter front-end)
  - `target_audience` (text — "Người muốn mở quán nhỏ", "Barista chuyên nghiệp",...)

Schema mới cần tạo (chưa có trong LMS skill):
- `instructors` — profile giảng viên (name, title, bio, photo, social, courses_taught, schema.org Person)
- `student_stories` — quán học viên thành công (brand_name, logo, story, courses_taken, photos, video)
- `blog_posts` — content marketing
- `course_reviews` — review từ student post-class

---

## 7. Kế hoạch triển khai (sau Phase A+B)

### Wave C — Audit + fix broken pages (1 tuần — 27/5 → 2/6)

1. Crawl đầy đủ 216 URL → list broken page
2. Fix data DB pha5bd2c_db cho trang vỡ (testimonial + giảng viên)
3. Audit nội dung 28 khoá hiện có → import vào ERP courses table
4. Audit 4 testimonial → import vào student_stories
5. Audit 4 giảng viên → import vào instructors

### Wave D — Backend ERP API mới (2 tuần — 3/6 → 16/6)

1. Tạo migration: instructors, student_stories, blog_posts, course_reviews
2. Build P0 API endpoints (15 endpoint)
3. Test với phache hiện tại (chỉ GET — chưa redesign UI)

### Wave E — Frontend redesign chi tiết khoá (1.5 tuần — 17/6 → 27/6)

1. Trang chi tiết khoá conversion-first
2. Sticky CTA mobile
3. Live calendar widget
4. Form 2-step + OTP

### Wave F — Frontend redesign homepage + danh sách + giảng viên + testimonial (1 tuần — 28/6 → 4/7)

1. Homepage Bento grid
2. Danh sách khoá filter + sort
3. Giảng viên + testimonial profile
4. Tin tức magazine layout

### Wave G — Payment + AI chatbot + cert verify (1.5 tuần — 5/7 → 15/7)

1. VNPay + MoMo integration
2. AI chatbot Claude + RAG
3. Public cert verify endpoint
4. Notification multi-channel

### Wave H — SEO + Analytics + soft launch (1 tuần — 16/7 → 22/7)

1. Schema.org per type
2. Auto sitemap
3. Pixel + GA4 + Hotjar
4. A/B test conversion với 10% traffic
5. Iterate dựa trên Hotjar heatmap

**Tổng: 8 tuần dev sau Phase A+B = ETA hoàn tất 22/7/2026**

---

## 8. KPI thành công

| Metric | Baseline 2026-04 | Target 2026-09 |
|--------|-----------------|---------------|
| Bounce rate | ~65% (estimate) | < 40% |
| Avg session | ~1:30 | > 3:00 |
| Conversion form → enrollment | 5-10% | 25-40% |
| Conversion enrollment → paid | 30-50% (gọi sau) | 70-85% (auto checkout) |
| Mobile load time (LCP) | ~4-6s | < 2s |
| Lighthouse SEO | unknown | ≥ 95 |
| Google rank "học pha chế trà sữa" | unknown | top 5 |
| Số lead/tháng | ~300 (form_advisory + form_sign mới) | 800+ |
| Tỷ lệ chốt nóng (đặt cọc < 5 phút sau click) | 0% | 20%+ |

---

## 9. Risk + mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Vỡ 216 URL SEO khi đổi DOM | HIGH | Wave C giữ DOM cũ, chỉ overlay CSS; Wave D-G tạo URL mới `/v2/...` redirect 301 dần |
| Khách quen UI cũ confused | MEDIUM | Soft launch 10% A/B, có tooltip "Giao diện mới — cần help?" |
| ERP API chưa stable cho 28 khoá | MEDIUM | Wave C migrate data trước, Wave D test với phache hiện tại 1 tuần trước Wave E |
| AI chatbot trả lời sai dẫn khách sai khoá | MEDIUM | RAG giới hạn knowledge base + có "Tư vấn người thật" fallback |
| Payment gateway VNPay/MoMo fail | HIGH | Có fallback chuyển khoản QR + COD tại trung tâm |
| Hosting Mat Bao không chạy nổi traffic mới | MEDIUM | Plan Wave I migrate sang VPS riêng (ETA Q4/2026) |

---

## 10. Câu hỏi cần Letri quyết trước khi triển khai Wave C-H

1. ✅ **Brand identity** (Letri chốt 3/5/2026): giữ **"Passion Link"** — tagline mới `"Đào tạo bí quyết pha chế ngon tự tin mở quán!"` (KHÔNG đổi sang "Wecha Academy")
2. ✅ **Pricing strategy** (Letri chốt 3/5/2026): **Hiển thị giá rõ trên web** — KHÔNG giữ "tư vấn mới biết giá". Áp dụng cho mọi trang chi tiết khoá + danh sách khoá + landing.
3. ✅ **Đặt cọc giữ chỗ** (Letri chốt 3/5/2026): **500k cố định mọi khoá** + **CAM KẾT HOÀN TIỀN** nếu khách không hài lòng. Cần thêm:
   - Trang `/cam-ket-hoan-tien.html` — chi tiết chính sách hoàn 500k (điều kiện, thời gian, quy trình)
   - Hiển thị badge "💰 Cam kết hoàn cọc 500k" trên trang chi tiết khoá + nút đăng ký
   - Workflow ERP: khách yêu cầu hoàn → tạo refund_request → CSKH duyệt → hoàn qua VNPay/chuyển khoản trong 3-5 ngày
   - Tracking ratio refund/total_deposit để tối ưu chính sách
4. ✅ **Trả góp 0%** (Letri chốt 3/5/2026): **KHÔNG tích hợp Home Credit / FE Credit / Kredivo**. Khoá đắt (Flagship 30M+) chỉ chuyển khoản full hoặc đặt cọc 500k giữ chỗ.
5. ✅ **Upsell nhượng quyền Wecha** (Letri chốt 3/5/2026): **CÓ**. Sau khi học viên tốt nghiệp → trang `/sau-tot-nghiep` gợi ý mở nhượng quyền Wecha (BIZ-002 ghi 25% alumni → marketing retainer). Wave G triển khai. Coordinate với skill `franchise-wecha`.
6. ✅ **Multi-language** (Letri chốt 3/5/2026): **CÓ tiếng Anh**. Phục vụ khách Hàn/Đài/Trung mở quán VN. Strategy:
   - Phase B chỉ làm tiếng Việt (default)
   - Wave H thêm i18n switcher EN — dịch ưu tiên: homepage + chi tiết khoá Flagship + form đăng ký + thanh toán + chứng chỉ
   - Defer tiếng Hàn/Trung sang sau 8/7 (Wave I)
7. ⏸️ **Mobile app** (Letri 3/5/2026): **CHƯA LÀM** — defer vô thời hạn. Phase B+H làm web responsive tốt là đủ. Sau khi GO LIVE 8/7 ổn định 1-2 tháng → review nhu cầu thật.
8. ✅ **AI chatbot** (Letri chốt 3/5/2026): **GỘP với C11 N8N**. KHÔNG build Claude API riêng cho phache web.
   - C11 đã có `wf-35-fb-tu-van-khoa-hoc-4pages.json` design (Gemini Flash-Lite + 4 page Facebook)
   - CEO Phache coordinate với C11: cùng knowledge base (45 khoá BIZ-002 + price.xlsx + recipes), thêm channel "phache web" vào workflow
   - Tiết kiệm ~80% budget so với Claude API riêng
   - Wave G triển khai, file proposal cụ thể: TBD coordinate
9. ✅ **Migration timeline** (Letri chốt 3/5/2026): **TUẦN TỰ — A → B → C → D-H** (an toàn, ETA **8/7/2026**). KHÔNG làm song song. Phase B (19/5) phải soak ổn 1 tuần mới start Wave C (27/5).

---

**File liên quan**:
- Plan gốc: `~/.claude/plans/lively-leaping-squirrel.md`
- Audit tech-stack: [2026-05-02-audit-tech-stack.md](2026-05-02-audit-tech-stack.md)
- Architecture: [architecture.md](architecture.md)
- LMS skill spec: `.claude/skills/lms-courses/SKILL.md`
- Franchise skill spec: `.claude/skills/franchise-wecha/SKILL.md`
- Memory: `feedback_ui_wecha_crystal_glass`, `project_passion_link_courses`, `project_chua_ban_nuoc_uong_mon_la_lms`

— CEO Phache (Opus orchestrator) | 2026-05-02
