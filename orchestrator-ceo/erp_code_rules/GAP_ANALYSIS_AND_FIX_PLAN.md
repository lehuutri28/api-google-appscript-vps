# 🔍 GAP ANALYSIS — Chuẩn CLAUDE.md vs Thực tế codebase

> Ngày: 2026-04-26 (revision 2 — đã verify lại theo yêu cầu Letri)
> So sánh: `CLAUDE.md` (chuẩn enterprise đã chốt) ↔ `TECH_STACK_AUDIT.md` (audit pos-system ngày 25/4) + verify trực tiếp 2026-04-26
> Quyết định Letri 26/4:
> - **ORM**: GIỮ Drizzle. Sửa CLAUDE.md đổi Prisma → Drizzle
> - **2FA**: Optional tuần này, bắt buộc super_admin sau 4 tuần (≈ 24/5)
> - **Cloudflare R2**: Mở account, migrate dần

---

## 🧭 PHƯƠNG PHÁP

- `CLAUDE.md` được tham chiếu là chuẩn (38 hạng mục đối chiếu)
- Mỗi hạng mục: nguồn verify ghi rõ ở cột "Verify"
  - 📖 = đọc file source
  - 🔍 = grep code
  - 🖥 = SSH check VPS production
  - ❓ = chưa verify, cần làm thêm
- KHÔNG dùng % vì nhiều hạng mục mức độ khó so sánh ngang nhau

---

## 📊 BẢNG TỔNG: 38 hạng mục đối chiếu

Ký hiệu: ✅ Khớp | ⚠️ Lệch chấp nhận được | ❌ Lệch cần fix | ❓ Chưa verify

### Frontend (12 hạng mục)

| # | Hạng mục | Chuẩn | Thực tế | Verify | T.thái | Mức |
|---|---|---|---|---|---|---|
| 1 | Framework | Next.js 15 | Next.js 14.2 | 📖 package.json | ⚠️ | Thấp |
| 2 | TypeScript | 5.x **strict** | 5.7 (chưa verify strict mode) | ❓ tsconfig | ❓ | TB |
| 3 | Tailwind | v4 | v3.4.17 | 📖 package.json | ⚠️ | Thấp |
| 4 | UI library | shadcn/ui | Tự build CVA pattern | 📖 deps | ⚠️ | TB |
| 5 | State client | Zustand | React Context | 🔍 deps | ❌ | TB |
| 6 | State server | TanStack Query v5 | Không có | 🔍 deps | ❌ | CAO |
| 7 | Form | react-hook-form + Zod | Không có | 🔍 deps | ❌ | CAO |
| 8 | Chart | Recharts | Recharts 2.15 | 📖 | ✅ | — |
| 9 | Icon | lucide-react | lucide 0.460 | 📖 | ✅ | — |
| 10 | i18n | next-intl (VN/EN) | Không có | 🔍 deps | ❌ | Thấp |
| 11 | Mobile RN | Expo | Chưa có app | 📖 cấu trúc apps/ | ❌ | TB (kế hoạch) |
| 12 | next.config | strict | `ignoreBuildErrors: true` | 📖 next.config.mjs | ❌ | CAO |

### Backend (10 hạng mục)

| # | Hạng mục | Chuẩn | Thực tế | Verify | T.thái | Mức |
|---|---|---|---|---|---|---|
| 13 | Framework | NestJS 10+ | NestJS 10.4 | 📖 | ✅ | — |
| 14 | API style | REST + tRPC | REST only + Swagger | 🔍 deps | ⚠️ | Thấp |
| 15 | Validation | Zod + nestjs-zod | class-validator | 🔍 deps | ❌ | TB |
| 16 | ORM | ~~Prisma~~ → **Drizzle (đã chốt giữ)** | Drizzle 0.38 | 📖 | ✅ | — (sau 26/4) |
| 17 | Queue | BullMQ | pg-boss | 🔍 deps | ⚠️ | TB |
| 18 | Cache | Redis 7 | Redis 7-alpine | 📖 docker-compose | ✅ | — |
| 19 | WebSocket | Socket.io | Không thấy | ❓ | ❓ | Thấp |
| 20 | Logger | Pino | Nest default | 🔍 deps | ⚠️ | TB |
| 21 | Swagger | Auto từ Zod | Có (manual) | 📖 | ⚠️ | Thấp |
| 22 | Event bus | BullMQ + Outbox | @nestjs/event-emitter (in-process) | 🔍 deps | ❌ | CAO |

### Database & Storage (5 hạng mục)

| # | Hạng mục | Chuẩn | Thực tế | Verify | T.thái | Mức |
|---|---|---|---|---|---|---|
| 23 | DB chính | PostgreSQL 16 | PG host (version chưa rõ) | ❓ | ❓ | TB |
| 24 | Multi-tenant | **Postgres RLS** + middleware | tenant_id FK rời rạc, KHÔNG có RLS | 🔍 schema (không thấy `ENABLE ROW LEVEL SECURITY`) | ❌ | RẤT CAO (rủi ro leak data) |
| 25 | Vector | pgvector | pgvector 768-dim | 📖 migration 0029 | ✅ | — |
| 26 | Object Storage | Cloudflare R2 (đã chốt mở account 26/4) | Local `MEDIA_STORAGE_PATH` | 📖 .env.example | ❌ | TB (planned) |
| 27 | Backup | pg_dump 6h cron + R2 weekly | **Script `backup-db.sh` có sẵn nhưng KHÔNG có cron 6h chạy nó. 10 file backup trong `/opt/backup/` đều là manual `db-pre-{event}` trước deploy.** | 🖥 `crontab -l` rỗng, `systemctl list-timers` không có pg_dump | ❌ | CAO |

### Bảo mật (8 hạng mục)

| # | Hạng mục | Chuẩn | Thực tế | Verify | T.thái | Mức |
|---|---|---|---|---|---|---|
| 28 | Password hash | Argon2id ≥12 ký tự | bcrypt | 🔍 deps | ⚠️ | TB |
| 29 | 2FA | TOTP otplib (admin bắt buộc) | **Không có** — folder `auth/` 8 file: auth.controller, auth.service, auth.dto, auth.module, jwt-auth.guard, jwt.strategy, permissions.guard, tenant.interceptor. Grep `2fa\|totp\|otplib\|two.factor` toàn `src/` rỗng | 🖥 grep + 📖 ls auth/ | ❌ | CAO |
| 30 | RBAC + ABAC | CASL | RBAC custom (PermissionsGuard) | 📖 | ⚠️ | TB |
| 31 | Rate limit | @nestjs/throttler | Không có | 🔍 deps | ❌ | CAO |
| 32 | Helmet | Bắt buộc | Không có | 🔍 deps | ❌ | CAO |
| 33 | Refresh token revoke | Redis blacklist | Không có | 🔍 source | ❌ | CAO |
| 34 | Secret management | Doppler / Infisical | `.env` file | 📖 | ⚠️ | TB |
| 35 | Audit log | Custom + Postgres table | Chưa thấy module riêng | ❓ cần grep kỹ hơn | ❓ | CAO |

### DevOps & Automation (3 hạng mục)

| # | Hạng mục | Chuẩn | Thực tế | Verify | T.thái | Mức |
|---|---|---|---|---|---|---|
| 36 | CI/CD | GitHub Actions | Không có (no `.github/workflows/`) | 📖 | ❌ | CAO |
| 37 | Monitoring | Sentry + Grafana + Loki + OTel | Không có | 🔍 deps | ❌ | CAO |
| 38 | Event store | `events.event_log` + AI orchestrator + `human_review_tasks` | Không có | 🔍 schema | ❌ | RẤT CAO (không thể audit AI) |

---

## 📈 TÓM TẮT (định tính, không dùng %)

- **Khớp chuẩn:** 7 hạng mục (sau khi chốt giữ Drizzle): NestJS, Recharts, lucide, Redis 7, Caddy/Docker, pgvector, ORM
- **Lệch chấp nhận được:** 11 hạng mục — phần lớn về version (Next 14 thay 15, Tailwind 3 thay 4), tool tương đương (Jest thay Vitest, pg-boss thay BullMQ)
- **Lệch cần fix:** 16 hạng mục — phần lớn là bảo mật + observability + state management FE
- **Chưa verify:** 4 hạng mục — TS strict mode, PG version, WebSocket Socket.io, audit log module

**Đánh giá tổng:** Đa số khớp chuẩn ở backend framework + database core; **lệch nhiều ở 3 mảng**:
1. Bảo mật (Helmet, rate limit, 2FA, refresh revoke, RLS)
2. Observability (Sentry, Grafana, CI/CD)
3. FE state management (TanStack Query, react-hook-form, Zod)

---

## ⚠️ 4 CHỖ EM ĐOÁN SAI / CHƯA VERIFY (rev 2 sửa lại)

| # | Em đã viết (rev 1) | Sự thật (verify 26/4) |
|---|--------------------|-----------------------|
| 1 | "Backup chưa tự động" | Có **script** `scripts/backup-db.sh` chạy manual trước deploy. KHÔNG có cron 6h. → cần Letri xác nhận có từng đặt cron mà đã bị xoá không |
| 2 | "2FA chưa có" → đúng | Verified bằng grep + ls folder auth/ |
| 3 | "Audit log không thấy module riêng" → có thể sai | Cần grep kỹ thêm `audit\|AuditLog\|activityLog` trước khi kết luận |
| 4 | "TS strict mode chưa rõ" | Cần đọc tsconfig.json apps/web + apps/api để xác nhận |

---

## 🛠 ROADMAP KHẮC PHỤC — đã chia lại theo yêu cầu Letri 26/4

### WAVE 1.1 — AN TOÀN 100%, làm ngay (không touch production runtime)

| Việc | File | Thời gian | Worker | Rủi ro |
|------|------|-----------|--------|--------|
| Xoá `ignoreBuildErrors: true` + fix TS errors phát sinh | `apps/web/next.config.mjs` | 2-4 giờ | worker-sonnet | Có thể lộ nhiều TS error → fix dần, branch riêng |
| Audit `deploy.sh` credentials (đã verify safe nhưng review lại flow) | `deploy.sh` | 30 phút | Opus tự đọc | Không |

### WAVE 1.2 — TEST STAGING 24H trước khi production

| Việc | File | Thời gian | Worker |
|------|------|-----------|--------|
| Cài Helmet | `apps/api/src/main.ts` + `pnpm add helmet` | 30 phút | worker-haiku |
| Cài @nestjs/throttler, áp 5 req/min cho /auth/login | `app.module.ts` + `auth.controller.ts` | 1 giờ | worker-sonnet |
| Refresh token revoke: Redis blacklist khi logout | `apps/api/src/modules/auth/` | 3 giờ | worker-sonnet |
| Chuyển CORS hard-code IP → env var `CORS_ORIGINS` | `main.ts` + `.env.example` | 30 phút | worker-haiku |
| Backup cron pg_dump 6h trên VPS (script có sẵn, chỉ thêm cron) | crontab | 30 phút | Opus tự ssh |
| Tạo `MIGRATION_REGISTRY.md` ghi 91 migration đã apply / pending | docs/ | 2 giờ | worker-sonnet |

**Wave 1.2 quy trình:**
1. Code trên branch `feat/wave-1-2-security`
2. Deploy lên staging (cần Letri OK setup staging env nếu chưa có)
3. Test 24h: smoke test login, rate limit trigger, helmet headers
4. Letri OK → merge + deploy production với backup trước

### WAVE 2 — Bảo mật bổ sung (sau Wave 1.2 stable)
- 2FA TOTP optional → bắt buộc super_admin sau 4 tuần (24/5)
- Audit log module (sau khi verify lại có/không)
- Postgres RLS cho 20 bảng nghiệp vụ chính
- Argon2id (lazy migration khi user login)
- CSP header trong Caddyfile

### WAVE 3 — DevOps & Observability
- GitHub Actions
- Sentry FE + BE
- Pino structured logging
- Grafana + Loki self-hosted
- Backup R2 weekly (sau khi sếp mở R2 account)
- OpenTelemetry

### WAVE 4 — Kiến trúc Automation + FE State
- Event store + Outbox (thay event-emitter)
- AI Orchestrator NestJS module
- `human_review_tasks` + Zalo/Telegram approve
- FE: TanStack Query + react-hook-form + Zod (1 page mẫu trước)
- CASL RBAC + ABAC
- tRPC song song REST
- n8n workflow tracking dashboard
- Mobile RN Expo (kế hoạch sau)

---

## ⚠️ CÁC LỆCH KHÔNG CẦN FIX (chấp nhận được)

| Lệch | Lý do giữ |
|------|-----------|
| Next.js 14 thay 15 | LTS, ổn định, lên 15 có breaking change RSC |
| Tailwind 3 thay 4 | Tailwind 4 mới, ecosystem chưa chín |
| Tự build CVA pattern thay shadcn/ui | Đã invest, chất lượng tương đương |
| pg-boss thay BullMQ | Đơn giản hơn, không cần Redis cho queue |
| Jest thay Vitest | Cùng chuẩn AAA, không cần đổi vì đổi |
| **Drizzle thay Prisma** | **Letri chốt 26/4 — sẽ sửa CLAUDE.md** |

---

## 📋 VIỆC OPUS PHẢI LÀM NGAY (theo lệnh Letri 26/4)

1. ✅ Verify lại 4 chỗ đoán → đã verify backup + 2FA, còn audit log + TS strict
2. ⏳ Sửa `CLAUDE.md`: thay Prisma → Drizzle (chờ Letri OK chính xác chỗ sửa)
3. ⏳ Wave 1.1 chạy ngay sau khi Letri OK file này
4. ⏳ Wave 1.2 setup branch `feat/wave-1-2-security` + staging plan

---

*Rev 2 — 2026-04-26. Sửa theo feedback Letri: bỏ %, verify lại backup + 2FA, ghi nhận quyết định ORM/2FA/R2.*
