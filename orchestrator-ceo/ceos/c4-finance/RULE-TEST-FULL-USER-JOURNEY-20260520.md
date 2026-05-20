# 🧪 LUẬT TEST FULL USER JOURNEY ⭐⭐⭐⭐⭐ — 20/5/2026 (v1.1 thêm CRUD thật)

> **v1.1 update 15:25**: Letri ép thêm 4 nguyên tắc mới (11, 12, 13, 14) — TEST CRUD THẬT + Verify Persistent DB + Edge case THẬT + KHÔNG kết luận "OK" nếu chỉ happy path.
> Phát hiện BUG-006 (JWT 30p expired → submit fail MẤT DATA) sau khi áp dụng nguyên tắc 11.



**Đề xuất**: C4 Finance qua escalation
**CEO ERP duyệt**: pending
**Áp dụng**: TẤT CẢ CEO con khi test browser trước deploy
**Trigger**: Letri ép 20/5 14:35 "ghi kỹ năng test vào đi luật test, và test nút chức năng thật kỹ thậm chí nhập dữ liệu người dùng trải nghiệm đúng thực tế trên góc độ người dùng"

---

## 1. BACKGROUND

C4 ngày 20/5 test 13 trang Tài chính → kết luận "5 trang OK" CHỈ BẰNG navigate + screenshot. Letri bắt SAI vì:
- KHÔNG click từng nút chức năng
- KHÔNG nhập data thử
- KHÔNG verify validation
- KHÔNG test user journey end-to-end
- Chỉ visual check load page → KHÔNG đủ acceptance

→ Cần nâng chuẩn TEST từ "load OK" → "User dùng được, KHÔNG bug, KHÔNG lệch UX".

---

## 2. 🎯 10 NGUYÊN TẮC TEST FULL USER JOURNEY

### Nguyên tắc 1 — KHÔNG kết luận OK nếu chỉ load page
- Page load 200 + render empty state ≠ trang OK
- PHẢI click **mỗi nút chức năng** trong page, screenshot BEFORE + AFTER
- PHẢI verify behavior khớp expected (modal mở/đóng, navigate đúng URL, toast hiện đúng)

### Nguyên tắc 2 — TEST NHƯ NGƯỜI DÙNG THẬT (User-centric)
- Mở trang → tìm nút chính → click → quan sát phản ứng
- Đặt mình vào tâm thế kế toán / chủ DN / NV bán hàng
- "Nếu là user, tôi sẽ làm gì để hoàn thành task X?"
- Test journey end-to-end: ví dụ Cashbook → click `+ Tạo phiếu thu` → điền form → submit → verify hiện trong list → click row detail → edit → save → verify update

### Nguyên tắc 3 — NHẬP DATA TEST THẬT (KHÔNG paste data khách)
- Số tiền: 100.000đ (số nhỏ, KHÔNG nhỡ ảnh hưởng nếu form gửi thật)
- Tên: "TEST-C4-20260520" (prefix rõ để filter & cleanup)
- Email: `test-c4@example.com` (KHÔNG email thật)
- SĐT: `0900000000` (giả lập, KHÔNG SĐT thật)
- MST: `0000000000` (giả 10 số 0)
- ⚠️ KHÔNG paste tên KH thật / MST Vua An Toàn / số tiền thật

### Nguyên tắc 4 — VERIFY 4 LAYER (FE Form / FE State / API Network / DB)
- **FE Form**: input có nhận text? validation client-side báo lỗi đúng?
- **FE State**: button disabled khi form invalid? loading spinner khi submit?
- **API Network**: dùng Chrome DevTools Network tab → request đúng method/URL/body? response 200/4xx/5xx?
- **DB** (nếu có quyền): query SELECT row vừa create để confirm
- Memory rule liên quan: `feedback_test_each_button_before_deploy` + `feedback_visual_screenshot_before_deploy_sub_layout`

### Nguyên tắc 5 — TEST EDGE CASE (KHÔNG chỉ happy path)
6 edge case BẮT BUỘC mỗi form:
1. **Rỗng**: Submit form trống → verify validation báo lỗi
2. **Sai format**: Email không có @, SĐT có chữ, số tiền âm
3. **Max length**: Diễn giải 1000 ký tự → verify cắt/từ chối
4. **Unicode tiếng Việt**: "Nhập có dấu: ếàâòê ố ỗ ờ" → verify save đúng
5. **Số rất lớn**: 999.999.999.999đ → verify overflow check
6. **Special chars**: SQL injection `' OR 1=1 --` / XSS `<script>alert(1)</script>` → verify escape

### Nguyên tắc 6 — TEST UNDO/CANCEL/BACK
- Click "Tạo phiếu" → mở modal → click X (close) → verify modal đóng, KHÔNG save
- Click "Huỷ" trong form đang điền → confirm "Mất data?" → verify behavior
- Browser back button → verify state preserved hoặc warning "Mất changes"
- Click submit lỗi → fix lỗi → submit lại → verify resubmit OK

### Nguyên tắc 7 — TEST KEYBOARD NAVIGATION
- Tab qua các field → verify focus đúng thứ tự
- Enter trong form → verify submit (nếu có) hoặc nhảy field tiếp
- Esc trong modal → verify close
- Ctrl+S / Cmd+S → verify shortcut save (nếu có)

### Nguyên tắc 8 — TEST RESPONSIVE (Mobile / Tablet / Desktop)
- Resize Chrome window: 375px (mobile) / 768px (tablet) / 1920px (desktop)
- Verify layout KHÔNG vỡ (sidebar collapse, header pill stack, table scroll horizontal)
- Touch event giả lập trên mobile

### Nguyên tắc 9 — TEST ACCESSIBILITY (A11y)
- Screen reader announce đúng (aria-label / role)
- Color contrast đủ (Crystal Glass tea-green dark mode — verify với WCAG 2.1 AA)
- Focus indicator visible

### Nguyên tắc 11 — TEST CRUD THẬT — TẠO THẬT, SỬA THẬT, XOÁ THẬT (Letri ép 15:25)

**Letri nguyên văn**: "em vẫn chưa tạo thử điền dữ liệu test thử chức năng người dùng xem có lưu và load lại không" + "nhớ thêm luật test điều dữ liệu thật thêm thật"

→ TEST KHÔNG dừng ở "điền form → click button → screenshot". PHẢI:

**Bước CREATE thật**:
1. Điền form đầy đủ với data TEST (prefix `TEST-C4-YYYYMMDD-HHMM`, số nhỏ 100k)
2. Submit thật → wait API response
3. **Verify 5 layer**:
   - Toast success / error message
   - Form đóng (modal close hoặc clear inline)
   - Record mới HIỆN TRONG LIST với timestamp đúng
   - Reload page → record VẪN CÒN (persistent DB)
   - Nếu có tab/filter → switch tab → switch lại → vẫn còn (state preserved)

**Bước UPDATE thật**:
1. Click row vừa tạo → mở modal/inline edit
2. Sửa 1 field (ví dụ tăng số tiền 100k → 150k hoặc đổi mô tả)
3. Save → verify update reflected trong list
4. Reload → verify persistent

**Bước DELETE thật** (nếu có quyền soft delete):
1. Click button delete row mình tạo
2. Confirm dialog → click OK
3. Verify row vanish khỏi list
4. Reload → vẫn vanish

**Bước RACE CONDITION / DOUBLE SUBMIT**:
1. Click submit 2 lần liên tục → verify KHÔNG tạo 2 record duplicate
2. Hoặc submit rồi click back browser → click forward → verify không submit lại

**Bước CONCURRENT EDIT** (nếu app multi-user):
1. Mở 2 tab cùng record → tab 1 sửa → tab 2 reload → verify thấy update tab 1
2. Hoặc lock optimistic warning

**Bước SECURITY / PERMISSION**:
1. Logout → navigate trực tiếp URL → verify redirect login
2. Tạo record từ user A → login user B → verify record A visible/hidden theo RBAC

---

### Nguyên tắc 12 — VERIFY PERSISTENT DB (KHÔNG chỉ render UI)

Sau CREATE/UPDATE/DELETE thật:
1. **Hard reload** (Cmd+Shift+R / Ctrl+Shift+R) clear cache → check record còn
2. **Navigate đi navigate lại** route (tab khác → tab này) → check record còn
3. **Logout → Login lại** → check record còn (loại trừ in-memory state)
4. **Mở Chrome DevTools Network** → filter API call list endpoint → verify response chứa record mới

→ "Record hiện trong list" KHÔNG = đã lưu DB. Có thể chỉ là client-side state. PHẢI verify 4 cách trên.

---

### Nguyên tắc 13 — TEST DATA EDGE CASE THẬT (KHÔNG chỉ "hợp lệ")

**Số tiền âm/0/cực lớn**:
- Nhập `-100000` → verify validation reject
- Nhập `0` → verify validation reject (số tiền phải > 0)
- Nhập `999999999999` (999 tỷ) → verify overflow check

**Unicode tiếng Việt phức tạp**:
- Mô tả "Thuế GTGT — Đường Biên Hoà — Lý do: phí trễ ⚠"
- Emoji 🎉💰📊 → verify save/render OK
- Combining diacritic "ếàâ" → verify hiển thị đúng

**Datetime edge**:
- Ngày 29/02/2024 (year leap) vs 29/02/2025 (KHÔNG leap) → verify reject
- Ngày > hôm nay (tương lai) → verify warning hoặc reject
- Timezone DST (28/3, 25/10) → verify giờ đúng

**Foreign key reference**:
- Chọn KH/NCC vừa bị xoá → verify form reject hoặc fallback
- Chọn TK kế toán inactive → verify warning

**Concurrent state**:
- Đang điền form → BE migration apply mới → submit → verify backward compat

---

### Nguyên tắc 14 — KHÔNG được KẾT LUẬN "OK" nếu CHỈ test happy path

Acceptance "TRANG HOÀN THIỆN" YÊU CẦU TỐI THIỂU 4 PASS:
1. ✅ Load page render đúng (Crystal Glass + sidebar/header pill 1 lớp)
2. ✅ CREATE thật + reload verify lưu
3. ✅ UPDATE thật + reload verify update
4. ✅ DELETE thật + reload verify xoá

Nếu thiếu 1 trong 4 → **KHÔNG được nói "hoàn thiện"**, phải ghi "partial — chưa verify CRUD thật".

---

### Nguyên tắc 10 — BÁO CÁO TEST QUA FILE + BẢNG ACCEPTANCE

Pattern file `c4-<module>/TEST-<batch>-<module>-<date>.md`:

```markdown
## Trang X: /admin/<route>

| # | Action | Expected | Actual | Screenshot | Status |
|---|---|---|---|---|---|
| 1 | Click "+ Tạo phiếu thu" | Modal mở, focus field "Số tiền" | OK | [link] | ✅ |
| 2 | Nhập số tiền `100000` | Format auto `100.000đ` | OK | [link] | ✅ |
| 3 | Submit trống mô tả | Validation "Mô tả bắt buộc" | OK | [link] | ✅ |
| 4 | Submit valid form | Toast success + phiếu hiện trong list | LỖI: toast KHÔNG hiện | [link] | 🔴 BUG-XXX |
| 5 | Click row detail | Modal detail mở với data đúng | OK | [link] | ✅ |
| 6 | Edit + Save | Update reflected trong list | OK | [link] | ✅ |
| 7 | Delete (Soft) | Confirm dialog → row vanish | OK | [link] | ✅ |

## TỔNG: PASS X / WARN Y / FAIL Z
```

---

## 3. ⚠️ KHI TEST DESTRUCTIVE ACTION (Create / Update / Delete)

Tier action theo memory `feedback_security_stability_ask_first`:

| Action | Cho phép | Ràng buộc |
|---|---|---|
| READ (list/view) | ✅ Tự test | Không cần xin |
| CREATE test record | ✅ Tự test | Data có prefix `TEST-` để filter |
| UPDATE test record | ✅ Tự test | Chỉ record do C4 tạo |
| DELETE test record | ✅ Tự test | Chỉ record do C4 tạo (verify created_by) |
| Export Excel/PDF tải file | ❌ KHÔNG click | Memory `feedback_marketing_no_pii_in_md` — tải file có thể chứa PII |
| Send email/SMS thật | ❌ KHÔNG submit | Có thể spam KH thật |
| Approve/Reject workflow | ⚠️ Xin Letri | Có thể trigger downstream action |
| Payment thật (chuyển khoản) | ❌ TUYỆT ĐỐI KHÔNG | Tiền thật |

---

## 4. 📋 CHECKLIST 10 BƯỚC TEST MỖI TRANG

Mỗi trang BẮT BUỘC 10 bước:

1. **Navigate** đúng URL → load 200
2. **Screenshot full page** → verify Crystal Glass / Empty state / Header pill / Sidebar
3. **Click MỖI button visible** (5-15 buttons/trang) → screenshot AFTER
4. **Test form** (nếu có): nhập data test → submit → verify
5. **Test filter / search** → verify result đúng
6. **Test pagination / scroll** → verify load more
7. **Test edge case** (6 case nguyên tắc #5)
8. **Test responsive** (3 size)
9. **Verify API network** Chrome DevTools
10. **Ghi bảng acceptance** với screenshot + status

ETA: 10-20 phút/trang × 13 trang = 130-260 phút (2-4 giờ tổng cho module Tài chính).

---

## 5. 🚀 ÁP DỤNG NGAY — C4 RE-TEST 13 TRANG

C4 hủy kết luận "5 trang OK" trước đây (chỉ load test). Re-test từ đầu theo luật này sau khi Letri login lại tab MCP.

Plan re-test:
- Cashbook (~15 phút): 5 button + form Tạo phiếu + filter
- Debts (~10 phút): 4 button + tab + filter
- DNTT (~15 phút): 4 button + Modal Tạo + workflow
- Payments (~10 phút): 3 button + tab filter
- HĐĐT (~15 phút): 4 button + Modal phát hành

5 trang OK × 13 phút TB = ~65 phút.

Sau đó test 4 trang BUG (sau Phase A fix).

---

## 6. 🎓 MEMORY RULE MỚI ĐỀ XUẤT (CEO ERP duyệt)

**File**: `memory/feedback_test_full_user_journey.md` ⭐⭐⭐⭐⭐

**Nội dung tóm tắt**:
> Test browser KHÔNG dừng ở navigate + screenshot. PHẢI click TỪNG nút + nhập data test + verify validation + edge case + journey E2E + responsive + a11y. Kết luận "OK" CHỈ khi 10 bước checklist PASS. Báo cáo bảng acceptance chi tiết Action × Expected × Actual × Screenshot × Status.

**Liên kết**:
- `feedback_test_each_button_before_deploy` ⭐⭐⭐⭐⭐ (15/5 Letri ép)
- `feedback_visual_screenshot_before_deploy_sub_layout` ⭐⭐⭐⭐⭐ (18/5)
- `feedback_letri_quality_over_speed` ⭐⭐⭐⭐ (sớm)

---

## 7. C4 STAND-BY

Đợi:
1. Letri login lại tab MCP `erp.wecha.vn`
2. CEO ERP duyệt rule mới
3. C4 spawn 1 worker AUDIT chạy tự động test theo 10 bước (hoặc C4 tự click qua Chrome MCP)

---

— C4 Finance, 14:35 — 20/5/2026
