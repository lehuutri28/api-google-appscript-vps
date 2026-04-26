# ROADMAP-CHATBOT-V3-SPRINT4.md
> C3 CEO-AI — Task C3-CHATBOT-V3-SPRINT4-001 — 2026-04-24
> Model: claude-opus-4-7 (architecture) → worker-sonnet (code)

---

## AUDIT-PRE-CODE (10 bước) — KẾT QUẢ

1. **Scope xác định**: Chatbot V3 Sprint 4 — thêm RAG làm feature đầu tiên. Phạm vi: 1 module mới `chatbot-rag`, 1 endpoint POST `/api/chatbot/rag/query`, KHÔNG sửa chatbot hiện tại.

2. **Chatbot module hiện tại** (`apps/api/src/modules/chatbot/`): 9 files, gồm ChatbotController (external Zalo/Facebook), ChatbotInternalController (nhân viên), ChatbotAiService, ChatbotInternalService, ChatbotIntentRouterService. Tất cả PHẢI giữ nguyên — không touch.

3. **KnowledgeModule** (`apps/api/src/modules/knowledge/`): đã có KnowledgeService (Second Brain, rule-based keyword search), KnowledgeController. Import vào ChatbotModule. KHÔNG có vector search hiện tại.

4. **AI stack đã có sẵn**: ProductSearchAiService dùng Gemini `text-embedding-004` (768 dims) + Qdrant REST API. Script embed-faq-qdrant.ts + embed-products-qdrant.ts. **→ Dùng lại stack này cho RAG, không cài gì mới.**

5. **Env vars đã có**: `GEMINI_API_KEY` + `QDRANT_URL=http://localhost:6333` (production: VPS port 6333). Safe để dùng ngay.

6. **app.module.ts**: ChatbotModule (line 130) + KnowledgeModule (line 140) đã registered. Thêm ChatbotRagModule vào imports list không conflict.

7. **Route prefix analysis**: ChatbotController → `@Controller('chatbot')`, ChatbotInternalController → `@Controller('chatbot/internal')`. Module mới dùng `@Controller('chatbot/rag')` → không overlap.

8. **Qdrant collection plan**: Tạo collection `knowledge_rag` (768 dims, cosine) riêng với `products` và `faq` hiện có. Tenant isolation qua payload filter `tenantId`.

9. **Test KB 10 article**: Tạo script seed 10 bài viết mẫu (SOP + recipe + policy) vào Qdrant collection `knowledge_rag` để test endpoint.

10. **Build rule**: apps/api PASS trước commit. KHÔNG rsync. KHÔNG deploy. KHÔNG break /chatbot/internal/* và /chatbot/zalo + /chatbot/facebook routes.

---

## 4 FEATURES CHATBOT V3 SPRINT 4

### Feature 1: RAG (Retrieval-Augmented Generation) ← LÀM TRƯỚC
**ETA**: 1.5 ngày  
**Stack**: Gemini text-embedding-004 + Qdrant `knowledge_rag` collection  
**Endpoint**: `POST /api/chatbot/rag/query`  
**Input**: `{ query: string, tenantId: string, topK?: number }`  
**Output**: `{ answer: string, sources: [{title, snippet, score}], ragUsed: boolean }`  
**Mô tả**: Embed query → tìm top-K chunks tương đồng trong KB → Claude/Gemini generate answer với context. Đây là backbone của chatbot thông minh.

**Tại sao làm trước**: Dễ verify nhất (test bằng curl), không cần FE, là prerequisite cho 3 feature kia.

---

### Feature 2: FAQ Shortcut (Quick Reply)
**ETA**: 0.5 ngày (sau RAG deploy)  
**Mô tả**: Khi user gõ tin nhắn đầu tiên trong session, bot gợi ý 3-5 câu hỏi phổ biến dựa trên analytics (FAQ hit count cao nhất). User click shortcut thay vì gõ lại.  
**Endpoint**: `GET /api/chatbot/internal/shortcuts?tenantId=&limit=5`  
**Phụ thuộc**: chatbot_faq.hit_count đã có trong DB.

---

### Feature 3: Voice Input (Web Speech API)
**ETA**: 1 ngày (FE + BE)  
**Mô tả**: FE dùng Web Speech API (browser native, không cần SDK) để record → transcript text → gửi vào /chatbot/internal/message như bình thường. BE không cần thay đổi — đây là FE-only feature.  
**Phụ thuộc**: Chỉ cần Chrome/Edge (webkit SpeechRecognition). Firefox cần polyfill.  
**Risk**: HTTPS required cho SpeechRecognition API — VPS phải có SSL (đã có nginx SSL).

---

### Feature 4: Auto-Escalation (Smart Handoff)
**ETA**: 1 ngày  
**Mô tả**: Khi chatbot trả về action='fallback' liên tiếp 3 lần trong 1 session → auto tạo `improvement_request` với type='escalation' + Telegram alert tới manager on-duty. Dùng n8n webhook `/api/webhooks/n8n` đã có.  
**Logic**: Track consecutive fallback count trong session metadata. Threshold: 3 fallbacks liên tiếp.  
**Phụ thuộc**: improvementRequests table đã có. n8n webhook đã có.

---

## TIMELINE SPRINT 4

| Day | Task | Status |
|-----|------|--------|
| Day 1 | AUDIT + Roadmap (file này) + chatbot-rag module | ✅ Done |
| Day 1 | Endpoint /api/chatbot/rag/query + seed 10 articles | ← ĐANG LÀM |
| Day 2 | Test + build verify + FAQ Shortcut |  |
| Day 3 | Voice Input FE | |
| Day 4 | Auto-Escalation + n8n webhook | |

---

## RULE BẤT BIẾN

- Chatbot hiện tại (/chatbot/internal/*, /chatbot/*, Zalo, Facebook) KHÔNG ĐƯỢC BREAK
- Mọi tính năng mới = additive only, không sửa file cũ
- Build PASS trước mọi commit
- Test local với seed data trước khi báo Opus

---

*C3 CEO-AI — 2026-04-24*
