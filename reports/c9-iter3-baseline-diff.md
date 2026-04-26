# C9 Iter 3 — Baseline Diff Report
**Date**: 2026-04-21  
**Auditor**: C9 UX-AUDITOR  
**Method**: File-size proxy diff (PNG byte size → visual change indicator)  
**Baseline**: `/tmp/c9-ux/baseline-pre-deploy-20260421/` (1280×800, API up, real data)  
**Iter3**: `/tmp/c9-ux/iter3-post-deploy-20260421/` (5 viewports, API failing mid-run)

---

## ⚠️ Critical Finding: API Failure Contaminated Iter3 Screenshots

### Evidence

| Viewport | Unique Screenshot Sizes | Interpretation |
|----------|------------------------|----------------|
| Pre-deploy 1280×800 | 29 unique (359KB–2.74MB) | ✅ Real content — different data per page |
| Iter3 1920×1080 | 2 unique (~1.13MB each) | ⚠️ Likely skeleton/loading state |
| Iter3 1440×900 | 2 unique (~777KB each) | ⚠️ Likely skeleton/loading state |
| Iter3 768×1024 | 1 unique (448KB) | ❌ ALL identical — confirmed skeleton |
| Iter3 414×896 | 1 unique (203KB) | ❌ ALL identical — confirmed skeleton |
| Iter3 375×667 | 2 unique (8KB + 140KB) | ❌ Near-identical (8KB = blank tab page) |

### Root Cause
- Pre-deploy baseline: API was up, pages loaded real data → varied content → varied PNG sizes  
- Iter3: NestJS backend (port 4000) was failing → auth `/api/auth/me` calls failed → pages showed loading skeleton → uniform content → uniform PNG sizes  
- Auth token was in localStorage (injected via API call), so pages didn't redirect to `/login`, but API data fetches silently failed

### What This Means for the Audit

| Check Type | Reliability | Reason |
|------------|-------------|--------|
| URL navigation (404 check) | ✅ RELIABLE | Routing is Next.js SSR, not API-dependent |
| DOM structural checks (form method, overflow) | ✅ RELIABLE | HTML structure present even in skeleton state |
| Content visibility (charts, tables with data) | ❌ UNRELIABLE | API data not loaded → empty state shown |
| Visual regression vs baseline | ❌ UNRELIABLE | Cannot compare loading state vs real content |

---

## Structural Diff (What CAN be Compared)

### Route Availability (Pre vs Post)

| Status | Count | Detail |
|--------|-------|--------|
| Routes present in both | 28 | All 28 baseline modules accessible |
| New routes added (chatbot) | 8 | `/admin/chatbot/*`, `/admin/conversations/*`, `/admin/monitoring/*` |
| Routes lost (404) | 0 | None removed |
| Routes renamed | 0 | No unexpected redirects |

### Mobile Layout (Structural — API-independent)

| Viewport | Pre-deploy overflow | Iter3 overflow | Delta |
|----------|-------------------|----------------|-------|
| 375×667 | N/A (not tested) | 0/36 pages | — |
| 414×896 | N/A | 0/36 pages | ✅ PASS |
| 768×1024 | N/A | 0/36 pages | ✅ PASS |

Mobile overflow is layout-driven (CSS), not API-driven. These checks are valid.

---

## File Size Reference (Top Differences — NOT Valid for Visual Diff)

> ⚠️ These diffs are artifacts of API failure (empty vs full content) — NOT visual regression.  
> DO NOT use as visual regression evidence. Re-run when API is stable.

| Module | Pre (1280×800) | Post (1440×900) | Size Δ | Note |
|--------|---------------|-----------------|--------|------|
| 20-boms | 2.74MB | 777KB | -72% | BOM page: pre had full table data |
| 09-finance | 366KB | 777KB | +112% | Finance: larger viewport (1440 vs 1280) |
| 04-pos | 374KB | 777KB | +107% | POS: viewport size effect |

Note: The +% changes for finance/POS are due to larger viewport (1440 vs 1280px), not actual content change. The -72% for BOM is real API data difference.

---

## Recommended Re-Run Conditions

For valid visual diff, re-run iter3 when:
1. ✅ Production API stable (no 502)
2. ✅ Same viewport as baseline (1280×800 → add to VIEWPORTS list)
3. ✅ Wait 3s+ per page for API data to load (not just domcontentloaded)
4. ✅ Verify screenshot sizes are varied (not all same) before saving

Script: `/tmp/c9-ux/playwright/iter3-audit.js` — change `waitUntil: 'networkidle'` and add 3s wait.

---

## Summary

**Pixel diff**: ❌ NOT VALID — API failure contaminated all iter3 screenshots  
**Structural diff (routes + mobile layout)**: ✅ VALID — 28/28 routes accessible, 0 mobile overflow  
**Action**: Re-run iter3-audit.js after prod recovery with `waitUntil: 'networkidle'` and 3s delay

---

*C9 UX-AUDITOR — 2026-04-21 — Diff analysis. Valid data: route availability + mobile layout. Invalid: content/visual comparison.*
