# ADR-0020: Customer Service + SLA Ticketing System

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ C11 N8N coordinate webhook + C9 UI Crystal Glass + Letri ACK SLA matrix)
> Reviewers: Opus CEO ERP, C14 QA, C11 N8N, C9 UX/UI, Letri

---

## Bối cảnh

**Vua An Toàn** vận hành 3 brand:
- **Passion Link** — đào tạo pha chế, B2C alumni (~alumni cần support khoá học / công thức)
- **Vua An Toàn (NMVAT)** — nguyên liệu B2B (5 KH lớn: PLHCM/PLHN/PLCT/PLDN/KH_AV + B2C web)
- **Wecha** — chuỗi quán nhượng quyền (franchisee cần support vận hành / POS / kỹ thuật)

**Quy mô KH:** 14.756 KH (B2C lẻ + B2B đại lý + Alumni Passion Link)

**Vấn đề hiện tại:**

Complaint + inquiry đang chảy qua 5 kênh riêng lẻ không kết nối:
- Zalo OA — nhân viên trả thủ công, không có SLA
- FB Messenger — Page riêng từng brand, không centralized
- Điện thoại — ghi giấy tay hoặc nhớ miệng, mất history
- Email — inbox chung, không assign owner
- Web — KH không có form gửi complaint chính thức

**Hậu quả:**
- Ticket rơi giữa cracks: KH complaint 2-3 lần, staff không biết
- Không đo được FRT (First Response Time) / Resolution Time
- Không có NPS/CSAT → không biết KH hài lòng mức nào
- Manager không có báo cáo để biết team support đang overwhelmed hay idle
- Escalation phụ thuộc vào nhớ miệng → manager bị surprise bởi KH leo thang

**Tại sao quyết định ngay:**

ERP đã có:
- Module `ai/chatbot` + `ai/chatbot-rag` (knowledge base nền)
- WF-38 FB Messenger webhook (N8N đã có)
- WF-40 Zalo OA AI phân tích (pattern reuse)
- RBAC multi-tenant hoàn chỉnh
- Customers table (14.756 records)

Thêm module ticket trên nền ERP là natural extension, không cần SaaS mới.

---

## Quyết định

**Xây dựng module Customer Service + SLA Ticketing tích hợp trong ERP**, với:

1. **8 bảng schema** quản lý toàn bộ vòng đời ticket từ tạo → đóng → survey
2. **12 endpoint REST** (customer portal + agent admin + dashboard)
3. **5 channel integration**: Zalo OA webhook / FB Messenger webhook / Email IMAP / Phone log / Web form
4. **SLA matrix 4 tầng** (P1 30 phút / P2 2h / P3 4h / P4 24h) với auto-escalation khi breach
5. **Knowledge base** bài viết + macro reply giảm AHT (Average Handle Time)
6. **NPS + CSAT survey** auto-send sau ticket close
7. **Dashboard** volume + FRT + resolution time + CSAT trend theo period

---

## Lý do

### Tại sao tích hợp ERP thay vì SaaS (Intercom / Freshdesk)?

| Tiêu chí | Build trong ERP | Intercom | Freshdesk |
|----------|----------------|----------|-----------|
| Chi phí tháng | ~0 (dev cost one-time) | $74-299/tháng/seat | $15-79/tháng/seat |
| 14 seat × 12 tháng | N/A | $12.7k-61k/năm | $2.6k-13.5k/năm |
| Link với ERP orders | Native FK | API sync phức tạp | Webhook + mapping |
| Link với customer loyalty | Native | API | Zapier/API |
| Multi-tenant isolation | Có sẵn | Plan riêng | Plan riêng |
| Tiếng Việt UI | 100% custom | Partial | Partial |
| NMVAT PII masking rule | Custom enforce | Không kiểm soát | Không kiểm soát |
| WF-38/WF-40 reuse | Native | Không | Không |
| Audit log 5 năm | Custom design | Export only | Export only |

**Kết luận**: Với 14 seat và mức complaint hiện tại, build trong ERP tiết kiệm 10-60M VND/năm và tích hợp sâu hơn.

### Tại sao SLA 4 tầng P1-P4?

Chuẩn ITIL v4 + benchmark F&B VN:
- P1 (service down): KH không bán được hàng → mỗi giờ delay = doanh thu mất trực tiếp → 30 phút / 4h
- P2 (bug nhiều KH): Ảnh hưởng batch KH → 2h / 24h
- P3 (complaint, feature): Cần trả lời nhưng không khẩn → 4h business hours / 3 ngày
- P4 (inquiry, hỏi giá): Có thể defer → 24h / 7 ngày

### Tại sao auto-detect priority từ keyword?

- Giảm nhân công phân loại thủ công (bottleneck khi ticket cao)
- Keyword "khẩn cấp", "không bán được", "lỗi POS", "hệ thống sập" → P1 tức thì
- Sai thì agent override — bảo vệ không miss P1

### Tại sao CSAT + NPS?

- CSAT (1-5 sao) sau mỗi ticket → đo quality từng interaction
- NPS (0-10) quarterly gửi qua Zalo ZNS → đo loyalty brand
- Dữ liệu này feed vào dashboard C9 và báo cáo CEO hàng tháng

---

## SLA Matrix

| Priority | Mô tả | First Response | Resolution | Escalate sau |
|----------|--------|---------------|------------|--------------|
| **P1 — Critical** | Service down, không bán được hàng, POS crash | **30 phút** | **4 giờ** | 20 phút chưa ack |
| **P2 — High** | Bug ảnh hưởng nhiều KH, lỗi thanh toán, mất data | **2 giờ** | **24 giờ** | 90 phút chưa ack |
| **P3 — Medium** | Complaint cá nhân, yêu cầu tính năng, trả hàng | **4 giờ** (business hours) | **3 ngày** | 3h chưa ack |
| **P4 — Low** | Hỏi thông tin, hỏi giá, góp ý | **24 giờ** | **7 ngày** | 24h chưa ack |

**Business hours:** 8:00-17:30 thứ 2-7, múi giờ Asia/Ho_Chi_Minh (UTC+7)

**Auto-detect P1 keyword list (seed data):**
```
khẩn cấp, không bán được, lỗi POS, hệ thống sập, mất tiền,
thanh toán lỗi, không đăng nhập được, data mất, lỗi nghiêm trọng,
urgent, critical, system down, cannot sell, payment failed
```

---

## Chi tiết thiết kế

### Auto-routing logic

```
Ticket tạo vào
  ↓
Parse subject + body → extract keywords
  ↓
  ├── keyword kỹ thuật (POS/lỗi/crash/API) → team=technical
  ├── keyword tài chính (hoàn tiền/sai giá/thanh toán) → team=accounting
  ├── keyword đơn hàng (giao hàng/thiếu hàng/sai SP) → team=sales
  └── default → team=support
  ↓
Detect priority từ keyword P1/P2
  ↓
Assign agent: round-robin trong team (hoặc chỉ định theo rule)
  ↓
Ghi ticket_assignments history
  ↓
SLA timer bắt đầu chạy
```

### SLA calculation

```typescript
// Business hours calculation (8:00-17:30 Mon-Sat UTC+7)
function calcSlaDeadline(
  startAt: Date,
  slaHours: number,
  priority: Priority
): Date {
  if (priority === 'P1' || priority === 'P2') {
    // P1/P2: tính 24/7 calendar hours (không skip đêm)
    return addHours(startAt, slaHours);
  }
  // P3/P4: tính business hours chỉ (8:00-17:30 Mon-Sat)
  return addBusinessHours(startAt, slaHours, BUSINESS_HOURS_VN);
}
```

### Channel integration flow

```
Zalo OA KH nhắn tin
  → ZNS webhook POST /webhook/zalo-ticket
  → Parse sender_id + message
  → Tìm customer theo phone (masked lưu internal)
  → Tạo ticket (channel=zalo, status=open)
  → Auto-reply "Chúng tôi đã nhận được yêu cầu, mã ticket #TK-YYYY-XXXX"
  → Gán agent theo routing rule

FB Messenger
  → WF-38 N8N (đã có) → POST /webhook/fb-ticket
  → Tương tự flow Zalo

Email IMAP (inbox support@...)
  → N8N fetch IMAP mỗi 5 phút → parse From/Subject/Body
  → POST /webhook/email-ticket
  → Thread by Message-ID header (reply chain)

Phone log
  → Agent POST /admin/tickets (manual form)
  → channel=phone, ghi caller_number (masked), link recording nếu có

Web form
  → KH POST /customer/tickets trực tiếp
  → require auth hoặc email verify token
```

---

## Schema thiết kế (8 bảng)

### 1. ticket_priorities

```sql
CREATE TABLE ticket_priorities (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code         VARCHAR(10) NOT NULL UNIQUE,
  -- 'P1' | 'P2' | 'P3' | 'P4'
  name         VARCHAR(100) NOT NULL,
  -- 'Critical' | 'High' | 'Medium' | 'Low'
  sla_response_hours  NUMERIC(5, 2) NOT NULL,
  -- P1=0.5, P2=2, P3=4, P4=24
  sla_resolution_hours NUMERIC(5, 2) NOT NULL,
  -- P1=4, P2=24, P3=72, P4=168
  use_business_hours  BOOLEAN NOT NULL DEFAULT FALSE,
  -- FALSE=24/7 calendar (P1/P2), TRUE=business hours (P3/P4)
  color_hex    VARCHAR(7),
  -- UI badge color: P1=#EF4444, P2=#F97316, P3=#EAB308, P4=#22C55E
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed data
INSERT INTO ticket_priorities (code, name, sla_response_hours, sla_resolution_hours, use_business_hours, color_hex, sort_order) VALUES
  ('P1', 'Critical',  0.5,  4,   FALSE, '#EF4444', 1),
  ('P2', 'High',      2,    24,  FALSE, '#F97316', 2),
  ('P3', 'Medium',    4,    72,  TRUE,  '#EAB308', 3),
  ('P4', 'Low',       24,   168, TRUE,  '#22C55E', 4);
```

### 2. ticket_categories

```sql
CREATE TABLE ticket_categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL,
  code        VARCHAR(50) NOT NULL,
  -- 'complaint' | 'inquiry' | 'refund' | 'technical' | 'billing'
  name        VARCHAR(200) NOT NULL,
  team        VARCHAR(50) NOT NULL,
  -- 'support' | 'sales' | 'technical' | 'accounting'
  default_priority_id UUID REFERENCES ticket_priorities(id),
  -- Default priority nếu không auto-detect được
  keywords    TEXT[],
  -- Keywords để auto-categorize: ARRAY['lỗi', 'crash', 'POS']
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, code)
);

CREATE INDEX idx_ticket_categories_tenant ON ticket_categories(tenant_id, is_active);

-- Seed data (per tenant)
-- ('complaint', 'Khiếu nại', 'support', P3)
-- ('inquiry',   'Hỏi thông tin', 'support', P4)
-- ('refund',    'Yêu cầu hoàn tiền', 'accounting', P2)
-- ('technical', 'Lỗi kỹ thuật', 'technical', P2)
-- ('billing',   'Hoá đơn / Thanh toán', 'accounting', P3)
```

### 3. tickets

```sql
CREATE TABLE tickets (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id              UUID NOT NULL,
  ticket_no              VARCHAR(30) NOT NULL,
  -- Format: TK-YYYY-XXXXXX (auto-increment per tenant per year)
  -- VD: TK-2026-000001
  customer_id            UUID REFERENCES customers(id),
  -- NULL cho phone log chưa map được KH
  customer_name          VARCHAR(300),
  -- Snapshot tên KH lúc tạo (tránh orphan nếu KH bị xoá)
  customer_email         VARCHAR(300),
  -- Masked SĐT nếu channel=phone/zalo (lưu ***890 hoặc encrypt)
  channel                VARCHAR(20) NOT NULL,
  -- 'zalo' | 'fb' | 'email' | 'phone' | 'web'
  channel_ref_id         VARCHAR(300),
  -- External ID: Zalo sender_id / FB psid / Email Message-ID / call recording URL
  subject                VARCHAR(500) NOT NULL,
  priority_id            UUID NOT NULL REFERENCES ticket_priorities(id),
  category_id            UUID REFERENCES ticket_categories(id),
  status                 VARCHAR(30) NOT NULL DEFAULT 'open',
  -- 'open' | 'in_progress' | 'pending_customer' | 'resolved' | 'closed' | 'cancelled'
  team                   VARCHAR(50) NOT NULL DEFAULT 'support',
  -- 'support' | 'sales' | 'technical' | 'accounting'
  assigned_to            UUID,
  -- agent user_id hiện tại
  sla_response_due_at    TIMESTAMPTZ,
  -- Deadline first response (tính từ lúc tạo + SLA hours)
  sla_resolution_due_at  TIMESTAMPTZ,
  -- Deadline resolve
  first_response_at      TIMESTAMPTZ,
  -- Lúc agent gửi message đầu tiên (tính FRT)
  resolved_at            TIMESTAMPTZ,
  closed_at              TIMESTAMPTZ,
  reopened_count         INTEGER NOT NULL DEFAULT 0,
  -- Đếm số lần KH reopen sau close
  csat_rating            SMALLINT,
  -- 1-5, NULL = chưa submit
  csat_comment           TEXT,
  csat_sent_at           TIMESTAMPTZ,
  -- Lúc gửi survey email/Zalo
  csat_submitted_at      TIMESTAMPTZ,
  tags                   TEXT[],
  -- Tự do tag: ARRAY['urgent', 'vip', 'franchise-ct']
  source_metadata        JSONB,
  -- Raw webhook payload (Zalo/FB) hoặc form data
  created_by             UUID,
  -- NULL = auto-created bởi webhook; UUID = agent tạo thủ công
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, ticket_no)
);

-- Index phục vụ inbox query + SLA breach check
CREATE INDEX idx_tickets_tenant_status ON tickets(tenant_id, status, team);
CREATE INDEX idx_tickets_tenant_assignee ON tickets(tenant_id, assigned_to, status);
CREATE INDEX idx_tickets_sla_response ON tickets(tenant_id, sla_response_due_at) WHERE first_response_at IS NULL;
CREATE INDEX idx_tickets_sla_resolution ON tickets(tenant_id, sla_resolution_due_at) WHERE resolved_at IS NULL;
CREATE INDEX idx_tickets_customer ON tickets(tenant_id, customer_id);
CREATE INDEX idx_tickets_channel ON tickets(tenant_id, channel, created_at DESC);
CREATE INDEX idx_tickets_created_at ON tickets(tenant_id, created_at DESC);
-- Dashboard period filter
CREATE INDEX idx_tickets_closed_at ON tickets(tenant_id, closed_at) WHERE closed_at IS NOT NULL;
```

### 4. ticket_messages

```sql
CREATE TABLE ticket_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id    UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  sender_type  VARCHAR(20) NOT NULL,
  -- 'customer' | 'agent' | 'system'
  sender_id    UUID,
  -- agent user_id (NULL nếu sender_type=customer hoặc system)
  message_text TEXT NOT NULL,
  html_body    TEXT,
  -- HTML email body nếu channel=email
  attachments  JSONB,
  -- [{ filename, url, size_bytes, mime_type }]
  -- NOTE: URL stored (not raw file), PII trong tên file phải mask
  channel_msg_id VARCHAR(300),
  -- Zalo message_id / FB mid / Email Message-ID — để dedup
  is_private   BOOLEAN NOT NULL DEFAULT FALSE,
  -- TRUE = internal note (chỉ agent thấy, không gửi cho KH)
  is_first_response BOOLEAN NOT NULL DEFAULT FALSE,
  -- Đánh dấu message đầu tiên của agent → dùng tính FRT
  macro_id     UUID,
  -- FK ticket_macros nếu dùng macro reply
  sent_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ticket_messages_ticket ON ticket_messages(ticket_id, sent_at);
CREATE INDEX idx_ticket_messages_dedup ON ticket_messages(channel_msg_id) WHERE channel_msg_id IS NOT NULL;
```

### 5. ticket_macros

```sql
CREATE TABLE ticket_macros (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL,
  name        VARCHAR(200) NOT NULL,
  -- VD: "Xác nhận đã nhận ticket", "Hướng dẫn reset POS", "Xin lỗi delay"
  subject     VARCHAR(500),
  -- Subject override khi apply (dùng cho email reply)
  body        TEXT NOT NULL,
  -- Template với placeholder: {{customer_name}}, {{ticket_no}}, {{agent_name}}
  team        VARCHAR(50),
  -- NULL = dùng chung, hoặc restrict theo team
  category_id UUID REFERENCES ticket_categories(id),
  tags        TEXT[],
  use_count   INTEGER NOT NULL DEFAULT 0,
  -- Counter để sort "popular macros"
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_by  UUID NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, name)
);

CREATE INDEX idx_ticket_macros_tenant ON ticket_macros(tenant_id, is_active, team);
```

### 6. ticket_kb_articles

```sql
CREATE TABLE ticket_kb_articles (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL,
  title         VARCHAR(500) NOT NULL,
  slug          VARCHAR(500) NOT NULL,
  -- URL-friendly, dùng cho customer portal
  body          TEXT NOT NULL,
  -- Markdown content
  category_code VARCHAR(50),
  -- Liên kết với ticket_categories.code
  tags          TEXT[],
  -- VD: ARRAY['POS', 'login', 'reset-password']
  helpful_count INTEGER NOT NULL DEFAULT 0,
  -- KH click "Bài này hữu ích" → increment
  not_helpful_count INTEGER NOT NULL DEFAULT 0,
  view_count    INTEGER NOT NULL DEFAULT 0,
  is_public     BOOLEAN NOT NULL DEFAULT TRUE,
  -- FALSE = internal only (agent reference)
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  author_id     UUID NOT NULL,
  published_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, slug)
);

CREATE INDEX idx_kb_articles_tenant ON ticket_kb_articles(tenant_id, is_active, is_public);
CREATE INDEX idx_kb_articles_tags ON ticket_kb_articles USING GIN(tags);
-- Full-text search VN
CREATE INDEX idx_kb_articles_fts ON ticket_kb_articles
  USING GIN(to_tsvector('simple', title || ' ' || body));
```

### 7. ticket_assignments

```sql
CREATE TABLE ticket_assignments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id    UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  agent_id     UUID NOT NULL,
  -- User nhận ticket
  assigned_by  UUID,
  -- User giao (NULL = auto-routing)
  assigned_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unassigned_at TIMESTAMPTZ,
  -- NULL = đang active, set khi re-assign
  reason       VARCHAR(200),
  -- 'auto_routing' | 'manual' | 'escalation' | 'rebalance' | 'out_of_office'
  notes        TEXT,
  -- Ghi chú tự do khi re-assign
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ticket_assignments_ticket ON ticket_assignments(ticket_id, assigned_at DESC);
CREATE INDEX idx_ticket_assignments_agent ON ticket_assignments(agent_id, unassigned_at) WHERE unassigned_at IS NULL;
```

### 8. ticket_escalations

```sql
CREATE TABLE ticket_escalations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id       UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  tenant_id       UUID NOT NULL,
  escalated_to    UUID NOT NULL,
  -- manager user_id nhận escalation
  escalated_by    UUID,
  -- NULL = auto (system) | UUID = agent/admin thủ công
  reason          VARCHAR(50) NOT NULL,
  -- 'sla_response_breach' | 'sla_resolution_breach' | 'manual' | 'reopen_3x'
  reason_detail   TEXT,
  -- Chi tiết: "SLA response breach by 45 minutes" / "Agent note: KH yêu cầu gặp manager"
  sla_breach_minutes INTEGER,
  -- Số phút quá SLA khi trigger (NULL nếu manual)
  acknowledged_at  TIMESTAMPTZ,
  -- Manager đã xác nhận nhận escalation
  resolved_at      TIMESTAMPTZ,
  -- Escalation được đóng lại (ticket resolved)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ticket_escalations_ticket ON ticket_escalations(ticket_id);
CREATE INDEX idx_ticket_escalations_tenant_open ON ticket_escalations(tenant_id, resolved_at) WHERE resolved_at IS NULL;
CREATE INDEX idx_ticket_escalations_manager ON ticket_escalations(escalated_to, resolved_at) WHERE resolved_at IS NULL;
```

---

## 12 Endpoint REST

**Phân quyền:**
- `POST /customer/tickets`, `POST /customer/tickets/:id/csat` — KH (auth token hoặc email verify)
- `/webhook/*` — secret webhook token (không auth thường)
- Còn lại — RBAC: `SUPPORT_AGENT`, `SUPPORT_MANAGER`, `ADMIN`

---

### Customer portal

```
POST /customer/tickets
  Body: {
    subject: string,             -- Tiêu đề ticket
    message: string,             -- Nội dung chi tiết
    category_code?: string,      -- 'complaint' | 'inquiry' | 'technical' | ...
    attachments?: [{ url, filename }]
  }
  Auth: customer JWT hoặc email+OTP verify
  Logic:
    → Auto-detect priority từ subject+message keyword
    → Auto-detect category từ keyword
    → Auto-generate ticket_no: TK-{YYYY}-{seq padded 6}
    → Calc sla_response_due_at + sla_resolution_due_at
    → Auto-route team + assign agent (round-robin)
    → Ghi ticket_messages (sender_type=customer, message đầu tiên)
    → Ghi ticket_assignments
    → Send confirmation: Zalo ZNS hoặc email "Ticket #TK-2026-000001 đã được tạo"
  Response: { ticket_no, status, sla_response_due_at, assigned_team }

POST /customer/tickets/:id/csat
  Body: { rating: 1..5, comment?: string }
  Auth: customer JWT + validate ticket belongs to customer
  Constraint: chỉ submit được khi ticket.status = 'closed' và csat_sent_at IS NOT NULL
  Logic:
    → UPDATE tickets SET csat_rating, csat_comment, csat_submitted_at
    → Ghi audit log
  Response: { success: true }
```

### Webhook endpoints (N8N → NestJS)

```
POST /webhook/zalo-ticket
  Header: X-Webhook-Secret: <secret>
  Body: ZNS payload (sender_id, message, timestamp)
  Logic:
    → Lookup customer by sender_id (Zalo UID map)
    → Nếu sender_id đã có ticket OPEN → append message vào ticket đó (không tạo mới)
    → Nếu không → tạo ticket mới (channel=zalo, channel_ref_id=sender_id)
    → Auto-reply ZNS: "Ticket #{ticket_no} đã được ghi nhận"

POST /webhook/fb-ticket
  Header: X-Webhook-Secret: <secret>
  Body: FB Messenger payload (PSID, message, timestamp)
  Logic: tương tự Zalo, channel=fb, dùng psid làm channel_ref_id

POST /webhook/email-ticket
  Header: X-Webhook-Secret: <secret>
  Body: parsed email (from, subject, body_text, message_id, in_reply_to)
  Logic:
    → Check in_reply_to: nếu trùng channel_msg_id đã có → append message (reply chain)
    → Nếu không → tạo ticket mới (channel=email)
    → Ghi channel_msg_id để dedup
```

### Agent admin

```
POST /admin/tickets
  Body: {
    customer_id?: UUID,
    customer_name?: string,    -- Nếu không có customer_id
    channel: 'phone',
    subject: string,
    message: string,
    priority_id?: UUID,        -- Override auto-detect
    category_id?: UUID,
    caller_number?: string,    -- Sẽ masked trước khi lưu: ***890
    recording_url?: string
  }
  Logic: tạo ticket + message đầu (sender_type=agent), tính SLA, assign cho chính agent đang tạo
  Response: { ticket_no, id }

GET /admin/tickets/inbox?team=support&status=open&assignee=me&page=1&limit=20
  Filter params:
    team: 'support' | 'sales' | 'technical' | 'accounting' | all
    status: 'open' | 'in_progress' | 'pending_customer' | 'resolved' | all
    priority: 'P1' | 'P2' | 'P3' | 'P4' | all
    assignee: 'me' | UUID | 'unassigned'
    channel: 'zalo' | 'fb' | 'email' | 'phone' | 'web' | all
    search: full-text (subject + customer_name)
  Response: {
    items: [{ ticket_no, subject, customer_name, channel, priority, status, assigned_to,
              sla_response_due_at, sla_resolution_due_at, first_response_at,
              sla_response_breached: boolean, sla_resolution_breached: boolean,
              last_message_at, messages_count }],
    total, page, limit
  }

POST /admin/tickets/:id/assign
  Body: { agent_id: UUID, reason?: string, notes?: string }
  Logic:
    → Close current assignment (unassigned_at = now)
    → Create new ticket_assignments row
    → UPDATE tickets.assigned_to
    → Ghi system message "Ticket được chuyển cho [Agent Name]"
    → Notify agent mới (in-app + Zalo ZNS nếu có)

POST /admin/tickets/:id/messages
  Body: {
    message_text: string,
    html_body?: string,
    is_private?: boolean,       -- Internal note không gửi KH
    attachments?: [{ url, filename, size_bytes, mime_type }]
  }
  Logic:
    → Ghi ticket_messages (sender_type=agent)
    → NẾU is_first_response == FALSE và tickets.first_response_at IS NULL:
         → SET is_first_response=TRUE, UPDATE tickets.first_response_at = NOW()
    → NẾU NOT is_private: gửi reply cho KH qua channel gốc (Zalo/FB/Email)
    → UPDATE tickets.status = 'in_progress' nếu đang 'open'
    → UPDATE tickets.updated_at

POST /admin/tickets/:id/macros/:macroId/apply
  Logic:
    → Load macro, render placeholders: {{customer_name}}, {{ticket_no}}, {{agent_name}}
    → Tạo ticket_messages với body từ macro (is_private=false)
    → INCREMENT ticket_macros.use_count
    → Gửi reply cho KH
  Response: { rendered_body, message_id }

POST /admin/tickets/:id/escalate
  Body: {
    escalated_to: UUID,   -- manager user_id
    reason: 'manual',
    reason_detail?: string
  }
  Logic:
    → Tạo ticket_escalations row
    → Notify manager: in-app + Zalo ZNS "Ticket {ticket_no} được escalate: {reason_detail}"
    → Ghi system message vào ticket
  Response: { escalation_id }

POST /admin/tickets/:id/close
  Body: { resolution_note?: string }
  Logic:
    → UPDATE tickets SET status='closed', closed_at=NOW(), resolved_at=NOW() (nếu chưa set)
    → Ghi system message "Ticket đã đóng: {resolution_note}"
    → Send CSAT survey cho KH:
         Zalo: ZNS template "Đánh giá dịch vụ hỗ trợ (1-5 sao)"
         Email: HTML email với link CSAT
    → UPDATE tickets.csat_sent_at = NOW()
    → Close escalation nếu còn open (ticket_escalations.resolved_at = NOW())
  Response: { closed_at, csat_sent }
```

### SLA monitoring + reporting

```
GET /admin/tickets/sla-breach
  Query: team?, priority?, period?
  Logic: SELECT tickets WHERE sla_response_due_at < NOW() AND first_response_at IS NULL
                          OR sla_resolution_due_at < NOW() AND resolved_at IS NULL
  Response: {
    response_breached: [{ ticket_no, priority, channel, customer_name, breach_minutes, assigned_to }],
    resolution_breached: [...],
    total_breached
  }

GET /admin/tickets/dashboard?period=2026-05&team=all
  Logic: Aggregate từ tickets WHERE tenant_id + closed_at trong period (hoặc created_at)
  Response: {
    volume: { total, by_channel, by_priority, by_team, by_status },
    frt: {
      p50_minutes, p90_minutes, p95_minutes,
      -- Phân vị 50/90/95 của first_response_at - created_at
      met_sla_pct,            -- % ticket đáp ứng SLA response
      by_priority: { P1, P2, P3, P4 }
    },
    resolution_time: {
      p50_hours, p90_hours,
      met_sla_pct,
      by_priority: { P1, P2, P3, P4 }
    },
    csat: {
      avg_rating,             -- AVG(csat_rating)
      response_rate_pct,      -- % ticket closed có csat_submitted
      distribution: { "1": n, "2": n, "3": n, "4": n, "5": n }
    },
    escalations: { total, auto_sla, manual },
    top_categories: [{ code, name, count }],
    agents: [{ agent_id, agent_name, assigned, resolved, avg_frt_minutes, avg_csat }]
  }
```

---

## Workflow SLA Auto-Escalation

Cron job chạy mỗi **5 phút** (N8N Scheduled Trigger hoặc NestJS Bull Queue):

```typescript
// SlaMonitorService.checkAndEscalate()
async function checkSlaBreaches(): Promise<void> {
  const now = new Date();

  // 1. Response SLA breach: chưa có first_response + deadline đã qua
  const responseBreaches = await db.query(`
    SELECT t.*, tp.code AS priority_code, tp.sla_response_hours
    FROM tickets t
    JOIN ticket_priorities tp ON tp.id = t.priority_id
    WHERE t.tenant_id = $1
      AND t.first_response_at IS NULL
      AND t.status NOT IN ('closed', 'cancelled')
      AND t.sla_response_due_at < NOW()
      AND NOT EXISTS (
        SELECT 1 FROM ticket_escalations te
        WHERE te.ticket_id = t.id AND te.reason = 'sla_response_breach' AND te.resolved_at IS NULL
      )
  `);

  for (const ticket of responseBreaches) {
    await createEscalation(ticket.id, {
      escalated_to: await getManagerForTeam(ticket.team, ticket.tenant_id),
      reason: 'sla_response_breach',
      reason_detail: `First response SLA breached by ${diffMinutes(now, ticket.sla_response_due_at)} minutes`,
      sla_breach_minutes: diffMinutes(now, ticket.sla_response_due_at),
    });
    await notifyManager(ticket);
    await appendSystemMessage(ticket.id, `[AUTO] SLA response đã quá hạn. Escalated đến manager.`);
  }

  // 2. Resolution SLA breach: chưa resolve + deadline đã qua
  // ... tương tự, reason='sla_resolution_breach'

  // 3. Reopen 3x: ticket bị reopen quá 3 lần → auto escalate
  const reopenBreaches = await db.query(`
    SELECT * FROM tickets WHERE reopened_count >= 3
    AND status = 'open' AND tenant_id = $1
    AND NOT EXISTS (
      SELECT 1 FROM ticket_escalations WHERE ticket_id = id AND reason = 'reopen_3x' AND resolved_at IS NULL
    )
  `);
  // ...
}
```

---

## Hệ quả

### Tích cực

- Centralized inbox: 5 channel → 1 giao diện, zero ticket lost
- SLA tracking với số liệu thực (FRT p50/p90/p95) — manager có data để manage team
- CSAT trend dài hạn → KPI đo quality của support team
- Knowledge base + macro → giảm AHT ước tính 30-40%
- Escalation tự động → manager không bị surprise
- Compliance: audit log đầy đủ ai trả lời gì, lúc mấy giờ

### Tiêu cực / rủi ro

- **Webhook latency Zalo/FB**: Nếu N8N chậm > 30 giây, UX KH bị delay. Cần SLA N8N worker riêng cho ticket webhook.
- **IMAP polling 5 phút**: Email không real-time. P1 qua email có thể bị delay 5 phút → khuyến nghị dùng Zalo/phone cho khẩn.
- **Dedup webhook**: Zalo/FB retry webhook nếu nhận 200 chậm → cần idempotency check bằng channel_msg_id.
- **PII masking**: SĐT KH qua phone log phải mask trước khi lưu DB (***890). Cần validate ở service layer.
- **Thread matching**: Email reply chain có thể sai if Message-ID header bị strip bởi email client. Fallback: match by Subject + From.

### Phụ thuộc

- **C11 N8N**: Cần tạo WF-xx Zalo ticket webhook + WF-xx Email IMAP fetch. Coordinate với WF-38 FB (đã có).
- **C9 UX/UI**: Agent inbox UI (Crystal Glass, matcha green) + KH portal ticket form + CSAT widget
- **Letri**: Xác nhận SLA matrix + team routing rule + danh sách manager nhận escalation
- **Wave 3 RLS**: Thêm tenant_id policy cho 8 bảng ticket_*
- **customers table**: Cần `zalo_uid` + `fb_psid` column để map webhook sender → KH (nếu chưa có)

---

## Alternatives đã xem xét

### Alt A: Intercom ($74-299/seat/tháng)

Pros: mature product, omnichannel sẵn, AI reply. Cons: 14 seat × $150 = $2,100/tháng = 52.5M VND/năm. PII dữ liệu KH ra nước ngoài. Không link ERP natively. **Bác bỏ vì cost + data sovereignty.**

### Alt B: Freshdesk ($15-79/seat/tháng)

Pros: Affordable hơn, Zalo plugin 3rd party. Cons: 14 seat × $50 = $700/tháng = 17.5M VND/năm. Plugin Zalo chất lượng không đảm bảo. Không tích hợp loyalty/orders ERP. **Bác bỏ vì cost + integration gap.**

### Alt C: Zalo OA CRM built-in

Pros: Free với Zalo OA. Cons: chỉ handle Zalo, không có FB/Email/Phone. Không có SLA/escalation. Không link KH ERP. **Bác bỏ vì chỉ cover 1/5 channel.**

### Alt D: Google Sheets ticket log

Pros: Letri biết dùng. Cons: Không có SLA tự động, không escalation, không CSAT, manual hoàn toàn, không audit trail. **Bác bỏ vì không scale.**

---

## Security & PII

Theo memory rule feedback_security (project_endpoint_security_admin_device):

1. **SĐT KH (phone channel)**: Lưu dạng masked `***890` trong `tickets.customer_email`. Raw number lưu encrypted trong separate column `customer_phone_enc` (AES-256, key trong env).
2. **Zalo UID / FB PSID**: Không phải PII nhạy cảm, lưu plain trong `channel_ref_id`. Nhưng không expose trong public API.
3. **Ticket messages**: Không log raw SMS/Zalo text vào server log (chỉ DB). Log chỉ ghi ticket_id + action.
4. **CSAT response**: Không include trong public export. Admin-only.
5. **Webhook payload**: Không lưu raw payload `source_metadata` nếu chứa PII. Strip SĐT trước khi lưu JSONB.

---

## Tham khảo

1. **ITIL v4 Service Desk** — SLA framework + escalation best practices
2. **WF-38 FB Messenger** (N8N workflow đã có) — pattern reuse cho ticket creation
3. **WF-40 Zalo OA AI phân tích** (N8N workflow đã có) — pattern reuse keyword detection
4. **ai/chatbot-rag module** (ERP đã có) — KB articles có thể feed vào RAG để auto-suggest
5. **Freshdesk SLA documentation** — benchmark SLA hours cho F&B Vietnam
6. **Zalo OA API docs** — ZNS (Zalo Notification Service) webhook format
7. **RFC 5321** — Email Message-ID header standard (dùng cho reply thread matching)

---

## Status

| Hạng mục | Trạng thái |
|----------|-----------|
| ADR viết | Done |
| Schema SQL 8 bảng | Done (thiết kế) |
| API endpoint design 12 endpoints | Done |
| SLA matrix | Done (cần Letri ACK) |
| Auto-detect keyword list | Done (seed data, cần expand) |
| Migration SQL viết | TODO — Migration 0159-0166 |
| NestJS service code | TODO — C1 backend + C11 N8N |
| Webhook Zalo/FB/Email | TODO — C11 N8N |
| Agent inbox UI | TODO — C9 UX/UI Crystal Glass |
| CSAT survey template | TODO — C9 + C11 (Zalo ZNS template) |
| Knowledge base editor UI | TODO — C9 |
| Test 8 case | TODO — C14 QA |
| customers.zalo_uid / fb_psid migration | TODO — check nếu đã có |
| Letri xác nhận SLA matrix + escalation manager list | PENDING |
