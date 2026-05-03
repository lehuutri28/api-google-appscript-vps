# CHECKLIST-LETRI.md — Tick từng dòng khi deploy lần đầu

> Anh in ra giấy hoặc mở 2 cửa sổ song song. Tick xong từng dòng mới sang dòng tiếp.

---

## Trước deploy (chuẩn bị 1 lần — 30 phút)

### A. Trên Mac (local dev)

- [ ] Backend chạy được local: `cd POS-FNB-V4/backend && pnpm start:dev` → vào `http://localhost:3110/docs` thấy Swagger
- [ ] Test pass: `pnpm test` → 97/97 pass
- [ ] Build clean: `pnpm build` → 0 error
- [ ] Đã commit code lên git (hoặc làm bản tar)

### B. Trên VPS (chuẩn bị folder + Postgres)

- [ ] SSH OK: `ssh root@157.10.199.124 "echo ok"` trả về `ok`
- [ ] Disk đủ: `df -h /` còn ≥ 5GB free
- [ ] RAM đủ: `free -m` available ≥ 1GB
- [ ] Port 3110 free: `ss -tlnp | grep 3110` không có gì
- [ ] Redis db 2 free: `redis-cli -n 2 KEYS '*'` rỗng
- [ ] Postgres user mới chưa tồn tại: `psql -U postgres -c "\du" | grep phache_pos_user` → KHÔNG có

### C. Domain + SSL

- [ ] DNS verified: `dig api.phache.com.vn +short` → `157.10.199.124`
- [ ] DNS đã propagate ≥ 1 giờ (đảm bảo Let's Encrypt verify được)
- [ ] Cổng 80 và 443 trên VPS đã mở (cho Let's Encrypt)

---

## Wave 1 — Setup VPS lần đầu (15 phút, chỉ chạy 1 LẦN trong đời app)

- [ ] Upload setup script: từ Mac chạy
  ```
  rsync -avz /Users/letri/Projects/erp-project/POS-FNB-V4/deploy/ root@157.10.199.124:/opt/phache-pos/deploy/
  ```
- [ ] SSH vào VPS: `ssh root@157.10.199.124`
- [ ] Đọc `/opt/phache-pos/deploy/scripts/setup-vps.sh` 1 lượt (script in lệnh, KHÔNG tự chạy)
- [ ] Chạy: `bash /opt/phache-pos/deploy/scripts/setup-vps.sh`
- [ ] Tự copy lệnh PostgreSQL CREATE DATABASE + USER mà script in ra → paste vào psql
- [ ] Verify DB: `psql -U phache_pos_user -d phache_pos_db -c "\dt"` → kết nối OK
- [ ] Tạo folder log: `mkdir -p /var/log/phache-api && chown -R phache:phache /var/log/phache-api`
- [ ] Tạo folder backup: `mkdir -p /backup/phache-pos/{db,code} && chown -R phache:phache /backup/phache-pos/`

---

## Wave 2 — Deploy code lần đầu (10 phút)

### Trên Mac
- [ ] `cd /Users/letri/Projects/erp-project/POS-FNB-V4/backend`
- [ ] `pnpm install` (đảm bảo prom-client mới có)
- [ ] `pnpm build` → check `dist/` mới có
- [ ] `cp deploy/.env.production.example /tmp/.env-prod && nano /tmp/.env-prod` → điền:
  - `DB_PASS` (cùng pass đã dùng setup VPS)
  - `JWT_SECRET` (sinh `openssl rand -hex 32`)
  - `ADMIN_JWT_SECRET` (random khác)
  - `HMAC_SECRET` (random khác)
- [ ] Upload .env: `scp /tmp/.env-prod root@157.10.199.124:/opt/phache-pos/backend/.env`
- [ ] Chạy `bash deploy/scripts/deploy.sh`
- [ ] **Gõ `YES DEPLOY`** khi script hỏi (lần 1)
- [ ] Đợi BACKUP xong (in `[BACKUP] XONG`)
- [ ] Đợi rsync upload code xong
- [ ] **Gõ `YES`** khi script hỏi confirm migration (lần 2)
- [ ] Đợi `Migration ... has been executed successfully`
- [ ] Đợi pm2 reload xong
- [ ] Smoke test tự động chạy → `[OK] Smoke test pass`

### Verify trên VPS

- [ ] `ssh root@157.10.199.124 "pm2 list"` → thấy `phache-api` online (2 instance)
- [ ] `ssh root@157.10.199.124 "curl -s localhost:3110/v1/health"` → `{"status":"ok","database":{"status":"up"}}`
- [ ] Log không có error: `ssh root@157.10.199.124 "tail -20 /var/log/phache-api/error.log"`

---

## Wave 3 — Setup nginx + SSL (10 phút)

- [ ] SSH vào VPS: `ssh root@157.10.199.124`
- [ ] Copy nginx config:
  ```
  cp /opt/phache-pos/deploy/nginx/api.phache.com.vn.conf /etc/nginx/sites-available/
  ln -s /etc/nginx/sites-available/api.phache.com.vn.conf /etc/nginx/sites-enabled/
  ```
- [ ] Test nginx: `nginx -t` → `syntax is ok` và `test is successful`
- [ ] **CHƯA reload** — chạy Let's Encrypt trước
- [ ] Chạy: `bash /opt/phache-pos/deploy/letsencrypt-setup.sh`
- [ ] Đợi cert được tạo: `Successfully received certificate`
- [ ] Reload nginx: `nginx -s reload`
- [ ] Verify HTTPS: từ Mac `curl https://api.phache.com.vn/v1/health` → `{"status":"ok"...}`
- [ ] Verify cert hạn: `echo | openssl s_client -connect api.phache.com.vn:443 2>/dev/null | openssl x509 -noout -dates`

---

## Wave 4 — Backup cron + Monitoring (5 phút)

- [ ] Cài cron backup:
  ```
  crontab -e
  # Thêm dòng:
  0 2 * * * /opt/phache-pos/deploy/scripts/backup-cron.sh >> /var/log/phache-api/backup.log 2>&1
  ```
- [ ] Test backup tay 1 lần: `bash /opt/phache-pos/deploy/scripts/backup-cron.sh`
- [ ] Verify file backup xuất hiện: `ls -lh /backup/phache-pos/db/`

### Monitoring (optional)

- [ ] Add Prometheus scrape target: copy `prometheus-scrape.yml` snippet vào config Prometheus đang chạy → reload
- [ ] Verify metrics: `curl http://localhost:9090/api/v1/targets | grep phache-api`
- [ ] Import Grafana dashboard: dashboard JSON → Grafana → New → Import
- [ ] Setup Uptime Kuma monitor: tạo tay theo `uptime-kuma-monitors.json` (3 monitor)

---

## Wave 5 — Tạo Admin user + Test API thật (5 phút)

- [ ] Vào DB tạo admin SUPER_ADMIN tay (vì chưa có endpoint signup):
  ```
  psql -U phache_pos_user -d phache_pos_db
  
  INSERT INTO apipos_admin_users (id, username, password_hash, role)
  VALUES (
    gen_random_uuid(),
    'letri',
    '<bcrypt hash, sinh bằng node -e "console.log(require('bcrypt').hashSync('your-pass', 10))">',
    'SUPER_ADMIN'
  );
  ```
- [ ] Test login: `curl -X POST https://api.phache.com.vn/v1/admin/login -H "Content-Type: application/json" -d '{"username":"letri","password":"your-pass"}'` → trả token
- [ ] Test tạo license đầu tiên cho khách thử: `curl -X POST .../v1/admin/licenses ...`
- [ ] Mở Swagger UI: `https://api.phache.com.vn/docs` (cần admin token để dùng)

---

## ✅ Deploy thành công khi

- [ ] `https://api.phache.com.vn/v1/health` trả 200 + DB up
- [ ] pm2 list thấy `phache-api` online stable >5 phút
- [ ] Backup cron chạy tự động lúc 02:00
- [ ] Log file `/var/log/phache-api/` có log requests đến
- [ ] n8n + ERP + Vua An Toàn vẫn chạy bình thường (KHÔNG bị ảnh hưởng)

---

## ❌ Nếu fail bất kỳ bước nào

1. STOP — không sang bước tiếp
2. Đọc log: `pm2 logs phache-api --lines 50` hoặc `tail -50 /var/log/phache-api/error.log`
3. Chụp lỗi paste vào chat với em (Claude)
4. KHÔNG tự chạy `pm2 restart`, `nginx -s reload` lại — có thể trầm trọng hơn
5. Nếu không gấp: rollback bằng tay theo RUNBOOK.md mục "Rollback"
6. Tạo lessons-learned: `docs/lessons-learned/2026-MM-DD-deploy-fail-<slug>.md`

---

## Số liên hệ khẩn

- Em (Claude) — qua chat 24/7
- VPS provider — số hotline trong email đăng ký
- Domain provider — nơi mua phache.com.vn
