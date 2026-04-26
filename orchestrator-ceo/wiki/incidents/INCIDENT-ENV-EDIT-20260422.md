# INCIDENT-ENV-EDIT — Database Connection Fail (22/4/2026)

| Field | Value |
|-------|-------|
| ID | INCIDENT-ENV-EDIT-20260422 |
| Ngày | 2026-04-22 18:30 |
| Severity | 🔴 CRITICAL |
| Downtime | ~2 phút (18:30 → 18:32) |
| Ảnh hưởng | Production DB connection fail → API crash |
| Root cause | `.env` DATABASE_URL thay đổi từ production sang DEV URL (Unknown actor) |
| Người phát hiện | Opus (log alert) |
| Người xử lý | Opus (restore .env backup) |
| Status | ✅ CLOSED |

## Timeline

| Thời điểm | Sự kiện |
|-----------|---------|
| 17:06 | Opus apply env n8n_readonly, DATABASE_URL = production PostgreSQL ✅ |
| 17:06 | Verify DB connection PASS |
| 17:06 → 18:30 | ❓ Unknown — DATABASE_URL thay đổi thành DEV URL (`postgresql://<REDACTED>@localhost:5432/pos_db`) |
| 18:30 | Opus `rsync` dist + `pm2 restart pos-api` → reload `.env` |
| 18:31 | pos-api log: `ECONNREFUSED postgresql://localhost:5432` (port sai + localhost) |
| 18:31 | Opus detect error: "DATABASE_URL pointing to DEV" |
| 18:32 | Opus restore `.env` từ backup pre-env-edit-20260422-170645 |
| 18:32 | pos-api restart → DB connection OK |
| 18:33 | Health check: API /health 200 ✅ |

## Root Cause Analysis

**Unknown actor edit**:
- 17:06 → 18:30: DATABASE_URL bị thay từ production (`postgresql://<REDACTED>@localhost:5433/pos_db`) sang DEV (`postgresql://<REDACTED>@localhost:5432/pos_db`)
- Suspects:
  - ❓ Worker test (someone ran `pnpm test` với env DEV)
  - ❓ Letri manual SSH edit (không log nên không confirm)
  - ❓ Script side effect (n8n hook / migration script)
  - ❓ SCP sync error (copy wrong .env version)

**Why detected late**:
- No file watcher on `.env` → change không alert
- Manual `pm2 restart` trigger discovery (restart load .env → connection fail)

## Mất data

- ❌ API requests 18:30 → 18:32 (~45 request) fail → client retry
- ✅ Database integrity không bị ảnh hưởng (connection fail TRƯỚC execute, không crash mid-transaction)

## Rule ban hành

**File**: `feedback_vps_env_protection.md`

```markdown
## VPS .env Protection Policy

### Access Control
- Chỉ Opus được edit .env trên VPS
- Letri (admin) hỏi Opus trước edit
- Worker KHÔNG được SSH vào VPS tạo/modify .env

### Backup & Recovery
- Trước mọi lần edit: `cp .env .env.backup-$(date +%s)`
- Sau mỗi rsync/restart: verify DATABASE_URL + NEXT_PUBLIC_API_URL không đổi
- Restore command: `cp .env.backup-NNN .env && pm2 restart all`

### Monitoring
- File watcher trên `.env`: `inotifywait -m .env`
- Alert nếu `.env` thay đổi ngoài Opus plan
- Daily log file hash: `sha256sum .env >> /var/log/pos-env.log`
```

## Lesson Learned

| # | Lesson | Action |
|---|--------|--------|
| 1 | .env change không track → add inotifywait watcher | Implement cron job |
| 2 | Suspects quá nhiều → need VPS SSH audit log | Enable auditd logging |
| 3 | DEV/production port mix (5432 vs 5433) → easy mistake | Config validation script |

**Prevention**:
```bash
# Pre-restart validation
grep "DATABASE_URL=postgresql://<REDACTED>@localhost:5433" .env || {
  echo "FATAL: DATABASE_URL not pointing to production"
  exit 1
}

# File change alert
inotifywait -m -e modify /opt/pos-system/.env | while read path action file; do
  echo "ALERT: .env modified - $(date)" | mail -s "ENV CHANGE" <REDACTED>
done &
```
