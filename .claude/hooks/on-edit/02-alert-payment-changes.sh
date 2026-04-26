#!/usr/bin/env bash
# Hook: on-edit/02-alert-payment-changes
# Mục đích: Alert qua Telegram khi có ai đó edit code payment/financial
# Tác giả: WECHA ERP Team

set -euo pipefail

FILE_PATH="${CLAUDE_FILE_PATH:-${1:-}}"

if [[ -z "$FILE_PATH" ]]; then
  exit 0
fi

# Patterns cần alert
PAYMENT_PATTERNS=(
  "modules/commerce/payments/"
  "modules/commerce/orders/services/.*pay.*\.service\.ts$"
  "modules/commerce/refunds/"
  "modules/accounting/services/"
  "modules/_core/auth/services/"
)

for PATTERN in "${PAYMENT_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" =~ $PATTERN ]]; then
    USER=$(git config user.name || echo "unknown")
    EMAIL=$(git config user.email || echo "unknown")
    BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")
    
    # Telegram bot config (set via env)
    TG_BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
    TG_CHAT_ID="${TELEGRAM_OPS_CHAT_ID:-}"
    
    if [[ -n "$TG_BOT_TOKEN" && -n "$TG_CHAT_ID" ]]; then
      MESSAGE="🔔 *Payment/Auth code edit detected*
👤 User: $USER ($EMAIL)
🌿 Branch: $BRANCH
📁 File: \`$FILE_PATH\`
⏰ Time: $(date -u +'%Y-%m-%d %H:%M:%S UTC')

Vui lòng verify thay đổi này hợp lệ."
      
      curl -s -X POST "https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage" \
        -d "chat_id=${TG_CHAT_ID}" \
        -d "parse_mode=Markdown" \
        --data-urlencode "text=${MESSAGE}" \
        > /dev/null 2>&1 || true
    fi
    
    # Local log
    LOG_FILE="${HOME}/.claude/logs/payment-edits.log"
    mkdir -p "$(dirname "$LOG_FILE")"
    echo "$(date -u +'%Y-%m-%d %H:%M:%S') | $USER | $BRANCH | $FILE_PATH" >> "$LOG_FILE"
    
    echo "🔔 [on-edit] Đã ghi log + alert ops team về thay đổi file payment/auth"
    break
  fi
done

exit 0
