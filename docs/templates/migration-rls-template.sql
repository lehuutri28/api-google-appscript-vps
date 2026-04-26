-- =============================================================================
-- Migration <NNNN>: Enable RLS for table <table_name>
-- =============================================================================
-- Apply  : Phase <N> of RLS rollout
-- Ref    : docs/plans/2026-04-26-rls-rollout-plan.md
-- Risk   : medium — PHẢI verify TenantInterceptor set app.current_tenant
--          TRƯỚC khi apply. Nếu không set → 0 rows trả về → app chết.
-- Author : <CEO-CX hoặc worker>
-- Date   : YYYY-MM-DD
-- Ticket : <TASK_LOG entry hoặc n/a>
-- =============================================================================

-- PRE-CHECK (chạy trước, không commit vào migration):
-- SELECT column_name FROM information_schema.columns
--   WHERE table_name = '<table_name>' AND column_name = 'tenant_id';
-- → Phải trả về 1 row. Nếu không có tenant_id → DỪNG, thêm column trước.

-- =============================================================================
-- UP — Apply RLS
-- =============================================================================

-- Bước 1: Enable RLS + FORCE (FORCE đảm bảo table owner cũng bị filter)
ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
ALTER TABLE <table_name> FORCE ROW LEVEL SECURITY;

-- Bước 2: Policy tenant isolation (dùng cho mọi role trừ service_role)
CREATE POLICY tenant_isolation_<table_name>
  ON <table_name>
  USING (tenant_id = current_setting('app.current_tenant', true)::text)
  WITH CHECK (tenant_id = current_setting('app.current_tenant', true)::text);

-- Bước 3: Service role bypass (admin tools, n8n, cron, system migrations)
-- QUAN TRỌNG: chỉ dùng role 'service_role' cho system processes,
-- KHÔNG dùng cho user-facing API requests.
CREATE POLICY service_role_bypass_<table_name>
  ON <table_name>
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Bước 4: Verify sau apply (chạy trong cùng transaction hoặc ngay sau)
-- SELECT rowsecurity, forcerowsecurity
--   FROM pg_tables
--   WHERE tablename = '<table_name>';
-- → rowsecurity = true, forcerowsecurity = true

-- SELECT policyname, cmd, qual
--   FROM pg_policies
--   WHERE tablename = '<table_name>';
-- → Phải có 2 policy: tenant_isolation_* và service_role_bypass_*

-- =============================================================================
-- DOWN — Rollback (comment ra, dùng khi cần rollback)
-- =============================================================================

-- ALTER TABLE <table_name> DISABLE ROW LEVEL SECURITY;
-- DROP POLICY IF EXISTS tenant_isolation_<table_name> ON <table_name>;
-- DROP POLICY IF EXISTS service_role_bypass_<table_name> ON <table_name>;

-- Verify rollback:
-- SELECT rowsecurity FROM pg_tables WHERE tablename = '<table_name>';
-- → Phải = false

-- =============================================================================
-- TEST CHECKLIST sau khi apply (chạy trên staging, verify trước production)
-- =============================================================================

-- [ ] CRUD test: Tenant A login → Create/Read/Update/Delete trên <table_name> → OK
-- [ ] Cross-tenant isolation: SET app.current_tenant = 'tenant-A';
--     SELECT COUNT(*) FROM <table_name>;
--     → chỉ thấy rows của Tenant A, không thấy Tenant B
-- [ ] Null tenant test: RESET app.current_tenant;
--     SELECT COUNT(*) FROM <table_name>;
--     → 0 rows (RLS từ chối vì không có context)
-- [ ] Cross-tenant GET: Tenant A request GET /api/v1/<resource>/<id-của-tenant-B>
--     → 404 (không phải 200, không phải 403)
-- [ ] Background jobs (n8n, cron): vẫn chạy được với service_role connection
-- [ ] Admin tools / reports: vẫn thấy đủ data (service_role bypass OK)
-- [ ] Monitor error log 30 phút: không có unexpected "permission denied for table"

-- =============================================================================
-- CROSS-REFERENCE
-- =============================================================================
-- Pattern  : .claude/rules/02-multi-tenant.md Layer 4
-- Registry : docs/plans/MIGRATION_REGISTRY.md (update sau khi apply)
-- Rollout  : docs/plans/2026-04-26-rls-rollout-plan.md
-- =============================================================================
