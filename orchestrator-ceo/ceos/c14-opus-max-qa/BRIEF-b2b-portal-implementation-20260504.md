# BRIEF: B2B Portal NMVAT — Implementation Spec cho Opus CEO ERP

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — ADR-0023-B2B-PORTAL-20260504
> ADR ref: `docs/adr/0023-b2b-portal-nmvat-5-customers.md`
> Recipient: Opus CEO ERP (C1 Commerce + C2 Commerce + C9 UX/UI + C11 N8N)
> Status: Ready for implementation review — chờ Letri ACK 7 open questions

---

## Tóm tắt bằng tiếng đời thường

Portal cho 5 khách hàng lớn của nhà máy (PLHCM, PLHN, PLCT, PLDN, Anh Việt) tự đặt hàng qua web, không cần gọi điện hay nhắn Zalo nữa.

Khách đăng nhập vào `b2b.vuaantoan.com`, thấy đúng danh sách hàng nhà máy cho phép họ mua (mỗi khách có danh sách riêng), đặt hàng, xem còn bao nhiêu hạn mức tín dụng, xem hóa đơn chưa thanh toán và trả tiền luôn qua VietQR hoặc VNPay, tải chứng nhận HACCP/ATVSTP kèm lô hàng, và nhắn tin trực tiếp với người phụ trách nhà máy.

Tính năng đặt hàng định kỳ: khách tự setup "mỗi tháng đặt 500kg trà X" — hệ thống tự tạo đơn lúc 6h sáng, kiểm tra hạn mức tín dụng + tồn kho, nếu ổn thì chốt đơn và báo khách qua email + Zalo.

Bảo mật chặt: đăng nhập cần mật khẩu + xác thực 2 bước (app điện thoại), mỗi khách chỉ thấy hàng + đơn + hóa đơn của mình, không thấy công thức sản xuất hay giá vốn.

---

## Effort Estimate

**Tổng: 6-8 tuần**

| Phase | Nội dung | Effort | Owner |
|-------|---------|--------|-------|
| Phase 1 — Backend Core | Schema 9 bảng + Auth + Catalog + Orders | 2 tuần | C1 Commerce |
| Phase 2 — Finance & Chat | Credit status + Invoice + Pay + Chat | 1.5 tuần | C1 + C2 |
| Phase 3 — Recurring & Cert | Recurring cron + Cert download + Reports | 1.5 tuần | C1 + C11 N8N |
| Phase 4 — UI B2B Portal | Next.js B2B app, Crystal Glass design | 2 tuần | C9 UX/UI |
| Phase 5 — QA + Deploy | 8 test case + staging + production | 1 tuần | C14 QA |

**Note:** Phase 4 (UI) có thể chạy song song Phase 2-3 nếu C9 available.

---

## Migration Numbers

**Reserved: 0187 đến 0195** (8 bảng schema — 1 migration/bảng để rollback sạch)

| Migration | Bảng |
|-----------|------|
| 0187 | `b2b_portal_users` |
| 0188 | `b2b_product_whitelists` |
| 0189 | `b2b_recurring_orders` |
| 0190 | `b2b_credit_terms` |
| 0191 | `b2b_account_managers` |
| 0192 | `b2b_chat_threads` + `b2b_chat_messages` |
| 0193 | `b2b_certificates` |
| 0194 | `b2b_audit_logs` (table + partitions 2026-2035) |
| 0195 | Indexes + constraints + seed 5 KH |

**QUAN TRỌNG:** Verify số migration mới nhất trong codebase trước khi tạo. Nếu 0186 đã có rồi thì dùng 0187+. Nếu conflict → báo Opus CEO điều phối.

---

## Coordinate cần thiết

### C9 UX/UI — B2B Portal Crystal Glass Design

**Giao việc cho C9:**
1. Thiết kế B2B portal Next.js app riêng (app tại `apps/b2b-portal/`)
2. Crystal Glass theme (matcha #4CAF50 + nâu #8B5E3C + tea gold #D4A373)
3. Tham khảo `KieuDang.html` master — KHÔNG dùng indigo/purple
4. Dark mode phải tối thật (memory `feedback_dark_mode_must_be_dark`)
5. Layout: sidebar navigation + main content area
6. Pages cần design:
   - Login + 2FA setup
   - Dashboard (credit status + recent orders)
   - Catalog (grid SP với filter)
   - Order form + reorder
   - Recurring orders management
   - Invoice list + pay modal (QR code display)
   - Chat interface
   - Certificate download
   - Spending report

**Note C9:** B2B portal = giao tiếp pháp nhân → UI formal hơn consumer app. Font size lớn hơn, màu sắc chuyên nghiệp, ít animation. KH download cert phải dễ tìm.

### Letri — Cần ACK trước khi implement

**7 câu hỏi (chờ Letri trả lời):**

1. VNPay merchant account dùng chung với NMVAT hiện có hay cần tạo riêng?
2. Số tài khoản ngân hàng NMVAT nhận tiền B2B (để generate VietQR)?
3. Zalo OA nào nhận thông báo recurring order?
4. 5 khách hàng có IP cố định (VPN) không — để enable whitelist IP?
5. Ai phụ trách từng KH? (gán vào account_manager)
6. Ai upload chứng nhận HACCP/ATVSTP? C10 hay nhân viên NMVAT?
7. Hạn mức tín dụng (credit limit) cho từng KH (để seed `b2b_credit_terms`)?

**Letri không cần biết kỹ thuật** — chỉ cần trả lời 7 câu trên bằng tiếng Việt thông thường.

### C2 Commerce — Tier Pricing Integration

**Giao việc cho C2:**
1. Expose service `TierPricingService.computePrice(productId, customerId)` → trả giá cuối (đã tính discount PA-D)
2. KHÔNG expose discount % ra ngoài — chỉ trả giá cuối
3. Tích hợp vào B2B catalog endpoint + order total computation
4. Đảm bảo consistent với pricing engine hiện có (không tính 2 lần)

### C11 N8N — Automations

**Giao việc cho C11:**
1. Webhook handler nhận callback VietQR bank confirm → update invoice payment_status
2. Webhook handler nhận VNPay IPN → update invoice payment_status
3. Recurring order cron worker (hoặc dùng NestJS `@Cron` — C11 + C1 decide)
4. Alert flow: recurring pause do credit → email + Zalo account manager
5. Recurring success → email + Zalo KH confirm đơn
6. Recurring summary 6h sáng → email Letri / NMVAT Manager

**Note:** KHÔNG restart n8n Docker container (memory `feedback_n8n_docker_dont_touch`). Thêm workflow qua UI n8n.

---

## Ưu tiên implement theo phase

### Phase 1 — Sprint Backend Core (2 tuần) — C1

1. Migration 0187-0195 (schema + seed 5 KH)
2. `B2BAuthModule` — login + 2FA + JWT B2B scope + refresh
3. `B2BGuard` — middleware extract `customer_id` từ JWT + RLS pattern
4. `B2BCatalogService` — GET /b2b/catalog (whitelist + tier pricing)
5. `B2BOrdersService` — POST /b2b/orders (credit check + inventory check)
6. `B2BOrdersService` — POST /b2b/orders/:id/reorder
7. `B2BOrdersService` — GET /b2b/orders/history

### Phase 2 — Sprint Finance & Chat (1.5 tuần) — C1 + C2

8. `B2BCreditService` — GET /b2b/credit-status (real-time outstanding)
9. `B2BInvoiceService` — GET /b2b/invoices
10. `B2BPaymentService` — POST /b2b/invoices/:id/pay (VietQR + VNPay)
11. `B2BChatService` — POST /b2b/chat/messages + GET /b2b/chat/threads

### Phase 3 — Sprint Recurring & Cert (1.5 tuần) — C1 + C11

12. `B2BRecurringService` — POST /b2b/recurring-orders + PATCH pause + DELETE cancel
13. Recurring cron worker (daily 06:00) — credit check + inventory check + auto-create
14. `B2BCertService` — GET /b2b/certificates (pre-signed S3 URL, TTL 15min)
15. `B2BReportService` — GET /b2b/reports/spending (JSON + XLSX export)

### Phase 4 — Sprint UI (2 tuần) — C9

16. Next.js B2B portal app (apps/b2b-portal/)
17. 10 pages (login/dashboard/catalog/order/recurring/invoice/chat/cert/report/settings)
18. Crystal Glass theme + responsive + dark mode
19. Staging deploy + KH demo (trước khi production)

### Phase 5 — QA + Deploy (1 tuần) — C14

20. 8 test case (xem bên dưới)
21. Security audit 5 lớp defense
22. Performance test (catalog load time < 2s, cert download < 3s)
23. Production deploy (Letri self-confirm "YES DEPLOY" — memory `feedback_no_bypass_safe_deploy_confirm`)

---

## 8 Test Case bắt buộc (C14 QA)

| # | Test Case | Expected | Priority |
|---|-----------|----------|----------|
| TC-01 | Login đúng email/pass → yêu cầu TOTP → nhập đúng → vào dashboard | Dashboard load, JWT 8h | P0 |
| TC-02 | Login sai pass 5 lần → fail lần 6 → account locked 15 phút | HTTP 423 + locked_until | P0 |
| TC-03 | KH PLHCM gọi GET /b2b/catalog → chỉ thấy SP whitelist của PLHCM | PLHN products không lọt | P0 |
| TC-04 | POST /b2b/orders khi outstanding >= credit_limit | HTTP 402, đơn không tạo | P0 |
| TC-05 | POST /b2b/orders/:id/reorder → copy items + pre-checks đầy đủ | Đơn mới tạo, không skip check | P1 |
| TC-06 | Setup recurring monthly → đến ngày → cron tạo đơn → email gửi KH | Đơn tự động + email | P1 |
| TC-07 | Recurring trigger khi credit thiếu → pause + alert manager | status=paused, manager email | P1 |
| TC-08 | Download cert → chỉ thấy cert của SP trong whitelist KH đó | Cert SP không trong whitelist → 403 | P1 |

---

## File structure đề xuất

```
apps/
  b2b-portal/                   # Next.js B2B portal app (C9 UX/UI)
    app/
      (auth)/
        login/
        setup-2fa/
      (portal)/
        dashboard/
        catalog/
        orders/
        recurring/
        invoices/
        chat/
        certificates/
        reports/

src/
  modules/
    b2b/                        # NestJS B2B module (C1 build)
      auth/
        b2b-auth.controller.ts
        b2b-auth.service.ts
        b2b-auth.guard.ts       # JWT B2B scope guard
      catalog/
      orders/
      recurring/
      credit/
      invoices/
      chat/
      certificates/
      reports/
      audit/                   # audit log service (shared)
    b2b.module.ts

drizzle/
  migrations/
    0187_b2b_portal_users.sql
    0188_b2b_product_whitelists.sql
    0189_b2b_recurring_orders.sql
    0190_b2b_credit_terms.sql
    0191_b2b_account_managers.sql
    0192_b2b_chat.sql
    0193_b2b_certificates.sql
    0194_b2b_audit_logs.sql
    0195_b2b_indexes_seed.sql
```

---

## Security Checklist (trước khi production deploy)

- [ ] JWT B2B secret khác hoàn toàn với ERP JWT secret
- [ ] Refresh token httpOnly cookie domain=`b2b.vuaantoan.com` (không shared ERP)
- [ ] 2FA TOTP bắt buộc — không thể skip qua query param hay header
- [ ] customer_id luôn từ JWT — KHÔNG nhận từ request body/query
- [ ] Mọi query WHERE customer_id = jwt.customer_id (RLS)
- [ ] Cert download: pre-signed URL TTL 15 phút (không serve file trực tiếp)
- [ ] Tier discount % không expose — chỉ giá cuối
- [ ] NVL/BOM/cost/supplier tables không join vào bất kỳ B2B endpoint nào
- [ ] Rate limit config trên Cloudflare (zone b2b.vuaantoan.com)
- [ ] Audit log check 10 sample rows sau deploy (action, customer_id, at)
- [ ] TOTP secret encrypt at rest (không lưu plaintext trong DB)

---

## Deploy notes

- DNS: thêm A record `b2b.vuaantoan.com` → server IP (Letri config Cloudflare)
- SSL: Let's Encrypt wildcard hoặc Cloudflare proxy
- Cookie domain: `b2b.vuaantoan.com` — KHÔNG set `domain=.vuaantoan.com` (sẽ shared ERP cookie)
- PM2: process riêng `b2b-portal` (KHÔNG dùng chung process ERP)
- Backup: backup DB trước khi chạy migration 0187-0195
- Smoke test sau deploy: TC-01 + TC-03 + TC-04 (3 test P0 cơ bản)
- KHÔNG bypass confirm Letri (memory `feedback_no_bypass_safe_deploy_confirm`)
