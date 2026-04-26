# INCIDENT-BUNDLE-FINAL — pnpm Workspace Lockfile Corruption (23/4/2026)

| Field | Value |
|-------|-------|
| ID | INCIDENT-BUNDLE-FINAL-20260423 |
| Ngày | 2026-04-23 14:25 |
| Severity | 🔴 CRITICAL |
| Downtime | ~10 phút (14:15 → 14:25 rollback) |
| Ảnh hưởng | Web build FAIL 31798 TS errors → pos-web offline |
| Root cause | `pnpm install --filter api` break root workspace lockfile |
| Trigger | 7-commit bundle deploy (Media Library + email + branches + dialog + password + roles + header) |
| Người phát hiện | Deploy script error |
| Người xử lý | Opus (full rollback) |
| Status | ✅ CLOSED |

## Timeline

| Thời điểm | Sự kiện |
|-----------|---------|
| 14:15 | Backup `.env` + DB pos_db (8.5MB) ✅ |
| 14:15 | Rsync source code (7 commit) OK |
| 14:15 | Opus verify: 7 commits on develop (Media Library, email field, branches, dialog, password, roles, header regression fix) |
| 14:16 | `npm run db:migrate` → Migration 0038 media_assets applied ✅ |
| 14:16 | `pnpm install --filter api` → cài sharp + multer deps |
| 14:16 | pnpm workspace: install `sharp@0.33.1` (native C++ binding cần build) |
| 14:17 | sharp build fail: `error: 'vips.h' file not found` (VPS thiếu libvips-dev) |
| 14:17 | pnpm fallback: skip native build, install pre-built binary |
| 14:17 | pnpm update root `pnpm-lock.yaml` (add sharp + multer entry) |
| 14:17 | Root workspace lockfile CORRUPTION: `pnpm-lock.yaml` conflict with apps/web deps |
| 14:17 | `pnpm --filter api build` → OK (api-only, local node_modules OK) |
| 14:18 | `pm2 restart pos-api` → HTTP 200 ✅ |
| 14:18 | `pnpm build` (root intent web) → resolve deps from broken lockfile |
| 14:18 | **Build FAIL**: 31798 TS errors |
| 14:19 | Error samples: |
| 14:19 | `Cannot find namespace 'React'` |
| 14:19 | `Module '@/components' not found` |
| 14:19 | `error TS2688: Cannot find type definition file for 'node'` |
| 14:20 | `pnpm install --frozen-lockfile` root → vẫn FAIL 31442 errors (lockfile đã broken) |
| 14:21 | Opus try: `pnpm install` (allow lockfile rewrite) → resolve 5000 errors, still 26000 left |
| 14:24 | ABORT build, trigger ROLLBACK |
| 14:24 | Opus rollback `/opt/pos-system/` → backup state 09:05 sáng |
| 14:25 | pos-api + pos-web restart HTTP 200 ✅ |

## Root Cause Analysis

**pnpm workspace dependency resolution**:
- Root `pnpm-lock.yaml` = single source of truth cho ALL packages (api + web + core)
- `pnpm install --filter api` = partial install, nhưng update root lockfile
- sharp compile fail → pnpm add pre-built fallback entry
- Fallback entry BREAK web resolution (web expect different sharp version / dependency tree)

**Why `--frozen-lockfile` not help**:
- Lockfile đã corrupted → `--frozen-lockfile` enforce broken state
- `--frozen-lockfile` prevent rewrite, KHÔNG can fix corruption
- Only `pnpm install` (allow rewrite) can rebuild, nhưng VPS thiếu native build tools

**Missing native deps**:
- VPS: `build-essential`, `libvips-dev`, `python3` không cài
- sharp require: `libvips`, `pkg-config`, `g++`
- Migration 0038 thêm media upload → need sharp → deploy trigger `pnpm install`

## Mất data

- ❌ 7 commits chưa deploy: Media Library, email field, branches, dialog, password, roles, header fix
- ❌ Migration 0036, 0037, 0038 **ĐÃ APPLY trên production database**
- ⚠️ DB có media_assets table nhưng backend (rollback) không handle → need re-deploy sau migration apply

## Rollback Trade-off

```
State: 14:24 rollback → 09:05 sáng code version
Commits mất: 7 commit (5 hours work)
Database:   ❌ rollback không thể (migrations applied)
           → backend code KHÔNG có migration 0038 handler
           → next deploy BẮT BUỘ include media_assets migration
```

## Rule ban hành

**File**: `feedback_pnpm_workspace_deploy_strategy.md`

```markdown
## pnpm Workspace Deploy Rules

### Forbidden on VPS Production

❌ `pnpm install --filter <pkg>` 
- Partial install risk breaking root lockfile
- KHÔNG dùng ngay cả test deploy

❌ `pnpm --filter <pkg> build`
- Phải build từ root hoặc package-local

### Approved Workflow

**Option 1: Full Install (Recommended)**
```bash
# VPS production deploy
git pull origin main
pnpm install --frozen-lockfile        # all packages, enforce lock
cd apps/api
pnpm build                            # cd + build, NOT --filter
pm2 restart pos-api
```

**Option 2: CI Build + Artifact**
```bash
# Local/CI build ALL (api + web)
pnpm install --frozen-lockfile
pnpm build                            # root: build all
rsync dist/ user@vps:/opt/...

# VPS only restart (no build)
pm2 restart all
```

**Option 3: Docker (Best for native deps)**
```dockerfile
# apps/api/Dockerfile
FROM node:20-alpine
RUN apk add --no-cache python3 build-essential
WORKDIR /app
COPY pnpm-lock.yaml .
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
CMD ["node", "dist/main.js"]
```

### Pre-Deploy Checklist

```bash
# 1. Verify pnpm-lock.yaml not corrupted
pnpm install --frozen-lockfile --dry-run && echo "OK" || exit 1

# 2. Ensure native deps available
which python3 gcc g++ libvips-config || {
  echo "WARN: missing native build tools"
  # For fresh VPS: apt install -y build-essential libvips-dev python3
}

# 3. Build test (staging branch)
pnpm build && echo "OK" || exit 1

# 4. Only then: production rsync
```

### Migration + New Deps

When migration add new package (e.g. sharp for media):

```bash
# 1. Local: add package + test
pnpm add sharp
pnpm build
git commit -am "feat: add media library"

# 2. VPS pre-deploy prep:
# - Install native build tools
# - Test pnpm install --frozen-lockfile
# - Backup DB + code

# 3. Deploy full workflow (NOT --filter)
```
```

## Lesson Learned

| # | Lesson | Why | Prevention |
|---|--------|-----|-----------|
| 1 | `--filter` break workspace lockfile | pnpm partial install = global state change | Use root `pnpm install` only |
| 2 | VPS missing native tools | sharp/v8 need compile on Linux | Pre-provision VPS: build-essential, libvips |
| 3 | DB migration not rollback | Migration already apply on live DB | Migration 0038 must pair with code deploy |
| 4 | `--frozen-lockfile` can't fix | Frozen enforce corruption, not prevent | Test `--frozen-lockfile --dry-run` pre-deploy |

**Why This Happened**:
> pnpm workspace = monorepo dependency ecosystem linker tight. Partial install (`--filter`) is "isolated view" that hidden root state change. Production deploy NOT allow partial workflow.

## Post-Incident Actions

1. **Immediate**:
   - Re-deploy 7 commits (with migration 0038)
   - Verify media_assets table structure match migration
   - Test upload flow end-to-end

2. **Short-term (this week)**:
   - Provision VPS: `apt install build-essential libvips-dev python3`
   - Add deploy script validation: `pnpm install --frozen-lockfile --dry-run` pre-deploy

3. **Medium-term (next sprint)**:
   - Switch API build to Docker (eliminate native build on VPS)
   - Add CI/CD pre-deploy test (pnpm build on container)
   - Document: "Never --filter on production"
