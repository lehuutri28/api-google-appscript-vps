#!/usr/bin/env bash
# Hook: pre-commit/01-run-formatter
# Mục đích: Auto-format code TS/TSX/JS/JSON/MD/YML trước khi commit
# Tác giả: WECHA ERP Team

set -euo pipefail

echo "🎨 [pre-commit] Running prettier..."

# Chỉ format file đã staged
STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|tsx|js|jsx|json|md|yml|yaml|css)$' || true)

if [[ -z "$STAGED_FILES" ]]; then
  echo "✅ [pre-commit] Không có file cần format"
  exit 0
fi

# Format
echo "$STAGED_FILES" | xargs -I {} sh -c '
  if pnpm prettier --write "{}" --log-level=warn 2>/dev/null; then
    git add "{}"
  fi
'

echo "✅ [pre-commit] Format xong"
exit 0
