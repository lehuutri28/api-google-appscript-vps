# DEPLOY GUIDE — Auto-PosKey Flow

**Branch**: `feat/auto-poskey-flow`
**Commits**: `75a6bbf` (code) + test commit
**Target**: `https://api.phache.com.vn` (VPS 157.10.199.124, `/opt/phache-pos/backend/`)
**ETA**: 1h

---

## ⚠️ Cần Letri OK trước

| # | Hành động | Lý do |
|---|---|---|
| 1 | OK em SSH READ production (Wave 0) | Pre-flight check port/PG/disk |
| 2 | OK em SSH WRITE (Wave 1-3) | Backup + rsync + migration + pm2 reload |
| 3 | Tạo App Password Gmail vuaantoan@gmail.com | Để gửi mail tự động cho khách |
| 4 | Mở terminal sẵn để gõ "YES DEPLOY" 3 lần | Theo memory rule no-bypass-safe-deploy |

---

## Wave 0 — Pre-flight (READ ONLY)

```bash
ssh root@157.10.199.124 'echo "=== Date ===" && date \
  && echo "=== Port 3110 ===" && ss -tlnp | grep ":3110 " \
  && echo "=== PG ===" && pg_lsclusters \
  && echo "=== pm2 ===" && pm2 list \
  && echo "=== Migrations ===" && sudo -u postgres psql phache_pos_db -c "SELECT name FROM apipos_migrations ORDER BY id DESC LIMIT 5;" \
  && echo "=== Disk ===" && df -h / \
  && echo "=== Backup ===" && ls /backup/phache-pos/db/ | tail -3'
```

→ Verify: pm2 `phache-api` online, PG 14 port 5433, disk ≥ 5GB, backup dir exists.

## Wave 1 — BACKUP (Letri "YES DEPLOY" lần 1)

```bash
ssh root@157.10.199.124 << 'WAVE1'
TS=$(date +%Y%m%d-%H%M)
mkdir -p /backup/phache-pos/{db,code}/$TS
pg_dump -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db | gzip > /backup/phache-pos/db/$TS/phache_pos_db-pre-autopay.sql.gz
tar czf /backup/phache-pos/code/$TS/backend-pre-autopay.tar.gz -C /opt/phache-pos backend --exclude=node_modules --exclude=dist
cp /opt/phache-pos/backend/.env /backup/phache-pos/code/$TS/.env.backup
ls -lh /backup/phache-pos/{db,code}/$TS/
echo "[OK] Backup TS=$TS"
WAVE1
```

## Wave 2 — RSYNC code (Letri "YES DEPLOY" lần 2)

```bash
cd /Users/letri/Projects/erp-project/POS-FNB-V4/backend
rsync -avz --exclude='node_modules' --exclude='.env' --exclude='dist' --exclude='*.log' --exclude='coverage' --exclude='.git' \
  ./ root@157.10.199.124:/opt/phache-pos/backend/

ssh root@157.10.199.124 'cd /opt/phache-pos/backend && ls src/modules/orders src/modules/promo-codes src/modules/vietqr src/modules/bank-webhooks src/modules/mailer src/modules/notifications src/modules/cron 2>&1 | head -20'
```

## Wave 3 — INSTALL + MIGRATION + RELOAD (Letri "YES DEPLOY" lần 3)

```bash
ssh root@157.10.199.124 << 'WAVE3'
cd /opt/phache-pos/backend
pnpm install --prod=false 2>&1 | tail -10
pnpm build 2>&1 | tail -5
pnpm migration:show
echo "---RUNNING MIGRATION---"
pnpm migration:run 2>&1 | tail -20
sudo -u postgres psql phache_pos_db -c "\dt apipos_lic_orders apipos_promo_codes apipos_pos_audit apipos_bank_transactions" 2>&1 | tail -10
pm2 reload phache-api --update-env
sleep 5
pm2 list | grep phache-api
curl -s http://localhost:3110/v1/health | head -3
WAVE3
```

## Wave 4 — Smoke test production

```bash
curl -s https://api.phache.com.vn/v1/health | jq .

# Tạo order test
curl -sX POST https://api.phache.com.vn/v1/public/orders \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@phache.vn","phone":"0900000000","shop_name":"Test Quan","owner_name":"Test","plan_code":"trial","industry":"fnb"}' | jq .

# Lấy ORDER_TOKEN từ response → test các endpoint còn lại
ORDER_TOKEN=<paste>
curl -s https://api.phache.com.vn/v1/public/orders/$ORDER_TOKEN/qr | jq .
curl -s https://api.phache.com.vn/v1/public/orders/$ORDER_TOKEN/status | jq .
```

## Wave 5 — Seed promo demo (optional)

```bash
ssh root@157.10.199.124 'cd /opt/phache-pos/backend && pnpm exec ts-node src/database/seeds/2026-05-02-promo-codes-demo.seed.ts 2>&1 | tail -10'
```

→ 5 mã: WELCOME1M (free 1m, 20 lượt), WECHAVIP6M (free 6m, 10 lượt), LIFEVIP (free lifetime, 5 lượt), GIAM20 (20% off), GIAM100K (-100k).

## Wave 6 — ENV update (Letri tự gõ qua `read -s`)

```bash
ssh root@157.10.199.124  # Letri SSH interactive
cd /opt/phache-pos/backend

read -s -p "SMTP App Password Gmail (vuaantoan@gmail.com): " SMTP_PASS && echo

cat >> .env <<ENV
# === Auto-PosKey 2026-05-02 ===
SEPAY_API_KEY=
SEPAY_WEBHOOK_SECRET=$(openssl rand -hex 32)
SEPAY_API_BASE=https://my.sepay.vn/userapi
BANK_ACCOUNT_NUMBER=1152189999
BANK_BIN=970436
BANK_ACCOUNT_NAME=CT TNHH VUA AN TOAN
VIETQR_TEMPLATE=compact2
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=vuaantoan@gmail.com
SMTP_PASS=$SMTP_PASS
SMTP_FROM_NAME=Wecha POS
SMTP_FROM_EMAIL=vuaantoan@gmail.com
TRIAL_DAYS=30
ORDER_TTL_HOURS=24
LANDING_URL=https://phache.com.vn/dang-ky/pos-app
PUBLIC_BASE_URL=https://api.phache.com.vn
ENV

unset SMTP_PASS
history -c
chmod 600 .env
pm2 reload phache-api --update-env
exit
```

> SEPAY_API_KEY rỗng tạm — em điền sau khi đăng ký Sepay xong.
> GOOGLE_SA_*, TELEGRAM_* defer Phase 2.

## Wave 7 — Rollback (nếu có sự cố)

```bash
ssh root@157.10.199.124 << 'ROLLBACK'
cd /opt/phache-pos/backend
pnpm migration:revert
pm2 reload phache-api

TS=<latest_backup_ts>
# Restore code:
# tar xzf /backup/phache-pos/code/$TS/backend-pre-autopay.tar.gz -C /opt/phache-pos/
# Restore DB (DESTRUCTIVE):
# gunzip -c /backup/phache-pos/db/$TS/phache_pos_db-pre-autopay.sql.gz | psql -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db
ROLLBACK
```

---

## Tóm tắt Letri gõ gì lúc nào

| Wave | Letri làm | Em làm |
|---|---|---|
| 0 | "OK pre-flight" | SSH READ check VPS |
| 1 | "YES DEPLOY backup" | pg_dump + tar code + cp .env |
| 2 | "YES DEPLOY rsync" | rsync code mới lên VPS |
| 3 | "YES DEPLOY migration" | build + migration:run + pm2 reload |
| 4 | (xem kết quả em báo) | curl smoke test 4 endpoint |
| 5 | (optional skip) | seed 5 mã KM demo |
| 6 | SSH tự gõ App Password Gmail | Em hướng dẫn lệnh, Letri gõ |
| 7 | "OK rollback" (chỉ khi sự cố) | revert migration + restore code |

---

## Reference

- Plan: `/Users/letri/.claude/plans/b-n-l-ceo-app-goofy-hearth.md`
- Test report: `POS-FNB-V4/backend/docs/lessons-learned/2026-05-02-auto-poskey-test-report.md`
- Memory: `feedback_deploy_must_backup`, `feedback_no_bypass_safe_deploy_confirm`, `feedback_no_password_in_chat`, `feedback_ssh_production_read_allowed`, `playbook_deploy_app_wecha`
