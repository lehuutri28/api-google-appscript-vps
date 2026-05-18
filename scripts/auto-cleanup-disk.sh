#!/usr/bin/env bash
# auto-cleanup-disk.sh v2 — dọn ổ cứng VPS qua SSH remote
# Chạy: cron 0 */6 * * * trên Macbook (mỗi 6 giờ) HOẶC trước mỗi safe-deploy.sh
# Retention: 48h cho backup tar + .old folders, 7d cho .broken folders
# Memory rule: feedback_check_disk_before_deploy.md ⭐⭐⭐⭐⭐
# Wave 10 18/5/2026 — disk tăng nhanh 54→58% sau 2 deploy, cần dọn mạnh hơn
#
# THAY ĐỔI v2 vs v1:
#   - v1: chạy TRỰC TIẾP trên VPS, có threshold 85%, cron 03:00 hằng ngày
#   - v2: chạy SSH remote từ Macbook, không threshold (dọn luôn), cron */6h
#   - v2: retention rút xuống 48h (vs 7-14d), pm2 threshold tăng 200MB (vs 100MB)
#   - v2: BEFORE/AFTER % disk hiển thị rõ
#   - v2: KHÔNG docker volume prune (CẤM động n8n volume)
#
# SAFETY:
#   - KHÔNG xoá /opt/pos-system current (chỉ .old-* và .broken-*)
#   - KHÔNG xoá node_modules / .env
#   - KHÔNG docker volume prune
#   - Nếu SSH fail → exit 1 ngay, không thực thi tiếp

set -euo pipefail

VPS="root@157.10.199.124"
RETENTION_HOURS=48
RETENTION_BROKEN_DAYS=7
PM2_LOG_MAX_MB=200
PM2_LOG_TRUNCATE_TO_MB=50
NPM_CACHE_MAX_MB=5000

echo "════════════════════════════════════════"
echo "  auto-cleanup-disk.sh v2 — $(date '+%F %T')"
echo "  VPS: $VPS | retention=${RETENTION_HOURS}h broken=${RETENTION_BROKEN_DAYS}d"
echo "════════════════════════════════════════"

# Trạng thái trước dọn — SSH test + lấy BEFORE %
echo ""
echo "[BEFORE]"
BEFORE=$(ssh -o ConnectTimeout=8 "$VPS" "df / | tail -1 | awk '{print \$5}' | tr -d '%'" 2>/dev/null || echo "")
if [ -z "$BEFORE" ]; then
  echo "ERR: không SSH được vào VPS — abort (không xoá gì)"
  exit 1
fi
ssh "$VPS" "df -h / | head -2"

echo ""
echo "[STEP 1] Dọn backup tar.gz > ${RETENTION_HOURS}h trong /opt/backup"
DELETED_TAR=$(ssh "$VPS" "
  COUNT=0
  find /opt/backup -type f -name '*.tar.gz' -mmin +$((RETENTION_HOURS * 60)) -print -delete 2>/dev/null && COUNT=\$?
  find /opt/backup -type f -name 'db-pre-*.sql*' -mmin +$((RETENTION_HOURS * 60)) -print -delete 2>/dev/null || true
  echo \$COUNT
" 2>/dev/null || echo "0")
echo "  → xoá các file tar > ${RETENTION_HOURS}h"

echo ""
echo "[STEP 2] Dọn folder /opt/pos-system.old-* > ${RETENTION_HOURS}h"
ssh "$VPS" "
  find /opt -maxdepth 1 -type d -name 'pos-system.old-*' -mmin +$((RETENTION_HOURS * 60)) -print 2>/dev/null | while read -r d; do
    echo \"  xoá: \$d\"
    rm -rf \"\$d\"
  done
  echo 'STEP 2 done'
" 2>/dev/null

echo ""
echo "[STEP 3] Dọn folder /opt/pos-system.broken-* > ${RETENTION_BROKEN_DAYS}d"
ssh "$VPS" "
  find /opt -maxdepth 1 -type d -name 'pos-system.broken-*' -mtime +${RETENTION_BROKEN_DAYS} -print 2>/dev/null | while read -r d; do
    echo \"  xoá: \$d\"
    rm -rf \"\$d\"
  done
  echo 'STEP 3 done'
" 2>/dev/null

echo ""
echo "[STEP 4] Truncate pm2 logs > ${PM2_LOG_MAX_MB}MB về ${PM2_LOG_TRUNCATE_TO_MB}MB"
ssh "$VPS" "
  if [ -d /root/.pm2/logs ]; then
    find /root/.pm2/logs -type f -name '*.log' -size +${PM2_LOG_MAX_MB}M -print 2>/dev/null | while read -r f; do
      echo \"  truncate: \$f\"
      truncate -s ${PM2_LOG_TRUNCATE_TO_MB}M \"\$f\"
    done
    echo 'STEP 4 done'
  else
    echo 'STEP 4 skip — /root/.pm2/logs không tồn tại'
  fi
" 2>/dev/null

echo ""
echo "[STEP 5] Clean npm cache nếu > ${NPM_CACHE_MAX_MB}MB"
ssh "$VPS" "
  if [ -d /root/.npm ]; then
    SIZE=\$(du -sm /root/.npm 2>/dev/null | cut -f1)
    if [ \"\$SIZE\" -gt ${NPM_CACHE_MAX_MB} ]; then
      echo \"  npm cache \${SIZE}MB > ${NPM_CACHE_MAX_MB}MB — cleaning ...\"
      npm cache clean --force 2>&1 | tail -2
      echo \"  → cleaned npm cache (was \${SIZE}MB)\"
    else
      echo \"  → npm cache OK (\${SIZE}MB <= ${NPM_CACHE_MAX_MB}MB)\"
    fi
  else
    echo '  → /root/.npm không tồn tại, skip'
  fi
" 2>/dev/null

echo ""
echo "[STEP 6] Vacuum systemd journal giữ 7 ngày"
ssh "$VPS" "journalctl --vacuum-time=7d 2>&1 | tail -2" 2>/dev/null || echo "  (journalctl skip)"

# Trạng thái sau dọn
echo ""
echo "[AFTER]"
AFTER=$(ssh "$VPS" "df / | tail -1 | awk '{print \$5}' | tr -d '%'" 2>/dev/null || echo "?")
ssh "$VPS" "df -h / | head -2"

echo ""
echo "════════════════════════════════════════"
echo "  KẾT QUẢ: ${BEFORE}% → ${AFTER}%"
if [ "$AFTER" != "?" ]; then
  FREED=$((BEFORE - AFTER))
  echo "  Freed: ${FREED}%"
fi
echo "════════════════════════════════════════"
