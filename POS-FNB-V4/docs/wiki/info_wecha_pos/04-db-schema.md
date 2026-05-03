# DB Schema — Phache POS API v4

**Updated**: 2026-05-03
**Database**: PostgreSQL 14, port 5433
**DB name**: `phache_pos_db`
**User**: `phache_pos_user`

---

## Migration timeline

| Timestamp | Tên class | Bảng tạo mới | Sprint |
|-----------|-----------|-------------|--------|
| 1777617886847 | Init | Tất cả bảng gốc (pos, inv, license cũ) | 1 |
| 1777800000000 | CostEngine | `apipos_cost_recipe_mon`, `apipos_cost_recipe_btp`, `apipos_cost_mon_cache` | 2 |
| 1777850000000 | CustomerExtraFields | Extend `apipos_customers` | 3 |
| 1778000000000 | Sprint5WebhookEndpoints | `apipos_events`, `apipos_webhook_endpoints` | 5 |
| **1778100000000** | **AutoPosKeyFlow** | `apipos_lic_orders`, `apipos_promo_codes`, `apipos_pos_audit`, `apipos_bank_transactions` | 6 |
| **1778200000000** | **CreateBranches** | `apipos_branches` | 6 |
| **1778300000000** | **CreateStaff** | `apipos_staff` | 6 |
| **1778310000000** | **CreateTransfer** | `apipos_inv_transfer`, `apipos_inv_transfer_items` | 6 |
| **1778320000000** | **BranchSettings** | `apipos_branch_settings` | 6 |
| **1778330000000** | **GiaBanCN** | `apipos_pos_menu_branch_prices` | 6 |
| **1778400000000** | **CreateCanhBaoLog** | `apipos_canh_bao_log`, `apipos_zalo_oa_config` | 6 |

**Bold** = tạo mới trong sprint 6 (1-3/5/2026).

---

## ER Diagram (text)

```
apipos_customers (1) ──────────────────── (N) apipos_lic_keys
       │                                          │
       │ (1-N)                                    │ order_id (FK)
       ▼                                          ▼
apipos_branches (1) ──────── (N) apipos_lic_orders ──── apipos_bank_transactions
       │                              │ pos_key_id (FK)      matched_order_id (FK)
       │ (1-N)                        ▼
       ├──── apipos_staff          apipos_promo_codes (standalone)
       │
       ├──── apipos_branch_settings (1-1 per branch)
       │
       └──── apipos_pos_menu_branch_prices (N)
                    │ menu_item_id (FK)
                    ▼
             apipos_pos_menu_items

apipos_canh_bao_log ──── customer_id (FK) ──── apipos_customers
apipos_zalo_oa_config ── customer_id (FK) ──── apipos_customers

apipos_inv_transfer ──── from_branch_id / to_branch_id ──── apipos_branches
       │ (1-N)
       ▼
apipos_inv_transfer_items
```

---

## Bảng mới Sprint 6

### apipos_lic_orders

Đơn đăng ký license. Tạo khi khách chọn plan, tracking đến khi thanh toán xong.

| Cột | Kiểu | Not null | Ghi chú |
|-----|------|---------|---------|
| `id` | uuid | Y | PK, gen_random_uuid() |
| `order_token` | varchar(16) | Y | UNIQUE — khách dùng để check status |
| `email` | varchar(255) | Y | |
| `phone` | varchar(20) | Y | |
| `shop_name` | varchar(255) | Y | |
| `owner_name` | varchar(255) | | |
| `address` | text | | |
| `zalo_phone` | varchar(20) | | SĐT Zalo (có thể khác phone) |
| `industry` | varchar(50) | | Nhóm ngành (F&B, retail...) |
| `plan_code` | varchar(20) | Y | trial_1m / basic_6m / pro_1y / lifetime |
| `base_amount` | numeric(12,0) | Y | Giá gốc (VND) |
| `promo_code` | varchar(50) | | Mã KM đã áp |
| `promo_discount` | numeric(12,0) | Y | Số tiền giảm |
| `promo_grant` | varchar(20) | | Plan được tặng (override plan_code) |
| `final_amount` | numeric(12,0) | Y | = base - discount |
| `status` | varchar(20) | Y | pending / paid / expired / cancelled |
| `paid_at` | timestamptz | | |
| `bank_txn_id` | varchar(100) | | ID giao dịch ngân hàng |
| `bank_txn_raw` | jsonb | | Payload webhook Sepay raw |
| `pos_key_id` | uuid | | FK → apipos_lic_keys.id |
| `raw_form_json` | jsonb | | Form data raw khi tạo đơn |
| `expires_at` | timestamptz | Y | Đơn hết hạn chờ CK |
| `created_at` | timestamptz | Y | |
| `updated_at` | timestamptz | Y | |

**Index**: `idx_lic_orders_status_expires (status, expires_at)`, `idx_lic_orders_email`
**Unique**: `UQ_apipos_lic_orders_token (order_token)`

---

### apipos_promo_codes

Mã khuyến mại. Admin tạo qua Swagger `/v1/admin/promo-codes`.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | uuid PK | |
| `code` | varchar(50) UNIQUE | Ví dụ: WELCOME1M, GIAM20 |
| `grant_type` | varchar(20) | `free_plan` / `percent` / `fixed` |
| `grant_value` | numeric(12,0) | Plan code (free_plan) hoặc số tiền/% |
| `max_uses` | integer | NULL = không giới hạn |
| `used_count` | integer | Default 0, tăng khi dùng |
| `per_email_limit` | integer | Default 1 (mỗi email dùng tối đa N lần) |
| `valid_from` | timestamptz | Default now() |
| `valid_until` | timestamptz | NULL = không hết hạn |
| `is_active` | boolean | Toggle bật/tắt |
| `notes` | text | Ghi chú nội bộ |
| `created_by` | varchar(100) | Admin email tạo mã |
| `created_at` | timestamptz | |

**Unique**: `UQ_apipos_promo_codes_code`

---

### apipos_pos_audit

Audit log bất biến. Ghi mọi action quan trọng (tạo/sửa/xóa order, phát key, ...).

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | bigserial PK | Auto-increment |
| `entity` | varchar(30) | `order` / `lic_key` / `staff` / ... |
| `entity_id` | uuid | ID của record bị tác động |
| `action` | varchar(30) | `CREATE` / `UPDATE` / `DELETE` / `KEY_ISSUED` |
| `actor` | varchar(100) | admin email hoặc `system` |
| `payload` | jsonb | Before/after hoặc dữ liệu liên quan |
| `created_at` | timestamptz | |

**Index**: `idx_audit_entity (entity, entity_id)`, `idx_audit_created (created_at DESC)`

---

### apipos_bank_transactions

Giao dịch ngân hàng nhận từ Sepay webhook. Mỗi CK vào = 1 row.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | bigserial PK | |
| `gateway` | varchar(50) | `sepay` / `vnpay` / `momo` |
| `external_id` | varchar(100) | ID giao dịch từ gateway |
| `reference_code` | varchar(100) | Nội dung CK (match order_token) |
| `account_number` | varchar(50) | TK nhận tiền |
| `amount` | numeric(12,0) | Số tiền (VND) |
| `transfer_type` | varchar(10) | `in` / `out` |
| `content` | text | Nội dung giao dịch raw |
| `transaction_date` | timestamptz | Thời điểm GD thực tế |
| `matched_order_id` | uuid | FK → apipos_lic_orders.id (sau match) |
| `matched_token` | varchar(16) | Order token được match |
| `processed_at` | timestamptz | Khi đã xử lý (cấp key) |
| `raw_payload` | jsonb | Payload Sepay webhook đầy đủ |
| `created_at` | timestamptz | |

**Unique**: `uniq_bank_txn_external (gateway, external_id)` — tránh duplicate webhook
**Index**: `idx_bank_txn_matched_order`

---

### apipos_branches

Chi nhánh quán. 1 customer có thể có nhiều chi nhánh.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | uuid PK | |
| `customer_id` | uuid FK | → apipos_customers.id ON DELETE RESTRICT |
| `ten_cn` | varchar(255) | Tên chi nhánh (VD: "Cơ sở 1 - Quận 1") |
| `dia_chi` | text | Địa chỉ |
| `sdt` | varchar(20) | SĐT chi nhánh |
| `is_main` | boolean | Chi nhánh chính (1 per customer) |
| `is_active` | boolean | |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

**Index**: `idx_branches_customer (customer_id)`

---

### apipos_staff

Nhân viên POS. RBAC theo 6 role.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | uuid PK | |
| `customer_id` | uuid FK | ON DELETE CASCADE |
| `branch_id` | uuid FK | → apipos_branches.id, có thể NULL (cross-branch) |
| `username` | varchar(50) | UNIQUE per customer (case-sensitive) |
| `password_hash` | varchar(255) | bcrypt |
| `full_name` | varchar(255) | |
| `role_code` | varchar(30) | `OWNER`/`MANAGER`/`CASHIER`/`BARISTA`/`WAREHOUSE`/`ACCOUNTANT` |
| `phone` | varchar(20) | |
| `email` | varchar(255) | |
| `is_active` | boolean | |
| `is_deleted` | boolean | Soft delete |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

**Unique**: `uniq_staff_username_per_customer (customer_id, username) WHERE is_deleted = false`
**Index**: `idx_staff_customer_id`, `idx_staff_branch_id WHERE branch_id IS NOT NULL`

---

### apipos_branch_settings

Cài đặt riêng theo chi nhánh. 1-1 với apipos_branches.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | uuid PK | |
| `branch_id` | uuid UNIQUE FK | ON DELETE CASCADE |
| `receipt_header` | text | Header in hóa đơn |
| `receipt_footer` | text | Footer in hóa đơn |
| `printer_type` | varchar(30) | `80mm` / `58mm` / `A4` |
| `tax_enabled` | boolean | Bật/tắt tính thuế |
| `point_enabled` | boolean | Bật/tắt tích điểm |
| `extra` | jsonb | Reserved cho config mở rộng |
| `updated_at` | timestamptz | |

---

### apipos_pos_menu_branch_prices

Override giá menu theo chi nhánh. Nếu không có row → dùng giá gốc `apipos_pos_menu_items.gia_ban`.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | uuid PK | |
| `menu_item_id` | uuid FK | → apipos_pos_menu_items.id ON DELETE CASCADE |
| `branch_id` | uuid FK | → apipos_branches.id ON DELETE CASCADE |
| `gia_ban_override` | int | Giá bán (VND) cho chi nhánh này |
| `is_active` | boolean | |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

**Unique**: `uq_menu_branch_price (menu_item_id, branch_id)`
**Index**: `idx_menu_branch_prices_menu`, `idx_menu_branch_prices_branch`

---

### apipos_canh_bao_log

Dedup log cảnh báo Zalo OA / Telegram. Tránh gửi thông báo trùng cho cùng sự kiện.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | bigserial PK | |
| `customer_id` | uuid FK | ON DELETE SET NULL |
| `branch_id` | uuid | Soft ref (không FK) |
| `loai` | varchar(30) | `TAX_THRESHOLD` / `LOW_STOCK` / `BIG_ORDER` |
| `dedup_key` | varchar(200) | VD: `TAX_500M_2026_<branchUUID>` |
| `sent_to` | varchar(20) | `zalo` / `telegram` / `both` |
| `sent_at` | timestamptz | |
| `payload` | jsonb | Data khi gửi |

**Unique**: `uniq_canh_bao_dedup (customer_id, dedup_key)`
**Index**: `idx_canh_bao_sent_at (sent_at DESC)`, `idx_canh_bao_loai_branch (loai, branch_id)`

---

### apipos_zalo_oa_config

Lưu Zalo OA credentials theo customer. Dạng key-value flexible.

| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| `id` | bigserial PK | |
| `customer_id` | uuid FK | ON DELETE CASCADE |
| `khoa` | varchar(100) | `access_token` / `refresh_token` / `oa_id` |
| `gia_tri` | text | Giá trị (token string) |
| `updated_at` | timestamptz | |

**Unique**: `uniq_zalo_config_key (customer_id, khoa)`

---

## Index chiến lược (performance-critical)

| Index | Bảng | Columns | Mục đích |
|-------|------|---------|---------|
| `uniq_orders_token` | `apipos_lic_orders` | `order_token` | Lookup nhanh khi khách poll status |
| `uniq_bank_txn_external` | `apipos_bank_transactions` | `gateway, external_id` | Idempotent webhook |
| `idx_keys_expires_active` | `apipos_lic_keys` | `expires_at, is_active` | Cron kiểm tra key sắp hết hạn |
| `idx_lic_orders_status_expires` | `apipos_lic_orders` | `status, expires_at` | Cron expire pending orders |
| `uniq_canh_bao_dedup` | `apipos_canh_bao_log` | `customer_id, dedup_key` | Dedup notification |
| `uniq_staff_username_per_customer` | `apipos_staff` | `customer_id, username` WHERE `is_deleted=false` | Partial index login lookup |

---

## Bảng gốc (Sprint 1-5, không thay đổi Sprint 6)

Xem thêm trong migration `1777617886847-Init.ts`. Các prefix:

- `apipos_lic_keys` — license keys
- `apipos_lic_sheet_bindings` — binding key ↔ Google Sheet
- `apipos_lic_api_call_logs` — log API call
- `apipos_pos_menu_items` — món ăn
- `apipos_pos_menu_options/choices` — topping/size
- `apipos_pos_orders/items/payments` — đơn POS
- `apipos_inv_nguyen_lieu/nhap_kho/xuat_kho/log_kho` — kho
- `apipos_customers` — khách hàng SaaS
- `apipos_finance_thuchi/wallets/assets/categories` — thu chi
- `apipos_tax_*` — engine thuế NĐ141
