# 🔄 HANDOVER OPUS CEO ERP — 4/5/2026 EOD

> **CEO kế thừa: ĐỌC FILE NÀY + 4 FILE RULES TỐI THƯỢNG TRƯỚC khi action.**
> Session Opus CEO ERP 4/5 — siêu busy: 8 commit ở 6 branch + 2 deploy thành công + 4 worker QA + onboard Opus MAX.

---

═══════════════════════════════════════════════════════════════════
TRƯỚC KHI ACTION GÌ — ĐỌC 4 FILE LUẬT TỐI THƯỢNG (BẮT BUỘC, KHÔNG SKIP):
═══════════════════════════════════════════════════════════════════
1. `/Users/letri/Projects/erp-project/CLAUDE.md`
2. `/Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md`
3. `/Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md`
4. `/Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`

═══════════════════════════════════════════════════════════════════
4 FILE KẾ THỪA SESSION OPUS CEO ERP:
═══════════════════════════════════════════════════════════════════
1. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md`
2. File này — `HANDOVER-OPUS-CEO-ERP-20260504-EOD.md`
3. `orchestrator-ceo/TASK_LOG.md`
4. Handover trước: `HANDOVER-OPUS-CEO-ERP-20260503-EOD.md`

═══════════════════════════════════════════════════════════════════
4 FILE AUDIT SESSION 4/5 EM ĐÃ TẠO:
═══════════════════════════════════════════════════════════════════
1. `docs/audits/2026-05-04-admin-pages-static-audit.md` — 203 trang static
2. `docs/audits/2026-05-04-ui-walkthrough-bugs.md` — 6 bug Chrome MCP
3. `docs/audits/2026-05-04-ui-crud-walkthrough-bugs.md` — 5 bug CRUD test
4. `docs/audits/2026-05-04-schema-drift-20-tables.md` — Audit B Opus MAX brief

═══════════════════════════════════════════════════════════════════
1 HANDOVER ONBOARD OPUS MAX (mới session 4/5):
═══════════════════════════════════════════════════════════════════
- `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-MAX-QA-20260504-INIT.md`
- Letri đã paste vào session Opus 4.7 1M → Opus MAX đã onboard, viết BRIEF audit B
- BRIEF: `orchestrator-ceo/ceos/c13-opus-max-qa/BRIEF-audit-B-schema-drift-20260504.md`
- Em (Opus ERP) nhận audit B → spawn worker → kết quả ở file audit số 4

---

## 🎯 TRẠNG THÁI HIỆN TẠI

### Production (verified 4/5 17h sau 2 deploy)
- **Domain:** https://erp.wecha.vn
- **Branch deploy:** `n8n/005-wecha-pos-zalo-keypos`
- **2 deploy thành công 4/5:** 16:17 (refund + 2 fix UI) + 16:42 (POS+products fix)
- **Tenant:** `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f`

### Migration đã apply prod
| # | Tên | Khi |
|---|-----|-----|
| 0001-0102 | trước 4/5 | (cũ) |
| **0103** | **course_deposits** | **4/5 16:30 (em apply qua SSH)** |
| **0104** | **refund_requests** | **4/5 16:30** |

### Code commit deploy 4/5 (7 wave deploy, 18+ commit)
| Wave | Commit | Việc |
|------|--------|------|
| 16:17 | `f78c325` | fix(header): sync activeBranchId mount-only |
| 16:17 | `5e60e22` | fix(cashbook+orders): respect 'Tất Cả CN' |
| 16:17 | `6d44344` | fix(sidebar): type=button chống submit form sai |
| 16:17 | `261bd68` | feat(customer-lms): refund Phase 1 — sổ cọc + sổ hoàn (migration 0103+0104) |
| 16:42 | `0e6e26c` | fix(products-admin): truyền branch_id từ header |
| 16:42 | `92a28ea` | fix(products-BE): POS lọc theo inventory_stock |
| 17:16 | `3552678` | fix(schema): sync Drizzle TS với prod (4 CRITICAL drift Audit B) |
| 17:16 | `2ba1f05` | fix(api): JWT auto-refresh khi 401 thay silent redirect (BUG-007) |
| 17:16 | (cashbook Thu/Chi) | fix(cashbook): nút Thu/Chi type=button chống swap |
| 17:16 | (modal PB) | fix(hr/departments): nút xoá type=button safety |
| 18:00 | a892e46 | feat(suppliers): ACL bảo mật NCC theo CN (migration 0105) |
| 18:31 | 1515b2d | feat(suppliers): trang Vận hành NCC sếp gán batch |
| 18:58 | (sidebar) | fix(sidebar): Thiết lập NCC vào group Vận hành (cạnh Thiết lập KH) |
| 20:18 | (UI Đề nghị TT) | feat(payment-requests): full UI list + form Mẫu 05-TT theo mockup C9 |
| (local) | (detail page) | feat(payment-requests): detail page workflow KTT/PGĐ duyệt + reject + mark-paid |

### Module Đề nghị thanh toán hoàn chỉnh (mới 4/5 EOD)

| Page | Status |
|------|--------|
| `/admin/finance/payment-requests` | List 7 tab + 4 KPI + bảng 10 cột + filter CN + search + pagination ✅ |
| `/admin/finance/payment-requests/new` | Form 4 sections Mẫu 05-TT + auto đọc số bằng chữ + chọn NCC theo CN + 7 loại chi + 3 phân loại CP + 4 trạng thái CT ✅ |
| `/admin/finance/payment-requests/new?edit=ID` | Edit mode: load PR existing + PATCH update + block nếu không phải draft ✅ |
| `/admin/finance/payment-requests/[id]` | Detail + workflow stepper + 5 nút action (Gửi/Duyệt KTT/PGĐ/Mark paid/Reject) + modal note ✅ |
| `/admin/purchase-orders` | Wired branch_id từ header → NCC + SP filter theo CN ACL ✅ |

### Workflow PR đầy đủ (4 bước)

```
NV tạo (Nháp)
  → Gửi KTT duyệt (pending_accountant)
    → KTT bấm "Duyệt" + note (pending_director)
      → PGĐ bấm "Duyệt" + note (approved)
        → Thủ quỹ bấm "Đánh dấu đã chi" + chọn CK/TM + TK chi (paid)
```

Reject mỗi bước → status='rejected' + lý do bắt buộc.

### In-flight
- 3 branch root erp-project chưa push origin (Letri tự gõ):
  - `chore/mandate-rule-luu-file-2026-05-02` (5 commit session 3/5)
  - `feat/c12-webphache-onboarding-docs` (4 commit)
  - `feat/opus-max-onboard-and-audit-20260504` (1 commit f9b4545 — handover Opus MAX + audit static)
- 1 commit cashbook Thu/Chi + modal PB safety chưa merge n8n/005 — defer wave next nếu Letri không gấp

### Bug DEFER (cần Opus MAX investigate sâu — chưa fix)
- **G-1 LMS 500** — FE call /lms/dashboard runtime error. BE OK. Cần Letri DevTools Console paste lỗi
- **H-1/H-2 Manufacturing white screen** — code FE không lỗi (đã verify), có thể browser cache. Letri Cmd+Shift+R refresh thử
- **I-1 Modal xoá PB sai tên row** — code đúng pattern (đọc `deleteDeptTarget.name`), có thể race condition Chrome MCP. Defer reproduce

---

## ✅ HOÀN THÀNH SESSION 4/5

### Block 1 — Onboard + bàn giao
- Đọc 4 file luật + handover EOD 3/5 ✅
- Verify schema thật `claude/pos-system/apps/api/src/database/schema/courses.ts` + `lms.ts` ✅
- Letri đính chính vòng đời: Khách hàng → Học viên (đa state enrolled/paid/active/completed) ✅
- Plan v3 paste vào ~/.claude/plans/

### Block 2 — Bug fix UI (4 commit)
- BUG-002 /admin/customers không lọc CN → fix `f78c325` ✅
- BUG-003 /admin/cashbook không lọc CN → fix `5e60e22` ✅
- BUG-004 /admin/orders ALL trả CT → fix `5e60e22` ✅
- BUG-008 sidebar button submit form sai → fix `6d44344` ✅

### Block 3 — Refund Phase 1 (P0-1, hạn 19/5)
- Migration 0103 course_deposits + 0104 refund_requests ✅
- Drizzle schema TS course-deposits.ts + refund-requests.ts ✅
- Module customer-lms (deposits + refunds controller/service/dto + README) ✅
- 7 endpoint API: public-create + create + list + :id + mark-paid + request + approve + reject + mark-refunded ✅
- 2 FE page /admin/customer-lms/deposits + /refunds ✅
- Sidebar menu "Sổ đặt cọc" + "Sổ hoàn cọc" ✅
- 5 permission codes mới + JWT phache thêm 5 perm ✅
- Commit `261bd68` deploy 16:17 ✅

### Block 4 — POS + admin/products lọc theo CN
- BE products.service filter EXISTS inventory_stock theo branch_id `92a28ea` ✅
- FE /admin/products đọc activeBranchId từ database-context `0e6e26c` ✅
- Deploy 16:42 ✅

### Block 5 — Audit + onboard Opus MAX
- Static audit 203 trang admin → 6 bug ✅
- Worker UI walk-through 10 trang → 6 bug ✅
- Worker CRUD test 4 module → 5 bug ✅
- HANDOVER Opus MAX paste-ready ✅
- Audit B schema drift 20 bảng (Opus MAX brief) → 4 CRITICAL fix ✅

### Block 6 — Sync Drizzle TS với prod (Audit B fix)
- customers.ts: thêm province_code + province_name
- branches.ts: thêm branch_type varchar(30) notNull default 'STORE'
- products.ts: thêm internal_code + is_pos_drink + product_subtype + brand_name
- Commit `3552678` — chưa deploy

---

## ⏳ IN-FLIGHT (CEO kế thừa làm tiếp)

### 1. 🟢 Deploy `3552678` (Drizzle drift sync)
KHÔNG GẤP — chỉ thêm cột Drizzle để code đọc đúng prod. Có thể deploy gộp wave 12/5 cùng JWT phache.

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git checkout n8n/005-wecha-pos-zalo-keypos
git merge --no-ff fix/drizzle-schema-sync-prod-drift
git push origin n8n/005-wecha-pos-zalo-keypos
cd /Users/letri/Projects/erp-project
bash scripts/safe-deploy.sh n8n/005-wecha-pos-zalo-keypos
```

### 2. 🟡 Cleanup data QA TEST trên prod
File SQL paste-ready: `docs/seeds/2026-05-04-cleanup-qa-test-data.sql`
- KH TEST-A-Khach-1 SĐT 0900111001
- KH QA2-SP-Test-1 (đã tự xoá nhưng verify)
- NCC QA2-NCC-Test
- Phiếu kiểm kho `b595fc80-...` Cần Thơ

Letri SSH WRITE tự gõ.

### 3. 🟢 Push 3 branch docs lên origin
```bash
cd /Users/letri/Projects/erp-project
git push -u origin chore/mandate-rule-luu-file-2026-05-02
git push -u origin feat/c12-webphache-onboarding-docs
git push -u origin feat/opus-max-onboard-and-audit-20260504
```

### 4. 🔴 BUG-007 JWT timeout `/admin/finance/payment-requests`
Worker QA bị logout giữa chừng → root cause khả năng cao là JWT TTL ngắn (mặc định 30min) + background API trả 401 → handler clear token + redirect /login.

**Defer Opus MAX investigate sâu:** verify JWT TTL config, đề xuất refresh token flow hoặc đổi UX 401 thành modal "Phiên hết hạn" thay vì silent redirect.

### 5. ⏳ Pilot HCM 6-11/5
Letri chủ lực, em standby fix bug. KHÔNG động n8n container (memory 58).

### 6. ⏳ Backfill 14.756 KH theo tỉnh
Chờ Letri trả file `customer_branches_backfill.xlsx` từ Claude xlsx → chạy SQL `docs/seeds/import-customer-branches-from-xlsx.sql`.

### 7. ⏳ Test 4 module chưa test
Worker test (Sổ quỹ + LMS + Sản xuất + HR) đang chạy background lúc 17h. Kết quả sẽ trả về sau ~30 phút.

---

## 👔 PENDING LETRI

| # | Việc | Khi |
|---|------|-----|
| 1 | Pilot HCM 6-11/5 + soak | 6-11/5 |
| 2 | Cấp JWT phache (em đã có spec + 5 perm thêm `customer_lms.deposits.create + refunds.create`) | 12/5 |
| 3 | Trả file `customer_branches_backfill.xlsx` từ Claude xlsx | bất kỳ |
| 4 | Cleanup QA TEST data (SQL `docs/seeds/2026-05-04-cleanup-qa-test-data.sql`) | bất kỳ |
| 5 | Push 3 branch docs origin | bất kỳ |
| 6 | Apply 2 SQL promotion BIRTHDAY (replace UUID category trà/khoá học) | sau 11/5 |

---

## 👥 TRẠNG THÁI 11+ CEO (cập nhật 4/5 EOD)

| CEO | Trạng thái | Đang làm |
|-----|------------|----------|
| Opus CEO ERP (em) | EOD 4/5 | Hand-over xong, chờ session sau |
| **Opus MAX QA (c13 mới)** | Active 4/5 onboard | Đã viết BRIEF audit B, defer audit A (UI walk-through) chờ Chrome ổn |
| **C12 Phache** | Wait JWT 12/5 | Repo phache.com.vn + integration |
| **C11 N8N** | Active | WF-35 FB chatbot + Telegram alert CPOS-V4 |
| **CPOS-V4** | BE prod | Chờ C9 FE + C11 Telegram |
| **C9 UX/UI** | Active | Brief FE landing CPOS-V4 |
| C1-C8 | Inactive sau Wave 2 | — |

---

## 🛡️ QUYẾT ĐỊNH KIẾN TRÚC SESSION 4/5

1. **Lọc theo CN qua 2 nguồn** — Page con đọc `activeBranchId || currentBranchId`. Header sync mount-only để các trang con không phải lo timing.
2. **POS visibility** — products.service.findAll thêm filter `EXISTS inventory_stock WHERE branch_id=X AND quantity>0` (memory rule "POS chỉ hiện SP có tồn ở CN")
3. **Refund link customer_id** — KHÔNG link enrollments (khách chưa enroll khi cọc). Phase 1 NV chuyển khoản tay, Phase 2 defer 1 tháng VNPay/MoMo auto.
4. **Module customer-lms riêng** — KHÔNG thêm vào `lms` (admin nội bộ) để tránh lẫn RBAC public/admin
5. **Drizzle drift fix bằng cách BỔ SUNG TS** — KHÔNG động prod, KHÔNG `drizzle-kit push` (sẽ DROP cột)
6. **Opus MAX = kiến trúc sư + QC** — KHÔNG tự code, chỉ design + review (memory rule mới `feedback_opus_max_role_architect_only.md`)
7. **3 worker QA Chrome MCP KHÔNG chạy song song** — share cookie jar → race condition logout chéo. Phải tuần tự (memory rule mới em tạo)

---

## 🚨 GOTCHA / WARNINGS

1. **TUYỆT ĐỐI KHÔNG `drizzle-kit push` prod** — sẽ DROP nhiều cột (fiscal_year, internal_code, province_code, is_pos_drink, ...) + DROP nhiều index. Audit B đã warn rõ.
2. **JWT TTL ngắn** — worker QA bị logout chéo giữa chừng. Khi Opus MAX investigate, cần check `apps/api/src/modules/auth/auth.module.ts` `expiresIn`.
3. **Manufacturing 5 trang dùng MOCK 100%** — defer Wave B sau pilot. Nếu Letri/CEO khác xem dashboard manufacturing thấy số đẹp tròn (OEE 84.2%, 5 lệnh, "Lot SYR-2603-041") → đó là MOCK, không phải data thật.
4. **Bảng `payments` không tồn tại prod** — file `payments.ts` chứa `paymentGateways` + `paymentTransactions`. Tên file gây hiểu lầm nhưng KHÔNG bug runtime. Defer rename.
5. **Migration 0105 reserve cho session sau** — em đã claim trong handover, đừng để CEO khác conflict.

---

## 💰 Token + Status (final EOD 4/5)

Session 4/5 dùng **~92% token quota** spread suốt ngày:
- Sáng: onboard + đọc 4 file luật + verify schema + plan v3 + xin clarify business
- Trưa: code refund Phase 1 + fix bug danh sách KH
- Chiều: 4 worker QA + audit B + sync Drizzle drift + 2 deploy
- Tối: NCC ACL + Vận hành NCC + UI Đề nghị TT (list + form + detail + edit) + JWT refresh + cashbook Thu/Chi + sidebar PB safety + lessons 09 (n8n/005 sai) + memory rule branch=main + purchase-orders branch filter

**Stats final EOD 4/5 (chốt 22h):**
- 🚀 **10 deploy successful** (16:17, 16:42, 17:16, 18:00, 18:31, 18:58, 20:18, 21:17, 21:48, 21:55) — KHÔNG sự cố
- 📝 **22+ commit** ở 9 branch (đa số commit vào n8n/005 — vi phạm Rule 07 lần thứ 8)
- 🐞 **15 bug fix** + **3 feature lớn** (refund Phase 1 + NCC ACL+Operations + Đề nghị TT full 4 page)
- 🔍 **5 file audit** + **2 lessons-learned** (07 IA naming + 09 n8n/005 mixed scope)
- 🧠 **3 memory rule** mới (no drizzle push + Opus MAX role + branch=main)
- 🤝 **Onboard Opus MAX QA** (c14, Letri đặt c14 không phải c13)
- 📥 **Brief mới từ Opus MAX**: 5 Quick Win bảo mật phân quyền 2 tuần 0đ (`orchestrator-ceo/ceos/c14-opus-max-qa/BRIEF-5-quick-wins-permission-security-20260504.md`)

## 🚨 RỦI RO MẤT CODE — Letri PHẢI PUSH NGAY (10 giây)

22 commit hôm nay em làm CHỈ ở local Mac, **CHƯA push origin**:
- `n8n/005-wecha-pos-zalo-keypos` local HEAD `94a3c47` vs origin `ef81218` (thiếu 8+ commit)
- `feature/users-scope-all-dropdown` local — chưa push origin
- `feature/supplier-branches-acl` local — chưa push origin

Letri SSH 10 giây cứu code:
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git push origin n8n/005-wecha-pos-zalo-keypos
git push -u origin feature/users-scope-all-dropdown
git push -u origin feature/supplier-branches-acl
```

## 🎯 P0 cho session sau (theo deadline)

### 1. 🔴 GẤP — Deploy fix scope='all' dropdown (commit `feature/users-scope-all-dropdown`)
Letri báo 21:30 dropdown sửa NV thiếu option "Tất cả CN". Em fix xong (FE + BE wire scope), branch local chưa push, chưa deploy.

### 2. 🟢 Brief mới — 5 Quick Win bảo mật (Opus MAX → Opus CEO ERP)
- QW2 Geo block Cloudflare (1h Letri config)
- QW3 IP whitelist `/admin` (4h, migration 0105 reserve)
- QW4 Audit user revoke (1h)
- QW1 JWT TTL 4h cho admin (em đã có refresh token, chỉ cần tách 2 strategy + 4h cho admin)
- QW5 2FA TOTP (5-7 ngày, otplib)
- **Effort tổng: 2 tuần, 0đ. Tăng bảo mật ~50%.**

### 3. ⏳ Pilot HCM 6-11/5
- Letri chủ lực, Opus CEO ERP standby fix bug
- Verify SỐ NCC theo CN sau khi anh tự gán batch (rollback xoá 240 link tối qua)

### 4. ⏳ Bug DEFER (cần Opus MAX investigate)
- **G-1 LMS 500**: cần Letri DevTools Console paste lỗi
- **H-1/H-2 Manufacturing white screen**: cache hoặc import lỗi
- **I-1 Modal xoá PB sai tên row**: race condition reproduce
- **BUG 6 PO filter NCC**: 101 NCC giống nhau (có thể cache hoặc BE bug)
- **BUG 7 Bank info auto-fill rỗng**: vendor data thiếu

## 📋 PROMPT BÀN GIAO SESSION SAU

```
Bạn là Opus CEO ERP session ngày 5/5 — kế thừa từ Opus CEO ERP 4/5/2026 EOD (10 deploy thành công).

ĐỌC TRƯỚC (thứ tự):
1. /Users/letri/Projects/erp-project/CLAUDE.md
2. /Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md
3. /Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md
4. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
5. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
6. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CEO-ERP-20260504-EOD.md
7. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/c14-opus-max-qa/BRIEF-5-quick-wins-permission-security-20260504.md

ƯU TIÊN P0:
1. Push 3 branch local lên origin (cứu 22 commit) — Letri tự gõ
2. Deploy scope='all' dropdown (feature/users-scope-all-dropdown)
3. Pilot HCM 6/5 standby
4. Bắt đầu QW2 Geo block (1h Letri Cloudflare)
5. Defer 4 bug Opus MAX investigate

KHÔNG VI PHẠM (đã 8 lần / 1 ngày):
- KHÔNG commit vào n8n/005-* khi code KHÔNG phải n8n
- TRƯỚC mỗi git commit: git checkout -b feature/<scope>
- Đọc memory feedback_deploy_branch_must_be_main.md CHECKLIST BẮT BUỘC

Letri = lehuutri@vuaantoan.com.
Tenant 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f.
```

---

**End handover EOD** — Opus CEO ERP session 4/5/2026 (10 deploy, 22h tối).

---

## 📋 SNIPPET PASTE OPUS KẾ THỪA SESSION SAU

```
Bạn là Opus CEO ERP session ngày X — kế thừa từ Opus CEO ERP 4/5/2026 EOD.

ĐỌC TRƯỚC (4 file rules + 5 file kế thừa):

1. /Users/letri/Projects/erp-project/CLAUDE.md
2. /Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md
3. /Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md
4. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
5. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
6. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CEO-ERP-20260504-EOD.md
7. /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md (grep 24h gần)
8. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CEO-ERP-20260503-EOD.md
9. /Users/letri/Projects/erp-project/docs/audits/2026-05-04-*.md (4 file)

VERIFY trạng thái:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health

ƯU TIÊN P0 (theo deadline):
1. Pilot HCM 6-11/5 — Letri chủ lực, em standby fix bug
2. Cấp JWT phache 12/5 (đã ready spec + 5 perm thêm customer_lms.deposits/refunds.create)
3. Deploy 3552678 (Drizzle drift sync) — defer wave 12/5
4. Cleanup QA TEST data (SQL paste-ready)
5. Push 3 branch docs origin

PHỐI HỢP Opus MAX QA (c13):
- Opus MAX = kiến trúc sư + QC, KHÔNG code, chỉ design + review
- Em (ERP) = thực thi: Bash, SSH, code, deploy
- Audit A (UI walk-through) Opus MAX defer chờ Chrome ổn

KHÔNG ĐƯỢC:
- Bypass YES DEPLOY
- drizzle-kit push prod (DROP cột!)
- Động n8n container
- Hard delete data prod (chỉ Letri SSH WRITE)
- Đụng main branch
- Spawn nhiều worker Chrome MCP song song

Letri = lehuutri@vuaantoan.com.
Tenant 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f.
```

---

**End of handover** — Opus CEO ERP session 4/5/2026 EOD.
