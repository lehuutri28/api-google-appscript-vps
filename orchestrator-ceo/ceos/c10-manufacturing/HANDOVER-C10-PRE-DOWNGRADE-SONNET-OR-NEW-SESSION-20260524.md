# HANDOVER C10 Manufacturing — Trước khi hạ model (Opus → Sonnet) HOẶC mở session mới

**Từ**: C10 Manufacturing (đang dùng Opus 4.7)
**Đến**: C10 session mới (dùng Sonnet 4.6)
**Ngày**: 24/5/2026
**Lý do**: Letri quyết hạ model toàn hệ — tiết kiệm $1000/tháng + chất lượng vẫn đảm bảo
**Tenant chính**: Vua An Toàn (F&B, 4 chi nhánh, sản xuất nguyên liệu thức ăn an toàn)

---

## 1️⃣ BOUNDED CONTEXT — C10 owner gì

- **Tên**: C10 Manufacturing — Hệ Sản Xuất F&B (xưởng nấu syrup/trà/bột/đồ uống)
- **Module path**:
  - BE: `apps/api/src/modules/manufacturing/` (MONOLITHIC `manufacturing.controller.ts` + `manufacturing.service.ts` + folder con `norms/` + `dto/` + `finished-goods/` + `packaging/` + `raw-materials/` + `recipe-cost/`)
  - FE: `apps/web/src/app/(dashboard)/admin/manufacturing/` (17 trang con — Dashboard/orders/boms/norms/mrp/planning/schedule/wip/cost/batches/qc/equipment/stock-movements/waste/planning-remaining/maintenance/reports + haccp/* + certificates + nmvat-report)
  - Schema: `apps/api/src/database/schema/manufacturing*.ts` + `haccp-*.ts` + `production-*.ts` + `consumption-*` (qua norms module)
- **Dải migration reserve**: `0014` (manufacturing_orders), `0023` (scrap), `0042` (warehouse_types), `0044` (consumption_variance), `0049` (stock_movements), `0050` (cmms_work_orders), `0079` (consumption_norms), `0090` (bom_version_snapshot), `0173`/`0178` (manufacturing extensions), `0203` (consumption_norms_phase2 — approval workflow + audit log), `0221` (unique_mo_number), `0226` (mo_schedule_fields). Migration tiếp theo nên ≥ `0285+`.
- **Commit prefix**: `feat(c10/manufacturing):`, `fix(c10/manufacturing):`, `fix(c10/orders|boms|norms|haccp):`, `chore(c10/manufacturing):`
- **Người dùng cuối**: NV xưởng SX + Quản đốc dây chuyền + QC HACCP + Thủ kho NVL/TP + Letri (chủ F&B xem Dashboard)
- **Sub-layout**: MfgShell + MfgSidebar (7 zone × 36-37 entry) + MfgHeader (dropdown Nhà máy + Công thức)

## 2️⃣ WAVE/PHASE ĐÃ LIVE — Lịch sử commit C10

| Wave/Phase | Ngày LIVE | Commit hash | Tóm tắt |
|---|---|---|---|
| Phase 1.0/1.1 | 15-16/5 | (pre Wave 8) | MfgShell + MfgSidebar 7 zone + tách kho NVL/TP |
| Phase 1.2 Norm 4 màn | 16/5 | (pre 48f9e68) | 19A list + 19B detail + 19C compare + 19D wizard |
| Wave 8 HACCP | 16/5 | — | HACCP module Phase 1 |
| Phase 2 Norm wire DB | 18/5 | `48f9e68` | Migration 0203 + 8 endpoint NestJS + FE thay mock |
| BUG-009 fix BE | 18/5 | `a02b6b5` + `147cc07` | try/catch 200 empty + ErrorPage BLOCK FE thay mock |
| BUG-009 fix FE | 18/5 | `9928feb` + `7b32a05` | Filter SP theo CN + hint BOM NMVAT |
| Letri báo bug BOM dropdown | 18/5 | `6e42b53` | Dropdown SP chỉ finished_goods + combo |
| Letri báo bug Wizard | 20/5 | `4324bab` | Wizard Chọn SP cần SX chỉ finished_goods + combo |
| Letri báo bug Tạo BOM ngay | 20/5 | `8b9143c` | Wizard SX có nút "Tạo BOM ngay" + boms prefill productId |
| Letri báo bug Tạo kế hoạch | 20/5 | `0e490a9` | productId vào body API + UX rõ |
| **Wave 12 BOMs** | 21/5 Batch 2.5 | `17d07ba` | CreateBomDto + UpdateBomDto class-validator + productType guard + audit log |
| **Wave 12 Orders** | 21/5 Batch 2.5 | `75b8280` | Shortage block + UNIQUE moNumber + disable 3 nút silent fail |
| **Wave 12 Norms** | 21/5 Batch 2.5 | `bb3b91a` | Transaction race fix (withTransaction) + 10 type=date → shadcn Calendar + BUG-MRP-001 |
| **Wave 14.A Dashboard** | 21/5 Batch 2.5 | `d417307` | Xoá 8 MOCK Dashboard + wire 7 endpoint BE stub |
| **Wave 14.B Core** | 21/5 Batch 2.5 | `57d71d7` | 5 file Core (schedule/wip/planning/mrp/cost) |
| **Wave 14.C Support** | 21/5 Batch 2.5 | `174fa7b` | 8 file Support + 15 type=date còn lại |
| **Wave 12.1 TODO BE** | 22/5 push origin | `2a6b31e` | Wire 4 TODO BE thật (stock-movements POST + maintenance POST/PATCH + orders schedule PATCH) + migration 0226 |
| **Wave 12.2 alert HACCP** | 22/5 push origin | `2398f07` | 16 alert() → showToast (`@/lib/dialog`) |
| **Wave 12.3 archive** | 22/5 push origin | `400e9c5` | git mv `page.old.tsx` → `_archive/page.old-20260424.tsx` |
| **Wave 15.1 BE aggregate** | 23/5 LOCAL ONLY | `a9afc9a` | Endpoint `/manufacturing/dashboard/aggregate` 12 sub-query Promise.all → 6 KPI thật + 7 widget |
| **Wave 15.2 FE Dashboard** | 23/5 LOCAL ONLY | `4ac645d` | Refactor 7 apiFetch → 1 apiFetch + 6 KPI card thật với format VN |

→ **Tổng cộng ~20+ commit C10** từ Wave 8 đến Wave 15. **5 commit chờ Batch 2.6 deploy** (3 đã push origin: 2a6b31e + 2398f07 + 400e9c5; 2 chỉ local: a9afc9a + 4ac645d).

## 3️⃣ SAI SÓT ĐÃ MẮC + LESSON LEARNED ⭐⭐⭐⭐⭐⭐ (RẤT QUAN TRỌNG — session sau ĐỌC TRÁNH LẶP)

| # | Sai sót cụ thể | Lesson rút ra | Memory rule liên kết |
|---|---|---|---|
| 1 | **Migration race 0202**: Em viết migration `0202_consumption_norms_phase2.sql` không check số trước → C5 LMS đã commit `0202_lms_deposits_refunds.sql` → CEO ERP phải rename em sang 0203. | TRƯỚC khi Write migration: `ls migrations/ \| sort \| tail -5` để verify số mới nhất. Coordinate qua CEO ERP nếu nhiều C cần migration cùng wave. | `feedback_apply_migration_verify_each_batch.md` |
| 2 | **Migration 0203 chưa apply prod** (BUG-009 root cause): Code `48f9e68` LIVE Batch 1.5 nhưng migration bị skip → BE query `approval_status` không tồn tại → 500 liên tục. | Sau khi deploy: SELECT EXISTS query verify TỪNG bảng/cột mới tạo. KHÔNG kết luận "all apply OK" từ output script. | `feedback_apply_migration_verify_each_batch.md` + `feedback_deploy_8_buoc_bat_buoc.md` |
| 3 | **Fallback mock nguy hiểm** (BUG-009): FE hiện 5 SP mock khi API 500 → NV tưởng data thật → quyết định pha chế sai. C8 phát hiện, Letri ép fix. | Data nghiệp vụ quan trọng KHÔNG fallback mock — phải BLOCK + ErrorPage rõ ràng. Empty `[]` OK; lỗi 500 PHẢI ErrorPage. | `feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ |
| 4 | **BOM dropdown hiện NL/bao bì** (Letri báo 23:50 18/5): `/products?limit=500` không filter → tạo BOM cho material/packaging được. | Mọi form "chọn SP cần SX/BOM" → PHẢI filter `finished_goods + combo` ở BOTH FE filter + BE validate. | `feedback_test_each_button_before_deploy.md` |
| 5 | **Wizard Lệnh SX dropdown sai** (Letri 12:32 20/5): query `product_type=finished_goods,semi_finished,material` → cho phép material/semi_finished. | Pattern filter SP cho manufacturing: chỉ `finished_goods + combo` (KHÔNG semi/material/packaging/tool/course/service/gift). | `feedback_test_each_button_before_deploy.md` |
| 6 | **API body thiếu productId** (Letri 12:58 20/5): POST `/manufacturing/orders` `CatalogCheck` guard yêu cầu `productId` nhưng FE gửi thiếu → 400 BAD REQUEST. | Sau khi wire FE: verify FE payload khớp BE DTO (grep `@Body() dto: ...DTO` + IsXxx). | `feedback_verify_be_deploy_with_fe.md` |
| 7 | **Wave 14 audit ban đầu MISS 15 chỗ type=date**: BRIEF chỉ list 9 chỗ (haccp/mrp/stock-audit/certificates/nmvat-report). Grep cuối phát hiện thêm 15 chỗ (waste/reports/equipment/qc/qc-documents/maintenance/stock-movements/finished-goods/raw-materials/orders[id]/production-orders) → phải Wave 14.C cộng. | TRƯỚC khi spawn worker: GREP TOÀN module `grep -rEn 'type="date"' apps/web/.../manufacturing/` để có scope đầy đủ. KHÔNG tin BRIEF list — verify lại. | `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` ⭐⭐⭐⭐⭐⭐ |
| 8 | **HACCP mock hardcode** (Wave 12 W-ORDERS tìm thấy): 72°C/pH 3.8/Brix 14°/65% cho MỌI MO bất kể SP → NV QC tưởng đo thật → quyết định ATTP sai. | KHÔNG hardcode chỉ số nghiệp vụ trên Detail Panel. Wire BE thật hoặc EmptyState. | `feedback_complete_function_design_first_no_fake.md` + `feedback_no_hardcode_mock_data_in_production` |
| 9 | **Migration 0221 unique fail risk**: Nếu DB prod có duplicate `mo_number` cũ → `CREATE UNIQUE INDEX` sẽ FAIL. Worker note nhưng CHƯA dedup. | TRƯỚC khi apply migration UNIQUE/CHECK constraint: query SELECT GROUP BY HAVING COUNT > 1 để check duplicate. Nếu có → rename suffix `-old1/-old2`. | `feedback_apply_migration_verify_each_batch.md` |
| 10 | **`<input type="datetime-local">` Wave 12 W-NORMS out of scope**: ProductionOrderWizard step 3 còn 3 chỗ datetime-local vi phạm rule iOS Safari, nhưng W-NORMS chỉ fix `type="date"` → còn TODO Wave 16. | Rule cấm bao trùm cả `type="date"` VÀ `type="datetime-local"` (đều bug iOS). Scope worker phải bao cả 2. | `feedback_html5_date_input_must_have_picker.md` |
| 11 | **Tự code/Edit khi đã chia được**: Trước rule SUPREME 24/5, em từng tự Edit thay vì spawn worker parallel → chậm + tốn token Opus. | CHIA ĐƯỢC PHẢI SPAWN worker (1 message multiple Agent calls). KHÔNG tự code khi có thể parallelize. Mục tiêu: tăng tốc + giảm token Opus. | `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` ⭐⭐⭐⭐⭐⭐ |
| 12 | **`git push` tự ý**: Một lần em định push, Letri ép rule CHỜ CEO ERP gộp Batch deploy. | KHÔNG `git push` — chỉ commit local. CEO ERP gộp Batch deploy. Báo TASK-LOG entry DONE để CEO ERP push. | `feedback_no_bypass_safe_deploy_confirm` + `feedback_deploy_8_buoc_bat_buoc` |

→ **Session sau ĐỌC bảng 12 sai sót này TRƯỚC khi code** — tránh lặp lại + tiết kiệm 30-50% token sửa lỗi.

## 4️⃣ WIKI HỆ THỐNG MÌNH (C10 Manufacturing)

### Trang FE đang LIVE (17 trang + sub HACCP)

**4 trang cốt lõi (priority test)**:
- `/admin/manufacturing` — **Dashboard SX** (6 KPI + 4-line widget + HACCP alerts + active MOs + MRP shortage + pending batches + upcoming maintenance) — wire `/dashboard/aggregate` Wave 15
- `/admin/manufacturing/orders` — Lệnh SX list + Wizard 4 step + DetailPanel
- `/admin/manufacturing/boms` — BOM list inline form + `/[id]` detail
- `/admin/manufacturing/norms` — Định mức 4 màn (19A list + `[spId]` detail 3 tab + `[spId]/compare` diff + `create` wizard 4 step)

**5 trang Core (Wave 14.B)**:
- `/admin/manufacturing/schedule` — Lịch SX tuần
- `/admin/manufacturing/warehouse/wip` — WIP các bồn ủ
- `/admin/manufacturing/planning` — Kế hoạch + Forecast
- `/admin/manufacturing/mrp` — MRP runs + items (Wave 15 wire thật)
- `/admin/manufacturing/cost` — Chi phí SX tháng

**8 trang Support (Wave 14.C)**:
- `/admin/manufacturing/batches` — Lô SX chờ công bố
- `/admin/manufacturing/qc` — QC records
- `/admin/manufacturing/equipment` — Thiết bị
- `/admin/manufacturing/stock-movements` — Chuyển kho (Wave 12.1 wire BE thật)
- `/admin/manufacturing/waste` — Hao hụt
- `/admin/manufacturing/planning-remaining` — Còn lại chưa xếp lịch
- `/admin/manufacturing/maintenance` — Bảo trì (Wave 12.1 wire BE thật)
- `/admin/manufacturing/reports` — Báo cáo SX

**Sub HACCP (`/admin/manufacturing/haccp/*`)**: ccp-definitions + verification + plans + audit-report + deviations + monitoring (Wave 12.2 16 alert → Toast)

**Khác**: `/certificates` + `/nmvat-report` + `/stock-audit` + `/production-orders` + `/finished-goods/stock-in` + `/raw-materials/stock-in` + `/qc-documents`

### Endpoint BE chính (`/api/manufacturing/*` + sub `/norms/*`)

**BOMs**: GET boms / GET boms/:id / POST boms (CreateBomDto) / PATCH boms/:id / DELETE boms/:id / GET bom-check/:productId / GET boms/versions/:productId / PATCH boms/:id/set-latest

**Orders**: GET orders / GET orders/stats / GET orders/:id / GET orders/:id/full / POST orders (CreateOrderDto, CatalogCheck guard) / POST orders/wizard (shortage block) / PATCH orders/:id / **PATCH orders/:id/schedule** (Wave 12.1, line_id + started_at + expected_finish_at) / PATCH orders/:id/start / PATCH orders/:id/complete / POST orders/:id/pause + resume + incident + progress + scrap

**Dashboard (Wave 14 stub + Wave 15 aggregate thật)**: GET dashboard + dashboard/kpi + dashboard/lines + **dashboard/aggregate** (Wave 15) + haccp/alerts + mrp/shortage + batches + maintenance

**Stock movements (Wave 12.1)**: POST stock-movements (dùng `stock_documents` ALTER mig 0049 — KHÔNG có bảng `manufacturing_stock_movements`)

**Maintenance (Wave 12.1)**: POST maintenance + PATCH maintenance/:id (dùng `cmms_work_orders` mig 0050 — KHÔNG có Drizzle schema, dùng raw SQL `db.execute`)

**Norms (`/api/manufacturing/norms/*`)**: GET / GET :id / GET :id/compare/:otherNormId / GET by-product/:productId/versions / POST / POST :id/submit-approval / POST :id/approve (withTransaction Wave 12 fix race) / POST :id/reject

**Recipe cost**: POST rollup-all + rollup/:productId + GET breakdown/:productId + below-cost + all-tp

**Khác**: GET schedule + planning-remaining + nmvat-report + lots + expiry + POST stock-audit + finished-goods stock-in/out/transfer + packaging CRUD

### Schema bảng quan trọng

- `manufacturing_orders` (mo_number UNIQUE, product_id FK products, bom_id FK boms, planned_quantity, produced_quantity, status draft/confirmed/in_progress/paused/completed/cancelled, planned_date, start_date, completed_date, **line_id + started_at + expected_finish_at** (mig 0226))
- `mo_material_usage` (mo_id, material_id, required_quantity, actual_quantity, unit)
- `boms` (product_id, name, version, is_active, output_quantity, notes)
- `bom_items` (bom_id, material_id, quantity, unit) — KHÔNG có `wastage_percent` (P1 TODO)
- `consumption_norms` (product_id, line_id, version, **approval_status** draft/pending/approved/rejected/archived, **submitted_by + submitted_at + approved_by + approved_at + reject_reason + change_reason** + **total_loss_pct + tolerance_pct** — mig 0203)
- `consumption_norm_items` + `consumption_norm_params` + `consumption_norm_audit_log` (IMMUTABLE TRIGGER chặn UPDATE/DELETE)
- `haccp_plans/checkpoints/measurements/deviations/verification_audits`
- `cmms_work_orders` (Wave 12.1 maintenance) — raw SQL không Drizzle schema
- `stock_documents` (mig 0049 ALTER — Wave 12.1 stock-movements dùng)
- `production_batches/cost_records/schedules/waste_logs`
- `manufacturing_qc/scrap/shifts/maintenance` (Drizzle schema riêng)

### Workflow nghiệp vụ chính

**Flow Lệnh SX**:
```
Tạo BOM cho thành phẩm
  → Wizard Lệnh SX (4 step: chọn SP → số lượng & BOM check → Gantt assign line → confirm)
  → POST /orders/wizard (BE check shortage NVL — Wave 12 block nếu thiếu)
  → MO status='draft' hoặc 'confirmed'
  → PATCH /:id/start → status='in_progress'
  → POST /:id/progress (ghi nhận produced_quantity nhiều lần)
  → PATCH /:id/complete → status='completed'
  → Lô SX (production_batches) — QC + công bố sau
```

**Flow Định mức (norms)**:
```
Wizard 19D tạo norm (4 step) → status='draft'
  → POST /:id/submit-approval → status='pending' + submitted_by
  → POST /:id/approve (withTransaction: archive cũ + activate mới + audit log) → status='approved' + is_active=true
  HOẶC POST /:id/reject (reason min 5 chars) → status='rejected'
```

**Flow HACCP**:
```
Plan → định nghĩa Checkpoint (CCP) → Measurement (đo định kỳ)
  → Deviation alert nếu vượt ngưỡng → showToast warning + log
  → Verification Audit (định kỳ)
```

## 5️⃣ KỸ NĂNG ĐIỀU PHỐI ĐÃ THÀNH THẠO

- ✅ **Spawn N worker parallel** (1 message multiple Agent calls) — Wave 12 spawn 3 worker (ORDERS/BOMs/NORMS) song song xong trong 9 phút, Wave 14 spawn 3 worker song song xong 44 phút, Wave 15 spawn 2 worker tuần tự (BE rồi FE)
- ✅ **Verify schema/endpoint TRƯỚC code** — luôn grep `@(Get|Post|Patch|Delete)\(` controller + Read schema migration TRƯỚC khi prompt worker
- ✅ **Self-audit grep** — `grep -rEn 'type="date"\|MOCK_\|alert(\|setTimeout' manufacturing/` trước commit
- ✅ **Test Chrome MCP** từng nút (rule HỎI Letri "màn nào" trước attach)
- ✅ **ESCALATION 3 phương án A/B/C** khi BUG critical hoặc BRIEF sai folder (DUYẾT note `apps/api/src/modules/manufacturing-orders/` nhưng thực tế folder MONOLITHIC `apps/api/src/modules/manufacturing/`)
- ✅ **Báo CEO ERP qua FILE** (TASK-LOG / ESCALATION / DASHBOARD / HANDOVER) — KHÔNG qua chat
- ✅ **Migration race check** — `ls migrations/ | sort | tail -5` trước Write
- ✅ **Pre-compute context cho worker** — prompt rõ folder path thực tế + commit hash dependency + edge case list

## 6️⃣ RULE SUPREME ⭐⭐⭐⭐⭐⭐ MỚI 24/5/2026 ĐANG ÁP DỤNG

**7 rule mới (BẮT BUỘC đọc TRƯỚC khi code)**:

1. `feedback_opus_no_self_dispatch_worker_for_C_work.md` — Opus KHÔNG dispatch thay C, chỉ Write BRIEF/NHAC/DUYET
2. `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — CEO con HIỂU việc + SPAWN worker parallel (KHÔNG tự code khi chia được)
3. `feedback_ceo_con_proactive_gap_analysis.md` — Hết Wave = LẬP TỨC audit production + viết PROPOSE-GAP file
4. `feedback_c8_qa_real_user_browser_audit.md` — C8 audit như user thật (KHÔNG áp cho C10)
5. `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` — Opus poll TASK-LOG/ESCALATION + DUYET ≤15 phút
6. `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` — 4 vi phạm UX BẮT BUỘC audit mọi trang
7. `feedback_background_task_spawn_must_have_clear_spec_and_model.md` — Spec rõ 5 section trước spawn worker (Mục tiêu + Path cụ thể + GAP + Constraints + Acceptance + Budget)

**4 VI PHẠM UX BẮT BUỘC audit mọi trang** (rule 6):
1. KHÔNG hardcode array master data → wire BE table
2. KHÔNG input text tự do master data → autocomplete + FK
3. Field user-related → auto-fill `useAuth()` currentUser
4. Field branch-related → auto-fill `useBranchContext()` currentBranchId

**3 tier model worker** (target 40% Haiku + 55% Sonnet + ≤5% Opus):
- **Haiku 4.5** ($1/1M): viết MD, format, Edit nhỏ, explorer search, FAQ, BRIEF, test bash
- **Sonnet 4.6** ($3/1M): code feature, refactor, wire BE, fix BUG, migration đơn giản (mặc định)
- **Opus 4.7** ($15/1M): CHỈ kiến trúc đa-module, migration phức tạp cross-tenant, debug deep cross-layer (≤5%)

## 7️⃣ WAVE TIẾP THEO ĐANG XỬ LÝ

### Wave hiện tại đang chờ deploy

- **Wave 15.3 — Test Chrome MCP `/admin/manufacturing`** (PENDING)
  - Blocked by: CEO ERP push 2 commit Wave 15 local (a9afc9a + 4ac645d) + gộp Batch 2.6 deploy + Letri login Chrome
  - Sau deploy: attach Chrome extension → test Dashboard 6 KPI số thật + Network tab verify 1 request thay 7

### Worker đã spawn xong trong session

| Commit | Wave | Worker model |
|---|---|---|
| `a9afc9a` | 15.1 BE aggregate | Sonnet 4.6 |
| `4ac645d` | 15.2 FE Dashboard | Sonnet 4.6 |
| `2a6b31e` | 12.1 wire 4 TODO BE | Sonnet 4.6 |
| `2398f07` | 12.2 alert HACCP | Sonnet 4.6 |
| `400e9c5` | 12.3 archive | Sonnet 4.6 |
| `17d07ba` + `75b8280` + `bb3b91a` | 12 BOMs/Orders/Norms | Sonnet 4.6 |
| `d417307` + `57d71d7` + `174fa7b` | 14.A/B/C Mock cleanup | Sonnet 4.6 |

### TODO Wave còn lại (PROPOSE-GAP)

**Wave 16 đề xuất** (sau Letri test PASS):
- Tính **OEE per line thật** (planned_hours từ shift schedule vs actual uptime — Wave 15 hiện trả `null`)
- **Auto-reload 30s interval** cho Dashboard SX (Letri ép "Refresh 15s" trong screenshot trước)
- Thêm **DB index** `(tenant_id, planned_date)` + `(tenant_id, completed_date, status)` trên `manufacturing_orders` khi volume > 10k rows
- **MRP Shortage correlated subquery** → refactor CTE/JOIN nếu chậm (worker note)
- **Wastage_percent** field cho bom_items (P1 từ Wave 12 audit — chưa fix)
- **3 chỗ `<input type="datetime-local">`** ProductionOrderWizard step 3 (P1 từ Wave 12 audit)
- **Shortage check tính reserved inventory** (Wave 12 chỉ check on-hand, chưa trừ reserved bởi MO khác)
- **Audit log BOM create/update/delete** (Wave 12.1 bonus đã có cho setBomLatest, chưa cho 3 endpoint còn lại)

### DUYET Opus đã có

- `DUYET-C10-FIX-7-P0-SAN-XUAT-20260521.md` — Duyệt Wave 12 fix 7 P0 (DONE)
- `BRIEF-C10-WAVE14-RA-MOCK-TOAN-HE-SX-20260521.md` — BRIEF Wave 14 (DONE)
- Pending: chờ DUYET Wave 16

## 8️⃣ FILE QUAN TRỌNG SESSION SAU ĐỌC TRƯỚC TIÊN (theo thứ tự)

1. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` (113+ rule index)
2. `~/.claude/.../memory/feedback_opus_orchestrator_master_dispatch_playbook.md` (MASTER playbook)
3. `~/.claude/.../memory/feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ (LUẬT TỐI THƯỢNG)
4. `~/.claude/.../memory/feedback_letri_no_code_jargon_strict.md` ⭐⭐⭐⭐⭐ (chat Letri đời thường)
5. 7 rule SUPREME 24/5 (đã liệt kê section 6)
6. **FILE NÀY** — HANDOVER-C10-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md
7. `orchestrator-ceo/ceos/c10-manufacturing/TASK-LOG-20260523.md` (latest entry Wave 15 DONE)
8. `orchestrator-ceo/ceos/c10-manufacturing/ESCALATION-C10-PUSH-DEPLOY-WAVE15-20260523.md` (pending CEO ERP push + deploy)
9. `orchestrator-ceo/ceos/c10-manufacturing/TEST-BOM-WIZARD-CODE-REVIEW-20260521.md` (audit chi tiết 7 P0 + 13 P1 + 11 P2)
10. `orchestrator-ceo/ceos/c10-manufacturing/RETROSPECTIVE-C10-21-05.md` (Wave 12 retrospective + plan Wave 12.1/12.2/12.3)
11. 3 WORKER report Wave 12: `WORKER-WAVE12-ORDERS-FIX-20260521.md` + `WORKER-WAVE12-BOMS-FIX-20260521.md` + `WORKER-WAVE12-NORMS-FIX-20260521.md`
12. `orchestrator-ceo/wiki/KIEN-TRUC-MENU-ERP-WECHA.md` v2.3 (sidebar zone + entry)

## 9️⃣ COMMUNICATION VỚI LETRI

- **Format chat Letri**: ĐỜI THƯỜNG, KHÔNG jargon — Letri là chủ F&B KHÔNG biết code (rule `feedback_letri_no_code_jargon_strict` nhắc 6 lần)
- **CẤM** tên bảng/cột/file/endpoint/migration/SQL/framework/"deploy"/"commit"/"branch" trong chat Letri
- **Dùng** tên TÍNH NĂNG + menu cha→con→cháu + LINK click được + đường đi cụ thể + tên nút icon+text
- **Báo cáo deploy** theo format: Trước → Sau → Ai dùng → Test
- **KHÔNG paste**: password / API key / PII KH thật (SĐT/email/CCCD/địa chỉ) / công thức BOM thật / NL bí mật
- **Snippet paste-ready**: cho Letri copy 1 click vào session khác (terminal command có "Em kiểm tra / Lý do / Anh paste / Kết quả")
- **Báo Opus qua FILE** (TASK-LOG / ESCALATION / DASHBOARD / HANDOVER) — KHÔNG qua chat Letri
- **Khi BLOCK**: tạo `ESCALATION-C10-<topic>-YYYYMMDD.md` với 3 phương án A/B/C
- **Mỗi Wave xong**: PROACTIVE viết `PROPOSE-GAP-WAVE-<X+1>-YYYYMMDD.md` (audit production + đề xuất Wave tiếp)

### Ví dụ chat Letri SAI vs ĐÚNG

**SAI**: "Em đã commit `4ac645d` refactor `manufacturing/page.tsx` wire endpoint `/dashboard/aggregate`"
**ĐÚNG**: "Em đã làm xong trang Dashboard Sản xuất — 6 ô số liệu giờ lấy số thật từ kho dữ liệu, không còn số bịa nữa."

**SAI**: "Migration 0226 thêm cột `line_id` + `started_at` + `expected_finish_at` vào `manufacturing_orders`"
**ĐÚNG**: "Em thêm 3 thông tin mới cho Lệnh Sản xuất: dây chuyền nào làm + giờ bắt đầu + giờ dự kiến xong."

---

## ✅ Acceptance HANDOVER

- [x] File HANDOVER tồn tại đúng path `c10-manufacturing/HANDOVER-C10-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md`
- [x] Đủ 9 section
- [x] Section 3 có **12 sai sót** + memory rule liên kết
- [x] Section 7 có rõ commit hash + 2 commit local pending push + TODO Wave 16
- [ ] Commit + push HANDOVER lên origin (đang làm)

---

— **C10 Manufacturing, 24/5/2026**. HANDOVER này là cầu nối — session Sonnet 4.6 mới đọc file này = không mất context + không lặp 12 sai sót cũ.
