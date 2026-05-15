#!/usr/bin/env bash
# auto-cleanup-disk.sh — tự dọn ổ cứng VPS Wecha khi >85% used
# Chạy: cron 0 3 * * * (mỗi ngày 03:00 sáng VPS giờ Việt)
# Log: /var/log/auto-cleanup.log
#
# Lý do: incident 15/5/2026 12:44 — đĩa 100% full → postgres crash → prod DOWN 502 30 phút.
# Memory rule: feedback_check_disk_before_deploy.md ⭐⭐⭐⭐⭐

set -euo pipefail

LOG=/var/log/auto-cleanup.log
THRESHOLD=85  # % usage trigger cleanup

# 0) Check disk usage / dev/vda1 (root partition)
USED=$(df / | tail -1 | awk '{print $5}' | tr -d '%')

echo "[$(date '+%F %T')] === Auto-cleanup check ===" >> "$LOG"
echo "[$(date '+%F %T')] Disk used: ${USED}%" >> "$LOG"

if [ "$USED" -lt "$THRESHOLD" ]; then
    echo "[$(date '+%F %T')] Below threshold ${THRESHOLD}%, skip cleanup" >> "$LOG"
    exit 0
fi

echo "[$(date '+%F %T')] >= ${THRESHOLD}% — START cleanup" >> "$LOG"

# 1) Xoá .old-* deploy folders >7 ngày trong /opt
#    Match cả `pos-system.old-YYYYMMDD-HHMMSS` và `.old-*` pattern khác
find /opt -maxdepth 2 -type d -name "*.old-*" -mtime +7 -print -exec rm -rf {} + 2>>"$LOG" || true

# 2) Xoá .broken-* deploy folders >3 ngày (failed rollback leftovers)
find /opt -maxdepth 2 -type d -name "*.broken-*" -mtime +3 -print -exec rm -rf {} + 2>>"$LOG" || true

# 3) Xoá tar backup >14 ngày trong /opt/backup hoặc /backup
for BACKUP_DIR in /opt/backup /backup; do
    if [ -d "$BACKUP_DIR" ]; then
        find "$BACKUP_DIR" -name "*.tar.gz" -mtime +14 -print -delete 2>>"$LOG" || true
        find "$BACKUP_DIR" -name "db-pre-*.sql*" -mtime +14 -print -delete 2>>"$LOG" || true
    fi
done

# 4) Vacuum systemd journal giữ 7 ngày
journalctl --vacuum-time=7d 2>>"$LOG" | tail -3 >>"$LOG" || true

# 5) PM2 flush + truncate logs >100MB về 50MB
if command -v pm2 >/dev/null 2>&1; then
    pm2 flush >/dev/null 2>>"$LOG" || true
    if [ -d /root/.pm2/logs ]; then
        find /root/.pm2/logs -size +100M -print -exec truncate -s 50M {} \; 2>>"$LOG" || true
    fi
fi

# 6) Docker prune CHỈ image/container >7 ngày KHÔNG dùng (CẤM động n8n volume)
#    --filter "until=168h" = chỉ xoá thứ >168h (7 ngày) KHÔNG active
#    KHÔNG dùng `docker volume prune` (sẽ xoá n8n state)
if command -v docker >/dev/null 2>&1; then
    docker system prune -af --filter "until=168h" 2>>"$LOG" | tail -3 >>"$LOG" || true
fi

# 7) Apt cache (an toàn, regen được)
if command -v apt-get >/dev/null 2>&1; then
    apt-get clean 2>>"$LOG" || true
fi

# Kết quả
NEW=$(df / | tail -1 | awk '{print $5}' | tr -d '%')
FREED=$((USED - NEW))
echo "[$(date '+%F %T')] Cleanup DONE: ${USED}% → ${NEW}% (freed ${FREED}%)" >> "$LOG"
echo "[$(date '+%F %T')] === End ===" >> "$LOG"
echo "" >> "$LOG"
