# 🤖 KIẾN TRÚC MENU — Module AI (Wecha ERP)

**Version**: v1.1 (bump từ v1.0 — Worker 3 audit 16/5 phát hiện lệch ~15%)
**Tác giả**: C3 CEO AI (v1.0) + Worker 3 audit (v1.1 delta)
**Ngày v1.1**: 2026-05-16 00:10
**Mẫu clone**: `KIEN-TRUC-MENU-LMS-WECHA.md` v2.0
**Verified**: Chrome MCP 4 URL (v1.0) + grep filesystem `claude/pos-system/` + sidebar.tsx production
**Audit kèm**: `orchestrator-ceo/ceos/c3-ai/AUDIT-PRODUCTION-AI-20260515.md` + `AUDIT-PRODUCTION-AI-20260516.md` (Worker 3 delta)

---

## 1️⃣ TỔNG QUAN

Module **AI** cung cấp 5 năng lực trí tuệ nhân tạo cho hệ Wecha ERP:

| # | Zone | Mục đích | Số entry | Bound user |
|---|---|---|---|---|
| 1 | CHATBOT V3 KHÁCH | Trò chuyện với khách qua web/Zalo/Messenger | 6 | Khách mua hàng |
| 2 | RAG KIẾN THỨC | Index Wiki/SOP/Recipe để chatbot trả lời chuẩn | 5 | Admin AI |
| 3 | CỐ VẤN F&B (FnB Advisor) | Phân tích menu, đề xuất combo, demand forecast | 5 | Chủ quán + Marketing |
| 4 | CHATBOT NV NỘI BỘ | Bot hỗ trợ nhân viên — shortcut, voice, FAQ | 5 | Nhân viên các quán |
| 5 | AI ADMIN | API key, usage log, cost, model routing | 5 | Admin hệ thống |

**TỔNG**: 5 zone × 26 entry. GAP **4🟢 / 4🟡 / 18🔴 / 0♻️** (chưa tính UX brand gap — xem v1.1 delta mục 4).

**Vai trò trong ERP**: Khu AI thuộc zone **NỘI BỘ** của 4-zone master ERP (VẬN HÀNH / NGHIỆP VỤ / NỘI BỘ / HỆ THỐNG). Sidebar chính chỉ giữ **1 root link** "🤖 Mở hệ AI" → `/admin/ai`. Sidebar phụ dọc 6 zone × 26 entry hiển thị trong `/admin/ai/*`.

**⚠️ v1.1 CẢNH BÁO STATE THỰC TẾ vs TARGET**: mục này MÔ TẢ TARGET. Hiện tại (16/5/2026):
- `/admin/ai/*` folder **HOÀN TOÀN chưa code** (0 page.tsx)
- 5 entry chatbot/conversations **rải rác** trong group Khách & Marketing (sidebar.tsx line 164-168) — KHÔNG nhóm AI riêng
- 1 entry Chatbot Log nằm group Theo dõi line 326
- Sub-layout `/admin/ai` cần build trước khi consolidate 6 page rải rác về 1 hệ thống menu phụ dọc
- 6/6 page hiện có **0 Crystal Glass refs** → cần Phase 1.5 retrofit brand

**Phối hợp 5 CEO khác**:
- **C5 LMS** → C3 cung cấp AI chấm bài tập + tóm tắt khoá học (Phase 3+)
- **C7 Kiến thức** → C7 own data Wiki/SOP/Recipe, C3 RAG index đọc
- **C11 Marketing** → C3 cung cấp CLV / churn / segmentation cho campaign
- **C2 Tích hợp** → C2 own kênh Zalo OA / Messenger webhook, C3 own logic bot (xem mục Ranh giới)
- **C1 Bán hàng** → C3 FnB Advisor đọc data POS/orders để gợi ý combo

---

## 2️⃣ MOCKUP ASCII SUB-LAYOUT

```
┌───────────────────────────────────────────────────────────────────────┐
│  Header dock chính (ERP master)                                        │
├──────────────┬────────────────────────────────────────────────────────┤
│ Sidebar phụ  │  Nội dung trang /admin/ai/<page>                       │
│ DỌC AI 5 zon │                                                         │
│              │                                                         │
│ 🤖 Mở AI     │  Breadcrumb: NỘI BỘ → Hệ AI → <Zone> → <Entry>          │
│ ──────────── │                                                         │
│ 💬 CHATBOT V3│                                                         │
│  • Cấu hình  │  [Crystal Glass card · matcha green + tea gold]        │
│  • Live Chat │                                                         │
│  • Persona   │                                                         │
│  • Hội thoại │                                                         │
│  • Auto-esc  │                                                         │
│  • Analytics │                                                         │
│              │                                                         │
│ 🧠 RAG       │                                                         │
│  • Index Wiki│                                                         │
│  • Index SOP │                                                         │
│  ...         │                                                         │
│              │                                                         │
│ 🤖 CỐ VẤN F&B│                                                         │
│  • Plan kinh │                                                         │
│  • Phân tích │                                                         │
│  • Combo     │                                                         │
│  • Pricing AI│                                                         │
│  • Forecast  │                                                         │
│              │                                                         │
│ 👤 NV Nội bộ │                                                         │
│  • Shortcut  │                                                         │
│  • Voice     │                                                         │
│  • Quick rep │                                                         │
│  • FAQ NV    │                                                         │
│  • Esc HR    │                                                         │
│              │                                                         │
│ ⚙️ AI ADMIN  │                                                         │
│  • API key   │                                                         │
│  • Usage log │                                                         │
│  • Cost      │                                                         │
│  • Model rt  │                                                         │
│  • Audit     │                                                         │
│              │                                                         │
│ ← Quay ERP   │                                                         │
└──────────────┴────────────────────────────────────────────────────────┘
```

**Pattern**: y hệt LMS sub-layout (`isInSubLayout(pathname)` ẩn sidebar chính khi `pathname.startsWith('/admin/ai')`).

---

## 3️⃣ CHI TIẾT 5 ZONE × 26 ENTRY

### Zone 1 — CHATBOT V3 KHÁCH (6 entry) — v1.1 thêm entry 1.7

| # | Tên | Path | Perm | Status | Model AI | Crystal Glass |
|---|---|---|---|---|---|---|
| 1.1 | Cấu hình bot | `/admin/chatbot/config` | `chatbot.manage` | 🟢 page.tsx có (492 dòng) | — (config) | 🟡 chưa apply (Phase 1.5) |
| 1.2 | Live Chat | `/admin/chatbot/live` | `chatbot.chat` | 🟢 page.tsx có (542 dòng) | Claude Haiku 4.5 | 🟡 chưa apply |
| 1.3 | Persona | `/admin/ai/chatbot/persona` | `chatbot.manage` | 🔴 chưa có | — (config) | — |
| 1.4 | Lịch sử hội thoại | `/admin/conversations` + `/admin/conversations/chat` | `customers.view` / `chatbot.view` | 🟢 2 page.tsx có (302+327 dòng) | — | 🟡 chưa apply |
| 1.5 | Auto-escalation | `/admin/ai/chatbot/escalation` | `chatbot.manage` | 🔴 chưa có | Claude Sonnet 4.6 (classify) | — |
| 1.6 | Analytics chatbot | `/admin/ai/chatbot/analytics` | `chatbot.view` | 🟡 có `/admin/monitoring/chatbot` Log (303 dòng) nhưng chưa analytics dashboard | — | 🟡 chưa apply |
| 1.7 | Bảng Nhận Việc (escalation queue) | `/admin/improvement-requests` | `chatbot.manage` | 🟢 sidebar line 59 có entry (⚠️ Worker 1 đang fix BUG redirect /admin) | — | 🟡 chưa apply |

**BE module**: `apps/api/src/modules/chatbot/` (chatbot.controller + chatbot-internal.controller).

**Ranh giới C2**:
- `/admin/conversations/zalo` (Zalo cá nhân — wire sidebar.tsx line 168) thuộc **C3** (xem tin nhắn). C2 own **kênh Zalo OA webhook + auto-reply config** trong wiki Tích hợp.

### Zone 2 — RAG KIẾN THỨC (5 entry)

| # | Tên | Path | Perm | Status | Model AI |
|---|---|---|---|---|---|
| 2.1 | Index Wiki | `/admin/ai/rag/wiki` | `ai.rag.manage` | 🟡 BE có (`chatbot-rag`), UI chưa | Gemini 3.1 Flash (embed) |
| 2.2 | Index SOP | `/admin/ai/rag/sop` | `ai.rag.manage` | 🔴 chưa có | Gemini 3.1 Flash (embed) |
| 2.3 | Index Recipe (đào tạo + sản xuất) | `/admin/ai/rag/recipe` | `ai.rag.manage` | 🔴 chưa có | Gemini 3.1 Flash (embed) |
| 2.4 | Test query | `/admin/ai/rag/test` | `ai.rag.query` | 🟡 BE có `chatbot-rag.controller` endpoint test (chưa wire UI) | Claude Haiku 4.5 |
| 2.5 | Re-embed jobs | `/admin/ai/rag/jobs` | `ai.rag.manage` | 🔴 chưa có | — (BG job) |

**BE module**: `apps/api/src/modules/chatbot-rag/` (chatbot-rag.controller).

**Ranh giới C7 Kiến thức**:
- C7 OWN data Wiki/SOP — C3 RAG **đọc** không **ghi**
- C3 RAG **read-only** truy cập Wiki/SOP/Recipe → embed → index pinecone/qdrant

### Zone 3 — CỐ VẤN F&B (FnB Advisor) (5 entry) — toàn bộ 🔴

| # | Tên | Path | Perm | Status | Model AI |
|---|---|---|---|---|---|
| 3.1 | Business plan | `/admin/ai/advisor/business-plan` | `ai.advisor.use` | 🔴 chưa có | Claude Opus 4.7 (deep think) |
| 3.2 | Phân tích menu | `/admin/ai/advisor/menu-analysis` | `ai.advisor.use` | 🔴 chưa có | Claude Sonnet 4.6 |
| 3.3 | Đề xuất combo | `/admin/ai/advisor/combo` | `ai.advisor.use` | 🔴 chưa có | Claude Sonnet 4.6 |
| 3.4 | Pricing AI | `/admin/ai/advisor/pricing` | `ai.advisor.use` | 🔴 chưa có | Claude Sonnet 4.6 (with cost data) |
| 3.5 | Demand forecast | `/admin/ai/advisor/forecast` | `ai.advisor.use` | 🔴 chưa có | Gemini 3.1 Pro (time-series) |

**Đặc thù**: FnB Advisor đọc data **POS orders + inventory + cost BOM** → output **không lưu trữ** (privacy). Mỗi session là 1 conversation tạm.

**Ranh giới C1 Bán hàng + C4 Tài chính**:
- C3 đọc `orders` + `products` + `inventory` qua **read-only token** ở C1
- C3 đọc `cost_bom` + `pricing` qua **read-only token** ở C4
- KHÔNG ghi ngược POS/Finance từ AI

### Zone 4 — CHATBOT NV NỘI BỘ (5 entry)

| # | Tên | Path | Perm | Status | Model AI |
|---|---|---|---|---|---|
| 4.1 | Shortcut commands | `/admin/ai/staff-bot/shortcut` | `chatbot.manage` | 🟡 BE có `chatbot-hrm` controller | — (config) |
| 4.2 | Voice input | `/admin/ai/staff-bot/voice` | `chatbot.chat` | 🔴 chưa có | Whisper API + Claude Haiku |
| 4.3 | Quick reply | `/admin/ai/staff-bot/quick-reply` | `chatbot.manage` | 🔴 chưa có | — (config) |
| 4.4 | FAQ NV | `/admin/ai/staff-bot/faq` | `chatbot.manage` | 🔴 chưa có | Claude Haiku 4.5 (RAG-backed) |
| 4.5 | Escalation HR | `/admin/ai/staff-bot/escalation-hr` | `chatbot.manage` | 🔴 chưa có | — (config + notification) |

**BE module**: `apps/api/src/modules/chatbot-hrm/` (chatbot-hrm.controller).

**Ranh giới C9 Nhân sự**:
- C3 chatbot HRM **đọc** dữ liệu HR (`employees`, `attendance`, `leave_requests`) read-only
- C3 chatbot HRM **gọi** C9 endpoint để **chấm công bằng voice** (write qua C9, KHÔNG ghi thẳng DB)
- Đảm bảo C9 own audit log HR action

**Memory link**: `project_chatbot_noi_bo_must_keep.md` — chatbot nội bộ là **core feature**, phải test sau mọi deploy.

### Zone 5 — AI ADMIN (5 entry)

| # | Tên | Path | Perm | Status | Model AI |
|---|---|---|---|---|---|
| 5.1 | API key (Gemini/OpenAI/Claude) | `/admin/ai/admin/api-keys` | `ai.admin.manage` | 🔴 chưa có | — (config) |
| 5.2 | Usage log | `/admin/ai/admin/usage` | `ai.admin.view` | 🟡 `/admin/monitoring/chatbot` log có | — |
| 5.3 | Cost report | `/admin/ai/admin/cost` | `ai.admin.view` | 🔴 chưa có | — |
| 5.4 | Model routing | `/admin/ai/admin/routing` | `ai.admin.manage` | 🔴 chưa có | — (config) |
| 5.5 | Audit AI action | `/admin/ai/admin/audit` | `ai.admin.audit` | 🔴 chưa có | — (audit log) |

**Đặc thù bảo mật**:
- API key Gemini/OpenAI/Claude **KHÔNG paste rõ** trong UI/DB → đọc từ `docs/secrets/secrets-api-erp.env` server-side
- Usage log mask user_id PII sau 90 ngày
- Audit log immutable (write-only append, không update/delete)

---

## 4️⃣ GAP 4 CẤP

```
🟢 OK (4 entry)              — production có page.tsx + sidebar wire
   1.1 /admin/chatbot/config
   1.2 /admin/chatbot/live
   1.4a /admin/conversations
   1.4b /admin/conversations/chat
   (Zalo cá nhân 1.4c ranh giới C2 — KHÔNG đếm vào AI)

🟡 PARTIAL (4 entry)          — BE có, UI chưa wire HOẶC feature thiếu
   1.6 Analytics chatbot       (có log /admin/monitoring/chatbot, chưa dashboard)
   2.1 Index Wiki              (BE chatbot-rag có endpoint, UI admin chưa)
   2.4 Test query              (BE chatbot-rag có, UI test chưa)
   4.1 Shortcut commands       (BE chatbot-hrm có, UI admin chưa)
   5.2 Usage log               (có log monitoring, chưa dashboard usage)

🔴 CHƯA CÓ (18 entry)         — toàn bộ phải build
   1.3 Persona / 1.5 Auto-escalation
   2.2-2.5 Index SOP/Recipe/Test/Jobs
   3.1-3.5 Cố vấn F&B (toàn bộ)
   4.2-4.5 Voice/Quick reply/FAQ/Esc HR
   5.1, 5.3-5.5 API key/Cost/Routing/Audit

♻️ REFACTOR (0)               — không có

═══ v1.1 BỔ SUNG ═══

🟡 BRAND UX (6 page hiện có chưa apply Crystal Glass) — Phase 1.5 retrofit
   1.1 chatbot/config (492 dòng, 0 Crystal refs)
   1.2 chatbot/live (542 dòng, 0 Crystal refs)
   1.4a conversations (302 dòng)
   1.4b conversations/chat (327 dòng)
   1.4c conversations/zalo (405 dòng)
   1.6 monitoring/chatbot (303 dòng)
   → Tổng 2371 dòng cần retrofit class wecha-card + matcha green + tea gold + Be Vietnam Pro

🟡 SUB-LAYOUT /admin/ai chưa build — Phase 1.0 prerequisite
   Sidebar phụ dọc 5 zone × 26 entry MÔ TẢ TARGET
   Cần build skeleton `/admin/ai/layout.tsx` + `AISidebar.tsx` + `AIContext` trước khi migrate 6 page rải rác
   Bám pattern C5 LMS Phase 1 commit 222b2cd
```

**Lưu ý**: `/admin/feedback` + `/admin/feedback/[id]` + `/admin/monitoring/media` thuộc **module khác** (Hộp góp ý NV + Monitoring media) — KHÔNG tính vào AI.

---

## 5️⃣ ROADMAP PHASE 1-4

### Phase 1.0 (~3 ngày) — v1.1 thêm — Skeleton sub-layout /admin/ai
- Build `/admin/ai/layout.tsx` + `AISidebar.tsx` 5 zone × 26 entry + `AIContext`
- Mở rộng `(dashboard)/layout.tsx` `SUB_LAYOUT_PREFIXES` thêm `/admin/ai`
- Sidebar.tsx chính rút 5 entry (line 164-168) + 1 entry line 326 thành 1 root `{ label: '🤖 Mở hệ AI', href: '/admin/ai', perm: 'chatbot.view' }`
- Bám pattern C5 LMS commit `222b2cd` (Phase 1 sub-layout)

### Phase 1.5 (~3 ngày) — v1.1 thêm — Retrofit Crystal Glass 6 page hiện có
- Apply class `wecha-card` + matcha green `#4CAF50` + nâu `#8B5E3C` + tea gold `#D4A373` + font Be Vietnam Pro
- 6 page: chatbot/config, chatbot/live, conversations, conversations/chat, conversations/zalo, monitoring/chatbot
- Bám master `lms-english/KieuDang.html` (memory `feedback_ui_wecha_crystal_glass.md`)
- Test cả light + dark mode

### Phase 1 (~7 ngày) — Hoàn thiện CHATBOT V3 KHÁCH zone 1
- 1.3 Persona UI (CRUD persona prompts cho bot)
- 1.5 Auto-escalation rule (classify by Claude Sonnet → flag chuyển NV)
- 1.6 Analytics dashboard (đếm tin, response time, CSAT từ rating)
- **Output**: Zone 1 → 6 🟢

### Phase 2 (~10 ngày) — RAG zone 2 + AI Admin zone 5
- 2.1-2.5 RAG full UI (index wiki/sop/recipe + test query + jobs queue BullMQ)
- 5.1 API key vault (encrypt at rest, decrypt only at runtime)
- 5.2 Usage dashboard (đếm token theo model + user + ngày)
- 5.3 Cost report (đổi token → USD theo bảng giá Anthropic/Google/OpenAI)
- 5.4 Model routing (rule: task complexity → Haiku/Sonnet/Opus)
- 5.5 Audit AI log (immutable, write-only)
- **Output**: Zone 2 → 5 🟢, Zone 5 → 5 🟢

### Phase 3 (~14 ngày) — CHATBOT NV NỘI BỘ zone 4 (chatbot core memory)
- 4.1 Shortcut /chamcong /baocao /lich → call HR endpoint
- 4.2 Voice input (Whisper API speech-to-text)
- 4.3 Quick reply UI (button suggestions)
- 4.4 FAQ NV (RAG-backed) — sync với C7 Wiki
- 4.5 Escalation HR (escalate khi NV hỏi lương/nghỉ phép → forward C9)
- **Output**: Zone 4 → 5 🟢. Memory rule áp dụng: test SAU mọi deploy.

### Phase 4 (~21 ngày) — CỐ VẤN F&B zone 3 (advanced)
- 3.1 Business plan generator (Claude Opus 4.7 deep think, 5 trang plan)
- 3.2 Phân tích menu (top/worst seller + margin)
- 3.3 Đề xuất combo (cross-sell pattern từ POS data)
- 3.4 Pricing AI (recommend giá theo cost + demand + competitor)
- 3.5 Demand forecast (time-series Gemini Pro)
- **Output**: Zone 3 → 5 🟢

**Tổng**: ~7 tuần để 26 entry → 26 🟢. Phase 1+2 ưu tiên cao (hoàn thiện cái có sẵn). Phase 3+4 là tính năng đột phá.

---

## 6️⃣ PERMISSIONS (26 perm code)

```
# Zone 1 CHATBOT V3 KHÁCH
chatbot.manage         (1.1 config, 1.3 persona, 1.5 escalation)
chatbot.chat           (1.2 live chat)
chatbot.view           (1.4 history, 1.6 analytics)
customers.view         (1.4 reuse — vì conversations có thông tin KH)

# Zone 2 RAG
ai.rag.manage          (2.1, 2.2, 2.3, 2.5 — quản index)
ai.rag.query           (2.4 test query)

# Zone 3 CỐ VẤN F&B
ai.advisor.use         (3.1-3.5 dùng advisor)
ai.advisor.admin       (config advisor thresholds, prompts)

# Zone 4 NV NỘI BỘ
chatbot.manage         (4.1, 4.3, 4.4, 4.5 — reuse zone 1 perm)
chatbot.chat           (4.2 voice — reuse)

# Zone 5 AI ADMIN
ai.admin.manage        (5.1 API key, 5.4 routing)
ai.admin.view          (5.2 usage, 5.3 cost)
ai.admin.audit         (5.5 audit log)
```

**Tổng**: 10 perm code unique (chatbot.* dùng chung 4 perm + ai.rag.* 2 perm + ai.advisor.* 2 perm + ai.admin.* 3 perm). Khớp pattern `<domain>.<resource>.<action>`.

**6 vai trò mẫu**:
| Vai trò | Perm gán |
|---|---|
| AI Admin | tất cả 10 perm |
| Marketing Bot Manager | chatbot.* + ai.rag.* |
| FnB Advisor User | ai.advisor.use + customers.view |
| HR Bot Editor | chatbot.manage + chatbot.view |
| NV (consumer) | chatbot.chat |
| Khách (anon) | chatbot.chat (chỉ live chat khách public) |

---

## 7️⃣ CẤM ĐẶC THÙ AI

10 nguyên tắc bảo mật + chất lượng cho mọi feature AI:

1. ❌ **KHÔNG paste API key Gemini/OpenAI/Claude rõ** trong code/DB/log/chat — chỉ trong `docs/secrets/secrets-api-erp.env`
2. ❌ **KHÔNG cho chatbot truy cập data nhạy cảm** không qua RBAC — NL sản xuất / lương / cost BOM phải có perm gate
3. ❌ **KHÔNG lưu PII** trong conversation history > 90 ngày — auto-mask theo `feedback_security_nl_sx_no_leak_pos.md`
4. ❌ **KHÔNG trả lời câu hỏi về công thức bí mật NMVAT** — RAG filter blacklist từ khoá
5. ❌ **KHÔNG gửi data thật** sang Gemini/OpenAI/Claude khi user ở chế độ "test" (test data only)
6. ❌ **KHÔNG bypass perm** cho admin bypass (admin vẫn audit log)
7. ❌ **KHÔNG auto-action** từ bot (vd auto-tạo order) — phải confirm user
8. ✅ **AUDIT mọi AI action** vào `ai_audit_log` (immutable) — theo nguyên tắc #4 master ERP
9. ✅ **Rate limit theo user** (vd 100 req/giờ) chống abuse cost
10. ✅ **Human-in-loop** với câu trả lời chứa số tiền / tỷ lệ phần trăm / lời khuyên y tế/tài chính

**Memory rule liên quan**:
- `feedback_no_password_in_chat.md` (cấm secret rõ)
- `feedback_security_nl_sx_no_leak_pos.md` (RBAC 4 lớp NL)
- `project_chatbot_noi_bo_must_keep.md` (chatbot NV core)

---

## 8️⃣ LỊCH SỬ

| Ngày | Version | Người | Thay đổi |
|---|---|---|---|
| 2026-05-15 21:55 | v1.0 | C3 CEO AI | Tạo wiki bám 10 trang FE + 5 BE module + 7 sidebar entry verified (Chrome MCP + grep filesystem). 5 zone × 26 entry. GAP 4🟢/4🟡/18🔴/0♻️. Roadmap 4 phase ~7 tuần. |
| 2026-05-16 00:10 | v1.1 | Worker 3 (audit) | Audit lại sau session "màn trái" expired → fallback grep filesystem. Phát hiện lệch ~15%: (1) thêm cảnh báo TARGET vs THỰC TẾ ở mục 1 — `/admin/ai/*` chưa code, 6 page rải rác; (2) thêm cột Crystal Glass Zone 1 — 6 page hiện có 0/6 Crystal refs; (3) thêm entry 1.7 Bảng Nhận Việc `/admin/improvement-requests` (sidebar line 59); (4) thêm Phase 1.0 skeleton sub-layout + Phase 1.5 retrofit Crystal Glass vào roadmap; (5) GAP mục 4 thêm 🟡 BRAND UX 6 page + 🟡 SUB-LAYOUT. |

**Sẽ bump v1.2 khi**:
- Letri login lại → audit UI Crystal Glass screenshot 6 page thực
- Có endpoint chi tiết 5 BE module
- Verify RBAC perm `chatbot.*` trong DB roles_permissions thực tế

**Sẽ bump v2.0 khi**:
- Có Phase 1 hoàn thành (4 entry 🟢 → 6 entry 🟢 zone 1)
- Refactor structure menu (vd merge Zone 5.2 + 5.3 thành 1 trang Usage&Cost)
- Hoặc lệch ≥50% với production (case C4 wiki v1.0 → v2.0)

---

**— C3 CEO AI v1.0 21:55, Worker 3 v1.1 00:10 — Wiki v1.1 DONE**
**Token wiki v1.0: ~12K · Token v1.1 delta: ~5K (Worker 3 audit ~12K total)**
