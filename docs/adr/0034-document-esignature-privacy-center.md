# ADR-0034: Document Management + E-Signature + Privacy Center (NĐ 13/2023)

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ Opus CEO review + Letri ACK + DPO/Luật sư compliance NĐ 13/2023)
> Reviewers: Opus CEO ERP, C1 Backend, C4 Finance, C5 People, C9 UX/UI, C14 QA, Letri, DPO, Luật sư lao động

---

## Bối cảnh

**Vua An Toàn vận hành nhiều loại hợp đồng/giấy tờ pháp lý:**

| Loại HĐ/Tài liệu | Đơn vị liên quan | Khối lượng ước tính |
|---|---|---|
| HĐLĐ nhân viên (BLLĐ 2019) | 5 chi nhánh, ~50-100 NV | ~100 HĐ/năm |
| HĐ Khách hàng B2B (NMVAT) | 5 KH: PLHCM/PLHN/PLCT/PLDN/KH_AV | ~20-30 HĐ/năm |
| HĐ Nhà cung cấp (procurement) | ADR-0018 NCC list | ~50-80 HĐ/năm |
| Cert ATVSTP / HACCP / TCVN | ADR-0013 + ADR-0017 | ~15-20 cert/năm |
| Biên bản nghiệm thu / bàn giao | Nội bộ + KH B2B | ~40 BB/năm |
| Phụ lục HĐ / amendment | Tất cả loại trên | ~30-40/năm |

**Vấn đề hiện tại (quy trình thủ công hoàn toàn):**
- In giấy + ký tay + scan PDF → lưu Google Drive không có cấu trúc
- Không track version: không biết HĐ nào đang hiệu lực, lần sửa cuối do ai
- Không e-signature: KH B2B phải in, ký, scan, gửi lại — chậm 3-7 ngày
- Không approval workflow: HĐ giá trị lớn (>100tr) không có quy trình duyệt 2 người
- Không OCR/auto-tag: tìm lại HĐ cũ = tìm thủ công trong folder Google Drive
- Cert HACCP/ATVSTP không link được với lô hàng (ADR-0013/0017 chưa có DMS)

**NĐ 13/2023 — Nghị định Bảo vệ Dữ liệu Cá nhân (hiệu lực 1/7/2023):**
- Điều 9: Quyền của chủ thể dữ liệu (xem/sửa/xoá/export/phản đối)
- Điều 23: Thông báo vi phạm trong **72 giờ** (kể từ khi phát hiện vi phạm)
- Điều 26: Đánh giá tác động xử lý dữ liệu (DPIA) bắt buộc
- Điều 28: Chỉ định Người phụ trách bảo vệ dữ liệu (DPO) — Letri đảm nhận
- Xử phạt vi phạm: đến 5% doanh thu năm trước (khoản 4 Điều 4 NĐ 13/2023)

**Liên kết ADR đã có:**
- ADR-0009 Payroll 3P: đề cập HĐLĐ template nhưng không có DMS
- ADR-0023 B2B Portal: đề cập HĐ B2B nhưng không có e-signature
- ADR-0013 HACCP + ADR-0017 ATVSTP: có cert data nhưng thiếu document versioning
- ADR-0027 DR/BCP: đề cập NĐ 13/2023 trong runbook Ransomware (notify Bộ CA)

**Tại sao quyết định ngay (5/2026):**
- ADR-0023 B2B Portal đang design — cần DMS để đính kèm cert theo lô hàng
- BLLĐ 2019 yêu cầu lưu HĐLĐ 5 năm sau khi NV nghỉ — cần audit trail
- NĐ 13/2023 đã có hiệu lực 3 năm — Vua An Toàn chưa có Privacy Center là rủi ro pháp lý
- Stack NestJS + Postgres + Cloudflare R2 đã sẵn — tích hợp tự nhiên

---

## Quyết định

**Xây dựng 2 module tích hợp:**

### Module A: Document Management + E-Signature

1. **12 bảng schema** (migration 0280-0291) quản lý toàn bộ vòng đời tài liệu
2. **8 endpoint admin + 10 endpoint public/customer** với JWT scope riêng
3. **Dual e-signature strategy**: FPT.eContract (HĐLĐ chuẩn pháp lý VN) + DocuSign (HĐ B2B KH quốc tế Wave 5+)
4. **File encryption AES-256** tại rest (Cloudflare R2 server-side encryption + KMS key rotation)
5. **Approval workflow** bắt buộc với HĐ giá trị > 100.000.000 VND (2 chữ ký)
6. **OCR + AI tag** qua Google Vision API hoặc AWS Textract

### Module B: Privacy Center (NĐ 13/2023)

1. **6 bảng** data subject request, consent, export, breach incident + notification + dashboard metrics
2. **Data Subject Request** xử lý trong ≤ 30 ngày (luật quy định)
3. **Right to be forgotten** yêu cầu Letri 2FA — không tự xóa được
4. **72h breach notification** alert tự động (n8n workflow gửi email/SMS + form báo Bộ CA)
5. **Consent management** granular: marketing / PII / cookies / 3rd_party riêng biệt
6. **DPO dashboard** compliance score = (consents active / total) × (DSR on-time / total DSR) × 100

---

## Lý do

### Chọn FPT.eContract làm primary cho HĐLĐ

- Được Bộ Tư pháp VN công nhận là tổ chức cung cấp dịch vụ chứng thực hợp đồng điện tử
- HĐLĐ ký qua FPT.eContract có giá trị pháp lý tương đương bản giấy (Điều 36 BLLĐ 2019 + Nghị định 45/2013)
- API REST có tài liệu tiếng Việt, support tiếng Việt, SLA 99.5%
- Giá ~500k/tháng phù hợp quy mô 50-100 HĐ/năm
- Tích hợp với USB token CA (cho trường hợp NV có token cá nhân)

### Chọn DocuSign làm secondary cho HĐ B2B quốc tế

- KH B2B (PLHCM/PLHN... có thể có đối tác nước ngoài trong tương lai)
- API mạnh nhất trong ngành — webhook, template, bulk send, reminder
- Pháp lý: eIDAS (EU), ESIGN Act (US), nhưng chưa có chuẩn VN riêng → dùng FPT cho HĐLĐ VN
- Wave 1-4 chỉ dùng FPT.eContract, DocuSign kích hoạt từ Wave 5+ khi có KH quốc tế

### Chọn AES-256 + Cloudflare R2

- Cloudflare R2 đã là infra hiện tại (ADR-0025/0028)
- Server-side encryption với managed keys — zero egress fee
- Key rotation định kỳ 90 ngày qua KMS API
- Audit log mọi access file (Cloudflare Access log + custom audit_logs bảng ERP)

### Chọn Postgres cho Privacy Center (không tách service)

- Dữ liệu consent + DSR cần JOIN với bảng customers/employees hiện tại
- Tách microservice làm tăng latency + complexity khi query cross-table
- RLS (Row Level Security) Postgres đảm bảo multi-tenant isolation
- Audit log 10 năm: Postgres partition by year (BLLĐ 2019 yêu cầu lưu HĐLĐ 5 năm, thực tế giữ 10 để an toàn)

---

## Hệ quả

### Tích cực
- Giảm 3-7 ngày ký HĐ B2B → <24h với e-signature
- HĐLĐ có giá trị pháp lý đầy đủ, không cần in giấy
- Tuân thủ NĐ 13/2023 — tránh rủi ro xử phạt đến 5% doanh thu
- KH B2B có thể download cert HACCP/ATVSTP tự động qua B2B Portal (ADR-0023)
- DPO (Letri) có dashboard real-time, không cần báo cáo thủ công
- Audit trail mọi access HĐ — evidence khi tranh chấp lao động/thương mại

### Tiêu cực / Rủi ro
- Chi phí recurring: ~2-3tr/tháng (FPT.eContract + DocuSign tối thiểu + Cloudflare R2)
- Phụ thuộc vendor e-signature: nếu FPT thay đổi API → cần refactor adapter
- OCR accuracy < 100%: tài liệu scan chất lượng thấp cần manual review
- Complexity tăng: 12 bảng mới + approval workflow + 18 endpoint — effort 6-8 tuần
- NĐ 13/2023 vẫn đang được hướng dẫn chi tiết → cần theo dõi Thông tư hướng dẫn

### Rủi ro chấp nhận được
- Nếu FPT.eContract ngừng dịch vụ: migration sang VNPT CA hoặc CA1 — adapter pattern cho phép swap provider trong 1-2 tuần
- Nếu Bộ CA ban hành Thông tư siết chặt: chỉ cần update consent_records schema, không rebuild core

---

## Schema Design — 12 Bảng

### Migration 0280-0291

#### 0280: documents

```sql
CREATE TABLE documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  type            TEXT NOT NULL CHECK (type IN (
                    'contract_lao_dong',   -- HĐLĐ (BLLĐ 2019)
                    'contract_kh_b2b',     -- HĐ KH (5 KH NMVAT)
                    'contract_ncc',        -- HĐ Nhà cung cấp
                    'cert_atvstp',         -- Chứng nhận ATVSTP
                    'cert_haccp',          -- Chứng nhận HACCP
                    'cert_tcvn',           -- Tiêu chuẩn TCVN
                    'invoice',             -- Hóa đơn điện tử
                    'minutes',             -- Biên bản
                    'amendment',           -- Phụ lục/Amendment
                    'other'
                  )),
  title           TEXT NOT NULL,
  description     TEXT,
  version         INTEGER NOT NULL DEFAULT 1,
  -- Liên kết đối tượng (chỉ 1 trong 3 được set, còn lại NULL)
  customer_id     UUID REFERENCES customers(id),
  vendor_id       UUID REFERENCES vendors(id),
  employee_id     UUID REFERENCES employees(id),
  -- File lưu trữ (URL encrypted, actual file trên R2 AES-256)
  file_url        TEXT,             -- Cloudflare R2 signed URL format
  file_size_bytes BIGINT,
  file_hash_sha256 TEXT,            -- Kiểm tra integrity khi download
  -- Giá trị HĐ (để trigger approval workflow > 100tr)
  contract_value  BIGINT,           -- VND, NULL nếu không phải HĐ tiền tệ
  currency        TEXT DEFAULT 'VND',
  -- Trạng thái vòng đời
  status          TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
                    'draft', 'pending_approval', 'pending_signature',
                    'active', 'expired', 'terminated', 'archived'
                  )),
  valid_from      DATE,
  valid_until     DATE,
  -- Audit
  created_by      UUID NOT NULL REFERENCES users(id),
  owner_user_id   UUID NOT NULL REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ    -- Soft delete
);

CREATE INDEX idx_documents_tenant ON documents(tenant_id);
CREATE INDEX idx_documents_type_status ON documents(type, status);
CREATE INDEX idx_documents_customer ON documents(customer_id) WHERE customer_id IS NOT NULL;
CREATE INDEX idx_documents_employee ON documents(employee_id) WHERE employee_id IS NOT NULL;
CREATE INDEX idx_documents_valid_until ON documents(valid_until) WHERE valid_until IS NOT NULL;
```

#### 0281: document_versions

```sql
CREATE TABLE document_versions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id     UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  version_no      INTEGER NOT NULL,
  file_url        TEXT NOT NULL,
  file_hash_sha256 TEXT NOT NULL,
  file_size_bytes BIGINT,
  change_summary  TEXT,           -- Mô tả thay đổi so với version trước
  changed_by      UUID NOT NULL REFERENCES users(id),
  changed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Snapshot metadata tại thời điểm version này
  snapshot_metadata JSONB,        -- {contract_value, valid_from, valid_until, parties}
  UNIQUE(document_id, version_no)
);

CREATE INDEX idx_doc_versions_doc ON document_versions(document_id);
```

#### 0282: document_signatures

```sql
CREATE TABLE document_signatures (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id     UUID NOT NULL REFERENCES documents(id),
  signer_email    TEXT NOT NULL,
  signer_name     TEXT,
  signer_role     TEXT,           -- 'employee', 'customer', 'vendor', 'witness', 'notary'
  signature_type  TEXT NOT NULL CHECK (signature_type IN (
                    'esign_fpt',         -- FPT.eContract (pháp lý VN)
                    'esign_docusign',    -- DocuSign (quốc tế)
                    'esign_otp',         -- OTP-based (simple e-sign)
                    'wet',               -- Ký tay scan
                    'ca_token'           -- USB CA token
                  )),
  -- Provider tracking
  provider_ref_id TEXT,           -- FPT contract_id hoặc DocuSign envelope_id
  -- Audit ký
  signed_at       TIMESTAMPTZ,
  ip_address      INET,
  user_agent      TEXT,
  -- Kết quả
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
                    'pending', 'signed', 'declined', 'expired'
                  )),
  signature_image_url TEXT,       -- Base64 hoặc R2 URL nếu wet signature
  certificate_url TEXT,           -- URL cert từ FPT/DocuSign sau khi ký xong
  declined_reason TEXT,
  expires_at      TIMESTAMPTZ,    -- Link ký hết hạn sau X ngày
  -- Thứ tự ký (sequential signing)
  signing_order   INTEGER DEFAULT 1,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_doc_sigs_doc ON document_signatures(document_id);
CREATE INDEX idx_doc_sigs_email ON document_signatures(signer_email);
CREATE INDEX idx_doc_sigs_status ON document_signatures(status) WHERE status = 'pending';
```

#### 0283: document_templates

```sql
CREATE TABLE document_templates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  type            TEXT NOT NULL,  -- Trùng enum với documents.type
  name            TEXT NOT NULL,
  version         TEXT NOT NULL,  -- Semver 'v1.0', 'v1.1'
  -- Template content (Mustache/Handlebars format)
  content_template TEXT NOT NULL, -- HTML template với {{variables}}
  -- Khai báo fields bắt buộc
  fields_required JSONB NOT NULL, -- [{name, type, label, required, placeholder}]
  -- Metadata pháp lý
  legal_basis     TEXT,           -- 'BLLĐ 2019 Điều 14', 'Nghị định 52/2013', v.v.
  approved_by_lawyer BOOLEAN DEFAULT FALSE,
  lawyer_approved_at TIMESTAMPTZ,
  lawyer_name     TEXT,
  is_active       BOOLEAN DEFAULT TRUE,
  created_by      UUID NOT NULL REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_doc_templates_tenant_type ON document_templates(tenant_id, type) WHERE is_active = TRUE;
```

#### 0284: document_approval_workflows

```sql
CREATE TABLE document_approval_workflows (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id           UUID NOT NULL UNIQUE REFERENCES documents(id),
  -- Chuỗi phê duyệt: [{user_id, name, role, approved_at, comment}]
  approver_chain        JSONB NOT NULL DEFAULT '[]',
  current_approver_index INTEGER NOT NULL DEFAULT 0,
  -- Trigger rule
  trigger_reason        TEXT,   -- 'contract_value > 100000000', 'type = cert_haccp', v.v.
  status                TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
                          'pending', 'approved', 'rejected', 'cancelled'
                        )),
  -- Audit
  started_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at          TIMESTAMPTZ,
  rejected_by           UUID REFERENCES users(id),
  rejected_reason       TEXT,
  deadline              TIMESTAMPTZ   -- SLA: phải duyệt trước ngày này
);

CREATE INDEX idx_approval_doc ON document_approval_workflows(document_id);
CREATE INDEX idx_approval_status ON document_approval_workflows(status) WHERE status = 'pending';
```

#### 0285: document_ocr_extractions

```sql
CREATE TABLE document_ocr_extractions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id         UUID NOT NULL REFERENCES documents(id),
  -- Raw OCR output
  extracted_text      TEXT,
  -- AI-structured metadata
  extracted_metadata  JSONB,  -- {
                              --   contract_value, valid_from, valid_until,
                              --   party_a: {name, address, tax_code},
                              --   party_b: {name, address, tax_code},
                              --   clauses: [...],
                              --   auto_tags: [...]
                              -- }
  ai_confidence       NUMERIC(5,4),   -- 0.0 - 1.0
  ai_model            TEXT,           -- 'google-vision-v1', 'aws-textract-v3'
  needs_manual_review BOOLEAN DEFAULT FALSE,  -- true nếu confidence < 0.8
  reviewed_by         UUID REFERENCES users(id),
  reviewed_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ocr_doc ON document_ocr_extractions(document_id);
CREATE INDEX idx_ocr_review ON document_ocr_extractions(needs_manual_review) WHERE needs_manual_review = TRUE;
```

#### 0286: data_subject_requests (Privacy Center)

```sql
CREATE TABLE data_subject_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  -- Chủ thể dữ liệu (customer hoặc employee)
  customer_id     UUID REFERENCES customers(id),
  employee_id     UUID REFERENCES employees(id),
  requester_name  TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  requester_phone TEXT,
  -- Loại yêu cầu (Điều 9 NĐ 13/2023)
  request_type    TEXT NOT NULL CHECK (request_type IN (
                    'view',       -- Xem dữ liệu đang lưu
                    'correct',    -- Sửa dữ liệu sai
                    'delete',     -- Xoá dữ liệu (Right to be forgotten)
                    'export',     -- Xuất toàn bộ dữ liệu
                    'object',     -- Phản đối xử lý dữ liệu
                    'restrict'    -- Hạn chế xử lý tạm thời
                  )),
  description     TEXT,       -- Mô tả chi tiết yêu cầu
  -- Bằng chứng / tài liệu kèm (CCCD nếu xác thực danh tính)
  identity_doc_url TEXT,      -- R2 URL, encrypted
  -- Trạng thái xử lý
  status          TEXT NOT NULL DEFAULT 'received' CHECK (status IN (
                    'received', 'under_review', 'awaiting_info',
                    'processing', 'completed', 'rejected', 'escalated'
                  )),
  -- SLA: phải hoàn thành trong 30 ngày (NĐ 13/2023)
  sla_deadline    TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  -- Xử lý
  assigned_to     UUID REFERENCES users(id),  -- DPO hoặc admin
  resolution_note TEXT,
  rejection_reason TEXT,
  -- Tư vấn pháp lý (nếu phức tạp)
  requested_by_lawyer JSONB,  -- {lawyer_name, firm, contact, opinion}
  -- Audit
  requested_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at    TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dsr_tenant ON data_subject_requests(tenant_id);
CREATE INDEX idx_dsr_status ON data_subject_requests(status);
CREATE INDEX idx_dsr_sla ON data_subject_requests(sla_deadline) WHERE status NOT IN ('completed', 'rejected');
CREATE INDEX idx_dsr_customer ON data_subject_requests(customer_id) WHERE customer_id IS NOT NULL;
```

#### 0287: consent_records

```sql
CREATE TABLE consent_records (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID REFERENCES customers(id),
  employee_id     UUID REFERENCES employees(id),
  -- Loại đồng ý (granular per NĐ 13/2023 Điều 11)
  consent_type    TEXT NOT NULL CHECK (consent_type IN (
                    'marketing_email',
                    'marketing_sms',
                    'pii_processing',       -- Xử lý dữ liệu cá nhân cơ bản
                    'pii_sensitive',        -- Dữ liệu nhạy cảm (sức khỏe, tài chính)
                    'cookies_necessary',    -- Bắt buộc (luôn TRUE)
                    'cookies_analytics',
                    'cookies_marketing',
                    'third_party_share',    -- Chia sẻ với bên thứ 3
                    'automated_profiling'   -- Phân tích tự động
                  )),
  -- Trạng thái
  granted         BOOLEAN NOT NULL,
  granted_at      TIMESTAMPTZ,
  revoked_at      TIMESTAMPTZ,
  -- Bằng chứng đồng ý (Proof of Consent)
  ip_address      INET,
  user_agent      TEXT,
  source          TEXT,   -- 'registration_form', 'checkout', 'email_link', 'api', 'manual_admin'
  consent_text_version TEXT,  -- Version của đoạn text mô tả consent đã hiển thị
  -- Lịch sử thay đổi
  previous_record_id UUID REFERENCES consent_records(id),  -- Chain consent history
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_consent_customer ON consent_records(customer_id, consent_type) WHERE customer_id IS NOT NULL;
CREATE INDEX idx_consent_employee ON consent_records(employee_id, consent_type) WHERE employee_id IS NOT NULL;
CREATE INDEX idx_consent_active ON consent_records(tenant_id, consent_type, granted);
-- Không xóa consent_records — audit trail vĩnh viễn
```

#### 0288: data_export_jobs

```sql
CREATE TABLE data_export_jobs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  -- Link với DSR nếu xuất theo yêu cầu, hoặc standalone
  dsr_id          UUID REFERENCES data_subject_requests(id),
  customer_id     UUID REFERENCES customers(id),
  employee_id     UUID REFERENCES employees(id),
  -- Format xuất
  format          TEXT NOT NULL CHECK (format IN ('json', 'pdf', 'csv')),
  -- Danh sách bảng/module cần xuất
  data_scope      JSONB NOT NULL DEFAULT '["profile","orders","consents","tickets"]',
  -- Kết quả
  status          TEXT NOT NULL DEFAULT 'queued' CHECK (status IN (
                    'queued', 'processing', 'completed', 'failed'
                  )),
  file_url        TEXT,           -- R2 URL (file xóa sau expires_at)
  file_size_bytes BIGINT,
  file_hash_sha256 TEXT,
  -- Bảo mật: link có thời hạn
  download_token  TEXT UNIQUE,    -- Random token 256-bit, 1 lần dùng
  expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  -- Audit
  requested_by    UUID REFERENCES users(id),
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  error_message   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_export_status ON data_export_jobs(status) WHERE status IN ('queued', 'processing');
CREATE INDEX idx_export_token ON data_export_jobs(download_token) WHERE download_token IS NOT NULL;
```

#### 0289: data_breach_incidents

```sql
CREATE TABLE data_breach_incidents (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL REFERENCES tenants(id),
  -- Phát hiện
  incident_date         TIMESTAMPTZ NOT NULL,
  discovered_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  discovered_by         UUID REFERENCES users(id),
  -- Mô tả sự cố
  title                 TEXT NOT NULL,
  description           TEXT NOT NULL,
  root_cause            TEXT,
  -- Phạm vi ảnh hưởng
  affected_customers_count INTEGER DEFAULT 0,
  affected_employees_count INTEGER DEFAULT 0,
  data_types_leaked     JSONB NOT NULL DEFAULT '[]',
                        -- ["name","email","phone","payment","health","address"]
  breach_type           TEXT CHECK (breach_type IN (
                          'unauthorized_access', 'data_leak', 'ransomware',
                          'insider_threat', 'vendor_breach', 'physical', 'other'
                        )),
  -- NĐ 13/2023 Điều 23: Báo Bộ CA trong 72h
  notify_72h_deadline   TIMESTAMPTZ,   -- discovered_at + 72h
  notified_authorities  BOOLEAN DEFAULT FALSE,
  notified_authorities_at TIMESTAMPTZ,
  authority_ref_no      TEXT,           -- Số tiếp nhận từ Cục An ninh mạng Bộ CA
  -- Thông báo KH
  notified_customers    BOOLEAN DEFAULT FALSE,
  notified_customers_at TIMESTAMPTZ,
  -- Trạng thái xử lý
  status                TEXT NOT NULL DEFAULT 'open' CHECK (status IN (
                          'open', 'contained', 'investigating', 'resolved', 'closed'
                        )),
  -- Khắc phục
  remediation_steps     JSONB,          -- [{step, owner, done_at}]
  lessons_learned       TEXT,
  -- Audit
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_breach_status ON data_breach_incidents(status);
CREATE INDEX idx_breach_notify_deadline ON data_breach_incidents(notify_72h_deadline)
  WHERE notified_authorities = FALSE;
```

#### 0290: data_breach_notifications

```sql
CREATE TABLE data_breach_notifications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id     UUID NOT NULL REFERENCES data_breach_incidents(id),
  customer_id     UUID REFERENCES customers(id),
  employee_id     UUID REFERENCES employees(id),
  -- Kênh thông báo
  channel         TEXT NOT NULL CHECK (channel IN ('email', 'sms', 'post', 'portal')),
  -- Nội dung
  subject         TEXT,
  body_template   TEXT,   -- Template dùng để gửi (có biến {{name}}, {{date}})
  -- Kết quả gửi
  notified_at     TIMESTAMPTZ,
  delivery_status TEXT DEFAULT 'pending' CHECK (delivery_status IN (
                    'pending', 'sent', 'delivered', 'failed', 'bounced'
                  )),
  provider_ref    TEXT,   -- SendGrid message_id / VIETTEL SMS ref
  error_message   TEXT,
  retry_count     INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_breach_notif_incident ON data_breach_notifications(incident_id);
CREATE INDEX idx_breach_notif_pending ON data_breach_notifications(delivery_status)
  WHERE delivery_status = 'pending';
```

#### 0291: pii_dashboard_metrics

```sql
CREATE TABLE pii_dashboard_metrics (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id                 UUID NOT NULL REFERENCES tenants(id),
  period                    DATE NOT NULL,    -- First day of month (2026-05-01)
  -- Consent stats
  total_customers           INTEGER DEFAULT 0,
  total_active_consents     INTEGER DEFAULT 0,
  total_revoked_consents    INTEGER DEFAULT 0,
  consent_rate_pct          NUMERIC(5,2),     -- % KH có consent pii_processing
  -- DSR stats
  open_subject_requests     INTEGER DEFAULT 0,
  overdue_subject_requests  INTEGER DEFAULT 0,    -- Quá SLA 30 ngày
  completed_on_time_pct     NUMERIC(5,2),         -- % DSR hoàn thành đúng hạn
  -- Breach stats
  breach_incidents_ytd      INTEGER DEFAULT 0,
  breach_notified_72h_rate  NUMERIC(5,2),         -- % breach notify đúng 72h
  -- Compliance score (0-100)
  -- Formula: (consent_rate * 0.3) + (dsr_ontime * 0.4) + (breach_72h * 0.3)
  compliance_score          NUMERIC(5,2),
  -- Snapshot timestamp
  calculated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, period)
);

CREATE INDEX idx_pii_metrics_tenant_period ON pii_dashboard_metrics(tenant_id, period DESC);
```

---

## REST API — 18 Endpoints

### Document Management (Admin)

#### POST `/admin/documents`
Upload + register tài liệu mới.

```
Headers: Authorization: Bearer <JWT admin>
Content-Type: multipart/form-data

Body:
  file: <binary PDF/DOCX>
  type: "contract_kh_b2b"
  title: "HĐ cung cấp trà - PLHCM 2026"
  customer_id: "uuid"           // hoặc vendor_id hoặc employee_id
  contract_value: 150000000
  valid_from: "2026-06-01"
  valid_until: "2027-05-31"
  description: "..."

Response 201:
{
  "document_id": "uuid",
  "version": 1,
  "file_hash_sha256": "...",
  "status": "draft",
  "approval_required": true,    // true vì contract_value > 100tr
  "approval_workflow_id": "uuid"
}
```

**Business logic**: Nếu `contract_value > 100_000_000` → tự động tạo `document_approval_workflows`. File upload → R2 với AES-256 SSE. Ghi `document_versions` version 1.

#### GET `/admin/documents/:id/versions`
Xem lịch sử version.

```
Response 200:
{
  "document_id": "uuid",
  "current_version": 3,
  "versions": [
    {
      "version_no": 3,
      "file_url": "https://r2.../signed-url",  // 1h expiry
      "changed_by": { "id": "uuid", "name": "Letri" },
      "changed_at": "2026-05-10T09:00:00Z",
      "change_summary": "Cập nhật điều khoản thanh toán"
    }
  ]
}
```

#### POST `/admin/documents/:id/sign-request`
Gửi yêu cầu ký đến một hoặc nhiều bên.

```
Body:
{
  "signers": [
    {
      "email": "gd@passionlink-hcm.com",
      "name": "Nguyễn Văn A",
      "role": "customer",
      "signing_order": 1
    },
    {
      "email": "letri@vuaantoan.com",
      "name": "Lê Hữu Trí",
      "role": "vendor",
      "signing_order": 2
    }
  ],
  "provider": "fpt_econtract",  // hoặc "docusign"
  "expires_in_days": 7,
  "message": "Kính gửi Quý đối tác..."
}

Response 200:
{
  "signature_requests": [...],
  "provider_ref_id": "FPT-CONTRACT-2026-XXXXX",
  "signing_url": "https://econtract.fpt.vn/sign/..."  // URL gửi cho signer
}
```

**Security**: URL ký có JWT scope=`doc_sign` + `document_id` + `signer_email` embedded. KHÔNG expose URL ký trực tiếp qua admin API trả về — chỉ gửi qua email.

#### POST `/customer/documents/:id/sign`
KH ký tài liệu qua public link (không cần login ERP).

```
Headers: Authorization: Bearer <JWT scope=doc_sign, TTL=7d>
Body:
{
  "otp": "123456",              // OTP gửi qua SMS/email
  "signature_type": "esign_otp",
  "agree": true
}

Response 200:
{
  "signed_at": "2026-05-10T10:30:00Z",
  "certificate_url": "https://r2.../cert-signed.pdf",
  "document_status": "active"   // Nếu tất cả signers đã ký
}
```

#### POST `/admin/documents/:id/approval/start`
Kích hoạt approval workflow (manual hoặc sau khi upload HĐ lớn).

```
Body:
{
  "approver_chain": [
    { "user_id": "uuid1", "role": "Finance Manager" },
    { "user_id": "uuid2", "role": "CEO" }
  ],
  "deadline": "2026-05-17T17:00:00Z"
}
Response 200: { "workflow_id": "uuid", "status": "pending" }
```

#### POST `/admin/documents/:id/approval/:level/approve`
Phê duyệt từng cấp trong chuỗi.

```
Body: { "comment": "Đồng ý, điều khoản phù hợp" }
Response 200: {
  "level": 1,
  "approved_by": "Letri",
  "next_approver": { "name": "CEO", "email": "..." },
  "workflow_status": "pending"  // "approved" khi xong tất cả cấp
}
```

#### POST `/admin/documents/scan-ocr`
Upload ảnh chụp/scan → AI extract metadata.

```
Content-Type: multipart/form-data
Body: file: <image JPG/PNG hoặc PDF scan>

Response 202: { "ocr_job_id": "uuid", "status": "queued" }

Webhook callback sau 30-60s:
POST /webhooks/ocr-complete
{
  "ocr_job_id": "uuid",
  "extracted_metadata": {
    "title": "Hợp đồng mua bán hàng hóa",
    "contract_value": 200000000,
    "valid_from": "2026-06-01",
    "parties": [...],
    "auto_tags": ["b2b", "hang_hoa", "payment_net30"]
  },
  "ai_confidence": 0.87,
  "needs_manual_review": false
}
```

#### GET `/admin/documents/templates`
Xem danh sách template HĐ đang active.

```
Query: ?type=contract_lao_dong&active=true
Response 200:
{
  "templates": [
    {
      "id": "uuid",
      "type": "contract_lao_dong",
      "name": "HĐLĐ Toàn Thời Gian v2.1",
      "version": "v2.1",
      "legal_basis": "BLLĐ 2019 Điều 14",
      "approved_by_lawyer": true,
      "fields_required": [...]
    }
  ]
}
```

---

### Privacy Center (NĐ 13/2023)

#### POST `/customer/privacy/requests`
KH gửi yêu cầu DSR (Data Subject Request).

```
Headers: Authorization: Bearer <JWT customer> hoặc không cần login (public endpoint + reCAPTCHA)
Body:
{
  "request_type": "delete",
  "requester_name": "Nguyễn Thị B",
  "requester_email": "b@gmail.com",
  "requester_phone": "0901234567",
  "description": "Tôi muốn xóa toàn bộ thông tin của mình"
}

Response 201:
{
  "request_id": "uuid",
  "request_type": "delete",
  "status": "received",
  "sla_deadline": "2026-06-04T00:00:00Z",  // 30 ngày
  "tracking_url": "https://erp.vuaantoan.com/privacy/requests/uuid"
}
```

**Auto-action**: Gửi email xác nhận cho KH + alert cho DPO (Letri).

#### GET `/customer/privacy/requests/:id/status`
KH tra cứu trạng thái yêu cầu (public endpoint với token xác thực).

```
Query: ?token=<email_verification_token>
Response 200:
{
  "request_id": "uuid",
  "status": "processing",
  "sla_deadline": "2026-06-04",
  "days_remaining": 22,
  "last_updated": "2026-05-13T10:00:00Z",
  "resolution_note": null   // Hiện khi completed
}
```

#### POST `/admin/privacy/requests/:id/process`
DPO/admin xử lý DSR.

```
Body:
{
  "action": "approve",    // "approve" | "reject" | "request_more_info"
  "resolution_note": "Đã xóa toàn bộ dữ liệu theo yêu cầu",
  "rejection_reason": null
}
Response 200: { "status": "completed", "completed_at": "..." }
```

#### POST `/admin/privacy/data-export`
Xuất toàn bộ dữ liệu của KH (GDPR-like data portability).

```
Query: ?customer_id=uuid&format=json
Body: { "data_scope": ["profile", "orders", "consents", "tickets"] }

Response 202:
{
  "export_job_id": "uuid",
  "status": "queued",
  "estimated_minutes": 5
}

// Khi hoàn thành, gửi email với download link (1-time token, 7 ngày)
```

#### POST `/admin/privacy/right-to-be-forgotten`
Xóa vĩnh viễn dữ liệu KH — yêu cầu Letri 2FA.

```
Query: ?customer_id=uuid
Headers:
  Authorization: Bearer <JWT admin>
  X-2FA-OTP: <6-digit TOTP>

Response 200:
{
  "customer_id": "uuid",
  "deleted_tables": [
    "customers (soft delete)",
    "orders (anonymized)",
    "consent_records (anonymized)",
    "address, phone, email (nullified)"
  ],
  "retained_for_legal": [
    "order_items (amounts kept, PII removed)",
    "audit_logs (retained 10 years, ID anonymized)"
  ],
  "audit_ref": "RTBF-2026-0001"
}
```

**KHÔNG xóa vật lý audit_logs** — chỉ anonymize PII fields. Ghi `document_audit_logs` event type `right_to_be_forgotten`.

#### GET `/customer/privacy/consents`
KH xem trạng thái tất cả consent của mình.

```
Headers: Authorization: Bearer <JWT customer>
Response 200:
{
  "consents": [
    {
      "consent_type": "marketing_email",
      "granted": true,
      "granted_at": "2026-01-15T...",
      "description": "Nhận email khuyến mãi và tin tức"
    },
    {
      "consent_type": "third_party_share",
      "granted": false,
      "revoked_at": "2026-03-20T..."
    }
  ]
}
```

#### POST `/customer/privacy/consents/update`
KH cập nhật consent (grant hoặc revoke).

```
Body:
{
  "updates": [
    { "consent_type": "marketing_sms", "granted": false },
    { "consent_type": "cookies_analytics", "granted": true }
  ]
}
Response 200: { "updated": 2, "revoked": ["marketing_sms"] }
```

**Note**: `pii_processing` và `cookies_necessary` không thể revoke qua API này — cần DSR `delete` hoặc `restrict`.

#### POST `/admin/privacy/breach-incidents`
DPO tạo incident khi phát hiện data breach.

```
Body:
{
  "incident_date": "2026-05-10T02:00:00Z",
  "title": "Unauthorized access to customer database",
  "description": "...",
  "breach_type": "unauthorized_access",
  "affected_customers_count": 150,
  "data_types_leaked": ["email", "phone", "address"]
}

Response 201:
{
  "incident_id": "uuid",
  "notify_72h_deadline": "2026-05-13T04:00:00Z",  // +72h
  "alert": "URGENT: Phải báo Bộ CA trước 2026-05-13 04:00 (72h deadline)"
}
```

**Auto-trigger**: n8n workflow gửi alert Telegram/email cho DPO + C1 Backend ngay lập tức.

#### POST `/admin/privacy/breach-incidents/:id/notify-customers`
Gửi thông báo hàng loạt đến KH bị ảnh hưởng.

```
Body:
{
  "channels": ["email", "sms"],
  "message_template": "Kính gửi {{name}}, chúng tôi thông báo...",
  "affected_customer_ids": ["uuid1", "uuid2", ...]   // hoặc để trống = tất cả KH bị ảnh hưởng
}
Response 202: {
  "notification_job_id": "uuid",
  "total_to_notify": 150,
  "estimated_minutes": 10
}
```

#### GET `/admin/privacy/dashboard`
DPO xem compliance score + open requests.

```
Response 200:
{
  "compliance_score": 87.5,
  "period": "2026-05",
  "breakdown": {
    "consent_rate_pct": 91.2,
    "dsr_on_time_pct": 100,
    "breach_notify_72h_rate": 100
  },
  "open_dsr": {
    "total": 3,
    "overdue": 0,
    "by_type": { "view": 1, "export": 1, "delete": 1 }
  },
  "active_breaches": 0,
  "last_breach": "2026-02-15"
}
```

---

## E-Signature Provider Comparison

| Provider | Pros | Cons | Cost | VN Legal Status |
|---|---|---|---|---|
| **FPT.eContract** | Bộ Tư pháp VN công nhận; API REST tiếng Việt; USB CA token integration; SLA 99.5%; support tiếng Việt | UI cũ; integration phức tạp hơn DocuSign | ~500k-1tr/tháng (gói 50-100 HĐ) | **Hợp lệ 100% cho HĐLĐ VN** |
| **CA1.com.vn** | VN, USB token hardware; chi phí thấp | API rất hạn chế; không có webhook | ~1tr/tháng | Hợp lệ VN |
| **VNPT eSign** | Telco VN, rộng khắp | Tài liệu API kém; ít startup support | ~600k/tháng | Hợp lệ VN |
| **DocuSign** | UX tốt nhất; API mạnh; webhook; template; bulk send; 99.99% SLA; SDK đa ngôn ngữ | Giá USD đắt ($25-40/user/tháng); không có chứng nhận VN riêng; data center ngoài VN | $300-500/tháng cho 10 user | Hợp lệ quốc tế (ESIGN, eIDAS) |
| **SmartSign VN** | VN mới; giá rẻ; cloud-native | Chưa test production; chưa có case study doanh nghiệp lớn | ~300k/tháng | Đang xin công nhận |

### Recommendation (Final)

**Wave 1-4 (hiện tại đến 12 tháng tới):**
- **FPT.eContract** cho: HĐLĐ + HĐ NCC + HĐ KH B2B (5 KH NMVAT)
- Adapter pattern: `IESignatureProvider` interface → `FptEcontractAdapter`

**Wave 5+ (khi có KH/NCC quốc tế):**
- Kích hoạt **DocuSign** thêm vào adapter: `DocuSignAdapter`
- FPT vẫn là primary cho HĐ pháp lý VN, DocuSign cho HĐ quốc tế

**Implementation:**
```typescript
// Adapter interface — không bao giờ hardcode provider
interface IESignatureProvider {
  createSigningRequest(doc: Document, signers: Signer[]): Promise<SigningRequest>;
  getSigningUrl(requestId: string, signerEmail: string): Promise<string>;
  webhookHandler(payload: unknown): Promise<SignatureEvent>;
  downloadCertificate(requestId: string): Promise<Buffer>;
}

// Factory theo config (không hardcode trong code)
class ESignatureFactory {
  static create(provider: string): IESignatureProvider {
    switch (provider) {
      case 'fpt_econtract': return new FptEcontractAdapter();
      case 'docusign':      return new DocuSignAdapter();
      default: throw new Error(`Unknown e-signature provider: ${provider}`);
    }
  }
}
// API key/secret KHÔNG bao giờ hardcode — đọc từ process.env hoặc Vault
```

---

## NĐ 13/2023 Compliance Checklist (10 Điều Chính)

Theo Nghị định số 13/2023/NĐ-CP ngày 17/4/2023 về bảo vệ dữ liệu cá nhân.

| # | Điều khoản | Yêu cầu | Trạng thái | Implementation |
|---|---|---|---|---|
| 1 | **Điều 11** — Đồng ý | Phải xin đồng ý rõ ràng, có thể rút | DESIGN | `consent_records` + API revoke |
| 2 | **Điều 9** — Quyền chủ thể | 6 quyền: view/correct/delete/export/object/restrict | DESIGN | `data_subject_requests` + 6 request_type |
| 3 | **Điều 23** — Thông báo vi phạm 72h | Báo Bộ CA trong 72h nếu breach > 100 KH | DESIGN | `data_breach_incidents` + n8n alert + notify_72h_deadline |
| 4 | **Điều 24** — Đánh giá tác động (DPIA) | Bắt buộc với dữ liệu nhạy cảm quy mô lớn | PENDING | Cần luật sư lập DPIA document thủ công |
| 5 | **Điều 28** — DPO | Chỉ định người phụ trách (Letri) | PARTIAL | Letri = DPO; cần đăng ký với Bộ CA |
| 6 | **Điều 26** — Hợp đồng xử lý | HĐ rõ ràng với bên xử lý thay (SaaS, vendor) | PENDING | Cần luật sư soạn Data Processing Agreement với FPT/DocuSign/R2 |
| 7 | **Điều 15** — Lưu trữ an toàn | Mã hóa, kiểm soát truy cập, audit log | DESIGN | AES-256 R2 + RLS Postgres + audit_logs retention 10 năm |
| 8 | **Điều 18** — Dữ liệu nhạy cảm | Xử lý riêng, đồng ý rõ ràng | DESIGN | `pii_sensitive` consent_type riêng; RBAC restrict |
| 9 | **Điều 30** — Báo cáo định kỳ | Báo cáo tuân thủ hàng năm | DESIGN | `pii_dashboard_metrics` monthly snapshot |
| 10 | **Điều 14** — Xóa dữ liệu | Xóa khi hết mục đích xử lý hoặc theo yêu cầu | DESIGN | Right-to-be-forgotten API + anonymize thay vì DELETE vật lý |

**Lưu ý quan trọng:**
- Điều 24 DPIA + Điều 26 DPA contracts: cần **luật sư chuyên PDPA/GDPR** soạn thảo — không thể tự làm
- Đăng ký DPO với Cục An ninh mạng Bộ Công an: Letri phải nộp đơn thủ công
- Retention 10 năm cho audit logs: Postgres partition by year + pg_partman tự động

---

## Alternatives Đã Xem Xét

### Alt 1: Dùng DocuSign cho tất cả
- **Lý do loại**: HĐLĐ ký bằng DocuSign có thể bị tranh chấp pháp lý tại tòa VN (chưa có chuẩn local); giá USD đắt cho scale VN

### Alt 2: Không dùng e-signature, chỉ scan
- **Lý do loại**: Không scalable khi KH B2B ở xa (PLHN, PLCT); không có version control; risk mất HĐ gốc

### Alt 3: Tự xây Privacy Center thủ công (no dedicated schema)
- **Lý do loại**: Không audit trail; không thể đáp ứng 30-day SLA DSR; không có compliance score cho DPO

### Alt 4: Mua SaaS Privacy Center (OneTrust, Osano)
- **Lý do loại**: $1000+/tháng; data KH phải sang server nước ngoài; không tích hợp native với ERP Postgres

### Alt 5: Dùng VNPT eSign thay FPT.eContract
- **Lý do loại**: API documentation kém; ít case study startup tech; FPT.eContract mature hơn trong hệ sinh thái NestJS

---

## Tham Khảo

- Nghị định 13/2023/NĐ-CP — https://vanban.chinhphu.vn/?pageid=27160&docid=207956
- BLLĐ 2019 — Điều 14 (HĐLĐ bằng lời nói), Điều 16 (nội dung HĐ), Điều 20 (HĐLĐ điện tử)
- Nghị định 45/2013/NĐ-CP — Hướng dẫn một số điều BLLĐ về thời giờ làm việc
- FPT.eContract API — https://econtract.fpt.vn/developer (cần account để xem full doc)
- DocuSign REST API v2.1 — https://developers.docusign.com/docs/esign-rest-api
- ADR-0009 Payroll 3P — docs/adr/0009-payroll-3p-compliance-vn.md (HĐLĐ template ref)
- ADR-0023 B2B Portal — docs/adr/0023-b2b-portal-nmvat-5-customers.md (HĐ B2B ref)
- ADR-0027 DR/BCP — docs/adr/0027-disaster-recovery-business-continuity.md (NĐ 13 breach runbook)
