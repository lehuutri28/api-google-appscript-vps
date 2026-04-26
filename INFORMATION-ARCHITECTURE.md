# 🗺 INFORMATION ARCHITECTURE — Wiki/Obsidian map của hệ thống erp-project

> **File này là MAP TỐI THƯỢNG.** Trước khi tạo file MD bất kỳ, đọc bảng "AI lưu cái gì, ở đâu" bên dưới.
> Cập nhật: 2026-04-26 | Owner: Lê Hữu Trí | Phiên bản: 1.0

---

## 🎯 Mục đích

1. **Một loại nội dung = một chỗ duy nhất** (chống trùng)
2. **Mỗi file mới biết đặt ở đâu** (không tạo vô tội vạ)
3. **Tìm lại nhanh** — biết chỗ thì grep được trong 5 giây
4. **Wiki + Obsidian-style** — file index có link, file con tự chứa

---

## 📐 BẢNG TỐI THƯỢNG: "AI lưu cái gì, ở đâu"

### A. Code rules + skills (cho Claude Code) — ở root `.claude/`

| Loại | Path | Naming | Khi nào tạo |
|------|------|--------|-------------|
| 🔴 Ràng buộc kỹ thuật bắt buộc | `.claude/rules/NN-name.md` | `00-16` numbered, kebab-case | Có thêm rule mới (rare) — phải có ADR |
| 🟣 How-to chi tiết theo domain | `.claude/skills/<domain>/SKILL.md` | folder kebab-case | Domain mới (vd: thêm `pos-fnb/`) |
| ⚙️ Hook automation | `.claude/hooks/<phase>/NN-name.sh` | numbered, `chmod +x` | Cần auto-check trước commit/push |
| 📖 Hướng dẫn dùng .claude | `.claude/README.md` | singular | Update khi thêm rule/skill mới |

### B. Tài liệu hệ thống — ở root `docs/`

| Loại | Path | Naming | Khi nào tạo |
|------|------|--------|-------------|
| 📌 Architecture overview | `docs/architecture-overview.md` | singular | Sửa khi đổi kiến trúc lớn |
| 📜 Lịch sử quyết định | `docs/adr/NNNN-decision-slug.md` | 4-digit, kebab | Mỗi quyết định kiến trúc lớn |
| 🔧 Quy trình vận hành | `docs/runbooks/<verb>-<noun>.md` | kebab | Quy trình ops mới (deploy, rollback, ...) |
| ⚖️ Pháp lý VN | `docs/compliance/<law>-<year>-<slug>.md` | luật-năm-slug | Khi luật mới (TT, NĐ) |
| 🔍 Báo cáo audit | `docs/audits/YYYY-MM-DD-<topic>.md` | date prefix | Mỗi audit (tech stack, security, perf) |
| 📋 Kế hoạch / Roadmap / Gap | `docs/plans/YYYY-MM-DD-<topic>.md` | date prefix | Wave plan, gap analysis, refactor |
| 📊 Review data 1-lần | `docs/data-reviews/YYYY-MM-DD-<topic>/` | folder per topic | Review SP/KH/BOM, có nhiều file con |
| 📑 Decision logs (nhỏ) | `docs/decisions/YYYY-MM-DD-<topic>.md` | date prefix | Quyết định nhỏ không cần ADR |

### C. Orchestrator + CEO con — ở `orchestrator-ceo/`

| Loại | Path | Naming | Khi nào tạo |
|------|------|--------|-------------|
| 🤝 Mandate giao tiếp | `orchestrator-ceo/MANDATE-*.md` | UPPERCASE | Quy tắc giao tiếp cố định |
| 📋 Task log | `orchestrator-ceo/TASK_LOG.md` (1 file) | singular | Append-only, không tạo nhiều |
| 👥 CEO con files | `orchestrator-ceo/ceos/c<n>-<role>/<TYPE>-<topic>-YYYYMMDD.md` | TYPE = STATUS/BRIEF/REPORT/PROPOSAL/HANDOVER | Mỗi nhiệm vụ CEO |
| 🔄 Session handover | `orchestrator-ceo/ceos/handovers/HANDOVER-<who>-YYYYMMDD-<note>.md` | UPPERCASE-date | Mỗi lần Opus/CEO sắp hết token |
| 📚 Wiki doanh nghiệp | `orchestrator-ceo/wiki/<context>/<topic>.md` | snake_case | Info công ty, recipe, ecosystem |
| 🔗 References | `orchestrator-ceo/references/<topic>.md` | snake_case | URL, system layers, glossary |
| 🛠 Helper scripts | `orchestrator-ceo/scripts/<verb>-<noun>.sh` | kebab | Shell tools |
| 🎯 Main skill orchestrator | `orchestrator-ceo/SKILL.md` | singular | Entry point hệ thống CEO orchestration |
| ⚡ Antigravity queue | `orchestrator-ceo/antigravity-queue/prompts/*.md` | UPPERCASE | Tự động — không sửa tay |
| 🗑 Work in progress | `orchestrator-ceo/_temp/` | (gitignored) | Tạm, sẽ xoá |

### D. Memory cá nhân Claude (KHÔNG vào git)

| Loại | Path | Naming |
|------|------|--------|
| Index memory | `~/.claude/projects/<project>/memory/MEMORY.md` | singular |
| Memory file | `~/.claude/projects/<project>/memory/<type>_<slug>.md` | type prefix: user/feedback/project/reference |

### E. Code chính — ở `claude/pos-system/` (git repo riêng)

| Loại | Path | Ghi chú |
|------|------|---------|
| Source code | `claude/pos-system/apps/{api,web}/` | Có git riêng, branch riêng |
| Local CLAUDE.md | `claude/pos-system/apps/.../<sharp>/CLAUDE.md` | Override rule global, max 50 dòng |
| Tech stack snapshot | `claude/pos-system/TECH_STACK_AUDIT.md` | Audit của repo đó (không phải doc hệ thống) |

### F. Archive (KHÔNG XOÁ — chỉ archive) ⭐

| Loại | Path | Naming | Ghi chú |
|------|------|--------|---------|
| File kế thừa từ rev cũ | `_archive/legacy/<topic>/<date>/` | YYYY-MM-DD folder | **TRACK trong git** — phải xem lại được khi cần |
| File rules cũ bị thay | `_archive/rules-old/<rev>/<file>` | rev = v1, v2, ... | Khi lên v3, archive v2 vào đây |
| File data review đã xong | `_archive/data-reviews/YYYY/` | year folder | Sau 6 tháng auto-archive |
| Folder dự án đóng | `_archive/projects/<name>-<date>/` | name + close date | Khi project ngừng |

**🔴 RULE TỐI THƯỢNG:**
- **KHÔNG `rm -rf` file MD nào** — luôn `git mv` vào `_archive/`
- **KHÔNG xoá folder kế thừa** — archive với note "superseded by X, kept for history"
- Khi archive, tạo file `_archive/<folder>/README.md` ghi: lý do archive + ngày + file thay thế

### G. Tạm thời / Throwaway (gitignored, có thể xoá)

| Loại | Path |
|------|------|
| File tạm trong session | `/tmp/<name>` |
| Backup ngắn hạn | `~/Desktop/erp-project-FULL-BACKUP-YYYYMMDD-HHMMSS/` |
| Build outputs | `dist/`, `.next/`, `.turbo/`, `node_modules/` |
| Work in progress agent | `_temp/`, `.tmp/` |

### H. Lessons Learned (kinh nghiệm sai sót) ⭐ — SUBFOLDER theo domain

| Loại | Path | Naming | Khi nào tạo |
|------|------|--------|-------------|
| Bài học theo domain | `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<short-slug>.md` | subfolder + date+NN+kebab | **MỖI LẦN sai → tạo ngay** trong subfolder phù hợp |
| Domain hiện có | `n8n/`, `classification/`, `verify/`, `reporting/`, `architecture/`, `security/`, `deploy/`, `ui/`, `database/` | kebab-case folder | Tạo folder mới khi domain mới phát sinh |
| Pattern xuyên domain | `docs/lessons-learned/_PATTERNS.md` | uppercase prefix | Review hàng tuần khi >2 lesson cùng tag |
| Index root | `docs/lessons-learned/README.md` | ≤ 30 dòng, chỉ link subfolder | Update khi thêm subfolder mới |
| Index subfolder | `docs/lessons-learned/<domain>/README.md` | index file domain đó | Update khi thêm lesson |

**🔴 KHÔNG để folder phẳng** — lesson 5 (`architecture/2026-04-26-05-flat-folder-not-scalable.md`) đã ghi: 100 file phẳng = phí token mỗi worker load.

**📋 Template lessons-learned (BẮT BUỘC dùng):**
```markdown
---
date: YYYY-MM-DD
who: [tên người mắc lỗi: Opus / worker-X / Letri / ...]
severity: low | medium | high | critical
tags: [vd: classification, regex, deploy, verify, ...]
---

# [Tên ngắn của bài học]

## Bối cảnh
[Đang làm gì khi lỗi xảy ra]

## Sai gì
[Mô tả lỗi cụ thể, có line/file/command nếu có]

## Hậu quả
[Ai/cái gì bị ảnh hưởng. Có roll back được không?]

## Nguyên nhân gốc
[Tại sao sai? Logic sai ở đâu? Thiếu verify gì?]

## Fix
[Đã fix bằng cách nào, link commit/file]

## CÁCH TRÁNH LẶP
[Quy tắc cụ thể để future Claude/worker không mắc lại. 
 Càng cụ thể càng tốt. Có thể đề xuất hook tự động check.]

## Reference
- [link file/commit liên quan]
```

**Khi sai sót có thể tránh được bằng tự động hoá → tạo hook trong `.claude/hooks/`**

---

## 🚦 QUY TẮC ĐẶT FILE — CHECKLIST 5 BƯỚC

Trước khi tạo file mới, hỏi 5 câu:

1. **Đây là loại gì?** (rule / skill / audit / plan / data-review / handover / wiki / memory)
2. **Đã có file tương tự chưa?** (`grep -r "<topic>"` toàn project)
3. **Có thuộc 1 trong 16 ô trong bảng A-F trên không?**
4. **Tên file có theo naming convention không?**
5. **Có cần thêm vào INDEX (`docs/INDEX.md` hoặc `MEMORY.md`) không?**

Nếu trả lời "không biết" cho câu 1-3 → **HỎI Letri trước khi tạo**.

---

## 🗂 RE-HOME DỮ LIỆU HÔM NAY (2026-04-26)

Em đã tạo nhiều file hôm nay, đây là MAP đề xuất move sau khi reorg v3 xong:

### 📂 Đang ở `orchestrator-ceo/erp_code_rules/` (folder sắp ARCHIVE — KHÔNG XOÁ)

| File hiện tại | Loại | Đề xuất move tới | Ghi chú |
|--------------|------|------------------|---------|
| `CLAUDE.md` (em sửa Drizzle) | rules root | `_archive/rules-old/v2-2026-04-26/CLAUDE.md` | Giữ làm history quyết định Drizzle |
| `README.md` (em sửa SKILL kế thừa) | guide | `_archive/rules-old/v2-2026-04-26/README.md` | Giữ làm history "skill kế thừa" |
| `AUDIT_TECH_STACK_ERP_CODE.md` | template prompt | `docs/templates/audit-tech-stack-prompt.md` | Reuse được |
| `GAP_ANALYSIS_AND_FIX_PLAN.md` | plan | `docs/plans/2026-04-26-gap-analysis-vs-claude-md.md` | Tham chiếu khi làm Wave 1-4 |
| `REVIEW-124-TP-IMPORT.md` | data review | `docs/data-reviews/2026-04-26-124-tp-import/README.md` | Lưu lịch sử import |
| `REVIEW-EXCEL-17-04-INDEX.md` | data review | `docs/data-reviews/2026-04-26-excel-17-04-products/README.md` | Lưu lịch sử phân loại |
| `excel-17-04-by-brand/*` (14 file) | data review chi tiết | `docs/data-reviews/2026-04-26-excel-17-04-products/by-brand/` | Lưu lịch sử |
| Folder gốc `erp_code_rules/` | — | `_archive/legacy/erp_code_rules-2026-04-26/` (chỉ shell) + README.md ghi "moved files to ..." | Folder rỗng để track history rename |

### 📂 Đang ở `claude/pos-system/`

| File | Đề xuất |
|------|---------|
| `TECH_STACK_AUDIT.md` | **GIỮ** ở pos-system (audit của repo đó) + symlink `docs/audits/2026-04-25-pos-system-tech-stack.md` → trỏ tới |

### 📂 Đang ở `orchestrator-ceo/ceos/handovers/`

| File | Đề xuất |
|------|---------|
| `HANDOVER-OPUS-20260425-NIGHT.md` | **GIỮ NGUYÊN** — đúng convention rồi |
| `HANDOVER-OPUS-20260426-MORNING.md` | **GIỮ NGUYÊN** |

### 📂 Đang ở `~/.claude/.../memory/`

| File | Đề xuất |
|------|---------|
| `project_mjolly_packaging.md` | **GIỮ NGUYÊN** |
| `project_passion_link_courses.md` | **GIỮ NGUYÊN** |
| `MEMORY.md` updated | **GIỮ NGUYÊN** |

### 📂 Đang ở `/tmp/`

| File | Đề xuất |
|------|---------|
| `import-tp-final.sql` (+ `.bak`) | **GIỮ ở /tmp/** đến khi import xong, sau đó move sang `docs/data-reviews/2026-04-26-124-tp-import/import.sql` (lưu lịch sử) |

---

## 🎯 ĐỀ XUẤT 3 FOLDER MỚI cần TẠO trong reorg

(v3 chưa có nhưng cần thiết để chứa work hôm nay + tương lai)

```
docs/
├── audits/                  # ⭐ MỚI — báo cáo audit (tech stack, security, perf)
├── plans/                   # ⭐ MỚI — gap analysis, wave plan, roadmap
├── data-reviews/            # ⭐ MỚI — review SP/KH/BOM 1-lần
├── decisions/               # ⭐ MỚI (optional) — decision logs nhỏ không cần ADR
└── templates/               # ⭐ MỚI — prompt templates tái dùng
```

---

## 📚 INDEX.md sẽ ở 3 chỗ

| File index | Vai trò | Auto-load? |
|-----------|---------|-----------|
| `INFORMATION-ARCHITECTURE.md` (root) | ⭐ MAP tối thượng — file này | ❌ (đọc khi quên chỗ) |
| `CLAUDE.md` (root) | Mục lục stack + quick reference task→rule | ✅ (Claude Code auto) |
| `docs/INDEX.md` | Mục lục docs/ — link mọi audit/plan/runbook | ❌ (link trong CLAUDE.md) |
| `~/.claude/.../memory/MEMORY.md` | Memory index của Claude | ✅ (auto session) |
| `orchestrator-ceo/README.md` | Mục lục CEO con + handover history | ❌ (đọc khi cần) |

---

## 🔁 QUY TẮC UPDATE WIKI

- Mỗi lần thêm folder mới trong root hoặc `.claude/` → update bảng A/B/C ở trên
- Mỗi lần thêm naming convention mới → update bảng + checklist
- Mỗi 3 tháng review: có folder nào đã chết, có loại nội dung mới chưa map?
- Khi audit tìm file orphan (không trong bảng) → quyết định move hoặc xoá

---

## 🚨 ANTI-PATTERN (KHÔNG được làm)

| ❌ Anti-pattern | Lý do |
|---|---|
| Tạo file MD ở root mà không phải 1 trong 5: CLAUDE.md / README.md / TASK_LOG.md / INFORMATION-ARCHITECTURE.md / .gitignore | Root sẽ thành "junk drawer" |
| **`rm -rf` file MD bất kỳ** | ⛔ Vi phạm rule TỐI THƯỢNG. Phải `git mv` vào `_archive/` |
| Xoá folder kế thừa mà không archive | ⛔ Mất history quyết định, không truy lại được |
| Tạo `.md` ngẫu nhiên trong `claude/pos-system/` (trừ TECH_STACK_AUDIT) | Làm rối repo code |
| Đặt tên `untitled.md`, `new.md`, `note.md` | Không tìm lại được |
| Copy nội dung nguyên 1 rule sang skill (hoặc ngược lại) | Vi phạm DRY → sửa 1 chỗ quên chỗ kia |
| Tạo memory file dạng `feedback_letri_đừng làm xyz hôm nay.md` | Memory phải tổng quát, không scope ngày |
| **Sai sót mà KHÔNG ghi `docs/lessons-learned/`** | ⛔ Sẽ lặp lại — Claude session sau không biết |
| Báo cáo có % mà không có công thức tính | Vi phạm rule trong CLAUDE.md/16-claude-behavior |
| Đoán fact mà không verify (📖🔍🖥) | Lỗi đã ghi trong lessons-learned 2026-04-26 |

---

> **"Một chỗ duy nhất cho mỗi loại nội dung. Một file duy nhất cho mỗi câu hỏi."**
