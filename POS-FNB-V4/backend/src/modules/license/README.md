# Module: License

## Mục đích
Admin CRUD quản lý license key. Mỗi license link với 1 customer, có thể bind nhiều sheet.

## Endpoints (tất cả cần admin-jwt)
- `POST /admin/licenses` — Tạo license mới
- `GET /admin/licenses` — Danh sách
- `GET /admin/licenses/:id` — Chi tiết + sheet bindings
- `PATCH /admin/licenses/:id` — Cập nhật (plan, expire, max_daily_calls)
- `DELETE /admin/licenses/:id` — Deactivate (soft, không xoá record)

## Entities
- `apipos_lic_keys` — License chính
- `apipos_lic_sheet_bindings` — Binding sheet_id ↔ license
- `apipos_lic_api_call_logs` — Log mọi API call

## Dependencies
- `AdminJwtGuard` từ common/guards
- `customer` module (FK customer_id)
