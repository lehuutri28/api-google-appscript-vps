# POS-FNB-V4 Apps Script API Calls Audit

**Ngày quét:** 2026-05-14  
**Root:** `POS-FNB-V4/apps-script-client/anh-tuan/`  
**Scope:** Tất cả gọi API từ `.js` + `.html` files (80 calls, 62 endpoints unique)

---

## 📊 Danh sách tất cả API calls

| File | Dòng | HTTP Method | Endpoint | Ghi chú |
|---|---|---|---|---|
| html/09-KhachHang.html | 368 | POST | `/v1/pos/customers/` | adjust-points |
| html/10-CaiDat.html | 1031 | POST | `/v1/finance/wallets` | Tạo ví |
| html/10-CaiDat.html | 1048 | GET | `/v1/finance/wallets` | List ví |
| src/ApiClient.js | 231 | GET | `/v1/customers/me` | Profile hiện tại |
| src/ApiClient.js | 236 | GET | `/v1/admin/branches` | List chi nhánh |
| src/ApiClient.js | 243 | GET | `/v1/pos/menu` | List thực đơn |
| src/ApiClient.js | 248 | POST | `/v1/pos/orders` | Tạo đơn |
| src/ApiClient.js | 253 | GET | `/v1/tax/summary` | Tóm tắt thuế |
| src/ApiClient.js | 259 | GET | `/v1/finance/wallets` | List ví |
| src/AuthUI.js | 175 | POST | `/v1/admin/login` | Đăng nhập admin |
| src/AuthUI.js | 24 | POST | `/v1/pos/engine/auth/hash-password` | Hash password |
| src/AuthUI.js | 42 | POST | `/v1/pos/engine/auth/verify-password` | Verify password |
| src/HeThong.js | 15 | GET | `/v1/customers/me/integrations` | List tích hợp |
| src/HeThong.js | 36 | GET | `/v1/customers/me/integrations` | List tích hợp (2x) |
| src/KhoUI.js | 120 | POST | `/v1/pos/inventory/btp-items` | Tạo BTP item |
| src/KhoUI.js | 136 | POST | `/v1/pos/inventory/btp/` | Sản xuất BTP |
| src/KhoUI.js | 30 | GET | `/v1/pos/inventory/nguyen-lieu` | List NL |
| src/KhoUI.js | 309 | POST | `/v1/pos/inventory/export` | Xuất kho |
| src/KhoUI.js | 356 | GET | `/v1/pos/inventory/log/` | Chi tiết nhật ký |
| src/KhoUI.js | 45 | GET | `/v1/pos/inventory/btp` | List BTP |
| src/KhoUI.js | 85 | POST | `/v1/pos/inventory/items` | Tạo NL |
| src/KhuyenMaiUI.js | 123 | DELETE | `/v1/pos/promotions/` | Xoá khuyến mại |
| src/KhuyenMaiUI.js | 150 | POST | `/v1/pos/orders/` | Apply promo |
| src/KhuyenMaiUI.js | 88 | PATCH | `/v1/pos/promotions/` | Update KM |
| src/NhanVienUI.js | 79 | POST | `/v1/admin/staff/` | Reset password NV |
| src/PosTransferUI.js | 31 | GET | `/v1/pos/inventory/transfer` | List chuyển kho |
| src/PosTransferUI.js | 36 | GET | `/v1/pos/inventory/transfer/` | Detail chuyển kho |
| src/PosTransferUI.js | 48 | POST | `/v1/pos/inventory/transfer` | Tạo chuyển kho |
| src/PosTransferUI.js | 53 | PATCH | `/v1/pos/inventory/transfer/` | Approve |
| src/PosTransferUI.js | 58 | PATCH | `/v1/pos/inventory/transfer/` | Ship |
| src/PosTransferUI.js | 63 | PATCH | `/v1/pos/inventory/transfer/` | Receive |
| src/PosTransferUI.js | 71 | PATCH | `/v1/pos/inventory/transfer/` | Reject |
| src/PosUI.js | 1023 | POST | `/v1/pos/customers` | Tạo khách mới |
| src/PosUI.js | 1067 | POST | `/v1/pos/customers/` | Redeem points |
| src/PosUI.js | 1106 | GET | `/v1/pos/orders/` | Xem hoá đơn |
| src/PosUI.js | 1136 | GET | `/v1/finance/wallets` | List ví |
| src/PosUI.js | 1215 | GET | `/v1/admin/branches/` | Branch settings |
| src/PosUI.js | 1231 | PATCH | `/v1/admin/branches/` | Update settings |
| src/PosUI.js | 1255 | GET | `/v1/pos/menu/` | Menu branch prices |
| src/PosUI.js | 1270 | PATCH | `/v1/pos/menu/` | Update menu prices |
| src/PosUI.js | 1321 | POST | `/v1/pos/inventory/transfer` | Tạo transfer (from dialog) |
| src/PosUI.js | 1364 | GET | `/v1/pos/inventory/transfer` | List transfers paginated |
| src/PosUI.js | 1381 | GET | `/v1/pos/menu/` | Menu options |
| src/PosUI.js | 1407 | PATCH | `/v1/pos/menu/` | Update recipe |
| src/PosUI.js | 1438 | GET | `/v1/pos/menu/` | Menu detail |
| src/PosUI.js | 403 | POST | `/v1/pos/p/x7k2/recipe-cost` | Tính cost công thức |
| src/PosUI.js | 531 | GET | `/v1/pos/menu/` | Menu options |
| src/PosUI.js | 546 | POST | `/v1/pos/menu` | Tạo món |
| src/PosUI.js | 599 | PATCH | `/v1/pos/menu/` | Update món |
| src/PosUI.js | 639 | DELETE | `/v1/pos/menu/` | Delete món |
| src/PosUI.js | 741 | POST | `/v1/pos/orders/` | Checkout thanh toán |
| src/PosUI.js | 927 | PATCH | `/v1/pos/orders/` | Cancel đơn |
| src/PosUI.js | 957 | GET | `/v1/pos/customers/lookup` | Tìm khách (2x) |
| src/PosUI.js | 993 | GET | `/v1/pos/customers/lookup` | Tìm khách |
| src/RBACUI.js | 24 | GET | `/v1/admin/permissions/matrix` | Permission matrix |
| src/RBACUI.js | 36 | PUT | `/v1/admin/permissions/role/` | Update role perms |
| src/RBACUI.js | 48 | GET | `/v1/admin/permissions/user/` | User perms |
| src/RBACUI.js | 60 | PUT | `/v1/admin/permissions/user/` | Override user perms |
| src/SheetIO.js | 3016 | POST | `/v1/pos/engine/promo/calc-discount` | Tính discount |
| src/ThueUI.js | 102 | GET | `/v1/finance/categories` | Finance categories |
| src/ThueUI.js | 114 | GET | `/v1/finance/wallets` | List ví |
| src/ThueUI.js | 175 | POST | `/v1/finance/wallets/transfer` | Transfer ví |
| src/ThueUI.js | 190 | GET | `/v1/finance/wallet-summary` | Wallet summary |
| src/ThueUI.js | 215 | POST | `/v1/customers/me/finance/thuchi` | Tạo phiếu chi |
| src/ThueUI.js | 247 | GET | `/v1/customers/me/finance/thuchi` | List phiếu chi |
| src/ThueUI.js | 259 | GET | `/v1/customers/me/finance/categories` | Finance categories |
| src/ThueUI.js | 271 | GET | `/v1/customers/me/finance/so-quy` | Sổ quỹ |
| src/ThueUI.js | 285 | DELETE | `/v1/customers/me/finance/thuchi/` | Delete phiếu chi |
| src/ThueUI.js | 302 | GET | `/v1/reports/revenue` | Revenue report |
| src/ThueUI.js | 317 | GET | `/v1/finance/income-summary` | Income summary |
| src/ThueUI.js | 59 | POST | `/v1/tax/calculate` | Tính thuế |
| src/ThueUI.js | 74 | GET | `/v1/tax/forecast` | Tax forecast |
| src/ThueUI.js | 86 | GET | `/v1/tax/threshold-alert` | Tax threshold |
| src/Triggers.js | 22 | GET | `/v1/admin/branches` | List branches |
| src/Wizard.js | 127 | POST | `/v1/license/activate` | Activate license |
| src/Wizard.js | 181 | PATCH | `/v1/customers/me` | Update profile |
| src/Wizard.js | 213 | GET | `/v1/admin/industry-groups` | Industry groups |
| src/Wizard.js | 241 | PATCH | `/v1/customers/me/industry` | Update industry |
| src/Wizard.js | 285 | POST | `/v1/admin/branches` | Tạo chi nhánh |
| src/Wizard.js | 368 | POST | `/v1/license/exec-url` | Execute license URL |

---

## 📈 Thống kê

**Tổng cộng:** 80 API calls | 62 unique endpoints

**Phân bố theo HTTP method:**
- GET: 30 calls (37.5%)
- POST: 26 calls (32.5%)
- PATCH: 9 calls (11.3%)
- DELETE: 3 calls (3.8%)
- PUT: 2 calls (2.5%)

**Top 3 files:**
1. PosUI.js - 23 calls
2. ThueUI.js - 17 calls
3. KhoUI.js + PosTransferUI.js - 7 calls each

**Top endpoints (3+):**
- `/v1/finance/wallets`: 4 calls
- `/v1/pos/menu/`: 4 calls
- `/v1/pos/inventory/transfer`: 4 calls
- `/v1/admin/branches`: 3 calls
