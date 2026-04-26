# C9 Full UI Audit — All Modules
Date: 2026-04-21 | Auditor: C9 UX-AUDITOR | Pages: 41 | Viewports: 1440/768/375

---

## Executive Summary

- **4 trang P0 thiếu CRUD**: `/admin/warehouses` (không có Edit/Delete), `/admin/branches` (không có Delete), `/admin/hr/departments` (không có Delete), đã xác nhận qua cả DOM audit và Haiku audit.
- **1 trang P1 thiếu Delete**: `/admin/roles` — có Edit nhưng không có Delete role, nguy cơ tích lũy rác trong DB.
- **2 trang lỗi API khi load**: `kn-wiki` và `kn-monitoring` trả về API error ngay khi mở trang, toàn bộ nội dung không hiển thị.
- **BUG-UX-020 đã biết**: `/pos/materials` không có nút back/home — người dùng bị trapped trong standalone page không có sidebar.
- **Điểm tích cực**: 35/41 trang có navigation đầy đủ, `com-products` là trang tốt nhất với đầy đủ CESPX, toàn bộ 41 trang không phát hiện overflow trên 3 viewport.

---

## Audit Matrix — 41 Modules × 5 Criteria

> Thang điểm: **PASS** = hoạt động đúng | **PARTIAL** = thiếu 1-2 điểm nhỏ | **FAIL** = lỗi nghiêm trọng hoặc thiếu tính năng cốt lõi

| # | Module (Route) | Functional | Navigation | A11y | Responsive | Feature | Overall |
|---|---------------|-----------|------------|------|------------|---------|---------|
| 1 | auth-login | PASS | PASS (standalone intentional) | PARTIAL | PASS | PASS | **PASS** |
| 2 | core-dashboard | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 3 | core-csdl | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 4 | core-settings | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 5 | com-products | PASS | PASS | PASS | PASS | PASS | **PASS** |
| 6 | com-categories | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 7 | com-customers | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 8 | com-suppliers | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 9 | com-online | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 10 | com-orders | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 11 | fin-einvoice | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 12 | fin-debts | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 13 | fin-payments | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 14 | fin-cashbook | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 15 | fin-pricelists | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 16 | hr-employees | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 17 | hr-departments | PASS | PASS | PARTIAL | PASS | **FAIL** | **FAIL** |
| 18 | hr-attendance | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 19 | hr-kpi | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 20 | hr-salary | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 21 | hr-rewards | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 22 | hr-competency | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 23 | hr-okr | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 24 | hr-tasks | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 25 | mfg-warehouses | PASS | PASS | PARTIAL | PASS | **FAIL** | **FAIL** |
| 26 | mfg-branches | PASS | PASS | PARTIAL | PASS | **FAIL** | **FAIL** |
| 27 | mfg-boms | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 28 | mfg-production | PASS | PASS | PARTIAL | PASS | PASS | **PASS** |
| 29 | mfg-inventory | PASS | PASS | PARTIAL | PASS | PASS | **PASS** |
| 30 | mfg-dms | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 31 | mfg-assets | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 32 | lms-courses | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 33 | lms-students | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 34 | lms-enrollments | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 35 | kn-wiki | **FAIL** | PASS | PARTIAL | PASS | PARTIAL | **FAIL** |
| 36 | kn-monitoring | **FAIL** | PASS | PARTIAL | PASS | PARTIAL | **FAIL** |
| 37 | kn-ads | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 38 | kn-campaigns | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 39 | kn-care | PASS | PASS | PARTIAL | PASS | PARTIAL | **PARTIAL** |
| 40 | crit-roles | PASS | PASS | PARTIAL | PASS | **FAIL** | **FAIL** |
| 41 | pos-materials | PASS | **FAIL** | PARTIAL | PASS | PARTIAL | **FAIL** |

**Tổng kết:**
- PASS: 5 trang (12%)
- PARTIAL: 29 trang (71%)
- FAIL: 7 trang (17%)

---

## Critical Issues (P0)

### BUG-UI-001 — P0 CRITICAL: /admin/warehouses — Actions column rỗng

- **Triệu chứng**: Cột Actions trong bảng Kho chỉ có VAT toggle. Không có nút Edit, không có nút Delete.
- **Impact**: Admin không thể sửa hay xóa kho hàng — dữ liệu sai tích lũy, không thể dọn dẹp.
- **Source**: Xác nhận qua cả Haiku audit + DOM audit (mfg-warehouses: CESPX chỉ có CX).
- **Assigned**: C1

### BUG-UI-002 — P0 CRITICAL: /admin/branches — Missing Delete button

- **Triệu chứng**: Grid card layout có nút Edit per card nhưng không có Delete.
- **Impact**: Chi nhánh đóng cửa không thể xóa, gây ô nhiễm dữ liệu master.
- **Source**: Haiku audit + DOM audit (mfg-branches: CEX, không có D).
- **Assigned**: C1

### BUG-UI-003 — P0 CRITICAL: /admin/hr/departments — Missing Delete (2 tables)

- **Triệu chứng**: Bảng Phòng ban và Chức danh đều có Edit icon nhưng không có Delete.
- **Impact**: Không thể xóa phòng ban/chức danh lỗi thời.
- **Source**: Haiku audit + DOM audit (hr-departments + crit-hr-dept).
- **Assigned**: C5

### BUG-UX-020 — P0 KNOWN: /pos/materials — No escape hatch

- **Triệu chứng**: Trang standalone POS, không có sidebar, không có nút Back/Home.
- **Impact**: Người dùng bị trapped — không thể thoát trang nếu không biết URL.
- **Rule vi phạm**: UX Rule #6 (Standalone pages must have hamburger/back).
- **Assigned**: UI-1

---

## P1 Issues

### BUG-UI-004 — P1: /admin/roles — Missing Delete role

- **Triệu chứng**: Trang có list roles + edit view nhưng không có Delete role button.
- **Impact**: Role rác tích lũy theo thời gian, khó quản lý phân quyền.
- **Assigned**: C1

### BUG-UI-005 — P1: /admin/wiki — API error on page load

- **Triệu chứng**: Trang kn-wiki trả về API error ngay khi load, nội dung không hiển thị.
- **Impact**: Toàn bộ knowledge base không truy cập được.
- **Assigned**: C6-platform

### BUG-UI-006 — P1: /admin/monitoring — API error on page load

- **Triệu chứng**: Tương tự kn-wiki — observability dashboard không load được.
- **Impact**: Team không thể theo dõi health hệ thống.
- **Assigned**: C6-platform

---

## Navigation Audit (UX Rule #2 + #6)

| Rule | Mô tả | Trạng thái |
|------|-------|-----------|
| Rule #2 — Escape hatch | Mọi trang cần ≥1 đường back (logo/breadcrumb/back/sidebar) | PASS — 39/41 trang có sidebar làm escape hatch |
| Rule #6 — Standalone pages | POS/KioskDisplay phải có hamburger/back vì không có sidebar | FAIL — /pos/materials không có (BUG-UX-020) |
| auth-login standalone | Trang login không có back button | Intentional — KHÔNG phải bug |
| Admin pages | Tất cả trang /admin/* có sidebar luôn visible | PASS |

**Lưu ý**: Trang `auth-login` không có escape hatch là thiết kế đúng — đây là entry point, không cần back. Chỉ có `/pos/materials` là bug thật.

---

## Responsive Summary

Dựa trên DOM audit với viewport 375/768/1440px:

| Viewport | Số trang PASS | Số trang có overflow | Ghi chú |
|---------|-------------|---------------------|---------|
| 1440px (Desktop) | 41/41 | 0 | Toàn bộ layout OK |
| 768px (Tablet) | 41/41 | 0 | Grid collapse OK |
| 375px (Mobile) | 41/41 | 0 | Không phát hiện overflow |

**Kết luận**: Không phát hiện lỗi responsive nghiêm trọng trên bất kỳ trang nào trong 3 viewport kiểm tra. Glass morphism dark theme render nhất quán.

---

## Feature Completeness Gap Analysis

Legend: C=Create E=Edit D=Delete S=Search F=Filter P=Pagination X=Export I=Import B=Bulk Sort=Sort column

| Trang | C | E | D | S | F | P | X | I | B | Sort | Gap chính |
|-------|---|---|---|---|---|---|---|---|---|------|-----------|
| com-products | V | V | V | V | - | V | V | - | - | - | Import, Bulk, Sort |
| com-categories | V | V | ? | - | - | - | V | - | - | - | Delete*, Sort, Filter |
| com-customers | V | V | - | V | - | V | V | - | - | - | Delete, Import, Bulk |
| com-suppliers | V | V | V | V | - | - | V | - | - | - | Filter, Pagination, Import |
| mfg-warehouses | V | - | - | - | - | - | V | - | - | - | **Edit, Delete, Search, Filter** |
| mfg-branches | V | V | - | - | - | - | V | - | - | - | **Delete**, Search, Filter |
| hr-departments | V | V | - | - | - | - | V | - | - | - | **Delete**, Search |
| crit-roles | V | V | - | - | - | - | V | - | - | - | **Delete** |
| kn-wiki | ERR | - | - | - | - | - | - | - | - | - | API fix cần trước |
| kn-monitoring | ERR | - | - | - | - | - | - | - | - | - | API fix cần trước |
| Tất cả còn lại | V | ? | ? | ? | - | ? | V | - | - | - | Import, Bulk, Sort toàn cục |

> *com-categories: Haiku audit xác nhận có Delete, DOM check bỏ sót vì dùng icon-only button.

**Gaps toàn cục (ảnh hưởng hầu hết trang):**
1. **Import Excel/CSV**: 0/41 trang có Import — chỉ có Export.
2. **Bulk actions**: 0/41 trang có checkbox bulk select + batch operation.
3. **Sort cột**: Hầu hết bảng không có sort theo cột.
4. **Advanced filter**: Chỉ 2-3 trang có filter, còn lại thiếu.
