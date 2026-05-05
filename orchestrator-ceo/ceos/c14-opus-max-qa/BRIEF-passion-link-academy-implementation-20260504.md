# BRIEF: Wecha Academy LMS Public — Implementation Plan

**Date:** 2026-05-03
**ADR:** 0031-wecha-academy-lms-public.md
**Author:** Worker Sonnet 4.6
**Status:** PENDING OPUS APPROVE

---

## 1. Tóm tắt

Wecha Academy là sub-system online học pha chế public (B2C freemium), tách biệt với LMS nội bộ (ADR-0029). Domain `academy.wecha.vn`. Dự kiến 12-16 tuần, 10 bảng DB, 15 REST endpoints.

**MRR target Year 1:** ~34M/tháng (75 Premium + 22 Pro + 4 Mentorship)

---

## 2. Effort & Timeline (12-16 tuần)

### Phase 1 — Foundation (Tuần 1-3)

| Task | CEO | Effort |
|------|-----|--------|
| Migration 0256-0265 (10 bảng) | Worker | 3 ngày |
| NestJS AcademyModule scaffold (auth + users) | Worker | 3 ngày |
| Cloudflare Pages setup + DNS academy.wecha.vn | DevOps/Letri | 1 ngày |
| Cloudflare Stream account + API key | Letri approve | 1 ngày |
| Next.js 14.2 academy frontend scaffold | C9 UX/UI | 3 ngày |

**Deliverable Phase 1:** Đăng ký được, login được, subdomain live

### Phase 2 — Core Learning (Tuần 4-7)

| Task | CEO | Effort |
|------|-----|--------|
| Course + Video CRUD API (endpoints 4.2) | Worker | 4 ngày |
| Video player với Cloudflare Stream signed URL | C9 UX/UI | 3 ngày |
| Progress tracking (endpoint 4.3) | Worker | 2 ngày |
| Subscription + Stripe integration (endpoints 4.4) | Worker | 5 ngày |
| VNPay recurring fallback | Worker | 3 ngày |
| Course listing + player UI | C9 UX/UI | 5 ngày |

**Deliverable Phase 2:** Xem video, upgrade premium, track progress

### Phase 3 — Engagement (Tuần 8-11)

| Task | CEO | Effort |
|------|-----|--------|
| Live session backend + Cloudflare Live | Worker | 4 ngày |
| Live session UI (countdown + join) | C9 UX/UI | 3 ngày |
| Community forum backend (endpoints 4.6) | Worker | 4 ngày |
| Community UI + moderation admin | C9 UX/UI | 5 ngày |
| Digital cert generation (PDF + QR) | Worker | 4 ngày |
| Cert verify public page | C9 UX/UI | 2 ngày |

**Deliverable Phase 3:** Live class, forum, digital cert

### Phase 4 — Marketplace & Growth (Tuần 12-14)

| Task | CEO | Effort |
|------|-----|--------|
| Recipe marketplace backend + moderation | Worker | 4 ngày |
| Recipe marketplace UI | C9 UX/UI | 4 ngày |
| Referral system (endpoints 4.9) | Worker | 2 ngày |
| Email automation (welcome, upgrade nudge, cert ready) | n8n | 3 ngày |
| Revenue dashboard (admin) | C9 UX/UI | 3 ngày |

**Deliverable Phase 4:** Recipe marketplace, referral, email nurture

### Phase 5 — QA & Launch (Tuần 15-16)

| Task | CEO | Effort |
|------|-----|--------|
| 10 test cases pass (xem bên dưới) | C8 QA | 4 ngày |
| Performance test (100 concurrent video stream) | C8 QA | 2 ngày |
| Security audit (auth, tier gate, recipe moderation) | C8 QA | 2 ngày |
| Letri record 15 video free tier | Letri | 2 tuần parallel |
| Soft launch (invite-only 50 users) | All | 2 ngày |
| Public launch | Letri approve | D-Day |

---

## 3. Migration Numbers Reserved

```
0256 — academy_users
0257 — academy_subscriptions
0258 — academy_courses
0259 — academy_videos
0260 — academy_progress
0261 — academy_live_sessions
0262 — academy_community_posts
0263 — academy_recipes_marketplace
0264 — academy_digital_certificates
0265 — academy_referrals
```

**Pre-condition:** 0264 requires lms_certificates (ADR-0029) deployed first.
**Coordinate:** Opus check conflict với C10-C14 migrations trước khi assign số này.

---

## 4. CEO Assignment

| CEO | Trách nhiệm |
|-----|-------------|
| **C5 People** | Curriculum design: thứ tự 100+ video, quiz criteria, cert criteria per course |
| **C9 UX/UI** | Crystal Glass Academy theme cho subdomain, toàn bộ FE pages (player, forum, cert, dashboard) |
| **Worker Sonnet** | Backend NestJS: 10 migrations, 15 endpoints, business logic |
| **Letri** | Record 15 video free tier (batch), approve pricing, host live sessions, Q&A Pro |
| **C8 QA** | 10 test cases + performance + security audit |

**Opus CEO:** Approve migration numbers, merge branches, monitor Wave progress

---

## 5. Cloud Cost Estimate (Monthly)

| Service | Provider | Year 1 Estimate |
|---------|---------|----------------|
| Video storage + CDN | Cloudflare Stream | ~600,000đ/tháng |
| Live streaming | Cloudflare Stream Live | ~450,000đ/tháng |
| Object storage (PDF, images) | Cloudflare R2 | ~350,000đ/tháng |
| Hosting (Pages) | Cloudflare Pages | FREE (unlimited deploys) |
| Email | Resend.com | ~200,000đ/tháng (50k emails) |
| Stripe fee | 2.9% + 9k/transaction | ~2,500,000đ/tháng (at 34M MRR) |
| VNPay fee | ~1.5% | ~500,000đ/tháng |
| **Total cloud** | | **~4,600,000đ/tháng** |

**Net margin tại 34M MRR:** 34M - 4.6M = ~29.4M/tháng (~86%)

---

## 6. Test Cases (10 cases QA)

| # | Test Case | Expected |
|---|-----------|----------|
| TC-01 | Signup free + verify email | Email nhận, login được, tier=free |
| TC-02 | Free user xem video free_only | Video play, progress track |
| TC-03 | Free user cố xem premium video | 403 + upgrade CTA hiện |
| TC-04 | Upgrade Free → Premium qua Stripe | Stripe checkout, webhook update tier |
| TC-05 | Upgrade Premium → Pro | Proration đúng, tier cập nhật ngay |
| TC-06 | Complete 100% khoá → cert generate | Cert tạo, QR verify link đúng |
| TC-07 | Verify QR cert (không cần login) | Trả holder_name, date, valid=true |
| TC-08 | Free user cố post community | 403 frontend + 403 backend (double gate) |
| TC-09 | Upload recipe marketplace | pending_moderation, chưa show public |
| TC-10 | Referral flow: invite friend → reward | Friend signup → referrer nhận 1 tháng premium |

**Extra (nếu còn time):**
- TC-11: Cancel subscription → tier hết sau period_end
- TC-12: Live session join (tier gate + max_attendees check)

---

## 7. Security Checklist

- [ ] Academy JWT secret khác hoàn toàn ERP JWT secret (env var riêng)
- [ ] Cloudflare Stream signed URL expire 4h (không dùng permanent URL)
- [ ] Recipe moderation PHẢI có human review (không auto-approve)
- [ ] `academy_users` không expose `customers` data (tách bạch)
- [ ] Rate limit signup endpoint (5 req/phút per IP) chống spam
- [ ] Cert `qr_verify_token` là UUID random, không predictable
- [ ] KHÔNG log Stripe webhook payload raw (có thể có card data)
- [ ] `live_stream_key` trong `academy_live_sessions` phải ENCRYPTED at rest

---

## 8. Coordination Notes

### C5 People cần provide trước Phase 2:
1. Danh sách 100+ video với thứ tự học
2. Tiêu chí hoàn thành từng khoá (% watched + quiz score?)
3. Certificate criteria: khoá nào cần quiz, khoá nào chỉ cần watch?

### C9 UX/UI cần design trước Phase 2:
1. Academy homepage (khác ERP)
2. Video player page (Crystal Glass + matcha green)
3. Subscription upgrade flow (pricing page → checkout → success)
4. Community forum layout
5. Digital cert template (printable PDF design)

### Letri cần confirm trước kickoff:
1. Approval pricing tiers (199k/499k/2M đúng chưa?)
2. Domain: `academy.wecha.vn` hay `learn.passionlink.vn`?
3. Khi nào sẵn sàng record 15 video free tier đầu tiên?
4. Live session schedule: mấy lần/tháng, ngày nào?

---

## 9. Wave 5 Prep (Cambodia/Laos — không làm ngay)

Các field đã chuẩn bị cho Wave 5 (KHÔNG implement ngay):
- `academy_users.country_code` + `currency` + `locale`
- `academy_subscriptions.currency` (USD/KHR/LAK ready)
- `academy_videos.transcript_en` (tiếng Anh cho sub Wave 5)
- `academy_recipes_marketplace.currency`
- Stripe đã multi-currency native (không cần thay đổi gateway)

**Estimate Wave 5:** +4 tuần (dịch content + bản địa hoá UI + ABA Pay Cambodia)

---

## 10. Blockers cần Letri OK trước kickoff

1. Xác nhận pricing tiers (OK với 199k/499k/2M?)
2. Domain quyết định: `academy.wecha.vn` hay `learn.passionlink.vn`?
3. Approve budget cloud ~4.6M/tháng
4. Stripe account setup (cần CMND/GPKD để verify)
5. Lịch record video (suggest: batch 5 video/ngày x 3 ngày = 15 video launch)

---

*Brief này được Opus CEO review + ghi vào TASK_LOG khi approve kickoff.*
