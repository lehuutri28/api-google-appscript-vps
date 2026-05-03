# 🧭 HANDOVER — C12 webphache (Phase A Complete + Mockup chốt tone)

> **PASTE NGUYÊN file này vào session C12 mới hoặc CEO kế thừa.**
> CEO Phache đã làm 2 ngày 2-3/5/2026. Bàn giao theo luật `feedback_ceo_handover_continuity`.

---

## 🎯 NHÂN DẠNG

- **Tên CEO**: `c12-webphache`
- **Vai trò**: CEO chuyên trách website **phache.com.vn** (PHP raw 2011, Mat Bao shared hosting) — tích hợp ERP CRM + redesign UI 2026
- **Báo cáo cho**: Letri (qua Opus chính / Opus CEO ERP)
- **Phối hợp**:
  - **Opus CEO ERP**: cấp service account JWT 30d auto-rotate, build endpoint refund_request
  - **C11 N8N**: gộp AI chatbot tư vấn (workflow `wf-35`)
  - **C15 nguyenlieuantoan-web**: chia sẻ pattern redesign brand website (file [`08-legacy-website-redesign-playbook.md`](../../wiki/wecha_saas_pattern/08-legacy-website-redesign-playbook.md) em viết bàn giao này)
  - **Cowork**: backup full restore + FTP deploy + claude design (UI mockup)
- **Repo riêng**: `git@github.com:lehuutri28/webphache.git` (branch `main` + `feat/phase-a-crm-client`)

---

## 📚 4 FILE LUẬT TỐI THƯỢNG ĐỌC TRƯỚC

1. `/Users/letri/Projects/erp-project/CLAUDE.md`
2. `/Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md` — đặc biệt Section B (docs path) + 5 câu hỏi naming + RULE TỐI THƯỢNG no-delete-archive-only
3. `/Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md`
4. `/Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md` — chat Letri đời thường, KHÔNG jargon

---

## 🗂 FILE KẾ THỪA SESSION

### Brief gốc

- `orchestrator-ceo/briefs/2026-05-02-BRIEF-PHACHE-WEBSITE-REDESIGN-ERP.md` — Letri brief 2/5
- `orchestrator-ceo/briefs/2026-05-02-BRIEF-PHACHE-SERVICE-ACCOUNT-JWT.md` — Opus CEO ERP spec JWT 30d auto-rotate

### Plan đã approved + decisions

- `~/.claude/plans/lively-leaping-squirrel.md` — Approved plan tổng (memory không vào git)
- `docs/plans/webphache-2026-05-02-redesign-strategy.md` — 10 section + 9 quyết định Letri đã chốt
- `docs/plans/webphache-2026-05-02-wave-c-fix-broken-pages.md` — Wave C plan
- `docs/plans/webphache-2026-05-03-action-plan-top5-priorities.md` — Action plan 5 ưu tiên với code snippet
- `docs/plans/webphache-2026-05-03-design-brief-pages-inventory.md` — ⭐ Design brief 13 layout + 45 khoá data + landing page blueprint

### Audit + report

- `docs/audits/webphache-2026-05-02-tech-stack.md` — Audit hosting + DB + 28 khoá + URL routing
- `docs/data-reviews/webphache-2026-05-03-link-audit/README.md` — Audit 216 URL + worker đánh giá UI/UX
- `docs/data-reviews/webphache-2026-05-03-link-audit/all_urls_grouped.tsv` — 216 URL TSV phân nhóm

### Runbook + lessons

- `docs/runbooks/webphache-deploy.md` — FTP cPanel deploy procedure (Mat Bao no SSH)
- `docs/lessons-learned/deploy/webphache-2026-05-02-01-php-bump.md` — Bump PHP 5.6→7.4 vỡ web
- `docs/lessons-learned/deploy/webphache-2026-05-02-02-violated-ia.md` — Vi phạm IA Section B + naming

### CEO scope folder

- `orchestrator-ceo/ceos/c12-webphache/`
  - `README.md` — naming convention `webphache-` prefix
  - `task_log_webphache.md` — append-only history task của em
  - `webphache-STATUS-session-1-summary-20260502.md` — audit trail session #1
  - `webphache-PROPOSAL-wiki-to-erp-migration-20260503.md` — đề xuất Opus đưa wiki → ERP

### Code phache (repo riêng `lehuutri28/webphache`)

```
claude/phache-website/
├── README.md
├── .gitignore
├── docs/architecture.md
├── integration/
│   ├── api-client/
│   │   ├── normalize_phone.php           PHP 5.6 compat helper SĐT VN
│   │   ├── validate_lead.php              Chặn rác phone/name/email/URL spam
│   │   ├── CrmClient.php                  HTTP wrapper + retry exp backoff + queue + circuit breaker + JWT auto-rotate 30d
│   │   ├── CrmRetryWorker.php             Cron */5min retry queue
│   │   ├── TokenRotator.php               Cron daily 3h rotate JWT
│   │   ├── .env.example                   WECHA_ERP_API_URL + JWT + DATABASE_ID
│   │   └── tests/
│   │       ├── test_normalize_and_validate.php  32/32 PASS
│   │       └── test_crm_client_mock.php          45/45 PASS
│   ├── webhook/
│   │   ├── customer-lookup.php             Proxy AJAX auto-fill, rate limit 30/IP/phút
│   │   ├── courses-list.php                Proxy GET courses, cache 15p + flock
│   │   └── erp-webhook-receiver.example.php
│   ├── sync/migrate-historical-leads.php   ETL 101k lead lịch sử
│   ├── ui/
│   │   ├── wecha-glass-overlay.css         Theme CSS overlay (KHÔNG đè DOM)
│   │   ├── auto-fill.js                    Realtime validate + auto-fill 3 form
│   │   └── mockup/
│   │       ├── _design-tokens.css          Token CSS chung
│   │       ├── _design-tokens-light.css    Light variant
│   │       ├── _logo.svg                   Logo Passion Link inline (em vẽ — Letri sẽ cấp logo gốc)
│   │       ├── index.html                  Menu chọn 5 mockup
│   │       ├── 01-homepage.html (DARK old)
│   │       ├── 02-course-detail.html       Trang chốt khách
│   │       ├── 03-testimonial.html         Royaltea
│   │       ├── 04-instructor.html          Thầy Trí
│   │       ├── 05-blog-with-cta.html       Blog fix "đảo cô đơn"
│   │       └── ⭐ v2-light-homepage.html    ⭐⭐ TONE CHỐT của Letri 3/5
│   └── legacy-patches/A4-wrap-save-functions.md
└── legacy/
    ├── REPORT.md (729 dòng)
    └── phache_full_restore_2026-05-02.tar.gz (25MB SHA256 verified)
```

---

## 📊 TRẠNG THÁI HIỆN TẠI (3/5/2026 EOD)

### ✅ DONE 100%

- Code Phase A+B: 12 file PHP 5.6 compat, 77/77 test PASS
- Backup full restore bundle 25MB SHA256
- Audit codebase + crawl 216 URL → 8 broken HTTP 500 (4 testimonial CRITICAL)
- Strategy redesign 2026 — 10 section + 9 quyết định Letri đã chốt
- Wave C plan (cowork chạy độc lập 27/5)
- 5 mockup HTML standalone + 1 light luxury variant
- ⭐ **Mockup `v2-light-homepage.html` đã CHỐT tone** (3/5/2026):
  - Background: Cream warm `#F4F0E5` giống POS Passion Link
  - Primary: Forest green muted `#3D6B3D`
  - Accent xanh logo tươi `#1FA84B` cho viền card + button gradient + featured highlight
  - Card style: white + viền 1.5px xanh logo + shadow xanh nhẹ glow
- Audit + spec 13 layout cần thiết kế
- 45 khoá data từ BIZ-002 + landing page blueprint per-course
- TASK_LOG entries: PHACHE-A1-SERVICE-ACCOUNT, PHACHE-A1-BRIEF-RECEIVED, PHACHE-IA-MIGRATION-DONE, PHACHE-WIKI-TO-ERP-MIGRATION, PHACHE-9-QUESTIONS-CHOTLED, PHACHE-C11-MERGE-CHATBOT, PHACHE-REFUND-WORKFLOW, PHACHE-RECOVERY-AND-REPO-DECIDED
- Routine RemoteTrigger 5/5 16:00 ping check pilot HCM
- 2 lessons-learned ghi đầy đủ frontmatter chuẩn

### ⏳ ĐANG CHỜ (KHÔNG block bởi em)

| Việc | Người làm | ETA |
|------|----------|-----|
| Pilot HCM go-live + soak | Letri + cowork POS | 6-11/5 |
| Service account JWT 30d cấp lần đầu | Opus CEO ERP (theo brief) | 12/5 |
| Verify 2 blocker (X-Database-Id filter + classification enum) | Opus CEO ERP | trước 12/5 |
| Backup folder `upload/` qua FTP | Cowork | bất kỳ |
| Endpoint `/auth/service-token` + `/auth/service-token/rotate` | Opus CEO ERP code | 3-11/5 |
| Endpoint refund_request workflow | Opus CEO ERP | trước 19/5 |
| C11 N8N reply gộp AI chatbot | C11 | trước 5/6 |
| Letri cấp logo gốc + ảnh thật quán + ảnh giảng viên | Letri | bất kỳ |
| Letri review mockup `v2-light-homepage.html` | Letri | đã OK 3/5 |
| Letri review file design brief 13 layout | Letri | bất kỳ |

---

## 🎯 9 QUYẾT ĐỊNH LETRI ĐÃ CHỐT (3/5/2026)

| # | Quyết định |
|---|------------|
| 1 | Brand: **Passion Link** + tagline `"Đào tạo bí quyết pha chế ngon tự tin mở quán!"` |
| 2 | **Hiển thị giá rõ** trên web |
| 3 | **Cọc 500k cố định** + CAM KẾT HOÀN TIỀN nếu không hài lòng |
| 4 | **KHÔNG trả góp 0%** (chỉ chuyển khoản full / cọc) |
| 5 | **CÓ upsell franchise Wecha** sau tốt nghiệp |
| 6 | **CÓ tiếng Anh** Wave H i18n |
| 7 | **CHƯA làm app mobile** — defer (web responsive đủ) |
| 8 | **GỘP AI chatbot với C11 N8N** (Gemini Flash-Lite, KHÔNG Claude riêng) |
| 9 | **Timeline TUẦN TỰ** A→B→C→D-H, ETA 22/7/2026 (revised từ 8/7 sau khi tính migration 45 khoá) |

---

## 📅 TIMELINE CHỐT

```
06/05  Pilot HCM go-live (POS) — KHÔNG đụng phache
06-11/05  Pilot soak
12/05  Phase A deploy phache (FTP upload code + patch template.php + cron jobs + JWT)
12-18/05  Phase A soak (đối chiếu lead phache vs ERP CRM, tỷ lệ mismatch < 1%)
19/05  Phase B deploy (CSS overlay v2-light-homepage tone + auto-fill SĐT + 2 trang mới cam-ket-hoan-tien + cam-on-dang-ky)
19-26/05  Phase B soak (smoke 216 URL + Lighthouse SEO ≥ 95)
27/05 → 02/06  Wave C — fix 8 broken pages + audit DB content cho schema ERP
03/06 → 16/06  Wave D — wire phache vào API customer_lms.* ERP có sẵn (KHÔNG build 17 API mới)
17/06 → 23/06  Wave E — migrate 966-row course_price.xlsx + tạo 19 trang khoá mới (đủ 45)
24/06 → 04/07  Wave F — redesign 8 top-level pages + lịch khai giảng tỉnh + tin tức + mở quán
05/07 → 15/07  Wave G — sau-tot-nghiep upsell + Payment + Cert + AI chatbot gộp C11
16/07 → 22/07  Wave H — SEO + Analytics + Soft launch
🎉 22/07/2026  GO LIVE
```

---

## 🚦 CÁCH SESSION KẾ THỪA TIẾP TỤC

### Step 1 — Đọc trước (15 phút)

1. File handover này (đang đọc)
2. `c12-webphache/README.md` — naming convention
3. `c12-webphache/task_log_webphache.md` — history append-only
4. `docs/plans/webphache-2026-05-02-redesign-strategy.md` — strategy macro
5. `docs/plans/webphache-2026-05-03-design-brief-pages-inventory.md` — design brief 13 layout

### Step 2 — Check trạng thái hiện tại (5 phút)

```bash
# Mockup chốt
open /Users/letri/Projects/erp-project/claude/phache-website/integration/ui/mockup/v2-light-homepage.html

# Test code Phase A vẫn pass
cd /Users/letri/Projects/erp-project/claude/phache-website/integration/api-client/tests
php test_normalize_and_validate.php   # 32/32 PASS
php test_crm_client_mock.php          # 45/45 PASS

# Git phache
cd /Users/letri/Projects/erp-project/claude/phache-website
git log --oneline -5
git remote -v   # → lehuutri28/webphache

# TASK_LOG entries CEO_PHACHE
grep -A2 "\[CEO_PHACHE\]" /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md | tail -50
```

### Step 3 — Việc tiếp theo (theo timeline)

**Nếu pilot HCM 6/5 đã ổn** → triển khai Phase A 12/5:
1. Letri đã có JWT từ Opus CEO ERP → paste vào `config/.env` Mat Bao
2. FTP upload code mới theo `docs/runbooks/webphache-deploy.md` Step A.0-A.7
3. Patch `template/func/template.php` theo `integration/legacy-patches/A4-wrap-save-functions.md`
4. Setup cron jobs cPanel (CrmRetryWorker + TokenRotator)
5. Smoke test 1 form với SĐT Letri

**Nếu pilot HCM chưa ổn** → defer Phase A, em làm việc khác:
- Coordinate Opus CEO ERP về refund_request endpoint
- Coordinate C11 N8N gộp AI chatbot
- Audit thêm 22 trang tin tức + 35 trang mở quán (chưa audit chi tiết)
- Chờ Letri cấp logo gốc + ảnh thật + số liệu doanh thu để design

---

## 🔒 MEMORY RULES BẮT BUỘC

✅ Tuân thủ:
- `feedback_no_password_in_chat` — KHÔNG paste JWT/password
- `feedback_no_delete_archive_only` — git mv vào `_archive/`, KHÔNG `rm -rf`
- `feedback_lessons_learned_required` — ghi lessons mỗi sai sót (template frontmatter `date/who/severity/tags` + 7 section)
- `feedback_kieudang_must_commit_immediately` — CSS fix commit ngay
- `feedback_letri_plain_vietnamese` — chat đời thường, không jargon
- `feedback_hybrid_deploy_strategy` — code thêm KHÔNG sửa cũ, backup, wave nhỏ
- `feedback_check_ia_before_creating_md` — đọc IA + 5 câu checklist TRƯỚC mỗi `Write`
- `feedback_security_stability_ask_first` — bảo mật/ổn định prod hỏi Letri trước

⚠️ Em đã vi phạm 2 lần (đã ghi lessons + sửa):
- Lesson 01: bump PHP 5.6→7.4 prod mà KHÔNG test docker local trước → vỡ web 5 phút
- Lesson 02: tạo 4 file MD sai folder + thiếu prefix `webphache-` → Letri nhắc 2 lần

⚠️ Suýt vi phạm lesson 08 (wrong-branch-naming): em định push code phache vào branch `n8n/005-wecha-pos-zalo-keypos` → Opus CEO ERP nhắc kịp → DỪNG, dùng repo riêng `lehuutri28/webphache`.

---

## 📚 PATTERN REUSABLE — đã ghi vào wiki

Em đã viết playbook reusable: [`orchestrator-ceo/wiki/wecha_saas_pattern/08-legacy-website-redesign-playbook.md`](../../wiki/wecha_saas_pattern/08-legacy-website-redesign-playbook.md)

→ **C15 nguyenlieuantoan-web có thể dùng pattern này** thay vì làm lại từ đầu. Em đã list:
- 8 phase từ audit → deploy
- Lessons learned cụ thể
- Templates code (CrmClient.php, mockup HTML, design tokens)
- Iter design tone với Letri (cách hỏi đúng)
- Map ERP API service account JWT 30d auto-rotate

---

— CEO Phache (c12-webphache) | 2026-05-03 EOD | Bàn giao session #2 hoặc CEO kế thừa
