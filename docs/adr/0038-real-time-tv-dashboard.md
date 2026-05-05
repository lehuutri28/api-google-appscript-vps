# ADR-0038: Real-time TV Dashboard — Màn hình DT 5 Chi nhánh Realtime

> Created: 2026-05-03
> Author: Worker Sonnet 4.6 (ADR-0038-TV-DASHBOARD-20260503)
> Status: **Proposed** (chờ Opus CEO ERP review + C9 UX/UI Crystal Glass Big-Screen + Letri ACK pilot TV HCM)
> Reviewers: Opus CEO ERP, C9 UX/UI, C1 Infra/API, C8 QA, C14 Opus MAX QA, Letri

---

## 1. Bối cảnh

### 1.1 Hiện trạng: DT chỉ biết cuối ngày

Vua An Toàn vận hành 5 chi nhánh (CT/DN/HN/HCM/NMVAT). Letri — CEO — thường làm việc tại văn phòng HCM. Tình trạng hiện tại:

- **Không có DT realtime**: phải xuất báo cáo MISA cuối ca mới biết ngày hôm nay bán được bao nhiêu
- **5 CN chạy độc lập**: không có view tổng hợp 1 màn hình
- **Milestone ngẫu nhiên**: không biết khi nào đạt 100tr/200tr/500tr để ăn mừng/điều phối kịp thời
- **Comparison thủ công**: so sánh hôm nay vs hôm qua phải kéo 2 sheet riêng
- **Drill-down chậm**: muốn xem chi tiết CN nào bán SP gì phải vào từng module

### 1.2 Vision scale C5: 50 → 1000 quán

ADR-0007 (Wave 3 Acceleration) đặt target franchise 1000+ đơn vị. Dashboard TV là infra bắt buộc khi:
- Mỗi CN (hoặc mỗi franchise) cần 1 màn hình riêng cho manager tại chỗ
- HQ cần tổng hợp realtime toàn hệ thống
- Milestone DT ngày tạo văn hóa performance (gamification)

### 1.3 Khảo sát thực tế

| Đối thủ | Dashboard TV | Milestone sound | Multi-screen |
|---------|-------------|----------------|-------------|
| KiotViet | Không | Không | Không |
| Shopify POS | Có (web) | Không | Không |
| Toast POS | Có (native TV) | Có (basic) | Có |
| Square | Có (web kiosk) | Không | Partial |
| **Wecha (ADR-0038)** | **Có (Chrome kiosk)** | **Có (custom sound)** | **Có (per-CN)** |

### 1.4 Ràng buộc kỹ thuật đã xác định

- **TV hiện có**: Smart TV Android tại văn phòng HCM (pilot) — chỉ cần Chrome browser
- **Stack hiện tại**: Next.js + NestJS + Postgres + Redis (đã có từ ERP core)
- **KHÔNG hiện PII**: TV đặt nơi nhiều người thấy — chỉ aggregate, KHÔNG tên KH
- **Multi-tenant**: ADR này phục vụ Vua An Toàn; pattern phải dùng được cho franchise tương lai
- **Read-only**: TV không có input device — mọi action đều read-only
- **Infra 0đ thêm**: reuse Cloudflare Pages + ERP backend hiện có

---

## 2. Quyết định

### D1. Platform: Chrome Kiosk Mode trên Smart TV Android

**Quyết định**: Web app Next.js chạy Chrome kiosk mode, KHÔNG build Android native app riêng.

```
Chrome Kiosk Mode        — fullscreen, URL bar ẩn, KHÔNG cho NV thoát
Next.js 14.2 SSR         — route /dashboard/tv/:screenId served từ ERP frontend
Cloudflare Pages         — deploy 0đ, CDN edge
Screen Wake Lock API     — màn hình không tắt (Chrome 81+ support)
```

**Cài đặt kiosk Android:**
```
Chrome → chrome://flags → #enable-kiosk-mode
Hoặc: Android MDM (Letri dùng AirDroid Free) → kiosk policy
URL target: https://erp.wecha.vn/dashboard/tv/HCM-TV-001
```

### D2. Realtime Architecture: WebSocket + Redis Pub/Sub + Polling Fallback

```
                    ┌─────────────────────────────────────────┐
                    │           ERP NestJS Backend            │
                    │                                         │
  POS Order POST ──►│  OrderCreatedEvent                      │
                    │       │                                 │
                    │       ▼                                 │
                    │  Redis Pub/Sub (channel: dashboard:*)   │
                    │       │                                 │
                    │       ▼                                 │
                    │  DashboardGateway (WS Gateway)          │
                    │       │                                 │
                    └───────┼─────────────────────────────────┘
                            │ WebSocket (ws://)
                            │
              ┌─────────────┼─────────────────┐
              │             │                 │
              ▼             ▼                 ▼
         TV HCM        Mobile Letri      TV HN (future)
         (screenId:    (userId:          (screenId:
          HCM-TV-001)   letri-001)        HN-TV-001)
```

**Luồng dữ liệu:**

1. POS tạo đơn → `POST /orders` → `OrderCreatedEvent` emit
2. `DashboardAggregationService` recompute aggregate (Redis cache, TTL 30s)
3. `DashboardGateway` publish WS message đến tất cả subscriber của screenId
4. TV nhận WS message → update widget realtime (không reload page)
5. Fallback: nếu WS disconnect → polling 30s tự động qua REST

**Event types qua WebSocket:**

```typescript
// Dashboard WS message schema
interface DashboardEvent {
  type: 'revenue_update' | 'order_created' | 'milestone_reached' | 'anomaly_alert';
  tenantId: string;
  branchCode?: string; // null = tất cả CN
  data: RevenueSnapshot | OrderEvent | MilestoneEvent | AnomalyEvent;
  timestamp: string; // ISO 8601
}
```

### D3. 5 Bảng Schema mới (Migration 0313-0317)

Chi tiết schema tại Mục 4.

### D4. 8 Widget Types — Big-Screen Crystal Glass

C9 UX/UI implement 8 widget types cho màn hình TV 1080p (16:9):

| # | Widget | Kích thước | Data source |
|---|--------|-----------|-------------|
| W1 | Revenue Today (LARGE) | 2×2 | aggregate realtime |
| W2 | Orders Count | 1×1 | aggregate realtime |
| W3 | Top 5 Products Today | 2×1 | hourly snapshot |
| W4 | 5 CN Comparison Bar Chart | 3×1 | per-branch aggregate |
| W5 | Live Activity Feed | 1×2 | event stream (anonymized) |
| W6 | Map 5 CN với DT | 2×2 | geo + aggregate |
| W7 | Achievement Milestones | 1×1 | milestone log |
| W8 | Hourly Heatmap | 3×1 | time-series |

**Layout TV default (1920×1080, 4×3 grid):**
```
┌──────────────┬──────────┬──────────────────────────┐
│  W1 Revenue  │ W2 Count │       W4 CN Compare      │
│    Today     ├──────────┤    (bar chart 5 CN)       │
│   (LARGE)    │ W7 Achiev│                           │
├──────────────┴──────────┼──────────────────────────┤
│       W3 Top 5 SP       │    W6 Map 5 CN DT         │
├─────────────────────────┼──────────────────────────┤
│     W8 Hourly Heatmap   │    W5 Live Activity       │
└─────────────────────────┴──────────────────────────┘
```

### D5. Milestone Alerts với Sound

```typescript
// Milestone mặc định (Letri có thể chỉnh qua admin)
const DEFAULT_MILESTONES = [
  { threshold: 100_000_000, label: '100 triệu', soundUrl: '/sounds/milestone-100m.mp3' },
  { threshold: 200_000_000, label: '200 triệu', soundUrl: '/sounds/milestone-200m.mp3' },
  { threshold: 500_000_000, label: '500 triệu', soundUrl: '/sounds/milestone-500m.mp3' },
];
```

Sound trigger: WS event `type: 'milestone_reached'` → browser `Audio.play()`. Kiosk Chrome mode cho phép autoplay sau first interaction (TV boot là first interaction).

### D6. Mobile Companion cho Letri

Route `/dashboard/companion/:userId` — responsive mobile view:
- JWT auth (Letri login lần đầu, nhớ session 30 ngày)
- Hiện tóm tắt 5 CN + tổng DT
- Push notification (PWA) khi milestone → Letri nhận cả khi không mở app
- Drill-down tap CN → detail (khác TV: mobile có thể tap)

### D7. Multi-screen (per-CN TV — sau pilot HCM)

Sau pilot HCM thành công, mỗi CN có 1 TV riêng với layout điều chỉnh:
- TV HCM (tổng): hiện 5 CN so sánh
- TV mỗi CN (local): hiện DT CN đó, top SP CN đó, heatmap CN đó
- TV NMVAT: hiện production output thay vì DT (khác biệt)

---

## 3. Lý do

### Tại sao Chrome Kiosk thay vì Android native app?

1. **Zero dev cost**: Tái dùng 100% Next.js web, không build APK riêng
2. **OTA update tức thì**: Cloudflare Pages deploy xong → TV refresh là xong (không cần APK store)
3. **Smart TV Android Chrome >= 90**: tất cả Smart TV 2021+ đều hỗ trợ tốt
4. **Screen Wake Lock API**: Chrome 81+ giữ màn hình sáng không cần app native
5. **WebSocket**: Chrome kiosk hỗ trợ WS natively, không cần bridging

### Tại sao WebSocket + Redis Pub/Sub thay vì SSE (Server-Sent Events)?

1. **Bidirectional**: TV có thể gửi heartbeat để server biết màn hình còn sống
2. **Redis Pub/Sub**: multi-instance NestJS scale horizontal dễ (SSE khó fan-out)
3. **Reconnect logic**: WS có built-in reconnect protocol (SSE phải tự xử lý)
4. **Fallback**: polling 30s là safety net nếu WS fail (SSE cũng cần polling fallback)

### Tại sao 5 bảng riêng thay vì query trực tiếp orders?

1. **Performance**: query orders realtime với 5 CN, mỗi CN 100+ đơn/ngày → O(n) tăng theo đơn. Aggregate pre-computed trong Redis (TTL 30s) là O(1)
2. **Audit screen**: `dashboard_view_logs` biết TV nào đang live, uptime bao nhiêu
3. **Config linh hoạt**: `dashboard_widgets` JSONB config → mỗi TV có layout khác nhau mà không cần deploy code mới
4. **Milestone idempotent**: `dashboard_alerts.played_at` tránh phát sound nhiều lần

### Tại sao KHÔNG làm dịch vụ riêng (microservice)?

- Monorepo hiện tại NestJS đủ mạnh cho 5 CN pilot
- Tách microservice tốn thêm K8s/service mesh — KHÔNG cần thiết ở scale 5 CN
- Defer microservice khi reach 100+ CN

---

## 4. Schema Design (5 bảng)

### Migration 0313: `dashboard_screens`

```sql
-- 0313_create_dashboard_screens.sql
CREATE TABLE dashboard_screens (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  screen_id       VARCHAR(64) NOT NULL,           -- e.g. 'HCM-TV-001', 'letri-mobile'
  name            VARCHAR(128) NOT NULL,           -- 'TV Văn phòng HCM', 'Mobile Letri'
  layout          VARCHAR(32) NOT NULL             -- 'tv' | 'mobile' | 'desktop'
                  CHECK (layout IN ('tv', 'mobile', 'desktop')),
  location        VARCHAR(128),                    -- 'Văn phòng HCM tầng 2'
  branch_filter   VARCHAR(32)[],                   -- NULL = all branches, ['HCM'] = only HCM
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  last_active_at  TIMESTAMPTZ,                     -- updated by heartbeat WS message
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_dashboard_screens_tenant_screen UNIQUE (tenant_id, screen_id)
);

CREATE INDEX idx_dashboard_screens_tenant ON dashboard_screens (tenant_id);
CREATE INDEX idx_dashboard_screens_active ON dashboard_screens (tenant_id, is_active)
  WHERE is_active = TRUE;
```

### Migration 0314: `dashboard_widgets`

```sql
-- 0314_create_dashboard_widgets.sql
CREATE TABLE dashboard_widgets (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  screen_id   UUID NOT NULL REFERENCES dashboard_screens(id) ON DELETE CASCADE,
  type        VARCHAR(64) NOT NULL
              CHECK (type IN (
                'revenue_today',
                'orders_count',
                'top_products',
                'cn_comparison',
                'live_activity_feed',
                'map_branches',
                'achievement',
                'hourly_heatmap'
              )),
  position    SMALLINT NOT NULL DEFAULT 0,         -- thứ tự hiển thị (0-based)
  grid_col    SMALLINT NOT NULL DEFAULT 1,         -- column span trong 4-col grid
  grid_row    SMALLINT NOT NULL DEFAULT 1,         -- row span
  config      JSONB NOT NULL DEFAULT '{}',
              -- revenue_today: { showTrend: true, targetAmount: 200000000 }
              -- top_products:  { limit: 5, branchFilter: null }
              -- cn_comparison: { branches: ['HCM','HN','DN','CT','NMVAT'] }
              -- live_activity_feed: { maxItems: 20, anonymize: true }
  is_visible  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_dashboard_widgets_screen_position UNIQUE (screen_id, position)
);

CREATE INDEX idx_dashboard_widgets_screen ON dashboard_widgets (screen_id);
CREATE INDEX idx_dashboard_widgets_tenant ON dashboard_widgets (tenant_id);
```

### Migration 0315: `dashboard_milestones`

```sql
-- 0315_create_dashboard_milestones.sql
CREATE TABLE dashboard_milestones (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  period           VARCHAR(16) NOT NULL DEFAULT 'daily'
                   CHECK (period IN ('daily', 'weekly', 'monthly')),
  threshold_amount BIGINT NOT NULL,                -- VND, integer (tránh float)
  label            VARCHAR(64) NOT NULL,           -- '100 triệu', 'Nửa tỷ'
  sound_url        VARCHAR(256),                   -- path tới file audio
  branch_scope     VARCHAR(32)[],                  -- NULL = tổng hợp tất cả CN
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_by       UUID REFERENCES users(id),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_milestone_tenant_period_threshold UNIQUE (tenant_id, period, threshold_amount)
);

CREATE INDEX idx_dashboard_milestones_tenant_active ON dashboard_milestones (tenant_id, is_active)
  WHERE is_active = TRUE;
```

### Migration 0316: `dashboard_alerts`

```sql
-- 0316_create_dashboard_alerts.sql
CREATE TABLE dashboard_alerts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  screen_id       UUID REFERENCES dashboard_screens(id) ON DELETE SET NULL,
  milestone_id    UUID REFERENCES dashboard_milestones(id) ON DELETE SET NULL,
  type            VARCHAR(32) NOT NULL
                  CHECK (type IN ('milestone', 'anomaly', 'system')),
  message         TEXT NOT NULL,
  severity        VARCHAR(16) NOT NULL DEFAULT 'info'
                  CHECK (severity IN ('info', 'warning', 'critical')),
  played_at       TIMESTAMPTZ,                     -- NULL = chưa phát sound
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- idempotency: không tạo alert trùng cùng milestone cùng ngày
  CONSTRAINT uq_alert_screen_milestone_day UNIQUE (
    screen_id, milestone_id,
    (DATE(created_at AT TIME ZONE 'Asia/Ho_Chi_Minh'))
  )
);

CREATE INDEX idx_dashboard_alerts_tenant_unack ON dashboard_alerts (tenant_id, acknowledged_at)
  WHERE acknowledged_at IS NULL;
CREATE INDEX idx_dashboard_alerts_screen ON dashboard_alerts (screen_id, created_at DESC);
```

### Migration 0317: `dashboard_view_logs`

```sql
-- 0317_create_dashboard_view_logs.sql
CREATE TABLE dashboard_view_logs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  screen_id        UUID NOT NULL REFERENCES dashboard_screens(id) ON DELETE CASCADE,
  viewer_user_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  session_start_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duration_seconds INTEGER GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (last_heartbeat_at - session_start_at))::INTEGER
  ) STORED,
  ip_address       INET,
  user_agent       VARCHAR(512)
);

CREATE INDEX idx_dashboard_view_logs_screen ON dashboard_view_logs (screen_id, session_start_at DESC);
CREATE INDEX idx_dashboard_view_logs_tenant_day ON dashboard_view_logs (tenant_id, session_start_at)
  WHERE session_start_at > NOW() - INTERVAL '30 days';
```

---

## 5. API: 8 Endpoint REST + 1 WebSocket

### 5.1 REST Endpoints

#### GET `/dashboard/:screenId/data`
Aggregate snapshot realtime cho 1 màn hình cụ thể. Cache Redis 30s.

**Auth**: Bearer token (TV dùng long-lived service token, TTL 1 năm, non-revocable trừ khi explicit revoke)

**Response:**
```typescript
interface DashboardDataResponse {
  screen: ScreenMeta;
  widgets: WidgetData[];    // theo thứ tự position
  milestones: MilestoneStatus[];
  alerts: ActiveAlert[];
  generatedAt: string;      // ISO 8601
  nextRefreshMs: number;    // gợi ý client refresh sau bao ms (30000)
}

interface RevenueWidget {
  type: 'revenue_today';
  totalRevenue: number;       // VND
  targetRevenue: number;      // từ widget config
  percentToTarget: number;    // 0-100+
  vsYesterday: number;        // % thay đổi
  vsLastWeek: number;
  trend24h: HourlyPoint[];    // mảng 24 điểm
}
```

---

#### POST `/admin/dashboard/screens`
Tạo screen mới.

**Auth**: RBAC role `admin` hoặc `manager`

**Body:**
```typescript
{
  screenId: string;     // 'HCM-TV-001' (unique trong tenant)
  name: string;
  layout: 'tv' | 'mobile' | 'desktop';
  location?: string;
  branchFilter?: string[];  // ['HCM'] hoặc null (all)
}
```

---

#### PUT `/admin/dashboard/screens/:id`
Cập nhật screen (name, location, branchFilter, isActive).

---

#### DELETE `/admin/dashboard/screens/:id`
Soft-delete (set `is_active = FALSE`).

---

#### POST `/admin/dashboard/widgets`
Thêm widget vào screen.

**Body:**
```typescript
{
  screenId: string;          // UUID của screen
  type: WidgetType;
  position: number;
  gridCol?: number;          // default 1
  gridRow?: number;          // default 1
  config?: Record<string, unknown>;
}
```

---

#### POST `/admin/dashboard/milestones`
Tạo milestone mới.

**Body:**
```typescript
{
  period: 'daily' | 'weekly' | 'monthly';
  thresholdAmount: number;   // VND
  label: string;
  soundUrl?: string;
  branchScope?: string[];
}
```

---

#### GET `/dashboard/companion/:userId/data`
Mobile companion view cho Letri. Same aggregate nhưng response format mobile-friendly.

**Auth**: JWT Letri (không cần service token)

**Response**: subset của `/dashboard/:screenId/data` + quick actions links (deep link vào ERP)

---

#### POST `/admin/dashboard/alerts/:id/acknowledge`
Mark alert đã xem (Letri hoặc manager acknowledge).

**Body:** `{ acknowledgedNote?: string }`

---

### 5.2 WebSocket: `/dashboard/:screenId/live`

**Protocol**: Socket.io (fallback polling tự động)

**Connect:**
```javascript
const socket = io('wss://erp.wecha.vn', {
  path: '/dashboard/HCM-TV-001/live',
  auth: { token: SERVICE_TOKEN },
  transports: ['websocket', 'polling'],  // polling fallback tự động
  reconnection: true,
  reconnectionDelay: 5000,
  reconnectionAttempts: Infinity,        // TV phải luôn online
});
```

**Events server → client:**

```typescript
// Emit mỗi 30s (hoặc ngay khi có event quan trọng)
socket.on('revenue_update', (data: RevenueSnapshot) => { /* update W1, W4 */ });
socket.on('order_created',  (data: AnonymizedOrder) => { /* update W2, W5 */ });
socket.on('milestone_reached', (data: MilestoneEvent) => { /* play sound, W7 */ });
socket.on('anomaly_alert',  (data: AnomalyAlert) => { /* hiện warning banner */ });
```

**Events client → server (heartbeat):**
```typescript
// Mỗi 60s TV gửi heartbeat
socket.emit('heartbeat', { screenId: 'HCM-TV-001', ts: Date.now() });
// Server update dashboard_screens.last_active_at + dashboard_view_logs.last_heartbeat_at
```

---

## 6. Widget Types — Chi tiết

### W1: Revenue Today (Large)

```
┌─────────────────────────────────────┐
│ DOANH THU HÔM NAY          15:42   │
│                                     │
│         187,500,000 ₫              │
│         ████████████░░  93.75%     │
│         Target: 200,000,000 ₫      │
│                                     │
│  +12.3% vs hôm qua                 │
│  +5.7% vs tuần trước               │
│  [spark chart 24h nhỏ ở footer]    │
└─────────────────────────────────────┘
```

Data: `SUM(orders.total_amount)` WHERE `DATE(created_at) = TODAY` AND `status NOT IN ('cancelled')`, group by tenant.

### W2: Orders Count

```
┌──────────────┐
│  ĐƠN HÀNG   │
│              │
│     342      │
│              │
│ +23 vs h.qua │
└──────────────┘
```

### W3: Top 5 Products Today

```
┌────────────────────────────────────────────┐
│  TOP SẢN PHẨM HÔM NAY                     │
├────────────────────────────────────────────┤
│  #1  Trà Xanh Matcha 500g   ████████ 89    │
│  #2  Trà Ô Long Premium     ██████░░ 67    │
│  #3  Bột Phúc Bồn Tử 200g   █████░░░ 54   │
│  #4  Trà Gạo Lứt 300g       ████░░░░ 43   │
│  #5  Phụ Gia Thạch Trân Châu ███░░░░░ 31   │
└────────────────────────────────────────────┘
```

Data: `COUNT(order_items.quantity)` group by `product_id`, ORDER BY count DESC, LIMIT 5. Join `products.name`. KHÔNG hiện `customer_name`, `customer_phone`.

### W4: 5 CN Comparison (Bar Chart)

```
┌────────────────────────────────────────────────────┐
│  SO SÁNH DOANH THU 5 CHI NHÁNH                    │
│                                                    │
│  HCM  ████████████████████████████████ 82.5M      │
│  HN   ████████████████████████░░░░░░░░ 61.2M      │
│  DN   ████████████████░░░░░░░░░░░░░░░░ 38.7M      │
│  CT   ████████████░░░░░░░░░░░░░░░░░░░░ 31.4M      │
│  NMVAT ██░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  5.2M      │
│                                                    │
│  [bar tô màu theo % target mỗi CN]                │
└────────────────────────────────────────────────────┘
```

### W5: Live Activity Feed (Anonymized)

```
┌───────────────────────────────────────────┐
│  HOẠT ĐỘNG GẦN ĐÂY                       │
├───────────────────────────────────────────┤
│  ● 15:41 [HCM] Đơn #4521    275,000 ₫   │
│  ● 15:39 [HN]  Đơn #3891    180,000 ₫   │
│  ● 15:38 [HCM] Đơn #4520    540,000 ₫   │
│  ● 15:36 [DN]  Đơn #2103    315,000 ₫   │
│  ○ 15:35 [CT]  Đơn #1847     95,000 ₫   │
└───────────────────────────────────────────┘
```

KHÔNG hiện: customer_name, customer_phone, customer_address.

### W6: Map 5 CN với DT Realtime

React + Mapbox GL JS (free tier 50k loads/tháng). Pin 5 CN:
- Pin size proportional với DT ngày
- Click pin → fly to + hiện popup DT chi tiết CN đó
- Color: xanh (đạt target), vàng (70-99%), đỏ (<70%)

### W7: Achievement Milestones

```
┌────────────────────┐
│  HÔM NAY ĐÃ ĐẠT   │
│                    │
│  ✓ 100 triệu     │
│  ✓ 200 triệu     │
│  ○ 500 triệu     │
│    (cần 313M nữa) │
└────────────────────┘
```

### W8: Hourly Heatmap

```
┌─────────────────────────────────────────────────────┐
│  PHÂN BỔ DT THEO GIỜ (HÔM NAY)                    │
│                                                     │
│  06 07 08 09 10 11 12 13 14 15 16 17 18 19 20 21  │
│  ░░ ░▒ ▒▒ ▒█ ██ ██ █▓ ▓▒ ▒▒ ██ ██ ██ ▓▒ ▒░ ░░ --  │
│                                                     │
│  Giờ bán chạy nhất hôm nay: 10h-12h, 15h-17h      │
└─────────────────────────────────────────────────────┘
```

---

## 7. Bảo mật & Privacy

### 7.1 TV Service Token

- Token type: `dashboard_service_token` (tách khỏi user JWT)
- TTL: 1 năm (renew thủ công)
- Scope: `dashboard:read:tenant:{tenantId}` — chỉ đọc, không write
- Rotate: khi nhân viên nghỉ biết pass TV, hoặc TV bị mất

### 7.2 PII Protection (KHÔNG hiện trên TV)

| Field | TV | Mobile Letri |
|-------|----|----|
| customer_name | BLOCKED | Hiện được |
| customer_phone | BLOCKED | BLOCKED |
| order_id (masked) | #4521 (chỉ 4 số cuối) | Full ID |
| product_name | Hiện được | Hiện được |
| revenue amount | Aggregate | Aggregate + detail |

Implement tại API layer: `DashboardSerializer` strip PII trước khi serialize response.

### 7.3 Multi-tenant Isolation

- Mọi query có `WHERE tenant_id = :tenantId` từ JWT/service token
- WebSocket room = `tenant:{tenantId}:screen:{screenId}` — không leak cross-tenant
- Redis key namespace: `dashboard:{tenantId}:{branchCode}:aggregate`

---

## 8. Alternatives Đã Xem Xét

### Alt A: Raspberry Pi + Monitor riêng

**Ưu điểm:**
- Full control Linux OS
- Không phụ thuộc Smart TV Android OS
- Kiosk dễ config (Chromium --kiosk flag)
- Monitor 4K rẻ hơn Smart TV

**Nhược điểm:**
- Hardware cost: RPi 5 (~2.5tr) + Monitor 27" 4K (~4-5tr) + case + nguồn → ~8-10tr/bộ
- Cần setup Linux (Letri không biết lập trình → không tự setup được)
- Cooling + dust trong môi trường văn phòng lâu dài
- Smart TV hiện có sẵn tại văn phòng HCM → cost = 0đ pilot

**Kết luận: Defer đến khi scale 10+ màn hình** — RPi+Monitor sẽ rẻ hơn khi mua bulk, nhưng pilot thì Smart TV Android hiện có thắng về TCO.

### Alt B: Native Android App cho Smart TV (APK)

**Ưu điểm:**
- Tận dụng full Android TV API (Leanback, voice input)
- App Store (Google Play for TV) — prestige
- Có thể dùng Android TV remote control natively

**Nhược điểm:**
- **Dev cost cao**: cần Kotlin/Compose TV, hoàn toàn khác React stack
- **Deploy phức tạp**: phải publish APK, Smart TV Android Play Store phiên bản khác desktop
- **OTA chậm**: update mỗi lần phải push APK mới
- **Read-only app** không cần native TV UX — Chrome kiosk đủ

**Kết luận: Loại** — over-engineering cho dashboard read-only.

### Alt C: Dedicated SaaS (Geckoboard/Tableau/DataStudio)

**Ưu điểm:**
- Ready-made dashboard builder
- Đẹp sẵn
- Không cần code

**Nhược điểm:**
- **Không realtime** (Geckoboard min 1 phút, Tableau 15 phút)
- **Cost**: Geckoboard $49-99/tháng → ~1.2-2.4tr/tháng KHÔNG cần thiết
- **Không custom milestone sound** — core requirement
- **PII risk**: phải connect DB ra ngoài, qua third-party
- **Không drill-down ERP**: không link vào order detail nội bộ

**Kết luận: Loại** — cost + PII risk + realtime không đạt requirement.

### Alt D: WebSocket (được chọn) vs Long Polling vs SSE

| Tiêu chí | WebSocket | Long Polling | SSE |
|----------|-----------|-------------|-----|
| Realtime push | Tốt nhất | Chậm (~1-2s delay) | Tốt |
| Bidirectional | Có | Không | Không |
| Redis fan-out | Dễ | Phức tạp | Phức tạp |
| Reconnect | Built-in | Manual | Partial |
| Chrome kiosk support | Full | Full | Full |
| Proxy/CDN compat | Cần sticky session | Không cần | Không cần |

**Kết luận: WebSocket** — bidirectional heartbeat + Redis fan-out thắng.

---

## 9. Hệ quả

### 9.1 Tích cực

- **Letri biết DT realtime từ mọi nơi** (TV + mobile companion)
- **Gamification milestone**: chuông 100tr/200tr/500tr tạo văn hóa sales
- **Multi-CN visibility**: 5 CN không còn là "hộp đen"
- **Foundation franchise**: pattern multi-screen scale tới 1000+ CN (D7)
- **0đ infra thêm**: reuse Cloudflare Pages + Redis hiện có

### 9.2 Rủi ro & Biện pháp

| Rủi ro | Mức | Biện pháp |
|--------|-----|-----------|
| Smart TV Chrome version cũ (< WebSocket support) | Thấp | Test trước pilot; fallback polling |
| Redis fail → aggregate miss | Trung bình | Circuit breaker → query Postgres trực tiếp (chậm hơn nhưng không sập) |
| Milestone sound autoplay bị Chrome block | Thấp | First interaction khi TV boot (Letri tap màn hình 1 lần) |
| WS disconnect TV mất data 30s | Chấp nhận được | Polling fallback 30s tự kick in |
| PII leak qua TV (customer name hiện) | Thấp | DashboardSerializer enforced tại API layer |

### 9.3 Công nợ kỹ thuật tạo ra

- `dashboard_view_logs` sẽ tăng ~14.000 rows/năm (1 session/ngày × 5 TV × 365 ngày) → cần partition hoặc cleanup job sau 1 năm
- Mapbox GL JS free tier 50k loads/tháng → nếu nhiều TV reload sẽ hết free (cần monitor)
- `DashboardAggregationService` query mỗi 30s per tenant → cần benchmark ở 50 tenant (franchise scale)

---

## 10. Tham khảo

- ADR-0007: Wave 3 Acceleration Roadmap (vision 50→1000 quán, context scale)
- ADR-0011: Mobile App NV Chi nhánh (đã xây WebSocket infrastructure tương tự)
- ADR-0016: Franchise Manager Subsystem (multi-tenant pattern tham khảo)
- ADR-0028: PWA Customer App (companion mobile pattern + service token reference)
- ADR-0035: Approval Workflow Engine (Redis Pub/Sub pattern tham khảo)
- [Chrome Kiosk Mode docs](https://developer.chrome.com/docs/apps/kiosk_apps/)
- [Screen Wake Lock API](https://developer.chrome.com/docs/capabilities/web-apis/wake-lock)
- [Socket.io Documentation](https://socket.io/docs/v4/)
- [Mapbox GL JS Free Tier](https://mapbox.com/pricing)
