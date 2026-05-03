# Audit Tech Stack — phache.com.vn (cho Opus CEO ERP)

**Ngày**: 2026-05-02
**CEO**: Phache (Opus orchestrator session)
**Trigger**: Opus CEO ERP yêu cầu audit codebase legacy trong lúc chờ pilot HCM 6-11/5
**Source**: legacy/source/ (đã extract từ 11 file `_phache_*.tar.gz`) + DB dump 3 schema

---

## 1. Hosting + runtime

| Thành phần | Giá trị |
|-----------|---------|
| Hosting | Mat Bao shared cPanel (server `sg-premium6.cloudnetwork.vn`) |
| Disk | 4.15 / 6 GB used (1.85 GB free) |
| **PHP version** | **5.6.40** (EOL 2019) |
| Database engine | MySQL/MariaDB (charset latin1_swedish_ci hỗn tạp) |
| Web server | Apache + mod_rewrite (`.htaccess` map URL `.html` → query string) |
| SSH | ❌ KHÔNG có (chỉ FTP + cPanel UI) |
| Cron | cPanel "Cron Jobs" UI |

⚠️ **Bump PHP 5.6 → 7.4 đã thử ngày 2/5 → vỡ HTTP 500 toàn site → rollback** (xem [lessons-learned](lessons-learned/deploy/2026-05-02-php-bump-5.6-to-7.4-broke-site.md)). Strategy đã đổi: code mới của em viết PHP 5.6 compat, KHÔNG ép bump version prod.

## 2. Code structure

```
public_html/
├── admin/         33 module quản trị (advisory mgmt, news editor, page CMS) — 551 file
├── config/        db.php (mysqli credentials), init.php (constants), .htaccess block direct access
├── includes/      news.functions.php
├── library/       db.php (1218 dòng — 86 function CRUD), captcha, PHPMailer, TimThumb, Upload
├── template/      Frontend pages — 123 file
│   ├── func/      template.php (3 hàm save lead) + index.php
│   ├── init/      index_top.php (route layout) + index_bottom.php
│   └── style/     global.css + theme files (chỗ cần áp Wecha Crystal Glass overlay)
├── khoahoc/       Landing page khoá học
├── day-pha-che-online/, day-pha-che-tai-quan/   Landing
├── PHPMailer/     Lib email v5.x (deprecated)
├── upload/        ~2.5 GB ảnh — KHÔNG có trong backup bundle, FTP riêng
├── .htaccess      mod_rewrite + 301 HTTPS + 301 www→non-www
├── sitemap.xml    216 URL Google index
├── robots.txt
└── index.php      Router: $_GET['t'] = 'client'|'admin'|'ajax', $_GET['p'] = page slug
```

**Tổng**: 1,690 file PHP/HTML/CSS/JS (không tính `upload/`).

## 3. Database — `pha5bd2c_db` (DB chính)

11 tables, ~13 MB data:

| Table | Rows | Mục đích | Liên quan Phase A? |
|-------|------|---------|-------------------|
| `form_advisory` | **3,032** | Lead "đăng ký/tư vấn nhanh" | ✅ wrap saveAdvisory |
| `form_sign` | **98,460** | Lead "đăng ký học viên" | ✅ wrap saveSign |
| `call_to_action` | **225** | Lead CTA forms | ✅ wrap saveCallToAction |
| `news`, `page`, `page_type` | — | CMS content | ❌ |
| `gallery`, `gallery_imgs` | — | Media | ❌ |
| `cms_info` | — | Site config | ❌ |
| `support_online` | — | Module chat 2011 (đã chết) | ❌ |
| `trainee_evaluate` | — | Đánh giá học viên | ❌ |

**Tổng lead lịch sử**: ~101,717 record.

⚠️ **Chất lượng dữ liệu**: Letri cảnh báo nhiều rác (SĐT sai chuẩn, tên fake). Migration A.6 phải lọc qua `normalize_phone_vn()` + dedup theo SĐT chuẩn → ước tính giữ 30-60%.

2 DB còn lại **KHÔNG đụng** trong Phase A:
- `pha5bd2c_tonghop` (38 table prefix `wpnb_`) — WordPress LMS riêng (MasterStudy)
- `pha5bd2c_wc` (37 table) — Site ecom Laravel riêng

## 4. Schema 3 lead table (verify từ DB dump)

### form_advisory
```sql
advisory_id INT AI PK
advisory_name TEXT
advisory_email TEXT
advisory_number TEXT          -- SĐT (kiểu TEXT, không validate)
advisory_demand VARCHAR(255)  -- 'Đăng ký khóa học' | 'Cần tư vấn khóa học'
advisory_content TEXT         -- nội dung câu hỏi
viewed TINYINT DEFAULT 0
FULLTEXT(name, email, number, content)
```

### form_sign
```sql
sign_id INT AI PK
sign_name TEXT
sign_email TEXT
sign_number VARCHAR(255)
sign_birthday TEXT
sign_home TEXT                -- địa chỉ nhà
sign_day VARCHAR(50)          -- ngày khai giảng
viewed TINYINT DEFAULT 0
```

### call_to_action
```sql
cta_id INT AI PK
cta_name VARCHAR(255)
cta_phone VARCHAR(255)
cta_course VARCHAR(255)       -- khoá học khách quan tâm
cta_purpose VARCHAR(255)      -- 'Mở quán' | 'Học pha chế'
cta_create DATETIME
```

⚠️ Naming khác: prefix `cta_*` (không phải `call_to_action_*`). Dễ nhầm khi viết SQL.

## 5. 3 hàm save() để wrap

File: [legacy/source/template/func/template.php](../legacy/source/template/func/template.php)

| Hàm | Line | Insert function | Validation hiện có |
|-----|-----|-----------------|-------------------|
| `saveCallToAction()` | 65-115 | `insertCallToAction()` | Chỉ check empty, KHÔNG validate phone format |
| `saveAdvisory()` | 117-176 | `insertAdvisory()` | Empty + captcha (PhpCaptcha) |
| `saveSign()` | 177-242 | `insertSign()` | Chỉ empty |

**Pattern**:
1. Đọc `$_POST` → `$arrInput` (associative array)
2. Validate empty fields → đẩy vào `$error`
3. Sanitize: `stripQuotes(strip_tags(...))`
4. Build SQL `$strFields, $strValues` qua `create_function()` (deprecated PHP 7.2+)
5. `insert<Form>($strFields, $strValues)` → INSERT raw không prepared statement
6. `redirect($_SERVER['HTTP_REFERER'])` về form

**Bonus task** (defer): SQL injection risk vì dùng `mysqli_query` trực tiếp với string concat. KHÔNG fix Phase A để giữ minimal change, ghi backlog `lessons-learned/security/2026-05-XX-sql-injection-legacy.md`.

## 6. Form field mapping (form HTML → DB column → ERP CRM)

| Form HTML field | DB column | ERP customer/interaction field |
|----------------|-----------|-------------------------------|
| `cta_name` | `call_to_action.cta_name` | `customer.fullName` |
| `cta_phone` | `call_to_action.cta_phone` | `customer.phone` (qua `normalize_phone_vn`) |
| `cta_course` | `call_to_action.cta_course` | `interaction.title` (kèm tên khoá) + content |
| `cta_purpose` | `call_to_action.cta_purpose` | `interaction.content` |
| `txt_name` | `form_advisory.advisory_name` | `customer.fullName` |
| `txt_email` | `form_advisory.advisory_email` | `customer.email` |
| `txt_number` | `form_advisory.advisory_number` | `customer.phone` |
| `sel_demand` | `form_advisory.advisory_demand` | `interaction.title` |
| `txt_content` | `form_advisory.advisory_content` | `interaction.content` |
| `dk_name` | `form_sign.sign_name` | `customer.fullName` |
| `dk_email` | `form_sign.sign_email` | `customer.email` |
| `dk_number` | `form_sign.sign_number` | `customer.phone` |
| `dk_home` | `form_sign.sign_home` | `customer.address` |
| `dk_class` | `form_sign.sign_day` | `interaction.title` (ngày khai giảng) |

Lead mới đều set `customer.classification = 'lead_tiem_nang'` (Letri chốt — không tự convert thành customer thật).

## 7. URL routing — quan trọng cho SEO preserve

`.htaccess` mapping (giữ NGUYÊN — KHÔNG đổi):

```
/page-slug.html                  → index.php?p=page-slug
/page-slug/trang/N               → index.php?p=page-slug&pageNum=N
/page-slug/N/article-slug.html   → index.php?p=page-slug&id=N
/page-slug/article-slug-N.html   → index.php?p=page-slug&id=N
/administrator                   → index.php?t=admin
* (HTTP)                         → * (HTTPS) [301]
www.phache.com.vn/*              → phache.com.vn/* [301]
```

**216 URL `.html` đã index Google** — ràng buộc bất biến, không được đụng (Letri chốt 2/5).

## 8. CSS class HTML thật (cho B.2 overlay selector)

Audit class names dùng trong template (đã update vào `wecha-glass-overlay.css`):

| Vị trí | Class custom phache (cần override) | Class Bootstrap kèm |
|--------|-----------------------------------|---------------------|
| Header | `client-nav`, `colorlib-navbar-brand`, `navbar-collapse` | `.navbar` |
| Footer | `footer`, `footer_left`, `footer_right`, `footer_leftinfo`, `box_menufooter` | — |
| Course item | `item_teacher`, `img_course`, `des_course`, `content_course` | `.col-md-3.col-sm-6.item` |
| News item | `img_news`, `des_news`, `content_news` | — |
| Gallery | `gallery_content`, `gallery_name` | — |
| Form | `form-control`, `form-input`, `form-group` | Bootstrap |
| Button | `cms_button`, `cms_send`, `cms_reset`, `dknt_button`, `submit-btn` | `.btn .btn-primary` |
| Logo | `logo_img` | — |

## 9. Risk assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| PHP 5.6 EOL, không thể bump dễ | HIGH | Code mới Phase A+B đã PHP 5.6 compat |
| `create_function()` deprecated 7.2+ | LOW | KHÔNG đụng tới — vẫn chạy 5.6 |
| SQL injection legacy (no prepared) | MEDIUM | Defer fix; A.2 validate đã chặn rác đầu vào |
| Captcha PhpCaptcha cũ + bypass dễ | LOW | Defer; lead web cá nhân không phải spam target |
| Disk 1.85 GB free | MEDIUM | Backup bundle 25 MB, OK; cron worker log rotate daily |
| 101k lead lịch sử nhiều rác | MEDIUM | Lọc qua normalize_phone + dedup; report Letri review |

## 10. Sẵn sàng deploy 12/5

✅ Code Phase A+B PHP 5.6 compat (7 file)
✅ Test logic 32/32 PASS (normalize + validate)
✅ Backup full restore bundle 25 MB verified, SHA256
✅ A.4 patch instruction template.php (3 hàm)
✅ Runbook FTP cPanel deploy
✅ Lessons-learned PHP bump

⏳ Đợi:
- Service account JWT từ Opus CEO ERP (xem [TASK_LOG entry PHACHE-A1-SERVICE-ACCOUNT](../../../orchestrator-ceo/TASK_LOG.md))
- Verify `/customers?search=` filter `X-Database-Id` (blocker security)
- Verify schema customer có `classification='lead_tiem_nang'` enum
- Pilot HCM 6/5 soak ổn

— CEO Phache (Opus orchestrator)
