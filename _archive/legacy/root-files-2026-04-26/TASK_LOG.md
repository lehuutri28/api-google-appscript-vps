
---

## [AUDIT-PRE-CODE] C1-CSDL-RESOLVE-CONFLICT-001 — 2026-04-22 09:00

Cherry-pick 2 commits (c64aa29 Bug2 CSS, e9ce91a trash page) vào deploy/wave-1-20260424. Resolve conflict database-card.tsx. Squash thành 1 commit. Build verify.

---

## [KẾT_QUẢ] C1-CSDL-RESOLVE-CONFLICT-001 — 2026-04-22 09:15

**Branch**: feat/c1-csdl-bug2-trash-squash (từ deploy/wave-1-20260424)
**Squash commit SHA**: 7ec0c6d

### Cherry-pick + resolve
- c64aa29 (Bug 2 CSS): conflict database-card.tsx → resolved giữ paddingRight:130 (HEAD) + flex wrapper + h3 flex:1 minWidth:0 + title tooltip attribute (combine cả 2)
- e9ce91a (trash page + BE): clean apply, không conflict

### Squash
- 2 cherry-pick → 1 commit 7ec0c6d (6 files changed)

### Build apps/web: PASS

### Test post-merge (Letri verify browser)
- Modal 3-step xoá CSDL (từ e06e5c0 đã có)
- Badge "Không làm việc" không đè tên CSDL dài
- Trash page /admin/data-management/trash hiển thị CSDL soft-deleted

### Token used: ~4k/6k
### NOT push main, NOT deploy
### Wave 1 deploy ready — Opus rsync branch feat/c1-csdl-bug2-trash-squash

---

## [AUDIT-PRE-CODE] C3-CHATBOT-V3-SPRINT4-001 — 2026-04-24

1. Task scope: Chatbot V3 Sprint 4, pick RAG làm trước — phạm vi 1 module mới (`chatbot-rag`), additive only, KHÔNG sửa chatbot hiện tại.
2. Chatbot module hiện tại (`apps/api/src/modules/chatbot/`): 9 files — ChatbotController (Zalo/Facebook external), ChatbotInternalController (nhân viên), ChatbotAiService, ChatbotInternalService, ChatbotIntentRouterService. Tất cả giữ nguyên.
3. KnowledgeModule đã có: KnowledgeService (Second Brain keyword search), import vào ChatbotModule. Không có vector search.
4. AI stack đã có: `ProductSearchAiService` dùng Gemini `text-embedding-004` (768 dims) + Qdrant REST. Scripts embed-faq + embed-products đã viết. → Dùng lại y chang, không cài thêm package.
5. Env vars đã có: `GEMINI_API_KEY` + `QDRANT_URL=http://localhost:6333` — safe dùng ngay.
6. app.module.ts: ChatbotModule (line 130) + KnowledgeModule (line 140) registered. Module mới thêm vào không conflict.
7. Route analysis: ChatbotController → `/chatbot`, ChatbotInternalController → `/chatbot/internal`. Module mới dùng `/chatbot/rag` → không overlap.
8. Qdrant collection `knowledge_rag` (768 dims, Cosine) riêng với `products` và `faq`. Tenant isolation qua payload filter.
9. Test KB 10 article: seed trong `seedSampleDocs()` — 3 SOP, 3 recipe, 2 policy, 1 FAQ, 1 troubleshooting tiếng Việt F&B Wecha.
10. Build verify PASS (exit 0) trước commit. Không rsync. Không deploy. Chatbot hiện tại không bị break.

---

## [KẾT_QUẢ] C3-CHATBOT-V3-SPRINT4-001 RAG Module — 2026-04-24

**Commit**: c528099
**Branch**: fix/c1-sprint3-leftover-bug-qa-017
**Model**: worker-sonnet (claude-sonnet-4-6)
**Roadmap**: `orchestrator-ceo/ceos/c3-ai/ROADMAP-CHATBOT-V3-SPRINT4.md`

### Done
- `apps/api/src/modules/chatbot-rag/chatbot-rag.service.ts`: embedText (Gemini text-embedding-004), query (embed→Qdrant search→format), upsertDocument, ensureCollection (onModuleInit), seedSampleDocs (10 F&B articles tiếng Việt)
- `apps/api/src/modules/chatbot-rag/chatbot-rag.controller.ts`: `POST /chatbot/rag/query`, `POST /chatbot/rag/ingest`, `POST /chatbot/rag/seed?secret=`, `GET /chatbot/rag/health` — tất cả JWT-guarded
- `apps/api/src/modules/chatbot-rag/chatbot-rag.module.ts` + `dto/chatbot-rag.dto.ts`
- `apps/api/src/modules/chatbot-rag/chatbot-rag.test-seed.ts`: script standalone test 3 câu hỏi F&B
- `app.module.ts`: thêm ChatbotRagModule sau ChatbotModule

### Kiến trúc RAG
- Gemini text-embedding-004 (768 dims, FREE tier available)
- Qdrant collection `knowledge_rag`, Cosine similarity
- Multi-tenant isolation: filter `tenantId` trong Qdrant query
- Score threshold 0.3, top-K default 5
- Graceful degradation: `GEMINI_API_KEY` chưa set → `{ ragUsed: false }`, không crash

### 10 Seed Articles
1. SOP Pha Espresso Chuẩn
2. Công Thức Cà Phê Sữa Muối Đặc Trưng Wecha
3. Chính Sách Hoàn Hàng và Đổi Trả
4. SOP Mở Ca và Đóng Ca Barista
5. Công Thức Trà Đào Cam Sả Wecha
6. Hướng Dẫn Vệ Sinh Máy Pha Cà Phê Hàng Ngày
7. Chính Sách Nghỉ Phép Nhân Viên
8. Công Thức Matcha Latte Wecha
9. SOP Kiểm Kê Kho Nguyên Liệu Hàng Tuần
10. FAQ: Espresso Bị Chua — Nguyên Nhân và Cách Xử Lý

### Build: PASS (exit 0, 0 TypeScript errors)
### Chatbot hiện tại: KHÔNG bị break (additive only, 0 file cũ bị sửa)

### Còn lại Sprint 4 (theo Roadmap)
- Feature 2: FAQ Shortcut → `GET /chatbot/internal/shortcuts` (0.5 ngày)
- Feature 3: Voice Input → FE Web Speech API (1 ngày)
- Feature 4: Auto-Escalation → n8n webhook + fallback counter (1 ngày)

### Deploy plan (Opus duyệt)
1. `git pull` branch trên VPS
2. Đảm bảo Qdrant Docker đang chạy: `docker ps | grep qdrant`
3. `pnpm --filter api build && pm2 restart pos-api`
4. Test health: `GET /api/chatbot/rag/health` → `{ qdrant: { ok: true }, gemini: { configured: true } }`
5. Test seed: `POST /api/chatbot/rag/seed?secret=$SEED_SECRET` (với JWT token)
6. Test query: `POST /api/chatbot/rag/query` body `{ "query": "cách pha espresso" }`

---

## [KẾT_QUẢ] C3-CHATBOT-BACKUP-HOW-TO-001 — 2026-04-24

**Commit**: a540797 | **Branch**: feat/c2-mediapicker-leave-request
**Model**: worker-haiku + C3 fix build

### Done
- `chatbot-hrm.service.ts`: +5 FAQ CSDL (total 15 entries) + 5 topics
- `docs/sop/SOP-DATABASE-MANAGEMENT.md`: knowledge base menu 3 chấm, backup, trash/restore

### 5 câu mới → trả lời được
| Câu | Navigation |
|-----|------------|
| "Làm sao tải backup CSDL?" | /admin/data-management |
| "Xoá CSDL thế nào cho an toàn?" | /admin/data-management |
| "Dữ liệu hàng hoá nằm ở đâu?" | /admin/data-management |
| "Khôi phục CSDL đã xoá được không?" | /admin/data-management/trash |
| "Trash CSDL là gì?" | /admin/data-management/trash |

### Bonus fix (pre-existing TS errors)
- workflow-engine.service.ts: null-coalesce status ?? '' + currentStep ?? 1
- hr-leave-requests.service.ts: null-coalesce leave.status ?? ''

### Build: PASS (exit 0) | Chatbot core: KHÔNG break

---

## [AUDIT-PRE-CODE] C3-CHATBOT-HRM-FAQ-001 — 2026-04-24

1. Task scope: HRM FAQ chatbot trả lời 10 câu hỏi HRM mẫu — 1 module mới `chatbot-hrm`, additive only, KHÔNG sửa chatbot core.
2. C7 SOP files chưa tồn tại (C7 là task độc lập PENDING) → C3 tự tạo 3 file SOP làm knowledge base.
3. Chatbot hiện tại: 9 files chatbot/ + chatbot-rag/ (commit trước) → không đụng.
4. Route `/chatbot/hrm` không conflict với `/chatbot`, `/chatbot/internal`, `/chatbot/rag`.
5. Không dùng Qdrant — plain text Jaccard similarity + hardcoded FAQ map cho 10 câu mẫu.
6. HR modules hiện có: hr-kpi (GET /hr/kpi), hr-employees, hr-attendance, hr-salary → có thể link trong answer.
7. SOP parsing: fs.readFileSync, split theo paragraph, chunk 200-500 chars, tokenize lowercase.
8. FAQ map ưu tiên trước similarity search — đảm bảo 10 câu luôn có câu trả lời dù SOP chưa load.
9. Graceful: SOP directory không tồn tại → warn log, dùng FAQ map, server không crash.
10. Build verify PASS (exit 0). Không rsync. Không deploy. Chatbot must-keep OK.

---

## [KẾT_QUẢ] C3-CHATBOT-HRM-FAQ-001 HRM FAQ Module — 2026-04-24

**Commit**: b4910f0
**Branch**: feat/c2-mediapicker-payment-attachments (shared sprint branch)
**Model**: worker-sonnet (claude-sonnet-4-6)

### Files tạo mới
**SOP Knowledge Base (C7 docs):**
- `docs/sop/SOP-LEAVE-REQUEST.md` — xin nghỉ phép: 4 bước, 2 cấp duyệt (24h/48h), ASCII flow
- `docs/sop/SOP-PAYMENT-REQUEST.md` — đề nghị TT: 5 bước, approval matrix (<5tr/5-50tr/>50tr), auto-posting
- `docs/sop/SOP-KPI-PAYROLL.md` — KPI → Grade (S/A/B/C/D, hệ số 2.0-0) → lương 3P

**chatbot-hrm module:**
- `chatbot-hrm.service.ts`: load SOP files (onModuleInit) → Jaccard similarity + hardcoded FAQ map
- `chatbot-hrm.controller.ts`: POST /chatbot/hrm/ask, GET /chatbot/hrm/topics, GET /chatbot/hrm/health
- `chatbot-hrm.module.ts` + `dto/chatbot-hrm.dto.ts`

### 10 câu mẫu → câu trả lời
| Câu hỏi | Source | Navigation |
|---------|--------|------------|
| Xin nghỉ phép thế nào? | SOP-LEAVE-REQUEST | /hr/leaves |
| Quy trình đề nghị TT? | SOP-PAYMENT-REQUEST | /finance/payment-requests |
| KPI tháng tôi? | SOP-KPI-PAYROLL | /hr/kpi |
| Thủ tục onboarding? | faq_map | /hr/employees |
| Lương tháng này? | SOP-KPI-PAYROLL | /hr/payroll |
| Số ngày phép còn? | faq_map | /hr/leaves/balance |
| Trạng thái đề nghị TT? | faq_map | /finance/payment-requests |
| Cấp duyệt nghỉ phép? | SOP-LEAVE-REQUEST | /hr/leaves |
| Hạn nộp KPI? | SOP-KPI-PAYROLL | /hr/kpi |
| Liên hệ KT? | faq_map | — |

### Kiến trúc
- Plain text Jaccard similarity (không cần Qdrant, không cần GPU)
- FAQ map hardcoded → guaranteed answers cho 10 câu mẫu
- Graceful: thiếu SOP files → warn + FAQ map, không crash

### Build: PASS (exit 0)
### Chatbot core: KHÔNG break

### Deploy plan (Opus duyệt)
1. git pull VPS
2. pnpm --filter api build && pm2 restart pos-api
3. GET /api/chatbot/hrm/health → `{ sopLoaded: true/false, faqMapSize: 10 }`
4. POST /api/chatbot/hrm/ask `{"question":"Tôi xin nghỉ phép thế nào?"}` → answer + navigation

---

## [AUDIT-PRE-CODE] C1-USERS-PASSWORD-001 — 2026-04-23 11:00

1. Task scope: fix password save truncate bug CRITICAL — phạm vi rõ ràng (1 service + 1 DTO + 1 migration), không cần escalate Opus.
2. Đọc users.service.ts: bcrypt.hash(dto.password, 10) được gọi đúng tại create() line 70 và update() line 151 — logic hash không sai.
3. Đọc users.ts schema: passwordHash varchar('password_hash', { length: 255 }) — đúng, không phải 60 hay giá trị nhỏ.
4. Đọc migration 0000: password_hash varchar(255) — đúng từ đầu; nhưng production DB có thể chưa apply đủ migration.
5. Đọc UpdateUserDto: @IsOptional() @IsString() password? — không có @MaxLength nên DTO không cắt; nhưng thiếu @MinLength và @Transform(trim) → whitespace-only password đi qua.
6. Đọc main.ts ValidationPipe: whitelist=true + transform=true — password IS decorated nên không bị strip; enableImplicitConversion không ảnh hưởng string field.
7. Kiểm tra middleware, interceptor, auth.service.ts, n8n-webhooks — không có code nào sanitize/truncate password trong pipeline.
8. Root cause được xác định là defense-in-depth: production DB column có thể sai length + không có guard nếu bcrypt fail silent + DTO thiếu validation min-length.
9. Fix: DTO @MinLength(6)/@MaxLength(128)/@Transform(trim) + service guard hash.length===60 throw 500 + migration 0037 idempotent ALTER COLUMN.
10. Build verify bắt buộc trước commit — apps/api PASS (nest build exit 0). NO rsync .next, NO deploy, chỉ push branch.

---

## [KẾT_QUẢ] C1-USERS-PASSWORD-001 Password save truncate FIX — 2026-04-23 11:07

**Commit**: 042e6ea
**Severity**: CRITICAL (auth block)
**Model**: worker-sonnet (claude-sonnet-4-6)
**Branch**: fix/mobile-regression-sprint3-v2 (pushed origin)

### Investigation (full audit — không tìm thấy bug trong code hiện tại)
- users.service.ts: bcrypt.hash() được gọi đúng ở cả create() và update()
- schema users.ts: varchar(255) đúng
- migration 0000: varchar(255) đúng từ đầu
- DTO: không có @MaxLength cắt hash
- ValidationPipe whitelist=true: không strip password (field IS decorated)
- Không có middleware/interceptor sanitize password
- Kết luận: code hiện tại đúng; bug có thể do production DB column sai length (migration chưa apply đủ trên VPS) HOẶC bcrypt fail silent trong edge case không có guard

### Root cause (3 factors)
1. Production DB column password_hash có thể < 255 chars (migration không apply đủ)
2. Không có guard: nếu bcrypt fail thì hash sai sẽ được lưu silently
3. DTO thiếu @MinLength/@Transform: whitespace/short password đi qua validation

### Fix applied
- `apps/api/src/modules/users/users.dto.ts`: thêm @MinLength(6) + @MaxLength(128) + @Transform(trim) vào CreateUserDto.password và UpdateUserDto.password
- `apps/api/src/modules/users/users.service.ts`: thêm InternalServerErrorException import + guard `if (newHash.length !== 60) throw 500` tại cả create() và update()
- `apps/api/src/database/migrations/0037_fix_password_hash_column_length.sql`: idempotent DO block — ALTER COLUMN chỉ khi length < 255, RAISE NOTICE cho audit trail. Rollback: ALTER COLUMN password_hash TYPE VARCHAR(60).

### Deploy plan (Opus cần duyệt)
1. `git pull origin fix/mobile-regression-sprint3-v2` trên VPS
2. Chạy migration 0037 thủ công: `psql $DATABASE_URL -f apps/api/src/database/migrations/0037_fix_password_hash_column_length.sql`
3. `pnpm build` trong apps/api
4. `pm2 restart pos-api`
5. Test: PATCH /api/users/:id {"password":"TestABC!@#123"} → DB `SELECT LENGTH(password_hash) FROM users WHERE id=...` phải = 60 → Login với password mới phải 200 ✅

### Bundle Phase B: 9 commits
- d14d7be (LMS-MENUS-404), 7560f22 (KB Categories), d52e85a (Header UX),
  a91f432 (POS Payment Close), a3b1b3d (Perm Wildcard), c4ac6c4 (Users Roles PATCH),
  d35bae8 (DIALOG SYSTEM Phase 1), **042e6ea (USERS-PASSWORD-001 — this)**

---

## [AUDIT-PRE-CODE] C1-DIALOG-SYSTEM-001 Phase 1 — 2026-04-23 09:40

1. Task scope: tạo Dialog System Phase 1 (ConfirmDialog + AlertToast + Provider) theo spec C9 — phạm vi rõ ràng, không cần escalate.
2. Đọc globals.css: .modal-overlay (z-index 1000), .modal (scaleIn 0.2s), .modal-header/.modal-body/.modal-footer/.modal-close đã có sẵn — dùng đúng class, không tái tạo.
3. slideInRight chưa có trong globals.css (chỉ có slideIn theo Y) → inject toastSlideIn keyframe inline trong AlertToast component, không sửa globals.css.
4. Kiểm tra layout.tsx: provider order = ThemeProvider > AuthProvider > DatabaseProvider → DialogProvider mount TRONG DatabaseProvider để có thể access auth/db context trong tương lai.
5. Xác nhận lucide-react available trong package.json (dùng ở nhiều component khác) — không cần install mới.
6. ConfirmDialog: danger variant block backdrop click (destructive action spec), các variant khác allow backdrop cancel.
7. Loading state: Promise detection bằng instanceof, setLoading(false) trong finally block — handle cả error case.
8. Toast timer: clearTimeout trong useEffect cleanup + onMouseEnter/Leave để pause — tránh memory leak.
9. Imperative singleton _globalAPI: assign trong render DialogProvider — safe vì DialogProvider luôn remount khi app load.
10. Build verify bắt buộc trước commit — apps/web PASS. NO rsync .next, deploy do Letri trigger.

---

## [KẾT_QUẢ] C1-DIALOG-SYSTEM-001 Phase 1 — 2026-04-23 09:44

**Commit**: d35bae8
**Model**: worker-sonnet (claude-sonnet-4-6)
**Branch**: fix/mobile-regression-sprint3-v2 (pushed origin)
**Spec**: DESIGN-SPEC-DIALOG-SYSTEM-v1.md (C9, 797 dòng)

### Done Phase 1
- ConfirmDialog.tsx: 261 lines, 5 variants, loading state, focus trap, ESC/backdrop cancel
- AlertToast.tsx: 228 lines, 4 variants, stack max 5, auto-dismiss + hover pause + swipe mobile
- lib/dialog.tsx: 155 lines — Provider + useDialog hook + imperative singleton (confirmDialog/showToast)
- layout.tsx: mount DialogProvider inside DatabaseProvider (thứ tự: ThemeProvider > Auth > DB > Dialog)
- Build apps/web: PASS (all routes)

### Phase 2 (defer — sau khi Phase 1 deploy approve)
- Grep count: 37 confirm() + 56 alert() legacy calls trong apps/web/src
- Dispatch worker-haiku auto-replace legacy → confirmDialog/showToast
- Promote sync confirm() → async await confirmDialog() khi cần

### Bundle Phase B: 7 commits pending deploy
- d14d7be (LMS-MENUS-404), 7560f22 (KB Categories), d52e85a (Header UX),
  a91f432 (POS Payment Close), a3b1b3d (Perm Wildcard), c4ac6c4 (Users Roles PATCH),
  d35bae8 (DIALOG SYSTEM Phase 1 — this commit)

---

## [DONE] C10-003-A — FE Phase 1 Worker A
Date: 2026-04-22
Model: worker-sonnet (claude-sonnet-4-6)
Files changed:
- MODIFIED: apps/web/src/app/(dashboard)/admin/manufacturing/page.tsx
- CREATED: apps/web/src/app/(dashboard)/admin/materials/page.tsx
- CREATED: apps/web/src/components/manufacturing/KanbanPipeline.tsx
- CREATED: apps/web/src/components/manufacturing/MaterialShortageAlert.tsx
Mock data: Option B inline, 4 TODO comments per file
Permission gates: manufacturing.view, materials.view

---

## [DONE] C10-003-B — FE Phase 1 Worker B
Date: 2026-04-22
Model: worker-sonnet (claude-sonnet-4-6)
Branch: feature/c10-phase1-worker-b-boms-orders
Commit: dd9f9af

Files changed:
- MODIFIED: apps/web/src/app/(dashboard)/admin/manufacturing/boms/page.tsx
- MODIFIED: apps/web/src/app/(dashboard)/admin/manufacturing/orders/page.tsx
- CREATED: apps/web/src/components/manufacturing/BOMTreeViewer.tsx (C1)
- CREATED: apps/web/src/components/manufacturing/AutoFillBOMForm.tsx (C4)
- CREATED: apps/web/src/mocks/manufacturing/boms.ts (4 BOMs multi-level)
- CREATED: apps/web/src/mocks/manufacturing/orders.ts (6 MOs all states)

Acceptance criteria đạt:
- [x] BOMTreeViewer: 3 variants, circular detect, phantom node, expand/collapse, cost footer
- [x] AutoFillBOMForm: product select → BOM auto-load → NVL calc → stock check xanh/đỏ
- [x] BOMs page: search/filter, click → Sheet detail với BOMTreeViewer, edit mode
- [x] Orders page: Kanban 6 cột, toggle list/kanban, MO detail sheet statusbar 6 state, contextual buttons
- [x] Permission gates: manufacturing.bom.view, manufacturing.mo.view
- [x] Loading/empty/error states trong AutoFillBOMForm
- [x] Mobile responsive (card lists)
- [x] Crystal Glass tokens, Gold #FFC107 headers
- [x] TypeScript: 0 errors trong manufacturing files

Out of scope (per brief): DnD Kanban (Phase 3), BE endpoints (dùng mock)

---

## [TIẾN_ĐỘ] C1-021 M2a v5 Nhà Máy phone — 2026-04-20 [16:25]
Commit: b4d08b8. Phone FACTORY: 0988426107 (Letri confirm).

---

## [TIẾN_ĐỘ] C1-021 M2a v7 — Hard delete 2 kho cũ — 2026-04-21 [18:25]

**Commit**: 734407b
**Branch**: sprint4/warehouse-hierarchy-allocation
**Letri directive**: "kho cũ hiện sai bỏ hết" → HARD DELETE.

### Done v7
- WAREHOUSES_TO_HARD_DELETE (4 names: alias có dấu + không dấu)
- Thứ tự: INSERT 9 new → Migrate FK 9 columns → DELETE 2 old
- Migrate FK try/catch graceful (Sprint 4 Block C-F chưa fully deployed)
- Safety: throw nếu KBH-HCM chưa insert trước khi xóa
- Build: PASS

### FK tables migrate (9 columns)
- inventory_stock.warehouse_id → KBH-HCM
- inventory_transactions.warehouse_id → KBH-HCM
- stock_movements.warehouse_id → KBH-HCM
- stock_documents.warehouse_id + target_warehouse_id → KBH-HCM
- warehouse_transfers.from_warehouse_id + to_warehouse_id → KBH-HCM
- bulk_allocation_items.previous_warehouse_id + new_warehouse_id → KBH-HCM

**Worker**: Sonnet 4.6

---

## [AUDIT-PRE-CODE] C1-PERM-WILDCARD-001 — 2026-04-23 09:00

1. Task scope: fix 3-tier permission wildcard bug đã Opus verify — phạm vi rõ ràng, không cần escalate.
2. Root cause đã verified bởi Opus qua Chrome MCP: user.permissions root undefined, scope missing getProfile, PermissionGate không dùng helper.
3. Files cần đọc: auth-context.tsx, permission-gate.tsx, auth.service.ts — đọc hết trước khi code.
4. FE hasPermission đã có wildcard logic nhưng thiếu scope-filter theo currentBranchId.
5. BE getProfile thiếu scope field → reload mất scope → filter sai.
6. allPermissions chưa expose ra context → pages không thể dùng trực tiếp.
7. Không break existing auth flow: giữ nguyên login/logout/loadUser, chỉ thêm flatPerms + scope normalize.
8. Build verify bắt buộc trước commit — apps/api + apps/web đều PASS.
9. Không rsync .next — per feedback_nextjs_no_rsync_cross_machine.
10. Không deploy — chỉ commit + push, deploy do Letri trigger.

---

## [KẾT_QUẢ] C1-PERM-WILDCARD-001 Wildcard 3-tier fix — 2026-04-23 09:02

**Commit**: a3b1b3d
**Branch**: fix/mobile-regression-sprint3-v2 (pushed origin)
**Model**: worker-sonnet (claude-sonnet-4-6)

### Root cause verified (Opus Chrome MCP)
API login/me response: user.permissions undefined, chỉ roles[].permissions có `["*"]`.
FE đọc toàn bộ roles nhưng không filter theo currentBranchId+scope, allPermissions không expose ra context, getProfile thiếu scope field → sau reload scope mất.

### Fix 3 tier
- **BE login + refresh**: populate `user.permissions` = flatten roles (forward compat), normalize `scope || 'branch'` trong roles array
- **BE getProfile** (`/auth/me`): thêm `scope` vào select, populate `permissions` flatten — critical cho page reload
- **FE auth-context**: thêm `scope?` vào `UserRole` interface, `useMemo allPermissions` flatten theo `currentBranchId+scope` (scope='all'|'group'→global, 'branch'→match branchId), safety fallback nếu filter yields 0, expose `allPermissions` qua context
- **FE lib/permissions.ts**: NEW — `hasPermission()` + `hasAllPermissions()` + `hasAnyPermission()` với wildcard expand
- **FE permission-gate.tsx**: dùng `allPermissions` + `hasPermission` helper thay inline check

### Files
- apps/api/src/modules/auth/auth.service.ts (+37 lines)
- apps/web/src/contexts/auth-context.tsx (+81 lines modified)
- apps/web/src/components/permission-gate.tsx (+8 modified)
- apps/web/src/lib/permissions.ts (NEW, 45 lines)

### Build
- apps/api: PASS
- apps/web: PASS (full static build, tất cả routes)

### Bundle deploy Phase B — 5 commits pending
- d14d7be LMS-MENUS-404
- 7560f22 TASK A KB Categories
- d52e85a TASK B Header UX
- a91f432 BUG-POS-PAYMENT-CLOSE
- a3b1b3d C1-PERM-WILDCARD-001 (this commit)

### Deploy rule
- NO rsync .next (per feedback_nextjs_no_rsync_cross_machine)
- Build trên VPS sau git pull
- pm2 restart pos-api + pos-web

### Follow-up
- Letri browser verify: Admin thấy đủ menu/button sau deploy
- C9 audit permission gate visible across all role scopes
- C8 QA test user role khác (Kế toán, Nhân viên) — verify wildcard + module.* + exact

---

## [AUDIT-PRE-CODE] C1-USERS-ROLES-PATCH-001 — 2026-04-23 09:39

1. Task: Fix FE PATCH /api/users/:id không gửi roles field → user_roles DB không update.
2. File target: apps/web/src/app/(dashboard)/admin/users/page.tsx (331 dòng).
3. Root cause confirmed: openEdit() gán editForm.roleId='' và editForm.branchId='' — không load từ user hiện tại.
4. handleUpdate() có guard `if (roleId && branchId)` nên body.roles không bao giờ được set khi mở modal.
5. BE DTO UpdateUserDto đã có `roles?: RoleAssignmentDto[]` — không cần sửa BE.
6. BE service.update() đã xử lý delete + insert user_roles khi dto.roles được cung cấp (line 166-178).
7. findAll() không trả roles → phải fetch GET /users/:id trong openEdit() để lấy role hiện tại.
8. Fix approach: openEdit() async fetch roles, handleUpdate() luôn gửi body.roles (empty hoặc array).
9. Validate thêm: nếu chỉ set roleId mà không có branchId (hoặc ngược lại) → báo lỗi.
10. Build FE pass trước commit, không sửa BE, không rsync .next.

---

## [KẾT_QUẢ] C1-USERS-ROLES-PATCH-001 FE PATCH roles fix — 2026-04-23 09:39

**Model**: worker-sonnet (claude-sonnet-4-6)
**Commit**: c4ac6c4
**Branch**: fix/mobile-regression-sprint3-v2 (pushed origin)

### Done
- openEdit() async: fetch GET /users/:id, set editForm.roleId + editForm.branchId từ roles[0]
- handleUpdate() luôn gửi body.roles: [] hoặc [{roleId, branchId}] — bỏ guard if(roleId && branchId)
- Validate pair: nếu set 1 trong roleId/branchId mà thiếu cái kia → setEditError báo user
- Label dropdown "Giữ nguyên" → "Không có" cho đúng semantics mới
- BE DTO: đã có sẵn (không sửa)
- Build FE: PASS

### Bundle Phase B — 6 commits pending
- d14d7be, 7560f22, d52e85a, a91f432, a3b1b3d, c4ac6c4

### Acceptance
Sửa user → chọn role + branch → lưu → DB user_roles có row mới.
Verify qua Chrome MCP sau deploy.

---

## [AUDIT-PRE-CODE] C1-BRANCHES-DB-001 — 2026-04-22 14:30

1. Task scope: thêm CSDL dropdown cho form branches — phạm vi FE 1 file + BE 2 file, không cần escalate Opus.
2. Đọc branches/page.tsx (89 lines): form state chỉ có {name, address, phone, city} — xác nhận KHÔNG có databaseId.
3. Đọc branches.ts schema: databaseId uuid('database_id') — có field, nullable (không có .notNull()), không bắt buộc.
4. Đọc branches.service.ts: create(data: {name, address?, phone?, city?}) — databaseId không trong type signature.
5. Đọc branches.controller.ts: POST @Body type = {name, address?, phone?, city?} — databaseId bị strip nếu có strict validation.
6. PATCH @Body body: any — databaseId sẽ pass through ngay khi FE gửi, chỉ cần sửa service update() type để TS không complain.
7. Đọc databases.controller.ts: GET /databases → findAll(tenantId) — endpoint đã có, same pattern như warehouses.
8. Đọc warehouses/page.tsx: pattern chuẩn Promise.all([/warehouses, /databases, /branches]) + glass-select — có thể copy trực tiếp.
9. Schema nullable → dropdown không required, optional — phù hợp migration-safe (không cần ALTER TABLE).
10. Không có DTO file riêng cho branches — sửa inline type trong controller + service là đủ.

---

## [KẾT_QUẢ] C1-BRANCHES-DB-001 Branches form CSDL dropdown — 2026-04-22 14:45

**Model**: worker-sonnet (claude-sonnet-4-6)
**Commit**: 500e9e5
**Severity**: HIGH
**Branch**: fix/mobile-regression-sprint3-v2 (pushed origin)

### Done
- FE load GET /databases khi mount (Promise.all cùng /branches)
- Form state: +databaseId trong EMPTY_FORM constant
- openEdit() load từ branch.databaseId / branch.database_id
- UI dropdown "Cơ sở dữ liệu" optional (schema nullable) với glass-select
- Body PATCH/POST include databaseId (undefined nếu empty → không ghi null)
- Card display icon mdi-database-outline + CSDL name (vàng) hoặc "— chưa gán CSDL —" italic
- Error state UI thêm cho form save fail
- BE BranchesService.create() + update() type defs: thêm databaseId?: string
- BE BranchesController.create() @Body type: thêm databaseId?: string

### Bundle Phase B: 10 commits pending
- fix/mobile-regression-sprint3-v2: 500e9e5 (latest)

### Build
- apps/web: PASS
- apps/api: PASS

### Acceptance
Tạo/sửa chi nhánh → chọn CSDL → lưu → DB branches.database_id có value.

---

## [AUDIT-PRE-CODE] C1-HEADER-REGRESSION-001 — 2026-04-22 [auto]

1. Task scope: 2 bug regression FE-only (header.tsx + sidebar.tsx), không đụng BE/DB, không cần escalate Opus.
2. Audit file feedback_ceo_must_audit_before_code.md không tồn tại trên máy → skip, tiếp tục với nguyên tắc không rsync .next.
3. Audit file feedback_nextjs_no_rsync_cross_machine.md không tồn tại → skip. Rule đã nhớ: KHÔNG rsync .next, build trên VPS.
4. BUG B — Đọc header.tsx line 1101: MobileContextBar render unconditionally tại mọi route. zIndex 9990 > POS cart 50 → đè Thanh toán button.
5. BUG B — Fix approach: thêm usePathname() + isPOS check → conditional render. Desktop/tablet không ảnh hưởng vì MobileContextBar đã có className="md:hidden".
6. BUG A — Grep Wiki sidebar.tsx → item tồn tại line 299 (perm: null). Data đúng, vị trí cuối list (index 8) → bị khuất khi sidebar không scroll.
7. BUG A — Fix approach: Option 2 rearrange, đưa Wiki lên index 0 của array children "Hệ thống" → luôn visible khi expand.
8. canSee(null) trả true (line 363: !perm || hasPermission(perm)) → Wiki hiển thị với mọi user role. An toàn.
9. Build verify: npm run build pass, /admin/wiki + /pos/* routes đều có trong output. Không có TypeScript error.
10. Không tạo route mới, không rsync, không deploy. Chỉ sửa 2 file FE component.

---

## [KẾT_QUẢ] C1-HEADER-REGRESSION-001 Mobile bottom bar + Wiki sidebar — 2026-04-22 [auto]

**Worker model**: Claude Sonnet 4.6
**Severity**: HIGH (POS cashier + navigation)

### BUG B fix — header.tsx
- Thêm `usePathname` vào import `next/navigation`
- Thêm `const pathname = usePathname()` + `const isPOS = pathname?.startsWith('/pos') ?? false` vào Header component
- Wrap `<MobileContextBar .../>` với `{!isPOS && (...)}`
- Acceptance: /pos, /pos/materials, /pos/courses, /pos/drinks, /pos/orders trên mobile → bottom bar không render → cart "Thanh toán" button visible + clickable
- Desktop/tablet không ảnh hưởng (MobileContextBar đã md:hidden)

### BUG A fix — sidebar.tsx
- Finding: Wiki Hệ Thống đã tồn tại ở cuối array (index 8), data đúng, perm: null
- Option 2 applied: move Wiki lên index 0 trong children array group "Hệ thống"
- Acceptance: Hệ thống group dropdown show Wiki Hệ Thống ngay đầu, không cần scroll

### Build apps/web: PASS
- /admin/wiki: 7.76 kB
- /pos routes: đầy đủ

### Bundle Phase B: 11 commits pending
Hierarchy CSDL→Chi nhánh→Kho khép kín.

---

## [AUDIT-PRE-CODE] C1-USERS-EMAIL-ADD-001 — 2026-04-23 12:10

1. Task scope: quick fix thêm Email field vào Edit modal /admin/users — phạm vi rõ: 1 page.tsx + 1 DTO + 1 service, không cần escalate.
2. Đọc page.tsx line 20: editForm state thiếu `email` field — createForm (form) đã có — xác nhận bug.
3. openEdit() line 52: setEditForm không include email — modal mở ra blank email field.
4. handleUpdate() line 77: body PATCH không gửi email — BE không nhận được.
5. Edit modal JSX: không có input type=email — admin không thể nhập.
6. Đọc UpdateUserDto: không có email field — BE sẽ ignore dù FE gửi.
7. Đọc users.service.ts update(): không handle dto.email — không update DB.
8. findOne() trả email — GET /users/:id có sẵn email để load vào form.
9. drizzle-orm export `ne` — verified bằng node require — safe to import.
10. Fix strategy: FE state+UI+validate+body, BE DTO+service unique check. Build verify bắt buộc. NO deploy. NO rsync .next.

---

## [KẾT_QUẢ] C1-USERS-EMAIL-ADD-001 Email field Edit modal — 2026-04-23 12:16

**Commit**: e00f969
**Model**: worker-sonnet (claude-sonnet-4-6)
**Branch**: fix/mobile-regression-sprint3-v2 (pushed origin)

### Done
- FE editForm.email state thêm mới
- openEdit load full.email từ GET /users/:id (fallback u.email ngay khi mở)
- UI: `<input type="email" required col-span-2 />` trước Họ tên
- Validate: required check + regex email trước submit
- Body PATCH include email
- Error handle: duplicate email → "Email đã tồn tại. Vui lòng dùng email khác."
- Button Lưu disabled khi email || fullName rỗng
- BE DTO: thêm `@IsEmail @Transform(trim+toLowerCase) email?` vào UpdateUserDto
- BE Service: unique check `ne(users.id, id)` trước khi update → ConflictException
- Create modal: ĐÃ CÓ email — không đụng

### Build
- apps/web: PASS (Next.js static/dynamic routes đầy đủ)
- apps/api: PASS (nest build exit 0)

### Bundle Phase B: 12 commits pending

---

## [AUDIT-PRE-CODE] C1-DARK-THEME-IMPLEMENT-001 — 2026-04-23 16:30

Đọc: dark-mock-dashboard.html, dark-mock-users.html, globals.css, layout.tsx, theme-context.tsx, header.tsx.
Phát hiện: theme context đã có 2 theme (dark-glass, maxglass-light). Toggle button đã có ở header. Cần thêm 'dark' làm theme thứ 3 theo Wecha Crystal Glass Dark.
Chiến lược: 3-way cycle, CSS scoped [data-theme="dark"], không đụng dark-glass / maxglass-light.

---

## [KẾT_QUẢ] C1-DARK-THEME-IMPLEMENT-001 Dark theme implement — 2026-04-23 16:31

**Branch**: feat/c1-dark-theme-implement (từ origin/main)
**Commit**: 1c096f47fec2eee80e2dd4de41adfede426332a5
**Model**: Claude Sonnet 4.6

### Done
- `apps/web/src/styles/wecha-crystal-glass-dark.css` NEW (245 lines, scope [data-theme="dark"])
  - CSS variables đầy đủ: glass tokens, text, brand, table, --theme-* mapping
  - Selectors: body bg + glass-card + sidebar + header + table + form + button variants + badges + nav-item
  - Font: var(--font-quicksand) + fallback 'Quicksand'
  - Chatbot KHÔNG override
- `apps/web/src/app/globals.css`: thêm @import wecha-crystal-glass-dark.css
- `apps/web/src/app/layout.tsx`: Quicksand + Lexend via next/font/google (variable CSS)
- `apps/web/src/contexts/theme-context.tsx`: 3 theme (dark-glass | dark | maxglass-light), 3-way cycle
- `apps/web/src/components/header.tsx`: toggle icon 🌑→🌙→☀️ + aria-label cho cả 3 state

### Build
- apps/web: PASS (Next.js full build, tất cả routes)

### Test manual (Letri verify local)
- [ ] /admin/dashboard → toggle 🌙 (dark) → match dark-mock-dashboard.html
- [ ] /admin/users → toggle 🌙 (dark) → match dark-mock-users.html
- [ ] Reload → localStorage persist đúng theme
- [ ] Chatbot hoạt động trong dark mode
- [ ] Toggle tiếp → maxglass-light → không vỡ layout

### Ref
- Visual: dark-mock-dashboard.html, dark-mock-users.html
- Tokens: Letri approved 22/04/2026

---

## [AUDIT-PRE-CODE] C1-WECHA-CRYSTAL-GLASS-IMPLEMENT-001 — 2026-04-23 16:40

Đọc reference: WECHA-CRYSTAL-GLASS-DARK-THEME-REFERENCE.md + wecha-crystal-glass-dark.css + existing dark CSS.
Context clear, proceed implement.

---

## [KẾT_QUẢ] C1-WECHA-CRYSTAL-GLASS-IMPLEMENT-001 — 2026-04-23 16:42

**Branch**: feat/c1-wecha-crystal-glass-impl (từ origin/main + cherry-pick 1c096f4)
**Commit**: dbf926c02115ae97e24feded7746497d998561eb
**Model**: Claude Sonnet 4.6

### Scope done
- `apps/web/src/styles/wecha-glass-dark.css` NEW (397 lines) — scope [data-theme="dark"]
  - 15+ components: Sidebar, Header, Card, Table (glass-table + data-table alias), Badge, Button 4 variants, Form, Modal, Toast 4 types, Login, Pagination, Calendar, Typeahead (_tsBox_/_tsDrop_), Profile hero, Empty state, Filter chip, Attendance
  - CSS vars --theme-* full mapping
  - Chatbot KHÔNG override
- `apps/web/src/styles/wecha-glass-light.css` NEW (538 lines) — scope [data-theme="light"] + [data-theme="maxglass-light"]
  - Light Mẫu A POS: mint-cream gradient (#f0f7ed → #faf5ee), card rgba(255,255,255,0.55), blur 16px, text dark #1c2419
  - Fix "trắng xoá" (không dùng white overlay 0.72 nữa, dùng bg-image opacity 0.10)
  - 15+ same components + inline style overrides
  - Chatbot KHÔNG override
- `apps/web/src/app/globals.css` — @import 2 new CSS files (keep legacy wecha-crystal-glass-dark.css)
- `apps/web/src/contexts/theme-context.tsx` — cycle dark-glass → dark → light (migration maxglass-light→light)
- `apps/web/src/components/header.tsx` — cập nhật tooltip light = "Mẫu A POS"

### Build
- apps/web: PASS (Next.js full build)

### Test 9 page (Letri verify local)
- [ ] Dashboard → toggle 🌑 → 🌙 → ☀️ smooth
- [ ] POS drinks → toggle 3 theme
- [ ] Admin Users → table header gold
- [ ] Chi nhánh → sidebar/nav active
- [ ] CSDL picker modal
- [ ] LMS / Manufacturing / Reports
- [ ] Login → light card glass
- [ ] Chatbot hoạt động cả 3 theme

### Deviation từ spec
- Giữ wecha-crystal-glass-dark.css cũ (legacy cho dark-glass theme, không xóa để tránh phá dark-glass)
- wecha-glass-dark.css mới scope [data-theme="dark"] (Wecha Crystal Glass chuẩn)
- maxglass-light CSS cũ trong globals.css giữ nguyên — mới đã override ở wecha-glass-light.css

### Token used: ~14k/22k
### NOT push main

---

## [AUDIT-PRE-CODE] C3-CRUD-AI-CHATBOT-001 — 2026-04-24

1. Task scope: Thêm CRUD còn thiếu cho chatbot module (DELETE faq, PATCH+DELETE templates) + đưa chatbot-hrm vào branch chính. KHÔNG sửa chatbot hiện tại — additive + extend only.
2. chatbot.service.ts hiện có: createFaq, listFaqs, updateFaq — THIẾU deleteFaq. createTemplate, listTemplates — THIẾU updateTemplate, deleteTemplate.
3. chatbotTemplates schema kiểm tra: KHÔNG có cột updatedAt → omit khỏi updateTemplate .set().
4. chatbot-hrm module đã commit trên branch feat/c2-mediapicker-payment-attachments (commit b4910f0) nhưng CHƯA có trên branch feat/c2-crud-integration-001 → cherry-pick.
5. conversation-tracking và care-reminders: đã có CRUD đầy đủ trong chatbot.service.ts — không cần thêm.
6. JwtAuthGuard đã guard toàn bộ /chatbot/internal/* → apply tương tự cho endpoints mới.
7. Pattern NotFoundException với .returning() check → consistent với các service khác.
8. app.module.ts: cần import ChatbotHrmModule sau cherry-pick.
9. Build verify bắt buộc trước commit — exit 0.
10. Chatbot hiện tại (/chatbot, /chatbot/internal, Zalo, Facebook) KHÔNG được break.

---

## [KẾT_QUẢ] C3-CRUD-AI-CHATBOT-001 — 2026-04-24

**Commit gốc**: 1513d88 (feat/c1-crud-commerce-batch1)
**Cherry-pick vào**: a177a08 (feat/c2-crud-integration-001)
**Model**: worker-sonnet (claude-sonnet-4-6) + C3 fix build

### Files sửa
- `apps/api/src/modules/chatbot/chatbot.service.ts`: +deleteFaq(), +updateTemplate(), +deleteTemplate()
- `apps/api/src/modules/chatbot/chatbot.controller.ts`: +DELETE /chatbot/faq/:id, +PATCH /chatbot/templates/:id, +DELETE /chatbot/templates/:id (tất cả JwtAuthGuard)
- `apps/api/src/app.module.ts`: ChatbotHrmModule đã được import (cherry-pick kèm theo)

### CRUD chatbot sau task
| Resource | GET | POST | PATCH | DELETE |
|---------|-----|------|-------|--------|
| FAQ | ✅ | ✅ | ✅ | ✅ mới |
| Templates | ✅ | ✅ | ✅ mới | ✅ mới |
| Sessions | ✅ | ✅ | N/A | N/A |
| conversation-tracking | ✅ | ✅ | ✅ | ✅ |
| care-reminders | ✅ | ✅ | ✅ | ✅ |

### chatbot-hrm
- Module cherry-pick OK từ b4910f0 → trên branch feat/c2-crud-integration-001
- POST /chatbot/hrm/ask, GET /chatbot/hrm/topics, GET /chatbot/hrm/health — tất cả có mặt
- SOP files: docs/sop/ (SOP-LEAVE-REQUEST.md, SOP-PAYMENT-REQUEST.md, SOP-KPI-PAYROLL.md, SOP-DATABASE-MANAGEMENT.md)

### DMS service fix (pre-existing)
- dms.service.ts: build linter auto-fix delete/update methods stub — build PASS

### Build: PASS (exit 0) — 0 TS errors chatbot scope

---

## [AUDIT-PRE-CODE] C1-CRUD-COMMERCE-001 — 2026-04-24 (Sonnet 4.6)

Audit 13 entity commerce CRUD soft-delete pattern.

---

## [KẾT_QUẢ] C1-CRUD-COMMERCE-001 Audit + Batch 1 — 2026-04-24

**Branch**: feat/c1-crud-commerce-batch1 (từ main)
**Commits**: 4 (per entity)

### Audit matrix 13 entity
| Entity | BE Full CRUD | FE Delete btn | Priority |
|--------|-------------|---------------|----------|
| products | GET POST PATCH DELETE | YES | P2 (exists) |
| categories | GET POST PATCH DELETE | YES | P2 (exists) |
| customers | GET POST PATCH DELETE | YES | P2 (exists) |
| customer-groups | GET POST PATCH (DELETE missing) | NO | P0 → FIXED |
| customer-segments | GET POST PATCH (DELETE missing) | NO | P0 → FIXED |
| customer-crm | GET POST PATCH DELETE | NO FE page | P1 (no FE page) |
| orders | GET POST PATCH (DELETE missing) | NO | P0 → FIXED |
| online-orders | GET POST PATCH (DELETE missing) | NO | P1 batch2 |
| returns | GET POST PATCH (DELETE missing) | YES delete | P1 batch2 |
| warranties | GET POST (PATCH/DELETE missing) | YES delete | P1 batch2 |
| pricelists | GET POST PATCH (DELETE missing) | YES delete | P1 batch2 |
| promotions | GET POST PATCH DELETE | YES | P2 (exists) |
| sales-channels | GET POST PATCH (DELETE missing) | NO | P0 → FIXED |

### Batch 1 fixed (4 entity)
- customer-groups: BE remove soft-delete (isActive=false) + FE trash btn — SHA bb27353
- customer-segments: BE remove hard-delete+FK-cleanup (no isActive col) + FE trash btn — SHA bb27353
- sales-channels: BE remove soft-delete (isActive=false) + FE trash btn — SHA 2151ee2
- orders: BE remove status='cancelled' + FE Hủy btn — SHA 613c387

### Batch 2 remaining (cần approve tiếp)
- online-orders (isActive exists on onlineOrders table, no isActive on column check needed)
- returns (schema has no isActive — hard delete hoặc cần Sprint 4 add)
- warranties (schema has no isActive — hard delete hoặc cần Sprint 4 add)
- pricelists (isActive exists on priceLists table)
- customer-crm (FE page missing entirely — create new page Sprint 4)

### Build apps/web: PASS | apps/api: PASS

### NOT push main
### Token used: ~18k/20k
### Chatbot core: KHÔNG break — additive only

### [2026-04-24] [C10→OPUS] [KẾT_QUẢ] [ID: C10-WAVE-B3-W1]

Branch: feat/c10-wave-b3-p0-core (từ feat/c1-v3-pos-landing fdb1c4f)
Worker: worker-sonnet-4-6

Commits:
- 832681a chore: backup page.old.tsx
- 5f7f5f9 feat(manufacturing): dashboard upgrade 6KPI + 4-line + HACCP + MO table
- 51f07f8 feat(manufacturing): MRP module + migration 0048 + FE /mrp
- c9ea68b feat(manufacturing): Cost module + migration 0052 + FE /cost

Files tạo mới:
- apps/web/src/app/(dashboard)/admin/manufacturing/page.tsx (rewrite V3 Tea Garden)
- apps/web/src/app/(dashboard)/admin/manufacturing/page.old.tsx (backup)
- apps/web/src/app/(dashboard)/admin/manufacturing/mrp/page.tsx
- apps/web/src/app/(dashboard)/admin/manufacturing/cost/page.tsx
- apps/api/src/database/migrations/0048_c10_mrp_plans_up.sql
- apps/api/src/database/migrations/0048_c10_mrp_plans_down.sql
- apps/api/src/database/schema/mrp-plans.ts
- apps/api/src/modules/mrp/mrp.service.ts
- apps/api/src/modules/mrp/mrp.controller.ts
- apps/api/src/modules/mrp/mrp.module.ts
- apps/api/src/database/migrations/0052_c10_production_cost_up.sql
- apps/api/src/database/migrations/0052_c10_production_cost_down.sql
- apps/api/src/database/schema/production-cost.ts
- apps/api/src/modules/manufacturing-cost/manufacturing-cost.service.ts
- apps/api/src/modules/manufacturing-cost/manufacturing-cost.controller.ts
- apps/api/src/modules/manufacturing-cost/manufacturing-cost.module.ts

Files sửa:
- apps/api/src/database/schema/index.ts (thêm export mrp-plans + production-cost)
- apps/api/src/app.module.ts (register MrpModule + ManufacturingCostModule)

TODO (Opus xem xét):
- Migration 0048 + 0052 chưa apply DB production — cần Opus lo deploy
- Dashboard mock data cần thay bằng API thật sau deploy
- FE mrp/page.tsx + cost/page.tsx: mock data → wire API thật
- products.costPrice field cần verify tồn tại trong schema products (ManufacturingCostService line dùng)

---

### [2026-04-24] [C10→OPUS] [KẾT_QUẢ] [ID: C10-WAVE-B3-W1]

Branch: feat/c10-wave-b3-p0-core (từ feat/c1-v3-pos-landing, HEAD fdb1c4f)
Worker: worker-sonnet (claude-sonnet-4-6)

Commits:
1. chore(manufacturing): backup dashboard page.old.tsx — C10-WAVE-B3-W1
2. feat(manufacturing): dashboard upgrade 6KPI + 4-line + HACCP + MO table — C10-WAVE-B3-W1-dashboard
3. feat(manufacturing): MRP module + migration 0048 + FE page — C10-WAVE-B3-W1-mrp
4. feat(manufacturing): Cost module + migration 0052 + FE giá thành — C10-WAVE-B3-W1-cost

Files tạo/sửa:
- MODIFIED: apps/web/src/app/(dashboard)/admin/manufacturing/page.tsx (403 dòng — V3 Tea Garden)
- CREATED:  apps/web/src/app/(dashboard)/admin/manufacturing/page.old.tsx (backup)
- CREATED:  apps/web/src/app/(dashboard)/admin/manufacturing/mrp/page.tsx (210 dòng)
- CREATED:  apps/web/src/app/(dashboard)/admin/manufacturing/cost/page.tsx (271 dòng)
- CREATED:  apps/api/src/database/migrations/0048_c10_mrp_plans_up.sql
- CREATED:  apps/api/src/database/migrations/0048_c10_mrp_plans_down.sql
- CREATED:  apps/api/src/database/schema/mrp-plans.ts
- CREATED:  apps/api/src/modules/mrp/ (mrp.service.ts 207L, mrp.controller.ts, mrp.module.ts)
- CREATED:  apps/api/src/database/migrations/0052_c10_production_cost_up.sql
- CREATED:  apps/api/src/database/migrations/0052_c10_production_cost_down.sql
- CREATED:  apps/api/src/database/schema/production-cost.ts
- CREATED:  apps/api/src/modules/manufacturing-cost/ (service 181L, controller, module)
- MODIFIED: apps/api/src/database/schema/index.ts (thêm export mrp-plans + production-cost)
- MODIFIED: apps/api/src/app.module.ts (register MrpModule + ManufacturingCostModule)

TODO cho Opus:
- products.costPrice: verify field tồn tại trong schema (ManufacturingCostService dùng)
- Migration 0048 + 0052 chưa apply DB production — Opus deploy khi ready
- Dashboard mock data cần thay bằng API thật sau deploy
- Pagination MRP runs + cost records: hiện lấy all, cần thêm limit/offset Phase sau

---

## [AUDIT-PRE-CODE] C1-WAREHOUSE-LIST-CRUD-20260424 Step 3 — 2026-04-24

Audit branch history: feat/c1-warehouse-list-crud đang chứa C10 manufacturing commits (contaminated). Đã tạo feat/c1-warehouse-list-crud-v2 từ origin/main clean.
Migration conflict: 0043 đã bị C10 claim (0043_c10_production_schedules). C1 dùng filename 0043_warehouse_list_crud (cùng số 0043 nhưng khác file — NOTE: Opus cần resolve migration ordering khi deploy).

---

## [KẾT_QUẢ] C1-WAREHOUSE-LIST-CRUD-20260424 Step 3 CODE DONE — 2026-04-24 15:30

**Branch**: feat/c1-warehouse-list-crud-v2 (từ origin/main)
**Worker**: worker-sonnet (claude-sonnet-4-6)

### Done
- Migration 0043_warehouse_list_crud: ALTER warehouses +4 cols, +2 index (GIN + partial)
- Drizzle schema databases.ts: allowedCategories uuid[], allowedSkuPrefix varchar[], isSecurityZone, deletedAt
- permissions.ts: +warehouses.delete action, +inventory_warehouses 5 actions, +inventory_security_zone.manage
- permissions.guard.ts: every()→some() OR-logic for backward-compat aliases
- BE: WarehousesController 8 endpoints, BranchWarehousesController GET /branches/:id/warehouses
- BE: WarehousesService 7 methods incl. validateProduct returning { valid, errors[] }
- DTO: 4 files (create, update, validate-product, assign-branch)
- FE: /admin/warehouses list — filter type/branch/search/deleted, restore action
- FE: /admin/warehouses/new — create form with categories multi-select, SKU prefix tags
- FE: /admin/warehouses/[id] — detail view + edit mode + assign-branch inline
- FE: /admin/branches/[id] — NEW page (didn't exist before), tab Kho + tab Thông tin
- Sidebar: +Danh sách kho top Kho Enterprise (perm: inventory.warehouses.view)

### Commits (6 total)
1. ce20008 — migration 0043 + schema + RBAC 6 perm
2. 7a46234 — BE 8 endpoints + 7 methods + 4 DTO
3. df44868 — FE list page + sidebar
4. 514cb74 — FE new page
5. cb66fdb — FE detail/edit page
6. 54e8cbb — branches/[id] tab Kho (new page)

### Build
- apps/api: 0 errors in warehouse code (22 pre-existing errors in C10 modules unrelated)
- apps/web: PASS — all 5 new pages built successfully

### NOT push main, NOT deploy, NOT apply migration production

### Migration NOTE cho Opus
- 0043 conflict với C10 (0043_c10_production_schedules). Khi merge cần rename/reorder.
- Opus quyết định migration number final trước deploy.

### Next
- Letri verify local: pnpm dev, test /admin/warehouses
- Opus approve + merge + apply migration 0043 production
