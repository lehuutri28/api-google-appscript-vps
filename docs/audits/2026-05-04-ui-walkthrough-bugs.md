# UI walk-through audit — 4/5/2026 chiều

> Worker QA dùng Chrome MCP test 10 trang admin trên prod `https://erp.wecha.vn` (Letri đã login `lehuutri@vuaantoan.com` scope='all'). Audit 866s / 80 tool calls.
> Mục tiêu: verify trang nào lọc theo chi nhánh đúng, trang nào dùng mock data.
> ⚠️ Lưu ý: prod đang chạy version CHƯA có commit fix `f78c325` (em vẫn local). Bug /admin/customers sẽ thay đổi sau deploy.

---

## Tổng kết

| Chỉ số | Số |
|--------|-----|
| Trang test thật | 8/10 |
| Lọc CN ĐÚNG | 1 (orders — partial) |
| Lọc CN SAI / không response | 4 (customers, cashbook, products, lms/students) |
| Trang config chung không cần lọc | 3 |
| Mock data 100% | 1 (manufacturing) |

---

## Bảng kết quả 10 trang

| # | Trang | HCM | Tất Cả Chi Nhánh | Lọc đúng? |
|---|-------|-----|------------------|-----------|
| 1 | /admin/customers | 14.756 KH (filter card "Đang lọc HCM" hiện 0 record nhưng count line vẫn 14.756) | 14.756 KH | ❌ KHÔNG đổi |
| 2 | /admin/orders | 50 đơn (toàn HCM) | 16 đơn (toàn Cần Thơ — bug default ALL=CT) | ✅ Có đổi NHƯNG ALL hiển thị sai (chỉ CT) |
| 3 | /admin/inventory | 374 SP / 2.086.850đ | (đổi ALL bị router ép về /customers) | ⚠ Router bug |
| 4 | /admin/cashbook | Thu 225.533.920 / Chi 138.700.000 | Giống hệt | ❌ KHÔNG đổi |
| 5 | /admin/products | 3.184 SP | (đổi ALL bị redirect /customers) | ⚠ Router bug |
| 6 | /admin/suppliers | NCC load OK | sau ~6s tự redirect /customers | ⚠ Router bug |
| 7 | /admin/warehouses | 10 kho, có dropdown CN trong page | N/A | ⚪ Config chung |
| 8 | /admin/lms/students | 0 HV | đổi ALL bị redirect /customers | ⚪ Empty data |
| 9 | /admin/customers/operations | 14.756 KH | giống | ⚪ Trang config |
| 10 | /admin/manufacturing | OEE 84.2% / 1.842 / 5 lệnh | giống | 🟡 MOCK 100% |

---

## 6 Bug phát hiện

### BUG-001 🔴 CRITICAL — Router toàn cục redirect về /customers khi chọn "Tất Cả Chi Nhánh"

**Hiện tượng:** Đổi header chi nhánh sang "Tất Cả CN" → bất kỳ trang non-customers (/inventory, /products, /suppliers, /lms/students, ...) **tự redirect** về /admin/customers sau ~6 giây.

**Hậu quả:** User KHÔNG xem được dashboard tổng toàn doanh nghiệp. Mất chức năng "Xem tất cả CN".

**Root cause hypothesis:** Có middleware/layout/guard kiểm tra `currentBranchId` empty và force redirect. Cần grep `useEffect.*router.push.*customers` hoặc `redirect.*customers` trong middleware/layout.

**Severity:** 🔴 CRITICAL — block usability của toàn bộ admin scope='all'.

### BUG-002 🔴 CRITICAL — /admin/customers KHÔNG lọc theo CN

**Hiện tượng:** Header HCM → 14.756 KH; Tất Cả → 14.756 KH. Filter card "Đang lọc: Chi Nhánh HCM" hiển thị nhưng count line vẫn 14.756 (mâu thuẫn với card).

**Root cause:** 14.756 KH chưa gán customer_branches. BE filter EXISTS customer_branches WHERE branch_id=HCM trả 0. Nhưng FE đang fetch riêng từ trang TRƯỚC khi context activeBranchId được set → fetch không params branchId → trả full.

**Status:** ✅ Đã fix local (commit `f78c325` branch `fix/customers-list-respect-branch-filter`) — sync activeBranchId mount-only. Sau deploy bug sẽ giải quyết.

### BUG-003 🟠 HIGH — /admin/cashbook KHÔNG lọc CN

**Hiện tượng:** Số tiền Thu/Chi giống hệt cho HCM và "Tất Cả".

**Root cause:** BE service cashbook không nhận branchId hoặc FE không truyền.

**Severity:** HIGH — kế toán cần báo cáo theo CN.

### BUG-004 🔴 CRITICAL — BE /orders với branchId='' default về Cần Thơ

**Hiện tượng:** "Tất Cả CN" → trả 16 đơn CT thay vì tổng tất cả CN. Logic backend map `currentBranchId=""` thành CT default.

**Root cause hypothesis:** Service orders có `if (!branchId) branchId = userBranches[0]` — fallback sai, khi user scope='all' chọn ALL phải bypass filter.

**Severity:** CRITICAL — sai số liệu báo cáo doanh thu.

### BUG-005 🟡 MEDIUM — /admin/manufacturing MOCK 100% xác nhận

**Hiện tượng:** OEE 84.2%, hao hụt 2.4%, "1.842/2.420 SL", "5 lệnh đang chạy", "Lot SYR-2603-041", "Hương đào PN-7" — số liệu CỨNG, không gọi API thật, không đổi theo CN.

**Status:** Đã có sẵn trong audit static `2026-05-04-admin-pages-static-audit.md` (5 trang manufacturing dùng mock).

**Severity:** MEDIUM — module manufacturing chưa wire FE → BE thật. Defer Wave B sau pilot HCM.

### BUG-006 🟠 HIGH — Header state sync hỏng

**Hiện tượng:** Set `localStorage.currentBranchId=""` (tức "Tất Cả CN") nhưng UI header hiển thị tên CN ngẫu nhiên ("Chi Nhánh Cần Thơ" thay vì "Tất Cả Chi Nhánh").

**Root cause hypothesis:** `selectedBranchId = activeBranchId || currentBranchId || ''` — nếu cả 2 empty thì fallback rỗng, nhưng có vẻ activeBranchId chưa empty đồng bộ với currentBranchId.

**Status:** Có thể related với fix `f78c325` (sync mount-only). Cần verify sau deploy.

**Severity:** HIGH — confusing UX, user không biết đang xem CN nào.

---

## Khuyến nghị ưu tiên fix

### Wave A (deploy NGAY trước pilot HCM 6/5)

1. **BUG-001** (router redirect) — fix middleware/layout, cho phép currentBranchId='' khi user scope='all'
2. **BUG-002** (customers filter) — đã fix local commit `f78c325`, deploy ngay
3. **BUG-004** (orders default CT) — fix BE service orders bypass filter khi branchId=''
4. **BUG-006** (header sync) — verify sau deploy `f78c325`, fix tiếp nếu còn

### Wave B (sau pilot HCM)

5. **BUG-003** (cashbook filter) — wire branchId vào BE cashbook service
6. **BUG-005** (manufacturing mock) — defer cho C10 wire 5 trang FE → BE thật

---

## File reference

- Audit static toàn diện: `docs/audits/2026-05-04-admin-pages-static-audit.md`
- Fix branch filter pattern: commit `f78c325` (sync activeBranchId mount-only)
- Lessons branch filter: `docs/lessons-learned/architecture/2026-05-02-08-wrong-branch-naming-mixed-scope.md`

---

**End audit** — worker QA Chrome MCP, 866s, 80 tool calls. Báo cáo tin cậy ở mức "verify thực tế trên prod browser". Opus CEO ERP nhận và phân công fix Wave A song song deploy.
