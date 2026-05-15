#!/usr/bin/env bash
# safe-deploy.sh — Production deploy enforcement
# Enforces 5-step mandatory template. See feedback_deploy_must_backup.md.
#
# Usage:
#   ./scripts/safe-deploy.sh [--dry-run] [<branch>]
#
# Flags:
#   --dry-run   Print each step, do NOT execute. Safe to test locally.
#
# Pre-flight checks (run BEFORE any SSH):
#   1. Block if local .env.local has localhost in NEXT_PUBLIC_*
#   2. Verify SSH access to VPS
#   3. Disk usage check VPS (block >=90%, warn >=80%)
#   4. Require explicit "YES DEPLOY" confirmation (unless --dry-run)
#
# 5-Step deploy (on VPS):
#   1. tar backup  — real snapshot (NOT cp -al hard-link)
#   2. mv old folder — preserve .env + node_modules for fast rollback
#   3. rsync new code — EXCLUDING all .env* files
#   4. copy env from old + VERIFY no localhost in production env
#   5. atomic swap + pnpm install + rm cache + build + pm2 restart
#
# Verify:
#   /api/health 200, /login 200, NO "localhost:4000" embedded in JS bundle
#   Auto-rollback if any check fails.
#
# Lessons encoded:
#   - 2026-04-21 16:17: NEXT_PUBLIC_API_URL=localhost embed bug
#   - 2026-04-26: rsync direct without 5-step, tsbuildinfo cache, Redis not installed
#   - cp -al hard-link is NOT a real backup — use tar czf or mv + rsync new

set -euo pipefail

# ─── CONFIG ────────────────────────────────────────────────────────────────────
VPS="root@157.10.199.124"
REMOTE_DIR="/opt/pos-system"
LOCAL_SRC="claude/pos-system"
LOCAL_ENV_PROD="${LOCAL_SRC}/apps/web/.env.production"
HEALTH_URL="https://erp.wecha.vn"

# ─── FLAGS ─────────────────────────────────────────────────────────────────────
DRY_RUN=false
if [ "${1:-}" = "--dry-run" ]; then
  DRY_RUN=true
  shift
fi
BRANCH="${1:-$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo 'HEAD')}"

# ─── HELPERS ───────────────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="/opt/backup/deploy-${TS}"

log()  { echo "[$(date +%H:%M:%S)] $*"; }
info() { log "ℹ  $*"; }
ok()   { log "✅ $*"; }
fail() { log "❌ $*" >&2; }

run_remote() {
  # Run a command on VPS, or print it in dry-run
  local label="$1"
  shift
  if [ "$DRY_RUN" = true ]; then
    echo "[DRY-RUN] ${label}"
  else
    ssh "$VPS" "$@"
  fi
}

# ─── PRE-FLIGHT 1: Local .env.production check (cách B chuẩn Next.js) ──────────
# .env.local (dev localhost) vẫn được rsync EXCLUDE — không cần check.
# .env.production (production URL) PHẢI có và KHÔNG được chứa localhost.
info "Pre-flight 1: checking ${LOCAL_ENV_PROD} ..."
if [ ! -f "$LOCAL_ENV_PROD" ]; then
  fail "ABORT: ${LOCAL_ENV_PROD} không tồn tại"
  fail "Theo cách B (chuẩn Next.js): .env.production PHẢI track git với NEXT_PUBLIC_API_URL production"
  fail "Tạo file: echo 'NEXT_PUBLIC_API_URL=https://erp.wecha.vn/api' > ${LOCAL_ENV_PROD}"
  exit 1
fi
if grep -E "NEXT_PUBLIC_.*=.*localhost" "$LOCAL_ENV_PROD" >/dev/null 2>&1; then
  fail "ABORT: ${LOCAL_ENV_PROD} có NEXT_PUBLIC_*=localhost — sẽ break production"
  fail "Sửa: NEXT_PUBLIC_API_URL=https://erp.wecha.vn/api"
  exit 1
fi
if ! grep -E "NEXT_PUBLIC_API_URL=https?://" "$LOCAL_ENV_PROD" >/dev/null 2>&1; then
  fail "ABORT: ${LOCAL_ENV_PROD} thiếu NEXT_PUBLIC_API_URL với https://"
  exit 1
fi
ok ".env.production có URL production hợp lệ"

# Cảnh báo .env.local (chỉ warn, không block — sẽ exclude khi rsync)
LOCAL_ENV_LOCAL="${LOCAL_SRC}/apps/web/.env.local"
if [ -f "$LOCAL_ENV_LOCAL" ] && grep -E "NEXT_PUBLIC_.*=.*localhost" "$LOCAL_ENV_LOCAL" >/dev/null 2>&1; then
  info "(.env.local có localhost — OK cho dev, sẽ EXCLUDE khi rsync)"
fi

# ─── PRE-FLIGHT 2: SSH ─────────────────────────────────────────────────────────
info "Pre-flight 2: testing SSH to ${VPS} ..."
if [ "$DRY_RUN" = false ]; then
  ssh -o ConnectTimeout=8 -o BatchMode=yes "$VPS" "echo OK_SSH" >/dev/null 2>&1 \
    || { fail "SSH to ${VPS} failed. Check VPN/key."; exit 1; }
fi
ok "SSH OK"

# ─── PRE-FLIGHT 3: Disk usage check VPS ────────────────────────────────────────
# Memory rule feedback_check_disk_before_deploy.md ⭐⭐⭐⭐⭐
# Incident 15/5/2026: đĩa 100% full → postgres crash → prod DOWN 502.
info "Pre-flight 3: checking VPS disk usage ..."
if [ "$DRY_RUN" = false ]; then
  DISK_USED=$(ssh -o ConnectTimeout=8 "$VPS" "df / | tail -1 | awk '{print \$5}' | tr -d '%'" 2>/dev/null || echo "")
  if [ -z "$DISK_USED" ]; then
    fail "ABORT: Không lấy được disk usage từ VPS (ssh thất bại)"
    exit 1
  fi

  echo "  VPS disk usage: ${DISK_USED}%"

  if [ "$DISK_USED" -ge 90 ]; then
    fail "BLOCK DEPLOY: Disk VPS ${DISK_USED}% (>=90%) — phải dọn TRƯỚC khi deploy"
    fail "   Chạy: ssh $VPS 'bash /opt/scripts/auto-cleanup-disk.sh'"
    fail "   Hoặc dọn tay theo memory feedback_check_disk_before_deploy.md"
    exit 1
  elif [ "$DISK_USED" -ge 80 ]; then
    log "CANH BAO: Disk VPS ${DISK_USED}% (>=80%) — đang gần đầy"
    read -r -p "  Vẫn tiếp tục deploy? (gõ YES để xác nhận): " disk_confirm
    if [ "$disk_confirm" != "YES" ]; then
      info "Aborted — disk pre-check không pass"
      exit 0
    fi
  else
    ok "Disk VPS ${DISK_USED}% — OK (<80%)"
  fi
else
  info "[DRY-RUN] Would check VPS disk usage"
fi

# ─── PRE-FLIGHT 4: Explicit confirmation ───────────────────────────────────────
if [ "$DRY_RUN" = false ]; then
  echo ""
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "  DEPLOY ${BRANCH} → production VPS"
  echo "  VPS : ${VPS}"
  echo "  Dir : ${REMOTE_DIR}"
  echo "  Time: ${TS}"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo ""
  read -r -p "Type exactly 'YES DEPLOY' to confirm: " CONFIRM
  if [ "$CONFIRM" != "YES DEPLOY" ]; then
    info "Aborted by user."
    exit 0
  fi
else
  echo ""
  info "[DRY-RUN] Would deploy branch=${BRANCH} to ${VPS}:${REMOTE_DIR}"
  info "[DRY-RUN] All steps printed below, NOTHING executed on VPS."
  echo ""
fi

# ─── STEP 1: tar backup on VPS ─────────────────────────────────────────────────
info "STEP 1: Creating tar backup on VPS (real snapshot, not cp -al) ..."
run_remote "mkdir -p ${BACKUP_DIR} && tar czf ${BACKUP_DIR}/pos-system-before.tar.gz \
  --exclude=${REMOTE_DIR}/node_modules \
  --exclude=${REMOTE_DIR}/.next \
  --exclude=${REMOTE_DIR}/.turbo \
  --exclude=${REMOTE_DIR}/pgdata \
  -C /opt pos-system 2>&1 | tail -3" \
  "mkdir -p ${BACKUP_DIR} && \
   tar czf ${BACKUP_DIR}/pos-system-before.tar.gz \
     --exclude=node_modules --exclude=.next --exclude=.turbo --exclude=pgdata \
     -C /opt pos-system 2>&1 | tail -3 && \
   echo 'tar done: '$(du -sh ${BACKUP_DIR}/pos-system-before.tar.gz | cut -f1)"
ok "STEP 1 done — backup at ${BACKUP_DIR}/pos-system-before.tar.gz"

# ─── STEP 2: mv old folder (keep node_modules for fast rollback) ───────────────
info "STEP 2: Moving ${REMOTE_DIR} → ${REMOTE_DIR}.old-${TS} ..."
run_remote "mv ${REMOTE_DIR} ${REMOTE_DIR}.old-${TS}" \
  "mv ${REMOTE_DIR} ${REMOTE_DIR}.old-${TS}"
ok "STEP 2 done — old folder preserved"

# ─── STEP 3: rsync NEW folder, EXCLUDE all .env* ───────────────────────────────
info "STEP 3: rsync ${LOCAL_SRC}/ → ${VPS}:${REMOTE_DIR}-new/ ..."
if [ "$DRY_RUN" = true ]; then
  echo "[DRY-RUN] rsync -az --delete --exclude='.git/' --exclude='node_modules/' \\"
  echo "          --exclude='.next/' --exclude='dist/' --exclude='.turbo/' \\"
  echo "          --exclude='pgdata/' --exclude='.env' --exclude='.env.local' \\"
  echo "          --exclude='*.tsbuildinfo' \\"
  echo "          # NOTE: .env.production INCLUDED (cách B — track git)"
  echo "          ${LOCAL_SRC}/ ${VPS}:${REMOTE_DIR}-new/"
else
  rsync -az --delete \
    --exclude='.git/' \
    --exclude='node_modules/' \
    --exclude='.next/' \
    --exclude='dist/' \
    --exclude='.turbo/' \
    --exclude='pgdata/' \
    --exclude='.env' \
    --exclude='.env.local' \
    --exclude='*.tsbuildinfo' \
    "${LOCAL_SRC}/" "${VPS}:${REMOTE_DIR}-new/"
  # NOTE: .env.production INCLUDED (track git, là source of truth cho production NEXT_PUBLIC URL)
fi
ok "STEP 3 done — code synced (env+env.local excluded, .env.production INCLUDED từ git)"

# ─── STEP 4: copy env from old folder + VERIFY no localhost ────────────────────
info "STEP 4: Copying production env files + verifying content ..."
run_remote "copy env + verify no localhost" \
  "
  set -e
  # Copy SECRET env files from old folder (authoritative production values, NOT in git)
  cp ${REMOTE_DIR}.old-${TS}/.env ${REMOTE_DIR}-new/.env 2>/dev/null || true
  cp ${REMOTE_DIR}.old-${TS}/apps/api/.env ${REMOTE_DIR}-new/apps/api/.env 2>/dev/null || true
  cp ${REMOTE_DIR}.old-${TS}/apps/web/.env.local ${REMOTE_DIR}-new/apps/web/.env.local 2>/dev/null || true
  # NOTE: .env.production KHÔNG copy từ backup — dùng version từ git (rsync đã mang lên)

  echo '--- ENV CONTENT CHECK ---'
  for f in \
    ${REMOTE_DIR}-new/apps/api/.env \
    ${REMOTE_DIR}-new/apps/web/.env.local \
    ${REMOTE_DIR}-new/apps/web/.env.production; do
    if [ -f \"\$f\" ]; then
      echo \"=== \$f ===\"
      # Show only NEXT_PUBLIC and DATABASE lines (redact secrets)
      grep -E '^(NEXT_PUBLIC|DATABASE_URL|NODE_ENV)' \"\$f\" || true
    fi
  done
  echo '--- END ENV CHECK ---'

  # BLOCK if any env has localhost in NEXT_PUBLIC_*
  BAD=0
  for f in \
    ${REMOTE_DIR}-new/apps/web/.env.local \
    ${REMOTE_DIR}-new/apps/web/.env.production; do
    if [ -f \"\$f\" ] && grep -E 'NEXT_PUBLIC_.*=.*localhost' \"\$f\" >/dev/null 2>&1; then
      echo \"FATAL: \$f has NEXT_PUBLIC_*=localhost — STOP\"
      BAD=1
    fi
  done
  [ \"\$BAD\" -eq 0 ] || exit 1
  echo 'env verified OK'
  "
ok "STEP 4 done — env copied and verified clean"

# ─── STEP 5: atomic swap + install + build (clear cache) + restart ─────────────
info "STEP 5: Swap, install, build (clearing tsbuildinfo + .next), restart ..."
run_remote "swap + build + restart" \
  "
  set -e
  mv ${REMOTE_DIR}-new ${REMOTE_DIR}
  cd ${REMOTE_DIR}
  echo '[install]'
  pnpm install --frozen-lockfile 2>&1 | tail -5
  echo '[clear build cache — fix tsbuildinfo + .next stale]'
  rm -rf apps/api/dist apps/api/tsconfig.tsbuildinfo apps/web/.next apps/web/tsconfig.tsbuildinfo
  echo '[build api — wait until done]'
  pnpm --filter api build 2>&1 | tail -8
  if [ ! -f apps/api/dist/main.js ]; then
    echo 'ERR: api build did NOT produce dist/main.js — abort'
    exit 1
  fi
  echo '[build web — wait until BUILD_ID exists]'
  pnpm --filter web build 2>&1 | tail -8
  if [ ! -f apps/web/.next/BUILD_ID ]; then
    echo 'ERR: web build did NOT produce .next/BUILD_ID — abort'
    exit 1
  fi
  echo '[verify dist has Wave features — helmet must appear in main.js]'
  if ! grep -q 'helmet' apps/api/dist/main.js 2>/dev/null; then
    echo 'WARN: dist/main.js does NOT contain helmet — build may have used stale source'
    # not aborting (might be intentional minor commit), but flag it
  fi
  echo '[restart pm2]'
  pm2 restart pos-api pos-web --wait-ready 2>&1 | head -5
  sleep 8
  pm2 ls
  "
ok "STEP 5 done — processes restarted"

# ─── VERIFY ────────────────────────────────────────────────────────────────────
if [ "$DRY_RUN" = true ]; then
  info "[DRY-RUN] Would verify: /api/health 200, /login 200, no localhost:4000 in bundle"
  echo ""
  ok "DRY-RUN COMPLETE — no changes made"
  echo "Run without --dry-run to execute for real."
  exit 0
fi

info "Verifying production health ..."
API_HEALTH=$(curl -sw '%{http_code}' -o /dev/null --max-time 15 "${HEALTH_URL}/api/health" 2>/dev/null || echo "000")
WEB_LOGIN=$(curl -sw '%{http_code}' -o /dev/null --max-time 15 "${HEALTH_URL}/login" 2>/dev/null || echo "000")
# Check if localhost:4000 is embedded in the page (JS bundle URL bug)
EMBED_LOCALHOST=$(curl -s --max-time 15 "${HEALTH_URL}/login" | grep -c 'localhost:4000' 2>/dev/null || true)

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  /api/health : ${API_HEALTH}"
echo "  /login      : ${WEB_LOGIN}"
echo "  localhost:4000 in page: ${EMBED_LOCALHOST}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

FAIL=false
[ "$API_HEALTH" != "200" ]   && { fail "/api/health returned ${API_HEALTH} (expected 200)"; FAIL=true; }
[ "$WEB_LOGIN"  != "200" ]   && { fail "/login returned ${WEB_LOGIN} (expected 200)";       FAIL=true; }
[ "$EMBED_LOCALHOST" != "0" ] && { fail "localhost:4000 found in /login page — env bug!";   FAIL=true; }

if [ "$FAIL" = false ]; then
  echo ""
  ok "DEPLOY SUCCESS — production healthy"
  echo ""
  echo "Rollback command (if needed later):"
  echo "  ssh ${VPS} 'mv ${REMOTE_DIR} ${REMOTE_DIR}.broken-${TS} && mv ${REMOTE_DIR}.old-${TS} ${REMOTE_DIR} && pm2 restart pos-api pos-web'"
  echo ""
  echo "Tar backup retained at: ${BACKUP_DIR}/pos-system-before.tar.gz (keep >= 48h)"
else
  echo ""
  fail "HEALTH CHECK FAILED — auto rollback"
  ssh "$VPS" "
    mv ${REMOTE_DIR} ${REMOTE_DIR}.broken-${TS} && \
    mv ${REMOTE_DIR}.old-${TS} ${REMOTE_DIR} && \
    pm2 restart pos-api pos-web && \
    echo 'Rollback complete'
  "
  fail "Rolled back to pre-deploy state. Check logs above."
  exit 1
fi
