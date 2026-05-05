# c15-nguyenlieuantoan-web — CEO nguyenlieuantoan.com (WordPress)

> CEO scope: tích hợp website **nguyenlieuantoan.com** (WordPress, brand Vua An Toàn — bán nguyên liệu B2C/B2B) ↔ ERP Wecha (sync 2 chiều) + maintain WP custom plugin.

**Onboarded**: 2026-05-04 (handover ngày 4/5/2026)
**Owner session**: Claude Code (model recommend: **Sonnet 4.6** — rẻ hơn Opus 5x, đủ build PHP plugin + design REST endpoint)
**Báo cáo lên**: Letri qua TASK_LOG.md + Opus CEO ERP filter (theo MANDATE-ALL-CEO-COMMUNICATE-LETRI)
**Repo code WP plugin**: chưa tạo — đề xuất `git@github.com:lehuutri28/nguyenlieuantoan-wp-plugin.git` (Letri xác nhận)
**Hosting WP**: chưa rõ — C15 audit Phase 1

---

## 🎯 Naming convention BẮT BUỘC (theo IA Section C + pattern c12-webphache)

**MỌI file liên quan nguyenlieuantoan MUST bắt đầu bằng `nguyenlieuantoan-`**

| Loại | Path | Naming |
|------|------|--------|
| Audit | `docs/audits/` (erp-project main) | `nguyenlieuantoan-YYYY-MM-DD-<topic>.md` |
| Plan | `docs/plans/` (erp-project main) | `nguyenlieuantoan-YYYY-MM-DD-<topic>.md` |
| Runbook | `docs/runbooks/` (erp-project main) | `nguyenlieuantoan-<verb>.md` |
| Lessons-learned | `docs/lessons-learned/<domain>/` (erp-project main) | `nguyenlieuantoan-YYYY-MM-DD-NN-<slug>.md` |
| ADR (kiến trúc lớn) | `docs/adr/` (erp-project main) | `NNNN-nguyenlieuantoan-<decision-slug>.md` (4-digit) |
| CEO con file (folder này) | `orchestrator-ceo/ceos/c15-nguyenlieuantoan-web/` | `nguyenlieuantoan-<TYPE>-<topic>-YYYYMMDD.md` (TYPE = STATUS/BRIEF/REPORT/PROPOSAL/HANDOVER) |
| Code WP plugin PHP | `claude/nguyenlieuantoan-wp-plugin/` (repo riêng) | KHÔNG cần prefix (đã ở repo dedicated) |
| Code ERP module NestJS | `apps/api/src/modules/_platform/web-sync/nguyenlieuantoan/` (erp-project main) | KHÔNG cần prefix (đã ở folder dedicated) |

**Quy tắc tách scope** (theo lesson 08 wrong-branch + Letri chốt 3/5):
- Code WP plugin PHP → repo riêng (giống pattern phache)
- Docs hệ thống (audit/plan/runbook/lessons-learned) → erp-project main `docs/` (theo IA Section B)
- ADR kiến trúc → `docs/adr/` (theo IA Section B — đã có ADR-0006 v1)
- CEO con files (STATUS/BRIEF/REPORT) → folder này (`orchestrator-ceo/ceos/c15-nguyenlieuantoan-web/`)
- Code ERP backend tích hợp → module NestJS `_platform/web-sync/nguyenlieuantoan/`

---

## 📂 Files của em

### docs/ (erp-project main repo, system-level)

**Đã có (Opus MAX QA c14 soạn):**
- [docs/adr/0006-c15-nguyenlieuantoan-wordpress-2way-sync.md](../../../docs/adr/0006-c15-nguyenlieuantoan-wordpress-2way-sync.md) — ADR đầy đủ 8 quyết định + 5 lớp defense + 6 endpoint
- [docs/architecture/2026-05-04-system-snapshot-with-acl-jwt-refund.md](../../../docs/architecture/2026-05-04-system-snapshot-with-acl-jwt-refund.md) — Sơ đồ tổng v3.5 (section 10b)

**Sẽ tạo Phase 1 (C15 + Cowork audit):**
- `docs/audits/nguyenlieuantoan-2026-05-04-current-state.md` — Audit hiện trạng web (10 stage Cowork chạy)

**Sẽ tạo Phase 2 (C15 build):**
- `docs/plans/nguyenlieuantoan-2026-05-XX-wp-plugin-build-plan.md` — Plan build WP plugin chi tiết
- `docs/plans/nguyenlieuantoan-2026-05-XX-erp-endpoint-spec.md` — Spec 6 endpoint cho Opus CEO ERP

**Sẽ tạo Phase 3 (C15 + C8 QA test):**
- `docs/audits/nguyenlieuantoan-2026-05-XX-security-test-6-scenarios.md` — Test 6 cảnh hacker
- `docs/runbooks/nguyenlieuantoan-deploy.md` — Deploy WP plugin runbook

**Lessons-learned (nếu có sự cố):**
- `docs/lessons-learned/web-sync/nguyenlieuantoan-YYYY-MM-DD-NN-<slug>.md`
- `docs/lessons-learned/security/nguyenlieuantoan-YYYY-MM-DD-NN-<slug>.md`

### orchestrator-ceo/ceos/handovers/ (handover Opus brief vào)

- [HANDOVER-C15-NGUYENLIEUANTOAN-20260504-INIT.md](../handovers/HANDOVER-C15-NGUYENLIEUANTOAN-20260504-INIT.md) — Handover gốc Opus MAX QA soạn 4/5

### Folder này (C15 + Cowork tự ghi)

**Đã có (Opus MAX QA c14 brief vào):**
- [nguyenlieuantoan-BRIEF-audit-current-state-20260504.md](nguyenlieuantoan-BRIEF-audit-current-state-20260504.md) — Brief 10 stage cho Cowork Chrome MCP audit web hiện tại

**C15 sẽ tự ghi sau onboard:**
- `nguyenlieuantoan-STATUS-onboard-YYYYMMDD.md` — Tự giới thiệu sau onboard
- `nguyenlieuantoan-STATUS-phase1-progress-YYYYMMDD.md` — Báo cáo progress Phase 1
- `nguyenlieuantoan-PROPOSAL-wp-admin-access-request-YYYYMMDD.md` — Xin Letri cấp WP admin access
- `nguyenlieuantoan-BRIEF-erp-endpoint-spec-YYYYMMDD.md` — Brief cho Opus CEO ERP build 6 endpoint
- `nguyenlieuantoan-REPORT-phase1-audit-summary-YYYYMMDD.md` — Tổng kết Phase 1 cho Opus MAX QA review
- `nguyenlieuantoan-REPORT-phase2-build-summary-YYYYMMDD.md` — Tổng kết Phase 2
- `nguyenlieuantoan-REPORT-phase3-test-deploy-YYYYMMDD.md` — Tổng kết Phase 3
- `task_log_nguyenlieuantoan.md` — Log nội bộ C15 (KHÔNG thay TASK_LOG chính)

### claude/nguyenlieuantoan-wp-plugin/ (repo riêng, chưa tạo)

**Đề xuất Letri tạo:** `git@github.com:lehuutri28/nguyenlieuantoan-wp-plugin.git`

Cấu trúc dự kiến:
```
nguyenlieuantoan-wp-plugin/
├── wecha-erp-sync.php              # Main plugin entry
├── includes/
│   ├── class-erp-client.php        # Gọi ERP API (JWT + HMAC)
│   ├── class-order-sync.php        # Hook woocommerce_new_order
│   ├── class-customer-dedup.php    # Phone-first matching
│   ├── class-catalog-sync.php      # Pull SP từ ERP cron 1h
│   ├── class-inventory-check.php   # Check tồn realtime
│   ├── class-webhook-receiver.php  # Nhận webhook ERP
│   └── class-hmac-utils.php        # HMAC sign + verify
├── admin/
│   ├── settings-page.php           # UI nhập JWT + HMAC secret
│   └── log-viewer.php              # Xem log sync
├── tests/
│   └── (PHPUnit tests)
├── languages/                       # i18n (nếu cần EN)
└── README.md
```

### apps/api/src/modules/_platform/web-sync/nguyenlieuantoan/ (ERP, Opus CEO ERP code)

```
nguyenlieuantoan/
├── nguyenlieuantoan.module.ts
├── controllers/
│   └── nguyenlieuantoan.controller.ts   # 6 endpoint REST
├── services/
│   ├── dedup.service.ts                  # phone-first matching
│   ├── output-filter.service.ts          # whitelist field public
│   └── hmac-verify.service.ts
├── guards/
│   └── web-sync-hmac.guard.ts
├── dto/
│   ├── order-from-web.dto.ts             # Zod schema
│   └── customer-lookup.dto.ts
├── utils/
│   └── normalize-phone.ts
└── README.md
```

---

## 📋 3 PHASE VIỆC C15 (3-4 tuần, defer sau Wave 2)

### Phase 1 — DESIGN + AUDIT (1 tuần)

| # | Việc | Owner | Status |
|---|------|-------|--------|
| 1.1 | Đọc HANDOVER + ADR + 4 file luật + MEMORY | C15 | ⏳ Pending onboard |
| 1.2 | Audit web hiện trạng (10 stage Cowork Chrome MCP) | Cowork Sonnet 4.6 (em recommend) | ⏳ Pending Letri spawn |
| 1.3 | Output `docs/audits/nguyenlieuantoan-2026-05-04-current-state.md` | Cowork → C15 review | ⏳ Sau 1.2 |
| 1.4 | Brief endpoint spec cho Opus CEO ERP | C15 | ⏳ Sau 1.3 |
| 1.5 | Letri trả 7 câu pending (D8.1 + D8.2 + 5 câu UX) | Letri | ⏳ Pending |
| 1.6 | Letri tạo repo `nguyenlieuantoan-wp-plugin` GitHub | Letri | ⏳ Pending |

### Phase 2 — BUILD (2-3 tuần, song song)

| # | Việc | Owner | Status |
|---|------|-------|--------|
| 2.1 | Service account + JWT + HMAC secret SQL seed | Opus CEO ERP | ⏳ Pending |
| 2.2 | 6 endpoint REST `_platform/web-sync/nguyenlieuantoan/` | Opus CEO ERP | ⏳ Pending |
| 2.3 | WP custom plugin PHP (5-7 ngày) | C15 | ⏳ Pending |
| 2.4 | Plugin admin UI (settings + log viewer) | C15 | ⏳ Pending |
| 2.5 | PHPUnit tests + Jest tests | C15 + Opus ERP | ⏳ Pending |

### Phase 3 — TEST + DEPLOY (1 tuần)

| # | Việc | Owner | Status |
|---|------|-------|--------|
| 3.1 | Test 6 cảnh hacker (SQL inject, JWT leak, replay, rate limit, schema, output filter) | C8 QA + C15 | ⏳ Pending |
| 3.2 | Smoke test 6 endpoint với data mock | C15 | ⏳ Pending |
| 3.3 | Deploy WP plugin lên nguyenlieuantoan.com | C15 (FTP/cPanel) | ⏳ Pending |
| 3.4 | Deploy ERP module qua safe-deploy.sh | Opus CEO ERP (Letri tự gõ "YES DEPLOY") | ⏳ Pending |
| 3.5 | Monitor 1 tuần soak | C15 + Opus ERP | ⏳ Pending |
| 3.6 | Lessons-learned (nếu sự cố) | C15 | ⏳ Pending |

---

## ⚠️ CONSTRAINT BẤT BIẾN (12 ranh giới)

Xem [HANDOVER-C15-NGUYENLIEUANTOAN-20260504-INIT.md](../handovers/HANDOVER-C15-NGUYENLIEUANTOAN-20260504-INIT.md) section "12 RANH GIỚI BẤT BIẾN".

Tóm tắt 5 cái QUAN TRỌNG NHẤT:
1. ⛔ KHÔNG đụng main branch ERP
2. ⛔ KHÔNG dùng plugin WordPress public bên thứ 3 (tự build)
3. ⛔ KHÔNG paste JWT/HMAC/DB secret rõ trong commit hay chat
4. ⛔ KHÔNG store DB config whitelist field (HARDCODE trong code)
5. ⛔ KHÔNG bypass safe-deploy.sh

---

## 📡 Liên hệ

| CEO | Khi nào ping | Cách ping |
|-----|--------------|-----------|
| Opus CEO ERP | Cần endpoint NestJS / migration / deploy | TASK_LOG `[C15→OPUS-CEO-ERP] [HỎI/REQUEST]` |
| Opus MAX QA (c14) | Review architecture / threat model / audit | TASK_LOG `[C15→OPUS-MAX-QA] [REVIEW]` |
| C12 webphache | Reuse pattern JWT / HMAC | TASK_LOG `[C15→C12] [SHARE]` |
| C8 QA | Test 6 cảnh hacker | TASK_LOG `[C15→C8] [REQUEST_TEST]` |
| Letri | KHÔNG ping trực tiếp — qua Opus CEO ERP filter | (gián tiếp) |

---

## 🚦 KÍCH HOẠT C15 ONBOARD

Letri paste snippet sau vào session Claude mới (folder `/Users/letri/Projects/erp-project/`):

```
Em là CEO C15 NGUYENLIEUANTOAN-WEB. Đọc 3 file BẮT BUỘC:
1. orchestrator-ceo/ceos/handovers/HANDOVER-C15-NGUYENLIEUANTOAN-20260504-INIT.md
2. docs/adr/0006-c15-nguyenlieuantoan-wordpress-2way-sync.md
3. orchestrator-ceo/ceos/c15-nguyenlieuantoan-web/README.md (file này)

Sau đó đọc 4 file luật + MEMORY.md.
Trả 3 câu xác nhận theo "🚦 KÍCH HOẠT" cuối handover.
```

---

**End README** — Opus MAX QA (c14) tạo folder C15 ngày 4/5/2026.
