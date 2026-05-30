# NHAC C14 — Thiết kế mockup "Cơ chế xoá dữ liệu 5 chế độ"

**Ngày:** 30/5/2026 | C14 Opus MAX thiết kế UI TRƯỚC khi code.

---

## NHIỆM VỤ
Thiết kế 1 file mockup HTML cho trang **Cài đặt hệ thống → Cơ chế xoá dữ liệu** — cho admin cấu hình cách xoá/sửa LINH ĐỘNG per bảng/nhóm/CSDL.

## ĐỌC TRƯỚC
- `docs/DELETE_POLICY_ARCHITECTURE.md` — kiến trúc đầy đủ (5 chế độ + bảng config + engine + UI spec)
- `docs/PROMPT-UI-DELETE-POLICY.md` — spec UI chi tiết (5 mode, chọn CSDL, popup cấu hình, M5 khoá)
- `docs/mockups/BOM-Cong-Thuc-V3-2.html` — học brand Glass Wecha

## 5 CHẾ ĐỘ XOÁ (thiết kế radio + mô tả + icon)
- M1 Xoá thẳng (mất luôn) — 🗑 đỏ
- M2 Thùng rác 30 ngày (khôi phục được) — ♻️ xanh — mặc định
- M3 Duyệt rồi xoá thẳng — ✅🗑 cam
- M4 Duyệt rồi thùng rác 30 ngày — ✅♻️ xanh đậm
- M5 Chỉ ẩn, không xoá thật (TT99 tài chính) — 🔒 vàng

## YÊU CẦU MOCKUP (chi tiết trong PROMPT-UI-DELETE-POLICY.md)
- Header Wecha + chọn CSDL + breadcrumb
- Bảng danh sách policy per bảng/nhóm + badge mode màu
- Popup cấu hình (Glass): chọn phạm vi + 5 radio mode + toggle duyệt + số ngày giữ + M5 khoá cảnh báo TT99
- Dữ liệu mẫu: Tài chính=M5🔒, Bán hàng=M4, Danh mục=M2, Nháp=M1
- Làm từng nút chạy thật (React state), mobile-friendly

## OUTPUT
- File `c14-opus-max-qa/MOCKUP-delete-policy-5-che-do.html` (chạy được ngay)
- Ghi TASK-LOG báo Opus ERP khi xong

## SAU KHI XONG
Opus ERP forward Letri duyệt mockup → nếu OK → giao C16 (owner _core/system) code theo kiến trúc + mockup.

> C14 CHỈ thiết kế, KHÔNG code. Mockup HTML standalone (React CDN).
