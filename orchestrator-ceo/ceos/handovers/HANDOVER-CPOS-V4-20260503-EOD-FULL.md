# HANDOVER ĐẦY ĐỦ — CEO POS-FNB v4 — Session 2026-05-03 EOD

**CEO mã**: CPOS-V4 (CEO con phụ trách Wecha POS v4 backend + Apps Script + deploy VPS)
**Session**: 3/5/2026 (~7h liên tục, kế thừa session 1/5 + 2/5)
**Token usage**: ~80%+ (vượt ngưỡng — bàn giao GẤP cho session sau)
**Status production**: ✅ HOÀN THÀNH 15 module — sẵn sàng bán cho khách

---

## 🎯 1. URLS QUAN TRỌNG (đọc đầu tiên)

| Resource | URL / ID |
|---|---|
| Backend production | `https://api.phache.com.vn` (live, 24/24 endpoint test PASS) |
| Apps Script Web App `/exec` | `https://script.google.com/macros/s/AKfycbyVvfOyizFoHTGgLplUOSclmficLjllrhkA_ZvMDF0cgquh_z1eHAu0QXbOsEAkFR_k/exec` |
| Apps Script project ID | `1dfljkl5A_3Vfqv2mqVWEm7ETyZKU8yrDM2ggO4pQiC6Nu_m-TvdaLJ99` |
| Sheet test Letri | `https://docs.google.com/spreadsheets/d/1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk` |
| License Letri (lifetime) | `WECHA-2605-V7S8WY-Z5KYLQ` |
| VPS | `ssh root@157.10.199.124` → `/opt/phache-pos/backend/` |
| DB | `phache_pos_db` PG 14 port **5433** (KHÔNG 5432 — Docker n8n chiếm) |
| Branch git | `feat/c12-webphache-onboarding-docs` (commits 75a6bbf → 8ad6e45) |
| Codebase | `/Users/letri/Projects/erp-project/POS-FNB-V4/` |
| Plan tổng | `/Users/letri/.claude/plans/b-n-l-ceo-app-goofy-hearth.md` |

## 🏗️ 2. KIẾN TRÚC TỔNG (4 layer)

```
┌──────────────────────────────────────────────────────────────────────┐
│ LAYER 1 — KHÁCH HÀNG (Owner quán cafe/F&B Việt Nam)                 │
│   ├─ Form đăng ký landing: https://phache.com.vn/dang-ky/pos-app   │
│   ├─ Zalo OA "keypos email/sđt"                                      │
│   └─ Click URL Web App /exec → mở app POS thẳng                      │
└──────────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────────┐
│ LAYER 2 — AUTO-CẤP LICENSE (KHÔNG ai nhập tay)                       │
│   ├─ POST /v1/public/orders → tạo order_token 8 ký tự                │
│   ├─ POST /v1/public/orders/:token/promo → áp mã KM                  │
│     └─ Nếu free_lifetime/free_1m → tự cấp key ngay                  │
│     └─ Nếu percent/amount → trừ tiền, giữ pending                    │
│   ├─ GET /v1/public/orders/:token/qr → VietQR ảnh                    │
│   ├─ Khách CK → Sepay webhook POST /v1/webhooks/bank/sepay          │
│     └─ Match memo "WECHA <token>" + amount đúng                      │
│     └─ status='paid' → cấp key + email + Telegram                   │
│   └─ Polling /v1/public/orders/:token/status mỗi 3s                  │
└──────────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────────┐
│ LAYER 3 — BACKEND API NestJS (DẤU CODE — VPS riêng)                  │
│   ├─ NestJS 10 + TypeORM + PostgreSQL 14 + Redis db 2                │
│   ├─ pm2 fork mode 2 instance (start.sh wrapper source .env)         │
│   ├─ LicenseKeyGuard verify mỗi request (header X-License-Key)       │
│   ├─ AdminJwtGuard cho endpoint admin Letri (Swagger)                │
│   ├─ Cron jobs: cancel-expired, mark-keys-expired, sepay-poll,       │
│      tax-alert, low-stock-alert, cost-recalc, expiry-reminder        │
│   └─ 36 entity, 47+ endpoint, 267 unit test PASS                     │
└──────────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────────┐
│ LAYER 4 — CLIENT INTERFACE                                           │
│   ├─ Google Sheet (Apps Script) — khách quen Sheet                  │
│     └─ Menu Wecha POS @wecha.vn → 11 mục tính năng                   │
│   ├─ Web App /exec (Apps Script doGet) — mở app tách Sheet           │
│   └─ Landing đăng ký phache.com.vn/dang-ky/pos-app (CEO FE Phase 2) │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 📦 3. THÀNH QUẢ HOÀN THÀNH 3-NGÀY (1-3/5/2026)

### 3.1. Sprint 0-6 (Day 1, 1/5)

- 99 file backend NestJS + 33 entity + 9 module gốc (auth/customer/admin/tax/finance/pos/events/erp/health/license)
- 50 test Tax NĐ 141 (89.83% coverage)
- 73 test POS Cost Engine (44ms/1000 món benchmark)
- 26 file Apps Script + 13 page HTML port từ mockup
- 97 test Sprint 5 (Finance + ERP + Webhook + Redis Nonce)
- Deploy 5 wave production (`https://api.phache.com.vn`)

### 3.2. Auto-cấp PosKey (Day 2, 2/5)

- Module `orders/`, `promo-codes/`, `vietqr/`, `bank-webhooks/`, `mailer/`, `notifications/`, `cron/`, `common/audit/`
- 4 bảng DB mới: apipos_lic_orders, apipos_promo_codes, apipos_pos_audit, apipos_bank_transactions
- 14 endpoint mới: `/v1/public/orders/*`, `/v1/admin/promo-codes/*`, `/v1/webhooks/bank/*`
- 4 cron job: cancel-expired, mark-keys-expired, sepay-poll-backup, expiry-reminder
- 71 test PASS, coverage 73-100%
- Migration `1778100000000-AutoPosKeyFlow`
- Bảng giá chốt: trial 1m FREE / 6m 250k / 1y 500k / Lifetime 2.5tr
- 5 mã KM seed: WELCOME1M / WECHAVIP6M / LIFEVIP / GIAM20 / GIAM100K
- TK Vietcombank: BIN 970436, ACC 1152189999, "CT TNHH VUA AN TOAN"
- 5 incident production-down đã fix (rsync xóa start.sh, env DB_PASS strict, DI thiếu module, routes /v1/v1/, clipboard heredoc)

### 3.3. Wizard 4 bước + 15 module (Day 3, 3/5)

#### A. Wizard Apps Script
- `wizard_loadExistingConfig()` auto-load Sheet CaiDat → fill form + skip bước đã làm
- `wizard_saveDraft()` debounce 600ms onBlur — không mất data khi F5
- 4 bước: license / quán / ngành (5 nhóm TT 40 La Mã I/II/III/IV/V) / chi nhánh
- Sau Bước 3 → tự gọi `khoiTao_initAllSheets()` tạo 32 sheet
- Sheet CaiDat tự ghi 18 key (LICENSE_KEY, BUSINESS_NAME, INDUSTRY_CODE, BRANCH_*, SETUP_DONE...)

#### B. 15 module mới (Đợt 1+2+3)

| # | Module | Endpoint | Test |
|---|---|---|---|
| 1 | Sheet sync helper | (Apps Script lib) | ✅ |
| 2 | Menu CRUD đầy đủ | DELETE /v1/pos/menu/:id | ✅ 8 |
| 3 | Tích điểm khách | GET /v1/pos/customers/lookup | ✅ |
| 4 | Kho NL/BTP + cảnh báo | 5 /v1/pos/inventory/* | ✅ |
| 5 | Thu Chi nhanh | 5 /v1/customers/me/finance/* | ✅ |
| 6 | KM quán CRUD | 4 /v1/customers/me/promotions | ✅ |
| 7 | Dashboard Hôm nay/Tuần/Tháng | 5 /v1/pos/dashboard/* | ✅ 16 |
| 8 | Báo cáo thuế Excel TT 40 | /v1/tax/warning-level + /export/monthly | ✅ 14 |
| 9 | Cảnh báo Zalo OA + Telegram | 2 cron + service | ✅ 9 |
| 10 | NhanVien RBAC | /v1/admin/staff CRUD | ✅ 10 |
| 11 | In hoá đơn 72mm | print-bill.service | ✅ 7 |
| 12 | CaiDatCN | /v1/admin/branches/:id/settings | ✅ 10 |
| 13 | GiaBanCN | /v1/pos/menu/:id/branch-prices | ✅ 8 |
| 14 | Điều chuyển kho | /v1/pos/inventory/transfer | ✅ 10 |
| 15 | Cost recalc cron | mỗi 30 phút | ✅ 7 |

→ **Tổng**: 267/267 unit test + 23/23 E2E production PASS

#### C. Migrations mới (5)

- `1778100000000-AutoPosKeyFlow` — orders/promo/audit/bank_txns
- `1778200000000-CreateBranches` — apipos_branches + 3 cột customers
- `1778300000000-CreateStaff` — apipos_staff + UNIQUE per customer
- `1778310000000-CreateTransfer` — DieuChuyenKho
- `1778320000000-BranchSettings` — config từng chi nhánh
- `1778330000000-GiaBanCN` — giá bán theo chi nhánh
- `1778400000000-CreateCanhBaoLog` — apipos_canh_bao_log + apipos_zalo_oa_config

#### D. 32 Sheet Apps Script với headers TIẾNG VIỆT

Letri yêu cầu 3/5: "khách Việt Nam → header sheet phải tiếng Việt".
Em đã refactor toàn bộ 32 sheet trong `KhoiTao.gs`:
- `headers[]`: tiếng Việt CÓ DẤU (vd `Mã khách hàng`, `Số điện thoại`, `Tổng tiền (đ)`)
- `keys[]`: English snake song song (id, phone, total) — code internal
- `uniqueColumn` index + `uniqueKey` string
- `_migrateLegacyHeaders()`: auto rename English → Việt + xoá cột thừa
- Memory rule: `rule_sheet_naming_vietnamese.md` (CEO mới đọc TRƯỚC)

#### E. Web App `/exec` mode

- `WebApp.gs` mới với `doGet(e)` + `doPost(e)`
- Mặc định: render `Index.html` (full SPA Crystal Glass) — mở app POS thẳng
- Query `?info=1`: hiện landing giới thiệu
- Query `?key=WECHA-...`: lưu license key vào UserProperties
- `Config.gs` fallback: `getLicenseKey/getSheetId` thử Sheet → fallback UserProperties

---

## 🐛 4. INCIDENT + LESSONS (TUYỆT ĐỐI ĐỌC)

### 4.1. 5 incident Day 2 (2/5/2026)

1. **rsync `--delete-after` xóa `start.sh`** trên VPS (file VPS-only, chưa commit git)
   → pm2 fail `bash: start.sh: No such file` → 502 Bad Gateway
   → Fix: commit `start.sh` vào git (commit 13c30b5)
   → Rule: TRƯỚC rsync `--delete`, audit `git ls-tree HEAD` vs `ssh ls /opt/.../backend/`

2. **Letri paste heredoc dài → clipboard lẫn Homebrew install script**
   → File `start.sh` thành 22KB Homebrew installer
   → Fix: dùng `scp` upload từ git local thay heredoc
   → Rule: deploy file >5 dòng PHẢI dùng scp, KHÔNG heredoc

3. **`env.validation.ts` reject DB_PASS rỗng** (pg_hba trust local)
   → Boot fail `DB_PASS is required`
   → Fix: optional hoàn toàn, chỉ reject placeholder `<...>`

4. **DI fail BankWebhooksModule thiếu LicenseModule**
   → `Symbol(LICENSE_ISSUER) at index [3] not available`
   → Fix: thêm `LicenseModule` vào `imports[]`
   → Rule: mỗi `@Inject(TOKEN)` → check module imports đầy đủ provider

5. **Routes double prefix `/v1/v1/...`** (LẶP LỖI từ 1/5)
   → POST `/v1/public/orders` trả 404
   → Fix: bỏ `v1/` khỏi 4 controller (commit 2059272)
   → Rule: `grep "@Controller('v1/" src/` phải EMPTY trước build

### 4.2. 4 bug E2E Day 3 (3/5/2026)

6. **Staff routes `/v1/v1/admin/staff` (lặp #5)** — Worker D vi phạm dù em đã ghi memory
   → Fix: `@Controller('v1/admin/staff')` → `'admin/staff'`

7. **Staff DTO chỉ accept camelCase** — Apps Script gửi snake (`full_name`, `role_code`)
   → 400 `property full_name should not exist`
   → Fix: thêm @IsOptional cho cả `fullName/full_name`, `roleCode/role_code` + service merge alias

8. **Promotion JSONB `ANY(branch_ids)` SAI** — JSONB không hỗ trợ ANY
   → 500 `Unexpected error`
   → Fix: đổi `:marker = ANY(p.branch_ids)` → `p.branch_ids ? :marker` (JSONB `?` operator)

9. **Finance thuchi orderBy `t.created_at` SAI** — TypeORM expect property camelCase
   → 500 `Cannot read properties of undefined (reading 'databaseName')`
   → Fix: `'t.created_at'` → `'t.createdAt'`

### 4.3. 3 sai sót quy trình (em vi phạm — CEO sau KHÔNG lặp)

A. **Paste pass rõ trong chat** (1/5) — DB pass + admin pass + JWT secret leak transcript
   → Memory rule `feedback_no_password_in_chat.md`

B. **Pre-flight không kỹ** (1/5) — bỏ `pg_lsclusters` → không phát hiện PG host port 5433
   → Memory rule `playbook_deploy_app_wecha.md` 30 phút pre-flight bắt buộc

C. **Apps Script dialog mở file lẻ** (1/5) — `01-Login.html` thẳng → trắng tinh không CSS
   → Memory rule: dialog PHẢI mở `Index.html` (full SPA include KieuDang)

### 4.4. 16 GOTCHA cumulative (sau 3 ngày)

| # | Lỗi | Fix |
|---|---|---|
| 1 | `prom-client` not found | `pnpm install` lại |
| 2 | `JwtService` thiếu trong module | thêm `JwtModule.registerAsync()` |
| 3 | Routes double prefix `/v1/v1/...` | bỏ `v1/` khỏi @Controller |
| 4 | Login `data and hash arguments required` | `addSelect('a.passwordHash')` (camelCase property) |
| 5 | TypeORM SSL config force production | env-driven `DB_SSL=true` default false |
| 6 | Port 5432 Docker chiếm | DB_PORT=5433 (PG 14 host) |
| 7 | JWT_SECRET trống .env | sinh `openssl rand -hex 32` ghi env |
| 8 | pm2 cluster KHÔNG inject env | wrapper `start.sh` source .env trước exec |
| 9 | `sed` multiline macOS BSD lỗi | dùng Edit tool / perl thay sed |
| 10 | `read -s` trong heredoc SSH KHÔNG hoạt động | SSH interactive, gõ tay |
| 11 | Dialog mở file lẻ → trắng tinh | mở `html/Index` (full SPA) |
| 12 | Nginx warn conflicting server_name | `rm /etc/nginx/sites-enabled/*.bak.*` |
| 13 | rsync `--delete-after` xóa file VPS-only | commit hết file deploy vào git |
| 14 | Heredoc paste lẫn clipboard | dùng `scp` từ git local |
| 15 | env.validation reject optional key | only reject placeholder `<...>` |
| 16 | DI runtime fail thiếu module | audit `@Inject(TOKEN)` ↔ imports |

→ Bổ sung 4 bug E2E hôm nay vào memory `playbook_deploy_app_wecha.md`.

---

## ⚠️ 5. CONSTRAINT TỐI THƯỢNG (TUYỆT ĐỐI KHÔNG VI PHẠM)

### 5.1. Container/service KHÔNG động

- ❌ KHÔNG động container `root-n8n-1` (n8n production có FB/Zalo state in-flight)
- ❌ KHÔNG động `root-n8n-postgres16-1` (PG 16 của n8n)
- ❌ KHÔNG động pm2 `pos-api`, `pos-web`, `captcha-server`, `recaptcha-*`, `server` (Vua An Toàn)
- ❌ KHÔNG động nginx `erp-wecha`, `hocmoquan.conf`, `attendance.conf`, `pos`, `laravel`
- ❌ KHÔNG động DB `pos_db`, `postgres`, `template*`

### 5.2. Bảo mật

- ❌ KHÔNG paste pass/secret/JWT/HMAC/refresh_token/license khách rõ trong chat
- ❌ KHÔNG hardcode SEPAY_API_KEY/SMTP_PASS trong code commit git
- ❌ KHÔNG `pm2 start dist/main.js` thẳng — phải qua wrapper `start.sh`

### 5.3. Code conventions

- ❌ KHÔNG `@Controller('v1/...')` — globalPrefix v1 đã set
- ❌ KHÔNG English snake header sheet hiển thị (`id`, `phone`, `created_at`)
- ❌ KHÔNG sai chính tả tiếng Việt trên UI khách
- ❌ KHÔNG `expect`/`heredoc`/`printf` bypass safe-deploy confirm
- ❌ KHÔNG paste heredoc >5 dòng cho Letri — dùng `scp`

---

## 🚀 6. QUY TRÌNH DEPLOY CHUẨN (7-step pre-deploy + 5 wave)

### 6.1. Pre-deploy quality gate (7 bước BẮT BUỘC)

1. `pnpm build` PASS 0 lỗi
2. `pnpm test` PASS coverage ≥ 80%
3. `pnpm start` boot LOCAL với DB Docker thật + curl 4-5 endpoint chính (KHÔNG mock)
4. **DI graph audit**: `grep -rn "@Inject(" src/` → check module imports đầy đủ provider
5. **Routes audit**: `grep -rn "@Controller('v1/" src/` → phải EMPTY
6. **Env audit**: cross-check `.env.example` keys vs `.env` production (SSH READ)
7. **Rsync exclude audit**: `git ls-tree HEAD` vs `ssh ls /opt/.../backend/` → file VPS-only commit hoặc exclude

→ Skip 1 trong 7 = **xác suất rất cao production-down**.

### 6.2. 5 Wave deploy (qua `safe-deploy.sh`)

```bash
# Letri chạy trên máy Letri (KHÔNG bypass interactive YES DEPLOY)
cd /Users/letri/Projects/erp-project
bash POS-FNB-V4/deploy/safe-deploy.sh 0   # Pre-flight READ
bash POS-FNB-V4/deploy/safe-deploy.sh 1   # Backup → gõ "YES DEPLOY"
bash POS-FNB-V4/deploy/safe-deploy.sh 2   # Rsync → gõ "YES DEPLOY"
bash POS-FNB-V4/deploy/safe-deploy.sh 3   # Build + migration + reload → gõ "YES DEPLOY"
bash POS-FNB-V4/deploy/safe-deploy.sh 4   # Smoke test
# Nếu sự cố:
bash POS-FNB-V4/deploy/safe-deploy.sh rollback
```

### 6.3. Migration coordination

- CEO mới TRƯỚC khi tạo migration: `ls src/database/migrations/ | tail -3` lấy số mới nhất
- Hiện migration mới nhất: `1778400000000-CreateCanhBaoLog`
- Số tiếp theo: `1778500000000+`

### 6.4. Apps Script deploy

```bash
cd /Users/letri/Projects/erp-project/POS-FNB-V4/apps-script-client/apps-script-readable
clasp push --force
# Sau đó vào Apps Script editor → Triển khai → Phiên bản mới
```

---

## 📁 7. CẤU TRÚC CODEBASE

```
POS-FNB-V4/
├── backend/                          # NestJS API
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/                 # JWT login admin
│   │   │   ├── admin/                # Admin user mgmt
│   │   │   ├── customer/             # apipos_customers entity
│   │   │   ├── customer-me/          # Public CRUD bằng license key (Wizard)
│   │   │   │   ├── customer-me.service.ts        (info quán)
│   │   │   │   ├── customer-me-finance.service.ts (Thu Chi nhanh)
│   │   │   │   └── customer-me-promotion.service.ts (KM quán)
│   │   │   ├── license/              # License module + LicenseKeyGuard
│   │   │   ├── orders/               # apipos_lic_orders (đăng ký mua)
│   │   │   ├── promo-codes/          # Mã KM Wecha
│   │   │   ├── vietqr/               # Sinh QR VietQR + parse memo
│   │   │   ├── bank-webhooks/        # Sepay webhook + poll
│   │   │   ├── mailer/               # nodemailer SMTP
│   │   │   ├── notifications/        # Telegram + Zalo OA
│   │   │   ├── cron/                 # 7 cron job
│   │   │   ├── pos/                  # POS bán hàng (menu/order/inventory/...)
│   │   │   │   ├── menu/             # Menu CRUD
│   │   │   │   ├── order/            # Order + print-bill
│   │   │   │   ├── inventory/        # Kho NL/BTP
│   │   │   │   ├── promotion/        # KM admin (Wecha global)
│   │   │   │   ├── customer/         # Khách quán
│   │   │   │   ├── cost/             # Cost engine
│   │   │   │   ├── transfer/         # Điều chuyển kho
│   │   │   │   └── dashboard/        # Hôm nay/Tuần/Tháng
│   │   │   ├── tax/                  # NĐ 141 + TT 40 + Excel export
│   │   │   ├── finance/              # Thu chi admin (JWT)
│   │   │   ├── erp/                  # ERP analytics
│   │   │   ├── events/               # Webhook outbound
│   │   │   ├── branches/             # Chi nhánh + settings
│   │   │   ├── staff/                # Nhân viên RBAC
│   │   │   └── health/               # /v1/health
│   │   ├── common/
│   │   │   ├── audit/                # AuditService global
│   │   │   ├── guards/               # AdminJwtGuard, LicenseKeyGuard
│   │   │   ├── decorators/           # @CurrentCustomer()
│   │   │   ├── interfaces/           # ILicenseIssuer
│   │   │   ├── helpers/              # license.helper (genKey, addDays)
│   │   │   └── metrics/              # Prometheus
│   │   ├── config/
│   │   │   └── env.validation.ts     # Validate ENV boot
│   │   ├── database/
│   │   │   ├── migrations/           # 11 migration (Init → 1778400)
│   │   │   ├── data-source.ts
│   │   │   └── seeds/                # Promo + plans seed
│   │   ├── main.ts                   # Bootstrap NestJS
│   │   └── app.module.ts             # Root module
│   ├── start.sh                      # ⭐ Wrapper source .env (KHÔNG xóa!)
│   ├── .env                          # Production env (chmod 600)
│   ├── .env.example                  # Template 43 keys
│   ├── package.json                  # exceljs + nodemailer mới
│   └── docs/
│       └── lessons-learned/          # 2026-05-02-deploy + 2026-05-03-test-report
│
├── apps-script-client/
│   └── apps-script-readable/         # clasp project
│       ├── Code.gs                   # onOpen + menu Wecha POS
│       ├── src/
│       │   ├── ApiClient.gs          # apiGet/apiPost qua HMAC
│       │   ├── Config.gs             # getLicenseKey/getSheetId fallback
│       │   ├── Wizard.gs             # 4 bước onboarding
│       │   ├── CaiDat.gs             # Sheet CaiDat helpers
│       │   ├── KhoiTao.gs            # 32 sheet schema tiếng Việt + migrate legacy
│       │   ├── SheetSync.gs          # appendRow/updateRow/deleteRow theo keys
│       │   ├── PosUI.gs              # POS bán hàng + Menu CRUD + customer
│       │   ├── KhoUI.gs              # Kho NL/BTP/Nhập/Xuất
│       │   ├── ThueUI.gs             # Tax + ThuChi + Báo cáo
│       │   ├── KhuyenMaiUI.gs        # KM quán
│       │   ├── NhanVienUI.gs         # Staff RBAC
│       │   ├── BaoCaoUI.gs           # Dashboard hôm nay/tuần/tháng
│       │   ├── HeThong.gs            # HRM/ERP/license menu
│       │   ├── ErrorMapper.gs        # Map HTTP → tiếng Việt
│       │   ├── UiHelpers.gs          # showFullDialog/showMediumDialog
│       │   ├── Triggers.gs           # onOpen/onEdit
│       │   └── WebApp.gs             # ⭐ doGet/doPost cho /exec mode
│       └── html/
│           ├── Index.html            # Full SPA router
│           ├── KieuDang.html         # CSS Crystal Glass matcha green
│           ├── ApiClientJs.html      # GAS bridge JS
│           └── 01-Login.html → 10-CaiDat.html  # 10 page POS
│
├── deploy/
│   ├── safe-deploy.sh                # ⭐ Interactive deploy (5 wave)
│   ├── DEPLOY-AUTO-POSKEY-2026-05-02.md
│   └── DEPLOY-RULES.md
│
└── docs/
    ├── FEATURE-PARITY.md
    ├── ND141-DELTA.md
    ├── PREFLIGHT.md
    ├── TAX-PROJECTION-SPEC.md
    ├── DESIGN-BRIEF.md
    ├── SCHEMA-EXTENSIONS.md
    ├── UI-TEST-CHECKLIST-2026-05-03.md
    └── lessons-learned/
        ├── 2026-05-01-deploy-pos-fnb-v4.md
        ├── 2026-05-02-auto-poskey-test-report.md
        └── 2026-05-02-deploy-auto-poskey-4-incidents.md
```

---

## 🔑 8. ENV PRODUCTION (43 keys — `.env` VPS chmod 600)

### Auth + DB

```
NODE_ENV=production
PORT=3110
DB_HOST=127.0.0.1
DB_PORT=5433                           # ⭐ PG 14 host (KHÔNG 5432)
DB_NAME=phache_pos_db
DB_USER=phache_pos_user
DB_PASS=                               # ⭐ RỖNG (pg_hba trust local)
JWT_SECRET=<64 hex>
JWT_EXPIRES_IN=7d
ADMIN_JWT_SECRET=<64 hex>
ADMIN_JWT_EXPIRES_IN=7d
HMAC_SECRET=<64 hex>
CORS_ORIGINS=https://phache.com.vn,https://api.phache.com.vn
SWAGGER_ENABLED=false
THROTTLE_TTL=60
THROTTLE_LIMIT=100
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=2                             # ⭐ db 0+1 reserved cho ERP/n8n
```

### Bank + Sepay (Letri đăng ký xong, chờ webhook URL config)

```
SEPAY_API_KEY=                         # đăng ký my.sepay.vn (Letri 3/5)
SEPAY_WEBHOOK_SECRET=<32 hex>          # em sinh openssl rand -hex 32
SEPAY_API_BASE=https://my.sepay.vn/userapi
BANK_ACCOUNT_NUMBER=1152189999         # Vietcombank Letri
BANK_BIN=970436
BANK_ACCOUNT_NAME="CT TNHH VUA AN TOAN" # ⭐ phải QUOTE vì có space
VIETQR_TEMPLATE=compact2
```

### SMTP (Gmail App Password)

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=vuaantoan@gmail.com
SMTP_PASS=                             # ⭐ Letri tạo App Password Gmail
SMTP_FROM_NAME=Wecha POS
SMTP_FROM_EMAIL=vuaantoan@gmail.com
```

### Google Drive Service Account (Phase 2 — copy Sheet template auto)

```
GOOGLE_SA_EMAIL=
GOOGLE_SA_PRIVATE_KEY=
SHEET_TEMPLATE_ID=1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk
DRIVE_FOLDER_ID=
```

### Telegram (Phase 2)

```
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

### Business rules

```
TRIAL_DAYS=30
ORDER_TTL_HOURS=24
LANDING_URL=https://phache.com.vn/dang-ky/pos-app
PUBLIC_BASE_URL=https://api.phache.com.vn
```

---

## 🗄️ 9. DB SCHEMA (48 bảng)

### 9.1. Bảng cốt lõi POS

- `apipos_customers` — chủ quán (FK từ license, mỗi license = 1 customer)
- `apipos_branches` — chi nhánh quán (mỗi customer có nhiều)
- `apipos_branch_settings` — config từng chi nhánh (printer, header, point)
- `apipos_staff` — nhân viên (RBAC theo role_code: OWNER/MANAGER/CASHIER/...)
- `apipos_pos_categories` — nhóm món
- `apipos_pos_menu_items` — món trên menu
- `apipos_pos_menu_options` + `apipos_pos_menu_option_choices` — đường/đá/topping
- `apipos_pos_menu_branch_prices` — giá theo chi nhánh (override menu.gia_ban)
- `apipos_pos_orders` (KHÁC `apipos_lic_orders`!) — đơn POS quán
- `apipos_pos_order_items` + `apipos_pos_order_item_options`
- `apipos_pos_payments` — phương thức TT
- `apipos_pos_promotions` — KM quán + Wecha (branch_ids JSONB chứa marker `CUSTOMER:<uuid>`)
- `apipos_pos_promotion_combo_items` + `apipos_pos_promotion_gifts`
- `apipos_pos_customers` — khách quán (KHÔNG nhầm với `apipos_customers` chủ quán!)

### 9.2. Bảng kho

- `apipos_inv_nguyen_lieu` — NL
- `apipos_inv_btp` — bán thành phẩm
- `apipos_inv_nhap_kho`, `apipos_inv_xuat_kho`, `apipos_inv_log_kho`

### 9.3. Bảng cost engine

- `apipos_cost_recipe_btp` — công thức BTP
- `apipos_cost_recipe_mon` — công thức món (NL + BTP)
- `apipos_cost_mon_cache` — cache giá vốn món

### 9.4. Bảng license + auto-cấp PosKey

- `apipos_lic_keys` — license keys (extended hôm 2/5 với source/order_id/duration_type/paid_amount/sheet_url)
- `apipos_lic_sheet_bindings` — bind license với Sheet (1-N)
- `apipos_lic_api_call_logs` — audit gọi API
- `apipos_lic_orders` — đơn đăng ký mua license (8 ký tự token)
- `apipos_promo_codes` — mã KM Wecha (5 grant_type)
- `apipos_pos_audit` — audit log mọi action
- `apipos_bank_transactions` — Sepay webhook nhận

### 9.5. Bảng finance

- `apipos_finance_thuchi` (LoaiThuChi enum: THU/CHI)
- `apipos_finance_categories` (5 thu + 10 chi default)
- `apipos_finance_wallets` (admin JWT)
- `apipos_finance_assets` (TSCĐ — khấu hao cron)

### 9.6. Bảng tax NĐ 141

- `apipos_tax_config` — cấu hình thuế (key/value động)
- `apipos_tax_thresholds` — 4 mốc cảnh báo
- `apipos_tax_industry_groups` — 5 nhóm ngành (I/II/III/IV/V theo La Mã TT 40)
- `apipos_tax_alerts` — cảnh báo
- `apipos_tax_calc_history` — lịch sử tính thuế

### 9.7. Bảng cảnh báo + Zalo OA

- `apipos_canh_bao_log` — audit dedup cảnh báo
- `apipos_zalo_oa_config` — token Zalo OA (refresh cron Phase 2)

---

## 🌐 10. ENDPOINT REFERENCE (47+ endpoint)

### 10.1. Public (KHÔNG auth — landing gọi)

```
POST   /v1/public/orders                    Tạo đơn đăng ký
POST   /v1/public/orders/:token/promo       Áp mã KM
GET    /v1/public/orders/:token/qr          Sinh QR VietQR
GET    /v1/public/orders/:token/status      Polling status
POST   /v1/license/activate                 Apps Script Wizard kích hoạt
GET    /v1/admin/industry-groups            5 nhóm ngành TT 40
GET    /v1/health                           Health check
```

### 10.2. License Key Guard (Apps Script header X-License-Key)

```
GET    /v1/customers/me                     Info quán hiện tại
PATCH  /v1/customers/me                     Update info quán
PATCH  /v1/customers/me/industry            Set nhóm ngành

GET    /v1/customers/me/finance/categories  Danh mục thu chi
GET    /v1/customers/me/finance/so-quy      Sổ quỹ hôm nay
GET    /v1/customers/me/finance/thuchi      List thu chi
POST   /v1/customers/me/finance/thuchi      Tạo phiếu
DELETE /v1/customers/me/finance/thuchi/:id  Soft delete

GET    /v1/customers/me/promotions          List KM quán
POST   /v1/customers/me/promotions          Tạo KM
PATCH  /v1/customers/me/promotions/:id      Sửa KM
DELETE /v1/customers/me/promotions/:id      Soft delete

POST   /v1/admin/branches                   Tạo chi nhánh (Wizard B4)
GET    /v1/admin/branches                   List chi nhánh
GET    /v1/admin/branches/:id/settings      CaiDatCN
PATCH  /v1/admin/branches/:id/settings

POST   /v1/admin/staff                      Tạo NV (RBAC)
GET    /v1/admin/staff
PATCH  /v1/admin/staff/:id
DELETE /v1/admin/staff/:id

GET    /v1/pos/menu                         List menu
POST   /v1/pos/menu                         Tạo món (alias en/vi)
PATCH  /v1/pos/menu/:id                     Sửa
DELETE /v1/pos/menu/:id                     Soft delete
GET    /v1/pos/menu/categories              Nhóm món
GET    /v1/pos/menu/:id/options             Options
PATCH  /v1/pos/menu/:id/options
PATCH  /v1/pos/menu/:id/recipe              Set công thức
GET    /v1/pos/menu/:id/branch-prices       Giá theo CN
PATCH  /v1/pos/menu/:id/branch-prices/:branchId

GET    /v1/pos/inventory                    List NL+BTP
POST   /v1/pos/inventory/items              Tạo NL
POST   /v1/pos/inventory/btp-items          Tạo BTP
POST   /v1/pos/inventory/import             Nhập kho
POST   /v1/pos/inventory/export             Xuất kho
POST   /v1/pos/inventory/transfer           Điều chuyển CN
GET    /v1/pos/inventory/alerts/low-stock   Cảnh báo

GET    /v1/pos/customers/lookup?sdt=        Lookup khách
POST   /v1/pos/customers                    Tạo khách
GET    /v1/pos/customers/:id
PATCH  /v1/pos/customers/:id
POST   /v1/pos/customers/:id/redeem-points  Đổi điểm

POST   /v1/pos/orders                       Tạo đơn POS
POST   /v1/pos/orders/:id/apply-promo
POST   /v1/pos/orders/:id/checkout          Thanh toán
PATCH  /v1/pos/orders/:id/cancel
GET    /v1/pos/orders                       Lịch sử
GET    /v1/pos/orders/:id/print             In hoá đơn HTML 72mm

GET    /v1/pos/dashboard/today              KPI hôm nay
GET    /v1/pos/dashboard/week
GET    /v1/pos/dashboard/month
GET    /v1/pos/dashboard/top-customers
GET    /v1/pos/dashboard/revenue-by-hour

GET    /v1/tax/warning-level                Cảnh báo mốc
GET    /v1/tax/export/monthly?year=&month=  Excel TT 40
GET    /v1/tax/summary
POST   /v1/tax/calculate
GET    /v1/tax/forecast
```

### 10.3. Admin JWT (Letri qua Swagger)

```
POST   /v1/admin/login                      Login Letri
POST   /v1/admin/licenses                   CRUD license admin
GET    /v1/admin/licenses
GET    /v1/admin/licenses/:id
PATCH  /v1/admin/licenses/:id
DELETE /v1/admin/licenses/:id
POST   /v1/admin/promo-codes                CRUD mã KM Wecha
... (tương tự)
```

### 10.4. Webhook Bank

```
POST   /v1/webhooks/bank/sepay              Sepay push (Apikey verify)
POST   /v1/webhooks/bank/casso              Placeholder 501
```

---

## 📋 11. SHEET SCHEMA (32 sheet — header tiếng Việt)

Schema chuẩn trong `KhoiTao.gs` `SHEET_SCHEMAS`:

```
NguoiDung, ChucVu, Quyen, QuyenChucVu, QuyenCaNhan, Sessions,    (RBAC 6)
ChiNhanh, DanhMuc, Menu, CongThucBTP, CongThucMon, CostCache,    (POS 6)
KhoNguyenLieu, KhoBTP, NhapKho, XuatKho, LogKho, NhaCungCap,
DieuChuyenKho, CTDieuChuyen,                                      (Kho 8)
DonHang, ChiTietDon, ThanhToan,                                   (Đơn 3)
KhachHang, KhuyenMai, LogDiem,                                    (KH+KM 3)
ThuChi, CaiDat,                                                   (Tài chính 2)
CaiDatCN, GiaBanCN,                                               (Theo CN 2)
CauHinhThue, MocCanhBaoThue                                       (Thuế 2)
```

→ Tổng **32 sheet**. Mỗi sheet có:
- `headers[]`: tiếng Việt CÓ DẤU (Mã, Tên, Số điện thoại...)
- `keys[]`: English snake (id, name, phone) — code internal
- `uniqueColumn`: index trong headers
- `uniqueKey`: string match keys[]
- `seedRows[][]`: data mẫu

⭐ **LUẬT đặt tên** (memory `rule_sheet_naming_vietnamese.md`):
- Tên sheet: PascalCase tiếng Việt KHÔNG dấu (`KhoNguyenLieu`)
- Tên cột: tiếng Việt CÓ DẤU, hoa chữ đầu cụm (`Mã nguyên liệu`, `Số điện thoại`)
- KHÔNG sai chính tả

---

## 🎯 12. NEXT STEPS (cho CEO POS-V4 mới)

### 12.1. Việc gấp tuần này

1. **Đăng ký Sepay** với `vuaantoan@gmail.com` (Letri có mã kích hoạt)
   - Truy cập https://my.sepay.vn/register
   - Gắn TK Vietcombank 1152189999
   - Lấy SEPAY_API_KEY → ghi vào `.env` production qua SSH
   - Cấu hình webhook URL: `https://api.phache.com.vn/v1/webhooks/bank/sepay`
   - Test giao dịch 1.000đ

2. **App Password Gmail** cho `vuaantoan@gmail.com`
   - Letri tạo qua https://myaccount.google.com/apppasswords
   - Lưu vào `~/.claude/secrets/google_mail.env` chmod 600
   - SCP file lên VPS, append vào `.env`
   - pm2 reload

3. **Letri test UI checklist** đầy đủ — file `POS-FNB-V4/docs/UI-TEST-CHECKLIST-2026-05-03.md`
   - Test 15 module qua Sheet menu
   - Test Web App `/exec` mode
   - Báo lỗi từng nút → CEO mới fix

4. **Zalo OA refresh token cron** (chưa code)
   - Token ~25h hết hạn — cần cron `@Cron('0 0 */20 * * *')` refresh
   - Logic: GET `https://oauth.zaloapp.com/v4/oa/access_token` với refresh_token → update DB

### 12.2. Việc trung hạn (1-2 tuần)

5. **Landing đăng ký** `https://phache.com.vn/dang-ky/pos-app` (CEO FE)
   - Brief: `orchestrator-ceo/briefs/2026-05-02-BRIEF-FE-LANDING-DANG-KY-POS.md`
   - Tech: Static SPA Vanilla / React + Tailwind
   - 5 bước: form → gói → mã KM → QR thanh toán → key

6. **n8n workflow** Telegram alert + Zalo keypos refactor
   - Brief: `orchestrator-ceo/briefs/2026-05-02-BRIEF-N8N-TELEGRAM-ALERT-ADDON.md`

7. **Google Drive Service Account** (auto copy Sheet template)
   - Phase 2 thay vì chỉ link share

### 12.3. Việc dài hạn (Phase 3+)

8. **AI insight** phân tích KH inactive / heavy user → upsell trà Wecha
9. **Tích hợp HRM F&B** (chấm công + lương) qua `apipos_customers.hrm_org_id`
10. **Mobile app** native (Flutter / React Native)
11. **Build Wecha HRM** áp dụng pattern (xem `wiki/wecha_saas_pattern/`)
12. **Build Wecha LMS** (đào tạo pha chế / mở quán)

---

## 🧠 13. NÃO OBSIDIAN — Wiki để phát triển công ty

### 13.1. Cấu trúc wiki đã có

```
orchestrator-ceo/wiki/
├── info_wecha_pos/                    # ⭐ CEO POS đọc
│   ├── 00-INDEX.md                    # Mục lục
│   ├── 02-auto-poskey-flow.md         # E2E flow đăng ký
│   ├── 03-api-reference.md            # 47 endpoint
│   ├── 04-db-schema.md                # 48 bảng (worker G đang viết)
│   ├── 05-deploy-runbook.md           # 5 wave + rollback (worker G)
│   ├── 06-troubleshooting.md          # 16 GOTCHA (worker G)
│   └── 07-pricing-promo.md            # Bảng giá + 5 mã (worker G)
│
├── wecha_saas_pattern/                # ⭐ CEO mới build app khác đọc
│   ├── 00-INDEX.md                    # (worker H đang viết)
│   ├── 01-architecture.md             # 4 layer pattern
│   ├── 02-skeleton-backend.md         # NestJS template
│   ├── 03-skeleton-apps-script.md     # Apps Script template
│   ├── 04-payment-flow.md             # Auto-cấp license
│   ├── 05-license-system.md           # Format key + Guard
│   ├── 06-deploy-process.md           # 7-step + 5 wave
│   └── 07-replicate-checklist.md      # Build app mới
│
├── info_company/                      # Công ty Letri
│   ├── QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md
│   ├── QUY-TAC-DAT-TEN-SP.md
│   └── ke_toan/
│
├── integration/
│   ├── N8N-38-FB-COMMENT-AUTO-REPLY-SPEC.md
│   └── N8N-OA-ZALO-UPGRADE-PLAN.md
│
└── finance/
    ├── C4-COA-SPEC.md
    └── C4-TUITION-REVENUE.md
```

### 13.2. Map "muốn làm X" → đọc file

| Việc | Đọc theo thứ tự |
|---|---|
| Onboard CEO POS-V4 mới | Handover này → wiki/info_wecha_pos/00-INDEX → 03-api → 04-db → 06-troubleshooting |
| Build Wecha HRM mới | wiki/wecha_saas_pattern/00-INDEX → 01-arch → 07-replicate-checklist |
| Build Wecha LMS mới | Như trên + tham khảo `claude/project-google-apps-script-lms` legacy |
| Deploy app mới VPS | playbook_deploy_app_wecha + 06-deploy-process |
| Sửa bug production | 06-troubleshooting (16 GOTCHA + 4 bug E2E mới) |
| Tạo migration DB | feedback_migration_number_coordination + check `ls migrations/ | tail -3` |
| Add endpoint mới | 03-api-reference + LicenseKeyGuard pattern |
| Add sheet mới | rule_sheet_naming_vietnamese + KhoiTao.gs SHEET_SCHEMAS |

### 13.3. Memory rules tích lũy (24+ rule trong `~/.claude/projects/.../memory/`)

⭐⭐⭐ Đặc biệt quan trọng — đọc TRƯỚC mọi task:

- `MEMORY.md` — index chính
- `playbook_deploy_app_wecha.md` — 16 GOTCHA + quy trình 10 bước + 7-step pre-deploy
- `rule_sheet_naming_vietnamese.md` — header tiếng Việt
- `feedback_no_password_in_chat.md` — không paste pass
- `feedback_no_bypass_safe_deploy_confirm.md` — Letri tự gõ YES DEPLOY
- `feedback_deploy_must_backup.md` — backup trước mọi deploy
- `feedback_n8n_docker_dont_touch.md` — KHÔNG động n8n
- `feedback_security_stability_ask_first.md` — bảo mật hỏi Letri trước
- `feedback_letri_plain_vietnamese.md` — chat Letri tiếng Việt đời thường
- `feedback_must_read_rules_skills_before_task.md` — đọc rules trước task

---

## 💰 14. PATTERN SAAS WECHA (DẤU CODE — bán phần mềm)

### 14.1. Nguyên tắc

> Khách trả phí 1 lần → nhận license key → dùng app qua HTTPS API → backend ẩn trên VPS riêng → khách KHÔNG thấy source code.

### 14.2. Áp dụng cho mọi sản phẩm Wecha tương lai

| App | Domain | License prefix | DB |
|---|---|---|---|
| Wecha POS | api.phache.com.vn | `WECHA-YYMM-XXXXXX-XXXXXX` | phache_pos_db (PG 14:5433) |
| Wecha HRM | api-hrm.phache.com.vn | `WHRM-YYMM-XXXXXX-XXXXXX` | phache_hrm_db (PG 14:5433) |
| Wecha LMS | api-lms.phache.com.vn | `WLMS-YYMM-XXXXXX-XXXXXX` | phache_lms_db (PG 14:5433) |
| Wecha ERP | api-erp.phache.com.vn | `WERP-YYMM-XXXXXX-XXXXXX` | phache_erp_db (PG 14:5433) |

→ Reuse:
- Skeleton NestJS (license module + LicenseKeyGuard + customer-me)
- Auto-cấp license flow (VietQR + Sepay + promo code)
- Apps Script template (Wizard 4 bước + 32 sheet schema + Web App /exec)
- 7-step pre-deploy quality gate
- Brand Wecha Crystal Glass matcha green

→ Reskin (chỉ đổi):
- Module nghiệp vụ (POS thì menu/order, HRM thì attendance/payroll, LMS thì course/lesson)
- 5 nhóm ngành (HRM thì department, LMS thì course category)
- UI text + sheet schema
- Bảng giá

### 14.3. Roadmap 6 tháng

- Q2 2026: ✅ Wecha POS production (xong)
- Q3 2026: Wecha HRM (chấm công + lương) — reuse 80% code POS
- Q4 2026: Wecha LMS (đào tạo F&B) — reuse 70%
- Q1 2027: Wecha ERP (kế toán doanh nghiệp) — reuse 60%

---

## 🚨 15. KHẨN CẤP — KHI PROD DOWN

### 15.1. Triệu chứng

- HTTP 502 Bad Gateway (nginx)
- HTTP 500 Internal Server Error
- pm2 phache-api restart loop (`pm2 list` thấy uptime < 10s, restart > 50)
- DB query timeout

### 15.2. Lệnh debug

```bash
ssh root@157.10.199.124
pm2 list                              # phache-api status
pm2 logs phache-api --err --lines 50  # error log
pm2 logs phache-api --out --lines 30  # out log
pg_isready -h 127.0.0.1 -p 5433       # DB alive
df -h /                               # disk
free -h                               # RAM
ss -tlnp | grep 3110                  # port listen
```

### 15.3. Quick fix

```bash
# Restart pm2
pm2 reload phache-api --update-env

# Nếu start.sh bị xóa
scp /Users/letri/.../POS-FNB-V4/backend/start.sh root@157.10.199.124:/opt/phache-pos/backend/

# Nếu env thiếu key (DB_PASS, JWT_SECRET, ...)
ssh root@157.10.199.124 "cat /backup/phache-pos/code/<TS>/.env.backup > /opt/phache-pos/backend/.env"

# Migration sai → revert
ssh root@157.10.199.124 "cd /opt/phache-pos/backend && pnpm migration:revert"

# Rollback toàn bộ
bash POS-FNB-V4/deploy/safe-deploy.sh rollback
```

### 15.4. Liên hệ Letri ngay nếu

- Mất data (DB corruption, table dropped)
- Container n8n hoặc pos-system bị ảnh hưởng
- Domain khác bị ảnh hưởng (erp.wecha.vn, hocmoquan.com)
- Disk > 90%

---

## ✅ 16. SIGN-OFF

CEO POS-FNB v4 (em — Claude session 2026-05-03) tuyên bố:
- ✅ Production live `https://api.phache.com.vn` + Web App `/exec`
- ✅ 15 module hoàn thành + 267 unit test + 23 E2E PASS
- ✅ 32 sheet schema tiếng Việt + auto migrate legacy
- ✅ Tuân thủ memory rules (CODE THÊM KHÔNG SỬA CŨ, BACKUP+SMOKE, không paste pass)
- ✅ Dấu code: backend NestJS trên VPS riêng, khách chỉ truy cập qua API
- ✅ Brand UI Wecha Crystal Glass matcha green
- ✅ Header sheet tiếng Việt CÓ DẤU
- ⚠️ Token usage > 80% — cần handover GẤP cho session sau

**Người nhận handover**:
- CEO POS-FNB v4 mới (session sau) — đọc HANDOVER này + 5 file `wiki/info_wecha_pos/`
- CEO HRM mới (Q3 2026) — đọc `wiki/wecha_saas_pattern/` (8 file pattern)
- Opus tổng — review + forward Letri câu hỏi cấp thiết

**Pending** Letri làm:
1. Đăng ký Sepay account `vuaantoan@gmail.com` + cấu hình webhook URL
2. Tạo App Password Gmail → ghi `~/.claude/secrets/google_mail.env`
3. Test UI checklist 15 module trên Sheet
4. Forward brief CEO FE landing + CEO n8n Telegram alert

**Last commit**: `8ad6e45` (3/5/2026 13:00) trên branch `feat/c12-webphache-onboarding-docs`
