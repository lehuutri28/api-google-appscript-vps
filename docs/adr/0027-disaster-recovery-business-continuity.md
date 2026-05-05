# ADR-0027: Disaster Recovery + Business Continuity Plan

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO ERP review + Letri cấp ngân sách Hot Backup VPS + ACK)
> Reviewers: Opus CEO ERP, C1 BE infra, Letri, DPO/Security lead

---

## Bối cảnh

**Vua An Toàn ERP** (erp.wecha.vn) vận hành trên **1 VPS duy nhất + 1 Postgres master** không có replica. Hệ thống đang quản lý:

- 14.756 khách hàng với lịch sử giao dịch
- 102 migration Drizzle đã chạy production
- 5 chi nhánh (PLHCM / PLHN / PLCT / PLDN / NMVAT)
- Giao dịch tài chính, hóa đơn, công nợ AR/AP
- Dữ liệu PII theo NĐ 13/2023 — phải báo Bộ CA nếu bị lộ

**Rủi ro hiện tại:**

1. **Single point of failure**: 1 VPS down = toàn bộ ERP tê liệt
2. **Backup chỉ manual trước deploy** — khoảng trống giữa các deploy có thể mất nhiều giờ data
3. **Không có replica** — DB corruption = không có clean source để restore
4. **Không có failover procedure** — khi sự cố xảy ra, team phải xử lý ad-hoc, dễ sai
5. **Không có drill history** — không biết thực sự restore được bao lâu cho đến khi thật sự cần

**Hệ quả nếu không làm:**

- Mất data = mất company (memory rule: deploy critical)
- GDPR/NĐ 13/2023 vi phạm nếu PII bị lộ → phạt + uy tín thương hiệu
- Đối tác B2B NMVAT (5 KH lớn) mất tin tưởng nếu ERP down > 4h
- Không có audit trail khi cơ quan thuế yêu cầu — vi phạm luật kế toán VN lưu trữ 10 năm

---

## Quyết định

**Xây dựng DR + BCP đầy đủ cho Vua An Toàn ERP**, bao gồm:

### Mục tiêu khôi phục

| Chỉ số | Mục tiêu | Lý do |
|--------|----------|-------|
| **RTO** (Recovery Time Objective) | **4 giờ** | Tier 3 (datacenter down) cần spin VPS mới + restore R2; Tier 1-2 nhanh hơn nhiều (30-60 phút) |
| **RPO** (Recovery Point Objective) | **1 giờ** | Cron backup mỗi 1h → tối đa mất 1h data; incremental pg_dump nhẹ cho Postgres |

### Chiến lược backup 3-2-1

```
Production Postgres (VPS chính)
   ↓ pg_dump cron mỗi 1h (incremental WAL + full daily 02:00)
Local backup folder /var/backups/erp/postgres/
   ↓ rsync real-time (lsyncd hoặc cron 5 phút)
Hot Backup VPS (warm standby — Postgres streaming replication, lag 5-10 phút)
   ↓ encrypted scp daily (AES-256, password từ Vault)
Cloudflare R2 — Singapore region (hot copy, 30-day retention)
   ↓ cross-region replication weekly
Cloudflare R2 — US region (cold archive, 1-year retention)
```

- **3 bản sao**: Local + Hot Backup VPS + R2
- **2 loại media**: Disk (VPS local) + Object storage (R2)
- **1 bản offsite**: Cloudflare R2 datacenter khác hoàn toàn

### Backup encrypted at rest

- Thuật toán: AES-256-CBC
- Khóa: lưu trong Vault riêng (KHÔNG hardcode vào script)
- Verify: mỗi backup phải chạy `pg_restore --list` xác nhận integrity trước khi ghi `dr_backup_verifications`
- Audit log: mọi backup/restore/failover ghi `audit_logs` (rule N6)

---

## Schema Design (5 bảng)

### Migration sequence: 0220-0224

---

### 0220 — `dr_backups`

```sql
CREATE TABLE dr_backups (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),

  -- Loại backup
  type            VARCHAR(16) NOT NULL CHECK (type IN ('full', 'incremental', 'wal')),
  source          VARCHAR(16) NOT NULL CHECK (source IN ('postgres', 'files', 'full_system')),

  -- Thời gian
  started_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at    TIMESTAMPTZ,
  duration_seconds INTEGER GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (completed_at - started_at))::INTEGER
  ) STORED,

  -- Metadata
  size_mb         NUMERIC(12,2),
  row_count       BIGINT,                   -- SELECT COUNT(*) snapshot khi backup xong
  location        TEXT NOT NULL,            -- path hoặc R2 URL (KHÔNG chứa secret)
  storage_tier    VARCHAR(16) NOT NULL CHECK (storage_tier IN ('local', 'hot_vps', 'r2_sg', 'r2_us')),
  encrypted       BOOLEAN NOT NULL DEFAULT TRUE,
  checksum_sha256 VARCHAR(64),              -- SHA256 của file backup

  -- Status
  status          VARCHAR(16) NOT NULL DEFAULT 'running'
                    CHECK (status IN ('running', 'completed', 'failed', 'expired')),
  error_message   TEXT,

  -- WAL position (cho incremental)
  wal_start_lsn   TEXT,
  wal_end_lsn     TEXT,

  -- Tracking
  triggered_by    VARCHAR(32) NOT NULL CHECK (triggered_by IN ('cron', 'manual', 'pre_deploy', 'failover')),
  triggered_by_user_id UUID REFERENCES users(id),  -- NULL nếu cron

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_dr_backups_tenant_started  ON dr_backups(tenant_id, started_at DESC);
CREATE INDEX idx_dr_backups_status          ON dr_backups(status);
CREATE INDEX idx_dr_backups_storage_tier    ON dr_backups(storage_tier, completed_at DESC);
```

---

### 0221 — `dr_backup_verifications`

```sql
CREATE TABLE dr_backup_verifications (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id             UUID NOT NULL REFERENCES dr_backups(id),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),

  -- Kết quả test restore vào sandbox
  verified_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  restore_duration_sec  INTEGER,              -- Thực tế mất bao lâu restore
  restore_test_passed   BOOLEAN NOT NULL,
  row_count_match       BOOLEAN,             -- count(*) production vs sandbox khớp không
  spot_check_passed     BOOLEAN,             -- query vài bảng quan trọng xem data đúng không

  -- Notes
  notes                 TEXT,
  verified_by           VARCHAR(32) NOT NULL CHECK (verified_by IN ('auto_cron', 'manual')),
  verified_by_user_id   UUID REFERENCES users(id),

  created_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_dr_verif_backup      ON dr_backup_verifications(backup_id);
CREATE INDEX idx_dr_verif_tenant_date ON dr_backup_verifications(tenant_id, verified_at DESC);
```

---

### 0222 — `dr_failover_events`

```sql
CREATE TABLE dr_failover_events (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL REFERENCES tenants(id),

  -- Trigger
  trigger_type        VARCHAR(32) NOT NULL
                        CHECK (trigger_type IN (
                          'vps_down', 'db_corruption', 'ransomware',
                          'datacenter_disaster', 'insider_attack', 'manual_drill', 'manual_prod'
                        )),
  severity_tier       SMALLINT NOT NULL CHECK (severity_tier IN (1, 2, 3)),
    -- 1 = App down <30min (PM2 restart)
    -- 2 = VPS chính down >30min (DNS switch replica)
    -- 3 = Datacenter down (spin VPS mới + restore R2)

  -- Timeline
  incident_detected_at  TIMESTAMPTZ NOT NULL,
  failover_started_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  failover_completed_at TIMESTAMPTZ,
  downtime_minutes      INTEGER GENERATED ALWAYS AS (
    EXTRACT(EPOCH FROM (failover_completed_at - incident_detected_at)) / 60
  )::INTEGER STORED,

  -- RTO compliance
  rto_target_minutes  INTEGER NOT NULL DEFAULT 240, -- 4h = 240 phút
  rto_met             BOOLEAN GENERATED ALWAYS AS (downtime_minutes <= rto_target_minutes) STORED,

  -- Root cause
  root_cause          TEXT,
  root_cause_category VARCHAR(32)
                        CHECK (root_cause_category IN (
                          'hardware_failure', 'software_bug', 'cyber_attack',
                          'human_error', 'external_provider', 'natural_disaster', 'unknown'
                        )),

  -- Actions taken
  backup_used_id      UUID REFERENCES dr_backups(id),  -- backup nào được dùng restore
  rpo_actual_minutes  INTEGER,              -- thực tế mất bao nhiêu phút data
  actions_log         JSONB,               -- array of {timestamp, action, operator}

  -- Outcome
  status              VARCHAR(16) NOT NULL DEFAULT 'in_progress'
                        CHECK (status IN ('in_progress', 'resolved', 'partial', 'failed')),
  resolved_by_user_id UUID REFERENCES users(id),
  post_mortem_url     TEXT,                -- link Google Doc post-mortem

  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_dr_failover_tenant   ON dr_failover_events(tenant_id, incident_detected_at DESC);
CREATE INDEX idx_dr_failover_severity ON dr_failover_events(severity_tier, status);
```

---

### 0223 — `dr_drills`

```sql
CREATE TABLE dr_drills (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),

  -- Loại drill
  type            VARCHAR(32) NOT NULL
                    CHECK (type IN (
                      'backup_restore',     -- Monthly: restore backup vào sandbox
                      'failover_dns',       -- Quarterly: test switch DNS
                      'replica_promote',    -- Quarterly: promote replica thành master
                      'full_dr'            -- Yearly: simulate datacenter loss hoàn toàn
                    )),
  frequency       VARCHAR(16) NOT NULL CHECK (frequency IN ('monthly', 'quarterly', 'yearly')),

  -- Timeline
  scheduled_at    TIMESTAMPTZ NOT NULL,
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,

  -- Kết quả
  result          VARCHAR(16) CHECK (result IN ('pass', 'fail', 'partial', 'cancelled')),
  rto_actual_min  INTEGER,              -- thực tế drill mất bao nhiêu phút
  rto_target_min  INTEGER NOT NULL DEFAULT 240,
  rto_met         BOOLEAN GENERATED ALWAYS AS (rto_actual_min <= rto_target_min) STORED,

  -- Người thực hiện + ghi chú
  conducted_by_user_id UUID REFERENCES users(id),
  notes           TEXT,
  findings        JSONB,               -- array of {issue, severity, action_item}
  action_items_resolved BOOLEAN DEFAULT FALSE,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_dr_drills_tenant_sched ON dr_drills(tenant_id, scheduled_at DESC);
CREATE INDEX idx_dr_drills_type         ON dr_drills(type, result);
```

---

### 0224 — `dr_runbook_versions`

```sql
CREATE TABLE dr_runbook_versions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),

  -- Version control
  version         VARCHAR(16) NOT NULL,    -- e.g. "v1.0", "v1.1"
  runbook_type    VARCHAR(32) NOT NULL
                    CHECK (runbook_type IN (
                      'ransomware', 'db_corruption', 'cdn_down',
                      'datacenter_fire', 'insider_attack', 'master'
                    )),

  -- Nội dung
  title           VARCHAR(256) NOT NULL,
  content_md      TEXT NOT NULL,           -- full Markdown runbook
  summary         TEXT,                   -- tóm tắt 200 ký tự

  -- Approval workflow
  authored_by_user_id  UUID REFERENCES users(id),
  approved_by_user_id  UUID REFERENCES users(id),
  approved_at          TIMESTAMPTZ,

  -- Hiệu lực
  valid_from      TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_to        TIMESTAMPTZ,            -- NULL = đang áp dụng
  superseded_by   UUID REFERENCES dr_runbook_versions(id),

  -- Change log
  change_reason   TEXT,

  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_dr_runbook_type_valid ON dr_runbook_versions(runbook_type, valid_from DESC);
CREATE INDEX idx_dr_runbook_tenant     ON dr_runbook_versions(tenant_id, runbook_type);

-- Đảm bảo chỉ 1 version active per type per tenant
CREATE UNIQUE INDEX idx_dr_runbook_active
  ON dr_runbook_versions(tenant_id, runbook_type)
  WHERE valid_to IS NULL;
```

---

## Kiến trúc Backup Infrastructure

### Topology

```
┌─────────────────────────────────────────────────────────────────┐
│                    Production VPS (chính)                        │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────────┐    │
│  │ NestJS/PM2   │   │ Postgres 15  │   │ /var/backups/erp │    │
│  │ Port 3000    │   │ Port 5432    │   │ (local backup)   │    │
│  └──────────────┘   └──────┬───────┘   └────────┬─────────┘    │
│                             │ WAL stream           │ rsync       │
│                             ↓                     ↓             │
└─────────────────────────────┼─────────────────────┼─────────────┘
                              │                     │
                    ┌─────────▼─────────────────────▼──────────┐
                    │          Hot Backup VPS (warm standby)     │
                    │  Postgres Streaming Replica (lag 5-10min)  │
                    │  /var/backups/erp (rsync từ production)    │
                    │  scripts/dr/ (scripts failover sẵn sàng)  │
                    └────────────────────┬──────────────────────┘
                                         │ encrypted scp daily
                                         ↓
                    ┌────────────────────────────────────────────┐
                    │         Cloudflare R2 — Singapore          │
                    │  Hot copy, retention 30 ngày               │
                    │  Cross-region replication weekly           │
                    └────────────────────┬──────────────────────┘
                                         │ weekly archive
                                         ↓
                    ┌────────────────────────────────────────────┐
                    │         Cloudflare R2 — United States      │
                    │  Cold archive, retention 1 năm             │
                    │  Disaster recovery last resort             │
                    └────────────────────────────────────────────┘
```

### Lịch backup

| Loại | Tần suất | Retention | Storage |
|------|----------|-----------|---------|
| WAL incremental | Liên tục (pg_basebackup + WAL archive) | 7 ngày | Local + Hot VPS |
| pg_dump full | Mỗi 1h (cron :00) | 48h local, 7 ngày Hot VPS | Local + Hot VPS |
| Daily consolidated | 02:00 hàng ngày | 30 ngày | R2 Singapore |
| Weekly archive | Chủ nhật 03:00 | 1 năm | R2 US |
| Pre-deploy snapshot | Trước mỗi deploy | Đến deploy tiếp theo | Local |

---

## Failover Procedure

### Tier 1 — Application down (<30 phút)

**Trigger**: PM2 process crash, NestJS exception, memory leak

```
1. PM2 auto-restart (ecosystem.config.js: max_restarts=10, restart_delay=5000)
2. Nếu restart loop > 5 lần trong 60 giây → health check script alert
3. Script gửi Telegram notification đến Letri
4. Nếu không tự recover trong 10 phút → escalate Tier 2
```

**Thời gian ước tính**: 0-10 phút (thường tự động)

---

### Tier 2 — VPS chính down (>30 phút)

**Trigger**: VPS unreachable, kernel panic, hardware failure, không phải datacenter

```
BƯỚC 1 (T+0): Xác nhận VPS chính thực sự down
  - Ping VPS IP từ 2 location khác nhau
  - Check Cloudflare Analytics — traffic drop?
  - SSH từ Hot Backup VPS sang Production VPS → timeout confirm

BƯỚC 2 (T+5min): Promote Hot Backup Postgres thành master
  - ssh vào Hot Backup VPS
  - Chạy: scripts/dr/failover-to-replica.sh
  - Script sẽ: pg_ctl promote → tạo recovery.signal → restart Postgres
  - Verify: psql -c "SELECT pg_is_in_recovery();" → phải trả về 'f' (false)

BƯỚC 3 (T+10min): Deploy NestJS lên Hot Backup VPS
  - Nếu Hot VPS đã chạy NestJS standby: pm2 start ecosystem.config.js
  - Nếu chưa: rsync code từ local backup + pnpm install + pm2 start

BƯỚC 4 (T+15min): Switch DNS qua Cloudflare API
  - Chạy: scripts/dr/switch-dns-to-backup.sh
  - Script gọi Cloudflare API cập nhật A record erp.wecha.vn → IP Hot Backup VPS
  - TTL đã set 60 giây → propagation nhanh

BƯỚC 5 (T+20min): Smoke test
  - GET /api/health → 200 OK
  - Đăng nhập test account → success
  - Kiểm tra 1 giao dịch gần nhất còn đủ không

BƯỚC 6 (T+25min): Notify Letri + log sự kiện
  - Ghi dr_failover_events với actions_log chi tiết
  - Gửi Telegram: "ERP đã chuyển sang backup VPS, hoạt động bình thường"

BƯỚC 7 (T+30min - T+nhiều h): Repair + restore Production VPS
  - Liên hệ provider VPS (ticket/hotline)
  - Khi Production VPS phục hồi: sync data từ Hot VPS ngược lại
  - Switch DNS trở lại Production
  - Ghi post-mortem
```

**Thời gian ước tính**: 30-60 phút

---

### Tier 3 — Datacenter down (catastrophic)

**Trigger**: Cả Production VPS lẫn Hot Backup VPS không truy cập được (cùng datacenter)

```
BƯỚC 1 (T+0): Xác nhận đây là Tier 3
  - Cả 2 VPS đều unreachable
  - Liên hệ provider — confirm datacenter incident

BƯỚC 2 (T+15min): Spin VPS mới (DigitalOcean SIN1 hoặc Vultr Singapore)
  - Dùng saved Terraform/Ansible playbook (nếu có) hoặc manual
  - Ubuntu 22.04 LTS, spec tối thiểu: 4 vCPU / 8GB RAM / 80GB SSD
  - Cài: Postgres 15 + Node 20 + pnpm + PM2 + Caddy

BƯỚC 3 (T+30min): Restore từ Cloudflare R2
  - Chạy: scripts/dr/restore-from-r2.sh --region sg --date YYYY-MM-DD
  - Script download backup mới nhất từ R2 Singapore
  - Decrypt (AES-256) + pg_restore vào Postgres mới

BƯỚC 4 (T+90min): Deploy ứng dụng
  - Clone repo từ GitHub
  - Copy .env từ secure Vault (không paste trong chat)
  - pnpm install && pnpm build
  - pm2 start ecosystem.config.js

BƯỚC 5 (T+120min): Switch DNS
  - Cloudflare DNS: cập nhật A record erp.wecha.vn → IP VPS mới
  - Cập nhật Caddy Caddyfile với domain + SSL auto

BƯỚC 6 (T+150min): Full smoke test
  - Test đăng nhập tất cả 5 chi nhánh
  - Verify 10 transactions gần nhất
  - Test checkout POS, tạo thử hóa đơn

BƯỚC 7 (T+180min): Notify + escalate
  - Letri thông báo các CN: "ERP khôi phục, vui lòng verify data"
  - Ghi dr_failover_events, mở post-mortem doc

BƯỚC 8 (T+240min): RPO reconciliation
  - Xác định data gap (từ lúc backup cuối cùng đến sự cố)
  - Liên hệ Letri về các giao dịch trong khoảng gap cần nhập lại thủ công
```

**Thời gian ước tính**: 2-4 giờ (đúng RTO 4h)

---

## REST API Endpoints

Namespace: `/admin/dr/` — RBAC role: `SUPER_ADMIN`, `DR_MANAGER`

### POST `/admin/dr/backups/trigger`

```typescript
// Request body
{
  type: 'full' | 'incremental',
  source: 'postgres' | 'files' | 'full_system',
  notes?: string
}

// Response 202 Accepted
{
  backup_id: "uuid",
  status: "running",
  estimated_duration_sec: 120,
  location: "local:/var/backups/erp/..."  // không expose secret path
}
```

Require: 2FA confirmation (TOTP) khi trigger manual

---

### GET `/admin/dr/backups`

```
Query params:
  ?status=verified|completed|failed
  ?period=last-7-days|last-30-days|last-90-days
  ?type=full|incremental
  ?storage_tier=local|hot_vps|r2_sg|r2_us
  ?page=1&limit=20
```

---

### POST `/admin/dr/backups/:id/verify`

Trigger restore vào sandbox environment. Chạy async, kết quả ghi vào `dr_backup_verifications`.

```typescript
// Response 202 Accepted
{
  verification_id: "uuid",
  backup_id: "uuid",
  sandbox_restore_started: true,
  estimated_duration_min: 15
}
```

---

### POST `/admin/dr/failover/trigger`

**CRITICAL endpoint** — phải có 2FA + confirmation phrase.

```typescript
// Request
{
  tier: 1 | 2 | 3,
  trigger_type: 'vps_down' | 'db_corruption' | 'ransomware' | 'datacenter_disaster' | 'insider_attack',
  confirmation_phrase: "I CONFIRM FAILOVER",  // phải gõ đúng
  totp_code: "123456",
  incident_notes: string
}

// Response 202
{
  failover_event_id: "uuid",
  runbook_url: "/admin/dr/runbooks/latest?type=...",
  estimated_rto_min: 30 | 60 | 240
}
```

---

### POST `/admin/dr/drills/schedule`

```typescript
// Request
{
  type: 'backup_restore' | 'failover_dns' | 'replica_promote' | 'full_dr',
  scheduled_at: "2026-06-01T09:00:00+07:00",
  conducted_by_user_id: "uuid",
  notes?: string
}
```

---

### GET `/admin/dr/dashboard`

```typescript
// Response
{
  rto_compliance: {
    target_minutes: 240,
    last_drill_actual_minutes: 45,
    last_incident_actual_minutes: null,
    status: 'within_target' | 'at_risk' | 'breached'
  },
  rpo_compliance: {
    target_minutes: 60,
    last_backup_age_minutes: 23,   // bao nhiêu phút từ backup cuối
    status: 'within_target' | 'at_risk' | 'breached'
  },
  backup_health: {
    last_backup_at: "2026-05-04T10:00:00Z",
    last_verified_at: "2026-05-03T14:00:00Z",
    backups_last_24h: 24,
    failed_backups_last_24h: 0,
    oldest_unverified_backup_days: 3
  },
  drill_schedule: {
    next_monthly_drill: "2026-06-01",
    next_quarterly_drill: "2026-07-01",
    next_yearly_drill: "2027-01-15",
    overdue_drills: []
  },
  storage_usage: {
    local_gb: 12.4,
    hot_vps_gb: 18.2,
    r2_sg_gb: 45.8,
    r2_us_gb: 180.3
  }
}
```

---

### GET `/admin/dr/runbooks/latest`

```
Query: ?type=ransomware|db_corruption|cdn_down|datacenter_fire|insider_attack|master
Response: application/pdf hoặc text/markdown
  - Trả về runbook active (valid_to IS NULL) mới nhất
```

---

## Shell Scripts

### `scripts/dr/backup-postgres.sh`

Cron: `0 * * * *` (mỗi giờ :00)

```bash
#!/bin/bash
# backup-postgres.sh — hourly pg_dump + upload R2
# KHÔNG hardcode password — đọc từ environment variable
# Usage: ./backup-postgres.sh [full|incremental]

set -euo pipefail

BACKUP_TYPE="${1:-full}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/erp/postgres"
BACKUP_FILE="${BACKUP_DIR}/${BACKUP_TYPE}_${TIMESTAMP}.dump"
ENCRYPTED_FILE="${BACKUP_FILE}.enc"
LOG_FILE="/var/log/erp-dr/backup_${TIMESTAMP}.log"

# Env vars phải có sẵn (từ /etc/erp/.env.backup, không expose trong script)
: "${PGHOST:?Need PGHOST}"
: "${PGPORT:?Need PGPORT}"
: "${PGDATABASE:?Need PGDATABASE}"
: "${PGUSER:?Need PGUSER}"
: "${PGPASSWORD:?Need PGPASSWORD}"
: "${BACKUP_ENCRYPT_KEY_FILE:?Need BACKUP_ENCRYPT_KEY_FILE}"
: "${R2_BUCKET:?Need R2_BUCKET}"
: "${HOT_VPS_HOST:?Need HOT_VPS_HOST}"

mkdir -p "${BACKUP_DIR}" "/var/log/erp-dr"

echo "[$(date -Iseconds)] Starting ${BACKUP_TYPE} backup..." | tee "${LOG_FILE}"

# 1. pg_dump
pg_dump \
  --host="${PGHOST}" \
  --port="${PGPORT}" \
  --username="${PGUSER}" \
  --dbname="${PGDATABASE}" \
  --format=custom \
  --compress=9 \
  --file="${BACKUP_FILE}" \
  2>>"${LOG_FILE}"

# 2. Encrypt AES-256
openssl enc -aes-256-cbc -pbkdf2 -iter 100000 \
  -pass "file:${BACKUP_ENCRYPT_KEY_FILE}" \
  -in "${BACKUP_FILE}" \
  -out "${ENCRYPTED_FILE}" \
  2>>"${LOG_FILE}"

# 3. Checksum
CHECKSUM=$(sha256sum "${ENCRYPTED_FILE}" | cut -d' ' -f1)
echo "${CHECKSUM}  ${ENCRYPTED_FILE}" > "${ENCRYPTED_FILE}.sha256"

# 4. Sync sang Hot Backup VPS
rsync -az --delete \
  "${ENCRYPTED_FILE}" "${ENCRYPTED_FILE}.sha256" \
  "${HOT_VPS_HOST}:/var/backups/erp/postgres/" \
  2>>"${LOG_FILE}"

# 5. Upload R2 (nếu là daily full 02:00)
HOUR=$(date +%H)
if [[ "${BACKUP_TYPE}" == "full" && "${HOUR}" == "02" ]]; then
  rclone copy "${ENCRYPTED_FILE}" "r2-sg:${R2_BUCKET}/daily/" \
    --log-file="${LOG_FILE}" \
    --log-level INFO
fi

# 6. Cleanup local backup >48h
find "${BACKUP_DIR}" -name "*.enc" -mtime +2 -delete

# 7. Ghi API call về ERP để update dr_backups status
# (dùng service account token, không paste trong script)
BACKUP_SIZE_MB=$(du -m "${ENCRYPTED_FILE}" | cut -f1)
curl -s -X POST "http://localhost:3000/internal/dr/backup-completed" \
  -H "Authorization: Bearer ${INTERNAL_SERVICE_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"type\": \"${BACKUP_TYPE}\",
    \"status\": \"completed\",
    \"size_mb\": ${BACKUP_SIZE_MB},
    \"checksum_sha256\": \"${CHECKSUM}\",
    \"triggered_by\": \"cron\"
  }" >>"${LOG_FILE}" 2>&1 || true

echo "[$(date -Iseconds)] Backup completed: ${ENCRYPTED_FILE}" | tee -a "${LOG_FILE}"
rm -f "${BACKUP_FILE}"  # xóa file unencrypted sau khi đã encrypt xong
```

---

### `scripts/dr/restore-postgres.sh`

```bash
#!/bin/bash
# restore-postgres.sh — manual restore từ backup file
# PHẢI có Letri OK trước khi chạy (memory rule SSH WRITE phải xin phép)
# Usage: ./restore-postgres.sh <backup_file_path> [--sandbox|--production]

set -euo pipefail

BACKUP_FILE="${1:?Usage: $0 <backup_file_path> [--sandbox|--production]}"
TARGET="${2:---sandbox}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

if [[ "${TARGET}" == "--production" ]]; then
  echo "WARNING: Restoring to PRODUCTION database"
  echo "Confirm bằng cách gõ: YES RESTORE PRODUCTION"
  read -r CONFIRM
  if [[ "${CONFIRM}" != "YES RESTORE PRODUCTION" ]]; then
    echo "Cancelled."
    exit 1
  fi
fi

: "${BACKUP_ENCRYPT_KEY_FILE:?Need BACKUP_ENCRYPT_KEY_FILE}"
: "${PGDATABASE_TARGET:?Need PGDATABASE_TARGET}"

DECRYPTED_FILE="/tmp/restore_${TIMESTAMP}.dump"

# Verify checksum
if [[ -f "${BACKUP_FILE}.sha256" ]]; then
  sha256sum --check "${BACKUP_FILE}.sha256" || {
    echo "CHECKSUM MISMATCH — backup file bị corrupt hoặc bị tampering"
    exit 1
  }
fi

# Decrypt
openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 \
  -pass "file:${BACKUP_ENCRYPT_KEY_FILE}" \
  -in "${BACKUP_FILE}" \
  -out "${DECRYPTED_FILE}"

# Restore
pg_restore \
  --clean \
  --if-exists \
  --no-owner \
  --dbname="${PGDATABASE_TARGET}" \
  "${DECRYPTED_FILE}"

rm -f "${DECRYPTED_FILE}"
echo "Restore completed → ${PGDATABASE_TARGET}"
```

---

### `scripts/dr/failover-to-replica.sh`

```bash
#!/bin/bash
# failover-to-replica.sh — promote Postgres replica thành master
# Chạy trên HOT BACKUP VPS khi Production VPS down
# PHẢI confirm trước khi chạy

set -euo pipefail

echo "=== FAILOVER: Promote replica to master ==="
echo "Chạy script này trên HOT BACKUP VPS"
echo "Production VPS đã confirmed down? (yes/no)"
read -r CONFIRM_DOWN

if [[ "${CONFIRM_DOWN}" != "yes" ]]; then
  echo "Hãy xác nhận Production VPS thực sự down trước khi failover"
  exit 1
fi

# Promote Postgres replica
echo "[$(date -Iseconds)] Promoting Postgres replica..."
sudo -u postgres pg_ctl promote -D /var/lib/postgresql/15/main

# Wait for promotion
sleep 5
IS_PRIMARY=$(sudo -u postgres psql -c "SELECT pg_is_in_recovery();" -t | tr -d ' ')
if [[ "${IS_PRIMARY}" == "f" ]]; then
  echo "[$(date -Iseconds)] Replica promoted to master successfully"
else
  echo "ERROR: Promotion failed — pg_is_in_recovery() = ${IS_PRIMARY}"
  exit 1
fi

# Start NestJS nếu chưa chạy
if ! pm2 list | grep -q "erp-api"; then
  echo "[$(date -Iseconds)] Starting NestJS..."
  pm2 start /home/erp/app/ecosystem.config.js
fi

echo "=== Bước tiếp theo: Chạy switch-dns-to-backup.sh ==="
```

---

### `scripts/dr/verify-backup.sh`

Cron: `0 6 * * 0` (Chủ nhật 06:00 — weekly auto-verify)

```bash
#!/bin/bash
# verify-backup.sh — weekly auto restore test vào sandbox
# Kết quả ghi vào dr_backup_verifications qua API

set -euo pipefail

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
SANDBOX_DB="${PGDATABASE_SANDBOX:?Need PGDATABASE_SANDBOX}"

# Tìm backup full mới nhất
LATEST_BACKUP=$(ls -t /var/backups/erp/postgres/full_*.enc 2>/dev/null | head -1)
if [[ -z "${LATEST_BACKUP}" ]]; then
  echo "ERROR: Không tìm thấy backup để verify"
  exit 1
fi

# Verify checksum
sha256sum --check "${LATEST_BACKUP}.sha256" || {
  echo "CHECKSUM FAILED: ${LATEST_BACKUP}"
  curl -s -X POST "http://localhost:3000/internal/dr/verification-failed" \
    -H "Authorization: Bearer ${INTERNAL_SERVICE_TOKEN}" \
    -d "{\"backup_file\": \"${LATEST_BACKUP}\", \"reason\": \"checksum_mismatch\"}"
  exit 1
}

# Restore vào sandbox
START_TIME=$(date +%s)
./restore-postgres.sh "${LATEST_BACKUP}" --sandbox

# Row count spot check
PROD_COUNT=$(psql -d "${PGDATABASE}" -t -c "SELECT COUNT(*) FROM customers;")
SANDBOX_COUNT=$(psql -d "${SANDBOX_DB}" -t -c "SELECT COUNT(*) FROM customers;")

END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))
ROW_MATCH="false"
[[ "${PROD_COUNT}" == "${SANDBOX_COUNT}" ]] && ROW_MATCH="true"

# Report kết quả về API
curl -s -X POST "http://localhost:3000/internal/dr/verification-completed" \
  -H "Authorization: Bearer ${INTERNAL_SERVICE_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"backup_file\": \"${LATEST_BACKUP}\",
    \"restore_duration_sec\": ${DURATION},
    \"restore_test_passed\": true,
    \"row_count_match\": ${ROW_MATCH},
    \"verified_by\": \"auto_cron\"
  }"

echo "Verification completed in ${DURATION}s — row_match=${ROW_MATCH}"
```

---

## Incident Response Runbooks

### Runbook 1: VPS bị Ransomware

**Severity**: CRITICAL — Tier 3 | **RTO Target**: 4h

```
PHASE 1 — ISOLATE (T+0 đến T+15min)
  □ Xác nhận dấu hiệu ransomware: file bị rename, note đòi tiền, DB encrypt
  □ NGAY LẬP TỨC: Tắt mạng VPS qua console provider (KHÔNG SSH — đường mạng có thể bị theo dõi)
  □ Cloudflare DNS: set erp.wecha.vn → 503 maintenance page
  □ Revoke tất cả active JWT sessions (gọi /internal/auth/revoke-all qua Hot VPS)
  □ Snapshot disk VPS infected để forensics (KHÔNG xóa ngay)

PHASE 2 — NOTIFY (T+5min)
  □ Letri: gọi điện trực tiếp (không SMS/Zalo — có thể bị compromise)
  □ Nếu có dấu hiệu PII bị exfiltrate: báo Bộ CA theo NĐ 13/2023
    - Thông báo trong 72h từ khi phát hiện
    - Ghi rõ: loại dữ liệu, số KH ảnh hưởng, thời gian xảy ra
  □ Notify 5 KH NMVAT B2B về gián đoạn dịch vụ (email từ địa chỉ backup)

PHASE 3 — ASSESS (T+15min)
  □ Điều tra: ransomware vào từ đâu? (SSH brute force? Leaked creds? Supply chain?)
  □ Xác định: dữ liệu backup có bị ảnh hưởng không? (kiểm tra Hot VPS và R2)
  □ Kiểm tra Hot VPS còn clean: pg_is_in_recovery() + kiểm tra file integrity

PHASE 4 — RESTORE (T+30min đến T+3h)
  □ Nếu Hot VPS clean → Tier 2 failover (scripts/dr/failover-to-replica.sh)
  □ Nếu Hot VPS cũng bị → Tier 3: spin VPS mới + restore từ R2
  □ Sau restore: verify data integrity (row counts, spot check)

PHASE 5 — ROTATE ALL SECRETS (T+3h đến T+4h)
  □ Database password (mới hoàn toàn)
  □ JWT secret
  □ Internal service tokens
  □ API keys (Cloudflare, Zalo, R2)
  □ SSH keys: tạo cặp mới, revoke cũ từ authorized_keys
  □ Encryption key cho backup
  □ Letri tự gõ pass mới — KHÔNG paste trong chat (memory rule)

PHASE 6 — HARDEN + POST-MORTEM
  □ Bật fail2ban SSH (nếu chưa có)
  □ Review crontab, authorized_keys, /etc/sudoers tìm backdoor
  □ Scan với rkhunter / chkrootkit
  □ Viết lessons-learned: docs/lessons-learned/YYYY-MM-DD-ransomware-incident.md
  □ Update runbook version mới trong dr_runbook_versions
```

---

### Runbook 2: DB Corruption từ Migration Sai (Bug Drizzle)

**Severity**: HIGH — Tier 1-2 | **RTO Target**: 2h (thường giải quyết nhanh hơn)

```
PHASE 1 — DETECT + STOP (T+0 đến T+10min)
  □ Dấu hiệu: NestJS throw DB error hàng loạt, query timeout, foreign key violation
  □ NGAY: set maintenance mode (Caddy return 503 custom page)
  □ NGAY: pm2 stop erp-api (dừng mọi write vào DB bị corrupt)
  □ Xác định: migration nào đã chạy gần nhất?
    SELECT * FROM drizzle_migrations ORDER BY id DESC LIMIT 5;

PHASE 2 — ASSESS DAMAGE
  □ Kiểm tra pg_dump toàn bộ DB → size có bất thường không?
  □ Chạy: vacuumdb --analyze --full --dbname=erp_prod
  □ Check pg_catalog.pg_class tìm bảng corrupt
  □ Quyết định: rollback migration hay restore backup?

NHÁNH A — Nếu migration rollback được:
  □ Chạy Drizzle migration rollback script (nếu có down migration)
  □ Verify schema đúng với code
  □ pm2 start erp-api
  □ Smoke test

NHÁNH B — Nếu data bị corrupt, cần restore:
  □ Tìm backup trước khi chạy migration sai
    ls -lt /var/backups/erp/postgres/full_*.enc | head -5
  □ Xác định backup timestamp < migration timestamp
  □ Restore vào sandbox trước để verify
  □ Nếu sandbox OK → restore vào production (phải confirm YES RESTORE PRODUCTION)
  □ Re-run các migration ĐÚNG (bỏ qua migration sai)

PHASE 3 — ROOT CAUSE
  □ Tại sao migration test không phát hiện lỗi?
  □ Thêm test vào CI/CD pipeline cho migration
  □ Ghi lessons-learned
  □ Update ADR-0027 nếu cần điều chỉnh procedure
```

---

### Runbook 3: Cloudflare / Caddy Down

**Severity**: HIGH — Tier 1 | **RTO Target**: 30-60 phút

```
PHASE 1 — DIAGNOSE (T+0 đến T+10min)
  □ Phân biệt: Cloudflare down (global) hay Caddy chết (local server)?

NHÁNH A — Cloudflare toàn cầu down:
  □ Check https://www.cloudflarestatus.com/
  □ Nếu Cloudflare incident confirmed → KHÔNG làm gì — chờ Cloudflare fix
  □ Thông báo Letri + KH B2B: "Nhà cung cấp mạng toàn cầu gặp sự cố, ERP tạm thời không truy cập"
  □ Backup: cấp IP VPS trực tiếp cho Letri access nội bộ khẩn cấp (không qua Cloudflare)

NHÁNH B — Caddy chết trên VPS:
  □ SSH vào VPS: systemctl status caddy
  □ Nếu crashed: journalctl -u caddy --since "1 hour ago" | tail -50
  □ Restart: systemctl restart caddy
  □ Nếu Caddyfile corrupt: restore từ /etc/caddy/Caddyfile.bak (phải có sẵn)
  □ Verify: curl -I https://erp.wecha.vn → 200 OK

NHÁNH C — SSL cert expired:
  □ Caddy auto-renew cert — thường tự fix
  □ Nếu rate limit Let's Encrypt: tạm dùng self-signed, notify KH
  □ Check: caddy validate --config /etc/caddy/Caddyfile

PHASE 2 — MONITOR
  □ Setup UptimeRobot (hoặc tương đương) check /api/health mỗi 1 phút
  □ Alert Telegram khi down > 2 phút
```

---

### Runbook 4: Datacenter Fire / Thảm Họa Vật Lý

**Severity**: CRITICAL — Tier 3 | **RTO Target**: 4h

```
PHASE 1 — CONFIRM + NOTIFY (T+0 đến T+30min)
  □ Provider confirm datacenter incident (email/status page)
  □ Xác nhận: cả Production VPS lẫn Hot VPS mất kết nối (nếu cùng DC)
  □ Letri được báo ngay — quyết định ngân sách spin VPS mới
  □ Thông báo 5 KH NMVAT B2B + nhân viên nội bộ

PHASE 2 — SPIN VPS MỚI (T+30min)
  □ Provider: DigitalOcean Singapore (SIN1) hoặc Vultr Singapore
  □ Spec: 4 vCPU / 8GB RAM / 80GB SSD (tối thiểu) → 160GB nếu cần
  □ OS: Ubuntu 22.04 LTS
  □ Cài đặt: theo Playbook deploy Wecha (memory rule: 10 bước)

PHASE 3 — RESTORE DATA (T+60min đến T+150min)
  □ Download backup từ Cloudflare R2 Singapore (closest)
    rclone ls r2-sg:backup-bucket/daily/ | tail -5
  □ Decrypt + pg_restore theo scripts/dr/restore-postgres.sh
  □ Verify row counts + spot check data integrity
  □ Xác định data gap: thông báo Letri về khoảng thời gian data cần nhập lại

PHASE 4 — DEPLOY APP + DNS (T+150min đến T+200min)
  □ Clone repo + install + build + pm2 start
  □ Setup Caddy + SSL
  □ Cloudflare DNS switch erp.wecha.vn → IP VPS mới
  □ Smoke test toàn bộ

PHASE 5 — DATA RECONCILIATION
  □ Liệt kê giao dịch trong data gap (từ lịch sử thủ công / Zalo / email)
  □ Letri + kế toán verify + nhập lại thủ công nếu cần
  □ Ghi audit log cho mọi data nhập lại
```

---

### Runbook 5: Insider Attack — Admin Nội Bộ Phá Hoại

**Severity**: CRITICAL | **RTO Target**: 4h + ongoing investigation

```
PHASE 1 — CONTAIN (T+0 đến T+15min)
  □ Revoke NGAY tài khoản bị nghi ngờ:
    DELETE FROM user_sessions WHERE user_id = '<suspect_id>';
    UPDATE users SET is_active = FALSE WHERE id = '<suspect_id>';
  □ Revoke SSH key của người đó từ authorized_keys
  □ Đổi tất cả shared credentials (DB pass, JWT secret)
  □ Enable read-only mode tạm thời nếu cần (tắt mọi write)

PHASE 2 — AUDIT TRAIL (T+15min)
  □ Export toàn bộ audit_logs của user đó trong 7 ngày gần nhất
    SELECT * FROM audit_logs WHERE user_id = '<suspect_id>'
    ORDER BY created_at DESC;
  □ Export dr_failover_events + dr_backups triggered by suspect
  □ Lưu log vào file offline (KHÔNG để trên server bị ảnh hưởng)
  □ Snapshoting DB state hiện tại làm evidence

PHASE 3 — ASSESS DAMAGE
  □ Xác định: data bị xóa? Bị thay đổi? Bị leak ra ngoài?
  □ Tìm backup sạch trước hành động phá hoại (dùng audit_log timestamp)
  □ So sánh backup vs production để xác định delta

PHASE 4 — RESTORE + LEGAL
  □ Restore data từ backup sạch (phần bị phá hoại)
  □ Letri báo cho tư vấn pháp lý
  □ Nếu PII bị leak → báo Bộ CA theo NĐ 13/2023 (72h)
  □ Lưu evidence đầy đủ: log, snapshot, audit trail

PHASE 5 — PREVENT RECURRENCE
  □ Review RBAC — ai đang có quyền gì?
  □ Principle of least privilege: tước quyền thừa
  □ Bắt buộc 2FA cho mọi SUPER_ADMIN
  □ Alert tự động khi có action bất thường (DELETE hàng loạt, DROP TABLE)
  □ Ghi lessons-learned
```

---

## Drill Schedule

| Loại | Tần suất | Tháng | Người thực hiện | Checklist |
|------|----------|-------|-----------------|-----------|
| Backup restore test | Monthly | Ngày 1 mỗi tháng, 09:00 | C1 BE + Letri confirm | Restore backup vào sandbox, verify row count, ghi dr_drills |
| DNS failover drill | Quarterly | Q1/Q2/Q3/Q4 tháng cuối | C1 BE + Letri | Switch DNS sang Hot VPS, smoke test 5 phút, switch lại |
| Replica promote drill | Quarterly | Cùng ngày DNS drill | C1 BE | Promote replica, verify master, revert |
| Full DR drill | Yearly | Tháng 1 hàng năm | Toàn team + Letri | Simulate datacenter loss, spin VPS mới, restore R2, đo RTO thật |

**Kết quả drill phải ghi vào `dr_drills` trong 24h sau drill.**

**Nếu drill fail → mở incident ticket → fix trong 2 tuần → re-drill.**

---

## Alternatives Đã Xem Xét

| Alternative | Lý do không chọn |
|-------------|-----------------|
| **Không làm DR** — chỉ backup manual trước deploy | Không đáp ứng RPO 1h; không có procedure khi sự cố xảy ra ban đêm |
| **Managed DB (RDS/Cloud SQL)** | Chi phí cao (~$100-200/tháng), phức tạp migration, Letri chưa phê duyệt |
| **Kubernetes + multi-zone** | Overkill cho scale hiện tại; complexity cao; team chưa sẵn sàng |
| **Chỉ Postgres streaming replication, không backup R2** | Replication không bảo vệ khỏi logical corruption (data sai sẽ replicate sang replica) |
| **RPO = 4h (thấp hơn)** | Mỗi giờ có giao dịch, billing, stock movement — mất 4h data là không chấp nhận được |

---

## Hệ quả

**Tốt:**
- RPO 1h: tối đa mất 1h giao dịch khi có thảm họa
- RTO 4h: đủ để recover kể cả Tier 3 datacenter loss
- 3-2-1 backup: bảo vệ trước ransomware, corruption, datacenter loss
- Audit trail đầy đủ: tuân thủ luật kế toán VN 10 năm
- Drill quarterly: đảm bảo team biết cách xử lý khi thật sự cần

**Chi phí thêm:**
- Hot Backup VPS: ~500k-1tr/tháng (Letri phê duyệt)
- Cloudflare R2: ~50-100k/tháng (tùy storage)
- Effort setup ban đầu: 4-5 tuần (xem BRIEF)
- Effort ongoing: 1-2 ngày/tháng (monitor, drill, review)

**Rủi ro còn lại:**
- Hot Backup VPS cùng datacenter Production → Tier 3 không có warm standby; cần địa lý khác nhau nếu ngân sách cho phép
- Script rsync và rclone phụ thuộc vào network; nếu mạng VPS chính bị cắt trước khi backup kịp sync → data gap lớn hơn RPO 1h

---

## Tham khảo

- Memory rule: "Deploy BẮT BUỘC backup trước" — 5-step template
- Memory rule: "SSH READ production OK - WRITE phải xin" — chạy restore phải Letri OK
- Memory rule: "CẤM paste password/secret rõ trong chat"
- Memory rule: "KHÔNG xoá file kế thừa - chỉ archive"
- ERP Rule N6: Audit log mọi action quan trọng
- ERP Rule N14: Mọi action quan trọng phải rollback được
- NĐ 13/2023: Bảo vệ dữ liệu cá nhân — báo Bộ CA trong 72h nếu PII bị lộ
- Luật kế toán VN: Lưu trữ chứng từ 10 năm
- [ADR-0007] Wave 3 nhóm A — R2 weekly backup (đã kế hoạch)
- HYBRID deploy strategy: CODE THÊM KHÔNG SỬA CŨ + BACKUP+SMOKE mỗi deploy + WAVE NHỎ SONG SONG
