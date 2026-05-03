# Deploy Runbook — Phache POS API v4 (Kỹ thuật)

**Cập nhật**: 2026-05-03 (sau 5 incident ngày 2/5)
**Dành cho**: CEO / Worker kỹ thuật. Letri đọc `deploy/RUNBOOK.md` (đơn giản hơn).

---

## Tóm tắt hệ thống

| Item | Giá trị |
|------|---------|
| VPS | `root@157.10.199.124` |
| API | `https://api.phache.com.vn` |
| Port | `3110` |
| PM2 | `phache-api` (ecosystem.config.js) |
| Code | `/opt/phache-pos/backend/` |
| Start wrapper | `/opt/phache-pos/backend/start.sh` (source .env trước node) |
| PG | `127.0.0.1:5433` (KHÔNG phải 5432) |
| Backup | `/backup/phache-pos/{db,code}/` |

---

## 7-Step Pre-Deploy Quality Gate

**BẮT BUỘC trước khi báo Letri deploy.** Mọi bước phải PASS.

### Step 1 — TypeScript build

```bash
cd /Users/letri/Projects/erp-project/POS-FNB-V4/backend
pnpm build
# ✅ PASS: "Successfully compiled"
# ❌ FAIL: Fix TS error trước, KHÔNG deploy
```

### Step 2 — Unit test

```bash
pnpm test
# ✅ PASS: tất cả suite pass
# ❌ FAIL: DỪNG. Fix test trước.
```

### Step 3 — Boot test local (E2E sim)

```bash
# Cần PostgreSQL local chạy (Docker hoặc native)
pnpm start:dev &
sleep 5
curl -s http://localhost:3000/v1/health | grep '"status":"ok"'
# ✅ OK → kill background process
# ❌ Lỗi boot → xem log, fix DI / env / module error
```

### Step 4 — Audit DI dependency graph

```bash
# Grep các @Inject(TOKEN) và kiểm tra module tương ứng có import provider
grep -r "@Inject(" src/modules --include="*.ts" -l | xargs grep -l "INJECT\|TOKEN\|ISSUER"
# Manual verify: mỗi @Inject(X) → tìm module nào @provides X → module dùng @Inject phải import module đó
# Lỗi điển hình: BankWebhooksModule dùng LICENSE_ISSUER nhưng không import LicenseModule (Incident 4)
```

### Step 5 — Audit routes (tránh double prefix)

```bash
grep -r "@Controller(" src/modules --include="*.ts" | grep "v1/"
# ✅ Không output = không có double prefix
# ❌ Có output → sửa ngay: bỏ 'v1/' khỏi @Controller()
# Lý do: main.ts đã setGlobalPrefix('v1'), controller KHÔNG thêm v1/
```

### Step 6 — Audit env.validation vs production

```bash
# SSH READ (cho phép theo memory rule)
ssh root@157.10.199.124 'grep -v "^#" /opt/phache-pos/backend/.env | grep -v "^$" | cut -d= -f1 | sort'
# So sánh với REQUIRED keys trong src/config/env.validation.ts
# Đảm bảo REQUIRED list chỉ chứa keys có trong production .env
# DB_PASS KHÔNG phải REQUIRED (pg_hba trust local — Incident 3)
```

### Step 7 — Audit rsync exclude (tránh xóa VPS-only files)

```bash
# Xem files trên VPS không có trong git
ssh root@157.10.199.124 'ls /opt/phache-pos/backend/'
git ls-tree HEAD --name-only
# Files VPS-only (start.sh, ecosystem.config.js) phải đã commit vào git
# Nếu chưa commit → commit ngay TRƯỚC rsync
```

---

## 5 Wave Deploy

> Letri phải tự gõ "YES DEPLOY" tại terminal, KHÔNG paste qua script (memory rule no-bypass-safe-deploy).

### Wave 0 — Pre-flight (READ ONLY, không cần confirm)

```bash
ssh root@157.10.199.124 'echo "=== Date ===" && date \
  && echo "=== Port 3110 ===" && ss -tlnp | grep ":3110 " \
  && echo "=== PG ===" && pg_lsclusters \
  && echo "=== pm2 ===" && pm2 list \
  && echo "=== Disk ===" && df -h / | tail -1 \
  && echo "=== Backup ===" && ls /backup/phache-pos/db/ | tail -3'
```

Kiểm tra: pm2 `phache-api` ONLINE, PG cluster trên port 5433, disk ≥ 5GB, backup mới nhất < 7 ngày.

### Wave 1 — BACKUP (Letri gõ "YES DEPLOY" lần 1)

```bash
ssh root@157.10.199.124 '
TS=$(date +%Y%m%d-%H%M)
mkdir -p /backup/phache-pos/{db,code}/$TS
pg_dump -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db \
  | gzip > /backup/phache-pos/db/$TS/phache_pos_db-pre-deploy.sql.gz
tar czf /backup/phache-pos/code/$TS/backend-pre-deploy.tar.gz \
  -C /opt/phache-pos backend --exclude=node_modules --exclude=dist
cp /opt/phache-pos/backend/.env /backup/phache-pos/code/$TS/.env.backup
echo "[OK] Backup saved to /backup/phache-pos/*/'"$TS"'"
ls -lh /backup/phache-pos/db/$TS/
'
```

### Wave 2 — RSYNC code (Letri gõ "YES DEPLOY" lần 2)

```bash
cd /Users/letri/Projects/erp-project/POS-FNB-V4/backend
rsync -avz \
  --exclude='node_modules' \
  --exclude='.env' \
  --exclude='dist' \
  --exclude='*.log' \
  --exclude='coverage' \
  --exclude='.git' \
  ./ root@157.10.199.124:/opt/phache-pos/backend/

# Verify key files tồn tại sau rsync
ssh root@157.10.199.124 'ls /opt/phache-pos/backend/start.sh /opt/phache-pos/backend/package.json'
```

**KHÔNG dùng `--delete-after`** — xóa VPS-only files (Incident 1).

### Wave 3 — INSTALL + BUILD (trên VPS)

```bash
ssh root@157.10.199.124 '
cd /opt/phache-pos/backend
pnpm install --frozen-lockfile
pnpm build
echo "[OK] Build complete"
ls -la dist/main.js
'
```

### Wave 4 — MIGRATION (Letri gõ "YES DEPLOY" lần 3)

```bash
ssh root@157.10.199.124 '
cd /opt/phache-pos/backend
# Xem migrations sẽ chạy
node -r tsconfig-paths/register -r ts-node/register node_modules/.bin/typeorm migration:show -d src/database/data-source.ts 2>/dev/null | grep "\[ \]" | head -10
'
# Nếu có migration mới → confirm rồi chạy:
ssh root@157.10.199.124 '
cd /opt/phache-pos/backend
NODE_ENV=production node dist/database/run-migrations.js
echo "[OK] Migrations done"
'
```

### Wave 5 — PM2 RELOAD

```bash
ssh root@157.10.199.124 '
pm2 reload phache-api --update-env
sleep 3
pm2 status
curl -s http://localhost:3110/v1/health
'
```

Kết quả expect: `{"status":"ok"}` + pm2 status `online`.

---

## Script safe-deploy.sh

File: `POS-FNB-V4/deploy/safe-deploy.sh`

```bash
# Chạy từ máy Mac
bash deploy/safe-deploy.sh         # Full deploy (wave 1-5)
bash deploy/safe-deploy.sh --wave=2  # Chỉ rsync
bash deploy/safe-deploy.sh --wave=4  # Chỉ migration
bash deploy/safe-deploy.sh --rollback  # Rollback về backup gần nhất
```

---

## Rollback Procedure

### Rollback nhanh (code only)

```bash
ssh root@157.10.199.124 '
# Tìm backup gần nhất
LATEST=$(ls -t /backup/phache-pos/code/ | head -1)
echo "Rollback to: $LATEST"
tar -xzf /backup/phache-pos/code/$LATEST/backend-pre-deploy.tar.gz -C /
cp /backup/phache-pos/code/$LATEST/.env.backup /opt/phache-pos/backend/.env
pm2 reload phache-api --update-env
curl -s http://localhost:3110/v1/health
'
```

### Rollback DB (chỉ khi migration lỗi)

```bash
ssh root@157.10.199.124 '
LATEST=$(ls -t /backup/phache-pos/db/ | head -1)
echo "Restoring DB from: $LATEST"
# ⚠️ Sẽ mất data mới sau thời điểm backup
gunzip -c /backup/phache-pos/db/$LATEST/*.sql.gz \
  | psql -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db
pm2 reload phache-api --update-env
'
```

---

## 5 Incident đã gặp (2/5/2026) — tóm tắt

| # | Symptom | Cause | Fix cụ thể |
|---|---------|-------|-----------|
| I1 | `start.sh: No such file` 502 | `--delete-after` xóa file VPS chưa commit | Bỏ `--delete-after`, commit `start.sh` |
| I2 | `start.sh` 22KB Homebrew script | Clipboard lẫn khi Letri paste heredoc | Dùng `scp`, không heredoc >5 dòng |
| I3 | Boot fail `DB_PASS required` | env.validation force key không có production | DB_PASS optional trong validator |
| I4 | DI fail `LICENSE_ISSUER` | BankWebhooksModule không import LicenseModule | Thêm import |
| I5 | 404 `/v1/public/orders` | `@Controller('v1/public/...')` + globalPrefix = double | Bỏ `v1/` khỏi controller |

Chi tiết: `docs/lessons-learned/2026-05-02-deploy-auto-poskey-4-incidents.md`

---

## Production monitoring

```bash
# Health check
curl https://api.phache.com.vn/v1/health

# PM2 live log
ssh root@157.10.199.124 'pm2 logs phache-api --lines 50'

# Nginx access log
ssh root@157.10.199.124 'tail -20 /var/log/nginx/phache-api.access.log'

# Disk usage
ssh root@157.10.199.124 'df -h /'

# Migration history
ssh root@157.10.199.124 'psql -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db \
  -c "SELECT name, timestamp FROM apipos_migrations ORDER BY timestamp DESC LIMIT 10;"'
```

---

## Ghi chú quan trọng

- **KHÔNG restart** `root-n8n-1` (n8n Docker, port 5678) — không liên quan backend này
- **KHÔNG đụng** `.env` khi deploy bình thường — rsync đã exclude
- `start.sh` đã commit git — rsync sẽ giữ nguyên khi không có `--delete`
- PostgreSQL chạy port **5433** (KHÔNG phải 5432) — `pg_hba.conf` local trust
