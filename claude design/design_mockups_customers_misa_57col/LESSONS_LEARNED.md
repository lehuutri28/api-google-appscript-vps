# LESSONS LEARNED — Wave 12 Phase 2

**Trigger**: Letri khiển trách 23/5/2026 — Wave 11 code quá tệ, vi phạm 3 nguyên tắc từ `feedback_complete_function_design_first_no_fake.md`

---

## 1. Vi phạm Nguyên tắc 2: UI mockup TRƯỚC khi code

**Wave 11 làm gì sai**: Phase D (code component) bắt đầu TRƯỚC khi có UI mockup cụ thể cho 57 cột. Kết quả:
- `customer-column-settings.tsx` chỉ có 11 cột (10 + actions) — thiếu 54 cột
- UI layout không được review từ Letri → code xong phải rework hoàn toàn

**Wave 12 sửa thế nào**: Phase 2 này (em đang làm) tạo 5 file HTML mockup chi tiết TRƯỚC. Letri review mockup → approve → mới spawm worker code thật (Phase 4).

**Rule gốc**: `feedback_complete_function_design_first_no_fake.md` — Nguyên tắc 2: "UI design mockup trước khi code"

---

## 2. Vi phạm Nguyên tắc 3: Code 100% đến đâu, KHÔNG placeholder

**Wave 11 làm gì sai**: Dropdown "Tiện ích" chỉ có 1 option (`Nhật ký thay đổi` dẫn đến trang placeholder). Commit lên và báo "xong" — nhưng UI rỗng không dùng được.

**Wave 12 sửa thế nào**: Mockup file 04 minh hoạ đủ 14 mục THẬT với icon, shortcut, mô tả, disabled state, submenu. Worker Phase 4 phải implement đủ 14 mục mới được merge.

**Rule gốc**: "Code 100% đến đâu — KHÔNG placeholder/TODO" và "KHÔNG mock/bịa/đoán"

---

## 3. Vi phạm Nguyên tắc 6: Self-audit 10 checklist trước commit

**Wave 11 làm gì sai**: Tab "Xuất Excel" mở ra trang trắng vì một component import bị lỗi path nhưng không được test trước commit. Letri phát hiện → bug đầu tiên, mất uy tín.

**Wave 12 sửa thế nào**: Mỗi worker Phase 4 PHẢI tự mở browser (localhost hoặc file://) check từng feature trước khi commit. Dùng feedback `feedback_test_each_button_before_deploy.md`.

**Rule gốc**: `feedback_complete_function_design_first_no_fake.md` — Nguyên tắc 6: "Self-audit 10 checklist trước commit"

---

## 4. React Portal cho dropdown/modal trong parent có `backdrop-filter`

**Vấn đề**: Khi `parent div` có `backdrop-filter: blur(...)`, CSS `overflow` bị kích hoạt theo stacking context mới. Mọi `position:absolute` child sẽ bị clip bởi parent nếu parent có `overflow:hidden` hoặc `overflow:auto`.

**Triệu chứng Wave 11**: Dropdown "Tiện ích" bị che khuất bởi card panel bên dưới — user phải scroll để thấy.

**Giải pháp đúng**: Dùng `ReactDOM.createPortal(dropdown, document.body)` để mount dropdown ra ngoài tree. Ví dụ:
```tsx
// WRONG: dropdown trong parent có backdrop-filter
<div style={{ backdropFilter:'blur(16px)', overflow:'auto' }}>
  <div style={{ position:'absolute' }}>Dropdown bị clip</div>
</div>

// RIGHT:
import { createPortal } from 'react-dom';
// Trong component:
return createPortal(
  <div style={{ position:'fixed', top:btnRect.bottom, left:btnRect.left }}>Dropdown hiển thị đúng</div>,
  document.body
);
```

**Lưu ý**: Cần tính toán `getBoundingClientRect()` của button để định vị dropdown chính xác.

---

## 5. PII mask mặc định trong mọi bảng

**Vấn đề Wave 11**: Một vài bảng test hiện SĐT thật dạng `0912345678` trong mockup. Vi phạm `feedback_marketing_no_pii_in_md.md` và NĐ 13/2023 PDPA.

**Wave 12 rule**:
- Mọi bảng KH PHẢI mask: SĐT `09•••567`, email `n***b@gmail.com`, CCCD `07•••456`
- Màn hình "Hiện đủ" chỉ cho user có quyền `customer.pii.view` — trigger thêm entry vào `audit_logs`
- Không paste PII thật vào MD, chat, log — dùng pattern mask như trên

---

## 6. Token economy — tránh re-read file không cần thiết

**Wave 11 vấn đề**: Worker đọc lại cùng file 3-4 lần trong 1 session → tốn token, chậm.

**Rule** (`feedback_worker_token_economy.md`):
- Đọc file 1 lần, extract thông tin cần thiết, store trong memory
- Dùng `Edit` thay vì `Write` khi sửa file có sẵn
- Report ≤ 10 dòng cho orchestrator

---

_C11 Marketing — 23/5/2026 — Phase 2 mockup done_
_Áp dụng: Worker Phase 4 (4 worker parallel) phải đọc file này trước khi code_
