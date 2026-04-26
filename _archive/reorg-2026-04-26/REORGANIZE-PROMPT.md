# Prompt cho Claude Code — Sắp xếp lại erp-project

> Copy toàn bộ block dưới rồi paste vào Claude Code khi đang ở root `/Users/letri/Projects/erp-project`

---

```
Sếp ơi, em cần em làm task RE-ORGANIZE cấu trúc project này. Làm theo plan dưới đây nghiêm ngặt, KHÔNG tự ý đổi logic code, CHỈ di chuyển/đổi tên/xoá file.

## Bước 1: AUDIT (KHÔNG sửa gì)

Tạo file `REORGANIZE-AUDIT.md` ở root project ghi:

1. **Inventory**: list toàn bộ
   - Files ở root level (CLAUDE.md, README.md, configs, ...)
   - Folder `.claude/` — rules nào, skills nào, hooks nào
   - Folder `docs/` — phân loại theo loại (ADR, runbook, compliance, architecture, ...)
   - Local CLAUDE.md ở các module sâu
   - File .md rải rác không nằm trong docs/ hay .claude/

2. **Phát hiện vấn đề**:
   - File trùng tên ở nhiều nơi (vd: 2 file CLAUDE.md cùng nội dung ở 2 folder)
   - Skills/rules naming không nhất quán (vd: `01_security.md` vs `1-security.md` vs `security.md`)
   - File ở sai vị trí (vd: ADR nằm ngoài `docs/adr/`)
   - File orphan (.md không ai reference)
   - File outdated (mention TT 200, Prisma, hoặc tech stack đã đổi)

3. **Mapping table**: cho mỗi file phát hiện có vấn đề, ghi:
   | Current path | Problem | Proposed path | Action |
   |---|---|---|---|
   | ./SECURITY.md | Sai vị trí, trùng rule 01 | .claude/rules/01-security.md | merge + delete |

DỪNG LẠI sau bước 1, hỏi sếp confirm trước khi qua bước 2.

## Bước 2: PROPOSED STRUCTURE

Sau khi sếp confirm bước 1, đề xuất cấu trúc target dạng tree:

```
erp-project/
├── CLAUDE.md                       # north star
├── README.md
├── .claude/
│   ├── README.md
│   ├── rules/                      # numbered 00-XX
│   ├── skills/                     # named folders với SKILL.md
│   └── hooks/
│       ├── pre-commit/
│       ├── pre-push/
│       └── on-edit/
├── docs/
│   ├── architecture-overview.md
│   ├── adr/                        # 0001-, 0002-, ...
│   ├── runbooks/
│   └── compliance/
├── apps/
│   └── (local CLAUDE.md ở sharp edges)
└── packages/
```

Cho sếp xem diff giữa current và target, hỏi confirm.

## Bước 3: EXECUTE (sau khi confirm bước 2)

Dùng `git mv` cho mọi rename/move (KHÔNG `mv` thường, để giữ history).

Mỗi 5-10 file move 1 commit nhỏ, message dạng:
- `chore(reorg): move SECURITY.md → .claude/rules/01-security.md`
- `chore(reorg): rename `1-security.md` → `01-security.md` for ordering`
- `chore(reorg): consolidate duplicate CLAUDE.md files`

KHÔNG commit sau mỗi file (quá nhiều commit). KHÔNG gộp 1 commit khổng lồ (khó review).

## Bước 4: VERIFY

Sau khi reorg xong:
1. Run `tree -L 4 -I 'node_modules|.git|dist'` so sánh với target
2. Check các reference cross-file (markdown links) còn work không — fix nếu broken
3. Run hooks (pre-commit) để verify scripts không bị broken path
4. Build project (`pnpm build` hoặc tương đương) — đảm bảo không break code

Tạo `REORGANIZE-DONE.md` báo cáo:
- Số file đã move
- Số file đã rename
- Số file đã delete (với reason)
- Broken links đã fix
- Test passed

## Constraints

- KHÔNG đổi nội dung file (chỉ rename/move)
- KHÔNG xoá file mà không có justification rõ ràng trong audit
- KHÔNG touch `node_modules/`, `.git/`, `dist/`, `.next/`
- KHÔNG đổi git branch — làm trên branch hiện tại
- DỪNG và hỏi nếu phát hiện điều bất thường (vd: file có bí danh đặc biệt, file đang được CI dùng, ...)

## Reference

Cấu trúc chuẩn em đã build sẵn ở `erp-wecha-rules-v3.zip` (extract sẵn ở đâu đó để claude code tham khảo). 17 rules + 14 skills + 9 hooks + ADRs + runbooks + compliance. Em có thể follow naming convention từ đó.

Bắt đầu bước 1 — AUDIT only — và trả lời em.
```

---

## Cách dùng

### Nếu sếp đã extract package v3 vào project

```bash
cd /Users/letri/Projects/erp-project

# Mở Claude Code
claude code

# Paste prompt ở trên
```

### Nếu chưa có package v3 làm reference

```bash
# 1. Extract package v3 vào temp
mkdir -p ~/Desktop/wecha-reference
cd ~/Desktop/wecha-reference
unzip ~/Downloads/erp-wecha-rules-v3.zip

# 2. Mở Claude Code ở project chính
cd /Users/letri/Projects/erp-project
claude code

# 3. Paste prompt + thêm dòng:
# "Reference structure ở: ~/Desktop/wecha-reference/erp-wecha-rules-v3/"
```

---

## Lưu ý quan trọng

🟡 **Backup trước khi run**:
```bash
cd /Users/letri/Projects/erp-project
git checkout -b backup-before-reorg
git push -u origin backup-before-reorg
git checkout main  # hoặc branch hiện tại
git checkout -b chore/reorg-claude-structure
```

🟢 **Workflow đề xuất**:
1. Tạo branch riêng `chore/reorg-claude-structure`
2. Chạy Claude Code với prompt trên
3. Review từng commit
4. Test build + run hooks
5. PR review + merge

🔴 **DỪNG NGAY nếu**:
- Claude Code đề xuất xoá > 5 files (review kỹ)
- Đề xuất move file ngoài `.md`, `.sh` (vd: `.ts`, `.json`) → quá rủi ro
- Markdown links broken nhiều → fix manual trước

