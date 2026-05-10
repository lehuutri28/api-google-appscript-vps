# HANDOVER C13 — POS-V4 Wave M Session 1 (10/5/2026)

**Người bàn giao:** Em (Opus session Wave M Session 1)
**Người nhận:** Opus session Wave M Session 2 / Letri / CEO POS-V4 mới
**Branch:** `feat/pos-v4-wave-m` (base từ commit Wave L `2364e90`)
**Worktree làm việc:** `/Users/letri/Projects/erp-project/.claude/worktrees/priceless-elbakyan-31e6f9/`
**6 commit Session 1:**
- `9d53b0f` — M-1 Reset Password backend + Apps Script (8 files, 370 ins)
- `662b158` — M-2 RBAC Matrix backend + Apps Script (11 files, 1148 ins)
- `9e7c142` — M-3 Inventory Transfer 4-step backend + Apps Script Kho tab (8 files, 909 ins)
- `076a1f3` — HANDOVER initial (file này)
- `023ce44` — Fix popup Chọn KH render: bỏ id ISO, fallback tên Date-like, bỏ "đ" sau điểm
- `a47cd5b` — **M-7 Ca làm POS** (Letri thêm yêu cầu): Sheet CaPos + trang 18-CaLam + tích hợp POS badge ca + block thanh toán nếu chưa mở ca (5 files, 958 ins)

**Tổng:** 33 file mới/sửa, ~3627 dòng code, 3 migration backend chưa run prod, 1 Sheet client mới (CaPos auto-init).

---

## 1. Bối cảnh

Wave H+I+J+K+L (session trước Letri làm) đã port 14 commit cho POS V4. Handover Wave HIJKL liệt kê 6 popup còn dở + 6 backend endpoint chưa wire (mục 4.1, 4.2). Wave M là wave cuối đóng feature gap để POS V4 ngang chức năng POS-FNB cũ Wecha.

**Plan đã duyệt** (`/Users/letri/.claude/plans/polymorphic-gathering-liskov.md`):
- 6 popup × full-stack vertical slice (M-1 → M-6)
- 3 migration SQL + 3 module backend mới + 3 endpoint group
- Session 1 = M-1+M-2+M-3, Session 2 = M-4+M-5+M-6, Session 3 = test e2e + deploy
- Branch mới `feat/pos-v4-wave-m` (base Wave L), Session 3 PR merge main

---

## 2. M-1 · Reset Password (commit `9d53b0f`)

### Backend
| File | Vai trò |
|------|---------|
| [`migrations/1778800000000-PosStaff.ts`](../../../POS-FNB-V4/backend/src/database/migrations/1778800000000-PosStaff.ts) | Tạo table `apipos_pos_staff` (license_id nullable + UNIQUE per license + FK SET NULL → apipos_lic_keys + index active partial) |
| [`entities/apipos-pos-staff.entity.ts`](../../../POS-FNB-V4/backend/src/modules/pos/entities/apipos-pos-staff.entity.ts) | Entity 7 role (OWNER/MANAGER/CASHIER/BARISTA/WAREHOUSE/ACCOUNTANT/STAFF), passwordHash select:false |
| [`pos/staff/staff.module.ts`](../../../POS-FNB-V4/backend/src/modules/pos/staff/staff.module.ts) | Module + import CommonServicesModule (NonceService cho HmacGuard) |
| [`pos/staff/staff.service.ts`](../../../POS-FNB-V4/backend/src/modules/pos/staff/staff.service.ts) | `resetPassword(id, newPassword)` bcrypt cost 12 server-side, validate 6-128 ký tự |
| [`pos/staff/staff.controller.ts`](../../../POS-FNB-V4/backend/src/modules/pos/staff/staff.controller.ts) | `POST /v1/admin/staff/:id/reset-password` (HmacGuard class-level) |

### Apps Script
| File | Thay đổi |
|------|---------|
| [`html/15-NguoiDung.html`](../../../POS-FNB-V4/apps-script-client/anh-tuan/html/15-NguoiDung.html) | + nút 🔑 trong list row + modal Reset Password (input new + confirm + strength bar dynamic) + auto-clear inputs sau success/cancel |
| [`src/NhanVienUI.js`](../../../POS-FNB-V4/apps-script-client/anh-tuan/src/NhanVienUI.js) | + function `staff_resetPassword(staffId, newPassword)` gọi backend qua callApi HMAC |

### Test
- `tsc --noEmit` PASS.
- Chưa run migration prod, chưa Chrome MCP test live (cần seed user trước).

---

## 3. M-2 · RBAC Matrix (commit thứ 2 — 11 files, 1148 insertions)

### Backend
| File | Vai trò |
|------|---------|
| [`migrations/1778900000000-RbacMatrix.ts`](../../../POS-FNB-V4/backend/src/database/migrations/1778900000000-RbacMatrix.ts) | 3 table: `apipos_pos_permissions` + `_role_permissions` + `_user_overrides` + FK CASCADE override → staff. Seed 30 permissions × 7 role mặc định (OWNER all, MANAGER no admin, CASHIER bán hàng+KH, BARISTA xem, WAREHOUSE kho+báo cáo, ACCOUNTANT tài chính+KH, STAFF chỉ POS view). DENY-by-default. |
| [`entities/apipos-pos-permission.entity.ts`](../../../POS-FNB-V4/backend/src/modules/pos/entities/apipos-pos-permission.entity.ts) | Catalogue permission (key, label, group, sort) |
| [`entities/apipos-pos-role-permission.entity.ts`](../../../POS-FNB-V4/backend/src/modules/pos/entities/apipos-pos-role-permission.entity.ts) | Role × permission map, UNIQUE(role_code, permission_key) |
| [`entities/apipos-pos-user-override.entity.ts`](../../../POS-FNB-V4/backend/src/modules/pos/entities/apipos-pos-user-override.entity.ts) | Per-user override, UNIQUE(user_id, permission_key) |
| [`pos/permissions/permissions.service.ts`](../../../POS-FNB-V4/backend/src/modules/pos/permissions/permissions.service.ts) | `getMatrix()` (catalogue + roles map đảm bảo full DENY default), `updateRolePermissions(role, allowedKeys)` upsert+toggle false những key không trong list, `getUserPermissions(userId)` resolve role+override (override thắng), `updateUserOverrides(userId, items)` replace-all, `hasPermission(userId, key)` cho PermissionGuard |
| [`pos/permissions/permissions.controller.ts`](../../../POS-FNB-V4/backend/src/modules/pos/permissions/permissions.controller.ts) | `GET /v1/admin/permissions/matrix`, `PUT /role/:role`, `GET /user/:id`, `PUT /user/:id/override` (HmacGuard class-level + class-validator DTO) |
| [`common/guards/permission.guard.ts`](../../../POS-FNB-V4/backend/src/common/guards/permission.guard.ts) | `@RequirePermission('pos.checkout')` decorator + PermissionGuard đọc header `x-staff-id` → check qua service. **DENY-by-default**. Không metadata → bypass (compat). |

### Apps Script
| File | Thay đổi |
|------|---------|
| [`src/RBACUI.js`](../../../POS-FNB-V4/apps-script-client/anh-tuan/src/RBACUI.js) | 4 wrapper: `rbac_getMatrix/saveRolePermissions/getUserPermissions/saveUserOverrides` qua callApi HMAC |
| [`html/17-PhanQuyen.html`](../../../POS-FNB-V4/apps-script-client/anh-tuan/html/17-PhanQuyen.html) | Rewrite full ~310 dòng. 2 tab: Ma trận (table 7 role × 30 permission grouped 8 nhóm POS/MENU/INVENTORY/CUSTOMER/PROMOTION/FINANCE/REPORT/ADMIN, checkbox toggle, dirty tracking per role, save batch song song) + Override theo nhân viên (dropdown chọn staff → list 30 permission với pill Mặc định/Cho/Cấm). Mobile 768/480px. |

### Test
- `tsc --noEmit` PASS.
- E2E test bắt buộc cho Session 3: login staff role STAFF → call admin endpoint → expect 403; toggle off pos.checkout cho CASHIER → cashier không POS được.

---

## 4. M-3 · Inventory Transfer 4-step (commit `9e7c142`)

### Backend
| File | Vai trò |
|------|---------|
| [`migrations/1779000000000-InventoryTransfer.ts`](../../../POS-FNB-V4/backend/src/database/migrations/1779000000000-InventoryTransfer.ts) | Table `apipos_inv_transfer` với code unique `DC-YYYYMMDD-NNN`, status enum 5 giá trị có CHECK constraint, items jsonb, audit cột actor + timestamp từng bước, rejected_reason. |
| [`entities/apipos-inv-transfer.entity.ts`](../../../POS-FNB-V4/backend/src/modules/pos/entities/apipos-inv-transfer.entity.ts) | Entity + InvTransferStatus enum (cho_duyet/da_duyet/dang_van_chuyen/da_nhan/tu_choi) + InvTransferItem interface |
| [`pos/inventory/transfer/transfer.service.ts`](../../../POS-FNB-V4/backend/src/modules/pos/inventory/transfer/transfer.service.ts) | `createTransfer` (validate items + auto-sinh code), `list/getById`, `approve/ship/receive/reject`. Mỗi transition kiểm tra status hợp lệ (ConflictException nếu sai workflow). Reject cần lý do ≥3 ký tự. |
| [`pos/inventory/transfer/transfer.controller.ts`](../../../POS-FNB-V4/backend/src/modules/pos/inventory/transfer/transfer.controller.ts) | `GET /v1/pos/inventory/transfer` + `:id` + `POST` + `PATCH /:id/approve\|ship\|receive\|reject` (HmacGuard + class-validator DTO Min/MaxLength/IsUUID/IsIn/ValidateNested) |

**MVP NOTE:** chưa auto trừ tồn nguồn / cộng tồn đích vì `apipos_inv_nguyen_lieu` chưa có per-branch stock. Wave N sẽ thêm multi-branch stock + auto-adjust khi `ship`/`receive`.

### Apps Script
| File | Thay đổi |
|------|---------|
| [`src/PosTransferUI.js`](../../../POS-FNB-V4/apps-script-client/anh-tuan/src/PosTransferUI.js) | 7 wrapper: `transfer_list/get/create/approve/ship/receive/reject` |
| [`html/07-Kho.html`](../../../POS-FNB-V4/apps-script-client/anh-tuan/html/07-Kho.html) | Tab "ĐIỀU CHUYỂN" (thứ 6 sau LOG KHO) + 2 modal: Tạo phiếu (select from/to branch + dynamic items NL+BTP + lý do) + Từ chối (nhập lý do bắt buộc). Table có status badge màu theo 5 giá trị + action button theo workflow (chỉ button hợp lệ next step). Cache branches + nl/btp catalog. |

### Test
- `tsc --noEmit` PASS.
- Live test cần seed branch + NL trước.

---

## 4b. M-7 · Ca làm POS (Letri thêm yêu cầu, commit `a47cd5b`)

**Letri yêu cầu:** "thêm một trang sheet CaPos lưu các ca lên đơn POS và load toàn bộ dữ liệu theo chi nhánh và ca làm, gán nhân viên vào ca làm để biết doanh thu nhân viên theo ca".

### Architecture
- KHÔNG có backend NestJS mới, KHÔNG có migration SQL.
- Logic CRUD đơn giản → Sheet I/O thuần (theo memory rule `feedback_pos_compare_test_loop.md`).
- Sheet "CaPos" auto-init khi gọi lần đầu (18 cột, header bold xanh).

### Sheet "CaPos" — 18 cột
`Mã | Tên ca | Mã chi nhánh | Ngày | Giờ mở | Giờ đóng | Nhân viên (CSV) | Trạng thái | Tiền mở ca | Tiền đóng ca | Tiền lệch | Doanh thu | Số đơn | Ghi chú | Tạo lúc | Đóng lúc | Người mở | Người đóng`

Status enum: `dang_mo` / `da_dong` / `da_chot`. Mã sinh `CA-YYYYMMDD-NNN` (seq theo ngày).

### Files
| File | Vai trò |
|------|---------|
| `src/SheetIO.js` (+~310 dòng) | 6 helper Sheet I/O: list/currentOpen/open/close/assignStaff/revenueByStaff |
| `src/CaPosUI.js` mới | 6 wrapper validate client-side (`capos_*`) |
| `html/18-CaLam.html` mới (~530 dòng) | Tab "Ca đang mở" (grid card) + Tab "Lịch sử" (table 11 cột + filter) + 3 modal (Mở/Đóng/DT-NV) |
| `html/Index.html` | + sidebar item "🕐 Ca làm POS" + route `calam` |
| `html/02-POS.html` | + badge "🕐 Ca: <tên> · X NV" header (xanh nếu mở, đỏ nếu chưa) + auto-load on mount + re-load khi đổi CN + **block doCheckout** nếu chưa mở ca → confirm sang /calam |

### Workflow user
1. Vào `/calam` → "+ Mở ca mới" → chọn CN + tiền mở + multi-select NV → status `dang_mo`
2. Vào `/pos` → badge xanh hiện ca đang mở → bán hàng bình thường
3. Cuối ca: `/calam` → "🔒 Đóng ca" → realtime preview DT từ DonHang → NV nhập tiền thực đếm → service tính chênh lệch + status `da_dong`
4. "💰 DT/NV" trên card → modal chia DT chia đều theo số NV trong ca

### Limitation MVP — defer Wave sau
- DT chia đều theo số NV (không track NV bán từng đơn). Cần thêm cột `ma_nhan_vien_ban` vào DonHang khi tạo đơn.
- Chưa block "💾 Lưu tạm" (chỉ block "💳 THANH TOÁN").
- Chưa link `ma_ca` vào DonHang row — hiện tính DT bằng filter timestamp [tao_luc, NOW] cùng branch.

---

## 5. Migration chưa run prod (3 file cần run Session 3)

```
1778800000000-PosStaff.ts            → CREATE TABLE apipos_pos_staff + indexes + FK
1778900000000-RbacMatrix.ts          → CREATE 3 TABLES + seed 30 permissions × 7 role
1779000000000-InventoryTransfer.ts   → CREATE TABLE apipos_inv_transfer + 3 indexes
```

**Lệnh chạy** (theo PLAYBOOK 8 BƯỚC, Session 3):
```bash
cd /opt/phache-pos/backend
npm run migration:show     # Verify 3 migration mới pending
npm run migration:run      # Apply
psql -c "SELECT COUNT(*) FROM apipos_pos_permissions"  # Expect 30
psql -c "SELECT COUNT(*) FROM apipos_pos_role_permissions"  # Expect ~120 (allowed=true rows)
```

**Rollback** nếu cần: `npm run migration:revert` (3 lần để revert cả 3, theo thứ tự ngược).

---

## 6. Còn dở cho Session 2 + Session 3

### Session 2 (Wave M-4 + M-5 + M-6)
- [ ] **M-4 Print A5 phiếu thu/chi** — `06-ThuChi.html` thêm `printA5(item)` + `numberToVietnamese()` helper. Port `SpaPages_TC.html:390-421`. Frontend-only, không backend, không migration.
- [ ] **M-5 Print hoá đơn POS** — `02-POS.html` thêm `printReceipt(orderHtml)` (port `TienIchJS.html:451-469`) gọi sau `pos_completeOrder`. Layout 80mm. Frontend-only.
- [ ] **M-6 Giá bán per CN + ERP Chuỗi dashboard** —
  - Migration `1779100000000-PricePerBranch.ts`: `ALTER TABLE apipos_pos_menu_items ADD COLUMN price_per_branch jsonb DEFAULT '{}'`
  - `pos/menu/menu.controller.ts` thêm `PUT /v1/pos/menu/:id/price-per-branch`
  - `erp/erp.controller.ts` thêm `GET /v1/erp/chuoi/dashboard` aggregate doanh thu × CN
  - `14-Chuoi.html` thêm modal "Giá bán theo CN" + dashboard cards CN
  - POS runtime đọc giá theo `branchId`

### Session 3 (Test e2e + Deploy)
- [ ] Backend integration test 6 endpoint qua curl từ local
- [ ] POS Compare Test Loop qua Chrome MCP cho 6 popup (URL cũ `AKfycbxr...` vs V4 `AKfycbxy...`) theo memory rule `feedback_pos_compare_test_loop.md`
- [ ] Mobile test 768px + 480px
- [ ] PR `feat/pos-v4-wave-m` → `main` (Letri review)
- [ ] Deploy VPS theo PLAYBOOK 8 BƯỚC + run 3 migration
- [ ] HANDOVER `HANDOVER-C13-POS-V4-WAVE-M-FINAL-YYYYMMDD-EOD.md`

---

## 7. Branch state cuối Session 1

```
git log feat/pos-v4-wave-m --oneline -5
9e7c142 feat(pos-v4): M-3 Inventory Transfer 4-step
0ddbef9 feat(pos-v4): M-2 RBAC Matrix
9d53b0f feat(pos-v4): M-1 Reset Password
2364e90 feat(pos-v4): Lưu tạm đơn (Save Pending Order) ← Wave L cuối
e4e3109 feat(pos-v4): tab Nhập đơn TMĐT
```

**Chưa push**: repo local-only không có remote. Letri tự sync.

---

## 8. Test plan Session 3 (Chrome MCP compare loop)

| # | Feature | URL POS cũ | URL V4 | Tiêu chí PASS |
|---|---------|------------|--------|---------------|
| 1 | Reset Password | `AKfycbxr.../dev` → Admin → Reset PW user | `AKfycbxy.../dev` → 15-NguoiDung → 🔑 row | Modal có new + confirm + strength bar; hash bcrypt verify lại đăng nhập được |
| 2 | RBAC Matrix | Admin → Phân quyền | 17-PhanQuyen tab Ma trận | 30 permission × 7 role render đúng, toggle save 200, e2e: cấm `pos.checkout` cho CASHIER → CASHIER không POS được (403 từ PermissionGuard) |
| 3 | Override per user | (POS cũ chưa có) | 17-PhanQuyen tab Override | Chọn staff → 3 pill (Mặc định/Cho/Cấm), save replace-all |
| 4 | Inventory Transfer | Chuỗi → tạo phiếu | 07-Kho tab ĐIỀU CHUYỂN | Tạo pending → approve → ship → receive (4 click), status badge update đúng. Reject cần lý do ≥3 ký tự. Code DC-YYYYMMDD-NNN sequence theo ngày. |

**Mobile** mỗi mục test resize Chrome 375×667 + 768×1024.

---

## 9. Risk còn open (cho Session 3 chú ý)

1. **RBAC matrix sai → bypass admin** — đã implement DENY-by-default + 2 lớp (HmacGuard + PermissionGuard) nhưng chưa có e2e test thực. Session 3 viết test bắt buộc trước deploy.
2. **Multi-tenant chưa enforce** — `apipos_pos_staff` + `apipos_pos_permissions` + `apipos_inv_transfer` đều có `license_id` nullable theo pattern `apipos_pos_customers` hiện tại. Wave N riêng sẽ enforce per-license RLS.
3. **Tồn kho thật chưa adjust** trong M-3 ship/receive — đã ghi note trong handover + comment migration. Wave N thêm multi-branch stock.
4. **HmacGuard ở pos endpoints khác** — em phát hiện pos/customer, pos/menu, pos/orders KHÔNG có guard explicit. Endpoint mới của Wave M (staff/permissions/transfer) đều có HmacGuard class-level → tốt hơn pattern hiện tại. Wave N nên fix các endpoint cũ.

---

## 10. Letri brief (1 đoạn đời thường)

> Em làm xong **3 tính năng cuối** cho POS V4 trong 1 session: nút 🔑 đặt lại mật khẩu nhân viên, **bảng phân quyền 7 vai trò × 30 quyền** (như Excel checkbox tick là cho, bỏ tick là cấm), và **luồng điều chuyển kho 4 bước** (tạo → duyệt → xuất → nhận, kèm nút từ chối có ghi lý do). Cả 3 đã commit local trên branch `feat/pos-v4-wave-m`. **Chưa deploy VPS** — chờ Session 2 làm thêm 3 popup (in phiếu A5 thu/chi, in hoá đơn POS, giá bán theo chi nhánh) + Session 3 mới test toàn bộ + deploy 1 lượt theo playbook 8 bước.
>
> Anh **chưa cần test gì lúc này**, em sẽ báo lại sau khi đủ 6 popup + e2e PASS.

---

## 11. File memory rules tuân thủ

- ✅ `feedback_letri_quality_over_speed.md` — Code đầy đủ + tsc PASS, không gọi Letri test giữa chừng.
- ✅ `feedback_pos_compare_test_loop.md` — Vertical slice, mỗi popup có backend + frontend đầy đủ.
- ✅ `feedback_deploy_branch_must_be_main.md` — Branch riêng `feat/pos-v4-wave-m`, sẽ merge main ở Session 3.
- ✅ `feedback_no_drizzle_push_prod.md` — 3 migration SQL tăng dần `1778800000000+`, KHÔNG dùng drizzle-kit push.
- ✅ `feedback_no_password_in_chat.md` — Mật khẩu chỉ truyền qua HMAC + HTTPS, không paste plain trong commit.
- ✅ `feedback_canonical_path_only.md` — Mọi path báo Letri = `/Users/letri/Projects/erp-project/...`
- ✅ `feedback_security_stability_ask_first.md` — KHÔNG deploy VPS / KHÔNG run migration prod ở Session 1+2.
- ✅ `feedback_mobile_safe_css_limits.md` — Mỗi popup mobile responsive 768/480px, không bg-fixed, không animation infinite.
- ✅ `feedback_ui_wecha_crystal_glass.md` — Dùng matcha #4CAF50, accent #D4A373, kế thừa KieuDang.

---

## 12. Files quan trọng để session sau đọc

1. **HANDOVER này** (file đang đọc) — toàn cảnh Session 1
2. [`HANDOVER-C13-POS-V4-WAVE-HIJKL-20260510-EOD.md`](HANDOVER-C13-POS-V4-WAVE-HIJKL-20260510-EOD.md) — Wave H/I/J/K/L (session trước)
3. [`HANDOVER-C13-POS-V4-FULL-PORT-20260510-EOD.md`](HANDOVER-C13-POS-V4-FULL-PORT-20260510-EOD.md) — Architecture cuối Wave L
4. [`/Users/letri/.claude/plans/polymorphic-gathering-liskov.md`](../../../../.claude/plans/polymorphic-gathering-liskov.md) — Plan đã duyệt cho cả Wave M
5. Memory: `feedback_pos_compare_test_loop.md`, `feedback_letri_quality_over_speed.md`

---

**END HANDOVER Wave M Session 1.**
