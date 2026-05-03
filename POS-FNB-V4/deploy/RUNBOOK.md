# RUNBOOK — Phache POS API v4

Hướng dẫn vận hành dành cho anh Letri.
Không cần biết code — làm theo từng bước là được.

---

## Thông tin cơ bản

| Thứ | Thông tin |
|-----|-----------|
| Server | 157.10.199.124 (Ubuntu 22.04) |
| Địa chỉ API | https://api.phache.com.vn |
| Port app | 3110 |
| Tên app PM2 | phache-api |
| Code trên VPS | /opt/phache-pos/backend/ |
| Log app | /var/log/phache-api/ |
| Backup DB | /backup/db/ |
| Backup code | /backup/code/ |

---

## DEPLOY LẦN ĐẦU (10 bước)

> Làm 1 lần khi setup server mới

**Bước 1 — Vào server:**
```
ssh root@157.10.199.124
```

**Bước 2 — Upload script setup:**
```
# Chạy từ máy Mac của anh
cd /Users/letri/Projects/erp-project/POS-FNB-V4
rsync -avz deploy/ root@157.10.199.124:/opt/phache-pos/deploy/
```

**Bước 3 — Chạy setup VPS (trên server):**
```
bash /opt/phache-pos/deploy/scripts/setup-vps.sh
```
Script sẽ hỏi từng bước, trả lời `yes` hoặc `skip`.

**Bước 4 — Tạo database (theo lệnh script in ra):**
```
sudo -u postgres psql
# Paste lệnh CREATE USER + CREATE DATABASE theo hướng dẫn script
```

**Bước 5 — Tạo file .env:**
```
cp /opt/phache-pos/deploy/.env.production.example /opt/phache-pos/backend/.env
nano /opt/phache-pos/backend/.env
# Điền đủ: DB_PASS, JWT_SECRET, ADMIN_JWT_SECRET, HMAC_SECRET
chmod 600 /opt/phache-pos/backend/.env
```

**Bước 6 — Lấy SSL cert:**
```
bash /opt/phache-pos/deploy/letsencrypt-setup.sh
```

**Bước 7 — Cài nginx config:**
```
cp /opt/phache-pos/deploy/nginx/api.phache.com.vn.conf /etc/nginx/sites-available/
ln -s /etc/nginx/sites-available/api.phache.com.vn.conf /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

**Bước 8 — Deploy code (chạy từ máy Mac):**
```
cd /Users/letri/Projects/erp-project/POS-FNB-V4/backend
bash ../deploy/scripts/deploy.sh
# Gõ: YES DEPLOY khi được hỏi
# Chọn: yes khi được hỏi về migration
```

**Bước 9 — Kiểm tra:**
```
# Mở trình duyệt: https://api.phache.com.vn/v1/health
# Phải thấy: {"status":"ok"}
```

**Bước 10 — Cài backup tự động (trên server):**
```
(crontab -l 2>/dev/null; echo '0 2 * * * /opt/phache-pos/deploy/scripts/backup-cron.sh >> /var/log/phache-api/backup.log 2>&1') | crontab -
```

---

## DEPLOY UPDATE (5 bước)

> Mỗi lần có code mới

**Bước 1 — Chắc chắn code mới đã commit và build được:**
```
cd /Users/letri/Projects/erp-project/POS-FNB-V4/backend
pnpm test   # Phải pass hết — nếu fail thì DỪNG lại
```

**Bước 2 — Chạy script deploy:**
```
bash ../deploy/scripts/deploy.sh
```

**Bước 3 — Gõ xác nhận:**
```
Gõ: YES DEPLOY   (phải tự gõ tay, không copy-paste tự động)
```

**Bước 4 — Xác nhận migration nếu có thay đổi DB:**
```
Gõ: yes   (chỉ khi anh biết có thêm bảng/cột mới)
Gõ: skip  (nếu chỉ fix code, không đổi DB)
```

**Bước 5 — Script tự kiểm tra — xem kết quả:**
```
PASS → deploy xong, API đang chạy
FAIL → script tự rollback, anh xem thông báo lỗi
```

---

## ROLLBACK (3 bước)

> Khi deploy xong nhưng có vấn đề, muốn về phiên bản cũ

**Bước 1 — SSH vào server:**
```
ssh root@157.10.199.124
```

**Bước 2 — Tìm backup gần nhất:**
```
ls -lt /backup/code/   # Xem file tgz mới nhất
ls -lt /backup/db/     # Xem file sql.gz mới nhất
```

**Bước 3 — Restore code + DB:**
```
# Thay YYYY-MM-DD-HHmm bằng timestamp thật trong tên file

# Restore code:
tar -xzf /backup/code/phache-api-code-YYYY-MM-DD-HHmm.tgz -C /
cp /backup/code/phache-api-env-YYYY-MM-DD-HHmm.env /opt/phache-pos/backend/.env

# Restore DB (chỉ khi cần — sẽ mất data sau lần deploy):
gunzip -c /backup/db/phache-pos-db-YYYY-MM-DD-HHmm.sql.gz | psql phache_pos_db

# Restart app:
pm2 reload phache-api --update-env
```

---

## BACKUP THỦ CÔNG

> Khi muốn backup ngay, không chờ đến 2 giờ sáng

```
ssh root@157.10.199.124
bash /opt/phache-pos/deploy/scripts/backup-cron.sh
ls /backup/db/   # Xem file mới tạo
```

---

## RESTORE TỪ BACKUP

> Khi DB bị mất hoặc cần khôi phục

```
ssh root@157.10.199.124

# Xem danh sách backup
ls -lh /backup/db/

# Restore (thay tên file thật)
gunzip -c /backup/db/phache-pos-20260501.sql.gz | psql -U phache_pos_user phache_pos_db

# Hoặc restore vào DB tạm để kiểm tra trước
createdb -U postgres phache_pos_db_restore
gunzip -c /backup/db/phache-pos-20260501.sql.gz | psql -U postgres phache_pos_db_restore
```

---

## XEM LOG

**Log app chạy bình thường:**
```
ssh root@157.10.199.124
pm2 logs phache-api
```

**Log 50 dòng gần nhất:**
```
pm2 logs phache-api --lines 50
```

**Log nginx:**
```
tail -f /var/log/nginx/phache-api.access.log
tail -f /var/log/nginx/phache-api.error.log
```

**Log backup:**
```
cat /var/log/phache-api/backup.log
```

---

## MONITOR (xem hiệu suất)

**PM2 monitor đơn giản:**
```
ssh root@157.10.199.124
pm2 monit
# Nhấn Ctrl+C để thoát
```

**Grafana (nếu đã cài):**
```
Mở trình duyệt: http://157.10.199.124:3000
Dashboard: "Phache POS API — Production"
(Import file: deploy/monitoring/grafana-dashboard.json)
```

**Uptime Kuma:**
```
Mở: http://157.10.199.124:3001  (hoặc domain Uptime Kuma)
Xem monitor "Phache API — Health Check"
```

---

## XỬ LÝ SỰ CỐ

### Backend bị down (app không chạy)

```
ssh root@157.10.199.124
pm2 list          # Xem status — tìm phache-api
pm2 restart phache-api   # Khởi động lại
pm2 logs phache-api --lines 30  # Xem lý do fail
```

Nếu vẫn fail:
```
pm2 delete phache-api
pm2 start /opt/phache-pos/deploy/pm2/ecosystem.config.js
pm2 save
```

---

### Database down (không kết nối được DB)

```
ssh root@157.10.199.124
systemctl status postgresql    # Xem trạng thái
systemctl start postgresql     # Nếu đang tắt
systemctl restart postgresql   # Nếu có lỗi

# Kiểm tra kết nối:
psql -U phache_pos_user -d phache_pos_db -c "SELECT 1;"
```

---

### Nginx báo lỗi 502 (Gateway Error)

Nghĩa là nginx chạy nhưng app backend không respond.

```
ssh root@157.10.199.124
# Bước 1 — kiểm tra app
pm2 status
pm2 restart phache-api

# Bước 2 — kiểm tra nginx config
nginx -t

# Bước 3 — reload nginx
systemctl reload nginx

# Bước 4 — test lại
curl http://localhost:3110/v1/health
```

---

### Migration fail

```
# Lỗi sẽ hiện trong terminal khi chạy deploy.sh
# Xem log:
ssh root@157.10.199.124
pm2 logs phache-api --lines 50

# Rollback DB về trước khi deploy:
gunzip -c /backup/db/phache-pos-db-YYYY-MM-DD-HHmm.sql.gz | psql phache_pos_db
```

---

### Disk đầy

```
ssh root@157.10.199.124

# Xem disk:
df -h

# Xóa backup cũ hơn 30 ngày:
find /backup/ -name "*.sql.gz" -mtime +30 -delete
find /backup/ -name "*.tgz" -mtime +30 -delete

# Xóa log cũ của pm2:
pm2 flush

# Dọn npm/pnpm cache:
pnpm store prune
```

---

### SSL cert sắp hết hạn

Cert tự động renew lúc 00:00. Nếu cần renew tay:
```
ssh root@157.10.199.124
certbot renew --nginx
```

---

## LIÊN HỆ HỖ TRỢ

- Lỗi code app: Letri ghi vào TASK_LOG.md → báo team kỹ thuật
- Lỗi server/infra: Letri liên hệ nhà cung cấp VPS
- VPS provider: Nhà cung cấp VPS hiện tại (xem email đăng ký)

---

## GHI CHÚ QUAN TRỌNG

- **KHÔNG restart** container `root-n8n-1` (port 5678) — đây là n8n riêng, không liên quan app này
- **KHÔNG đụng** config nginx của `pos.vuaantoan.com` và `erp.wecha.vn`
- **BACKUP trước khi làm gì lớn** — script deploy tự backup, nhưng backup tay thêm cũng tốt
- File `.env` chỉ anh Letri được đọc — không share qua chat/email
