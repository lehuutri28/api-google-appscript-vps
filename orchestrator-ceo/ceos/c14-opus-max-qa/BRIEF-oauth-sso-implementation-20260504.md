# BRIEF: OAuth SSO Implementation — Google + Facebook + Apple + Zalo

> Date: 2026-05-03
> Author: Worker Sonnet 4.6
> ADR: 0036-oauth-sso-providers.md
> Status: PROPOSED — chờ Letri ACK developer accounts + Opus CEO approve

---

## 1. Tóm tắt

Triển khai OAuth SSO cho 4 provider (Google, Facebook, Apple, Zalo) phục vụ 14.756 KH B2C và các platform ADR-0028/0023/0031. Mục tiêu giảm abandon đăng ký 30-50%, zero infrastructure cost ngoại trừ Apple $99/năm.

---

## 2. Effort estimate

| Phase | Nội dung | Effort | Timeline |
|---|---|---|---|
| Phase 1 | Google + Facebook + Zalo core flow | 2 tuần | Tuần 1-2 |
| Phase 2 | Account linking + OTP confirm flow | 1 tuần | Tuần 3 |
| Phase 3 | Apple Sign In + fraud detection | 1 tuần | Tuần 4 |
| Buffer | QA + UX polish + load test | 0.5 tuần | Tuần 4.5 |
| **Tổng** | | **3.5-4 tuần** | |

---

## 3. Database Migrations

Cần C14 verify range không conflict với ADR pending khác:

| Migration | Bảng | Mô tả |
|---|---|---|
| 0300 | `oauth_providers_config` | Cấu hình per-tenant per-provider |
| 0301 | `oauth_accounts` | Link user ↔ OAuth identity |
| 0302 | `oauth_login_attempts` | Audit log mọi attempt |
| 0303 | `oauth_account_links_pending` | Temporary token CASE B |
| 0304 | `oauth_anti_fraud_signals` | Fraud signals + action |

---

## 4. Phân công

| Role | Việc cần làm |
|---|---|
| **Letri** | (1) Tạo Google OAuth app trong Console, (2) Submit Facebook Business Verification 7-14d, (3) Apple Developer enrollment $99/năm, (4) Submit Zalo app review 3-5d |
| **C6 Security** | Review encryption scheme oauth_providers_config.client_secret_enc, approve PKCE implementation |
| **C9 UX/UI** | Thiết kế 4 màn hình: Login options / OAuth consent redirect / Link pending OTP / Manage connected accounts. Crystal Glass theme |
| **C11 N8N** | WF-OAUTH-FRAUD-01: alert admin khi oauth_anti_fraud_signals INSERT |
| **C14 QA** | Verify migration range 0300-0304, run 8 test case |
| **Worker BE** | Implement OAuthService + 8 endpoint + Passport strategy |

---

## 5. Cost breakdown

| Item | Cost |
|---|---|
| Google OAuth | Miễn phí |
| Facebook Login | Miễn phí (sau Business Verification) |
| Zalo OAuth | Miễn phí |
| Apple Developer Program | **$99/năm** (~2.4M VND/năm) |
| Infrastructure thêm | 0 (dùng Redis/Postgres đang có) |
| **Tổng** | **~2.4M VND/năm** |

---

## 6. 8 Test Cases QA

| ID | Test case | Expected |
|---|---|---|
| TC-01 | KH mới signup bằng Google | Tạo user + oauth_account mới, JWT issued, redirect onboarding |
| TC-02 | KH đã có account email đăng nhập lại bằng Google cùng email | CASE B: gửi OTP, sau confirm → link, login |
| TC-03 | KH đã link Google đăng nhập lần 2 | CASE A: login trực tiếp, không OTP |
| TC-04 | KH unlink provider duy nhất | 409 error — yêu cầu giữ 1 login method |
| TC-05 | Admin đăng nhập bằng Google | Vào được app nhưng vẫn cần nhập TOTP 6 số |
| TC-06 | Zalo user không có email trong profile | Hiển thị form nhập email + OTP verify |
| TC-07 | 11 login attempt/min từ cùng IP + provider | Request thứ 11 bị throttle 429 |
| TC-08 | Cùng Google sub đăng nhập từ 4 IP khác nhau trong 1 giờ | oauth_anti_fraud_signals INSERT + require email re-verify |

---

## 7. Open questions cần Letri ACK

| # | Câu hỏi | Ảnh hưởng |
|---|---|---|
| Q1 | Apple Developer $99/năm — approve trước khi enroll không? | BLOCKING Phase 2 |
| Q2 | Facebook Business Verification: địa chỉ đăng ký là NMVAT hay Passion Link? | BLOCKING Facebook email scope |
| Q3 | KH B2B PA-D (truyền thống) có bị ép dùng OAuth không? | UX decision — giữ email/pass song song |
| Q4 | Domain callback production: `erp.wecha.vn/auth/oauth/*/callback` hay subdomain riêng? | Config Google/Facebook whitelist |
| Q5 | Zalo OA nào dùng? (Wecha có 2 OA hiện tại) | Zalo dev app link với OA cụ thể |

Q3: Đề xuất mặc định là KHÔNG ép — email/password vẫn hoạt động song song, OAuth là option thêm.

---

## 8. Security checklist trước go-live

```
[ ] OAUTH_ENCRYPTION_KEY rotate key procedure documented
[ ] oauth_providers_config.client_secret_enc: audit decryption flow
[ ] State JWT secret khác với main JWT secret
[ ] PKCE code_verifier xóa khỏi Redis sau callback (one-time use)
[ ] raw_profile JSONB: data retention policy 30 ngày (cronjob)
[ ] apple_relay_email không được log ra stdout
[ ] Rate limit test: vegeta 15 req/s/provider → verify 429 đúng
[ ] 2FA admin test: TC-05 must pass trước deploy
```

---

## 9. Phụ lục: Provider-specific notes

### Google
- Endpoint: `https://accounts.google.com/.well-known/openid-configuration`
- `email_verified` field: luôn có, tin cậy
- Scope: `openid email profile`
- Refresh token: chỉ cấp lần đầu (access_type=offline) hoặc revoke + re-auth

### Facebook
- API version: v19.0 (pin cứng trong config, monitor deprecation)
- `email` scope cần Business Verification trên Meta Business Manager
- Không có `email_verified` → fallback OTP verify
- Graph API: `GET /me?fields=id,name,email,picture`

### Zalo
- OAuth 2.0 custom (không OIDC)
- Scopes: `openid`, `name`, `picture` — **KHÔNG có email scope** → bắt buộc fallback OTP
- Userinfo: `GET https://graph.zalo.me/v2.0/me?access_token=...&fields=id,name,picture`
- App review: cần mô tả use case rõ + demo video (Zalo thường approve 3-5 ngày làm việc)

### Apple
- Sign in with Apple: JWT `id_token` chứa `sub`, `email`, `email_verified`
- `nonce` trong id_token verify client-side (không cần network call)
- Private Key .p8: tải 1 lần, KHÔNG thể tải lại — backup ngay vào Vault
- Private Relay email: `@privaterelay.appleid.com` — cần register domain sender trong Apple Developer Console để gửi email qua relay
- `user` JSON chỉ trả lần đầu user consent → phải lưu `display_name` ngay callback đầu tiên

---

*BRIEF OAuth SSO — Sonnet 4.6 — 2026-05-03*
