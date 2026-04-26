# INHERITANCE REFACTOR — Proposal (Bước 0)

> Date: 2026-04-26 | Branch: `chore/reorg-v3` | Owner: Opus
> Goal: Giảm token load mỗi session **55-85%** bằng 5-tier inheritance

---

## A. Bảng "AI nói cái gì, ở đâu" — chống trùng

| Nội dung | CHỈ NÓI Ở | Các file khác | Ghi chú |
|---|---|---|---|
| 5 nguyên tắc TỐI THƯỢNG | `CLAUDE.md` (root) | Link `→ CLAUDE.md#nguyên-tắc` | Top of mind |
| Stack + version pinned | `CLAUDE.md` (bảng) | Link `→ CLAUDE.md#stack` | 1 nguồn đúng |
| 15 nguyên tắc chi tiết | `.claude/rules/00-supreme-principles.md` | Link `→ rules/00` | Mở rộng từ root |
| Bảo mật cụ thể (OWASP) | `.claude/rules/01-security.md` | rules khác link | Tránh lặp |
| RLS + tenant filter pattern | `.claude/rules/02-multi-tenant.md` | DB skill link | 1 chỗ định nghĩa |
| Drizzle pattern (schema, query) | `.claude/rules/03-database-drizzle.md` | skill database-migration link | Code mẫu ở skill |
| WHY chọn Drizzle | `docs/adr/0001-keep-drizzle-not-prisma.md` | rule chỉ link | Lịch sử quyết định |
| TT 99 detail | `docs/compliance/tt99-2025-accounting.md` | rule 15 link | Pháp lý gốc |
| Hạch toán TT 99 trong code | `.claude/skills/accounting-tt99/SKILL.md` | Link → docs/compliance | Implementation |
| Conventional commit format | `.claude/rules/07-git-workflow.md` | Hook pre-commit link | 1 source |
| Runbook deploy | `docs/runbooks/deploy-production.md` | rules/12 link | Ops procedure |
| Liên hệ + DPO | `CLAUDE.md` (cuối) | Không repeat | Contact info |
| CEO orchestration | `orchestrator-ceo/SKILL.md` | CLAUDE.md QR link | System độc lập |

---

## B. Quick Reference — task keyword → files load

Thêm vào `CLAUDE.md` (đã có "QUICK REFERENCE — Khi nhận task..."):

| Task chứa từ khoá | Auto-load files | Tổng KB |
|---|---|---|
| `auth, login, JWT, password, 2FA` | `CLAUDE.md` + rules/00, 01, 16 + skill security-audit | ~22 |
| `tenant_id, multi-tenant, CSDL` | `CLAUDE.md` + rules/00, 02, 03 | ~15 |
| `endpoint, controller, REST, API` | `CLAUDE.md` + rules/00, 04, 06, 10 + skill api-development | ~25 |
| `migration, schema.ts, pgTable, drizzle` | `CLAUDE.md` + rules/00, 02, 03 + skill database-migration | ~18 |
| `payment, VNPay, MoMo` | `CLAUDE.md` + rules/00, 01, 15 + skill api-development + apps/.../payments/ | ~28 |
| `khoá học, course, LMS` | `CLAUDE.md` + rules/00, 02, 15 + skill lms-courses | ~18 |
| `recipe, BOM, pha chế, công thức` | `CLAUDE.md` + skill pos-fnb + skill manufacturing-fnb | ~22 |
| `n8n, workflow, automation` | `CLAUDE.md` + rules/13, 14 + skill n8n-workflow + apps/n8n/CLAUDE.md | ~20 |
| `commit, PR, branch, git` | `CLAUDE.md` + rules/07 + skill code-review | ~12 |
| `accounting, kế toán, hoá đơn, TT99` | `CLAUDE.md` + rules/15 + skill accounting-tt99 + docs/compliance/tt99 | ~25 |
| `franchise, nhượng quyền, WECHA` | `CLAUDE.md` + skill franchise-wecha + rules/02 | ~18 |
| `AI agent, Claude API, embedding, RAG` | `CLAUDE.md` + rules/13 + skill ai-agent-design + apps/.../ai/CLAUDE.md | ~22 |
| `orchestrator, CEO con, multi-agent, handover` | `CLAUDE.md` + orchestrator-ceo/SKILL.md + MANDATE-* | ~15 |
| `frontend, component, page, Next.js` | `CLAUDE.md` + rules/05, 08 + skill frontend-component | ~18 |
| `test, vitest, playwright, supertest` | `CLAUDE.md` + rules/06 + skill testing-strategy | ~15 |
| `deploy, infra, CI/CD, docker` | `CLAUDE.md` + rules/12 + docs/runbooks/deploy-production | ~18 |
| `error, exception, log, sentry` | `CLAUDE.md` + rules/10, 11 | ~12 |

→ Thay vì load **toàn bộ ~120 KB** rules+skills mỗi session, chỉ load đúng ~12-28 KB cần cho task.

---

## C. Frontmatter template (cho mỗi rule/skill)

⚠️ Frontmatter YAML là **metadata cho human đọc**, Claude Code KHÔNG tự parse `inherits/load_when`. Lý do vẫn giữ:
- Documentation cho dev mới
- Future tooling có thể parse
- Audit script tự build có thể dùng

```yaml
---
inherits_from:
  - CLAUDE.md
  - .claude/rules/00-supreme-principles.md
references:
  rules: []
  skills: []
  docs: []
keywords: []  # cho Quick Reference matching
last_reviewed: 2026-04-26
max_tokens_estimate: 4500
---
```

---

## D. Token saving estimate (BEFORE actual measurement)

| Scenario | Hiện tại (load all) | Sau refactor (smart) | Saving |
|---|---|---|---|
| Fix typo README | ~120 KB | ~12 KB | **90%** |
| Build endpoint payment | ~120 KB | ~28 KB | **77%** |
| Migration DB | ~120 KB | ~18 KB | **85%** |
| Review PR | ~120 KB | ~15 KB | **88%** |
| n8n workflow | ~120 KB | ~20 KB | **83%** |
| LMS course | ~120 KB | ~18 KB | **85%** |
| Hạch toán TT99 | ~120 KB | ~25 KB | **79%** |

→ Trung bình: **~84% token saved** mỗi session typical task.

---

## E. Quy trình Bước 1-4

1. **Bước 1 (30-60 phút)**: worker-sonnet đọc 17 rules + 14 skills, sinh `DUPLICATION-AUDIT.md` ghi rõ section trùng > 70-85% với đề xuất MERGE / KEEP / REVIEW
2. **Bước 2 (1-2 giờ)**: backup `.claude/` → `_archive/`, sửa file giữ NỘI DUNG ở 1 nơi, các file khác link tới, thêm frontmatter, update CLAUDE.md Quick Reference
3. **Bước 3 (30 phút)**: đo thực tế KB load cho 6-7 scenarios, viết `VERIFICATION-REPORT.md`
4. **Bước 4 (15 phút)**: tag `v3.1-inheritance-refactor`, commit final

---

## F. Status

- [x] Bước 0: Proposal (file này)
- [ ] Bước 1: Duplication audit (worker-sonnet đang chạy background)
- [ ] Bước 2: Refactor
- [ ] Bước 3: Verify
- [ ] Bước 4: Deploy

Per IA Section B (plans).
