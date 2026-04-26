# 📚 Lessons Learned — Index

> Bài học từ sai sót — MỖI LẦN sai → tạo NGAY trước khi quên.
> Theo IA Section H + memory `feedback_lessons_learned_required.md`.

## 📁 Subfolder theo domain

| Domain | Mô tả | Số lesson |
|--------|-------|-----------|
| [architecture/](./architecture/) | Cấu trúc folder/file, design decision sai | 1 |
| [classification/](./classification/) | Phân loại data sai (brand, category, regex) | 2 |
| [n8n/](./n8n/) | Bug pattern n8n workflow | 1 (+ 14 inline pitfalls) |
| [verify/](./verify/) | Đoán không verify | 1 |
| [reporting/](./reporting/) | Format báo cáo sai | 1 |
| [security/](./security/) | Security mistakes | 0 |
| [deploy/](./deploy/) | Deploy/rollback issues | 0 |
| [ui/](./ui/) | UI/UX regression | 0 |
| [database/](./database/) | Schema/migration mistakes | 0 |
| `_PATTERNS.md` | Pattern lặp xuyên domain (review hàng tuần) | — |

## 🚦 Quy tắc tạo lesson mới

1. Mỗi sai sót → tạo 1 file trong subfolder phù hợp
2. Path: `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<short-slug>.md`
3. `NN` = 2-digit (01, 02, ...) cho multiple lesson cùng ngày cùng domain
4. Domain mới chưa có folder → tạo folder + README riêng
5. Template trong `INFORMATION-ARCHITECTURE.md` Section H

## 🔍 Tìm lesson liên quan trước khi code

```bash
grep -ri "<keyword>" docs/lessons-learned/<domain>/
```

## 🧠 Pattern review

Khi >2 lesson cùng tag → gom vào `_PATTERNS-<domain>.md` để review hàng tuần.

Per IA Section H + memory.
