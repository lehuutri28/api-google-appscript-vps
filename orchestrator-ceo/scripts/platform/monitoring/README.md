# Monitoring Stack — C6-PLATFORM Sprint 2

**Status:** LOCAL READY — WAIT LETRI APPROVE  
**Target VPS:** 157.10.199.124  

---

## Services

| Service | Local Port | Purpose |
|---|---|---|
| Grafana | 127.0.0.1:3001 | Dashboard UI |
| Prometheus | 127.0.0.1:9090 | Metrics collection |
| Loki | 127.0.0.1:3100 | Log aggregation |
| Promtail | (no port) | Log shipper to Loki |
| node_exporter | 127.0.0.1:9100 | Host metrics |
| postgres_exporter | 127.0.0.1:9187 | PostgreSQL metrics |
| Uptime Kuma | 127.0.0.1:3002 | Uptime checks |

All services bind to 127.0.0.1 — NOT exposed to internet.  
External access via: `https://monitor.wecha.vn` (Nginx reverse proxy)

---

## Prerequisites

1. DNS record: `monitor.wecha.vn → 157.10.199.124` (Letri must add)
2. SSL cert: `certbot --nginx -d monitor.wecha.vn`
3. Nginx config for `monitor.wecha.vn` (proxy to 127.0.0.1:3001)
4. `.env` file with secrets (see below)

---

## Install Steps (on VPS after approve)

### Step 1: Upload files

```bash
scp -r scripts/platform/monitoring/ root@157.10.199.124:/opt/monitoring/
```

### Step 2: Create .env file on VPS

```bash
ssh root@157.10.199.124 'cat > /opt/monitoring/.env << EOF
GRAFANA_ADMIN_USER=admin
GRAFANA_ADMIN_PASSWORD=CHANGE_ME_STRONG_PASSWORD
PG_EXPORTER_USER=postgres
PG_EXPORTER_PASSWORD=CHANGE_ME_DB_PASSWORD
EOF
chmod 600 /opt/monitoring/.env'
```

### Step 3: Start stack

```bash
ssh root@157.10.199.124 '
  cd /opt/monitoring
  docker compose up -d
  docker compose ps
'
```

### Step 4: Add Nginx config

```nginx
server {
    listen 80;
    server_name monitor.wecha.vn;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name monitor.wecha.vn;

    ssl_certificate /etc/letsencrypt/live/monitor.wecha.vn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/monitor.wecha.vn/privkey.pem;

    # Restrict access to known IPs (optional but recommended)
    # allow YOUR_IP;
    # deny all;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Step 5: Issue SSL cert

```bash
certbot --nginx -d monitor.wecha.vn
```

---

## Grafana Dashboard Import

After Grafana is up, import these dashboard IDs:

| Dashboard | ID | Purpose |
|---|---|---|
| Node Exporter Full | **1860** | CPU, RAM, disk, network |
| PostgreSQL Overview | **9628** | DB connections, query stats |
| Loki Log Dashboard | **13639** | Log viewer |
| Docker containers | **11600** | Container resource usage |

Import steps:
1. Grafana → Dashboards → Import
2. Enter dashboard ID → Load
3. Select Prometheus/Loki data source → Import

---

## Uptime Kuma Monitors (configure via UI at 127.0.0.1:3002)

After setup, add these monitors:
- `https://erp.wecha.vn/api/health` — HTTP 200, interval 60s
- `https://erp.wecha.vn` — HTTP 200
- `https://hocmoquan.com` — HTTP 200
- TCP `157.10.199.124:5678` — n8n TCP
- TCP `157.10.199.124:5432` — should FAIL after S2 fix (verify from external)
- TCP `157.10.199.124:5433` — Host PostgreSQL 14 (postgres_exporter connects here)

---

## Alert: Telegram Bot

After Letri provides Telegram bot token:
1. Grafana → Alerting → Contact Points → Add Telegram
2. Bot token: `BOT_TOKEN`
3. Chat ID: personal or group chat

---

## Pending Approvals

- [ ] Letri adds DNS record `monitor.wecha.vn → 157.10.199.124`
- [ ] Letri approves deploy monitoring stack
- [ ] Letri provides Telegram bot token for alerts
- [ ] Letri reviews Grafana admin password (set in .env)
