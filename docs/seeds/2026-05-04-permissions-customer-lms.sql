-- ============================================================
-- Seed permissions cho module customer-lms (Letri 4/5/2026 Phase 1)
-- Apply cùng wave deploy refund Phase 1 + JWT phache (12/5).
--
-- LƯU Ý: Hệ thống permission hiện tại lưu QUYỀN trong cột JSONB
--   roles.permissions (array string). KHÔNG có bảng permissions riêng.
-- → Seed này chỉ DOC list permission codes mới cho convention.
-- → Để gán quyền cho role, dùng UPDATE roles SET permissions = ...
--
-- Tenant: 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f (Vua An Toàn)
-- ============================================================

-- ─── 5 permission codes mới ───
-- customer_lms.deposits.create   — tạo cọc khoá học (phache web + admin/CSKH)
-- customer_lms.deposits.read     — xem danh sách cọc (admin/CSKH)
-- customer_lms.refunds.create    — tạo yêu cầu hoàn cọc (phache web + admin/CSKH)
-- customer_lms.refunds.read      — xem danh sách hoàn cọc (admin/CSKH)
-- customer_lms.refunds.approve   — duyệt + đánh dấu đã chuyển (sếp/quản lý CSKH)

-- ─── Gán cho role admin (giả định slug='admin' hoặc scope='all') ───
-- Letri scope='all' với perm '*' tự động pass mọi check (PermissionsGuard OR logic).
-- Role admin tenant đã có '*' → KHÔNG cần update.

-- ─── Gán cho role 'cskh' (chăm sóc KH) — nếu tồn tại ───
-- KH cần read deposits + read/create/approve refunds
\set ON_ERROR_STOP on
BEGIN;

UPDATE roles
SET permissions = (
  SELECT jsonb_agg(DISTINCT p)
  FROM (
    SELECT jsonb_array_elements_text(permissions) AS p
    UNION
    SELECT 'customer_lms.deposits.read'
    UNION
    SELECT 'customer_lms.refunds.create'
    UNION
    SELECT 'customer_lms.refunds.read'
    UNION
    SELECT 'customer_lms.refunds.approve'
  ) src
)
WHERE tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
  AND slug IN ('cskh', 'customer_service', 'manager', 'quan_ly_cn');

-- ─── Phache service role (đã update ở seed 2026-05-12-create-service-account-phache.sql) ───
-- customer_lms.deposits.create + customer_lms.refunds.create đã thêm vào JSONB phache_web_service.

COMMIT;

-- Verify:
-- SELECT slug, permissions FROM roles
-- WHERE tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
--   AND permissions::text LIKE '%customer_lms%';
