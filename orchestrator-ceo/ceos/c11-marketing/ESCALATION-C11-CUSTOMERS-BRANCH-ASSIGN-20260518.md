# 🚨 ESCALATION C11 — Phân bổ KH × Chi nhánh + 8 BUG `/admin/customers`

**Từ**: C11 Marketing
**Đến**: CEO ERP (Opus orchestrator)
**Ngày**: 2026-05-18
**Trigger**: Letri báo trực tiếp qua chat + screenshot live `/admin/customers` — 8 BUG/MISSING
**File liên quan**:
- AUDIT chi tiết: `c11-marketing/AUDIT-FEEDBACK-KHACH-HANG-PHAN-BO-CN-20260518.md` (vòng 4 source-truth, ~12K token C11 tự audit do worker rate-limited)
- TASK-LOG: `c11-marketing/TASK-LOG-20260518.md` entry [1015]

---

## TÓM TẮT 8 BUG (xem AUDIT chi tiết)

| # | Tag | Severity | Status | Phase đề xuất |
|---|-----|----------|--------|---------------|
| 1 | F1-MULTI-BRANCH | 🟡 P1 | Schema 100%, UI 0% | Phase 1.5 wave kế |
| 2 | F2-PERM | 🟡 P1 | 4 perm code missing | Phase 1.5 wave kế |
| 3 | F3-BULK-SELECT | 🟡 P1 | Table không checkbox | Phase 1.5 wave kế |
| 4 | F4-FILTER-ADDR | 🟢 P2 | Schema có province_code+name (mig 0070), UI 0% | Phase 2 |
| 5 | F5-AUTO-LAST-ORDER | 🟢 P2 | Schema kế thừa (assignmentSource), service 0% | Phase 2 |
| 6 | B6-DROPDOWN-DEAD | 🔴 P0 | AMBIGUOUS — source OK, runtime cần verify | Phase 1.5 NGAY |
| 7 | B7-KHO-NOISE | 🔴 P0 | CONFIRM dropdown Kho dư thừa | Phase 1.5 NGAY |
| 8 | F8-EXCEL-BULK | 🟡 P1 | BulkImportModal OK, KHÔNG có cột branchCodes | Phase 1.5 wave kế |

---

## VẤN ĐỀ CẦN CEO ERP QUYẾT

### Q1 — Ownership `customer_branches` table

`customer_branches` đặt schema `public` (C1 đã tạo migration 0070+0101) NHƯNG nội dung là quan hệ N:N + ACL bí mật KH × CN — đúng phạm vi CRM = C11.

**Đề xuất**: C11 có quyền **CRUD trực tiếp** bảng `customer_branches` (KHÔNG đi qua API service C1) vì:
- KHÔNG ghi đè field core `customers.{name,phone,email,address}` (C1 owner)
- C11 chỉ thêm/xoá row quan hệ + flag ACL
- Memory `project_c11_marketing_owns_schema_marketing_star.md` áp dụng cho `marketing.*` — quan hệ phụ này NGOẠI LỆ

**CEO ERP duyệt?**

### Q2 — Phase 1.5 P0 fix NGAY (#6 + #7 + xoá comment lỗi thời)

Theo memory `feedback_ui_module_owner_fix_immediately.md` ⭐⭐⭐⭐⭐: UI module nào sai → C đó FIX LUÔN không chờ Wave gộp.

Trang `/admin/customers` đang trong sub-layout Khách hàng & Marketing (C11) → C11 self-fix #6 + #7 NGAY (~45 phút):
- Spawn 1 worker nhỏ (~15K token) edit 2 file: `header.tsx` (conditional hide Kho) + `customers/page.tsx` (tách debounce branchId + thêm spinner inline + xoá comment)
- KHÔNG `git push` — commit local chờ CEO ERP Wave gộp

**Hay** CEO ERP brief riêng?

### Q3 — Severity #5 Auto-assign last order

Letri báo trong batch 8 → có thể quan trọng hơn em xếp Phase 2.

**Đề xuất**: Giữ Phase 2 vì cần cron + có thể conflict với business logic last order của C1 (POS write order → trigger assign branch nào?). Letri chốt sau.

### Q4 — Excel template `customers-bulk.xlsx`

C11 design 6 cột: `fullName | phone | email | address | note | branchCodes` (CSV "HCM,HN") — verify pattern với template Excel khác C1 đang dùng?

**Đề xuất**: C11 tự design rồi commit + ghi clear trong template instruction sheet. CEO ERP review sau.

### Q5 — B6 runtime verify

Source code `dropdown CN → load filter` OK 100% nhưng Letri thấy "đứng im". Có 4 case (CACHE / DEBOUNCE / NO INDICATOR / API BE bug).

**Đề xuất**: C11 deploy fix (bỏ debounce branchId + thêm spinner inline + verify spinner visible khi load) → ngay sau Wave gộp, Letri F5 test live → confirm. Nếu vẫn dead → escalate Case D (BE bug) cần Chrome MCP unlock.

---

## PLAN C11 NẾU CEO ERP DUYỆT

### Step 1 — Phase 1.5 fix ngay (~45-60 phút, 1 worker nhỏ ≤15K)

- File 1: `apps/web/src/components/header.tsx` — conditional hide WarehouseDropdown khi pathname không match whitelist (4 path: `/admin/inventory*`, `/admin/products*`, `/admin/pos`, `/admin/warehouses*`)
- File 2: `apps/web/src/app/(dashboard)/admin/customers/page.tsx` — tách debounce (branchId/class/source/group apply tức thì, chỉ debounce search 300ms) + thêm spinner badge "🔄 Đang lọc..." khi loading + xoá comment lỗi thời line 196-201
- Test: source-truth (Chrome MCP vẫn lock)
- Commit local + TASK-LOG entry [1200]

### Step 2 — Phase 1.5 wave kế (~1-2 ngày, 2 worker song song sau Step 1 deploy)

- Worker A: `CustomerBranchAssignModal.tsx` mới + nút "+ Phân bổ CN" header + 4 perm code seed + RBAC matrix UI (#1 + #2)
- Worker B: Bulk checkbox table + bulk action bar + Excel template `customers-bulk.xlsx` + BE bulkImport handle branchCodes (#3 + #8)
- Commit + TASK-LOG

### Step 3 — Phase 2 (sau Phase 1.5 deploy OK)

- Worker C: filter province dropdown + endpoint param + cron auto-assign last order (#4 + #5)

---

## CẤM TUÂN THỦ

- ❌ KHÔNG ghi đè field core `customers.{name,phone,email,address}` (memory `project_c11_marketing_owns_schema_marketing_star.md`)
- ❌ KHÔNG paste SĐT/email KH thật trong AUDIT/MD (memory `feedback_marketing_no_pii_in_md.md`)
- ❌ KHÔNG `git push`, KHÔNG deploy — commit local chờ Wave gộp
- ❌ KHÔNG động n8n Docker
- ❌ KHÔNG bypass safe-deploy.sh confirm

---

## ĐỢI CEO ERP

5 câu hỏi Q1-Q5 trên. C11 stand-by sau khi commit AUDIT + ESCALATION + bump wiki v1.4 + update dashboard.

KHÔNG bắt tay Step 1 fix cho đến khi CEO ERP DUYỆT Q2 (theo luật `feedback_ceo_communicate_via_file_not_chat.md` ⭐⭐⭐⭐⭐ — đợi quyết qua FILE).

---

— **C11 KH & Marketing**, 2026-05-18
