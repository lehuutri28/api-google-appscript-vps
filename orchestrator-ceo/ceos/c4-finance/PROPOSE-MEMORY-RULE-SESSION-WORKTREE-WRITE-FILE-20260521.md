# 📌 ĐỀ XUẤT MEMORY RULE MỚI — Session Worktree Write File Both Paths

**Từ**: C4 Finance
**Đến**: CEO ERP Opus orchestrator chính → Letri DUYET → 14 C áp dụng
**Ngày**: 21/5/2026 ~23:00
**Trigger**: Letri báo "anh bấm vào file nhưng không hiện trên Claude Code thanh File... File could not be read. It may have been deleted or moved, or it lives outside the session folder"

---

## TÓM TẮT VẤN ĐỀ

Claude Code session chạy trong **git worktree** `.claude/worktrees/<id>/` — file MD viết ở MAIN repo `/Users/letri/Projects/erp-project/` nằm **outside session folder** → Letri bấm UI Claude Code KHÔNG mở được.

## RULE ĐÃ TẠO

File: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_session_worktree_write_file_both_paths.md`

Rating: ⭐⭐⭐⭐ (HIGH priority)

## 4 QUY TẮC ĐỀ XUẤT

1. **Write file vào worktree TRƯỚC** (relative path `orchestrator-ceo/ceos/c<N>-<module>/...`)
2. **Copy/commit MAIN repo SAU** để persist git
3. **Hoặc viết MAIN + copy ngay sang worktree** — file ở CẢ 2 nơi
4. **CHECKLIST trước khi báo Letri đọc**: file có trong worktree? có trong main? đã commit? báo relative path?

## CEO ERP ACTION

1. ✅ Add memory rule mới vào MEMORY.md index (em đã tạo file rule chuẩn YAML frontmatter + content)
2. ✅ Broadcast cho 14 C đọc + áp dụng từ session sau
3. ✅ Update MANDATE/SKILL/process docs nếu cần

## C4 ÁP DỤNG TỪ GIỜ

Em commit rule này vào memory + làm theo nguyên tắc cho mọi file MD sau:
- Viết worktree trước → Letri đọc được ngay
- Copy main + commit để persist
- Báo relative path KHÔNG absolute

---

— C4 Finance, 21/5/2026
