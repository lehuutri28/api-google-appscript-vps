#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════
# RUN-MINIMAL-FIXES.sh — PA Tối thiểu trước khi code (32 phút)
# ═══════════════════════════════════════════════════════════════════
set -euo pipefail

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; BLUE='\033[0;34m'; NC='\033[0m'
ok() { echo -e "${GREEN}OK${NC} $*"; }
warn() { echo -e "${YELLOW}WARN${NC} $*"; }
err() { echo -e "${RED}ERR${NC} $*"; }
log() { echo -e "${BLUE}[fix]${NC} $*"; }
section() { echo ""; echo "==========================================="; echo "$*"; echo "==========================================="; }

PROJECT_DIR="${1:-/Users/letri/Projects/erp-project}"
cd "$PROJECT_DIR"

export GIT_AUTHOR_EMAIL="passionlinkvn@gmail.com" GIT_AUTHOR_NAME="Le Huu Tri"
export GIT_COMMITTER_EMAIL="passionlinkvn@gmail.com" GIT_COMMITTER_NAME="Le Huu Tri"

BRANCH=$(git branch --show-current)
[ "$BRANCH" = "chore/reorg-v3" ] || { err "Wrong branch: $BRANCH"; exit 1; }
[ -z "$(git status --porcelain)" ] || { err "Working tree not clean"; git status --short; exit 1; }

git tag -f pre-minimal-fixes
ok "Tag pre-minimal-fixes (rollback point)"

# ═══════════════════════════════════════════════════════════════════
# FIX 1: Git hooks tự chạy
# ═══════════════════════════════════════════════════════════════════
section "FIX 1/4 — Git hooks tự chạy"

cat > .claude/hooks/pre-commit/run-all.sh << 'WRAPPER_END'
#!/usr/bin/env bash
# Wrapper chạy tuần tự tất cả pre-commit hooks
set -euo pipefail
HOOKS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GREEN='\033[0;32m'; RED='\033[0;31m'; NC='\033[0m'

echo "Running pre-commit hooks..."
for hook in "$HOOKS_DIR"/[0-9]*.sh; do
  [ -f "$hook" ] || continue
  hook_name=$(basename "$hook")
  echo ""
  echo "  > $hook_name"
  if bash "$hook"; then
    echo -e "    ${GREEN}pass${NC}"
  else
    echo -e "    ${RED}FAIL${NC}"
    echo ""
    echo -e "${RED}Pre-commit failed at: $hook_name${NC}"
    echo "Bypass tạm: git commit --no-verify (KHÔNG khuyến khích)"
    exit 1
  fi
done
echo ""
echo -e "${GREEN}All pre-commit hooks passed${NC}"
WRAPPER_END

chmod +x .claude/hooks/pre-commit/run-all.sh
ok "Created: .claude/hooks/pre-commit/run-all.sh"

if [ -e .git/hooks/pre-commit ] && [ ! -L .git/hooks/pre-commit ]; then
  mv .git/hooks/pre-commit ".git/hooks/pre-commit.backup-$(date +%s)"
  warn "Backup pre-commit cũ"
fi

rm -f .git/hooks/pre-commit
ln -s ../../.claude/hooks/pre-commit/run-all.sh .git/hooks/pre-commit

[ -L .git/hooks/pre-commit ] && [ -x .git/hooks/pre-commit ] || { err "Symlink broken"; exit 1; }
ok "Symlinked: .git/hooks/pre-commit -> run-all.sh"

mkdir -p scripts
cat > scripts/install-hooks.sh << 'INSTALL_END'
#!/usr/bin/env bash
# Setup git hooks sau khi clone fresh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
rm -f .git/hooks/pre-commit
ln -s ../../.claude/hooks/pre-commit/run-all.sh .git/hooks/pre-commit
echo "OK pre-commit hook linked"
INSTALL_END
chmod +x scripts/install-hooks.sh
ok "Created: scripts/install-hooks.sh"

# ═══════════════════════════════════════════════════════════════════
# FIX 2: Memory rules share team
# ═══════════════════════════════════════════════════════════════════
section "FIX 2/4 — Memory rules share team"

mkdir -p docs/memory-rules

cat > docs/memory-rules/no-delete-archive-only.md << 'MR1_END'
# Memory rule: KHÔNG xoá MD, luôn archive

> Severity: CRITICAL | Apply: Mọi session

## Rule
**KHÔNG `rm -rf` file MD bất kỳ.** Luôn `git mv` vào `_archive/<category>/<date>/`.

## Lý do
Sai sót quá khứ là tài sản. File "không cần thiết" hôm nay có thể là history quan trọng ngày mai (audit, compliance, lessons learned, decision rationale).

## Đúng cách
```bash
mkdir -p _archive/legacy/<topic>-$(date +%Y-%m-%d)
git mv FILE.bak _archive/legacy/root-files-2026-04-26/
cat > _archive/legacy/<topic>-$(date +%Y-%m-%d)/README.md << EOF
Archived: $(date +%Y-%m-%d)
Reason: [vì sao]
Replacement: [file mới]
EOF
```

## Exception
Chỉ xoá `_archive/` sau **7 năm** (Luật Kế toán retention) + DPO + Letri approve.

Per IA Section F.
MR1_END
ok "Created: docs/memory-rules/no-delete-archive-only.md"

cat > docs/memory-rules/lessons-learned-required.md << 'MR2_END'
# Memory rule: Mỗi sai sót -> tạo lessons-learned NGAY

> Severity: HIGH | Apply: worker, dev, AI sau khi commit fix

## Rule
**Mỗi lần phát hiện sai sót / bug / decision sai → tạo file lessons-learned NGAY.**

Path: `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<slug>.md`

## Khi nào cần
- Bug production
- Rollback / revert commit
- Worker overstepped scope
- Decision sai phải đổi
- User feedback "tưởng làm thế"
- Test failed mà không hiểu sao
- Code review reject với pattern

## Template
Xem IA Section H + memory `feedback_lessons_learned_required.md` (cá nhân Opus).

## Workflow
```
Phát hiện sai → fix code commit → NGAY tạo lessons-learned
  → update README index → nếu pattern lặp ≥3 lần → _PATTERNS.md
  → nếu auto được → tạo hook .claude/hooks/
```

Per IA Section H.
MR2_END
ok "Created: docs/memory-rules/lessons-learned-required.md"

cat > docs/memory-rules/think-about-scale-before-design.md << 'MR3_END'
# Memory rule: NGHĨ về scale trước khi design folder/file

> Severity: HIGH | Apply: trước mọi đề xuất cấu trúc

## Rule
TRƯỚC KHI đề xuất folder/file structure mới, BẮT BUỘC tự hỏi 3 câu:

1. **"1 năm sau bao nhiêu file?"** >20 → cần subfolder
2. **"Worker đọc tốn bao nhiêu token?"** Index >30 dòng = phí
3. **"Gấp 10 lần còn dùng được?"** Không → redesign NGAY, cấm "sau tính"

## Anti-pattern CẤM
- ❌ "1 folder cho đơn giản, sau tính"
- ❌ README index >30 dòng
- ❌ Naming random (untitled, new, note) — grep không ra

## Pattern đúng
- ✅ Subfolder theo dimension chính (domain/date/team)
- ✅ Date prefix YYYY-MM-DD
- ✅ README root chỉ link
- ✅ Pattern collection (>5 cùng domain) → `_PATTERNS-<domain>.md`

## Lesson tham chiếu
- `docs/lessons-learned/architecture/2026-04-26-05-flat-folder-not-scalable.md`

Letri quote 26/4: "ghi kỹ năng nghĩ này vào đi chứ mày làm ẩu vậy chết tao"
MR3_END
ok "Created: docs/memory-rules/think-about-scale-before-design.md"

cat > docs/memory-rules/README.md << 'MR_INDEX_END'
# docs/memory-rules/

> Memory rules **chia sẻ team/AI** (commit git, không phải personal memory).

## Phân biệt

| | docs/memory-rules/ | ~/.claude/.../memory/ |
|---|---|---|
| Scope | Project (share team) | Cá nhân Letri |
| Git | ✅ Commit | ❌ Gitignored |
| Audience | Mọi worker/dev | Chỉ Letri's Claude session |

## Memory rules hiện tại

| File | Severity | Mô tả |
|---|---|---|
| [no-delete-archive-only.md](./no-delete-archive-only.md) | CRITICAL | KHÔNG `rm -rf` MD, luôn archive |
| [lessons-learned-required.md](./lessons-learned-required.md) | HIGH | Sai sót → tạo lessons-learned ngay |
| [think-about-scale-before-design.md](./think-about-scale-before-design.md) | HIGH | 3 câu BẮT BUỘC trước khi design folder/file |

## Khi nào tạo memory rule mới
- Quy tắc apply mọi session với mọi worker/dev
- Đã fix qua lessons-learned vẫn lặp → escalate thành memory rule
- Sếp explicit yêu cầu: "Từ giờ luôn..."

Per IA Section A.5.
MR_INDEX_END
ok "Updated: docs/memory-rules/README.md"

# ═══════════════════════════════════════════════════════════════════
# FIX 3: CLAUDE.md QR thêm rows
# ═══════════════════════════════════════════════════════════════════
section "FIX 3/4 — CLAUDE.md Quick Reference rows"

if [ ! -f CLAUDE.md ]; then
  err "CLAUDE.md not found"
  exit 1
fi

if ! grep -qE "QUICK REFERENCE" CLAUDE.md; then
  warn "QUICK REFERENCE section không tồn tại — manual add sau"
else
  # Insert sau row "Tạo PR" (row cuối hiện tại trong v3 CLAUDE.md)
  if ! grep -q "lessons-learned/" CLAUDE.md; then
    awk '/Tạo PR/ && !ins {
      print
      print "| Trước khi làm task tương tự task cũ | grep `docs/lessons-learned/<domain>/` cho tag relevant |"
      print "| Sau khi mắc lỗi / rollback / bug | Tạo NGAY `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<slug>.md` |"
      print "| import data, review excel, classification | check `docs/data-reviews/` precedent + memory `feedback_think_about_scale_before_design.md` |"
      print "| audit code, code review, PR review | skill code-review + rules/16 + lessons-learned |"
      print "| memory rule project, share team | `docs/memory-rules/` (KHÔNG ~/.claude/) |"
      print "| archive, không xoá, dọn folder cũ | IA Section F + `docs/memory-rules/no-delete-archive-only.md` |"
      ins=1
      next
    } { print }' CLAUDE.md > CLAUDE.md.tmp

    if grep -q "lessons-learned/" CLAUDE.md.tmp; then
      mv CLAUDE.md.tmp CLAUDE.md
      ok "Added 6 rows to QUICK REFERENCE"
    else
      rm CLAUDE.md.tmp
      warn "AWK insert failed — manual add"
    fi
  else
    ok "Already has lessons-learned row"
  fi
fi

# ═══════════════════════════════════════════════════════════════════
# FIX 4: Verify hooks
# ═══════════════════════════════════════════════════════════════════
section "FIX 4/4 — Verify hooks work"

[ -x .git/hooks/pre-commit ] || { err "pre-commit not executable"; exit 1; }
ok "pre-commit executable"

log "Test pre-commit manually..."
if bash .claude/hooks/pre-commit/run-all.sh 2>&1 | tail -10; then
  ok "Hooks chạy thành công (no staged files = pass)"
else
  warn "Hook fail (có thể do chưa có code thật)"
fi

git add -A
if [ -n "$(git status --porcelain)" ]; then
  if git commit -m "fix(minimal): apply 4 critical fixes before code

1. Git hooks tự chạy (.git/hooks/pre-commit symlink + run-all.sh wrapper)
2. Memory rules share team (3 file: no-delete, lessons-learned, scale)
3. CLAUDE.md QR thêm 6 rows (lessons-learned, import data, audit, memory-rules, archive)
4. Verified hooks executable + symlink work

Per PA Tối thiểu (~32 phút).
Items 4-7 fix dần khi gặp."
  then
    ok "Commit thành công, hooks đã trigger"
  else
    err "Commit failed"
    exit 1
  fi
else
  warn "Nothing to commit"
fi

git tag -f post-minimal-fixes
ok "Tag: post-minimal-fixes"

section "DONE"
log "Recent commits:"
git log --oneline -3
log ""
log "Pending (fix when needed):"
echo "  4. 2 cross-link skipped (skills/ai-agent-design + rules/01-security)"
echo "  5. 7 medium-priority duplication cases"
echo "  6. Test hooks thực sự với code commit thật"
echo "  7. CLAUDE.md QR thêm task khác khi gặp"
log ""
log "Rollback: git reset --hard pre-minimal-fixes"
ok "DONE"
