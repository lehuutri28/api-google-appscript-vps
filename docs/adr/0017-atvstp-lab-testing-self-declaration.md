# ADR-0017: ATVSTP Lab Testing + Self-Declaration System

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **Proposed** (chờ C14 QA review + Letri ACK + tư vấn pháp lý ATVSTP verify)
> Reviewers: Opus CEO ERP, C14 QA, C10 Manufacturing, Letri

---

## Bối cảnh

**Vua An Toàn (NMVAT)** là chi nhánh duy nhất sản xuất trong hệ thống Wecha ERP. NMVAT SX 5 dòng sản phẩm F&B (trà, trà sữa pha sẵn, syrup-mứt, topping, bột pha, hương liệu) để:
- Bán B2B cho 5 KH lớn: PLHCM / PLHN / PLCT / PLDN / KH_AV (Anh Việt)
- Bán B2C lẻ qua nguyenlieuantoan.com

**Bắt buộc pháp lý VN:**
Theo **Nghị định 15/2018/NĐ-CP** (hướng dẫn Luật ATVSTP 55/2010/QH12), mọi sản phẩm F&B trước khi đưa ra thị trường **PHẢI tự công bố sản phẩm** (Điều 4-5). Hồ sơ tự công bố bắt buộc kèm kết quả kiểm nghiệm từ phòng thí nghiệm đạt **ISO/IEC 17025**.

**Vấn đề hiện tại:**
- Không có hệ thống quản lý chỉ tiêu kiểm nghiệm trong ERP — theo dõi bằng Excel rời rạc
- Không có workflow tự động đánh giá đạt/không đạt theo giới hạn QCVN
- Không có sinh PDF tự công bố tự động — kế toán làm thủ công, dễ sai mẫu biểu TT 24/2019/TT-BYT
- Rủi ro: SP đã bán nhưng chưa kiểm đủ chỉ tiêu → vi phạm pháp luật + rủi ro thu hồi

**Tại sao quyết định ngay:**
- NMVAT đang mở rộng danh mục → số lượng SP cần tự công bố tăng nhanh
- ERP đã có entity sản phẩm (products, batches, manufacturing_orders) → tích hợp natively hơn là build riêng
- Audit log 5 năm là yêu cầu luật định — cần ghi từ ngay lúc triển khai

---

## Quyết định

**Xây dựng module ATVSTP Lab Testing + Self-Declaration tích hợp trong ERP**, với:

1. **8 bảng schema** quản lý toàn bộ vòng đời kiểm nghiệm → công bố → tái kiểm
2. **15 endpoint REST** dành riêng role `NMVAT_MANAGER`, `ADMIN`, `LAB_TECH`
3. **Auto-evaluate** mỗi chỉ tiêu theo giới hạn QCVN khi lab nhập kết quả
4. **Auto-generate PDF** tự công bố theo template TT 24/2019/TT-BYT dùng `puppeteer` (HTML → PDF)
5. **Block sale** nếu kiểm không đạt (`products.is_for_sale = false` tự động)
6. **Recall workflow** nếu phát hiện lỗi sau khi đã công bố
7. **Multi-tenant + RLS Wave 3** — chỉ NMVAT manager + admin + Letri truy cập

---

## Lý do

### Tại sao tích hợp ERP thay vì công cụ riêng?

| Tiêu chí | Tích hợp ERP | Tool riêng |
|----------|-------------|-----------|
| Link với batch production | Native FK | API sync phức tạp |
| Block sale tự động | 1 UPDATE query | Webhook + sync |
| Audit log thống nhất | Shared table | Duplicate log |
| Quản lý phòng KN | ERP master data | Bảng riêng |
| RBAC | Dùng hệ thống RBAC hiện có | Re-implement |

### Tại sao puppeteer (HTML→PDF) thay vì pdfkit?

- Template TT 24/2019 có bảng phức tạp, logo, ký tự Unicode, chữ ký — HTML/CSS dễ maintain hơn pdfkit raw
- Team đã biết HTML/CSS, không cần học pdfkit API
- Kết quả visually chính xác hơn — quan trọng vì đây là văn bản pháp lý

### Tại sao audit log 5 năm tối thiểu?

Điều 57 Luật ATVSTP 2010 quy định lưu hồ sơ kiểm nghiệm tối thiểu 5 năm. Cộng với yêu cầu truy vết khi có sự cố, thiết kế partition theo năm.

---

## Chi tiết thiết kế

### 5 Nhóm sản phẩm ATVSTP

```
TRA_KHAT              — Trà khô / trà hòa tan
TRA_SUA_PHA_SAN       — Trà sữa pha sẵn / đồ uống RTD
SYRUP_MUT             — Syrup đường, mứt cô đặc, sauce
TOPPING               — Trân châu, thạch, trái cây đóng gói
BOT_PHA               — Bột pha đa thành phần
HUONG_LIEU            — Hương liệu thực phẩm (essence)
```

### Nhóm 1 — Trà / Trà sữa pha sẵn

Tham chiếu QCVN chính: **QCVN 6-2:2010/BYT** (đồ uống không cồn), **QCVN 8-2:2011/BYT** (giới hạn ô nhiễm kim loại nặng), **QCVN 8-3:2012/BYT** (ô nhiễm vi sinh).

#### A. Chỉ tiêu vi sinh

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị | Phương pháp TCVN |
|-------------|-----|----------|--------|-----------------|
| VS_TONG_VSV | Tổng VSV hiếu khí | ≤ 10⁵ | CFU/g | TCVN 4884-1:2015 |
| VS_COLIFORM | Coliform | ≤ 10 | CFU/g | TCVN 6848:2007 |
| VS_ECOLI | E. coli | KPH (0) | CFU/g | TCVN 7924-2:2008 |
| VS_STAPHYLO | S. aureus | KPH (0) | CFU/g | TCVN 4830-1:2005 |
| VS_BCEREUS | B. cereus | ≤ 10² | CFU/g | TCVN 4992:2005 |
| VS_SALMONELLA | Salmonella | KPH/25g | /25g | TCVN 4829:2005 |
| VS_NAMMEN | Nấm men | ≤ 10² | CFU/g | TCVN 8275-1:2010 |
| VS_NAMMOC | Nấm mốc | ≤ 10² | CFU/g | TCVN 8275-1:2010 |

#### B. Chỉ tiêu hoá lý

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| HL_PH | pH | 3.5 – 8.0 | — |
| HL_AM | Độ ẩm | ≤ 14% | % |
| HL_DUONG | Đường tổng | Theo công bố | g/100g |
| HL_CAFFEINE | Caffeine | Theo công bố | mg/kg |

#### C. Chỉ tiêu kim loại nặng (QCVN 8-2:2011/BYT)

| Mã chỉ tiêu | Tên | Giới hạn tối đa | Đơn vị |
|-------------|-----|----------------|--------|
| KL_AS | Asen (As) | ≤ 0.1 | mg/kg |
| KL_PB | Chì (Pb) | ≤ 0.5 | mg/kg |
| KL_CD | Cadimi (Cd) | ≤ 0.1 | mg/kg |
| KL_HG | Thuỷ ngân (Hg) | ≤ 0.05 | mg/kg |
| KL_CU | Đồng (Cu) | ≤ 30 | mg/kg |
| KL_SN | Thiếc (Sn) | ≤ 250 | mg/kg |

#### D. Chỉ tiêu phụ gia (QCVN 4-1:2010/BYT và QCVN 4-4:2015/BYT)

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| PG_SORBAT | Kali sorbat (tính acid sorbic) | ≤ 1000 | mg/kg |
| PG_BENZOAT | Natri benzoat (tính acid benzoic) | ≤ 250 | mg/kg |
| PG_TAOKHAC | Chất tạo ngọt tổng hợp | Theo nhóm QCVN 4-4 | mg/kg |

#### E. Dư lượng thuốc BVTV (chỉ trà nguyên liệu — CODEX MRL CAC/MRL 2)

| Mã chỉ tiêu | Nhóm | Giới hạn |
|-------------|------|----------|
| DL_ORGANOCLO | Clo hữu cơ | Theo CODEX MRL |
| DL_ORGANOPHOS | Phốt pho hữu cơ | Theo CODEX MRL |
| DL_PYRETHROID | Pyrethroid | Theo CODEX MRL |

---

### Nhóm 2 — Syrup / Mứt cô đặc

Tham chiếu QCVN: **QCVN 6-2:2010/BYT**, **QCVN 8-2:2011/BYT**.

#### A. Vi sinh

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| VS_TONG_VSV | Tổng VSV hiếu khí | ≤ 10³ | CFU/g |
| VS_NAMMEN | Nấm men | ≤ 10 | CFU/g |
| VS_NAMMOC | Nấm mốc | ≤ 10 | CFU/g |
| VS_ECOLI | E. coli | KPH | CFU/g |
| VS_SALMONELLA | Salmonella | KPH/25g | /25g |

#### B. Hoá lý

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| HL_BRIX | Brix (chất khô hoà tan) | ≥ 65 (syrup) | °Bx |
| HL_PH | pH | 3.0 – 4.5 | — |
| HL_ACID | Độ acid toàn phần | ≤ 2% | % |

#### C. Kim loại nặng + Phụ gia

Giống nhóm 1 (As, Pb, Cd, Hg) + chỉ tiêu màu thực phẩm (theo danh mục QCVN 4-1:2010/BYT).

---

### Nhóm 3 — Topping (trân châu, thạch, trái cây đóng gói)

Tham chiếu: **QCVN 8-2:2011/BYT**, **QCVN 8-3:2012/BYT**.

#### A. Vi sinh — tương tự Nhóm 1

#### B. Hoá lý đặc thù

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| HL_AM | Độ ẩm | Theo loại | % |
| HL_TINHBOT | Hàm lượng tinh bột (trân châu) | Theo công bố | g/100g |
| HL_DAI | Độ dai (texture) | Theo công bố | N (Newton) |
| HL_PH | pH | Theo loại | — |

#### C. Kim loại nặng

As, Pb, Cd, Hg — giới hạn giống Nhóm 1.

---

### Nhóm 4 — Bột pha (đa thành phần)

Tham chiếu: **QCVN 8-2:2011/BYT**, **QCVN 8-3:2012/BYT**, **QCVN 8-1:2011/BYT** (mycotoxin/aflatoxin).

#### A. Vi sinh

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| VS_TONG_VSV | Tổng VSV hiếu khí | ≤ 10⁵ | CFU/g |
| VS_ECOLI | E. coli | KPH | CFU/g |
| VS_SALMONELLA | Salmonella | KPH/25g | /25g |
| VS_NAMMEN | Nấm men | ≤ 10² | CFU/g |
| VS_NAMMOC | Nấm mốc | ≤ 10² | CFU/g |

#### B. Hoá lý

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| HL_AM | Độ ẩm | ≤ 5% | % |
| HL_BEO | Hàm lượng béo | Theo công bố | g/100g |
| HL_DAM | Hàm lượng đạm (protein) | Theo công bố | g/100g |
| HL_CARBO | Carbohydrat | Theo công bố | g/100g |

#### C. Mycotoxin — QCVN 8-1:2011/BYT

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| MYC_AFB1 | Aflatoxin B1 | ≤ 5 | µg/kg |
| MYC_AFSUM | Aflatoxin tổng (B1+B2+G1+G2) | ≤ 10 | µg/kg |

#### D. Kim loại nặng

As, Pb, Cd, Hg — giới hạn giống Nhóm 1.

---

### Nhóm 5 — Hương liệu (essence)

Tham chiếu: **QCVN 8-2:2011/BYT**, **JECFA/FEMA standard** cho hương liệu.

#### A. Hoá lý đặc thù

| Mã chỉ tiêu | Tên | Giới hạn | Đơn vị |
|-------------|-----|----------|--------|
| HL_DINHTINH | Định tính hoạt chất chính | Positive | — |
| HL_DINHLUONG | Định lượng hoạt chất chính | Theo công bố ± 10% | % hoặc mg/kg |
| HL_PH | pH | Theo loại | — |
| SOL_ETHANOL | Dư lượng ethanol | ≤ 5% | % v/v |
| SOL_PG | Dư lượng propylene glycol | ≤ 5000 | mg/kg |

#### B. Kim loại nặng

As ≤ 0.1, Pb ≤ 0.5, Cd ≤ 0.1, Hg ≤ 0.05 mg/kg.

---

### Quy trình tự công bố theo NĐ 15/2018/NĐ-CP

```
Bước 1: Tạo phiếu kiểm nghiệm (test_order)
  - Chọn SP + batch số
  - Chọn phòng KN đạt ISO/IEC 17025
  - Ghi số lượng mẫu, ngày gửi
  ↓
Bước 2: Gửi mẫu vật lý đến phòng KN (manual courier)
  - ERP ghi nhận trạng thái: pending → in_progress
  ↓
Bước 3: Lab nhập kết quả theo từng chỉ tiêu
  - value_actual + unit + passed (boolean)
  - Upload file PDF kết quả gốc từ lab
  ↓
Bước 4: Auto-evaluate
  - Mỗi indicator: so sánh value_actual với limit_max / limit_min
  - KPH (không phát hiện) = passed nếu value_actual = 0 hoặc "ND"
  - Tổng đánh giá: ALL indicators passed → order.status = 'passed'
                    ANY failed → order.status = 'failed' + alert NMVAT manager
  ↓
Bước 5a — NẾU FAILED:
  - Alert NMVAT manager (email + in-app notification)
  - Recommend: kiểm tra lại công thức / kiểm lại mẫu khác batch
  - products.is_for_sale = FALSE tự động (block sale)
  - Ghi audit log
  ↓
Bước 5b — NẾU PASSED:
  - Unlock nút "Tạo hồ sơ tự công bố"
  - User input: thông tin DN, thành phần, nhãn SP (image upload)
  ↓
Bước 6: Tạo hồ sơ tự công bố
  - System sinh declaration_no (tự động theo quy tắc: VATCB-YYYY-XXXX)
  - System generate PDF template TT 24/2019/TT-BYT qua puppeteer
  - User download + ký tay/chữ ký số + đóng dấu DN
  ↓
Bước 7: Nộp BYT/SYT (manual — NĐ 15/2018 chỉ cần nộp để "biết", không cần phê duyệt)
  - ERP ghi nhận submitted_to_byt_at
  - Status → 'declared'
  ↓
Bước 8: Schedule re-test
  - Nhắc tự động sau 12 tháng (nếu không đổi công thức)
  - NẾU đổi công thức → phải làm lại từ Bước 1
```

---

## Schema thiết kế (8 bảng)

### 1. atvstp_product_categories

```sql
CREATE TABLE atvstp_product_categories (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code          VARCHAR(50) NOT NULL UNIQUE,
  -- VD: 'TRA_KHAT', 'TRA_SUA_PHA_SAN', 'SYRUP_MUT', 'TOPPING', 'BOT_PHA', 'HUONG_LIEU'
  name          VARCHAR(200) NOT NULL,
  qcvn_codes    TEXT[],
  -- VD: ARRAY['QCVN 6-2:2010/BYT', 'QCVN 8-2:2011/BYT', 'QCVN 8-3:2012/BYT']
  description   TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 2. atvstp_test_indicators

```sql
CREATE TABLE atvstp_test_indicators (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id      UUID NOT NULL REFERENCES atvstp_product_categories(id),
  group_name       VARCHAR(50) NOT NULL,
  -- 'vi_sinh' | 'hoa_ly' | 'kim_loai_nang' | 'phu_gia' | 'du_luong' | 'mycotoxin' | 'solvent'
  indicator_code   VARCHAR(100) NOT NULL,
  -- VD: 'VS_TONG_VSV', 'KL_AS', 'HL_BRIX'
  indicator_name   VARCHAR(300) NOT NULL,
  -- VD: 'Tổng VSV hiếu khí', 'Asen (As)', 'Brix'
  unit             VARCHAR(50),
  -- VD: 'CFU/g', 'mg/kg', '°Bx', '%', 'µg/kg'
  limit_max        NUMERIC(20, 6),
  -- NULL nếu KPH (không phát hiện) — xử lý riêng bằng is_kph_indicator
  limit_min        NUMERIC(20, 6),
  is_kph_indicator BOOLEAN NOT NULL DEFAULT FALSE,
  -- TRUE = kết quả phải là 0/"ND" mới pass (Salmonella, E. coli, ...)
  qcvn_reference   VARCHAR(200),
  -- VD: 'QCVN 8-3:2012/BYT Bảng 1 mục 1.1'
  test_method      VARCHAR(200),
  -- VD: 'TCVN 4884-1:2015'
  is_required      BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order       INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (category_id, indicator_code)
);

CREATE INDEX idx_test_indicators_category ON atvstp_test_indicators(category_id);
CREATE INDEX idx_test_indicators_group ON atvstp_test_indicators(category_id, group_name);
```

### 3. atvstp_labs

```sql
CREATE TABLE atvstp_labs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL,
  code                VARCHAR(50) NOT NULL,
  name                VARCHAR(300) NOT NULL,
  iso_17025_cert_no   VARCHAR(100),
  -- Số chứng nhận VILAS hoặc BoA ISO/IEC 17025
  cert_issued_at      DATE,
  cert_expires_at     DATE,
  accredited_scopes   TEXT[],
  -- Phạm vi chứng nhận: ARRAY['vi_sinh', 'hoa_ly', 'kim_loai_nang']
  contact_name        VARCHAR(200),
  contact_phone       VARCHAR(50),
  contact_email       VARCHAR(200),
  address             TEXT,
  is_approved         BOOLEAN NOT NULL DEFAULT FALSE,
  -- DN đã duyệt dùng phòng KN này
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, code)
);

CREATE INDEX idx_labs_tenant ON atvstp_labs(tenant_id, is_approved);
```

### 4. atvstp_test_orders

```sql
CREATE TABLE atvstp_test_orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           UUID NOT NULL,
  product_id          UUID NOT NULL REFERENCES products(id),
  batch_no            VARCHAR(100),
  -- Số lô sản xuất
  category_id         UUID NOT NULL REFERENCES atvstp_product_categories(id),
  lab_id              UUID REFERENCES atvstp_labs(id),
  sample_quantity     VARCHAR(100),
  -- VD: '500g', '3 đơn vị'
  sent_at             DATE,
  expected_result_at  DATE,
  received_result_at  DATE,
  status              VARCHAR(30) NOT NULL DEFAULT 'pending',
  -- 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'passed' | 'failed'
  total_cost          NUMERIC(15, 2),
  currency            CHAR(3) DEFAULT 'VND',
  technician_id       UUID,
  -- Người NMVAT phụ trách gửi mẫu
  notes               TEXT,
  created_by          UUID NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finalized_at        TIMESTAMPTZ,
  finalized_by        UUID
);

CREATE INDEX idx_test_orders_tenant_product ON atvstp_test_orders(tenant_id, product_id);
CREATE INDEX idx_test_orders_tenant_status ON atvstp_test_orders(tenant_id, status);
CREATE INDEX idx_test_orders_tenant_batch ON atvstp_test_orders(tenant_id, batch_no);
```

### 5. atvstp_test_results

```sql
CREATE TABLE atvstp_test_results (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_order_id          UUID NOT NULL REFERENCES atvstp_test_orders(id) ON DELETE CASCADE,
  indicator_id           UUID NOT NULL REFERENCES atvstp_test_indicators(id),
  value_actual           TEXT,
  -- Text vì có thể là "KPH", "ND", "<0.001", "Positive"
  value_numeric          NUMERIC(20, 6),
  -- Parsed numeric nếu có — dùng để so sánh tự động
  value_unit             VARCHAR(50),
  passed                 BOOLEAN,
  -- NULL = chưa đánh giá, TRUE = đạt, FALSE = không đạt
  reason_failed          TEXT,
  result_certificate_url TEXT,
  -- URL file PDF kết quả từ lab (lưu S3/R2/MinIO)
  tested_at              DATE,
  entered_by             UUID,
  -- Ai nhập kết quả vào ERP
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (test_order_id, indicator_id)
);

CREATE INDEX idx_test_results_order ON atvstp_test_results(test_order_id);
CREATE INDEX idx_test_results_indicator ON atvstp_test_results(indicator_id);
CREATE INDEX idx_test_results_passed ON atvstp_test_results(test_order_id, passed);
```

### 6. atvstp_declarations

```sql
CREATE TABLE atvstp_declarations (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id             UUID NOT NULL,
  product_id            UUID NOT NULL REFERENCES products(id),
  declaration_no        VARCHAR(100) NOT NULL,
  -- Format: VATCB-YYYY-XXXX (DN tự gán, unique trong tenant)
  declared_at           TIMESTAMPTZ,
  declared_by           UUID,
  test_orders_ref       UUID[],
  -- Array UUID của test_orders đã pass, dùng làm bằng chứng
  product_info          JSONB,
  -- Snapshot: {name, ingredients, manufacturer, address, ...}
  label_image_url       TEXT,
  -- URL ảnh nhãn SP
  declaration_pdf_url   TEXT,
  -- URL file PDF tự công bố đã generate
  submitted_to_byt_at   DATE,
  byt_receipt_no        VARCHAR(100),
  -- Số biên nhận BYT/SYT (nếu có)
  status                VARCHAR(30) NOT NULL DEFAULT 'draft',
  -- 'draft' | 'declared' | 'submitted' | 'expired' | 'recalled'
  expires_at            DATE,
  -- NĐ 15/2018: vô thời hạn nếu không đổi công thức — set NULL hoặc date nếu có hạn
  version               INTEGER NOT NULL DEFAULT 1,
  -- Tăng khi re-declare sau đổi công thức
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, declaration_no)
);

CREATE INDEX idx_declarations_tenant_product ON atvstp_declarations(tenant_id, product_id);
CREATE INDEX idx_declarations_tenant_status ON atvstp_declarations(tenant_id, status);
```

### 7. atvstp_compliance_status

```sql
CREATE TABLE atvstp_compliance_status (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id              UUID NOT NULL,
  product_id             UUID NOT NULL,
  category_id            UUID NOT NULL REFERENCES atvstp_product_categories(id),
  current_test_order_id  UUID REFERENCES atvstp_test_orders(id),
  all_indicators_passed  BOOLEAN,
  declaration_id         UUID REFERENCES atvstp_declarations(id),
  status                 VARCHAR(30) NOT NULL DEFAULT 'pending_test',
  -- 'pending_test' | 'testing' | 'failed' | 'passed' | 'declared' | 'expired' | 'recalled'
  last_tested_at         TIMESTAMPTZ,
  next_test_due_at       DATE,
  -- Nhắc kiểm lại định kỳ (default: 12 tháng sau lần kiểm gần nhất)
  alert_sent_at          TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (tenant_id, product_id)
  -- Mỗi SP chỉ có 1 compliance status row (upsert khi có test mới)
);

CREATE INDEX idx_compliance_tenant ON atvstp_compliance_status(tenant_id, status);
CREATE INDEX idx_compliance_next_test ON atvstp_compliance_status(next_test_due_at) WHERE next_test_due_at IS NOT NULL;
```

### 8. atvstp_audit_logs

```sql
CREATE TABLE atvstp_audit_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    UUID NOT NULL,
  action       VARCHAR(100) NOT NULL,
  -- 'CREATE_TEST_ORDER', 'ENTER_RESULT', 'FINALIZE_TEST', 'CREATE_DECLARATION',
  -- 'GENERATE_PDF', 'SUBMIT_BYT', 'RECALL_PRODUCT', 'OVERRIDE_RESULT'
  target       VARCHAR(50) NOT NULL,
  -- 'test_order', 'test_result', 'declaration', 'compliance_status'
  target_id    UUID NOT NULL,
  actor_id     UUID NOT NULL,
  actor_role   VARCHAR(50),
  before_state JSONB,
  after_state  JSONB,
  ip_address   INET,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
  -- NOTE: KHÔNG có updated_at — audit log là append-only
  -- Partition theo năm: CREATE TABLE atvstp_audit_logs_2026 PARTITION OF ...
);

CREATE INDEX idx_audit_tenant_target ON atvstp_audit_logs(tenant_id, target, target_id);
CREATE INDEX idx_audit_tenant_actor ON atvstp_audit_logs(tenant_id, actor_id);
CREATE INDEX idx_audit_tenant_created ON atvstp_audit_logs(tenant_id, created_at);
-- Giữ 5 năm tối thiểu theo Điều 57 Luật ATVSTP 2010
```

---

## 15 Endpoint REST

**Base path:** `/admin/atvstp` — RBAC: `NMVAT_MANAGER`, `ADMIN`, `LAB_TECH` (read-only cho `LAB_TECH`).

### Danh mục & chỉ tiêu

```
GET  /admin/atvstp/categories
     → List tất cả atvstp_product_categories (kèm QCVN codes)
     Response: { items: [{ id, code, name, qcvn_codes, indicatorsCount }] }

GET  /admin/atvstp/indicators?category_code=TRA_SUA_PHA_SAN&group=vi_sinh
     → List chỉ tiêu kiểm cho nhóm SP, có thể filter theo group
     Response: { items: [{ indicator_code, name, unit, limit_max, limit_min, is_kph_indicator, qcvn_reference, test_method }] }
```

### Phòng kiểm nghiệm

```
GET    /admin/atvstp/labs
POST   /admin/atvstp/labs                     { name, code, iso_17025_cert_no, cert_expires_at, accredited_scopes, ... }
PATCH  /admin/atvstp/labs/:id                 { is_approved, ... }
GET    /admin/atvstp/labs/:id
```

### Phiếu kiểm nghiệm

```
GET    /admin/atvstp/test-orders?status=pending&product_id=...
       → List phiếu, filter theo status / product / date range

POST   /admin/atvstp/test-orders
       Body: { product_id, batch_no, category_id, lab_id, sample_quantity, sent_at, expected_result_at, total_cost }
       → Tạo phiếu + auto-tạo atvstp_test_results rows (1 row per required indicator, passed=NULL)
       → Set compliance_status = 'testing'

GET    /admin/atvstp/test-orders/:id
       → Chi tiết phiếu + bảng chỉ tiêu (indicator name / giới hạn / kết quả thực / pass/fail)

POST   /admin/atvstp/test-orders/:id/results
       Body: { results: [{ indicator_id, value_actual, value_unit, result_certificate_url, tested_at }] }
       → Nhập kết quả hàng loạt (lab nhập)
       → Auto-evaluate: parse value_actual → so với limit_max/min → set passed
       → Special case: is_kph_indicator = TRUE → passed = (value_actual.toLowerCase() === 'kph' || value_actual === '0' || value_numeric === 0)

POST   /admin/atvstp/test-orders/:id/finalize
       → Đánh dấu hoàn tất kiểm
       → Tổng hợp: ALL required indicators passed? → status = 'passed' : 'failed'
       → NẾU failed: gửi notification NMVAT manager + UPDATE products SET is_for_sale = FALSE
       → NẾU passed: unlock tạo declaration + UPDATE compliance_status
       → Ghi audit log
```

### Tự công bố sản phẩm

```
POST   /admin/atvstp/declarations
       Body: { product_id, test_orders_ref, product_info: {...}, label_image_url }
       Precondition: test_order.status = 'passed' — else 403
       → Sinh declaration_no (VATCB-{YYYY}-{seq 4 digits})
       → status = 'draft'

POST   /admin/atvstp/declarations/:id/generate-pdf
       → Dùng puppeteer render HTML template TT 24/2019 → PDF
       → Upload lên storage → update declaration_pdf_url
       → Return { pdf_url, preview_url }

POST   /admin/atvstp/declarations/:id/submit
       Body: { submitted_to_byt_at, byt_receipt_no? }
       → status = 'submitted' → 'declared'
       → UPDATE compliance_status.status = 'declared'
       → Set next_test_due_at = declared_at + 12 months

GET    /admin/atvstp/declarations/:id
```

### Dashboard & Báo cáo

```
GET    /admin/atvstp/dashboard?status=pending
       → Tổng hợp: SP pending_test / testing / failed / passed / declared / expired
       → List SP sắp đến next_test_due_at trong 30 ngày
       Query params: status (filter), branch_id (default NMVAT), date_from/to

GET    /admin/atvstp/compliance-report?period=2026-Q1&format=xlsx
       → Báo cáo cho thanh tra: tất cả SP đã công bố + test results summary
       → Export XLSX hoặc PDF

POST   /admin/atvstp/recall
       Body: { product_id, reason, effective_date }
       Require role: ADMIN hoặc NMVAT_MANAGER
       → UPDATE compliance_status.status = 'recalled'
       → UPDATE declarations.status = 'recalled'
       → UPDATE products SET is_for_sale = FALSE
       → Ghi audit log action='RECALL_PRODUCT'
       → Notify tất cả user có quyền ATVSTP
```

---

## Workflow & Business Logic chi tiết

### Auto-evaluate logic (khi finalize test order)

```typescript
// Pseudo-code — sẽ implement trong AtvsTPService.finalizeTestOrder()
async function evaluateTestOrder(testOrderId: string): Promise<EvaluationResult> {
  const results = await getTestResultsForOrder(testOrderId);
  const failedIndicators: string[] = [];

  for (const result of results) {
    if (!result.indicator.is_required) continue;

    let passed = false;

    if (result.indicator.is_kph_indicator) {
      // KPH indicators: E. coli, Salmonella, etc.
      const val = result.value_actual?.toLowerCase().trim();
      passed = val === 'kph' || val === 'nd' || val === '0'
            || (result.value_numeric !== null && result.value_numeric === 0);
    } else if (result.value_numeric !== null) {
      const aboveMin = result.indicator.limit_min === null
                    || result.value_numeric >= result.indicator.limit_min;
      const belowMax = result.indicator.limit_max === null
                    || result.value_numeric <= result.indicator.limit_max;
      passed = aboveMin && belowMax;
    }

    if (!passed) failedIndicators.push(result.indicator.indicator_name);

    await updateTestResult(result.id, { passed, reason_failed: passed ? null : buildFailReason(result) });
  }

  const allPassed = failedIndicators.length === 0;
  await updateTestOrder(testOrderId, {
    status: allPassed ? 'passed' : 'failed',
    finalized_at: new Date(),
  });

  if (!allPassed) {
    await blockProductSale(testOrder.product_id);
    await notifyNmvatManager(testOrder, failedIndicators);
  }

  await updateComplianceStatus(testOrder.product_id, {
    status: allPassed ? 'passed' : 'failed',
    all_indicators_passed: allPassed,
    last_tested_at: new Date(),
  });

  await writeAuditLog('FINALIZE_TEST', 'test_order', testOrderId, { allPassed, failedIndicators });

  return { allPassed, failedIndicators };
}
```

### PDF template TT 24/2019 (nội dung bắt buộc)

```html
<!-- Template skeleton — puppeteer render to PDF -->
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <style>/* Căn lề A4, font Times New Roman hoặc Tahoma 12pt */</style>
</head>
<body>
  <div class="header">
    <p>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>
       Độc lập - Tự do - Hạnh phúc</p>
    <h2>BẢNG TỰ CÔNG BỐ SẢN PHẨM</h2>
    <p>Số: {{declaration_no}}</p>
  </div>

  <!-- 1. Thông tin doanh nghiệp -->
  <section>
    <p>Tên tổ chức/cá nhân: Công ty TNHH Vua An Toàn</p>
    <p>MST: {{tax_code}}</p>
    <p>Địa chỉ: {{address}}</p>
    <p>Điện thoại: {{phone}}</p>
  </section>

  <!-- 2. Thông tin sản phẩm -->
  <section>
    <p>Tên sản phẩm: {{product_name}}</p>
    <p>Loại sản phẩm: {{category_name}}</p>
    <p>Xuất xứ: Việt Nam</p>
    <p>Nhà sản xuất: {{manufacturer}}</p>
    <p>Thành phần: {{ingredients}}</p>
  </section>

  <!-- 3. Bảng kết quả kiểm nghiệm -->
  <table>
    <thead>
      <tr>
        <th>STT</th>
        <th>Chỉ tiêu kiểm nghiệm</th>
        <th>Phương pháp thử</th>
        <th>Giới hạn cho phép</th>
        <th>Kết quả</th>
        <th>Đánh giá</th>
      </tr>
    </thead>
    <tbody>
      {{#each results}}
      <tr>
        <td>{{@index}}</td>
        <td>{{indicator_name}}</td>
        <td>{{test_method}}</td>
        <td>{{limit_display}}</td>
        <td>{{value_actual}} {{value_unit}}</td>
        <td>{{#if passed}}ĐẠT{{else}}KHÔNG ĐẠT{{/if}}</td>
      </tr>
      {{/each}}
    </tbody>
  </table>

  <!-- 4. Phòng kiểm nghiệm -->
  <p>Phòng kiểm nghiệm: {{lab_name}} — Chứng nhận ISO/IEC 17025 số: {{iso_cert_no}}</p>

  <!-- 5. Ảnh nhãn SP -->
  <img src="{{label_image_url}}" alt="Nhãn sản phẩm" style="max-width:300px" />

  <!-- 6. Cam kết + Ký tên -->
  <section>
    <p>Chúng tôi cam kết sản phẩm trên đây đáp ứng đầy đủ các quy định về an toàn thực phẩm
       và chịu trách nhiệm hoàn toàn về chất lượng sản phẩm đã công bố.</p>
    <p>Ngày {{declared_at}}</p>
    <p>ĐẠI DIỆN DOANH NGHIỆP<br>(Ký tên, đóng dấu)</p>
  </section>
</body>
</html>
```

---

## Hệ quả

### Tích cực

- Tự động hóa ~80% thời gian tạo hồ sơ tự công bố (ước 4-6h/SP → 30 phút)
- Audit trail đầy đủ, sẵn sàng khi thanh tra ATVSTP
- Tự động block sale nếu kiểm không đạt → giảm rủi ro pháp lý
- Dashboard real-time compliance status → NMVAT manager chủ động

### Tiêu cực / rủi ro

- **Rủi ro logic KPH**: Một số lab báo kết quả dạng "< 10 CFU/g" thay vì "KPH" → cần handle parsing linh hoạt hơn
- **Puppeteer trên server**: Cần cài đủ Chrome dependencies trên production server (thêm ~200MB)
- **Lab ISO/IEC 17025 verify thủ công**: ERP không thể auto-verify chứng nhận — admin phải nhập cert_no đúng
- **Re-test policy**: NĐ 15/2018 không quy định bắt buộc re-test định kỳ — 12 tháng là khuyến nghị của NMVAT, không phải luật định. Cần ghi rõ trong UI

### Phụ thuộc

- Products table phải có `is_for_sale` boolean (đã tồn tại từ Wave 1)
- Wave 3 RLS: thêm policy cho 8 bảng ATVSTP với `tenant_id`
- C10 Manufacturing: cần `batch_no` từ manufacturing_orders
- Letri cung cấp danh sách phòng KN hiện hợp tác (seed data `atvstp_labs`)

---

## Alternatives đã xem xét

### Alt A: Module riêng ngoài ERP

Xây app standalone hoặc Google Sheets. Bác bỏ vì: không link được với product/batch ERP, không auto-block sale, không audit trail thống nhất.

### Alt B: Chỉ lưu file PDF / Excel, không có structured data

Đơn giản hơn nhưng không search/filter được, không auto-evaluate, không dashboard. Bác bỏ vì NMVAT cần báo cáo compliance cho thanh tra.

### Alt C: Dùng external compliance SaaS (GS1 VN, iQMS...)

Chi phí cao (~50-200 USD/tháng), không tích hợp ERP natively, dữ liệu ra ngoài. Bác bỏ vì cost + security.

---

## Tham khảo pháp lý

1. **Luật ATVSTP 2010** — Số 55/2010/QH12 — Điều 57 lưu hồ sơ KN 5 năm
2. **NĐ 15/2018/NĐ-CP** — Điều 4, 5: Tự công bố sản phẩm; Điều 20-25: Kiểm tra nhà nước
3. **TT 24/2019/TT-BYT** — Biểu mẫu hồ sơ tự công bố + thủ tục nộp SYT
4. **QCVN 6-2:2010/BYT** — Đồ uống không cồn (trà, nước ngọt, ...)
5. **QCVN 8-1:2011/BYT** — Giới hạn mycotoxin trong thực phẩm (Aflatoxin B1 ≤ 5 µg/kg)
6. **QCVN 8-2:2011/BYT** — Giới hạn ô nhiễm kim loại nặng (As, Pb, Cd, Hg)
7. **QCVN 8-3:2012/BYT** — Giới hạn ô nhiễm vi sinh vật trong thực phẩm
8. **QCVN 4-1:2010/BYT** — Phụ gia thực phẩm chung
9. **QCVN 4-4:2015/BYT** — Chất tạo ngọt tổng hợp
10. **TCVN 4884-1:2015** — Phương pháp đếm VSV hiếu khí
11. **CODEX CAC/MRL 2** — Giới hạn dư lượng thuốc BVTV trong thực phẩm

> **Lưu ý**: Số hiệu QCVN trên đây đã được cross-check với danh mục QCVN của BYT tại thời điểm ADR. Tư vấn pháp lý ATVSTP cần xác nhận lại bất kỳ sửa đổi nào sau 2024.

---

## Status

| Hạng mục | Trạng thái |
|----------|-----------|
| ADR viết | Done |
| Schema SQL 8 bảng | Done (thiết kế) |
| API endpoint design | Done (15 endpoints) |
| PDF template draft | Done (skeleton) |
| Migration SQL viết | TODO — Migration 0132-0139 |
| NestJS service code | TODO — C10 + C14 phối hợp |
| Puppeteer PDF impl | TODO |
| Seed data QCVN indicators | TODO — cần verify với tư vấn pháp lý |
| Test scenario 8 case | TODO — xem BRIEF |
| Letri xác nhận danh sách lab | TODO |
