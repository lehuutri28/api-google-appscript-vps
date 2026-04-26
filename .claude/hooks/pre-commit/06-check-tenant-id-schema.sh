#!/usr/bin/env bash
# =============================================================================
# Hook 06: check-tenant-id-schema
# Mục đích: Chặn commit schema TS file mới có pgTable nhưng thiếu tenant_id
# Rule ref: .claude/rules/02-multi-tenant.md — "Mọi bảng nghiệp vụ BẮT BUỘC
#            có tenant_id (defense in depth Layer 3)"
# Bổ sung:  Hook 05-check-tenant-id.sh (check query filter trong .repository.ts)
#           Hook này check SCHEMA DEFINITION (source of truth)
# =============================================================================
set -euo pipefail

# Lấy danh sách file schema TS đang staged (Added hoặc Modified)
STAGED=$(git diff --cached --name-only --diff-filter=AM \
         | grep -E 'database/schema/.*\.ts$' || true)

# Không có schema file nào staged → pass ngay
[ -z "$STAGED" ] && exit 0

# ---------------------------------------------------------------------------
# WHITELIST — schema không cần tenant_id
# Lý do: system tables, global lookup, enum definitions, migration meta
# Thêm vào đây nếu có bảng mới được phép skip
# ---------------------------------------------------------------------------
WHITELIST_REGEX='(tenants\.|users-roles\.|permissions\.|enums\.|migration-meta\.|i18n\.|system-configs\.|settings\.|_lookup_)'

VIOLATIONS=0
CHECKED=0

echo "Hook 06 — Schema tenant_id check"
echo "Staging: $(echo "$STAGED" | wc -l | tr -d ' ') schema file(s)"
echo ""

for FILE in $STAGED; do
  # Bỏ qua file không tồn tại (đã bị rename/delete trong staging)
  [ -f "$FILE" ] || continue

  BASENAME=$(basename "$FILE")

  # Kiểm tra whitelist
  if echo "$BASENAME" | grep -qE "$WHITELIST_REGEX"; then
    echo "  SKIP (whitelist): $FILE"
    continue
  fi

  # Chỉ check file có pgTable definition
  if ! grep -q "pgTable" "$FILE" 2>/dev/null; then
    continue
  fi

  CHECKED=$((CHECKED + 1))

  # Kiểm tra có tenant_id field không (cả dạng camelCase và snake_case)
  if grep -qE "tenant_?[Ii]d|tenantId" "$FILE" 2>/dev/null; then
    echo "  OK: $FILE (tenant_id found)"
    continue
  fi

  # Kiểm tra bypass annotation ở 3 dòng đầu file
  # Format: // @no-tenant-id: <lý do rõ ràng>
  # Ví dụ: // @no-tenant-id: global lookup table, dùng chung toàn hệ thống
  if head -5 "$FILE" | grep -q "@no-tenant-id"; then
    REASON=$(head -5 "$FILE" | grep "@no-tenant-id" | head -1)
    echo "  BYPASS: $FILE"
    echo "    Lý do: $REASON"
    continue
  fi

  # Violation: pgTable có nhưng không có tenant_id và không có bypass
  echo "  FAIL: $FILE"
  echo "    → pgTable tìm thấy nhưng KHÔNG có field tenant_id"
  echo "    → Rule 02-multi-tenant.md: mọi bảng nghiệp vụ BẮT BUỘC có tenant_id"
  echo ""
  echo "    FIX OPTIONS:"
  echo "    1. Thêm tenant_id vào schema:"
  echo "       tenantId: text('tenant_id').notNull(),"
  echo ""
  echo "    2. Nếu đây là global/system table (không cần tenant isolation),"
  echo "       thêm dòng này vào ĐẦU file (trước import):"
  echo "       // @no-tenant-id: <lý do rõ ràng, ví dụ: global lookup table>"
  echo ""
  echo "    3. Nếu đây là lookup table đã có trong WHITELIST_REGEX:"
  echo "       Báo Opus CEO thêm vào WHITELIST_REGEX trong hook này"
  echo ""

  VIOLATIONS=$((VIOLATIONS + 1))
done

echo ""
if [ $VIOLATIONS -gt 0 ]; then
  echo "Pre-commit FAIL: $VIOLATIONS schema file(s) thiếu tenant_id"
  echo "Xem rule: .claude/rules/02-multi-tenant.md"
  exit 1
fi

if [ $CHECKED -eq 0 ]; then
  echo "Schema tenant_id check: no pgTable to check, pass"
else
  echo "Schema tenant_id check: $CHECKED table(s) checked, all OK"
fi

exit 0
