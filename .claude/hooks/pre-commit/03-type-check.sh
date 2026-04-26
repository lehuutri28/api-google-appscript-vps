#!/usr/bin/env bash
# Hook: pre-commit/03-type-check
# Mục đích: TypeScript type check toàn bộ workspace
# Tác giả: WECHA ERP Team

set -euo pipefail

echo "🔧 [pre-commit] Running TypeScript type check..."

# Type check toàn bộ vì dependency cross-package
if ! pnpm tsc --noEmit --pretty; then
  echo ""
  echo "❌ [pre-commit] Type check FAILED"
  echo "💡 Xem lỗi cụ thể ở trên và sửa trước khi commit"
  exit 1
fi

echo "✅ [pre-commit] Type check passed"
exit 0
