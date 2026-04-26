---
date: 2026-04-26
who: Letri (decision)
severity: high
tags: [backup, cron, deploy, deferred-risk]
---

# Backup cron 6h DEFERRED — risk accepted

## Bối cảnh
System completion plan ngày 26/4 flag CRITICAL C4: VPS chưa có cron tự động backup. `crontab -l` rỗng, `systemctl list-timers` không có pg_dump timer. Script `/opt/pos-system/scripts/backup-db.sh` có sẵn nhưng chỉ chạy MANUAL trước mỗi deploy.

## Quyết định Letri 26/4
**SKIP** không cài cron 6h tự động ngay.

## Risk accepted
- Nếu VPS crash giữa 2 lần manual backup → mất data từ deploy gần nhất tới thời điểm crash
- Lần manual backup gần nhất: `db-pre-crystal-mega-20260425-191724.sql` → có thể mất 1-7 ngày data nếu crash xa lần deploy
- Vi phạm rule 03 section 3.4 (Backup BẮT BUỘC tự động)
- Vi phạm Wave 1.2 plan trong gap-analysis

## Khi nào RECONSIDER
- Sau lần đầu mất data thật (incident)
- Khi production traffic tăng → mất data đắt hơn 30 phút setup cron
- Khi onboard developer khác (họ không biết phải manual backup)

## Workaround tạm
- Mỗi lần deploy: BẮT BUỘC chạy `backup-db.sh` thủ công TRƯỚC khi build (đã có trong rule deploy hybrid)
- Ghi nhớ: backup MANUAL không tự động ⚠️

## Cách fix khi muốn (3 phút)
```bash
ssh root@157.10.199.124
crontab -e
# Thêm:
0 */6 * * * /opt/pos-system/scripts/backup-db.sh >> /var/log/backup.log 2>&1
```

## Reference
- System completion plan: `docs/plans/2026-04-26-system-completion-plan.md` (C4)
- Gap analysis: `docs/plans/2026-04-26-gap-analysis-vs-claude-md.md`
