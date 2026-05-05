# ADR-0030: TikTok Shop Integration — Kênh Ecommerce Mới VN 2024-2026

**Status:** PROPOSED
**Date:** 2026-05-03
**Author:** Worker Sonnet 4.6 — đề xuất lên C14 Opus Max QA review
**Stakeholder:** Letri (CEO), C1 Commerce, C2 Finance, C11 N8N
**Linked ADRs:** ADR-0025 (OEM Marketplace), ADR-0021 (Marketing Automation), ADR-0020 (SLA Ticketing)

---

## 1. Bối cảnh

### 1.1 Business context

TikTok Shop là kênh ecommerce tăng trưởng nhanh nhất Việt Nam 2024-2026. Theo dữ liệu thị trường:
- GMV TikTok Shop VN Q4/2024: vượt Tiki, tiệm cận Lazada
- Sapo đã có TikTok Shop sync module; KiotViet đang dev
- Wecha hiện có Shopee/Lazada/Tiki integration — TikTok Shop là gap lớn

**Tính năng TikTok Shop Open API khác Shopee/Lazada ở 3 điểm:**
1. **Affiliate (KOL/creator)** — commission tự động cho creator link sản phẩm
2. **TikTok LIVE** — bán hàng realtime qua livestream, stock decrement tức thì
3. **Flash sale slot** — TikTok tự quản slot, không tự do set giờ như Shopee

### 1.2 Vấn đề hiện tại

| Vấn đề | Mô tả |
|--------|-------|
| Không có product sync | Upload thủ công từng SKU lên TikTok Shop tốn 30-60 phút/ngày |
| Không có order pull | Staff check TikTok Seller Center riêng, dễ bỏ sót đơn |
| Không có inventory sync | Sai tồn kho → oversell → 1-star review + penalty TikTok |
| Không track commission | TikTok fee + affiliate commission không vào sổ ERP → sai báo cáo tài chính |
| Review không reply | KH chờ reply → ảnh hưởng shop score → giảm organic reach |

### 1.3 Scope

- **In scope:** Product sync, order import, inventory sync, promotion management, commission tracking, affiliate dashboard, review management, webhook receiver, TikTok LIVE prep (Wave 5)
- **Out of scope:** TikTok Ads (riêng ADR), TikTok Shop shipping carrier (dùng API TikTok native)

---

## 2. Quyết định

Xây `platform-tiktok` module trong `apps/api/src/modules/ecommerce/` theo đúng pattern `platform-shopee` / `platform-lazada` / `platform-tiki` hiện có.

**Kiến trúc 4 lớp:**
1. **OAuth + Credential Layer** — quản lý app_key/secret encrypted + token refresh tự động
2. **Sync Layer** — product push, order pull, inventory update (NestJS + n8n cron)
3. **Webhook Layer** — TikTok push events vào ERP (idempotency middleware)
4. **Reporting Layer** — commission, affiliate dashboard, review management

---

## 3. Schema Design (8 bảng)

### 3.1 `tiktok_shop_credentials`

```sql
-- Migration: 0248
CREATE TABLE tiktok_shop_credentials (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  shop_id           VARCHAR(50) NOT NULL,           -- TikTok Shop ID
  shop_name         VARCHAR(255),                   -- hiển thị UI
  app_key           VARCHAR(100) NOT NULL,           -- từ TikTok Developer Portal
  app_secret_enc    TEXT NOT NULL,                  -- AES-256-GCM encrypted, KHÔNG lưu plaintext
  access_token_enc  TEXT NOT NULL,                  -- encrypted
  refresh_token_enc TEXT NOT NULL,                  -- encrypted
  expires_at        TIMESTAMP WITH TIME ZONE NOT NULL,
  refresh_expires_at TIMESTAMP WITH TIME ZONE,
  scope             TEXT,                           -- comma-separated granted scopes
  region            VARCHAR(10) DEFAULT 'VN',       -- VN/TH/MY/ID/SG
  is_active         BOOLEAN DEFAULT TRUE,
  last_token_refresh_at TIMESTAMP WITH TIME ZONE,
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (tenant_id, shop_id)
);

CREATE INDEX idx_tiktok_creds_tenant ON tiktok_shop_credentials(tenant_id);
CREATE INDEX idx_tiktok_creds_expires ON tiktok_shop_credentials(expires_at) WHERE is_active = TRUE;
```

**Note bảo mật:** `app_secret_enc`, `access_token_enc`, `refresh_token_enc` lưu dạng AES-256-GCM với key từ env `TIKTOK_ENCRYPTION_KEY`. Không bao giờ log, không hiển thị API response.

### 3.2 `tiktok_shop_products`

```sql
-- Migration: 0249
CREATE TABLE tiktok_shop_products (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  credentials_id    UUID NOT NULL REFERENCES tiktok_shop_credentials(id) ON DELETE CASCADE,
  erp_product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tiktok_product_id VARCHAR(50),                   -- NULL nếu chưa push
  tiktok_sku_id     VARCHAR(50),                   -- mapping SKU cụ thể
  sync_status       VARCHAR(20) DEFAULT 'pending',  -- pending|synced|failed|deactivated
  sync_error        TEXT,                           -- error message nếu failed
  last_synced_at    TIMESTAMP WITH TIME ZONE,
  tiktok_status     VARCHAR(20),                    -- ACTIVE|INACTIVE|AUDIT (TikTok enum)
  tiktok_category_id VARCHAR(50),                  -- TikTok category mapping
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (tenant_id, credentials_id, erp_product_id)
);

CREATE INDEX idx_tt_products_tenant ON tiktok_shop_products(tenant_id);
CREATE INDEX idx_tt_products_erp ON tiktok_shop_products(erp_product_id);
CREATE INDEX idx_tt_products_sync_status ON tiktok_shop_products(sync_status) WHERE sync_status IN ('pending', 'failed');
CREATE INDEX idx_tt_products_tiktok_id ON tiktok_shop_products(tiktok_product_id) WHERE tiktok_product_id IS NOT NULL;
```

### 3.3 `tiktok_shop_orders`

```sql
-- Migration: 0250
CREATE TABLE tiktok_shop_orders (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  credentials_id        UUID NOT NULL REFERENCES tiktok_shop_credentials(id) ON DELETE CASCADE,
  erp_order_id          UUID REFERENCES orders(id) ON DELETE SET NULL,  -- NULL trước khi import vào ERP
  tiktok_order_id       VARCHAR(50) NOT NULL,
  tiktok_order_status   VARCHAR(30) NOT NULL,          -- UNPAID|TO_SHIP|SHIPPING|DELIVERED|CANCELLED|RETURN
  buyer_username        VARCHAR(100),
  buyer_uid             VARCHAR(50),
  subtotal              NUMERIC(15,2) DEFAULT 0,
  shipping_fee          NUMERIC(15,2) DEFAULT 0,
  platform_discount     NUMERIC(15,2) DEFAULT 0,       -- TikTok subsidy
  seller_discount       NUMERIC(15,2) DEFAULT 0,
  total_amount          NUMERIC(15,2) DEFAULT 0,
  currency              CHAR(3) DEFAULT 'VND',
  commission_fee        NUMERIC(15,2) DEFAULT 0,       -- TikTok platform fee
  affiliate_commission  NUMERIC(15,2) DEFAULT 0,       -- creator commission nếu có
  affiliate_creator_id  VARCHAR(50),                   -- TikTok creator UID
  shipping_method       VARCHAR(50),                    -- J&T/GHTK/GHN/Ninja...
  tracking_number       VARCHAR(100),
  paid_at               TIMESTAMP WITH TIME ZONE,
  shipped_at            TIMESTAMP WITH TIME ZONE,
  delivered_at          TIMESTAMP WITH TIME ZONE,
  cancelled_at          TIMESTAMP WITH TIME ZONE,
  cancel_reason         TEXT,
  raw_payload           JSONB,                          -- full TikTok order JSON
  import_status         VARCHAR(20) DEFAULT 'pending', -- pending|imported|failed|skipped
  import_error          TEXT,
  created_at            TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at            TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (tenant_id, tiktok_order_id)
);

CREATE INDEX idx_tt_orders_tenant ON tiktok_shop_orders(tenant_id);
CREATE INDEX idx_tt_orders_erp ON tiktok_shop_orders(erp_order_id);
CREATE INDEX idx_tt_orders_status ON tiktok_shop_orders(tiktok_order_status);
CREATE INDEX idx_tt_orders_import ON tiktok_shop_orders(import_status) WHERE import_status IN ('pending', 'failed');
CREATE INDEX idx_tt_orders_paid_at ON tiktok_shop_orders(paid_at);
```

### 3.4 `tiktok_shop_inventory_sync`

```sql
-- Migration: 0251
CREATE TABLE tiktok_shop_inventory_sync (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  credentials_id    UUID NOT NULL REFERENCES tiktok_shop_credentials(id) ON DELETE CASCADE,
  tiktok_product_id VARCHAR(50) NOT NULL,
  tiktok_sku_id     VARCHAR(50) NOT NULL,
  erp_product_id    UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  target_qty        INTEGER NOT NULL CHECK (target_qty >= 0),
  previous_qty      INTEGER,
  status            VARCHAR(20) DEFAULT 'queued',   -- queued|processing|success|failed|skipped
  attempt_count     INTEGER DEFAULT 0,
  max_attempts      INTEGER DEFAULT 3,
  attempted_at      TIMESTAMP WITH TIME ZONE,
  succeeded_at      TIMESTAMP WITH TIME ZONE,
  error_message     TEXT,
  trigger_source    VARCHAR(30) DEFAULT 'cron',     -- cron|webhook|manual|order_fulfilled
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tt_inv_sync_tenant ON tiktok_shop_inventory_sync(tenant_id);
CREATE INDEX idx_tt_inv_sync_status ON tiktok_shop_inventory_sync(status, attempt_count) WHERE status IN ('queued', 'failed');
CREATE INDEX idx_tt_inv_sync_created ON tiktok_shop_inventory_sync(created_at DESC);

-- Cleanup: xoá record success >30 ngày (chạy cron hoặc pg_cron)
```

### 3.5 `tiktok_shop_promotions`

```sql
-- Migration: 0252
CREATE TABLE tiktok_shop_promotions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  credentials_id      UUID NOT NULL REFERENCES tiktok_shop_credentials(id) ON DELETE CASCADE,
  tiktok_promotion_id VARCHAR(50),                  -- TikTok side ID
  promotion_type      VARCHAR(30) NOT NULL,          -- FLASH_SALE|VOUCHER|BUNDLE|DISCOUNT_PRODUCT
  title               VARCHAR(255) NOT NULL,
  discount_type       VARCHAR(20) NOT NULL,          -- PERCENT|FIXED_AMOUNT|FREE_SHIPPING
  discount_value      NUMERIC(10,2) NOT NULL,
  min_spend           NUMERIC(10,2) DEFAULT 0,
  max_discount_cap    NUMERIC(10,2),                 -- cap cho PERCENT discount
  voucher_code        VARCHAR(50),                   -- NULL nếu không phải VOUCHER type
  usage_limit         INTEGER,                       -- NULL = unlimited
  usage_count         INTEGER DEFAULT 0,
  valid_from          TIMESTAMP WITH TIME ZONE NOT NULL,
  valid_to            TIMESTAMP WITH TIME ZONE NOT NULL,
  status              VARCHAR(20) DEFAULT 'draft',   -- draft|submitted|active|ended|cancelled
  tiktok_status       VARCHAR(20),                   -- TikTok side status
  approved_at         TIMESTAMP WITH TIME ZONE,
  created_by          UUID REFERENCES users(id),
  created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (valid_to > valid_from),
  CHECK (discount_value > 0)
);

CREATE INDEX idx_tt_promo_tenant ON tiktok_shop_promotions(tenant_id);
CREATE INDEX idx_tt_promo_active ON tiktok_shop_promotions(valid_from, valid_to) WHERE status = 'active';
CREATE INDEX idx_tt_promo_type ON tiktok_shop_promotions(promotion_type);
```

### 3.6 `tiktok_shop_affiliates`

```sql
-- Migration: 0253
CREATE TABLE tiktok_shop_affiliates (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  credentials_id    UUID NOT NULL REFERENCES tiktok_shop_credentials(id) ON DELETE CASCADE,
  creator_id        VARCHAR(50) NOT NULL,             -- TikTok creator UID
  creator_username  VARCHAR(100),
  creator_name      VARCHAR(255),
  creator_followers BIGINT,
  commission_rate   NUMERIC(5,4) NOT NULL,            -- e.g. 0.0800 = 8%
  tier              VARCHAR(20) DEFAULT 'standard',   -- standard|preferred|exclusive
  status            VARCHAR(20) DEFAULT 'active',     -- active|paused|terminated
  total_orders      INTEGER DEFAULT 0,
  total_gmv         NUMERIC(15,2) DEFAULT 0,
  total_commission  NUMERIC(15,2) DEFAULT 0,
  last_order_at     TIMESTAMP WITH TIME ZONE,
  notes             TEXT,
  created_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (tenant_id, credentials_id, creator_id)
);

CREATE INDEX idx_tt_affiliate_tenant ON tiktok_shop_affiliates(tenant_id);
CREATE INDEX idx_tt_affiliate_creator ON tiktok_shop_affiliates(creator_id);
CREATE INDEX idx_tt_affiliate_status ON tiktok_shop_affiliates(status) WHERE status = 'active';
```

### 3.7 `tiktok_shop_reviews`

```sql
-- Migration: 0254
CREATE TABLE tiktok_shop_reviews (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  credentials_id      UUID NOT NULL REFERENCES tiktok_shop_credentials(id) ON DELETE CASCADE,
  tiktok_review_id    VARCHAR(50) NOT NULL,
  tiktok_order_id     VARCHAR(50),
  tiktok_product_id   VARCHAR(50),
  erp_order_id        UUID REFERENCES orders(id) ON DELETE SET NULL,
  buyer_uid           VARCHAR(50),
  buyer_username      VARCHAR(100),
  rating              SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment             TEXT,
  images              JSONB,                          -- array of TikTok CDN URLs
  is_anonymous        BOOLEAN DEFAULT FALSE,
  review_status       VARCHAR(20) DEFAULT 'unanswered',  -- unanswered|replied|flagged|hidden
  seller_reply        TEXT,
  replied_by          UUID REFERENCES users(id) ON DELETE SET NULL,
  replied_at          TIMESTAMP WITH TIME ZONE,
  reviewed_at         TIMESTAMP WITH TIME ZONE,
  synced_at           TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (tenant_id, tiktok_review_id)
);

CREATE INDEX idx_tt_reviews_tenant ON tiktok_shop_reviews(tenant_id);
CREATE INDEX idx_tt_reviews_status ON tiktok_shop_reviews(review_status) WHERE review_status = 'unanswered';
CREATE INDEX idx_tt_reviews_rating ON tiktok_shop_reviews(rating);
CREATE INDEX idx_tt_reviews_product ON tiktok_shop_reviews(tiktok_product_id);
```

### 3.8 `tiktok_shop_webhook_logs`

```sql
-- Migration: 0255
CREATE TABLE tiktok_shop_webhook_logs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID,                              -- NULL nếu chưa resolve shop
  credentials_id    UUID REFERENCES tiktok_shop_credentials(id) ON DELETE SET NULL,
  event_type        VARCHAR(50) NOT NULL,              -- ORDER_STATUS_CHANGE|INVENTORY|PRODUCT_STATUS...
  shop_id           VARCHAR(50),                       -- từ payload
  idempotency_key   VARCHAR(100),                      -- sha256(event_type + resource_id + timestamp)
  payload           JSONB NOT NULL,
  processed         BOOLEAN DEFAULT FALSE,
  process_error     TEXT,
  processed_at      TIMESTAMP WITH TIME ZONE,
  received_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (idempotency_key)                            -- chống duplicate webhook
);

CREATE INDEX idx_tt_webhook_tenant ON tiktok_shop_webhook_logs(tenant_id);
CREATE INDEX idx_tt_webhook_event ON tiktok_shop_webhook_logs(event_type);
CREATE INDEX idx_tt_webhook_processed ON tiktok_shop_webhook_logs(processed, received_at) WHERE processed = FALSE;
CREATE INDEX idx_tt_webhook_received ON tiktok_shop_webhook_logs(received_at DESC);

-- Partition theo tháng nếu volume >100K/tháng (defer Wave 5)
```

---

## 4. REST Endpoints (13 endpoints)

### 4.1 Auth & Credentials

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| POST | `/admin/ecommerce/tiktok/auth/connect` | Khởi OAuth flow, redirect TikTok consent | ADMIN |
| GET | `/admin/ecommerce/tiktok/auth/callback` | OAuth callback — nhận code + exchange token | Public (TikTok redirect) |
| POST | `/admin/ecommerce/tiktok/auth/refresh-token` | Force refresh access token | ADMIN |
| GET | `/admin/ecommerce/tiktok/auth/status` | Trạng thái kết nối + expiry | ADMIN |

### 4.2 Product Sync

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| POST | `/admin/ecommerce/tiktok/products/sync` | Trigger push toàn bộ catalog (hoặc filter by IDs) | ADMIN |
| GET | `/admin/ecommerce/tiktok/products/sync-status` | Danh sách product + sync status, phân trang | ADMIN |
| PATCH | `/admin/ecommerce/tiktok/products/:id/deactivate` | Ẩn sản phẩm trên TikTok Shop | ADMIN |

### 4.3 Order Management

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| POST | `/admin/ecommerce/tiktok/orders/import` | Pull đơn hàng từ TikTok (date range filter) | ADMIN |
| GET | `/admin/ecommerce/tiktok/orders` | List orders + import status, filter by status | ADMIN |

### 4.4 Inventory

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| POST | `/admin/ecommerce/tiktok/inventory/push` | Push tồn kho cho 1 SKU (`?sku=X&qty=Y`) | ADMIN |
| POST | `/admin/ecommerce/tiktok/inventory/push-batch` | Push tồn kho hàng loạt (body: array) | ADMIN |

### 4.5 Promotions

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| POST | `/admin/ecommerce/tiktok/promotions` | Tạo promotion (flash sale / voucher) | ADMIN |
| GET | `/admin/ecommerce/tiktok/promotions` | List promotions, filter by type/status | ADMIN |
| PATCH | `/admin/ecommerce/tiktok/promotions/:id` | Update promotion (trước khi active) | ADMIN |
| DELETE | `/admin/ecommerce/tiktok/promotions/:id` | Cancel promotion | ADMIN |

### 4.6 Affiliate Dashboard

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| GET | `/admin/ecommerce/tiktok/affiliates/dashboard` | Tổng hợp commission, top creator, GMV period | ADMIN |
| GET | `/admin/ecommerce/tiktok/affiliates` | List creators + stats | ADMIN |
| POST | `/admin/ecommerce/tiktok/affiliates/:creator_id/sync` | Sync creator stats từ TikTok API | ADMIN |

### 4.7 Reviews

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| GET | `/admin/ecommerce/tiktok/reviews` | List reviews, filter `?status=unanswered&rating=1` | ADMIN |
| POST | `/admin/ecommerce/tiktok/reviews/:id/reply` | Gửi seller reply lên TikTok | ADMIN |
| POST | `/admin/ecommerce/tiktok/reviews/sync` | Pull review mới từ TikTok (manual trigger) | ADMIN |

### 4.8 Dashboard & Reporting

| Method | Path | Mô tả | Guard |
|--------|------|--------|-------|
| GET | `/admin/ecommerce/tiktok/dashboard` | GMV, orders, commission, avg rating theo period `?period=2026-Q1` | ADMIN |

### 4.9 Webhooks (Public — xác thực HMAC TikTok)

| Method | Path | Mô tả |
|--------|------|--------|
| POST | `/webhook/tiktok-shop/order-created` | TikTok push khi có đơn mới |
| POST | `/webhook/tiktok-shop/order-status-changed` | Đơn chuyển sang TO_SHIP/DELIVERED/CANCELLED |
| POST | `/webhook/tiktok-shop/inventory-changed` | TikTok notify inventory change (LIVE flash) |
| POST | `/webhook/tiktok-shop/product-status-changed` | Product bị TikTok audit reject/approve |

---

## 5. Sync Workflow

### 5.1 Order Import Flow (n8n WF-NEW-TIKTOK-01)

```
TikTok Shop API (poll 5 phút)
  → n8n WF-NEW-TIKTOK-01
      ├── GET /orders/search (status=PAID, date_from=last_poll)
      ├── Loop orders
      │   └── POST /webhook/tiktok-shop/order-created
      │         → IdempotencyMiddleware
      │             check tiktok_shop_webhook_logs.idempotency_key
      │             (key = sha256(event_type + tiktok_order_id))
      │             → DUPLICATE: return 200 early
      │             → NEW:
      │                 → TikTokWebhookService.handleOrderCreated()
      │                     1. Upsert tiktok_shop_orders (import_status=pending)
      │                     2. Resolve product mapping (tiktok_shop_products)
      │                     3. Create order in commerce.orders
      │                        (order_source='tiktok_shop', channel_ref=tiktok_order_id)
      │                     4. Decrement inventory_stock per SKU
      │                     5. Record commission_fee + affiliate_commission
      │                     6. Emit event: ORDER_CREATED (→ finance, → fulfillment)
      │                     7. Update tiktok_shop_orders.import_status='imported'
      │                     8. Log audit_log
      │                     9. Push back: PATCH TikTok /orders/{id}/confirm (seller ack)
      │             → Log tiktok_shop_webhook_logs (processed=true)
      └── Update last_poll_at trong n8n state node
```

### 5.2 Inventory Sync Flow (n8n WF-NEW-TIKTOK-02)

```
Trigger:
  A. Cron 10 phút (so sánh inventory_stock với tiktok_shop_inventory_sync queue)
  B. Event INVENTORY_UPDATED từ ERP (after order fulfill, receipt, adjust)

→ Queue entries với status='queued'
→ Batch push: TikTok PATCH /products/{product_id}/stocks
   ├── Success: update status='success', succeeded_at
   └── Fail: increment attempt_count, status='failed' if count >= max_attempts
              → Alert n8n: notify ADMIN qua Zalo nếu attempt=3
```

### 5.3 Product Sync Flow (POST /admin/ecommerce/tiktok/products/sync)

```
Admin trigger (hoặc cron 06:00 daily)
  → Đọc products WHERE is_for_sale=TRUE AND tenant_id=X
  → So sánh với tiktok_shop_products
      ├── NEW: TikTok POST /products (tạo mới)
      ├── CHANGED (price/name/images): TikTok PATCH /products/{id}
      └── DEACTIVATED: TikTok POST /products/{id}/deactivate
  → Update tiktok_shop_products.sync_status, last_synced_at
```

### 5.4 Webhook HMAC Verification

```typescript
// Trước khi xử lý mọi TikTok webhook:
const sig = req.headers['x-tiktok-signature'];
const body = req.rawBody; // raw Buffer — KHÔNG parse JSON trước
const expected = hmacSha256(TIKTOK_APP_SECRET, timestamp + body);
if (!timingSafeEqual(sig, expected)) throw new UnauthorizedException();
```

---

## 6. TikTok LIVE Shopping Prep (Wave 5)

Không implement trong Wave này. Architecture prep:

| Item | Ghi chú |
|------|---------|
| `live_sessions` table | Cần thêm (session_id, creator_id, start/end, peak_viewers, gmv) |
| Inventory reservation | LIVE cần optimistic lock: reserve_qty khi add cart, decrement khi pay |
| Real-time WebSocket | Socket.IO room per live_session_id cho dashboard quản lý |
| TikTok LIVE API | Cần approval riêng từ TikTok (restricted API tier) |

---

## 7. Alternatives Đã Xem Xét

### Alt A: Dùng Sapo/Haravan middleware sync

**Ưu:** Không cần tự dev TikTok API integration
**Nhược:** Phụ thuộc vendor, tốn phí SaaS ~3-10tr/tháng, không có control data, không tích hợp sâu ERP (commission, affiliate không vào được)
**Quyết định:** Reject — Wecha cần data ownership + affiliate tracking granular

### Alt B: n8n-only (không NestJS service)

**Ưu:** Nhanh hơn dev, không cần code
**Nhược:** Logic phức tạp (idempotency, encryption, commission calc) khó maintain trong n8n. Test khó. Rate limit handling khó
**Quyết định:** Reject — dùng NestJS service + n8n chỉ cho cron trigger/orchestration

### Alt C: Serverless function (Cloudflare Worker)

**Ưu:** Scale auto
**Nhược:** Cold start, không share DB connection pool, thêm infra phức tạp
**Quyết định:** Reject — overkill, stack hiện tại đủ

---

## 8. Hệ quả

### 8.1 Tích cực

- Đóng gap kênh TikTok Shop — kênh tăng trưởng nhanh nhất VN 2024-2026
- Commission tracking tự động → báo cáo tài chính chính xác hơn
- Affiliate dashboard → Letri theo dõi ROI KOL
- Review management → cải thiện shop score → tăng organic reach

### 8.2 Cần chú ý

| Rủi ro | Mitigation |
|--------|-----------|
| TikTok API rate limit | Queue + batch, cache token, retry exponential backoff |
| Token expiry (access token 4h) | Cron refresh 3h30p (trước 30 phút), store encrypted |
| Product audit reject | Webhook handler tự động notify ADMIN, không block flow |
| Inventory oversell trong LIVE | Phase 5: optimistic lock + reservation system |
| App secret leak | AES-256-GCM encrypted in DB, không bao giờ log, không API response |

### 8.3 Dependencies

- Letri đăng ký TikTok Shop Open API (Partner Program) — cần app_key + app_secret
- C2 Commerce: tích hợp order_source='tiktok_shop' vào commerce/orders
- C11 N8N: tạo WF-NEW-TIKTOK-01 (poll 5p) + WF-NEW-TIKTOK-02 (inventory cron)
- C4 Finance: thêm commission_fee + affiliate_commission vào P&L report

---

## 9. TikTok Shop Open API Reference

- Auth: `https://auth.tiktok-shops.com/oauth/authorize`
- Token: `https://auth.tiktok-shops.com/api/v2/token/get`
- Products: `https://open-api.tiktok-shops.com/api/products/...`
- Orders: `https://open-api.tiktok-shops.com/api/orders/...`
- Inventory: `https://open-api.tiktok-shops.com/api/products/{id}/stocks`
- Promotions: `https://open-api.tiktok-shops.com/api/promotions/...`
- Webhooks doc: `https://partner.tiktokshop.com/doc/page/287906`

---

## 10. Timeline

| Wave | Nội dung | Effort |
|------|---------|--------|
| Wave 1 (tuần 1) | OAuth + credential management | 2-3 ngày |
| Wave 2 (tuần 1-2) | Product sync + inventory sync | 3-4 ngày |
| Wave 3 (tuần 2-3) | Order import + webhook handler + idempotency | 4-5 ngày |
| Wave 4 (tuần 3-4) | Commission, affiliate dashboard, review management | 3-4 ngày |
| Wave 5 (tương lai) | TikTok LIVE prep — pending TikTok API approval | TBD |

**Total effort:** 3-4 tuần (REUSE pattern Shopee/Lazada giảm ~40% so với dev từ đầu)

---

*ADR-0030 — TikTok Shop Integration | Worker Sonnet 4.6 | 2026-05-03*
