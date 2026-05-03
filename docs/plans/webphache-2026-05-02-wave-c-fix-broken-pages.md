# Wave C — Fix 8 broken pages + audit DB content (1 tuần)

**Plan date**: 2026-05-02
**Triển khai**: 27/5 → 2/6/2026 (sau khi Phase A+B soak ổn)
**Owner**: Cowork làm độc lập, em (CEO Phache) review
**Effort**: ~1 tuần (40 giờ dev)
**Block**: Phase B soak ổn (≥ 26/5/2026)

---

## 🎯 Mục tiêu

Fix 8 trang HTTP 500 phát hiện từ crawl 216 URL ngày 2/5/2026 — đặc biệt **4 trang testimonial vỡ** đang làm khách KHÔNG chốt (social proof bị mất).

Đồng thời audit nội dung DB phache để chuẩn bị migrate sang schema ERP mới (instructors, student_stories, blog_posts, course_reviews) cho Wave D-H redesign 2026.

---

## 📋 Danh sách 8 trang vỡ (verified 2/5/2026 16:00)

| # | URL | Loại | Severity |
|---|-----|------|----------|
| 1 | `/quan-hoc-vien-thanh-cong/royaltea-vietnam-117.html` | Testimonial Royaltea | 🚨 CRITICAL |
| 2 | `/quan-hoc-vien-thanh-cong/gutea-116.html` | Testimonial Gutea | 🚨 CRITICAL |
| 3 | `/quan-hoc-vien-thanh-cong/m-s-jolly-113.html` | Testimonial M's Jolly | 🚨 CRITICAL |
| 4 | `/quan-hoc-vien-thanh-cong/avartar-114.html` | Testimonial Avartar | 🚨 CRITICAL |
| 5 | `/doi-ngu-giang-vien/thay-cuong-barista-140.html` | Giảng viên thầy Cường | HIGH |
| 6 | `/mo-quan/khoa-hoc-tron-bo-menu-tong-hop-hot-nhat-2019-253.html` | Khoá học | HIGH |
| 7 | `/mo-quan/khoa-hoc-lam-kem-tuoi-ngon-kinh-doanh-cua-hang-kem-250.html` | Khoá học | HIGH |
| 8 | `/day-pha-che-tra-sua-ngon/hoc-pha-che-ruou-bartending-skill-course-50.html` | Blog | LOW |

---

## 🔬 Hypothesis nguyên nhân vỡ

Từ phân tích pattern URL + audit codebase trước đó:

**Hypothesis #1 (LIKELY)**: query DB `getPage()` hoặc `getPageDetail()` trong `library/function/db.php` trả về row trống cho id 113-117/140/250-253/50 → PHP fatal khi truy cập field NULL không check.

**Hypothesis #2**: schema 11 table `pha5bd2c_db` thiếu join cần thiết (vd `support_online`, `gallery_imgs`) → query SQL fail.

**Hypothesis #3**: file template `template/<page>.php` reference variable không tồn tại khi page id đặc biệt.

**Hypothesis #4**: ảnh upload `/upload/...` đường dẫn rỗng → `imagecreatefromjpeg()` fatal trong TimThumb.

---

## 🛠 Quy trình Wave C (5 bước)

### Bước 1 — Reproduce local Docker (3h, 27/5)

```bash
# Setup Docker stack PHP 5.6 + MySQL 5.7 mirror Mat Bao
mkdir -p ~/local-phache && cd ~/local-phache
cat > docker-compose.yml <<'EOF'
version: '3'
services:
  php:
    image: php:5.6-apache
    volumes:
      - ./source:/var/www/html
    ports: ["8080:80"]
  mysql:
    image: mysql:5.7
    environment: { MYSQL_ROOT_PASSWORD: root, MYSQL_DATABASE: pha5bd2c_db }
    ports: ["3307:3306"]
EOF

# Extract source từ backup bundle
cd source && tar -xzf /Users/letri/Projects/erp-project/claude/phache-website/legacy/phache_full_restore_2026-05-02.tar.gz --strip-components=1 source/

# Import 3 DB
gunzip -c pha5bd2c_db.sql.gz | mysql -h 127.0.0.1 -P 3307 -uroot -proot pha5bd2c_db

docker-compose up -d
# Truy cập http://localhost:8080/quan-hoc-vien-thanh-cong/royaltea-vietnam-117.html
# → Reproduce HTTP 500 LOCAL
```

### Bước 2 — Bật error_log + identify root cause (4h, 27/5)

```bash
# Trong container PHP, bật error display
docker exec -it local-phache_php_1 bash
echo "display_errors = On" >> /usr/local/etc/php/php.ini
echo "error_reporting = E_ALL" >> /usr/local/etc/php/php.ini
service apache2 reload

# Refresh trang vỡ → đọc error chính xác (file + line + message)
# Vd: "Trying to get property 'name' of non-object in template/quan-hoc-vien-thanh-cong.php on line 42"
```

Verify 3 hypothesis trên với từng trang vỡ. Ghi root cause vào file `docs/data-reviews/webphache-2026-05-XX-broken-pages-rootcause/`.

### Bước 3 — Fix data DB (4h, 28/5)

Phổ biến nhất: row thiếu hoặc field NULL.

```sql
-- Vd kiểm Royaltea Vietnam id=117
SELECT * FROM page WHERE id = 117;
SELECT * FROM news WHERE id = 117;
SELECT * FROM gallery WHERE id = 117;

-- Nếu row trống → check sitemap.xml URL đúng id chưa
-- Nếu row có nhưng field null → INSERT/UPDATE bổ sung dữ liệu thật từ archive nội bộ Letri có
```

**KHÔNG sửa code template** trừ khi data fix không đủ — vì code template động đến SEO. Nếu phải sửa:
- Add null guard `if (isset($var['name'])) ...`
- KHÔNG đổi DOM HTML cấu trúc (preserve SEO)

### Bước 4 — Audit DB content cho Wave D migration (16h, 29-30/5)

Output 4 file `docs/data-reviews/webphache-2026-05-XX-content-audit/`:

#### 4.1 `instructors.md` (4 giảng viên)

Map từ DB phache → schema ERP `instructors` mới:

```yaml
- code: thay-cuong-barista
  full_name: "Thầy Cường"
  title: "Barista chuyên nghiệp"
  bio_html: "<p>...</p>"
  photo_url: "/upload/instructors/cuong.jpg"
  social: { facebook: "...", youtube: "..." }
  courses_taught: ["khoa-pha-che-cafe", "khoa-barista"]
  achievements: ["Vô địch Latte Art HCM 2018", ...]
```

#### 4.2 `student_stories.md` (4 quán thành công)

```yaml
- brand_name: "Royaltea Vietnam"
  brand_logo: "/upload/student-stories/royaltea.png"
  founded_year: 2018
  branches_count: 25
  story_html: "<p>Chủ quán đã học khoá X năm 2017, sau đó mở quán đầu...</p>"
  courses_taken: ["khoa-pha-che-tra-sua-tong-hop"]
  photos: ["/upload/...1.jpg", ...]
  video_youtube: "https://youtube.com/watch?v=..."
```

#### 4.3 `courses.md` (28 khoá hiện có)

Map từ DB phache `news` (do hệ thống cũ dùng news table chứa cả khoá học) → ERP `courses` schema:

```yaml
- code: khoa-hoc-tra-trai-cay-nhiet-doi
  external_id: 177  # giữ ID legacy để 301 redirect
  title: "KHÓA HỌC PHA CHẾ TRÀ TRÁI CÂY NHIỆT ĐỚI - 10 MÓN HOT NHẤT"
  slug: "khoa-hoc-tra-trai-cay-nhiet-doi"
  category: "tea"
  level: "intermediate"
  duration_hours: 15  # 5 buổi × 3h
  price_vnd: 2500000
  has_certificate: true
  thumbnail_url: "/upload/news/khoa-tra-hoa-qua-nhiet-doi.jpg"
  trailer_video_youtube: "Y_iPuOQob_c"
  description_html: "..."
  seo_meta_title: "KHÓA HỌC PHA CHẾ TRÀ TRÁI CÂY NHIỆT ĐỚI..."
  seo_meta_description: "Học pha chế trà trái cây..."
  seo_keywords: ["học pha chế trà trái cây", ...]
```

#### 4.4 `blog_posts.md` (~40 bài tin-tuc + day-pha-che-tra-sua-ngon)

Tương tự với category=blog, tags theo từ khoá hiện có.

### Bước 5 — Verify + report (3h, 1-2/6)

- Re-crawl 216 URL → tất cả phải HTTP 200
- Lighthouse SEO trên 3 trang testimonial fix → ≥ 90
- Diff `<head>` 5 trang trước/sau → KHÔNG đổi (SEO preserve)
- Output `docs/audits/webphache-2026-06-02-wave-c-completion.md` báo cáo:
  - 8/8 trang fix xong
  - Số row DB add/update
  - Schema audit Wave D ready (4 file content audit)

---

## 🚨 Risk + mitigation

| Risk | Mitigation |
|------|-----------|
| Local Docker khác Mat Bao prod (PHP version, extension) | Mirror PHP 5.6.40 + extension list từ cPanel screenshot |
| Sửa data DB rồi rớt sang prod sai | KHÔNG sửa prod DB từ Wave C — chỉ identify + ghi report. Letri review report → mới apply prod |
| Không có dữ liệu thật cho 4 testimonial (vì DB rỗng) | Letri cấp ảnh + story từ kho marketing nội bộ |
| Fix code legacy gây vỡ trang khác | Backup file `template/<page>.php.bak-2026-05-XX` trước; smoke test 216 URL sau |

---

## 📦 Deliverables Wave C

| File | Mục đích |
|------|---------|
| `docs/data-reviews/webphache-2026-05-XX-broken-pages-rootcause/README.md` | Root cause 8 trang vỡ |
| `docs/data-reviews/webphache-2026-05-XX-content-audit/instructors.md` | 4 giảng viên ready cho schema ERP |
| `docs/data-reviews/webphache-2026-05-XX-content-audit/student_stories.md` | 4 testimonial ready |
| `docs/data-reviews/webphache-2026-05-XX-content-audit/courses.md` | 28 khoá ready |
| `docs/data-reviews/webphache-2026-05-XX-content-audit/blog_posts.md` | ~40 bài blog ready |
| `docs/audits/webphache-2026-06-02-wave-c-completion.md` | Báo cáo hoàn tất Wave C |
| Patch SQL prod (nếu cần) | Letri review trước khi apply |

---

## 🔗 Links

- Strategy gốc: [webphache-2026-05-02-redesign-strategy.md](./webphache-2026-05-02-redesign-strategy.md)
- Audit tech-stack: [webphache-2026-05-02-tech-stack.md](../audits/webphache-2026-05-02-tech-stack.md)
- Backup bundle: `claude/phache-website/legacy/phache_full_restore_2026-05-02.tar.gz`
- Brief gốc: `orchestrator-ceo/briefs/2026-05-02-BRIEF-PHACHE-WEBSITE-REDESIGN-ERP.md`
- Repo phache code: `git@github.com:lehuutri28/webphache.git` (Letri chốt 3/5/2026)
