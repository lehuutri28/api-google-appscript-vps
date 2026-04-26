#!/usr/bin/env bash
# =============================================================================
# WARNING: CHỈ chạy sau khi C8-QA xin Letri confirm staging HOẶC
#          prod read-only window đã được CEO phê duyệt.
#          Script mặc định chạy ở --dry-run (in payload, KHÔNG gửi request).
#          Thêm flag --live để gửi request thật.
#          Giới hạn: ≤30 request, sleep 0.3s giữa mỗi request.
#          KHÔNG tạo account, KHÔNG brute force, KHÔNG exploit.
# =============================================================================
# probe-login.sh — C8-QA OWASP A03/A07 Login Form Probe
# Sử dụng: ./probe-login.sh [BASE_URL] [--live]
#   BASE_URL: mặc định https://erp.wecha.vn
#   --live  : bật chế độ gửi request thật (mặc định là dry-run)
# =============================================================================
set -euo pipefail

# --- Config ---
BASE_URL="${1:-https://erp.wecha.vn}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PAYLOAD_FILE="$SCRIPT_DIR/payloads.txt"
LOG_DIR="/tmp/c8-qa/security"
LOG_FILE="$LOG_DIR/probe-$(date +%s).log"
MAX_REQUESTS=30
SLEEP_BETWEEN=0.3

# --- Parse flags ---
LIVE_MODE=false
for arg in "$@"; do
  if [[ "$arg" == "--live" ]]; then
    LIVE_MODE=true
  fi
done

# --- Validate ---
if [[ ! -f "$PAYLOAD_FILE" ]]; then
  echo "ERROR: payload file not found: $PAYLOAD_FILE" >&2
  exit 1
fi

mkdir -p "$LOG_DIR"

# --- Load payloads (bỏ comment và dòng trắng) ---
mapfile -t PAYLOADS < <(grep -v '^\s*#' "$PAYLOAD_FILE" | grep -v '^\s*$')
TOTAL=${#PAYLOADS[@]}

if [[ $TOTAL -gt $MAX_REQUESTS ]]; then
  echo "WARNING: $TOTAL payloads > MAX_REQUESTS=$MAX_REQUESTS. Chỉ chạy $MAX_REQUESTS dòng đầu."
  PAYLOADS=("${PAYLOADS[@]:0:$MAX_REQUESTS}")
  TOTAL=$MAX_REQUESTS
fi

# --- Header log ---
{
  echo "# C8-QA Security Probe Log"
  echo "# Date       : $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "# Base URL   : $BASE_URL"
  echo "# Total payloads: $TOTAL"
  echo "# Mode       : $([ "$LIVE_MODE" = true ] && echo LIVE || echo DRY-RUN)"
  echo "# ============================================================"
} | tee -a "$LOG_FILE"

if [[ "$LIVE_MODE" == false ]]; then
  echo ""
  echo "=== DRY-RUN MODE === (thêm --live để gửi request thật)"
  echo ""
fi

# --- Counters ---
count_200=0
count_400=0
count_401=0
count_403=0
count_500=0
count_other=0
has_500=false
has_stack_trace=false
has_xss_reflected=false

# --- Main loop ---
for i in "${!PAYLOADS[@]}"; do
  payload="${PAYLOADS[$i]}"
  idx=$((i + 1))

  # Escape payload cho JSON (thay backslash và ngoặc kép)
  json_payload="${payload//\\/\\\\}"
  json_payload="${json_payload//\"/\\\"}"
  body="{\"email\":\"${json_payload}\",\"password\":\"test\"}"

  if [[ "$LIVE_MODE" == false ]]; then
    echo "[${idx}/${TOTAL}] DRY-RUN payload=$(echo "$payload" | head -c 60)"
    {
      echo "--- [${idx}/${TOTAL}] ---"
      echo "MODE     : DRY-RUN"
      echo "PAYLOAD  : $payload"
      echo "BODY     : $body"
    } >> "$LOG_FILE"
    continue
  fi

  # --- LIVE: gửi request ---
  response=$(curl -s -w "\n__STATUS_CODE__:%{http_code}" \
    -X POST "${BASE_URL}/api/auth/login" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    --max-time 10 \
    --data "$body" 2>&1) || response="CURL_ERROR\n__STATUS_CODE__:000"

  status_code=$(echo "$response" | grep -o '__STATUS_CODE__:[0-9]*' | cut -d: -f2)
  body_text=$(echo "$response" | sed 's/__STATUS_CODE__:[0-9]*$//' | head -c 500)

  # Đếm status
  case "$status_code" in
    200) count_200=$((count_200 + 1)) ;;
    400) count_400=$((count_400 + 1)) ;;
    401) count_401=$((count_401 + 1)) ;;
    403) count_403=$((count_403 + 1)) ;;
    5??) count_500=$((count_500 + 1)); has_500=true ;;
    *)   count_other=$((count_other + 1)) ;;
  esac

  # Kiểm tra red flag: stack trace
  if echo "$body_text" | grep -qiE 'syntax error|at Database|pg_|sequelize|TypeORM|stacktrace|stack_trace|Error:.*\.js|at Object\.|at Function\.'; then
    has_stack_trace=true
  fi

  # Kiểm tra red flag: XSS reflected
  if echo "$body_text" | grep -qF "$payload"; then
    has_xss_reflected=true
  fi

  echo "[${idx}/${TOTAL}] payload=$(echo "$payload" | head -c 50) status=$status_code"

  {
    echo "--- [${idx}/${TOTAL}] ---"
    echo "PAYLOAD  : $payload"
    echo "STATUS   : $status_code"
    echo "BODY_SNIP: $(echo "$body_text" | head -c 500)"
    echo ""
  } >> "$LOG_FILE"

  sleep "$SLEEP_BETWEEN"
done

# --- Summary ---
echo ""
echo "=============================="
echo " SUMMARY"
echo "=============================="
echo "Mode       : $([ "$LIVE_MODE" = true ] && echo LIVE || echo DRY-RUN)"
echo "Total sent : $TOTAL"

if [[ "$LIVE_MODE" == true ]]; then
  echo "200 OK     : $count_200"
  echo "400 Bad    : $count_400"
  echo "401 Unauth : $count_401"
  echo "403 Forbid : $count_403"
  echo "5xx Error  : $count_500"
  echo "Other      : $count_other"
  echo ""

  if [[ "$has_500" == true ]]; then
    echo "!!! RED FLAG: Co response 5xx — kiem tra stack trace trong log !!!"
  fi
  if [[ "$has_stack_trace" == true ]]; then
    echo "!!! RED FLAG: Phat hien keyword stack trace / DB error trong response !!!"
  fi
  if [[ "$has_xss_reflected" == true ]]; then
    echo "!!! RED FLAG: Payload echo nguyen van trong response — co the XSS Reflected !!!"
  fi
  if [[ "$has_500" == false && "$has_stack_trace" == false && "$has_xss_reflected" == false ]]; then
    echo "GREEN: Khong co red flag ro rang. Kiem tra log de xac nhan."
  fi
fi

echo ""
echo "Log file   : $LOG_FILE"

{
  echo ""
  echo "# ============================================================"
  echo "# SUMMARY"
  echo "# Total: $TOTAL | 200=$count_200 | 400=$count_400 | 401=$count_401 | 403=$count_403 | 5xx=$count_500 | Other=$count_other"
  echo "# has_500=$has_500 | has_stack_trace=$has_stack_trace | has_xss_reflected=$has_xss_reflected"
  echo "# End: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
} >> "$LOG_FILE"
