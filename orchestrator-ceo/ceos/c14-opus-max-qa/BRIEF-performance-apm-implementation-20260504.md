# BRIEF: Performance APM — OpenTelemetry + Tempo + Sentry Deeper

> Created: 2026-05-04
> ADR: ADR-0041
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6)
> Status: DRAFT — chờ Opus CEO duyệt trước khi assign sprint

---

## Tóm tắt

Triển khai full APM (Application Performance Monitoring) distributed tracing xuyên NestJS + Python AI + n8n. Mục tiêu: debug latency từ 30-60 phút xuống 5-10 phút, phát hiện N+1 query tự động, có SLO dashboard định lượng. Tái sử dụng Grafana/Loki/Prometheus từ Wave 3 ADR-0007.

**Effort tổng:** 4-5 tuần
**Cost tăng thêm:** ~1-1.5tr/tháng (từ Wave 3 cơ sở → tổng ~2-3tr)
**Migration:** 0334-0338 (5 bảng local cache)

---

## Điều kiện tiên quyết

1. ADR-0007 A2 Monitoring (Grafana + Loki + Prometheus) đã deploy — Wave 3 DONE
2. Letri duyệt: cost tăng ~1-1.5tr/tháng cho Tempo storage + Pyroscope
3. DevOps sẵn sàng setup OTEL Collector + Grafana Tempo (1 container mới)
4. Confirm migration 0334-0338 không conflict với migration đang chạy

---

## Phân công & Coordinate

| Người | Vai trò | Tuần |
|---|---|---|
| **DevOps** | Setup OTEL Collector Docker, Grafana Tempo, Pyroscope | Tuần 1 |
| **C1 Backend** | NestJS SDK integration, custom spans, N+1 detector | Tuần 2-3 |
| **C3 AI** | Python FastAPI instrumentation, model batch spans | Tuần 2 |
| **C1 Backend** | REST API 10 endpoints, CRUD SLO/alerts | Tuần 3-4 |
| **C1 Backend** | SLO violation pipeline, Telegram alert | Tuần 4 |
| **DevOps + C1** | Dashboard Grafana, end-to-end test 5 case | Tuần 5 |

**Opus CEO cần**: assign C1 + C3 + DevOps + confirm migration số.

---

## Migration numbers cần đăng ký

| Migration # | Bảng | Ghi chú |
|---|---|---|
| 0334 | `apm_slo_definitions` | SLO definitions per tenant |
| 0335 | `apm_slo_violations` | Violation cache (hourly cron) |
| 0336 | `apm_alert_rules` | Alert rule config + JSONB |
| 0337 | `apm_n_plus_1_findings` | N+1 findings cache |
| 0338 | `apm_slow_query_log` | Slow query aggregation |

**Opus**: check migration log — số 0334-0338 phải chưa bị claim bởi branch khác.

---

## Kiến trúc triển khai (Wave approach)

### Wave APM-1: Infrastructure (Tuần 1) — DevOps lead

```yaml
# docker-compose.monitoring.yml — thêm vào Wave 3 stack
services:
  otel-collector:
    image: otel/opentelemetry-collector-contrib:0.98.0
    ports:
      - "4317:4317"   # gRPC OTLP
      - "4318:4318"   # HTTP OTLP
    volumes:
      - ./otel-config.yml:/etc/otel/config.yml
    command: ["--config=/etc/otel/config.yml"]

  tempo:
    image: grafana/tempo:2.4.1
    ports:
      - "3200:3200"
    volumes:
      - tempo_data:/var/tempo
      - ./tempo-config.yml:/etc/tempo/config.yml

  pyroscope:
    image: grafana/pyroscope:1.4.0
    ports:
      - "4040:4040"
    volumes:
      - pyroscope_data:/var/pyroscope
```

**OTEL Collector config chính:**
```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  # PII filter — BẮT BUỘC
  attributes:
    actions:
      - key: customer_email
        action: delete
      - key: customer_phone
        action: delete
      - key: card_number
        action: delete

  # Tail-based sampling (đánh giá sau khi span hoàn thành)
  tail_sampling:
    decision_wait: 10s
    policies:
      - name: always-errors
        type: status_code
        status_code: {status_codes: [ERROR]}
      - name: always-slow
        type: latency
        latency: {threshold_ms: 1000}
      - name: always-critical-paths
        type: string_attribute
        string_attribute:
          key: "wecha.is_critical"
          values: ["true"]
      - name: probabilistic-10pct
        type: probabilistic
        probabilistic: {sampling_percentage: 10}

exporters:
  otlp/tempo:
    endpoint: tempo:4317
    tls: {insecure: true}
  prometheus:
    endpoint: "0.0.0.0:8889"
  loki:
    endpoint: http://loki:3100/loki/api/v1/push

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [attributes, tail_sampling]
      exporters: [otlp/tempo]
    metrics:
      receivers: [otlp]
      processors: [attributes]
      exporters: [prometheus]
```

### Wave APM-2: NestJS Instrumentation (Tuần 2-3) — C1 lead

**Package cần thêm:**
```json
{
  "@opentelemetry/sdk-node": "^0.51.1",
  "@opentelemetry/auto-instrumentations-node": "^0.46.1",
  "@opentelemetry/exporter-trace-otlp-grpc": "^0.51.1",
  "@opentelemetry/exporter-metrics-otlp-grpc": "^0.51.1"
}
```

**File mới:**
- `src/infrastructure/telemetry/telemetry.ts` — SDK init (load trước main.ts)
- `src/infrastructure/telemetry/n1-detector.ts` — N+1 span processor
- `src/infrastructure/telemetry/pii-filter.ts` — attribute sanitizer
- `src/modules/apm/apm.module.ts` — NestJS module
- `src/modules/apm/apm.controller.ts` — 10 endpoints
- `src/modules/apm/apm.service.ts` — business logic
- `src/modules/apm/repositories/` — 5 repo cho 5 bảng

**package.json start script:**
```json
"start:prod": "node -r ./dist/infrastructure/telemetry/telemetry.js dist/main.js"
```

Telemetry PHẢI load trước NestJS bootstrap để auto-instrumentation hook vào require chain.

### Wave APM-3: Python Instrumentation (Tuần 2) — C3 lead

```bash
pip install opentelemetry-api opentelemetry-sdk \
  opentelemetry-exporter-otlp-proto-grpc \
  opentelemetry-instrumentation-fastapi \
  opentelemetry-instrumentation-httpx \
  opentelemetry-instrumentation-sqlalchemy
```

**Config env:**
```bash
OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317
OTEL_SERVICE_NAME=python-ai-service
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

### Wave APM-4: REST API + Alert Pipeline (Tuần 3-4) — C1 lead

10 endpoints (chi tiết trong ADR-0041 Section 5).

**Alert Telegram format:**
```
[APM ALERT] Endpoint chậm
Service: nestjs-erp
Endpoint: GET /admin/orders
P99: 3,200ms (target: 500ms)
Tenant: wecha-hcm
Traces: https://grafana.wecha.vn/d/...?from=...
```

**SLO violation cron** (mỗi 1 giờ):
```typescript
@Cron('0 * * * *')
async computeSloViolations() {
  // 1. Query Prometheus API: p99 per endpoint per tenant last 1h
  // 2. Compare với apm_slo_definitions
  // 3. Upsert apm_slo_violations
  // 4. Trigger alerts nếu cần
}
```

### Wave APM-5: Dashboard + Testing (Tuần 5)

**Grafana dashboards cần tạo:**
1. `ERP APM Overview` — service map, overall p99/p95, error rate
2. `SLO Dashboard` — % compliance per SLO, violation history
3. `N+1 Query Tracker` — top N+1 patterns, fix status
4. `Profiling` — Pyroscope embed (flame graph CPU per service)
5. `Trace Explorer` — deeplink từ ERP admin UI

---

## 5 Test cases bắt buộc trước go-live

### Test 1: Trace request xuyên service
```
1. POST /api/pos/transactions (NestJS) → có traceparent
2. NestJS gọi Python AI để phân loại KH
3. Python forward traceparent
4. Grafana Tempo: search by trace_id → thấy cả 2 span (NestJS + Python)
Expected: 1 trace, 2 service spans, latency breakdown rõ ràng
```

### Test 2: Slow query alert
```
1. Seed endpoint có query chậm (dùng pg_sleep(2.5) trong dev)
2. Gọi endpoint 3 lần
3. Expected: Telegram nhận alert trong < 3 phút
4. Expected: apm_slo_violations upserted với severity=critical
```

### Test 3: N+1 detection
```
1. Tạo endpoint test: GET /admin/test-n1 → loop 10 lần SELECT product by ID
2. Call endpoint
3. Expected: apm_n_plus_1_findings có record với occurrence_count >= 1
4. Expected: span event "n1_warning" xuất hiện trong Tempo trace
```

### Test 4: SLO violation pipeline
```
1. Tạo SLO: endpoint="/admin/test-slow*", target_p99=100ms
2. Gọi endpoint chậm (500ms)
3. Chờ cron 1h hoặc trigger manually
4. Expected: apm_slo_violations có record severity=critical
5. Expected: Telegram alert gửi đúng format
```

### Test 5: Profiling endpoint
```
1. Pyroscope running
2. Load test 100 req/s trong 30s
3. Grafana Pyroscope: tìm flame graph cho /admin/orders
4. Expected: thấy hàm nào ngốn CPU nhiều nhất
5. Expected: profiling data có label service.name=nestjs-erp
```

---

## Security checklist trước go-live

- [ ] PII filter trong OTEL Collector xác nhận không có email/phone trong Tempo
- [ ] `/internal/otel/collector-config` chỉ access từ internal network (nginx block từ internet)
- [ ] RBAC permission `apm:read` và `apm:write` tạo trước khi deploy
- [ ] Pyroscope không expose port ra ngoài (internal only)
- [ ] Tempo không có auth bypass (basic auth hoặc VPN only)
- [ ] n8n container không bị restart trong quá trình setup (constraint tuyệt đối)

---

## Constraint quan trọng

1. **KHÔNG động n8n container** trong toàn bộ quá trình setup APM. OTEL Collector và Tempo là container mới, không ảnh hưởng n8n.
2. **Sampling < 100%** bắt buộc cho normal traffic (10%).
3. **Multi-tenant**: mọi span phải có attribute `tenant_id`.
4. **KHÔNG log PII** trong span — xem ADR Section 8 cho danh sách đầy đủ.
5. **Safe-deploy**: KHÔNG bypass confirm khi restart pm2/NestJS sau khi thêm OTEL SDK.

---

## Cost summary

| Item | Chi phí/tháng |
|---|---|
| Wave 3 monitoring cơ sở (ADR-0007) | ~700k-1tr |
| Tempo storage (50GB, 30-day retention) | ~500k |
| Pyroscope (self-hosted, free) | 0 |
| OTEL Collector RAM overhead | ~300k |
| Prometheus retention tăng thêm | ~200k |
| **Tổng sau ADR-0041** | **~1.7-2tr/tháng** |

---

## Chờ Opus CEO duyệt

1. Confirm migration 0334-0338 không conflict
2. Assign DevOps cho Wave APM-1 (setup infra Tuần 1)
3. Assign C1 Backend cho Wave APM-2, APM-4
4. Assign C3 AI cho Wave APM-3
5. Letri ACK cost tăng ~1-1.5tr/tháng
6. Letri ACK: OTEL Collector là container MỚI — không động n8n
