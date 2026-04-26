# CLAUDE.md — n8n Workflows

> ⚠️ **Folder này CHỈ chứa doc.** Code thật ở `claude/pos-system/apps/api/...` (gitignored).
> Khi làm việc với code → cd vào pos-system. File này là rule/gotcha, không phải implementation.


> Đây là module SHARP EDGE AUTOMATION + AI COST. Workflow vô hạn = downtime + đốt tiền.

---

## Cảnh báo

🟡 Module này:
- Workflow automation
- Webhook triggers
- AI agent pipelines (gọi Claude/Gemini)
- Integration: Zalo OA, MISA, Shopee, Lazada
- Cron jobs

**Bug = workflow loop, AI cost spike, dữ liệu sync sai.**

---

## 🔴 Quy tắc đặc biệt — CHỈ áp dụng n8n Workflows

> **CẢNH BÁO: Workflow sai = sai hàng loạt order/email/notification tự động. KHÔNG edit production trực tiếp.**

1. **Mọi workflow PHẢI lưu JSON trong git** — KHÔNG edit trực tiếp trên production n8n UI. Export JSON → commit → review → deploy. Xem phần "Workflow khi sửa" bên dưới.
2. **Test workflow trên staging trước khi deploy** — dùng data mock, không dùng data thật production. Ít nhất 3 test run thành công trên staging.
3. **Mọi execution log ghi vào `workflow_executions` table** — bao gồm: workflow_id, status, input_hash, output_summary, duration_ms, error nếu có.
4. **Trigger external API phải có retry + circuit breaker** — retry max 3 lần với exp backoff (1s, 2s, 4s). Sau 3 lần fail → circuit breaker open → alert Telegram + tạo manual review task.
5. **Vòng lặp bắt buộc có exit condition** — không để loop chạy quá `max_iterations: 100` hoặc timeout 5 phút.

**Tham chiếu bắt buộc đọc trước khi tạo/sửa workflow:**
- [Rule 13 — AI Agents](../../../.claude/rules/13-ai-agents.md) — Scope + cost guard
- [Rule 14 — Event-driven](../../../.claude/rules/14-event-driven.md) — Outbox, retry, circuit breaker
- [Skill: n8n-workflow](../../../.claude/skills/n8n-workflow/SKILL.md) — Workflow patterns

---

## Rules áp dụng

- [Rule 13: AI Agents](../../../.claude/rules/13-ai-agents.md)
- [Rule 14: Event-driven](../../../.claude/rules/14-event-driven.md)
- [Rule 11: Logging](../../../.claude/rules/11-logging-observability.md)
- [Skill: n8n-workflow](../../../.claude/skills/n8n-workflow/SKILL.md)

---

## Constraints CỨNG

- ❌ KHÔNG webhook không có authentication
- ❌ KHÔNG vòng lặp không có exit condition (max iterations)
- ❌ KHÔNG dùng `Set` node cho data nhạy cảm (PII) — sẽ log
- ❌ KHÔNG hard-code API key trong workflow → dùng credentials
- ❌ KHÔNG cron < 1 phút (overload)
- ❌ KHÔNG retry vô hạn → set max retries=3
- ❌ KHÔNG run workflow chưa test trên staging

---

## Workflow patterns

### Pattern 1: Webhook → Validate → Process → Respond

```
[Webhook]
    ↓
[Verify Signature]  ← IF
    ↓ (valid)
[Validate Payload]  ← Code node với Zod
    ↓
[Idempotency Check]  ← PostgreSQL query
    ↓ (chưa xử lý)
[Business Logic]
    ↓
[Mark Processed]
    ↓
[Respond]
```

### Pattern 2: AI Agent với cost guard

```
[Trigger]
    ↓
[Get Cost Today]  ← PostgreSQL: SELECT SUM(cost_usd) WHERE date = today
    ↓
[IF cost > $100]
    ↓ (true)        ↓ (false)
  [Stop + Alert]    [Call AI]
                       ↓
                    [Log Cost]
                       ↓
                    [Continue]
```

### Pattern 3: Multi-channel notification

```
[Order Event]
    ↓
[Switch on channel preference]
    ↓ ↓ ↓ ↓
   Zalo Email SMS Telegram
    ↓ ↓ ↓ ↓
[Log Delivery]
```

---

## Naming conventions

- Workflow: `[Domain]_[Trigger]_[Action]_v1` 
  - VD: `Orders_Webhook_NewOrderToZalo_v1`
- Credential: `[Service]_[Environment]`
  - VD: `Anthropic_Production`, `Zalo_Production`
- Variable: `SCREAMING_SNAKE_CASE`

---

## Error handling

Mỗi workflow PHẢI có:
1. **Error workflow**: separate workflow nhận error events
2. **Logging**: write error to PostgreSQL `n8n_errors` table
3. **Alerting**: critical errors → Telegram

```javascript
// Error Trigger workflow
const errorData = {
  workflow_name: $workflow.name,
  workflow_id: $workflow.id,
  execution_id: $execution.id,
  error_message: $json.error.message,
  error_stack: $json.error.stack,
  timestamp: new Date().toISOString(),
};

// Log to DB + alert
```

---

## Cost tracking

Mọi workflow gọi AI PHẢI:

```javascript
// Sau mỗi AI call
const cost = calculateCost(model, inputTokens, outputTokens);

await postgres.query(`
  INSERT INTO ai_call_logs (
    tenant_id, workflow_id, model, 
    input_tokens, output_tokens, cost_usd, created_at
  ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
`, [tenantId, $workflow.id, model, inputTokens, outputTokens, cost]);
```

---

## Workflow khi sửa

1. **DUPLICATE workflow** trước khi edit (giữ original)
2. **Edit copy** + đổi tên thành `*_v2`
3. **Test với data mock**
4. **Deploy v2 active**, v1 inactive nhưng giữ
5. **Monitor 24h**: error rate, latency, cost
6. **Sau 7 ngày OK** → archive v1

---

## Common pitfalls

- Loop không exit → workflow chạy forever, eat resources
- Trigger trên field tự update → infinite loop
- Forget idempotency → process 1 event 100 lần (webhook retry)
- Hard-code env-specific values → broken khi deploy
- Multiple workflow ghi cùng record → race condition
- Cron 1s → DB connection pool exhausted

---

## Backup workflow

n8n config + workflows định kỳ backup:

```bash
# Cron daily 2am
docker exec n8n n8n export:workflow --all --output=/data/backups/workflows_$(date +%F).json
docker exec n8n n8n export:credentials --all --output=/data/backups/credentials_$(date +%F).enc
```

Restore: `n8n import:workflow --input=/path/to/file.json`

---

## Liên hệ
Workflow loop / cost spike: ping Trí ngay + manual stop workflow.
