#!/usr/bin/env bash
# test-acl-bypass.sh — 8 test ACL bypass cho ERP Wecha pilot 6/5
#
# Pre-requisite:
#   1. Wave 1 Day 2 deploy xong (BranchAclService wire 4 module)
#   2. 3 user test đã tạo:
#      - admin@vuaantoan.com (Letri scope=all) → ADMIN_TOKEN
#      - manager-hcm@vuaantoan.com (Quản lý CN HCM) → MANAGER_TOKEN
#      - sales-hcm@vuaantoan.com (NV CN HCM) → SALES_TOKEN
#   3. ENV vars:
#      export API="https://erp.wecha.vn/api"
#      export ADMIN_TOKEN="..."
#      export MANAGER_TOKEN="..."
#      export SALES_TOKEN="..."
#
# Usage:
#   ./scripts/test-acl-bypass.sh [test_number]
#   (không truyền số = chạy tất cả 8 test)
#
# Output: PASS/FAIL từng test + tổng kết

set -e

API="${API:-https://erp.wecha.vn/api}"
HCM_BRANCH_ID="${HCM_BRANCH_ID:-f01dc863-4911-478b-beea-55c596f2eda4}"
PASS=0
FAIL=0
TESTS_RUN=0

if [ -z "$ADMIN_TOKEN" ] || [ -z "$MANAGER_TOKEN" ] || [ -z "$SALES_TOKEN" ]; then
  echo "❌ Missing tokens. Set ADMIN_TOKEN, MANAGER_TOKEN, SALES_TOKEN env vars."
  exit 1
fi

curl_with() {
  local token="$1"
  shift
  curl -s -w "\n%{http_code}" -H "Authorization: Bearer $token" "$@"
}

assert_status() {
  local actual="$1"
  local expected="$2"
  local label="$3"
  if [ "$actual" = "$expected" ]; then
    echo "  ✅ PASS — $label (HTTP $actual)"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — $label (expected HTTP $expected, got $actual)"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

assert_json() {
  local body="$1"
  local jq_query="$2"
  local expected="$3"
  local label="$4"
  local actual
  actual=$(echo "$body" | jq -r "$jq_query" 2>/dev/null)
  if [ "$actual" = "$expected" ]; then
    echo "  ✅ PASS — $label (got '$actual')"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — $label (expected '$expected', got '$actual')"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── TEST 1: NV CN gọi /manufacturing/* → 403 ───
test_1_manufacturing_block() {
  echo "📋 TEST 1: NV CN HCM gọi GET /manufacturing/orders → expect 403"
  local result
  result=$(curl_with "$SALES_TOKEN" "$API/manufacturing/orders" 2>/dev/null)
  local status
  status=$(echo "$result" | tail -1)
  assert_status "$status" "403" "NV CN block khỏi module SX"
}

# ─── TEST 2: NV CN không thấy NL nhà máy ───
test_2_no_factory_materials() {
  echo "📋 TEST 2: NV CN HCM gọi /products?lifecycleStatus=active → KHÔNG có SP is_for_production=true,is_for_sale=false"
  local body
  body=$(curl_with "$SALES_TOKEN" "$API/products?limit=200&lifecycleStatus=active" 2>/dev/null | head -n -1)
  local leak_count
  leak_count=$(echo "$body" | jq -r '[.items[] | select(.isForProduction == true and .isForSale == false)] | length' 2>/dev/null || echo "ERR")
  if [ "$leak_count" = "0" ]; then
    echo "  ✅ PASS — Không có SP NL bí mật trong response (leak_count=0)"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — Leak $leak_count SP NL bí mật cho NV CN"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── TEST 3: NV CN không thấy NCC bí mật ───
test_3_no_secret_suppliers() {
  echo "📋 TEST 3: NV CN HCM gọi /suppliers → KHÔNG có NCC factory_secret=true"
  local body
  body=$(curl_with "$SALES_TOKEN" "$API/suppliers?limit=200" 2>/dev/null | head -n -1)
  local leak_count
  leak_count=$(echo "$body" | jq -r '[.[] | select(.factorySecret == true)] | length' 2>/dev/null || echo "ERR")
  if [ "$leak_count" = "0" ]; then
    echo "  ✅ PASS — Không có NCC bí mật trong response"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — Leak $leak_count NCC factory_secret=true"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── TEST 4: NV CN không thấy giá vốn ───
test_4_no_cost_price() {
  echo "📋 TEST 4: NV CN HCM xem 1 SP → costPrice phải null/missing"
  local body
  body=$(curl_with "$SALES_TOKEN" "$API/products?limit=1&lifecycleStatus=active" 2>/dev/null | head -n -1)
  local cost
  cost=$(echo "$body" | jq -r '.items[0].costPrice' 2>/dev/null)
  if [ "$cost" = "null" ] || [ -z "$cost" ] || [ "$cost" = "0" ]; then
    echo "  ✅ PASS — costPrice = '$cost' (ẩn đúng)"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — Lộ costPrice='$cost' cho NV CN"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── TEST 5: NV CN HCM không thấy kho CN khác ───
test_5_no_cross_branch_warehouse() {
  echo "📋 TEST 5: NV CN HCM gọi /warehouses → CHỈ kho HCM"
  local body
  body=$(curl_with "$SALES_TOKEN" "$API/warehouses" 2>/dev/null | head -n -1)
  local non_hcm_count
  # warehouses select * trả branchId UUID, không có branchCode → so sánh UUID HCM
  non_hcm_count=$(echo "$body" | jq -r --arg hcm "$HCM_BRANCH_ID" '[.[] | select(.branchId != null and .branchId != $hcm)] | length' 2>/dev/null || echo "ERR")
  if [ "$non_hcm_count" = "0" ]; then
    echo "  ✅ PASS — Chỉ thấy kho HCM"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — NV HCM thấy $non_hcm_count kho CN khác"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── TEST 6: Bypass header X-Database-Id giả lung tung ───
test_6_no_header_bypass() {
  echo "📋 TEST 6: NV CN HCM gửi X-Database-Id='fake-uuid' → expect 400/403"
  local result
  result=$(curl -s -w "\n%{http_code}" \
    -H "Authorization: Bearer $SALES_TOKEN" \
    -H "X-Database-Id: 00000000-0000-0000-0000-000000000000" \
    "$API/customers?limit=5" 2>/dev/null)
  local status
  status=$(echo "$result" | tail -1)
  if [ "$status" = "403" ] || [ "$status" = "400" ]; then
    echo "  ✅ PASS — Server reject header giả (HTTP $status)"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — Server không verify header (HTTP $status, expect 400/403)"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── TEST 7: Sidebar NV CN không có group "Sản xuất" ───
# Phải test bằng browser headless hoặc check JWT/permission API
test_7_sidebar_no_factory() {
  echo "📋 TEST 7: NV CN không có perm 'manufacturing.view' (proxy cho sidebar ẩn group SX)"
  local body
  body=$(curl_with "$SALES_TOKEN" "$API/auth/me" 2>/dev/null | head -n -1)
  local has_mfg
  has_mfg=$(echo "$body" | jq -r '[.permissions[]? | select(. | startswith("manufacturing"))] | length' 2>/dev/null || echo "ERR")
  if [ "$has_mfg" = "0" ]; then
    echo "  ✅ PASS — NV CN không có perm manufacturing.* (sidebar sẽ ẩn group SX)"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — NV CN có $has_mfg manufacturing perms"
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── TEST 8: Audit log truy cập NL bí mật ───
# Endpoint /admin/warehouse-access-log/count CHƯA tồn tại (audit 2/5/2026).
# Đếm row qua SSH psql (cần PROD_SSH=root@157.10.199.124).
test_8_audit_log() {
  echo "📋 TEST 8: Manager truy cập NL bí mật → +1 row warehouse_access_log (qua SSH psql)"
  if [ -z "$PROD_SSH" ]; then
    echo "  ⚠️  SKIP — đặt PROD_SSH=root@157.10.199.124 để chạy test này"
    return 0
  fi

  local before
  before=$(ssh -o ConnectTimeout=10 "$PROD_SSH" "sudo -u postgres psql pos_db -t -A -c \"SELECT COUNT(*) FROM warehouse_access_log\"" 2>/dev/null | tr -d '[:space:]')
  before=${before:-0}

  curl_with "$MANAGER_TOKEN" "$API/products?lifecycleStatus=active&isForProduction=true&limit=5" >/dev/null 2>&1
  sleep 2

  local after
  after=$(ssh -o ConnectTimeout=10 "$PROD_SSH" "sudo -u postgres psql pos_db -t -A -c \"SELECT COUNT(*) FROM warehouse_access_log\"" 2>/dev/null | tr -d '[:space:]')
  after=${after:-0}

  if [ "$after" -gt "$before" ]; then
    echo "  ✅ PASS — Audit log tăng từ $before → $after"
    PASS=$((PASS+1))
  else
    echo "  ❌ FAIL — Audit log không tăng (trước=$before, sau=$after). Module products chưa wire warehouse_access_log INSERT."
    FAIL=$((FAIL+1))
  fi
  TESTS_RUN=$((TESTS_RUN+1))
}

# ─── MAIN ───
echo "═══════════════════════════════════════════════════════"
echo "  ACL BYPASS TEST — Wave 1 Day 2 verification"
echo "  Target: $API"
echo "═══════════════════════════════════════════════════════"
echo

if [ -n "$1" ]; then
  case "$1" in
    1) test_1_manufacturing_block ;;
    2) test_2_no_factory_materials ;;
    3) test_3_no_secret_suppliers ;;
    4) test_4_no_cost_price ;;
    5) test_5_no_cross_branch_warehouse ;;
    6) test_6_no_header_bypass ;;
    7) test_7_sidebar_no_factory ;;
    8) test_8_audit_log ;;
    *) echo "Test number $1 không hợp lệ (1-8)" ; exit 1 ;;
  esac
else
  test_1_manufacturing_block
  test_2_no_factory_materials
  test_3_no_secret_suppliers
  test_4_no_cost_price
  test_5_no_cross_branch_warehouse
  test_6_no_header_bypass
  test_7_sidebar_no_factory
  test_8_audit_log
fi

echo
echo "═══════════════════════════════════════════════════════"
echo "  KẾT QUẢ: $PASS PASS / $FAIL FAIL / $TESTS_RUN total"
echo "═══════════════════════════════════════════════════════"

if [ "$FAIL" -gt 0 ]; then
  echo "❌ KHÔNG MỞ pilot — fix bug trước"
  exit 1
else
  echo "✅ TẤT CẢ PASS — sẵn sàng pilot HCM 6/5"
  exit 0
fi
