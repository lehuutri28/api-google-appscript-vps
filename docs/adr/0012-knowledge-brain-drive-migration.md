# ADR-0012: Knowledge Brain + Drive Migration Pipeline (Passion Link Curriculum)

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0012-KNOWLEDGE-BRAIN-20260504)
> Status: **Proposed** (chờ Opus CEO ERP review + Letri ACK trước khi Phase A bắt đầu)
> Reviewers: Opus CEO ERP, C7 Knowledge, C14 QA, Letri

---

## Bối cảnh

**Passion Link** là thương hiệu đào tạo pha chế của Wecha, hoạt động từ năm 2009 (15 năm). Letri là giảng viên chính. Toàn bộ tài sản tri thức đang lưu rải rác trên **Google Drive** với cấu trúc kém:

- Folder nested không nhất quán
- Naming file lộn xộn (version cũ-mới lẫn lộn, không có date/version tag)
- Nhiều loại nội dung trộn lẫn: công thức bí mật + quy trình + bài giảng + tài liệu marketing

**Loại nội dung cần xử lý:**
| Loại | Ví dụ file | Mức độ nhạy cảm |
|------|------------|-----------------|
| Công thức pha chế (Recipe) | cong-thuc-tra-sua-20-cong-thuc.xlsx | BÍ MẬT — chỉ Letri + NMVAT |
| Quy trình (Procedure) | quy-trinh-pha-che-chuan.docx | Nội bộ — toàn nhân viên |
| Bài giảng (Course material) | slide-lop-hoc-mo-quan-2026-pb3.pptx | LMS — instructors + học viên |
| Marketing | giao-an-day-hoc.xlsx, course_price_info.xlsx | Sales team |

**Lý do cần migrate về ERP:**
1. **LMS/courses module** (Wave 3, Q3 2026) cần nội dung bài giảng sạch để deliver online + hybrid
2. **Recipe module** (`rnd_formulas`) cần công thức chuẩn để tính BOM + giá vốn sản xuất
3. **Wiki ERP** cần SOP quy trình chuẩn làm source of truth cho mọi quyết định AI
4. **Chatbot RAG** (Wave 4, Q1 2027) cần knowledge sạch, đã verify để tư vấn khoá học (WF-35)
5. **Knowledge Brain** (Wave 4) — second brain cho alumni + Letri tra cứu

**Constraints bắt buộc:**
- KHÔNG auto-sync Drive → ERP (rule `project_web_content_filter_before_wiki`)
- Công thức = tài sản bí mật kinh doanh, vi phạm = data breach theo NĐ 13/2023 (rule `feedback_security_nl_sx_no_leak_pos`)
- KHÔNG xoá file Drive cũ — chỉ archive (rule `feedback_no_delete_archive_only`)
- Audit log retention 10 năm cho mọi truy cập recipe (rule N6)

---

## Quyết định

**Thực hiện migration 4 phase có chọn lọc**, human review tại checkpoint Phase A và Phase C trước khi import. RAG public index KHÔNG bao gồm recipe bí mật — chỉ embed vào private index riêng.

### Phase A — AUDIT (1 tuần)

**Mục tiêu:** Inventory toàn bộ file Drive, phân loại, ra quyết định GIỮ/SỬA/LOẠI.

**Đầu ra:** Spreadsheet inventory với cột:
```
file_id | file_name | gdrive_url | file_type | content_type | version_hint | decision | note | reviewer | review_date
```

**Content type:**
- `recipe` — công thức pha chế (BÍ MẬT)
- `procedure` — quy trình vận hành/sản xuất/QC
- `course` — bài giảng + slide + thực hành
- `marketing` — slide bán khoá, bảng giá, case study
- `template` — biểu mẫu tái sử dụng
- `outdated` — phiên bản cũ, không còn dùng

**Decision:**
- `GIU` — thông tin đúng, version mới, sẵn sàng import
- `SUA` — nội dung lệch/cũ, cần Letri update trước khi import
- `LOAI` — sai/outdated, không import (archive vào `_archive/` trên Drive)

**Owner:** C7 Knowledge lead inventory + Letri review từng recipe.

---

### Phase B — STRUCTURE (2-3 tuần)

**Mục tiêu:** Reorganize Drive theo naming convention + folder hierarchy chuẩn.

**Naming convention bắt buộc:**

**Cho file recipe:**
```
PL-RCP-{category}-{name}-v{N}-{YYYYMMDD}.{ext}
Ví dụ: PL-RCP-MILKTEA-trà-sữa-hoàng-kim-v3-20260401.xlsx
```

**Cho file procedure:**
```
PL-PROC-{domain}-{name}-v{N}-{YYYYMMDD}.{ext}
Ví dụ: PL-PROC-OPS-quy-trinh-pha-che-chuan-v2-20260301.docx
```

**Cho file course:**
```
PL-COURSE-{code}-{name}-{buoi}-v{N}-{YYYYMMDD}.{ext}
Ví dụ: PL-COURSE-FLAGSHIP-mo-quan-buoi01-slides-v1-20260415.pptx
```

**Cho file marketing:**
```
PL-MKT-{type}-{name}-{YYYYMMDD}.{ext}
Ví dụ: PL-MKT-PRICE-bang-gia-khoa-hoc-20260101.xlsx
```

**Folder hierarchy Drive:**
```
PassionLink-Resources/
├── 01-recipes/                    # Công thức (BÍ MẬT)
│   ├── tea-base/                  # Trà cơ sở, công thức nguyên liệu trà
│   ├── milk-tea/                  # Trà sữa các loại
│   ├── coffee/                    # Cà phê + đặc sản cà phê
│   ├── topping/                   # Topping + chế phẩm
│   └── syrup-sauce/               # Syrup, sauce, nước đường
├── 02-procedures/                 # Quy trình (Nội bộ)
│   ├── operations/                # Vận hành quán (opening/closing, hygiene)
│   ├── manufacturing/             # SX nhà máy NMVAT
│   ├── qc/                        # Kiểm chất lượng sản phẩm
│   └── training/                  # Quy trình đào tạo học viên
├── 03-courses/                    # Bài giảng
│   ├── flagship/                  # Khoá tổng hợp mở quán (30M+)
│   ├── deep-dive/                 # Khoá chuyên sâu (đơn môn nâng cao)
│   └── single-subject/            # Đơn môn cơ bản
├── 04-marketing/                  # Tài liệu marketing
│   ├── slides/                    # Slide thuyết trình khoá học
│   ├── case-study/                # Case study khách hàng thành công
│   └── pitch/                     # Deck bán khoá, bảng giá
├── 05-templates/                  # Template tái sử dụng
│   ├── evaluation/                # Form đánh giá học viên
│   └── certificate/               # Template chứng chỉ
└── _archive/                      # File cũ (KHÔNG xoá — chỉ archive tại đây)
    ├── pre-2024/
    └── deprecated/
```

**Metadata file JSON đi kèm mỗi folder:**
```json
{
  "folder": "01-recipes/milk-tea",
  "sensitivity": "SECRET",
  "owner": "letri",
  "last_audit": "2026-05-10",
  "permission_group": "nmvat_manager"
}
```

**Owner:** C7 Knowledge thực hiện move/rename. KHÔNG xoá file cũ — `git mv` vào `_archive/`.

---

### Phase C — IMPORT (2-4 tuần)

**Mục tiêu:** Migrate file đã qua review vào 5 module ERP với mapping chuẩn.

**Module ERP mapping:**

| Drive content | ERP table | Module path | Permission |
|---------------|-----------|-------------|------------|
| Recipe (`01-recipes/`) | `rnd_formulas` | `/admin/manufacturing/rnd-formulas` | `recipe.secret.view` — NMVAT manager + Letri only |
| Procedure (`02-procedures/`) | `wiki_articles` | `/admin/wiki` | All staff read, admin write |
| Course material (`03-courses/`) | `lms_courses` + `lms_lessons` | `/admin/lms/courses` | LMS instructors + enrolled students |
| Marketing slides (`04-marketing/`) | `course_marketing_assets` | `/admin/lms/courses` (marketing tab) | Sales team |
| Certificate template (`05-templates/certificate/`) | `lms_certificate_templates` | `/admin/lms/certificates` | LMS admin |

**Import workflow bắt buộc:**
```
Drive file (GIU) → Admin upload → C7/Letri verify lần cuối → Click "CONFIRM IMPORT" → Ghi vào DB → Audit log
```

KHÔNG import hàng loạt. Mỗi file cần confirm riêng.

**Schema bổ sung cho `rnd_formulas`:**
```sql
-- Thêm cột (migration 0118)
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS is_secret BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS drive_source_id VARCHAR(255); -- Google Drive file ID
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS drive_source_name VARCHAR(500);
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS import_batch_id UUID;
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS imported_at TIMESTAMPTZ;
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS imported_by UUID REFERENCES users(id);
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS version_label VARCHAR(50); -- v1, v2, v3
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS review_status VARCHAR(20) DEFAULT 'pending'
  CHECK (review_status IN ('pending', 'approved', 'rejected'));
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id);
ALTER TABLE rnd_formulas ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
```

**Schema `drive_import_log`:**
```sql
-- Migration 0119
CREATE TABLE drive_import_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL,
  phase VARCHAR(10) NOT NULL CHECK (phase IN ('A', 'B', 'C', 'D')),
  drive_file_id VARCHAR(255) NOT NULL,
  drive_file_name VARCHAR(500) NOT NULL,
  drive_folder VARCHAR(500),
  content_type VARCHAR(50) NOT NULL CHECK (content_type IN ('recipe', 'procedure', 'course', 'marketing', 'template', 'outdated')),
  decision VARCHAR(10) CHECK (decision IN ('GIU', 'SUA', 'LOAI', NULL)),
  target_table VARCHAR(100),
  target_record_id UUID,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'classified', 'decided', 'imported', 'archived', 'failed')),
  error_message TEXT,
  classified_by UUID REFERENCES users(id),
  classified_at TIMESTAMPTZ,
  decided_by UUID REFERENCES users(id),
  decided_at TIMESTAMPTZ,
  imported_by UUID REFERENCES users(id),
  imported_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_drive_import_log_batch ON drive_import_log(batch_id);
CREATE INDEX idx_drive_import_log_content_type ON drive_import_log(content_type);
CREATE INDEX idx_drive_import_log_status ON drive_import_log(status);
```

**Owner:** C10 Manufacturing (import recipe). C7 Knowledge (import wiki + course). C9 UX/UI (build import UI).

---

### Phase D — KNOWLEDGE BRAIN + RAG (Wave 4, Q1 2027)

**Mục tiêu:** Embed knowledge đã clean vào Qdrant, build chatbot RAG.

**Embedding strategy:**
- Model: Gemini text-embedding-004 (768 dimensions)
- Vector DB: Qdrant (existing infra từ Wave 4 plan)

**Dual-index architecture (BẮT BUỘC vì bảo mật recipe):**

```
PUBLIC INDEX (qdrant collection: knowledge_public)
├── wiki_articles (procedure, SOP)
├── lms_lessons (bài giảng — sau khi học viên enrolled)
├── course_marketing_assets
└── lms_certificate_templates

PRIVATE INDEX (qdrant collection: knowledge_secret)
└── rnd_formulas WHERE is_secret = TRUE
    └── Access: chỉ Letri + NMVAT manager (perm: recipe.secret.view)
```

**Chatbot routing:**
```
User query →
  If user.permissions.includes('recipe.secret.view'):
    Search BOTH collections (public + secret)
  Else:
    Search ONLY knowledge_public collection
    If result contains recipe hint → BLOCK, respond "Thông tin này không được phép chia sẻ."
```

**Owner:** C3 AI (build RAG + chatbot). C14 QA (security audit trước khi go-live).

---

## Lý do chọn approach này

**Tại sao 4 phase thay vì import ngay?**
- Drive hiện tại structure kém — import ngay sẽ tạo rác trong ERP
- Công thức có nhiều version — cần Letri confirm version nào là chuẩn
- Tránh duplicate: nhiều file Drive có thể là cùng một nội dung, khác version

**Tại sao dual-index RAG thay vì một index có filter?**
- Single index với metadata filter vẫn có nguy cơ prompt injection bypass filter
- Dual index đảm bảo recipe secret KHÔNG BAO GIỜ được embed vào context chatbot public
- Defense-in-depth phù hợp với nguyên tắc N12 (4 lớp bảo mật)

**Tại sao Google Drive API v3 thay vì export thủ công?**
- Drive API v3 (https://developers.google.com/drive/api/reference/rest/v3) — đã stable, hỗ trợ `files.list`, `files.get`, `files.export`
- Giúp fetch metadata (file ID, name, modified time, parent folder) tự động cho Phase A inventory
- KHÔNG tự động import — chỉ dùng để tạo inventory list

---

## Hệ quả

**Tích cực:**
- Tài sản tri thức 15 năm được số hoá, structured, có version control
- LMS deliver được online + hybrid (Wave 3)
- Chatbot RAG có knowledge quality cao, đã verify
- Công thức bí mật được bảo vệ ở cấp kiến trúc (dual index)
- Audit trail đầy đủ cho compliance NĐ 13/2023

**Tiêu cực / rủi ro:**
- Phase A + B tốn thời gian Letri + C7 (manual review)
- Nếu Drive quá nhiều file → Phase A có thể kéo dài hơn 1 tuần
- Google Drive API cần OAuth2 setup (Service Account hoặc User OAuth) — C3 AI cần config

**Phụ thuộc:**
- Letri phải review từng recipe (không thể delegate hoàn toàn)
- C7 Knowledge phải available full-time trong Phase A + B
- Wave 4 (Phase D) phụ thuộc Wave 3 LMS hoàn thành

---

## Security Model cho Công thức Bí mật

Áp dụng rule `feedback_security_nl_sx_no_leak_pos` — Defense in Depth 4 lớp:

### Layer 1 — RBAC Permission
```typescript
// Chỉ NMVAT manager + Letri được view recipe secret
const RECIPE_SECRET_PERMISSION = 'recipe.secret.view';

// roles có permission này:
// - nmvat_manager
// - system_admin (Letri)
```

### Layer 2 — Row Level Security (Postgres)
```sql
-- RLS policy cho rnd_formulas
ALTER TABLE rnd_formulas ENABLE ROW LEVEL SECURITY;

CREATE POLICY rnd_formulas_secret_policy ON rnd_formulas
  FOR SELECT
  USING (
    is_secret = FALSE
    OR
    current_setting('app.user_permissions', true) LIKE '%recipe.secret.view%'
  );
```

### Layer 3 — Audit Log (Retention 10 năm)
```typescript
// Mọi truy cập rnd_formulas WHERE is_secret = TRUE
await audit.emit('audit.recipe.secret.viewed', {
  userId,
  formulaId,
  formulaName,
  ip,
  userAgent,
  ts: new Date(),
  // N6: retention 10 năm, không xoá
});
```

### Layer 4 — RAG Filter (Dual Index)
```typescript
// RAG service - KHÔNG BAO GIỜ embed recipe secret vào public index
async function embedDocument(doc: Document) {
  if (doc.sourceTable === 'rnd_formulas' && doc.isSecret === true) {
    // Chỉ embed vào PRIVATE collection
    await qdrant.upsert('knowledge_secret', doc);
  } else {
    await qdrant.upsert('knowledge_public', doc);
  }
}

// Chatbot query handler
async function handleQuery(query: string, user: User) {
  const collections = ['knowledge_public'];
  if (user.permissions.includes('recipe.secret.view')) {
    collections.push('knowledge_secret');
  }
  return await qdrant.search(collections, query);
}
```

---

## 8 Endpoint REST

```typescript
// Phase A
POST /admin/knowledge/drive/inventory
// Body: { folderId?: string, recursive?: boolean }
// Action: Gọi Google Drive API v3 files.list, lưu vào drive_import_log (status=pending)
// Permission: knowledge.admin

POST /admin/knowledge/drive/classify
// Body: { fileId: string, contentType: ContentType }
// Action: Update drive_import_log.content_type, status=classified
// Permission: knowledge.admin

POST /admin/knowledge/drive/decision
// Body: { fileId: string, decision: 'GIU' | 'SUA' | 'LOAI', note?: string }
// Action: Update drive_import_log.decision, status=decided
// Permission: knowledge.admin (Letri/C7 only)

// Phase C
POST /admin/knowledge/import/recipes
// Body: { batchId: string, fileIds: string[] }
// Action: Import từ Drive vào rnd_formulas (is_secret=TRUE, review_status=pending)
// Permission: manufacturing.rnd.admin + recipe.secret.view

POST /admin/knowledge/import/wiki
// Body: { batchId: string, fileIds: string[] }
// Action: Import vào wiki_articles
// Permission: wiki.admin

POST /admin/knowledge/import/courses
// Body: { batchId: string, fileIds: string[], courseId?: string }
// Action: Import vào lms_courses + lms_lessons
// Permission: lms.admin

GET /admin/knowledge/import/history
// Query: ?phase=A|B|C|D&status=&contentType=&page=&limit=
// Action: Paginated audit log từ drive_import_log
// Permission: knowledge.admin

// Phase D
POST /admin/knowledge/rag/embed
// Body: { collection: 'public' | 'secret', sourceTable: string, recordIds: string[] }
// Action: Fetch records, embed Gemini, upsert Qdrant
// Permission: ai.rag.admin (KHÔNG cho embed secret khi collection='public')
```

---

## Alternatives đã xem xét

| Alternative | Lý do loại |
|-------------|-----------|
| Auto-sync Drive → ERP ngay lập tức | Vi phạm rule `project_web_content_filter_before_wiki`. Recipe có thể sai version |
| Export thủ công từng file | Mất thời gian Letri, không có audit trail, không scalable |
| Single RAG index với metadata filter | Không đủ bảo mật — prompt injection có thể bypass filter |
| Thuê bên thứ 3 digitize | Lộ công thức bí mật cho bên ngoài — vi phạm NĐ 13/2023 |
| Import recipe dạng text trong LMS | Học viên LMS không được xem công thức production |

---

## Tham khảo

- Memory: `project_google_drive_giaotrinh_to_erp.md`
- Memory: `project_web_content_filter_before_wiki.md`
- Memory: `feedback_security_nl_sx_no_leak_pos.md`
- Memory: `feedback_no_delete_archive_only.md`
- ADR-0007: Wave 3 Acceleration Roadmap (LMS Wave 3 context)
- Google Drive API v3: https://developers.google.com/drive/api/reference/rest/v3
- Migration numbers reserved: 0118 (rnd_formulas cột bổ sung) + 0119 (drive_import_log table)
- Rule N6 (audit retention 10 năm), N12 (defense in depth 4 lớp)
- NĐ 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân + bí mật kinh doanh
