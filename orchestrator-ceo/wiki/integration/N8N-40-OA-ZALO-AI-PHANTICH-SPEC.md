# N8N-40 — OA Zalo AI Phân Tích Tin (sub-workflow)

**Workflow file**: `claude/pos-system/n8n/workflows/wf-40-oa-zalo-ai-phantich.json`
**Wave**: 1 — Phase A
**Author**: C11 N8N AUTOMATION
**Date**: 2026-05-02
**Status**: SKELETON — chờ migration apply + credential setup

---

## 1. Tóm tắt

Sub-workflow **callable** (Execute Workflow Trigger), dùng AI Vertex Gemini Flash phân tích từng tin chat Zalo OA → trả về intent + keywords + reasoning, lưu DB chung với V4 phân biệt qua cột `channel='zalo_oa'`.

Workflow chính `oa-zalo-chat-ai-vuaantoan` (active) sẽ gọi sub-workflow này qua node **Execute Workflow** sau khi parse webhook Zalo. Cách này:
- **KHÔNG sửa workflow active** (bám MANDATE C11 rule 4)
- Tách AI logic ra reusable
- Easy A/B test

---

## 2. Input contract

```json
{
  "message_type": "text | image | video | audio | file | sticker | url",
  "chatInput": "<nội dung text khách/nhân viên gửi>",
  "media_url": "<url ảnh/video nếu media>",
  "history_messages": "<5 câu gần nhất, dạng string>",
  "sender_id": "<user_id Zalo>",
  "role": "customer | staff | bot",
  "channel": "zalo_oa"
}
```

---

## 3. Output contract

```json
{
  "intent_id": "<UUID record vừa lưu chat_intents>",
  "key_words": "<intent string>",
  "message_text": "<original>",
  "message_ai": "<AI interpretation tiếng Việt>",
  "media_analysis": "<mô tả media nếu có, '' nếu text>",
  "decision_reason": "<reasoning AI>",
  "keywords_array": ["kw1", "kw2", "kw3"],
  "channel": "zalo_oa"
}
```

---

## 4. Node breakdown (12 node)

| # | Node | Type | Mục đích |
|---|---|---|---|
| 1 | Sub-workflow Trigger | `n8n-nodes-base.executeWorkflowTrigger` | Entry point, nhận input từ workflow chính |
| 2 | xacdinh_loaiteptuvan_zalo | `switch` | Route theo `message_type` |
| 3 | xacdinh_role | `switch` | Route theo `role` |
| 4 | set_input_for_ai | `set` | Chuẩn hoá field cho prompt |
| 5 | Gemini Flash (lmChat) | `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` | Model |
| 6 | ai_phantichkhachgui_zalo | `@n8n/n8n-nodes-langchain.chainLlm` | Phân tích intent KHÁCH |
| 7 | Output Parser 1 | `outputParserStructured` | JSON schema khách |
| 8 | ai_phantichnhanviengui_zalo | `chainLlm` | Phân tích reasoning NHÂN VIÊN |
| 9 | Output Parser 2 | `outputParserStructured` | JSON schema nhân viên |
| 10 | ai_keywords_zalo | `chainLlm` | Extract array keyword |
| 11 | luu_chat_intents | `postgres` (executeQuery) | INSERT row mới |
| 12 | luu_chat_keywords | `postgres` (executeQuery) | INSERT × N keyword |

Connection: tuần tự 1→2→3→4 → split role 5/8 → merge 10 → 11 → 12.

---

## 5. Prompt AI (clone V4 + sửa context Zalo)

### 5.1 Phân tích khách gửi (`ai_phantichkhachgui_zalo`)

System prompt: clone từ V4 node `ai_phantichkhachgui` (1500+ token), sửa 3 chỗ:
- Thêm `message_type = sticker` case (Zalo có sticker, Facebook không)
- Replace `post_id/comment_id` references → `zalo_oa_id/zalo_user_id`
- Giữ nguyên schema output JSON 5 field: `key_words`, `message_text`, `message_ai`, `media_analysis`, `decision_reason`

### 5.2 Phân tích nhân viên gửi (`ai_phantichnhanviengui_zalo`)

System prompt: clone V4 node `ai_phantichnhanviengui`. Output schema:
```json
{
  "reply_intent": "<lý do nhân viên reply>",
  "tone": "professional | friendly | urgent | apology",
  "next_step_suggestion": "<gợi ý hành động tiếp theo>"
}
```

### 5.3 Keywords extraction (`ai_keywords_zalo`)

Prompt ngắn (~300 token):
```
Trích xuất 3-5 keyword tiếng Việt mô tả nội dung chính tin nhắn.
Chỉ trả về JSON: {"keywords": ["kw1","kw2","kw3"]}.
Tin nhắn: "{{ $json.chatInput }}"
```

---

## 6. Postgres queries

### 6.1 INSERT chat_intents

```sql
INSERT INTO chat_intents (
  channel, sender_id, role, message_type,
  message_text, message_ai, media_analysis,
  key_words, decision_reason, created_at
) VALUES (
  'zalo_oa',
  '{{ $json.sender_id }}',
  '{{ $json.role }}',
  '{{ $json.message_type }}',
  $1, $2, $3, $4, $5,
  NOW()
)
RETURNING id;
```

queryReplacement:
```
={{ $json.message_text }},{{ $json.message_ai }},{{ $json.media_analysis }},{{ $json.key_words }},{{ $json.decision_reason }}
```

(Lý do dùng `$1..$5` parameterized: chống SQL injection khi data có dấu `'` — đã có lesson `2026-04-28-postgres-queryreplacement-array-trap.md` về bug queryReplacement.)

### 6.2 INSERT chat_keywords (× N)

```sql
INSERT INTO chat_keywords (intent_id, keyword, channel, created_at)
VALUES ('{{ $json.intent_id }}', $1, 'zalo_oa', NOW())
ON CONFLICT (intent_id, keyword) DO NOTHING;
```

Loop qua array `keywords_array` từ output ai_keywords.

---

## 7. Credentials cần (qua n8n credential ID — KHÔNG paste password)

| Service | n8n credential ID | Reuse từ V4? |
|---|---|---|
| Postgres n8n DB | `2By0AVeOLdPhXh8P` (Postgres-N8N) | ✅ |
| Vertex AI | `1lvs4wquAQgELQAf` (thaylehuutri SA) | ✅ |

Không cần credential mới. Workflow import xong gán 2 credential này là chạy được.

---

## 8. Validation trước import production

```bash
# 1. Validate JSON syntax
node -e "JSON.parse(require('fs').readFileSync('wf-40-oa-zalo-ai-phantich.json'))"

# 2. Count nodes/connections
node -e "const w=require('./wf-40...json'); console.log('nodes:',w.nodes.length,'connections:',Object.keys(w.connections).length)"

# 3. Check không có credential hardcoded
grep -E '"value"\s*:\s*"[A-Za-z0-9]{20,}"' wf-40-oa-zalo-ai-phantich.json | grep -vE 'TODO|cred|placeholder'
# Expect: empty
```

---

## 9. Checklist deploy

- [ ] Migration 0041 + 0042 apply OK trên n8n DB
- [ ] Workflow JSON validate JSON OK
- [ ] Import vào n8n (active=false)
- [ ] Manual run với pinned input (1 case text, 1 case image)
- [ ] Verify DB có row mới `chat_intents` channel='zalo_oa'
- [ ] Verify DB có row mới `chat_keywords` channel='zalo_oa'
- [ ] Trong `oa-zalo-chat-ai-vuaantoan copy` thêm node Execute Workflow gọi wf-40
- [ ] Test 5 tin Zalo thật từ phone test
- [ ] Compare quality với V4 (top intent reasonable)
- [ ] Promote sang bản active (sau Letri OK)

---

## 10. Risk + giảm thiểu

| Risk | Khả năng | Giảm thiểu |
|---|---|---|
| Bug expression chain (như CARE-24H) | Cao | Validate qua n8n_validate_workflow trước import |
| AI cost spike | Thấp | Set rate limit per sender 5 lần/phút |
| Cột channel default 'facebook' bypass logic | Thấp | INSERT explicit channel='zalo_oa' |
| V4 break do thêm cột channel | Rất thấp | DEFAULT 'facebook' giữ V4 không cần sửa |
| Schema chat_intents/chat_keywords thay đổi | Trung bình | Em check trước migration apply |

---

## 11. Cross-reference

- Plan Wave 1: `docs/plans/2026-05-02-oa-zalo-wave-1-phase-a.md`
- Plan tổng OA Zalo: `docs/plans/2026-05-02-oa-zalo-upgrade-plan.md`
- V4 source pattern: `claude/pos-system/n8n/workflows/workflows_dowload/facebook_chatai_V4.json` (nodes `ai_phantichkhachgui`, `ai_phantichnhanviengui`, `ai_keywords`)
- MANDATE C11: `orchestrator-ceo/ceos/mandates/MANDATE-C11-N8N-AUTOMATION.md` rule 4 "không sửa workflow active production trực tiếp UI"
