# HANDOVER C16 — Trước khi hạ model (Opus 4.7 → Sonnet 4.6) HOẶC mở session mới

**Từ**: C16 Quản trị Hệ thống (Opus 4.7, 1M context)
**Đến**: C16 session mới (Sonnet 4.6)
**Ngày**: 24/5/2026 ~13:30
**Lý do**: Letri quyết hạ model toàn hệ — tiết kiệm $1000/tháng. Chất lượng vẫn đảm bảo nếu session sau ĐỌC ĐẦY ĐỦ file này trước khi code.

---

## 1️⃣ BOUNDED CONTEXT

- **Tên**: C16 Quản trị Hệ thống (Administration) — owner sub-layout `/admin/system/*` + Master Data + Wiki kiến trúc Quản trị
- **Module path**:
  - **FE**: `apps/web/src/app/(dashboard)/admin/`
    - `system/{audit-log,security-alerts,service-tokens,media-admin,kb-categories,approval-workflows}` (Wave 8 W-C)
    - `units` + `supplier-groups` + `finance/tool-types` (Wave 11.B)
    - `master-data` (Wave 11.A1)
    - `products` + `products/[id]` + `product-groups` + `branches/products-allocation` (Wave 10 Batch 2.3 + Wave 17 hôm nay)
    - `companies` + `databases` + `branches` + `warehouses` + `users` + `users-roles` + `roles` + `workflows` + `audit-logs` + `service-tokens` + `media` + `knowledge/categories` + `settings` (legacy Phase 0)
    - `login/page.tsx` (Wave 10 LOGIN redesign Crystal Glass)
  - **BE**: `apps/api/src/modules/`
    - `system/{audit-log,security-alerts,service-tokens,media-admin,kb-categories,approval-workflows}` (Wave 8)
    - `units` + `supplier-groups` + `tool-types` (Wave 11.B)
    - `catalog` (Wave 17 W3 bulk-assign-supplier endpoint)
  - **Schema drizzle**: `apps/api/src/database/schema/{units,supplier-groups,tool-types,product-allowed-suppliers,...}.ts`
  - **Component chung**: `apps/web/src/components/admin/{AdminHeader,AdminSidebar}.tsx` + `ProductGroupEditModal.tsx`
- **Dải migration đã claim**: **0192, 0193, 0213, 0214, 0215, 0223** (system audit/sec/tokens + kb/workflow + units + supplier-groups + tool-types + seed-fix)
- **Commit prefix**: `feat(c16-administration):` / `fix(c16-administration):` / `feat(c16):` / `feat(admin/master-data):` v.v.
- **Người dùng cuối**: Letri (CEO/Admin) + Kế toán + IT admin

---

## 2️⃣ WAVE/PHASE ĐÃ LIVE — Lịch sử commit

| Wave | Ngày | Commit | Tóm tắt |
|------|------|--------|---------|
| Phase 0 | 16/5 | `167f7e9` `ce94254` | Wiki kiến trúc menu Quản trị v1.0 (5 zone × 16 entry) + Audit production 14 trang |
| Phase 1 | 16/5 | `7c6ace3` `a64e849` `4d0cdb5` | Sub-layout AdminSidebar + AdminHeader + admin/layout.tsx + move /admin/lms/users → /admin/users-roles |
| Wave 8 W-A | 17/5 | `0716782` `b873b36` `e7ccfca` | BE audit-log + security-alerts + service-tokens + Migration **0192** (DB trigger IMMUTABLE + bcrypt service token) |
| Wave 8 W-B | 17/5 | `75906c8` `c6c4483` `c13a9d1` | BE media-admin + kb-categories + approval-workflows + Migration **0193** |
| Wave 8 W-C | 17/5 | `3172b91` → `dbbc46f` (7 commit) | 7 trang FE Crystal Glass + mask-pii helper |
| Wave 10 LOGIN | 18/5 | `bcabd23` | Login Crystal Glass redesign + tắt chatbot widget `/login` |
| Wave 10 Batch 2 W-A | 18/5 | `62969c0` `fee5144` `90136a9` `418de51` | Sidebar entry "Phân loại nhóm SP" + Migration **0204** backfill 800 SP + UI cải thiện product-groups + products-allocation |
| Wave 10 Batch 2 W-B | 18/5 | `0405b3d` | user_feedback hierarchy 3 perm + Migration 0205 (JSONB roles) |
| Wave 10 Batch 2 W-A SUPP | 18/5 | `fd10b2a` | Nút "Chọn toàn bộ" matrix products-allocation + NL leak warning |
| Wave 10 Batch 2.3 | 20/5 | `bc04cd3` | Modal `ProductGroupEditModal` + cột Nhóm SP + filter + Fix BUG-001/002/003 + BE writeAudit `product_group_change` |
| Wave 11.A | 20/5 | `90ac1c5` `36177c9` `a4ce944` | Trang tổng `/admin/master-data` 10 nhóm MISA + sidebar 10.8 Danh mục + nút header "📋 Danh mục" |
| Wave 11.B | 21/5 | `6552719` `42dc49b` `45530b2` | 3 trang chi tiết units + supplier-groups + tool-types + Migration **0213/0214/0215** + 14 seed VN + 5 seed F&B |
| Wave 11.A1 Fix | 21/5 | `10bcc35` | Grid 4 cột × 10 nhóm MISA responsive (fix Letri ép layout 1 cột → grid) |
| Wave Batch 2.5 hotfix | 22/5 | `4b04d70` | Migration **0223** copy seed units+tool_types từ system tenant sang tất cả active tenant (fix BUG-A1+A2) |
| Wave 17 P0 sáng 24/5 | 24/5 sáng | `0afcfc9` | Fix BUG Service Token form thiếu serviceUserId — auto-fill `useAuth().user.id` |
| Wave 17 W1 | 24/5 trưa | `578425c` | Modal Sửa SP 3-layout sticky footer (HTML5 form association `<button type=submit form=...>` pattern) |
| Wave 17 W2 | 24/5 trưa | `eb794e7` | Filter list `/admin/products` theo NCC multi-select + BE `ProductQueryDto.supplierIds` JOIN `product_allowed_suppliers` |
| Wave 17 W3 | 24/5 trưa | `8d28ab5` | Bulk gán NCC cho N SP + Endpoint `POST /catalog/bulk-assign-supplier` cap 500/lần + audit log |

**Tổng commit C16**: 30+ commit · 6 migration mới (0192/0193/0213/0214/0215/0223) · LIVE prod

---

## 3️⃣ SAI SÓT ĐÃ MẮC + LESSON LEARNED ⭐⭐⭐⭐⭐⭐ QUAN TRỌNG NHẤT

**Session sau ĐỌC bảng này TRƯỚC khi code — TRÁNH lặp lại**.

| # | Sai sót | Lesson | Memory rule liên kết |
|---|---------|--------|----------------------|
| 1 | **21/5 sáng**: Báo "0 vi phạm grep" mà CHƯA click thật browser → Letri ép "ĐỒ NGU LỖI GÌ ĐÂY". Sau khi browser test phát hiện 6 BUG REAL (units 0 seed, tool-types 0 seed, master-data grid không apply, approval-workflows crash, media-admin crash, audit-log HTML5 date). | **GREP STATIC KHÔNG ĐỦ**. Phải Chrome MCP click thật + verify DB data + DOM inspect. Đặc biệt: data flow (tenant scope, hardcode UUID) + CSS class purge + unpushed commit → grep KHÔNG bắt được. | `feedback_test_each_button_before_deploy.md` ⭐⭐⭐⭐⭐ + `feedback_test_full_user_journey.md` ⭐⭐⭐⭐⭐ |
| 2 | **21/5 Wave 11.B**: Worker Sonnet seed `tenant_id = '00000000-0000-0000-0000-000000000001'` HARDCODE → 14 đơn vị + 5 CCDC chỉ tồn tại trong system tenant, tenant Letri **0 rows**. Comment migration ghi "Admin copy/override qua API" nhưng API CHƯA TẠO → đẩy việc cho tương lai mà KHÔNG VERIFY. Phải sửa Migration 0223 CROSS JOIN copy sang tất cả tenant. | KHÔNG hardcode UUID trong migration seed. Pattern đúng: `INSERT ... SELECT FROM tenants t CROSS JOIN <data> WHERE t.is_active=TRUE ON CONFLICT DO NOTHING`. Verify tenant_id schema dùng `is_active` HAY `deleted_at` trước viết (Worker B sửa schema khi audit). | `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐ |
| 3 | **20-21/5 Wave 11.B**: Worker đánh giá Web tsc PASS qua "manual review" vì sandbox tsc tạm unavailable → KHÔNG chạy build thật. Sau phát hiện worker thực tế tsc/build vẫn được — chỉ là tâm lý lười. | LUẬT MỚI: **PHẢI chạy `pnpm --filter web build` LOCAL** TRƯỚC commit (không chỉ `tsc --noEmit`). Build production phát hiện thêm CSS purge + route error mà tsc không bắt. | `feedback_must_run_production_build_local_before_deploy.md` |
| 4 | **20/5 Wave 11.A2**: Worker thấy `tea-gold`/`matcha-100` KHÔNG có trong `tailwind.config.ts` → suýt dùng class bị purge. Fix kịp bằng inline style `#D4A373`. | TRƯỚC khi dùng Tailwind custom class → grep `tailwind.config.ts` xem có define không. Nếu không → dùng inline style `#hex` để tránh purge. | `feedback_ui_wecha_crystal_glass.md` |
| 5 | **18/5 sáng**: Báo "C16 đứng im" do Letri thấy chỉ C1+C4 commit, em đang stand-by chờ DUYET → Letri ép "C nào không có việc → SPAM CEO ERP xin việc, KHÔNG đứng im". | KHÔNG stand-by quá 30 phút. Sau Wave xong → CHỦ ĐỘNG viết PROPOSE-GAP file đề xuất Wave kế hoặc ESCALATION xin việc. | `feedback_ceo_con_proactive_gap_analysis.md` ⭐⭐⭐⭐⭐⭐ |
| 6 | **17/5**: Worker A Wave 11.B 3 trang gộp 1 worker token 106K (vượt budget 60K +76%). | Spec rõ TRƯỚC khi spawn worker (budget token + ETA + file list cụ thể). Nếu scope lớn → tách 2-3 worker parallel KHÔNG cùng file. | `feedback_background_task_spawn_must_have_clear_spec_and_model.md` ⭐⭐⭐⭐⭐⭐ |
| 7 | **20/5 NHAC**: NHAC Opus ghi commit message `fix(c1-commerce)` SAI — Letri ép sửa đúng owner C16. | Commit message phải dùng owner module thật. C16 → `fix/feat(c16-administration)` hoặc `feat(admin/<module>)`. | `feedback_letri_no_code_jargon_strict.md` |
| 8 | **21/5**: Click DELETE row units bị timeout 30s (native `confirm()` dialog block Chrome MCP). | Sau Wave 18 deploy → dùng `GlassConfirmDialog` thay `window.confirm` cho 17 file C16. Chrome MCP click qua được dialog Glass (KHÔNG native). | `feedback_no_native_confirm_alert_prompt.md` ⭐⭐⭐⭐⭐⭐ |

---

## 4️⃣ WIKI HỆ THỐNG C16 ĐẢM NHẬN

- **Wiki chính**: `orchestrator-ceo/wiki/KIEN-TRUC-MENU-QUAN-TRI-HE-THONG-WECHA.md` v1.0 (362 dòng, 8 section, 5 zone × 16 entry)
- **17 trang FE LIVE prod**:
  - **Master Data**: `/admin/master-data` (Trang tổng grid 4 cột × 10 nhóm MISA)
  - **Wave 11.B**: `/admin/units`, `/admin/supplier-groups`, `/admin/finance/tool-types`
  - **Wave 10 Batch 2**: `/admin/products` (cột Nhóm SP + filter NCC multi-select + bulk gán NCC), `/admin/products/[id]` (modal sticky footer), `/admin/product-groups`, `/admin/branches/products-allocation` (matrix + nút Chọn toàn bộ + NL leak warning)
  - **Wave 8**: `/admin/system/audit-log`, `/admin/system/security-alerts`, `/admin/system/service-tokens`, `/admin/system/media-admin` (🔴 BUG-A6 crash), `/admin/system/kb-categories`, `/admin/system/approval-workflows` (🔴 BUG-A5 crash), `/admin/system/approval-workflows/[id]/builder`
  - **Legacy**: `/admin/companies`, `/admin/databases`, `/admin/branches`, `/admin/warehouses` (+ [id], [id]/products), `/admin/users`, `/admin/users-roles`, `/admin/roles`, `/admin/workflows`, `/admin/audit-logs` (+critical, [id]), `/admin/service-tokens`, `/admin/media`, `/admin/knowledge/categories`, `/admin/settings`
  - **Wave 10 LOGIN**: `/login` Crystal Glass
- **Endpoint BE LIVE**:
  - `/api/system/audit-log` GET + export CSV
  - `/api/system/security-alerts` GET + POST /:id/resolve
  - `/api/system/service-tokens` CRUD + POST /:id/rotate
  - `/api/system/media-admin` CRUD + POST /regenerate-thumbnails
  - `/api/system/kb-categories` tree CRUD
  - `/api/system/approval-workflows` CRUD + POST /:id/builder
  - `/api/units` + `/api/supplier-groups` + `/api/tool-types` CRUD
  - `/api/catalog/bulk-assign-supplier` (Wave 17 W3)
  - `/api/auth/users` IP allowlist (W50)
- **Schema chính**: 18 bảng — `audit_logs`, `system_security_alerts`, `service_tokens`, `media_*`, `knowledge_categories`, `system_approval_workflow_templates`, `units`, `supplier_groups`, `tool_types`, `product_allowed_suppliers`, `companies`, `databases`, `branches`, `warehouses`, `users`, `roles`, `permissions`, `user_ip_allowlist`
- **Workflow nghiệp vụ**:
  - **Sửa nhóm SP**: User chọn SP → Modal `ProductGroupEditModal` → input lý do ≥10 ký tự → PATCH `/products/:id` → BE writeAudit `product_group_change` → audit_logs
  - **Cấp Service Token**: Modal Tạo Token → input label + grantedTo + permissions + ttlDays → FE auto-fill `serviceUserId = useAuth().user.id` → POST → modal Token plaintext + Copy
  - **Bulk gán NCC**: Tick N SP → toolbar "📦 Gắn NCC hàng loạt" → modal cấu hình → POST `/catalog/bulk-assign-supplier` cap 500/lần → upsert ON CONFLICT + audit log mỗi SP

---

## 5️⃣ KỸ NĂNG ĐIỀU PHỐI

C16 đã thành thạo (session mới TIẾP TỤC):
- ✅ **Spawn N worker parallel** 1 message multiple Agent calls — chọn model phù hợp (Sonnet mặc định, Haiku cho format/grep)
- ✅ **Audit GAP module** sau Wave LIVE — viết file `XIN-DUYET-*` hoặc `ESCALATION-*` đề xuất scope kế (đã viết: NHAC-CEO-ERP-DEPLOY / XIN-DUYET-FIX-UI-GAN-NHOM-SP / ESCALATION-3-BUG-PROD-LIVE / GAP-MASTER-DATA-ADMIN-CRUD)
- ✅ **Verify schema/endpoint TRƯỚC code** — `grep -E "@Controller|@Get|@Post"` BE + `ls migrations/` verify số tiếp theo
- ✅ **Self-audit 10 checklist** trước commit (rule `feedback_test_each_button_before_deploy.md`)
- ✅ **Test browser MCP** sau commit — Chrome màn trái deviceId `b365cd1b-...` tab cố định
- ✅ **Báo Opus qua TASK-LOG** (KHÔNG ping Letri trực tiếp trừ khi Letri ép)
- ✅ **ESCALATION** khi BUG critical hoặc BRIEF sai — 3 phương án A/B/C cho Opus chọn
- ✅ **Race condition tránh**: spawn worker CÙNG FILE → tuần tự HOẶC gộp 1 worker; KHÁC FILE → parallel
- ✅ **Migration verify số** trước commit: `ls migrations/ | tail -5` (BRIEF có thể ghi số cũ do C khác chiếm)

---

## 6️⃣ RULE SUPREME ⭐⭐⭐⭐⭐⭐ ĐANG ÁP DỤNG (7 rule mới 24/5)

1. `feedback_opus_no_self_dispatch_worker_for_C_work.md` — Opus KHÔNG dispatch thay C, chỉ Write BRIEF/NHAC/DUYET
2. `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — CEO con đọc BRIEF + grep verify + spawn worker parallel
3. `feedback_ceo_con_proactive_gap_analysis.md` — Hết Wave = LẬP TỨC audit + viết PROPOSE-GAP
4. `feedback_c8_qa_real_user_browser_audit.md` — C8 audit như user thật (Chrome MCP)
5. `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` — Opus poll + DUYET ≤15p
6. `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` — 4 vi phạm UX BẮT BUỘC audit
7. `feedback_background_task_spawn_must_have_clear_spec_and_model.md` — Spec rõ trước spawn worker

**4 vi phạm UX BẮT BUỘC audit mọi trang C16 build**:
1. KHÔNG hardcode array (wire BE table qua GET endpoint)
2. KHÔNG input text tự do master data (autocomplete + FK)
3. Auto-fill `currentUser` từ `useAuth()` cho field user-related
4. Auto-fill `currentBranchId` từ `useBranch()` cho field branch-related

**3 tier model** (target 40% Haiku + 55% Sonnet + ≤5% Opus):
- **Haiku 4.5**: viết MD / format / Edit nhỏ / explorer search / test bash
- **Sonnet 4.6**: code feature / refactor / wire BE / fix BUG / migration đơn giản (MẶC ĐỊNH)
- **Opus 4.7**: CHỈ kiến trúc đa-module / migration phức tạp / debug cross-layer (≤5%)

---

## 7️⃣ WAVE TIẾP THEO ĐANG XỬ LÝ

**Wave 17 hôm nay 24/5 — 4 commit PUSH ORIGIN PASS**:
- `0afcfc9` P0 Service Token serviceUserId (P0 sáng)
- `578425c` W1 Modal SP sticky footer
- `eb794e7` W2 Filter NCC multi-select
- `8d28ab5` W3 Bulk gán NCC

→ Stand-by chờ Opus gộp **Wave 2.17 deploy** (4 commit C16 + commit C khác)

**TODO sau Wave 2.17 LIVE**:
- ☐ Browser test Service Token cấp `SERVICE_TOKEN_PHACHE` cho phache.com.vn → C12 wire enrollment landing v8
- ☐ Browser test Modal Sửa SP nút Lưu sticky
- ☐ Browser test Filter NCC + Bulk gán NCC

**5 BUG còn nợ chờ DUYET** (đã ghi `ESCALATION-C16-3-BUG-PROD-LIVE-20260521.md`):
- 🔴 P0 BUG-A5: `/admin/system/approval-workflows` JS crash `e.map is not function` — Worker FE 20p (`Array.isArray()` guard)
- 🔴 P0 BUG-A6: `/admin/system/media-admin` crash `toLocaleString of undefined` — Worker FE 15p (optional chaining)
- 🔴 P0 BUG-C2: `/admin/customers` thiếu endpoint `GET /customers/kpi/debt` — Worker BE 3-4h
- 🟡 P1 BUG-C1: customers `alert()` native (gộp Wave 18)
- 🟡 P1 BUG-D1: databases `confirm()` native (gộp Wave 18)
- 🟡 P1 BUG-W1: warehouses BE thiếu `/warehouses/:id/delete-check` — Worker BE 1h

**Wave 18 stand-by chờ C6 GlassConfirmDialog**:
- Scope C16: 17 file replace `window.confirm/alert/prompt` → `GlassConfirmDialog`/`GlassAlertDialog` (~52 chỗ)
- Pre-compute đầy đủ trong `TASK-LOG-20260521.md` entry `[WAVE 18 KICKOFF 22/5 08:05]`

---

## 8️⃣ FILE QUAN TRỌNG SESSION SAU ĐỌC TRƯỚC TIÊN

Theo thứ tự đọc:

1. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` (113+ rule index — load tự động)
2. **File này** (`HANDOVER-C16-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md`)
3. `orchestrator-ceo/wiki/KIEN-TRUC-MENU-QUAN-TRI-HE-THONG-WECHA.md` v1.0 (wiki C16 đảm nhận)
4. `~/.claude/projects/.../memory/feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐
5. `~/.claude/projects/.../memory/feedback_letri_no_code_jargon_strict.md` ⭐⭐⭐⭐⭐
6. `~/.claude/projects/.../memory/feedback_no_native_confirm_alert_prompt.md` ⭐⭐⭐⭐⭐⭐ (Wave 18)
7. `~/.claude/projects/.../memory/feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` (4 vi phạm UX)
8. `orchestrator-ceo/ceos/c16-administration/TASK-LOG-20260516.md` + `20260520.md` + `20260521.md` + `20260523.md` + `20260524.md` (lịch sử quyết định)
9. `orchestrator-ceo/ceos/c16-administration/ESCALATION-C16-3-BUG-PROD-LIVE-20260521.md` (6 BUG còn nợ)
10. `orchestrator-ceo/ceos/c16-administration/GAP-MASTER-DATA-ADMIN-CRUD-20260523.md` (4 BUG + 7 GAP)

---

## 9️⃣ COMMUNICATION VỚI LETRI

- **Format chat Letri**: TIẾNG VIỆT ĐỜI THƯỜNG. KHÔNG jargon code/path/perm code/migration số chi tiết.
- **Cho phép nói**: tên tính năng + menu cha→con→cháu + LINK click được + đường đi bấm cụ thể + tên nút "ICON+TEXT"
- **CẤM nói**: tên bảng/cột/file/endpoint/migration/SQL/framework/"deploy/commit/branch"
- **Mỗi lệnh terminal Letri paste**: format "Em kiểm tra/Lý do/Anh paste/Kết quả"
- **Mỗi deploy**: liệt kê Trước → Sau → Ai dùng → Test
- **Báo cáo lên Opus**: file MD trong `c16-administration/` (TASK-LOG / HANDOVER / ESCALATION / XIN-DUYET / NHAC) — KHÔNG ping Letri trực tiếp trừ khi Letri ép
- **KHÔNG paste**: password / API key / PII KH thật / mã bảo mật / SĐT NV thật
- **PII mask pattern**: SĐT `09•••567`, email `a***@vuaantoan.com`, CCCD `079•••789`

---

## ✅ Acceptance HANDOVER (C16 verify trước khi Letri đổi model)

- ✅ File HANDOVER tồn tại đúng path `c16-administration/HANDOVER-C16-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md`
- ✅ Đủ 9 section
- ✅ Section 3 (sai sót) — **8 sai sót đã mắc** + memory rule liên kết
- ✅ Section 7 (Wave tiếp) — rõ 4 commit Wave 17 + 6 BUG còn nợ
- ⏳ Commit + push origin (em làm tiếp sau khi viết xong file này)

---

— **C16 Quản trị Hệ thống**, 24/5/2026 ~13:30. HANDOVER là cầu nối — session sau dùng Sonnet 4.6 đọc file này = KHÔNG mất context + KHÔNG lặp 8 sai sót cũ.
