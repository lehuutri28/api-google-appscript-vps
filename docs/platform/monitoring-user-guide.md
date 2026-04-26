# Monitoring User Guide — Wecha ERP

> 4 cổng monitoring: Grafana, Uptime Kuma, Prometheus, Loki. Access qua SSH tunnel (không public internet).

## 1. Mở SSH Tunnel (1 lần, chạy background)

```bash
ssh -fN -L 3001:127.0.0.1:3001 -L 3002:127.0.0.1:3002 -L 9090:127.0.0.1:9090 -L 3100:127.0.0.1:3100 root@157.10.199.124
```

## 2. Truy cập

| Cổng | URL | Dùng khi |
|---|---|---|
| Grafana | http://localhost:3001 | 95% use case |
| Uptime Kuma | http://localhost:3002 | Kiểm tra SLA nhanh |
| Prometheus | http://localhost:9090 | Deep debug metric (C6) |
| Loki | qua Grafana Explore | Search log |

**Login Grafana**: `admin` / `<xem GRAFANA_ADMIN_PASSWORD trong /opt/monitoring/.env trên VPS hoặc orchestrator-ceo/scripts/platform/monitoring/.env local (gitignored)>`

## 3. Dashboard nào cho việc gì

### "Wecha ERP — Tổng quan" (Home default)
- **Khi nào mở**: hằng ngày, check sức khỏe hệ thống 1 phát
- **UID**: `ffjqjkxnfyyv4d`
- **Thấy gì**:
  - Row 1: API/Web health, Uptime 24h, HTTP req/s
  - Row 2: CPU/RAM/Disk server VPS + Network
  - Row 3: Postgres connection, queries/sec, DB size
  - Row 4: Application metric + 5xx rate

### "API Performance"
- **Khi nào mở**: khi nghi có bug API (chậm, 5xx)
- **UID**: `bfjqjkxreb6kgb`
- **Thấy gì**: top slow endpoint, error rate, 5xx live log tail
- **Dùng bởi**: C1 COMMERCE

### "Node Exporter Full"
- **Khi nào mở**: debug performance VPS
- **Thấy gì**: CPU/RAM/Disk/Network chi tiết, 124 panel
- **Dùng bởi**: C6 PLATFORM

### "PostgreSQL Database"
- **Khi nào mở**: debug DB chậm, connection leak
- **Thấy gì**: 32 panel — connection, query, replication, buffer cache
- **Dùng bởi**: C6 + C1

### "Docker and System Monitoring"
- **Khi nào mở**: container crash, memory leak
- **Thấy gì**: container CPU/memory, network, disk IO
- **Dùng bởi**: C6

## 4. Grafana Explore — Search Log (Loki)

Menu bên trái → **Explore** → chọn datasource **Loki** → paste query:

### Queries thường dùng

```logql
# API error
{app="pos-api"} |= "ERROR"

# Web 5xx
{app="pos-web"} |= "500"

# Nginx 4xx
{job="nginx"} |~ " 4[0-9][0-9] "

# Nginx 5xx
{job="nginx"} |~ " 5[0-9][0-9] "

# pos-api warn JSON
{app="pos-api"} | json | level="warn"
```

Full cheatsheet: `docs/platform/monitoring-queries-cheatsheet.md`

## 5. Uptime Kuma (khi nào dùng)

Status page real-time. Setup sau khi Letri login lần đầu tạo admin account:

1. Mở http://localhost:3002 qua SSH tunnel
2. Tạo admin account (chỉ lần đầu — chưa setup, cần làm thủ công)
3. Add monitor 8 service (C6 sẽ hướng dẫn add sau Sprint 4)

## 6. Alert setup (Prometheus rules)

10 alert rule đã tạo tại `/opt/monitoring/prometheus/alerts.yml`:

- **P0 Critical**: Postgres connection > 90%, Disk > 85%, Clock drift > 5s, Exporter DOWN
- **P1 Warning**: CPU > 85% 10 phút, Memory > 90% 10 phút

**Notification channel (chưa setup)**: cần Letri cấp Telegram/Zalo webhook + SMTP → C6 config alertmanager.

## 7. Troubleshooting

### Panel hiện "No data"
- Check datasource Prometheus OK: Grafana → Connections → Data sources → Test
- Check Prometheus qua SSH VPS: `/api/v1/query?query=up`
- Một số panel placeholder (`probe_success`, nginx VTS) — cần exporter thêm Sprint 4, hiện là expected "No data"

### Tunnel đóng

```bash
# Kill old tunnel
pkill -f "ssh -fN -L 3001"
# Re-open
ssh -fN -L 3001:127.0.0.1:3001 -L 3002:127.0.0.1:3002 -L 9090:127.0.0.1:9090 -L 3100:127.0.0.1:3100 root@157.10.199.124
```

### Grafana admin quên password

```bash
ssh root@157.10.199.124 "docker exec monitoring-grafana grafana-cli admin reset-admin-password <newpass>"
```

## 8. Backlog Sprint 4

- Blackbox exporter (`probe_success` cho API/Web health realtime)
- Nginx VTS exporter (HTTP request metric chi tiết)
- pos-api `/metrics` endpoint (custom business metric)
- Business Metrics dashboard (đơn hàng, doanh thu)
- Uptime Kuma 8 monitor + Telegram alert
- Alertmanager + notification channel

## 9. File liên quan

- Compose: `/opt/monitoring/docker-compose.yml`
- Config: `/opt/monitoring/prometheus/prometheus.yml`, `/opt/monitoring/prometheus/alerts.yml`
- Provisioning: `/opt/monitoring/grafana/provisioning/`
- Exported JSON: `/opt/monitoring/grafana/provisioning/dashboards/*.json`
- Runbook: `docs/platform/monitoring-deploy-runbook.md`
- Access: `docs/platform/monitoring-access.md`
- Queries: `docs/platform/monitoring-queries-cheatsheet.md`
