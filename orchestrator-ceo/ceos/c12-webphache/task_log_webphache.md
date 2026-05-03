# task_log_webphache — Lịch sử task của CEO Phache

> Append-only log riêng cho c12-webphache — để session sau onboard nhanh không phải đọc lại từ TASK_LOG chung.
> Format: `[YYYY-MM-DD HH:MM] [STATUS|TODO|BLOCKED|DECISION] [topic]` + bullets ngắn.

---

## [2026-05-02 10:00] [START] Onboarding session #1

- Letri brief redesign phache.com.vn + tích hợp ERP CRM (`briefs/2026-05-02-BRIEF-PHACHE-WEBSITE-REDESIGN-ERP.md`)
- Opus orchestrator session đầu tiên cho phache scope

## [2026-05-02 11:00] [DONE] Audit codebase legacy

- Đọc `claude/phache-website/legacy/REPORT.md` (729 dòng)
- Verify 3 form lead schema: form_advisory (3,032), form_sign (98,460), call_to_action (225)
- 216 URL `.html` indexed Google → SEO bất biến
- Hosting Mat Bao PHP 5.6.40, no SSH, FTP cPanel only

## [2026-05-02 12:00] [DONE] Build code Phase A

- `normalize_phone.php`, `validate_lead.php` — chuẩn hoá + chặn rác SĐT VN
- `CrmClient.php` — HTTP wrapper + retry + queue + circuit breaker
- `CrmRetryWorker.php` — cron */5min retry
- Test logic 32/32 PASS

## [2026-05-02 13:00] [DONE] Build code Phase B

- `customer-lookup.php`, `courses-list.php` — proxy AJAX
- `wecha-glass-overlay.css`, `auto-fill.js` — UI redesign
- `migrate-historical-leads.php` — ETL 101k lead

## [2026-05-02 14:30] [INCIDENT] Bump PHP 5.6→7.4 vỡ phache HTTP 500

- Em đề xuất Letri bump PHP qua cPanel để code mới (type hints PHP 7+) chạy được
- Toàn site 500 ngay sau bump → web sập 5 phút
- Letri rollback về 5.6 → web sống lại
- **Lessons** ghi: `docs/lessons-learned/deploy/webphache-2026-05-02-01-php-bump.md`

## [2026-05-02 15:00] [DONE] Rewrite code PHP 5.6 compat

- 7 file PHP rewrite bỏ type hints / `??` / `\Throwable` / `random_bytes`
- Test 77/77 PASS (32 normalize+validate + 45 mock CrmClient)

## [2026-05-02 16:00] [DONE] Crawl 216 URL + Strategy redesign 2026

- 8/216 URL HTTP 500 (3.7%):
  - 4/4 testimonial vỡ (Royaltea, Gutea, M's Jolly, Avartar) 🚨 CRITICAL
  - 1 giảng viên + 2 khoá + 1 blog
- Strategy redesign 2026: 10 section, 17 API ERP, 6 Wave 8 tuần (ETA 22/7)
- 9 câu hỏi chờ Letri chốt

## [2026-05-02 16:28] [BRIEF_RECEIVED] Service Account JWT từ Opus CEO ERP

- Tenant Vua An Toàn `2eb99a91-...`
- JWT TTL **30 ngày + AUTO-ROTATE** (KHÔNG phải 365d nguyên)
- 4 perm: `customers.view + customers.create + customer_crm.interactions.write + courses.available.read`
- Endpoint mới `/auth/service-token` + `/auth/service-token/rotate`
- 2 BLOCKER security cần Opus verify trước cấp JWT

## [2026-05-02 16:45] [DONE] Update code theo brief Opus

- `CrmClient.rotateTokenIfNeeded()` — decode JWT exp + POST rotate + atomic write `cache/jwt-current.txt`
- `TokenRotator.php` — cron daily 3h sáng
- 3 test mock rotate PASS (skip / trigger / fail)

## [2026-05-02 17:00] [VIOLATION] Vi phạm IA + naming khi tạo docs

- Em đặt 4 file MD vào `claude/phache-website/docs/` thay vì `docs/audits|plans|runbooks|lessons-learned/` chuẩn IA Section B
- Letri nhắc 2 lần: (1) sai folder, (2) thiếu prefix `webphache-`
- Em migrate lại + ghi lessons `webphache-2026-05-02-02-violated-ia.md`

## [2026-05-02 17:15] [DONE] Migrate IA + tạo c12-webphache scope

- 4 file MD vào đúng path `docs/<type>/`
- Tạo folder `orchestrator-ceo/ceos/c12-webphache/`
- Update `docs/INDEX.md` + `docs/lessons-learned/deploy/README.md`

## [2026-05-02 17:30] [WORKING] File MD tạm trong worktree `/private/tmp/n8n-005-view/`

- Em làm tiếp các file Wave C plan, c12-webphache STATUS trong worktree
- Đặt routine RemoteTrigger 5/5 16:00 ping check pilot HCM

## [2026-05-03 09:00] [INCIDENT] Worktree `/private/tmp/n8n-005-view/` bị xoá → mất 8 file MD

- File code PHP `claude/phache-website/integration/` còn nguyên (may mắn)
- File MD đầu tiên còn ở `_archive/` → recovery được
- 4 file mới (lesson 02, Wave C plan, c12-webphache README+STATUS) phải viết lại

## [2026-05-03 09:15] [BLOCKED] Suýt vi phạm lesson 08 wrong-branch

- Em hỏi Letri "commit + push lên `n8n/005-wecha-pos-zalo-keypos`?"
- Opus CEO ERP nhắc kịp: branch đó chỉ chứa code n8n thuần, KHÔNG phache
- DỪNG, đợi Letri chốt repo phache đâu

## [2026-05-03 09:20] [DECISION] Letri chốt repo phache

- Repo riêng: `git@github.com:lehuutri28/webphache.git`
- File MD hệ thống (audit/plan/runbook/lessons): erp-project main `docs/`
- File CEO con: `orchestrator-ceo/ceos/c12-webphache/`

## [2026-05-03 09:30] [DONE] Recovery + setup git phache

- Recovery 4 file từ `_archive/` + viết lại 4 file mất
- Update INDEX, deploy/README, TASK_LOG (chung)
- Init `claude/phache-website/.git` + push `lehuutri28/webphache` (branch `main` + `feat/phase-a-crm-client`)
- Tracked size 25.7 MB (gitignore loại trừ legacy/_extracted/, logs/, cache/)

## [2026-05-03 10:00] [DONE] Commit erp-project main onboarding docs

- Branch riêng `feat/c12-webphache-onboarding-docs` (không vào `chore/mandate-rule-luu-file-2026-05-02` — tránh mixed scope, theo lesson 08)
- Commit `19f68f1` — 11 files changed, 1687 insertions
- Erp-project local-only (no remote) → commit local OK, đợi Letri merge main

## [2026-05-03 10:30] [DONE] Đọc wiki Obsidian — phát hiện ERP đã có schema phache sẵn

Phát hiện QUAN TRỌNG:
- `customer_lms.*` namespace 25 permissions ĐÃ CÓ TRONG ERP
- 18 modules `/admin/customer-lms/*` ĐÃ SẴN
- BIZ-002: **45 khoá thực** (trang web hiển thị 28, Google Sheets có 66 — không khớp)
- LMS-001: 8 bước quy trình tạo khoá (Subject→Course→Cohort→Class→Schedule→Enrollment→Tuition→Checklist)
- DESIGN-SPEC-PASSION-LINK-v2: tokens UI hex chính xác

→ Tạo PROPOSAL gửi Opus CEO ERP: `webphache-PROPOSAL-wiki-to-erp-migration-20260503.md`

---

## 🎯 ĐANG CHỜ

| Việc | Người làm | ETA |
|------|----------|-----|
| Pilot HCM go-live + soak | Letri + cowork | 6-11/5 |
| Service account JWT cấp lần đầu | Opus CEO ERP | 12/5 |
| Verify 2 blocker security | Opus CEO ERP | trước 12/5 |
| Backup folder `upload/` qua FTP | Cowork | bất kỳ |
| Letri chốt 9 câu hỏi strategy | Letri | bất kỳ |
| Routine ping check 5/5 16:00 | Auto | 5/5 |
| **Opus duyệt PROPOSAL wiki→ERP** | Opus CEO ERP | bất kỳ |

## 🎯 NEXT SESSION onboard nhanh

1. Đọc file này (`task_log_webphache.md`) — biết tới đâu
2. Đọc `c12-webphache/README.md` — biết naming + scope
3. Đọc `c12-webphache/webphache-STATUS-session-1-summary-20260502.md` — chi tiết deliverables
4. Check `orchestrator-ceo/TASK_LOG.md` entries `[CEO_PHACHE]` — xem reply Opus/Letri
5. Check `git log` của `lehuutri28/webphache` — code phache mới nhất
