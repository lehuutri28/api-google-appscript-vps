---
last_updated: 2026-05-01
maintainer: C11 N8N AUTOMATION
tags: [n8n, pitfalls, quick-ref]
---

# 🐛 N8N Pitfalls — Quick Reference Index

> **18 pattern gặp trong các session C11**. Đọc TRƯỚC khi design/sửa workflow.
> Severity HIGH có file riêng. LOW/MEDIUM gộp inline ở đây.

---

## 📋 Danh sách

| # | Pattern | Severity | File / inline |
|---|---------|----------|---------------|
| 1 | IF v2.2 strict + boolean → `=== true` fail | **HIGH** | [`2026-04-26-if-strict-bool-trap.md`](./2026-04-26-if-strict-bool-trap.md) |
| 2 | Code node VM2 không có Node stdlib (`require('https')` fail) | MEDIUM | inline §2 |
| 3 | Switch v3 thiếu `fallbackOutput` → item biến mất | LOW | inline §3 |
| 4 | SplitInBatches output mapping ngược (out[0] DONE / out[1] LOOP) | MEDIUM | inline §4 |
| 5 | Webhook FB timeout 20s → cần `responseMode: responseNode` + Respond ngay | HIGH | inline §5 |
| 6 | Postgres node SQL injection khi data có dấu `'` | MEDIUM | inline §6 |
| 7 | Cron `triggerAtHour` interpret theo TZ container | MEDIUM | inline §7 |
| 8 | Hardcode token vào workflow JSON → leak khi commit | **HIGH** | inline §8 |
| 9 | Webhook path collision giữa workflow active | LOW | inline §9 |
| 10 | Langchain `chainLlm` output field = `text` không phải `output` | LOW | inline §10 |
| 11 | Markdown code block trong AI JSON output → JSON.parse fail | LOW | inline §11 |
| 12 | Gemini `maxOutputTokens` Unicode VN tốn nhiều token hơn EN | LOW | inline §12 |
| 13 | TIMESTAMPTZ vs TIMESTAMP — auto-render khi đổi TZ | MEDIUM | inline §13 |
| 14 | Cherry-pick conflict + Write tool → file disappear | LOW | inline §14 |
| 15 | Multi workflow active cùng webhook path → fire all duplicate | MEDIUM | inline §15 |
| 16 | Postgres node v2.5 `queryReplacement` access undefined → 100% fail | **HIGH** | [`2026-04-28-postgres-queryreplacement-array-trap.md`](./2026-04-28-postgres-queryreplacement-array-trap.md) |
| 17 | Xoá/rename node mà không grep `$node["..."]` downstream → ExpressionError | **HIGH** | [`2026-05-01-dangling-node-reference-after-rename.md`](./2026-05-01-dangling-node-reference-after-rename.md) |
| 18 | Sub-agent Explore tự đọc SSH key + dump token khi diagnose production | **HIGH** | [`2026-05-01-subagent-leaked-ssh-key-and-tokens.md`](./2026-05-01-subagent-leaked-ssh-key-and-tokens.md) |

---

## §2 — Code node VM2 sandbox không có Node stdlib

**Triệu chứng**: `Cannot find module 'https'` / `'crypto'` / `'fs'` khi `require()`.

**Fix**: Code node CHỈ làm transform. HTTP call → tách HTTP Request node. DB call → Postgres node. Crypto → not available, dùng credential helper hoặc subprocess.

```javascript
// SAI
const https = require('https');  // VM2 reject

// ĐÚNG: dùng global fetch (n8n 1.x có sẵn)
const resp = await fetch(url, { method: 'POST', body: JSON.stringify(data) });
```

**KHÔNG dùng** `this.helpers.requestWithAuthentication` trong Code node — không có context.

---

## §3 — Switch v3 fallback output

**Triệu chứng**: Items không match rule nào → biến mất, không log.

**Fix**: bật `fallbackOutput` trong options:
```json
{ "options": { "fallbackOutput": "extra" } }
```

---

## §4 — SplitInBatches output mapping

**Triệu chứng**: Loop chỉ chạy 1 lần OR loop infinite.

**Đúng pattern**:
```
SplitInBatches.out[0] = DONE → next stage (sau loop)
SplitInBatches.out[1] = LOOP → Wait → HTTP → ... → loop back về SplitInBatches
```

Hoán đổi out[0] và out[1] sai → loop infinite.

---

## §5 — FB webhook timeout 20s

**Triệu chứng**: FB retry 3 lần → duplicate processing → khách nhận tin 3 lần.

**Fix**:
```
Webhook (responseMode: responseNode)
  → Respond to Webhook 200 NGAY (branch song song)
  → tiếp logic xử lý
```

KHÔNG để Gemini call > 5s mới respond.

---

## §6 — Postgres SQL injection

**Triệu chứng**: Query lỗi syntax khi message có dấu `'`.

**Fix**: escape thủ công:
```javascript
={{ ($json.message || '').replace(/'/g, "''") }}
```

Hoặc dùng parametrized query (`$1` placeholder + parameter array).

---

## §7 — Cron TZ container

**Triệu chứng**: Cron set 5h sáng, fire 18h tối.

**Verify trước**: `docker exec root-n8n-1 date` + postgres `SHOW timezone`.

**Đặt tên node theo giờ thực**: `Cron 5h Sang` thay vì `Cron Daily`. Tránh confuse khi đọc lại.

---

## §8 — Token hardcoded trong workflow JSON

**Triệu chứng**: Token leak khi commit git / paste TASK_LOG.

**Fix BẮT BUỘC**: dùng `predefinedCredentialType` + n8n credential ID:
```json
"credentials": { "postgres": {"id": "...", "name": "..."} }
```

**Pre-commit scan**: regex `EAA[A-Za-z0-9]{20,}|Bearer\s+[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}` → fail nếu match.

Reference memory: `feedback_credential_never_in_chat.md`.

---

## §9 — Webhook path collision

**Triệu chứng**: Activate workflow mới → workflow cũ stop nhận events.

**Fix**:
- Webhook path UNIQUE: `/<scope>-<purpose>`
- Khi copy workflow → ĐỔI path ngay
- Verify: `SELECT path FROM webhook_entity WHERE path='...';` trước khi tạo

---

## §10 — chainLlm output field

**Fix**:
```javascript
const aiText = (llmOutput.text || llmOutput.response || JSON.stringify(llmOutput)).trim();
```

---

## §11 — Markdown code block trong AI output

**Fix**:
```javascript
aiText = aiText.replace(/```(?:json)?\s*/gi, '').replace(/```/g, '').trim();
const m = aiText.match(/\{[\s\S]*\}/);
const parsed = JSON.parse(m ? m[0] : aiText);
```

Prompt LUÔN có dòng: "Trả JSON THUẦN KHÔNG markdown KHÔNG code block".

---

## §12 — Gemini token limit + Unicode VN

**Triệu chứng**: AI cắt giữa câu, JSON không closing brace.

**Fix**: VN response cần tokens cao hơn EN:
- VN >150 từ → `maxOutputTokens: 500`
- Test với prompt thực, đo `completionTokens` calibrate.

---

## §13 — TIMESTAMPTZ vs TIMESTAMP

**Schema mới LUÔN dùng `TIMESTAMPTZ`**. Migration legacy có `TIMESTAMP without TZ`:
```sql
ALTER TABLE x ALTER COLUMN created_at TYPE TIMESTAMPTZ
  USING created_at AT TIME ZONE 'UTC';
```

---

## §14 — Cherry-pick + Write tool

**Triệu chứng**: Write tool report success, ~30s file biến mất.

**Cause**: Worktree busy với active cherry-pick. Branch switch → tree reset → untracked deleted.

**Fix**:
- `git status` đầu session check `currently cherry-picking`
- Save artifact ngoài worktree: `orchestrator-ceo/ceos/c11-n8n/artifacts/`
- Chờ cherry-pick xong → mới move + commit

---

## §15 — Multiple workflow active cùng path

**Triệu chứng**: 1 inbox khách → 3 executions log.

**Fix**: Đảm bảo CHỈ 1 workflow active per webhook path. Deactivate V2/V3 cũ TRƯỚC khi activate V4.

---

## 📋 CHECKLIST trước activate workflow

- [ ] Test 9 sample (3 happy + 3 edge + 3 spam) trên Test Webhook URL
- [ ] Verify execution log: nodes execute đúng, IF nhánh đúng
- [ ] Credential refs (KHÔNG hardcode)
- [ ] Backup workflow JSON về `claude/pos-system/n8n/workflows/`
- [ ] Deactivate workflow cũ cùng webhook path
- [ ] Append TASK_LOG `[KẾT_QUẢ]` + commit SHA + test result
- [ ] Letri/Opus approve trigger deploy

---

## 🔗 Liên kết

- Memory: `feedback_n8n_ceo_save_path.md` (path conventions)
- Memory: `feedback_credential_never_in_chat.md` (security)
- Memory: `feedback_ceo_must_audit_before_code.md` (10-step audit)
- Detail HIGH severity: [`2026-04-26-if-strict-bool-trap.md`](./2026-04-26-if-strict-bool-trap.md)

---

*Index sẽ update khi có pattern mới. >2 pattern cùng tag con (VD: tất cả về "expression eval") → tách subsection.*
