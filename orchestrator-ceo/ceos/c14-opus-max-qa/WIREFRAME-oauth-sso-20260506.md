# WIREFRAME — OAuth SSO (Google / Facebook / Zalo)

**Date:** 2026-05-06 | **Owner:** C14 Opus MAX QA | **Impl:** Sonnet ~30h
**REUSE Zalo App "Tư Vấn AI"** (KHÔNG tạo app mới — risk break n8n chatbot, chốt 6/5)

## 1. Migration

### 0163_user_oauth_accounts.sql
```sql
CREATE TABLE user_oauth_accounts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(20) NOT NULL CHECK (provider IN ('google','facebook','zalo')),
  provider_user_id VARCHAR(128) NOT NULL,
  provider_email VARCHAR(255),
  provider_name VARCHAR(255),
  avatar_url TEXT,
  access_token_enc TEXT,        -- AES-256-GCM
  refresh_token_enc TEXT,       -- nullable, theo Q4 Letri
  token_expires_at TIMESTAMPTZ,
  scopes TEXT[],
  linked_by VARCHAR(20) DEFAULT 'self',  -- self|admin|auto
  linked_at TIMESTAMPTZ DEFAULT NOW(),
  last_login_at TIMESTAMPTZ,
  UNIQUE(provider, provider_user_id)
);
CREATE INDEX idx_oauth_user ON user_oauth_accounts(user_id);
CREATE INDEX idx_oauth_email ON user_oauth_accounts(provider_email);
```

### 0164_oauth_state.sql
```sql
CREATE TABLE oauth_state (
  state_token VARCHAR(64) PRIMARY KEY,
  provider VARCHAR(20) NOT NULL,
  redirect_uri TEXT,
  user_id BIGINT,               -- nullable nếu là login flow
  intent VARCHAR(20) NOT NULL,  -- login|link
  ip_addr INET,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_oauth_state_exp ON oauth_state(expires_at);
```

## 2. BE Endpoints (`apps/api/src/modules/auth-oauth/`)

| Method | Path | Purpose |
|---|---|---|
| GET | `/auth/oauth/google/login` | Sinh state, redirect Google consent |
| GET | `/auth/oauth/google/callback?code&state` | Verify state → exchange code → upsert oauth → JWT |
| GET | `/auth/oauth/facebook/login` | Tương tự (scope: email, public_profile) |
| GET | `/auth/oauth/facebook/callback` | Same |
| GET | `/auth/oauth/zalo/login` | REUSE app "Tư Vấn AI" (scope: id, name, picture) |
| GET | `/auth/oauth/zalo/callback` | Same — note: Zalo KHÔNG trả email |
| POST | `/admin/users/:id/link-oauth` | Admin link tay (body: provider, provider_user_id) |
| DELETE | `/admin/users/:id/unlink-oauth/:provider` | Unlink, audit log |

**Service flow callback:**
1. Verify `oauth_state` chưa consumed + chưa expired (10 phút)
2. Exchange code → user_info
3. Lookup `user_oauth_accounts (provider, provider_user_id)` → nếu có → issue JWT
4. Else: lookup `users.email = provider_email` → nếu khớp → auto-link (Q1.A)
5. Else: theo policy Q1 (reject / guest / admin queue)
6. Audit log mọi link/unlink

## 3. UI Wireframe (4 page)

### `/login` (extend existing)
```
┌──────────────────────────────────┐
│   [Logo Wecha]                   │
│   ĐĂNG NHẬP ERP                  │
│                                  │
│   Email    [____________]        │
│   Password [____________]        │
│   [Đăng nhập]                    │
│   ──────── HOẶC ────────         │
│   [G  Đăng nhập Google ]         │
│   [f  Đăng nhập Facebook]        │
│   [Z  Đăng nhập Zalo   ]         │
│   Quên mật khẩu? · Đăng ký       │
└──────────────────────────────────┘
```

### `/auth/oauth/callback`
```
┌──────────────────────────────────┐
│   [spinner]                      │
│   Đang xác thực với Google...    │
│   (auto redirect 3s)             │
│   Lỗi? [Quay lại login]          │
└──────────────────────────────────┘
```

### `/admin/users/[id]/oauth`
```
┌────────────────────────────────────────────┐
│ User: nguyen.van.a@wecha.vn  (NV-CN-HCM)   │
│ ─────────────────────────────────────────  │
│ Provider │ Linked Email      │ Action      │
│ Google   │ nva@gmail.com     │ [Unlink]    │
│ Facebook │ —                 │ [Link tay]  │
│ Zalo     │ Zalo ID 39xxxx    │ [Unlink]    │
│ ─────────────────────────────────────────  │
│ Audit log: 5 events  [Xem]                 │
└────────────────────────────────────────────┘
```

### `/profile/oauth` (user self-service)
```
┌────────────────────────────────────────────┐
│ Tài khoản liên kết                         │
│ [G] Google: nva@gmail.com   [Huỷ liên kết] │
│ [f] Facebook: chưa liên kết [+ Liên kết]   │
│ [Z] Zalo: chưa liên kết     [+ Liên kết]   │
│                                            │
│ ⚠ Phải còn ít nhất 1 cách đăng nhập        │
└────────────────────────────────────────────┘
```

## 4. Edge Cases

| Case | Xử lý |
|---|---|
| OAuth user chưa tồn tại trong ERP | Theo Q1 Letri (default A: chỉ link nếu email = NV) |
| Email OAuth khớp 2+ user ERP | Block → `/oauth/conflict` → admin merge tay |
| OAuth provider down (Google 5xx) | Toast "Provider lỗi, dùng password" + log Sentry |
| Zalo không trả email | Match bằng phone (nếu user nhập phone trước) hoặc admin link |
| User unlink hết → mất login | UI block khi `oauth_count + has_password === 1` |
| State token replay | UNIQUE + `consumed_at` set → reject |
| CSRF | state token 32 bytes, expire 10 phút, bind IP |

## 5. Security

- Token mã hoá AES-256-GCM (key trong `OAUTH_TOKEN_KEY` env, KHÔNG commit)
- Rate limit `/oauth/*/callback`: 10/min/IP
- Audit log: mọi link/unlink/login → `audit_log` (actor, target_user, provider, ip)
- Refresh_token: chỉ lưu nếu Q4 = YES, encrypted, scope hẹp
- Redirect URI whitelist trong env (prod: `https://erp.wecha.vn/auth/oauth/*/callback`)

## 6. CẦN LETRI DUYỆT (4 câu)

| # | Câu hỏi | Option | Đề xuất Opus |
|---|---|---|---|
| Q1 | Auto-create user khi OAuth lần đầu? | A: chỉ link nếu email khớp NV / B: tạo role 'guest' / C: chỉ admin link | **A** — an toàn, KH B2C đã có account riêng từ POS |
| Q2 | Apple Login? ($99/năm) | YES / NO | **NO** — KH VN xài Google/Zalo, defer Q3/2026 |
| Q3 | Default role auto-create? | guest / customer / staff | **customer** (read-only POS lookup) — chỉ kích hoạt khi Q1=B |
| Q4 | Lưu refresh_token Google? | YES / NO | **NO** — không cần offline access, giảm attack surface |

## 7. Task Decomposition (Sonnet ~30h)

- [ ] Sonnet 3h: Migration 0163-0164 + entity + index check
- [ ] Sonnet 8h: Module `auth-oauth` (3 strategy: google/facebook/zalo) + state service
- [ ] Sonnet 4h: Token encrypt service (AES-256-GCM) + env config
- [ ] Sonnet 4h: 8 endpoint + DTO + Zod + audit log hook
- [ ] Sonnet 6h: 4 UI page (Next.js, Crystal Glass theme)
- [ ] Sonnet 3h: E2E test 3 provider (mock callback)
- [ ] Haiku 2h: Doc env vars + provider setup guide
- [ ] C8 QA: smoke test sau deploy + verify audit log

## 8. Risk

| Risk | Mitigation |
|---|---|
| Zalo app "Tư Vấn AI" thay đổi scope → break n8n | KHÔNG động config app, chỉ thêm callback URL ERP |
| Email collision 2 user | Block + admin merge UI |
| Refresh_token leak | Q4=NO; nếu YES → KMS rotate 90 ngày |
| OAuth provider rate limit | Cache user_info 5 phút theo provider_user_id |

**File:** `/Users/letri/projects/erp-project/orchestrator-ceo/ceos/c14-opus-max-qa/WIREFRAME-oauth-sso-20260506.md`
