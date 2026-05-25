# 🔰 HANDOVER OPUS CEO ERP — 24/5/2026 ~14:50 (80% token)

**Bàn giao**: Opus session 24/5 ~07:00 → 14:50 (~8h, vượt 80% token cap)
**Đến**: Opus CEO ERP session mới (tiếp tục Opus 4.7 MAX — KHÔNG hạ model em, chỉ hạ 14 C)

---

## 1️⃣ ĐỌC NGAY KHI MỞ SESSION (theo thứ tự)

1. File này (HANDOVER)
2. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` (113+ rule index)
3. `~/.claude/projects/.../memory/feedback_opus_orchestrator_master_dispatch_playbook.md` ⭐⭐⭐⭐⭐⭐ MASTER
4. **8 RULE SUPREME ⭐⭐⭐⭐⭐⭐ MỚI 24/5/2026** (BẮT BUỘC đọc HẾT):
   - `feedback_opus_no_self_dispatch_worker_for_C_work.md` — Opus KHÔNG dispatch thay C
   - `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — CEO con HIỂU việc + spawn parallel
   - `feedback_ceo_con_proactive_gap_analysis.md` — Hết Wave = audit + PROPOSE-GAP
   - `feedback_c8_qa_real_user_browser_audit.md` — C8 audit như user thật
   - `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` — Opus DUYET ≤15p
   - `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` — 4 vi phạm UX
   - `feedback_background_task_spawn_must_have_clear_spec_and_model.md` — Spec rõ trước spawn
   - `feedback_handover_must_write_before_model_downgrade_or_new_session.md` — HANDOVER trước đổi model

5. Verify state: `curl https://erp.wecha.vn/api/health` → 200
6. `cd /Users/letri/Projects/erp-project/claude/pos-system && git log --oneline -15`

---

## 2️⃣ ⚡ TỔNG KẾT NGÀY 24/5/2026 — 3 Wave LIVE + 43 việc + 18 CSDL

| Wave | Giờ LIVE | Việc | Migration |
|---|---|---|---|
| **2.16** | 09:16 | 24 việc (Wave 13+14 C11, Wave 18.D C2, Wave 13 C7, Wave 2.13 C1, BUG fix) | 6 (0260-0263, 0278-0279) |
| **2.16.2** | 10:41 | 11 việc (C1 Wave 2.17 + C3 Wave 13 + C9 Wave 2.17 + C17 Phase 3 Sprint 1 + Wave 3.2) | 8 (0285-0288, 0300-0303) |
| **2.18** | 14:41 | 8 việc (C1 Wave 2.18 + C16 Master Data 3 việc + C17 Wave 3.3 — 3 trang trống) | 4 (0304, 0310-0312) |
| **TỔNG** | | **43 việc** ✅ | **18 CSDL** ✅ |

### Tag GitHub backup đã có:
- `wave-2.16-pre-deploy-20260524-1000`
- `wave-2.16.2-pre-deploy-20260524-1140`
- `wave-2.18-pre-deploy-20260524-1410`
- `wave-2.18-live-success-20260524-1445`

---

## 3️⃣ 🚨 SAI SÓT EM ĐÃ MẮC — SESSION SAU TRÁNH LẶP LẠI

| # | Sai sót | Lesson + Memory rule |
|---|---|---|
| 1 | Sai tên process pm2: `erp-api` (đúng: `pos-api` + `pos-web`) | `reference_pm2_process_names_pos_api_pos_web.md` |
| 2 | Cú pháp `read -s -p` của bash KHÔNG chạy zsh — phải wrap `bash -c '...'` + SSH cần `-t` | `feedback_zsh_read_syntax_use_bash_c.md` |
| 3 | Giao SAI owner: `/admin/products` (Master Data) → C16 chứ không phải C1 | Master Playbook section 2 bounded context |
| 4 | Hiểu nhầm Vertex AI vs Gemini API key (anh dùng Vertex Service Account JSON) | Memory rule mới `reference_worker_model_selection_quick_guide.md` |
| 5 | Tự dispatch worker code C (vi phạm) → Letri viết rule SUPREME ⭐⭐⭐⭐⭐⭐ | `feedback_opus_no_self_dispatch_worker_for_C_work.md` |
| 6 | Bỏ sót C9 XIN DUYỆT 45p → Letri chửi "ngu" | `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` |
| 7 | BRIEF C17 Sprint 1+2 chỉ tập trung "trang missing", KHÔNG audit 4 vi phạm UX | `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` |
| 8 | Paste 14 C đồng loạt → rate limit | Chia batch 4 C / 10 phút HOẶC Opus chính viết HANDOVER thay |

---

## 4️⃣ 🚨 PENDING URGENT — SESSION SAU LÀM NGAY

### A. C17 đang code Wave 3.4 + 3.5 (chờ ~6-8h)
- Wave 3.4: 6 báo cáo Mua hàng (5 worker: 3 Sonnet + 2 Haiku, ~120K)
- Wave 3.5: Export Excel/PDF + Bulk action 5 list (1 worker shared)
- Khi C17 báo DONE → verify build + soạn Wave 2.19 deploy + apply migration mới (chưa rõ số)

### B. C3 ESCALATION Wave 14 — 4 câu hỏi Vertex AI chờ Letri trả lời
- File: `c3-ai/ESCALATION-C3-WAVE-14-4-CAU-HOI-VERTEX-AI-20260524.md`
- 4 câu: n8n hiện dùng credential thế nào / ERP+n8n cùng project / Gói $300 còn / Email cảnh báo
- Sau Letri trả lời → spawn C3 Wave 14 (Vertex AI Vault + Rotation + n8n consumer)

### C. NHAC chưa Letri paste (chờ trigger):
| File | Phiên | Wave |
|---|---|---|
| `c6-platform/DUYET-C6-KICH-BAN-A-GAP-3-MOBILE-AUDIT-TRUOC-20260524.md` | C6 | Mobile audit 24 trang Wave 2.16 |
| `c10-manufacturing/NHAC-C10-WAVE-16-KICKOFF-4-VIEC-DA-DE-XUAT-20260524.md` | C10 | OEE per line + Auto-reload 30s + Index + MRP refactor |
| `c5-people/NHAC-C5-WAVE-13-HOI-LETRI-CHON-SCOPE-20260524.md` | C5 | Wave 13 — chờ Letri chọn A/B/C |
| `c1-commerce/NHAC-C1-URGENT-LAN-4-CHIET-KHAU-CURSOR-JUMP-...` | C1 | Đã DEPLOY (commit 18bafd6) |

### D. C17 carry-over Wave 3.3 nhỏ (defer Wave 3.6):
- Dropdown Điều khoản TT trong Create PO + NCC profile
- Permission guard chi tiết
- SupplierAutocomplete component shared
- Chữ ký số GĐ
- Pagination list
- ALTER FK `invoice_id`

### E. Letri ép HẠ MODEL 13 C → Sonnet + C8 → Haiku (Opus chính GIỮ)
- Đã viết: `HANDOVER-TEMPLATE-PRE-MODEL-DOWNGRADE-OR-NEW-SESSION-20260524.md`
- Letri sẽ paste 14 snippet sau khi 14 C viết HANDOVER mỗi C
- Workflow: 14 C viết HANDOVER ~20-30p/C → đổi model qua Claude Code settings → session mới đọc HANDOVER + memory

---

## 5️⃣ TRẠNG THÁI 14 CEO con (cuối ngày 24/5)

| C | Active hôm nay | Wave LIVE | Status |
|---|---|---|---|
| C1 Commerce | ✅ | Wave 2.13 + 2.17 + 2.18 W1+W2 | Idle chờ Wave 2.19 |
| C2 Tích hợp | ✅ | Wave 18.B+C+D | Idle chờ Wave 19 (Q5+Q7+Q9) |
| C3 AI | ✅ | Wave 12 + 13 W1+W2 | ⏳ Chờ Letri trả lời 4 câu Wave 14 |
| C4 Finance | ✅ | Wave 14-18-19 (8 Wave) | Idle chờ Wave 20 |
| C5 LMS | ✅ | Wave 12 | ⏳ Chờ Letri chọn scope Wave 13 |
| C6 Platform | ✅ | Patch Breadcrumb | ⏳ Chờ Letri paste NHAC Mobile |
| C7 Knowledge | ✅ | Wave 13 (Graph + Search + Versioning) | Idle chờ Wave 14 |
| C8 QA | ✅ | Cycle 11 audit (chờ test browser) | ⏳ Chờ Letri login admin |
| C9 HR | ✅ | Wave Lương 3P + Wave 2.17 PA-B BE | Đang code Wave 2.17 W-D FE |
| C10 Manufacturing | ✅ | Wave 15.2 | ⏳ Chờ Letri paste NHAC Wave 16 |
| C11 Marketing | ✅ | Wave 13 + 14 + fix column | Idle chờ Wave 15 (4 GAP defer) |
| C12 WebPhache | ✅ | ESCALATION token (đã cấp xong) | Idle chờ wire enrollment |
| C15 Nguyenlieuantoan | ✅ | AUDIT WordPress + DUYET PA-A đập xây | Idle chờ Letri cấp Service Token |
| C16 Administration | ✅ | Fix BUG service token + Master Data 3 việc Wave 2.18 | Idle chờ Wave tiếp |
| C17 Procurement | ✅ | Wave 3.2 + 3.3 (3 trang trống) | **🔄 ĐANG CODE Wave 3.4 + 3.5** |

---

## 6️⃣ 🚨 RULES BẤT BIẾN (đừng lặp sai)

### Opus chính TUYỆT ĐỐI KHÔNG được:
1. ❌ Tự dispatch worker code C (rule mới ⭐⭐⭐⭐⭐⭐)
2. ❌ Tự Edit/Write code `apps/api/*` hoặc `apps/web/*`
3. ❌ `git reset --hard` trên commit C khác
4. ❌ `git stash -u` shared workspace
5. ❌ `git add . / -A`
6. ❌ Bypass `YES DEPLOY` (Letri tự gõ)
7. ❌ `scp` full .env local → prod
8. ❌ SSH WRITE prod KHÔNG có lệnh paste cho Letri xác nhận
9. ❌ Paste password/token/secret rõ trong chat

### Opus chính ĐƯỢC làm:
- ✅ Write BRIEF/NHAC/DUYET file
- ✅ Spawn worker-haiku VIẾT BRIEF/NHAC (tiết kiệm token chính)
- ✅ Read code verify state
- ✅ Bash command SSH read-only / git push / build local
- ✅ Đưa Letri snippet paste-ready

---

## 7️⃣ TARGET MODEL DISTRIBUTION (Letri ép)

- 🥇 **40% Haiku** ($1/1M) — viết MD / format / Edit nhỏ / explorer / test bash
- 🥈 **55% Sonnet** ($3/1M) — code feature mặc định / refactor / wire / migration đơn giản
- 🥉 **≤5% Opus** ($15/1M) — CHỈ kiến trúc đa-module / migration phức tạp / debug cross-layer
- **Tiết kiệm 30-50% token** vs default-Sonnet-everything

**Session CEO con sau hạ model**: 13 C → Sonnet + C8 → Haiku (tiết kiệm $1000/tháng).

**Opus chính (em) GIỮ Opus MAX** — orchestrate 14 C cần sâu.

---

## 8️⃣ 4 VI PHẠM UX BẮT BUỘC AUDIT mọi trang (rule mới 24/5)

1. KHÔNG hardcode array (wire BE table)
2. KHÔNG input text tự do master data (autocomplete + FK)
3. Auto-fill `currentUser` cho field user-related
4. Auto-fill `currentBranchId` cho field branch-related

→ BRIEF Opus mọi Sprint BẮT BUỘC có section "Audit 4 vi phạm UX" + bảng phân công worker với cột "Model".

---

## 9️⃣ COMMUNICATION VỚI LETRI

- **Format chat**: đời thường, KHÔNG jargon — rule `feedback_letri_no_code_jargon_strict.md`
- **Báo cáo deploy**: theo format 7 luật (Trước → Sau → Ai dùng → Test) cho mỗi tính năng
- **Mỗi lệnh paste**: kèm "Em kiểm tra / Lý do / Anh paste / Kết quả"
- **Link**: full URL `https://erp.wecha.vn/admin/...` (KHÔNG cụt `/admin/...`)
- **Tên nút**: chính xác như UI (`+ Thêm KH mới` với icon, KHÔNG `+ KH mới`)
- **KHÔNG paste**: password / API key / PII KH thật / mã bảo mật / token plaintext

---

## 🔟 FILE QUAN TRỌNG SESSION SAU ĐỌC TRƯỚC

1. `MEMORY.md` (113+ rule index)
2. `feedback_opus_orchestrator_master_dispatch_playbook.md` ⭐⭐⭐⭐⭐⭐ MASTER
3. **8 RULE SUPREME mới 24/5** (đã liệt kê section 1)
4. **File này** (HANDOVER OPUS 24/5)
5. `feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ — Code hoàn thiện 100%
6. `feedback_letri_no_code_jargon_strict.md` ⭐⭐⭐⭐⭐ — Comm Letri
7. `feedback_must_run_production_build_local_before_deploy.md` ⭐⭐⭐⭐⭐⭐ — Build LOCAL trước deploy
8. `reference_pm2_process_names_pos_api_pos_web.md` (rule MỚI 24/5)
9. `feedback_zsh_read_syntax_use_bash_c.md` (rule MỚI 24/5)

---

## 1️⃣1️⃣ 🎬 SESSION SAU LÀM NGAY

1. **Đọc HANDOVER này** (5 phút)
2. **Verify prod**: `curl health` + `git log -5` + `git status`
3. **Poll TASK-LOG 14 C** xem C17 đã DONE Wave 3.4+3.5 chưa
4. **Nếu C17 DONE** → verify build + soạn báo cáo Wave 2.19 deploy + apply migration
5. **Nếu Letri trả lời 4 câu C3 Wave 14** → soạn snippet C3 spawn worker Vertex AI
6. **PROACTIVE poll mỗi 5-10 phút** TASK-LOG/ESCALATION/PROPOSE-GAP của 14 C
7. **DUYET XIN DUYỆT trong 15 phút** (rule SUPREME)
8. **Khi Letri quyết HẠ MODEL** → spawn worker viết HANDOVER 14 C song song (Cách 4 em đề xuất — em chính viết hoặc spawn Haiku)

---

— **Opus CEO ERP**, 24/5/2026 ~14:50. ~8h session, 80% token. Bàn giao session sau tiếp tục.
