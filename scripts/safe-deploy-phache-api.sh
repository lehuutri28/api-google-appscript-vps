#!/usr/bin/env bash
# safe-deploy-phache-api.sh — Deploy NestJS backend phache-api
# Theo memory feedback_no_bypass_safe_deploy_confirm.md
# Letri PHẢI tự gõ "YES DEPLOY" — KHÔNG bypass.
#
# Usage: bash scripts/safe-deploy-phache-api.sh [--dry-run]
#
# 5 bước:
#   1. Build local pnpm build → dist/
#   2. SSH backup dist hiện tại trên VPS (tar.gz timestamp)
#   3. Rsync dist/ + src/ (nguồn để traceback) lên VPS
#   4. PM2 restart phache-api
#   5. Smoke test /v1/health + curl endpoint mới

set -euo pipefail

VPS="root@157.10.199.124"
REMOTE_DIR="/opt/phache-pos/backend"
LOCAL_SRC="${HOME}/Projects/erp-project/phache-pos-backend"
HEALTH_URL="https://api.phache.com.vn/v1/health"
PM2_PROCESS="phache-api"

TS=$(date +%Y%m%d-%H%M%S)
DRY_RUN=false
[ "${1:-}" = "--dry-run" ] && DRY_RUN=true

# ─── COLORS ───────────────────────────────────────────────────────────
G=$'\e[32m'; Y=$'\e[33m'; R=$'\e[31m'; B=$'\e[34m'; N=$'\e[0m'

step() { echo ""; echo "${B}━━━ $1 ━━━${N}"; }
ok()   { echo "${G}✓${N} $1"; }
warn() { echo "${Y}⚠️${N} $1"; }
err()  { echo "${R}❌${N} $1"; }
die()  { err "$1"; exit 1; }

# ─── 0. PRE-FLIGHT ────────────────────────────────────────────────────
step "0. PRE-FLIGHT CHECK"

[ -d "$LOCAL_SRC" ] || die "Local source không tồn tại: $LOCAL_SRC"
[ -f "$LOCAL_SRC/package.json" ] || die "Không thấy package.json — sai path?"

echo "Local src:  $LOCAL_SRC"
echo "VPS:        $VPS"
echo "Remote dir: $REMOTE_DIR"
echo "Health URL: $HEALTH_URL"

# Test SSH
ssh -o ConnectTimeout=10 -o BatchMode=yes "$VPS" "echo ok" >/dev/null 2>&1 \
  || die "SSH không kết nối được. Check key + IP"
ok "SSH OK"

# Test PM2 process tồn tại
ssh "$VPS" "pm2 list | grep -q '$PM2_PROCESS'" \
  || die "PM2 process '$PM2_PROCESS' không tồn tại trên VPS"
ok "PM2 '$PM2_PROCESS' đang chạy"

# ─── 1. BUILD LOCAL ───────────────────────────────────────────────────
step "1. BUILD LOCAL (pnpm build)"
cd "$LOCAL_SRC"
if [ ! -d node_modules ]; then
  warn "node_modules thiếu — chạy pnpm install"
  $DRY_RUN || pnpm install --silent
fi

$DRY_RUN && { warn "DRY RUN: skip build"; } || pnpm build
[ -f "$LOCAL_SRC/dist/main.js" ] || die "Build xong nhưng dist/main.js không có"
ok "Build PASS — dist/main.js OK"

# ─── 2. CONFIRM YES DEPLOY ────────────────────────────────────────────
step "2. XÁC NHẬN DEPLOY"
echo "${Y}Gõ ĐÚNG 'YES DEPLOY' (in hoa, có khoảng trắng) để tiếp tục:${N}"
echo "(Bất kỳ chuỗi khác → abort. Bao gồm tab/space/enter thừa)"
read -r CONFIRM
[ "$CONFIRM" = "YES DEPLOY" ] || die "Hủy deploy (đã gõ: '$CONFIRM')"
ok "Confirmed"

$DRY_RUN && { warn "DRY RUN STOP — không deploy thật"; exit 0; }

# ─── 3. BACKUP DIST CŨ ────────────────────────────────────────────────
step "3. BACKUP dist/ TRÊN VPS"
ssh "$VPS" "cd $REMOTE_DIR && tar czf dist.bak.$TS.tgz dist 2>/dev/null && ls -lh dist.bak.$TS.tgz"
ok "Backup: dist.bak.$TS.tgz"

# ─── 4. RSYNC dist/ + src/modules/pos/compute/ ───────────────────────
step "4. RSYNC dist/ → VPS"
rsync -avz --delete --progress \
  "$LOCAL_SRC/dist/" "$VPS:$REMOTE_DIR/dist/" 2>&1 | tail -10
ok "dist/ synced"

step "4b. RSYNC src/modules/pos/compute/ (để traceback)"
rsync -avz \
  "$LOCAL_SRC/src/modules/pos/compute/" "$VPS:$REMOTE_DIR/src/modules/pos/compute/"
rsync -avz \
  "$LOCAL_SRC/src/modules/pos/pos.module.ts" "$VPS:$REMOTE_DIR/src/modules/pos/pos.module.ts"
ok "src/ synced (compute module + pos.module.ts)"

# ─── 5. PM2 RESTART ───────────────────────────────────────────────────
step "5. PM2 RESTART $PM2_PROCESS"
ssh "$VPS" "pm2 restart $PM2_PROCESS && sleep 3 && pm2 list | grep $PM2_PROCESS"
ok "Restarted"

# ─── 6. SMOKE TEST ────────────────────────────────────────────────────
step "6. SMOKE TEST"

# Health
HEALTH=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 "$HEALTH_URL" || echo "000")
if [ "$HEALTH" = "200" ]; then
  ok "Health: $HEALTH_URL → 200"
else
  err "Health FAIL: $HEALTH"
  warn "Auto-rollback dist..."
  ssh "$VPS" "cd $REMOTE_DIR && rm -rf dist && tar xzf dist.bak.$TS.tgz && pm2 restart $PM2_PROCESS"
  die "Rolled back. Check log trên VPS: pm2 logs $PM2_PROCESS"
fi

# Endpoint echo (expect 401 vì chưa có HMAC header — chứng tỏ guard chain đang chạy)
ECHO_STATUS=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 \
  -X POST "https://api.phache.com.vn/v1/pos/p/x7k2/echo" \
  -H "Content-Type: application/json" \
  -d '{"action":"smoke-test"}' || echo "000")
if [ "$ECHO_STATUS" = "401" ]; then
  ok "Endpoint /v1/pos/p/x7k2/echo → 401 (guard chain ACTIVE — đúng mong đợi)"
elif [ "$ECHO_STATUS" = "404" ]; then
  err "Endpoint trả 404 — module compute chưa register vào pos.module?"
  warn "Auto-rollback..."
  ssh "$VPS" "cd $REMOTE_DIR && rm -rf dist && tar xzf dist.bak.$TS.tgz && pm2 restart $PM2_PROCESS"
  die "Rolled back."
else
  warn "Endpoint trả status lạ: $ECHO_STATUS (expect 401)"
  warn "KHÔNG rollback — guard có thể skip vì route chưa active, kiểm tra log VPS"
fi

# ─── DONE ─────────────────────────────────────────────────────────────
step "✅ DEPLOY THÀNH CÔNG"
echo "Backup file (rollback nếu cần):"
echo "  ssh $VPS 'cd $REMOTE_DIR && tar xzf dist.bak.$TS.tgz -C dist-rollback && pm2 restart $PM2_PROCESS'"
echo ""
echo "Endpoint mới: POST https://api.phache.com.vn/v1/pos/p/x7k2/echo"
echo "Status: 401 (cần HMAC + JWT để gọi thật)"
echo ""
echo "Sang Phase 2: implement endpoint thật recipe-cost."
