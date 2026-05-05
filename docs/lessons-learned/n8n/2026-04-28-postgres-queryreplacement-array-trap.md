---
date: 2026-04-28
who: C11 N8N AUTOMATION (workflow CARE-CUSTOMER-24H-FACEBOOK-CHATBOT HZmDAJ4CTMf1UP5R)
severity: high
tags: [n8n, postgres-node, queryreplacement, expression-error, customer-care-loss]
---

# Postgres node v2.5 — `queryReplacement` expression access undefined field → 100% workflow fail 4 ngày

## Bối cảnh
Workflow `CARE-CUSTOMER-24H-FACEBOOK-CHATBOT` (ID `HZmDAJ4CTMf1UP5R`) phụ trách follow-up khách 24h sau inbox. Active liên tục từ 25/4. Phát hiện 28/4 (4 ngày sau): **209/209 executions = ERROR (100%)**. Mọi inbox khách → KHÔNG có tin chăm sóc gửi đi.

## Sai gì
Node `lay_lichsu` (Postgres `executeQuery`, typeVersion 2.5):

```javascript
// Field "Tham số truy vấn" (queryReplacement)
={{$json.body.session_id || $json.session_id || 'default_session'}}
```

Input thực tế (từ extract_session upstream):
```json
{
  "session_id": "phiên mặc định",
  "page_id": "",
  "psid": "",
  "raw_webhook": { ... }   // body nằm SÂU bên trong, KHÔNG ở top-level
}
```

Vấn đề:
- `$json.body` = **undefined** (top-level KHÔNG có field `body`)
- `undefined.session_id` → **TypeError**
- Expression engine n8n catch error → trả về error object thay vì string
- Postgres node v2.5 reject với error: `"Query Parameters must be a string of comma-separated values or an array of values"` (vì nhận object thay string/array)

## Bằng chứng
- Execution id 669694 (28/4 15:21): error 76ms, fail tại node `lay_lichsu`
- 209/209 fail liên tục từ 25/4 → 28/4
- Sau fix execution 669888 (16:11): **3180ms**, chạy qua `lay_lichsu` thành công, status `waiting` (vào Wait node 24h)

## Hậu quả
- 209 inbox khách trong 4 ngày → KHÔNG nhận tin chăm sóc 30min/2h/24h
- Mất khả năng nuôi dưỡng cold lead → ước tính **30-50% lead nguy cơ chuyển cold**
- Telegram alert downstream cũng không trigger
- **Cost lãng phí ads**: ~50 lead bỏ rơi × 25-35k = 1.2-1.7tr VND

## Nguyên nhân gốc
1. Workflow gốc viết khi input có schema cũ (có field `body` top-level)
2. Sau khi upstream node `extract_session` được refactor → schema đổi (`body` → `raw_webhook.body` nested)
3. Expression `$json.body.session_id` không update → access undefined → crash
4. KHÔNG có monitor / alert "100% workflow fail" để Letri biết sớm
5. **Pattern**: n8n expression KHÔNG dùng optional chaining `?.` mặc định → throw thay vì return undefined

## Fix
**Đã apply (qua n8n UI, zero downtime)**:
```javascript
// TRƯỚC:
={{$json.body.session_id || $json.session_id || 'default_session'}}

// SAU (Cách A — bỏ field không tồn tại):
={{ $json.session_id || 'default_session' }}

// HOẶC (Cách B — optional chaining, an toàn hơn nếu field trở lại sau):
={{ $json.body?.session_id || $json.session_id || 'default_session' }}
```

Save UI → execution mới đi qua thành công ngay (3.18s vào Wait node) thay vì fail 76ms.

## CÁCH TRÁNH LẶP

**Quy tắc khi viết expression Postgres queryReplacement / mọi expression access nested field:**

1. **LUÔN dùng optional chaining `?.`** khi access nested:
   ```javascript
   $json.a?.b?.c   // không crash khi a hoặc b undefined
   ```

2. **KHÔNG assume schema upstream** — verify field tồn tại trước khi reference:
   - Check input panel n8n UI → field nào thật sự có
   - Tránh `$json.X.Y` khi không chắc `X` có

3. **Test với 2 sample input**:
   - Sample đầy đủ field → happy path
   - Sample thiếu field → optional chain bảo vệ

4. **Postgres queryReplacement format**:
   - 1 placeholder `$1`: pass string `"value"` hoặc `["value"]`
   - N placeholders: pass `"v1,v2,v3"` CSV hoặc `["v1","v2","v3"]` array
   - KHÔNG pass JS expression `[$json.X || ...]` — wrap array literal có thể fail trong expression engine

5. **Monitor workflow active**: nếu fail rate > 50% trong 1h → Telegram alert cho C11/Opus.
   - Hook đề xuất: cron 30 phút check `SELECT COUNT(*) FILTER (WHERE status='error')::float / COUNT(*) AS fail_rate FROM execution_entity WHERE startedAt > NOW() - INTERVAL '1 hour'` cho mọi workflow active.

6. **Đặt alert khi upstream node refactor**: nếu thay đổi output schema của Code/Set node → grep tìm tất cả node downstream dùng `$('NodeName')` hoặc `$json.fieldX` → review.

## Reference
- Workflow: `CARE-CUSTOMER-24H-FACEBOOK-CHATBOT` ID `HZmDAJ4CTMf1UP5R`
- Failed exec: 669694 (28/4 15:21:51, error 76ms)
- Recovered exec: 669888 (28/4 16:11:55, waiting 3180ms)
- Pattern liên quan: [`2026-04-26-if-strict-bool-trap.md`](./2026-04-26-if-strict-bool-trap.md) — n8n upgrade làm break expression behavior (cùng nhánh: trust schema cũ + strict type check mới)
- Index: [`_PITFALLS-INDEX.md`](./_PITFALLS-INDEX.md) §6 (postgres-injection), §10 (chainLlm output) — thêm pattern này vào index
