# Audit FULL design_handoff_sx vs Code FE — 2026-04-25

**Source**: Haiku audit dispatch.

## Tổng kết

- **Tổng file design**: 64 (loại PNG/MD reference)
- **Đã code đầy đủ**: 42 (~66%)
- **Code partial (cần hoàn thiện)**: 18 (~28%)
- **CHƯA CODE**: 3 (~6%)

## CHƯA CODE (3 file)

| File | Module | Note |
|------|--------|------|
| `Hoach Dinh SX Con Lai.html` | SX | Hoạch định SX còn lại — màn HTML phức tạp, chưa có route |
| `design-canvas.jsx` (root) | Khác | Canvas tools, không phải page production |
| `erp-project-5/design-canvas.jsx` | Khác | Canvas tools (duplicate), không phải page production |

→ **Chỉ 1 màn SX thật cần code mới**: Hoạch định SX còn lại.

## PARTIAL — 18 màn cần hoàn thiện

### POS (5)
- POS V3 - Full Flow.html
- pos-v1-olive.jsx, pos-v2-cacao.jsx
- v3-devices.jsx
- erp-project-5/design_handoff_passion_link_pos/*.html (2)

### Manufacturing — Wizard tạo lệnh SX (4)
- Wizard Tao Lenh SX V3.html
- Wizard B3 Gantt V3.html (Gantt step 3)
- Wizard B4 Xac Nhan V3.html (step 4)
- v3-mo-wizard*.jsx (3 files mặc dù marked OK, có thể còn polish)

### Manufacturing — vận hành (6)
- Ca To SX V3.html (Ca/tổ)
- Ke Hoach SX V3.html (planning)
- Lich Trinh May Ca V3.html (schedule)
- Phieu Nhap Xuat SX V3.html (stock-movements)
- QC Chat Luong V3.html (QC)
- WIP Kanban V3.html (warehouse/wip)
- San Xuat 7 Man V3.html (Dashboard tổng 7 màn)

### Admin (1)
- Quan ly du lieu V3.html (data-management)

### Khác (2)
- design_handoff_sx/*.html (7 file SX — duplicate với erp-project-5/)

## Đề xuất ưu tiên fix (Wave B.4)

### P0 — Code mới + polish wizard (1-2 ngày, ~30k token)
- **Hoạch định SX còn lại** (`/admin/manufacturing/planning-remaining`) — màn duy nhất CHƯA CODE
- **Wizard 4 bước tạo Lệnh SX**: refactor flow Gantt + Xác nhận Release theo design mới (đã có nhưng partial)

### P1 — Polish 6 trang manufacturing (2 ngày, ~50k token)
- Ca/tổ, Lịch máy, Phiếu xuất nhập, QC, WIP Kanban, Dashboard 7 màn

### P2 — Polish POS sub-flows (2 ngày, ~40k token)
- POS Full Flow, devices, passion link variants

## Rule áp dụng cho mọi worker
**Theo memory `feedback_design_only_function_color_glass.md`**:
- CHỈ lấy từ design: nút + chức năng + bố trí + label
- KHÔNG copy class CSS / màu / font / background image
- MÀU + CLASS = Wecha Crystal Glass (reference: `apps/web/src/app/(dashboard)/pos/page.tsx`)

---

*Audit Haiku 2026-04-25, ~5k token Haiku.*
