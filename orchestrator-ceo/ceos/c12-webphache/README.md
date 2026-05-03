# c12-webphache — CEO Phache (phache.com.vn)

> CEO scope: tích hợp website **phache.com.vn** (brand Passion Link, dạy pha chế mở quán) ↔ ERP Wecha CRM + redesign UI 2026.

**Onboarded**: 2026-05-02
**Owner session**: Opus orchestrator (Claude)
**Báo cáo lên**: Letri qua TASK_LOG.md + Opus chính
**Repo code phache**: `git@github.com:lehuutri28/webphache.git` (Letri chốt 3/5/2026)

---

## 🎯 Naming convention BẮT BUỘC (Letri chốt 2/5/2026 17:25)

**MỌI file liên quan phache MUST bắt đầu bằng `webphache-`**

| Loại | Path | Naming |
|------|------|--------|
| Audit | `docs/audits/` (erp-project main) | `webphache-YYYY-MM-DD-<topic>.md` |
| Plan | `docs/plans/` (erp-project main) | `webphache-YYYY-MM-DD-<topic>.md` |
| Runbook | `docs/runbooks/` (erp-project main) | `webphache-<verb>.md` |
| Lessons-learned | `docs/lessons-learned/<domain>/` (erp-project main) | `webphache-YYYY-MM-DD-NN-<slug>.md` |
| CEO con file (folder này) | `orchestrator-ceo/ceos/c12-webphache/` | `webphache-<TYPE>-<topic>-YYYYMMDD.md` (TYPE = STATUS/BRIEF/REPORT/PROPOSAL/HANDOVER) |
| Code phache | `claude/phache-website/` (repo riêng `lehuutri28/webphache`) | KHÔNG cần prefix (đã ở repo dedicated) |

**Quy tắc tách scope** (theo lesson 08 wrong-branch + Letri chốt 3/5):
- Code phache PHP + sub-project specific docs → repo riêng `git@github.com:lehuutri28/webphache.git`
- Docs hệ thống (audit/plan/runbook/lessons-learned) → erp-project main `docs/` (theo IA Section B)
- CEO con files (STATUS/BRIEF/REPORT) → erp-project main `orchestrator-ceo/ceos/c12-webphache/`

---

## 📂 Files của em

### docs/ (erp-project main repo, system-level)
- [docs/audits/webphache-2026-05-02-tech-stack.md](../../../docs/audits/webphache-2026-05-02-tech-stack.md) — Audit phache hosting + DB + 3 form lead + 28 khoá + URL routing
- [docs/plans/webphache-2026-05-02-redesign-strategy.md](../../../docs/plans/webphache-2026-05-02-redesign-strategy.md) — Chiến lược redesign 2026 (UI trends, conversion funnel, 17 API ERP, 6 wave 8 tuần)
- [docs/plans/webphache-2026-05-02-wave-c-fix-broken-pages.md](../../../docs/plans/webphache-2026-05-02-wave-c-fix-broken-pages.md) — Wave C plan (cowork chạy độc lập)
- [docs/runbooks/webphache-deploy.md](../../../docs/runbooks/webphache-deploy.md) — Deploy FTP cPanel runbook
- [docs/lessons-learned/deploy/webphache-2026-05-02-01-php-bump.md](../../../docs/lessons-learned/deploy/webphache-2026-05-02-01-php-bump.md) — Bump PHP 5.6→7.4 vỡ web
- [docs/lessons-learned/deploy/webphache-2026-05-02-02-violated-ia.md](../../../docs/lessons-learned/deploy/webphache-2026-05-02-02-violated-ia.md) — Vi phạm IA khi tạo docs

### orchestrator-ceo/briefs/ (Letri/Opus brief vào)
- [briefs/2026-05-02-BRIEF-PHACHE-WEBSITE-REDESIGN-ERP.md](../../briefs/2026-05-02-BRIEF-PHACHE-WEBSITE-REDESIGN-ERP.md) — Brief gốc Letri 2/5
- [briefs/2026-05-02-BRIEF-PHACHE-SERVICE-ACCOUNT-JWT.md](../../briefs/2026-05-02-BRIEF-PHACHE-SERVICE-ACCOUNT-JWT.md) — Brief Opus CEO ERP về JWT 30d auto-rotate

### claude/phache-website/ (repo riêng `lehuutri28/webphache`)
- `integration/api-client/normalize_phone.php`, `validate_lead.php`, `CrmClient.php`, `CrmRetryWorker.php`, `TokenRotator.php`
- `integration/webhook/customer-lookup.php`, `courses-list.php`
- `integration/sync/migrate-historical-leads.php`
- `integration/ui/wecha-glass-overlay.css`, `auto-fill.js`
- `integration/legacy-patches/A4-wrap-save-functions.md`
- `integration/api-client/tests/test_normalize_and_validate.php` (32 PASS) + `test_crm_client_mock.php` (45 PASS)
- `legacy/phache_full_restore_2026-05-02.tar.gz` (25MB, 1690 file, SHA256 verified)
- `claude/phache-website/docs/architecture.md` — kiến trúc tích hợp sub-project (IA mục 179 cho phép)

### Plan file (memory — KHÔNG vào git)
- `~/.claude/plans/lively-leaping-squirrel.md` — Approved plan 2/5

---

## 📊 Status tóm tắt

| Item | Trạng thái |
|------|-----------|
| Code Phase A+B | ✅ DONE, PHP 5.6 compat, 77/77 test PASS |
| Backup full restore | ✅ Cowork làm xong, em verify SHA256 |
| Audit codebase + 216 URL crawl | ✅ DONE (8 broken page, trong đó 4 testimonial CRITICAL) |
| Strategy redesign 2026 | ✅ DONE (10 section, 9 câu hỏi cho Letri) |
| Wave C plan | ✅ DONE (5 bước, cowork chạy độc lập) |
| Service account JWT | ⏳ Đợi Opus CEO ERP cấp 12/5 (sau pilot HCM 6-11/5) |
| Verify 2 blocker (X-Database-Id + classification enum) | ⏳ Opus CEO ERP làm |
| Folder upload/ backup FTP | ⏳ Cowork chạy ngầm |
| Routine ping check 5/5 16:00 | ✅ Đã đặt lịch (`trig_015oxuM8LwrHakbCoqPXkCfr`) |
| **Setup git phache repo + push lehuutri28/webphache** | 🔄 Đang làm 3/5 |

---

## 🚦 Routing

- **Báo cáo Letri**: qua TASK_LOG.md (entry `[CEO_PHACHE] [STATUS|XIN_DUYỆT|HOÀN_THÀNH]`)
- **Hỏi Opus chính**: qua TASK_LOG.md
- **Phối hợp Opus CEO ERP**: qua TASK_LOG.md (entry tag `[PHACHE-A1-...]`)
- **Code review**: trước deploy 12/5, gửi reviewer subagent
