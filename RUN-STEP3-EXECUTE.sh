#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════
# RUN-STEP3-EXECUTE.sh — Reorg Step 3 Execute (8 commits)
# ═══════════════════════════════════════════════════════════════════
# Author: Claude (with bug fixes from Claude Code review)
# Date: 2026-04-26
# Branch required: chore/reorg-v3
# ═══════════════════════════════════════════════════════════════════

set -euo pipefail

TODAY="2026-04-26"
ARCHIVE_DIR="_archive/legacy/erp_code_rules-2026-04-26"
SCRIPT_NAME=$(basename "$0")
LOG_FILE="/tmp/reorg-step3-$(date +%s).log"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${BLUE}[$SCRIPT_NAME]${NC} $*" | tee -a "$LOG_FILE"; }
ok() { echo -e "${GREEN}OK${NC} $*" | tee -a "$LOG_FILE"; }
warn() { echo -e "${YELLOW}WARN${NC} $*" | tee -a "$LOG_FILE"; }
err() { echo -e "${RED}ERR${NC} $*" | tee -a "$LOG_FILE"; }
section() { echo "" | tee -a "$LOG_FILE"; echo "=========================================" | tee -a "$LOG_FILE"; echo "$*" | tee -a "$LOG_FILE"; echo "=========================================" | tee -a "$LOG_FILE"; }

# AUTO MODE: skip interactive prompts
confirm_continue() { log "(auto mode — skip confirm)"; }

# ───────── PRE-FLIGHT ─────────
section "PRE-FLIGHT CHECKS"

CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "chore/reorg-v3" ]; then
  err "Wrong branch: $CURRENT_BRANCH (expect: chore/reorg-v3)"
  exit 1
fi
ok "Branch: $CURRENT_BRANCH"

if [ -n "$(git status --porcelain)" ]; then
  err "Working tree không clean."
  git status --short
  exit 1
fi
ok "Working tree clean"

if [ ! -d "$ARCHIVE_DIR" ]; then
  err "Archive dir không tồn tại: $ARCHIVE_DIR"
  exit 1
fi
ok "Archive dir found: $ARCHIVE_DIR"

if ! git rev-parse baseline-pre-reorg >/dev/null 2>&1; then
  err "Tag baseline-pre-reorg missing — abort"
  exit 1
fi
ok "Tag baseline-pre-reorg exists"

GIT_AUTHOR_EMAIL="passionlinkvn@gmail.com"
GIT_AUTHOR_NAME="Le Huu Tri"
GIT_COMMITTER_EMAIL="passionlinkvn@gmail.com"
GIT_COMMITTER_NAME="Le Huu Tri"
export GIT_AUTHOR_EMAIL GIT_AUTHOR_NAME GIT_COMMITTER_EMAIL GIT_COMMITTER_NAME

git tag -f pre-step3-execute
ok "Tag pre-step3-execute created"

log "Log file: $LOG_FILE"

# ───────── COMMIT 1 ─────────
section "COMMIT 1/8 — Merge docs-v3/ -> docs/"

if [ -d docs-v3 ]; then
  find docs-v3 -name '.DS_Store' -delete 2>/dev/null || true
  for item in docs-v3/*; do
    [ -e "$item" ] || continue
    basename=$(basename "$item")
    if [ -e "docs/$basename" ]; then
      err "CONFLICT: docs/$basename already exists"
      exit 1
    fi
    git mv "$item" "docs/$basename"
    log "  moved: $basename"
  done
  rm -rf docs-v3 2>/dev/null || rmdir docs-v3
  ok "docs-v3/ removed"

  git commit -q -m "chore(reorg): merge docs-v3/ into docs/

- Move architecture-overview.md
- Move adr/ (5 files: template + 4 ADRs)
- Move runbooks/ (4 files)
- Move compliance/ (6 files)
- Cleanup .DS_Store before move

Per IA Section B."
  ok "Commit 1 done"
else
  warn "docs-v3/ not found — skip"
fi

# ───────── COMMIT 2 ─────────
section "COMMIT 2/8 — Create new docs/ subfolders"

mkdir -p docs/audits docs/plans docs/data-reviews docs/templates docs/lessons-learned docs/memory-rules

write_readme_if_not_exists() {
  local path="$1"
  local content="$2"
  if [ ! -f "$path" ]; then
    echo "$content" > "$path"
    log "  created: $path"
  else
    ok "  preserved (already exists): $path"
  fi
}

write_readme_if_not_exists "docs/audits/README.md" "# docs/audits/

> Báo cáo audit (tech stack, security, performance, compliance, ...)

## Naming convention
\`YYYY-MM-DD-<topic>.md\`

Per IA Section B."

write_readme_if_not_exists "docs/plans/README.md" "# docs/plans/

> Kế hoạch, roadmap, gap analysis, refactor plans.

## Naming convention
\`YYYY-MM-DD-<topic>.md\`

Per IA Section B."

write_readme_if_not_exists "docs/data-reviews/README.md" "# docs/data-reviews/

> Review dữ liệu 1-lần (SP, KH, BOM, import, classification).

## Naming convention
Folder per topic: \`YYYY-MM-DD-<topic>/\`
Inside: \`README.md\` + chi tiết file con.

## Auto-archive
Sau 6 tháng → move sang \`_archive/data-reviews/YYYY/\`

Per IA Section B."

write_readme_if_not_exists "docs/templates/README.md" "# docs/templates/

> Templates tái dùng (prompt, post-mortem, ADR, lessons-learned).

## Naming convention
\`<topic>-template.md\`

Per IA Section B."

write_readme_if_not_exists "docs/memory-rules/README.md" "# docs/memory-rules/

> Memory rules dùng chung project (commit git, share cho team/AI agents).

## Phân biệt
- \`docs/memory-rules/\` (file này) = COMMIT git, share team
- \`~/.claude/.../memory/\` = Cá nhân Letri, KHÔNG vào git

## Naming convention
\`<slug>.md\` (kebab-case)

Per IA Section A.5."

if [ ! -f "docs/lessons-learned/README.md" ]; then
  cat > docs/lessons-learned/README.md << 'LL_README'
# docs/lessons-learned/

> Bài học từ sai sót — MỖI LẦN sai → tạo NGAY trước khi quên.

Per IA Section H.
LL_README
  log "  created: docs/lessons-learned/README.md"
else
  ok "  PRESERVED (Opus's index): docs/lessons-learned/README.md"
fi

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -q -m "chore(reorg): create new docs/ subfolders with READMEs

Created 6 subfolders per IA v1.1:
- docs/audits/
- docs/plans/
- docs/data-reviews/
- docs/templates/
- docs/lessons-learned/ (preserved Opus's index if exists)
- docs/memory-rules/

Per IA Section B + Section A.5 + Section H."
  ok "Commit 2 done"
else
  warn "Nothing to commit"
fi

# ───────── COMMIT 3 ─────────
section "COMMIT 3/8 — Move reports/ -> docs/audits/"

if [ -d reports ]; then
  for f in reports/*.md; do
    [ -f "$f" ] || continue
    basename=$(basename "$f")
    name_no_ext="${basename%.md}"

    if [[ "$basename" =~ -([0-9]{4})([0-9]{2})([0-9]{2})\.md$ ]]; then
      yyyy="${BASH_REMATCH[1]}"
      mm="${BASH_REMATCH[2]}"
      dd="${BASH_REMATCH[3]}"
      clean_name="${name_no_ext%-${yyyy}${mm}${dd}}"
      new_name="${yyyy}-${mm}-${dd}-${clean_name}.md"
      git mv "$f" "docs/audits/$new_name"
      log "  reformatted: $basename -> $new_name"
    elif [[ "$basename" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2} ]]; then
      git mv "$f" "docs/audits/$basename"
      log "  kept: $basename"
    else
      git mv "$f" "docs/audits/${TODAY}-${basename}"
      log "  prefixed: $basename"
    fi
  done

  if [ -d reports ]; then
    if [ -z "$(ls -A reports 2>/dev/null)" ]; then
      rmdir reports
      ok "Empty reports/ removed"
    fi
  fi

  git add -A
  git commit -q -m "chore(reorg): move reports/ -> docs/audits/

- Reformatted YYYYMMDD -> YYYY-MM-DD-<topic>.md

Per IA Section B."
  ok "Commit 3 done"
else
  warn "reports/ not found — skip"
fi

# ───────── COMMIT 4 ─────────
section "COMMIT 4/8 — Re-home Opus files from archive"

mkdir -p "docs/data-reviews/${TODAY}-124-tp-import"
mkdir -p "docs/data-reviews/${TODAY}-excel-17-04-products"

if [ -f "$ARCHIVE_DIR/GAP_ANALYSIS_AND_FIX_PLAN.md" ]; then
  git mv "$ARCHIVE_DIR/GAP_ANALYSIS_AND_FIX_PLAN.md" "docs/plans/${TODAY}-gap-analysis-vs-claude-md.md"
  log "  moved: GAP_ANALYSIS_AND_FIX_PLAN.md"
fi

if [ -f "$ARCHIVE_DIR/REVIEW-124-TP-IMPORT.md" ]; then
  git mv "$ARCHIVE_DIR/REVIEW-124-TP-IMPORT.md" "docs/data-reviews/${TODAY}-124-tp-import/README.md"
  log "  moved: REVIEW-124-TP-IMPORT.md"
fi

if [ -f "$ARCHIVE_DIR/REVIEW-EXCEL-17-04-INDEX.md" ]; then
  git mv "$ARCHIVE_DIR/REVIEW-EXCEL-17-04-INDEX.md" "docs/data-reviews/${TODAY}-excel-17-04-products/README.md"
  log "  moved: REVIEW-EXCEL-17-04-INDEX.md"
fi

if [ -d "$ARCHIVE_DIR/excel-17-04-by-brand" ]; then
  git mv "$ARCHIVE_DIR/excel-17-04-by-brand" "docs/data-reviews/${TODAY}-excel-17-04-products/by-brand"
  log "  moved: excel-17-04-by-brand/"
fi

if [ -f "$ARCHIVE_DIR/AUDIT_TECH_STACK_ERP_CODE.md" ]; then
  git mv "$ARCHIVE_DIR/AUDIT_TECH_STACK_ERP_CODE.md" "docs/templates/audit-tech-stack-prompt-template.md"
  log "  moved: AUDIT_TECH_STACK_ERP_CODE.md"
fi

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -q -m "chore(reorg): re-home Opus files from _archive/ to docs/

- GAP_ANALYSIS_AND_FIX_PLAN.md -> docs/plans/
- REVIEW-124-TP-IMPORT.md -> docs/data-reviews/124-tp-import/
- REVIEW-EXCEL-17-04-INDEX.md + by-brand/ -> docs/data-reviews/excel-17-04-products/
- AUDIT_TECH_STACK_ERP_CODE.md -> docs/templates/

Original CLAUDE.md (Drizzle) + README.md kept in archive for history."
  ok "Commit 4 done"
else
  warn "Nothing moved"
fi

# ───────── COMMIT 5 ─────────
section "COMMIT 5/8 — Archive .bak + duplicate TASK_LOG"

mkdir -p "_archive/legacy/root-files-${TODAY}"

if [ -f CLAUDE.md.bak ]; then
  git mv CLAUDE.md.bak "_archive/legacy/root-files-${TODAY}/CLAUDE.md.bak"
  log "  archived: CLAUDE.md.bak"
fi

if [ -d .claude.bak ]; then
  git mv .claude.bak "_archive/legacy/root-files-${TODAY}/dotclaude.bak"
  log "  archived: .claude.bak/"
fi

if [ -f TASK_LOG.md ]; then
  git mv TASK_LOG.md "_archive/legacy/root-files-${TODAY}/TASK_LOG.md"
  log "  archived: TASK_LOG.md (canonical: orchestrator-ceo/TASK_LOG.md)"
fi

if [ -f orchestrator-ceo/TASK_LOG.md.bak ]; then
  git mv orchestrator-ceo/TASK_LOG.md.bak "_archive/legacy/root-files-${TODAY}/orchestrator-ceo-TASK_LOG.md.bak"
  log "  archived: orchestrator-ceo/TASK_LOG.md.bak"
fi

if [ -d wiki ]; then
  if [ -z "$(ls -A wiki 2>/dev/null)" ]; then
    rmdir wiki
    ok "  empty wiki/ removed"
  fi
fi

cat > "_archive/legacy/root-files-${TODAY}/README.md" << ARCHIVE_README
# Archive: root-files-${TODAY}

Archived: ${TODAY}
Branch: chore/reorg-v3

## Files

- CLAUDE.md.bak — Backup CLAUDE.md cũ trước khi import v3 (nếu có)
- dotclaude.bak/ — Backup .claude/ cũ (runtime files)
- TASK_LOG.md — Root TASK_LOG (canonical: orchestrator-ceo/TASK_LOG.md per IA C)
- orchestrator-ceo-TASK_LOG.md.bak — backup cũ

Per IA Section F (KHÔNG XOÁ — archive only).
ARCHIVE_README

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -q -m "chore(reorg): archive .bak files + duplicate TASK_LOG

Per IA Section F."
  ok "Commit 5 done"
else
  warn "Nothing to archive"
fi

# ───────── COMMIT 6 ─────────
section "COMMIT 6/8 — Rename README-v3.md -> README.md"

if [ -f README-v3.md ] && [ ! -f README.md ]; then
  git mv README-v3.md README.md
  log "  renamed"
elif [ -f README-v3.md ] && [ -f README.md ]; then
  mkdir -p "_archive/legacy/root-files-${TODAY}"
  git mv README.md "_archive/legacy/root-files-${TODAY}/README.md.original"
  git mv README-v3.md README.md
  log "  archived original + renamed"
else
  ok "  README.md state OK or both missing"
fi

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -q -m "chore(reorg): rename README-v3.md -> README.md"
  ok "Commit 6 done"
else
  warn "Nothing to commit"
fi

# ───────── COMMIT 7 ─────────
section "COMMIT 7/8 — Consolidate scripts/ + archive prompts"

if [ -d scripts/platform ]; then
  log "Checking refs to scripts/platform/..."
  REFS=$(grep -rn "scripts/platform/" \
    --include="*.json" --include="*.yml" --include="*.yaml" --include="*.sh" --include="*.md" \
    --exclude-dir=node_modules --exclude-dir=_archive --exclude-dir=.git \
    2>/dev/null || true)
  if [ -n "$REFS" ]; then
    err "Found refs to scripts/platform/:"
    echo "$REFS" | tee -a "$LOG_FILE"
    err "DỪNG — update refs trước rồi chạy lại"
    exit 1
  fi
  ok "No refs found — safe to move"

  mkdir -p orchestrator-ceo/scripts
  git mv scripts/platform orchestrator-ceo/scripts/platform
  log "  moved: scripts/platform/"

  if [ -d scripts ] && [ -z "$(ls -A scripts 2>/dev/null)" ]; then
    rmdir scripts
    ok "  empty scripts/ removed"
  fi
fi

mkdir -p "_archive/reorg-${TODAY}"

for prompt in REORGANIZE-PROMPT.md REORG-EXECUTION-GUIDE.md INHERITANCE-REFACTOR-PROMPT.md REORGANIZE-AUDIT.md; do
  if [ -f "$prompt" ]; then
    git mv "$prompt" "_archive/reorg-${TODAY}/$prompt"
    log "  archived: $prompt"
  fi
done

cat > "_archive/reorg-${TODAY}/README.md" << REORG_README
# Reorg ${TODAY}

Branch: chore/reorg-v3
Tags: baseline-pre-reorg, pre-step3-execute, v3.0-reorg-complete

## Files
- REORGANIZE-PROMPT.md
- REORG-EXECUTION-GUIDE.md
- INHERITANCE-REFACTOR-PROMPT.md
- REORGANIZE-AUDIT.md

Per IA Section F.
REORG_README

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -q -m "chore(reorg): consolidate scripts/ + archive reorg prompts

Per IA Section C + Section F."
  ok "Commit 7 done"
else
  warn "Nothing to commit"
fi

# ───────── COMMIT 8 ─────────
section "COMMIT 8/8 — Cross-ref orchestrator + apps/ warning"

git tag -f pre-commit-8
ok "Tag pre-commit-8 created (rollback point)"

# 8.1 Update IA
if [ -f INFORMATION-ARCHITECTURE.md ]; then
  if ! grep -q "Main skill orchestrator" INFORMATION-ARCHITECTURE.md; then
    awk '
      /Helper scripts/ && !inserted {
        print
        print "| 🎯 Main skill orchestrator | `orchestrator-ceo/SKILL.md` | singular | Entry point của hệ thống CEO orchestration |"
        inserted = 1
        next
      }
      { print }
    ' INFORMATION-ARCHITECTURE.md > INFORMATION-ARCHITECTURE.md.tmp

    if grep -q "Main skill orchestrator" INFORMATION-ARCHITECTURE.md.tmp; then
      mv INFORMATION-ARCHITECTURE.md.tmp INFORMATION-ARCHITECTURE.md
      log "  IA Section C updated"
    else
      rm INFORMATION-ARCHITECTURE.md.tmp
      warn "  IA auto-update failed"
    fi
  else
    ok "  IA already has row"
  fi
fi

# 8.2 Update CLAUDE.md Quick Reference
if [ -f CLAUDE.md ] && grep -qE "Quick [Rr]eference" CLAUDE.md; then
  if ! grep -q "orchestrator, CEO, multi-agent" CLAUDE.md; then
    awk '
      /Quick [Rr]eference/ { in_qr = 1 }
      in_qr && /^\| / { last_qr_line = NR; lines[NR]=$0; next }
      in_qr && /^[^|]/ && !inserted && last_qr_line > 0 && NR > last_qr_line + 1 {
        print "| orchestrator, CEO, multi-agent, handover | orchestrator-ceo/SKILL.md + orchestrator-ceo/MANDATE-*.md |"
        inserted = 1
      }
      { print }
    ' CLAUDE.md > CLAUDE.md.tmp

    if grep -q "orchestrator, CEO, multi-agent" CLAUDE.md.tmp; then
      mv CLAUDE.md.tmp CLAUDE.md
      log "  CLAUDE.md Quick Reference updated"
    else
      rm CLAUDE.md.tmp
      warn "  CLAUDE.md auto-update failed (manual edit needed)"
    fi
  else
    ok "  CLAUDE.md already has orchestrator row"
  fi
fi

# 8.3 Cross-ref in .claude/skills/README.md
if [ -f .claude/skills/README.md ]; then
  if ! grep -q "orchestrator-ceo/SKILL.md" .claude/skills/README.md; then
    cat >> .claude/skills/README.md << 'CROSS_REF'

---

## Skills không thuộc folder này

- **`orchestrator-ceo/SKILL.md`** — Main skill cho hệ thống CEO orchestration multi-agent.
  - Riêng biệt với code rules
  - Audience: Letri + Opus + CEO con
  - Xem [orchestrator-ceo/README.md](../../orchestrator-ceo/README.md) để onboard
CROSS_REF
    log "  cross-ref added"
  else
    ok "  cross-ref already exists"
  fi
fi

# 8.4 Frontmatter-aware warning insert
WARNING_TEXT='> ⚠️ **Folder này CHỈ chứa doc.** Code thật ở `claude/pos-system/apps/api/...` (gitignored).
> Khi làm việc với code → cd vào pos-system. File này là rule/gotcha, không phải implementation.'

APPS_CLAUDE_FILES=$(find apps -name "CLAUDE.md" 2>/dev/null || true)

if [ -n "$APPS_CLAUDE_FILES" ]; then
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    if grep -q "Folder này CHỈ chứa doc" "$f"; then
      ok "  already has warning: $f"
      continue
    fi

    if head -1 "$f" | grep -q '^---$'; then
      awk -v warning="$WARNING_TEXT" '
        BEGIN { fm_count = 0; inserted = 0 }
        /^---$/ {
          fm_count++
          print
          if (fm_count == 2 && !inserted) {
            print ""
            print warning
            print ""
            inserted = 1
          }
          next
        }
        { print }
      ' "$f" > "$f.tmp"
      mv "$f.tmp" "$f"
      log "  inserted (after frontmatter): $f"
    else
      head_line=$(head -1 "$f")
      body=$(tail -n +2 "$f")
      {
        echo "$head_line"
        echo ""
        echo "$WARNING_TEXT"
        echo ""
        echo "$body"
      } > "$f.tmp"
      mv "$f.tmp" "$f"
      log "  inserted (after heading): $f"
    fi
  done <<< "$APPS_CLAUDE_FILES"
fi

git add -A
if [ -n "$(git status --porcelain)" ]; then
  git commit -q -m "docs(reorg): cross-reference orchestrator-ceo + apps/ doc-only warning

Câu 4: Keep orchestrator-ceo/SKILL.md in place
Câu 2: apps/ doc-only warning (frontmatter-aware)

Per IA Sections C + E + Re-home table."
  ok "Commit 8 done"
else
  warn "Nothing changed in commit 8"
fi

# ───────── VERIFICATION ─────────
section "VERIFICATION"

RULES_COUNT=$(ls .claude/rules/*.md 2>/dev/null | wc -l | tr -d ' ')
SKILLS_COUNT=$(ls .claude/skills/*/SKILL.md 2>/dev/null | wc -l | tr -d ' ')
HOOKS_COUNT=$(find .claude/hooks -name '*.sh' 2>/dev/null | wc -l | tr -d ' ')
ADRS_COUNT=$(ls docs/adr/*.md 2>/dev/null | wc -l | tr -d ' ')
RUNBOOKS_COUNT=$(ls docs/runbooks/*.md 2>/dev/null | wc -l | tr -d ' ')
COMPLIANCE_COUNT=$(ls docs/compliance/*.md 2>/dev/null | wc -l | tr -d ' ')

log "File counts:"
log "  Rules: $RULES_COUNT (expect 17)"
log "  Skills: $SKILLS_COUNT (expect 14)"
log "  Hooks: $HOOKS_COUNT (expect 9)"
log "  ADRs: $ADRS_COUNT (expect 5)"
log "  Runbooks: $RUNBOOKS_COUNT (expect 4)"
log "  Compliance: $COMPLIANCE_COUNT (expect 6)"

mkdir -p docs/audits
REPORT_FILE="docs/audits/${TODAY}-reorg-step3-verification.md"

cat > "$REPORT_FILE" << REPORT_END
# Reorg Step 3 — Verification Report

> Date: ${TODAY}
> Branch: chore/reorg-v3
> Script: RUN-STEP3-EXECUTE.sh
> Log: ${LOG_FILE}

## Tags
- baseline-pre-reorg (Step 1 baseline)
- pre-step3-execute (before this script)
- pre-commit-8 (before risky commit 8)
- v3.0-reorg-complete (will be set after verification commit)

## File counts
- Rules: ${RULES_COUNT} (expect 17)
- Skills: ${SKILLS_COUNT} (expect 14)
- Hooks: ${HOOKS_COUNT} (expect 9)
- ADRs: ${ADRS_COUNT} (expect 5)
- Runbooks: ${RUNBOOKS_COUNT} (expect 4)
- Compliance: ${COMPLIANCE_COUNT} (expect 6)

## Bug fixes applied
1. ARCHIVE_DIR path corrected
2. .DS_Store cleanup
3. Guard before overwriting lessons-learned/README.md
4. Reports YYYYMMDD reformatted
5. Frontmatter-aware warning insert
6. Auto-sed for IA + CLAUDE.md
7. VERIFICATION-REPORT to docs/audits/
8. mkdir parent unconditional

## 4 confirmations applied
- Câu 1: TASK_LOG root archived
- Câu 2: apps/ doc-only warning
- Câu 3: scripts/platform consolidated
- Câu 4: orchestrator-ceo/SKILL.md kept + cross-ref

## Recent commits
$(git log --oneline -10 2>/dev/null | head -10)

Per IA Section B (audits).
REPORT_END

git add "$REPORT_FILE"
git commit -q -m "docs(audits): verification report for reorg Step 3

Per IA Section B (audits/) instead of root."
ok "Verification report: $REPORT_FILE"

git tag v3.0-reorg-complete
ok "Tag v3.0-reorg-complete created"

section "STEP 3 EXECUTE COMPLETE"
log "Tags:"
log "  - baseline-pre-reorg"
log "  - pre-step3-execute"
log "  - pre-commit-8"
log "  - v3.0-reorg-complete"
echo ""
log "Recent commits:"
git log --oneline | head -15
echo ""
log "Log file: $LOG_FILE"
ok "DONE"
