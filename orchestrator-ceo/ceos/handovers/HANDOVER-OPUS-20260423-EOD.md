# HANDOVER — OPUS Orchestrator — 2026-04-23 EOD

> **Session next-day** đọc file này + MEMORY.md + TASK_LOG.md (grep entries 22-23/4) → tiếp việc đầy đủ không mất logic.

## TL;DR (3 phút)

- 23/4 ngày **lớn nhất từ trước tới giờ**: 7+ deploy production thành công + 1 incident final (bundle 7 commit fail build trên VPS)
- Production STABLE cuối ngày = state 09:05 sáng (sau Phase A permission deploy)
- 7 commit MỚI commit local + push GitHub NHƯNG **CHƯA ACTIVE production** (rollback do build fail)
- DB migrations 0036/0037/0038 ĐÃ APPLY (knowledge_categories + password length 255 + media_assets) — không rollback
- 11 CEO active: C1, C2, C5, C6, C7, C9, C10, C11 hoạt động trong ngày
- 1 backup CRON HYBRID Mac local DONE (daily opt-backup + weekly n8n full)
- Setup `/opt/storage/` 9 folders + nginx `/uploads/` alias DONE (storage backend ready)

## Production state cuối ngày (14:30)

| Item | State |
|------|-------|
| Folder VPS | `/opt/pos-system` (= state 09:05 sáng nay từ rollback `pos-system.old-pre-perm-deploy-20260423-090512`) |
| pos-api | ONLINE uptime ~15 phút sau ROLLBACK 14:25, restart counter 55 |
| pos-web | ONLINE uptime ~15 phút, restart counter 1049 |
| `.env` API | DATABASE_URL prod (`pos_user:pos_secure_2026!@localhost:5433/pos_db`) |
| DB migration applied | 0030/31/32/33 (Sprint 4) + 0034 (knowledge_permissions) + 0035 (ai_closing_log n8n DB) + 0036 (knowledge_categories) + 0037 (password length 255) + 0038 (media_assets) |
| Nginx | Patch `/uploads/` alias `/opt/storage/` (live, smoke `https://erp.wecha.vn/uploads/test.txt` HTTP 200 đã verify) |
| `/opt/storage/` | 9 folders ready (products/courses/marketing/customers/employees/banner/n8n-bulk/thumb/medium), chown 1000:1000 |
| Disk VPS | 89GB, **34GB trống** (đã cleanup 9.5GB backup cũ) |

## ✅ Deploy thành công hôm nay (7 lần)

1. **09:09** Bundle PERM-WILDCARD fix (3 tier) + KB Categories + Header UX + LMS-MENUS + POS close — 5 commit
2. **09:19** Fix `.env.local` `NEXT_PUBLIC_API_URL` từ DEV → prod (rebuild web)
3. **11:00** Fix login lehuuthuong1992@gmail.com (SQL hash bcrypt qua psql heredoc — fix shell strip $ bug)
4. **11:30** Cleanup 9.5GB backup VPS cũ (folder pos-system.old-* + broken-* + pre-upgrade-*)
5. **11:33** N8N backup full (106 workflow + 47 cred + DB dump 655M) → sync Mac
6. **12:00** Bundle B deploy (3 commit C1: 042e6ea password fix + d35bae8 dialog + c4ac6c4 roles patch + migration 0037)
7. **12:10** Setup `/opt/storage/` + nginx `/uploads/` alias

## ❌ INCIDENT 14:15-14:25 — Bundle final FAIL

**Trigger**: Letri "LÀM XONG UP MỘT LẦN NGHỈ NGƠI TÍ"

**Plan**: deploy 7 commit (e00f969 email + 1051daa header regression + 500e9e5 branches + 74a79e7 media + ...)

**Failure**:
- 14:16 Migration 0038 media_assets applied OK
- 14:16 `pnpm install --filter api` (cài sharp + multer) → BREAK apps/web node_modules
- 14:17 `pnpm --filter api build` FAIL workspace conflict
- 14:17 `cd apps/api && pnpm build` direct OK
- 14:18 `pnpm build` web FAIL **31798 TS errors** (`Cannot find namespace 'React'`, `next/dist module missing`)
- 14:24 ROLLBACK folder full → state 09:05 OK

**Root cause**:
1. `pnpm install --filter X` trên VPS workspace reset root lockfile
2. Build pnpm workspace với `--filter` gây TS resolution conflict
3. VPS có thể thiếu native deps cho sharp build

## 7 commit ĐÃ commit GitHub nhưng CHƯA ACTIVE production

```
74a79e7 feat(media): Media Library module — local VPS storage
042e6ea fix(users): password truncate bug — CRITICAL
c4ac6c4 fix(users): PATCH /users/:id gửi roles field
d35bae8 feat(ui): DIALOG SYSTEM phase 1 — ConfirmDialog + AlertToast
500e9e5 fix(branches): add CSDL dropdown + databaseId in form
e00f969 fix(users): add Email field vào Edit modal (quick fix)
1051daa fix(header+sidebar): mobile bottom bar hide POS + Wiki Hệ Thống visible
```

→ **Mai re-deploy ưu tiên cao**.

## 11 CEO status (EOD 23/4)

| CEO | Hôm nay | Pending mai |
|-----|---------|-------------|
| C1 Commerce | ✅ 6 commit (perm + kb cat + header + email + branches + dialog + roles + password) | Re-deploy 7 commit qua strategy mới |
| C2 Integration | ✅ Phase 2 Unblock + Media Library (BE T1+T2 + FE T4) commit 74a79e7 | T5 wire MediaPicker vào products/courses, sharp install fix |
| C3 AI | 💤 Idle | Wake mai cho C11 flow tư vấn (Gemini prompt) |
| C4 Finance | 💤 Idle | — |
| C5 People | 💤 Idle | Wake mai cho C11 LMS course catalog endpoint |
| C6 Platform | ✅ Backup CRON HYBRID + storage setup + nginx patch | Fix deploy strategy pnpm workspace + sharp pre-install |
| C7 Knowledge | 💤 Idle (Phase 1 done) | Phase 2 KB content extend |
| C8 QA | 💤 Idle | Test 10-checklist sau re-deploy |
| C9 UX | ✅ DIALOG-SYSTEM (797) + USERS-FORM-FULL (811) + KB-CATEGORIES + HEADER-CONTEXT spec | Idle (broadcast PASSION-LINK-v2 chờ Letri) |
| C10 Manufacturing | 🔄 Worker A im lặng + Worker B done (commit dd9f9af) | Letri check Worker A status |
| C11 N8N | ✅ C11-001 SPAM filter + C11-002 flow tư vấn 4 pages (commit 02985bd) | Tạo PR n8n/002 + C11-004 daily revenue cron fix |

## ⏸️ Pending Letri quyết mai (queue 8 items)

1. **C6 fix deploy strategy** (root cause incident final) — forward C6 brief
2. **Re-deploy 7 commit bundle** qua strategy mới
3. **C11 PR creation** — branch `n8n/002-tu-van-khoa-hoc` (Letri gõ 1/2/3 — Letri đi ngủ chưa quyết)
4. **C10 Worker A status** — Letri gõ `[A-DONE <commit>] / [A-RUNNING] / [A-DEAD] / [A-SKIP]`
5. **C2 T5 MediaPicker integration** vào products/courses (cần Letri confirm)
6. **PASSION-LINK-v2 broadcast** approve (C9 spec 605 dòng cho 11 CEO)
7. **C11 4 page_token FB** — Letri lấy từ Business Manager (~1h)
8. **Letri đổi password** lehuutri@vuaantoan.com (đã leak trong chat hôm qua + nay)

## 📚 Memory ban hành 22-23/4 (8 file)

```
memory/feedback_opus_orchestrate_only_strict.md (22/4)
memory/feedback_ceo_must_audit_before_code.md (22/4)
memory/feedback_credential_never_in_chat.md (22/4)
memory/feedback_n8n_ceo_save_path.md (22/4)
memory/feedback_vps_env_protection.md (22/4)
memory/feedback_nextjs_no_rsync_cross_machine.md (22/4)
memory/feedback_backup_restore_guide.md (23/4)
[memory cần tạo mai] feedback_pnpm_workspace_deploy_strategy.md
```

## 🆕 Files quan trọng mới hôm nay

- `~/Backups/erp-vps/` — 1.3GB backup Mac local (cron HYBRID active)
- `/opt/storage/` 9 folders trên VPS
- Nginx `/uploads/` alias config (backup cũ ở `/opt/backup/nginx-erp-wecha-20260423-121043.conf`)
- Migration 0036/0037/0038 đã apply DB
- File `~/.local/bin/backup-vps-{daily,weekly-n8n}.sh` (Letri tự setup launchd)
- `apps/api/src/modules/media/` (BE Media Library, 9 files)
- `apps/web/src/app/(dashboard)/admin/media/` (FE Media gallery + upload, 7 files)

## 🚨 Backup forensic (giữ 7 ngày)

```
/opt/pos-system.broken-bundle-final-20260423-141552  (state hư build cuối ngày)
/opt/pos-system.old-pre-perm-deploy-20260423-090512  (state 09:05 = current production)
/opt/pos-system.old-20260421-164915                  (state 21/4 16:49 — fallback xa)
/opt/backup/env-pre-bundle-final-20260423-141536.env
/opt/backup/pos_db-pre-bundle-final-20260423-141536.sql (8.5MB)
/opt/backup/n8n-full-20260423-113256/ (full n8n state)
/opt/backup/web-env-pre-fix-20260423-091940.env
~/Backups/erp-vps/opt-backup/ + n8n-weekly-20260423-113256/ (Mac)
```

## 🎯 Next-day workflow Opus mới

```
1. Đọc file này + MEMORY.md
2. Đọc memory mới (8 rule strict — đặc biệt feedback_opus_orchestrate_only_strict)
3. Grep TASK_LOG entries 22-23/4 + 24/4 (xem có entry CEO nào append không)
4. Check production state: 
   ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web' && curl -sI https://erp.wecha.vn/api/health"
5. Forward Letri queue 8 pending items
6. Wait Letri trigger task
```

## ⚠️ Rule strict cho session Opus mới

1. **KHÔNG tự dispatch worker code** (vi phạm INCIDENT-OPUS-001 22/4) — trừ task <50 dòng + KHÔNG đụng production
2. **KHÔNG edit `.env` mà không Letri approve explicit** (vi phạm INCIDENT-ENV-EDIT 22/4)
3. **KHÔNG rsync `.next` cross-machine** (vi phạm INCIDENT-NEXTJS-RSYNC 22/4)
4. **KHÔNG `pnpm install --filter X` trên VPS** (vi phạm INCIDENT-BUNDLE-FINAL 23/4)
5. **PHẢI verify `dist/main.js` EXISTS** trước rsync (Rule 5)
6. **PHẢI backup `.env` trước mọi edit** + `pg_dump` trước migration
7. **CREDENTIAL never paste chat** — qua file `~/.claude/secrets/<name>.env` chmod 600
8. **CEO phải apply 10-bước AUDIT-PRE-CODE** (memory feedback_ceo_must_audit_before_code.md)

## 📊 Token + cost EOD

- Opus session 23/4: **~78% context** (1M × 0.78 = ~780k)
- Cost ước: $25-30 quota Max 20x ngày này
- 4 incident, 7 deploy, 11 CEO active — record cao
- Backup 1.3GB Mac local + 8 memory rule + 1 mandate

## 🔗 Ref files

- `MEMORY.md`: index tất cả memory
- `MANDATE-C10-MANUFACTURING.md`, `MANDATE-C11-N8N-AUTOMATION.md`: 2 mandate mới hôm 22/4
- `wiki/DESIGN-SPEC-DIALOG-SYSTEM-v1.md` (797 dòng C9 spec)
- `wiki/DESIGN-SPEC-USERS-FORM-FULL-v1.md` (811 dòng C9 spec)
- `wiki/DESIGN-SPEC-KB-CATEGORIES-v1.md` (535 dòng)
- `wiki/DESIGN-SPEC-HEADER-CONTEXT-v1.md` (485 dòng)
- `wiki/manufacturing/C10-DESIGN-SPEC-MANUFACTURING-v1.md` (1,558 dòng)
- `wiki/integration/N8N-35-TU-VAN-KHOA-HOC-SPEC.md` (C11-002)
- `wiki/integration/C2-FB-ADS-WAR-ROOM-PHASE1-PLAN.md` (C2 phase 1)
- `feedback_backup_restore_guide.md` (8-step restore)

---

*HANDOVER v2.0 EOD 23/4. Session new Opus đọc file này + MEMORY.md + grep TASK_LOG = tiếp việc đầy đủ.*
