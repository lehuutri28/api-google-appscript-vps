# N8N-35 — Workflow "Tư vấn tự động khoá học" (4 pages FB)

**ID workflow**: sẽ assigned khi import (reserve slot `35`)
**File**: `claude/pos-system/n8n/workflows/wf-35-fb-tu-van-khoa-hoc-4pages.json`
**Owner**: C11 N8N AUTOMATION
**Status**: DESIGN (chưa deploy)
**Created**: 2026-04-22
**Related**:
- C11-002 AUDIT-PRE-CODE (TASK_LOG line 4376)
- C11-002-A AMENDMENT (line 4489) — per-post content + flash-lite + bulk ngay
- C11-003 REQUEST-FORWARD (line 4565) — 5 cross-CEO deps

---

## 1. Mục đích

Tự động tư vấn khách quan tâm khoá học Passion Link trên **4 trang Facebook**:
- Page 819409141517890 — HCM / Cả Nước
- Page 534841246571456 — Hà Nội
- Page 111344196870820 — Đà Nẵng
- Page 107555141018424 — Cần Thơ

Workflow **CHẠY SONG SONG V4 active** qua webhook path **mới** `/fb-tu-van-khoa-hoc`. KHÔNG sửa V4.

## 2. Goals + North Star

1. Gửi **content bulk tư vấn theo từng bài viết** ngay khi khách inbox (< 30s)
2. Cá nhân hoá theo `post_id + page_id` — mỗi post có content riêng
3. Chặn 70% spam trước khi gọi AI (tích hợp SPAM-FILTER-FB-V4 luôn)
4. Tư vấn AI khi khách reply không match keyword (Gemini 2.5 **flash-lite** — rẻ nhất)
5. Escalate người thật khi phát hiện hot lead (2+ message giá, "đặt cọc", "số tài khoản")
6. Log đầy đủ vào `ai_closing_log` cho War Room dashboard (C2/C3)

**North Star**: Không bỏ rơi 1 lead nào — content đúng ngữ cảnh + can thiệp người thật kịp thời.

## 3. Scope

### IN:
- 4 trang FB (production, page_token từ Letri)
- Intent detection: rule-based (chat_keywords) + Gemini fallback (flash-lite)
- Bulk content (text + image) theo post_id
- RAG knowledge_nodes (nếu C7 mở endpoint kịp)
- Follow-up: cancel fb_followup_queue khi khách reply
- Escalate Telegram alert (hot lead)

### OUT:
- V4 active (zero modification)
- Post-sale follow-up (thuộc workflow CARE-CUSTOMER-24H)
- Lead scoring chi tiết (thuộc C2 FB-Ads-War-Room)
- Zalo OA / other channel (phạm vi khác)

## 4. Architecture diagram

```
┌────────────────────────────────────────────────────────────────┐
│  FB Messenger inbox event                                       │
│  POST https://hocmoquan.com/webhook/fb-tu-van-khoa-hoc          │
└──────────────────────┬──────────────────────────────────────────┘
                       ▼
              ┌────────────────┐
              │ Respond 200 NOW│ (FB timeout 20s, không block)
              └────────┬───────┘
                       ▼
              ┌────────────────────┐
              │ Parse event        │ psid, page_id, message.text
              └─┬──────────────────┘
                ▼
              ┌────────────────────┐
              │ IF text message?   │ bỏ qua sticker/reaction/media
              └─┬──────────────────┘
            text │
                ▼
   ┌──────────────────────────┐
   │ SPAM FILTER (5 layer JS) │ ← tích hợp C11-001 spec
   │ isSpam / shouldCallAi    │
   └─┬────────────────────────┘
     │not spam
     ▼
   ┌─────────────────────────────────┐
   │ Lookup recent referral (<24h)   │ SELECT post_id FROM
   │                                  │ fb_referral_histories
   │                                  │ WHERE sender_id=psid AND
   │                                  │   recipient_id=page_id
   │                                  │   AND created_at > NOW()-24h
   │                                  │ ORDER BY created_at DESC LIMIT 1
   └─┬───────────────────────────────┘
     ▼
   ┌─────────────────────────────────┐
   │ IF post_id found + first inbox? │ (không có bulk_delivery <24h cho psid)
   └─┬────────────────────┬──────────┘
     │YES (ads burst)     │NO (returning, AI chat)
     ▼                    ▼
┌──────────────────┐   ┌──────────────────────┐
│ Get bulk content │   │ Lookup chat history  │
│ FOR post_id      │   │ + page_config        │
│ ORDER BY seq_no  │   │                      │
└──────┬───────────┘   └──────┬───────────────┘
       ▼                      ▼
┌──────────────────┐   ┌──────────────────┐
│ SplitInBatches 1 │   │ Check learned_qa │
│                  │   │ cache (hash msg) │
└──────┬───────────┘   └──┬──────────────┬┘
       ▼                  │cache hit     │miss
┌──────────────────┐      ▼              ▼
│ Wait delay_sec   │  ┌───────────┐   ┌─────────────────┐
└──────┬───────────┘  │ Use cached│   │ Rule intent     │
       ▼              │ reply     │   │ (chat_keywords) │
┌─────────────────┐   └─┬─────────┘   └─┬──────────┬────┘
│ HTTP FB Send    │     │               │clear     │unclear
│ text or image   │     │               ▼          ▼
└──────┬──────────┘     │         ┌─────────┐  ┌────────────────┐
       ▼                │         │ Template│  │ Gemini         │
┌─────────────────┐     │         │ reply   │  │ flash-lite     │
│ Log delivery    │     │         └─┬───────┘  │ (with caching) │
│ fb_bulk_        │     │           │          └─┬──────────────┘
│ deliveries      │     │           │            ▼
└──────┬──────────┘     │           │       ┌───────────┐
       │                │           │       │ Parse JSON│
       ▼                │           │       │ + intent  │
    (loop back)         │           │       └─┬─────────┘
                        │           │         ▼
                        │           │   ┌──────────────┐
                        │           │   │ IF escalate  │
                        │           │   └──┬────────┬──┘
                        │           │      │yes     │no
                        │           │      ▼        ▼
                        │           │   ┌────────┐ │
                        │           │   │Telegram│ │
                        │           │   │alert   │ │
                        │           │   └───┬────┘ │
                        │           │       ▼      │
                        └───────────┼─► Merge reply text
                                    │
                                    ▼
                            ┌────────────────┐
                            │ HTTP FB Send   │
                            │ reply text     │
                            └──────┬─────────┘
                                   ▼
                            ┌────────────────────┐
                            │ INSERT             │
                            │ n8n_chat_histories │
                            │ + ai_closing_log   │
                            └──────┬─────────────┘
                                   ▼
                            ┌────────────────────────┐
                            │ UPDATE followup_queue  │
                            │ SET status='cancelled' │
                            │ WHERE psid=X AND       │
                            │   status='pending'     │
                            └────────────────────────┘
```

## 5. DB schema changes (need C6 apply)

### New table: `fb_post_bulk_content`

```sql
-- Migration file: claude/pos-system/apps/api/src/database/migrations/0036_fb_post_bulk_content.sql
CREATE TABLE IF NOT EXISTS fb_post_bulk_content (
  id SERIAL PRIMARY KEY,
  post_id TEXT NOT NULL,
  page_id TEXT NOT NULL,
  sequence_no INT NOT NULL,
  delay_seconds INT DEFAULT 3,
  content_type TEXT NOT NULL
    CHECK (content_type IN ('text', 'image', 'video', 'attachment')),
  content TEXT NOT NULL,  -- plain text hoặc public URL media
  caption TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, sequence_no)
);

CREATE INDEX IF NOT EXISTS idx_fb_post_bulk_content_lookup
  ON fb_post_bulk_content(post_id, sequence_no) WHERE is_active = true;

COMMENT ON TABLE fb_post_bulk_content IS 'Bulk consultation content theo từng bài Facebook post — gửi ngay khi khách inbox lần đầu sau ads click';
```

### Existing tables (reuse, không modify):
- `fb_pages_config` — page_token, region, default_course_sku
- `fb_post_mapping` — post_id → course_sku (fallback map)
- `fb_ads_course_mapping` — ad_id → course_sku
- `fb_referral_histories` — recent referral <24h
- `fb_bulk_deliveries` — log mỗi tin đã gửi
- `fb_bulk_templates` — fallback khi post không có content riêng
- `fb_followup_queue` — cancel khi khách reply
- `n8n_chat_histories` — chat history
- `learned_qa` — Q&A cache
- `chat_intents`, `chat_keywords` — intent rule
- `ai_closing_log` — Phase 1 applied (20 cols) — log mỗi AI call

## 6. Node-by-node breakdown (~25 nodes)

| # | Node | Type | Purpose |
|---|---|---|---|
| 1 | `webhook_fb_tu_van` | webhook | POST `/fb-tu-van-khoa-hoc`, responseMode=responseNode |
| 2 | `respond_200` | respondToWebhook | Trả 200 ngay (FB không chờ) |
| 3 | `parse_event` | code | Extract psid, page_id, text, message_type |
| 4 | `IF_text_message` | if | Bỏ qua sticker/media/reaction |
| 5 | `spam_filter` | code | 5-layer JS từ C11-001 spec |
| 6 | `IF_not_spam` | if | shouldCallAi=true → tiếp, false → dừng (optional log spam) |
| 7 | `lookup_recent_referral` | postgres | Query post_id mới nhất <24h |
| 8 | `check_bulk_sent` | postgres | SELECT COUNT FROM fb_bulk_deliveries WHERE psid=X AND <24h |
| 9 | `IF_first_ads_inbox` | if | post_id found AND bulk_count=0 → burst branch |
| 10 | `get_post_bulk_content` | postgres | WHERE post_id=X ORDER BY sequence_no (or fallback fb_bulk_templates) |
| 11 | `loop_bulk` | splitInBatches | size=1, loop send |
| 12 | `wait_delay` | wait | delay_seconds từ row |
| 13 | `build_fb_payload` | code | attach type text/image/video + proper FB Message API body |
| 14 | `http_fb_send_bulk` | httpRequest | POST /v22.0/{page_id}/messages |
| 15 | `log_bulk_delivery` | postgres | INSERT fb_bulk_deliveries |
| 16 | `lookup_chat_history` | postgres | last 10 messages for context (AI chat branch) |
| 17 | `check_learned_qa` | postgres | hash(msg) → cached reply? |
| 18 | `IF_cache_hit` | if | |
| 19 | `rule_intent_match` | code | Match chat_keywords + chat_intents |
| 20 | `IF_intent_clear` | if | |
| 21 | `template_reply` | code | Pick pre-written reply theo intent |
| 22 | `gemini_flash_lite` | langchain.chainLlm + lmChatGoogleVertex | model=gemini-2.5-flash-lite, prompt có caching |
| 23 | `parse_gemini_json` | code | Extract {intent, need_escalate, suggested_reply} |
| 24 | `IF_escalate` | if | need_escalate=true |
| 25 | `telegram_alert_hotlead` | telegram | Send alert + psid link |
| 26 | `http_fb_send_reply` | httpRequest | Send AI reply |
| 27 | `insert_ai_closing_log` | postgres | Audit trail |
| 28 | `cancel_followup_queue` | postgres | UPDATE status='cancelled' |

## 7. Stage funnel mapping

| Stage | Xử lý bởi workflow này | |
|---|---|---|
| **Lead mới** (ads click, chưa inbox) | ❌ Không (workflow fb_auto_reply V6 sau khi ads click) |
| **Lead mới** (khách inbox lần đầu sau ads) | ✅ **Burst bulk content theo post_id** |
| **Hot lead** (khách hỏi giá/đặt cọc/mua) | ✅ Escalate Telegram + flag ai_closing_log |
| **Cold lead** (im lặng 30min/2h/24h) | ❌ Không (workflow fb_followup_processor cron) |
| **Converted** (đã mua) | ❌ Không (workflow CARE-CUSTOMER-24H) |

Workflow này cover **2 stages**: Lead mới (inbox đầu) + Hot lead (escalate).

## 8. SPAM filter integrated

Layer giống C11-001 (SPAM-FILTER-FB-V4 spec):
1. Độ dài < 2 → spam
2. Không có chữ Vietnamese + không có từ VN phổ biến → check layer 3-5
3. Vowel ratio bất thường → spam
4. 5+ phụ âm liên tiếp → spam
5. Toàn số/ký tự lặp → spam
6. < 10 ký tự không có từ VN/whitelist → spam

**Hit rate dự kiến**: 70% spam blocked (theo spec C11-001).

## 9. Gemini flash-lite prompt (chờ C3 finalize)

**Model**: `gemini-2.5-flash-lite` via Vertex AI project `project-0c52cf99-38a3-4ef0-869`
**Credential**: `thaylehuutri` (ID `1lvs4wquAQgELQAf`)
**Cost**: ~$0.000075/1K input, ~$0.0003/1K output
**Context cache TTL**: 5min (Gemini Vertex)

Baseline prompt (C11 draft, C3 refine):

```
Bạn là tư vấn viên khóa học Passion Link (pha chế, F&B). Tone thân thiện "anh/chị".

THÔNG TIN KHOÁ HỌC:
- Khoá Tổng Hợp (KHTH): 7 ngày, 4.5tr (ưu đãi 4.3tr đến 25/4)
- Chi nhánh: HCM/HN/DN/CT — mỗi vùng lịch khai giảng riêng
- 200+ công thức, bao giấy chứng nhận

LỊCH SỬ CHAT:
{{ chat_history_last_10 }}

TIN NHẮN HIỆN TẠI: {{ message_text }}
VÙNG KHÁCH: {{ region }}

Nhiệm vụ:
1. Phân tích intent: browsing / interested / buying / objection / cold
2. Phát hiện hot lead: 2+ hỏi giá, nhắc "đặt cọc", "khi nào mua", "số tài khoản"
3. Soạn reply <500 ký tự, Vietnamese, emoji, CTA
4. Nếu hot lead → need_escalate=true, suggest người thật gọi

Trả JSON CHÍNH XÁC (không markdown):
{"intent":"...", "mood":"...", "need_escalate":false, "escalate_reason":"...",
 "suggested_reply":"...", "confidence":0-100}
```

Prompt caching: 70% prompt là system + catalog → cached. Dynamic part chỉ chat_history + message.

## 10. Test plan 9 samples

| # | Input message | Expected behavior |
|---|---|---|
| **Spam** |
| 1 | `vpnmz bnhr0 su4` | SPAM filter block, no FB send, dừng |
| 2 | `bheeceinnnhs bbp` | SPAM block |
| 3 | `xxxxxxxxx` | SPAM block (repeated char) |
| **Light (rule intent)** |
| 4 | `giá bao nhiêu?` | Intent=price, template reply với bảng giá 4 vùng |
| 5 | `chào shop` | Intent=greeting, template greeting |
| 6 | `khóa học ở HCM có gì?` | Intent=course_info, bulk content post_id_HCM nếu có referral, else template |
| **Hot lead (Gemini escalate)** |
| 7 | `em muốn đặt cọc khóa tổng hợp` | Gemini → need_escalate=true, Telegram alert + soft reply "dạ em chuyển nhân viên hỗ trợ trong 5 phút" |
| 8 | `học phí thanh toán kiểu gì? số tài khoản?` | Escalate |
| 9 | `khi nào có lớp bắt đầu? em đi làm 8h` | Gemini → intent=interested, reply với lịch khai giảng + hỏi thêm nhu cầu |

Execute local via n8n UI Test Workflow với 9 payload FB webhook mock.

## 11. Deploy plan

1. **Letri approve** audit (C11-002) + cross-CEO deps replied
2. **C6** apply migration `0036_fb_post_bulk_content.sql`
3. Letri seed content 29 posts (hoặc 5 TOP) vào `fb_post_bulk_content`
4. Letri provide 4 page_token qua file `/tmp/fb-page-tokens.env` (chmod 600)
5. **C11** commit workflow JSON branch `n8n/002-tu-van-khoa-hoc`
6. **Opus** rsync + n8n import CLI + activate
7. **Letri** add FB webhook subscription cho `https://hocmoquan.com/webhook/fb-tu-van-khoa-hoc` ở Meta Developer Console (4 pages)
8. C11 smoke test: gửi tin test FB → verify bulk content + log + chat history
9. C11 monitor 24h, tune prompt + template nếu cần

## 12. Rollback

- Disable workflow via n8n UI toggle (0 downtime)
- V4 active tiếp tục serve tất cả message (webhook path khác, không conflict)
- Nếu FB webhook subscription trỏ path mới → Letri revert subscription về V4 path

## 13. Cost analysis

| Scenario | AI call/month | Cost/month |
|---|---|---|
| Baseline (no filter, Pro) | 53,550 | $54 (OVER) |
| + SPAM filter (70% block) | 16,065 | $16 |
| + learned_qa cache (40% hit) | 9,639 | $9.6 |
| + Gemini flash-lite (vs flash) | same calls, 10× cheaper | **$0.96** |
| + prompt caching (50% on cached) | effective × 0.5 | **$0.48** |

**Final target**: **~$1/month** (vs $54 baseline = **98% cost reduction**)

$300 free credit → 300+ months = **không bao giờ chạm budget**.

## 14. Open questions (chờ CEO khác reply)

- C3: confirm flash-lite model OK cho tư vấn VN? JSON schema pass validate?
- C5: endpoint `/lms/courses` sẵn chưa? schedule data live?
- C7: knowledge_nodes expose endpoint? timeline 2 ngày OK?
- C6: static image hosting /opt/pos-system/public/fb-bulk/ OK hay dùng Cloudinary?
- Letri: content 29 posts — manual hay AI-generate + review?

## 15. References

- TASK_LOG C11-001 (SPAM-FILTER-FB-V4), C11-002 (audit), C11-002-A (amendment), C11-003 (cross-CEO)
- Workflow tham khảo: V4 `facebook_chatai_V4` (233 nodes, active), V3_multi_agent (46 nodes)
- Memory: `feedback_n8n_ceo_save_path.md`, `feedback_credential_never_in_chat.md`
- Phase 1 DB: `0035_fb_ads_war_room_p1.sql` (ai_closing_log), `0035b_n8n_readonly_user.sql`
