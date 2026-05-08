# WIREFRAME — Loyalty Point + Voucher + Gift Card

**Owner**: C14 Opus MAX QA
**Date**: 2026-05-05
**Status**: Draft for Letri review
**Module path BE**: `apps/api/src/modules/customer-lms/loyalty/`, `apps/api/src/modules/sales/vouchers/`, `apps/api/src/modules/sales/gift-cards/`
**Audit gap**: HIGH #8 — KiotViet/Sapo có Loyalty, KH chuyển đối thủ nếu thiếu
**Memory rules**: `feedback_security_nl_sx_no_leak_pos`, `project_thu_phai_phan_loai_chiu_thue`, `project_birthday_promo_unique`

---

## 0. TÓM TẮT (cho Letri đọc 1 phút)

> 3 tính năng giữ chân khách:
> 1. **Tích điểm** (Loyalty): Khách mua nhiều → lên hạng Bạc/Vàng/Kim Cương → giảm giá tự động.
> 2. **Mã giảm giá** (Voucher): Tạo chiến dịch khuyến mãi (sinh nhật, mùa lễ, B2B) → in mã → khách nhập tại POS.
> 3. **Thẻ quà tặng** (Gift Card): Bán thẻ mệnh giá 100k/200k/500k/1tr → khách dùng thanh toán dần như tiền mặt.
>
> Hiện tại Wecha **không có cả 3** → mất khách quen vào tay KiotViet/Sapo.

---

## 1. MIGRATION RESERVE

**Reserve: `0126` → `0131`** (6 file SQL up + 6 down)

| # | File | Mục đích |
|---|------|----------|
| 0126 | `loyalty_programs.sql` | Bảng chương trình tích điểm (default 1 row "Wecha Tích Điểm") |
| 0127 | `loyalty_tiers_transactions.sql` | tiers + transactions + customer_points (3 bảng) |
| 0128 | `voucher_campaigns.sql` | Bảng chiến dịch voucher |
| 0129 | `vouchers_redemptions.sql` | vouchers + voucher_redemptions (2 bảng) |
| 0130 | `gift_cards.sql` | gift_cards + gift_card_transactions (2 bảng) |
| 0131 | `loyalty_voucher_giftcard_indexes.sql` | Index hiệu năng + RLS scope theo branch |

> **Quy tắc memory**: KHÔNG FK đến `tenants` / `users` (drift rule). Chỉ FK đến `customers`, `branches`, `orders`. Tenant scope qua middleware.

### 1.1 Schema chi tiết

```sql
-- 0126
CREATE TABLE loyalty_programs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL,
  code            varchar(40) UNIQUE NOT NULL,        -- 'WECHA_DEFAULT'
  name            varchar(200) NOT NULL,
  earn_rate       numeric(10,4) NOT NULL DEFAULT 0.001, -- 1k VND = 1 point
  redeem_rate     numeric(10,4) NOT NULL DEFAULT 10,    -- 1000 pt = 10k VND
  min_redeem_pt   integer NOT NULL DEFAULT 1000,
  is_active       boolean DEFAULT TRUE,
  reset_policy    varchar(20) DEFAULT 'YEARLY_31_12',   -- annual reset
  exclude_voucher boolean DEFAULT TRUE,                  -- chống farming
  exclude_giftcard boolean DEFAULT TRUE,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

-- 0127
CREATE TABLE loyalty_tiers (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id      uuid NOT NULL REFERENCES loyalty_programs(id) ON DELETE CASCADE,
  code            varchar(20) NOT NULL,        -- 'SILVER' | 'GOLD' | 'DIAMOND'
  name            varchar(100) NOT NULL,        -- 'Bạc' | 'Vàng' | 'Kim Cương'
  min_annual_spend numeric(15,2) NOT NULL,      -- 0 / 5_000_000 / 20_000_000
  discount_pct    numeric(5,2) DEFAULT 0,       -- 0 / 3 / 5
  badge_color     varchar(20),                  -- '#C0C0C0' / '#FFD700' / '#B9F2FF'
  perks_json      jsonb,                        -- { freeShipping: true, birthdayBonus: 100000 }
  sort_order      integer DEFAULT 0,
  UNIQUE(program_id, code)
);

CREATE TABLE customer_points (
  customer_id     uuid PRIMARY KEY REFERENCES customers(id),
  program_id      uuid NOT NULL REFERENCES loyalty_programs(id),
  current_balance integer NOT NULL DEFAULT 0 CHECK (current_balance >= 0), -- block âm
  lifetime_earned integer NOT NULL DEFAULT 0,
  annual_spend    numeric(15,2) NOT NULL DEFAULT 0,
  current_tier_id uuid REFERENCES loyalty_tiers(id),
  tier_expires_at timestamptz,                  -- 31/12 năm hiện tại
  last_activity_at timestamptz,
  phone_anchor    varchar(20)                   -- KH chưa account → tích theo SĐT
);
CREATE INDEX idx_cust_points_phone ON customer_points(phone_anchor) WHERE phone_anchor IS NOT NULL;

CREATE TABLE loyalty_transactions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL,
  customer_id     uuid NOT NULL REFERENCES customers(id),
  program_id      uuid NOT NULL REFERENCES loyalty_programs(id),
  branch_id       uuid REFERENCES branches(id),
  order_id        uuid REFERENCES orders(id),
  type            varchar(20) NOT NULL,         -- 'EARN' | 'REDEEM' | 'EXPIRE' | 'ADJUST' | 'BIRTHDAY_BONUS'
  points          integer NOT NULL,             -- + cho EARN, - cho REDEEM
  amount_vnd      numeric(15,2),                -- giá trị quy đổi VND
  balance_after   integer NOT NULL,
  note            text,
  created_by      uuid,
  created_at      timestamptz DEFAULT now()
);
CREATE INDEX idx_loyalty_tx_cust ON loyalty_transactions(customer_id, created_at DESC);
CREATE INDEX idx_loyalty_tx_order ON loyalty_transactions(order_id);

-- 0128
CREATE TABLE voucher_campaigns (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL,
  code            varchar(40) UNIQUE NOT NULL,  -- 'BIRTHDAY_2026', 'TET_2026'
  name            varchar(200) NOT NULL,
  type            varchar(20) NOT NULL,         -- 'PERCENT' | 'FIXED_VND'
  value           numeric(15,2) NOT NULL,        -- 10 (%) hoặc 50000 (VND)
  max_discount    numeric(15,2),                 -- cap cho PERCENT
  min_order       numeric(15,2) DEFAULT 0,
  max_use_per_code integer DEFAULT 1,
  max_use_total   integer,                       -- null = unlimited
  scope           varchar(20) DEFAULT 'ALL',     -- 'ALL' | 'F_AND_B' | 'COURSE' | 'B2B'
  applicable_categories jsonb,                   -- [cat_id1, ...]
  starts_at       timestamptz NOT NULL,
  ends_at         timestamptz NOT NULL,
  stack_with_loyalty boolean DEFAULT TRUE,
  stack_with_other_voucher boolean DEFAULT FALSE, -- % không cộng VND
  source          varchar(30) DEFAULT 'MANUAL',   -- 'MANUAL' | 'BIRTHDAY_AUTO' | 'B2B_BULK'
  is_active       boolean DEFAULT TRUE,
  created_at      timestamptz DEFAULT now()
);

-- 0129
CREATE TABLE vouchers (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id     uuid NOT NULL REFERENCES voucher_campaigns(id) ON DELETE CASCADE,
  code            varchar(40) UNIQUE NOT NULL,   -- 'WECHA-BD-X7K2'
  customer_id     uuid REFERENCES customers(id), -- null = bearer
  status          varchar(20) DEFAULT 'ACTIVE',  -- ACTIVE|USED|EXPIRED|REVOKED
  used_count      integer DEFAULT 0,
  issued_at       timestamptz DEFAULT now(),
  expires_at      timestamptz NOT NULL,
  used_at         timestamptz
);
CREATE INDEX idx_voucher_status ON vouchers(status, expires_at);
CREATE INDEX idx_voucher_customer ON vouchers(customer_id);

CREATE TABLE voucher_redemptions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_id      uuid NOT NULL REFERENCES vouchers(id),
  order_id        uuid NOT NULL REFERENCES orders(id),
  customer_id     uuid REFERENCES customers(id),
  branch_id       uuid REFERENCES branches(id),
  discount_amount numeric(15,2) NOT NULL,
  redeemed_at     timestamptz DEFAULT now(),
  redeemed_by     uuid,
  UNIQUE(voucher_id, order_id)                   -- chống reuse cùng đơn
);

-- 0130
CREATE TABLE gift_cards (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid NOT NULL,
  code            varchar(40) UNIQUE NOT NULL,   -- 'GC-2026-AB12CD'
  initial_balance numeric(15,2) NOT NULL,
  current_balance numeric(15,2) NOT NULL CHECK (current_balance >= 0),
  customer_id     uuid REFERENCES customers(id), -- null = chưa kích hoạt
  buyer_customer_id uuid REFERENCES customers(id),
  status          varchar(20) DEFAULT 'ACTIVE',  -- ACTIVE|REDEEMED|EXPIRED|REVOKED
  is_transferable boolean DEFAULT TRUE,           -- Letri chốt = TRUE
  is_revenue_recognized boolean DEFAULT FALSE,    -- F khi bán, T khi redeem (thuế)
  sold_at_order_id uuid REFERENCES orders(id),
  expires_at      timestamptz NOT NULL,
  pin_hash        varchar(255),                   -- bảo mật code
  created_at      timestamptz DEFAULT now()
);
CREATE INDEX idx_giftcard_customer ON gift_cards(customer_id);
CREATE INDEX idx_giftcard_status ON gift_cards(status, expires_at);

CREATE TABLE gift_card_transactions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_card_id    uuid NOT NULL REFERENCES gift_cards(id),
  type            varchar(20) NOT NULL,          -- 'SALE' | 'REDEEM' | 'REFUND' | 'TRANSFER' | 'EXPIRE'
  amount          numeric(15,2) NOT NULL,
  balance_after   numeric(15,2) NOT NULL,
  order_id        uuid REFERENCES orders(id),
  branch_id       uuid REFERENCES branches(id),
  from_customer_id uuid,
  to_customer_id  uuid,
  note            text,
  created_by      uuid,
  created_at      timestamptz DEFAULT now()
);
CREATE INDEX idx_gc_tx_card ON gift_card_transactions(gift_card_id, created_at DESC);

-- 0131
CREATE INDEX idx_voucher_campaign_active ON voucher_campaigns(is_active, starts_at, ends_at);
CREATE INDEX idx_loyalty_tx_branch ON loyalty_transactions(branch_id, created_at DESC);
-- + RLS policies tenant scope (3 module)
```

---

## 2. MODULE BACKEND

### 2.1 Loyalty (`customer-lms/loyalty/`)

```
loyalty/
├── loyalty.module.ts
├── controllers/
│   ├── loyalty-programs.controller.ts
│   ├── loyalty-tiers.controller.ts
│   ├── customer-points.controller.ts
│   └── loyalty-transactions.controller.ts
├── services/
│   ├── loyalty-earn.service.ts        # gọi từ orders.service.ts sau INSERT
│   ├── loyalty-redeem.service.ts
│   ├── loyalty-tier-evaluator.service.ts
│   └── loyalty-cron.service.ts        # yearly reset + birthday bonus
└── dto/
```

### 2.2 Vouchers (`sales/vouchers/`)

```
vouchers/
├── vouchers.module.ts
├── controllers/
│   ├── voucher-campaigns.controller.ts
│   └── vouchers.controller.ts
├── services/
│   ├── voucher-generator.service.ts   # bulk gen codes
│   ├── voucher-validator.service.ts   # check min order, scope, stack
│   ├── voucher-redeem.service.ts
│   └── voucher-cron.service.ts        # birthday auto + expire daily
└── dto/
```

### 2.3 Gift Cards (`sales/gift-cards/`)

```
gift-cards/
├── gift-cards.module.ts
├── controllers/
│   ├── gift-cards.controller.ts
│   └── gift-card-transactions.controller.ts
├── services/
│   ├── gift-card-issue.service.ts     # tạo + bán
│   ├── gift-card-redeem.service.ts    # deduct balance
│   ├── gift-card-transfer.service.ts  # chuyển nhượng
│   └── gift-card-cron.service.ts      # expire
└── dto/
```

### 2.4 Endpoint list (28 endpoint)

**Loyalty (10)**
- `GET    /api/loyalty/programs`
- `POST   /api/loyalty/programs`
- `PATCH  /api/loyalty/programs/:id`
- `GET    /api/loyalty/tiers?programId=`
- `POST   /api/loyalty/tiers`
- `PATCH  /api/loyalty/tiers/:id`
- `GET    /api/loyalty/customers/:customerId/balance`
- `GET    /api/loyalty/customers/:customerId/transactions?limit=`
- `POST   /api/loyalty/redeem` (body: customerId, points, orderId)
- `POST   /api/loyalty/adjust` (admin manual: bonus/correct)

**Voucher (10)**
- `GET    /api/vouchers/campaigns`
- `POST   /api/vouchers/campaigns`
- `PATCH  /api/vouchers/campaigns/:id`
- `POST   /api/vouchers/campaigns/:id/generate-codes` (body: count, prefix)
- `GET    /api/vouchers/campaigns/:id/codes?status=`
- `POST   /api/vouchers/validate` (body: code, customerId, orderTotal, items[])
- `POST   /api/vouchers/redeem` (body: code, orderId)
- `POST   /api/vouchers/:id/revoke`
- `GET    /api/vouchers/customers/:customerId` (KH xem voucher của mình)
- `GET    /api/vouchers/redemptions?from=&to=` (báo cáo)

**Gift Card (8)**
- `GET    /api/gift-cards`
- `POST   /api/gift-cards/issue` (body: amount, buyerCustomerId, expiresAt)
- `POST   /api/gift-cards/bulk-issue` (body: count, denominations[])
- `GET    /api/gift-cards/:code/balance` (public, có pin)
- `POST   /api/gift-cards/redeem` (body: code, pin, amount, orderId)
- `POST   /api/gift-cards/:id/transfer` (body: toCustomerId)
- `POST   /api/gift-cards/:id/revoke`
- `GET    /api/gift-cards/:id/transactions`

> **Total: 28 endpoint** (10 + 10 + 8)

---

## 3. UI WIREFRAME

### 3.1 Loyalty

#### `/admin/loyalty/programs` — List chương trình

```
+------------------------------------------------------------------------+
| ERP Wecha  >  KH & Loyalty  >  Chương trình tích điểm                  |
+------------------------------------------------------------------------+
| [+ Tạo chương trình]                          [Tìm kiếm...] [Lọc ▼]    |
+------------------------------------------------------------------------+
| Mã           | Tên                 | Tỷ lệ tích | Tỷ lệ đổi | Trạng thái|
|--------------|---------------------|------------|-----------|-----------|
| WECHA_DEFAULT| Wecha Tích Điểm     | 1k=1pt     | 1000pt=10k| ● Đang chạy|
| LMS_VIP      | Học viên Passion VIP| 10k=1pt    | 500pt=20k | ○ Tạm dừng|
+------------------------------------------------------------------------+
| Mỗi row click → mở /admin/loyalty/programs/:id (form chỉnh + tab tier) |
+------------------------------------------------------------------------+
```

#### `/admin/loyalty/tiers` — Config tier

```
+------------------------------------------------------------------------+
| Chương trình: [Wecha Tích Điểm ▼]    [+ Thêm hạng]                     |
+------------------------------------------------------------------------+
|  ┌─────────┐    ┌─────────┐    ┌──────────┐                             |
|  │ ● BẠC   │    │ ● VÀNG  │    │ ● KIM C. │                             |
|  │ Silver  │ →  │ Gold    │ →  │ Diamond  │                             |
|  ├─────────┤    ├─────────┤    ├──────────┤                             |
|  │ < 5tr/n │    │ 5-20tr/n│    │ > 20tr/n │                             |
|  │ giảm 0% │    │ giảm 3% │    │ giảm 5%  │                             |
|  │ [Sửa]   │    │ [Sửa]   │    │ [Sửa]    │                             |
|  └─────────┘    └─────────┘    └──────────┘                             |
+------------------------------------------------------------------------+
| Quyền lợi thêm (perks JSON):                                           |
|  □ Free ship   □ Bonus sinh nhật 100k   □ Ưu tiên đặt khoá học        |
+------------------------------------------------------------------------+
```

#### `/admin/loyalty/transactions` — Lịch sử

```
+------------------------------------------------------------------------+
| Lịch sử tích / đổi điểm                       [Xuất Excel] [Lọc ▼]     |
+------------------------------------------------------------------------+
| Ngày       | KH               | CN  | Loại    | Điểm  | VND     | Đơn  |
|------------|------------------|-----|---------|-------|---------|------|
| 05/05 14:23| Nguyễn Văn A     | HCM | EARN    | +250  | 250k    | #1024|
| 05/05 14:25| Trần Thị B       | HCM | REDEEM  | -1000 | -10k    | #1025|
| 05/05 09:00| Lê Văn C         | -   | BIRTHDAY| +1000 | -       | -    |
+------------------------------------------------------------------------+
```

#### `/admin/customers/:id/loyalty` — Tab trong customer detail

```
+------------------------------------------------------------------------+
| KH: Nguyễn Văn A  [Thông tin] [Đơn hàng] [● Tích điểm] [Voucher] [GC]  |
+------------------------------------------------------------------------+
|  ┌──────────────────────┐  ┌──────────────────────┐                    |
|  │  HẠNG HIỆN TẠI       │  │  ĐIỂM HIỆN CÓ        │                    |
|  │  ● VÀNG (Gold)        │  │  2,450 điểm           │                    |
|  │  Hết hạn 31/12/2026   │  │  ≈ 24,500 đ            │                    |
|  └──────────────────────┘  └──────────────────────┘                    |
|                                                                         |
|  Chi tiêu năm 2026: 8,200,000 đ  ████████░░ 41% lên Kim Cương          |
|                                                                         |
|  [+ Cộng điểm thủ công] [- Trừ điểm] [Đổi điểm thành voucher]          |
|                                                                         |
|  Lịch sử (mới nhất 10):                                                 |
|  05/05 EARN +250 (đơn #1024)                                           |
|  03/05 REDEEM -1000 (đơn #1018)                                        |
|  ...                                                                    |
+------------------------------------------------------------------------+
```

#### POS — Tab tích điểm + redeem (đơn giản cho NV)

```
+----------------------------------------+
| POS HCM-Q5                  [⚙] [🚪]   |
+----------------------------------------+
| KH: 0901xxx (Nguyễn Văn A)  [Đổi]     |
| ● VÀNG | 2,450 đ | Hết 31/12          |
+----------------------------------------+
| Giỏ hàng (3 món)            350,000   |
+----------------------------------------+
| ☐ Dùng điểm: [____] đ  (max 24,500)  |
| ☐ Mã giảm giá: [_________] [Áp dụng] |
| ☐ Thẻ quà: [_________] [Kiểm tra]    |
+----------------------------------------+
| TỔNG: 350,000                          |
| Giảm điểm: -10,000                     |
| ─────────                              |
| THANH TOÁN: 340,000                    |
+----------------------------------------+
| [TIỀN MẶT] [CK] [QR] [HỖN HỢP]         |
+----------------------------------------+
```

### 3.2 Voucher

#### `/admin/sales/vouchers/campaigns` — List campaign

```
+------------------------------------------------------------------------+
| Voucher > Chiến dịch                            [+ Tạo chiến dịch]     |
+------------------------------------------------------------------------+
| Mã           | Tên             | Loại    | Phạm vi | Đã phát | Đã dùng |
|--------------|-----------------|---------|---------|---------|---------|
| BIRTHDAY_2026| Sinh nhật KH    | 50k VND | Khoá   | 124     | 38      |
| TET_2026     | Tết Bính Ngọ    | 10%     | F&B    | 5,000   | 1,247   |
| B2B_PLHCM    | PLHCM bulk      | 200k    | All     | 50      | 12      |
+------------------------------------------------------------------------+
```

#### `/admin/sales/vouchers/campaigns/new` — Wizard 4 bước

```
+------------------------------------------------------------------------+
| Tạo chiến dịch voucher                                  Bước 2/4        |
+------------------------------------------------------------------------+
| ① Thông tin → ● Loại giảm → ③ Áp dụng → ④ Phát hành                    |
+------------------------------------------------------------------------+
| Loại giảm:                                                              |
|   ● Phần trăm  (○ Số tiền cố định)                                     |
| Giá trị: [10]%        Tối đa: [50,000]đ                                |
| Đơn tối thiểu: [200,000]đ                                              |
| Số lần dùng/mã: [1]    Tổng số mã: [5000]                              |
|                                                                         |
| ☑ Cho phép cộng dồn với tích điểm                                      |
| ☐ Cho phép cộng dồn với voucher khác (% + VND không cộng dồn)         |
+------------------------------------------------------------------------+
|                                          [< Quay lại] [Tiếp theo >]     |
+------------------------------------------------------------------------+
```

#### `/admin/sales/vouchers/codes` — List codes

```
+------------------------------------------------------------------------+
| Mã voucher đã phát   Chiến dịch: [TET_2026 ▼]  [Xuất CSV] [Xuất PDF]   |
+------------------------------------------------------------------------+
| Mã              | KH         | Trạng thái | Hết hạn    | Đã dùng       |
|-----------------|------------|------------|------------|---------------|
| WECHA-TET-A1B2  | -          | ● Active   | 28/02/2026 | 0/1           |
| WECHA-TET-X7Y9  | NV.A       | ✓ Used     | -          | 1/1           |
| WECHA-TET-K4M5  | -          | ✗ Expired  | 28/02/2026 | 0/1           |
+------------------------------------------------------------------------+
```

#### POS — Input voucher

```
| Mã giảm giá: [WECHA-TET-A1B2     ] [Áp dụng]               |
| ✓ Áp dụng thành công: -35,000đ (TET_2026, 10% max 50k)     |
```

### 3.3 Gift Card

#### `/admin/sales/gift-cards/` — List

```
+------------------------------------------------------------------------+
| Thẻ quà tặng                          [+ Phát hành] [+ Phát hàng loạt] |
+------------------------------------------------------------------------+
| Mã            | Mệnh giá | Còn lại | Chủ thẻ      | Trạng thái | Hết hạn|
|---------------|----------|---------|--------------|------------|--------|
| GC-2026-AB12CD| 500,000  | 320,000 | NV.A         | ● Active   | 31/12/27|
| GC-2026-XY78FG| 200,000  | 0       | Trần.B       | ✓ Used     | -      |
| GC-2026-MN34QW| 1,000,000| 1,000,000| (chưa active)| ○ Pending  | 31/12/27|
+------------------------------------------------------------------------+
```

#### `/admin/sales/gift-cards/new` — Phát hành

```
+------------------------------------------------------------------------+
| Phát hành thẻ quà tặng                                                  |
+------------------------------------------------------------------------+
| Mệnh giá:                                                               |
|   [○ 100k] [○ 200k] [● 500k] [○ 1tr] [○ Tự chọn: ____]                |
|                                                                         |
| Người mua: [Tìm KH...        🔍]                                        |
| Người nhận: ☑ Cùng người mua / ☐ Khác (nhập SĐT)                       |
|                                                                         |
| Hết hạn: [31/12/2027] (default 24 tháng)                              |
| ☑ Cho phép chuyển nhượng                                                |
|                                                                         |
| Hình thức:                                                              |
|   ● In thẻ vật lý (PDF QR + mã)                                         |
|   ○ Gửi email (mã + PIN ẩn)                                             |
|   ○ Gửi Zalo OA                                                         |
+------------------------------------------------------------------------+
| ⚠ Doanh thu KHÔNG ghi nhận lúc bán. Chỉ ghi nhận khi KH dùng thanh toán.|
+------------------------------------------------------------------------+
|                                                  [Huỷ] [Phát hành]      |
+------------------------------------------------------------------------+
```

#### POS — Bán + Redeem gift card

```
| [Bán thẻ quà] [Dùng thẻ quà]                                |
|                                                              |
| BÁN: chọn mệnh giá → thêm vào order như SP đặc biệt         |
|      (product_type='GIFT_CARD', is_taxable=FALSE)           |
|                                                              |
| DÙNG: nhập mã + PIN → check balance → trừ vào tổng đơn      |
|       Mã: [GC-2026-AB12CD ] PIN: [****] [Kiểm tra]          |
|       ✓ Còn 320,000đ. Trừ vào đơn: [340,000] (max 320,000)  |
```

#### KH portal (Phase 2 PWA)

```
| Tài khoản → Thẻ quà tặng                                    |
|  ┌────────────────────────────┐                              |
|  │ GC-2026-AB12CD              │                              |
|  │ 320,000 / 500,000           │                              |
|  │ Hết hạn 31/12/2027          │                              |
|  │ [Xem QR] [Chuyển tặng]      │                              |
|  └────────────────────────────┘                              |
```

---

## 4. BUSINESS RULE (đời thường)

### 4.1 Loyalty

| Rule | Giá trị | Note |
|------|---------|------|
| Tích điểm | 1,000 đ = 1 điểm | UI tier có thể chỉnh per-program |
| Đổi điểm | 1,000 điểm = 10,000 đ | Min redeem 1,000 điểm |
| Hạng Bạc | < 5tr/năm | Giảm 0% |
| Hạng Vàng | 5–20tr/năm | Giảm 3% mọi đơn |
| Hạng Kim Cương | > 20tr/năm | Giảm 5% + free ship |
| Reset | 31/12 23:59 hằng năm | annual_spend = 0, tier tính lại từ 1/1 |
| KHÔNG tích | Khi đơn dùng voucher / gift card | Chống farming (`exclude_voucher=TRUE`) |
| Negative balance | BLOCK | CHECK constraint DB + service guard |

### 4.2 Voucher

| Rule | Giá trị |
|------|---------|
| Sinh nhật | Auto gen 50k voucher khoá học, hạn 30 ngày |
| Stack % + VND | KHÔNG cho phép (`stack_with_other_voucher=FALSE`) |
| Stack voucher + loyalty | OK (`stack_with_loyalty=TRUE`) |
| Min order | Áp dụng (vd 50k cần đơn ≥ 200k) |
| Scope | F&B / COURSE / B2B / ALL — chống dùng voucher F&B mua khoá học |

### 4.3 Gift Card

| Rule | Giá trị |
|------|---------|
| Mệnh giá | 100k / 200k / 500k / 1tr / tự chọn ≥ 50k |
| Hết hạn | Mặc định 24 tháng |
| Chuyển nhượng | **TRUE** (Letri đã chốt) |
| Tax | Bán = phiếu thu `is_taxable=FALSE`. Redeem = ghi DT `is_taxable=TRUE` (tuân memory `thu_phai_phan_loai_chiu_thue`) |
| PIN | bcrypt hash, 4 số, lock sau 5 lần sai |
| Refund | Cho phép trong 7 ngày nếu balance == initial_balance |

---

## 5. CRON JOB

```
00:00 daily  → loyalty-cron.birthdayBonus()      # gen voucher 50k cho KH DOB hôm nay
                                                  # + cộng 1000 điểm bonus
02:00 daily  → voucher-cron.expireExpired()      # vouchers expires_at < now → status=EXPIRED
                gift-card-cron.expireExpired()   # gift_cards.expires_at < now → status=EXPIRED
                                                  # + ghi loyalty_transactions type=EXPIRE nếu có
23:59 31/12  → loyalty-cron.yearlyReset()        # annual_spend=0, recalc tier all customers
                                                  # + email báo "Hạng Kim Cương của anh hết hạn..."
```

---

## 6. INTEGRATION POINTS

### 6.1 POS `createOrder` extend

```ts
// orders.service.ts (giả)
async createOrder(dto: CreateOrderDto) {
  const order = await this.orderRepo.insert(...);

  // 1. Voucher
  if (dto.voucherCode) {
    await voucherRedeemService.redeem(dto.voucherCode, order.id);
  }
  // 2. Gift card
  if (dto.giftCardCode) {
    await giftCardRedeemService.redeem(dto.giftCardCode, dto.giftCardPin, dto.giftCardAmount, order.id);
  }
  // 3. Loyalty redeem (dùng điểm)
  if (dto.loyaltyPointsToUse) {
    await loyaltyRedeemService.redeem(dto.customerId, dto.loyaltyPointsToUse, order.id);
  }
  // 4. Loyalty earn (sau cùng, KHÔNG earn nếu order có voucher/giftcard)
  if (!dto.voucherCode && !dto.giftCardCode) {
    await loyaltyEarnService.earn(dto.customerId, order.netAmount, order.id);
  }
  // 5. Update annual_spend → re-evaluate tier
  await loyaltyTierEvaluator.evaluate(dto.customerId);
}
```

### 6.2 Cashbook
- Bán gift card → `cash_transactions` row, `is_taxable=FALSE`, `category='GIFT_CARD_SALE'`
- Redeem gift card → KHÔNG tạo cash row (đã có khi bán). Chỉ ghi `gift_card_transactions`. Đồng thời set `gift_cards.is_revenue_recognized=TRUE` cho phần redeem → DT thuế ghi nhận.

### 6.3 P&L
- Voucher discount → trừ khỏi `gross_revenue` → `net_revenue` thật
- Gift card → DT chỉ tính phần đã redeem trong kỳ
- Loyalty redeem → trừ vào revenue như voucher

---

## 7. EDGE CASES

| Case | Xử lý | HTTP |
|------|-------|------|
| Voucher đã dùng (`status=USED`) | Reject | 422 `VOUCHER_ALREADY_USED` |
| Voucher hết hạn | Reject | 422 `VOUCHER_EXPIRED` |
| Voucher sai scope (F&B → mua khoá) | Reject | 422 `VOUCHER_SCOPE_MISMATCH` |
| Voucher dưới min order | Reject | 422 `VOUCHER_MIN_ORDER_NOT_MET` |
| Voucher % + VND cùng đơn | Reject voucher thứ 2 | 422 `VOUCHER_NOT_STACKABLE` |
| Gift card balance < amount | Reject | 400 `INSUFFICIENT_BALANCE` |
| Gift card sai PIN 5 lần | Lock 30 phút | 423 `LOCKED` |
| Gift card hết hạn | Reject | 422 `EXPIRED` |
| Loyalty point âm | Block tại DB CHECK + service | 400 `INSUFFICIENT_POINTS` |
| KH không account, tích theo SĐT | `customer_points.phone_anchor='09xxx'`, `customer_id=NULL` | OK |
| KH đăng ký account → merge phone_anchor | Merge điểm + transactions | OK |
| Race condition double redeem (2 POS cùng KH) | SELECT FOR UPDATE balance | OK |
| Gift card chuyển nhượng cho KH bị blacklist | Reject | 403 `BLACKLIST` |
| Reset tier 31/12 đang có giao dịch | Cron chạy 23:59:30, kết thúc trước 00:00 | OK |

---

## 8. SECURITY

- Voucher code generator: `crypto.randomBytes(6).toString('base64url')` → 8 ký tự, ~218 trillion combo
- Gift card PIN: 4 chữ số, bcrypt, lock sau 5 sai
- API `/api/gift-cards/:code/balance` rate limit 10 req/min/IP (chống brute force)
- RBAC: NV POS = redeem only, không tạo / xoá voucher campaign
- Audit log: mọi `ADJUST` loyalty + `REVOKE` voucher/giftcard ghi `audit_log`
- KHÔNG leak NL: gift card, voucher KHÔNG link đến `products` có category nguyên liệu (memory rule security_nl_sx_no_leak_pos)

---

## 9. EFFORT ESTIMATE

| Phần | Worker | Giờ |
|------|--------|-----|
| Migration 0126-0131 + seed default | Sonnet | 3h |
| BE Loyalty (4 controller + 4 service + DTO + test) | Sonnet | 6h |
| BE Voucher (2 controller + 4 service + DTO + test) | Sonnet | 6h |
| BE Gift Card (2 controller + 4 service + DTO + test) | Sonnet | 5h |
| Cron jobs 3 cái | Sonnet | 2h |
| Integration `orders.service` | Sonnet | 2h |
| FE admin 8 page | Sonnet | 10h |
| FE POS extend (3 input + balance display) | Sonnet | 3h |
| FE KH portal phase 2 (defer) | - | 0h |
| Test integration + smoke 5 chi nhánh | Sonnet | 5h |
| **TỔNG** | | **42h ≈ 5 ngày** |

---

## 10. TASK DECOMPOSITION

```
[ ] Sonnet: Migration 0126-0131 + down + seed default program "Wecha Tích Điểm" + 3 tier
[ ] Sonnet: Module loyalty BE (10 endpoint)
[ ] Sonnet: Module vouchers BE (10 endpoint)
[ ] Sonnet: Module gift-cards BE (8 endpoint)
[ ] Sonnet: Cron 3 jobs (birthday, expire, yearly reset)
[ ] Sonnet: Extend orders.service.createOrder + cashbook integration
[ ] Sonnet: FE /admin/loyalty/* (4 page)
[ ] Sonnet: FE /admin/sales/vouchers/* (3 page + wizard)
[ ] Sonnet: FE /admin/sales/gift-cards/* (2 page + bulk issue)
[ ] Sonnet: FE POS — 3 input box (loyalty, voucher, giftcard)
[ ] Sonnet: FE customer-detail tab loyalty
[ ] Haiku: Sinh DTO + entity từ schema
[ ] Sonnet: Test e2e 5 chi nhánh + edge cases
[ ] Defer Phase 2: KH portal PWA xem balance + chuyển tặng
```

---

## 11. CÂU HỎI CHO LETRI (4 câu PHẢI trả lời)

1. **Tỷ lệ tích/đổi điểm** — em đề xuất `1k VND = 1 điểm` và `1000 điểm = 10k VND` (tỷ lệ đổi 1%). Anh OK hay muốn hào phóng hơn (1000 điểm = 20k = 2%)?
2. **Sinh nhật voucher** — auto gen 50k cho khoá học hạn 30 ngày, hay cố định 100k F&B hạn 7 ngày, hay anh muốn cấu hình per-tier (Bạc 30k, Vàng 50k, Kim Cương 100k)?
3. **Gift card hết hạn** — mặc định 24 tháng. Khi hết hạn thì (a) huỷ luôn balance còn lại, (b) hoàn về tài khoản KH dạng điểm, hay (c) gia hạn tự động 12 tháng nếu KH liên hệ?
4. **Reset tier 31/12** — KH đang Kim Cương, sang năm mới chi tiêu 0đ → tụt xuống Bạc ngay 1/1, hay giữ tier cũ thêm 1 quý "ân hạn" (đến 31/3) để có thời gian giữ hạng?

---

## 12. RISK & MITIGATION

| Risk | Mức | Mitigation |
|------|-----|------------|
| Bug double redeem cùng voucher 2 POS | HIGH | UNIQUE(voucher_id, order_id) + SELECT FOR UPDATE |
| Loyalty âm do race condition | HIGH | CHECK >= 0 + transaction isolation REPEATABLE READ |
| Phạt thuế do ghi DT gift card sai | CRITICAL | `is_taxable=FALSE` lúc bán, flip TRUE lúc redeem (memory rule) |
| Giả mạo gift card code | MED | PIN bcrypt + rate limit + lock sau 5 sai |
| Cron yearly reset trùng giao dịch 31/12 23:59 | MED | Cron 23:59:30, batch < 30s |
| KH khiếu nại mất điểm sau reset | MED | Email báo trước 30 ngày + UI cảnh báo |
| NV gen voucher tự dùng | HIGH | Audit log + RBAC scope `voucher.create` ≠ `voucher.redeem` |

---

## 13. KIẾN TRÚC TƯƠNG LAI (Phase 2-3)

- Phase 2: KH portal PWA (3 page: balance + history + transfer)
- Phase 3: Loyalty tier upgrade promotion (push notif "Còn 500k nữa lên Kim Cương")
- Phase 3: Voucher referral (KH giới thiệu KH → cả 2 nhận voucher)
- Phase 3: Gift card thiết kế đẹp (chọn template Tết/Sinh nhật/Cảm ơn) — như Starbucks

---

**END WIREFRAME**
