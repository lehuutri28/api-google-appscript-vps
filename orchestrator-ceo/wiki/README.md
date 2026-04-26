# Wiki — Tài liệu ERP Wecha

> Nơi lưu tài liệu đã hoàn thành. Đọc khi cần reference, KHÔNG phải nơi ghi decision/task in-flight (→ xem `orchestrator-ceo/TASK_LOG.md`).

## 📚 Danh sách tài liệu

### 🎨 Design System (UI/UX)

| File | Mô tả | Khi đọc |
|------|-------|---------|
| [UI-BASE-DESIGN-SYSTEM.md](UI-BASE-DESIGN-SYSTEM.md) | Base Glass Morphism 41 section: color, typography, glass card, modal, button, table, responsive 2 breakpoint, 41 bài học sai sót | MỌI CEO code FE — đọc BẮT BUỘC trước khi viết trang mới |
| [ERP-UI-DESIGN-EXTENSIONS.md](ERP-UI-DESIGN-EXTENSIONS.md) | 10 pattern ERP-specific: modal header gradient green, badge code CV001, permission chip +N, stat icon tinted, sidebar nested group, permission checkbox grouped, table row hover gold, page title icon gold, action btn icon-only, empty state | Bổ sung UI-BASE, đọc sau base |
| [UI-MOBILE-RULES.md](UI-MOBILE-RULES.md) | Mobile responsive rules (breakpoint 768/480), table → card pattern, toolbar wrap, modal fullscreen | Mọi trang code FE phải test responsive theo rule này |

### 📜 Work History

| File | Mô tả | Khi đọc |
|------|-------|---------|
| [WORK-HISTORY-pre-9CEO.md](WORK-HISTORY-pre-9CEO.md) | Lịch sử 66 session từ 8/4→18/4 (pre-9CEO): module nào đã làm, file nào đã touch, bug recurring, phân bổ cho 9 CEO | Trước khi nhận task mới — tránh trùng code cũ |
| [WORK-HISTORY-APPEND-UI-REGRESSION.md](WORK-HISTORY-APPEND-UI-REGRESSION.md) | Bug regression phát hiện 20/4: S10/S11 có thể đã phá mobile W34 fix | Tham khảo khi điều tra bug UI mobile |

## ⚠️ Rule quan trọng

### Design system CHỈ LÀ STYLE

UI-BASE + ERP-EXTENSIONS cung cấp **cách hiển thị** (color, glass, typography, layout, responsive).

**KHÔNG cung cấp feature/tính năng** — vì ví dụ trong đó từ LMS/HRM, không match F&B ERP.

**CEO C1-C7 khi làm trang mới:**
1. Tự đề xuất feature đúng phân hệ → TASK_LOG.md [ĐỀ_XUẤT]
2. Letri duyệt feature
3. Code theo style design system
4. C9 audit style, C8 audit functional

### 3 nguồn C9 audit

Bất kỳ trang nào vi phạm 1 trong 3 → fail audit:
- Hình mẫu Letri đưa (ground truth screenshot)
- UI-BASE-DESIGN-SYSTEM.md (rule base)
- ERP-UI-DESIGN-EXTENSIONS.md (rule ERP)

---

## 📁 Các thư mục khác trong orchestrator-ceo/

- `TASK_LOG.md` — decision queue (CEO xin duyệt / hỏi / đề xuất)
- `ceos/mandates/` — spec 9 CEO + HOW-TO-OPEN + HANDOVER-PROTOCOL
- `ceos/handovers/` — snapshot session khi hết token
- `ceos/CONTEXT-PACK.md` — context chung inject đầu session CEO

---

*Version 1.0 — 2026-04-21. Cập nhật khi thêm docs mới vào wiki/.*
