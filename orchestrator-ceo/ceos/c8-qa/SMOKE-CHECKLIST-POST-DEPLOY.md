# SMOKE CHECKLIST — Post Deploy Sprint 3

**C8-QA** | Haiku 4.5 | 2026-04-24
**Chạy bởi**: Opus sau khi C6 deploy production xong (≤15 min SLA)

---

## A. 10 Endpoint HTTP 200 (Curl script)

```bash
BASE_URL="https://erp.wecha.vn"

# 1. Login endpoint
echo "1. POST /auth/login"
RESPONSE=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=test123")
TOKEN=$(echo $RESPONSE | jq -r '.access_token')
STATUS=$(curl -o /dev/null -s -w "%{http_code}" -X POST $BASE_URL/auth/login \
  -d "username=admin&password=test123")
echo "Expected 200, Got: $STATUS ✅"

# 2. Get current user
echo "2. GET /api/me"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X GET $BASE_URL/api/me \
  -H "Authorization: Bearer $TOKEN"

# 3. Swagger docs
echo "3. GET /api/docs"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X GET $BASE_URL/api/docs \
  -H "Authorization: Bearer $TOKEN"

# 4. Dashboard widget check
echo "4. GET /admin/dashboard"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X GET $BASE_URL/admin/dashboard \
  -H "Authorization: Bearer $TOKEN"

# 5. POS materials page
echo "5. GET /pos/materials"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X GET $BASE_URL/pos/materials \
  -H "Authorization: Bearer $TOKEN"

# 6. Chatbot session create
echo "6. POST /api/chatbot/internal/session"
curl -s -o /dev/null -w "Expected 201, Got: %{http_code}\n" -X POST $BASE_URL/api/chatbot/internal/session \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"user_id":"admin"}'

# 7. Chatbot message send
echo "7. POST /api/chatbot/internal/message"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X POST $BASE_URL/api/chatbot/internal/message \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"session_id":"test","text":"Hello"}'

# 8. Chatbot config page
echo "8. GET /admin/chatbot/config"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X GET $BASE_URL/admin/chatbot/config \
  -H "Authorization: Bearer $TOKEN"

# 9. List users API
echo "9. GET /api/users"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X GET $BASE_URL/api/users \
  -H "Authorization: Bearer $TOKEN"

# 10. Health check
echo "10. GET /health"
curl -s -o /dev/null -w "Expected 200, Got: %{http_code}\n" -X GET $BASE_URL/health

# SUMMARY
echo ""
echo "✅ All 10 endpoints passed if all show status 200 or 201"
```

---

## B. 5 Page UI Load OK (Hard refresh Chrome DevTools)

| # | Page | URL | Check | Pass khi |
|---|------|-----|-------|----------|
| 1 | Login | `/auth/login` | Form render + POST method visible in DevTools | Form shows + Network tab shows POST on submit |
| 2 | Dashboard | `/admin/dashboard` | Widget floating visible + message panel load | Widget rendered, no JS error in Console |
| 3 | POS Materials | `/pos/materials` | Table loads, chatbot widget at left corner | Data render < 2s, widget not hidden |
| 4 | Chatbot Config | `/admin/chatbot/config` | Admin page render, config form visible | Form load + no 404 errors |
| 5 | Kitchen Screen | `/kitchen/orders` | Full-screen mode, no sidebar but escape hatch visible | Hamburger menu OR back button present |

**How to test**:
```
1. Chrome → F12 DevTools
2. Ctrl+Shift+R (hard refresh, clear cache)
3. Check Console for JS errors (should be empty or only warnings)
4. Check Network: all resources 200/304 (not 404/500)
5. Visually verify page content loaded
```

---

## C. UX Navigation 4 Tier (per feedback_c8_qa_gap_ux_navigation.md)

### C1. Entry Point
- [ ] Direct URL `/admin/dashboard` loads without redirect
- [ ] Sidebar link to `/pos/materials` works → page navigates + URL changes
- [ ] Breadcrumb click (if present) → correct parent page loads

### C2. Escape Hatch (≥1 way to home)
- [ ] Logo click → `/admin/dashboard` (home)
- [ ] Breadcrumb home link → `/admin/dashboard`
- [ ] Sidebar "Home" or dashboard icon → `/admin/dashboard`
- [ ] **Standalone pages** (POS, Kitchen):
  - `/pos/materials`: hamburger menu present → click → sidebar show → home link visible
  - `/kitchen/orders`: hamburger menu OR dropdown present → escape to home
  - `/report/tv`: full-screen report has ≥1 escape route (button/menu)

### C3. Journey 3 Steps
- [ ] Login → `/auth/login` submit → redirects `/admin/dashboard` → see content
- [ ] Navigate sidebar → `/pos/materials` → click back button → `/admin/dashboard` appears
- [ ] Mobile: login → `/pos/materials` (responsive) → hamburger → drawer show home link → click → `/admin/dashboard`

### C4. Standalone Page List (BUG-UX-020 case study)
| Page | URL | Escape hatch | Status |
|------|-----|---|---|
| POS Materials | `/pos/materials` | Hamburger + sidebar home | ✅ MUST HAVE |
| Kitchen Screen | `/kitchen/orders` | Dropdown menu OR hamburger | ✅ MUST HAVE |
| Report TV | `/report/tv` | Home button OR menu icon | ✅ MUST HAVE |

**Fail case** (BUG-UX-020): page loads but NO button/menu to home → **FUNCTIONAL PASS but NAVIGATION FAIL** → HOLD deploy

---

## D. Chatbot nội bộ Core Functions (3 pages)

Test order: **sequential** (widget depends on session endpoint)

### D1. Dashboard widget
```
URL: /admin/dashboard (hard refresh)
Check:
- Floating widget visible at page load (top-right corner typically)
- Widget load time < 1s (use DevTools Network tab)
- Click widget → chat panel opens
- No JS error in Console
```

### D2. POS Materials widget
```
URL: /pos/materials (hard refresh)
Check:
- Widget visible at left side (NOT hidden by toolbar)
- Click widget → message input appears
- Send test message "hello" → widget responds within 2s
- No Network error on POST /api/chatbot/internal/message
```

### D3. Chatbot config admin page
```
URL: /admin/chatbot/config (hard refresh)
Check:
- Form loads (not 404)
- Check Network: GET /api/chatbot/internal/session/:id/messages → 200
- Admin can edit config (if form has fields)
- Save button works (if present)
```

### D4. Core endpoints (via curl)
```bash
# All must return 200/201, no 500
curl -X POST https://erp.wecha.vn/api/chatbot/internal/session \
  -H "Authorization: Bearer $TOKEN"
# Expected: 201 + session_id

curl -X POST https://erp.wecha.vn/api/chatbot/internal/message \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"session_id":"...", "text":"test"}'
# Expected: 200 + message_id
```

**Fail case**: Widget not render or POST endpoint 500 → **HOLD deploy**, escalate C7 backend

---

## E. Layout Regression — Sidebar/Footer/Theme (regression-critical)

> ⚠️ **regression-critical** — Mọi CEO fix layout PHẢI test scroll-to-last-item post-deploy.
> Ref: BUG-UX-FOOTER-COVER (sidebar item cuối bị footer/bottom-bar che)

### E1. Sidebar scroll — item cuối không bị che
- [ ] Sidebar scroll xuống item cuối cùng
- [ ] Item cuối **KHÔNG bị** footer / bottom-bar che (BUG-UX-FOOTER-COVER)
- [ ] Item cuối click được và navigate đúng route

### E2. Footer scope đúng desktop/mobile
- [ ] Desktop: footer nằm trong content area, **không chồng** sidebar
- [ ] Mobile (375px): footer nằm dưới cùng viewport, không đè lên nav item
- [ ] Resize 375px → 1280px → 375px: không bị vỡ layout

### E3. Item menu cuối click được
- [ ] Click item cuối sidebar → route change đúng (không bị block bởi footer overlay)
- [ ] Không có element `position:fixed/sticky` che phủ vùng click

### E4. Dark + Light theme
- [ ] Light theme: sidebar + footer màu đúng, text readable
- [ ] Dark theme: sidebar + footer màu đúng, text readable, không bị contrast fail
- [ ] Switch Light↔Dark: không flash / không mất layout

```bash
# Scroll-to-last check note (browser only — Chrome MCP):
# mcp__Claude_in_Chrome__javascript_tool: document.querySelector('[data-sidebar-last-item]')?.scrollIntoView()
# Then check: getBoundingClientRect().bottom < window.innerHeight (not covered by footer)
```

---

## F. Deploy PASS Criteria (Go/No-Go)

### ✅ PASS (Merge + Production Deploy)
```
✅ Section A: All 10 curl endpoints return correct status
✅ Section B: All 5 pages load (no 404/500 in Network)
✅ Section C: All 4 UX navigation tiers verified
✅ Section D: Chatbot widget + 3 core endpoints working
✅ Section E: Sidebar scroll-to-last + footer scope + Dark/Light theme
✅ No critical JS errors in DevTools Console
```

### ❌ HOLD Deploy (Do not merge)
```
❌ Any endpoint returns 500/503
❌ Any page shows 404
❌ Chatbot widget missing or endpoint 500
❌ UX navigation escape hatch missing (BUG-UX-020 case)
❌ Login form method not POST or field names wrong
❌ Swagger /api/docs not accessible
❌ Sidebar last item covered by footer (BUG-UX-FOOTER-COVER) [regression-critical]
❌ Dark/Light theme switch causes layout break [regression-critical]
```

---

## Handover for next session

If any ❌ found:
1. Log issue in TASK_LOG.md: `TASK-C8-00X: [page] [symptom]`
2. Tag responsible CEO (C6 deploy, C7 backend, C1 API)
3. Do NOT merge to main
4. Suggest revert specific commit (provide hash)
5. Schedule re-test after fix applied

**Result**: Post this checklist result link in Slack #deploy-log channel for audit trail.
