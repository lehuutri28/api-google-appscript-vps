# STATUS — WF-002 Tư Vấn Khoá Học + Spam Filter

**Brief**: C11-WF002-PR-SPAM-FILTER-001 (2026-04-24, Opus → C11, Haiku ≤6k)
**Owner**: C11 N8N AUTOMATION
**Date**: 2026-04-24

---

## 1. WF-002 — Tư vấn khoá học 4 pages

### Status: **DONE design + committed, chờ deploy**

### File
- Path: `claude/pos-system/n8n/workflows/wf-35-fb-tu-van-khoa-hoc-4pages.json`
- ⚠️ **Deviation từ brief**: brief yêu cầu `wf-02-tu-van-khoa-hoc.json` nhưng **slot 02 đã bị chiếm** bởi `wf-02-pos-inventory-sync.json` (file legacy). Slot 03 cũng chiếm (`wf-03-transfer-approval.json`). C11 chọn số `35` (tiếp theo sau `15`) để không rename file active. Convention sequential auto-increment vẫn giữ.
- Branch: `n8n/002-tu-van-khoa-hoc`
- Commit: `02985bd`
- Size: 30 nodes, 29 connections, 0 hardcoded credential

### Progress checklist
- [x] Webhook `/fb-tu-van-khoa-hoc` (parallel V4, zero modification)
- [x] Parse FB event + filter text-only
- [x] **SPAM filter 5-layer integrated** (C11-001 spec)
- [x] Branch: burst bulk (ads <24h) OR AI chat (returning)
- [x] Lookup fb_post_bulk_content theo post_id
- [x] SplitInBatches + Wait + FB Send + Log delivery
- [x] learned_qa cache + chat_keywords rule intent
- [x] Gemini 2.5-flash-lite fallback
- [x] Hot lead escalate → Telegram alert
- [x] Insert ai_closing_log + cancel fb_followup_queue
- [x] Migration `0037_fb_post_bulk_content.sql` (new table)
- [x] Spec `N8N-35-TU-VAN-KHOA-HOC-SPEC.md` (15 sections)
- [x] Commit `02985bd` branch `n8n/002-tu-van-khoa-hoc` + push origin
- [x] JSON validation (parse + connection integrity + no credential leak)
- [ ] **PR merge** — chờ tạo (block gh auth)
- [ ] **Deploy** — chờ Letri 4 page_token (scope OUT brief này) + Opus import CLI

### WIP / Out-of-scope brief này
- **4 FB page_token** — brief nói Letri lấy sau, không block PR
- **Content seed 29 posts vào fb_post_bulk_content** — chờ Letri quyết manual/AI-generate
- **Cross-CEO deps** C3 (prompt refine), C5 (LMS courses endpoint), C7 (knowledge_nodes RAG), C6 (apply migration) — C11-003 request đã forward, pending reply

---

## 2. Spam Filter standalone — `wf-36-spam-filter-pre-webhook.json`

### Status: **DONE design**

### Design rationale
Brief yêu cầu `wf-03-spam-filter.json` nhưng slot 03 đã chiếm. C11 dùng `wf-36` sequential. File là **standalone spam filter workflow** có thể hook trước mọi webhook FB/Zalo qua HTTP call chain.

### Architecture

```
External webhook (FB/Zalo) → POST /spam-check
  ↓
Parse { message, sender_id }
  ↓
LAYER 1-5: Regex filter (từ C11-001 spec)
  ├── Length < 2 → SPAM
  ├── No Vietnamese + common VN words → check 3-5
  ├── Vowel ratio bất thường → SPAM
  ├── 5+ consonant clusters → SPAM
  ├── Only digits/symbols → SPAM
  └── Short non-VN non-whitelist → SPAM
  ↓
IF isSpam → respond { spam: true, reason, score: 0 }
           → INSERT spam_log (optional)
           → STOP
  ↓ (not spam)
LAYER 6: OpenAI Moderation API fallback
  (khi regex không chắc — edge case borderline)
  ↓
Parse moderation → { flagged, categories, score }
  ↓
Merge result → respond {
  spam: bool,
  reason: string,
  confidence: 0-100,
  moderation_flagged: bool,
  categories: [...]
}
```

### Node list (~10 nodes)
1. `Webhook /spam-check` (POST)
2. `Respond 200 immediate` (async pattern)
3. `Parse input` (message, sender_id)
4. `Regex 5-layer filter` (Code JS từ SPAM-FILTER-FB-V4)
5. `IF isSpam=true` → short-circuit
6. `HTTP OpenAI Moderation` (POST /v1/moderations)
7. `Parse moderation response`
8. `Merge final verdict`
9. `Respond spam result JSON`
10. `(Optional) Log spam_log` Postgres

### Cost
- Regex layer: 0 cost (local JS)
- OpenAI Moderation API: **FREE** (moderation endpoint không tính tiền)
- Total: **$0/month**

### Integration pattern (hook từ flow khác)
```
Bất kỳ flow FB/Zalo nào:
  Webhook → HTTP POST https://hocmoquan.com/webhook/spam-check
           → IF spam: true → drop message, stop flow
           → ELSE continue to AI processing
```

WF-002 hiện đã integrate SPAM logic inline (Node `SPAM_Filter`). WF-36 này là **reusable alternative** cho flows khác không inline.

---

## 3. Test plan

### WF-002 (9 samples, thiết kế trong spec)
Execute qua n8n UI Test Workflow sau khi import (inactive):
- 3 spam messages → SPAM_Filter block, no FB send
- 3 light (giá, chào, khóa học HCM?) → rule template reply
- 3 hot lead (đặt cọc, số tài khoản, khi nào mua) → Gemini → Telegram escalate

### WF-36 spam filter (4 samples)
- Test 1: `vpnmz bnhr0 su4` → regex LAYER 4 block (consonant clusters)
- Test 2: `chào shop giá bao nhiêu?` → pass regex + moderation clean → spam=false
- Test 3: `xxxxxxxxx` → regex LAYER 3 block (ratio)
- Test 4: `f*** you shop` (borderline) → regex pass, moderation flag=true → spam=true

**Execute actual**: chờ Letri approve import vào n8n production (inactive) để test UI, hoặc local n8n dev instance.

---

## 4. Cost summary

| Flow | AI calls/month | Cost |
|---|---|---|
| WF-002 (after SPAM + cache + flash-lite + caching) | 9,639 | **$0.48** |
| WF-36 spam filter | 0 (regex) + N (moderation free) | **$0** |
| **Total** | ~10k AI calls | **$0.48/month** |

Savings vs baseline (Pro, no filter): **98% cost reduction**.

---

## 5. Blocks

| # | Block | Owner | Impact |
|---|---|---|---|
| 1 | PR create — gh CLI chưa auth | Letri run `gh auth login` hoặc click URL manual | BLOCK PR merge |
| 2 | 4 FB page_token qua file | Letri | BLOCK deploy WF-002 (scope OUT brief này) |
| 3 | Apply migration 0037 trên n8n DB | C6 PLATFORM (qua Opus) | BLOCK deploy WF-002 |
| 4 | Seed content 29 posts vào fb_post_bulk_content | Letri quyết manual/AI | BLOCK bulk branch effectiveness |
| 5 | C3 Gemini prompt refine, C5 courses endpoint, C7 RAG | Cross-CEO (qua Opus forward) | Optional, có thể degrade phase 1 |

---

## 6. Next actions

1. C11 tạo `wf-36-spam-filter-pre-webhook.json` + commit branch cùng
2. C11 push branch + report PR URL (hoặc auto tạo nếu gh auth)
3. Append TASK_LOG `[C11-WF002-PR-SPAM-FILTER-001 KẾT_QUẢ]`
4. Chờ Opus forward Letri approve:
   - PR merge
   - Token + content seed
   - Deploy production

---

*C11 N8N AUTOMATION — Haiku 4.5 budget ≤6k — ETA 1-1.5h*
