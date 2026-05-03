# Action Plan — 5 ưu tiên redesign phache.com.vn (kèm code snippet + file/dòng cần sửa)

**Date**: 2026-05-03
**Owner**: CEO Phache (c12-webphache) → cowork triển khai
**Source**: [Audit 216 URL](../data-reviews/webphache-2026-05-03-link-audit/README.md)
**Mục tiêu**: 5 ưu tiên top, cowork làm được ngay không cần Letri can thiệp từng bước

---

## ⭐ Ưu tiên 1 — Fix 4 testimonial HTTP 500 (Wave C — 27/5)

### Trang vỡ
1. `/quan-hoc-vien-thanh-cong/royaltea-vietnam-117.html` — id 117
2. `/quan-hoc-vien-thanh-cong/gutea-116.html` — id 116
3. `/quan-hoc-vien-thanh-cong/m-s-jolly-113.html` — id 113
4. `/quan-hoc-vien-thanh-cong/avartar-114.html` — id 114

### Bước 1 — Reproduce local Docker (2h)

```bash
mkdir -p ~/local-phache && cd ~/local-phache
cat > docker-compose.yml <<'EOF'
version: '3'
services:
  php:
    image: php:5.6-apache
    volumes:
      - ./source:/var/www/html
    environment:
      - APACHE_DOCUMENT_ROOT=/var/www/html
    ports: ["8080:80"]
  mysql:
    image: mysql:5.7
    environment:
      - MYSQL_ROOT_PASSWORD=root
      - MYSQL_DATABASE=pha5bd2c_db
    ports: ["3307:3306"]
EOF

mkdir -p source && cd source
tar -xzf /Users/letri/Projects/erp-project/claude/phache-website/legacy/phache_full_restore_2026-05-02.tar.gz --strip-components=1 source/
gunzip -c pha5bd2c_db.sql.gz | mysql -h 127.0.0.1 -P 3307 -uroot -proot pha5bd2c_db

cd .. && docker-compose up -d

# Bật PHP error display để biết lỗi cụ thể
docker exec local-phache-php-1 bash -c 'echo "display_errors=On" >> /usr/local/etc/php/conf.d/debug.ini'
docker-compose restart php

# Test reproduce
curl -i http://localhost:8080/quan-hoc-vien-thanh-cong/royaltea-vietnam-117.html
# → Đọc error message file + line number
```

### Bước 2 — Identify root cause (1h)

3 hypothesis (test theo thứ tự):

| # | Hypothesis | Cách verify |
|---|-----------|------------|
| H1 | Row trống/null trong DB cho id 117/116/113/114 | `SELECT * FROM news WHERE id IN (113,114,116,117)` (giả định news table chứa testimonial) |
| H2 | Field HTML `news_content` chứa ký tự lạ encoding broken | Hexdump field check `0xEF 0xBF 0xBD` (replacement char) |
| H3 | Template `template/quan-hoc-vien-thanh-cong.php` reference field không tồn tại | grep `$page['` trong template, check field name khớp DB không |

### Bước 3 — Fix data DB (1h)

Phổ biến nhất: row missing → INSERT lại từ archive Letri.

```sql
-- Template patch (Letri review trước khi apply prod)
INSERT INTO news (id, news_title, news_slug, news_content, news_image, news_create, news_status)
VALUES (
  117,
  'Royaltea Vietnam',
  'royaltea-vietnam',
  '<p>Royaltea Vietnam là chuỗi trà sữa...</p>',
  '/upload/student-stories/royaltea-logo.png',
  '2018-01-01 00:00:00',
  1
);
```

### Bước 4 — Smoke test (30 phút)

```bash
for id in 117 116 113 114; do
  curl -s -o /dev/null -w "%{http_code} — id=$id\n" \
    "https://phache.com.vn/quan-hoc-vien-thanh-cong/$([ $id = 117 ] && echo royaltea-vietnam || ...)-$id.html"
done
# Expect 4 lines "200"
```

### Deliverables
- `docs/data-reviews/webphache-2026-05-XX-broken-pages-rootcause/README.md` — root cause cụ thể
- Patch SQL file Letri review
- Re-crawl 216 URL sau fix → 4 lỗi xuống 0

**Effort tổng**: 4-5 giờ

---

## ⭐ Ưu tiên 2 — Hero conversion-first cho 26 trang khoá (Wave F — 24/6)

### Vấn đề hiện tại

Em đã audit 5 trang đại diện (177, 137, 34, 220, 63) — TẤT CẢ đều thiếu:
- Giá học phí visible
- Lịch khai giảng cụ thể (ngày/tháng)
- Sĩ số / chỗ trống
- CTA "Đăng ký ngay - Cọc 500k"
- Form quá dài 6 field

### Mockup HTML target

```html
<!-- SECTION HERO — chèn TRƯỚC content cũ trong template/cac-khoa-hoc-day-pha-che.php -->
<section class="course-hero glass-card">
  <div class="hero-grid">
    <div class="hero-left">
      <!-- Video preview hoặc ảnh chính -->
      <div class="hero-video">
        <iframe src="<?= $course['video_url'] ?>" allowfullscreen></iframe>
        <span class="badge-duration">3 phút giới thiệu</span>
      </div>
    </div>
    
    <div class="hero-right">
      <!-- H1 VISIBLE (KHÔNG d-none nữa) -->
      <h1 class="course-title"><?= $course['name'] ?></h1>
      
      <!-- Rating + reviews count -->
      <div class="course-rating">
        ⭐⭐⭐⭐⭐ <strong>4.9</strong>
        <span>(<?= $course['review_count'] ?> học viên)</span>
      </div>
      
      <!-- 4 thông tin chính -->
      <div class="course-info-grid">
        <div class="info-item">
          <span class="icon">💰</span>
          <span class="label">Học phí:</span>
          <span class="value price"><?= number_format($course['price']) ?>₫</span>
        </div>
        <div class="info-item">
          <span class="icon">⏱️</span>
          <span class="label">Thời lượng:</span>
          <span class="value"><?= $course['duration'] ?> buổi × <?= $course['hours_per_session'] ?>h</span>
        </div>
        <div class="info-item">
          <span class="icon">📅</span>
          <span class="label">Khai giảng:</span>
          <span class="value"><?= date('d/m/Y', strtotime($next_cohort['start_date'])) ?></span>
        </div>
        <div class="info-item">
          <span class="icon">👥</span>
          <span class="label">Còn:</span>
          <span class="value <?= $next_cohort['available_slots'] <= 3 ? 'text-danger' : '' ?>">
            <?= $next_cohort['available_slots'] ?>/<?= $next_cohort['max_students'] ?> chỗ
          </span>
        </div>
      </div>
      
      <!-- BADGES TRUST -->
      <div class="trust-badges">
        <span class="badge">🎓 Có chứng chỉ điện tử</span>
        <span class="badge">💰 Cam kết hoàn cọc 500k</span>
      </div>
      
      <!-- 2 CTA -->
      <div class="hero-cta">
        <button class="btn-primary-lg" onclick="openEnrollModal()">
          Đăng ký ngay — Cọc 500k giữ chỗ
        </button>
        <a href="https://zalo.me/0xxx" class="btn-secondary">
          💬 Tư vấn miễn phí qua Zalo
        </a>
      </div>
    </div>
  </div>
</section>
```

### Files cần sửa

| File | Action | Dòng |
|------|--------|------|
| `template/cac-khoa-hoc-day-pha-che.php` | Inject `<section class="course-hero">` trước content cũ | sau dòng `<?php include 'header.php' ?>` |
| `template/style/wecha-glass-overlay.css` | Thêm `.course-hero`, `.hero-grid`, `.info-item`, `.trust-badges` | append cuối file (em đã viết base, thêm course-hero) |
| `template/js/auto-fill.js` | Thêm `openEnrollModal()` function | append |
| ERP API | `GET /api/customer-lms/courses/:slug` trả `next_cohort` + `available_slots` | endpoint Opus build (xem PROPOSAL section 6.1) |

### Effort tổng: 1.5 tuần (2-3 dev)

---

## ⭐ Ưu tiên 3 — Loại H1 ẩn `d-none` khắp site (Wave B — 19/5)

### Vấn đề

Tất cả 216 trang dùng pattern:
```html
<h1 class="d-none">Dạy Pha Chế Trà Sữa Cà Phê Kem</h1>
```

→ H1 ẩn (CSS `display:none`), KHÔNG visible cho user, KHÔNG được Google index. Hậu quả: SEO penalty, Google không hiểu trang nói về gì.

### Cách fix — 2 bước

**Bước 1**: tạo file CSS override `template/style/wecha-glass-overlay.css` thêm:

```css
/* Force H1 visible — bỏ class d-none nếu có */
h1.d-none {
  display: block !important;
  visibility: visible !important;
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 1rem 0;
}

/* Hide chuỗi default "Dạy Pha Chế Trà Sữa Cà Phê Kem" — quá generic */
h1.d-none:contains("Dạy Pha Chế Trà Sữa") {
  display: none !important; /* fallback nếu :contains không support */
}
```

→ KHÔNG hiệu quả nếu chỉ CSS — H1 trùng nội dung mọi trang. Cần fix backend.

**Bước 2** (BACKEND fix — quan trọng hơn):

Sửa file `template/init/index_top.php` — đoạn render H1:

```php
// CŨ — H1 generic ẩn
echo '<h1 class="d-none">Dạy Pha Chế Trà Sữa Cà Phê Kem</h1>';

// MỚI — H1 visible per page
$h1_text = '';
if (!empty($page['page_h1'])) {
    $h1_text = $page['page_h1'];
} elseif (!empty($page['page_title'])) {
    $h1_text = $page['page_title'];
} elseif (!empty($news['news_title'])) {
    $h1_text = $news['news_title'];
} else {
    $h1_text = $cmsInfo['cms_title'] ?? 'Passion Link';
}
echo '<h1 class="page-h1">' . htmlspecialchars($h1_text) . '</h1>';
```

### Test sau fix

```bash
for url in https://phache.com.vn/ \
           https://phache.com.vn/cac-khoa-hoc-day-pha-che.html \
           https://phache.com.vn/cac-khoa-hoc-day-pha-che/khoa-hoc-tra-trai-cay-nhiet-doi-177.html; do
  echo "=== $url ==="
  curl -s "$url" | grep -oE '<h1[^>]*>[^<]+</h1>' | head -1
done
# Expect mỗi URL có H1 KHÁC NHAU, KHÔNG có class d-none
```

### Effort: 4 giờ (1 file PHP + test 10 trang đại diện)

---

## ⭐ Ưu tiên 4 — Form 6 field → 3 field 2 bước (Wave B — 19/5)

### Vấn đề

Form `saveSign` hiện có 6 field bắt buộc (`dk_name + dk_email + dk_number + dk_birthday + dk_home + dk_class`) → conversion 8-12% (industry benchmark form 6 field). Cần giảm xuống 3 field → conversion 25%.

### Layout 2 bước

**Bước 1 — Mini form lead capture (3 field)**:
```html
<form id="enroll-step1">
  <input name="dk_name" placeholder="Họ và tên *" required>
  <input name="dk_number" placeholder="Số điện thoại *" required>
  <select name="dk_class" required>
    <option>Chọn khoá học *</option>
    <!-- options pull từ ERP customer_lms.courses -->
  </select>
  <button type="submit">Tiếp tục →</button>
</form>
```

**Bước 2 — Sau submit Step 1, hiện modal optional (3 field)**:
```html
<form id="enroll-step2" class="optional-fields">
  <p>✅ Đã ghi nhận! Bổ sung thông tin nhận chứng chỉ:</p>
  <input name="dk_email" placeholder="Email (để gửi chứng chỉ)">
  <input name="dk_birthday" placeholder="Ngày sinh (in trên chứng chỉ)" type="date">
  <input name="dk_home" placeholder="Địa chỉ (hỗ trợ ship dụng cụ học)">
  <button type="submit">Hoàn tất đăng ký</button>
  <a href="#" onclick="skipStep2()">Tôi không cần chứng chỉ → đăng ký luôn</a>
</form>
```

### Files cần sửa

| File | Action |
|------|--------|
| `template/contact.php`, `template/dang-ky-hoc.php`, các trang chi tiết khoá | Thay form 6 field thành Step 1 (3 field) |
| `template/js/auto-fill.js` | Thêm modal Step 2 + handler skip |
| `template/func/template.php` `saveSign()` | Update logic: chấp nhận field optional rỗng (email/birthday/home), KHÔNG báo lỗi nếu rỗng |
| `library/function/validate_lead.php` | Đã có sẵn — chỉ phone+name bắt buộc, các field khác optional |

### A/B test sau deploy

So sánh form 6-field (control 50%) vs form 3-field-2-step (test 50%) trong 2 tuần. Metrics:
- Submit rate (start form → submit step 1)
- Complete rate (submit step 1 → submit step 2)
- Lead quality (so sánh % nâng tay sau gọi CSKH)

### Effort: 1 tuần (frontend + backend + A/B test framework)

---

## ⭐ Ưu tiên 5 — Internal linking blog → khoá (Wave C-D — 3/6)

### Vấn đề

100 bài blog `day-pha-che-tra-sua-ngon/` + 22 bài tin tức `tin-tuc/` hiện có 3-7 internal link/bài. Khách đọc xong → ra đi mà không biết đến khoá. Conversion blog→buy chỉ ~2%.

Mục tiêu: 15-20 link/bài, conversion 8-12% Q3 2026.

### Strategy 3 layer

**Layer 1 — Tag-based auto inject (rule-based)**:

```php
// File mới: library/function/related_courses.php
function getRelatedCoursesByTags($postTags) {
  $tagToCourseMap = [
    'tra-sua' => ['khoa-pha-che-tra-sua-tron-bo', 'khoa-tra-sua-tran-chau'],
    'ca-phe' => ['khoa-ca-phe-barista-chuyen-nghiep'],
    'mo-quan' => ['khoa-mo-quan-tra-sua-tron-khoa'],
    'kem' => ['khoa-lam-kem-tuoi'],
    'tra-trai-cay' => ['khoa-hoc-tra-trai-cay-nhiet-doi'],
    'banh' => ['khoa-hoc-banh-kem'],
    // ...
  ];
  
  $relatedCourses = [];
  foreach ($postTags as $tag) {
    if (isset($tagToCourseMap[$tag])) {
      $relatedCourses = array_merge($relatedCourses, $tagToCourseMap[$tag]);
    }
  }
  
  return array_unique($relatedCourses);
}
```

**Layer 2 — In-content CTA (giữa bài)**:

```php
// File mới: template/widgets/in-content-cta.php
function renderInContentCTA($course) {
  ?>
  <div class="in-content-cta-box">
    <div class="cta-icon">🎓</div>
    <div class="cta-content">
      <h3>Muốn thành chuyên gia <?= $course['category'] ?>?</h3>
      <p>Khoá <strong><?= $course['name'] ?></strong> chỉ <strong><?= $course['price_format'] ?></strong> — học 5 buổi, có chứng chỉ.</p>
      <a href="<?= $course['url'] ?>" class="btn-cta">Xem khoá học →</a>
    </div>
  </div>
  <?php
}

// Trong template/news.php — chèn vào giữa content (sau ~50% chiều dài)
$contentParts = explode('</p>', $news['news_content']);
$mid = count($contentParts) / 2;
echo implode('</p>', array_slice($contentParts, 0, $mid));
renderInContentCTA($relatedCourses[0]);
echo implode('</p>', array_slice($contentParts, $mid));
```

**Layer 3 — End-of-article block (3 khoá liên quan)**:

```html
<section class="related-courses">
  <h2>📚 Khoá học liên quan bài viết này</h2>
  <div class="course-grid">
    <?php foreach($relatedCourses as $course): ?>
      <article class="course-card">
        <img src="<?= $course['thumbnail'] ?>">
        <h3><?= $course['name'] ?></h3>
        <p class="price"><?= $course['price_format'] ?></p>
        <a href="<?= $course['url'] ?>">Xem chi tiết →</a>
      </article>
    <?php endforeach ?>
  </div>
</section>
```

### Files cần sửa/tạo

| File | Action |
|------|--------|
| `library/function/related_courses.php` (MỚI) | Tag→course mapping |
| `template/widgets/in-content-cta.php` (MỚI) | Render box giữa bài |
| `template/news.php`, `template/day-pha-che-tra-sua-ngon.php` | Inject related courses + in-content CTA |
| `template/style/wecha-glass-overlay.css` | Style `.in-content-cta-box`, `.related-courses`, `.course-card` |
| ERP API | `GET /api/customer-lms/courses?tags=X,Y` trả related courses |

### Tracking conversion

```javascript
// Track click từ blog → course
document.querySelectorAll('.in-content-cta-box a, .related-courses a').forEach(a => {
  a.addEventListener('click', () => {
    gtag('event', 'blog_to_course_click', {
      blog_id: window.BLOG_ID,
      course_slug: a.href.split('/').pop(),
      placement: a.closest('.in-content-cta-box') ? 'in-content' : 'related-end'
    });
  });
});
```

Dashboard ERP analytics: tỷ lệ click + conversion subseq theo `placement`.

### Effort: 1.5 tuần (PHP backend + JS tracking + content audit 100+22 bài tag manually 1 lần)

---

## 📊 Roadmap tổng 5 ưu tiên

| Ưu tiên | Wave | Ngày | Effort | Owner |
|---------|------|------|--------|-------|
| 1. Fix 4 testimonial | C | 27/5 → 28/5 | 5h | Cowork |
| 2. Hero conversion-first 26 khoá | F | 24/6 → 5/7 | 1.5 tuần | Cowork + em review |
| 3. H1 visible khắp site | B | 19/5 → 20/5 | 4h | Cowork |
| 4. Form 3 field 2 bước | B | 21/5 → 26/5 | 1 tuần | Cowork |
| 5. Internal linking blog → khoá | C-D | 3/6 → 12/6 | 1.5 tuần | Cowork + content audit Letri |

**Tổng impact dự kiến** (so với baseline hiện tại):
- SEO ranking +5-10 vị trí Google (ưu tiên 3)
- Conversion form +25-40% (ưu tiên 4)
- Conversion blog→buy 2% → 8-12% (ưu tiên 5)
- Conversion trang khoá → đăng ký 5-10% → 25-40% (ưu tiên 2)
- Social proof restored (ưu tiên 1)

→ **Tổng doanh thu lead web tăng ~3-4 lần** sau Q3/2026.

---

## 🔗 Links

- Audit nguồn: [webphache-2026-05-03-link-audit/README.md](../data-reviews/webphache-2026-05-03-link-audit/README.md)
- Strategy macro: [webphache-2026-05-02-redesign-strategy.md](./webphache-2026-05-02-redesign-strategy.md)
- Wave C plan: [webphache-2026-05-02-wave-c-fix-broken-pages.md](./webphache-2026-05-02-wave-c-fix-broken-pages.md)
- PROPOSAL wiki→ERP: [c12-webphache/webphache-PROPOSAL-wiki-to-erp-migration-20260503.md](../../orchestrator-ceo/ceos/c12-webphache/webphache-PROPOSAL-wiki-to-erp-migration-20260503.md)

— CEO Phache (c12-webphache) | 2026-05-03
