# Runbook: Deploy to Production

> Mọi deploy production làm theo runbook này. KHÔNG skip steps.

---

## Pre-deploy checklist

- [ ] PR đã được review + approve (≥ 2 reviewers nếu touch payment/auth)
- [ ] CI green (lint, type-check, test, security scan)
- [ ] Đã chạy + verify ở staging ≥ 24 giờ
- [ ] Migration plan đã review (nếu có DB change)
- [ ] Rollback plan có sẵn
- [ ] Comm plan: ai cần biết deploy này
- [ ] Window: KHÔNG deploy thứ 6 chiều trở đi (trừ hotfix critical)
- [ ] Backup mới nhất < 6 giờ
- [ ] On-call sẵn sàng monitor 1 giờ sau deploy

---

## Deploy procedure

### Step 1: Pre-deploy backup
```bash
ssh prod
cd /opt/erp
pg_dump -Fc -d $DATABASE_URL > /opt/backup/pre_deploy_$(date +%s).dump
echo "Backup size: $(ls -lh /opt/backup/pre_deploy_*.dump | tail -1)"
```

### Step 2: Migration (nếu có)
```bash
# Dry run trên copy
pg_dump -Fc -d production | pg_restore -d staging_copy
psql -d staging_copy -f apps/api/src/database/migrations/0XXX_*.sql

# Verify schema
psql -d staging_copy -c "\d <new_table>"

# Run trên production
psql -d $DATABASE_URL -f apps/api/src/database/migrations/0XXX_*.sql

# Verify
pnpm db:migrate:status  # Phải show "up to date"
```

### Step 3: Deploy app
```bash
# Pull new images
docker compose pull

# Rolling restart (zero-downtime nhờ Caddy health check)
docker compose up -d --no-deps --force-recreate api
sleep 10
curl -f https://api.wecha.vn/api/health || echo "API health FAIL"

docker compose up -d --no-deps --force-recreate web
sleep 10
curl -f https://erp.wecha.vn/api/health || echo "Web health FAIL"
```

### Step 4: Smoke test (5-10 phút)
- [ ] Login flow
- [ ] List orders (1 trang)
- [ ] Create order test (sau đó cancel)
- [ ] List products
- [ ] POS open shift + close shift
- [ ] Search trong app

### Step 5: Monitor (1 giờ)
- [ ] Sentry: error rate không spike
- [ ] Grafana: CPU/RAM/latency bình thường
- [ ] User reports: không có complaint
- [ ] Logs: không có ERROR pattern lạ

---

## Rollback procedure

### Trường hợp 1: Code rollback (no DB change)
```bash
# Revert tag
git tag -d v1.2.3
git push origin :refs/tags/v1.2.3

# Deploy previous tag
docker compose pull api:v1.2.2
docker compose up -d --no-deps --force-recreate api
```

### Trường hợp 2: Có DB change
```bash
# 1. Stop traffic (maintenance mode)
ssh prod "docker compose stop api web"

# 2. Restore DB từ backup
pg_restore --clean --if-exists -d $DATABASE_URL /opt/backup/pre_deploy_*.dump

# 3. Deploy code cũ
docker compose pull api:v1.2.2
docker compose up -d --force-recreate api web

# 4. Verify
curl -f https://api.wecha.vn/api/health
```

⚠️ **Restore DB sẽ MẤT DATA mới sau backup point.** Đánh giá kỹ trước khi rollback DB.

---

## Comm template

### Pre-deploy notice (24 giờ trước)
```
🚀 Production deploy planned: [Date Time]
- What: [Brief description]
- Impact: [Expected user impact, downtime nếu có]
- Rollback: [Plan]
```

### During deploy
```
🔧 Deploy in progress
- Started: [Time]
- ETA: [Estimate]
```

### Post-deploy
```
✅ Deploy complete
- Duration: [X minutes]
- Verified: [Smoke tests passed]
- Monitoring: [Y hours]
```

### Issue
```
⚠️ Issue detected post-deploy
- Symptom: [Brief]
- Investigating
- Will rollback if not resolved in 30 min
```
