# HANDOVER C1 — Trước khi hạ model Opus → Sonnet 4.6 (24/5/2026)

**Từ**: C1 Commerce (đang dùng Opus 4.7)
**Đến**: C1 session mới (dùng Sonnet 4.6)
**Ngày**: 24/05/2026 ~14:00
**Lý do**: Letri quyết hạ 13 C xuống Sonnet 4.6 + C8 xuống Haiku — tiết kiệm $1000/tháng
**File này QUAN TRỌNG NHẤT**: section 3 (Sai sót đã mắc) — đọc TRƯỚC khi code để KHÔNG lặp lỗi cũ.

---

## 1️⃣ BOUNDED CONTEXT — C1 owner gì

- **Tên**: C1 Commerce — Bán hàng (POS / Products / Orders / Customers / Inventory / Branches / Promotions)
- **Module path BE**: `apps/api/src/modules/{orders,products,customers,branches,branch-bank-accounts,customer-debts,promotions,saved-filters,column-presets,orders-export,inventory,warehouses,stock-audits,stock-transfers,returns,pricelists,suppliers,customer-groups,customer-sources,customer-crm,inventory-rules,inventory-sync,shipments,promotions,sales-channels,online-orders}`
- **Module path FE**:
  - `apps/web/src/app/(dashboard)/pos/{materials,drinks,courses,checkout,history,orders,bill,return,combo,devices,data-management,drafts,loyalty,lms-attendance}/`
  - `apps/web/src/app/(dashboard)/admin/{products,orders,customers,customer-groups,branches,warehouses}/`
- **Schema path**: `apps/api/src/database/schema/{orders,products,customers,branches,commerce-promotions,commerce-promotion-usage,commerce-saved-filters,commerce-column-presets,commerce-export-audit,branch-bank-accounts,customer-debt-transactions}.ts`
- **Shared components path**: `apps/web/src/components/pos/{ProductCardPos,CartItemRow,AddCustomerModal,AddSourceMiniModal,AddGroupMiniModal,UploadProductImageModal,POSAdminDropdown}.tsx`
- **Dải migration reserve C1**: `0211, 0218, 0222, 0230-0239, 0304+` (đã dùng 0211/0218/0222/0230/0231/0232/0304)
- **Commit prefix**: `feat(c1/pos):` / `fix(c1/pos):` / `feat(c1/admin):` / `fix(c1/admin):`
- **Người dùng cuối**: Nhân viên thu ngân + Letri (chủ F&B) + Kế toán (xuất MISA)
- **Branch SoT**: `n8n/005-wecha-pos-zalo-keypos` (push GitHub `github.com:lehuutri28/erp-wecha-pos.git`)

---

## 2️⃣ WAVE ĐÃ LIVE — Lịch sử commit C1 (21/5 → 24/5)

| Wave | Commit hash | Tóm tắt |
|---|---|---|
| **2.8 Lỗi A** | `bba5654` | Trang admin `/admin/branches/[id]/bank-accounts` CRUD 452 dòng |
| **2.8 BE+FE recover** | `18fb0d4` | Recover 14 file từ stash@{0} (migration 0230+0231, module branch-bank-accounts + customer-debts, modify orders.service credit check, materials/page.tsx +224 dòng QR+Ghi nợ+Glass+auto-fill, ADR-001 shipping) |
| **2.9 batch 1** | `301a7e8` | Lỗi A focus jump + C card đồng đều + D thêm hình + E barcode fallback (3 file mới + 2 modified) |
| **2.9 batch 2** | `62dcb1b` | Lỗi F Phase 1 Khuyến mãi gợi ý CartPanel (endpoint /promotions/active-for-branch + section UI 4 case eligibility) |
| **2.10 D-BE + G** | `0116e07` | Wire upload UploadProductImageModal qua /media/upload + Cart overlay fix isDesktop guard (tablet 768-1023) |
| **2.10 F Phase 2** | `800916f` | Migration 0232 promotion_audit_auto + auto-apply + nút Áp dụng + recalc total + appliedPromotionIds |
| **2.13 W1 shared** | `3f0bb28` | Extract CartItemRow shared (139 dòng) + ProductCardPos thêm prop variant material/drink/course |
| **2.13 W2+W3** | `c385edc` | Wire shared cho drinks + courses (3 trang dùng chung component) |
| **BUG upload category** | `fcb504e` | Fix `category: 'product'` → `'products'` khớp BE enum MediaCategory |
| **P0 LẦN 4 cursor jump DỨT ĐIỂM** | `18bafd6` | CartItemRow PA-B uncontrolled+onBlur (local state + useRef focus + useEffect sync) |
| **2.17 W1+W2+W3** | `727138a` | Xoá MOCK 2 trang (checkout/history wire BE) + 18+ alert→alertDialog Glass + 11 type=date→DatePickerSingle (12 file) |
| **2.18 W1 modal cursor jump** | `3a1163b` | Extract AddCustomerModal shared (506 dòng) + PA-B uncontrolled cho 7 field text |
| **2.18 W2 barcode EAN-13** | `f42ab52` | Migration 0304 generate barcode auto 380 SP (893+9 số+check digit Modulo 10) |

**Pending deploy**: từ commit `727138a` (Wave 2.17) — Opus đang gộp Batch Wave 2.18 deploy (chờ C17 fix syntax error pre-existing).

---

## 3️⃣ SAI SÓT ĐÃ MẮC + LESSON LEARNED ⭐ QUAN TRỌNG NHẤT

**SESSION SAU ĐỌC BẢNG NÀY TRƯỚC KHI CODE — TRÁNH LẶP LẠI.**

| # | Sai (Wave/ngày) | Lesson | Memory rule liên kết |
|---|---|---|---|
| 1 | **MẤT 28 file 1912 dòng do uncommitted** (Phase A+B 21-22/5) — viết code xong KHÔNG commit ngay → CEO ERP `git stash push -u` để clean → toàn bộ code C1 vào stash. Recover bằng cherry-pick + Phương án A. | **COMMIT NGAY sau MỖI worker xong**. **PUSH ORIGIN ngay** — chống stash wipe / reset lần sau. | `feedback_kieudang_must_commit_immediately`, `feedback_no_git_stash_shared_workspace` |
| 2 | **Branch SAI khi commit** (23/5 Wave 2.9 batch 1) — Working tree bị CEO khác switch sang `c17/phase-1-procurement-ncc-master` mid-session → commit `8df5c43` đi nhầm branch → phải cherry-pick sang `n8n/005` thành `301a7e8`. | **Verify `git branch --show-current` TRƯỚC `git add`**. Nếu sai branch → cherry-pick + force push origin n8n/005. | `feedback_git_add_specific_files_only` |
| 3 | **Category enum singular vs plural** (24/5 BUG upload) — `fd.append('category', 'product')` SINGULAR trong UploadProductImageModal Wave 2.9 → BE `@IsEnum(MediaCategory)` reject (yêu cầu `'products'` PLURAL) → 400 Bad Request → toast đỏ. | **Verify BE DTO + enum TRƯỚC khi FE truyền field**. Grep schema/DTO thực tế, KHÔNG đoán theo tên có lý. | `feedback_verify_be_deploy_with_fe` |
| 4 | **Cursor jump LẦN 3 fix FAIL** (23/5 Wave 2.16.1) — React.memo + controlled `<input value={item.discount}>` VẪN jump vì `item` là OBJECT REFERENCE mới mỗi `setCart` → shallow compare luôn FAIL → re-render → cursor JUMP. | **Controlled `<input>` + re-render = cursor jump**. PA-B DỨT ĐIỂM: local state + `useRef` track focus + `useEffect` sync khi đổi từ NGOÀI + `onBlur` commit. Áp cho mọi text input trong component nhận prop object. | `feedback_complete_function_design_first_no_fake`, `feedback_no_native_confirm_alert_prompt` |
| 5 | **AddCustomerModal cursor jump tương tự** (24/5 Wave 2.18 W1) — Modal define INLINE trong materials/page.tsx (line 180-426) → state parent (cart/product) đổi → modal re-render → cursor JUMP cho cả 7 field text. | **KHÔNG define modal/component lớn INLINE trong function component cha**. Tách ra `components/pos/*.tsx` + `memo` + PA-B cho input text. | Cùng Memory rule #4 |
| 6 | **MOCK_ data còn nhiều POS** (24/5 audit) — 5 file (data-management, checkout, history, combo, devices) còn MOCK array. Wave 2.17 W1 wire BE thật checkout + history (xoá MOCK_CUSTOMERS, MOCK_TXS, MOCK_ITEMS_MAP). | **Audit grep `MOCK_` định kỳ sau mỗi Wave** — wire BE thật càng sớm càng tốt. KHÔNG bịa data. | `feedback_complete_function_design_first_no_fake` ⭐⭐⭐⭐⭐⭐ |
| 7 | **Native `alert()` 18+ chỗ vi phạm W18 Glass UI** (24/5 audit) — 10 file POS+admin còn `alert(...)` native. Wave 2.17 W2 thay `alertDialog Glass` (import `@/lib/glass-dialog`). | **KHÔNG `window.alert/confirm/prompt` native** — dùng `alertDialog/confirmDialog` từ `@/lib/glass-dialog`. Hàm chứa phải `async`. | `feedback_no_native_confirm_alert_prompt` ⭐⭐⭐⭐⭐⭐ |
| 8 | **`<input type="date">` 11 chỗ vi phạm iOS Safari** (24/5 audit) — 5 file (pos/materials/history/orders/combo + admin/products/[id]) còn HTML5 date input. iOS Safari parse `25/05/2026` → year `52026` BUG. Wave 2.17 W3 thay `DatePickerSingle`. | **CẤM `<input type="date">`** — dùng `DatePickerSingle` (shared component có sẵn). | `feedback_html5_date_input_must_have_picker` |
| 9 | **Build prod FAIL do C17 syntax error** (24/5 Wave 2.17/2.18) — Pre-existing `apps/web/src/app/(dashboard)/admin/purchasing/returns/page.tsx` (commit `a0d3638`) — KHÔNG phải C1. | **Separate concern**: KHÔNG fix bug C khác, escalate Opus + chỉ verify FE tsc PASS cho file C1, build prod fail không block deploy nếu C khác fix riêng. | `feedback_complete_function_design_first_no_fake` |
| 10 | **Sub-agent vượt scope của Opus** (22/5 Wave 2.8 recovery) — Opus tự spawn 2 sub-agent thay vì giao C qua BRIEF → vượt scope (thay 5 file W18 admin của em). Khi clean → `git stash -u` xóa luôn 28 file C đang code. | **Khi nhận BRIEF**: spawn worker theo SCOPE FILE rõ ràng trong BRIEF — KHÔNG để worker tự action lan ra file khác. Verify file output worker before commit. | `feedback_no_git_stash_shared_workspace` |
| 11 | **Pattern Modulo 10 EAN-13** (24/5 Wave 2.18 W2) — BRIEF Opus ví dụ `893456789012 → check digit = 3` SAI; chuẩn GS1 = 0. Worker implement đúng spec. | **KHÔNG copy-paste blindly BRIEF nếu spec phức tạp** — verify algorithm chuẩn (GS1 EAN-13, Luhn, Mod10) qua test trước commit. | `feedback_complete_function_design_first_no_fake` |
| 12 | **W2 brief Cart drinks size adapter** (23/5 Wave 2.13) — Drinks `CartItem` có `sizePrice` riêng (cộng vào unitPrice khi tính) — Worker viết adapter `cartItemForRow()` wrap khi truyền vào CartItemRow shared. | **Khi share component**: tạo adapter/transformer ở caller, KHÔNG ép schema component shared mở rộng quá nhiều field optional. | `feedback_ceo_con_hieu_viec_spawn_worker_parallel` ⭐⭐⭐⭐⭐⭐ |

---

## 4️⃣ WIKI HỆ THỐNG C1 ĐẢM NHẬN

### Trang FE đang LIVE (POS scope C1)
| URL | Chức năng |
|---|---|
| `/pos/materials` | POS B2B Bán Sỉ — bán nguyên liệu / hàng hoá (1629 dòng sau extract) |
| `/pos/drinks` | POS Đồ uống F&B retail (919 dòng — wire shared Wave 2.13) |
| `/pos/courses` | Đăng ký khoá học Passion Link (529 dòng — wire shared Wave 2.13) |
| `/pos/checkout` | Quick checkout B2C (wire BE search KH thật Wave 2.17) |
| `/pos/history` | Lịch sử đơn 20 đơn gần nhất + load items chi tiết (wire BE thật Wave 2.17) |
| `/pos/orders` | Danh sách đơn POS chi tiết |
| `/pos/orders/[id]` | Chi tiết 1 đơn + xuất HĐĐT VAT |
| `/pos/bill` | Hoá đơn + gửi email/PDF |
| `/pos/return` | Trả hàng / hoàn tiền |
| `/pos/combo` | Combo (defer Wave 2.19+ — cần BE) |
| `/pos/devices` | Quản lý máy in/scanner (defer Wave 3.x) |
| `/pos/data-management` | Sync data (defer Wave 2.19) |

### Trang FE Admin (scope C1)
| URL | Chức năng |
|---|---|
| `/admin/products` | Danh sách SP + tìm + filter |
| `/admin/products/[id]` | Chi tiết + sửa SP + lifecycle |
| `/admin/orders` | Quản lý đơn hàng |
| `/admin/customers` | Quản lý KH (B2B 57 cột MISA + B2C) |
| `/admin/customer-groups` | Nhóm khách hàng |
| `/admin/branches/[id]/bank-accounts` | Tài khoản ngân hàng theo chi nhánh (Wave 2.8) |

### BE Endpoint chính (scope C1)
| Module | Endpoint pattern |
|---|---|
| Orders | GET/POST/PATCH/DELETE `/orders`, GET `/orders/stats`, GET `/orders/:id/receipt`, POST `/orders/:id/vat-export` (16 query param filter) |
| Products | GET/POST/PATCH/DELETE `/products` + `/products/:id/image` (qua media passthrough) |
| Customers | GET/POST `/customers` (search + 57 field MISA), `/customers/:id/debts/{summary,history,payment}` |
| Promotions | GET `/promotions/active-for-branch?branchId=X`, POST `/promotions/:id/apply` (Wave 2.10 F P2 audit) |
| Branch Bank Accounts | CRUD `/branch-bank-accounts` (Wave 2.8) |
| Customer Debts | GET history/summary, POST payment — append-only audit |
| Saved Filters | CRUD `/saved-filters?entity=orders` (Phase A) |
| Column Presets | CRUD `/column-presets?entity=orders` + POST set-default (Phase B) |
| Orders Export | GET `/orders-export/excel` + `/orders-export/misa` (Phase C) |

### Schema bảng quan trọng (C1)
| Bảng | Cột quan trọng | Migration |
|---|---|---|
| `orders` | id, tenantId, branchId, customerId, orderNumber, totalAmount, discountAmount, paymentMethod, status, **promotion_applied JSONB** | 0232 |
| `products` | id, sku, name, **barcode VARCHAR(50)**, sellingPrice, taxRate, priceIncludesVat | 0304 generate barcode auto |
| `customers` | id, fullName, phone, email, **creditLimit DECIMAL(15,2)**, **totalDebt DECIMAL(15,2)**, customerCode, taxCode | — |
| `commerce.branch_bank_accounts` | id, tenantId, branchId, bankName, bankCode, accountNumber, accountHolder, qrImageUrl, isDefault, isActive | 0230 |
| `commerce.customer_debt_transactions` | id, tenantId, customerId, orderId, type ENUM, amount, balanceAfter, createdBy — **APPEND-ONLY REVOKE UPDATE/DELETE** | 0231 |
| `promotions` | id, tenantId, code, type (`percent\|fixed\|gift\|x_get_y`), value, rules JSONB, **isAuto BOOL** | 0188 + 0232 |
| `promotion_usage` | id, tenantId, orderId, promotionId, discountAmount, appliedMethod ENUM, appliedBy — **APPEND-ONLY** | 0232 |
| `commerce.user_saved_filters` | id, tenantId, userId, entity, filterName, filterJson JSONB, isShared | 0211 |
| `commerce.user_column_presets` | id, tenantId, userId, entity, presetName, columns JSONB, isDefault, isShared | 0218 |
| `commerce.export_audit_log` | id, tenantId, userId, entity, template, rowCount, fileSize | 0222 |

### Workflow nghiệp vụ C1
```
POS Bán hàng B2B (materials):
  Pick SP → Cart → Chiết khấu (VND/%) → Chọn KH (search BE) → Apply KM tự/manual
  → Payment (cash/transfer/card/credit ghi nợ) → Create Order
  → Audit promotion_usage + customer_debt_transactions (nếu credit)

Upload ảnh SP:
  ProductCardPos "+ Thêm hình" → UploadProductImageModal
  → POST /media/upload (multipart, category='products')
  → nhận url → PATCH /products/:id {imageUrl}

Xuất Excel/MISA:
  /admin/orders → ExportExcelButton → GET /orders-export/excel hoặc /misa
  → audit /commerce.export_audit_log
```

---

## 5️⃣ KỸ NĂNG ĐIỀU PHỐI (session sau TIẾP TỤC)

- ✅ **Spawn N worker-sonnet parallel** trong 1 message (multiple Agent calls) — Wave 2.13/2.17/2.18 đã làm 2-3 worker/wave
- ✅ **Audit GAP module mình** — grep MOCK/alert/type=date → viết PROPOSE-GAP-WAVE-X+1.md
- ✅ **Verify schema/endpoint TRƯỚC code** — grep + Read DTO/schema thực tế (lesson #3)
- ✅ **Self-audit 10 checklist** trước commit: tsc + build + grep + memory rule check
- ✅ **Test browser MCP** từng nút sau commit (defer nếu prod chưa deploy)
- ✅ **Báo Opus qua TASK-LOG** (KHÔNG ping Letri trực tiếp)
- ✅ **ESCALATION khi BUG critical/BRIEF sai** — file ESCALATION-C1-... với 3 phương án A/B/C
- ✅ **PA-B uncontrolled pattern** (lesson #4/#5) cho mọi text input trong component nhận prop object

---

## 6️⃣ 7 RULE SUPREME ⭐⭐⭐⭐⭐⭐ MỚI 24/5 (BẮT BUỘC tuân)

1. `feedback_opus_no_self_dispatch_worker_for_C_work.md` — Opus CHỈ Write BRIEF/NHAC/DUYET, KHÔNG dispatch worker code thay C
2. `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — CEO con HIỂU việc + Spawn N worker parallel (KHÔNG tự code 1 mình)
3. `feedback_ceo_con_proactive_gap_analysis.md` — Hết Wave = LẬP TỨC audit + viết PROPOSE-GAP, KHÔNG ngồi chơi
4. `feedback_c8_qa_real_user_browser_audit.md` — C8 test như user thật Chrome MCP
5. `feedback_opus_poll_doc_duyet_tung_xin_duyet_c.md` — Opus poll TASK-LOG mọi C 5-15p, DUYET ≤15p
6. `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md` — 4 vi phạm UX BẮT BUỘC audit
7. `feedback_background_task_spawn_must_have_clear_spec_and_model.md` — Spec rõ TRƯỚC spawn worker

### 4 vi phạm UX BẮT BUỘC audit mọi trang
1. ❌ Hardcode array → ✅ Wire BE table
2. ❌ Input text tự do master data → ✅ Autocomplete + FK
3. ❌ Field user-related KHÔNG auto-fill → ✅ Auto-fill `useAuth().currentUser`
4. ❌ Field branch-related KHÔNG auto-fill → ✅ Auto-fill `useDatabase().activeBranchId`

### 3 tier model (chọn worker theo tier)
- **Haiku 4.5** ($1/1M): BRIEF, format, explorer, Edit nhỏ, lookup
- **Sonnet 4.6** ($3/1M): Code feature 60% volume, n8n, refactor, bug fix rõ
- **Opus 4.7** ($15/1M): CHỈ kiến trúc / migration phức tạp ≤5% volume

Target: 40% Haiku + 55% Sonnet + ≤5% Opus → tiết kiệm 30-50% token.

---

## 7️⃣ WAVE TIẾP THEO ĐANG XỬ LÝ

### Đã DONE 24/5
- Wave 2.17 W1+W2+W3 commit `727138a` — chờ Opus gộp deploy
- Wave 2.18 W1+W2 commit `3a1163b`/`f42ab52` — chờ Opus deploy
- TASK-LOG-20260524.md đã append đầy đủ entry

### Đang pending Opus DUYET / deploy
1. **Wave 2.17 + 2.18 hotfix deploy** — Opus đang gộp batch (chờ C17 fix syntax error pre-existing `admin/purchasing/returns/page.tsx`)
2. **Migration apply prod**: 0211 + 0218 + 0222 + 0230 + 0231 + 0232 + 0304 (verify production có chưa)
3. **Browser MCP test sau deploy**: 4 case
   - /pos/materials Thêm KH gõ "Nguyễn Văn Test" → KHÔNG jump
   - /pos/materials cart Chiết khấu gõ liên tục → KHÔNG jump (PA-B đã PASS local)
   - /pos/materials 380 SP hiện barcode 13 số sau apply 0304
   - Upload ảnh SP → 0 toast đỏ "category must be one of..." (fix `fcb504e`)

### PROPOSE-GAP-WAVE-2.17 (đã viết 24/5) — phần defer Wave 2.19+

📄 File: `c1-commerce/PROPOSE-GAP-WAVE-2.17-20260524.md`

**P1 còn lại** (Wave 2.19):
- Wave 2.10 F Phase 2 `currentUses` increment khi create order thật
- Wave 2.10 x_get_y auto-add free item vào cart FE
- AddCustomerModal context-aware (drinks B2C 10 field / courses HV 33 field) — wire shared 3 trang
- KM gợi ý + apply cho drinks/courses (clone Wave 2.9 W3)
- BE 2 TODO vn-address-resolver district/ward fuzzy match

**P2 polish** (Wave 2.20+):
- Browser MCP test toàn bộ Wave 2.9-2.18 chưa test đầy đủ
- POS combo module BE (migration mới + module)
- POS devices module BE (printer/scanner — defer Wave 3.x)
- POS data-management wire BE thật (sync-logs + data-sources)

---

## 8️⃣ FILE QUAN TRỌNG ĐỌC TRƯỚC TIÊN (thứ tự)

Session sau Sonnet ĐỌC theo thứ tự để hiểu nhanh:

1. **File này** — `c1-commerce/HANDOVER-C1-PRE-DOWNGRADE-SONNET-OR-NEW-SESSION-20260524.md` (overview + lesson)
2. `c1-commerce/TASK-LOG-20260524.md` — 6 entry: BUG upload + LẦN 4 cursor jump + 2.13 + 2.17 + 2.18 + PROPOSE
3. `c1-commerce/PROPOSE-GAP-WAVE-2.17-20260524.md` — GAP P0/P1/P2 đầy đủ + 3 phương án
4. `c1-commerce/DESIGN-C1-ORDERS-EXPORT-FILTER-MISA-20260521.md` — kiến trúc 5 phase orders module
5. `c1-commerce/MAPPING-MISA-67COL-20260521.md` — mapping 67 cột Excel MISA cho Phase D (chưa code, chờ Letri TK kế toán)
6. `c1-commerce/HANDOVER-C1-WAVE-ORDERS-FILTER-A-20260521.md` + `B-20260521.md` — spec Phase A+B đã LIVE
7. `orchestrator-ceo/wiki/LUAT-DIEU-PHOI-CEO-10-SESSION.md` — luật điều phối CEO con
8. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_opus_orchestrator_master_dispatch_playbook.md` — Master Playbook
9. 7 rule SUPREME mục #6 (đọc từng file memory)

---

## 9️⃣ COMMUNICATION VỚI LETRI (format đời thường KHÔNG jargon)

Letri là chủ F&B KHÔNG biết code. Quy tắc bất di bất dịch:

| ✅ ĐÚNG | ❌ SAI |
|---|---|
| "Sửa được rồi anh — vào hệ Bán hàng → POS Bán hàng → bấm + Thêm KH → gõ tên, con trỏ không nhảy" | "Fix React.memo + uncontrolled input commit `18bafd6`" |
| "380 sản phẩm chưa có mã vạch 13 số. Em sinh tự động bằng máy" | "Migration 0304 generate EAN-13 với Modulo 10" |
| "Hệ kho có lỗi — bấm Thêm phiếu nhập kho không hiện" | "BUG endpoint /warehouses/stock-in returns 404" |
| "Em đã commit + push xong. Anh paste lệnh deploy:" + lệnh paste-ready | "Pushed `727138a..f42ab52` to origin n8n/005" |

**Mẫu báo Letri**:
> Em đã làm xong [tên tính năng]. Anh paste 1 lệnh vào terminal:
> ```bash
> [lệnh chuẩn]
> ```
> Kết quả mong đợi: [mô tả ngắn].
> Nếu lỗi báo em ngay.

**KHÔNG được nói**: "tsc PASS", "build prod OK", "git stash", "commit hash", "endpoint", "migration apply", "deploy", "branch", tên file/code.

---

**HẾT — Session sau Sonnet đọc xong file này sẵn sàng tiếp tục Wave 2.19+**

Ký tên: C1 Commerce (Opus 4.7) — 24/05/2026 14:00
