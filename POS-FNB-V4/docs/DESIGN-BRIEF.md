# DESIGN-BRIEF.md — POS-FNB v4 UI/UX (Brand Wecha)

> **Sprint Design 0.5** — chốt UI v4 trước khi vào Sprint 1 backend.
> **Letri chốt 2026-05-01**: REDESIGN UI để đồng bộ với brand Wecha (Vua An Toàn).

---

## 1. Vấn đề UI v3 hiện tại

So với brand chính thức Wecha (đã áp dụng cho LMS-English), POS-FNB v3 lệch hoàn toàn:

| Yếu tố | LMS-English (chuẩn Wecha) | POS-FNB v3 (lệch) |
|---|---|---|
| Primary color | Moss Green `#4CAF50` | Indigo `#6366f1` ❌ |
| Secondary | Coffee `#C4916A` | Purple `#8b5cf6` ❌ |
| Accent | Tea Gold `#D4A373` | Emerald `#10b981` ❌ |
| Background | Ảnh trà từ phache.com.vn | Navy gradient `#080c18` ❌ |
| Font main | Be Vietnam Pro | Segoe UI ❌ |
| Font display | Lexend | (không có) ❌ |
| Tone | Trà truyền thống, nâu xanh ấm | Tech corporate lạnh ❌ |

→ **Mục tiêu v4**: copy y nguyên design system từ LMS-English, áp cho POS-FNB.

---

## 2. Wecha Crystal Glass Style (chính thức)

### 2.1 Color tokens (CSS variables)

```css
:root {
  /* Primary — Moss Green (matcha trà) */
  --primary:        #4CAF50;
  --primary-light:  #6FCF74;
  --primary-dark:   #3A8F00;

  /* Secondary — Coffee/Earthy (nâu cà phê) */
  --secondary:        #C4916A;
  --secondary-light:  #D4A882;
  --secondary-dark:   #E8A96A;

  /* Accent — Tea/Gold (vàng trà cao cấp) */
  --accent:        #D4A373;
  --accent-light:  #FFC107;

  /* Brand semantic */
  --brand-green:       #3A8F00;
  --brand-green-light: #4CAF50;
  --brand-green-dark:  #2F6F00;
  --brand-brown:       #8B5E3C;
  --brand-brown-light: #A67C52;
  --brand-brown-dark:  #6B4226;
  --brand-gold:        #D4A373;
  --brand-gold-light:  #FFC107;
  --brand-navy:        #1a365d;

  /* Glass effect — Water Droplet */
  --glass-bg:     rgba(255,255,255,0.10);
  --glass-effect: blur(28px) saturate(180%) brightness(1.08);
  --glass-border: 1px solid rgba(255,255,255,0.22);

  /* Text on glass */
  --text-primary:   rgba(255,255,255,0.92);
  --text-secondary: rgba(255,255,255,0.70);
  --text-light:     rgba(255,255,255,0.82);
  --text-muted:     rgba(255,255,255,0.52);

  /* Shadow */
  --shadow-soft:  0 10px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08);
  --shadow:       0 10px 30px rgba(0,0,0,0.10);
  --shadow-hover: 0 20px 60px rgba(0,0,0,0.20);

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;

  /* Layout */
  --sidebar-width: 260px;
  --header-height: 60px;

  --transition: all 0.3s ease;
}
```

### 2.2 Background (ảnh thật Wecha)

```css
body {
  background:
    url('https://phache.com.vn/upload/gallery/file-2026-04-01t153432-171.jpg')
    center/cover no-repeat fixed;
}
body::before {
  /* Lớp tối 22% phủ toàn bộ để chữ dễ đọc */
  content: '';
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.22);
  z-index: 0;
}
```

### 2.3 Font

```css
@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700;800&family=Lexend:wght@500;600;700;800&display=swap');

:root {
  --font-main: 'Be Vietnam Pro', -apple-system, sans-serif;  /* body */
  --font-display: 'Lexend', sans-serif;                       /* h1, h2 */
}
```

⚠️ **Apps Script CSP**: Google fonts CDN `fonts.googleapis.com` đã được whitelist → OK dùng được. Nếu sau này tách ra hosting riêng phải embed font base64.

### 2.4 Glass card pattern

```css
.glass-card {
  background: var(--glass-bg);
  backdrop-filter: var(--glass-effect);
  -webkit-backdrop-filter: var(--glass-effect);
  border: var(--glass-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-soft);
  padding: 20px;
  transition: var(--transition);
}
.glass-card:hover {
  box-shadow: var(--shadow-hover);
  transform: translateY(-2px);
}
```

---

## 3. Trang phải có (port từ v3 + redesign)

| # | Trang | Mục đích | Sprint port logic |
|---|---|---|---|
| 1 | **Login + Wizard** | Đăng nhập + onboarding 4 bước (password / quán / nhóm ngành / chi nhánh) | 1 |
| 2 | **POS bán hàng** | Giỏ hàng, chọn món, thanh toán, áp KM, in bill | 3 |
| 3 | **Thuế & Cảnh báo** | 4 mốc cảnh báo NĐ 141 + 2 cách tính + dự phóng ngày/tuần/tháng/quý | 2 |
| 4 | **Báo cáo doanh thu** | Doanh thu/lợi nhuận theo kỳ + chart | 5 |
| 5 | **Quản lý menu** | CRUD món + công thức + giá vốn | 3 |
| 6 | **Kho NL/BTP** | Tồn kho + nhập/xuất + cảnh báo dưới ngưỡng | 3 |
| 7 | **Khách hàng VIP** | Tích điểm + hạng | 3 |
| 8 | **Khuyến mãi** | CRUD KM + áp dụng | 3 |
| 9 | **Thu chi** | Sổ thu chi tay | 5 |
| 10 | **Cài đặt quán** | Tên quán, sđt, logo, chi nhánh | 1 |
| 11 | **Hệ thống** ⭐ | Link sang HRM/ERP/Phachê (theo yêu cầu Letri) | 4 |
| 12 | **Admin** | Quản lý user trong quán | 1 |

---

## 4. Mockup demo Sprint Design 0.5

Em sẽ tạo **3 file HTML standalone** anh mở browser xem ngay:

```
POS-FNB-V4/
├── apps-script-client/
│   └── mockup/
│       ├── 01-login-wizard.html      # Đăng nhập + wizard 4 bước
│       ├── 02-pos-banhang.html       # POS bán hàng (chính)
│       └── 03-thue-canhbao.html      # Thuế + cảnh báo NĐ 141
```

Mỗi file:
- HTML standalone, mở local browser (file://) xem được ngay
- Inline CSS (giống Apps Script include style)
- Mock data sẵn để demo (không gọi API)
- Comment tiếng Việt rõ ràng từng section
- Responsive desktop + tablet (khách F&B dùng iPad/laptop tại quầy)

→ Letri review xong, em sang Sprint 1 backend với UI brief đã chốt.

---

## 5. Logo + brand assets

### 5.1 Logo

⏳ **Cần Letri cấp**:
- Logo Wecha (PNG/SVG, transparent, ≥512×512)
- Logo Vua An Toàn (PNG/SVG)
- Favicon 32×32 + 192×192

→ **Tạm thời** em dùng emoji 🍵 + chữ "Wecha" font Lexend cho mockup, anh thay logo thật sau.

### 5.2 Hình ảnh sản phẩm

- Background trang Login + Splash dùng ảnh trà từ phache.com.vn (đã có URL)
- Empty state (chưa có đơn hàng): minh hoạ ly trà nhẹ nhàng

### 5.3 Slogan đề xuất

- "Bán hàng dễ — Quản thuế nhàn"
- "POS thông minh cho quán F&B Việt"
- "Mua 1 lần, dùng trọn đời — 799k"

→ Letri chốt slogan để em dùng trên Login + landing.

---

## 6. Responsive breakpoints

```
Mobile:  < 768px   (nhân viên dùng điện thoại order tại bàn)
Tablet:  768-1199  (iPad tại quầy thanh toán) ← chính
Desktop: ≥ 1200px  (chủ quán xem báo cáo trên laptop)
```

POS bán hàng tối ưu **tablet portrait + landscape**.

---

## 7. Dark mode (memory rule bất biến)

Theo memory `feedback_dark_mode_must_be_dark`:
- 🌙 = TỐI thật (background đen 100%, không phải trắng giả tối)
- ☀️ = SÁNG thật
- KHÔNG động `maxglass-light`
- Test cả 2 theme trước deploy

Wecha Crystal Glass Style mặc định là **dark** (background ảnh + overlay đen 22%). Light mode em sẽ làm version riêng (background nâu nhạt #f2ede4 như LMS-English đã có).

---

## 8. Không gian Apps Script (constraint)

| Hạn chế | Giải pháp |
|---|---|
| HTML inline trong Apps Script include | OK, KieuDang.html chứa toàn bộ CSS |
| KHÔNG load CDN ngoài (CSP block) | Google Fonts OK (whitelist), Tailwind ❌ → CSS thuần |
| Iframe modal max 1300×820 | Layout responsive trong khung này |
| KHÔNG dùng React/Vue runtime ngoài | Vanilla JS + template string, có sẵn pattern v3 |
| HtmlService có quirks về backdrop-filter Safari iOS | Test riêng iOS, fallback solid bg nếu không support |

---

## 9. Next step

Sau khi anh OK DESIGN-BRIEF này:

1. Em build 3 mockup HTML demo (mục 4) — anh mở browser xem đẹp không
2. Anh duyệt mockup → em copy CSS sang KieuDang.html bản v4
3. Sang Sprint 1 backend song song với Sprint 4 port HTML SPA sang skin mới
