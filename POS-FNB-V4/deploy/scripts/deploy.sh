#!/usr/bin/env bash
# ============================================================
# deploy.sh — Deploy Phache POS API lên VPS production
#
# Chạy từ máy local (Mac), script SSH sang VPS để hoàn tất.
# Yêu cầu:
#   - SSH key đã config vào ~/.ssh/config hoặc biết pass
#   - VPS đã setup xong (chạy setup-vps.sh trước)
#   - pnpm đã cài trên máy local
#
# Dùng:
#   cd /Users/letri/Projects/erp-project/POS-FNB-V4/backend
#   bash ../deploy/scripts/deploy.sh
# ============================================================

set -euo pipefail

# ============================================================
# CONFIG — chỉnh nếu cần
# ============================================================
VPS_HOST="157.10.199.124"
VPS_USER="root"          # Đổi thành "phache" sau khi setup-vps.sh
REMOTE_DIR="/opt/phache-pos/backend"
DEPLOY_DIR="/opt/phache-pos/deploy"
BACKUP_DIR="/backup"
LOCAL_BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"  # backend/
PM2_APP_NAME="phache-api"
HEALTH_URL="https://api.phache.com.vn/v1/health"
TIMESTAMP=$(date +%Y-%m-%d-%H%M)

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log()     { echo -e "${GREEN}[INFO]${NC}  $(date +%H:%M:%S) $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $(date +%H:%M:%S) $*"; }
err()     { echo -e "${RED}[ERROR]${NC} $(date +%H:%M:%S) $*"; exit 1; }
section() { echo -e "\n${BLUE}======== $* ========${NC}"; }

# ============================================================
# BƯỚC 0: XÁC NHẬN BẮT BUỘC (Letri phải tự gõ)
# ============================================================
section "XÁC NHẬN DEPLOY"
echo ""
echo "  Target: ${VPS_USER}@${VPS_HOST}"
echo "  App:    ${PM2_APP_NAME} (port 3110)"
echo "  Source: ${LOCAL_BACKEND_DIR}"
echo "  Backup: ${BACKUP_DIR} trên VPS"
echo "  Time:   ${TIMESTAMP}"
echo ""
echo "  Script sẽ:"
echo "    1. Backup DB + code trên VPS"
echo "    2. Build dist/ trên máy local"
echo "    3. rsync code lên VPS"
echo "    4. HỎI LẠI trước khi chạy migration"
echo "    5. pm2 reload"
echo "    6. Smoke test HTTPS endpoint"
echo "    7. Rollback tự động nếu smoke test fail"
echo ""

read -rp "  Gõ 'YES DEPLOY' để tiếp tục: " CONFIRM
[[ "${CONFIRM}" == "YES DEPLOY" ]] || { warn "Hủy bởi người dùng."; exit 0; }

# ============================================================
# BƯỚC 1: BACKUP TRÊN VPS (TRƯỚC MỌI THAY ĐỔI)
# ============================================================
section "BACKUP"
log "Backup DB phache_pos_db..."
ssh "${VPS_USER}@${VPS_HOST}" "
    set -e
    mkdir -p ${BACKUP_DIR}/db ${BACKUP_DIR}/code
    echo '[BACKUP] Dump DB...'
    pg_dump phache_pos_db | gzip > ${BACKUP_DIR}/db/phache-pos-db-${TIMESTAMP}.sql.gz
    ls -lh ${BACKUP_DIR}/db/phache-pos-db-${TIMESTAMP}.sql.gz
    echo '[BACKUP] Tar code...'
    if [ -d ${REMOTE_DIR} ]; then
        tar -czf ${BACKUP_DIR}/code/phache-api-code-${TIMESTAMP}.tgz ${REMOTE_DIR}
        ls -lh ${BACKUP_DIR}/code/phache-api-code-${TIMESTAMP}.tgz
    else
        echo '[BACKUP] ${REMOTE_DIR} chưa tồn tại — bỏ qua code backup'
    fi
    echo '[BACKUP] Copy .env...'
    if [ -f ${REMOTE_DIR}/.env ]; then
        cp ${REMOTE_DIR}/.env ${BACKUP_DIR}/code/phache-api-env-${TIMESTAMP}.env
        echo '[BACKUP] .env saved'
    else
        echo '[BACKUP] .env chưa tồn tại — bỏ qua'
    fi
    echo '[BACKUP] XONG'
"
log "Backup hoàn tất."

# ============================================================
# BƯỚC 2: BUILD LOCAL
# ============================================================
section "BUILD LOCAL"
log "Build dist/ từ ${LOCAL_BACKEND_DIR}..."
cd "${LOCAL_BACKEND_DIR}"
pnpm build
log "Build OK — dist/ ready"

# ============================================================
# BƯỚC 3: RSYNC LÊN VPS
# ============================================================
section "RSYNC"
log "rsync dist/, package.json, pnpm-lock.yaml, .env.example lên VPS..."
ssh "${VPS_USER}@${VPS_HOST}" "mkdir -p ${REMOTE_DIR}"

rsync -avz --delete \
    --exclude='.env' \
    --exclude='node_modules' \
    --exclude='src' \
    --exclude='test' \
    --exclude='coverage' \
    "${LOCAL_BACKEND_DIR}/dist/" \
    "${VPS_USER}@${VPS_HOST}:${REMOTE_DIR}/dist/"

rsync -avz \
    "${LOCAL_BACKEND_DIR}/package.json" \
    "${LOCAL_BACKEND_DIR}/pnpm-lock.yaml" \
    "${LOCAL_BACKEND_DIR}/.env.example" \
    "${VPS_USER}@${VPS_HOST}:${REMOTE_DIR}/"

# Sync deploy scripts
rsync -avz \
    "$(dirname "${BASH_SOURCE[0]}")/../" \
    "${VPS_USER}@${VPS_HOST}:${DEPLOY_DIR}/"

log "rsync hoàn tất."

# ============================================================
# BƯỚC 4: CÀI DEPENDENCIES TRÊN VPS
# ============================================================
section "INSTALL DEPS"
log "pnpm install --prod trên VPS..."
ssh "${VPS_USER}@${VPS_HOST}" "
    set -e
    cd ${REMOTE_DIR}
    pnpm install --prod --frozen-lockfile
    echo '[DEPS] Install OK'
"

# ============================================================
# BƯỚC 5: DATABASE MIGRATION (XÁC NHẬN RIÊNG)
# ============================================================
section "DATABASE MIGRATION"
warn "Migration sẽ thay đổi schema DB production."
warn "Nếu migration fail → rollback DB từ backup."
echo ""
read -rp "  Chạy migration? (yes/skip): " MIGRATION_CONFIRM
if [[ "${MIGRATION_CONFIRM}" == "yes" ]]; then
    log "Chạy migration..."
    ssh "${VPS_USER}@${VPS_HOST}" "
        set -e
        cd ${REMOTE_DIR}
        pnpm migration:run
        echo '[MIGRATION] OK'
    " || {
        err "Migration FAIL! Rollback DB bằng lệnh:"
        echo ""
        echo "  ssh ${VPS_USER}@${VPS_HOST}"
        echo "  gunzip -c ${BACKUP_DIR}/db/phache-pos-db-${TIMESTAMP}.sql.gz | psql phache_pos_db"
        echo ""
        exit 1
    }
    log "Migration hoàn tất."
else
    warn "Bỏ qua migration."
fi

# ============================================================
# BƯỚC 6: PM2 RELOAD
# ============================================================
section "PM2 RELOAD"
log "pm2 reload ${PM2_APP_NAME}..."
ssh "${VPS_USER}@${VPS_HOST}" "
    set -e
    # Kiểm tra app đã có trong pm2 chưa
    if pm2 list | grep -q '${PM2_APP_NAME}'; then
        pm2 reload ${PM2_APP_NAME} --update-env
        echo '[PM2] Reload OK'
    else
        echo '[PM2] App chưa có — start mới...'
        pm2 start ${DEPLOY_DIR}/pm2/ecosystem.config.js --env production
        pm2 save
        echo '[PM2] Start OK'
    fi
    pm2 status ${PM2_APP_NAME}
"

# ============================================================
# BƯỚC 7: SMOKE TEST
# ============================================================
section "SMOKE TEST"
log "Đợi 5 giây để app khởi động..."
sleep 5

log "Smoke test: GET ${HEALTH_URL}"
HTTP_CODE=$(curl -s -o /tmp/phache-smoke-response.txt -w "%{http_code}" \
    --max-time 15 \
    "${HEALTH_URL}" 2>/dev/null || echo "000")

if [[ "${HTTP_CODE}" == "200" ]]; then
    log "Smoke test PASS (HTTP ${HTTP_CODE})"
    cat /tmp/phache-smoke-response.txt
    echo ""
else
    err_msg="Smoke test FAIL (HTTP ${HTTP_CODE})"
    warn "${err_msg}"
    echo "Response:"
    cat /tmp/phache-smoke-response.txt 2>/dev/null || echo "(empty)"
    echo ""

    # ---- ROLLBACK TỰ ĐỘNG ----
    section "ROLLBACK"
    warn "Smoke test fail → rollback code từ backup..."
    ssh "${VPS_USER}@${VPS_HOST}" "
        set -e
        BACKUP_CODE=\"${BACKUP_DIR}/code/phache-api-code-${TIMESTAMP}.tgz\"
        if [ -f \"\${BACKUP_CODE}\" ]; then
            echo '[ROLLBACK] Giải nén backup...'
            rm -rf ${REMOTE_DIR}
            tar -xzf \"\${BACKUP_CODE}\" -C /
            echo '[ROLLBACK] Restore .env...'
            if [ -f \"${BACKUP_DIR}/code/phache-api-env-${TIMESTAMP}.env\" ]; then
                cp \"${BACKUP_DIR}/code/phache-api-env-${TIMESTAMP}.env\" ${REMOTE_DIR}/.env
            fi
            echo '[ROLLBACK] pm2 reload...'
            pm2 reload ${PM2_APP_NAME} --update-env || pm2 start ${DEPLOY_DIR}/pm2/ecosystem.config.js
            echo '[ROLLBACK] XONG'
        else
            echo '[ROLLBACK] Không tìm thấy backup — rollback thủ công cần thiết!'
            exit 1
        fi
    "
    warn "Đã rollback. Kiểm tra lại lỗi bằng: ssh ${VPS_USER}@${VPS_HOST} 'pm2 logs ${PM2_APP_NAME} --lines 50'"
    exit 1
fi

# ============================================================
# XONG
# ============================================================
section "DEPLOY HOÀN TẤT"
log "Phache API v4 đã deploy thành công!"
echo ""
echo "  URL:     ${HEALTH_URL}"
echo "  Logs:    ssh ${VPS_USER}@${VPS_HOST} 'pm2 logs ${PM2_APP_NAME}'"
echo "  Status:  ssh ${VPS_USER}@${VPS_HOST} 'pm2 status'"
echo "  Backup:  ${BACKUP_DIR}/db/phache-pos-db-${TIMESTAMP}.sql.gz"
echo ""
