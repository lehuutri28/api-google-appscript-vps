# Runbook: Manufacturing Waste + Consumption Norms

Module C10 — 6 màn UI Sản Xuất (18A/18B/18C + 19A/19B/19C)

## Migrations cần apply

```bash
# Apply thứ tự: 0079 trước, 0080 sau
psql $DATABASE_URL -f apps/api/src/database/migrations/0079_consumption_norms.sql
psql $DATABASE_URL -f apps/api/src/database/migrations/0080_waste_log_extend.sql
```

Rollback:
```bash
psql $DATABASE_URL -f apps/api/src/database/migrations/0080_waste_log_extend_down.sql
psql $DATABASE_URL -f apps/api/src/database/migrations/0079_consumption_norms_down.sql
```

## New API Endpoints

### Module Hao hụt (WasteModule — /manufacturing/waste)
| Method | Path | Màn |
|--------|------|-----|
| GET | /api/manufacturing/waste/dashboard | 18A KPI + trend + pareto + heatmap |
| GET | /api/manufacturing/waste/pareto | 18C Pareto + 8 logs gần nhất |
| GET | /api/manufacturing/waste/capa-suggestions | Gợi ý CAPA theo reason_code |
| GET | /api/manufacturing/waste | Danh sách (filter: dateFrom/dateTo/productId/reasonCode/teamCode) |
| POST | /api/manufacturing/waste | Tạo ghi nhận mới (18B) |
| GET | /api/manufacturing/waste/:id | Chi tiết 1 record |

### Module Định mức (ConsumptionNormsModule — /manufacturing/consumption-norms)
| Method | Path | Màn |
|--------|------|-----|
| GET | /api/manufacturing/consumption-norms | 19A: danh sách |
| GET | /api/manufacturing/consumption-norms/compare?norm_a=X&norm_b=Y | 19C: so sánh |
| GET | /api/manufacturing/consumption-norms/product/:productId/versions | Version history |
| GET | /api/manufacturing/consumption-norms/:id | 19B: chi tiết + items |
| POST | /api/manufacturing/consumption-norms | Tạo mới |
| PATCH | /api/manufacturing/consumption-norms/:id/activate | Activate version |

## New Frontend Pages

| Route | Màn | Mô tả |
|-------|-----|-------|
| /admin/manufacturing/waste | 18A | Dashboard KPI + trend + heatmap |
| /admin/manufacturing/waste/new | 18B | Form 3-step + preview realtime |
| /admin/manufacturing/waste/analysis | 18C | Pareto + 8 ghi nhận gần |
| /admin/manufacturing/consumption | 19A | Danh sách định mức (REPLACED) |
| /admin/manufacturing/consumption/[normId] | 19B | Chi tiết SP + version list |
| /admin/manufacturing/consumption/compare | 19C | Diff 2 phiên bản |

## DB Tables Created

- `consumption_norms` — định mức tiêu hao theo SP + version
- `consumption_norm_items` — NVL trong từng định mức

## DB Table Extended

- `production_waste_logs` — thêm: reason_code, shift_code, team_code, product_id, mo_id, cost_impact, photo_urls, capa_notes, capa_due_date, capa_done

## Permissions Seeded

- `manufacturing.waste.view`
- `manufacturing.waste.edit`
- `manufacturing.consumption.view`
- `manufacturing.consumption.edit`

## Deploy checklist

1. Backup DB trước
2. Apply migration 0079 → 0080
3. Deploy API (WasteModule + ConsumptionNormsModule đã register trong app.module.ts)
4. Deploy FE (6 pages + sidebar update)
5. Smoke test: GET /api/manufacturing/waste/dashboard
6. Smoke test: GET /api/manufacturing/consumption-norms
