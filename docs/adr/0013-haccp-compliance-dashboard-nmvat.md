# ADR-0013: HACCP Compliance Dashboard — NMVAT F&B Manufacturing

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0013-HACCP-20260504)
> Status: **Proposed** (chờ Opus CEO ERP review + Letri ACK + thuê tư vấn HACCP cert trước khi implement)
> Reviewers: Opus CEO ERP, C10 Manufacturing, C14 QA, Letri

---

## Bối cảnh

**NMVAT** (Nhà Máy Vua An Toàn) là chi nhánh duy nhất sản xuất nguyên liệu F&B trong hệ thống:

- **Sản phẩm sản xuất:** bột pha trà sữa, syrup, topping (thạch/trân châu), hương liệu, bột pha thức uống
- **Khách hàng:** 5 đối tác B2B lớn — PLHCM, PLHN, PLCT, PLDN, KH_AV (Anh Việt)
- **Vision C5 Wave 5:** xuất khẩu Campuchia, Lào, thị trường Mỹ Việt kiều

**Bắt buộc pháp lý và certification:**

| Quy định | Phạm vi | Deadline xử phạt |
|---|---|---|
| Luật ATVSTP 2010 (Luật số 55/2010/QH12) | Toàn bộ cơ sở SX | Hiệu lực ngay |
| NĐ 15/2018/NĐ-CP (sửa bởi NĐ 155/2018) | Điều kiện ATTP cơ sở SX | Tái đăng ký mỗi 3 năm |
| TCVN 5603:2008 (tương đương CAC/RCP 1-1969) | Quy phạm HACCP quốc gia | Bắt buộc khi xin cert xuất khẩu |
| ISO 22000:2018 | Hệ thống quản lý ATTP | Để xuất khẩu EU/Mỹ |
| FDA Food Facility Registration (21 CFR Part 1) | Xuất khẩu Mỹ | Bắt buộc trước khi ship sang Mỹ |

**7 nguyên tắc HACCP cần số hóa:**
1. Phân tích mối nguy (Hazard Analysis — HA)
2. Xác định điểm kiểm soát tới hạn (CCP)
3. Thiết lập giới hạn tới hạn (Critical Limits — CL)
4. Giám sát CCP (Monitoring)
5. Hành động khắc phục (Corrective Actions)
6. Xác minh hệ thống (Verification)
7. Lưu hồ sơ (Record-keeping — bắt buộc giữ 5 năm theo NĐ 15/2018 Điều 11)

**Vấn đề hiện tại:**
- HACCP hiện tại (nếu có) là giấy tờ thủ công — không audit trail điện tử
- Không có cảnh báo realtime khi thông số vượt giới hạn (nhiệt độ thanh trùng, pH)
- Không thể trace ngược BOM khi phát hiện lô lỗi sau khi xuất cho KH
- Hồ sơ rải rác — không đáp ứng yêu cầu FDA nếu muốn xuất Mỹ
- C10 Manufacturing module đang phát triển (migration 0043+) — cần integrate HACCP từ sớm tránh refactor

**Tại sao phải decide bây giờ:**
- C5 đặt target Wave 5 xuất khẩu — HACCP cert là hard prerequisite, cert mất 6-12 tháng audit
- C10 đang build production schedule — HACCP phải tích hợp vào cùng sprint tránh tách biệt
- Audit trail 5 năm: cần bắt đầu ghi từ bây giờ để có data khi thanh tra

---

## Quyết định

### D1. Module `haccp` độc lập trong namespace `manufacturing`

Path: `apps/api/src/modules/manufacturing/haccp/`

Tích hợp với C10 `production-orders` qua foreign key `production_order_id`. Không phải sub-module của C10 — HACCP có lifecycle riêng (cert, audit, recall vượt ra ngoài một production order).

### D2. Schema time-series cho monitoring logs (không dùng TimescaleDB giai đoạn đầu)

`haccp_monitoring_logs` dùng PostgreSQL native với `recorded_at TIMESTAMPTZ` + partition by month. Khi data > 10M rows/năm sẽ migrate sang TimescaleDB (ADR riêng). Giai đoạn đầu ước tính 5 CCP × 12 lần/ngày × 365 ngày = ~22.000 rows/năm — PostgreSQL hoàn toàn đủ.

### D3. IoT integration qua MQTT + n8n webhook (không direct API call từ sensor)

Sensor ESP32 → MQTT broker (Mosquitto self-hosted) → n8n workflow (KHÔNG restart container n8n đang chạy) → `POST /admin/haccp/monitoring` endpoint. Tách biệt IoT layer khỏi API — nếu sensor fail, manual log vẫn hoạt động.

**LƯU Ý:** Container `root-n8n-1` port 5678 — KHÔNG restart, KHÔNG động volume. Tạo workflow mới trong n8n hiện tại, không deploy lại.

### D4. Alert system qua PostgreSQL trigger + n8n polling (không Kafka)

Khi `haccp_monitoring_logs` INSERT giá trị nằm ngoài range `[critical_min, critical_max]` của CCP → trigger write vào `haccp_alerts` table → n8n poll mỗi 1 phút → gửi Zalo/email cho supervisor. Đơn giản hơn Kafka, phù hợp scale NMVAT.

### D5. Recall management tích hợp với production BOM

`POST /admin/haccp/recall` nhận `batch_id` → trace ngược qua `production_order_ingredients` (bảng C10) → tìm tất cả lô nguyên liệu liên quan → tìm tất cả production orders dùng lô đó → tìm tất cả đơn hàng đã ship → generate recall list với KH cần notify.

### D6. Audit trail append-only, partition by year, retention 5 năm

Tất cả bảng HACCP có `created_at`, `created_by`, KHÔNG có UPDATE/DELETE (soft-delete với `is_voided` + reason). Partition `haccp_monitoring_logs` và `haccp_corrective_actions` by year. Năm 6+ archive sang cold storage (S3 compatible).

### D7. Multi-tenant + RLS từ đầu

Mọi bảng có `tenant_id uuid NOT NULL`. RLS policy: `USING (tenant_id = current_setting('app.tenant_id')::uuid)`. Index compound `(tenant_id, ...)` trên mọi query path. Tuân thủ Wave 3 multi-tenant plan.

### D8. HACCP cert status là manual record (không tự động)

Cert HACCP/ISO 22000/FDA do người dùng admin nhập tay — số cert, ngày cấp, ngày hết hạn, cơ quan cấp. Dashboard hiển thị countdown. Không integrate với cơ quan nhà nước (quá phức tạp, API không public).

---

## Alternatives đã cân nhắc

### Alt A: Dùng phần mềm HACCP chuyên biệt (SafetyChain, FoodLogiQ, Intelex)

**Bác bỏ vì:** Chi phí USD 500-2000/tháng. Không integrate được với ERP NMVAT (inventory, BOM, production orders). Recall trace sẽ không tự động được vì data tách biệt.

### Alt B: Dùng Google Sheets/Excel có cấu trúc

**Bác bỏ vì:** Không có alert realtime. Không audit trail chống sửa. Không thể recall tự động. Không đủ tiêu chuẩn FDA 21 CFR Part 11 (electronic records) nếu xuất Mỹ.

### Alt C: Tích hợp trực tiếp vào C10 Manufacturing module

**Bác bỏ vì:** HACCP có scope vượt ra ngoài C10 — recall ảnh hưởng C1 Commerce (đơn hàng), cert management không liên quan production orders. Module riêng dễ maintain và test hơn.

### Alt D: TimescaleDB từ đầu cho monitoring logs

**Bác bỏ vì:** Thêm infra complexity (container mới, config). Scale NMVAT giai đoạn đầu ~22K rows/năm không cần. Defer sang ADR riêng khi thực sự cần.

---

## Schema Design

### Bảng 1: `haccp_processes`

```sql
CREATE TABLE haccp_processes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    branch_id       UUID NOT NULL REFERENCES branches(id), -- chỉ NMVAT
    code            VARCHAR(50) NOT NULL,                   -- vd: PROC-TEA-POWDER
    name            VARCHAR(255) NOT NULL,                  -- vd: Pha chế bột trà sữa
    product_line    VARCHAR(50) NOT NULL,                   -- enum: tea|syrup|topping|flavoring|powder_blend
    description     TEXT,
    flow_diagram    JSONB,        -- mô tả luồng SX dạng steps array
    scope           TEXT,         -- phạm vi áp dụng HACCP plan
    is_active       BOOLEAN NOT NULL DEFAULT true,
    version         INTEGER NOT NULL DEFAULT 1,             -- versioning khi update process
    approved_by     UUID REFERENCES users(id),
    approved_at     TIMESTAMPTZ,
    created_by      UUID NOT NULL REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, code)
);

CREATE INDEX idx_haccp_processes_tenant_branch ON haccp_processes(tenant_id, branch_id);
CREATE INDEX idx_haccp_processes_product_line ON haccp_processes(tenant_id, product_line);
```

### Bảng 2: `haccp_hazards`

```sql
-- Danh mục mối nguy — dùng lại qua nhiều process
CREATE TABLE haccp_hazards (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    code            VARCHAR(50) NOT NULL,                   -- vd: HAZ-BIO-001
    hazard_type     VARCHAR(20) NOT NULL,                   -- enum: biological|chemical|physical
    name            VARCHAR(255) NOT NULL,                  -- vd: Salmonella spp.
    description     TEXT,
    severity        SMALLINT NOT NULL CHECK (severity BETWEEN 1 AND 5),  -- 1=thấp, 5=nghiêm trọng
    likelihood      SMALLINT NOT NULL CHECK (likelihood BETWEEN 1 AND 5),
    risk_score      SMALLINT GENERATED ALWAYS AS (severity * likelihood) STORED,
    control_measure TEXT,         -- biện pháp kiểm soát tổng quát
    regulatory_ref  VARCHAR(255), -- tham chiếu quy định (vd: QCVN 8-2:2011/BYT)
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_by      UUID NOT NULL REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, code)
);

CREATE INDEX idx_haccp_hazards_tenant ON haccp_hazards(tenant_id);
CREATE INDEX idx_haccp_hazards_type ON haccp_hazards(tenant_id, hazard_type);
```

### Bảng 3: `haccp_ccps`

```sql
-- Critical Control Points — mỗi process có 3-7 CCP
CREATE TABLE haccp_ccps (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    process_id          UUID NOT NULL REFERENCES haccp_processes(id),
    hazard_id           UUID NOT NULL REFERENCES haccp_hazards(id),
    ccp_number          SMALLINT NOT NULL,   -- thứ tự CCP trong process (CCP1, CCP2...)
    step_name           VARCHAR(255) NOT NULL, -- tên bước SX: vd: "Thanh trùng nhiệt"
    step_description    TEXT,
    monitoring_parameter VARCHAR(100) NOT NULL, -- vd: Nhiệt độ, pH, Aw, Thời gian
    monitoring_unit     VARCHAR(50) NOT NULL,   -- vd: °C, pH unit, phút
    monitoring_frequency VARCHAR(100) NOT NULL, -- vd: "Mỗi lô", "Mỗi 30 phút"
    monitoring_method   TEXT NOT NULL,          -- vd: "Đo bằng nhiệt kế điện tử đã hiệu chuẩn"
    responsible_role    VARCHAR(100),           -- vd: QC Technician
    is_iot_monitored    BOOLEAN NOT NULL DEFAULT false, -- có sensor IoT không
    iot_sensor_id       VARCHAR(100),           -- sensor identifier nếu có IoT
    is_active           BOOLEAN NOT NULL DEFAULT true,
    created_by          UUID NOT NULL REFERENCES users(id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, process_id, ccp_number)
);

CREATE INDEX idx_haccp_ccps_process ON haccp_ccps(tenant_id, process_id);
CREATE INDEX idx_haccp_ccps_iot ON haccp_ccps(tenant_id, is_iot_monitored) WHERE is_iot_monitored = true;
```

### Bảng 4: `haccp_critical_limits`

```sql
-- Giới hạn tới hạn cho mỗi CCP (có thể có nhiều parameter per CCP)
CREATE TABLE haccp_critical_limits (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    ccp_id          UUID NOT NULL REFERENCES haccp_ccps(id),
    limit_type      VARCHAR(20) NOT NULL,  -- enum: min|max|range|exact
    critical_min    NUMERIC(10,4),         -- NULL nếu limit_type=max
    critical_max    NUMERIC(10,4),         -- NULL nếu limit_type=min
    target_value    NUMERIC(10,4),         -- giá trị tối ưu mục tiêu
    -- Operational limits (tighter than critical — cảnh báo sớm trước khi breach CL)
    operational_min NUMERIC(10,4),
    operational_max NUMERIC(10,4),
    scientific_basis TEXT,                 -- cơ sở khoa học (vd: "FDA 21 CFR 133 — 121°C/15s")
    regulatory_ref  VARCHAR(255),
    effective_from  DATE NOT NULL DEFAULT CURRENT_DATE,
    effective_to    DATE,                  -- NULL = còn hiệu lực
    approved_by     UUID REFERENCES users(id),
    approved_at     TIMESTAMPTZ,
    created_by      UUID NOT NULL REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_haccp_critical_limits_ccp ON haccp_critical_limits(tenant_id, ccp_id);
-- Chỉ một CL active per CCP tại một thời điểm
CREATE UNIQUE INDEX idx_haccp_cl_active ON haccp_critical_limits(tenant_id, ccp_id)
    WHERE effective_to IS NULL;
```

### Bảng 5: `haccp_monitoring_logs`

```sql
-- Time-series log đo CCP — append-only
-- Partition by year khi > 500K rows
CREATE TABLE haccp_monitoring_logs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    ccp_id              UUID NOT NULL REFERENCES haccp_ccps(id),
    production_order_id UUID REFERENCES production_orders(id), -- link C10
    batch_number        VARCHAR(100),        -- số lô SX
    recorded_value      NUMERIC(10,4) NOT NULL,
    recorded_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    record_source       VARCHAR(20) NOT NULL DEFAULT 'manual',
                        -- enum: manual|iot_auto|iot_manual_confirm
    iot_sensor_id       VARCHAR(100),        -- nếu từ IoT
    iot_raw_payload     JSONB,               -- raw data từ sensor nếu cần debug
    -- Status so với critical limits (tính tại thời điểm ghi)
    cl_status           VARCHAR(20) NOT NULL, -- enum: within_cl|breach_cl|within_ol|breach_ol
    -- Nếu breach: tham chiếu corrective action
    corrective_action_id UUID REFERENCES haccp_corrective_actions(id), -- FK circular — xử lý bằng deferrable
    notes               TEXT,
    created_by          UUID NOT NULL REFERENCES users(id), -- người ghi (hoặc system user cho IoT)
    -- Append-only: không có updated_at, không UPDATE record này
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
) PARTITION BY RANGE (recorded_at);

-- Partition mặc định + năm hiện tại
CREATE TABLE haccp_monitoring_logs_2026 PARTITION OF haccp_monitoring_logs
    FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
CREATE TABLE haccp_monitoring_logs_default PARTITION OF haccp_monitoring_logs DEFAULT;

CREATE INDEX idx_hml_tenant_ccp_time ON haccp_monitoring_logs(tenant_id, ccp_id, recorded_at DESC);
CREATE INDEX idx_hml_batch ON haccp_monitoring_logs(tenant_id, batch_number);
CREATE INDEX idx_hml_breach ON haccp_monitoring_logs(tenant_id, cl_status)
    WHERE cl_status IN ('breach_cl', 'breach_ol');
```

### Bảng 6: `haccp_corrective_actions`

```sql
-- Hành động khắc phục khi CCP breach — gắn với monitoring log
CREATE TABLE haccp_corrective_actions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    ccp_id              UUID NOT NULL REFERENCES haccp_ccps(id),
    production_order_id UUID REFERENCES production_orders(id),
    batch_number        VARCHAR(100) NOT NULL,
    -- Breach detail
    breach_value        NUMERIC(10,4) NOT NULL,  -- giá trị đo được khi breach
    breach_at           TIMESTAMPTZ NOT NULL,
    -- Action taken
    action_description  TEXT NOT NULL,
    action_type         VARCHAR(50) NOT NULL,
    -- enum: rework|destroy|hold_pending_test|reprocess|process_adjustment|equipment_repair
    affected_quantity   NUMERIC(12,3),           -- số lượng sản phẩm/lô bị ảnh hưởng
    affected_unit       VARCHAR(50),
    -- Resolution
    status              VARCHAR(20) NOT NULL DEFAULT 'open',
    -- enum: open|in_progress|resolved|escalated
    root_cause          TEXT,
    preventive_measure  TEXT,
    resolved_at         TIMESTAMPTZ,
    resolved_by         UUID REFERENCES users(id),
    -- Recall flag
    triggers_recall     BOOLEAN NOT NULL DEFAULT false,
    recall_id           UUID,                    -- FK haccp_recalls (bảng mở rộng nếu cần)
    -- Verification
    verified_by         UUID REFERENCES users(id),
    verified_at         TIMESTAMPTZ,
    verification_notes  TEXT,
    -- Append-only policy: status thay đổi qua event log riêng, row này KHÔNG UPDATE nội dung
    is_voided           BOOLEAN NOT NULL DEFAULT false,
    void_reason         TEXT,
    voided_by           UUID REFERENCES users(id),
    voided_at           TIMESTAMPTZ,
    created_by          UUID NOT NULL REFERENCES users(id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
) PARTITION BY RANGE (created_at);

CREATE TABLE haccp_corrective_actions_2026 PARTITION OF haccp_corrective_actions
    FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
CREATE TABLE haccp_corrective_actions_default PARTITION OF haccp_corrective_actions DEFAULT;

CREATE INDEX idx_hca_tenant_ccp ON haccp_corrective_actions(tenant_id, ccp_id);
CREATE INDEX idx_hca_batch ON haccp_corrective_actions(tenant_id, batch_number);
CREATE INDEX idx_hca_status ON haccp_corrective_actions(tenant_id, status) WHERE status != 'resolved';
CREATE INDEX idx_hca_recall ON haccp_corrective_actions(tenant_id, triggers_recall) WHERE triggers_recall = true;
```

### Bảng bổ sung: `haccp_certifications`

```sql
-- Manual record cho cert HACCP/ISO 22000/FDA
CREATE TABLE haccp_certifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    branch_id       UUID NOT NULL REFERENCES branches(id),
    cert_type       VARCHAR(50) NOT NULL,
    -- enum: haccp_vn|iso_22000_2018|fda_registration|brc|sqf|fssc_22000
    cert_number     VARCHAR(100),
    issuing_body    VARCHAR(255) NOT NULL,  -- vd: QUATEST 3, Bureau Veritas, FDA
    issued_date     DATE NOT NULL,
    expiry_date     DATE,
    scope           TEXT,                   -- phạm vi được chứng nhận
    status          VARCHAR(20) NOT NULL DEFAULT 'active',
    -- enum: active|expired|suspended|withdrawn
    document_url    TEXT,                   -- link tài liệu cert đã scan
    renewal_reminder_days INTEGER DEFAULT 90, -- cảnh báo trước N ngày hết hạn
    notes           TEXT,
    created_by      UUID NOT NULL REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_haccp_certs_tenant_branch ON haccp_certifications(tenant_id, branch_id);
CREATE INDEX idx_haccp_certs_expiry ON haccp_certifications(tenant_id, expiry_date)
    WHERE status = 'active';
```

---

## REST API Endpoints

### Module prefix: `/admin/haccp`

#### 1. GET `/admin/haccp/processes`
List quy trình HACCP của branch.

```
Query: ?branch_id=<uuid>&product_line=tea|syrup|topping|flavoring|powder_blend&is_active=true
Response: { data: HaccpProcess[], total, page }
Auth: HACCP_VIEW or HACCP_ADMIN
```

#### 2. POST `/admin/haccp/processes` | PUT `/admin/haccp/processes/:id`
CRUD quy trình HACCP.

```
Body: { code, name, product_line, description, flow_diagram, scope }
Response: HaccpProcess
Auth: HACCP_ADMIN
Note: Update tạo version mới (version++) chứ không overwrite
```

#### 3. POST `/admin/haccp/ccps` | GET `/admin/haccp/ccps/:process_id`
CRUD CCP cho một process.

```
POST Body: { process_id, hazard_id, ccp_number, step_name, monitoring_parameter,
             monitoring_unit, monitoring_frequency, monitoring_method,
             responsible_role, is_iot_monitored, iot_sensor_id }
GET Response: { ccps: HaccpCcp[], critical_limits: map<ccp_id, HaccpCriticalLimit> }
Auth: HACCP_ADMIN (write), HACCP_VIEW (read)
```

#### 4. POST `/admin/haccp/monitoring`
Ghi log đo CCP — manual hoặc IoT auto.

```
Body: {
  ccp_id: uuid,
  production_order_id?: uuid,   // optional — gắn với lệnh SX nếu có
  batch_number: string,
  recorded_value: number,
  recorded_at?: ISO8601,         // default = now() nếu không truyền
  record_source: 'manual'|'iot_auto'|'iot_manual_confirm',
  iot_sensor_id?: string,
  notes?: string
}
Response: {
  log: HaccpMonitoringLog,
  cl_status: 'within_cl'|'breach_cl'|'within_ol'|'breach_ol',
  alert_triggered: boolean,
  alert_id?: uuid
}
Auth: HACCP_RECORD (QC staff) | system_iot_user (cho n8n webhook)
```

**Business logic:**
- So sánh recorded_value với critical limits active tại thời điểm recorded_at
- Nếu breach CL → tự động tạo draft corrective action + trigger alert
- Nếu breach OL (operational limit) → trigger cảnh báo nhưng không tạo corrective action

#### 5. GET `/admin/haccp/dashboard`
Realtime status tất cả CCP của branch.

```
Query: ?branch_id=NMVAT_UUID&include_inactive=false
Response: {
  branch: BranchInfo,
  summary: {
    total_ccps: number,
    within_cl: number,
    breach_cl: number,       // RED — cần action ngay
    breach_ol: number,       // YELLOW — cần theo dõi
    no_data_today: number    // GREY — chưa có log hôm nay
  },
  ccps: [{
    ccp: HaccpCcp,
    process: HaccpProcess,
    latest_log?: HaccpMonitoringLog,
    active_corrective_actions: number,
    cl_status: string,
    last_recorded_at?: ISO8601
  }],
  certifications: HaccpCertification[],  // cert sắp hết hạn
  generated_at: ISO8601
}
Auth: HACCP_VIEW | HACCP_ADMIN | branch_manager
```

#### 6. GET `/admin/haccp/alerts`
CCP đang vượt giới hạn — cần action.

```
Query: ?status=active|acknowledged|resolved&branch_id=uuid&from=ISO8601&to=ISO8601
Response: {
  alerts: [{
    id: uuid,
    ccp: HaccpCcp,
    breach_value: number,
    critical_limit: HaccpCriticalLimit,
    breached_at: ISO8601,
    corrective_action?: HaccpCorrectiveAction,
    status: string
  }],
  total
}
Auth: HACCP_VIEW
```

#### 7. POST `/admin/haccp/corrective-actions`
Ghi hành động khắc phục khi phát hiện sai lệch.

```
Body: {
  ccp_id: uuid,
  batch_number: string,
  breach_value: number,
  breach_at: ISO8601,
  action_description: string,
  action_type: 'rework'|'destroy'|'hold_pending_test'|'reprocess'|'process_adjustment'|'equipment_repair',
  affected_quantity?: number,
  affected_unit?: string,
  root_cause?: string,
  preventive_measure?: string,
  triggers_recall?: boolean
}
Response: HaccpCorrectiveAction
Auth: HACCP_RECORD | HACCP_ADMIN
```

#### 8. POST `/admin/haccp/recall`
Kích hoạt recall lô sản phẩm — trace ngược BOM.

```
Body: {
  batch_number: string,
  reason: string,            // lý do recall
  corrective_action_id?: uuid,
  initiated_by: uuid
}
Response: {
  recall_id: uuid,
  affected_batches: string[],       // các lô SX dùng cùng nguyên liệu
  affected_ingredients: [{          // nguyên liệu đầu vào bị ảnh hưởng
    product_id: uuid,
    product_name: string,
    supplier_batch: string,
    quantity_used: number
  }],
  affected_orders: [{               // đơn hàng đã ship
    order_id: uuid,
    customer_id: uuid,
    customer_name: string,
    shipped_at: ISO8601,
    quantity_shipped: number,
    contact_info: string
  }],
  total_affected_customers: number,
  recommended_actions: string[]
}
Auth: HACCP_ADMIN | branch_manager
Note: Trace ngược qua production_order_ingredients (bảng C10 Manufacturing)
```

**Trace logic:**
1. Tìm `production_orders` có `batch_number` = input
2. Tìm `production_order_ingredients` của các orders này → danh sách `ingredient_batch_id`
3. Tìm tất cả production orders khác có dùng cùng `ingredient_batch_id`
4. Join với `order_items` + `orders` để ra đơn hàng đã xuất cho KH
5. Return full impact report

#### 9. GET `/admin/haccp/audit-report`
Xuất báo cáo cho thanh tra — HACCP principles record-keeping.

```
Query: ?period=2026-Q1&branch_id=uuid&format=json|pdf&include_logs=true
Response (JSON): {
  period: { from, to },
  branch: BranchInfo,
  processes: HaccpProcess[],
  ccps: HaccpCcp[],
  critical_limits: HaccpCriticalLimit[],
  monitoring_summary: {
    total_records: number,
    breach_cl_count: number,
    breach_rate_percent: number,
    by_ccp: map<ccp_id, { count, breach_count }>
  },
  corrective_actions: HaccpCorrectiveAction[],
  recalls: any[],
  certifications: HaccpCertification[],
  generated_at: ISO8601,
  generated_by: string
}
Note: PDF export để giao cho thanh tra — sử dụng thư viện pdfmake hoặc Puppeteer
Auth: HACCP_ADMIN | branch_manager | AUDITOR role
```

#### 10. GET `/admin/haccp/cert-status`
Trạng thái các certification HACCP/ISO/FDA.

```
Query: ?branch_id=uuid
Response: {
  certifications: [{
    ...HaccpCertification,
    days_until_expiry: number,   -- âm = đã hết hạn
    urgency: 'valid'|'expiring_soon'|'expired'   -- expiring_soon = < reminder_days
  }],
  compliance_score: number       -- % cert còn hiệu lực / tổng cert yêu cầu
}
Auth: HACCP_VIEW
```

---

## Hệ quả

### Tích cực
- Đáp ứng yêu cầu record-keeping 5 năm của NĐ 15/2018 ngay từ đầu
- Alert tự động giảm thiểu nguy cơ lô lỗi qua tay KH
- Recall trace tự động thay vì excel thủ công (hiện tại ~2-4 giờ → <5 phút)
- Foundation cho ISO 22000 và FDA registration khi expand sang Mỹ
- Dashboard realtime giúp QC manager phản ứng nhanh hơn

### Tiêu cực / rủi ro
- Phụ thuộc vào nhân viên QC nhập liệu đúng — cần training
- IoT stack (ESP32 + MQTT) cần đầu tư hardware + maintenance
- Tư vấn HACCP cert chi phí 50-200 triệu/năm (external consultant)
- CCP values phải được Letri + tư vấn HACCP xác nhận — không thể bịa
- Partition by year cần maintenance job thêm partition mỗi tháng 12

### Dependency
- **C10 Manufacturing** phải có bảng `production_orders` và `production_order_ingredients` trước khi recall trace có thể hoạt động
- **Migration số:** Migration 0120-0122 (verify với C10 trước khi merge — C10 đang ở 0043+)
- **n8n:** Tạo workflow alert mới KHÔNG restart container, KHÔNG deploy lại

---

## Tham khảo

- TCVN 5603:2008 — Quy phạm thực hành vệ sinh đối với thực phẩm (Codex Alimentarius CAC/RCP 1-1969)
- NĐ 15/2018/NĐ-CP, Điều 11 — Hồ sơ, giấy tờ lưu giữ tối thiểu 5 năm
- ISO 22000:2018 — Food safety management systems
- FDA 21 CFR Part 1 Subpart H — Prior Notice of Imported Food
- FDA 21 CFR Part 11 — Electronic Records, Electronic Signatures
- Codex Alimentarius HACCP Guidelines (2020 revision)
- ADR-0010 (C10 Manufacturing) — Production order schema dependency
- MEMORY: project_nmvat_only_5_b2b_customers — NMVAT chỉ phục vụ 5 KH B2B
- MEMORY: feedback_n8n_docker_dont_touch — Container n8n KHÔNG restart
