#!/bin/bash
# FIX S4 — List and delete expired SSL certificates
# Sprint 2 — C6-PLATFORM
#
# MUST be approved by Letri before running on VPS.
#
# CONTEXT: Sprint 1 audit found expired certs for domains no longer in use.
# certbot keeps expired configs which can cause renewal confusion and log noise.
#
# USAGE:
#   DRY_RUN=1 bash cleanup-expired-certs.sh   # Show what would be deleted (safe)
#   bash cleanup-expired-certs.sh              # Actually delete (requires approve)
#
# ROLLBACK: No rollback for deleted certs. If domain comes back, re-issue:
#   certbot certonly --nginx -d DOMAIN

set -e

DRY_RUN="${DRY_RUN:-0}"

# Domains identified as expired / no longer active
# Source: Sprint 1 security audit
EXPIRED_CERT_NAMES=(
  "hocmoquan.vn"
  "apifacebookaichat.phache.com.vn"
  "oazalo.phache.com.vn"
  "hocmoquan.com-old"
)

echo "============================================"
echo "  S4: SSL Expired Certificate Cleanup"
echo "  Mode: $([ "$DRY_RUN" = "1" ] && echo DRY_RUN || echo LIVE)"
echo "============================================"
echo ""

# --- 1. List all current certbot certificates ---
echo "=== All certbot certificates (for reference) ==="
certbot certificates 2>/dev/null || echo "(certbot not found or no certs)"
echo ""

# --- 2. Process expired certs ---
echo "=== Processing expired cert names ==="
for cert_name in "${EXPIRED_CERT_NAMES[@]}"; do
  echo ""
  echo "--- Cert: $cert_name ---"

  # Check if cert exists
  CERT_PATH="/etc/letsencrypt/live/${cert_name}"
  ARCHIVE_PATH="/etc/letsencrypt/archive/${cert_name}"

  if [ ! -d "$CERT_PATH" ] && [ ! -d "$ARCHIVE_PATH" ]; then
    echo "  [SKIP] Not found at $CERT_PATH — already deleted or name differs"
    continue
  fi

  # Show expiry date before deletion
  if [ -f "${CERT_PATH}/cert.pem" ]; then
    EXPIRY=$(openssl x509 -noout -enddate -in "${CERT_PATH}/cert.pem" 2>/dev/null | cut -d= -f2)
    echo "  Expiry: $EXPIRY"
  fi

  # Check if domain is referenced in nginx configs
  NGINX_REFS=$(grep -rl "$cert_name" /etc/nginx/sites-enabled/ 2>/dev/null | wc -l)
  if [ "$NGINX_REFS" -gt 0 ]; then
    echo "  WARNING: Nginx config references this cert:"
    grep -rl "$cert_name" /etc/nginx/sites-enabled/ 2>/dev/null
    echo "  Remove nginx config first, then re-run."
    continue
  fi

  if [ "$DRY_RUN" = "1" ]; then
    echo "  [DRY_RUN] Would run: certbot delete --cert-name ${cert_name} --non-interactive"
  else
    echo "  [EXECUTE] certbot delete --cert-name ${cert_name} --non-interactive"
    certbot delete --cert-name "${cert_name}" --non-interactive 2>&1 || {
      echo "  [ERROR] Delete failed for $cert_name — skipping"
    }
    echo "  [OK] Deleted: $cert_name"
  fi
done

echo ""
echo "============================================"
echo "  Post-cleanup: remaining certificates"
echo "============================================"
certbot certificates 2>/dev/null | grep -E "Certificate Name:|Expiry Date:" || echo "(none or certbot error)"

echo ""
echo "=== Check nginx still OK ==="
nginx -t 2>&1 && echo "[OK] Nginx config valid" || echo "[ERROR] Nginx config broken — check immediately"

echo ""
echo "Done."
