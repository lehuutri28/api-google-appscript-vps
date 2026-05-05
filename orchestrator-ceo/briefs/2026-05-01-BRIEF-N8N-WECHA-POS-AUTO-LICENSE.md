# 📋 BRIEF — n8n Workflow: Wecha POS Auto-License + Zalo OA

**Người brief**: CEO POS-FNB v4 (deploy session 2026-05-01)
**Người nhận**: CEO n8n (quản lý container `root-n8n-1` trên VPS)
**Ngày**: 1/5/2026
**Mục tiêu**: Tự động hoá cấp license Wecha POS qua 2 kênh — Google Form + Zalo OA cú pháp `keypos`. Khách nhận key + link Sheet trong < 60 giây không cần Letri can thiệp.

---

## 🎯 BUSINESS FLOW

### Flow A — Khách điền Google Form

```
[Khách điền Form Google]
     ↓
[Apps Script onFormSubmit] → POST webhook n8n
     ↓
[n8n parse data]
     ↓
[Tạo license qua Backend API] (https://api.phache.com.vn/v1/admin/licenses)
     ↓
[Copy Sheet template Google Drive] → Share email khách (Editor)
     ↓
[Gửi tin Zalo OA] với key + link Sheet
     ↓
[Notify Telegram cho Letri]
```

### Flow B — Khách nhắn Zalo OA "keypos email/sđt"

```
[Khách nhắn Zalo OA]: "keypos lehuutri28@gmail.com" hoặc "keypos 0777722777"
     ↓
[Zalo OA webhook → n8n] receive message
     ↓
[Parse regex /^keypos\s+(.+)$/]
     ↓
[Validate: email hoặc phone Việt Nam]
     ↓
[Tạo license] → POST Backend API
     ↓
[Copy Sheet template + Share email]
     ↓
[Reply Zalo trực tiếp khách]
```

### Flow C — Cron daily check license sắp hết hạn

```
[Cron 09:00 mỗi ngày]
     ↓
[GET https://api.phache.com.vn/v1/admin/licenses?expire_within=7]
     ↓
[Loop từng license]
     ↓
[Gửi Zalo OA nhắc gia hạn]
```

---

## ⚠️ CONSTRAINT TỐI THƯỢNG

### KHÔNG đụng workflow hiện có

- ❌ KHÔNG sửa workflow của container `root-n8n-1` đang xử lý Facebook/Sàn TMĐT/automation cũ
- ❌ KHÔNG dùng credentials cũ (Zalo OA cũ, FB Page, Telegram bot cũ — nếu có)
- ❌ KHÔNG share folder/tag với workflow cũ
- ❌ KHÔNG restart container `root-n8n-1` trừ khi Letri OK rõ
- ❌ KHÔNG động volume Postgres riêng của n8n (`root-n8n-postgres16-1`)

### Tạo MỚI cho Wecha POS

- ✅ Folder n8n riêng: `Wecha POS / Auto License`
- ✅ Tag riêng: `wecha-pos-v4`
- ✅ Credentials riêng (Zalo OA Wecha, Google Sheets API, Drive API)
- ✅ Webhook path riêng: `/webhook/wecha-form`, `/webhook/wecha-zalo`
- ✅ Sub-workflow tách rõ A/B/C để dễ debug

---

## 📊 INFRASTRUCTURE READY

### Backend API (đã live production)

| Endpoint | Method | Mục đích |
|---|---|---|
| `https://api.phache.com.vn/v1/admin/login` | POST | Lấy admin JWT |
| `https://api.phache.com.vn/v1/admin/licenses` | POST | Tạo license mới |
| `https://api.phache.com.vn/v1/admin/licenses?expire_within=7` | GET | Query sắp hết hạn |
| `https://api.phache.com.vn/v1/admin/customers` | POST | Tạo customer (cần cho license) |
| `https://api.phache.com.vn/v1/admin/zalo/send-key` | POST | (sẽ build sau) Gửi tin Zalo OA |

Admin credentials:
- Username: `letri`
- Password: Letri có (đã đổi bằng `read -s` không ghi chat)

### Database (đã setup)

**DB**: `phache_pos_db` (Postgres 14, port 5433, user `phache_pos_user`, password trong `/opt/phache-pos/backend/.env`)

**Bảng `zalo_oa_config`** (đã tạo + có row Zalo OA Wecha):
```
oa_id              varchar(100) PK   -- 3220655805902356836
oa_name            varchar(255)       -- Wecha OA chính
app_id             varchar(100)       -- Zalo App Developer ID
access_token       text               -- 25h hết hạn → cron refresh
refresh_token      text               -- ~3 tháng hết hạn → re-auth tay
expires_at         timestamptz
refresh_expires_at timestamptz
webhook_url        varchar(500)       -- (n8n CEO sẽ điền)
notify_template_keypos text           -- Template gửi key
is_active          boolean
```

**View mask** `v_zalo_oa_config_masked` — chỉ hiện 4 ký tự đầu/cuối token (an toàn xem).

### Google Form

- URL: https://docs.google.com/forms/d/1T-qDsqiKJLPDN0pzCiw4UnYR9PtXYv2uP2thkZlqTQE/edit
- Form ID: `1T-qDsqiKJLPDN0pzCiw4UnYR9PtXYv2uP2thkZlqTQE`
- Cần Letri/CEO làm trước:
  1. Link Form với Google Sheet phản hồi
  2. Trong Apps Script Editor của Sheet phản hồi, add trigger `onFormSubmit` POST webhook n8n

### Sheet Template

- URL: https://docs.google.com/spreadsheets/d/1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk
- ID: `1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk`
- Apps Script project: `1dfljkl5A_3Vfqv2mqVWEm7ETyZKU8yrDM2ggO4pQiC6Nu_m-TvdaLJ99`
- Đã push 24 file Apps Script + UI Wecha Crystal Glass

### Zalo OA

- OA Link: https://zalo.me/3220655805902356836
- Token đã lưu trong DB `zalo_oa_config`
- App ID + access_token + refresh_token đầy đủ

---

## 🔧 3 WORKFLOW CẦN BUILD

### Workflow A — `wecha_form_to_license`

**Trigger**: Webhook POST `/webhook/wecha-form`

**Payload từ Apps Script**:
```json
{
  "email": "khach@example.com",
  "phone": "0901234567",
  "shop_name": "Quán Cà Phê Letri",
  "owner_name": "Lê Hữu Trí",
  "address": "07 Nguyễn Đức Thuận, Q.Tân Bình, HCM",
  "zalo_phone": "0901234567",
  "industry": "fnb",
  "submitted_at": "2026-05-01T10:00:00+07:00"
}
```

**Steps**:

1. **Validate input** — email valid + phone Việt Nam (10 số bắt đầu 0)
2. **Get admin JWT**:
   ```
   POST https://api.phache.com.vn/v1/admin/login
   Body: {"username":"letri","password":"<từ n8n credential>"}
   → Lưu token vào workflow context (cache 7h)
   ```
3. **Tạo customer**:
   ```
   POST https://api.phache.com.vn/v1/customers
   Header: Authorization: Bearer <admin_jwt>
   Body: {
     "name": "{{$json.shop_name}}",
     "phone": "{{$json.phone}}",
     "email": "{{$json.email}}",
     "business_type": "fnb"
   }
   → Save customer_id
   ```
4. **Sinh license_key**: random format `WECHA-{phone}-{timestamp}` hoặc UUID short
5. **Tạo license**:
   ```
   POST https://api.phache.com.vn/v1/admin/licenses
   Body: {
     "licenseKey": "{{licenseKey}}",
     "customerId": "{{customer_id}}",
     "plan": "trial"
   }
   ```
6. **Copy Sheet template** (Google Drive API):
   ```
   POST https://www.googleapis.com/drive/v3/files/1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk/copy
   Body: {"name": "POS - {{shop_name}} - {{date}}"}
   → Save new sheet_id
   ```
7. **Share Sheet cho khách** (Drive Permissions API):
   ```
   POST https://www.googleapis.com/drive/v3/files/{{new_sheet_id}}/permissions
   Body: {
     "type": "user",
     "role": "writer",
     "emailAddress": "{{$json.email}}"
   }
   ```
8. **Gửi Zalo OA** message:
   - Endpoint: `POST https://openapi.zalo.me/v3.0/oa/message/cs`
   - Header: `access_token: <từ zalo_oa_config>`
   - Body: ZNS template với key + link Sheet
9. **Notify Telegram cho Letri** (optional, dùng credential cũ nếu có)
10. **Response webhook**: `{"success":true,"licenseKey":"...","sheetUrl":"..."}` để Apps Script reply Form

**Error handling**:
- 401 admin login fail → notify Telegram cho Letri (admin cred sai)
- 400 validate fail → reply Apps Script với message tiếng Việt
- Sheet copy fail → fallback dùng template default + log

### Workflow B — `wecha_zalo_keypos_handler`

**Trigger**: Webhook POST `/webhook/wecha-zalo` (Zalo OA gọi khi có tin nhắn)

**Payload Zalo OA tiêu chuẩn**:
```json
{
  "app_id": "...",
  "user_id_by_app": "...",
  "event_name": "user_send_text",
  "message": {
    "msg_id": "...",
    "text": "keypos lehuutri28@gmail.com"
  },
  "sender": { "id": "user_xxx" },
  "timestamp": "..."
}
```

**Steps**:

1. **Verify webhook signature** (HMAC từ `webhook_secret` trong `zalo_oa_config`)
2. **Filter chỉ event `user_send_text`**
3. **Parse text**:
   ```javascript
   const match = $json.message.text.match(/^keypos\s+(.+)$/i);
   if (!match) {
     // Reply: "Cú pháp đúng: keypos email@example.com hoặc keypos 0901234567"
     return { skip: true };
   }
   const value = match[1].trim();
   const isEmail = /^[^@]+@[^@]+\.[^@]+$/.test(value);
   const isPhone = /^0\d{9}$/.test(value);
   if (!isEmail && !isPhone) {
     // Reply lỗi format
     return { skip: true };
   }
   ```
4. **Check duplicate**: query Backend xem user_id_by_app này đã có license chưa → nếu có, gửi lại key cũ thay tạo mới
5. **Tạo license** (giống Workflow A step 2-7)
6. **Reply Zalo OA trực tiếp**:
   ```
   POST https://openapi.zalo.me/v3.0/oa/message/cs
   Header: access_token: <từ zalo_oa_config>
   Body: {
     "recipient": {"user_id": "{{$json.sender.id}}"},
     "message": {"text": "🎁 Wecha POS — Key trial 30 ngày:\n\n{{licenseKey}}\n\nMở Sheet: {{sheetUrl}}\n\nGuide: ..."}
   }
   ```
7. **Log vào DB** (table `apipos_lic_api_call_logs` để Letri xem)

### Workflow C — `wecha_license_expiry_reminder`

**Trigger**: Cron `0 9 * * *` (9h sáng mỗi ngày)

**Steps**:

1. **GET licenses sắp hết hạn**:
   ```
   GET https://api.phache.com.vn/v1/admin/licenses?expire_within_days=7
   Header: Authorization: Bearer <admin_jwt>
   ```
2. **Loop từng license**:
   - Lấy customer email + zalo_user_id
   - Gửi Zalo OA reminder: "Còn 3 ngày license hết hạn. Liên hệ gia hạn: ..."
3. **Notify Telegram tổng kết**: "Hôm nay nhắc N license sắp hết hạn"

---

## 🔄 SUB-WORKFLOW CHUNG (tách reusable)

### `wecha_get_admin_jwt`
- Cache JWT trong workflow context, expires sau 7h
- Login lại nếu hết hạn

### `wecha_refresh_zalo_token`
- Cron mỗi 20h chạy
- Đọc `refresh_token` từ DB
- Call `POST https://oauth.zaloapp.com/v4/oa/access_token`:
  ```
  Body: refresh_token=<>&app_id=<>&grant_type=refresh_token
  Header: secret_key: <app_secret>
  ```
- UPDATE `zalo_oa_config` với access_token mới + expires_at = NOW + 25h
- UPDATE `refresh_token` mới (Zalo trả refresh_token mới mỗi lần refresh)

### `wecha_send_zalo_message` (helper)
- Input: `{ user_id, message_text }`
- Đọc access_token từ DB
- POST Zalo OA send message
- Retry 3 lần nếu fail (exponential backoff)

---

## 🔐 SECURITY

1. **Webhook secret**: Mỗi webhook (form + Zalo) có `webhook_secret` riêng. Verify HMAC SHA256 trước khi xử lý.
2. **Admin JWT**: Lưu trong n8n credential, KHÔNG hardcode trong workflow JSON
3. **Zalo access_token**: Đọc từ DB `zalo_oa_config` (KHÔNG hardcode)
4. **DB password**: Đọc từ environment n8n container
5. **Rate limit**: Chặn DDoS form submit — max 10 form/phút/IP

---

## ✅ TEST PLAN (CEO n8n verify)

### Test 1 — Workflow A (Form)
- Submit Google Form test với email anh
- Expect: nhận tin Zalo có key + link Sheet trong < 60s
- Sheet mới hiển thị "POS - <Tên quán> - <ngày>" trong Drive
- Open Sheet → menu "📊 Wecha POS" hiện đúng

### Test 2 — Workflow B (Zalo keypos)
- Nhắn Zalo OA "keypos test@email.com"
- Expect: reply Zalo trong < 30s với key
- Nhắn "keypos 0901234567" — phone format
- Nhắn "keypos abc" — invalid → reply lỗi syntax

### Test 3 — Workflow C (Cron expiry)
- Tạo license expire trong 5 ngày tới
- Chạy cron tay
- Expect: nhận Zalo OA reminder

### Test 4 — Refresh token sub-workflow
- Set `expires_at` của zalo_oa_config về 1h tới
- Wait cron chạy hoặc trigger tay
- Expect: token mới + expires_at = NOW + 25h

---

## ⏱️ ETA & EFFORT

| Workflow | Effort | Worker |
|---|---|---|
| A — Form to license | 2-3h | n8n CEO |
| B — Zalo keypos | 2-3h | n8n CEO |
| C — Expiry cron | 1h | n8n CEO |
| Sub-workflow refresh token | 1h | n8n CEO |
| Test + debug | 1-2h | n8n CEO |
| **Tổng** | **8-12h** | |

---

## ❓ CÂU HỎI N8N CEO TRẢ LỜI

1. **Container hiện có** `root-n8n-1` đang chạy phiên bản n8n nào? Có node Zalo OA built-in không hay phải dùng HTTP Request thủ công?
2. **Google Drive API credential** trong n8n đã có chưa? Nếu chưa, Letri cần tạo Service Account hoặc OAuth.
3. **Telegram bot Letri** vẫn dùng cái cũ chứ?
4. **Webhook URL pattern** — dùng `https://hocmoquan.com/webhook/wecha-...` hay subdomain riêng `https://n8n.phache.com.vn/...`?
5. **Sheet template ID** dùng để copy — có cần tạo bản DEV riêng test trước không, hay dùng thẳng `1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk` (có 24 file Apps Script đã push)?
6. **Cron Wecha POS** có conflict với cron khác không? Nếu có, dời sang giờ khác.

---

## 📦 DELIVERABLES

CEO n8n trả về:

1. **3 workflow JSON** export từ n8n (Letri import vào instance khác nếu cần backup)
2. **README.md** trong `orchestrator-ceo/wiki/info_wecha_pos/n8n-auto-license.md` mô tả:
   - Sơ đồ 3 flow
   - Webhook URLs
   - Credentials cần
   - Cách test thủ công
   - Cách disable workflow nếu có sự cố
3. **Test report** — 4 test pass screenshots
4. **Lessons-learned** nếu phát hiện bug ngoài dự kiến → tạo file trong `docs/lessons-learned/`

---

## 🚀 LỆNH BẮT ĐẦU

```bash
# CEO n8n SSH vào VPS
ssh root@157.10.199.124

# Mở n8n editor
# Truy cập: https://hocmoquan.com (hoặc IP:5678 nếu chưa nginx route)

# Tạo folder mới: "Wecha POS / Auto License"
# Tạo tag mới: "wecha-pos-v4"

# Bắt đầu workflow A
```

---

## 📋 LIÊN HỆ

- **CEO POS-FNB v4**: deploy Wecha POS backend session 2026-05-01 (em — Claude)
- **Letri**: chủ project, Zalo OA owner, có quyền Sheet template + form
- **Phụ thuộc**: container `root-n8n-1` đang chạy + Postgres host port 5433 + DB `phache_pos_db`

---

**Branch git n8n đề xuất**: `feat/n8n-wecha-pos-auto-license` (nếu n8n có git versioning)
**Priority**: MEDIUM — sau khi Letri confirm wizard chạy ổn 5-10 khách đầu thủ công
**Document update**: cập nhật `orchestrator-ceo/TASK_LOG.md` mục `## 🟡 PENDING` khi có blocker
