# ROUTE-404-CLASSIFY.md
# Phân Loại 13 Route 404 — C8 Sprint 2 Report

**Auditor**: C9 UX-AUDITOR  
**Date**: 2026-04-20  
**Source**: C8 Sprint 2 bug report (13 routes returning 404)  
**Method**: Kiểm tra filesystem `apps/web/src/app/(dashboard)/` + sidebar.tsx

---

## Phân Loại Summary

| # | Route 404 | Loại | URL Thật | Owner | Action |
|---|-----------|------|----------|-------|--------|
| 1 | `/admin/dashboard` | ROUTE_RENAMED | `/admin/reports/online` | LMS-1 | Xác nhận redirect hoạt động |
| 2 | `/admin/pos` | ROUTE_RENAMED | `/pos/materials` | C1 | C8 update test URL |
| 3 | `/admin/bom` | ROUTE_RENAMED | `/admin/manufacturing/boms` | C6 | C8 update test URL |
| 4 | `/admin/okr` | ROUTE_RENAMED | `/admin/hr/okr` | C5 | C8 update test URL |
| 5 | `/admin/tasks` | ROUTE_RENAMED | `/admin/hr/tasks` | C5 | C8 update test URL |
| 6 | `/admin/warranty` | ROUTE_RENAMED | `/admin/warranties` | C7 | Thêm redirect (singular→plural) |
| 7 | `/admin/sales` | FEATURE_GAP | `N/A` | C1 | C1 quyết định tạo trang mới hay alias |
| 8 | `/admin/kpi` | ROUTE_RENAMED | `/admin/hr/kpi` | C5 | C8 update test URL |
| 9 | `/admin/salary` | ROUTE_RENAMED | `/admin/hr/salary` | C5 | C8 update test URL |
| 10 | `/admin/hr/profile` | ROUTE_RENAMED | `/admin/hr/employees` | C5 | C5 thêm redirect hoặc C8 update |
| 11 | `/admin/hr/reward` | ROUTE_RENAMED | `/admin/hr/rewards` | C5 | C5 thêm redirect (typo singular) |
| 12 | `/admin/finance/invoice` | ROUTE_RENAMED | `/admin/einvoice` | C4 | C8 update test URL |
| 13 | `/admin/finance/pricing` | ROUTE_RENAMED | `/admin/pricelists` | C4 | C8 update test URL |

---

## Chi Tiết Từng Route

### 1. `/admin/dashboard` — ROUTE_RENAMED
- **File tồn tại**: `apps/web/src/app/(dashboard)/admin/dashboard/page.tsx` ✅
- **Nội dung**: `redirect('/admin/reports/online')` — redirect ngay lập tức
- **URL thật**: `/admin/reports/online` (page.tsx tồn tại, verified)
- **Vì sao C8 thấy 404**: Playwright/test có thể không follow redirect đúng, hoặc redirect target có runtime error
- **Action**: LMS-1 kiểm tra redirect chain hoạt động trên production; C8 cập nhật test URL → `/admin/reports/online`

### 2. `/admin/pos` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG (không có `(dashboard)/admin/pos/`)
- **URL thật**: POS nằm tại `/pos/materials`, `/pos/orders`, `/pos/drinks`
- **Note**: POS là route group riêng `(dashboard)/pos/`, không nằm dưới `/admin/`
- **Action**: C8 cập nhật test URL → `/pos/materials`; C1 xem xét thêm redirect `/admin/pos` → `/pos/materials` nếu user hay nhầm

### 3. `/admin/bom` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG (không có `(dashboard)/admin/bom/`)
- **URL thật**: `/admin/manufacturing/boms`
- **Sidebar label**: "Công thức (BOM)" → `/admin/manufacturing/boms`
- **Action**: C8 update test; C6 consider adding redirect `/admin/bom` → `/admin/manufacturing/boms`

### 4. `/admin/okr` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG
- **URL thật**: `/admin/hr/okr`
- **Sidebar label**: "OKR" trong HR group
- **Action**: C8 update test; C5 consider redirect

### 5. `/admin/tasks` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG
- **URL thật**: `/admin/hr/tasks`
- **Sidebar label**: "Giao việc" → `/admin/hr/tasks`
- **Action**: C8 update test; C5 consider redirect

### 6. `/admin/warranty` — ROUTE_RENAMED (singular typo)
- **File tồn tại**: KHÔNG (`/admin/warranty/` không tồn tại)
- **URL thật**: `/admin/warranties` (plural — page.tsx tồn tại)
- **Sidebar label**: "Bảo hành" → `/admin/warranties`
- **Root cause**: C8 test dùng singular `/warranty` thay plural `/warranties`
- **Action**: C7 thêm Next.js redirect `warranty → warranties` trong `next.config.js`; C8 fix test URL

### 7. `/admin/sales` — FEATURE_GAP ⚠️
- **File tồn tại**: KHÔNG
- **Không có URL thật nào trực tiếp**: Chức năng bán hàng phân tán qua:
  - `/admin/orders` (đơn POS)
  - `/admin/all-orders` (tất cả đơn)
  - `/admin/sales-channels` (kênh bán)
  - `/admin/reports` (báo cáo bán hàng)
- **Sidebar**: Không có entry nào `/admin/sales`
- **Quyết định cần Letri/C1**: Có cần trang `/admin/sales` tổng quan không? Hay để C8 bỏ khỏi test list?
- **Owner**: C1 (commerce)

### 8. `/admin/kpi` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG
- **URL thật**: `/admin/hr/kpi` (và sub-routes: `/admin/hr/kpi/jobs`, `/admin/hr/kpi/periods`, etc.)
- **Action**: C8 update test → `/admin/hr/kpi`

### 9. `/admin/salary` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG
- **URL thật**: `/admin/hr/salary`
- **Sidebar label**: "Bảng lương" → `/admin/hr/salary`
- **Action**: C8 update test → `/admin/hr/salary`

### 10. `/admin/hr/profile` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG (`/admin/hr/profile/` không tồn tại)
- **URL thật**: `/admin/hr/employees` (danh sách nhân viên + profile detail tại `/admin/hr/employees/[id]`)
- **Note**: Có thể C8 muốn test "employee profile" nhưng route là `/hr/employees` không phải `/hr/profile`
- **Action**: C5 thêm redirect `/admin/hr/profile` → `/admin/hr/employees`; C8 update test URL

### 11. `/admin/hr/reward` — ROUTE_RENAMED (typo singular)
- **File tồn tại**: KHÔNG (`/admin/hr/reward/` — singular)
- **URL thật**: `/admin/hr/rewards` (plural — page.tsx tồn tại)
- **Root cause**: Typo trong C8 test — singular `reward` thay plural `rewards`
- **Action**: C5 thêm redirect `hr/reward → hr/rewards` trong next.config.js

### 12. `/admin/finance/invoice` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG (`/admin/finance/invoice/` không tồn tại)
- **URL thật**: `/admin/einvoice` (HĐĐT — hoá đơn điện tử)
- **Note**: `/admin/finance/` chỉ có `page.tsx` (dashboard tài chính tổng quan), không có sub-route `invoice`
- **Action**: C4 add redirect `/admin/finance/invoice` → `/admin/einvoice`; C8 update test

### 13. `/admin/finance/pricing` — ROUTE_RENAMED
- **File tồn tại**: KHÔNG
- **URL thật**: `/admin/pricelists` (Bảng giá)
- **Note**: `/admin/pricelists` nằm dưới Sản phẩm trong sidebar, không phải Finance
- **Action**: C4/C1 clarify ownership; C8 update test → `/admin/pricelists`

---

## Phân Loại Theo Loại

### ROUTE_RENAMED (12/13 routes)
Tất cả các route này đều có code, chỉ là sai URL. Phần lớn là:
- C8 dùng URL shorthand (`/admin/kpi`) thay URL thật (`/admin/hr/kpi`)
- Typo singular/plural (`warranty` vs `warranties`, `reward` vs `rewards`)
- Nhầm lẫn route group (`/admin/pos` vs `/pos/materials`)

**Fix nhanh (không cần code feature):**
1. C8 cập nhật spreadsheet test URL → dùng URL thật từ bảng trên
2. C5 add 2 redirects: `hr/reward` → `hr/rewards`, `hr/profile` → `hr/employees`
3. C7 add 1 redirect: `warranty` → `warranties`
4. C4 add 2 redirects: `finance/invoice` → `einvoice`, `finance/pricing` → `pricelists`

**Thêm vào `next.config.js` redirects array:**
```js
async redirects() {
  return [
    { source: '/admin/pos', destination: '/pos/materials', permanent: true },
    { source: '/admin/bom', destination: '/admin/manufacturing/boms', permanent: true },
    { source: '/admin/okr', destination: '/admin/hr/okr', permanent: true },
    { source: '/admin/tasks', destination: '/admin/hr/tasks', permanent: true },
    { source: '/admin/warranty', destination: '/admin/warranties', permanent: true },
    { source: '/admin/kpi', destination: '/admin/hr/kpi', permanent: true },
    { source: '/admin/salary', destination: '/admin/hr/salary', permanent: true },
    { source: '/admin/hr/profile', destination: '/admin/hr/employees', permanent: true },
    { source: '/admin/hr/reward', destination: '/admin/hr/rewards', permanent: true },
    { source: '/admin/finance/invoice', destination: '/admin/einvoice', permanent: true },
    { source: '/admin/finance/pricing', destination: '/admin/pricelists', permanent: true },
  ]
}
```

### FEATURE_GAP (1/13 routes)
- `/admin/sales` — **cần Letri quyết định** có build trang tổng quan bán hàng riêng không

---

## Action Items Theo CEO

### C1 (Commerce)
- [ ] Quyết định `/admin/sales`: build trang mới hay deprecated hoàn toàn?
- [ ] Add redirect `/admin/pos` → `/pos/materials` vào `next.config.js` (nếu muốn)

### C4 (Finance)
- [ ] Add redirects `finance/invoice` → `einvoice`, `finance/pricing` → `pricelists`
- [ ] Xác nhận ownership `/admin/pricelists` (đang thuộc Sản phẩm sidebar, nên move sang Finance?)

### C5 (HR)
- [ ] Add redirects: `hr/reward` → `hr/rewards`, `hr/profile` → `hr/employees`
- [ ] (Optional) Add redirects: `okr` → `hr/okr`, `tasks` → `hr/tasks`, `kpi` → `hr/kpi`, `salary` → `hr/salary`

### C6 (Manufacturing)
- [ ] Add redirect `/admin/bom` → `/admin/manufacturing/boms`

### C7 (Training/LMS)
- [ ] Add redirect `/admin/warranty` → `/admin/warranties`

### LMS-1 (Dashboard/Reports)
- [ ] Verify `/admin/dashboard` redirect → `/admin/reports/online` hoạt động đúng trên production
- [ ] Nếu redirect bị lỗi: sửa `dashboard/page.tsx` hoặc `reports/online/page.tsx`

### C8 (QA)
- [ ] Update Sprint 3 test URL list theo bảng phân loại trên (12 URLs cần sửa)
- [ ] Remove `/admin/sales` khỏi test list pending Letri decision

---

## Verdict

**13/13 routes đã được phân loại.**  
- **12 ROUTE_RENAMED** → KHÔNG phải bug code, là C8 dùng sai URL. Fix nhanh bằng redirect hoặc update test.  
- **1 FEATURE_GAP** (`/admin/sales`) → Cần Letri quyết định.  
- **0 DEPRECATED** — không có route nào bị xóa có chủ đích.  

**Block deploy**: KHÔNG — 13 route 404 này không block deploy hiện tại vì sidebar dùng đúng URL. Chỉ block C8 automated test accuracy.

---

*C9 UX-AUDITOR — 2026-04-20 — Phân loại route 404, không code, chỉ audit.*
