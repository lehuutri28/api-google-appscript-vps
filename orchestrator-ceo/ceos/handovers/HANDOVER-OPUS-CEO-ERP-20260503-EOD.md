# 🔄 HANDOVER OPUS CEO ERP — 3/5/2026 EOD

> **CEO kế thừa: ĐỌC FILE NÀY + 4 FILE RULES TỐI THƯỢNG TRƯỚC khi action.**
> Session Opus CEO ERP 1-3/5 vượt 80% token quota → bàn giao session mới.

---

═══════════════════════════════════════════════════════════════════
TRƯỚC KHI ACTION GÌ — ĐỌC 4 FILE NÀY (BẮT BUỘC, KHÔNG SKIP):
═══════════════════════════════════════════════════════════════════
1. `/Users/letri/Projects/erp-project/CLAUDE.md` — Mục lục + 5 nguyên tắc nền + tech stack PINNED
2. `/Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md` — Bảng "AI lưu cái gì, ở đâu"
3. `/Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md` — 15 nguyên tắc bất khả xâm phạm
4. `/Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md` — RULE LƯU FILE TỐI THƯỢNG (mới 3/5)

Đọc thêm theo task:
- Branch/commit/PR → `.claude/rules/07-git-workflow.md` (chuẩn `feature/<scope>-<topic>` | `fix/<scope>-<bug>`)
- Schema/migration → `.claude/rules/03-database-drizzle.md`
- Multi-tenant → `.claude/rules/02-multi-tenant.md`
- Auth/payment → `.claude/rules/01-security.md`
- Frontend → `.claude/rules/05-frontend.md`

═══════════════════════════════════════════════════════════════════
4 FILE KẾ THỪA SESSION OPUS CEO ERP:
═══════════════════════════════════════════════════════════════════
1. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` — auto-load
2. File này — `HANDOVER-OPUS-CEO-ERP-20260503-EOD.md`
3. `orchestrator-ceo/TASK_LOG.md` — grep entries `[OPUS-CEO-ERP]` + `[CEO_PHACHE]` + `[CPOS-V4]` 24h gần
4. Handover trước: `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CRM-20260430-EOD.md`

---

## 🎯 TRẠNG THÁI HIỆN TẠI

### Production (verified 3/5 12:42 — sau deploy 6 lần hôm nay)
- **Domain:** https://erp.wecha.vn
- **Branch deploy mới nhất:** `n8n/005-wecha-pos-zalo-keypos` (đã merge cả ACL Day 2 + Phase 3 UI + 5 commit em hôm nay)
- **Tenant:** `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f` (Vua An Toàn)
- **Letri user:** `lehuutri@vuaantoan.com` `913984e4-606b-4673-921a-b221ae5b1455` scope='all'

### Migration đã apply prod
| # | Tên | Khi |
|---|-----|-----|
| 0001-0094 | Wave 1+2 | trước 28/4 |
| 0095 | product_audit_log | 29/4 sáng |
| 0096-0098 | branches.is_factory + suppliers.scope/factory_secret | 29/4 đêm |
| 0101-0102 | customer_branches.is_secret + customer_timeline | 2/5 sáng |
| 0103 (refund_requests) | **CHƯA tạo — task em đang dở** |  |

### Code commit đã prod hôm nay 3/5

Trên `n8n/005-wecha-pos-zalo-keypos`:
| Commit | Việc |
|--------|------|
| `b5061cb` | fix admin scope='all' filter 0 KH + add menu Thiết lập KH |
| `6a0dfdb` | feat báo cáo phân bổ KH (allocation report widget) |
| `f0a0ec2` | fix page customers respect chi nhánh đang chọn ở header |
| `13d3a9b` | feat auto-assign CN + birthday widget Phase A |
| `ea2df60` | template chúc sinh nhật có 2 mã KM (BIRTHDAY-TRA + BIRTHDAY-COURSE) |
| `9d3c55a` | endpoint `/auth/service-token` mint+rotate + AdminGuard |
| `646217b` | endpoint `/public/customers/lookup` + ServiceTokenGuard chống leak 8 PII |
| `0a62e78` | 5 page POS bỏ mock data, hiện empty thật |
| `52d5817` | NMVAT banner đúng business — 5 KH B2B hợp lệ (PL* + KH_AV) |
| `fd420cf` | CRM Dashboard load đúng total + filter chi nhánh |

### Branch root erp-project đã commit (chưa push origin)
- **`chore/mandate-rule-luu-file-2026-05-02`** — MANDATE + HANDOVER-PROTOCOL update RULE LƯU FILE + 2 lessons-learned (07 + 08) + audit MD bulk + SQL skeleton service account + INDEX update
- **`feat/c12-webphache-onboarding-docs`** — brief phache + script test-phache-endpoints.sh (9 cảnh chống hacker) + brief NMVAT 5 KH

---

## ✅ HOÀN THÀNH SESSION 1-3/5

### Block 1 — Deploy Day 2 ACL + CRM (DONE)
- Migration 0101+0102 apply prod ✅
- Merge feat/customer-operations-acl → n8n/005 ✅
- safe-deploy.sh thành công 6 lần hôm nay ✅

### Block 3 — POS pilot fix (DONE)
- POS voucher applyVoucher → API `/promotions/validate` thật ✅
- POS return mockFetch → API `/orders + /returns` thật ✅
- BE `incrementUsedCount` + wire `orders.create.promotionCode` ✅
- 5 POS page (`bill, data-management, history, devices, combo`) bỏ mock ✅

### Block 5 — Tab Lịch sử 360° (DONE)
- Tab thứ 5 "Lịch sử 360°" trên `/admin/customers/[id]` ✅
- Wire `/customers/:id/interactions` GET + POST + resolve ✅

### C9 race condition oversell (DONE — Letri chốt cách A)
- Thêm `WHERE quantity::numeric >= ${qty}` vào UPDATE inventory_stock ✅
- Throw BadRequestException nếu không đủ tồn ✅

### Báo cáo phân bổ KH (DONE)
- BE `customers.service.getAllocationStats(tenantId)` ✅
- FE `<CustomerAllocationReport>` collapsible widget ✅
- Banner xanh INFO NMVAT (sau Letri 3/5 đính chính business) ✅

### Birthday widget Phase A (DONE)
- BE `getBirthdaysToday` thêm `greetedToday` flag ✅
- BE `greetBirthday(customerId, channel)` ✅
- FE `<BirthdayWidget>` modal copy template + nút gửi 4 kênh ✅
- Template lời chúc có 2 mã KM (BIRTHDAY-TRA 5% + BIRTHDAY-COURSE 10%) ✅
- SQL tạo 2 promotion: `docs/seeds/2026-05-02-create-birthday-promotions.sql` ✅

### Auto-assign CN cho KH mới qua POS (DONE)
- `customers.service.create(actor)` tự INSERT customer_branches nếu NV CN tạo ✅
- Admin scope='all' KHÔNG auto-assign (intent: admin tạo KH chung) ✅

### Phache integration code (DONE — chưa cấp JWT thực tế)
- Endpoint `/auth/service-token` mint TTL 30d + AdminGuard ✅
- Endpoint `/auth/service-token/rotate` (phache tự rotate) ✅
- Endpoint `/public/customers/lookup` ServiceTokenGuard ẩn 8 PII ✅
- Verify Blocker 1 `/courses/available` PASS (đã filter tenantId+branchId) ✅
- Fix Blocker 2 `/customers?search=` bằng endpoint riêng ✅
- SQL skeleton tạo `service-phache@vuaantoan.com` ✅
- Script test 9 cảnh chống hacker `scripts/test-phache-endpoints.sh` ✅

### Filter chi nhánh trên page list KH (DONE)
- Page `/admin/customers` import useDatabase đọc activeBranchId ✅
- Dropdown filter "📍 Tất cả CN / ⚠ Chưa gán / từng CN" ✅
- BE `customers.findAll` thêm param `unassigned=1` ✅

### Documentation (DONE)
- 5 brief MD đúng IA (paste-ready cho CEO khác)
- 4 audit MD: ACL test script + bulk misplaced files + 2 lessons-learned IA + branch naming
- Memory rule mới: `project_nmvat_only_5_b2b_customers.md`
- Update MANDATE + HANDOVER-PROTOCOL với RULE LƯU FILE TỐI THƯỢNG

---

## ⏳ IN-FLIGHT (CEO kế thừa làm tiếp)

### 1. 🔴 GẤP — Code refund_requests Phase 1 (deadline 19/5)

**Trigger:** TASK_LOG entry `[CEO_PHACHE] [REQUEST_OPUS_ERP] [ID: PHACHE-REFUND-WORKFLOW]` ngày 3/5.

**Letri 3/5 chốt Phase 1 trước (em đang dở):**
- Migration `0103_refund_requests.sql` — bảng refund_requests (id, tenant_id, enrollment_id, learner_id, amount, reason, status, refund_method, refund_account, requested_at, approved_by/at, refunded_at, notes, attachments)
- 3 endpoint: `POST /customer-lms/refunds/request` + `GET /customer-lms/refunds/list?status=pending` + `POST /customer-lms/refunds/:id/approve`
- UI sếp `/admin/customer-lms/refunds` list + duyệt thủ công
- NV chuyển tiền **TAY** (manual transfer, mark refunded)

**Phase 2 (defer 1 tháng):** tích hợp VNPay/MoMo auto refund.

**Effort:** 3-5 ngày. **Em mới bắt đầu, chưa code dòng nào.**

### 2. 🟡 Mở rộng JWT phache thêm 3 perm

**Trigger:** TASK_LOG `[PHACHE-WIKI-TO-ERP-MIGRATION]` 3/5.

**Letri 3/5 OK em mở rộng JWT phache thêm 3 perm:**
- `customer_lms.courses.read`
- `customer_lms.cohorts.read`
- `customer_lms.enrollments.create`

**Cách làm:** Update SQL seed `docs/seeds/2026-05-12-create-service-account-phache.sql` Bước 1 — thêm 3 perm vào `roles.permissions` JSONB:

```sql
'["customers.view","customer_crm.interactions.write","courses.available.read",
"customer_lms.courses.read","customer_lms.cohorts.read","customer_lms.enrollments.create"]'::jsonb
```

CEO Phache sẽ wire phache.com.vn vào 18 module `/admin/customer-lms/*` có sẵn (KHÔNG build 17 API mới).

### 3. ⏳ Backfill 14.756 KH theo tỉnh (chờ Letri trả file xlsx)

- Brief Claude xlsx đầy đủ ở `orchestrator-ceo/briefs/2026-05-02-BRIEF-CLAUDE-XLSX-PHAN-KH-THEO-TINH.md`
- Letri đang paste sang session Claude xlsx khác (đã update rule NMVAT 5 KH)
- Khi anh trả file `customer_branches_backfill.xlsx` → CEO kế thừa chạy SQL `docs/seeds/import-customer-branches-from-xlsx.sql`

### 4. 🟢 Push 2 branch root erp-project (chưa push origin)

- `chore/mandate-rule-luu-file-2026-05-02` — 5 commit (rule + lessons + brief + SQL + audit)
- `feat/c12-webphache-onboarding-docs` — 4 commit (brief phache + script test)

Letri paste:
```bash
cd /Users/letri/Projects/erp-project
git push -u origin chore/mandate-rule-luu-file-2026-05-02
git push -u origin feat/c12-webphache-onboarding-docs
```

---

## 👔 PENDING LETRI

| # | Việc | Khi |
|---|------|-----|
| 1 | Pilot HCM go-live + soak | 6-11/5 |
| 2 | Apply 2 SQL promotion BIRTHDAY (replace UUID category trà/khoá học thật) | sau 11/5 |
| 3 | Trả file `customer_branches_backfill.xlsx` từ Claude xlsx | bất kỳ |
| 4 | Forward 2 brief CPOS-V4 sang CEO C9 (FE landing) + C11 (n8n Telegram) | bất kỳ |
| 5 | Cấp JWT phache (em đã có spec + script test 9 cảnh) | 12/5 |
| 6 | Letri trả 9 câu hỏi strategy CEO Phache (defer trong handover phache) | bất kỳ |

---

## 👥 TRẠNG THÁI 11 CEO

| CEO | Đang làm | Pending |
|-----|----------|---------|
| Opus orchestrator | Letri điều phối | — |
| **C12 Phache** | Wait pilot HCM, Wait JWT 12/5 | Em cấp JWT (DONE code, cần Letri SSH) |
| **C11 N8N** | Đang dev wf-41 zalo-chat-history | Phối hợp Phase B birthday cron + brief Telegram alert (CPOS-V4) |
| **CPOS-V4** | Backend autopay đã prod | Cần CEO C9 FE landing + CEO C11 Telegram alert |
| C9 UX/UI | Active | Brief FE landing CPOS-V4 chờ Letri forward |
| C1-C8 | Inactive sau Wave 2 | — |

---

## 🛡️ QUYẾT ĐỊNH KIẾN TRÚC SESSION NÀY

1. **NMVAT chỉ 5 KH B2B** (Letri 3/5) — memory rule mới `project_nmvat_only_5_b2b_customers.md`
2. **Service account JWT pattern** — kind='service' claim, label, mintedBy, TTL clamp 1-365d, AdminGuard mint, ServiceTokenGuard verify, /public/customers/lookup riêng để chống PII leak
3. **Auto-assign CN khi NV tạo KH qua POS** — admin KHÔNG tự gán (admin tạo KH chung)
4. **C9 race condition cách A** — WHERE quantity >= qty + throw, KHÔNG wrap transaction toàn bộ create()
5. **Branch git phải theo Rule 07** — Opus session trước đẩy nhiều scope vào n8n/005 = SAI (lessons 08 ghi)
6. **Rule lưu file MD tối thượng** — đọc CLAUDE.md + IA + rule 00 + MANDATE TRƯỚC khi tạo file (lessons 07)

---

## 🚨 GOTCHA / WARNINGS

1. **pos-system git tự switch branch** sau cwd reset — verify `git branch --show-current` TRƯỚC commit. Pattern em gặp 5+ lần session này.
2. **Branch `n8n/005-wecha-pos-zalo-keypos`** chứa LẪN code n8n + ACL + CRM + POS + service-token. Khó rollback selective. Lessons 08.
3. **Birthday cron 7h sáng** Phase B chờ CEO C11 build n8n workflow Zalo OA. Em chỉ DRAFT spec trong brief, KHÔNG code cron NestJS.
4. **Refund auto VNPay/MoMo defer** — Phase 1 em làm dở, NV chuyển tay trước, tự động sau 1 tháng.
5. **22 KH NMVAT cleanup** — KHÔNG cần làm vì Letri 3/5 làm rõ NMVAT có 5 KH hợp lệ. Banner đã đổi xanh INFO. Defer query verify list KH thật trừ khi Letri yêu cầu.
6. **Migration 0103** chưa tạo — đặt số 0103 cho `refund_requests` để tránh conflict (memory rule 54 migration coordination).

---

## 💰 Token + Status

Session 1-3/5 dùng **~85% token quota** spread:
- 1/5: kế thừa Opus CRM 30/4, audit + verify + fix bug admin scope filter 0 KH
- 2/5: Block 3 + 5 + C9 + báo cáo phân bổ + auto-assign + birthday widget
- 3/5: phache JWT + lookup + 5 POS page bỏ mock + NMVAT đúng business + lessons + 6 deploy

**Commit count:** 10 commit prod n8n/005 (deploy ~ 6 lần) + 9 commit docs root (chưa push)
**Lessons-learned:** 2 (07 IA naming + 08 branch naming)
**Memory rules:** 1 mới (NMVAT 5 KH)
**Brief docs:** 5 MD (Claude xlsx, phache redesign, phache JWT, n8n Telegram, FE landing)

---

## 📋 SNIPPET PASTE OPUS KẾ THỪA SESSION SAU

```
Bạn là Opus CEO orchestrator session ngày X — kế thừa từ Opus CEO ERP 3/5/2026 EOD.

ĐỌC TRƯỚC (4 file rules tối thượng + 4 file kế thừa):

1. /Users/letri/Projects/erp-project/CLAUDE.md
2. /Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md
3. /Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md
4. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
5. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
6. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CEO-ERP-20260503-EOD.md
7. /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md (grep 24h gần)
8. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CRM-20260430-EOD.md

VERIFY trạng thái:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health

ƯU TIÊN P0 (theo deadline):
1. Code refund_requests Phase 1 — TRƯỚC 19/5 (3-5 ngày)
2. Update SQL seed phache thêm 3 perm customer_lms.* — defer cùng deploy 12/5
3. Cấp JWT phache (Letri SSH) — 12/5 sau pilot HCM ổn
4. Pilot HCM 6-11/5 — Letri chủ lực, em standby fix bug
5. Push 2 branch chore + feat/c12 lên origin (Letri paste lệnh)

KHÔNG ĐƯỢC:
- Bypass YES DEPLOY (rule 13)
- Động Docker n8n container (rule 57)
- Hard delete data prod
- Đụng main branch
- Paste password/secret rõ trong chat (rule 2)
- Tạo file MD KHÔNG đọc IA trước (rule 15 + lessons 07)
- Push code khác scope vào branch n8n/005 (Rule 07 + lessons 08)

Letri = lehuutri@vuaantoan.com (KHÔNG passionlinkvn).
Tenant 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f.
```

---

**End of handover** — Opus CEO ERP session 1-3/5/2026 EOD.
