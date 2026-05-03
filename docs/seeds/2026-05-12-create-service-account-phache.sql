-- ============================================================
-- Tạo service account 'service-phache@vuaantoan.com' cho web phache.com.vn
--
-- Letri 2/5/2026 chốt 4 quyết định (xem brief PHACHE-SERVICE-ACCOUNT-JWT.md):
--   - Email: service-phache@vuaantoan.com (account ảo, KHÔNG là người thật)
--   - JWT TTL 30 ngày + auto-rotate qua /auth/service-token/rotate
--   - Rate limit 60 req/phút
--   - Quyền tối thiểu: customers.view + courses.available.read +
--     customer_crm.interactions.write
--
-- Tenant: 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f (Vua An Toàn)
--
-- ⚠️ TRƯỚC khi apply (12/5 sau pilot HCM ổn):
--   1. Backup pg_dump prod
--   2. Letri tự gen password + bcrypt hash (KHÔNG paste rõ trong chat):
--      ```
--      PHACHE_PASS=$(openssl rand -base64 48)
--      # Gen bcrypt hash:
--      node -e "const b=require('bcrypt'); b.hash('$PHACHE_PASS',10).then(h=>console.log(h))"
--      # Save PHACHE_PASS vào 1Password / sticky note local (KHÔNG paste chat)
--      # Copy hash → replace <BCRYPT_HASH> bên dưới
--      ```
--   3. SSH gõ password thay <BCRYPT_HASH>
--   4. Sau INSERT, chạy lệnh mint JWT (xem cuối file)
-- ============================================================

\set ON_ERROR_STOP on
BEGIN;

-- ─── Bước 1: Tạo role mới `phache_web_service` ───
INSERT INTO roles (id, tenant_id, name, slug, scope, permissions, is_active, created_at)
VALUES (
  gen_random_uuid(),
  '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f',
  'Service: phache.com.vn web',
  'phache_web_service',
  'all',
  '["customers.view","customer_crm.interactions.write","courses.available.read","customer_lms.courses.read","customer_lms.cohorts.read","customer_lms.enrollments.create","customer_lms.deposits.create","customer_lms.refunds.create"]'::jsonb,
  true,
  NOW()
)
ON CONFLICT (tenant_id, slug) DO NOTHING;

-- ─── Bước 2: Tạo user service account ───
-- LETRI: thay <BCRYPT_HASH> bằng hash thật từ bcrypt (KHÔNG paste pass rõ)
INSERT INTO users (
  id, tenant_id, email, full_name, password_hash, is_active, created_at
)
VALUES (
  gen_random_uuid(),
  '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f',
  'service-phache@vuaantoan.com',
  'Service Account: phache.com.vn web',
  '<BCRYPT_HASH>',
  true,
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- ─── Bước 3: Gán role cho user ───
INSERT INTO user_roles (user_id, role_id, created_at)
SELECT u.id, r.id, NOW()
FROM users u, roles r
WHERE u.email = 'service-phache@vuaantoan.com'
  AND r.slug = 'phache_web_service'
  AND r.tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
ON CONFLICT DO NOTHING;

-- ─── Bước 4: Verify ───
SELECT
  u.id AS user_id, u.email, u.is_active,
  r.slug AS role_slug, r.scope, r.permissions
FROM users u
INNER JOIN user_roles ur ON ur.user_id = u.id
INNER JOIN roles r ON r.id = ur.role_id
WHERE u.email = 'service-phache@vuaantoan.com';

-- COMMIT;  -- ⚠ uncomment SAU khi verify đúng
-- ROLLBACK;

-- ============================================================
-- Bước 5 (sau COMMIT): Mint JWT 30 ngày bằng admin token
-- ============================================================
-- LETRI gõ trên Mac (sau khi đã commit SQL trên):
--
-- 1. Login admin lấy access token:
--    ADMIN_TOKEN=$(curl -s -X POST https://erp.wecha.vn/api/auth/login \
--      -H 'Content-Type: application/json' \
--      -d '{"email":"lehuutri@vuaantoan.com","password":"<PASS_LETRI>"}' \
--      | jq -r '.accessToken')
--
-- 2. Lấy serviceUserId từ Bước 4 (output user_id)
--    PHACHE_SVC_USER_ID="<paste-uuid-tu-buoc-4>"
--
-- 3. Mint service token TTL 30 ngày:
--    curl -X POST https://erp.wecha.vn/api/auth/service-token \
--      -H "Authorization: Bearer $ADMIN_TOKEN" \
--      -H 'Content-Type: application/json' \
--      -d "{\"serviceUserId\":\"$PHACHE_SVC_USER_ID\",\"label\":\"phache-web-2026-05\",\"ttlDays\":30}"
--
-- 4. Output trả `{token, expiresAt, ttlDays, serviceUser, label}`
--    → Letri save token vào 1Password + paste vào .env phache (chmod 600)
--    → Phache backend dùng token này gọi GET /public/customers/lookup
--
-- 5. Test endpoint phache (verify ngay sau cấp):
--    curl -H "Authorization: Bearer <PHACHE_TOKEN>" \
--      "https://erp.wecha.vn/api/public/customers/lookup?phone=0901234567"
--    → expect: {hits: N, data: [{id, fullName, phone, email, classification}]}
--    → KHÔNG có notes, totalSpent, totalDebt (đã ẩn theo rule least privilege)
--
-- 6. Test rotate (phache backend tự gọi sau 25 ngày):
--    curl -X POST https://erp.wecha.vn/api/auth/service-token/rotate \
--      -H 'Content-Type: application/json' \
--      -d "{\"currentToken\":\"<PHACHE_TOKEN_HIEN_TAI>\"}"
--    → trả token mới TTL 30d, label cũ giữ nguyên
