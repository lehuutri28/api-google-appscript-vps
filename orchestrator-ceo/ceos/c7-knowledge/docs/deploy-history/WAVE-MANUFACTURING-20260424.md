# Wave Manufacturing V3 Tea Garden — 2026-04-24

## Mục đích
Redesign toàn bộ hệ Sản Xuất theo V3 Tea Garden + tách zone nhà máy khỏi bán hàng (bảo mật công thức + giá vốn + NCC).

## Waves đã deploy

### Wave A — Migration + Foundation (commit `af044e7`)
- Migration 0042: 8 bảng mới (certificates, production_batches, bom_daily_records, production_waste_logs, haccp_checkpoints, haccp_measurements, manufacturing_shifts, maintenance_schedules)
- `suppliers.zone` column (factory/retail/both)
- 7 schema TS exported từ `schema/index.ts`
- Sidebar Sản xuất: 22 items chia 6 nhóm (Vận hành / Công thức & Định mức / Nguyên liệu & WIP / Chất lượng & HSD / Máy móc & Nhân công / Kết quả)
- 10 permissions `manufacturing.*` seeded

### Wave B.1 — 3 trang priority (commit `f3a5101`)
- HACCP checkpoints: CRUD + measurements auto-calc violation + alerts 24h
- Certificates: 4 tabs (Giấy Thử nghiệm/Công bố/Phép/Khác) + expiring warning 30 ngày
- Kho NVL bảo mật: filter `warehouseType=FACTORY_RAW` + mask NCC khi thiếu permission

### Wave B.2 — Production Orders (commit `9374c00` + `fdb1c4f`)
- List + detail panel phải với BOM định mức vs thực tế, quy trình timeline, HACCP env, truy xuất
- Wizard 4 bước:
  1. Chọn sản phẩm (search)
  2. Số lượng + BOM auto-check NVL + alert MRP
  3. Gantt 4 line × 7 ngày — chọn line/tổ/ca/thời gian, conflict check
  4. Review + phát hành: MO+QR, actions tự động, toggle thông báo, In 4 loại tài liệu

## Còn lại (Wave B.3 cho session mới)
- Dashboard SX upgrade
- 11 trang: Lịch trình / Định mức / SOP / R&D / Tồn WIP / MRP / Phiếu SX / Bảo trì CMMS / Ca-tổ / Giá thành SX

## Security zone
- MANUFACTURING_STAFF / FACTORY_MANAGER / QC_MANAGER / ADMIN → thấy menu SX
- SALES / CASHIER → KHÔNG thấy
- Supplier mask `***` khi thiếu `manufacturing.suppliers.view`

## Backup giữ 7 ngày
- `/opt/pos-system.old-pre-wave2-20260424-142622`

## Reference
- Design handoff: `wiki/UI_INFO/design_handoff_manufacturing/SIDEBAR-SANXUAT-STRUCTURE.md`
- Report phân tích Excel: `ceos/c10-manufacturing/REPORT-PRODUCTION-FULL-SPEC-20260424.md`
- CSS tokens: `apps/web/src/styles/tokens-v3-tea-garden.css`
- Primitives: `apps/web/src/components/ui/tea-garden/`
