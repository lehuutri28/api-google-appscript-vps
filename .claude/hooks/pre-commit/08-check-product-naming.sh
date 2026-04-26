#!/usr/bin/env bash
# pre-commit/08-check-product-naming
# Enforce QUY TẮC ĐẶT TÊN SP/NVL (Letri 26/4)
# Source: orchestrator-ceo/wiki/info_company/QUY-TAC-DAT-TEN-SP.md

set -euo pipefail

STAGED=$(git diff --cached --name-only --diff-filter=AM | grep -E '\.(sql|json|csv|md|ts)$' | grep -iE 'product|tp-|sp-|catalog|inventory|import' || true)
[ -z "$STAGED" ] && exit 0

VIOLATIONS=0
TMPFILE=$(mktemp)

check_file() {
  local file="$1"
  [ -f "$file" ] || return 0
  head -3 "$file" | grep -q "@skip-naming-check" && return 0

  local fv=0

  # Cafe / Café (must be Cà Phê — except Cafehè brand)
  if grep -E 'Cafe[ é]|Café|cafe ' "$file" 2>/dev/null | grep -v 'Cafehè' | head -3 > /tmp/check08.tmp 2>/dev/null && [ -s /tmp/check08.tmp ]; then
    sed "s|^|    [Cafe→Cà Phê] |" /tmp/check08.tmp >> "$TMPFILE"
    fv=$((fv+1))
  fi

  # Xathan
  if grep -niE 'xathan' "$file" 2>/dev/null | head -3 > /tmp/check08.tmp && [ -s /tmp/check08.tmp ]; then
    sed "s|^|    [Xathan→Xanthan Gum] |" /tmp/check08.tmp >> "$TMPFILE"
    fv=$((fv+1))
  fi

  # Malto (not Maltodextrin)
  if grep -nE 'Đường Malto[^d]|\bMalto\b' "$file" 2>/dev/null | head -3 > /tmp/check08.tmp && [ -s /tmp/check08.tmp ]; then
    sed "s|^|    [Malto→Maltodextrin] |" /tmp/check08.tmp >> "$TMPFILE"
    fv=$((fv+1))
  fi

  # Trùng brand
  if grep -nE 'Wecha[ ]+Wecha|Royal[\x27]?s[ ]+Royal[\x27]?s|Safe King[ ]+Safe King|Cafehè[ ]+Cafehè|Todeli[ ]+Todeli' "$file" 2>/dev/null | head -3 > /tmp/check08.tmp && [ -s /tmp/check08.tmp ]; then
    sed "s|^|    [Trùng brand] |" /tmp/check08.tmp >> "$TMPFILE"
    fv=$((fv+1))
  fi

  # 0.xkg phải đổi gram
  if grep -nE '\b0\.[1-9][0-9]?[ ]*kg' "$file" 2>/dev/null | head -3 > /tmp/check08.tmp && [ -s /tmp/check08.tmp ]; then
    sed "s|^|    [0.xkg→Ngr] |" /tmp/check08.tmp >> "$TMPFILE"
    fv=$((fv+1))
  fi

  rm -f /tmp/check08.tmp
  if [ $fv -gt 0 ]; then
    echo "❌ $file ($fv violations)"
    VIOLATIONS=$((VIOLATIONS+fv))
  fi
}

echo "[pre-commit/08] Checking product naming..."
while IFS= read -r f; do
  [ -z "$f" ] && continue
  check_file "$f"
done <<< "$STAGED"

if [ -s "$TMPFILE" ]; then
  echo ""
  echo "Violations:"
  cat "$TMPFILE"
fi
rm -f "$TMPFILE"

if [ "$VIOLATIONS" -gt 0 ]; then
  echo ""
  echo "❌ ${VIOLATIONS} violation(s) — see wiki/info_company/QUY-TAC-DAT-TEN-SP.md"
  echo "Bypass: '@skip-naming-check: <reason>' đầu file"
  exit 1
fi
echo "✅ [pre-commit/08] naming OK"
exit 0
