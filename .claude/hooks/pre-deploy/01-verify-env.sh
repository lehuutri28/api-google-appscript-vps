#!/usr/bin/env bash
# .claude/hooks/pre-deploy/01-verify-env.sh
# Block deploy if local .env.local has dev values that would break production.
#
# Usage:
#   ./01-verify-env.sh [<env-file-path>]
#   Default env-file: claude/pos-system/apps/web/.env.local
#
# Violations caught:
#   1. NEXT_PUBLIC_*=*localhost* — would get embedded in JS bundle, browser fetch fails
#   2. JWT_SECRET with weak/dev patterns — security risk in production
#
# Encodes lesson 2026-04-21 16:17 + 2026-04-26 repeat violation.

set -euo pipefail

# Cách B chuẩn Next.js: check .env.production (track git, source of truth) thay vì .env.local
ENV_FILE="${1:-claude/pos-system/apps/web/.env.production}"

echo "[pre-deploy/01] Verifying env: ${ENV_FILE}"

if [ ! -f "$ENV_FILE" ]; then
  echo "❌ [pre-deploy/01] File not found: ${ENV_FILE}"
  echo "   Theo cách B: .env.production PHẢI track git với production NEXT_PUBLIC_* values"
  echo "   Tạo: echo 'NEXT_PUBLIC_API_URL=https://erp.wecha.vn/api' > ${ENV_FILE}"
  exit 1
fi

VIOLATIONS=0

# Check 1: NEXT_PUBLIC_* must not point to localhost
# Lesson: 2026-04-21 16:17 + 2026-04-26 — rsync'd local env embeds localhost in JS bundle
if grep -E "NEXT_PUBLIC_.*=.*localhost" "$ENV_FILE" >/dev/null 2>&1; then
  echo "❌ VIOLATION 1: NEXT_PUBLIC_*=localhost found in ${ENV_FILE}"
  echo "   → This would be embedded in the Next.js JS bundle at build time"
  echo "   → Browser fetches would hit localhost:port and fail for all users"
  echo "   → Fix: ensure NEXT_PUBLIC_API_URL=https://erp.wecha.vn/api in production env"
  grep -nE "NEXT_PUBLIC_.*=.*localhost" "$ENV_FILE" | sed 's/^/   Line: /'
  VIOLATIONS=$((VIOLATIONS + 1))
fi

# Check 2: JWT_SECRET must not be a known-weak dev value
# Lesson: security rule — dev secrets MUST NOT reach production
if grep -iE "^JWT_SECRET=.*(dev|test|local|change|secret-key|pos-dev|example|placeholder)" "$ENV_FILE" >/dev/null 2>&1; then
  echo "❌ VIOLATION 2: JWT_SECRET appears to be a dev/weak value in ${ENV_FILE}"
  echo "   → Using dev JWT secret in production allows token forgery"
  echo "   → Fix: generate strong random secret: openssl rand -base64 64"
  VIOLATIONS=$((VIOLATIONS + 1))
fi

# Check 3: DATABASE_URL must not point to localhost (should be production host or container)
if grep -E "^DATABASE_URL=postgresql://.*localhost.*:5432" "$ENV_FILE" >/dev/null 2>&1; then
  echo "❌ VIOLATION 3: DATABASE_URL points to localhost:5432 (dev DB) in ${ENV_FILE}"
  echo "   → Production must use 157.10.199.124:5433 or container hostname"
  VIOLATIONS=$((VIOLATIONS + 1))
fi

if [ "$VIOLATIONS" -gt 0 ]; then
  echo ""
  echo "❌ ${VIOLATIONS} violation(s) found — DEPLOY BLOCKED"
  echo "   Fix the issues above before running safe-deploy.sh"
  exit 1
fi

echo "✅ [pre-deploy/01] env safe to deploy (no localhost in NEXT_PUBLIC_*, JWT_SECRET ok)"
exit 0
