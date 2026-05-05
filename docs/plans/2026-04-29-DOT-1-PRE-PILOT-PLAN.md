# 🚦 KẾ HOẠCH ĐỢT 1 — PRE-PILOT (29/4 đêm → 5/5)

**Mục tiêu:** Đến ngày **6/5** chi nhánh HCM bán được trên ERP **không lộ thông tin nhà máy**.

**Người tham gia:**
- Em (Opus session CRM hiện tại) — chủ lực
- Opus session khác (Wave 1 Factory ACL) — làm BranchAclService Day 2
- Letri (CEO) — duyệt deploy + chọn 2 NV pilot + quyết logic backfill

**Tiêu chí pass Đợt 1:**
- ✅ 8 test ACL pass
- ✅ Sếp gán xong 14.756 KH vào CN qua UI
- ✅ 2 NV pilot có tài khoản + handover
- ✅ Letri thử login role NV CN 30 phút → confirm an toàn

**Tiêu chí fail (KHÔNG mở pilot):**
- ❌ NV CN thấy được module SX / NL bí mật / NCC nhà máy / giá vốn
- ❌ NV CN HCM thấy KH của CN khác

---

## 📅 GANTT 7 ngày

```
Ngày     │ 30/4   1/5    2/5    3/5    4/5    5/5    6/5
─────────┼─────────────────────────────────────────────────
T1 Day 2 │ ████████░░                                  │ → Opus session khác
T2 CRM   │ ████████████░░                              │ → Em
T3 Bfill │       ███                                    │ → Letri quyết → em SQL
T4 Promo │           ████░░                            │ → Em
T5 Retn  │             ██                              │ → Em
T6 Test  │                  ██████                     │ → Em
T7 Acct  │                       ████                  │ → Letri ping → em tạo
─────────┼─────────────────────────────────────────────────
                                              PILOT START 6/5 ✅
```

Việc song song được tối đa 3 luồng: T1 (Opus khác) | T2-T4-T5 (em) | T3 (Letri quyết).

---

## 📋 7 việc chi tiết

### 🔴 T1 — Wave 1 Day 2: BranchAclService wire 4 module

**Người làm:** Opus session khác (đang track factory ACL).
**Branch:** `feat/factory-acl-defense`.
**Effort:** 3-4 giờ.
**Brief đầy đủ:** [`orchestrator-ceo/TASK_LOG.md`](../../orchestrator-ceo/TASK_LOG.md) entry `[OPUS#1] [GIAO_VIEC] [ID: OPUS1-BRIEF-OPUS2-DAY2-WIRE-ACL]`.

**Việc cụ thể (B2.1 → B2.7):**

| Sub | Module | Việc |
|-----|--------|------|
| B2.1 | `products` | Filter theo `is_factory_only` role + scope. Ẩn cột `costPrice` cho NV không có perm `manufacturing.cost.view` |
| B2.2 | `suppliers` | Filter `factory_secret=false` cho NV CN, ẩn 40 NCC bí mật |
| B2.3 | `inventory` + `warehouses` | Filter theo `user_branches`, verify header `X-Database-Id` không giả mạo |
| B2.4 | `manufacturing` controller (8 route) | Add `@RequirePermissions` (hiện chỉ có JwtAuthGuard) |
| B2.5 | `sidebar.tsx` | Conditional render group "Sản xuất" — chỉ cho `is_factory_only` role hoặc Production Manager/Admin/Giám đốc |
| B2.6 | JWT flatten | Roles+perms vào payload (defer P2 nếu thiếu giờ) |
| B2.7 | Audit log access | Mỗi truy cập NMVAT/NCC bí mật ghi `warehouse_access_log` |

**Pre-requisite:**
- Migration 0096-0098 đã apply prod ✅ (làm tối 29/4)

**Acceptance criteria (Opus session khác phải confirm):**
- 8 test case PASS (xem T6)
- Build/typecheck PASS
- Branch push origin để em review chéo

**Risk:**
- 🟡 Conflict với customers.service mà em đang sửa (em đã wire ACL 3 lớp). Cần align pattern `actor: {userId, branchIds, isManager, scope}`.
- 🟡 JWT flatten lớn → token size tăng. Test với Letri (8 role × 152 perm).

**Rollback:** `git revert` commit Day 2 → restart pos-api. Migration 0096-0098 KHÔNG cần rollback (Day 2 chỉ code wire).

---

### 🔴 T2 — CRM Vận hành KH Phase 3 UI

**Người làm:** Em.
**Branch:** `feat/customer-operations-acl` (đã có BE).
**Effort:** 2-3 giờ.

**Việc cụ thể:**

#### T2.1 — Apply 2 migration 0101+0102 trên prod (15 phút)
- Backup pg_dump
- Apply 0101 (`ALTER customer_branches`)
- Apply 0102 (`CREATE customer_timeline`)
- Verify schema

#### T2.2 — UI `/admin/customers/operations` (2 giờ)
Trang MỚI cho sếp/Letri dùng (ẩn khỏi NV qua sidebar).

UI gồm:
- Header: số liệu (14.756 KH, X chưa gán CN, Y đã bí mật)
- Filter: chưa gán / source / classification / search
- Table với checkbox multi-select (page 50/lần)
- Action panel khi tick:
  - Multi-select N KH → chọn 1-N CN (dropdown 5 CN: NMVAT/HCM/HN/DN/CT)
  - Toggle "Bí mật" + textarea lý do
  - Dropdown "Gán cho NV cụ thể" (optional, list user role NV CN)
  - Nút "Gán" → POST `/customers/bulk-assign-branches`
- Bulk Excel import (defer P2 nếu thiếu giờ): cột `customer_phone` + `branch_codes` + `is_secret` + `assigned_to_email`

#### T2.3 — UI tab "Lịch sử 360°" trên `/admin/customers/[id]` (1 giờ)
- Add tab "Lịch sử" cạnh tab "Đơn hàng" hiện có
- Timeline list theo `created_at DESC`, icon theo `interaction_type`
- Form add note nhanh ở đầu (textarea + nút "Lưu note")
- Filter type / status / search nội dung
- Nút "Đánh dấu đã giải quyết" cho complaint mở (status=open)

**Pre-requisite:**
- T2.1 apply migration trước T2.2/T2.3
- Letri YES BACKUP + YES DEPLOY khi apply

**Acceptance criteria:**
- Sếp login Letri scope=all → vào `/admin/customers/operations` → multi-select 10 KH → assign HCM → 10 row vào `customer_branches`
- Vào `/admin/customers/[id]` tab Lịch sử → add 1 note "Test 29/4" → refresh thấy note
- NV CN HCM login → KHÔNG thấy menu "Vận hành KH" trong sidebar
- NV CN HCM gọi `/customers/bulk-assign-branches` → 403

**Risk:**
- 🟢 LOW — chỉ FE + endpoint BE đã code+test typecheck

**Rollback:** sidebar ẩn entry `/admin/customers/operations`, code FE giữ trên git nhưng không truy cập được.

---

### 🟡 T3 — Backfill 14.756 KH `customer_branches`

**Người làm:** Letri quyết logic → em chạy SQL.
**Effort:** 5-30 phút (tuỳ option).

**3 option Letri chọn:**

#### Option A — Gán hết về HCM tạm (5 phút, an toàn nhất)
```sql
INSERT INTO customer_branches (tenant_id, customer_id, branch_id, assignment_source)
SELECT
  tenant_id,
  id,
  'f01dc863-4911-478b-beea-55c596f2eda4'::uuid AS branch_id,  -- HCM
  'all_branches_default'
FROM customers
WHERE is_active = 'true' AND tenant_id = '2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f'
ON CONFLICT (tenant_id, customer_id, branch_id) DO NOTHING;
```

#### Option B — Theo `source` (30 phút)
- `shopee/lazada/tiki/zalo/facebook/google/tiktok` → KH online → gán cả 4 CN bán
- `walk_in` → cần `address` parse → CN gần nhất (HCM mặc định nếu parse fail)
- `school` → Passion Link... nhưng không còn CSDL TTDT → gán HCM
- `referral` + NULL → HCM mặc định

#### Option C — Sếp tự gán qua UI Phase 3 (0 phút auto, manual time tuỳ sếp)
- Sau khi T2.2 deploy → sếp ngồi multi-select gán batch
- Mất nhiều thời gian sếp nhưng chính xác nhất

**Em đề xuất Option C** + Option A backup cho 8.000 KH `source=NULL` để đỡ work cho sếp.

**Acceptance:** sau backfill, NV CN HCM login → thấy được KH (số tuỳ option).

**Risk:** 🟢 LOW (idempotent ON CONFLICT DO NOTHING).

**Rollback:** `DELETE FROM customer_branches WHERE assignment_source = 'all_branches_default'` nếu cần.

---

### 🟡 T4 — Audit Khuyến mãi (Promotions)

**Người làm:** Em.
**Effort:** 1-2 giờ.

**Việc:**
- Đọc code `apps/api/src/modules/promotions/`
- Đọc page `apps/web/src/app/(dashboard)/admin/promotions/page.tsx`
- Test workflow POS: tạo đơn → áp KM → xem giá có giảm đúng
- Flag bug nếu có trong file [`docs/audits/2026-04-30-promotions-audit.md`](../audits/) (em viết)
- Fix bug LOW priority. Bug HIGH → block pilot

**Acceptance:** POS apply KM → giá đơn giảm đúng + audit log đầy đủ.

**Risk:** 🟢 audit only, không động prod.

---

### 🟡 T5 — Smoke test Đổi/Trả (Returns)

**Người làm:** Em.
**Effort:** 1 giờ.

**Việc:**
- Đọc code `apps/api/src/modules/returns/`
- Smoke test workflow: tạo đơn → return 1 SP → check tồn kho cộng lại
- Flag bug nếu có

**Acceptance:** Pilot HCM test return được 1 đơn không lỗi.

---

### 🟡 T6 — 8 test ACL bypass

**Người làm:** Em.
**Effort:** 2 giờ.

**Pre-requisite:** T1 Day 2 phải xong và deploy.

**8 test:**

| # | Test | Method |
|---|------|--------|
| 1 | NV CN thấy module SX | curl `/api/manufacturing/orders` với JWT NV CN → expect 403 |
| 2 | NV CN thấy NL bí mật | curl `/api/products?lifecycleStatus=active` → assert no row có `is_for_production=true, is_for_sale=false` |
| 3 | NV CN thấy NCC bí mật | curl `/api/suppliers` → assert no row có `factory_secret=true` |
| 4 | NV CN thấy giá vốn | response `costPrice` phải null |
| 5 | NV CN HCM thấy kho CN khác | curl `/api/warehouses` → chỉ HCM warehouses |
| 6 | Bypass header `X-Database-Id` | curl với header sai → expect 403 |
| 7 | Sidebar NV CN có group SX | render kiểm presence "Sản xuất" link → expect false |
| 8 | Audit log truy cập NL bí mật | manager+ truy cập NL → 1 row vào `warehouse_access_log` |

Em viết script `scripts/test-acl-bypass.sh` (đã có trong roadmap audit của em).

**Acceptance:** 8/8 PASS.

**Stop condition:** Bất kỳ test nào FAIL → KHÔNG mở pilot, escalate Letri.

---

### 🟢 T7 — Tài khoản test + handover NV pilot

**Người làm:** Letri chọn → em tạo account.
**Effort:** 30 phút.

**Việc:**
1. Letri ping em 2 NV HCM thật (tên + email + SĐT)
2. Em tạo 3 user prod:
   - 1 quản lý CN HCM với role "Quản lý chi nhánh" (22 perms, đã seed)
   - 1 NV bán hàng HCM với role "Nhân viên chi nhánh" (8 perms, đã seed)
   - (Backup) 1 user test "manager-test@vuaantoan.com" cho Letri smoke test
3. Mỗi user gán `user_branches.branch_id = HCM` (`f01dc863-...`)
4. Generate password tạm + Letri gửi Zalo cho 2 NV
5. NV pilot đăng nhập đổi password ngay
6. Letri share file [`docs/plans/2026-04-29-NV-PILOT-HANDOVER.md`](./2026-04-29-NV-PILOT-HANDOVER.md) cho 2 NV đọc

**Acceptance:** 2 NV login thành công, đổi password OK.

---

## 🔄 Dependencies

```
T1 Day 2 ──────────────────────────► T6 ─────► PILOT
         (cần deploy trước test)
T2.1 ──► T2.2 ──► T2.3 ────────────►
                  ↓
         T3 (sếp dùng UI gán) ─────►
                  ↓
                  T7
T4, T5 (parallel, không block) ────►
```

T1 và T2 chạy parallel (branch khác nhau). T6 phải đợi cả T1+T2 deploy.

---

## 🚦 Daily checklist

### Ngày 30/4 (mai)
- [ ] Sáng: Letri duyệt deploy `fix/customers-pagination` → em chạy → smoke test
- [ ] Sáng: Letri ping Opus session khác làm Day 2 (tham chiếu TASK_LOG)
- [ ] Trưa: Letri quyết logic backfill (A/B/C)
- [ ] Chiều: Em apply migration 0101+0102 + deploy `feat/customer-operations-acl`
- [ ] Tối: Em start UI `/admin/customers/operations` (T2.2)

### Ngày 1/5
- [ ] Em làm xong UI Vận hành KH (T2.2 + T2.3)
- [ ] Opus session khác xong Day 2.1-2.3 (products+suppliers+inventory)
- [ ] Letri test Option C: vào UI Vận hành gán 100 KH thử → ok hay khó dùng

### Ngày 2/5
- [ ] Opus session khác xong Day 2.4-2.5 (manufacturing + sidebar)
- [ ] Em audit Promotions (T4)

### Ngày 3/5
- [ ] Opus session khác deploy Day 2 (Letri YES DEPLOY)
- [ ] Em smoke test Returns (T5)

### Ngày 4/5
- [ ] Em chạy 8 test ACL (T6)
- [ ] Letri ping 2 NV pilot HCM
- [ ] Em tạo 3 tài khoản (T7)

### Ngày 5/5
- [ ] Letri tự login role NV CN 30 phút smoke test
- [ ] 2 NV pilot login đổi pass + đọc handover
- [ ] Cuối ngày: Letri quyết MỞ pilot 6/5 hoặc DELAY

### Ngày 6/5 (Tuần 2 bắt đầu)
- [ ] 2 NV HCM bán đơn thật đầu tiên 🎉

---

## 🛡️ Stop conditions (DỪNG ngay nếu)

1. **T6 test bất kỳ FAIL** → escalate Letri, fix trước khi tiếp
2. **T1 Day 2 deploy gây lỗi prod** → rollback ngay, backup `pre-acl-day1` an toàn
3. **Letri thử login NV CN thấy lộ thông tin nhà máy** → DELAY pilot
4. **Backfill T3 sai logic** → `DELETE FROM customer_branches WHERE assignment_source='all_branches_default'`
5. **Migration 0101/0102 fail** → file `_down.sql` đã có, rollback đơn giản

---

## 🚨 3 nút khoá đỏ (đã có ở [`PILOT-ROLLOUT-PLAN.md`](./2026-04-29-PILOT-ROLLOUT-PLAN.md))

| Nút | Khi nào | Hậu quả |
|-----|---------|---------|
| 🟡 Khoá nhỏ | 1 NV làm sai 1 đơn | Em revert đơn |
| 🟠 Khoá vừa | Bug rò rỉ ở 1 trang | Tạm ẩn trang |
| 🔴 Khoá to | Lộ công thức / data leak | Restore backup `/opt/backup/pre-acl-day1-2026-04-30.sql` |

---

## 📞 Liên lạc

- Letri ↔ Em (Opus CRM): chat trực tiếp
- Letri ↔ Opus session khác (Wave 1): qua TASK_LOG
- Em ↔ Opus session khác: TASK_LOG entries `[OPUS#1]` và `[OPUS#2]`
- 2 NV pilot ↔ Letri: Zalo

**KHÔNG cho 2 NV pilot tag em trực tiếp.** Họ báo Letri, Letri forward.

---

## 📋 Em ĐÊM NAY (29/4 → sáng 30/4) tự làm khi anh ngủ

Auto mode + KHÔNG đụng prod:
- [ ] Audit Promotions (T4) → file `docs/audits/2026-04-30-promotions-audit.md`
- [ ] Audit Returns (T5) → file `docs/audits/2026-04-30-returns-audit.md`
- [ ] Soạn 8 test ACL chi tiết → file `scripts/test-acl-bypass.sh` + `docs/plans/2026-04-30-acl-test-cases.md`
- [ ] Pre-write SQL Option A và B cho backfill → file `docs/seeds/backfill-customer-branches-options.sql`

Sáng anh dậy có 4 file sẵn để đọc/quyết.

---

## ❓ Letri quyết trước khi đợt 1 bắt đầu

| Câu | Khi nào |
|-----|---------|
| Logic backfill 14.756 KH (A/B/C)? | 30/4 trưa |
| 2 NV pilot HCM tên + email? | 4/5 |
| Logic bí mật theo cặp KH-CN hay theo cả KH? | 30/4 |
| AI agent engine sau pilot (LM Studio / Claude API / Antigravity)? | Sau 12/5 |
| Day 2 thợ B làm bằng session nào (Claude Code / Antigravity / Cursor)? | 30/4 sáng |

---

**Tham chiếu file liên quan:**
- [Pilot Rollout Plan tổng 4 tuần](./2026-04-29-PILOT-ROLLOUT-PLAN.md)
- [Handover NV pilot](./2026-04-29-NV-PILOT-HANDOVER.md)
- [TASK_LOG giao việc thợ B](../../orchestrator-ceo/TASK_LOG.md)
- [Backup file](file:///opt/backup/pre-acl-day1-2026-04-30.sql) (Letri đã tải Mac)
- [Memory rules ⭐⭐⭐](../../.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md)

---

**Trạng thái:** v1.0 đêm 29/4 → cập nhật khi Letri quyết các câu cuối.
