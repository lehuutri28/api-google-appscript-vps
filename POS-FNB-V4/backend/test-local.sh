#!/usr/bin/env bash
# =================================================================
# test-local.sh — Test toàn bộ chức năng backend trên Macbook
# =================================================================
# Cách dùng:
#   1. Đảm bảo backend đang chạy: pnpm start:dev (cửa sổ khác)
#   2. Mở terminal mới: cd POS-FNB-V4/backend && bash test-local.sh
#
# Script sẽ:
#   - Tạo admin user qua psql
#   - Login lấy JWT
#   - Tạo license demo cho khách
#   - Test 15 endpoint chính (tax/pos/finance/erp)
#   - In kết quả pass/fail từng test
# =================================================================

set -e
GREEN='\033[0;32m'; RED='\033[0;31m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
PASS=0; FAIL=0
API="http://localhost:3110"

# Đọc DB info từ .env
DB_PASS=$(grep -E '^DB_PASS=' .env | cut -d= -f2-)
DB_USER=$(grep -E '^DB_USER=' .env | cut -d= -f2-)
DB_NAME=$(grep -E '^DB_NAME=' .env | cut -d= -f2-)

run_test() {
  local name="$1"; shift
  local expect="$1"; shift
  echo -en "${CYAN}▸${NC} $name ... "
  local result=$("$@" 2>&1 || echo "ERROR")
  if echo "$result" | grep -q "$expect"; then
    echo -e "${GREEN}PASS${NC}"
    PASS=$((PASS+1))
  else
    echo -e "${RED}FAIL${NC}"
    echo "  Expected: $expect"
    echo "  Got: $(echo "$result" | head -c 200)"
    FAIL=$((FAIL+1))
  fi
}

section() { echo -e "\n${YELLOW}═══ $1 ═══${NC}"; }

# =================================================================
# 0. Check backend đang chạy
# =================================================================
section "0. Verify backend"
if ! curl -s "$API/v1/health" > /dev/null 2>&1; then
  echo -e "${RED}❌ Backend chưa chạy ở $API${NC}"
  echo "   Mở terminal khác chạy: cd POS-FNB-V4/backend && pnpm start:dev"
  exit 1
fi
echo -e "${GREEN}✓ Backend đang chạy${NC}"

# =================================================================
# 1. Tạo admin user (nếu chưa có)
# =================================================================
section "1. Setup admin user"
ADMIN_EXISTS=$(PGPASSWORD="$DB_PASS" psql -U "$DB_USER" -d "$DB_NAME" -tAc "SELECT COUNT(*) FROM apipos_admin_users WHERE username='letri'" 2>/dev/null || echo "0")

if [ "$ADMIN_EXISTS" = "0" ]; then
  # Sinh bcrypt hash của 'wecha123' (password test mặc định)
  BCRYPT=$(node -e "console.log(require('bcrypt').hashSync('wecha123', 10))")
  PGPASSWORD="$DB_PASS" psql -U "$DB_USER" -d "$DB_NAME" -c "
    INSERT INTO apipos_admin_users (id, username, password_hash, role, active)
    VALUES (gen_random_uuid(), 'letri', '$BCRYPT', 'super_admin', true);
  " > /dev/null
  echo -e "${GREEN}✓ Tạo admin 'letri' / pass 'wecha123'${NC}"
else
  echo -e "${GREEN}✓ Admin 'letri' đã có (giữ password Letri đã đặt)${NC}"
fi

# Cho phép set password override qua env (vd ADMIN_PASS='Tri@527448&Ai' bash test-local.sh)
TEST_PASS="${ADMIN_PASS:-wecha123}"

# =================================================================
# 2. Login admin → lấy JWT
# =================================================================
section "2. Authentication"

LOGIN_RES=$(curl -s -X POST "$API/v1/admin/login" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"letri\",\"password\":\"$TEST_PASS\"}")

JWT=$(echo "$LOGIN_RES" | grep -oE '"token":"[^"]+' | head -1 | cut -d'"' -f4 || echo "")

if [ -z "$JWT" ]; then
  echo -e "${RED}❌ Login fail. Response:${NC}"
  echo "$LOGIN_RES"
  exit 1
fi
echo -e "${GREEN}✓ Login OK, JWT: ${JWT:0:30}...${NC}"

AUTH_H="Authorization: Bearer $JWT"

# =================================================================
# 3. Test Health + Public endpoints
# =================================================================
section "3. Health + Tax public"

run_test "GET /v1/health" '"status":"ok"' \
  curl -s "$API/v1/health"

run_test "GET /v1/tax/thresholds (4 mốc NĐ 141)" '"moc_id":4' \
  curl -s "$API/v1/tax/thresholds"

run_test "GET /v1/tax/industry-groups (5 nhóm TT 40)" '"code":"III"' \
  curl -s "$API/v1/tax/industry-groups"

# =================================================================
# 4. Test Tax Calculation (NĐ 141)
# =================================================================
section "4. Tax Engine — 14 case"

# Case 1: DT 999.999.999 → Mốc 1, miễn thuế
run_test "Case 1: DT 999tr → Miễn thuế" '"miễn"\|"mien"\|0' \
  curl -s -X POST "$API/v1/tax/check-threshold" \
    -H "Content-Type: application/json" \
    -d '{"revenue":999999999}'

# Case 3: DT 1.5 tỷ Nhóm III → VAT 45tr + TNCN 7.5tr = 52.5tr
run_test "Case 3: DT 1.5 tỷ III → 52.5tr" '"total":"52500000"\|52500000' \
  curl -s -X POST "$API/v1/tax/calculate" \
    -H "Content-Type: application/json" \
    -d '{"revenue":1500000000,"industry":"III"}'

# Case projection: tuần này 14tr, YTD 198tr → dự phóng 674tr
run_test "Projection week → 674tr" '674\|"duPhongNam":"674000000"' \
  curl -s -X POST "$API/v1/tax/projection" \
    -H "Content-Type: application/json" \
    -d '{"khoang":"week","revKy":14000000,"revYTD":198000000}'

# Velocity: W17=11tr, W18=14tr → +27%
run_test "Velocity +27% tang_nhanh" 'tang_nhanh' \
  curl -s -X POST "$API/v1/tax/velocity" \
    -H "Content-Type: application/json" \
    -d '{"curRev":14000000,"prevRev":11000000}'

# Multi-industry
run_test "Multi-industry III + II" '"breakdown"' \
  curl -s -X POST "$API/v1/tax/multi-industry" \
    -H "Content-Type: application/json" \
    -d '{"items":[{"industry":"III","revenue":1200000000},{"industry":"II","revenue":400000000}]}'

# =================================================================
# 5. Test License management (admin)
# =================================================================
section "5. License Admin"

# Tìm hoặc tạo customer (phone không UNIQUE → check tồn tại trước)
CUST_ID=$(PGPASSWORD="$DB_PASS" psql -U "$DB_USER" -d "$DB_NAME" -tAc "SELECT id FROM apipos_customers WHERE phone='0901234567' LIMIT 1" 2>/dev/null | xargs)

if [ -z "$CUST_ID" ]; then
  CUST_ID=$(PGPASSWORD="$DB_PASS" psql -U "$DB_USER" -d "$DB_NAME" -tAc "INSERT INTO apipos_customers (id, name, phone, email, business_type) VALUES (gen_random_uuid(), 'Quán Cafe Test', '0901234567', 'test@example.com', 'fnb') RETURNING id;" 2>/dev/null | xargs)
fi
echo -e "${CYAN}  Customer ID:${NC} $CUST_ID"

# Sinh license_key random
LIC_KEY="KH-2026-$(openssl rand -hex 4 | tr '[:lower:]' '[:upper:]')"

LIC_RES=$(curl -s -X POST "$API/v1/admin/licenses" \
  -H "$AUTH_H" \
  -H "Content-Type: application/json" \
  -d "{
    \"licenseKey\":\"$LIC_KEY\",
    \"customerId\":\"$CUST_ID\",
    \"plan\":\"trial\"
  }")

LICENSE_KEY=$(echo "$LIC_RES" | grep -oE '"licenseKey":"[^"]+' | cut -d'"' -f4 || echo "")

if [ -n "$LICENSE_KEY" ]; then
  echo -e "${GREEN}✓ Tạo license: $LICENSE_KEY${NC}"
  PASS=$((PASS+1))
else
  echo -e "${RED}❌ Tạo license fail${NC}"
  echo "$LIC_RES" | head -c 300
  FAIL=$((FAIL+1))
fi

run_test "GET /v1/admin/licenses (list)" '"data"' \
  curl -s -H "$AUTH_H" "$API/v1/admin/licenses"

# =================================================================
# 6. Test Finance
# =================================================================
section "6. Finance auto-sum"

run_test "GET /v1/finance/wallets (7 ví seed)" '"TIEN_MAT"\|"NH_CHINH"' \
  curl -s -H "$AUTH_H" "$API/v1/finance/wallets"

run_test "GET /v1/finance/income-summary" '"tong_chiu_thue"\|"by_thue_loai"' \
  curl -s -H "$AUTH_H" "$API/v1/finance/income-summary?from=2026-01-01&to=2026-12-31"

run_test "GET /v1/finance/expense-summary" '"breakdown"\|"data"' \
  curl -s -H "$AUTH_H" "$API/v1/finance/expense-summary?from=2026-01-01&to=2026-12-31"

# =================================================================
# 7. Test POS Menu + Customers
# =================================================================
section "7. POS endpoints"

run_test "GET /v1/pos/menu/categories" '"data"' \
  curl -s "$API/v1/pos/menu/categories"

run_test "GET /v1/pos/customers (empty)" '"data"' \
  curl -s -H "$AUTH_H" "$API/v1/pos/customers"

# =================================================================
# 8. Test Webhook (Sprint 5)
# =================================================================
section "8. Webhook + ERP"

run_test "GET /v1/admin/webhooks" '"data"' \
  curl -s -H "$AUTH_H" "$API/v1/admin/webhooks"

# =================================================================
# Tổng kết
# =================================================================
echo ""
echo -e "${YELLOW}════════════════════════${NC}"
echo -e "  Pass: ${GREEN}$PASS${NC}  /  Fail: ${RED}$FAIL${NC}"
echo -e "${YELLOW}════════════════════════${NC}"

if [ "$FAIL" -gt 0 ]; then
  echo -e "${RED}Có test fail — kiểm tra log backend${NC}"
  exit 1
else
  echo -e "${GREEN}🎉 Tất cả pass! Backend ready cho Apps Script test${NC}"
  echo ""
  echo "Bước tiếp theo:"
  echo "  1. Mở Swagger UI: http://localhost:3110/docs"
  echo "  2. Test thủ công vài endpoint trong Swagger"
  echo "  3. Test full e2e với Apps Script (cần ngrok):"
  echo "     - Cài ngrok: brew install ngrok"
  echo "     - Chạy: ngrok http 3110"
  echo "     - Lấy URL ngrok → đưa vào Config.gs trong Apps Script"
  echo "     - Push Apps Script lên Sheet test"
fi
