---
date: 2026-05-01
who: C11 N8N AUTOMATION (workflow CARE-CUSTOMER-24H-FACEBOOK-CHATBOT HZmDAJ4CTMf1UP5R)
severity: high
tags: [n8n, expression-error, dangling-reference, node-rename, refactor-trap, customer-care-loss]
---

# n8n — Xoá/rename node mà KHÔNG grep `$node["..."]` downstream → ExpressionError "Referenced node doesn't exist" → 100% workflow fail

## Bối cảnh
Workflow `CARE-CUSTOMER-24H-FACEBOOK-CHATBOT` (ID `HZmDAJ4CTMf1UP5R`). Sau fix bug `lay_lichsu` queryReplacement (lesson 2026-04-28), workflow chạy lại OK 28/4. Đến 29/4 lại fail 100%: 109 error / 6 waiting / 0 success / 24h. Last execution 675163 ExpressionError 10ms. Bug **khác** bug 28/4 — lần này fail ở cấp expression-resolution, không phải execution Postgres.

## Sai gì
3 node Postgres-query downstream còn reference 1 node đã bị xoá/rename:

```javascript
// check_replied_1.parameters.queryReplacement
={{ $node["xapxep_lichsu"].json.session_id }}

// check_replied_2.parameters.queryReplacement
={{ $node["xapxep_lichsu"].json.session_id }}

// check_replied_3.parameters.queryReplacement
={{ $node["xapxep_lichsu"].json.session_id }}
```

Workflow JSON state (qua `SELECT nodes FROM workflow_entity WHERE id = 'HZmDAJ4CTMf1UP5R'`) cho thấy:
- KHÔNG còn node tên `xapxep_lichsu` trong workflow
- Node thay thế ở vị trí logic cũ: `extract_session` (Code node), output cùng field `session_id`
- 3 node `check_replied_*` không được update reference khi `xapxep_lichsu` bị xoá

## Bằng chứng
- Execution id 675163 (29/4 19:58): error 10ms, message `Referenced node doesn't exist` tại expression resolution layer (fail TRƯỚC khi reach Postgres)
- 109/115 fail trong 24h (95%); 6 waiting là execution kẹt từ trước
- Sau fix expression (3 node) → execution mới resolve `extract_session.json.session_id` thành công

## Hậu quả
- 109 inbox khách 29/4-30/4-1/5 KHÔNG nhận tin chăm sóc 24h
- Cùng pattern thiệt hại lesson 28/4: ~30-50% lead nguy cơ chuyển cold
- Cost lãng phí ads ước tính tương đương: ~25-40 lead × 25-35k = 600k-1.4tr VND
- Bug được phát hiện qua handover C11 chứ KHÔNG qua alert tự động → vẫn thiếu monitor "100% fail" như lesson 28/4 đã raise

## Nguyên nhân gốc
1. Refactor node bằng tay qua n8n UI: xoá/rename `xapxep_lichsu` → thêm `extract_session` thay thế **mà không grep mọi reference downstream**
2. n8n editor KHÔNG cảnh báo dangling reference khi save workflow (silent fail tại runtime)
3. KHÔNG export JSON trước+sau refactor để diff (workflow chỉ tồn tại trong DB, không có version control local)
4. KHÔNG chạy 1 manual execution sau refactor để smoke-test
5. Vẫn không có monitor "100% fail rate per workflow" → bug âm thầm 2 ngày
6. **Pattern**: rename/delete node trong n8n = high-risk operation cần audit reference

## Fix
Áp dụng qua n8n UI:

```javascript
// TRƯỚC (3 node check_replied_1/2/3):
={{ $node["xapxep_lichsu"].json.session_id }}

// SAU:
={{ $node["extract_session"].json.session_id }}
```

Kèm: backup workflow trước (`docker exec root-n8n-1 n8n export:workflow --id=HZmDAJ4CTMf1UP5R --output=/opt/backup/...-pre-fix.json`) + re-export sau fix về `claude/pos-system/n8n/workflows/care-customer-24h-fb-chatbot.json` để có version control.

## Phòng ngừa cho session sau

### Quy tắc TRƯỚC khi xoá/rename node trong n8n
1. **Export workflow JSON** ra file local TRƯỚC khi refactor (snapshot rollback)
2. **Grep mọi reference** trong cùng workflow JSON:
   ```bash
   # Pattern cả 2 form n8n hỗ trợ:
   grep -E '\$node\["NODE_NAME"\]|\$\(["\x27]NODE_NAME["\x27]\)' workflow.json
   ```
3. Nếu có reference → quyết định:
   - Rename: dùng "Rename" trong n8n UI (n8n auto-update reference) — KHÔNG xoá+tạo lại với tên khác
   - Replace: update từng reference trước khi xoá node cũ
4. Sau refactor: chạy **1 manual execution** với pinned input → verify success
5. Re-export JSON về local + commit `claude/pos-system/n8n/workflows/`

### Snippet diagnose nhanh khi gặp ExpressionError "Referenced node doesn't exist"

```sql
-- 1. Lấy data execution fail
SELECT data FROM execution_data WHERE "executionId" = <id>;

-- 2. Lấy workflow JSON hiện tại
SELECT nodes FROM workflow_entity WHERE id = '<workflowId>';

-- 3. Trên Mac local, parse JSON tìm orphan reference:
psql ... -c "SELECT nodes FROM workflow_entity WHERE id='HZmDAJ4CTMf1UP5R'" | \
  python3 -c "import json,sys,re; w=json.loads(sys.stdin.read()); \
    names={n['name'] for n in w}; \
    for n in w: \
      for k,v in (n.get('parameters') or {}).items(): \
        for ref in re.findall(r'\\\$node\\[\"([^\"]+)\"\\]|\\\$\\([\\'\"]([^\\'\"]+)[\\'\"]\\)', json.dumps(v)): \
          target=ref[0] or ref[1]; \
          if target and target not in names: print(f'ORPHAN: {n[\"name\"]} -> {target}')"
```

### Backlog cảnh báo (lặp từ lesson 28/4)
- **Vẫn cần** alert n8n "fail rate > 90% / 1h" → Telegram bot Letri
- **Vẫn cần** cron daily 7h sáng đếm execution status per active workflow → Daily Report

## Cross-link
- Lesson 28/4: `2026-04-28-postgres-queryreplacement-array-trap.md` — bug TRƯỚC trên cùng workflow
- `_PITFALLS-INDEX.md` — pattern #16 (mới) Dangling node reference
- MANDATE-C11 mục "KHÔNG sửa workflow active production trực tiếp UI" — exception cho hot-fix cần kèm backup + re-export
- HANDOVER-C11-20260429-EOD priority #1
