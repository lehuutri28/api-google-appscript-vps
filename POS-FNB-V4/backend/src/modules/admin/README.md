# Module: Admin

## Mục đích
Admin dashboard authentication. Quản lý admin users + sessions.

## Endpoints
- `POST /admin/login` — Login, trả về admin JWT (8h)
- `GET /admin/me` — Lấy thông tin admin hiện tại (cần admin-jwt)

## Entities
- `apipos_admin_users` — Admin users (3 roles: super_admin, sales, support)
- `apipos_admin_sessions` — Session log (for audit + revoke)

## Bảo mật
- Dùng ADMIN_JWT_SECRET RIÊNG với JWT_SECRET của license
- bcrypt cost 12 cho password
- password_hash có select:false — không leak qua API
