#!/usr/bin/env bash
# Wrapper chạy tuần tự tất cả pre-commit hooks
set -euo pipefail

HOOKS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo "Running pre-commit hooks..."

for hook in "$HOOKS_DIR"/[0-9]*.sh; do
  [ -f "$hook" ] || continue
  hook_name=$(basename "$hook")
  echo ""
  echo "  > $hook_name"
  if bash "$hook"; then
    echo -e "    ${GREEN}pass${NC}"
  else
    echo -e "    ${RED}FAIL${NC}"
    echo "Pre-commit failed at: $hook_name"
    echo "Bypass: git commit --no-verify (KHÔNG khuyến khích)"
    exit 1
  fi
done

echo ""
echo -e "${GREEN}All pre-commit hooks passed${NC}"
