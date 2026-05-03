# Wecha Pattern — Playbook Redesign Legacy Brand Website + ERP Integration

> Pattern reusable cho mọi website brand thuộc hệ Wecha cần redesign + tích hợp ERP CRM.
> Đúc kết từ session C12 webphache (phache.com.vn — PHP 2011 → ERP `customer_lms.*`).
> Dùng cho: phache.com.vn ✅, **nguyenlieuantoan.com** (C15) 🔜, brand future.
> Cập nhật: 2026-05-03 | Owner: C12 webphache + C15 nguyenlieuantoan-web | Version: 1.0

---

## 🎯 Khi nào dùng pattern này

✅ **Áp dụng** khi:
- Brand đã có website **legacy** đang chạy production (không build từ scratch)
- Cần **giữ SEO + backlink** (KHÔNG đổi URL pattern)
- Cần **tích hợp ERP Wecha CRM** push lead + auto-fill + courses/products list
- Hosting bất kỳ (Mat Bao shared, WordPress, Laravel, Next.js,...) — pattern không phụ thuộc stack

❌ **KHÔNG áp dụng** khi:
- Build website mới from scratch → dùng `01-architecture.md` (4-layer SaaS pattern)
- Không cần tích hợp ERP
- Brand chưa có ERP customer/CRM

---

## 📋 8 PHASE chuẩn

### Phase 0 — Onboarding (1 ngày)

| Task | Deliverable |
|------|-------------|
| Đọc 4 luật tối thượng (CLAUDE.md + IA + supreme-principles + MANDATE) | — |
| Tạo CEO scope folder `orchestrator-ceo/ceos/c<n>-<role>/` | README.md + task_log |
| Letri brief gốc → lưu vào `orchestrator-ceo/briefs/YYYY-MM-DD-BRIEF-<TOPIC>.md` | Brief MD |
| Coordinate với CEO khác qua `TASK_LOG.md` (không chat thẳng) | Entry tag CEO |
| Repo git riêng GitHub `letri28/<brand-name>` HOẶC sub-folder erp-project | URL + SSH access verified |

**Quy tắc bất khả xâm phạm**:
- KHÔNG đụng main branch erp-project
- KHÔNG đụng module ERP khác (chỉ qua brief Opus CEO ERP)
- File code brand → repo riêng. File docs hệ thống → erp-project main `docs/<type>/`
- Naming: prefix `<brand>-` cho mọi file MD docs (vd `webphache-`, `nguyenlieuantoan-`)
- Tuân lesson 08 wrong-branch: branch tên match scope code (`feat/<scope>-<topic>`)

### Phase 1 — Audit (2-3 ngày)

| Step | Cách làm | Output |
|------|---------|--------|
| 1. Crawl sitemap.xml + count URL | `curl https://<brand>/sitemap.xml \| grep -c "<loc>"` | Số URL tổng |
| 2. Crawl HTTP status 200/500 toàn bộ URL | parallel curl `xargs -P 10` | TSV file `all_urls_grouped.tsv` |
| 3. Phân nhóm URL theo pattern (homepage/product-detail/news/landing/...) | Bash case statement / regex | Bảng nhóm + count |
| 4. Identify broken pages HTTP 500 | grep `^500\|` | List trang vỡ → priority fix |
| 5. Audit codebase legacy (tech stack, DB schema, save functions) | spawn Explore agent + REPORT.md | `docs/audits/<brand>-YYYY-MM-DD-tech-stack.md` |
| 6. Backup full restore bundle | tar.gz toàn bộ source + DB dump + SHA256 | `legacy/<brand>_full_restore_YYYY-MM-DD.tar.gz` |
| 7. Spawn 4 worker-haiku audit UI/UX 4 nhóm chính | parallel Agent calls | `docs/data-reviews/<brand>-YYYY-MM-DD-link-audit/README.md` |

**Anti-patterns đã gặp**:
- ❌ Đoán tech stack mà không grep code thật
- ❌ Skip backup trước khi đụng prod
- ❌ Crawl 1 URL đại diện thay vì toàn bộ → miss broken pages

### Phase 2 — Strategy + Design Brief (1-2 ngày)

| Output | File | Mục đích |
|--------|------|---------|
| Strategy redesign macro | `docs/plans/<brand>-YYYY-MM-DD-redesign-strategy.md` | UI trends + conversion funnel + 9 câu hỏi Letri chốt |
| Design brief per-page | `docs/plans/<brand>-YYYY-MM-DD-design-brief-pages-inventory.md` | Spec 9-13 layout + landing page blueprint |
| Wave C plan fix broken | `docs/plans/<brand>-YYYY-MM-DD-wave-c-fix-broken-pages.md` | Cowork chạy độc lập sau soak |

**Template 9 câu hỏi chốt với Letri**:
1. Brand identity: giữ tên cũ hay đổi?
2. Pricing: hiển thị giá rõ hay ẩn?
3. Đặt cọc: cố định/% / không?
4. Trả góp 0%: tích hợp Home Credit/FE Credit?
5. Upsell franchise/cross-sell?
6. Multi-language?
7. Mobile app riêng hay PWA đủ?
8. AI chatbot budget Claude vs Gemini Flash-Lite (gộp với C11 N8N)?
9. Timeline tuần tự vs song song?

### Phase 3 — Tone + Mockup HTML standalone (2-3 ngày)

⚠️ **QUAN TRỌNG NHẤT** — đây là chỗ Letri review nhiều nhất.

#### Iter design tone với Letri (cách hỏi đúng)

**Bước 1**: Tạo 1 mockup `01-homepage.html` standalone (mở browser xem được ngay).

**Bước 2**: Mở browser cho Letri xem:
```bash
open /path/to/mockup/index.html
```

**Bước 3**: Hỏi Letri 1 trong 4 nguồn input:
- (A) Link 1-2 website Letri thấy đẹp
- (B) Screenshot khoanh vùng "thích"/"không thích"
- (C) Tone bằng từ ngữ đời thường (vd "ấm cúng cà phê", "minimalist")
- (D) Logo brand → pick exact màu

**Bước 4**: Iter (đã trải qua với phache):
1. v1 dark glass → Letri "chưa được"
2. v2 light luxury → Letri "không ổn"
3. v2 light với màu xanh đậm → Letri "xanh quá"
4. v2 với xanh rêu mờ → Letri "không ổn"
5. v2 cream warm + forest green muted (match POS) + viền card xanh logo → ✅ "khá ổn"

**LESSON HỌC ĐƯỢC**:
- Letri thích **đồng nhất ecosystem** → match tone với app khác đã có (vd POS)
- Letri muốn xanh chủ đạo **subtle, không overpowering**
- **Viền xanh logo trên card trắng** là điểm nhấn Letri OK
- Background warm cream `#F4F0E5` + Forest green muted `#3D6B3D` + accent xanh logo `#1FA84B` là combo chốt

#### Tone & Style locked (template CSS)

```css
:root {
  --primary: #3D6B3D;          /* Forest green muted (giống POS) */
  --primary-dark: #2E5C2E;
  --logo-green: #<brand-logo>;  /* Pick exact từ logo */
  --logo-green-light: #<lighter-logo>;
  --bg-base: #F4F0E5;          /* Cream warm */
  --surface: #FFFFFF;
  --on-surface: #1F2419;

  --gold: #B8943F;             /* Accent vàng đồng (nếu cần luxury) */

  --radius-lg: 16px;
  --radius-pill: 100px;        /* Button + chip */
}

/* Card style — viền xanh logo */
.gcard {
  background: var(--surface);
  border: 1.5px solid var(--logo-green);
  border-radius: var(--radius-lg);
  box-shadow: 0 2px 6px rgba(<logo-rgb>, 0.20);
  padding: 24px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.gcard:hover {
  border-width: 2px;
  border-color: var(--logo-green-light);
  box-shadow: 0 8px 24px rgba(<logo-rgb>, 0.20);
  transform: translateY(-4px);
}

/* Button gradient logo */
.btn-primary {
  background: linear-gradient(135deg, var(--primary) 0%, var(--logo-green) 100%);
  color: #fff;
  border-radius: var(--radius-pill);
  padding: 12px 24px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
```

#### 5 mockup chuẩn cần có

| File | Mục đích |
|------|---------|
| `01-homepage.html` | Hero + Bento product hot + 4 lý do + giảng viên/team + testimonial + lịch + final CTA |
| `02-product-detail.html` ⭐ | **Landing page conversion-first**: Giá + Lịch + Slot + CTA visible above-fold |
| `03-testimonial.html` | Customer success story với Trước/Sau |
| `04-instructor.html` (LMS) hoặc `04-team.html` | Profile chuyên gia |
| `05-blog-with-cta.html` | Blog fix "đảo cô đơn" với in-content CTA |

### Phase 4 — Service Account JWT (Opus CEO ERP cấp, 1 ngày)

Pattern đã chốt từ phache (apply cho mọi brand):

| Item | Giá trị |
|------|---------|
| Email | `service-<brand>@<tenant>.com` (vd `service-phache@vuaantoan.com`, `service-nguyenlieuantoan@vuaantoan.com`) |
| Tenant | Vua An Toàn `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f` (hoặc tenant brand) |
| Role custom | `<brand>_web_service` |
| Permissions tối thiểu | `customers.view + customers.create + customer_crm.interactions.write + courses/products.available.read` |
| JWT TTL | **30 ngày + AUTO-ROTATE** |
| Endpoint mint/rotate | `POST /auth/service-token` + `POST /auth/service-token/rotate` (Opus CEO ERP build chung 1 lần) |
| Rate limit | 60 req/phút (server-side enforce) |

**Pattern JWT auto-rotate trong CrmClient.php** (em đã ghi):
```php
public function rotateTokenIfNeeded($daysBeforeExpiry = 5) {
    // Decode JWT exp claim
    $parts = explode('.', $this->jwt);
    $payload = json_decode(base64_decode(strtr($parts[1], '-_', '+/')), true);
    $exp = (int)$payload['exp'];
    $secsLeft = $exp - time();
    $threshold = $daysBeforeExpiry * 86400;

    if ($secsLeft > $threshold) return ['ok' => true, 'rotated' => false];

    // Sắp expire → POST /auth/service-token/rotate → atomic write cache/jwt-current.txt
    $resp = $this->request('POST', '/auth/service-token/rotate', []);
    file_put_contents_atomic($cachePath, $resp['token'], chmod 0600);
    return ['ok' => true, 'rotated' => true];
}
```

**TokenRotator cron daily 3h sáng** kiểm tra rotate.

### Phase 5 — Code integration (3-5 ngày)

**Pattern reusable từ phache** (đã viết, copy + đổi prefix):

| File | Mục đích | Đổi cho brand mới |
|------|---------|------------------|
| `normalize_phone.php` | SĐT VN | KHÔNG cần đổi (chung VN) |
| `validate_lead.php` | Chặn rác phone/name/email/URL | Tùy form field naming |
| `CrmClient.php` | HTTP wrapper + retry + queue + circuit breaker + rotate | Đổi base URL + JWT env var |
| `CrmRetryWorker.php` | Cron retry queue | Đổi paths |
| `TokenRotator.php` | Cron rotate JWT | Đổi paths |
| `customer-lookup.php` | Proxy auto-fill | Tùy form field map |
| `courses-list.php` / `products-list.php` | Proxy GET catalog | Đổi endpoint ERP |

**Compat NOTE**: Code phache em viết PHP 5.6+ compat. Brand WordPress (như nguyenlieuantoan) thì PHP ≥ 7.4. Nếu Letri muốn bump PHP version trên prod → **TEST DOCKER LOCAL TRƯỚC** (lesson 01).

**Test mock**: 77 test PASS (32 logic + 45 mock CrmClient với circuit breaker + rotate scenarios).

### Phase 6 — Migration data 1 lần (2-3 ngày)

**Pattern từ phache** (101k lead lịch sử):
1. Filter SĐT chuẩn VN (`normalize_phone_vn`) → drop rác
2. Dedup theo SĐT chuẩn hoá (giữ record mới nhất)
3. So sánh ERP `GET /customers?search=<phone>`:
   - Match → MERGE interaction (KHÔNG tạo dup customer)
   - No match → tạo customer + interaction
4. Resumable checkpoint file `migrate-state.json`
5. Output report `docs/data-reviews/<brand>-YYYY-MM-DD-migrate-historical-report.md`
6. STAGING ERP trước → Letri review → mới chạy prod

### Phase 7 — Deploy (1-3 ngày + soak)

**Pattern HYBRID deploy** (rule 53):
- Code thêm KHÔNG sửa cũ
- Backup full TRƯỚC mỗi deploy
- Wave nhỏ song song
- Smoke test sau mỗi wave

**FTP cPanel deploy** (Mat Bao no SSH — phache):
- Backup Wizard `.tar.gz` về local
- Zip diff + FTP upload + extract qua File Manager
- Move-rename old → `_archive/YYYY-MM-DD/` (KHÔNG `rm -rf`)
- Smoke 216 URL HTTP 200 + Lighthouse SEO ≥ 95

**SSH + git deploy** (VPS riêng — nguyenlieuantoan có thể):
- `safe-deploy.sh` 10-step pattern (xem `06-deploy-process.md`)
- pm2 restart sau `.next/BUILD_ID` ổn định (lesson `2026-04-26-build-race-condition-pm2-restart.md`)
- Auto-rollback nếu health check fail trong 30s

### Phase 8 — Soak + Iterate (1-2 tuần)

- Daily monitor log file `/logs/crm-YYYY-MM-DD.log`
- Đối chiếu lead web vs ERP CRM (tỷ lệ mismatch < 1%)
- Lighthouse SEO ≥ 95 cho 5 trang đại diện
- A/B test conversion form 3 field 2 bước vs 6 field cũ (mục tiêu 25-40% submit rate)
- Tracking funnel ad → trang → submit → cọc → enrolled

---

## 🛠 TEMPLATE CODE REUSABLE

### Template 1 — Skeleton repo brand

```bash
git@github.com:lehuutri28/<brand>.git/
├── README.md                 # Brand intro + quick start
├── .gitignore                # Loại trừ legacy/_extracted/, logs/, cache/, .env
├── docs/architecture.md      # Sub-project specific (KHÔNG vào docs/ root)
├── integration/
│   ├── api-client/           # PHP/Node code wire ERP
│   ├── webhook/              # Public proxies cho frontend
│   ├── sync/                 # ETL 1 lần
│   ├── ui/mockup/            # HTML mockup standalone
│   └── legacy-patches/       # Patch instruction file legacy cũ
└── legacy/
    ├── REPORT.md             # Phân tích codebase legacy
    ├── RESTORE_GUIDE.md      # Hướng dẫn restore từ backup
    └── <brand>_full_restore_YYYY-MM-DD.tar.gz
```

### Template 2 — Skeleton CEO con folder

```
orchestrator-ceo/ceos/c<n>-<brand>/
├── README.md                                  # Naming convention <brand>- prefix + danh sách file
├── task_log_<brand>.md                        # History append-only của em
├── <brand>-STATUS-session-N-summary-YYYYMMDD.md
├── <brand>-PROPOSAL-<topic>-YYYYMMDD.md
└── <brand>-REPORT-<topic>-YYYYMMDD.md
```

### Template 3 — Path docs hệ thống chuẩn IA Section B

```
erp-project main repo:
├── docs/audits/<brand>-YYYY-MM-DD-<topic>.md
├── docs/plans/<brand>-YYYY-MM-DD-<topic>.md
├── docs/runbooks/<brand>-deploy.md
├── docs/lessons-learned/<domain>/<brand>-YYYY-MM-DD-NN-<slug>.md
└── docs/data-reviews/<brand>-YYYY-MM-DD-<topic>/
```

---

## 📚 LESSONS LEARNED tích lũy

Mỗi lesson đã ghi với template chuẩn IA frontmatter (date/who/severity/tags) + 7 section.

### Lesson 01: Bump PHP version prod trực tiếp → vỡ web

- **Không**: đổi PHP version cPanel (5.6 → 7.4) trên prod để test code mới
- **Đúng**: code library 3rd-party phải compat version cũ NHẤT prod đang chạy. Hoặc test docker local TRƯỚC khi đề xuất Letri bump.
- File: `docs/lessons-learned/deploy/webphache-2026-05-02-01-php-bump.md`

### Lesson 02: Vi phạm IA Section B + naming khi tạo docs

- **Không**: tạo file MD trong sub-project folder (`claude/<brand>/docs/`)
- **Đúng**: docs hệ thống vào `docs/<type>/` của erp-project main, prefix `<brand>-` cho mọi file
- File: `docs/lessons-learned/deploy/webphache-2026-05-02-02-violated-ia.md`

### Lesson 08 (Opus CEO ERP): Wrong branch naming mixed scope

- **Không**: push code phache vào branch `n8n/005-...`
- **Đúng**: tạo branch riêng `feat/<scope>-<topic>` cho mỗi feature. Branch tên match scope code.
- File: `docs/lessons-learned/architecture/2026-05-02-08-wrong-branch-naming-mixed-scope.md`

### Lesson tone design (NEW từ phache 3/5)

- **Không**: đoán tone (dark / light luxury / xanh đậm / xanh tươi) → Letri "không ổn" liên tục
- **Đúng**: hỏi Letri 4 nguồn input (link web mẫu / screenshot khoanh vùng / từ ngữ đời thường / logo brand) → pick exact. Match tone với ecosystem app khác (vd POS).
- File: TBD `docs/lessons-learned/ui/2026-05-03-design-tone-iter-with-letri.md`

---

## 🤝 KHI BÀN GIAO C15 nguyenlieuantoan-web

### Khác biệt phache vs nguyenlieuantoan

| Item | phache.com.vn (C12) | nguyenlieuantoan.com (C15) |
|------|---------------------|----------------------------|
| Tech | PHP raw 2011 (no framework) | WordPress |
| Hosting | Mat Bao shared (FTP only) | TBD (có thể VPS riêng) |
| Mục đích | Bán **khoá học pha chế** B2C lẻ | Bán **nguyên liệu Vua An Toàn** B2C + B2B |
| Tier giá | 7 tier (1.9M-200M cho khoá học) | 4 tier PA-A/B/C/D (theo doanh thu/tháng) |
| ERP entity | `customer_lms.*` (courses, cohorts, learners, enrollments) | `commerce.*` (products, orders, customers, b2b_pricing) |
| Permission service account | `customers.view + customers.create + customer_crm.interactions.write + courses.available.read` | `customers.view + customers.create + customer_crm.interactions.write + products.b2c.read + products.b2b.read + orders.b2c.create` |

### C15 dùng pattern nào của C12 webphache

✅ Reuse:
- Service account JWT 30d auto-rotate (Phase 4)
- CrmClient.php structure (đổi base URL + endpoint)
- 5 mockup HTML pattern (homepage + product-detail + testimonial + team + blog)
- Tone Cream warm + Forest green muted + accent logo
- Form 3 field 2 bước + OTP SMS
- Migration data pattern (filter + dedup + merge ERP)
- HYBRID deploy

❌ KHÔNG reuse (khác stack):
- PHP 5.6 compat code → C15 dùng WordPress/PHP 7.4+ → có thể dùng type hints
- FTP cPanel deploy → C15 có thể VPS git pull
- ETL từ phache MySQL → C15 từ WP database

### Coordinate giữa C12 và C15

- Cùng tenant Vua An Toàn → tránh conflict customer migration (dedup theo SĐT)
- Cùng wiki BIZ-002 (45 khoá phache) + product catalog Vua An Toàn (NL) → AI chatbot C11 N8N có knowledge chung
- Khách phache mở quán → mua nguyên liệu nguyenlieuantoan → upsell franchise Wecha → loop alumni

---

## 🔗 References

- ADR liên quan: `docs/adr/0006-c15-nguyenlieuantoan-wordpress-2way-sync.md` (Opus MAX QA)
- IA TỐI THƯỢNG: `INFORMATION-ARCHITECTURE.md`
- Wiki SaaS pattern khác: `01-architecture.md` ... `07-replicate-checklist.md`
- HANDOVER C12: `orchestrator-ceo/ceos/handovers/HANDOVER-C12-WEBPHACHE-20260503-PHASE-A-COMPLETE.md`
- HANDOVER C15: `orchestrator-ceo/ceos/handovers/HANDOVER-C15-NGUYENLIEUANTOAN-20260504-INIT.md`

---

— Author: C12 webphache (Opus orchestrator) | Reviewers: C15 nguyenlieuantoan-web + Opus CEO ERP | 2026-05-03
