# Deploy Lessons Learned

Bài học từ sai sót khi deploy / config server / runtime.

> Khi có lesson mới → tạo file `YYYY-MM-DD-NN-<slug>.md` (NN = thứ tự cùng ngày) cùng folder + cập nhật bảng dưới + update `docs/INDEX.md`.
> Phache project: prefix `webphache-YYYY-MM-DD-NN-<slug>.md`.

## Index

| Date | File | Severity | Người mắc | Topic |
|------|------|----------|-----------|-------|
| 2026-04-26 | [build-race-condition-pm2-restart.md](./2026-04-26-build-race-condition-pm2-restart.md) | high | Letri + Opus | Build web race trước pm2 restart |
| 2026-04-26 | [cors-env-missing-after-deploy.md](./2026-04-26-cors-env-missing-after-deploy.md) | high | Worker | CORS env missing sau deploy |
| 2026-04-26 | [backup-cron-deferred.md](./2026-04-26-backup-cron-deferred.md) | medium | Opus | Backup cron defer mất data |
| 2026-04-26 | [repeat-deploy-mistakes-3-violations.md](./2026-04-26-repeat-deploy-mistakes-3-violations.md) | high | Opus + worker | Lặp 3 lỗi deploy cùng ngày |
| 2026-04-27 | [bypass-safedeploy-and-schema-blindspot.md](./2026-04-27-bypass-safedeploy-and-schema-blindspot.md) | high | — | Bypass safe-deploy + schema blindspot |
| 2026-05-02 | [webphache-2026-05-02-01-php-bump.md](./webphache-2026-05-02-01-php-bump.md) | high | Letri (bump) + Opus CEO Phache (đề xuất) | Bump PHP 5.6→7.4 vỡ phache HTTP 500 |
| 2026-05-02 | [webphache-2026-05-02-02-violated-ia.md](./webphache-2026-05-02-02-violated-ia.md) | medium | Opus CEO Phache | Vi phạm IA Section B + naming khi tạo phache docs |
