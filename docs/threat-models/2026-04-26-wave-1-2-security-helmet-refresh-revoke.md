# Threat Model — Wave 1.2 Security (Helmet + Rate Limit + Refresh Revoke)

> Date: 2026-04-26 | Author: Opus + worker-sonnet
> Feature: Wave 1.2 security hardening
> Branch: `feat/wave-1-2-security` (pos-system)
> Status: **Pre-deploy** — chưa apply production
> Per skill: `.claude/skills/threat-modeling/SKILL.md`

---

## Scope

3 changes in this wave:
1. **Helmet** — HTTP security headers (CSP, HSTS, X-Frame, X-Content)
2. **Rate Limit** — `@nestjs/throttler` 100/min default + 5/min /auth/login + whitelist IP nội bộ
3. **Refresh Token Revoke** — Redis blacklist + token reuse detection

---

## STRIDE Analysis

### S — Spoofing (giả mạo identity)

| Threat | Mitigation | Status |
|--------|-----------|--------|
| Attacker steal refresh token → impersonate user | Token reuse detection: nếu token đã used → revoke ALL user tokens | ✅ Implemented |
| Attacker brute force /auth/login | Rate limit 5/min cho /auth/login | ✅ Implemented |
| Spoof Origin để bypass CORS | CORS whitelist từ env, không dùng `*` | ✅ Implemented |

### T — Tampering (sửa đổi data)

| Threat | Mitigation | Status |
|--------|-----------|--------|
| Modify JWT payload | Signature verify trước khi check revocation | ✅ |
| Replay revoked refresh token | Redis check `revoked:refresh:${jti}` | ✅ |
| Tamper request body in transit | HTTPS Caddy + HSTS 1 năm | ✅ |

### R — Repudiation (chối bỏ hành vi)

| Threat | Mitigation | Status |
|--------|-----------|--------|
| User chối từng logout (claim không revoke) | Audit log emit event `audit.token.revoked` mỗi lần revoke | ❌ **MISSING** — chỉ console.error |
| Admin claim không phải mình revoke all user tokens | Audit log emit event `audit.security.incident` cho token reuse | ❌ **MISSING** |

→ **ACTION REQUIRED:** thêm `eventEmitter.emit()` trong auth.service.ts (sẽ fix trong commit kế tiếp)

### I — Information Disclosure

| Threat | Mitigation | Status |
|--------|-----------|--------|
| JWT secret leak qua error response | Helmet `X-Powered-By: hidden`, error sanitize | ✅ Helmet bỏ X-Powered-By |
| Embed `localhost` URL trong JS bundle (lesson 26/4) | `.env.production` track git có URL prod | ✅ Cách B |
| Sensitive log secret | Pino redact list (rule 11) | ⚠️ chưa verify Wave 1.2 dùng Pino |

### D — Denial of Service

| Threat | Mitigation | Status |
|--------|-----------|--------|
| Brute force login flood | 5 req/min /auth/login | ✅ |
| Refresh token spam | 20 req/giờ /auth/refresh | ✅ |
| Redis down → AuthService.refreshToken throw | Worker đề xuất circuit breaker (Wave 2) | ⚠️ Chưa fix |
| All endpoints flood | 100 req/min global default | ✅ |

### E — Elevation of Privilege

| Threat | Mitigation | Status |
|--------|-----------|--------|
| Forge JWT với weak secret | JWT_SECRET phải strong (hook 01 check) | ✅ Pre-deploy hook |
| Replay admin token sau logout | Redis blacklist `revoked:user:${userId}` revoke timestamp | ✅ |
| Bypass rate limit qua header X-Forwarded-For spoofing | Caddy trust_proxy đúng cấu hình (verify) | ⚠️ Cần verify Caddyfile |

---

## Risk Classification

| Risk | Severity | Likelihood | Mitigation Status |
|------|----------|-----------|-------------------|
| Audit log gap (R) | **HIGH** | Medium | ❌ MISSING — phải fix trước deploy |
| Pino redact verify | Medium | Low | ⚠️ Verify tuần sau |
| Caddy trust_proxy | Medium | Low | ⚠️ Verify trước deploy |
| Redis circuit breaker | Medium | Low | ⏳ Wave 2 |

---

## Pre-deploy Checklist

- [ ] Audit log emit event cho mọi revoke (FIX bắt buộc)
- [ ] Verify Caddyfile có `trust_proxy` đúng (X-Forwarded-For từ Cloudflare)
- [ ] Threat model này được Letri review
- [ ] Test rate limit: gửi 6 req /auth/login → request thứ 6 phải 429
- [ ] Test token revoke: logout → refresh phải fail 401
- [ ] Test token reuse: refresh 2 lần với cùng token → lần 2 phải fail + revoke ALL
- [ ] Test whitelist IP: thêm IP test vào env → request không bị rate limit
- [ ] Verify hook pre-deploy/01 chặn nếu .env.local có localhost (đã test PASS)

---

## Reference

- Wave 1.2 commits: `d2443de`, `44682b5`, `c173d82`, `d2f2bc7`, `16b8452`
- Skill: `.claude/skills/threat-modeling/SKILL.md`
- Rules: 01-security, 11-logging, 14-event-driven
- Lesson sai sót deploy 26/4: `docs/lessons-learned/deploy/2026-04-26-repeat-deploy-mistakes-3-violations.md`
