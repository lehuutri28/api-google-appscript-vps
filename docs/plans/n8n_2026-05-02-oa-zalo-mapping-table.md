# So sánh chức năng từng cụm — Facebook V4 vs OA Zalo

> Audit 2026-05-02T09:04:04.018Z

> V4 active 207 nodes | OA Zalo active 156 nodes

## Tổng quan

| Cụm chức năng | V4 | OA | Gap | Quyết định |
|---|---|---|---|---|
| **WEBHOOK_PARSER** — Nhận webhook + parse payload thành cấu trúc chuẩn | 4 | 5 | -1 | 🟡 OA dùng cách khác |
| **AI_INTENT_KHACH** — AI phân tích intent tin khách gửi | 4 | 0 | +4 | 📥 Thêm 4 |
| **AI_INTENT_NHANVIEN** — AI phân tích lý do nhân viên reply | 4 | 0 | +4 | 📥 Thêm 4 |
| **AI_KEYWORDS** — Trích xuất keyword tiếng Việt từ tin nhắn | 1 | 0 | +1 | 📥 Thêm 1 |
| **AI_AGENT_REPLY** — AI Agent chính reply khách (tools sales/recipe/order) | 8 | 8 | 0 | ✓ OK |
| **CHAT_HISTORY** — Lấy + sắp xếp lịch sử trò chuyện | 6 | 0 | +6 | 📥 Thêm 6 |
| **STATUS_FLOW** — Lưu trạng thái execution + flow | 5 | 13 | -8 | 🟡 OA dùng cách khác |
| **HUMAN_HANDOVER** — Detect nhân viên đang chat → bot tạm dừng (debounce 5s) | 4 | 0 | +4 | 📥 Thêm 4 |
| **ENGAGEMENT_HOTLEAD** — Tính điểm engagement → cảnh báo hot lead | 3 | 0 | +3 | 📥 Thêm 3 |
| **REACTION_FB_ONLY** — Track FB reaction (like/love/haha) — KHÔNG có trên Zalo | 2 | 0 | +2 | 📥 Thêm 2 |
| **REFERRAL_ADS** — Track ads referral (FB ad / Zalo deep link pid) | 3 | 0 | +3 | 📥 Thêm 3 |
| **TELEGRAM_REPORT** — Báo cáo qua Telegram bot cho Letri | 4 | 0 | +4 | 📥 Thêm 4 |
| **TEXT_SPLIT** — Cắt đoạn dài > 1500-2000 ký tự thành nhiều tin | 3 | 0 | +3 | 📥 Thêm 3 |
| **CAU_KHACHHOI** — Gom 5 câu khách hỏi gần nhất để feed cho AI | 5 | 0 | +5 | 📥 Thêm 5 |
| **TOKEN_AUTH** — Lấy + refresh access_token Facebook page / Zalo OA | 2 | 11 | -9 | 🟡 OA dùng cách khác |
| **REPLY_API** — Gọi API gửi tin trả khách (Facebook Graph / Zalo OA) | 11 | 10 | +1 | 📥 Thêm 1 |
| **SPAM_CHECK** — Phát hiện spam (Telegram link, casino keyword) | 3 | 0 | +3 | 📥 Thêm 3 |
| **TOOL_GOOGLE_SHEETS** — Tool Google Sheets cho AI Agent (price, product, course) | 0 | 2 | -2 | 🟡 OA dùng cách khác |

---

## Chi tiết từng cụm

### WEBHOOK_PARSER

> Nhận webhook + parse payload thành cấu trúc chuẩn

**V4 (Facebook) — 4 node**:

| Node | Type | Detail |
|---|---|---|
| `face_mess` | webhook | `` |
| `xacdinh_nhanvien/bot` | switch | `{"values":[{"conditions":{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditi` |
| `xacdinh_khach/congty` | switch | `{"values":[{"conditions":{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditi` |
| `xacdinh_loaiteptuvan` | switch | `{"values":[{"conditions":{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditi` |

**OA Zalo (active) — 5 node**:

| Node | Type | Detail |
|---|---|---|
| `Webhook` | webhook | `` |
| `Extract Token Info` | set | `{"assignments":[{"id":"846df848-90f2-4ea1-b784-12ee4635972d","name":"refresh_token","value":"={{ $node[\"Get Refresh\"].` |
| `Structured Output Parser3` | @lc/outputParserStructured | `` |
| `Extract Token Info1` | set | `{"assignments":[{"id":"846df848-90f2-4ea1-b784-12ee4635972d","name":"refresh_token","value":"={{ $json.refresh_token }}"` |
| `Structured Output Parser4` | @lc/outputParserStructured | `` |

### AI_INTENT_KHACH

> AI phân tích intent tin khách gửi

**V4 (Facebook) — 4 node**:

| Node | Type | Detail |
|---|---|---|
| `ai_phantichkhachgui` | @lc/chainLlm | `=You are an AI system that analyzes messages sent by customers to a human staff member.  Your responsibilities: 1. Ident` |
| `Structured Output Parser` | @lc/outputParserStructured | `` |
| `xacdinh_loaikhachgui` | switch | `{"values":[{"conditions":{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditi` |
| `ai_phantich` | set | `{"assignments":[{"id":"91b8c791-e821-43de-adbf-bdbf720fcd09","name":"key_words","value":"={{ $json.output.key_words }}",` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### AI_INTENT_NHANVIEN

> AI phân tích lý do nhân viên reply

**V4 (Facebook) — 4 node**:

| Node | Type | Detail |
|---|---|---|
| `ai_phantichnhanviengui` | @lc/chainLlm | `=You are a strict Context Reasoning AI.  Your job: Understand WHY the staff sent this reply at THIS moment based on conv` |
| `Structured Output Parser2` | @lc/outputParserStructured | `` |
| `xacdinh_loaikhachgui1` | switch | `{"values":[{"conditions":{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditi` |
| `ai_phantich1` | set | `{"assignments":[{"id":"91b8c791-e821-43de-adbf-bdbf720fcd09","name":"key_words","value":"={{ $json.output.key_words }}",` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### AI_KEYWORDS

> Trích xuất keyword tiếng Việt từ tin nhắn

**V4 (Facebook) — 1 node**:

| Node | Type | Detail |
|---|---|---|
| `ai_keywords` | @lc/chainLlm | `=You are an AI system analyzing the final reply message written by our AI Assistant to the customer.  Your job is to ext` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### AI_AGENT_REPLY

> AI Agent chính reply khách (tools sales/recipe/order)

**V4 (Facebook) — 8 node**:

| Node | Type | Detail |
|---|---|---|
| `quick_analyze` | @lc/chainLlm | `=Phân tích nhanh tin nhắn khách hàng.  ═══════════════════════════════════════════ 📥 INPUT ════════════════════════════` |
| `context_analyzer` | @lc/chainLlm | `= Bạn là AI Tổng chỉ huy phân tích ngữ cảnh cho Vua An Toàn / Passion Link.  CÔNG TY: Sản xuất nguyên liệu pha chế (trà ` |
| `product_agent` | @lc/agent | `=Bạn là Chuyên gia Tư vấn Sản phẩm của Vua An Toàn.  🎯 NHIỆM VỤ: - Tư vấn nguyên liệu, máy móc, dụng cụ pha chế - KHÔNG` |
| `course_agent` | @lc/agent | `=Bạn là Chuyên gia Tư vấn Khóa học của Passion Link.  🎯 NHIỆM VỤ: - Tư vấn khóa học pha chế, làm bánh, làm kem, nấu ăn,` |
| `order_agent` | @lc/chainLlm | `=Bạn là Chuyên gia Chốt đơn của Vua An Toàn / Passion Link.  🎯 NHIỆM VỤ: - Xác nhận nhu cầu mua hàng / đăng ký khóa học` |
| `info_agent` | @lc/chainLlm | `=Bạn là Chuyên viên Thông tin Hành chính của Vua An Toàn / Passion Link. CHỈ TRẢ LỜI THÔNG TIN CHÍNH XÁC (CẤM SÁNG TẠO /` |
| `general_reply` | @lc/chainLlm | `=Bạn là AI tư vấn chung của Vua An Toàn / Passion Link.  🎯 NHIỆM VỤ: - Xử lý câu hỏi CHƯA RÕ nhu cầu - Trả lời tổng qua` |
| `rebuke_handler` | @lc/chainLlm | `=Bạn là Chuyên gia Chăm sóc Khách hàng của Vua An Toàn.  🎯 NHIỆM VỤ: - Xử lý khách hàng KHÔNG HÀI LÒNG - Giữ khách, giả` |

**OA Zalo (active) — 8 node**:

| Node | Type | Detail |
|---|---|---|
| `AI Agent3` | @lc/agent | `=🛑 You MUST strictly follow all the rules below — no categories can be skipped or left out. 🧠 You are our company's sm` |
| `reply_same2` | googleSheets | `{"sheet":"MNR"}` |
| `look_reply2` | code | `const sentenceSame = $node["loc_cauhoi2"].json["similar_question"]; const rowNumber = Number($node["loc_cauhoi2"].json["` |
| `Basic LLM Chain` | @lc/chainLlm | `={   "role": "user",   "content": [     {       "type": "text",       "text": "Bạn là Trợ lý AI có trí thông minh cao.\n` |
| `AI Agent` | @lc/agent | `=🛑 You MUST strictly follow all the rules below — no categories can be skipped or left out. 🧠 You are our company's sm` |
| `reply_same` | googleSheets | `{"sheet":"MNR"}` |
| `look_reply` | code | `const sentenceSame = $node["loc_cauhoi"].json["similar_question"]; const rowNumber = Number($node["loc_cauhoi"].json["ro` |
| `Basic LLM Chain1` | @lc/chainLlm | `={   "role": "user",   "content": [     {       "type": "text",       "text": "Bạn là Trợ lý AI có trí thông minh cao.\n` |

### CHAT_HISTORY

> Lấy + sắp xếp lịch sử trò chuyện

**V4 (Facebook) — 6 node**:

| Node | Type | Detail |
|---|---|---|
| `lay_lichsutrochuyen` | postgres | `SELECT message, reply, replied_at FROM n8n_chat_histories WHERE session_id = $1 ORDER BY replied_at DESC LIMIT 11;` |
| `lay_lichsutrochuyen1` | postgres | `SELECT message, reply, replied_at FROM n8n_chat_histories WHERE session_id = $1 ORDER BY replied_at DESC LIMIT 6;` |
| `lay_lichsutrochuyen2` | postgres | `SELECT message, reply, replied_at FROM n8n_chat_histories WHERE session_id = $1 ORDER BY replied_at DESC LIMIT 6;` |
| `xapxep_lichsu` | code | `// Lấy webhook từ node return_webhook const webhook = $item(0).$node["return_webhook"].json;  // ===== 1. Lấy session_id` |
| `xapxep_lichsu1` | code | `// Lấy webhook từ node return_webhook const webhook = $item(0).$node["face_mess"].json;  // ===== 1. Lấy session_id ====` |
| `xapxep_lichsu2` | code | `// Lấy webhook từ node return_webhook const webhook = $item(0).$node["return_webhook1"].json;  // ===== 1. Lấy session_i` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### STATUS_FLOW

> Lưu trạng thái execution + flow

**V4 (Facebook) — 5 node**:

| Node | Type | Detail |
|---|---|---|
| `set_statusflow` | code | `const executionId = $execution.id; const status = 'SUCCESS'; const finishedAt = new Date(Date.now() + 7 * 3600 * 1000)  ` |
| `save_statusflow` | postgres | `` |
| `xuly_status` | code | `// ================== HÀM CHUẨN HOÁ OBJECT ================== function toObject(value) {   if (value === null \|\| value =` |
| `xemcac_statuspending` | postgres | `SELECT id, msg_id, created_at FROM n8n_chat_histories WHERE session_id = '{{$json["session_id"]}}'   AND status = 'pendi` |
| `chuanbiluu_trangthaiflow` | code | `const executionId = $execution.id; const status = 'SUCCESS'; const finishedAt = new Date(Date.now() + 7 * 3600 * 1000)  ` |

**OA Zalo (active) — 13 node**:

| Node | Type | Detail |
|---|---|---|
| `save_status_flow3` | postgres | `` |
| `save_status_flow1` | postgres | `` |
| `save_status_flow4` | postgres | `` |
| `save_status_flow6` | postgres | `` |
| `begin_status` | code | `const body = $item(0).$node["Webhook"].json["body"]; const msg = body.message;  // Chuyển timestamp dạng chuỗi sang số v` |
| `save_status` | postgres | `` |
| `callupdate_status` | code | `// Lấy msg_id từ Webhook (nằm xa) const msgId = $item(0).$node["Webhook"].json["body"]["message"]?.msg_id \|\| null; // Lấ` |
| `update_status` | postgres | `` |
| `save_status_flow` | postgres | `` |
| `save_status_flow2` | postgres | `` |
| `save_status_flow5` | postgres | `` |
| `callupdate_status1` | code | `// Lấy msg_id từ Webhook (nằm xa) const msgId = $item(0).$node["Webhook"].json["body"]["message"]?.msg_id \|\| null; // Lấ` |
| `update_status1` | postgres | `` |

### HUMAN_HANDOVER

> Detect nhân viên đang chat → bot tạm dừng (debounce 5s)

**V4 (Facebook) — 4 node**:

| Node | Type | Detail |
|---|---|---|
| `xem_humandangchat` | postgres | `SELECT is_human_active  FROM chat_control_flags WHERE session_id = $1 ORDER BY created_at DESC LIMIT 1;` |
| `neuhuman_dangtraloi` | if | `{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditions":[{"id":"6316a1a9-ec7` |
| `luu_humancontrol` | postgres | `` |
| `cho_5giay` | wait | `` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### ENGAGEMENT_HOTLEAD

> Tính điểm engagement → cảnh báo hot lead

**V4 (Facebook) — 3 node**:

| Node | Type | Detail |
|---|---|---|
| `save_engagement_events(hot_lead)` | postgres | `INSERT INTO engagement_events (   sender_id,   event_type,   source_event_id,   score_delta ) VALUES (   '{{ $json.sende` |
| `tinhtoan_sodiemluu` | code | `const reaction = ($json.reaction_type \|\| "").toLowerCase(); const verb = ($json.verb \|\| "add").toLowerCase();  let score` |
| `send_hot_lead_tg` | telegram | `=🔥 HOT LEAD!  📋 Session: {{ $node["lichsu_trochuyen"].json.session_id }} 🎯 Chủ đề: {{ ($node["context_analyzer"].json` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### REACTION_FB_ONLY

> Track FB reaction (like/love/haha) — KHÔNG có trên Zalo

**V4 (Facebook) — 2 node**:

| Node | Type | Detail |
|---|---|---|
| `dulieuluureaction_type` | code | `/**  * Normalize Facebook Reaction Webhook  * Chuẩn hoá 100% để insert vào fb_reaction_histories  */  const body = $node` |
| `luubang_reactionPostgreSQL` | postgres | `INSERT INTO fb_reaction_histories (   sender_id,   recipient_id,   app_id,   post_id,   reaction_type,   verb,   reactio` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### REFERRAL_ADS

> Track ads referral (FB ad / Zalo deep link pid)

**V4 (Facebook) — 3 node**:

| Node | Type | Detail |
|---|---|---|
| `referral_info` | code | `/**  * normalize_referral_event  * Chuẩn hoá Facebook referral (ADS / LEAD_INCOMPLETE / có hoặc không message)  * referr` |
| `CHECK_referral` | postgres | `SELECT COUNT(*) AS referral_count FROM fb_referral_histories WHERE sender_id = {{ $json.sender_id }}::text;` |
| `check_referralnhohon5phut` | postgres | `SELECT COUNT(*) AS hit FROM fb_referral_histories r JOIN n8n_chat_histories c   ON c.sender_id = r.sender_id WHERE r.sen` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### TELEGRAM_REPORT

> Báo cáo qua Telegram bot cho Letri

**V4 (Facebook) — 4 node**:

| Node | Type | Detail |
|---|---|---|
| `baocao1` | telegram | `={{ $node["chuanbi_baocao"].json["telegram_text"] }}` |
| `baocao2` | telegram | `={{ $json["telegram_text"] }}` |
| `baocao3` | telegram | `={{   '🧾 BÁO CÁO LỖI CHATBOT FACEBOOK\n\n'   + 'Đã có lỗi trong hệ thống xử lý tin nhắn thưa sếp, sếp xem qua flow giúp` |
| `baocao4` | telegram | `={{ $node["chuanbi_baocao2"].json["telegram_text"] }}` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### TEXT_SPLIT

> Cắt đoạn dài > 1500-2000 ký tự thành nhiều tin

**V4 (Facebook) — 3 node**:

| Node | Type | Detail |
|---|---|---|
| `neu_qua1500kytu` | if | `{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditions":[{"id":"708db948-c74` |
| `catdoan_2000kytu` | code | `const input = $json; const text = (input.reply \|\| "").trim(); const MAX_LENGTH = 1500;  if (!text) {   return [{     jso` |
| `Loop Over Items` | splitInBatches | `` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### CAU_KHACHHOI

> Gom 5 câu khách hỏi gần nhất để feed cho AI

**V4 (Facebook) — 5 node**:

| Node | Type | Detail |
|---|---|---|
| `cau_khachhoi` | set | `{"assignments":[{"id":"7b9a7f3e-ac26-4045-b252-bf92fb7109b9","name":"message","value":"={{ $node[\"return_webhook3\"].js` |
| `cau_khachhoi1` | set | `{"assignments":[{"id":"7b9a7f3e-ac26-4045-b252-bf92fb7109b9","name":"message","value":"={{ \n  {\n    \"content\": \"Tôi` |
| `cau_khachhoi2` | set | `{"assignments":[{"id":"7b9a7f3e-ac26-4045-b252-bf92fb7109b9","name":"message","value":"={{ \n  {\n    \"content\": \"Tôi` |
| `cau_khachhoi3` | set | `{"assignments":[{"id":"7b9a7f3e-ac26-4045-b252-bf92fb7109b9","name":"message","value":"={{ \n  {\n    \"content\": \"Tôi` |
| `cau_khachhoi4` | set | `{"assignments":[{"id":"7b9a7f3e-ac26-4045-b252-bf92fb7109b9","name":"message","value":"={{ \n  {\n    \"content\": \"Tôi` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### TOKEN_AUTH

> Lấy + refresh access_token Facebook page / Zalo OA

**V4 (Facebook) — 2 node**:

| Node | Type | Detail |
|---|---|---|
| `get_accesstoken` | googleSheets | `{"sheet":"access_chatbot"}` |
| `get_accesstoken1` | googleSheets | `{"sheet":"access_chatbot"}` |

**OA Zalo (active) — 11 node**:

| Node | Type | Detail |
|---|---|---|
| `HTTP Request1` | httpRequest | `https://oauth.zaloapp.com/v4/oa/access_token` |
| `HTTP Request 2` | httpRequest | `https://openapi.zalo.me/v3.0/oa/message/cs` |
| `Get Refresh` | googleSheets | `{"sheet":"zalo_token"}` |
| `Extract Token Info` | set | `{"assignments":[{"id":"846df848-90f2-4ea1-b784-12ee4635972d","name":"refresh_token","value":"={{ $node[\"Get Refresh\"].` |
| `Check_access_token` | if | `{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditions":[{"id":"93a2a284-edb` |
| `access_token` | set | `{}` |
| `HTTP Request` | httpRequest | `https://oauth.zaloapp.com/v4/oa/access_token` |
| `HTTP Request ` | httpRequest | `https://openapi.zalo.me/v3.0/oa/message/cs` |
| `Get Refresh1` | googleSheets | `{"sheet":"tk-zalo"}` |
| `Extract Token Info1` | set | `{"assignments":[{"id":"846df848-90f2-4ea1-b784-12ee4635972d","name":"refresh_token","value":"={{ $json.refresh_token }}"` |
| `Check_access_token1` | if | `{"options":{"caseSensitive":true,"leftValue":"","typeValidation":"strict","version":2},"conditions":[{"id":"93a2a284-edb` |

### REPLY_API

> Gọi API gửi tin trả khách (Facebook Graph / Zalo OA)

**V4 (Facebook) — 11 node**:

| Node | Type | Detail |
|---|---|---|
| `HTTP_reply` | httpRequest | `=https://graph.facebook.com/v22.0/{{ $json.page_id }}/messages?access_token={{ $json.page_token }}` |
| `HTTP_reply1` | httpRequest | `=https://graph.facebook.com/v22.0/{{ $json.page_id }}/messages?access_token={{ $json.page_token }}` |
| `sum_reply` | set | `{"assignments":[{"id":"6cd8a2df-f523-4450-b97f-28e0505542b1","name":"user_id","value":"={{ $node['return_webhook2'].json` |
| `sum_reply1` | set | `{"assignments":[{"id":"6cd8a2df-f523-4450-b97f-28e0505542b1","name":"user_id","value":"={{ $node['return_webhook4'].json` |
| `return_webhook` | code | `// Lấy lại toàn bộ payload gốc của webhook Facebook const webhookData = $node["face_mess"].json;  // Trả lại toàn bộ web` |
| `return_webhook1` | code | `// Lấy lại toàn bộ payload gốc của webhook Facebook const webhookData = $node["face_mess"].json;  // Trả lại toàn bộ web` |
| `return_webhook2` | code | `// Lấy lại toàn bộ payload gốc của webhook Facebook const webhookData = $node["face_mess"].json;  // Trả lại toàn bộ web` |
| `return_webhook3` | code | `// Lấy lại toàn bộ payload gốc của webhook Facebook const webhookData = $node["face_mess"].json;  // Trả lại toàn bộ web` |
| `return_webhook4` | code | `// Lấy lại toàn bộ payload gốc của webhook Facebook const webhookData = $node["face_mess"].json;  // Trả lại toàn bộ web` |
| `HTTP Tai_anh-ve1` | httpRequest | `={{ $json.image_url }}` |
| `taihinh_ve` | httpRequest | `={{ $node["return_webhook"].json["body"]["entry"]["0"]["messaging"]["0"]["message"]["attachments"]["` |

**OA Zalo (active) — 10 node**:

| Node | Type | Detail |
|---|---|---|
| `HTTP Request1` | httpRequest | `https://oauth.zaloapp.com/v4/oa/access_token` |
| `HTTP Request 2` | httpRequest | `https://openapi.zalo.me/v3.0/oa/message/cs` |
| `Extract Token Info` | set | `{"assignments":[{"id":"846df848-90f2-4ea1-b784-12ee4635972d","name":"refresh_token","value":"={{ $node[\"Get Refresh\"].` |
| `reply_same2` | googleSheets | `{"sheet":"MNR"}` |
| `look_reply2` | code | `const sentenceSame = $node["loc_cauhoi2"].json["similar_question"]; const rowNumber = Number($node["loc_cauhoi2"].json["` |
| `HTTP Request` | httpRequest | `https://oauth.zaloapp.com/v4/oa/access_token` |
| `HTTP Request ` | httpRequest | `https://openapi.zalo.me/v3.0/oa/message/cs` |
| `Extract Token Info1` | set | `{"assignments":[{"id":"846df848-90f2-4ea1-b784-12ee4635972d","name":"refresh_token","value":"={{ $json.refresh_token }}"` |
| `reply_same` | googleSheets | `{"sheet":"MNR"}` |
| `look_reply` | code | `const sentenceSame = $node["loc_cauhoi"].json["similar_question"]; const rowNumber = Number($node["loc_cauhoi"].json["ro` |

### SPAM_CHECK

> Phát hiện spam (Telegram link, casino keyword)

**V4 (Facebook) — 3 node**:

| Node | Type | Detail |
|---|---|---|
| `AI_spam_check` | @lc/chainLlm | `=Bạn là AI phát hiện spam cho chatbot Passion Link / Vua An Toàn (đào tạo pha chế + bán nguyên liệu F&B).  # INPUT - Tin` |
| `Output_Parser_spam` | @lc/outputParserStructured | `` |
| `Gemini_spam` | @lc/lmChatGoogleVertex | `` |

**OA Zalo (active) — 0 node**:

_(KHÔNG có — đây là gap chính cần bổ sung từ V4)_

### TOOL_GOOGLE_SHEETS

> Tool Google Sheets cho AI Agent (price, product, course)

**V4 (Facebook) — 0 node**:

_(chưa có pattern này)_

**OA Zalo (active) — 2 node**:

| Node | Type | Detail |
|---|---|---|
| `price` | googleSheetsTool | `{"sheet":"price"}` |
| `product` | googleSheetsTool | `{"sheet":"product"}` |

