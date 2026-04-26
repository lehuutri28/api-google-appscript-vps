# 🔍 REORGANIZE-AUDIT — Step 3 Bước 1 (read-only)

> Branch: `chore/reorg-v3` | Commits: `b74e070` (baseline) + `316bde3` (import v3)
> Date: 2026-04-26 | Status: ⏸ DỪNG chờ Letri review

---

## A. INVENTORY

### A.1 Root files (16 entries)

| Type | Name | Source | Action đề xuất |
|------|------|--------|----------------|
| 📄 | `CLAUDE.md` (10.5 KB) | v3 import | ✅ Giữ — north star |
| 📄 | `README-v3.md` (7 KB) | v3 import (rename do tránh trùng) | 🔄 Rename → `README.md` (sau merge) |
| 📄 | `TASK_LOG.md` (48 KB, 890 dòng) | có sẵn | ❓ Trùng với `orchestrator-ceo/TASK_LOG.md` 409 KB — xem phần B |
| 📄 | `INFORMATION-ARCHITECTURE.md` (Opus tạo hôm nay) | new | ✅ Giữ — wiki map |
| 📄 | `REORG-EXECUTION-GUIDE.md` (13 KB) | v3 import | 🗄 Sau reorg xong → archive `_archive/reorg-2026-04-26/` |
| 📄 | `REORGANIZE-PROMPT.md` (5 KB) | v3 import | 🗄 Sau reorg xong → archive |
| 📄 | `INHERITANCE-REFACTOR-PROMPT.md` (13.7 KB) | v3 import | 🗄 Sau inheritance xong → archive |
| 📄 | `REORGANIZE-AUDIT.md` (file này) | new | 🗄 Sau reorg xong → archive |
| 📁 | `.claude/` | v3 import | ✅ Giữ |
| 📁 | `.claude.bak/` | backup runtime cũ | 🗄 Archive `_archive/dotclaude-runtime-pre-reorg/` |
| 📁 | `_archive/` | new (rule no-delete) | ✅ Giữ — phải track |
| 📁 | `apps/` | v3 import (5 local CLAUDE) | ✅ Giữ |
| 📁 | `claude/` | gitignored (PA A) | ✅ Giữ on-disk, không track |
| 📁 | `docs/` | có sẵn (lessons-learned + monitoring) | 🔄 Merge với `docs-v3/` |
| 📁 | `docs-v3/` | v3 import (ADR + runbook + compliance) | 🔄 Merge vào `docs/` rồi xoá folder rỗng |
| 📁 | `orchestrator-ceo/` | có sẵn | ✅ Giữ (xem A.6) |
| 📁 | `reports/` | có sẵn (6 file C9 audits) | 🔄 Move sang `docs/audits/c9-2026-04-21/` |
| 📁 | `scripts/` | có sẵn (chỉ 1 entry "platform") | ❓ Check nội dung |
| 📁 | `wiki/` | RỖNG | 🗄 Archive `_archive/empty-wiki-rootfolder/` (giữ history) |

### A.2 .claude/ structure (CHUẨN v3)

| Folder | Count | OK |
|--------|-------|-----|
| `.claude/rules/` | 17 (00-16) | ✅ |
| `.claude/skills/` | 14 folders với SKILL.md | ✅ |
| `.claude/hooks/` | 9 .sh (5 pre-commit, 2 pre-push, 2 on-edit) + README | ✅ |
| `.claude/README.md` | 1 | ✅ |

### A.3 docs/ (cũ) vs docs-v3/ — KHÔNG TRÙNG TÊN FILE

**docs/ cũ (13 file):**
```
docs/lessons-learned/  (5 file Opus tạo hôm nay)
docs/multi-tenant-audit.md
docs/platform/  (5 monitoring docs)
docs/routes/ROUTE-404-CLASSIFY.md
```

**docs-v3/ (16 file):**
```
docs-v3/architecture-overview.md
docs-v3/adr/  (5 file)
docs-v3/runbooks/  (4 file)
docs-v3/compliance/  (6 file)
```

→ **Merge dễ**: chỉ cần `git mv docs-v3/* docs/` rồi `rmdir docs-v3`. Không xung đột tên.

### A.4 apps/ structure (5 local CLAUDE.md)

```
apps/n8n/CLAUDE.md
apps/api/src/database/migrations/CLAUDE.md
apps/api/src/modules/ai/CLAUDE.md
apps/api/src/modules/commerce/payments/CLAUDE.md
apps/api/src/modules/_core/auth/CLAUDE.md
```

→ Đây là **placeholder folder structure** (không có code, chỉ CLAUDE.md). Code thật ở `claude/pos-system/` (gitignored). Cần Letri quyết: dùng `apps/` làm symlink tới `claude/pos-system/apps/` hay giữ tách biệt?

### A.5 .claude.bak/ (runtime cũ)

| File | Loại | Action |
|------|------|--------|
| `scheduled_tasks.lock` (130 B) | Runtime lock | Archive (đã ignore trong .gitignore) |
| `settings.local.json` (34 KB) | Permission settings của Claude Code | Archive — không nên track public |

→ Archive `_archive/dotclaude-runtime-pre-reorg-2026-04-26/`. KHÔNG có rule/skill cũ → không mất gì.

### A.6 orchestrator-ceo/ (có sẵn — KHÔNG thuộc v3)

| Path | Loại | Action |
|------|------|--------|
| `MANDATE-ALL-CEO-COMMUNICATE-LETRI.md` | Mandate giao tiếp | ✅ Giữ — quan trọng |
| `README.md` | Guide CEO Orchestrator system | ✅ Giữ — KHÁC README-v3.md |
| `SKILL.md` | ceo-orchestrator skill (Opus dispatch worker) | ✅ Giữ — KHÔNG có trong .claude/skills/v3 |
| `TASK_LOG.md` (409 KB, 7830 dòng) | TASK_LOG chính CEO↔Opus | ✅ Giữ — singular |
| `TASK_LOG.md.bak` (142 KB) | Backup cũ | 🗄 Archive |
| `agents/` | Runtime agent | gitignored |
| `antigravity-queue/` | Tự động queue | gitignored |
| `dispatches/` | Dispatch logs | gitignored |
| `ceos/` | CEO con (handovers, briefs, ...) | ✅ Giữ — wiki của Letri |
| `references/` | Reference docs (system layers, urls) | ✅ Giữ |
| `scripts/` | Helper shell | ✅ Giữ |
| `wiki/` | Design specs + ecosystem | ✅ Giữ — wiki doanh nghiệp |

---

## B. VẤN ĐỀ PHÁT HIỆN

| # | Path | Problem | Severity |
|---|------|---------|----------|
| 1 | `TASK_LOG.md` (root) vs `orchestrator-ceo/TASK_LOG.md` | **2 file TASK_LOG khác nhau, khác content** (root 890 dòng, orchestrator-ceo 7830 dòng). IA bảng C ghi: 1 file singular ở `orchestrator-ceo/`. → ❓ Cần Letri quyết: archive root TASK_LOG hay merge? | High |
| 2 | `wiki/` root rỗng | Folder rỗng. IA bảng A-H không có "wiki/ root" → archive | Low |
| 3 | `scripts/` root chỉ có 1 entry "platform" | Check nội dung, có thể move vào `orchestrator-ceo/scripts/` hoặc giữ riêng | Low |
| 4 | `reports/` root | Có 6 file C9 audit (21/4) — đúng pattern audit nhưng không nằm trong `docs/audits/` | Medium |
| 5 | `apps/` v3 vs `claude/pos-system/apps/` | v3 có 5 local CLAUDE.md ở `apps/` nhưng code thật ở `claude/pos-system/apps/`. Cần symlink hoặc copy? | Medium |
| 6 | `.bak` files | `.claude.bak/`, `orchestrator-ceo/TASK_LOG.md.bak` — cần archive | Low |
| 7 | 5 prompt files ở root (CLAUDE, REORG-PROMPT, REORG-EXEC-GUIDE, INHERIT-PROMPT, AUDIT) | Sau khi reorg xong, các REORG-* và INHERIT-* đã hết tác dụng → archive `_archive/reorg-2026-04-26/` để giữ lịch sử | Low |
| 8 | `.DS_Store` | Có vài chỗ — `.gitignore` đã ignore | Resolved |

---

## C. MAPPING MERGE PLAN

### C.1 docs/ merge

| Source | Target | Method |
|--------|--------|--------|
| `docs-v3/architecture-overview.md` | `docs/architecture-overview.md` | `git mv` |
| `docs-v3/adr/*` | `docs/adr/*` | `git mv -r` |
| `docs-v3/runbooks/*` | `docs/runbooks/*` | `git mv -r` |
| `docs-v3/compliance/*` | `docs/compliance/*` | `git mv -r` |
| (sau khi xong) `docs-v3/` rỗng | `rmdir docs-v3` | shell |

### C.2 Reports → docs/audits

| Source | Target |
|--------|--------|
| `reports/a11y-audit-20260421.md` | `docs/audits/2026-04-21-c9-a11y.md` |
| `reports/c9-feature-proposals-20260421.md` | `docs/audits/2026-04-21-c9-feature-proposals.md` |
| `reports/c9-full-ui-audit-20260421.md` | `docs/audits/2026-04-21-c9-ui-full.md` |
| `reports/c9-iter3-baseline-diff.md` | `docs/audits/2026-04-21-c9-iter3-diff.md` |
| `reports/c9-iter3-regression-20260421.md` | `docs/audits/2026-04-21-c9-iter3-regression.md` |
| `reports/c9-ui-bug-queue-20260421.md` | `docs/audits/2026-04-21-c9-bug-queue.md` |
| (sau xong) `reports/` rỗng | `git mv reports _archive/legacy/reports-folder/` |

### C.3 Re-home file Opus tạo hôm nay (từ archive)

| Source (đang trong `_archive/legacy/erp_code_rules-2026-04-26/`) | Target |
|------|--------|
| `AUDIT_TECH_STACK_ERP_CODE.md` | `docs/templates/audit-tech-stack-prompt.md` |
| `GAP_ANALYSIS_AND_FIX_PLAN.md` | `docs/plans/2026-04-26-gap-analysis-vs-claude-md.md` |
| `REVIEW-124-TP-IMPORT.md` | `docs/data-reviews/2026-04-26-124-tp-import/README.md` |
| `REVIEW-EXCEL-17-04-INDEX.md` | `docs/data-reviews/2026-04-26-excel-17-04-products/README.md` |
| `excel-17-04-by-brand/*` (14 file) | `docs/data-reviews/2026-04-26-excel-17-04-products/by-brand/` |
| `CLAUDE.md` (rev em sửa Drizzle) | **KEEP in archive** (lịch sử) |
| `README.md` (rev em sửa SKILL kế thừa) | **KEEP in archive** |

→ Tạo 4 folder mới: `docs/templates/`, `docs/plans/`, `docs/data-reviews/`, `docs/audits/`

### C.4 Archive cleanup

| Source | Target |
|--------|--------|
| `.claude.bak/` | `_archive/dotclaude-runtime-pre-reorg-2026-04-26/` |
| `orchestrator-ceo/TASK_LOG.md.bak` | `_archive/task-log-bak-2026-04-21/TASK_LOG.md` |
| `wiki/` (root, rỗng) | `_archive/empty-wiki-rootfolder-2026-04-26/` (chỉ shell + README ghi context) |
| 5 prompt + audit files (sau reorg xong) | `_archive/reorg-2026-04-26/` |

### C.5 Files cần Letri quyết

| File | Câu hỏi |
|------|---------|
| `TASK_LOG.md` (root, 48 KB) | Archive vào `_archive/task-log-root-2026-04-26/` HAY merge vào `orchestrator-ceo/TASK_LOG.md`? |
| `apps/` v3 vs `claude/pos-system/apps/` thật | (a) Giữ apps/ root làm doc-only (5 CLAUDE.md), code ở claude/pos-system/. (b) Symlink. (c) Move 5 CLAUDE.md vào claude/pos-system/apps/ thật |
| `scripts/platform/` root | Move sang `orchestrator-ceo/scripts/platform/` HAY giữ riêng? |
| `orchestrator-ceo/SKILL.md` (ceo-orchestrator) | Move vào `.claude/skills/ceo-orchestrator/SKILL.md` (theo chuẩn v3) HAY giữ ở orchestrator-ceo/? |

---

## D. COMMIT PLAN ĐỀ XUẤT (cho Step 3 EXECUTE)

| # | Commit message | Files affected |
|---|---------------|----------------|
| 1 | `chore(reorg): merge docs-v3/ into docs/` | 16 files moved (adr+runbook+compliance+architecture-overview) |
| 2 | `chore(reorg): create docs/{audits,plans,data-reviews,templates}/` | mkdir + .gitkeep |
| 3 | `chore(reorg): move reports/ → docs/audits/` | 6 files renamed |
| 4 | `chore(reorg): re-home today's work files from archive` | 6 files (GAP, REVIEWS, templates) move OUT of archive INTO docs/ |
| 5 | `chore(reorg): archive .bak files + empty wiki/ folder` | move to _archive/ |
| 6 | `chore(reorg): rename README-v3.md → README.md` | 1 file rename |
| 7 | `chore(reorg): archive completed reorg prompts` | 4 prompt files → _archive/reorg-2026-04-26/ |

---

## ⏸ DỪNG — Câu hỏi cho Letri

Em đã làm AUDIT only, KHÔNG sửa file nào. Trước khi qua Step 3 EXECUTE, Letri quyết 4 điểm trong **C.5**:

1. **TASK_LOG root vs orchestrator-ceo** — archive root hay merge?
2. **apps/ v3 vs claude/pos-system/apps/** — phương án a/b/c?
3. **scripts/platform/ root** — move hay giữ riêng?
4. **orchestrator-ceo/SKILL.md** — move vào .claude/skills/ hay giữ?

Sau khi Letri trả lời 4 câu trên, em chạy Step 3 EXECUTE theo commit plan D ở trên.
