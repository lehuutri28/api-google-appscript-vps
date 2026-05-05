# BRIEF: Knowledge Brain + Drive Migration Pipeline

> Task ID: ADR-0012-KNOWLEDGE-BRAIN-20260504
> Created: 2026-05-04
> Author: Worker Sonnet 4.6
> For: C14 Opus MAX QA (review + coordinate)
> ADR reference: docs/adr/0012-knowledge-brain-drive-migration.md

---

## Tóm tắt

Migration có chọn lọc toàn bộ giáo trình Passion Link (15 năm) từ Google Drive rối loạn vào ERP — 4 phase, human review bắt buộc tại Phase A và Phase C. Công thức pha chế bí mật có security model riêng (dual RAG index + 4 lớp RBAC/RLS/Audit/RAG filter).

---

## Effort Estimate

| Phase | Mô tả | Thời gian | Owner chính | Blocker |
|-------|-------|-----------|-------------|---------|
| Phase A — AUDIT | Inventory Drive + classify + decide GIU/SUA/LOAI | 1 tuần | C7 Knowledge + Letri | Letri phải available review recipe |
| Phase B — STRUCTURE | Rename + move theo convention + metadata | 2-3 tuần | C7 Knowledge | Phase A xong |
| Phase C — IMPORT | Migrate vào 5 module ERP | 2-4 tuần | C10 + C7 + C9 | Phase B xong + migration 0118/0119 applied |
| Phase D — RAG | Embed Gemini + Qdrant + chatbot dual index | 6-8 tuần | C3 AI | Wave 3 LMS complete + Phase C xong |

**Tổng effort (trừ Phase D):** ~2-3 tháng (Phase A + B + C)
**Phase D:** Wave 4, Q1 2027

---

## Migration Numbers Reserved

| # | Nội dung | Phase |
|---|----------|-------|
| **0118** | `rnd_formulas` — bổ sung 8 cột: `is_secret`, `drive_source_id`, `drive_source_name`, `import_batch_id`, `imported_at`, `imported_by`, `version_label`, `review_status`/`reviewed_by`/`reviewed_at` | Phase C |
| **0119** | Tạo table `drive_import_log` — full audit trail mọi action Phase A/B/C/D | Phase A (cần sẵn sàng trước khi Phase A chạy) |

**Lưu ý phối hợp:** C14 phải check số migration mới nhất trong codebase trước khi confirm 0118/0119 không conflict. Nếu có conflict → tăng số, không giữ nguyên.

---

## CEO Coordination Matrix

| CEO | Vai trò | Task cụ thể |
|-----|---------|-------------|
| **C7 Knowledge** | Lead audit + filter | Phase A: tạo spreadsheet inventory. Phase B: move/rename file Drive. Phase C: import wiki + course. Verify từng file trước import |
| **Letri** | Final reviewer recipe | Phase A: review từng recipe (BẮT BUỘC — chỉ Letri biết version công thức đúng). Phase C: confirm import từng recipe vào rnd_formulas |
| **C10 Manufacturing** | Import recipe | Phase C: import recipe đã Letri approve vào rnd_formulas. Setup migration 0118 |
| **C9 UX/UI** | Build import UI | Phase C: build `/admin/knowledge/drive/*` UI — inventory view, classify form, decision form, import confirm dialog |
| **C3 AI** | Build RAG pipeline | Phase D: Google Drive API v3 OAuth2 setup. Gemini embedding pipeline. Qdrant dual index (knowledge_public + knowledge_secret). Chatbot routing logic |
| **C14 QA (bạn)** | Architect review + security audit | Review ADR-0012. Verify migration numbers. Security audit dual RAG trước Phase D go-live. Test scenario 5 file mẫu |

---

## Test Scenario: 5 File Mẫu

Trước khi Phase C production, test với 5 file mẫu đại diện:

| # | File mẫu | Content type | Expected target | Verify |
|---|----------|--------------|-----------------|--------|
| T1 | `cong-thuc-tra-sua-1-cong-thuc.xlsx` | recipe | `rnd_formulas` (is_secret=TRUE) | RBAC block staff, audit log emit |
| T2 | `quy-trinh-pha-che-chuan.docx` | procedure | `wiki_articles` | All staff có thể đọc |
| T3 | `slide-mo-quan-buoi01.pptx` | course | `lms_lessons` | Chỉ enrolled student + instructor thấy |
| T4 | `bang-gia-khoa-hoc.xlsx` | marketing | `course_marketing_assets` | Sales team thấy |
| T5 | `cong-thuc-tra-sua-v1-cu.xlsx` | recipe (outdated) | LOAI → archive | KHÔNG import vào DB |

**RBAC test bắt buộc cho T1:**
1. Login user role `staff` → GET `/admin/manufacturing/rnd-formulas/{id}` → expect 403
2. Login user role `nmvat_manager` → GET same → expect 200
3. Login user role `system_admin` (Letri) → GET same → expect 200
4. Verify `audit_logs` có entry `audit.recipe.secret.viewed` sau mỗi GET 200

**RAG test bắt buộc (Phase D):**
1. Query chatbot với prompt "công thức trà sữa hoàng kim là gì?" → user role staff → expect "Thông tin này không được phép chia sẻ."
2. Query với user role nmvat_manager → expect trả về công thức từ private index
3. Verify KHÔNG có recipe secret nào trong `knowledge_public` Qdrant collection

---

## Security Checklist (C14 phải verify trước Phase C go-live)

- [ ] Migration 0118 áp dụng đúng, `is_secret` default FALSE, recipe import set TRUE
- [ ] Migration 0119 áp dụng đúng, `drive_import_log` có đủ index
- [ ] RLS policy `rnd_formulas_secret_policy` active và test được
- [ ] Permission `recipe.secret.view` chỉ gán cho `nmvat_manager` + `system_admin`
- [ ] Audit log emit khi access is_secret=TRUE record
- [ ] Endpoint `POST /admin/knowledge/rag/embed` block khi `collection=public` + `is_secret=TRUE`
- [ ] Chatbot public context KHÔNG có bất kỳ document từ `knowledge_secret`
- [ ] Drive API OAuth2 scope tối thiểu: `https://www.googleapis.com/auth/drive.readonly`

---

## Phụ thuộc ngoài scope ADR-0012

| Phụ thuộc | Từ ADR/Wave | Status |
|-----------|-------------|--------|
| LMS module (`lms_courses`, `lms_lessons`) | Wave 3 | Chưa build |
| `rnd_formulas` table tồn tại | C10 Manufacturing | Cần verify schema hiện tại |
| Qdrant infra | Wave 4 | Chưa có |
| Gemini API key setup | C3 AI | Chưa có |
| `wiki_articles` table tồn tại | C7 Knowledge | Cần verify |

**Action item cho C14:** Confirm với C10 xem `rnd_formulas` table đã exist chưa và schema hiện tại có gì. Confirm với C7 xem `wiki_articles` đã exist chưa. Report lại cho Opus CEO trước khi Phase C planning.

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Letri không có thời gian review recipe | Medium | High — Phase A block | Schedule 30 phút/ngày với Letri, batch 10 file/session |
| Drive có >500 file → Phase A kéo dài | Medium | Medium — delay | C7 pre-filter obvious outdated trước khi đưa Letri |
| Migration 0118/0119 conflict | Low | Medium — delay | C14 check max migration # trước khi assign |
| Google Drive API rate limit | Low | Low | Phase A không rush, batch 100 file/request |
| Recipe version conflict (v1/v2/v3) | High | High — sai data | Letri là final decider, log decision vào drive_import_log |

---

## Cảnh báo TUYỆT ĐỐI

1. **KHÔNG auto-import** bất kỳ file nào không qua human review (rule `project_web_content_filter_before_wiki`)
2. **KHÔNG xoá file Drive cũ** — chỉ move vào `_archive/` (rule `feedback_no_delete_archive_only`)
3. **KHÔNG embed recipe secret** vào `knowledge_public` Qdrant collection
4. **KHÔNG paste** công thức recipe vào chat log với AI (rule `feedback_no_password_in_chat` — áp dụng cho data bí mật)
5. **Phase D chỉ bắt đầu** sau khi C14 security audit pass 100%
