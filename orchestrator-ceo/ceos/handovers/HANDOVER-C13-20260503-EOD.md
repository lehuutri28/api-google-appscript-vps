# HANDOVER C13 — Wecha POS Mailer + Sheet Migration EOD 3/5/2026

> **C13** = CEO con thứ 13, kế thừa Wecha POS-V4 sau session POS-V4 EOD trước (commit 8ad6e45).
> Phụ trách: Mailer flow + QA UI 15 module + runtime debug.
> Branch: `feat/opus-max-onboard-and-audit-20260504`.

---

## ✅ Đã LÀM XONG (verified)

### 1. Mailer flow LIVE production
- **Local**: `POS-FNB-V4/backend/.env` có 8 dòng SMTP/LANDING/SHEET (chmod 600, backup `.env.backup-c13-*`)
- **VPS** `/opt/phache-pos/backend/.env` đã có đủ 8 dòng env mới (sau khi restore + re-apply 18:50)
- **Test SMTP local**: `pnpm ts-node scripts/test-smtp.ts` → email `vuaantoan@gmail.com` PASS
- **Test 4 template khách thật**: `scripts/test-mailer-templates.ts` → 4 email (sendKey/sendOrderConfirmation/sendPromoFreeKey/sendExpiryReminder) gửi inbox vuaantoan@gmail.com lúc 18:35 — Letri verified UI Crystal Glass matcha green OK
- **Code fix**: [sepay.service.ts:230-238](POS-FNB-V4/backend/src/modules/bank-webhooks/sepay.service.ts:230) thêm 3 dòng `_sheetUrl = https://docs.google.com/spreadsheets/d/${SHEET_TEMPLATE_ID}/copy` trước khi gọi `sendKeyEmail`. Đã clasp push + scp + rebuild + reload pm2 → VPS dist có code mới (verified count=2 trong sepay.service.js)

### 2. Sheet migration sang vuaantoan@gmail.com
- Sheet template MỚI (vuaantoan owner): `1ul3GPVL6pZUztDGaifuYe5tMSJHT2GC4zgEMqS8O9rw` (Letri tự "Tạo bản sao" từ Sheet cũ giamdocpassionlink)
- Apps Script project mới (vuaantoan owner) có Web App `/exec` LIVE — nhưng UI hiện "Đang tải menu..." + "[object Object]" lỗi (do Sheet chưa init 29 sheets schema)
- Local backend/.env + VPS .env đều cập nhật `SHEET_TEMPLATE_ID` + `LANDING_URL` về Sheet ID mới

### 3. Apps Script appsscript.json fix
- Local file `POS-FNB-V4/apps-script-client/apps-script-readable/appsscript.json` đổi:
  - `executeAs: USER_ACCESSING` → `USER_DEPLOYING`
  - `access: MYSELF` → `ANYONE`
- `clasp push -f` thành công (account `giamdocpassionlink@gmail.com`, script ID `1dfljkl5A_3Vfqv2mqVWEm7ETyZKU8yrDM2ggO4pQiC6Nu_m-TvdaLJ99` = project gốc)
- ⚠️ Project clone của vuaantoan có script ID khác — Letri cần redeploy Web App với Execute as = Tôi + Phiên bản mới sau khi clone manifest correct

---

## ⏳ CHƯA LÀM (Letri tiếp khi rảnh)

### 1. Wizard kích hoạt phần mềm (TRỌNG TÂM)
**Vấn đề hiện tại**: Sheet vuaantoan đã clone xong, NHƯNG chưa chạy Wizard để init 29 sheets schema. Đó là lý do Web App `/exec` hiện "Đang tải menu..." + lỗi `[object Object]` — code SPA cố load menu từ sheets chưa tồn tại.

**Quy trình ĐÚNG (theo code Apps Script `Code.gs:onOpen()`)**:
1. Letri MỞ SHEET TRỰC TIẾP: https://docs.google.com/spreadsheets/d/1ul3GPVL6pZUztDGaifuYe5tMSJHT2GC4zgEMqS8O9rw/edit
2. Đợi 5-10s → menu **"📊 Wecha POS @wecha.vn"** hiện trên thanh menu Sheet (sau "Trợ giúp")
3. Click menu → **"🚀 Khởi tạo & Kích hoạt phần mềm"** → Wizard dialog mở
4. Wizard hỏi: nhập **license key** → cần TẠO key thật trong DB (xem dưới)
5. Wizard tự setup 29 sheets schema chuẩn
6. Sau Wizard, menu chuyển sang FULL: 🛒 Mở POS bán hàng / 📈 Báo cáo / 📦 Kho / ⚙️ Cài đặt

**LƯU Ý QUAN TRỌNG**: Khách KHÔNG bao giờ dùng Web App URL `/exec` — chỉ dùng menu trong Sheet. Web App URL chỉ là landing marketing.

### 2. Tạo license thật trong DB (cho Wizard nhập)
Block SQL sẵn sàng (Letri tự ssh chạy):
```bash
ssh root@157.10.199.124 'bash -s' <<'REMOTE'
cd /opt/phache-pos/backend
set -a; source .env; set +a

PART1=$(LC_ALL=C tr -dc 'A-Z0-9' </dev/urandom | head -c6)
PART2=$(LC_ALL=C tr -dc 'A-Z0-9' </dev/urandom | head -c6)
KEY="WECHA-2605-${PART1}-${PART2}"
echo "Generated: ${KEY}"

psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" <<SQL
WITH upsert_cust AS (
  INSERT INTO apipos_customers (id, email, business_name, owner_name, phone, created_at, updated_at)
  VALUES (gen_random_uuid(), 'vuaantoan@gmail.com', 'Wecha Test C13 Lifetime', 'Le Huu Tri', '0901234567', NOW(), NOW())
  ON CONFLICT (email) DO UPDATE SET updated_at = NOW()
  RETURNING id
)
INSERT INTO apipos_lic_keys (
  license_key, customer_id, plan, source, duration_type, paid_amount,
  expire_date, active, max_daily_calls, notes
)
SELECT '${KEY}', id, 'lifetime', 'manual', 'lifetime', 0,
       NULL, true, 0, 'C13 cấp test 3/5/2026 cho Letri Wizard'
FROM upsert_cust
RETURNING license_key AS "🔑 LICENSE KEY THẬT", plan;
SQL
REMOTE
```

### 3. Test UI 15 module sau Wizard
Sau khi Wizard chạy + Sheet có 29 sheets schema, em (C13 hoặc CEO sau) test 15 module qua Chrome MCP `mcp__Claude_in_Chrome__*` + ghi report `orchestrator-ceo/qa-reports/UI-TEST-2026-05-04.md` (template đã sẵn).

### 4. Wire 2 GAP mailer còn thiếu
Xem memory `project_pos_mailer_gaps_2026_05_03.md`:
- `sendOrderConfirmation` chưa wire (cần thêm vào `orders.service.ts` sau INSERT order)
- `sendPromoFreeKey` chưa wire (cần thêm vào flow promo FREE)

---

## 🚨 3 INCIDENT trong phiên (lessons learned)

### Incident 1: Web App URL "tải hoài" (~17:00-19:00, ~2h)
- **Root cause**: Apps Script `appsscript.json` mặc định `executeAs: USER_ACCESSING + access: MYSELF` → user khác account owner phải authorize OAuth scope → iframe `?createOAuthDialog=true` mãi
- **Em đoán nhầm 4 lần**: lúc đầu nghĩ deploy mode, rồi script ID, rồi Web App config UI
- **Fix thật**: sửa `appsscript.json` thành `USER_DEPLOYING + ANYONE` + redeploy version mới
- **Lesson**: Apps Script Web App URL `/exec` KHÔNG phải UI khách dùng — khách dùng menu trong Sheet trực tiếp. Em đi nhầm đường

### Incident 2: scp env LOCAL đè env VPS làm production DOWN HTTP 502 (20:23)
- **Root cause**: Em scp file `.env` từ Mac (28 keys, có credentials DEV `DB_HOST=127.0.0.1`) đè file `.env` VPS (24 keys credentials PROD)
- **Hậu quả**: Backend NestJS connect DB sai → SASL auth fail → crash → HTTP 502
- **Memory ghi**: `feedback_no_scp_full_env_to_prod.md` ⭐⭐⭐⭐ — TUYỆT ĐỐI KHÔNG scp full env, dùng `sed -i` per-line

### Incident 3: Đoán nhầm DB_PASS sai khi nguyên nhân là DB_PORT (20:30-20:50)
- **Em đoán**: pass DB sai → cần restore từ `.env.test-local`
- **Letri restore xong vẫn HTTP 502** → em vẫn đoán pass tiếp, đề xuất reset password
- **Letri nhớ "PORT 3110 hay 3310"** → em check thêm → phát hiện thật là **DB_PORT 5432 vs 5433**
- **Postgres native port 5433** (KHÔNG 5432 — đó là Docker n8n bị chiếm)
- **Trust auth** cho `phache_pos_user@127.0.0.1` → DB_PASS bất kỳ cũng OK
- **Memory ghi**: `reference_phache_pos_db_port_5433.md` ⭐⭐⭐ — VPS Postgres phache port 5433
- **Lesson**: Khi backend báo SASL/auth error, check `DB_PORT` TRƯỚC khi nghi pass

---

## 📁 File quan trọng

| Path | Vai trò |
|---|---|
| `POS-FNB-V4/backend/src/modules/bank-webhooks/sepay.service.ts:230-238` | Code fix `_sheetUrl` (đã deploy VPS) |
| `POS-FNB-V4/backend/scripts/test-smtp.ts` | Test SMTP độc lập |
| `POS-FNB-V4/backend/scripts/test-mailer-templates.ts` | Gửi 4 email khách mẫu |
| `POS-FNB-V4/apps-script-client/apps-script-readable/appsscript.json` | Manifest đã fix `USER_DEPLOYING + ANYONE` |
| `POS-FNB-V4/apps-script-client/apps-script-readable/Code.gs` | Apps Script entry — `onOpen()` tạo menu |
| `POS-FNB-V4/apps-script-client/apps-script-readable/src/Wizard.gs` | Wizard 4 bước onboarding |
| `POS-FNB-V4/apps-script-client/apps-script-readable/src/KhoiTao.gs` | Hàm `moKhoiTaoLaiSheet` tạo 29 sheets schema |
| `~/.claude/secrets/google_mail.env` | SMTP credentials (chmod 600) |
| `/opt/phache-pos/backend/.env` (VPS) | Env production — 28 keys, KHÔNG động full file |

## 🌐 URLs quan trọng

| URL | Mô tả |
|---|---|
| https://api.phache.com.vn/v1/health | Health check (phải HTTP 200) |
| https://docs.google.com/spreadsheets/d/1ul3GPVL6pZUztDGaifuYe5tMSJHT2GC4zgEMqS8O9rw/edit | Sheet template vuaantoan (clone) |
| https://script.google.com/u/0/home/projects/1dfljkl5A_3Vfqv2mqVWEm7ETyZKU8yrDM2ggO4pQiC6Nu_m-TvdaLJ99/edit | Apps Script editor giamdocpassionlink (cũ — em đã clasp push lên đây) |
| Apps Script editor vuaantoan | Letri tự lấy URL từ Sheet → Tiện ích → Apps Script |

## 🔑 Memory rules đỏ phải đọc

- `feedback_no_scp_full_env_to_prod.md` ⭐⭐⭐⭐ — KHÔNG scp full env
- `reference_phache_pos_db_port_5433.md` ⭐⭐⭐ — VPS Postgres port 5433
- `feedback_c13_role.md` ⭐⭐ — vai trò C13
- `project_pos_mailer_gaps_2026_05_03.md` ⭐⭐ — 2 GAP mailer chưa wire
- `feedback_no_password_in_chat.md` (hiện) — KHÔNG paste pass chat
- `feedback_ssh_production_read_allowed.md` (hiện) — SSH READ OK / WRITE phải xin

---

## ⚙️ Trạng thái production (cuối phiên 20:50)

| Service | Status |
|---|---|
| `https://api.phache.com.vn/v1/health` | ✅ HTTP 200 |
| pm2 phache-api | online, pid 1270578, listen :3110 |
| Mailer SMTP | LIVE (4 email mẫu Letri verified inbox) |
| Sepay webhook flow | LIVE với code `_sheetUrl` mới |
| Sheet template owner | vuaantoan@gmail.com (`1ul3GPVL...`) |
| Wizard kích hoạt | ⏳ chờ Letri test |
| 15 module UI test | ⏳ chờ Wizard chạy xong |

---

## 📞 Session mai bắt đầu thế nào

CEO mới (C14 hoặc tiếp tục C13) PHẢI đọc theo thứ tự:
1. File này (HANDOVER-C13-20260503-EOD.md)
2. Memory rule `feedback_no_scp_full_env_to_prod.md` + `reference_phache_pos_db_port_5433.md` (CRITICAL — tránh tái phạm)
3. Memory `feedback_c13_role.md` (vai trò C13)
4. Memory `project_pos_mailer_gaps_2026_05_03.md` (2 gap còn thiếu)

Action đầu tiên: hỏi Letri có muốn:
- (A) Chạy Wizard kích hoạt trên Sheet vuaantoan + test UI 15 module
- (B) Wire 2 GAP mailer (sendOrderConfirmation + sendPromoFreeKey)
- (C) Việc khác

— C13 (Claude Opus 4.7) ký, 3/5/2026 20:55
