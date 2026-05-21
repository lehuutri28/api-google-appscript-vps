# 📎 BRIEF C6 — Module ATTACHMENTS chung cho TOÀN ERP

**Ngày**: 21/5/2026 14:45
**Trigger**: Letri yêu cầu thêm tài liệu hồ sơ (file PDF + hình) → lưu DB → mở ra in liền (screenshot trang `/admin/manufacturing/certificates`)
**Mức**: 🟠 P1 — chuẩn hạ tầng lâu dài (18+ chỗ ERP sẽ reuse)

---

## 🎯 SCOPE — 2 worker spawn parallel

### Worker BE — `attachments` module (1 worker Sonnet, ~40K, 2h)

#### Migration 0220 (số tiếp theo sau C4 Wave 13 = 0218)

```sql
CREATE TABLE IF NOT EXISTS attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  
  -- Generic polymorphic relation
  entity_type VARCHAR(50) NOT NULL,  -- 'manufacturing_certificate' | 'hr_employee' | 'cashbook_entry' | 'goods_receipt' | ...
  entity_id UUID NOT NULL,
  
  -- File metadata
  original_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,      -- /opt/pos-system/uploads/<entity_type>/<entity_id>/<uuid>.<ext>
  file_size BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,       -- 'application/pdf' | 'image/png' | 'image/jpeg' | ...
  
  -- Categorization
  category VARCHAR(50),                  -- 'invoice' | 'contract' | 'photo' | 'spec' | 'license' | 'other'
  description TEXT,
  
  -- Audit
  uploaded_by UUID REFERENCES users(id),
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  deleted_at TIMESTAMP WITH TIME ZONE,
  deleted_by UUID
);

CREATE INDEX IF NOT EXISTS idx_attachments_entity
  ON attachments(tenant_id, entity_type, entity_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_attachments_uploaded_at
  ON attachments(tenant_id, uploaded_at DESC);

COMMENT ON TABLE attachments IS
  '0220 C6 Platform — Module attachments chung cho toàn ERP. Polymorphic entity_type+entity_id link với mọi bảng (manufacturing_certificates, hr_employees, cashbook_entries, ...).';
```

+ file down `0220_attachments_down.sql`: DROP TABLE attachments CASCADE.

#### BE module `apps/api/src/modules/attachments/`

```typescript
// attachments.module.ts
@Module({
  imports: [MulterModule.register({
    storage: diskStorage({
      destination: (req, file, cb) => {
        const dir = `/opt/pos-system/uploads/${req.body.entity_type}/${req.body.entity_id}`;
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
      },
      filename: (req, file, cb) => {
        const uuid = randomUUID();
        const ext = path.extname(file.originalname);
        cb(null, `${uuid}${ext}`);
      },
    }),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    fileFilter: (req, file, cb) => {
      const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 
                       'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                       'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
      cb(null, allowed.includes(file.mimetype));
    },
  })],
  controllers: [AttachmentsController],
  providers: [AttachmentsService],
  exports: [AttachmentsService],  // Cho module khác inject
})
```

```typescript
// attachments.controller.ts
@Controller('attachments')
export class AttachmentsController {
  // POST /api/attachments — upload (multipart, max 10MB)
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  upload(@UploadedFile() file, @Body() dto: UploadAttachmentDto, @Req() req) {
    return this.service.upload(req.user.tenantId, dto.entity_type, dto.entity_id, file, dto.category, dto.description, req.user.id);
  }
  
  // GET /api/attachments?entity_type=&entity_id= — list
  @Get()
  list(@Query() q: ListAttachmentDto, @Req() req) {
    return this.service.list(req.user.tenantId, q.entity_type, q.entity_id);
  }
  
  // GET /api/attachments/:id/download — download (stream file)
  @Get(':id/download')
  async download(@Param('id') id, @Res() res, @Req() req) {
    const att = await this.service.findOne(req.user.tenantId, id);
    res.set({
      'Content-Type': att.mime_type,
      'Content-Disposition': `inline; filename="${encodeURIComponent(att.original_name)}"`,
    });
    fs.createReadStream(att.file_path).pipe(res);
  }
  
  // GET /api/attachments/:id/preview — preview (cho PDF + image)
  // Trả file inline → browser tự render PDF (chrome có PDF viewer) hoặc img
  @Get(':id/preview')
  preview(@Param('id') id, @Res() res, @Req() req) {
    return this.download(id, res, req);  // Cùng logic, inline
  }
  
  // DELETE /api/attachments/:id — soft delete
  @Delete(':id')
  delete(@Param('id') id, @Req() req) {
    return this.service.softDelete(req.user.tenantId, id, req.user.id);
  }
}
```

```typescript
// attachments.service.ts
export class AttachmentsService {
  async upload(tenantId, entityType, entityId, file, category, description, userId) {
    // Insert DB record
    // Return attachment với URL preview
  }
  
  async list(tenantId, entityType, entityId) {
    // SELECT * FROM attachments WHERE tenant_id=? AND entity_type=? AND entity_id=? AND deleted_at IS NULL
    // ORDER BY uploaded_at DESC
  }
  
  async findOne(tenantId, id) { ... }
  async softDelete(tenantId, id, userId) {
    // UPDATE attachments SET deleted_at=now(), deleted_by=? WHERE id=?
    // KHÔNG xoá file vật lý (giữ cho audit)
  }
}
```

#### RBAC
- `attachments.upload` — bất cứ ai có quyền edit module gốc
- `attachments.download` — bất cứ ai có quyền view module gốc
- `attachments.delete` — admin hoặc người upload

---

### Worker FE — 3 component dùng chung (1 worker Sonnet, ~40K, 2h)

#### 1. `<FileUploadDropzone>` — khu kéo thả file

`apps/web/src/components/attachments/FileUploadDropzone.tsx`

```tsx
interface Props {
  entityType: string;      // 'manufacturing_certificate' | ...
  entityId: string;
  category?: string;       // 'invoice' | 'photo' | ...
  multiple?: boolean;
  maxSize?: number;        // default 10MB
  accept?: string;         // default 'application/pdf,image/*'
  onUploaded?: (att: Attachment) => void;
}

export function FileUploadDropzone({ entityType, entityId, ... }: Props) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const handleDrop = async (files: File[]) => {
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('entity_type', entityType);
      formData.append('entity_id', entityId);
      if (category) formData.append('category', category);
      
      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) setProgress((e.loaded / e.total) * 100);
      });
      // POST + parse response → onUploaded(att)
    }
  };
  
  return (
    <div className="border-2 border-dashed border-matcha-300 rounded-lg p-6 hover:bg-matcha-50">
      {/* Drag & drop area */}
      {/* Or click to browse */}
      {uploading && <ProgressBar value={progress} />}
    </div>
  );
}
```

Style: Crystal Glass (matcha border + tea-gold hover).

#### 2. `<AttachmentViewer>` — xem trước PDF / Image

`apps/web/src/components/attachments/AttachmentViewer.tsx`

```tsx
interface Props {
  attachmentId: string;
  open: boolean;
  onClose: () => void;
}

export function AttachmentViewer({ attachmentId, open, onClose }: Props) {
  // Fetch GET /api/attachments/:id (lấy metadata)
  // Render dựa trên mime_type:
  // - PDF: <iframe src={`/api/attachments/${id}/preview`} className="w-full h-full" />
  //        + nút "🖨 In" → iframe.contentWindow.print()
  // - Image: <img src={`/api/attachments/${id}/preview`} className="max-w-full" />
  //          + nút "🖨 In" → window.open + window.print()
  // - Office (docx/xlsx): nút "⬇ Tải về để xem" (browser không preview được)
  
  return (
    <Dialog open={open} onClose={onClose} className="max-w-5xl">
      <DialogHeader>
        <h3>{att?.original_name}</h3>
        <div>
          <Button onClick={handlePrint}>🖨 In</Button>
          <Button onClick={handleDownload}>⬇ Tải xuống</Button>
          <Button onClick={onClose}>✖ Đóng</Button>
        </div>
      </DialogHeader>
      <DialogBody className="h-[80vh]">
        {/* Render PDF/Image/Office tuỳ mime_type */}
      </DialogBody>
    </Dialog>
  );
}
```

#### 3. `<AttachmentList>` — bảng danh sách file

`apps/web/src/components/attachments/AttachmentList.tsx`

```tsx
interface Props {
  entityType: string;
  entityId: string;
  editable?: boolean;  // true = hiện nút Xoá
}

export function AttachmentList({ entityType, entityId, editable }: Props) {
  // Fetch GET /api/attachments?entity_type=&entity_id=
  // Render table:
  //   Icon (PDF/IMG/...) | Tên gốc | Kích thước | Loại | Ngày upload | Người upload | Action
  // Action: [👁 Xem] [🖨 In] [⬇ Tải] [🗑 Xoá nếu editable]
  // Click 👁 → mở <AttachmentViewer />
  
  return (
    <div>
      {attachments.length === 0 ? (
        <EmptyState title="Chưa có tài liệu đính kèm" />
      ) : (
        <table>...</table>
      )}
    </div>
  );
}
```

---

## 📋 Constraints

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — KHÔNG `git add .`
3. `pnpm tsc --noEmit` PASS API + Web
4. Migration **0220** (sau C4 Wave 13 = 0218). Verify trước commit: `ls apps/api/src/database/migrations/02* | tail -5`
5. KHÔNG `git push` — CEO ERP gộp Batch 2.5 deploy
6. Storage path: `/opt/pos-system/uploads/<entity_type>/<entity_id>/<uuid>.<ext>` (KHÔNG để file thật rỉ ra public)
7. File limit: 10MB (rule chống DoS)
8. Soft delete (giữ file để audit)
9. RBAC: gate `attachments.upload/download/delete` qua middleware

---

## ✅ ACCEPTANCE

### BE
```bash
# 1. Upload file
curl -X POST /api/attachments \
  -H "Authorization: Bearer <token>" \
  -F "file=@test.pdf" \
  -F "entity_type=manufacturing_certificate" \
  -F "entity_id=<uuid>"
# Response: { id, file_path, mime_type: 'application/pdf', original_name: 'test.pdf', ... }

# 2. List
curl /api/attachments?entity_type=manufacturing_certificate&entity_id=<uuid>
# Response: [{...}, {...}]

# 3. Preview (PDF browser tự render)
curl /api/attachments/<id>/preview
# Response: <PDF binary>, Content-Type: application/pdf, Content-Disposition: inline

# 4. Delete (soft)
curl -X DELETE /api/attachments/<id>
# DB: deleted_at = now()

# 5. tsc PASS
pnpm tsc --noEmit -p apps/api
```

### FE
- ✅ `<FileUploadDropzone>` kéo thả 3 file PDF + 1 PNG → upload đồng thời với progress bar
- ✅ `<AttachmentList>` hiển thị 4 file vừa upload với icon đúng loại
- ✅ Click 👁 Xem PDF → mở modal full-screen → bấm 🖨 In → trình duyệt mở print dialog
- ✅ Click 👁 Xem Image → mở modal → bấm 🖨 In → print preview
- ✅ Click 🗑 Xoá → confirm → soft delete → row biến mất
- ✅ Style Crystal Glass + Be Vietnam Pro

---

## ⏰ ETA

| Phase | Worker | ETA | Token |
|---|---|---|---|
| BE | 1 worker Sonnet | 2h | 40K |
| FE | 1 worker Sonnet | 2h | 40K |

**Tổng**: ~2h wall-clock (parallel), 80K token.

---

## 📞 Sau khi xong

C6 báo TASK-LOG-20260521.md entry `[HHMM] ATTACHMENTS MODULE DONE — BE + FE component ready`.

CEO ERP gộp Batch 2.5 deploy → sau đó:
- **C10** wire vào form Hồ sơ chứng nhận `/admin/manufacturing/certificates` (brief riêng)
- **9 C khác** lần lượt reuse: C4 (Phiếu Thu/Chi), C9 (HR), C7 (Bảng nhận việc), C1 (SP), C5 (LMS cọc), C16 (admin), Wave 14 Procurement (C17), C11 (Marketing)

---

— CEO ERP, 21/5/2026 14:45 sau Letri duyệt Phương án A
