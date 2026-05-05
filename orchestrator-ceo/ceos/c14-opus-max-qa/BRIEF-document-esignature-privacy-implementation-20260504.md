# BRIEF: Document Management + E-Signature + Privacy Center NĐ 13/2023

> Created: 2026-05-04
> ADR: [ADR-0034](docs/adr/0034-document-esignature-privacy-center.md)
> Author: Worker Sonnet 4.6
> Status: PENDING — chờ Opus CEO review + Letri ACK + Luật sư review NĐ 13 + C1 BE confirm migration slot
> Effort: 6-8 tuần
> Model: Worker Sonnet 4.6 (claude-sonnet-4-6)

---

## Tóm tắt 3 dòng

2 module: (A) Document Management + E-Signature — số hóa toàn bộ HĐ/cert, ký số online qua FPT.eContract + DocuSign, approval workflow, OCR; (B) Privacy Center — tuân thủ NĐ 13/2023 với DSR portal, consent granular, right-to-be-forgotten yêu cầu 2FA, breach notification 72h tự động.

12 bảng schema (migration 0280-0291) + 18 REST endpoint + adapter pattern e-signature cho phép swap provider không rewrite.

---

## Phân rã Effort theo Wave

| Wave | Module | Nội dung | Tuần | Owner |
|---|---|---|---|---|
| W1 | Schema + Infra | Migration 0280-0291 + R2 bucket config + encryption key setup | 1-2 | C1 BE |
| W2 | DMS Core | Upload/version/template + OCR job | 2-3 | C1 BE |
| W3 | E-Signature | FPT.eContract adapter + sign-request + KH sign flow + OTP | 3-4 | C1 BE |
| W4 | Approval Workflow | Approval chain + notify approver + document status machine | 4-5 | C1 BE |
| W5 | Privacy Center | DSR portal + consent API + data export + RTBF 2FA | 5-6 | C1 BE |
| W6 | Breach Module | Incident create + 72h alert n8n + bulk notify KH | 6-7 | C1 BE + N8N |
| W7 | DPO Dashboard + QA | Compliance score + 10 test case + luật sư review | 7-8 | C14 QA + Letri |

---

## Migration Numbers Reserved

**Slot: 0280-0291** (12 migrations, liên tục)

| Migration | Table | Ghi chú |
|---|---|---|
| 0280 | `documents` | Core document registry |
| 0281 | `document_versions` | Version history |
| 0282 | `document_signatures` | E-signature records |
| 0283 | `document_templates` | Contract templates |
| 0284 | `document_approval_workflows` | Approval chain |
| 0285 | `document_ocr_extractions` | OCR/AI extraction |
| 0286 | `data_subject_requests` | DSR NĐ 13 |
| 0287 | `consent_records` | Consent management |
| 0288 | `data_export_jobs` | Data portability |
| 0289 | `data_breach_incidents` | Breach registry |
| 0290 | `data_breach_notifications` | Breach notification log |
| 0291 | `pii_dashboard_metrics` | DPO dashboard |

**Lưu ý phối hợp**: C1 BE phải verify slot 0280-0291 chưa bị ADR khác claim trước khi tạo migration files. Nếu conflict → báo Opus CEO quyết định renumber.

---

## Cần Letri Quyết / Cung Cấp

### URGENT (chặn W3 — E-Signature):
1. **Cấp FPT.eContract account**: truy cập https://econtract.fpt.vn → đăng ký tài khoản doanh nghiệp → nhận API key (KHÔNG paste API key vào chat — cấp qua 1Password hoặc gõ tay vào .env)
2. **Quyết định có dùng DocuSign Wave 1 hay chờ Wave 5**: nếu chờ Wave 5 → bỏ qua DocuSign setup ban đầu, chỉ implement adapter rỗng

### Cần trước W5 — Privacy Center:
3. **DPO chính thức**: Xác nhận Letri là DPO chính thức của Vua An Toàn. Cần đăng ký với Cục An ninh mạng Bộ Công an (Letri tự nộp thủ công — ERP không thể làm thay)
4. **Luật sư review DPIA**: Điều 24 NĐ 13/2023 yêu cầu DPIA (Data Protection Impact Assessment) nếu xử lý dữ liệu nhạy cảm quy mô lớn. Cần luật sư chuyên PDPA/GDPR soạn thảo — không thể tự làm

### Cần trước Go-live:
5. **Luật sư review Data Processing Agreement** với FPT.eContract và Cloudflare R2 (Điều 26 NĐ 13)
6. **HĐLĐ template v2.x approved**: Luật sư lao động đã review HĐLĐ template chưa? ADR-0009 đề cập nhưng chưa có ký

---

## Cost Estimate

| Khoản mục | Chi phí | Tần suất | Ghi chú |
|---|---|---|---|
| FPT.eContract | ~500k-1tr | Tháng | Gói 50-100 HĐ/năm |
| DocuSign (Wave 5+) | $300-500 (~7-12tr) | Tháng | Chỉ khi có KH quốc tế |
| Cloudflare R2 (documents) | ~100-300k | Tháng | ~50GB/năm PDF |
| Google Vision API (OCR) | ~200-500k | Tháng | ~1000 trang/tháng |
| **Tổng Wave 1-4** | **~800k-1.8tr** | Tháng | Chỉ FPT + R2 + OCR |
| **Tổng Wave 5+** | **~8-14tr** | Tháng | Thêm DocuSign |

---

## Security Requirements (không thương lượng)

1. **AES-256 at rest**: tất cả PDF/DOCX lưu R2 với SSE-C hoặc SSE-S3 managed key
2. **Key rotation**: KMS key rotate mỗi 90 ngày tự động
3. **Signed URL**: URL download HĐ expire sau 1 giờ (không expose direct link vĩnh cửu)
4. **Audit log mọi access**: ai xem HĐ + khi nào + IP — giữ 10 năm (BLLĐ 2019 + NĐ 13)
5. **Right-to-be-forgotten yêu cầu 2FA**: TOTP 6 số — không thể thực hiện qua API không có OTP
6. **API key e-signature**: KHÔNG bao giờ hardcode hoặc paste vào code/chat — chỉ từ `process.env`
7. **RTBF không xóa vật lý audit_logs**: chỉ anonymize PII, giữ record shell 10 năm

---

## 10 Test Case QA (C14 phụ trách)

| # | Test Case | Expected |
|---|---|---|
| TC-01 | Upload HĐ B2B 150tr → auto trigger approval workflow 2 cấp | `status=pending_approval`, 2 approver nhận email |
| TC-02 | Approver 1 approve → Approver 2 nhận email; Approver 2 approve → status=pending_signature | Đúng sequence |
| TC-03 | Gửi sign-request qua FPT.eContract → KH nhận email link ký | Link có JWT scope=doc_sign |
| TC-04 | KH ký qua OTP link → document.status=active, certificate_url populated | Signature record đầy đủ |
| TC-05 | KH gửi DSR `delete` → nhận confirm email + DPO alert | SLA 30 ngày set, status=received |
| TC-06 | DPO xử lý DSR → status=completed, KH nhận email thông báo | completed_at populated |
| TC-07 | RTBF endpoint không có 2FA OTP → 403 Forbidden | KHÔNG xóa data |
| TC-08 | RTBF thành công → PII nullified, audit_log giữ (anonymized) | `email=NULL`, audit_log còn |
| TC-09 | Tạo breach incident 150 KH → notify_72h_deadline correct, n8n alert trigger | Alert đến Letri trong 5 phút |
| TC-10 | KH revoke consent marketing_sms → consent_records.revoked_at set, audit trail | `granted=false`, chain linked |

---

## Phối Hợp Các CEO

| CEO | Việc cần phối hợp |
|---|---|
| **C1 BE** | Implement migration 0280-0291 + NestJS services + R2 integration |
| **C4 Finance** | Invoice type trong documents.type (`invoice`) → link sang AR/AP ADR-0022 |
| **C5 People** | HĐLĐ template → link với employee record (hr-payroll) ADR-0009 |
| **C9 UX/UI** | Privacy Center portal UI (KH-facing) + DPO dashboard + sign flow mobile-first |
| **C14 QA** | 10 test case trên + regression test cho ADR-0023 B2B Portal (cert download) |
| **N8N** | 72h breach alert workflow + DSR received notification + export job complete |
| **Letri (DPO)** | Approve luật sư review; cấp FPT account; confirm RTBF từng case |

---

## Open Questions (chờ Opus CEO quyết)

1. **Migration slot 0280-0291**: Có conflict với ADR khác đang in-flight không? Cần Opus verify TASK_LOG
2. **OCR provider**: Google Vision API (dễ setup) hay AWS Textract (chính xác hơn cho tiếng Việt)? Cần test trước quyết
3. **Consent cookies_necessary**: Có nên force-set `granted=TRUE` tự động khi KH register không? (GDPR cho phép, NĐ 13 chưa rõ)
4. **Data export scope**: DSR `export` có bao gồm `order_items`, `payment_history` không? Hay chỉ profile + consents?
5. **HĐLĐ paper fallback**: Nếu NV không có smartphone/email → vẫn cần quy trình ký giấy. DMS track như `signature_type=wet` scan, nhưng approval flow có khác không?
