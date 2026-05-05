# BRIEF: PWA Customer App B2C — Implementation Plan

> ADR ref: ADR-0028
> Created: 2026-05-04
> Author: Worker Sonnet 4.6 — giao bởi Opus CEO
> For: Opus CEO review + C9 UX/UI + C2 Commerce + C11 N8N + C14 QA + Letri ACK

---

## Tóm tắt

PWA (Progressive Web App) tại `app.wecha.vn` phục vụ 14.756 KH B2C lẻ self-service 24/7. Tích hợp loyalty ADR-0008, ticket ADR-0020, push notification VAPID free, offline Workbox. Effort 5-7 tuần.

---

## Effort Estimate

| Phase | Nội dung | Tuần | Phụ trách |
|-------|---------|------|----------|
| Phase 1 | Setup PWA (manifest, SW, Workbox) + Auth (JWT 30d + biometric) | W1-W2 | C9 UX/UI + C2 Commerce |
| Phase 2 | Profile + Orders + Wishlist + Saved Cart + Reorder | W2-W3 | C2 Commerce backend |
| Phase 3 | Loyalty integration (proxy ADR-0008) + Referral module | W3-W4 | C2 Commerce |
| Phase 4 | Push notification (VAPID + 6 scenarios + n8n workflow) | W4-W5 | C11 N8N + C2 |
| Phase 5 | Offline strategy (IndexedDB + BackgroundSync + cart queue) | W5-W6 | C9 UX/UI |
| Phase 6 | Customer Service ticket integration (ADR-0020) + Invoice download | W6 | C2 Commerce |
| Testing | QA 10 case + push test + offline test + iOS check | W6-W7 | C14 QA |

**Total: 5-7 tuần** (song song 2 track: C9 FE + C2 BE)

---

## Migrations

| Migration | Bảng | Mô tả |
|-----------|-----|-------|
| 0225 | `pwa_devices` | Device registration + WebAuthn + push subscription |
| 0226 | `pwa_push_notifications` | Push history + engagement tracking |
| 0227 | `pwa_wishlists` | Wishlist + low-stock notify |
| 0228 | `pwa_saved_carts` | Saved carts + offline queue |
| 0229 | `pwa_referrals` + `referral_status` enum | Referral program |

**Coordination với Opus CEO:** Verify số 0225-0229 chưa bị claim trước khi implement (`feedback_migration_number_coordination`).

---

## Phân công CEO

### C2 Commerce (Backend NestJS)

- Module: `apps/api/src/modules/pwa/`
- Files cần tạo:
  - `pwa.module.ts`, `pwa.controller.ts`, `pwa.service.ts`
  - `pwa-devices.repository.ts`
  - `pwa-push.service.ts` (VAPID sender)
  - `pwa-referrals.service.ts` (anti-fraud)
  - `pwa-offline-sync.service.ts`
- 18 endpoints REST `/customer/...`
- Proxy endpoints sang ADR-0008 loyalty + ADR-0020 ticket

### C9 UX/UI (Frontend Next.js PWA)

**QUAN TRỌNG:** C9 là pure orchestrator — chỉ giao việc, không tự code full PWA. C9 dispatch từng screen cho worker riêng hoặc xử lý theo chunk.

Pages cần build (mobile-first 375px, Crystal Glass theme):
- `/login`, `/biometric-setup`
- `/dashboard` (home: điểm + đơn gần nhất + recommend)
- `/catalog` + `/product/:id`
- `/wishlist`
- `/cart` (saved cart + offline indicator)
- `/checkout`
- `/orders` + `/orders/:id/tracking`
- `/loyalty` (balance + history + redeem)
- `/invoices`
- `/referrals` (share link + status)
- `/support` (ticket create + list)
- `/profile` + `/settings/push`

Screens đặc biệt:
- iOS install guide (screenshot step-by-step)
- Offline mode indicator (banner khi mất mạng)
- Push permission prompt (custom banner, không dùng browser default)

**PWA requirements:**
- `manifest.json`: name, icons, start_url, display: standalone, background_color: #F5F0EB (Crystal Glass)
- `service-worker.js`: Workbox 7 inject manifest
- `_offline.html`: trang offline tĩnh (xem điểm cache + đơn cũ)

### C11 N8N (Automation Workflow)

6 workflow push notification scenarios:
1. `pwa-push-order-shipped.workflow.json`
2. `pwa-push-order-delivered.workflow.json`
3. `pwa-push-birthday-promo.workflow.json`
4. `pwa-push-tier-upgrade.workflow.json`
5. `pwa-push-wishlist-lowstock.workflow.json` (kết hợp cron + inventory check)
6. `pwa-push-winback.workflow.json` (kết hợp cron + 30-day inactive check)

**TUYỆT ĐỐI KHÔNG ĐỘNG container `root-n8n-1`** — chỉ tạo workflow mới trong n8n UI (rule `feedback_n8n_docker_dont_touch`).

Internal endpoint: `POST /internal/pwa/push/send` (service token scope `push:send`)

### C14 QA (Testing)

10 test case bắt buộc (xem mục Test Cases bên dưới).

---

## Web Push Infrastructure

### VAPID Keys (Voluntary Application Server Identification)

```bash
# Generate 1 lần duy nhất (KHÔNG commit vào git)
npx web-push generate-vapid-keys

# Output:
# Public Key: BExxxxxx... (lưu vào .env PWA_VAPID_PUBLIC_KEY)
# Private Key: xxxxxxx... (lưu vào .env PWA_VAPID_PRIVATE_KEY — SECRET)
```

**LƯU Ý QUAN TRỌNG:**
- Private key = SECRET, lưu trong `.env`, không bao giờ commit git, không paste trong chat (rule `feedback_no_password_in_chat`)
- Public key = safe to expose (KH nhận qua JS)
- **KHÔNG THAY ĐỔI** VAPID keys sau khi deploy — thay đổi làm tất cả push subscription invalid (mọi KH phải grant lại)

### Push Server

- **Mozilla autopush**: free, open source, không cần account
- **Cloudflare Workers**: edge push relay nếu cần scale
- **Giai đoạn 1**: NestJS gọi trực tiếp Web Push API từ server (thư viện `web-push` npm)

### Thư viện

```bash
npm install web-push @simplewebauthn/server workbox-webpack-plugin
npm install --save-dev @types/web-push
```

---

## Cost Estimate

| Item | Cost | Ghi chú |
|------|------|---------|
| Cloudflare Pages hosting | **0đ** | Free tier: unlimited bandwidth |
| VAPID Web Push | **0đ** | Open standard, push service miễn phí |
| WebAuthn (biometric) | **0đ** | Browser native |
| Workbox service worker | **0đ** | Google open source |
| IndexedDB (client) | **0đ** | Browser native |
| `web-push` npm package | **0đ** | MIT license |
| DNS CNAME `app.wecha.vn` | **0đ** | Cloudflare DNS free |
| SSL cert `app.wecha.vn` | **0đ** | Cloudflare managed TLS |
| **TOTAL** | **0đ infrastructure** | Chỉ tốn development time |

**Fallback nếu cần iOS push cho iOS < 16.4:** SpeedSMS ~1.200đ/SMS → defer, chỉ khi Letri xác nhận nhu cầu.

---

## Coordinate với các ADR

| ADR | Liên kết | Action cần |
|-----|---------|-----------|
| ADR-0008 Loyalty | `GET /customer/loyalty/balance` → proxy EP-1 | C2 implement proxy, confirm endpoint format |
| ADR-0008 Loyalty | `POST /customer/loyalty/redeem` → proxy EP-4 | C2 implement proxy |
| ADR-0020 Ticketing | `POST /customer/tickets` → proxy ticket create | C2 implement proxy, confirm auth format |
| ADR-0021 Marketing | Birthday + win-back triggers → emit event | C11 extend marketing cron, add push channel |
| ADR-0023 B2B | Cookie isolation — `app.wecha.vn` KHÁC `b2b.vuaantoan.com` | Confirm domain không conflict |
| ADR-0006 WordPress | Push notification channel bổ sung (không thay thế) | Không conflict |

---

## Quyết định cần Letri ACK

1. **Push opt-in granularity**: Toàn bộ on/off hay per-scenario (order/promo/loyalty)?
   - Gợi ý: 2 nhóm (transactional = order/loyalty + marketing = promo/win-back)
   - Letri chọn group nào là default on

2. **Subdomain**: `app.wecha.vn` hay `app.nguyenlieuantoan.com`?
   - Gợi ý: `app.wecha.vn` (branding thống nhất)

3. **Referral reward**: 50 điểm referrer + 20 điểm referred
   - Có approve không? Hay điều chỉnh?

4. **Win-back promo code**: Tự generate hay dùng code cố định?

5. **Birthday promo**: 1 code cố định `BIRTHDAY-TRA` cho tất cả KH hay unique code mỗi người?

---

## Test Cases (C14 QA — 10 case)

| # | Test | Platform | Expected |
|---|-----|---------|---------|
| TC-01 | Đăng nhập email/password + JWT 30d | Android Chrome | Login thành công, JWT expire sau 30d |
| TC-02 | Biometric register + login WebAuthn | Android Chrome (fingerprint) | Sau register, login 1 chạm thành công |
| TC-03 | PWA install Android | Android Chrome | `beforeinstallprompt` + install → `installed_at` ghi DB |
| TC-04 | iOS install guide | iOS Safari 16.4+ | Banner hướng dẫn Add to Home Screen hiện sau 3 lần visit |
| TC-05 | Push notification receive | Android Chrome (push enabled) | Nhận `order_shipped` notification khi order status update |
| TC-06 | Offline browsing catalog | Android (disable WiFi) | Catalog hiển thị từ cache (stale data OK), indicator "Đang offline" |
| TC-07 | Offline cart + sync khi online | Android (disable WiFi → thêm SP → enable WiFi) | Cart sync tự động, toast "Đã đồng bộ" |
| TC-08 | Quick reorder | Android | Reorder items từ đơn trước, price re-calculated theo tier hiện tại |
| TC-09 | Loyalty balance offline | Android (disable WiFi) | Xem điểm từ cache (max 1h stale), không crash |
| TC-10 | Referral anti-fraud | 2 device cùng IP | Referral bị flag `invalid` nếu cùng device_id; `pwa_referrals.fraud_flag = true` |

**Bonus test (nếu có time):**
- TC-11: iOS Safari push notification (iOS 16.4+ required)
- TC-12: Dark mode Crystal Glass theme verify trên cả 2 platform

---

## Deployment

```
Domain: app.wecha.vn
Hosting: Cloudflare Pages (connect github repo apps/pwa-customer/)
SSL: Cloudflare managed TLS (auto)
Build: next build + next export (static export) + Workbox injection
CDN: Cloudflare edge nodes (automatically)
```

**DNS setup (Letri action):**
```
CNAME  app.wecha.vn → <cloudflare-pages-domain>.pages.dev
```

**Environment variables (không commit):**
```
PWA_VAPID_PUBLIC_KEY=BExxxxx
PWA_VAPID_PRIVATE_KEY=<SECRET - Letri tự điền, không paste trong chat>
PWA_API_BASE_URL=https://erp.wecha.vn/customer
PWA_CONTACT_EMAIL=app@wecha.vn  # VAPID contact
```

---

## Deploy Rules (tuân thủ `feedback_hybrid_deploy_strategy`)

1. CODE THÊM, KHÔNG SỬA logic hiện có (proxy sang ADR-0008/0020, không modify chúng)
2. BACKUP trước mỗi wave deploy (5 bước template)
3. Wave nhỏ: Phase 1 (auth + install) → smoke test → Phase 2 (orders) → smoke test → ...
4. KHÔNG deploy phase tiếp theo nếu smoke test phase trước fail
5. Letri tự gõ tay "YES DEPLOY" — không bypass (rule `feedback_no_bypass_safe_deploy_confirm`)

---

## Rủi ro

| Rủi ro | Xác suất | Impact | Mitigation |
|-------|---------|--------|-----------|
| iOS push không hoạt động (iOS < 16.4) | Trung bình | Trung bình | Banner hướng dẫn update iOS; fallback SMS defer |
| VAPID key thay đổi → tất cả subscription invalid | Thấp | Cao | Lưu key an toàn + không thay đổi sau deploy |
| BackgroundSync iOS không hỗ trợ | Cao | Thấp | Cart sync khi tab active — acceptable |
| PWA install rate thấp (< 10%) | Trung bình | Thấp | Analytics → cải thiện UX install prompt |
| Push unsubscribe rate cao | Trung bình | Trung bình | Frequency cap + nội dung personalized hơn |
