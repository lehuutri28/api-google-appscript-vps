# UI Design — Media Upload & Thư viện chứng từ
**Ngày:** 28/04/2026  
**Designer:** C9 UX (claude-sonnet-4-6)  
**Status:** MOCKUP READY — chờ CEO review trước khi giao dev

---

## Tổng quan 2 màn

| Màn | File | URL | Mục đích |
|-----|------|-----|----------|
| 05 | `mockups-20260428/05-payment-request-form.html` | `/admin/payment-requests/new` | Form tạo đề nghị thanh toán đầy đủ |
| 06 | `mockups-20260428/06-media-library.html` | `/admin/media` | Thư viện xem lại toàn bộ chứng từ |

---

## Màn 05 — Form Tạo đề nghị thanh toán

### Layout

```
┌─────────────────────────────────────────────────────────────┐
│ SIDEBAR (240px)  │  TOPBAR: breadcrumb + avatar            │
│                  ├─────────────────────────────────────────┤
│ > Tài chính      │  [ALERT] Tự động lưu nháp               │
│   > Đề nghị TT ← │                                          │
│                  │  [1] CARD: Thông tin cơ bản              │
│ > Chứng từ       │    [Loại chi: type-btn pills × 7]       │
│   > Thư viện ←   │    [Số tiền VND]  [Ngày dự kiến chi]   │
│                  │    [Chi nhánh]    [TK kế toán]          │
│                  │    [Lý do / Mô tả - full width]         │
│                  │                                          │
│                  │  CARD: Người nhận                        │
│                  │    [toggle: NCC / Thủ công]              │
│                  │    [search NCC → dropdown]               │
│                  │    hoặc [form thủ công 4 field]          │
│                  │                                          │
│                  │  [2] CARD: Đính kèm chứng từ             │
│                  │    [DROP ZONE dashed]                    │
│                  │    [FileItem × N: thumb + compress stats]│
│                  │    [Upload stats: Tổng N file = X MB]   │
│                  │                                          │
│                  │  [3] CARD: Quy trình duyệt (preview)    │
│                  │    [step: Tạo ✅]                        │
│                  │    [step: QL CN ⏳]                      │
│                  │    [step: KTT ⚡ conditional]            │
│                  ├─────────────────────────────────────────┤
│                  │ STICKY FOOTER: Huỷ | Lưu nháp | Gửi ▶ │
└─────────────────────────────────────────────────────────────┘
```

### Luồng upload file (client-side)

```
User chọn file(s)
     ↓
Check MIME type (accept: jpg/jpeg/png/pdf/heic)
     ↓
Nếu là HEIC → heic2any → Blob JPEG
     ↓
Nếu là ảnh → browser-image-compression
  { quality: 0.75, maxWidthOrHeight: 1920, useWebWorker: true }
     ↓
Hiển thị progress bar
     ↓
Hiển thị "Trước: 5.2MB → Sau: 382KB (tiết kiệm 93%)"
     ↓
POST /api/media/bulk-upload → { ids[], urls[] }
     ↓
Lưu attachment_ids[] vào state form
```

### Workflow động theo số tiền

| Điều kiện | Bước duyệt |
|-----------|-----------|
| ≤ 5.000.000 VND | Tạo → Quản lý CN → Kế toán chi |
| > 5.000.000 VND | Tạo → Quản lý CN → **Kế toán trưởng** → Kế toán chi |

Hiển thị realtime khi user gõ số tiền: cập nhật workflow preview ngay lập tức.

### Người nhận — 2 mode

**Mode A: Chọn NCC** (mặc định)
- Search async `GET /api/suppliers?q=<keyword>`
- Dropdown hiển thị: tên, ngân hàng, số TK, chi nhánh ngân hàng
- Sau chọn: hiện card xác nhận + badge "Đã xác minh"

**Mode B: Nhập thủ công**
- 4 fields: Tên người nhận, Số TK, Ngân hàng, Chi nhánh NH
- Warning "Chưa được xác minh — kế toán sẽ kiểm tra"
- Lưu vào `manual_bank_info: jsonb` thay vì `supplier_id`

---

## Màn 06 — Thư viện chứng từ (/admin/media)

### Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ SIDEBAR    │  TOPBAR: "Thư viện chứng từ" + [Upload mới] + [ZIP]   │
│            ├──────────────────────────────────────────────────────┤
│            │  STATS (4 cards): files | storage+bar | PR | monthly  │
│            │                                                         │
│            │  FILTER BAR:                                            │
│            │   [search tên file]  [Ảnh/PDF/Excel/Khác chips]       │
│            │   [doc type select] [date→date] [user] [size chips]   │
│            │                                                         │
│            │  TOOLBAR: "48/342 file" + sort + [⊞][☰] view toggle   │
│            │                                                         │
│            │  BULK BAR (khi chọn ≥1 file)                           │
│            │   "✅ 3 file đã chọn" [ZIP] [Gắn phiếu] [Xoá]        │
│            │                                                         │
│            │  GRID / LIST (toggle)                                   │
│            │   Grid: 180×180 thumb, hover overlay, multi-select     │
│            │   List: bảng (thumb|name|type|phiếu|user|date|size)   │
│            │                                                         │
│            │  PAGINATION                                             │
└────────────┴─────────────────────────────────────────────────────────┘
                                          ┌──────────────────────────┐
                                          │ DRAWER (380px)           │
                                          │  Preview (img/pdf)       │
                                          │  Metadata table          │
                                          │  Phiếu liên quan (links) │
                                          │  [Tải về] [Copy link]    │
                                          │  [Xoá (soft-delete)]     │
                                          └──────────────────────────┘
```

### Filter spec

| Filter | Giá trị | Query param |
|--------|---------|-------------|
| Loại file | Tất cả / Ảnh / PDF / Excel / Khác | `type=image\|pdf\|excel\|other` |
| Loại chứng từ | Đề nghị TT / Hoá đơn NCC / Phiếu nhập / QC / Hồ sơ NL / Khác | `entity_type=payment_request\|...` |
| Ngày upload | date range | `from=YYYY-MM-DD&to=YYYY-MM-DD` |
| Người upload | dropdown users | `uploaded_by=<uuid>` |
| Kích cỡ | Nhỏ <1MB / Vừa 1-5MB / Lớn >5MB | `size=small\|medium\|large` |
| Search | tên file | `q=<keyword>` |

### Drawer — chi tiết file

Mở khi click vào thumbnail hoặc row trong list:
- **Preview:** ảnh → img tag (zoom on click); PDF → placeholder icon + "Mở tab mới"
- **Metadata:** tên, MIME type, kích cỡ (gốc + sau nén), dimension, upload time, người upload, thiết bị
- **Phiếu liên quan:** query `GET /api/media/:id/related-docs` → list link click được
- **Actions:** Tải về (pre-signed URL), Sao chép link, Xoá

---

## API Endpoints

### Đã có

| Method | Path | Ghi chú |
|--------|------|---------|
| POST | `/api/media/upload` | Single file upload |
| POST | `/api/media/bulk-upload` | Multi file upload, trả `[{id, url, thumbnail_url, size, mime_type}]` |
| GET | `/api/media` | List + filter |
| GET | `/api/media/stats` | Thống kê storage |
| GET | `/api/media/:id` | Chi tiết 1 file |
| GET | `/api/suppliers?q=` | Search NCC cho Màn 05 |
| POST | `/api/payment-requests` | Tạo phiếu, body gồm `attachment_ids[]` |

### Cần thêm mới

| Method | Path | Body / Response | Ghi chú |
|--------|------|----------------|---------|
| DELETE | `/api/media/:id` | — | Soft-delete + audit log |
| DELETE | `/api/media/bulk` | `{ ids: [] }` | Bulk soft-delete |
| GET | `/api/media/:id/related-docs` | `[{entity_type, entity_id, code, description, status}]` | Phiếu liên quan |
| POST | `/api/media/:id/link` | `{ entity_type, entity_id }` | Gắn media vào phiếu khác |
| POST | `/api/media/bulk-download` | `{ ids: [] }` → `{ zip_url, expires_at }` | ZIP download (pre-signed) |
| PATCH | `/api/media/:id/restore` | — | Khôi phục soft-deleted (admin only) |

---

## DB Schema mới cần tạo

### Table: `media_links` (mới hoàn toàn)

```sql
CREATE TABLE media_links (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id      UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  entity_type   TEXT NOT NULL,  -- 'payment_request' | 'purchase_order' | 'qc_report' | 'nl_record' | ...
  entity_id     UUID NOT NULL,
  linked_by     UUID NOT NULL REFERENCES users(id),
  linked_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (media_id, entity_type, entity_id)
);

CREATE INDEX idx_media_links_entity ON media_links(entity_type, entity_id);
CREATE INDEX idx_media_links_media ON media_links(media_id);
```

Lý do tách bảng: 1 file chứng từ có thể gắn vào nhiều phiếu khác nhau (VD: hợp đồng gắn cả PR lẫn phiếu nhập kho).

### Table: `media_audit_log` (mới hoàn toàn)

```sql
CREATE TABLE media_audit_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id      UUID NOT NULL REFERENCES media(id),
  action        TEXT NOT NULL,  -- 'view' | 'download' | 'delete' | 'restore' | 'link' | 'unlink'
  performed_by  UUID NOT NULL REFERENCES users(id),
  detail        JSONB,          -- { entity_type, entity_id, reason, old_value, ... }
  ip_address    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_media_audit_media ON media_audit_log(media_id);
CREATE INDEX idx_media_audit_user ON media_audit_log(performed_by);
```

### Table: `media` — cần thêm cột (nếu chưa có)

```sql
ALTER TABLE media ADD COLUMN IF NOT EXISTS orig_size_bytes BIGINT;
ALTER TABLE media ADD COLUMN IF NOT EXISTS width INT;
ALTER TABLE media ADD COLUMN IF NOT EXISTS height INT;
ALTER TABLE media ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE media ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id);
ALTER TABLE media ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id);
```

---

## RBAC / Security

| Action | Ai được phép |
|--------|-------------|
| Upload | Mọi user đã login |
| Xem danh sách | User thấy file của CN mình + file gắn phiếu mình có quyền |
| Xem tất cả | ADMIN, KT_CHIEF |
| Xoá | Soft-delete only. ADMIN, hoặc người upload (trong 24h đầu) |
| Xoá hàng loạt | ADMIN only |
| Restore | ADMIN only |
| Xem file NL bí mật | Role `is_nl_access = true` (KHÔNG public cho STAFF/POS) |
| Download pre-signed URL | Expire 15 phút |
| ZIP download | Max 500MB/request |

Audit log ghi cho mọi action: view, download, delete, link, unlink.

---

## Client-side Image Compression

Thư viện cần cài:
- `browser-image-compression` — nén JPG/PNG
- `heic2any` — convert HEIC → JPEG blob trước khi nén

Config chuẩn:
```js
// Đối với ảnh (JPG/PNG/HEIC→JPEG)
const options = {
  maxSizeMB: 10,           // limit trước khi nén
  maxWidthOrHeight: 1920,  // giữ aspect ratio
  useWebWorker: true,
  initialQuality: 0.75,
  onProgress: (percent) => updateProgressBar(fileId, percent),
};

// HEIC flow:
const jpegBlob = await heic2any({ blob: heicFile, toType: 'image/jpeg' });
const compressed = await imageCompression(jpegBlob, options);
```

Hiển thị cho user:
```
Trước nén: 5.2 MB → Sau nén: 382 KB (tiết kiệm 93%)
1920×1440 px · JPEG
```

PDF: KHÔNG nén, upload thẳng. Giữ nguyên chất lượng.

---

## Edge Case đã xử lý trong mockup

1. **Số tiền > 5tr** → workflow preview tự động thêm bước KTT + hiện warning chip màu vàng
2. **Chi nhánh auto** → lấy từ session login, admin mới được đổi (hint text giải thích)
3. **HEIC từ iPhone** → hiển thị "→ JPEG" trong tên file, convert client-side
4. **File đang upload** → progress bar + nút Huỷ thay vì Xoá
5. **PDF không nén** → hiển thị "Không nén (giữ nguyên chất lượng)" thay vì compress stats
6. **Nhập thủ công recipient** → warning "Chưa xác minh" để kế toán biết cần kiểm tra thêm
7. **Soft-delete drawer** → label rõ "(lưu vào thùng rác · có thể khôi phục 30 ngày)"
8. **File NL bí mật** → entity_type `nl_record` check RBAC is_nl_access trước khi trả URL
9. **ZIP download lớn** → pre-signed URL server-side thay vì stream trực tiếp, limit 500MB
10. **Autosave** → sticky footer hiển thị timestamp lưu cuối

## Edge Case CHƯA xử lý (cần CEO/dev xác nhận)

1. **Offline upload** — nếu mất mạng giữa chừng: retry? local queue?
2. **Duplicate file** — cùng SHA256 đã upload trước: deduplicate hay cho phép?
3. **Virus scan** — có clamav không? Blocking hay async?
4. **Watermark** — có yêu cầu watermark ảnh chứng từ khi download không?
5. **Retention policy** — file bị xoá sau bao lâu thì purge khỏi storage?

---

## File paths

```
mockups-20260428/
  05-payment-request-form.html   ← Màn tạo đề nghị
  06-media-library.html          ← Thư viện chứng từ

UI-DESIGN-MEDIA-UPLOAD-20260428.md   ← File này
```

---

## Report cho Orchestrator

**Model:** claude-sonnet-4-6  
**Token estimate:** ~15k (trong budget 20k)  
**ETA actual:** ~45 phút  

**File đã tạo:**
- `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/c9-ux/mockups-20260428/05-payment-request-form.html` (created)
- `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/c9-ux/mockups-20260428/06-media-library.html` (created)
- `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/c9-ux/UI-DESIGN-MEDIA-UPLOAD-20260428.md` (created)

**Schema mới cần migration:**
- `media_links` (bảng mới)
- `media_audit_log` (bảng mới)
- `media` table — 5 cột thêm

**Endpoint mới cần dev:**
- DELETE `/api/media/:id` + `/api/media/bulk`
- GET `/api/media/:id/related-docs`
- POST `/api/media/:id/link`
- POST `/api/media/bulk-download`
- PATCH `/api/media/:id/restore`

**Không động đến:** backend code, migration, deploy.
