# PROPOSE-GAP C17 Mua hàng — DoD 10 điểm
**Ngày:** 30/5/2026 | **Owner:** C17 Procurement
**Cơ sở:** BROADCAST-18C + PLAN-HOAN-THIEN-100-TUNG-MAN + audit code 📖🔍

---

## TÓM TẮT: ĐÃ FIX TRONG SESSION NÀY

| # | Gap | Commit | Status |
|---|-----|--------|--------|
| 1 | NCC 101 dòng không phân trang | `dcb767e` | ✅ DONE — cursor pagination + Tải thêm |
| 2 | invoices thiếu `isNull(deletedAt)` filter | `dcb767e` | ✅ DONE |
| 3 | returns API 500 prod | — | ⏳ Cần SSH verify migration 0282 prod |

---

## AUDIT DoD 9 MÀN (📖 đọc code thật)

| Màn | D1 List | D2 Thêm | D3 Sửa | D4 Xoá soft | D5 Lọc | D6 Phân trang | D7 Autocomplete | D8 UI Glass | D9 No mock | Đạt/10 |
|-----|---------|---------|--------|-------------|--------|--------------|----------------|------------|-----------|--------|
| **PR** | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ⚠️ breadcrumb? | ✅ | **7/10** |
| **PO** | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ⚠️ | ✅ | **7/10** |
| **RFQ** | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ⚠️ | ✅ | **5/10** |
| **GRN** | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ⚠️ | ✅ | **7/10** |
| **QC** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ | ✅ | **8/10** |
| **Invoices** | ✅ | ✅ | ✅ | ✅ | ⚠️ no search | ✅ offset→cursor | ✅ | ⚠️ | ✅ | **7/10** |
| **Payments** | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ | ⚠️ | ✅ | **7/10** |
| **NCC** | ✅ | ✅ | ✅ | ❌ | ✅ | ✅✅ FIXED | ✅ | ⚠️ | ✅ | **8/10** |
| **Báo cáo** | ✅ read-only | N/A | N/A | N/A | ✅ | ✅ | ✅ | ⚠️ | ✅ | **8/10** (read-only OK) |

*D10 (test thật CRUD vòng): ❓ tất cả — cần C8 QA Chrome prod*
*D8 breadcrumb: ⚠️ cần verify layout.tsx có render breadcrumb global không*

---

## GAP THEO ƯU TIÊN

### 🔴 P0 — returns API 500 prod (BLOCKING người dùng)
- **Root cause nghi ngờ:** Migration `0282_purchase_returns.sql` chưa apply prod → bảng `purchase_returns` không tồn tại
- **Code BE/FE:** ĐÚNG (đã verify commit cũ)
- **Action cần:** Letri paste lệnh SSH verify:
  ```bash
  ssh root@erp.wecha.vn 'cd /opt/pos-system/apps/api && set -a && . ./.env && set +a && psql "$DATABASE_URL" -c "SELECT to_regclass('"'"'public.purchase_returns'"'"');"'
  ```
  - Nếu `null` → `pnpm db:migrate` prod
  - Nếu có bảng → check GRANT

### 🔴 P1 — D4 Soft-delete thiếu ở 5 màn (PR/PO/RFQ/GRN/Payments)
- **Tình trạng:** Migration CW1 Đợt 3 (`0343-0345`) đã tạo columns `deleted_at` — nhưng BE DELETE endpoint vẫn hard-delete, FE không có restore
- **Màn ảnh hưởng:** PR, PO, RFQ, GRN, Payments (5 màn)
- **Việc cần làm:**
  1. BE: đổi `DELETE /:id` → soft-delete (`SET deleted_at=NOW()`)
  2. BE: thêm `POST /:id/restore`
  3. BE: `findAll` thêm `isNull(deletedAt)` filter (giống invoices đã fix)
  4. FE: các màn list thêm nút xoá dùng GlassConfirmDialog → soft-delete
- **Ước lượng:** 3 worker Sonnet × 2 màn/worker ≈ 60K token
- **Cần mockup C14?** Không — pattern đã có từ QC/invoices

### 🟠 P2 — RFQ thiếu Create form (D2/D3)
- **Tình trạng:** Chỉ có list + detail view, KHÔNG có `/rfqs/new`
- **Action:** Tạo trang `rfqs/new/page.tsx` tương tự PR wizard
- **Ước lượng:** 1 worker Sonnet ≈ 25K token
- **Cần mockup C14?** Có thể — RFQ form khác PR (chứa nhiều supplier quotes)

### 🟡 P3 — Invoices thiếu search full-text (D5)
- **Tình trạng:** Chỉ lọc status/matchStatus/paymentStatus, KHÔNG có search theo số hoá đơn / tên NCC
- **Action:** Thêm `?q=` filter + search input FE
- **Ước lượng:** 1 worker Haiku ≈ 10K token

### 🟡 P4 — Invoices phân trang offset→cursor (D6)
- **Tình trạng:** Service dùng `offset/limit`, nên chuyển sang cursor
- **Action:** Tương tự pattern NCC đã fix
- **Ước lượng:** 1 worker Haiku ≈ 10K token

### 🟡 P5 — D8 Breadcrumb verify (8 màn)
- **Tình trạng:** ⚠️ không xác định từ code — cần Chrome test
- **Action:** C8 QA verify breadcrumb từng màn khi test DoD

---

## KỊCH BẢN GO-LIVE

| Màn | Điểm hiện tại | Sau fix P1 | Mục tiêu |
|-----|--------------|-----------|---------|
| PR | 7/10 | 9/10 | 10 (C8 QA) |
| PO | 7/10 | 9/10 | 10 |
| RFQ | 5/10 | 7/10 → 9/10 (sau P2) | 10 |
| GRN | 7/10 | 9/10 | 10 |
| QC | 8/10 | 9/10 (breadcrumb) | 10 |
| Invoices | 7/10 | 8/10 → 10 (sau P3+P4) | 10 |
| Payments | 7/10 | 9/10 | 10 |
| NCC | 8/10 | 9/10 | 10 |
| Báo cáo | 8/10 | 8/10 | 10 (C8 QA) |

---

## XIN DUYỆT CEO ERP

C17 xin duyệt:
1. **Việc P1** — Fix soft-delete 5 màn (PR/PO/RFQ/GRN/Payments): spawn 2-3 worker Sonnet — **ưu tiên cao nhất sau P0**
2. **Việc P2** — RFQ create form: cần C14 mockup hay code luôn pattern PR?
3. **Việc P0 returns** — Letri SSH verify migration 0282 prod

— C17 Procurement, 30/5/2026
