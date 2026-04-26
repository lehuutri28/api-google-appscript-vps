#!/usr/bin/env bash
# run-lighthouse.sh — Local Lighthouse audit cho erp.wecha.vn
# Yêu cầu: lighthouse, jq cài sẵn (npm i -g lighthouse && brew install jq)
# Kết quả HTML/JSON lưu tại /tmp/c8-qa/

set -euo pipefail

OUTPUT_DIR="/tmp/c8-qa"
mkdir -p "$OUTPUT_DIR"

declare -A URLS=(
  ["login"]="https://erp.wecha.vn/login"
  ["admin-dashboard"]="https://erp.wecha.vn/admin/dashboard"
  ["admin-products"]="https://erp.wecha.vn/admin/products"
  ["admin-reports-online"]="https://erp.wecha.vn/admin/reports/online"
)

# Thứ tự cố định cho output bảng
SLUGS=("login" "admin-dashboard" "admin-products" "admin-reports-online")

echo "=========================================="
echo "  C8-QA Lighthouse Audit — erp.wecha.vn"
echo "  $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================="
echo ""

for slug in "${SLUGS[@]}"; do
  url="${URLS[$slug]}"
  echo ">>> Auditing: $url"

  npx lighthouse "$url" \
    --output=json,html \
    --output-path="$OUTPUT_DIR/lh-$slug" \
    --chrome-flags='--headless=new --no-sandbox --disable-gpu' \
    --quiet

  echo "    Saved: $OUTPUT_DIR/lh-${slug}.report.json"
  echo "    Saved: $OUTPUT_DIR/lh-${slug}.report.html"
  echo ""
done

echo "=========================================="
echo "  SUMMARY SCORES"
echo "=========================================="
printf "%-30s %12s %15s %17s %8s\n" "PAGE" "PERFORMANCE" "ACCESSIBILITY" "BEST-PRACTICES" "SEO"
printf "%-30s %12s %15s %17s %8s\n" "------------------------------" "------------" "---------------" "-----------------" "--------"

# Budget thresholds (0-100 scale)
BUDGET_PERF=80
BUDGET_A11Y=95
BUDGET_BP=90
BUDGET_SEO=80

FAIL=0

for slug in "${SLUGS[@]}"; do
  JSON_FILE="$OUTPUT_DIR/lh-${slug}.report.json"

  if [[ ! -f "$JSON_FILE" ]]; then
    echo "WARN: $JSON_FILE not found, skipping."
    continue
  fi

  # Parse scores (0.0–1.0) → convert sang 0–100
  PERF=$(jq -r '(.categories.performance.score * 100) | round' "$JSON_FILE")
  A11Y=$(jq -r '(.categories.accessibility.score * 100) | round' "$JSON_FILE")
  BP=$(jq -r '(.categories["best-practices"].score * 100) | round' "$JSON_FILE")
  SEO=$(jq -r '(.categories.seo.score * 100) | round' "$JSON_FILE")

  # Đánh dấu FAIL nếu dưới budget
  [[ "$PERF" -lt "$BUDGET_PERF" ]] && PERF="${PERF}(FAIL)" && FAIL=1
  [[ "$A11Y" -lt "$BUDGET_A11Y" ]] && A11Y="${A11Y}(FAIL)" && FAIL=1
  [[ "$BP"   -lt "$BUDGET_BP"   ]] && BP="${BP}(FAIL)"     && FAIL=1
  [[ "$SEO"  -lt "$BUDGET_SEO"  ]] && SEO="${SEO}(FAIL)"   && FAIL=1

  printf "%-30s %12s %15s %17s %8s\n" "$slug" "$PERF" "$A11Y" "$BP" "$SEO"
done

echo ""
echo "Budget: Perf≥${BUDGET_PERF}  A11y≥${BUDGET_A11Y}  BestPractices≥${BUDGET_BP}  SEO≥${BUDGET_SEO}"
echo "HTML reports: $OUTPUT_DIR/"
echo ""

if [[ "$FAIL" -eq 1 ]]; then
  echo "RESULT: FAIL — one or more pages did not meet the budget."
  exit 1
else
  echo "RESULT: PASS — all pages met the budget."
  exit 0
fi
