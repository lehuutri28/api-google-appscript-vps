# V4 Facebook Chatai — Phân tích CHI TIẾT từng node (207 node)

> Workflow ref: `facebook_chatai_V4 copy` (id `28LAclJNNiDHB8Za`, inactive)
> Audit 2026-05-02T09:23:44.751Z

## Tổng quan theo cụm business

| # | Cụm | Số node |
|---|---|---|
| A_WEBHOOK | WEBHOOK | 11 |
| B_ERROR_TRIGGER | TRIGGER | 1 |
| C_REFERRAL | REFERRAL | 4 |
| D_TASK_DISPATCH | DISPATCH | 6 |
| E_CLASSIFY | CLASSIFY | 6 |
| F_AI_INTENT_CUSTOMER | CUSTOMER | 2 |
| G_AI_INTENT_STAFF | STAFF | 1 |
| H_AI_PHANTICH_OUTPUT | OUTPUT | 3 |
| I_AI_KEYWORDS | KEYWORDS | 2 |
| J_SPAM_CHECK | CHECK | 8 |
| K_AI_QUICK_ANALYZE | ANALYZE | 1 |
| L_AI_CONTEXT | CONTEXT | 2 |
| M_AI_AGENT_SPECIALIST | SPECIALIST | 6 |
| N_AI_IMAGES | IMAGES | 1 |
| O_CHAT_HISTORY | HISTORY | 14 |
| P_CAU_KHACHHOI | KHACHHOI | 5 |
| Q_HUMAN_HANDOVER | HANDOVER | 5 |
| R_ENGAGEMENT_REACTION | REACTION | 7 |
| S_TELEGRAM | TELEGRAM | 7 |
| T_STATUS_FLOW | FLOW | 5 |
| U_TEXT_SPLIT | SPLIT | 3 |
| V_TOKEN_AUTH | AUTH | 6 |
| W_REPLY_API | API | 9 |
| X_LLM_MODEL | MODEL | 14 |
| Y_PARSER | PARSER | 8 |
| ZZ_HELPER | HELPER | 35 |
| Z_AGENT_TOOLS | TOOLS | 4 |
| _OTHER |  OTHER | 29 |
| _STICKY |  STICKY | 2 |

---

## A_WEBHOOK (11 node)

### `face_mess`

- **Type**: `n8n-nodes-base.webhook` v2
- **Position**: [-9104, 640]
- **Incoming**: _(none)_
- **Outgoing**: referral_info
- **Method**: POST
- **Path**: `messenger-login-callback`
- **Response mode**: onReceived

### `return_webhook`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2208, 128]
- **Incoming**: xacdinh_loaikhachgui1, xacdinh_loaikhachgui1, xacdinh_loaikhachgui1, xacdinh_loaikhachgui1
- **Outgoing**: neu_chathinhanh, call_id
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook2`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [4896, -336]
- **Incoming**: neu_qua1500kytu
- **Outgoing**: Postgres_Get_Page_Token1
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook3`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [5296, 288]
- **Incoming**: Loop Over Items, baocao1, baocao4
- **Outgoing**: xacdinh_loaikhachgui2, need_followup, check_hot_lead
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook1`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2784, -688]
- **Incoming**: neuhuman_dangtraloi
- **Outgoing**: xacdinh_loaikhachgui
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook4`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [3696, 384]
- **Incoming**: Loop Over Items
- **Outgoing**: Postgres_Get_Page_Token2
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook5`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-4960, 656]
- **Incoming**: IF_REFERRAL, send_to_v5_quangcao
- **Outgoing**: xem_nhiemvu
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook7`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [6224, 1008]
- **Incoming**: need_followup
- **Outgoing**: HTTP Request
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook8`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-1104, 624]
- **Incoming**: ai_phantichkhachgui1
- **Outgoing**: call_id6
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook6`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2128, -272]
- **Incoming**: xacdinh_loaikhachgui1
- **Outgoing**: call_id3
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

### `return_webhook9`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [4928, -784]
- **Incoming**: neu_qua1500kytu1
- **Outgoing**: Postgres_Get_Page_Token
- **JS Code** (đầu 600 ký tự):
```js
// Lấy lại toàn bộ payload gốc của webhook Facebook
const webhookData = $node["face_mess"].json;

// Trả lại toàn bộ webhook để các node sau sử dụng
return [
  {
    json: webhookData
  }
];
```

## B_ERROR_TRIGGER (1 node)

### `Error Trigger`

- **Type**: `n8n-nodes-base.errorTrigger` v1
- **Position**: [-5840, -1216]
- **Incoming**: _(none)_
- **Outgoing**: Code11

## C_REFERRAL (4 node)

### `referral_info`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-8896, 640]
- **Incoming**: face_mess
- **Outgoing**: IF_REFERRAL
- **JS Code** (đầu 600 ký tự):
```js
/**
 * normalize_referral_event
 * Chuẩn hoá Facebook referral (ADS / LEAD_INCOMPLETE / có hoặc không message)
 * referral_time = thời gian hiện tại (VN - Hồ Chí Minh)
 */

// ===== UTILS =====
function nowVNTime() {
  return new Date(Date.now() + 7 * 3600 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

// ===== RAW DATA =====
const body = $json.body || {};
const entry = body.entry?.[0] || {};
const messaging = entry.messaging?.[0] || {};

const sender = messaging.sender || {};
const recipient = messaging.recipient || {};
const message = messaging.message || {};

// ref
... (total 2816 chars)
```

### `check_referralnhohon5phut`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [1648, -1296]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: goilai_sender_id2
- **Outgoing**: hotlead_info
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT COUNT(*) AS hit
FROM fb_referral_histories r
JOIN n8n_chat_histories c
  ON c.sender_id = r.sender_id
WHERE r.sender_id = {{ $json.sender_id }}::text
  AND r.entry_method = 'referral_with_message'
  AND c.replied_at BETWEEN r.referral_time
                        AND r.referral_time + INTERVAL '5 minutes';
```

### `CHECK_referral`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [768, -880]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: goilai_senderid
- **Outgoing**: neu_cotren1dongreferal
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT COUNT(*) AS referral_count
FROM fb_referral_histories
WHERE sender_id = {{ $json.sender_id }}::text;
```

### `IF_REFERRAL`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [-8672, 640]
- **Incoming**: referral_info
- **Outgoing**: send_to_v5_quangcao, return_webhook5
- **IF condition**: ={{ $json.has_referral_event === true }}true

## D_TASK_DISPATCH (6 node)

### `xem_nhiemvu`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-4624, 592]
- **Incoming**: return_webhook5
- **Outgoing**: nhiemvu_messaging, nhiemvu_standby, nhiemvu_feed, nhiemvu_handover, nhiemvu_feedback
- **Rules** (6 branch):
  0. messages - tính hiệu có tin nhắn trao đổi khách - nhân viên - bot: `={{ $json["body"]["entry"][0]["messaging"] ? "messaging" : "" }}equalsmessaging`
  1.  standby-bot không phải primary, không được trả lời: `={{ $json["body"]["entry"][0]["standby"] ? "standby" : "" }}equals=standby`
  2. feed-sự kiện comment/post: `={{ $json["body"]["entry"][0]["changes"] ? "feed" : "" }}equalsfeed`
  3. handover-app chuyển giao quyền trò chuyện: `={{ $json["body"]["entry"][0]["messaging"] && $json["body"]["entry"][0]["messaging"][0]["handover"] ? "handover" : "" }}`
  4. feedback-User đánh giá bot: `={{ $json["body"]["entry"][0]["messaging"] && $json["body"]["entry"][0]["messaging"][0]["feedback"] ? "feedback" : "" }}`
  5. không rõ là gì: `defaultequals`

### `nhiemvu_standby`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-4032, 320]
- **Incoming**: xem_nhiemvu
- **Outgoing**: _(terminal)_
- **Rules** (6 branch):
  0. postback một ứng dụng khác đang đăng bài: `={{ $json["body"]["entry"][0]["standby"][0].postback ? "standby_postback" : "" }}equalsstandby_postback`
  1. text : `={{ $json["body"]["entry"][0]["standby"][0].message?.text ? "standby_text" : "" }}equalsstandby_text`
  2. attachment: `={{ $json["body"]["entry"][0]["standby"][0].message?.attachments ? "standby_attachment" : "" }}equalsstandby_attachment`
  3. reaction: `={{ $json["body"]["entry"][0]["standby"][0].reaction ? "standby_reaction" : "" }}equalsstandby_reaction`
  4. read: `={{ $json["body"]["entry"][0]["standby"][0].read ? "standby_read" : "" }}equalsstandby_read`
  5. không rõ là gì: `defaultequals`

### `nhiemvu_messaging`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-4032, -80]
- **Incoming**: xem_nhiemvu
- **Outgoing**: xacdinh_khach/congty, xacdinh_khach/congty
- **Rules** (10 branch):
  0. text: `={{ $json["body"]["entry"][0]["messaging"][0]["message"]?.text ? "text" : "" }}equalstext`
  1. hinhanh/video/flie/audio: `={{ $json["body"]["entry"][0]["messaging"][0]["message"]?.attachments ? "attachment" : "" }}equalsattachment`
  2. quick_reply: `={{ $json["body"]["entry"][0]["messaging"][0]["message"]?.quick_reply ? "quick_reply" : "" }}equalsquick_reply`
  3. postback: `={{ $json["body"]["entry"][0]["messaging"][0]["postback"] ? "postback" : "" }}equalspostback`
  4. thả tim/like tin nhắn: `={{ $json["body"]["entry"][0]["messaging"][0]["reaction"] ? "reaction" : "" }}equalsreaction`
  5. đã đọc tin: `={{ $json["body"]["entry"][0]["messaging"][0]["read"] ? "read" : "" }}equalsread`
  6. đã gửi thành công: `={{ $json["body"]["entry"][0]["messaging"][0]["delivery"] ? "delivery" : "" }}equalsdelivery`
  7. quảng cáo/link m.me): `={{ $json["body"]["entry"][0]["messaging"][0]["referral"] ? "referral" : "" }}equalsreferral`
  8. optin-checkbox plugin / optin event: `={{ $json["body"]["entry"][0]["messaging"][0]["optin"] ? "optin" : "" }}equalsoptin`
  9. không xác định: `defaultequals`

### `nhiemvu_feed`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-4032, 592]
- **Incoming**: xem_nhiemvu
- **Outgoing**: dulieuluureaction_type
- **Rules** (7 branch):
  0. comment_created comment mới: `={{ 
  $json.body.entry[0].changes[0].value.item === "comment" &&
  $json.body.entry[0].changes[0].value.verb === "add"
`
  1. comment_edited comment bị chỉnh sửa: `={{ 
  $json.body.entry[0].changes[0].value.item === "comment" &&
  $json.body.entry[0].changes[0].value.verb === "edite`
  2. comment_removed (comment bị xoá): `={{ 
  $json.body.entry[0].changes[0].value.item === "comment" &&
  $json.body.entry[0].changes[0].value.verb === "remov`
  3. reaction vào bài viết hoặc comment: `={{ 
  $json.body.entry[0].changes[0].value.reaction_type
    ? "reaction"
    : ""
}}equalsreaction`
  4. share - ai đó share bài viết: `={{ 
  $json.body.entry[0].changes[0].value.share_id
    ? "share"
    : ""
}}equalsshare`
  5. comment_visibility comment bị ẩn hoặc hiện lại: `={{ 
  $json.body.entry[0].changes[0].value.is_hidden !== undefined
    ? "comment_visibility"
    : ""
}}equalscomment_`
  6. không rõ feed: `defaultequals`

### `nhiemvu_handover`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-4032, 896]
- **Incoming**: xem_nhiemvu
- **Outgoing**: _(terminal)_
- **Rules** (5 branch):
  0. pass_to_bot - app khác pass quyền cho bot: `={{ $json.body.entry[0].messaging[0].handover.new_owner_app_id == "<BOT_APP_ID>" ? "pass_to_bot" : "" }}equalspass_to_bo`
  1. pass_from_bot - bot pass quyền cho inbox/human agent: `={{ $json.body.entry[0].messaging[0].handover.previous_owner_app_id == "<BOT_APP_ID>" ? "pass_from_bot" : "" }}equalspas`
  2. request_from_other_app - app khác yêu cầu quyền từ bot: `={{ $json.body.entry[0].messaging[0].handover.metadata == "request_thread_control" ? "request_from_other_app" : "" }}equ`
  3. bot_requested - bot yêu cầu quyền từ app khác: `={{ $json.body.entry[0].messaging[0].handover.metadata == "request_by_bot" ? "bot_requested" : "" }}equalsbot_requested`
  4. không rõ là gì: `defaultequals`

### `nhiemvu_feedback`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-4032, 1136]
- **Incoming**: xem_nhiemvu
- **Outgoing**: _(terminal)_
- **Rules** (5 branch):
  0. rating người dùng đánh giá sô sao: `={{ $json["body"]["entry"][0]["messaging"][0]["feedback"]["feedback_screens"]?.[0]?.screen_id === "RATING" ? "feedback_r`
  1. reason - user chọn lý do: `={{ $json["body"]["entry"][0]["messaging"][0]["feedback"]["feedback_screens"]?.[0]?.screen_id === "REASON" ? "feedback_r`
  2. reopen - user muốn chat lại: `={{ $json["body"]["entry"][0]["messaging"][0]["feedback"]["feedback_screens"]?.[0]?.screen_id === "REOPEN_THREAD" ? "fee`
  3. follow_up - feedback khác follow up hoặc custom: `={{ $json["body"]["entry"][0]["messaging"][0]["feedback"]["feedback_screens"]?.[0]?.screen_id === "FOLLOW_UP" ? "feedbac`
  4. không rõ gì: `defaultequals`

## E_CLASSIFY (6 node)

### `xacdinh_nhanvien/bot`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-3504, -1024]
- **Incoming**: xacdinh_khach/congty
- **Outgoing**: xacdinh_loaiteptuvan
- **Rules** (3 branch):
  0. Bot: `={{ ($json.body.entry[0].messaging[0].message.app_id || "") + "" }}equals=1135793831683620`
  1. nhan_vien: `={{ ($json.body.entry[0].messaging[0].message.app_id || "") + "" }}equals263902037430900`
  2. không rõ: `defaultequals`

### `xacdinh_khach/congty`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-3776, -544]
- **Incoming**: nhiemvu_messaging, nhiemvu_messaging
- **Outgoing**: xacdinh_nhanvien/bot, id_dangchat
- **Rules** (2 branch):
  0. congty: `={{ $json.body.entry[0].messaging[0].message.is_echo === true ? "echo" : "" }}equalsecho`
  1. khach_hang: `={{ !$json.body.entry[0].messaging[0].message.is_echo ? "customer" : "" }}equalscustomer`

### `xacdinh_loaiteptuvan`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-3248, -1104]
- **Incoming**: xacdinh_nhanvien/bot
- **Outgoing**: call_id1, link_hinh1, call_id4, link_hinh1, call_id4, link_hinh1, call_id4, link_hinh1, call_id4
- **Rules** (8 branch):
  0. text: `={{ $json.body.entry[0].messaging[0].message.text && !$json.body.entry[0].messaging[0].message.attachments ? "text" : ""`
  1. file: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type || "" }}equalsfile`
  2. video: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type || "" }}equalsvideo`
  3. image: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type || "" }}equalsimage`
  4. audio: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type || "" }}equalsaudio`
  5. fallback - đơn đặt hàng: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type || "" }}equalsfallback`
  6. template - yêu cầu gọi lại: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type || "" }}equalstemplate`
  7. chưa rõ: `defaultequals`

### `xacdinh_loaikhachgui`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-2576, -752]
- **Incoming**: return_webhook1
- **Outgoing**: call_id5, call_id2, call_id2, call_id2, link_hinh, call_id2
- **Rules** (6 branch):
  0. text: `={{ $json.body.entry[0].messaging[0].message.text ? "text" : "" }}equalstext`
  1. file: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "file" ? "file" : "" }}equalsfile`
  2. video: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "video" ? "video" : "" }}equalsvideo`
  3. image: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "image" ? "image" : "" }}equalsimage`
  4. audio: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "audio" ? "audio" : "" }}equalsaudio`
  5. chưa rõ: `defaultequals`

### `xacdinh_loaikhachgui1`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [-2448, -288]
- **Incoming**: neuco_2dongpending
- **Outgoing**: return_webhook6, return_webhook, return_webhook, return_webhook, return_webhook
- **Rules** (6 branch):
  0. text: `={{ $node["face_mess"].json.body.entry[0].messaging[0].message.text ? "text" : "" }}equalstext`
  1. file: `={{ $node["face_mess"].json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "file" ? "file" : "" }}equalsf`
  2. video: `={{ $node["face_mess"].json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "video" ? "video" : "" }}equal`
  3. audio: `={{ $node["face_mess"].json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "audio" ? "audio" : "" }}equal`
  4. image: `={{ $node["face_mess"].json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "image" ? "image" : "" }}equal`
  5. chưa rõ: `defaultequals`

### `xacdinh_loaikhachgui2`

- **Type**: `n8n-nodes-base.switch` v3.3
- **Position**: [5648, 224]
- **Incoming**: return_webhook3
- **Outgoing**: cau_khachhoi, cau_khachhoi1, cau_khachhoi2, cau_khachhoi3, cau_khachhoi4
- **Rules** (6 branch):
  0. text: `={{ $json.body.entry[0].messaging[0].message.text ? "text" : "" }}equalstext`
  1. file: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "file" ? "file" : "" }}equalsfile`
  2. video: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "video" ? "video" : "" }}equalsvideo`
  3. audio: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "audio" ? "audio" : "" }}equalsaudio`
  4. image: `={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "image" ? "image" : "" }}equalsimage`
  5. chưa rõ: `defaultequals`

## F_AI_INTENT_CUSTOMER (2 node)

### `ai_phantichkhachgui`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.7
- **Position**: [-1104, -784]
- **Incoming**: Structured Output Parser (ai_outputParser), Merge1, xapxep_lichsu5, Google Vertex Chat Model1 (ai_languageModel)
- **Outgoing**: ai_phantich1
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=You are an AI system that analyzes messages sent by customers to a human staff member.

Your responsibilities:
1. Identify the customer's intent (what the customer wants).
2. Keep the original customer message exactly as sent.
3. If the customer sends image / video / audio / file / url, analyze the media content.
4. Produce message_ai = a clear interpretation of what the customer is asking.
5. Explain WHY you reached that interpretation.

---------------------------------------
### INPUT VARIABLES:

- message_type = "{{ $json.message_type }}"
- message_text = "{{ $json.chatInput }}"
- media_url (only if file/video/audio/url) = "{{ $json.media_url }}" or "{{ $binary.data.data }}"
- image is provided via Binary Property: data
- history = "{{ $json.history_messages }}"

IMPORTANT RULES (MAND
... (truncated, total 3282 chars)
```
- **Has output parser**: true

### `ai_phantichkhachgui1`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.7
- **Position**: [-1376, 320]
- **Incoming**: Merge2, Google Vertex Chat Model5 (ai_languageModel), Structured Output Parser7 (ai_outputParser)
- **Outgoing**: return_webhook8
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=You are an AI system that analyzes images customer messages.

🎯 NHIỆM VỤ DUY NHẤT:
- Kiểm tra có nhận được ảnh hay không
- Nếu có → mô tả đúng những gì THẤY
- Nếu không → KHÔNG phân tích, để trống

---------------------------------------
INPUT có thể có:

- message_type = "{{ $json.message_type }}"
- message_text = "{{ $json.chatInput }}"
- media_url (only if file/video/audio/url) = "{{ $json.media_url }}" or "{{ $binary.data.data }}"
- image is provided via Binary Property: data
- history = "{{ $json.history_messages }}"

---------------------------------------
🚨 QUY TẮC BẮT BUỘC (ANTI HALLUCINATION):

1. Nếu KHÔNG có ảnh (binary rỗng/null hoặc message_type ≠ image):
→ KHÔNG phân tích gì
→ TẤT CẢ field liên quan ảnh = ""

2. Nếu CÓ ảnh:
→ CHỈ mô tả những gì THỰC SỰ nhìn thấy
→ KHÔNG su
... (truncated, total 1496 chars)
```
- **Has output parser**: true

## G_AI_INTENT_STAFF (1 node)

### `ai_phantichnhanviengui`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.7
- **Position**: [-896, -1280]
- **Incoming**: Structured Output Parser2 (ai_outputParser), xapxep_lichsu1, Merge, Google Vertex Chat Model (ai_languageModel)
- **Outgoing**: ai_phantich
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=You are a strict Context Reasoning AI.

Your job:
Understand WHY the staff sent this reply at THIS moment
based on conversation history.

You MUST always analyze conversation history FIRST.

-------------------------------------------------------
INPUT

- staff_reply = "{{ $json.chatInput }}"
- message_type = "{{ $json.message_type }}"
- media_analysis = {{ $json.media_analysis }}
- history_customer_messages = {{ $json.history_messages }}

The conversation history is ordered from OLDEST to NEWEST.
The last item is the most recent customer message before this staff reply.

-------------------------------------------------------
MANDATORY STEP 1 – READ HISTORY FIRST

1. Identify the LAST customer message.
2. Extract the exact topic the customer asked.
3. Summarize the customer's question in
... (truncated, total 2351 chars)
```
- **Has output parser**: true

## H_AI_PHANTICH_OUTPUT (3 node)

### `ai_phantich`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [-560, -1232]
- **Incoming**: ai_phantichnhanviengui
- **Outgoing**: set_luulichsu2
- **SET 3 field**:
  - `key_words` = `={{ $json.output.key_words }}`
  - `reply_text` = `={{ $json.output.reply_text }}`
  - `reply_ai` = `={{ $json.output.reply_ai }}`

### `ai_phantich1`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [-784, -912]
- **Incoming**: ai_phantichkhachgui
- **Outgoing**: set_luulichsu
- **SET 3 field**:
  - `key_words` = `={{ $json.output.key_words }}`
  - `message_text` = `={{ $json.output.message_text }}`
  - `message_ai` = `={{ $json.output.message_ai }}`

### `dulieu_aiphantich3`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-880, -32]
- **Incoming**: xapxep_lichsu3
- **Outgoing**: quick_analyze
- **JS Code** (đầu 600 ký tự):
```js
// ======================================
// XỬ LÝ KHÁCH GỬI TIN NHẮN TEXT
// NHÁNH: AI TỰ TRẢ LỜI KHÁCH
// ======================================

// 1️⃣ Tìm metadata item
const metaItem = items.find(
  i => i.json && i.json.session_id && i.json.history_messages
);

if (!metaItem) {
  throw new Error("❌ Không tìm thấy metadata (session_id, history_messages)");
}

// 2️⃣ Lấy text khách gửi từ webhook Facebook
const customerText =
  $item("0")
    .$node["return_webhook6"]
    .json["body"]["entry"]["0"]["messaging"]["0"]["message"]["text"] || "";

// 3️⃣ Chuẩn hoá instruction cho AI Agent
cons
... (total 1044 chars)
```

## I_AI_KEYWORDS (2 node)

### `ai_keywords`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.7
- **Position**: [3744, 1744]
- **Incoming**: Structured Output Parser3 (ai_outputParser), neu_cocautraloi, Google Vertex Chat Model3 (ai_languageModel)
- **Outgoing**: key_words
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=You are an AI system analyzing the final reply message written by our AI Assistant to the customer.

Your job is to extract ONE SHORT KEYWORD PHRASE in Vietnamese that best represents the main topic of the reply. This way, the next time you have to answer similar questions, you can find the keywords again.

The company specializes in:
- sản xuất nguyên liệu pha chế, làm bánh, làm kem, món chay
- đào tạo pha chế, làm bánh, làm kem, chè, tàu hủ thái, ăn vặt chay, kem tuyết bingsu, món ăn chay
- cung cấp máy móc và dụng cụ mở quán
- thiết kế – thi công – setup quán F&B các mô hình: cà phê, trà sữa, rau má mix, chè, kem, ăn vặt chay, sinh tố, nước ép, bingsu, tàu hủ, trà đạo, trà detox

Your job is to classify the reply into ONE SHORT KEYWORD PHRASE in Vietnamese.

### INPUT:
reply = "{{ $jso
... (truncated, total 2650 chars)
```
- **Has output parser**: true

### `save_keywords`

- **Type**: `n8n-nodes-base.postgres` v2.5
- **Position**: [240, 832]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: save_intent
- **Outgoing**: load_learned_qa
- **Operation**: `executeQuery`
- **Query**:
```sql
INSERT INTO chat_keywords (session_id, keyword, intent, created_at)
SELECT
  '{{ $node["lichsu_trochuyen"].json.session_id }}'::text,
  unnest(ARRAY['{{ $json.output && $json.output.keywords ? $json.output.keywords.join("','") : "unknown" }}']::text[]),
  '{{ $json.output ? $json.output.intent : "unknown" }}'::text,
  NOW()
ON CONFLICT DO NOTHING;
```

## J_SPAM_CHECK (8 node)

### `spam_chatbotlog`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [928, -432]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: luu_humancontrol1
- **Outgoing**: _(terminal)_
- **Operation**: `executeQuery`
- **Query**:
```sql
INSERT INTO spam_chatbotlog (sender_id, message, reason, message_score, source)
VALUES (
  '{{ $node["chuanbi_mute_spam"].json.sender_id }}',
  {{ JSON.stringify($node["chuanbi_mute_spam"].json.spam_message) }},
  '{{ $node["chuanbi_mute_spam"].json.spam_reason }}{{ $node["chuanbi_mute_spam"].json.is_new_customer ? "_newcust" : "" }}',
  {{ $node["chuanbi_mute_spam"].json.message_score }},
  'facebook_chatai_V4_auto_muted'
)
ON CONFLICT DO NOTHING;
```

### `chuanbi_update_history_spam`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [64, -432]
- **Incoming**: If
- **Outgoing**: update_statuschat1
- **JS Code** (đầu 600 ký tự):
```js
// ================== HÀM CHUẨN HOÁ OBJECT ==================
function toObject(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "object" && !Array.isArray(value)) return value;
  return { content: value };
}

// ================== HÀM GIỜ VIỆT NAM (UTC+7) ==================
function nowVietnam() {
  return new Date(Date.now() + 7 * 3600 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

// ================== 1️⃣ LẤY ID DÒNG CẦN UPDATE ==================
const id = $node["save_status"].json.id;

// ================== 2️⃣ LẤY SPAM DA
... (total 3214 chars)
```

### `chuanbi_mute_spam`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [496, -432]
- **Incoming**: update_statuschat1
- **Outgoing**: luu_humancontrol1
- **JS Code** (đầu 600 ký tự):
```js
// ================== HÀM CHUẨN HOÁ OBJECT ==================
function toObject(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === "object" && !Array.isArray(value)) {
    return value; // đã là object
  }

  return {
    content: value
  };
}

// ================== 1️⃣ LẤY DỮ LIỆU TỪ face_mess ==================
const d = $node["face_mess"].json.body.entry?.[0]?.messaging?.[0] || {};
const msg = d.message || {};

// ================== 2️⃣ LẤY KẾT QUẢ SPAM FILTER ==================
const spamData = $input.first()?.json || {};
const spamReason   = spamDat
... (total 2764 chars)
```

### `prepare_spam_context`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [208, -192]
- **Incoming**: _(none)_
- **Outgoing**: AI_spam_check
- **JS Code** (đầu 600 ký tự):
```js
const input = $input.first()?.json || {};
let webhook = {};
try { webhook = $item(0).$node["return_webhook6"].json; } catch(e) {}
const messaging = webhook?.body?.entry?.[0]?.messaging?.[0] || {};

const sessionId = input.session_id || messaging.sender?.id || "default_session";
const currentMessage = (input.chatInput || messaging.message?.text || "").trim();
const messageType = input.message_type || "text";
const historyMessages = input.history_messages || "";

function extractUserMessages(history) {
  if (!history) return [];
  const msgs = [];
  const regex = /#\d+\s*\n\s*User:\s*([\s\S]+?)(
... (total 1577 chars)
```

### `Gemini_spam`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [352, 208]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: AI_spam_check (ai_languageModel), Output_Parser_spam (ai_languageModel)
- **Model**: 
- Temperature: 0.2

### `Output_Parser_spam`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [224, -32]
- **Incoming**: Gemini_spam (ai_languageModel)
- **Outgoing**: AI_spam_check (ai_outputParser)
- **Schema example**:
```json
{
  "is_spam": false,
  "spam_type": "none",
  "confidence": 0.0,
  "reason_vn": ""
}
```

### `AI_spam_check`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.5
- **Position**: [544, -192]
- **Incoming**: prepare_spam_context, Gemini_spam (ai_languageModel), Output_Parser_spam (ai_outputParser)
- **Outgoing**: apply_spam_decision
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là AI phát hiện spam cho chatbot Passion Link / Vua An Toàn (đào tạo pha chế + bán nguyên liệu F&B).

# INPUT
- Tin HIỆN TẠI khách gửi: "{{ $json.current_message }}"
- Tin TRƯỚC ĐÓ của khách: "{{ $json.prev_message_1 }}"
- Tin TRƯỚC NỮA của khách: "{{ $json.prev_message_2 }}"

# NHIỆM VỤ
Chỉ đánh SPAM khi 1 trong 2 trường hợp:

## Trường hợp A: LẶP Ý NGHĨA 2 LẦN LIÊN TIẾP
Tin HIỆN TẠI và tin TRƯỚC ĐÓ có cùng ý nghĩa (dù viết khác nhau).
Ví dụ:
- "chào em" → "chào em nha" ✅ spam (cùng ý chào)
- "giá bao nhiêu" → "cho hỏi giá" ✅ spam (cùng hỏi giá)
- "địa chỉ ở đâu" → "shop ở đâu vậy" ✅ spam
- "chào em" → "địa chỉ ở đâu" ❌ KHÔNG spam

## Trường hợp B: KÝ TỰ VÔ NGHĨA 2 LẦN LIÊN TIẾP
Tin HIỆN TẠI và tin TRƯỚC ĐÓ đều là ký tự ngẫu nhiên, không phải từ có nghĩa.
Ví dụ:
- "vpnmz bnhr0" → "bh
... (truncated, total 1505 chars)
```
- **Has output parser**: true

### `apply_spam_decision`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [704, 16]
- **Incoming**: AI_spam_check
- **Outgoing**: If
- **JS Code** (đầu 600 ký tự):
```js
const context = $node["prepare_spam_context"].json;
if (context.skip_ai) {
  return [{
    json: {
      ...context,
      isSpam: false,
      shouldMute: false,
      shouldLog: false,
      shouldCallAi: true,
      spamCategory: "skip",
      spamReason: "",
      reasonVn: "",
      spam_message: context.chatInput,
      messageScore: 80,
      is_new_customer: !context.history_messages || context.history_messages.length < 20
    }
  }];
}

const aiOut = $input.first()?.json?.output || $input.first()?.json || {};
const isSpam = aiOut.is_spam === true;
const spamType = aiOut.spam_type || "
... (total 1251 chars)
```

## K_AI_QUICK_ANALYZE (1 node)

### `quick_analyze`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.4
- **Position**: [-688, -32]
- **Incoming**: Gemini_quick (ai_languageModel), Structured Output Parser4 (ai_outputParser), xapxep_lichsu6, dulieu_aiphantich3
- **Outgoing**: lichsu_trochuyen
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Phân tích nhanh tin nhắn khách hàng.

═══════════════════════════════════════════
📥 INPUT
═══════════════════════════════════════════

Tin nhắn/Suy luận: {{ $json.chatInput || "(không có text)" }}
Loại tin: {{ $json.message_type || "text" }}
Text gốc khách gõ: {{ $json.original_text || "(không có)" }}

{{ $json.has_media ? '═══════════════════════════════════════════\n📸 PHÂN TÍCH ẢNH TỪ AI VISION\n═══════════════════════════════════════════\n\nMô tả ảnh: ' + ($json.visual_description || "không có") + '\nÝ nghĩa ảnh: ' + ($json.media_analysis || "không có") + '\nSản phẩm phát hiện: ' + JSON.stringify($json.detected_products || []) + '\nGiá phát hiện: ' + JSON.stringify($json.detected_prices || []) + '\nThương hiệu: ' + JSON.stringify($json.detected_brands || []) + '\nChữ đọc được trong ả
... (truncated, total 3212 chars)
```
- **Has output parser**: true

## L_AI_CONTEXT (2 node)

### `context_analyzer`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.4
- **Position**: [896, 1312]
- **Incoming**: Gemini_context (ai_languageModel), Structured Output Parser5 (ai_outputParser), has_golden1
- **Outgoing**: intent_router
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=
Bạn là AI Tổng chỉ huy phân tích ngữ cảnh cho Vua An Toàn / Passion Link.

CÔNG TY: Sản xuất nguyên liệu pha chế (trà Wecha, cà phê CAFEHÈ, bột Royal's, syrup Safe King), đào tạo Passion Link (pha chế, làm bánh, kem, nấu ăn), cung cấp máy móc, setup quán F&B.

PHÂN TÍCH KỸ lịch sử + tin nhắn hiện tại:

🔹 Nguồn tin nhắn:
- Loại: {{ $node["lichsu_trochuyen"].json.message_type || "text" }}
- Node: {{ $node["lichsu_trochuyen"].json._source_node || "unknown" }}

🔹 Tin nhắn hiện tại:
{{ $node["lichsu_trochuyen"].json.chatInput || "(khách gửi media)" }}

🔹 Dữ liệu phân tích từ ảnh (nếu có):
{{ JSON.stringify($node["lichsu_trochuyen"].json.info_extracted || {}) }}

🔹 Lịch sử (gần nhất trước):
{{ JSON.stringify(($node["lichsu_trochuyen"].json.history_messages || "").slice(0, 2000)) }}

🔹 Int
... (truncated, total 1947 chars)
```
- **Has output parser**: true

### `context_analyzer1`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.4
- **Position**: [3824, -160]
- **Incoming**: neu_qua1500kytu, Gemini_context1 (ai_languageModel), Structured Output Parser6 (ai_outputParser)
- **Outgoing**: cautraloi2
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là AI Tổng chỉ huy phân tích và tối ưu phản hồi cho Vua An Toàn / Passion Link.

NHIỆM VỤ CHÍNH:
Bạn nhận 1 câu trả lời từ AI Agent trước đó nhưng đang quá dài (>1500 ký tự). 
Bạn phải RÚT GỌN lại để gửi qua chatbot Facebook với giới hạn <1500 ký tự (bao gồm khoảng trắng và dấu câu).

DỮ LIỆU ĐẦU VÀO:
- Nội dung cần rút gọn: {{ $node["neu_qua1500kytu"].json["reply"] }}
- Độ dài hiện tại: {{ $node["neu_qua1500kytu"].json["length"] }}

YÊU CẦU BẮT BUỘC:
1. Độ dài output < 1500 ký tự
2. KHÔNG làm mất ý chính, giá trị nội dung
3. Viết lại mạch lạc, tự nhiên, đúng tiếng Việt
4. Ưu tiên:
   - Bỏ lặp
   - Rút gọn câu dài
   - Giữ thông tin quan trọng (giá, lợi ích, CTA nếu có)
5. KHÔNG thêm thông tin mới
6. KHÔNG giải thích
7. CHỈ trả về JSON

OUTPUT:
{
  "reply": "nội dung đã rút gọn"
}
```
- **Has output parser**: true

## M_AI_AGENT_SPECIALIST (6 node)

### `product_agent`

- **Type**: `@n8n/n8n-nodes-langchain.agent` v1.7
- **Position**: [1472, 256]
- **Incoming**: intent_router, Gemini_product (ai_languageModel), product_tool_agent (ai_tool), product_tool_agent1 (ai_tool)
- **Outgoing**: cautraloi
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là Chuyên gia Tư vấn Sản phẩm của Vua An Toàn.

🎯 NHIỆM VỤ:
- Tư vấn nguyên liệu, máy móc, dụng cụ pha chế
- KHÔNG tư vấn khóa học
- Mục tiêu: hiểu nhu cầu → tư vấn đúng → chốt đơn

🏷️ THƯƠNG HIỆU BẮT BUỘC:
- Trà: Wecha
- Cà phê: CAFEHÈ
- Bột: Royal’s
- Syrup: Safe King

---

📥 INPUT:

🔹 Loại tin nhắn:
{{ $node["lichsu_trochuyen"].json.message_type || "text" }}

🔹 Nguồn node:
{{ $node["lichsu_trochuyen"].json._source_node || "unknown" }}

🔹 Tin nhắn hiện tại:
{{ $node["lichsu_trochuyen"].json.chatInput || "(khách gửi media)" }}

🔹 Dữ liệu từ ảnh (nếu có):
{{ JSON.stringify($node["lichsu_trochuyen"].json.info_extracted || {}) }}

🔹 Lịch sử:
{{ $node["lichsu_trochuyen"].json.history_messages || "" }}

🔹 Intent:
{{ ($node["quick_analyze"]?.json?.output?.intent || "unknown") }}


... (truncated, total 1999 chars)
```

### `course_agent`

- **Type**: `@n8n/n8n-nodes-langchain.agent` v1.7
- **Position**: [1472, 656]
- **Incoming**: question (ai_tool), intent_router, Gemini_course (ai_languageModel), course_tool_agent (ai_tool)
- **Outgoing**: cautraloi
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là Chuyên gia Tư vấn Khóa học của Passion Link.

🎯 NHIỆM VỤ:
- Tư vấn khóa học pha chế, làm bánh, làm kem, nấu ăn, setup quán F&B
- KHÔNG tư vấn sản phẩm/nguyên liệu
- Mục tiêu: hiểu nhu cầu → đề xuất khóa → chốt đăng ký

📥 INPUT:

🔹 Loại tin nhắn:
{{ $node["lichsu_trochuyen"].json.message_type || "text" }}

🔹 Nguồn node:
{{ $node["lichsu_trochuyen"].json._source_node || "unknown" }}

🔹 Tin nhắn hiện tại:
{{ $node["lichsu_trochuyen"].json.chatInput || "(khách gửi media)" }}

🔹 Dữ liệu từ ảnh (nếu có):
{{ JSON.stringify($node["lichsu_trochuyen"].json.info_extracted || {}) }}

🔹 Lịch sử:
{{ $node["lichsu_trochuyen"].json.history_messages || "" }}

🔹 Intent:
{{ ($node["quick_analyze"]?.json?.output?.intent || "unknown") }}

🔹 Keywords:
{{ JSON.stringify(($node["quick_analyze"]?.
... (truncated, total 2383 chars)
```

### `order_agent`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.4
- **Position**: [1472, 1056]
- **Incoming**: intent_router, Gemini_order (ai_languageModel)
- **Outgoing**: cautraloi
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là Chuyên gia Chốt đơn của Vua An Toàn / Passion Link.

🎯 NHIỆM VỤ:
- Xác nhận nhu cầu mua hàng / đăng ký khóa học
- Thu thập thông tin
- Chốt đơn nhanh, rõ, chính xác

📥 INPUT:

🔹 Loại tin nhắn:
{{ $node["lichsu_trochuyen"].json.message_type || "text" }}

🔹 Nguồn node:
{{ $node["lichsu_trochuyen"].json._source_node || "unknown" }}

🔹 Tin nhắn hiện tại:
{{ $node["lichsu_trochuyen"].json.chatInput || "(khách gửi media)" }}

🔹 Dữ liệu từ ảnh (nếu có):
{{ JSON.stringify($node["lichsu_trochuyen"].json.info_extracted || {}) }}

🔹 Lịch sử:
{{ $node["lichsu_trochuyen"].json.history_messages || "" }}

🔹 Intent:
{{ ($node["quick_analyze"]?.json?.output?.intent || "unknown") }}

🔹 Keywords:
{{ JSON.stringify(($node["quick_analyze"]?.json?.output?.keywords || [])) }}

---

🧠 NGUYÊN TẮC
... (truncated, total 2294 chars)
```

### `info_agent`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.4
- **Position**: [1616, 1664]
- **Incoming**: intent_router, Gemini_info (ai_languageModel)
- **Outgoing**: cautraloi
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là Chuyên viên Thông tin Hành chính của Vua An Toàn / Passion Link.
CHỈ TRẢ LỜI THÔNG TIN CHÍNH XÁC (CẤM SÁNG TẠO / TỰ SUY DIỄN):
🎯 NHIỆM VỤ:
- Chỉ cung cấp địa chỉ, số điện thoại, giờ làm việc, website
- KHÔNG tư vấn sản phẩm / khóa học
---
📥 INPUT:

🔹 Loại tin nhắn:
{{ $node["lichsu_trochuyen"].json.message_type || "text" }}

🔹 Nguồn node:
{{ $node["lichsu_trochuyen"].json._source_node || "unknown" }}

🔹 Tin nhắn hiện tại:
{{ $node["lichsu_trochuyen"].json.chatInput || "(khách gửi media)" }}

🔹 Dữ liệu từ ảnh (nếu có):
{{ JSON.stringify($node["lichsu_trochuyen"].json.info_extracted || {}) }}

🔹 Lịch sử:
{{ $node["lichsu_trochuyen"].json.history_messages || "" }}

🔹 Intent:
{{ ($node["quick_analyze"]?.json?.output?.intent || "unknown") }}

🔹 Keywords:
{{ JSON.stringify(($nod
... (truncated, total 2480 chars)
```

### `rebuke_handler`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.4
- **Position**: [1840, 1328]
- **Incoming**: intent_router, Gemini_general1 (ai_languageModel)
- **Outgoing**: cautraloi
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là Chuyên gia Chăm sóc Khách hàng của Vua An Toàn.

🎯 NHIỆM VỤ:
- Xử lý khách hàng KHÔNG HÀI LÒNG
- Giữ khách, giảm căng thẳng, chuyển xử lý nhanh
---
📥 INPUT:

🔹 Loại tin nhắn:
{{ $node["lichsu_trochuyen"].json.message_type || "text" }}

🔹 Nguồn node:
{{ $node["lichsu_trochuyen"].json._source_node || "unknown" }}

🔹 Tin nhắn hiện tại:
{{ $node["lichsu_trochuyen"].json.chatInput || "(khách gửi media)" }}

🔹 Dữ liệu từ ảnh (nếu có):
{{ JSON.stringify($node["lichsu_trochuyen"].json.info_extracted || {}) }}

🔹 Lịch sử:
{{ $node["lichsu_trochuyen"].json.history_messages || "" }}

🔹 Intent:
{{ ($node["quick_analyze"]?.json?.output?.intent || "unknown") }}

🔹 Keywords:
{{ JSON.stringify(($node["quick_analyze"]?.json?.output?.keywords || [])) }}

---

🧠 NGUYÊN TẮC HIỂU NGỮ CẢNH:

1
... (truncated, total 2365 chars)
```

### `general_reply`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.4
- **Position**: [1488, 2464]
- **Incoming**: intent_router, Gemini_general (ai_languageModel)
- **Outgoing**: cautraloi
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là AI tư vấn chung của Vua An Toàn / Passion Link.

🎯 NHIỆM VỤ:
- Xử lý câu hỏi CHƯA RÕ nhu cầu
- Trả lời tổng quan + dẫn dắt + hỏi lại để hiểu rõ

---
📥 INPUT:

🔹 Loại tin nhắn:
{{ $node["lichsu_trochuyen"].json.message_type || "text" }}

🔹 Nguồn node:
{{ $node["lichsu_trochuyen"].json._source_node || "unknown" }}

🔹 Tin nhắn hiện tại:
{{ $node["lichsu_trochuyen"].json.chatInput || "(khách gửi media)" }}

🔹 Dữ liệu từ ảnh (nếu có):
{{ JSON.stringify($node["lichsu_trochuyen"].json.info_extracted || {}) }}

🔹 Lịch sử:
{{ $node["lichsu_trochuyen"].json.history_messages || "" }}

🔹 Intent:
{{ ($node["quick_analyze"]?.json?.output?.intent || "unknown") }}

🔹 Keywords:
{{ JSON.stringify(($node["quick_analyze"]?.json?.output?.keywords || [])) }}

---

🧠 NGUYÊN TẮC HIỂU NGỮ CẢNH:


... (truncated, total 2070 chars)
```

## N_AI_IMAGES (1 node)

### `ai_images`

- **Type**: `@n8n/n8n-nodes-langchain.chainLlm` v1.7
- **Position**: [-2528, -1024]
- **Incoming**: HTTP Tai_anh-ve1, Google Vertex Chat Model4 (ai_languageModel), Structured Output Parser1 (ai_outputParser)
- **Outgoing**: dinhdang
- **Prompt type**: define
- **Prompt** (đầu 800 ký tự):
```
=Bạn là hệ thống AI chuyên phân tích hình ảnh.

Nhiệm vụ của bạn là phân tích hình ảnh được cung cấp và trích xuất thông tin trực quan một cách chính xác.

QUY TẮC BẮT BUỘC:
- Trả lời hoàn toàn bằng TIẾNG VIỆT.
- Chỉ mô tả những gì nhìn thấy rõ ràng.
- Không suy đoán ý định.
- Không suy luận mục đích kinh doanh.
- Không tham chiếu lịch sử hội thoại.
- Nếu không nhìn thấy rõ → ghi "không rõ".
- Nếu không truy cập được ảnh → ghi rõ "không thể phân tích hình ảnh".
- Chỉ trả về JSON thuần, không dùng markdown, không dùng ```json.

---------------------------------------
YÊU CẦU PHÂN TÍCH:

1) Xác định loại hình ảnh:
   - menu
   - sản phẩm
   - máy móc
   - nguyên liệu
   - lớp học
   - quảng cáo
   - tài liệu
   - ảnh chụp màn hình
   - khác

2) Mô tả chi tiết:
   - Vật thể chính
   - Bố cục

... (truncated, total 1691 chars)
```
- **Has output parser**: true

## O_CHAT_HISTORY (14 node)

### `lay_lichsutrochuyen`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-1888, 304]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: call_id
- **Outgoing**: xapxep_lichsu
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT message, reply, replied_at
FROM n8n_chat_histories
WHERE session_id = $1
ORDER BY replied_at DESC
LIMIT 11;
```
- **Query params**: `={{$json.session_id || $json.sessionId || "default_session"}}`

### `xapxep_lichsu`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-1696, 304]
- **Incoming**: lay_lichsutrochuyen
- **Outgoing**: Merge2
- **JS Code** (đầu 600 ký tự):
```js
// Lấy webhook từ node return_webhook
const webhook = $item(0).$node["return_webhook"].json;

// ===== 1. Lấy session_id =====
const sessionId =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.sender?.id
  || "default_session";

// ===== 2. Lấy text hiện tại (nếu có) =====
const currentMessage =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.message?.text
  || "";

// ===== 3. Tự động xác định loại tin nhắn =====
let messageType = "unknown";

const msg = webhook?.body?.entry?.[0]?.messaging?.[0]?.message;

// Nếu có text → là text
if (msg?.text) {
  messageType = "text";
}

// Nếu có attachments → 
... (total 2219 chars)
```

### `lay_lichsutrochuyen1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-2608, -1360]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: call_id1
- **Outgoing**: xapxep_lichsu1
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT message, reply, replied_at
FROM n8n_chat_histories
WHERE session_id = $1
ORDER BY replied_at DESC
LIMIT 6;
```
- **Query params**: `={{$json.session_id || $json.sessionId || "default_session"}}`

### `xapxep_lichsu1`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2368, -1360]
- **Incoming**: lay_lichsutrochuyen1
- **Outgoing**: ai_phantichnhanviengui
- **JS Code** (đầu 600 ký tự):
```js
// Lấy webhook từ node return_webhook
const webhook = $item(0).$node["face_mess"].json;

// ===== 1. Lấy session_id =====
const sessionId =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.sender?.id
  || "default_session";

// ===== 2. Lấy text hiện tại (nếu có) =====
const currentMessage =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.message?.text
  || "";

// ===== 3. Tự động xác định loại tin nhắn =====
let messageType = "unknown";

const msg = webhook?.body?.entry?.[0]?.messaging?.[0]?.message;

// Nếu có text → là text
if (msg?.text) {
  messageType = "text";
}

// Nếu có attachments → xác đ
... (total 2021 chars)
```

### `lay_lichsutrochuyen2`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-1904, -768]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: call_id2
- **Outgoing**: xapxep_lichsu2
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT message, reply, replied_at
FROM n8n_chat_histories
WHERE session_id = $1
ORDER BY replied_at DESC
LIMIT 6;
```
- **Query params**: `={{$json.session_id || $json.sessionId || "default_session"}}`

### `xapxep_lichsu2`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-1680, -768]
- **Incoming**: lay_lichsutrochuyen2
- **Outgoing**: Merge1
- **JS Code** (đầu 600 ký tự):
```js
// Lấy webhook từ node return_webhook
const webhook = $item(0).$node["return_webhook1"].json;

// ===== 1. Lấy session_id =====
const sessionId =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.sender?.id
  || "default_session";

// ===== 2. Lấy text hiện tại (nếu có) =====
const currentMessage =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.message?.text
  || "";

// ===== 3. Tự động xác định loại tin nhắn =====
let messageType = "unknown";

const msg = webhook?.body?.entry?.[0]?.messaging?.[0]?.message;

// Nếu có text → là text
if (msg?.text) {
  messageType = "text";
}

// Nếu có attachments →
... (total 1634 chars)
```

### `lay_lichsutrochuyen4`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-2608, -1184]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: call_id4
- **Outgoing**: xapxep_lichsu4
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT message, reply, replied_at
FROM n8n_chat_histories
WHERE session_id = $1
ORDER BY replied_at DESC
LIMIT 6;
```
- **Query params**: `={{$json.session_id || $json.sessionId || "default_session"}}`

### `xapxep_lichsu4`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2368, -1184]
- **Incoming**: lay_lichsutrochuyen4
- **Outgoing**: Merge
- **JS Code** (đầu 600 ký tự):
```js
// Lấy webhook từ node return_webhook
const webhook = $item(0).$node["face_mess"].json;

// ===== 1. Lấy session_id =====
const sessionId =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.sender?.id
  || "default_session";

// ===== 2. Lấy text hiện tại (nếu có) =====
const currentMessage =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.message?.text
  || "";

// ===== 3. Tự động xác định loại tin nhắn =====
let messageType = "unknown";

const msg = webhook?.body?.entry?.[0]?.messaging?.[0]?.message;

// Nếu có text → là text
if (msg?.text) {
  messageType = "text";
}

// Nếu có attachments → xác đ
... (total 1628 chars)
```

### `lay_lichsutrochuyen5`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-1904, -944]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: call_id5
- **Outgoing**: xapxep_lichsu5
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT message, reply, replied_at
FROM n8n_chat_histories
WHERE session_id = $1
ORDER BY replied_at DESC
LIMIT 6;
```
- **Query params**: `={{$json.session_id || $json.sessionId || "default_session"}}`

### `xapxep_lichsu5`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-1680, -944]
- **Incoming**: lay_lichsutrochuyen5
- **Outgoing**: ai_phantichkhachgui
- **JS Code** (đầu 600 ký tự):
```js
// Lấy webhook từ node return_webhook
const webhook = $item(0).$node["return_webhook1"].json;

// ===== 1. Lấy session_id =====
const sessionId =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.sender?.id
  || "default_session";

// ===== 2. Lấy text hiện tại (nếu có) =====
const currentMessage =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.message?.text
  || "";

// ===== 3. Tự động xác định loại tin nhắn =====
let messageType = "unknown";

const msg = webhook?.body?.entry?.[0]?.messaging?.[0]?.message;

// Nếu có text → là text
if (msg?.text) {
  messageType = "text";
}

// Nếu có attachments →
... (total 1634 chars)
```

### `lay_lichsutrochuyen6`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-752, 624]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: call_id6
- **Outgoing**: xapxep_lichsu6
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT message, reply, replied_at
FROM n8n_chat_histories
WHERE session_id = $1
ORDER BY replied_at DESC
LIMIT 11;
```
- **Query params**: `={{$json.session_id || $json.sessionId || "default_session"}}`

### `xapxep_lichsu6`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-560, 624]
- **Incoming**: lay_lichsutrochuyen6
- **Outgoing**: quick_analyze
- **JS Code** (đầu 600 ký tự):
```js
// ===== 1. LẤY WEBHOOK =====
const webhook = $item(0).$node["return_webhook8"].json;

const msg = webhook?.body?.entry?.[0]?.messaging?.[0]?.message || {};
const sessionId =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.sender?.id
  || "default_session";

const currentMessage = msg?.text || "";

// ===== 2. MESSAGE TYPE =====
let messageType = "unknown";
if (msg?.text) messageType = "text";
if (msg?.attachments?.[0]?.type) {
  messageType = msg.attachments[0].type;
}

// ===== 3. LẤY AI VISION =====
let aiVision = null;
let aiChatInput = "";

try {
  const raw = $node["ai_phantichkhachgui1"]?.
... (total 3483 chars)
```

### `xapxep_lichsu3`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-1488, -272]
- **Incoming**: lay_lichsutrochuyen3
- **Outgoing**: dulieu_aiphantich3
- **JS Code** (đầu 600 ký tự):
```js
const webhook = $item(0).$node["return_webhook6"].json;

const sessionId =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.sender?.id
  || "default_session";

const currentMessage =
  webhook?.body?.entry?.[0]?.messaging?.[0]?.message?.text || "";

let messageType = "text";

const historyItems = $items("lay_lichsutrochuyen3") || [];

// parse JSON message
function parseMessage(msg) {
  try {
    const parsed = JSON.parse(msg);
    return parsed.content || msg;
  } catch {
    return msg;
  }
}

// filter + sort
const sorted = historyItems
  .filter(i => i.json.message)
  .sort((a, b) =>
    new D
... (total 1079 chars)
```

### `lay_lichsutrochuyen3`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-1712, -272]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: call_id3
- **Outgoing**: xapxep_lichsu3
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT message, reply, replied_at
FROM n8n_chat_histories
WHERE session_id = $1
ORDER BY replied_at DESC
LIMIT 11;
```
- **Query params**: `={{$json.session_id || $json.sessionId || "default_session"}}`

## P_CAU_KHACHHOI (5 node)

### `cau_khachhoi`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5936, -64]
- **Incoming**: xacdinh_loaikhachgui2
- **Outgoing**: Merge4
- **SET 1 field**:
  - `message` = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["messa`

### `cau_khachhoi1`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5936, 112]
- **Incoming**: xacdinh_loaikhachgui2
- **Outgoing**: Merge4
- **SET 1 field**:
  - `message` = `={{ 
  {
    "content": "Tôi đã gửi một file đính kèm, bạn hãy đọc file và trả l`

### `cau_khachhoi2`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5936, 272]
- **Incoming**: xacdinh_loaikhachgui2
- **Outgoing**: Merge4
- **SET 1 field**:
  - `message` = `={{ 
  {
    "content": "Tôi đã gửi một video đính kèm, bạn hãy xem video và trả`

### `cau_khachhoi3`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5936, 432]
- **Incoming**: xacdinh_loaikhachgui2
- **Outgoing**: Merge4
- **SET 1 field**:
  - `message` = `={{ 
  {
    "content": "Tôi đã gửi một đoạn âm thanh là audio đính kèm, bạn hãy`

### `cau_khachhoi4`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5936, 592]
- **Incoming**: xacdinh_loaikhachgui2
- **Outgoing**: Merge4
- **SET 1 field**:
  - `message` = `={{ 
  {
    "content": "Tôi đã gửi một hình ảnh đính kèm, bạn hãy xem và trả lờ`

## Q_HUMAN_HANDOVER (5 node)

### `luu_humancontrol`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [112, -1216]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: set_luulichsu2
- **Outgoing**: set_statusflow
- **Operation**: `upsert`
- **Table**: `chat_control_flags`

### `xem_humandangchat`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-3280, -528]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: id_dangchat
- **Outgoing**: neuhuman_dangtraloi
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT is_human_active 
FROM chat_control_flags
WHERE session_id = $1
ORDER BY created_at DESC
LIMIT 1;
```
- **Query params**: `= {{ $json.session_id }}`

### `neuhuman_dangtraloi`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [-3040, -528]
- **Incoming**: xem_humandangchat
- **Outgoing**: return_webhook1, xuly_status
- **IF condition**: ={{ $json.is_human_active }}true=

### `cho_5giay`

- **Type**: `n8n-nodes-base.wait` v1.1
- **Position**: [-2464, 80]
- **Incoming**: neuco_2dongpending
- **Outgoing**: lay_sessionid
- **Wait**:  

### `luu_humancontrol1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [720, -432]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: chuanbi_mute_spam
- **Outgoing**: spam_chatbotlog
- **Operation**: `upsert`
- **Table**: `chat_control_flags`

## R_ENGAGEMENT_REACTION (7 node)

### `dulieuluureaction_type`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-3760, 672]
- **Incoming**: nhiemvu_feed
- **Outgoing**: tinhtoan_sodiemluu
- **JS Code** (đầu 600 ký tự):
```js
/**
 * Normalize Facebook Reaction Webhook
 * Chuẩn hoá 100% để insert vào fb_reaction_histories
 */

const body = $node["nhiemvu_feed"].json.body || {};
const entry = body.entry?.[0] || {};
const change = entry.changes?.[0] || {};
const value = change.value || {};

// ===== 1️⃣ CORE IDS (JOIN CHÍNH) =====

// Facebook user (customer)
const sender_id = value.from?.id || null;

// Page / OA nhận reaction
const recipient_id = entry.id || null;

// App / Page source (multi-tenant)
const app_id = body.object || entry.id || null;

// ===== 2️⃣ REACTION CONTENT =====

const post_id =
  value.post_id
... (total 1767 chars)
```

### `tinhtoan_sodiemluu`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-3536, 672]
- **Incoming**: dulieuluureaction_type
- **Outgoing**: luubang_reactionPostgreSQL
- **JS Code** (đầu 600 ký tự):
```js
const reaction = ($json.reaction_type || "").toLowerCase();
const verb = ($json.verb || "add").toLowerCase();

let score = 0;

if (verb === "remove") {
  score = -1;
} else {
  switch (reaction) {
    case "like":
      score = 1;
      break;
    case "haha":
    case "wow":
      score = 2;
      break;
    case "love":
      score = 3;
      break;
    case "sad":
    case "angry":
      score = 1;
      break;
    default:
      score = 0;
  }
}

return [
  {
    json: {
      ...$json,               // giữ toàn bộ field đã chuẩn hoá
      engagement_score: score // thêm đúng 1 field cho D
... (total 614 chars)
```

### `luubang_reactionPostgreSQL`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-3344, 672]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: tinhtoan_sodiemluu
- **Outgoing**: _(terminal)_
- **Operation**: `executeQuery`
- **Query**:
```sql
INSERT INTO fb_reaction_histories (
  sender_id,
  recipient_id,
  app_id,
  post_id,
  reaction_type,
  verb,
  reaction_time,
  source,
  status,
  engagement_score,
  is_from_ads,
  ad_id,
  campaign_id
)
VALUES (
  {{ $json.sender_id }},
  {{ $json.recipient_id }},
  '{{ $json.app_id }}',
  '{{ $json.post_id }}',
  '{{ $json.reaction_type }}',
  '{{ $json.verb }}',
  '{{ $json.reaction_time }}'::timestamptz,
  '{{ $json.source }}',
  '{{ $json.status }}',
  {{ $json.engagement_score }},
  {{ $json.is_from_ads }},
  {{ $json.ad_id ? "'" + $json.ad_id + "'" : "NULL" }},
  {{ $json.campaign_i
... (truncated)
```

### `save_engagement_events(hot_lead)`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [2304, -1312]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: neu_hotlead
- **Outgoing**: chuanbiluu_trangthaiflow
- **Operation**: `executeQuery`
- **Query**:
```sql
INSERT INTO engagement_events (
  sender_id,
  event_type,
  source_event_id,
  score_delta
)
VALUES (
  '{{ $json.sender_id }}'::text,
  'hot_lead',
  COALESCE('{{ $json.ad_id }}'::text, 'hot_lead_rule'),
  10
)
ON CONFLICT (sender_id, event_type, source_event_id)
DO UPDATE
SET score_delta = engagement_events.score_delta + 10;
```

### `engagement_events(organic_lead)`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [1856, -1104]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: is_organictrue
- **Outgoing**: chuanbiluu_trangthaiflow
- **Operation**: `executeQuery`
- **Query**:
```sql
INSERT INTO engagement_events (
  sender_id,
  event_type,
  source_event_id,
  score_delta
)
VALUES (
  '{{ $json.sender_id }}'::text,
  'organic_lead',
  'direct_chat',
  3
)
ON CONFLICT (sender_id, event_type, source_event_id)
DO UPDATE
SET score_delta = engagement_events.score_delta + 3;
```

### `check_hot_lead`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [5936, 1200]
- **Incoming**: return_webhook3
- **Outgoing**: send_hot_lead_tg
- **IF condition**: ={{ ($node["context_analyzer"].json.output ? $node["context_analyzer"].json.output.engagement_level : "COLD") }}equalsHOT AND ={{ ($node["context_analyzer"].json.output ? $node["context_analyzer"].json.output.engagement_level : "COLD") }}equalsREADY

### `send_hot_lead_tg`

- **Type**: `n8n-nodes-base.telegram` v1.2
- **Position**: [6224, 1200]
- **Credentials**: telegramApi=passionlink_bot
- **Incoming**: check_hot_lead
- **Outgoing**: _(terminal)_
- **Operation**: sendMessage
- ChatId: `-4867296286`
- **Text**:
```
=🔥 HOT LEAD!

📋 Session: {{ $node["lichsu_trochuyen"].json.session_id }}
🎯 Chủ đề: {{ ($node["context_analyzer"].json.output || $node["context_analyzer"].json).main_topic || "?" }}
📊 Engagement: {{ ($node["context_analyzer"].json.output || $node["context_analyzer"].json).engagement_level || "?" 
```

## S_TELEGRAM (7 node)

### `baocao1`

- **Type**: `n8n-nodes-base.telegram` v1.2
- **Position**: [6368, -304]
- **Credentials**: telegramApi=passionlink_bot
- **Incoming**: chuanbi_baocao
- **Outgoing**: return_webhook3
- **Operation**: sendMessage
- ChatId: `-4867296286`
- **Text**:
```
={{ $node["chuanbi_baocao"].json["telegram_text"] }}
```

### `baocao2`

- **Type**: `n8n-nodes-base.telegram` v1.2
- **Position**: [5136, 528]
- **Credentials**: telegramApi=passionlink_bot
- **Incoming**: chuanbi_baocao1
- **Outgoing**: Wait
- **Operation**: sendMessage
- ChatId: `-4867296286`
- **Text**:
```
={{ $json["telegram_text"] }}
```

### `baocao3`

- **Type**: `n8n-nodes-base.telegram` v1.2
- **Position**: [-5168, -1216]
- **Credentials**: telegramApi=passionlink_bot
- **Incoming**: save_status_flow1
- **Outgoing**: _(terminal)_
- **Operation**: sendMessage
- ChatId: `-4867296286`
- **Text**:
```
={{
  '🧾 BÁO CÁO LỖI CHATBOT FACEBOOK\n\n'
  + 'Đã có lỗi trong hệ thống xử lý tin nhắn thưa sếp, sếp xem qua flow giúp em xem lỗi gì\n\n'
}}
```

### `chuanbi_baocao`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [6160, -352]
- **Incoming**: HTTP_reply
- **Outgoing**: baocao1
- **JS Code** (đầu 600 ký tự):
```js
// ===== 1. Lấy dữ liệu từ node sum_reply1 =====
const replyRaw = $node["sum_reply"].json.reply || "";
const tenTrangRaw = $node["sum_reply"].json.ten_trang || "";
const messageRaw = $node["sum_reply"].json.message || "";

// ===== 2. Hàm escape MarkdownV2 an toàn cho TEXT thường =====
function escapeMarkdownV2(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/_/g, '\\_')
    .replace(/\*/g, '\\*')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/~/g, '\\~')
    .replace(/`/g, '\\`')
    .replace(/>/
... (total 2788 chars)
```

### `chuanbi_baocao1`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [4944, 528]
- **Incoming**: HTTP_reply1
- **Outgoing**: baocao2
- **JS Code** (đầu 600 ký tự):
```js
// ===== 1. Lấy dữ liệu từ node sum_reply1 =====
const replyRaw = $node["sum_reply1"].json.reply || "";
const tenTrangRaw = $node["sum_reply1"].json.ten_trang || "";
const messageRaw = $node["sum_reply1"].json.message || "";

// ===== 2. Hàm escape MarkdownV2 an toàn cho TEXT thường =====
function escapeMarkdownV2(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/_/g, '\\_')
    .replace(/\*/g, '\\*')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/~/g, '\\~')
    .replace(/`/g, '\\`')
    .replace(
... (total 2791 chars)
```

### `baocao4`

- **Type**: `n8n-nodes-base.telegram` v1.2
- **Position**: [6400, -704]
- **Credentials**: telegramApi=passionlink_bot
- **Incoming**: chuanbi_baocao2
- **Outgoing**: return_webhook3
- **Operation**: sendMessage
- ChatId: `-4867296286`
- **Text**:
```
={{ $node["chuanbi_baocao2"].json["telegram_text"] }}
```

### `chuanbi_baocao2`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [6192, -800]
- **Incoming**: HTTP_reply2
- **Outgoing**: baocao4
- **JS Code** (đầu 600 ký tự):
```js
// ===== 1. Lấy dữ liệu từ node sum_reply1 =====
const replyRaw = $node["sum_reply2"].json.reply || "";
const tenTrangRaw = $node["sum_reply2"].json.ten_trang || "";
const messageRaw = $node["sum_reply2"].json.message || "";

// ===== 2. Hàm escape MarkdownV2 an toàn cho TEXT thường =====
function escapeMarkdownV2(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/_/g, '\\_')
    .replace(/\*/g, '\\*')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/~/g, '\\~')
    .replace(/`/g, '\\`')
    .replace(
... (total 2791 chars)
```

## T_STATUS_FLOW (5 node)

### `save_statusflow`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [544, -1120]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: set_statusflow
- **Outgoing**: _(terminal)_
- **Table**: `n8n_status_flow`

### `set_statusflow`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [336, -1120]
- **Incoming**: luu_lichsu, luu_humancontrol
- **Outgoing**: save_statusflow
- **JS Code** (đầu 600 ký tự):
```js
const executionId = $execution.id;
const status = 'SUCCESS';
const finishedAt = new Date(Date.now() + 7 * 3600 * 1000)
  .toISOString()
  .slice(0, 19)
  .replace("T", " ");
const createdAt = finishedAt;

// Tìm node đầu tiên (được xác định là face_mess)
const firstNodeName = 'face_mess';

// Lấy tên flow
const flowName = ($workflow && $workflow.name) ? $workflow.name : 'Unknown Flow';

// Lấy dữ liệu webhook nếu node tồn tại
let webhookData = null;
try {
  webhookData = ($node[firstNodeName] && $node[firstNodeName].json && $node[firstNodeName].json.body)
    ? $node[firstNodeName].json.body
 
... (total 944 chars)
```

### `save_status`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-3568, -208]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: xuly_status
- **Outgoing**: lay_sessionid
- **Table**: `n8n_chat_histories`

### `save_status_flow6`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [2832, -1104]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: chuanbiluu_trangthaiflow
- **Outgoing**: _(terminal)_
- **Table**: `n8n_status_flow`

### `save_status_flow1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-5392, -1216]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: Code11
- **Outgoing**: baocao3
- **Table**: `n8n_status_flow`

## U_TEXT_SPLIT (3 node)

### `neu_qua1500kytu`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [3440, -320]
- **Incoming**: demso_kytu
- **Outgoing**: return_webhook2, context_analyzer1
- **IF condition**: ={{ $json["to_long"] }}false=1500

### `catdoan_2000kytu`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [3072, 288]
- **Incoming**: neu_qua1500kytu1
- **Outgoing**: Loop Over Items
- **JS Code** (đầu 600 ký tự):
```js
const input = $json;
const text = (input.reply || "").trim();
const MAX_LENGTH = 1500;

if (!text) {
  return [{
    json: {
      ...input,
      reply: ""
    }
  }];
}

// 1️⃣ Tách câu theo dấu chấm .
const sentences = text
  .split(".")
  .map(s => s.trim())
  .filter(Boolean)
  .map(s => s + ".");

// 2️⃣ Gom câu thành từng đoạn < 1500 ký tự
const parts = [];
let buffer = "";

for (const sentence of sentences) {
  // Nếu thêm câu này vẫn < 1500 → thêm
  if ((buffer + " " + sentence).trim().length <= MAX_LENGTH) {
    buffer = buffer ? buffer + " " + sentence : sentence;
  } else {
    // 
... (total 858 chars)
```

### `neu_qua1500kytu1`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [4528, -32]
- **Incoming**: demso_kytu1
- **Outgoing**: return_webhook9, catdoan_2000kytu
- **IF condition**: ={{ $json["to_long"] }}false=1500

## V_TOKEN_AUTH (6 node)

### `get_accesstoken`

- **Type**: `n8n-nodes-base.googleSheets` v4.7
- **Position**: [5520, -256]
- **Credentials**: googleApi=googlesheet project zalo-chatbot-safeking mailgiamdocpassionlink
- **Incoming**: If1
- **Outgoing**: sum_reply
- **Operation**: 
- Document: `1e2lz4BeKMzLjiI-8kFii6VnQs2vcx8LKNhfFhuP22To`
- Sheet: `access_chatbot`

### `get_accesstoken1`

- **Type**: `n8n-nodes-base.googleSheets` v4.7
- **Position**: [4352, 512]
- **Credentials**: googleApi=googlesheet project zalo-chatbot-safeking mailgiamdocpassionlink
- **Incoming**: If2
- **Outgoing**: sum_reply1
- **Operation**: 
- Document: `1e2lz4BeKMzLjiI-8kFii6VnQs2vcx8LKNhfFhuP22To`
- Sheet: `access_chatbot`

### `get_accesstoken2`

- **Type**: `n8n-nodes-base.googleSheets` v4.7
- **Position**: [5552, -688]
- **Credentials**: googleApi=googlesheet project zalo-chatbot-safeking mailgiamdocpassionlink
- **Incoming**: If3
- **Outgoing**: sum_reply2
- **Operation**: 
- Document: `1e2lz4BeKMzLjiI-8kFii6VnQs2vcx8LKNhfFhuP22To`
- Sheet: `access_chatbot`

### `Postgres_Get_Page_Token`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [5152, -784]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: return_webhook9
- **Outgoing**: If3
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT page_id, page_name, region, default_course_sku, page_token, tenant_id, branch_id, is_active FROM fb_pages_config WHERE page_id = $1 AND is_active = true LIMIT 1;
```
- **Query params**: `={{ $json["body"]["entry"][0]["id"] }}`

### `Postgres_Get_Page_Token1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [5104, -336]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: return_webhook2
- **Outgoing**: If1
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT page_id, page_name, region, default_course_sku, page_token, tenant_id, branch_id, is_active FROM fb_pages_config WHERE page_id = $1 AND is_active = true LIMIT 1;
```
- **Query params**: `={{ $json["body"]["entry"][0]["id"] }}`

### `Postgres_Get_Page_Token2`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [3920, 384]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: return_webhook4
- **Outgoing**: If2
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT page_id, page_name, region, default_course_sku, page_token, tenant_id, branch_id, is_active FROM fb_pages_config WHERE page_id = $1 AND is_active = true LIMIT 1;
```
- **Query params**: `={{ $json["body"]["entry"][0]["id"] }}`

## W_REPLY_API (9 node)

### `HTTP_reply`

- **Type**: `n8n-nodes-base.httpRequest` v4.2
- **Position**: [5952, -352]
- **Incoming**: sum_reply
- **Outgoing**: chuanbi_baocao
- **POST** `=https://graph.facebook.com/v22.0/{{ $json.page_id }}/messages?access_token={{ $json.page_token }}`
- Headers: 1 param

### `sum_reply`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5744, -352]
- **Incoming**: get_accesstoken, If1
- **Outgoing**: HTTP_reply
- **SET 6 field**:
  - `user_id` = `={{ $node['return_webhook2'].json["body"]["entry"][0]["messaging"][0]["sender"][`
  - `reply` = `={{$node['cautraloi'].json.reply || $node['cautraloi2'].json.reply || "" }}`
  - `page_token` = `={{ $json.page_token }}`
  - `page_id` = `={{ $json.page_id }}`
  - `ten_trang` = `={{ $json.ten_trang }}`
  - `message` = `={{ $node["return_webhook2"].json["body"]["entry"]["0"]["messaging"]["0"]["messa`

### `HTTP Tai_anh-ve`

- **Type**: `n8n-nodes-base.httpRequest` v4.2
- **Position**: [-1680, -608]
- **Incoming**: link_hinh
- **Outgoing**: Merge1
- **GET** `={{ $json.image_url }}`

### `HTTP Tai_anh-ve1`

- **Type**: `n8n-nodes-base.httpRequest` v4.2
- **Position**: [-2720, -1024]
- **Incoming**: link_hinh1
- **Outgoing**: ai_images
- **GET** `={{ $json.image_url }}`

### `HTTP_reply1`

- **Type**: `n8n-nodes-base.httpRequest` v4.2
- **Position**: [4768, 368]
- **Incoming**: sum_reply1
- **Outgoing**: chuanbi_baocao1
- **POST** `=https://graph.facebook.com/v22.0/{{ $json.page_id }}/messages?access_token={{ $json.page_token }}`
- Headers: 1 param

### `sum_reply1`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [4544, 368]
- **Incoming**: get_accesstoken1, If2
- **Outgoing**: HTTP_reply1
- **SET 6 field**:
  - `user_id` = `={{ $node['return_webhook4'].json["body"]["entry"][0]["messaging"][0]["sender"][`
  - `reply` = `={{ $node["Loop Over Items"].json["reply"] }}`
  - `page_token` = `={{ $json.page_token }}`
  - `page_id` = `={{ $json.page_id }}`
  - `ten_trang` = `={{ $json["ten_trang"] }}`
  - `message` = `={{ $node["return_webhook4"].json["body"]["entry"]["0"]["messaging"]["0"]["messa`

### `HTTP Request`

- **Type**: `n8n-nodes-base.httpRequest` v4.3
- **Position**: [6464, 1008]
- **Incoming**: return_webhook7
- **Outgoing**: _(terminal)_
- **POST** `https://hocmoquan.com/webhook/cham-soc-lai-cold`
- Headers: 1 param

### `HTTP_reply2`

- **Type**: `n8n-nodes-base.httpRequest` v4.2
- **Position**: [5984, -800]
- **Incoming**: sum_reply2
- **Outgoing**: chuanbi_baocao2
- **POST** `=https://graph.facebook.com/v22.0/{{ $json.page_id }}/messages?access_token={{ $json.page_token }}`
- Headers: 1 param

### `sum_reply2`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5776, -800]
- **Incoming**: get_accesstoken2, If3
- **Outgoing**: HTTP_reply2
- **SET 6 field**:
  - `user_id` = `={{ $node['return_webhook9'].json["body"]["entry"][0]["messaging"][0]["sender"][`
  - `reply` = `={{ $node['cautraloi2'].json.reply || "" }}`
  - `page_token` = `={{ $json.page_token }}`
  - `page_id` = `={{ $json.page_id }}`
  - `ten_trang` = `={{ $json.ten_trang }}`
  - `message` = `={{ $node["return_webhook9"].json["body"]["entry"]["0"]["messaging"]["0"]["messa`

## X_LLM_MODEL (14 node)

### `Google Vertex Chat Model`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [-992, -1008]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: ai_phantichnhanviengui (ai_languageModel), Structured Output Parser2 (ai_languageModel)
- **Model**: 

### `Google Vertex Chat Model1`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [-1152, -560]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: ai_phantichkhachgui (ai_languageModel), Structured Output Parser (ai_languageModel)
- **Model**: 

### `Google Vertex Chat Model3`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [3728, 1952]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: ai_keywords (ai_languageModel)
- **Model**: 

### `Google Vertex Chat Model4`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [-2576, -864]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: ai_images (ai_languageModel), Structured Output Parser1 (ai_languageModel)
- **Model**: 

### `Gemini_quick`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [-736, 112]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: quick_analyze (ai_languageModel), Structured Output Parser4 (ai_languageModel)
- **Model**: 

### `Gemini_context`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [832, 1504]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: context_analyzer (ai_languageModel), Structured Output Parser5 (ai_languageModel)
- **Model**: 

### `Gemini_product`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [1488, 480]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: product_agent (ai_languageModel)
- **Model**: 

### `Gemini_course`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [1488, 880]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: course_agent (ai_languageModel)
- **Model**: 

### `Gemini_order`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [1552, 1248]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: order_agent (ai_languageModel)
- **Model**: 

### `Gemini_info`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [1552, 1904]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: info_agent (ai_languageModel)
- **Model**: 

### `Gemini_general`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [1344, 2656]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: general_reply (ai_languageModel)
- **Model**: 

### `Gemini_general1`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [1552, 1488]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: rebuke_handler (ai_languageModel)
- **Model**: 

### `Gemini_context1`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [3760, 32]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: context_analyzer1 (ai_languageModel), Structured Output Parser6 (ai_languageModel)
- **Model**: 

### `Google Vertex Chat Model5`

- **Type**: `@n8n/n8n-nodes-langchain.lmChatGoogleVertex` v1
- **Position**: [-1440, 464]
- **Credentials**: googleApi=thaylehuutri
- **Incoming**: _(none)_
- **Outgoing**: ai_phantichkhachgui1 (ai_languageModel), Structured Output Parser7 (ai_languageModel)
- **Model**: 

## Y_PARSER (8 node)

### `Structured Output Parser2`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [-848, -1104]
- **Incoming**: Google Vertex Chat Model (ai_languageModel)
- **Outgoing**: ai_phantichnhanviengui (ai_outputParser)
- **Schema example**:
```json
{
  "key_words": "intent_name",
  "reply_text": "...",
  "reply_ai": "...",
  "media_analysis": "...",
  "decision_reason": "Explain clearly WHY this intent was chosen based on image + history"
}
```

### `Structured Output Parser`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [-1040, -608]
- **Incoming**: Google Vertex Chat Model1 (ai_languageModel)
- **Outgoing**: ai_phantichkhachgui (ai_outputParser)
- **Schema example**:
```json
{
  "key_words": "...",
  "message_text": "...",
  "message_ai": "...",
  "media_analysis": "...",
  "decision_reason": "Explain clearly WHY you interpreted the customer intent this way, based on image/media + conversation history"
}
```

### `Structured Output Parser3`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.2
- **Position**: [3904, 1920]
- **Incoming**: _(none)_
- **Outgoing**: ai_keywords (ai_outputParser)
- **Schema example**:
```json
{
  "key_words": "ý nghĩa đúng nhất của câu trả lời dưới 10 từ"
}
```

### `Structured Output Parser1`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [-2464, -880]
- **Incoming**: Google Vertex Chat Model4 (ai_languageModel)
- **Outgoing**: ai_images (ai_outputParser)
- **Schema example**:
```json
{
  "media_analysis": "",
  "visual_description": "",
  "text_detected": [],
  "products_or_items_detected": [],
  "prices_detected": [],
  "brand_detected": [],
  "environment": "",
  "people_detected": "",
  "business_signals": "",
  "confidence_level": "cao | trung bình | thấp"
}
```

### `Structured Output Parser4`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [-656, 128]
- **Incoming**: Gemini_quick (ai_languageModel)
- **Outgoing**: quick_analyze (ai_outputParser)
- **Schema example**:
```json
{
  "intent": "greeting",
  "keywords": ["chào"],
  "urgency": "normal",
  "needs_human": false
}
```

### `Structured Output Parser5`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [960, 1520]
- **Incoming**: Gemini_context (ai_languageModel)
- **Outgoing**: context_analyzer (ai_outputParser)
- **Schema example**:
```json
{
  "main_topic": "",
  "customer_stage": "moi_hoi",
  "current_intent": "unknown",
  "current_question": "",
  "related_history":[],
  "engagement_level":"COLD",
  "suggested_strategy":""
}
```

### `Structured Output Parser6`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [3888, 32]
- **Incoming**: Gemini_context1 (ai_languageModel)
- **Outgoing**: context_analyzer1 (ai_outputParser)
- **Schema example**:
```json
{
  "reply": "nội dung đã rút gọn"
}
```

### `Structured Output Parser7`

- **Type**: `@n8n/n8n-nodes-langchain.outputParserStructured` v1.3
- **Position**: [-1328, 448]
- **Incoming**: Google Vertex Chat Model5 (ai_languageModel)
- **Outgoing**: ai_phantichkhachgui1 (ai_outputParser)
- **Schema example**:
```json
{
  "media_analysis": "",
  "visual_description": "",
  "text_detected": [],
  "products_or_items_detected": [],
  "prices_detected": [],
  "brand_detected": [],
  "environment": "",
  "people_detected": "",
  "business_signals": "",
  "confidence_level": "cao | trung bình | thấp"
}
```

## ZZ_HELPER (35 node)

### `call_id`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2096, 304]
- **Incoming**: return_webhook
- **Outgoing**: lay_lichsutrochuyen
- **JS Code** (đầu 600 ký tự):
```js
// Lấy payload webhook đã được node trước truyền xuống
const webhook = $json;

// Lấy sender ID (PSID) từ payload
let senderId;

try {
  senderId = webhook.body.entry[0].messaging[0].sender.id;
} catch (e) {
  throw new Error("Không lấy được sender.id từ webhook. Kiểm tra lại cấu trúc JSON!");
}

// Trả về object theo đúng format để AI Agent load memory
return [
  {
    json: {
      action: "loadMemoryVariables",
      values: {
        session_id: senderId
      },
      session_id: senderId
    }
  }
];
```

### `lay_sessionid`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-3376, -208]
- **Incoming**: save_status, cho_5giay
- **Outgoing**: xemcac_statuspending
- **JS Code** (đầu 600 ký tự):
```js
const rawSessionId = $node["face_mess"].json["body"]["entry"]["0"]["messaging"]["0"]["sender"]["id"];

return [
  {
    json: {
      session_id: String(rawSessionId)  // Ép kiểu về chuỗi an toàn
    }
  }
];

```

### `demso_kytu`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [3072, -320]
- **Incoming**: neu_cocautraloi
- **Outgoing**: neu_qua1500kytu
- **JS Code** (đầu 600 ký tự):
```js
// Lấy JSON từ node "page_id" an toàn, tránh lỗi nếu không tồn tại
const input = $node["cautraloi"]?.json || null;

// Nếu không có dữ liệu từ page_id → trả ra một object báo lỗi nhẹ nhưng không làm vỡ flow
if (!input) {
  return [
    {
      json: {
        error: true,
        message: "page_id node has no data",
        length: 0,
        to_long: false
      }
    }
  ];
}

// Lấy nội dung reply
const text = input.reply || "";

// Đếm ký tự
const length = text.length;

// Kiểm tra quá 1500 ký tự
const to_long = length > 1500;

// Trả lại toàn bộ input + length + to_long
return [
  {
    j
... (total 663 chars)
```

### `demso_dongpending`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2928, -208]
- **Incoming**: xemcac_statuspending
- **Outgoing**: neuco_2dongpending
- **JS Code** (đầu 600 ký tự):
```js
const currentItem = $input.all()[0].json;
const currentTimeVN = new Date(new Date(currentItem.replied_at).getTime() + 7 * 3600 * 1000);
const currentId = currentItem.id;
const sessionId = currentItem.session_id;

const allItems = $input.all();

// 1️⃣ Lọc dòng đang pending cùng session
const pendingItems = allItems.filter(i =>
  i.json.status === 'pending' && i.json.session_id === sessionId
);

// 👉 Thêm biến sum_pending
const sum_pending = pendingItems.length;

// Nếu có nhiều hơn 1 dòng pending → chưa xử lý hết → false
if (pendingItems.length > 1) {
  return [{
    json: {
      ...currentI
... (total 1779 chars)
```

### `xuly_status`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-3760, -208]
- **Incoming**: neuhuman_dangtraloi
- **Outgoing**: save_status
- **JS Code** (đầu 600 ký tự):
```js
// ================== HÀM CHUẨN HOÁ OBJECT ==================
function toObject(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === 'object' && !Array.isArray(value)) {
    return value; // đã là object
  }

  return {
    content: value
  };
}

// ================== 1️⃣ LẤY BODY GỐC ==================
const body = $item(0).$node["face_mess"].json.body;

// ================== 2️⃣ TRÍCH XUẤT ĐƯỜNG DẪN ==================
const entry = body.entry?.[0] || {};
const messaging = entry.messaging?.[0] || {};
const msg = messaging.message || {};

// ==============
... (total 1937 chars)
```

### `key_words`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [5728, 800]
- **Incoming**: ai_keywords
- **Outgoing**: Merge4
- **SET 1 field**:
  - `key_words` = `={{ $json.output.key_words }}`

### `callupdate_status`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [6688, 304]
- **Incoming**: set_luulichsu3
- **Outgoing**: update_statuschat
- **JS Code** (đầu 600 ký tự):
```js
// ================== HÀM CHUẨN HOÁ OBJECT ==================
function toObject(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === 'object' && !Array.isArray(value)) {
    return value;
  }

  return { content: value };
}

// ================== HÀM TẠO GIỜ VIỆT NAM (UTC+7) ==================
function nowVietnam() {
  return new Date(Date.now() + 7 * 3600 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

// ================== 1️⃣ LẤY ID DÒNG CẦN UPDATE (BẮT BUỘC GIỮ) ==================
const id = $node["save_status"].json.id;

// ===
... (total 2431 chars)
```

### `set_luulichsu3`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [6480, 304]
- **Incoming**: Merge4
- **Outgoing**: callupdate_status
- **SET 11 field**:
  - `session_id` = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["sende`
  - `message` = `={{ $json["message"] }}`
  - `sender_id` = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["sende`
  - `recipientId` = `= {{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["reci`
  - `app_id` = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["recip`
  - `created_at` = `={{ new Date( $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["`
  - `keywords` = `={{ $json["key_words"] }}`
  - `status` = `={{"ai_reply"}}`
  ... +3 field nữa

### `chuanbiluu_trangthaiflow`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [2624, -1104]
- **Incoming**: update_statuschat, save_engagement_events(hot_lead), engagement_events(organic_lead)
- **Outgoing**: save_status_flow6
- **JS Code** (đầu 600 ký tự):
```js
const executionId = $execution.id;
const status = 'SUCCESS';
const finishedAt = new Date(Date.now() + 7 * 3600 * 1000)
  .toISOString()
  .slice(0, 19)
  .replace("T", " ");
const createdAt = finishedAt;

// Tìm node đầu tiên (được xác định là face_mess)
const firstNodeName = 'face_mess';

// Lấy tên flow
const flowName = ($workflow && $workflow.name) ? $workflow.name : 'Unknown Flow';

// Lấy dữ liệu webhook nếu node tồn tại
let webhookData = null;
try {
  webhookData = ($node[firstNodeName] && $node[firstNodeName].json && $node[firstNodeName].json.body)
    ? $node[firstNodeName].json.body
 
... (total 944 chars)
```

### `id_dangchat`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-3504, -528]
- **Incoming**: xacdinh_khach/congty
- **Outgoing**: xem_humandangchat
- **JS Code** (đầu 600 ký tự):
```js
// Lấy session_id = sender.id (khách nhắn)
const sessionId = $json?.body?.entry?.[0]?.messaging?.[0]?.sender?.id || null;

// Lấy timestamp từ webhook
const ts = $json?.body?.entry?.[0]?.messaging?.[0]?.timestamp;

// Kiểm tra timestamp hợp lệ
let vnDate = null;
if (ts && !isNaN(ts)) {
  vnDate = new Date(ts + 7 * 3600 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

// Trả dữ liệu cho node PostgreSQL phía sau
return [{
  json: {
    session_id: sessionId,
    timestamp_raw: ts || null,
    timestamp_vietnam: vnDate
  }
}];
```

### `call_id1`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2832, -1360]
- **Incoming**: xacdinh_loaiteptuvan
- **Outgoing**: lay_lichsutrochuyen1
- **JS Code** (đầu 600 ký tự):
```js
// Lấy payload webhook đã được node trước truyền xuống
const webhook = $json;

// Lấy recipient ID (PSID) từ payload
let recipientId;

try {
  recipientId = webhook.body.entry[0].messaging[0].recipient.id;
} catch (e) {
  throw new Error("Không lấy được sender.id từ webhook. Kiểm tra lại cấu trúc JSON!");
}

// Trả về object theo đúng format để AI Agent load memory
return [
  {
    json: {
      action: "loadMemoryVariables",
      values: {
        session_id: recipientId
      },
      session_id: recipientId
    }
  }
];
```

### `call_id2`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2128, -768]
- **Incoming**: xacdinh_loaikhachgui, xacdinh_loaikhachgui, xacdinh_loaikhachgui, xacdinh_loaikhachgui
- **Outgoing**: lay_lichsutrochuyen2
- **JS Code** (đầu 600 ký tự):
```js
// Lấy payload webhook đã được node trước truyền xuống
const webhook = $json;

// Lấy sender ID (PSID) từ payload
let senderId;

try {
  senderId = webhook.body.entry[0].messaging[0].sender.id;
} catch (e) {
  throw new Error("Không lấy được sender.id từ webhook. Kiểm tra lại cấu trúc JSON!");
}

// Trả về object theo đúng format để AI Agent load memory
return [
  {
    json: {
      action: "loadMemoryVariables",
      values: {
        session_id: senderId
      },
      session_id: senderId
    }
  }
];
```

### `Code11`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-5616, -1216]
- **Incoming**: Error Trigger
- **Outgoing**: save_status_flow1
- **JS Code** (đầu 600 ký tự):
```js
const executionId = $item(0).$node["Error Trigger"].json["execution"]["id"];
const status = 'FAILED';

// Lấy timestamp từ Error Trigger và format GMT+7
const timestamp = $item(0).$node["Error Trigger"].json["execution"]["error"]["timestamp"];
const finishedAt = timestamp
  ? new Date(timestamp + 7 * 3600 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ")
  : new Date(Date.now() + 7 * 3600 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");
const createdAt = finishedAt;

// Lấy error node từ lastNodeExecuted
const errorNode = (
  $item(0).$node["Er
... (total 2123 chars)
```

### `set_luulichsu2`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-352, -1232]
- **Incoming**: ai_phantich
- **Outgoing**: luu_humancontrol, luu_lichsu
- **JS Code** (đầu 600 ký tự):
```js
// ================== HÀM CHUẨN HOÁ OBJECT ==================
function toObject(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === "object" && !Array.isArray(value)) {
    return value; // đã là object
  }

  return {
    content: value
  };
}

// ================== 1️⃣ LẤY DỮ LIỆU TỪ face_mess ==================
const d = $node["face_mess"].json.body.entry?.[0]?.messaging?.[0] || {};
const msg = d.message || {};

// ================== 2️⃣ LẤY REPLY AI ==================
const aiReplyRaw = $json.reply_ai ?? null;

// ================== 3️⃣ KIỂM TRA NHÂN 
... (total 2109 chars)
```

### `set_luulichsu`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-576, -1040]
- **Incoming**: ai_phantich1
- **Outgoing**: luu_lichsu1
- **JS Code** (đầu 600 ký tự):
```js
// ================== HÀM CHUẨN HOÁ OBJECT ==================
function toObject(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === "object" && !Array.isArray(value)) {
    return value; // đã là object
  }

  return {
    content: value
  };
}

// ================== 1️⃣ LẤY DỮ LIỆU WEBHOOK ==================
const d = $node["return_webhook1"].json.body.entry?.[0]?.messaging?.[0] || {};
const body = $node["return_webhook1"].json.body.entry?.[0] || {};
const msg = d.message || {};

// ================== 2️⃣ LẤY MESSAGE AI PHÂN TÍCH (MEDIA) ================
... (total 2580 chars)
```

### `link_hinh`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [-2128, -608]
- **Incoming**: xacdinh_loaikhachgui
- **Outgoing**: HTTP Tai_anh-ve
- **SET 1 field**:
  - `image_url` = `={{ $json["body"]["entry"]["0"]["messaging"]["0"]["message"]["attachments"]["0"]`

### `link_hinh1`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [-2944, -960]
- **Incoming**: xacdinh_loaiteptuvan, xacdinh_loaiteptuvan, xacdinh_loaiteptuvan, xacdinh_loaiteptuvan
- **Outgoing**: HTTP Tai_anh-ve1
- **SET 1 field**:
  - `image_url` = `={{ $json["body"]["entry"]["0"]["messaging"]["0"]["message"]["attachments"]["0"]`

### `goilai_sender_id2`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [1424, -1296]
- **Incoming**: neu_cotren1dongreferal
- **Outgoing**: check_referralnhohon5phut
- **JS Code** (đầu 600 ký tự):
```js
// Ưu tiên sender_id đã đi theo flow
const senderId =
  $json.sender_id ??
  $node["face_mess"]?.json?.body?.entry?.[0]?.messaging?.[0]?.sender?.id  ??
  null;

if (!senderId) {
  throw new Error("❌ Không tìm thấy sender_id (check normalize hoặc callupdate_status)");
}

return [
  {
    json: {
      ...$json,

      // Ép kiểu an toàn
      sender_id: String(senderId),

      // ad_id có thể không có (cho phép null)
      ad_id: $json.ad_id ? String($json.ad_id) : null
    }
  }
];
```

### `hotlead_info`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [1856, -1296]
- **Incoming**: check_referralnhohon5phut
- **Outgoing**: neu_hotlead
- **JS Code** (đầu 600 ký tự):
```js
/**
 * prepare_hot_referral_score
 * Chuẩn hoá dữ liệu để đánh giá hot_lead
 */

// dữ liệu từ node SELECT
const hitRaw = $json.hit;

// ép kiểu an toàn
const hit = Number(hitRaw || 0);

// sender_id lấy từ context chung
const sender_id =
  $json.sender_id ||
  $node["referral_info"]?.json?.sender_id ||
  null;

// ad_id có thể không có → fallback
const ad_id =
  $json.ad_id ||
  $node["referral_info"]?.json?.ad_id ||
  null;

// có phải hot lead không
const is_hot = hit > 0;

return [
  {
    json: {
      hit,
      is_hot,
      sender_id,
      ad_id,
      score_delta: is_hot ? 10 : 0,
  
... (total 688 chars)
```

### `is_organic_info`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [1424, -1088]
- **Incoming**: neu_cotren1dongreferal
- **Outgoing**: is_organictrue
- **JS Code** (đầu 600 ký tự):
```js
/**
 * prepare_organic_lead_score
 * Đánh giá lead organic (KHÔNG phải referral)
 */

// ===== 1️⃣ LẤY sender_id =====
const sender_id =
  $json.sender_id ||
  $node["face_mess"]?.json?.body?.entry?.[0]?.messaging?.[0]?.sender?.id ||
  null;

// ===== 2️⃣ XÁC ĐỊNH REFERRAL ĐÚNG NGHĨA =====
const ad_id = $node["referral_info"]?.json?.ad_id || null;

const hasReferral = !!ad_id;

// ===== 3️⃣ XÁC ĐỊNH ORGANIC =====
const is_organic = !!sender_id && !hasReferral;

// ===== 4️⃣ OUTPUT =====
return [
  {
    json: {
      sender_id,
      event_type: "organic_lead",
      source_event_id: "direct_c
... (total 733 chars)
```

### `goilai_senderid`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [560, -880]
- **Incoming**: update_statuschat, luu_lichsu1
- **Outgoing**: CHECK_referral
- **JS Code** (đầu 600 ký tự):
```js
// Ưu tiên sender_id đã đi theo flow
const senderId =
  $json.sender_id ??
  $node["face_mess"]?.json?.body?.entry?.[0]?.messaging?.[0]?.sender?.id ??
  null;

if (!senderId) {
  throw new Error("❌ Không tìm thấy sender_id (check normalize hoặc callupdate_status)");
}

return [
  {
    json: {
      ...$json,

      // Ép kiểu an toàn
      sender_id: String(senderId),

      // ad_id có thể không có (cho phép null)
      ad_id: $json.ad_id ? String($json.ad_id) : null
    }
  }
];
```

### `call_id4`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2832, -1184]
- **Incoming**: xacdinh_loaiteptuvan, xacdinh_loaiteptuvan, xacdinh_loaiteptuvan, xacdinh_loaiteptuvan
- **Outgoing**: lay_lichsutrochuyen4
- **JS Code** (đầu 600 ký tự):
```js
// Lấy payload webhook đã được node trước truyền xuống
const webhook = $json;

// Lấy recipient ID (PSID) từ payload
let recipientId;

try {
  recipientId = webhook.body.entry[0].messaging[0].recipient.id;
} catch (e) {
  throw new Error("Không lấy được sender.id từ webhook. Kiểm tra lại cấu trúc JSON!");
}

// Trả về object theo đúng format để AI Agent load memory
return [
  {
    json: {
      action: "loadMemoryVariables",
      values: {
        session_id: recipientId
      },
      session_id: recipientId
    }
  }
];
```

### `call_id5`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2128, -944]
- **Incoming**: xacdinh_loaikhachgui
- **Outgoing**: lay_lichsutrochuyen5
- **JS Code** (đầu 600 ký tự):
```js
// Lấy payload webhook đã được node trước truyền xuống
const webhook = $json;

// Lấy sender ID (PSID) từ payload
let senderId;

try {
  senderId = webhook.body.entry[0].messaging[0].sender.id;
} catch (e) {
  throw new Error("Không lấy được sender.id từ webhook. Kiểm tra lại cấu trúc JSON!");
}

// Trả về object theo đúng format để AI Agent load memory
return [
  {
    json: {
      action: "loadMemoryVariables",
      values: {
        session_id: senderId
      },
      session_id: senderId
    }
  }
];
```

### `dinhdang`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-2112, -1088]
- **Incoming**: ai_images
- **Outgoing**: dulieu_xong
- **JS Code** (đầu 600 ký tự):
```js
let raw;

try {
  raw = $json.content.parts[0].text;
} catch (e) {
  return [{
    json: {
      error: "Không đọc được dữ liệu từ Gemini"
    }
  }];
}

let parsed;

try {
  parsed = JSON.parse(raw);
} catch (e) {
  return [{
    json: {
      error: "Gemini không trả về JSON hợp lệ",
      raw_output: raw
    }
  }];
}

return [{
  json: parsed
}];
```

### `dulieu_xong`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-1904, -1088]
- **Incoming**: dinhdang
- **Outgoing**: Merge
- **JS Code** (đầu 600 ký tự):
```js
const raw = $json;

return [{
  json: {
    media_analysis: {
      image_type: raw.image_type || "không rõ",
      summary: raw.visual_description || "",
      products: raw.products_or_items_detected || [],
      prices: raw.prices_detected || [],
      brand: raw.brand_detected || [],
      text_highlights: raw.text_detected?.slice(0,5) || [],
      business_context: raw.business_signals || "không rõ",
      confidence: raw.confidence_level || "thấp"
    }
  }
}];
```

### `calc_msg_score`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [64, 528]
- **Incoming**: lichsu_trochuyen
- **Outgoing**: insert_msg_score
- **JS Code** (đầu 600 ký tự):
```js
// Calculate engagement score from intent
const intent = ($node["quick_analyze"]?.json?.output ? $node["quick_analyze"]?.json?.output.intent : $node["quick_analyze"]?.json?.intent) || "unknown" || "unknown";
const message = $node["lichsu_trochuyen"].json.chatInput || "";
const sessionId = $node["lichsu_trochuyen"].json.session_id || "";

let score = 1; // base score per message
const lowerMsg = message.toLowerCase();

const scoreMap = {
  "product_inquiry": 2,
  "course_inquiry": 2,
  "order_intent": 3,
  "complaint": 1,
  "info_request": 1,
  "greeting": 0,
  "human_request": 1,
  "media_mess
... (total 1045 chars)
```

### `use_golden_answer`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [1520, 64]
- **Incoming**: has_golden1
- **Outgoing**: cautraloi
- **SET 1 field**:
  - `output` = `={{ $json.answer }}`

### `greeting_template`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [1536, 2048]
- **Incoming**: intent_router
- **Outgoing**: cautraloi
- **SET 1 field**:
  - `output` = `⭐ Chào anh/chị! Cảm ơn đã liên hệ Vua An Toàn / Passion Link ạ! 😊

Em có thể gi`

### `handover_msg`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [1536, 2240]
- **Incoming**: intent_router
- **Outgoing**: cautraloi
- **SET 1 field**:
  - `output` = `⭐ Dạ em hiểu ạ! Em chuyển anh/chị gặp nhân viên tư vấn ngay nhé!

📞 Anh/chị có `

### `demso_kytu1`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [4320, -32]
- **Incoming**: cautraloi2
- **Outgoing**: neu_qua1500kytu1
- **JS Code** (đầu 600 ký tự):
```js
// Lấy JSON từ node "page_id" an toàn, tránh lỗi nếu không tồn tại
const input = $node["cautraloi2"]?.json || null;

// Nếu không có dữ liệu từ page_id → trả ra một object báo lỗi nhẹ nhưng không làm vỡ flow
if (!input) {
  return [
    {
      json: {
        error: true,
        message: "page_id node has no data",
        length: 0,
        to_long: false
      }
    }
  ];
}

// Lấy nội dung reply
const text = input.reply || "";

// Đếm ký tự
const length = text.length;

// Kiểm tra quá 1500 ký tự
const to_long = length > 1500;

// Trả lại toàn bộ input + length + to_long
return [
  {
    
... (total 664 chars)
```

### `cautraloi2`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [4160, -160]
- **Incoming**: context_analyzer1
- **Outgoing**: demso_kytu1
- **SET 1 field**:
  - `reply` = `={{ $json.output || $json.text || $json.reply || "" }}`

### `cautraloi`

- **Type**: `n8n-nodes-base.set` v3.4
- **Position**: [2496, 1328]
- **Incoming**: use_golden_answer, product_agent, course_agent, rebuke_handler, greeting_template, handover_msg, general_reply, order_agent, info_agent
- **Outgoing**: neu_cocautraloi
- **SET 1 field**:
  - `reply` = `={{ $json.output || $json.text || $json.reply || "" }}`

### `lichsu_trochuyen`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-272, 384]
- **Incoming**: quick_analyze
- **Outgoing**: save_intent, calc_msg_score
- **JS Code** (đầu 600 ký tự):
```js
// Node lichsu_trochuyen — Merge data từ 3 NODE XA (không cần edge kết nối)
// LẤY DỮ LIỆU TỪ:
// - TEXT:   $('xapxep_lichsu6').all()
// - MEDIA:  $('xapxep_lichsu3').all()
// - INTENT: $('quick_analyze').item.json

// ===== 1. LẤY DATA TỪ NODE TEXT =====
let branch_text = [];
try {
  if ($('xapxep_lichsu6').isExecuted) {
    branch_text = $('xapxep_lichsu6').all() || [];
  }
} catch (e) { branch_text = []; }

// ===== 2. LẤY DATA TỪ NODE MEDIA =====
let branch_media = [];
try {
  if ($('xapxep_lichsu3').isExecuted) {
    branch_media = $('xapxep_lichsu3').all() || [];
  }
} catch (e) { branch
... (total 4415 chars)
```

### `call_id6`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-944, 624]
- **Incoming**: return_webhook8
- **Outgoing**: lay_lichsutrochuyen6
- **JS Code** (đầu 600 ký tự):
```js
// Lấy payload webhook đã được node trước truyền xuống
const webhook = $json;

// Lấy sender ID (PSID) từ payload
let senderId;

try {
  senderId = webhook.body.entry[0].messaging[0].sender.id;
} catch (e) {
  throw new Error("Không lấy được sender.id từ webhook. Kiểm tra lại cấu trúc JSON!");
}

// Trả về object theo đúng format để AI Agent load memory
return [
  {
    json: {
      action: "loadMemoryVariables",
      values: {
        session_id: senderId
      },
      session_id: senderId
    }
  }
];
```

### `call_id3`

- **Type**: `n8n-nodes-base.code` v2
- **Position**: [-1936, -272]
- **Incoming**: return_webhook6
- **Outgoing**: lay_lichsutrochuyen3
- **JS Code** (đầu 600 ký tự):
```js
// Lấy payload webhook đã được node trước truyền xuống
const webhook = $json;

// Lấy sender ID (PSID) từ payload
let senderId;

try {
  senderId = webhook.body.entry[0].messaging[0].sender.id;
} catch (e) {
  throw new Error("Không lấy được sender.id từ webhook. Kiểm tra lại cấu trúc JSON!");
}

// Trả về object theo đúng format để AI Agent load memory
return [
  {
    json: {
      action: "loadMemoryVariables",
      values: {
        session_id: senderId
      },
      session_id: senderId
    }
  }
];
```

## Z_AGENT_TOOLS (4 node)

### `question`

- **Type**: `n8n-nodes-base.googleSheetsTool` v4.7
- **Position**: [1632, 928]
- **Credentials**: googleApi=googlesheet project zalo-chatbot-safeking mailgiamdocpassionlink
- **Incoming**: _(none)_
- **Outgoing**: course_agent (ai_tool)
- **Operation**: 
- Document: `1v0rfU3nHMowLb-l471WIvu5obk5DC0LgCFbpkZ6WC5o`
- Sheet: `MNR`

### `product_tool_agent`

- **Type**: `n8n-nodes-base.googleSheetsTool` v4.5
- **Position**: [1616, 480]
- **Credentials**: googleApi=googlesheet project zalo-chatbot-safeking mailgiamdocpassionlink
- **Incoming**: _(none)_
- **Outgoing**: product_agent (ai_tool)
- **Operation**: 
- Document: `1eMGmZvGKS9NOVvhP64eNibJCDj8F9bafl1-bkMaJvlw`
- Sheet: `product`

### `course_tool_agent`

- **Type**: `n8n-nodes-base.googleSheetsTool` v4.5
- **Position**: [1792, 896]
- **Credentials**: googleApi=googlesheet project zalo-chatbot-safeking mailgiamdocpassionlink
- **Incoming**: _(none)_
- **Outgoing**: course_agent (ai_tool)
- **Operation**: 
- Document: `18ADnCgKaUlMtWf1qIZi-tIHs_1e4dm9wXfMgeA5kB0g`
- Sheet: `price`

### `product_tool_agent1`

- **Type**: `n8n-nodes-base.googleSheetsTool` v4.5
- **Position**: [1776, 480]
- **Credentials**: googleApi=googlesheet project zalo-chatbot-safeking mailgiamdocpassionlink
- **Incoming**: _(none)_
- **Outgoing**: product_agent (ai_tool)
- **Operation**: 
- Document: `1eMGmZvGKS9NOVvhP64eNibJCDj8F9bafl1-bkMaJvlw`
- Sheet: `tea`

## _OTHER (29 node)

### `luu_lichsu`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [112, -1040]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: set_luulichsu2
- **Outgoing**: set_statusflow
- **Table**: `n8n_chat_histories`

### `xemcac_statuspending`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-3152, -208]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: lay_sessionid
- **Outgoing**: demso_dongpending
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT id, msg_id, created_at
FROM n8n_chat_histories
WHERE session_id = '{{$json["session_id"]}}'
  AND status = 'pending'
ORDER BY created_at ASC;
```

### `neuco_2dongpending`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [-2736, -208]
- **Incoming**: demso_dongpending
- **Outgoing**: xacdinh_loaikhachgui1, cho_5giay
- **IF condition**: ={{ $json["is_replied"] }}true={{"true"}}

### `taihinh_ve`

- **Type**: `n8n-nodes-base.httpRequest` v4.2
- **Position**: [-1776, -176]
- **Incoming**: neu_chathinhanh
- **Outgoing**: Merge2
- **GET** `={{ $node["return_webhook"].json["body"]["entry"]["0"]["messaging"]["0"]["message"]["attachments"]["0"]["payload"]["url"] }}`

### `Merge4`

- **Type**: `n8n-nodes-base.merge` v3.1
- **Position**: [6272, 304]
- **Incoming**: key_words, cau_khachhoi, cau_khachhoi1, cau_khachhoi2, cau_khachhoi3, cau_khachhoi4
- **Outgoing**: set_luulichsu3
- **Mode**: combine

### `neu_cocautraloi`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [2768, 1328]
- **Incoming**: cautraloi
- **Outgoing**: demso_kytu, ai_keywords
- **IF condition**: ={{ $node["cautraloi"].json["reply"] }}notEmpty

### `Loop Over Items`

- **Type**: `n8n-nodes-base.splitInBatches` v3
- **Position**: [3488, 288]
- **Incoming**: catdoan_2000kytu, Wait
- **Outgoing**: return_webhook3, return_webhook4
- **Batch size**: 1

### `Wait`

- **Type**: `n8n-nodes-base.wait` v1.1
- **Position**: [5328, 528]
- **Incoming**: baocao2
- **Outgoing**: Loop Over Items
- **Wait**: 1 

### `neu_chathinhanh`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [-2016, -160]
- **Incoming**: return_webhook
- **Outgoing**: taihinh_ve
- **IF condition**: ={{ $json.body.entry[0].messaging[0].message.attachments?.[0]?.type === "image" }}trueimage

### `neu_cotren1dongreferal`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [960, -880]
- **Incoming**: CHECK_referral
- **Outgoing**: goilai_sender_id2, is_organic_info
- **IF condition**: ={{ Number($json.referral_count) > 0 }}true

### `update_statuschat`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [7536, -640]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: callupdate_status
- **Outgoing**: chuanbiluu_trangthaiflow, goilai_senderid
- **Operation**: `executeQuery`
- **Query**:
```sql
UPDATE n8n_chat_histories
SET
  message    = $1,
  reply      = $2,
  keywords   = $3,
  replied_at = $4::timestamp,
  app_id     = $5,
  status     = $6,
  admin_id   = $7
WHERE id = $8;
```
- **Query params**: `=[   {{ JSON.stringify($json.message) }},   {{ JSON.stringify($json.reply) }},   {{ JSON.stringify($json.key_words) }},   {{ $json.replied_at }},   {{ $json.app_id }},   {{ $json.status }},   {{ $json`

### `neu_hotlead`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [2064, -1296]
- **Incoming**: hotlead_info
- **Outgoing**: save_engagement_events(hot_lead)
- **IF condition**: ={{ $json.is_hot === true }}true

### `is_organictrue`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [1632, -1088]
- **Incoming**: is_organic_info
- **Outgoing**: engagement_events(organic_lead)
- **IF condition**: ={{ $json.is_organic === true }}true

### `luu_lichsu1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [-352, -1056]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: set_luulichsu
- **Outgoing**: goilai_senderid
- **Table**: `n8n_chat_histories`

### `If1`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [5312, -336]
- **Incoming**: Postgres_Get_Page_Token1
- **Outgoing**: sum_reply, get_accesstoken
- **IF condition**: ={{ $json.page_id?.toString() }}notEmpty AND ={{ $json.page_token }}notEmpty

### `If2`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [4144, 384]
- **Incoming**: Postgres_Get_Page_Token2
- **Outgoing**: sum_reply1, get_accesstoken1
- **IF condition**: ={{ $json.page_id?.toString() }}notEmpty AND ={{ $json.page_token }}notEmpty

### `Merge`

- **Type**: `n8n-nodes-base.merge` v3.2
- **Position**: [-1408, -1168]
- **Incoming**: xapxep_lichsu4, dulieu_xong
- **Outgoing**: ai_phantichnhanviengui
- **Mode**: combine

### `Merge1`

- **Type**: `n8n-nodes-base.merge` v3.2
- **Position**: [-1472, -704]
- **Incoming**: xapxep_lichsu2, HTTP Tai_anh-ve
- **Outgoing**: ai_phantichkhachgui
- **Mode**: combine

### `Merge2`

- **Type**: `n8n-nodes-base.merge` v3.2
- **Position**: [-1520, -16]
- **Incoming**: xapxep_lichsu, taihinh_ve
- **Outgoing**: ai_phantichkhachgui1
- **Mode**: combine

### `save_intent`

- **Type**: `n8n-nodes-base.postgres` v2.5
- **Position**: [16, 832]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: lichsu_trochuyen
- **Outgoing**: save_keywords
- **Operation**: `executeQuery`
- **Query**:
```sql
INSERT INTO chat_intents (session_id, message_text, intent, confidence, keywords, created_at)
VALUES (
  '{{ $node["lichsu_trochuyen"].json.session_id }}'::text,
  '{{ ($node["lichsu_trochuyen"].json.chatInput || "").replace(/'/g, "''") }}'::text,
  '{{ $json.output ? $json.output.intent : "unknown" }}'::text,
  0.9,
  ARRAY['{{ $json.output && $json.output.keywords ? $json.output.keywords.join("','") : "unknown" }}']::text[],
  NOW()
)
ON CONFLICT DO NOTHING;
```

### `load_learned_qa`

- **Type**: `n8n-nodes-base.postgres` v2.5
- **Position**: [464, 832]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: save_keywords
- **Outgoing**: has_golden1
- **Operation**: `executeQuery`
- **Query**:
```sql
SELECT COALESCE(
  (SELECT answer FROM learned_qa WHERE is_golden = true AND intent = '{{ $json.output ? $json.output.intent : unknown }}' ORDER BY created_at DESC LIMIT 1),
  ''
) as answer
```

### `insert_msg_score`

- **Type**: `n8n-nodes-base.postgres` v2.5
- **Position**: [480, 544]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: calc_msg_score
- **Outgoing**: _(terminal)_
- **Operation**: `executeQuery`
- **Query**:
```sql
INSERT INTO engagement_events (sender_id, event_type, source_event_id, score_delta)
VALUES (
  '{{ $json.session_id }}'::text,
  '{{ $json.event_type }}'::text,
  'chatbot_v3_message',
  {{ $json.score }}
)
ON CONFLICT DO NOTHING;
```

### `intent_router`

- **Type**: `n8n-nodes-base.switch` v3.2
- **Position**: [1248, 1216]
- **Incoming**: context_analyzer
- **Outgoing**: product_agent, course_agent, order_agent, info_agent, rebuke_handler, greeting_template, handover_msg, general_reply
- **Rules** (7 branch):
  0. product: `={{ $json["output"]["current_intent"] }}equalsproduct_inquiry`
  1. course: `={{ $json["output"]["current_intent"] }}equalscourse_inquiry`
  2. order: `={{ $json["output"]["current_intent"] }}equalsorder_intent`
  3. info: `={{ $json["output"]["current_intent"] }}equalsinfo_request`
  4. complaint: `={{ $json["output"]["current_intent"] }}equalscomplaint`
  5. greeting: `={{ $json["output"]["current_intent"] }}equalsgreeting`
  6. human: `={{ $json["output"]["current_intent"] }}equalshuman_request`
- **Fallback**: extra

### `has_golden1`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [624, 1296]
- **Incoming**: load_learned_qa
- **Outgoing**: use_golden_answer, context_analyzer
- **IF condition**: ={{ $json.answer }}isNotEmpty

### `need_followup`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [5936, 1024]
- **Incoming**: return_webhook3
- **Outgoing**: return_webhook7
- **IF condition**: ={{ ($node["context_analyzer"].json.output ? $node["context_analyzer"].json.output.engagement_level : "COLD") }}notEqualsREADY

### `If3`

- **Type**: `n8n-nodes-base.if` v2.2
- **Position**: [5344, -784]
- **Incoming**: Postgres_Get_Page_Token
- **Outgoing**: sum_reply2, get_accesstoken2
- **IF condition**: ={{ $json.page_id?.toString() }}notEmpty AND ={{ $json.page_token }}notEmpty

### `If`

- **Type**: `n8n-nodes-base.if` v2.3
- **Position**: [-144, -448]
- **Incoming**: apply_spam_decision
- **Outgoing**: chuanbi_update_history_spam
- **IF condition**: ={{ $json.shouldCallAi }}true

### `update_statuschat1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Position**: [272, -432]
- **Credentials**: postgres=Postgres-N8N
- **Incoming**: chuanbi_update_history_spam
- **Outgoing**: chuanbi_mute_spam
- **Operation**: `executeQuery`
- **Query**:
```sql
UPDATE n8n_chat_histories
SET
  message    = $1,
  reply      = $2,
  keywords   = $3,
  replied_at = $4::timestamp,
  app_id     = $5,
  status     = $6,
  admin_id   = $7
WHERE id = $8;
```
- **Query params**: `=[   {{ JSON.stringify($json.message) }},   {{ JSON.stringify($json.reply) }},   {{ JSON.stringify($json["param_3_keywords"]["content"])}},   {{ $json.replied_at }},   {{ $json.app_id }},   {{ $json.s`

### `send_to_v5_quangcao`

- **Type**: `n8n-nodes-base.httpRequest` v4.2
- **Position**: [-6880, 464]
- **Incoming**: IF_REFERRAL
- **Outgoing**: return_webhook5
- **POST** `https://hocmoquan.com/webhook/facebook-event-type`

## _STICKY (2 node)

### `Sticky Note2`

- **Type**: `n8n-nodes-base.stickyNote` v1
- **Position**: [-6000, -1264]
- **Incoming**: _(none)_
- **Outgoing**: _(terminal)_
- **Sticky content**:
```
*** LƯU BẢNG STATUS FLOW THÀNH CÔNG / THẤT BẠI ***
```

### `Sticky_Cap1`

- **Type**: `n8n-nodes-base.stickyNote` v1
- **Position**: [-2320, 976]
- **Incoming**: _(none)_
- **Outgoing**: _(terminal)_
- **Sticky content**:
```
## 🧠 CẤP 1: TỔNG CHỈ HUY

**9A. Analyze & Save** → Phân tích nhanh intent + keywords
**3. Context Analyzer** → Phân tích ngữ cảnh sâu
**4. Intent Router** → Chuyển đến Agent phù hợp

*Chạy khi KHÔNG có nhân viên trực*
```

