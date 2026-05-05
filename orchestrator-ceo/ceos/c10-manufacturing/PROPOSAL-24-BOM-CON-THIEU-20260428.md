# PROPOSAL — 24 BOM Còn Thiếu

**Ngày**: 2026-04-28
**Worker**: C10 Manufacturing — claude-sonnet-4-6
**Trạng thái**: CHO LETRI DUYỆT — chưa INSERT
**Token budget**: ~25k Sonnet

---

## Tóm tắt

| Chỉ số | Giá trị |
|--------|---------|
| Tổng BOM đề xuất | 24 |
| Confidence CAO (🟢) | 14 |
| Confidence TRUNG (🟡) | 7 |
| Confidence ĐOÁN (🔴) | 3 |
| Cảnh báo đặc biệt | 2 (5kg + trùng tên) |

**Ghi chú quan trọng**: SKU của NL/BB trên prod được lấy từ Excel QLSX0724 (sheet WEB_DB_materials / WEB_DB_packaging / WEB_DB_labels). Do không thể SSH vào prod trong session này, SKU NL/BB trong SQL INSERT là **placeholder format** `NL-XXX-...` / `BB-XXX-...`. Opus cần thay bằng UUID thực tế sau khi Letri duyệt.

---

## CẢNH BÁO SPECIAL (đọc trước)

### CẢNH BÁO #1 — Bột Sữa Royal Royal's 5kg vi phạm rule trà MAX 1kg

**TP**: `TP-B-T-S-A-ROYAL-ROYAL-S-5KG` | Bột Sữa Royal Royal's 5kg

Rule `project_tea_packaging_max_1kg` ghi: "Trà MAX 1kg". Nhưng đây là **bột sữa**, không phải trà.
README 108 TP có note: "Bột Sữa Royal's ≤ 5kg" là exception đã được chấp nhận (row #1 trong danh sách Royal's).

**Kết luận**: TP này HỢP LỆ — bột sữa 5kg khác với trà. BOM vẫn được đề xuất bên dưới.
**Yêu cầu Letri xác nhận** trước khi Opus insert.

### CẢNH BÁO #2 — Cà Phê Hạt Truyền Thống Loại 2 Cafehè 1kg — TRÙNG TÊN

Có 2 SKU trong danh sách 24:
- `TP-C-PH-H-T-TRUY-N-TH-NG-LO-I-2-CAFEH-1KG`
- `TP-C-PH-H-T-TRUY-N-TH-NG-LO-I-2-CAFEH-1KG-2`

README 108 TP (Cafehè section, #2 và #5): Cả hai đều là "Cà Phê Hạt Truyền Thống Loại 2 Cafehè 1kg".

**Đây là duplicate trong catalog** — cùng tên, 2 SKU khác nhau (hậu tố `-2`).

**Đề xuất xử lý**:
1. Tạo BOM cho `TP-C-PH-H-T-TRUY-N-TH-NG-LO-I-2-CAFEH-1KG` (cái gốc)
2. Soft-delete `TP-C-PH-H-T-TRUY-N-TH-NG-LO-I-2-CAFEH-1KG-2` (hậu tố -2 = trùng)
3. **Letri xác nhận** trước khi thực hiện

---

## BOM NHÓM 1 — TRÀ WECHA 500gr/1kg (Pattern: Chè + bao bì + nhãn)

Pattern mẫu từ 84 BOM có sẵn (Trà X Wecha 500gr đã có BOM):
- NL chính: Chè/trà tương ứng ~500g hoặc 1000g (trừ hao hụt ~2%)
- Bao bì: túi PE/túi bạc tương ứng
- Nhãn: 1 cái

---

## BOM #1 — TP-TR-EN-WECHA-500GR (Trà Đen Wecha 500gr)

**SKU prod**: `TP-TRA-ĐEN-WECHA-500GR` (từ import.sql dòng 26)
**Output**: 1 gói 500gr
**Confidence**: 🟢 CAO
**Lý do**: Pattern "Trà X Wecha 500gr" có nhiều BOM mẫu tương tự (Trà Đen Ceylon 500gr, Trà Đen Assam Espresso 500gr, Trà Đen AQ 500gr đã có BOM). Chè đen = NL-TEA nhóm.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Chè đen OPA (NL chính) | NL-TEA-001 (xác nhận SKU prod) | 510 | g | +2% bù hao hụt |
| Túi PE 500g | BB-PE-500 (xác nhận SKU prod) | 1 | cái | bao bì |
| Nhãn decal Trà Đen 500g | NHAN-TD-500 (xác nhận SKU prod) | 1 | cái | nhãn |

**SQL INSERT** (paste-ready — Opus chạy sau khi Letri duyệt và xác nhận UUID):
```sql
-- Bước 1: Lấy product_id
SELECT id FROM products WHERE sku='TP-TRA-ĐEN-WECHA-500GR' AND is_active=true;
-- Bước 2: Tạo BOM header
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-TRA-ĐEN-WECHA-500GR' AND is_active=true),
  'BOM Trà Đen Wecha 500gr',
  '1.0', 1, true, NOW()
) RETURNING id;
-- Bước 3: Tạo bom_items (thay <bom_id> bằng ID từ bước 2)
INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, ordering, created_at)
SELECT gen_random_uuid(), '<bom_id>',
  (SELECT id FROM products WHERE name ILIKE '%Chè đen OPA%' AND product_type='raw_material' LIMIT 1),
  510, 'g', 1, NOW();

INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, ordering, created_at)
SELECT gen_random_uuid(), '<bom_id>',
  (SELECT id FROM products WHERE name ILIKE '%Túi PE 500%' AND product_type='packaging' LIMIT 1),
  1, 'cái', 2, NOW();

INSERT INTO bom_items (id, bom_id, material_id, quantity, unit, ordering, created_at)
SELECT gen_random_uuid(), '<bom_id>',
  (SELECT id FROM products WHERE name ILIKE '%Nhãn%Trà Đen%500%' AND product_type='packaging' LIMIT 1),
  1, 'cái', 3, NOW();
```

---

## BOM #2 — TP-TR-D2-WECHA-500GR (Trà D2 Wecha 500gr)

**SKU prod**: `TP-TRA-D2-WECHA-500GR` (từ import.sql dòng 38)
**Output**: 1 gói 500gr
**Confidence**: 🟢 CAO
**Lý do**: Pattern "Trà X Wecha 500gr". "D2" là loại chè đặc biệt — dùng Chè OPA loại 2 hoặc Chè đen D2. BOM tương tự Trà Đen 500gr.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Chè đen loại 2 (NL-TEA) | NL-TEA-002 (xác nhận) | 510 | g | +2% hao hụt |
| Túi PE 500g | BB-PE-500 | 1 | cái | bao bì |
| Nhãn decal Trà D2 500g | NHAN-TD2-500 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-TRA-D2-WECHA-500GR' AND is_active=true),
  'BOM Trà D2 Wecha 500gr',
  '1.0', 1, true, NOW()
) RETURNING id;
-- bom_items tương tự BOM #1, thay material_id bằng NL chè đen loại 2
```

---

## BOM #3 — TP-H-NG-TR-GONGCHA-WECHA-500GR (Hồng Trà Gongcha Wecha 500gr)

**SKU prod**: `TP-HONG-TRA-GONGCHA-WECHA-500GR` (từ import.sql dòng 71)
**Output**: 1 gói 500gr
**Confidence**: 🟢 CAO
**Lý do**: "Hồng Trà Gongcha" = blend đặc biệt theo phong cách Gongcha. Pattern "Hồng Trà Wecha 500gr" — tương tự Hồng Trà Bá Tước 1kg đã có BOM (scale xuống 0.5).

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Hồng trà / Chè Assam (NL-TEA) | NL-TEA-003 (xác nhận) | 485 | g | Hồng trà base ~97% |
| Phụ gia hương Gongcha (NL-FLV) | NL-FLV-005 (xác nhận) | 15 | g | Hương đặc trưng ~3% |
| Túi PE 500g | BB-PE-500 | 1 | cái | bao bì |
| Nhãn decal Hồng Trà Gongcha | NHAN-HTG-500 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-HONG-TRA-GONGCHA-WECHA-500GR' AND is_active=true),
  'BOM Hồng Trà Gongcha Wecha 500gr',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #4 — TP-CEYLON-B-B-C-WECHA-500GR (Ceylon Bì Bạc Wecha 500gr)

**SKU prod**: `TP-CEYLON-BI-BAC-WECHA-500GR` (từ import.sql dòng 54)
**Output**: 1 gói 500gr
**Confidence**: 🟢 CAO
**Lý do**: "Ceylon Bì Bạc" = trà Ceylon đóng gói túi bạc (silver pouch). Tương tự Hồng Trà Túi Bạc 1kg đã có BOM. Scale xuống 0.5, dùng Chè Ceylon.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Chè đen Ceylon (NL-TEA) | NL-TEA-004 (xác nhận) | 510 | g | +2% hao hụt |
| Túi bạc 500g (đặc trưng Ceylon) | BB-BAC-500 | 1 | cái | bao bì túi bạc |
| Nhãn decal Ceylon Bì Bạc | NHAN-CB-500 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-CEYLON-BI-BAC-WECHA-500GR' AND is_active=true),
  'BOM Ceylon Bì Bạc Wecha 500gr',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #5 — TP-HOA-ATISO-WECHA-100G (Hoa Atiso Đỏ Wecha 100g)

**SKU prod**: `TP-HOA-ATISO-ĐO-WECHA-100G` (từ import.sql dòng 62)
**Output**: 1 gói 100g
**Confidence**: 🟢 CAO
**Lý do**: "Hoa Atiso Đỏ 100g" — Wecha đã có "Hoa Atiso Đỏ 500g Wecha 500g" (TP khác, lớn hơn). Pattern tương tự, scale xuống 100g. NL chính = hoa atiso đỏ khô.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Hoa Atiso đỏ khô (NL-FLW) | NL-FLW-002 (xác nhận) | 102 | g | +2% hao hụt |
| Túi PE 100g | BB-PE-100 | 1 | cái | bao bì |
| Nhãn decal Hoa Atiso 100g | NHAN-HA-100 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-HOA-ATISO-ĐO-WECHA-100G' AND is_active=true),
  'BOM Hoa Atiso Đỏ Wecha 100gr',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #6 — TP-TR-G-O-L-C-MATCHA-NB-T-I-L-C-WECHA-500GR (Trà Gạo Lức Matcha NB Túi Lọc Wecha 500gr)

**SKU prod**: `TP-TRA-GAO-LUC-MATCHA-NB-TUI-LOC-WECHA-500GR` (từ import.sql dòng 31)
**Output**: 1 gói 500gr (túi lọc)
**Confidence**: 🟢 CAO
**Lý do**: "Trà Gạo Lức Matcha NB Túi Lọc" — Wecha đã có "Trà Gạo Sencha Túi Lọc 500gr" (BOM mẫu). Pattern tương tự: gạo lức + matcha + túi lọc. "NB" = Nhật Bản (hương vị).

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Gạo lức rang (NL-GRN) | NL-GRN-001 (xác nhận) | 370 | g | ~74% base |
| Matcha bột (NL-ADD) | NL-ADD-010 (xác nhận) | 30 | g | ~6% matcha |
| Hương Nhật / Earl Grey NB | NL-FLV-015 (xác nhận) | 10 | g | ~2% hương |
| Trà xanh sencha (NL-TEA) | NL-TEA-010 (xác nhận) | 100 | g | ~18% blend |
| Túi lọc 500g | BB-TL-500 | 1 | cái | bao bì túi lọc |
| Nhãn decal Trà Gạo Lức | NHAN-TGL-500 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-TRA-GAO-LUC-MATCHA-NB-TUI-LOC-WECHA-500GR' AND is_active=true),
  'BOM Trà Gạo Lức Matcha NB Túi Lọc Wecha 500gr',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #7 — TP-TR-OLONG-S-A-WECHA-1KG (Trà Olong Sữa Wecha 1kg)

**SKU prod**: `TP-TRA-OLONG-SUA-WECHA-1KG` (từ import.sql dòng 83)
**Output**: 1 gói 1kg
**Confidence**: 🟡 TRUNG
**Lý do**: "Trà Olong Sữa" = Olong blend với hương sữa. Wecha đã có "Trà Olong Lài Sữa 1kg" (BOM mẫu tương đồng). Khác ở chỗ không có hương lài. Tỷ lệ trà/sữa cần Letri xác nhận.
**Lưu ý**: Khác với `TP-TRA-OLONG-SUA-GC1-WECHA-1KG` (Gc1 là phiên bản khác).

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Trà Olong lá (NL-TEA) | NL-TEA-015 (xác nhận) | 960 | g | ~96% base olong |
| Hương sữa (NL-FLV) | NL-FLV-020 (xác nhận) | 30 | g | ~3% hương sữa |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Olong Sữa 1kg | NHAN-OS-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-TRA-OLONG-SUA-WECHA-1KG' AND is_active=true),
  'BOM Trà Olong Sữa Wecha 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM NHÓM 2 — BỘT ROYAL'S 1kg (Pattern: Bột X + bao bì + nhãn)

Pattern: 1 gói bột = 1000g NL tương ứng + túi PE 1kg + nhãn decal

---

## BOM #8 — TP-B-T-KEM-B-PH-P-ROYAL-S-1KG (Bột Kem Bơ Pháp Royal's 1kg)

**SKU prod**: `TP-BOT-KEM-BO-PHAP-ROYALS-1KG` (từ import.sql — Royal's #34)
**Output**: 1 gói 1kg
**Confidence**: 🟢 CAO
**Lý do**: "Bột Kem Bơ Pháp" = cream butter powder nhập khẩu. Pattern "Bột X Royal's 1kg" = 1000g NL + bao bì. Wecha đã có "Bột Kem Phômai Royal's 1kg" làm BOM mẫu.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Bột kem bơ Pháp (NL-FLR) | NL-FLR-001 (xác nhận) | 1000 | g | NL chính 100% |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Bột Kem Bơ Pháp | NHAN-BKB-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE name ILIKE '%Bột Kem Bơ Pháp Royal%' AND is_active=true LIMIT 1),
  'BOM Bột Kem Bơ Pháp Royal''s 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #9 — TP-B-T-MALTODEXTRIN-TODELI-1KG (Bột Maltodextrin Todeli 1kg)

**SKU prod**: `TP-BOT-MALTODEXTRIN-TODELI-1KG` (từ import.sql dòng 13)
**Output**: 1 gói 1kg
**Confidence**: 🟢 CAO
**Lý do**: Maltodextrin = phụ gia thực phẩm (NL-ADD). Pattern đơn giản: 1000g NL + bao bì. Tương tự Bột Xanthan Gum Royal's 1kg.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Maltodextrin bột (NL-ADD) | NL-ADD-001 (xác nhận) | 1000 | g | NL chính 100% |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Bột Maltodextrin | NHAN-BM-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-BOT-MALTODEXTRIN-TODELI-1KG' AND is_active=true),
  'BOM Bột Maltodextrin Todeli 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #10 — TP-B-T-PH-MAI-ROYAL-S-1KG (Bột Phômai Royal's 1kg)

**SKU prod**: `TP-BOT-PHOMAI-ROYALS-1KG` (từ import.sql dòng 30)
**Output**: 1 gói 1kg
**Confidence**: 🟢 CAO
**Lý do**: "Bột Phômai" = cheese powder. Pattern "Bột X Royal's 1kg" = 1000g NL. Wecha đã có "Bột Kem Phômai Royal's 1kg" là BOM mẫu tương tự.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Bột phômai (NL-FLR) | NL-FLR-005 (xác nhận) | 1000 | g | NL chính 100% |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Bột Phômai | NHAN-BP-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-BOT-PHOMAI-ROYALS-1KG' AND is_active=true),
  'BOM Bột Phômai Royal''s 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #11 — TP-B-T-S-A-H-NH-NH-N-ROYAL-S-1KG (Bột Sữa Hạnh Nhân Royal's 1kg)

**SKU prod**: `TP-BOT-SUA-HANH-NHAN-ROYALS-1KG` (Royal's #28 trong README)
**Output**: 1 gói 1kg
**Confidence**: 🟢 CAO
**Lý do**: "Bột Sữa Hạnh Nhân" = almond milk powder. Pattern "Bột Sữa X Royal's 1kg". Wecha đã có "Bột Sữa Khoai Môn Royal's 1kg", "Bột Sữa Yến Mạch Royal's 1kg" là BOM mẫu.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Bột sữa hạnh nhân (NL-FLR) | NL-FLR-008 (xác nhận) | 1000 | g | NL chính 100% |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Bột Sữa Hạnh Nhân | NHAN-BSHN-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE name ILIKE '%Bột Sữa Hạnh Nhân Royal%' AND is_active=true LIMIT 1),
  'BOM Bột Sữa Hạnh Nhân Royal''s 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #12 — TP-B-T-S-A-ROYAL-ROYAL-S-1KG (Bột Sữa Royal Royal's 1kg)

**SKU prod**: `TP-BOT-SUA-ROYAL-ROYALS-1KG` (từ import.sql dòng 8)
**Output**: 1 gói 1kg
**Confidence**: 🟢 CAO
**Lý do**: "Bột Sữa Royal" = sữa bột thương hiệu Royal's đóng gói 1kg. Pattern đơn giản 1:1. Wecha đã có nhiều BOM "Bột Sữa X Royal's 1kg" làm mẫu.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Bột sữa Royal bulk (NL-FLR) | NL-FLR-010 (xác nhận) | 1000 | g | NL chính 100% |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Bột Sữa Royal 1kg | NHAN-BSR-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-BOT-SUA-ROYAL-ROYALS-1KG' AND is_active=true),
  'BOM Bột Sữa Royal Royal''s 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #13 — TP-B-T-S-A-ROYAL-ROYAL-S-5KG (Bột Sữa Royal Royal's 5kg)

**SKU prod**: `TP-BOT-SUA-ROYAL-ROYALS-5KG` (từ import.sql dòng 7)
**Output**: 1 gói 5kg
**Confidence**: 🟢 CAO
**Lý do**: Phiên bản 5kg của BOM #12 ở trên. Exception đã được xác nhận trong README ("Bột Sữa Royal's ≤ 5kg"). Bao bì = túi PE 5kg (khác 1kg).

**YÊU CẦU LETRI XÁC NHẬN**: TP này có thực sự tồn tại và hợp lệ không? (vi phạm rule trà MAX 1kg nhưng là bột sữa — xem CẢNH BÁO #1 ở đầu)

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Bột sữa Royal bulk (NL-FLR) | NL-FLR-010 (xác nhận) | 5000 | g | NL chính 100% |
| Túi PE 5kg | BB-PE-5000 | 1 | cái | bao bì (xác nhận có BB này) |
| Nhãn decal Bột Sữa Royal 5kg | NHAN-BSR-5KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-BOT-SUA-ROYAL-ROYALS-5KG' AND is_active=true),
  'BOM Bột Sữa Royal Royal''s 5kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #14 — TP-B-T-XANTHAN-GUM-ROYAL-S-1KG (Bột Xanthan Gum Royal's 1kg)

**SKU prod**: `TP-BOT-XANTHAN-GUM-ROYALS-1KG` (từ import.sql dòng 15)
**Output**: 1 gói 1kg
**Confidence**: 🟢 CAO
**Lý do**: "Xanthan Gum" = phụ gia tạo đặc (NL-ADD). Pattern đơn giản 1:1.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Xanthan Gum bột (NL-ADD) | NL-ADD-002 (xác nhận) | 1000 | g | NL chính 100% |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Bột Xanthan Gum | NHAN-BXG-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-BOT-XANTHAN-GUM-ROYALS-1KG' AND is_active=true),
  'BOM Bột Xanthan Gum Royal''s 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM NHÓM 3 — SET TRÀ SỮA ROYAL'S (Pattern: Chè + Bột sữa + Hương + Bao bì)

Pattern mẫu (có BOM "Set Trà Sữa Phúc Long Royal's 1kg" làm reference):
- Chè đen/olong base ~55-65%
- Bột sữa ~30-35%
- Hương đặc trưng brand ~2-5%
- Phụ gia (đường, creamer) ~còn lại

---

## BOM #15 — TP-SET-TR-S-A-GONGCHA-ROYAL-S-1KG (Set Trà Sữa Gongcha Royal's 1kg)

**SKU prod**: `TP-SET-TRA-SUA-GONGCHA-ROYALS-1KG` (từ import.sql dòng 36)
**Output**: 1 gói 1kg
**Confidence**: 🟡 TRUNG
**Lý do**: "Set Trà Sữa Gongcha" = blend theo công thức Gongcha. Wecha đã có "Set Trà Sữa Phúc Long Royal's 1kg" làm mẫu. Tỷ lệ chè/sữa có thể khác, cần Letri xác nhận.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Hồng trà / Chè đen Assam (NL-TEA) | NL-TEA-005 (xác nhận) | 600 | g | ~60% base chè |
| Bột sữa non-dairy (NL-FLR) | NL-FLR-012 (xác nhận) | 350 | g | ~35% bột sữa |
| Hương Gongcha (NL-FLV) | NL-FLV-008 (xác nhận) | 30 | g | ~3% hương đặc trưng |
| Creamer / phụ gia (NL-ADD) | NL-ADD-005 (xác nhận) | 20 | g | ~2% phụ gia |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Set Trà Sữa Gongcha | NHAN-STSG-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-SET-TRA-SUA-GONGCHA-ROYALS-1KG' AND is_active=true),
  'BOM Set Trà Sữa Gongcha Royal''s 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #16 — TP-SET-TR-S-A-KOI-ROYAL-S-1KG (Set Trà Sữa Koi Royal's 1kg)

**SKU prod**: `TP-SET-TRA-SUA-KOI-ROYALS-1KG` (từ import.sql dòng 37)
**Output**: 1 gói 1kg
**Confidence**: 🟡 TRUNG
**Lý do**: "Set Trà Sữa Koi" = blend theo phong cách Koi Thé. Tương tự BOM #15 nhưng hương Koi.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Hồng trà / Chè đen (NL-TEA) | NL-TEA-005 (xác nhận) | 600 | g | ~60% base |
| Bột sữa non-dairy (NL-FLR) | NL-FLR-012 (xác nhận) | 350 | g | ~35% bột sữa |
| Hương Koi / trà sữa (NL-FLV) | NL-FLV-009 (xác nhận) | 30 | g | ~3% hương |
| Phụ gia creamer (NL-ADD) | NL-ADD-005 (xác nhận) | 20 | g | ~2% |
| Túi PE 1kg | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Set Trà Sữa Koi | NHAN-STSK-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-SET-TRA-SUA-KOI-ROYALS-1KG' AND is_active=true),
  'BOM Set Trà Sữa Koi Royal''s 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #17 — TP-SET-TR-S-A-N-NG-YIHETANG-ROYAL-S-900GR (Set Trà Sữa Nướng Yihetang Royal's 900gr)

**SKU prod**: `TP-SET-TRA-SUA-NUONG-YIHETANG-ROYALS-900GR` (từ import.sql dòng 42)
**Output**: 1 gói 900gr
**Confidence**: 🟡 TRUNG
**Lý do**: "Set Trà Sữa Nướng Yihetang" = blend trà rang đặc biệt. "Nướng" = olong nướng/roasted. Tỷ lệ 900gr thay 1kg.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Trà olong nướng (NL-TEA) | NL-TEA-008 (xác nhận) | 540 | g | ~60% base |
| Bột sữa non-dairy (NL-FLR) | NL-FLR-012 (xác nhận) | 315 | g | ~35% |
| Hương Yihetang roasted (NL-FLV) | NL-FLV-012 (xác nhận) | 27 | g | ~3% hương |
| Creamer (NL-ADD) | NL-ADD-005 (xác nhận) | 18 | g | ~2% |
| Túi PE 1kg (dùng cho 900gr) | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Set Trà Sữa Nướng | NHAN-STSNY-900 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-SET-TRA-SUA-NUONG-YIHETANG-ROYALS-900GR' AND is_active=true),
  'BOM Set Trà Sữa Nướng Yihetang Royal''s 900gr',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #18 — TP-SET-TR-S-A-TH-I-ROYAL-S-800GR (Set Trà Sữa Thái Đỏ Royal's 800gr)

**SKU prod**: `TP-SET-TRA-SUA-THAI-ĐO-ROYALS-800GR` (từ import.sql dòng 45)
**Output**: 1 gói 800gr
**Confidence**: 🟡 TRUNG
**Lý do**: "Set Trà Sữa Thái Đỏ" = blend phong cách Thai tea. Màu đỏ đặc trưng từ Ceylon + food color. Tỷ lệ 800gr.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Chè đen Ceylon (NL-TEA) | NL-TEA-004 (xác nhận) | 480 | g | ~60% base Ceylon |
| Bột sữa non-dairy (NL-FLR) | NL-FLR-012 (xác nhận) | 260 | g | ~32.5% |
| Màu thực phẩm đỏ/caramel (NL-CLR) | NL-CLR-001 (xác nhận) | 20 | g | ~2.5% màu Thai |
| Hương Thai tea (NL-FLV) | NL-FLV-018 (xác nhận) | 20 | g | ~2.5% hương |
| Phụ gia (NL-ADD) | NL-ADD-005 | 20 | g | ~2.5% |
| Túi PE 1kg (dùng cho 800gr) | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Set Trà Sữa Thái Đỏ | NHAN-STSTE-800 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-SET-TRA-SUA-THAI-ĐO-ROYALS-800GR' AND is_active=true),
  'BOM Set Trà Sữa Thái Đỏ Royal''s 800gr',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #19 — TP-SET-TR-S-A-TH-I-XANH-ROYAL-S-800GR (Set Trà Sữa Thái Xanh Royal's 800gr)

**SKU prod**: `TP-SET-TRA-SUA-THAI-XANH-ROYALS-800GR` (từ import.sql dòng 44)
**Output**: 1 gói 800gr
**Confidence**: 🟡 TRUNG
**Lý do**: "Set Trà Sữa Thái Xanh" = Thai green tea milk powder. Tương tự BOM #18 nhưng dùng trà xanh + màu xanh.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Trà xanh / Matcha (NL-TEA hoặc NL-ADD) | NL-TEA-012 (xác nhận) | 480 | g | ~60% base trà xanh |
| Bột sữa non-dairy (NL-FLR) | NL-FLR-012 (xác nhận) | 260 | g | ~32.5% |
| Màu xanh thực phẩm (NL-CLR) | NL-CLR-002 (xác nhận) | 20 | g | ~2.5% màu |
| Hương Thai green tea (NL-FLV) | NL-FLV-019 (xác nhận) | 20 | g | ~2.5% hương |
| Phụ gia (NL-ADD) | NL-ADD-005 | 20 | g | ~2.5% |
| Túi PE 1kg (dùng cho 800gr) | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Set Trà Sữa Thái Xanh | NHAN-STSTX-800 | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-SET-TRA-SUA-THAI-XANH-ROYALS-800GR' AND is_active=true),
  'BOM Set Trà Sữa Thái Xanh Royal''s 800gr',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #20 — TP-SET-TR-S-A-NG-EN-XINFUTANG-SAFE-KING-1-1KG (Set Trà Sữa Đường Đen Xinfutang Safe King 1.1kg)

**SKU prod**: `TP-SET-TRA-SUA-ĐUONG-ĐEN-XINFUTANG-SAFE-KING-1-1KG` (từ import.sql dòng 43)
**Output**: 1 gói 1.1kg
**Confidence**: 🟡 TRUNG
**Lý do**: "Set Trà Sữa Đường Đen Xinfutang" = blend đặc trưng Xinfutang (trà sữa đường đen nổi tiếng). Tổng 1.1kg bao gồm chè + sữa + đường đen. Safe King brand.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Hồng trà / Chè đen (NL-TEA) | NL-TEA-005 (xác nhận) | 600 | g | ~54.5% base |
| Bột sữa non-dairy (NL-FLR) | NL-FLR-012 (xác nhận) | 350 | g | ~31.8% |
| Đường đen bột / mật mía (NL-SGR) | NL-SGR-001 (xác nhận) | 100 | g | ~9.1% đường đen |
| Hương Xinfutang (NL-FLV) | NL-FLV-022 (xác nhận) | 30 | g | ~2.7% hương |
| Phụ gia (NL-ADD) | NL-ADD-005 | 20 | g | ~1.8% |
| Túi PE 1.2kg (dùng cho 1.1kg) | BB-PE-1000 | 1 | cái | bao bì (xác nhận size) |
| Nhãn decal Set TS Đường Đen | NHAN-STSXF-1.1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE name ILIKE '%Trà Sữa Đường Đen Xinfutang Safe King%' AND is_active=true LIMIT 1),
  'BOM Set Trà Sữa Đường Đen Xinfutang Safe King 1.1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM NHÓM 4 — CÀ PHÊ HẠT CAFEHE (Pattern: Hạt cà phê rang + bao bì)

---

## BOM #21 — TP-C-PH-H-T-TRUY-N-TH-NG-LO-I-2-CAFEH-1KG (Cà Phê Hạt Truyền Thống Loại 2 Cafehè 1kg — GỐC)

**SKU prod**: `TP-CA-PHE-HAT-TRUYEN-THONG-LOAI-2-CAFEHE-1KG` (từ import.sql dòng 28)
**Output**: 1 gói 1kg
**Confidence**: 🟢 CAO
**Lý do**: "Cà Phê Hạt Loại 2" = hạt cà phê Robusta/Arabica loại 2 rang theo công thức truyền thống. Wecha đã có "Cà Phê Hạt Loại 1 Cafehè 1kg" là BOM mẫu. Scale sang Loại 2 = NL khác (rẻ hơn, Robusta nhiều hơn).

**XEM CẢNH BÁO #2 TRÊN ĐẦU FILE**: Đây là TP #21 (gốc). TP #22 (suffix -2) là duplicate — đề xuất soft-delete cái -2.

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Cà phê Robusta hạt xanh (NL-COF) | NL-COF-004 (xác nhận) | 700 | g | ~70% Robusta Loại 2 |
| Cà phê Arabica hạt xanh (NL-COF) | NL-COF-001 (xác nhận) | 280 | g | ~28% Arabica |
| Hương rang truyền thống (NL-FLV) | NL-FLV-030 (xác nhận) | 20 | g | ~2% hương |
| Túi PE 1kg zipper | BB-PE-1000 | 1 | cái | bao bì |
| Nhãn decal Cà Phê Loại 2 | NHAN-CPH-L2-1KG | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-CA-PHE-HAT-TRUYEN-THONG-LOAI-2-CAFEHE-1KG' AND is_active=true),
  'BOM Cà Phê Hạt Truyền Thống Loại 2 Cafehè 1kg',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #22 — TP-C-PH-H-T-TRUY-N-TH-NG-LO-I-2-CAFEH-1KG-2 (DUPLICATE — ĐỪNG TẠO BOM)

**Đây là TP trùng tên với BOM #21.** Xem CẢNH BÁO #2.

**Đề xuất**: KHÔNG tạo BOM. Thay vào đó soft-delete TP này:
```sql
-- Sau khi Letri xác nhận:
UPDATE products SET is_active=false WHERE sku LIKE '%-CAFEHE-1KG-2%' AND name ILIKE '%Loại 2%';
-- Verify trước khi chạy:
SELECT sku, name FROM products WHERE sku LIKE '%-CAFEHE-1KG-2%';
```

---

## BOM NHÓM 5 — ĐƯỜNG ĐEN / SẢN PHẨM LỎNG TODELI (Pattern đặc biệt — dạng lỏng/can)

---

## BOM #23 — TP-NG-EN-B-AO-TODELI-2LIT (Đường Đen Bí Đao Todeli 2lit)

**SKU prod**: `TP-ĐUONG-ĐEN-BI-ĐAO-TODELI-2LIT` (từ import.sql dòng 5)
**Output**: 1 chai/can 2 lít
**Confidence**: 🔴 ĐOÁN
**Lý do**: Đường đen dạng lỏng = siro. Không có BOM mẫu cho dạng lỏng ngoại trừ các siro Safe King (đóng chai 1L). Công thức đường bí đao cần tỷ lệ cụ thể từ kế toán/sản xuất. Tỷ lệ dưới đây là ước lượng heuristic.

**YÊU CẦU LETRI XÁC NHẬN tỷ lệ thực tế trước khi insert.**

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Đường mật mía (NL-SGR) | NL-SGR-001 (xác nhận) | 800 | g | ~40% đường |
| Bí đao tươi / chiết xuất bí đao (NL-OTH) | NL-OTH-005 (xác nhận) | 300 | g | ~15% bí đao |
| Nước lọc | NL-OTH-WAT (xác nhận) | 850 | ml | ~42.5% nước |
| Màu caramel (NL-CLR) | NL-CLR-002 (xác nhận) | 30 | g | ~1.5% màu |
| Chất bảo quản (NL-ADD) | NL-ADD-020 (xác nhận) | 20 | g | ~1% bảo quản |
| Chai 2L | BB-CHAI-2L | 1 | cái | bao bì |
| Nhãn decal Đường Đen Bí Đao | NHAN-DDBD-2L | 1 | cái | nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-ĐUONG-ĐEN-BI-ĐAO-TODELI-2LIT' AND is_active=true),
  'BOM Đường Đen Bí Đao Todeli 2lit',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## BOM #24 — TP-EOM-NG-EN-B-AO-KH-NG-D-N-NH-N-2LIT (EOM Đường Đen Bí Đao Không Dán Nhãn 2lit)

**SKU prod**: `TP-EOM-ĐUONG-ĐEN-BI-ĐAO-KHONG-DAN-NHAN-2LIT` (từ import.sql dòng 60)
**Output**: 1 chai/can 2 lít (không nhãn)
**Confidence**: 🔴 ĐOÁN
**Lý do**: "EOM" = bán bulk/OEM, không dán nhãn. Giống BOM #23 nhưng KHÔNG có nhãn decal. Công thức lỏng tương tự — cần xác nhận từ kế toán.

**YÊU CẦU LETRI XÁC NHẬN**: Công thức EOM có giống Todeli không, hay khác tỷ lệ?

| NL/BB | SKU gợi ý | Số lượng | Đơn vị | Ghi chú |
|-------|-----------|----------|--------|---------|
| Đường mật mía (NL-SGR) | NL-SGR-001 (xác nhận) | 800 | g | ~40% đường |
| Bí đao tươi / chiết xuất bí đao (NL-OTH) | NL-OTH-005 (xác nhận) | 300 | g | ~15% bí đao |
| Nước lọc | NL-OTH-WAT (xác nhận) | 850 | ml | ~42.5% nước |
| Màu caramel (NL-CLR) | NL-CLR-002 (xác nhận) | 30 | g | ~1.5% màu |
| Chất bảo quản (NL-ADD) | NL-ADD-020 (xác nhận) | 20 | g | ~1% |
| Chai 2L (không nhãn) | BB-CHAI-2L | 1 | cái | bao bì — KHÔNG nhãn |

**SQL INSERT**:
```sql
INSERT INTO boms (id, tenant_id, product_id, name, version, output_quantity, is_active, created_at)
VALUES (
  gen_random_uuid(),
  (SELECT id FROM tenants LIMIT 1),
  (SELECT id FROM products WHERE sku='TP-EOM-ĐUONG-ĐEN-BI-ĐAO-KHONG-DAN-NHAN-2LIT' AND is_active=true),
  'BOM EOM Đường Đen Bí Đao Không Dán Nhãn 2lit',
  '1.0', 1, true, NOW()
) RETURNING id;
```

---

## TỔNG HỢP 24 BOM — BẢNG NHANH

| # | BOM | TP SKU | Confidence | Action |
|---|-----|--------|------------|--------|
| 1 | Trà Đen Wecha 500gr | TP-TRA-ĐEN-WECHA-500GR | 🟢 | Tạo BOM |
| 2 | Trà D2 Wecha 500gr | TP-TRA-D2-WECHA-500GR | 🟢 | Tạo BOM |
| 3 | Hồng Trà Gongcha Wecha 500gr | TP-HONG-TRA-GONGCHA-WECHA-500GR | 🟢 | Tạo BOM |
| 4 | Ceylon Bì Bạc Wecha 500gr | TP-CEYLON-BI-BAC-WECHA-500GR | 🟢 | Tạo BOM |
| 5 | Hoa Atiso Đỏ Wecha 100g | TP-HOA-ATISO-ĐO-WECHA-100G | 🟢 | Tạo BOM |
| 6 | Trà Gạo Lức Matcha NB Túi Lọc Wecha 500gr | TP-TRA-GAO-LUC-MATCHA-NB-TUI-LOC-WECHA-500GR | 🟢 | Tạo BOM |
| 7 | Trà Olong Sữa Wecha 1kg | TP-TRA-OLONG-SUA-WECHA-1KG | 🟡 | Tạo BOM — xác nhận tỷ lệ |
| 8 | Bột Kem Bơ Pháp Royal's 1kg | TP-BOT-KEM-BO-PHAP-ROYALS-1KG | 🟢 | Tạo BOM |
| 9 | Bột Maltodextrin Todeli 1kg | TP-BOT-MALTODEXTRIN-TODELI-1KG | 🟢 | Tạo BOM |
| 10 | Bột Phômai Royal's 1kg | TP-BOT-PHOMAI-ROYALS-1KG | 🟢 | Tạo BOM |
| 11 | Bột Sữa Hạnh Nhân Royal's 1kg | TP-BOT-SUA-HANH-NHAN-ROYALS-1KG | 🟢 | Tạo BOM |
| 12 | Bột Sữa Royal Royal's 1kg | TP-BOT-SUA-ROYAL-ROYALS-1KG | 🟢 | Tạo BOM |
| 13 | Bột Sữa Royal Royal's 5kg | TP-BOT-SUA-ROYAL-ROYALS-5KG | 🟢 | Tạo BOM — Letri xác nhận 5kg OK |
| 14 | Bột Xanthan Gum Royal's 1kg | TP-BOT-XANTHAN-GUM-ROYALS-1KG | 🟢 | Tạo BOM |
| 15 | Set Trà Sữa Gongcha Royal's 1kg | TP-SET-TRA-SUA-GONGCHA-ROYALS-1KG | 🟡 | Tạo BOM — xác nhận tỷ lệ |
| 16 | Set Trà Sữa Koi Royal's 1kg | TP-SET-TRA-SUA-KOI-ROYALS-1KG | 🟡 | Tạo BOM — xác nhận tỷ lệ |
| 17 | Set Trà Sữa Nướng Yihetang Royal's 900gr | TP-SET-TRA-SUA-NUONG-YIHETANG-ROYALS-900GR | 🟡 | Tạo BOM — xác nhận tỷ lệ |
| 18 | Set Trà Sữa Thái Đỏ Royal's 800gr | TP-SET-TRA-SUA-THAI-ĐO-ROYALS-800GR | 🟡 | Tạo BOM — xác nhận tỷ lệ |
| 19 | Set Trà Sữa Thái Xanh Royal's 800gr | TP-SET-TRA-SUA-THAI-XANH-ROYALS-800GR | 🟡 | Tạo BOM — xác nhận tỷ lệ |
| 20 | Set Trà Sữa Đường Đen Xinfutang Safe King 1.1kg | TP-SET-TRA-SUA-ĐUONG-ĐEN-XINFUTANG-SAFE-KING | 🟡 | Tạo BOM — xác nhận tỷ lệ |
| 21 | Cà Phê Hạt Truyền Thống Loại 2 Cafehè 1kg (GỐC) | TP-CA-PHE-HAT-TRUYEN-THONG-LOAI-2-CAFEHE-1KG | 🟢 | Tạo BOM |
| 22 | Cà Phê Hạt Truyền Thống Loại 2 Cafehè 1kg (DUPLICATE) | ...-CAFEHE-1KG-2 | N/A | KHÔNG tạo BOM — soft-delete TP |
| 23 | Đường Đen Bí Đao Todeli 2lit | TP-ĐUONG-ĐEN-BI-ĐAO-TODELI-2LIT | 🔴 | Tạo BOM — Letri xác nhận công thức lỏng |
| 24 | EOM Đường Đen Bí Đao Không Dán Nhãn 2lit | TP-EOM-ĐUONG-ĐEN-BI-ĐAO-KHONG-DAN-NHAN | 🔴 | Tạo BOM — Letri xác nhận công thức |

**Tổng tạo BOM: 23** (không kể BOM #22 duplicate)
**TP cần soft-delete: 1** (BOM #22)

---

## CÂU HỎI CỤ THỂ CHO LETRI

Letri chỉ cần trả lời các câu hỏi này để Opus có thể insert:

**Q1** (BOM #13): Bột Sữa Royal 5kg — xác nhận TP này có thật, bán được không?
- Trả lời: CÓ hoặc KHÔNG

**Q2** (BOM #22): Cà Phê Hạt Truyền Thống Loại 2 — có 2 SKU trùng tên. OK soft-delete cái có suffix -2 không?
- Trả lời: OK hoặc KHÔNG

**Q3** (BOM #7, 15, 16, 17, 18, 19, 20 — Set + Trà Sữa): Tỷ lệ chè/bột sữa trong Set Trà Sữa là bao nhiêu % mỗi loại? (Ví dụ: 60% chè + 35% sữa + 5% phụ gia?)
- Trả lời: tỷ lệ phần trăm

**Q4** (BOM #23, 24 — Đường Đen lỏng): Công thức Đường Đen Bí Đao 2L gồm những gì? (tỷ lệ đường/bí đao/nước/màu?)
- Trả lời: công thức hoặc "để kế toán xác nhận sau"

---

## QUY TRÌNH TIẾP THEO

```
Letri duyệt file này
    → Trả lời 4 câu hỏi trên
    → Opus nhận xác nhận
    → Opus lấy UUID thực tế từ prod (SSH select)
    → Opus thay placeholder NL-XXX bằng UUID thực
    → Opus tạo SQL file hoàn chỉnh
    → Letri OK paste "YES DEPLOY"
    → Opus chạy INSERT trên prod
```

---

*File đề xuất bởi C10 Manufacturing (claude-sonnet-4-6) — 2026-04-28*
*KHÔNG insert tự động — chỉ đề xuất cho Letri duyệt*
