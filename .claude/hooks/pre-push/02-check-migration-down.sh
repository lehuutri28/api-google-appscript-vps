#!/usr/bin/env bash
# Hook: pre-push/02-check-migration-down
# Mục đích: Đảm bảo mọi migration .sql đều có .down.sql tương ứng
# Tác giả: WECHA ERP Team

set -euo pipefail

echo "🗄️  [pre-push] Checking migration rollback files..."

MIGRATION_DIR="apps/api/src/database/migrations"

if [[ ! -d "$MIGRATION_DIR" ]]; then
  echo "✅ [pre-push] Không có migration directory, skip"
  exit 0
fi

MISSING_DOWN=0

# Tìm các file .sql KHÔNG phải .down.sql
for FORWARD in "$MIGRATION_DIR"/*.sql; do
  # Skip nếu chính nó là .down.sql
  if [[ "$FORWARD" == *.down.sql ]]; then
    continue
  fi
  
  # Check file forward tồn tại
  [[ -f "$FORWARD" ]] || continue
  
  # File rollback tương ứng
  BASENAME=$(basename "$FORWARD" .sql)
  DOWN_FILE="$MIGRATION_DIR/${BASENAME}.down.sql"
  
  if [[ ! -f "$DOWN_FILE" ]]; then
    echo "❌ Thiếu rollback: $DOWN_FILE"
    MISSING_DOWN=$((MISSING_DOWN + 1))
  fi
done

if [[ $MISSING_DOWN -gt 0 ]]; then
  echo ""
  echo "❌ [pre-push] $MISSING_DOWN migration(s) thiếu file rollback (.down.sql)"
  echo ""
  echo "🔴 Lý do bắt buộc:"
  echo "   - Cho phép rollback nhanh khi production fail"
  echo "   - Bắt buộc theo Rule 03 (Database)"
  echo ""
  echo "💡 Tạo file <migration>.down.sql với câu lệnh đảo ngược (DROP, ALTER ... DROP, ...)"
  exit 1
fi

echo "✅ [pre-push] Tất cả migration đều có rollback file"
exit 0
