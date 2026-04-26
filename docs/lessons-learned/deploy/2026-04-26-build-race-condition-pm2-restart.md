---
date: 2026-04-26
who: Letri (deploy 17:18) + Opus (debug)
severity: high
tags: [deploy, build-race, pm2, next-js, auto-rollback]
---

# Build web race condition → pm2 restart trước khi `.next/BUILD_ID` ổn định

## Bối cảnh
Letri chạy `bash scripts/safe-deploy.sh` lúc 17:18 deploy Wave 1.2. Script đến STEP 5 build api+web rồi pm2 restart. Health check fail → auto-rollback. Sau đó em phải fix script + Letri chạy lại lần 2 lúc 17:38 — PASS.

## Sai gì
Script lần đầu STEP 5:
```bash
pnpm --filter api build 2>&1 | tail -8
pnpm --filter web build 2>&1 | tail -8
pm2 restart pos-api pos-web
sleep 6
```

Build web chưa kịp generate đủ `.next/BUILD_ID` thì pm2 restart pos-web → next start không thấy build → crash loop → 1100+ restart count.

## Hậu quả
- Health check fail (web 502)
- Auto-rollback triggered → Wave 1.2 KHÔNG deploy được
- Em mistakenly tưởng "deploy LIVE" mà chỉ thấy Caddy headers (Caddy giả Helmet)
- Mất ~1 giờ debug

## Nguyên nhân gốc
1. `pnpm --filter web build` exit ngay khi build xong, NHƯNG file system flush async → `.next/BUILD_ID` chưa visible
2. Script không verify `.next/BUILD_ID` exist trước khi pm2 restart
3. Không có `pm2 restart --wait-ready`
4. Sleep 6s không đủ cho process restart

## Fix
Script `safe-deploy.sh` STEP 5 (commit `9449d45`):
```bash
pnpm --filter api build && [ -f apps/api/dist/main.js ] || abort
pnpm --filter web build && [ -f apps/web/.next/BUILD_ID ] || abort
grep -q 'helmet' apps/api/dist/main.js  # sanity check Wave features
pm2 restart pos-api pos-web --wait-ready
sleep 8  # tăng từ 6s
```

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc cho mọi deploy script:**

1. **Sau mỗi build step, VERIFY artifact tồn tại** trước khi tiếp:
   - API: `[ -f apps/api/dist/main.js ]`
   - Web Next.js: `[ -f apps/web/.next/BUILD_ID ]`
   - Nếu thiếu → abort, không restart pm2

2. **Sanity check dist có Wave features** (bug stale source):
   - `grep -q 'helmet' apps/api/dist/main.js` — warn nếu thiếu (build từ source cũ?)

3. **pm2 restart `--wait-ready`** + sleep ≥ 8s — đợi process actually ready

4. **Health check 3 endpoints** không chỉ /api/health:
   - /api/health
   - /login (web)
   - Embed URL không có localhost

5. **Nếu auto-rollback triggered**, log NGUYÊN NHÂN cụ thể (file thiếu? exit code? build error?) — không chỉ "health fail"

## Reference
- Script fix: `scripts/safe-deploy.sh` commit `9449d45`
- Deploy success lần 2: 17:38 → DEPLOY SUCCESS 17:41
- Backup folder: `/opt/pos-system.old-20260426-173754`
- Tar backup: `/opt/backup/deploy-20260426-173754/`
