# 📝 docs/user-feedback — Góp ý + báo lỗi từ NV

> **Đọc bởi**: Opus orchestrator + CEO ERP (đầu mỗi session) để biết NV mới báo lỗi gì → spawn worker fix.
> **Tạo bởi**: Letri / NV / chăm sóc khách (paste ảnh chụp + note đời thường)

## Cách dùng

### 1. Mỗi lỗi/feedback mới → tạo 1 folder

```
docs/user-feedback/2026-05-05-<slug-ngan-khong-dau>/
├── note.md          ← copy từ _template-mau/note.md
├── screenshot-1.png
└── screenshot-2.png
```

**Slug**: ≤ 6 từ tiếng Việt không dấu, kebab-case.
- ✅ `pos-mat-nut-thoat`
- ✅ `cashbook-loc-cn-sai`
- ✅ `dropdown-cn-thieu-option`
- ❌ `bug nv pos chiều nay rất nhanh thoát` (quá dài, có dấu, có space)

### 2. Điền `note.md` theo template

Copy từ `_template-mau/note.md` → điền 7 trường tối thiểu:
- Ai báo / Lúc nào / Ở đâu / Thiết bị / Mô tả / Mong muốn / Mức độ

### 3. Paste ảnh vào CÙNG folder

NV chụp ảnh (Cmd+Shift+4 trên Mac) → kéo thả vào folder. Tên file `screenshot-1.png`, `screenshot-2.png`...

### 4. Em (Opus orchestrator) đọc + điền phần "Em đọc + đề xuất sửa"

Section dưới của note.md em sẽ điền paste-ready cho Letri duyệt:
- Root cause nghi
- File code đụng
- Effort fix
- Worker đề xuất

## Quy ước mức độ

- 🔴 **Chặn**: NV không làm việc được → fix trong ngày
- 🟠 **Khó chịu**: làm được nhưng phiền → fix tuần này
- 🟢 **Đề xuất**: nice-to-have → backlog Wave sau

## Sau khi fix xong

Folder feedback **KHÔNG xoá** (memory rule no-delete). Trong `note.md` thêm cuối:

```
---
## ✅ Đã fix
- Branch: feat/<...>
- Commit: <hash>
- Deploy: YYYY-MM-DD HH:MM
- Verify: <NV xác nhận chạy OK>
```

## Folder ví dụ

- `_template-mau/` — template (KHÔNG xoá, KHÔNG đặt feedback thật vào đây)
- `2026-05-05-<slug>/` — feedback ngày 5/5
- ...
