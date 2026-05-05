# UI CRUD walk-through bugs — 4/5/2026 17h+ (worker tuần tự)

> Worker single QA (sau 3 worker bị race condition logout chéo). Test full CRUD 4 module Sổ Quỹ + LMS + Sản xuất + HR.
> Owner: Opus CEO ERP.

---

## Tổng kết

| Module | Status | Bug |
|--------|--------|-----|
| F. Sổ Quỹ | Partial | F-1 Thu/Chi swap, F-3 Tất Cả CN không hoạt động |
| G. LMS | DOWN | G-1 toàn bộ /admin/lms/* trả 500 |
| H. Sản Xuất | DOWN | H-1 white screen, H-2 client-side exception |
| I. HR | Partial | I-1 modal xoá phòng ban hiển thị SAI tên row (RỦI RO) |

---

## 🔴 Bug CRITICAL trước pilot HCM 6/5

### G-1 — TOÀN BỘ /admin/lms/* trả 500
- 7 route lms: dashboard, courses, classes, students, attendance, grades, tuition, crm-students → tất cả "500 Lỗi máy chủ nội bộ"
- **Em đã verify:** curl HTML page trả 200 OK, API /api/lms/dashboard trả 401 đúng. PM2 log không thấy LMS error gần đây
- **Khả năng:** FE runtime exception SAU khi JWT init (browser console mới thấy). Hoặc API call /api/lms/* sau JWT trả lỗi BE
- **Cần Letri verify:** mở DevTools Console khi vào /admin/lms → paste lỗi cho em

### H-1 + H-2 — /admin/manufacturing/* white screen + client-side exception
- /admin/manufacturing → body chỉ 6 SCRIPT tags, không render React → hydration fail
- /admin/manufacturing/cost + /orders + /recipes → "Application error: a client-side exception has occurred"
- **Khả năng:** sau commit `3552678` (sync Drizzle TS thêm 4 cột products), build lại FE bị break

### F-1 — Cashbook click "Chi" lưu thành "Thu"
- Sequence: mở modal default Thu → click Chi → fill 500đ → Lưu → row hiện "Thu / +500đ"
- **Status:** ✅ ĐÃ FIX commit (sắp commit) — thêm `type="button"` cho 2 nút Thu/Chi (chống submit form sai)
- Verify: cần Letri test lại sau deploy

### F-3 — Dropdown "Tất Cả CN" trong header KHÔNG cộng tổng
- Click "Tất Cả CN" → header VẪN hiển thị "Chi Nhánh HCM", summary KHÔNG đổi
- **Em đã fix BE+FE commit `5e60e22`** nhưng vẫn lỗi → có thể FE state header chưa sync hoàn toàn
- **Cần verify:** kiểm BranchDropdown.handleSelect khi id='' có call setActiveBranch('') không

### I-1 — Modal xoá phòng ban hiển thị SAI tên row
- Click Xoá row "QA-I-PB-Test" → modal hiện "Xoá phòng ban Nhà Máy Sản Xuất VAT?"
- **RỦI RO XOÁ NHẦM data quan trọng**. Race condition state không reset
- **Cần fix:** modal `setDeleteConfirm(null)` khi đóng, KHÔNG dùng state shared giữa nhiều click

---

## 🟡 Bug MEDIUM

### F-2 — Branch dropdown 5 CN OK nhưng option "Tất Cả CN" không trigger
- Đã đề cập F-3

### I-2 — PB soft-delete không filter mặc định
- Xoá PB thực tế đổi status `Hoạt động` → `Ngừng`, list vẫn hiện
- **Recommend:** thêm filter "Ẩn ngừng" mặc định ON

### HR Employees workflow phải tạo user account trước
- Form thêm NV YÊU CẦU chọn từ "Tài khoản nhân viên" có sẵn
- **Recommend:** UX 1-step (tạo NV + auto-create user account ngầm) hoặc rõ ràng 2-step

### HR Salary chưa có data seed
- Page render "Chưa có bậc lương" → cần seed bậc lương + công thức trước pilot

### HR Attendance URL khác brief
- `/admin/hr-attendance` → 404. URL đúng `/admin/hr/attendance`
- **Recommend:** sidebar route đúng prefix

---

## 📊 Module MOCK xác nhận
- /admin/manufacturing + /cost: KHÔNG verify được vì page CHẾT (white screen + client-side exception)

---

## 📋 Cleanup data
- F (Cashbook): worker đã hard-delete 2 phiếu QA-F ✅
- I (HR): QA-I-PB-Test soft-delete (status Ngừng). Nếu cần purge: `DELETE FROM hr_departments WHERE name='QA-I-PB-Test'`
- G/H: không tạo data vì page chết

---

## 🎯 Recommend Wave A trước pilot HCM 6/5

1. **G-1 LMS 500** (1-2h) — Letri mở DevTools Console gửi lỗi → em fix
2. **H-1 + H-2 Manufacturing white screen** (1-2h) — verify import bug sau commit 3552678 → rollback hoặc fix
3. **F-1 Cashbook Thu/Chi swap** (✅ DONE — commit pending)
4. **I-1 Modal xoá PB sai tên** (1h) — reset state khi mở/đóng modal
5. **F-3 Tất Cả CN** (1h) — debug header dropdown sync
