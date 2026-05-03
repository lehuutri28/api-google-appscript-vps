# Bảng Giá & Khuyến Mại — Phache POS API v4

**Cập nhật**: 2026-05-03
**Swagger admin**: `https://api.phache.com.vn/v1/docs` (cần ADMIN_JWT)

---

## Bảng giá hiện tại

| Plan code | Thời hạn | Giá gốc | Ghi chú |
|-----------|---------|---------|---------|
| `trial_1m` | 1 tháng | **FREE** | Không cần thanh toán, cấp key ngay |
| `basic_6m` | 6 tháng | **250,000 VND** | |
| `pro_1y` | 12 tháng | **500,000 VND** | |
| `lifetime` | Vĩnh viễn | **2,500,000 VND** | Không bao giờ hết hạn |

### Logic thời hạn

1. Đơn có `promo_grant` (VD: `WELCOME1M` grant `trial_1m`) → cấp key theo `promo_grant`, **bỏ qua** `plan_code` trong đơn
2. Đơn không có `promo_grant` → cấp key theo `plan_code`
3. `trial_1m` và `order_promo_free` → `final_amount = 0` → cấp key ngay không chờ CK
4. `lifetime` → `duration_type = 'lifetime'`, `expires_at` = 100 năm sau (9999)

---

## Mã khuyến mại đã seed (production)

| Mã | grant_type | grant_value | Tác dụng | Giới hạn |
|----|-----------|------------|---------|---------|
| `WELCOME1M` | `free_plan` | `trial_1m` | Tặng 1 tháng trial, không cần CK | 1 lần/email, 1000 tổng |
| `WECHAVIP6M` | `free_plan` | `basic_6m` | Tặng 6 tháng miễn phí | 1 lần/email, 50 tổng |
| `LIFEVIP` | `free_plan` | `lifetime` | Lifetime license miễn phí | 1 lần/email, 5 tổng |
| `GIAM20` | `percent` | 20 | Giảm 20% giá cuối | 1 lần/email, không giới hạn tổng |
| `GIAM100K` | `fixed` | 100000 | Giảm 100,000 VND | 1 lần/email, không giới hạn tổng |

---

## Cách Letri tạo mã mới (qua Swagger)

### Bước 1 — Lấy ADMIN_JWT

Mở terminal, SSH vào VPS rồi lấy token:
```bash
curl -s -X POST https://api.phache.com.vn/v1/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@phache.com.vn","password":"<ADMIN_PASS>"}'
```

Copy `access_token` từ response.

### Bước 2 — Mở Swagger

Mở browser: `https://api.phache.com.vn/v1/docs`

Click "Authorize" → dán token vào.

### Bước 3 — Tạo mã

API: `POST /v1/admin/promo-codes`

Ví dụ tạo mã giảm 50k cho sự kiện:

```json
{
  "code": "SUKIEN50K",
  "grant_type": "fixed",
  "grant_value": 50000,
  "max_uses": 100,
  "per_email_limit": 1,
  "valid_from": "2026-05-01T00:00:00Z",
  "valid_until": "2026-05-31T23:59:59Z",
  "notes": "Sự kiện ra mắt tháng 5/2026"
}
```

Ví dụ tạo mã tặng 3 tháng cho đại lý:

```json
{
  "code": "DAILY3M",
  "grant_type": "free_plan",
  "grant_value": "basic_6m",
  "max_uses": 10,
  "per_email_limit": 1,
  "notes": "Mã cho đại lý khu vực"
}
```

### Các giá trị grant_type

| grant_type | grant_value | Ý nghĩa |
|-----------|------------|---------|
| `free_plan` | `trial_1m` / `basic_6m` / `pro_1y` / `lifetime` | Tặng plan miễn phí |
| `percent` | 1-100 | Giảm N% |
| `fixed` | số tiền VND | Giảm N đồng |

---

## Logic validate mã (backend)

```
1. Tìm mã theo code (case-insensitive, UPPER transform)
2. Check is_active = true
3. Check valid_from <= now() <= valid_until (null = không hết hạn)
4. Check used_count < max_uses (null = không giới hạn)
5. Check email đã dùng mã này < per_email_limit lần
6. Nếu pass → tính discount:
   - free_plan: final_amount = 0, promo_grant = grant_value
   - percent: discount = base_amount * grant_value / 100
   - fixed: discount = min(base_amount, grant_value)
7. Khi đơn paid → tăng used_count + 1
```

---

## Xem thống kê mã (Swagger hoặc SQL)

```sql
-- Top 10 mã được dùng nhiều nhất
SELECT code, used_count, max_uses, is_active
FROM apipos_promo_codes
ORDER BY used_count DESC
LIMIT 10;

-- Mã nào còn hiệu lực
SELECT code, grant_type, grant_value, used_count, valid_until
FROM apipos_promo_codes
WHERE is_active = true
  AND (valid_until IS NULL OR valid_until > now())
  AND (max_uses IS NULL OR used_count < max_uses)
ORDER BY created_at DESC;
```

---

## Tắt mã khẩn cấp

```bash
# Qua Swagger: PATCH /v1/admin/promo-codes/{id} với body {"is_active": false}
# Hoặc SQL nhanh:
ssh root@157.10.199.124
psql -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db \
  -c "UPDATE apipos_promo_codes SET is_active = false WHERE code = 'MAU_CAN_TAT';"
```

---

## Lịch sử đơn hàng (audit)

```sql
-- Xem đơn gần nhất
SELECT order_token, email, plan_code, promo_code, final_amount, status, created_at
FROM apipos_lic_orders
ORDER BY created_at DESC
LIMIT 20;

-- Đơn pending quá 24h (chưa thanh toán)
SELECT order_token, email, final_amount, created_at
FROM apipos_lic_orders
WHERE status = 'pending'
  AND created_at < now() - interval '24 hours'
ORDER BY created_at;
```
