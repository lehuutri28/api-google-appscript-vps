# Runbook Deploy — Phache integration (FTP cPanel)

**Hosting**: Mat Bao shared (cPanel, server `sg-premium6.cloudnetwork.vn`)
**Tool**: FileZilla / Cyberduck FTP, hoặc cPanel File Manager
**KHÔNG có SSH** → mọi deploy qua FTP + File Manager UI

## ⚠️ PRE-REQUISITE BẮT BUỘC — Bump PHP version

**Phache hiện chạy PHP 5.6.40 (EOL từ 2018, đã hết security update).**

Code integration mới (CrmClient, validate_lead, ...) dùng tính năng PHP 7+:
- Type hints (`string`, `array`, `?array`)
- Return types (`: void`, `: array`)
- Null coalescing `??`
- `\Throwable`
- `random_bytes()`

**Trước khi deploy Phase A — Letri PHẢI bump PHP qua cPanel**:

1. cPanel → **"Select PHP Version"** (hoặc "MultiPHP Manager")
2. Chọn **PHP 7.4** hoặc **PHP 8.0** cho domain `phache.com.vn`
3. Bật extensions: `curl`, `json`, `mbstring`, `pdo_mysql`, `openssl`
4. Save
5. Smoke test: mở `https://phache.com.vn/` — nếu trắng trang → revert ngay

Bench: PHP 5.6 → 7.4 thường tương thích **95%** với code 2011 vì code phache đã tránh `mysql_*` (đã dùng `mysqli`). Nếu vỡ → fix dần (có thể 1-2 file `create_function()` cần đổi sang closure).

**KHÔNG deploy code integration nếu PHP version < 7.4.**

## Pre-flight checklist (mỗi deploy)

- [ ] **PHP version ≥ 7.4** (cPanel "Select PHP Version")
- [ ] Disk usage cPanel < 90% (hiện 5.6/6 GB — cẩn thận)
- [ ] Backup mới nhất < 24h
- [ ] Sitemap.xml crawl baseline đã lưu (pre-deploy snapshot)
- [ ] Test trên staging (nếu có) hoặc local PHP 7.4 docker
- [ ] Git commit + push code TRƯỚC khi upload (rule kieudang_must_commit_immediately)

## Wave A — Phase A code (12/5/2026 sau pilot HCM soak ổn)

### A.0 — Backup (BẮT BUỘC)

1. cPanel → "Backup Wizard" → "Download a Home Directory Backup"
2. Tải về local `phache-backup-2026-05-12.tar.gz`
3. cPanel → phpMyAdmin → export `pha5bd2c_db` → save `pha5bd2c_db-2026-05-12.sql`
4. Lưu cả 2 vào `/Users/letri/backups/phache/2026-05-12/`

### A.1 — Service account (đã làm trước đó, ~1 giờ admin)

Theo plan A.1:
- INSERT user `service-phache@passionlink.vn` vào ERP DB Passion Link tenant
- Issue JWT TTL 365d
- JWT lưu file rời, KHÔNG paste chat

### A.2 → A.5 — Upload code mới (KHÔNG đụng file cũ)

Order matters — thứ tự upload tránh broken state:

```
1. Tạo folder mới qua File Manager:
   /public_html/logs/crm-queue/        chmod 755 (writable cho PHP)
   /public_html/logs/crm-queue/done/
   /public_html/logs/crm-queue/failed/
   /public_html/cache/                 chmod 755

2. Upload qua FTP (folder→folder):
   integration/api-client/normalize_phone.php  →  /public_html/library/function/normalize_phone.php
   integration/api-client/validate_lead.php    →  /public_html/library/function/validate_lead.php
   integration/api-client/CrmClient.php        →  /public_html/library/function/CrmClient.php
   integration/api-client/CrmRetryWorker.php   →  /public_html/library/function/CrmRetryWorker.php

3. Tạo /public_html/config/.env qua File Manager → Letri tự gõ JWT vào (rule no-password-in-chat)
   chmod 600 (chỉ owner đọc được)

4. Test smoke từ local:
   curl -X GET "https://erp.wecha.vn/api/customers?search=0987654321" \
        -H "Authorization: Bearer <JWT>" \
        -H "X-Database-Id: <VAT2026 uuid>"
   → 200 OK
```

### A.4 — Patch template.php (cuối cùng, RISK CAO NHẤT)

```
5. Backup file cũ:
   FTP download /public_html/template/func/template.php
   Save as template.php.bak-2026-05-12

6. Apply patches per integration/legacy-patches/A4-wrap-save-functions.md
   Test PHP syntax local: php -l template.php

7. Upload đè:
   template.php → /public_html/template/func/template.php

8. SMOKE TEST ngay:
   - Mở https://phache.com.vn/lien-he.html
   - Submit form với SĐT thật của Letri
   - Check:
     a) DB phache: SELECT * FROM form_advisory ORDER BY advisory_id DESC LIMIT 1
     b) ERP: GET /customers?search=<phone> → có customer mới
     c) Interaction: GET /customers/:id/interactions → có entry referenceType=lead_web
     d) Submit form rác (phone "123") → form báo lỗi, KHÔNG insert DB

9. Nếu fail bước 8 → ROLLBACK ngay:
   FTP upload template.php.bak-2026-05-12 đè lên template.php
```

### A.5 — Setup cron job

```
10. cPanel → Cron Jobs → Add 2 cron jobs:

    Job 1 — CrmRetryWorker (queue retry mỗi 5 phút):
      Schedule: */5 * * * *
      Command: /usr/local/bin/php /home/<cpanel-user>/public_html/library/function/CrmRetryWorker.php >> /home/<cpanel-user>/public_html/logs/cron.log 2>&1

    Job 2 — TokenRotator (rotate JWT mỗi ngày 3h sáng):
      Schedule: 0 3 * * *
      Command: /usr/local/bin/php /home/<cpanel-user>/public_html/library/function/TokenRotator.php >> /home/<cpanel-user>/public_html/logs/token-rotator.log 2>&1

11. Test thủ công 1 lần:
    cPanel → "Run Cron Job Now" cho cả 2 job
    Verify file logs có dòng output mới
    Verify cache/jwt-current.txt KHÔNG ghi (vì token mới còn nhiều ngày)
```

### A.7 — Soak test 1 tuần

Daily check:
- `/public_html/logs/crm-2026-05-XX.log` không có ERR liên tục
- `/public_html/logs/crm-queue/` không tích queue (phải drain trong vài phút)
- Đối chiếu count: `SELECT COUNT(*) FROM form_advisory WHERE advisory_id > <pre-deploy-id>` vs interactions ERP cùng SĐT
- Mismatch >1% → ESCALATE Opus, freeze Phase B

## Wave B — Phase B UI redesign (19/5/2026)

### B.0 — Backup + baseline SEO

```
1. cPanel Backup Wizard
2. Lighthouse audit baseline (lưu screenshot):
   - Home: https://phache.com.vn/
   - Khoa-hoc: https://phache.com.vn/khoa-hoc.html
   - Lien-he: https://phache.com.vn/lien-he.html
   → Performance, SEO, Accessibility scores
3. Crawl 216 URL từ sitemap.xml:
   wget --spider -r -l 1 https://phache.com.vn/sitemap.xml 2>&1 | grep "200 OK" | wc -l
   → phải = 216
```

### B.2 — Upload CSS overlay (KHÔNG sửa global.css cũ)

```
4. Upload:
   integration/ui/wecha-glass-overlay.css  →  /public_html/template/style/wecha-glass-overlay.css

5. Edit /public_html/template/init/index_top.php (1 dòng thêm):
   Backup trước: cp index_top.php index_top.php.bak-2026-05-19

   Thêm SAU dòng <link rel="stylesheet" ... global.css>:
   <link rel="stylesheet" href="<?= TEMPLATE_DIR ?>style/wecha-glass-overlay.css?v=2026-05-19">

   Upload đè

6. Smoke test trình duyệt:
   - Hard reload home/contact/khoa-hoc trên Chrome + Safari + iPhone
   - Visual check: nền trà + glass cards + font Be Vietnam Pro
   - View-source: <head> KHÔNG đổi (chỉ thêm 1 link CSS)
   - Lighthouse SEO ≥ 95 (so với baseline)
```

### B.3 + B.4 — Upload JS + proxy

```
7. Upload:
   integration/ui/auto-fill.js          →  /public_html/template/js/auto-fill.js
   integration/webhook/customer-lookup.php → /public_html/template/api/customer-lookup.php
   integration/webhook/courses-list.php    → /public_html/template/api/courses-list.php

8. Edit /public_html/template/init/index_top.php (thêm script trước </body>):
   <script src="<?= TEMPLATE_DIR ?>js/auto-fill.js?v=2026-05-19" defer></script>

9. Test browser:
   - Mở /lien-he.html, gõ SĐT đã có trong ERP → fields name/email tự fill
   - Gõ SĐT rác "123" + blur → báo lỗi inline
   - Submit form rác → ngăn submit, focus về field lỗi
   - F12 Network: thấy POST /template/api/customer-lookup.php trả 200
```

### B.5 — Final smoke

```
10. Re-crawl 216 URL → vẫn 200 OK
11. Diff <head> trang home + contact + khoa-hoc trước vs sau → CHỈ thêm <link CSS> + <script JS>
12. Lighthouse SEO score: phải ≥ baseline (KHÔNG giảm)
13. Test 1 form thật + 1 KH cũ auto-fill thật
```

## Rollback procedure

| Wave | Rollback step |
|------|--------------|
| A.4 (template.php) | FTP upload template.php.bak-YYYY-MM-DD đè |
| A code mới | Xoá file mới qua File Manager (CrmClient.php, etc.) |
| .env rò rỉ | Rotate JWT ngay (revoke service-phache user, issue mới) |
| B index_top.php | FTP upload index_top.php.bak-YYYY-MM-DD đè |
| B CSS gây vỡ layout | Xoá `<link wecha-glass-overlay.css>` khỏi index_top.php |
| Toàn bộ phache vỡ | Restore home directory backup tar.gz qua File Manager |
| DB phache rò rỉ | Restore pha5bd2c_db.sql qua phpMyAdmin |

## Lessons-learned (mỗi sai sót)

Theo rule `feedback_lessons_learned_required`:
- File: `claude/phache-website/docs/lessons-learned/YYYY-MM-DD-<slug>.md`
- Template: ngày, sai gì, root cause, fix, prevention
