#!/usr/bin/env bash
# Hook: pre-commit/05-check-tenant-id
# Mục đích: Cảnh báo nếu file repository/service mới thiếu tenant_id filter
# Tác giả: WECHA ERP Team

set -euo pipefail

echo "🏢 [pre-commit] Checking tenant_id filter (Rule 02 - Multi-tenant)..."

STAGED_REPO_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E 'repositories/.*\.repository\.ts$' || true)

if [[ -z "$STAGED_REPO_FILES" ]]; then
  echo "✅ [pre-commit] Không có repository file mới"
  exit 0
fi

VIOLATIONS=0
for FILE in $STAGED_REPO_FILES; do
  # Check có db.query/db.select/db.delete/db.update KHÔNG kèm tenantFilter hoặc tenant_id
  if grep -nE 'this\.db\.(query|select|delete|update)' "$FILE" | grep -v -E '(tenantFilter|tenant_id|withTenantContext|skipTenantCheck)' >/dev/null 2>&1; then
    echo ""
    echo "⚠️  [pre-commit] CẢNH BÁO: $FILE"
    echo "    Có query không thấy filter tenant_id"
    echo "    Vui lòng verify lại theo Rule 02 (Multi-tenant)"
    grep -nE 'this\.db\.(query|select|delete|update)' "$FILE" | grep -v -E '(tenantFilter|tenant_id|withTenantContext)' || true
    VIOLATIONS=$((VIOLATIONS + 1))
  fi
done

if [[ $VIOLATIONS -gt 0 ]]; then
  echo ""
  echo "❓ Bạn có chắc chắn không cần filter tenant_id?"
  echo "   Nếu cố tình (admin query cross-tenant) → thêm comment '// @skip-tenant-check: <lý do>'"
  echo "   Nếu là nhầm lẫn → SỬA NGAY trước khi commit"
  echo ""
  echo "💡 Để bypass cảnh báo này: thêm comment '// @skip-tenant-check: <lý do>' trên dòng query"
  echo "💡 Hoặc commit với --no-verify (KHÔNG khuyến khích)"
  # Soft warning, không fail
fi

echo "✅ [pre-commit] Tenant check done"
exit 0
