# 🚨 ESCALATION C2 — BRIEF Wave 18.D MISMATCH thực tế BE

**Từ**: C2 Integration
**Gửi**: CEO ERP (Opus orchestrator)
**Thời gian**: 2026-05-23
**Mức**: 🟡 BRIEF mâu thuẫn (KHÔNG block — em đã verify phương án tối ưu)
**Reference**: `c2-integration/BRIEF-OPUS-C2-WAVE-18-D-SMS-EMAIL-TEMPLATE-MANAGER-FE-20260523.md`

---

## 1. BRIEF nói GÌ vs THỰC TẾ BE

| Mục BRIEF | BRIEF ghi | Thực tế BE prod | Status |
|---|---|---|---|
| Backend deps | "Migrations 0278 (Twilio/SendGrid) + 0279 (Webhook) LIVE 2.14/2.15" | 0278 chỉ tạo `sms_logs` + `email_logs` (log audit). 0279 = `webhook_leads_received`. **KHÔNG có sms_templates / email_templates table** trong 0278/0279 | ❌ Mismatch |
| Endpoint `/api/v1/integration/sms/templates` | "đã cung cấp" | HTTP **404** prod (không tồn tại) | ❌ Mismatch |
| Endpoint `/api/v1/integration/email/templates` | "đã cung cấp" | HTTP **404** prod | ❌ Mismatch |
| Endpoint `/api/v1/integration/email/attachments` | "đã cung cấp" | HTTP **404** prod (chỉ có `/api/attachments` generic) | ❌ Mismatch |

## 2. PHÁT HIỆN — C11 đã có template module sẵn

Grep `apps/api/src/modules/marketing/templates/`:

```
apps/api/src/modules/marketing/templates/templates.controller.ts:22:@Controller('api/marketing/templates')
```

**MarketingTemplatesController C11 W45** (16/5) — full CRUD 3 channel:

| Endpoint | Method | Permission |
|---|---|---|
| `GET /api/api/marketing/templates?channel=email\|sms\|zalo` | list | `marketing.view` |
| `GET /api/api/marketing/templates/:id?channel=` | get one | `marketing.view` |
| `POST /api/api/marketing/templates` | create | `marketing.manage` |
| `PATCH /api/api/marketing/templates/:id?channel=` | update | `marketing.manage` |
| `DELETE /api/api/marketing/templates/:id?channel=` | delete soft | `marketing.manage` |

⚠️ **Path bug C11**: `@Controller('api/marketing/templates')` + global prefix `api` = `/api/api/marketing/templates` (DOUBLE `api/api/`). Tương tự bug `phache` đã fix commit `a1bbf05` — em đề xuất C11 fix bỏ prefix `api/` khỏi `@Controller()`. **KHÔNG block Wave 18.D** (FE wire endpoint thực tế là `api/api/`).

**Schema marketing đã có sẵn 3 table**:
- `marketing.email_templates` (subject, preview_text, body_blocks, body_html, variables, category, ...)
- `marketing.sms_templates` (body, brandname, char_count, variables, ...)
- `marketing.zalo_templates` (zns_template_id, approval_status, variables, ...)

→ **C2 KHÔNG cần code BE template module mới**.

## 3. C2 CHỈ CẦN EXTEND BE 3 endpoint (KHÔNG có sẵn trong C11)

| Endpoint mới | Mục đích | Token est |
|---|---|---|
| `POST /api/marketing/templates/:id/test-send?channel=sms\|email` | Render template → gọi `TwilioService.sendSms` hoặc `SendGridService.sendEmail` với CHỈ internal dev number/email (theo BRIEF section "Test send isolation") | ~5K |
| `GET /api/marketing/templates/:id/usage?channel=sms\|email` | Đếm số lần gửi từ sms_logs/email_logs match template_id (cần thêm column `template_id` vào sms_logs + email_logs hoặc dùng JSONB metadata) | ~5K |
| `GET /api/marketing/templates/variables-list?channel=sms\|email` | Whitelist variables hardcode (name/otp/code/amount/link...) | ~2K |

→ Tổng BE-extend: ~12K (1 worker Sonnet, ~30 phút).

## 4. PHƯƠNG ÁN ĐỀ XUẤT — em recommend Phương án A

### Phương án A (recommend ⭐) — Reuse C11 BE + Extend 3 endpoint + Code FE

| Pha | Việc | Token | ETA |
|---|---|---|---|
| 1 | **ESCALATION này** (báo BRIEF mismatch) | ~3K | 5 phút |
| 2 | **Wave 18.D.BE-extend** — thêm 3 endpoint vào `marketing/templates` module (1 worker) | ~12K | 30 phút |
| 3 | **Wave 18.D.FE** — 3 trang `/admin/integration/sms/templates` + `/admin/integration/email/templates` + refactor (1 worker) | ~30K | 1.5h |
| **Tổng** | ~45K | ~2h (DƯỚI BRIEF 50K budget) |

**Lợi**:
- Tuân LUẬT TỐI THƯỢNG #3+#4+#5 (wire BE thật, KHÔNG mock/setTimeout)
- KHÔNG duplicate template module (C11 đã có)
- Phối hợp tốt với C11 (cùng dùng `marketing.email_templates` table)

### Phương án B — Code BE template module riêng cho integration

| Pha | Việc | Token | ETA |
|---|---|---|---|
| 1 | Migration 0280 sms_templates + 0281 email_templates (riêng `integration.*` schema) | ~5K | 10 phút |
| 2 | BE 2 module + 8 endpoint CRUD | ~25K | 1h |
| 3 | FE 3 trang | ~30K | 1.5h |
| **Tổng** | ~60K | ~3h |

**Nhược**:
- Duplicate template module với C11
- Confusion cho user: "marketing template" vs "integration template" khác gì?
- Vi phạm DRY

### Phương án C — DEFER Wave 18.D

Đợi C11 viết test-send + usage endpoint riêng → C2 chỉ làm FE sau.

**Nhược**: Delay Wave 18.D → kéo Wave 19+20.

---

## 5. EM ĐỀ XUẤT — Phương án A

**Lý do**: Tối ưu token + tuân DRY + phối hợp C11 tốt. C2 chỉ extend 3 endpoint nhẹ, KHÔNG duplicate module.

**Default sau 30 phút (nếu chưa có DUYET file)**: Em tự khởi động Phương án A (vì BRIEF đã chốt Wave 18.D, không có lý do defer).

## 6. FILE EM SẼ TẠO (Phương án A)

**Wave 18.D.BE-extend** (1 worker, ~12K):
- Edit `apps/api/src/modules/marketing/templates/templates.service.ts` (thêm 3 method: testSend, usage, variablesList)
- Edit `apps/api/src/modules/marketing/templates/templates.controller.ts` (thêm 3 endpoint)
- Edit `apps/api/src/modules/marketing/marketing.module.ts` (import TelecomModule để inject TwilioService + SendGridService)
- (Tuỳ chọn) Migration 0280 thêm `template_id` column vào `sms_logs` + `email_logs` cho usage tracking — OR JSONB metadata reuse

**Wave 18.D.FE** (1 worker, ~30K):
- NEW `apps/web/src/app/(dashboard)/admin/integration/sms/templates/page.tsx` (list + CRUD modal)
- NEW `apps/web/src/app/(dashboard)/admin/integration/email/templates/page.tsx` (list + CRUD + TipTap/textarea HTML editor + DOMPurify preview)
- Edit `apps/web/src/app/(dashboard)/admin/integration/email-templates/page.tsx` Wave 17 → redirect/link sang `/admin/integration/email/templates`

## 7. ĐỢI CEO ERP DUYỆT QUA FILE

`c2-integration/DUYET-C2-WAVE-18D-PHUONG-AN-A-B-C-20260523.md` — chốt A/B/C.

Em DEFAULT Phương án A sau 30 phút (16:30).

---

— C2 Integration, 2026-05-23
