# WIREFRAME — Customer Service SLA Ticketing (5 channel)

**Module**: customer-lms/support-tickets
**Owner QA**: C14 Opus MAX
**Date**: 2026-05-05
**Audit gap**: #14 (HIGH)
**Effort Sonnet**: ~28h (3.5 ngày)

---

## 0. Bối cảnh

Wecha tiếp xúc KH qua **5 kênh**:
1. Hotline (NV nhập manual)
2. Email (IMAP poll)
3. Zalo OA (webhook)
4. Facebook fanpage Messenger (webhook)
5. Walk-in tại 5 chi nhánh (NV CN nhập manual)
6. (mở rộng) Web chat trên phache.com.vn / nguyenlieuantoan.com

Cần ticketing chuẩn: **nhận → assign → SLA timer → resolve → CSAT → escalate**.

KH gồm: B2C POS / B2B 5 KH NMVAT (PLHCM, PLHN, PLCT, PLDN, KH_AV) / KH online 2 web.

---

## 1. Migration — `0050_create_support_tickets.sql`

```sql
CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  ticket_code VARCHAR(50) UNIQUE NOT NULL,         -- SP-2026-00001
  customer_id UUID,
  customer_phone VARCHAR(20),
  customer_email VARCHAR(150),
  channel VARCHAR(20) NOT NULL,                    -- hotline|email|zalo|facebook|walk_in|web_chat
  channel_ref VARCHAR(255),                        -- ID conversation FB/Zalo/email msg-id
  category VARCHAR(50),                            -- product_complaint|order_issue|refund_request|consultation|praise
  subject VARCHAR(255) NOT NULL,
  description TEXT,
  branch_id UUID,
  priority VARCHAR(20) DEFAULT 'normal',           -- low|normal|high|urgent
  status VARCHAR(20) DEFAULT 'open',               -- open|assigned|in_progress|pending_customer|resolved|closed
  assigned_to UUID,
  assigned_at TIMESTAMPTZ,
  first_response_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  sla_response_due TIMESTAMPTZ,                    -- urgent 1h, high 2h, normal 4h, low 8h
  sla_resolution_due TIMESTAMPTZ,                  -- urgent 4h, high 8h, normal 24h, low 48h
  sla_breached_response BOOLEAN DEFAULT false,
  sla_breached_resolution BOOLEAN DEFAULT false,
  satisfaction_rating INT CHECK (satisfaction_rating BETWEEN 1 AND 5),
  satisfaction_comment TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  sender_type VARCHAR(20) NOT NULL,                -- customer|agent|system
  sender_id UUID,
  sender_name VARCHAR(150),
  message TEXT NOT NULL,
  attachments JSONB DEFAULT '[]'::jsonb,
  is_internal_note BOOLEAN DEFAULT false,          -- true = NV không show KH
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ticket_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  category_code VARCHAR(50) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  default_sla_response_hours INT DEFAULT 4,
  default_sla_resolution_hours INT DEFAULT 24,
  default_priority VARCHAR(20) DEFAULT 'normal',
  default_assignee_role VARCHAR(50),               -- 'support_agent'|'branch_manager'|'qc_team'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, category_code)
);

CREATE TABLE ticket_sla_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES support_tickets(id) ON DELETE CASCADE,
  event_type VARCHAR(50),                          -- response_breach|resolution_breach|escalated|reassigned
  event_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tickets_status ON support_tickets(status, priority, sla_response_due);
CREATE INDEX idx_tickets_assignee ON support_tickets(assigned_to, status);
CREATE INDEX idx_tickets_customer ON support_tickets(customer_id);
CREATE INDEX idx_tickets_branch ON support_tickets(branch_id, channel);
CREATE INDEX idx_tickets_channel_ref ON support_tickets(channel, channel_ref);
CREATE INDEX idx_messages_ticket ON ticket_messages(ticket_id, created_at);
```

**Seed `ticket_categories`** (Letri config sau):
- `PRODUCT_COMPLAINT` — KH khiếu nại SP — SLA 2h/8h — assignee `qc_team`
- `ORDER_ISSUE` — đơn POS/online sai — SLA 4h/24h — assignee `branch_manager`
- `REFUND_REQUEST` — hoàn tiền — SLA 4h/24h — assignee `branch_manager`
- `CONSULTATION` — tư vấn SP/khoá — SLA 8h/48h — assignee `support_agent`
- `PRAISE` — khen — SLA 24h/48h — assignee `support_agent`

---

## 2. BE module `apps/api/src/modules/customer-lms/support-tickets/`

### 2.1 File structure
```
support-tickets/
├── entities/
│   ├── support-ticket.entity.ts
│   ├── ticket-message.entity.ts
│   ├── ticket-category.entity.ts
│   └── ticket-sla-event.entity.ts
├── dto/
│   ├── create-ticket.dto.ts
│   ├── reply-ticket.dto.ts
│   ├── assign-ticket.dto.ts
│   ├── close-ticket.dto.ts
│   └── filter-tickets.dto.ts
├── services/
│   ├── tickets.service.ts          # CRUD + business
│   ├── sla.service.ts              # tính SLA, breach detect
│   ├── routing.service.ts          # auto-assign theo category
│   └── ticket-code.service.ts      # gen SP-YYYY-NNNNN
├── webhooks/
│   ├── zalo.webhook.controller.ts
│   ├── facebook.webhook.controller.ts
│   └── email.poller.service.ts     # cron IMAP poll
├── controllers/
│   ├── tickets.controller.ts       # 14 endpoint
│   ├── categories.controller.ts
│   └── dashboard.controller.ts     # KPI
├── crons/
│   ├── sla-breach-check.cron.ts    # mỗi 5 phút
│   └── weekly-sla-report.cron.ts   # T2 06:00
└── support-tickets.module.ts
```

### 2.2 14 Endpoint

| Method | Path | Mô tả |
|---|---|---|
| POST | `/support/tickets` | Tạo ticket (manual NV) |
| GET | `/support/tickets` | List + filter |
| GET | `/support/tickets/:id` | Detail + messages |
| PATCH | `/support/tickets/:id` | Update priority/category/branch |
| POST | `/support/tickets/:id/assign` | Assign agent |
| POST | `/support/tickets/:id/reply` | NV reply (gửi qua channel gốc) |
| POST | `/support/tickets/:id/note` | Internal note |
| POST | `/support/tickets/:id/status` | Đổi status |
| POST | `/support/tickets/:id/resolve` | Mark resolved + ask CSAT |
| POST | `/support/tickets/:id/close` | Close (sau 48h resolved auto) |
| POST | `/support/tickets/:id/rate` | KH chấm CSAT (public token link) |
| GET | `/support/dashboard/kpi` | KPI tổng |
| GET | `/support/dashboard/per-channel` | Chart per channel |
| GET | `/support/categories` | CRUD categories |

### 2.3 Webhook receivers

- **Zalo OA**: `POST /webhooks/zalo` — verify mac signature → upsert ticket theo `channel_ref=conversation_id` → append `ticket_messages`
- **Facebook**: `POST /webhooks/facebook` — verify hub signature → tương tự
- **Email**: cron mỗi 2 phút poll IMAP `support@wecha.vn` — parse Message-ID + In-Reply-To → match thread hoặc tạo ticket mới
- **Hotline**: form NV nhập manual (không webhook)
- **Walk-in**: form NV CN nhập manual

### 2.4 SLA service logic

```ts
// Tạo ticket → tính sla_response_due + sla_resolution_due
const cat = await getCategory(category);
ticket.sla_response_due = NOW + cat.default_sla_response_hours * 1h;
ticket.sla_resolution_due = NOW + cat.default_sla_resolution_hours * 1h;

// Cron mỗi 5 phút
SELECT * FROM support_tickets
WHERE status NOT IN ('resolved','closed')
  AND (
    (first_response_at IS NULL AND sla_response_due < NOW AND NOT sla_breached_response)
    OR (resolved_at IS NULL AND sla_resolution_due < NOW AND NOT sla_breached_resolution)
  );
// → set breach flag + insert ticket_sla_events + escalate priority + notify manager qua n8n
```

---

## 3. UI Wireframe

### 3.1 `/admin/support/tickets/page.tsx` (List)

```
┌─────────────────────────────────────────────────────────────────────┐
│ Customer Service · Tickets                       [+ Tạo ticket]     │
├─────────────────────────────────────────────────────────────────────┤
│ [Tất cả 142] [Chờ tôi 18] [Quá SLA 5 ⚠]] [Đã đóng]                │
│ Filter: Channel▼ Priority▼ Branch▼ Category▼ Assignee▼  [Search...] │
├─────────────────────────────────────────────────────────────────────┤
│ Code         KH         Subject          Ch  Pri  Status  SLA  Asg │
│ SP-26-00142  Anh Hùng   Trà sữa cháy... 📞 🔴U  in_prog  ⏰28m  Lan│ ← row đỏ
│ SP-26-00141  PLHCM      Hoàn tiền lô... ✉  🟠H  open    ⏰2h    -  │ ← row vàng
│ SP-26-00140  Chị Mai    Tư vấn khoá... 💬Z  ⚪N  resolved ✅      Tú│
│ SP-26-00139  Walk-in CT NL hỏng        🏪  🟠H  pending  ⏸      Bảo│
└─────────────────────────────────────────────────────────────────────┘
Color: row đỏ = quá SLA, vàng = <30m sắp quá, xanh = OK
Icon channel: 📞 hotline · ✉ email · 💬Z zalo · 💬F facebook · 🏪 walk-in · 🌐 web
```

### 3.2 `/admin/support/tickets/[id]/page.tsx` (Detail)

```
┌─────────────────────────────────────────────────────────────────────┐
│ ← SP-2026-00142 · KH: Anh Hùng (0901xxx) · 📞 Hotline             │
│ Status: [in_progress▼]  Priority: [🔴 Urgent▼]  SLA: ⏰ 28 phút   │
├──────────────┬───────────────────────────────────┬──────────────────┤
│ KH INFO      │ TIMELINE                          │ ACTION PANEL     │
│ Anh Hùng     │ ┌─KH─14:02────────────────────┐  │ [Assign▼]        │
│ 0901xxx      │ │ Trà sữa mua hôm qua bị cháy │  │ [Đổi priority▼]  │
│ B2C VIP      │ │ 📎 photo.jpg                │  │ [Đổi category▼]  │
│              │ └────────────────────────────┘  │ [Đổi branch▼]    │
│ History 4    │ ┌─NV Lan─14:15─────────────────┐ │ ──────────────   │
│ tickets:     │ │ Em xin lỗi, gửi NV qua KT   │ │ [✓ Mark resolved]│
│ • #138 ✅    │ └────────────────────────────┘  │ [📧 Send CSAT]   │
│ • #102 ✅    │ ┌─🔒 Internal note─14:20──────┐ │ ──────────────   │
│ • #87  ✅    │ │ QC kiểm tra lô T-2026-04-15 │ │ [⚠ Escalate]     │
│ • #45  ✅    │ └────────────────────────────┘  │ [Close]          │
│              │                                   │                  │
│ CSAT avg 4.5 │ [Reply to KH..............] [📎] │                  │
│              │ [💬 Internal note.........] [📤] │                  │
└──────────────┴───────────────────────────────────┴──────────────────┘
```

### 3.3 `/admin/support/dashboard/page.tsx` (KPI)

```
┌─────────────────────────────────────────────────────────────────────┐
│ Support Dashboard · 7 ngày qua                                      │
├─────────────────────────────────────────────────────────────────────┤
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐       │
│ │First resp  │ │Resolution  │ │SLA hit rate│ │CSAT avg    │       │
│ │  18 phút   │ │  3.2 giờ   │ │   92%      │ │  4.6 ⭐    │       │
│ └────────────┘ └────────────┘ └────────────┘ └────────────┘       │
│                                                                     │
│ [Bar: tickets/channel]    [Pie: tickets/category]                  │
│ Hotline ████████ 45                                                 │
│ Zalo    ██████ 32                                                   │
│ FB      █████ 28                                                    │
│ Email   ███ 18                                                      │
│ Walkin  ██ 12                                                       │
│                                                                     │
│ Top 5 NV resolve nhanh:  Lan(12,avg2h) Tú(10,avg2.5h) ...         │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.4 `/admin/support/categories/page.tsx`
- CRUD bảng `ticket_categories` — Letri config SLA + default assignee role.

---

## 4. Auto-routing

```ts
function routeTicket(ticket) {
  const cat = getCategory(ticket.category);
  if (!cat?.default_assignee_role) {
    return assignBranchManager(ticket.branch_id);
  }
  const candidates = getActiveUsersByRole(cat.default_assignee_role, ticket.branch_id);
  if (candidates.length === 0) return assignBranchManager(ticket.branch_id);
  // Round-robin theo workload (count open tickets)
  return candidates.sort((a,b) => a.openCount - b.openCount)[0];
}
```

SLA breach → escalate: priority +1 step + reassign branch_manager + push n8n notification (Zalo group quản lý).

---

## 5. Cron jobs

| Cron | Schedule | Action |
|---|---|---|
| `sla-breach-check` | mỗi 5 phút | scan tickets quá SLA → set breach + escalate + notify |
| `email-poller` | mỗi 2 phút | IMAP poll support@wecha.vn → tạo/append ticket |
| `auto-close-resolved` | daily 02:00 | tickets `resolved` > 48h → status `closed` |
| `weekly-sla-report` | T2 06:00 | email Letri SLA report tuần qua |

---

## 6. KH portal (PWA Phase 2 — defer)

- KH login OTP qua SĐT → xem list ticket của mình + reply + chấm CSAT
- Endpoint public: `GET /portal/tickets?phone=...&otp=...`
- KHÔNG cho xem internal_note

---

## 7. Security & RBAC

- `support_agent`: xem + reply ticket được assign
- `branch_manager`: xem all ticket branch mình + assign
- `support_admin`: xem all + config categories
- Mask `customer_phone`/`customer_email` cho role không phép (chỉ `branch_manager+`)
- Webhook Zalo/FB **PHẢI verify HMAC signature** trước khi insert (chống spoof)
- Rate limit webhook 100req/phút per IP

---

## 8. Risk & mitigation

| Risk | Mitigation |
|---|---|
| Webhook FB/Zalo dup message → tạo ticket trùng | Dedup theo `channel + channel_ref + message_id` |
| KH spam tạo ticket vô hạn | Rate limit per phone 5 ticket/giờ |
| NV reply nhầm internal note thành customer | UI 2 ô tách biệt + màu khác (🔒 vs 📤) + confirm dialog khi internal có từ "anh/chị" |
| SLA breach false positive (KH không trả lời) | Status `pending_customer` PAUSE SLA timer |
| Email parse Vietnamese encoding lỗi | dùng `mailparser` lib + UTF-8 force |

---

## 9. Task decomposition cho Sonnet (~28h)

- [ ] Sonnet (3h): Migration `0050_create_support_tickets.sql` + seed 5 categories
- [ ] Sonnet (4h): Entities + DTO + module skeleton
- [ ] Sonnet (5h): `tickets.service.ts` + `tickets.controller.ts` 14 endpoint
- [ ] Sonnet (3h): `sla.service.ts` + `routing.service.ts` + cron breach
- [ ] Sonnet (4h): Webhook Zalo + Facebook + HMAC verify + dedup
- [ ] Sonnet (2h): Email IMAP poller (mailparser)
- [ ] Sonnet (4h): UI list + detail page (NextJS App Router + KieuDang theme)
- [ ] Sonnet (2h): UI dashboard + categories CRUD
- [ ] Haiku (1h): Seed categories + test fixture

---

## 10. Cần CEO/Letri duyệt

1. **Cấu hình IMAP `support@wecha.vn`**: cần Letri tạo mailbox + cấp app password
2. **Zalo OA + FB Page token**: cần Letri cấp access_token + verify webhook URL public
3. **SLA mặc định**: 5 category trên có hợp lý? Hay điều chỉnh?
4. **Role mới `support_agent` + `support_admin`**: tạo trong RBAC?
5. **n8n alert channel**: dùng Zalo group nào để push escalate?

---

**End of wireframe**
