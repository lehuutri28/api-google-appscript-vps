# RLS Rollout Plan — 20 bảng nghiệp vụ chính

> Date: 2026-04-26 | Branch: chore/reorg-v3 | Owner: worker-sonnet-4-6
> Migration range: 0070–0089 (claim trước trong MIGRATION_REGISTRY.md)
> Template: `docs/templates/migration-rls-template.sql`
> Risk: medium-high — chỉ apply sau khi verify pre-condition bên dưới

---

## Pre-condition BẮT BUỘC (verify trước khi enable RLS bất kỳ bảng nào)

| # | Check | Cách verify | Fail → hành động |
|---|-------|-------------|-----------------|
| P1 | TenantInterceptor/Middleware set `app.current_tenant` mỗi request | Grep: `set_config.*app.current_tenant` trong `apps/api/src/` | Implement `withTenantContext()` trước (xem rule 02-multi-tenant.md Layer 4) |
| P2 | Service role bypass policy sẽ bảo vệ admin tools, n8n, cron | Verify service account dùng role `service_role` | Đổi connection string admin tools nếu cần |
| P3 | Staging test 24h trước mỗi phase | Staging environment hoạt động | Báo Letri nếu chưa có staging |
| P4 | Backup DB trước mỗi migration | `ls /opt/backups/ | tail -3` — phải có backup < 1h | Chạy backup script manual |

⚠️ **Nếu P1 FAIL: RLS enable sẽ block TOÀN BỘ query vì `app.current_tenant` = NULL → 0 rows trả về → app chết.**

---

## Bảng 20 bảng nghiệp vụ — phân loại theo phase

> Assumption về `tenant_id`: dựa trên rule 02 + multi-tenant audit (87.9% OK). Cần verify thực tế bằng `\d+ <table_name>` trên psql trước khi apply.

### Phase 1 — Financial high-risk (5 bảng) — Migration 0070–0074

| # | Bảng | Schema file (cần verify) | tenant_id | Migration # | Priority |
|---|------|--------------------------|-----------|-------------|----------|
| 1 | `orders` | `apps/api/src/database/schema/orders.ts` | ✅ Likely có | 0070 | P1 — Doanh thu |
| 2 | `order_items` | `apps/api/src/database/schema/order-items.ts` | ✅ Likely có | 0071 | P1 — Chi tiết đơn hàng |
| 3 | `payments` | `apps/api/src/database/schema/payments.ts` | ✅ Likely có | 0072 | P1 — Thanh toán |
| 4 | `invoices` | `apps/api/src/database/schema/invoices.ts` | ❓ Cần verify | 0073 | P1 — Hoá đơn TT99 |
| 5 | `audit_logs` | `apps/api/src/database/schema/audit-logs.ts` | ❓ Cần verify | 0074 | P1 — Ghi nhật ký an ninh |

**Test plan Phase 1:**
- CRUD test: Tenant A login → tạo order → thấy order → OK
- Cross-tenant test: Tenant A context → `SELECT COUNT(*) FROM orders` → chỉ thấy của Tenant A
- Leak test: Tenant A request `GET /orders/<id-của-tenant-B>` → 404 (không phải 403, không phải 200)
- Background job test (n8n, cron): vẫn chạy được với service_role bypass
- Rollback: `ALTER TABLE <table> DISABLE ROW LEVEL SECURITY; DROP POLICY IF EXISTS ...`

**Verify 24h trước Phase 2:**
- Monitor error log: không có `permission denied for table` ngoài expected cross-tenant block
- Kiểm tra báo cáo tổng hợp: admin reports vẫn chạy đúng số

---

### Phase 2 — Operations (10 bảng) — Migration 0075–0084

| # | Bảng | Schema file (cần verify) | tenant_id | Migration # | Ghi chú |
|---|------|--------------------------|-----------|-------------|---------|
| 6 | `customers` | `apps/api/src/database/schema/customers.ts` | ✅ Likely có | 0075 | CRM data |
| 7 | `products` | `apps/api/src/database/schema/products.ts` | ✅ Likely có | 0076 | Catalog tenant-specific |
| 8 | `categories` | `apps/api/src/database/schema/categories.ts` | ❓ Có thể global | 0077 | Nếu category là global lookup → skip RLS |
| 9 | `inventory` | `apps/api/src/database/schema/inventory.ts` | ✅ Likely có | 0078 | Tồn kho |
| 10 | `warehouses` | `apps/api/src/database/schema/warehouses.ts` | ✅ Likely có | 0079 | Kho hàng (4-tier hierarchy) |
| 11 | `stock_documents` | `apps/api/src/database/schema/stock-documents.ts` | ✅ Likely có | 0080 | Phiếu nhập/xuất |
| 12 | `suppliers` | `apps/api/src/database/schema/suppliers.ts` | ✅ Likely có | 0081 | Nhà cung cấp |
| 13 | `purchase_orders` | `apps/api/src/database/schema/purchase-orders.ts` | ✅ Likely có | 0082 | Đơn mua hàng |
| 14 | `returns` | `apps/api/src/database/schema/returns.ts` | ❓ Cần verify | 0083 | Đổi trả |
| 15 | `warranties` | `apps/api/src/database/schema/warranties.ts` | ❓ Cần verify | 0084 | Bảo hành |

**Test plan Phase 2:**
- Inventory check cross-tenant: Tenant A không thấy tồn kho Tenant B
- Warehouse hierarchy: kho SX/bán/dạy filter đúng theo tenant
- Stock document: phiếu xuất kho chỉ thấy trong tenant tạo phiếu
- Supplier cross-tenant: nhà cung cấp không leak giữa franchise branches

**Note đặc biệt `categories`:**
- Nếu `categories` là global (dùng chung toàn hệ thống lookup) → KHÔNG enable RLS
- Nếu tenant custom category → enable RLS bình thường
- Verify: `SELECT DISTINCT tenant_id FROM categories LIMIT 10` — nếu NULL → global, skip RLS

---

### Phase 3 — Marketing + HR + AI (5 bảng) — Migration 0085–0089

| # | Bảng | Schema file (cần verify) | tenant_id | Migration # | Ghi chú |
|---|------|--------------------------|-----------|-------------|---------|
| 16 | `promotions` | `apps/api/src/database/schema/promotions.ts` | ✅ Likely có | 0085 | Campaign discount |
| 17 | `campaigns` | `apps/api/src/database/schema/campaigns.ts` | ✅ Likely có | 0086 | Marketing campaigns |
| 18 | `hr_employees` | `apps/api/src/database/schema/hr-employees.ts` | ✅ Likely có | 0087 | PII — cần RLS đặc biệt |
| 19 | `knowledge_nodes` | `apps/api/src/database/schema/knowledge-nodes.ts` | ❓ Cần verify | 0088 | RAG knowledge base |
| 20 | `manufacturing_orders` | `apps/api/src/database/schema/manufacturing-orders.ts` | ✅ Likely có | 0089 | Lệnh sản xuất |

**Note đặc biệt `hr_employees`:**
- PII data (CCCD, lương, địa chỉ) — NĐ 13/2023 yêu cầu mã hoá + access control
- Sau RLS: thêm check row-level permission (chỉ HR role thấy salary columns)
- Consider column-level encryption cho `salary`, `cccd_number`

**Note đặc biệt `knowledge_nodes`:**
- Nếu knowledge base dùng chung toàn tenant (global FAQ) → KHÔNG enable RLS
- Nếu mỗi tenant có knowledge base riêng (franchise-specific) → enable RLS
- Verify với Letri về business logic trước khi apply 0088

---

## Timeline rollout

```
Day 1  — Phase 1 apply (staging) → monitor 4h → deploy production → monitor 20h
Day 2  — Verify Phase 1 OK → Phase 2 apply (staging) → monitor 4h → deploy production → monitor 20h
Day 3  — Verify Phase 2 OK → Phase 3 apply (staging) → monitor 4h → deploy production
         Verify toàn bộ 20 bảng
```

**Total estimate: 3 ngày làm việc (1 phase/ngày + 24h verify)**

---

## Risk matrix

| Risk | Mức | Mitigation |
|------|-----|------------|
| `app.current_tenant` chưa set → block toàn bộ query | HIGH | Verify P1 trước khi enable bất kỳ bảng nào |
| Background jobs không có tenant context → fail | MEDIUM | Verify service_role bypass policy hoạt động |
| Categories là global nhưng enable RLS → admin không thấy | MEDIUM | Verify categories có tenant_id chưa trước 0077 |
| Migration số bị trùng nếu CEO khác apply cùng lúc | MEDIUM | Claim 0070-0089 trong MIGRATION_REGISTRY.md ngay |
| Staging không cover edge case → production bug | LOW | Test 24h/phase, có rollback script sẵn |

---

## Rollback procedure (cho mỗi bảng)

```sql
-- Rollback 1 bảng (ví dụ: orders)
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_orders ON orders;
DROP POLICY IF EXISTS service_role_bypass_orders ON orders;

-- Verify rollback OK
SELECT rowsecurity FROM pg_tables WHERE tablename = 'orders';
-- Phải = false
```

**Thứ tự rollback:** Phase 3 → Phase 2 → Phase 1 (ngược lại rollout)

---

## Checklist "sẵn sàng apply"

Trước mỗi phase:

- [ ] P1-P4 pre-conditions đã verify
- [ ] Backup DB < 1h đã tồn tại
- [ ] Migration số đã claim trong MIGRATION_REGISTRY.md
- [ ] Staging test CRUD + cross-tenant pass
- [ ] service_role bypass test pass (n8n, admin tools)
- [ ] Rollback script đã có và test rollback thành công trên staging
- [ ] Letri OK deploy phase này

---

## Tham chiếu

- RLS pattern: `.claude/rules/02-multi-tenant.md` Layer 4
- Migration template: `docs/templates/migration-rls-template.sql`
- Migration registry: `docs/plans/MIGRATION_REGISTRY.md` (số tiếp theo: 0070)
- Gap analysis C3: `docs/plans/2026-04-26-system-completion-plan.md`
- Multi-tenant audit: `docs/multi-tenant-audit.md`
- ADR 5-tier: `docs/adr/0005-five-tier-inheritance-system.md`
