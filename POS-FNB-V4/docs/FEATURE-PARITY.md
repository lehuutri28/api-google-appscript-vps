# FEATURE PARITY — POS-FNB v3 → v4
> Nguồn sự thật cho Sprint 0. Đọc từ source thật, KHÔNG bịa.
> Kiến trúc v4 (Cách B): Giữ Google Sheet làm DB + Backend NestJS tại api.phache.com.vn

---

## 1. TỔNG QUAN CODEBASE

| Chỉ số | Giá trị |
|--------|---------|
| Tổng file `.gs` | 22 file |
| Vị trí chính | `/POS-FNB/src/` (17 file) + `/Skills-pos-fnb-wecha/files/` (1 file) + root legacy (1 file) |
| Phiên bản app hiện tại | 1.1.0 (ghi trong Updater.gs) |
| Số sheet DB | 32 sheet + 4 sheet ẩn hệ thống (_SystemVersion, _MigrationHistory, _BackupRegistry, bản snapshot) |
| Backend mới (v4) | https://api.phache.com.vn (NestJS, đã có trong Updater.gs) |

### Tóm tắt kiến trúc 5 dòng

1. **Entry point**: `doGet()` render file `Index.html` → SPA chạy trên GAS Web App URL `/exec`
2. **Session**: Token ngẫu nhiên lưu trong `CacheService.ScriptCache` (TTL 6 giờ) + ghi backup vào sheet `Sessions`
3. **DB**: Mỗi sheet = một bảng; row 1 = header; đọc/ghi qua `sheetToJSON()` / `appendToSheet()` / `updateRowById()`
4. **RBAC**: Mỗi API endpoint gọi `checkPermission(params, 'PERM_CODE')` trước khi xử lý; quyền = role mặc định + override cá nhân
5. **Multi-branch**: `filterByBranch()` lọc `branch_id`; `branch_id='ALL'` = dữ liệu toàn chuỗi; `GiaBanCN` override giá theo chi nhánh

---

## 2. DANH SÁCH HÀM PUBLIC THEO FILE

### 2.1 `src/Code.gs` — Entry Point (~111 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `onOpen()` | — | void | Tạo menu "⚙️ KHỞI TẠO APP POS" trong Google Sheets UI | Giữ Sheet |
| `moAppPOS()` | — | void | Mở iframe modal 1300×820 trỏ đến URL deployment | Giữ Sheet |
| `khoiTaoVaCapQuyen()` | — | void | Cấp OAuth + gọi `initializeDatabase()` nếu có | Giữ Sheet |
| `doGet(e)` | GAS event | HtmlOutput | Render `Index.html` với title + viewport | Giữ Sheet |
| `include(filename)` | string | string | Nhúng file HTML con vào template | Giữ Sheet |

---

### 2.2 `src/Constants.gs` — Hằng số (~140 dòng)

| Hằng / Object | Nội dung | Sprint v4 |
|---------------|----------|-----------|
| `SHEET_NAMES` | 32 key → tên sheet (chuỗi tiếng Việt không dấu) | Sprint 1 |
| `DEFAULT_SHOP_NAME` | `'Cà Phê Nhà Mình'` | Sprint 1 |
| `DIEM_CONFIG` | 10.000đ = 1 điểm; 1 điểm = 1.000đ; 4 hạng: 500k/2M/10M | Sprint 3 |
| `TAX_CONSTANTS` | Ngưỡng Nghị định 68/2025; VAT 5%; TNCN 2%/17% | Sprint 2 |
| `ALL_PERMISSIONS` | 29 mã quyền (code, name, module) | Sprint 1 |
| `ROLE_DEFAULT_PERMISSIONS` | 5 role: ADMIN/MANAGER/CASHIER/WAREHOUSE/VIEWER | Sprint 1 |
| `DEFAULT_THU_CATEGORIES` | Danh mục thu mặc định | Sprint 5 |
| `DEFAULT_CHI_CATEGORIES` | Danh mục chi mặc định | Sprint 5 |

*(Không có hàm public trong file này — chỉ khai báo hằng)*

---

### 2.3 `src/KhoiTao.gs` — Khởi tạo DB

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `setupSheet(name, headers, ssOverride)` | string, array, SS | Sheet | Tạo/cập nhật sheet: header hàng 1, freeze, bold, màu nền | Sprint 1 |
| `setupAllSheets(ss)` | Spreadsheet | void | Tạo tất cả 32 sheet theo `SHEET_HEADERS` | Sprint 1 |
| `hardResetAndSeedDatabase()` | — | void | **Xóa sạch + seed lại** toàn bộ dữ liệu (nguy hiểm, dùng dev) | Bỏ (chỉ dev) |
| `initializeDatabase()` | — | void | Khởi tạo an toàn: chỉ thêm sheet thiếu, không xóa data | Sprint 1 |

---

### 2.4 `src/Auth.gs` — Xác thực (~833 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `hashPassword(password)` | string | string | SHA-256 + salt `_pos_fnb_salt_2026` | Sprint 1 |
| `login(params)` | {username, password} | {success, token, user} | Xác thực → sinh token → ghi Sessions → load quyền + chi nhánh | Sprint 1 |
| `logout(params)` | {_token} | {success} | Xóa khỏi cache + vô hiệu hóa dòng Sessions | Sprint 1 |
| `getCurrentUser(token)` | string | userObject | Cache-first → fallback đọc sheet Sessions | Sprint 1 |
| `validateSession(params)` | {_token} | {success, user} | Wrapper mỏng cho frontend kiểm tra session | Sprint 1 |
| `setupInitial(params)` | {admin_username, password, branch_name, ...} | {success} | Wizard lần đầu: tạo admin + chi nhánh + role + quyền + cài đặt cửa hàng | Sprint 1 |
| `resetForNewCustomer()` | — | {success} | Xóa data giao dịch, giữ cấu hình hệ thống | Giữ Sheet |
| `getInitialSetupStatus()` | — | {needs_setup: bool} | Kiểm tra đã có user chưa (để hiện wizard) | Sprint 1 |
| `changePassword(params)` | {_token, old_password, new_password} | {success} | Đổi mật khẩu tự thay với xác thực mật khẩu cũ | Sprint 1 |
| `adminResetPassword(params)` | {_token, user_id, new_password} | {success} | Admin đặt lại mật khẩu bất kỳ user (cần MANAGE_USERS) | Sprint 1 |
| `debugSessionsSheet(params)` | {_token} | {success, diagnostics} | Chẩn đoán sức khỏe sheet Sessions | Bỏ (dev tool) |
| `_seedPermissions(adminRoleId)` | string | void | Private: seed ALL_PERMISSIONS vào sheet | Sprint 1 |

---

### 2.5 `src/RBAC.gs` — Phân quyền (~427 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getUserPermissions(userId)` | string | string[] | Gộp quyền role + override cá nhân | Sprint 1 |
| `hasPermission(user, permCode)` | userObj, string | bool | Kiểm tra 1 quyền | Sprint 1 |
| `hasAllPermissions(user, permCodes)` | userObj, string[] | bool | Tất cả phải có | Sprint 1 |
| `hasAnyPermission(user, permCodes)` | userObj, string[] | bool | Bất kỳ 1 quyền | Sprint 1 |
| `checkPermission(params, requiredPerm)` | params, string | {user} hoặc {error} | Validate token + kiểm tra quyền; dùng ở MỌI endpoint | Sprint 1 |
| `getAllPermissions()` | — | Permission[] | Trả về ALL_PERMISSIONS | Sprint 1 |
| `getDefaultPermissionsForRole(roleName)` | string | string[] | Quyền mặc định theo role | Sprint 1 |
| `getPermissionMatrix(params)` | {_token} | matrix | Ma trận quyền đầy đủ cho UI (cần MANAGE_USERS) | Sprint 1 |
| `saveRolePermissions(params)` | {_token, role_id, permissions[]} | {success} | Ghi đè quyền role vào sheet | Sprint 1 |
| `saveUserPermissions(params)` | {_token, user_id, grants[], revokes[]} | {success} | Lưu override cá nhân | Sprint 1 |

---

### 2.6 `src/SheetUtils.gs` — Tiện ích Sheet (~334 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getSheet(name)` | string | Sheet | Lấy hoặc tạo sheet; có ghost sheet detection | Sprint 1 |
| `sheetToJSON(sheetName)` | string | Object[] | Đọc toàn bộ sheet → mảng object theo header | Sprint 1 |
| `appendToSheet(sheetName, obj)` | string, Object | void | Append 1 dòng theo thứ tự header | Sprint 1 |
| `updateRowById(sheetName, idColName, idValue, updates)` | string, string, *, Object | bool | Tìm + cập nhật dòng khớp | Sprint 1 |
| `deleteRowById(sheetName, idColName, idValue)` | string, string, * | bool | Xóa dòng khớp | Sprint 1 |
| `generateId(prefix, sheetName, idColName)` | string, string, string | string | LockService-protected sequential ID (VD: DH001, TT002) | Sprint 1 |
| `filterByBranch(dataArray, user, activeBranch)` | array, userObj, string | array | Multi-tenant filter: `ALL` thấy tất cả, CN chỉ thấy của mình | Sprint 1 |
| `formatVND(n)` | number | string | Format tiền VND (1.000.000 ₫) | Sprint 1 |
| `formatDateVN(d)` | Date? | string | dd/MM/yyyy HH:mm:ss Asia/Ho_Chi_Minh | Sprint 1 |
| `_parseDateFlexible(v)` | * | Date | Parse VN hoặc ISO date string | Sprint 1 |

---

### 2.7 `src/XuLyMenu.gs` — Thực đơn (~433 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getCategories(params)` | {_token} | {success, data[]} | Danh mục sắp xếp theo sort_order | Sprint 3 |
| `saveCategory(params)` | {_token, id?, name, icon, sort_order} | {success} | Tạo/cập nhật danh mục + kiểm tra tên trùng | Sprint 3 |
| `deleteCategory(params)` | {_token, id} | {success} | Kiểm tra FK Menu trước khi xóa | Sprint 3 |
| `getMenuItems(params)` | {_token, _active_branch} | {success, data[]} | Danh sách món + margin % + tên danh mục | Sprint 3 |
| `saveMenuItem(params)` | {_token, id?, name, price, category_id, ...} | {success} | Tạo/cập nhật món (cost KHÔNG sửa tay — chỉ qua Cost Engine) | Sprint 3 |
| `deleteMenuItem(params)` | {_token, id} | {success} | Xóa FK: ChiTietDon, CT_MON, CostCache, GiaBanCN | Sprint 3 |
| `getMenuForPOS(params)` | {_token, _active_branch} | {success, data[]} | Chỉ món active + giá CN override + thông tin danh mục | Sprint 3 |

---

### 2.8 `src/XuLyKhachHang.gs` — Khách hàng (~481 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getCustomers(params)` | {_token} | {success, data[]} | Toàn chuỗi (không lọc CN), sort theo tên | Sprint 3 |
| `saveCustomer(params)` | {_token, id?, name, phone, email, ...} | {success} | Tạo/cập nhật + kiểm tra SĐT trùng + format text (@) | Sprint 3 |
| `deleteCustomer(params)` | {_token, id} | {success} | Kiểm tra FK DonHang | Sprint 3 |
| `getCustomerBySdt(params)` | {_token, sdt} | {success, data} | Tìm kiếm mờ theo SĐT (normalize đầu số 0) | Sprint 3 |
| `updateCustomerPoints(customerId, diemCong, diemTru, orderTotal, orderId)` | string, num, num, num, string | void | Internal: cập nhật điểm + hạng + ghi LogDiem | Sprint 3 |
| `adjustPoints(params)` | {_token, customer_id, diem, ly_do} | {success} | Admin điều chỉnh điểm thủ công (cần ADJUST_POINTS) | Sprint 3 |
| `getCustomerHistory(params)` | {_token, customer_id} | {success, orders[], point_logs[]} | 5 đơn gần nhất + toàn bộ log điểm | Sprint 3 |

---

### 2.9 `src/XuLyKhuyenMai.gs` — Khuyến mãi (~709 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `pingTest(params)` | {_token} | {pong: true} | Health check tối giản, không phụ thuộc | Bỏ |
| `getKMForPOS(params)` | {_token, _active_branch} | {success, data[]} | Danh sách KM cho POS, pattern OUTER SAFETY | Sprint 3 |
| `debugKMSetup(params)` | {_token} | diagnostics | Chẩn đoán sheet KM | Bỏ (dev tool) |
| `getPromotions(params)` | {_token, mode?} | {success, data[]} | mode='manage'\|'pos'; tự hết hạn KM quá ngày | Sprint 3 |
| `getActivePromotions(params)` | {_token, _active_branch} | {success, data[]} | Chỉ KM đang active + chưa hết ngày | Sprint 3 |
| `savePromotion(params)` | {_token, id?, ten_km, loai, gia_tri, ...} | {success} | 6 loại: phan_tram/so_tien/so_luong/mua_x_tang_y/tang_mon/diem | Sprint 3 |
| `deletePromotion(params)` | {_token, id} | {success} | Xóa đơn giản | Sprint 3 |
| `applyPromotion(maKm, tongTien, items, kenhBan, branchId, khachHang)` | ... | {discount, mo_ta} | Validate + tính chiết khấu + tăng da_su_dung | Sprint 3 |

---

### 2.10 `src/XuLyKho.gs` — Kho nguyên liệu (~1258 dòng, file lớn nhất)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getNguyenLieu(params)` | {_token, _active_branch} | {success, data[]} | NL theo CN + gộp KhoTong (branch_id='ALL') | Sprint 3 |
| `saveNguyenLieu(params)` | {_token, id?, ten, don_vi, ...} | {success} | Tạo/cập nhật NL | Sprint 3 |
| `deleteNguyenLieu(params)` | {_token, id} | {success} | Kiểm tra FK CongThucBTP | Sprint 3 |
| `getBTP(params)` | {_token, _active_branch} | {success, data[]} | Danh sách BTP theo CN | Sprint 3 |
| `saveBTP(params)` | {_token, id?, ten, don_vi, ...} | {success} | Tạo/cập nhật BTP (auto btp_id: BTP001...) | Sprint 3 |
| `deleteBTP(params)` | {_token, id} | {success} | Kiểm tra FK CongThucMon | Sprint 3 |
| `nhapKho(params)` | {_token, loai, item_id, so_luong, don_gia, ...} | {success} | Nhập kho: weighted average cost + ghi NhapKho+LogKho + auto link NCC | Sprint 3 |
| `xuatKho(data)` | {loai, item_id, so_luong, branch_id, ly_do, user_id} | {success} | Xuất nội bộ: cho phép âm tồn kho kèm cảnh báo | Sprint 3 |
| `xuatKhoUser(params)` | {_token, ...} | {success} | Wrapper public của xuatKho + kiểm tra quyền | Sprint 3 |
| `produceBTP(params)` | {_token, btp_id, so_luong, ...} | {success} | Sản xuất BTP: trừ NL + tính cost + cộng tồn BTP | Sprint 3 |
| `getStockAlerts(params)` | {_token, _active_branch} | {success, data[]} | NL dưới ngưỡng cảnh báo | Sprint 3 |
| `getNhapKhoHistory(params)` | {_token, _active_branch, filters} | {success, data[]} | Lịch sử nhập kho có filter | Sprint 3 |
| `getXuatKhoHistory(params)` | {_token, _active_branch, filters} | {success, data[]} | Lịch sử xuất kho có filter | Sprint 3 |
| `getLogKho(params)` | {_token, _active_branch, filters} | {success, data[]} | Log kho toàn diện có filter | Sprint 3 |
| `getStockReport(params)` | {_token, _active_branch, tu_ngay, den_ngay} | {success, data[]} | Báo cáo tồn + phân tích hao phí | Sprint 3 |

---

### 2.11 `src/XuLyCongThuc.gs` — Công thức / Cost Engine (~730 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getRecipeBTP(params)` | {_token, btp_id} | {success, data[]} | Công thức BTP + tên NL + giá nhập | Sprint 3 |
| `saveRecipeBTP(params)` | {_token, btp_id, ingredients[]} | {success} | Lưu CT BTP (xóa cũ + ghi mới) + auto tính giá BTP | Sprint 3 |
| `getRecipeItem(params)` | {_token, menu_id} | {success, data[]} | Công thức món + thành phần NL+BTP | Sprint 3 |
| `saveRecipeItem(params)` | {_token, menu_id, ingredients[]} | {success} | Lưu CT món (xóa cũ + ghi mới) + auto tính giá vốn | Sprint 3 |
| `calculateBTPcost(btpId)` | string | number | Tính giá 1 đơn vị BTP = SUM(NL.qty × NL.gia_nhap_tb) / ton_kho | Sprint 3 |
| `getBTPUnitCost(params)` | {_token, btp_id} | {success, data} | Real-time BTP cost, không ghi cache, kèm breakdown | Sprint 3 |
| `calculateItemCost(itemId)` | string | number | NL cost + BTP cost → cập nhật Menu.cost + CostCache | Sprint 3 |
| `updateAllCosts(params)` | {_token} | {success, btpCount, itemCount} | Tính lại toàn bộ: BTP trước → Món sau (cần MANAGE_RECIPE) | Sprint 3 |
| `getCostWarnings(params)` | {_token} | {success, data[]} | Cảnh báo: loss/low_margin/no_recipe/zero_cost (margin ngưỡng 40%) | Sprint 3 |
| `getIngredientList(params)` | {_token} | {success, nguyen_lieu[], btp[]} | Dropdown NL+BTP cho UI chỉnh công thức | Sprint 3 |

---

### 2.12 `src/XuLyDonHang.gs` — Đơn hàng (~1150 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `generateOrderId(branchId)` | string | string | Mã hiển thị DH+yyyyMMdd+seq (chỉ đọc 100 dòng cuối) | Sprint 3 |
| `createOrder(params)` | {_token, items[], thanh_toan[], ma_km?, diem_su_dung?, customer_id?, ...} | {success, order_id, receipt} | **14 bước POS**: dedup→validate→KM→điểm→ghi DonHang→ChiTietDon→ThanhToan→ThuChi→trừ kho→tích điểm | Sprint 3 |
| `savePendingOrder(params)` | {_token, items[], ...} | {success, order_id} | Lưu tạm status='wait_pay': ghi DonHang+ChiTietDon nhưng KHÔNG ghi ThanhToan/trừ kho/tích điểm | Sprint 3 |
| `getPendingOrders(params)` | {_token, _active_branch} | {success, data[]} | Danh sách đơn chờ thanh toán của CN | Sprint 3 |
| `deletePendingOrder(params)` | {_token, order_id} | {success} | Xóa đơn tạm (chỉ status wait_pay) | Sprint 3 |
| `payPendingOrder(params)` | {_token, order_id, thanh_toan[], ma_km?, ...} | {success, receipt} | Thanh toán đơn tạm: xóa cũ → gọi lại createOrder | Sprint 3 |
| `createOrderFromExternal(params)` | {_token, kenh_ban, items[], ma_don_ngoai?, ...} | {success, order_id} | Đơn TMDT (Shopee/Grab): không áp KM nội bộ, không tích điểm | Sprint 5 |
| `_appendChiTietDonBatch(sheetName, orderId, orderItems)` | string, string, array | void | Private: ghi nhiều dòng ChiTietDon trong 1 lock duy nhất | Sprint 3 |

---

### 2.13 `src/XuLyThue.gs` — Thuế Nghị định 68 (~498 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getTaxSummary(params)` | {_token, tu_ngay, den_ngay} | {success, data} | **Core thuế**: YTD DT → mốc → 2 phương án (% DT vs LN) → projection | Sprint 2 |
| `_getTaxConfig()` | — | Object | Đọc sheet CauHinhThue + cache 5 phút | Sprint 2 |
| `_getTaxThresholds()` | — | Threshold[] | Đọc sheet MocCanhBaoThue hoặc fallback hardcode | Sprint 2 |
| `_xacDinhMoc(revProj)` | number | {moc, ten, mau} | Phân loại DT dự kiến vào 1 trong 4 mốc ND68 | Sprint 2 |
| `_tinhThueTheoDoanhThu(revProj)` | number | {vat, tncn, total} | Phương án 1: VAT 3% + TNCN 1,5% trên phần vượt | Sprint 2 |
| `_tinhThueTheoLoiNhuan(revProj, profitProj)` | number, number | {vat, tncn, total} | Phương án 2: VAT 3% + TNCN 20% trên lợi nhuận | Sprint 2 |

> **Quan trọng**: CauHinhThue và MocCanhBaoThue là data sheet, không phải hardcode → cập nhật luật KHÔNG cần sửa code.

---

### 2.14 `src/XuLyBaoCao.gs` — Báo cáo (~542 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getDashboardData(params)` | {_token, tu_ngay, den_ngay, _active_branch} | {success, data} | KPI: DT/đơn/lợi nhuận/khách mới; trend so kỳ trước; biểu đồ 7 ngày; top 5 món; DT theo kênh; cảnh báo kho + thuế | Sprint 5 |
| `getChainDashboard(params)` | {_token, tu_ngay, den_ngay} | {success, data} | getDashboardData(ALL) + bảng xếp hạng chi nhánh | Sprint 5 |
| `getTopProducts(params)` | {_token, _active_branch, tu_ngay, den_ngay, top_n?} | {success, data[]} | Top N món bán chạy theo kỳ | Sprint 5 |
| `getRevenueByDay(params)` | {_token, _active_branch, tu_ngay, den_ngay} | {success, data[]} | DT từng ngày trong kỳ | Sprint 5 |

---

### 2.15 `src/XuLyThuChi.gs` — Thu Chi / Tài chính (~539 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `_recordSaleIncome(orderId, branchId, userId, total, paymentMethod, now)` | ... | void | Internal: auto-ghi bán hàng vào ThuChi 'thu' ngay khi tạo đơn | Sprint 5 |
| `createThuChi(params)` | {_token, ngay, loai, danh_muc, so_tien, ...} | {success} | Tạo phiếu thu/chi thủ công (cần MANAGE_FINANCE) | Sprint 5 |
| `getThuChi(params)` | {_token, _active_branch, tu_ngay, den_ngay, loai?, danh_muc?} | {success, data[], totals} | Danh sách + tổng theo kỳ + filter | Sprint 5 |
| `updateThuChi(params)` | {_token, id, ...fields} | {success} | Cập nhật phiếu | Sprint 5 |
| `deleteThuChi(params)` | {_token, id} | {success} | Xóa phiếu | Sprint 5 |
| `getBranchFinancials(branchId, tuNgay, denNgay)` | string, string, string | {revenue, expenses, netProfit} | P&L: revenue=ThuChi.thu; expenses=ThuChi.chi; COGS=0 (gộp vào chi) | Sprint 5 |
| `getChainFinancials(tuNgay, denNgay)` | string, string | {branches[], total} | P&L toàn chuỗi: từng CN + dòng tổng | Sprint 5 |
| `getDanhMucThuChi()` | — | {thu[], chi[]} | Danh mục mặc định | Sprint 5 |

> **Nguồn sự thật tài chính**: ThuChi, KHÔNG phải DonHang. DonHang chỉ để tra cứu đơn hàng.

---

### 2.16 `src/XuLyCaiDat.gs` — Cài đặt (~303 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getShopSettingsFromSheet()` | — | Object | Đọc sheet CaiDat, hỗ trợ 2 format (key='main' flat hoặc key-value pairs) | Sprint 1 |
| `saveShopSettingsDirect(params)` | {_token, ...settings} | {success} | Upsert key='main' row (cần MANAGE_SETTINGS) | Sprint 1 |
| `getBranchSettings(branchId)` | string | Object | Đọc CaiDatCN cho CN cụ thể | Sprint 1 |
| `saveBranchSettings(params)` | {_token, branch_id, ...} | {success} | Upsert cài đặt CN | Sprint 1 |
| `getShopSettings(params)` | {_token, _active_branch?} | {success, data} | Merged: CN > chuỗi (CN ưu tiên) | Sprint 1 |

---

### 2.17 `src/XuLyChiNhanh.gs` — Chi nhánh (~241 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getBranches(params)` | {_token} | {success, data[]} | Tất cả CN kể cả inactive (cần MANAGE_BRANCHES) | Sprint 1 |
| `getActiveBranches(params)` | {_token} | {success, data[]} | Chỉ CN is_active=true (mọi user đăng nhập) | Sprint 1 |
| `saveBranch(params)` | {_token, id?, branch_name, address, ...} | {success} | Tạo/cập nhật CN + auto-tạo CaiDatCN mặc định | Sprint 1 |
| `deleteBranch(params)` | {_token, id} | {success} | Kiểm tra FK: users, orders, inventory | Sprint 1 |

---

### 2.18 `src/XuLyChuoi.gs` — Chuỗi / Điều chuyển (~691 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `createDieuChuyen(params)` | {_token, tu_cn, den_cn, items[]} | {success, dc_id} | Bước 1: tạo phiếu điều chuyển, status='cho_duyet' | Sprint 3 |
| `duyetDieuChuyen(params)` | {_token, dc_id, chap_nhan} | {success} | Bước 2: duyệt/từ chối (cần APPROVE_TRANSFER) | Sprint 3 |
| `xuatDieuChuyen(params)` | {_token, dc_id} | {success} | Bước 3: xác nhận xuất, gọi xuatKho(), status='dang_van_chuyen' | Sprint 3 |
| `nhanDieuChuyen(params)` | {_token, dc_id, items_nhan[]} | {success} | Bước 4: xác nhận nhận, cộng tồn CN đích, ghi hao phí | Sprint 3 |
| `getDieuChuyen(params)` | {_token, _active_branch, status?} | {success, data[]} | Danh sách phiếu có filter | Sprint 3 |
| `getDieuChuyenDetail(params)` | {_token, dc_id} | {success, data} | Phiếu + chi tiết | Sprint 3 |
| `getGiaBanCN(params)` | {_token, _active_branch} | {success, data[]} | Bảng giá bán theo CN (cần EDIT_PRICE) | Sprint 3 |
| `saveGiaBanCN(params)` | {_token, branch_id, prices[]} | {success} | Bulk save giá CN (xóa cũ + ghi mới) | Sprint 3 |
| `resetGiaBanCN(params)` | {_token, branch_id} | {success} | Xóa tất cả override giá của 1 CN | Sprint 3 |
| `getItemPrice(itemId, branchId)` | string, string | number | Internal: giá CN → fallback giá global | Sprint 3 |

---

### 2.19 `src/XuLyNguoiDung.gs` — Người dùng (~290 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getUsers(params)` | {_token, _active_branch} | {success, data[]} | Danh sách user theo CN, bỏ password_hash | Sprint 1 |
| `saveUser(params)` | {_token, id?, username, role_id, branch_id, ...} | {success} | Tạo (hash password, kiểm tra username trùng) hoặc cập nhật (không đổi pass) | Sprint 1 |
| `deleteUser(params)` | {_token, id} | {success} | Không tự xóa mình | Sprint 1 |
| `resetPassword(params)` | {_token, user_id, new_password} | {success} | Admin đặt lại mật khẩu | Sprint 1 |
| `toggleUserStatus(params)` | {_token, user_id} | {success} | Bật/tắt user, không tự khóa mình | Sprint 1 |

---

### 2.20 `src/XuLyNhaCungCap.gs` — Nhà cung cấp (~280 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `getSuppliers(params)` | {_token, _active_branch, search?, nl_id?} | {success, data[]} | Filter theo CN + NL + text search (cần IMPORT_STOCK) | Sprint 5 |
| `saveSupplier(params)` | {_token, id?, name, phone, id_nguyenlieu, ...} | {success} | Tạo/cập nhật NCC; normalize id_nguyenlieu thành CSV | Sprint 5 |
| `deleteSupplier(params)` | {_token, id} | {success} | Xóa đơn giản | Sprint 5 |

---

### 2.21 `Skills-pos-fnb-wecha/files/Updater.gs` — Hệ thống cập nhật (~922 dòng)

| Hàm | Params | Return | Logic tóm tắt | Sprint v4 |
|-----|--------|--------|---------------|-----------|
| `checkForUpdates_silent()` | — | void | Auto-check khi mở Sheet (throttle 24h), hiện notification nếu có bản mới | Sprint 1 |
| `checkForUpdates_manual()` | — | void | Gọi từ menu, hiện dialog kết quả | Sprint 1 |
| `showUpdateDetails()` | — | void | Hiện modal HTML chi tiết manifest từ cache | Sprint 1 |
| `executeUpdate(consents)` | {sheet_name: bool} | {success} | Backup → migrate → log → report về api.phache.com.vn | Sprint 1 |
| `getCurrentVersion()` | — | string | Đọc sheet _SystemVersion hoặc init | Sprint 1 |
| `addUpdaterMenu(menu)` | UIMenu | UIMenu | Thêm submenu "🔄 Cập nhật" vào menu hiện có | Sprint 1 |
| `showCurrentVersion()` | — | void | Alert phiên bản | Sprint 1 |
| `showMigrationHistory()` | — | void | Hiện sheet _MigrationHistory | Sprint 1 |
| `showBackupRegistry()` | — | void | Hiện sheet _BackupRegistry | Sprint 1 |

**SHEET_CLASSIFICATION trong Updater.gs** (quan trọng cho migration v4):

| Loại | Sheet | Hành động |
|------|-------|-----------|
| SYSTEM | Quyen, ChucVu, MocCanhBaoThue | Ghi đè được, backup trước |
| CONFIG_MERGE | CauHinhThue, CaiDat, CaiDatCN | Chỉ thêm key mới, giữ cũ |
| MASTER_APPEND | Menu, DanhMuc, KhoNguyenLieu, KhoBTP, CongThucBTP, CongThucMon, NhaCungCap, KhuyenMai, GiaBanCN | Thêm dòng mới, không sửa cũ |
| DATA_NO_TOUCH | NguoiDung, QuyenChucVu, QuyenCaNhan, Sessions, ChiNhanh, NhapKho, XuatKho, LogKho, DonHang, ChiTietDon, ThanhToan, KhachHang, LogDiem, ThuChi, CostCache, DieuChuyenKho, CTDieuChuyen | TUYỆT ĐỐI không đụng |

---

### 2.22 Root `Code.gs` — Legacy standalone (KHÔNG dùng trong src/)

> File này là phiên bản standalone cũ (khoảng 900 dòng) với schema 24 bảng tên tiếng Anh (users, orders, products...). **Bỏ hoàn toàn trong v4.** Lưu ý: salt mật khẩu khác với src/ (`_fnb_salt_2026` vs `_pos_fnb_salt_2026`) → không tương thích.

---

## 3. KIỂM KÊ THÀNH PHẦN UI

### 3.1 Menu Google Sheets (src/Code.gs)
- Menu chính: `⚙️ KHỞI TẠO APP POS`
  - Item: `🚀 Mở ứng dụng POS` → `moAppPOS()`
  - Separator
  - Item: `🔑 Cấp quyền & Khởi tạo` → `khoiTaoVaCapQuyen()`
- Submenu từ Updater: `🔄 Cập nhật` (thêm qua `addUpdaterMenu()`)
  - Item: `Kiểm tra bản mới` → `checkForUpdates_manual()`
  - Item: `Xem lịch sử cập nhật` → `showMigrationHistory()`
  - Item: `Xem backup` → `showBackupRegistry()`
  - Item: `Phiên bản hiện tại` → `showCurrentVersion()`

### 3.2 Modal Dialogs
| Dialog | Kích thước | Nội dung |
|--------|------------|---------|
| App POS chính | 1300×820px | iframe nhúng URL deployment |
| Chi tiết cập nhật | 700×600px | HTML manifest với checkbox consent từng sheet |
| Alert cập nhật | GAS default | Thông báo có bản mới |
| Alert kết quả update | GAS default | Success/fail + backup URL |

### 3.3 HTML Files (không đọc src nhưng xác định qua include())
- `Index.html` — SPA chính (render qua `doGet()`)
- `Styles` — CSS (nhúng qua `include('Styles')`)
- Các component HTML khác (nhúng theo cùng pattern)

---

## 4. SCHEMA SHEET DATABASE (32 sheet)

### Sheet nhóm RBAC & Auth

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `NguoiDung` | id, username, password_hash, full_name, role_id, branch_id, phone, email, status, created_at | DATA_NO_TOUCH |
| `ChucVu` | id, role_code, role_name, description | SYSTEM |
| `Quyen` | id, code, name, module | SYSTEM |
| `QuyenChucVu` | id, role_id, permission_code | DATA_NO_TOUCH |
| `QuyenCaNhan` | id, user_id, permission_code, granted | DATA_NO_TOUCH |
| `Sessions` | token, user_id, username, role_id, branch_id, created_at, expires_at | DATA_NO_TOUCH |

### Sheet nhóm Cửa hàng & Cài đặt

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `ChiNhanh` | id, branch_name, address, phone, is_active, created_at | DATA_NO_TOUCH |
| `CaiDat` | key, value, description | CONFIG_MERGE |
| `CaiDatCN` | branch_id, branch_name, receipt_header, receipt_footer, printer_type, tax_enabled, point_enabled | CONFIG_MERGE |

### Sheet nhóm Thực đơn

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `DanhMuc` | id, name, icon, sort_order, is_active | MASTER_APPEND |
| `Menu` | id, name, category_id, price, cost, unit, image_url, is_active, description, created_at | MASTER_APPEND |
| `GiaBanCN` | id, menu_id, branch_id, price, is_active | MASTER_APPEND |

### Sheet nhóm Kho

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `KhoNguyenLieu` | id, ten, don_vi, ton_kho, gia_nhap_tb, nguong_canh_bao, branch_id, updated_at | MASTER_APPEND |
| `KhoBTP` | id, btp_id, ten, don_vi, ton_kho, gia_thanh, branch_id, updated_at | MASTER_APPEND |
| `CongThucBTP` | id, btp_id, nl_id, so_luong, don_vi | MASTER_APPEND |
| `CongThucMon` | id, menu_id, loai, ingredient_id, so_luong, don_vi | MASTER_APPEND |
| `NhapKho` | id, ngay, loai, item_id, ten, so_luong, don_gia, thanh_tien, branch_id, ghi_chu, created_by, supplier_id | DATA_NO_TOUCH |
| `XuatKho` | id, ngay, loai, item_id, ten, so_luong, branch_id, ly_do, created_by | DATA_NO_TOUCH |
| `LogKho` | id, ngay, item_id, loai, ten, ton_truoc, so_luong, ton_sau, ly_do, branch_id, created_by | DATA_NO_TOUCH |
| `CostCache` | menu_id, menu_name, cost, has_error, updated_at | DATA_NO_TOUCH |

### Sheet nhóm Bán hàng

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `DonHang` | id, order_id, branch_id, customer_id, user_id, subtotal, discount, tax, total, payment_method, status, promo_id, points_used, note, channel, created_at | DATA_NO_TOUCH |
| `ChiTietDon` | id, order_id, branch_id, menu_id, menu_name, price, cost, quantity, subtotal, status, note, created_at | DATA_NO_TOUCH |
| `ThanhToan` | id, order_id, phuong_thuc, so_tien, ngay, ghi_chu, branch_id | DATA_NO_TOUCH |
| `KhuyenMai` | id, ten_km, loai, gia_tri, min_order, max_discount, is_active, ngay_bat_dau, ngay_ket_thuc, description, so_lan_toi_da, da_su_dung, trang_thai, branch_id, kenh_ap_dung, dieu_kien | MASTER_APPEND |

### Sheet nhóm Khách hàng

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `KhachHang` | id, name, phone, email, points, total_spent, hang, branch_id, created_at, ghi_chu | DATA_NO_TOUCH |
| `LogDiem` | id, customer_id, loai, diem, ly_do, order_id, ngay | DATA_NO_TOUCH |

### Sheet nhóm Tài chính & Chuỗi

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `ThuChi` | id, ngay, loai, danh_muc, mo_ta, so_tien, phuong_thuc, branch_id, created_by, created_at | DATA_NO_TOUCH |
| `DieuChuyenKho` | id, ngay, tu_cn, den_cn, trang_thai, ghi_chu, created_by, approved_by, created_at | DATA_NO_TOUCH |
| `CTDieuChuyen` | id, dc_id, loai, item_id, ten, so_luong, don_vi | DATA_NO_TOUCH |
| `NhaCungCap` | id, supplier_id, name, phone, email, id_nguyenlieu, branch_id, created_at, ghi_chu | MASTER_APPEND |

### Sheet nhóm Thuế

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `CauHinhThue` | key, value, label, mo_ta, is_active, updated_at | CONFIG_MERGE |
| `MocCanhBaoThue` | moc_id, nguong_min, nguong_max, ten, mau, icon, mo_ta, ke_khai, ke_khai_chu_ky, hddt, so_sach, phat, is_active, updated_at | SYSTEM |

### Sheet ẩn hệ thống (Updater)

| Sheet | Cột | Ghi chú |
|-------|-----|---------|
| `_SystemVersion` | sheet_name, schema_version, last_migrated, locked, notes | Hidden, auto-created |
| `_MigrationHistory` | executed_at, version_from, version_to, success, applied_count, skipped_count, backup_url, error | Hidden |
| `_BackupRegistry` | backup_id, backup_name, backup_url, version_before, created_at | Hidden |

---

## 5. SPRINT PORT MAPPING

### Sprint 1 — Auth + RBAC + License + Settings + Branch

Port từ GAS sang NestJS endpoint + vẫn dùng Google Sheet làm storage:

| Hàm GAS | NestJS Endpoint (đề xuất) | Ghi chú |
|---------|---------------------------|---------|
| `login()` | POST /v1/auth/login | Giữ logic hash SHA-256 + salt |
| `logout()` | POST /v1/auth/logout | |
| `validateSession()` | GET /v1/auth/me | |
| `changePassword()` | POST /v1/auth/change-password | |
| `setupInitial()` | POST /v1/auth/setup | Wizard lần đầu |
| `getInitialSetupStatus()` | GET /v1/auth/setup-status | |
| `checkPermission()` | Middleware NestJS | Guard tái sử dụng |
| `getUserPermissions()` | GET /v1/rbac/user/:id/permissions | |
| `getPermissionMatrix()` | GET /v1/rbac/matrix | |
| `saveRolePermissions()` | PUT /v1/rbac/role/:id | |
| `saveUserPermissions()` | PUT /v1/rbac/user/:id | |
| `getUsers()` | GET /v1/users | |
| `saveUser()` | POST/PUT /v1/users | |
| `deleteUser()` | DELETE /v1/users/:id | |
| `toggleUserStatus()` | PATCH /v1/users/:id/status | |
| `adminResetPassword()` | POST /v1/users/:id/reset-password | |
| `getBranches()` | GET /v1/branches | |
| `getActiveBranches()` | GET /v1/branches/active | |
| `saveBranch()` | POST/PUT /v1/branches | |
| `deleteBranch()` | DELETE /v1/branches/:id | |
| `getShopSettings()` | GET /v1/settings | |
| `saveShopSettingsDirect()` | PUT /v1/settings | |
| `getBranchSettings()` | GET /v1/settings/branch/:id | |
| `saveBranchSettings()` | PUT /v1/settings/branch/:id | |
| `checkForUpdates_silent/manual()` | Giữ GAS | Updater vẫn chạy trong GAS |

### Sprint 2 — Tax Engine (Nghị định 68/2025)

| Hàm GAS | NestJS Endpoint (đề xuất) | Ghi chú |
|---------|---------------------------|---------|
| `getTaxSummary()` | GET /v1/tax/summary | Params: tu_ngay, den_ngay |
| `_getTaxConfig()` | Internal service | Đọc sheet CauHinhThue |
| `_getTaxThresholds()` | Internal service | Đọc sheet MocCanhBaoThue |

> Không cần port `_xacDinhMoc`, `_tinhThueTheoDoanhThu`, `_tinhThueTheoLoiNhuan` — tích hợp thẳng vào service layer.

### Sprint 3 — POS + Inventory + Promo + Customer + Cost

| Module | Hàm GAS | NestJS Endpoints |
|--------|---------|-----------------|
| Menu | getCategories, saveCategory, deleteCategory, getMenuItems, saveMenuItem, deleteMenuItem, getMenuForPOS | GET/POST/PUT/DELETE /v1/menu/categories; /v1/menu/items; GET /v1/menu/pos |
| Khách hàng | getCustomers, saveCustomer, deleteCustomer, getCustomerBySdt, adjustPoints, getCustomerHistory | /v1/customers/* |
| Điểm | updateCustomerPoints (internal) | Gọi nội bộ sau createOrder |
| Khuyến mãi | getPromotions, getActivePromotions, savePromotion, deletePromotion, applyPromotion | /v1/promotions/* |
| Kho | getNguyenLieu, saveNguyenLieu, deleteNguyenLieu, getBTP, saveBTP, deleteBTP, nhapKho, xuatKhoUser, produceBTP, getStockAlerts, getNhapKhoHistory, getXuatKhoHistory, getLogKho, getStockReport | /v1/inventory/* |
| Công thức | getRecipeBTP, saveRecipeBTP, getRecipeItem, saveRecipeItem, calculateBTPcost, getBTPUnitCost, calculateItemCost, updateAllCosts, getCostWarnings, getIngredientList | /v1/recipes/* |
| Đơn hàng | createOrder, savePendingOrder, getPendingOrders, deletePendingOrder, payPendingOrder | /v1/orders/* |
| Điều chuyển | createDieuChuyen, duyetDieuChuyen, xuatDieuChuyen, nhanDieuChuyen, getDieuChuyen, getDieuChuyenDetail | /v1/transfers/* |
| Giá CN | getGiaBanCN, saveGiaBanCN, resetGiaBanCN | /v1/branches/:id/pricing |

### Sprint 5 — Webhook + ERP Analytics + Reports + Finance + Suppliers

| Module | Hàm GAS | NestJS Endpoints |
|--------|---------|-----------------|
| TMDT | createOrderFromExternal | POST /v1/orders/external |
| Báo cáo | getDashboardData, getChainDashboard, getTopProducts, getRevenueByDay | /v1/reports/* |
| Tài chính | createThuChi, getThuChi, updateThuChi, deleteThuChi, getBranchFinancials, getChainFinancials | /v1/finance/transactions; /v1/finance/branch/:id; /v1/finance/chain |
| Nhà cung cấp | getSuppliers, saveSupplier, deleteSupplier | /v1/suppliers/* |

### Giữ Sheet — Logic chỉ chạy trong GAS (không port sang NestJS)

| Hàm | Lý do giữ trong GAS |
|-----|---------------------|
| `onOpen()` | Tích hợp Google Sheets UI |
| `moAppPOS()` | Mở modal Sheets |
| `khoiTaoVaCapQuyen()` | Cấp OAuth lần đầu |
| `doGet(e)` | Web App entry point |
| `include(filename)` | HTML template engine |
| `setupSheet()`, `setupAllSheets()`, `initializeDatabase()` | Quản lý cấu trúc Sheet |
| `checkForUpdates_*`, `executeUpdate()`, `addUpdaterMenu()` | Updater tích hợp Sheets |
| `resetForNewCustomer()` | Xóa data demo trực tiếp trên Sheet |

### Bỏ — Không cần trong v4

| Hàm / File | Lý do |
|------------|-------|
| Root `Code.gs` (legacy) | Schema cũ 24 bảng tiếng Anh, salt khác, không tương thích |
| `hardResetAndSeedDatabase()` | Dev tool, không dùng production |
| `debugSessionsSheet()` | Dev diagnostic |
| `debugKMSetup()` | Dev diagnostic |
| `pingTest()` | Thay bằng healthcheck NestJS `/v1/health` |
| `adminResetPassword()` trong Auth.gs | Trùng với `resetPassword()` trong XuLyNguoiDung.gs → giữ 1 |

---

## 6. TÍNH NĂNG ĐỀ XUẤT BỎ — CÓ LÝ DO

### 6.1 Root Code.gs (legacy standalone)

**Vấn đề**: File tồn tại song song với `src/`, schema khác (24 bảng tiếng Anh), salt mật khẩu khác (`_fnb_salt_2026` vs `_pos_fnb_salt_2026`). Nếu ai vô tình gọi function từ root Code.gs sẽ conflict với src/.

**Đề xuất**: Archive vào `_archive/legacy/Code_legacy.gs`, không deploy.

### 6.2 `hardResetAndSeedDatabase()`

**Vấn đề**: Hàm xóa sạch toàn bộ dữ liệu, chỉ dùng để dev/test. Nếu khách hàng vô tình gọi sẽ mất toàn bộ data.

**Đề xuất**: Xóa khỏi production build hoặc thêm guard `if (IS_DEVELOPMENT_MODE)`.

### 6.3 Dev diagnostic functions

`debugSessionsSheet()`, `debugKMSetup()`, `pingTest()` — các hàm này không có giá trị với khách hàng, làm lộ thông tin nội bộ khi bị gọi.

**Đề xuất**: Xóa hoặc bảo vệ bằng ADMIN_ONLY check.

### 6.4 Trùng lặp reset password

`adminResetPassword()` trong `Auth.gs` và `resetPassword()` trong `XuLyNguoiDung.gs` có chức năng gần như giống nhau.

**Đề xuất**: Hợp nhất vào `XuLyNguoiDung.gs`, xóa trong `Auth.gs`.

### 6.5 COGS chưa tính trong P&L

**Hiện tại**: `getBranchFinancials()` ghi chú `COGS=0 (folded into expenses)` — giá vốn hàng bán không được tách riêng trong báo cáo tài chính.

**Đề xuất v4**: Sprint 5 nên tính COGS từ `ChiTietDon.cost × quantity` → báo cáo P&L mới có: Doanh thu - COGS = Lợi nhuận gộp; Lợi nhuận gộp - Chi phí vận hành = EBIT.

### 6.6 Điểm tích chưa xét theo kênh bán

**Hiện tại**: `updateCustomerPoints()` tích điểm cho mọi đơn, kể cả TMDT. Thực tế có thể muốn không tích điểm cho Shopee/Grab.

**Đề xuất v4**: Thêm điều kiện `if (channel === 'pos') tich_diem()` trong `createOrder()`.

---

## PHỤ LỤC — MAPPING MÃ QUYỀN (29 quyền)

| Mã quyền | Module | Dùng ở file |
|----------|--------|-------------|
| VIEW_DASHBOARD | REPORT | XuLyBaoCao |
| VIEW_REPORT | REPORT | XuLyBaoCao |
| CREATE_ORDER | ORDER | XuLyDonHang |
| VIEW_ORDER | ORDER | XuLyDonHang |
| CANCEL_ORDER | ORDER | XuLyDonHang |
| CREATE_TMDT_ORDER | ORDER | XuLyDonHang |
| MANAGE_MENU | MENU | XuLyMenu |
| VIEW_RECIPE | RECIPE | XuLyCongThuc |
| MANAGE_RECIPE | RECIPE | XuLyCongThuc |
| EDIT_PRICE | PRICE | XuLyChuoi |
| VIEW_INVENTORY | INVENTORY | XuLyKho |
| IMPORT_STOCK | INVENTORY | XuLyKho, XuLyNhaCungCap |
| EXPORT_STOCK | INVENTORY | XuLyKho |
| MANAGE_INVENTORY | INVENTORY | XuLyKho |
| TRANSFER_STOCK | TRANSFER | XuLyChuoi |
| APPROVE_TRANSFER | TRANSFER | XuLyChuoi |
| VIEW_CUSTOMER | CUSTOMER | XuLyKhachHang |
| MANAGE_CUSTOMER | CUSTOMER | XuLyKhachHang |
| ADJUST_POINTS | CUSTOMER | XuLyKhachHang |
| MANAGE_PROMOTION | PROMOTION | XuLyKhuyenMai |
| VIEW_FINANCE | FINANCE | XuLyThuChi |
| MANAGE_FINANCE | FINANCE | XuLyThuChi |
| VIEW_TAX | TAX | XuLyThue |
| MANAGE_USERS | USER | XuLyNguoiDung, RBAC |
| MANAGE_BRANCHES | BRANCH | XuLyChiNhanh |
| MANAGE_SETTINGS | SETTINGS | XuLyCaiDat |
| VIEW_CHAIN | CHAIN | XuLyChuoi, XuLyBaoCao |
| MANAGE_CHAIN | CHAIN | XuLyChuoi |
| SYSTEM_ADMIN | SYSTEM | Auth, RBAC |

---

*Tài liệu này được sinh ngày 2026-05-01 từ đọc thực tế 22 file .gs. Không bịa số liệu.*
*Người duyệt: Letri (CEO/Orchestrator)*
