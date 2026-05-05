# ADR-0031: Wecha Academy — LMS Public Online (Freemium + Digital Cert)

**Status:** PROPOSED
**Date:** 2026-05-03
**Author:** Worker Sonnet 4.6
**Stakeholder:** Letri (GV chính, Passion Link since 2009), C5 People, C9 UX/UI
**Linked ADRs:**
- ADR-0029 (LMS Workflow Automation — internal pipeline tư vấn → cert)
- ADR-0011 (Mobile App NV CN — B2B internal, khác đối tượng)
- ADR-0028 (PWA Customer App B2C)
- ADR-0016 (Franchise Manager — synergy học viên → mở quán)

---

## 1. Bối cảnh

### 1.1 Business context

Passion Link là brand đào tạo pha chế của Vua An Toàn Group, hoạt động từ 2009 với Letri là giảng viên chính. Sau 15 năm đào tạo offline (45 khoá, avg 30-70M/học viên), C5 đề xuất mở rộng lên online:

**Vấn đề hiện tại:**
- Đào tạo offline bị giới hạn địa lý (HCM), capacity ~5-10 HV/lớp, 2-3 khoá/tháng
- Không có kênh nurture học viên trước khi đăng ký khoá offline 30M
- Cạnh tranh từ Kyna.vn, Udemy VN, KatieFoodChannel ngày càng nhiều
- Letri có thể scale giá trị kiến thức qua video mà không cần có mặt thực

**Cơ hội:**
- 200+ recipe + kỹ thuật pha chế độc quyền của Letri chưa được số hoá
- Funnel tự nhiên: Free online learner → Premium → Offline intensive → Nhượng quyền
- Market: ~500K người VN quan tâm F&B/mở quán 2024 (Google Trends)
- Wave 5: Cambodia + Laos market via English subtitles

### 1.2 Phân biệt với ADR-0029 (LMS internal)

| Chiều | ADR-0029 (Internal) | ADR-0031 (Public Academy) |
|-------|--------------------|-----------------------------|
| Đối tượng | Học viên đăng ký khoá offline | Bất kỳ ai có internet |
| Giao dịch | Thanh toán offline, deposit | Subscription SaaS recurring |
| Content | Khoá học chuyên sâu 3-120h | Video ngắn 5-15 phút |
| Cert | Certificate giấy + QR | Digital cert NFT-ready |
| Scope | Internal ERP sub-module | Sub-system độc lập |
| Domain | erp.wecha.vn (admin) | academy.wecha.vn |
| DB link | Chia sẻ customers + lms_certificates | academy_users tách biệt |

### 1.3 Vấn đề kỹ thuật cần giải quyết

1. `academy_users` PHẢI tách khỏi `customers` (học viên online không nhất thiết mua nguyên liệu)
2. Billing subscription recurring cần payment gateway hỗ trợ auto-debit (VNPay recurring HOẶC Stripe)
3. Video hosting không thể dùng YouTube public — bảo vệ premium content
4. Digital cert QR verify phải link với `lms_certificates` table (ADR-0029) để tương thích hệ thống
5. Bandwidth free tier cần rate limit (Cloudflare Stream có giới hạn egress)
6. Multi-currency chuẩn bị cho Cam/Lào Wave 5

---

## 2. Quyết định

### 2.1 Kiến trúc tổng thể

Wecha Academy là **sub-system độc lập** với:

```
academy.wecha.vn (Next.js 14.2 + Cloudflare Pages)
        │
        ├── Video CDN: Cloudflare Stream (adaptive bitrate, signed URL)
        ├── Live: Cloudflare Stream Live (backup: Daily.co)
        ├── Auth: Academy JWT riêng (không dùng chung ERP JWT)
        ├── Billing: Stripe Subscriptions (primary) + VNPay recurring (VN fallback)
        ├── Community: Custom forum (tích hợp Next.js, không embed Discourse)
        └── API: erp.wecha.vn/api/academy/* (NestJS module mới)
```

### 2.2 Pricing tiers (chính thức)

| Tier | Giá/tháng | Giá/năm | Nội dung |
|------|-----------|---------|---------|
| **Free** | 0đ | 0đ | 10-15 video intro + community read-only + 1 live replay/quý |
| **Premium** | 199,000đ | 1,990,000đ (~17% giảm) | 100+ video + community full + 1 live/tháng + Q&A thread |
| **Pro** | 499,000đ | 4,990,000đ (~17% giảm) | + Q&A direct Letri (24h response) + cert digital + 4 live/tháng + recipe feedback |
| **Mentorship** | 2,000,000đ | N/A (tháng-tháng) | + 1-on-1 monthly 60min + review business plan + priority cert |

### 2.3 Funnel chuyển đổi

```
Free learner (100%)
    │
    ├─ 15% → Premium (199k/tháng)
    │           │
    │           ├─ 30% → Pro (499k/tháng)
    │           │            │
    │           │            ├─ 20% → Mentorship (2M/tháng)
    │           │            │               │
    │           │            │               └─ 30% → Offline Incubator (30-70M)
    │           │            └─ 10% → Nhượng quyền lead
    │           └─ Direct upgrade after cert
    └─ 5% → Referral pipeline (giới thiệu 1 người free 1 tháng Premium)
```

**Target Year 1:**
- 500 Free → 75 Premium → 22 Pro → 4 Mentorship
- MRR Year 1: 75×199k + 22×499k + 4×2M = ~14.9M + 11M + 8M = ~34M/tháng
- ARR Year 1: ~408M (không tính Offline upsell)

---

## 3. Schema Design (10 bảng)

**Namespace:** `academy_*` (tách biệt với `lms_*` của ADR-0029)
**Migration range:** 0256-0265

### 3.1 `academy_users`

```sql
-- Migration: 0256
CREATE TABLE academy_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  -- Link optional với customers (nếu học viên cũng mua sản phẩm)
  customer_id UUID REFERENCES customers(id),
  email VARCHAR(255) NOT NULL,
  email_verified_at TIMESTAMP WITH TIME ZONE,
  phone VARCHAR(20),
  full_name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  -- Auth riêng (KHÔNG dùng users table của ERP)
  password_hash VARCHAR(255) NOT NULL,
  oauth_provider VARCHAR(30),          -- google|facebook|zalo
  oauth_id VARCHAR(255),
  -- Location cho Wave 5 multi-currency
  country_code CHAR(2) DEFAULT 'VN',
  currency VARCHAR(3) DEFAULT 'VND',
  locale VARCHAR(10) DEFAULT 'vi',
  timezone VARCHAR(50) DEFAULT 'Asia/Ho_Chi_Minh',
  -- Subscription link
  current_tier VARCHAR(20) DEFAULT 'free',  -- free|premium|pro|mentorship
  tier_valid_until TIMESTAMP WITH TIME ZONE,  -- NULL = free forever
  -- Referral
  referral_code VARCHAR(20) UNIQUE,
  referred_by UUID REFERENCES academy_users(id),
  -- Meta
  is_active BOOLEAN DEFAULT TRUE,
  last_login_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

CREATE INDEX idx_academy_users_tenant ON academy_users(tenant_id);
CREATE INDEX idx_academy_users_email ON academy_users(tenant_id, email);
CREATE INDEX idx_academy_users_tier ON academy_users(tenant_id, current_tier);
CREATE INDEX idx_academy_users_customer ON academy_users(customer_id) WHERE customer_id IS NOT NULL;
```

### 3.2 `academy_subscriptions`

```sql
-- Migration: 0257
CREATE TABLE academy_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES academy_users(id),
  tier VARCHAR(20) NOT NULL,                -- premium|pro|mentorship
  billing_cycle VARCHAR(10) DEFAULT 'monthly',  -- monthly|yearly
  -- Pricing snapshot (immutable tại thời điểm mua)
  price_amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'VND',
  -- Payment gateway
  gateway VARCHAR(20) NOT NULL,             -- stripe|vnpay
  gateway_subscription_id VARCHAR(255),     -- Stripe sub ID hoặc VNPay token
  gateway_customer_id VARCHAR(255),         -- Stripe customer ID
  -- Lifecycle
  status VARCHAR(20) DEFAULT 'active',      -- active|past_due|canceled|paused|trialing
  trial_end_at TIMESTAMP WITH TIME ZONE,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  canceled_at TIMESTAMP WITH TIME ZONE,
  cancel_reason TEXT,
  -- Promo
  coupon_code VARCHAR(50),
  discount_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_academy_subs_user ON academy_subscriptions(user_id);
CREATE INDEX idx_academy_subs_status ON academy_subscriptions(tenant_id, status);
CREATE INDEX idx_academy_subs_period_end ON academy_subscriptions(current_period_end)
  WHERE status = 'active';
```

### 3.3 `academy_courses`

```sql
-- Migration: 0258
CREATE TABLE academy_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  slug VARCHAR(255) NOT NULL,               -- URL-friendly, unique
  title VARCHAR(500) NOT NULL,
  short_description TEXT,
  long_description TEXT,
  thumbnail_url TEXT,
  trailer_video_url TEXT,                   -- Cloudflare Stream video ID (public)
  -- Access control
  min_tier VARCHAR(20) DEFAULT 'free',      -- free|premium|pro|mentorship
  -- Metadata
  level VARCHAR(20) DEFAULT 'beginner',     -- beginner|intermediate|advanced
  tags TEXT[],                              -- ['tra-sua', 'kinh-doanh', 'pha-che']
  instructor_name VARCHAR(255) DEFAULT 'Letri',
  language VARCHAR(10) DEFAULT 'vi',
  -- Stats (denormalized for performance)
  video_count INTEGER DEFAULT 0,
  total_duration_seconds INTEGER DEFAULT 0,
  enrolled_count INTEGER DEFAULT 0,
  avg_rating DECIMAL(3,2),
  -- Offline upsell link
  offline_course_id UUID REFERENCES courses(id),  -- link ADR-0029 course
  -- Ordering
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, slug)
);

CREATE INDEX idx_academy_courses_tenant ON academy_courses(tenant_id, is_published);
CREATE INDEX idx_academy_courses_tier ON academy_courses(tenant_id, min_tier)
  WHERE is_published = TRUE;
```

### 3.4 `academy_videos`

```sql
-- Migration: 0259
CREATE TABLE academy_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  course_id UUID NOT NULL REFERENCES academy_courses(id) ON DELETE CASCADE,
  video_no INTEGER NOT NULL,                -- thứ tự trong khoá (1, 2, 3...)
  title VARCHAR(500) NOT NULL,
  description TEXT,
  -- Cloudflare Stream
  cf_stream_uid VARCHAR(255),              -- Cloudflare Stream video UID
  cf_stream_status VARCHAR(30),            -- queued|inprogress|ready|error
  duration_seconds INTEGER,
  thumbnail_url TEXT,
  -- Transcript
  transcript_vi TEXT,                       -- tiếng Việt
  transcript_en TEXT,                       -- tiếng Anh (Wave 5)
  -- Access
  min_tier VARCHAR(20) DEFAULT 'free',
  is_preview BOOLEAN DEFAULT FALSE,         -- TRUE = free xem dù tier
  -- Stats
  view_count INTEGER DEFAULT 0,
  avg_completion_pct DECIMAL(5,2),
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(course_id, video_no)
);

CREATE INDEX idx_academy_videos_course ON academy_videos(course_id, sort_order)
  WHERE is_published = TRUE;
CREATE INDEX idx_academy_videos_cf_uid ON academy_videos(cf_stream_uid)
  WHERE cf_stream_uid IS NOT NULL;
```

### 3.5 `academy_progress`

```sql
-- Migration: 0260
CREATE TABLE academy_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES academy_users(id),
  video_id UUID NOT NULL REFERENCES academy_videos(id),
  course_id UUID NOT NULL REFERENCES academy_courses(id),
  -- Tracking
  watched_seconds INTEGER DEFAULT 0,
  total_seconds INTEGER,                    -- copy từ video lúc xem
  completion_pct DECIMAL(5,2) GENERATED ALWAYS AS (
    CASE WHEN total_seconds > 0
    THEN LEAST(100, ROUND((watched_seconds::DECIMAL / total_seconds) * 100, 2))
    ELSE 0 END
  ) STORED,
  completed BOOLEAN DEFAULT FALSE,          -- TRUE khi completion_pct >= 90
  completed_at TIMESTAMP WITH TIME ZONE,
  last_position_seconds INTEGER DEFAULT 0, -- resume từ đây
  -- Audit
  first_watched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_watched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, video_id)
);

CREATE INDEX idx_academy_progress_user ON academy_progress(user_id, course_id);
CREATE INDEX idx_academy_progress_video ON academy_progress(video_id);
-- Partial index cho completion tracking
CREATE INDEX idx_academy_progress_completed ON academy_progress(user_id, course_id)
  WHERE completed = TRUE;
```

### 3.6 `academy_live_sessions`

```sql
-- Migration: 0261
CREATE TABLE academy_live_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  host_name VARCHAR(255) DEFAULT 'Letri',
  -- Scheduling
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER DEFAULT 90,
  -- Access
  min_tier VARCHAR(20) DEFAULT 'premium',   -- premium|pro|mentorship
  max_attendees INTEGER DEFAULT 100,
  -- Live streaming
  provider VARCHAR(20) DEFAULT 'cloudflare_live',  -- cloudflare_live|daily_co
  live_stream_key TEXT,                     -- ENCRYPTED — không log
  live_playback_url TEXT,
  live_room_url TEXT,                       -- Daily.co room URL nếu dùng
  -- Recording
  recording_available BOOLEAN DEFAULT FALSE,
  cf_recording_uid VARCHAR(255),            -- Cloudflare Stream recording UID
  recording_url TEXT,
  recording_available_for VARCHAR(20) DEFAULT 'pro',  -- premium|pro|mentorship
  -- Attendees (JSONB cho performance — tối đa 500 attendees)
  joined_users JSONB DEFAULT '[]',          -- [{user_id, joined_at, left_at}]
  attendee_count INTEGER DEFAULT 0,
  -- Status
  status VARCHAR(20) DEFAULT 'scheduled',   -- scheduled|live|ended|canceled
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_academy_live_tenant ON academy_live_sessions(tenant_id, status);
CREATE INDEX idx_academy_live_scheduled ON academy_live_sessions(scheduled_at)
  WHERE status IN ('scheduled', 'live');
```

### 3.7 `academy_community_posts`

```sql
-- Migration: 0262
CREATE TABLE academy_community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES academy_users(id),
  parent_id UUID REFERENCES academy_community_posts(id),  -- NULL = top-level post, có giá trị = reply
  -- Content
  category VARCHAR(50) DEFAULT 'general',   -- general|recipe|question|feedback|showcase
  title VARCHAR(500),                       -- NULL cho reply
  content TEXT NOT NULL,
  -- Attachments
  attachments JSONB DEFAULT '[]',           -- [{url, type, name}]
  -- Linked recipe (nếu post về recipe)
  recipe_id UUID REFERENCES academy_recipes_marketplace(id),
  -- Moderation
  is_pinned BOOLEAN DEFAULT FALSE,
  is_moderated BOOLEAN DEFAULT FALSE,       -- FALSE = pending moderation (nếu chưa verify)
  moderated_by UUID REFERENCES users(id),  -- ERP user (admin/mod)
  moderated_at TIMESTAMP WITH TIME ZONE,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP WITH TIME ZONE,
  -- Engagement
  like_count INTEGER DEFAULT 0,
  reply_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  -- Access (read-only cho Free)
  min_reply_tier VARCHAR(20) DEFAULT 'free',  -- free = read-only, premium = reply allowed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_academy_posts_tenant ON academy_community_posts(tenant_id, category)
  WHERE is_deleted = FALSE;
CREATE INDEX idx_academy_posts_user ON academy_community_posts(user_id);
CREATE INDEX idx_academy_posts_parent ON academy_community_posts(parent_id)
  WHERE parent_id IS NOT NULL;
CREATE INDEX idx_academy_posts_moderation ON academy_community_posts(tenant_id, is_moderated)
  WHERE is_moderated = FALSE AND is_deleted = FALSE;
```

### 3.8 `academy_recipes_marketplace`

```sql
-- Migration: 0263
CREATE TABLE academy_recipes_marketplace (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  creator_id UUID NOT NULL REFERENCES academy_users(id),
  -- Content
  title VARCHAR(500) NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  -- Recipe content (encrypted nếu is_premium)
  ingredients JSONB,                        -- [{name, quantity, unit, note}]
  steps JSONB,                             -- [{step_no, instruction, image_url, duration_min}]
  video_url TEXT,                           -- optional demo video
  -- Pricing
  price_type VARCHAR(20) DEFAULT 'free',    -- free|paid
  price_amount DECIMAL(12,2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'VND',
  -- Moderation (quan trọng — chặn leak NL bí mật)
  moderation_status VARCHAR(20) DEFAULT 'pending',  -- pending|approved|rejected
  moderation_note TEXT,
  moderated_by UUID REFERENCES users(id),
  moderated_at TIMESTAMP WITH TIME ZONE,
  -- Stats
  download_count INTEGER DEFAULT 0,
  purchase_count INTEGER DEFAULT 0,
  avg_rating DECIMAL(3,2),
  rating_count INTEGER DEFAULT 0,
  -- Revenue share
  revenue_share_pct DECIMAL(5,2) DEFAULT 70,  -- 70% cho creator, 30% platform
  total_earned DECIMAL(12,2) DEFAULT 0,
  -- Access
  min_view_tier VARCHAR(20) DEFAULT 'free',  -- free = xem metadata, premium = xem ingredients
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_academy_recipes_tenant ON academy_recipes_marketplace(tenant_id, moderation_status)
  WHERE is_published = TRUE;
CREATE INDEX idx_academy_recipes_creator ON academy_recipes_marketplace(creator_id);
CREATE INDEX idx_academy_recipes_price ON academy_recipes_marketplace(tenant_id, price_type)
  WHERE is_published = TRUE AND moderation_status = 'approved';
```

**Bảo mật NL bí mật:** Recipe marketplace PHẢI qua moderation trước khi approve. Mod check xem recipe có leak NL sản xuất Wecha không (ref: security memory — NL sản xuất KHÔNG leak POS/public).

### 3.9 `academy_digital_certificates`

```sql
-- Migration: 0264
CREATE TABLE academy_digital_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES academy_users(id),
  course_id UUID NOT NULL REFERENCES academy_courses(id),
  -- Link với ADR-0029 lms_certificates (nếu học viên upgrade offline)
  lms_certificate_id UUID REFERENCES lms_certificates(id),
  -- Certificate type
  cert_type VARCHAR(30) DEFAULT 'ACADEMY_ONLINE',  -- ACADEMY_ONLINE|ACADEMY_OFFLINE_LINKED
  -- Certificate data (immutable tại thời điểm cấp)
  cert_number VARCHAR(50) UNIQUE,           -- Pattern: WCA-YYYY-NNNNNN (WCA = Wecha Academy)
  holder_name VARCHAR(255) NOT NULL,
  course_title VARCHAR(500) NOT NULL,
  completion_date DATE NOT NULL,
  completion_pct DECIMAL(5,2),              -- % hoàn thành khoá
  score DECIMAL(5,2),                       -- NULL nếu không có quiz
  grade VARCHAR(5),                         -- A/B/C/D hoặc NULL
  instructor_name VARCHAR(255) DEFAULT 'Letri',
  issued_by VARCHAR(255) DEFAULT 'Wecha Academy — Passion Link',
  -- QR Verify
  qr_verify_token VARCHAR(100) UNIQUE NOT NULL,  -- random UUID used in QR
  qr_verify_url TEXT,                       -- https://academy.wecha.vn/verify/<token>
  -- PDF
  pdf_url TEXT,                             -- Cloudflare R2 URL
  -- Revocation (trường hợp gian lận)
  is_revoked BOOLEAN DEFAULT FALSE,
  revoked_at TIMESTAMP WITH TIME ZONE,
  revoke_reason TEXT,
  issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_academy_certs_user ON academy_digital_certificates(user_id);
CREATE INDEX idx_academy_certs_course ON academy_digital_certificates(course_id);
CREATE INDEX idx_academy_certs_token ON academy_digital_certificates(qr_verify_token);
CREATE INDEX idx_academy_certs_number ON academy_digital_certificates(cert_number);
```

### 3.10 `academy_referrals`

```sql
-- Migration: 0265
CREATE TABLE academy_referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  referrer_id UUID NOT NULL REFERENCES academy_users(id),  -- người giới thiệu
  referred_id UUID REFERENCES academy_users(id),           -- người được giới thiệu (sau khi signup)
  -- Tracking
  referral_code VARCHAR(20) NOT NULL,
  referred_email VARCHAR(255),              -- email khi invite (trước khi signup)
  status VARCHAR(20) DEFAULT 'pending',    -- pending|signed_up|rewarded|expired
  -- Reward
  reward_type VARCHAR(20) DEFAULT 'free_premium_month',  -- free_premium_month|discount
  reward_value INTEGER DEFAULT 1,          -- số tháng free hoặc % giảm
  reward_applied_at TIMESTAMP WITH TIME ZONE,
  -- Expiry
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '30 days',
  signed_up_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_academy_referrals_referrer ON academy_referrals(referrer_id);
CREATE INDEX idx_academy_referrals_code ON academy_referrals(referral_code);
CREATE INDEX idx_academy_referrals_status ON academy_referrals(tenant_id, status)
  WHERE status NOT IN ('rewarded', 'expired');
```

---

## 4. REST API Endpoints (15 endpoints)

### 4.1 Authentication

```
POST /academy/auth/signup
  Body: { email, password, full_name, referral_code? }
  Response: { user, access_token, refresh_token }
  Note: Tạo referral_code tự động, gửi email verify

POST /academy/auth/login
  Body: { email, password } | { oauth_provider, oauth_code }
  Response: { user, access_token, refresh_token, tier }
```

### 4.2 Course & Video

```
GET /academy/courses?free_only=true&level=beginner&page=1&limit=20
  Auth: optional (public endpoint nhưng trả tier info nếu có token)
  Response: { courses[], pagination }
  Gate: Không gate — ai cũng xem được metadata

GET /academy/courses/:slug
  Auth: optional
  Response: { course, videos (metadata only), progress? (nếu auth) }

GET /academy/videos/:id
  Auth: required
  Gate: Check user.current_tier >= video.min_tier || video.is_preview
  Response: { video, signed_stream_url (Cloudflare signed, expires 4h), transcript }
  Error 403: { message: "Nâng cấp lên Premium để xem video này", upgrade_url }
```

### 4.3 Progress Tracking

```
POST /academy/progress
  Auth: required
  Body: { video_id, watched_seconds, last_position_seconds }
  Response: { progress, course_completion_pct, cert_unlocked? }
  Note: Upsert — call mỗi 30 giây khi đang xem
  Side effect: Khi completion_pct >= 90 → auto set completed=true
               Khi tất cả video completed → trigger cert generation
```

### 4.4 Subscription & Billing

```
POST /academy/subscriptions/upgrade
  Auth: required
  Body: { tier, billing_cycle, gateway, coupon_code? }
  Response: { payment_url } (redirect VNPay) | { client_secret } (Stripe)
  Note: KHÔNG xử lý payment trực tiếp — redirect gateway

POST /academy/subscriptions/cancel
  Auth: required
  Body: { reason }
  Response: { subscription, valid_until }
  Note: Cancel at period end, không refund mid-cycle (theo policy)

GET /academy/subscriptions/status
  Auth: required
  Response: { tier, valid_until, next_billing, gateway }
```

### 4.5 Live Sessions

```
GET /academy/live-sessions/upcoming?limit=5
  Auth: optional
  Response: { sessions[], next_live }
  Note: Trả metadata public (date, title, tier required)

POST /academy/live-sessions/:id/join
  Auth: required, tier >= session.min_tier
  Response: { join_url (Daily.co) | { playback_url, stream_token } (Cloudflare Live) }
  Note: Thêm user vào joined_users JSONB, kiểm tra max_attendees
```

### 4.6 Community

```
POST /academy/community/posts
  Auth: required, tier >= 'premium' để reply, free chỉ like
  Body: { category, title?, content, parent_id?, attachments? }
  Response: { post }
  Gate: Free users → 403 nếu cố tạo post (frontend ẩn button, backend double-check)
  Moderation: Post mới → is_moderated=false, cần mod approve trước khi show

GET /academy/community/posts?category=recipe&page=1
  Auth: optional (Free có thể đọc)
  Response: { posts[], pagination }
```

### 4.7 Recipes Marketplace

```
POST /academy/recipes-marketplace/upload
  Auth: required, tier >= 'premium'
  Body: { title, description, ingredients, steps, price_type, price_amount, thumbnail_url }
  Response: { recipe (status: pending_moderation) }
  Note: PHẢI qua moderation — KHÔNG auto-publish

POST /academy/recipes-marketplace/:id/buy
  Auth: required
  Body: { gateway }
  Response: { payment_url } | { recipe (nếu free) }
  Note: Free recipes → return content ngay, Paid → redirect gateway
```

### 4.8 Certificates

```
POST /academy/certificates/generate
  Auth: required | internal trigger từ progress service
  Body: { course_id }
  Response: { certificate, pdf_url, qr_verify_url }
  Gate: Check course completed (tất cả video watched >= 90%)
  Note: Idempotent — gọi lại không tạo cert mới nếu đã có

GET /academy/certificates/verify/:token
  Auth: NOT required (public verify page)
  Response: { valid: true, holder_name, course_title, completion_date, issued_by }
         | { valid: false, reason }
```

### 4.9 Referrals

```
POST /academy/referrals
  Auth: required
  Body: { referred_email }
  Response: { referral, referral_link }
  Note: Gửi email invite với referral_code

GET /academy/referrals/status
  Auth: required
  Response: { referrals[], total_rewards_earned, pending_count }
```

---

## 5. Tech Stack & Infrastructure

### 5.1 Frontend

| Component | Technology | Lý do |
|-----------|-----------|-------|
| Framework | Next.js 14.2 (App Router) | Consistent với erp.wecha.vn |
| Hosting | Cloudflare Pages | Free CDN, global edge, auto-deploy từ git |
| Styling | Tailwind CSS + Crystal Glass theme | ADR Wecha Crystal Glass standard |
| State | Zustand (client state) + React Query (server state) | Lightweight |
| Video player | Cloudflare Stream Player (embed) | Native support signed URL |

### 5.2 Backend

| Component | Technology | Lý do |
|-----------|-----------|-------|
| API | NestJS module `/academy` trong erp-project | Tái dùng infrastructure hiện có |
| Auth | JWT riêng (`academy-jwt-secret`) | Tách khỏi ERP JWT |
| DB | PostgreSQL (chung DB tenant) + schema `academy` | Consistent với multi-tenant |
| Cache | Redis (TTL 5 phút cho course list) | Giảm DB load |

### 5.3 Video & Live

| Service | Provider | Giá estimate |
|---------|---------|-------------|
| Video hosting + CDN | Cloudflare Stream | ~$5/1000 phút stored + $1/1000 phút stream |
| Live streaming | Cloudflare Stream Live | ~$1/1000 phút live |
| Backup live | Daily.co | $0.004/participant/minute |
| Object storage (PDF cert, thumbnails) | Cloudflare R2 | ~$15/TB/tháng |

**Estimate Year 1:** 500 video × avg 10 phút = 5,000 phút stored (~$25/tháng). Stream: 500 users × 5 video/tháng × 10 phút = 25,000 phút (~$25/tháng). Live: 90 phút × 2 session/tháng × 100 viewers = 18,000 phút (~$18/tháng). **Total video cost: ~1,500,000đ/tháng** (jauh dưới estimate 5tr).

### 5.4 Payment

| Tier | Gateway | Lý do |
|------|---------|-------|
| Primary | Stripe Subscriptions | International, auto-recurring, webhook reliable |
| VN Fallback | VNPay recurring (VNPay ONE) | Cho users không có Visa/Mastercard |
| Cambodia/Laos Wave 5 | Stripe (USD) + ABA Pay | Stripe xử lý multi-currency |

**Phí:** Stripe ~2.9% + 9k VND/giao dịch. Với 199k: phí ~15k (7.4%). Cân nhắc minimum tier 199k để không lỗ phí.

### 5.5 Community Forum

**Quyết định: Custom forum trong Next.js** (không dùng Discourse)
- Lý do: Discourse nặng, cần server riêng ~500k/tháng, khó integrate Crystal Glass UI
- Custom forum đủ cho 500-2000 users Year 1
- Nếu > 5000 posts/tháng → migrate sang Discourse embed Wave 5

---

## 6. Hệ quả

### 6.1 Tích cực

1. **Revenue mới hoàn toàn** — không cannibalize khoá offline (funnel supplement)
2. **Scale vô hạn** — 1 Letri record 1 lần, phục vụ 10,000 học viên
3. **Lead generation offline** — Free users được nurture → upgrade khoá 30-70M
4. **Brand authority** — Wecha Academy credential tăng trust thị trường

### 6.2 Rủi ro & Mitigation

| Rủi ro | Mức | Mitigation |
|--------|-----|------------|
| Content piracy (tải video lậu) | Cao | Cloudflare Stream signed URL (expire 4h) + watermark tên học viên |
| Recipe marketplace leak NL bí mật | Cao | 3-level moderation + ingredient keyword filter |
| Subscription churn cao (SaaS thường) | Trung bình | Community engagement + live sessions + cert value |
| Letri burnout recording | Trung bình | Batch record 10 video/sprint, Q&A async không sync |
| Payment fraud VNPay | Thấp | Stripe fraud protection + 3D Secure |
| Multi-tenant isolation | Thấp | academy_users.tenant_id mandatory + RLS |

### 6.3 Dependencies

- **C5 People**: Curriculum design (thứ tự video, quiz design, cert criteria)
- **C9 UX/UI**: Crystal Glass Academy theme (xanh matcha + vàng tea gold trên subdomain mới)
- **Letri**: Record video (batch), host live sessions, Q&A Pro tier
- **DevOps**: Cloudflare Pages setup + DNS `academy.wecha.vn`, Cloudflare Stream API key
- **ADR-0029 deployed**: `lms_certificates` phải tồn tại trước migration 0264

---

## 7. Alternatives đã cân nhắc

### 7.1 Teachable / Thinkific (SaaS platform)

**Pros:** Deploy nhanh trong 1 tuần, built-in payment, no-code
**Cons:** $119-299/tháng, không customizable Crystal Glass UI, không integrate ERP, 5-10% transaction fee thêm, data lock-in
**Verdict:** Reject — long-term cost cao hơn, không có data ownership

### 7.2 Discourse cho Community

**Pros:** Mature platform, SEO tốt, nhiều plugin
**Cons:** Cần VPS riêng ~500k/tháng, khó inject Crystal Glass CSS, SSO phức tạp, overkill cho Year 1
**Verdict:** Defer Wave 5 nếu > 5000 active users

### 7.3 Moodle / Open edX

**Pros:** Open source, feature-rich
**Cons:** Stack hoàn toàn khác (PHP/Python), không integrate Next.js/NestJS, nặng nề cho startup
**Verdict:** Reject hoàn toàn

### 7.4 YouTube Unlisted cho Video Hosting

**Pros:** Miễn phí, CDN toàn cầu
**Cons:** Không control access (unlisted link có thể share), không có adaptive streaming kiểm soát, không có analytics chi tiết, phụ thuộc YouTube policy
**Verdict:** Chỉ dùng cho trailer/preview public, KHÔNG cho premium content

---

## 8. Tham khảo

- ADR-0029: LMS Workflow Automation (internal pipeline)
- ADR-0016: Franchise Manager (synergy học viên → nhượng quyền)
- ADR-0028: PWA Customer App B2C
- Memory: `feedback_ui_wecha_crystal_glass.md` — Crystal Glass brand standard
- Memory: `feedback_security_nl_sx_no_leak_pos.md` — NL bí mật không leak
- Memory: `project_nmvat_only_5_b2b_customers.md` — tách B2B vs Academy users
- Cloudflare Stream pricing: https://developers.cloudflare.com/stream/pricing
- Stripe Subscriptions: https://stripe.com/docs/billing/subscriptions/overview
- VNPay ONE recurring: https://sandbox.vnpayment.vn/apis/docs/recurring

---

## 9. Migration Plan

```
Migration 0256: CREATE TABLE academy_users
Migration 0257: CREATE TABLE academy_subscriptions
Migration 0258: CREATE TABLE academy_courses
Migration 0259: CREATE TABLE academy_videos
Migration 0260: CREATE TABLE academy_progress
Migration 0261: CREATE TABLE academy_live_sessions
Migration 0262: CREATE TABLE academy_community_posts
Migration 0263: CREATE TABLE academy_recipes_marketplace
Migration 0264: CREATE TABLE academy_digital_certificates (depends on lms_certificates)
Migration 0265: CREATE TABLE academy_referrals
```

**Pre-condition:** Migration 0264 requires `lms_certificates` table from ADR-0029 to exist.
**Coordinate:** Migration numbers 0256-0265 reserved cho ADR-0031. Opus kiểm tra conflict trước deploy.

---

*ADR này PROPOSED — cần Opus CEO review + Letri approve trước khi bắt đầu implementation sprint.*
