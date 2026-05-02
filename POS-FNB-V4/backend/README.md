# POS FNB v4 — Backend API

NestJS 10 API cho hệ thống POS F&B Phache. Port **3110**.
Domain production: `api.phache.com.vn` (Sprint 6 deploy).

## Tech stack

- **NestJS 10** + TypeScript strict
- **TypeORM 0.3** + PostgreSQL (`phache_pos_db`)
- **Redis db 2** (throttle, nonce cache)
- **JWT** (license + admin, 2 secret riêng)
- **HMAC-SHA256** cho request từ Google Apps Script
- **Swagger** tại `/docs` (tắt trên production)

## Local setup

### 1. Tạo DB PostgreSQL (chạy tay trên server — theo rule SSH WRITE confirm)

```bash
sudo -u postgres psql
CREATE DATABASE phache_pos_db;
CREATE USER phache_pos_user WITH PASSWORD '<set_password>';
GRANT ALL ON DATABASE phache_pos_db TO phache_pos_user;
\q
```

### 2. Cài dependencies

```bash
pnpm install
```

### 3. Cấu hình environment

```bash
cp .env.example .env
# Sửa: DB_PASS, JWT_SECRET, ADMIN_JWT_SECRET, HMAC_SECRET
# Sinh secret: openssl rand -hex 32
```

### 4. Generate migration từ entities

```bash
pnpm migration:generate -- src/database/migrations/Init
```

### 5. Chạy migration (DEV ONLY — Letri xác nhận trên production)

```bash
pnpm migration:run
```

### 6. Seed dữ liệu mặc định

```bash
pnpm seed
# Seed: 5 nhóm ngành TT 40, 4 mốc thuế NĐ 141, 31 danh mục thu/chi, 7 ví
```

### 7. Start development

```bash
pnpm start:dev
# API: http://localhost:3110
# Swagger: http://localhost:3110/docs
```

## Scripts

| Command | Mô tả |
|---|---|
| `pnpm start:dev` | Dev mode (watch) |
| `pnpm build` | Compile TypeScript |
| `pnpm start:prod` | Production từ dist/ |
| `pnpm lint` | ESLint fix |
| `pnpm format` | Prettier format |
| `pnpm test` | Unit test (Jest) |
| `pnpm test:cov` | Coverage report |
| `pnpm migration:generate -- src/database/migrations/TenMigration` | Generate migration |
| `pnpm migration:run` | Run pending migrations |
| `pnpm migration:revert` | Revert migration cuối |
| `pnpm seed` | Seed data mặc định |

## Cấu trúc module

| Module | Sprint | Mô tả |
|---|---|---|
| `auth` | 1 | License activation + JWT |
| `license` | 1 | Admin CRUD license |
| `customer` | 1 | Master khách hàng (B2B) |
| `admin` | 1 | Admin dashboard auth |
| `tax` | 2 | Tính thuế NĐ 141 + TT 40 |
| `finance` | 5 | Thu/chi, ví tiền, TSCĐ |
| `pos` | 3 | Menu, đơn hàng, kho, KM |
| `events` | 5 | Webhook outbox |
| `health` | 1 | Health check DB |

## Bảo mật

- `JWT_SECRET` (license) và `ADMIN_JWT_SECRET` khác nhau — độc lập
- `HMAC_SECRET` ký request từ Google Apps Script
- bcrypt cost 12 cho admin password
- `password_hash` / `api_token_hash` có `select: false` — không leak qua API
- NL (nguyên liệu) BẢO MẬT — RBAC chặt chẽ Sprint 3
- Nonce store chống replay attack (in-memory Sprint 1 → Redis Sprint 2)

## Deploy production (Sprint 6)

Xem `/docs/DEPLOY-GUIDE.md` (Sprint 6 viết).
Theo rule: backup trước → smoke test → pm2 reload.
KHÔNG bypass safe-deploy confirm.
