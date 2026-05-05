# BRIEF: CMMS Equipment Maintenance Module Implementation

> Prepared by: Worker Sonnet 4.6 — 2026-05-04
> ADR reference: ADR-0019 (`docs/adr/0019-cmms-equipment-maintenance.md`)
> For: C10 Manufacturing + C9 UX/UI + C5 People + C14 QA + Letri ACK

---

## Tóm tắt

**Module CMMS** quản lý toàn bộ vòng đời thiết bị pha chế: tài sản nội bộ NMVAT (máy SX) + máy đã bán cho KH alumni Passion Link (50→1.000 quán). Revenue mới từ maintenance contract recurring 50-200tr/tháng tiềm năng.

**10 bảng | 15 endpoints | 5-7 tuần effort | Migration 0149-0158**

---

## Effort Breakdown

| Phase | Tuần | Nội dung | Owner |
|-------|------|----------|-------|
| Phase 1: Foundation | T1-T2 | 10 migrations + schema + seed data asset categories | C10 BE |
| Phase 2: Core API | T2-T3 | 15 endpoints (asset CRUD + WO + SR) + RBAC | C10 BE |
| Phase 3: Customer API | T3-T4 | Customer-facing endpoints + RLS + n8n notification | C10 BE + C11 N8N |
| Phase 4: UX/UI | T4-T5 | Admin dashboard + customer mobile flow | C9 UX |
| Phase 5: Contract + Cron | T5-T6 | Maintenance contract + auto-renew cron + billing | C10 BE + C4 Finance |
| Phase 6: QA + UAT | T6-T7 | 8 test case + UAT với Letri + KH test | C14 QA + Letri |

---

## Migration Plan (10 migrations, range 0149-0158)

> Opus CEO XÁC NHẬN range 0149-0158 trước khi C10 bắt đầu code

| Migration | Bảng | Notes |
|-----------|------|-------|
| 0149 | `cmms_asset_categories` | Seed 7 categories ESP/BUBBLE_TEA/BLENDER/SEALER/DRYER/PACKAGING/JUICER |
| 0150 | `cmms_assets` | FK → customers (nullable) + branches |
| 0151 | `cmms_maintenance_schedules` | FK → assets + employees (technician default) |
| 0152 | `cmms_service_requests` | FK → customers + assets + users |
| 0153 | `cmms_work_orders` | FK → SR + schedules + assets + employees |
| 0154 | `cmms_spare_parts` | Standalone — no FK to other tables yet |
| 0155 | `cmms_part_compatibility` | FK → parts + categories/assets (at least one required) |
| 0156 | `cmms_warranty_claims` | FK → work_orders + assets |
| 0157 | `cmms_maintenance_contracts` | UUID[] array + GIN index, FK → customers |
| 0158 | `cmms_downtime_logs` | FK → assets + work_orders + users |

**Thứ tự apply bắt buộc**: 0149 → 0150 → 0151 → 0152 → 0153 → 0154 → 0155 → 0156 → 0157 → 0158 (theo FK dependency).

---

## Coordinate với CEO khác

### C10 Manufacturing
- **Xác nhận FK**: `cmms_assets.asset_id` có link với `manufacturing_orders` không? Máy SX (Nhóm A) có khi nào gắn vào production order?
- **Downtime → MRP**: Khi asset nội bộ downtime, MRP plans có cần adjust không?
- **BE Owner**: C10 implement toàn bộ backend CMMS (domain `manufacturing/cmms`)

### C9 UX/UI
- **Customer mobile flow** (quan trọng nhất): Submit service request → Upload ảnh → Track status → Rating sau hoàn thành
- **Admin dashboard**: Uptime % + open SRs + overdue SLA + spare parts alerts
- **Design constraint**: Wecha Crystal Glass UI (matcha #4CAF50 + nâu #8B5E3C) — xem `feedback_ui_wecha_crystal_glass.md`
- **Technician view**: Work order list + checklist mobile-friendly khi đang ở quán KH

### C5 People
- **Role mới**: `TECHNICIAN` — xem work orders assigned, close WO, xem asset history. KHÔNG thấy cost.
- **Scheduling**: Kỹ thuật viên có calendar? Conflict khi assign 2 WO cùng giờ?
- **KPI**: Rating kỹ thuật viên (trung bình, số WO hoàn thành, thời gian response vs SLA)
- **C5 trả lời**: Hiện có bao nhiêu kỹ thuật viên? Employee ID của họ trong ERP?

### C4 Finance
- **Invoice**: Khi warranty_claim.claim_type = 'paid', tạo invoice draft → Kế toán review → send KH
- **Contract billing**: Mỗi tháng/quý auto-tạo invoice từ maintenance_contracts → confirm với C4 workflow
- **Revenue recognition**: maintenance_contract monthly_fee ghi nhận theo tháng (deferred revenue)

### C14 QA (8 test case bắt buộc)

| # | Scenario | Expected |
|---|----------|----------|
| TC1 | Warranty: KH submit SR trong thời hạn BH → WO complete → warranty_claim auto = 'warranty', charged = 0 | PASS |
| TC2 | Paid service: KH submit SR hết BH → WO complete → warranty_claim = 'paid', charged = total_cost | PASS |
| TC3 | Contract covered: KH có contract Pro → SR → WO → claim = 'contract_covered', charged = 0 | PASS |
| TC4 | Auto-reorder: spare part tồn < min_stock → GET low-stock → POST reorder → last_reorder_at update | PASS |
| TC5 | Contract auto-renew: contract end_date đến, auto_renew=true → cron tạo contract mới, status='renewed' | PASS |
| TC6 | RLS: KH A KHÔNG thấy assets của KH B | PASS (403) |
| TC7 | Cost hidden: CUSTOMER_B2B call GET /customer/cmms/assets/:id/service-history → response KHÔNG chứa cost/parts_cost/labor_cost | PASS |
| TC8 | SLA alert: SR severity=critical, sla_hours=4 → sau 5 giờ chưa assign → cron/n8n alert admin | PASS |
| TC9 | Rating: KH rate sau complete → rating=5, rated_at set. KH rate lại → 400 error | PASS |
| TC10 | Dashboard: GET /admin/cmms/dashboard → uptime_pct = (total_hours - downtime) / total_hours, range [0,1] | PASS |

---

## Data Bootstrap từ Letri

**Letri cần cung cấp trước Phase 1:**

1. **Danh sách máy nội bộ NMVAT** (Nhóm A): tên máy, model, serial nếu có, ngày mua, location hiện tại (line SX nào)
2. **Danh sách máy đã bán cho KH** (Nhóm B): serial (nếu có), tên KH, ngày bán, model, còn warranty không
3. **Danh sách kỹ thuật viên**: tên + employee_id trong ERP + SDT liên hệ
4. **Spare parts list hiện có**: part_no / tên / tồn hiện tại / min stock / nhà cung cấp

---

## Security & RBAC Matrix

| Endpoint | ADMIN | TECHNICIAN | CUSTOMER_B2B |
|----------|-------|-----------|--------------|
| GET /admin/cmms/assets | Full | Own WO assets | — |
| POST /admin/cmms/assets | Yes | — | — |
| GET /admin/cmms/assets/:id/history | Yes | Yes (own WOs) | — |
| POST /admin/cmms/assets/:id/transfer | Yes | — | — |
| GET /customer/cmms/assets | — | — | Own assets only |
| POST /customer/cmms/service-requests | — | — | Own assets only |
| POST /admin/cmms/work-orders/:id/assign | Yes | — | — |
| POST /admin/cmms/work-orders/:id/complete | Yes | Own WO only | — |
| GET /admin/cmms/dashboard | Yes | — | — |
| GET /admin/cmms/spare-parts/low-stock | Yes | — | — |
| POST /admin/cmms/contracts | Yes | — | — |

**Cost fields hidden từ CUSTOMER_B2B:**
- `work_orders.parts_cost`, `work_orders.labor_cost`, `work_orders.total_cost`
- `spare_parts.unit_cost`, `spare_parts.last_purchase_price`
- `warranty_claims.parts_cost`, `warranty_claims.labor_cost` (chỉ `charged_amount`)

---

## Architecture Notes

### Warranty Check Logic
```
function determineClaimType(asset, serviceDate):
  # Check contract first (override warranty)
  activeContract = findActiveContract(asset.id, serviceDate)
  if activeContract:
    return 'contract_covered'

  # Check warranty
  if asset.sold_to_customer_id IS NULL:
    return 'paid'  # Internal asset — no warranty claim
  if serviceDate <= asset.warranty_expires_at:
    return 'warranty'
  return 'paid'
```

### Parts Stock Deduction
- Khi WO close: loop `parts_used` JSONB → deduct `cmms_spare_parts.current_stock`
- Nếu stock < 0 sau deduct: throw error hoặc allow với warning (config per tenant)
- Sau deduct: re-check low-stock → trigger notification nếu cần

### next_due_at Calculation (Preventive Maintenance)
```
if frequency_type == 'time_based':
  next_due_at = last_done_at + frequency_days * interval '1 day'
elif frequency_type == 'hours_based':
  # Cần asset.running_hours field — defer: không có sensor hiện tại
  # Phase 1: dùng time_based, Phase 2: thêm manual hours input khi close WO
```

### N8N Integration Points
- SR created → webhook n8n → notify kỹ thuật viên qua Zalo/notification
- SLA overdue → cron n8n every hour → query SR overdue → alert admin
- Contract auto-renew → cron n8n 0 8 * * * → query contracts expiring in 30 days → notify sales
- Spare parts low-stock → trigger khi deduct stock → webhook n8n → notify procurement

---

## Open Questions (cần Opus CEO quyết)

1. **Migration range**: Confirm 0149-0158 OK? ADR-0017 dùng 0132-0139. Gap 0140-0148 là gì?
2. **Spare parts vs Product catalog**: spare_parts có cần link với products table (is_for_purchase) không? Hay separate hoàn toàn?
3. **KH B2B mobile**: dùng React Native app từ ADR-0011 hay web-responsive?
4. **asset.running_hours**: có plan đặt sensor IoT (ESP32) như ADR-0013 HACCP không? Hay manual input?
5. **Invoice workflow**: `cmms_warranty_claims` tạo invoice_id — cần confirm với C4 Finance invoice table FK

---

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Letri không có danh sách asset hiện có | High | High | Phase 1 chỉ build schema, seed data sau |
| Contract auto-renew charge sai | Medium | High | Mọi invoice tạo ở trạng thái 'draft', cần manual approve |
| Technician scheduling conflict | Medium | Medium | Hiển thị warning khi assign, không hard-block |
| n8n KHÔNG được restart (memory constraint) | High | Low | Dùng webhook outbound từ NestJS, KHÔNG trigger từ n8n |
| UUIDs array trong cmms_maintenance_contracts | Low | Medium | GIN index đã có; test với 1.000 contracts before prod |

---

## Định nghĩa Done

- [ ] 10 migrations apply thành công lên staging DB
- [ ] 15 endpoints return đúng theo spec (Postman collection)
- [ ] 10 test case TC1-TC10 của C14 QA: PASS
- [ ] RLS verified: KH A không thấy data KH B
- [ ] Cost fields ẩn khỏi CUSTOMER_B2B response
- [ ] Letri demo được: submit SR từ "màn hình KH" + track status + rating
- [ ] Auto-renew contract: manual trigger test trước khi enable cron

---

*Model: Worker Sonnet 4.6 (claude-sonnet-4-6)*
