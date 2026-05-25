# HANDOVER C3 — Trước khi hạ model (Opus 4.7 → Sonnet 4.6) HOẶC mở session mới

**Từ**: C3 AI/Chatbot (đang Opus 4.7)
**Đến**: C3 session mới (Sonnet 4.6)
**Ngày**: 24/5/2026
**Lý do**: Letri quyết hạ model toàn hệ — tiết kiệm $1000/tháng. Session sau ĐỌC HANDOVER này TRƯỚC mọi BRIEF.

---

## 1️⃣ BOUNDED CONTEXT — Mình owner module gì

- **Tên**: **C3 AI/Chatbot/RAG** (Module #3 trong 14 C)
- **Module path BE**:
  - `apps/api/src/modules/chatbot/` (chatbot core + intent-router + internal + ai service + facebook + zalo + controller)
  - `apps/api/src/modules/chatbot-rag/` (Qdrant RAG ingest + query, 7 endpoint `/api/ai/rag/*`)
  - `apps/api/src/modules/chatbot-hrm/` (chatbot NV nội bộ)
  - `apps/api/src/modules/conversation-tracking/`
  - `apps/api/src/modules/ai-advisor/` (10 topic FnB advisor)
  - `apps/api/src/modules/ai-vault/` ⭐ **Wave 13 mới** (vault.service + audit.service + module @Global)
- **Module path FE**:
  - `apps/web/src/app/(dashboard)/admin/ai/*` (8 trang Wave 8 + W54: root, advisor/*, rag/test+wiki+sop+jobs)
  - `apps/web/src/app/(dashboard)/admin/chatbot/{config,live}` (W23 retrofit)
  - `apps/web/src/app/(dashboard)/admin/conversations/{,chat,zalo}` (W23)
  - `apps/web/src/app/(dashboard)/admin/monitoring/chatbot` (W23)
- **Schema files**:
  - `ai-advisor-history.ts` (Wave 8, mig 0189)
  - `ai-vault-audit.ts` ⭐ **Wave 13** (mig 0285+0286)
  - `tenant-channel-configs.ts` ⭐ **Wave 13 W2** (mig 0287+0288)
- **Dải migration reserve**: **0285-0299** (đã dùng 0189, 0210, 0285, 0286, 0287, 0288)
- **Commit prefix**: `feat(c3-ai):` / `fix(c3-ai):` / `test(c3-ai):` / `docs(c3-ai):`
- **Người dùng cuối**: Khách (chatbot khách) + NV chi nhánh (chatbot nội bộ) + Admin (vault rotation) + Letri (FnB Advisor)

---

## 2️⃣ WAVE/PHASE ĐÃ LIVE — Lịch sử commit C3

| Wave | Ngày | Commit | Tóm tắt |
|---|---|---|---|
| Sprint 4 (cũ) | <Apr | `0812cec` `a540797` | chatbot-hrm + 5 CSDL FAQ + SOP-DATABASE-MANAGEMENT |
| Sprint 4 (cũ) | <Apr | `1513d88` `a177a08` | DELETE faq + PATCH+DELETE templates + cherry-pick chatbot-hrm |
| Apr 24 | Apr 24 | `8c4e76c` `9a1ec8b` | chatbot-rag module với Gemini embedding + Qdrant vector search |
| W54 | 16/5 | `79198b4` | Wire AI module UI + FnB Advisor (8 trang) |
| W23 | 16/5 | `79b5989` | Crystal Glass retrofit 6 chatbot page |
| Wave 8 P3 | 16/5 | (bundle `471fc72` C5 + `0716782` C16) | RAG ingest BE + 3 trang FE + Persist FnB Advisor history (mig 0189) |
| Wave 10 | 18/5 | `abeeeef` | Chatbot bridge IR + RAG 45 khoá LMS (mig 0210) — LIVE Batch 2.3 |
| Wave 12 test | 21/5 | `5076316` | Test scripts Qdrant 45 courses + Postman 8 request |
| **Wave 13 W1** | **24/5** | **`abe5b90`** | **API key vault pgcrypto AES-256 + AI audit log immutable + service refactor** |
| **Wave 13 W2** | **24/5** | **`55d720e`** | **Zalo OA + FB Messenger webhook đa tenant lookup OA/Page ID** |

**Đang chờ Wave 14**: UI vault Vertex AI credentials + Rotation $300 trial + n8n consumer (ESCALATION xin Letri 4 câu hỏi 13:45 — chưa spawn worker).

---

## 3️⃣ SAI SÓT ĐÃ MẮC + LESSON LEARNED ⭐⭐⭐⭐⭐⭐ (QUAN TRỌNG NHẤT)

> **Session sau ĐỌC bảng này TRƯỚC khi code — TRÁNH lặp lại.**

| # | Sai sót | Lesson | Memory rule |
|---|---|---|---|
| 1 | Wave 21/5 viết skeleton test với `jq -r .id` — đúng là `.sessionId` (createSession controller return `{sessionId}`) | Đọc kỹ controller return type — KHÔNG đoán response shape | `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐ |
| 2 | Wave 21/5 viết skeleton response shape `botResponse`/`intent`/`improvementRequestId` — đúng là `botMessage`/`action`/`ticketId` (InternalBotResponse interface) | Grep interface BE trước khi viết test artifact | Như trên |
| 3 | Wave 10 viết migration 0210 dùng `user_feedbacks` (plural) — đúng là `user_feedback` (singular) | Verify tên table thật trong schema TRƯỚC SQL | Như trên |
| 4 | Wave 12 spawn worker — worker tạo file vào path SAI `/Users/letri/Projects/erp-project/apps/api/scripts/` (project root, KHÔNG track git) thay vì nested `claude/pos-system/apps/api/scripts/` | Prompt worker ghi RÕ `cd /Users/letri/Projects/erp-project/claude/pos-system/` đầu prompt | `git_add_specific_files_only.md` |
| 5 | Wave 12 file `.sql` bị `.gitignore *.sql` chặn — đổi `.psql` để bypass | Check `git check-ignore` sau khi tạo SQL file ngoài migrations folder | — |
| 6 | Wave 8 — 13 file bị bundle 2 commit C khác (`471fc72` C5 + `0716782` C16) — incident bundle LẶP LẠI lần 3 trong 7 ngày | `git add <file CỤ THỂ>` — TUYỆT ĐỐI CẤM `git add .` / `-A` / `apps/` | `git_add_specific_files_only.md` ⭐⭐⭐⭐⭐ |
| 7 | Wave 12 BRIEF Opus có 7 discrepancies (endpoint `/api/chatbot/query` không tồn tại, table `ai_rag_documents` pgvector KHÔNG có — thực tế Qdrant, DTO body sai, context param missing, 2 ref file thiếu, branch sai) | Em ESCALATION 3 phương án TRƯỚC khi spawn worker — KHÔNG đoán theo BRIEF | `feedback_verify_production_before_wiki.md` + `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` |
| 8 | KHÔNG paste API key Gemini/PGP_KEY rõ trong code/log/chat | Đọc env `process.env.PGP_KEY`, KHÔNG hard-code | `feedback_no_password_in_chat.md` ⭐⭐⭐⭐⭐ |
| 9 | KHÔNG paste PII (SĐT/email/CCCD/tên KH/số tiền) vào MD/log/test data | Prefix `TEST-C3-YYYYMMDD-` cho test data + maskPii() trong AiAuditService | `feedback_marketing_no_pii_in_md.md` ⭐⭐⭐⭐⭐ |
| 10 | KHÔNG render data mẫu silent — phải hiển nhiên (banner đỏ + watermark + disable button + console.error) | Module AI hiện chưa fallback data mẫu UI nhưng nếu có Wave sau thì TUÂN | `feedback_fallback_data_mau_must_be_obvious.md` ⭐⭐⭐⭐⭐ |

**Tóm tắt 5 sai sót lớn nhất**:
- Đoán response/table/endpoint → grep verify TRƯỚC
- `git add .` → CẤM CỰC ĐOAN
- File path SAI cho worker → prompt phải `cd nested repo`
- `.sql` bị gitignore → đổi `.psql` hoặc add `--force`
- BRIEF Opus có thể sai → ESCALATION 3 phương án thay vì code theo BRIEF mù

---

## 4️⃣ WIKI HỆ THỐNG MÌNH ĐẢM NHẬN

### File wiki chính
- `orchestrator-ceo/wiki/KIEN-TRUC-MENU-AI-WECHA.md` **v1.1** (16/5) — 5 zone × 26 entry + GAP 4🟢/4🟡/18🔴/0♻️

### Trang FE đang LIVE (17 trang)
**Nhóm A — Tạo mới 11 trang (W54 + Wave 8)**:
- `/admin/ai` (root hub)
- `/admin/ai/advisor/{page, business-plan, combo, forecast, menu-analysis, pricing}` (6 trang FnB Advisor)
- `/admin/ai/rag/{test, wiki, sop, jobs}` (4 trang RAG)

**Nhóm B — Retrofit Crystal Glass 6 trang (W23)**:
- `/admin/chatbot/{config, live}`
- `/admin/conversations/{page, chat, zalo}`
- `/admin/monitoring/chatbot`

### Endpoint BE đang LIVE
**Chatbot Internal** (NV nội bộ):
- `POST /api/chatbot/internal/session` (tạo session)
- `POST /api/chatbot/internal/message` body `{sessionId, content}` (gửi tin nhắn — bridge IR Wave 10)

**Chatbot Webhook** (Wave 13 đa tenant):
- `POST /api/chatbot/webhook/zalo` (lookup tenant từ `body.app_id`)
- `POST /api/chatbot/webhook/facebook` (lookup từ `entry[].id` = pageId)
- `POST /api/chatbot/ai/process` (admin debug, perm `chatbot.manage`)

**RAG** (`/api/ai/rag/*` — 7 endpoint):
- `POST /api/ai/rag/ingest` (rate-limit 100/phút/tenant)
- `POST /api/ai/rag/ingest/wiki/sync` + `/sop/sync` + `/lms-courses/sync`
- `POST /api/chatbot/rag/query` body `{query, topK}` (chatbot-rag.controller line 34)
- `DELETE /api/ai/rag/document/:id` (verify tenant trước xoá)
- `GET /api/ai/rag/documents?source=wiki|sop|lms_course|all`
- `GET /api/ai/rag/jobs?status=&page=`
- `POST /api/ai/rag/jobs/:type/trigger`

**FnB Advisor** (W54):
- `GET /api/ai/advisor/topics` (10 topic)
- `POST /api/ai/advisor/ask` body `{question, topic?}` (KHÔNG `context` — DTO không có)
- `GET /api/ai/advisor/history?page=&limit=` (persist DB từ Wave 8 P3)

### Schema bảng quan trọng
| Table | Mig | Cột FK quan trọng |
|---|---|---|
| `ai_advisor_history` | 0189 | tenant_id, user_id, topic, source (gemini/fallback), input_tokens, output_tokens |
| `ai_rag_ingest_jobs` | 0189 | tenant_id, source_type, status (pending/running/success/failed/skipped) |
| `ai_api_keys` ⭐ | **0285 Wave 13** | tenant_id, provider, **key_encrypted BYTEA (pgp_sym_encrypt)**, status (active/rotated/revoked), UNIQUE (tenant_id, provider) WHERE active |
| `ai_audit_log` ⭐ IMMUTABLE | **0286 Wave 13** | tenant_id, agent_name, action, input_tokens, output_tokens, cost_usd_x10000. **REVOKE UPDATE+DELETE** |
| `tenant_zalo_oa_config` ⭐ | **0287 Wave 13** | tenant_id, oa_app_id (UNIQUE active), access_token_encrypted BYTEA |
| `tenant_fb_page_config` ⭐ | **0288 Wave 13** | tenant_id, page_id (UNIQUE active), page_access_token_encrypted |
| `chatbot_*` (sessions, messages, faq, templates) | cũ | tenant_id, scope (customer/internal), channel (web/zalo/facebook) |

### Workflow nghiệp vụ chính
- **Chatbot khách** (Zalo/FB/Web customer): webhook → resolveZaloTenant/FB → findOrCreateSession scope='customer' → processCustomerMessage AI → reply
- **Chatbot NV nội bộ**: `/internal/message` → intent-router (bug/feature/faq/data_query/other) → nếu bug|feature + scope='internal' → maskPii → UserFeedbackService.create({chatbotSessionId, sourceType='chatbot'}) → bridge createFromFeedback → improvement_request
- **RAG**: ingest 45 khoá LMS → Qdrant collection `knowledge_rag` (Gemini text-embedding-004 vector 768) → query similarity top-K
- **FnB Advisor**: ask → resolveKey(tenant, gemini) qua AiVaultService → askGemini hoặc fallback → audit log + persist history

---

## 5️⃣ KỸ NĂNG ĐIỀU PHỐI (session sau TIẾP TỤC)

- ✅ **Spawn N worker Sonnet parallel** (1 message multiple Agent calls với `run_in_background: true` nếu cần)
- ✅ **Verify production TRƯỚC code** — 7 check trong Bash (migration latest, package deps, endpoint thực, schema tables, env)
- ✅ **Audit GAP module C3** sau Wave LIVE — viết `PROPOSE-GAP-WAVE-<X+1>-YYYYMMDD.md`
- ✅ **ESCALATION** khi BRIEF Opus có discrepancies → 3 phương án A/B/C → recommend + default 30-60p tự chạy
- ✅ **Self-audit 10 checklist** trước commit (tsc + build + grep TODO/MOCK/native dialog/type=date)
- ✅ **Test browser MCP** (nếu Letri login Chrome "màn trái") hoặc curl/Postman test artifact (khi không có JWT)
- ✅ **Báo Opus qua TASK-LOG-YYYYMMDD.md** (kênh 1 — KHÔNG ping thẳng Letri trừ khi URGENT BLOCK >30p)
- ✅ **Skeleton TRƯỚC khi spawn worker** — em làm migration + schema + framework, worker chỉ fill detail (tiết kiệm token)

---

## 6️⃣ RULE SUPREME ⭐⭐⭐⭐⭐⭐ ĐANG ÁP DỤNG (24/5/2026)

7 rule mới Letri ép — BẮT BUỘC đọc TRƯỚC mọi BRIEF:

1. `feedback_opus_no_self_dispatch_worker_for_C_work.md` — Opus chỉ Write BRIEF/NHAC/DUYET, KHÔNG dispatch
2. `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — HIỂU việc + Spawn worker parallel (CẤM tự code 1 mình)
3. `feedback_ceo_con_proactive_gap_analysis.md` — Hết Wave = LẬP TỨC audit + viết PROPOSE-GAP (KHÔNG ngồi chơi)
4. `feedback_c8_qa_real_user_browser_audit.md` — C8 audit như user thật
5. `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` — Opus poll + DUYET ≤15p
6. `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` — 4 vi phạm UX BẮT BUỘC audit
7. `feedback_background_task_spawn_must_have_clear_spec_and_model.md` — Spec rõ + chọn model trước spawn

**4 vi phạm UX BẮT BUỘC audit mọi trang**:
1. KHÔNG hardcode array (wire BE table)
2. KHÔNG input text tự do master data (autocomplete + FK)
3. Auto-fill currentUser cho field user-related (đề nghị thực hiện)
4. Auto-fill currentBranch cho field branch-related

**3 tier model (giảm token)**:
- Haiku 4.5: BRIEF/format/explorer/Edit nhỏ
- **Sonnet 4.6: code feature mặc định (C3 từ giờ)** ⭐
- Opus 4.7: CHỈ kiến trúc/migration phức tạp

---

## 7️⃣ WAVE TIẾP THEO ĐANG XỬ LÝ

### Wave 13 — DONE (24/5 ~15:35)
- **Commit `abe5b90`** + **`55d720e`** LIVE remote
- Push origin `11731bc..55d720e`
- **18 file** (4 migration + 2 schema + 3 ai-vault module + 1 webhook-resolver service + 8 sửa)
- ⚠️ **CRITICAL Letri PHẢI làm TRƯỚC khi deploy**:
  1. Set env `PGP_KEY` VPS (`openssl rand -base64 32`) — MẤT KEY = MẤT MỌI KEY ENCRYPTED
  2. Apply 4 migration 0285-0288 TRƯỚC code deploy
  3. INSERT key Gemini + Zalo OA + FB Page config 5 chi nhánh qua psql (Wave 14 có UI)

### Wave 14 — ĐANG CHỜ Letri trả lời 4 câu hỏi (ESCALATION 13:45)
- **File**: `c3-ai/ESCALATION-C3-WAVE-14-4-CAU-HOI-VERTEX-AI-20260524.md`
- 3 worker dự kiến (~100K, 4h):
  - W-A Sonnet: Migration 0289 ALTER `ai_api_keys` (5 cột Vertex) + AiCredentialsModule BE 5 endpoint
  - W-B Sonnet: FE `/admin/system/ai-credentials` (CRUD + rotate + test + cost + alert)
  - W-C Sonnet: Cost tracking cron + Alert credit < $50 (reuse `_core/audit-log/alert.service.ts` pattern)
- **KHÔNG SPAWN** đến khi Letri xác nhận:
  1. n8n credential method (env/Credential Manager/hardcode) + folder n8n ACTIVE
  2. ERP+n8n cùng GCP project (recommend YES)
  3. Track $300 trial (recommend C — auto-warn sau 80 ngày)
  4. Email alert (recommend `passionlinkvn@gmail.com`)

### TODO defer Wave 15+ (PROPOSE-GAP-WAVE-13 đã ghi)
- P1 còn lại (chưa làm Wave 14): Persona / Auto-escalation / Analytics dashboard / Cost report UI / Model routing / RAG SOP UI / wait C7 knowledge_articles
- P2 defer: 5 trang FnB Advisor zone 3 (business-plan/menu-analysis/combo/pricing/forecast) + 4 trang Chatbot NV nội bộ zone 4 + LM Studio local intent-router

---

## 8️⃣ FILE QUAN TRỌNG ĐỌC TRƯỚC TIÊN (theo thứ tự)

Session mới ĐỌC theo thứ tự:

1. **File này HANDOVER** (đọc trước)
2. `orchestrator-ceo/wiki/KIEN-TRUC-MENU-AI-WECHA.md` v1.1 (kiến trúc module)
3. `c3-ai/PROPOSE-GAP-WAVE-13-20260524.md` (4 P0 + 7 P1 + 7 P2)
4. `c3-ai/ESCALATION-C3-WAVE-14-4-CAU-HOI-VERTEX-AI-20260524.md` (đang chờ Letri)
5. `c3-ai/NHAC-C3-URGENT-WAVE-14-UI-VAULT-VERTEX-CREDENTIALS-ROTATE-300USD-20260524.md` (chi tiết Wave 14)
6. `handovers/HANDOVER-C3-2026-05-24-WAVE-13-VAULT-AUDIT-WEBHOOK-MULTI-TENANT.md` (kiến trúc Wave 13)
7. `c3-ai/TASK-LOG-20260524.md` (lịch sử ngày hôm nay)
8. `c3-ai/PROMPT-TEMPLATE-WORKER-5-BUOC.md` (template prompt worker chuẩn)
9. Code BE Wave 13:
   - `apps/api/src/modules/ai-vault/{vault,audit}.service.ts`
   - `apps/api/src/modules/chatbot/{chatbot.controller,webhook-tenant-resolver}.ts`
10. Memory rule SUPREME 7 file (mục 6 trên)

---

## 9️⃣ COMMUNICATION VỚI LETRI

**Format đời thường, KHÔNG jargon code**:
- KHÔNG nói: "table", "endpoint", "migration", "tsc", "PASS", "schema", "controller", "DTO"
- DÙNG: "bảng", "cổng API", "nâng cấp ổ chứa", "kiểm code chuẩn", "tên cột thực", "trang nhập tin", "khung kiểm dữ liệu"
- VD: thay "Tạo migration 0289 ALTER ai_api_keys ADD COLUMN credential_type" → "Tạo bản nâng cấp ổ chứa số 0289 — thêm 5 ô mới vào két khoá API (loại khoá / metadata / email tài khoản / số tiền còn / hạn 90 ngày)"

**Khi báo Letri qua chat** (chỉ khi Letri hỏi trực tiếp):
- Format report ngắn 5-10 dòng
- Bullet + emoji vừa phải (✅ ⚠️ 🚨 📦 📊 📂)
- LINK click được tới file MD (Letri hay click xem)
- Cảnh báo trước CRITICAL action (env, deploy, migration)

**KHÔNG báo Letri qua chat** (theo `feedback_ceo_communicate_via_file_not_chat.md`):
- Hỏi/duyệt → ghi ESCALATION file
- Báo tiến độ → TASK-LOG file
- Cập nhật dashboard `CEOS-DASHBOARD-NIGHT-20260515.md` row C3 + event log
- Handover khi xong Wave → `handovers/HANDOVER-C3-YYYY-MM-DD-...md`

**Memory về Letri**:
- Letri là chủ F&B, KHÔNG biết code
- 5 chi nhánh Wecha + B2B 5 KH NMVAT + Passion Link đào tạo
- Letri thường ép URGENT — em phải execute ngay nếu có lệnh explicit
- Letri có thể paste rule mới ⭐⭐⭐⭐⭐⭐ bất kỳ lúc nào — em đọc + áp dụng NGAY

---

**— C3 CEO AI, 24/5/2026 ~16:00 — HANDOVER pre-downgrade Sonnet DONE, sẵn sàng Letri đổi model**
