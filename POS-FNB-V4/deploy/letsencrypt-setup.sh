#!/usr/bin/env bash
# ============================================================
# letsencrypt-setup.sh
# Cài SSL cert Let's Encrypt cho api.phache.com.vn
# Chạy với quyền root trên VPS 157.10.199.124
#
# TRƯỚC KHI CHẠY:
#   1. DNS đã trỏ api.phache.com.vn → 157.10.199.124
#   2. Nginx đã up và serve port 80
#   3. Chưa có cert cho domain này
# ============================================================

set -euo pipefail

DOMAIN="api.phache.com.vn"
EMAIL="passionlinkvn@gmail.com"
WEBROOT="/var/www/letsencrypt"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[INFO]${NC}  $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC}  $*"; }
err()  { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# ---- Kiểm tra root ----
[[ "$(id -u)" -eq 0 ]] || err "Phải chạy bằng root: sudo bash letsencrypt-setup.sh"

# ---- Kiểm tra DNS ----
log "Kiểm tra DNS ${DOMAIN}..."
RESOLVED=$(dig +short "${DOMAIN}" A 2>/dev/null | tail -1)
if [[ "${RESOLVED}" != "157.10.199.124" ]]; then
    warn "DNS resolve ${DOMAIN} → ${RESOLVED} (expect 157.10.199.124)"
    warn "Nếu DNS chưa propagate, đợi thêm rồi chạy lại."
    read -rp "Tiếp tục dù DNS chưa đúng? (yes/no): " DNS_CONFIRM
    [[ "${DNS_CONFIRM}" == "yes" ]] || err "Hủy. Kiểm tra DNS xong rồi chạy lại."
fi

# ---- Cài certbot ----
if ! command -v certbot &>/dev/null; then
    log "Cài certbot..."
    apt-get update -qq
    apt-get install -y certbot python3-certbot-nginx
else
    log "certbot đã có: $(certbot --version 2>&1)"
fi

# ---- Tạo thư mục webroot cho ACME challenge ----
mkdir -p "${WEBROOT}"
chown -R www-data:www-data "${WEBROOT}" 2>/dev/null || true

# ---- Xác nhận trước khi lấy cert ----
echo ""
echo "=========================================="
echo "Sắp lấy SSL cert cho: ${DOMAIN}"
echo "Email thông báo:      ${EMAIL}"
echo "Mode: nginx plugin (nginx sẽ tự reload)"
echo "=========================================="
read -rp "Xác nhận lấy cert? (yes/no): " CERT_CONFIRM
[[ "${CERT_CONFIRM}" == "yes" ]] || { warn "Hủy bởi người dùng."; exit 0; }

# ---- Lấy cert dùng nginx plugin ----
# nginx plugin tự config server block tạm để verify domain
log "Lấy cert cho ${DOMAIN}..."
certbot certonly \
    --nginx \
    --non-interactive \
    --agree-tos \
    --email "${EMAIL}" \
    --domains "${DOMAIN}" \
    --keep-until-expiring \
    --redirect

# ---- Verify cert đã tạo ----
CERT_PATH="/etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
if [[ -f "${CERT_PATH}" ]]; then
    EXPIRY=$(openssl x509 -in "${CERT_PATH}" -noout -enddate 2>/dev/null | cut -d= -f2)
    log "Cert OK — hết hạn: ${EXPIRY}"
else
    err "Cert không tạo được. Xem log: /var/log/letsencrypt/letsencrypt.log"
fi

# ---- Cài cron auto-renew (kiểm tra 2 lần/ngày theo best practice) ----
CRON_LINE="0 0,12 * * * root certbot renew --quiet --post-hook 'nginx -t && systemctl reload nginx'"
CRON_FILE="/etc/cron.d/certbot-phache"

if [[ -f "${CRON_FILE}" ]]; then
    warn "Cron renew đã tồn tại: ${CRON_FILE}"
else
    echo "${CRON_LINE}" > "${CRON_FILE}"
    chmod 644 "${CRON_FILE}"
    log "Đã cài cron auto-renew: ${CRON_FILE}"
fi

# ---- Test renew dry-run ----
log "Test dry-run renew..."
certbot renew --dry-run --quiet && log "Dry-run renew OK" || warn "Dry-run có lỗi — kiểm tra lại"

# ---- Reload nginx với config đã có cert ----
log "Reload nginx..."
nginx -t && systemctl reload nginx
log "Nginx reload OK"

echo ""
echo "============================================"
echo " XONG! SSL cert đã cài cho ${DOMAIN}"
echo " Cert path: /etc/letsencrypt/live/${DOMAIN}/"
echo " Auto-renew: ${CRON_FILE}"
echo ""
echo " Bước tiếp theo:"
echo "   1. Copy nginx config vào /etc/nginx/sites-available/"
echo "      cp api.phache.com.vn.conf /etc/nginx/sites-available/"
echo "   2. Symlink: ln -s /etc/nginx/sites-available/api.phache.com.vn.conf \\"
echo "               /etc/nginx/sites-enabled/"
echo "   3. Test:    nginx -t && systemctl reload nginx"
echo "   4. Verify:  curl https://${DOMAIN}/v1/health"
echo "============================================"
