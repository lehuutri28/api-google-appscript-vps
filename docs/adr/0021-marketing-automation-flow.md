# ADR-0021: Marketing Automation Flow — Email + SMS + Zalo OA Cross-Channel

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0021-MARKETING-20260504)
> Status: **Proposed** (chờ Opus CEO ERP review + Letri chọn gateway trước khi implement)
> Reviewers: Opus CEO ERP, C2 Commerce, C11 N8N, C14 QA, Letri

---

## Bối cảnh

**Vua An Toàn ERP có 14.756 khách hàng (KH)** phân 3 nhóm chính:
- **B2C lẻ**: mua trà, nguyên liệu F&B, phụ gia
- **B2B đại lý**: PA-A/B/C/D (20M → 50M+/tháng), 5 chi nhánh (NMVAT/HCM/HN/DN/CT)
- **Alumni Passion Link**: học viên khoá pha chế đã tốt nghiệp — kênh upsell supply riêng

**Hạ tầng hiện tại:**
- Birthday widget + 2 promo (BIRTHDAY-TRA 5%, BIRTHDAY-COURSE) đã deploy 3/5
- Zalo OA chatbot live (WF-35 Zalo)
- FB chatbot WF-35 đang dev
- ADR-0008 Loyalty Point System (proposed) — tích điểm PA tier
- Stack: NestJS + Drizzle + Postgres + n8n (workflow execution engine)

**Gap vs đối thủ (Sapo Pro+, KiotViet):**
- Sapo Pro+ có Marketing Automation tích hợp: drip campaign, segment, A/B test
- Hệ thống hiện tại: gửi thủ công từng batch, không có trigger tự động theo behavior
- Không đo được open rate / click rate / ROI per campaign
- Không có opt-in consent record chuẩn NĐ 13/2023

**Áp lực compliance:**
- NĐ 13/2023/NĐ-CP: xử lý dữ liệu cá nhân phải có đồng ý rõ ràng
- NĐ 91/2020/NĐ-CP: quảng cáo qua điện thoại cấm gửi 22h–7h sáng
- Luật quảng cáo 2012 điều 18: phải có cơ chế từ chối nhận quảng cáo
- Zalo ZNS: giới hạn 1 tin nhắn ZNS/KH/24h theo policy Zalo

---

## Quyết định

**Build marketing automation module nội bộ** (không dùng SaaS ngoài như Mailchimp/Klaviyo) với n8n làm workflow execution engine và NestJS API làm orchestration layer.

Lý do chọn build thay vì SaaS:
1. Data KH đang nằm trong ERP Postgres — sync ra SaaS tốn chi phí + tăng PII exposure
2. Tích hợp loyalty point (ADR-0008) + tier PA cần logic nội bộ phức tạp
3. SaaS (Mailchimp Standard ~$20/tháng / Klaviyo ~$60/tháng) cộng thêm cost; build nội bộ cost chỉ là nhân công 1 lần
4. Multi-tenant: dữ liệu KH từng CSDL năm tách biệt — SaaS khó partition

---

## Lý do kỹ thuật

### Kiến trúc tổng quan

```
[ERP Events] → [NestJS Marketing Service] → [n8n Workflow Engine]
     |                    |                          |
     |            [Segment Refresh]          [Channel Router]
     |            [Consent Check]            /      |      \
     |            [Send Queue]           Email     SMS    Zalo OA
     |                    |
     |            [Analytics Collector]
     |            [A/B Splitter]
     v
[Postgres: 10 bảng marketing_*]
```

### Nguyên tắc thiết kế

1. **Consent-first**: mọi gửi đều check `marketing_consents` trước — không có opt-in → skip + log
2. **Channel preference**: KH có thể chọn nhận email only, SMS only, Zalo only, hoặc tổ hợp
3. **Quiet hours enforcement**: NestJS middleware block schedule nếu giờ gửi trong 22h–7h (timezone Asia/Ho_Chi_Minh)
4. **Idempotent sends**: `marketing_sends` có unique constraint (campaign_id, customer_id, message_id, channel) — tránh gửi trùng khi retry
5. **Segment lazy-refresh**: `customer_count_cached` + `last_refreshed_at` — refresh theo cron 6h/lần hoặc manual trigger
6. **A/B split tại n8n**: n8n router node chia traffic theo `percentage` trong `marketing_message_variants`

---

## Schema Design (10 bảng)

### 1. `marketing_segments`
```sql
CREATE TABLE marketing_segments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  name            VARCHAR(200) NOT NULL,
  description     TEXT,
  -- criteria JSONB: { "tier": ["PA-B","PA-C"], "last_order_days": 30,
  --                   "lifetime_value_min": 5000000, "branch_id": "...",
  --                   "alumni_passion_link": true, "birthday_month": 3 }
  criteria        JSONB NOT NULL DEFAULT '{}',
  is_dynamic      BOOLEAN NOT NULL DEFAULT TRUE,  -- TRUE = auto-refresh, FALSE = static list
  customer_count_cached  INTEGER NOT NULL DEFAULT 0,
  last_refreshed_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  created_by      UUID REFERENCES users(id)
);
CREATE INDEX idx_marketing_segments_tenant ON marketing_segments(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_marketing_segments_criteria ON marketing_segments USING GIN(criteria);
```

### 2. `marketing_flows`
```sql
CREATE TABLE marketing_flows (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  name            VARCHAR(200) NOT NULL,
  description     TEXT,
  -- trigger_type: event (realtime ERP event), schedule (cron), segment_join (KH vào segment)
  trigger_type    VARCHAR(50) NOT NULL CHECK (trigger_type IN ('event','schedule','segment_join')),
  -- trigger_config: { "event": "customer.registered" } hoặc { "cron": "0 9 * * *" }
  --                 hoặc { "segment_id": "uuid" }
  trigger_config  JSONB NOT NULL DEFAULT '{}',
  -- status: draft (chưa active), active (đang chạy), paused (tạm dừng), archived
  status          VARCHAR(20) NOT NULL DEFAULT 'draft'
                  CHECK (status IN ('draft','active','paused','archived')),
  n8n_workflow_id VARCHAR(100),  -- ID workflow n8n tương ứng khi activate
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  created_by      UUID REFERENCES users(id)
);
CREATE INDEX idx_marketing_flows_tenant_status ON marketing_flows(tenant_id, status) WHERE deleted_at IS NULL;
```

### 3. `marketing_flow_steps`
```sql
CREATE TABLE marketing_flow_steps (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flow_id         UUID NOT NULL REFERENCES marketing_flows(id) ON DELETE CASCADE,
  step_no         SMALLINT NOT NULL,  -- thứ tự bước, bắt đầu từ 1
  -- action_type: send_email, send_sms, send_zalo, wait, condition, move_segment, webhook
  action_type     VARCHAR(50) NOT NULL
                  CHECK (action_type IN ('send_email','send_sms','send_zalo',
                                         'wait','condition','move_segment','webhook')),
  -- config JSONB ví dụ:
  --   send_email: { "message_id": "uuid", "ab_test": true }
  --   wait:       { "duration_hours": 24 }
  --   condition:  { "field": "customer.tier", "operator": "in", "value": ["PA-B","PA-C"] }
  --   move_segment: { "segment_id": "uuid", "action": "add"|"remove" }
  config          JSONB NOT NULL DEFAULT '{}',
  -- next_step_id: NULL = end of flow; for condition có thể có 2 nhánh
  next_step_true  UUID REFERENCES marketing_flow_steps(id),
  next_step_false UUID REFERENCES marketing_flow_steps(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (flow_id, step_no)
);
CREATE INDEX idx_flow_steps_flow ON marketing_flow_steps(flow_id);
```

### 4. `marketing_campaigns`
```sql
CREATE TABLE marketing_campaigns (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),
  name                VARCHAR(200) NOT NULL,
  -- campaign_type: flow (drip, trigger-based), blast (one-time send to segment)
  campaign_type       VARCHAR(20) NOT NULL CHECK (campaign_type IN ('flow','blast')),
  flow_id             UUID REFERENCES marketing_flows(id),
  target_segment_id   UUID REFERENCES marketing_segments(id),
  -- blast settings
  blast_message_id    UUID REFERENCES marketing_messages(id),
  blast_channels      TEXT[] DEFAULT '{}',  -- ['email','sms','zalo']
  start_at            TIMESTAMPTZ,
  end_at              TIMESTAMPTZ,
  -- status: draft, scheduled, running, completed, cancelled
  status              VARCHAR(20) NOT NULL DEFAULT 'draft'
                      CHECK (status IN ('draft','scheduled','running','completed','cancelled')),
  -- ab_test settings
  ab_test_enabled     BOOLEAN NOT NULL DEFAULT FALSE,
  ab_winner_variant   VARCHAR(10),  -- A/B/C sau khi declare winner
  ab_winner_metric    VARCHAR(50),  -- 'open_rate' | 'click_rate' | 'conversion_rate'
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by          UUID REFERENCES users(id)
);
CREATE INDEX idx_marketing_campaigns_tenant ON marketing_campaigns(tenant_id);
CREATE INDEX idx_marketing_campaigns_status ON marketing_campaigns(tenant_id, status);
CREATE INDEX idx_marketing_campaigns_start ON marketing_campaigns(start_at) WHERE status = 'scheduled';
```

### 5. `marketing_messages`
```sql
CREATE TABLE marketing_messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  name            VARCHAR(200) NOT NULL,
  -- channel: email, sms, zalo (ZNS template)
  channel         VARCHAR(20) NOT NULL CHECK (channel IN ('email','sms','zalo')),
  subject         VARCHAR(500),  -- email subject; NULL cho SMS/Zalo
  -- body_html: email HTML; Zalo OA ZNS template JSON; NULL cho SMS
  body_html       TEXT,
  -- body_text: plain text version (email fallback) hoặc SMS text (max 160 ký tự/tin)
  body_text       TEXT,
  -- template_vars: [ "customer_name", "promo_code", "order_total" ] — list biến động
  template_vars   TEXT[] DEFAULT '{}',
  -- attachments: [{ "filename": "cert.pdf", "url": "https://..." }]
  attachments     JSONB DEFAULT '[]',
  -- zalo_template_id: ID template ZNS đã duyệt bởi Zalo
  zalo_template_id VARCHAR(100),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  created_by      UUID REFERENCES users(id)
);
CREATE INDEX idx_marketing_messages_tenant_channel ON marketing_messages(tenant_id, channel) WHERE deleted_at IS NULL;
```

### 6. `marketing_message_variants`
```sql
CREATE TABLE marketing_message_variants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id      UUID NOT NULL REFERENCES marketing_messages(id) ON DELETE CASCADE,
  variant_label   VARCHAR(10) NOT NULL CHECK (variant_label IN ('A','B','C')),
  -- percentage: phần trăm traffic nhận variant này; tổng A+B+C = 100
  percentage      SMALLINT NOT NULL CHECK (percentage BETWEEN 1 AND 100),
  subject         VARCHAR(500),  -- override subject nếu khác bản gốc
  body_html       TEXT,
  body_text       TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (message_id, variant_label)
);
```

### 7. `marketing_sends`
```sql
CREATE TABLE marketing_sends (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id     UUID NOT NULL REFERENCES marketing_campaigns(id),
  flow_step_id    UUID REFERENCES marketing_flow_steps(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  message_id      UUID NOT NULL REFERENCES marketing_messages(id),
  variant_label   VARCHAR(10),  -- A/B/C hoặc NULL nếu không A/B test
  channel         VARCHAR(20) NOT NULL CHECK (channel IN ('email','sms','zalo')),
  -- recipient contact tại thời điểm gửi (snapshot — KH có thể đổi email sau)
  recipient_email VARCHAR(320),
  recipient_phone VARCHAR(20),
  recipient_zalo_id VARCHAR(100),
  scheduled_at    TIMESTAMPTZ NOT NULL,
  sent_at         TIMESTAMPTZ,
  -- delivery tracking
  delivered       BOOLEAN,
  delivered_at    TIMESTAMPTZ,
  -- engagement tracking (webhook từ gateway)
  opened          BOOLEAN NOT NULL DEFAULT FALSE,
  opened_at       TIMESTAMPTZ,
  clicked         BOOLEAN NOT NULL DEFAULT FALSE,
  clicked_at      TIMESTAMPTZ,
  click_url       TEXT,
  -- conversion: KH đặt hàng trong 7 ngày sau click
  converted       BOOLEAN NOT NULL DEFAULT FALSE,
  converted_at    TIMESTAMPTZ,
  converted_order_id UUID REFERENCES orders(id),
  -- gateway response
  gateway_message_id VARCHAR(200),  -- ID từ SendGrid/Esms/Zalo
  gateway_status  VARCHAR(50),
  error_message   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Idempotency: tránh gửi trùng
CREATE UNIQUE INDEX idx_marketing_sends_idempotent
  ON marketing_sends(campaign_id, customer_id, message_id, channel)
  WHERE sent_at IS NOT NULL;
-- Analytics queries
CREATE INDEX idx_marketing_sends_campaign ON marketing_sends(campaign_id);
CREATE INDEX idx_marketing_sends_customer ON marketing_sends(customer_id);
CREATE INDEX idx_marketing_sends_scheduled ON marketing_sends(scheduled_at) WHERE sent_at IS NULL;
```

### 8. `marketing_consents`
```sql
CREATE TABLE marketing_consents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  -- channel: email, sms, zalo — mỗi channel có consent riêng
  channel         VARCHAR(20) NOT NULL CHECK (channel IN ('email','sms','zalo')),
  opted_in        BOOLEAN NOT NULL DEFAULT FALSE,
  opted_in_at     TIMESTAMPTZ,
  opted_out_at    TIMESTAMPTZ,
  -- source: website_checkout, pos_register, import_csv, zalo_subscribe, manual_staff
  source          VARCHAR(100),
  -- ip_address: ghi lại IP khi KH click opt-in (chứng cứ NĐ 13/2023)
  ip_address      INET,
  -- consent_text: đoạn text KH đã đồng ý (snapshot tại thời điểm opt-in)
  consent_text    TEXT,
  -- lưu 2 năm theo NĐ 13/2023 — KHÔNG xoá, chỉ mark opted_out
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, customer_id, channel)
);
CREATE INDEX idx_marketing_consents_customer ON marketing_consents(customer_id);
CREATE INDEX idx_marketing_consents_tenant_channel ON marketing_consents(tenant_id, channel, opted_in);
-- Audit: KHÔNG xoá record consent, chỉ update opted_out_at
```

### 9. `marketing_unsubscribe_log`
```sql
CREATE TABLE marketing_unsubscribe_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID NOT NULL REFERENCES customers(id),
  channel         VARCHAR(20) NOT NULL CHECK (channel IN ('email','sms','zalo','all')),
  -- method: link_click (footer email), sms_stop (KH reply STOP), zalo_block,
  --         portal_self (KH tự vào portal), staff_manual, import_csv
  method          VARCHAR(50),
  -- token: unsubscribe token 1-click trong email (UUID signed JWT, 30 ngày hết hạn)
  token_used      VARCHAR(500),
  -- send_id: tin nhắn cụ thể KH unsubscribe từ đó
  send_id         UUID REFERENCES marketing_sends(id),
  reason          TEXT,  -- optional: KH nhập lý do trong survey
  ip_address      INET,
  unsubscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_unsubscribe_log_customer ON marketing_unsubscribe_log(customer_id);
CREATE INDEX idx_unsubscribe_log_tenant_at ON marketing_unsubscribe_log(tenant_id, unsubscribed_at DESC);
```

### 10. `marketing_template_library`
```sql
CREATE TABLE marketing_template_library (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID,  -- NULL = global template (built-in), có tenant_id = custom
  name            VARCHAR(200) NOT NULL,
  -- category: welcome, birthday, winback, cart_abandon, alumni, holiday, promo, announcement
  category        VARCHAR(50) NOT NULL,
  channel         VARCHAR(20) NOT NULL CHECK (channel IN ('email','sms','zalo')),
  subject         VARCHAR(500),
  body_html       TEXT,
  body_text       TEXT,
  template_vars   TEXT[] DEFAULT '{}',
  -- preview_url: ảnh preview của template
  preview_url     TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  usage_count     INTEGER NOT NULL DEFAULT 0,  -- counter để sort popular
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_template_library_category ON marketing_template_library(category, channel) WHERE is_active = TRUE;
```

---

## 12-15 REST Endpoint

### Segment Management
```
GET    /admin/marketing/segments
       → list segments với customer_count_cached, last_refreshed_at
       Query: ?tenant_id=&search=&is_dynamic=

POST   /admin/marketing/segments
       Body: { name, description, criteria, is_dynamic }
       → tạo segment; nếu is_dynamic=true → trigger refresh async

PUT    /admin/marketing/segments/:id
       Body: { name, description, criteria }

POST   /admin/marketing/segments/:id/refresh
       → trigger recompute customer_count_cached (async job n8n)
       → trả về { job_id, estimated_seconds }
```

### Flow Management
```
GET    /admin/marketing/flows
       → list flows với trigger_type, status, step_count

POST   /admin/marketing/flows
       Body: { name, trigger_type, trigger_config, steps[] }
       → tạo flow + steps (transaction)

POST   /admin/marketing/flows/:id/activate
       → validate flow có ít nhất 1 step, tất cả message tồn tại
       → tạo n8n workflow, lưu n8n_workflow_id
       → update status = 'active'
       → trả về { n8n_workflow_url }

POST   /admin/marketing/flows/:id/pause
       → gọi n8n API deactivate workflow
       → update status = 'paused'
```

### Campaign Management
```
POST   /admin/marketing/campaigns
       Body: { name, campaign_type, flow_id | blast_message_id,
               target_segment_id, start_at, ab_test_enabled, ... }
       → validate segment + message tồn tại
       → nếu blast: schedule n8n job tại start_at
       → trả về campaign với estimated_reach (customer_count từ segment)

POST   /admin/marketing/messages/test
       Body: { message_id, customer_id, channel }
       → gửi ngay 1 tin test (bypass quiet hours, bypass consent check)
       → ghi vào marketing_sends với campaign_id = NULL + note 'TEST'
       → trả về { gateway_message_id, sent_at }
```

### Analytics
```
GET    /admin/marketing/analytics/:campaignId
       → { total_sent, delivered, delivery_rate, opened, open_rate,
           clicked, click_rate, converted, conversion_rate,
           revenue_attributed, cost_per_conversion,
           by_channel: { email: {...}, sms: {...}, zalo: {...} },
           by_variant: { A: {...}, B: {...} }  // nếu A/B test
         }

GET    /admin/marketing/abtest/:campaignId/winner
       → { variants: [{label, send_count, open_rate, click_rate, conversion_rate}],
           winner: 'A' | 'B' | 'C' | null,
           confidence_pct: 95,
           recommended_action: 'declare_winner' | 'need_more_data' }

POST   /admin/marketing/abtest/:campaignId/winner
       Body: { winner_variant: 'A' }
       → update marketing_campaigns.ab_winner_variant
       → gửi remaining traffic 100% về variant winner
```

### Customer Consent (KH-facing)
```
POST   /customer/marketing/consents
       Auth: KH JWT token
       Body: { consents: [{ channel: 'email', opted_in: true },
                           { channel: 'sms', opted_in: false }] }
       → upsert marketing_consents
       → nếu opted_out: insert marketing_unsubscribe_log, method='portal_self'

POST   /customer/marketing/unsubscribe
       Query: ?token=<signed-jwt-token>
       → verify token (exp check, customer_id + channel embedded)
       → update marketing_consents.opted_out_at = NOW()
       → insert marketing_unsubscribe_log, method='link_click'
       → trả về HTML page "Bạn đã hủy đăng ký thành công"
       → KHÔNG yêu cầu đăng nhập (luật bắt buộc 1-click)
```

---

## Flow Examples

### Flow 1: Welcome Series (KH mới)
```
TRIGGER: event = "customer.registered" HOẶC "order.first_completed"

STEP 1 (immediate, wait=0h):
  action: send_email
  message: "Chào mừng bạn đến với Vua An Toàn / Wecha"
  template: welcome
  vars: { customer_name, tier, loyalty_points_intro }

STEP 2 (wait=24h):
  action: send_email (hoặc send_zalo nếu KH không mở email step 1)
  condition: opened(step1) = false → send_zalo; true → send_email
  message: "Hướng dẫn đặt hàng + cách tích điểm PA"

STEP 3 (wait=3 days):
  action: send_email
  message: "Giới thiệu chương trình loyalty — bạn đang ở tier [tier]"

STEP 4 (wait=7 days):
  action: condition
  config: { field: "order_count", operator: "=", value: 1 }
  next_step_true:  send promo 5% "đơn đầu tiên chỉ là khởi đầu"
  next_step_false: send "cảm ơn đơn thứ [N] của bạn"
```

### Flow 2: Birthday (extend từ widget hiện có)
```
TRIGGER: schedule = cron "0 8 * * *" (8h sáng hàng ngày)
SEGMENT: customers WHERE birthday_month = current_month AND birthday_day = current_day

STEP 1 (immediate, 8h sáng ngày sinh):
  action: send_zalo (ưu tiên Zalo nếu KH có opted_in)
  fallback: send_email
  message: "Sinh nhật vui vẻ! Dùng mã BIRTHDAY-TRA được giảm 5%"
  promo_code: BIRTHDAY-TRA (hết hạn sau 7 ngày)

STEP 2 (wait=3 days, nếu chưa dùng code):
  action: condition
  config: { field: "promo_usage.BIRTHDAY-TRA", operator: "=", value: 0 }
  next_step_true: send_sms "Nhắc nhở: mã BIRTHDAY-TRA còn [4] ngày"
  next_step_false: end flow (đã dùng rồi)

STEP 3 (wait=7 days, nếu vẫn chưa dùng):
  action: send_sms
  message: "Hôm nay là ngày cuối! Mã BIRTHDAY-TRA hết hạn lúc 23:59"

NOTE: Kiểm tra quiet hours trước mỗi SMS (7h-22h VN)
```

### Flow 3: Win-back (KH 30 ngày không mua)
```
TRIGGER: schedule = cron "0 9 * * *"
SEGMENT: {
  last_order_days: "> 30",
  lifetime_value_min: 5000000,
  opted_in_any_channel: true
}

STEP 1 (immediate):
  action: send_email
  subject: "Chúng tôi nhớ anh/chị [customer_name]"
  message: promo 10% + product recommendation (best sellers của tier PA)

STEP 2 (wait=5 days, nếu chưa mua):
  action: condition — check new_order_since_step1
  next_step_true: move_segment to "active" → end
  next_step_false: send_zalo
    message: survey "Lý do chưa quay lại? 3 lựa chọn quick reply"

STEP 3 (wait=10 days từ step 1, nếu chưa mua):
  action: send_sms (cuối cùng, ngắn gọn)
  message: "Ưu đãi cuối: 15% cho đơn tiếp theo. Hết hạn 48h."

STEP 4 (wait=15 days từ step 1):
  action: move_segment
  config: { segment: "dormant_60d", action: "add" }
  → ngừng drip tránh spam KH đã bỏ hẳn
```

### Flow 4: Cart Abandonment
```
TRIGGER: event = "cart.created"
CONDITION: sau 24h KHÔNG có event "order.completed" với cùng cart_id

STEP 1 (wait=1h sau cart created — KH có thể đang checkout):
  action: condition — check order completed
  next_step_true: end flow
  next_step_false: send_email
    message: "Giỏ hàng của bạn vẫn đang chờ — [item1, item2, ...]"
    CTA: link deeplink vào cart

STEP 2 (wait=24h):
  action: condition — check order completed
  next_step_true: end flow
  next_step_false: send_zalo
    message: "Thêm mã CART5 để giảm 5% — hết hạn sau 48h"

STEP 3 (wait=72h):
  action: condition — check order completed
  next_step_true: end flow
  next_step_false: move_segment "cart_abandoned_review"
    → gắn flag để sales team review manually (B2B giá trị lớn)
    → end flow tự động

NOTE ZNS limit: Zalo chỉ gửi được 1 tin ZNS/KH/24h. Nếu step 1 đã gửi Zalo,
step 2 phải dùng email hoặc SMS để không vi phạm policy.
```

### Flow 5: Alumni Nurturing (Passion Link)
```
TRIGGER: event = "course.completed" (từ LMS module)
CONDITION: customer.alumni_passion_link = TRUE

STEP 1 (wait=1 day):
  action: send_email
  message: "Chúc mừng tốt nghiệp! Chứng chỉ của bạn đính kèm"
  attachments: [{ cert_pdf_url }]

STEP 2 (wait=7 days):
  action: send_email
  message: "Bắt đầu mở quán — danh mục thiết bị + nguyên liệu Wecha"
  CTA: link /catalog?segment=alumni-starter

STEP 3 (wait=14 days):
  action: condition — check first_order_as_alumni
  next_step_true: end (đã mua rồi, không cần push)
  next_step_false: send_zalo
    message: "Đơn hàng đầu của quán: giảm 10% — mã ALUMNI10"

STEP 4 (wait=30 days, monthly):
  action: send_email (monthly newsletter)
  message: "Tips vận hành quán tháng [month] + recipe mới từ Wecha"
  → repeat monthly đến khi KH unsubscribe hoặc không còn là alumni
```

---

## Compliance VN

### NĐ 13/2023/NĐ-CP — Bảo vệ dữ liệu cá nhân
| Yêu cầu | Implementation |
|---------|----------------|
| Đồng ý trước khi xử lý | `marketing_consents.opted_in = TRUE` + timestamp + ip |
| Lưu bằng chứng đồng ý | `consent_text` snapshot tại thời điểm KH click |
| Quyền rút lại đồng ý | `/customer/marketing/unsubscribe?token=X` — 1 click, no login |
| Lưu log 2 năm | `marketing_consents` không hard-delete; `marketing_unsubscribe_log` |
| Thông báo mục đích | Consent text phải nêu rõ: "Nhận thông tin khuyến mãi qua [channel]" |

### NĐ 91/2020/NĐ-CP — Quảng cáo qua điện thoại
```typescript
// NestJS: QuietHoursGuard
// Áp dụng cho mọi scheduled send SMS/Zalo
const QUIET_START = 22; // 22:00
const QUIET_END = 7;    // 07:00

function isQuietHours(scheduledAt: Date): boolean {
  const vnTime = toZonedTime(scheduledAt, 'Asia/Ho_Chi_Minh');
  const hour = vnTime.getHours();
  return hour >= QUIET_START || hour < QUIET_END;
}

// Nếu isQuietHours → reschedule tới 8:00 sáng hôm sau
// Email KHÔNG áp dụng quiet hours (NĐ 91 chỉ quy định điện thoại/SMS)
```

### Luật Quảng cáo 2012 — Điều 18
- Mỗi email/SMS/Zalo BẮT BUỘC có footer: "Để ngừng nhận tin, click [link]" hoặc "Reply STOP"
- Template library enforce: nếu message không có `{{UNSUBSCRIBE_LINK}}` placeholder → block send
- SMS: KH reply "STOP" → webhook từ gateway → tự động cập nhật `marketing_consents`

### Zalo ZNS Policy
- Giới hạn 1 ZNS/KH/24h: `marketing_sends` query trước gửi
  ```sql
  SELECT COUNT(*) FROM marketing_sends
  WHERE customer_id = $1 AND channel = 'zalo'
    AND sent_at > NOW() - INTERVAL '24 hours';
  -- Nếu COUNT > 0 → skip Zalo, fallback SMS hoặc email
  ```
- ZNS template phải được Zalo duyệt trước (`zalo_template_id` trong `marketing_messages`)

---

## Alternatives Considered

### A. Mailchimp Standard ($20/tháng)
- Pro: setup nhanh, UI đẹp, analytics tốt
- Con: sync data ra ngoài (PII risk NĐ 13), không tích hợp loyalty/tier PA nội bộ, giá scale theo contact list (14.756 KH → tier ~$100-170/tháng), không hỗ trợ Zalo OA natively, không multi-tenant

### B. Klaviyo
- Pro: e-commerce native, segment mạnh, A/B test tốt
- Con: giá cao hơn ($60+/tháng), tập trung Shopify ecosystem, không có Zalo OA, PII leak risk cao hơn Mailchimp, integration phức tạp với ERP nội bộ

### C. MISA CRM tích hợp
- Pro: cùng hệ sinh thái MISA
- Con: MISA CRM giá doanh nghiệp (~5-10M/năm), không có marketing automation flow chuyên sâu, không phù hợp yêu cầu alumni LMS + Zalo OA workflow

### D. Build nội bộ (Quyết định chọn)
- Pro: full control, tích hợp trực tiếp loyalty + tier PA + LMS alumni, không sync PII ra ngoài, cost chỉ là nhân công 1 lần + gateway cost
- Con: effort 5-7 tuần; cần maintain; phụ thuộc vào uptime n8n + gateway

---

## Hệ quả

### Tích cực
- 14.756 KH được tiếp thị đúng thời điểm, đúng kênh, đúng nội dung
- Alumni Passion Link → supply order pipeline tự động (dự kiến +15-20% first-order rate)
- Win-back 30d → recovery ~5-10% KH dormant (benchmark industry 10-15% win-back rate)
- Compliance NĐ 13/2023 đầy đủ — không rủi ro xử phạt

### Tiêu cực / Rủi ro
- **Gateway cost**: SMS ~700-1500đ/tin × volume → cần budget approval Letri
  - 14.756 KH × 1 SMS/tháng × 1.000đ = ~14.7M/tháng nếu full blast
  - Thực tế opt-in rate ~60-70% → ~9-10M/tháng
- **Deliverability email**: cần warm-up domain/IP (tuần 1-2 chỉ gửi nhỏ)
- **n8n load**: nhiều flow parallel có thể tăng queue — monitor n8n Docker stats
  - NHẮC: TUYỆT ĐỐI KHÔNG restart n8n container (đang live Zalo+FB webhook)
- **Zalo ZNS approval**: template mới cần 1-3 ngày Zalo duyệt — plan trước

### Dependencies
- C11 N8N: triển khai workflow execution cho từng flow
- C2 Commerce: tích hợp email/SMS gateway (Letri chọn provider)
- Letri: approve template trước khi push prod (đặc biệt promo code % discount)
- ADR-0008 Loyalty: integrate tier PA vào segment criteria

---

## Tham khảo

- NĐ 13/2023/NĐ-CP ngày 17/4/2023 — Bảo vệ dữ liệu cá nhân
- NĐ 91/2020/NĐ-CP ngày 14/8/2020 — Chống tin nhắn rác
- Luật Quảng cáo 2012 số 16/2012/QH13 Điều 18, 19
- Zalo ZNS Developer Documentation (developer.zalo.me/zns)
- ADR-0008: Loyalty Point System
- ADR-0016: Franchise Manager Subsystem (tier PA-D liên quan)
- WIKI: `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`
