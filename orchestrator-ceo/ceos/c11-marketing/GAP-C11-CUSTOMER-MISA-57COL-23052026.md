# GAP Analysis — Khách hàng MISA AMIS 57 cột (Phase 1)

**Người viết**: C11 Marketing
**Ngày**: 23/5/2026 10:50
**Trigger**: Opus NHẮC + Letri khiển trách 23/5 — code Wave 11 quá tệ, thiếu 21+ cột MISA
**Brief gốc**: `NHAC-C11-CODE-TE-UI-DESIGN-FIRST-CUSTOMER-EXCEL-57COL-MISA-20260523.md`

---

## 1. NGUỒN MISA THAM CHIẾU

| Nguồn | Vai trò |
|-------|---------|
| `/Users/letri/Downloads/mau_danh_muc_khach_hang_full.xls` | File MISA mẫu 36 cột (Letri gửi 20/5) — chuẩn cơ bản |
| `c1-commerce/MAPPING-MISA-67COL-20260521.md` | Mapping ORDER 67 cột (KHÔNG phải customer — khác scope) |
| Opus đề xuất 23/5 | Extension 57 cột chia 8 nhóm cho customer |

→ C11 quyết định: **57 cột = 36 cột MISA Letri + 21 cột extension Opus** (chia 8 nhóm cho UX scrollable).

---

## 2. SCHEMA HIỆN TẠI (sau Wave 11 Phase A — migration 0216)

**61 cột data** trong `apps/api/src/database/schema/customers.ts`:

### A. Wave cũ (trước Wave 11): 34 cột
```
id, tenant_id, full_name, phone, email, address, company_name, tax_code,
classification, group_id, birthday, gender, source, total_spent, total_orders,
total_debt, credit_limit, loyalty_points, last_order_date, last_contact_date,
student_code, enrollment_status, parent_name, parent_phone, school,
learning_format, discovery_source, notes, customer_code, accounting_account,
province_code, province_name, is_active, in_nmvat_list, created_at
```

### B. Wave 11 Phase A (migration 0216): +27 cột
```
website, sales_employee_code, customer_type, is_supplier, is_internal,
contact_salutation, contact_name, contact_mobile, id_number, id_issue_date,
id_issue_place, country, district_code, district_name, ward_code, ward_name,
delivery_address, invoice_recipient_name, invoice_recipient_email,
invoice_recipient_phone, payment_term, credit_days, payable_account,
bank_account_number, bank_name, bank_branch, bank_province
```

---

## 3. MISA 57 CỘT CHUẨN — 8 NHÓM (Opus đề xuất)

### Nhóm 1 — Thông tin cơ bản (8 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 1 | Mã khách hàng | `customer_code` | ✅ Có |
| 2 | Tên khách hàng | `full_name` | ✅ Có |
| 3 | Loại tổ chức/cá nhân | `customer_type` | ✅ Có (Wave 11) |
| 4 | Là nhà cung cấp | `is_supplier` | ✅ Có (Wave 11) |
| 5 | Là đơn vị nội bộ | `is_internal` | ✅ Có (Wave 11) |
| 6 | Phân loại KH | `classification` | ✅ Có |
| 7 | Nguồn KH | `source` | ✅ Có |
| 8 | Trạng thái hoạt động | `is_active` | ✅ Có |

### Nhóm 2 — Liên hệ (5 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 9 | Điện thoại chính | `phone` | ✅ Có |
| 10 | SĐT di động (người liên hệ) | `contact_mobile` | ✅ Có (Wave 11) |
| 11 | Email | `email` | ✅ Có |
| 12 | Website | `website` | ✅ Có (Wave 11) |
| 13 | Fax | — | ❌ **THIẾU** |

### Nhóm 3 — Giấy tờ tuỳ thân (4 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 14 | Số CMND/CCCD | `id_number` | ✅ Có (Wave 11) |
| 15 | Ngày cấp | `id_issue_date` | ✅ Có (Wave 11) |
| 16 | Nơi cấp | `id_issue_place` | ✅ Có (Wave 11) |
| 17 | Số hộ chiếu | — | ❌ **THIẾU** |

### Nhóm 4 — Địa chỉ mở rộng (7 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 18 | Quốc gia | `country` | ✅ Có (Wave 11) |
| 19 | Tỉnh/TP | `province_name` | ✅ Có |
| 20 | Quận/Huyện | `district_name` | ✅ Có (Wave 11) |
| 21 | Phường/Xã | `ward_name` | ✅ Có (Wave 11) |
| 22 | Địa chỉ chi tiết | `address` | ✅ Có |
| 23 | Địa điểm giao hàng | `delivery_address` | ✅ Có (Wave 11) |
| 24 | Mã bưu chính (Postal code) | — | ❌ **THIẾU** |

### Nhóm 5 — Người nhận hoá đơn (5 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 25 | Họ tên người nhận HĐ | `invoice_recipient_name` | ✅ Có (Wave 11) |
| 26 | Email nhận HĐ | `invoice_recipient_email` | ✅ Có (Wave 11) |
| 27 | SĐT nhận HĐ | `invoice_recipient_phone` | ✅ Có (Wave 11) |
| 28 | Địa chỉ HĐ riêng | — | ❌ **THIẾU** (`invoice_address`) |
| 29 | MST trên HĐ riêng (nếu khác MST chính) | — | ❌ **THIẾU** (`invoice_tax_code`) |

### Nhóm 6 — Đối tác kế toán (10 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 30 | Mã số thuế (MST) | `tax_code` | ✅ Có |
| 31 | TK công nợ phải thu | `accounting_account` (131) | ✅ Có |
| 32 | TK công nợ phải trả | `payable_account` (331) | ✅ Có (Wave 11) |
| 33 | Điều khoản thanh toán | `payment_term` | ✅ Có (Wave 11) |
| 34 | Số ngày được nợ | `credit_days` | ✅ Có (Wave 11) |
| 35 | Hạn mức công nợ | `credit_limit` | ✅ Có |
| 36 | Tổng công nợ hiện tại | `total_debt` | ✅ Có |
| 37 | Số tài khoản ngân hàng | `bank_account_number` | ✅ Có (Wave 11) |
| 38 | Tên ngân hàng | `bank_name` | ✅ Có (Wave 11) |
| 39 | Chi nhánh + Tỉnh NH | `bank_branch` + `bank_province` | ✅ Có (Wave 11, 2 cột — gộp 1 trên UI) |

### Nhóm 7 — Phân nhóm + Tagging (8 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 40 | Nhóm KH | `group_id` | ✅ Có |
| 41 | Xưng hô | `contact_salutation` | ✅ Có (Wave 11) |
| 42 | Họ tên người liên hệ chính | `contact_name` | ✅ Có (Wave 11) |
| 43 | Mã NV chăm sóc | `sales_employee_code` | ✅ Có (Wave 11) |
| 44 | Khu vực/Vùng | — | ❌ **THIẾU** (`region`) |
| 45 | Tags phân khúc (mảng) | — | ❌ **THIẾU** (`segment_tags` JSONB) |
| 46 | Cấp VIP (0-5) | — | ❌ **THIẾU** (`vip_level`) |
| 47 | Tags tự do (mảng) | — | ❌ **THIẾU** (`custom_tags` JSONB) |

### Nhóm 8 — Lịch sử + Audit (10 cột)
| # | Cột MISA | Field DB | Trạng thái |
|---|----------|----------|-----------|
| 48 | Ngày sinh | `birthday` | ✅ Có |
| 49 | Tổng đã chi tiêu | `total_spent` | ✅ Có |
| 50 | Tổng số đơn | `total_orders` | ✅ Có |
| 51 | Ngày đặt đơn gần nhất | `last_order_date` | ✅ Có |
| 52 | Ngày liên hệ gần nhất | `last_contact_date` | ✅ Có |
| 53 | Điểm tích luỹ | `loyalty_points` | ✅ Có |
| 54 | Ngày tạo | `created_at` | ✅ Có |
| 55 | Ngày cập nhật cuối | — | ❌ **THIẾU** (`updated_at`) |
| 56 | Người tạo | — | ❌ **THIẾU** (`created_by` user UUID) |
| 57 | Người sửa cuối | — | ❌ **THIẾU** (`updated_by`) |

### Bonus — Soft delete (KHÔNG tính trong 57)
- `deleted_at` (timestamp) — defer Wave 13

---

## 4. CỘT THIẾU CẦN MIGRATION 0250 (13 cột)

```sql
-- Migration 0250_customers_misa_57col_extension.sql
ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS fax                varchar(20),
  ADD COLUMN IF NOT EXISTS passport_number    varchar(20),
  ADD COLUMN IF NOT EXISTS postal_code        varchar(15),
  ADD COLUMN IF NOT EXISTS invoice_address    text,
  ADD COLUMN IF NOT EXISTS invoice_tax_code   varchar(20),
  ADD COLUMN IF NOT EXISTS region             varchar(50),
  ADD COLUMN IF NOT EXISTS segment_tags       jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS vip_level          integer DEFAULT 0 CHECK (vip_level BETWEEN 0 AND 5),
  ADD COLUMN IF NOT EXISTS custom_tags        jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at         timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS created_by         uuid REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_by         uuid REFERENCES users(id) ON DELETE SET NULL;

-- Trigger auto-update updated_at
CREATE OR REPLACE FUNCTION trg_customers_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS customers_updated_at_trg ON customers;
CREATE TRIGGER customers_updated_at_trg BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION trg_customers_updated_at();

-- Index cho tags JSONB
CREATE INDEX IF NOT EXISTS idx_customers_segment_tags ON customers USING gin(segment_tags);
CREATE INDEX IF NOT EXISTS idx_customers_custom_tags  ON customers USING gin(custom_tags);
CREATE INDEX IF NOT EXISTS idx_customers_region       ON customers(tenant_id, region);
CREATE INDEX IF NOT EXISTS idx_customers_vip_level    ON customers(tenant_id, vip_level);
```

**Đếm**: 12 ADD COLUMN + 1 TRIGGER + 4 INDEX = 13 cột thiếu (em đếm bank_branch + bank_province là 1 ô trên UI nên còn 12 + 1 trigger updated_at).

---

## 5. CỘT THỪA so với MISA 57 (KHÔNG xoá — giữ riêng cho Wecha)

8 cột Wecha-specific KHÔNG nằm trong MISA 57 chuẩn:

| Cột | Lý do giữ |
|-----|----------|
| `student_code` | Phục vụ LMS Passion Link (mã HV) |
| `enrollment_status` | Trạng thái HV: prospecting/enrolled/studying/graduated/dropped |
| `parent_name` | Tên phụ huynh (HV nhỏ) |
| `parent_phone` | SĐT phụ huynh |
| `school` | Trường HV đang học |
| `learning_format` | offline/online/hybrid |
| `discovery_source` | Nguồn biết khoá học |
| `in_nmvat_list` | Cờ 5 KH B2B đặt được NL từ NM Vua An Toàn |

→ FE column-settings phân nhóm "Wecha Custom" (8 cột) — user MISA mode bỏ tick → ẩn.

---

## 6. FE GAP — 4 FILE CẦN REFACTOR

| File | Hiện tại | Mong muốn | Gap |
|------|----------|-----------|-----|
| `customer-column-settings.tsx` (270 dòng) | 11 cột (10 + actions) | 57 cột + 8 cột Wecha = 65 cột, chia 9 nhóm tabs | Refactor toàn diện |
| `customer-excel-template-button.tsx` (296 dòng) | 4 preset (basic 5 / standard 15 / full 36 / custom) — chưa có 57 cột | 4 preset: cơ bản 10 / MISA 36 / MISA 57 / tự chọn | Update preset list + 57 cột |
| `customer-xlsx-template.ts` (542 dòng) | `MISA_CUSTOMER_COLUMNS` 36 cột | 57 cột | Mở rộng array |
| `customer-toolbar.tsx` (260+ dòng) | Tiện ích 6 mục | Tiện ích 14 mục theo Opus | Mở rộng |
| **MỚI**: `customer-excel-export-popup.tsx` | KHÔNG có (đang gọi direct fetch) | Popup chọn cột trước khi tải | Tạo mới |
| **MỚI**: `customer-import-wizard.tsx` | KHÔNG có (đang dùng `bulk-import-modal` chung) | Wizard 4 bước (upload → map → preview → result) | Tạo mới |

---

## 7. FEATURE GAP — Tiện ích menu 6 → 14 mục

| # | Tính năng | Hiện tại | Wave 12 |
|---|----------|----------|---------|
| 1 | Tuỳ chỉnh cột | ✅ (11 cột) | Mở rộng 65 cột |
| 2 | In danh sách | ✅ | Giữ |
| 3 | Copy mã KH đã chọn | ✅ | Giữ |
| 4 | Xuất CSV | ✅ (trùng Excel) | **TÁCH** → popup chọn cột |
| 5 | Nhật ký thay đổi | ✅ (placeholder Wave 12) | Wire endpoint audit_logs |
| 6 | Hướng dẫn | ✅ | Giữ |
| 7 | **Export Excel chọn cột** | ❌ | Popup `customer-excel-export-popup.tsx` |
| 8 | **Export PDF** | ❌ | Lib jsPDF |
| 9 | **Import Excel wizard 4 bước** | ❌ | Component mới |
| 10 | **Sync với MISA AMIS** | ❌ | Endpoint `/customers/sync-misa` push/pull |
| 11 | **Quick filter sets (lưu bộ lọc)** | ❌ | Reuse `saved-filters` Wave 8 |
| 12 | **Bulk edit 1 field** | ❌ | Modal chọn field + value |
| 13 | **Merge duplicate** | ❌ | Endpoint `find-duplicates` + `merge` |
| 14 | **Print template 1 KH** | ❌ | Modal print A4 |

---

## 8. BE ENDPOINT GAP

| Endpoint | Hiện tại | Wave 12 cần |
|----------|----------|-------------|
| `GET /customers` | ✅ 16 filter | Thêm filter `region`, `vipLevel`, `tags[]` |
| `GET /customers/export` | ✅ Full 36 cột | Param `?cols=col1,col2,...` (selective) |
| `POST /customers/bulk-import` | ✅ 36 cột DTO | Mở rộng 57 cột + flag `dryRun=true` (preview B3 wizard) |
| `POST /customers/import-excel` | ❌ | Multipart + mapping config + dryRun |
| `POST /customers/bulk-edit` | ❌ | Update N records 1 field |
| `POST /customers/find-duplicates` | ❌ | Detect by phone/email/cccd, return groups |
| `POST /customers/merge-duplicates` | ❌ | Merge N→1 + audit trail |
| `POST /customers/sync-misa` | ❌ | Push hoặc pull data từ MISA AMIS API |
| `GET /customers/:id/audit` | ❌ | List audit_logs for customer (Wave 12) |

---

## 9. UI MOCKUP PHASE 2 — 5 FILE HTML CẦN TẠO

| File | Mô tả |
|------|-------|
| `01-table-list-57col.html` | Bảng list KH + popup "Tuỳ chỉnh cột" 57 cột chia 8 nhóm + Wecha (8 cột) |
| `02-excel-export-popup.html` | Popup xuất Excel: 4 preset (cơ bản/MISA 36/MISA 57/tự chọn) + footer xuất xlsx/csv |
| `03-excel-import-wizard.html` | Wizard 4 bước: upload → mapping cột → preview → result |
| `04-tien-ich-menu-day-du.html` | Dropdown 14 mục có icon + disabled state |
| `05-customer-detail-tab-9.html` | Trang chi tiết KH 9 tab chia 9 nhóm (8 nhóm MISA + 1 tab Wecha custom) |

→ Folder: `/Users/letri/Projects/erp-project/claude design/design_mockups_customers_misa_57col/`

---

## 10. MIGRATION DẢI 0250-0269 — CHIA LẠI

Opus nói dự kiến reserve 0250-0269 (20 số). C11 chia:

| Migration | Mục đích |
|-----------|----------|
| **0250** | Extend customers thêm 12 cột MISA 57 + trigger updated_at + 4 index |
| 0251 | (reserve) Soft delete + audit_at fields |
| 0252 | (reserve) Customer audit_logs detail table |
| 0253 | (reserve) Customer custom_fields JSONB (extensibility) |
| 0254-0259 | Reserved cho Wave 13+ |
| 0260-0269 | Reserved cho cross-module merge/integration |

→ Wave 12 này chỉ dùng **0250**, còn lại reserve.

---

## 11. ESTIMATE TOKEN + ETA PHASE 4 (Code)

| Worker | Việc | Token | ETA |
|--------|------|-------|-----|
| W1 Sonnet (BE) | Migration 0250 + schema TS + extend bulk-import DTO 57 cột + 6 endpoint mới (export selective, import multipart, bulk-edit, find/merge duplicates, sync MISA, audit) | 50K | 150p |
| W2 Sonnet (FE-1) | `customer-column-settings.tsx` refactor 65 cột 9 nhóm tabs | 35K | 90p |
| W3 Sonnet (FE-2) | `customer-excel-export-popup.tsx` mới + update `customer-xlsx-template.ts` 57 cột + update `customer-excel-template-button.tsx` 4 preset | 40K | 120p |
| W4 Sonnet (FE-3) | `customer-import-wizard.tsx` 4 bước + Tiện ích menu 14 mục | 45K | 150p |
| **Tổng** | 4 worker parallel | **170K** | wall-clock **150p** (max) |

Phase 1 (GAP) — Phase 5 (test+commit) tổng: ~3-4 giờ wall-clock.

---

## 12. RỦI RO + MITIGATION

| Rủi ro | Mitigation |
|--------|-----------|
| 12 cột thêm có cột nào prod 1673 row backfill chậm | Tất cả default NULL hoặc literal (vip_level=0, segment_tags='[]') → ALTER non-blocking ~1s |
| Migration trigger conflict với trigger cũ | DROP TRIGGER IF EXISTS trước CREATE |
| 4 worker FE/BE ghi cùng file | Chia rõ: W1=BE riêng, W2=settings.tsx, W3=excel-* riêng, W4=import-wizard + toolbar.tsx |
| Letri không OK mockup → fix nhiều lần | Mockup HTML đầy đủ chi tiết Phase 2, screenshot từng popup |
| `customers.service.ts` đã 800+ dòng, thêm 6 endpoint dễ vỡ | Tách thành sub-services: `customer-import.service.ts`, `customer-export.service.ts`, `customer-merge.service.ts` |

---

## 13. ĐỀ XUẤT OPUS DUYỆT

1. ✅ Em dùng 57 cột (8 nhóm Opus) + bonus 8 cột Wecha custom = **65 cột UI**
2. ✅ Migration dùng **0250** (1 số) — reserve 0251-0269 cho Wave 13+
3. ✅ 13 cột thiếu (fax/passport/postal/invoice_address+tax/region/tags/vip_level/audit_at/created_by/updated_by) — ADD COLUMN idempotent
4. ✅ FE refactor 4 file + tạo 2 file mới
5. ✅ Tiện ích menu 6 → 14 mục
6. ✅ 4 worker parallel Phase 4, 170K token, ETA 150p wall-clock

**Em sẵn sàng Phase 2 (mockup HTML 5 file) — đợi Opus duyệt GAP rồi mới làm.**

---

_C11 Marketing — 23/5/2026 10:50_
_Phase 1 DONE. KHÔNG code 1 dòng. Chờ Opus DUYET → Phase 2 mockup._
