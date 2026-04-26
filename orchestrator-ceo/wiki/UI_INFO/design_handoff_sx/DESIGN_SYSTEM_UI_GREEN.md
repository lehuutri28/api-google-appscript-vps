# 🎨 Passion Link ERP — Design System

> Phiên bản: 1.0 · Ngày: 25/04/2026  
> Thương hiệu: **Passion Link** · Sản phẩm: **Hệ thống ERP F&B / B2B / Đào tạo**

---

## 1. TRIẾT LÝ THIẾT KẾ

**"Cổ kính · Tin cậy · Hiện đại"**

Giao diện lấy cảm hứng từ vật liệu **đồng, đá, gỗ tối màu** — gợi cảm giác vững chắc, truyền thống và đáng tin. Kết hợp kỹ thuật **glassmorphism** để tạo chiều sâu và cảm giác cao cấp. Phù hợp với doanh nghiệp F&B Việt Nam muốn thể hiện uy tín và bản sắc riêng.

---

## 2. MÀU SẮC (Color Palette)

### 2.1 Màu nền (Background)
```
--bg-base:        #0d1a0e   /* Đen xanh rêu đậm — nền chính */
--bg-surface:     #152116   /* Xanh rêu tối — nền card/panel */
--bg-overlay:     rgba(15, 25, 15, 0.72)  /* Glassmorphism overlay */
--bg-image:       url('coins-bg.jpg')     /* Background ảnh đồng tiền cổ */
```

### 2.2 Màu chữ (Text)
```
--text-heading:   #C9A84C   /* Vàng amber — tiêu đề chính, accent text */
--text-primary:   #E8E0D0   /* Trắng kem — nội dung chính */
--text-secondary: #9A9080   /* Xám nâu — mô tả phụ, nhãn */
--text-muted:     #5A5448   /* Xám tối — placeholder, disabled */
```

### 2.3 Màu thương hiệu (Brand)
```
--brand-gold:     #C9A84C   /* Vàng cổ — chủ đạo */
--brand-green:    #3A6B2A   /* Xanh rêu — CTA chính */
--brand-green-light: #4CAF50  /* Xanh lá — status active, thành công */
--brand-amber:    #D4813A   /* Cam amber — cảnh báo nhẹ */
```

### 2.4 Màu trạng thái (Status)
```
--status-success: #4CAF50   /* Xanh lá — online, đang hoạt động */
--status-warning: #F5A623   /* Cam — cần chú ý */
--status-error:   #E53935   /* Đỏ — lỗi, nguy hiểm */
--status-info:    #42A5F5   /* Xanh dương — thông tin */
--status-offline: #757575   /* Xám — offline */
```

### 2.5 Màu viền & hiệu ứng (Border & Glow)
```
--border-card:    rgba(90, 130, 60, 0.35)   /* Viền card xanh rêu */
--border-input:   rgba(120, 150, 80, 0.40)  /* Viền input */
--glow-gold:      0 0 12px rgba(201,168,76,0.25)   /* Glow vàng */
--glow-green:     0 0 16px rgba(58,107,42,0.40)    /* Glow xanh rêu */
```

---

## 3. TYPOGRAPHY

### 3.1 Font Family
```css
/* Font chính — tiêu đề, UI labels */
--font-display: 'Be Vietnam Pro', 'Nunito', sans-serif;

/* Font nội dung — bảng, form, mô tả */
--font-body: 'Be Vietnam Pro', 'Nunito', sans-serif;

/* Font số liệu — doanh thu, số lượng */
--font-mono: 'JetBrains Mono', 'Courier New', monospace;
```

### 3.2 Thang cỡ chữ (Type Scale)
| Token        | Size  | Weight | Dùng cho |
|---|---|---|---|
| `--text-2xl` | 28px  | 700    | Tiêu đề trang (POS BÁN HÀNG) |
| `--text-xl`  | 22px  | 600    | Tiêu đề modal, section |
| `--text-lg`  | 18px  | 600    | Tiêu đề card |
| `--text-md`  | 15px  | 400    | Nội dung chính |
| `--text-sm`  | 13px  | 400    | Label, tag, mô tả phụ |
| `--text-xs`  | 11px  | 500    | Badge, caption, meta |

### 3.3 Quy tắc chữ
- Tiêu đề trang: **UPPERCASE** + màu `--text-heading` (vàng)
- Sub-heading: Màu trắng kem, không in hoa
- Số liệu quan trọng: Font mono, cỡ lớn, màu trắng
- Nhãn tab/nav: UPPERCASE, letter-spacing 0.08em

---

## 4. KHOẢNG CÁCH (Spacing Scale)
```
--space-1:   4px
--space-2:   8px
--space-3:   12px
--space-4:   16px
--space-5:   20px
--space-6:   24px
--space-8:   32px
--space-10:  40px
--space-12:  48px
```

### Quy tắc padding
- Card nội dung: `24px`
- Modal: `28px 32px`
- Input: `12px 16px`
- Button: `10px 20px` (nhỏ) · `12px 24px` (thường) · `14px 32px` (lớn)
- Bottom nav: `14px 0`

---

## 5. BORDER RADIUS
```
--radius-sm:   6px    /* Tag, badge */
--radius-md:   10px   /* Input, button */
--radius-lg:   14px   /* Card */
--radius-xl:   20px   /* Modal, panel lớn */
--radius-full: 999px  /* Pill — nav bar, status bar */
```

---

## 6. HIỆU ỨNG (Effects)

### 6.1 Glassmorphism — Công thức chuẩn
```css
/* Card chuẩn */
.glass-card {
  background: rgba(15, 28, 15, 0.70);
  backdrop-filter: blur(16px) saturate(1.4);
  -webkit-backdrop-filter: blur(16px) saturate(1.4);
  border: 1px solid rgba(90, 130, 60, 0.35);
  border-radius: 14px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.40),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

/* Modal / Dialog */
.glass-modal {
  background: rgba(18, 32, 18, 0.88);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(100, 150, 70, 0.40);
  border-radius: 20px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.60);
}

/* Input field */
.glass-input {
  background: rgba(10, 22, 10, 0.65);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(120, 160, 80, 0.40);
  border-radius: 10px;
}
```

### 6.2 Background
```css
.page-bg {
  background-image: url('coins-bg.jpg');
  background-size: cover;
  background-position: center;
  /* Thêm overlay tối để chữ dễ đọc */
  position: relative;
}
.page-bg::before {
  content: '';
  position: absolute; inset: 0;
  background: rgba(5, 12, 5, 0.55);
}
```

### 6.3 Glow & Shadow
```css
/* Viền sáng nhẹ — active card */
box-shadow: 0 0 0 1px rgba(201,168,76,0.5), 0 0 20px rgba(201,168,76,0.15);

/* CTA button shadow */
box-shadow: 0 4px 16px rgba(58, 107, 42, 0.50);
```

---

## 7. THÀNH PHẦN (Components)

### 7.1 Card — Module Card
**Dùng cho:** Chọn module POS, hiển thị tóm tắt số liệu  
**Cấu trúc:**
```
┌─────────────────────────────┐
│ [Icon]  Tên module           [Badge nếu có]│
│ Mô tả ngắn                              │
│ [Tag] [Tag] [Tag]                       │
│ ─────────────────────────────│
│ DOANH THU HÔM NAY           [Mini chart]│
│ 0đ                                      │
│ ĐƠN HÀNG TB/ĐƠN                         │
│ 0   0                                   │
│ ─────────────────────────────│
│ XEM BÁO CÁO →      [BẮT ĐẦU BÁN →]    │
└─────────────────────────────┘
```
**Style:** `glass-card` · border viền xanh rêu · hover: glow vàng nhẹ

---

### 7.2 Tag / Badge
```
Loại A — Outline tag (mô tả tính năng):
  background: rgba(58,107,42,0.20)
  border: 1px solid rgba(58,107,42,0.50)
  color: #A8C880
  border-radius: 6px
  padding: 3px 10px
  font-size: 12px

Loại B — Status badge (ĐANG BÁN / ĐÃ ĐÓNG):
  background: #4CAF50 (active) hoặc #757575 (inactive)
  color: white
  border-radius: 999px
  padding: 2px 10px
  font-size: 11px
  font-weight: 600
```

---

### 7.3 Button

**Primary (CTA chính):**
```css
background: linear-gradient(135deg, #3A6B2A, #2D5020);
border: 1px solid rgba(90,160,50,0.40);
color: #E8FFD0;
border-radius: 10px;
font-weight: 600;
box-shadow: 0 4px 16px rgba(58,107,42,0.40);
/* Hover: brighten 10%, slight scale(1.02) */
```

**Secondary (Huỷ / phụ):**
```css
background: rgba(255,255,255,0.06);
border: 1px solid rgba(255,255,255,0.15);
color: #C8C0B0;
border-radius: 10px;
/* Hover: border brightens */
```

**Ghost (link-like):**
```css
background: transparent;
color: #C9A84C;  /* Vàng */
text-decoration: underline dotted;
/* Dùng cho: XEM BÁO CÁO → */
```

---

### 7.4 Input / Form Field
```css
background: rgba(10, 22, 10, 0.65);
border: 1px solid rgba(120, 160, 80, 0.40);
border-radius: 10px;
padding: 12px 16px;
color: #E8E0D0;
font-size: 15px;
/* Focus: border-color: #C9A84C, box-shadow glow vàng */
/* Placeholder: color #5A5448 */
```

---

### 7.5 Stepper (Progress Steps)
```
[1]━━━[2]━━━[3]━━━[4]
 ↑
Active: vòng tròn vàng (#C9A84C), số trắng đậm
Done: vòng tròn xanh rêu, dấu ✓
Inactive: vòng tròn xám, số xám
Label: dưới vòng tròn, font-size 12px
Line nối: 1px solid — xanh rêu nếu done, xám nếu chưa
```

---

### 7.6 Bottom Navigation Bar
```
Nền: rgba(10, 22, 10, 0.90) + backdrop-filter blur(20px)
Border-top: 1px solid rgba(90,130,60,0.25)
Padding: 12px 0

Tab item:
  - Icon (24px) + Label (11px UPPERCASE)
  - Active: màu vàng #C9A84C
  - Inactive: màu xám #6A6050
  - Active indicator: gạch dưới 2px vàng hoặc dot
```

---

### 7.7 Status Bar (Bottom)
```
Nền: #3A8A2A (xanh lá sáng)
Height: 36px
Content: Các số liệu nhanh, cách nhau bằng │
Font: 12px, UPPERCASE, trắng
```

---

### 7.8 Header Bar
```
Nền: rgba(5, 15, 5, 0.80) + blur
Height: 52px
Left: Nút quay về (← VỀ TRANG CHỦ)
Center: Trống hoặc logo
Right: Trạng thái hệ thống (● + text) + Tên người dùng
```

---

### 7.9 Modal / Dialog
```
Overlay: rgba(0,0,0,0.70)
Box: glass-modal style (xem mục 6.1)
Max-width: 640px (form nhỏ) · 900px (bảng/danh sách)
Header: tiêu đề vàng + nút × đóng
Footer: nút Huỷ (secondary) + nút hành động (primary), căn phải
```

---

### 7.10 Table (Bảng dữ liệu)
```
Nền header: rgba(20, 40, 20, 0.90)
Header text: #C9A84C · UPPERCASE · 12px
Row nền: rgba(10, 22, 10, 0.50) xen kẽ rgba(15, 28, 15, 0.50)
Row hover: rgba(58,107,42,0.15)
Border: 1px solid rgba(90,130,60,0.20) — chỉ border ngang
Cell padding: 12px 16px
```

---

### 7.11 Mini Chart (Sparkline)
```
Màu line: #C9A84C (doanh thu dương) · #E53935 (âm)
Nền: transparent
Width: ~100px · Height: ~40px
Không có trục, không có label — chỉ đường xu hướng
```

---

## 8. LAYOUT & GRID

### 8.1 Trang chính
```
┌────────────────────────────────────────┐
│           HEADER BAR (52px)            │
├────────────────────────────────────────┤
│                                        │
│         CONTENT AREA (scroll)          │
│   max-width: 1400px · padding: 0 40px  │
│                                        │
├────────────────────────────────────────┤
│        BOTTOM NAV BAR (60px)           │
├────────────────────────────────────────┤
│        STATUS BAR (36px)               │
└────────────────────────────────────────┘
```

### 8.2 Grid Cards
- 3 cột: `grid-template-columns: repeat(3, 1fr)` · gap: 20px
- 2 cột (tablet): `repeat(2, 1fr)`
- 1 cột (mobile): `1fr`

### 8.3 Sidebar Layout (trang quản lý)
```
┌──────────┬─────────────────────────────┐
│ SIDEBAR  │        MAIN CONTENT         │
│  240px   │        flex: 1              │
│ (fixed)  │   (scroll độc lập)          │
└──────────┴─────────────────────────────┘
```

---

## 9. ICON SYSTEM

- Dùng **Phosphor Icons** hoặc **Lucide** (outline style)
- Size: 20px (nav), 24px (card heading), 16px (inline)
- Màu: Thừa hưởng từ context (vàng nếu trong heading, xám nếu muted)
- KHÔNG dùng emoji làm icon chức năng

---

## 10. ANIMATION & TRANSITION

```css
/* Transition chuẩn */
transition: all 0.20s ease;

/* Card hover */
transform: translateY(-2px);
box-shadow: 0 12px 40px rgba(0,0,0,0.50);

/* Modal mở */
animation: fadeInScale 0.25s ease;
@keyframes fadeInScale {
  from { opacity: 0; transform: scale(0.96); }
  to   { opacity: 1; transform: scale(1); }
}

/* Page transition */
animation: fadeIn 0.30s ease;
```

---

## 11. CÁC TRANG / MODULE CỦA HỆ THỐNG

| # | Tên trang | Mô tả |
|---|---|---|
| 01 | **Trang chủ ERP** | Dashboard tổng quan toàn hệ thống |
| 02 | **POS Bán hàng** | Chọn module bán ✅ (đã có) |
| 03 | **Màn hình bán POS** | Giao diện bán hàng thực tế |
| 04 | **Quản lý kho** | Nhập/xuất/tồn kho |
| 05 | **Quản lý đơn hàng** | Danh sách, lọc, chi tiết đơn |
| 06 | **Báo cáo doanh thu** | Chart, thống kê theo ngày/tháng |
| 07 | **Quản lý sản phẩm** | Danh mục, giá, biến thể |
| 08 | **Lệnh sản xuất** | Tạo lệnh ✅ (đã có modal) |
| 09 | **Quản lý nhân viên** | Ca làm việc, chấm công |
| 10 | **Khách hàng thân thiết** | CRM, điểm tích luỹ |
| 11 | **Cài đặt** | Hệ thống, phân quyền |

---

## 12. DOS & DON'TS

### ✅ NÊN
- Dùng backdrop-filter blur cho mọi card/panel/modal
- Dùng màu vàng `#C9A84C` cho tiêu đề và điểm nhấn
- Dùng xanh rêu đậm cho nút CTA chính
- Giữ nền tối, ít màu sắc rực rỡ
- Text khoảng cách thoáng, không nhồi nhét
- Số liệu quan trọng: font lớn, mono, nổi bật

### ❌ KHÔNG NÊN
- Dùng nền trắng hoặc nền sáng
- Dùng màu pastel, gradient cầu vồng
- Icon emoji trong chức năng UI
- Bo góc quá nhiều (max `--radius-xl: 20px`)
- Shadow quá nặng che khuất nội dung
- Font không hỗ trợ tiếng Việt

---

*Document này là nguồn tham chiếu duy nhất cho mọi thiết kế trong hệ thống Passion Link ERP.*
