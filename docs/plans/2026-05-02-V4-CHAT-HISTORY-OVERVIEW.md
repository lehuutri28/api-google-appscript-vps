# V4 — Phân tích CỐT LÕI cụm CHAT_HISTORY (26 node)

> Letri 2/5/2026: "Nguyên tắc lịch sử + lưu lịch sử + lấy lại + xếp 11 cuộc lịch sử
> trò chuyện theo thứ tự của V4 là VẤN ĐỀ LỚN NHẤT để chatbot trả lời đúng ngữ cảnh"

## Danh sách 26 node liên quan history

| # | Tên | Type | Vai trò sơ bộ |
|---|---|---|---|
| 1 | `luu_lichsu` | postgres | Lưu (INSERT) tin mới vào DB |
| 2 | `lay_lichsutrochuyen` | postgres | Lấy lịch sử (SELECT) từ DB |
| 3 | `xapxep_lichsu` | code | Sắp xếp lịch sử theo thứ tự |
| 4 | `set_luulichsu3` | set | ? |
| 5 | `cau_khachhoi` | set | Gom câu khách hỏi |
| 6 | `cau_khachhoi1` | set | Gom câu khách hỏi |
| 7 | `cau_khachhoi2` | set | Gom câu khách hỏi |
| 8 | `cau_khachhoi3` | set | Gom câu khách hỏi |
| 9 | `cau_khachhoi4` | set | Gom câu khách hỏi |
| 10 | `lay_lichsutrochuyen1` | postgres | Lấy lịch sử (SELECT) từ DB |
| 11 | `xapxep_lichsu1` | code | Sắp xếp lịch sử theo thứ tự |
| 12 | `lay_lichsutrochuyen2` | postgres | Lấy lịch sử (SELECT) từ DB |
| 13 | `xapxep_lichsu2` | code | Sắp xếp lịch sử theo thứ tự |
| 14 | `set_luulichsu2` | code | ? |
| 15 | `set_luulichsu` | code | ? |
| 16 | `luu_lichsu1` | postgres | Lưu (INSERT) tin mới vào DB |
| 17 | `lay_lichsutrochuyen4` | postgres | Lấy lịch sử (SELECT) từ DB |
| 18 | `xapxep_lichsu4` | code | Sắp xếp lịch sử theo thứ tự |
| 19 | `lay_lichsutrochuyen5` | postgres | Lấy lịch sử (SELECT) từ DB |
| 20 | `xapxep_lichsu5` | code | Sắp xếp lịch sử theo thứ tự |
| 21 | `lichsu_trochuyen` | code | ? |
| 22 | `lay_lichsutrochuyen6` | postgres | Lấy lịch sử (SELECT) từ DB |
| 23 | `xapxep_lichsu6` | code | Sắp xếp lịch sử theo thứ tự |
| 24 | `xapxep_lichsu3` | code | Sắp xếp lịch sử theo thứ tự |
| 25 | `lay_lichsutrochuyen3` | postgres | Lấy lịch sử (SELECT) từ DB |
| 26 | `chuanbi_update_history_spam` | code | ? |

---

## Chi tiết FULL từng node

### `luu_lichsu`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: set_luulichsu2
- **Out**: set_statusflow
- **Operation**: `executeQuery`
- **Table**: `n8n_chat_histories`

### `lay_lichsutrochuyen`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: call_id
- **Out**: xapxep_lichsu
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
- **In**: lay_lichsutrochuyen
- **Out**: Merge2
- **JS Code**:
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

// Nếu có attachments → xác định loại
if (msg?.attachments?.[0]?.type) {
  messageType = msg.attachments[0].type; // image, video, audio, file
}

// ===== 4. Lấy lịch sử chat từ node Postgres =====
const history = $items("lay_lichsutrochuyen") || [];

// ===== 4.1 BỎ dòng pending (chưa có reply hoặc replied_at) =====
const completedHistory = history.filter(item => {
  return (
    item.json.reply &&
    item.json.replied_at
  );
});

// ===== 4.2 Sắp xếp theo replied_at GIẢM DẦN (mới nhất trước) =====
const sortedHistory = completedHistory.sort((a, b) => {
  return new Date(b.json.replied_at).getTime()
       - new Date(a.json.replied_at).getTime();
});

// ===== 4.3 Lấy 10 vòng hội thoại gần nhất =====
const previousRounds = sortedHistory.slice(0, 10);

// ===== 4.4 Chuẩn hoá dữ liệu lịch sử (round 1 = mới nhất) =====
let history_messages = previousRounds.map((item, index) => ({
  round: index + 1, // 1 = mới nhất
  user_message: item.json.message || "",
  ai_reply: item.json.reply || "",
  replied_at: item.json.replied_at
}));

// ===== 4.5 GIỚI HẠN KÝ TỰ (TRÁNH VƯỢT TOKEN) =====
const MAX_CHARS = 6000; // ~1500 tokens VN
let totalChars = 0;
const limitedHistory = [];

for (const item of history_messages) {
  const text =
    (item.user_message || "") +
    (item.ai_reply || "");

  if (totalChars + text.length > MAX_CHARS) break;

  totalChars += text.length;
  limitedHistory.push(item);
}

// Ghi đè lại history_messages
history_messages = limitedHistory;

// ===== OUTPUT =====
return [{
  json: {
    session_id: sessionId,
    chatInput: currentMessage,
    message_type: messageType,
    history_messages
  }
}];
```

### `set_luulichsu3`

- **Type**: `n8n-nodes-base.set` v3.4
- **In**: Merge4
- **Out**: callupdate_status
- **SET 11 field**:
  - `session_id` (string) = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["sender"]["id"] }}`
  - `message` (string) = `={{ $json["message"] }}`
  - `sender_id` (string) = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["sender"]["id"] }}`
  - `recipientId` (string) = `= {{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["recipient"]["id"] }}`
  - `app_id` (string) = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["recipient"]["id"] }}`
  - `created_at` (string) = `={{ new Date( $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["timestamp"] ).toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).replace(" ", "T") }}`
  - `keywords` (string) = `={{ $json["key_words"] }}`
  - `status` (string) = `={{"ai_reply"}}`
  - `admin_id` (string) = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["recipient"]["id"] }}`
  - `msg_id` (string) = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["message"]["mid"] }}`
  - `reply` (string) = `={{$node["cautraloi"].json["reply"]}}`

### `cau_khachhoi`

- **Type**: `n8n-nodes-base.set` v3.4
- **In**: xacdinh_loaikhachgui2
- **Out**: Merge4
- **SET 1 field**:
  - `message` (string) = `={{ $node["return_webhook3"].json["body"]["entry"]["0"]["messaging"]["0"]["message"]["text"] }}`

### `cau_khachhoi1`

- **Type**: `n8n-nodes-base.set` v3.4
- **In**: xacdinh_loaikhachgui2
- **Out**: Merge4
- **SET 1 field**:
  - `message` (string) = `={{ 
  {
    "content": "Tôi đã gửi một file đính kèm, bạn hãy đọc file và trả lời tôi"
  } 
}}`

### `cau_khachhoi2`

- **Type**: `n8n-nodes-base.set` v3.4
- **In**: xacdinh_loaikhachgui2
- **Out**: Merge4
- **SET 1 field**:
  - `message` (string) = `={{ 
  {
    "content": "Tôi đã gửi một video đính kèm, bạn hãy xem video và trả lời tôi"
  } 
}}`

### `cau_khachhoi3`

- **Type**: `n8n-nodes-base.set` v3.4
- **In**: xacdinh_loaikhachgui2
- **Out**: Merge4
- **SET 1 field**:
  - `message` (string) = `={{ 
  {
    "content": "Tôi đã gửi một đoạn âm thanh là audio đính kèm, bạn hãy nghe audio và trả lời tôi"
  } 
}}`

### `cau_khachhoi4`

- **Type**: `n8n-nodes-base.set` v3.4
- **In**: xacdinh_loaikhachgui2
- **Out**: Merge4
- **SET 1 field**:
  - `message` (string) = `={{ 
  {
    "content": "Tôi đã gửi một hình ảnh đính kèm, bạn hãy xem và trả lời tôi"
  } 
}}`

### `lay_lichsutrochuyen1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: call_id1
- **Out**: xapxep_lichsu1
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
- **In**: lay_lichsutrochuyen1
- **Out**: ai_phantichnhanviengui
- **JS Code**:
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

// Nếu có attachments → xác định loại
if (msg?.attachments?.[0]?.type) {
  messageType = msg.attachments[0].type;  // image, video, audio, file
}

// ===== 4. Lấy lịch sử chat từ node Postgres =====
const historyRaw = $items("lay_lichsutrochuyen1") || [];

if (historyRaw.length === 0) {
  return [{
    json: {
      session_id: sessionId,
      chatInput: currentMessage,
      message_type: messageType,
      history_messages: []
    }
  }];
}

// Hàm parse an toàn
function safeParse(data) {
  if (!data) return "";

  if (typeof data === "object") {
    return data.content || "";
  }

  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data);
      return parsed.content || data;
    } catch (e) {
      return data;
    }
  }

  return "";
}

// Sắp xếp theo replied_at tăng dần
// => cũ nhất trước, mới nhất sau
const history = historyRaw
  .map(item => item.json)
  .sort((a, b) => {
    const aTime = new Date(a.replied_at || 0).getTime();
    const bTime = new Date(b.replied_at || 0).getTime();
    return aTime - bTime;
  });

// Map toàn bộ lịch sử
const history_messages = history.map((item, index) => ({
  round: index,
  customer_message: safeParse(item.message),
  company_reply: safeParse(item.reply),
  replied_at: item.replied_at || null
}));

// ===== OUTPUT =====
return [{
  json: {
    session_id: sessionId,
    chatInput: currentMessage,
    message_type: messageType,
    history_messages
  }
}];
```

### `lay_lichsutrochuyen2`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: call_id2
- **Out**: xapxep_lichsu2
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
- **In**: lay_lichsutrochuyen2
- **Out**: Merge1
- **JS Code**:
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

// Nếu có attachments → xác định loại
if (msg?.attachments?.[0]?.type) {
  messageType = msg.attachments[0].type;  // image, video, audio, file
}

// ===== 4. Lấy lịch sử chat từ node Postgres =====
const history = $items("lay_lichsutrochuyen2") || [];

// Sắp xếp theo replied_at giảm dần
const sortedHistory = history.sort((a, b) => {
  const aTime = new Date(a.json.replied_at || 0).getTime();
  const bTime = new Date(b.json.replied_at || 0).getTime();
  return bTime - aTime;
});

// Lấy 6 dòng mới nhất
const lastSix = sortedHistory.slice(0, 6);

// Bỏ dòng đầu tiên (mới nhất), lấy 5 dòng tiếp theo
const previousRounds = lastSix.slice(1, 6);

// Chuẩn hoá dữ liệu lịch sử
const history_messages = previousRounds.map((item, index) => ({
  round: index + 1,
  customer_message: item.json.message || "",
  company_reply: item.json.reply || "",
  replied_at: item.json.replied_at || null
}));

// ===== OUTPUT =====
return [{
  json: {
    session_id: sessionId,
    chatInput: currentMessage,
    message_type: messageType,
    history_messages
  }
}];
```

### `set_luulichsu2`

- **Type**: `n8n-nodes-base.code` v2
- **In**: ai_phantich
- **Out**: luu_humancontrol, luu_lichsu
- **JS Code**:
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

// ================== 3️⃣ KIỂM TRA NHÂN VIÊN GỬI TEXT HAY MEDIA ==================
const isText =
  typeof msg.text === "string" && msg.text.trim() !== "";

// ================== 4️⃣ CHỌN NỘI DUNG REPLY ==================
const finalReplyRaw = isText ? msg.text : aiReplyRaw;

// ================== 5️⃣ MESSAGE OBJECT CỐ ĐỊNH (theo yêu cầu hệ thống) ==================
const finalMessageObject = {
  content: "Trả lời tôi câu hỏi trước đó"
};

// ================== 6️⃣ ÉP KIỂU OBJECT CHUẨN ==================
const reply    = toObject(finalReplyRaw);
const keywords = toObject($json.key_words ?? null);

// ================== 7️⃣ CONVERT TIMESTAMP SANG GIỜ VN ==================
function convertToVietnamTime(ts) {
  if (!ts) return null;
  const date = new Date(Number(ts));
  return date
    .toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" })
    .replace(" ", "T");
}

// ================== 8️⃣ TRẢ OUTPUT CHUẨN CHO POSTGRESQL ==================
return [
  {
    json: {
      session_id: d.recipient?.id || null,

      message: finalMessageObject,   // ✅ luôn là OBJECT cố định

      sender_id: d.sender?.id || null,
      recipient_id: d.recipient?.id || null,

      reply: reply,                  // ✅ luôn là OBJECT
      app_id: msg.app_id || null,

      created_at: convertToVietnamTime(d.timestamp),

      keywords: keywords,             // ✅ luôn là OBJECT
      status: "staff_reply",

      admin_id: d.sender?.id || null,
      msg_id: msg.mid || null,

      is_human_active: true           // boolean chuẩn
    }
  }
];
```

### `set_luulichsu`

- **Type**: `n8n-nodes-base.code` v2
- **In**: ai_phantich1
- **Out**: luu_lichsu1
- **JS Code**:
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

// ================== 2️⃣ LẤY MESSAGE AI PHÂN TÍCH (MEDIA) ==================
const aiMessageRaw = $node["ai_phantich1"].json.message_ai ?? null;

// ================== 3️⃣ KIỂM TRA KHÁCH GỬI TEXT HAY MEDIA ==================
const isTextMessage =
  typeof msg.text === "string" && msg.text.trim() !== "";

// ================== 4️⃣ CHỌN MESSAGE CUỐI CÙNG ==================
const finalMessageRaw = isTextMessage
  ? msg.text        // TEXT khách
  : aiMessageRaw;   // MEDIA → AI phân tích

// ================== 5️⃣ ÉP MESSAGE THÀNH OBJECT ==================
const message = toObject(finalMessageRaw);

// ================== 6️⃣ CONVERT TIMESTAMP SANG GIỜ VIỆT NAM ==================
function convertToVietnamTime(ts) {
  if (!ts) return null;
  const date = new Date(Number(ts));
  return date
    .toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" })
    .replace(" ", "T");
}

// ================== 7️⃣ KEYWORDS & REPLY (CỐ ĐỊNH THEO NGHIỆP VỤ) ==================
const keyWordsRaw =
  "Cần con người thật trả lời không phải chatbot";

const replyToStaffRaw =
  "Dạ Anh/Chị thông cảm và đợi em tí ạ! Em sẽ gửi câu hỏi của Anh/Chị đến ngay chuyên viên tư vấn sản phẩm và dịch vụ đang trực tiếp trò chuyện với Anh/Chị, và bạn ấy sẽ trả lời sớm nhất cho Anh/Chị ngay ạ!";

// ================== 8️⃣ ÉP KEYWORDS & REPLY THÀNH OBJECT ==================
const key_words = toObject(keyWordsRaw);
const reply = toObject(replyToStaffRaw);

// ================== 9️⃣ TRẢ OUTPUT CHUẨN CHO POSTGRESQL ==================
return [
  {
    json: {
      session_id: d.sender?.id || null,

      message: message,                // ✅ luôn là OBJECT

      sender_id: d.sender?.id || null,
      recipient_id: d.recipient?.id || null,

      app_id: body.hop_context?.app_id || null,
      created_at: convertToVietnamTime(d.timestamp),

      keywords: key_words,             // ✅ OBJECT
      status: "customer_ask_staff",

      admin_id: d.recipient?.id || null,
      msg_id: msg.mid || null,

      reply: reply                     // ✅ OBJECT
    }
  }
];
```

### `luu_lichsu1`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: set_luulichsu
- **Out**: goilai_senderid
- **Operation**: `executeQuery`
- **Table**: `n8n_chat_histories`

### `lay_lichsutrochuyen4`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: call_id4
- **Out**: xapxep_lichsu4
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
- **In**: lay_lichsutrochuyen4
- **Out**: Merge
- **JS Code**:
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

// Nếu có attachments → xác định loại
if (msg?.attachments?.[0]?.type) {
  messageType = msg.attachments[0].type;  // image, video, audio, file
}

// ===== 4. Lấy lịch sử chat từ node Postgres =====
const history = $items("lay_lichsutrochuyen4") || [];

// Sắp xếp theo replied_at giảm dần
const sortedHistory = history.sort((a, b) => {
  const aTime = new Date(a.json.replied_at || 0).getTime();
  const bTime = new Date(b.json.replied_at || 0).getTime();
  return bTime - aTime;
});

// Lấy 6 dòng mới nhất
const lastSix = sortedHistory.slice(0, 6);

// Bỏ dòng đầu tiên (mới nhất), lấy 5 dòng tiếp theo
const previousRounds = lastSix.slice(1, 6);

// Chuẩn hoá dữ liệu lịch sử
const history_messages = previousRounds.map((item, index) => ({
  round: index + 1,
  customer_message: item.json.message || "",
  company_reply: item.json.reply || "",
  replied_at: item.json.replied_at || null
}));

// ===== OUTPUT =====
return [{
  json: {
    session_id: sessionId,
    chatInput: currentMessage,
    message_type: messageType,
    history_messages
  }
}];
```

### `lay_lichsutrochuyen5`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: call_id5
- **Out**: xapxep_lichsu5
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
- **In**: lay_lichsutrochuyen5
- **Out**: ai_phantichkhachgui
- **JS Code**:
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

// Nếu có attachments → xác định loại
if (msg?.attachments?.[0]?.type) {
  messageType = msg.attachments[0].type;  // image, video, audio, file
}

// ===== 4. Lấy lịch sử chat từ node Postgres =====
const history = $items("lay_lichsutrochuyen5") || [];

// Sắp xếp theo replied_at giảm dần
const sortedHistory = history.sort((a, b) => {
  const aTime = new Date(a.json.replied_at || 0).getTime();
  const bTime = new Date(b.json.replied_at || 0).getTime();
  return bTime - aTime;
});

// Lấy 6 dòng mới nhất
const lastSix = sortedHistory.slice(0, 6);

// Bỏ dòng đầu tiên (mới nhất), lấy 5 dòng tiếp theo
const previousRounds = lastSix.slice(1, 6);

// Chuẩn hoá dữ liệu lịch sử
const history_messages = previousRounds.map((item, index) => ({
  round: index + 1,
  customer_message: item.json.message || "",
  company_reply: item.json.reply || "",
  replied_at: item.json.replied_at || null
}));

// ===== OUTPUT =====
return [{
  json: {
    session_id: sessionId,
    chatInput: currentMessage,
    message_type: messageType,
    history_messages
  }
}];
```

### `lichsu_trochuyen`

- **Type**: `n8n-nodes-base.code` v2
- **In**: quick_analyze
- **Out**: save_intent, calc_msg_score
- **JS Code**:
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
} catch (e) { branch_media = []; }

// ===== 3. LẤY INTENT TỪ quick_analyze =====
let quickAnalyze = {
  intent: null,
  keywords: [],
  urgency: "normal",
  needs_human: false,
  has_media_context: false,
  reasoning: ""
};

try {
  if ($('quick_analyze').isExecuted) {
    const qaRaw = $('quick_analyze').item?.json || {};
    let qa = qaRaw.output || qaRaw;

    if (typeof qa === "string") {
      try { qa = JSON.parse(qa); } catch { qa = {}; }
    }

    quickAnalyze = {
      intent: qa.intent || null,
      keywords: Array.isArray(qa.keywords) ? qa.keywords : [],
      urgency: qa.urgency || "normal",
      needs_human: qa.needs_human === true,
      has_media_context: qa.has_media_context === true,
      reasoning: qa.reasoning || ""
    };
  }
} catch (e) {}

// ===== 4. HÀM KIỂM TRA DATA THẬT =====
function hasRealData(item) {
  const text = item.json?.chatInput;
  const vision = item.json?.ai_vision;

  return (
    (text && text.trim() !== "") ||
    (vision && (
      vision.visual_description ||
      (vision.products_or_items_detected || []).length > 0 ||
      (vision.text_detected || []).length > 0
    ))
  );
}

// ===== 5. CHỌN NHÁNH CÓ DATA =====
let activeBranch = [];
let branchSource = "none";
let branchNodeName = null;

// ƯU TIÊN: TEXT NODE (xapxep_lichsu6)
const validText = branch_text.filter(hasRealData);
if (validText.length > 0) {
  activeBranch = validText;
  branchSource = "text";
  branchNodeName = "xapxep_lichsu6";
}

// NẾU TEXT KHÔNG CÓ → LẤY MEDIA NODE (xapxep_lichsu3)
if (activeBranch.length === 0) {
  const validMedia = branch_media.filter(hasRealData);
  if (validMedia.length > 0) {
    activeBranch = validMedia;
    branchSource = "media";
    branchNodeName = "xapxep_lichsu3";
  }
}

// ===== 6. FALLBACK =====
if (activeBranch.length === 0) {
  return [{
    json: {
      session_id: "default_session",
      chatInput: "",
      message_type: "unknown",
      history_messages: [],
      info_extracted: {},
      intent: quickAnalyze.intent,
      keywords: quickAnalyze.keywords,
      urgency: quickAnalyze.urgency,
      needs_human: quickAnalyze.needs_human,
      _branch_source: "none",
      _branch_node: null,
      _fallback: true
    }
  }];
}

// ===== 7. CHUẨN HÓA OUTPUT =====
return activeBranch.map(item => {

  let chatInputFinal = "";

  // ƯU TIÊN TEXT
  if (item.json.chatInput && item.json.chatInput.trim() !== "") {
    chatInputFinal = item.json.chatInput;
  }
  // NẾU KHÔNG CÓ TEXT → BUILD TỪ AI_VISION (MEDIA NODE)
  else if (item.json.ai_vision) {
    const v = item.json.ai_vision;
    chatInputFinal = [
      "Ảnh khách gửi:",
      `- Mô tả: ${v.visual_description || ""}`,
      `- Món: ${(v.products_or_items_detected || []).join(", ")}`,
      `- Giá: ${(v.prices_detected || []).join(", ")}`,
      `- Text: ${(v.text_detected || []).join(", ")}`,
      `- Ngữ cảnh: ${v.message_ai || ""}`
    ].join("\n").trim();
  }

  return {
    json: {
      session_id: item.json.session_id || "default_session",

      // 🔥 INPUT CHÍNH CHO AI
      chatInput: chatInputFinal,
      history_messages: item.json.history_messages || "",

      // 🔥 DATA PHỤ
      info_extracted: {
        products: item.json.detected_products || item.json.ai_vision?.products_or_items_detected || [],
        prices: item.json.detected_prices || item.json.ai_vision?.prices_detected || [],
        text: item.json.detected_text || item.json.ai_vision?.text_detected || []
      },

      // 🔥 INTENT
      intent: quickAnalyze.intent,
      keywords: quickAnalyze.keywords,
      urgency: quickAnalyze.urgency,
      needs_human: quickAnalyze.needs_human,

      message_type: item.json.message_type || "text",
      has_media: !!item.json.ai_vision,

      // DEBUG
      _branch_source: branchSource,
      _branch_node: branchNodeName
    }
  };
});
```

### `lay_lichsutrochuyen6`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: call_id6
- **Out**: xapxep_lichsu6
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
- **In**: lay_lichsutrochuyen6
- **Out**: quick_analyze
- **JS Code**:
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
  const raw = $node["ai_phantichkhachgui1"]?.json;

  let parsed = {};

  if (raw?.output) {
    parsed = typeof raw.output === "string"
      ? JSON.parse(raw.output)
      : raw.output;
  } else if (typeof raw === "string") {
    parsed = JSON.parse(raw);
  } else {
    parsed = raw || {};
  }

  aiVision = {
    media_analysis: parsed.media_analysis || "",
    visual_description: parsed.visual_description || "",
    text_detected: parsed.text_detected || [],
    products_or_items_detected: parsed.products_or_items_detected || [],
    prices_detected: parsed.prices_detected || [],
    brand_detected: parsed.brand_detected || [],
    environment: parsed.environment || "",
    people_detected: parsed.people_detected || "",
    message_ai: parsed.business_signals || parsed.message_ai || "",
    key_words: parsed.key_words || "",
    confidence_level: parsed.confidence_level || "trung bình"
  };

  // 👉 BUILD CHAT INPUT GIÀU NGỮ CẢNH
  aiChatInput = `
Ảnh khách gửi:
- Loại: ${aiVision.media_analysis}
- Mô tả: ${aiVision.visual_description}
- Món: ${aiVision.products_or_items_detected.join(", ")}
- Giá: ${aiVision.prices_detected.join(", ")}
- Text: ${aiVision.text_detected.join(", ")}
- Ngữ cảnh: ${aiVision.message_ai}
  `.trim();

} catch (e) {
  aiVision = null;
}

// ===== 4. LỊCH SỬ CHAT (FIX) =====
let history = [];
try {
  history = $items("lay_lichsutrochuyen6") || [];
} catch (e) {
  history = [];
}

// 👉 parse message JSON nếu có
function parseMessage(msg) {
  if (!msg) return "";
  if (typeof msg === "string") {
    try {
      const parsed = JSON.parse(msg);
      return parsed.content || msg;
    } catch {
      return msg;
    }
  }
  return msg;
}

// 👉 chuẩn hóa + giữ cả message chưa reply
const cleaned = history
  .map((item, idx) => ({
    index: idx,
    user: parseMessage(item.json.message),
    ai: item.json.reply || ""
  }))
  .filter(i => i.user)
  .slice(-11);

// 👉 format đúng thứ tự (cũ → mới)
let historyText = cleaned.map((item, i) => {
  return `#${i + 1}
User: ${item.user}
AI: ${item.ai}`;
}).join("\n");

// LIMIT TOKEN
historyText = historyText.slice(0, 4000);

// ===== 5. FINAL INPUT (🔥 FIX LỖI CHÍNH) =====
const finalChatInput = (messageType === "text")
  ? currentMessage
  : (aiChatInput || "(khách gửi " + messageType + ")");

// ===== OUTPUT =====
return [{
  json: {
    session_id: sessionId,
    chatInput: finalChatInput,
    message_type: messageType,
    original_text: currentMessage,
    history_messages: historyText,

    // media
    has_media: messageType !== "text",
    ai_vision: aiVision,

    // shortcut
    media_analysis: aiVision?.media_analysis || "",
    detected_products: aiVision?.products_or_items_detected || [],
    detected_prices: aiVision?.prices_detected || [],
    detected_text: aiVision?.text_detected || [],
    key_words: aiVision?.key_words || "",
    vision_confidence: aiVision?.confidence_level || null
  }
}];
```

### `xapxep_lichsu3`

- **Type**: `n8n-nodes-base.code` v2
- **In**: lay_lichsutrochuyen3
- **Out**: dulieu_aiphantich3
- **JS Code**:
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
    new Date(b.json.replied_at || 0) - new Date(a.json.replied_at || 0)
  )
  .slice(0, 10);

// build history text
let historyText = sorted.map((item, index) => {
  return `#${index + 1}
User: ${parseMessage(item.json.message)}
AI: ${item.json.reply || ""}`;
}).join("\n");

// limit
historyText = historyText.slice(0, 4000);

// output
return [{
  json: {
    session_id: sessionId,
    chatInput: currentMessage,
    message_type: messageType,
    history_messages: historyText
  }
}];
```

### `lay_lichsutrochuyen3`

- **Type**: `n8n-nodes-base.postgres` v2.6
- **Credentials**: postgres=Postgres-N8N
- **In**: call_id3
- **Out**: xapxep_lichsu3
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

### `chuanbi_update_history_spam`

- **Type**: `n8n-nodes-base.code` v2
- **In**: If
- **Out**: update_statuschat1
- **JS Code**:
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

// ================== 2️⃣ LẤY SPAM DATA ==================
const spamData = $input.first()?.json || {};
const spamMessage  = spamData.chatInput || "";
const spamReason   = spamData.spamReason || "unknown";
const messageScore = spamData.messageScore ?? 0;
const isNewCust    = spamData.isNewCustomer ?? false;

// ================== 3️⃣ LẤY WEBHOOK CONTEXT ==================
const d   = $node["face_mess"].json.body.entry?.[0]?.messaging?.[0] || {};
const msg = d.message || {};

// ================== 4️⃣ CHUẨN HOÁ MESSAGE + REPLY ==================
// Message gốc của khách (object chứa text + flag spam)
const messageObject = toObject({
  content: spamMessage,
  spam_detected: true,
  reason: spamReason,
  score: messageScore,
  is_new_customer: isNewCust
});

// Reply = null (bot KHÔNG trả lời) — hoặc để marker để admin biết đã mute
const replyObject = toObject({
  content: "[MUTED_SPAM] Bot không trả lời — đã auto-mute sender",
  reason: spamReason,
  muted_at: nowVietnam()
});

// Keywords = lý do spam
const keywordsObject = toObject({
  content: `spam_${spamReason}${isNewCust ? "_newcust" : ""}`,
  score: messageScore
});

// ================== 5️⃣ FIELDS CHO QUERY UPDATE ==================
const appId   = msg.app_id || null;
const status  = "spam_muted";
const adminId = `SPAM_AUTO_${spamReason}${isNewCust ? "_NEW" : ""}`;

// ================== 6️⃣ OUTPUT MAPPING ĐÚNG $1 → $8 ==================
return [
  {
    json: {
      // Thứ tự khớp với query UPDATE n8n_chat_histories
      param_1_message:    messageObject,       // $1 message
      param_2_reply:      replyObject,         // $2 reply
      param_3_keywords:   keywordsObject,      // $3 keywords
      param_4_replied_at: nowVietnam(),        // $4 replied_at
      param_5_app_id:     appId,               // $5 app_id
      param_6_status:     status,              // $6 status
      param_7_admin_id:   adminId,             // $7 admin_id
      param_8_id:         id,                  // $8 id (WHERE)

      // Named aliases để dễ map trong Postgres node
      id:         id,
      message:    messageObject,
      reply:      replyObject,
      keywords:   keywordsObject,
      replied_at: nowVietnam(),
      app_id:     appId,
      status:     status,
      admin_id:   adminId,

      // Dự phòng cho nhánh sau (log_spam + mute_sender)
      session_id:    d.sender?.id || null,
      sender_id:     d.sender?.id || null,
      recipient_id:  d.recipient?.id || null,
      msg_id:        msg.mid || null,
      spam_message:  spamMessage,
      spam_reason:   spamReason,
      message_score: messageScore,
      is_new_customer: isNewCust
    }
  }
];
```


---

## Flow path đến từng history node (BFS từ face_mess)

**`luu_lichsu`**: 16 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → xacdinh_nhanvien/bot → xacdinh_loaiteptuvan → call_id1 → lay_lichsutrochuyen1 → xapxep_lichsu1 → ai_phantichnhanviengui → ai_phantich → set_luulichsu2 → luu_lichsu`

**`lay_lichsutrochuyen`**: 20 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → xuly_status → save_status → lay_sessionid → xemcac_statuspending → demso_dongpending → neuco_2dongpending → xacdinh_loaikhachgui1 → return_webhook → call_id → lay_lichsutrochuyen`

**`xapxep_lichsu`**: 21 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → xuly_status → save_status → lay_sessionid → xemcac_statuspending → demso_dongpending → neuco_2dongpending → xacdinh_loaikhachgui1 → return_webhook → call_id → lay_lichsutrochuyen → xapxep_lichsu`

**`set_luulichsu3`**: (không reach từ face_mess — có thể là sub-workflow tool)

**`cau_khachhoi`**: (không reach từ face_mess — có thể là sub-workflow tool)

**`cau_khachhoi1`**: (không reach từ face_mess — có thể là sub-workflow tool)

**`cau_khachhoi2`**: (không reach từ face_mess — có thể là sub-workflow tool)

**`cau_khachhoi3`**: (không reach từ face_mess — có thể là sub-workflow tool)

**`cau_khachhoi4`**: (không reach từ face_mess — có thể là sub-workflow tool)

**`lay_lichsutrochuyen1`**: 11 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → xacdinh_nhanvien/bot → xacdinh_loaiteptuvan → call_id1 → lay_lichsutrochuyen1`

**`xapxep_lichsu1`**: 12 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → xacdinh_nhanvien/bot → xacdinh_loaiteptuvan → call_id1 → lay_lichsutrochuyen1 → xapxep_lichsu1`

**`lay_lichsutrochuyen2`**: 14 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → return_webhook1 → xacdinh_loaikhachgui → call_id2 → lay_lichsutrochuyen2`

**`xapxep_lichsu2`**: 15 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → return_webhook1 → xacdinh_loaikhachgui → call_id2 → lay_lichsutrochuyen2 → xapxep_lichsu2`

**`set_luulichsu2`**: 15 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → xacdinh_nhanvien/bot → xacdinh_loaiteptuvan → call_id1 → lay_lichsutrochuyen1 → xapxep_lichsu1 → ai_phantichnhanviengui → ai_phantich → set_luulichsu2`

**`set_luulichsu`**: 18 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → return_webhook1 → xacdinh_loaikhachgui → call_id5 → lay_lichsutrochuyen5 → xapxep_lichsu5 → ai_phantichkhachgui → ai_phantich1 → set_luulichsu`

**`luu_lichsu1`**: 19 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → return_webhook1 → xacdinh_loaikhachgui → call_id5 → lay_lichsutrochuyen5 → xapxep_lichsu5 → ai_phantichkhachgui → ai_phantich1 → set_luulichsu → luu_lichsu1`

**`lay_lichsutrochuyen4`**: 11 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → xacdinh_nhanvien/bot → xacdinh_loaiteptuvan → call_id4 → lay_lichsutrochuyen4`

**`xapxep_lichsu4`**: 12 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → xacdinh_nhanvien/bot → xacdinh_loaiteptuvan → call_id4 → lay_lichsutrochuyen4 → xapxep_lichsu4`

**`lay_lichsutrochuyen5`**: 14 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → return_webhook1 → xacdinh_loaikhachgui → call_id5 → lay_lichsutrochuyen5`

**`xapxep_lichsu5`**: 15 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → return_webhook1 → xacdinh_loaikhachgui → call_id5 → lay_lichsutrochuyen5 → xapxep_lichsu5`

**`lichsu_trochuyen`**: 24 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → xuly_status → save_status → lay_sessionid → xemcac_statuspending → demso_dongpending → neuco_2dongpending → xacdinh_loaikhachgui1 → return_webhook6 → call_id3 → lay_lichsutrochuyen3 → xapxep_lichsu3 → dulieu_aiphantich3 → quick_analyze → lichsu_trochuyen`

**`lay_lichsutrochuyen6`**: 25 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → xuly_status → save_status → lay_sessionid → xemcac_statuspending → demso_dongpending → neuco_2dongpending → xacdinh_loaikhachgui1 → return_webhook → neu_chathinhanh → taihinh_ve → Merge2 → ai_phantichkhachgui1 → return_webhook8 → call_id6 → lay_lichsutrochuyen6`

**`xapxep_lichsu6`**: 26 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → xuly_status → save_status → lay_sessionid → xemcac_statuspending → demso_dongpending → neuco_2dongpending → xacdinh_loaikhachgui1 → return_webhook → neu_chathinhanh → taihinh_ve → Merge2 → ai_phantichkhachgui1 → return_webhook8 → call_id6 → lay_lichsutrochuyen6 → xapxep_lichsu6`

**`xapxep_lichsu3`**: 21 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → xuly_status → save_status → lay_sessionid → xemcac_statuspending → demso_dongpending → neuco_2dongpending → xacdinh_loaikhachgui1 → return_webhook6 → call_id3 → lay_lichsutrochuyen3 → xapxep_lichsu3`

**`lay_lichsutrochuyen3`**: 20 hop từ `face_mess`

`face_mess → referral_info → IF_REFERRAL → return_webhook5 → xem_nhiemvu → nhiemvu_messaging → xacdinh_khach/congty → id_dangchat → xem_humandangchat → neuhuman_dangtraloi → xuly_status → save_status → lay_sessionid → xemcac_statuspending → demso_dongpending → neuco_2dongpending → xacdinh_loaikhachgui1 → return_webhook6 → call_id3 → lay_lichsutrochuyen3`

**`chuanbi_update_history_spam`**: (không reach từ face_mess — có thể là sub-workflow tool)

