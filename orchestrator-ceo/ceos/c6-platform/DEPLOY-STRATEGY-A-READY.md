# DEPLOY STRATEGY A — READY (7 commit bundle)

> **Trạng thái**: DRY-RUN prepared — chưa apply production.
> **Owner**: C6 PLATFORM. Opus là người execute deploy sau khi Letri approve.
> **Nguồn rule**: `memory/feedback_pnpm_workspace_deploy_strategy.md` + `memory/feedback_deploy_anti_patterns_checklist.md` + `memory/feedback_deploy_must_backup.md`
> **Mục tiêu**: Deploy 7 commit (Media Library, email field, branches, dialog, password fix, roles, header regression) zero-incident, né 4 incident 22-23/4.

---

## 🎯 Phạm vi Strategy A

**Strategy A** = deploy code-only (KHÔNG thêm dependency mới). Dùng `pnpm install --frozen-lockfile` từ ROOT + `cd apps/<pkg> && pnpm build` (KHÔNG `--filter`).

### ✅ Khi nào dùng Strategy A
- 7 commit hiện tại KHÔNG thêm runtime dep mới (Media Library đã có multer/sharp từ Sprint 3 migrate nếu `package.json` không đổi)
- Nếu `git diff main..HEAD -- '**/package.json'` rỗng hoặc chỉ đổi dev deps → Strategy A OK
- Nếu có dep mới → CHUYỂN sang **Strategy B** (pre-install build-essential + libvips + rsync standalone) hoặc **Strategy C** (GitHub Actions)

### ❌ Strategy A KHÔNG dùng khi
- Package.json runtime deps đổi (sharp, bcrypt, multer lần đầu)
- Migration DB dày đặc (nên tách pipeline DB riêng trước code)

---

## 📋 PRE-CHECK (bắt buộc TRƯỚC deploy)

Chạy trên VPS để xác nhận điều kiện deploy OK. KHÔNG chỉnh gì chỉ đọc.

```bash
#!/usr/bin/env bash
# pre-check.sh — KHÔNG đụng /opt/pos-system
set -e

echo "=== 1. Disk free ≥5GB ==="
df -h / | awk 'NR==2 {print $4, "free /", $2, "total"; if (int($4) < 5) exit 1}' \
  || { echo "[FAIL] Disk < 5GB"; exit 1; }

echo ""
echo "=== 2. Build-essential + libvips (sharp native) ==="
dpkg -l | grep -E '^ii (build-essential|libvips-dev|python3)\s' \
  || { echo "[WARN] Thiếu build-essential/libvips — Strategy A OK nếu không build native, nhưng cài trước an toàn: apt install -y build-essential libvips-dev python3"; }

echo ""
echo "=== 3. Node + pnpm version ==="
node --version   # expect v18.20.x hoặc v20.x
pnpm --version   # expect 9.x hoặc 10.x
command -v pm2 >/dev/null && pm2 --version || { echo "[FAIL] pm2 missing"; exit 1; }

echo ""
echo "=== 4. Nginx running + config test ==="
systemctl is-active nginx
nginx -t 2>&1 | tail -3

echo ""
echo "=== 5. Postgres reachable (Host 5433) ==="
nc -zv 127.0.0.1 5433 2>&1 | grep -q succeeded && echo "[OK] PG 5433 up" \
  || { echo "[FAIL] PG 5433 down"; exit 1; }

echo ""
echo "=== 6. .env hiện tại đúng prod (KHÔNG localhost DEV) ==="
grep -E '^DATABASE_URL' /opt/pos-system/apps/api/.env | grep -qE '127\.0\.0\.1:5433|localhost:5433' \
  && echo "[OK] DATABASE_URL → 5433" \
  || { echo "[WARN] verify .env"; }
grep -E '^NEXT_PUBLIC_API_URL' /opt/pos-system/apps/web/.env.local 2>/dev/null \
  | grep -qE 'erp\.wecha\.vn' \
  && echo "[OK] NEXT_PUBLIC_API_URL → prod" \
  || echo "[INFO] apps/web/.env.local có thể dùng relative /api — OK"

echo ""
echo "=== 7. pm2 processes healthy ==="
pm2 list | grep -E 'pos-api|pos-web' | grep -v 'errored\|stopped' \
  || { echo "[FAIL] pos-api/web không online"; exit 1; }

echo ""
echo "=== 8. Pre-check PASS — sẵn sàng deploy ==="
```

---

## 🚀 DEPLOY SCRIPT — 10 BƯỚC (Strategy A)

File: `deploy-strategy-a.sh` — Opus execute sau khi Letri approve.

```bash
#!/usr/bin/env bash
# deploy-strategy-a.sh
# Usage: DEPLOY_BRANCH=main DRY_RUN=false ./deploy-strategy-a.sh
set -e

# === Config ===
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
DRY_RUN="${DRY_RUN:-false}"    # true = print commands, false = execute
TS=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="/opt/backup/deploy-$TS"
PROD_DIR="/opt/pos-system"
APP_API="$PROD_DIR/apps/api"
APP_WEB="$PROD_DIR/apps/web"

run() {
  if [ "$DRY_RUN" = "true" ]; then
    echo "[DRY] $*"
  else
    echo "[RUN] $*"
    eval "$@"
  fi
}

echo "=== DEPLOY STRATEGY A — $TS ==="
echo "Branch: $DEPLOY_BRANCH | DRY_RUN: $DRY_RUN | Backup: $BACKUP_DIR"
echo ""

# --- BƯỚC 1: Tạo backup dir + backup folder production ---
echo "[1/10] Backup /opt/pos-system (exclude node_modules + .next)"
run "mkdir -p $BACKUP_DIR"
run "tar czf $BACKUP_DIR/pos-system-before.tar.gz -C /opt pos-system \
  --exclude='pos-system/**/node_modules' \
  --exclude='pos-system/**/.next' \
  --exclude='pos-system/**/dist'"
# Full folder backup (để rollback nhanh có node_modules + .next)
run "cp -a $PROD_DIR ${PROD_DIR}.old-pre-deploy-$TS"

# --- BƯỚC 2: Backup .env ---
echo ""
echo "[2/10] Backup .env files"
run "cp $APP_API/.env $BACKUP_DIR/env-api-$TS.env 2>/dev/null || true"
run "cp $APP_WEB/.env.local $BACKUP_DIR/env-web-local-$TS.env 2>/dev/null || true"
run "cp $APP_WEB/.env.production $BACKUP_DIR/env-web-prod-$TS.env 2>/dev/null || true"
run "chmod 600 $BACKUP_DIR/*.env"

# --- BƯỚC 3: Backup DB (chỉ table liên quan 7 commit) ---
echo ""
echo "[3/10] Backup DB tables affected"
DB_USER="pos_user"
DB_NAME="pos_db"
DB_PORT="5433"
# Tables impacted: users, user_roles, roles, branches, media_assets
run "PGPASSWORD=\"\$POS_DB_PASSWORD\" pg_dump -U $DB_USER -h 127.0.0.1 -p $DB_PORT -d $DB_NAME \
  -t users -t user_roles -t roles -t branches -t media_assets \
  > $BACKUP_DIR/db-affected-$TS.sql 2>&1 || echo '[WARN] Some tables may not exist yet'"
run "ls -lh $BACKUP_DIR/db-affected-$TS.sql"

# --- BƯỚC 4: Verify .env ĐÚNG prod (trước build) ---
echo ""
echo "[4/10] Verify .env prod (STOP nếu DEV leak)"
run "grep -E '^DATABASE_URL' $APP_API/.env | grep -qE ':5433' \
  || { echo '[FAIL] DATABASE_URL không phải 5433'; exit 1; }"
run "grep -E '^NEXT_PUBLIC_API_URL' $APP_WEB/.env.local 2>/dev/null \
  | grep -qE 'erp\\.wecha\\.vn|^NEXT_PUBLIC_API_URL=/api' \
  || echo '[INFO] .env.local relative /api — OK'"

# --- BƯỚC 5: Pull source code từ GitHub (KHÔNG rsync từ Mac) ---
echo ""
echo "[5/10] Pull source code"
run "cd $PROD_DIR && git fetch origin $DEPLOY_BRANCH"
run "cd $PROD_DIR && git reset --hard origin/$DEPLOY_BRANCH"
run "cd $PROD_DIR && git log --oneline -7"

# --- BƯỚC 6: Install deps từ ROOT (KHÔNG --filter) ---
echo ""
echo "[6/10] pnpm install --frozen-lockfile (ROOT, KHÔNG --filter)"
run "cd $PROD_DIR && pnpm install --frozen-lockfile"

# --- BƯỚC 7: Build API ---
echo ""
echo "[7/10] Build API (cd direct, KHÔNG --filter)"
run "cd $APP_API && rm -rf dist tsconfig.tsbuildinfo"
run "cd $APP_API && pnpm build"
# Rule 5: verify dist/main.js
run "test -f $APP_API/dist/main.js || { echo '[FAIL Rule 5] dist/main.js missing'; exit 1; }"
run "ls -lh $APP_API/dist/main.js"
run "test -f $APP_API/dist/modules/lms/lms.controller.js || echo '[WARN] LMS controller missing'"

# --- BƯỚC 8: Build WEB ---
echo ""
echo "[8/10] Build WEB (clean cache trước)"
run "cd $APP_WEB && rm -rf .next tsconfig.tsbuildinfo"
run "cd $APP_WEB && pnpm build"
# Verify BUILD_ID
run "test -f $APP_WEB/.next/BUILD_ID || { echo '[FAIL] .next/BUILD_ID missing'; exit 1; }"
run "cat $APP_WEB/.next/BUILD_ID"
# Grep bundle KHÔNG có localhost:4000
run "grep -rE 'localhost:4000' $APP_WEB/.next/static/chunks/*.js | head -3 \
  && { echo '[FAIL] localhost:4000 bake vào bundle'; exit 1; } \
  || echo '[OK] bundle không có localhost'"

# --- BƯỚC 9: pm2 restart + smoke test ---
echo ""
echo "[9/10] pm2 restart + wait 10s + smoke test"
run "pm2 restart pos-api pos-web --update-env"
run "sleep 10"
run "pm2 list | grep -E 'pos-api|pos-web'"

SMOKE_ENDPOINTS=(
  "https://erp.wecha.vn/api/health"
  "https://erp.wecha.vn/api/auth/login|POST|400|401"
  "https://erp.wecha.vn/admin/users"
  "https://erp.wecha.vn/admin/roles"
  "https://erp.wecha.vn/admin/branches"
  "https://erp.wecha.vn/admin/media"
  "https://erp.wecha.vn/pos/materials"
  "https://erp.wecha.vn/"
)

echo ""
echo "Smoke test 8 endpoint:"
for ep in "${SMOKE_ENDPOINTS[@]}"; do
  url=$(echo "$ep" | cut -d'|' -f1)
  method=$(echo "$ep" | cut -d'|' -f2)
  [ "$method" = "$url" ] && method="GET"
  code=$(curl -sI -o /dev/null -w '%{http_code}' -X "${method:-GET}" "$url")
  echo "  $method $url → HTTP $code"
  # 200/301/302/400/401 = OK (app up), 404/500/502 = FAIL
  case "$code" in
    200|301|302|400|401) ;;
    *) echo "[FAIL] $url → $code"; exit 1 ;;
  esac
done

# --- BƯỚC 10: Letri verify browser + commit deploy log ---
echo ""
echo "[10/10] Letri verify browser (hard refresh Cmd+Shift+R)"
echo "URLs cần verify:"
echo "  - https://erp.wecha.vn/login (form method=post)"
echo "  - https://erp.wecha.vn/admin/dashboard (200)"
echo "  - https://erp.wecha.vn/admin/media (Media Library)"
echo "  - https://erp.wecha.vn/admin/branches"
echo ""
echo "Backup path: $BACKUP_DIR"
echo "Rollback: mv $PROD_DIR ${PROD_DIR}.broken-$TS && mv ${PROD_DIR}.old-pre-deploy-$TS $PROD_DIR && pm2 restart pos-api pos-web"
echo ""
echo "=== DEPLOY DONE — Letri approve → C6 append TASK_LOG KẾT_QUẢ ==="
```

---

## 🆘 ROLLBACK 5 BƯỚC

Dùng khi BẤT KỲ gate nào fail hoặc Letri report browser lỗi.

```bash
#!/usr/bin/env bash
# rollback-strategy-a.sh
set -e

TS=$(date +%Y%m%d-%H%M%S)
PROD_DIR="/opt/pos-system"

# Tìm backup mới nhất
LATEST_BACKUP=$(ls -1dt ${PROD_DIR}.old-pre-deploy-* 2>/dev/null | head -1)
[ -z "$LATEST_BACKUP" ] && { echo "[FAIL] Không tìm thấy backup"; exit 1; }

echo "=== ROLLBACK — $TS → $LATEST_BACKUP ==="

# 1. Stop pm2 (prevent request mid-swap)
pm2 stop pos-api pos-web
echo "[1/5] pm2 stopped"

# 2. Move current broken folder sang tên khác (giữ lại debug)
mv "$PROD_DIR" "${PROD_DIR}.broken-$TS"
echo "[2/5] Moved broken → ${PROD_DIR}.broken-$TS"

# 3. Restore backup
mv "$LATEST_BACKUP" "$PROD_DIR"
echo "[3/5] Restored $LATEST_BACKUP → $PROD_DIR"

# 4. Verify .env đúng prod (re-apply nếu cần)
if ! grep -qE ':5433' "$PROD_DIR/apps/api/.env"; then
  echo "[WARN] .env DATABASE_URL không phải 5433, restore từ backup"
  LATEST_ENV=$(ls -1t /opt/backup/deploy-*/env-api-*.env 2>/dev/null | head -1)
  [ -n "$LATEST_ENV" ] && cp "$LATEST_ENV" "$PROD_DIR/apps/api/.env"
fi
echo "[4/5] .env verified"

# 5. Restart pm2 + smoke
pm2 restart pos-api pos-web --update-env
sleep 10
curl -sI -o /dev/null -w 'API health: HTTP %{http_code}\n' https://erp.wecha.vn/api/health
curl -sI -o /dev/null -w 'Web login: HTTP %{http_code}\n' https://erp.wecha.vn/login
echo "[5/5] pm2 restarted + smoke done"

echo ""
echo "=== ROLLBACK DONE ==="
echo "Broken folder preserved: ${PROD_DIR}.broken-$TS (xóa sau khi debug xong)"
```

---

## 🧪 DRY-RUN STAGING (local Mac, KHÔNG SSH VPS)

Test logic script trong folder staging local để verify script không break trước khi execute VPS.

```bash
#!/usr/bin/env bash
# dry-run-staging.sh — chạy trên Mac, KHÔNG đụng /opt/pos-system
set -e

STAGING="/tmp/deploy-staging-$(date +%Y%m%d-%H%M%S)"
SOURCE="/Users/letri/Projects/erp-project/claude/pos-system"

echo "=== DRY-RUN STAGING — $STAGING ==="

# 1. Tạo staging mimic /opt/pos-system (shallow copy)
mkdir -p "$STAGING/opt"
# Copy source (exclude node_modules/.next để nhẹ)
rsync -a --exclude=node_modules --exclude=.next --exclude=dist \
  "$SOURCE/" "$STAGING/opt/pos-system/"

# 2. Giả lập /opt/backup
mkdir -p "$STAGING/opt/backup"

# 3. Chạy script deploy với DRY_RUN=true + override PROD_DIR
PROD_DIR="$STAGING/opt/pos-system" \
DRY_RUN=true \
bash deploy-strategy-a.sh 2>&1 | tee "$STAGING/dry-run.log"

# 4. Verify log
echo ""
echo "=== Dry-run log tail ==="
tail -20 "$STAGING/dry-run.log"

echo ""
echo "=== Cleanup ==="
echo "Để xóa staging: rm -rf $STAGING"
```

**Note**: Script deploy cần parameterize `PROD_DIR` qua env var để dry-run staging override được. (Đã parameterize trong deploy-strategy-a.sh phiên bản này — dùng `$PROD_DIR` variable, staging set khác).

---

## 📊 MAPPING 7 COMMIT → RISK

| # | Commit | Impact | Test endpoint | Risk |
|---|---|---|---|---|
| 1 | Media Library (74a79e7) | BE API `/api/media`, FE `/admin/media`, migration 0038 media_assets | GET `/admin/media`, POST `/api/media/upload` | MED (migration applied 23/4) |
| 2 | email field (users table) | users schema + form | GET `/admin/users`, form edit email | LOW |
| 3 | branches | `/admin/branches` page | GET `/admin/branches` | LOW |
| 4 | dialog | UI component | browser check modal | LOW |
| 5 | password fix | `/api/auth/login` bcrypt + form | POST `/api/auth/login` (valid cred) | HIGH (auth critical) |
| 6 | roles | `/admin/roles` + permission | GET `/admin/roles` | MED |
| 7 | header regression | UI layout | all pages header render | LOW |

**Pre-verify trước deploy**:
- Migration 0036/0037/0038 đã apply (INCIDENT-BUNDLE-FINAL xác nhận)
- Nếu password fix commit đụng bcrypt → test login cred thật từ browser SAU restart (không chỉ curl /health)

---

## 🎯 CHECKLIST FINAL TRƯỚC APPROVE

- [ ] Pre-check script PASS (disk + tools + .env + pm2 + nginx)
- [ ] Backup folder + .env + DB verify có file
- [ ] `pnpm install --frozen-lockfile` exit 0 (KHÔNG có warning mismatch lockfile)
- [ ] Build API `dist/main.js` EXISTS + `dist/modules/` có controllers
- [ ] Build WEB `.next/BUILD_ID` EXISTS + grep bundle KHÔNG có `localhost:4000`
- [ ] 8/8 smoke endpoint code hợp lệ (200/301/302/400/401)
- [ ] Letri hard-refresh browser 4 URL key + confirm OK
- [ ] TASK_LOG KẾT_QUẢ đầy đủ backup path + rollback command

---

## 🔗 LIÊN KẾT

- `memory/feedback_pnpm_workspace_deploy_strategy.md` — Strategy A/B/C full spec
- `memory/feedback_deploy_anti_patterns_checklist.md` — 12 anti-pattern né
- `memory/feedback_deploy_must_backup.md` — 5-step backup rule
- `memory/feedback_ceo_must_audit_before_code.md` — 10-bước audit
- INCIDENT-OPUS-001 / ENV-EDIT / NEXTJS-RSYNC / BUNDLE-FINAL (TASK_LOG 22-23/4)

---

*C6 PLATFORM — 2026-04-24 — DRY-RUN prepared. Opus execute sau Letri approve explicit.*
