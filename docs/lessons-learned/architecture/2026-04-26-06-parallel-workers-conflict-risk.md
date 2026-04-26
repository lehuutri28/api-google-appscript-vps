---
date: 2026-04-26
who: Opus orchestrator
severity: high
tags: [orchestration, parallel-workers, git-conflict, scope]
---

# Spawn 4 worker song song có nguy cơ commit chồng chéo

## Bối cảnh
Letri yêu cầu "tăng tốc lên giao làm cho xong các phần bảo mật và còn thiếu của skills và rule". Em spawn ngay 4 worker-sonnet background song song:
- Worker A: tạo rules 17-19 + skills mới
- Worker B: cleanup 7 cross-link
- Worker C: safe-deploy script + hooks
- Worker D: RLS template + ADR 0005

## Sai gì
Mỗi worker khi xong sẽ `git add -A && git commit`. Vấn đề:
- Worker chạy SAU sẽ stage TẤT CẢ changes của worker trước (vì `git add -A` không có scope)
- Commit message worker C có thể chứa changes của worker A (lẫn lộn không track được "ai làm gì")
- 2 worker sửa cùng 1 file (vd worker B sửa rules/01-security.md, worker A đọc rules/01 để link) → race condition
- Verified: Worker B đã start sửa rules/01 + rules/02 trước khi bị kill — Worker A đang đọc cùng file

Letri phát hiện ngay: **"giao việc không để xung đột làm hỏng code"**.

## Hậu quả
- Em phải kill 3 worker B/C/D giữa chừng
- Revert 2 file Worker B đã touch (rules/01, rules/02)
- Worker A tiếp tục bình thường (1 mình, không conflict)
- Mất ~5 phút worker B/C/D đã chạy + thời gian em fix

## Nguyên nhân gốc
1. Em hiểu sai "tăng tốc" = song song hoá. Sự thật "tăng tốc" có thể = bỏ ceremony, làm tuần tự nhanh hơn
2. Không có **file scope discipline**: mỗi worker phải khai báo file sẽ touch, em check overlap trước
3. Không dùng git worktree để isolate worker
4. Worker AI tự `git add -A` thay vì add chỉ file mình tạo

## Fix
- Kill 3 worker → keep 1 worker A
- Revert touched files của worker B
- Sau A xong → spawn B → C → D **TUẦN TỰ** (mỗi worker chờ worker trước commit xong)

## CÁCH TRÁNH LẶP

**Quy tắc giao việc song song (BẮT BUỘC):**

1. **Chỉ song song nếu CHẮC CHẮN file scope KHÔNG OVERLAP:**
   - Worker A tạo file MỚI X, Worker B tạo file MỚI Y → OK song song
   - Worker A SỬA file Z, Worker B đọc + link tới file Z → KHÔNG song song
   - Khi không chắc → giao TUẦN TỰ

2. **Mỗi worker prompt PHẢI có "FILE SCOPE":**
   ```
   FILE SCOPE (worker BẮT BUỘC chỉ touch các file sau):
   - .claude/rules/17-file-upload.md (CREATE)
   - .claude/rules/18-websocket.md (CREATE)
   - docs/threat-models/README.md (CREATE)
   KHÔNG SỬA file ngoài scope. Nếu cần đọc file khác để link → chỉ READ, không EDIT.
   ```

3. **Worker stage CHỈ file mình tạo, không `git add -A`:**
   ```
   git add <file1> <file2> <file3>  # explicit list
   # KHÔNG: git add -A  ← stage cả changes worker khác
   ```

4. **Kiểm tra trước khi spawn N worker song song:**
   - Liệt kê file mỗi worker sẽ touch
   - Tính union → nếu có overlap → TUẦN TỰ thay song song
   - Nếu không overlap → song song OK

5. **Pattern an toàn nhất: DUY NHẤT 1 worker song song, các worker khác chờ:**
   - Worker N+1 chờ Worker N commit xong rồi mới spawn
   - Slow hơn ~30% nhưng KHÔNG conflict
   - Áp dụng khi giao việc liên quan đến cùng codebase/folder

6. **Hook đề xuất:** `.claude/hooks/pre-commit/07-check-worker-scope.sh` — khi worker AI commit, verify staged files trong scope đã khai báo

## Reference
- Killed worker IDs: a26b579f6596b26b4 (B), aa7dfb8593fce15c3 (C), a042d0f3ee07460dd (D)
- Active worker: aadd0fd2e263726c3 (A — tiếp tục)
- Letri quote: "giao việc không để xung đột làm hỏng code"

## Lesson liên quan
- `2026-04-26-05-flat-folder-not-scalable.md` — design không nghĩ scale
- `deploy/2026-04-26-repeat-deploy-mistakes-3-violations.md` — không follow rule có sẵn
