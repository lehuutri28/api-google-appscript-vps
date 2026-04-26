# INCIDENT-NEXTJS-RSYNC — UI Crash Cross-Machine Build (22/4/2026)

| Field | Value |
|-------|-------|
| ID | INCIDENT-NEXTJS-RSYNC-20260422 |
| Ngày | 2026-04-22 18:55 |
| Severity | 🔴 CRITICAL |
| Downtime | ~6 phút (18:55 → 19:01) |
| Ảnh hưởng | Web UI 100% fail — "module not found" React Client Manifest |
| Root cause | Next.js production build embed absolute Mac path → rsync VPS → path not exist |
| Người phát hiện | Letri (UI blank load) |
| Người xử lý | Opus (rollback .next/) |
| Status | ✅ CLOSED |

## Timeline

| Thời điểm | Sự kiện |
|-----------|---------|
| 18:28 | Letri `pnpm --filter web build` local Mac (develop branch) |
| 18:28 | Build output: BUILD_ID=kZTQLNtjikE645OitvlCU, `.next/` 84MB |
| 18:29 | Letri SSH → VPS, rsync `.next/` Mac → VPS (over SFTP) |
| 18:30 | Opus `pm2 restart pos-web` |
| 18:30 | pos-web error log: |
| 18:30 | `Error: Could not find the module "/Users/letri/.../client/components/app-router.js" in React Client Manifest` |
| 18:35 | Letri browser: /admin → blank page, console error 500 |
| 18:35 | Opus diagnose: React SSR fail, Client Manifest has absolute Mac path `/Users/letri/...` |
| 18:55 | Opus locate backup `.next/` pre-dist-fix-20260422-153948 (BUILD: JkJVXcWDhOMWZVI6PRD_O) |
| 19:00 | Opus restore backup → `pm2 restart pos-web` |
| 19:01 | Letri verify: "/" load 200, "/admin" render ✅ |

## Root Cause Analysis

**Why Next.js embed absolute path**:
- Next.js build process bake server-side + client-side module map
- `React Client Manifest` file list absolute path từ build machine
- Path format: `/Users/letri/Projects/erp-project/apps/web/.next/server/..._jsx` (Mac path)
- When rsync → VPS, path `/Users/letri/...` KHÔNG tồn tại → resolve fail → SSR crash

**Technical detail**:
```
# Mac .next/server/chunks/pages-index.js header:
{
  "id": "/Users/letri/Projects/erp-project/apps/web/src/app/page.tsx",
  "chunks": ["..."]
}

# VPS receive, but `/Users/letri/...` not exist → Next.js can't resolve
# → React SSR can't serialize component → 500 error
```

**Why not caught in pre-deploy**:
- Letri build local = local path valid on Mac
- rsync copy `.next/` bytes as-is (no transformation)
- Path check happen only during SSR runtime on VPS → too late

## Rollback Thực Hiện

```bash
# Opus backup broken .next/
mv /opt/pos-system/apps/web/.next /opt/pos-system/apps/web/.next.broken-20260422-183500

# Restore từ backup (BUILD ID: JkJVXcWDhOMWZVI6PRD_O ~ 30 min trước)
cp -r /opt/pos-system.backup/apps/web/.next /opt/pos-system/apps/web/

# pm2 restart + verify
pm2 restart pos-web
curl -s http://localhost:3000/admin | grep -q "DOCTYPE" && echo "OK" || echo "FAIL"

# Smoke test
curl http://157.10.199.124:3000/ → 200 OK
curl http://157.10.199.124:3000/admin → 200 OK
```

## Mất feature sau rollback

- ❌ /admin/knowledge/categories page (chưa active production) — code deploy OK, nhưng UI revert
- ❌ Header UX icon ▼ + tooltip (CSS/JS from uncommitted develop branch)
- ❌ LMS-MENUS fix FE (style only, no data loss)
- ✅ Database: migration 0038 + data không rollback

## Rule ban hành

**File**: `feedback_nextjs_no_rsync_cross_machine.md`

```markdown
## Next.js Cross-Machine Build Policy

### Forbidden
- ❌ Build local (Mac/Dev laptop) → rsync .next/ → VPS
- ❌ Build on container A → rsync .next/ → container B

### Approved Approaches

**Option 1: Build on VPS (Recommended)**
```bash
# SSH → VPS
ssh <REDACTED>@157.10.199.124

# Pull code + install deps
git pull origin main
pnpm install --frozen-lockfile

# Build ON VPS
cd apps/web && pnpm build

# .next/ generate in-situ dengan VPS path → no absolute path issue
pm2 restart pos-web
```

**Option 2: Next.js Standalone Mode**
```bash
# next.config.js:
module.exports = {
  output: "standalone",
  // .next/standalone không embed absolute path
}

# Local build OK, rsync .next/standalone/ safe
pnpm build
rsync -av .next/standalone/ user@vps:/opt/pos-system/apps/web/
```

**Option 3: Docker Build**
```bash
# Build entire image on VPS
docker build -t pos-web:latest .
docker run --name pos-web -p 3000:3000 pos-web:latest

# No rsync, no absolute path issue
```

### Decision Tree
- Need quick iteration? → Option 1 (build VPS each time)
- Scale to multi-region? → Option 2 (standalone mode + rsync artifact)
- CI/CD pipeline? → Option 3 (Docker)
```

## Lesson Learned

| # | Lesson | Root cause | Prevention |
|---|--------|-----------|------------|
| 1 | Next.js embed absolute path in manifest | Design flaw in SSR — path bake at build | Use `output: "standalone"` or build-on-VPS |
| 2 | Cross-machine rsync not tested | No pre-deploy check for path validity | Add check: `grep -q "/Users/" .next/ && FAIL` |
| 3 | 6min downtime before detect | Manual verify = slow | Add health check: `curl /admin → grep "React"` |

**Why This Happened**:
> Next.js production build optimize for single-machine deployment. rsync cross-machine violate SSR assumption. Dev should NOT bypass build-on-target.
