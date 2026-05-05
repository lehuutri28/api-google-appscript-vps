# ADR-0036: OAuth SSO Providers — Google + Facebook + Apple + Zalo

> Created: 2026-05-03
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO review + C9 UX/UI + C6 Security + Letri ACK developer accounts)
> Reviewers: Opus CEO, C6 Security, C9 UX/UI, C11 N8N, C14 QA, Letri

---

## 1. Bối cảnh

### 1.1 Business context

**14.756 KH** của Wecha / Vua An Toàn / Passion Link hiện đăng nhập bằng email + password thủ công. Tỷ lệ abandon tại màn hình đăng ký ước tính 40-60% (benchmark e-commerce VN) — chủ yếu do:

- Phải gõ tay email + đặt mật khẩu + verify email link
- Quên mật khẩu → friction thêm 2-3 bước
- Mobile UX: bàn phím nhỏ, gõ email khó

**Các surface cần SSO (đang phát triển song song):**
- ADR-0028: PWA Customer App B2C (18 endpoint `/customer/`)
- ADR-0023: B2B Portal NMVAT 5 KH lớn
- ADR-0031: Passion Link Academy LMS Public (freemium)

**Phân khúc KH và provider phù hợp:**
| Phân khúc | Provider ưu tiên | Lý do |
|---|---|---|
| B2C lẻ (Alumni Passion Link, mua thường xuyên) | Google + Facebook + Zalo | Zalo penetration VN 75M user |
| Alumni LMS trẻ (18-35) | Google + Facebook | Tài khoản Google cá nhân phổ biến |
| B2B PA-D truyền thống | Email + OTP (không ép OAuth) | Doanh nghiệp có email domain riêng, ngại SSO |
| iOS App Store (tương lai) | Apple Sign In (bắt buộc per App Store policy) | Apple yêu cầu nếu app có bất kỳ social login nào |

### 1.2 Hệ thống hiện tại

- Stack: NestJS + Passport.js + Drizzle ORM + Postgres
- Auth hiện có: JWT access/refresh (30d KH, 8h admin), bcrypt password
- Multi-tenant: `tenant_id` trên mọi bảng KH
- 2FA TOTP đã deploy cho admin (không được bypass)
- Audit log `auth_events` đang hoạt động

### 1.3 Constraints kỹ thuật

- KHÔNG paste OAuth secret rõ trong code/log (memory rule feedback_no_password_in_chat)
- Apple Sign In bắt buộc nếu iOS app release App Store (tương lai)
- Zalo đòi hỏi Zalo OA + app review riêng (~3-5 ngày)
- Facebook API v18+ yêu cầu Business Verification nếu request email scope
- 2FA admin KHÔNG bypass dù dùng SSO

---

## 2. Quyết định

### 2.1 Triển khai OAuth 2.0 / OIDC cho 4 provider

| Provider | Protocol | VN fit | Cost | Status phát triển |
|---|---|---|---|---|
| Google | OIDC (OAuth 2.0) | Cao | Miễn phí | Phase 1 |
| Facebook | OAuth 2.0 | Cao | Miễn phí | Phase 1 |
| Zalo | OAuth 2.0 custom | Rất cao (VN) | Miễn phí | Phase 1 |
| Apple | Sign in with Apple (OIDC) | Trung bình | $99/năm developer | Phase 2 (trước iOS launch) |

### 2.2 Account linking strategy — chống duplicate

```
KH click "Đăng nhập bằng Google"
   ↓
OAuth flow: redirect → consent → callback { email, sub, name, picture, email_verified }
   ↓
Backend lookup theo priority:
   ├─ [CASE A] oauth_accounts WHERE provider='google' AND provider_user_id=sub FOUND
   │       → login ngay, update raw_profile, issue JWT
   │
   ├─ [CASE B] oauth_accounts NOT FOUND, nhưng users.email = email đã tồn tại
   │       → KHÔNG tự link ngay (risk: email spoofing từ provider khác)
   │       → Tạo oauth_account_links_pending (token 15 phút)
   │       → Gửi OTP 6 số tới email KH: "Xác nhận liên kết Google với tài khoản của bạn"
   │       → KH nhập OTP → link xác nhận → login
   │
   └─ [CASE C] oauth_accounts NOT FOUND, email không có trong users
           → Tạo user mới (email_verified = TRUE nếu provider xác nhận)
           → Tạo oauth_accounts record
           → Issue JWT, redirect onboarding flow
```

**Lý do CASE B cần OTP xác nhận:**
- Google xác nhận email không có nghĩa Facebook xác nhận đúng cùng người
- Tấn công: kẻ gian tạo tài khoản Facebook với email của nạn nhân → auto-link → chiếm account
- OTP confirm bảo đảm chủ account email mới là người authorize link

### 2.3 Email verification fallback

| Tình huống | Xử lý |
|---|---|
| Google: `email_verified: true` | Tin ngay, không cần OTP thêm |
| Facebook: không trả `verified` field | Gửi OTP verify email riêng |
| Zalo: không có email trong profile (tùy user) | Yêu cầu nhập email + OTP |
| Apple: email relay `@privaterelay.appleid.com` | Chấp nhận relay email, store nguyên, KHÔNG convert |

### 2.4 2FA admin — KHÔNG bypass

```
Admin SSO callback thành công
   ↓
Kiểm tra users.role IN ('admin', 'super_admin', 'warehouse_manager')
   ↓
   ├─ YES → Redirect tới /admin/auth/2fa → yêu cầu TOTP 6 số
   └─ NO (KH thường) → Issue JWT ngay
```

### 2.5 PKCE + State token (chống CSRF)

- `state` = JWT signed 10 phút chứa `{ intent: 'login'|'link', redirect_uri, nonce }`
- `code_verifier` / `code_challenge` PKCE S256 cho flow không có client secret (mobile)
- Validate `state` trong callback, reject nếu expired hoặc tampered

---

## 3. Schema Design — 5 Bảng

### Migration range: 0300–0304

---

### Migration 0300 — `oauth_providers_config`

Lưu cấu hình OAuth từng provider, admin toggle active/inactive không cần deploy.

```sql
CREATE TABLE oauth_providers_config (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID NOT NULL REFERENCES tenants(id),
  provider      TEXT NOT NULL, -- 'google' | 'facebook' | 'apple' | 'zalo'
  client_id     TEXT NOT NULL,
  -- client_secret KHÔNG lưu plaintext, encrypt AES-256-GCM tại application layer
  -- key_id env: OAUTH_ENCRYPTION_KEY (Argon2 derive từ master secret)
  client_secret_enc  TEXT NOT NULL, -- base64(iv + ciphertext + authTag)
  redirect_uri  TEXT NOT NULL,
  scopes        TEXT[] NOT NULL DEFAULT ARRAY['email', 'profile'],
  -- Zalo: openid, name, picture (không có email scope mặc định)
  extra_config  JSONB, -- { "team_id": "...", "key_id": "..." } cho Apple
  active        BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, provider)
);

CREATE INDEX idx_oauth_providers_tenant ON oauth_providers_config(tenant_id, active);
```

---

### Migration 0301 — `oauth_accounts`

Liên kết giữa user nội bộ và OAuth provider identity.

```sql
CREATE TABLE oauth_accounts (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id          UUID NOT NULL REFERENCES tenants(id),
  user_id            UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider           TEXT NOT NULL,
  provider_user_id   TEXT NOT NULL, -- Google 'sub', Facebook 'id', Zalo 'id', Apple 'sub'
  email              TEXT,          -- email từ provider (NULL nếu Zalo/Apple relay)
  apple_relay_email  TEXT,          -- lưu riêng @privaterelay.appleid.com
  display_name       TEXT,
  picture_url        TEXT,
  raw_profile        JSONB,         -- full JSON response từ userinfo endpoint
  email_verified     BOOLEAN NOT NULL DEFAULT false,
  access_token_enc   TEXT,          -- encrypt, refresh sau mỗi login, xóa sau 30d không dùng
  refresh_token_enc  TEXT,
  token_expires_at   TIMESTAMPTZ,
  linked_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at       TIMESTAMPTZ,
  UNIQUE (tenant_id, provider, provider_user_id)
);

CREATE INDEX idx_oauth_accounts_user ON oauth_accounts(user_id, provider);
CREATE INDEX idx_oauth_accounts_email ON oauth_accounts(tenant_id, provider, email)
  WHERE email IS NOT NULL;
```

---

### Migration 0302 — `oauth_login_attempts`

Audit log mọi attempt — cả thành công lẫn thất bại. Dùng để rate-limit và fraud detection.

```sql
CREATE TABLE oauth_login_attempts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID REFERENCES tenants(id),
  provider        TEXT NOT NULL,
  provider_user_id TEXT,          -- NULL nếu callback fail trước bước parse profile
  resolved_user_id UUID REFERENCES users(id),
  ip_address      INET NOT NULL,
  user_agent      TEXT,
  device_fingerprint TEXT,        -- sha256(ua + accept-language + screen-resolution nếu browser)
  success         BOOLEAN NOT NULL,
  failure_reason  TEXT,           -- 'state_mismatch' | 'email_unverified' | 'account_suspended' | 'rate_limited'
  case_type       TEXT,           -- 'new_user' | 'existing_oauth' | 'link_pending'
  attempted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Partition by month để tránh bảng phình, giữ 12 tháng
CREATE INDEX idx_oauth_attempts_provider_ip ON oauth_login_attempts(provider, ip_address, attempted_at DESC);
CREATE INDEX idx_oauth_attempts_user ON oauth_login_attempts(resolved_user_id, attempted_at DESC)
  WHERE resolved_user_id IS NOT NULL;
```

---

### Migration 0303 — `oauth_account_links_pending`

Temporary token cho flow CASE B (user có email nhưng chưa link OAuth).

```sql
CREATE TABLE oauth_account_links_pending (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  token           TEXT NOT NULL UNIQUE, -- random 32 bytes hex, lưu hashed (sha256)
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider        TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  email_to_verify TEXT NOT NULL,
  raw_profile     JSONB,
  otp_code_hash   TEXT NOT NULL,  -- bcrypt(6-digit OTP), single use
  otp_attempts    INT NOT NULL DEFAULT 0,
  expires_at      TIMESTAMPTZ NOT NULL, -- NOW() + INTERVAL '15 minutes'
  used_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_oauth_links_pending_token ON oauth_account_links_pending(token)
  WHERE used_at IS NULL;
CREATE INDEX idx_oauth_links_pending_expire ON oauth_account_links_pending(expires_at)
  WHERE used_at IS NULL;
-- Cronjob: DELETE WHERE expires_at < NOW() - INTERVAL '1 day'
```

---

### Migration 0304 — `oauth_anti_fraud_signals`

Ghi nhận tín hiệu bất thường, trigger re-verify hoặc block tạm thời.

```sql
CREATE TYPE oauth_signal_type AS ENUM (
  'suspicious_ip_jump',      -- cùng sub, khác IP > 3 lần/giờ
  'new_device_high_value',   -- thiết bị mới + đơn hàng > 2M trong 24h
  'email_mismatch_attempt',  -- provider trả email khác email đã link
  'concurrent_sessions',     -- cùng user, > 5 session active
  'account_takeover_pattern' -- password reset + OAuth link trong cùng 1h
);

CREATE TYPE oauth_action_taken AS ENUM (
  'none',
  'require_email_reverify',
  'block_30min',
  'block_24h',
  'account_suspended_manual_review'
);

CREATE TABLE oauth_anti_fraud_signals (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID NOT NULL REFERENCES tenants(id),
  provider          TEXT,
  provider_user_id  TEXT,
  user_id           UUID REFERENCES users(id),
  signal_type       oauth_signal_type NOT NULL,
  signal_detail     JSONB,  -- { "ips": [...], "countries": [...], "devices": [...] }
  action_taken      oauth_action_taken NOT NULL DEFAULT 'none',
  reviewed_by       UUID REFERENCES users(id), -- admin reviewer
  resolved_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fraud_signals_user ON oauth_anti_fraud_signals(user_id, created_at DESC)
  WHERE user_id IS NOT NULL;
CREATE INDEX idx_fraud_signals_provider ON oauth_anti_fraud_signals(provider, provider_user_id, created_at DESC)
  WHERE provider_user_id IS NOT NULL;
```

---

## 4. REST Endpoints — 8 Endpoint

### 4.1 Luồng OAuth cơ bản

#### `GET /auth/oauth/:provider/authorize`

Redirect KH tới trang consent của provider.

**Input:**
- Path: `provider` = `google | facebook | apple | zalo`
- Query: `intent` = `login | link` (link = thêm provider vào account đã có), `redirect_after` (URL sau login)

**Logic:**
```
1. Validate provider active trong oauth_providers_config (tenant context)
2. Tạo state JWT: { intent, tenant_id, redirect_after, nonce, iat, exp: +10m }
3. Tạo PKCE code_verifier (random 128 char), store trong Redis 10m, key = state.nonce
4. Build authorization URL với state + code_challenge (S256)
5. HTTP 302 redirect
```

**Response:** HTTP 302 → provider consent page

---

#### `GET /auth/oauth/:provider/callback`

Xử lý callback từ provider sau KH đồng ý.

**Input:**
- Query: `code`, `state`, (Zalo: `code`, Apple: `code` + `id_token` + `user` JSON first-time)

**Logic:**
```
1. Parse + verify state JWT (exp, signature, tenant match)
2. Retrieve PKCE code_verifier từ Redis (nonce key), xóa sau khi lấy
3. Exchange code → access_token (+ id_token cho OIDC providers)
4. Fetch userinfo: GET provider_userinfo_url (headers: Authorization Bearer access_token)
5. Apple: parse id_token JWT locally (no network call) → extract sub, email
6. Normalize profile → { sub, email, email_verified, display_name, picture }
7. Thực hiện account linking strategy (CASE A / B / C — xem mục 2.2)
8. Ghi oauth_login_attempts (success/fail + case_type)
9. Chạy fraud detection signals bất đồng bộ (queue job)
10. Nếu CASE A/C: issue JWT + refresh token, HTTP 302 redirect_after
    Nếu CASE B: HTTP 302 → /auth/oauth/link-pending?token=<pending_token>
    Nếu error: HTTP 302 → /auth/error?reason=<code>
```

**Rate limit:** 10 req/min/IP per provider, 429 nếu vượt

---

#### `POST /auth/oauth/:provider/link`

KH confirm liên kết OAuth với account email có sẵn (CASE B — sau khi nhập OTP).

**Auth required:** Bearer JWT hoặc pending_token

**Body:**
```json
{
  "pending_token": "abc123...",
  "otp_code": "834710"
}
```

**Logic:**
```
1. Lookup oauth_account_links_pending WHERE token_hash = sha256(pending_token)
   AND used_at IS NULL AND expires_at > NOW()
2. Check otp_attempts < 5 (else: 429 + delete record)
3. bcrypt.compare(otp_code, otp_code_hash)
4. Nếu match: INSERT oauth_accounts, mark used_at = NOW()
5. Nếu không match: INCREMENT otp_attempts, 400
6. Ghi audit oauth_login_attempts case_type='link_pending' success=true
```

**Response:** `200 { access_token, refresh_token }` hoặc error 4xx

---

#### `POST /auth/oauth/:provider/unlink`

KH gỡ liên kết một provider.

**Auth required:** Bearer JWT (scope: customer)

**Guard:** KH phải còn ít nhất 1 login method khác (password OR another oauth) → không thể xóa provider duy nhất

**Response:** `200 { message: "Đã gỡ liên kết Google" }` hoặc `409 { error: "Phải giữ ít nhất 1 phương thức đăng nhập" }`

---

#### `GET /account/oauth-accounts`

KH xem danh sách providers đã link.

**Auth required:** Bearer JWT (scope: customer)

**Response:**
```json
{
  "linked": [
    {
      "provider": "google",
      "display_name": "Nguyen Van A",
      "picture_url": "...",
      "email": "a@gmail.com",
      "linked_at": "2026-01-15T10:00:00Z",
      "last_used_at": "2026-05-01T08:30:00Z"
    }
  ],
  "available_to_link": ["facebook", "zalo"]
}
```

---

#### `POST /auth/oauth/verify-email-otp`

Fallback: KH đến từ provider không verify email (Facebook, Zalo không có email) → nhập email + xác nhận OTP.

**Body:**
```json
{
  "pending_token": "abc...",
  "email": "user@example.com",
  "otp_code": "129043"
}
```

**Logic:**
```
1. Validate pending_token còn hạn
2. Gửi OTP 6 số tới email (nếu chưa gửi, hoặc resend sau 60s cooldown)
3. Nếu otp_code đúng: đánh dấu email_verified=true, tiếp tục flow CASE B hoặc CASE C
4. Ghi audit
```

---

#### `GET /admin/oauth/login-attempts`

Admin xem log attempt để monitor suspicious activity.

**Auth required:** Bearer JWT (scope: admin) + 2FA session valid

**Query params:** `period` (default `last-24h`), `provider`, `success`, `page`, `limit`

**Response:**
```json
{
  "total": 4321,
  "data": [
    {
      "provider": "google",
      "ip_address": "113.xxx.xxx.xxx",
      "success": false,
      "failure_reason": "rate_limited",
      "attempted_at": "2026-05-03T14:22:00Z"
    }
  ]
}
```

---

#### `POST /admin/oauth/providers/:id/activate`

Admin toggle bật/tắt provider (không cần redeploy).

**Auth required:** Bearer JWT (scope: super_admin) + 2FA session valid

**Body:** `{ "active": true | false }`

**Logic:** UPDATE oauth_providers_config SET active = $1, updated_at = NOW() WHERE id = $2 AND tenant_id = $3

**Response:** `200 { provider: "zalo", active: false, updated_at: "..." }`

---

## 5. Security Measures

### 5.1 PKCE + State (N1 rule)

- `code_verifier` 128 ký tự random, sha256 → `code_challenge`
- `state` JWT 10 phút, signed HS256, payload gồm nonce + tenant_id + intent
- Validate state trong callback trước mọi bước khác → reject CSRF

### 5.2 Rate limiting per provider per IP

```
THROTTLE_OAUTH_LOGIN = 10 req / 1min / IP / provider
THROTTLE_OTP_SEND    = 3 req / 5min / IP
THROTTLE_OTP_VERIFY  = 5 attempts / pending_token
```

Implement: NestJS `ThrottlerGuard` + Redis sliding window

### 5.3 Suspicious signal: multi-IP detection

```
Trigger: cùng provider_user_id đăng nhập từ > 3 IP khác nhau trong 1 giờ
Action:
  1. INSERT oauth_anti_fraud_signals (signal_type='suspicious_ip_jump')
  2. Require email re-verify lần đăng nhập tiếp theo
  3. Notify admin dashboard (WebSocket event 'fraud_alert')
```

### 5.4 Apple Private Relay email

- Store `apple_relay_email` riêng cột (không ghi đè `email` chính)
- KHÔNG convert relay email → real email (Apple policy)
- Notification gửi qua relay email vẫn hoạt động nếu KH enable trong Apple ID settings

### 5.5 OAuth secrets — không leak

- Tất cả `client_secret`, `access_token`, `refresh_token` encrypt AES-256-GCM trước khi ghi DB
- Key: `OAUTH_ENCRYPTION_KEY` env var (không expose ra log, không in response)
- `raw_profile` JSONB: strip access_token nếu provider vô tình include trong userinfo response
- API response `GET /account/oauth-accounts` KHÔNG trả token fields

### 5.6 Multi-tenant isolation

- Mọi query filter `tenant_id` từ JWT claims
- `oauth_providers_config` per-tenant: tenant A dùng Google, tenant B có thể disable
- `oauth_accounts.UNIQUE(tenant_id, provider, provider_user_id)`: same Google account có thể link vào 2 tenant khác nhau (B2C Wecha + Academy LMS = 2 tenant)

---

## 6. Alternatives đã cân nhắc

### Alt A: Auth0 / Firebase Auth (managed SSO)
- **Pro**: zero infrastructure, nhiều provider built-in, MFA có sẵn
- **Con**: $240-$1200/tháng cho 14K+ users, lock-in vendor, không control audit log granular, data ra ngoài VN → compliance risk
- **Quyết định:** Reject — cost quá cao, mất kiểm soát audit

### Alt B: Chỉ Google + Facebook, bỏ Zalo + Apple
- **Pro**: scope nhỏ hơn, implement nhanh hơn
- **Con**: Mất 75M Zalo users VN (critical), Apple bắt buộc nếu release iOS app (App Store policy Section 4.8)
- **Quyết định:** Reject — Zalo phải có ngay Phase 1, Apple defer sang Phase 2

### Alt C: Passport.js strategy mỗi provider
- **Pro**: ecosystem NestJS đã có `passport-google-oauth20`, `passport-facebook`
- **Con**: Zalo không có official passport strategy, phải custom; Apple strategy chưa mature
- **Quyết định:** Partial adopt — dùng Passport cho Google/Facebook, custom OAuthService cho Zalo/Apple

### Alt D: Magic Link thay OAuth (không password, không OAuth)
- **Pro**: đơn giản, không phụ thuộc external provider
- **Con**: UX kém hơn OAuth 1-click, email delay trong VN thực tế 30s-3p
- **Quyết định:** Giữ là fallback song song (không thay thế)

---

## 7. Hệ quả

### 7.1 Tích cực

- Giảm abandon đăng ký ước tính 30-50% (benchmark VN e-commerce)
- KH không cần nhớ mật khẩu riêng → giảm support ticket "quên mật khẩu"
- Zalo login: tận dụng social graph → viral referral tự nhiên (liên kết ADR-0021 Marketing Automation)
- 14.756 KH hiện hữu có thể link OAuth vào account cũ — không mất loyalty history

### 7.2 Rủi ro + Mitigations

| Rủi ro | Khả năng | Mitigation |
|---|---|---|
| Provider thay đổi API (Facebook v20+) | Trung bình | Adapter pattern per provider, monitor deprecation email |
| KH bị hack Google/Facebook → chiếm ERP account | Thấp | Fraud detection signals + session invalidation cross-provider |
| Apple Private Relay email spam block | Thấp | Test SES sending với relay domain, warm up |
| Zalo app review delay (3-5 ngày) | Cao | Bắt đầu submit Zalo app ngay khi Letri confirm |
| GDPR/PDPA: lưu raw_profile JSONB | Trung bình | Thêm data_retention_policy: xóa raw_profile sau 30d, giữ provider_user_id |

### 7.3 Dependencies cần Letri action

1. **Google Cloud Console**: Tạo OAuth app, whitelist redirect URIs production/staging
2. **Facebook Developers**: Business Verification để request `email` scope (7-14 ngày)
3. **Apple Developer ($99/năm)**: Enable Sign in with Apple, tạo Service ID + private key (.p8)
4. **Zalo OA**: Submit app review, lấy App ID + Secret (3-5 ngày)

---

## 8. Tham khảo

- [OAuth 2.0 RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749)
- [PKCE RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)
- [Sign in with Apple — Apple Developer Docs](https://developer.apple.com/documentation/sign_in_with_apple)
- [Zalo OAuth 2.0 Documentation](https://developers.zalo.me/docs/api/social-api/tham-khao/user-information/post-4316)
- [Facebook Login — Permissions Reference](https://developers.facebook.com/docs/permissions)
- ADR-0028: PWA Customer App B2C
- ADR-0023: B2B Portal NMVAT
- ADR-0031: Wecha Academy LMS Public
- ADR-0008: Loyalty Point System (user_id foreign key)

---

## 9. Migration checklist

```
[ ] C14 QA: verify migration 0300-0304 không conflict với các migration pending
[ ] C6 Security: review oauth_providers_config encryption scheme
[ ] C9 UX: thiết kế màn hình "Chọn phương thức đăng nhập" (Crystal Glass theme)
[ ] C9 UX: màn hình "Xác nhận liên kết tài khoản" + OTP input 6 ô
[ ] C11 N8N: WF-OAUTH-FRAUD-01 — alert khi fraud signal tạo mới
[ ] Letri: đăng ký Google OAuth app (Console URL gửi riêng)
[ ] Letri: submit Facebook Business Verification
[ ] Letri: Apple Developer enrollment ($99 — hỏi trước khi charge)
[ ] Letri: submit Zalo app review (link gửi riêng)
[ ] DevOps: thêm env OAUTH_ENCRYPTION_KEY vào .env.production (KHÔNG paste rõ)
```

---

*ADR-0036 — OAuth SSO Providers — Sonnet 4.6 — 2026-05-03*
