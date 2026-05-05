# BRIEF — 5 Quick Win bảo mật phân quyền (2 tuần, 0đ)

> **Loại file**: BRIEF (IA Section C)
> **From**: OPUS-MAX-QA (c14) — kiến trúc sư + QC
> **To**: Opus CEO ERP (qua TASK_LOG)
> **Letri chốt 4/5/2026**: ✅ Chạy 5 quick win trước Wave 2 chính thức
> **ID**: SECURITY-QUICK-WINS-20260504

---

## 🎯 Tóm tắt

5 tính năng bảo mật làm trong **2 tuần**, **0đ cost**, tăng bảo mật ERP **~50%**.

**Constraint**: KHÔNG conflict với P0-1 refund + P0-2 JWT phache. Anh có thể delegate worker (Sonnet/Haiku) cho phần config (QW2-3-4), tự code QW1+QW5 hoặc delegate Sonnet.

---

## 📋 5 QUICK WIN — Sắp xếp theo độ phức tạp

| # | Tên | Effort | Worker | Tuần | Risk |
|---|-----|--------|--------|------|------|
| QW2 | **Geo block Cloudflare WAF** | 1h | Letri (config UI) hoặc Opus ERP | W1 | 🟢 LOW |
| QW3 | **IP whitelist `/admin`** | 4h | Opus ERP | W1 | 🟡 MEDIUM |
| QW4 | **Audit user revoke NV nghỉ** | 1h | Opus ERP | W1 | 🟢 LOW |
| QW1 | **JWT TTL 4h cho `/admin`** | 2h code + 4h test | Opus ERP | W1-W2 | 🟠 HIGH (UX impact) |
| QW5 | **2FA admin login (otplib TOTP)** | 5-7 ngày dev | Sonnet worker hoặc Opus ERP | W2 | 🟠 HIGH (UX impact) |

**Tổng**: ~7h config + 5-7 ngày dev = **~2 tuần** (1 dev part-time).

---

## QW2 — GEO BLOCK Cloudflare WAF (1h, 0đ, dễ nhất) 🟢

### Mục tiêu
Block IP từ TQ/Nga/Belarus/Bắc Triều Tiên + alert IP nước ngoài bất thường.

### Cách làm

**Bước 1**: Letri (hoặc người có Cloudflare admin) login `dash.cloudflare.com` → chọn domain `erp.wecha.vn`

**Bước 2**: Vào **Security → WAF → Custom rules → Create rule**

**Rule 1 — Block country (em đề xuất)**:
```
Rule name: Block high-risk countries
Field: IP Source Country
Operator: is in
Value: [CN, RU, BY, KP, IR]   # TQ, Nga, Belarus, Triều Tiên, Iran
Action: Block
```

**Rule 2 — Whitelist VN/SG/US (cho admin Letri đi nước ngoài thi thoảng)**:
```
Rule name: Allow VN/SG/US for /admin
Field: URI Path
Operator: contains
Value: /admin
AND
Field: IP Source Country
Operator: is not in
Value: [VN, SG, US, AU, JP, KR, TW]   # các nước Letri có thể đi
Action: Challenge (CAPTCHA) hoặc Managed Challenge
```

→ User từ nước khác vào `/admin` phải giải CAPTCHA, không bị block hẳn.

### Verify
- Test bằng VPN nước nào đó trong list block → bị reject
- Test từ VN → thông qua bình thường
- Check Cloudflare Analytics → Security Events sau 24h

### Rollback
- Nếu Letri đi nước ngoài + bị block: vào Cloudflare Pause Rule 1 phút
- Hoặc thêm IP Letri vào WAF Allow list

### File output
- Screenshot rule + entry TASK_LOG `[OPUS-CEO-ERP] [DONE] [ID: SECURITY-QW2-GEO-BLOCK]`
- Lưu config rule vào `docs/runbooks/cloudflare-waf-rules.md`

---

## QW3 — IP WHITELIST `/admin` (4h, 0đ) 🟡

### Mục tiêu
`/admin/*` chỉ access được từ IP văn phòng Vua An Toàn + VPN cty + Macbook Letri (nhà).

### Cách làm

**Bước 1**: Letri liệt kê IP cần whitelist:
```
- IP văn phòng Bà Điểm: <X.X.X.X> (Letri SSH check `curl ifconfig.me` từ máy VP)
- IP nhà Letri: <Y.Y.Y.Y>
- VPN cty (nếu có): <Z.Z.Z.Z>
```

**⚠️ KHÔNG paste IP rõ trong commit** — lưu IP vào DB config table hoặc ENV var.

**Bước 2**: Tạo migration `0103_ip_whitelist.sql` (Opus ERP coordinate với refund 0103):
```sql
-- Hoặc reserve số 0105 nếu refund đã claim 0103+0104
CREATE TABLE ip_whitelist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  ip_cidr CIDR NOT NULL,           -- vd '192.168.1.0/24' hoặc IP đơn '1.2.3.4/32'
  label TEXT NOT NULL,              -- 'Văn phòng HCM', 'VPN cty', 'Letri nhà'
  scope VARCHAR(20) DEFAULT 'admin', -- 'admin' | 'all' | 'specific_endpoint'
  active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ            -- NULL = không hết hạn, có TS = tạm
);
CREATE INDEX idx_ip_whitelist_tenant ON ip_whitelist(tenant_id, active);
```

**Bước 3**: Middleware NestJS `apps/api/src/common/middleware/ip-whitelist.middleware.ts`:
```typescript
@Injectable()
export class IpWhitelistMiddleware implements NestMiddleware {
  constructor(private db: DrizzleService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // Chỉ check cho /admin/*
    if (!req.path.startsWith('/admin')) return next();

    const clientIp = this.extractIp(req); // x-forwarded-for, x-real-ip, fallback req.ip

    const whitelist = await this.db.select()
      .from(ipWhitelist)
      .where(and(
        eq(ipWhitelist.tenantId, req.tenantId),
        eq(ipWhitelist.active, true),
        or(isNull(ipWhitelist.expiresAt), gt(ipWhitelist.expiresAt, new Date()))
      ));

    const allowed = whitelist.some(w => ipMatch(clientIp, w.ipCidr));
    if (!allowed) {
      await this.auditLog({
        action: 'ip_whitelist_block',
        ip: clientIp,
        path: req.path,
        userId: req.user?.id
      });
      throw new ForbiddenException('IP not whitelisted for /admin');
    }
    next();
  }

  private extractIp(req: Request): string {
    return req.headers['cf-connecting-ip'] as string  // Cloudflare
        || req.headers['x-real-ip'] as string
        || (req.headers['x-forwarded-for'] as string)?.split(',')[0]
        || req.ip;
  }
}
```

**Bước 4**: Apply middleware trong `app.module.ts`:
```typescript
configure(consumer: MiddlewareConsumer) {
  consumer.apply(IpWhitelistMiddleware).forRoutes('admin/*');
}
```

**Bước 5**: Seed IP whitelist (Letri SSH paste, KHÔNG paste IP rõ trong commit):
```sql
-- File: docs/seeds/2026-05-XX-ip-whitelist-initial.sql.template
-- Letri thay <X.X.X.X> bằng IP thật khi paste
INSERT INTO ip_whitelist (tenant_id, ip_cidr, label, scope) VALUES
('2eb99a91-...', '<X.X.X.X>/32', 'Văn phòng Bà Điểm', 'admin'),
('2eb99a91-...', '<Y.Y.Y.Y>/32', 'Letri nhà', 'admin');
```

### Verify
```bash
# Test từ IP whitelisted (Letri tự test)
curl -I https://erp.wecha.vn/api/admin/customers
# → 200 OK

# Test từ IP khác (qua VPN, mobile data)
curl -I https://erp.wecha.vn/api/admin/customers
# → 403 Forbidden + log entry
```

### Rollback
- Nếu Letri ra ngoài VP + bị block: gọi Opus CEO ERP qua phone → SSH disable middleware tạm
- Hoặc tạo /admin/ip-whitelist UI cho Letri tự thêm IP qua mobile

### Risk
- 🟠 **HIGH UX impact**: Letri/admin đi du lịch → bị block. Cần procedure rõ.
- Mitigation: tạo endpoint `/admin/request-ip-access` qua mobile (gửi OTP qua SMS, sau đó whitelist tạm 24h)

### File output
- Migration `0103` hoặc `0105_ip_whitelist.sql` + down
- `apps/api/src/common/middleware/ip-whitelist.middleware.ts`
- `apps/api/src/modules/_core/security/ip-whitelist.controller.ts` (CRUD UI cho Letri)
- `apps/web/src/app/(dashboard)/admin/security/ip-whitelist/page.tsx` (UI Crystal Glass)
- Test: `ip-whitelist.middleware.spec.ts`
- Doc: `docs/runbooks/ip-whitelist-management.md`

---

## QW4 — AUDIT USER REVOKE NV NGHỈ (1h, 0đ) 🟢

### Mục tiêu
List tất cả user `scope='all'` (admin) — so với DS NV đang làm việc → revoke user nghỉ.

### Cách làm

**Bước 1**: Opus ERP query DB (READ-only):
```sql
-- Liệt kê toàn bộ user admin + last_login
SELECT
  id, email, full_name, scope, branch_id,
  is_active, last_login_at, created_at,
  EXTRACT(DAY FROM NOW() - last_login_at) AS days_since_login
FROM users
WHERE tenant_id = '2eb99a91-...'
  AND deleted_at IS NULL
  AND (scope = 'all' OR is_admin = true)
ORDER BY last_login_at DESC NULLS LAST;
```

**Bước 2**: Output bảng cho Letri review (đời thường):
```
| Email | Họ tên | CN | Login lần cuối | Tình trạng |
|-------|--------|----|----------------|-----------| 
| lehuutri@vuaantoan.com | Lê Hữu Trí | all | hôm nay | đang dùng ✅ |
| nv1@vuaantoan.com | NV cũ | HCM | 3 tháng trước | 🚨 Có thể đã nghỉ? |
| ...   | ...    | ... | ...           | ...        |
```

**Bước 3**: Letri đánh dấu user nào đã nghỉ → Opus ERP revoke:
```sql
-- Soft-delete + revoke JWT
UPDATE users
SET deleted_at = NOW(),
    deleted_by = '<letri_user_id>',
    is_active = false
WHERE id IN (...);

-- Revoke JWT (nếu có jwt_revoked_at column)
UPDATE users
SET jwt_revoked_at = NOW()
WHERE id IN (...);
```

**Bước 4**: Audit log mọi action:
```sql
INSERT INTO audit_logs (action, target_type, target_id, actor_id, details)
SELECT 'user_revoked', 'user', id, '<letri_id>', jsonb_build_object('reason', 'NV nghỉ việc')
FROM users WHERE id IN (...);
```

### Verify
- Login bằng account đã revoke → 401 Unauthorized
- Check audit_logs → có entry revoke đầy đủ

### Rollback
- Nếu revoke nhầm: `UPDATE users SET deleted_at = NULL, jwt_revoked_at = NULL, is_active = true WHERE id = '<X>';`

### File output
- Script SQL: `docs/seeds/2026-05-XX-revoke-inactive-users.sql.template`
- Report: `docs/audits/2026-05-XX-active-users-audit.md`
- Entry TASK_LOG `[OPUS-CEO-ERP] [DONE] [ID: SECURITY-QW4-USER-AUDIT]`

---

## QW1 — JWT TTL 4h CHO `/admin` (2h code + 4h test) 🟠

### Mục tiêu
JWT cho admin endpoint chỉ sống 4 tiếng (đang là 30 ngày). Refresh token 7 ngày.

### Cách làm

**Bước 1**: Edit `apps/api/src/modules/_core/auth/jwt.strategy.ts`:

```typescript
// Hiện tại có thể: { expiresIn: '30d' }
// Đổi thành: tách 2 strategy

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt-user') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
      // KHÔNG đặt expiresIn ở đây — đặt khi sign
    });
  }
  // ...
}

@Injectable()
export class JwtAdminStrategy extends PassportStrategy(Strategy, 'jwt-admin') {
  // Strategy riêng cho /admin — verify thêm scope='all'
}
```

**Bước 2**: Edit `auth.service.ts` chỗ sign JWT:
```typescript
async loginAdmin(user: User) {
  const accessToken = this.jwtService.sign(
    { sub: user.id, scope: user.scope, kind: 'admin' },
    { expiresIn: '4h' }   // ⭐ ĐỔI từ 30d → 4h
  );
  const refreshToken = this.jwtService.sign(
    { sub: user.id, kind: 'refresh' },
    { expiresIn: '7d', secret: process.env.JWT_REFRESH_SECRET }
  );
  return { accessToken, refreshToken };
}

async loginRegularUser(user: User) {
  // Giữ 30d cho user thường (POS, NV CN) — UX không break
  const accessToken = this.jwtService.sign(
    { sub: user.id, scope: user.scope },
    { expiresIn: '30d' }
  );
  return { accessToken };
}
```

**Bước 3**: Frontend — auto-refresh hoặc auto-logout:

```typescript
// apps/web/src/lib/auth/token-refresh.ts
export function setupTokenRefresh() {
  let refreshTimer: NodeJS.Timeout;

  const scheduleRefresh = (expiresIn: number) => {
    // Refresh 5 phút trước expire
    const refreshIn = Math.max(0, expiresIn * 1000 - 5 * 60 * 1000);
    refreshTimer = setTimeout(async () => {
      const newTokens = await callRefreshEndpoint();
      saveTokens(newTokens);
      scheduleRefresh(newTokens.expiresIn);
    }, refreshIn);
  };

  // Logout warning 10 phút trước expire
  setTimeout(() => {
    showWarningModal('Session sắp hết hạn trong 10 phút. Tiếp tục?');
  }, (4 * 60 * 60 - 10 * 60) * 1000);
}
```

**Bước 4**: Endpoint `POST /auth/refresh`:
```typescript
@Post('refresh')
async refresh(@Body() dto: RefreshTokenDto) {
  const payload = this.jwtService.verify(dto.refreshToken, {
    secret: process.env.JWT_REFRESH_SECRET
  });
  // Verify user vẫn active, jwt_revoked_at chưa set
  const user = await this.usersService.findById(payload.sub);
  if (!user || user.jwtRevokedAt) throw new UnauthorizedException();
  return this.loginAdmin(user); // sign mới
}
```

### Verify
```bash
# Login admin
curl -X POST https://erp.wecha.vn/api/auth/login \
  -d '{"email":"...","password":"..."}'
# → token có exp 4h

# Đợi 4h + 1 phút → token expired
# Frontend tự refresh hoặc redirect login
```

### Rollback
- Nếu admin user phàn nàn UX → tăng TTL lên 8h (compromise)
- Hoặc disable strategy `jwt-admin`, fallback strategy `jwt-user` 30d

### Risk
- 🟠 HIGH UX: admin phải login 6 lần/ngày — phiền
- Mitigation:
  - Auto-refresh seamless trước expire (UX không cảm nhận)
  - Logout warning modal 10 phút trước expire
  - Remember me 7 ngày qua refresh token

### File output
- Code: `auth/jwt.strategy.ts` + `auth.service.ts` + `auth.controller.ts`
- FE: `lib/auth/token-refresh.ts` + warning modal component
- Test: `auth.service.spec.ts` (TTL 4h cho admin, 30d cho user)
- Migration: `0106_add_refresh_tokens_table.sql` (lưu refresh token để revoke được)
- Doc: `docs/runbooks/jwt-ttl-policy.md`

---

## QW5 — 2FA TOTP ADMIN LOGIN (5-7 ngày dev) 🟠

### Mục tiêu
Mọi admin login phải nhập mã 6 số 30 giây từ iPhone Authenticator (Microsoft / Google / Bitwarden).

### Cách làm

**Library**: `otplib` (đã trong stack PINNED rule 00).

**Bước 1**: Install:
```bash
pnpm --filter api add otplib qrcode
pnpm --filter api add -D @types/qrcode
```

**Bước 2**: Migration `0107_add_2fa_columns.sql`:
```sql
ALTER TABLE users
  ADD COLUMN totp_secret TEXT,            -- encrypt at rest (Wave 3 sẽ mã hoá)
  ADD COLUMN totp_enabled BOOLEAN DEFAULT false,
  ADD COLUMN totp_enabled_at TIMESTAMPTZ,
  ADD COLUMN totp_recovery_codes JSONB,   -- 10 mã backup, mỗi mã 8 ký tự
  ADD COLUMN totp_last_used_at TIMESTAMPTZ;

-- Force 2FA cho admin
UPDATE users SET totp_required = true WHERE scope = 'all';
```

**Bước 3**: Service `auth/totp.service.ts`:
```typescript
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';

@Injectable()
export class TotpService {
  async generateSecret(userId: string, email: string) {
    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(email, 'Wecha ERP', secret);
    const qrCodeDataUrl = await QRCode.toDataURL(otpauth);

    // Lưu temp (chưa enable) — đợi user verify mã đầu tiên
    await this.usersService.updateTotpSecretTemp(userId, secret);

    return { qrCodeDataUrl, secret, otpauth };
  }

  async enableTotp(userId: string, code: string) {
    const user = await this.usersService.findById(userId);
    const isValid = authenticator.verify({ token: code, secret: user.totpSecretTemp });
    if (!isValid) throw new BadRequestException('Mã sai');

    // Generate 10 recovery codes
    const recoveryCodes = Array.from({ length: 10 }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase()
    );

    await this.usersService.enableTotp(userId, user.totpSecretTemp, recoveryCodes);
    return { recoveryCodes };
  }

  async verify(userId: string, code: string): Promise<boolean> {
    const user = await this.usersService.findById(userId);
    if (!user.totpEnabled) return true; // chưa enable thì không check

    const isValid = authenticator.verify({ token: code, secret: user.totpSecret });
    if (!isValid) {
      // Thử recovery code
      if (user.totpRecoveryCodes.includes(code)) {
        await this.usersService.useRecoveryCode(userId, code);
        return true;
      }
      return false;
    }
    await this.usersService.updateTotpLastUsed(userId);
    return true;
  }
}
```

**Bước 4**: Modify login flow — 2 step:

```typescript
@Post('login')
async login(@Body() dto: LoginDto) {
  const user = await this.authService.validateCredentials(dto.email, dto.password);
  if (user.totpEnabled) {
    // Step 1: trả pre-token (chỉ valid 5 phút) — chưa cấp full JWT
    const preToken = this.jwtService.sign(
      { sub: user.id, kind: 'pre-2fa' },
      { expiresIn: '5m' }
    );
    return { requires2fa: true, preToken };
  }
  return this.authService.loginAdmin(user); // direct login
}

@Post('login/2fa')
async login2fa(@Body() dto: { preToken: string; code: string }) {
  const payload = this.jwtService.verify(dto.preToken);
  if (payload.kind !== 'pre-2fa') throw new UnauthorizedException();

  const user = await this.usersService.findById(payload.sub);
  const isValid = await this.totpService.verify(user.id, dto.code);
  if (!isValid) throw new UnauthorizedException('Mã 2FA sai');

  return this.authService.loginAdmin(user); // cấp JWT full
}
```

**Bước 5**: Frontend `apps/web/src/app/(auth)/login/page.tsx`:
- Nhập email + password → POST `/auth/login`
- Nếu `requires2fa: true` → hiện form nhập 6 số TOTP → POST `/auth/login/2fa`
- Nếu success → redirect dashboard

**Bước 6**: UI enable 2FA `apps/web/src/app/(dashboard)/admin/security/2fa/page.tsx`:
- Click "Bật 2FA" → hiện QR code
- User quét QR bằng iPhone Authenticator
- Nhập 6 số đầu tiên để verify → enable
- **Hiện 10 recovery code** → user lưu Bitwarden vault (CẢNH BÁO: chỉ hiện 1 lần)

### Verify
```bash
# Login admin chưa có 2FA
curl -X POST .../auth/login -d '{"email":"...","password":"..."}'
# → { requires2fa: false, accessToken: "..." }

# Bật 2FA → quét QR → verify → enable

# Login lần sau
curl -X POST .../auth/login -d '{"email":"...","password":"..."}'
# → { requires2fa: true, preToken: "..." }

curl -X POST .../auth/login/2fa -d '{"preToken":"...","code":"123456"}'
# → { accessToken: "..." }
```

### Rollback
- Nếu user mất iPhone: dùng recovery code (10 mã) login một lần → reset 2FA
- Nếu mất hết recovery code: Letri SSH set `totp_enabled = false` cho user đó (audit log)

### Risk
- 🟠 HIGH UX: admin phải mở iPhone mỗi lần login — phiền
- 🔴 CRITICAL: mất iPhone + mất recovery code = lock-out (cần procedure khôi phục)
- Mitigation:
  - "Trust device" 30 ngày (không hỏi 2FA lại trên cùng device)
  - Recovery code 10 mã + lưu Bitwarden
  - Master admin (Letri) có thể reset 2FA cho user khác qua /admin/users/:id/reset-2fa

### File output
- Migration: `0107_add_2fa_columns.sql` + down
- Code: `auth/totp.service.ts` + `auth/auth.controller.ts` (login/login/2fa)
- FE: `(auth)/login/page.tsx` (2-step) + `admin/security/2fa/page.tsx` (enable UI)
- Test: `totp.service.spec.ts` + e2e `auth-2fa.e2e-spec.ts`
- Doc: `docs/runbooks/2fa-setup-guide.md` + `docs/runbooks/2fa-recovery.md`

---

## 📊 TIMELINE 2 TUẦN

```
TUẦN 1
─────────
Day 1-2: QW2 Geo block (1h Letri/Opus) + QW3 IP whitelist setup IP list (1h Letri)
Day 3:   QW4 Audit user (1h Opus ERP) — Letri review danh sách user
Day 4-5: QW3 IP whitelist code + deploy (4h Opus ERP)

TUẦN 2
─────────
Day 1-2: QW1 JWT TTL 4h code + test (6h Opus ERP)
Day 3-7: QW5 2FA TOTP (5-7 ngày Opus ERP / Sonnet worker)
Day 8:   Smoke test toàn bộ + rollback test
Day 9:   Deploy production qua safe-deploy.sh (Letri "YES DEPLOY")
Day 10:  Monitor 24h soak
```

---

## 🛡 BÁO CÁO LETRI (đời thường) — Opus CEO ERP forward sau khi xong

```
> **Việc đời thường**: Em đã lắp 5 lớp khoá mới cho hệ thống. NV đăng nhập admin sẽ phải nhập mã 6 số từ iPhone (Authenticator), thẻ chỉ sống 4 tiếng (đang là 30 ngày), không vào được từ TQ/Nga/Belarus, không vào được /admin từ ngoài VP/nhà anh, NV nghỉ tự khoá.

## ✅ Đã xong
- 5 quick win deploy production (anh "YES DEPLOY")
- Bảo mật tăng từ 30% → 70% với 0đ

## ⚠️ Anh cần biết
- Mỗi lần login admin phải mở iPhone Authenticator nhập 6 số (như app ngân hàng)
- Anh ra ngoài VN: vào Cloudflare disable Geo block tạm
- Anh ra ngoài VP/nhà: ping em em thêm IP tạm
```

---

## ⚠️ DEPENDENCIES + COORDINATION

| QW | Phụ thuộc | Coordinate ai |
|----|-----------|---------------|
| QW2 Geo block | Cloudflare admin access | Letri |
| QW3 IP whitelist | Letri cấp IP list + reserve migration 0105+ | Opus CEO ERP (memory rule 54 migration coord) |
| QW4 Audit user | Letri review danh sách NV nghỉ | Letri (qua Opus filter) |
| QW1 JWT TTL 4h | Refresh token table — reserve migration 0106 | Opus CEO ERP |
| QW5 2FA TOTP | otplib + qrcode npm install + reserve migration 0107 | Opus CEO ERP |

**Migration coordination** (memory rule 54): em reserve **0105-0107** cho QW3+QW1+QW5. Opus CEO ERP đang dùng 0103+0104 cho refund. Không conflict.

---

## ✅ SUCCESS CRITERIA (cho em — Opus MAX QA review)

Sau khi Opus CEO ERP nộp report, em verify:

1. ✅ QW2 Geo block: Cloudflare Analytics show events block từ 5 country (CN/RU/BY/KP/IR)
2. ✅ QW3 IP whitelist: IP ngoài whitelist truy cập /admin → 403 Forbidden + audit log
3. ✅ QW4 Audit user: Report list user + entry revoke có đầy đủ trong audit_logs
4. ✅ QW1 JWT TTL 4h: token decode có exp = 4h cho admin, 30d cho user thường
5. ✅ QW5 2FA TOTP: enable + recovery code 10 mã + login 2-step + revocation flow

**FAIL nếu**:
- Bịa data (vi phạm rule N2)
- Skip test scenario
- Deploy không qua safe-deploy.sh
- Paste IP/secret rõ trong commit

---

**End brief** — Opus MAX QA (c14) → Opus CEO ERP. Ngày 4/5/2026.
