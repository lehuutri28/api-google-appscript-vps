# WIREFRAME — HACCP NMVAT Compliance (Bộ Y Tế audit)

**Owner:** C14 Opus MAX QA · **Date:** 2026-05-06 · **Effort Sonnet:** ~50h
**Compliance:** NĐ 15/2018/NĐ-CP · TCVN 5603:2008 (ISO 22000) · CODEX HACCP
**Scope:** NMVAT Bà Điểm — sản xuất NL pha chế đóng gói cho 5 KH B2B (PLHCM/HN/CT/DN/Anh Việt)

---

## 1. Migration 0150-0155 (PostgreSQL)

```sql
-- 0150_haccp_plans.sql
CREATE TABLE haccp_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id),
  plan_code TEXT UNIQUE NOT NULL,         -- HACCP-2026-001
  product_name TEXT NOT NULL,             -- snapshot
  hazard_analysis JSONB NOT NULL,         -- [{type:bio|chem|phys, hazard, severity, likelihood, control}]
  flow_diagram_url TEXT,                  -- sơ đồ quy trình SX
  team_leader_id UUID REFERENCES users(id),
  team_members JSONB,                     -- [{user_id, role}]
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft',   -- draft|active|revised|archived
  version INT NOT NULL DEFAULT 1,
  effective_from DATE,
  review_due DATE,                        -- review định kỳ 12 tháng
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_haccp_plans_product ON haccp_plans(product_id) WHERE status='active';

-- 0151_ccp_definitions.sql
CREATE TABLE ccp_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  haccp_plan_id UUID NOT NULL REFERENCES haccp_plans(id) ON DELETE CASCADE,
  ccp_code TEXT NOT NULL,                 -- CCP-1, CCP-2
  step_name TEXT NOT NULL,                -- "Tiệt trùng 121°C"
  hazard_controlled TEXT NOT NULL,
  parameter_type TEXT NOT NULL,           -- temperature|ph|time|pressure|moisture|aw
  critical_limit_min NUMERIC(10,3),
  critical_limit_max NUMERIC(10,3),
  unit TEXT NOT NULL,                     -- °C, pH, sec, bar
  monitoring_frequency TEXT NOT NULL,     -- continuous|every_batch|hourly|daily
  monitoring_method TEXT NOT NULL,        -- iot_sensor|manual_probe|lab_test
  sensor_id TEXT,                         -- DS18B20 device_id, NULL nếu manual
  responsible_role TEXT NOT NULL,
  corrective_procedure TEXT NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE UNIQUE INDEX uq_ccp_plan_code ON ccp_definitions(haccp_plan_id, ccp_code);

-- 0152_ccp_monitoring_logs.sql (HOT TABLE — partition theo tháng)
CREATE TABLE ccp_monitoring_logs (
  id UUID DEFAULT gen_random_uuid(),
  ccp_definition_id UUID NOT NULL REFERENCES ccp_definitions(id),
  batch_id UUID REFERENCES manufacturing_batches(id),
  measured_at TIMESTAMPTZ NOT NULL,
  measured_value NUMERIC(10,3) NOT NULL,
  unit TEXT NOT NULL,
  source TEXT NOT NULL,                   -- iot|manual
  sensor_id TEXT,
  measured_by UUID REFERENCES users(id),
  is_within_limit BOOLEAN NOT NULL,       -- computed
  deviation_id UUID,                      -- FK if vượt limit
  raw_payload JSONB,                      -- full sensor payload (debug)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (id, measured_at)
) PARTITION BY RANGE (measured_at);
CREATE INDEX idx_monitoring_ccp_time ON ccp_monitoring_logs(ccp_definition_id, measured_at DESC);
CREATE INDEX idx_monitoring_deviation ON ccp_monitoring_logs(deviation_id) WHERE deviation_id IS NOT NULL;

-- 0153_deviation_records.sql
CREATE TABLE deviation_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ccp_definition_id UUID NOT NULL REFERENCES ccp_definitions(id),
  monitoring_log_id UUID,
  batch_id UUID REFERENCES manufacturing_batches(id),
  detected_at TIMESTAMPTZ NOT NULL,
  measured_value NUMERIC(10,3) NOT NULL,
  limit_breached TEXT NOT NULL,           -- 'min' | 'max'
  severity TEXT NOT NULL,                 -- critical|major|minor
  affected_quantity NUMERIC(12,3),
  affected_unit TEXT,
  product_disposition TEXT,               -- hold|rework|destroy|release_with_concession
  notified_to JSONB,                      -- [{user, channel, at}]
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users(id),
  root_cause TEXT,
  status TEXT NOT NULL DEFAULT 'open',    -- open|investigating|resolved|closed
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 0154_corrective_actions.sql
CREATE TABLE corrective_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deviation_id UUID NOT NULL REFERENCES deviation_records(id),
  action_type TEXT NOT NULL,              -- immediate|preventive|capa
  description TEXT NOT NULL,
  performed_by UUID REFERENCES users(id),
  performed_at TIMESTAMPTZ,
  evidence_urls JSONB,                    -- ảnh, video, biên bản
  effectiveness_check TEXT,
  verified_by UUID REFERENCES users(id),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 0155_verification_records.sql
CREATE TABLE verification_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  haccp_plan_id UUID NOT NULL REFERENCES haccp_plans(id),
  ccp_definition_id UUID REFERENCES ccp_definitions(id),
  verification_type TEXT NOT NULL,        -- calibration|lab_test|internal_audit|external_audit|review
  scheduled_date DATE NOT NULL,
  performed_date DATE,
  performed_by UUID REFERENCES users(id),
  vendor_name TEXT,                       -- lab kiểm nghiệm bên ngoài
  result TEXT,                            -- pass|fail|conditional
  certificate_url TEXT,
  next_due_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_verif_due ON verification_records(next_due_date) WHERE result='pass';
```

**Partition strategy `ccp_monitoring_logs`:** monthly (sensor 1 record/30s × 5 CCP × 30 ngày ≈ 432k rows/tháng). Auto-create partition next-month qua pg_cron.

---

## 2. Backend Module — 18 endpoints

```
GET    /api/haccp/plans                       list (filter product_id, status)
POST   /api/haccp/plans                       create draft
GET    /api/haccp/plans/:id                   detail + ccps + last verification
PATCH  /api/haccp/plans/:id                   update draft
POST   /api/haccp/plans/:id/approve           draft → active (lock version)
POST   /api/haccp/plans/:id/revise            active → revised, bump version

GET    /api/haccp/ccps                        list per plan
POST   /api/haccp/ccps                        create CCP
PATCH  /api/haccp/ccps/:id                    update limits/sensor

POST   /api/haccp/monitoring/manual           NV nhập thủ công {ccp_id, value, batch_id}
POST   /api/haccp/monitoring/iot              IoT gateway POST batch readings (HMAC)
GET    /api/haccp/monitoring                  query (ccp_id, from, to) — chart
GET    /api/haccp/monitoring/realtime         WebSocket subscribe stream

GET    /api/haccp/deviations                  list (status, severity)
POST   /api/haccp/deviations/:id/resolve      đính kèm corrective_action

GET    /api/haccp/verifications               list (due/overdue)
POST   /api/haccp/verifications                schedule + record result

POST   /api/haccp/audit-report/export         {plan_id, from, to} → PDF Bộ Y Tế
```

**IoT integration layer:**
- Gateway: ESP32 + DS18B20 (probe rẻ, ±0.5°C) HOẶC LoRaWAN Dragino LHT65 (range xa, pin 5 năm)
- Protocol: MQTT topic `nmvat/haccp/{ccp_code}/reading` → broker EMQX → consumer NestJS
- Auth: device cert + HMAC-SHA256 mỗi payload (chống spoofing)
- Buffering: gateway có SD card local 7 ngày (offline resilience)
- WebSocket relay `/ws/haccp/monitoring` → UI dashboard realtime
- Alert chain: vượt limit → INSERT deviation → emit Telegram bot `@nmvat_haccp_alert` + SMS QA Lead + email Letri

---

## 3. UI Wireframes ASCII

### 3.1 `/admin/manufacturing/haccp/plans`
```
┌──────────────────────────────────────────────────────────────────────────┐
│ HACCP Plans                                    [+ Tạo Plan mới]  [Lọc▾] │
├──────────────────────────────────────────────────────────────────────────┤
│ Search: [______________]  SP:[Tất cả▾]  Trạng thái:[Active▾]            │
├────┬─────────────────────────┬──────────┬─────────┬──────────┬──────────┤
│Mã  │ Sản phẩm                │ Phiên bản│ Hiệu lực│ Review   │ Hành động│
├────┼─────────────────────────┼──────────┼─────────┼──────────┼──────────┤
│H001│ Atiso Đỏ Nghiền 1L      │ v3 ●ACT  │01/03/26 │05/03/27  │[Xem][Sửa]│
│H002│ Trà Sữa Olong Bột       │ v1 ●ACT  │15/02/26 │14/02/27⚠ │[Xem]     │
│H003│ Hương Vani Cô Đặc       │ v2 ◐DRAFT│  -      │  -       │[Duyệt]   │
└────┴─────────────────────────┴──────────┴─────────┴──────────┴──────────┘
                            [<<  1 / 4  >>]
Tooltip ⚠: review quá hạn 30 ngày → buộc revise trước khi xuất hàng
```

### 3.2 `/admin/manufacturing/haccp/ccp-definitions`
```
┌──────────────────────────────────────────────────────────────────────────┐
│ CCP Definitions — Plan H001 Atiso Đỏ Nghiền 1L     [+ Thêm CCP]         │
├──────────────────────────────────────────────────────────────────────────┤
│ Sơ đồ quy trình: [📎 flow-H001-v3.pdf]  Team: NV.QA1, NV.SX2, Letri    │
├────┬──────────────────┬──────────┬────────────┬──────────┬──────────────┤
│Mã  │ Bước SX          │ Tham số  │ Giới hạn   │ Tần suất │ Sensor       │
├────┼──────────────────┼──────────┼────────────┼──────────┼──────────────┤
│CCP1│ Tiệt trùng       │ Nhiệt độ │ 118-125°C  │ Liên tục │ DS18B20-A01  │
│CCP2│ Làm nguội nhanh  │ Nhiệt độ │ ≤4°C/30min │ Liên tục │ DS18B20-A02  │
│CCP3│ Điều chỉnh pH    │ pH       │ 3.8-4.2    │ Mỗi mẻ   │ Manual probe │
│CCP4│ Đóng gói kín     │ Áp suất  │ ≥0.8 bar   │ Mỗi mẻ   │ Manual gauge │
│CCP5│ Bảo quản kho TP  │ Nhiệt độ │ 2-8°C      │ Mỗi giờ  │ LoRa-LHT65-01│
└────┴──────────────────┴──────────┴────────────┴──────────┴──────────────┘
```

### 3.3 `/admin/manufacturing/haccp/monitoring`
```
┌──────────────────────────────────────────────────────────────────────────┐
│ Monitoring Realtime         🟢 5/5 sensor online    [🔔 0 cảnh báo]    │
├──────────────────────────────────────────────────────────────────────────┤
│ CCP1 Tiệt trùng     │ CCP2 Làm nguội    │ CCP5 Kho TP                  │
│ ┌──────────────┐    │ ┌──────────────┐  │ ┌──────────────┐             │
│ │ 121.4 °C  ✅ │    │ │  3.6 °C  ✅  │  │ │  5.2 °C  ✅  │             │
│ │ ▁▂▃▅▇█▇▅▃▂▁│    │ │ ▇▅▃▂▁▁▁▁▁▁▁│  │ │ ▃▃▃▃▃▃▃▃▃▃▃│             │
│ │ 60 phút qua  │    │ │ 60 phút qua  │  │ │ 24 giờ qua   │             │
│ └──────────────┘    │ └──────────────┘  │ └──────────────┘             │
├──────────────────────────────────────────────────────────────────────────┤
│ Manual entry: [CCP3 pH▾] [Mẻ:BATCH-260506-007▾] [Giá trị:____] [Lưu]   │
├──────────────────────────────────────────────────────────────────────────┤
│ Log gần nhất (50 dòng)                                                   │
│ 14:32:01  CCP1  121.4°C  ✅  IoT    BATCH-007                           │
│ 14:31:31  CCP1  121.6°C  ✅  IoT    BATCH-007                           │
│ 14:30:00  CCP3  4.05 pH  ✅  Manual NV.QA1  BATCH-007                   │
└──────────────────────────────────────────────────────────────────────────┘
```

### 3.4 `/admin/manufacturing/haccp/deviations`
```
┌──────────────────────────────────────────────────────────────────────────┐
│ Sự cố HACCP        [🔴 Critical:0]  [🟡 Major:1]  [🟢 Minor:3]         │
├──────────────────────────────────────────────────────────────────────────┤
│ID    │CCP │Phát hiện      │Đo được │Giới hạn │Mẻ        │Xử lý         │
├──────┼────┼───────────────┼────────┼─────────┼──────────┼──────────────┤
│DEV-12│CCP1│03/05 09:14   🟡│ 117°C  │118-125  │BATCH-005 │HOLD ⏳       │
│DEV-11│CCP5│01/05 22:30   🟢│ 8.4°C  │2-8      │KHO-TP-A  │RESOLVED ✅   │
└──────┴────┴───────────────┴────────┴─────────┴──────────┴──────────────┘
─── Chi tiết DEV-12 ──────────────────────────────────────────────────────
  Trạng thái: ⏳ Investigating
  Disposition: HOLD 240 chai (chờ test lab)
  Notify: ✉ QA Lead, 📱 Letri (Telegram), ☎ NV.SX trưởng ca
  ┌─ Corrective Actions ─┐  [+ Thêm hành động]
  │ #1 Tăng setpoint nồi tiệt trùng +3°C — NV.SX2 — 09:25 ✅            │
  │ #2 Gửi mẫu lab Eurofins kiểm Coliform — pending kết quả 7 ngày      │
  └──────────────────────┘
  Root cause: [______________________________]  [Resolve & Close]
```

### 3.5 `/admin/manufacturing/haccp/verification`
```
┌──────────────────────────────────────────────────────────────────────────┐
│ Verification Records                              [+ Lên lịch verify]   │
├──────────────────────────────────────────────────────────────────────────┤
│ Loại │ Đối tượng        │ Hạn       │ Đã làm   │ Kết quả  │ Vendor      │
├──────┼──────────────────┼───────────┼──────────┼──────────┼─────────────┤
│CALIB │DS18B20-A01       │15/05/26   │  -       │  -       │ Hiệu chuẩn 1│
│LAB   │BATCH-005 Coliform│08/05/26 ⚠ │  -       │ pending  │ Eurofins    │
│AUDIT │Internal Q2/2026  │30/06/26   │  -       │  -       │ QA team     │
│REVIEW│Plan H001         │05/03/27   │  -       │  -       │ HACCP team  │
│LAB   │Aw activity check │01/05/26   │01/05/26  │ ✅ pass  │ QUATEST 3   │
└──────┴──────────────────┴───────────┴──────────┴──────────┴─────────────┘
⚠ overdue 1   📅 due 7 ngày: 2
```

### 3.6 `/admin/manufacturing/haccp/audit-report`
```
┌──────────────────────────────────────────────────────────────────────────┐
│ Xuất báo cáo Bộ Y Tế                                                    │
├──────────────────────────────────────────────────────────────────────────┤
│ HACCP Plan:    [H001 Atiso Đỏ Nghiền 1L ▾]                              │
│ Khoảng thời gian: [01/04/2026] → [30/04/2026]                            │
│ Bao gồm:                                                                  │
│   ☑ Hazard analysis + flow diagram                                       │
│   ☑ Bảng CCP + critical limits                                           │
│   ☑ Monitoring log (tóm tắt min/max/avg + biểu đồ)                       │
│   ☑ Deviations + corrective actions                                       │
│   ☑ Verification records + lab certificates                              │
│   ☑ Chữ ký số HACCP Team Leader + Giám đốc CL                           │
│                                                                           │
│ Định dạng: ⦿ PDF (chuẩn Bộ Y Tế)   ○ Excel   ○ Cả hai                    │
│                                          [Hủy]  [📄 Xuất báo cáo]       │
└──────────────────────────────────────────────────────────────────────────┘
Output: HACCP-AUDIT-H001-202604-{timestamp}.pdf  + bundle ZIP evidence
```

---

## 4. IoT Skeleton

```ts
// haccp-iot.gateway.ts (NestJS WebSocket + MQTT bridge)
@WebSocketGateway({ namespace: '/ws/haccp/monitoring' })
export class HaccpIoTGateway {
  @SubscribeMessage('subscribe')
  onSub(client, ccpIds: string[]) { client.join(ccpIds.map(id=>`ccp:${id}`)); }

  // MQTT consumer
  @MessagePattern('nmvat/haccp/+/reading')
  async onReading(@Payload() raw: SensorPayload, @Ctx() ctx) {
    if (!verifyHmac(raw, raw.sig)) throw new UnauthorizedException();
    const ccp = await this.ccpRepo.findBySensorId(raw.sensor_id);
    const inLimit = raw.value >= ccp.min && raw.value <= ccp.max;
    const log = await this.logRepo.insert({ ...raw, is_within_limit: inLimit });
    this.server.to(`ccp:${ccp.id}`).emit('reading', log);
    if (!inLimit) await this.deviationSvc.create(ccp, log);    // → Telegram alert
  }
}
```

---

## 5. Edge cases

| Tình huống | Phát hiện | Xử lý |
|---|---|---|
| Sensor offline > 5 phút | Heartbeat timeout job | Cảnh báo HEARTBEAT_LOST + bật manual mode bắt buộc + lưu gap log |
| Spike data (Δ > 50°C trong 10s) | Rule realtime | Drop 1 sample + tag `suspect`, không tạo deviation, alert technician |
| Power failure NMVAT | Last-seen timestamp gap | Khi reconnect: gateway flush SD buffer (timestamp gốc), tag `late_arrival`, không retro-trigger Telegram |
| Clock drift sensor | NTP sync mỗi 6h | Reject reading nếu drift > 30s |
| Sensor calibration expired | verification_records.next_due_date | Block mọi reading từ sensor đó cho đến khi calibrated |
| Đa CCP cùng vượt limit | Group dedupe 60s | 1 deviation parent + N child references |

---

## 6. 5 câu Letri quyết

1. **Brand sensor:** DS18B20 + ESP32 (rẻ, ~150k/probe, cần WiFi NMVAT) **HAY** Dragino LHT65 LoRaWAN (đắt ~1.5tr/cái, gateway ~3tr, range 2km, pin 5 năm, không phụ thuộc WiFi xưởng)?
2. **App monitor:** Dùng UI ERP `/admin/manufacturing/haccp/monitoring` trên máy tính QA **HAY** thêm app mobile riêng (PWA) cho NV ca đêm scan QR mẻ + nhập manual?
3. **Frequency CCP check:** CCP nhiệt độ tiệt trùng — IoT 30s/lần (lưu 432k row/tháng) **HAY** 60s/lần (216k row, đủ Bộ Y Tế chấp nhận)?
4. **Audit form template:** Bám form mẫu Cục ATTP 2024 (PDF chính thức) **HAY** template tự thiết kế đẹp hơn rồi đính kèm form gốc làm phụ lục?
5. **Vendor lab kiểm nghiệm:** Eurofins (đắt, ISO 17025 quốc tế, KH B2B yên tâm) **HAY** QUATEST 3 (rẻ 40%, nhà nước VN, đủ cho hồ sơ Bộ Y Tế)?

---

## 7. Effort estimate (Sonnet)

| Phần | Giờ |
|---|---|
| Migrations 0150-0155 + partition automation | 4 |
| BE 18 endpoints + DTO + Zod + service + RBAC | 16 |
| IoT MQTT consumer + WebSocket gateway + HMAC | 8 |
| Telegram/SMS/email alert chain + dedupe | 4 |
| 6 UI page React + chart realtime (recharts) | 12 |
| PDF audit report generator (puppeteer + template Bộ Y Tế) | 4 |
| Edge case handlers + cron heartbeat + calibration lock | 2 |
| **Tổng** | **50h** |

## 8. Task decomposition (giao Sonnet)

- [ ] Sonnet: migrations 0150-0155 + seed sample H001
- [ ] Sonnet: `haccp.module.ts` (plans + ccps + monitoring + deviations + verifications + audit-report)
- [ ] Sonnet: `haccp-iot.gateway.ts` MQTT + WebSocket + HMAC verify
- [ ] Sonnet: alert service (Telegram bot + email + dedupe 60s)
- [ ] Sonnet: 6 React page theo wireframe + Be Vietnam Pro + matcha green Crystal Glass
- [ ] Sonnet: PDF generator puppeteer (template form Cục ATTP)
- [ ] Haiku: DTO + entity + Zod schema sinh từ migration
- [ ] Haiku: seed 5 CCP định nghĩa cho H001
- [ ] Sonnet: cron `haccp-heartbeat.cron.ts` + `haccp-calibration-lock.cron.ts`
- [ ] Sonnet: integration test (sensor mock → log → deviation → telegram mock)

## 9. Risk

- **R1** Sensor lỗi không phát hiện kịp → mẻ SX ra thị trường vi phạm. **Mitigation:** heartbeat 5min + manual fallback bắt buộc.
- **R2** DB log table lớn nhanh → query chậm. **Mitigation:** monthly partition + materialized view daily summary.
- **R3** Telegram API down → alert mất. **Mitigation:** fallback chain Telegram → SMS Viettel → email + lưu queue retry.
- **R4** PDF audit không đúng form Bộ Y Tế → bị bác. **Mitigation:** Letri quyết template (câu 4) + 1 lần submit thử trước go-live.

## 10. Cần CEO duyệt

5 câu mục 6 + budget IoT (~10-30tr tuỳ option 1) + chọn vendor lab (câu 5).
