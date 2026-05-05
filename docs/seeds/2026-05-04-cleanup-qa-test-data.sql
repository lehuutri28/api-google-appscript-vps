-- ============================================================
-- Cleanup QA test data tạo ngày 4/5/2026 bởi 4 worker QA Chrome MCP
-- Worker tạo record TEST với prefix `TEST-A-`, `QA2-`, `KKb595fc...`
-- nhưng bị logout giữa chừng nên không kịp xoá.
--
-- Letri SSH WRITE — gõ TAY (rule SSH WRITE phải xin):
--   ssh root@157.10.199.124
--   sudo -u postgres psql pos_db
--   \i /opt/cleanup-qa.sql  (hoặc paste từng đoạn)
--
-- ⚠️ VERIFY trước khi commit:
--   SELECT id, full_name, phone FROM customers WHERE phone='0900111001';
--   SELECT id, name FROM suppliers WHERE name='QA2-NCC-Test';
--   SELECT id, document_number FROM stock_audits WHERE id='b595fc80-2bff-47e2-bb8a-f43988b0ac77';
-- ============================================================

\set ON_ERROR_STOP on

-- Verify trước khi xoá
\echo '=== KH TEST còn ==='
SELECT id, full_name, phone, created_at FROM customers
  WHERE phone IN ('0900111001', '0900000999')
     OR full_name LIKE 'TEST-A-%'
     OR full_name LIKE 'QA2-%'
     OR full_name LIKE 'QA-A-%';

\echo '=== NCC TEST còn ==='
SELECT id, name, code, created_at FROM suppliers
  WHERE name LIKE 'QA2-%' OR name LIKE 'TEST-%';

\echo '=== Phiếu kiểm kho TEST còn ==='
SELECT id, document_number, status FROM stock_audits
  WHERE id IN ('b595fc80-2bff-47e2-bb8a-f43988b0ac77');

-- Cleanup (uncomment sau khi verify):
-- BEGIN;
--   DELETE FROM customers
--     WHERE phone IN ('0900111001', '0900000999')
--        OR full_name LIKE 'TEST-A-%'
--        OR full_name LIKE 'QA2-%'
--        OR full_name LIKE 'QA-A-%';
--
--   DELETE FROM suppliers
--     WHERE name LIKE 'QA2-%' OR name LIKE 'TEST-%';
--
--   DELETE FROM stock_audits
--     WHERE id IN ('b595fc80-2bff-47e2-bb8a-f43988b0ac77');
-- COMMIT;

-- Verify sau xoá:
-- SELECT COUNT(*) FROM customers WHERE phone IN ('0900111001', '0900000999');  -- expect 0
-- SELECT COUNT(*) FROM suppliers WHERE name LIKE 'QA2-%';  -- expect 0
