# ADR-0026: POS Table Map + QR Self-Order System

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO review + Letri ACK menu mẫu + C9 UX/UI drag-drop + C2 Commerce)
> Reviewers: Opus CEO ERP, C2 Commerce, C9 UX/UI, C14 QA, Letri

---

## Bối cảnh

### Gap phát hiện từ audit POS W2

Audit hệ thống POS Wecha (Wave 2) so benchmark 3 SaaS F&B hàng đầu Việt Nam:

| Tính năng | KiotViet | Sapo | Toast | Wecha hiện tại |
|-----------|----------|------|-------|----------------|
| Sơ đồ bàn drag-drop | Có | Có | Có | **THIẾU** |
| QR self-order | Có | Có | Có | **THIẾU** |
| Tracking trạng thái bàn realtime | Có | Có | Có | **THIẾU** |
| Chuyển bàn / gộp bàn | Có | Có | Có | **THIẾU** |
| Kitchen Display System | Partial | Có | Có | **THIẾU** |
| Thanh toán online tại bàn | Không | Có | Có | **THIẾU** |

Gap này là **CRITICAL** vì Wecha đang chuẩn bị mở quán flagship F&B và chuỗi nhượng quyền mục tiêu 50-1000 quán.

### Business case

**Wecha Flagship** (Phache.com.vn):
- Quán trà đang được thiết kế với concept trải nghiệm premium
- Cần sơ đồ bàn để nhân viên quản lý hiệu quả giờ cao điểm
- QR self-order tăng trải nghiệm khách, giảm 1-2 nhân viên order/quán

**Wecha Nhượng quyền** (mục tiêu 1000 quán):
- Mỗi quán cần POS chuẩn hóa, NV học 15 phút là biết dùng
- Table map + QR là differentiator cạnh tranh vs KiotViet (phí 200k/tháng/quán)
- QR marketing follow-up: KH để SĐT qua QR → retarget qua Zalo OA / Loyalty

**Phache đào tạo**:
- Phòng học có thể dùng table map để quản lý học viên
- QR check-in học viên tích hợp LMS

### Kiến trúc hiện tại

- Stack: NestJS + Next.js + Drizzle ORM + PostgreSQL 16 + Socket.IO đã có
- ADR-0001 định nghĩa multi-tenant bắt buộc (location_id trên mọi bảng)
- ADR-0006 Zero Trust security pattern
- ADR-0016 Franchise Manager đã có branch/location model
- Memory `feedback_ui_wecha_crystal_glass`: Crystal Glass theme bắt buộc
- Memory `feedback_security_nl_sx_no_leak_pos`: NL sản xuất KHÔNG được lộ qua QR menu

### Constraints bắt buộc

1. **Mobile-first**: QR menu phải load <2s trên 3G, render tốt màn hình 375px
2. **Multi-tenant**: location_id trên mọi bảng, 1 Wecha ERP phục vụ nhiều quán
3. **No price tampering**: KH không thể sửa giá từ phía client QR (validate server-side 100%)
4. **NL bí mật không lộ**: API QR menu chỉ trả sản phẩm `is_for_sale=true`, KHÔNG có công thức
5. **Crystal Glass UI**: matcha green #4CAF50 + nâu #8B5E3C + tea gold #D4A373

---

## Quyết định

**Xây dựng POS Table Map + QR Self-Order** là module tích hợp vào POS hiện tại, gồm:

1. **8 bảng schema** (migrations 0212-0219) đủ đặc tả mọi use case F&B chuỗi
2. **14 endpoint REST** (9 nhân viên + 5 khách QR) với RBAC phân tách rõ
3. **WebSocket / SSE realtime** cho 3 luồng: NV dashboard, bếp KDS, khách status
4. **QR token rotating 24h** với session 4h inactivity expire
5. **Modifier system** (topping/đường/đá) linh hoạt — không hardcode
6. **Audit log** mọi thao tác bàn (chuyển/gộp/chia) với user trace

### Lý do chọn approach tích hợp (không tách service riêng)

- POS table map cần FK trực tiếp vào `orders` (ADR-0001), tách service = distributed transaction khó maintain
- QR token là extension của location config, không cần microservice riêng
- Team nhỏ (1000 quán là mục tiêu 3-5 năm) — premature separation nguy hiểm
- Socket.IO đã có trong NestJS gateway hiện tại, reuse được

---

## Schema Design (8 bảng)

### Migration 0212 — `pos_floors`

```sql
CREATE TABLE pos_floors (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id   UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  name          VARCHAR(100) NOT NULL,         -- "Tầng 1", "Sân vườn", "VIP Room"
  display_order SMALLINT NOT NULL DEFAULT 0,
  layout        JSONB NOT NULL DEFAULT '{}',   -- {width:px, height:px, background_url}
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by    UUID REFERENCES users(id),

  CONSTRAINT pos_floors_name_location_uq UNIQUE (location_id, name)
);

CREATE INDEX idx_pos_floors_location ON pos_floors(location_id) WHERE is_active = true;
```

### Migration 0213 — `pos_tables`

```sql
CREATE TYPE pos_table_status AS ENUM ('empty', 'occupied', 'reserved', 'dirty', 'blocked');

CREATE TABLE pos_tables (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  floor_id      UUID NOT NULL REFERENCES pos_floors(id) ON DELETE CASCADE,
  location_id   UUID NOT NULL REFERENCES locations(id),  -- denorm để query nhanh
  table_no      VARCHAR(20) NOT NULL,           -- "A1", "B3", "VIP-01"
  capacity      SMALLINT NOT NULL DEFAULT 4,
  position_x    FLOAT NOT NULL DEFAULT 0,       -- % từ trái (0-100)
  position_y    FLOAT NOT NULL DEFAULT 0,       -- % từ trên (0-100)
  width_px      SMALLINT NOT NULL DEFAULT 80,   -- kích thước icon trên canvas
  height_px     SMALLINT NOT NULL DEFAULT 80,
  shape         VARCHAR(20) NOT NULL DEFAULT 'rect',  -- 'rect' | 'circle' | 'oval'
  status        pos_table_status NOT NULL DEFAULT 'empty',
  notes         TEXT,                            -- ghi chú đặt chỗ
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT pos_tables_no_floor_uq UNIQUE (floor_id, table_no)
);

CREATE INDEX idx_pos_tables_floor ON pos_tables(floor_id) WHERE is_active = true;
CREATE INDEX idx_pos_tables_location_status ON pos_tables(location_id, status);
```

### Migration 0214 — `pos_table_orders`

```sql
CREATE TYPE pos_table_order_status AS ENUM ('open', 'paying', 'closed', 'cancelled');

CREATE TABLE pos_table_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id     UUID NOT NULL REFERENCES locations(id),
  table_id        UUID NOT NULL REFERENCES pos_tables(id),
  order_id        UUID REFERENCES orders(id),          -- FK sang orders table hiện tại
  guest_count     SMALLINT NOT NULL DEFAULT 1,
  opened_by       UUID NOT NULL REFERENCES users(id),
  opened_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_by       UUID REFERENCES users(id),
  closed_at       TIMESTAMPTZ,
  status          pos_table_order_status NOT NULL DEFAULT 'open',
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Chỉ 1 order OPEN hoặc PAYING mỗi bàn tại 1 thời điểm
  CONSTRAINT pos_table_orders_one_open
    EXCLUDE USING gist (table_id WITH =)
    WHERE (status IN ('open', 'paying'))
);

CREATE INDEX idx_pto_table_status ON pos_table_orders(table_id, status);
CREATE INDEX idx_pto_location_open ON pos_table_orders(location_id) WHERE status = 'open';
CREATE INDEX idx_pto_opened_at ON pos_table_orders(opened_at DESC);
```

> **Note**: Dùng PostgreSQL EXCLUDE constraint thay vì partial unique index để đảm bảo "chỉ 1 order OPEN/PAYING mỗi bàn" — atomic, không cần application lock.

### Migration 0215 — `pos_qr_codes`

```sql
CREATE TABLE pos_qr_codes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id      UUID NOT NULL REFERENCES pos_tables(id) ON DELETE CASCADE,
  location_id   UUID NOT NULL REFERENCES locations(id),
  qr_token      VARCHAR(64) NOT NULL UNIQUE,   -- 32 bytes hex, rotate 24h
  qr_url        TEXT NOT NULL,                  -- https://order.wecha.vn/qr/<token>
  qr_image_url  TEXT,                           -- CDN URL của QR code image đã render
  is_active     BOOLEAN NOT NULL DEFAULT true,
  expires_at    TIMESTAMPTZ NOT NULL,           -- NOW() + 24h khi rotate
  rotated_at    TIMESTAMPTZ,
  rotated_by    UUID REFERENCES users(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT pos_qr_active_unique UNIQUE (table_id, is_active)
    DEFERRABLE INITIALLY DEFERRED                -- cho phép swap trong 1 transaction
);

CREATE INDEX idx_pos_qr_token ON pos_qr_codes(qr_token) WHERE is_active = true;
CREATE INDEX idx_pos_qr_expires ON pos_qr_codes(expires_at) WHERE is_active = true;
```

> **Security note**: `qr_token` được sinh bằng `crypto.randomBytes(32).toString('hex')` — 256 bit entropy. Hacker không thể đoán. Cron job rotate tự động mỗi 24h.

### Migration 0216 — `pos_self_order_sessions`

```sql
CREATE TABLE pos_self_order_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_token          VARCHAR(64) NOT NULL REFERENCES pos_qr_codes(qr_token),
  table_id          UUID NOT NULL REFERENCES pos_tables(id),
  customer_phone    VARCHAR(15),                 -- optional, cho marketing follow-up
  customer_name     VARCHAR(100),                -- optional
  session_token     VARCHAR(64) NOT NULL UNIQUE, -- token riêng cho session khách
  started_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at        TIMESTAMPTZ NOT NULL,        -- started_at + 4h
  ip_address        INET,
  user_agent        TEXT,
  request_count     INT NOT NULL DEFAULT 0,      -- rate limit tracking
  is_active         BOOLEAN NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_psos_session_token ON pos_self_order_sessions(session_token) WHERE is_active = true;
CREATE INDEX idx_psos_expires ON pos_self_order_sessions(expires_at) WHERE is_active = true;
CREATE INDEX idx_psos_table ON pos_self_order_sessions(table_id, is_active);
```

> **Rate limit**: `request_count` tăng mỗi request. Guard kiểm tra max 50 req/phút per session_token (sliding window trong Redis/memory).

### Migration 0217 — `pos_modifier_groups` + `pos_product_modifiers`

```sql
CREATE TABLE pos_modifier_groups (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id   UUID NOT NULL REFERENCES locations(id),
  name          VARCHAR(100) NOT NULL,         -- "Mức đường", "Mức đá", "Topping"
  display_order SMALLINT NOT NULL DEFAULT 0,
  is_required   BOOLEAN NOT NULL DEFAULT false,
  is_multi      BOOLEAN NOT NULL DEFAULT false, -- false=chọn 1, true=chọn nhiều
  max_select    SMALLINT,                       -- NULL=unlimited khi is_multi=true
  options       JSONB NOT NULL DEFAULT '[]',
  -- options format: [{"id":"uuid","label":"Ít đường","price_delta":0,"is_default":true}, ...]
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pos_product_modifiers (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id          UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  modifier_group_id   UUID NOT NULL REFERENCES pos_modifier_groups(id) ON DELETE CASCADE,
  display_order       SMALLINT NOT NULL DEFAULT 0,
  is_active           BOOLEAN NOT NULL DEFAULT true,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT pos_product_modifiers_uq UNIQUE (product_id, modifier_group_id)
);

CREATE INDEX idx_pos_mg_location ON pos_modifier_groups(location_id) WHERE is_active = true;
CREATE INDEX idx_pos_pm_product ON pos_product_modifiers(product_id) WHERE is_active = true;
```

> **Security**: `price_delta` trong options là số server validate lại — KH không thể POST `price_delta: -999000` để giảm giá. Server tính giá từ DB, không tin input client.

### Migration 0218 — `pos_table_transfers`

```sql
CREATE TYPE pos_transfer_type AS ENUM ('move', 'merge', 'split');

CREATE TABLE pos_table_transfers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id     UUID NOT NULL REFERENCES locations(id),
  type            pos_transfer_type NOT NULL,
  from_table_id   UUID NOT NULL REFERENCES pos_tables(id),
  to_table_id     UUID REFERENCES pos_tables(id),         -- NULL khi split (tạo order mới)
  table_order_id  UUID NOT NULL REFERENCES pos_table_orders(id),
  reason          TEXT,
  by_user_id      UUID NOT NULL REFERENCES users(id),
  transferred_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata        JSONB NOT NULL DEFAULT '{}',
  -- metadata: {item_ids: [...]} khi split, {merged_order_ids: [...]} khi merge
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ptt_table_order ON pos_table_transfers(table_order_id);
CREATE INDEX idx_ptt_location_at ON pos_table_transfers(location_id, transferred_at DESC);
```

### Migration 0219 — `pos_audit_logs`

```sql
CREATE TABLE pos_audit_logs (
  id            BIGSERIAL PRIMARY KEY,
  location_id   UUID NOT NULL REFERENCES locations(id),
  table_id      UUID REFERENCES pos_tables(id),
  table_order_id UUID REFERENCES pos_table_orders(id),
  action        VARCHAR(50) NOT NULL,
  -- open_table, close_table, transfer_table, merge_table, split_table,
  -- qr_rotate, qr_scan, call_staff, payment_initiated, payment_done
  actor_type    VARCHAR(20) NOT NULL,  -- 'staff' | 'customer' | 'system'
  actor_id      TEXT,                  -- user_id hoặc session_token
  payload       JSONB NOT NULL DEFAULT '{}',
  ip_address    INET,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Partition theo tháng, tự động tạo
CREATE TABLE pos_audit_logs_2026_05 PARTITION OF pos_audit_logs
  FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

CREATE INDEX idx_pal_location_at ON pos_audit_logs(location_id, created_at DESC);
CREATE INDEX idx_pal_table ON pos_audit_logs(table_id, created_at DESC);
```

---

## Endpoint Design (14 endpoints)

### Phía Nhân viên (RBAC: POS_MANAGER | POS_STAFF | ADMIN)

#### Floor & Table Management

**POST `/admin/pos/floors`** — Tạo tầng/khu mới
```
Body: { name, display_order, layout: { width, height, background_url } }
Response: { id, name, qr_count: 0, table_count: 0 }
Permission: POS_MANAGER | ADMIN
```

**GET `/admin/pos/floors/:id/layout`** — Lấy layout canvas + tất cả bàn trên tầng
```
Response: {
  floor: { id, name, layout },
  tables: [{ id, table_no, position_x, position_y, shape, capacity, status, active_order_id }]
}
Permission: POS_STAFF+
Cache: 5s (buster khi có WebSocket event)
```

**POST `/admin/pos/tables`** — Tạo bàn
```
Body: { floor_id, table_no, capacity, position_x, position_y, shape }
Response: { id, table_no, qr_url }
Side-effect: Tự sinh pos_qr_codes record + QR image
Permission: POS_MANAGER | ADMIN
```

**PATCH `/admin/pos/tables/:id`** — Cập nhật vị trí/thông tin bàn (dùng khi drag-drop lưu layout)
```
Body: { position_x?, position_y?, capacity?, table_no?, shape? }
Permission: POS_MANAGER | ADMIN
```

**DELETE `/admin/pos/tables/:id`** — Soft delete bàn (is_active=false, hủy QR)
```
Guard: Từ chối nếu bàn đang có order OPEN/PAYING
Permission: ADMIN
```

**POST `/admin/pos/tables/:id/qr-rotate`** — Rotate QR token ngay (ngoài lịch 24h)
```
Trigger khi: KH report QR bị share, hoặc QR hết hạn trước lịch
Flow: INSERT new qr_codes record → deactivate old → regenerate QR image CDN
Response: { new_qr_url, new_qr_image_url, expires_at }
Audit: pos_audit_logs action='qr_rotate'
Permission: POS_MANAGER | ADMIN
```

**GET `/admin/pos/tables/dashboard?floor_id=&location_id=`** — Sơ đồ realtime dashboard
```
Response: {
  floor: { id, name },
  tables: [{
    id, table_no, status, capacity, guest_count,
    active_order: { id, opened_at, item_count, total_amount },
    position_x, position_y
  }],
  summary: { empty: N, occupied: N, dirty: N, reserved: N }
}
Permission: POS_STAFF+
Note: Endpoint này là "initial state" — updates qua WebSocket sau
```

#### Order Management

**POST `/admin/pos/table-orders/:tableId/open`** — NV mở order cho bàn
```
Body: { guest_count }
Guard: Từ chối nếu bàn status=blocked hoặc đã có order OPEN
Side-effect: UPDATE pos_tables.status='occupied'
Response: { table_order_id, order_id, opened_at }
Audit: action='open_table'
Permission: POS_STAFF+
```

**POST `/admin/pos/table-orders/:id/transfer`** — Chuyển bàn
```
Body: { to_table_id, reason }
Guard: to_table phải status='empty' | 'dirty'
Flow: UPDATE table_order.table_id → UPDATE from_table status='empty' → UPDATE to_table status='occupied'
Audit: pos_table_transfers type='move' + pos_audit_logs
Permission: POS_STAFF+
```

**POST `/admin/pos/table-orders/:id/merge`** — Gộp bàn (2 khách ngồi 2 bàn gộp 1 bill)
```
Body: { source_table_order_id, reason }
Guard: Cả 2 order phải OPEN, 2 bàn phải cùng floor
Flow: Di chuyển tất cả order_items sang target order → đóng source order → cập nhật status
Audit: pos_table_transfers type='merge'
Permission: POS_MANAGER+
```

**POST `/admin/pos/table-orders/:id/split`** — Chia bàn (1 nhóm thanh toán riêng)
```
Body: { item_ids: [...], new_table_id?, reason }
Guard: Không split order đang PAYING
Flow: Tạo order mới với item_ids đã chọn → trừ khỏi order gốc → ghi transfer
Audit: pos_table_transfers type='split'
Permission: POS_MANAGER+
```

**POST `/admin/pos/table-orders/:id/close`** — Đóng bàn sau thanh toán
```
Body: { payment_method }
Guard: Chỉ đóng khi order items đã paid
Side-effect: UPDATE pos_tables.status='dirty' (cần dọn) → staff confirm sạch → 'empty'
Audit: action='close_table'
Permission: POS_STAFF+
```

---

### Phía Khách hàng QR (KHÔNG cần auth — chỉ qr_token + session_token)

> **Zero-trust cho KH**: Mọi endpoint public đều validate qr_token + session_token. Không JWT, không cookie lâu dài. Rate limit 50 req/phút/session.

**GET `/pos/qr/:token`** — KH quét QR, lấy menu
```
Flow:
  1. Validate qr_token: tồn tại + is_active + NOT expired
  2. Tạo pos_self_order_sessions (session_token = 32-byte random hex)
  3. Trả menu (products + modifiers) của location đó
  4. Set cookie session_token (httpOnly, SameSite=Strict, maxAge=4h)

Response: {
  session_token,         -- cookie + trả về để mobile app dùng nếu cần
  table: { table_no, floor_name, capacity },
  location: { name, logo_url },
  menu: [{
    category, products: [{
      id, name, price, image_url, description,
      modifiers: [{ group_id, group_name, is_required, is_multi, max_select, options }]
    }]
  }],
  theme: { primary_color, logo_url }
}

Security:
  - KHÔNG trả products có is_for_sale=false
  - KHÔNG trả NVL (product_type != 'finished_goods')
  - KHÔNG trả internal_code hay cost_price
  - Giá lấy từ DB, KHÔNG tin input KH

Audit: action='qr_scan'
Rate limit: 10 scan/phút/ip (chống bot enumerate token)
```

**POST `/pos/qr/:token/orders`** — KH submit order
```
Headers: X-Session-Token: <session_token>
Body: {
  items: [{
    product_id,
    quantity,
    selected_modifiers: [{ group_id, option_id }],  -- server validate lại price_delta
    notes: "ít đường, nhiều đá"
  }]
}

Server validation (bắt buộc, KHÔNG tin client):
  1. product_id tồn tại + is_for_sale + belongs to location
  2. Từng modifier option_id hợp lệ trong group đó
  3. Tính lại total server-side: base_price + SUM(valid price_delta)
  4. Nếu client_total != server_total → reject 400

Side-effect:
  - Tạo order_items trong orders table
  - Gửi WebSocket event 'new_order' → POS dashboard + KDS
  - Log kitchen print job

Response: { order_id, items, total, estimated_time_minutes }
Audit: action='self_order_submit'
Rate limit: 20 order submissions/phút/session
```

**GET `/pos/qr/:token/orders/status`** — KH xem trạng thái order
```
Headers: X-Session-Token: <session_token>
Response: {
  orders: [{
    id, created_at,
    items: [{ name, quantity, status: 'pending'|'preparing'|'ready'|'served' }],
    overall_status
  }]
}
Note: Endpoint này là polling fallback. Khách cũng nhận SSE stream qua /pos/qr/:token/stream
```

**POST `/pos/qr/:token/call-staff`** — Khách gọi nhân viên
```
Headers: X-Session-Token: <session_token>
Body: { reason: 'need_order' | 'need_check' | 'need_help' | 'other', note? }
Side-effect: WebSocket event 'call_staff' → POS dashboard hiện notification
Rate limit: 3 lần/phút/session (chống spam)
Response: { received: true, message: "Nhân viên đang đến bàn của bạn" }
Audit: action='call_staff'
```

**POST `/pos/qr/:token/payment`** — KH thanh toán online tại bàn
```
Headers: X-Session-Token: <session_token>
Body: { method: 'vnpay' | 'momo', order_ids: [...] }

Flow:
  1. Validate session + orders belong to table
  2. Tính total server-side (KHÔNG tin client amount)
  3. Tạo payment intent qua VNPay/MoMo SDK
  4. UPDATE pos_table_orders.status='paying'
  5. Trả redirect_url cho KH

Response: { redirect_url, payment_ref, amount, expires_at }

Webhook back (từ VNPay/MoMo):
  POST /pos/payment-webhook/vnpay | /momo
  → Verify signature HMAC → UPDATE orders.status='paid' → CLOSE table_order
  → WebSocket event → KDS + POS dashboard

Security:
  - Amount validate server-side vs order_items total trong DB
  - Nếu amount != expected → reject + alert admin
  - HMAC signature verify bắt buộc cho webhook
```

---

## Real-time Architecture

### Stack: Socket.IO (NestJS Gateway) + SSE fallback

```
┌──────────────┐    WebSocket     ┌─────────────────────┐
│  POS Web NV  │◄────────────────►│  NestJS Socket.IO   │
│  (Next.js)   │                  │  Gateway             │
└──────────────┘                  │                      │
                                  │  Rooms:              │
┌──────────────┐    WebSocket     │  - location:{id}     │
│  KDS Bếp     │◄────────────────►│  - floor:{id}        │
│  (Display)   │                  │  - table:{id}        │
└──────────────┘                  │  - session:{token}   │
                                  └──────────┬──────────┘
┌──────────────┐    SSE           │           │
│  KH QR Menu  │◄─────────────────┘  Auth:   │
│  (Mobile)    │                  JWT (staff) │
└──────────────┘                  Session token (KH)
```

### Events catalog

| Event | From | To room | Payload |
|-------|------|---------|---------|
| `table:status_changed` | Server | `floor:{id}` | `{table_id, old_status, new_status}` |
| `table:order_updated` | Server | `location:{id}` | `{table_id, order_id, item_count, total}` |
| `kitchen:new_order` | Server | `location:{id}:kitchen` | `{order_id, table_no, items, priority}` |
| `kitchen:item_ready` | KDS | `table:{id}` → session | `{item_id, name, status:'ready'}` |
| `customer:call_staff` | Server | `location:{id}` | `{table_no, reason, session_token}` |
| `customer:order_status` | Server | `session:{token}` | `{item_id, status}` |
| `payment:initiated` | Server | `floor:{id}` | `{table_id, table_no, amount}` |
| `payment:completed` | Server | `floor:{id}` + `session:{token}` | `{table_no, receipt_url}` |

### SSE fallback cho KH mobile

Nếu KH browser không support WebSocket (hiếm nhưng cần fallback):

```
GET /pos/qr/:token/stream
Headers: X-Session-Token: <session_token>
Response: text/event-stream

data: {"event":"order_status","item_id":"...","status":"preparing"}
data: {"event":"item_ready","item_id":"...","name":"Trà Sữa"}
data: {"event":"staff_ack","table_no":"A1"}
```

---

## QR Security Model

```
┌─────────────────────────────────────────────────────┐
│  Layer 1: Token Entropy                              │
│  - 32 bytes crypto.randomBytes() = 256-bit          │
│  - Brute force: không khả thi (2^256 possibilities) │
├─────────────────────────────────────────────────────┤
│  Layer 2: 24h Rotation                              │
│  - Cron job 00:00 hàng ngày rotate tất cả token     │
│  - Manual rotate khi cần (POS_MANAGER)              │
│  - QR image CDN cập nhật sau rotate                 │
├─────────────────────────────────────────────────────┤
│  Layer 3: Session Scope                             │
│  - 1 QR scan = 1 session_token riêng               │
│  - Session expire sau 4h không hoạt động           │
│  - Rate limit 50 req/phút/session                  │
├─────────────────────────────────────────────────────┤
│  Layer 4: Price Integrity                           │
│  - Giá tính server-side 100%                       │
│  - Modifier price_delta validate từ DB             │
│  - Client amount != server amount → reject + log   │
├─────────────────────────────────────────────────────┤
│  Layer 5: NL Bí mật                               │
│  - QR API filter is_for_sale=true + product_type   │
│  - KHÔNG trả cost_price, internal_code, công thức  │
│  - RBAC tầng DB: RLS theo location + product_type  │
└─────────────────────────────────────────────────────┘
```

---

## Alternatives đã cân nhắc

### Alternative A: Dùng SaaS (KiotViet / Sapo)

**Pros**: Có sẵn, không cần dev
**Cons**:
- 200k-500k/tháng/quán × 1000 quán = 200-500 triệu/tháng chi phí recurring
- Không có data sở hữu (churn = mất data)
- Không tích hợp được với loyalty, HACCP, LMS Wecha
- Không đáp ứng NL bí mật constraint

**Quyết định**: Loại bỏ

### Alternative B: Webhook-only (không WebSocket, dùng polling)

**Pros**: Đơn giản hơn, không cần Socket.IO gateway
**Cons**:
- KH poll mỗi 3s = 20 req/phút/KH × 100 bàn đồng thời = 2000 req/phút
- Dashboard NV lag 3-5s khi order mới vào → UX kém giờ cao điểm
- Bếp thấy order chậm → ảnh hưởng tốc độ phục vụ

**Quyết định**: Loại bỏ, dùng WebSocket + SSE fallback

### Alternative C: Tách QR self-order thành microservice riêng

**Pros**: Scale độc lập
**Cons**:
- Distributed transaction phức tạp khi QR order cần ghi vào orders table chính
- Team nhỏ, overhead ops không đáng
- Premature optimization

**Quyết định**: Defer đến khi đạt 500+ quán concurrent

### Alternative D: App native (iOS/Android) thay QR web

**Pros**: UX tốt hơn, push notification native
**Cons**:
- App store approval 1-4 tuần
- KH phải download app — conversion rate thấp (đặc biệt khách vãng lai)
- QR web = zero friction, mở browser là dùng được

**Quyết định**: Loại bỏ cho v1. App native có thể làm v2 cho loyalty member

---

## Hệ quả

### Tích cực

- NV quản lý bàn trực quan qua sơ đồ drag-drop thay vì nhớ số bàn
- Giảm 30-40% thời gian gọi order (KH tự order qua QR)
- Dữ liệu order timestamped đầy đủ → phân tích peak hour, turn time, revenue/bàn
- QR marketing: KH để SĐT → gắn vào Loyalty ADR-0011 + CRM
- Platform scale: 1 ERP phục vụ 1000 quán, không thêm SaaS fee
- Bếp nhận order realtime qua KDS → giảm sai sót ghi tay

### Tiêu cực / Rủi ro

| Rủi ro | Mức độ | Biện pháp |
|--------|--------|-----------|
| QR scan chậm giờ cao điểm | Trung bình | CDN static assets, DB index tối ưu, cache menu 30s Redis |
| KH không quen QR self-order | Thấp | NV vẫn có thể order thay KH (POS web) |
| Hacker fork QR scan script | Thấp | Rate limit IP + token + session expiry |
| WebSocket disconnect giữa chừng | Trung bình | SSE fallback + auto-reconnect client |
| Payment webhook fail | Cao | Idempotency key + retry queue + manual reconcile tool |

### Dependencies

- **ADR-0001**: Multi-tenant location schema (FK bắt buộc)
- **ADR-0006**: Zero Trust security pattern (áp dụng cho QR endpoint)
- **ADR-0011**: Loyalty → link customer phone từ QR session
- **ADR-0016**: Franchise Manager → branch/location model
- **Letri ACK**: Menu mẫu quán flagship Phache (danh sách món + modifier mặc định)
- **C9 UX/UI**: Drag-drop floor plan canvas + QR menu mobile-first Crystal Glass

---

## Tham khảo

- [KiotViet Table Map docs](https://kiotviet.vn) — benchmark tính năng
- [Sapo FnB QR Order](https://sapo.vn) — benchmark UX
- [Toast POS Table Management](https://toasttab.com) — enterprise pattern
- [Socket.IO NestJS Gateway](https://docs.nestjs.com/websockets/gateways) — implementation
- [VNPay Merchant API](https://vnpay.vn/mo-hinh-thanh-toan/) — payment integration
- [MoMo Business API](https://developers.momo.vn) — payment integration
- Memory: `feedback_security_nl_sx_no_leak_pos` — NL không lộ qua POS
- Memory: `feedback_ui_wecha_crystal_glass` — Crystal Glass theme bắt buộc
- Memory: `feedback_dark_mode_must_be_dark` — dark mode test bắt buộc
- ADR-0001 (multi-tenant), ADR-0006 (Zero Trust), ADR-0011 (Loyalty), ADR-0016 (Franchise)
