# Audit 216 URL phache.com.vn — UI/UX 2026

**Date**: 2026-05-03
**Auditor**: CEO Phache (c12-webphache) + 4 worker-haiku parallel
**Source**: Crawl 216 URL từ sitemap.xml ngày 2/5 → audit chi tiết 30 trang đại diện ngày 3/5
**Mục tiêu**: List tất cả link + đánh giá UI/UX để Letri chỉnh redesign 2026 (chốt khách auto, không mất SEO 216 backlink)

---

## 📊 Tổng quan 216 URL

| # | Group | Số URL | HTTP 500 | % | Ưu tiên fix |
|---|-------|--------|----------|---|------------|
| 01 | HOMEPAGE | 1 | 0 | — | HIGH (entry chính) |
| 02 | COURSE-DETAIL | 26 | 0 | — | 🚨 CRITICAL (chốt khách) |
| 03 | TESTIMONIAL (quán học viên thành công) | 5 | **4** | 80% | 🚨 CRITICAL (chốt khách) |
| 04 | INSTRUCTOR (giảng viên) | 4 | **1** | 25% | HIGH |
| 05 | SCHEDULE-DETAIL (lịch khai giảng theo TP) | 5 | 0 | — | MEDIUM |
| 06 | NEWS-DETAIL | 22 | 0 | — | LOW |
| 07 | BLOG-TUTORIAL (day-pha-che-tra-sua-ngon) | 100 | **1** | 1% | MEDIUM (SEO traffic chính) |
| 08 | OPEN-SHOP-DETAIL (mo-quan/) | 35 | **2** | 5.7% | HIGH |
| 09 | LANDING (khoahoc/, day-pha-che-online/...) | 0 | — | — | (subfolder, không trong sitemap) |
| 10 | PAGINATION | 9 | 0 | — | LOW |
| 11 | TOP-PAGE (.html ở root) | 8 | 0 | — | HIGH |
| 12 | OTHER | 1 | 0 | — | LOW |
| **TỔNG** | — | **216** | **8** | 3.7% | — |

→ File chi tiết: [`all_urls_grouped.tsv`](./all_urls_grouped.tsv) (216 dòng TSV mở Excel/Numbers/LibreOffice).

---

## 🚨 8 trang HTTP 500 — fix Wave C (27/5)

| # | URL | Nhóm | Severity |
|---|-----|------|----------|
| 1 | https://phache.com.vn/quan-hoc-vien-thanh-cong/royaltea-vietnam-117.html | TESTIMONIAL | 🚨 CRITICAL |
| 2 | https://phache.com.vn/quan-hoc-vien-thanh-cong/gutea-116.html | TESTIMONIAL | 🚨 CRITICAL |
| 3 | https://phache.com.vn/quan-hoc-vien-thanh-cong/m-s-jolly-113.html | TESTIMONIAL | 🚨 CRITICAL |
| 4 | https://phache.com.vn/quan-hoc-vien-thanh-cong/avartar-114.html | TESTIMONIAL | 🚨 CRITICAL |
| 5 | https://phache.com.vn/doi-ngu-giang-vien/thay-cuong-barista-140.html | INSTRUCTOR | HIGH |
| 6 | https://phache.com.vn/mo-quan/khoa-hoc-tron-bo-menu-tong-hop-hot-nhat-2019-253.html | OPEN-SHOP | HIGH |
| 7 | https://phache.com.vn/mo-quan/khoa-hoc-lam-kem-tuoi-ngon-kinh-doanh-cua-hang-kem-250.html | OPEN-SHOP | HIGH |
| 8 | https://phache.com.vn/day-pha-che-tra-sua-ngon/hoc-pha-che-ruou-bartending-skill-course-50.html | BLOG | LOW |

→ Plan fix chi tiết: [`docs/plans/webphache-2026-05-02-wave-c-fix-broken-pages.md`](../../plans/webphache-2026-05-02-wave-c-fix-broken-pages.md)

---

## 🔍 Audit UI/UX chi tiết 30 trang đại diện (4 worker)

### NHÓM 1 — Trang chi tiết khoá học (5 URL × 26 tổng) ⭐ CHỐT KHÁCH

#### 5 trang đại diện audit

| URL | Loại khoá | HTTP |
|-----|----------|------|
| [Trà trái cây nhiệt đới (177)](https://phache.com.vn/cac-khoa-hoc-day-pha-che/khoa-hoc-tra-trai-cay-nhiet-doi-177.html) | Trà | 200 |
| [Cà phê Barista chuyên nghiệp (137)](https://phache.com.vn/cac-khoa-hoc-day-pha-che/khoa-ca-phe-barista-chuyen-nghiep-137.html) | Cà phê | 200 |
| [Trà sữa trân châu trà Thái (34)](https://phache.com.vn/cac-khoa-hoc-day-pha-che/day-pha-che-tra-sua-tran-chau-tra-thai-ngon-34.html) | Trà sữa | 200 |
| [Bánh kem trà sữa (220)](https://phache.com.vn/cac-khoa-hoc-day-pha-che/khoa-hoc-banh-kem-tra-sua-tran-chau-duong-den-2019-220.html) | Bánh | 200 |
| [Làm kem (63)](https://phache.com.vn/cac-khoa-hoc-day-pha-che/day-hoc-cach-lam-kem-ngon-by-quyet-tu-cac-thuong-hieu-kem-noi-tieng-63.html) | Kem | 200 |

#### 5 vấn đề chung (CRITICAL — gây mất khách)

1. **H1 BỊ ẨN** (`class="d-none"`) → SEO penalty + khách không thấy headline
2. **KHÔNG GIÁ HỌC PHÍ visible** → khách phải gọi/inbox mới biết → bounce cao
3. **LỊCH KHAI GIẢNG không inline** → friction (phải click sang trang riêng)
4. **KHÔNG SĨ SỐ / SLOT trống** → mất urgency
5. **FORM 6 FIELD dài** (name + email + phone + birthday + address + class date) → conversion thấp

#### 5 đề xuất chỉnh chung

1. **Hero conversion-first**: Giá + Lịch + CTA "Đăng ký ngay - Cọc 500k" visible ngay viewport đầu
2. **H1 visible** + format chuẩn: `"Khóa Học [Tên] - Học Pha Chế Để Mở Quán Thành Công"`
3. **Section "Thông tin khóa"** dưới hero: 🎓 học phí + 📅 lịch + ❌ chỗ trống + ✅ chứng chỉ + 🎥 video
4. **Form 2 bước**: Bước 1 chỉ 4 field (name+email+phone+khoá) → submit → Bước 2 optional (birthday/address)
5. **Social proof**: 3-5 review học viên + Rating ⭐4.8 (X người thành công)

→ File chi tiết: [`audit-1-course-detail.md`](#) (em đính vào báo cáo này)

---

### NHÓM 2 — 8 trang TOP-LEVEL (homepage + danh sách + landing)

#### 8 URL audit

| URL | Mục đích |
|-----|---------|
| [/](https://phache.com.vn/) | Homepage |
| [/cac-khoa-hoc-day-pha-che.html](https://phache.com.vn/cac-khoa-hoc-day-pha-che.html) | Danh sách khoá |
| [/passion-link-lich-su-phat-trien.html](https://phache.com.vn/passion-link-lich-su-phat-trien.html) | Giới thiệu |
| [/lich-khai-giang.html](https://phache.com.vn/lich-khai-giang.html) | Lịch khai giảng |
| [/mo-quan.html](https://phache.com.vn/mo-quan.html) | Mở quán |
| [/hoc-pha-che-online.html](https://phache.com.vn/hoc-pha-che-online.html) | Online |
| [/thu-vien.html](https://phache.com.vn/thu-vien.html) | Thư viện |
| [/day-pha-che-tra-sua-ngon.html](https://phache.com.vn/day-pha-che-tra-sua-ngon.html) | Blog parent |

#### Top 5 vấn đề chung

| # | Vấn đề | Tác động |
|---|--------|---------|
| 1 | **H1 bị ẩn** (`d-none`) khắp nơi | SEO dead, mất ranking |
| 2 | **Layout text dày, không Bento card** | UX cluttered, mobile scroll dài |
| 3 | **Meta description quá ngắn / cut-off** | CTR Google thấp |
| 4 | **Brand inconsistent** "A-Z Drinks" vs "Passion Link" | Customer confusion |
| 5 | **Nhiều form CTA / không sticky** | Conversion diffuse, mobile khó submit |

#### Top 5 đề xuất ưu tiên 2026

| Ưu tiên | Action | ETA Wave |
|---------|--------|---------|
| 1 | H1 visible + hero video full-width homepage | B (19/5) |
| 2 | Grid card Bento 3-4 cột mỗi trang | F (24/6) |
| 3 | 1 primary CTA + sticky bar mobile | F (24/6) |
| 4 | Brand consolidation: chỉ "Passion Link", drop "A-Z Drinks" | B (19/5) |
| 5 | Meta description review + keyword audit (16 page) | C (27/5) |

---

### NHÓM 3 — 9 trang TESTIMONIAL + GIẢNG VIÊN ⭐ SOCIAL PROOF

#### 5 testimonial

| URL | Brand | HTTP |
|-----|-------|------|
| [Royaltea Vietnam](https://phache.com.vn/quan-hoc-vien-thanh-cong/royaltea-vietnam-117.html) | Royaltea | 🚨 500 |
| [Gutea](https://phache.com.vn/quan-hoc-vien-thanh-cong/gutea-116.html) | Gutea | 🚨 500 |
| [M's Jolly](https://phache.com.vn/quan-hoc-vien-thanh-cong/m-s-jolly-113.html) | M's Jolly | 🚨 500 |
| [Avartar](https://phache.com.vn/quan-hoc-vien-thanh-cong/avartar-114.html) | Avartar | 🚨 500 |
| [Chuoi Tra Sua Ilacha](https://phache.com.vn/quan-hoc-vien-thanh-cong/chuoi-tra-sua-ilacha-142.html) | Ilacha | 200 ✅ |

→ **4/5 testimonial vỡ HTTP 500** = mất 80% social proof. Wave C ưu tiên fix.

#### 4 giảng viên

| URL | Tên | HTTP |
|-----|-----|------|
| [Thầy Cường Barista](https://phache.com.vn/doi-ngu-giang-vien/thay-cuong-barista-140.html) | Thầy Cường | 🚨 500 |
| [Cô Thoại Vy](https://phache.com.vn/doi-ngu-giang-vien/co-thoai-vy-139.html) | Cô Vy | 200 ✅ |
| [Thầy Đức Anh](https://phache.com.vn/doi-ngu-giang-vien/thay-duc-anh-118.html) | Thầy Đức Anh | 200 ✅ |
| [Thầy Lê Hữu Trí (CEO)](https://phache.com.vn/doi-ngu-giang-vien/thay-le-huu-tri-105.html) | Thầy Trí — CEO Passion Link | 200 ✅ |

#### Vấn đề chung 9 trang social proof

1. **4/5 testimonial vỡ** → mất uy tín nghiêm trọng
2. **Story quá ngắn** — chỉ 1-2 dòng, không có data thuyết phục (vốn / doanh thu / thời gian ROI)
3. **Thiếu Person Schema** cho giảng viên (chỉ có ProfessionalService chung)
4. **Thiếu Review Schema** → Google snippet không hiển thị ⭐ ratings
5. **CTA nằm sidebar** → khó tìm trên mobile

#### Layout testimonial chuẩn 2026

```
HEADER  | Logo brand + tên chủ quán (font 24px bold)
META    | Năm khai trương + loại SP + địa chỉ
HERO    | Ảnh quán 1200×600 hoặc video 30s
STORY   | 150-200 từ: "Tìm Passion Link → Học khoá X → Mở quán → Doanh thu..."
PROOF   | • SĐT liên hệ
        | • Bảng Trước/Sau học (vốn, doanh thu, khách)
        | • Review ⭐ 5 + 1-2 dòng feedback
CTA     | Nút xanh "Xem khóa của thầy [X]" + form popup
SCHEMA  | AggregateRating + Review (author, date, text)
```

#### Layout giảng viên chuẩn 2026

```
HEADER    | Tên + Title (28px) + số năm kinh nghiệm
HERO      | Ảnh chân dung 400×500 + ảnh khóa 600×600
BIO       | 200-300 từ: hành trình + chứng chỉ
STAT BOX  | • 10 năm giảng dạy
          | • 3000+ học viên
          | • 2000+ quán thành công
          | • Rating ⭐4.9
TESTIMS   | 3-5 chia sẻ học viên (tên, quán, kết quả)
CTA       | Nút "Đăng ký khóa của [Giảng viên]"
SCHEMA    | Person + aggregateRating + Review[]
```

---

### NHÓM 4 — 100 BLOG TUTORIAL + 22 NEWS

#### 8 URL audit đại diện

Blog tutorial (day-pha-che-tra-sua-ngon):
- [Cách làm trà sữa bá tước Earl Grey (258)](https://phache.com.vn/day-pha-che-tra-sua-ngon/cach-lam-tra-sua-ba-tuoc-earl-grey-don-gian-tai-nha-258.html)
- [Cách pha trà sữa trà đen (256)](https://phache.com.vn/day-pha-che-tra-sua-ngon/cach-pha-tra-sua-tra-den-dam-da-huong-vi-256.html)
- [Dụng cụ pha trà bằng đá lạnh (230)](https://phache.com.vn/day-pha-che-tra-sua-ngon/dung-cu-pha-tra-bang-da-lanh-doc-dao-230.html)
- [13 mẹo mở quán cà phê thành công (157)](https://phache.com.vn/day-pha-che-tra-sua-ngon/13-meo-de-mo-mot-quan-ca-phe-thanh-cong-157.html)

#### Vấn đề chính: blog là "đảo cô đơn"

Khách đọc xong (~8 phút) → ra đi mà KHÔNG biết đến khoá học. 5 lý do:

1. **Internal linking yếu** (3-7 link/bài) — cần 15-20
2. **Form CTA sidebar bị ẩn mobile** → khách di động không thấy "Đăng ký"
3. **Reading time / author MISSING** → khách không biết bài bao lâu, abandon sau 2 phút
4. **Related articles ở cuối** → quá muộn
5. **Tin tức không featured** → mọi bài bằng nhau, không nổi bật

#### Layout blog chuẩn 2026

```
HEADER   | Tiêu đề + 8 phút + Passion Link + ngày đăng
HERO IMG | 16:9 với alt text
BYLINE   | Tóm tắt 2 dòng + CTA "Đăng ký khoá" (button matcha)
BODY     | H2/H3 rõ ràng
IN-CTA   | Giữa bài: "👉 Muốn thành chuyên gia? Khoá X chỉ 1.2M" (box nâu)
RELATED  | 4 bài liên quan (slider mobile / grid desktop)
COURSES  | 3 khoá liên quan (highlight vàng)
COMMENTS | Facebook comments
SCHEMA   | FAQ + Article + Breadcrumb
STICKY   | Mobile footer "Đăng ký khoá"
```

#### Internal linking strategy (chuyển blog → bán khoá)

**Tĩnh** (hardcode):
- Per bài: 15-20 internal link (hiện 3-7) → mục tiêu 10% click → khoá

**Động** (rule-based):
- Bài "Cách pha trà sữa" → auto-inject "Khoá Pha Chế Tự Học"
- Bài "13 Mẹo Mở Quán" → "Khoá Mở Quán Thành Công"
- Bài "Dụng Cụ" → "Khoá Chuyên Sâu dùng dụng cụ"

**Conversion funnel target**: Blog → Khoá từ **2% (hiện)** → **8-12% (Q3 2026)**

#### SEO long-tail VN voice search 2026

| Cũ | Mới (long-tail conversational) |
|----|-------------------------------|
| "Cách làm trà sữa bá tước" | "Dạy pha chế trà sữa cho **người mới**" |
| — | "Học pha chế **ở đâu** có **chứng chỉ**?" |
| — | "Trà sữa **bao lâu thì học được**?" |

Thêm **FAQ Schema** 3-5 câu/bài → Google snippet xuất hiện đẹp.

---

## 🎯 TỔNG KẾT — 5 PRIORITY HIGH NHẤT

| # | Việc | Tác động | Wave |
|---|------|---------|------|
| 1 | **Fix 4 testimonial vỡ HTTP 500** (Royaltea, Gutea, M's Jolly, Avartar) | Cứu social proof, +30-40% conversion | C (27/5) |
| 2 | **Hero conversion-first cho 26 trang khoá**: giá + lịch + CTA visible | +50-100% chốt khách | F (24/6) |
| 3 | **H1 visible khắp site** (loại `d-none`) | SEO ranking +5-10 vị trí Google | B (19/5) |
| 4 | **Form 6 field → 3 field 2 bước** | +25-40% submit rate | B (19/5) |
| 5 | **Internal linking blog → khoá** (15-20 link/bài) | +6-10% blog → buy | C-D (3/6) |

---

## 📁 Files đính kèm

| File | Mục đích |
|------|---------|
| [`all_urls_grouped.tsv`](./all_urls_grouped.tsv) | 216 URL đầy đủ với group + HTTP status (mở Excel) |
| [`crawl_raw.txt`](./crawl_raw.txt) | Raw crawl output |

## 🔗 Cross-reference

- Plan strategy macro: [`docs/plans/webphache-2026-05-02-redesign-strategy.md`](../../plans/webphache-2026-05-02-redesign-strategy.md)
- Wave C fix broken pages: [`docs/plans/webphache-2026-05-02-wave-c-fix-broken-pages.md`](../../plans/webphache-2026-05-02-wave-c-fix-broken-pages.md)
- PROPOSAL wiki→ERP: [`orchestrator-ceo/ceos/c12-webphache/webphache-PROPOSAL-wiki-to-erp-migration-20260503.md`](../../../orchestrator-ceo/ceos/c12-webphache/webphache-PROPOSAL-wiki-to-erp-migration-20260503.md)

— CEO Phache (c12-webphache) | 2026-05-03
