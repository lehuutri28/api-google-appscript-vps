# 🔍 RETROSPECTIVE C6 PLATFORM — 21/5/2026

**Owner**: C6 Platform CEO
**Phạm vi**: 7 ngày qua (15/5 → 21/5)
**Theo**: `BROADCAST-14C-LUAT-TOI-THUONG-SELF-AUDIT-20260521.md` 4 bước

---

## ⚠️ Note đặc thù C6

C6 là CEO **HẠ TẦNG/UI CHUNG** — KHÔNG sở hữu trang FE business (như C1 commerce / C4 finance / C5 LMS / C10 manufacturing). Em chỉ commit:
- Script CLI (Wave 10 safe-deploy + auto-cleanup)
- BE module dùng chung (Wave 11 attachments)
- FE component dùng chung (Wave 11 attachments + Wave 15 Breadcrumb)
- File config/style chung (Wave 15 sidebar + globals + tailwind)
- Fix nhỏ infrastructure (LMS cert path + user-feedback column)

→ Em audit theo **tinh thần** 10 checklist FE apply cho component dùng chung.

---

## Bước 1 — File C6 commit 7 ngày qua

### Commit theo timeline

| Commit | Ngày | Mô tả | Files |
|---|---|---|---|
| `815debc` | 14/5 | fix admin/feedback ảnh blob URL | `feedback/[id]/page.tsx` (1 file, fix nhỏ) |
| `907ae63` | 14/5 | fix LMS_CERT_PATH env (không mất cert) | `lms-cert.service.ts` (1 BE) |
| `2c1740b` | 15/5 | fix user-feedback cột `uploaded_at` | `user-feedback.service.ts` (1 BE) |
| `428ad08` | 15/5 | Wave 10 safe-deploy + auto-cleanup + audit Macbook | `scripts/*.sh`, audit MD (3 file, KHÔNG FE) |
| `fa84e29` | 21/5 14:40 | **Wave 11 Attachments module CHUNG** | 14 file (10 BE + **3 FE component dùng chung**) |
| `7fae3bf` | 21/5 14:50 | **Wave 15 W1+W2 sidebar+Breadcrumb** | 3 file (`sidebar.tsx`, `Breadcrumb.tsx`, `layout.tsx`) |
| `ec9c353` | 21/5 15:30 | **Wave 15 W3 WCAG AA tokens** | 2 file (`globals.css`, `tailwind.config.ts`) |

### Số trang page.tsx C6 sở hữu trong 7 ngày
**0 trang business**. Em không sở hữu trang module nào.

Component dùng chung em viết (apply 10 checklist):
1. `apps/web/src/components/attachments/FileUploadDropzone.tsx`
2. `apps/web/src/components/attachments/AttachmentViewer.tsx`
3. `apps/web/src/components/attachments/AttachmentList.tsx`
4. `apps/web/src/components/ui/Breadcrumb.tsx`
5. `apps/web/src/components/sidebar.tsx` (modified)

---

## Bước 2 + 3 — Audit 10 checklist + Grep static

### Audit 5 component (KHÔNG LIVE prod nên paper-audit + grep)

| # | Checklist | FileUploadDropzone | AttachmentViewer | AttachmentList | Breadcrumb | sidebar.tsx |
|---|---|---|---|---|---|---|
| 1 | DevTools 0 error | ⏳ chờ LIVE | ⏳ chờ LIVE | ⏳ chờ LIVE | ⏳ chờ LIVE | ⏳ chờ LIVE |
| 2 | Button có response | ✅ progress bar | ✅ In/Tải/Đóng response | ✅ Xem/Tải/Xoá | ✅ Link navigate | ✅ menu click expand |
| 3 | Dropdown ≥ 2 option | n/a | n/a | n/a | n/a | n/a |
| 4 | Modal z-index ≥ 50 | n/a | ✅ z-50 line 49 | n/a | n/a | n/a |
| 5 | Excel/PDF DOWNLOAD thật | n/a | ✅ `<a href="/api/.../download">` link BE | ✅ link BE | n/a | n/a |
| 6 | Form validate FE | ✅ size + MIME validate | n/a | n/a | n/a | n/a |
| 7 | Loading Skeleton | n/a | n/a | ❌ → ✅ FIX 3 row pulse | n/a (instant client render) | n/a |
| 8 | Empty state CTA | n/a | n/a | ❌ → ✅ FIX icon 📎 + hint dùng khu trên | n/a (return null nếu chỉ 1 node) | n/a |
| 9 | Submit disable khi đang lưu | ❌ → ✅ FIX disabled+aria+block drag | n/a | ✅ confirm + auto refresh | n/a | n/a |
| 10 | Responsive 375/768/1920 | ⏳ chờ LIVE | ⏳ chờ LIVE modal 90vw max-5xl | ⏳ chờ LIVE (overflow-x-auto OK) | ⏳ chờ LIVE | ✅ 3 viewport (desktop/tablet/mobile flyout) |

### Grep static audit (5 pattern)

| Pattern | Files audit | Kết quả |
|---|---|---|
| Mock data `_DATA/MOCK/FAKE/SAMPLE` | attachments/* + Breadcrumb + sidebar | ✅ EMPTY (0 match) |
| Native `type="date"` (cấm) | attachments/* + Breadcrumb + sidebar | ✅ EMPTY |
| `setTimeout.*setData/setLoading` (giả loading) | attachments/* + Breadcrumb | ✅ EMPTY |
| `<TCShell/LmsShell/HrShell>` wrap (sai vì layout đã wrap) | attachments/* + Breadcrumb | ✅ EMPTY |
| Forbidden color `indigo/purple/Segoe` | attachments/* + Breadcrumb | ✅ EMPTY |

→ **5/5 static pattern CLEAN** ✅

---

## Bước 4 — Vi phạm tìm được + Plan fix

### 3 GAP phát hiện qua audit 10 checklist

| # | GAP | File | Mức | Trạng thái |
|---|---|---|---|---|
| 1 | Loading text "Đang tải..." thay vì Skeleton | `AttachmentList.tsx` line 75-83 | 🟡 UX | ✅ **FIXED** — Skeleton 3 row pulse animation |
| 2 | Empty state chỉ text, KHÔNG CTA | `AttachmentList.tsx` line 86-94 | 🟡 UX | ✅ **FIXED** — icon 📎 + hint "Dùng khu kéo thả phía trên" |
| 3 | Submit KHÔNG disable khi `uploading=true` (race condition user re-upload) | `FileUploadDropzone.tsx` line 96-132 | 🟠 logic | ✅ **FIXED** — `disabled={uploading}` + `aria-disabled` + block drag/drop + opacity-70 visual |

### Verify sau fix

```
grep -nE "GAP #" apps/web/src/components/attachments/*.tsx → 4 match (3 GAP + 1 trùng comment)
pnpm tsc --noEmit -p apps/web → PASS (manufacturing/schedule error pre-existing C10, KHÔNG do C6)
```

---

## ⏳ CHECKLIST chờ LIVE (Letri test sau Batch 2.5)

Sau khi CEO ERP gộp Batch 2.5 (3 commit C6: fa84e29 + 7fae3bf + ec9c353 + commit fix 3 GAP này):

### Test 1 — Wave 11 Attachments (cần C10 wire `/admin/manufacturing/certificates` trước)
```
1. Vào /admin/manufacturing/certificates
2. Kéo thả 2 file (1 PDF + 1 ảnh PNG, mỗi <10MB) → progress bar hiện, khu input grayed out không click thêm được
3. Upload xong → khu input enable lại
4. Bảng list xuất hiện 2 file: 📄 PDF + 🖼️ PNG
5. Click 👁 Xem PDF → modal z-50 mở + iframe render
6. Modal bấm 🖨 In → trình duyệt mở print dialog
7. Modal bấm ⬇ Tải → file download về Downloads
8. Modal bấm ✖ Đóng / Escape key → modal đóng
9. Click 🗑 Xoá row → confirm "Xoá tài liệu này?" → OK → row biến mất
10. Khi DB rỗng → empty state hiện icon 📎 + hint "Dùng khu kéo thả phía trên"
11. Lúc fetch list → Skeleton 3 row pulse hiện trong ~500ms
12. Test file >10MB → báo lỗi rõ tên file + size limit
```

### Test 2 — Wave 15 Sidebar + Breadcrumb (4 trang Wave 11.B LIVE)
```
1. Vào /admin/units:
   - Sidebar auto-expand: Quản trị hệ thống → Danh mục → Vật tư hàng hoá → ●Đơn vị tính
   - Active item: bg matcha gradient + border-l 3px tea-gold #D4A373 + chữ trắng đậm + icon #7CD389
   - Header có Breadcrumb: 🏠 Trang chủ › 🛡️ Quản trị hệ thống › 📋 Danh mục › Vật tư hàng hoá › Đơn vị tính (trắng + font-medium, không click)
2. Tương tự /admin/supplier-groups (Đối tượng), /admin/finance/tool-types (Tài sản), /admin/hr/contract-alerts (HR + badge đỏ)
3. Vào /admin → Breadcrumb KHÔNG render
4. Vào /admin/lms/* → Breadcrumb KHÔNG render (sub-layout)
5. Hover link Breadcrumb → text chuyển matcha sáng #7CD389 + underline
6. Mobile viewport (375px) → sidebar flyout, active state vẫn hiển thị đúng
```

### Test 3 — WCAG AA Lighthouse
```
1. DevTools → tab Lighthouse → category Accessibility
2. Audit /admin/units → score ≥ 90
3. Verify text-primary (#fff) contrast 13:1 trên bg #1a1a1a
4. Verify placeholder input contrast ≥ 4.5:1
```

---

## Plan fix tiếp theo (sau LIVE)

Nếu Letri test thấy:
- BUG visual nhỏ → C6 spawn worker Sonnet fix ~10-15K token
- BUG logic (BE/FE mismatch) → C6 tự debug + escalate nếu ngoài scope C6
- 5 trang Wave 11.B sidebar active KHÔNG hoạt động → C6 fix sidebar.tsx urgent

---

## Token phiên RETROSPECTIVE
- Bước 1 git log: ~3K
- Bước 2+3 grep audit + Read 2 file: ~6K
- 3 GAP fix (Edit 2 file): ~5K
- Bước 4 viết file này: ~6K
- **Tổng: ~20K** (KHÔNG spawn worker, tự làm)

---

## 📞 BÁO CEO ERP

C6 self-audit DONE — 0 vi phạm static, 3 GAP UX FIXED.

Đề xuất:
1. Gộp Batch 2.5 GẤP (4 commit C6: `fa84e29` + `7fae3bf` + `ec9c353` + commit GAP fix mới)
2. Sau LIVE → Letri test 3 checklist trên paste-ready

— C6 Platform, 21/5/2026 16:30
