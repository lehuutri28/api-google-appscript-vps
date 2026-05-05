# UI CRUD walk-through bugs — 4/5/2026 chiều (3 worker)

> Tổng hợp kết quả 3 worker QA Chrome MCP test https://erp.wecha.vn (Letri đã login).
> Mục tiêu: test full CRUD + workflow trên 8 module để tìm bug trước pilot HCM 6/5.
> Owner audit: Opus CEO ERP. Người fix bug đã làm: Opus CEO ERP. Bug còn lại → Opus MAX QA.

---

## Tổng kết

| Chỉ số | Số |
|--------|-----|
| Worker spawn | 3 (race condition cookie) + 1 (single, ổn) |
| Module test thật | 4/8 (B Sản phẩm, D Kho/Kiểm, E NCC) |
| Module BLOCK do logout giữa chừng | 4 (F Sổ quỹ, G LMS, H Sản xuất, nâng cao) |
| Bug CRITICAL | 3 |
| Bug MEDIUM | 2 |
| Bug đã fix | 2 |
| Bug chờ Opus MAX | 3 |

---

## ✅ Module CHẠY ĐƯỢC FULL CRUD (xanh)

| Module | URL | Thêm | Sửa | Xoá thật | Ghi chú |
|--------|-----|------|-----|----------|---------|
| Sản phẩm | /admin/products | ✅ | ✅ (giá 2k→5k) | ✅ (sau confirm gõ SKU) | Workflow đẹp, có guard "gõ chính xác SKU để xác nhận" |
| Kiểm kho | /admin/stock-audits | ✅ | — | — | Tạo phiếu = 1 click, tự sinh mã `KKxxx`, status Nháp |
| NCC | /admin/suppliers | ✅ | — | — | 99 NCC sẵn, modal tối thiểu (tên là đủ) |
| Khách hàng | /admin/customers | ✅ | — | — | Form inline KHÔNG modal — UX confusing với search filter |

---

## 🔴 Bug CRITICAL trước pilot HCM 6/5

### BUG-007 — `/admin/finance/payment-requests` redirect /login + mất session

**Hiện tượng:** Worker vào trang này → bị bounce sang `/login` → cả 2 tab admin mất session toàn bộ.

**Page check:** `apps/web/src/app/(dashboard)/admin/finance/payment-requests/page.tsx` — chỉ là static placeholder, KHÔNG gọi API.

**Root cause hypothesis:** JWT TTL ngắn (mặc định 30 phút?), hết hạn đúng lúc worker test → 1 background API call (vd `/hr/notifications/unread-count` từ header poll mỗi X giây) trả 401 → handler `apps/web/src/lib/api.ts:35-43` clear token + `window.location.href = '/login'`.

**Fix đề xuất (cho Opus MAX):**
1. Verify JWT TTL trong `apps/api/src/modules/auth/auth.module.ts` (`expiresIn`)
2. Implement refresh token flow (RefreshTokenGuard + endpoint /auth/refresh)
3. Hoặc tạm: hiển thị modal "Phiên đăng nhập hết hạn" thay vì silent redirect (UX tốt hơn)

**Severity:** 🔴 CRITICAL — kế toán pilot 6/5 sẽ vào trang Đề nghị TT đầu tiên, gặp logout liên tục.

### BUG-008 — Sidebar `<button>` thiếu `type="button"` → submit form ngoài ý muốn

**Hiện tượng:** Trên trang form (vd `/admin/products/new`), khi user đang điền dở mà bấm bất kỳ menu sidebar (toggle group/sub) → form bị SUBMIT vô tình.

**Status:** ✅ ĐÃ FIX commit `6d44344` branch `fix/all-branches-filter-cashbook-orders` — patch 5 button trong `apps/web/src/components/sidebar.tsx`.

### BUG-009 — Phiếu chuyển kho silent fail

**Hiện tượng:** POST `/api/stock-transfers` trả 200 nhưng list trống.

**Root cause hypothesis:** BE service `stock-transfers.service.ts:101-121` validate đủ tồn kho → throw `BadRequestException('Không đủ tồn kho ...')`. Nhưng worker quan sát "POST 200" → có thể:
1. FE catch error 400 nhưng không show toast → user nhầm thành công
2. Hoặc worker đọc nhầm response status

**Fix đề xuất (cho Opus MAX):**
1. Verify FE `/admin/stock-transfers` page có `.catch()` toast error 400 không
2. BE log thêm context khi reject
3. Reproduce với SP CÓ tồn kho → verify list update đúng

**Severity:** 🟠 HIGH — chuyển kho là core operation pilot

---

## 🟡 Bug MEDIUM (defer được)

### BUG-010 — Search SP trong modal PO không trả results

**Trang:** `/admin/purchase-orders` → modal "Tạo phiếu đặt hàng" → gõ "trà" → 0 results.

**Hypothesis:** Modal chưa wire API search hoặc cần chọn CN trước.

### BUG-011 — Form `/admin/products/new` redirect quá nhanh sau Lưu

**Hiện tượng:** Sau Cập nhật → redirect list ngay, không có toast "Đã lưu" → UX bối rối, user không chắc đã save.

**Fix:** thêm `<Toast>` 1.5s trước khi redirect.

---

## 📊 Module MOCK 100% xác nhận

`/admin/manufacturing` (worker 1 + worker 3 cùng confirm):
- KPI cứng: OEE 84.2% / 1.842 mục tiêu / hao hụt 2.4%
- Reload F5 → số không đổi
- Đổi CN HCM/NMVAT/Tất Cả → số không đổi
- KHÔNG gọi API `/api/manufacturing/*` khi load page
- Lot "SYR-2603-041", "Hương đào PN-7" — hardcode

→ Defer Wave B sau pilot HCM (cho C10 wire 5 trang FE → BE thật).

---

## 📋 Cleanup data còn lại trên prod

Worker test tạo các record sau, chưa kịp xoá vì logout:
- KH `TEST-A-Khach-1` SĐT `0900111001` (worker 3)
- NCC `QA2-NCC-Test` (worker 4)
- Phiếu kiểm kho `KKb595fc80-2bff-47e2-bb8a-f43988b0ac77` status Nháp tại Cần Thơ (worker 4)

**SQL cleanup paste-ready** (Letri SSH gõ):
```sql
-- Cleanup QA test data 4/5/2026
\set ON_ERROR_STOP on
BEGIN;
  DELETE FROM customers WHERE phone = '0900111001' AND full_name LIKE 'TEST-A-%';
  DELETE FROM suppliers WHERE name = 'QA2-NCC-Test';
  DELETE FROM stock_audits WHERE id = 'b595fc80-2bff-47e2-bb8a-f43988b0ac77';
COMMIT;
```

---

## 🎯 Bài học cho QA workflow

1. **KHÔNG spawn nhiều worker Chrome MCP song song** — share cookie jar → race condition logout chéo. Phải tuần tự.
2. **Worker vẫn có thể bị logout** (BUG-007) khi JWT TTL hết. Worker phải đề kháng + báo Letri login lại thay vì giả định session ổn định.
3. **Test full module = 5 phút** với worker single → 8 module = 40 phút. Cần budget tool calls 200+.

---

## 📈 Action items cho Opus MAX QA

Khi Opus MAX onboard:
1. ✅ Đọc handover `HANDOVER-OPUS-MAX-QA-20260504-INIT.md`
2. ✅ Đọc audit này + audit static `2026-05-04-admin-pages-static-audit.md` + audit walk-through `2026-05-04-ui-walkthrough-bugs.md`
3. 🔴 Investigate BUG-007 (JWT TTL + refresh token)
4. 🟠 Verify BUG-009 (stock transfer silent fail) reproduce
5. 🟡 Wire 4 module chưa test: Sổ quỹ, LMS, Sản xuất, nâng cao (HR/Promo/Campaign)
6. Đề xuất Wave A/B/C cho 5 trang manufacturing wire FE→BE

---

**End audit** — Opus CEO ERP, 4/5/2026 chiều.
