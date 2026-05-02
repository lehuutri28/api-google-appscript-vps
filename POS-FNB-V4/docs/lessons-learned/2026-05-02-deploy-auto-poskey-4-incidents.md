# Lessons Learned — Deploy Auto-PosKey 2026-05-02 (4 incident liên tiếp)

**Session**: CEO POS-FNB v4 deploy auto-cấp PosKey AI 100%
**Outcome**: Production live https://api.phache.com.vn — 5 endpoint mới chạy đúng, 5 mã KM seed
**Token usage**: ~50% session
**Lỗi gặp**: 4 incident production-down trong 30 phút deploy

---

## 🐛 4 INCIDENT NGHIÊM TRỌNG

### Incident 1: rsync `--delete-after` xóa `start.sh` trên VPS

**Triệu chứng**:
```
bash: /opt/phache-pos/backend/start.sh: No such file or directory
```
pm2 phache-api id 22 + 23 đều ERRORED, restart loop, **HTTP 502 Bad Gateway**.

**Nguyên nhân**: `start.sh` được tạo trên VPS từ deploy 1/5 (memory rule lỗi #8 — pm2 cluster không inject env, cần wrapper source .env). File này **CHƯA commit git**. rsync `--delete-after` từ máy em (không có file) → xóa file khỏi VPS.

**Fix**: scp file từ git local lên VPS + commit `start.sh` vào git để lần sau rsync giữ nguyên (commit `13c30b5`).

**Phòng ngừa**:
- ✅ Commit MỌI file deploy vào git: `start.sh`, `ecosystem.config.js`, `pm2.json`
- ✅ rsync exclude patterns phải bao gồm files chỉ tồn tại VPS-only (rare nhưng phải document)
- ✅ Memory rule mới: "TRƯỚC rsync `--delete`, audit file VPS-only và commit hết"

---

### Incident 2: Letri paste lệnh `start.sh` lẫn clipboard Homebrew install

**Triệu chứng**: File `start.sh` trên VPS chứa **22KB script install Homebrew** thay vì 14 dòng wrapper. pm2 chạy script này 20 lần — có thể đã cài 1 phần Homebrew vào `/home/linuxbrew/.linuxbrew`.

**Nguyên nhân**: Em đưa lệnh có heredoc multi-line cho Letri paste. Letri Cmd+V nhưng clipboard có lẫn nội dung Homebrew install script (Letri vô tình copy trước đó).

**Fix**: dùng `scp` upload file từ git local thay vì heredoc paste.

**Phòng ngừa**:
- ❌ KHÔNG đưa heredoc >5 dòng cho Letri paste vào terminal
- ✅ File quan trọng → ghi vào git → `scp` từ local lên VPS
- ✅ Test chống supply chain: lúc nào cũng `head` + `wc -l` verify content trước khi chmod +x
- Memory rule mới: "deploy file >5 dòng PHẢI dùng scp, KHÔNG heredoc paste qua clipboard"

---

### Incident 3: `env.validation.ts` reject `DB_PASS` rỗng/undefined

**Triệu chứng**:
```
[ConfigValidation] Missing required env vars:
  DB_PASS is required and must not be a placeholder
```
Boot fail trước khi NestJS init module.

**Nguyên nhân**: Worker Batch 4 viết `validateEnv()` đặt `DB_PASS` vào REQUIRED list (cùng JWT_SECRET, ADMIN_JWT_SECRET...). Nhưng `.env` production **KHÔNG có dòng DB_PASS** vì `pg_hba.conf` đã sửa `local trust` cho `phache_pos_user` (memory rule deploy 1/5) — không cần password localhost.

**Fix**: bỏ DB_PASS khỏi REQUIRED. Chỉ reject nếu là placeholder `<...>`. Undefined/empty/valid đều OK (commit `f7f3ef0` + `ec64f90`).

**Phòng ngừa**:
- ✅ Validation env phải REVIEW environment thực tế trên production trước khi force required
- ✅ DB_PASS optional vì pg_hba trust có thể đang hoạt động
- ✅ Brief worker phải highlight constraint env production của VPS

---

### Incident 4: DI fail — `BankWebhooksModule` thiếu import `LicenseModule`

**Triệu chứng**:
```
Nest can't resolve dependencies of the SepayService (..., ?, ...).
Symbol(LICENSE_ISSUER) at index [3] is not available in BankWebhooksModule
```

**Nguyên nhân**: Worker Batch 3 viết `SepayService.@Inject(LICENSE_ISSUER)` nhưng `BankWebhooksModule` không import `LicenseModule` (provide token này). Test 71/71 pass dùng MOCK → không catch được DI graph runtime.

**Fix**: thêm `LicenseModule` vào `imports[]` của `BankWebhooksModule` (commit `53da386`).

**Phòng ngừa**:
- ✅ Brief worker phải vẽ DI dependency graph rõ: module nào provide token X → các module khác inject phải import
- ✅ Test E2E (boot full app với DB) là BẮT BUỘC trước deploy, không chỉ unit test mock
- ✅ CI/CD pre-deploy: chạy `node dist/main.js` headless với mock DB, verify boot success không throw

---

### Incident 5: Routes double prefix `/v1/v1/public/orders`

**Triệu chứng**: POST `/v1/public/orders` trả 404. NestJS log show:
```
Mapped {/v1/v1/public/orders, POST} route
```

**Nguyên nhân**: `app.setGlobalPrefix('v1')` ở `main.ts` + worker Batch 2/3 viết `@Controller('v1/public/orders')` → prefix double thành `/v1/v1/...`. **CHÍNH XÁC bug #3 từ memory deploy 1/5/2026** — em đã ghi memory mà worker mới vẫn lặp!

**Fix**: bỏ `v1/` khỏi 4 controller (commit `2059272`):
- `orders.public`: `v1/public/orders` → `public/orders`
- `orders.admin`: `v1/admin/orders` → `admin/orders`
- `promo-codes.admin`: `v1/admin/promo-codes` → `admin/promo-codes`
- `bank-webhooks`: `v1/webhooks/bank` → `webhooks/bank`

**Phòng ngừa**:
- ✅ Brief worker BẮT BUỘC paragraph: "GLOBAL prefix `v1` đã có ở main.ts, controller chỉ viết tên path không kèm `v1/`"
- ✅ Linter rule custom `no-v1-prefix-controller` (TODO Sprint sau)
- ✅ Test E2E gọi route đầy đủ qua HTTP — sẽ catch ngay double prefix

---

## 📊 ROOT CAUSE PHÂN TÍCH

Tất cả 5 incident có **1 nguyên nhân gốc chung**: **CEO POS-V4 (em) KHÔNG chạy E2E test thật** (boot full app với DB local) trước khi báo Letri deploy. Test 71/71 dùng mock — không catch:
- DI graph runtime (Incident 4)
- Routes mapping (Incident 5)
- Validation env conflict với production env (Incident 3)
- Files VPS-only sẽ bị rsync xóa (Incident 1)

## 🛡️ QUY TRÌNH MỚI — TRƯỚC MỖI DEPLOY

CEO POS-V4 và mọi worker tương lai PHẢI:

1. **`pnpm build` PASS** ✓ (đã có)
2. **`pnpm test` PASS coverage ≥80%** ✓ (đã có)
3. **MỚI**: `pnpm start` boot local với DB Docker thật + curl 4-5 endpoint chính → PASS trước khi báo Letri
4. **MỚI**: Audit DI graph: mỗi `@Inject(TOKEN)` → check module import provider — viết script tự động grep
5. **MỚI**: Audit routes: grep `@Controller(` → ensure không có chuỗi `'v1/...'` (do globalPrefix)
6. **MỚI**: Audit env.validation: cross-check `.env.example` keys vs `.env` production (SSH READ) → ensure required keys đều có trên production
7. **MỚI**: Audit rsync exclude: `git ls-tree HEAD` so với `ssh ls /opt/.../backend/` — file VPS-only phải commit hoặc exclude

## 🔧 MEMORY RULES MỚI (sẽ append `playbook_deploy_app_wecha.md`)

| # | Gotcha | Fix |
|---|---|---|
| 13 | rsync `--delete-after` xóa file VPS-only chưa commit git | Commit hết file deploy (`start.sh`, `ecosystem.config.js`) hoặc bỏ `--delete` |
| 14 | Letri paste heredoc dài → clipboard lẫn nội dung khác | Dùng `scp` từ local thay heredoc khi file >5 dòng |
| 15 | env.validation reject env optional (DB_PASS, SMTP_*) | Optional v1 cho key có thể empty (pg_hba trust local, SMTP chưa setup) |
| 16 | DI runtime fail — module thiếu import provider | Audit `@Inject(TOKEN)` ↔ `module.imports` trước build |

(Bug #3 routes double prefix đã có trong memory cũ — em sẽ note worker phải đọc kỹ hơn)

---

## ✅ THÀNH QUẢ CUỐI

- 5 endpoint public + 8 endpoint admin + 2 webhook bank: 14 endpoint mới chạy đúng
- 4 bảng DB + extend 1 bảng: Schema clean, migration revert được
- 5 mã KM demo seed sẵn: WELCOME1M, WECHAVIP6M, LIFEVIP, GIAM20, GIAM100K
- QR Vietcombank đầy đủ: `970436-1152189999` + tên chủ TK
- SMTP Gmail vuaantoan@gmail.com hoạt động (chuẩn bị gửi mail khách)
- Test thực tế PASS:
  - Trial + LIFEVIP → status=paid, key tự cấp ⭐
  - 6m + GIAM20 → final 200k pending chờ CK
  - QR URL render đúng

## 📚 References

- Plan tổng: `/Users/letri/.claude/plans/b-n-l-ceo-app-goofy-hearth.md`
- Deploy guide: `POS-FNB-V4/deploy/DEPLOY-AUTO-POSKEY-2026-05-02.md`
- Safe-deploy script: `POS-FNB-V4/deploy/safe-deploy.sh`
- Branch: `feat/auto-poskey-flow` (commits 75a6bbf → 2059272)
- Memory rules áp dụng: `feedback_no_bypass_safe_deploy_confirm`, `feedback_deploy_must_backup`, `feedback_no_password_in_chat`, `playbook_deploy_app_wecha`
