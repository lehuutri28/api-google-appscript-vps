# SOP-PRE-DEPLOY-10-STEPS — Checklist Bắt Buộc Trước Mọi Deploy Production

> Rule tuyệt đối: Mọi deploy production phải pass đủ 10 bước này. KHÔNG skip dù urgent.
> Học từ 4 incident 22-23/4/2026.
> Permission: SUPER_ADMIN, DEVOPS
> Author: C7 | Category: sop

---

## 10 Bước Checklist (Bắt Buộc Tuần Tự)

### ✅ BƯỚC 1 — Backup Folder Full

**Mục đích**: Giữ bản copy toàn bộ code production trước khi deploy, để rollback < 2 phút.

**Lệnh:**
```bash
cp -a /opt/pos-system /opt/pos-system.old-$(date +%Y%m%d-%H%M%S)
```

**Verify backup tồn tại:**
```bash
ls -lh /opt/ | grep pos-system.old | head -3
```

**Đạt tiêu chí**: Thấy folder `pos-system.old-YYYYMMDD-HHMMSS` size >= 500MB.

---

### ✅ BƯỚC 2 — Backup Database

**Mục đích**: Bảo vệ data trước khi migration hoặc unknown issue.

**Lệnh:**
```bash
pg_dump -h localhost -p 5433 -U <REDACTED> pos_db \
  > /opt/backup/pos_db-pre-deploy-$(date +%Y%m%d-%H%M%S).sql
```

**Verify size > 1MB:**
```bash
ls -lh /opt/backup/pos_db-pre-deploy-*.sql | tail -1
```

**Đạt tiêu chí**: File SQL >= 1MB (DB sống).

---

### ✅ BƯỚC 3 — Verify .env TRƯỚC BUILD

**Mục đích**: Tránh deploy với .env sai (học từ INCIDENT-ENV-EDIT-20260422 + INCIDENT-OPUS-001).

**Kiểm tra DATABASE_URL:**
```bash
grep "DATABASE_URL" /opt/pos-system/apps/api/.env | cut -d'@' -f2
```
**Phải thấy**: `5433/pos_db` (production port)

**SAI nếu thấy**: `localhost:5432` (dev), `pos_db_dev`, hoặc blank.

**Kiểm tra NEXT_PUBLIC_API_URL:**
```bash
grep "NEXT_PUBLIC_API_URL" /opt/pos-system/apps/web/.env.local
```
**Phải thấy**: `https://erp.wecha.vn/api`

**SAI nếu thấy**: `localhost:3000`, `http://`, hoặc blank.

**Kiểm tra NODE_ENV:**
```bash
grep "NODE_ENV" /opt/pos-system/apps/api/.env
```
**Phải thấy**: `production`

**⚠️ Nếu sai**: DỪNG ngay, restore .env từ backup trước khi tiếp tục.
```bash
cp /opt/backup/env-pre-*.env /opt/pos-system/apps/api/.env
# Rồi lặp lại bước 3
```

**Đạt tiêu chí**: Đủ 3 check pass ✓✓✓.

---

### ✅ BƯỚC 4 — Rsync Source Code (Exclude .env)

**Mục đích**: Đẩy code mới lên VPS mà không ghi đè .env.

**Lệnh:**
```bash
rsync -avz --exclude='.env*' --exclude='node_modules' --exclude='.next' \
  /path/to/local/pos-system/ root@157.10.199.124:/opt/pos-system/
```

**Lưu ý**:
- Replace `/path/to/local/pos-system/` bằng đường dẫn local thực tế
- `--exclude='.env*'` bắt buộc (KHÔNG đè .env production)
- `--exclude='node_modules'` tiết kiệm bandwidth
- `--exclude='.next'` (rebuild trên VPS, bước 8)

**Verify rsync xong:**
```bash
ls -lh /opt/pos-system/apps/api/src/ | head -5
# Phải thấy timestamp mới (just now)
```

**Đạt tiêu chí**: Rsync exit 0, timestamp updated.

---

### ✅ BƯỚC 5 — Apply Migration (Nếu Có)

**Mục đích**: Update schema DB nếu migration file mới.

**Kiểm tra có migration mới:**
```bash
ls -lt /opt/pos-system/apps/api/src/database/migrations/ | head -3
# Nếu timestamp gần deploy → có migration
```

**Nếu KHÔNG có migration**: Skip bước này, ghi "N/A" vào checklist.

**Nếu CÓ migration:**

**Dùng psql direct — KHÔNG qua pnpm script** (học từ Sprint 4 drizzle meta empty):
```bash
# Liệt kê file migration mới nhất
ls -lt /opt/pos-system/apps/api/src/database/migrations/*.sql | head -1

# Apply migration (thay <FILE> bằng tên file)
psql -h localhost -p 5433 -U <REDACTED> pos_db \
  < /opt/pos-system/apps/api/src/database/migrations/<FILE>.sql
```

**Verify migration thành công:**
```bash
# Kiểm tra table/column được tạo
psql -h localhost -p 5433 -U <REDACTED> pos_db -c "\dt" | grep <TABLE_NAME>
# Hoặc: psql -h localhost -p 5433 -U <REDACTED> pos_db -c "\d+ <TABLE_NAME>"
```

**Đạt tiêu chí**: Psql return 0 (no error), table tồn tại.

---

### ✅ BƯỚC 6 — Install Dependencies

**Mục đích**: Cập nhật node_modules nếu package.json thay đổi.

**Kiểm tra package.json thay đổi:**
```bash
git diff HEAD~1 /opt/pos-system/package.json | head -20
# Nếu khác → cần install
```

**Nếu KHÔNG thay đổi**: Skip bước này, ghi "N/A" vào checklist.

**Nếu CÓ thay đổi:**

**ĐÚNG — install từ ROOT với frozen-lockfile:**
```bash
cd /opt/pos-system
pnpm install --frozen-lockfile
```

**SAI (TUYỆT ĐỐI KHÔNG)**:
```bash
# ❌ KHÔNG: pnpm install --filter api
# ❌ KHÔNG: pnpm install --filter web
# ❌ KHÔNG: pnpm install (without frozen-lockfile)
```

**Verify cài xong:**
```bash
ls -lh /opt/pos-system/node_modules | head -2
# node_modules phải có (size > 200MB)
```

**Đạt tiêu chí**: node_modules updated, pnpm exit 0.

---

### ✅ BƯỚC 7 — Build API (Từ ROOT)

**Mục đích**: Compile TypeScript → JavaScript, verify dist/main.js tồn tại.

**Lệnh:**
```bash
cd /opt/pos-system/apps/api && pnpm build
```

**Verify build thành công:**
```bash
ls -lh /opt/pos-system/apps/api/dist/main.js
# Phải tồn tại, size > 100KB
```

**⚠️ Nếu build fail:**
- DỪNG ngay
- Debug: `cat /opt/pos-system/apps/api/dist/main.js | head -20`
- KHÔNG swap production cho đến khi fix xong
- Restore .env + code từ backup (Kịch bản A, SOP-ROLLBACK-DEPLOY.md)

**Đạt tiêu chí**: dist/main.js tồn tại, build exit 0.

---

### ✅ BƯỚC 8 — Build FE Trên VPS

**Mục đích**: Compile Next.js trên production server, generate .next/.

**Lệnh:**
```bash
cd /opt/pos-system/apps/web && pnpm build
```

**Verify build xong:**
```bash
cat /opt/pos-system/apps/web/.next/BUILD_ID
# Verify BUILD_ID mới (không trùng build cũ)

ls -lh /opt/pos-system/apps/web/.next | head -3
```

**Cách tương thích — dùng standalone mode:**
```bash
# Nếu Next.js cấu hình standalone (xem next.config.js)
ls -lh /opt/pos-system/apps/web/.next/standalone/
# Chạy: node /opt/pos-system/apps/web/.next/standalone/server.js
```

**SAI (TUYỆT ĐỐI KHÔNG)**:
```bash
# ❌ rsync .next từ Mac → VPS (học từ INCIDENT-NEXTJS-RSYNC)
# ❌ Dùng .next build từ lần trước
# ❌ Build FE trên Mac gửi qua (architecture khác)
```

**Đạt tiêu chí**: BUILD_ID mới, .next/ tồn tại size > 50MB, build exit 0.

---

### ✅ BƯỚC 9 — pm2 Restart + Smoke Test

**Mục đích**: Restart ứng dụng, kiểm tra health trước thông báo user.

**Restart:**
```bash
pm2 restart pos-api pos-web
sleep 5
```

**Smoke test 3 check bắt buộc:**

**Check 1 — API health:**
```bash
curl -s -o /dev/null -w "API health: %{http_code}\n" https://erp.wecha.vn/api/health
# Expect: 200
```

**Check 2 — Web root:**
```bash
curl -s -o /dev/null -w "Web root: %{http_code}\n" https://erp.wecha.vn
# Expect: 200 hoặc 307 (redirect)
```

**Check 3 — Auth endpoint (fail gracefully):**
```bash
curl -s -X POST https://erp.wecha.vn/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"wrongpass"}' \
  | grep -o '"statusCode":[0-9]*'
# Expect: 401 (KHÔNG 502/503/500)
```

**⚠️ Nếu fail (502/503/500)**:
- ROLLBACK ngay (SOP-ROLLBACK-DEPLOY.md, Kịch bản A)
- Debug: `pm2 logs pos-api | tail -50`
- KHÔNG proceed đến bước 10

**Đạt tiêu chí**: Cả 3 check pass ✓✓✓.

---

### ✅ BƯỚC 10 — Letri Verify Browser + TASK_LOG

**Mục đích**: Xác nhận UI load OK trên browser thực, ghi log deploy.

**Yêu cầu Letri:**
1. Hard refresh browser:
   - macOS: `Cmd + Shift + R`
   - Windows: `Ctrl + Shift + R`
2. Check UI elements:
   - Logo load OK
   - Menu responsive
   - Dashboard render
   - KHÔNG thấy console error (F12)

**Nếu Letri báo issue**: ROLLBACK lại (SOP-ROLLBACK-DEPLOY.md).

**Ghi log vào TASK_LOG.md:**
```
[2026-04-22 15:45:30] [CEO C7] [DEPLOY_SUCCESS]
Commit: abc1234 (message)
Backup: /opt/pos-system.old-20260422-154530
DB backup: /opt/backup/pos_db-pre-deploy-20260422-154530.sql
10 bước: ✓✓✓✓✓✓✓✓✓✓
Smoke test: PASS
Browser (Letri): OK
Rollback: mv /opt/pos-system /opt/pos-system.broken-YY && mv /opt/pos-system.old-20260422-154530 /opt/pos-system && pm2 restart
```

**Đạt tiêu chí**: Letri confirm OK, TASK_LOG ghi log.

---

## 5 Anti-Pattern Tuyệt Đối Tránh

| Pattern | Sai | Đúng | Vì sao |
|---|---|---|---|
| **Install dependencies** | `pnpm install --filter api` | `cd root && pnpm install --frozen-lockfile` | Monorepo cần update từ lockfile root |
| **Build Next.js** | Rsync .next từ local | Build trên VPS | Architecture Mac ≠ Linux, standalone mode |
| **Apply migration** | `pnpm run migrate` | `psql < migration.sql` | Pnpm script bị drizzle meta issue |
| **Setup .env** | Edit .env manual trên VPS | Copy backup, verify qua grep | Tránh copy-paste secret sai |
| **Verify production** | `curl localhost:3000` | `curl https://erp.wecha.vn` | HTTP (KHÔNG HTTPS) không check cert |

---

## Rollback Nhanh Một Dòng

Nếu bước 9 fail, copy-paste:

```bash
mv /opt/pos-system /opt/pos-system.broken-$(date +%Y%m%d-%H%M) && \
mv /opt/pos-system.old-$(ls -t /opt/pos-system.old-* 2>/dev/null | head -1 | xargs basename) /opt/pos-system && \
pm2 restart pos-api pos-web && sleep 3 && \
curl -s https://erp.wecha.vn/api/health
```

---

## Checklist Template (Copy Vào TASK_LOG)

```markdown
## Deploy [Commit Hash] — [Feature Name]

- [ ] Bước 1: Backup folder full (/opt/pos-system.old-YYYYMMDD-HHMMSS)
- [ ] Bước 2: Backup DB (/opt/backup/pos_db-pre-deploy-YYYYMMDD-HHMMSS.sql)
- [ ] Bước 3: Verify .env (DATABASE_URL, NEXT_PUBLIC_API_URL, NODE_ENV)
- [ ] Bước 4: Rsync code (--exclude='.env*' --exclude='node_modules')
- [ ] Bước 5: Apply migration (nếu có, psql direct)
- [ ] Bước 6: Install dependencies (nếu package.json thay đổi)
- [ ] Bước 7: Build API (/opt/pos-system/apps/api/dist/main.js ✓)
- [ ] Bước 8: Build FE (/opt/pos-system/apps/web/.next/ ✓)
- [ ] Bước 9: pm2 restart + smoke test (3/3 check)
- [ ] Bước 10: Letri browser verify + TASK_LOG ghi log

**Rollback command** (nếu cần):
```bash
mv /opt/pos-system /opt/pos-system.broken-YY && mv /opt/pos-system.old-XX /opt/pos-system && pm2 restart
```
```

---

## Related Documents

- [SOP-ROLLBACK-DEPLOY.md](SOP-ROLLBACK-DEPLOY.md) — Rollback 3 kịch bản (A/B/C)
- [feedback_deploy_must_backup.md](../../feedback/feedback_deploy_must_backup.md)
- [feedback_pnpm_workspace_deploy_strategy.md](../../feedback/feedback_pnpm_workspace_deploy_strategy.md)
- [INCIDENT-ENV-EDIT-20260422](../incident/INCIDENT-ENV-EDIT-20260422.md)
- [INCIDENT-NEXTJS-RSYNC](../incident/INCIDENT-NEXTJS-RSYNC.md)

---

**Metadata**
- Author: C7
- Category: sop
- Permission: SUPER_ADMIN, DEVOPS
- Last updated: 2026-04-22
- Version: 1.0
