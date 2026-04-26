# Runbook: Rollback Procedure

> Khi nào rollback và làm thế nào — chi tiết step-by-step

---

## Quyết định rollback

### Rollback NGAY (< 5 phút):
- Error rate > 10% đột ngột sau deploy
- Critical feature broken (login, payment, POS)
- Data corruption phát hiện
- Security vulnerability mới phát hiện

### Investigate trước (< 30 phút):
- Performance degradation (P95 latency tăng < 2x)
- Một số user complaint nhưng không widespread
- Bug feature phụ

### Không rollback, fix forward:
- Bug nhỏ, workaround có
- Affecting < 1% users
- Đã có hotfix sẵn sàng

---

## Code-only rollback

```bash
# 1. Identify version cần rollback về
docker images | grep ghcr.io/wecha/erp-api

# 2. Tag previous SHA
PREVIOUS_SHA=abc123def
docker tag ghcr.io/wecha/erp-api:$PREVIOUS_SHA ghcr.io/wecha/erp-api:rollback

# 3. Update docker-compose
ssh prod "cd /opt/erp && \
  sed -i 's|erp-api:.*|erp-api:rollback|' docker-compose.yml && \
  docker compose up -d --no-deps --force-recreate api && \
  docker compose up -d --no-deps --force-recreate web"

# 4. Verify
curl -f https://api.wecha.vn/api/health
curl -f https://erp.wecha.vn/api/health

# 5. Notify
echo "Rollback complete: $PREVIOUS_SHA at $(date -u)"
```

---

## Database rollback

⚠️ **DANGER ZONE** — Mất data mới sau backup point.

### Option A: Migration rollback (nếu có .down.sql)
```bash
# Run rollback SQL
psql -d $DATABASE_URL -f apps/api/src/database/migrations/0XXX_*.down.sql

# Verify
psql -d $DATABASE_URL -c "SELECT * FROM drizzle_migrations ORDER BY id DESC LIMIT 5"

# Then rollback code
```

### Option B: Full restore from backup
```bash
# 1. Stop app (prevent writes)
ssh prod "docker compose stop api web"

# 2. Backup current state (cho recovery sau này)
pg_dump -Fc -d $DATABASE_URL > /opt/backup/before_rollback_$(date +%s).dump

# 3. Drop + restore
dropdb erp_production
createdb erp_production
pg_restore -d erp_production /opt/backup/pre_deploy_XXX.dump

# 4. Verify count records
psql -d erp_production -c "SELECT COUNT(*) FROM orders, customers, products"

# 5. Start app với code cũ
docker compose up -d
```

### Recovery sau full restore
- Audit log gap: ghi note vào timeline
- Liên hệ user bị mất data nếu critical
- Replay events từ outbox/event_log nếu có

---

## Post-rollback

- [ ] Verify monitoring stable 30 phút
- [ ] Update status page
- [ ] Notify team kết quả
- [ ] Schedule post-mortem
- [ ] Tạo issue tracking root cause
- [ ] Plan re-deploy với fix
