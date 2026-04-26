# Visual Regression Testing - ERP Wecha

Automated screenshot baseline capture for 24 core routes, enabling pixel-diff detection across sprints.

## Setup

```bash
npm install
npx playwright install chromium
```

## Environment

Load credentials:
```bash
source ~/.claude/secrets/erp-qa.env
```

Expects: `ERP_QA_EMAIL`, `ERP_QA_PASSWORD`, optionally `ERP_BASE_URL`.

## Workflow

**First run (capture baseline):**
```bash
npm run test:visual
# Saves 24 screenshots to screenshots/baseline/
```

**Subsequent runs (capture current state):**
```bash
npm run test:visual  # Modify script to write to screenshots/current/
./compare.sh         # Compare baseline vs current, generate diff PNGs
```

## Notes

- Viewport: 1440×900 Chromium desktop
- Timeout: 60s per route
- PII masking: auto-masks elements with `data-testid*="email"` or `data-pii`
- Requires ImageMagick: `brew install imagemagick`
- Git LFS recommended for PNG storage (~50–100MB per baseline)

## Diff Threshold

Pixel differences > 500 pixels trigger FAIL. Adjust threshold in `compare.sh` line 40.
