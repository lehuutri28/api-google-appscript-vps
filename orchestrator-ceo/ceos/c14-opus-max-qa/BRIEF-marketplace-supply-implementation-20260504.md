# BRIEF: OEM Marketplace supply.wecha.vn Implementation — ADR-0025

> Created: 2026-05-04
> ID: ADR-0025-MARKETPLACE-20260504
> Status: Chờ Letri ACK 10 câu hỏi + Opus CEO phân công CEO con
> Effort: 12-16 tuần
> Coordinator: Opus CEO ERP

---

## Tóm tắt

Xây dựng sàn B2B Marketplace tại `supply.wecha.vn` cho đại lý tỉnh tự đặt hàng 24/7. Gồm 10 bảng DB, 14 endpoint REST, self-service KYC, auto tier upgrade cron, referral program, payment online, vận chuyển tích hợp, hóa đơn điện tử tự động.

Revenue target: +3-5 tỷ/năm. Giảm 50-70% chi phí sale.

---

## Effort ước tính

| Tuần | Scope | Owner |
|------|-------|-------|
| 1-2 | Migration 0202-0211 + Drizzle schema 10 bảng + Zod DTO | C2 Commerce |
| 3-4 | API auth: signup + KYC submit + login + JWT marketplace guard | C2 Commerce |
| 5-6 | API: catalog (public + tier pricing) + cart + checkout | C2 Commerce |
| 7 | API: payment (VNPay/MoMo/VietQR/bank transfer) | C2 Commerce |
| 8 | API: recurring orders + credit terms | C2 Commerce |
| 9 | API: referral program + dashboard + admin endpoints | C2 Commerce |
| 10 | Auto tier upgrade cron + scorecard monthly job | C2 Commerce + C11 N8N |
| 11 | Cloudflare R2 KYC storage + presigned URL | C2 Commerce |
| 12-13 | GHN/GHTK/J&T shipping API integration | C2 Commerce |
| 14 | Hóa đơn điện tử auto-gen + push MISA | C4 Finance |
| 15 | Next.js 14.2 supply.wecha.vn FE: signup/KYC/catalog/cart/checkout | C9 UX/UI |
| 16 | QA 10 test case + security audit + performance test catalog | C14 QA |

---

## Migration Plan (10 bảng)

Số migration: **0202 – 0211**

> **Mandatory:** Check số cuối đang dùng trên main trước khi apply. Range 0202-0211 đã reserve cho ADR-0025.

| # | Migration | Bảng | Dependency |
|---|-----------|------|------------|
| 0202 | `marketplace_dealers` | Base table — không FK marketplace | products, users (ERP) |
| 0203 | `marketplace_dealer_users` | FK → marketplace_dealers | 0202 |
| 0204 | `marketplace_kyc_documents` | FK → marketplace_dealers, dealer_users | 0202, 0203 |
| 0205 | `marketplace_catalogs` | FK → products | products table |
| 0206 | `marketplace_carts` | FK → marketplace_dealers, dealer_users | 0202, 0203 |
| 0207 | `marketplace_recurring_orders` | FK → dealers, dealer_users (self-ref orders sau) | 0202, 0203 |
| 0208 | `marketplace_orders` | FK → dealers, dealer_users, recurring, referrals | 0202-0207, 0211 |
| 0209 | `marketplace_credit_terms` | FK → marketplace_dealers | 0202 |
| 0210 | `marketplace_dealer_scorecards` | FK → marketplace_dealers | 0202 |
| 0211 | `marketplace_referrals` | FK → marketplace_dealers (self-ref) | 0202 |

**Lưu ý FK cycle:**
- `marketplace_orders` có FK → `marketplace_recurring_orders` VÀ `marketplace_referrals`
- `marketplace_referrals` có FK → `marketplace_dealers`
- Solution: tạo 0211 (referrals) TRƯỚC 0208 (orders) — thứ tự migration đã arrange đúng
- `marketplace_recurring_orders.last_order_id` → `marketplace_orders.id` = FK vòng: tạo column nhưng add FK constraint bằng ALTER TABLE sau khi 0208 done

---

## Phân công CEO con

### C2 Commerce (Backend Lead)

**Tuần 1-13: Backend toàn bộ marketplace**

- Drizzle schema 10 bảng (file `marketplace-*.ts` trong `apps/api/src/database/schema/`)
- NestJS module `MarketingModule` (controller + service + DTO) — namespace `/marketplace`
- 14 endpoint REST theo spec ADR-0025
- JWT guard `MarketplaceAuthGuard` (scope: 'marketplace') — RIÊNG với ERP JWT guard
- 5 lớp defense: brute force lock, Zod validate, RLS pattern, NVL filter
- Cloudflare R2 integration: presigned PUT/GET URL cho KYC documents
- Payment gateway: VNPay + MoMo + VietQR (bank info từ env config — KHÔNG hardcode)
- Shipping API: GHN API v2 (fee calc + booking)
- Auto tier cron: NestJS `@Cron('0 1 1 * *')` hoặc n8n schedule
- Monthly scorecard job: tính gross/net revenue + rolling_3m per dealer

**Security constraints:**
- `dealer_id` LUÔN extract từ JWT — không nhận từ body/params
- Catalog query: filter `products.is_for_sale = true` AND `product_type NOT IN ('raw_material', 'semi_finished')` (NVL SX cấm)
- Giá expose: chỉ unit_price sau tier discount, KHÔNG expose discount %
- KYC document URL: presigned, TTL 15 phút, ghi audit log mỗi access

**Env vars cần (KHÔNG paste rõ — Letri điền trên server):**

```env
MARKETPLACE_JWT_SECRET=<...>
MARKETPLACE_REFRESH_SECRET=<...>
MARKETPLACE_R2_BUCKET=<...>
MARKETPLACE_R2_ACCOUNT_ID=<...>
MARKETPLACE_R2_ACCESS_KEY=<...>
MARKETPLACE_R2_SECRET_KEY=<...>
MARKETPLACE_VNPAY_MERCHANT_ID=<...>
MARKETPLACE_VNPAY_HASH_SECRET=<...>
MARKETPLACE_MOMO_PARTNER_CODE=<...>
MARKETPLACE_MOMO_ACCESS_KEY=<...>
MARKETPLACE_BANK_ACCOUNT_NO=<...>      # TK Vua An Toàn nhận tiền marketplace
MARKETPLACE_BANK_ACCOUNT_NAME=<...>
MARKETPLACE_BANK_CODE=<...>            # VCB / TCB / MB... theo Letri chỉ định
GHN_API_KEY=<...>
GHN_SHOP_ID=<...>
MARKETPLACE_COMMISSION_PCT=1.5         # % referral commission (configurable)
```

### C4 Finance (Tuần 14)

- Hóa đơn điện tử auto-gen sau `order.status = 'paid' / 'confirmed'`
- Push MISA: mapping `marketplace_orders` → MISA invoice format
- Flag `chiu_thue` per line item (rule `project_thu_phai_phan_loai_chiu_thue`)
- Pháp nhân invoice: **Vua An Toàn** (không phải Wecha)
- Email PDF invoice tự động cho dealer
- Update `marketplace_orders.einvoice_no + einvoice_url` sau phát hành

### C11 N8N (Tuần 10 + async)

- **KHÔNG restart n8n Docker** (memory `feedback_n8n_docker_dont_touch`)
- Import workflow mới qua n8n UI JSON:
  - `MKTPLACE-KYC-NOTIFY-V1`: KYC submitted → Zalo sales team + email
  - `MKTPLACE-KYC-APPROVE-V1`: KYC approved → email chào mừng dealer
  - `MKTPLACE-TIER-UPGRADE-V1`: tier upgrade/downgrade → email dealer
  - `MKTPLACE-RECURRING-EXEC-V1`: cron trigger recurring orders
  - `MKTPLACE-ORDER-ERP-SYNC-V1`: webhook marketplace order → ERP internal processing
  - `MKTPLACE-REFERRAL-INVITE-V1`: referral email với tracking link
  - `MKTPLACE-SHIP-BOOKED-V1`: shipping booked → email tracking dealer

### C9 UX/UI (Tuần 15)

- Domain: `supply.wecha.vn` (Next.js 14.2, app riêng — KHÔNG ghép vào ERP web)
- Brand UI: **Wecha Crystal Glass** (matcha green #4CAF50 + nâu #8B5E3C + tea gold #D4A373)
- Dark mode: phải test cả 2 theme (memory `feedback_dark_mode_must_be_dark`)
- Pages cần build:
  1. `/` — Landing page marketplace (catalog featured + signup CTA)
  2. `/signup` — Form đăng ký đại lý + Turnstile CAPTCHA
  3. `/kyc` — Upload documents (drag & drop, preview, progress)
  4. `/login` — Login + 2FA TOTP nếu bắt buộc
  5. `/catalog` — Browse SP (filter, search, tier price hiển thị)
  6. `/catalog/[id]` — Product detail + add to cart
  7. `/cart` — Giỏ hàng + subtotal theo tier
  8. `/checkout` — Form checkout (địa chỉ + payment method + shipping)
  9. `/orders` — Lịch sử đơn hàng
  10. `/orders/[id]` — Chi tiết đơn + tracking
  11. `/invoices` — Danh sách hóa đơn + download PDF
  12. `/dashboard` — Tier progress + stats + quick order
  13. `/recurring` — Setup auto-reorder
  14. `/referrals` — Link giới thiệu + commission tracking

**UX notes:**
- Tier progress bar trên dashboard: gamification "Cần thêm Xtr để lên PA-C"
- Catalog giá: hiện 2 giá nếu user chưa login (PA-A + "Đăng nhập để xem giá tốt hơn")
- Mobile-first: đại lý tỉnh thường dùng điện thoại
- Dialog phải mở đúng (memory `feedback_ui_logo_shop_dynamic`)

### Letri (cần quyết định — 10 câu hỏi)

1. **Commission referral 1.5%:** OK không? Thanh toán tháng hay quý?
2. **Credit term approval:** Ai duyệt — Letri hay Sales Manager?
3. **VNPay/MoMo merchant account:** Mở riêng cho supply.wecha.vn hay dùng chung?
4. **Bank account nhận tiền:** TK Vua An Toàn nào? (điền env — không nói trong chat)
5. **GHN/GHTK:** Có business account chưa? Nếu chưa → cần đăng ký trước tuần 12
6. **Shipping fee:** Tự tính hay call API real-time? (API = phí/tháng)
7. **PA-D qua marketplace:** Dealer đạt 3+ quán → chuyển sang B2B Portal ADR-0023?
8. **KYC team:** Bao nhiêu người? SLA 24-48h giờ hành chính OK không?
9. **Catalog content:** Ai upload ảnh SP + viết mô tả marketplace?
10. **Multi-lang:** Chỉ Vietnamese trước hay cần chuẩn bị i18n frame cho Wave 5?

### C14 QA (Tuần 16)

**10 test case bắt buộc:**

**TC-01: Signup + KYC flow**
```
Given: Đại lý mới điền form signup + Turnstile pass
When: POST /marketplace/auth/signup
Then: dealer created (kyc_status=pending, is_active=false)
      Email xác nhận gửi thành công
When: Upload CCCD + GPKD + hop_dong via kyc-submit
Then: kyc_status = 'submitted', sales team nhận Zalo notification
When: Admin ERP approve-kyc
Then: dealer.is_active = true, email chào mừng gửi
      Dealer login được với credentials
```

**TC-02: Catalog rate limit + anti-scrape**
```
Given: IP không authenticated
When: 31 GET /marketplace/catalog trong 1 phút
Then: Request thứ 31 nhận Cloudflare Turnstile challenge
      Không expose cost/BOM/NVL
      Không expose SP is_for_sale = false
      Không expose product_type = 'raw_material'
```

**TC-03: Tier pricing hiển thị đúng**
```
Given: Dealer tier_current = 'PA-B'
When: GET /marketplace/catalog
Then: Giá hiển thị = list_price * (1 - 5%) — internal calc
      Response KHÔNG chứa discount_pct field
      Response KHÔNG chứa list_price field
When: Dealer logout, xem catalog unauth
Then: Giá hiển thị = list_price (PA-A)
```

**TC-04: Checkout + payment VietQR**
```
Given: Dealer PA-B active, cart có 3 items, inventory đủ
When: POST /marketplace/orders/checkout (payment_method=vietqr)
Then: order_no = MP-2026-XXXXXX
      qr_code trong response (chứa bank info Vua An Toàn + amount + order_no ref)
      Cart xoá
      ERP nhận webhook
      Email xác nhận gửi dealer
```

**TC-05: Credit check block**
```
Given: Dealer có credit_term: credit_limit=50M, outstanding=48M
When: POST /marketplace/orders/checkout (payment_method=credit_term, total=3M)
Then: 402 Payment Required — vượt credit limit
      Order KHÔNG tạo
      Email cảnh báo credit gửi dealer admin
```

**TC-06: Auto tier upgrade cron**
```
Given: Dealer A: rolling_3m_revenue = 165M (avg 55M/tháng > 50M threshold)
       Dealer B: rolling_3m_revenue = 42M (avg 14M < 20M, tier_current=PA-B, grace=NULL)
When: Cron chạy ngày 1 tháng
Then: Dealer A: tier_current → PA-C, email congrats gửi
      Dealer B: tier_grace_until = NOW() + 1 month, email cảnh báo gửi
                tier_current CHƯA thay đổi (còn trong grace)
```

**TC-07: Recurring order auto-create**
```
Given: Dealer setup recurring monthly: Trà Atiso 100kg, payment=bank_transfer
       next_run_at = hôm nay 01:00 VN
When: Cron recurring chạy
Then: Inventory check pass → order created (status=confirmed)
      email "Đơn tự động #MP-... đã tạo" gửi dealer
      next_run_at = hôm nay + 1 month
```

**TC-08: Referral flow + commission**
```
Given: Dealer A (referrer) gửi link giới thiệu cho dealer B email
When: Dealer B signup với referral_code trong link
Then: marketplace_referrals.status = 'signed_up'
When: Admin approve KYC dealer B
Then: referrals.status = 'kyc_approved'
When: Dealer B đặt đơn đầu tiên (total=5M)
Then: referrals.status = 'first_order'
      Dealer A: commission_pending += 5M * 1.5% = 75.000 VND
```

**TC-09: NVL SX không lộ qua marketplace**
```
Given: products table có SP type='raw_material' (NVL sản xuất)
When: GET /marketplace/catalog (authenticated PA-D dealer)
Then: NVL không xuất hiện trong response
When: Dealer thử GET /marketplace/catalog?product_id=<nvl_id>
Then: 404 Not Found (không phải 403 — không leak existence)
```

**TC-10: Multi-user per dealer**
```
Given: Dealer A admin tạo thêm 1 user buyer
When: Buyer login + GET /marketplace/orders/history
Then: Thấy orders của dealer A (đúng RLS)
      KHÔNG thấy orders của dealer B
When: Buyer thử POST /marketplace/recurring-orders
Then: 403 Forbidden (role=buyer không có quyền setup recurring)
```

---

## Cloudflare DNS + Subdomain Setup

```
# DNS record cần thêm (Letri cấu hình Cloudflare):
Type  Name     Content              Proxy
A     supply   <server_ip>          ON (proxied)
CNAME www.supply supply.wecha.vn.  ON

# SSL: Cloudflare Universal SSL tự cấp (free)
# Cookie: domain=supply.wecha.vn (strict, không shared erp.wecha.vn)

# Cloudflare WAF Rules (import JSON):
# Rule 1: Rate limit unauth catalog: 30 req/min → challenge
# Rule 2: Rate limit auth API: 200 req/min → block
# Rule 3: Block datacenter ASN (anti-scrape)
# Rule 4: KYC upload endpoint: whitelist MIME type check
```

---

## Cloudflare R2 Bucket KYC

```
# Bucket: wecha-marketplace-kyc-docs
# Region: APAC (Singapore) — gần VN nhất
# Access: private (không public URL)
# SSE: enabled (server-side encryption)
# Lifecycle: lưu 10 năm (không auto-delete)
# CORS: chỉ supply.wecha.vn origin

# Presigned URL pattern:
# - Upload: PUT presigned, TTL 15 phút, 1 lần dùng
# - View (admin review): GET presigned, TTL 15 phút
# - Mọi GET access ghi KYC_DOC_VIEW vào audit log
```

---

## Cost Cloud ước tính

| Dịch vụ | Cost ước tính | Ghi chú |
|---------|--------------|---------|
| Cloudflare subdomain | Free (cùng zone wecha.vn) | Không tốn thêm |
| Cloudflare R2 KYC storage | ~50-100k VND/tháng | 10GB docs ≈ 15 USD/tháng |
| VNPay merchant fee | 1.1-1.5% per txn | Depends on volume |
| MoMo merchant fee | 1.0-1.5% per txn | Depends on volume |
| GHN API | Free nếu dùng GHN ship | Tính trong phí ship |
| Email transactional | ~50-100k VND/tháng | ~1000 email/tháng SES |
| **Tổng** | **~100-200k VND/tháng** | Tăng theo scale |

---

## Dependency & Blocker

| Blocker | Owner | ETA |
|---------|-------|-----|
| Letri ACK 10 câu hỏi | Letri | Trước tuần 1 |
| VNPay/MoMo merchant account supply.wecha.vn | Letri | Trước tuần 7 |
| GHN business account | Letri | Trước tuần 12 |
| KYC bank account env config | Letri | Trước tuần 7 |
| Cloudflare R2 bucket setup | Letri + C2 | Tuần 1 |
| DNS record supply.wecha.vn | Letri | Trước tuần 15 |
| Migration 0202-0211 không conflict | Opus CEO | Coordinate tuần 1 |
| ADR-0022 AR/AP invoice framework | C4 | Cần done trước tuần 14 |

---

## Coordination Points

### Với C2 Commerce (internal)
- Pattern auth guard: copy từ ADR-0023 B2B Portal, đổi scope + secret
- RLS pattern: `WHERE dealer_id = :jwt_dealer_id` — mandatory mọi query
- Pricing calc: server-side only, tier % là internal constant (không lộ)

### Với C4 Finance
- Invoice auto-gen trigger: event `marketplace.order.confirmed` → C4 invoice service
- Pháp nhân: luôn là **Vua An Toàn** (check memory rule trước khi code)
- MISA push: cùng mapping format đã design ADR-0010

### Với C9 UX/UI
- supply.wecha.vn là Next.js app riêng, không phải page trong erp.wecha.vn
- Dialog + logo: đọc shop_name từ config (memory `feedback_ui_logo_shop_dynamic`)
- Không share cookie với erp.wecha.vn (subdomain isolation)

### Với C14 QA
- Run 10 TC bắt buộc (xem section trên)
- Security audit checklist: anti-scrape catalog, NVL không lộ, RLS isolation
- Performance test: catalog endpoint (public, unauth) phải < 200ms P95

### Với Letri
- Chỉ hỏi 3 loại: feature mới / bug thấy / xoá data thật
- 10 câu hỏi trên → cần Letri trả lời trước tuần 1 để không block
- Tất cả env secret: Letri điền trực tiếp trên server (KHÔNG paste trong chat)

---

## Đề xuất Deploy Wave

| Wave | Scope | Duration |
|------|-------|---------|
| Wave S.1 | Migration DB + schema (không app) | Tuần 1-2 |
| Wave S.2 | Backend API auth + catalog (internal test) | Tuần 3-6 |
| Wave S.3 | Backend API cart + checkout + payment staging | Tuần 7-9 |
| Wave S.4 | Cron jobs + recurring + referral | Tuần 10-11 |
| Wave S.5 | FE supply.wecha.vn staging | Tuần 12-15 |
| Wave S.6 | QA + security audit + production deploy | Tuần 16 |

**Deploy rule:** Theo `feedback_hybrid_deploy_strategy` — CODE THÊM KHÔNG SỬA CŨ + BACKUP+SMOKE mỗi wave + WAVE NHỎ SONG SONG.

---

## Migration coordination note cho Opus

Migration range **0202-0211** đã reserve cho ADR-0025.

Cần verify trước khi C2 bắt đầu:
```sql
-- Chạy trên production:
SELECT MAX(version) FROM drizzle_migrations;
-- Nếu số < 0201 → OK
-- Nếu số > 0201 → coordinate với C2 dùng số tiếp theo thật sự
```

---

## Tham khảo ADR liên quan

- ADR-0023: B2B Portal pattern (5 lớp defense + multi-tenant)
- ADR-0022: AR/AP Aging (invoice + payment)
- ADR-0021: Marketing Automation (email flow pattern)
- ADR-0016: Franchise Manager (credit terms concept)
- ADR-0010: MISA Validator (invoice mapping)
