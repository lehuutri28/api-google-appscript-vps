# BRIEF — Audit hiện trạng nguyenlieuantoan.com (cho Cowork Chrome MCP)

> **Loại file**: BRIEF (IA Section C)
> **From**: OPUS-MAX-QA (c14) — kiến trúc sư + QC
> **To**: Cowork worker (Sonnet 4.6 + Chrome MCP) HOẶC C15 sau onboard
> **Mục đích**: Chụp ảnh hiện trạng web TRƯỚC khi C15 build sync 2 chiều — để biết "đứng từ đâu, cần đi đâu"
> **ID**: AUDIT-NGUYENLIEUANTOAN-CURRENT-20260504

---

## 🎯 Mục tiêu audit

**Trả lời 5 câu hỏi:**
1. **Web đang ở trạng thái nào?** (Tech stack, version, plugin, theme)
2. **Có lỗ hổng bảo mật rõ rệt nào?** (admin URL lộ, không HTTPS, header thiếu)
3. **Content + UX hiện tại ra sao?** (số SP, danh mục, mobile responsive, page speed)
4. **Chức năng e-commerce có gì?** (giỏ hàng, thanh toán, vận chuyển, contact form)
5. **SEO + compliance VN?** (meta, sitemap, NĐ 13/2023 cookie banner)

---

## 🗺 SƠ ĐỒ FLOW AUDIT (Cowork chạy tuần tự)

```
                    ┌──────────────────────────────┐
                    │ START — Navigate web         │
                    │ https://nguyenlieuantoan.com │
                    └──────────┬───────────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
   ┌─────────┐         ┌──────────────┐       ┌──────────────┐
   │ STAGE 1 │         │  STAGE 2     │       │  STAGE 3     │
   │ Public  │         │  Tech Stack  │       │  Security    │
   │ pages   │         │  Detection   │       │  Surface     │
   └────┬────┘         └──────┬───────┘       └──────┬───────┘
        │                     │                      │
        ▼                     ▼                      ▼
   - Trang chủ           - WP version             - HTTPS check
   - Sản phẩm            - Theme name             - Headers
     (catalog)           - Plugin list            - wp-admin lộ?
   - Danh mục            - PHP version            - wp-login lộ?
   - Bài viết blog       - WooCommerce?           - xmlrpc.php
   - About / Contact     - Page builder?          - readme.html
   - Footer links        - Form plugin?           - wp-config bak?

        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
   ┌─────────┐         ┌──────────────┐       ┌──────────────┐
   │ STAGE 4 │         │  STAGE 5     │       │  STAGE 6     │
   │ E-comm  │         │  SEO         │       │  Performance │
   │ Flow    │         │  + Schema    │       │  Lighthouse  │
   └────┬────┘         └──────┬───────┘       └──────┬───────┘
        │                     │                      │
        ▼                     ▼                      ▼
   - Add to cart         - <title> tag           - Lighthouse run
   - Checkout flow       - meta description      - LCP/FID/CLS
   - Payment gateway     - og: tags FB           - Page weight
   - Shipping form       - sitemap.xml           - JS/CSS minified?
   - Contact form        - robots.txt            - Image optimized?
   - Search box          - schema.org JSON       - CDN có không?
                         - GA/GTM tag

        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
   ┌─────────┐         ┌──────────────┐       ┌──────────────┐
   │ STAGE 7 │         │  STAGE 8     │       │  STAGE 9     │
   │ Mobile  │         │  Compliance  │       │  Console     │
   │ + Tablet│         │  VN (NĐ 13)  │       │  + Network   │
   └────┬────┘         └──────┬───────┘       └──────┬───────┘
        │                     │                      │
        ▼                     ▼                      ▼
   - Resize 375px        - Cookie banner        - Console errors
   - Resize 768px        - Privacy page         - 404/500 calls
   - Touch friendly?     - Terms page           - 3rd party API
   - Hamburger menu      - Data subject rights  - Tracking pixels
   - Form mobile UX      - DPO contact          - Mixed content?

                               ▼
                    ┌──────────────────────────────┐
                    │  STAGE 10 — TỔNG HỢP REPORT  │
                    │  → Output file MD            │
                    │  → Severity rating           │
                    │  → Recommend cho C15         │
                    └──────────────────────────────┘
```

---

## 📋 STAGE-BY-STAGE — CHI TIẾT TOOL + OUTPUT

### STAGE 1 — Public pages walkthrough (15 phút)

**Mục tiêu**: chụp ảnh + đọc text mọi trang công khai.

**Tool MCP**:
- `mcp__Claude_in_Chrome__navigate` — đi đến URL
- `mcp__Claude_in_Chrome__read_page` — đọc DOM
- `mcp__Claude_in_Chrome__get_page_text` — text rendered
- `mcp__Claude_in_Chrome__upload_image` — chụp screenshot

**URLs cần check** (nếu tồn tại):
| # | URL | Mục đích |
|---|-----|----------|
| 1 | `/` (homepage) | Hero, USP, danh mục, banner |
| 2 | `/cua-hang/` hoặc `/shop/` | Product catalog |
| 3 | `/danh-muc/<bất-kỳ>/` | Category page |
| 4 | `/san-pham/<bất-kỳ>/` | Single product |
| 5 | `/blog/` hoặc `/tin-tuc/` | Blog index |
| 6 | `/gioi-thieu/` hoặc `/about/` | About page |
| 7 | `/lien-he/` hoặc `/contact/` | Contact page |
| 8 | `/chinh-sach-bao-mat/` | Privacy policy |
| 9 | `/dieu-khoan/` | Terms |
| 10 | Footer links | Sitemap kiểu dáng |

**Output**: bảng URL + tiêu đề + screenshot link + có/không exist

---

### STAGE 2 — Tech stack detection (10 phút)

**Mục tiêu**: biết WordPress version, theme, plugin, page builder.

**Cách check**:

| Item | Cách detect |
|------|-------------|
| **WP version** | View source `<meta name="generator" content="WordPress X.Y.Z">` HOẶC `/readme.html` |
| **Theme** | View source `<link href=".../wp-content/themes/<theme-name>/...">` |
| **Plugin list** | View source URL chứa `wp-content/plugins/<plugin-name>/` |
| **PHP version** | Check response headers `X-Powered-By: PHP/X.Y` (thường ẩn) |
| **WooCommerce** | View source class `woocommerce`, URL `/cart/`, `/checkout/` |
| **Page builder** | Check class `elementor-` (Elementor), `et_pb_` (Divi), `vc_` (WPBakery) |
| **Form plugin** | Check `gform_*` (Gravity), `wpcf7-*` (Contact Form 7), `frm_*` (Formidable) |
| **Caching plugin** | Footer comment `Cache served by ...` (W3 Total Cache, WP Rocket) |
| **CDN** | Response header `cf-ray:` (Cloudflare), `x-served-by` (Fastly) |

**Tool MCP**:
- `mcp__Claude_in_Chrome__javascript_tool` — chạy JS detect:
  ```javascript
  // Detect WP + theme
  const generator = document.querySelector('meta[name="generator"]')?.content;
  const themeMatch = Array.from(document.styleSheets)
    .map(s => s.href || '')
    .find(h => h.includes('/themes/'));

  // Detect plugins
  const pluginPaths = Array.from(document.scripts)
    .concat(Array.from(document.styleSheets))
    .map(s => s.src || s.href || '')
    .filter(p => p.includes('/plugins/'))
    .map(p => p.match(/\/plugins\/([^/]+)\//)?.[1])
    .filter(Boolean);

  return { generator, themeMatch, pluginPaths: [...new Set(pluginPaths)] };
  ```

**Output**:
```markdown
- WordPress version: 6.4.x
- PHP version: 8.x (estimated)
- Theme: <theme-name>
- Page builder: Elementor / Divi / None
- WooCommerce: yes/no, version Y.Z
- Plugin detected (X plugin): list
- CDN: Cloudflare / None
- Caching: WP Rocket / W3TC / None
```

---

### STAGE 3 — Security surface (15 phút) ⭐⭐⭐

**Mục tiêu**: tìm lỗ hổng bảo mật RÕ RỆT (low-hanging fruit cho hacker).

**URLs check (lộ = nguy hiểm)**:

| URL | Nếu lộ | Severity |
|-----|--------|----------|
| `/wp-admin/` | Admin login lộ → brute force | 🔴 CRITICAL |
| `/wp-login.php` | Login lộ → brute force | 🔴 CRITICAL |
| `/xmlrpc.php` | DDoS amplification | 🟠 HIGH |
| `/readme.html` | Lộ WP version → tìm CVE | 🟠 HIGH |
| `/wp-config.php.bak` | Lộ DB password | 🔴 CRITICAL |
| `/wp-config.php~` | Backup lộ | 🔴 CRITICAL |
| `/.git/config` | Repo source code lộ | 🔴 CRITICAL |
| `/.env` | Secret lộ | 🔴 CRITICAL |
| `/wp-content/uploads/` directory listing | Lộ file uploads | 🟡 MEDIUM |
| `/?author=1` | Username admin lộ | 🟠 HIGH |
| `/wp-json/wp/v2/users` | Username list lộ qua REST | 🟠 HIGH |

**HTTP headers check** (response trang chủ):
| Header | Mong đợi | Risk nếu thiếu |
|--------|----------|----------------|
| `Strict-Transport-Security` | `max-age=31536000` | 🟠 HTTPS không enforce |
| `X-Frame-Options` | `SAMEORIGIN` | 🟡 Clickjacking |
| `X-Content-Type-Options` | `nosniff` | 🟡 MIME sniff |
| `Content-Security-Policy` | có | 🟠 XSS không có CSP |
| `Referrer-Policy` | `same-origin` | 🟢 Privacy |
| `Permissions-Policy` | có | 🟢 Permission |
| `X-Powered-By` | KHÔNG có | 🟡 Lộ tech stack |
| `Server` | KHÔNG có chi tiết | 🟡 Lộ nginx/Apache version |

**Tool MCP**:
- `mcp__Claude_in_Chrome__navigate` URL từng cái — check response code
- `mcp__Claude_in_Chrome__read_network_requests` — check headers
- 200 = lộ, 404/403 = an toàn

**Output**:
```markdown
## Security findings
- 🔴 CRITICAL: /wp-login.php không có 2FA + chưa đổi tên URL → brute force risk
- 🟠 HIGH: missing HSTS header
- 🟠 HIGH: /readme.html exposed → WP version 6.4.2 lộ
- 🟡 MEDIUM: X-Powered-By header lộ "PHP/8.1.10"
```

---

### STAGE 4 — E-commerce flow (20 phút)

**Mục tiêu**: hiểu khách mua hàng đi qua flow nào → đó là điểm cần wire ERP.

**Test flow** (KHÔNG submit thanh toán thật):
1. Click 1 sản phẩm → đọc giá + nút "Thêm vào giỏ"
2. Add to cart → đọc URL `/cart/`
3. Click "Thanh toán" / "Checkout" → đọc URL `/checkout/`
4. Đọc form fields (tên, SĐT, địa chỉ, email, ghi chú)
5. Đọc payment options hiện có (COD, VNPay, MoMo, bank transfer?)
6. Đọc shipping options (GHN/GHTK/J&T/Viettel Post hay tự ship?)

**Form contact + form khác**:
- `/lien-he/` — form gì? (name, email, phone, message)
- Form đăng ký nhận newsletter
- Form yêu cầu báo giá B2B (nếu có)

**Tool MCP**:
- `mcp__Claude_in_Chrome__navigate` + `mcp__Claude_in_Chrome__read_page`
- `mcp__Claude_in_Chrome__find` — find element form
- `mcp__Claude_in_Chrome__form_input` — điền test (KHÔNG submit)

**Output**:
```markdown
## E-commerce flow
- Catalog: WooCommerce / WP custom / Shop manager
- Cart URL: /cart/
- Checkout URL: /checkout/ — guest checkout: yes/no
- Form fields checkout: tên, SĐT, email, địa chỉ, tỉnh, ghi chú
- Payment: COD only / VNPay / MoMo / bank transfer
- Shipping: tự ship / GHN integration
- Contact form fields: ...
```

---

### STAGE 5 — SEO + Schema (10 phút)

**Tool**:
- `mcp__Claude_in_Chrome__javascript_tool` — đọc:
  ```javascript
  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content,
    keywords: document.querySelector('meta[name="keywords"]')?.content,
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    og: {
      title: document.querySelector('meta[property="og:title"]')?.content,
      image: document.querySelector('meta[property="og:image"]')?.content,
      type: document.querySelector('meta[property="og:type"]')?.content
    },
    schema: Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
      .map(s => JSON.parse(s.textContent))
  };
  ```

**URLs check**:
- `/sitemap.xml` hoặc `/sitemap_index.xml` — exist? bao nhiêu URL?
- `/robots.txt` — disallow gì?
- GA tag (gtag.js, ga.js) — có không? GA4 hay UA?
- GTM (Google Tag Manager) — có không?
- Facebook Pixel — có không?

**Output**: bảng SEO score + recommend

---

### STAGE 6 — Performance (Lighthouse) (10 phút)

**Tool**:
- `mcp__Claude_in_Chrome__javascript_tool` — đo:
  ```javascript
  return {
    timing: performance.timing,
    paint: performance.getEntriesByType('paint'),
    resources: performance.getEntriesByType('resource').length,
    pageWeight: performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0)
  };
  ```

**Hoặc**: gọi Google PageSpeed Insights API ngoài:
```
https://pagespeed.web.dev/analysis?url=https://nguyenlieuantoan.com
```

**Output**:
```markdown
## Performance
- LCP (Largest Contentful Paint): X.Y giây (target < 2.5s)
- FID (First Input Delay): X ms (target < 100ms)
- CLS (Cumulative Layout Shift): 0.X (target < 0.1)
- Page weight: X MB (target < 2MB)
- Total resources: N
- Image optimization: yes/no (WebP?)
- JS minified: yes/no
- CSS minified: yes/no
```

---

### STAGE 7 — Mobile + Tablet (10 phút)

**Tool**:
- `mcp__Claude_in_Chrome__resize_window` — resize 375px (mobile), 768px (tablet)
- `mcp__Claude_in_Chrome__read_page` — check layout broken không

**Check**:
- Hamburger menu mobile?
- Touch target ≥ 48px?
- Form input mobile UX (số điện thoại có numeric keyboard?)
- Hình ảnh không overflow?

**Output**: pass/fail mỗi viewport

---

### STAGE 8 — Compliance VN (NĐ 13/2023) (5 phút)

**Check**:
- Cookie banner consent (GDPR-like + NĐ 13/2023 PII)?
- Trang Privacy Policy có ghi:
  - Mục đích thu thập PII
  - Loại PII thu thập
  - Bên thứ 3 chia sẻ
  - Quyền của data subject (xem/sửa/xoá)
  - DPO contact (Data Protection Officer)
- Trang Điều khoản sử dụng (Terms of Service)?
- Hotline / địa chỉ CTY công khai (BLLĐ + thuế cần)?

**Output**: compliance gap list

---

### STAGE 9 — Console + Network errors (5 phút)

**Tool**:
- `mcp__Claude_in_Chrome__read_console_messages` — lỗi JS?
- `mcp__Claude_in_Chrome__read_network_requests` — request 404/500?

**Output**:
```markdown
## Console errors
- N errors, M warnings
- Top errors: [list]

## Network failures
- N requests failed (4xx/5xx)
- Top failed: [list]
- Mixed content (HTTP on HTTPS page)?
- 3rd party API (FB, GA, Hotjar, Tawk.to, ...)
```

---

### STAGE 10 — TỔNG HỢP REPORT

**Output file**: `docs/audits/2026-05-04-nguyenlieuantoan-current-state-audit.md`

**Format**:
```markdown
# Audit nguyenlieuantoan.com — hiện trạng 4/5/2026

## Tóm tắt 1 dòng
Web WordPress X.Y, theme Z, có WooCommerce. <N> SP, <M> bài blog. Bảo mật <yếu/trung/tốt>. SEO <yếu/trung/tốt>. Performance <X> điểm. Cần fix <K> CRITICAL trước khi sync ERP.

## Tech stack
[bảng từ Stage 2]

## Security findings (sort by severity)
[bảng từ Stage 3]

## E-commerce flow hiện tại
[bảng từ Stage 4]

## SEO + Performance
[bảng Stage 5+6]

## Mobile + Compliance
[Stage 7+8]

## Console + Network
[Stage 9]

## RECOMMEND cho C15 build sync 2 chiều

### MUST FIX trước khi sync (CRITICAL)
1. ...
2. ...

### NICE TO FIX (HIGH/MEDIUM)
1. ...

### Tích hợp ERP — endpoint ERP đề xuất
- Order sync: hook vào `woocommerce_new_order` (nếu WC) HOẶC `save_post_shop_order` (custom)
- Customer dedup: phone-first matching ở field "billing_phone"
- Catalog sync: pull từ `/web-sync/.../products/public-catalog` mỗi 1h
- Inventory check: realtime ở product page

## Open questions cho Letri / C15
1. WP có WC hay custom shop?
2. Số KH cũ + cần migrate?
3. ...
```

---

## 🤖 PHƯƠNG ÁN WORKER

### Phương án A — Cowork Chrome MCP trong session HIỆN TẠI

- Em (Opus MAX QA) gọi Chrome MCP trực tiếp (em đã có tool list)
- Pros: nhanh, không cần spawn worker mới
- Cons: tốn token Opus 4.7 (memory rule mới Letri chốt — em KHÔNG tự thực thi audit để tiết kiệm)

### Phương án B ⭐ — Spawn Sonnet worker với brief này

- Letri spawn 1 session Sonnet 4.6 mới với working dir `/Users/letri/Projects/erp-project/`
- Paste brief này → Sonnet đọc + chạy Chrome MCP từng stage
- Output file `docs/audits/2026-05-04-nguyenlieuantoan-current-state-audit.md`
- Pros: rẻ hơn Opus 5x, đúng pattern em là kiến trúc sư
- Cons: cần Letri start session mới

### Phương án C — Giao C15 sau onboard

- C15 onboard xong → đọc brief này → tự audit
- Pros: integrated workflow C15
- Cons: chậm hơn (chờ C15 onboard 1-2 ngày)

**Em recommend Phương án B** — output sẵn cho C15 ngay khi onboard.

---

## ⏱ Effort + Token

| Phương án | Worker | Effort | Token |
|-----------|--------|--------|-------|
| A | Opus MAX (em) | 1.5-2h | ~50-80k Opus (đắt) |
| **B ⭐** | Sonnet 4.6 + Chrome MCP | 2-3h | ~150k Sonnet (rẻ Opus 5x) |
| C | C15 sau onboard | 4h (gồm onboard + audit) | ~200k tuỳ model C15 |

---

## ⚠️ Constraint

- ✅ Chỉ READ (navigate, screenshot, view source) — KHÔNG submit form thanh toán thật
- ✅ KHÔNG cần WP admin login (chỉ check public)
- ❌ KHÔNG brute force / scan port aggressive (vi phạm pháp luật)
- ❌ KHÔNG paste credential nếu có lộ (memory rule 3) — chỉ ghi "phát hiện lộ tại URL X"
- ✅ Output report đặt `docs/audits/` (IA Section B — date prefix lowercase kebab, KHÔNG `AUDIT-` prefix)

---

## 📦 Deliverable

1. **File audit chính**: `docs/audits/2026-05-04-nguyenlieuantoan-current-state-audit.md`
2. **Folder screenshots** (nếu có): `docs/audits/2026-05-04-nguyenlieuantoan-screenshots/`
3. **Entry TASK_LOG**: `[<WORKER>→OPUS-MAX-QA] [HOÀN_THÀNH] [ID: AUDIT-NGUYENLIEUANTOAN-CURRENT-20260504]`
4. **Em (Opus MAX QA) review trong 30 phút** → ghi `[OPUS-MAX-QA] [REVIEW_PASS]` HOẶC `[REVIEW_FAIL] + lý do`

---

**End brief** — Opus MAX QA (c14) soạn cho Cowork audit nguyenlieuantoan.com.
