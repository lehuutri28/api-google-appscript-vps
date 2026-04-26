# CLAUDE.md — Module Auth

> ⚠️ **Folder này CHỈ chứa doc.** Code thật ở `claude/pos-system/apps/api/...` (gitignored).
> Khi làm việc với code → cd vào pos-system. File này là rule/gotcha, không phải implementation.


> Đây là module SHARP EDGE. Đọc kỹ trước khi sửa bất cứ thứ gì.

---

## Cảnh báo

🔴 Module này quản lý:
- JWT issue / verify
- Login / logout / refresh
- Password hashing
- 2FA TOTP
- Session management
- Permission check

**Bug ở đây = security incident.**

---

## Rules áp dụng (đọc trước khi code)

- [Rule 01: Security](../../../../../../.claude/rules/01-security.md) — OWASP, password, JWT
- [Rule 02: Multi-tenant](../../../../../../.claude/rules/02-multi-tenant.md) — Tenant context propagation
- [Rule 11: Logging](../../../../../../.claude/rules/11-logging-observability.md) — KHÔNG log password/JWT raw
- [Rule 16: Claude Behavior](../../../../../../.claude/rules/16-claude-behavior.md) — Workflow + escalation

---

## Constraints cứng

- ❌ KHÔNG dùng MD5/SHA1 cho password hash → dùng `argon2id` (preferred) hoặc `bcrypt cost ≥ 12`
- ❌ KHÔNG sign JWT với HS256 → dùng RS256 (asymmetric)
- ❌ KHÔNG log JWT, refresh token, password — dù partial
- ❌ KHÔNG cho refresh token thời hạn > 30 ngày
- ❌ KHÔNG bypass tenant check (`@SkipTenantCheck` chỉ cho super admin với MFA)
- ❌ KHÔNG store 2FA secret plain — encrypt AES-256-GCM
- ❌ KHÔNG return chi tiết "user not found" / "wrong password" — chỉ "Email hoặc mật khẩu không đúng"

---

## Patterns bắt buộc

### Login
```typescript
async login(email: string, password: string, ip: string) {
  const user = await this.usersRepo.findByEmail(email);
  
  // Constant-time compare để tránh timing attack
  const dummyHash = '$argon2id$v=19$m=65536,t=3,p=4$dummy';
  const hashToCompare = user?.password_hash ?? dummyHash;
  
  const valid = await argon2.verify(hashToCompare, password);
  
  if (!user || !valid) {
    await this.recordFailedAttempt(email, ip);
    throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
  }
  
  if (user.locked_until && user.locked_until > new Date()) {
    throw new UnauthorizedException('Tài khoản bị khoá tạm thời');
  }
  
  // Check 2FA
  if (user.totp_enabled) {
    return { requires_2fa: true, challenge_id: await this.create2FAChallenge(user.id) };
  }
  
  return this.issueTokens(user);
}
```

### Permission check
```typescript
@UseGuards(JwtAuthGuard, AbilityGuard)
@CheckAbility({ action: 'update', subject: 'Order' })
async updateOrder(@Param('id') id: string, @Body() dto: UpdateOrderDto) {
  // ...
}
```

---

## Workflow khi cần sửa

1. **Đọc rule 01 + 02** đầy đủ
2. **Backup branch** trước khi push
3. **Test local** với 2FA enabled + tenant switching
4. **Code review ≥ 2 reviewers**, ít nhất 1 senior
5. **Pen-test sau deploy** (manual SQL injection, XSS, IDOR test)
6. **Monitor 24h** sau deploy: failed login spike? unusual JWT issue rate?

---

## Common pitfalls

- Quên gọi `revoke()` khi logout → token vẫn valid sau logout
- Refresh token rotation broken → user bị logout liên tục
- Tenant_id trong JWT bị tampered → check signature chặt
- 2FA secret gen bằng `Math.random()` thay vì `crypto.randomBytes`

---

## Liên hệ
Bug critical: ping Trí ngay.
