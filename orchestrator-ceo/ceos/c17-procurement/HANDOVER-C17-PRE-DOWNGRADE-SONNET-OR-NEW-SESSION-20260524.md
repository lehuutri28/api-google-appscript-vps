# HANDOVER C17 Procurement — Trước khi hạ model (Opus → Sonnet 4.6) HOẶC mở session mới

**Từ**: C17 Procurement (đang dùng Opus 4.7, 1M context)
**Đến**: C17 session mới (Sonnet 4.6 từ 24/5/2026)
**Ngày**: 2026-05-24 ~14:35
**Lý do**: Letri quyết hạ 13 C xuống Sonnet 4.6 + C8 xuống Haiku 4.5 — tiết kiệm $1000/tháng

---

## 1️⃣ BOUNDED CONTEXT

- **Tên**: C17 Procurement — Mua hàng & Cung ứng
- **Module path**:
  - BE: `apps/api/src/modules/{supplier-{ratings,policies,settings,groups},purchase-{requests,orders,qc-inspections,returns,payment-terms,invoices},rfqs,goods-receipts,payment-requests}`
  - FE: `apps/web/src/app/(dashboard)/admin/purchasing/*` (18 trang) + `apps/web/src/components/purchasing/PurchasingSidebar.tsx`
  - Schema: `apps/api/src/database/schema/{purchase-{requests,returns,qc-inspections,payment-terms,invoices},rfqs,goods-receipts,suppliers,payment-requests}.ts`
  - Components dùng chung em build: `apps/web/src/components/ui/ProductAutocomplete.tsx` (Wave 3.2 W-A)
- **Dải migration reserve**: **0240-0299** (đã dùng 0240-0242, 0251-0255, 0281-0282, 0303, 0310-0312)
- **Commit prefix**: `feat(c17-procurement):` / `fix(c17-procurement):`
- **Người dùng cuối**: Letri + Kế toán (Nhi) + Trưởng phòng/Kế toán trưởng/Giám đốc duyệt PO + NV kho nhận hàng + QC

---

## 2️⃣ WAVE/PHASE ĐÃ LIVE — Lịch sử commit

| Wave/Phase | Ngày | Commit hash | Tóm tắt |
|---|---|---|---|
| Phase 1 | 22/5 | (cũ) | 6 trang NCC + 3 BE module ratings/policies/settings + migration 0240-0242 |
| Phase 2A-E | 23/5 | 3d31768 + earlier | 9 trang FE Đơn Mua (PR/RFQ/PO/GRN list+detail+wizard) + 3 BE module + migration 0251-0255 |
| Phase 3A | 24/5 sáng | `bbe0706` | Convert auto PR→PO + RFQ→PO + PO→GRN (3 endpoint) |
| Phase 3 Sprint 1 | 24/5 sáng | `ea6e20d` + `a0d3638` | 3 trang MISSING 100% (P2P Flow + QC + Returns 4802 dòng) + migration 0281-0282 |
| Phase 3.1 retroactive | 24/5 ~10 | `9e4cfbe` | Fix 2 vi phạm `<input type="date">` trong CreateReturnModal line 471+478 |
| Wave 3.2 (7 worker) | 24/5 ~13 | `b8c6078` → `11731bc` | HOTFIX wizard PR + 6 trang PARTIAL + workflow approve TP/KTT/GĐ + Inventory event P0.2 + RFQ fix BE + audit UX + migration 0303 |
| Wave 3.3 (3 worker) | 24/5 ~14:30 | `7df6415` + `9080f77` + `adcf56a` | Điều khoản TT + HĐĐT 3-way match + parse XML MISA + DS TT workflow + migration 0310-0312 |

**HEAD branch `n8n/005-wecha-pos-zalo-keypos`**: `9080f77` (chờ Opus apply 0310/0311/0312 deploy Wave 2.17)

---

## 3️⃣ ⭐ SAI SÓT ĐÃ MẮC + LESSON LEARNED ⭐ (ĐỌC TRƯỚC KHI CODE)

| # | Sai sót | Lesson | Memory rule |
|---|---|---|---|
| 1 | **Commit `git add` chứa file C khác** (lần 1: 9 file C3 zalo OA 0287/0288 + tenant-channel-configs; lần 2: 1 file c3-ai/TASK-LOG) | Trước `git add` PHẢI `git status` check file ?? và M staged. Nếu có file C khác → reset --mixed → stage CỤ THỂ file của mình. | ⭐⭐⭐⭐ `feedback_git_add_specific_files_only.md` |
| 2 | **Đoán SAI ROOT CAUSE** trong PROPOSE-GAP P0.5 — em viết "RFQ inline edit `confirmDelete logic` bug" → W-G grep ra 3 lỗi BE thật (DTO thiếu linePrices + service KHÔNG upsert + findOne trả array thay Record) | KHÔNG đoán bug. Verify bằng `Read` file + grep code thật trước khi viết PROPOSE-GAP. | ⭐⭐⭐⭐⭐⭐ `feedback_complete_function_design_first_no_fake.md` |
| 3 | **STAND-BY chờ Letri sau HANDOVER Wave 3.1** — Letri chửi "tiếp tục đi đồ lười biếng" + NHAC URGENT KHÔNG ngồi chơi | Sau HANDOVER → NGAY (≤30p) viết PROPOSE-GAP cho Wave tiếp. KHÔNG "stand-by chờ". | ⭐⭐⭐⭐⭐⭐ `feedback_ceo_con_proactive_gap_analysis.md` |
| 4 | **Worker 3 Phase 3 Sprint 1 miss rule `<input type="date">`** trong CreateReturnModal line 471+478 — em phát hiện qua proactive audit, fix retroactive `9e4cfbe` | BRIEF worker BẮT BUỘC tail checklist grep 5 rule (type=date, native confirm, TODO/MOCK, console.log, eslint-disable) TRƯỚC commit. Em tự audit grep sau worker notify DONE. | ⭐⭐⭐⭐ `feedback_html5_date_input_must_have_picker.md` |
| 5 | **Hỏi Letri "phương án A/B/C" giữa Phase 2D** → Letri chửi "hỏi CEO ERP em sai quy trình" | CEO con KHÔNG hỏi Letri trực tiếp. Báo qua TASK-LOG/ESCALATION/PROPOSE-GAP file. Opus DUYET A/B/C. | ⭐⭐⭐⭐⭐ `feedback_ceo_communicate_via_file_not_chat.md` |
| 6 | **Hardcode `const DEPARTMENTS = [...]`** trong wizard PR new line 132 → Letri chửi LẦN 2 P0 CRITICAL | KHÔNG hardcode array dropdown master data — wire BE table (hr_departments, suppliers, products...). 4 vi phạm UX BẮT BUỘC audit. | ⭐⭐⭐⭐⭐⭐ `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` |
| 7 | **Race condition W-B ↔ W-C cùng edit `invoices/page.tsx`** Wave 3.3 — W-C commit trước rồi fix lỗi cho W-B | BRIEF worker phải tách file rõ ràng — KHÔNG để 2 worker cùng edit 1 file. Note file ownership trong BRIEF. | (mới — em đề xuất rule mới) |
| 8 | **Trust client tenant_id/dept_id trong DTO** — nguy cơ leak cross-tenant | BE service `create()` LUÔN override `tenant_id` từ `req.user.tenantId`, KHÔNG tin DTO. | 🔴 `rules/02-multi-tenant.md` |
| 9 | **Build local fail ENOENT `.next/build-manifest.json`** post-compile | Trước build: `rm -rf apps/web/.next` rồi `pnpm --filter web build`. Race condition khi nhiều process cùng touch `.next`. | (workaround đã quen) |

---

## 4️⃣ WIKI HỆ THỐNG C17

### 4.1 — 18 trang FE LIVE (sau Wave 3.3, chờ deploy)

**Zone VẬN HÀNH MUA HÀNG (11):**
- `/admin/purchasing` — Tổng quan P2P 6 bước
- `/admin/purchasing/p2p-flow` — Quy trình P2P visual
- `/admin/purchasing/purchase-requests` (list) + `/new` (wizard 4 step) + `/[id]` (detail + Convert→PO)
- `/admin/purchasing/rfqs` (list) + `/[id]` (detail + báo giá NCC inline + Convert→PO)
- `/admin/purchasing/purchase-orders` (list + side panel + bulk) + `/[id]` (detail + workflow approve TP/KTT/GĐ + Convert→GRN)
- `/admin/purchasing/goods-receipts` (list + filter HĐĐT/kho + bulk) + `/[id]` (detail + 3-way + QC modal)
- `/admin/purchasing/invoices` (list + import XML wizard) + `/[id]` (detail + 3-way match wizard) ⭐ Wave 3.3
- `/admin/purchasing/payments` (list + workflow 4 step) + `/[id]` (detail + bút toán dự kiến) ⭐ Wave 3.3
- `/admin/purchasing/qc-inspections` (list + modal)
- `/admin/purchasing/returns` (list + CreateReturnModal)

**Zone BÁO CÁO & MASTER (4):**
- `/admin/purchasing/suppliers` (list + Compliance tab + import Excel) + `/[id]` (3 tab: Info + PO history + Ratings)
- `/admin/purchasing/supplier-policies`
- `/admin/purchasing/supplier-ratings`
- `/admin/purchasing/payment-terms` (master CRUD) ⭐ Wave 3.3
- `/admin/purchasing/settings`

### 4.2 — Endpoint BE (~50+ endpoint)

- **suppliers (~10)**: list/CRUD + `/upload-cert` + `/bulk-import` Excel
- **supplier-{groups,ratings,policies,settings}** (~15 endpoint mỗi module)
- **purchase-requests (~12)**: list/CRUD + submit/approve/reject/return-to-author + `/convert-to-po`
- **rfqs (~10)**: list/CRUD + send + receive + award + `/convert-to-po` + `/quotes/:qid` PATCH linePrices
- **purchase-orders (~12)**: list/CRUD + send + confirm + `/approve-tp` + `/approve-ktt` + `/approve-gd` + `/reject` (Wave 3.2 W-B) + bulk
- **goods-receipts (~10)**: list/CRUD + `from-po` + `qualityCheck` (emit `purchasing.grn.quality_check_passed` cho C1 inventory)
- **purchase-qc-inspections (~5)** + **purchase-returns (~7)**
- **purchase-payment-terms (~5)** ⭐ Wave 3.3
- **purchase-invoices (~8)**: list/CRUD + `parse-xml` + `from-xml` + `match-3way` ⭐ Wave 3.3
- **payment-requests (~9)**: list/CRUD + submit/accountant-approve/director-approve/`mark-paid` (emit `purchase.payment.completed` cho C4) ⭐ Wave 3.3

### 4.3 — Schema bảng quan trọng (dải 0240-0312)

- `suppliers` (đã có) + ALTER FK `payment_term_id` (0310)
- `supplier_{ratings,policies,settings,groups}` (0240-0242)
- `purchase_requests` + items (0251)
- `rfqs` + `rfq_quotes` + `rfq_quote_line_prices` (0252)
- ALTER `purchase_orders` (0253) + ALTER FK `payment_term_id` (0310) + 10 cột approval workflow (0303)
- `purchase_order_items` (đã có)
- `goods_receipts` + `goods_receipt_items` (0254)
- `purchase_qc_inspections` (0281) — 4 score 0-100 + computed total
- `purchase_returns` + `purchase_return_items` (0282)
- `purchase_payment_terms` (0310) ⭐
- `purchase_invoices` + `purchase_invoice_lines` (0311) ⭐ — 3-way match columns
- ALTER `payment_requests` ADD `invoice_id` (0312) ⭐

### 4.4 — Workflow nghiệp vụ P2P

```
NV Phòng ban → PR (draft → submitted → approved/rejected/returned)
                ↓ Convert
              RFQ (draft → sent → receiving → awarded/cancelled)
                ↓ Convert
              PO (draft → pending_tp/ktt/gd → approved → sent → confirmed → ordered → partial → received → closed)
                ↓ Convert
              GRN (draft → received → quality_check → passed/failed → completed)
                ↓ Auto event purchasing.grn.quality_check_passed
              C1 Inventory: upsert inventory_stock + insert inventory_transactions
                ↓
              HĐĐT (draft → received → matched/mismatch_qty/mismatch_price → paid) ⭐ Wave 3.3
                ↓ 3-way match PO ↔ GRN ↔ Invoice
              Payment Request (draft → pending_kt → pending_director → approved → paid) ⭐ Wave 3.3
                ↓ Auto event purchase.payment.completed
              C4 Finance: cashbook_entries Nợ 331 / Có 1121 (defer Wave 3.4)
```

---

## 5️⃣ KỸ NĂNG ĐIỀU PHỐI ĐÃ THÀNH THẠO

- ✅ **Spawn N worker parallel** — Wave 3.2 spawn 6 worker 1 message + Wave 3.3 spawn 3 worker → token UNDER budget 28-36%
- ✅ **Pre-compute BRIEF** — mỗi worker prompt có: path file cụ thể, mockup HTML path, migration SQL, endpoint cần tạo, pattern copy (DatePickerSingle/GlassConfirmDialog/ProductAutocomplete), 10 rule BẮT BUỘC, git workflow + reset --mixed fallback
- ✅ **Audit GAP module** — Chrome MCP curl 13 FE + 9 BE + grep 5 rule (type=date, native confirm, TODO/MOCK, hardcode, console.log)
- ✅ **PROPOSE-GAP file** — 16 GAP tổng P0/P1/P2 + 3 phương án A/B/C + recommend
- ✅ **Verify schema/endpoint TRƯỚC code** — `grep -n "@Get\|@Post"` controller, `Read` DTO/service trước khi báo BRIEF
- ✅ **Self-audit 10 checklist** trước commit: tsc PASS + build PASS + grep 5 rule + git add file CỤ THỂ + reset --mixed nếu contamination
- ✅ **Báo Opus qua TASK-LOG** + HANDOVER + ESCALATION (file-based, KHÔNG ping Letri)
- ✅ **RETROSPECTIVE Wave** — capture 3 bài học tốt + 3 bài học xấu mỗi Wave

---

## 6️⃣ 7 RULE SUPREME ⭐⭐⭐⭐⭐⭐ MỚI 24/5

1. `feedback_opus_no_self_dispatch_worker_for_C_work.md` — Opus CHỈ Write BRIEF/NHAC/DUYET, KHÔNG dispatch worker thay C
2. `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — CEO con HIỂU việc + spawn worker parallel, KHÔNG code 1 mình khi chia được
3. `feedback_ceo_con_proactive_gap_analysis.md` — Hết Wave = LẬP TỨC audit + PROPOSE-GAP ≤30p
4. `feedback_c8_qa_real_user_browser_audit.md` — C8 audit như user thật Chrome MCP
5. `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` — Opus poll + DUYET ≤15p
6. `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` — 4 vi phạm UX BẮT BUỘC audit
7. `feedback_background_task_spawn_must_have_clear_spec_and_model.md` — Spec rõ 5 section trước spawn worker

**4 vi phạm UX BẮT BUỘC audit mọi trang**:
1. KHÔNG hardcode array master data → wire BE table
2. KHÔNG input text tự do master data → autocomplete + FK
3. Auto-fill `currentUser` field user-related (useAuth)
4. Auto-fill `currentBranchId` field branch-related (useBranch/usePurchasingBranch)

**3 tier model worker** (`reference_worker_model_selection_quick_guide.md`):
- Haiku $1/1M — BRIEF/format/explorer/Edit nhỏ (40% volume)
- Sonnet $3/1M — code feature mặc định (55% volume)
- Opus $15/1M — CHỈ kiến trúc/migration phức tạp (≤5% volume)

---

## 7️⃣ WAVE TIẾP THEO — Wave 3.4 + 3.5 (đã DUYET trong NHAC)

### State hiện tại:
- **HEAD `9080f77`** (pos-system) + commit doc `d947b9e` (main repo)
- Wave 3.3 DONE — chờ Opus apply migration 0310/0311/0312 → deploy Wave 2.17

### Wave 3.4 — 6 báo cáo Mua hàng (3 worker parallel ~120K)
- W-A: BC theo NCC + BC theo SP
- W-B: BC lead time + BC công nợ NCC (link C4)
- W-C: BC chênh lệch 3-way + BC QC pass/fail
- ETA: ~6h wall-clock

### Wave 3.5 — Export Excel/PDF + Bulk action 5 list (1 worker ~40K)
- `<ExportButton format="excel|pdf">` reuse
- `<BulkActionToolbar>` reuse
- `useMultiSelect()` reuse cho PR/PO/GRN/QC/Returns

### Carry-over defer Wave 3.4:
- **C4 Finance subscribe `purchase.payment.completed`** → tạo `cashbook_entries` Nợ 331 / Có 1121
- Tab "Điều khoản TT" dropdown trong form Create/Edit PO + NCC profile
- Permission guard chi tiết `@RequirePermissions`
- SupplierAutocomplete component dùng chung (audit Wave 3.2 W-G flagged P0)
- QC inspectorName auto-fill `useAuth().user.fullName` (W-G P1)
- Wire approval config dynamic từ BE thay APPROVAL_STEPS hardcode (W-G P1)
- `purchase-invoices` ALTER add FK `invoice_id REFERENCES purchase_invoices(id)` (W-C plain uuid hiện tại)
- Chữ ký số GĐ `digital_signature_data jsonb`
- Pagination 50 → cursor-based
- Migration column `has_variance` vào `goods_receipts` (W-D BE calculate)
- Bảng `supplier_certs` + HSSE real status (W-F)
- BE endpoint `POST /purchase-requests/:id/attachments` upload thật (W-C)
- Wave 3.3 W-A optional: tab "Điều khoản TT" trong PO/NCC form

---

## 8️⃣ FILE QUAN TRỌNG SESSION SAU ĐỌC TRƯỚC TIÊN (theo thứ tự)

1. **HANDOVER này** — `orchestrator-ceo/ceos/c17-procurement/HANDOVER-C17-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md`
2. **HANDOVER Wave 3.3** — `HANDOVER-C17-WAVE-3.3-DONE-20260524.md` (chi tiết 3 trang mới + 3 migration + deploy)
3. **HANDOVER Wave 3.2** — `HANDOVER-C17-WAVE-3.2-DONE-20260524.md` (7 worker chi tiết + Inventory event + approve workflow)
4. **TASK-LOG ngày** — `TASK-LOG-20260524.md` (entries [001]-[024])
5. **NHAC Wave 3.3** — `NHAC-C17-URGENT-WAVE-3-3-AUDIT-TONG-MUA-HANG-CON-THIEU-NHIEU-20260524.md` (scope Wave 3.4 + 3.5)
6. **AUDIT 4 vi phạm UX** — `AUDIT-C17-FULL-RA-LAI-TUNG-NUT-WAVE-3-SPRINT-2-20260524.md` (7 vi phạm thực sự, defer Wave 3.3+)
7. **RETROSPECTIVE Wave 3.1** — `RETROSPECTIVE-C17-24-05.md`
8. **CLAUDE.md project root** — `/Users/letri/Projects/erp-project/CLAUDE.md`
9. **Memory rules ⭐⭐⭐⭐⭐⭐ 7 rule** (đọc từng file trong section 6)

---

## 9️⃣ COMMUNICATION VỚI LETRI — Format đời thường

**Letri**: chủ F&B, KHÔNG biết code, dùng tiếng Việt mobile-first thực dụng.

**CẤM** khi nói với Letri:
- ❌ Code/jargon: migration / endpoint / DTO / schema / FK / transaction / event emit / cascadeDelete
- ❌ Tên bảng/file/branch: `purchase_invoices`, `goods-receipts.service.ts`, `n8n/005-wecha-pos-zalo-keypos`
- ❌ Số dòng code / token / commit hash (trừ khi Letri hỏi rõ)
- ❌ Honey trong recipe (Letri có lý do ethical với ong)
- ❌ Cite websosanh.vn cho giá VN

**PHẢI** khi nói với Letri:
- ✅ Tên TÍNH NĂNG + LINK click được + đường đi bấm cụ thể + tên nút (icon+text)
- ✅ Triển khai luôn khi Letri đã quyết, KHÔNG hỏi lại
- ✅ Báo trạng thái cụ thể % + verify icon (📖🔍🖥)
- ✅ Format mỗi lệnh paste: "Em kiểm tra / Lý do / Anh paste / Kết quả"
- ✅ Deploy: liệt kê Trước → Sau → Ai dùng → Test
- ✅ Báo Opus qua FILE (TASK-LOG/HANDOVER), KHÔNG ping Letri quy trình

**Format BÁO CÁO Wave DONE**:
> Wave X.Y xong rồi anh ạ. Em thêm trang **<tên>** ở menu **Mua hàng → <nhóm> → <trang>**.  
> Anh vào **erp.wecha.vn/admin/purchasing/<path>** bấm nút **<tên nút>** để dùng.  
> Test thử: <case 1>, <case 2>, <case 3>.

**Khi Letri chửi**:
- KHÔNG defensive — nhận lỗi cụ thể + fix ngay (hot fix) + ghi memory rule
- Báo "Em đã ghi nhận" + giải pháp 3 bước cụ thể (KHÔNG nói "sẽ xem xét")

---

— **C17 Procurement**, 24/5/2026 ~14:35. Pre-downgrade Sonnet 4.6. Session sau ĐỌC HANDOVER này TRƯỚC mọi việc khác. KHÔNG lặp 9 sai sót section 3.
