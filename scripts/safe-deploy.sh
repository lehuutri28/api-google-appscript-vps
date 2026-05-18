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
#   3. Disk threshold check (memory feedback_check_disk_before_deploy.md ⭐⭐⭐⭐⭐)
#   4. Require explicit "YES DEPLOY" confirmation (unless --dry-run)
#
# 5-Step deploy (on VPS):
#   1. tar backup  — real snapshot (NOT cp -al hard-link)
#   2. mv old folder — preserve .env + node_modules for fast rollback
#   3. rsync new code — EXCLUDING all .env* files
#   4. copy env from old + VERIFY no localhost in production env
#   5. atomic swap + pnpm install + rm cache + build + pm2 restart
#
# Enhancements (Wave 10 18/5/2026):
#   E1. Verify migration files đầy đủ sau rsync (≥5 lines each)
#   E2. Pre-deploy disk threshold check (>90% BLOCK, >80% WARN)
#   E3. 502 Bad Gateway warning after retry loop
#   E4. Log timeline deploy → /var/log/pos-system-deploys.log
#   E5. Call auto-cleanup-disk.sh before STEP 1 tar
#
# Verify:
#   /api/health 200, /login 200, NO "localhost:4000" embedded in JS bundle
#   Auto-rollback if any check fails.
#
# Lessons encoded:
#   - 2026-04-21 16:17: NEXT_PUBLIC_API_URL=localhost embed bug
#   - 2026-04-26: rsync direct without 5-step, tsbuildinfo cache, Redis not installed
#   - 2026-05-15: disk 100% full → postgres crash → prod DOWN 502 30 phút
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

# ─── PRE-FLIGHT 3: Disk threshold check (memory feedback_check_disk_before_deploy.md ⭐⭐⭐⭐⭐) ─
# Incident 15/5/2026: đĩa 100% full → postgres crash → prod DOWN 502 30 phút
# E2: disk check tích hợp vào pre-flight (Wave 10 18/5/2026)
info "Pre-flight 3: checking VPS disk usage ..."
if [ "$DRY_RUN" = false ]; then
  DISK=$(ssh -o ConnectTimeout=8 "$VPS" "df / | awk 'NR==2 {gsub(/%/,\"\"); print \$5}'" 2>/dev/null || echo "")
  if [ -z "$DISK" ]; then
    fail "ABORT: không lấy được disk usage từ VPS"
    exit 1
  fi
  echo "  VPS disk usage: ${DISK}%"
  if [ "$DISK" -gt 90 ]; then
    fail "🔴 BLOCK DEPLOY: Disk VPS ${DISK}% (>90%) — phải dọn TRƯỚC"
    fail "  Chạy: bash scripts/auto-cleanup-disk.sh"
    exit 1
  elif [ "$DISK" -gt 80 ]; then
    log "⚠️  CẢNH BÁO: Disk VPS ${DISK}% (>80%) — đang gần đầy"
    read -r -p "  Gõ 'CONFIRM' để vẫn tiếp tục deploy: " disk_ans
    [ "$disk_ans" = "CONFIRM" ] || { info "Aborted — disk pre-check"; exit 0; }
  else
    ok "Disk VPS ${DISK}% — OK (<80%)"
  fi
else
  info "[DRY-RUN] Would check VPS disk threshold (>90% BLOCK, >80% WARN)"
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

  # E4: log timeline deploy — START
  DEPLOY_LOG_REMOTE="/var/log/pos-system-deploys.log"
  LOG_ENTRY_START="[$(date '+%F %T')] START deploy branch=${BRANCH} ts=${TS}"
  ssh "$VPS" "echo '${LOG_ENTRY_START}' >> ${DEPLOY_LOG_REMOTE}" 2>/dev/null || true
else
  echo ""
  info "[DRY-RUN] Would deploy branch=${BRANCH} to ${VPS}:${REMOTE_DIR}"
  info "[DRY-RUN] All steps printed below, NOTHING executed on VPS."
  echo ""
fi

# E5: pre-deploy cleanup (gọi auto-cleanup-disk.sh dọn backup cũ trước tar mới)
if [ "$DRY_RUN" = false ]; then
  info "E5: Pre-deploy cleanup (auto-cleanup-disk.sh) ..."
  if [ -x "$(dirname "$0")/auto-cleanup-disk.sh" ]; then
    bash "$(dirname "$0")/auto-cleanup-disk.sh" 2>&1 | tail -5 || info "(cleanup script lỗi, bỏ qua)"
  else
    info "(auto-cleanup-disk.sh không có hoặc không executable, bỏ qua)"
  fi
else
  info "[DRY-RUN] Would call auto-cleanup-disk.sh (E5)"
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

# E1: verify migration files đầy đủ (lesson race rsync chưa xong → migration rỗng)
info "E1: verify migration files đầy đủ sau rsync ..."
if [ "$DRY_RUN" = false ]; then
  MIGRATION_DIR="${REMOTE_DIR}-new/apps/api/src/database/migrations"
  MIN_LINES=5
  BAD_FILES=$(ssh "$VPS" "
    if [ ! -d ${MIGRATION_DIR} ]; then echo 'NO_DIR'; exit 0; fi
    for f in ${MIGRATION_DIR}/*.sql; do
      [ -f \"\$f\" ] || continue
      lc=\$(wc -l < \"\$f\")
      if [ \"\$lc\" -lt ${MIN_LINES} ]; then
        echo \"\$f: \$lc lines\"
      fi
    done
  " 2>/dev/null)
  if [ -n "$BAD_FILES" ] && [ "$BAD_FILES" != "NO_DIR" ]; then
    fail "ABORT E1: migration file < ${MIN_LINES} dòng (rsync chưa xong?):"
    echo "$BAD_FILES" >&2
    exit 1
  fi
  ok "E1 PASS — tất cả migration ≥ ${MIN_LINES} dòng"
else
  info "[DRY-RUN] Would E1 verify migration files ≥ 5 lines each"
fi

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
  echo '[clear ALL build cache — fix tsbuildinfo + .next + .swc + node_modules/.cache (lesson Wave 6 19:26 silent skip dto files)]'
  rm -rf apps/api/dist apps/api/tsconfig.tsbuildinfo apps/web/.next apps/web/tsconfig.tsbuildinfo apps/api/.swc apps/web/.swc apps/api/node_modules/.cache apps/web/node_modules/.cache node_modules/.cache 2>/dev/null
  echo '[build api with raw tsc — bypass nest CLI incremental bug]'
  cd apps/api && npx tsc -p tsconfig.json 2>&1 | tail -10
  cd ../..
  if [ ! -f apps/api/dist/main.js ]; then
    echo 'ERR: api tsc did NOT produce dist/main.js — abort'
    ls apps/api/dist/ 2>&1 | head -5
    exit 1
  fi
  echo '[verify dist/modules/media/dto exists — critical for boot]'
  if [ ! -d apps/api/dist/modules/media/dto ]; then
    echo 'ERR: dist/modules/media/dto MISSING — nest build silent skip bug — abort'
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
  sleep 15
  pm2 ls
  "
ok "STEP 5 done — processes restarted (waited 15s for Nest boot — Wave 5+ có nhiều module, boot ~5-10s)"

# ─── VERIFY ────────────────────────────────────────────────────────────────────
if [ "$DRY_RUN" = true ]; then
  info "[DRY-RUN] Would verify: /api/health 200, /login 200, no localhost:4000 in bundle"
  echo ""
  ok "DRY-RUN COMPLETE — no changes made"
  echo "Run without --dry-run to execute for real."
  exit 0
fi

# Retry health check 6 lần × 5s = 30s total tolerance for slow boot
# Tránh false rollback khi Nest boot chậm (lesson Wave 6 16/5/2026)
info "Verifying production health (retry 6× × 5s) ..."
API_HEALTH="000"
WEB_LOGIN="000"
for try in 1 2 3 4 5 6; do
  API_HEALTH=$(curl -sw '%{http_code}' -o /dev/null --max-time 10 "${HEALTH_URL}/api/health" 2>/dev/null || echo "000")
  WEB_LOGIN=$(curl -sw '%{http_code}' -o /dev/null --max-time 10 "${HEALTH_URL}/login" 2>/dev/null || echo "000")
  if [ "$API_HEALTH" = "200" ] && [ "$WEB_LOGIN" = "200" ]; then
    info "Health OK after ${try} attempt(s)"
    break
  fi
  if [ "$try" -lt 6 ]; then
    info "Attempt ${try}/6: api=${API_HEALTH} web=${WEB_LOGIN} — waiting 5s before retry"
    sleep 5
  fi
done

# E3: đếm streak 502 — nếu phát hiện 502 Bad Gateway sau toàn bộ retry → warning cụ thể
# (auto-rollback sẽ xảy ra ở khối FAIL=true bên dưới nếu không 200)
if [ "$API_HEALTH" = "502" ] || [ "$WEB_LOGIN" = "502" ]; then
  fail "E3: phát hiện 502 Bad Gateway — pm2 chưa boot xong hoặc nginx upstream fail"
fi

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

# E4 log variable setup (reuse trong cả SUCCESS và ROLLBACK)
DEPLOY_LOG_REMOTE="/var/log/pos-system-deploys.log"

if [ "$FAIL" = false ]; then
  echo ""
  ok "DEPLOY SUCCESS — production healthy"

  # E4: log thành công
  ssh "$VPS" "echo '[$(date '+%F %T')] SUCCESS deploy branch=${BRANCH} ts=${TS} api=${API_HEALTH} web=${WEB_LOGIN}' >> ${DEPLOY_LOG_REMOTE}" 2>/dev/null || true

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

  # E4: log rollback
  ssh "$VPS" "echo '[$(date '+%F %T')] ROLLBACK deploy branch=${BRANCH} ts=${TS} api=${API_HEALTH} web=${WEB_LOGIN}' >> ${DEPLOY_LOG_REMOTE}" 2>/dev/null || true

  exit 1
fi
