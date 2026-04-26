# S2 Deploy Plan — Bind Docker Ports to 127.0.0.1

**Status:** WAIT LETRI APPROVE  
**Estimated downtime:** ~30 seconds per service restart  
**Risk level:** LOW (only adds network restriction, no data change)  
**Sprint:** 2 — C6-PLATFORM

---

## Context

Sprint 1 audit found the following ports exposed on `0.0.0.0` (internet-accessible):

| Service | Port | Exposed | Risk |
|---|---|---|---|
| n8n | 5678 | 0.0.0.0 | Medium — n8n admin UI exposed |
| Qdrant | 6333-6334 | 0.0.0.0 | HIGH — vector DB with no auth |
| PostgreSQL | 5432 | 0.0.0.0 | CRITICAL — DB with credentials |

Nginx already handles external traffic. These services should only be reachable from localhost.

---

## Step-by-Step Execution Plan

### Step 0: Pre-check (5 min)

```bash
# Verify current port exposure
ssh root@157.10.199.124 'docker ps --format "{{.Names}}\t{{.Ports}}"'

# Verify Nginx proxy still configured for n8n/qdrant
ssh root@157.10.199.124 'cat /etc/nginx/sites-enabled/* | grep -E "proxy_pass.*5678|proxy_pass.*6333"'

# Verify app is healthy before starting
curl -s https://erp.wecha.vn/api/health
```

### Step 1: Backup current docker-compose (2 min)

```bash
ssh root@157.10.199.124 '
  ls /opt/  # Find docker-compose.yml location
  # Likely: /root/ or /opt/pos-system/ — check both
  ls /root/docker-compose*.yml 2>/dev/null
  ls /opt/pos-system/docker-compose*.yml 2>/dev/null
'

# Backup
ssh root@157.10.199.124 'cp /root/docker-compose.yml /root/docker-compose.yml.backup-$(date +%Y%m%d-%H%M%S)'
```

### Step 2: Upload override file to VPS

```bash
scp /Users/letri/Projects/erp-project/scripts/platform/docker-compose.override.yml \
    root@157.10.199.124:/root/docker-compose.override.yml
```

### Step 3: Verify Nginx proxy config

```bash
# n8n must be proxied via docker network OR 127.0.0.1 in nginx config
ssh root@157.10.199.124 'nginx -t && echo "Nginx config OK"'
```

**NOTE:** If Nginx uses `proxy_pass http://127.0.0.1:5678`, binding Docker to 127.0.0.1 will still work because both Nginx and Docker are on the same host.

If Nginx uses container DNS (e.g., `proxy_pass http://n8n:5678`) inside a Docker network — override is still safe, Docker network is separate from host ports.

### Step 4: Find correct docker-compose location + service names

```bash
ssh root@157.10.199.124 '
  # Find docker-compose.yml
  find / -name "docker-compose.yml" -not -path "*/\.*" 2>/dev/null | head -10

  # Check service names
  cd /root && docker compose config --services 2>/dev/null || docker-compose config --services 2>/dev/null
'
```

Adjust `docker-compose.override.yml` service names if they differ from `n8n`, `qdrant`, `postgres`.

### Step 5: Apply override (30s downtime per service)

```bash
ssh root@157.10.199.124 '
  cd /root  # Adjust to actual location
  docker compose -f docker-compose.yml -f docker-compose.override.yml up -d --no-build
'
```

### Step 6: Verify ports are now bound to 127.0.0.1

```bash
ssh root@157.10.199.124 '
  echo "=== Docker port bindings ==="
  docker ps --format "{{.Names}}\t{{.Ports}}"

  echo ""
  echo "=== Listening ports on host ==="
  ss -tlnp | grep -E "5678|6333|6334|5432"
'
```

Expected output: `127.0.0.1:5678` not `0.0.0.0:5678`

### Step 7: Verify app still works

```bash
# API health
curl -s -o /dev/null -w "%{http_code}" https://erp.wecha.vn/api/health
# Expected: 200

# n8n (via nginx proxy)
curl -s -o /dev/null -w "%{http_code}" https://erp.wecha.vn  # or n8n subdomain
```

### Step 8: External port scan — confirm closed from internet

From your local machine (NOT from VPS):

```bash
# These should now FAIL (connection refused or timeout)
nc -zv 157.10.199.124 5432 -w 3
nc -zv 157.10.199.124 6333 -w 3
nc -zv 157.10.199.124 5678 -w 3
```

Expected: `Connection refused` or `timed out`

---

## Rollback Plan

If any service breaks after apply:

```bash
ssh root@157.10.199.124 '
  cd /root
  # Remove override and restart with original
  docker compose up -d --no-build
  # Verify
  docker ps
'
```

---

## Maintenance Window

Choose a low-traffic window. Downtime per service: ~30 seconds.

Suggested: **weekday 02:00-04:00** or when Letri is available to monitor.

---

## Approval Checklist

- [ ] Letri reviews this plan
- [ ] Letri confirms maintenance window
- [ ] Backup docker-compose.yml exists before apply
- [ ] Second person (or Letri) monitors health during apply
