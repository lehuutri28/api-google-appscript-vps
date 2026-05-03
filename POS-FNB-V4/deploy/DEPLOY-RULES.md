# DEPLOY-RULES.md — 5 nguyên tắc bất biến khi deploy POS-FNB v4

> **Mọi script trong `deploy/` PHẢI tuân thủ 5 rule này.**
> CEO/worker tương lai sửa script phải đọc file này trước.
> Tham chiếu memory: `feedback_hybrid_deploy_strategy.md`, `feedback_no_bypass_safe_deploy_confirm.md`, `feedback_deploy_must_backup.md`.

---

## Rule 1 — CODE THÊM KHÔNG SỬA CŨ ⭐⭐⭐

App v4 chạy SONG SONG với các app cũ trên VPS. KHÔNG được động:

- `/opt/pos-system/` — POS Vua An Toàn (port 3000+4000, domain `pos.vuaantoan.com`)
- `/opt/apps/` — ERP wecha (`erp-wecha` pm2)
- Container `root-n8n-1` — n8n hocmoquan.com (port 5678)
- Container `root-n8n-postgres16-1` — Postgres riêng cho n8n (port 5432, KHÁC Postgres host)
- nginx config: `pos`, `erp-wecha`, `hocmoquan.conf`, `attendance.conf`, `laravel`

App v4 dùng:
- Folder riêng: `/opt/phache-pos/`
- Process pm2 riêng: `phache-api`
- DB riêng: `phache_pos_db` (Postgres host system, không phải Postgres container n8n)
- User DB riêng: `phache_pos_user`
- Port riêng: **3110**
- Redis db riêng: **db 2** (key prefix `phache_pos:`)
- Nginx file mới: `api.phache.com.vn.conf`
- Backup folder riêng: `/backup/phache-pos/`
- Log folder riêng: `/var/log/phache-api/`

→ **Rollback tệ nhất: `pm2 stop phache-api` + `nginx -s reload`** không ảnh hưởng app cũ.

---

## Rule 2 — BACKUP + SMOKE MỖI DEPLOY ⭐⭐⭐

Mỗi `deploy.sh` PHẢI có 5 step theo thứ tự:

1. **CONFIRM** — `read -p "YES DEPLOY:"` exact match
2. **BACKUP** — TRƯỚC khi sửa gì:
   - `pg_dump phache_pos_db | gzip > /backup/phache-pos/db/phache-pos-db-$(date +%Y%m%d-%H%M).sql.gz`
   - `tar -czf /backup/phache-pos/code/phache-api-code-$TS.tgz /opt/phache-pos/`
   - `cp /opt/phache-pos/.env /backup/phache-pos/code/phache-api-env-$TS.env`
3. **DEPLOY** — rsync + install + migration (CONFIRM riêng cho migration)
4. **SMOKE** — `curl https://api.phache.com.vn/v1/health` → expect 200 + `{"status":"ok","database":{"status":"up"}}`
5. **ROLLBACK auto** — nếu smoke fail:
   - `tar -xzf $BACKUP_CODE -C /` 
   - `pm2 reload phache-api`
   - `psql phache_pos_db < $BACKUP_DB`

CẤM:
- ❌ `expect`, `printf "YES DEPLOY\n" |` — auto feed confirm
- ❌ Heredoc tự gõ confirm
- ❌ `script -q` ghi file rồi feed lại
- ❌ `--no-verify`, `--force` bypass hook

---

## Rule 3 — WAVE NHỎ SONG SONG (khi cần)

Deploy lần đầu CÓ THỂ chạy `deploy.sh` 1 cục. Nhưng khi update lớn (vd thêm 5 module + 3 migration), chia 5 wave:

- **Wave 1** — Sync code không reload: `rsync` upload `dist/` mới NHƯNG pm2 vẫn chạy code cũ
- **Wave 2** — Migration apply: chạy `pnpm migration:run` (Letri confirm riêng) + smoke test query mới ở DB
- **Wave 3** — pm2 reload: `pm2 reload phache-api --update-env` + smoke `curl /health`
- **Wave 4** — Nginx reload (nếu có cấu hình mới): `nginx -t` test → `nginx -s reload`
- **Wave 5** — Backup confirm + Telegram alert "Deploy thành công"

Mỗi wave có rollback riêng. Lý do: nếu Wave 2 (migration) fail, chưa pm2 reload — code cũ vẫn chạy được, chỉ rollback DB là xong.

→ Xem file `WAVE-DEPLOY.md` cho chi tiết.

---

## Rule 4 — MIGRATION NUMBER COORDINATION

Khi tạo migration mới:

```bash
# 1. Check số mới nhất
psql phache_pos_db -c "SELECT timestamp, name FROM apipos_migrations ORDER BY timestamp DESC LIMIT 5;"

# 2. Generate
pnpm migration:generate src/database/migrations/<TÊN_DESCRIPTIVE>

# Tên file phải có timestamp tăng dần. Đã có:
# 1777800000000-CostEngine
# 1777850000000-CustomerExtraFields
# 1778000000000-Sprint5WebhookEndpoints

# 3. Trước khi commit, ghi vào TASK_LOG.md:
# - Migration ID, tên, mục đích, có rollback script không
```

CẤM 2 CEO/worker tạo migration cùng timestamp → conflict.

---

## Rule 5 — SSH READ OK / WRITE PHẢI XIN

| Hành động | Quyền |
|---|---|
| `ssh root@... "ls"` | ✅ READ — script có thể tự chạy |
| `ssh root@... "cat /etc/nginx/..."` | ✅ READ |
| `ssh root@... "psql -c 'SELECT ...'"` | ✅ READ |
| `ssh root@... "pm2 list"` | ✅ READ |
| `ssh root@... "redis-cli INFO"` | ✅ READ |
| `ssh root@... "df -h"` | ✅ READ |
| `ssh root@... "rsync ..."` | ⚠️ WRITE — Letri confirm `YES DEPLOY` 1 lần ở đầu script |
| `ssh root@... "psql -c 'INSERT/UPDATE/DELETE'"` | ⚠️ WRITE — confirm |
| `ssh root@... "pnpm migration:run"` | ⚠️ WRITE — confirm RIÊNG bên trong script |
| `ssh root@... "pm2 restart"` | ⚠️ WRITE — confirm |
| `ssh root@... "pm2 reload"` | ⚠️ WRITE — confirm (an toàn hơn restart) |
| `ssh root@... "systemctl restart"` | ⚠️ WRITE — confirm |
| `ssh root@... "rm -rf"` | 🔴 NEVER — Letri tự gõ tay trên VPS, KHÔNG cho script |
| `ssh root@... "DROP TABLE/DATABASE"` | 🔴 NEVER — như trên |

Confirm `YES DEPLOY` 1 lần ở đầu script = ủy quyền cho cả session deploy đó. Không cần confirm từng `ssh` con. NHƯNG:
- Migration RIÊNG → confirm THÊM 1 lần
- DELETE/DROP → confirm THÊM mỗi lần

---

## Bonus — Lessons-learned

Nếu deploy lỗi → tạo ngay:
```
docs/lessons-learned/YYYY-MM-DD-<slug>.md
```

Template:
```markdown
# Sự cố deploy YYYY-MM-DD HH:mm

## Tình huống
(làm gì, kỳ vọng gì, thực tế gì)

## Nguyên nhân
(root cause, không bề mặt)

## Cách fix tạm
## Cách fix lâu dài
## Bài học → Update rule nào trong DEPLOY-RULES.md
```
