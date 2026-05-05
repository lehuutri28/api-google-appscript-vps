# 🔄 HANDOVER OPUS CRM — 30/4/2026 EOD

> **CEO kế thừa:** đọc HẾT file này TRƯỚC khi action.
> Session token đã vượt ngưỡng — Opus#1 (CRM session) chốt + bàn giao.

---

## 🎯 TRẠNG THÁI HIỆN TẠI

### Production (verified 30/4 sáng 08:49)
- **Domain:** https://erp.wecha.vn (Web 3000 + API 4000 + Redis + Postgres pos_db)
- **VPS:** 157.10.199.124 (Ubuntu 22.04, 9.7GB RAM, 89GB disk)
- **Disk sau cleanup:** 65% (giảm từ 85%, giải phóng ~24GB total — 2 archive đã tải về Mac `~/Documents/erp-backups/` 4.7GB)
- **Branch deploy hiện tại:** `n8n/004-fb-comment-content` (em đã push thêm 2 branch cộng dồn nhưng CHƯA merge)
- **Tenant:** `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f` (Vua An Toan)
- **Letri user:** `lehuutri@vuaantoan.com` user_id `913984e4-606b-4673-921a-b221ae5b1455` scope='all' (1 row HCM)

### Migration đã apply prod
| # | Tên | Khi |
|---|-----|-----|
| 0001-0094 | Wave 1+2 trước 28/4 | 28/4 EOD |
| 0095 | product_audit_log | 29/4 sáng (em apply) |
| 0096 | branches.is_factory + code | 29/4 đêm cleanup |
| 0097 | suppliers.scope | 29/4 đêm |
| 0098 | suppliers.factory_secret | 29/4 đêm |

### Migration CHƯA apply prod (chờ deploy lần này)
| # | Tên | File |
|---|-----|------|
| 0101 | customer_branches.is_secret + assigned_to_user_id | `apps/api/src/database/migrations/0101_customer_branches_secret.sql` |
| 0102 | customer_timeline (24 cột timeline 360°) | `apps/api/src/database/migrations/0102_customer_timeline.sql` |

### Cleanup data đã làm prod (29/4 đêm)
- ✅ Xoá 2 CSDL HTTM + TTDT (chỉ giữ VAT2026)
- ✅ Xoá branch TT Passion Link
- ✅ Xoá branch duplicate "NHÀ MÁY VUA AN TOÀN" (16ce5c28), migrate 14 row sang Bà Điểm 91ea4841
- ✅ Letri scope='all' tại 1 row HCM
- ✅ 5 branches còn lại: NMVAT (factory) + HCM/HN/DN/CT
- ✅ 99 NCC: 40 factory_secret=true + 59 scope='all'
- ✅ 8 roles: 5 cũ + 3 mới (Production Manager + NV nhà máy + Quản lý CN + NV CN)

---

## 📦 CODE ĐÃ COMMIT — chưa deploy

### Branch `feat/customer-operations-acl` (đã push origin)

Commits từ `5065139` → `4e2dd8e` (2 commits MỚI hôm nay 30/4):

```
4e2dd8e feat(crm): Phase 3 UI /admin/customers/operations cho sếp gán 14.756 KH
b5760d7 feat(acl): Wave 1 Day 2 — wire BranchAclService vào products+suppliers+warehouses+manufacturing+sidebar
5065139 feat(customers): CRM Vận hành KH 3 lớp ACL + timeline 360° (Letri 29/4 đêm)
f95a640 fix(customers): pagination + total + stats + filter source/classification
a0cb094 fix(acl): correct tenant_id (fa6daa6c → 2eb99a91)
54f9c87 feat(acl): Day 1.6 adjust v2 — id-specific backfill + factory_secret + cleanup
8a928aa feat(acl): Day 1 — schema migrations 0096+0097 + seed factory roles
```

### Files thay đổi mới hôm nay 30/4

| File | Việc |
|------|------|
| `apps/api/src/modules/auth/branch-acl.service.ts` | Thêm `getUserContext(userId)` + `hasPermission(perms, required)` |
| `apps/api/src/modules/auth/auth.module.ts` | Export BranchAclService |
| `apps/api/src/modules/products/products.service.ts` | findAll() filter is_for_sale (NV CN) / is_for_production+teaching (NV nhà máy) |
| `apps/api/src/modules/products/products.controller.ts` | Inject BranchAclService, async findAll |
| `apps/api/src/modules/products/products.module.ts` | imports AuthModule |
| `apps/api/src/modules/suppliers/suppliers.service.ts` | findAll() filter factory_secret=false cho NV CN |
| `apps/api/src/modules/suppliers/suppliers.controller.ts` | Inject + async |
| `apps/api/src/modules/suppliers/suppliers.module.ts` | imports AuthModule |
| `apps/api/src/modules/warehouses/warehouses.service.ts` | findAll() filter user.branchIds |
| `apps/api/src/modules/warehouses/warehouses.controller.ts` | Inject + async |
| `apps/api/src/modules/warehouses/warehouses.module.ts` | imports AuthModule |
| `apps/api/src/modules/manufacturing/manufacturing.controller.ts` | `@RequirePermissions('manufacturing', '*')` ở class level |
| `apps/web/src/components/sidebar.tsx` | MenuGroup interface +`perm`, render check group.perm |
| `apps/web/src/app/(dashboard)/admin/customers/operations/page.tsx` | **NEW** Phase 3 UI cho sếp gán |

### Build status
- ✅ API tsc PASS
- ✅ Web tsc PASS
- Chưa chạy `next build` full — CEO kế thừa nên chạy verify trước deploy

---

## ✅ ĐÃ XONG

### Hôm nay 30/4 (em làm)
1. ✅ Audit KH trùng → 23 cặp SĐT trùng (defer post-pilot, không nghiêm trọng — chi tiết đã ghi)
2. ✅ Day 2 ACL wire (4 module + sidebar) — commit `b5760d7`
3. ✅ Phase 3 UI `/admin/customers/operations` cho sếp gán batch — commit `4e2dd8e`
4. ✅ Phase 1 audit codebase (file `docs/architecture/01-current-state-audit.md` 600 dòng + 4 Mermaid diagrams + 9 critical findings)
5. ✅ 4 file audit/plan offline đêm 29/4: Promotions, Returns, ACL test cases, Backfill SQL
6. ✅ Brief CEO POS App-Script SaaS anti-piracy (file `orchestrator-ceo/briefs/2026-04-30-BRIEF-APPSCRIPT-BACKEND-DEPLOY.md`)
7. ✅ Cleanup VPS 24GB (3 đợt tar+download Mac+rm)
8. ✅ Memory rules update: SKU barcode + n8n Docker không động

---

## ❌ CHƯA LÀM (CEO kế thừa làm tiếp)

### 🔴 GẤP — block pilot HCM 6/5

#### 1. Apply migration 0101 + 0102 trên prod
File `apps/api/src/database/migrations/0101_customer_branches_secret.sql` + `0102_customer_timeline.sql` chưa apply.

**Lệnh paste-ready cho Letri tự gõ trên SSH prod:**

```bash
ssh root@157.10.199.124

# Backup trước
sudo -u postgres pg_dump pos_db > /opt/backup/pre-crm-day2-$(date +%Y%m%d-%H%M%S).sql
ls -lh /opt/backup/pre-crm-day2-*.sql

# Apply 2 migration
cd /opt/pos-system/apps/api && set -a && . ./.env && set +a
psql "$DATABASE_URL" -f /opt/pos-system/apps/api/src/database/migrations/0101_customer_branches_secret.sql
psql "$DATABASE_URL" -f /opt/pos-system/apps/api/src/database/migrations/0102_customer_timeline.sql

# Verify
psql "$DATABASE_URL" -c "\d customer_branches" | grep -E "is_secret|assigned_to_user"
psql "$DATABASE_URL" -c "\d customer_timeline" | head -25
```

⚠️ **NẾU file `0101` và `0102` chưa có trên prod (do branch chưa deploy):** SCP từ Mac trước:
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
scp apps/api/src/database/migrations/0101_customer_branches_secret.sql apps/api/src/database/migrations/0102_customer_timeline.sql root@157.10.199.124:/tmp/
# Rồi trên SSH: psql -f /tmp/0101_*.sql + /tmp/0102_*.sql
```

#### 2. Merge `feat/customer-operations-acl` → `n8n/004-fb-comment-content` + deploy

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git fetch origin
git checkout n8n/004-fb-comment-content
git pull origin n8n/004-fb-comment-content
git merge feat/customer-operations-acl --no-ff -m "merge: CRM Vận hành KH + Wave 1 Day 2 ACL + Phase 3 UI"
git push origin n8n/004-fb-comment-content

# Deploy (Letri tự gõ YES DEPLOY)
cd /Users/letri/Projects/erp-project
./scripts/safe-deploy.sh n8n/004-fb-comment-content
```

#### 3. Chạy 8 test ACL bypass (script đã có)
```bash
# Tạo 3 user test trên prod (Letri ping CEO kế thừa)
# Login → set ENV vars
export API="https://erp.wecha.vn/api"
export ADMIN_TOKEN="..." MANAGER_TOKEN="..." SALES_TOKEN="..."

# Chạy
./scripts/test-acl-bypass.sh
```

Phải PASS 8/8 → mới mở pilot 6/5. FAIL bất kỳ → STOP, fix tiếp.

#### 4. Backfill 14.756 KH `customer_branches`
File `docs/seeds/backfill-customer-branches-options.sql` có 3 option (A/B/C). **Letri chốt option, CEO kế thừa chạy SQL.**
- Option A: Gán hết HCM (1 SQL, 5 phút)
- Option B: Theo source (parse address, 30 phút)
- Option C: Sếp tự gán qua UI Phase 3 (page đã code xong)

### 🟡 P1 — chưa làm (defer hoặc CEO kế thừa làm)

| # | Việc | Effort | File ref |
|---|------|--------|----------|
| 5 | Phase 3 UI **tab Lịch sử 360°** trên `/admin/customers/[id]` | 1-2h | `apps/web/src/app/(dashboard)/admin/customers/[id]/page.tsx` (đã có 5 tabs Thông tin/Vòng đời/NCC/Kho/Lịch sử — tab "Lịch sử" hiện trống, cần render `customer_timeline` + form add note + nút resolve) |
| 6 | **Fix Promotions POS mockFetch** (CRITICAL — block pilot) | 15 phút | `apps/web/src/app/(dashboard)/pos/checkout/page.tsx:142-152` thay `mockFetch` → `apiFetch('/promotions/validate?code=...&amount=...')` |
| 7 | **Fix Returns POS mockFetch** (CRITICAL) | 30-45 phút | `apps/web/src/app/(dashboard)/pos/return/page.tsx:60,141,160` |
| 8 | Backend `promotions.service` increment `used_count` | 30 phút | `apps/api/src/modules/promotions/promotions.service.ts` thêm `incrementUsedCount()` + wire vào `orders.service.create()` |
| 9 | 2 NV pilot HCM tài khoản | Letri chọn tên + email | Em đã có handover [`docs/plans/2026-04-29-NV-PILOT-HANDOVER.md`](../../../docs/plans/2026-04-29-NV-PILOT-HANDOVER.md) |
| 10 | CEO POS App-Script trả lời 7 câu (file `briefs/2026-04-30-BRIEF-APPSCRIPT-BACKEND-DEPLOY.md`) | Letri delegate session khác | Defer post-pilot |

---

## 🛡️ MEMORY RULES BẤT BIẾN — CEO kế thừa PHẢI nhớ

1. ⭐⭐⭐ **KHÔNG động n8n Docker** (`root-n8n-1`, `root-n8n-postgres16-1`) — Facebook + Zalo + sàn TMĐT depend
2. ⭐⭐⭐ **SKU bán hàng = barcode 893xxx** — `TP*` chỉ internal_code SX
3. ⭐⭐⭐ **5 tầng MISA:** Tenant → Company → Database → Branch → Warehouse → Product
4. ⭐⭐⭐ **Letri tự gõ YES DEPLOY** — KHÔNG bypass safe-deploy.sh (cấm expect/heredoc/printf)
5. ⭐⭐⭐ **CSS fix PHẢI commit ngay** sau apply (rule 17)
6. ⭐⭐⭐ **Verify CSS bundle prod TRƯỚC khi báo OK deploy** (rule 19)
7. ⭐⭐⭐ **Backup pg_dump TRƯỚC mỗi deploy có schema change**
8. ⭐⭐ **Letri TIẾNG VIỆT đời thường** — không jargon, ví dụ tiệm/quán
9. ⭐⭐ **CHỈ hỏi Letri 3 loại:** feature mới / bug Letri thấy / xoá data thật

---

## 📊 KẾT QUẢ AUDIT CRITICAL FINDINGS (Phase 1)

File đầy đủ: [`docs/architecture/01-current-state-audit.md`](../../../docs/architecture/01-current-state-audit.md)

### 9 Critical (block pilot)
1. **C1 BranchAclService DEAD CODE** → ✅ ĐÃ FIX hôm nay (Day 2 wire)
2. **C2 Manufacturing controller thiếu @RequirePermissions** → ✅ ĐÃ FIX
3. **C3 products.service không filter is_for_sale theo role** → ✅ ĐÃ FIX
4. **C4 suppliers.service không filter factory_secret** → ✅ ĐÃ FIX
5. **C5 inventory/warehouses không filter user_branches** → ✅ ĐÃ FIX (warehouses)
6. **C6 POS checkout mockFetch voucher** → ❌ CHƯA — CEO kế thừa fix #6
7. **C7 POS return mockFetch** → ❌ CHƯA — CEO kế thừa fix #7
8. **C8 Test coverage 2 file** → defer post-BLITZ
9. **C9 Race condition inventory_stock UPDATE** → cần spot-read confirm

### 14 Warning (defer post-pilot)
- 22 indexes / 216 tables = 10% (cần add 100+)
- 76/82 schemas thiếu deleted_at
- 9 schemas thiếu tenant_id
- 10 file dùng raw SQL `sql\`` template (audit injection)
- 0 @Cron decorators
- 20+ file .bak chưa dọn
- ...

---

## 🎯 ĐỀ XUẤT THỨ TỰ CEO KẾ THỪA LÀM

### Sáng 1/5 (ưu tiên cao nhất)
1. ✅ Apply migration 0101+0102 prod (15 phút, Letri tự gõ)
2. ✅ Merge `feat/customer-operations-acl` → `n8n/004` (5 phút)
3. ✅ safe-deploy.sh (10 phút, Letri tự gõ YES DEPLOY)
4. ✅ Verify smoke: `/api/health` 200, `/admin/products` 200, `/admin/customers/operations` 200
5. ✅ Fix bug Promotions + Returns mockFetch (1h, CEO kế thừa code + deploy lần 2)

### Trưa 1/5
6. ✅ Letri quyết option backfill 14.756 KH (A/B/C) → CEO kế thừa chạy SQL
7. ✅ Tạo 3 tài khoản test (admin/manager-hcm/sales-hcm)
8. ✅ Chạy 8 test ACL bypass

### Chiều 1/5 → 5/5
9. ✅ Phase 3 UI tab Lịch sử 360° (1-2h)
10. ✅ Letri chốt 2 NV pilot HCM
11. ✅ Letri smoke test role NV CN 30 phút
12. ✅ Cuối 5/5: quyết MỞ pilot 6/5 hay DELAY

### Sáng 6/5
🚀 **PILOT HCM TUẦN 2 BẮT ĐẦU**

---

## 📁 5 FILE CEO KẾ THỪA PHẢI ĐỌC (theo thứ tự)

1. **`MEMORY.md`** — `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` (auto-load)
2. **File này** — `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CRM-20260430-EOD.md` ⭐
3. **Phase 1 audit** — `docs/architecture/01-current-state-audit.md` (600 dòng technical)
4. **Đợt 1 plan** — `docs/plans/2026-04-29-DOT-1-PRE-PILOT-PLAN.md`
5. **TASK_LOG** — `orchestrator-ceo/TASK_LOG.md` (xem 4 entry mới `[OPUS#1]` 29-30/4)

---

## 📋 SNIPPET PASTE OPUS KẾ THỪA

```
Bạn là Opus CEO orchestrator session 1/5/2026 — kế thừa từ Opus CRM session 30/4 EOD.

ĐỌC 5 FILE THEO THỨ TỰ:
1. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CRM-20260430-EOD.md
3. /Users/letri/Projects/erp-project/docs/architecture/01-current-state-audit.md
4. /Users/letri/Projects/erp-project/docs/plans/2026-04-29-DOT-1-PRE-PILOT-PLAN.md
5. /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md

VERIFY trạng thái:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health

TRẠNG THÁI 30/4 EOD:
- Branch feat/customer-operations-acl push origin với 7 commits đã code
  (Day 1 Wave 1 deployed prod 29/4 đêm + Day 2 Wave 1 + CRM Vận hành chưa deploy)
- Migration 0101+0102 chờ apply prod (file đã có local)
- Phase 3 UI /admin/customers/operations đã code (4e2dd8e)
- 8 test ACL script ready ở scripts/test-acl-bypass.sh

ƯU TIÊN P0 sáng 1/5:
1. Apply migration 0101+0102 prod (Letri YES BACKUP)
2. Merge feat/customer-operations-acl → n8n/004
3. safe-deploy.sh (Letri YES DEPLOY)
4. Smoke test 8 ACL bypass
5. Fix bug Promotions + Returns mockFetch (block pilot)
6. Backfill 14.756 KH (Letri quyết A/B/C)

KHÔNG ĐƯỢC:
- Bypass YES DEPLOY (cấm expect/heredoc)
- Động Docker n8n container
- Đụng main branch
- Hard delete data prod (đã defer xong cleanup hôm 29/4)

20+ RULE BẤT BIẾN xem MEMORY.md.
Letri = lehuutri@vuaantoan.com (KHÔNG phải passionlinkvn)
Tenant 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f
```

---

## 💰 Token + Status

Session 30/4 (Opus CRM): dùng **~95% token quota** spread:
- Đêm 29/4: setup migration + cleanup + audit promotions/returns + ACL test cases + backfill SQL + brief AppScript
- Sáng 30/4: cleanup VPS 24GB + Phase 1 audit codebase 600 dòng + 4 Mermaid
- Trưa 30/4: Day 2 ACL wire 4 module + sidebar + Phase 3 UI

7 commit push origin sạch sẽ. 0 deploy hôm nay (em chỉ apply migration 0095 sáng + cleanup data đêm 29/4 — đều SUCCESS với verify).

**Đợt cuối em làm:** Day 2 ACL + Phase 3 UI commit b5760d7 + 4e2dd8e (push origin/feat/customer-operations-acl) — chưa merge n8n/004, chưa deploy.

---

**Trạng thái:** Hệ thống prod LIVE ổn định với data đêm 29/4 cleanup. CEO kế thừa làm tiếp 4 việc P0 sáng 1/5 → mở pilot 6/5 đúng plan.

**End of handover** — Opus CRM session 30/4 EOD.
