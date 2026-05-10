#!/bin/bash
# push-customer.sh — Build (strip comments) + clasp push 1 khách
# Usage: ./push-customer.sh anh-tuan
set -euo pipefail

CUSTOMER="${1:-}"
if [ -z "$CUSTOMER" ]; then
  echo "Usage: $0 <customer-folder>"
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/$CUSTOMER"
DIST="$SRC/_dist"

if [ ! -d "$SRC" ]; then
  echo "❌ Customer folder not found: $SRC"
  exit 1
fi

echo "🛠  Build (strip comments) → $DIST"
node "$ROOT/_tools/strip-comments.js" "$CUSTOMER"

echo "📤 clasp push from $DIST"
cd "$DIST"
clasp push -f

echo "✅ Done. Verify deployment:"
echo "   cd $DIST && clasp deployments | head -3"
