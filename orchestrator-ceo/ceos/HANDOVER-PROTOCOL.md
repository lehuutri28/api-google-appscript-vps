# HANDOVER PROTOCOL — Tính kế thừa CEO

> Mọi CEO (Opus orchestrator + C1-C9) phải handover trước khi hết token/context để new session tiếp tục không sai logic.

## Khi nào handover

- Conversation context > 80% cửa sổ (>800k token)
- Task chạy > 4 giờ thực
- Letri yêu cầu chuyển session
- `npx ccusage` báo quota tuần < 15%
- Lỗi cascade không fix sau 3 retry

## Template snapshot

Lưu tại `orchestrator-ceo/ceos/handovers/HANDOVER-[CEO]-YYYYMMDD-HHMM.md`:

```markdown
# HANDOVER — [CEO] — [date time]

## Mandate
@/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/mandates/MANDATE-CX.md

## Sprint
Sprint X · Day Y/7 · Range [date]→[date]

## Done session này
- [task cụ thể + file:line nếu có]
- [task 2]

## In-flight (đang dở)
- [task] ở bước [X] · file edit: [path] · worker spawn: [id/status]
- [task 2]

## Pending Letri duyệt
- [ ] [câu hỏi/action cụ thể]

## Pending CEO khác
- [ ] C_: [task chờ]

## File tạo/sửa session này
- path/to/file1
- path/to/file2

## Next actions (new session làm tiếp ngay)
1. [bước 1]
2. [bước 2]
3. [bước 3]

## Known blocker + workaround
- [blocker]: [cách né]

## Token used
- Model: Sonnet/Opus · calls: N · ~X tok

## Warning / gotcha
- [bài học / bug chưa fix / edge case]
```

## Snippet Letri mở new session

```
[CEO X] Handover từ session trước. Đọc theo thứ tự:

1. Mandate: @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/mandates/MANDATE-CX.md
2. Handover: @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-CX-YYYYMMDD-HHMM.md
3. CONTEXT-PACK: @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/CONTEXT-PACK.md

Xác nhận đã đọc → tóm tắt next action 3 dòng → bắt đầu từ step 1 của Next actions. Nếu có gì không rõ, hỏi Letri trước khi code.
```

## Handover Opus orchestrator (đặc biệt)

Opus điều phối 9 CEO, mất context = mất trace toàn bộ. Snapshot bổ sung:

```markdown
## Trạng thái 9 CEO (bắt buộc có khi Opus handover)

| CEO | Session Letri đã mở? | Đang làm gì | Pending approve |
|-----|----------------------|-------------|-----------------|
| C1  | Yes/No              | ...         | ...             |
| C2  | Yes/No              | ...         | ...             |
| ... | ...                 | ...         | ...             |

## Quyết định kiến trúc đã chốt session này
- [decision + rationale]

## Memory updates session này
- [file memory mới tạo/sửa]
```

## Quy tắc chống mất data

- **KHÔNG** xóa handover cũ — archive vào `orchestrator-ceo/ceos/handovers/archive/` sau 30 ngày
- **KHÔNG** để credential trong handover (tham chiếu path `~/.claude/secrets/` thôi)
- **KHÔNG** viết PII khách hàng trong handover
- **LUÔN** commit handover vào git (nếu có repo) để có version history

## Monitoring token

Lệnh check nhanh cho Letri:
```bash
npx -y ccusage@latest blocks --token-limit max
```
Nếu báo < 15% quota 5h-window → trigger handover.

## Giữ tính kế thừa xuyên sprint

Mỗi cuối sprint (Friday review), tất cả CEO active tạo handover "sprint-close" → Opus aggregate → Letri review. Tuần sau Sprint mới, CEO nhận handover sprint trước + KICKOFF-SPRINT-X.md.

---

*Version 1.0 — 2026-04-20. Áp dụng cho mọi CEO. Không handover = sai protocol.*
