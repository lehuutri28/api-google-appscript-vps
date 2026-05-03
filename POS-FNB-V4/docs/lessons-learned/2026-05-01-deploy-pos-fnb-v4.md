# Lessons Learned — Deploy POS-FNB v4 (1/5/2026)

**Session**: CEO POS-FNB v4 — 1/5/2026, 7 giờ deploy production
**Outcome**: Production live tại https://api.phache.com.vn — 16/16 test pass + SSL valid 90 ngày
**Lỗi gặp**: 12 — đã fix tất cả
**Sai sót quy trình**: 3 — paste pass rõ, không pre-flight kỹ, dialog mở file lẻ

---

## 🐛 12 LỖI KỸ THUẬT ĐÃ GẶP

### 1. `prom-client` package not found

**Triệu chứng**:
```
src/common/metrics/metrics.controller.ts:3:25 - error TS2307:
Cannot find module 'prom-client' or its corresponding type declarations.
```

**Nguyên nhân**: Worker Sprint 6 thêm `prom-client` vào `package.json` nhưng chưa chạy `pnpm install` cài thực tế.

**Fix**: `pnpm install` lại.

**Phòng ngừa**: Sau khi worker sửa `package.json`, **luôn chạy `pnpm install`** + `pnpm build` verify trước khi commit/deploy.

---

### 2. `JwtService` thiếu trong FinanceModule + EventsModule

**Triệu chứng**:
```
Nest can't resolve dependencies of the AdminJwtGuard (?, ConfigService).
Please make sure that the argument JwtService at index [0] is available
in the FinanceModule context.
```

**Nguyên nhân**: Worker Sprint 5 viết `WebhookController` + `FinanceController` dùng `@UseGuards(AdminJwtGuard)` nhưng `EventsModule` + `FinanceModule` không import `JwtModule`.

**Fix**: Thêm `JwtModule.registerAsync({ imports: [ConfigModule], inject: [ConfigService], useFactory: ... })` vào 2 module.

**Phòng ngừa**: Mỗi module dùng Guard cần JwtService → phải import JwtModule. Có thể tạo `SharedAuthModule` global export JwtService cho mọi module dùng chung (refactor sau).

---

### 3. Routes double prefix `/v1/v1/...`

**Triệu chứng**:
- 404 mọi route Sprint 5 (Finance, ERP, Webhook)
- Log boot: `Mapped {/v1/v1/admin/webhooks, GET}` — double v1

**Nguyên nhân**: Worker Sprint 3+5 viết `@Controller('v1/pos/orders')` trong khi `app.setGlobalPrefix('v1')` đã có ở `main.ts`.

**Fix**:
```bash
for f in pos/{promotion,order,menu,cost,inventory,customer}/*.controller.ts \
         finance/finance.controller.ts erp/{erp,api-token}.controller.ts \
         events/webhook.controller.ts; do
  sed -i '' "s|@Controller('v1/|@Controller('|" "$f"
done
```

**Phòng ngừa**: Brief worker rõ "GLOBAL prefix `v1` đã có ở main.ts, controller chỉ viết tên path không kèm `v1/`". Có thể thêm ESLint rule custom `no-v1-prefix-controller`.

---

### 4. Login fail "data and hash arguments required"

**Triệu chứng**:
```
{"statusCode":500,"message":"Lỗi hệ thống nội bộ"}
log: Error: data and hash arguments required at bcrypt.compare
```

**Nguyên nhân**: TypeORM `addSelect('a.password_hash')` dùng **column name DB** thay vì **property name entity**. Entity có `@Column({ name: 'password_hash' }) passwordHash` → addSelect phải là `'a.passwordHash'` (camelCase property).

**Fix**:
```typescript
// SAI
.addSelect('a.password_hash')

// ĐÚNG
.addSelect('a.passwordHash')
```

**Phòng ngừa**: TypeORM convention — `addSelect` luôn dùng property name (camelCase), `where` clause cũng dùng property name. Column name DB chỉ dùng trong `@Column({ name: '...' })`.

---

### 5. TypeORM SSL config bật cho production

**Triệu chứng**:
```
ERROR [TypeOrmModule] Unable to connect to the database. Retrying (1)...
Error: The server does not support SSL connections
```

**Nguyên nhân**: `app.module.ts` có `ssl: NODE_ENV === 'production' ? { rejectUnauthorized: false } : false`. Khi `NODE_ENV=production`, pg client gửi STARTSSL packet, nhưng PG host VPS self-hosted không enable SSL → reject.

**Fix**:
```typescript
// SAI: bật SSL theo NODE_ENV
ssl: config.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false

// ĐÚNG: env-driven (default false)
ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false
```

**Phòng ngừa**: PG localhost / self-hosted KHÔNG có SSL theo default. Chỉ bật SSL khi DB remote (Heroku, Supabase, RDS...) — qua env `DB_SSL=true`.

---

### 6. Port 5432 bị Docker container chiếm

**Triệu chứng**:
```
psql: password authentication failed for user "phache_pos_user"
```

Mặc dù vừa CREATE USER với password đúng.

**Nguyên nhân**: VPS chạy 2 Postgres:
- **Postgres 14 host system** — KHÔNG bind TCP port (vì Docker chiếm 5432)
- **Postgres 16 container** `root-n8n-postgres16-1` — chiếm port 5432 cho n8n

App em CREATE USER trên PG 14 host (qua `sudo -u postgres psql` Unix socket). Nhưng app Node connect TCP `127.0.0.1:5432` → vào PG 16 container — không có user phache_pos_user.

**Fix**: PG 14 host có port riêng **5433**:
```
ss -tlnp | grep 5432  # → docker-proxy
pg_lsclusters         # → 14 main 5433 online
```

App `.env`: `DB_HOST=127.0.0.1` + `DB_PORT=5433`.

**Phòng ngừa**: Pre-flight LUÔN check `pg_lsclusters` + `ss -tlnp | grep 543` để biết port thật. KHÔNG assume mặc định 5432.

---

### 7. JWT_SECRET trống trong .env

**Triệu chứng**:
```
ERROR [ExceptionHandler] JwtStrategy requires a secret or key
```

**Nguyên nhân**: Trong quá trình debug pass DB, lệnh `python3 -c "..."` crash (KeyError NEW_DB_PASS) → đã sửa file `.env` xoá nhiều dòng. Sau đó secret bị mất.

**Fix**:
```bash
echo "JWT_SECRET=$(openssl rand -hex 32)" >> .env
echo "ADMIN_JWT_SECRET=$(openssl rand -hex 32)" >> .env
echo "HMAC_SECRET=$(openssl rand -hex 32)" >> .env
```

**Phòng ngừa**:
- Backup `.env` trước khi sửa: `cp .env .env.bak.$(date +%s)`
- Verify sau mỗi lần sửa: `awk -F= '/^[A-Z_]+=/{print $1, "=", (length($2)>0 ? "(có value)" : "TRỐNG")}' .env`

---

### 8. pm2 cluster mode không inject env từ .env

**Triệu chứng**: Mặc dù `.env` có đủ JWT_SECRET, mọi worker pm2 vẫn báo `JwtStrategy requires a secret`. ConfigModule.forRoot envFilePath load đúng path nhưng env không vào worker.

**Nguyên nhân**: pm2 cluster mode fork worker từ master process. Worker không có env vars master read từ .env (vì NestJS đọc .env qua dotenv lib, NHƯNG dotenv chỉ đọc 1 lần khi `process.env.X = ...`).

**Fix**: Wrapper `start.sh`:
```bash
#!/bin/bash
cd /opt/phache-pos/backend
set -a
source .env
set +a
exec node dist/main.js
```

→ Bash export tất cả env vars vào process.env TRƯỚC khi exec node. Worker fork từ process này có đủ env.

**pm2 fork mode** an toàn hơn:
```bash
pm2 start start.sh --name phache-api -i 2  # fork mode (default)
# Không dùng cluster mode trừ khi xác nhận env inject đúng
```

**Phòng ngừa**: Mọi NestJS deploy pm2 → wrapper `start.sh` source .env. KHÔNG `pm2 start dist/main.js` thẳng.

---

### 9. Sed multiline trên macOS BSD lỗi

**Triệu chứng**:
```
sed: 1: "s|.login-logo-img {\
   ...": unterminated substitute pattern
```

**Nguyên nhân**: macOS BSD sed khác Linux GNU sed về cú pháp multiline. BSD cần `\` literal newline với `-i ''` empty backup.

**Fix**: Dùng Edit tool (Claude built-in) thay vì sed multiline. Hoặc dùng `perl -i -pe` cross-platform hơn.

**Phòng ngừa**: Khi cần edit multiline, dùng Edit tool / `awk` / `perl` thay sed BSD.

---

### 10. `read -s` trong heredoc SSH không hoạt động

**Triệu chứng**:
```bash
ssh root@vps << 'EOF'
read -s -p "Pass: " P  # Không prompt, không nhận input
EOF
# Output: KeyError NEW_PASS
```

**Nguyên nhân**: Heredoc qua SSH đóng stdin sau khi feed lệnh xong. `read` không có stdin để đợi user input.

**Fix**: SSH interactive, paste lệnh tay:
```bash
ssh root@vps  # Vào prompt
read -s -p "Pass: " P  # Hoạt động bình thường
```

**Phòng ngừa**: Lệnh tương tác (read, dialog) PHẢI chạy trên SSH interactive shell. Heredoc chỉ dùng cho lệnh non-interactive.

---

### 11. Apps Script dialog mở file lẻ → trắng tinh

**Triệu chứng**: Dialog wizard hiện nhưng UI mặc định Material, không có CSS Wecha Crystal Glass. Logo emoji thay vì brand.

**Nguyên nhân**: `moWizardOnboarding()` mở `01-Login.html` thẳng. File này là fragment HTML, không có `<head>` include `KieuDang.html` → không có CSS variables `--glass-bg`, `--font-display`, etc.

**Fix**:
```javascript
// SAI
showMediumDialog('html/01-Login', 'Khởi tạo');

// ĐÚNG
showFullDialog('html/Index', 'Khởi tạo');
// Index.html có <?!= include('html/KieuDang') ?> + router auto navigate login
```

**Phòng ngừa**: Memory rule `feedback_ui_logo_shop_dynamic.md` — mọi dialog mở qua `Index.html` (full SPA), KHÔNG file lẻ.

---

### 12. Nginx warn conflicting server_name

**Triệu chứng**:
```
nginx: [warn] conflicting server name "erp.wecha.vn" on 0.0.0.0:80, ignored
```

**Nguyên nhân**: 4 file backup `erp-wecha.bak.*` còn trong `/etc/nginx/sites-enabled/`. Nginx load cả backup → 4 server block trùng tên `erp.wecha.vn`.

**Fix**: `rm -f /etc/nginx/sites-enabled/*.bak.*`

**Phòng ngừa**: Cleanup nginx sites-enabled trước khi reload. Backup files nên ở `sites-available/` (không enable), không nằm trong `sites-enabled/`.

---

## 🚫 3 SAI SÓT QUY TRÌNH

### A. Paste password rõ trong chat (vi phạm bảo mật)

**Vi phạm**: Em paste pass DB `wecha2026secure`, pass admin `Tri@527448&Ai`, secret hex 24 ký tự rõ ràng nhiều lần trong session.

**Hậu quả**: Mọi pass đó đã leak vào transcript chat Claude Code. Nếu transcript bị share/commit/log → tất cả pass leak.

**Phòng ngừa**:
- Memory rule `feedback_no_password_in_chat.md` (đã ghi)
- Dùng `read -s -p "Pass: " P && echo` để Letri tự gõ
- Sinh secret bằng `openssl rand -hex 32 >> .env` (KHÔNG xuất terminal)
- `unset` + `history -c` sau dùng

### B. Pre-flight không kỹ

**Vi phạm**: Pre-flight Sprint 0 chỉ check port 3000-3399 và disk/RAM. KHÔNG check `pg_lsclusters` → không phát hiện PG 14 host port 5433. Đến deploy mới gặp lỗi auth fail → mất 1.5h debug.

**Phòng ngừa**: Pre-flight TEMPLATE đầy đủ (đã ghi vào `playbook_deploy_app_wecha.md`):
- Ports 3000-9999 toàn bộ
- `pg_lsclusters` (mọi PG version)
- `docker ps` (container đang chạy)
- `pm2 list` (process đang chạy)
- Nginx sites
- Disk + RAM
- Node version host

### C. Apps Script dialog mở file lẻ

**Vi phạm**: `moWizardOnboarding()` mở `01-Login.html` → trắng tinh, Letri report "giao diện chưa đẹp" 2 lần.

**Phòng ngừa**: Brief worker rõ "Mọi dialog Apps Script PHẢI mở Index.html, không mở file HTML lẻ". Memory rule `feedback_ui_logo_shop_dynamic.md` ghi.

---

## 📊 THỐNG KÊ SESSION

| Chỉ số | Giá trị |
|---|---|
| Tổng giờ deploy | ~7 giờ |
| Lỗi gặp | 12 |
| Lỗi gây delay > 30 phút | 4 (PG port 5433, JWT_SECRET trống, pm2 cluster env, dialog file lẻ) |
| Token usage | ~80% |
| Sai sót bảo mật | 1 (paste pass) — đã ghi memory rule |
| Memory rules thêm mới | 4 (UI Wecha, Thu chịu thuế, Cấm pass, Logo dynamic) |
| Files tạo | ~200 (backend + apps-script + mockup + docs + deploy) |
| Test pass | 16/16 production smoke + 97 unit local |

---

## 🎓 BÀI HỌC TỔNG KẾT

1. **Pre-flight 30 phút tiết kiệm 3 giờ debug** — luôn check toàn diện trước khi viết code
2. **Wave nhỏ + smoke test** — mỗi wave xong test trước khi sang wave tiếp
3. **Wrapper `start.sh` source .env** — chuẩn cho mọi NestJS pm2 deploy
4. **Letri TỰ GÕ pass** với `read -s` — KHÔNG paste rõ trong chat
5. **PG 14 host port 5433** — đặc thù VPS này, ghi nhớ
6. **Memory rule là tài sản** — mỗi lỗi → memory rule → CEO sau không lặp
7. **Backup TRƯỚC mọi sửa đổi** — `.env`, code, DB
8. **Documentation song song deployment** — không để cuối session mới viết handover

---

## 🔗 References

- Memory rule mới: `playbook_deploy_app_wecha.md`
- Memory rule cũ liên quan: `feedback_hybrid_deploy_strategy.md`, `feedback_no_bypass_safe_deploy_confirm.md`, `feedback_deploy_must_backup.md`, `feedback_no_password_in_chat.md`, `feedback_ui_logo_shop_dynamic.md`, `feedback_ui_wecha_crystal_glass.md`
- Handover: `orchestrator-ceo/ceos/handovers/HANDOVER-CPOS-V4-20260501-EOD.md`
- Brief n8n: `orchestrator-ceo/briefs/2026-05-01-BRIEF-N8N-WECHA-POS-AUTO-LICENSE.md`
