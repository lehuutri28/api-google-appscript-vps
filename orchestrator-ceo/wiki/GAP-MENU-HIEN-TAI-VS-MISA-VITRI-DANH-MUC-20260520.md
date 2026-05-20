# 🗺️ GAP Menu hiện tại — Vị trí đặt "Danh mục" theo MISA AMIS

**Ngày**: 20/5/2026 16:50
**Liên kết**: `GAP-QUAN-TRI-DANH-MUC-MISA-VS-ERP-20260520.md` (15/33 mục)
**Nguồn menu chuẩn**: `KIEN-TRUC-MENU-ERP-WECHA.md` v2.4 (203 link, 10 nhóm cha)

---

## 🎯 TÓM TẮT 30 GIÂY

**Menu ERP hiện tại** có **10 nhóm cha** chia làm 4 vùng:

| Vùng | Nhóm |
|---|---|
| **VẬN HÀNH** | 1. Tổng quan • 2. Việc của tôi |
| **NGHIỆP VỤ** | 3. Bán hàng • 4. Khách hàng & Marketing • 5. Sản xuất • 6. Đào tạo LMS • 7. Tài chính |
| **NỘI BỘ** | 8. Nhân sự HR • 9. Báo cáo & Phân tích |
| **HỆ THỐNG** | 10. Quản trị hệ thống |

→ **KHÔNG có nhóm "Danh mục" riêng**. Danh mục đang nằm **rải rác** ở 5 nhóm khác nhau.

---

## 📍 DANH MỤC HIỆN ĐANG NẰM Ở ĐÂU

### Rải rác 5 nơi

| Mục con MISA | Hiện đang ở | Đường đi sidebar |
|---|---|---|
| Khách hàng | Nhóm 4 | Khách hàng & Marketing → Quản lý KH → Danh sách KH |
| Nhà cung cấp | Nhóm 4 | Khách hàng & Marketing → Quản lý KH → (chưa có riêng — nằm chung KH) |
| Nhân viên | Nhóm 8 | Nhân sự HR → Hồ sơ NV → Nhân viên |
| Nhóm KH | Nhóm 4 | Khách hàng & Marketing → Quản lý KH → Nhóm KH |
| Sản phẩm | Nhóm 3 | Bán hàng → Sản phẩm → Tất cả SP |
| Kho | Nhóm 3 | Bán hàng → Kho & Tồn → Danh sách kho |
| Nhóm SP | Nhóm 3 | Bán hàng → Sản phẩm → Danh mục (Đây là Danh mục SP riêng) |
| Hệ thống tài khoản (COA) | Nhóm 7 | Tài chính → (chưa có entry, chỉ có ở Báo cáo & Trung tâm) |
| Tài sản | Nhóm 7 | Tài chính → Tài sản cố định → Tài sản |
| Cấu hình thuế | Nhóm 7 | Tài chính → Thuế → Cấu hình thuế |
| Đơn vị / Chi nhánh | Nhóm 10 | Quản trị hệ thống → Tổ chức → Đơn vị / Chi nhánh |

→ Kế toán muốn xem hết **18 loại danh mục** phải đi **5 menu cha khác nhau** → mất thời gian + dễ sót.

---

## 🆚 SO SÁNH VỚI MISA AMIS

**MISA gom hết** danh mục vào **1 menu duy nhất "Danh mục"** ở **vị trí cao nhất bên trái**. 10 nhóm con × 33 mục.

→ Kế toán click 1 lần là thấy hết → quen tay, năng suất cao.

---

## 🎯 ĐỀ XUẤT 3 PHƯƠNG ÁN ĐẶT "DANH MỤC"

### 🅰️ Phương án A — Thêm nhóm 11 "Danh mục" (KHÔNG khuyên)

```
═══════════════════════════════════════
  ▒▒▒  VẬN HÀNH  ▒▒▒
═══════════════════════════════════════
1. Tổng quan
2. Việc của tôi

═══════════════════════════════════════
  ▒▒▒  NGHIỆP VỤ  ▒▒▒
═══════════════════════════════════════
3. Bán hàng
4. Khách hàng & Marketing
5. Sản xuất
6. Đào tạo LMS
7. Tài chính
✨ 11. Danh mục (MỚI) ← thêm vào đây

═══════════════════════════════════════
  ▒▒▒  NỘI BỘ  ▒▒▒
═══════════════════════════════════════
8. Nhân sự HR
9. Báo cáo

═══════════════════════════════════════
  ▒▒▒  HỆ THỐNG  ▒▒▒
═══════════════════════════════════════
10. Quản trị hệ thống
```

❌ **Nhược điểm**:
- Vi phạm rule MAX 10 nhóm cha (chuẩn `KIEN-TRUC-MENU-ERP-WECHA.md`)
- Duplicate menu: KH đã ở 4.1, lại có ở 11 → 2 chỗ
- Tăng tải sidebar lên 11 group → cuộn dài

✅ **Ưu điểm**: Giống MISA 100%, kế toán dễ tìm.

---

### 🅱️ Phương án B — Đặt "Danh mục" vào nhóm 10 Quản trị hệ thống (KHUYẾN NGHỊ)

```
10. Quản trị hệ thống (mdi-shield-crown-outline)
    ├─ 10.1. Tổ chức (giữ nguyên)
    ├─ 10.2. Phân quyền (giữ nguyên)
    ├─ 10.3. Bảo mật (giữ nguyên)
    ├─ 10.4. Knowledge & Media (giữ nguyên)
    ├─ 10.5. Vận hành nội bộ (giữ nguyên)
    ├─ 10.6. Góp ý admin (giữ nguyên)
    ├─ 10.7. Cấu hình hệ thống (giữ nguyên)
    │
    └─ ✨ 10.8. 📋 Danh mục (MISA Pattern) ← THÊM Ở ĐÂY
        ├─ 10.8.1. Trang Danh mục tổng (1 cửa) → /admin/master-data
        │
        ├─ 10.8.2. Đối tượng
        │   ├─ Khách hàng → /admin/customers
        │   ├─ Nhà cung cấp → /admin/suppliers
        │   ├─ Nhân viên → /admin/hr/employees
        │   └─ Nhóm KH/NCC → /admin/customer-groups + /admin/supplier-groups
        │
        ├─ 10.8.3. Vật tư hàng hoá
        │   ├─ Vật tư hàng hoá → /admin/products
        │   ├─ Kho → /admin/warehouses
        │   ├─ Nhóm vật tư → /admin/product-groups
        │   └─ ✨ Đơn vị tính → /admin/units (CHƯA CÓ)
        │
        ├─ 10.8.4. Tài khoản
        │   ├─ Hệ thống tài khoản → /admin/finance/coa
        │   ├─ ✨ TK kết chuyển → /admin/finance/account-transfer (CHƯA CÓ)
        │   └─ ✨ TK ngầm định → /admin/finance/default-accounts (CHƯA CÓ)
        │
        ├─ 10.8.5. Chi phí
        │   ├─ ✨ Đối tượng tập hợp CP → /admin/finance/cost-objects (CHƯA CÓ)
        │   ├─ ✨ Khoản mục CP → /admin/finance/expense-items (CHƯA CÓ)
        │   ├─ ✨ Công trình → /admin/finance/projects (CHƯA CÓ)
        │   └─ ✨ Loại công trình → /admin/finance/project-types (CHƯA CÓ)
        │
        ├─ 10.8.6. Ngân hàng
        │   ├─ ✨ Ngân hàng → /admin/finance/banks (CHƯA CÓ)
        │   └─ ✨ Tài khoản NH → /admin/finance/bank-accounts (CHƯA CÓ)
        │
        ├─ 10.8.7. Chi nhánh & Phòng ban
        │   └─ Cơ cấu tổ chức → /admin/companies + /admin/branches + /admin/hr/departments
        │
        ├─ 10.8.8. Tài sản
        │   ├─ ✨ Loại CCDC → /admin/finance/tool-types (CHƯA CÓ)
        │   └─ Loại TSCĐ → /admin/assets
        │
        ├─ 10.8.9. Thuế
        │   ├─ Cấu hình thuế GTGT/TNDN → /admin/finance/tax-rates
        │   ├─ ⏸️ Biểu thuế TTĐB (DEFER — chưa bán cồn)
        │   └─ ⏸️ Biểu thuế TN (DEFER — không khai thác)
        │
        ├─ 10.8.10. Khác
        │   ├─ ✨ Điều khoản TT → /admin/finance/payment-terms (CHƯA CÓ)
        │   ├─ ✨ Mục thu/chi → /admin/finance/income-expense-categories (CHƯA CÓ)
        │   ├─ ✨ Mã thống kê → /admin/finance/stat-codes (CHƯA CÓ)
        │   ├─ ⏸️ Loại tiền (DEFER — chỉ VND)
        │   └─ Loại chứng từ → /admin/finance/chung-tu
        │
        └─ 10.8.11. Tiền lương
            ├─ ✨ Ký hiệu chấm công → /admin/hr/attendance-codes (CHƯA CÓ)
            └─ ✨ Biểu thuế TNCN → /admin/hr/pit-tax-table (CHƯA CÓ)
```

✅ **Ưu điểm**:
- KHÔNG vi phạm rule MAX 10 nhóm cha (vẫn 10 cha, chỉ thêm 1 con vào nhóm 10)
- 1 cửa duy nhất `/admin/master-data` cho kế toán + admin
- Vẫn giữ link gốc ở nhóm cũ (KH ở nhóm 4, SP ở nhóm 3 — link tới cùng trang)
- MISA pattern → kế toán quen tay
- RBAC: chỉ admin + kế toán mới thấy nhóm 10 → bảo mật

❌ **Nhược điểm**:
- Hơi sâu (10 → 10.8 → 10.8.x → link) — 4 cấp
- Nhóm 10 hiện đã có 7 con → thêm 10.8 vẫn dưới MAX 8 con ✅

---

### 🅲️ Phương án C — Tạo trang TỔNG riêng + link tắt (BỔ SUNG B)

Ngoài Phương án B, tạo trang `/admin/master-data` (Danh mục tổng) với layout giống ảnh MISA Letri gửi:
- 4 cột × 10 nhóm × các mục con
- Click vào mục → mở trang quản lý chi tiết
- Trang này gắn vào header bar: nút "📋 Danh mục" cạnh nút Tìm kiếm + chuông + avatar

→ Kế toán chỉ cần click **1 nút** ở header là ra trang tổng.

✅ **Ưu điểm**:
- Truy cập nhanh nhất (1 click từ bất kỳ trang nào)
- Giống MISA Cloud 100% (MISA có nút Danh mục ở top bar)
- Không phá kiến trúc sidebar hiện tại

❌ **Nhược điểm**: Thêm việc layout — cần C16 hoặc C6 (platform) làm trong Wave 11.

---

## 🎯 ĐỀ XUẤT CỦA EM

**Làm cả 2: B + C**

1. **Sidebar**: Thêm `10.8 Danh mục` (Phương án B) — bám rule MAX 10 nhóm cha
2. **Header top bar**: Thêm nút **📋 Danh mục** (Phương án C) — UX nhanh nhất
3. **Trang tổng `/admin/master-data`**: Layout 4 cột × 10 nhóm × các mục con (giống ảnh MISA)
4. **Mỗi mục con**: Link tới trang chi tiết (giữ nguyên đường dẫn cũ, KHÔNG đụng dữ liệu)

→ Kế toán có 3 cách vào danh mục:
- Cách nhanh: Nút header
- Cách cấu trúc: Sidebar → Quản trị hệ thống → Danh mục
- Cách quen: Đường dẫn cũ (KH ở Khách hàng, SP ở Bán hàng) — vẫn dùng được

---

## ❓ XIN LETRI QUYẾT

| # | Câu hỏi | Lựa chọn |
|---|---|---|
| 1 | Vị trí Danh mục | 🅰️ Nhóm cha riêng (vi phạm rule 10 nhóm) / **🅱️ Trong nhóm 10 Quản trị** ⭐ / 🅲️ Cả B + Top bar |
| 2 | Trang Danh mục tổng (1 cửa) | **Làm Wave 11 trống** ⭐ / Chờ đủ 18 mục mới làm |
| 3 | Nút "📋 Danh mục" ở header bar | **CÓ** ⭐ / KHÔNG |
| 4 | 18 mục thiếu — làm wave nào | **Wave 11 (P0) + 12 (P1) + 13 (P2)** ⭐ / Khác |

⭐ = em đề xuất.

---

## 📌 GHI CHÚ THÊM

### Tại sao đặt vào nhóm 10 mà KHÔNG đặt vào nhóm 7 Tài chính?

- Danh mục **dùng cho cả** hệ thống: Đối tượng (CRM dùng), VTHH (Bán hàng dùng), Tài khoản (Kế toán dùng), Lương (HR dùng)
- Nếu đặt vào nhóm 7 Tài chính → nhân viên CRM, Sales, HR phải vào menu Tài chính (sai context)
- Nhóm 10 Quản trị hệ thống là nơi đặt **dữ liệu master** cho toàn hệ thống → đúng vị trí

### Có nên cho NV bình thường thấy Danh mục?

- Theo rule RBAC: KH, Sản phẩm... NV vẫn có quyền xem qua đường dẫn cũ (Bán hàng → KH, Bán hàng → SP)
- Trang tổng `/admin/master-data` chỉ admin + kế toán + HR manager thấy
- Mỗi mục con vẫn có perm gate riêng → ai có quyền nào thì thấy mục đó

### Verify Production?

Em **chưa Chrome MCP soi production sidebar live** vì Letri chưa cho phép mở browser. Sau khi anh chọn browser → em verify sidebar thật đúng cấu trúc v2.4 chưa, rồi mới brief C16 implement.

---

— CEO ERP, 20/5/2026 16:50 — sau Letri hỏi "gap menu hiện tại + danh mục để vị trí nào"
