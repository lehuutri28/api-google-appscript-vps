-- ============================================================
-- Import customer_branches từ Excel "customer_branches_backfill.xlsx"
--
-- Bối cảnh: Letri 1/5/2026 chốt phương án Option D (phân theo TỈNH).
-- Session Claude xlsx khác trả file kết quả → Letri upload Mac.
-- Opus CEO chạy SQL này để INSERT vào prod.
--
-- Quy trình 5 bước (Opus CEO làm sau khi Letri đưa file):
--   1. Convert xlsx → CSV (sheet `assignment` → file customer_branches_backfill.csv)
--   2. SCP CSV lên prod /tmp/
--   3. Backup pg_dump (Letri tự gõ YES BACKUP)
--   4. Chạy file này (psql -f) — wrap trong BEGIN/COMMIT, có rollback nếu lỗi
--   5. Verify count khớp với report của Letri
--
-- ⚠️ CSV format yêu cầu cột (header):
--   customer_id,branch_id,branch_code,source_province,assignment_source
-- (branch_id = UUID, branch_code = HCM/HN/DN/CT, các row needs_manual_review để branch_id RỖNG)
-- ============================================================

\set ON_ERROR_STOP on

BEGIN;

-- ─── Bước 1: tạo bảng tạm ───
CREATE TEMP TABLE _staging_customer_branches (
  customer_id        UUID,
  branch_id          UUID,             -- có thể NULL (needs_manual_review)
  branch_code        VARCHAR(20),
  source_province    VARCHAR(100),
  assignment_source  VARCHAR(50)
);

-- ─── Bước 2: load CSV ───
-- Trên prod chạy:
--   \copy _staging_customer_branches FROM '/tmp/customer_branches_backfill.csv' WITH CSV HEADER NULL ''
\copy _staging_customer_branches FROM '/tmp/customer_branches_backfill.csv' WITH CSV HEADER NULL ''

-- ─── Bước 3: snapshot trước ───
SELECT 'TRƯỚC import' AS step,
  (SELECT COUNT(*) FROM customer_branches) AS existing_links,
  (SELECT COUNT(*) FROM _staging_customer_branches) AS staged_rows,
  (SELECT COUNT(*) FROM _staging_customer_branches WHERE branch_id IS NOT NULL) AS will_insert,
  (SELECT COUNT(*) FROM _staging_customer_branches WHERE branch_id IS NULL) AS needs_manual_review;

-- ─── Bước 4: validate UUID nhánh hợp lệ (chống typo) ───
DO $$
DECLARE invalid_branch INT;
BEGIN
  SELECT COUNT(*) INTO invalid_branch
  FROM _staging_customer_branches s
  WHERE s.branch_id IS NOT NULL
    AND s.branch_id NOT IN (
      'f01dc863-4911-478b-beea-55c596f2eda4',  -- HCM
      '9fb65241-ff95-4b85-b0a9-98407c86c6b9',  -- HN
      'ba59172b-b26a-4d8b-a44b-608636c8fa1e',  -- DN
      '55551c5b-c9cc-43ec-8641-8f06b2d1d65f'   -- CT
    );
  IF invalid_branch > 0 THEN
    RAISE EXCEPTION 'STOP: % row có branch_id KHÔNG nằm trong 4 CN bán lẻ (HCM/HN/DN/CT). Có thể sai NMVAT (factory) — kiểm tra lại file Excel.', invalid_branch;
  END IF;
END $$;

-- ─── Bước 5: validate customer_id tồn tại ───
DO $$
DECLARE missing_customer INT;
BEGIN
  SELECT COUNT(*) INTO missing_customer
  FROM _staging_customer_branches s
  LEFT JOIN customers c ON c.id = s.customer_id
    AND c.tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  WHERE c.id IS NULL;
  IF missing_customer > 0 THEN
    RAISE EXCEPTION 'STOP: % row có customer_id không tồn tại trong tenant Vua An Toàn.', missing_customer;
  END IF;
END $$;

-- ─── Bước 6: INSERT customer_branches (skip needs_manual_review) ───
INSERT INTO customer_branches (
  tenant_id, customer_id, branch_id, is_primary,
  assignment_source, assigned_at
)
SELECT
  '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'::uuid,
  s.customer_id,
  s.branch_id,
  true AS is_primary,
  s.assignment_source,
  NOW()
FROM _staging_customer_branches s
WHERE s.branch_id IS NOT NULL
ON CONFLICT (tenant_id, customer_id, branch_id) DO NOTHING;

-- ─── Bước 7: verify sau import ───
SELECT 'SAU import' AS step,
  branch_id,
  COUNT(*) AS link_count,
  COUNT(DISTINCT customer_id) AS unique_customers
FROM customer_branches
WHERE tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
GROUP BY branch_id
ORDER BY link_count DESC;

-- ─── Bước 8: report needs_manual_review (sếp gán qua UI Phase 3) ───
SELECT 'NEEDS MANUAL REVIEW' AS step,
  source_province,
  COUNT(*) AS count
FROM _staging_customer_branches
WHERE branch_id IS NULL
GROUP BY source_province
ORDER BY count DESC
LIMIT 30;

-- COMMIT;  -- ⚠️ uncomment SAU KHI verify PASS, hoặc ROLLBACK nếu sai
-- ROLLBACK;
