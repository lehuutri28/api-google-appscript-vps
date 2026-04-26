# 🌙 HANDOVER OPUS EOD 2026-04-23 — FULL DETAILED

> **Session Opus mới (24/4)**: paste snippet cuối file → đọc 4 file → confirm 10 dòng → tiếp việc đầy đủ.

---

## 🏗️ KIẾN TRÚC HỆ THỐNG (overview)

### Stack production
```
VPS Vultr 157.10.199.124 (Ubuntu 22.04, 89GB disk, 34GB free)
├── pos-api (NestJS port 4000)         ← BE ERP
├── pos-web (Next.js 14.2.35 port 3000) ← FE ERP
├── postgres (host port 5433)          ← DB pos_db
├── n8n (docker root-n8n-1, port 5678) ← workflow automation
├── n8n-postgres16 (docker)            ← DB n8n riêng
├── nginx (https://erp.wecha.vn + /api + /uploads/)
├── pm2 (process manager pos-api + pos-web)
└── /opt/storage/ (media files, 9 categories)
```

### Code structure
```
/opt/pos-system/                       (production VPS)
├── apps/
│   ├── api/                           ← NestJS BE
│   │   ├── src/modules/{auth, users, knowledge, manufacturing, media, ...}
│   │   ├── src/database/schema/*.ts   ← Drizzle ORM
│   │   ├── src/database/migrations/*.sql
│   │   ├── dist/main.js               ← BUILD OUTPUT (Rule 5: PHẢI EXISTS)
│   │   └── .env                       ← prod credentials (chỉ Opus edit)
│   └── web/                           ← Next.js FE
│       ├── src/app/(dashboard)/admin/*  ← admin pages
│       ├── src/app/pos/*              ← POS pages
│       ├── src/components/{header, sidebar, ui/*}
│       └── .next/                     ← BUILD OUTPUT (KHÔNG rsync cross-machine)
├── n8n/workflows/wf-NN-name.json      ← workflow JSON
└── package.json + pnpm-workspace.yaml
```

### Local Mac
```
/Users/letri/Projects/erp-project/claude/pos-system/  ← source code (giống VPS)
/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/  ← Opus memory
/Users/letri/.claude/secrets/                          ← credential files (chmod 600)
~/Backups/erp-vps/                                     ← backup VPS (1.3GB)
~/.local/bin/backup-vps-{daily,weekly-n8n}.sh         ← cron scripts
~/Library/LaunchAgents/com.wecha.backup-{daily,weekly-n8n}.plist  ← launchd
```

---

## 👥 11 CEO architecture (scope rõ ràng)

| CEO | Mã | Scope | Mandate path |
|-----|----|----|------|
| Commerce | C1 | POS, Products, Orders, Customers, Inventory cũ, FE general | `MANDATE-C1-COMMERCE.md` |
| Integration | C2 | Marketplace (Shopee/Lazada/Tiki), Payment, Shipping, MISA, Zalo OA, **Media Library** | `MANDATE-C2-INTEGRATION.md` |
| AI | C3 | Chatbot V3, RAG, Vertex AI Gemini, FnB Advisor | `MANDATE-C3-AI.md` |
| Finance | C4 | Kế toán kép, eInvoice, payments, debts, MISA sync | `MANDATE-C4-FINANCE.md` |
| People | C5 | HR (8 mod), LMS Khách (Passion Link) + Nội bộ, Workplace, Training BOM | `MANDATE-C5-PEOPLE.md` |
| Platform | C6 | VPS, Docker, nginx, pm2, deploy, monitoring, multi-tenant | `MANDATE-C6-PLATFORM.md` |
| Knowledge | C7 | Wiki KB, SOP, Second Brain, Knowledge graph | `MANDATE-C7-KNOWLEDGE.md` |
| QA | C8 | Test plan, smoke, regression, 10-checklist UX Navigation | `MANDATE-C8-QA.md` |
| UX | C9 | Audit UI Playwright, design tokens, wireframe spec, **KHÔNG tự code FE** | `MANDATE-C9-UX.md` |
| Manufacturing | C10 | BOM multi-level, MRP, QC, Materials, Equipment, Production orders Vua An Toàn | `MANDATE-C10-MANUFACTURING.md` (mới 22/4) |
| N8N | C11 | Workflow design, custom node, AI agent qua n8n, webhook FB/Zalo, cron, spam filter | `MANDATE-C11-N8N-AUTOMATION.md` (mới 22/4) |

**Opus orchestrator**: điều phối 11 CEO + up VPS + KHÔNG dispatch worker code.

---

## 🚨 8 RULE STRICT (vi phạm = INCIDENT)

| # | Rule | Memory file | Hậu quả nếu vi phạm |
|---|------|-------------|---------------------|
| 1 | **Opus orchestrate-only**, KHÔNG dispatch worker code/build | `feedback_opus_orchestrate_only_strict.md` | INCIDENT-OPUS-001 22/4: mất login 38 phút |
| 2 | **CEO PHẢI 10-bước AUDIT-PRE-CODE** | `feedback_ceo_must_audit_before_code.md` | Trùng feature, xoá nhầm, refactor lặp |
| 3 | **CREDENTIAL never paste chat/MD/commit** | `feedback_credential_never_in_chat.md` | INCIDENT 22/4: password lehuuthuong leak chat (đã rotate) |
| 4 | **N8N save đúng path conventions** | `feedback_n8n_ceo_save_path.md` | INCIDENT 22/4: SPAM filter save sai chỗ /Users/letri/ai-system/ |
| 5 | **Chỉ Opus edit `.env` VPS, CEO không** | `feedback_vps_env_protection.md` | INCIDENT-ENV-EDIT 22/4: .env DATABASE_URL bị đổi DEV → crash 2 phút |
| 6 | **Next.js `.next` KHÔNG rsync cross-machine** | `feedback_nextjs_no_rsync_cross_machine.md` | INCIDENT-NEXTJS-RSYNC 22/4: UI chết 5 phút |
| 7 | **PNPM workspace KHÔNG `--filter` trên VPS** | `feedback_pnpm_workspace_deploy_strategy.md` | INCIDENT-BUNDLE-FINAL 23/4: 31798 TS errors → mất 7 commit |
| 8 | **Backup BẮT BUỘC trước mọi deploy/migration** | `feedback_deploy_must_backup.md` | Sprint 4 21/4: rollback chỉ về bản cũ rất xa |

→ Đọc TẤT CẢ 8 file memory trên TRƯỚC khi action production.

---

## 📊 4 INCIDENT trong 2 ngày (22-23/4)

### Incident 1 — INCIDENT-OPUS-001 (22/4 14:30→15:08)
- **Cause**: Opus tự dispatch worker rebuild → rsync `--delete dist/` wipe → mất login admin
- **Recovery**: 38 phút (rollback folder)
- **Lesson**: Opus chỉ orchestrate, KHÔNG dispatch worker code

### Incident 2 — INCIDENT-ENV-EDIT (22/4 18:30→18:32)
- **Cause**: `.env` DATABASE_URL bị edit thành DEV URL bởi ai đó (forensic chưa rõ)
- **Recovery**: 2 phút (sed restore + restart)
- **Lesson**: Chỉ Opus edit .env, audit log mọi edit

### Incident 3 — INCIDENT-NEXTJS-RSYNC (22/4 18:55→19:01)
- **Cause**: Rsync `.next` từ Mac local lên VPS — Next.js bake absolute Mac path → render fail
- **Recovery**: 5 phút (restore .next backup)
- **Lesson**: Build Next.js TRÊN VPS hoặc dùng `output: 'standalone'`

### Incident 4 — INCIDENT-BUNDLE-FINAL (23/4 14:15→14:25)
- **Cause**: `pnpm install --filter api` break workspace → 31798 TS errors khi build web
- **Recovery**: 10 phút (rollback folder full)
- **Lesson**: KHÔNG dùng `--filter` trên VPS workspace

→ Mỗi incident PHẢI có rule mới trong memory để CEO sau không lặp.

---

## ✅ 7 COMMIT pending re-deploy mai (CRITICAL)

```
74a79e7 feat(media): Media Library module — local VPS storage
042e6ea fix(users): password truncate bug — CRITICAL  
c4ac6c4 fix(users): PATCH /users/:id gửi roles field
d35bae8 feat(ui): DIALOG SYSTEM phase 1 — ConfirmDialog + AlertToast
500e9e5 fix(branches): add CSDL dropdown + databaseId in form
e00f969 fix(users): add Email field vào Edit modal (quick fix)
1051daa fix(header+sidebar): mobile bottom bar hide POS + Wiki Hệ Thống visible
```

→ Đã push GitHub branch `fix/mobile-regression-sprint3-v2`
→ DB migration 0036/0037/0038 đã apply (không cần apply lại)
→ Cần fix deploy strategy (Strategy A từ memory `feedback_pnpm_workspace_deploy_strategy.md`)

---

## 📂 Backup forensic (giữ 7 ngày)

### Trên VPS
```
/opt/pos-system.broken-bundle-final-20260423-141552  (state hư build cuối 23/4)
/opt/pos-system.old-pre-perm-deploy-20260423-090512  (state 09:05 23/4 = current production)
/opt/pos-system.old-20260421-164915                  (state 21/4 16:49 fallback xa)

/opt/backup/n8n-full-20260423-113256/                (full n8n: 106 workflow + 47 cred + DB dump 655M)
/opt/backup/env-pre-bundle-final-20260423-141536.env (.env trước incident final)
/opt/backup/pos_db-pre-bundle-final-20260423-141536.sql (DB backup 8.5MB)
/opt/backup/web-env-pre-fix-20260423-091940.env      (.env.local web fix DEV→prod)
/opt/backup/nginx-erp-wecha-20260423-121043.conf     (nginx pre-/uploads/ patch)
/opt/backup/sprint4-pos-system-20260421-185630.tar.gz (111MB)
```

### Trên Mac local
```
~/Backups/erp-vps/opt-backup/                        (672 MB, daily sync)
~/Backups/erp-vps/n8n-weekly-20260423-113256/        (673 MB)
Total: 1.3 GB
```

### CRON HYBRID active
- launchd `com.wecha.backup-daily` chạy 23:00 mỗi ngày
- launchd `com.wecha.backup-weekly-n8n` chạy 23:00 Chủ Nhật

---

## 🎯 Pending Letri queue (8 items)

1. **C6 fix deploy strategy** (forward brief — chuyển sang Strategy A/B/C trong memory)
2. **Re-deploy 7 commit bundle** (qua strategy mới)
3. **C11 PR creation** branch `n8n/002-tu-van-khoa-hoc` (Letri quyết: tạo PR / không / dừng)
4. **C10 Worker A status check** (Letri gõ A-DONE/RUNNING/DEAD/SKIP)
5. **C2 T5 MediaPicker integration** vào products/courses
6. **PASSION-LINK-v2 broadcast** approve (C9 spec 605 dòng cho 11 CEO)
7. **C11 4 page_token FB** Letri lấy từ Business Manager (~1h)
8. **Letri đổi password lehuutri@vuaantoan.com** (đã leak trong chat 22+23/4)

---

## 🚀 Workflow next-day session Opus

### Bước 1 — Đọc 4 file kế thừa
```
1. /Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260423-EOD-FULL.md (file này)
3. /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md (grep entries 22-24/4)
4. ALL 8 memory rule strict (đặc biệt feedback_pnpm_workspace_deploy_strategy.md mới hôm nay)
```

### Bước 2 — Verify production state
```bash
ssh root@157.10.199.124 "
pm2 list | grep -E 'pos-api|pos-web'
cd /opt/pos-system && git log --oneline -3
df -h / | head -2
"
curl -sI https://erp.wecha.vn/api/health
```

Expected: pos-api uptime tăng từ ~15 phút sau ROLLBACK 14:25, pos-web uptime tương tự, HTTP 200.

### Bước 3 — Grep TASK_LOG mới
```bash
grep -n "^### \[2026-04-24" /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md
```

→ Xem CEO nào append entry overnight.

### Bước 4 — Forward Letri queue 8 pending

→ Letri quyết priority + trigger.

### Bước 5 — Wait Letri trigger

KHÔNG action production trừ Letri explicit `DEPLOY X` / `OPUS APPLY Y` / etc.

---

## 📋 Snippet paste-ready cho session Opus mới (24/4)

```
Bạn là Opus orchestrator session mới ngày 24/4 — kế thừa từ Letri.

ĐỌC 4 FILE THEO THỨ TỰ:

1. /Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260423-EOD-FULL.md
3. /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md (grep "2026-04-2[34]")
4. ALL memory feedback_*.md (8 rule strict, đặc biệt mới hôm 23/4: feedback_pnpm_workspace_deploy_strategy.md)

VERIFY PRODUCTION STATE:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health   # phải HTTP 200

8 RULE STRICT BẮT BUỘC:
1. Opus orchestrate, KHÔNG dispatch worker code/build (INCIDENT-OPUS-001)
2. CEO PHẢI 10-bước AUDIT-PRE-CODE
3. CREDENTIAL never paste chat (INCIDENT 22/4 password leak)
4. N8N save đúng path conventions
5. Chỉ Opus edit .env (INCIDENT-ENV-EDIT)
6. Next.js .next KHÔNG rsync cross-machine (INCIDENT-NEXTJS-RSYNC)
7. PNPM workspace KHÔNG --filter trên VPS (INCIDENT-BUNDLE-FINAL 23/4)
8. Backup BẮT BUỘC trước deploy/migration

11 CEO active (C1-C11). 8 pending Letri queue. 7 commit chờ re-deploy.

CONFIRM (≤10 dòng):
1. Đã đọc 4 file: YES (list path đầy đủ)
2. Hiểu 8 rule strict: YES + nhớ 4 incident
3. Production state: pos-api uptime ?, pos-web uptime ?, HTTP 200
4. Pending queue: 8 items đã nhớ
5. Strategy mai làm trước: ... (recommend C6 fix deploy strategy + re-deploy 7 commit)
6. Block: chờ Letri trigger
7. Sẵn sàng nhận task: YES
```

---

## 💤 Letri đi ngủ — Production STABLE

State 14:30 23/4:
- ✅ pos-api uptime ~15 phút sau ROLLBACK, HTTP 200
- ✅ pos-web uptime ~15 phút, HTTP 200
- ✅ Login OK với credentials current
- ✅ Backup đầy đủ (Mac + VPS, daily/weekly cron)
- ✅ 8 memory rule strict áp dụng
- ✅ 11 CEO mandate active

**Chúc Letri ngủ ngon. Mai 24/4 tỉnh táo làm tiếp 8 pending.**

---

*HANDOVER v3.0 EOD 23/4 — FULL DETAILED. Session new Opus paste snippet trên + đọc 4 file = tiếp việc đầy đủ không lỗi logic.*
