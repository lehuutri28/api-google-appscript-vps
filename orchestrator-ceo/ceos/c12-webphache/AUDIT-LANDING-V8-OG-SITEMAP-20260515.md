# 🔍 AUDIT Landing v8 — OG / Sitemap / Cache / Analytics / Mã nội bộ

**Owner**: C12 Web Phache · **Thời gian**: 2026-05-15 21:00 (re-verify 2026-05-16 02:35 — Worker 6) · **Method**: curl + grep live production phache.com.vn

---

## 1. OG META (3 landing v8) — ✅ ĐẦY ĐỦ

| Landing | og:type | og:title | og:image | og:url | og:locale | twitter:card | twitter:image |
|---|---|---|---|---|---|---|---|
| `/khoa-tong-hop/cao-cap.html` | ✅ website | ✅ "~92 Món · 4 Ngày · 6tr" | ✅ `khoa-hoc-pha-che-tong-hop-cao-cap_1.jpg` | ✅ chuẩn | ✅ vi_VN | ✅ summary_large_image | ✅ có |
| `/khoa-tong-hop/chuyen-nghiep.html` | ✅ website | ✅ "100+ Món · 18 Nhóm · 8.880.000đ" | ✅ `tong-hop-chuyen-nghiep.jpg` | ✅ chuẩn | ✅ vi_VN | ✅ summary_large_image | ✅ có |
| `/khoa-tong-hop/thuong-hieu.html` | ✅ website | ✅ "Menu Signature + CEO Mentor" | ✅ `hoc-pha-che-tong-hop-thuong-hieu-hoc-cung-chuyen-gia-pl.jpg` | ✅ chuẩn | ✅ vi_VN | ✅ summary_large_image | ✅ có |

→ ✅ **OG share Facebook/Zalo/Twitter OK 100%** — verify lại tối 16/5 02:35 cả 3 landing.

## 2. SITEMAP.XML — ⚠️ GAP P0

| Item | Kết quả |
|---|---|
| URL `https://phache.com.vn/sitemap.xml` | ✅ HTTP 200 · 41 KB |
| Tổng `<loc>` | 216 URL |
| Có 3 landing v8 mới (`khoa-tong-hop/cao-cap` / `chuyen-nghiep` / `thuong-hieu`)? | ❌ **0** (chưa index) |
| Có `/khoa-tong-hop/` (trang chọn 3 khoá)? | ❌ **0** |
| `lastmod` URL cũ | `2019-11-12` (lỗi thời 7 năm — Google ít re-crawl) |
| Robots.txt | ✅ OK (chặn `/admin/`, `/cgi-bin/`, `/backup/`, `/well-know/`) |
| Sitemap declared trong robots.txt | ✅ `http://phache.com.vn/sitemap.xml` (note: HTTP — nên đổi HTTPS) |

→ ⚠️ **GAP P0 SEO**: Google chưa biết 3 landing v8 → không rank organic cho keyword chính. Đề xuất:
- Thêm 4 `<loc>` URL landing v8 mới với `lastmod=2026-05-16`
- Cập nhật `lastmod` toàn bộ 216 URL hiện có
- Sửa robots.txt `Sitemap:` thành HTTPS

## 3. CANONICAL URL — 🔴 GAP P0 RÒ RỈ MÃ 552/553/635

| Landing | Canonical hiện tại | Vấn đề |
|---|---|---|
| `cao-cap.html` | `https://phache.com.vn/cac-khoa-hoc-day-pha-che/khoa-hoc-pha-che-tong-hop-cao-cap-552.html` | 🔴 Lộ mã `552` ở cuối URL |
| `chuyen-nghiep.html` | `https://phache.com.vn/cac-khoa-hoc-day-pha-che/khoa-tong-hop-chuyen-nghiep-553.html` | 🔴 Lộ mã `553` |
| `thuong-hieu.html` | `https://phache.com.vn/cac-khoa-hoc-day-pha-che/khoa-hoc-pha-che-tong-hop-thuong-hieu-635.html` | 🔴 Lộ mã `635` |

→ 🔴 **VI PHẠM memory `feedback_landing_no_course_code_visible.md`**: Mã 552/553/635 lộ trong canonical URL. Khi Google index/share → khách thấy URL canonical chứa số khoá. URL cũ này HTTP 200 active.

**Khuyến nghị**: Đổi canonical về chính landing v8 (URL friendly `/khoa-tong-hop/cao-cap.html`) thay vì URL legacy chứa mã.

## 4. RÒ RỈ MÃ NỘI BỘ TRONG TEXT — ✅ KHÔNG LỘ (verify deep)

| Vị trí | Kết quả |
|---|---|
| `<h1>`/`<h2>`/`<h3>`/`<p>`/`<span>`/`<li>` visible text | ✅ KHÔNG có "552/553/635" hiển thị |
| Regex "khoá 552/553/635" hoặc "khoa-552/553/635" | ✅ 0 match |
| `data-c="552"` attribute (HTML metadata) | ⚠️ Có nhưng KHÔNG render UI (chỉ JS dùng) |
| `pkg.includes('552')` comparison JS | ⚠️ Có trong JS logic, KHÔNG visible |
| `<title>` tag | ✅ KHÔNG lộ mã |

→ ✅ **Text visible khách thấy KHÔNG có mã** (data-attribute là metadata theo luật vẫn OK).
→ ⚠️ **Khuyến nghị defense-in-depth**: Đổi `data-c="552"` → `data-c="cao-cap"` (slug thay vì mã) để đỡ rò rỉ qua DevTools.

## 5. CACHE HEADERS

| Asset | Cache-Control | Expires | Đánh giá |
|---|---|---|---|
| HTML 3 landing v8 (cao-cap/chuyen-nghiep/thuong-hieu) | ❌ KHÔNG có header | ❌ KHÔNG có | 🟠 Trình duyệt re-validate mỗi request |
| Homepage `/` | ❌ `no-store, no-cache, must-revalidate` | 1981 (PHP default) | 🟠 PHP session disable cache toàn site |
| OG image asset `tong-hop-chuyen-nghiep.jpg` | ✅ `public, max-age=604800` | ✅ +7 ngày | 🟢 OK |
| Cloudflare proxy | ❌ KHÔNG (chỉ server LiteSpeed) | - | 🟠 Chưa qua CDN Cloudflare |

→ ⚠️ **GAP P1**: HTML không có `Cache-Control`. Đề xuất Mat Bao set `Cache-Control: public, max-age=300` (5 phút) cho HTML landing v8 — đỡ tải Mat Bao nhưng cập nhật nhanh.
→ ⚠️ **GAP P2**: Chưa qua Cloudflare CDN — tải chậm với khách miền Bắc / nước ngoài. (Defer — Letri quyết sau)

## 6. ANALYTICS TRACKING — 🔴 GAP P0 NGHIÊM TRỌNG

| Tool | Có trong HTML 3 landing? | Đánh giá |
|---|---|---|
| Google Analytics 4 (`gtag` / `googletagmanager`) | ❌ 0 | 🔴 **KHÔNG đo được traffic landing** |
| Facebook Pixel (`fbq` / `fbevents`) | ❌ 0 | 🔴 **KHÔNG retarget được khách đã xem** |
| Google Ads gtag conversion | ❌ 0 | 🔴 **KHÔNG đo conversion form Google Ads** → ROI mù |
| Mat Bao backend analytics | ❌ 0 | 🔴 Mat Bao analytics không hoạt động trên landing v8 |

→ 🔴 **GAP P0 NGHIÊM TRỌNG**: Landing chạy Google Ads từ 7/5/2026 nhưng KHÔNG có conversion tracking → không biết keyword nào ra lead, ROI bao nhiêu. Mỗi đồng ad bay đi không đo được. **PHẢI fix tuần này.**

## 7. TỔNG HỢP GAP + ƯU TIÊN

| # | Gap | Severity | Effort | Owner đề xuất | Action |
|---|---|---|---|---|---|
| 1 | 🔴 Analytics tracking (GA4 + FB Pixel + gtag conversion) | **P0 NGHIÊM TRỌNG** | 30 phút | C12 + Letri cấp 3 ID | Letri cấp GA4 MID + FB Pixel ID + Google Ads conversion ID qua file `c12-webphache/CAP-ID-ANALYTICS-20260516.md` → em wire 3 landing |
| 2 | 🔴 Canonical URL lộ mã 552/553/635 | **P0** | 10 phút | C12 | Đổi canonical về URL landing v8 friendly (`/khoa-tong-hop/cao-cap.html`) |
| 3 | ⚠️ Sitemap chưa có 4 URL landing v8 mới | P0 | 10 phút | C12 | Thêm 4 `<loc>` + `lastmod=2026-05-16` vào sitemap.xml |
| 4 | 🟠 HTML không có Cache-Control header | P1 | Letri set Mat Bao | Letri | Vào Mat Bao admin → Settings → Cache → set HTML 300s |
| 5 | 🟠 robots.txt Sitemap dùng HTTP | P1 | 2 phút | C12 | Đổi `Sitemap:` thành HTTPS |
| 6 | 🟠 `data-c="552/553/635"` HTML attribute lộ mã (defense-in-depth) | P2 | 5 phút | C12 | Đổi `data-c` value sang slug (`cao-cap`/`chuyen-nghiep`/`thuong-hieu`) |
| 7 | 🟡 Hreflang vi-VN missing | P2 | 5 phút | C12 | Thêm `<link rel="alternate" hreflang="vi" href="...">` |
| 8 | 🟡 Cloudflare CDN chưa proxy | P3 | Letri quyết | Letri | Defer — cân nhắc lợi/hại |

## 8. CAM KẾT TIẾP THEO

- ✅ File audit này — KHÔNG báo Letri qua chat
- ⏳ Gap #1 (analytics) — CHỜ Letri cấp 3 ID qua file `c12-webphache/CAP-ID-ANALYTICS-20260516.md`
- ⏳ Gap #2 (canonical) — em fix session 16/5 sau khi Letri duyệt (5 phút mỗi landing)
- ⏳ Gap #3 (sitemap) — em fix session 16/5 (~10 phút)
- ⏳ Gap #4 (cache HTML) — Letri set trên Mat Bao admin
- ⏳ Gap #5 (robots HTTPS) — kèm Gap #3
- ⏳ Gap #6-8 — defer

## 9. KHÔNG ĐỘNG TỚI ĐÊM NAY

Em **KHÔNG đụng** code landing v8 production tối nay theo brief CEO ERP (chỉ audit, không modify). Mọi fix gap đợi session 16/5 sau khi Letri duyệt action plan.

---

— C12 Web Phache, 21:00 (verify lại 02:35 16/5 Worker 6)
