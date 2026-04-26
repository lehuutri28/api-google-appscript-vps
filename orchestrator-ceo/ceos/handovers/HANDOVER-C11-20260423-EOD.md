# HANDOVER — C11 N8N AUTOMATION (2026-04-23/24 EOD)

**From**: C11 session 2026-04-22 → 2026-04-24 EOD
**To**: next C11 session (or Opus orchestrator)
**Status**: partial — 2/3 deliverable done, 1 block (worktree busy by other CEO)

---

## 1. Đọc file BẮT BUỘC trước khi action

1. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md`
2. `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/mandates/MANDATE-C11-N8N-AUTOMATION.md`
3. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_n8n_ceo_save_path.md`
4. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_credential_never_in_chat.md`
5. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_ceo_must_audit_before_code.md`
6. `/Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md` (grep `C11-`)

---

## 2. Work complete (đã xong, committed)

### C11-001 — SPAM-FILTER-FB-V4 (spec MD retro)
- File: `claude/n8n-ceo-automation/flows/SPAM-FILTER-FB-V4.md` (5.3KB, 5-layer regex)
- TASK_LOG: line 4333
- **Not committed** (file do Opus move 17:28 22/4, chưa add vào git erp-project repo)

### C11-002 — Workflow tư vấn khoá học 4 pages FB
- File: `claude/pos-system/n8n/workflows/wf-35-fb-tu-van-khoa-hoc-4pages.json` (28KB, 30 nodes, inactive draft)
- File: `claude/pos-system/apps/api/src/database/migrations/0037_fb_post_bulk_content.sql`
- Spec: `orchestrator-ceo/wiki/integration/N8N-35-TU-VAN-KHOA-HOC-SPEC.md` (15 sections)
- TASK_LOG: audit 4376, amendment 4489, cross-CEO 4565, KẾT_QUẢ 4676
- **Commit**: `02985bd` branch `n8n/002-tu-van-khoa-hoc` — pushed origin
- Nội dung: SPAM 5-layer inline + branch burst bulk (ads <24h) / AI chat Gemini flash-lite + hot lead Telegram escalate + ai_closing_log
- Cost target: $0.48/month (98% giảm vs baseline $54)

### C11-WF002-PR-SPAM-FILTER-001 — STATUS + wf-36 spam standalone
- STATUS: `orchestrator-ceo/ceos/c11-n8n/STATUS-WF002-SPAM.md` (6.4KB)
- wf-36 artifact: `orchestrator-ceo/ceos/c11-n8n/artifacts/wf-36-spam-filter-pre-webhook.json` (8 nodes, regex + OpenAI moderation FREE)
- TASK_LOG: brief 5394, KẾT_QUẢ 6314
- **Block move**: worktree `claude/pos-system/` bị `deploy/wave-2-20260424` cherry-pick chiếm → chưa move sang target `n8n/workflows/wf-36-*.json`

---

## 3. In-flight / pending

### C11-003 — Cross-CEO requests (pending Opus forward)
| REQ | CEO | Need | Impact |
|---|---|---|---|
| REQ-C3 | C3 AI | Gemini prompt tư vấn KHTH + JSON schema + 5-10 few-shot VN | WF-002 effectiveness |
| REQ-C5 | C5 LMS | endpoint `GET /lms/courses?active=true&region=...` | Dynamic course data |
| REQ-C7 | C7 KB | endpoint `/knowledge/public` (knowledge_nodes not in n8n DB) | RAG feature |
| REQ-C6 | C6 PLATFORM | apply migration 0037 + static image hosting | Deploy block |
| REQ-C2 | C2 INTEGRATION | confirm Postgres-N8N cred + ai_closing_log — verified ✅ | Formality |
| REQ-Letri | Letri | 4 FB page_token qua file `/tmp/fb-page-tokens.env` chmod 600 | Deploy WF-002 |

TASK_LOG: line 4565 có block paste-ready cho từng CEO.

### C11-004 — Debug Daily Revenue cron (PAUSED)
- Local scan: 3 flow có cron (`01-ceo-morning-brief` 7h, `02-revenue-realtime-monitor` 18h, `07-financial-controller` 21h)
- Suspected: `02-revenue-realtime-monitor.json` — triggerAtHour=18 khớp symptom
- Block: cần Opus chạy 3 query VPS để confirm production workflow + timezone
- TASK_LOG: line 4745 có 3 query paste-ready

---

## 4. Blocks (cần Letri / Opus action)

1. **gh CLI chưa auth** → Letri `gh auth login` OR click URL manual:
   https://github.com/lehuutri28/erp-wecha-pos/pull/new/n8n/002-tu-van-khoa-hoc
   Title + body đã soạn trong session trước (search "Summary" trong chat).

2. **Worktree `claude/pos-system/` bị `deploy/wave-2-20260424` cherry-pick chiếm** (commit 811ebb5 conflict chưa resolve). Ai đó CEO khác đang deploy wave — phải finish hoặc abort trước khi C11 commit tiếp.

3. **4 FB page_token** (scope ngoài brief C11-WF002-PR-SPAM-FILTER-001 theo Opus — chờ Letri khi rảnh).

4. **Apply migration 0037** trên n8n DB — cần Opus hoặc C6.

5. **C11-004 Daily Revenue bug** — cần Opus chạy 3 query VPS (list:workflow + TZ + execution history).

---

## 5. Không động (scope OUT C11 per MANDATE)

- V4 `facebook_chatai_V4` (233 nodes, ACTIVE production) — zero modification
- `deploy/wave-2-20260424` branch — không phải C11 work (5 commits C1 UI + uncommitted C2/C4/C5/C6)
- VPS SSH direct — chỉ qua Opus điều phối
- Frontend / Backend module / Schema migration apply — thuộc C1/C2/C6

---

## 6. Quick-ref credentials n8n (qua ID, KHÔNG paste password)

| Service | n8n credential ID | Name |
|---|---|---|
| Postgres n8n DB | `2By0AVeOLdPhXh8P` | Postgres-N8N |
| Google Vertex AI | `1lvs4wquAQgELQAf` | thaylehuutri (SA, project `project-0c52cf99-38a3-4ef0-869`) |
| Telegram bot | `12pufKRYmXPSN708` | Telegram-lamhinhdepbot |
| n8n readonly DB (ERP) | user `n8n_readonly` — password trong `/tmp/n8n_readonly_password.txt` chmod 600 trên Mac (rotate quarterly) |

---

## 7. Key file paths cheat-sheet

```
Workflow production path:     claude/pos-system/n8n/workflows/wf-NN-name.json
Workflow draft path:          claude/n8n-ceo-automation/flows/draft-NNN-name.json
Spec MD:                      orchestrator-ceo/wiki/integration/N8N-NN-name-SPEC.md
C11 status/handover/artifact: orchestrator-ceo/ceos/c11-n8n/
Migration SQL:                claude/pos-system/apps/api/src/database/migrations/NNNN_name.sql
TASK_LOG:                     orchestrator-ceo/TASK_LOG.md (append-only, grep C11-)
```

Path CẤM: `/Users/letri/ai-system/` (rule `feedback_n8n_ceo_save_path.md`).

---

## 8. Next actions (incoming C11 session)

1. Đọc 6 file bắt buộc (section 1 trên)
2. Check Opus đã forward cross-CEO replies chưa (C3/C5/C7/C6) → tích hợp vào workflow hoặc degrade phase 1
3. Check worktree `deploy/wave-2` cherry-pick xong chưa → nếu clean thì commit `wf-36-spam-filter-pre-webhook.json` từ `artifacts/` sang target `claude/pos-system/n8n/workflows/` trên branch `n8n/002-tu-van-khoa-hoc`
4. Tiếp C11-004 khi Opus reply 3 query VPS
5. PR merge cho `n8n/002-tu-van-khoa-hoc` (chờ Letri / gh auth)

---

## 9. Commitments outstanding

- **ETA WF-002 deploy**: phụ thuộc Letri token + C6 migration
- **ETA wf-36 commit**: phụ thuộc worktree clear
- **ETA C11-004 fix**: 30 phút sau Opus reply

---

*C11 N8N AUTOMATION — Handover 2026-04-23 EOD — Token ~60k total session (Sonnet 4.6 + Haiku 4.5 cho task cuối)*
