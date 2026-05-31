# PROGRESS — Tiến độ & Nhật ký Release ERP Passion Link

> **File xương sống** cho Release Manager (gom changelog) + QA nghiệm thu (track màn DONE).
> **Cập nhật:** worker ghi mỗi session xong việc. Release Manager đọc trước mỗi deploy.
> **Vị trí:** `docs/PROGRESS.md` (root — Letri đọc được). 1 nguồn duy nhất, KHÔNG copy nhiều bản (tránh lệch).
> **Khởi tạo:** 2026-05-29

---

## 1. RELEASE GẦN NHẤT

| Mốc | Tag git | Ngày | Nội dung |
|---|---|---|---|
| Mới nhất | `wave-2.20-live-success-20260530-0927` | 30/5/2026 | POS lưu KH hết 500 (mig 0250 fax) + barcode + Vertex AI Vault + BOM Công thức + Danh mục + Thùng rác nền C16 |
| Trước | `wave-2.19.3-live-success-20260529-0918` | 29/5/2026 | Fix invoices/returns API, phạm vi chi nhánh, HĐLĐ, pagination, auto-compress ảnh PR |
| Trước | `wave-2.19.2-live-success-20260527-2226` | 27/5 | Marketing API 404, reports timeout, NCC field, POS sửa/xoá, customer KPI |
| Trước | `wave-2.19.1-live-success-20260527-1855` | 27/5 | POS barcode, DatePicker, audit log |
| Trước | `wave-2.19-live-success-20260527-1426` | 27/5 | 10 migration + 13 commit (7 C) |

---

## 2. TRẠNG THÁI 9 DOMAIN (nghiệm thu thật chưa)

> DoD (Definition of Done) 1 màn = QA Chrome test pass 7 mục (list/thêm/sửa/xoá soft/lọc/validate/phân trang).

| Domain | Code | QA Chrome nghiệm thu | DONE? |
|---|---|---|---|
| Bán hàng | ✅ | ⏳ Chưa nghiệm thu đủ | ⬜ |
| Khách hàng & Marketing | ✅ | ⏳ | ⬜ |
| Sản xuất & Cung ứng | ✅ | ⏳ | ⬜ |
| Mua hàng | ✅ | ⚠️ 1 phần (C8 test Wave 2.19.2) | ⬜ |
| LMS | ✅ | ⏳ | ⬜ |
| Tài chính – Kế toán | ✅ | ⏳ | ⬜ |
| HR | ✅ | ⏳ | ⬜ |
| Báo cáo | ✅ | ⏳ | ⬜ |
| Quản trị hệ thống | ✅ | ⏳ | ⬜ |

> ⬜ = chưa nghiệm thu | 🟡 = đang nghiệm thu | ✅ = Letri duyệt DONE

---

## 3. WAVE ĐANG CHẠY

| Wave | Loại | Trạng thái | Owner |
|---|---|---|---|
| **CW1 — Soft delete** | Refactor (contract mục 1) | 📋 BRIEF xong, chờ Letri chốt cách triển khai | 8 C |
| Bug fix Wave 2.19.x | Hotfix | C1 code DONE (73fcc5a/85414a4/205d360). POS 500: chờ Letri apply migration 0250 SQL + deploy. Barcode: chờ deploy. Build PASS. | C1 |

---

## 4. REFACTOR WAVE (theo ARCHITECTURE_CONTRACT mục 13)

| Wave | Nội dung | Trạng thái |
|---|---|---|
| CW1 | Soft delete (~158 bảng) | 📋 Sẵn sàng |
| CW2 | Response API chuẩn `{data,meta}` | ⏳ Chưa bắt đầu |
| CW3 | Mã chứng từ (PR→PMT, bỏ random) | ⏳ Chưa bắt đầu |
| CW4 | Tenant support_tickets + branch_id 5 bảng + RBAC | ⏳ Chưa bắt đầu |

---

## 5. VIỆC DỌN NGAY (đã verify data prod)

| Việc | Cơ sở | Owner | Trạng thái |
|---|---|---|---|
| Drop sổ kế toán v1 (`journal_entries`) | 0 dòng + 0 code (DB_VERIFY) | C4 | ⏳ Chờ duyệt |
| Xoá code `promotionsLegacy` (không cần drop table) | DB_VERIFY = NULL | C1 | ⏳ Chờ duyệt |

---

## 6. NHẬT KÝ THAY ĐỔI (mỗi worker ghi 1 dòng khi xong việc)

> Format: `[NGÀY] [C] [commit] mô tả ngắn`

```
[29/5] [Opus] Tạo bộ luật nền: ARCHITECTURE_AUDIT + AUDIT_VERIFY + DB_VERIFY + ARCHITECTURE_CONTRACT + BRIEF-CW1 + PROGRESS
[29/5] [Opus] Verify DB prod: 400 bảng, journal v1=0 dòng, promotions_legacy=NULL, 5 bảng thiếu deleted_at
[30/5] [C4] 691ec49 HANDOVER FINAL — 8 Wave 13-19 hệ Tài chính: 9 mig (0224 + 0270-0273 + 0276-0277) + 31 FE + 7 BE module + ~1077K token. Đã LIVE Batch 2.5→2.17.
[30/5] [C14] 0c8ea89 Mockup "Cơ chế xoá dữ liệu 5 chế độ" (M1-M5, Glass Wecha) — thiết kế UI trước khi code. QC 14/14 PASS qua preview. Chờ Letri duyệt → giao C16 code (DELETE_POLICY_ARCHITECTURE).
[27/5] [C11] bc99e81+32c77e4+30c993b Wave 15 + fix 404 Marketing API: bỏ /api/ prefix khỏi 5 controller (campaigns/segments/customer-profile/templates/loyalty) + 4 mig 0264-0267 (campaign_sends/recipients/events/approvals) + 4 schema TS + FE campaigns/page.tsx. customer-insights commit hộ bởi C16 (9884b9d), 10 file Glass Dialog commit hộ bởi C6 (df55bd4).
[30/5] [C11] cập nhật + bàn giao đúng luật BROADCAST 30/5 — workspace clean, Wave 15 đã LIVE qua C16/C6 gộp hộ, audit field width DONE (1 vi phạm DatePickerSingle cần C6 chuẩn hóa).
[30/5] [C12] 3360f77 fix(saas): ApiCallDetailModal — xoá 10 syntax error (5 adjacent JSX + 5 undefined alertState) trong MetaChip/FieldBlock/KvTable/Btn; thêm fragment wrapper main return. 0 TS error. Chờ CEO ERP deploy + C9 test UI.
[30/5] [C13] 54a3323 BROADCAST 30/5 — TASK-LOG + 3 GAP POS V4 (BOM trừ NL khi POS bán + Pha chế BTP UI + Huỷ đơn hoàn NL). Self-audit code PASS 5/5 (grep static 7 chiều + đọc thật 302 dòng bom.service.ts). Migration 1778800000000 + 1778900000000. Letri chốt 1a/2a/3a/4b/5a + A1 + B2. Test level: CHƯA — chờ Letri cấp deploy script đúng cho phache-pos (em ĐOÁN nhầm safe-deploy.sh — script đó cho pos-system erp.wecha.vn).
```

---

## 7. CÁCH DÙNG FILE NÀY

### Worker (mỗi session xong việc)
→ Thêm 1 dòng vào mục 6 (Nhật ký) + cập nhật trạng thái wave mục 3.

### Release Manager (Opus, trước mỗi deploy)
→ Đọc mục 6 từ tag release gần nhất (mục 1) → gom changelog → test migration bản dump → trình Letri.

### QA nghiệm thu (Chrome)
→ Test 1 màn → ghi `docs/QA/<tên-màn>.md` → nếu pass → cập nhật mục 2 (domain DONE).

### Letri
→ Đọc mục 2 (domain nào DONE chưa) + mục 1 (release gần nhất) để nắm tổng thể.

---

> File sống — cập nhật liên tục. KHÔNG để stale.
[29/5] [Opus] Đồng bộ luật: sửa 5 rule + 9 skill (~153 chỗ) theo Contract — PK uuid, tenant_id uuid, TS camelCase, RBAC dấu chấm, soft delete thùng rác. CLAUDE.md gốc trỏ Contract+Progress.
[29/5] [C16] CW1 Đợt 1 DONE (commit 28e7658) — NỀN thùng rác cho 8 C: cron auto-purge chung (_core/trash-purge, defensive check cột tồn tại), permission RBAC (catalog + roles jsonb, KHÔNG bảng permissions), 3 component FE @/components/trash. Migration 0330+0331. → 7 C khác (C1/C4/C5/C9/C10/C11/C17) bắt đầu Đợt 2 được. Migration tiếp từ 0332.
[27/5] [C1] 0b956a7 — fix POS lưu KH lỗi 500 (code fix + năm sinh DatePicker 1940-2026). Root cause thật 29/5: migration 0250 chưa apply VPS → cột "fax" không tồn tại → chờ Letri apply SQL.
[27/5] [C1] 891a1eb — fix barcode POS card hiển thị 13 số (API SELECT + FE interface). DB prod có 3190/3190 barcode. Chờ deploy Wave 2.19 để live.
[28/5] [C1] 73fcc5a — fix modal Thêm KH: validate email/SĐT onBlur + inline error + gap-4. Giữ nguyên Safari PA-B uncontrolled pattern.
[28/5] [C1] 85414a4 — feat auto-compress ảnh SP POS >4.5MB (reuse image-compress.ts C17). Toast xanh nén thành công. BE 5MB limit giữ nguyên.
[29/5] [C1] 205d360 — fix build blocker C3: GlassRotateCredentialDialog dùng validateRotate (pure-TS) thay rotateCredentialSchema (Zod). Unblock Wave 2.19 build → Compiled successfully.
[29/5] [C10] ac81f67 — BOM V3: migration 0336 bom_process_steps + extend boms/bom_items (slPerBatch, itemType, dvt, meBatch, packSize, soft delete cấp A).
[29/5] [C10] 88cc22a — BOM V3 BE: process steps CRUD + cost calc endpoint + soft delete flow + quick-search NVL.
[29/5] [C10] d1b7b8b — BOM V3 FE: boms/page.tsx wizard 4 bước + tab Xem 3 sub-tab + danh sách + Glass Dialog.
[29/5] [C10] bf9481a — BOM V3 wiring: product search endpoint + findAllBoms isNull fix + findOneBom processSteps.
[29/5] [C10] 1c866d2 — BOM V3-2: migration 0337 recipe_code/recipe_status/production_count + sequence boms_recipe_seq.
[29/5] [C10] 3071ba6 — BOM V3-2 BE: pause/activate/clone + productionCount gate DELETE + recipe fields GET list.
[29/5] [C10] 879c9f9 — BOM V3-2 FE: RecipeListTab.tsx (4 stat + bảng + 4 nút) + page.tsx 3-tab (Danh mục/Thiết lập/Xem).
[29/5] [C3] b638a77+118464b+cfdc349+87e98a4+52a36e4 — Wave 14 Vertex AI Credentials DONE: 4 bảng DB (gcp_projects/vertex_ai_credentials/audit_logs/cost_tracking) + BE 9 endpoint + FE trang AI Credentials + GlassRotateDialog + test 8 case. Fix zod→pure-TS (31e8bd1). Build API+Web PASS. Push remote.
[30/5] [C3] TASK-LOG-20260530 — Broadcast nhận. Bàn giao đúng luật. Sẵn sàng việc mới.
[30/5] [C1] 8335fbe — fix field width modal Thêm KH đồng đều: NGÀY SINH (DatePickerSingle) inputStyle khớp glass (padding 10/14 + radius 10) + nút "+" radius 8→10 + wrapper width 100%. Giữ Safari PA-B. Build PASS. Chờ deploy Wave 2.21 để Chrome MCP verify width.
[30/5] [C9] 43c9829 — CW1 Đợt 3 DONE: thùng rác 39 bảng HR. Migration 0338-0342 (10 SQL), schema Drizzle 3 file, 18 BE method/endpoint × 4 module, registry +37 bảng, FE contracts+leave-requests toggle Danh sách/Thùng rác (component C16). TS 0 error. Xin duyệt deploy sau C16.
[30/5] [C5] 993a670+e7a4a9e (24/5 LIVE Batch 2.5) — Wave 13 PA-A BE excel-export 4 entity LMS (deposits + 3 report) + FE recipes/[id] navigate material. TASK-LOG-20260530 + HANDOVER 9 section + SYSTEM-OVERVIEW LMS ~85% + memory feedback_c5_lms_violation_patterns (7 sai sót). Bàn giao đúng luật. Sẵn sàng việc mới.
[30/5] [C5] 4be6801+617a8cf+fc84d07(W-C bundled C17) — CW1 Đợt 3 LMS DONE: thùng rác 14 bảng (3 cấp A duyệt: enrollments/courses/lms_classes 9 cột + 11 cấp B thẳng 3 cột). Migration 0355-0357 + 3 down + schema 5 file + registry +14. BE: cấp A 4 method + cấp B 3 method + 12 query filter isNull. FE: 3 trang badge "Chờ duyệt xoá" + trash/page.tsx 8 tab + sidebar. Dùng component C16 (TrashView/DeleteWithApproval/ApproveDeleteButton). tsc 0 lỗi. ⚠️ BÀN GIAO CHÉO: courses/enrollments/certificates là bảng CHUNG — C1/C4/C11 query phải tự thêm isNull(deletedAt). Chờ Opus DUYET deploy (mig TRƯỚC code).
[30/5] [C7] 9e1e47d+c12698c+189b1a7+a61ad24 — Tổng kết Wave 11-13 đã commit+push: fix type=date DateRangePicker / 2 script test BE Bảng Nhận Việc / Wave 12 (fix 2 BUG resolve/release + KB Categories drag-drop/restore + Wiki AI embed single-node `POST /api/knowledge/nodes/:id/embed`) / Wave 13 (Graph SVG native /admin/knowledge/graph + Search semantic+hybrid mode + Versioning migration 0280 rollback). PROPOSE-GAP-WAVE-14 với 5 P0 + 4 P1 + 3 P2 + 3 phương án A/B/C — đợi Opus DUYET PA-A để spawn 3 worker parallel. Bàn giao đúng luật. Sẵn sàng nhận việc mới.

---


## 📋 BÀN GIAO CHO SESSION SAU (Opus CEO ERP) — cập nhật 30/5/2026 hết 1M token
> Cụ thể tới file:dòng + bước tiếp chính xác. CẤM mơ hồ.

### Vừa làm (phiên 29-30/5)
- Lập bộ luật nền: `docs/ARCHITECTURE_CONTRACT.md` (hiến pháp 10 luật) + `PROGRESS.md` + `ARCHITECTURE_AUDIT.md` (400 bảng) + `AUDIT_VERIFY.md` + `DB_VERIFY.md` + `RULES_SYNC_PLAN.md` + 2 CLAUDE.md tầng (apps/api, apps/web). Đồng bộ 5 rule + 9 skill (~153 chỗ) theo Contract.
- Thiết kế thùng rác 2 cấp (Contract mục 1) + Delete Policy Engine 5 chế độ (`DELETE_POLICY_ARCHITECTURE.md` + mockup C14 + NHAC C16 code).
- Tách **C18 N8N** riêng khỏi C11. Kích hoạt lại **C14 Opus MAX** (thiết kế mockup). Tổng **18 C** (memory `reference_danh_sach_18_ceo_con_day_du`).
- Deploy: Wave 2.19.1/2.19.2/2.19.3 (27-29/5) + **Wave 2.20 LIVE 30/5 09:27** (POS fax + barcode + Vertex AI + BOM + thùng rác nền). Hotfix HR 500 (apply migration C9 0338-0342 thiếu).

### Dừng tại (3 việc đang treo)
1. **Deploy Wave 2.20.1 — CHỜ Letri yes/no.** 5 commit (b77facc thùng rác FE + fc84d07 C17 CW1 mua hàng + 617a8cf/4be6801 C5 CW1 LMS + 8335fbe C1 width modal) + 6 migration (0343-0345 mua hàng + 0355-0357 LMS). Build PASS. Release Plan: tag→scp 6 mig→apply TRƯỚC code→safe-deploy→C8 test.
2. **C14 mockup hệ bán hàng** — NHAC `c14-opus-max-qa/NHAC-C14-MOCKUP-HE-BAN-HANG-CHO-C1-LAM-GAP-20260530.md` (chỉ mockup trang chưa có/hỏng: Checkout/Combo/Thêm-Sửa SP, KHÔNG làm lại trang tốt). Letri sắp dán.
3. **C16 Delete Policy Engine** — NHAC `c16-administration/NHAC-C16-CODE-DELETE-POLICY-ENGINE-20260530.md` (migration từ 0361).

### Bước tiếp theo CHÍNH XÁC
1. Letri yes → deploy Wave 2.20.1 (apply 0343-0345+0355-0357 TRƯỚC safe-deploy — bài học HR).
2. Poll C4/C11/C3 (vừa nhắc/giao CW1) + C14 mockup + C16 Delete Policy → có commit thì verify build + gom deploy.
3. Sau deploy: GIAO C8 test browser (luật — không tự verify). Sau C14 mockup → Letri duyệt → giao C1 code gấp.

### Cạm bẫy cần nhớ
- **Migration đã chia (tránh trùng):** C9 0338-0342 · C17 0343-0345 · C4 0346-0354 · C5 0355-0357 · C11 0358+ · C3 0359 · C16 DeletePolicy 0361.
- **Bài học HR 500:** deploy code CW1 mà thiếu migration → vỡ. Release Manager PHẢI verify code↔migration khớp (memory `feedback_deploy_verify_code_migration_khop`). Apply migration TRƯỚC code.
- **C11 customers = HUB:** viết HUB_CHANGE + CEO ERP review TRƯỚC migration customers.
- **C3 cần PGP_KEY env** (đã set) cho Vertex credential.
- **Branch chuẩn:** `n8n/005-wecha-pos-zalo-keypos`. CÒN `feat/bank-reconciliation` có 3 commit tồn đọng (đối chiếu NH 849dd10 + dashboard 6e6d138 + nén ảnh e695a67) CHƯA merge — cần gom sau.

### Hệ khác cần biết (bàn giao chéo)
- **C16 nền thùng rác** (`@/components/trash` + `trash-purge-registry.ts`) → C4/C11/C3 CW1 dùng lại.
- **C1 ưu tiên hoàn thiện BÁN HÀNG trước** (Letri ép): verify POS 500 + thêm/sửa SP POS + width modal + code theo mockup C14. CW1 bán hàng (24 bảng) LÀM SAU.
- **3 bug nhỏ trong log** chưa xử: pg-boss `leads:batch-scoring`(C18) + `pr_number`/`rfq_number`(C17) + `linesRows.map`(C10).
- **BROADCAST chưa rõ Letri đã paste:** rà từng trang (18C) + cập nhật/bàn giao đúng luật (18C) + C8 test Wave 2.20.
- **courses/enrollments/certificates là bảng CHUNG** (C5 CW1) → C1/C4/C11 query phải tự thêm isNull(deletedAt).
[30/5] [C16] 59d9fff CW2 Delete Policy Engine DONE — 5 chế độ xoá M1-M5 configurable: bảng delete_policies (mig 0358-0359) + DeletePolicyService (resolve 6 bậc + executeDelete + isLocked TT99) + 5 endpoint /system/delete-policies + FE trang Cài đặt + TrashPurgeWatcher. Registry 66 entry. Build api+web PASS. Chưa browser test. Migration tiếp 0360.
[30/5] [C1] 61ccce1 — fix P0 GAP-NL-1: SP chưa gán kho hiện MỌI chi nhánh POS (products.service thêm OR NOT EXISTS link). Verify DB: 3082/3190 SP chưa gán → HCM 0→3082. Khách 0 bản ghi KHÁC gốc (ACL actor, data đúng 14756 gán CN). PROPOSE-GAP-BAN-HANG: thêm GAP checkout Math.random mã + Lưu nháp fake. Build PASS.

[30/5] [C8] Retest 3 nghi vấn DONE — (1) POS 500 VẪN LỖI lần 4 (fax fix không đủ, cần C1 grep pm2); (2) GAP-NL-1 CONFIRMED: 3190 SP tồn tại DB nhưng không gán branch → HCM=0; (3) Customers KHÁC GAP-NL-1: Tất Cả=0 thật (không phải lọc sai). Report: docs/QA/retest-20260530.md
[30/5] [C16] Audit 15 màn Quản trị DoD 10đ → PROPOSE-GAP-QUAN-TRI-C16. Điểm 3-9/10 (TB ~5.6). P0: silent mock fallback (approval) + thiếu PermissionGate (Service Tokens) + bug 2× dialog (CSDL) + text mất dấu (Phiếu duyệt). Đề xuất Đợt A wiring (4 worker, không cần mockup) + breadcrumb giao C6. Chờ CEO duyệt.
[30/5] [C16] 4da5ed8 Đợt A fix DoD 9 màn Quản trị: bỏ silent mock fallback (approval) + PermissionGate (service-tokens/roles/trash/...) + bug 2× dialog (CSDL) + gõ đủ dấu TV (Phiếu duyệt) + search/validate/empty-state. Web build PASS 450 pages. Chưa browser test. Đợt B (soft delete + breadcrumb C6) sau.

[30/5] [C2] c75fe58 — Fix auto-refresh access token khi 401: api.ts + api-b2b.ts gọi /auth/refresh + retry 1 lần thay vì logout ngay. Chống loop (isRefreshing+refreshPromise+__isRetry). credentials:include. Build apps/web PASS. Toàn hệ (kế toán C4 + QA C8 + mọi form dài) hưởng. Push n8n/005. TASK-LOG-20260530.
[30/5] [C4] 5a19e0b+0dbbd92+e4e06d6 W20 fix DoD: 3 P0 (mã tạm ứng PG sequence + bỏ Math.random KPI COA + wire B03 thật) + đăng ký 9 bảng tài chính trash-purge-registry isFinancial:true (TT99) + wire cashbook reasons master data. Build web LOCAL PASS. ~90% DoD.
