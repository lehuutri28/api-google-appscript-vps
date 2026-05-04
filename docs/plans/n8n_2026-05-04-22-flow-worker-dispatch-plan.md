# Worker Dispatch Plan — 22 flow ERP automation

**Date**: 2026-05-04
**Author**: C11 N8N AUTOMATION
**Reference**: `n8n_2026-05-04-flow-erp-gap-analysis.md`
**Status**: DRAFT — chờ Letri duyệt thứ tự + cấp brief

---

## 1. Quy tắc chia thợ (theo `skill_worker_dispatch_playbook`)

| Tier | Worker | Khi dùng | Cost / flow |
|---|---|---|---|
| 🟢 Tier 0 | worker-haiku 4.5 | Boilerplate, format JSON đơn giản, cron template | ~$0.01-0.05 |
| 🟡 Tier 1 | worker-sonnet 4.6 | n8n workflow chuẩn, transform + API + DB | ~$0.10-0.30 |
| 🔴 Tier 2 | worker-opus 4.7 | Integration phức tạp, multi-layer, sàn TMĐT | ~$0.50-1.50 |
| ⚡ Tier Antigravity | Gemini Flash / Claude (free) | Long analysis, draft prompt AI | $0 (chậm) |

---

## 2. Phân loại 22 flow theo độ phức tạp

### 🟢 Nhóm SIMPLE (Haiku — 8 flow, cron + alert) — 12-16h

| # | Flow | Mô tả | ETA | Worker |
|---|---|---|---|---|
| W1 | wf-53 RFM scoring | Cron 3h → SELECT order count + sum → UPDATE customer_segments.rfm_score | 2h | haiku |
| W2 | wf-54 Care reminder 7d/30d/60d | Cron 6h → tìm khách mua N ngày trước → gửi Zalo | 2h | haiku |
| W3 | wf-57 HACCP daily check | Cron 22h → đếm log HACCP today → alert Telegram nếu thiếu | 1h | haiku |
| W4 | wf-66 Stock audit reminder | Cron daily 8h → flag branch chưa audit > 90 ngày | 1h | haiku |
| W5 | wf-65 Asset warranty alert | Cron weekly → SELECT assets WHERE warranty < 30d | 1h | haiku |
| W6 | wf-64 Certificate alert | Cron daily → SELECT certificates WHERE expiry 30/60/90d | 2h | haiku |
| W7 | wf-67 LMS reminder học viên | Cron 8h → khách enrolled chưa hoàn thành 7d → push | 2h | haiku |
| W8 | wf-72 Daily waste report | Cron 23h → SUM waste today → KPI lãng phí Telegram | 1h | haiku |

### 🟡 Nhóm MEDIUM (Sonnet — 11 flow, transform + integration) — 30-40h

| # | Flow | Mô tả | ETA | Worker |
|---|---|---|---|---|
| W9 | wf-55 PO auto from low-stock | Trigger low-stock event → lookup giá NCC → tạo PO draft | 4h | sonnet |
| W10 | wf-56 MRP daily plan | Cron 5h → tổng nhu cầu SP → công thức BOM → list NL cần | 5h | sonnet |
| W11 | wf-58 E-invoice auto issue | Event order.completed → call eInvoice API → save | 4h | sonnet |
| W12 | wf-59 Cashbook end-of-day | Cron 23h → SUM POS sales + cashier closes → đối soát cashbook | 3h | sonnet |
| W13 | wf-60 Online order webhook | Webhook landing → validate → create order ERP | 3h | sonnet |
| W14 | wf-61 Shipping adapter | Event order.ready → GHN/GHTK API → save tracking | 5h | sonnet |
| W15 | wf-62 HR attendance sync | Cron 0h+12h → Google Sheet ↔ ERP attendance | 4h | sonnet |
| W16 | wf-63 Payment request overdue | Cron 8h+14h → flag PR > 24h chưa duyệt → Telegram lead | 2h | sonnet |
| W17 | wf-68 Returns auto-approve | Event return.created → check rule → auto-approve hoặc escalate | 3h | sonnet |
| W18 | wf-69 CMMS schedule + alert | Cron 7h → schedule maintenance + flag overdue task | 3h | sonnet |
| W19 | wf-70 Manufacturing cost recompute | Event NL price update → recalc BOM cost → broadcast | 3h | sonnet |

### 🔴 Nhóm COMPLEX (Opus — 3 flow integration sàn TMĐT) — 18-24h

| # | Flow | Mô tả | ETA | Worker |
|---|---|---|---|---|
| W20 | wf-50 Shopee sync orders | Webhook + 30-min cron → poll Shopee API → map → ERP order | 8h | **opus** |
| W21 | wf-51 Lazada sync orders | Tương tự Shopee, schema khác | 8h | opus |
| W22 | wf-52 Tiki sync orders | Tương tự, schema khác nữa | 6h | opus |

→ Lý do dùng Opus: 3 sàn có schema phức tạp (variant, promotion, fulfillment status), HMAC sign, retry rate-limit, idempotency key — cần reasoning đa lớp.

---

## 3. Tổng cost ước tính

| Tier | Số flow | Effort | Token | Cost USD | VND ~ |
|---|---|---|---|---|---|
| Haiku | 8 | 12-16h | ~80k | $0.40 | 10k |
| Sonnet | 11 | 30-40h | ~350k | $3.50 | 90k |
| Opus | 3 | 18-24h | ~120k | $4.50 | 115k |
| **Tổng** | **22** | **60-80h** | **~550k** | **$8.40** | **~215k VND** |

So với thuê dev ngoài: 1 dev viết 22 flow = 6-8 tuần × 5tr/tuần = **30-40tr VND**.
→ AI dispatch tiết kiệm ~99%.

---

## 4. Roadmap dispatch (4 batch)

### Batch 1 — Tuần 1 (CRITICAL sàn TMĐT)
- Spawn **1 opus** build wf-50 Shopee → test → handover wf-51 Lazada → wf-52 Tiki
- Lý do tuần tự (KHÔNG parallel): 3 sàn chia sẻ pattern HTTP retry + idempotency, học từ wf-50 áp wf-51/52

### Batch 2 — Tuần 2 (HIGH vận hành — 8 flow medium)
- Spawn **3 sonnet song song**: 
  - sonnet-A: wf-55 PO + wf-56 MRP + wf-70 Manuf cost (cụm sản xuất)
  - sonnet-B: wf-58 einvoice + wf-59 cashbook + wf-63 PR overdue (cụm tài chính)
  - sonnet-C: wf-60 online order + wf-61 shipping + wf-62 HR attendance (cụm vận hành)

### Batch 3 — Tuần 3 (MEDIUM — 3 flow còn lại + 8 simple)
- Spawn **2 sonnet** song song: 
  - sonnet-D: wf-57 HACCP + wf-68 returns + wf-69 CMMS
- Spawn **2 haiku** song song:
  - haiku-A: wf-53 RFM + wf-54 care + wf-72 waste + wf-67 LMS reminder
  - haiku-B: wf-64/65/66 certificate/warranty/audit alert (3 cron đơn giản)

### Batch 4 — Tuần 4 (consolidate)
- C11 (em) review tất cả 22 flow
- Test integration end-to-end
- Tạo `orchestrator-ceo/wiki/integration/N8N-WORKFLOW-CATALOG.md` documentation

---

## 5. Quy trình BẮT BUỘC mỗi worker (theo MANDATE-C11 + skill n8n-workflow)

Mỗi worker khi nhận brief:
1. Đọc `MANDATE-C11-N8N-AUTOMATION.md`
2. Đọc `.claude/skills/n8n-workflow/SKILL.md`
3. Đọc 3 lesson liên quan: `n8n_2026-04-28-postgres-queryreplacement-array-trap.md`, `n8n_2026-05-01-dangling-node-reference-after-rename.md`, `n8n_2026-05-02-c11-multiple-ia-violations.md`
4. APPEND TASK_LOG audit-pre-code (10 bước)
5. Build workflow JSON local + validate (0 error, 0 FB-specific)
6. Bật retry + onError cho mọi node có thể fail (lesson 4/5 V4 down 429)
7. Save vào `claude/pos-system/n8n/workflows/n8n_wf-NN-<slug>.json`
8. Worker viết spec MD vào `orchestrator-ceo/wiki/integration/N8N-NN-<slug>-SPEC.md` (CHỈ sau khi Letri test OK + active)
9. Worker tự test 5 case payload trước handover
10. APPEND TASK_LOG kết quả + commit branch riêng `n8n/<NN>-<slug>`

---

## 6. Brief paste-ready cho mỗi worker (em soạn sẵn)

C11 (em) sẽ tạo **22 brief MD** trong `orchestrator-ceo/briefs/` mỗi flow 1 file, format:

```
2026-05-XX-BRIEF-N8N-wf-NN-<slug>.md
├── Mục tiêu nghiệp vụ
├── Trigger (cron/webhook/event)
├── Input contract (JSON schema)
├── Output contract
├── ERP API endpoint cần gọi
├── DB schema dùng
├── Edge case handling
├── Test plan 5 case
└── Lesson cần đọc trước
```

Worker chỉ cần **đọc brief + làm theo**. Em đảm bảo brief đủ context để worker không cần hỏi lại.

---

## 7. Câu hỏi chờ Letri quyết

1. **OK roadmap 4 batch** (Wave A → B + C → D)?
2. **Em soạn 22 brief trước** (mất em ~3-4h) hay **soạn theo từng batch**?
3. Worker dispatch dùng quota của em (Sonnet) hay anh muốn em dùng **Antigravity** (Gemini free, chậm)?
4. Letri có muốn em **spawn worker LIVE** ngay hôm nay (Batch 1 — wf-50 Shopee), hay **đợi anh duyệt brief từng cái**?

---

## 8. Lưu ý security (theo MANDATE-C11)

- Mỗi worker đọc credential qua **n8n credential ID**, KHÔNG paste token
- KHÔNG động flow active (V4, OA Zalo, CARE-24H, chatbot-zalo-thinhphatviet)
- KHÔNG tự active workflow — Letri tự bật
- Mọi commit qua branch riêng `n8n/<NN>-<slug>`, KHÔNG đè branch CEO khác

---

*C11 N8N AUTOMATION — Worker Dispatch Plan v1 — 2026-05-04*
