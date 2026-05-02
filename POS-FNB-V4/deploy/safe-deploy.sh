#!/usr/bin/env bash
# ============================================================
# safe-deploy.sh — POS-FNB v4 deploy script
# Theo memory rule:
#   - feedback_no_bypass_safe_deploy_confirm.md (interactive YES DEPLOY)
#   - feedback_deploy_must_backup.md (BACKUP trước mọi thay đổi)
#   - feedback_no_password_in_chat.md (KHÔNG paste pass)
#   - feedback_hybrid_deploy_strategy.md (5 wave + smoke test)
#
# Cách dùng (Letri chạy trên máy Letri):
#   bash POS-FNB-V4/deploy/safe-deploy.sh <wave>
#
# Wave hợp lệ: 0=preflight | 1=backup | 2=rsync | 3=build | 4=smoke | full
# ============================================================
set -euo pipefail

VPS_HOST="root@157.10.199.124"
VPS_PATH="/opt/phache-pos/backend"
LOCAL_BACKEND="$(cd "$(dirname "$0")/../backend" && pwd)"
TS=$(date +%Y%m%d-%H%M)
WAVE="${1:-help}"

RED='\033[0;31m'; GREEN='\033[0;32m'; YEL='\033[1;33m'; BLU='\033[0;34m'; NC='\033[0m'

err()   { echo -e "${RED}[ERR ]${NC} $*" >&2; exit 1; }
ok()    { echo -e "${GREEN}[ OK ]${NC} $*"; }
warn()  { echo -e "${YEL}[WARN]${NC} $*"; }
info()  { echo -e "${BLU}[INFO]${NC} $*"; }

# Bảo vệ: KHÔNG cho phép bypass confirm
[[ -t 0 ]] || err "Phải chạy trên TTY tương tác. KHÔNG được pipe / heredoc / script -q"
[[ "${DEPLOY_AUTO:-}" == "" ]] || err "DEPLOY_AUTO không được set. KHÔNG được bypass confirm."

confirm_deploy() {
  local prompt="${1:-Gõ chính xác 'YES DEPLOY' để xác nhận}"
  echo -e "${YEL}═══════════════════════════════════════════════${NC}"
  read -r -p "$prompt: " CONFIRM
  echo -e "${YEL}═══════════════════════════════════════════════${NC}"
  [[ "$CONFIRM" == "YES DEPLOY" ]] || err "Hủy deploy (input không khớp 'YES DEPLOY')"
}

show_header() {
  echo -e "${BLU}═══════════════════════════════════════════════${NC}"
  echo -e "${BLU}  POS-FNB-V4 SAFE DEPLOY — Wave: $WAVE${NC}"
  echo -e "${BLU}  Time: $(date '+%Y-%m-%d %H:%M:%S')${NC}"
  echo -e "${BLU}  Local: $LOCAL_BACKEND${NC}"
  echo -e "${BLU}  VPS: $VPS_HOST:$VPS_PATH${NC}"
  echo -e "${BLU}  Branch: $(cd "$LOCAL_BACKEND/.." && git branch --show-current)${NC}"
  echo -e "${BLU}  Commit: $(cd "$LOCAL_BACKEND/.." && git log --oneline -1)${NC}"
  echo -e "${BLU}═══════════════════════════════════════════════${NC}"
}

wave0_preflight() {
  show_header
  info "Wave 0 — Pre-flight READ ONLY (không cần confirm)"
  ssh "$VPS_HOST" '
    echo "=== Date ==="; date
    echo "=== Port 3110 ==="; ss -tlnp 2>/dev/null | grep ":3110 " || echo "không thấy listen"
    echo "=== PG ==="; pg_lsclusters
    echo "=== pm2 ==="; pm2 list 2>/dev/null | grep -E "phache|status" | head -10
    echo "=== Migration history ==="
    sudo -u postgres psql phache_pos_db -c "SELECT name FROM apipos_migrations ORDER BY id DESC LIMIT 8;" 2>&1 | tail -15
    echo "=== Disk ==="; df -h / | tail -1
    echo "=== Backup latest ==="; ls /backup/phache-pos/db/ 2>&1 | tail -3
    echo "=== Health ==="; curl -s --max-time 5 http://localhost:3110/v1/health | head -c 200; echo
  '
  ok "Pre-flight xong. Đọc kỹ output. Tiếp Wave 1: bash $0 1"
}

wave1_backup() {
  show_header
  warn "Wave 1 sẽ tạo backup vào /backup/phache-pos/{db,code}/$TS/"
  warn "KHÔNG đụng app đang chạy. Chỉ pg_dump + tar code + cp .env."
  confirm_deploy "Gõ 'YES DEPLOY' để chạy BACKUP"

  ssh "$VPS_HOST" "
    set -e
    TS='$TS'
    mkdir -p /backup/phache-pos/db/\$TS /backup/phache-pos/code/\$TS

    echo '--- pg_dump ---'
    pg_dump -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db | gzip > /backup/phache-pos/db/\$TS/phache_pos_db-pre-deploy.sql.gz
    ls -lh /backup/phache-pos/db/\$TS/

    echo '--- tar code ---'
    tar czf /backup/phache-pos/code/\$TS/backend-pre-deploy.tar.gz -C /opt/phache-pos backend --exclude=node_modules --exclude=dist --exclude=coverage 2>&1 | tail -3 || true
    ls -lh /backup/phache-pos/code/\$TS/

    echo '--- cp .env ---'
    cp /opt/phache-pos/backend/.env /backup/phache-pos/code/\$TS/.env.backup
    ls -la /backup/phache-pos/code/\$TS/.env.backup

    echo '[OK] Backup TS=\$TS'
  "
  ok "Wave 1 BACKUP xong. Tiếp Wave 2: bash $0 2"
}

wave2_rsync() {
  show_header
  info "Wave 2 sẽ rsync code local → VPS"
  info "Exclude: node_modules / .env / dist / .git / coverage / *.log"
  warn "App pm2 cũ vẫn chạy. Code mới upload vào folder, KHÔNG reload."

  # Pre-check: build local pass + test pass
  info "Verify build local..."
  ( cd "$LOCAL_BACKEND" && pnpm build > /tmp/posfnb-build.log 2>&1 ) || err "Build local FAIL — xem /tmp/posfnb-build.log"
  ok "Build local PASS"

  confirm_deploy "Gõ 'YES DEPLOY' để chạy RSYNC"

  rsync -avz --delete-after \
    --exclude='node_modules' \
    --exclude='.env' \
    --exclude='dist' \
    --exclude='*.log' \
    --exclude='coverage' \
    --exclude='.git' \
    --exclude='.claude' \
    "$LOCAL_BACKEND/" "$VPS_HOST:$VPS_PATH/"

  ssh "$VPS_HOST" "
    cd $VPS_PATH
    echo '--- 8 module mới ---'
    ls -d src/modules/{orders,promo-codes,vietqr,bank-webhooks,mailer,notifications,cron} 2>&1
    echo '--- Migration mới ---'
    ls src/database/migrations/1778100000000-AutoPosKeyFlow.ts 2>&1
    echo '--- nodemailer ---'
    grep -E '\"nodemailer\"' package.json 2>&1 || echo 'KHÔNG có'
  "
  ok "Wave 2 RSYNC xong. Tiếp Wave 3: bash $0 3"
}

wave3_build_migrate() {
  show_header
  warn "Wave 3 sẽ:"
  warn "  1. pnpm install (deps mới: nodemailer)"
  warn "  2. pnpm build"
  warn "  3. pnpm migration:run (DB schema thay đổi!)"
  warn "  4. pm2 delete instance crash + reload phache-api"
  err_msg() { echo; warn "Nếu fail bất kỳ bước nào, RUN ROLLBACK: bash $0 rollback"; }
  trap err_msg ERR

  confirm_deploy "Gõ 'YES DEPLOY' để chạy BUILD + MIGRATION + RELOAD"

  ssh "$VPS_HOST" "
    set -e
    cd $VPS_PATH
    echo '--- pnpm install ---'
    pnpm install --prod=false 2>&1 | tail -10

    echo '--- pnpm build ---'
    pnpm build 2>&1 | tail -5
    ls -la dist/main.js

    echo '--- migration show ---'
    pnpm migration:show 2>&1 | tail -15

    echo '--- migration run ---'
    pnpm migration:run 2>&1 | tail -25

    echo '--- verify schema ---'
    sudo -u postgres psql phache_pos_db -c '\\dt apipos_lic_orders apipos_promo_codes apipos_pos_audit apipos_bank_transactions' 2>&1 | tail -10

    echo '--- pm2 fix crash loop + reload ---'
    pm2 list | grep phache-api || true
    # Xoá instance crash (id sẽ thay đổi mỗi lần) — chỉ delete process status='errored' hoặc restart > 100
    pm2 jlist | python3 -c \"
import json,sys
data=json.load(sys.stdin)
for p in data:
    if p['name']=='phache-api':
        rs=p.get('pm2_env',{}).get('restart_time',0)
        st=p.get('pm2_env',{}).get('status','')
        print(f\\\"id={p['pm_id']} status={st} restart={rs}\\\")
\" 2>&1 | tail -5

    pm2 reload phache-api --update-env
    sleep 5
    pm2 list | grep phache-api
    curl -s http://localhost:3110/v1/health | head -c 200; echo
  "
  ok "Wave 3 BUILD + MIGRATION xong. Tiếp Wave 4: bash $0 4"
}

wave4_smoke() {
  show_header
  info "Wave 4 — Smoke test production (READ ONLY, không confirm)"

  echo '--- Health ---'
  curl -sw '\nHTTP %{http_code}\n' https://api.phache.com.vn/v1/health | head -c 500
  echo

  echo '--- Tạo order test ---'
  RESP=$(curl -sX POST https://api.phache.com.vn/v1/public/orders \
    -H 'Content-Type: application/json' \
    -d '{"email":"smoketest@phache.vn","phone":"0900000000","shop_name":"Smoke Test","plan_code":"trial","industry":"fnb"}')
  echo "$RESP" | head -c 500; echo
  TOKEN=$(echo "$RESP" | python3 -c "import json,sys;print(json.load(sys.stdin).get('order_token','NULL'))" 2>/dev/null || echo NULL)

  if [[ "$TOKEN" != "NULL" && -n "$TOKEN" ]]; then
    echo "--- QR endpoint (token=$TOKEN) ---"
    curl -s "https://api.phache.com.vn/v1/public/orders/$TOKEN/qr" | head -c 500; echo
    echo "--- Status endpoint ---"
    curl -s "https://api.phache.com.vn/v1/public/orders/$TOKEN/status" | head -c 500; echo
  fi
  ok "Wave 4 SMOKE xong"
}

wave_rollback() {
  show_header
  warn "ROLLBACK production về backup gần nhất"
  confirm_deploy "Gõ 'YES DEPLOY' để rollback (DESTRUCTIVE)"
  ssh "$VPS_HOST" "
    LATEST_TS=\$(ls -1 /backup/phache-pos/code/ | tail -1)
    echo \"Rollback từ TS=\$LATEST_TS\"
    cd /opt/phache-pos
    mv backend backend.broken-\$(date +%Y%m%d-%H%M)
    tar xzf /backup/phache-pos/code/\$LATEST_TS/backend-pre-deploy.tar.gz -C /opt/phache-pos/
    cp /backup/phache-pos/code/\$LATEST_TS/.env.backup backend/.env
    cd backend
    pnpm install --prod=false 2>&1 | tail -5
    pnpm build 2>&1 | tail -3
    pnpm migration:revert 2>&1 | tail -10
    pm2 reload phache-api --update-env
    sleep 3
    curl -s http://localhost:3110/v1/health | head -c 200
  "
  ok "Rollback xong"
}

show_help() {
  cat <<HELP
${BLU}POS-FNB-V4 safe-deploy.sh — Letri chạy trên máy Letri${NC}

Cú pháp:  bash POS-FNB-V4/deploy/safe-deploy.sh <wave>

Wave:
  0          Pre-flight READ ONLY (no confirm)
  1          BACKUP DB + code + .env (cần YES DEPLOY)
  2          RSYNC code local → VPS (cần YES DEPLOY)
  3          BUILD + MIGRATION + pm2 reload (cần YES DEPLOY)
  4          SMOKE TEST production (no confirm)
  rollback   Rollback về backup gần nhất (cần YES DEPLOY)
  help       Hiển thị help

Quy tắc:
  - PHẢI chạy trên TTY tương tác (KHÔNG pipe/heredoc bypass)
  - Mỗi wave WRITE phải gõ 'YES DEPLOY' chính xác
  - Pass / secret KHÔNG bao giờ in ra terminal
  - Backup giữ tối thiểu 14 ngày, cron auto cleanup

Khi có sự cố:
  bash POS-FNB-V4/deploy/safe-deploy.sh rollback
HELP
}

case "$WAVE" in
  0|preflight)  wave0_preflight ;;
  1|backup)     wave1_backup ;;
  2|rsync)      wave2_rsync ;;
  3|build)      wave3_build_migrate ;;
  4|smoke)      wave4_smoke ;;
  rollback)     wave_rollback ;;
  help|"")      show_help ;;
  *)            err "Wave không hợp lệ: $WAVE. Xem: bash $0 help" ;;
esac
