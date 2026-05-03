# Wecha SaaS — Quy Trình Deploy Chuẩn

> Playbook deploy bắt buộc cho mọi app NestJS trên VPS Wecha.
> Học từ 4 incident tháng 4/2026. KHÔNG skip dù urgent.
> Cập nhật: 2026-05-03 | Version: 1.0

---

## Nguyên tắc tuyệt đối

1. **BACKUP TRƯỚC** — không có backup thì không deploy (incident 14:30 mất login)
2. **LETRI TỰ GÕ "YES DEPLOY"** — không dùng expect/printf/heredoc auto-feed
3. **WAVE NHỎ** — tối đa 1 module mỗi wave, không bundle nhiều thứ
4. **CODE THÊM KHÔNG SỬA CŨ** — nếu phải sửa cũ thì wave riêng + test kỹ
5. **ROLLBACK < 5 PHÚT** — phải test rollback ngay sau khi deploy wave đầu tiên

---

## 7-step pre-deploy quality gate

Chạy local trước khi rsync lên server. Không qua được hết 7 bước → STOP.

```bash
# Step 1: TypeScript compile check
pnpm typecheck
# Phải thấy: (không có output lỗi)

# Step 2: Lint
pnpm lint
# Phải thấy: 0 errors

# Step 3: Build
pnpm build
# Phải thấy: Successfully compiled

# Step 4: Test coverage
pnpm test
# Phải thấy: coverage >= 80%

# Step 5: Node boot test (DI + module init)
NODE_ENV=production node -e "
  const { NestFactory } = require('@nestjs/core');
  const { AppModule } = require('./dist/app.module');
  NestFactory.create(AppModule).then(app => {
    console.log('DI OK');
    app.close();
    process.exit(0);
  });
" 2>&1 | tail -5
# Phải thấy: DI OK

# Step 6: Check routes list
NODE_ENV=production node -e "
  // ... tương tự, log app.getHttpServer()._events.request._router.stack
" | grep -c 'router'
# Phải thấy: số routes > 0

# Step 7: Verify .env trỏ production
grep "DATABASE_URL" apps/api/.env | cut -d'@' -f2
# Phải thấy: 5432/phache_pos_db (hoặc hrm_db / lms_db theo app)
# KHÔNG được thấy: localhost:5432/pos_dev hoặc blank
```

---

## 10-bước deploy chuẩn

### Bước 1 — Backup code

```bash
ssh user@vps-wecha "cp -a /opt/pos-system /opt/pos-system.old-$(date +%Y%m%d-%H%M%S)"
ssh user@vps-wecha "ls -lh /opt/ | grep pos-system.old | tail -3"
```
Đạt: thấy folder `pos-system.old-YYYYMMDD-HHMMSS` size >= 500MB.

### Bước 2 — Backup database

```bash
ssh user@vps-wecha "
  pg_dump -h localhost -p 5432 -U dbuser phache_pos_db \
  > /opt/backup/pos_db-pre-deploy-$(date +%Y%m%d-%H%M%S).sql
"
ssh user@vps-wecha "ls -lh /opt/backup/pos_db-pre-deploy-*.sql | tail -1"
```
Đạt: file SQL >= 1MB.

### Bước 3 — Verify .env production TRƯỚC build

```bash
ssh user@vps-wecha "grep 'DATABASE_URL' /opt/pos-system/apps/api/.env | cut -d'@' -f2"
```
Phải thấy: `localhost:5432/phache_pos_db`.

### Bước 4 — Run 7-step quality gate local

Xem phần trên. Không qua → stop ở đây.

### Bước 5 — rsync dist lên server

```bash
rsync -avz --delete \
  --exclude='.env' \
  --exclude='node_modules' \
  apps/api/dist/ user@vps-wecha:/opt/pos-system/apps/api/dist/
```
**QUAN TRỌNG:** `--exclude='.env'` — KHÔNG overwrite .env production bằng local.

### Bước 6 — Smoke test TRƯỚC restart

```bash
# Test API đang chạy (trước khi restart)
curl -s https://api-pos.phache.com.vn/v1/health | python3 -m json.tool
```
Đạt: `{ "status": "ok" }`.

### Bước 7 — PM2 reload (zero-downtime)

```bash
ssh user@vps-wecha "pm2 reload pos-api --update-env"
```
Dùng `reload` thay `restart` để không có downtime (cluster mode rolling restart).

### Bước 8 — Smoke test SAU restart

```bash
# Đợi 10 giây cho app khởi động
sleep 10

# Health check
curl -s https://api-pos.phache.com.vn/v1/health

# Test 1 endpoint thật (dùng trial license key test)
curl -s -H "X-License-Key: WECHA-TEST-000000-000000" \
  https://api-pos.phache.com.vn/v1/license/verify
```

### Bước 9 — Kiểm tra PM2 logs (60 giây sau)

```bash
ssh user@vps-wecha "pm2 logs pos-api --lines 50 --nostream"
```
Đạt: không có `ERROR` hoặc `FATAL` logs.

### Bước 10 — Confirm với Letri

Báo cáo 3 dòng đời thường:
```
Em vừa deploy xong POS v4.1.
App vẫn chạy bình thường, không có lỗi.
Letri test thử tại [URL] nhé.
```

---

## safe-deploy.sh — script tương tác

```bash
#!/bin/bash
# safe-deploy.sh — PHẢI Letri tự gõ "YES DEPLOY"
# KHÔNG dùng: expect / printf "YES" | bash / heredoc auto-feed

set -e

APP=$1  # pos / hrm / lms / erp
if [ -z "$APP" ]; then
  echo "Usage: ./safe-deploy.sh [pos|hrm|lms|erp]"
  exit 1
fi

echo "=== WECHA SAFE DEPLOY ==="
echo "App: $APP"
echo "Time: $(date)"
echo ""
echo "Checklist trước khi tiếp tục:"
echo "  [ ] Đã chạy 7-step quality gate local?"
echo "  [ ] Đã thông báo team?"
echo "  [ ] Không phải giờ cao điểm (6am-10am, 11:30am-1:30pm, 5pm-9pm)?"
echo ""

# PHẢI Letri gõ tay — không auto-feed
read -p "Gõ 'YES DEPLOY' để tiếp tục: " confirm
if [ "$confirm" != "YES DEPLOY" ]; then
  echo "Cancelled."
  exit 1
fi

echo "Deploy bắt đầu..."
# ... các bước deploy
```

---

## Migration coordination

**Rule bắt buộc trước khi tạo migration:**

```bash
# Check số migration hiện tại cao nhất
ls migrations/ | sort -n | tail -1
# VD: thấy 0036-add-promo-codes.ts → migration tiếp theo là 0037-xxx.ts
```

**Không được:** 2 branch claim cùng số migration (incident WAVE 2 — 4 branch claim 0036-0039).

**Quy trình:**
1. Check `migrations/` trong main branch
2. Ghi số migration mình sẽ dùng vào TASK_LOG.md (để CEO khác không lấy trùng)
3. Tạo file migration với số tiếp theo
4. Chạy migration sau khi deploy dist: `pnpm typeorm migration:run`

---

## Rollback procedure

**Rollback code (< 2 phút):**
```bash
ssh user@vps-wecha "
  # Xác định backup folder mới nhất
  BACKUP=$(ls -t /opt/ | grep pos-system.old | head -1)

  # Swap folder
  mv /opt/pos-system /opt/pos-system.broken-$(date +%Y%m%d-%H%M%S)
  cp -a /opt/$BACKUP /opt/pos-system

  # Restart
  pm2 restart pos-api
"
```

**Rollback database (nếu migration có vấn đề):**
```bash
ssh user@vps-wecha "
  # Drop DB và restore từ backup SQL
  BACKUP=$(ls -t /opt/backup/pos_db-pre-deploy-*.sql | head -1)
  psql -h localhost -p 5432 -U dbuser -c 'DROP DATABASE phache_pos_db'
  psql -h localhost -p 5432 -U dbuser -c 'CREATE DATABASE phache_pos_db'
  psql -h localhost -p 5432 -U dbuser phache_pos_db < $BACKUP
"
```

**Verify rollback:**
```bash
curl -s https://api-pos.phache.com.vn/v1/health
```

---

## Không được động n8n Docker

`root-n8n-1` container port 5678 có webhook state in-flight (FB/Zalo/TMĐT).
KHÔNG: restart n8n, include trong pnpm dev, động volume Postgres riêng của n8n.
(memory: `feedback_n8n_docker_dont_touch.md`)

---

## Giờ deploy an toàn

| Thời gian | Status |
|-----------|--------|
| 10:00-11:30 | OK |
| 14:00-17:00 | OK |
| 21:00-05:00 | OK (ngoài giờ kinh doanh) |
| 06:00-09:00 | TRÁNH (giờ mở cửa quán) |
| 11:30-13:30 | TRÁNH (giờ ăn trưa cao điểm) |
| 17:00-21:00 | TRÁNH (giờ cao điểm tối) |
