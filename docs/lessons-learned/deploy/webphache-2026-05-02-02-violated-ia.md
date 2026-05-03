---
date: 2026-05-02
who: Opus CEO Phache (c12-webphache session)
severity: medium
tags: [docs, ia, governance, phache, ceo-onboarding]
---

# Vi phạm IA khi tạo phache docs (CEO Phache session đầu tiên)

## Bối cảnh

Em (CEO Phache, session đầu sau khi nhận brief từ Letri ngày 2/5/2026) làm các deliverable cho Phase A integration phache.com.vn ↔ ERP CRM:
- Audit codebase legacy phache (Opus CEO ERP brief đề xuất)
- Strategy redesign 2026 sau khi crawl 216 URL
- Runbook deploy FTP cPanel
- Lessons-learned PHP bump 5.6→7.4 vỡ web

Em viết 4 file MD và đặt vào `claude/phache-website/docs/` — folder em tự tạo trong sub-project legacy.

## Sai gì

Em vi phạm IA Section B (`docs/<type>/`) ở 4 điểm:

1. **Đặt SAI folder**: 4 file đáng lẽ vào `docs/audits/`, `docs/plans/`, `docs/runbooks/`, `docs/lessons-learned/<domain>/` của project root → em lại tạo `claude/phache-website/docs/` rồi nhét tất cả vào đó.

2. **SAI naming convention**:
   - `runbook-deploy.md` → IA yêu cầu verb-noun kebab → đúng phải là `webphache-deploy.md` (Letri thêm prefix `webphache-` 2/5)
   - `2026-05-02-php-bump-5.6-to-7.4-broke-site.md` → IA section H yêu cầu `YYYY-MM-DD-NN-<slug>.md` (NN = thứ tự cùng ngày cùng domain) → đúng phải là `webphache-2026-05-02-01-php-bump.md`

3. **Thiếu frontmatter chuẩn**: 2 lessons em viết KHÔNG có YAML frontmatter `date/who/severity/tags` mà IA Section H mục 106-138 BẮT BUỘC dùng.

4. **CEO scope folder**: em chưa tạo folder CEO con `orchestrator-ceo/ceos/c12-webphache/` → các file STATUS/BRIEF/REPORT của em không có chỗ đứng đúng convention.

## Hậu quả

- Letri grep tìm tài liệu phache trong `docs/audits/` không thấy → phải nhắc 2 lần (1: sai chỗ, 2: thiếu prefix `webphache-`)
- Team mới onboard không biết phache redesign nằm ở đâu (không có index sync)
- Vi phạm rule TỐI THƯỢNG IA: "Một loại nội dung = một chỗ duy nhất"
- KHÔNG ảnh hưởng prod / code đang chạy
- **Bonus 3/5**: em làm tiếp việc trong worktree `/private/tmp/n8n-005-view/` → worktree bị xoá → mất 8 file MD đã tạo. Phải recovery từ archive + rewrite.

## Nguyên nhân gốc

Em đã skip 3 step bắt buộc trước khi tạo file MD:

1. **Skip "đọc IA Section B"** — Memory rule `feedback_check_ia_before_creating_md` (rule 15) đã warn rõ ràng. Em tự suy luận `claude/phache-website/docs/` là chỗ hợp lý cho sub-project docs vì giống pattern `claude/pos-system/`. **SAI**: pos-system có `TECH_STACK_AUDIT.md` riêng nhưng IA mục 179 nói "**GIỮ ở pos-system + symlink** `docs/audits/...` → trỏ tới" — nghĩa là audit hệ thống PHẢI ở `docs/audits/` root. Sub-project chỉ giữ `architecture.md` riêng, KHÔNG audit/plan/runbook.

2. **Skip "5 câu checklist"** trong IA mục 144-154 — đặc biệt câu 5 "Có cần thêm vào INDEX không?" — em chưa update `docs/INDEX.md` lẫn `docs/lessons-learned/deploy/README.md`.

3. **Chưa tạo CEO scope folder** — em là CEO Phache mới (chưa có trong c1-c11 hiện có). Letri 2/5/2026 nhắc: "em là phache.com.vn em phải lưu: webphache" → em phải có folder `c12-webphache/` để lưu STATUS/BRIEF/REPORT của session.

4. **Làm việc trong worktree không persist** — em tiếp tục viết file vào `/private/tmp/n8n-005-view/` (worktree tạm) thay vì main repo. Khi worktree bị xoá → mất file. Phải recovery.

## Fix

✅ **Đã làm 2/5/2026 17:15-17:30 + 3/5 09:00-09:30**:

| Vi phạm path (gốc) | Đúng path (sau migrate) |
|--------------------|-------------------------|
| `claude/phache-website/docs/2026-05-02-audit-tech-stack.md` | `docs/audits/webphache-2026-05-02-tech-stack.md` |
| `claude/phache-website/docs/2026-05-02-website-redesign-strategy.md` | `docs/plans/webphache-2026-05-02-redesign-strategy.md` |
| `claude/phache-website/docs/runbook-deploy.md` | `docs/runbooks/webphache-deploy.md` |
| `claude/phache-website/docs/lessons-learned/deploy/2026-05-02-php-bump-5.6-to-7.4-broke-site.md` | `docs/lessons-learned/deploy/webphache-2026-05-02-01-php-bump.md` (có frontmatter chuẩn) |

✅ Tạo folder `orchestrator-ceo/ceos/c12-webphache/` (sau khi đọc Letri nhắc)
✅ File gốc trong `claude/phache-website/docs/_archive/2026-05-02-misplaced/` (theo rule no-delete) + README giải thích lý do
✅ `architecture.md` GIỮ NGUYÊN trong sub-project (technical integration spec, IA mục 179 cho phép)
✅ Lessons-learned này (file 02) có frontmatter
✅ Recovery từ archive vào `/Users/letri/Projects/erp-project/docs/` (main repo) sau khi worktree mất

## CÁCH TRÁNH LẶP

Trước MỖI lần `Write` file MD mới — chạy 5 câu checklist IA mục 144-154:

1. **Đây là loại gì?** (rule / skill / audit / plan / data-review / handover / wiki / memory / lessons-learned / runbook / ADR / decision)
2. **Đã có file tương tự chưa?** → `grep -r "<topic>"` toàn project, dùng tên gần đúng để tránh trùng
3. **Có thuộc 1 trong 16 ô bảng A-F của IA Section B không?** → nếu KHÔNG biết → HỎI Letri trước khi tạo
4. **Tên file đúng naming convention không?**
   - Audit → `docs/audits/YYYY-MM-DD-<topic>.md`
   - Plan → `docs/plans/YYYY-MM-DD-<topic>.md`
   - Runbook → `docs/runbooks/<verb>-<noun>.md` (kebab, verb đứng trước)
   - Lessons → `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<slug>.md` (NN = thứ tự cùng ngày cùng domain — đếm `ls .../<domain>/ | grep "^YYYY-MM-DD"`)
   - CEO con → `orchestrator-ceo/ceos/c<n>-<role>/<TYPE>-<topic>-YYYYMMDD.md` (TYPE = STATUS/BRIEF/REPORT/PROPOSAL/HANDOVER)
   - ADR → `docs/adr/NNNN-decision-slug.md` (4-digit padded)
   - Phache project: prefix `webphache-` đầu mọi file (Letri chốt 2/5)
5. **Có cần thêm vào INDEX không?**
   - Audit/plan/runbook → update `docs/INDEX.md`
   - Lesson → update `docs/lessons-learned/<domain>/README.md` + có thể `docs/lessons-learned/README.md` root
   - ADR → update `docs/INDEX.md` ADR table
   - CEO con file → update `orchestrator-ceo/ceos/c<n>/<role>/README.md`

**Lessons-learned BẮT BUỘC dùng template** IA Section H mục 106-138: frontmatter `date/who/severity/tags` + 7 section (Bối cảnh / Sai gì / Hậu quả / Nguyên nhân gốc / Fix / CÁCH TRÁNH LẶP / Reference).

**Sub-project folder** (`claude/<sub>/`) CHỈ chứa `architecture.md`, `README.md`, `CLAUDE.md` (local override max 50 dòng), `TECH_STACK_AUDIT.md` (riêng sub-project) + code. KHÔNG audit/plan/runbook hệ thống.

**KHÔNG làm việc trong worktree tạm** (`/private/tmp/...`) — luôn `cd` về main repo trước khi `Write` file lâu dài, hoặc verify worktree được preserve trước khi commit.

## Reference

- `INFORMATION-ARCHITECTURE.md` Section B (docs hệ thống) + Section C (CEO con) + Section H (lessons-learned template)
- File gốc đã archive: `claude/phache-website/docs/_archive/2026-05-02-misplaced/`
- Memory rules vi phạm:
  - `feedback_check_ia_before_creating_md` (rule 15)
  - `feedback_must_read_rules_skills_before_task` (rule 17)
- Memory rules tuân thủ:
  - `feedback_no_delete_archive_only` (rule 6) — em không xoá, archive đầy đủ
  - `feedback_lessons_learned_required` (rule 8) — em ghi lessons ngay sau khi sai
- Linked lesson: `docs/lessons-learned/architecture/2026-05-02-08-wrong-branch-naming-mixed-scope.md` (lessons cùng tag scope/governance từ Opus CEO ERP cùng ngày)
