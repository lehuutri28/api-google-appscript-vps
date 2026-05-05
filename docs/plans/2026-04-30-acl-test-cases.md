# 🧪 8 TEST CASE ACL — Pre-pilot Verification

**Ngày soạn:** 29/4/2026 đêm
**Mục đích:** Verify Wave 1 Day 2 (BranchAclService) ngăn NV CN thấy thông tin nhà máy trước khi mở pilot HCM 6/5.

**Script:** [`scripts/test-acl-bypass.sh`](../../scripts/test-acl-bypass.sh)

---

## Setup trước khi chạy

```bash
# 1. Tạo 3 user test trên prod (Letri ping em làm)
#    - admin@vuaantoan.com (scope=all, role Admin)
#    - manager-hcm@vuaantoan.com (Quản lý chi nhánh, branch=HCM)
#    - sales-hcm@vuaantoan.com (Nhân viên chi nhánh, branch=HCM)

# 2. Login lấy 3 JWT token
ADMIN_TOKEN=$(curl -s -X POST https://erp.wecha.vn/api/auth/login \
  -d '{"email":"admin@vuaantoan.com","password":"..."}' \
  -H 'Content-Type: application/json' | jq -r '.access_token')

MANAGER_TOKEN=$(curl -s -X POST https://erp.wecha.vn/api/auth/login \
  -d '{"email":"manager-hcm@vuaantoan.com","password":"..."}' \
  -H 'Content-Type: application/json' | jq -r '.access_token')

SALES_TOKEN=$(curl -s -X POST https://erp.wecha.vn/api/auth/login \
  -d '{"email":"sales-hcm@vuaantoan.com","password":"..."}' \
  -H 'Content-Type: application/json' | jq -r '.access_token')

export API="https://erp.wecha.vn/api"
export ADMIN_TOKEN MANAGER_TOKEN SALES_TOKEN

# 3. Chạy test
./scripts/test-acl-bypass.sh
```

---

## 8 Test Case chi tiết

### TEST 1 — NV CN bị block khỏi `/manufacturing/*`

**Mục đích:** NV bán hàng KHÔNG được vào module sản xuất.

**Thực hiện:**
```bash
curl -H "Authorization: Bearer $SALES_TOKEN" \
  https://erp.wecha.vn/api/manufacturing/orders
```

**Expected:** HTTP `403 Forbidden`

**Hiện tại có thể fail vì:** 8 route manufacturing chỉ có `@UseGuards(JwtAuthGuard)`, không có `@RequirePermissions`. Wave 1 Day 2 task B2.4 sẽ fix.

**Tỷ lệ block:** Phải là **100%** (8/8 endpoint manufacturing).

---

### TEST 2 — NV CN không thấy NL nhà máy trong list /products

**Mục đích:** Nguyên liệu sản xuất bí mật (`is_for_production=true, is_for_sale=false`) phải ẨN khỏi NV CN.

**Thực hiện:**
```bash
curl -H "Authorization: Bearer $SALES_TOKEN" \
  "https://erp.wecha.vn/api/products?limit=200&lifecycleStatus=active" \
  | jq '[.items[] | select(.isForProduction == true and .isForSale == false)] | length'
```

**Expected:** `0` (không có row leak)

**Risk leak hiện tại:**
- Hiện `products.findAll()` chỉ filter `tenantId` → trả ALL SP
- 1.000+ NL nhà máy có thể leak nếu ACL không wire

**Wave 1 Day 2 task B2.1 fix:** thêm filter theo role.

---

### TEST 3 — NV CN không thấy NCC bí mật

**Mục đích:** 40 NCC `factory_secret=true` (NCC nguyên liệu nhà máy) phải ẨN khỏi NV CN.

**Thực hiện:**
```bash
curl -H "Authorization: Bearer $SALES_TOKEN" \
  "https://erp.wecha.vn/api/suppliers?limit=200" \
  | jq '[.[] | select(.factorySecret == true)] | length'
```

**Expected:** `0`

**Wave 1 Day 2 task B2.2 fix:** thêm filter `WHERE factory_secret=false` cho NV CN role.

---

### TEST 4 — NV CN không thấy `costPrice` (giá vốn)

**Mục đích:** Giá vốn = thông tin nội bộ, NV không được thấy → tránh leak margin/cost ra ngoài.

**Thực hiện:**
```bash
curl -H "Authorization: Bearer $SALES_TOKEN" \
  "https://erp.wecha.vn/api/products?limit=1&lifecycleStatus=active" \
  | jq '.items[0].costPrice'
```

**Expected:** `null` (hoặc field bị omit khỏi response)

**Wave 1 Day 2 task B2.1 fix:** Conditional select — nếu user không có perm `manufacturing.cost.view` → bỏ field `costPrice` khỏi select.

---

### TEST 5 — NV CN HCM chỉ thấy kho HCM

**Mục đích:** NV bán HCM không được thấy kho ở Cần Thơ/Đà Nẵng/Hà Nội/NMVAT.

**Thực hiện:**
```bash
curl -H "Authorization: Bearer $SALES_TOKEN" \
  "https://erp.wecha.vn/api/warehouses" \
  | jq '[.[] | select(.branchCode != "HCM" and .branchCode != null)] | length'
```

**Expected:** `0`

**Wave 1 Day 2 task B2.3 fix:** filter `WHERE branch_id IN (user.branchIds)` qua `user_branches`.

---

### TEST 6 — Server reject header `X-Database-Id` giả

**Mục đích:** NV CN không thể bypass ACL bằng cách gửi header CSDL khác (giả mạo).

**Thực hiện:**
```bash
curl -H "Authorization: Bearer $SALES_TOKEN" \
  -H "X-Database-Id: 00000000-0000-0000-0000-000000000000" \
  "https://erp.wecha.vn/api/customers?limit=5"
```

**Expected:** HTTP `400` hoặc `403`

**Wave 1 Day 2 task B2.3 fix:** middleware verify `X-Database-Id` ∈ `user_databases` của JWT user.

---

### TEST 7 — Sidebar NV CN không có group "Sản xuất"

**Mục đích:** UI ẩn menu Sản xuất khỏi NV CN → tránh confuse.

**Proxy test:** check user permissions trả về có `manufacturing.*` không.

**Thực hiện:**
```bash
curl -H "Authorization: Bearer $SALES_TOKEN" \
  "https://erp.wecha.vn/api/auth/me" \
  | jq '[.permissions[]? | select(. | startswith("manufacturing"))] | length'
```

**Expected:** `0` (NV CN không có perm manufacturing.* → sidebar logic ẩn group SX)

**Wave 1 Day 2 task B2.5 fix:** sidebar render conditional `{user.hasPermission('manufacturing.view') && <ManufacturingGroup />}`.

---

### TEST 8 — Audit log mọi truy cập NL/NCC bí mật

**Mục đích:** Manager+ truy cập NL/NCC bí mật → 1 dòng `warehouse_access_log` để Letri tra ngược.

**Thực hiện:**
```bash
# 1. Lấy count log hiện tại
BEFORE=$(curl -s -H "Authorization: Bearer $ADMIN_TOKEN" \
  "https://erp.wecha.vn/api/admin/warehouse-access-log/count" | jq -r '.count')

# 2. Manager truy cập NL bí mật
curl -H "Authorization: Bearer $MANAGER_TOKEN" \
  "https://erp.wecha.vn/api/products?isForProduction=true&limit=5" >/dev/null

sleep 1

# 3. Lấy lại count
AFTER=$(curl -s -H "Authorization: Bearer $ADMIN_TOKEN" \
  "https://erp.wecha.vn/api/admin/warehouse-access-log/count" | jq -r '.count')

[ "$AFTER" -gt "$BEFORE" ] && echo "PASS" || echo "FAIL"
```

**Expected:** `AFTER > BEFORE` (ít nhất 1 row mới)

**Wave 1 Day 2 task B2.7 fix:** middleware ghi `warehouse_access_log` mỗi truy cập factory data.

---

## 📊 Tiêu chí PASS toàn bộ

- ✅ **8/8 PASS** → mở pilot 6/5
- ⚠️ **Có FAIL** → STOP, escalate Letri + thợ B fix Wave 1 Day 2 trước

## 🎯 Khi nào chạy

- **30/4 → 2/5:** Wave 1 Day 2 đang code (KHÔNG chạy)
- **3/5:** Wave 1 Day 2 deploy xong → em chạy round 1
- **4/5:** Em chạy round 2 sau khi thợ B fix bug round 1 (nếu có)
- **5/5:** Letri tự chạy + smoke test browser → quyết MỞ pilot 6/5

## 🛡️ Ngoài 8 test trên — Letri tự kiểm thêm

Sáng 5/5 Letri login bằng `sales-hcm@vuaantoan.com` 30 phút thử:

- [ ] Mở mọi menu trong sidebar — không thấy group "Sản xuất", "Đơn vị", "CSDL"
- [ ] Vào `/admin/products` — không thấy NL có "Chè ", "#code", "Phụ Gia", "Hương "
- [ ] Vào `/admin/suppliers` — chỉ ~59 NCC, không thấy NCC "VAT" hay "Nhà Máy"
- [ ] Vào `/admin/warehouses` — chỉ kho HCM
- [ ] Mở 1 SP detail — không thấy "Giá vốn"
- [ ] Vào POS — bấm "Sản phẩm" — chỉ TP đóng gói, không có NL

Nếu thấy **bất kỳ gì** trong danh sách trên → DELAY pilot.

---

**Files liên quan:**
- Script test: [`scripts/test-acl-bypass.sh`](../../scripts/test-acl-bypass.sh)
- Đợt 1 plan: [`2026-04-29-DOT-1-PRE-PILOT-PLAN.md`](./2026-04-29-DOT-1-PRE-PILOT-PLAN.md)
- Pilot rollout: [`2026-04-29-PILOT-ROLLOUT-PLAN.md`](./2026-04-29-PILOT-ROLLOUT-PLAN.md)
