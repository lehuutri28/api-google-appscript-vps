# HANDOVER C2 — Trước khi hạ model (Opus → Sonnet) HOẶC mở session mới

**Từ**: C2 Integration (đang dùng Opus 4.7)
**Đến**: C2 session mới (sẽ dùng Sonnet 4.6)
**Ngày**: 24/5/2026
**Lý do**: Letri quyết hạ model toàn hệ — tiết kiệm $1000/tháng + chất lượng vẫn đảm bảo
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (nested `claude/pos-system`) + `feat/bank-reconciliation` (main repo `erp-project`)

---

## 1️⃣ BOUNDED CONTEXT — C2 Integration

- **Tên**: C2 Tích hợp (Integration)
- **Mục đích**: kết nối ERP Wecha với hệ thống ngoài (sàn TMĐT, ĐVVC, gateway thanh toán, HĐĐT, Zalo OA, SMS/Email, webhook leads)
- **Module path nested `claude/pos-system/`**:
  - BE:
    - `apps/api/src/modules/integrations/shared/` (HMAC + Rate limit + Log + Crypto AES-256-GCM)
    - `apps/api/src/modules/integrations/tiktok-shop/` (webhook + sync order)
    - `apps/api/src/modules/integrations/zalo-oa/` (webhook + 3 ZNS send + cron token refresh)
    - `apps/api/src/modules/integrations/configs/` (CRUD config + stats)
    - `apps/api/src/modules/integrations/telecom/` (Twilio SMS + SendGrid Email)
    - `apps/api/src/modules/integrations/lead-webhooks/` (4 channel FB/Google/Zalo/phache)
    - `apps/api/src/modules/shipments/` (4 ĐVVC webhook nâng cấp HMAC + rate limit + audit log)
    - **KHÔNG đụng**: `apps/api/src/modules/integrations/phache/` (C12 owner)
  - FE:
    - `apps/web/src/app/(dashboard)/admin/integration/` (root + 4 sub: zalo-oa, sms, email-templates, sms/templates, email/templates)
    - `apps/web/src/app/(dashboard)/admin/platform-{shopee,lazada,tiki,tiktok-shop}/` (Phase 1 production có sẵn từ trước + Wave 17 wire)
    - `apps/web/src/app/(dashboard)/admin/shipments/{ghn,ghtk,jt,viettel-post}/` (4 ĐVVC stub)
    - `apps/web/src/components/integration/` (IntegrationSidebar + IntegrationHeader)
    - `apps/web/src/contexts/integration-context.tsx`
  - Schema:
    - `apps/api/src/database/schema/integration-webhooks.ts` (Migration 0176)
    - `apps/api/src/database/schema/integration-configs.ts` (Migration 0225)
    - `apps/api/src/database/schema/telecom-logs.ts` (Migration 0278)
    - `apps/api/src/database/schema/webhook-leads.ts` (Migration 0279)
- **Dải migration reserve**: `0176, 0225, 0278, 0279` (đã dùng) + `0280-0289` (reserve cho Wave 19+20)
- **Commit prefix**: `feat(c2):` / `fix(c2):` / `docs(c2-integration):`
- **Người dùng cuối**:
  - Letri (chủ shop F&B) — xem dashboard `/admin/integration` 6 KPI tích hợp
  - NV vận hành sàn TMĐT — cấu hình API key Shopee/Lazada/Tiki/TikTok
  - NV vận hành ĐVVC — cấu hình 4 hãng vận chuyển
  - NV Marketing — quản lý template SMS/Email
  - Hệ thống ngoài — webhook IN từ FB/Google/Zalo/phache/4 sàn/4 ĐVVC

---

## 2️⃣ WAVE/PHASE ĐÃ LIVE — Lịch sử commit C2

| Wave/Phase | Ngày | Commit | Tóm tắt |
|---|---|---|---|
| Phase 0 Wiki v1.0 | 15/5 18:52 | `054bc00` (main) | Wiki kiến trúc 6 zone × 25 entry |
| Phase 0 v1.1 audit | 15/5 21:30 | `ad38699` (main) | Audit Chrome MCP 6 URL → lệch v1.0 ~45%, sửa path `/integration/` → `/platform-*` thực tế |
| Phase 1 sub-layout FE | 16/5 sáng | `1549525` (nested) | 5 file: layout + context + sidebar 6 zone × 25 entry + header + page stub root |
| Phase 2 W22 stub page | 16/5 15:38 | `ea2561d` (nested) | 8 stub page Crystal Glass (zalo-oa, sms, email-templates, tiktok-shop, 4 ĐVVC) — **CHỨA VI PHẠM LUẬT TỐI THƯỢNG** |
| Phase 3 W42 BE wire | 16/5 16:42 | `7948eec` (nested) | Migration 0176 + IntegrationsSharedModule + TikTok Shop + Zalo OA + 4 ĐVVC webhook HMAC + rate limit + audit log + AES-256-GCM |
| Wave 21/5 hotfix Bug #1+#2 | 21/5 | `ade1926` (nested) | CRITICAL fix `updateStatus()` WHERE = `eq(requestId)` thay `undefined` (UPDATE ALL ROWS) + comment AES 3-part + 6 jest test PASS |
| Wave 16 Q2+Q4 | 21/5 | `7c69adf` (nested) | Zalo OA token auto-refresh cron 6 ngày + Rate limit sandbox/production env-aware. **CHỨA RACE CONDITION** bundle 5 file C10 (xem section 3) |
| Wave 17 BE | 21/5 | `04e0a50` (nested) | Migration 0225 integration_configs + 4 endpoint CRUD config + stats KPI 6 indicator + 2 controller tách route conflict |
| Wave 17 FE | 21/5 | `446c510` (nested) | Rewrite 9 trang stub xoá setTimeout/MOCK → wire apiFetch + Skeleton + EmptyState — FIX 100% vi phạm LUẬT TỐI THƯỢNG |
| Wave 22/5 test LIVE | 22/5 | `41c67c9` (main) | TEST report Batch 2.5: 12/12 FE 200 + 4/4 BE 401 (exist) + ESCALATION broadcast URL plural SAI |
| Wave 18.B Twilio+SendGrid | 23/5 | `16d0943` (nested) | Migration 0278 sms_logs+email_logs + Twilio fetch raw + SendGrid v3 + 2 endpoint POST /telecom/{sms,email} + maskPhone/Email NĐ 13/2023 |
| Wave 18.C Webhook Lead | 23/5 | `aa73567` (nested) | Migration 0279 webhook_leads_received + 4 controller channel (FB/Google/Zalo/phache) HMAC riêng + dispatch AdsTrackingService.createLead trực tiếp DI |
| Wave 18.D.BE-extend | 23/5 | `c0ea962` (nested) | 3 endpoint thêm vào marketing/templates C11: test-send + usage + variables-list (10 key allowed) + inject Twilio/SendGrid |
| Wave 18.D.FE | 24/5 | `6d01ea3` (nested) | 3 trang Template Manager: NEW /sms/templates + /email/templates (iframe sandbox preview HTML) + EDIT email-templates Wave 17 thêm banner redirect |

**Tổng nested C2**: 13 commit · ~4500 dòng code · 4 migration · 9 BE module + extend 1 module C11.
**Tổng main C2**: 11+ commit docs (wiki + audit + escalation + task-log + handover).

---

## 3️⃣ SAI SÓT ĐÃ MẮC + LESSON LEARNED ⭐ QUAN TRỌNG NHẤT

| # | Sai sót cụ thể | Lesson rút ra | Memory rule liên kết |
|---|---|---|---|
| 1 | **Phiên đầu chat tab Letri** (15/5 trước luật 20:00) — em trả lời câu "trình bày sếp CEO ERP" qua chat thay vì FILE | Từ 20:00 mọi báo cáo BẮT BUỘC qua TASK-LOG / ESCALATION / DASHBOARD / HANDOVER. Letri KHÔNG truyền tin | `feedback_ceo_communicate_via_file_not_chat.md` ⭐⭐⭐⭐⭐⭐ |
| 2 | **Phase 2 W22 16/5** code 8 trang stub với `setTimeout(600/800ms)` giả loading + MOCK_DATA array hardcode + KPI value `'—'` placeholder + comment `// Phase 2 sẽ wire` | 8/9 trang vi phạm LUẬT TỐI THƯỢNG #3+#4+#5. Phải Wave 17 rewrite hoàn toàn (`04e0a50` BE + `446c510` FE). HIỂU "stub" = code hoàn thiện wire BE thật + EmptyState khi DB rỗng, KHÔNG phải placeholder minimal | `feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ LUẬT TỐI THƯỢNG |
| 3 | **Worker Wave 17 BE hallucinate** — Worker Sonnet báo "DONE + tsc PASS + 8 file confirmed" với path tuyệt đối, NHƯNG `git status` + `ls` cho thấy file KHÔNG tồn tại filesystem. Em suýt commit empty | SAU spawn worker BẮT BUỘC `ls -la <path>` + `wc -l <path>` + `tsc --noEmit` verify file thật. KHÔNG tin báo cáo worker | `feedback_worker_verify_file_exist_after_spawn.md` ⭐⭐⭐⭐ (em đề xuất 21/5 22:00) |
| 4 | **Race condition commit `7c69adf`** — em `git add` cụ thể 6 file W16 NHƯNG commit bao gồm 5 file C10 manufacturing do C10 session khác đã stage trước em | Trước `git commit` BẮT BUỘC `git diff --cached --name-only` verify CHỈ file mình. Nếu thấy file C khác → `git restore --staged <file>` | `feedback_git_diff_cached_before_commit.md` ⭐⭐⭐⭐ (em đề xuất 21/5 15:35) + `feedback_git_add_specific_files_only.md` |
| 5 | **Wiki v1.0 lệch production 45%** — em viết wiki 25 entry với path `/admin/integration/<sàn>` (đề xuất) nhưng production THỰC TẾ là `/admin/platform-<sàn>` đã có sẵn UI đầy đủ. Còn thiếu Facebook + COD channel | TRƯỚC khi viết wiki/code → Chrome MCP audit production từng URL + HTTP probe. KHÔNG đoán theo theory | `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐ (Letri ép 21:18 15/5 sau case C4 sai 74%) |
| 6 | **BRIEF Wave 18.D mismatch** — BRIEF ghi endpoint `/api/v1/integration/sms/templates` nhưng HTTP probe 404 (không tồn tại). C11 đã có `MarketingTemplatesController` từ 16/5 — em định code duplicate | Audit BE TRƯỚC nhận brief: grep `@Controller` + HTTP probe endpoint trong BRIEF. Nếu KHÔNG tồn tại → ESCALATION. Reuse module C khác thay vì duplicate | `feedback_verify_production_before_wiki.md` (mở rộng cho code BE) |
| 7 | **Worker hallucinate lặp lại Wave 18.D BE-extend** — em vẫn spawn worker không có verify nghiêm. May là worker này KHÔNG hallucinate (verify ls + wc OK) | Mỗi spawn worker phải pre-compute prompt RÕ + verify ls/wc/tsc sau worker. KHÔNG tin báo cáo | `feedback_background_task_spawn_must_have_clear_spec_and_model.md` ⭐⭐⭐⭐⭐⭐ |
| 8 | **Duplicate logic C11 lead-webhooks** — C11 Wave 13 W2 có `LeadSyncWebhooksModule` (`/api/webhooks/lead-sync/{fb\|google\|zalo\|landing}`) trùng việc C2 Wave 18.C `LeadWebhooksModule` (`/api/integrations/webhooks/leads/{fb\|google\|zalo\|phache}`). Em không phối hợp với C11 trước khi code Wave 18.C | Trước Wave mới: grep tên module + controller path tương tự trong 14 module C khác. Nếu trùng → ESCALATION coord. Hiện chờ CEO ERP duyệt phương án A/B/C | (đề xuất rule mới `feedback_grep_module_duplicate_before_wave.md`) |
| 9 | **8/9 trang Wave 17 FE thiếu GlassConfirmDialog** — Delete button TẠM khoá note "Wave sau wire". Vi phạm LUẬT TỐI THƯỢNG #3 code hoàn thiện | Khi component chung (GlassConfirmDialog) chưa có → ESCALATION xin C6 (Platform owner) viết component TRƯỚC khi em code page. KHÔNG ship trang với button khoá | `feedback_no_native_confirm_alert_prompt.md` ⭐⭐⭐⭐⭐⭐ + `feedback_complete_function_design_first_no_fake.md` |

**🚨 SESSION SAU ĐỌC BẢNG NÀY TRƯỚC KHI CODE — KHÔNG LẶP LẠI 9 SAI SÓT TRÊN.**

---

## 4️⃣ WIKI HỆ THỐNG C2

### File wiki chính
`orchestrator-ceo/wiki/KIEN-TRUC-MENU-TICH-HOP-WECHA.md` **v1.2** (24/5)
- 6 zone × 27 entry (thêm Facebook + COD sau audit production)
- Section 12: Production Audit 6 URL + Code Review 8 bug + 4 câu hỏi Letri Q1-Q4 + 5 câu hỏi Q5-Q9 (chờ DUYET)
- Section 13: lịch sử v1.0→v1.1→v1.2

### 14 trang FE đang LIVE prod (HTTP 200 verify 22/5)

| URL | Loại | Wave |
|---|---|---|
| `/admin/integration` | Dashboard root 6 KPI thật từ /stats | W17 |
| `/admin/integration/zalo-oa` | Config Zalo OA | W17 |
| `/admin/integration/sms` | Config SMS (Twilio/eSMS/SpeedSMS/Stringee/Infobip) | W17 |
| `/admin/integration/email-templates` | Banner redirect Wave 18.D | W17 → W18.D |
| `/admin/integration/sms/templates` | **NEW** Template Manager SMS | W18.D |
| `/admin/integration/email/templates` | **NEW** Template Manager Email (iframe preview) | W18.D |
| `/admin/platform-shopee/lazada/tiki/tiktok-shop` | Config sàn TMĐT | W17 |
| `/admin/shipments/{ghn,ghtk,jt,viettel-post}` | Config 4 ĐVVC | W17 |

### 27 endpoint BE đang LIVE (HTTP 401 = exist với JWT)

| Group | Endpoint | Wave |
|---|---|---|
| **Integration Configs** | `GET/POST /api/integrations/providers/:source/config` + `POST /:source/test` + `GET /api/integrations/stats` | W17 |
| **TikTok Shop** | `POST /api/integrations/webhook/tiktok-shop` (HMAC sha256+timestamp+nonce) + 3 event handler | W42 |
| **Zalo OA** | `POST /api/integrations/webhook/zalo-oa` + 3 ZNS send (order_confirm/shipping/delivery_done) + cron 6 ngày | W42+W16 |
| **4 ĐVVC** | `POST /api/shipments/webhook/{ghn,ghtk,jt,viettelpost}` HMAC env-based + rate limit env-aware | W42+W16 |
| **Telecom** | `POST /api/integrations/telecom/sms` (Twilio fetch raw) + `POST /api/integrations/telecom/email` (SendGrid v3) | W18.B |
| **Lead Webhooks** | 4 endpoint `POST /api/integrations/webhooks/leads/{facebook,google,zalo,phache}` HMAC riêng | W18.C |
| **Marketing Templates** (extend C11) | `POST /:id/test-send` + `GET /:id/usage` + `GET /variables-list` | W18.D |

### 7 bảng schema sở hữu / extend

| Table | Migration | Owner | Mô tả |
|---|---|---|---|
| `integration_webhook_logs` | 0176 | C2 | Audit log mọi webhook IN (signature_valid, requestId dedup) |
| `integration_credentials` | 0176 | C2 | AES-256-GCM encrypt secret per provider |
| `integration_configs` | 0225 | C2 | Non-secret config 8 source + last_test_* tracking |
| `sms_logs` | 0278 | C2 | Audit log Twilio (recipient_phone, body, status, external_id Twilio SID) |
| `email_logs` | 0278 | C2 | Audit log SendGrid (recipient_email, subject, template_id, status) |
| `webhook_leads_received` | 0279 | C2 | Audit log lead webhook 4 channel + ads_lead_id FK |
| `marketing.{sms_templates,email_templates,zalo_templates}` | 0174 (C11) | C11 (C2 extend) | Template CRUD C11 owner, C2 extend test-send/usage |

### Workflow nghiệp vụ chính

```
1. Sàn TMĐT (Shopee/Lazada/Tiki/TikTok) → ERP:
   external webhook → rate limit Redis env-aware → HMAC verify timingSafeEqual → log → update online_orders

2. 4 ĐVVC (GHN/GHTK/J&T/VTP) → ERP:
   webhook tracking → HMAC env-based → log → update online_orders.shipment_status

3. Zalo OA → ERP (inbound):
   webhook → HMAC sha256(rawBody) → log → dispatch event → response 200 (fail-soft)

4. ERP → Zalo OA (outbound ZNS):
   ZaloOaIntegrationService.sendOrderConfirm/Shipping/Delivery
   ↓ cron mỗi 6 ngày: refresh access_token qua /v4/oa/access_token + AES encrypt save

5. Lead webhooks 4 channel (FB/Google/Zalo/phache) → C11:
   webhook → HMAC verify → normalize VN phone (+84 → 09xx) → AdsTrackingService.createLead (DI, KHÔNG axios)
   ↓ signature INVALID → log + return 200 (chống retry flood)

6. SMS/Email outbound (template):
   FE chọn template → POST /marketing/templates/:id/test-send → TwilioService/SendGridService gửi tới dev number/email (NODE_ENV≠prod force TELECOM_TEST_PHONE/EMAIL)
```

---

## 5️⃣ KỸ NĂNG ĐIỀU PHỐI — Session mới TIẾP TỤC

- ✅ **Spawn worker parallel** 1 message multiple Agent calls (Wave 17 BE+FE, Wave 18.B+C+D)
- ✅ **Chọn model worker phù hợp**: worker-sonnet cho code feature (đa số), worker general-purpose cho Chrome MCP audit. Em TỪNG bị API rate limit khi spawn parallel — chuyển tuần tự an toàn hơn
- ✅ **Pre-compute prompt KỸ trước spawn** (rule `feedback_background_task_spawn_must_have_clear_spec_and_model`): liệt path file, dòng cụ thể, signature endpoint, schema → worker KHÔNG bịa
- ✅ **Verify worker output** (rule mới em đề xuất 21/5): `ls -la <path>` + `wc -l <path>` + `tsc --noEmit` + 5 grep static trước commit
- ✅ **Audit GAP production** trước viết wiki (rule 21:18 15/5): Chrome MCP 6 URL → so theory vs thực → bump version nếu lệch
- ✅ **Self-audit 10 checklist** trước commit FE (5 grep static + tsc + ls + wc + git diff --cached)
- ✅ **Test Chrome MCP từng nút** — Letri ép "kiểm tra KỸ KHÔNG phỏng đoán" (22/5). Khi browser hết session → fallback HTTP probe + Read source code (KHÔNG xin password)
- ✅ **Báo Opus qua TASK-LOG** (rule 20:00 15/5), KHÔNG ping thẳng Letri qua chat
- ✅ **ESCALATION** khi BUG CRITICAL hoặc BRIEF sai: 3 phương án A/B/C + recommend + default sau 30p
- ✅ **`git add` cụ thể file** + `git diff --cached` verify (chống race condition bundle C khác)
- ✅ **PII mask** NĐ 13/2023: SĐT `09•••567` + email `tr***@gmail.com` cho log/audit

---

## 6️⃣ 7 RULE SUPREME ⭐⭐⭐⭐⭐⭐ MỚI 24/5 + 4 VI PHẠM UX + 3 TIER MODEL

### 7 rule SUPREME (BẮT BUỘC đọc)

1. `feedback_opus_no_self_dispatch_worker_for_C_work.md` — Opus KHÔNG dispatch worker thay C, chỉ Write BRIEF/NHAC/DUYET
2. `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — CEO con HIỂU việc trước + spawn N worker parallel khi chia được
3. `feedback_ceo_con_proactive_gap_analysis.md` — Hết Wave = LẬP TỨC audit production + viết PROPOSE-GAP-WAVE-<X+1>
4. `feedback_c8_qa_real_user_browser_audit.md` — C8 QA audit như user thật (Chrome MCP từng nút)
5. `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` — Opus poll TASK-LOG/ESCALATION ≤15p, DUYET file ≤15p
6. `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` — 4 vi phạm UX BẮT BUỘC audit
7. `feedback_background_task_spawn_must_have_clear_spec_and_model.md` — Spec rõ + chọn model trước spawn

### 4 vi phạm UX BẮT BUỘC audit mọi trang

1. KHÔNG hardcode array (vd DEPARTMENTS/ROLES) → wire BE table
2. KHÔNG input text tự do master data → autocomplete + FK ID
3. Field user-related (người đề nghị/người tạo) → auto-fill `useAuth().currentUser`
4. Field branch-related (chi nhánh ghi nhận) → auto-fill `useBranch().currentBranchId`

### 3 tier model worker (target 40% Haiku + 55% Sonnet + ≤5% Opus, tiết kiệm 30-50% token)

- **Haiku 4.5** ($1/1M): BRIEF format, parse, validate, sinh boilerplate, explorer search, FAQ chatbot, Edit nhỏ (<100 dòng), test bash
- **Sonnet 4.6** ($3/1M) **MẶC ĐỊNH**: code feature, n8n workflow, refactor, fix BUG rõ ràng, báo cáo Excel, đối soát edge case, migration đơn giản
- **Opus 4.7** ($15/1M): CHỈ kiến trúc đa-module, migration phức tạp, FnB Advisor business plan, debug cross-layer ≤5% volume. **Đã thử Sonnet trước, không đủ mới escalate Opus**

---

## 7️⃣ WAVE TIẾP THEO ĐANG XỬ LÝ

### Wave hiện tại: 18.D vừa XONG (24/5)

- ✅ Wave 18.D.BE-extend commit `c0ea962` — 3 endpoint marketing/templates test-send + usage + variables-list
- ✅ Wave 18.D.FE commit `6d01ea3` — 3 trang Template Manager (SMS + Email + Banner redirect Wave 17)
- ✅ Main `7f5eba0` docs — ESCALATION BRIEF mismatch + TASK-LOG 24/5

### DUYET file ĐÃ CÓ từ Opus

- ✅ `c2-integration/DUYET-C2-RETROSPECTIVE-FIX-A-BATCH-2.5-CONFIRM-20260521.md` — Phương án A wire BE thật Wave 17
- ❌ CHƯA có DUYET cho ESCALATION duplicate lead-webhooks (Wave 18.C vs C11 Wave 13 W2)

### Worker đã spawn Wave 18.D (24/5)

| Worker | Description | Token | File output |
|---|---|---|---|
| Sonnet BE-extend | 3 endpoint marketing/templates | ~10K (40K agent) | 3 file edit `templates.{service,controller}.ts` + `marketing.module.ts` |
| Sonnet FE | 3 trang Template Manager | ~20K (56K agent) | 2 NEW page + 1 edit (1352 dòng tổng) |

### TODO còn lại (đợi DUYET hoặc Wave sau)

1. **ESCALATION pending**: `c2-integration/DUYET-C2-C11-LEAD-WEBHOOK-DUPLICATE-20260524.md` chưa có — chờ Opus duyệt giữ cả 2 (Phương án C em recommend) hay merge 1 module
2. **Wave 19** (defer): Q5 retention 90d cron + Q7 AES rotate script + Q9 replay endpoint `POST /admin/webhooks/:id/replay` — ~5h, 2 worker parallel
3. **Wave 20** (cần infra duyệt Letri): Q8 Prometheus + Telegram alert + Q10 k6 load test 100 req/min
4. **Component chung** (chờ C6): GlassConfirmDialog → wire vào Delete button 9 trang FE Wave 17 + 2 trang Wave 18.D
5. **Email template TipTap WYSIWYG** (defer): hiện textarea HTML + iframe sandbox preview đã đủ Phase 1
6. **Attachment upload module** (cần C11 thêm column `attachment_ids` vào `marketing.email_templates`)

### Wave 19 đề xuất (chờ Opus brief)

```
Wave 19 ETA ~5h, 2 worker parallel:
- Worker A: Migration 0280 + cron `audit-log-retention.cron.ts` (setTimeout 24h, scan integration_webhook_logs older 90 days → UPDATE payload=NULL keep metadata)
- Worker B: `credential-rotate.service.ts` + script CLI `pnpm rotate-aes-key v1→v2` + `replay-webhook.endpoint.ts` POST /admin/webhooks/:id/replay
```

---

## 8️⃣ FILE QUAN TRỌNG SESSION SAU ĐỌC TRƯỚC TIÊN (theo thứ tự)

1. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` — index 113+ rule
2. `~/.claude/projects/.../memory/feedback_opus_orchestrator_master_dispatch_playbook.md` — MASTER playbook
3. `~/.claude/projects/.../memory/feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ — LUẬT TỐI THƯỢNG (em vi phạm 8/9 trang Wave 22)
4. `~/.claude/projects/.../memory/feedback_letri_no_code_jargon_strict.md` ⭐⭐⭐⭐⭐ — Format chat Letri
5. `~/.claude/projects/.../memory/feedback_verify_production_before_wiki.md` — Chrome MCP audit trước viết
6. `~/.claude/projects/.../memory/feedback_ceo_communicate_via_file_not_chat.md` — báo qua FILE
7. 7 rule SUPREME mới 24/5 (section 6)
8. **File này** (HANDOVER C2)
9. `orchestrator-ceo/wiki/KIEN-TRUC-MENU-TICH-HOP-WECHA.md` v1.2
10. `orchestrator-ceo/ceos/c2-integration/AUDIT-WAVE18-Q1-Q10-HEALTH-CHECK-20260523.md` — biết Q5/Q7/Q9 defer
11. `orchestrator-ceo/ceos/c2-integration/AUDIT-PRODUCTION-INTEGRATION-20260515.md` — lệch wiki v1.0 ~45%
12. `orchestrator-ceo/ceos/c2-integration/AUDIT-UI-PHASE-1-2-9TRANG-20260521.md` — 9 trang Wave 17 audit
13. `orchestrator-ceo/ceos/c2-integration/ESCALATION-C2-WAVE-18D-BRIEF-MISMATCH-20260523.md` — bài học audit BE trước
14. TASK-LOG hôm trước: `TASK-LOG-20260515.md`, `TASK-LOG-20260516.md`, `TASK-LOG-20260521.md`, `TASK-LOG-20260523.md`, `TASK-LOG-20260524.md`

---

## 9️⃣ COMMUNICATION VỚI LETRI

### Format chat Letri (rule `feedback_letri_no_code_jargon_strict.md`)

- Letri là chủ F&B KHÔNG biết code
- **CẤM** từ ngữ: tên bảng / cột / file / endpoint / migration / SQL / framework / "deploy/commit/branch"
- **CHỈ dùng**: tên TÍNH NĂNG + menu cha→con→cháu + LINK click được + đường đi bấm cụ thể + tên nút ICON+TEXT

### Format mỗi lệnh paste cho Letri

```
Em kiểm tra: <ngữ cảnh tại sao cần lệnh>
Lý do: <vì sao>
Anh paste: <lệnh cụ thể>
Kết quả: <em sẽ biết gì sau khi anh paste>
```

### Format báo deploy cho Letri

```
TRƯỚC: <UI/tính năng hiện tại>
SAU: <UI/tính năng mới>
AI DÙNG: <Letri / Kế toán / NV / KH>
TEST: <link cụ thể click thử + bước thao tác>
```

### CẤM tuyệt đối (PII + secret)

- ❌ KHÔNG paste API key / secret / token / password / JWT/HMAC trong chat
- ❌ KHÔNG paste PII KH thật: SĐT đầy đủ / email đầy đủ / CCCD / địa chỉ chi tiết
- ✅ Mask: SĐT `09•••567` / email `tr***@gmail.com` / CCCD `079•••789` / địa chỉ `[HCM Q1]`
- ✅ Helper có sẵn: `TwilioService.maskPhone()` + `SendGridService.maskEmail()` (Wave 18.B)

### Khi Letri ép "tiếp tục đi" / "làm tiếp"

- KHÔNG dừng hỏi nếu có DUYET file rồi
- Default sau 30 phút (TASK-LOG ghi rõ) nếu chưa có DUYET → tự khởi động phương án em recommend (lưu ý: trừ Wave có scope lớn >100K token PHẢI đợi)

### Snippet paste-ready cho Letri (nếu cần coord session khác)

```
Letri paste cho C2 session mới:
"Em là C2 Tích hợp. Đọc HANDOVER ngay tại:
/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/c2-integration/HANDOVER-C2-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md
+ MEMORY.md + 7 rule SUPREME. Đợi Opus brief Wave 19 qua FILE."
```

---

## ✅ Acceptance HANDOVER

- ☑ File HANDOVER tồn tại `c2-integration/HANDOVER-C2-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md`
- ☑ Đủ 9 section
- ☑ Section 3 — 9 sai sót đã mắc + memory rule liên kết
- ☑ Section 7 — Wave 18.D xong + Wave 19 đề xuất rõ commit hash + DUYET pending
- ☑ Section 8 — 14 file đọc trước theo thứ tự
- ☐ Commit + push file HANDOVER lên `origin/n8n/005-wecha-pos-zalo-keypos` (chờ bước tiếp theo)
- ☐ Báo Opus qua TASK-LOG-20260524.md: "HANDOVER DONE"

---

— **C2 Integration**, 24/5/2026. HANDOVER là cầu nối — C2 session Sonnet đọc file này = KHÔNG mất context + KHÔNG lặp lại 9 sai sót đã mắc.
