---
date: 2026-04-26
who: Opus orchestrator
severity: critical
tags: [deploy, cors, env, fallback-list, production-domain]
---

# CORS Internal Server Error sau deploy — env CORS_ORIGINS chưa set + fallback list thiếu erp.wecha.vn

## Bối cảnh
Sau khi deploy Wave 1.2 thành công lúc 17:41, sếp test login web → Internal Server Error.

## Sai gì
Wave 1.2 commit `d2443de` đổi CORS:
- Cũ: hard-code list `['http://localhost:3000', 'http://157.10.199.124:3000', 'https://pos.vuaantoan.com', 'https://pos.hocmoquan.com']`
- Mới: đọc từ env `CORS_ORIGINS`, fallback dev list ở trên

NHƯNG:
1. **`apps/api/.env` trên VPS chưa có `CORS_ORIGINS`** — env mới không được populate khi deploy
2. **Fallback dev list KHÔNG có `https://erp.wecha.vn`** — domain production thật của hệ thống

→ Mọi request từ `https://erp.wecha.vn` bị CORS callback `cb(new Error('CORS: ${origin} not allowed'))` → 500 Internal Server Error.

## Hậu quả
- Production login fail ngay sau deploy (Wave 1.2 LIVE 17:41 → fail 17:46)
- Sếp test → Internal server error
- pos-api log đầy `CORS: https://erp.wecha.vn not allowed`
- Status 200 cho /api/health (no Origin header) nhưng 500 cho mọi request có Origin từ web

## Nguyên nhân gốc

1. **Domain production thật KHÔNG trong fallback list** — em viết fallback dùng list cũ mà không nhớ domain chính `erp.wecha.vn`
2. **Safe-deploy STEP 4 verify env** chỉ check `NEXT_PUBLIC_*` không có localhost — KHÔNG check `CORS_ORIGINS` có required value
3. **Pre-deploy hook 01** cũng chỉ check `.env.local` Next.js — KHÔNG check `apps/api/.env` có CORS_ORIGINS

## Fix
- Append vào `/opt/pos-system/apps/api/.env`:
  ```
  CORS_ORIGINS=https://erp.wecha.vn,https://pos.vuaantoan.com,https://pos.hocmoquan.com,http://localhost:3000,http://157.10.199.124:3000
  ```
- pm2 restart pos-api
- Verify: curl với Origin → HTTP 200 + Access-Control-Allow-Origin response

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc:**

1. **Khi đổi env-driven config, fallback list PHẢI có production domain hiện tại:**
   - `erp.wecha.vn` PHẢI trong fallback CORS list
   - Verify bằng grep: `grep -E "erp\.wecha\.vn" main.ts`

2. **Pre-deploy hook PHẢI verify required env:**
   - Khi commit có thay đổi `process.env.XXX` mới → tạo entry trong `.env.example`
   - Hook check: nếu `.env.example` có key, `.env` production phải có key + non-empty

3. **Update safe-deploy.sh STEP 4 verify env phải có CORS_ORIGINS:**
   ```bash
   for required_env in CORS_ORIGINS DATABASE_URL JWT_SECRET; do
     if ! grep -q "^${required_env}=" apps/api/.env; then
       echo "❌ Missing required env: ${required_env}"
       exit 1
     fi
   done
   ```

4. **Hook đề xuất:** `.claude/hooks/pre-commit/07-check-env-drift.sh` — khi PR thêm `process.env.NEW_KEY`, fail nếu chưa add vào `.env.example`

5. **Production smoke test PHẢI test với Origin header:**
   - `curl -H 'Origin: https://erp.wecha.vn' /api/auth/login` — không chỉ /api/health
   - Health check không có Origin → CORS pass mặc định → bug ẩn

## Reference
- Bug commit: `d2443de` (Wave 1.2 C6 Helmet + CORS env)
- Fix: append CORS_ORIGINS to /opt/pos-system/apps/api/.env (manual, KHÔNG track git vì là secret/config production)
- Backup .env trước fix: `/opt/backup/api-env-pre-cors-fix-<ts>.bak`

## Tham chiếu lesson liên quan
- `2026-04-26-build-race-condition-pm2-restart.md` — bug deploy build race
- `2026-04-26-repeat-deploy-mistakes-3-violations.md` — bug rsync .env.local
