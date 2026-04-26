# CEO Con — 7 Sub-Orchestrator

> Mỗi CEO con là một sub-orchestrator chuyên trách 1 bounded context.
> Orchestrator chính (Opus, tôi) điều phối 7 CEO, không tự code.
> Gói Max 20x ($200) — quota ~60-100M token/tuần → dư cho 8M/tuần target.

## Danh sách 7 CEO con

| Mã | Tên | Bounded Context | Model chủ lực | Budget/tuần |
|---|---|---|---|---|
| **C1** | CEO-COMMERCE | POS · SP · Kho · Đơn hàng · Online · CRM · Bảng giá | Sonnet 4.6 | 1M |
| **C2** | CEO-INTEGRATION | Marketplace · Payment · Shipping · HĐĐT · Zalo OA · SMS | Sonnet 4.6 | 1M |
| **C3** | CEO-AI | Chatbot V3 · RAG · FnB Advisor · AI Content | Opus 4.7 | 1M |
| **C4** | CEO-FINANCE | Kế toán kép · Đối soát · Báo cáo · HĐĐT logic | Sonnet 4.6 | 1M |
| **C5** | CEO-PEOPLE | HR 8 mod · Workplace · LMS nội bộ · Chatbot NV | Sonnet 4.6 | 1M |
| **C6** | CEO-PLATFORM | VPS · Docker · Nginx · Security · Monitoring · Multi-tenant | Opus 4.7 | 1M |
| **C7** | CEO-KNOWLEDGE | Wiki KB · Second Brain · SOP · Obsidian pipeline | Sonnet 4.6 | 1M |
| **C8** | CEO-QA | Browser E2E testing · Feature verification · Regression · Bug hunt | Sonnet 4.6 | 1M |
| **C9** | CEO-UX-AUDITOR | Pure orchestrator · Click test UI · Audit responsive desktop/iPad/mobile · Giao CEO sửa | Sonnet 4.6 | 1M |

**Tổng:** 9M token/tuần cho 9 CEO + 1M Opus = **10M/tuần** (≈ 40M/tháng).

> **Phân công**: C1-C7 code **cả BE + FE module của mình**. C6 infra. C8 functional audit. C9 UX audit (KHÔNG code).

## Stagger schedule (tránh rate-limit 5h window)

| Tuần | Active CEO | Idle |
|---|---|---|
| W1 (Sprint 1) | C1, C6, C7 | C2, C3, C4, C5, C8 |
| W2 (Sprint 2) | C1, C2, C6, C7, **C8** | C3, C4, C5 |
| W3 (Sprint 3) | C2 cont, C4, C1 fix, C8 regress | C3, C5, C6, C7 maint |
| W4 (Sprint 4) | C3, C7, C4 cont, C8 regress | C1, C2 maint, C5, C6 maint |
| W5+ | C5, C8 regress, tất cả bảo trì | — |

> **C8-QA chạy mỗi sprint** — cross-cutting, verify output của các CEO khác trước khi ship production.

## Nguyên tắc vàng (7 CEO phải tuân)

1. **Scope in/out rõ** — không đụng module của CEO khác, phải xin contract
2. **Haiku volume 60%** — mọi task lặp lại/format/parse ép Haiku
3. **Sonnet business logic 35%** — mặc định
4. **Opus 5%** — chỉ khi kiến trúc hoặc escalation
5. **Auto-review trước khi nộp** — không trả rác cho Opus-orchestrator
6. **Context pack cố định** — inject `CONTEXT-PACK.md` đầu mỗi spawn để cache hit
7. **Report format chuẩn** — theo `DISPATCH-PROTOCOL.md`

## Protocol spawn CEO con

```
Opus orchestrator → Agent(worker-sonnet | worker-opus)
  prompt = CONTEXT-PACK + MISSION + BACKLOG + BUDGET + SUCCESS_CRITERIA
```

CEO con trả về:
```
## Done
## Blocked
## Decision needed (Opus duyệt hay escalate Letri)
## Token used: haiku X / sonnet Y / opus Z
## Next sprint recommendation
```

## File tham chiếu

- `CONTEXT-PACK.md` — context chung (F&B, VPS, stack, paths, URLs)
- `KICKOFF-SPRINT-1.md` — plan sprint 1 cụ thể
- `c1-commerce.md` → `c7-knowledge.md` — spec chi tiết từng CEO (tạo khi cần)
