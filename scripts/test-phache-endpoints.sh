#!/usr/bin/env bash
# test-phache-endpoints.sh — Verify 4 endpoint phache integration sau deploy 12/5
#
# Pre-requisite (Letri set ENV trước khi chạy):
#   export API="https://erp.wecha.vn/api"
#   export ADMIN_TOKEN="..."         # Login admin lehuutri@vuaantoan.com
#   export PHACHE_SVC_USER_ID="..."  # UUID user service-phache@vuaantoan.com (lấy sau khi apply SQL)
#
# Usage:
#   ./scripts/test-phache-endpoints.sh
#
# Output: PASS/FAIL từng test + tổng kết

set -e

API="${API:-https://erp.wecha.vn/api}"
PASS=0
FAIL=0
TESTS_RUN=0

if [ -z "$ADMIN_TOKEN" ] || [ -z "$PHACHE_SVC_USER_ID" ]; then
  echo "❌ Missing ENV. Set ADMIN_TOKEN, PHACHE_SVC_USER_ID."
  echo ""
  echo "Cách lấy ADMIN_TOKEN:"
  echo "  ADMIN_TOKEN=\$(curl -s -X POST $API/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"lehuutri@vuaantoan.com\",\"password\":\"<PASS>\"}' | jq -r '.accessToken')"
  echo ""
  echo "Cách lấy PHACHE_SVC_USER_ID (sau khi apply SQL seeds/2026-05-12-create-service-account-phache.sql):"
  echo "  ssh root@157.10.199.124 \"sudo -u postgres psql pos_db -t -A -c \\\"SELECT id FROM users WHERE email='service-phache@vuaantoan.com'\\\"\""
  exit 1
fi

assert_http() {
  local actual="$1"
  local expected="$2"
  local label="$3"
  if [ "$actual" = "$expected" ]; then
    echo "  ✅ PASS — $label (HTTP $actual)"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — $label (expected $expected, got $actual)"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

assert_field_missing() {
  local body="$1"
  local field="$2"
  local label="$3"
  if echo "$body" | jq -e ".data[0].$field" >/dev/null 2>&1; then
    echo "  ❌ FAIL — $label (field '$field' bị LEAK trong response)"
    FAIL=$((FAIL+1))
  else
    echo "  ✅ PASS — $label (field '$field' đúng đã ẩn)"
    PASS=$((PASS+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

echo "═══════════════════════════════════════════════════════"
echo "  PHACHE ENDPOINT VERIFICATION — sau deploy 12/5"
echo "  Target: $API"
echo "═══════════════════════════════════════════════════════"
echo

# ─── TEST 1: Mint service token TTL 30d ───
echo "📋 TEST 1: Admin mint service token (POST /auth/service-token)"
mint_response=$(curl -s -X POST "$API/auth/service-token" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"serviceUserId\":\"$PHACHE_SVC_USER_ID\",\"label\":\"phache-web-test-$(date +%s)\",\"ttlDays\":30}")
PHACHE_TOKEN=$(echo "$mint_response" | jq -r '.token // empty')
if [ -n "$PHACHE_TOKEN" ] && [ "$PHACHE_TOKEN" != "null" ]; then
  echo "  ✅ PASS — Mint OK, token length=$(echo -n "$PHACHE_TOKEN" | wc -c)"
  PASS=$((PASS+1))
else
  echo "  ❌ FAIL — Mint failed: $mint_response"
  FAIL=$((FAIL+1))
  exit 1
fi
TESTS_RUN=$((TESTS_RUN+1))

# ─── TEST 2: /public/customers/lookup OK với phache token ───
echo "📋 TEST 2: GET /public/customers/lookup?phone=0901 (phache token)"
lookup_body=$(curl -s -H "Authorization: Bearer $PHACHE_TOKEN" "$API/public/customers/lookup?phone=0901")
lookup_http=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $PHACHE_TOKEN" "$API/public/customers/lookup?phone=0901")
assert_http "$lookup_http" "200" "lookup với service token trả 200"

# ─── TEST 3: Response CHỈ có 5 field (id, fullName, phone, email, classification) ───
echo "📋 TEST 3: Response /public/customers/lookup KHÔNG leak PII"
assert_field_missing "$lookup_body" "notes" "ẩn 'notes'"
assert_field_missing "$lookup_body" "totalSpent" "ẩn 'totalSpent'"
assert_field_missing "$lookup_body" "totalDebt" "ẩn 'totalDebt'"
assert_field_missing "$lookup_body" "loyaltyPoints" "ẩn 'loyaltyPoints'"
assert_field_missing "$lookup_body" "taxCode" "ẩn 'taxCode'"
assert_field_missing "$lookup_body" "companyName" "ẩn 'companyName'"
assert_field_missing "$lookup_body" "birthday" "ẩn 'birthday'"
assert_field_missing "$lookup_body" "address" "ẩn 'address' (chống mass scrape PII)"

# ─── TEST 4: User token thường KHÔNG được dùng /public/customers/lookup ───
echo "📋 TEST 4: GET /public/customers/lookup với user thường → expect 401"
user_http=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN_TOKEN" "$API/public/customers/lookup?phone=0901")
assert_http "$user_http" "401" "block user thường (kind!=service)"

# ─── TEST 5: KHÔNG có phone hoặc email → 400 ───
echo "📋 TEST 5: GET /public/customers/lookup KHÔNG query → expect 400"
empty_http=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $PHACHE_TOKEN" "$API/public/customers/lookup")
assert_http "$empty_http" "400" "phải có phone hoặc email"

# ─── TEST 6: Rate limit 60/phút ───
echo "📋 TEST 6: Bắn 70 request liên tục → expect ≥1 HTTP 429"
got_429=0
for i in $(seq 1 70); do
  code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $PHACHE_TOKEN" "$API/public/customers/lookup?phone=test$i")
  if [ "$code" = "429" ]; then got_429=1; break; fi
done
if [ "$got_429" = "1" ]; then
  echo "  ✅ PASS — Rate limit hoạt động (gặp 429 khi vượt 60/phút)"
  PASS=$((PASS+1))
else
  echo "  ⚠️  WARN — Không gặp 429 trong 70 request. Có thể throttler config sai hoặc whitelist IP."
  FAIL=$((FAIL+1))
fi
TESTS_RUN=$((TESTS_RUN+1))

# ─── TEST 7: Rotate service token ───
echo "📋 TEST 7: POST /auth/service-token/rotate (phache backend tự rotate)"
rotate_body=$(curl -s -X POST "$API/auth/service-token/rotate" \
  -H 'Content-Type: application/json' \
  -d "{\"currentToken\":\"$PHACHE_TOKEN\"}")
NEW_TOKEN=$(echo "$rotate_body" | jq -r '.token // empty')
if [ -n "$NEW_TOKEN" ] && [ "$NEW_TOKEN" != "null" ] && [ "$NEW_TOKEN" != "$PHACHE_TOKEN" ]; then
  echo "  ✅ PASS — Rotate OK, token mới khác token cũ"
  PASS=$((PASS+1))
else
  echo "  ❌ FAIL — Rotate failed: $rotate_body"
  FAIL=$((FAIL+1))
fi
TESTS_RUN=$((TESTS_RUN+1))

# ─── TEST 8: Token user thường KHÔNG được rotate (kind!=service) ───
echo "📋 TEST 8: POST /auth/service-token/rotate với user token → expect 401"
bad_rotate_http=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API/auth/service-token/rotate" \
  -H 'Content-Type: application/json' \
  -d "{\"currentToken\":\"$ADMIN_TOKEN\"}")
assert_http "$bad_rotate_http" "401" "block user thường rotate"

# ─── TEST 9: /courses/available với service token ───
echo "📋 TEST 9: GET /courses/available với phache token (Blocker 1 verify)"
HCM_BRANCH="f01dc863-4911-478b-beea-55c596f2eda4"
courses_http=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $PHACHE_TOKEN" "$API/courses/available?branch_id=$HCM_BRANCH")
assert_http "$courses_http" "200" "phache truy cập courses available OK"

# ─── KẾT QUẢ ───
echo
echo "═══════════════════════════════════════════════════════"
echo "  KẾT QUẢ: $PASS PASS / $FAIL FAIL / $TESTS_RUN total"
echo "═══════════════════════════════════════════════════════"

if [ "$FAIL" -gt 0 ]; then
  echo "❌ KHÔNG cấp JWT phache thật — fix bug trước"
  exit 1
else
  echo "✅ TẤT CẢ PASS — sẵn sàng cấp PHACHE_TOKEN cho CEO Phache"
fi
