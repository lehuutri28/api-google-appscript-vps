# BRIEF: LMS Workflow Automation — Passion Link Training Pipeline

**BRIEF ID:** LMS-WORKFLOW-20260504
**Date:** 2026-05-04
**Từ:** Worker Sonnet 4.6 (audit + design)
**Gửi:** C14 Opus Max QA (review + dispatch implementation)
**ADR:** ADR-0029 (`docs/adr/0029-lms-workflow-automation.md`)
**Priority:** HIGH — Letri yêu cầu trực tiếp 4/5 14:30

---

## 1. Bối cảnh nhanh

Letri muốn hệ LMS Passion Link tự động hoá 7 bước:
1. Tư vấn (lead) → 2. Chốt lớp + cọc → 3. Xếp lớp học → 4. Điểm danh → 5. Hỏi đồng ý thi → 6a. Thi → Cert TRAINING_PASSED → 6b. Không thi → Cert COMPLETION

**Audit kết quả:** Hệ hiện tại có ~55% coverage. 2 bước MISSING hoàn toàn (Tư vấn lead, Decision poll). 3 bước PARTIAL (cọc, thi, cert).

---

## 2. Audit Gap Summary (Evidence)

| Bước | Status | Evidence |
|------|--------|----------|
| 1. Tư vấn | MISSING | Không có bảng/endpoint consultation. Chỉ có customers.enrollmentStatus='interested' |
| 2. Chốt lớp + cọc | PARTIAL | courseDeposits (schema line 9) có sẵn nhưng không có /lms/consultations/:id/convert endpoint |
| 3. Xếp lớp | EXISTS | lmsClasses (lms.ts:56) + enrollStudent (controller line 71) đầy đủ |
| 4. Điểm danh | EXISTS | lmsAttendance (lms.ts:108) + bulkAttendance (service line 435) đầy đủ |
| 5. Hỏi thi? | MISSING | Không có decision_poll, không có Zalo trigger |
| 6a. Thi + điểm | PARTIAL | lmsExams có (lms.ts:150) nhưng thiếu passing_score, thiếu per-student result table |
| 6b/7. Chứng chỉ | PARTIAL | lmsCertificates có (lms.ts:202) nhưng thiếu certificate_type, QR verify, PDF gen |

---

## 3. Scope Implementation

### 3.1 Schema changes — 6 migrations

| Migration | Action | Bảng | Mô tả |
|-----------|--------|------|-------|
| 0106 | CREATE | lms_consultations | Pipeline tư vấn: source FB/Zalo/web/walk-in, consultant_id, status 7 stage |
| 0107 | CREATE | lms_exam_results | Kết quả thi per-student: score, grade A/B/C/D, passed, attempt_no |
| 0108 | CREATE | lms_certificate_templates | Template HTML/CSS per course + cert type. signature_image_url (S3) |
| 0109 | ALTER | lms_class_students | Thêm: exam_decision, exam_decision_token, exam_decision_expires_at |
| 0110 | ALTER | lms_certificates | Thêm: certificate_type, qr_verify_token, qr_verify_url, exam_score, exam_grade, signed_by |
| 0111 | ALTER | lms_exams | Thêm: passing_score (default 5.0), exam_type_detail |

**CRITICAL:** Verify số mới nhất production = 0105 (supplier_branches). Số 0106-0111 là đề xuất. C14 confirm trước apply.

### 3.2 Backend — 14 endpoints mới (thêm vào lms.controller.ts + lms.service.ts hiện có)

**Consultation pipeline (4 endpoints):**
- POST /admin/lms/consultations
- PATCH /admin/lms/consultations/:id
- POST /admin/lms/consultations/:id/convert
- GET /admin/lms/consultations

**Decision poll (3 endpoints — 2 public, 1 admin):**
- POST /admin/lms/classes/:id/decision-poll (admin trigger)
- GET /public/lms/exam-decision?token=XXX (KH view, no auth)
- POST /public/lms/exam-decision/:token (KH submit, no auth)

**Exam results (2 endpoints):**
- POST /admin/lms/exams/:id/results (bulk nhập điểm + auto grade)
- GET /admin/lms/exams/:id/results

**Certificates (4 endpoints — 2 admin, 1 public, 1 student):**
- POST /admin/lms/certificates/generate
- POST /admin/lms/certificates/:id/sign
- GET /public/lms/certificates/verify?t=TOKEN (no auth)
- GET /student/lms/me/certificates (customer auth)

**Dashboard (1 endpoint):**
- GET /admin/lms/dashboard/workflow-funnel

### 3.3 n8n automation (C11 phụ trách — coordinate)

| Trigger | Action |
|---------|--------|
| Course deposit status = paid | Gọi /admin/lms assign cohort |
| lms_classes.status = completed | Trigger decision-poll cho tất cả active students |
| exam_decision submitted = yes_exam | Notify admin tạo exam |
| certificate.status = approved | Generate PDF + gửi Zalo/email KH |

**Note:** TUYỆT ĐỐI KHÔNG restart n8n Docker (memory rule feedback_n8n_docker_dont_touch).

### 3.4 Frontend (C9 UX + worker Sonnet)

**Các page mới:**
1. `/admin/lms/consultations` — Pipeline kanban view (7 stage columns) hoặc list view
2. `/admin/lms/certificates/templates` — Quản lý template chứng chỉ
3. `/admin/lms/certificates/generate` — Trigger generate batch
4. `/public/verify/cert` — Public cert verify page (Crystal Glass UI)

**Extend các page hiện có:**
- `/admin/lms/classes/:id` — Thêm tab "Quyết định thi" + "Chứng chỉ"
- `/admin/lms/exams/:id` — Thêm bảng nhập điểm per-student với auto-grade preview

---

## 4. Effort & Timeline

| Phase | Tuần | Task | Assignee |
|-------|------|------|----------|
| P1: Schema | W1 | Migrations 0106-0111 + seed template | Worker Sonnet |
| P2: Backend | W1-W2 | 14 endpoints + service logic + grade algo | Worker Sonnet |
| P3: Frontend | W2-W3 | Consultation pipeline UI + Cert templates | Worker Sonnet + C9 UX |
| P4: n8n | W3 | 4 automation flows | C11 n8n |
| P5: Public pages | W3-W4 | Verify page + Student cert download | Worker Sonnet |
| P6: QA | W4-W5 | 8 test case + deploy | C14 QA + C8 |

**Total: 4-5 tuần (ước tính). Tuỳ theo C14 ưu tiên song song.**

---

## 5. Test Cases (8 case bắt buộc)

| Case | Input | Expected Output |
|------|-------|-----------------|
| TC-01: Lead → Cert (có thi, PASS) | consultation → convert → attend → yes_exam → score=8 | Cert TRAINING_PASSED, grade=B, QR valid |
| TC-02: Lead → Cert (không thi) | consultation → convert → attend → no_exam | Cert COMPLETION, no score/grade |
| TC-03: Thi FAIL → fallback COMPLETION | yes_exam → score=4 | status=failed_exam, offer retake. IF no retake → Cert COMPLETION |
| TC-04: Thi lần 2 (retake) | failed_exam → score=7 lần 2 | lms_exam_results.attempt_no=2, grade=B, Cert TRAINING_PASSED |
| TC-05: Multiple cohort cùng khoá | 2 lớp K2026-05-001 và K2026-06-001 | Cert của mỗi KH đúng cohort, QR token unique |
| TC-06: QR verify public | qr_verify_token valid | 200 + student_name + course + grade (nếu TRAINING) |
| TC-07: QR verify fake token | random string | 404 not found |
| TC-08: decision-poll token expire | token cũ 8 ngày | 410 Gone, hướng dẫn liên hệ Passion Link |

---

## 6. Coordinator

| Người | Vai trò | Action cần |
|-------|---------|-----------|
| C14 Opus Max QA | Review ADR + approve migration numbers | Confirm 0106-0111 |
| C7 Knowledge | Lưu template chứng chỉ vào wiki | Upload template HTML mẫu sau khi Letri duyệt design |
| C5 People | Template chứng chỉ liên quan HR (NV đào tạo) | Sync nếu cần chứng chỉ cho NV nội bộ |
| C11 n8n | 4 automation flow n8n | Không restart Docker, chỉ thêm workflow mới |
| C9 UX | Consultation pipeline UI + Crystal Glass cert | Xem mẫu cert PDF design trong ADR-0029 section 6 |
| Letri | Cung cấp chữ ký + template chứng chỉ hiện tại | Letri scan chữ ký → upload S3 → ghi URL vào lms_certificate_templates |

---

## 7. Phụ thuộc

- Phase 1 course_deposits (migration 0103) — ĐÃ CÓ
- Phase 1 refund_requests (migration 0104) — ĐÃ CÓ
- Zalo OA account active — CHECK C11
- S3/CDN cho signature image — CHECK C6 Platform
- PDF generation service (Puppeteer serverless hoặc n8n HTTP node) — CHECK C11

---

## 8. Không làm (defer)

- Retake policy + phí retake — Phase 2
- Online exam tự thi qua web — Phase 3
- Blockchain cert anchor — Phase 4
- LMS portal cho học viên (full portal) — Long-term

---

## 9. Deploy Rules (theo HYBRID strategy)

- CODE THÊM KHÔNG SỬA CŨ: Thêm columns (ALTER ADD COLUMN), không DROP/RENAME existing
- BACKUP trước mỗi migration apply production
- WAVE: P1 schema → smoke test → P2 backend → smoke test → P3 FE → smoke test
- KHÔNG bypass safe-deploy confirm (memory rule feedback_no_bypass_safe_deploy_confirm)

---

*BRIEF | Worker Sonnet 4.6 | 2026-05-04 | Model: claude-sonnet-4-6*
