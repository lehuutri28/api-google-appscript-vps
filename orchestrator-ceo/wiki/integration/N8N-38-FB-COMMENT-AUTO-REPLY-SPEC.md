# N8N-38 — FB Comment Auto Reply (Send Private Reply)

**ID**: C11-004-FB-COMMENT-CONTENT
**File**: `claude/pos-system/n8n/workflows/wf-38-fb-comment-auto-reply.json`
**Owner**: C11 N8N AUTOMATION
**Status**: DRAFT (chưa deploy)
**Created**: 2026-04-28

## 1. Mục đích

Khi khách comment trên FB Post (post quảng cáo / organic) → workflow auto:
- SPAM filter
- Detect intent (buy_intent / interest / neutral / spam)
- Gửi DM riêng (Send Private Reply API) chuỗi tin tư vấn theo `post_id`
- Reply công khai 1 dòng cảm ơn để khác thấy
- Log lead vào `fb_comment_lead` table

## 2. Pattern chuẩn FB Send Private Reply

```
POST /v22.0/me/messages?access_token=PAGE_TOKEN
{
  "recipient": { "comment_id": "1335615068468991" },
  "message": { "text": "Em chào anh/chị..." }
}
```

**Lưu ý quan trọng**:
- FB chỉ cho phép DM private trong **7 ngày** sau comment
- `recipient.comment_id` tự convert sang PSID + open 7-day messaging window
- Sau 7 ngày phải dùng MESSAGE_TAG (POST_PURCHASE_UPDATE / HUMAN_AGENT)

## 3. Architecture (20 nodes)

```
[Webhook /fb-comment-event] → [Respond 200]
   ↓
[Parse_Comment_Event] (extract page_id, post_id, comment_id, sender_id, message)
   ↓
[IF_Valid_Comment] (skip nếu không phải comment add event)
   ↓
[Check_Duplicate_Comment] (idempotency: SELECT WHERE comment_id=$1)
   ↓
[Merge_Dedup_Check] (skip dup + skip admin self-comment)
   ↓
[IF_Not_Skip]
   ↓
[SPAM_Filter_Intent_Detect] (5-layer + keyword intent: buy_intent/interest/neutral/spam)
   ↓
[Log_Comment_Lead] (INSERT fb_comment_lead ON CONFLICT DO NOTHING)
   ↓ (split 2 branches)
   ├── [IF_Send_DM] → [Get_Post_Content] → [SplitInBatches]
   │     → [Wait] → [Build_DM_Payload] → [HTTP Send Private Reply]
   │     → [Update_DM_Count] → loop
   └── [IF_Reply_Public] → [Get_Page_Token] → [HTTP Reply_Public]
         → [Update_Public_Reply_Flag]
```

## 4. Intent decision matrix

| Intent | Trigger keyword | DM private? | Public reply? |
|--------|-----------------|-------------|---------------|
| `buy_intent` | "quan tâm", "muốn học", "đăng ký", "giá", "mua", "đặt cọc", "SĐT" | ✅ 5 tin | ✅ "Em đã DM nhé 🌸" |
| `interest` | "thông tin", "chi tiết", "?", có chữ VN | ✅ 5 tin | ✅ "Cảm ơn, em DM rồi 💚" |
| `neutral` | "." emoji-only, dấu câu | ❌ tránh spam | ✅ "Cảm ơn anh/chị 🌸" |
| `spam` | 5-layer regex | ❌ | ❌ |
| `admin_self` | sender_id = page_id | ❌ | ❌ |

## 5. DB schema (2 bảng mới)

### 5.1 `fb_post_content` (chứa nội dung tư vấn theo post)
File: `0038_fb_post_content.sql`
```sql
- post_id, page_id, sequence_no UNIQUE
- content_type: text/image/video/attachment/cta_buttons/quick_replies
- content (text or public URL)
- delay_seconds (default 2)
- use_for_inbox / use_for_comment (boolean cho phép gửi qua surface nào)
```

### 5.2 `fb_comment_lead` (track lead)
File: `0039_fb_comment_lead.sql`
```sql
- comment_id PK (idempotency)
- post_id, page_id, sender_id, sender_name, message
- intent: buy_intent/interest/neutral/spam/admin_self
- spam_filtered, spam_reason
- dm_sent, dm_sent_at, dm_count
- reply_public, reply_public_at, reply_public_text
- closed_deal, closed_at (track outcome)
- raw_payload JSONB (debug)
```

## 6. Setup BẮT BUỘC trước khi go-live

### 6.1 FB Webhook subscription cho event `feed`
Letri vào **Meta Developer Console** → App → Webhooks → tab **Page**:
- Field subscribe: **`feed`**, **`messages`**, **`messaging_postbacks`**
- Callback URL: `https://hocmoquan.com/webhook/fb-comment-event`
- Verify token: cùng token đã setup

Subscribe per-page qua API (lặp 23 page):
```bash
curl -X POST "https://graph.facebook.com/v22.0/{page_id}/subscribed_apps?subscribed_fields=feed,messages,messaging_postbacks&access_token={page_token}"
```

### 6.2 Verify page permissions
```bash
curl "https://graph.facebook.com/v22.0/me/permissions?access_token={page_token}"
```
Cần: `pages_messaging`, `pages_read_engagement`, `pages_manage_engagement`.

### 6.3 Apply migrations
```bash
docker exec -i root-n8n-postgres16-1 psql -U n8n -d n8n -f 0038_fb_post_content.sql
docker exec -i root-n8n-postgres16-1 psql -U n8n -d n8n -f 0039_fb_comment_lead.sql
docker exec -i root-n8n-postgres16-1 psql -U n8n -d n8n -f fb_post_content_seed.sql
```

### 6.4 Chuẩn bị URL image/video public
Letri up vào `/opt/pos-system/public/fb-content/`:
- `khoa-tonghop-banner.jpg` (banner khóa học)
- `khoa-tonghop-uudai.jpg` (banner ưu đãi)
- `review-hocvien.mp4` (video review)

Nginx serve qua `https://erp.wecha.vn/fb-content/*`.
Sau đó UPDATE `fb_post_content` thay placeholder text bằng URL thật.

## 7. Test plan

### Test 1: Spam comment "vpnmz bnhr0"
- Expect: `intent=spam`, log `spam_filtered=true`, KHÔNG DM, KHÔNG reply public

### Test 2: Comment "Quan tâm"
- Expect: `intent=buy_intent`, log lead, DM 5 tin, reply công khai "Em đã DM nhé 🌸"

### Test 3: Comment "."
- Expect: `intent=neutral`, log, KHÔNG DM (tránh spam), reply công khai "Cảm ơn 🌸"

### Test 4: Comment "Khoá học giá bao nhiêu?"
- Expect: `intent=buy_intent`, DM 5 tin, reply công khai

### Test 5: Page tự comment (admin)
- Expect: `skip=true reason=admin_self`, không action

### Test 6: Duplicate comment_id (FB retry)
- Expect: `Check_Duplicate_Comment` return existing → skip (idempotent)

## 8. Cost estimate

| Component | Calls/month | Cost |
|-----------|------------|------|
| Spam filter (regex) | 100% comments | $0 |
| Intent detect (regex keyword) | ~50% comments (after spam) | $0 |
| FB Send Private Reply | ~20% comments × 5 tin = N×5 | $0 (FB free) |
| FB Reply Public | ~50% comments × 1 | $0 |
| Postgres I/O | ~3 INSERT/UPDATE per comment | $0 |
| **TOTAL** | | **$0/month** |

## 9. Monitoring queries

### Comments theo intent (24h)
```sql
SELECT intent, COUNT(*), COUNT(*) FILTER (WHERE dm_sent) AS dm_count
FROM fb_comment_lead
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY intent ORDER BY 2 DESC;
```

### DM thành công per post
```sql
SELECT post_id, COUNT(*) leads, COUNT(*) FILTER (WHERE dm_sent) AS dm_ok,
       AVG(dm_count) AS avg_msg_per_lead
FROM fb_comment_lead
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY post_id ORDER BY 2 DESC;
```

### Conversion rate (deal closed)
```sql
SELECT post_id, COUNT(*) total, COUNT(*) FILTER (WHERE closed_deal) AS closed,
  ROUND(100.0 * COUNT(*) FILTER (WHERE closed_deal) / COUNT(*), 2) AS pct
FROM fb_comment_lead WHERE dm_sent = TRUE GROUP BY post_id;
```

## 10. Rollback

- Disable workflow via n8n UI toggle (zero downtime)
- DROP migrations:
```sql
DROP TABLE IF EXISTS fb_comment_lead;
DROP TABLE IF EXISTS fb_post_content;
```
- Workflow inbox `facebook_chatai_quangcao` không ảnh hưởng (không share node, chỉ share table content nếu đã apply migration)

## 11. Block / Pending

- Letri config FB webhook field `feed` ở Meta Developer Console
- Letri up assets image/video lên nginx public folder
- Letri quyết định seed content cho 7 post hot còn lại (ngoài `1023748563201421` đã seed mẫu)
- C6/Opus apply 2 migration + 1 seed SQL

## 12. References

- Lessons-learned: `docs/lessons-learned/n8n/` (3 lessons C11)
- Sister workflow: V5 inbox `facebook_chatai_quangcao` (TFqbKnIKTNPgPxBl) — share `fb_post_content` table
- TASK_LOG: line 7973 (audit-pre-code), line ... (KẾT_QUẢ append after commit)
