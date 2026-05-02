---
date: 2026-05-02
who: Opus CEO ERP orchestrator session 2/5/2026
severity: medium
type: audit
scope: file-organization
status: read-only-audit (chưa migrate, đợi Letri duyệt Wave 2 sau pilot HCM 11/5)
---

# Audit MD files đặt sai chỗ — bulk fix Wave 2

## Bối cảnh

Letri 2/5/2026 sau khi Opus CEO ERP vi phạm IA 3 lần trong 1 ngày yêu cầu rà toàn bộ project xem CEO khác có file nào đặt sai chỗ tương tự, để Wave 2 (sau pilot HCM 11/5) migrate gọn 1 lần, tránh broken references trong giai đoạn pilot critical.

**Quy chiếu:** `INFORMATION-ARCHITECTURE.md` Section A→H + memory `feedback_check_ia_before_creating_md.md` (rule 15).

## Tổng quan vi phạm

Scan toàn bộ `*.md` trong project (loại trừ `node_modules/`, `.git/`, `_archive/`, worktrees) — phát hiện **23 file đặt sai chỗ** chia 4 nhóm:

| Nhóm | Số file | Mức độ |
|------|---------|--------|
| A. `wiki/UPPER-CASE-*.md` design specs đáng lẽ ở `docs/architecture/` | 12 | 🔴 Cao — vi phạm rule "wiki = info công ty/recipe, KHÔNG kỹ thuật" |
| B. `docs/plans/UPPER_*.md` thiếu date prefix lowercase | 2 | 🟠 Trung — vi phạm naming `YYYY-MM-DD-<topic>.md` |
| C. `POS-FNB-V4/docs/UPPER-*.md` UPPERCASE thay vì kebab | 7 | 🟡 Thấp — subapp riêng, cân nhắc convention V4 |
| D. `orchestrator-ceo/ceos/*.md` ở root (lẫn UPPERCASE prefix) | 2 | 🟡 Thấp — KICKOFF / CONTEXT-PACK đặc biệt, có thể OK |

Tổng cộng cần xem xét **23 file**. Em đề xuất plan migrate 17 file (nhóm A+B+C7), giữ nguyên 6 file (file index README + file đặc biệt).

---

## A. `orchestrator-ceo/wiki/UPPER-CASE-*.md` (12 file) → `docs/architecture/`

### Vi phạm

IA Section C định nghĩa rõ:

> Wiki doanh nghiệp | `orchestrator-ceo/wiki/<context>/<topic>.md` | snake_case | **Info công ty, recipe, ecosystem**

12 file dưới đây là **design spec / UI rules / work history kỹ thuật**, KHÔNG phải info công ty → đặt sai folder + sai naming.

### Danh sách + path đề xuất

| File hiện tại | Loại | Path đề xuất |
|---------------|------|--------------|
| `wiki/DESIGN-SPEC-DIALOG-SYSTEM-v1.md` | Design spec UI | `docs/architecture/dialog-system-v1.md` |
| `wiki/DESIGN-SPEC-HEADER-CONTEXT-v1.md` | Design spec UI | `docs/architecture/header-context-v1.md` |
| `wiki/DESIGN-SPEC-KB-CATEGORIES-v1.md` | Design spec UI | `docs/architecture/kb-categories-v1.md` |
| `wiki/DESIGN-SPEC-PASSION-LINK-v2.md` | Design spec UI | `docs/architecture/passion-link-v2.md` |
| `wiki/DESIGN-SPEC-USERS-FORM-FULL-v1.md` | Design spec UI | `docs/architecture/users-form-full-v1.md` |
| `wiki/DESIGN-TOKENS-PROPOSAL.md` | Design tokens proposal | `docs/architecture/design-tokens-proposal.md` |
| `wiki/ERP-UI-DESIGN-EXTENSIONS.md` | UI design extensions | `docs/architecture/erp-ui-design-extensions.md` |
| `wiki/SPEC-WORKFLOW-APPROVAL-ECOSYSTEM.md` | Workflow architecture | `docs/architecture/workflow-approval-ecosystem.md` |
| `wiki/UI-BASE-DESIGN-SYSTEM.md` | Design system base | `docs/architecture/ui-base-design-system.md` |
| `wiki/UI-MOBILE-RULES.md` | UI rules → đáng lẽ rule | `.claude/rules/05-frontend.md` (merge content vào) HOẶC `docs/architecture/ui-mobile-rules.md` |
| `wiki/WORK-HISTORY-APPEND-UI-REGRESSION.md` | Work history → archive | `_archive/work-history/2026-XX-ui-regression-append.md` |
| `wiki/WORK-HISTORY-pre-9CEO.md` | Work history → archive | `_archive/work-history/pre-9ceo.md` |

### Cách migrate (Wave 2)

```bash
# Mỗi file:
git mv orchestrator-ceo/wiki/<OLD-NAME>.md docs/architecture/<new-name>.md

# Grep refs cũ trước khi migrate:
grep -rln "wiki/DESIGN-SPEC-DIALOG-SYSTEM-v1" /Users/letri/Projects/erp-project --include="*.md" | head

# Update refs trong file (sed -i):
grep -rln "wiki/DESIGN-SPEC-DIALOG-SYSTEM-v1" /Users/letri/Projects/erp-project --include="*.md" | xargs sed -i.bak 's|wiki/DESIGN-SPEC-DIALOG-SYSTEM-v1|architecture/dialog-system-v1|g'
```

⚠️ Risk: nếu file có ref bằng absolute path hoặc tool tự generate, có thể miss. Cần verify từng file sau migrate.

---

## B. `docs/plans/UPPER_*.md` (2 file) → date prefix lowercase kebab

### Vi phạm

IA Section B: `docs/plans/YYYY-MM-DD-<topic>.md` lowercase kebab.

### Danh sách + path đề xuất

| File hiện tại | Đặt từ ngày | Path đề xuất |
|---------------|-------------|--------------|
| `docs/plans/MENU-FUNCTIONALITY-MATRIX.md` | (Letri verify ngày tạo qua `git log --diff-filter=A`) | `docs/plans/<YYYY-MM-DD>-menu-functionality-matrix.md` |
| `docs/plans/MIGRATION_REGISTRY.md` | (verify ngày tạo) | `docs/plans/<YYYY-MM-DD>-migration-registry.md` |

⚠️ `MIGRATION_REGISTRY.md` là **bảng đăng ký migration number** cho tất cả CEO coordinate (theo memory rule 54). File này append-only, có thể giữ singular `MIGRATION_REGISTRY.md` cho dễ tìm — Letri quyết.

### Cách migrate

```bash
DATE_CREATED=$(git log --diff-filter=A --format=%cs -- docs/plans/MENU-FUNCTIONALITY-MATRIX.md | tail -1)
git mv docs/plans/MENU-FUNCTIONALITY-MATRIX.md "docs/plans/${DATE_CREATED}-menu-functionality-matrix.md"
```

---

## C. `POS-FNB-V4/docs/UPPER-*.md` (7 file) — subapp convention

### Vi phạm

IA KHÔNG cover rõ `POS-FNB-V4/docs/` (subapp riêng, không phải root docs hệ thống). Tuy nhiên 7 file dùng UPPERCASE prefix lẫn lộn:

| File hiện tại | Loại | Đề xuất |
|---------------|------|---------|
| `POS-FNB-V4/docs/DESIGN-BRIEF.md` | Brief | Đổi → `POS-FNB-V4/docs/design-brief.md` |
| `POS-FNB-V4/docs/FEATURE-PARITY.md` | Parity matrix | `POS-FNB-V4/docs/feature-parity.md` |
| `POS-FNB-V4/docs/MASTER_PLAN_v4_REFERENCE.md` | Plan reference | `POS-FNB-V4/docs/master-plan-v4-reference.md` |
| `POS-FNB-V4/docs/ND141-DELTA.md` | Compliance NĐ 141 | Đổi → `POS-FNB-V4/docs/compliance/nd141-delta.md` (theo IA Section B) |
| `POS-FNB-V4/docs/PREFLIGHT.md` | Pre-deploy check | `POS-FNB-V4/docs/runbooks/preflight-check.md` |
| `POS-FNB-V4/docs/SCHEMA-EXTENSIONS.md` | Schema doc | `POS-FNB-V4/docs/schema-extensions.md` |
| `POS-FNB-V4/docs/TAX-PROJECTION-SPEC.md` | Spec tax | `POS-FNB-V4/docs/architecture/tax-projection-spec.md` |

⚠️ V4 là subapp có git repo riêng — cần coordinate với CEO POS-FNB-V4 trước khi migrate.

---

## D. `orchestrator-ceo/ceos/*.md` ở root (8 file) — đa số OK, 2 cân nhắc

| File | Loại | Đánh giá |
|------|------|----------|
| `ceos/CONTEXT-PACK.md` | Context pack chung | OK — file index chung cho 9 CEO |
| `ceos/CONTEXT-PACK-INVARIANT-RULES.md` | Rule bất biến | OK — rule chung, UPPERCASE OK theo IA pattern Mandate |
| `ceos/HANDOVER-PROTOCOL.md` | Protocol handover | OK — em vừa update |
| `ceos/KICKOFF-SPRINT-1.md` | Kickoff sprint | ⚠ Đáng lẽ `docs/plans/2026-XX-XX-kickoff-sprint-1.md` |
| `ceos/KICKOFF-SPRINT-2.md` | Kickoff sprint | ⚠ Đáng lẽ `docs/plans/2026-XX-XX-kickoff-sprint-2.md` |
| `ceos/PROMPT-KE-THUA-CEO-MOI.md` | Template prompt | OK — template chung |
| `ceos/README.md` | Index | OK |
| `ceos/c8-qa.md` | CEO file lẻ | ⚠ Đáng lẽ `ceos/c8-qa/STATUS-...md` (theo IA `ceos/c<n>-<role>/<TYPE>-<topic>-YYYYMMDD.md`) |

→ Migrate **3 file** (KICKOFF × 2 + c8-qa.md), giữ nguyên 5 file.

---

## 📋 Plan migrate Wave 2 (sau pilot HCM 11/5)

### Phase 1 — Coordinate (1 ngày)
- Email/ping mỗi CEO own files trên (C8 cho c8-qa.md, các CEO khác cho wiki/DESIGN-*)
- Confirm content còn dùng hay archive
- Verify `git log --diff-filter=A` lấy ngày tạo cho file thiếu date prefix

### Phase 2 — Migrate batch (2-3 giờ)
- Tạo branch riêng `chore/migrate-misplaced-md-2026-05` từ main
- Mỗi nhóm A/B/C/D — 1 commit riêng có grep refs trước
- Update INDEX, lessons-learned README, MEMORY.md cross-refs nếu cần
- Tag commit: `chore(docs): migrate <NN> file MD theo IA section <X>`

### Phase 3 — Verify (1 giờ)
- `grep -rln <old-path> /Users/letri/Projects/erp-project --include="*.md"` mỗi file → phải về 0
- Test dev build (Markdown rendering trong Wiki nếu có)
- PR review với Letri trước merge

### Phase 4 — Tạo hook tự động (defer)
`.claude/hooks/pre-commit/check-md-path.sh`:
- Đọc file MD đã staged
- Match folder hiện tại với pattern IA Section A-H
- Block commit nếu mismatch + cảnh báo path đúng

---

## 🚫 KHÔNG migrate ngay (đợi Wave 2 sau 11/5)

Lý do:
- Pilot HCM 6/5 critical, KHÔNG được phá broken refs trong giai đoạn này
- Migrate cần grep refs đầy đủ tránh mất link Wiki ERP / Obsidian
- Một số file CEO khác đang work — phải coordinate trước
- Hook tự động check chưa có → migrate xong vẫn có thể vi phạm lại

## ✅ Việc làm ngay (em + Letri)

1. ✅ **Em đã ghi rule lưu file vào MANDATE + HANDOVER-PROTOCOL** (commit `72214ac`) — CEO mới sẽ đọc trước khi tạo file
2. ✅ **Em đã có 2 lessons-learned** (07 IA naming + 08 branch naming) — tham chiếu công khai
3. ⏳ Letri broadcast TASK_LOG entry cho tất cả CEO C1-C11 đọc rule mới (em append entry sau khi anh OK)
4. ⏳ Tuần sau pilot — em hoặc CEO có thời gian execute migrate Wave 2

## Reference

- IA: `INFORMATION-ARCHITECTURE.md` Section A→H
- Memory rule 15: `feedback_check_ia_before_creating_md.md`
- Memory rule 16: `feedback_must_read_rules_skills_before_task.md`
- Lesson 28/4: `docs/lessons-learned/architecture/2026-04-26-05-flat-folder-not-scalable.md`
- Lesson 02/5 (em): `docs/lessons-learned/architecture/2026-05-02-07-md-files-violated-ia-naming.md`
- Lesson 02/5 (em): `docs/lessons-learned/architecture/2026-05-02-08-wrong-branch-naming-mixed-scope.md`
- Rule 07 git-workflow: `.claude/rules/07-git-workflow.md`
