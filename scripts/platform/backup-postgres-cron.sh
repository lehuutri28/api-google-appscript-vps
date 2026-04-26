#!/bin/bash
# Daily PostgreSQL backup — pos_db → gzip → /opt/backup/daily/
# Sprint 2 — C6-PLATFORM
#
# SETUP ON VPS (after Letri approve):
#   1. Copy to: /opt/backup/scripts/backup-postgres-cron.sh
#   2. chmod 700 /opt/backup/scripts/backup-postgres-cron.sh
#   3. Add to crontab: 0 2 * * * /opt/backup/scripts/backup-postgres-cron.sh >> /var/log/pos-backup.log 2>&1
#   4. Set POS_DB_PASSWORD in /etc/environment or systemd override
#
# LOCAL TEST (dry-run without pg_dump):
#   DRY_RUN=1 bash backup-postgres-cron.sh
#
# ENVIRONMENT VARIABLES:
#   POS_DB_PASSWORD  — required, read from environment or .env
#   POS_DB_USER      — default: pos_user
#   POS_DB_NAME      — default: pos_db
#   POS_DB_HOST      — default: 127.0.0.1
#   POS_DB_PORT      — default: 5432
#   BACKUP_DIR       — default: /opt/backup/daily
#   RETENTION_DAYS   — default: 7
#   RCLONE_REMOTE    — optional, e.g. "b2:pos-backup/daily" (chờ credential)

set -euo pipefail

# --- Config ---
DB_USER="${POS_DB_USER:-pos_user}"
DB_NAME="${POS_DB_NAME:-pos_db}"
DB_HOST="${POS_DB_HOST:-127.0.0.1}"
DB_PORT="${POS_DB_PORT:-5432}"
BACKUP_DIR="${BACKUP_DIR:-/opt/backup/daily}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
DRY_RUN="${DRY_RUN:-0}"

# Password: prefer env var, fallback to reading from common .env locations
if [ -z "${POS_DB_PASSWORD:-}" ]; then
  # Try reading from pos-system .env
  ENV_FILE="/opt/pos-system/apps/api/.env"
  if [ -f "$ENV_FILE" ]; then
    POS_DB_PASSWORD=$(grep -E '^(DATABASE_PASSWORD|DB_PASSWORD|POS_DB_PASSWORD)=' "$ENV_FILE" \
      | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'" | tr -d ' ')
  fi
fi

if [ -z "${POS_DB_PASSWORD:-}" ]; then
  echo "[ERROR] POS_DB_PASSWORD is not set. Export it or add to .env."
  exit 1
fi

DATE=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/pos_db-${DATE}.sql.gz"
LOG_PREFIX="[$(date '+%Y-%m-%d %H:%M:%S')]"

echo "${LOG_PREFIX} === pos_db backup START ==="
echo "${LOG_PREFIX} Target: ${BACKUP_FILE}"

# --- Create backup directory ---
mkdir -p "${BACKUP_DIR}"

if [ "${DRY_RUN}" = "1" ]; then
  echo "${LOG_PREFIX} [DRY_RUN] Would run pg_dump and save to: ${BACKUP_FILE}"
  echo "${LOG_PREFIX} [DRY_RUN] Simulating backup file creation..."
  # Create a tiny test file to verify directory write permissions
  TEST_FILE="${BACKUP_DIR}/.write-test-${DATE}"
  echo "test" > "${TEST_FILE}"
  rm -f "${TEST_FILE}"
  echo "${LOG_PREFIX} [DRY_RUN] Directory write permission: OK"
else
  # --- pg_dump ---
  echo "${LOG_PREFIX} Running pg_dump..."
  PGPASSWORD="${POS_DB_PASSWORD}" pg_dump \
    -h "${DB_HOST}" \
    -p "${DB_PORT}" \
    -U "${DB_USER}" \
    "${DB_NAME}" \
    --no-owner \
    --no-acl \
    --clean \
    --if-exists \
    --format=custom \
    | gzip -9 > "${BACKUP_FILE}"

  FILE_SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)
  echo "${LOG_PREFIX} Backup created: ${BACKUP_FILE} (${FILE_SIZE})"

  # --- Verify backup is non-zero ---
  if [ ! -s "${BACKUP_FILE}" ]; then
    echo "${LOG_PREFIX} [ERROR] Backup file is empty. Something went wrong!"
    rm -f "${BACKUP_FILE}"
    exit 1
  fi
fi

# --- Retention: delete files older than RETENTION_DAYS ---
echo "${LOG_PREFIX} Cleaning old backups (older than ${RETENTION_DAYS} days)..."
DELETED=$(find "${BACKUP_DIR}" -name "pos_db-*.sql.gz" -mtime "+${RETENTION_DAYS}" -print -delete 2>/dev/null | wc -l)
echo "${LOG_PREFIX} Deleted ${DELETED} old backup(s)"

# --- Cloud push (TODO: after credential provided) ---
if [ -n "${RCLONE_REMOTE:-}" ]; then
  if command -v rclone &>/dev/null; then
    echo "${LOG_PREFIX} Pushing to cloud: ${RCLONE_REMOTE}"
    rclone copy "${BACKUP_FILE}" "${RCLONE_REMOTE}/" \
      --progress \
      --log-level INFO \
      || echo "${LOG_PREFIX} [WARN] Cloud push failed — local backup preserved"
  else
    echo "${LOG_PREFIX} [WARN] RCLONE_REMOTE set but rclone not installed"
  fi
else
  echo "${LOG_PREFIX} [INFO] RCLONE_REMOTE not set — cloud push skipped"
  echo "${LOG_PREFIX} [INFO] TODO: Install rclone + set RCLONE_REMOTE=b2:pos-backup/daily"
fi

# --- Summary ---
TOTAL_LOCAL=$(find "${BACKUP_DIR}" -name "pos_db-*.sql.gz" 2>/dev/null | wc -l)
echo "${LOG_PREFIX} Local backups retained: ${TOTAL_LOCAL}"
echo "${LOG_PREFIX} === pos_db backup DONE ==="
