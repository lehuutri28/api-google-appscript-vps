# Monitoring Stack — Deploy Runbook

**Stack**: Grafana · Prometheus · Loki · Promtail · Node Exporter · Postgres Exporter · Uptime Kuma
**Target VPS**: `root@157.10.199.124`, path `/opt/monitoring/`
**Ngày soạn**: 2026-04-20
**Status**: PENDING LETRI APPROVE — chưa execute

---

## 1. Tổng quan

### Mục tiêu
Deploy toàn bộ monitoring stack (7 container Docker) lên VPS, bind `127.0.0.1` only, truy cập qua SSH tunnel từ máy Letri.

### Assumption — tất cả phải đúng trước khi chạy
- [x] Role `postgres_exporter` đã CREATE trên PostgreSQL 14 port 5433 (Step 2 Sprint 2 đã xong)
- [x] Docker Engine + Docker Compose V2 đã cài trên VPS
- [x] VPS có ít nhất **5 GB disk free** tại `/`
- [x] SSH key của Letri đã có quyền `root@157.10.199.124`
- [x] File `.env` đã có `GRAFANA_ADMIN_PASSWORD` và `PG_EXPORTER_PASSWORD` — **gitignored, KHÔNG commit**
- [x] Local source: `/Users/letri/Projects/erp-project/orchestrator-ceo/scripts/platform/monitoring/`

### Files sẽ upload
```
docker-compose.yml
.env
prometheus/prometheus.yml
loki/loki-config.yml
promtail/promtail-config.yml
grafana/provisioning/          (nếu thư mục không rỗng)
```

### Access mode
SSH Tunnel (Option A). Không nginx, không DNS, không SSL. Xem chi tiết: `docs/platform/monitoring-access.md`.

---

## 2. Pre-flight checks

Chạy tất cả lệnh sau **trên VPS** trước khi tiến hành deploy. Nếu bất kỳ check nào FAIL → dừng, xử lý trước.

### 2.1 Kiểm tra disk (cần > 5 GB)

```bash
# [VPS] Chạy trên VPS
df -h /
```

**Expected**: Cột `Avail` tại `/` phải lớn hơn `5G`.
**FAIL action**: Dọn log cũ, xóa Docker image không dùng (`docker image prune -a`), rồi check lại.

---

### 2.2 Kiểm tra Docker

```bash
# [VPS]
docker --version && docker compose version
```

**Expected**:
```
Docker version 24.x.x, build ...
Docker Compose version v2.x.x
```

**FAIL action**: Cài Docker theo https://docs.docker.com/engine/install/ubuntu/ rồi check lại.

---

### 2.3 Kiểm tra port conflicts

```bash
# [VPS] Kiểm tra không có process khác chiếm 6 port bên dưới
ss -tlnp | grep -E ':(3001|3002|9090|3100|9100|9187)'
```

**Expected**: Không có dòng nào trả về (output rỗng).
**FAIL action**: Xác định process đang giữ port (`ss -tlnp | grep :<PORT>`), dừng hoặc đổi port trong `docker-compose.yml` trước khi deploy.

---

### 2.4 Verify role `postgres_exporter`

Thay `YOUR_PG_EXPORTER_PASSWORD` bằng giá trị thật trong `.env` trước khi chạy.

```bash
# [VPS]
PGPASSWORD='YOUR_PG_EXPORTER_PASSWORD' psql \
  -h 127.0.0.1 \
  -p 5433 \
  -U postgres_exporter \
  -d pos_db \
  -c 'SELECT 1 AS ok'
```

**Expected**:
```
 ok
----
  1
(1 row)
```

**FAIL action**: Role chưa tạo hoặc sai password → tạo lại role theo Sprint 2 Step 2 docs. Không deploy postgres_exporter nếu check này FAIL.

---

## 3. Deploy steps

⚠️ **Letri phải GO explicit trước khi chạy Step 3.2 → 3.5 (upload + start)**

### Step 3.1 — Tạo thư mục `/opt/monitoring/` trên VPS

```bash
# [VPS]
mkdir -p /opt/monitoring/prometheus
mkdir -p /opt/monitoring/loki
mkdir -p /opt/monitoring/promtail
mkdir -p /opt/monitoring/grafana/provisioning
chmod 750 /opt/monitoring
```

**Expected**: Không có lỗi. Kiểm tra: `ls -la /opt/monitoring/`

**Rollback**: `rm -rf /opt/monitoring/` (an toàn vì chưa có data)

---

### Step 3.2 — Tạo `.env` trên VPS

Thay `<GRAFANA_PASS>` và `<PG_EXPORTER_PASS>` bằng giá trị thật.

```bash
# [LOCAL] Chạy từ máy Letri — scp file .env lên VPS
scp /Users/letri/Projects/erp-project/orchestrator-ceo/scripts/platform/monitoring/.env \
  root@157.10.199.124:/opt/monitoring/.env
```

Nếu file `.env` chưa tồn tại local, tạo tay trên VPS:

```bash
# [VPS] Tạo .env trực tiếp trên VPS (an toàn hơn nếu không muốn .env qua network log)
cat > /opt/monitoring/.env << 'EOF'
GRAFANA_ADMIN_USER=admin
GRAFANA_ADMIN_PASSWORD=<GRAFANA_PASS>
PG_EXPORTER_USER=postgres_exporter
PG_EXPORTER_PASSWORD=<PG_EXPORTER_PASS>
EOF
```

**Expected**: File `/opt/monitoring/.env` tồn tại.

**Rollback**: `rm /opt/monitoring/.env`

---

### Step 3.3 — Phân quyền `.env`

```bash
# [VPS]
chmod 600 /opt/monitoring/.env
chown root:root /opt/monitoring/.env
```

**Expected**:
```bash
ls -la /opt/monitoring/.env
# -rw------- 1 root root ... /opt/monitoring/.env
```

**KHÔNG BỎ QUA STEP NÀY** — `.env` chứa password plaintext.

---

### Step 3.4 — Upload config files lên VPS

```bash
# [LOCAL] Chạy từ máy Letri — upload toàn bộ từ local source
scp /Users/letri/Projects/erp-project/orchestrator-ceo/scripts/platform/monitoring/docker-compose.yml \
  root@157.10.199.124:/opt/monitoring/docker-compose.yml

scp /Users/letri/Projects/erp-project/orchestrator-ceo/scripts/platform/monitoring/prometheus/prometheus.yml \
  root@157.10.199.124:/opt/monitoring/prometheus/prometheus.yml

scp /Users/letri/Projects/erp-project/orchestrator-ceo/scripts/platform/monitoring/loki/loki-config.yml \
  root@157.10.199.124:/opt/monitoring/loki/loki-config.yml

scp /Users/letri/Projects/erp-project/orchestrator-ceo/scripts/platform/monitoring/promtail/promtail-config.yml \
  root@157.10.199.124:/opt/monitoring/promtail/promtail-config.yml
```

Nếu có `grafana/provisioning/` (không rỗng):

```bash
# [LOCAL]
scp -r /Users/letri/Projects/erp-project/orchestrator-ceo/scripts/platform/monitoring/grafana/provisioning/ \
  root@157.10.199.124:/opt/monitoring/grafana/provisioning/
```

**Expected**: Verify trên VPS:
```bash
# [VPS]
ls -la /opt/monitoring/
ls /opt/monitoring/prometheus/
ls /opt/monitoring/loki/
ls /opt/monitoring/promtail/
```

**Rollback**: `rm -rf /opt/monitoring/` (chưa start, an toàn)

---

### Step 3.5 — Pull Docker images

Pull trước để giảm downtime khi `up`.

```bash
# [VPS]
cd /opt/monitoring && docker compose pull
```

**Expected**: Mỗi image kết thúc với `Pull complete` hoặc `Already exists`. Không có `Error`.

Thời gian: ~3-5 phút tùy bandwidth VPS.

**Rollback**: Không cần (pull chỉ download cache).

---

### Step 3.6 — Start stack

```bash
# [VPS]
cd /opt/monitoring && docker compose up -d
```

**Expected**:
```
[+] Running 7/7
 ✔ Container monitoring-grafana           Started
 ✔ Container monitoring-prometheus        Started
 ✔ Container monitoring-loki              Started
 ✔ Container monitoring-promtail          Started
 ✔ Container monitoring-node-exporter     Started
 ✔ Container monitoring-postgres-exporter Started
 ✔ Container monitoring-uptime-kuma       Started
```

**FAIL action**: Nếu container nào `Error` → chạy ngay Step 3.7 để xem log trước khi rollback.

---

### Step 3.7 — Wait 30s, check healthy

```bash
# [VPS]
sleep 30 && docker compose -f /opt/monitoring/docker-compose.yml ps
```

**Expected**: Cột `STATUS` của 7 container đều là `Up` hoặc `Up (healthy)`. Không có `Restarting` hoặc `Exit`.

---

### Step 3.8 — Check logs

```bash
# [VPS] — Xem 50 dòng cuối của toàn stack
cd /opt/monitoring && docker compose logs --tail=50
```

**Expected**: Không có dòng `ERROR`, `fatal`, `connection refused` ở postgres_exporter, grafana.

Xem log riêng từng service nếu cần:

```bash
# [VPS]
docker compose -f /opt/monitoring/docker-compose.yml logs --tail=50 postgres_exporter
docker compose -f /opt/monitoring/docker-compose.yml logs --tail=50 grafana
docker compose -f /opt/monitoring/docker-compose.yml logs --tail=50 prometheus
```

---

### Step 3.9 — Mở SSH tunnel từ máy Letri, test login Grafana

```bash
# [LOCAL] Mở tunnel (chạy 1 lần, giữ terminal mở)
ssh -N \
  -L 3001:127.0.0.1:3001 \
  -L 3002:127.0.0.1:3002 \
  -L 9090:127.0.0.1:9090 \
  -L 3100:127.0.0.1:3100 \
  root@157.10.199.124
```

Hoặc chạy nền:

```bash
# [LOCAL]
ssh -fN \
  -L 3001:127.0.0.1:3001 \
  -L 3002:127.0.0.1:3002 \
  -L 9090:127.0.0.1:9090 \
  -L 3100:127.0.0.1:3100 \
  root@157.10.199.124
```

Sau đó mở browser local: `http://localhost:3001`

**Expected**: Trang login Grafana hiện ra. Login với `admin` / `GRAFANA_ADMIN_PASSWORD` từ `.env`.

---

## 4. Post-deploy verification

Chạy theo thứ tự sau khi stack đã up ổn định.

### 4.1 Confirm 7 container đang chạy

```bash
# [VPS]
docker ps | grep monitoring-
```

**Expected**: 7 dòng với tên `monitoring-grafana`, `monitoring-prometheus`, `monitoring-loki`, `monitoring-promtail`, `monitoring-node-exporter`, `monitoring-postgres-exporter`, `monitoring-uptime-kuma`.

---

### 4.2 Health check Prometheus

```bash
# [VPS]
curl -s http://localhost:9090/-/healthy
```

**Expected**: `Prometheus Server is Healthy.`

---

### 4.3 Health check Loki

```bash
# [VPS]
curl -s http://localhost:3100/ready
```

**Expected**: `ready`

---

### 4.4 Health check Grafana

```bash
# [VPS]
curl -sI http://localhost:3001/api/health
```

**Expected**: HTTP `200 OK` trong header, body có `"database": "ok"`.

---

### 4.5 Verify Prometheus targets (qua SSH tunnel)

Từ browser local (sau khi tunnel đang chạy): `http://localhost:9090/targets`

**Expected**:
- `node` → `UP`
- `postgres` → `UP`
- `prometheus` → `UP`

Nếu `postgres` = `DOWN` → kiểm tra log `postgres_exporter` (Step 3.8), verify password `.env`.

---

### 4.6 Grafana datasource verify

Vào Grafana (`http://localhost:3001`) → Connections → Data sources:
- `Prometheus` → Test → `Successfully queried`
- `Loki` → Test → `Data source connected and labels found`

---

## 5. Rollback plan

### 5.1 Stop stack, giữ data volume

```bash
# [VPS] — Safe rollback, giữ toàn bộ volume data
cd /opt/monitoring && docker compose down
```

Re-deploy lại: `docker compose up -d`

---

### 5.2 Stop + xóa volume (CẢNH BÁO: mất data metrics/log)

⚠️ **Chỉ dùng khi muốn reset hoàn toàn. Mất toàn bộ Grafana dashboard, Prometheus data, Loki log.**

```bash
# [VPS]
cd /opt/monitoring && docker compose down -v
```

---

### 5.3 Rollback hoàn toàn (xóa cả config)

```bash
# [VPS]
cd /opt/monitoring && docker compose down -v
rm -rf /opt/monitoring/
```

---

### 5.4 Rollback role postgres_exporter (nếu cần)

```bash
# [VPS] — Chỉ chạy nếu quyết định không dùng postgres_exporter vĩnh viễn
psql -U postgres -p 5433 -c "REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM postgres_exporter;"
psql -U postgres -p 5433 -c "DROP ROLE IF EXISTS postgres_exporter;"
```

---

## 6. Post-deploy tasks (sprint sau)

Các task này KHÔNG thuộc runbook này, ghi nhận để theo dõi:

| # | Task | Prerequisite | Owner |
|---|---|---|---|
| 1 | Import dashboard: Node Exporter Full (ID 1860) | Grafana up | C6/Letri |
| 2 | Import dashboard: PostgreSQL (ID 9628) | postgres_exporter UP | C6/Letri |
| 3 | Import dashboard: Docker Containers (ID 893) | Grafana up | C6/Letri |
| 4 | Setup Uptime Kuma monitors: `erp.wecha.vn/api/health`, n8n, qdrant | Uptime Kuma up | Letri |
| 5 | Configure Telegram alerting trong Grafana | Letri cấp bot token | C6 sau khi có token |
| 6 | Backup Grafana DB sau khi import dashboard | Dashboards đã import | C6 |

Backup Grafana DB (chạy sau khi import xong):

```bash
# [VPS]
docker exec monitoring-grafana cp /var/lib/grafana/grafana.db /var/lib/grafana/grafana.db.bak
docker cp monitoring-grafana:/var/lib/grafana/grafana.db /opt/monitoring/grafana-backup-$(date +%Y%m%d).db
```

---

## 7. Risk & mitigation

| Risk | Xác suất | Impact | Mitigation |
|---|---|---|---|
| Port conflict trên VPS | Thấp | Deploy fail | Pre-flight check 2.3 |
| Disk full trong lúc pull image | Thấp | Pull fail | Pre-flight check 2.1 (min 5GB) |
| `postgres_exporter` connect fail | Trung bình | Container restart loop | Pre-flight check 2.4 trước khi deploy |
| `host.docker.internal` không resolve | Thấp trên Linux | postgres_exporter DOWN | `extra_hosts: host.docker.internal:host-gateway` đã có trong compose |
| Grafana password không đúng | Thấp | Login fail | Kiểm tra `.env` trước deploy |
| Container crash loop sau start | Thấp | Partial stack | Check log Step 3.8, rollback 5.1 |
| Promtail không thấy `/root/.pm2/logs` | Trung bình | Log thiếu | Check path tồn tại trên VPS: `ls /root/.pm2/logs/` |

---

## 8. Estimated duration

| Phase | Thời gian |
|---|---|
| Pre-flight checks | 3-5 phút |
| Upload files (scp) | 1-2 phút |
| `docker compose pull` | 3-5 phút |
| `docker compose up -d` + wait | 1-2 phút |
| Verification | 3-5 phút |
| **Total** | **~10-15 phút** |

---

## 9. Approval gate

⚠️ **Letri phải GO explicit trước khi worker execute.**

Worker sẽ dừng tại đây và chờ lệnh:

```
[PENDING APPROVAL]
Step 3.2 → 3.6 (upload files + docker compose up) là destructive.
Letri confirm GO để tiến hành?
```

Nếu Letri approve → worker tiếp tục từ Step 3.1.
Nếu Letri có comment/thay đổi → update runbook trước khi execute.

---

*Runbook soạn bởi C6-PLATFORM worker (claude-sonnet-4-6), 2026-04-20.*
*Execute worker sẽ báo cáo kết quả từng step theo format actions-log.md.*

---

## Post-mortem deploy 2026-04-20/21 (Sprint 3)

Đã gặp và fix 3 issue khi deploy thực tế lần đầu. Deploy lần sau cần check pre-flight thêm các mục này:

### 1. Loki WAL permission denied (restart loop)
- Symptom: `monitoring-loki` restart liên tục, log `permission denied` tạo WAL.
- Fix: Thêm `wal.dir: /loki/wal` vào `loki/loki-config.yml` (block `ingester.wal`).

### 2. pg_hba.conf thiếu entry cho Docker subnet
- Symptom: postgres_exporter container UP nhưng `pg_up=0`, error `no pg_hba.conf entry`.
- Fix: Thêm 2 dòng vào `/etc/postgresql/14/main/pg_hba.conf`:
  ```
  host  pos_db  postgres_exporter  172.20.0.0/16  scram-sha-256
  host  pos_db  postgres_exporter  172.17.0.1/32  scram-sha-256
  ```
- Reload: `pg_ctlcluster 14 main reload` (0 downtime).

### 3. UFW chặn Docker subnet → port 5433
- Symptom: pg_hba OK nhưng connection timeout hoặc pg_up=0 vẫn còn.
- Fix:
  ```bash
  ufw allow from 172.20.0.0/16 to any port 5433 proto tcp
  ufw allow from 172.17.0.0/16 to any port 5433 proto tcp
  ```

### 4. Time drift VPS 180 giây — ntp.ubuntu.com bị chặn
- Symptom: Prometheus báo time drift ~180s, `timedatectl` "System clock synchronized: no", `systemd-timesyncd` không sync được dù restart nhiều lần.
- Root cause: `systemd-timesyncd` mặc định dùng `ntp.ubuntu.com` (4 IP pool) — tất cả đều timeout từ VPS 157.10.x.x. ISP/datacenter chặn response UDP 123 từ IP pool này. Các server khác (`time.google.com`, `time.cloudflare.com`, `pool.ntp.org`) reachable bình thường.
- Fix: `apt install chrony` + config `/etc/chrony/sources.d/custom.sources`:
  ```
  pool time.google.com iburst maxsources 4
  pool time.cloudflare.com iburst maxsources 2
  pool pool.ntp.org iburst maxsources 2
  ```
- Disable timesyncd, enable chrony. chrony auto-makestep drift 180s → 0.4 microseconds.

### 5. UFW thiếu rule outbound 123/udp cho chrony
- Symptom: chrony install xong nhưng poll sources chậm / không reach trong lần boot đầu.
- Fix:
  ```bash
  ufw allow out 123/udp comment 'C6: chrony NTP outbound'
  ```
- Note: UFW default inbound deny + outbound allow, nhưng vẫn nên explicit rule cho traceability.

### 6. Mismatch user trong .env vs pg_hba.conf (issue phát sinh 2026-04-21)
- Symptom: pg_hba có entry cho `postgres_exporter`, nhưng log exporter nói `no pg_hba.conf entry for user "postgres"`.
- Root cause: `.env` có `PG_EXPORTER_USER=postgres` thay vì `PG_EXPORTER_USER=postgres_exporter`.
- Fix option A (recommended): Sửa `.env` → `PG_EXPORTER_USER=postgres_exporter`, restart exporter.
- Fix option B: Thêm pg_hba entry cho user `postgres` từ Docker subnet (ít an toàn hơn vì postgres là superuser).
- Verify sau fix: `pg_up 1` trong `curl http://127.0.0.1:9187/metrics | grep pg_up`.

### Pre-flight cần bổ sung
- Verify `172.20.0.0/16` (monitoring Docker network) allowed trong UFW tới port 5433
- Verify pg_hba.conf có entry cho subnet này VÀ đúng user với `.env`
- Verify Loki WAL dir config có trong loki-config.yml
- Cross-check `PG_EXPORTER_USER` trong `.env` khớp với user đã CREATE ROLE và có entry trong pg_hba
- Verify chrony installed + running: `chronyc tracking | grep synchronized` (thay vì dùng timesyncd)
- Verify UFW allow out 123/udp cho NTP
