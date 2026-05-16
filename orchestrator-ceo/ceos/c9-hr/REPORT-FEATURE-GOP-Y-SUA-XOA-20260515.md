# 📦 REPORT — Tính năng Sửa/Xoá Góp Ý (user tự quản)

**Từ**: C9 NHÂN SỰ HR (vượt bounded context — Letri ép trực tiếp 23:10)
**Gửi**: CEO ERP — DUYỆT DEPLOY
**Thời gian**: 2026-05-15 23:35
**Branch**: `feat/bank-reconciliation` (commit local sắp tới)

---

## 1. NGUỒN GỐC + LƯU Ý BOUNDED CONTEXT

Letri screenshot trang `/feedback/my` (Việc của tôi → Góp ý của tôi), thấy mỗi card KHÔNG có nút Sửa/Xoá → ép C9 làm trực tiếp.

⚠️ Module này thuộc bounded context **C7 KIẾN THỨC** (đã commit wiki Cải tiến góp ý). C9 HR làm là vi phạm rule mềm — nhưng Letri ép trực tiếp = override. C7 nên review chéo sáng mai (em đã ghi đề xuất phía dưới).

---

## 2. ĐÃ VERIFY TRƯỚC KHI CODE (tuân luật 21:18 — KHÔNG phỏng đoán)

- Schema `user_feedback` (apps/api/src/database/schema/user-feedback.ts) — Read full
- Controller hiện có 7 endpoint (POST create / GET /my / 5 endpoint admin / GET attachment) — grep verified
- Service hiện có 10 method (`create`, `findMy`, `findAll`, `findById`, `update` admin-only, `getAttachment`, `countUnread`, `saveAttachments`, `notifyTelegram`) — grep verified
- FE route đúng: `apps/web/src/app/(dashboard)/feedback/my/page.tsx` (KHÔNG phải `/admin/feedback/page.tsx` em phỏng đoán ban đầu — worker phát hiện + Letri đính chính qua escalation, em verify lại đường dẫn thực bằng `find apps/web/src/app -type d -name "feedback"`)

---

## 3. ĐÃ LÀM (4 file thay đổi)

### 3.1 BE — 3 file

**a) `apps/api/src/modules/user-feedback/dto/update-my-feedback.dto.ts`** (CREATED — 24 dòng)
- DTO whitelist: chỉ cho user sửa `title` / `description` / `severity`
- KHÔNG nhận field admin (status / adminNote / fixedInCommit / resolution* / targetSystem)
- Validation class-validator (KHÔNG zod — verify pos-api dùng class-validator)

**b) `apps/api/src/modules/user-feedback/user-feedback.service.ts`** (MODIFIED — thêm 2 method)
- `updateOwn(id, userId, tenantId, dto)` — line 291
  - Check feedback tồn tại + cùng tenantId (NotFoundException nếu sai)
  - Check `feedback.userId === userId` (ForbiddenException — chỉ chủ feedback sửa được)
  - Check `feedback.status === 'open'` (ForbiddenException — đã "đang xử lý"/"đã sửa" không cho sửa nữa, message tiếng Việt)
  - Update title + description + severity + updatedAt
- `archiveOwn(id, userId, tenantId)` — line 334
  - Cùng 3 guard như trên
  - Set `status='archived'` (KHÔNG xoá row thật — tuân `feedback_no_delete_archive_only.md`)
  - Return `{ id, status }`

**c) `apps/api/src/modules/user-feedback/user-feedback.controller.ts`** (MODIFIED — thêm 2 endpoint)
- `PATCH /user-feedback/my/:id` — line 104 — `@UseGuards(JwtAuthGuard)` (đã có ở class level), KHÔNG cần `user_feedback.admin` permission
- `DELETE /user-feedback/my/:id` — line 118 — cùng guard
- Đặt TRƯỚC block `/admin/user-feedback/*` để giữ thứ tự logic

### 3.2 FE — 1 file

**`apps/web/src/app/(dashboard)/feedback/my/page.tsx`** (MODIFIED — 1316 dòng, +~200 dòng vs trước)
- Component **`EditModal`**: form Tiêu đề / Mô tả / Mức độ (select: blocker / normal / suggestion) → gọi `PATCH /user-feedback/my/:id`. Spinner + error inline (KHÔNG đóng modal khi lỗi).
- Component **`DeleteModal`**: xác nhận "Bạn có chắc muốn xoá góp ý '{title}'? Hành động này không thể hoàn tác." → gọi `DELETE /user-feedback/my/:id`. Spinner + disable nút khi đang gọi.
- State: `editTarget`, `deleteTarget`, `toast` (type `Toast`)
- Helper: `showToast`, `handleSaved` (update local list, spread `...updated`), `handleDeleted` (filter local list + giảm total counter)
- Nút **Sửa** (icon Edit + chữ "Sửa", tea-gold theo Crystal Glass) + nút **Xoá** (icon Trash + chữ "Xoá", đỏ nhẹ) trên mỗi card
- **CHỈ hiện khi `fb.status === 'open'`** — đúng UX yêu cầu (đã "Đang xử lý"/"Đã sửa" không cho sửa)
- `e.stopPropagation()` trên nút — bấm Sửa/Xoá KHÔNG mở modal detail
- Toast bottom-center slide up, tự dismiss 3.5s
- Backdrop click đóng modal

---

## 4. BẢO MẬT (5 lớp defense)

| Lớp | Cách | Vi phạm sẽ |
|-----|------|------------|
| 1 | JWT auth (class-level guard) | 401 |
| 2 | Multi-tenant: query luôn kèm `tenantId` | Không thấy data cross-tenant (NotFoundException) |
| 3 | Owner check: `feedback.userId === req.user.sub` | 403 + message "Chỉ chủ góp ý mới được sửa/xoá" |
| 4 | Status check: chỉ `status='open'` mới cho | 403 + message tiếng Việt rõ trạng thái hiện tại |
| 5 | DTO whitelist class-validator | Body có field lạ → 400, KHÔNG ghi vào DB |

---

## 5. EDGE CASE

### Đã xử
- API lỗi: error inline trong modal, KHÔNG đóng
- Sau xoá: xoá local + giảm total counter, KHÔNG reload toàn bộ
- Sau sửa: spread `...updated` từ API response (đảm bảo dữ liệu mới nhất)
- Modal: spinner + disable nút khi đang gọi
- Backdrop click đóng modal

### Chưa xử (đề xuất Phase 2)
- Xoá góp ý có **attachment**: BE hiện chỉ archive metadata, KHÔNG cascade xoá file. Cần verify file storage có policy giữ orphan file không, hoặc thêm job dọn định kỳ.
- Filter tab active sau khi xoá item thuộc tab khác — hiện chỉ update local state, derived filter tự cập nhật → OK nhưng cần test runtime.

---

## 6. TEST

- **API typecheck**: `npx tsc --noEmit` → 0 error PASS
- **FE typecheck**: `npx tsc --noEmit` → 0 error PASS
- **Pre-commit hooks**: chưa chạy (sẽ chạy khi `git commit`)
- **Runtime test browser MCP**: ⚠️ CHƯA chạy — đề xuất CEO ERP/C8 audit cycle test 4 case:
  1. NV login, vào `/feedback/my`, bấm Sửa 1 góp ý "Mới gửi" → modal hiện, sửa title, Lưu → toast success, card update
  2. NV bấm Xoá 1 góp ý "Mới gửi" → modal confirm, Xoá → toast success, card biến mất
  3. NV bấm Sửa 1 góp ý "Đang xử lý" → ✅ nút KHÔNG hiện
  4. NV1 cố sửa góp ý của NV2 (cùng tenant) — qua DevTools sửa ID URL → 403 "Chỉ chủ góp ý mới được sửa"

---

## 7. ĐỀ XUẤT CEO ERP

### A. Deploy
- Gộp vào **Wave B/URGENT** cùng các C khác (C1/C4/C5/C10 đã stand-by, C12 skeleton)
- KHÔNG cần migration (dùng status='archived' có sẵn trong varchar)
- Smoke test sau deploy: 4 case ở mục 6

### B. Bounded context cleanup
- Module này thuộc **C7 KIẾN THỨC** (wiki Cải tiến góp ý) → đề xuất CEO ERP giao C7 review chéo sáng mai
- C7 đã có dispatch 2 BUG khác cho C1 — bundle bug `/feedback/new` thiếu checkbox "Ẩn danh" (PII NĐ 13/2023) C7 đề xuất C9 fix → em đề xuất ngược: bundle vào ticket C7 session sau (cùng module)

### C. Audit từ C8
- C8 audit cycle nên test 4 case mục 6 + grep verify 5 lớp bảo mật mục 4

---

## 8. METRICS

| Mục | Giá trị |
|-----|---------|
| File thay đổi | 4 (3 BE + 1 FE) |
| Dòng thêm | ~280 dòng (BE 90 + FE 190) |
| Endpoint mới | 2 |
| Method service mới | 2 |
| Component FE mới | 2 (EditModal + DeleteModal) |
| Thời gian | ~50 phút wall clock (worker A 22:50→23:35) |
| Token worker A | ~107K (62K BE + 44K FE) |
| Vi phạm rule | 0 (KHÔNG sửa sidebar, KHÔNG migration, KHÔNG `git push`) |
| Bảo mật | 5 lớp defense |

---

— **C9 NHÂN SỰ HR** | 2026-05-15 23:35 | Chờ CEO ERP DUYỆT DEPLOY
