# apps-script-production/ — Placeholder

Thư mục này chứa bản obfuscated của `apps-script-readable/`.

## Trạng thái

Chưa build. Sẽ thực hiện ở Sprint 6.

## Kế hoạch obfuscation

1. Dùng `javascript-obfuscator` hoặc `terser` để minify + obfuscate `.gs` files
2. Encode thêm string literals nhạy cảm
3. Rename variables thành `_0x1a2b`, `_0xc3d4`...
4. Remove tất cả comments tiếng Việt
5. Split logic thành nhiều function dummy để khó trace

## Script obfuscate (Sprint 6)

```bash
# Sẽ viết script tự động:
# node scripts/obfuscate.js \
#   --input apps-script-readable/ \
#   --output apps-script-production/
```

## Lưu ý

- Bản readable KHÔNG deploy cho khách
- Bản production deploy qua n8n sau khi khách thanh toán
- Mỗi release tạo tag git: `production-v4.x.x`
