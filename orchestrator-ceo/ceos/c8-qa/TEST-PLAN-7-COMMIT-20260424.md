# TEST PLAN — 7 Commit Sprint 3 (Deploy gate 2026-04-24)

**C8-QA** | Haiku 4.5 | 2026-04-24 | Authored for Opus review

---

## 1. Commit phân loại

| # | Hash | Commit Message | Type | Runtime change? | Test cần |
|---|------|---|---|---|---|
| 1 | ec7d2a4 | fix(security): login form method=post + autocomplete + field names | **RUNTIME** | ✅ YES | ✅ HTTP + UI |
| 2 | ecd34aa | feat(api): enable @nestjs/swagger docs at /api/docs | **RUNTIME** | ✅ YES | ✅ HTTP only |
| 3 | d0d7b2f | docs(rbac): Permission Catalog v1.2 prep Phase 1 | **DOCS** | ❌ NO | SKIP |
| 4 | a71766c | docs(rbac): CURRENT-PERMISSION-USAGE audit backend + FE | **DOCS** | ❌ NO | SKIP |
| 5 | 7ebeb4f | docs: CHANGELOG fix/mobile-regression-sprint3 (13 bug mobile + BUG-QA-002 login) | **DOCS** | ❌ NO | SKIP |
| 6 | a34fa90 | docs: integration docs + shipping adapter test spec (C2 prep) | **DOCS** | ❌ NO | SKIP |
| 7 | ce64eb7 | deploy: Sprint 3 mobile fix + login security + RBAC prep + Swagger | **MERGE** | ✅ YES | ✅ Full suite |

---

## 2. RUNTIME TEST (Commit #1, #2, #7)

### #1: ec7d2a4 — fix(security): login form method=post + autocomplete + field names

**Scope**: Login form HTTP security + UX accessibility

**Endpoint test**:
```bash
# 1. Valid credentials
curl -X POST https://erp.wecha.vn/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=correctpass" \
  --cookie-jar cookies.txt

# Expected: 200 + Set-Cookie (session token)
```

**UI page test**: `/auth/login`
- Form method is `POST` (inspect: `<form method="post">`)
- autocomplete attribute present on email field: `autocomplete="email"`
- Field name correct: `username`, `password` (not `email`, `pwd`)
- Submit button functional
- Form HTML no sensitive data in HTML

**Case bình thường**:
- Login với credentials đúng → 200 + redirect `/admin/dashboard`
- Check DevTools Network: method = POST (không GET params)
- Session cookie secure + httpOnly flag

**Case edge**:
- Wrong password → 401 (form re-render, message hiển thị)
- SQL injection attempt → 400 (form reject)
- Empty username → client-side HTML5 validation or 400

**Rollback**: `git revert ec7d2a4` → restore `method="get"` → redeploy

---

### #2: ecd34aa — feat(api): enable @nestjs/swagger docs at /api/docs

**Scope**: OpenAPI/Swagger endpoint runtime enable

**Endpoint test**:
```bash
# 2. Swagger docs endpoint
curl -s https://erp.wecha.vn/api/docs \
  -H "Authorization: Bearer <admin_token>"

# Expected: 200 + JSON/YAML with openapi 3.x schema
# Check: endpoints listed, login POST in definitions
```

**Verification**:
- `/api/docs` returns HTTP 200 (not 404)
- Response body contains `"openapi": "3.x.x"`
- Check method `post` under login path exists
- Bearer auth header required in definition (schema section)

**Case bình thường**:
- Navigate to https://erp.wecha.vn/api/docs (UI loads Swagger-UI)
- Try "Try it out" on POST /auth/login
- Bearer token input field visible

**Rollback**: Comment out `SwaggerModule.setup()` in main.ts → restart

---

### #7: ce64eb7 — deploy: Sprint 3 merge (aggregates #1 + #2 + mobile 13 fixes)

**Full test before production merge**:

1. **Login flow complete**:
   ```bash
   curl -X POST https://erp.wecha.vn/auth/login \
     -d "username=admin&password=test123"
   # → 200 + token
   
   TOKEN=$(curl ... | jq -r '.access_token')
   curl -X GET https://erp.wecha.vn/api/me \
     -H "Authorization: Bearer $TOKEN"
   # → 200 + user object
   ```

2. **Swagger docs accessible**:
   ```bash
   curl -s https://erp.wecha.vn/api/docs | head -20
   # → Contains openapi schema
   ```

3. **Mobile fixes spot check** (sample 3 of 13 mobile bugs):
   - `/pos/materials` page loads ✅
   - Sidebar hamburger on mobile ✅
   - Back button navigation works ✅

4. **Database rollback plan**: 
   - No DB schema changes in 7 commits
   - Safe to revert all 7 via `git reset --hard HEAD~7`

---

## 3. DOCS-ONLY SKIP (Commit #3, #4, #5, #6)

- **d0d7b2f**, **a71766c**: RBAC permission catalog documentation, no runtime behavior change
- **7ebeb4f**: CHANGELOG documentation update only
- **a34fa90**: Test spec file documentation + GHN adapter docs, no code execution

These pass automatically—no test runtime needed.

---

## 4. Pre-Deploy Checklist (Opus responsibility)

- [ ] All 7 commits on `release/sprint3` branch
- [ ] CI pipeline GREEN on GitHub Actions
- [ ] No merge conflicts with `main`
- [ ] Database migrations: NONE in this sprint
- [ ] Backup created: `/var/backups/erp-wecha-20260424-pre-deploy.tar.gz`
- [ ] C8-QA smoke test PASSED (POST-DEPLOY checklist)
- [ ] Security review: login form POST method ✅, autocomplete safe ✅

**Go/No-Go decision**: All ✅ → merge to main + deploy production
