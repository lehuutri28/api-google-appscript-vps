#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════
# RUN-PHASE1-CROSSLINKS.sh — Inheritance Refactor Phase 1 (SAFE)
# ═══════════════════════════════════════════════════════════════════
# CHỈ thêm cross-links, KHÔNG xóa nội dung. Fully reversible.
# ═══════════════════════════════════════════════════════════════════

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

LOG_FILE="/tmp/phase1-crosslinks-$(date +%s).log"
TODAY="2026-04-26"

log() { echo -e "${BLUE}[Phase1]${NC} $*" | tee -a "$LOG_FILE"; }
ok() { echo -e "${GREEN}OK${NC} $*" | tee -a "$LOG_FILE"; }
warn() { echo -e "${YELLOW}WARN${NC} $*" | tee -a "$LOG_FILE"; }
err() { echo -e "${RED}ERR${NC} $*" | tee -a "$LOG_FILE"; }
section() { echo "" | tee -a "$LOG_FILE"; echo "=========================================" | tee -a "$LOG_FILE"; echo "$*" | tee -a "$LOG_FILE"; echo "=========================================" | tee -a "$LOG_FILE"; }

add_link_if_missing() {
  local file="$1"
  local marker_text="$2"
  local link_to_add="$3"
  local label="$4"

  if [ ! -f "$file" ]; then
    warn "  File not found: $file (skip $label)"
    return 0
  fi

  if grep -qF "$link_to_add" "$file"; then
    ok "  already exists: $label"
    return 0
  fi

  if grep -qF "$marker_text" "$file"; then
    awk -v marker="$marker_text" -v link="$link_to_add" '
      { print }
      $0 ~ marker && !inserted {
        print ""
        print link
        inserted = 1
      }
    ' "$file" > "$file.tmp"
    mv "$file.tmp" "$file"
    ok "  added: $label"
  else
    warn "  marker not found in $file (skip $label)"
    warn "    marker was: $marker_text"
  fi
}

section "PRE-FLIGHT CHECKS"

CURRENT_BRANCH=$(git branch --show-current)
[ "$CURRENT_BRANCH" = "chore/reorg-v3" ] || { err "Wrong branch: $CURRENT_BRANCH"; exit 1; }
ok "Branch: $CURRENT_BRANCH"

[ -z "$(git status --porcelain)" ] || { err "Working tree not clean"; git status --short; exit 1; }
ok "Working tree clean"

[ -d ".claude/rules" ] || { err ".claude/rules/ not found"; exit 1; }
ok "Structure OK"

git tag -f pre-phase1-crosslinks
ok "Tag pre-phase1-crosslinks created"

export GIT_AUTHOR_EMAIL="passionlinkvn@gmail.com" GIT_AUTHOR_NAME="Le Huu Tri"
export GIT_COMMITTER_EMAIL="passionlinkvn@gmail.com" GIT_COMMITTER_NAME="Le Huu Tri"

log "Log file: $LOG_FILE"
log "Auto mode — proceeding"

section "GROUP A — rules 00-08"

add_link_if_missing \
  ".claude/rules/16-claude-behavior.md" \
  "Pre-code checklist" \
  "> 📎 **Cross-ref:** Chi tiết đầy đủ pre-code checklist xem [rules/00-supreme-principles.md](./00-supreme-principles.md#pre-code-checklist)" \
  "A1: rules/16 → rules/00 (pre-code checklist)"

add_link_if_missing \
  ".claude/rules/01-security.md" \
  "Pino redact" \
  "> 📎 **Cross-ref:** Pino redact list canonical (đầy đủ field) xem [rules/11-logging-observability.md](./11-logging-observability.md#pino-redact-list)" \
  "A4: rules/01 → rules/11 (Pino redact)"

add_link_if_missing \
  ".claude/skills/database-migration/SKILL.md" \
  "tenant_isolation" \
  "> 📎 **Cross-ref:** RLS policy + service_role bypass canonical xem [rules/02-multi-tenant.md](../../rules/02-multi-tenant.md#lớp-4-rls)" \
  "A6: skills/database-migration → rules/02 (RLS)"

add_link_if_missing \
  ".claude/skills/api-development/SKILL.md" \
  "Cursor pagination" \
  "> 📎 **Cross-ref:** Cursor pagination code đầy đủ (findMany +1 trick, hasMore, nextCursor) xem [rules/03-database-drizzle.md](../../rules/03-database-drizzle.md#cursor-pagination)" \
  "A8: skills/api-development → rules/03 (cursor pagination)"

add_link_if_missing \
  ".claude/rules/09-performance.md" \
  "Database performance" \
  "> 📎 **Cross-ref:** Chi tiết database performance (EXPLAIN ANALYZE, connection pool config, slow query log setup) xem [rules/03-database-drizzle.md](./03-database-drizzle.md#performance) — file này chỉ giữ summary." \
  "A11+A12+A13: rules/09 → rules/03 (database performance)"

section "GROUP B — rules 09-16"

add_link_if_missing \
  ".claude/skills/ai-agent-design/SKILL.md" \
  "human-in-the-loop" \
  "> 📎 **Cross-ref:** Pattern + schema human_review_tasks canonical xem [rules/13-ai-agents.md](../../rules/13-ai-agents.md#human-in-the-loop)" \
  "B6: skills/ai-agent-design → rules/13 (HITL)"

add_link_if_missing \
  ".claude/rules/15-compliance-vn.md" \
  "TT 99" \
  "> 📎 **Cross-ref:** Bảng retention chi tiết theo từng loại chứng từ + implementation xem [skills/accounting-tt99/SKILL.md](../skills/accounting-tt99/SKILL.md#retention)" \
  "B9: rules/15 → skills/accounting-tt99 (retention)"

add_link_if_missing \
  ".claude/skills/code-review/SKILL.md" \
  "Compliance" \
  "> 📎 **Cross-ref:** Compliance checklist đầy đủ (PII encrypt, TT99, NĐ70, audit retention 10 năm) xem [rules/15-compliance-vn.md](../../rules/15-compliance-vn.md#checklist)" \
  "B11: skills/code-review → rules/15 (compliance)"

section "GROUP C — skills"

add_link_if_missing \
  ".claude/rules/05-frontend.md" \
  "Loading" \
  "> 📎 **Cross-ref:** Code đầy đủ 3-state pattern (Loading/Error/Empty) xem [skills/frontend-component/SKILL.md](../skills/frontend-component/SKILL.md#3-state-pattern)" \
  "C2: rules/05 → skills/frontend-component (3-state)"

add_link_if_missing \
  ".claude/rules/05-frontend.md" \
  "Optimistic" \
  "> 📎 **Cross-ref:** Code đầy đủ Optimistic updates pattern xem [skills/frontend-component/SKILL.md](../skills/frontend-component/SKILL.md#optimistic-updates)" \
  "C3: rules/05 → skills/frontend-component (optimistic)"

add_link_if_missing \
  ".claude/rules/01-security.md" \
  "Security checklist" \
  "> 📎 **Cross-ref:** PR reviewer checklist mở rộng từ rule này xem [skills/code-review/SKILL.md](../skills/code-review/SKILL.md#security-checklist)" \
  "C4: rules/01 ↔ skills/code-review (security checklist)"

add_link_if_missing \
  ".claude/skills/code-review/SKILL.md" \
  "Security checklist" \
  "> 📎 **Cross-ref:** Implementation rules + code mẫu canonical xem [rules/01-security.md](../../rules/01-security.md#security-checklist)" \
  "C4: skills/code-review ↔ rules/01"

add_link_if_missing \
  ".claude/rules/06-testing.md" \
  "Test security" \
  "> 📎 **Cross-ref:** Implementation đầy đủ test security (cross-tenant 404, SQL injection 422, rate limit 429) xem [skills/testing-strategy/SKILL.md](../skills/testing-strategy/SKILL.md#security-tests)" \
  "C5: rules/06 → skills/testing-strategy (security tests)"

add_link_if_missing \
  ".claude/rules/06-testing.md" \
  "AAA pattern" \
  "> 📎 **Cross-ref:** Code đầy đủ AAA pattern + naming convention chi tiết xem [skills/testing-strategy/SKILL.md](../skills/testing-strategy/SKILL.md#aaa-pattern)" \
  "C6: rules/06 → skills/testing-strategy (AAA)"

add_link_if_missing \
  ".claude/skills/frontend-component/SKILL.md" \
  "Accessibility" \
  "> 📎 **Cross-ref:** Accessibility checklist WCAG canonical xem [rules/05-frontend.md](../../rules/05-frontend.md#accessibility)" \
  "C7: skills/frontend-component → rules/05 (a11y)"

add_link_if_missing \
  ".claude/rules/16-claude-behavior.md" \
  "review PR" \
  "> 📎 **Cross-ref:** Full 90+ checklist review PR xem [skills/code-review/SKILL.md](../skills/code-review/SKILL.md)" \
  "rules/16 → skills/code-review (review checklist)"

section "COMMIT"

git add -A

if [ -n "$(git status --porcelain)" ]; then
  git commit -q -m "refactor(.claude): Phase 1 cross-links (SAFE — no content removed)

Per duplication audit 2026-04-26.

Added 14+ cross-links between rules ↔ skills:
- rules/16 → rules/00 (pre-code checklist)
- rules/01 → rules/11 (Pino redact list)
- skills/database-migration → rules/02 (RLS policy)
- skills/api-development → rules/03 (cursor pagination)
- rules/09 → rules/03 (database performance)
- skills/ai-agent-design → rules/13 (human-in-the-loop)
- rules/15 → skills/accounting-tt99 (retention table)
- skills/code-review → rules/15 (compliance checklist)
- rules/05 → skills/frontend-component (3-state, optimistic)
- skills/frontend-component → rules/05 (a11y)
- rules/01 ↔ skills/code-review (security 2-way)
- rules/06 → skills/testing-strategy (security tests, AAA)
- rules/16 → skills/code-review (full PR checklist)

NO content removed. All cross-links idempotent.
Reversible via: git reset --hard pre-phase1-crosslinks

Per IA Section A + B + cross-reference principle."
  ok "Commit done"
else
  warn "Nothing to commit (all links may already exist)"
fi

section "VERIFICATION"

CROSS_REF_COUNT=$(grep -c "Cross-ref:" .claude/rules/*.md .claude/skills/*/SKILL.md 2>/dev/null | awk -F: '{sum+=$2} END {print sum}')
log "Total cross-refs in repo: $CROSS_REF_COUNT"

mkdir -p docs/audits
REPORT="docs/audits/${TODAY}-phase1-crosslinks-verification.md"

cat > "$REPORT" << REPORT_END
# Phase 1 Cross-links — Verification Report

> Date: ${TODAY}
> Branch: chore/reorg-v3
> Tag rollback: pre-phase1-crosslinks
> Script: RUN-PHASE1-CROSSLINKS.sh
> Log: ${LOG_FILE}

## What was done
Added cross-references (Cross-ref markers) between rules and skills.
**No content was removed.** All changes are reversible.

## Cross-links added
Total: $CROSS_REF_COUNT references in repo

## Recent commits
\`\`\`
$(git log --oneline -5)
\`\`\`

## Rollback
\`\`\`bash
git reset --hard pre-phase1-crosslinks
\`\`\`

## Next steps
1. Letri review cross-link quality
2. Use repo for 1-2 weeks
3. Decide later: Phase 2 (actual content removal)?

Per IA Section B (audits).
REPORT_END

git add "$REPORT"
git commit -q -m "docs(audits): Phase 1 cross-links verification report"
ok "Report: $REPORT"

git tag -f v3.1-phase1-complete
ok "Tag v3.1-phase1-complete"

section "PHASE 1 COMPLETE"
log "Cross-refs added: $CROSS_REF_COUNT"
log "Recent commits:"
git log --oneline -5
log "Rollback: git reset --hard pre-phase1-crosslinks"
ok "DONE"
