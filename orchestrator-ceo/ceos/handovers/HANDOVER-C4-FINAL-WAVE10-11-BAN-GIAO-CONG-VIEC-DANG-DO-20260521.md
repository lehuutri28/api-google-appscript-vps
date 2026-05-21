# HANDOVER FINAL C4 — Bàn giao công việc dang dở — 21/5/2026 09:45

**Từ**: C4 Finance (session vượt luật token ~600K Wave 10+11)
**Gửi**: C4 Finance session sau / CEO ERP / Letri
**Lý do bàn giao**: Letri ép vì session vượt luật token + cần tổng kết sai sót tránh lặp lại
**Branch nested**: `n8n/005-wecha-pos-zalo-keypos` (claude/pos-system)
**Branch main**: `feat/bank-reconciliation`

---

## 1. ⚠️ 14 SAI SÓT C4 ĐÃ GẶP — SESSION SAU TUYỆT ĐỐI TRÁNH

### Sai sót khi CODE (Wave 9)

**SS-1**: ❌ **Worker copy SAMPLE DATA từ design jsx** khi clone TSX production → 22+ chỗ hardcode mock (DT 4.75 tỷ, TGB Coffee 420tr, B01_DATA, ...). Letri phát hiện qua screenshot prod.
→ **Tránh**: Prompt worker BẮT BUỘC ghi "TUYỆT ĐỐI KHÔNG copy SAMPLE DATA — dùng useQuery/useEffect+apiFetch + Skeleton + EmptyState". Grep verify hardcode trước commit.

**SS-2**: ❌ **Page.tsx wrap `<TCShell>`** trong khi `finance/layout.tsx` đã wrap → NESTED 2 layer header/sidebar (FIN-002).
→ **Tránh**: Page.tsx CHỈ render content `<div>...</div>`. Layout module đã wrap shell.

**SS-3**: ❌ **Double prefix `/api/api/`** — worker dùng `apiFetch('/api/journal-entries')` trong khi `apiFetch` wrap đã thêm base `/api/` → URL `/api/api/...` → 404 (FIN-003).
→ **Tránh**: Đọc helper `apiFetch.ts` trước viết — KHÔNG prefix `/api/` lần nữa.

**SS-4**: ❌ **Dùng library chưa cài** — em prompt worker `@tanstack/react-query` mà KHÔNG check `package.json` → fail tsc.
→ **Tránh**: Bash `grep '"@tanstack/react-query"' apps/web/package.json` TRƯỚC prompt worker. Nếu chưa có → dùng `useEffect+useState` pattern.

**SS-5**: ❌ **HTML5 `<input type="date">` accept keyboard "25/05/2026"** → parse SAI thành year "52026" (FIN-007).
→ **Tránh**: Dùng shadcn `<Calendar>` + `<Popover>` cho mọi field ngày. Nếu chưa cài → fallback strict regex + icon picker.

### Sai sót khi TEST (Wave 10-11)

**SS-6**: ❌ **Claim "OK" sau khi chỉ navigate + screenshot** → KHÔNG click test từng nút → Letri ép "test kỹ thực sự hoàn thiện chưa".
→ **Tránh**: Theo RULE-TEST-FULL-USER-JOURNEY 14 nguyên tắc — Acceptance "HOÀN THIỆN" yêu cầu 4 PASS: Load + CREATE thật + UPDATE thật + DELETE thật + reload Persistent DB.

**SS-7**: ❌ **KHÔNG mở browser verify duplicate header production** sau Wave 9 deploy — phát hiện tại Letri screenshot 2 sidebar + 2 header pill.
→ **Tránh**: Sau MỖI deploy → mở Chrome MCP test ngay 5-10 trang chính. KHÔNG dừng ở tsc PASS.

**SS-8**: ❌ **Phỏng đoán BE chưa deploy** (em ghi ESCALATION yêu cầu deploy `edb3626`, CEO ERP smoke test thật → BE đã LIVE từ Batch 2.1, root cause FE wire path sai).
→ **Tránh**: TRƯỚC ESCALATION deploy → `curl https://erp.wecha.vn/api/<endpoint>` để verify 401 (LIVE) hay 404 (chưa).

**SS-9**: ❌ **Submit form Cashbook → JWT 401 → redirect login** → em vội claim BUG-006 P0 → CEO ERP test lại OK (Letri login lại submit thành công).
→ **Tránh**: Lặp test 2-3 lần (mỗi lần Letri login fresh) trước claim BUG. Phân biệt "session timeout bình thường" vs "data loss thật".

### Sai sót khi BÁO CÁO

**SS-10**: ❌ **Báo qua chat Claude Code thay vì FILE** → Letri ép luật 20:00 ngày 15/5 "CEO con báo CEO ERP qua FILE, KHÔNG qua chat" (memory `feedback_ceo_communicate_via_file_not_chat`).
→ **Tránh**: 4 kênh FILE — TASK-LOG / ESCALATION / DASHBOARD / HANDOVER. CEO ERP poll 15-30 phút, KHÔNG đợi Letri truyền tin.

**SS-11**: ❌ **`git add .` rộng** → bundle file C khác (lặp lại lỗi C7/C11 17/5) → attribution sai.
→ **Tránh**: `git add <file CỤ THỂ>`. Memory `feedback_git_add_specific_files_only`.

**SS-12**: ❌ **Spawn worker prompt quá rộng** → 4 worker Wave 9 Phase 9.1 STUCK 60 phút folder trống → phải kill + respawn.
→ **Tránh**: Prompt worker ≤200 dòng, 1-2 file/worker, scope cụ thể. Khi worker stuck >ETA 50% → STOP + respawn simpler.

**SS-13**: ❌ **Vượt token budget 3.8x** (Wave 9 600K vs budget 100K).
→ **Tránh**: Chia worker scope nhỏ, dùng Haiku cho task đơn giản, pre-compute data trước khi spawn (Rule 1-8 `feedback_worker_token_economy`).

**SS-14**: ❌ **KHÔNG verify production trước viết kiến trúc** — Wiki v1.0 viết theo MISA theory 8 zone × 54 entry → 74% lệch production (chỉ khớp 14/54). Letri ép mở MISA + production audit thật.
→ **Tránh**: TRƯỚC viết wiki kiến trúc → Chrome MCP audit production + MISA reference + memory rule. Wiki = bám reality, KHÔNG theory.

---

## 2. 📚 14 LUẬT BẮT BUỘC ĐỌC SESSION SAU

### Luật ƯU TIÊN 1 (đọc TRƯỚC khi code bất kỳ dòng nào)

1. **`CLAUDE.md` root** — 5 nguyên tắc (Bảo mật / KHÔNG ĐOÁN / Multi-tenant / Audit log / Đọc trước khi viết)
2. **`orchestrator-ceo/wiki/LUAT-CODE-VA-DEPLOY.md` v1.1** — 11 CẤM tuyệt đối
3. **`orchestrator-ceo/wiki/LUAT-DIEU-PHOI-CEO-10-SESSION.md` v1.0** — pattern điều phối + 8 file luật

### Luật giao tiếp Letri / CEO ERP

4. `memory/feedback_letri_no_code_jargon_strict.md` — Chat Letri CẤM jargon, tiếng Việt nghiệp vụ
5. `memory/feedback_ceo_communicate_via_file_not_chat.md` — Báo qua FILE, KHÔNG chat
6. `memory/feedback_letri_paste_ready_only.md` — Output Letri = snippet copy-paste

### Luật CODE

7. `memory/feedback_no_hardcode_mock_data_in_production.md` ⭐⭐⭐⭐⭐ — Worker clone design jsx CẤM copy SAMPLE DATA
8. `memory/feedback_page_must_not_wrap_layout_shell.md` ⭐⭐⭐⭐⭐ — Page.tsx KHÔNG wrap Shell
9. `memory/feedback_verify_be_deploy_with_fe.md` ⭐⭐⭐⭐⭐ — FE wire API mới TRƯỚC commit verify BE LIVE
10. `memory/feedback_html5_date_input_must_have_picker.md` ⭐⭐⭐⭐ — Dùng shadcn Calendar, KHÔNG native date input
11. `memory/feedback_fe_apifetch_must_not_double_prefix.md` ⭐⭐⭐⭐ (đề xuất NEW) — apiFetch wrap đã có base `/api/`
12. `memory/feedback_git_add_specific_files_only.md` ⭐⭐⭐⭐ — CẤM `git add .` / `-A`
13. `memory/feedback_no_drizzle_push_prod.md` — Migration SQL số tăng dần
14. `memory/feedback_no_duplicate_sidebar_entries.md` — Module có sub-layout: sidebar chính 1 entry root

### Luật TEST + DEPLOY

15. `c4-finance/RULE-TEST-FULL-USER-JOURNEY-20260520.md` v1.1 ⭐⭐⭐⭐⭐ — 14 nguyên tắc + 10 bước test CRUD thật
16. `memory/feedback_test_full_user_journey.md` ⭐⭐⭐⭐⭐ — Acceptance "HOÀN THIỆN" = 4 PASS Load+CREATE+UPDATE+DELETE
17. `memory/feedback_deploy_8_buoc_bat_buoc.md` — 8 bước deploy + 10 CẤM
18. `memory/feedback_check_disk_before_deploy.md` ⭐⭐⭐⭐⭐ — Disk <80% OK, >90% BLOCK
19. `memory/feedback_visual_screenshot_before_deploy_sub_layout.md` — Screenshot BEFORE+AFTER

### Luật WORKER TOKEN

20. `memory/feedback_worker_token_economy.md` ⭐⭐⭐⭐ — Prompt ≤500 dòng, ≤30K/task, Edit>Write, Haiku<Sonnet<Opus
21. `memory/feedback_audit_codebase_before_spawn_worker.md` — 5 STEP audit trước spawn

### Luật MEMORY rule mới (Wave 10-11)

22. `memory/feedback_fallback_data_mau_must_be_obvious.md` — Fallback PHẢI có banner + watermark
23. `memory/feedback_jwt_session_must_warn_before_expire.md` ⭐⭐⭐⭐ (đề xuất NEW) — JWT TTL ≥4h + axios refresh + localStorage draft

---

## 3. 🏗 KIẾN TRÚC HỆ THỐNG ERP WECHA C4 ĐÃ LÀM (HIỂU ĐÚNG TRƯỚC KHI CODE)

### Stack
- **Frontend**: Next.js 15 App Router + Tailwind + shadcn — trong `claude/pos-system/apps/web/` (nested git riêng, branch `n8n/005-wecha-pos-zalo-keypos`)
- **Backend**: NestJS + Drizzle ORM + Postgres 14 — trong `claude/pos-system/apps/api/`
- **Auth**: JWT TTL hiện 30 phút (em đề xuất tăng 4h Wave 12)
- **Multi-tenant**: tenant_id từ JWT, RLS enable trên 9 table accounting

### Module Tài chính (W-S1 đến W-S7 + W-FIX)

```
apps/web/src/app/(dashboard)/admin/finance/
├── layout.tsx                    # Wrap <TCShell> (Foundation W-S1)
├── page.tsx                       # DashboardTC (4 KPI + chart)
├── cashbook/page.tsx              # Sổ quỹ chung (W-FIX-B + W-E v2 validation)
├── debts/
│   ├── page.tsx                   # Aging matrix 4 bucket
│   └── doi-chieu/page.tsx         # Biên bản đối chiếu
├── payment-requests/page.tsx     # DNTT workflow 3 cấp (TT 99/2025)
├── payments/page.tsx              # Thanh toán + Import sao kê (W-FIX-IMPORT)
├── einvoice/
│   ├── page.tsx                   # HĐĐT TT78/TT99 (C2-26-12 + 01GTKT0/001)
│   └── providers/page.tsx         # Cấu hình NCC HĐĐT
├── coa/page.tsx                   # Hệ thống TK tree
├── chung-tu/page.tsx              # Chứng từ kế toán
├── auto-je/page.tsx               # Bút toán tự động
├── cau-hinh/page.tsx              # Cấu hình kỳ kế toán
├── tax-rates/page.tsx             # 9 tax category
├── assets/page.tsx                # TSCĐ (Pattern B cũ — chưa migrate đầy đủ)
└── report-center/
    ├── page.tsx                   # Hub 37 BC + 5 tab
    ├── b01a/page.tsx              # Tình hình tài chính TT133
    ├── b02/page.tsx               # KQKD 15 dòng Mã 01-60
    ├── b03/page.tsx               # LCTT direct/indirect
    ├── s03a/page.tsx              # Sổ NK chung + 8 voucher types
    ├── so-cai/page.tsx            # Sổ Cái S03b running balance
    ├── so-quy/page.tsx            # Sổ quỹ TK 111
    └── custom/page.tsx            # Custom Report Builder drag-drop
```

### BE Module + Endpoints (W-E + W-FIX-D)

```
apps/api/src/modules/
├── finance-aggregates/            # 9 endpoint dashboard/aging/payments/einvoice/...
├── reports/                       # 37 reports list + generate + preview
├── journal-entries/               # 5 endpoint (Σ Nợ=Σ Có server validation)
├── coa/                           # 4 endpoint chart-of-accounts
├── custom-reports/                # 4 endpoint template + run + schedule
├── entity-scopes/                 # 1 endpoint orgs/tree
└── cashbook/                      # Existing module (extend tax-summary + reclassify)
```

### Migration 0206 (W-S5) — 9 table accounting

`entity_scopes` / `chart_of_accounts` / `journal_entries` / `journal_lines` / `journal_attachments` / `journal_approvals` / `report_snapshots` / `custom_report_templates` / `accounting_audit` (immutable log Điều 9 Luật KT 2015)

### Modals (8 file)

`ThemButToanModal` (8 voucher + Σ Nợ=Σ Có) / `TaoDeNghiTTModal` (5 loại + workflow 3 cấp) / `TCModal` (wrapper chung) / `MoSoTKModal` / `ThemTKModal` / `PhatHanhHDModal` / `TaoLenhChiModal` / `GuiDoiTacModal` / `DieuChinhModal` / `ImportSaoKeModal` (W-FIX-IMPORT)

---

## 4. ✅ 19 TRANG + 9 MODALS ĐÃ LÀM (Wave 9-10-11)

| # | Trang/Modal | Status | Notes |
|---|---|---|---|
| 1 | TCShell + design tokens | ✅ HOÀN THIỆN | Foundation Wave 9 W-S1 |
| 2 | Hub Trung tâm BC | ✅ Visual OK, mock đã xoá | 37 reports thumbnails |
| 3 | B01a Tình hình tài chính | ✅ EmptyState đúng | CHƯA wire useEffect apiFetch (ESCALATION C) |
| 4 | B02 KQKD | ✅ EmptyState đúng | CHƯA wire (ESCALATION C) |
| 5 | B03 LCTT | ✅ EmptyState đúng | CHƯA wire (ESCALATION C) |
| 6 | S03a Sổ NK chung | ✅ Wire apiFetch | Top TK stub fallback (BE missing) |
| 7 | Sổ Cái S03b | ✅ Wire apiFetch | Top TK + accounts stub (BE missing) |
| 8 | Sổ quỹ TK 111 | ✅ Wire apiFetch | OK |
| 9 | Custom Builder | ✅ Drag-drop + EmptyState | Mock đã xoá |
| 10 | DashboardTC | ✅ 4 KPI wire `/finance/dashboard-kpi` | OK sau W-FIX-API-PATH |
| 11 | Cashbook | ✅ HOÀN THIỆN 4/4 CRUD verify E2E | C1 test thật pass — CREATE/UPDATE/DELETE/Persistent DB |
| 12 | Debts (Aging matrix) | ✅ Tab Phải thu/Phải trả OK | EmptyState đúng |
| 13 | Đối chiếu công nợ | ✅ Biên bản 2 cột + ký số | Skeleton, BE wire Phase 2 |
| 14 | DNTT (Đề nghị TT) | ✅ Modal 5 loại + workflow 3 cấp | Date picker cần shadcn Calendar (Wave 12) |
| 15 | Payments | ✅ Wire onClick Import sao kê | Modal stub, BE wire Phase 2 |
| 16 | HĐĐT TT78/TT99 | ✅ Modal Phát hành đầy đủ | C2-26-12 + 01GTKT0/001 |
| 17 | COA tree 9 loại | ✅ Visual OK | OK |
| 18 | Cấu hình thuế (9 category) | ✅ Đúng memory rule | OK |
| 19 | Tax-summary | 🟡 Pattern B chưa migrate | Defer Wave 12 |
| 20 | Assets TSCĐ | 🟡 Pattern B chưa migrate đầy đủ | Defer Wave 12 |
| 21 | Chứng từ kế toán | ✅ Wire `/accounting/journal-entries` | OK sau W-FIX-API-PATH |
| 22 | Auto-JE rules engine | ✅ Skeleton | BE wire Phase 2 |
| 23 | Cấu hình kỳ kế toán | ✅ Skeleton | BE wire Phase 2 |
| 24 | 8 Modals chuyên dụng + TCModal | ✅ Render đúng | Modal có thể chưa submit thật (BE wire) |

---

## 5. 🚧 CÁC TRANG CHƯA LÀM (theo README v2 section 9 + ESCALATION)

### Phase E IMMEDIATE (sau Batch 2.3.1 LIVE)

1. **Wire useEffect+apiFetch cho B01a + B02 + B03** — gọi `/api/finance/reports/:code/generate` (em đã verify BE LIVE)
2. **4 BE endpoint thiếu** (W-FIX-API-PATH stub fallback):
   - `GET /api/general-ledger/accounts`
   - `GET /api/general-ledger/top-counterpart?tk=&period=`
   - `GET /api/accounting/journal-entries/top-accounts`
   - `GET /api/finance/payments`
3. **so-cai query params mismatch fix** — FE convert `period=05/2026` → `period_start + period_end`

### Phase 9.3 (Sprint 5 README v2 — chưa có mockup)

4. **Kho hàng** (Nhập/Xuất/Chuyển/Kiểm kê + Sổ S12 master)
5. **TSCĐ chi tiết** (DS + khấu hao + thanh lý — `/admin/assets` rewrite từ Pattern B sang Pattern A)
6. **Tiền lương** (chấm công + bảng lương + TNCN — chưa có jsx)
7. **Tờ khai thuế chi tiết** (01/GTGT + 03/TNDN + 05/KK-TNCN với XML export)
8. **33/37 báo cáo còn lại** (chỉ có thumbnail Hub — chưa có trang chi tiết)
9. **Mua hàng / Bán hàng workflow** (cross-module với C1 Commerce)
10. **Đóng/mở kỳ kế toán** (workflow kết thúc tháng/quý/năm)
11. **Phân quyền user kế toán** (RBAC `finance.*` perm gate)

### Phase Wave 12 (UX improvements)

12. **FIN-006 JWT UX** — axios interceptor refresh + localStorage draft + warning banner + TTL 4h
13. **shadcn Calendar install** + thay thế tất cả native date input
14. **Migrate Pattern B → A**: tax-summary + assets (đang Pattern B từ Wave 9 W-A refactor)

---

## 6. 🔢 5 BƯỚC CODE BẮT BUỘC (KHÔNG được phỏng đoán)

**TRƯỚC khi viết bất kỳ dòng code nào:**

1. **Đọc CLAUDE.md root** — 5 nguyên tắc + bounded context module
2. **Đọc rules liên quan** trong `.claude/rules/` + 14 memory rules ở mục 2 trên
3. **Đọc skill liên quan** trong `skills/<domain>/` (claude-api, brand-voice, design-handoff, ...)
4. **Grep code tương tự**:
   ```bash
   grep -r "<keyword>" apps/web/src/ apps/api/src/
   ```
5. **Đọc README module** + `package.json` xem dependencies thực sự có gì (KHÔNG dùng library chưa cài)

**TRƯỚC khi spawn worker:**

6. **Audit production qua Chrome MCP** xem entry đã có / chưa / partial — KHÔNG bịa
7. **Pre-compute data** + paste vào prompt worker — worker KHÔNG tự grep
8. **Constraint nhúng trong prompt**:
   - `cd claude/pos-system/`
   - `git add <file CỤ THỂ>`
   - `pnpm tsc --noEmit` PASS trước commit
   - KHÔNG `git push`
   - Token budget ≤30K/worker

**TRƯỚC khi báo "OK / HOÀN THIỆN":**

9. **Test 4/4 acceptance** (Load + CREATE + UPDATE + DELETE + reload Persistent DB) theo RULE-TEST v1.1
10. **Mở Chrome MCP test browser** từng nút thật — KHÔNG dừng ở tsc PASS
11. **Screenshot BEFORE + AFTER** mỗi action
12. **Báo qua FILE** TASK-LOG / ESCALATION / HANDOVER — KHÔNG chat

---

## 7. 🛠 SKILLS BẮT BUỘC HIỂU

### Token Economy (memory `feedback_worker_token_economy`)

- Prompt worker ≤500 dòng (lý tưởng ≤200)
- Token ≤30K/task
- Edit > Write (Edit chỉ gửi diff)
- Chunk 1 task = 1 worker, KHÔNG bundle
- SendMessage > spawn mới (continue context cũ tiết kiệm 30-50%)
- Tier model: Haiku copy/paste/format / Sonnet code feature / Opus kiến trúc

### Worker Dispatch

- Haiku 4.5 ~$1/M token — task đơn giản, validate, format
- Sonnet 4.6 ~$3/M token — code feature logic, mặc định
- Opus 4.7 — kiến trúc + QC, KHÔNG tự thực thi (memory `feedback_opus_max_role_architect_only`)

### Chrome MCP Audit

- `list_connected_browsers` → biết deviceId
- `switch_browser` broadcast → user click Connect
- `tabs_context_mcp` → list tabs
- `navigate` + `wait` + `screenshot` + `get_page_text` / `read_page` filter=interactive
- `find` natural language → ref_id → `left_click ref=ref_id`
- KHÔNG paste data thật (số tiền/MST/PII)

### E2E Test User Journey (RULE-TEST v1.1)

14 nguyên tắc:
1. KHÔNG kết luận OK chỉ load page
2. Test như user thật
3. Nhập DATA TEST `TEST-C4-YYYYMMDD-HHMM`
4. Verify 4 layer (FE Form/State/API/DB)
5. Test 6 edge case (rỗng/sai format/max/Unicode/số lớn/SQL injection)
6. Test Undo/Cancel/Back
7. Test Keyboard (Tab/Enter/Esc)
8. Test Responsive (375/768/1920)
9. Test Accessibility (aria/contrast/focus)
10. Bảng acceptance Action × Expected × Actual × Screenshot × Status
11. TEST CRUD THẬT (CREATE/UPDATE/DELETE + reload)
12. VERIFY PERSISTENT DB (hard reload + navigate đi-lại + logout/login)
13. EDGE CASE DATA (âm/0/cực lớn/Unicode/datetime/FK)
14. KHÔNG kết luận "OK" happy path — yêu cầu 4 PASS

---

## 8. 📊 COMMIT LOG WAVE 9-10-11 (đầy đủ)

### Wave 9 design V3 (LIVE Batch 2.2.1 13:42 ngày 20/5)
- `f151d9f` W-S1 TCShell + tokens
- `267fd4e` W-S5 Migration 0206 + entity-scopes
- `01f7010` W-S7 Sổ quỹ TK 111
- `0eae57e` W-E BE 4 module + 7 schema
- `cd4f225` W-A2 S03a + Modal + Custom
- `8abd7b9` W-C COA + Sổ Cái + HĐĐT
- `b36e0d9` W-A1 Hub + B01a/B02/B03
- `e041a3b` W-D 5 trang + 7 modals
- `eb94f9e` W-B Công nợ + DNTT

### Fix Duplicate Header (LIVE)
- `1979876` Ẩn Header sub-layout

### Wave 10 Fix Fake Data (LIVE Batch 2.2.1)
- `df0101e` W-FIX-B Hub+S03a+SoCai apiFetch
- `edb3626` W-FIX-D BE finance-aggregates 13 endpoint
- `b2959db` W-FIX-C Dashboard+Debts+DNTT+HĐĐT apiFetch
- `5b288c7` W-FIX-A B01/B02/B03 + Skeleton/EmptyState
- `4b82088` W-FIX-E payments+chung-tu+so-quy apiFetch

### Wave 11 Fix 7 BUG (CHỜ Batch 2.3.1 deploy)
- `bd6f36b` W-FIX-IMPORT-DATE — FIN-005 Import sao kê + FIN-007 date strict
- `22a7c1d` W-FIX-NESTED — FIN-002 xoá `<TCShell>` 4 page + FIN-004 xoá mock Custom
- `35ca3ea` W-FIX-API-PATH — FIN-001+003 fix double `/api/api/` + stub 3 missing BE

**Tổng**: **17 commit nested + 10+ commit main repo docs**

---

## 9. 💰 TOKEN TỔNG SESSION

| Wave | Token | Note |
|---|---|---|
| Wave 9 design V3 (9 worker) | ~608K | Vượt budget 3.8x do scope rộng |
| Wave 10 Fix Fake Data (5 worker) | ~313K | URGENT fix 22 hardcode |
| Wave 10 Test 13 trang | ~50K | Chrome MCP audit |
| Wave 10 E2E CRUD Cashbook | ~50K | Verify thật CREATE/UPDATE/DELETE |
| Wave 11 Phase A+B (3 worker) | ~129K | Fix 6 BUG |
| C4 orchestrate + reports | ~120K | TASK_LOG / ESCALATION / RULE / HANDOVER |
| **TỔNG SESSION** | **~1.27M** | Vượt luật ~10x budget 100K |

→ Session sau **CHIA NHỎ task** + dùng Haiku cho format/copy task.

---

## 10. 🎯 KẾT QUẢ E2E TEST (C1 Cashbook full CRUD)

| # | Action | Expected | Actual | Pass |
|---|---|---|---|---|
| 1 | Load page | KPI/Filter/Table + EmptyState đúng | 30 phiếu data thật từ DB | ✅ |
| 2 | CREATE 100k phiếu thu | Form đầy đủ + validation 9 category + double-confirm thuế | Submit thành công → row TEST-C4 hiện top | ✅ |
| 3 | Reload sau CREATE | Tổng thu +100k persistent | 29.936.099đ → 30.036.099đ ✅ | ✅ |
| 4 | UPDATE 100k → 150k | Click edit pencil → sửa số → save | Toast "✓ Cập nhật thành công" + row 150k | ✅ |
| 5 | DELETE phiếu TEST-C4 | Click trash → confirm "Xác nhận xoá" → click "Xoá" | Row vanish + tổng thu rollback | ✅ |
| 6 | Reload sau DELETE | 29.936.099đ persistent (KHÔNG còn 30.086.099đ) | Rollback đúng | ✅ |

→ **C1 Cashbook HOÀN THIỆN 6/6 acceptance** ✅ (theo Nguyên tắc 14 RULE-TEST v1.1)

---

## 11. 📁 FILES ESCALATION + DUYET CEO ERP ĐÃ DUYỆT

### CEO ERP DUYỆT
1. `c4-finance/DUYET-C4-PLAN-FIX-FAKE-DATA-3PHASE-20260519.md` (06:55 19/5)
2. `c4-finance/DUYET-C4-WIKI-V1-ORDER-PHASE1.1-20260515.md`
3. `c4-finance/DUYET-C4-3-DIEM-PRE-SPAWN-20260515.md`
4. `c4-finance/DUYET-C4-REWRITE-WIKI-V2-BAM-PRODUCTION-20260515.md`
5. `c4-finance/DUYET-C4-PHASE1.1-REVISED-FINAL-20260515.md`
6. `c4-finance/DUYET-C4-SUPP-MO-TRINH-DUYET-XEM-UI-20260515.md`
7. `c4-finance/DUYET-C4-URGENT-FIX-8-MAU-MISA-20260515.md`
8. `c4-finance/DUYET-C4-PLAN-FIX-WAVE-11-FIN-BUGS-20260520.md` (16:05 20/5)

### C4 ESCALATION + REPORTS
- `c4-finance/ESCALATION-C4-WAVE9-DEPLOY-REQUEST-V2-20260519.md`
- `c4-finance/PLAN-FIX-WAVE-11-FIN-BUGS-20260520.md`
- `c4-finance/RULE-TEST-FULL-USER-JOURNEY-20260520.md` v1.1
- `c4-finance/TEST-BATCH-2.2.1-FINANCE-13-TRANG-20260520.md`
- `c4-finance/TASK-LOG-20260520.md`
- `c4-finance/AUDIT-UI-8-ENTRY-LIVE-20260517.md`
- `c4-finance/REPORT-WS*-20260518.md` (5 worker Wave 9)
- `c4-finance/REPORT-WFIX-*-20260519.md` (4 worker Wave 10)
- `c4-finance/REPORT-W-FIX-*-WAVE11-20260521.md` (3 worker Wave 11)
- `handovers/HANDOVER-C4-WAVE-11-PHASE-A-B-DONE-20260521.md`
- `handovers/HANDOVER-C4-FINAL-WAVE10-11-BAN-GIAO-CONG-VIEC-DANG-DO-20260521.md` (file này)

---

## 12. 🚀 NEXT SESSION KICKOFF — 5 BƯỚC

Khi C4 session mới mở:

1. **Đọc HANDOVER này từ đầu** (mục 1-11)
2. **Đọc 23 luật mục 2** (CLAUDE.md root + 14 memory rules + RULE-TEST + LUAT-CODE-VA-DEPLOY)
3. **Verify production state**:
   - `git log --oneline -20` nested `claude/pos-system`
   - Batch 2.3.1 đã LIVE chưa? (3 commit Wave 11: `bd6f36b` + `22a7c1d` + `35ca3ea`)
   - Chrome MCP audit nhanh `/admin/finance/` 13 entry
4. **Spawn Phase D re-test** (sau Batch 2.3.1 LIVE):
   - Click test 4/4 acceptance mỗi trang theo Nguyên tắc 14
   - E2E CRUD thật trên DNTT + Sổ Cái + COA
5. **Phase E**: Wire useEffect b01a/b02/b03 + BE 4 endpoint thiếu

---

## 13. 🎓 BÀI HỌC TỔNG (PHẢI THUỘC)

1. **KHÔNG ĐOÁN** — Verify production trước claim (curl/Chrome MCP/grep)
2. **KHÔNG copy SAMPLE DATA** từ design jsx khi clone TSX
3. **Page.tsx KHÔNG wrap Shell** — layout.tsx đã wrap
4. **apiFetch KHÔNG double prefix** `/api/api/`
5. **Date input native HTML5 KHÔNG accept keyboard** — dùng shadcn Calendar
6. **TEST CRUD THẬT 4/4** — KHÔNG kết luận OK happy path
7. **Báo qua FILE** TASK-LOG/ESCALATION/HANDOVER — KHÔNG chat
8. **git add SPECIFIC** — KHÔNG `git add .`
9. **Worker token ≤30K** + prompt ≤500 dòng + Edit>Write
10. **Mở Chrome MCP test** sau MỖI deploy

---

— C4 Finance, 09:45 — 21/5/2026

**End of HANDOVER. Session sau bắt đầu từ mục 12.**
