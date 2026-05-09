# HANDOVER C13 — POS-V4 Wave H/I/J/K/L Full Port (10/5/2026 EOD)

**Người bàn giao:** Em (Opus session 10/5/2026, sắp hết token)
**Người nhận:** Opus session sau / CEO POS-V4 mới / Letri
**Branch:** `feat/bank-reconciliation` (commit cuối `2364e90`)
**ScriptId Anh Tuấn:** `1pAEksS8FvPZyUFsjlvQcCLs2v11Xb_-18hUkTtkmPRlj1dcKWtL7tEbf`
**Sheet khách:** `1iXF94Wk1tfFH5sZSxVM8n6eTO8lVVr_q1bVjMEWwjNk`
**URL POS cũ Wecha (tham chiếu):** `https://script.google.com/macros/s/AKfycbxr-g7_8Bo06PBrC51HRgEH3kM0CyeIAnYaqZK5klw/dev`
**URL V4 Anh Tuấn /dev:** `https://script.google.com/macros/s/AKfycbxyDQEkxprQYOjAiIffvt8lL2RftzwDHlPn5qZG5wE/dev`

---

## 1. Letri ra 4 LUẬT (memory đã save)

| Memory file | Rule |
|------------|------|
| `feedback_letri_quality_over_speed.md` | Không báo nửa chừng còn lỗi. Tự test browser MCP. Mobile responsive. Lưu HANDOVER. KHÔNG phỏng đoán. |
| `feedback_pos_compare_test_loop.md` | Vòng lặp Click POS cũ MCP → Click V4 MCP → So 4 tiêu chí (UI hợp lý/đẹp/chức năng/cải tiến) → Fix VPS hoặc Apps Script → Push → Test V4 → PASS mới qua nút khác. |
| `feedback_letri_plain_vietnamese.md` (cũ) | Chat đời thường, KHÔNG jargon, dùng ví dụ nhà hàng. |
| `feedback_letri_paste_ready_only.md` (cũ) | Output paste-ready snippet, không verbose. |

---

## 2. 14 commit Wave H+I+J+K+L (10/5/2026)

```
845aa4d feat: drawer 16 mục + section KH/Điểm trong cart POS
846e7b0 feat: sidebar fixed bên trái thay drawer slide-in
d1dcd42 feat: Wave H full port — cart inline (PM/tiền/note/lưu tạm) + Kho 5 tabs + CT 3 tabs + KM 6 loại + BC dashboard + mobile responsive
5895ffc feat: popup chọn KH realtime tên/SĐT/mã (bỏ dấu)
53ea4c9 feat: Pha chế BTP + Thêm BTP đầy đủ + Thêm NL đầy đủ + Chi tiết đơn
cc176a3 feat: module Nhà cung cấp + ép chọn KH/NCC từ list dropdown
1a8c3b8 feat: ngày sinh KH + banner sinh nhật mount POS + modal Thêm KH có ngày sinh
2c568f0 fix: xoá 'Sprint 5' placeholder + fix Menu loading dùng pos_getMenu Sheet
95ce26f feat: badge số ly trên góc card món (verified Chrome MCP)
1fb85c2 fix: banner sinh nhật CSS conflict display:none/flex
8acc37b feat: popup Sửa/Thêm món có input link hình + preview thumbnail
87c59d7 feat: popup Chi tiết KH có ngày sinh + tier badge + nút Điều chỉnh điểm
e4e3109 feat: tab Nhập đơn TMĐT (Shopee/Grab/GoJek/Baemin) + filter Kênh
2364e90 feat: Lưu tạm đơn (Save Pending Order) đầy đủ workflow port POS cũ ← CUỐI
```

---

## 3. Tính năng đã port đầy đủ (verified Chrome MCP /dev V4)

### 3.1 POS Bán hàng (02-POS.html)
- **Sidebar fixed 240px** trái (luôn hiện desktop, collapse mobile)
- **Banner sinh nhật** mount POS — chỉ hiện khi có KH sinh nhật hôm nay (CSS bug đã fix)
- **6 tabs categories** + 5+ menu items (đọc Sheet "Menu")
- **Badge số ly** xanh tròn góc trái card món (port POS cũ — verified MCP)
- **Cart panel:** Khách hàng (input readonly + 👥 picker + ➕ thêm) → Giỏ hàng → KM → Điểm → Tổng → 4 PM tabs (TM/CK/Momo/VNPay) → Tiền nhận inline → Note → 2 nút (💾 Lưu tạm + 💳 THANH TOÁN)
- **Popup chọn KH** (👥): search realtime tên/SĐT/mã (bỏ dấu), badge SINH NHẬT HÔM NAY vàng pulse, sort lên đầu
- **Modal thêm KH nhanh** (➕): SĐT + Tên + 🎂 Ngày sinh + Ghi chú
- **Pending Order popup** mount POS (load từ Sheet "DonChoTT" — auto tạo nếu chưa có)
- **Lưu tạm đơn**: bấm 💾 → lưu cart+KH+PM+note+total vào Sheet DonChoTT → reset cart cho khách mới
- **Tiếp tục đơn**: chọn từ pending list → restore toàn bộ posState (cart, KH lookup lại điểm, PM tab, note)

### 3.2 Đơn hàng (11-DonHang.html)
- 2 tabs: Danh sách đơn / 🛒 Nhập đơn TMĐT
- Filter: date range + trạng thái + Kênh (POS/Shopee/Grab/GoJek/Baemin)
- Modal Chi tiết đơn (port POS cũ)
- Tab TMĐT: chọn kênh + mã đơn ngoài + dynamic items + tính tổng + tạo đơn

### 3.3 Thực đơn (08-Menu.html)
- 2 tabs: Danh mục / Menu món
- Modal Thêm/Sửa món: Hình ảnh / Emoji (preview 88×88) + Tên + Đơn vị + Danh mục + Giá bán + Mô tả + Trạng thái + Công thức nguyên liệu inline
- Card món: thumbnail nếu URL, emoji nếu chưa có ảnh

### 3.4 Công thức (12-CongThuc.html)
- 3 tabs: CT MÓN / CT BTP / CẢNH BÁO CHI PHÍ
- Click món bên trái → chi tiết công thức + giá vốn + margin% (badge xanh/vàng/đỏ)

### 3.5 Kho hàng (07-Kho.html)
- 5 tabs: KHO NL / KHO BTP / NHẬP KHO / XUẤT KHO / LOG KHO
- Modal Thêm NL đầy đủ (8 đơn vị + chi nhánh + tồn min + giá nhập TB)
- Modal Thêm BTP với Công thức nguyên liệu inline
- Modal Pha chế BTP (chọn BTP + số mẻ + preview + xác nhận)
- Form Nhập kho: dropdown NCC + nút "+ NCC mới" inline

### 3.6 Khách hàng (09-KhachHang.html)
- Stats 4 cards (tổng/mới tháng/tổng điểm/DT VIP)
- 4 tier VIP với màu riêng
- Modal chi tiết: header info có ngày sinh + tier + email + nút "✏️ Điều chỉnh điểm"
- Modal điều chỉnh điểm (prompt số + lý do, ghi LogDiem)

### 3.7 Khuyến mãi (04-KhuyenMai.html)
- 6 loại: phan_tram / so_tien / mua_x_tang_y / tang_mon / so_luong / diem
- Filter trạng thái + kênh + search
- Modal CRUD đầy đủ với conditional field theo loại

### 3.8 Nhà cung cấp (19-NhaCungCap.html — MỚI Wave J)
- Trang riêng với CRUD đầy đủ
- Sheet "NhaCungCap" tự tạo lần đầu (9 cột)
- Form Nhập kho có dropdown NCC + nút thêm nhanh

### 3.9 Báo cáo Dashboard (05-BaoCao.html)
- 5 KPI + tabs HÔM NAY/7 NGÀY/THÁNG
- Xếp hạng chi nhánh (medal vàng/bạc/đồng)
- Chart 7 ngày + Top 5 món + Top 10 khách + DT theo giờ

### 3.10 Cài đặt (10-CaiDat.html)
- Bỏ "Sprint 5" placeholder
- Nút "+ Thêm ví" gọi caidatAddWallet (prompt + apiPost backend)

---

## 4. CÒN DỞ (cho session sau)

### 4.1 Popup chưa port (theo audit 6 file POS cũ Explore agent):
- [ ] **Modal Reset Password** trong 15-NguoiDung (input mới + xác nhận)
- [ ] **Tab Phân quyền Ma trận** (Role × Permission checkbox grid + Override per user)
- [ ] **Tab Giá bán per CN** trong Chuỗi (override giá theo chi nhánh)
- [ ] **Workflow điều chuyển kho 4 bước** (tạo → duyệt → xuất → nhận) trong Chuỗi
- [ ] **Print A5 phiếu thu/chi** với chuyển số → chữ tiếng Việt
- [ ] **Print hoá đơn POS** sau thanh toán
- [ ] **Modal options món** (size/topping/đường/đá) khi click món có options

### 4.2 Backend NestJS endpoints chưa wire:
- `/v1/pos/customers/:id/adjust-points` (cho Điều chỉnh điểm)
- `/v1/finance/wallets` POST (cho Thêm ví trong Cài đặt)
- `/v1/admin/users` đầy đủ CRUD
- `/v1/admin/permissions` matrix endpoints
- `/v1/pos/inventory/transfer` workflow 4 bước
- `/v1/erp/chuoi/dashboard` dashboard chuỗi tổng quan

### 4.3 Bug đã phát hiện qua MCP test:
- [ ] Sidebar click qua Chrome MCP **không trigger navigateTo** (cross-origin iframe). Chỉ Letri click thật mới work. Cần verify sidebar work khi user thật click.
- [ ] Banner sinh nhật bug CSS đã fix nhưng cần verify lần nữa khi có KH sinh nhật

---

## 5. Architecture cuối session

```
SHEET KHÁCH (1iXF94Wk... — SOURCE OF TRUTH)
  - 32+ sheet: Menu, ChiNhanh, KhachHang, KhuyenMai, DonHang, ChiTietDon,
    ThuChi, KhoNguyenLieu, KhoBTP, NhaCungCap (Wave J), DonChoTT (Wave L),
    LogDiem, CauHinhThue, MocCanhBaoThue, ...
  - Tự auto-add cột (vd Ngày sinh) khi cần (resilient)

  ↑ Apps Script đọc/ghi qua SheetIO.js (15+ helpers)

APPS SCRIPT V4 (project Anh Tuấn)
  - 17 page HTML SPA + Index.html sidebar fixed
  - SheetIO.js: sheet_get/create/update/delete cho 8 đối tượng
  - 14 commit hôm nay, 42 files clasp push
  - Logic ẨN khi gọi backend NestJS qua HMAC

  ↑ HTTP/HMAC ↓ (api.phache.com.vn)

BACKEND NESTJS VPS (port 3110, /opt/phache-pos/backend)
  - 60+ endpoints đã wire (license/orders/pos/menu/inventory/promotion/
    customer/cost/tax/finance/promo-codes/cron/mailer/erp)
  - Logic ẨN: cost engine, tax projection, promo combination, license HMAC
```

---

## 6. Test plan cho Letri (sau khi session sau push tiếp)

```
URL: https://script.google.com/macros/s/AKfycbxyDQEkxprQYOjAiIffvt8lL2RftzwDHlPn5qZG5wE/dev

1. Bán hàng POS:
   ✅ Click món → badge số ly góc trái card
   ✅ Click 👥 → popup chọn KH search realtime + ngày sinh
   ✅ Click ➕ → modal Thêm KH có ngày sinh date picker
   ✅ Click 💾 Lưu tạm → đơn vào Sheet DonChoTT, cart reset
   ✅ Reload POS → popup "Đơn chưa hoàn thành" hiện đơn vừa lưu
   ✅ Click "Tiếp tục đơn" → cart restore đầy đủ

2. Đơn hàng:
   ✅ Tab Nhập đơn TMĐT → chọn Shopee Food + thêm món + tạo đơn
   ✅ Filter Kênh: lọc đơn theo POS/Shopee/Grab/...

3. Thực đơn:
   ✅ Click món → modal có ô "Hình ảnh / Emoji" + preview live
   ✅ Dán URL https://... → ảnh thật hiện trong preview

4. Khách hàng:
   ✅ Click KH → modal chi tiết có ngày sinh + nút "Điều chỉnh điểm"
   ✅ Bấm "Điều chỉnh điểm" → prompt số + lý do

5. Nhà cung cấp:
   ✅ Trang riêng với CRUD đầy đủ
   ✅ Trong Kho → tab Nhập kho → dropdown NCC + nút "+ NCC mới"
```

---

## 7. Session sau bắt đầu từ đâu

1. **Đọc HANDOVER này** + 2 memory file (`feedback_letri_quality_over_speed.md` + `feedback_pos_compare_test_loop.md`)
2. **Mở Chrome MCP 2 tab** (POS cũ + V4 Anh Tuấn) — URL ở mục 2 top
3. **Test V4 từng feature trong "TEST PLAN MỤC 6"** — bug nào fix ngay
4. **Bắt đầu Wave M** với 7 popup còn dở mục 4.1
5. **Backend wire** mục 4.2 nếu Letri OK deploy VPS (theo PLAYBOOK 8 bước)
6. **HANDOVER kế tiếp** trước khi hết token

---

## 8. Warning quan trọng

- **Không động n8n Docker** (memory rule)
- **Không drizzle-kit push prod** (rule)
- **Không scp full .env** (rule)
- **Branch deploy chuẩn = main**, không phải feat/bank-reconciliation
- **Branch hiện tại** `feat/bank-reconciliation` chưa merge main — cần Letri OK
