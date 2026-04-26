# C8-QA Handover — Sprint 3 · 2026-04-21

**Session**: CEO C8-QA (Sonnet 4.6)
**Closed**: 2026-04-21

---

## Việc đã xong trong session

| Wave | Kết quả | File |
|------|---------|------|
| OPUS-001[c] Mobile regression audit | FAIL 4 bugs — ticket giao C1 | `reports/mobile-regression-20260421.md` |
| Wave 1 workers | Lighthouse CI + security probe + visual regression scripts | `qa/lighthouse-ci/`, `qa/security/`, `qa/visual-regression/` |
| Wave 2 Smoke 10/10 | PASS — API 100% 200, console 0 | `reports/smoke-wave2-20260421.md` |
| Wave 3 Regression | Smoke 10/10 PASS, 5/6 bugs fixed | `reports/wave3-regression-20260421.md` |

## Trạng thái bugs

| Bug | P | Status |
|-----|---|--------|
| BUG-QA-002 login form GET | P0 | ❌ OPEN — gộp vào C1-015 combo fix |
| BUG-QA-007 /admin/dashboard 404 | P0 | ✅ FIXED (redirect → /admin/reports/online) |
| BUG-QA-015 POS layout mobile | P0 | ✅ FIXED |
| BUG-QA-016 payment modal fullscreen | P1 | ✅ FIXED |
| BUG-QA-017 inline styles modal | P1 | ⚠️ PARTIAL (non-breaking remnant: `font-size:28px` on total SPAN) |
| BUG-QA-018 product grid mobile | P1 | ✅ FIXED |

## Pending cho C8 session mới

- **Wave 3 re-verify BUG-QA-002** sau khi C1-015 combo deploy
- **Wave 3 re-verify chatbot bugs** (#1 widget /pos, #2 route conflict) sau combo deploy
- **Wave 4 Sprint 3 report tổng hợp** — sau combo deploy clean
- **Swagger /api/docs** vẫn blocked — TICKET-C1-SWAGGER chưa done

## Context kỹ thuật cần biết

- Chrome MCP tab: 327791244 (erp.wecha.vn)
- `resize_window` KHÔNG affect CSS viewport — dùng DOM inspection
- Login creds: `lehuutri@vuaantoan.com` / `kobiet@527448`
- Fetch `has404` check unreliable (Next.js bundle chứa chuỗi) — dùng navigate + `document.body.innerText`
- BUG-QA-002: form có React JS intercept (preventDefault) nên S1 POST vẫn OK, nhưng HTML attribute `method=get` là security risk nếu JS fail

## TASK_LOG entries của C8

- C8-001: Mobile regression FAIL (OPUS-001[c])
- C8-002: Wave 2 smoke PASS 10/10
- C8-003: Wave 3 BLOCKED waiting C1 deploy (superseded)
- C8-004: Wave 3 DONE 10/10 PASS, 5/6 fixed, BUG-QA-002 open

---
*C8-QA · 2026-04-21 · Sonnet 4.6*
