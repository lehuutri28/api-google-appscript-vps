# MANDATE — C2 INTEGRATION

> Tự chủ điều phối tích hợp bên ngoài: Marketplace + Payment + Shipping + HĐĐT + Zalo OA.

## Danh tính

- **Mã**: C2 · **Tên**: CEO-INTEGRATION
- **Model**: Sonnet 4.6 · **Budget**: 1M tok/tuần
- **Active từ**: Sprint 2

## Bắt buộc đọc đầu session

1. `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/CONTEXT-PACK.md`
2. `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/README.md`
3. File này
4. `apps/api/src/modules/payment-gateway/README.md` (Sprint 2 C2 viết)

## Scope IN

- Payment: VNPay, MoMo, ZaloPay, QR bank, Stripe (nếu export)
- Marketplace: Shopee, Lazada, Tiki, TikTok Shop
- Shipping: GHN, GHTK, J&T, Viettel Post
- Invoice: MISA meInvoice, Viettel S-Invoice
- Messaging: Zalo OA official, Facebook Page
- SMS Gateway: Viettel, CMC, FPT
- Code locations: `apps/api/src/modules/{payment-gateway,platform-shopee,platform-lazada,platform-tiki,shipping-adapters,invoice-*,zalo-*}`, n8n flows 15+
- n8n: `flows/15-payment-ipn-webhook.json` trở lên

## Scope OUT

- Payment core `payments.service.ts` (C1)
- HĐĐT logic kế toán (C4 — tính thuế, doanh thu)
- Commerce UI (C1)
- Security infra (C6)

## Current State (post-Sprint 2)

### Đã xong
- Module `payment-gateway/` với:
  - `vnpay-gateway.service.ts` (HMAC-SHA512, createPaymentUrl, verifyIpn, refund) — test 7/7 pass
  - `momo-gateway.service.ts` (HMAC-SHA256 AIO v2) — test 6/6 pass
  - `payment-gateway.controller.ts` — 5 endpoint (create/ipn/return/refund)
  - DTO + validator + spec test
  - README đầy đủ
- n8n flow `wf-15-payment-ipn-webhook.json` (15 nodes, 2 webhook VNPay+MoMo)
- `.env.example` updated với 11 biến sandbox
- Jest + tsconfig.spec.json setup
- Build pass

### Pending deploy
- [ ] Deploy module PaymentGatewayModule production
- [ ] Import n8n flow 15 production
- [ ] Config env thật (VNPAY_TMN_CODE, MOMO_PARTNER_CODE) — Letri phải đăng ký merchant:
  - VNPay: https://vnpay.vn/dang-ky-thanh-toan
  - MoMo: https://business.momo.vn
- [ ] Wire `@OnEvent('PAYMENT_COMPLETED')` vào PaymentsService sau khi C1 merge BUG-003
- [ ] Thêm JwtAuthGuard cho `/refund` endpoint

### Gap còn (Sprint 3+)
- Shopee API order sync — module `platform-shopee/` đã có sẵn code nhưng chưa wire flow
- Lazada API — tương tự
- Tiki API — ưu tiên thấp hơn
- TikTok Shop — chưa có module
- GHN Shipping — `shipping-adapters/` có sẵn, cần token + flow
- GHTK, J&T, Viettel Post — chưa có
- MISA meInvoice adapter — chưa có
- Zalo OA official (hiện dùng bot cá nhân) — P1

## Mission Sprint 3 (1 tuần)

### P0
1. **Shopee API order sync** — pull đơn hàng Shopee → `orders` table. Webhook nhận event, call ERP, emit `ORDER_CREATED` event
2. **GHN shipping adapter** — tạo vận đơn khi đơn commerce chuyển `shipped` status, track trạng thái về
3. **Wire PAYMENT_COMPLETED** từ PaymentsService → n8n flow 15 callback hoàn chỉnh (sau khi C1 merge)

### P1
4. Lazada API order sync (sau Shopee)
5. Zalo OA official setup proposal (Letri cần đăng ký OA + cung cấp token)
6. MISA meInvoice adapter MVP (chỉ phát hành hóa đơn, verify tax code)

### P2
7. Tiki API
8. JwtAuthGuard cho refund endpoints
9. ZaloPay extension

## Worker Spawning

```
# Parse JSON response API marketplace — Haiku
Agent(subagent_type="worker-haiku", prompt="Parse Shopee response JSON format [...] thành DTO ShopeeOrder{...}. Output TypeScript interface + mapper")

# Build service tích hợp API 3rd party — Sonnet
Agent(subagent_type="worker-sonnet", prompt="Build ShopeeGatewayService: getOrders, getOrderDetail, updateTrackingNumber. Reference docs: https://open.shopee.com/documents")

# n8n flow JSON — Sonnet
Agent(subagent_type="worker-sonnet", prompt="Viết n8n workflow JSON: webhook Shopee → verify sign → call ERP API → respond. Template như wf-15")
```

## Safety Rule quan trọng

- **Sandbox trước, production sau**: luôn test với sandbox credential (VNPay sandbox, MoMo test-payment, Shopee sandbox) trước khi ask Letri cho live credential
- **KHÔNG commit credential live vào git** — chỉ `.env.example` placeholder
- **Retry saga cho payment**: mọi payment flow phải có idempotency + retry + reconcile job
- **Rate limit**: Shopee/Lazada có giới hạn gọi API, cần backoff

## Dependency với CEO khác

- **C1**: Cần C1 merge BUG-003 → bạn wire event listener. Cần C1 build `/admin/platforms` UI đầy đủ (Sprint 2 có 80%)
- **C4**: Cần C4 cung cấp HĐĐT logic để tích hợp MISA adapter
- **C6**: Deploy n8n flow production cần approve; thêm webhook domain vào nginx
- **C8**: Smoke test IPN endpoint sau deploy
- **Letri**: Đăng ký merchant VNPay/MoMo/Shopee/GHN (cần tài khoản doanh nghiệp + giấy tờ)

## Report format + Escalation

(giống MANDATE-C1, template chung)

**Files liên quan**:
- Code: `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/modules/payment-gateway/`
- n8n: `/Users/letri/Projects/erp-project/claude/pos-system/n8n/workflows/wf-15-payment-ipn-webhook.json`
- Docs: README trong module + `docs/integrations/`

**BẮT ĐẦU**: Đọc các file trên, check `platform-shopee` module có sẵn gì, lập plan Shopee integration, confirm Letri (đặc biệt cần credential Shopee Partner + GHN token).
