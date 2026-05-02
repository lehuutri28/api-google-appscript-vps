# Wave 1 — Phase A: AI phân tích tin khách + nhân viên (OA Zalo)

**Date**: 2026-05-02
**Owner**: C11 N8N AUTOMATION
**Parent plan**: `2026-05-02-oa-zalo-upgrade-plan.md` (sau khi rename)
**Status**: BUILD-READY — chờ migration apply trên VPS

---

## 1. Mục tiêu

Đem pattern AI phân tích intent (đã có ở `facebook_chatai_V4`) sang workflow Zalo OA, lưu kết quả vào DB chung `chat_intents` + `chat_keywords` (phân biệt `channel='zalo_oa'`).

Cuối Wave 1, dashboard analytics có thể chạy:
```sql
SELECT channel, key_words, count(*)
FROM chat_intents
WHERE created_at > now() - interval '7 days'
GROUP BY channel, key_words
ORDER BY count(*) DESC;
```
→ Cho ra top intent của khách FB vs Zalo song song.

---

## 2. Đầu vào / Đầu ra

**Input** (sub-workflow nhận):
- `message_type`: text / image / video / audio / file / sticker / url
- `chatInput`: nội dung tin khách (text)
- `media_url`: link nếu là media
- `history_messages`: 5 câu gần nhất (string)
- `sender_id`: user_id Zalo
- `role`: `customer` hoặc `staff`
- `channel`: hardcoded `'zalo_oa'`

**Output**:
- Bảng `chat_intents` thêm 1 row (intent + reasoning + media analysis)
- Bảng `chat_keywords` thêm N row (1 row/keyword)

---

## 3. 12 node mới (skeleton)

```
ExecuteWorkflowTrigger (in)
   ↓
xacdinh_loaiteptuvan_zalo (Switch: text|image|file|sticker)
   ↓
xacdinh_role (Switch: customer|staff|bot)
   ↓
set_input_for_ai (Set: chuẩn hoá field cho prompt)
   ↓
[BRANCH role=customer]
   ai_phantichkhachgui_zalo (chainLlm Vertex Gemini Flash)
      → Output Parser Structured (JSON schema)
[BRANCH role=staff]
   ai_phantichnhanviengui_zalo (chainLlm Vertex)
      → Output Parser Structured
[BOTH]
   ai_keywords_zalo (chainLlm) → array keywords
   ↓
luu_chat_intents (Postgres INSERT, channel='zalo_oa')
   ↓
luu_chat_keywords (Postgres INSERT × N, channel='zalo_oa')
   ↓
Respond Sub-workflow (return intent_id + keywords)
```

Error path: errorTrigger → Telegram (sẽ thêm ở Wave 2) → log table.

---

## 4. AI prompt — clone V4, sửa context

| Field | V4 (Facebook) | wf-40 (Zalo OA) |
|---|---|---|
| business context | "F&B, đào tạo, setup quán" | giữ nguyên |
| message_type values | text/image/video/audio/file/url | + sticker (Zalo có) |
| platform-specific | post_id, comment_id | + zalo_oa_id, zalo_user_id |
| output `key_words` | string single | string single (đồng bộ) |
| Vietnamese examples | giữ nguyên | giữ nguyên |

KHÔNG đổi schema output → query analytics dùng được cho cả 2 kênh.

---

## 5. Cost ước tính

- **Vertex Gemini Flash 2.5**: $0.000075/1k input + $0.0003/1k output
- Tin khách trung bình: ~200 token in + ~150 token out
- Volume Zalo OA dự kiến: 100-200 tin/ngày × 2 chain (intent + keyword)
- Cost: 200 × 350 token × $0.0001 ≈ **$0.007/ngày = ~5k VND/tháng**

So với V4 đang chạy ~$1.5/tháng, Wave 1 thêm ~5k VND không đáng kể.

---

## 6. Files giao

| File | Path | Status |
|---|---|---|
| Migration 0041 | `claude/pos-system/n8n/sql/0041_chat_intents_channel.sql` | ✅ DONE |
| Migration 0042 | `claude/pos-system/n8n/sql/0042_chat_keywords_channel.sql` | ✅ DONE |
| Workflow JSON | `claude/pos-system/n8n/workflows/wf-40-oa-zalo-ai-phantich.json` | ✅ DONE (skeleton) |
| Spec | `orchestrator-ceo/wiki/integration/N8N-40-OA-ZALO-AI-PHANTICH-SPEC.md` | ✅ DONE |
| Plan này | `docs/plans/2026-05-02-oa-zalo-wave-1-phase-a.md` | ✅ DONE |

---

## 7. Test plan

### Test local (trước import production)
1. Letri import wf-40 vào n8n DEV instance (nếu có) hoặc VPS với active=false
2. Chạy manual với pinned input:
   ```json
   { "message_type": "text", "chatInput": "Bao nhiêu tiền 1 cái shop?", "history_messages": "", "sender_id": "user_test", "role": "customer", "channel": "zalo_oa" }
   ```
3. Kỳ vọng output: `{ key_words: "hỏi giá", message_ai: "Khách hỏi giá sản phẩm shop", decision_reason: "..." }`
4. Verify DB: `SELECT * FROM chat_intents WHERE sender_id='user_test'` → có 1 row, channel='zalo_oa'

### Test integration (sau khi tích hợp vào workflow chính)
- Trong bản `oa-zalo-chat-ai-vuaantoan copy` thêm node "Execute Workflow" gọi wf-40 sau khi parse webhook Zalo
- Letri test gửi 5 tin Zalo thật từ phone test
- Verify: 5 row mới `chat_intents` + 10-20 row mới `chat_keywords` (channel='zalo_oa')
- Compare prompt quality với V4: top intent có reasonable không

---

## 8. Block deploy

1. Letri/Opus apply 2 migration `0041`, `0042` vào n8n DB (host VPS, port 5432) — qua psql
2. Letri tạo credential Postgres trong n8n nếu chưa có (hoặc reuse `Postgres-N8N` ID `2By0AVeOLdPhXh8P`)
3. Letri reuse credential Vertex AI `1lvs4wquAQgELQAf` (đã verify trong handover trước)
4. Import wf-40 vào n8n via UI hoặc CLI: `docker exec root-n8n-1 n8n import:workflow --input=/path/wf-40.json`
5. Letri sửa `oa-zalo-chat-ai-vuaantoan copy` thêm node Execute Workflow gọi wf-40 (KHÔNG sửa bản active)
6. Test 5 tin → verify → khi OK promote sang bản active

---

## 9. Rollback plan

- Workflow wf-40 set active=false → các workflow khác không gọi nữa
- Rollback DB: chạy section DOWN trong file migration
- Vì migration chỉ `ADD COLUMN DEFAULT` → KHÔNG break V4 nếu rollback chậm

---

## 10. Cross-reference

- Parent plan: `docs/plans/2026-05-02-oa-zalo-upgrade-plan.md`
- Spec workflow chi tiết: `orchestrator-ceo/wiki/integration/N8N-40-OA-ZALO-AI-PHANTICH-SPEC.md`
- V4 reference: `claude/pos-system/n8n/workflows/workflows_dowload/facebook_chatai_V4.json`
- Lesson cần đọc trước build: `docs/lessons-learned/n8n/2026-04-28-postgres-queryreplacement-array-trap.md`, `2026-05-01-dangling-node-reference-after-rename.md`
