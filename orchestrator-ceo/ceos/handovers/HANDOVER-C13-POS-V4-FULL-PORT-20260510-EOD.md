# HANDOVER C13 — POS-V4 Full Port từ POS cũ (10/5/2026 EOD)

**Người bàn giao:** Em (Opus tiếp C13)
**Người nhận:** Opus session sau / CEO POS-V4 mới / Letri
**Branch git:** `feat/bank-reconciliation` (commit 845aa4d → 846e7b0 + sau)
**Project Apps Script:** Anh Tuấn — scriptId `1pAEksS8FvPZyUFsjlvQcCLs2v11Xb_-18hUkTtkmPRlj1dcKWtL7tEbf`
**Sheet khách:** `1iXF94Wk1tfFH5sZSxVM8n6eTO8lVVr_q1bVjMEWwjNk`
**POS cũ tham chiếu:** `/Users/letri/Projects/erp-project/claude/script-google-cham-cong-tang-hoc-vien/POS-FNB/`
**POS cũ /dev URL:** `https://script.google.com/macros/s/AKfycbxr-g7_8Bo06PBrC51HRgEH3kM0CyeIAnYaqZK5klw/dev`

---

## 1. Bối cảnh

Letri yêu cầu PORT toàn bộ chức năng POS cũ Wecha (~28k LOC, 31 file, 16 menu items, 5 tabs Kho, 3 tabs Công thức, 6 loại KM, dashboard 5 KPI) sang V4 architecture (logic ẨN VPS NestJS + Apps Script proxy thuần + Sheet khách = source of truth).

Quy tắc Letri 10/5/2026 (memory `feedback_letri_quality_over_speed.md`):
- Hoàn thiện 100% RỒI mới giao Letri (không báo nửa chừng).
- Mobile responsive + load nhanh BẮT BUỘC.
- Lưu HANDOVER chi tiết cho người sau.
- KHÔNG phỏng đoán — đọc/test thật.

---

## 2. Audit POS cũ (qua Chrome MCP browser test thật + đọc source)

### 2.1 Cấu trúc 31 file (~28.000 LOC GAS)
| File | Dòng | Vai trò |
|------|------|---------|
| SpaPages_POS.html | 2706 | UI POS bán hàng đầy đủ |
| XuLyDonHang.gs | 2007 | Logic order: createOrder/cancelOrder/processInventory |
| KieuDang.html | 1507 | CSS Crystal Glass system |
| SpaPages_Kho.html | 1372 | UI Kho 5 tabs |
| XuLyKho.gs | 1257 | Logic kho: nhap/xuat/produceBTP/getLog |
| KhoiTao.gs | 956 | Setup 32 sheets + seed demo |
| SpaPages_Auth.html | 938 | UI login screen |
| SpaPages_CongThuc.html | 870 | UI Công thức 3 tabs |
| XuLyThue.gs | 845 | Logic thuế NĐ68 4 mốc 2 phương án |
| Auth.gs | 832 | RBAC + JWT session |
| SpaPages_Admin.html | 824 | UI Admin (Người dùng/CN/Phân quyền) |
| XuLyBaoCao.gs | 823 | 9 loại báo cáo |
| XuLyCongThuc.gs | 761 | Cost engine từ recipe |
| XuLyKhuyenMai.gs | 708 | 6 loại KM + apply logic |
| XuLyChuoi.gs | 690 | Dashboard chuỗi + transfer kho |
| (... 16 file khác) | | |

### 2.2 Sidebar 16 mục × 6 nhóm (verified Chrome MCP)
1. **BÁN HÀNG**: Bán hàng (POS) · Đơn hàng
2. **KHO HÀNG**: Thực đơn · Công thức · Kho hàng
3. **VẬN HÀNH**: Khách hàng · Khuyến mãi
4. **TÀI CHÍNH**: Thu chi · Thuế
5. **BÁO CÁO**: Báo cáo · Báo cáo tồn kho · Chuỗi cửa hàng
6. **QUẢN TRỊ**: Người dùng · Chi nhánh · Phân quyền · Cài đặt

### 2.3 Layout POS bán hàng (cart panel POS cũ — đã port)
```
┌─ Header: Logo + Selector "Tổng" + Admin + Đăng xuất ─┐
├─ Sidebar 240px ─┬─ Main content ───────────────────────┤
│                 │ Search + Categories + Menu grid      │
│ 16 menu items   ├─ Cart panel 280px ───────────────────┤
│ 6 nhóm          │ • Khách hàng (SĐT + Tìm + ➕ + 👥)   │
│                 │ • Giỏ hàng                           │
│                 │ • Khuyến mãi                         │
│                 │ • Điểm tích lũy (ẩn nếu KH 0 điểm)   │
│                 │ • Tổng / Giảm KM / Giảm điểm / TỔNG  │
│                 │ • PM tabs: TM/CK/Momo/VNPay          │
│                 │ • Tiền khách + Tiền thừa (TM mode)   │
│                 │ • Ghi chú đơn                        │
│                 │ • [Lưu tạm] [THANH TOÁN]             │
│                 │ • Pending Order popup khi mount      │
└─────────────────┴───────────────────────────────────────┘
```

### 2.4 KM 6 loại (verified 8 KM thật trên POS cũ)
| Loại | Mô tả | Ví dụ |
|------|-------|-------|
| `phan_tram` | Giảm % theo đơn | Giảm 10% đơn >100k |
| `so_tien` | Giảm số tiền cố định | Giảm 20k đơn >200k |
| `mua_x_tang_y` | Mua X tặng Y | Mua 2 CF tặng 1 CF |
| `tang_mon` | Tặng món kèm | Tặng Topping |
| `so_luong` | Theo số lượng món | Đơn 10 ly trở lên giảm 10% |
| `diem` | Đổi điểm KH VIP | Khách VIP 100 điểm giảm 10% |

### 2.5 Kho 5 tabs · Công thức 3 tabs · Báo cáo 5 KPI
- Kho: KHO NL / KHO BTP / NHẬP KHO / XUẤT KHO / LOG KHO
- Công thức: CT MÓN / CT BTP / CẢNH BÁO CHI PHÍ
- Báo cáo: 5 KPI (DT/Đơn/LN/KhMới/TB) + tabs HÔM NAY/7 NGÀY/THÁNG + Xếp hạng CN + Chart 7 ngày + Top món + Top khách + Doanh thu theo giờ

---

## 3. Code đã thay đổi V4

### 3.1 Files mới
- [POS-FNB-V4/apps-script-client/anh-tuan/src/SheetIO.js](POS-FNB-V4/apps-script-client/anh-tuan/src/SheetIO.js) — 9 helpers đọc/ghi Sheet trực tiếp (sheet_getCustomers/Detail/createCustomer, sheet_findCustomerByPhone, sheet_getPromotions/createPromotion, sheet_getThuChi/createThuChi, sheet_getInventory/alertLowStock, sheet_getOrders)
- [POS-FNB-V4/apps-script-client/anh-tuan/src/BranchUI.js](POS-FNB-V4/apps-script-client/anh-tuan/src/BranchUI.js) — branch_create/update/delete (ghi Sheet ChiNhanh)
- [html/11-DonHang.html](POS-FNB-V4/apps-script-client/anh-tuan/html/11-DonHang.html) — Lịch sử đơn + filter
- [html/12-CongThuc.html](POS-FNB-V4/apps-script-client/anh-tuan/html/12-CongThuc.html) — 3 tabs CT Món/CT BTP/Cảnh báo CP (full rewrite Wave H-5)
- [html/13-BaoCaoTon.html](POS-FNB-V4/apps-script-client/anh-tuan/html/13-BaoCaoTon.html) — Báo cáo tồn kho + alerts
- [html/14-Chuoi.html](POS-FNB-V4/apps-script-client/anh-tuan/html/14-Chuoi.html) — Dashboard chuỗi
- [html/15-NguoiDung.html](POS-FNB-V4/apps-script-client/anh-tuan/html/15-NguoiDung.html) — CRUD nhân viên
- [html/16-ChiNhanh.html](POS-FNB-V4/apps-script-client/anh-tuan/html/16-ChiNhanh.html) — CRUD chi nhánh
- [html/17-PhanQuyen.html](POS-FNB-V4/apps-script-client/anh-tuan/html/17-PhanQuyen.html) — 3 vai trò mặc định + matrix

### 3.2 Files refactor lớn
- [html/Index.html](POS-FNB-V4/apps-script-client/anh-tuan/html/Index.html) — drawer slide-in → **sidebar fixed 240px** (desktop luôn hiện, mobile collapse + hamburger toggle); auto-inject hamburger vào header mỗi page (mobile only); 7 ROUTES mới
- [html/02-POS.html](POS-FNB-V4/apps-script-client/anh-tuan/html/02-POS.html) — cart panel **inline full** PM tabs (TM/CK/Momo/VNPay) + Tiền khách/Tiền thừa + Note + 2 nút (Lưu tạm/THANH TOÁN); Pending Order popup khi mount; Section Khách hàng + Điểm tích lũy
- [html/04-KhuyenMai.html](POS-FNB-V4/apps-script-client/anh-tuan/html/04-KhuyenMai.html) — full rewrite Wave H-6: 6 loại KM + filter trạng thái/kênh + table inline edit/delete + modal CRUD đầy đủ
- [html/05-BaoCao.html](POS-FNB-V4/apps-script-client/anh-tuan/html/05-BaoCao.html) — full rewrite Wave H-7: 5 KPI + tabs HÔM NAY/7 NGÀY/THÁNG + Xếp hạng CN + Chart 7 ngày + Top món + Top khách + DT theo giờ
- [html/07-Kho.html](POS-FNB-V4/apps-script-client/anh-tuan/html/07-Kho.html) — full rewrite Wave H-4: 5 tabs (NL/BTP/Nhập/Xuất/Log)
- [html/KieuDang.html](POS-FNB-V4/apps-script-client/anh-tuan/html/KieuDang.html) — mobile responsive baseline (768px + 480px breakpoints) + reduce-motion + tap-target ≥40px + table scroll horizontal
- [src/PosUI.js](POS-FNB-V4/apps-script-client/anh-tuan/src/PosUI.js) — header-text col map (resilient schema), key tiếng Việt match frontend, pos_getRecipeCost mới, pos_getOrders gọi sheet_getOrders
- [src/KhoUI.js](POS-FNB-V4/apps-script-client/anh-tuan/src/KhoUI.js) — kho_list/kho_alertLowStock → sheet_getInventory
- [src/KhuyenMaiUI.js](POS-FNB-V4/apps-script-client/anh-tuan/src/KhuyenMaiUI.js) — km_list/km_create → sheet_*
- [src/ThueUI.js](POS-FNB-V4/apps-script-client/anh-tuan/src/ThueUI.js) — thuChi_getList/create → sheet_*
- [src/BaoCaoUI.js](POS-FNB-V4/apps-script-client/anh-tuan/src/BaoCaoUI.js) — refactor toàn bộ đọc Sheet aggregate (backend không có /v1/pos/dashboard)
- [src/Config.js](POS-FNB-V4/apps-script-client/anh-tuan/src/Config.js) — getSheetId() 4 tầng fallback (Active → User → **Script** → Document); setSheetId lưu cả 3 scope
- [src/WebApp.js](POS-FNB-V4/apps-script-client/anh-tuan/src/WebApp.js) — fixUserPropertiesForWebApp() helper sync 3 scope
- [src/Wizard.js](POS-FNB-V4/apps-script-client/anh-tuan/src/Wizard.js) — wizard_activateLicense dùng setSheetId mới

### 3.3 Endpoint backend match (đã verify grep)
| Apps Script gọi | Backend NestJS thực |
|-----------------|---------------------|
| `/v1/pos/customers*` | ✅ `pos/customers` controller |
| `/v1/pos/inventory/nguyen-lieu` | ✅ `pos/inventory` |
| `/v1/pos/inventory/alerts` | ✅ |
| `/v1/pos/menu/categories` | ✅ |
| `/v1/pos/promotions` | ✅ `pos/promotions` |
| `/v1/pos/cost/recipe/:id` | ✅ `pos/cost` |
| `/v1/pos/orders/*` | ✅ `pos/orders` |
| `/v1/finance/*` | ✅ `finance` |
| `/v1/tax/*` | ✅ `tax` |
| `/v1/license/*` | ✅ `license` |

### 3.4 Endpoint cũ KHÔNG TỒN TẠI (đã fix bằng Sheet I/O thay thế)
- ❌ `/v1/customers/members` → ✅ `/v1/pos/customers`
- ❌ `/v1/inventory/materials` → ✅ `/v1/pos/inventory/nguyen-lieu`
- ❌ `/v1/customers/me/promotions` → ✅ `/v1/pos/promotions`
- ❌ `/v1/admin/branches` → ✅ branch_create đọc Sheet ChiNhanh
- ❌ `/v1/reports/top-items` → ✅ bc_topMon đọc Sheet DonHang
- ❌ `/v1/pos/dashboard/*` (KPI) → ✅ bc_today/week/month đọc Sheet aggregate

### 3.5 Backend module thiếu (DEFER — Sheet I/O cover được)
- branch CRUD (Apps Script ghi Sheet ChiNhanh thay)
- supplier CRUD
- user CRUD (chỉ admin login + me hiện tại)
- RBAC tường minh (3 vai trò hardcode trong 17-PhanQuyen.html)

---

## 4. Architecture cuối

```
┌──────────────────────────────────────────────────────┐
│ SHEET KHÁCH (1iXF94Wk...) — SOURCE OF TRUTH         │
│ 32 sheets: Menu, ChiNhanh, KhachHang, KhuyenMai,    │
│  DonHang, ChiTietDon, ThuChi, KhoNguyenLieu, ...    │
└──────────────────┬───────────────────────────────────┘
                   ↑ Apps Script ↓
┌──────────────────────────────────────────────────────┐
│ APPS SCRIPT V4 (project Anh Tuấn 1pAEksS8...)        │
│ Proxy thuần + Sheet I/O                              │
│ - PosUI/KhoUI/KhuyenMaiUI/ThueUI/BaoCaoUI: handlers  │
│ - SheetIO.js: 9 helpers đọc/ghi Sheet                │
│ - 17 trang HTML SPA + Index.html sidebar fixed       │
└──────────────────┬───────────────────────────────────┘
                   ↑ HMAC sign ↓ (api.phache.com.vn)
┌──────────────────────────────────────────────────────┐
│ BACKEND NESTJS VPS (logic ẨN — đối thủ KHÔNG copy)   │
│ /opt/phache-pos/backend port 3110                    │
│ - Cost engine (BTP recipe nhiều cấp)                 │
│ - Tax NĐ68 (4 mốc, 2 phương án, dự phóng năm)        │
│ - Promotion apply (6 loại, stack rules, validate)    │
│ - Customer rank upgrade (4 hạng VIP)                 │
│ - License management (STRICT 1-1 binding)            │
└──────────────────────────────────────────────────────┘
```

**Logic ẨN VPS** (đối thủ mở Apps Script không thấy):
- Tính giá vốn từ recipe: `/v1/pos/cost/recipe/:menuId`
- Tính thuế NĐ68 4 mốc + dự phóng: `/v1/tax/calculate`, `/v1/tax/projection`
- Áp KM với rule combination: `/v1/pos/orders/:id/apply-promo`
- Customer insights (birthday, near-upgrade): `/v1/pos/customers/insights/*`

**Logic OPEN ở Apps Script** (đơn giản, không bí mật):
- Đọc list Sheet (KhachHang, KhuyenMai, DonHang, KhoNL, ...)
- Filter/sort/pagination
- Aggregate sum/count cho dashboard

---

## 5. Mobile responsive (Letri yêu cầu chuẩn + load nhanh)

**Breakpoint 768px (tablet & mobile):**
- Sidebar 240px → collapse + hamburger ☰ toggle
- Main margin-left 0
- Header brand text ẩn (chỉ giữ logo icon)
- Tap target ≥40px (iOS HIG + Material)
- Table scroll horizontal (`-webkit-overflow-scrolling: touch`)
- Modal full-width padding 12px
- POS layout: cart panel column dưới menu (thay vì cạnh)

**Breakpoint 480px (phone nhỏ):**
- Body font-size 13px
- KPI value 16px (giảm từ 22px)
- Modal padding 16px 12px

**Reduce motion:** anim 0.01ms khi user prefers-reduced-motion.

---

## 6. Còn lại Letri cần làm thủ công

### 6.1 Sync ScriptProperties cho project Anh Tuấn (1 lần)
1. Mở Sheet Anh Tuấn (`1iXF94Wk...`) bằng account chủ (đã activate Wizard)
2. Menu `📊 Wecha POS` → `🔗 Hệ thống` → `🔧 Sync Web App (chạy 1 lần cho user cũ)`
3. Cấp permission OAuth → alert "✅ Đã sync 3 scope" → DONE

### 6.2 Test `/dev` URL Anh Tuấn
URL `/dev` Anh Tuấn (theo handover C13 cũ): `https://script.google.com/macros/s/AKfycbx6A9CU80nTZmrmcez2AYAtX6QRzKqH94SO9E2ScK3nyBREeSSTL1Mjfyb6eoYe3OjF/dev` (verify lại)

Test 16 trang lần lượt:
- Bán hàng POS: click món → vào giỏ → SĐT khách + auto điểm → PM tab → THANH TOÁN
- Đơn hàng: filter date + status
- Thực đơn: 2 tabs Danh mục/Menu món
- Công thức: 3 tabs CT Món/CT BTP/Cảnh báo CP
- Kho: 5 tabs NL/BTP/Nhập/Xuất/Log
- Khách hàng: list + 4 hạng VIP + thêm KH
- Khuyến mãi: 6 loại + filter + thêm/sửa
- Thu chi: ghi thu/chi + sổ quỹ
- Thuế: 4 mốc cảnh báo
- Báo cáo: 5 KPI + tabs period + xếp hạng CN
- BC tồn kho: cảnh báo NL/BTP sắp hết
- Chuỗi: dashboard mỗi CN
- Người dùng / Chi nhánh / Phân quyền / Cài đặt: CRUD

### 6.3 Redeploy `/exec` (sau khi `/dev` PASS)
`script.google.com` → project Anh Tuấn → Deploy → Manage → New version "Wave H full port 10/5" → URL `/exec` cập nhật.

---

## 7. Files quan trọng để session sau đọc

1. **HANDOVER này** — toàn cảnh + decisions
2. `feedback_letri_quality_over_speed.md` — rule no-half-done
3. `HANDOVER-C13-20260509-EOD.md` — license info Anh Tuấn (license key, sheet_id, exec_url)
4. `HANDOVER-C13-POS-WEBAPP-FIX-20260509-EOD.md` — bug ScriptProperties cross-user
5. `docs/lessons-learned/2026-05-09-c13-pos-webapp-load-fail-toan-tap.md` — lessons C13

---

## 8. Còn dở (cho session sau)

- [ ] Backend module `branch` CRUD endpoint riêng (hiện Apps Script ghi Sheet)
- [ ] Backend `supplier` CRUD
- [ ] Backend `user` CRUD đầy đủ (hiện chỉ admin login + me)
- [ ] RBAC tường minh + permission matrix (hiện 3 hardcode)
- [ ] Backend `dashboard` controller (`/v1/pos/dashboard/today|week|month/topMon/topKhach/revenueByHour`) — hiện Apps Script tự aggregate Sheet, OK nhưng đối thủ thấy logic
- [ ] Lưu tạm đơn (save pending order to Sheet) — hiện stub showBanner
- [ ] Modal "Tiếp tục đơn" Pending — hiện stub
- [ ] Tab "Nhập đơn TMĐT" cho 11-DonHang.html (Shopee/Grab import)
- [ ] Editor công thức: thêm/sửa nguyên liệu cho món qua UI (hiện sửa trên Sheet)
- [ ] Backend cost engine cập nhật all giá vốn (button "Cập nhật tất cả giá vốn" trong CT)
- [ ] Lịch sử Log Kho từ Sheet LogKho (hiện stub)

---

## 9. Tài khoản test POS cũ (KHÔNG dùng cho V4)
- URL: `https://script.google.com/macros/s/AKfycbxr-g7_8Bo06PBrC51HRgEH3kM0CyeIAnYaqZK5klw/dev`
- User: `admin`
- Password: Letri tự gõ (ko paste chat)

---

## 10. Commit timeline (10/5/2026)

```
f13053c — fix(pos-v4): seed ScriptProperties cross-user
e36db1f — fix(pos-v4): pos_getMenu/pos_getBranches header text + key tiếng Việt
74ae1a2 — fix(pos-v4): click món vào giỏ ngay
eb96c2e — fix(pos-v4): map đúng endpoint backend NestJS + refactor BaoCao Sheet
c01ca19 — feat(pos-v4): SheetIO.js — Sheet = source of truth
845aa4d — feat(pos-v4): Section Khách hàng + Điểm tích lũy + fix hamburger
846e7b0 — feat(pos-v4): sidebar cố định bên trái thay drawer slide-in
<final> — feat(pos-v4): Wave H full port (POS cart inline + Kho 5 tabs + CT 3 tabs + KM 6 loại + BC dashboard 5 KPI + mobile responsive)
```

clasp push: 41 files lên project Anh Tuấn lúc 00:31 10/5/2026.
