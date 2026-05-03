---
date: 2026-05-03 EOD
from: CEO POS-FNB v4 (claude-sonnet-4-6)
to: CEO POS-FNB v4 session tiếp theo
status: PRODUCTION LIVE — ready for next sprint
branch: feat/c12-webphache-onboarding-docs
commits: 75a6bbf → 8ad6e45
---

# HANDOVER — CEO POS-FNB v4 | 2026-05-03 EOD

## TL;DR (30 giây)

Hệ thống backend đang **chạy production 24/24** tại `https://api.phache.com.vn`. 15 module mới đã deploy xong ngày 2-3/5. 267/267 unit test + 23/23 E2E PASS. Sprint tiếp theo tập trung: đăng ký Sepay gateway thật, cron Zalo OA refresh token, và landing page `/dang-ky/pos-app`.

---

## 1. THÀNH QUẢ 3 NGÀY (1-3/5/2026)

### Module đã deliver (15 module)

| Batch | Module | Controller | Ghi chú |
|-------|--------|-----------|---------|
| 1 | Orders (public + admin) | `public/orders`, `admin/orders` | Tạo đơn, tracking token |
| 1 | VietQR | `public/vietqr` | Generate QR Vietcombank |
| 1 | Promo Codes | `admin/promo-codes` | CRUD mã KM |
| 1 | Bank Webhooks | `webhooks/bank` | Nhận callback Sepay |
| 1 | Mailer | (service) | Gmail SMTP gửi mail khách |
| 2 | Branches | `admin/branches`, `staff/branches` | Multi-branch RBAC |
| 2 | Staff | `admin/staff`, `auth/staff` | RBAC 6 role |
| 2 | Branch Settings | `admin/branch-settings` | Receipt/printer/tax per branch |
| 2 | GiaBanCN | `admin/menu-branch-prices` | Override giá menu theo CN |
| 2 | Transfer Kho | `admin/transfers` | Điều chuyển NVL giữa CN |
| 3 | Notifications (CanhBaoLog) | (service) | Dedup Zalo OA alert |
| 3 | Zalo OA Config | `admin/zalo-oa` | Lưu access_token / refresh_token |
| 3 | Cron | (scheduler) | Tax threshold cron 9:00 sáng |
| 3 | Customer-Me | `customer/me` | Customer tự xem/edit profile |
| 3 | ERP Adapter | `erp/*` | Proxy calls về erp.wecha.vn |

### Migration đã chạy production (5 migration)

| Timestamp | Tên | Bảng mới |
|-----------|-----|---------|
| 1778100000000 | AutoPosKeyFlow | `apipos_lic_orders`, `apipos_promo_codes`, `apipos_pos_audit`, `apipos_bank_transactions` |
| 1778200000000 | CreateBranches | `apipos_branches` + extend `apipos_customers` |
| 1778300000000 | CreateStaff | `apipos_staff` |
| 1778310000000 | CreateTransfer | `apipos_inv_transfer`, `apipos_inv_transfer_items` |
| 1778320000000 | BranchSettings | `apipos_branch_settings` |
| 1778330000000 | GiaBanCN | `apipos_pos_menu_branch_prices` |
| 1778400000000 | CreateCanhBaoLog | `apipos_canh_bao_log`, `apipos_zalo_oa_config` |

### Test coverage

- **267/267** unit test PASS (pnpm test)
- **23/23** E2E production endpoint PASS (curl live)
- Build TypeScript strict: PASS

---

## 2. CRITICAL CONTEXT cho CEO mới

### Infrastructure

| Item | Giá trị |
|------|---------|
| VPS | `root@157.10.199.124` (Ubuntu 22.04) |
| API domain | `https://api.phache.com.vn` |
| Port app | `3110` |
| PostgreSQL | Port `5433` (KHÔNG phải 5432 default!) |
| PM2 app name | `phache-api` |
| Code path | `/opt/phache-pos/backend/` |
| Backup path | `/backup/phache-pos/` |
| Start script | `/opt/phache-pos/backend/start.sh` (source .env trước khi start) |

**Lưu ý VPS quan trọng:**
- pg_hba.conf đã set `local trust` cho `phache_pos_user` → `DB_PASS` trong `.env` có thể để trống, KHÔNG reject
- `start.sh` phải tồn tại trên VPS. Đã commit vào git sau Incident 1 (2/5). Không xóa.
- n8n container `root-n8n-1` port 5678 chạy riêng — TUYỆT ĐỐI không restart, không đụng

### .env keys bắt buộc

| Key | Mô tả | Ghi chú |
|-----|-------|---------|
| `JWT_SECRET` | Nhân viên POS JWT | min 32 chars |
| `ADMIN_JWT_SECRET` | Admin dashboard JWT | min 32 chars |
| `HMAC_SECRET` | Ký webhook Sepay | min 32 chars |
| `SEPAY_WEBHOOK_TOKEN` | Auth header Sepay webhook | từ Sepay dashboard |
| `SMTP_USER` | Gmail SMTP sender | `vuaantoan@gmail.com` |
| `SMTP_PASS` | Gmail App Password | 16 chars, bỏ spaces |
| `DB_PASS` | Database password | Optional — pg_hba trust |
| `VIETCOMBANK_ACCOUNT` | Số TK nhận CK | `970436-1152189999` |
| `VIETCOMBANK_NAME` | Tên chủ TK | UTF-8, không dấu trong URL |

### License format

Format key: `WECHA-DDMM-XXXX-YYYY` (uppercase, 4 nhóm)
- Ví dụ: `WECHA-2605-V7S8WY-Z5KYLQ` (lifetime Letri test)
- Source enum: `order_paid` | `order_promo_free` | `zalo_keypos` | `manual`
- Duration type: `time_limited` | `lifetime`

### Sheet schema rules (Apps Script)

- Sheet `CaiDat` → row 1 header, row 2+ data, cột B = key, cột C = value
- Sheet tên có dấu cách → URL encode khi call API
- Sheet binding lưu trong `apipos_lic_sheet_bindings` với `sheet_id` = Google Sheet ID
- Web App URL (production): `https://script.google.com/macros/s/AKfycbyVvfOyizFoHTGgLplUOSclmficLjllrhkA_ZvMDF0cgquh_z1eHAu0QXbOsEAkFR_k/exec`
- Sheet test Letri: `1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk`

---

## 3. 5 INCIDENT đã gặp (2/5/2026) + lessons

File đầy đủ: `POS-FNB-V4/docs/lessons-learned/2026-05-02-deploy-auto-poskey-4-incidents.md`

### Tóm tắt nhanh

| # | Triệu chứng | Root cause | Fix | Rule mới |
|---|-------------|-----------|-----|---------|
| I1 | `start.sh: No such file` → 502 | rsync `--delete-after` xóa file VPS-only chưa commit git | Commit `start.sh` vào git (commit `13c30b5`) | Commit MỌI file deploy trước rsync |
| I2 | `start.sh` chứa 22KB Homebrew script | Letri Cmd+V clipboard lẫn nội dung khác khi paste heredoc | scp từ local thay heredoc >5 dòng | KHÔNG heredoc >5 dòng, dùng scp |
| I3 | `DB_PASS is required` → boot fail | `env.validation.ts` force required key không có trên production | Bỏ DB_PASS khỏi REQUIRED list (commit `f7f3ef0`) | Cross-check .env production trước khi viết validation |
| I4 | `Symbol(LICENSE_ISSUER) not available` | `BankWebhooksModule` không import `LicenseModule` | Thêm import (commit `53da386`) | Audit DI graph trước build |
| I5 | POST `/v1/public/orders` → 404 | Controller viết `'v1/public/orders'` + `globalPrefix('v1')` = double prefix | Bỏ `v1/` khỏi 4 controller (commit `2059272`) | Brief worker: globalPrefix đã có, controller KHÔNG thêm v1/ |

### 4 bug E2E catch sau deploy

| Bug | Symptom | Fix |
|-----|---------|-----|
| Staff prefix double | `GET /v1/v1/staff` 404 | Bỏ `v1/` khỏi staff controller |
| Snake DTO alias | `full_name` trả `undefined` | Dùng `@Expose({name:'full_name'})` |
| JSONB ANY | `= ANY('{...}'::uuid[])` syntax error | Dùng `IN (:...ids)` TypeORM |
| orderBy camelCase | `column "createdAt" does not exist` | Map → `created_at` column name TypeORM |

---

## 4. ARCHITECTURE TỔNG QUAN

```
Apps Script (client UI)  ←→  NestJS backend (api.phache.com.vn)
                                     ↓
                              PostgreSQL (port 5433)
                                     ↓
               ┌─────────────────────┴────────────────────┐
               │                                            │
     License + Orders                              POS + Kho + Tax
     (apipos_lic_*)                                (apipos_pos_*, apipos_inv_*)
               │                                            │
     Branches + Staff                              Finance + Events
     (apipos_branches, staff)                     (apipos_finance_*, events_*)
```

### Module map (20 NestJS modules)

```
admin/          - admin users, sessions
auth/           - JWT auth customer + staff
bank-webhooks/  - Sepay webhook receiver
branches/       - chi nhánh + settings
cron/           - scheduled jobs
customer/       - customer CRUD (admin)
customer-me/    - customer tự quản lý
erp/            - proxy to erp.wecha.vn
events/         - webhook outbound (Zapier-like)
finance/        - thu/chi, wallets, assets
health/         - GET /v1/health
license/        - PosKey issue, validate
mailer/         - SMTP email
notifications/  - Zalo OA alerts + dedup log
orders/         - license order flow
pos/            - menu, orders POS, inventory
promo-codes/    - mã khuyến mại
staff/          - nhân viên RBAC
tax/            - NĐ 141 tax engine
vietqr/         - VietQR QR generator
```

---

## 5. PRICING & PROMO SEEDS

| Plan code | Thời hạn | Giá gốc | Ghi chú |
|-----------|---------|---------|---------|
| `trial_1m` | 1 tháng | FREE | Không cần thanh toán |
| `basic_6m` | 6 tháng | 250,000 VND | |
| `pro_1y` | 12 tháng | 500,000 VND | |
| `lifetime` | Vĩnh viễn | 2,500,000 VND | |

Mã KM đã seed:

| Mã | Loại | Giá trị | Tác dụng |
|----|------|---------|---------|
| `WELCOME1M` | `free_plan` | `trial_1m` | Trial 1 tháng không cần CK |
| `WECHAVIP6M` | `free_plan` | `basic_6m` | 6 tháng free VIP |
| `LIFEVIP` | `free_plan` | `lifetime` | Lifetime free (chỉ cho Letri test) |
| `GIAM20` | `percent` | 20 | Giảm 20% |
| `GIAM100K` | `fixed` | 100,000 | Giảm 100k |

---

## 6. NEXT STEPS cho CEO POS-V4 session tiếp

### Sprint tiếp theo (ưu tiên giảm dần)

1. **Đăng ký Sepay account thật** (Letri cần làm)
   - URL: https://sepay.vn/dang-ky
   - Sau đăng ký → lấy `SEPAY_WEBHOOK_TOKEN` điền vào `.env` production
   - Test webhook thật bằng một transaction nhỏ

2. **Cron refresh Zalo OA access_token** (CEO làm được)
   - Module: `notifications/`
   - Zalo OA token expire sau 1 giờ → cần auto-refresh
   - Store refresh_token trong `apipos_zalo_oa_config` (bảng đã có)
   - Gọi Zalo API: `POST https://oauth.zaloapp.com/v4/oa/access_token`

3. **Landing page phache.com.vn/dang-ky/pos-app** (Next.js frontend)
   - Form đăng ký: shop_name, owner_name, email, phone, plan_code
   - POST to `POST /v1/public/orders`
   - Hiển thị QR VietQR sau khi submit
   - Polling status: `GET /v1/public/orders/{token}`

4. **UI test checklist cho Letri** — file đã có tại:
   `POS-FNB-V4/docs/UI-TEST-CHECKLIST-2026-05-03.md`

5. **Apps Script client** — đã deploy web app, cần test flow:
   - Khách mở Sheet → sidebar load → chọn plan → confirm → nhận QR

### Backlog kỹ thuật (defer)

- Helmet HTTP security headers
- Rate limiting login endpoint (currently no limit)
- CI/CD GitHub Actions
- Linter rule `no-v1-prefix-controller` custom
- Monitoring Grafana dashboard import (`deploy/monitoring/grafana-dashboard.json`)

---

## 7. QUICK COMMANDS cho CEO mới

```bash
# SSH vào VPS
ssh root@157.10.199.124

# Xem status
pm2 list

# Xem log live
pm2 logs phache-api --lines 50

# Health check
curl https://api.phache.com.vn/v1/health

# Xem migrations đã chạy
ssh root@157.10.199.124 'psql -h 127.0.0.1 -p 5433 -U phache_pos_user phache_pos_db -c "SELECT name FROM apipos_migrations ORDER BY id DESC LIMIT 10;"'

# Deploy code mới
cd /Users/letri/Projects/erp-project/POS-FNB-V4
bash deploy/safe-deploy.sh
# Letri tự gõ "YES DEPLOY" khi được hỏi
```

---

## 8. FILES QUAN TRỌNG

| File | Mục đích |
|------|---------|
| `POS-FNB-V4/deploy/RUNBOOK.md` | Hướng dẫn Letri dùng, tiếng Việt đơn giản |
| `POS-FNB-V4/deploy/safe-deploy.sh` | Script deploy 5 wave |
| `POS-FNB-V4/deploy/DEPLOY-RULES.md` | Rules bắt buộc trước mỗi deploy |
| `POS-FNB-V4/docs/lessons-learned/2026-05-02-deploy-auto-poskey-4-incidents.md` | 5 incident + fix |
| `POS-FNB-V4/docs/wiki/info_wecha_pos/04-db-schema.md` | DB schema đầy đủ |
| `POS-FNB-V4/docs/wiki/info_wecha_pos/05-deploy-runbook.md` | Deploy runbook kỹ thuật |
| `POS-FNB-V4/docs/wiki/info_wecha_pos/06-troubleshooting.md` | 16 GOTCHA + 4 E2E bug |
| `POS-FNB-V4/docs/wiki/info_wecha_pos/07-pricing-promo.md` | Bảng giá + mã KM |
| `POS-FNB-V4/docs/UI-TEST-CHECKLIST-2026-05-03.md` | Checklist test UI cho Letri |

---

*Handover bởi claude-sonnet-4-6 | 2026-05-03 EOD | Token usage: ~65% session*
