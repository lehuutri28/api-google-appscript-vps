#!/usr/bin/env bash
# ============================================================
# backup-cron.sh — Backup tự động Phache POS DB
# Chạy hàng ngày lúc 02:00 AM trên VPS
#
# Cài vào crontab:
#   crontab -e
#   0 2 * * * /opt/phache-pos/deploy/scripts/backup-cron.sh >> /var/log/phache-api/backup.log 2>&1
#
# Hoặc dùng /etc/cron.d/:
#   0 2 * * * phache /opt/phache-pos/deploy/scripts/backup-cron.sh
# ============================================================

set -euo pipefail

# ---- Config ----
DB_NAME="phache_pos_db"
DB_USER="phache_pos_user"
BACKUP_DIR="/backup/db"
RETAIN_DAYS=14
DATE_TAG=$(date +%Y%m%d-%H%M)
LOG_PREFIX="[BACKUP $(date '+%Y-%m-%d %H:%M:%S')]"

# Telegram alert (tùy chọn — để trống nếu chưa có bot)
TELEGRAM_BOT_TOKEN=""   # Điền token bot vào đây nếu muốn alert
TELEGRAM_CHAT_ID=""     # Điền chat_id vào đây

# rclone Google Drive (tùy chọn)
RCLONE_REMOTE="gdrive:phache-backup"  # Tên remote trong rclone.conf
RCLONE_ENABLED=false   # Đổi thành true nếu rclone đã config

# ---- Hàm helper ----
log_info() { echo "${LOG_PREFIX} [INFO] $*"; }
log_err()  { echo "${LOG_PREFIX} [ERROR] $*" >&2; }

send_telegram() {
    local message="$1"
    if [[ -n "${TELEGRAM_BOT_TOKEN}" && -n "${TELEGRAM_CHAT_ID}" ]]; then
        curl -s -X POST \
            "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
            -d "chat_id=${TELEGRAM_CHAT_ID}" \
            -d "text=${message}" \
            -d "parse_mode=Markdown" \
            --max-time 10 \
            > /dev/null 2>&1 || true
    fi
}

# ---- Tạo thư mục backup nếu chưa có ----
mkdir -p "${BACKUP_DIR}"

BACKUP_FILE="${BACKUP_DIR}/phache-pos-${DATE_TAG}.sql.gz"

# ============================================================
# BACKUP DB
# ============================================================
log_info "Bắt đầu backup ${DB_NAME}..."

if pg_dump -U "${DB_USER}" -Fc "${DB_NAME}" | gzip > "${BACKUP_FILE}"; then
    SIZE=$(du -sh "${BACKUP_FILE}" | cut -f1)
    log_info "Backup OK: ${BACKUP_FILE} (${SIZE})"
else
    log_err "BACKUP THẤT BẠI! DB: ${DB_NAME}"
    send_telegram "⚠️ *Phache POS Backup FAIL*%0ADB: ${DB_NAME}%0ATime: $(date '+%Y-%m-%d %H:%M')"
    exit 1
fi

# ============================================================
# XÓA BACKUP CŨ HƠN 14 NGÀY
# ============================================================
log_info "Dọn backup cũ hơn ${RETAIN_DAYS} ngày..."
DELETED=$(find "${BACKUP_DIR}" -name "phache-pos-*.sql.gz" -mtime "+${RETAIN_DAYS}" -print -delete | wc -l)
if [[ "${DELETED}" -gt 0 ]]; then
    log_info "Đã xóa ${DELETED} file backup cũ"
fi

# Kiểm tra disk usage
DISK_USE=$(df -h "${BACKUP_DIR}" | awk 'NR==2 {print $5}' | tr -d '%')
if [[ "${DISK_USE}" -gt 80 ]]; then
    log_err "CẢNH BÁO: Disk ${BACKUP_DIR} đã dùng ${DISK_USE}%"
    send_telegram "⚠️ *Phache VPS Disk Full cảnh báo*%0ADisk: ${DISK_USE}%%0ADir: ${BACKUP_DIR}"
fi

# ============================================================
# SYNC LÊN GOOGLE DRIVE (nếu rclone đã config)
# ============================================================
if [[ "${RCLONE_ENABLED}" == "true" ]] && command -v rclone &>/dev/null; then
    log_info "Sync lên Google Drive: ${RCLONE_REMOTE}..."
    if rclone copy "${BACKUP_FILE}" "${RCLONE_REMOTE}/" --log-level INFO 2>&1; then
        log_info "rclone sync OK"
        # Xóa file cũ hơn 30 ngày trên Drive
        rclone delete "${RCLONE_REMOTE}/" \
            --min-age 30d \
            --include "phache-pos-*.sql.gz" \
            --log-level INFO 2>&1 || true
    else
        log_err "rclone sync thất bại — backup local vẫn OK"
        send_telegram "⚠️ *Phache rclone sync FAIL*%0ALocal backup vẫn có tại: ${BACKUP_FILE}"
    fi
elif [[ "${RCLONE_ENABLED}" == "true" ]]; then
    log_err "rclone không cài — bỏ qua sync Drive"
fi

# ============================================================
# THỐNG KÊ CUỐI
# ============================================================
TOTAL_BACKUPS=$(find "${BACKUP_DIR}" -name "phache-pos-*.sql.gz" | wc -l)
TOTAL_SIZE=$(du -sh "${BACKUP_DIR}" 2>/dev/null | cut -f1)
log_info "Tổng backup: ${TOTAL_BACKUPS} files / ${TOTAL_SIZE}"
log_info "Backup hoàn tất: ${BACKUP_FILE}"

# Gửi thông báo thành công (tùy chọn — bỏ comment nếu muốn nhận báo cáo hàng ngày)
# send_telegram "✅ *Phache POS Backup OK*%0AFile: phache-pos-${DATE_TAG}.sql.gz%0ASize: ${SIZE}%0ATotal: ${TOTAL_BACKUPS} files"

exit 0
