# 💰 GAP — Hệ Thu/Chi (Phiếu Thu + Phiếu Chi) MISA AMIS vs ERP Wecha

**Ngày**: 21/5/2026 12:00
**Trigger**: Letri gửi 2 file mẫu `phieu_thu_tien_mat_full.xls` (30 cột) + `phieu_chi_full.xls` (47 cột)
**Người soạn**: CEO ERP — đã parse Python xlrd cả 2 file + audit DB hiện tại

---

## 🎯 TÓM TẮT 1 PHÚT

**MISA AMIS Phiếu Thu/Chi chuẩn**:
- **Phiếu Thu**: 30 cột (5 cột bắt buộc: Ngày hạch toán, Ngày chứng từ, Số chứng từ, TK Nợ, TK Có)
- **Phiếu Chi**: 47 cột (5 cột bắt buộc + 17 cột thuế GTGT/HĐ NCC)

**ERP Wecha hiện có**:
- ✅ Bảng `cashbook_entries` (Migration 0004 gốc + 0060 expand 22 cột MISA)
- ✅ Trang **Sổ quỹ** (`/admin/cashbook` + `/admin/finance/cashbook`)
- ✅ Module BE `cashbook` + `payments` + `payment-requests`
- ✅ ~21 cột MISA pattern đã có (voucher_number, partner_code, debit_account, vat_*, invoice_*, vendor_*)

→ **ERP đã có nền tốt** (45% coverage). Còn thiếu **~15 cột chi tiết** + **chức năng Import/Export Excel template MISA** + **filter**.

---

## 📊 SO SÁNH 30 + 47 CỘT MISA vs ERP

### 🅿️ PHIẾU THU — 30 cột MISA

| # | Cột MISA | Bắt buộc | Cột ERP hiện có | Status |
|---|---|---|---|---|
| 0 | Ngày hạch toán | ⭐ | `accounting_date` | ✅ |
| 1 | Ngày chứng từ | ⭐ | `voucher_date` | ✅ |
| 2 | Số chứng từ | ⭐ | `voucher_number` | ✅ |
| 3 | Mã đối tượng | | `partner_code` | ✅ |
| 4 | Tên đối tượng | | `partner_name` | ✅ |
| 5 | Người nộp | | ❌ | **THIẾU** |
| 6 | Địa chỉ | | `partner_address` | ✅ |
| 7 | Lý do nộp | | `category` (chỉ varchar50) | ⚠️ MAP |
| 8 | Diễn giải lý do nộp | | `description` (text) | ✅ |
| 9 | Mã nhân viên thu | | ❌ | **THIẾU** |
| 10 | Số lượng chứng từ kèm theo | | ❌ | **THIẾU** |
| 11 | Diễn giải (hạch toán) | | `description` | ✅ |
| 12 | TK Nợ | ⭐ | `debit_account` | ✅ |
| 13 | TK Có | ⭐ | `credit_account` | ✅ |
| 14 | Số tiền | | `amount` | ✅ |
| 15 | Mã đối tượng (hạch toán) | | ❌ | **THIẾU** |
| 16 | Số TK ngân hàng | | `bank_account_no` | ✅ |
| 17 | Tên ngân hàng | | `bank_name` | ✅ |
| 18 | Số khế ước đi vay | | ❌ | **THIẾU** |
| 19 | Số khế ước cho vay | | ❌ | **THIẾU** |
| 20 | Mã khoản mục chi phí | | ❌ | **THIẾU** |
| 21 | Mã đơn vị | | `branch_id` (uuid) | ⚠️ MAP |
| 22 | Mã đối tượng THCP | | ❌ | **THIẾU** |
| 23 | Mã công trình | | ❌ | **THIẾU** |
| 24 | Số đơn đặt hàng | | `reference_id` (generic) | ⚠️ MAP |
| 25 | Số đơn mua hàng | | ❌ | **THIẾU** |
| 26 | Số hợp đồng mua | | ❌ | **THIẾU** |
| 27 | Số hợp đồng bán | | ❌ | **THIẾU** |
| 28 | Mã thống kê | | ❌ | **THIẾU** |
| 29 | CP không hợp lý | | ❌ | **THIẾU** (boolean) |

**Phiếu Thu**: ERP có **14/30 cột** (47%) + 5 cột map gần đúng. **Thiếu 11 cột**.

### 🅿️ PHIẾU CHI — 47 cột MISA (30 cột giống Thu + 17 cột thuế GTGT)

17 cột riêng cho Chi (col 30-46):

| # | Cột MISA | Cột ERP hiện có | Status |
|---|---|---|---|
| 30 | CP không hợp lý | ❌ | **THIẾU** |
| 31 | Hạch toán gộp nhiều hóa đơn | ❌ | **THIẾU** |
| 32 | Diễn giải thuế | ❌ | **THIẾU** |
| 33 | Có hóa đơn | `has_invoice` | ✅ |
| 34 | Giá trị HHDV chưa thuế | `pretax_amount` | ✅ |
| 35 | % thuế GTGT | `vat_rate` | ✅ |
| 36 | % thuế suất KHÁC | ❌ | **THIẾU** |
| 37 | Tiền thuế GTGT | `vat_amount` | ✅ |
| 38 | TK thuế GTGT | `vat_account` | ✅ |
| 39 | Ngày hóa đơn | `invoice_date` | ✅ |
| 40 | Số hóa đơn | `invoice_number` | ✅ |
| 41 | Mẫu số HĐ | ❌ | **THIẾU** |
| 42 | Ký hiệu HĐ | ❌ | **THIẾU** |
| 43 | Nhóm HHDV mua vào | ❌ | **THIẾU** |
| 44 | Mã NCC | `vendor_code` | ✅ |
| 45 | Tên NCC | `vendor_name` | ✅ |
| 46 | Mã số thuế NCC | `vendor_tax_code` | ✅ |

**Phiếu Chi**: ERP có **24/47 cột** (51%). **Thiếu 6 cột** thuế chi tiết.

---

## 📋 16 CỘT CẦN THÊM (gộp Thu + Chi)

| # | Cột MISA | Đề xuất tên DB | Type | Nullable |
|---|---|---|---|---|
| 1 | Người nộp/nhận | `payer_payee_name` | VARCHAR(200) | YES |
| 2 | Mã nhân viên thu/chi | `staff_code` | VARCHAR(50) | YES |
| 3 | Số lượng chứng từ kèm theo | `attachment_count` | INTEGER DEFAULT 0 | YES |
| 4 | Mã đối tượng (hạch toán) | `partner_code_je` | VARCHAR(50) | YES |
| 5 | Số khế ước đi vay | `loan_in_contract_no` | VARCHAR(50) | YES |
| 6 | Số khế ước cho vay | `loan_out_contract_no` | VARCHAR(50) | YES |
| 7 | Mã khoản mục chi phí | `expense_item_code` | VARCHAR(50) | YES |
| 8 | Mã đối tượng THCP | `cost_object_code` | VARCHAR(50) | YES |
| 9 | Mã công trình | `project_code` | VARCHAR(50) | YES |
| 10 | Số đơn đặt hàng | `sale_order_no` | VARCHAR(50) | YES |
| 11 | Số đơn mua hàng | `purchase_order_no` | VARCHAR(50) | YES |
| 12 | Số hợp đồng mua | `purchase_contract_no` | VARCHAR(50) | YES |
| 13 | Số hợp đồng bán | `sale_contract_no` | VARCHAR(50) | YES |
| 14 | Mã thống kê | `stat_code` | VARCHAR(50) | YES |
| 15 | CP không hợp lý | `is_invalid_cost` | BOOLEAN DEFAULT FALSE | YES |
| 16 | Hạch toán gộp nhiều HĐ | `combined_invoice` | BOOLEAN DEFAULT FALSE | YES |
| 17 | Diễn giải thuế | `vat_description` | TEXT | YES |
| 18 | % thuế suất KHÁC | `vat_rate_other` | NUMERIC(5,2) | YES |
| 19 | Mẫu số HĐ | `invoice_template` | VARCHAR(20) | YES |
| 20 | Ký hiệu HĐ | `invoice_symbol` | VARCHAR(20) | YES |
| 21 | Nhóm HHDV mua vào | `goods_type` | VARCHAR(50) | YES |

→ **Migration 0216** ALTER cashbook_entries thêm 21 cột (idempotent IF NOT EXISTS).

---

## 🎯 CHỨC NĂNG NGƯỜI DÙNG — GAP

### Đã có
1. ✅ Trang **Sổ quỹ** xem danh sách thu/chi (filter cơ bản theo period)
2. ✅ Module BE CRUD cashbook_entries
3. ✅ Auto tạo cashbook_entry khi cọc khoá LMS (C5 Wave 9-10)
4. ✅ Auto tạo cashbook_entry khi đơn POS

### Chưa có (16 việc thiếu)

| # | Việc | Trang ERP cần thêm |
|---|---|---|
| 1 | Trang **Phiếu Thu** chuyên dụng (CRUD từng phiếu) | `/admin/finance/phieu-thu` |
| 2 | Trang **Phiếu Chi** chuyên dụng (CRUD từng phiếu) | `/admin/finance/phieu-chi` |
| 3 | Modal **Tạo Phiếu Thu** 30 cột MISA | Component mới |
| 4 | Modal **Tạo Phiếu Chi** 47 cột MISA | Component mới |
| 5 | **Import Excel hàng loạt** Phiếu Thu (template MISA) | nút "📤 Import Excel" + drag-drop modal |
| 6 | **Import Excel hàng loạt** Phiếu Chi | nút "📤 Import Excel" + drag-drop modal |
| 7 | **Export Excel template MISA** rỗng để tải về làm mẫu | nút "📄 Tải template" |
| 8 | **Export Excel có data** (filter hiện tại) để upload MISA AMIS | nút "📥 Xuất Excel" |
| 9 | **Filter** theo: period, type (THU/CHI), partner, amount range, has_invoice, expense_item_code, project_code, stat_code | Filter bar + sidebar filter advanced |
| 10 | **Đính kèm chứng từ scan PDF/JPG** (cột "Số lượng chứng từ kèm theo") | Bảng `cashbook_attachments` + upload UI |
| 11 | **Số chứng từ tự động** (PT0001/PT0002... PC0001/PC0002...) | BE auto-increment per tenant + period |
| 12 | **In phiếu thu/chi PDF** (mẫu A4 tiếng Việt chuẩn TT133) | Component PDF render |
| 13 | **Duyệt nhiều phiếu cùng lúc** (workflow checkbox bulk) | Toolbar bulk action |
| 14 | **Đối soát với sao kê NH** (match voucher với statement_lines) | Trang Đối soát + tab "Chưa đối soát" |
| 15 | **Báo cáo tổng hợp thu/chi theo nhóm** (group by expense_item_code) | Chart + table |
| 16 | **Lịch sử thay đổi** (audit log mỗi sửa) | Sidebar drawer "Lịch sử" |

---

## 🎯 KẾ HOẠCH CODE — 3 PHASE

### Phase 13.A — Schema + Backend (1 worker BE, ETA 1.5h)

1. **Migration 0216** `cashbook_entries_expand_misa_thu_chi.sql`:
   - ALTER cashbook_entries ADD COLUMN IF NOT EXISTS 21 cột (xem bảng trên)
   - CREATE INDEX trên (tenant_id, type, voucher_date) cho filter
   - CREATE INDEX trên (tenant_id, partner_code) cho group by

2. **Migration 0217** `cashbook_attachments.sql`:
   ```sql
   CREATE TABLE IF NOT EXISTS cashbook_attachments (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     tenant_id UUID NOT NULL,
     cashbook_entry_id UUID NOT NULL REFERENCES cashbook_entries(id) ON DELETE CASCADE,
     file_name VARCHAR(255) NOT NULL,
     file_path VARCHAR(500) NOT NULL,
     file_size BIGINT,
     mime_type VARCHAR(100),
     uploaded_by UUID,
     uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT now()
   );
   CREATE INDEX IF NOT EXISTS idx_cashbook_attachments_entry ON cashbook_attachments(cashbook_entry_id);
   ```

3. **BE Module mở rộng** `apps/api/src/modules/cashbook/`:
   - `cashbook.dto.ts`: thêm 21 field optional (DTO `CreatePhieuThuDto` + `CreatePhieuChiDto`)
   - `cashbook.service.ts`: 
     - `createPhieuThu(dto)` / `createPhieuChi(dto)` — auto-generate voucher_number theo pattern `PT{YY}{NNNN}` / `PC{YY}{NNNN}`
     - `importExcel(file, type)` — parse XLSX, validate, batch insert + return summary {success, failed, errors}
     - `exportExcel(filter)` — query + write XLSX với 30/47 cột MISA header
     - `exportTemplate(type)` — generate empty XLSX với 30/47 cột header + hướng dẫn
   - `cashbook.controller.ts`:
     - `POST /api/cashbook/phieu-thu` (single create)
     - `POST /api/cashbook/phieu-chi` (single create)
     - `POST /api/cashbook/import?type=THU|CHI` (multipart file upload)
     - `GET /api/cashbook/export?type=THU|CHI&period=...&filter=...` (download xlsx)
     - `GET /api/cashbook/template?type=THU|CHI` (download empty template)
     - `POST /api/cashbook/:id/attachments` (upload file đính kèm)

### Phase 13.B — Frontend 2 trang chuyên dụng (1 worker FE Sonnet, ETA 2h)

1. **`/admin/finance/phieu-thu/page.tsx`** (NEW):
   - Table list phiếu thu (filter period + type + partner + amount + has_invoice)
   - Filter bar: dropdown CN, range date, search partner, dropdown khoản mục CP, dropdown mã thống kê
   - Nút: "➕ Thêm phiếu thu" / "📤 Import Excel" / "📄 Tải template" / "📥 Xuất Excel"
   - Mỗi dòng có icon ✏️ sửa + 🗑 xoá + 🖨 in PDF + 📎 đính kèm

2. **`/admin/finance/phieu-chi/page.tsx`** (NEW):
   - Tương tự /phieu-thu nhưng với 47 cột MISA + Tab "Thuế GTGT" mở rộng

3. **Modal CRUD `PhieuThuModal.tsx`** + **`PhieuChiModal.tsx`**:
   - Form 30/47 trường (group thành 5 tab: "Chứng từ" / "Đối tượng" / "Hạch toán" / "Phân bổ" / "Thuế (chỉ Chi)")
   - Validation: TK Nợ + TK Có bắt buộc, số tiền > 0, ngày hạch toán <= ngày hiện tại
   - Số chứng từ auto-generate khi tạo mới (gọi BE preview)
   - Date input dùng shadcn Calendar (rule `feedback_html5_date_input_must_have_picker`)
   - Đính kèm: drag-drop multiple files, hiện preview thumbnail

4. **Modal Import Excel `ImportPhieuThuChiModal.tsx`**:
   - Drag-drop XLSX/XLS
   - Preview 5 dòng đầu (parse client-side bằng `xlsx` lib)
   - Validate column header khớp template (30 cột Thu / 47 cột Chi)
   - Submit → POST /api/cashbook/import → hiện progress + báo kết quả {N success, M failed, errors[]}
   - Mỗi row failed có thông báo lý do cụ thể (vd "Row 5: TK Nợ rỗng" / "Row 12: Số chứng từ trùng PT0001")

5. **Cập nhật sidebar 10.8 Danh mục** (đã có) — thêm link tắt "Phiếu Thu / Phiếu Chi" trong nhóm 7 Tài chính → Sổ quỹ & Dòng tiền

### Phase 13.C — Đối soát + Báo cáo (DEFER Wave 14, không gấp)

- Đối soát với sao kê NH
- Báo cáo tổng hợp theo expense_item_code / project_code
- Lịch sử thay đổi audit_log

---

## ⏰ TIMELINE ĐỀ XUẤT

| Mốc | Việc |
|---|---|
| 12:00 hôm nay (21/5) | Em viết xong GAP + Brief — NHẮC C4 đọc |
| Sau khi C4 xong Wave 12 (~13:30) | C4 spawn 1 worker BE Phase 13.A (Migration 0216+0217 + service + controller) |
| 15:00 | Phase 13.A xong → C4 spawn 1 worker FE Phase 13.B |
| 17:00 | Phase 13.B xong → tsc PASS → C4 báo CEO ERP |
| 17:15 | CEO ERP gộp Batch 2.5 deploy (gồm Wave 12 + Phase 13 + Wave 11.B nếu C16 xong) |

→ ETA tổng: **~5 giờ** (sau khi Wave 12 mock data xong).

---

## ❓ XIN LETRI QUYẾT

1. **Phase 13.A schema 21 cột mới**: Em đề xuất tên cột tiếng Anh (vd `staff_code`, `expense_item_code`...) — anh OK hay muốn tiếng Việt không dấu (vd `ma_nhan_vien`, `ma_khoan_muc_cp`)?

2. **Số chứng từ auto-generate**: `PT0001/PT0002` (reset đầu năm) hay `PT-2026-0001` (full year prefix)?

3. **Đính kèm file**: lưu local VPS (`/opt/pos-system/uploads/cashbook/`) hay S3/MinIO?

4. **Import Excel hàng loạt**: 
   - **Option A** — Replace toàn bộ phiếu cũ trong period
   - **Option B** — Append vào danh sách hiện có (skip duplicate voucher_number)
   - Em đề xuất **Option B** (an toàn hơn).

5. **Phiếu Chi 17 cột thuế**: có cần đầy đủ ngay Wave 13 không, hay tách thành Wave 13.1 (5 cột thuế cơ bản) + Wave 13.2 (12 cột thuế chi tiết)?

---

— CEO ERP, 21/5/2026 12:00 sau Letri gửi 2 file mẫu MISA Phiếu Thu/Phiếu Chi
