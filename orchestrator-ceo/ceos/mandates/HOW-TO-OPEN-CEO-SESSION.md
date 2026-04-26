# HƯỚNG DẪN MỞ SESSION CEO CON (cho Letri)

## Nguyên tắc

- **1 session = 1 CEO con** (Claude Code instance riêng)
- Mỗi CEO có `MANDATE-CX-NAME.md` self-contained, đọc vào là chạy
- Orchestrator Opus (session hiện tại) CHỈ giao việc + tổng hợp báo cáo, không code
- CEO con tự spawn worker Haiku/Sonnet trong session của họ

## Cách mở session CEO con

### Bước 1: Mở terminal mới → chạy `claude`

```bash
cd /Users/letri/Projects/erp-project
claude
```

(hoặc mở tab Claude Code mới trong IDE)

### Bước 2: Paste prompt khởi động

Copy paste đúng prompt sau, thay `CX-NAME` theo CEO muốn active:

```
Bạn là CEO CX-NAME. Đọc mandate và bắt đầu:

@/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/mandates/MANDATE-CX-NAME.md

Sau khi đọc, xác nhận hiểu scope + current state, đề xuất plan Sprint 3 ngắn gọn (10 dòng), chờ tôi duyệt trước khi code.
```

Ví dụ với C1:

```
Bạn là CEO C1 COMMERCE. Đọc mandate và bắt đầu:

@/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/mandates/MANDATE-C1-COMMERCE.md

Sau khi đọc, xác nhận hiểu scope + current state, đề xuất plan Sprint 3 ngắn gọn (10 dòng), chờ tôi duyệt trước khi code.
```

### Bước 3: Duyệt plan → cho CEO chạy

CEO sẽ trả plan. Bạn:
- OK: "Duyệt, bắt đầu"
- Sửa: "Sửa điểm X thành Y, bắt đầu"
- Hỏi thêm: CEO trả lời, lặp lại

### Bước 4: CEO tự spawn worker

Trong session CEO, họ sẽ dùng `Agent` tool để spawn `worker-haiku`, `worker-sonnet`, `explorer`, `reviewer`. Bạn KHÔNG cần can thiệp trừ khi:
- CEO hỏi production-destructive (deploy, migration)
- CEO báo blocked

### Bước 5: Cuối session → CEO báo cáo

CEO trả về format:
```
# CX NAME — Session [date]

## Done · In progress · Blocked · CẦN LETRI APPROVE · CẦN CEO khác · Files touched · Token used · Next session
```

Bạn lưu báo cáo vào:
```
/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/reports/CX-session-YYYY-MM-DD.md
```

## 📋 QUY TẮC GIAO TIẾP QUA TASK_LOG (áp dụng mọi CEO)

Từ 2026-04-20: **Không báo cáo thẳng Letri**. Mọi **xin duyệt / hỏi / đề xuất / blocker / tiến độ** → APPEND entry vào:

```
/Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md
```

Opus đọc TASK_LOG → tự quyết hoặc forward Letri. Letri check khi rảnh, không bị làm phiền liên tục.

**Wiki riêng** cho tài liệu đã hoàn thành (permission catalog, design system, SOP, runbook):
- Local: `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/`
- Hoặc production: `/admin/wiki` (C7 owner)

**Handover snapshot riêng** khi hết token:
- `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/`

3 kênh tách bạch: TASK_LOG (active decision), Wiki (docs), Handovers (session continuity).

### Prompt paste thêm khi mở session CEO

```
QUY TẮC GIAO TIẾP (bắt buộc tuân):

1. KHÔNG báo cáo thẳng Letri. Mọi xin duyệt/hỏi/đề xuất/blocker → APPEND entry vào:
   /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md section "## 🟡 PENDING"
   
   Format entry (đọc đầy đủ rule trong TASK_LOG.md):
   ### [YYYY-MM-DD HH:MM] [CEO_MÃ] [TYPE: XIN_DUYỆT|HỎI|ĐỀ_XUẤT|BLOCKER|TIẾN_ĐỘ] [ID: CX-NNN]
   **Context**: ...
   **Request**: ...
   **Options**: ...
   **Urgency**: LOW|MEDIUM|HIGH|BLOCKER
   **Block until**: ...

2. KHÔNG ghi "việc đã làm xong" vào TASK_LOG — chỉ decision in-flight. Docs hoàn thành → wiki.

3. KHÔNG sửa entry đã ghi — append UPDATE nếu cần.

4. Emergency (production down/security breach/data loss) → vẫn append TASK_LOG đánh dấu [URGENT] VÀ báo Letri thẳng.

5. Sau khi append entry → tiếp tục làm phần không bị block. Chờ Opus RESOLVED để tiếp tục phần bị block.

6. Entry ID tăng dần theo CEO (C1-001, C1-002, ...). Tự track.

Xác nhận hiểu, áp dụng từ turn tiếp theo.
```

---

## 🔄 QUY TẮC KẾ THỪA (áp dụng mọi CEO C1-C9 + Opus Orchestrator)

Mọi CEO phải tự quản lý context + handover trước khi hết token, KHÔNG để session chết đột ngột.

### Prompt paste BẮT BUỘC mỗi khi mở session CEO mới

Letri paste ĐOẠN NÀY cuối prompt khởi động CEO (sau đọc mandate):

```
QUY TẮC KẾ THỪA (bắt buộc tuân):

1. Đọc @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/HANDOVER-PROTOCOL.md để hiểu format.

2. Tự monitor context/token suốt session. Khi 1 trong các dấu hiệu sau xuất hiện → CHỦ ĐỘNG handover:
   - Conversation context ước > 80% (nhiều tool result lớn, message dài)
   - Session đã chạy > 4 giờ thực
   - npx ccusage báo quota tuần < 15%
   - Letri gõ "HANDOVER" hoặc "chuyển session"
   - Lỗi cascade không fix được sau 3 retry

3. Khi handover: DỪNG mọi worker đang spawn, lưu state theo template HANDOVER-PROTOCOL.md vào:
   orchestrator-ceo/ceos/handovers/HANDOVER-[MÃ_CEO]-YYYYMMDD-HHMM.md
   
   Điền đầy đủ: Mandate · Sprint · Done · In-flight · Pending Letri/CEO khác · Files · Next actions · Blocker · Token · Warning.

4. Báo Letri: "Handover done, path: [file], xin mở new session paste handover để tiếp tục."

5. Nếu nhận handover đầu session: đọc mandate + handover + CONTEXT-PACK → tóm tắt 3 dòng Next action → chờ Letri duyệt → chạy từ step 1 của Next actions. KHÔNG lặp lại việc đã Done.

6. KHÔNG commit credential vào handover. Chỉ tham chiếu path ~/.claude/secrets/.

7. Cuối sprint (Friday), tất cả CEO active tạo handover "sprint-close" dù chưa hết token, để Opus orchestrator aggregate trình Letri.
```

### Snippet Letri trigger handover giữa session

```
HANDOVER NGAY.

Dừng worker đang chạy, tạo file:
orchestrator-ceo/ceos/handovers/HANDOVER-[MÃ_CEO]-[YYYYMMDD-HHMM].md

Theo template @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/HANDOVER-PROTOCOL.md

Điền đầy đủ. Báo path file. Sau đó tôi mở new session.
```

### Snippet Letri mở new session sau handover

```
Bạn là [CEO MÃ]. Handover từ session trước. Đọc theo thứ tự:

1. @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/mandates/MANDATE-[MÃ].md
2. @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-[MÃ]-[timestamp].md
3. @/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/CONTEXT-PACK.md

+ Áp dụng QUY TẮC KẾ THỪA như trên.

Tóm tắt Next actions 3 dòng, chờ Letri duyệt, bắt đầu từ step 1. KHÔNG lặp việc đã Done.
```

---

## Danh sách 9 CEO + file mandate

| Mã | Tên | File |
|---|---|---|
| C1 | COMMERCE | [MANDATE-C1-COMMERCE.md](MANDATE-C1-COMMERCE.md) |
| C2 | INTEGRATION | [MANDATE-C2-INTEGRATION.md](MANDATE-C2-INTEGRATION.md) |
| C3 | AI | [MANDATE-C3-AI.md](MANDATE-C3-AI.md) |
| C4 | FINANCE | [MANDATE-C4-FINANCE.md](MANDATE-C4-FINANCE.md) |
| C5 | PEOPLE | [MANDATE-C5-PEOPLE.md](MANDATE-C5-PEOPLE.md) |
| C6 | PLATFORM | [MANDATE-C6-PLATFORM.md](MANDATE-C6-PLATFORM.md) |
| C7 | KNOWLEDGE | [MANDATE-C7-KNOWLEDGE.md](MANDATE-C7-KNOWLEDGE.md) |
| C8 | QA | [MANDATE-C8-QA.md](MANDATE-C8-QA.md) |
| C9 | UX-AUDITOR | [MANDATE-C9-UX.md](MANDATE-C9-UX.md) |

## Thứ tự mở Sprint 3 đề xuất

**Ngày 1-2** (song song 3 session):
- C1 COMMERCE: fix login security + 13 route 404
- C6 PLATFORM: execute S1/S2/S4 + monitoring
- C8 QA: verify + regression sau mỗi deploy

**Ngày 3-4** (thêm 2 session):
- C2 INTEGRATION: Shopee + GHN
- C7 KNOWLEDGE: pgvector + embedding

**Ngày 5+** (thêm 2 session):
- C3 AI: chatbot V3 migration + FnB Advisor v0
- C4 FINANCE: kế toán kép MVP + reconciliation

**Sprint 4**:
- C5 PEOPLE: chatbot nhân viên + workplace

## Quản lý quota Max 20x

- Tổng quota ~240M token/tháng
- Mỗi CEO 1M/tuần → 8M/tuần × 4 tuần = 32M/tháng (13% quota)
- Dư rất nhiều cho emergency, session dài, tinh chỉnh

Kiểm tra token usage:
```bash
npx -y ccusage@latest monthly
```

## Khi CEO fail hay conflict

- CEO A edit file X, CEO B cùng edit → **conflict**: bạn làm trọng tài, quyết một CEO làm trước
- CEO fail sau 2 lần retry → escalate: thêm ngữ cảnh, đổi model cao hơn
- CEO hiểu sai mandate → bạn reply "KHÔNG, đọc lại section X mandate", CEO tự sửa

## Template giao task mới cho CEO con (giữa sprint)

```
[CEO CX], nhiệm vụ bổ sung:

MỤC TIÊU: [1 câu]
INPUT: [file/data cần]
OUTPUT MONG ĐỢI: [format, criteria]
DEADLINE: [time]
CONSTRAINT: [không đụng gì, không deploy]

Xác nhận hiểu và đề xuất plan ngắn trước khi làm.
```

## Quy tắc CEO con không phá

1. KHÔNG tự ý deploy production
2. KHÔNG tự ý chạm database ghi mà không có approve
3. KHÔNG spawn > 3 worker song song cho task đơn giản (overhead)
4. KHÔNG edit file của CEO khác
5. LUÔN báo cáo token used cuối session
6. LUÔN escalate khi không chắc chắn, không đoán mò

---

*Version 1.0 — 2026-04-20. Khi có thay đổi cấu trúc CEO, cập nhật file này + MEMORY.md.*
