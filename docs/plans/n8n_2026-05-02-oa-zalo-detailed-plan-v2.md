# OA Zalo Upgrade — Kế hoạch CHI TIẾT v2

**Date**: 2026-05-02
**Owner**: C11 N8N AUTOMATION
**Replaces**: `2026-05-02-oa-zalo-upgrade-plan.md` (v1 — quá khái quát)
**Status**: BUILD-READY sau khi Letri duyệt

---

## 0. 🛑 NGUYÊN TẮC BẤT BIẾN (Letri đặt 2/5/2026)

### Cấm 1 — KHÔNG ĐỘNG flow đang active
- KHÔNG sửa expression/parameter/connection của workflow active
- KHÔNG dispatch action vào Pinia store của workflow active
- KHÔNG SSH VPS sửa workflow_entity DB
- KHÔNG `n8n import:workflow` đè workflow active

### Cấm 2 — KHÔNG MỞ flow đang active
- KHÔNG navigate browser/Cowork đến URL workflow active
- KHÔNG click vào card workflow active trong workflows list
- KHÔNG đọc data live qua Pinia khi workflow active đang mở

### Cách C11 audit/copy thông tin từ flow active
→ Đọc file JSON đã download trong `claude/pos-system/n8n/workflows/workflows_dowload/`. Không cần mở UI.

### Workflow active 2/5/2026 (BẤT KHẢ XÂM PHẠM)
- `oa-zalo-chat-ai-vuaantoan` (`qj3BMFghHn27sa2o`)
- `facebook_chatai_V4` (`z1R33fknY90Olhth`)
- `CARE-CUSTOMER-24H-FACEBOOK-CHATBOT` (`HZmDAJ4CTMf1UP5R`)
- `chatbot-zalo-thinhphatviet` + bất kỳ workflow `active=true` khác

### Workflow được phép thử
- `oa-zalo-chat-ai-vuaantoan copy` (`CVikiKApk5j3lMTb`, inactive)
- Workflow MỚI C11 build (vd `wf-40-oa-zalo-ai-phantich-final`, inactive)

Reference memory: `feedback_n8n_no_touch_active_flows.md`.

---

## 1. Bối cảnh

Lần build đầu (v1, v2, v3, v4) em làm vá víu — Letri đúng rằng quá tệ. File này là kế hoạch ĐI TỪ NODE → NODE, đối chiếu UI và code Facebook V4 với OA Zalo, KHÔNG đoán, KHÔNG bỏ sót.

Sau khi anh duyệt từng cụm, em mới code → import 1 file FINAL, không sửa lại nữa.

---

## 2. Hai workflow gốc

| | facebook_chatai_V4 | oa-zalo-chat-ai-vuaantoan |
|---|---|---|
| ID n8n | `z1R33fknY90Olhth` | `qj3BMFghHn27sa2o` |
| Trạng thái | active | active |
| Số node | 207 | 156 |
| Webhook path | `/webhook/...` (FB Messenger) | `/webhook/zalo-login-callback` |
| Kênh | Facebook Messenger + Comment | Zalo OA (oa.zalo.me) |

Tham chiếu file JSON: `claude/pos-system/n8n/workflows/workflows_dowload/`.

---

## 3. Bảng tổng quan 18 cụm chức năng (đối chiếu)

Đếm số node theo chức năng nghiệp vụ (KHÔNG theo type kỹ thuật):

| Cụm | V4 | OA | Gap | Quyết định cuối cùng |
|---|---|---|---|---|
| **WEBHOOK_PARSER** — nhận webhook + parse | 4 | 5 | -1 | KHÔNG đụng — OA đã có pattern Zalo (Extract Token Info, parse OA event) |
| **AI_INTENT_KHACH** — AI phân tích intent khách | 4 | 0 | +4 | **THÊM 4 node**: clone từ V4, sửa path payload Zalo |
| **AI_INTENT_NHANVIEN** — AI phân tích reasoning nhân viên | 4 | 0 | +4 | **THÊM 4** |
| **AI_KEYWORDS** — extract keyword Việt | 1 | 0 | +1 | **THÊM 1** |
| **AI_AGENT_REPLY** — Agent chính reply khách | 8 | 8 | 0 | KHÔNG đụng — OA tự lo phần này |
| **CHAT_HISTORY** — lấy + sắp xếp 5 câu gần nhất | 6 | 0 | +6 | **THÊM 6** — input cho AI prompt |
| **STATUS_FLOW** — log execution trạng thái | 5 | 13 | -8 | KHÔNG đụng — OA đã làm khác (tốt hơn) |
| **HUMAN_HANDOVER** — debounce 5s nếu nhân viên reply | 4 | 0 | +4 | **THÊM 4** — high priority |
| **ENGAGEMENT_HOTLEAD** — tính điểm + alert | 3 | 0 | +3 | **THÊM 3** (Wave 2) |
| **REACTION_FB_ONLY** — Like/Love/Haha | 2 | 0 | +2 | **BỎ** — Zalo OA KHÔNG có event reaction |
| **REFERRAL_ADS** — tracking nguồn quảng cáo | 3 | 0 | +3 | **VIẾT MỚI 1 node** — Zalo dùng `pid` deep link, KHÁC FB ad ref |
| **TELEGRAM_REPORT** — alert Letri | 4 | 0 | +4 | **THÊM 4** (Wave 2) |
| **TEXT_SPLIT** — cắt đoạn dài | 3 | 0 | +3 | **THÊM 3** — Zalo limit 2000 ký tự/tin |
| **CAU_KHACHHOI** — gom 5 câu | 5 | 0 | +5 | **THÊM 5** — phục vụ AI prompt |
| **TOKEN_AUTH** — refresh access_token | 2 | 11 | -9 | KHÔNG đụng — OA dùng cách phức tạp hơn (Sheet + DB reconcile) |
| **REPLY_API** — gọi API gửi tin | 11 | 10 | +1 | KHÔNG đụng — OA đã có Zalo `openapi.zalo.me/v3.0/oa/message/cs` |
| **SPAM_CHECK** — phát hiện spam | 3 | 0 | +3 | **THÊM 3** (Wave 2 — sau khi có AI_INTENT_KHACH) |
| **TOOL_GOOGLE_SHEETS** — tools cho Agent | 0 | 2 | -2 | KHÔNG đụng |

**Tổng node thêm vào**: ~40 (không tính 2 cụm SKIP và 1 cụm REFERRAL viết mới)

---

## 4. Khác biệt webhook payload (sự thật cốt lõi mọi expression phải biết)

### 4.1 Facebook Messenger event

```json
{
  "object": "page",
  "entry": [{
    "id": "<page_id>",
    "time": 1700000000,
    "messaging": [{
      "sender": { "id": "<psid>" },
      "recipient": { "id": "<page_id>" },
      "timestamp": 1700000000,
      "message": {
        "mid": "<message_id>",
        "text": "...",
        "attachments": [{ "type": "image|video|audio|file", "payload": { "url": "..." } }]
      }
    }]
  }]
}
```

### 4.2 Zalo OA event

```json
{
  "app_id": "<app_id>",
  "user_id_by_app": "...",
  "event_name": "user_send_text | user_send_image | user_send_sticker | oa_send_text | follow | unfollow",
  "sender": { "id": "<user_id>" },
  "recipient": { "id": "<oa_id>" },
  "message": {
    "msg_id": "...",
    "text": "...",
    "attachments": [{ "type": "image|file|sticker|gif", "payload": { "url": "..." } }],
    "sticker": { "id": "...", "url": "..." }
  },
  "timestamp": "1700000000",
  "admin_id": "<admin_id>"
}
```

### 4.3 Bảng đối chiếu PATH (cốt lõi)

Khi clone node V4 sang Zalo, mọi expression phải đổi:

| Mục | FB V4 path | Zalo OA path |
|---|---|---|
| Sender ID | `body.entry[0].messaging[0].sender.id` | `body.sender.id` |
| Recipient (page/OA) | `body.entry[0].messaging[0].recipient.id` | `body.recipient.id` |
| Message ID | `body.entry[0].messaging[0].message.mid` | `body.message.msg_id` |
| Text | `body.entry[0].messaging[0].message.text` | `body.message.text` |
| Attachment type | `body.entry[0].messaging[0].message.attachments[0].type` | `body.message.attachments[0].type` |
| Media URL | `body.entry[0].messaging[0].message.attachments[0].payload.url` | `body.message.attachments[0].payload.url` |
| Event type | (suy từ keys: `message`, `postback`, `delivery`, `read`) | `body.event_name` (explicit) |
| Admin (nhân viên) | `body.entry[0].messaging[0].is_echo===true` | `body.admin_id !== null` |
| Webhook node tên | `face_mess` | `Webhook` |

---

## 5. Bảng đối chiếu DB schema

### 5.1 V4 dùng các bảng

```
chat_intents             — phân tích intent từng tin
chat_keywords            — keywords trích xuất
engagement_events        — điểm hot lead
n8n_chat_histories       — lịch sử chat
n8n_status_flow          — log execution
chat_control_flags       — human handover flag
fb_pages_config          — token FB page (Zalo có zalo_oa_config tương đương)
fb_reaction_histories    — FB-only, Zalo không cần
fb_referral_histories    — FB ads ref (Zalo dùng cấu trúc khác)
spam_chatbotlog          — log spam
learned_qa               — cache câu hỏi đã trả
```

### 5.2 OA Zalo hiện dùng

```
zalo_oa_config           — token OA (đã có Wave 0)
n8n_chat_histories       — chung với V4
n8n_status_flow          — chung
chat_control_flags       — chung
```

### 5.3 Migration cần (đối chiếu)

| Migration | Bảng | Mục đích | Ước số file |
|---|---|---|---|
| `0041` | `chat_intents` ADD `channel` | Phân biệt FB/Zalo | đã viết |
| `0042` | `chat_keywords` ADD `channel` | Tương tự | đã viết |
| `0043` | `engagement_events` ADD `channel` + cột `pid` (Zalo deep link) | Cho Wave 2 | CẦN VIẾT |
| `0044` | `spam_chatbotlog` ADD `channel` | Cho Wave 2 spam | CẦN VIẾT |
| `0045` | `learned_qa` ADD `channel` | Cho Wave 3 cache | CẦN VIẾT |
| (NEW) | `zalo_referral_histories` | Track pid Zalo deep link (KHÔNG dùng FB schema) | Wave 2 |

---

## 6. Roadmap 3 wave (chia nhỏ, mỗi wave 1 demo + 1 verify)

### Wave 1A — AI INTENT (HIGH priority, 1 file CUỐI CÙNG)

Em build **MỘT FILE workflow JSON đầy đủ**, đã test ở local n8n container, đã verify mọi expression Zalo, mới giao Letri.

**Cụm thêm**:
- AI_INTENT_KHACH (4 node + 1 model + 1 parser)
- AI_INTENT_NHANVIEN (4 node + 1 model + 1 parser)
- AI_KEYWORDS (1 node + 1 model)
- CHAT_HISTORY (6 node)
- CAU_KHACHHOI (5 node)
- TEXT_SPLIT (3 node)

**Tổng**: 23 node mới + 3 model + 2 parser = **28 node**

**Migration**: 0041 + 0042 đã có.

**Test plan**:
- Pin 5 input mẫu (text, image, sticker, file, syntax sai) vào trigger
- Execute từng cụm → verify DB có row mới + AI output đúng
- Test integration: nối từ webhook OA → AI → check DB

### Wave 1B — HUMAN HANDOVER (MEDIUM)

**Cụm thêm**: HUMAN_HANDOVER 4 node (debounce 5s).

Test: gửi tin Zalo, trong 5s nhân viên reply → bot phải skip AI.

### Wave 2 — ENGAGEMENT + TELEGRAM + SPAM

- ENGAGEMENT_HOTLEAD (3 node) + Migration 0043
- TELEGRAM_REPORT (4 node, cần Letri cấp chat_id)
- SPAM_CHECK (3 node) + Migration 0044
- REFERRAL_ADS (1 node Zalo pid, viết mới)

### Wave 3 — Learned QA cache (LOW)

- Cache câu hỏi đã trả → giảm 50% AI cost (Migration 0045)

---

## 7. Quy tắc build (lessons từ 4 lần fail)

1. **Build trên container n8n local Mac** trước khi giao Letri (em sẽ docker run n8n local)
2. **Test 5 case input** trong local: text / image / sticker / file / syntax sai
3. **Validate JSON** + connection + expression refs trước khi export
4. **Audit FB-specific** patterns còn 0 trước khi export
5. **Mỗi chain AI có Model + Parser** đầy đủ — KHÔNG để chain treo
6. **Layout Y_OFFSET** đủ lớn để cụm V4 KHÔNG đè OA gốc
7. **Sticky note hướng dẫn** mỗi cụm + 1 sticky tổng overview
8. Sau test local OK → mới giao Letri import 1 lần CUỐI CÙNG

---

## 8. Cụm REACTION & REFERRAL — quyết định riêng

### REACTION_FB_ONLY → BỎ HẲN
Zalo OA KHÔNG có event Like/Love trên tin nhắn / post. Bỏ hoàn toàn cụm này. Bảng `fb_reaction_histories` chỉ V4 dùng.

### REFERRAL_ADS → VIẾT MỚI cho Zalo
- Zalo có **deep link `pid`** (paid ID) khi khách bấm vào link quảng cáo Zalo Ads → tin gửi đầu tiên có field `info.pid`
- Em viết **1 Code node** mới `parse_zalo_pid` extract `pid` + lưu bảng `zalo_referral_histories` (CREATE mới ở migration 0043)
- KHÔNG clone từ V4 vì cấu trúc payload khác hoàn toàn

---

## 9. File sẽ giao mỗi Wave

| Wave | File | Path | Trạng thái |
|---|---|---|---|
| 1A | Workflow JSON (1 file final) | `claude/pos-system/n8n/workflows/wf-40-oa-zalo-ai-phantich-final.json` | sẽ build sau Letri OK plan |
| 1A | Migration | `claude/pos-system/n8n/sql/0041_chat_intents_channel.sql` | đã có |
| 1A | Migration | `claude/pos-system/n8n/sql/0042_chat_keywords_channel.sql` | đã có |
| 1A | Spec workflow | `orchestrator-ceo/wiki/integration/N8N-40-OA-ZALO-AI-PHANTICH-SPEC.md` | đã có (sẽ update) |
| 2 | Workflow Wave 2 | `claude/pos-system/n8n/workflows/wf-41-oa-zalo-engagement-telegram.json` | TBD |
| 2 | Migration 0043 + 0044 | tương tự | TBD |

---

## 10. Câu hỏi cuối cùng chờ Letri duyệt

1. **Letri đồng ý plan này** trước khi em build?
2. **Wave nào ưu tiên** (1A AI intent → 1B handover → 2 engagement, hay đảo)?
3. **Telegram bot chat_id** cho Wave 2 (đời thường: anh paste vào file chmod 600 sau)?
4. **Có giữ wf-39 token reconcile** đã build trước (commit `9a6d463`) hay archive?
5. **Em có dựng n8n container local Mac** để test trước khi giao không (cần 5 phút setup docker, sau đó workflow test 100% chính xác trước khi anh import)?

---

*C11 N8N AUTOMATION — Plan v2 detailed — 2026-05-02*
*Mapping table chi tiết tham chiếu: `2026-05-02-oa-zalo-mapping-table.md`*
