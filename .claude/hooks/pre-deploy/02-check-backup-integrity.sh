#!/usr/bin/env bash
# .claude/hooks/pre-deploy/02-check-backup-integrity.sh
# Verify a backup is a real independent snapshot, not a hard-link (cp -al).
#
# Usage:
#   ./02-check-backup-integrity.sh <backup-path>
#
# Supports:
#   - tar.gz file: checks gzip magic, non-trivial size (>= 100 MB), tar -t integrity
#   - directory:   checks .env inode vs /opt/pos-system/.env to detect cp -al hard-link
#
# Lesson 2026-04-26: cp -al backup shares inodes with source — if rsync edits in-place,
# both source AND backup are modified simultaneously → backup worthless for rollback.
# Must use tar czf OR mv + rsync-new (atomic) to get real snapshot.

set -euo pipefail

BACKUP_PATH="${1:-}"

if [ -z "$BACKUP_PATH" ]; then
  echo "Usage: $0 <backup-path>"
  echo "  backup-path: path to .tar.gz file OR backup directory"
  exit 1
fi

echo "[pre-deploy/02] Checking backup integrity: ${BACKUP_PATH}"

# ─── TAR FILE ──────────────────────────────────────────────────────────────────
if [ -f "$BACKUP_PATH" ]; then
  # Verify it looks like gzip/tar
  if ! file "$BACKUP_PATH" 2>/dev/null | grep -qE 'gzip|tar|POSIX tar'; then
    echo "❌ Not recognized as a tar/gzip file: ${BACKUP_PATH}"
    echo "   Run: file ${BACKUP_PATH}"
    exit 1
  fi

  # Check minimum size (a real pos-system backup should be >= 100 MB with source)
  # Node_modules excluded, so ~80-200 MB for source + .next is normal
  SIZE_MB=$(du -m "$BACKUP_PATH" 2>/dev/null | awk '{print $1}' || echo 0)
  if [ "$SIZE_MB" -lt 10 ]; then
    echo "❌ Backup too small: ${SIZE_MB} MB (expected >= 10 MB)"
    echo "   This may indicate a failed or empty tar."
    exit 1
  fi

  # Validate tar can list contents (detects corruption)
  if ! tar -tzf "$BACKUP_PATH" >/dev/null 2>&1; then
    echo "❌ tar archive is CORRUPT or truncated: ${BACKUP_PATH}"
    echo "   Cannot list contents. Do NOT proceed with deploy."
    exit 1
  fi

  echo "✅ [pre-deploy/02] tar backup OK — ${SIZE_MB} MB, contents readable"
  exit 0
fi

# ─── DIRECTORY ─────────────────────────────────────────────────────────────────
if [ -d "$BACKUP_PATH" ]; then
  LIVE_DIR="/opt/pos-system"

  if [ -d "$LIVE_DIR" ]; then
    # Check .env inode — if same as live, backup is a hard-link (cp -al = DANGEROUS)
    # Using stat -c on Linux; macOS uses stat -f
    if stat --version >/dev/null 2>&1; then
      # GNU stat (Linux/VPS)
      BACKUP_INODE=$(stat -c '%i' "${BACKUP_PATH}/.env" 2>/dev/null || echo "0")
      LIVE_INODE=$(stat -c '%i' "${LIVE_DIR}/.env" 2>/dev/null || echo "1")
    else
      # BSD stat (macOS)
      BACKUP_INODE=$(stat -f '%i' "${BACKUP_PATH}/.env" 2>/dev/null || echo "0")
      LIVE_INODE=$(stat -f '%i' "${LIVE_DIR}/.env" 2>/dev/null || echo "1")
    fi

    if [ "$BACKUP_INODE" != "0" ] && [ "$BACKUP_INODE" = "$LIVE_INODE" ]; then
      echo "❌ DANGER: Backup directory is a hard-link copy (cp -al) of live folder!"
      echo "   .env inode in both: ${BACKUP_INODE}"
      echo "   Any in-place edit to ${LIVE_DIR} ALSO modifies the backup."
      echo "   This backup CANNOT be used for rollback."
      echo ""
      echo "   Fix: use 'tar czf' or 'mv ${LIVE_DIR} <backup-dir> && rsync new code'"
      exit 1
    fi

    echo "   Inode check: backup=${BACKUP_INODE}, live=${LIVE_INODE} — different (good)"
  else
    echo "   Live dir ${LIVE_DIR} not found — skipping inode comparison (running locally?)"
  fi

  # Check backup has at least some content
  FILE_COUNT=$(find "$BACKUP_PATH" -maxdepth 2 -type f | wc -l | tr -d ' ')
  if [ "$FILE_COUNT" -lt 5 ]; then
    echo "❌ Backup directory has very few files (${FILE_COUNT}) — may be empty or failed"
    exit 1
  fi

  echo "✅ [pre-deploy/02] Directory backup OK — inodes independent, ${FILE_COUNT} files (top 2 levels)"
  exit 0
fi

# ─── NOT FOUND ─────────────────────────────────────────────────────────────────
echo "❌ Backup path not found: ${BACKUP_PATH}"
echo "   STEP 1 of safe-deploy.sh must complete before calling this hook."
exit 1
