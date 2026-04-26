# Runbook: Database Restore

> Khôi phục database từ backup. Quy trình + verification + smoke tests.

---

## Khi nào dùng

- DBA / dev xoá nhầm data
- Hardware failure
- Corrupt sau migration fail
- Disaster recovery test (định kỳ quarterly)

---

## Loại backup khả dụng

| Loại | Tần suất | Retention | Encryption |
|---|---|---|---|
| Local pg_dump | Mỗi 6 giờ | 7 ngày | gpg AES-256 |
| Cloud R2 daily | 2h sáng | 30 ngày | gpg + R2 SSE |
| Cloud R2 weekly | Chủ nhật | 1 năm | gpg + R2 SSE |
| Cloud R2 monthly | Mùng 1 | 7 năm | gpg + R2 SSE |

---

## Procedure: Restore from local backup

```bash
# 1. SSH vào server
ssh prod

# 2. List backups available
ls -lh /opt/backup/erp_*.dump.gz.gpg

# 3. Stop app
cd /opt/erp
docker compose stop api web

# 4. Backup current (cho safety)
pg_dump -Fc -d erp_production > /opt/backup/safety_$(date +%s).dump

# 5. Decrypt + decompress
gpg --decrypt /opt/backup/erp_20260426_020000.dump.gz.gpg | gunzip > /tmp/restore.dump

# 6. Drop + recreate database
dropdb erp_production
createdb erp_production -O erp_user

# 7. Restore
pg_restore -j 4 -d erp_production /tmp/restore.dump

# 8. Verify
psql -d erp_production -c "
  SELECT 'orders' as t, COUNT(*) FROM orders
  UNION ALL
  SELECT 'customers', COUNT(*) FROM customers
  UNION ALL
  SELECT 'products', COUNT(*) FROM products
  UNION ALL
  SELECT 'invoices', COUNT(*) FROM e_invoices;
"

# 9. Verify schema
psql -d erp_production -c "SELECT * FROM drizzle_migrations ORDER BY id DESC LIMIT 5"

# 10. Start app
docker compose up -d

# 11. Smoke tests
curl -f https://api.wecha.vn/api/health
# Login với account test
# List orders
# Create test order

# 12. Cleanup
rm /tmp/restore.dump
```

---

## Procedure: Restore from cloud R2

```bash
# 1. Install rclone nếu chưa có
curl https://rclone.org/install.sh | sudo bash

# 2. Configure rclone với R2 credentials (1 lần)
rclone config

# 3. List backups
rclone ls r2:wecha-backups/daily/ | head

# 4. Download specific backup
rclone copy r2:wecha-backups/daily/erp_20260420_020000.dump.gz.gpg /tmp/

# 5. Decrypt + restore (như above từ step 5)
```

---

## Verification checklist sau restore

- [ ] Row counts match expected (compare với pre-restore log)
- [ ] Latest order created_at gần với backup time
- [ ] Latest invoice number sequence không gap
- [ ] User login work
- [ ] POS shift open/close work
- [ ] AI agents work (test với 1-2 query)
- [ ] No orphan FK references
- [ ] Audit log không bị gap

```sql
-- Check FK orphans
SELECT 'order_items orphans', COUNT(*) FROM order_items oi 
LEFT JOIN orders o ON o.id = oi.order_id WHERE o.id IS NULL;

-- Check invoice numbering
SELECT MAX(invoice_number), MIN(invoice_number), COUNT(*) FROM e_invoices;
```

---

## Quarterly DR drill

Mỗi quý 1 lần, làm DR drill trên staging:
1. Pick random backup từ 7-30 ngày trước
2. Restore vào staging fresh DB
3. Verify checklist
4. Document findings + improve runbook

**DR drill schedule:**
- Q1: Tháng 3
- Q2: Tháng 6
- Q3: Tháng 9
- Q4: Tháng 12

---

## RTO / RPO targets

- **RTO** (Recovery Time Objective): 1 giờ
- **RPO** (Recovery Point Objective): 6 giờ (do backup tần suất)

Wave 3 plan: implement streaming replication để RPO < 1 phút.
