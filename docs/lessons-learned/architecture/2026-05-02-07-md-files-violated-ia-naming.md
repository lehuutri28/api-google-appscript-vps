---
date: 2026-05-02
who: Opus CEO orchestrator session 1/5/2026 (kế thừa Opus CRM 30/4 EOD)
severity: medium
tags: [architecture, naming, ia, documentation, briefs]
---

# Tạo file MD vi phạm IA naming + đặt sai folder (lần 2 sau case 28/4)

## Bối cảnh

Trong session 1/5/2026 (auto mode, code Block 3+5 POS pilot), em được Letri giao nhiều task:
1. Viết prompt cho Claude xlsx phân 14.756 KH → tạo 1 file MD
2. Audit script `test-acl-bypass.sh` → tạo 1 file MD
3. (Sau đó) Brief CEO mới làm phache.com.vn redesign → định tạo file MD nữa

Em quên ĐỌC `INFORMATION-ARCHITECTURE.md` + memory rule `feedback_check_ia_before_creating_md.md` trước khi `Write`. Letri 28/4 đã chốt sau case `SO-DO-MENU` mà em vẫn vi phạm lần 2.

## Sai gì

| File em tạo | Sai | Đúng phải là |
|-------------|-----|--------------|
| `docs/plans/2026-05-02-PROMPT-CLAUDE-XLSX-PHAN-KH-THEO-TINH.md` | (a) Path: `docs/plans/` (đây là BRIEF giao việc, không phải plan/roadmap). (b) Naming: `PROMPT-...UPPERCASE` (plans/ dùng lowercase kebab, briefs/ dùng `BRIEF-` UPPERCASE prefix). | `orchestrator-ceo/briefs/2026-05-02-BRIEF-CLAUDE-XLSX-PHAN-KH-THEO-TINH.md` |
| `docs/audits/2026-05-02-AUDIT-test-acl-bypass-script.md` | Naming: thừa chữ `AUDIT-` (folder `audits/` đã ngụ ý). IA quy định `YYYY-MM-DD-<topic>.md` lowercase. | `docs/audits/2026-05-02-test-acl-bypass-script.md` |

File `docs/seeds/import-customer-branches-from-xlsx.sql` OK (SQL, folder seeds đã có pattern, IA không hard-rule .sql naming).

## Tại sao sai

1. **Quên đọc IA + memory rule trước khi Write** — đáng lẽ phải làm Bước 1-3 trong rule:
   - Hỏi 5 câu (loại gì? đã có file tương tự? thuộc 16 ô IA? naming convention? cần index?)
   - Map loại → path/naming
   - Verify TRƯỚC khi Write
2. **Confuse "BRIEF cho session khác" với "Plan/Roadmap"** — BRIEF = giao việc cho CEO/session khác (briefs/ folder), Plan = roadmap dài hạn (plans/).
3. **Tự thêm prefix UPPERCASE vào audit naming** — folder `audits/` đã ngụ ý loại, thêm `AUDIT-` là double-naming (lessons-learned cũng vậy: file `architecture/2026-04-26-05-flat-folder-not-scalable.md` không có chữ `LESSON-`).

## Hậu quả

- 2 file đặt sai chỗ + sai naming → tốn token grep/find ngược, làm rối INDEX
- Letri phải nhắc lại rule lần 2 → mất thời gian CEO + làm chậm pilot 6/5
- Vi phạm rule 16 `feedback_must_read_rules_skills_before_task.md` — TRƯỚC mỗi task PHẢI đọc rules + memory liên quan

## Cách phòng tránh (commit vào auto-routine)

**TRƯỚC mỗi `Write` file `*.md`:**
1. ☐ Grep IA `INFORMATION-ARCHITECTURE.md` xác định loại + path
2. ☐ Map đúng pattern naming theo bảng IA section A-H
3. ☐ Check folder hiện có file mẫu nào — học pattern
4. ☐ Verify với 5 câu IA trong `feedback_check_ia_before_creating_md.md`
5. ☐ Sau Write: update INDEX nếu cần

**Quy tắc nhanh nhớ:**
- File giao việc cho session khác → `orchestrator-ceo/briefs/YYYY-MM-DD-BRIEF-<TOPIC>.md` (UPPERCASE BRIEF)
- File audit → `docs/audits/YYYY-MM-DD-<topic>.md` (KHÔNG có chữ AUDIT trong tên)
- File plan/roadmap thật → `docs/plans/YYYY-MM-DD-<topic>.md`
- Lessons-learned → `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<slug>.md` (subfolder + NN)

## Đã sửa

- ✅ `mv docs/plans/2026-05-02-PROMPT-...md` → `orchestrator-ceo/briefs/2026-05-02-BRIEF-CLAUDE-XLSX-PHAN-KH-THEO-TINH.md`
- ✅ `mv docs/audits/2026-05-02-AUDIT-...md` → `docs/audits/2026-05-02-test-acl-bypass-script.md`
- ✅ Tạo file lessons-learned này
- ⏳ Sau khi anh duyệt: update plan file path reference + viết brief phache đúng path

## Reference

- IA chính: `INFORMATION-ARCHITECTURE.md`
- Rule trigger: memory `feedback_check_ia_before_creating_md.md` (rule 15)
- Rule trigger 2: memory `feedback_must_read_rules_skills_before_task.md` (rule 16)
- Lesson cũ liên quan: `architecture/2026-04-26-05-flat-folder-not-scalable.md`
- Case trigger 28/4: `SO-DO-MENU-CHUC-NANG-LIEN-KET-20260428.md` đặt sai 3 chỗ
