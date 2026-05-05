# BRIEF: Customer Service + SLA Ticketing System Implementation

> ADR: ADR-0020
> Created: 2026-05-04
> Author: Worker Sonnet 4.6
> Target: C1 Backend + C9 UX/UI + C11 N8N + C14 QA
> Effort estimate: 4-5 tuần
> Migration range: 0159-0166 (8 bảng)

---

## Tóm tắt scope

Xây module centralized ticketing từ 5 channel (Zalo OA / FB Messenger / Email / Phone / Web form) với SLA tracking P1-P4, auto-routing, escalation tự động, knowledge base + macro reply, CSAT/NPS survey sau close ticket, và dashboard báo cáo.

---

## Migration plan (0159-0166)

| Migration | Bảng | Ghi chú |
|-----------|------|---------|
| 0159 | `ticket_priorities` | Seed data P1-P4 luôn trong migration |
| 0160 | `ticket_categories` | Không seed (per tenant) |
| 0161 | `tickets` | Table lớn nhất, nhiều index |
| 0162 | `ticket_messages` | ON DELETE CASCADE từ tickets |
| 0163 | `ticket_macros` | |
| 0164 | `ticket_kb_articles` | Có GIN index full-text tiếng Việt |
| 0165 | `ticket_assignments` | |
| 0166 | `ticket_escalations` | |

**Lưu ý migration 0161 (tickets):**
- Cần check `customers` table đã có `zalo_uid` + `fb_psid` column chưa. Nếu chưa → thêm migration riêng trước 0161.
- Index `idx_tickets_sla_response` dùng partial index WHERE `first_response_at IS NULL` — kiểm tra Drizzle hỗ trợ partial index syntax.

---

## Effort breakdown theo tuần

### Tuần 1 — Foundation (C1 + C14)

**C1 Backend:**
- [ ] Migration 0159-0166: tạo 8 bảng + seed ticket_priorities
- [ ] `TicketModule` NestJS: DTOs + entities Drizzle
- [ ] `TicketService.createTicket()`: core logic tạo ticket + calc SLA deadline
- [ ] `TicketService.appendMessage()`: ghi message + set first_response_at
- [ ] `SlaService.calcDeadline()`: business hours calculator (UTC+7, Mon-Sat 8:00-17:30)
- [ ] Keyword detector: `PriorityDetectorService.detect(subject, body)` → P1-P4
- [ ] Auto-routing: `RoutingService.assignTeamAndAgent(category, keywords)` → round-robin

**C14 QA:**
- [ ] Viết test case 8 scenarios (xem dưới)
- [ ] Setup test DB với seed data

### Tuần 2 — API layer (C1 + C11)

**C1 Backend:**
- [ ] 12 endpoint REST (xem ADR-0020)
- [ ] `POST /customer/tickets` + `POST /customer/tickets/:id/csat`
- [ ] `POST /admin/tickets` + `GET /admin/tickets/inbox` (filter + pagination)
- [ ] `POST /admin/tickets/:id/assign` + `/messages` + `/macros/:id/apply`
- [ ] `POST /admin/tickets/:id/escalate` + `/close`
- [ ] `GET /admin/tickets/sla-breach` + `/dashboard`
- [ ] Webhook endpoints: `/webhook/zalo-ticket` + `/webhook/fb-ticket` + `/webhook/email-ticket`

**C11 N8N:**
- [ ] WF-xx: Zalo OA webhook → POST /webhook/zalo-ticket (dùng pattern WF-40 Zalo AI)
- [ ] WF-xx: Email IMAP fetch (cron 5 phút) → POST /webhook/email-ticket
- [ ] WF-38 FB Messenger update (đã có) → POST /webhook/fb-ticket (thêm route)
- [ ] WF-xx: SLA breach cron (5 phút) → GET /admin/tickets/sla-breach → notify manager

### Tuần 3 — Agent UI (C9)

**C9 UX/UI:**

Theo chuẩn Crystal Glass (matcha green #4CAF50 + nâu #8B5E3C + tea gold #D4A373):

- [ ] **Agent Inbox page** `/admin/customer-service/inbox`:
  - Left sidebar: filter team/status/priority/channel
  - Center: ticket list với SLA countdown badge (đỏ nếu sắp breach)
  - Header: unread count + escalation alert badge
- [ ] **Ticket detail page** `/admin/customer-service/tickets/:id`:
  - Timeline messages (KH vs agent vs system, color-coded)
  - Internal note toggle
  - Quick action: Assign / Escalate / Close
  - Macro selector sidebar (search + popular)
  - SLA status bar (green/yellow/red)
- [ ] **Knowledge base editor** `/admin/customer-service/kb`:
  - Markdown editor + preview
  - Tag input
  - Article list + search
- [ ] **Dashboard page** `/admin/customer-service/dashboard`:
  - Volume chart (line by day/week)
  - FRT p50/p90 trend
  - CSAT avg + distribution bar
  - Escalation count
  - Agent leaderboard (tickets resolved + avg CSAT)
- [ ] **Customer portal** (trên phache.com.vn hoặc ERP KH module):
  - Form tạo ticket đơn giản (subject + message + category)
  - Xem danh sách ticket của mình + status
  - CSAT submit form

### Tuần 4 — CSAT + escalation + KB integration (C1 + C11 + C9)

**C1 Backend:**
- [ ] `SlaMonitorService.checkAndEscalate()` — cron logic (xem ADR)
- [ ] CSAT survey send: ZNS template Zalo + email HTML
- [ ] `MacroService.render()` — Handlebars/mustache render placeholders
- [ ] KB articles full-text search endpoint

**C11 N8N:**
- [ ] WF-xx: CSAT survey send automation (trigger: ticket.status = 'closed')
- [ ] WF-xx: SLA breach notification gửi manager (Zalo ZNS)
- [ ] WF-xx: NPS quarterly survey (Zalo ZNS broadcast danh sách KH)

**C9 UX/UI:**
- [ ] CSAT submit page (KH truy cập qua link trong survey)
- [ ] KB article public page (customer portal)

### Tuần 5 — Testing + polish

**C14 QA:**
- [ ] Run 8 test case
- [ ] Performance test inbox query với 10.000 tickets
- [ ] Security: test webhook secret validation, PII mask SĐT

**C1 Backend:**
- [ ] Fix bugs từ QA
- [ ] Index tuning nếu inbox query chậm
- [ ] Drizzle migration verify trên staging

---

## 8 Test case QA

| # | Scenario | Expected |
|---|----------|----------|
| TC-01 | KH gửi tin Zalo "Máy POS không bật được khẩn cấp" | Ticket tạo P1, team=technical, SLA response 30 phút, auto-reply Zalo |
| TC-02 | KH submit web form ticket category=refund | Ticket P3, team=accounting, SLA 4h business hours |
| TC-03 | Agent reply ticket → first_response_at set | FRT tính đúng, SLA response met |
| TC-04 | Ticket P2 — 100 phút chưa có first_response | Auto escalate đến manager, system message trong ticket |
| TC-05 | Email reply chain (In-Reply-To match) | Message append vào ticket cũ, không tạo ticket mới |
| TC-06 | Agent close ticket → KH nhận CSAT survey | csat_sent_at set, KH submit 4 sao, csat_rating lưu đúng |
| TC-07 | GET /admin/tickets/dashboard?period=2026-05 | FRT p50/p90, CSAT avg, volume by channel đúng |
| TC-08 | GET /admin/tickets/sla-breach | Chỉ return ticket quá SLA chưa escalate, không return ticket đã escalate |

---

## Coordinate checklist

**C1 Backend cần từ Letri trước Tuần 1:**
- [ ] Xác nhận SLA matrix (30m/4h / 2h/24h / 4h/3 ngày / 24h/7 ngày) — OK hay điều chỉnh?
- [ ] Danh sách manager nhận escalation theo team (support/sales/technical/accounting)
- [ ] Email inbox dedicated cho ticket (support@... hoặc cs@...)
- [ ] Zalo OA webhook đã setup hay C11 N8N cần tạo mới?

**C11 N8N cần từ C1 trước Tuần 2:**
- [ ] Webhook endpoint URL + secret header name
- [ ] ZNS template ID cho: ticket confirmation + CSAT survey + escalation notify

**C9 UX/UI cần từ C1 trước Tuần 3:**
- [ ] API response schema (inbox list + ticket detail)
- [ ] Dashboard aggregate schema

**C14 QA cần từ C1 trước Tuần 4:**
- [ ] Staging DB với seed data (ticket_priorities + ticket_categories per tenant)
- [ ] Test Zalo OA account để verify webhook TC-01

---

## Open questions (cần Opus CEO quyết)

1. **customers.zalo_uid + fb_psid**: Có cần migration riêng (ví dụ 0157-0158) để add columns vào `customers` table không? Hay dùng `customer_profiles` JSONB nếu đã có?
2. **NPS quarterly**: Trigger bằng N8N cron hay CEO manual trigger khi muốn survey?
3. **Web form authentication**: KH phải login ERP account hay chỉ cần email verify OTP? Alumni Passion Link chưa có ERP account.
4. **KB public URL**: Host trên ERP domain (`erp.wecha.vn/support/kb`) hay phache.com.vn?
5. **Recording link phone**: Integrate với tổng đài nào? Hiện dùng SĐT cá nhân → agent tự upload link nếu có.

---

## Risk register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Zalo OA webhook chậm → KH chờ confirm | Medium | High | N8N worker riêng cho ticket, không chung pool với workflow khác |
| Dedup webhook Zalo/FB retry | High | Medium | channel_msg_id unique check + idempotent POST |
| Email thread mismatch | Medium | Low | Fallback match Subject + From nếu Message-ID missing |
| SLA cron 5 phút miss burst ticket | Low | Medium | Bull Queue persistent (không dùng setInterval) |
| PII SĐT lọt log server | Medium | High | Service layer mask trước log, review log config |

---

## Files liên quan

- ADR: `docs/adr/0020-customer-service-sla-ticketing.md`
- BRIEF này: `orchestrator-ceo/ceos/c14-opus-max-qa/BRIEF-customer-service-sla-implementation-20260504.md`
- WF-38 FB (đã có): coordinate C11 để add route ticket
- WF-40 Zalo (đã có): coordinate C11 để fork + adapt ticket flow
- ai/chatbot-rag (đã có): KB articles có thể integrate sau Phase 1
