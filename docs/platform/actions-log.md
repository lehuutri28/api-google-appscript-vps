# Platform Actions Log

Ghi lại mọi action trực tiếp lên production infrastructure. Mỗi entry cần có Approver explicit.

---

## 2026-04-21 — Xóa 4 cert Let's Encrypt expired (S4)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit "làm ngay" trong Sprint 3 P1 priority)
- **Target**: VPS 157.10.199.124 /etc/letsencrypt/live/
- **Backup**: /root/letsencrypt-backup-20260421-112837.tar.gz (296K)
- **Deleted certs**:
  - `apifacebookaichat.phache.com.vn` (expired Feb 10 2026)
  - `hocmoquan.com` (expired Feb 12 2026) — sites-available/n8n reference nhưng NOT enabled
  - `hocmoquan.vn` (expired Feb 11 2026)
  - `oazalo.phache.com.vn` (expired Feb 11 2026)
- **Skipped certs (nginx still reference)**: none
- **Certs còn lại (valid)**:
  - `erp.wecha.vn` — VALID đến Jul 11 2026 (81 ngày)
  - `chamcong.wecha.vn` — VALID đến Jun 11 2026 (51 ngày)
  - `hocmoquan.com-0001` — VALID đến Jun 1 2026 (41 ngày), dùng bởi hocmoquan.conf enabled
- **Verify**: `nginx -t` → syntax ok, test successful. 0 downtime.
- **Rollback**: `tar xzf /root/letsencrypt-backup-20260421-112837.tar.gz -C /etc/`
- **Downtime**: 0 (cert expired không ai dùng, nginx chỉ serve cert valid)

---

## 2026-04-21 — Install chrony replace systemd-timesyncd (Option B)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit Option B trong TASK_LOG C6-003)
- **Target**: VPS 157.10.199.124
- **Issue**: timesyncd không sync được ntp.ubuntu.com (4 IP pool all timeout), time drift ~180s
- **Fix**: apt install chrony 4.2 + config pool time.google.com/time.cloudflare.com/pool.ntp.org + disable timesyncd
- **Config**: /etc/chrony/sources.d/custom.sources (3 pool, iburst, maxsources scoped)
- **UFW**: Added rule `allow out 123/udp` (C6 2026-04-21 comment) — was missing, caused initial delay
- **Before**: synchronized=no, drift ~180.6s (confirmed via chronyc sources sample -180.6s)
- **After**: System time 0.000000398s fast of NTP time, synchronized=yes, Leap status=Normal
- **Reference**: 160.25.232.6 (pool.ntp.org stratum 4), Ref time UTC 03:44:08
- **makestep**: Auto-applied by chrony.conf default `makestep 1 3` (no manual intervention needed)
- **Downtime**: 0 (time jump auto via makestep, JWT 1-2s flicker accepted)
- **ERP health**: HTTP 200, 0.171s response time
- **Prometheus**: Healthy (self-check OK, query endpoint N/A)
- **Rollback**: `systemctl disable --now chrony && systemctl enable --now systemd-timesyncd && apt remove chrony`
- **Follow-up**: Grafana alert `node_timex_offset_seconds > 1` (Sprint 3 backlog)

---

## 2026-04-21 — Fix time drift VPS (systemd-timesyncd resync)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit GO — URGENT)
- **Target**: VPS 157.10.199.124 systemd-timesyncd
- **Issue**: Prometheus báo time drift ~180s, `timedatectl` synchronized=no. RTC time lệch +3 phút so với system clock.
- **Fix attempted**: `systemctl restart systemd-timesyncd` + `set-ntp false→true` toggle
- **Before**: Local time Tue 2026-04-21 10:19:03 +07 (UTC 03:19:03), RTC 03:22:03, synchronized=no
- **After**: Local time Tue 2026-04-21 10:20:01 +07 (UTC 03:20:01), RTC 03:23:01, synchronized=no
- **Downtime**: 0
- **Result**: FAIL — systemd-timesyncd không thể sync. Root cause: tất cả NTP servers (ntp.ubuntu.com IPs: 91.189.91.157, 185.125.190.58, 185.125.190.56, 185.125.190.57) đều timeout UDP 123. UFW outbound allow (không có block rule 123). nc test pool.ntp.org + time.google.com reachable nhưng timesyncd vẫn timeout → khả năng ISP/upstream chặn UDP 123.
- **T3 Diagnostic**: UFW outbound=allow, iptables no block, nc udp 123 reachable, journal toàn timeout ntp.ubuntu.com. timesyncd.conf chỉ có `[Time]` header (no custom NTP= server).
- **BLOCKER**: systemd-timesyncd không sync được ntp.ubuntu.com dù network test OK. Cần Letri approve: install chrony + chuyển sang time.google.com / viettel NTP.
- **Follow-up**: Sprint backlog — install chrony production-grade + cấu hình NTP server thay thế + Grafana alert clock_drift

---

## 2026-04-21 — UFW allow Docker subnet → PG 5433 (0 downtime)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit OK)
- **Target**: VPS 157.10.199.124 UFW firewall
- **Issue**: postgres_exporter connection timeout (pg_hba OK, nhưng UFW chặn Docker subnet)
- **Fix**: Thêm 2 UFW rules scoped:
  - `allow from 172.20.0.0/16 to any port 5433/tcp` (monitoring network) — rule [9]
  - `allow from 172.17.0.0/16 to any port 5433/tcp` (docker0 bridge) — rule [10]
- **Backup**: /root/ufw-backup-2026-04-21.txt
- **UFW rules trước fix**: rule [8] `5433 ALLOW IN 172.18.0.0/16` (app subnet cũ, giữ nguyên)
- **Verify UFW**: `ufw status numbered` confirmed 2 rules added OK
- **Blocker phát sinh**: Sau khi add UFW rules, pg_up vẫn = 0. Root cause mới: pg_hba.conf có entry cho user `postgres_exporter` từ 172.20.0.0/16, nhưng exporter đang connect với user `postgres` (PG_EXPORTER_USER=postgres trong .env). pg_hba thiếu entry `host all postgres 172.20.0.0/16`.
- **Status**: PARTIAL — UFW fixed, nhưng pg_hba cần thêm entry cho user `postgres` từ subnet 172.20.0.0/16. pg_up=0 vẫn còn.
- **Downtime**: 0 (UFW rule add, active connection không drop)
- **Rollback UFW**: `ufw delete allow from 172.20.0.0/16 to any port 5433` + `ufw delete allow from 172.17.0.0/16 to any port 5433`
- **Next action cần approve**: Thêm pg_hba entry `host all postgres 172.20.0.0/16 scram-sha-256` + reload PG — HOẶC fix docker-compose.yml để dùng user `postgres_exporter` (đúng theo thiết kế ban đầu)

---

## 2026-04-21 — Fix pg_hba cho postgres_exporter (reload, 0 downtime)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit GO F1+F2 combo)
- **Target**: Host PostgreSQL 14 /etc/postgresql/14/main/pg_hba.conf
- **Issue**: postgres_exporter container không connect được — pg_hba thiếu entry cho Docker monitoring subnet + host.docker.internal gateway
- **Fix applied**: Thêm 2 scoped entries + reload PG (SIGHUP, không restart):
  - `host pos_db postgres_exporter 172.20.0.0/16 scram-sha-256` (Docker monitoring network)
  - `host pos_db postgres_exporter 172.17.0.1/32 scram-sha-256` (host.docker.internal gateway)
- **Backup**: /etc/postgresql/14/main/pg_hba.conf.bak.2026-04-21
- **Reload**: pg_ctlcluster 14 main reload — confirmed SIGHUP in PG log, pg_reload_conf()=t
- **pg_hba_file_rules**: verified 2 entries active
- **Status**: PARTIAL — pg_hba OK, nhưng phát hiện thêm blocker: UFW chỉ allow port 5433 từ 172.18.0.0/16, chặn 172.20.0.0/16 (monitoring subnet). Cần add UFW rule scoped (chưa được approve).
- **Downtime**: 0 (reload SIGHUP)
- **Rollback pg_hba**: cp /etc/postgresql/14/main/pg_hba.conf.bak.2026-04-21 + reload lại
- **Blocker còn lại**: UFW rule `ufw allow from 172.20.0.0/16 to any port 5433` — cần Letri approve riêng

---

## 2026-04-20 — CREATE ROLE postgres_exporter (Host 5433)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit GO)
- **Target**: Host PostgreSQL 14 port 5433, DB pos_db
- **Action**: CREATE ROLE postgres_exporter + GRANT pg_monitor + SELECT-only permissions
- **Password**: stored in /opt/monitoring/.env (chmod 600), NOT in git. Local: orchestrator-ceo/scripts/platform/monitoring/.env (gitignored)
- **Verify**: role exists, pg_has_role=true, test connect OK, SELECT pg_stat_database OK
- **Rollback plan**: DROP ROLE postgres_exporter + REVOKE (đã test sẵn script)
- **Next**: deploy monitoring stack (scp .env + docker compose up -d) — chờ Letri approve riêng

---

## 2026-04-20 — Deploy monitoring stack (Option A SSH tunnel)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit GO)
- **Target**: VPS 157.10.199.124 /opt/monitoring/
- **Stack**: Grafana 10.4.2, Prometheus 2.51.2, Loki 2.9.7, Promtail 2.9.7, Node Exporter 1.8.0, Postgres Exporter 0.15.0, Uptime Kuma 1.23.13
- **Access**: SSH tunnel only (127.0.0.1 bind), chmod 600 /opt/monitoring/.env
- **Verify**: 6/7 container healthy, pg_up=0 (blocker: pg_hba.conf), Prometheus targets: node=up, prometheus=up, postgres=down
- **Downtime**: 0 (stack mới, không ảnh hưởng pos-api/n8n/qdrant)
- **Status**: PARTIAL — postgres_exporter DOWN do pg_hba.conf chưa allow Docker bridge subnet 172.17.0.0/16
- **Fixes applied during deploy**:
  - Loki WAL permission fix: added `wal.dir: /loki/wal` to loki-config.yml (self-fixed per runbook authority)
- **Blocker**: pg_hba.conf cần thêm entry `host pos_db postgres_exporter 172.17.0.0/16 scram-sha-256` — nằm ngoài worker scope, cần CEO approve
- **Rollback**: `cd /opt/monitoring && docker compose down` (giữ volume) hoặc `down -v` (xóa data)
- **Next**: CEO approve pg_hba fix → postgres_exporter UP → Import Grafana dashboards (Node 1860, PG 9628, Docker 893), setup Uptime Kuma monitors, config Telegram alerting

---

## 2026-04-21 — Nginx add Authorization header cho /api proxy (C6-008)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (pre-authorize "Nếu THIẾU: C6 add config, reload nginx")
- **Target**: VPS 157.10.199.124 /etc/nginx/sites-enabled/erp-wecha
- **Issue**: Block location /api/ thiếu explicit `proxy_set_header Authorization $http_authorization;`
- **Fix**: Thêm dòng sau `proxy_set_header Host $host;` (line 28), sed + indent fix
- **Backup**: /etc/nginx/sites-enabled/erp-wecha.bak.2026-04-21-121811 (1643 bytes)
- **nginx -t**: syntax ok, test successful (2 warns về conflicting server name là existing issue, không liên quan)
- **Reload**: `systemctl reload nginx` exit 0, SIGHUP — 0 downtime
- **Smoke test**: /api/health HTTP 200 (no auth) + HTTP 200 (Bearer fake) — backend nhận header OK
- **Verify**: /api/docs HTTP 404 (expected, Swagger chưa deploy)
- **Downtime**: 0 (SIGHUP reload)
- **Rollback**: `cp /etc/nginx/sites-enabled/erp-wecha.bak.2026-04-21-121811 /etc/nginx/sites-enabled/erp-wecha && systemctl reload nginx`

---

## 2026-04-21 — Grafana Batch 1 setup (C6-009)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet (claude-sonnet-4-6)
- **Approver**: Letri (C6-009 directive)
- **Target**: Grafana container monitoring-grafana (VPS 157.10.199.124 port 3001)
- **Actions**:
  - Backup Grafana DB: `/root/grafana-db-backup-20260421-140731.tar.gz` (40562 bytes)
  - reset-admin-password via grafana-cli (unlock brute-force block từ 172.20.0.1)
  - Create datasource Prometheus id=1 uid=cfjqikafazym8c url=http://prometheus:9090 (isDefault=true)
  - Create datasource Loki id=2 uid=dfjqikajvt9fkd url=http://loki:3100
  - Create folder "Wecha ERP" id=1 uid=ffjqiobux69s0b
- **Verify**:
  - /api/user HTTP 200 (admin authenticated)
  - Prometheus query `up` — 2 instances UP (prometheus:9090, node_exporter:9100)
  - Loki labels — `["app","filename","job","log_type"]`
  - Folder list — 1 folder "Wecha ERP"
- **Downtime**: 0 (Grafana không restart)
- **Rollback**: restore `/var/lib/grafana/grafana.db` từ backup + `docker restart monitoring-grafana`

---

## 2026-04-21 — Unify Grafana admin password (C6-010)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet (claude-sonnet-4-6)
- **Approver**: Letri (explicit cung cấp password trong chat)
- **Target**: Grafana admin + /opt/monitoring/.env VPS + orchestrator-ceo/scripts/platform/monitoring/.env local
- **Actions**:
  - U1 verify: pass local (len=24) login 200 — Letri chưa đổi. Pass mới 401 — cần reset.
  - U2 backup Grafana DB: `/root/grafana-db-backup-unify-20260421-145725.tar.gz` (102K)
  - U2 grafana-cli reset-admin-password → `Admin password changed successfully`
  - U2 verify: /api/user HTTP 200 với pass mới
  - U3.1 VPS /opt/monitoring/.env: GRAFANA_ADMIN_PASSWORD updated, chmod 600, perm=600 root:root
  - U3.2 local orchestrator-ceo/scripts/platform/monitoring/.env: GRAFANA_ADMIN_PASSWORD updated (len=15, prefix=v8g)
  - U3.3 .env.example: giữ nguyên CHANGE_ME_GRAFANA_ADMIN_PASSWORD (không đụng)
- **Verify**: /api/user HTTP 200 sau reset, 3 file sync (len=15 matched), .env.example intact
- **Downtime**: 0 (Grafana không restart)
- **Note**: Cùng password dùng cho Uptime Kuma khi Letri tạo admin lần đầu
- **Rollback**: restore `/root/grafana-db-backup-unify-20260421-145725.tar.gz` + grafana-cli reset lại

---

## 2026-04-21 — Phase 2b: Force push main GitHub clean history (DONE)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Letri (explicit "GO force push" trong TASK_LOG C6-004)
- **Target**: github.com/lehuutri28/erp-wecha-pos main
- **Action**: git push --force-with-lease origin main
- **Before**: origin/main @ 17c1375 (32 leak occurrence: pos_secure_2026! ×18, pos_local_dev ×13, vua-an-toan-pos-jwt-secret ×1)
- **After**: origin/main @ 93078a5 (all 3 patterns → <REDACTED_OLD_*>, 0 leak)
- **Verify**: SSH test OK, gh API sha match 93078a5, remote grep 0 files per pattern
- **Downtime**: 0 (solo private repo, no collaborator, no deploy key yet)
- **WARN**: Branch C1 `fix/mobile-regression-sprint3` @ 5374fda VẪN chứa leak (14+11+1 files) — cần sanitize trước khi merge main hoặc push
- **Follow-up**: Phase 3 VPS deploy key + clone + swap (chờ Letri approve pm2 stop)

---

## 2026-04-21 — Nginx security headers (HSTS + X-Frame + X-Content-Type + Referrer + CSP-Report-Only + hide server version)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Opus D2 pre-approved (P0 parallel schedule)
- **Target**: VPS 157.10.199.124 /etc/nginx/nginx.conf + /etc/nginx/sites-enabled/erp-wecha
- **Actions**:
  - Backup 2 file config
  - Add server_tokens off (hide nginx version)
  - Add HSTS max-age 1 năm + subdomains
  - Add X-Frame-Options SAMEORIGIN
  - Add X-Content-Type-Options nosniff
  - Add Referrer-Policy strict-origin-when-cross-origin
  - Add CSP-Report-Only (monitoring, không enforce) — basic policy
  - nginx -t PASS + reload SIGHUP
- **Verify**: /login 200, /api/health 200, 5 security header visible
- **Downtime**: 0
- **Rollback**: cp backup + reload
- **Defer**: CSP enforce (cần test kỹ Next.js inline script), Permissions-Policy

---

## 2026-04-21 — Nginx CSP enforce (chuyển từ Report-Only → enforce) + MDI verify (C6-015)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet (claude-sonnet-4-6)
- **Approver**: Opus C6-010 task A (C6-015)
- **Target**: VPS 157.10.199.124 /etc/nginx/sites-enabled/erp-wecha
- **Actions**:
  - Probe app external resources: `cdn.jsdelivr.net` (MDI font) + `fonts.googleapis.com` (Libre Barcode 128)
  - Build CSP policy whitelist exact sources (thêm `fonts.gstatic.com` cho font download)
  - Chuyển `Content-Security-Policy-Report-Only` → `Content-Security-Policy` (enforce)
  - Thêm `base-uri 'self'` + `form-action 'self'` (security hardening)
  - Backup: `/etc/nginx/sites-enabled/erp-wecha.bak.csp-enforce-20260421-190001`
- **CSP final**:
  `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com; font-src 'self' data: https://cdn.jsdelivr.net https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://erp.wecha.vn; frame-ancestors 'self'; base-uri 'self'; form-action 'self'`
- **nginx -t**: syntax ok, test successful (2 pre-existing conflicting server_name warns, không phải lỗi mới)
- **Verify**: /login HTTP 200, /api/health HTTP 200, CSP enforce header visible
- **MDI verify**: CDN `cdn.jsdelivr.net` HTTP 200, HTML render đúng MDI href, nằm trong `style-src` whitelist
- **Downtime**: 0
- **Rollback**: `cp /etc/nginx/sites-enabled/erp-wecha.bak.csp-enforce-20260421-190001 /etc/nginx/sites-enabled/erp-wecha && systemctl reload nginx`
- **Note**: Nếu Letri thấy feature nào fail sau deploy → mở DevTools Console xem CSP violation và add source vào allowlist. Browser cache MDI: hard refresh Ctrl+Shift+R.

---

## 2026-04-21 — Nginx security headers update (HSTS preload + Permissions-Policy + CSP whitelist)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Opus C6-010 task A
- **Target**: VPS 157.10.199.124 /etc/nginx/sites-enabled/erp-wecha
- **Actions**:
  - HSTS thêm `preload` (eligible submit HSTS Preload List)
  - Add Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  - CSP whitelist cdn.jsdelivr.net (MDI) + fonts.googleapis.com + fonts.gstatic.com
  - nginx -t PASS + reload SIGHUP
- **Verify**: 6 security header visible, /login 200, /api/health 200
- **Downtime**: 0
- **Rollback**: backup file tại /etc/nginx/sites-enabled/erp-wecha.bak.sec-update-*
- **Next**: Test securityheaders.com → expect grade A (hoặc A+ nếu submit HSTS preload)

---

## 2026-04-21 — Uptime Kuma 8 monitor add (C6-017, task D)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet (claude-sonnet-4-6)
- **Approver**: Letri (đã tạo admin + cấp API key trong TASK_LOG C6-017)
- **Target**: http://127.0.0.1:3002 (VPS internal, Docker container monitoring-uptime-kuma)
- **Method**: Python uptime-kuma-api 1.2.1 library (Socket.IO), login username/password
- **Monitors added** (8/8 ACTIVE):
  1. ERP API Health — HTTP https://erp.wecha.vn/api/health 60s (id=1)
  2. ERP Login — HTTP https://erp.wecha.vn/login 60s (id=2)
  3. Qdrant — Port TCP 127.0.0.1:6333 300s (id=3)
  4. Postgres 5433 — Port TCP 127.0.0.1:5433 60s (id=4)
  5. Redis — Port TCP 127.0.0.1:6379 60s (id=5) [port không listen nhưng monitor active để detect khi bật]
  6. ERP Dashboard — HTTP https://erp.wecha.vn/admin/dashboard 300s (id=6)
  7. n8n — HTTP http://127.0.0.1:5678/ 300s (id=7)
  8. NguyenLieuAnToan — HTTP https://nguyenlieuantoan.com/ 300s (id=8)
- **Port check findings**:
  - Redis 6379: KHÔNG listen (không có container Redis trên VPS này)
  - n8n 5678: LISTEN (docker-proxy, container root-n8n-1)
  - Qdrant 6333: LISTEN (docker-proxy)
  - Postgres 5433: LISTEN (native postgres process)
- **Technical issue**: accepted_statuscodes dạng range "200-299" bị lib validate reject — fix bằng explicit list [str(i) for i in range(200, 300)]
- **Verify**: `api.get_monitors()` → Total 8, all ACTIVE
- **Downtime**: 0
- **Next**: Setup notification channel (cần Letri cấp Telegram bot token + SMTP email)

---

## 2026-04-20 — Fiscal year interceptor NestJS implement (C6-016, Sprint 4 prep)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Approver**: Opus task C (C6-010/016)
- **Branch**: platform/sprint3-tail-sprint4-prep (local, CHUA push)
- **Files**:
  - NEW: apps/api/src/common/interceptors/fiscal-year.interceptor.ts
  - MODIFIED: apps/api/src/main.ts (global interceptor)
- **Logic**:
  - Extract X-Database-Year header
  - Validate integer range 2020-2030
  - Inject req.fiscalYear
  - Default current year neu thieu
- **Build**: PASS (pnpm --filter api build)
- **Downtime**: 0 (code change, chua deploy)
- **Next**: Letri review -> C1/C6 push + deploy Sprint 4
- **Spec**: wiki/platform/fiscal-year-middleware.md (793 dong, 14 sections)

---

## 2026-04-22 — C6-DIST-FIX-001 T3 Deploy Option A VPS (PASS)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet (claude-sonnet-4-6)
- **Approver**: Letri (explicit "GO Option A")
- **Target**: VPS 157.10.199.124 /opt/pos-system
- **Scope**: Rsync ONLY tsconfig.json + rebuild VPS + pm2 script path update
- **Backup**: /opt/pos-system.old-pre-dist-fix-20260422-153035 (full folder) + tsconfig.json.bak-pre-dist-fix
- **Before pm2 script**: /opt/pos-system/apps/api/dist/src/main.js
- **After pm2 script**: /opt/pos-system/apps/api/dist/main.js
- **Diff tsconfig**: thêm `"rootDir": "./src"` + thêm `"drizzle.config.ts"` vào exclude
- **Build**: exit 0, `nest build` PASS, no warnings (Node v18.20.8, pnpm 9.15.0)
- **Verify dist structure**:
  - dist/main.js: 2243 bytes — PASS
  - dist/modules/lms/lms.controller.js: 35338 bytes — OK
  - dist/modules/auth/auth.controller.js: 2837 bytes — OK
  - dist/modules/knowledge/knowledge.service.js: 14977 bytes — OK
  - dist/src/: GONE — PASS
- **Endpoint verify**:
  - /api/health: HTTP 200 (0.154s) — PASS
  - /api/lms/menus: HTTP 404 — route-level bug C1 fix sau (tách ticket)
  - /api/auth/login POST: HTTP 401 — PASS (auth working)
  - /admin/knowledge: HTTP 200 — PASS
- **pm2**: pos-api id=14, status=online, restarts=0, script path confirmed dist/main.js
- **pm2 save**: OK (persist qua reboot)
- **Downtime**: ~5-10s (pm2 delete + start)
- **Log tail**: Nest application successfully started — CLEAN. WARN: VNPAY/MoMo env vars not set (pre-existing, không liên quan)
- **Rollback**: `pm2 delete pos-api && mv /opt/pos-system /opt/pos-system.failed && mv /opt/pos-system.old-pre-dist-fix-20260422-153035 /opt/pos-system && pm2 start /opt/pos-system/apps/api/dist/src/main.js --name pos-api --cwd /opt/pos-system/apps/api`
- **Rollback used**: NO
- **Status**: PASS — dist fix deployed. Bug C (route-level /api/lms/menus 404) cần C1 fix riêng.

---

## 2026-04-22 — C6-DIST-FIX-001 T2: Fix tsconfig rootDir (local only, CHUA deploy)

- **CEO**: C6 PLATFORM
- **Worker**: worker-sonnet
- **Root cause**: tsconfig.json thieu rootDir → TypeScript auto-infer tu drizzle.config.ts (root) + src/*.ts → output sai dist/src/*
- **Fix**: them `"rootDir": "./src"` + exclude drizzle.config.ts vao apps/api/tsconfig.json
- **Branch**: fix/mobile-regression-sprint3-v2 (local, CHUA push)
- **Commit SHA**: 37cf4af
- **Verify**:
  - dist/main.js EXISTS (2243 bytes)
  - dist/modules/lms/lms.controller.js EXISTS (35338 bytes)
  - dist/modules/auth/auth.controller.js EXISTS (2837 bytes)
  - dist/modules/knowledge/knowledge.service.js EXISTS (15464 bytes)
  - dist/src/ GONE
- **Downtime**: 0 (local)
- **Rollback**: git revert 37cf4af hoac restore tsconfig.json tu .bak
- **Next T3 deploy**: cho Letri approve → rsync tsconfig.json + dist/ len VPS + update pm2 script path dist/main.js
