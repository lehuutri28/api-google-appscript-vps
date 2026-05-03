#!/usr/bin/env bash
# ============================================================
# setup-vps.sh — Setup VPS lần đầu cho Phache POS API
# Chạy 1 lần duy nhất với quyền root trên VPS 157.10.199.124
#
# CẢNH BÁO:
#   - Script KHÔNG tự chạy lệnh DB nguy hiểm
#   - Lệnh tạo DB/user Postgres sẽ được IN RA để bạn tự chạy
#   - Script KHÔNG đụng đến: n8n, Vua An Toàn, ERP Wecha
# ============================================================

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log()     { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
err()     { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }
section() { echo -e "\n${BLUE}======== $* ========${NC}"; }
print_cmd() { echo -e "${YELLOW}  [CHẠY THỦ CÔNG]${NC} $*"; }

# ---- Kiểm tra root ----
[[ "$(id -u)" -eq 0 ]] || err "Phải chạy bằng root: sudo bash setup-vps.sh"

# ---- Xác nhận ----
section "SETUP VPS PHACHE POS API"
echo ""
echo "  VPS: 157.10.199.124 (Ubuntu 22.04)"
echo "  App: phache-api port 3110"
echo "  DB:  phache_pos_db (PostgreSQL host system)"
echo ""
echo "  Script sẽ:"
echo "    - Tạo user/group phache"
echo "    - Tạo /opt/phache-pos/, /var/log/phache-api/, /backup/db/"
echo "    - In lệnh DB để bạn tự chạy"
echo "    - Cài pnpm nếu chưa có"
echo "    - Cài pm2 nếu chưa có"
echo "    - Cài rclone (tùy chọn)"
echo ""
read -rp "Tiếp tục? (yes/no): " CONFIRM
[[ "${CONFIRM}" == "yes" ]] || { warn "Hủy."; exit 0; }

# ============================================================
# BƯỚC 1: User & Group
# ============================================================
section "USER & GROUP"

if id "phache" &>/dev/null; then
    warn "User phache đã tồn tại — bỏ qua"
else
    log "Tạo user phache (no login shell)..."
    useradd --system --no-create-home --shell /usr/sbin/nologin phache
    log "User phache tạo xong"
fi

# ============================================================
# BƯỚC 2: Thư mục
# ============================================================
section "THƯ MỤC"

DIRS=(
    "/opt/phache-pos/backend"
    "/opt/phache-pos/deploy"
    "/var/log/phache-api"
    "/backup/db"
    "/backup/code"
    "/var/www/letsencrypt"
)

for d in "${DIRS[@]}"; do
    if [[ -d "${d}" ]]; then
        warn "Đã tồn tại: ${d}"
    else
        mkdir -p "${d}"
        log "Tạo: ${d}"
    fi
done

# Phân quyền
chown -R phache:phache /opt/phache-pos/ /var/log/phache-api/
chown root:root /backup/ /backup/db/ /backup/code/
chmod 750 /backup/ /backup/db/ /backup/code/
chown -R www-data:www-data /var/www/letsencrypt/

log "Phân quyền xong"

# ============================================================
# BƯỚC 3: PostgreSQL — IN LỆNH, KHÔNG TỰ CHẠY
# ============================================================
section "POSTGRESQL — LỆNH TẠO DB (TỰ CHẠY)"
warn "Script KHÔNG tự tạo DB để tránh lỗi. Bạn chạy thủ công:"
echo ""
echo "  sudo -u postgres psql << 'SQL'"
echo ""
echo "  -- Tạo user"
echo "  CREATE USER phache_pos_user WITH PASSWORD 'THAY_BANG_PASSWORD_MANH';"
echo ""
echo "  -- Tạo database"
echo "  CREATE DATABASE phache_pos_db OWNER phache_pos_user;"
echo ""
echo "  -- Cấp quyền"
echo "  GRANT ALL PRIVILEGES ON DATABASE phache_pos_db TO phache_pos_user;"
echo "  ALTER DATABASE phache_pos_db SET search_path = public;"
echo ""
echo "  -- Kiểm tra"
echo "  \\l phache_pos_db"
echo "  \\du phache_pos_user"
echo "SQL"
echo ""
warn "Thay 'THAY_BANG_PASSWORD_MANH' bằng password thật và lưu vào .env"
echo ""
read -rp "  Đã tạo DB xong? (yes/skip): " DB_DONE
if [[ "${DB_DONE}" == "yes" ]]; then
    log "DB đã tạo — tiếp tục"
else
    warn "Nhớ tạo DB trước khi chạy migration!"
fi

# ============================================================
# BƯỚC 4: Node.js & pnpm
# ============================================================
section "NODE.JS & PNPM"

if command -v node &>/dev/null; then
    NODE_VER=$(node --version)
    log "Node.js đã có: ${NODE_VER}"
else
    log "Cài Node.js 20 LTS..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
    log "Node.js installed: $(node --version)"
fi

if command -v pnpm &>/dev/null; then
    log "pnpm đã có: $(pnpm --version)"
else
    log "Cài pnpm..."
    npm install -g pnpm
    log "pnpm installed: $(pnpm --version)"
fi

# ============================================================
# BƯỚC 5: PM2
# ============================================================
section "PM2"

if command -v pm2 &>/dev/null; then
    log "pm2 đã có: $(pm2 --version)"
else
    log "Cài pm2..."
    npm install -g pm2
    log "pm2 installed: $(pm2 --version)"
fi

# pm2 startup — tự chạy khi VPS reboot
log "Setup pm2 startup..."
pm2 startup systemd -u root --hp /root | tail -1 | bash || warn "pm2 startup đã có hoặc cần chạy thủ công"

# pm2-logrotate
if pm2 list | grep -q pm2-logrotate 2>/dev/null; then
    warn "pm2-logrotate đã có"
else
    log "Cài pm2-logrotate..."
    pm2 install pm2-logrotate
    pm2 set pm2-logrotate:max_size 50M
    pm2 set pm2-logrotate:retain 7
    pm2 set pm2-logrotate:compress true
fi

# ============================================================
# BƯỚC 6: Nginx check (KHÔNG động config hiện có)
# ============================================================
section "NGINX CHECK"

if command -v nginx &>/dev/null; then
    NGINX_VER=$(nginx -v 2>&1)
    log "Nginx OK: ${NGINX_VER}"
    log "Sites enabled:"
    ls /etc/nginx/sites-enabled/ 2>/dev/null || echo "  (trống)"
    echo ""
    warn "KHÔNG tự thêm config. Làm thủ công sau khi có cert:"
    echo ""
    echo "  cp /opt/phache-pos/deploy/nginx/api.phache.com.vn.conf \\"
    echo "     /etc/nginx/sites-available/"
    echo "  ln -s /etc/nginx/sites-available/api.phache.com.vn.conf \\"
    echo "         /etc/nginx/sites-enabled/"
    echo "  nginx -t && systemctl reload nginx"
    echo ""
else
    err "Nginx chưa cài — cần cài nginx trước!"
fi

# ============================================================
# BƯỚC 7: rclone (tùy chọn)
# ============================================================
section "RCLONE (TÙY CHỌN)"

if command -v rclone &>/dev/null; then
    log "rclone đã có: $(rclone --version | head -1)"
else
    read -rp "Cài rclone để backup Google Drive? (yes/skip): " RCLONE_CONFIRM
    if [[ "${RCLONE_CONFIRM}" == "yes" ]]; then
        log "Cài rclone..."
        curl https://rclone.org/install.sh | bash
        log "rclone installed: $(rclone --version | head -1)"
        echo ""
        warn "Cấu hình rclone sau:"
        echo "  rclone config"
        echo "  (chọn Google Drive, đặt tên remote là 'gdrive')"
    else
        warn "Bỏ qua rclone — backup chỉ lưu local"
    fi
fi

# ============================================================
# BƯỚC 8: Sudoers cho phache (reload nginx + pm2)
# ============================================================
section "SUDOERS"
SUDOERS_FILE="/etc/sudoers.d/phache"
if [[ -f "${SUDOERS_FILE}" ]]; then
    warn "Sudoers đã tồn tại: ${SUDOERS_FILE}"
else
    warn "Thêm sudoers cho phache. Xem nội dung:"
    echo ""
    echo "  phache ALL=(root) NOPASSWD: /usr/sbin/nginx -t"
    echo "  phache ALL=(root) NOPASSWD: /usr/bin/systemctl reload nginx"
    echo "  phache ALL=(root) NOPASSWD: /usr/bin/pm2 reload phache-api"
    echo "  phache ALL=(root) NOPASSWD: /usr/bin/pm2 status"
    echo ""
    read -rp "Thêm sudoers? (yes/skip): " SUDO_CONFIRM
    if [[ "${SUDO_CONFIRM}" == "yes" ]]; then
        cat > "${SUDOERS_FILE}" << 'EOF'
# Phache POS API — sudoers
phache ALL=(root) NOPASSWD: /usr/sbin/nginx -t
phache ALL=(root) NOPASSWD: /usr/bin/systemctl reload nginx
phache ALL=(root) NOPASSWD: /usr/bin/pm2 reload phache-api
phache ALL=(root) NOPASSWD: /usr/bin/pm2 status
EOF
        chmod 440 "${SUDOERS_FILE}"
        visudo -c "${SUDOERS_FILE}" && log "Sudoers OK" || {
            rm "${SUDOERS_FILE}"
            err "Sudoers syntax error — đã xóa"
        }
    fi
fi

# ============================================================
# BƯỚC 9: Script permissions
# ============================================================
section "PERMISSIONS"
chmod +x /opt/phache-pos/deploy/scripts/*.sh 2>/dev/null || true
chown phache:phache /opt/phache-pos/deploy/ -R 2>/dev/null || true
log "Script permissions OK"

# ============================================================
# TỔNG KẾT
# ============================================================
section "SETUP HOÀN TẤT"
echo ""
echo "  Thư mục:"
echo "    /opt/phache-pos/        — App code"
echo "    /var/log/phache-api/    — App logs"
echo "    /backup/db/             — DB backups (14 ngày)"
echo "    /backup/code/           — Code backups"
echo ""
echo "  BƯỚC TIẾP THEO:"
echo "    1. Tạo DB PostgreSQL (lệnh in trên)"
echo "    2. Tạo .env: cp /opt/phache-pos/backend/.env.example .env && nano .env"
echo "    3. Chạy SSL: bash /opt/phache-pos/deploy/letsencrypt-setup.sh"
echo "    4. Deploy code: bash deploy/scripts/deploy.sh (từ máy local)"
echo "    5. Cài backup cron:"
echo "       (crontab -l 2>/dev/null; echo '0 2 * * * /opt/phache-pos/deploy/scripts/backup-cron.sh >> /var/log/phache-api/backup.log 2>&1') | crontab -"
echo ""
echo "  Đọc RUNBOOK.md để biết đầy đủ hướng dẫn."
echo ""
