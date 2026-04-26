# ROUTING MATRIX - Map Task → Model

> Tham chiếu nhanh cho orchestrator. Đọc khi cần quyết định model cho task cụ thể.

---

## WORKER STACK — 3 TIER (đọc trước)

| Tier | Worker | Chi phí | Dùng khi |
|------|--------|---------|----------|
| **0 — LOCAL** | LM Studio Gemma 3n E4B (localhost:1234) | $0 | Title case, dấu TV, classify, parse batch nhỏ |
| **1 — ANTIGRAVITY** | Gemini Flash / Pro Low / Pro High / Claude Thinking | $0 (gói Ultra) | Task không cần Bash/Edit repo, output file text/JSON |
| **2 — CLAUDE CODE** | Haiku / Sonnet / Opus | Tốn quota Max | Task PHẢI có Bash/Edit trực tiếp repo local |

**Rule #1:** Ưu tiên Tier 0 → Tier 1 → Tier 2. Không gọi Tier 2 khi Tier 0/1 đủ sức.

**Antigravity model selection:**
- Gemini 3 Flash → task đơn giản <5 phút (thay Haiku)
- Gemini 3.1 Pro Low → task vừa 5-20 phút (thay Sonnet)
- Gemini 3.1 Pro High → task phức tạp 20-60 phút (thay Opus)
- Claude Sonnet/Opus Thinking → debug sâu + thinking chain (unique, không thay thế)

---

## Decision Tree

```
Task mới đến
│
├─ Đã có trong cache? ─────────→ Trả từ cache (0 token)
│
├─ Task < 30 giây làm tay được? ─→ Orchestrator tự làm, không spawn
│
├─ Cần Bash / Edit file repo? ──→ CLAUDE CODE (Tier 2)
│
├─ Task lặp lại / format / classify nhỏ?
│   └─→ LM STUDIO (Tier 0) → fallback Antigravity Gemini Flash
│
├─ Task không cần shell, output là text/JSON/MD?
│   ├─ Đơn giản (<5 phút) ────→ ANTIGRAVITY Gemini Flash (Tier 1)
│   ├─ Vừa (5-20 phút) ───────→ ANTIGRAVITY Gemini Pro Low (Tier 1)
│   └─ Phức tạp (>20 phút) ───→ ANTIGRAVITY Gemini Pro High / Claude Thinking (Tier 1)
│
└─ Không rõ? ─→ CLAUDE CODE Sonnet 4.6 (Tier 2, an toàn nhất)
```

---

## Bảng phân loại đầy đủ

### TIER 0 — LM Studio Gemma 3n E4B (localhost:1234) — FREE

| Task | Ghi chú |
|------|---------|
| Title case hàng loạt tên SP | Nhanh ~2s/batch |
| Thêm dấu tiếng Việt | Fallback regex + Gemma |
| Classify enum 3-5 class (productType...) | context < 4K |
| Parse CSV/JSON → structured | Đơn giản, không nested sâu |
| Commit message ngắn | Template |
| Tóm tắt log 1-2 dòng | |

**Không dùng:** business logic, context >4K, tool use, code phức tạp

---

### TIER 1 — Antigravity (FREE gói Ultra Google)

| Task | Model Antigravity | Thay thế |
|------|------------------|----------|
| Batch seed FAQ, generate boilerplate | Gemini 3 Flash | Haiku |
| QA data batch lớn (>100 items) | Gemini 3 Flash | Haiku |
| Format JSON/Markdown, validate | Gemini 3 Flash | Haiku |
| Code feature/UI component | Gemini 3.1 Pro Low | Sonnet |
| Viết tài liệu dài, User Guide | Gemini 3.1 Pro Low | Sonnet |
| Phân tích báo cáo, rút insight | Gemini 3.1 Pro Low | Sonnet |
| Kiến trúc DB schema phức tạp | Gemini 3.1 Pro High | Opus |
| Audit hệ thống >5 file | Gemini 3.1 Pro High | Opus |
| Review security/performance sâu | Gemini 3.1 Pro High | Opus |
| MISA compare, research external | Gemini 3.1 Pro High | Opus |
| Debug đa layer + thinking chain | Claude Sonnet Thinking | — unique |
| Architect + reasoning dài (>60p) | Claude Opus Thinking | — unique |
| Backup khi quota hết | GPT-OSS 120B | — |

**Không làm được:** Bash, Edit file repo, SSH VPS, psql trực tiếp

---

### TIER 2 — CLAUDE CODE (tốn quota Max)

### HAIKU 4.5 (Tier 2 - 60% volume Claude Code)

| Task | Subagent | Lý do |
|---|---|---|
| Phân loại email/ticket nhân viên | worker-haiku | Classification |
| FAQ chatbot có knowledge base | worker-haiku | Lookup |
| Parse sao kê ngân hàng (PDF/CSV) | worker-haiku | Pattern matching |
| Trích xuất số tiền/ngày/mã GD | worker-haiku | Extraction |
| Format JSON/clean data | worker-haiku | Rule-based |
| Validate input (email, phone, MST) | worker-haiku | Regex |
| Sinh DTO/entity/migration NestJS | worker-haiku | Boilerplate |
| SQL CRUD đơn giản | worker-haiku | Template |
| n8n function node ngắn (<20 dòng) | worker-haiku | Snippet |
| Map field giữa 2 API response | worker-haiku | Transform |
| Tóm tắt log thành 2-3 dòng | worker-haiku | Summarize |
| Sinh test case từ user story | worker-haiku | Template |
| Phân loại giao dịch theo keyword | worker-haiku | Tagging |
| Match GD ngân hàng ↔ hóa đơn | worker-haiku | Compare |
| Format dữ liệu thành bảng Excel | worker-haiku | Format |
| Trả lời nhân viên qua chatbot | worker-haiku | Conversation |
| Search/grep codebase | explorer | Search |

### SONNET 4.6 (Tier 2 - 35% volume)

| Task | Subagent | Lý do |
|---|---|---|
| Code NestJS service có business logic | worker-sonnet | Reasoning |
| Code Next.js component có state | worker-sonnet | UI + logic |
| SQL phức tạp (JOIN, CTE, window) | worker-sonnet | Reasoning |
| Workflow n8n 5-15 node | worker-sonnet | Multi-step |
| Function n8n phức tạp (logic nhiều nhánh) | worker-sonnet | Logic |
| Hiểu yêu cầu nhân viên → đề xuất fix | worker-sonnet | Comprehension |
| Sinh patch code sửa bug rõ ràng | worker-sonnet | Code gen |
| Code review PR size vừa | reviewer | Review |
| Lập kế hoạch Excel có cấu trúc | worker-sonnet | Planning |
| Phân tích báo cáo → rút insight | worker-sonnet | Analysis |
| Sinh CEO/Manager Report định kỳ | worker-sonnet | Synthesis |
| Đối soát MISA ↔ Bank (edge case) | worker-sonnet | Reasoning |
| Tích hợp pgvector RAG | worker-sonnet | Implementation |
| Refactor 50-200 dòng | worker-sonnet | Refactor |
| Debug bug rõ ràng 1-2 file | worker-sonnet | Debug |
| Review UX flow + đề xuất | worker-sonnet | UX reasoning |
| Sinh hướng dẫn sử dụng module | worker-sonnet | Documentation |

### OPUS 4.7 (Tier 3 - 5% volume) - CHỈ KHI THẬT SỰ CẦN

| Task | Subagent | Lý do |
|---|---|---|
| Thiết kế kiến trúc module mới | worker-opus | Architecture |
| Schema DB phức tạp (>20 entity) | worker-opus | Complex design |
| Refactor lớn xuyên >5 file | worker-opus | Multi-file reasoning |
| Debug bug xuyên nhiều layer | worker-opus | Root cause |
| Migration DB lớn (đổi schema + data) | worker-opus | High-risk |
| Tối ưu performance (slow query, leak) | worker-opus | Deep analysis |
| Security audit code | worker-opus | Critical thinking |
| FnB Advisor sinh business plan PDF | worker-opus | Strategic |
| Phân tích chiến lược kinh doanh | worker-opus | High-level |
| Roadmap quý/năm | worker-opus | Vision |
| Vấn đề tuân thủ pháp lý + tech | worker-opus | Cross-domain |

## Tín hiệu escalate (nâng tier)

Khi nào cần escalate từ Haiku → Sonnet:
- Output không đủ ngữ cảnh, sai semantic
- Cần hiểu business rule phức tạp
- Yêu cầu reasoning đa bước

Khi nào cần escalate từ Sonnet → Opus:
- Sonnet lặp lại lỗi sau 1 lần re-prompt
- Task đụng chạm >3 module/file
- Quyết định ảnh hưởng kiến trúc dài hạn
- Yêu cầu phân tích tradeoff phức tạp

## Tín hiệu downgrade (hạ tier)

Khi nào dùng Haiku thay vì Sonnet:
- Task có template rõ ràng, lặp lại
- Volume cao (>10 task tương tự/giờ)
- Output chỉ cần đúng format, không cần insight

Khi nào dùng Sonnet thay vì Opus:
- Đã có kiến trúc/plan từ trước
- Chỉ cần implement theo spec rõ ràng
- Không có rủi ro production
