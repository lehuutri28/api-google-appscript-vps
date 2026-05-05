# BRIEF: Marketing Automation Implementation — ADR-0021
> Created: 2026-05-04
> ID: ADR-0021-MARKETING-20260504
> Status: Chờ Letri chọn gateway + Opus CEO phân công CEO con
> Effort: 5–7 tuần
> Coordinator: Opus CEO ERP

---

## Tóm tắt

Triển khai Marketing Automation 5-flow cross-channel (Email + SMS + Zalo OA) cho 14.756 KH Vua An Toàn. Module gồm 10 bảng DB, 12 endpoint REST, n8n workflow execution, compliance NĐ 13/2023 đầy đủ.

---

## Effort ước tính

| Tuần | Scope | Owner |
|------|-------|-------|
| 1 | Migration 10 bảng + Drizzle schema + seed template library | C2 Commerce |
| 2 | API endpoints (segment CRUD + flow CRUD + consent) | C2 Commerce |
| 3 | n8n workflow: Flow 1 Welcome + Flow 2 Birthday (extend widget) | C11 N8N |
| 4 | n8n workflow: Flow 3 Win-back + Flow 4 Cart Abandon | C11 N8N |
| 5 | n8n workflow: Flow 5 Alumni + A/B test splitter | C11 N8N |
| 6 | Analytics API + Dashboard FE + Unsubscribe page | C2 Commerce + C9 UX |
| 7 | QA 8 test case + compliance audit + gateway warm-up | C14 QA |

---

## Migration Plan (10 bảng)

Số migration: **0167 – 0176** (10 bảng, 1 migration/bảng theo thứ tự FK dependency)

| # | Migration | Bảng |
|---|-----------|------|
| 0167 | marketing_consents | Base table — không có FK marketing |
| 0168 | marketing_unsubscribe_log | FK → marketing_consents, customers |
| 0169 | marketing_template_library | Standalone — global templates |
| 0170 | marketing_messages | FK → tenants |
| 0171 | marketing_message_variants | FK → marketing_messages |
| 0172 | marketing_segments | FK → tenants |
| 0173 | marketing_flows | FK → tenants |
| 0174 | marketing_flow_steps | FK → marketing_flows (self-ref) |
| 0175 | marketing_campaigns | FK → flows, segments, messages |
| 0176 | marketing_sends | FK → campaigns, flow_steps, customers, messages, orders |

**Lưu ý migration:**
- Trước khi tạo migration: check số cuối cùng đang dùng trên main (`SELECT MAX(version) FROM drizzle_migrations`)
- Migration 0167 phải chạy TRƯỚC mọi migration khác trong batch này
- `marketing_sends` (0176) có FK → `orders` — đảm bảo orders table tồn tại (đã có từ Wave 1)
- DOWN migration: reverse thứ tự (0176 → 0167)

---

## Phân công CEO con

### C2 Commerce
- Drizzle schema 10 bảng (file `marketing-*.ts` trong `apps/api/src/database/schema/`)
- NestJS module `MarketingModule` (controller + service + DTO)
- 12 endpoint REST (theo spec ADR-0021 section "12-15 REST Endpoint")
- Email gateway integration (Letri chọn: SendGrid / Mailgun / SES)
- SMS gateway integration (Letri chọn: Esms / VIVAS / VinaPhone Brand Name)
- `QuietHoursGuard` NestJS middleware
- Unsubscribe token: signed JWT (secret từ env, KHÔNG paste rõ) 30 ngày TTL
- Template enforcement: validate `{{UNSUBSCRIBE_LINK}}` trong body trước gửi

### C11 N8N
- Flow 1: Welcome Series — n8n workflow `MKT-WELCOME-V1`
- Flow 2: Birthday — n8n workflow `MKT-BIRTHDAY-V1` (extend WF-35 Zalo hiện có)
- Flow 3: Win-back — n8n workflow `MKT-WINBACK-V1`
- Flow 4: Cart Abandonment — n8n workflow `MKT-CART-ABANDON-V1`
- Flow 5: Alumni Nurturing — n8n workflow `MKT-ALUMNI-V1`
- A/B Splitter node: dùng Function node chia traffic theo `percentage`
- Zalo ZNS rate check: HTTP Request node query `marketing_sends` trước gửi
- Segment refresh cron: `MKT-SEGMENT-REFRESH` chạy 6h/lần
- QUAN TRỌNG: KHÔNG restart n8n Docker container khi thêm workflow mới — import JSON qua n8n UI

### C9 UX/UI
- `/admin/marketing/segments` — list + create + detail page
- `/admin/marketing/flows` — flow builder (drag-and-drop step) hoặc form tạo step tuần tự
- `/admin/marketing/campaigns` — list + create blast + analytics tab
- `/customer/marketing/unsubscribe` — public page (no auth), hiện thông báo thành công
- `/admin/marketing/analytics/[campaignId]` — open/click/conversion chart
- Tuân thủ Brand UI Wecha Crystal Glass (matcha green #4CAF50 + nâu #8B5E3C)

### C14 QA
- 8 test case (xem section dưới)
- Compliance audit trước deploy production

### Letri (cần quyết định)
1. **Chọn email gateway**: SendGrid / Mailgun / AWS SES
   - Khuyến nghị: AWS SES nếu đã có AWS account (~$0.1/1000 email) hoặc Mailgun Flex (~$0.8/1000)
2. **Chọn SMS gateway**: Esms (~700đ/SMS standard) / VIVAS / VinaPhone Brand Name
   - Cần đăng ký Brand Name với nhà mạng (1-2 tuần) trước khi blast
3. **Budget SMS**: ước tính 9-10M/tháng nếu gửi full opt-in base
4. **Approve template**: Letri review content email/SMS/Zalo trước khi push prod
5. **Zalo ZNS template**: submit template lên Zalo OA Manager (cần Letri đăng nhập OA)

---

## 8 Test Case

### TC-01: Flow Welcome — KH mới đăng ký
```
Given: KH mới created, email opted_in = TRUE
When: event "customer.registered" fire
Then: marketing_sends record created, email gửi trong 5 phút
      sent_at IS NOT NULL, gateway_status = 'delivered'
After 24h: step 2 trigger nếu opened = FALSE
```

### TC-02: Flow Birthday — đúng ngày sinh
```
Given: KH có birthday = TODAY, zalo opted_in = TRUE
When: cron 8h sáng chạy
Then: Zalo ZNS gửi với promo BIRTHDAY-TRA
      marketing_sends.channel = 'zalo', sent_at IS NOT NULL
      marketing_sends record step 2 scheduled_at = TODAY + 3 days
```

### TC-03: Flow Win-back — KH 30 ngày không mua
```
Given: KH last_order_at = 31 ngày trước, lifetime_value = 6M, email opted_in = TRUE
When: cron 9h sáng chạy segment refresh
Then: KH xuất hiện trong segment win-back
      email step 1 gửi với promo 10%
After 5 days: check no new order → send Zalo survey
After 10 days: SMS last attempt
After 15 days: move_segment "dormant_60d"
```

### TC-04: Flow Cart Abandon — sau 24h không checkout
```
Given: cart created tại T=0, no order
When: T+1h check → no order → send email
      T+24h check → no order → send Zalo (nếu không gửi Zalo trong 24h trước)
      T+72h → move_segment "cart_abandoned_review"
Then: idempotency check — không gửi trùng 2 lần cùng message
```

### TC-05: A/B Test — declare winner
```
Given: campaign với ab_test = TRUE, variant A=50% B=50%
When: 100 send (50A + 50B), A: 30 opens, B: 40 opens
Then: GET /admin/marketing/abtest/:id/winner
      trả về winner='B', confidence_pct >= 80
      POST declare winner → remaining traffic 100% B
```

### TC-06: Opt-out 1 click (luật bắt buộc)
```
Given: KH nhận email có footer {{UNSUBSCRIBE_LINK}}
When: KH click link (không cần login)
Then: /customer/marketing/unsubscribe?token=<jwt>
      marketing_consents.opted_out_at = NOW(), opted_in = FALSE
      marketing_unsubscribe_log entry created
      Mọi flow đang chạy cho KH này ngừng gửi channel đó
      Page hiện: "Bạn đã hủy đăng ký thành công"
```

### TC-07: Compliance Quiet Hours
```
Given: flow step scheduled_at = 23:00 VN time, channel = SMS
When: NestJS QuietHoursGuard check
Then: reschedule sang 08:00 sáng hôm sau
      marketing_sends.scheduled_at updated
      KHÔNG gửi tại 23:00
      Email: KHÔNG bị reschedule (quiet hours chỉ áp dụng SMS/Zalo)
```

### TC-08: Zalo ZNS rate limit
```
Given: KH đã nhận 1 Zalo ZNS tại T=10:00
When: flow step 2 cố gửi Zalo ZNS tại T+20h (chưa đủ 24h)
Then: marketing_sends record với channel='zalo', gateway_status='zalo_rate_limited'
      fallback: gửi SMS thay thế (nếu KH opted_in SMS)
      nếu không có SMS opt-in: gửi email
      nếu không có channel nào: skip + log 'no_channel_available'
```

---

## Deploy Rules (bắt buộc theo HYBRID strategy)

1. CODE THÊM KHÔNG SỬA CŨ — marketing_* bảng mới, không alter bảng orders/customers hiện có
2. BACKUP trước mỗi migration: `pg_dump` snapshot
3. WAVE NHỎ: Deploy từng migration 0167-0176 riêng, verify sau mỗi cái
4. KHÔNG restart n8n Docker container — import workflow qua UI
5. Smoke test sau mỗi wave: gọi GET /admin/marketing/segments → expect 200
6. Gateway credentials: lưu trong `.env`, KHÔNG paste rõ trong chat/log

---

## Gateway Cost Reference

| Gateway | Email | SMS | Zalo ZNS |
|---------|-------|-----|----------|
| AWS SES | $0.1/1,000 | - | - |
| Mailgun Flex | $0.8/1,000 | - | - |
| Esms | - | ~700-900đ/SMS | ~600-800đ/ZNS |
| VIVAS | - | ~800-1,200đ/SMS | - |
| SpeedSMS | - | ~650-900đ/SMS | ~500-700đ/ZNS |
| Zalo OA | - | - | Cần tài khoản OA Official (đã có) |

**Ước tính monthly budget (opt-in base ~70% = 10,329 KH):**
- Email blast 2×/tháng: 20,658 × $0.1/1,000 = ~$2/tháng (không đáng kể)
- SMS 4×/tháng trigger-based (~3,000 SMS): 3,000 × 800đ = ~2.4M/tháng
- Zalo ZNS 2×/tháng (~5,000 ZNS): 5,000 × 700đ = ~3.5M/tháng
- **Total ước tính: ~6M/tháng** (chưa tính birthday + win-back trigger volume)

---

## Câu hỏi cần Letri quyết định

1. Chọn email gateway nào? (AWS SES / Mailgun / SendGrid)
2. Chọn SMS gateway nào? (Esms / VIVAS / SpeedSMS)
3. Budget SMS+Zalo hàng tháng cho phép bao nhiêu?
4. Template content ai viết? (Letri / marketing team / AI draft + Letri approve)
5. Thứ tự deploy: bắt đầu từ Flow nào? (Khuyến nghị: Flow 2 Birthday trước vì đã có widget)

---

*Brief này phục vụ Opus CEO ERP phân công task cho C2/C11/C9/C14. Letri chỉ cần trả lời 5 câu hỏi trên — kỹ thuật Opus lo.*
