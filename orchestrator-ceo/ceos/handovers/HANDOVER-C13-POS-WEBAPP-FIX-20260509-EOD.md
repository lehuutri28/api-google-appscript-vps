# HANDOVER C13 — POS-V4 Web App Cross-User Fix (9/5/2026 EOD)

**Người bàn giao:** C13 (session treo do hết token, em CEO Opus tiếp)
**Người nhận:** Opus Orchestrator + session C13 mới
**Branch:** `claude/nervous-hermann-ab738b` (worktree, chưa merge `main`)
**Project Apps Script:** Anh Tuấn — scriptId `1pAEksS8FvPZyUFsjlvQcCLs2v11Xb_-18hUkTtkmPRlj1dcKWtL7tEbf`

---

## 1. Context — bug Letri báo

> "code lại cho vào trang chủ hiển thị đầy đủ menu đi vẫn không tải được pos đồ ngu xem đi: [URL /dev]"

Account `lehuutri28` mở Web App `/dev` của project Anh Tuấn → POS không load menu.

**Chain fail:** `loadBranches()` → `loadMenu()` → `pos_getMenu()` server-side → `getSheetId()` trả `''` → `openById('')` throw.

**Root cause:** `executeAs: USER_DEPLOYING` (= "Me") đúng rồi, nhưng `PropertiesService.getUserProperties()` đọc theo **user truy cập Web App**, không phải user deploy. Account `lehuutri28` chưa từng activate Wizard trên project Anh Tuấn → `UserProperties.SHEET_ID` trống → fallback `DocumentProperties` cũng không work trong Web App standalone (không có Sheet bound runtime context).

→ **Cần dùng `ScriptProperties`** (per-Apps-Script-project, **share cross-user** trong cùng project).

---

## 2. Code đã sửa (đã clasp push 22:33 9/5/2026)

| File | Hàm | Thay đổi |
|------|-----|----------|
| [Config.js:56-81](POS-FNB-V4/apps-script-client/anh-tuan/src/Config.js:56) | `getSheetId()` | 4 tầng fallback: active Sheet → UserProperties → **ScriptProperties** (mới) → DocumentProperties |
| [Config.js:89-94](POS-FNB-V4/apps-script-client/anh-tuan/src/Config.js:89) | `setSheetId()` | Lưu cả 3 scope (User + Script + Document) thay vì chỉ User |
| [WebApp.js:28-58](POS-FNB-V4/apps-script-client/anh-tuan/src/WebApp.js:28) | `fixUserPropertiesForWebApp()` | Helper Letri chạy 1 lần — sync 3 scope |
| [WebApp.js:60-103](POS-FNB-V4/apps-script-client/anh-tuan/src/WebApp.js:60) | `doGet()` | Auto-lookup backend `/v1/license/lookup` nếu UserProperties chưa có SHEET_ID |
| [Wizard.js:103-164](POS-FNB-V4/apps-script-client/anh-tuan/src/Wizard.js:103) | `wizard_activateLicense()` | Gọi `setSheetId()` mới (auto lưu 3 scope khi khách activate) |
| [Code.js:55](POS-FNB-V4/apps-script-client/anh-tuan/Code.js:55) | menu | Wire item "🔧 Sync Web App (chạy 1 lần cho user cũ)" → `fixUserPropertiesForWebApp` |

**Verify:**
- `clasp push` thành công 32 files (đã chạy lúc 22:33 9/5/2026)
- `appsscript.json` `executeAs: USER_DEPLOYING` (đúng — không sửa)
- OAuth scopes đã có sẵn: spreadsheets + script.external_request + script.scriptapp + script.container.ui

---

## 3. Còn lại 3 việc thủ công (chỉ Letri làm được)

### 3.1 Seed `ScriptProperties` cho project Anh Tuấn (1 lần)

**Cách A — qua menu Sheet (khuyến nghị, chỉ vài giây):**
1. Mở Sheet bound license của Anh Tuấn (**login bằng account chủ — đã activate Wizard trước đó**)
2. Menu `📊 Wecha POS @wecha.vn` → `🔗 Hệ thống` → `🔧 Sync Web App (chạy 1 lần cho user cũ)`
3. Cấp permission OAuth lần đầu nếu Google hỏi
4. Alert hiện: "✅ Đã sync LICENSE_KEY + SHEET_ID vào CẢ 3 scope" → DONE

**Cách B — fallback nếu menu không hiện:**
- `script.google.com` → mở project Anh Tuấn → ⚙️ Project Settings → Script Properties → Add property:
  - `SHEET_ID` = `<sheetId của Sheet bound license>` (Letri biết, hỏi Anh Tuấn)
  - `LICENSE_KEY` = `<license key của Anh Tuấn>` (từ Sheet CaiDat row LICENSE_KEY)

### 3.2 Test mở `/dev` với account Letri
1. Chrome → login `lehuutri28@...` (incognito hoặc profile khác)
2. Mở URL `/dev` của project Anh Tuấn (URL Letri đã dán cho C13 trước đó, đại loại `https://script.google.com/macros/s/<DEPLOYMENT_ID>/dev`)
3. **PASS:** POS dashboard render, dropdown chi nhánh có data, menu items hiện
4. **FAIL:** F12 → Network → check `pos_getMenu` response code + body. Apps Script Executions tab có error gì → debug tiếp

### 3.3 Publish version mới `/exec` (chỉ làm khi `/dev` PASS)
1. `script.google.com` → project Anh Tuấn → Deploy → Manage deployments
2. Edit deployment hiện tại "POS Web App"
3. Version: **New version** (khuyến nghị, không Test) — description: "Fix cross-user SHEET_ID via ScriptProperties (C13 9/5/2026)"
4. Deploy → URL `/exec` cập nhật code mới
5. Test lại `/exec` với account `lehuutri28` y như Bước 3.2

---

## 4. Backend đã LIVE prod (theo HANDOVER-C13-20260509-EOD.md C13 viết) — git chưa catch up

**Trên VPS `/opt/phache-pos/backend` port 3110 đã LIVE:**
- Migration `1778600000000-AddExecUrlToBindings` (cột `exec_url TEXT`) — RUN
- Migration `1778700000000-AddScriptIdToBindings` (cột `script_id varchar(120)`) — RUN
- Endpoint `POST /v1/license/activate` (STRICT 1-1 binding)
- Endpoint `POST /v1/license/exec-url` (COALESCE update)
- Endpoint `GET /v1/license/lookup?license_key=…` (trả `bound_sheet_id`, `bound_exec_url`, `bound_script_id`, ...)
- Mailer LIVE 8 env (SMTP/LANDING/SHEET)
- `sendPromoFreeKey` đã wire trong `orders.service.ts`

**Local untracked (em commit kèm task này để git catch up prod):**
- `POS-FNB-V4/backend/src/database/migrations/1778600000000-AddExecUrlToBindings.ts`
- `POS-FNB-V4/backend/src/database/migrations/1778700000000-AddScriptIdToBindings.ts`
- `POS-FNB-V4/backend/src/modules/license/license.public.controller.ts`
- `POS-FNB-V4/backend/src/modules/license/license.service.ts` (modified)
- `POS-FNB-V4/backend/src/modules/license/entities/apipos-lic-sheet-bindings.entity.ts` (modified)
- ❌ `POS-FNB-V4/backend/src/modules/license/license.service.ts.backup-old-local-c13` — backup local, KHÔNG commit (giữ 7 ngày)

**GAP còn lại (theo C13 TODO):**
- `sendOrderConfirmation` mailer chưa wire trong `orders.service.ts` sau INSERT order
- Refactor handler khác (`KhoUI.js`, `ThuChi.js`, `KhachHang.js`, `BaoCao.js`) áp dụng pattern `openById(getSheetId())` fallback như `pos_getMenu`
- Sepay webhook auto-cấp license + landing page marketing

---

## 5. Lessons-learned

`docs/lessons-learned/2026-05-09-c13-pos-webapp-load-fail-toan-tap.md` (untracked) — C13 đã viết. Cần review + bổ sung phần "fix rằng cần ScriptProperties cross-user" + commit.

---

## 6. SSH whitelist cho session C13 mới

- ✅ READ prod: `psql SELECT`, `ls`, `grep`, `pm2 list`, `cat config`, `cat .env` (mask password)
- ❌ WRITE: scp file lớn, `INSERT/UPDATE/DELETE` direct SQL, `pm2 restart` → phải Letri xác nhận text

---

## 7. Risks / Watch

- **Nếu Sheet bound khác sheetId từng activate trước:** `fixUserPropertiesForWebApp()` sẽ ghi đè ScriptProperties với sheetId mới → user cũ có thể thấy data lạ. → Letri verify trước khi click menu Sync Web App
- **Race condition khi 2 khách dùng cùng project:** ScriptProperties share cross-user → 1 khách activate Wizard sẽ override ScriptProperties → khách kia bị redirect sang sheet không phải của mình. **Đây là design quirk của project Anh Tuấn (1 project Apps Script = 1 khách). Nếu sau này 1 project nhiều khách → cần tách sang scoped key như `SHEET_ID:<userEmail>`.**
- **Backup `license.service.ts.backup-old-local-c13`:** keep 7 ngày, sau đó xoá nếu không cần rollback

---

## 8. Token budget

- C13 session treo: ~85% used
- Em (CEO Opus) tiếp: ~10% (chỉ verify + clasp push + viết handover + commit)
- Còn lại Letri thủ công: 0 token (không qua Claude)

---

## 9. Việc Opus Orchestrator phải làm tiếp khi nhận handover

1. Hỏi Letri: "Đã làm 3 bước thủ công Mục 3 chưa?" (sync menu + test /dev + redeploy /exec)
2. Nếu Letri báo /dev PASS → /exec PASS → mark TASK_LOG entry C13-POS-CROSS-USER-FIX-001 RESOLVED
3. Nếu /dev FAIL → spawn worker-sonnet đọc Apps Script Executions log debug tiếp
4. Sau Letri OK 3 việc → merge `claude/nervous-hermann-ab738b` → `main` (theo memory rule deploy branch chuẩn = main)
5. Backend 2 migrations đã LIVE prod (C13 deploy rồi, em commit kèm để git catch up — không cần làm gì thêm)
6. C13 TODO mai: wire `sendOrderConfirmation` + refactor 4 handler `KhoUI/ThuChi/KhachHang/BaoCao` áp pattern `openById(getSheetId())`
