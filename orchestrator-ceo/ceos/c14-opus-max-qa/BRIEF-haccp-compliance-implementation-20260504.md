# BRIEF: HACCP Compliance Dashboard — Implementation Plan
> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0013-HACCP-20260504)
> ADR: docs/adr/0013-haccp-compliance-dashboard-nmvat.md
> Status: Chờ Opus CEO + C14 QA review trước khi assign sprint

---

## Tóm tắt executive

NMVAT cần số hóa quy trình HACCP để:
1. Đáp ứng NĐ 15/2018 (lưu hồ sơ 5 năm bắt buộc)
2. Nền tảng xin cert ISO 22000 + FDA registration cho vision xuất khẩu Wave 5
3. Alert tự động khi CCP breach giảm thiểu nguy cơ lô lỗi
4. Recall trace tự động (<5 phút thay vì 2-4 giờ thủ công)

Scope: 6 bảng DB + 10 endpoints + n8n alert workflow + IoT integration layer.

---

## Effort ước tính: 4-6 tuần dev

### Breakdown theo giai đoạn

| Giai đoạn | Tuần | Nội dung | Người làm |
|---|---|---|---|
| Phase 0: Data gathering | 0.5 tuần | Letri + tư vấn HACCP xác nhận CCP values thực tế | Letri + External |
| Phase 1: Schema + Migration | 1 tuần | Migration 0120-0122, seed CCP template NMVAT | C10 + Worker |
| Phase 2: Core CRUD API | 1 tuần | Process/CCP/CL/Corrective Action endpoints | Worker Sonnet |
| Phase 3: Monitoring + Alert | 1 tuần | Monitoring log API + n8n alert workflow | Worker Sonnet + C11 |
| Phase 4: Dashboard FE | 1 tuần | Realtime dashboard + alert list UI | C9 UX + Worker |
| Phase 5: Recall + Audit Report | 1 tuần | Recall trace + PDF audit report | Worker Sonnet |
| Phase 6: IoT Integration | 0.5 tuần | ESP32 + MQTT → n8n → API pipeline | Worker + C11 N8N |
| Buffer/QA | 0.5-1 tuần | C14 QA test + fix | C14 |

**Critical path:** Phase 0 (data gathering từ Letri) PHẢI xong trước Phase 1. Không thể seed CCP template nếu không có giá trị thực từ nhà máy.

---

## Migration Numbers: 0120-0122

```
0120_haccp_base.ts         — haccp_processes + haccp_hazards + haccp_ccps
0121_haccp_limits_logs.ts  — haccp_critical_limits + haccp_monitoring_logs (partitioned)
0122_haccp_actions_certs.ts — haccp_corrective_actions (partitioned) + haccp_certifications
```

**QUAN TRỌNG:** Verify migration số với C10 trước khi merge. C10 đang ở migration 0043. Nếu có conflict do C10 đã nhảy số, Worker phải renumber. Nguyên tắc: check `git log --oneline -- apps/api/src/database/migrations/` trước khi tạo.

---

## Coordination matrix

### 1. Letri — cần confirm trước Phase 1

Letri cần cung cấp (KHÔNG được bịa):
- [ ] CCP thực tế của từng dòng SP (trà / syrup / topping / hương liệu / bột pha)
- [ ] Giá trị critical limits thực tế (nhiệt độ thanh trùng, pH syrup, Aw bột...)
- [ ] Tần suất đo CCP hiện tại (bao nhiêu lần/ngày, bao nhiêu lần/lô)
- [ ] Loại mối nguy đã từng gặp tại NMVAT
- [ ] Thông tin cert HACCP hiện tại (nếu có) — số cert, ngày hết hạn

**Cách hỏi Letri (tiếng Việt đời thường):** "Anh ơi, nhà máy mình đang kiểm tra nhiệt độ nấu bột trà lúc nào và đo bao nhiêu lần? Giới hạn nhiệt độ phải đạt là bao nhiêu độ?"

### 2. C10 Manufacturing

- [ ] Confirm bảng `production_orders` và `production_order_ingredients` đã có và stable trước Phase 5 (Recall)
- [ ] Confirm foreign key schema: `production_orders.batch_number` column name
- [ ] Không tạo migration đụng số 0120-0122 trong sprint riêng

### 3. C11 N8N

- [ ] Tạo workflow alert HACCP trong n8n hiện tại (KHÔNG restart container root-n8n-1)
- [ ] Workflow: Poll bảng `haccp_alerts` mỗi 1 phút → filter unnotified → gửi Zalo/email → mark notified
- [ ] Workflow IoT: MQTT subscribe → parse payload → POST /admin/haccp/monitoring

### 4. Tư vấn HACCP cert ngoài

Chi phí ước tính: 50-150 triệu VND
- QUATEST 3 (TP.HCM) — chứng nhận HACCP + ISO 22000
- Bureau Veritas Vietnam
- SGS Vietnam
Letri cần quyết định thuê ai trước Wave 5. Quá trình audit cert mất 6-12 tháng — nên bắt đầu ngay khi Phase 1 hoàn thành.

---

## IoT Sensor Stack — Đề xuất

### Option A: ESP32 + WiFi + MQTT (Khuyến nghị cho NMVAT giai đoạn đầu)

```
Sensor (ESP32 + DS18B20/pH probe)
    → WiFi LAN nhà máy
    → Mosquitto MQTT Broker (self-hosted, 1 container mới)
    → n8n Subscribe MQTT node
    → POST /admin/haccp/monitoring (với record_source=iot_auto)
```

**Chi phí:** ~200-500k/sensor (ESP32 ~80k + probe 100-200k)
**Pros:** Rẻ, WiFi dễ setup, n8n native MQTT support
**Cons:** WiFi unreliable nếu nhà máy có nhiều tường/máy móc lớn

### Option B: LoRaWAN (cho nhà máy lớn hoặc phòng cách ly RF)

```
Sensor (LoRa node + sensor probe)
    → LoRa Gateway (1 gateway phủ ~500m)
    → TTN (The Things Network) hoặc ChirpStack self-hosted
    → n8n HTTP webhook
    → POST /admin/haccp/monitoring
```

**Chi phí:** Gateway 2-5 triệu + sensor node 300-800k/cái
**Pros:** Penetrates walls tốt, range xa, low power
**Cons:** Setup phức tạp hơn, latency cao hơn (~30s)

### Khuyến nghị

Bắt đầu với **Option A (ESP32)** cho 2-3 sensor thí điểm (nhiệt độ nồi thanh trùng + kho lạnh). Nếu WiFi unreliable → upgrade sang Option B.

**Cần đo ngay:**
- Nhiệt độ nồi thanh trùng (CCP thanh trùng)
- Nhiệt độ kho lạnh nguyên liệu
- pH syrup (nếu có probe pH)

**n8n MQTT constraint:** Container `root-n8n-1` có sẵn MQTT node. KHÔNG restart. Tạo workflow mới trong n8n hiện tại.

---

## Test Scenarios — 5 case C14 QA phải cover

### Test Case 1: CCP Breach Detection + Auto Alert

```
Setup: CCP = Thanh trùng nhiệt, CL = [119°C, 125°C], OL = [120°C, 124°C]
Action: POST /admin/haccp/monitoring với recorded_value = 117 (dưới critical_min)
Expected:
  - cl_status = 'breach_cl'
  - alert_triggered = true
  - Draft corrective action tự động tạo với status='open'
  - n8n workflow gửi Zalo notification trong 60 giây
  - Dashboard hiển thị CCP này màu RED
Verify: GET /admin/haccp/alerts?status=active → có alert mới
```

### Test Case 2: Recall Trace — Lô lỗi đã ship cho KH

```
Setup:
  - Batch B2026-TEA-001 dùng ingredient batch NL-SUGAR-2026-03
  - Batch B2026-TEA-002 cũng dùng NL-SUGAR-2026-03
  - B2026-TEA-001 đã ship cho PLHCM (order #ORD-001)
  - B2026-TEA-002 đã ship cho PLHN (order #ORD-002)

Action: POST /admin/haccp/recall { batch_number: "B2026-TEA-001", reason: "Phát hiện kim loại nặng vượt mức" }

Expected Response:
  - affected_batches: ["B2026-TEA-001", "B2026-TEA-002"] (trace qua chung NL-SUGAR-2026-03)
  - affected_orders: [ORD-001 → PLHCM, ORD-002 → PLHN]
  - total_affected_customers: 2
Verify: Cả 2 KH xuất hiện trong recall list
```

### Test Case 3: Audit Report Generation — Đúng kỳ

```
Action: GET /admin/haccp/audit-report?period=2026-Q1&branch_id=NMVAT_UUID&format=json
Expected:
  - period.from = 2026-01-01, period.to = 2026-03-31
  - Tất cả monitoring logs trong Q1 xuất hiện (không thiếu, không lọt Q2)
  - breach_rate_percent = số lần breach / tổng số log × 100 (chính xác)
  - corrective_actions: chỉ actions trong Q1
  - certifications: list cert còn hiệu lực trong Q1
Verify: generated_at trong response, không có data ngoài kỳ
```

### Test Case 4: Multi-tenant Isolation

```
Setup: Tenant A (NMVAT) và Tenant B (fake test tenant) đều có HACCP processes
Action: Đăng nhập tenant B, GET /admin/haccp/processes
Expected: Chỉ thấy process của Tenant B, KHÔNG thấy process của Tenant A
Verify: RLS policy hoạt động đúng — SQL query phải có WHERE tenant_id = current_setting(...)
```

### Test Case 5: IoT Auto Log vs Manual Log Consistency

```
Setup: CCP nhiệt độ kho, sensor IoT ghi 15°C lúc 08:00
Action:
  - n8n POST /admin/haccp/monitoring với record_source=iot_auto, recorded_value=15
  - 5 phút sau QC nhân viên manual POST với recorded_value=15.2, recorded_at=08:05
Expected:
  - Cả 2 records tồn tại trong monitoring logs (không conflict, không overwrite)
  - Dashboard hiển thị latest = manual record (08:05)
  - Audit report count = 2 records cho CCP đó trong khoảng thời gian này
Verify: GET monitoring logs by ccp_id → 2 distinct rows với source khác nhau
```

---

## Checklist Deploy (khi Worker xong code)

- [ ] Migration chạy dry-run trên staging trước
- [ ] Backup production TRƯỚC khi apply migration (tar + pg_dump)
- [ ] Wave nhỏ: deploy schema-only → smoke test → deploy API → smoke test → deploy FE
- [ ] n8n workflow test kỹ trên staging (KHÔNG test trực tiếp production)
- [ ] Verify container root-n8n-1 KHÔNG bị restart/affect
- [ ] Test recall trace với data thật NMVAT (Letri cần confirm test data)

---

## Open Questions cho Opus CEO

1. **Migration number:** C10 đang ở migration 0043. HACCP 0120-0122 có conflict không? Worker cần Opus quyết định numbering convention cho modules mới.

2. **CCP data:** Letri cần được hỏi về CCP thực tế. Worker KHÔNG được bịa giá trị. Opus hỏi Letri theo kiểu đời thường.

3. **FDA registration:** Nếu target Wave 5 xuất Mỹ, cần FDA Food Facility Registration (online, miễn phí) nhưng cần HACCP plan document. Opus có muốn include FDA registration form template trong scope không?

4. **IoT budget:** Letri có budget cho sensor hardware không? Ước tính 5-10 sensor × 500k = 2.5-5 triệu cho giai đoạn pilot.

5. **Tư vấn cert:** Opus cần hỏi Letri đã có tư vấn HACCP chưa hay cần giới thiệu QUATEST 3?
