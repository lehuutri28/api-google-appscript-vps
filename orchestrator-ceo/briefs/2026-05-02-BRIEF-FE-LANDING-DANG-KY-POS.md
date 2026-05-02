# BRIEF — Landing đăng ký Wecha POS (form auto-cấp PosKey)

**Người brief**: CEO POS-FNB v4
**Người nhận**: CEO Frontend (C9 UX/UI hoặc worker FE chuyên biệt)
**Ngày**: 2026-05-02
**Priority**: HIGH — blocker khách đăng ký dùng Wecha POS

---

## Context

Backend auto-cấp PosKey đã build xong (branch `feat/auto-poskey-flow`, commit `75a6bbf`):
- 4 endpoint public: `POST /v1/public/orders`, `POST /v1/public/orders/:token/promo`, `GET /v1/public/orders/:token/qr`, `GET /v1/public/orders/:token/status`
- Backend nhận webhook Sepay → tự cấp pos_key + gửi mail/Zalo
- Tất cả AUTO 100% — KHÔNG ai nhập tay

**Còn thiếu**: trang web khách điền form, chọn gói, nhập mã KM, hiện QR, polling status. URL chốt: `https://phache.com.vn/dang-ky/pos-app`.

---

## URL & Hosting

- Path: `https://phache.com.vn/dang-ky/pos-app`
- DNS `phache.com.vn` đã trỏ về VPS 157.10.199.124
- Gợi ý: render bằng NestJS public route HOẶC static SPA (React/Vue/Vanilla) deploy qua nginx

→ **Recommend**: Static SPA (React/Vue/Vanilla HTML+JS) deploy `/var/www/dang-ky-pos/` + nginx route (ít phức tạp hơn render server-side, dễ deploy + cache CDN).

---

## Tech stack đề xuất

- **Vanilla HTML + JS + Tailwind CDN** (đơn giản, không cần build, deploy 1 file)
- HOẶC React + Vite + Tailwind nếu CEO FE muốn (build → deploy `dist/` lên `/var/www/dang-ky-pos/`)
- Brand: **Wecha Crystal Glass** (memory rule `feedback_ui_wecha_crystal_glass.md`)
  - Matcha green `#4CAF50` + nâu `#8B5E3C` + tea gold `#D4A373`
  - Font: Be Vietnam Pro + Lexend
  - Background: ảnh tea garden phache.com.vn
  - CSS chuẩn: copy từ `POS-FNB-V4/apps-script-client/apps-script-readable/html/KieuDang.html`

---

## Flow 4 bước (giữ trên 1 trang, transition smooth)

### Bước 1: Thông tin quán

Form fields:
- Email (required, validate format)
- Số điện thoại (required, validate Việt Nam: `^0\d{9}$`)
- Tên quán (required)
- Tên chủ quán (optional)
- Địa chỉ (optional, textarea)
- Zalo (optional, sđt)
- Ngành (dropdown): "F&B (cà phê / trà / quán ăn)" / "Bán lẻ" / "Spa - Salon" / "Khác"

Button **"Tiếp tục →"** disabled cho đến khi 4 required fields hợp lệ.

### Bước 2: Chọn gói

4 card hiển thị (giống Pricing cards SaaS):

| Card | Tên | Giá | Thời hạn | Highlight |
|---|---|---|---|---|
| 1 | Dùng thử | **0đ** | 30 ngày | "Trải nghiệm đầy đủ" |
| 2 | Gói 6 tháng | 250.000đ | 180 ngày | |
| 3 | Gói 1 năm | 500.000đ | 365 ngày | "⭐ Phổ biến" |
| 4 | Vĩnh viễn | 2.500.000đ | KHÔNG hết hạn | "💎 Best deal" |

Click 1 card → highlight border matcha green.

Button **"Tiếp tục →"** chỉ enable khi đã chọn 1 card.

### Bước 3: Nhập mã khuyến mãi (optional)

Input "Mã khuyến mãi" + nút "Áp dụng".

Logic:
- Nếu khách bỏ qua → click "Bỏ qua, sang bước thanh toán →"
- Nếu nhập mã → click "Áp dụng":
  - Gọi `POST /v1/public/orders/:token/promo` body `{code: "..."}`
  - Response success: hiển thị
    - `Giảm: -{promo_discount} đ` (ví dụ "Giảm: -100.000đ")
    - `Cuối cùng: {final_amount} đ`
    - Nếu `final_amount === 0` (promo free_*) → hiển thị "🎁 Bạn được tặng 1 tháng / 6 tháng / 1 năm / vĩnh viễn — không cần thanh toán" → nút "Nhận key ngay →" (skip bước 4, polling status)
  - Response fail: toast lỗi tiếng Việt từ backend

### Bước 4: Thanh toán QR

Hiển thị:
- QR ảnh từ `GET /v1/public/orders/:token/qr` → response trả `qr_url` (image PNG từ img.vietqr.io)
- Bên dưới QR ghi rõ:
  - Số tiền: **{final_amount}đ** (định dạng VN)
  - Số TK: `1152189999`
  - Ngân hàng: Vietcombank
  - Tên chủ TK: CT TNHH VUA AN TOÀN
  - **Nội dung CK (BẮT BUỘC nhập đúng)**: `WECHA {ORDER_TOKEN}` — copy button bên cạnh
- Đếm ngược 24h: "Đơn hết hạn sau ${countdown}"
- Polling `GET /v1/public/orders/:token/status` mỗi **3 giây**:
  - Nếu `status === 'paid'` → animation thành công + chuyển sang Bước 5
  - Nếu `status === 'expired'` → "Đơn đã hết hạn, vui lòng tạo đơn mới" + nút restart
  - Còn `pending` → giữ QR
- Hướng dẫn nhỏ: "Mở app banking → Quét QR / Chuyển khoản → Nhận key trong 30 giây"

### Bước 5: Thành công

Hiển thị:
- ✅ "Cảm ơn bạn đã đăng ký Wecha POS!"
- Box border vàng: **PosKey: `WECHA-2605-XXXXXX-XXXXXX`** + nút "Sao chép"
- Hết hạn: `30/06/2026` (hoặc "Vĩnh viễn 💎")
- Nút **"Mở phần mềm POS →"** link `sheet_url` (Google Sheet đã copy)
- Note: "Key + link cũng đã gửi vào email **{email}** và Zalo (nếu có sđt Zalo)"

---

## API contracts

```ts
// POST /v1/public/orders
Request: {
  email, phone, shop_name, owner_name?, address?, zalo_phone?, industry,
  plan_code: 'trial'|'6m'|'1y'|'lifetime'
}
Response: {
  order_token: string,    // 8 ký tự A-Z0-9
  base_amount: number,
  final_amount: number,
  status: 'pending',
  expires_at: ISO string  // now+24h
}

// POST /v1/public/orders/:token/promo
Request: { code: string }
Response: {
  promo_grant: 'percent'|'amount'|'free_1m'|'free_6m'|'free_1y'|'free_lifetime'|null,
  promo_discount: number,
  final_amount: number,
  status: 'pending' | 'paid'  // paid nếu free_* → đã issue key
}
Error 400: { message: 'Mã khuyến mãi không hợp lệ' | 'Mã đã hết lượt' | ... }

// GET /v1/public/orders/:token/qr
Response: {
  qr_url: 'https://img.vietqr.io/image/970436-1152189999-compact2.png?...',
  amount: number,
  content: 'WECHA XXXXXXXX',
  account_number: '1152189999',
  account_name: 'CT TNHH VUA AN TOAN',
  bank_name: 'Vietcombank'
}

// GET /v1/public/orders/:token/status (poll)
Response: {
  status: 'pending'|'paid'|'expired'|'cancelled',
  pos_key?: string,       // chỉ có khi status='paid'
  sheet_url?: string,     // chỉ có khi status='paid' (sau Phase 2 — Google Drive Service Account)
  expires_at: ISO string,
  expire_date?: ISO string  // license expire date, null nếu lifetime
}
```

---

## Error handling

- 400 validate fail → toast tiếng Việt
- 404 token không tồn tại → "Đơn hàng không tồn tại, vui lòng tạo đơn mới"
- 5xx backend down → "Hệ thống đang bận, vui lòng thử lại sau 1 phút" + nút retry
- Network fail (offline) → "Kiểm tra kết nối internet"

---

## Tracking (optional v2)

- Google Analytics / Plausible track conversion funnel: form_open → step1_done → step2_done → step3_done → step4_qr → paid
- Track promo code usage rate
- Heatmap (Hotjar) Phase 2

---

## Deploy

### Option A: Static SPA + nginx (recommend)

1. Build (nếu React): `pnpm build` → `dist/`
2. Rsync lên VPS: `rsync -avz dist/ root@157.10.199.124:/var/www/dang-ky-pos/`
3. Nginx config thêm:
```nginx
location /dang-ky/pos-app {
    alias /var/www/dang-ky-pos;
    try_files $uri $uri/ /dang-ky/pos-app/index.html;
}
```
4. Reload nginx

### Option B: NestJS render

Thêm controller public trong `POS-FNB-V4/backend/src/modules/orders/`:
```ts
@Get('/dang-ky/pos-app')
@Render('dang-ky-pos')
landing() { return { ... } }
```
+ template HBS/EJS trong `views/`. Nhược điểm: bundle phình to.

---

## Test plan (CEO FE smoke + Letri verify)

- [ ] Mở `https://phache.com.vn/dang-ky/pos-app` → render đẹp brand Wecha
- [ ] Bước 1 validate email/phone fail → hiện đỏ
- [ ] Bước 2 chọn gói → preview giá đúng
- [ ] Bước 3 mã `WELCOME1M` → free_1m → skip thanh toán → nhận key trial 30d
- [ ] Bước 3 mã `GIAM20` (trial 0đ) → 0 - 20% = 0, không thay đổi
- [ ] Bước 3 mã `GIAM20` (gói 6m 250k) → final 200k
- [ ] Bước 4 QR hiện đúng số TK 1152189999, memo `WECHA <token>`
- [ ] Polling 3s — sau khi chuyển khoản giả (Letri test với Sepay sandbox hoặc bank thật 1k đồng) → status đổi paid trong 30s
- [ ] Bước 5 hiện key + link Sheet
- [ ] Mobile responsive (iPhone SE 375px → iPad 768px)
- [ ] Đếm ngược 24h chính xác
- [ ] Lỗi network → hiển thị retry

---

## Files đề xuất

```
phache-landing-pos/
├── index.html         # Single page 5 step
├── style.css          # Crystal Glass theme (copy KieuDang.html)
├── app.js             # 4-step state machine + API calls + polling
├── assets/
│   ├── logo.svg
│   ├── tea-bg.jpg     # phache.com.vn ảnh tea garden
│   └── pricing.png
└── README.md
```

ETA: **3h** (1.5h UI + 1h API integration + 0.5h polling/animation + 0.5h test).

---

## Constraint

- ❌ KHÔNG dùng màu indigo / purple (vi phạm brand Wecha Crystal Glass)
- ❌ KHÔNG dùng Segoe UI (phải Be Vietnam Pro + Lexend)
- ❌ KHÔNG hardcode số TK / pos_key trong source — đọc từ API
- ❌ KHÔNG cache aggressive trang status (polling cần realtime)
- ✅ HTTPS only — mixed content sẽ vỡ
- ✅ CORS: backend đã set `CORS_ORIGINS` — verify `phache.com.vn` đã có trong list

---

## Memory rules áp dụng

- `feedback_ui_wecha_crystal_glass.md` — brand bất biến
- `feedback_ui_logo_shop_dynamic.md` — logo + shop từ config động
- `feedback_letri_plain_vietnamese.md` — text tiếng Việt đời thường, KHÔNG jargon
- `feedback_footer_never_cover_sidebar.md` — layout responsive đúng

---

## Liên hệ

- **Backend questions**: CEO POS-V4 (commit `75a6bbf` branch `feat/auto-poskey-flow`)
- **Brand questions**: C9 UX hoặc memory `feedback_ui_wecha_crystal_glass.md`
- **Deploy questions**: file `POS-FNB-V4/deploy/DEPLOY-AUTO-POSKEY-2026-05-02.md`
- **Plan tổng**: `/Users/letri/.claude/plans/b-n-l-ceo-app-goofy-hearth.md`
