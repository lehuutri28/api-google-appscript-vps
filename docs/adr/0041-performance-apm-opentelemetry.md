# ADR-0041: Performance APM — OpenTelemetry + Tempo + Sentry Deeper

**Status:** PROPOSED
**Date:** 2026-05-04
**Author:** Worker Sonnet 4.6 (claude-sonnet-4-6)
**Stakeholder:** Letri (CEO), DevOps, C1 Backend, C9 UX/UI
**Linked ADRs:**
- ADR-0007 A2 Monitoring Foundation (Sentry + Grafana + Loki — already deployed Wave 3)
- ADR-0024 Python AI FastAPI service (instrumentation target)
- ADR-0027 Disaster Recovery (SLO tiered recovery)
- ADR-0023 B2B Portal NMVAT (critical payment path)

---

## 1. Bối cảnh

### 1.1 Hiện trạng: debug latency = đoán mò

ERP Wecha Group vận hành:
- **NestJS backend**: 71 module, 200+ endpoint, multi-tenant (5 chi nhánh)
- **Postgres**: 300+ bảng, join phức tạp, SX workflow
- **Redis**: session + queue (BullMQ) + cache
- **n8n**: workflow tự động (Zalo, FB, TMĐT webhook)
- **Python FastAPI**: AI service (phân đoạn KH, phân tích nhu cầu)
- **WebSocket**: real-time POS + chatbot nội bộ

**Vấn đề hiện tại với ADR-0007 basic monitoring:**

| Tình huống | Cách xử lý hiện tại | Thời gian debug |
|---|---|---|
| Endpoint /admin/orders lag 4s | `tail -f loki log` + đoán | 30-60 phút |
| N+1 query từ Sequelize/Prisma | Không phát hiện tự động | Không biết |
| Python AI model slow batch | Không có trace nào | Không đo được |
| WebSocket spike 500 kết nối | Grafana show CPU cao, không rõ endpoint nào | 1-2 giờ |
| Postgres deadlock lúc 3h sáng | Chỉ có Sentry error, không có query trace | Đoán |

**Root cause**: ADR-0007 monitoring là **reactive** (alert khi đã xảy ra). Cần **proactive APM** — trace từng request xuyên service để:
1. Biết CHÍNH XÁC đoạn nào slow (DB vs Redis vs external API vs business logic)
2. Phát hiện N+1 query trước khi production sập
3. Có SLO định lượng (99.5% requests < 500ms) thay vì "hình như chậm"
4. CPU/memory profile theo endpoint để tối ưu

### 1.2 Yêu cầu cụ thể

| # | Yêu cầu | Priority |
|---|---|---|
| 1 | Distributed trace: 1 request → DB → Redis → external API → response | P0 |
| 2 | Latency breakdown: DB 200ms / API ext 50ms / Redis 10ms | P0 |
| 3 | Error fingerprint: group errors theo root cause | P1 |
| 4 | Performance profiling: CPU + memory per endpoint | P1 |
| 5 | N+1 query detection: auto flag query > 100ms × >5 lần / request | P0 |
| 6 | Slow API alert: endpoint > 2s → Telegram notify | P0 |
| 7 | SLO dashboard: 99.5% requests < 500ms | P1 |

---

## 2. Quyết định

**Chọn self-hosted OpenTelemetry stack, tái dùng Grafana/Loki/Prometheus từ Wave 3.**

### 2.1 Stack chính thức

```
┌─────────────────────────────────────────────────────────┐
│  INSTRUMENTATION LAYER                                  │
│  NestJS: @opentelemetry/auto-instrumentations-node      │
│  Python: opentelemetry-instrumentation-fastapi          │
│  n8n: W3C traceparent header injection (manual)         │
└────────────────────┬────────────────────────────────────┘
                     │ gRPC/HTTP OTLP
                     ▼
┌─────────────────────────────────────────────────────────┐
│  OTEL COLLECTOR (self-hosted, same VPS Wave 3)          │
│  - Receive: gRPC 4317 + HTTP 4318                       │
│  - Process: attribute sanitize, PII filter, sampling    │
│  - Export: Tempo (traces) + Prometheus (metrics)        │
│             + Loki (structured logs)                     │
└──────────┬─────────────────┬──────────────────┬─────────┘
           │                 │                  │
    Traces ▼          Metrics ▼           Logs ▼
  ┌──────────────┐  ┌────────────────┐  ┌──────────┐
  │ Grafana Tempo│  │  Prometheus    │  │  Loki    │
  │ (trace store)│  │  (đã có Wave3) │  │(đã có)   │
  └──────┬───────┘  └───────┬────────┘  └────┬─────┘
         │                  │                │
         └──────────────────▼────────────────┘
                     Grafana Dashboards
                     (đã có Wave 3)
                            │
              ┌─────────────┴──────────────┐
              │                            │
       SLO Dashboard              Pyroscope (Profiling)
       N+1 Query View             continuous CPU/mem
                                  per endpoint
```

**Continuous profiling**: Pyroscope (free tier, self-hosted) — eBPF-based, không cần code change cho NestJS.

**Error**: Sentry (đã có) — deeper config: stack trace grouping, performance sampling.

### 2.2 Sampling strategy

```yaml
# otel-collector config
sampling:
  # 100% capture (always sample)
  always_sample:
    - condition: "error == true"
    - condition: "duration_ms > 1000"          # slow request
    - condition: 'span.name =~ "payment.*"'    # critical paths
    - condition: 'span.name =~ "refund.*"'
    - condition: 'span.name =~ "order.create"'

  # 10% normal traffic (cost saving)
  probabilistic:
    sampling_percentage: 10
    applied_when: "NOT (above conditions)"
```

**Lý do 10% normal**: Tempo storage ~50GB/tháng ở 10% vs ~500GB ở 100%. Cost delta ~1.5tr/tháng.

### 2.3 W3C Trace Context propagation

```
Browser/App
  → NestJS (traceparent header inject)
    → Postgres (db.statement span)
    → Redis (cache.hit/miss span)
    → Python FastAPI (traceparent forward)
      → AI model batch (custom span)
    → n8n (HTTP header inject, best-effort)
```

n8n không hỗ trợ native OTEL. Giải pháp: inject `traceparent` vào HTTP request header khi NestJS gọi n8n webhook. n8n không tạo child span nhưng trace ID vẫn xuất hiện trong Loki log n8n nếu log HTTP headers.

### 2.4 N+1 query detection

Dùng **Sequelize/Prisma query interceptor** tự viết (không dùng thư viện):

```typescript
// Pseudo-logic trong span processor
class N1QueryDetector {
  // Trong 1 request span, group queries by normalized pattern
  // Nếu cùng pattern xuất hiện > 5 lần → emit span event "n1_warning"
  // Persist vào bảng apm_n_plus_1_findings
}
```

Threshold: cùng query pattern > 5 lần / request span.

---

## 3. Lý do chọn self-hosted OTEL + Tempo

### 3.1 So sánh với alternatives

| Tiêu chí | DataDog | New Relic | Self-host OTEL+Tempo | Winner |
|---|---|---|---|---|
| **Chi phí/tháng** | 8-20tr (host-based) | 5-15tr (DPM) | ~2-3tr (cloud infra) | Self-host |
| **Vendor lock-in** | Cao (agent độc quyền) | Cao | Không (OTel open standard) | Self-host |
| **Tái dùng Grafana** | Không (DataDog UI) | Không | Có — Wave 3 sẵn | Self-host |
| **Control sampling** | Có (costly) | Có (costly) | Full control | Self-host |
| **Multi-tenant tagging** | Có | Có | Custom attribute | Tương đương |
| **Setup complexity** | Thấp | Thấp | Trung bình | DataDog/NR |
| **PII control** | Phụ thuộc agent | Phụ thuộc agent | Full control (Collector filter) | Self-host |
| **Retention** | 15 ngày free | 8 ngày free | Tùy cấu hình (30-90 ngày) | Self-host |
| **Profiling** | Có (expensive) | Có (expensive) | Pyroscope free | Self-host |

**Kết luận**: DataDog/New Relic tiện nhưng 8-20tr/tháng không justified khi đã có Grafana stack. Self-host OTEL+Tempo cho phép kiểm soát hoàn toàn PII (requirement bắt buộc với ERP multi-tenant chứa dữ liệu KH).

### 3.2 Pyroscope vs không profiling

Pyroscope eBPF-based: không cần code change, gắn vào PID của NestJS process. Cho phép xem flame graph CPU per endpoint. Free tier self-hosted không giới hạn retention.

Alternative: không profiling → mù khi CPU 90% không biết endpoint nào. Chi phí Pyroscope setup = 1 ngày DevOps.

---

## 4. Schema — 5 bảng local cache

> Nguồn dữ liệu chính nằm ở Tempo/Loki/Prometheus. 5 bảng này là **local cache** phục vụ:
> - Dashboard ERP (không cần query Grafana API từ frontend)
> - Alert rule management qua ERP admin UI
> - SLO tracking có tenant-aware context

### 4.1 `apm_slo_definitions`

```sql
CREATE TABLE apm_slo_definitions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),

  -- Endpoint pattern
  endpoint_pattern      VARCHAR(500) NOT NULL,
  -- Ví dụ: "/admin/orders*", "/api/pos/transactions", "POST /admin/payments/*"
  http_method           VARCHAR(10),  -- GET/POST/PUT/DELETE/null=all

  -- Targets
  target_latency_p99_ms INTEGER NOT NULL DEFAULT 500,   -- 99th percentile max ms
  target_latency_p95_ms INTEGER NOT NULL DEFAULT 300,
  target_availability_pct NUMERIC(5,2) NOT NULL DEFAULT 99.5,

  -- Critical path flag (sampling = 100%)
  is_critical_path      BOOLEAN NOT NULL DEFAULT FALSE,

  -- Metadata
  description           TEXT,
  owner_team            VARCHAR(100),
  created_by            UUID REFERENCES users(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,

  UNIQUE(tenant_id, endpoint_pattern, http_method)
);

CREATE INDEX idx_apm_slo_def_tenant ON apm_slo_definitions(tenant_id) WHERE is_active = TRUE;
CREATE INDEX idx_apm_slo_def_critical ON apm_slo_definitions(is_critical_path) WHERE is_active = TRUE;
```

### 4.2 `apm_slo_violations`

```sql
CREATE TABLE apm_slo_violations (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slo_id                UUID NOT NULL REFERENCES apm_slo_definitions(id),
  tenant_id             UUID NOT NULL,

  -- Time window
  period_start          TIMESTAMPTZ NOT NULL,
  period_end            TIMESTAMPTZ NOT NULL,
  period_granularity    VARCHAR(10) NOT NULL DEFAULT 'hourly',
  -- values: 'hourly' | 'daily' | 'weekly'

  -- Actual measured values (from Prometheus query, cached hourly)
  actual_latency_p99_ms INTEGER,
  actual_latency_p95_ms INTEGER,
  actual_availability_pct NUMERIC(5,2),
  request_count         INTEGER,
  error_count           INTEGER,

  -- Violation classification
  violation_type        VARCHAR(30),
  -- 'latency_p99' | 'latency_p95' | 'availability' | 'multiple'
  violation_severity    VARCHAR(10) NOT NULL,
  -- 'warning' | 'critical' | 'ok'
  -- warning: >target by <20% | critical: >target by >=20%

  -- Alert sent?
  alert_sent_at         TIMESTAMPTZ,
  alert_channel         VARCHAR(50),
  grafana_link          TEXT,  -- deeplink to trace around this period

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(slo_id, period_start, period_granularity)
);

CREATE INDEX idx_apm_slo_violations_slo ON apm_slo_violations(slo_id, period_start DESC);
CREATE INDEX idx_apm_slo_violations_severity ON apm_slo_violations(violation_severity, period_start DESC)
  WHERE violation_severity != 'ok';
```

### 4.3 `apm_alert_rules`

```sql
CREATE TABLE apm_alert_rules (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),

  rule_name             VARCHAR(200) NOT NULL,
  rule_type             VARCHAR(50) NOT NULL,
  -- 'slow_endpoint' | 'error_rate' | 'n1_query' | 'slo_violation' | 'cpu_spike' | 'memory_leak'

  -- Condition config (JSONB flexible)
  condition             JSONB NOT NULL,
  /*
  Examples:
  slow_endpoint:  {"endpoint_pattern": "/admin/*", "threshold_ms": 2000, "consecutive_count": 3}
  error_rate:     {"endpoint_pattern": "POST /api/*", "error_rate_pct": 5.0, "window_minutes": 5}
  n1_query:       {"min_occurrences": 10, "min_query_count_per_request": 5}
  cpu_spike:      {"service": "nestjs-erp", "cpu_pct_threshold": 85, "duration_minutes": 5}
  */

  threshold             NUMERIC,         -- primary threshold (for UI display)
  threshold_unit        VARCHAR(20),     -- 'ms' | 'pct' | 'count'

  -- Notification
  notification_channels JSONB NOT NULL DEFAULT '[]',
  /*
  [
    {"type": "telegram", "chat_id": "-100xxxx", "template": "slow_alert"},
    {"type": "email", "to": ["dev@wecha.vn"]},
    {"type": "webhook", "url": "https://..."}
  ]
  */

  -- Cooldown to prevent spam
  cooldown_minutes      INTEGER NOT NULL DEFAULT 30,
  last_triggered_at     TIMESTAMPTZ,

  -- Status
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  created_by            UUID REFERENCES users(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_apm_alert_rules_tenant ON apm_alert_rules(tenant_id) WHERE is_active = TRUE;
CREATE INDEX idx_apm_alert_rules_type ON apm_alert_rules(rule_type) WHERE is_active = TRUE;
```

### 4.4 `apm_n_plus_1_findings`

```sql
CREATE TABLE apm_n_plus_1_findings (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL,

  -- Where detected
  endpoint              VARCHAR(500) NOT NULL,  -- "/admin/orders GET"
  service_name          VARCHAR(100) NOT NULL DEFAULT 'nestjs-erp',

  -- Query pattern (normalized — no params, no PII)
  query_pattern         TEXT NOT NULL,
  -- Example: "SELECT * FROM products WHERE id = ?"
  query_pattern_hash    VARCHAR(64) NOT NULL,   -- SHA256 of query_pattern

  -- Stats
  occurrence_count      INTEGER NOT NULL DEFAULT 1,
  -- how many times this pattern triggered N+1
  avg_query_count_per_request NUMERIC(8,2),
  -- avg number of times query was called per request
  max_query_count_per_request INTEGER,

  -- Time tracking
  first_seen            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen             TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Status
  status                VARCHAR(20) NOT NULL DEFAULT 'open',
  -- 'open' | 'acknowledged' | 'fixed' | 'wontfix'
  acknowledged_by       UUID REFERENCES users(id),
  acknowledged_at       TIMESTAMPTZ,
  fix_description       TEXT,

  -- Suggested fix
  suggested_fix         TEXT,
  -- e.g., "Add eager loading for product.category relation"

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(tenant_id, endpoint, query_pattern_hash)
);

CREATE INDEX idx_apm_n1_tenant_status ON apm_n_plus_1_findings(tenant_id, status) WHERE status = 'open';
CREATE INDEX idx_apm_n1_occurrence ON apm_n_plus_1_findings(occurrence_count DESC, last_seen DESC);
```

### 4.5 `apm_slow_query_log`

```sql
CREATE TABLE apm_slow_query_log (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL,

  -- Query fingerprint
  query_hash            VARCHAR(64) NOT NULL,   -- SHA256 of normalized_query
  normalized_query      TEXT NOT NULL,
  -- Normalized: params replaced with $1, $2, etc. NO literal values (PII risk)

  -- Aggregated stats (updated on each occurrence)
  avg_duration_ms       NUMERIC(10,2) NOT NULL,
  p95_duration_ms       NUMERIC(10,2),
  p99_duration_ms       NUMERIC(10,2),
  max_duration_ms       INTEGER,
  min_duration_ms       INTEGER,
  count                 INTEGER NOT NULL DEFAULT 1,

  -- Context
  service_name          VARCHAR(100) NOT NULL DEFAULT 'nestjs-erp',
  database_name         VARCHAR(100),
  calling_endpoint      VARCHAR(500),  -- which endpoint triggered this query most

  -- Performance analysis
  rows_scanned_avg      BIGINT,       -- from EXPLAIN ANALYZE if available
  rows_returned_avg     INTEGER,
  uses_seq_scan         BOOLEAN,      -- flag: doing seq scan on large table?

  -- Index suggestion (generated by analysis)
  suggested_index       TEXT,
  -- e.g., "CREATE INDEX CONCURRENTLY idx_orders_created_at ON orders(created_at DESC)"
  index_suggestion_confidence VARCHAR(10),  -- 'high' | 'medium' | 'low'

  -- Tracking
  first_seen            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status                VARCHAR(20) NOT NULL DEFAULT 'open',
  -- 'open' | 'index_created' | 'query_rewritten' | 'wontfix'

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(tenant_id, query_hash)
);

CREATE INDEX idx_apm_slow_query_tenant ON apm_slow_query_log(tenant_id, status);
CREATE INDEX idx_apm_slow_query_duration ON apm_slow_query_log(avg_duration_ms DESC) WHERE status = 'open';
CREATE INDEX idx_apm_slow_query_seqscan ON apm_slow_query_log(uses_seq_scan) WHERE uses_seq_scan = TRUE;
```

---

## 5. REST API — 10 endpoints

Tất cả endpoint prefix `/admin/apm/` — RBAC: role `apm:read` hoặc `apm:write` (new permission group).

### 5.1 GET `/admin/apm/slos`

```
Query: ?tenant_id=&active=true&critical_only=false
Response:
{
  "data": [
    {
      "id": "uuid",
      "endpoint_pattern": "/admin/orders*",
      "target_latency_p99_ms": 500,
      "target_availability_pct": 99.5,
      "is_critical_path": false,
      "current_status": "ok | warning | critical",
      "current_p99_ms": 320,           // from Prometheus cache
      "current_availability_pct": 99.8
    }
  ],
  "summary": { "total": 15, "ok": 12, "warning": 2, "critical": 1 }
}
```

### 5.2 POST `/admin/apm/slos`

```
Body: { endpoint_pattern, http_method?, target_latency_p99_ms, target_availability_pct, is_critical_path, description }
Validation:
- endpoint_pattern: phải bắt đầu bằng "/" hoặc HTTP_METHOD + " /"
- target_latency_p99_ms: 100-60000
- target_availability_pct: 90.00-100.00
Response 201: created SLO object
```

### 5.3 GET `/admin/apm/slo-violations`

```
Query: ?slo_id=&period=last-7d&severity=critical&page=1&limit=50
Response: paginated list apm_slo_violations với grafana_link deeplink
```

### 5.4 GET `/admin/apm/n-plus-1-findings`

```
Query: ?status=open&service=nestjs-erp&endpoint=
Response:
{
  "data": [...apm_n_plus_1_findings],
  "total_open": 8,
  "endpoints_affected": ["GET /admin/orders", "GET /admin/products"]
}
```

### 5.5 GET `/admin/apm/slow-queries`

```
Query: ?status=open&uses_seq_scan=true&min_avg_ms=100&limit=20
Response: sorted by avg_duration_ms DESC
```

### 5.6 POST `/admin/apm/slow-queries/:id/optimize`

```
Action: trigger index suggestion analysis
- Fetch EXPLAIN ANALYZE for normalized_query (sanitized, no real data)
- Call internal analyzer service → suggest CREATE INDEX
- Update apm_slow_query_log.suggested_index
Response 200: { "suggested_index": "CREATE INDEX CONCURRENTLY ...", "confidence": "high" }

Security: executor chỉ chạy EXPLAIN ANALYZE không phải actual query
```

### 5.7 POST `/admin/apm/alert-rules`

```
Body: { rule_name, rule_type, condition (JSONB), notification_channels (JSONB), cooldown_minutes }
Validation: notification_channels phải có ít nhất 1 channel hợp lệ
Side effect: register rule vào Prometheus alertmanager config (internal call)
Response 201: created rule
```

### 5.8 GET `/admin/apm/dashboard-link`

```
Query: ?dashboard=overview|slo|n1|profiling|traces
Response:
{
  "url": "https://grafana.wecha.vn/d/xxxx?var-tenant=wecha&from=now-1h",
  "dashboard_name": "ERP APM Overview",
  "last_updated": "2026-05-03T10:00:00Z"
}
```

### 5.9 POST `/internal/otel/collector-config`

```
Auth: internal service token (không dùng RBAC user)
Body:
{
  "sampling_rules": [
    { "pattern": "payment.*", "rate": 1.0 },
    { "pattern": "*", "rate": 0.1 }
  ]
}
Action: update collector sampling config + hot-reload (SIGHUP to otel-collector)
Response 200: { "applied": true, "effective_at": "..." }

Security: chỉ internal network. KHÔNG expose ra internet.
```

### 5.10 GET `/admin/apm/services`

```
Response:
{
  "services": [
    {
      "name": "nestjs-erp",
      "status": "active",
      "last_trace": "2026-05-03T10:05:00Z",
      "span_count_1h": 14500,
      "error_rate_1h_pct": 0.8
    },
    {
      "name": "python-ai-service",
      "status": "active",
      "last_trace": "...",
      ...
    },
    {
      "name": "n8n-webhook",
      "status": "partial",  // no native OTEL, trace via HTTP header injection
      "note": "No child spans — traceparent injected only"
    }
  ]
}
```

---

## 6. Instrumentation Strategy

### 6.1 NestJS — Auto + Custom

```typescript
// main.ts — khởi động TRƯỚC NestJS bootstrap
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-grpc';

const sdk = new NodeSDK({
  serviceName: process.env.OTEL_SERVICE_NAME ?? 'nestjs-erp',
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? 'http://otel-collector:4317',
  }),
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-http': { enabled: true },
      '@opentelemetry/instrumentation-pg': { enabled: true },
      '@opentelemetry/instrumentation-ioredis': { enabled: true },
      '@opentelemetry/instrumentation-express': { enabled: true },
    }),
  ],
});

sdk.start();
```

**Custom span — critical business logic:**

```typescript
// Sử dụng decorator pattern (clean code)
@Injectable()
export class PaymentService {
  async processRefund(refundId: string, tenantId: string) {
    const span = trace.getActiveSpan();
    span?.setAttributes({
      'wecha.tenant_id': tenantId,
      'wecha.refund_id': refundId,
      'wecha.operation': 'process_refund',
      // KHÔNG log: amount, customer_name, card_number (PII)
    });

    // ... business logic
  }
}
```

**Multi-tenant tag**: mọi request interceptor inject `tenant_id` vào span attributes. KHÔNG inject `customer_name`, `email`, `phone` (PII).

### 6.2 Python FastAPI

```python
# startup.py
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

tracer_provider = TracerProvider(resource=Resource.create({
    SERVICE_NAME: "python-ai-service"
}))
tracer_provider.add_span_processor(
    BatchSpanProcessor(OTLPSpanExporter(endpoint=os.getenv("OTEL_ENDPOINT")))
)
trace.set_tracer_provider(tracer_provider)

FastAPIInstrumentor.instrument_app(app)

# Custom span: model inference
tracer = trace.get_tracer(__name__)

@app.post("/predict/segment")
async def predict_segment(request: SegmentRequest):
    with tracer.start_as_current_span("ai.segment_prediction") as span:
        span.set_attribute("model.name", "rfm-kmeans-v2")
        span.set_attribute("batch.size", len(request.customer_ids))
        # KHÔNG set customer_ids (PII)
        result = await run_model(request.customer_ids)
        span.set_attribute("prediction.count", len(result))
        return result
```

### 6.3 n8n — Best-effort trace context

n8n không có native OTEL. Strategy:

```
1. NestJS gọi n8n webhook → inject header:
   traceparent: 00-{trace_id}-{span_id}-01

2. n8n HTTP response → NestJS nhận về → child span tự tạo

3. n8n log Loki: cấu hình n8n log HTTP headers
   → trace_id xuất hiện trong Loki → có thể correlate manually

Limitation: n8n internal execution không có span.
Workaround không khả thi (n8n closed source core).
```

### 6.4 N+1 Query Detector

```typescript
// Tích hợp vào Postgres instrumentation span processor
@Injectable()
class N1QueryDetectorSpanProcessor implements SpanProcessor {
  private requestQueryMap = new Map<string, Map<string, number>>();

  onStart(span: Span): void {
    // noop
  }

  onEnd(span: ReadableSpan): void {
    const traceId = span.spanContext().traceId;
    const dbStatement = span.attributes['db.statement'] as string;

    if (!dbStatement) return;

    const normalized = this.normalizeQuery(dbStatement);
    const pattern = this.extractPattern(normalized);

    if (!this.requestQueryMap.has(traceId)) {
      this.requestQueryMap.set(traceId, new Map());
    }

    const queryMap = this.requestQueryMap.get(traceId)!;
    const count = (queryMap.get(pattern) ?? 0) + 1;
    queryMap.set(pattern, count);

    if (count >= 5) {  // N+1 threshold
      this.flagN1Issue(traceId, pattern, count, span);
    }
  }

  private normalizeQuery(sql: string): string {
    // Replace literal values with ? to avoid PII leakage
    return sql.replace(/'[^']*'/g, '?').replace(/\d+/g, '?');
  }
}
```

---

## 7. SLO Alerting Pipeline

```
Prometheus query (mỗi 5 phút):
  histogram_quantile(0.99, rate(http_request_duration_ms_bucket[5m])) by (endpoint, tenant)

→ Nếu p99 > threshold:
  1. Upsert apm_slo_violations (severity = warning/critical)
  2. Check apm_alert_rules có rule match endpoint pattern
  3. Check cooldown_minutes (tránh spam)
  4. Send Telegram notify:
     "⚠️ SLO VI PHẠM: GET /admin/orders p99=3200ms (target 500ms)
      Tenant: wecha | Traces: https://grafana.wecha.vn/..."
  5. Update last_triggered_at
```

Slow API alert (endpoint > 2s real-time):

```
OTEL Collector → tail-based sampler → nếu span.duration > 2000ms:
  → Export span với flag "slow=true"
  → Prometheus counter: slow_requests_total{endpoint, tenant}
  → Alertmanager rule → Telegram
```

---

## 8. PII Policy trong Traces

**KHÔNG được lưu trong span attributes:**
- `customer_name`, `customer_email`, `customer_phone`
- `card_number`, `bank_account`
- Password, token, secret
- CMND/CCCD

**Được phép:**
- `tenant_id` (UUID — không nhận dạng được cá nhân)
- `customer_id` (UUID — không phải email/phone)
- `order_id`, `product_id` (UUID)
- `operation_name`, `endpoint`, `http.method`
- `db.statement` với params normalized (không có literal values)

**OTEL Collector filter rule:**

```yaml
processors:
  attributes:
    actions:
      - key: customer_email
        action: delete
      - key: customer_phone
        action: delete
      - key: card_number
        action: delete
```

---

## 9. Hệ quả

### 9.1 Tích cực

- **Debug latency**: từ 30-60 phút → 5-10 phút (có trace cụ thể)
- **N+1 proactive**: phát hiện trước khi production chậm
- **SLO quantified**: không còn "hình như chậm" — có số liệu
- **Profiling**: biết endpoint nào ngốn CPU để optimize
- **Reuse**: Grafana/Loki/Prometheus từ Wave 3 — không cần infra mới

### 9.2 Tiêu cực / trade-off

- **Setup complexity**: 2-3 ngày DevOps setup OTEL Collector + Tempo
- **Storage**: Tempo +30-50GB/tháng (ở sampling 10%)
- **CPU overhead**: OTEL SDK ~2-5% CPU overhead trên NestJS (đo được)
- **n8n limitation**: không có native child spans — trace "gián đoạn" tại n8n
- **Migration**: 5 bảng mới (0334-0338)

### 9.3 Cost estimate

| Item | Chi phí/tháng |
|---|---|
| Tempo storage (50GB) | ~500k |
| Pyroscope self-hosted | Free |
| OTEL Collector (cùng VPS) | ~300k (RAM overhead) |
| Prometheus retention tăng | ~200k |
| **Tổng tăng thêm** | **~1-1.5tr** |

Tổng monitoring sau ADR-0041: Wave 3 cơ sở + 1-1.5tr = **~2-3tr/tháng**.

---

## 10. Alternatives đã xét và loại bỏ

| Alternative | Lý do loại |
|---|---|
| DataDog Full APM | 8-20tr/tháng, vendor lock-in, không tái dụng Grafana |
| New Relic APM | 5-15tr/tháng, DPM pricing unpredictable khi traffic tăng |
| Elastic APM | Licensing phức tạp, Elastic cần thêm VPS riêng |
| Jaeger (thay Tempo) | Tempo tích hợp tốt hơn với Grafana, đã cài Grafana |
| Không làm APM | Technical debt tăng, debug latency manual không scale với 71 module |
| 100% sampling | Storage cost 10x, ~15tr/tháng infra thêm — không justified |

---

## 11. Tham khảo

- [OpenTelemetry Node.js SDK](https://opentelemetry.io/docs/instrumentation/js/)
- [Grafana Tempo](https://grafana.com/docs/tempo/latest/)
- [Pyroscope continuous profiling](https://pyroscope.io/docs/)
- [W3C Trace Context](https://www.w3.org/TR/trace-context/)
- [OpenTelemetry Collector sampling](https://opentelemetry.io/docs/collector/configuration/#tail-sampling-processor)
- ADR-0007 A2 Monitoring Foundation (internal)
- [SLO Engineering Google SRE](https://sre.google/sre-book/service-level-objectives/)
