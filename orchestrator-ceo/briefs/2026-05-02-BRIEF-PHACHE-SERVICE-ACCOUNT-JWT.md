# BRIEF — Service Account JWT cho phache.com.vn truy cập ERP API

**Người brief**: Opus CEO ERP (session 2/5/2026)
**Người duyệt**: Letri
**Người triển khai**: Opus CEO ERP (em làm — đây là task em nợ trước 11/5)
**Người dùng cuối**: CEO phache (session khác) — gọi API qua HTTPS
**Ngày**: 2026-05-02 — chuẩn bị sớm, deploy sau pilot HCM 6-11/5

## 🎯 Mục tiêu

Cấp 1 user "service account" cho website phache.com.vn gọi 3 nhóm endpoint ERP để (a) auto-fill form đăng ký KH bằng SĐT, (b) push lead từ form web về CRM, (c) lấy danh sách khoá học hiển thị trên web.

KHÔNG dùng admin token. KHÔNG paste secret trong chat (rule 2). Service account = quyền tối thiểu, audit log đầy đủ.

## 🔐 Service account thiết kế

| Field | Giá trị |
|-------|---------|
| email | `service-phache@vuaantoan.com` (placeholder, không là người thật) |
| full_name | `Service Account: phache.com.vn web` |
| tenant_id | `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f` (Vua An Toàn) |
| role | `phache_web_service` (role mới, scope='all' nhưng perm rất hạn chế) |
| password | random 64 ký tự — KHÔNG paste chat. Letri tự gen `openssl rand -base64 48` trên Mac |
| JWT TTL | **dài hạn 365 ngày** (token rotate hàng năm thay vì 1h như user thường) |
| Rate limit | 100 req/phút per IP (config NestJS Throttler) |

## 🎯 Permissions tối thiểu

Role `phache_web_service` chỉ có 4 perm:

```json
[
  "customers.view",                  // tra cứu KH theo SĐT
  "customers.create",                // tạo customer mới khi lead chuyển đổi
  "customer_crm.interactions.write", // ghi interaction "lead-from-website"
  "courses.available.read"           // list khoá học public
]
```

**KHÔNG cấp:**
- ❌ `customers.delete`, `customers.export` (data leak)
- ❌ `orders.*` (không ai bán hàng qua phache web)
- ❌ `inventory.*`, `manufacturing.*`, `suppliers.*` (NL/cost bí mật)
- ❌ `users.*`, `roles.*`, `settings.*` (admin only)
- ❌ `customers.view_debt`, `customers.view_secret` (PII nhạy cảm)

## ✅ STATUS UPDATE 3/5/2026 — Em đã code xong (sớm 1 ngày so với deadline 4-5/5)

| Việc | Commit | Trạng thái |
|------|--------|-----------|
| Endpoint `/auth/service-token` (admin mint) | `9d3c55a` n8n/005 | ✅ DONE — code offline, chưa deploy |
| Endpoint `/auth/service-token/rotate` (phache tự rotate) | `9d3c55a` | ✅ DONE |
| AdminGuard verify scope='all' | `9d3c55a` | ✅ DONE |
| ServiceTokenGuard verify kind='service' | `646217b` | ✅ DONE |
| Endpoint `/public/customers/lookup` (Blocker 2 fix) | `646217b` | ✅ DONE |
| Verify Blocker 1 `/courses/available` | — | ✅ PASS không cần code (đã filter tenantId+branchId, KHÔNG trả costPrice) |
| SQL skeleton tạo service user | `4c9cae9` chore-branch | ✅ DONE — `docs/seeds/2026-05-12-create-service-account-phache.sql` |
| Deploy + cấp JWT lần đầu | — | ⏳ 12/5 sau pilot HCM ổn |

## 🔒 2 BLOCKER cần xử lý trước cấp JWT

### Blocker 1 — Endpoint `/courses/available` hiện yêu cầu JWT scope='all'

**Vấn đề**: phache web nếu gọi với JWT service account scope hạn chế, có thể bị filter sai (vì code hiện đoán scope='all' = admin → bypass tenantId filter).

**Verify cần làm**:
```bash
# Trên Mac sau khi cấp JWT:
curl -H "Authorization: Bearer $PHACHE_JWT" \
  "https://erp.wecha.vn/api/courses/available?branch_id=f01dc863-..."
```
- Phải trả list khoá học của Vua An Toàn (KHÔNG leak khoá học tenant khác)
- KHÔNG trả costPrice, supplierCost (chỉ price hiển thị web)

**Fix nếu fail**: Sửa `courses.service.getAvailableCourses` thêm filter `tenantId` mạnh + ẩn `costPrice` cho non-admin.

### Blocker 2 — `/customers?search=` leak PII (notes, totalSpent, totalDebt...) — ✅ FIXED bằng endpoint riêng `/public/customers/lookup`

**Vấn đề tiềm ẩn**: Service account scope='all' = thấy HẾT 14.756 KH của Vua An Toàn (không filter branch). Đây là design intent (phache cần tra SĐT toàn bộ) nhưng cần audit log MỖI lần phache gọi.

**Verify cần làm**:
```bash
curl -H "Authorization: Bearer $PHACHE_JWT" \
  "https://erp.wecha.vn/api/customers?search=0901234567&limit=5"
```
- Phải trả max 5 KH match SĐT
- Response KHÔNG chứa `secretReason`, `assignedToUserId` (PII Manager-only)

**Fix nếu fail**: Sửa `customers.service.findAll` add output filter ẩn cột bí mật cho non-Manager (kiểm `actor.permissions.includes('customers.view_secret')`).

## 📋 Bước triển khai (Opus CEO ERP làm sau pilot 11/5)

### Bước 1 — Tạo role + user trên prod (5 phút)

Letri tự gen password trên Mac (KHÔNG paste chat):
```bash
PHACHE_PASS=$(openssl rand -base64 48)
echo "$PHACHE_PASS" | pbcopy   # copy vào clipboard
# Lưu password vào 1Password / .env local
```

SQL paste trên VPS (Letri SSH gõ password thay `<PASTE-PHACHE-PASS>`):
```sql
-- Tạo role
INSERT INTO roles (id, tenant_id, name, slug, scope, permissions, is_active)
VALUES (
  gen_random_uuid(),
  '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f',
  'Service: phache.com.vn web',
  'phache_web_service',
  'all',
  '["customers.view","customers.create","customer_crm.interactions.write","courses.available.read"]'::jsonb,
  true
);

-- Tạo user service account (password bcrypt)
-- Letri chạy node script gen bcrypt hash từ PHACHE_PASS, paste vào đây
INSERT INTO users (id, tenant_id, email, full_name, password_hash, is_active, created_at)
VALUES (
  gen_random_uuid(),
  '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f',
  'service-phache@vuaantoan.com',
  'Service Account: phache.com.vn',
  '<BCRYPT_HASH_LETRI_GEN>',
  true,
  NOW()
);

-- Gán role
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r
WHERE u.email = 'service-phache@vuaantoan.com'
  AND r.slug = 'phache_web_service';
```

### Bước 2 — Mint JWT 365 ngày (1 lệnh trên VPS)

```bash
# Em (Opus) cần thêm endpoint /auth/service-token (POST) cho admin mint long-lived token
# Hoặc dùng node script đặc biệt:
ssh root@157.10.199.124
cd /opt/pos-system/apps/api
node -e "
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET;
const token = jwt.sign(
  { sub: '<USER_ID_phache>', tenantId: '2eb99a91-...', email: 'service-phache@vuaantoan.com' },
  SECRET,
  { expiresIn: '365d' }
);
console.log(token);
" >> /tmp/phache-jwt.txt
chmod 600 /tmp/phache-jwt.txt
# Letri scp về Mac, copy token + xoá file ngay
```

### Bước 3 — Verify 2 blocker (curl test)

Letri chạy 2 curl ở mục Blocker trên. PASS cả 2 → cấp token cho CEO phache. FAIL → fix code → redeploy → test lại.

### Bước 4 — Bàn giao token cho CEO phache

KHÔNG paste token vào chat. Letri:
1. Mở 1Password / sticky note local
2. Paste token vào `WECHA_ERP_API_KEY=...` của file `.env` phache backend
3. SCP `.env` lên hosting Mat Bao (chmod 600)
4. CEO phache xác nhận test endpoint OK

### Bước 5 — Audit log truy cập

Trong 7 ngày đầu, em monitor `warehouse_access_log` + `customer_audit_log` xem có request nào lạ từ IP phache không. Nếu thấy:
- Gọi endpoint không cấp quyền → 403 đúng
- Gọi nhiều `/customers?search=` quá → tăng rate limit hoặc nghi ngờ scrape

## 🔁 Token rotation

- Mỗi 365 ngày: gen token mới + thay vào `.env` phache + revoke token cũ
- Có sự cố leak: revoke ngay (xoá user `is_active=false` → JWT vẫn valid nhưng JwtAuthGuard fail vì user inactive)

## 📅 Timeline

| Ngày | Việc |
|------|------|
| 2-5/5 | Em soạn xong spec này (DONE) — Letri review |
| 6-11/5 | Pilot HCM ổn định + soak |
| 11-12/5 | Em cấp JWT theo bước 1-4 + verify 2 blocker |
| 13/5+ | CEO phache wire vào Phase A code |

## 🛡️ Memory rules tuân thủ

- ⭐⭐⭐ rule 2: KHÔNG paste password/JWT trong chat — Letri tự gõ
- ⭐⭐⭐ rule 38: Security PHẢI hỏi Letri trước — đây là spec, anh duyệt mới triển khai
- ⭐⭐⭐ rule 9: SSH WRITE cần Letri OK — bước 1+2 anh tự gõ
- ⭐ rule 53: HYBRID deploy — chỉ INSERT role+user mới, KHÔNG sửa role cũ

## ✅ 4 quyết định Letri chốt 2/5/2026

| # | Câu hỏi | Quyết định | Lý do |
|---|---------|-----------|-------|
| 1 | Email service account | `service-phache@vuaantoan.com` | Cùng tenant Vua An Toàn, không cần đổi config DB |
| 2 | JWT TTL | **30 ngày + auto-rotate** | Letri "auto càng sớm càng tốt" — ngắn an toàn hơn, web phache tự fetch token mới |
| 3 | Mint token | **Endpoint chính thức `/auth/service-token`** | Reusable cho mọi service account tương lai (HRM, DMS...) |
| 4 | Rate limit | **60 req/phút** | 1 req/giây trung bình, đủ cho form submit bình thường, chống bot scrape |

## 🧪 cURL test sample (post-deploy 12/5)

```bash
# 1. Login admin lấy token (Letri tự gõ password)
ADMIN_TOKEN=$(curl -s -X POST https://erp.wecha.vn/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"lehuutri@vuaantoan.com","password":"<PASS_LETRI>"}' \
  | jq -r '.accessToken')

# 2. Mint JWT 30 ngày cho service-phache (Letri lấy serviceUserId từ SQL Bước 4)
PHACHE_SVC_USER_ID="<paste-uuid>"
curl -X POST https://erp.wecha.vn/api/auth/service-token \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"serviceUserId\":\"$PHACHE_SVC_USER_ID\",\"label\":\"phache-web-2026-05\",\"ttlDays\":30}"
# → trả {token, expiresAt, ttlDays, serviceUser, label}

# 3. Test /public/customers/lookup với token vừa mint
PHACHE_TOKEN="<paste-token-tu-buoc-2>"
curl -H "Authorization: Bearer $PHACHE_TOKEN" \
  "https://erp.wecha.vn/api/public/customers/lookup?phone=0901234567"
# → expect: {hits, data: [{id, fullName, phone, email, classification}]}
# → KHÔNG có notes, totalSpent, totalDebt (PII đã ẩn theo least privilege)

# 4. Test rotate (phache tự gọi sau 25 ngày, hoặc test ngay)
curl -X POST https://erp.wecha.vn/api/auth/service-token/rotate \
  -H 'Content-Type: application/json' \
  -d "{\"currentToken\":\"$PHACHE_TOKEN\"}"
# → trả token mới TTL 30d, label cũ giữ nguyên

# 5. Test rate limit: gọi 70 lần liên tiếp /public/customers/lookup
for i in {1..70}; do
  curl -s -o /dev/null -w "%{http_code}\n" \
    -H "Authorization: Bearer $PHACHE_TOKEN" \
    "https://erp.wecha.vn/api/public/customers/lookup?phone=test$i"
done | sort | uniq -c
# → expect: ~60 request 200, ~10 request 429 (Throttled — Letri chốt 60/phút)

# 6. Test bảo mật: gửi token user thường (KHÔNG service) → 401
USER_TOKEN=$ADMIN_TOKEN
curl -H "Authorization: Bearer $USER_TOKEN" \
  "https://erp.wecha.vn/api/public/customers/lookup?phone=0901234567"
# → expect: 401 'Endpoint này chỉ cho service account (kind="service")'
```

→ Chạy script tự động: `./scripts/test-phache-endpoints.sh` (em sẽ tạo)

---

## 🔧 Phần thêm: Endpoint `/auth/service-token` mint token (admin-only)

```typescript
// apps/api/src/modules/auth/auth.controller.ts
@Post('service-token')
@UseGuards(JwtAuthGuard, AdminGuard)  // chỉ admin scope='all' mint được
async mintServiceToken(@Body() dto: MintServiceTokenDto, @Request() req) {
  // dto: { serviceUserId, ttlDays = 30, label }
  return this.authService.mintLongLivedToken(dto.serviceUserId, dto.ttlDays, dto.label);
}
```

**Auto-rotate flow:**
- Web phache backend mỗi 25 ngày (5 ngày trước expire) gọi `POST /auth/service-token/rotate` với token hiện tại
- ERP verify token còn valid + còn quyền `service_token.rotate` → mint token mới TTL 30d → invalidate token cũ sau 6h grace period
- Web phache cập nhật `WECHA_ERP_API_KEY` trong `.env` qua hook reload

→ Letri KHÔNG cần làm gì sau lần cấp đầu tiên (11/5).

## 📅 Timeline updated

| Ngày | Việc | Người làm |
|------|------|-----------|
| 2/5 | Spec này (DONE) | Em |
| 3-5/5 | Em code endpoint `/auth/service-token` + AdminGuard + service `mintLongLivedToken` + rotate logic | Em (offline, không deploy ngay) |
| 6-11/5 | Pilot HCM ổn định | Letri smoke |
| 12/5 | Em deploy + cấp JWT lần đầu cho phache (Letri SSH gõ password) | Em + Letri |
| 13/5+ | CEO phache wire vào Phase A | CEO phache |
| Hàng tháng auto | Phache backend tự rotate token | Tự động |
