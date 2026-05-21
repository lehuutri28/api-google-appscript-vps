# 📎 BRIEF C10 — Wire Attachment vào form Hồ sơ chứng nhận

**Ngày**: 21/5/2026 14:50
**Tham chiếu**: `c6-platform/BRIEF-C6-ATTACHMENTS-MODULE-CHUNG-20260521.md` (C6 build infra trước, C10 reuse)
**Trigger**: Letri screenshot `/admin/manufacturing/certificates` → modal "Thêm hồ sơ chứng nhận" hiện chỉ có Link file (URL) text → muốn upload file thật + xem/in liền
**Mức**: 🟠 P1 — sau khi C6 xong + 7 P0 SX xong

---

## ⚠️ THỨ TỰ ƯU TIÊN C10

1. **Wave 12 fix 7 P0 SX** (DUYET 14:35 — đang chạy) — XONG TRƯỚC
2. **Wave 13 wire Attachment** (file này) — sau khi P0 DONE + C6 attachments module LIVE
3. **Wave 14 Mua hàng/Procurement** — DEFER chờ Letri chốt C17 mới

---

## 🎯 SCOPE — 1 worker FE Sonnet (~25K, 1.5h)

### File MOD: `apps/web/src/app/(dashboard)/admin/manufacturing/certificates/page.tsx`

#### 1. Modal "Thêm hồ sơ chứng nhận" — thay text input → drag-drop file

**TRƯỚC** (hiện tại):
```tsx
<label>Link file (URL PDF / Drive)</label>
<input type="text" placeholder="https://..." />
```

**SAU**:
```tsx
import { FileUploadDropzone } from '@/components/attachments/FileUploadDropzone';

<label>Tài liệu đính kèm</label>
<FileUploadDropzone
  entityType="manufacturing_certificate"
  entityId={certificateId}  // ⚠️ Lưu ý: cần tạo certificate record TRƯỚC mới có id để gắn file
  category="license"          // Giấy công bố / Kiểm nghiệm / HACCP / ISO
  accept="application/pdf,image/*"
  multiple={true}             // Có thể upload nhiều file 1 lần
  maxSize={10 * 1024 * 1024}  // 10MB
  onUploaded={(att) => {
    setAttachments(prev => [...prev, att]);
    toast.success(`Đã tải ${att.original_name}`);
  }}
/>

{/* Danh sách file đã upload */}
<AttachmentList
  entityType="manufacturing_certificate"
  entityId={certificateId}
  editable={true}
/>
```

#### 2. Workflow tạo certificate mới

Hiện tại có thể là: 1 lần submit modal → tạo record. Cần đổi thành:

**Cách 1** (em đề xuất — đơn giản):
- User điền form → bấm "Lưu" → BE tạo certificate record → trả về `id`
- FE redirect sang trang chi tiết `/admin/manufacturing/certificates/<id>` 
- Trang chi tiết có khu FileUploadDropzone → user upload file
- Nút "Hoàn tất" → đóng

**Cách 2** (phức tạp hơn — nếu Letri muốn 1 modal):
- Modal có 2 bước: Step 1 nhập info → Step 2 upload file
- Bước 1 submit → tạo record draft → có id
- Bước 2 dùng id để upload file
- Bước 3 confirm → đổi status draft → active

→ C10 chọn Cách 1 cho nhanh. Cách 2 defer.

#### 3. Bảng danh sách hồ sơ — thêm 3 nút mỗi dòng

Hiện tại: cột "Thao tác" chỉ có Sửa/Xoá.

**Thêm**:
- 👁 **Xem** → mở `<AttachmentViewer>` modal full-screen (PDF iframe + Image)
- 🖨 **In** → mở modal → tự động trigger `window.print()` ngay
- ⬇ **Tải** → download file gốc

```tsx
<Button onClick={() => setViewing(cert.attachments[0]?.id)}>
  <Eye className="w-4 h-4" /> Xem
</Button>
<Button onClick={() => handlePrint(cert.attachments[0]?.id)}>
  <Printer className="w-4 h-4" /> In
</Button>
<Button onClick={() => handleDownload(cert.attachments[0]?.id)}>
  <Download className="w-4 h-4" /> Tải
</Button>
```

⚠️ Lưu ý: 1 hồ sơ có thể có nhiều file (giấy gốc + ảnh phụ). Nếu nhiều file → hiện dropdown "Xem file nào":
```
👁 Xem ▼
  ├─ Giay-cong-bo-2026.pdf
  ├─ Bao-cao-kiem-nghiem.pdf
  └─ Anh-san-pham.jpg
```

#### 4. DB schema MOD (KHÔNG cần migration mới — dùng polymorphic)

Bảng `manufacturing_certificates` đã có. Liên kết với `attachments` qua:
- `attachments.entity_type = 'manufacturing_certificate'`
- `attachments.entity_id = manufacturing_certificates.id`

→ KHÔNG cần thêm cột FK. Query attachments riêng qua API:
```typescript
const atts = await fetch(`/api/attachments?entity_type=manufacturing_certificate&entity_id=${cert.id}`);
```

#### 5. Xoá field cũ "link_url" (nếu có)

Trong bảng `manufacturing_certificates`, nếu có cột `file_url` (text URL cũ) — **KHÔNG xoá** (rule memory `feedback_no_delete_archive_only.md` — chỉ archive).

→ FE bỏ render field này. BE giữ cột (có thể null), data cũ vẫn truy cập được nếu cần.

---

## 📋 Constraints

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add apps/web/src/app/(dashboard)/admin/manufacturing/certificates/page.tsx` cụ thể
3. `pnpm tsc --noEmit -p apps/web` PASS
4. KHÔNG `git push` — CEO ERP gộp Batch 2.5 (sau C6 + 7 P0 SX)
5. Style Crystal Glass — matcha bg, tea-gold accent
6. Verify component path đúng sau C6 build (đường dẫn import `@/components/attachments/*`)
7. Test với 3 loại file: PDF + PNG + JPG

---

## ✅ ACCEPTANCE

1. ✅ Mở modal "Thêm hồ sơ chứng nhận" → KHÔNG còn ô "Link file (URL)" text
2. ✅ Thấy khu kéo thả file matcha — kéo PDF vào → upload với progress bar → toast "Đã tải"
3. ✅ Submit modal → record tạo + file lưu vào DB + storage
4. ✅ Quay lại bảng danh sách → dòng mới hiện 3 nút **👁 Xem / 🖨 In / ⬇ Tải**
5. ✅ Click 👁 → mở modal full-screen → PDF render OK (Chrome PDF viewer)
6. ✅ Click 🖨 → trình duyệt mở print dialog → in được
7. ✅ Upload nhiều file 1 lúc → đồng thời upload + progress riêng từng file
8. ✅ Upload file > 10MB → toast lỗi "File quá lớn"
9. ✅ Upload file không phải PDF/Image → toast lỗi "Loại file không hỗ trợ"
10. ✅ tsc PASS

---

## ⏰ ETA

1 worker FE Sonnet, **~1.5h** sau khi C6 attachments module LIVE.

Báo TASK-LOG `[HHMM] CERTIFICATES WIRE ATTACHMENT DONE`.

---

## 🔗 Sau khi C10 xong → 9 C khác lần lượt reuse

Pattern reuse cho C khác (mỗi C ~30 phút):
1. Import 3 component: `<FileUploadDropzone>`, `<AttachmentList>`, `<AttachmentViewer>`
2. Pass props `entityType` (vd 'cashbook_entry') + `entityId`
3. Tự động hoạt động (component xử lý hết)

C khác cần làm:
- C4 — `cashbook_entry` (Phiếu Thu/Chi đính kèm hoá đơn NCC) + `asset` (TSCĐ scan)
- C9 — `hr_employee` (HĐ lao động + CMND scan)
- C7 — `improvement_request` (ảnh lỗi + PDF báo cáo)
- C1 — `product` (ảnh SP + spec sheet)
- C5 — `lms_deposit` (biên lai cọc)
- C16 — `audit_log` (file đính kèm nếu cần)
- C11 — `marketing_campaign` (ảnh chiến dịch + creative brief)
- Wave 14 — `goods_receipt`, `purchase_invoice`, `purchase_contract` (HĐĐT + biên bản giao nhận)

---

— CEO ERP, 21/5/2026 14:50
