# HANDOVER — OPUS Orchestrator — 2026-04-22 EOD (19:00)

> **Session next-day**: đọc file này + MEMORY.md + TASK_LOG.md (grep entries 22/4 + 23/4) → tiếp việc đầy đủ không mất logic.

## TL;DR (2 phút)

- 22/4 là ngày RECORD: **22+ TASK_LOG entry**, 11 CEO active, 7 deploy production thành công
- 2 INCIDENT: (1) Opus tự dispatch worker mất login 38 phút (đã rollback) (2) `.env` bị edit DEV URL → pos-api crash 2 phút (đã restore)
- Architecture: **10 CEO → 11 CEO** (thêm C11 N8N AUTOMATION)
- 4 memory rule mới ban hành (Opus orchestrate-only, audit-before-code, credential-never-chat, n8n-save-path)
- Production stable: pos-api uptime 10m, knowledge_categories table created, KB Categories LIVE, Header UX deploy

## Production state cuối ngày

| Item | State |
|------|-------|
| Folder VPS | `/opt/pos-system` (HEAD `cb2eb7b`, code dist mới C1 commit `7560f22`+`d52e85a`+`d14d7be`+`02985bd`+`37cf4af`) |
| pos-api | ONLINE, uptime 10m, restart counter 37 (đã ổn sau env restore) |
| pos-web | ONLINE, uptime 12m, restart 963 (vẫn loop nhẹ chưa rõ root cause) |
| `.env` API | DATABASE_URL prod restored từ backup `env-pre-n8n-readonly-20260422-170608.env` |
| DB migration applied | 0030, 0031, 0032 (Sprint 4), 0033 (lms_menus), 0034 (knowledge_permissions), 0035 (ai_closing_log trong n8n DB), 0036 (knowledge_categories) |
| Backup VPS folder | `/opt/pos-system.broken-c1deploy-*` (incident #2), `.old-pre-c1deploy-*`, `.broken-INCIDENT-20260422-150251` (incident #1) |

## 11 CEO status (EOD)

| CEO | Status today | In-flight cho mai |
|-----|--------------|-------------------|
| C1 Commerce | ✅ KB Cat + Header + LMS-MENUS done | Bug POS payment close button + LMS-MENUS route mount debug |
| C2 Integration | ✅ Phase 2 Unblock 7/8 | Wire DataSource + register module (untracked files: n8n-db.module + n8n-readonly.datasource + fb-ads-war-room/) |
| C3 AI | 💤 Idle | Wake mai cho C11 flow tư vấn (Gemini prompt design) |
| C4 Finance | 💤 Idle | Wake khi C10 BE schema ready (cost_center mapping) |
| C5 People | 💤 Idle | Wake khi C11 flow tư vấn cần course catalog |
| C6 Platform | ✅ BUILD-DIST fix | Telegram bot token + SMTP + rotate password n8n_readonly + audit ai edit .env |
| C7 Knowledge | ✅ Phase 1 done | Phase 2 permission scoping defer |
| C8 QA | 💤 Idle | Test 10-checklist KB Categories + Header UX sau deploy |
| C9 UX | ✅ 3 spec done | Idle (broadcast PASSION-LINK-v2 chờ Letri approve) |
| C10 Manufacturing | 🔄 Worker A+B FE | Audit 6 asset MFG-PLANT (TASK_LOG entry MFG-PLANT-ASSET đã forward) trước Phase 2 BE |
| C11 N8N | ✅ Onboarded + 2 task | Daily revenue cron debug (vừa giao C11-004) + flow tư vấn 4 pages chờ Letri 4 page_token |

## Code chưa commit (untracked, Letri quyết)

```
apps/api/src/database/n8n-db.module.ts          ← C2 wire DataSource
apps/api/src/database/n8n-readonly.datasource.ts ← C2 
apps/api/src/modules/fb-ads-war-room/            ← C2 skeleton
apps/web/src/app/(dashboard)/admin/materials/    ← C10 Worker A
apps/web/src/components/manufacturing/           ← C10 Worker A
docs/wiki/integration/                           ← C2 wiki
```

## Pending Letri quyết (mai làm)

| # | Task | Letri làm |
|---|------|-----------|
| 1 | Verify browser deploy hôm nay (KB Categories, Header UX, /admin/manufacturing) | 5 phút |
| 2 | Forward C1 fix BUG-POS-PAYMENT-CLOSE (modal đóng) | Mở session C1 |
| 3 | Forward C1 debug `/api/lms/menus` route mount fail | C1 đang in-flight |
| 4 | Approve C2 commit + deploy fb-ads-war-room module | Gõ DEPLOY C2 |
| 5 | Lấy 4 page_token FB Business Manager | 60 phút |
| 6 | Approve broadcast PASSION-LINK-v2 design system | Gõ APPROVE V2 |
| 7 | Approve KIOSK mode POS (defer hoặc enable) | Quyết business |
| 8 | C10 Phase 1 BE schema 0035 manufacturing | Sau Worker A+B done |
| 9 | C11 daily revenue debug + flow tư vấn implement | Sau audit cron |
| 10 | Audit ai đã edit .env (forensic INCIDENT #2) | C6 audit log SSH access |

## Memory mới ban hành (4 file)

```
memory/feedback_opus_orchestrate_only_strict.md
memory/feedback_ceo_must_audit_before_code.md
memory/feedback_credential_never_in_chat.md
memory/feedback_n8n_ceo_save_path.md
```

## Memory cần ban hành mai

1. **`feedback_vps_env_protection.md`** — Chỉ Opus được edit `/opt/pos-system/apps/api/.env`. CEO/worker KHÔNG. Mọi env change qua TASK_LOG REQUEST → Opus action.
2. Update `reference_production_urls.md` — fix password sai cũ (pos_user = `pos_secure_2026!`, n8n owner = `Tri@527448!`)

## Backup forensic (giữ 7 ngày)

- `/opt/backup/env-broken-20260422-183225.env` — state .env DEV URL (forensic incident #2)
- `/opt/backup/env-pre-n8n-readonly-20260422-170608.env` — state đúng prod (restore source)
- `/opt/backup/wiki-deploy-20260422-141755/` — KB tables pre-migration
- `/opt/backup/kb-cat-deploy-20260422-182*/` — knowledge_* pre-0036
- `/tmp/n8n-misplaced-backup-20260422-172747/` — n8n folder sai chỗ
- `/opt/pos-system.broken-INCIDENT-20260422-150251/` — incident #1 broken state
- `/opt/pos-system.broken-c1deploy-20260422-183*/` — incident #2 broken state
- `/opt/pos-system.old-pre-c1deploy-20260422-183011/` — pre-C1 deploy
- `/opt/pos-system.old-pre-dist-fix-20260422-153948/` — pre-BUILD-DIST fix
- `/opt/pos-system.old-20260421-*` — backup hôm qua

→ Letri/C6 dọn folder `.broken-*` > 7 ngày (~28-29/4) để giải phóng disk.

## Workflow next-day session Opus

```
1. Đọc file này + MEMORY.md + TASK_LOG.md (grep entries 22/4 EOD + 23/4)
2. Check production state: pm2 list, /api/health 200, login OK
3. Grep TASK_LOG: tìm entries [C1/C2/C3/.../C11] hôm nay/qua chưa RESOLVED
4. Forward Letri pending decisions list (10 items trên)
5. Apply rule mới: KHÔNG dispatch worker code/edit .env, chỉ orchestrate + up VPS
6. Wait Letri trigger task tiếp theo
```

## Token + Cost EOD

- Opus session hôm nay: ước ~600k context (60% of 1M)
- 22+ TASK_LOG append, 4 memory file, 1 mandate (C11), 1 brief mandate update
- 7 deploy production (WIKI, BUILD-DIST, APPLY ENV, N8N MOVE, 0036 migration, C1 deploy, ENV restore)
- 2 incident, 2 rollback
- Cost ước ~$15-20 quota Max 20x

## Rule kế thừa cho session Opus mới

1. **KHÔNG tự dispatch worker code/sửa app** (vi phạm INCIDENT-OPUS-001)
2. **KHÔNG edit .env hoặc paste credential vào chat** (vi phạm INCIDENT #2 chưa rõ ai)
3. **Chỉ orchestrate + up VPS đã verified artifact** (rsync + pm2 + psql migration)
4. **Forward Letri quyết business**, không tự quyết security/stability
5. **10-bước audit BẮT BUỘC** trước mọi action lớn

---

*Handover v1.0 EOD 22/4. Session new Opus load file này + MEMORY.md + TASK_LOG.md là tiếp việc đầy đủ.*
