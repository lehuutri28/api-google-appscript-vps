# 🏗️ KIẾN TRÚC + GAP Phân hệ MUA HÀNG — MISA AMIS vs ERP Wecha

**Ngày**: 21/5/2026
**Trigger**: Letri gửi 3 ảnh MISA Mua hàng + file mẫu `mua_hang_trong_nuoc_full.xls` (57 cột) → yêu cầu vẽ kiến trúc GAP TRƯỚC khi code
**Liên kết**:
- File mẫu MISA: `/Users/letri/Downloads/mua_hang_trong_nuoc_full.xls`
- Quyết định CEO: Letri sẽ chốt C17 Procurement (option A em đề xuất)

---

## 🎯 TÓM TẮT 1 PHÚT

**MISA Mua hàng** = phân hệ ĐỘC LẬP, có 8 chức năng + 6 báo cáo + 5 master data, **gắn 4 hệ khác**: LMS / Sales / SX / Tổng công ty.

**ERP Wecha hiện có**:
- ✅ Module BE: `purchase-orders` (đơn giản 3 file controller/service/module)
- ✅ Module BE: `suppliers` + `supplier-groups` (NCC + Nhóm NCC — C16 vừa làm)
- ✅ Trang FE: `/admin/purchase-orders` (1 trang đơn giản)
- ❌ **THIẾU**: 9 chức năng + 5 báo cáo + 5 bảng DB + 4 event flow

→ Cần build **NEW** phân hệ Mua hàng đầy đủ — ETA 2-3 tuần, ~15-20 trang FE + 6 bảng DB.

---

## 📐 KIẾN TRÚC TỔNG THỂ — Sơ đồ

```
┌─────────────────────────────────────────────────────────────────┐
│                      🛒 PHÂN HỆ MUA HÀNG (C17)                   │
│                   /admin/purchasing/* (NEW)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   ┌────▼──────┐        ┌─────▼──────┐       ┌─────▼──────┐
   │  TRƯỚC    │        │  TRONG     │       │   SAU      │
   │ (Yêu cầu) │        │ (Thực thi) │       │ (Hoàn tất) │
   └─────┬─────┘        └─────┬──────┘       └──────┬─────┘
         │                    │                     │
   ┌─────▼─────┐        ┌─────▼──────┐       ┌─────▼─────┐
   │ Đơn mua   │        │ Nhận hàng  │       │ Trả lại   │
   │ hàng (PR) │  ─────►│ hóa (GR)   │ ─────►│ hàng mua  │
   │           │        │            │       │ (Return)  │
   ├───────────┤        ├────────────┤       ├───────────┤
   │ Hợp đồng  │        │ Nhận hóa   │       │ Giảm giá  │
   │ mua hàng  │ ─────► │ đơn (PI)   │ ─────►│ hàng mua  │
   │ (Contract)│        │            │       │(CreditN.) │
   ├───────────┤        ├────────────┤       ├───────────┤
   │  + master │        │ Xử lý HĐ   │       │ Phiếu chi │
   │  NCC/Nhóm │        │ đầu vào    │       │  TT công  │
   │           │        │ (VAT in)   │       │  nợ       │
   └───────────┘        └────────────┘       └───────────┘
         │                    │                     │
         └────────────────────┼─────────────────────┘
                              │
                       ┌──────▼───────┐
                       │  📊 BÁO CÁO  │
                       │  6 reports   │
                       └──────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
        ┌──────────┐  ┌──────────┐  ┌──────────┐
        │ EVENTS   │  │ EVENTS   │  │ EVENTS   │
        │ → C10 SX │  │ → C5 LMS │  │ → C1 Bán │
        │ inventory│  │ training │  │ hàng     │
        │ kho NVL  │  │ kho NL   │  │ kho SALE │
        └──────────┘  └──────────┘  └──────────┘
                              │
                       ┌──────▼───────┐
                       │ EVENTS → C4  │
                       │ Hạch toán BÚT│
                       │ TOÁN + Công  │
                       │ nợ NCC + Thuế│
                       └──────────────┘
```

---

## 📋 11 MÀN CHỨC NĂNG MUA HÀNG

### 1. Dashboard Mua hàng (NEW)
**Route**: `/admin/purchasing`
**Mục đích**: Tổng quan KPI + biểu đồ
**KPI cards**:
- Tổng giá trị mua YTD
- Công nợ phải trả NCC
- Số đơn đang chờ (PR open)
- % nhận hóa đơn đầy đủ
**Charts**:
- Biểu đồ mua theo tháng (line)
- Top 10 NCC theo giá trị (bar)
- Tỷ trọng theo nhóm hàng (pie)

### 2. Quy trình Mua hàng (NEW)
**Route**: `/admin/purchasing/workflow`
**Mục đích**: Sơ đồ flow trực quan (giống ảnh 3 MISA)
**Tương tác**: Click vào icon → mở list tương ứng (Đơn mua hàng / Nhận hàng / Hóa đơn / Trả tiền)

### 3. Đơn mua hàng (PR — Purchase Request) — *EXISTING*
**Route**: `/admin/purchasing/orders`
**Mục đích**: Tạo yêu cầu mua hàng nội bộ → duyệt → chuyển PO chính thức
**Hiện trạng ERP**: `/admin/purchase-orders` (đơn giản, 1 trang)
**GAP**: Cần thêm workflow duyệt nhiều cấp + chuyển PR→PO

### 4. Hợp đồng mua hàng (Contract) — NEW
**Route**: `/admin/purchasing/contracts`
**Mục đích**: Quản lý HĐ dài hạn với NCC (HĐ năm, HĐ khung)
**Tính năng**: Tự động tạo PO con từ HĐ khung mỗi tháng

### 5. Mua hàng — chứng từ NK (Goods Receipt — GR) — NEW (CỐT LÕI)
**Route**: `/admin/purchasing/receipts`
**Mục đích**: Chứng từ nhập kho — màn chính kế toán dùng nhất
**Số chứng từ**: `NK00xxx` (như MISA)
**57 cột** theo file mẫu Letri gửi:
- Hình thức (Mua nhập kho / không qua kho / dịch vụ)
- Phương thức TT (Chưa TT / Ủy nhiệm chi / Tiền mặt)
- Header: NCC + ngày HT + ngày CT + số HĐ + ngày HĐ
- Chi tiết: Mã hàng + Kho + TK Kho + TK Công nợ + ĐVT + SL + đơn giá + thuế GTGT
- Footer: Tổng tiền hàng + Thuế + Chi phí MH + Giá trị nhập kho

### 6. Nhận hóa đơn (Purchase Invoice) — NEW
**Route**: `/admin/purchasing/invoices`
**Mục đích**: Nhập hóa đơn NCC vào hệ thống (HĐ giấy + HĐĐT)
**Workflow**:
- Scan hóa đơn → OCR → preview → confirm
- Hoặc nhập tay → match với GR đã có
- Auto-link với GR (số HĐ + NCC + ngày)

### 7. Trả lại hàng mua (Purchase Return) — NEW
**Route**: `/admin/purchasing/returns`
**Mục đích**: Trả hàng cho NCC (hỏng/sai/lỗi)
**Số chứng từ**: `TLM00xxx`
**Tự động**: Giảm tồn kho + ghi giảm công nợ NCC

### 8. Giảm giá hàng mua (Credit Note) — NEW
**Route**: `/admin/purchasing/credit-notes`
**Mục đích**: NCC chiết khấu / giảm giá sau mua (chiết khấu thương mại, giảm do giao chậm...)

### 9. Xử lý hóa đơn đầu vào (VAT Input Processing) — NEW
**Route**: `/admin/purchasing/vat-input`
**Mục đích**: Phân loại + duyệt thuế VAT đầu vào theo TT78/TT99
**Loại**: GTGT khấu trừ / không khấu trừ / phân bổ

### 10. Báo cáo Mua hàng (6 reports) — NEW
**Route**: `/admin/purchasing/reports`
**6 báo cáo**:
1. Sổ chi tiết mua hàng
2. Chi tiết công nợ phải trả NCC
3. Tổng hợp mua hàng theo mặt hàng
4. Tổng hợp công nợ NCC
5. Biên bản đối chiếu + xác nhận công nợ
6. Báo cáo nhập kho theo kho/CN/sản phẩm

### 11. Master Data (3 phần — coordinate với C16) — EXISTING
- Nhà cung cấp (`/admin/suppliers` — C16 own)
- Nhóm NCC (`/admin/supplier-groups` — C16 Wave 11.B vừa làm)
- Điều khoản TT (`/admin/finance/payment-terms` — C4 Wave 11.B)
- Hàng hóa NCC (`/admin/products` — C1 own, filter theo NCC)
- Tiện ích + Tùy chọn (cấu hình Mua hàng riêng module)

---

## 🗄️ DB SCHEMA — 6 BẢNG MỚI

### Migration 0218 — purchasing_core
```sql
-- Bảng 1: purchase_requests (PR — Yêu cầu nội bộ)
CREATE TABLE purchase_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  branch_id UUID NOT NULL,
  pr_number VARCHAR(20) NOT NULL,  -- PR2600001 ...
  request_date DATE NOT NULL,
  requested_by UUID NOT NULL,
  department_code VARCHAR(50),
  reason TEXT,
  status VARCHAR(20) DEFAULT 'draft', -- draft/submitted/approved/rejected/converted
  approved_by UUID,
  approved_at TIMESTAMP,
  converted_to_po_id UUID,
  created_at TIMESTAMP DEFAULT now()
);

-- Bảng 2: purchase_request_items
CREATE TABLE purchase_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_request_id UUID REFERENCES purchase_requests(id) ON DELETE CASCADE,
  product_id UUID NOT NULL,
  product_code VARCHAR(50),
  product_name VARCHAR(255),
  quantity NUMERIC(15,4),
  estimated_price NUMERIC(15,2),
  warehouse_purpose VARCHAR(20),  -- training/sales/production/general
  notes TEXT
);

-- Bảng 3: purchase_contracts (Hợp đồng mua)
CREATE TABLE purchase_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  contract_number VARCHAR(50) NOT NULL,
  supplier_id UUID NOT NULL,
  contract_type VARCHAR(20),  -- annual/frame/spot
  start_date DATE,
  end_date DATE,
  total_value NUMERIC(15,2),
  payment_terms_id UUID,
  status VARCHAR(20) DEFAULT 'active',
  file_path VARCHAR(500),  -- scan PDF
  created_at TIMESTAMP DEFAULT now()
);

-- Bảng 4: goods_receipts (GR — Chứng từ Nhập Kho NK)
CREATE TABLE goods_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  branch_id UUID NOT NULL,
  gr_number VARCHAR(20) NOT NULL,  -- NK260001 ...
  receipt_date DATE NOT NULL,
  accounting_date DATE NOT NULL,
  purchase_type VARCHAR(50),  -- 'domestic_into_warehouse' / 'no_warehouse' / 'service'
  payment_method VARCHAR(50),  -- 'pending' / 'bank_transfer' / 'cash'
  
  -- NCC
  supplier_id UUID NOT NULL,
  supplier_code VARCHAR(50),
  supplier_name VARCHAR(200),
  supplier_address VARCHAR(500),
  supplier_tax_code VARCHAR(20),
  delivery_person VARCHAR(100),
  
  -- Tham chiếu
  purchase_order_id UUID REFERENCES purchase_orders(id),
  contract_id UUID REFERENCES purchase_contracts(id),
  
  -- Hóa đơn
  has_invoice BOOLEAN DEFAULT FALSE,
  invoice_template VARCHAR(20),
  invoice_symbol VARCHAR(20),
  invoice_number VARCHAR(50),
  invoice_date DATE,
  
  -- Thanh toán
  payment_account_no VARCHAR(50),
  payment_bank_name VARCHAR(100),
  payment_terms_id UUID,
  due_date DATE,
  
  -- Tổng tiền
  total_goods NUMERIC(15,2),
  total_vat NUMERIC(15,2),
  total_payment NUMERIC(15,2),
  shipping_cost NUMERIC(15,2) DEFAULT 0,
  warehouse_value NUMERIC(15,2),
  
  status VARCHAR(20) DEFAULT 'draft',  -- draft/posted/cancelled
  attachment_count INTEGER DEFAULT 0,
  
  created_by UUID,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Bảng 5: goods_receipt_items (chi tiết hàng nhập)
CREATE TABLE goods_receipt_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goods_receipt_id UUID REFERENCES goods_receipts(id) ON DELETE CASCADE,
  line_no INT,
  
  -- Hàng hóa
  product_id UUID,
  product_code VARCHAR(50),
  product_name VARCHAR(255),
  warehouse_id UUID,
  warehouse_account VARCHAR(10),   -- TK Kho (vd 156, 152, 153, 142)
  payable_account VARCHAR(10),     -- TK Công nợ (vd 331)
  unit_of_measure VARCHAR(20),
  
  -- Số lượng + giá
  quantity NUMERIC(15,4),
  unit_price NUMERIC(15,2),
  amount NUMERIC(15,2),  -- = quantity * unit_price
  
  -- Thuế GTGT
  vat_rate NUMERIC(5,2),
  vat_amount NUMERIC(15,2),
  vat_account VARCHAR(10),
  goods_type VARCHAR(50),  -- nhóm HHDV mua vào
  
  -- Phân bổ chi phí
  cost_object_code VARCHAR(50),
  project_code VARCHAR(50),
  expense_item_code VARCHAR(50),
  
  notes TEXT
);

-- Bảng 6: purchase_invoices (Hóa đơn nhận từ NCC)
CREATE TABLE purchase_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  invoice_template VARCHAR(20),
  invoice_symbol VARCHAR(20),
  invoice_number VARCHAR(50) NOT NULL,
  invoice_date DATE NOT NULL,
  supplier_id UUID NOT NULL,
  total_amount NUMERIC(15,2),
  vat_amount NUMERIC(15,2),
  payable_amount NUMERIC(15,2),
  
  -- Match với GR
  goods_receipt_id UUID REFERENCES goods_receipts(id),
  match_status VARCHAR(20),  -- 'matched' / 'partial' / 'unmatched'
  
  -- File scan
  file_path VARCHAR(500),
  ocr_data JSONB,
  
  -- VAT input processing
  vat_deductible BOOLEAN DEFAULT TRUE,
  vat_processing_status VARCHAR(20),
  
  status VARCHAR(20) DEFAULT 'received',
  created_at TIMESTAMP DEFAULT now()
);
```

### Migration 0219 — purchasing_returns_credit
```sql
-- Bảng 7: purchase_returns (Trả hàng cho NCC)
-- Bảng 8: purchase_credit_notes (Giảm giá NCC)
```

---

## 🔄 EVENT FLOW Cross-Module (Critical)

```
1. PR approved (C17)
       │
       ▼ event: pr.approved → C17 internal
       │
       ▼ convert to PO (C17 service)
       │
2. PO sent to supplier (C17)
       │
       ▼ event: po.sent → C16 (NCC stats update)
       │
3. GR received (C17)
       │
       ├─►event: goods.received → C10/C5/C1
       │  (target tuỳ warehouse_purpose: training/sales/production)
       │  → INSERT inventory_movements + UPDATE branch_inventory
       │
       └─►event: payable.created → C4 Finance
          → INSERT cashbook_entries (DRAFT, type=accrual)
          → TK Nợ = TK Kho (156/152/153)
          → TK Có = 331 (Công nợ NCC)
          → INSERT vat_input_records nếu has_invoice
       │
4. Invoice received (C17)
       │
       ▼ event: invoice.received → C4
       │  → UPDATE cashbook_entries (status=confirmed)
       │  → REGISTER vat_input (deductible)
       │
5. Payment due reminder (C4 cron)
       │
       ▼ event: payment.due → C17 dashboard
       │
6. Phiếu chi created (C4 — Wave 13 Thu/Chi)
       │
       ▼ event: payment.made → C17
       │  → UPDATE goods_receipts.payment_status='paid'
```

---

## 🎯 GAP TÓM TẮT

| # | MISA chuẩn | ERP Wecha | Status |
|---|---|---|---|
| 1 | Dashboard Mua hàng | ❌ | THIẾU 100% |
| 2 | Quy trình (workflow) | ❌ | THIẾU |
| 3 | Đơn mua hàng (PR) | ⚠️ 1 trang đơn giản | Cần mở rộng (workflow duyệt, PR→PO) |
| 4 | Hợp đồng mua hàng | ❌ | THIẾU |
| 5 | Chứng từ NK (GR) | ❌ | THIẾU (cốt lõi) |
| 6 | Nhận hóa đơn (PI) | ❌ | THIẾU |
| 7 | Trả lại hàng | ❌ | THIẾU |
| 8 | Giảm giá hàng | ❌ | THIẾU |
| 9 | Xử lý VAT đầu vào | ❌ | THIẾU |
| 10 | 6 Báo cáo | ❌ | THIẾU |
| 11 | NCC + Nhóm + Điều khoản TT | ✅ (C16+C4) | DONE Wave 11.B |
| 12 | Catalog hàng hoá | ✅ (C1) | DONE |

→ ERP hiện có **2/12 (17%)** — cần build thêm **10/12 (83%)**.

---

## 🗺️ ROADMAP C17 — 4 WAVE × 2-3 NGÀY

| Wave | Việc | ETA |
|---|---|---|
| **W14** | Schema DB (mig 0218-0219) + BE module purchasing-core + GR controller | 2 ngày |
| **W15** | FE Dashboard Mua hàng + Quy trình + Đơn mua hàng + Chứng từ NK (5 trang) | 3 ngày |
| **W16** | FE Hợp đồng + Nhận hóa đơn + Trả hàng + Giảm giá + Xử lý VAT (5 trang) | 3 ngày |
| **W17** | 6 Báo cáo + Import/Export Excel template MISA + Event flow C10/C5/C1/C4 | 2 ngày |

**Tổng**: ~10 ngày × 2 worker parallel = **5-6 ngày calendar**.

---

## 👥 Coordinate với 5 C khác

| C | Việc cần phối hợp với C17 |
|---|---|
| C16 | NCC + Nhóm NCC + Điều khoản TT (đã có) — C17 reuse |
| C1 | Catalog SP — C17 đọc, filter `is_for_purchase=true` |
| C10 | Cập nhật BOM cần NVL nhập từ NCC nào |
| C5 | NL cho đào tạo — kho TRAINING tách riêng |
| C4 | Hạch toán bút toán + Phiếu chi + thuế VAT đầu vào |

---

— CEO ERP, 21/5/2026 — sau Letri yêu cầu kiến trúc + prompt design AI
