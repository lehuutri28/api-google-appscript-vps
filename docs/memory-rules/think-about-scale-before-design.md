# Memory rule: NGHĨ về scale TRƯỚC KHI design folder/file

> Severity: **HIGH** | Apply: trước mọi đề xuất cấu trúc folder/file

## Rule

TRƯỚC KHI đề xuất folder/file structure mới, BẮT BUỘC tự hỏi 3 câu:

1. **"1 năm sau bao nhiêu file?"** — >20 → cần subfolder
2. **"Worker đọc tốn bao nhiêu token?"** — Index >30 dòng = phí
3. **"Gấp 10 lần còn dùng được?"** — Không → redesign NGAY, cấm "sau tính"

## Anti-pattern (CẤM)

- ❌ "1 folder cho đơn giản, sau tính" — sau tính = không bao giờ tính
- ❌ README index >30 dòng
- ❌ Naming random (`untitled.md`, `new.md`, `note.md`) — grep không ra

## Pattern đúng

- ✅ Subfolder theo dimension chính (domain / date / team)
- ✅ Date prefix YYYY-MM-DD trong file name
- ✅ README root chỉ link subfolder (≤30 dòng)
- ✅ Pattern collection (>5 file cùng domain) → `_PATTERNS-<domain>.md`

## Ví dụ áp dụng

### ❌ SAI — phẳng
```
docs/lessons-learned/
├── 2026-04-26-bug-1.md
├── 2026-04-26-bug-2.md
├── ... 100 files
└── README.md (100+ dòng index)  ← worker load = phí token
```

### ✅ ĐÚNG — subfolder theo domain
```
docs/lessons-learned/
├── README.md (10 dòng, link subfolder)
├── deploy/
│   ├── README.md
│   └── 2026-04-26-bug-1.md
├── classification/
│   ├── README.md
│   └── ...
└── ...
```

## Lesson tham chiếu

- `docs/lessons-learned/architecture/2026-04-26-05-flat-folder-not-scalable.md`

## Reference

- IA Section A.5
- Letri quote 26/4: *"ghi kỹ năng nghĩ này vào đi chứ mày làm ẩu vậy chết tao"*
