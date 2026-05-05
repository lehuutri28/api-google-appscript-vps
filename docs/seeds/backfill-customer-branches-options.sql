-- ============================================================
-- BACKFILL 14.756 KH vào customer_branches — 3 OPTION
--
-- Letri 29/4 đêm: bảng customer_branches HOÀN TOÀN TRỐNG. 14.756 KH
-- đều "treo" không thuộc CN nào → khi NV CN gọi /customers qua ACL filter
-- → trả 0 row.
--
-- 3 option để Letri chọn (chỉ chạy 1 trong 3):
--
-- Option A: Gán hết về HCM (an toàn nhất, 5 phút)
-- Option B: Theo source (chia online/offline thông minh, 30 phút)
-- Option C: Sếp tự gán qua UI Phase 3 (KHÔNG cần SQL, manual)
--
-- Tenant Vua An Toan: 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f
-- Branch HCM:        f01dc863-4911-478b-beea-55c596f2eda4
-- Branch HN:         9fb65241-ff95-4b85-b0a9-98407c86c6b9
-- Branch DN:         ba59172b-b26a-4d8b-a44b-608636c8fa1e
-- Branch CT:         55551c5b-c9cc-43ec-8641-8f06b2d1d65f
-- Branch NMVAT:      91ea4841-c09e-410a-981a-57749a7dd98f (KHÔNG dùng cho KH bán lẻ)
--
-- ⚠️ KHÔNG chạy file này trực tiếp. Chỉ paste 1 block tương ứng option đã chọn.
-- ============================================================


-- ════════════════════════════════════════════════════════════
-- OPTION A — Gán tất cả 14.756 KH về HCM tạm
-- ════════════════════════════════════════════════════════════
-- Lý do: an toàn, 1 SQL, idempotent. Sếp có thể chỉnh từng KH sau qua UI.
-- Risk: 🟢 LOW. Chỉ INSERT row mới, không UPDATE/DELETE row hiện có.

BEGIN;

-- Snapshot trước
SELECT 'TRƯỚC backfill A' AS step, COUNT(*) AS total_links FROM customer_branches;

INSERT INTO customer_branches (tenant_id, customer_id, branch_id, is_primary, assignment_source, assigned_at)
SELECT
  c.tenant_id,
  c.id,
  'f01dc863-4911-478b-beea-55c596f2eda4'::uuid AS branch_id,
  true AS is_primary,
  'all_branches_default' AS assignment_source,
  NOW()
FROM customers c
WHERE c.is_active = 'true'
  AND c.tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
ON CONFLICT (tenant_id, customer_id, branch_id) DO NOTHING;

-- Verify
SELECT 'SAU backfill A' AS step, COUNT(*) AS total_links,
       COUNT(DISTINCT customer_id) AS unique_customers,
       COUNT(*) FILTER (WHERE branch_id = 'f01dc863-4911-478b-beea-55c596f2eda4'::uuid) AS hcm_count
FROM customer_branches;

DO $$
DECLARE total_kh INT; total_link INT;
BEGIN
  SELECT COUNT(*) INTO total_kh FROM customers WHERE is_active='true' AND tenant_id='2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f';
  SELECT COUNT(DISTINCT customer_id) INTO total_link FROM customer_branches WHERE branch_id='f01dc863-4911-478b-beea-55c596f2eda4'::uuid;
  IF total_link < total_kh THEN
    RAISE EXCEPTION 'Backfill A thiếu % KH (link=%, KH=%)', (total_kh - total_link), total_link, total_kh;
  END IF;
  RAISE NOTICE '✅ Backfill A OK: % KH gán HCM', total_link;
END $$;

COMMIT;
-- Rollback nếu cần:
-- DELETE FROM customer_branches WHERE assignment_source = 'all_branches_default' AND assigned_at::date = CURRENT_DATE;


-- ════════════════════════════════════════════════════════════
-- OPTION B — Theo source thông minh
-- ════════════════════════════════════════════════════════════
-- Lý do: chia logic theo nguồn KH. Online → cả 4 CN. Walk-in → CN gần địa chỉ.
-- Chính xác hơn nhưng phức tạp + cần regex address. Risk: 🟡 MEDIUM.
--
-- Mapping:
-- - shopee/lazada/tiki/zalo/facebook/google/tiktok → online → gán cả 4 CN bán
-- - walk_in → CN gần address (best-effort regex). Nếu không match → HCM
-- - school + Passion Link → HCM (vì TTDT đã xoá)
-- - referral + NULL → HCM mặc định

BEGIN;

SELECT 'TRƯỚC backfill B' AS step, COUNT(*) AS total_links FROM customer_branches;

-- B.1 — KH online: gán cả 4 CN bán (HCM/HN/DN/CT)
WITH online_kh AS (
  SELECT id, tenant_id FROM customers
  WHERE is_active = 'true'
    AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
    AND source IN ('shopee', 'lazada', 'tiki', 'zalo', 'facebook', 'google', 'tiktok')
),
branches_4cn AS (
  SELECT id FROM branches
  WHERE id IN (
    'f01dc863-4911-478b-beea-55c596f2eda4'::uuid, -- HCM
    '9fb65241-ff95-4b85-b0a9-98407c86c6b9'::uuid, -- HN
    'ba59172b-b26a-4d8b-a44b-608636c8fa1e'::uuid, -- DN
    '55551c5b-c9cc-43ec-8641-8f06b2d1d65f'::uuid  -- CT
  )
)
INSERT INTO customer_branches (tenant_id, customer_id, branch_id, is_primary, assignment_source, assigned_at)
SELECT
  k.tenant_id,
  k.id,
  b.id,
  CASE WHEN b.id = 'f01dc863-4911-478b-beea-55c596f2eda4'::uuid THEN true ELSE false END AS is_primary,
  'all_branches_default',
  NOW()
FROM online_kh k CROSS JOIN branches_4cn b
ON CONFLICT (tenant_id, customer_id, branch_id) DO NOTHING;

-- B.2 — KH walk-in: parse address theo từ khoá thành phố
INSERT INTO customer_branches (tenant_id, customer_id, branch_id, is_primary, assignment_source, assigned_at)
SELECT
  c.tenant_id,
  c.id,
  CASE
    WHEN LOWER(c.address) ~ '(hcm|hồ chí minh|ho chi minh|tp\.?hcm|saigon|sài gòn|q\.\s?\d|quận \d|thủ đức|gò vấp|bình thạnh|tân bình|phú nhuận)'
      THEN 'f01dc863-4911-478b-beea-55c596f2eda4'::uuid
    WHEN LOWER(c.address) ~ '(hà nội|ha noi|hn|cầu giấy|đống đa|hai bà trưng|hoàn kiếm|ba đình|tây hồ|long biên|nam từ liêm|thanh xuân)'
      THEN '9fb65241-ff95-4b85-b0a9-98407c86c6b9'::uuid
    WHEN LOWER(c.address) ~ '(đà nẵng|da nang|hải châu|sơn trà|liên chiểu|thanh khê|ngũ hành sơn|cẩm lệ|hoà vang)'
      THEN 'ba59172b-b26a-4d8b-a44b-608636c8fa1e'::uuid
    WHEN LOWER(c.address) ~ '(cần thơ|can tho|ninh kiều|bình thuỷ|cái răng|ô môn|thốt nốt)'
      THEN '55551c5b-c9cc-43ec-8641-8f06b2d1d65f'::uuid
    ELSE 'f01dc863-4911-478b-beea-55c596f2eda4'::uuid -- default HCM nếu parse fail
  END AS branch_id,
  true,
  'bot_address_parse',
  NOW()
FROM customers c
WHERE c.is_active = 'true'
  AND c.tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  AND c.source = 'walk_in'
ON CONFLICT (tenant_id, customer_id, branch_id) DO NOTHING;

-- B.3 — Còn lại (school/referral/NULL/khác): HCM default
INSERT INTO customer_branches (tenant_id, customer_id, branch_id, is_primary, assignment_source, assigned_at)
SELECT
  c.tenant_id,
  c.id,
  'f01dc863-4911-478b-beea-55c596f2eda4'::uuid,
  true,
  'all_branches_default',
  NOW()
FROM customers c
WHERE c.is_active = 'true'
  AND c.tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  AND (c.source IS NULL OR c.source IN ('school', 'referral'))
  AND NOT EXISTS (
    SELECT 1 FROM customer_branches cb
    WHERE cb.customer_id = c.id AND cb.tenant_id = c.tenant_id
  )
ON CONFLICT (tenant_id, customer_id, branch_id) DO NOTHING;

-- Verify
SELECT 'SAU backfill B' AS step,
  COUNT(*) AS total_links,
  COUNT(DISTINCT customer_id) AS unique_customers,
  COUNT(*) FILTER (WHERE branch_id = 'f01dc863-4911-478b-beea-55c596f2eda4'::uuid) AS hcm,
  COUNT(*) FILTER (WHERE branch_id = '9fb65241-ff95-4b85-b0a9-98407c86c6b9'::uuid) AS hn,
  COUNT(*) FILTER (WHERE branch_id = 'ba59172b-b26a-4d8b-a44b-608636c8fa1e'::uuid) AS dn,
  COUNT(*) FILTER (WHERE branch_id = '55551c5b-c9cc-43ec-8641-8f06b2d1d65f'::uuid) AS ct
FROM customer_branches;

DO $$
DECLARE total_kh INT; total_link_unique INT;
BEGIN
  SELECT COUNT(*) INTO total_kh FROM customers WHERE is_active='true' AND tenant_id='2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f';
  SELECT COUNT(DISTINCT customer_id) INTO total_link_unique FROM customer_branches WHERE tenant_id='2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f';
  IF total_link_unique < total_kh THEN
    RAISE EXCEPTION 'Backfill B thiếu % KH (link=%, KH=%)', (total_kh - total_link_unique), total_link_unique, total_kh;
  END IF;
  RAISE NOTICE '✅ Backfill B OK: % KH unique đã gán', total_link_unique;
END $$;

COMMIT;

-- Rollback B:
-- DELETE FROM customer_branches WHERE assignment_source IN ('all_branches_default', 'bot_address_parse') AND assigned_at::date = CURRENT_DATE;


-- ════════════════════════════════════════════════════════════
-- OPTION C — Sếp tự gán qua UI Phase 3 (KHÔNG SQL)
-- ════════════════════════════════════════════════════════════
-- Sau khi UI /admin/customers/operations deploy:
-- 1. Letri login scope=all
-- 2. Vào /admin/customers/operations
-- 3. Filter "Chưa gán CN nào" → 14.756 KH
-- 4. Multi-select theo lô (50/lần) → chọn 1-N CN → "Gán"
-- 5. Tick cờ "Bí mật" + lý do nếu KH cần bảo mật
-- 6. Optional: chọn NV phụ trách (assignedToUserId)
--
-- Effort sếp: ~30-60 phút cho 14.756 KH (300 lô × 5 giây/lô).
-- Hoặc dùng "Bulk Excel import" nếu sếp có file Excel sẵn.
--
-- Em đề xuất: chạy OPTION A trước (5 phút) để 14.756 KH thấy được ở HCM,
-- SAU ĐÓ sếp dùng UI Option C để chỉnh chính xác từng nhóm KH.


-- ════════════════════════════════════════════════════════════
-- VERIFY chung sau backfill (Option A hoặc B)
-- ════════════════════════════════════════════════════════════
SELECT 'Tổng KH active' AS metric, COUNT(*) AS value
FROM customers
WHERE is_active='true' AND tenant_id='2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'

UNION ALL

SELECT 'KH có ít nhất 1 CN', COUNT(DISTINCT customer_id)
FROM customer_branches
WHERE tenant_id='2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'

UNION ALL

SELECT 'KH KHÔNG có CN nào (orphan)',
  COUNT(*) FROM customers c
WHERE is_active='true' AND tenant_id='2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  AND NOT EXISTS (SELECT 1 FROM customer_branches cb WHERE cb.customer_id = c.id);


-- ════════════════════════════════════════════════════════════
-- ROLLBACK toàn bộ backfill (nếu cần)
-- ════════════════════════════════════════════════════════════
-- Chỉ chạy nếu Letri muốn xoá hết link và làm lại:
-- DELETE FROM customer_branches WHERE assignment_source IN ('all_branches_default', 'bot_address_parse');
-- (KHÔNG xoá row có assignment_source='manual' vì đó là sếp tự gán)
