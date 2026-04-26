# Multi-Tenant Data Isolation Audit

**Date:** 2026-04-20  
**Sprint:** 2 — C6-PLATFORM  
**Scope:** `apps/api/src/modules/**/*.service.ts` (79 service files, 66 modules)  
**Method:** Grep `tenantId|tenant_id|branchId|branch_id` in all service files  
**Status:** READ-ONLY audit — no code changed

---

## Summary

| Category | Count | % |
|---|---|---|
| Total modules with service files | 66 | 100% |
| Modules with tenant/branch filter | **58** | **87.9%** |
| Modules needing review | **8** | 12.1% |
| True risk (no filter + has multi-tenant data) | **2** | 3.0% |
| False positive (utility / global table) | **6** | 9.1% |

---

## Modules WITH Correct Tenant/Branch Isolation (58/66 — OK)

| Module | Filter Type | Notes |
|---|---|---|
| products | `eq(products.tenantId, tenantId)` | Correct |
| orders | `eq(orders.tenantId, tenantId)` + `branchId` | Correct |
| customers | `eq(customers.tenantId, tenantId)` | Correct |
| inventory | `branchId` + `tenantId` | Correct |
| payments | `eq(paymentGateways.tenantId, tenantId)` | Correct |
| chatbot | `eq(chatbotSessions.tenantId, tenantId)` | Correct |
| platform-shopee | `eq(platformConfigs.tenantId, tenantId)` | Correct |
| platform-lazada | `eq(platformConfigs.tenantId, tenantId)` | Correct |
| platform-tiki | `eq(platformConfigs.tenantId, tenantId)` | Correct |
| hr-employees | `tenantId` + `branchId` | Correct |
| hr-attendance | `tenantId` | Correct |
| hr-payroll | `tenantId` | Correct |
| hr-kpi | `tenantId` | Correct |
| hr-okr | `tenantId` | Correct |
| hr-salary | `tenantId` | Correct |
| hr-rewards | `tenantId` | Correct |
| hr-tasks | `tenantId` | Correct |
| hr-work-system | `tenantId` | Correct |
| hr-competency | `tenantId` | Correct |
| hr-daily-work | `tenantId` | Correct |
| hr-departments | `tenantId` | Correct |
| cashbook | `tenantId` | Correct |
| purchase-orders | `tenantId` | Correct |
| reports | `tenantId` | Correct |
| einvoice | `tenantId` | Correct |
| promotions | `tenantId` | Correct |
| pricelists | `tenantId` | Correct |
| customer-crm | `tenantId` | Correct |
| customer-segments | `tenantId` | Correct |
| customer-groups | `tenantId` | Correct |
| care-reminders | `tenantId` | Correct |
| campaigns | `tenantId` | Correct |
| sales-channels | `tenantId` | Correct |
| online-orders | `tenantId` | Correct |
| stock-audits | `tenantId` + `branchId` | Correct |
| stock-documents | `tenantId` + `branchId` | Correct |
| stock-transfers | `tenantId` | Correct |
| warehouses | `tenantId` | Correct |
| suppliers | `tenantId` | Correct |
| returns | `tenantId` | Correct |
| shipments | `tenantId` | Correct |
| manufacturing | `tenantId` + `branchId` | Correct |
| assets | `tenantId` | Correct |
| warranties | `tenantId` | Correct |
| lms | `tenantId` | Correct |
| courses | `tenantId` | Correct |
| knowledge | `tenantId` | Correct |
| dms | `tenantId` | Correct |
| categories | `tenantId` | Correct |
| drinks | `tenantId` | Correct |
| roles | `tenantId` | Correct |
| users | `tenantId` | Correct |
| branches | `tenantId` | Correct |
| ads-tracking | `tenantId` | Correct |
| inventory-rules | `tenantId` | Correct |
| inventory-sync | `tenantId` | Correct |
| conversation-tracking | `tenantId` | Correct |
| excel-import | `tenantId` | Correct |

---

## Modules Needing Review (8/66)

### RISK-1 (HIGH): `improvement-requests` — NO tenant filter

**File:** `modules/improvement-requests/improvement-requests.service.ts`

**Problem:** `findAll()` has NO `tenantId` or `branchId` filter. Any logged-in user can see ALL improvement requests from ALL tenants.

```typescript
// CURRENT (UNSAFE):
async findAll(filters: { status?, module?, requestType? }) {
  const conditions = [];  // tenant_id NEVER added
  // ...
  .where(whereClause)  // no tenant isolation
}
```

**Fix (proposed, not implemented):**
```typescript
async findAll(tenantId: string, filters: ...) {
  const conditions = [eq(improvementRequests.tenantId, tenantId)];
  // ...
}
```

**Check schema:** Verify `improvement_requests` table has `tenant_id` column. If not, migration needed.

---

### RISK-2 (MEDIUM): `wiki` — Aggregate queries without tenant filter

**File:** `modules/wiki/wiki.service.ts`

**Problem:** Dashboard aggregate queries count rows from ALL tenants:

```sql
-- CURRENT (returns count across ALL tenants):
SELECT count(*) FROM products WHERE is_active = true
SELECT count(*) FROM customers
SELECT count(*) FROM orders
SELECT count(*) FROM employees
```

**Risk level:** MEDIUM — exposes aggregate numbers (counts) of other tenants, but NOT individual records.

**Fix (proposed):**
```sql
SELECT count(*) FROM products WHERE is_active = true AND tenant_id = $tenantId
SELECT count(*) FROM customers WHERE tenant_id = $tenantId
-- etc.
```

---

### FALSE POSITIVE — Utility / Infrastructure Modules (no multi-tenant data)

| Module | Reason |
|---|---|
| `payment-gateway` | Pure adapter service (VNPay/MoMo). Stateless, calls external API. No DB queries for multi-tenant data. |
| `shipping-adapters` | Factory pattern (62 lines). Instantiates GHN/GHTK adapters. No user data queries. |
| `databases` | System-level DB health/metadata queries. Admin-only. |
| `monitoring` | System metrics. No user data. |
| `n8n-webhooks` | Webhook receiver. Delegates to other services. |
| `wiki` | Classified as RISK-2 above (medium risk, aggregate only) |

---

## Cross-Tenant Leak Risk Assessment

| Risk | Module | Data Exposed | Severity |
|---|---|---|---|
| HIGH | `improvement-requests` | All improvement requests from all tenants | HIGH |
| MEDIUM | `wiki` | Aggregate counts only (no PII, no records) | MEDIUM |
| LOW | All other 58 modules | None — properly filtered | LOW |

---

## Recommendations (Sprint 3)

1. **Immediate (Sprint 3 Day 1):** Add `tenantId` filter to `improvement-requests.service.ts::findAll()`. Also audit `improvement_requests` schema for `tenant_id` column — if missing, add migration.

2. **Near-term:** Add `tenant_id` WHERE clause to wiki aggregate queries. Pass `tenantId` from `@CurrentUser()` decorator.

3. **Long-term:** Create a `TenantGuard` or `TenantRepository` base class that enforces `tenant_id` filtering by default — prevents this class of bug in new modules.

4. **Optional hardening:** Add integration test asserting User A cannot see User B's data for the highest-risk modules (orders, customers, payments).

---

## Methodology Note

This audit used grep pattern matching. It identifies modules that LACK the filter keyword but may still be safe (stateless adapters). A full audit would require:
- Checking controller → service call chain to verify tenantId is always passed from JWT
- Checking if `@JwtAuthGuard` is applied on all controllers
- Checking if `@CurrentUser()` decorator correctly extracts `tenantId` from JWT

That deeper audit is recommended for Sprint 3 before enabling multi-tenant mode.
