# E2E Test Plan — Sprint 3 — Full ERP Module Regression

**Owner**: C8-QA
**Target**: https://erp.wecha.vn (production) + staging if available
**Prerequisite**: Admin credential from Letri (username/password test account)
**Browser**: Chrome latest (via Claude-in-Chrome MCP) + Safari spot check
**Estimated run time**: 4-6 hours full regression, 1-2 hours smoke

## 0. Pre-flight checklist

| # | Item | Status |
|---|---|---|
| 0.1 | Chrome MCP extension installed on Letri's machine | ☐ |
| 0.2 | Test account credentials received (env `ERP_QA_EMAIL` / `ERP_QA_PASSWORD` in `~/.claude/secrets/`) | ☐ |
| 0.3 | Staging URL confirmed (or run on prod read-only) | ☐ |
| 0.4 | `/api/health` returns `{status: "ok"}` before test | ☐ |
| 0.5 | Lighthouse CLI available (`npx lighthouse`) | ✓ |

## 1. Critical path smoke (run first, block deploy if fail)

| # | Area | Step | Expected | Severity |
|---|---|---|---|---|
| S1 | Auth | POST login valid creds | 200 + JWT set-cookie + redirect /admin | P0 |
| S2 | Auth | POST login wrong password | 401 + error message | P0 |
| S3 | Auth | Access /admin/products without cookie | 302 → /login | P0 |
| S4 | Home | GET / | 200 + logo + login link (currently BUG 307 + __next_error__) | P1 |
| S5 | API | GET /api/health | 200 `{status:"ok"}` | P0 |
| S6 | API | GET /api/auth/me without token | 401 JSON | P0 |
| S7 | Products | GET /admin/products (logged in) | list renders ≥1 product | P0 |
| S8 | Orders | GET /admin/orders | list renders | P0 |
| S9 | Customers | GET /admin/customers | list renders | P0 |
| S10 | POS | GET /admin/pos (currently 404 — BUG) | screen loads | P0 |

## 2. 24 module × 4 action regression (96 test cases)

Template per module:
- `LIST` — navigate to module index, expect grid/table renders, pagination works, ≥0 records
- `CREATE` — click "Thêm mới", fill required fields, submit → record appears in list + toast success
- `EDIT` — click row → detail → modify one field → save → data persisted after refresh
- `DELETE` — soft delete → record hidden from default list (skip destructive on prod)

### 2.1 Commerce (5 modules × 4 = 20)

| # | Module | Route | List | Create | Edit | Delete |
|---|---|---|---|---|---|---|
| 1 | Products | /admin/products | T1 | T2 | T3 | T4 (soft) |
| 2 | Categories | /admin/categories | T5 | T6 | T7 | T8 |
| 3 | Orders | /admin/orders | T9 | T10 (POS flow) | T11 | T12 (cancel) |
| 4 | POS | /admin/pos | T13 | T14 (ring sale) | T15 (void) | — |
| 5 | Online sales | /admin/reports/online | T16 | — | — | — |

### 2.2 CRM (1 × 4 = 4)

| # | Module | Route | Tests |
|---|---|---|---|
| 6 | Customers | /admin/customers | T17-T20 |

### 2.3 Inventory + Supply (4 × 4 = 16)

| # | Module | Route | Tests |
|---|---|---|---|
| 7 | Inventory | /admin/inventory | T21-T24 |
| 8 | Inventory sync | /admin/inventory-sync | T25-T28 |
| 9 | Suppliers | /admin/suppliers | T29-T32 |
| 10 | Purchase orders | /admin/purchase-orders | T33-T36 |

### 2.4 Finance (3 × 4 = 12)

| # | Module | Route | Tests |
|---|---|---|---|
| 11 | Finance | /admin/finance | T37-T40 |
| 12 | Pricing | /admin/finance/pricing (BUG 404) | T41-T44 |
| 13 | Invoice (HĐĐT) | /admin/finance/invoice (BUG 404) | T45-T48 |

### 2.5 HR (8 × 4 = 32)

| # | Module | Route | Tests |
|---|---|---|---|
| 14 | HR index | /admin/hr | T49-T52 |
| 15 | Employees | /admin/hr/employees | T53-T56 |
| 16 | Attendance | /admin/hr/attendance | T57-T60 |
| 17 | KPI | /admin/hr/kpi | T61-T64 |
| 18 | Salary | /admin/hr/salary | T65-T68 |
| 19 | Competency | /admin/hr/competency | T69-T72 |
| 20 | OKR | /admin/hr/okr | T73-T76 |
| 21 | Tasks | /admin/hr/tasks | T77-T80 |

### 2.6 Production + Training (4 × 4 = 16)

| # | Module | Route | Tests |
|---|---|---|---|
| 22 | DMS | /admin/dms | T81-T84 |
| 23 | Assets | /admin/assets | T85-T88 |
| 24 | LMS | /admin/lms | T89-T92 |
| 25 | Knowledge/Wiki | /admin/knowledge + /admin/wiki | T93-T96 |

## 3. Cross-cutting checks (each module)

- [ ] Breadcrumb renders current path
- [ ] Search box filters ≤2s
- [ ] Sort column works both directions
- [ ] Empty state renders friendly message (not raw "undefined")
- [ ] Error toast on API fail (mock 500 via Chrome DevTools throttling)
- [ ] Form client-validation blocks empty required
- [ ] Unsaved changes warning on navigate-away
- [ ] Mobile viewport 375×812 renders without horizontal scroll

## 4. Security regression

- [ ] SEC-01: HSTS header present on /login (currently MISSING)
- [ ] SEC-02: CSP header present (currently MISSING)
- [ ] SEC-03: X-Frame-Options / frame-ancestors (clickjacking protection)
- [ ] SEC-04: Login form uses POST (currently method=GET — BUG)
- [ ] SEC-05: CSRF token in login POST body or cookie double-submit
- [ ] SEC-06: JWT set HttpOnly + Secure + SameSite=Strict
- [ ] SEC-07: Password field has `autocomplete="current-password"`
- [ ] SEC-08: No PII in placeholders (currently real email leak — BUG)
- [ ] SEC-09: Rate-limit login 5/min
- [ ] SEC-10: Logout invalidates token server-side

## 5. Performance gates (Lighthouse)

| Page | Perf target | Current (20/04/2026) |
|---|---|---|
| /login | ≥90 | **73** ❌ (FCP 3.9s, LCP 4.7s) |
| /admin/dashboard | ≥85 | TBD |
| /admin/products list 50 items | ≥80 | TBD |
| /admin/reports/online | ≥75 | TBD |

Optimizations required (from Sprint 2 Lighthouse):
- Preconnect to cdn.jsdelivr.net (Material Design Icons)
- Font-display: swap (currently blocks render)
- Serve images WebP/AVIF
- Eliminate render-blocking CSS (critical CSS inline)
- Legacy JS polyfills served to modern browsers → narrow target

## 6. Accessibility gates

- [ ] Lighthouse A11y ≥ 95 on all modules
- [ ] Keyboard-only navigation completes login → logout
- [ ] Screen reader labels on all form inputs (currently inputs missing `name`/`id` — BUG)
- [ ] Color contrast WCAG AA on primary buttons

## 7. API contract tests (run after UI smoke)

Expected endpoints return schema matching OpenAPI spec:
- `GET /api/products` → `{data: Product[], total: number, page: number}`
- `POST /api/orders` → `{id, status, total}`
- etc.

**Blocker**: `/api/docs`, `/api/swagger`, `/api/openapi.json` all return 404 — need Letri to publish OpenAPI or Postman collection.

## 8. Run instructions

```bash
# Smoke (15 min)
npx playwright test --grep @smoke
# or manual via Chrome MCP

# Full regression (3-4h)
for module in products categories orders customers ...; do
  # drive through list, create, edit, delete
done

# Lighthouse batch
for page in /login /admin/dashboard /admin/products; do
  npx lighthouse "https://erp.wecha.vn$page" \
    --output=json --output-path=/tmp/lh-$(basename $page).json \
    --chrome-flags="--headless=new"
done
```

## 9. Deploy gate criteria

- Critical path smoke (S1-S10): **10/10 pass required**
- Full regression pass rate: **≥90% of 96 test cases**
- No new P0/P1 bugs
- Lighthouse perf ≥ target on login + dashboard
- Security SEC-01..SEC-10: minimum 7/10 pass

If any criteria fail → BLOCK deploy, open bug ticket, assign owning CEO.

## 10. Bugs carry-over from Sprint 2 audit (must-fix before Sprint 3 gate)

See `c8-qa-sprint2-report.md` (or inline report in session log). Summary:
- BUG-QA-001 Homepage / returns 307 + next_error (P1)
- BUG-QA-002 Login form method=GET (P0 security)
- BUG-QA-003 Inputs missing name/id/autocomplete (P1 a11y/UX)
- BUG-QA-004 No CSRF token (P1 security)
- BUG-QA-005 PII in placeholder `lehuutri@vuaantoan.com` (P2)
- BUG-QA-006 No HSTS / CSP / X-Frame-Options headers (P1 security)
- BUG-QA-007 `/admin/pos`, `/admin/bom`, `/admin/okr`, `/admin/tasks`, `/admin/warranty`, `/admin/sales`, `/admin/dashboard`, `/admin/kpi`, `/admin/salary`, `/admin/hr/profile`, `/admin/hr/reward`, `/admin/finance/invoice`, `/admin/finance/pricing` all return 404 (P0 feature gap — C1/C3/C4 own)
- BUG-QA-008 Login page Lighthouse Perf 73 (P2 performance)
- BUG-QA-009 cache-control: s-maxage=31536000 on /login (risky if login UX changes) (P2)

---
*Version 1.0 — 2026-04-20 — C8-QA Sprint 3 test plan draft*
