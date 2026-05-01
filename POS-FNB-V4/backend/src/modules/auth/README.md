# Module: Auth

## Mục đích
Xác thực license cho Google Apps Script. Bind sheet_id với license_key, cấp JWT token.

## Endpoints
- `POST /v1/auth/activate` — Kích hoạt license, bind sheet_id, trả về JWT 7 ngày (@Public)

## Flow
1. Apps Script gọi `/auth/activate` với `licenseKey` + `sheetId`
2. Server verify license còn active + chưa hết hạn
3. Bind sheet_id vào `apipos_lic_sheet_bindings`
4. Trả về JWT — Apps Script lưu vào PropertiesService
5. Mọi request tiếp theo gửi `Authorization: Bearer <token>`

## Dependencies
- `license` module (ApiposLicKeys, ApiposLicSheetBindings)
- `@nestjs/jwt`, `passport-jwt`

## Bảo mật
- JWT secret đọc từ env `JWT_SECRET` — KHÔNG hardcode
- Sheet_id không thể bind 2 license khác nhau
- Token expire 7 ngày, Apps Script phải re-activate định kỳ
