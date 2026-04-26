#!/usr/bin/env bash
# Hook: pre-push/01-run-tests
# Mục đích: Chạy unit test trước khi push, fail thì chặn push
# Tác giả: WECHA ERP Team

set -euo pipefail

echo "🧪 [pre-push] Running unit tests..."

# Chạy với bail (dừng ngay khi có test fail) + maxWorkers cho speed
if ! pnpm test:unit --bail --maxWorkers=4 --silent; then
  echo ""
  echo "❌ [pre-push] Unit tests FAILED"
  echo "💡 Run chi tiết: pnpm test:unit"
  echo "💡 Watch mode: pnpm test:unit --watch"
  echo ""
  echo "🔴 Push bị chặn để bảo vệ branch."
  exit 1
fi

echo "✅ [pre-push] All unit tests passed"
exit 0
