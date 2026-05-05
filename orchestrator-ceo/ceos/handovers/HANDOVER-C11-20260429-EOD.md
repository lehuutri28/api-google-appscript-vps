# HANDOVER — C11 N8N AUTOMATION (2026-04-29 EOD)

**From**: C11 session 2026-04-26 → 2026-04-29 EOD
**To**: next C11 session (C11-2 hoặc Opus orchestrator)
**Status**: Phase 4 done — 4 workflows new + 4 lessons + 23 FB tokens imported. **1 BUG ACTIVE cần ưu tiên fix**.

---

## ⚠️ TASK ƯU TIÊN #1 — CARE-CUSTOMER-24H-FACEBOOK-CHATBOT lại lỗi

**Workflow ID**: `HZmDAJ4CTMf1UP5R` (active)
**Status 24h gần nhất**: **109 error / 6 waiting / 0 success** = 100% fail

**Symptom**:
- Execution 675163 (29/4 19:58) error 10ms
- Lỗi mới: `ExpressionError: Referenced node doesn't exist`
- KHÁC bug 28/4 (đã fix `lay_lichsu` queryReplacement)

**Root cause đoán**:
- Có node bị rename/delete → expression trong node downstream trỏ sai (vd `$node["lichsu_trochuyen"]` trong khi node đã đổi tên)
- HOẶC Letri sửa thêm gì đó làm break expression chain

**Action C11-2**:
1. Query execution_data 675163 deep để tìm node nào có ExpressionError
2. Compare workflow JSON state với HEAD trước (28/4 fix lay_lichsu)
3. Fix qua n8n UI
4. Verify execution mới `success`
5. Append TASK_LOG `C11-CARE24H-FIX-{date}` + lesson nếu pattern mới

**Reference**: lesson `docs/lessons-learned/n8n/2026-04-28-postgres-queryreplacement-array-trap.md` (bug trước, đã fix nhưng pattern tương tự "schema/node refactor break expression")

---

## 📋 ĐỌC BẮT BUỘC TRƯỚC KHI ACTION (6 file)

1. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md`
2. `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/mandates/MANDATE-C11-N8N-AUTOMATION.md`
3. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_n8n_ceo_save_path.md`
4. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_credential_never_in_chat.md`
5. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_ceo_must_audit_before_code.md`
6. **File này** + handover trước `HANDOVER-C11-20260423-EOD.md`

---

## ✅ Work hoàn thành phiên này (3 ngày 26-29/4)

### C11-001 (retroactive) — SPAM-FILTER-FB-V4
- File: `claude/n8n-ceo-automation/flows/SPAM-FILTER-FB-V4.md` (5.3KB spec, 5-layer regex VN)
- TASK_LOG: line 4333 (handover trước đã ghi)
- Status: spec ready, **chưa implement vào V4 active**

### C11-002 — Workflow tư vấn khoá học 4 pages
- File: `claude/pos-system/n8n/workflows/wf-35-fb-tu-van-khoa-hoc-4pages.json` (30 nodes, draft)
- Migration: `0037_fb_post_bulk_content.sql`
- Spec: `orchestrator-ceo/wiki/integration/N8N-35-TU-VAN-KHOA-HOC-SPEC.md`
- TASK_LOG: 4376 (audit), 4489 (amendment), 4565 (deps), 4676 (KẾT_QUẢ)
- Branch: `n8n/002-tu-van-khoa-hoc` commit `02985bd` pushed origin
- **PR pending**: https://github.com/lehuutri28/erp-wecha-pos/pull/new/n8n/002-tu-van-khoa-hoc

### C11-WF002-PR-SPAM-FILTER-001 — wf-36 spam filter standalone
- File: `claude/pos-system/n8n/workflows/wf-36-spam-filter-pre-webhook.json` (8 nodes)
- Status MD: `orchestrator-ceo/ceos/c11-n8n/STATUS-WF002-SPAM.md`
- Pattern: regex 5-layer + OpenAI Moderation FREE fallback
- Cost: $0/month
- TASK_LOG: 6314 (KẾT_QUẢ)

### C11-003 — wf-37 FB get-page-token utility
- File: `claude/pos-system/n8n/workflows/wf-37-fb-get-page-token.json` (7 nodes)
- Branch: `n8n/003-fb-get-page-token` commit **`1910e39`**
- Webhook: `/get-page-token` (callable subworkflow)
- TASK_LOG: line 7925

### C11-004 — wf-38 FB Comment Auto Reply
- File: `claude/pos-system/n8n/workflows/wf-38-fb-comment-auto-reply.json` (20 nodes)
- Migrations: `0038_fb_post_content.sql`, `0039_fb_comment_lead.sql`
- Seed: `fb_post_content_seed.sql` (5 items cho post `1023748563201421`)
- Spec: `orchestrator-ceo/wiki/integration/N8N-38-FB-COMMENT-AUTO-REPLY-SPEC.md`
- Branch: `n8n/004-fb-comment-content` commit **`b2a3b98`**
- TASK_LOG: 7973 (audit), 8003 (KẾT_QUẢ)

### C11-FB-OPS-20260428 — Token import + CARE-24H first fix
- 23 FB page tokens imported vào `fb_pages_config` (16:11 28/4)
- CARE-24H fix bug `lay_lichsu` queryReplacement (28/4) — **NHƯNG LẠI BREAK 29/4** (block #1 ở trên)
- TASK_LOG: line 7888

### Lessons learned ghi (4 files theo IA Section H)

| Date | File | Severity |
|------|------|----------|
| 26/4 | `n8n/2026-04-26-if-strict-bool-trap.md` | High |
| 26/4 | `n8n/_PITFALLS-INDEX.md` (15 pattern gộp) | Mixed |
| 28/4 | `n8n/2026-04-28-postgres-queryreplacement-array-trap.md` | High |
| - | `n8n/README.md` (index updated) | - |
| - | `_PATTERNS.md` (cross-domain placeholder) | - |

---

## 🔄 Pending / In-flight

### Block deploy C11-002 (workflow tu-van)
1. Letri provide 4 page_token qua file → ✅ DONE 28/4 (23 tokens imported)
2. Apply migration `0037_fb_post_bulk_content.sql` → CHƯA
3. Seed content 8 post hot vào `fb_post_bulk_content` → CHƯA (đã có spec)
4. Cross-CEO C3/C5/C7 reply → CHƯA
5. Activate via UI / n8n CLI → CHƯA

### Block deploy C11-003 (wf-37 get-page-token)
1. Opus rsync + n8n CLI import + activate
2. Test curl webhook
3. Letri/Opus approve

### Block deploy C11-004 (wf-38 comment auto-reply)
1. **Letri config FB webhook subscribe field `feed`** ở Meta Developer Console (23 page)
2. **Letri up assets** image/video lên `/opt/pos-system/public/fb-content/`
3. Apply 2 migrations + 1 seed SQL
4. Opus rsync + import + activate
5. Live test 6 sample comments

### CARE-24H bug active 29/4 — TASK ƯU TIÊN #1
Như mô tả trên đầu file. Khả năng cao Letri sửa node nào đó làm break expression chain.

---

## 🔒 Credentials (qua n8n credential ID — KHÔNG paste password)

| Service | n8n credential ID | Name | Purpose |
|---------|------------------|------|---------|
| Postgres n8n DB | `2By0AVeOLdPhXh8P` | Postgres-N8N | Workflow DB |
| Google Vertex AI | `1lvs4wquAQgELQAf` | thaylehuutri (SA) | Gemini Flash/Pro |
| Telegram bot | `12pufKRYmXPSN708` | Telegram-lamhinhdepbot | Hot lead alert |
| n8n_readonly DB | (user) `n8n_readonly` | password lưu file local Mac chmod 600 | C11 readonly query |
| FB page tokens | (DB) `fb_pages_config.page_token` | 23 page imported 28/4 | Runtime lookup |

---

## 📂 Path conventions (tuyệt đối)

| Type | Path |
|------|------|
| Workflow production | `claude/pos-system/n8n/workflows/wf-NN-name.json` |
| Migration SQL | `claude/pos-system/apps/api/src/database/migrations/NNNN_name.sql` |
| Seed SQL | `claude/pos-system/apps/api/src/database/seeds/NAME_seed.sql` |
| Spec MD | `orchestrator-ceo/wiki/integration/N8N-NN-NAME-SPEC.md` |
| Status / handover | `orchestrator-ceo/ceos/c11-n8n/` and `orchestrator-ceo/ceos/handovers/` |
| Lessons learned | `docs/lessons-learned/<domain>/YYYY-MM-DD-<slug>.md` |
| TASK_LOG | `orchestrator-ceo/TASK_LOG.md` (append-only) |

**CẤM**: `/Users/letri/ai-system/`

---

## 🚦 5 Rule tối thượng (vi phạm = Opus REJECT)

1. APPEND TASK_LOG `[C11-NNN AUDIT-PRE-CODE]` TRƯỚC mọi action (10-bước audit)
2. Lưu file ĐÚNG path (4 loại artifact)
3. KHÔNG tự deploy production VPS — qua Opus
4. KHÔNG báo Letri trực tiếp — append TASK_LOG, Opus forward
5. KHÔNG paste credential vào chat / MD / commit

---

## ⛔ Scope OUT — KHÔNG đụng

- `facebook_chatai_V4` production active (233 nodes)
- `feat/wave-*` deploy branches (Opus + C1/C6 quản lý)
- Frontend Next.js (`apps/web/`) — C1/C9
- Backend NestJS modules (`apps/api/src/modules/`) — C2
- Schema migration apply VPS — C6 PLATFORM
- SSH VPS direct cho destructive ops — qua Opus

---

## 📊 Workflow inventory production hiện tại

**ACTIVE** (verified 29/4):
- `facebook_chatai_V4` (HZmDAJ4CTMf1UP5R không phải đây — sửa lại) → ID `z1R33fknY90Olhth` — V4 main chatbot
- `CARE-CUSTOMER-24H-FACEBOOK-CHATBOT` ID `HZmDAJ4CTMf1UP5R` — **BROKEN, cần fix**
- `oa-zalo-chat-ai-vuaantoan` ID `qj3BMFghHn27sa2o`
- (vài flow khác chưa audit)

**INACTIVE / DRAFT** (C11 created):
- `facebook_chatai_quangcao` ID `TFqbKnIKTNPgPxBl` (V5 receiver)
- `facebook_chatai_quangcao copy` ID `BIPCwWX7JcKgc023` (token setup)
- `wf-35-fb-tu-van-khoa-hoc-4pages` (chưa import — local only)
- `wf-36-spam-filter-pre-webhook` (chưa import)
- `wf-37-fb-get-page-token` (chưa import)
- `wf-38-fb-comment-auto-reply` (chưa import)
- `Claude Approval Agent` ID `qNQ9QgxBam9x5lsL` — workflow auto-approve n8n agent

---

## 📋 Next session checklist (C11-2 đọc xong làm)

```
STEP 1: Đọc 6 file kế thừa (mục trên)
STEP 2: grep TASK_LOG.md "C11-" 10 entry gần nhất
STEP 3: Check git status worktree pos-system → confirm clean
STEP 4: Diagnose CARE-24H bug 675163 ExpressionError (TASK #1)
STEP 5: Append [C11-CARE24H-FIX-{date} AUDIT-PRE-CODE] trước fix
STEP 6: Fix qua n8n UI (KHÔNG sửa workflow JSON local trừ khi cần re-export)
STEP 7: Verify execution mới success → ghi lesson nếu pattern mới
STEP 8: Append TASK_LOG KẾT_QUẢ
STEP 9: Tiếp pending items C11-002/003/004 deploy nếu có time
```

---

## 🎯 Commit graph

```
main
  ├── n8n/002-tu-van-khoa-hoc (commit 02985bd) — pushed origin, PR pending
  ├── n8n/003-fb-get-page-token (commit 1910e39) — local only
  └── n8n/004-fb-comment-content (commit b2a3b98) — local only
```

Letri/Opus push 3 branch lên origin nếu muốn PR sau.

---

## 📞 Cross-CEO communication template

Khi cần CEO khác → ghi TASK_LOG entry `[C11-NNN REQUEST-FORWARD]` với block paste-ready. Opus đọc + forward.

VD format:
```markdown
#### REQ-C3 → C3 AI
**Cần từ C3**: ...
**Deadline**: ...
**Block**: ...
**Format output**: ...
```

---

*C11 N8N AUTOMATION — Handover 2026-04-29 EOD*
*Token session ~150k total (Sonnet 4.6 dominant + Haiku cho task small)*
*4 workflows + 2 migrations + 1 seed + 4 lessons + 23 tokens imported + 5 TASK_LOG entries*
