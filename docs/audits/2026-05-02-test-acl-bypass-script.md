# AUDIT — `scripts/test-acl-bypass.sh` (1/5/2026)

> Mục đích: trước khi chạy 8 test ACL trên prod sau deploy `n8n/005`, em audit script và phát hiện 2 false-positive + 1 endpoint thiếu. Đã tự fix 2/3.

## Tóm tắt

| # | Test | Vấn đề | Trạng thái |
|---|------|--------|------------|
| 1 | NV CN gọi `/manufacturing/orders` → expect 403 | OK | — |
| 2 | NV CN không thấy SP `is_for_production=true` | OK (giả định BE wire isForProduction filter) | — |
| 3 | NV CN không thấy NCC `factory_secret=true` | OK | — |
| 4 | NV CN xem 1 SP → `costPrice` ẩn | OK (BE phải null hoá costPrice) | — |
| 5 | **NV CN HCM chỉ thấy kho HCM** | ❌ Dùng `branchCode` không tồn tại trong response → **luôn pass false-positive** | ✅ FIXED bằng `branchId` UUID |
| 6 | Header `X-Database-Id` giả → expect 400/403 | OK | — |
| 7 | NV CN không có perm `manufacturing.*` | OK (`/auth/me` trả `permissions[]`) | — |
| 8 | **Audit log warehouse_access_log tăng** | ❌ Endpoint `/admin/warehouse-access-log/count` chưa tồn tại | ✅ FIXED bằng SSH psql trực tiếp (cần `PROD_SSH=root@157.10.199.124`) |

## Fix đã apply

**File:** `scripts/test-acl-bypass.sh` (sửa 3 chỗ — chưa commit, chờ Letri OK):

1. Thêm `HCM_BRANCH_ID="${HCM_BRANCH_ID:-f01dc863-4911-478b-beea-55c596f2eda4}"` global
2. TEST 5: thay query `.branchCode != "HCM"` → `.branchId != $hcm` (UUID)
3. TEST 8: thay HTTP endpoint → SSH psql `SELECT COUNT(*) FROM warehouse_access_log` (trước/sau gọi API), cần `PROD_SSH` env var

## Cách chạy đúng

```bash
export API="https://erp.wecha.vn/api"
export ADMIN_TOKEN="..."        # Letri scope=all
export MANAGER_TOKEN="..."      # Quản lý CN HCM
export SALES_TOKEN="..."        # NV CN HCM
export HCM_BRANCH_ID="f01dc863-4911-478b-beea-55c596f2eda4"   # Vua An Toàn HCM
export PROD_SSH="root@157.10.199.124"                          # Cho TEST 8

./scripts/test-acl-bypass.sh
```

PASS 8/8 → mở pilot 6/5. FAIL bất kỳ → STOP, fix.

## Issue chưa fix (defer post-pilot)

- **Endpoint `/admin/warehouse-access-log/count`** chưa có. Sau pilot có thể thêm endpoint REST cho UI/audit dashboard. Hiện dùng SSH psql là OK cho test bypass.
- **Module `products` có thể chưa wire INSERT vào `warehouse_access_log`** khi NV truy cập NL bí mật. Nếu TEST 8 FAIL sau deploy → audit log gap, cần Wave 2 task.

## Memory rule liên quan

- ⭐ SSH READ production OK (rule 9) — TEST 8 dùng SSH `SELECT COUNT(*)` an toàn
- Letri tự gõ token trên terminal (KHÔNG paste secret trong chat — rule 2)
