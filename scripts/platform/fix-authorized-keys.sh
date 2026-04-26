#!/bin/bash
# FIX S1 — Remove private key from authorized_keys
# Sprint 2 — C6-PLATFORM
#
# ISSUE: Sprint 1 audit found a private key (or non-public-key line) inside
#        /root/.ssh/authorized_keys. Only public keys must reside in that file.
#
# SAFETY RULES (READ BEFORE RUNNING):
#   1. MUST be approved by Letri before running on VPS.
#   2. Keep CURRENT SSH session open while testing from a SECOND session.
#   3. If second session fails to connect → revert from backup immediately.
#   4. Never close current session until second session is confirmed working.
#
# USAGE (on VPS as root):
#   bash fix-authorized-keys.sh
#
# ROLLBACK:
#   cp /root/.ssh/authorized_keys.backup-YYYYMMDD-HHMMSS /root/.ssh/authorized_keys
#   chmod 600 /root/.ssh/authorized_keys

set -e

AUTHORIZED_KEYS="/root/.ssh/authorized_keys"
BACKUP="${AUTHORIZED_KEYS}.backup-$(date +%Y%m%d-%H%M%S)"
CLEAN_TMP="/tmp/authorized_keys.clean.$$"

# --- 1. Backup ---
if [ ! -f "$AUTHORIZED_KEYS" ]; then
  echo "ERROR: $AUTHORIZED_KEYS not found. Abort."
  exit 1
fi

cp "$AUTHORIZED_KEYS" "$BACKUP"
echo "[OK] Backup saved: $BACKUP"

# --- 2. Extract only valid public key lines ---
# Valid public key lines start with: ssh-rsa, ssh-ed25519, ecdsa-sha2-*, sk-ssh-ed25519, sk-ecdsa-sha2-*
grep -E '^(ssh-rsa|ssh-ed25519|ecdsa-sha2-nistp256|ecdsa-sha2-nistp384|ecdsa-sha2-nistp521|sk-ssh-ed25519|sk-ecdsa-sha2-nistp256)' \
  "$AUTHORIZED_KEYS" > "$CLEAN_TMP" || true

CLEAN_COUNT=$(wc -l < "$CLEAN_TMP" | tr -d ' ')
ORIG_COUNT=$(wc -l < "$AUTHORIZED_KEYS" | tr -d ' ')
echo "[INFO] Original: $ORIG_COUNT lines → Valid public keys extracted: $CLEAN_COUNT lines"

if [ "$CLEAN_COUNT" -eq 0 ]; then
  echo "ERROR: No valid public keys found after filtering. Abort (backup preserved at $BACKUP)."
  rm -f "$CLEAN_TMP"
  exit 1
fi

# --- 3. Validate each extracted key with ssh-keygen ---
echo "[INFO] Validating each key..."
INVALID=0
LINE_NUM=0
while IFS= read -r line; do
  LINE_NUM=$((LINE_NUM + 1))
  if echo "$line" | ssh-keygen -l -f - >/dev/null 2>&1; then
    KEY_TYPE=$(echo "$line" | awk '{print $1}')
    echo "  [VALID] Line $LINE_NUM: $KEY_TYPE ..."
  else
    echo "  [INVALID] Line $LINE_NUM: $line"
    INVALID=$((INVALID + 1))
  fi
done < "$CLEAN_TMP"

if [ "$INVALID" -gt 0 ]; then
  echo "ERROR: $INVALID invalid key(s) found. Abort. Check file manually."
  rm -f "$CLEAN_TMP"
  exit 1
fi

# --- 4. Show diff for review ---
echo ""
echo "[DIFF] Lines to be REMOVED (were in original, not in clean):"
diff "$AUTHORIZED_KEYS" "$CLEAN_TMP" | grep '^<' | head -20 || echo "  (none — file already clean)"
echo ""

# --- 5. Confirm before applying ---
if [ "${FORCE:-0}" != "1" ]; then
  read -r -p "Apply clean version? [y/N] " CONFIRM
  case "$CONFIRM" in
    [yY]|[yY][eE][sS]) ;;
    *)
      echo "Aborted by user. Backup preserved at $BACKUP"
      rm -f "$CLEAN_TMP"
      exit 0
      ;;
  esac
fi

# --- 6. Apply ---
mv "$CLEAN_TMP" "$AUTHORIZED_KEYS"
chmod 600 "$AUTHORIZED_KEYS"
chown root:root "$AUTHORIZED_KEYS"

echo ""
echo "[OK] /root/.ssh/authorized_keys updated."
echo "[OK] Permissions: $(ls -la $AUTHORIZED_KEYS)"
echo ""
echo "======================================================"
echo "  CRITICAL: TEST SSH FROM A SECOND SESSION NOW"
echo "  Open a new terminal and run:"
echo "    ssh root@157.10.199.124 'echo SSH OK'"
echo "  DO NOT close this session until confirmed working!"
echo ""
echo "  ROLLBACK if second session fails:"
echo "    cp $BACKUP $AUTHORIZED_KEYS"
echo "======================================================"
