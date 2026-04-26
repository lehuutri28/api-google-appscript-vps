# SOP-ROLLBACK-DEPLOY — Rollback Production Nhanh Chóng

> Học từ các incident 22-23/4/2026. Mục tiêu: rollback < 2 phút, data an toàn.
> Permission: SUPER_ADMIN, ADMIN, DEVOPS
> Author: C7 | Category: sop

---

## Decision Tree — Chọn Kịch Bản Nào?

| Triệu chứng | Nguyên nhân | Kịch bản | ETA |
|---|---|---|---|
| API 502/503, UI blank, không lên | Build crash, Node fail | **A** | <2 phút |
| DB query fail, table missing, schema error | Migration sai, corrupt data | **B** | 5-10 phút |
| API environment error (DB connect fail) | .env bị edit sai | **C** | <1 phút |

---

## Kịch Bản A: Rollback Folder Full (Nhanh Nhất — Giữ node_modules)

**Dùng khi**: Build mới crash, UI/API không lên, cần rollback < 2 phút.

**Mất gì**: Commit triển khai sau timestamp backup. DB KHÔNG rollback.

### Bước thực hiện:

#### 1. Xác định backup folder gần nhất
```bash
ls -lt /opt/ | grep pos-system.old | head -5
```
Chọn timestamp gần nhất có dạng `pos-system.old-20260422-143015`

#### 2. Backup broken state (để forensic)
```bash
mv /opt/pos-system /opt/pos-system.broken-$(date +%Y%m%d-%H%M)
```

#### 3. Swap backup về active
```bash
mv /opt/pos-system.old-<TIMESTAMP> /opt/pos-system
# Ví dụ: mv /opt/pos-system.old-20260422-143015 /opt/pos-system
```

#### 4. Verify .env vẫn đúng (KHÔNG paste value — chỉ check key tồn tại)

**Check database URL:**
```bash
grep "DATABASE_URL" /opt/pos-system/apps/api/.env | cut -d'@' -f2
# Phải thấy: 5433/pos_db (production port, KHÔNG phải 5432 dev)
```

**Check API URL:**
```bash
grep "NEXT_PUBLIC_API_URL" /opt/pos-system/apps/web/.env.local
# Phải thấy: https://erp.wecha.vn/api (KHÔNG localhost)
```

Nếu sai → DỪNG, restore .env từ backup trước khi tiếp tục.

#### 5. Restart pm2
```bash
pm2 restart pos-api pos-web
sleep 3
```

#### 6. Smoke test (3 check bắt buộc)

**API health:**
```bash
curl -s -o /dev/null -w "%{http_code}\n" https://erp.wecha.vn/api/health
# Expect: 200
```

**Auth endpoint (KHÔNG thực password sai):**
```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://erp.wecha.vn/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"wrong"}'
# Expect: 401 (KHÔNG 502/503)
```

**Web root:**
```bash
curl -s -o /dev/null -w "%{http_code}\n" https://erp.wecha.vn
# Expect: 200 hoặc 307
```

**ETA**: < 2 phút kể từ lệnh `mv` đầu tiên.

---

## Kịch Bản B: Rollback DB (Hiếm Dùng — Mất Data)

**Dùng khi**: Migration mới gây data corrupt, sai schema, query fail.

**⚠️ CHỈ Opus/Letri được chạy** — xác nhận trước, không tự quyết.

**Mất gì**: Toàn bộ transaction sau timestamp backup. DÙNG BIỆN PHÁP CUỐI CÙNG.

### Bước thực hiện:

#### 1. Backup DB hiện tại trước khi restore (để forensic)
```bash
pg_dump -h localhost -p 5433 -U <REDACTED> pos_db \
  > /opt/backup/pos_db-before-restore-$(date +%Y%m%d-%H%M).sql
```

#### 2. Verify backup SQL hợp lý (8MB = OK)
```bash
ls -lh /opt/backup/pos_db-pre-*.sql | tail -3
```

#### 3. Stop API (tránh write trong khi restore)
```bash
pm2 stop pos-api
```

#### 4. Restore database
```bash
# Xác định backup file muốn restore
ls -lht /opt/backup/pos_db-pre-*.sql | head -1

# Restore (KHÔNG xóa DB trước — pg_restore tự handle)
psql -h localhost -p 5433 -U <REDACTED> pos_db < /opt/backup/pos_db-pre-20260422-103000.sql
# (thay timestamp phù hợp)
```

#### 5. Verify restore thành công
```bash
psql -h localhost -p 5433 -U <REDACTED> -d pos_db -c "SELECT COUNT(*) FROM users;"
# Phải return số rows > 0
```

#### 6. Restart API
```bash
pm2 restart pos-api
sleep 5

curl -s https://erp.wecha.vn/api/health
# Expect: {"status":"ok"}
```

**ETA**: 5-10 phút (tùy DB size, 8MB ≈ 3 phút).

---

## Kịch Bản C: Rollback .env (Emergency Env Sai)

**Dùng khi**: Biết chắc `.env` bị edit sai (như INCIDENT-ENV-EDIT-20260422).

**Mất gì**: Không mất code, không mất data. Chỉ đổi lại env về backup.

### Bước thực hiện:

#### 1. Xem backup .env có sẵn
```bash
ls -lt /opt/backup/env-pre-*.env | head -5
```

#### 2. Restore .env production
```bash
cp /opt/backup/env-pre-<REASON>-<TIMESTAMP>.env /opt/pos-system/apps/api/.env
# Ví dụ: cp /opt/backup/env-pre-database-20260422-095000.env /opt/pos-system/apps/api/.env
```

#### 3. Verify content (KHÔNG copy-paste vào chat — chỉ check key)
```bash
grep "DATABASE_URL" /opt/pos-system/apps/api/.env | cut -d'@' -f2
# Expect: 5433/pos_db

grep "NODE_ENV" /opt/pos-system/apps/api/.env
# Expect: production
```

#### 4. Restart pos-api (KHÔNG cần rebuild — chỉ env thay đổi)
```bash
pm2 restart pos-api
sleep 3
```

#### 5. Test API health
```bash
curl -s https://erp.wecha.vn/api/health
# Expect: {"status":"ok"}
```

**ETA**: < 1 phút.

---

## Backup Folder Naming Convention

| Pattern | Ý nghĩa | Ví dụ | Lưu giữ |
|---|---|---|---|
| `pos-system.old-YYYYMMDD-HHMMSS` | Active backup (có thể dùng rollback) | pos-system.old-20260422-143015 | 7 ngày |
| `pos-system.broken-YYYYMMDD-HHMM` | Forensic broken state (để debug) | pos-system.broken-20260422-1433 | 3 ngày |

---

## Quick Rollback Một Dòng

```bash
mv /opt/pos-system /opt/pos-system.broken-$(date +%Y%m%d-%H%M) && \
mv /opt/pos-system.old-$(ls -t /opt/pos-system.old-* | head -1 | xargs -I {} basename {}) /opt/pos-system && \
pm2 restart pos-api pos-web && \
sleep 3 && \
curl -s https://erp.wecha.vn/api/health
```

---

## Sau Rollback — Bắt Buộc

1. **Ghi log incident:**
   ```
   [2026-04-22 15:30] ROLLBACK-A: Build crash → swap /opt/pos-system.old-20260422-143015 
   Backup broken: /opt/pos-system.broken-20260422-1530
   Smoke test: PASS
   ```

2. **Notify Letri** (TASK_LOG hoặc Slack):
   ```
   [CEO] Rollback complete. File: SOP-ROLLBACK-DEPLOY.md, Kịch bản A
   Reason: API 502
   ETA recovery: 2 phút
   Browser: Hard refresh OK
   ```

3. **Debug root cause** — KHÔNG deploy lại cho đến khi debug xong.

---

**Metadata**
- Author: C7
- Category: sop
- Permission: SUPER_ADMIN, ADMIN, DEVOPS
- Last updated: 2026-04-22
- Related: SOP-PRE-DEPLOY-10-STEPS.md, feedback_deploy_must_backup.md
