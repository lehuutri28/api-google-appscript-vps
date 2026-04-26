#!/usr/bin/env bash
# Hook: pre-commit/02-run-linter
# Mục đích: Lint TS/TSX với ESLint, fail commit nếu có lỗi
# Tác giả: WECHA ERP Team

set -euo pipefail

echo "🔍 [pre-commit] Running ESLint..."

STAGED_TS_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|tsx)$' || true)

if [[ -z "$STAGED_TS_FILES" ]]; then
  echo "✅ [pre-commit] Không có file TS/TSX cần lint"
  exit 0
fi

# Lint chỉ những file staged
if ! echo "$STAGED_TS_FILES" | xargs pnpm eslint --max-warnings=0; then
  echo ""
  echo "❌ [pre-commit] Lint FAILED"
  echo "💡 Sửa lỗi: pnpm lint:fix"
  exit 1
fi

echo "✅ [pre-commit] Lint passed"
exit 0
