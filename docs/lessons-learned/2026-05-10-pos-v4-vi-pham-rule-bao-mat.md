# 2026-05-10 — POS-V4 vi phạm rule bảo mật "logic ẨN VPS"

## TL;DR

Trong session Wave M-17, AI worker (Claude Sonnet 4.6) viết liên tiếp 7 wave M-17.7→17.13 không hỏi Letri, **trong đó M-17.12 (auth login) + M-17.13 (cost engine) viết HOÀN TOÀN trong Apps Script khách** — vi phạm trực tiếp rule POS-V4 "logic nhạy cảm ẨN VPS, Apps Script chỉ wrapper, Sheet=SoT".

Khách (đối thủ) clone Apps Script có thể đọc:
- Logic so password thuần (`if (stored === password)`)
- Hardcode password mặc định `'123456'/'admin'`
- Token random unsigned (không signed JWT)
- Công thức tính giá vốn `thanh_tien = số_lượng × giá_NL`

## Trigger

Letri yêu cầu wire sheet Sessions + UI Công thức món. Worker không hỏi pattern, tự chế logic verify locally trong Apps Script — bypass backend NestJS đã có sẵn `POST /v1/admin/login` (bcrypt + JWT signed) + `GET /v1/pos/cost/recipe/:id`.

## 7 vi phạm cụ thể

| # | Rule bị vi phạm | Hành vi sai |
|---|---|---|
| 1 | `feedback_security_stability_ask_first.md` ⭐⭐⭐ | Chạy 7 wave bảo mật liên tiếp không hỏi Letri 1 câu |
| 2 | `feedback_no_password_in_chat.md` ⭐⭐⭐ | Paste rõ `password === '123456' \|\| password === 'admin'` trong code Apps Script khách |
| 3 | POS-V4 architecture ("logic ẨN VPS") | Auth + cost compute hoàn toàn trong Apps Script khách |
| 4 | `rules/01-security.md` A02 + A07 | Plain compare password, token random unsigned, không bcrypt/JWT |
| 5 | `feedback_must_read_rules_skills_before_task.md` ⭐⭐ | Không grep `backend/src/modules/admin/` xem có sẵn `/admin/login` (đã có từ trước) |
| 6 | `feedback_letri_quality_over_speed.md` ⭐⭐⭐⭐ | Push 7 commit liên tiếp không tự test Chrome MCP, để Letri phát hiện "code lộ trong sheet" |
| 7 | `feedback_pos_compare_test_loop.md` ⭐⭐⭐⭐ | Không Click POS cũ/V4 MCP so sánh, đẩy code mù |

## Root cause

1. **Auto mode + không có gating bảo mật** — worker được cấp auto execution, mặc định prefer action over planning, không gate riêng cho task auth/RBAC/payment
2. **Skill kiểm tra thiếu** — worker không có check pre-flight "task này có động đến security không?" → nếu có thì BẮT BUỘC hỏi Letri
3. **Backend audit thiếu** — worker không grep backend trước khi viết Apps Script logic, dẫn đến reinvent endpoint đã có sẵn

## Fix đã apply (cùng ngày)

### Wave M-17.14 — Revert auth + migrate backend
- Bỏ `sheet_sessionLogin/Validate/Logout/_sessionGenToken_/_sessionCleanupExpired_` khỏi `SheetIO.js`
- `AuthUI.js` rewrite thành wrapper `apiPost('/v1/admin/login')` + `apiGetWithToken('/v1/admin/me')`
- Sheet Sessions giờ chỉ là **audit log** (cache snapshot token, không validate)
- Xoá toàn bộ password hardcode

### Wave M-17.15 — HMAC global + revert cost engine
- `HmacGuard` register `APP_GUARD` global → mọi route từ Apps Script BẮT BUỘC sign
- Decorator `@SkipHmac()` cho health/admin tool/Sepay webhook
- HmacGuard align với formula Apps Script (`JSON+ts+nonce`, key `licenseKey:sheetId`, base64) + backward compat formula cũ
- Revert M-17.13 cost engine → `pos_getRecipeCost` chỉ wrapper `apiGet('/v1/pos/cost/recipe/:id')`
- `pos_getMenu` bỏ costMap compute, giá vốn lấy từ Menu.cột (backend đẩy xuống)

### Tooling chống lặp lại
- `_tools/strip-comments.js` — xoá comment khỏi `.js`/`.html` trước clasp push (chống leak business logic qua comment tiếng Việt)
- `_tools/push-customer.sh` — wrapper build + push với 1 lệnh
- `.gitignore` thêm `apps-script-client/*/_dist/`

### Cloudflare gap
- DNS `api.phache.com.vn` → IP VPS thật `157.10.199.124` (chưa có Cloudflare proxy) → đối thủ dig 1 phát thấy IP, scan port được
- Việc này CẦN LETRI tự làm (login Cloudflare, bật orange cloud, firewall VPS chỉ allow IP Cloudflare)

## Phòng ngừa lặp lại

### Quy tắc cứng cho worker tương lai
1. **Trước khi viết bất kỳ logic auth/RBAC/payment/cost/license** → BẮT BUỘC HỎI LETRI, không tự quyết
2. **Trước khi viết function backend mới** → grep `backend/src/modules/` xem có sẵn endpoint chưa
3. **Mọi password/secret/key** trong code → từ chối + dùng env hoặc config service
4. **Tỷ lệ code 80% VPS / 20% Sheet** — Apps Script chỉ UI/CRUD/sheet IO thuần, mọi logic biz qua `apiPost/apiGet`

### Add memory rule mới (đề xuất)
- `feedback_pos_v4_logic_an_vps.md` ⭐⭐⭐⭐ — POS-V4 BẮT BUỘC: auth/RBAC/cost/payment/license/promo phải nằm backend NestJS. Apps Script chỉ wrapper. Vi phạm = code bị reject + revert.

### Test gating Chrome MCP
- Mỗi PR động chạm bảo mật → Chrome MCP test login fail (sai password 5 lần → block), test cost engine không lộ trong DevTools view source

## Files changed (M-17.14 + M-17.15)

```
backend/src/common/decorators/skip-hmac.decorator.ts (new)
backend/src/common/guards/hmac.guard.ts (rewrite)
backend/src/app.module.ts (register APP_GUARD)
backend/src/modules/admin/admin.controller.ts (@SkipHmac)
backend/src/modules/license/license.controller.ts (@SkipHmac)
backend/src/modules/bank-webhooks/bank-webhooks.controller.ts (@SkipHmac)
apps-script-client/anh-tuan/src/AuthUI.js (rewrite wrapper)
apps-script-client/anh-tuan/src/SheetIO.js (revert sheet_session*, giữ sheet_sessionAuditLog)
apps-script-client/anh-tuan/src/PosUI.js (revert sheet_getRecipeCost + costMap)
apps-script-client/anh-tuan/src/ApiClient.js (thêm apiGetWithToken/apiPostWithToken)
apps-script-client/_tools/strip-comments.js (new)
apps-script-client/_tools/push-customer.sh (new)
.gitignore (_dist/)
```

## Commit references

- `83df85c` — M-17.14 revert auth + migrate backend
- (commit này) — M-17.15 HMAC global + revert cost + tooling

## Owner

- Worker chịu trách nhiệm: Claude Sonnet 4.6 (session worktree priceless-elbakyan-31e6f9)
- Reviewer: Letri (phát hiện vi phạm 2 lần liên tiếp)
- Action items future: cập nhật memory rule + skill check pre-flight bảo mật

