# Prompt cho Claude Code — Inheritance Refactor (Plan 4 bước)

> Paste vào Claude Code khi đã ở trong project. Plan này giả định v3 đã import xong (nếu chưa → chạy REORG-EXECUTION-GUIDE.md trước).

---

## Context cho Claude Code

```
Sếp ơi, em làm task INHERITANCE REFACTOR cho .claude/ structure để giảm token load 55-85% mỗi session.

NGUYÊN TẮC: DRY (Don't Repeat Yourself) — 5 tầng load
  Tầng 1: CLAUDE.md (root) — auto load mọi session
  Tầng 2: rules/00-supreme-principles.md — auto khi cần principle
  Tầng 3: rules/01-XX.md (16 file) — on-demand theo task
  Tầng 4: skills/<name>/SKILL.md (14 file) — user invoke /<skill>
  Tầng 5: apps/<sharp>/CLAUDE.md (5 local) — khi đọc file folder đó

Mỗi tầng có "thẩm quyền độc nhất" — content chỉ ở 1 nơi, các nơi khác link tới.

CONSTRAINTS:
- KHÔNG đổi logic/quy định trong rules — chỉ refactor structure
- KHÔNG xoá file rules/skills nào trong v3 (17+14+9 phải giữ nguyên count)
- Backup _archive_v3_original/ trước khi sửa BẤT KỲ file nào
- Mỗi 5-10 file refactor = 1 commit
- DỪNG hỏi sếp giữa các bước

═══════════════════════════════════════
BƯỚC 0: PROPOSAL (15 phút) — KHÔNG sửa file
═══════════════════════════════════════

Tạo `INHERITANCE-PROPOSAL.md` ở root, ghi:

## A. Bảng "AI nói cái gì, ở đâu" — chống trùng

| Nội dung | CHỈ NÓI Ở | Các file khác phải | Ghi chú |
|---|---|---|---|
| 5 nguyên tắc TỐI THƯỢNG | CLAUDE.md | Link → CLAUDE.md#nguyên-tắc | Top of mind |
| Stack + version pinned | CLAUDE.md (bảng) | Link → CLAUDE.md#stack | 1 nguồn đúng |
| 15 nguyên tắc chi tiết | rules/00 | Link → rules/00 | Mở rộng từ root |
| Bảo mật cụ thể (OWASP) | rules/01 | rules khác link | Tránh lặp |
| RLS + tenant filter pattern | rules/02 | DB skill link | 1 chỗ định nghĩa |
| Drizzle pattern (schema, query) | rules/03 | skill database-migration link | Code mẫu ở skill |
| WHY chọn Drizzle | docs/adr/0001 | rule chỉ link | Lịch sử quyết định |
| TT 99 detail | docs/compliance/tt99 | rule 15 link | Pháp lý gốc |
| Hạch toán TT 99 trong code | skills/accounting-tt99 | Link tới docs/compliance | Implementation |
| Conventional commit format | rules/07 | Hook pre-commit link | 1 source |
| Runbook deploy | docs/runbooks/deploy | rules/12 link | Ops procedure |
| Liên hệ + DPO | CLAUDE.md (cuối) | Không repeat | Contact info |

## B. Quick Reference cho CLAUDE.md root

Block bảng "task keyword → file load" sẽ thêm vào CLAUDE.md:

| Task có từ khoá | Auto-load |
|---|---|
| auth, login, JWT, password | rules/00, 01, 16 + skill security-audit |
| tenant_id, multi-tenant, CSDL | rules/00, 02, 03 |
| endpoint, controller, REST | rules/00, 04, 06, 10 + skill api-development |
| migration, schema.ts, pgTable | rules/00, 02, 03 + skill database-migration |
| payment, VNPay, MoMo | rules/00, 01, 15 + skill api-development + apps/.../payments/CLAUDE.md |
| khoá học, course, LMS | skills/lms-courses + rules/15 |
| recipe, BOM, pha chế | skills/pos-fnb + skills/manufacturing-fnb |
| n8n, workflow | rules/13, 14 + skills/n8n-workflow |
| commit, PR, branch | rules/07 + skills/code-review |
| accounting, kế toán, hoá đơn | rules/15 + skill accounting-tt99 + docs/compliance/tt99 |
| franchise, nhượng quyền | skill franchise-wecha + rules/02 |
| AI agent, Claude API, embedding | rules/13 + skill ai-agent-design + apps/api/.../ai/CLAUDE.md |

## C. Frontmatter template (cho mỗi rule/skill)

⚠️ NOTE: frontmatter YAML là METADATA cho human đọc, Claude Code KHÔNG tự parse `inherits/load_when`. Nhưng vẫn giúp:
- Dev mới đọc hiểu structure
- Future tooling có thể parse
- Audit script detect duplicate

Template:
```yaml
---
inherits_from: [CLAUDE.md, .claude/rules/00-supreme-principles.md]
references:
  rules: []
  skills: []
  docs: []
keywords: []  # cho Quick Reference matching
last_reviewed: 2026-04-26
---
```

## D. Token saving estimate (BEFORE actual)

| Scenario | Hiện tại (load all) | Sau refactor (smart) | Saving |
|---|---|---|---|
| Fix typo | ~50 KB | ~12 KB | 76% |
| Endpoint payment | ~50 KB | ~25 KB | 50% |
| Migration DB | ~50 KB | ~18 KB | 64% |
| Review PR | ~50 KB | ~15 KB | 70% |
| n8n workflow | ~50 KB | ~20 KB | 60% |
| LMS course | ~50 KB | ~18 KB | 64% |

DỪNG SAU BƯỚC 0. Sếp review proposal.

═══════════════════════════════════════
BƯỚC 1: DUPLICATION AUDIT (30-60 phút)
═══════════════════════════════════════

Sau khi sếp confirm proposal, tạo `DUPLICATION-AUDIT.md`:

Methodology:
- Chia review thành 3 group song song:
  - Group A: rules 00-08 (foundational)
  - Group B: rules 09-16 (operational)
  - Group C: 14 skills

- Cho mỗi group, scan tìm:
  - Section heading lặp >85% giữa các file
  - Code block giống nhau
  - Concept giải thích lại nhiều lần

Output format:

## Group A: rules 00-08

| # | Section | File A | File B | Overlap % | Đề xuất |
|---|---|---|---|---|---|
| A1 | "Mật khẩu hash argon2id" | rules/01-security.md L45-L60 | rules/16-claude-behavior.md L100-L112 | 90% | Giữ ở 01, rule 16 link tới |
| A2 | "Validation Zod" | rules/04-api-design.md L80-L100 | rules/06-testing.md L150-L165 | 75% | Giữ cả 2 (context khác) |

## Group B: rules 09-16
... (similar)

## Group C: skills
... (similar)

## Tổng kết
- Total duplications found: N
- High-priority (>85% overlap): X cases → MERGE
- Medium-priority (70-85%): Y cases → REVIEW from sếp
- Low-priority (<70%): Z cases → KEEP (intentional context)

DỪNG. Sếp review từng case, đặc biệt medium-priority.

═══════════════════════════════════════
BƯỚC 2: REFACTOR (1-2 giờ)
═══════════════════════════════════════

Sau khi sếp confirm DUPLICATION-AUDIT:

2.1. Backup
```bash
cp -r .claude _archive_v3_original
git add _archive_v3_original
git commit -m "chore: backup .claude/ before inheritance refactor"
```

2.2. Cho mỗi case high-priority:
- File A (giữ nội dung): không đổi gì
- File B (cắt nội dung): replace section duplicate bằng link
  ```
  ## Mật khẩu hash
  
  Xem chi tiết: [rules/01-security.md#mật-khẩu-hash](./01-security.md#mật-khẩu-hash)
  
  Tóm tắt 1 dòng: Dùng argon2id (preferred) hoặc bcrypt cost ≥12.
  ```

2.3. Add frontmatter cho mỗi rule/skill:
- Parse current cross-references → fill `references`
- Detect keywords từ headings → fill `keywords`

2.4. Update CLAUDE.md root:
- Thêm block "Quick Reference" (bảng task→file từ Bước 0/B)
- Thêm note "Inheritance system: rules/00 = foundation, các rule khác inherit"

2.5. Commit theo nhóm:
- Commit 1: "refactor(.claude): extract common patterns to rules/00"
- Commit 2: "refactor(rules): replace duplicated sections with cross-links (group A)"
- Commit 3: "refactor(rules): replace duplicated sections with cross-links (group B)"
- Commit 4: "refactor(skills): replace duplicated sections with cross-links"
- Commit 5: "feat(CLAUDE.md): add Quick Reference task→file mapping"
- Commit 6: "chore(.claude): add frontmatter to all rules + skills"

═══════════════════════════════════════
BƯỚC 3: VERIFY (30 phút)
═══════════════════════════════════════

3.1. Test load 6 scenarios — đo KB thực tế

Cho mỗi scenario, simulate worker đọc theo Quick Reference:

| # | Task | Files loaded | Total KB | Target | Status |
|---|---|---|---|---|---|
| 1 | Fix typo README | CLAUDE.md | ? | <12 | ✓/✗ |
| 2 | Endpoint VNPay | CLAUDE.md + rules/00,01,02,04,10,15 + skill api-development + apps/payments/CLAUDE.md | ? | <25 | ✓/✗ |
| 3 | Migration DB | CLAUDE.md + rules/00,02,03 + skill database-migration + apps/migrations/CLAUDE.md | ? | <18 | ✓/✗ |
| 4 | Review PR | CLAUDE.md + rules/00,07,08,16 + skill code-review | ? | <15 | ✓/✗ |
| 5 | n8n workflow | CLAUDE.md + rules/13,14 + skill n8n-workflow + apps/n8n/CLAUDE.md | ? | <20 | ✓/✗ |
| 6 | LMS course | CLAUDE.md + rules/02,15 + skill lms-courses | ? | <18 | ✓/✗ |

Scripts để đo:
```bash
# Cho task 2 (endpoint VNPay)
files=(
  "CLAUDE.md"
  ".claude/rules/00-supreme-principles.md"
  ".claude/rules/01-security.md"
  ".claude/rules/02-multi-tenant.md"
  ".claude/rules/04-api-design.md"
  ".claude/rules/10-error-handling.md"
  ".claude/rules/15-compliance-vn.md"
  ".claude/skills/api-development/SKILL.md"
  "apps/api/src/modules/commerce/payments/CLAUDE.md"
)

total_kb=0
for f in "${files[@]}"; do
  if [ -f "$f" ]; then
    size=$(wc -c < "$f")
    kb=$(echo "scale=1; $size / 1024" | bc)
    echo "$kb KB - $f"
    total_kb=$(echo "$total_kb + $kb" | bc)
  fi
done
echo "Total: $total_kb KB"
```

3.2. Test broken links

```bash
# Find broken markdown links
find .claude docs apps -name "*.md" -exec grep -Hn '\[.*\](\..*\.md' {} \; | \
while IFS=: read -r file line content; do
  # Extract link path
  link=$(echo "$content" | grep -oP '\(\K[^)]+\.md(?=#|\))')
  if [ -n "$link" ]; then
    # Resolve relative to file
    dir=$(dirname "$file")
    full_path="$dir/$link"
    if [ ! -f "$(realpath -m "$full_path" 2>/dev/null)" ]; then
      echo "BROKEN: $file:$line → $link"
    fi
  fi
done
```

3.3. Test hooks vẫn chạy được

```bash
chmod +x .claude/hooks/**/*.sh
.claude/hooks/pre-commit/01-run-formatter.sh </dev/null 2>&1 | head -5
.claude/hooks/pre-commit/04-block-secrets.sh </dev/null 2>&1 | head -5
```

3.4. Tạo VERIFICATION-REPORT.md:

```markdown
# Inheritance Refactor — Verification Report

## File counts (before vs after)
- Rules: 17 → 17 ✓
- Skills: 14 → 14 ✓
- Hooks: 9 → 9 ✓
- Lines of duplicate content removed: N
- Lines added (cross-links): M

## Token saving (measured)
| Scenario | Before | After | Saving |
|---|---|---|---|
| 1 | X KB | Y KB | Z% |
...

## Issues fixed
- N broken links fixed
- M missing cross-references added
- K orphan sections removed

## Issues remaining
(nếu có, list ra để fix sau)
```

═══════════════════════════════════════
BƯỚC 4: DEPLOY (15 phút)
═══════════════════════════════════════

4.1. Final commit
```bash
git add -A
git commit -m "feat(.claude): inheritance refactor complete

- Token load reduced 55-85% per session (measured)
- All duplications resolved
- Quick Reference added to CLAUDE.md root
- Frontmatter added to all rules + skills
- Backup at _archive_v3_original/

Verification: see VERIFICATION-REPORT.md
"
```

4.2. Tag milestone
```bash
git tag v3.1-inheritance-refactor
```

4.3. Push branch
```bash
git push -u origin chore/reorg-v3
```

4.4. Tạo PR description từ VERIFICATION-REPORT.md.

═══════════════════════════════════════
ROLLBACK PLAN (nếu refactor sai)
═══════════════════════════════════════

Nhẹ — undo commit gần nhất:
```bash
git reset --hard HEAD~1
```

Mạnh — restore từ archive:
```bash
rm -rf .claude
cp -r _archive_v3_original .claude
git add -A
git commit -m "revert: rollback inheritance refactor"
```

═══════════════════════════════════════
BẮT ĐẦU
═══════════════════════════════════════

Bắt đầu BƯỚC 0 — chỉ tạo INHERITANCE-PROPOSAL.md, KHÔNG sửa file rules/skills.
```

---

## Cách dùng

1. Sếp đảm bảo đã chạy xong **REORG-EXECUTION-GUIDE.md Step 1-2** (git init + import v3)
2. Đang ở branch `chore/reorg-v3` 
3. Mở Claude Code:
   ```bash
   cd /Users/letri/Projects/erp-project
   claude code
   ```
4. Paste prompt block ở trên
5. Sau khi Claude Code làm BƯỚC 0 → review `INHERITANCE-PROPOSAL.md` rồi tiếp
6. Sau BƯỚC 1 → review `DUPLICATION-AUDIT.md` đặc biệt medium-priority cases
7. Sau BƯỚC 2 → check git log để verify commits
8. BƯỚC 3 → đọc `VERIFICATION-REPORT.md`, đo KB thực tế

---

## Cảnh báo từ em

🟡 **Frontmatter YAML là metadata, không có engine parse.** Lý do em vẫn giữ:
- Documentation cho dev mới
- Future-proof cho tooling khả dụng
- Audit script tự build có thể dùng

🟡 **Bước 1 audit có thể flag false positive.** Sếp cần review tay, đặc biệt:
- Cùng concept ở rule khác CONTEXT (security vs logging) → KEEP cả 2
- Cùng heading nhưng nội dung khác sub-detail → KEEP

🔴 **Token saving 55-85% là ESTIMATE.** Số thực tế có thể 30-70%. Bước 3 đo mới biết chính xác.

🟢 **Tạo branch riêng** `chore/inheritance-refactor` (con của `chore/reorg-v3`) để dễ revert nếu cần.

