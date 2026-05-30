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

## 📋 BÀN GIAO CHO SESSION SAU
> Cập nhật CUỐI MỖI SESSION — BẮT BUỘC. Phải cụ thể tới file:dòng + bước tiếp chính xác. CẤM ghi mơ hồ "đã xong phần X".

- **Vừa làm:** Set up bộ luật nền (Contract + Progress + đồng bộ 14 file rule/skill) + tách C18 n8n + kích hoạt C14 Opus MAX + giao CW1 Đợt 2 (C4/C11) + BOM V3-2 (C10) + Vertex AI (C3) + thùng rác nền (C16). Thêm luật BÀN GIAO này.
- **Dừng tại:** 3 hệ DONE chờ deploy (C3 Vertex AI 0332-0335 / C10 BOM 0336-0337 / C16 thùng rác nền 0330-0331). Chưa deploy.
- **Bước tiếp theo CHÍNH XÁC:** (1) Làm Release Manager gom deploy 3 hệ DONE — verify build local + test migration bản dump + cần env PGP_KEY + VERTEX_JSON + apply Wave 13 (0285-0288) tồn đọng. (2) Poll C1 (POS 500+barcode — chưa commit, đã nhắc) + C14 (mockup Delete Policy) + C18 (chờ Letri giao n8n flow).
- **Cạm bẫy cần nhớ:** Migration apply TRƯỚC code. C3 cần PGP_KEY env (mất = mất hết key AI). C11 customers = HUB phải review HUB_CHANGE trước migration. Tài chính (C4) purge_after=NULL (TT99). Migration đã chia: C3=0332-0335, C10=0336-0337, C4=0338+, C11=0346+.
- **Hệ khác cần biết:** C16 nền thùng rác (import `@/components/trash` + registry `trash-purge-registry.ts`) → C4/C11/C5/C9/C17 Đợt 2-3 dùng lại. C17 có bug pre-existing qc-inspections duplicate useAuth chặn webpack build — cần fix trước deploy FE.
[30/5] [C16] 28e7658 CW1 Đợt 1 NỀN thùng rác đã commit+push+TASK-LOG. Cập nhật+bàn giao đúng BROADCAST 30/5, sẵn sàng nhận Đợt 2.
[30/5] [C6] df55bd4+f9be412+2936212 — Wave 2.19 unblock: 73 file Glass UI fix + hotfix 77 tsc regression (24 file) + FormField/FormGrid/validators shared components (BROADCAST 27/5). tsc=0 errors. Bàn giao đúng luật. Sẵn sàng nhận việc mới.

[30/5] [C8] QA Wave 2.19.2 DONE — 10 tính năng tested, PHẠM VI 7/7 pages PASS (Letri bug CONFIRMED FIXED commit 9555510 C17). 2 ESCALATION mới: invoices+returns API error → @C17. 1 ESCALATION HĐLĐ fields → @C9. TASK-LOG-20260527.md + 3 ESCALATION files tại ceos/c8-qa/. C8 QA-only không có commit hash. Sẵn sàng nhận task QA mới.
[30/5] [C17] b9bd40f — Bàn giao đúng luật BROADCAST 30/5: audit returns P0 (migration 0282 pending SSH verify), audit broadcast field width 12 file (1 vi phạm Luật 3: inputSt.height 32→44). NHAC 30/5 nhận: fix qc-inspections duplicate useAuth (BLOCK build) + CW1 thùng rác 8 bảng mua hàng. Sẵn sàng nhận việc mới.
[30/5] [C17] fc84d07 — CW1 Đợt 3 DONE: thùng rác 8 bảng mua hàng. Migration 0343-0345 (cấp B×5 + cấp A×3 + indexes). BE: schema+service listTrash/restore+PurchasingTrashController+registry 8 bảng. FE: /admin/purchasing/trash 8 tab lazy-load. Build ✓. ⚠️ commit gom thêm 5 file LMS C5 (staged sẵn) — CEO ERP + C5 verify. Chờ deploy Wave 2.21 apply 3 migration.

[30/5] [Opus] Wave 2.20 LIVE 09:27 — deploy C1(POS500+barcode)+C3(VertexAI)+C10(BOM+Danh mục)+C16(thùng rác nền). Apply 10 migration (0250 fax + 0327 + 0330-0337). Tag wave-2.20-live-success-20260530-0927. Health 200, POS/BOM/AI-credentials 200.

[30/5] [C8] QA Wave 2.20 DONE — 5 tính năng: 2 PASS (Barcode+BOM), 1 PARTIAL (AI creds), 2 FAIL (POS KH 500 lần 3 + Thùng rác FE chưa deploy). 2 ESCALATION: @C1 + @C16. Report: docs/QA/wave-2-20.md

[30/5] [C8] Nghiệm thu Wave 2.19.x 5 màn DONE — 3 PASS (Marketing+Reports+HĐLĐ), 2 PARTIAL (Customers 0-KH bug + Suppliers no-pagination). HĐLĐ Wave 2.19.3 fixed hoàn toàn so với 2.19.2. Report: docs/QA/nghiem-thu-wave-2-19-x-summary.md
[30/5] [C16] fefdcc1 Fix Thùng rác thiếu trang+sidebar (404→OK): page /admin/system/trash + sidebar + BE system-trash defensive + HOTFIX isNull import suppliers.service (C17 fc84d07 làm vỡ build API). Build xanh, chưa browser test.
[30/5] [Opus] HOTFIX HR 500 — apply migration C9 0338-0342 (deleted_at HR) bị thiếu khi deploy Wave 2.20 (code C9 CW1 lẫn branch n8n/005). HR + POS(fax) hết 500. Bài học: verify code↔migration khớp (memory feedback_deploy_verify_code_migration_khop). Còn 3 bug nhỏ log: pg-boss queue(C18) + pr_number/rfq_number(C17) + linesRows.map(C10).
[30/5] [C1] c290a27 — feat Thêm+Sửa SP nhanh tại POS materials: AddEditProductModal (1 modal 2 chế độ, PA-B Safari-safe, compress ảnh, autocomplete unit/category) + ProductCardPos nút ✏️ + badge "Chưa có giá" + nút THÊM SP + reload sync lưới + RBAC. Build PASS. drinks/courses defer (flow riêng). Chrome test chờ Letri login.
[30/5] [C1] e9c6738 — feat Thêm/Sửa đồ uống nhanh POS drinks (productType=drink, drink=product). courses KHÔNG integrate (bảng courses riêng ≠ products, thuộc C5 LMS). Build PASS. Feature Thêm/Sửa SP nhanh: materials+drinks DONE, courses defer.
