-- ============================================================
-- 2 Promotion BIRTHDAY (Letri 2/5/2026 chốt Phase B birthday auto-greeting):
--   - BIRTHDAY-TRA: giảm 5% mua trà các loại
--   - BIRTHDAY-COURSE: giảm 10% khoá học
--   - Máy móc / SP khác: KHÔNG giảm (không tạo promotion)
--
-- Tenant: 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f (Vua An Toàn)
--
-- ⚠️ TRƯỚC khi apply:
--   1. Backup pg_dump (đã có pre-pilot)
--   2. Verify category UUID của "Trà các loại" + "Khoá học" trên prod
--   3. Replace placeholder <UUID_CATEGORY_TRA> + <UUID_CATEGORY_COURSE>
--      bằng UUID thật từ query bên dưới
-- ============================================================

-- BƯỚC 0 — query lấy UUID category (paste để copy UUID, KHÔNG run INSERT ngay)
-- SELECT id, name, slug FROM categories
-- WHERE tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
--   AND deleted_at IS NULL
--   AND (LOWER(name) LIKE '%trà%' OR LOWER(name) LIKE '%course%' OR LOWER(name) LIKE '%khoá%')
-- ORDER BY name;

\set ON_ERROR_STOP on
BEGIN;

-- ============ BIRTHDAY-TRA: 5% trà các loại ============
INSERT INTO promotions (
  id, tenant_id, name, code, type,
  discount_value, max_discount, min_order_amount,
  usage_limit, used_count,
  apply_to, apply_ids, channels,
  is_active
) VALUES (
  gen_random_uuid(),
  '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f',
  'Sinh nhật KH — Trà các loại 5%',
  'BIRTHDAY-TRA',
  'percent_discount',
  '5',                        -- 5%
  '500000',                   -- max giảm 500k/đơn (chống abuse SP giá cao)
  '0',                        -- không min order
  NULL,                       -- không giới hạn lượt (mỗi KH 1 lần qua other logic)
  '0',
  'category',                 -- chỉ áp cho category trà
  '["<UUID_CATEGORY_TRA>"]'::jsonb,  -- ⚠ REPLACE bằng UUID thật
  '["offline","online"]'::jsonb,
  true
) ON CONFLICT DO NOTHING;

-- ============ BIRTHDAY-COURSE: 10% khoá học ============
INSERT INTO promotions (
  id, tenant_id, name, code, type,
  discount_value, max_discount, min_order_amount,
  usage_limit, used_count,
  apply_to, apply_ids, channels,
  is_active
) VALUES (
  gen_random_uuid(),
  '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f',
  'Sinh nhật KH — Khoá học pha chế 10%',
  'BIRTHDAY-COURSE',
  'percent_discount',
  '10',                       -- 10%
  '2000000',                  -- max giảm 2M (khoá học giá cao)
  '0',
  NULL,
  '0',
  'category',
  '["<UUID_CATEGORY_COURSE>"]'::jsonb,  -- ⚠ REPLACE bằng UUID thật
  '["offline","online"]'::jsonb,
  true
) ON CONFLICT DO NOTHING;

-- Verify
SELECT code, name, discount_value, apply_to, apply_ids, is_active
FROM promotions
WHERE tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  AND code IN ('BIRTHDAY-TRA', 'BIRTHDAY-COURSE');

-- COMMIT;  -- ⚠ uncomment sau khi verify đúng
-- ROLLBACK;
