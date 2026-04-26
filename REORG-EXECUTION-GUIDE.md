# Hướng dẫn execute reorg v3 — TỪNG BƯỚC

> Quyết định: xoá hẳn `orchestrator-ceo/erp_code_rules/` cũ.
> 3 mini-step an toàn, có rollback ở mọi điểm.

---

## ⚠️ Trước khi bắt đầu

```bash
cd /Users/letri/Projects/erp-project

# Backup PHÒNG HỜ — copy toàn bộ folder ra ngoài
cp -r . ~/Desktop/erp-project-FULL-BACKUP-$(date +%Y%m%d-%H%M%S)
echo "✅ Backup xong ở Desktop"
```

---

## Step 1 — Init git + baseline (5-10 phút)

```bash
cd /Users/letri/Projects/erp-project

# Verify chưa là git repo
[ -d .git ] && echo "⚠️ ĐÃ là git, skip init" || echo "✅ Chưa, OK init"

# Init nếu chưa có
git init

# .gitignore cơ bản
cat > .gitignore << 'GITIGNORE'
# Dependencies
node_modules/
.pnpm-store/

# Build outputs
dist/
build/
.next/
.turbo/
.cache/
out/

# Environment
.env
.env.local
.env.*.local
.env.development
.env.production

# Test coverage
coverage/
.nyc_output/

# Logs
*.log
npm-debug.log*
yarn-debug.log*
pnpm-debug.log*

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/settings.json
.idea/
*.swp
*.swo

# Claude
.claude/cache/
GITIGNORE

# Snapshot toàn bộ state hiện tại
git add -A
git commit -m "chore: initial snapshot before v3 reorganization

Snapshot includes:
- All existing files in current state
- Will be base for v3 reorg work
"

# Tag rollback point
git tag baseline-pre-reorg
echo "✅ Tag baseline-pre-reorg đã tạo"
echo "   Rollback bất kỳ lúc nào: git reset --hard baseline-pre-reorg"

# Branch riêng cho reorg
git checkout -b chore/reorg-v3

echo ""
echo "==================================="
echo "✅ Step 1 DONE"
echo "==================================="
echo "Branch hiện tại: $(git branch --show-current)"
echo "Tag rollback: baseline-pre-reorg"
echo "==================================="
```

**Verify:**
```bash
git log --oneline    # Phải thấy 1 commit
git tag              # Phải thấy baseline-pre-reorg
git branch           # Phải đang ở chore/reorg-v3
```

---

## Step 2 — Import v3 + xoá folder cũ (15 phút)

### 2.1 — Backup conflicts (nếu có)

```bash
cd /Users/letri/Projects/erp-project

# Check conflict
echo "=== Checking conflicts ==="
[ -f CLAUDE.md ] && echo "⚠️ CLAUDE.md tồn tại — sẽ backup .bak" && mv CLAUDE.md CLAUDE.md.bak
[ -d .claude ] && echo "⚠️ .claude/ tồn tại — sẽ backup .bak" && mv .claude .claude.bak

# docs/ KHÔNG move, copy v3 vào docs-v3/ tạm
[ -d docs ] && echo "ℹ️ docs/ tồn tại — sẽ copy v3 vào docs-v3/"
```

### 2.2 — Copy v3 package

```bash
SRC="$HOME/Downloads/erp-wecha-rules-v3 5"

# Verify source tồn tại
[ -d "$SRC" ] || { echo "❌ Source không tồn tại: $SRC"; exit 1; }

# Copy core files
cp "$SRC/CLAUDE.md" .
cp "$SRC/REORGANIZE-PROMPT.md" .
cp -r "$SRC/.claude" .

# docs vào docs-v3 tạm (sẽ merge với docs/ cũ ở Step 3)
if [ -d docs ]; then
  cp -r "$SRC/docs" ./docs-v3
  echo "✅ Copied to docs-v3/ (sẽ merge ở Step 3)"
else
  cp -r "$SRC/docs" .
  echo "✅ Copied to docs/ (không có docs cũ)"
fi

# Copy apps/ (5 local CLAUDE.md ở sharp edges) — chỉ nếu apps/ cũ chưa có
if [ ! -d apps ]; then
  cp -r "$SRC/apps" .
  echo "✅ Copied apps/ (5 local CLAUDE.md)"
else
  echo "ℹ️ apps/ đã tồn tại — Claude Code sẽ merge ở Step 3"
fi
```

### 2.3 — XOÁ folder cũ

```bash
# Xoá orchestrator-ceo/erp_code_rules/ (decision: option A)
if [ -d "orchestrator-ceo/erp_code_rules" ]; then
  echo "🗑️ Xoá orchestrator-ceo/erp_code_rules/"
  rm -rf orchestrator-ceo/erp_code_rules
  echo "✅ Đã xoá"
fi

# Check folder orchestrator-ceo còn gì không
if [ -d orchestrator-ceo ]; then
  REMAINING=$(find orchestrator-ceo -type f | wc -l)
  if [ "$REMAINING" -eq 0 ]; then
    echo "🗑️ Xoá orchestrator-ceo/ (rỗng)"
    rm -rf orchestrator-ceo
  else
    echo "ℹ️ orchestrator-ceo/ còn $REMAINING file(s):"
    find orchestrator-ceo -type f
    echo ""
    echo "   → Quyết định ở Step 3 sẽ xử"
  fi
fi
```

### 2.4 — Verify counts

```bash
echo ""
echo "=== Verify v3 import ==="
RULES=$(ls .claude/rules/*.md 2>/dev/null | wc -l)
SKILLS=$(ls .claude/skills/*/SKILL.md 2>/dev/null | wc -l)
HOOKS=$(find .claude/hooks -name '*.sh' 2>/dev/null | wc -l)
ADRS=$(ls docs-v3/adr/*.md docs/adr/*.md 2>/dev/null | wc -l)

echo "  Rules:    $RULES (expect 17)"
echo "  Skills:   $SKILLS (expect 14)"
echo "  Hooks:    $HOOKS (expect 9)"
echo "  ADRs:     $ADRS (expect 5)"

[ "$RULES" -eq 17 ] && [ "$SKILLS" -eq 14 ] && [ "$HOOKS" -eq 9 ] \
  && echo "✅ Counts OK" || echo "⚠️ Counts không khớp — check lại"
```

### 2.5 — Commit Step 2

```bash
git add -A
git commit -m "chore: import erp-wecha-rules-v3 package + remove legacy

- Imported 17 rules, 14 skills, 9 hooks
- Imported docs/{adr,runbooks,compliance} (in docs-v3/ if conflict)
- Imported apps/ with 5 local CLAUDE.md at sharp edges
- Removed orchestrator-ceo/erp_code_rules/ (superseded by v3)
- Backed up existing CLAUDE.md and .claude/ as .bak (review at Step 3)
"

echo ""
echo "==================================="
echo "✅ Step 2 DONE"
echo "==================================="
git log --oneline
echo "==================================="
```

**Rollback if needed:**
```bash
git reset --hard baseline-pre-reorg
git tag -d baseline-pre-reorg && git checkout main
```

---

## Step 3 — AUDIT + EXECUTE qua Claude Code (1-2 giờ)

### 3.1 — Mở Claude Code

```bash
cd /Users/letri/Projects/erp-project
claude code
```

### 3.2 — Paste prompt sau vào Claude Code

```
Sếp ơi, em làm task RE-ORGANIZE project này. Đã có:

✅ ĐÃ LÀM (Step 1-2):
- git init + tag baseline-pre-reorg + branch chore/reorg-v3
- Đã import package v3 vào root: CLAUDE.md, .claude/, docs-v3/ (hoặc docs/), apps/
- Đã xoá orchestrator-ceo/erp_code_rules/ (legacy, decision A)
- Backup .bak: CLAUDE.md.bak, .claude.bak (nếu có conflict)

❌ CẦN LÀM (Step 3):
1. AUDIT only — KHÔNG sửa gì
2. Đề xuất merge plan
3. Execute (sau khi sếp confirm)
4. Verify

CONSTRAINTS:
- Dùng git mv (giữ history), KHÔNG dùng mv thường
- KHÔNG đổi nội dung file (chỉ rename/move/delete)
- KHÔNG touch node_modules/, dist/, .next/
- Mỗi 5-10 file/move = 1 commit nhỏ
- DỪNG hỏi sếp giữa các bước

═══════════════════════════════════════
BƯỚC 1: AUDIT
═══════════════════════════════════════

Tạo file `REORGANIZE-AUDIT.md` ở root project, ghi:

## A. Inventory

### A.1 Root files (top level)
List file .md, .json, .yml, .yaml, .ts ở root level (không vào folder con)

### A.2 .claude/ structure  
- Rules: list 17 files
- Skills: list 14 folders
- Hooks: list 9 scripts

### A.3 docs/ vs docs-v3/ (nếu có cả 2)
- File trong docs/ cũ: list từng file + classify (ADR? runbook? other?)
- File trong docs-v3/: 
- File DUPLICATE giữa 2 folder: list tên + nội dung khác nhau ra sao

### A.4 apps/ structure
- Local CLAUDE.md đã có ở những path nào?
- File code/config liên quan rules cần ý đến không?

### A.5 Backup files (.bak)
- CLAUDE.md.bak: nội dung gì, có gì khác CLAUDE.md mới không?
- .claude.bak/: chứa rules/skills/hooks cũ → có gì khác v3 không?

### A.6 Other folders
- Có folder nào nằm rải rác như docs-old/, rules/, _archive/, scripts/, ...?
- File .md orphan ở root không phải v3?

## B. Vấn đề phát hiện

Bảng theo format:
| # | Path | Problem | Severity |
|---|------|---------|----------|
| 1 | docs/security.md | Duplicate với .claude/rules/01-security.md, nội dung outdated | Medium |
| 2 | rules/db.md | Sai vị trí, phải ở .claude/rules/ | High |
| 3 | CLAUDE.md.bak | Có info hữu ích KHÔNG có trong CLAUDE.md mới (vd: company info) | High |

## C. Mapping merge plan

Bảng:
| Current path | Action | Target path | Reason |
|---|---|---|---|
| docs/architecture.md | merge | docs-v3/architecture-overview.md | docs cũ có info bổ sung |
| docs-v3/* | move | docs/* | rename tạm sau merge |
| CLAUDE.md.bak | extract company-specific info → CLAUDE.md | (delete after) | giữ context riêng của WECHA |
| .claude.bak/ | review từng file → cherry-pick → delete | - | nếu có rule riêng |

DỪNG SAU BƯỚC 1. Show audit cho sếp confirm trước khi qua bước 2.
```

### 3.3 — Sếp review AUDIT

Gửi `REORGANIZE-AUDIT.md` cho em hoặc tự review. **Đặc biệt chú ý:**

- 🟢 File trong v3 = source of truth, ưu tiên giữ
- 🟡 File `.bak` cũ — cherry-pick info riêng (vd: company name, MST, contact info, business rules đặc thù)
- 🔴 File trong `docs/` cũ — đa số nên xoá nếu đã có version mới trong v3, NHƯNG check kỹ vì có thể có context riêng

### 3.4 — Sau khi confirm: cho Claude Code chạy bước 2-3-4

Tiếp tục paste:

```
✅ Sếp đã confirm AUDIT. Tiếp tục:

═══════════════════════════════════════
BƯỚC 2: PROPOSED STRUCTURE  
═══════════════════════════════════════

Đề xuất tree target sau reorg, format:
```
erp-project/
├── CLAUDE.md
├── README.md
├── .claude/
│   ├── README.md
│   ├── rules/   (17 files)
│   ├── skills/  (14 folders)
│   └── hooks/   (9 scripts)
├── docs/
│   ├── architecture-overview.md
│   ├── adr/
│   ├── runbooks/
│   └── compliance/
├── apps/
└── packages/
```

Show DIFF giữa current và target. DỪNG hỏi confirm.

═══════════════════════════════════════
BƯỚC 3: EXECUTE (sau confirm)
═══════════════════════════════════════

Theo mapping table, dùng git mv. Chia commit:

Commit 1: "chore(reorg): consolidate docs/ + docs-v3/ into single docs/"
Commit 2: "chore(reorg): cherry-pick info from .bak files into v3"
Commit 3: "chore(reorg): remove .bak files after cherry-pick"
Commit 4: "chore(reorg): remove other legacy folders"
Commit 5: "chore(reorg): fix broken markdown links"

Mỗi commit summary cụ thể:
- N file moved
- M file renamed  
- K file deleted (with reason)
- Diff size

═══════════════════════════════════════
BƯỚC 4: VERIFY
═══════════════════════════════════════

1. Run tree -L 4 -I 'node_modules|.git|dist|.next' so với target
2. Find broken markdown links: grep "(./" và verify từng link
3. Test hooks executable: `find .claude/hooks -name '*.sh' -exec test -x {} \; -print`
4. Tạo REORGANIZE-DONE.md báo cáo:
   - File counts before/after
   - Commits made
   - Issues fixed
   - Issues còn lại (nếu có)
```

---

## Phương án rollback (nếu sai)

### Rollback nhẹ — về commit gần nhất
```bash
git reset --hard HEAD~1
```

### Rollback hoàn toàn — về baseline
```bash
git reset --hard baseline-pre-reorg
git tag -d baseline-pre-reorg
git branch -D chore/reorg-v3
```

### Rollback cực mạnh — restore từ backup folder
```bash
cd ~/Projects/
rm -rf erp-project
mv ~/Desktop/erp-project-FULL-BACKUP-* erp-project
```

---

## Checklist tổng hợp

### Pre-flight
- [ ] Backup folder ra Desktop
- [ ] Verify Downloads có `erp-wecha-rules-v3 5/`
- [ ] Đóng các tools đang chạy trong project (n8n, dev server, ...)

### Step 1 — Git baseline
- [ ] `git init` thành công
- [ ] `.gitignore` tạo
- [ ] Tag `baseline-pre-reorg` tồn tại
- [ ] Branch `chore/reorg-v3` đang active

### Step 2 — Import v3
- [ ] CLAUDE.md tồn tại ở root
- [ ] .claude/rules có 17 files
- [ ] .claude/skills có 14 folders với SKILL.md
- [ ] .claude/hooks có 9 .sh files (executable)
- [ ] orchestrator-ceo/erp_code_rules/ ĐÃ XOÁ
- [ ] Commit 2 đã tạo

### Step 3 — Reorg via Claude Code  
- [ ] AUDIT done, đã review
- [ ] Proposed structure confirmed
- [ ] Execute commits theo nhóm 5-10 files
- [ ] Verify: no broken links, hooks executable, build OK

### Post-reorg
- [ ] Push branch: `git push -u origin chore/reorg-v3`
- [ ] Create PR cho leadership review
- [ ] Merge sau approval

---

## Câu hỏi thường gặp

**Q: Sếp lỡ tay xoá file quan trọng?**  
A: `git checkout HEAD~1 -- path/to/file` để restore từ commit trước.

**Q: Conflict khi merge `docs/` cũ và `docs-v3/`?**  
A: Bước 3 AUDIT sẽ phát hiện. Em review từng file conflict, đa số sẽ là cũ < mới.

**Q: Hook không chạy được?**  
A: Check executable: `chmod +x .claude/hooks/**/*.sh`. Cần husky link: xem `.claude/hooks/README.md`.

**Q: Build fail sau reorg?**  
A: Code không bị touch (chỉ .md). Nếu fail → check tsconfig.json reference path đến rules/skills không.

**Q: Sếp muốn hỏi em giữa chừng?**  
A: Save state: `git add -A && git commit -m "WIP: $(date)"`. Sau quay lại tiếp tục.

