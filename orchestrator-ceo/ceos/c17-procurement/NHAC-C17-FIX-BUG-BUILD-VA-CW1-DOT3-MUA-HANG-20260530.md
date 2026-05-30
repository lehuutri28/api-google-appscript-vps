# NHAC C17 — 2 VIỆC GẤP (30/5/2026)

**Gửi:** C17 Procurement  
**Đến:** Opus CEO ERP  
**Ưu tiên:** 🔴 BLOCK (build chặn deploy toàn hệ)

---

## VIỆC 1: Fix bug build qc-inspections (GẤP)

**Vấn đề:** C16 báo `apps/web/src/app/(dashboard)/admin/purchasing/qc-inspections/page.tsx` có **duplicate import useAuth** → chặn webpack build frontend.

**Hành động:**
1. Đọc file `qc-inspections/page.tsx` → xác định dòng import thừa
2. Xoá import duplicate
3. Build LOCAL:
   ```bash
   cd /Users/letri/Projects/erp-project/claude/pos-system
   pnpm --filter web build
   ```
   → Verify "Compiled successfully" (KHÔNG cảnh báo)
4. Commit:
   ```
   fix(c17): xoá duplicate useAuth qc-inspections unblock webpack
   ```
5. Push origin feat/bank-reconciliation

**Status:** ⏳ Blocking — mọi C khác KHÔNG deploy được cho tới khi FE build PASS.

---

## VIỆC 2: CW1 Thùng rác mua hàng — Đợt 3 (8 bảng)

**Nền:** C16 hoàn thành soft-delete infrastructure (commit 28e7658). C17 dùng nền này triển khai thùng rác cho 8 bảng mua hàng.

**Bảng cấp A (duyệt trước xoá):**
- `purchase_orders` — đơn mua hàng
- `suppliers` — nhà cung cấp
- `purchase_invoices` (isFinancial=true) — hoá đơn tài chính CẤM purge (10 năm audit)

**Bảng cấp B (soft-delete, không duyệt):**
- `supplier_settings`
- `supplier_compliance_certs`
- `purchase_payment_terms`
- `purchase_attachments`
- `purchase_report_snapshots`

**Quy trình (spawn 3 worker):**

### Worker 1 — Database migration (Haiku, ~15K token)
- Migration 0360+ (sau C5 0355 + C3 0358-0359)
- Thêm cột `deleted_at, deleted_by, deleted_reason` cho 8 bảng (nếu chưa có)
- Thêm policy RLS soft-delete + partial index `WHERE deleted_at IS NULL`
- Verify migration chạy clean trên staging DB

### Worker 2 — Backend soft-delete + registry (Sonnet, ~40K token)
- Import nền C16: `@/api/trash` service, `trash-registry.ts`
- Implement DELETE endpoint → soft-delete (PATCH deleted_at, deleted_by, deleted_reason)
- Implement `GET /trash/purchasing` → list deleted
- Implement restore endpoint `POST /trash/:id/restore`
- Verify BE test: xoá đơn → duyệt → thùng rác → khôi phục

### Worker 3 — Frontend thùng rác UI (Sonnet, ~30K token)
- Nền C16: copy GlassTrashModal component + integration
- Thêm menu: "Thùng rác mua hàng" (/admin/purchasing/trash)
- Hiển thị 8 bảng → filter → restore + purge confirm
- Chrome MCP test UX trên staging
- No hardcode array — wire BE pagination cursor

**Timeline:**
- Worker spawn: **ngay lập tức** (parallel)
- Integration: **hôm nay 30/5 EOD**
- Chrome test: **31/5 sáng**
- Push + TASK-LOG: **31/5**

**Anti-pattern CẤM:**
- ❌ Code lại component từ đầu (dùng nền C16)
- ❌ `git add -A` — add file cụ thể
- ❌ Hardcode supplier/order mẫu → dùng BE live

**Budget:** 4 worker ≤70K token tổng.

**Acceptance:**
- ✅ `pnpm --filter web build` PASS
- ✅ Migration chạy clean (verify SELECT EXISTS)
- ✅ DELETE endpoint trả 204 (soft-delete)
- ✅ Restore modal hoạt động, xoá khôi phục lại
- ✅ TASK-LOG ghi rõ commit hash + verify

---

**Tiếp theo:** Opus xem Chrome test result 31/5 → merge → deploy Wave 2.21.
