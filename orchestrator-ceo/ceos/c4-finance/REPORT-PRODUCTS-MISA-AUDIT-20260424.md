# REPORT: C4-PRODUCTS-MISA-AUDIT-001
**Date**: 2026-04-24
**Worker**: Haiku 4.5
**Task**: Audit 17 cột MISA AMIS trong DB schema + export report
**Status**: DONE
**Method**: Read-only (schema grep + service inspection)

---

## 1. Schema Files Audited

- `apps/api/src/database/schema/products.ts` — Main product table (31 fields)
- `apps/api/src/database/schema/categories.ts` — Product group/category lookup
- `apps/api/src/database/schema/cashbook.ts` — Accounting entries (no account reference yet)
- `apps/api/src/database/schema/stock-documents.ts` — Stock movements
- `apps/api/src/modules/products/products.service.ts` — Product service layer
- `apps/api/src/modules/products/products.dto.ts` — DTO mapping

**Finding**: KHÔNG có Chart of Accounts (COA) schema. Products table KHÔNG có FK link tới accounting accounts.

---

## 2. Bảng So Sánh 17 Cột MISA

| # | Cột MISA yêu cầu | Trong DB? | Field name | Trong export? | Ghi chú |
|---|---|---|---|---|---|
| 1 | STT (row number) | COMPUTED | — | ? | Tính khi export (row index) |
| 2 | Mã (sku/code) | ✅ CÓ | `products.sku` | ✅ | VARCHAR(50) |
| 3 | Tên (name) | ✅ CÓ | `products.name` | ✅ | VARCHAR(255), mandatory |
| 4 | Giảm thuế theo quy định | ❌ THIẾU | — | ❌ | Cần `tax_reduction_flag` BOOLEAN |
| 5 | Tính chất (Dịch vụ/Hàng hóa/Thành phẩm) | ✅ CÓ | `products.productType` | ✅ | VARCHAR(20): material/tool/machine/drink/course |
| 6 | Nhóm VTHH (product group/category) | ✅ CÓ | `products.categoryId` (FK) | ✅ | UUID → `categories.name` |
| 7 | Đơn vị tính chính | ✅ CÓ | `products.unit` | ✅ | VARCHAR(20), default='cai' |
| 8 | Diễn giải khi mua | ❌ THIẾU | — | ❌ | Cần `purchase_description` TEXT |
| 9 | Diễn giải khi bán | ❌ THIẾU | — | ❌ | Cần `sale_description` TEXT |
| 10 | TK Kho (vd 156) | ❌ THIẾU | — | ❌ | Cần `account_inventory_id` UUID FK accounts |
| 11 | TK Doanh thu (vd 5113) | ❌ THIẾU | — | ❌ | Cần `account_revenue_id` UUID FK accounts |
| 12 | TK chiết khấu | ❌ THIẾU | — | ❌ | Cần `account_discount_id` UUID FK accounts |
| 13 | TK giảm giá | ❌ THIẾU | — | ❌ | Cần `account_price_reduction_id` UUID FK accounts |
| 14 | TK Trả lại | ❌ THIẾU | — | ❌ | Cần `account_return_id` UUID FK accounts |
| 15 | TK chi phí/giá vốn (vd 632) | ❌ THIẾU | — | ❌ | Cần `account_cogs_id` UUID FK accounts |
| 16 | Đơn giá mua gần nhất | ⚠️ PARTIAL | `products.costPrice` | ⚠️ | costPrice là giá vốn tĩnh, không phải last PO price |
| 17 | Thuế suất GTGT | ✅ CÓ | `products.taxRate` | ✅ | DECIMAL(5,2), default=8 |

**Tổng kết**: ✅ 6 cột có | ⚠️ 1 cột partial | ❌ 9 cột thiếu | COMPUTED 1 cột

---

## 3. Field Thiếu — Cần Migration (KHÔNG apply)

### 3A. 6 cột TK kế toán — BLOCKED chờ COA Sprint 4

```sql
-- KHÔNG APPLY — cần accounts table tồn tại trước
ALTER TABLE products ADD COLUMN account_inventory_id      UUID REFERENCES accounts(id);
ALTER TABLE products ADD COLUMN account_revenue_id        UUID REFERENCES accounts(id);
ALTER TABLE products ADD COLUMN account_discount_id       UUID REFERENCES accounts(id);
ALTER TABLE products ADD COLUMN account_price_reduction_id UUID REFERENCES accounts(id);
ALTER TABLE products ADD COLUMN account_return_id         UUID REFERENCES accounts(id);
ALTER TABLE products ADD COLUMN account_cogs_id           UUID REFERENCES accounts(id);
```

**Blocker**: Chờ C4 Sprint 4 tạo Chart of Accounts (COA) + accounts table trước.

### 3B. 2 cột diễn giải — READY

```sql
-- KHÔNG APPLY — ready sau khi Letri approve
ALTER TABLE products ADD COLUMN purchase_description TEXT DEFAULT NULL;
ALTER TABLE products ADD COLUMN sale_description     TEXT DEFAULT NULL;
```

### 3C. Tax reduction flag — READY

```sql
ALTER TABLE products ADD COLUMN tax_reduction_flag BOOLEAN DEFAULT FALSE;
```

### 3D. Last purchase price — OPTIONAL

- **Option A (Quick)**: `last_purchase_price DECIMAL(15,4)` + `last_purchase_date DATE` (manual update trigger)
- **Option B (Proper)**: Computed từ purchase orders JOIN — không cần thêm cột

---

## 4. Field Đã Có (Confirmed)

| MISA Cột | DB Field | Loại | Trạng thái |
|---|---|---|---|
| Mã | `products.sku` | VARCHAR(50) | ✅ Có, chưa có UNIQUE constraint |
| Tên | `products.name` | VARCHAR(255) | ✅ Có |
| Tính chất | `products.productType` | VARCHAR(20) | ✅ Có — cần map enum sang MISA label |
| Nhóm VTHH | `products.categoryId` | UUID FK | ✅ Có — JOIN categories.name |
| Đơn vị tính | `products.unit` | VARCHAR(20) | ✅ Có |
| Thuế GTGT | `products.taxRate` | DECIMAL(5,2) | ✅ Có |

---

## 5. Mapping MISA Format — Hiện trạng + Thiếu

| Cột MISA | DB Field | Transform | Trạng thái |
|---|---|---|---|
| STT | (row index) | COMPUTED | OK |
| Mã | products.sku | Direct | ✅ |
| Tên | products.name | Direct | ✅ |
| Giảm thuế | — | — | ❌ THIẾU |
| Tính chất | products.productType | "course"→"Dịch vụ", "material"→"Hàng hóa" | ✅ cần mapper |
| Nhóm VTHH | categories.name (JOIN) | Direct | ✅ cần JOIN |
| Đơn vị tính | products.unit | Direct | ✅ |
| Diễn giải mua | — | — | ❌ THIẾU |
| Diễn giải bán | — | — | ❌ THIẾU |
| TK Kho | — | — | ❌ THIẾU (chờ COA) |
| TK Doanh thu | — | — | ❌ THIẾU (chờ COA) |
| TK chiết khấu | — | — | ❌ THIẾU (chờ COA) |
| TK giảm giá | — | — | ❌ THIẾU (chờ COA) |
| TK Trả lại | — | — | ❌ THIẾU (chờ COA) |
| TK chi phí | — | — | ❌ THIẾU (chờ COA) |
| Đơn giá mua | products.costPrice | DECIMAL display | ⚠️ PARTIAL |
| Thuế GTGT | products.taxRate | "8" → "8%" | ✅ |

---

## 6. Export Report Status

**Route**: ❌ KHÔNG TỒN TẠI

Không có `/products/export`, `exportProducts()`, hay MISA format handler trong codebase.

**API hiện có**:
- `GET /products` — JSON (fields từ products.service.ts)
- Không có endpoint MISA export

**Cần build**:
```
POST /api/reports/products/export
Body: { format: "misa" | "excel" | "csv", tenantId, filters... }
Response: Binary xlsx/csv, 17 cột MISA
```

---

## 7. Kết Luận

| | Số cột | Chi tiết |
|---|---|---|
| ✅ Đã có đủ | 6 | sku, name, productType, categoryId, unit, taxRate |
| ⚠️ Partial | 1 | costPrice (tĩnh, không phải last PO price) |
| COMPUTED | 1 | STT (row number) |
| ❌ Thiếu — BLOCKED chờ COA | 6 | 6 TK kế toán |
| ❌ Thiếu — Ready implement | 3 | purchase_description, sale_description, tax_reduction_flag |
| **MISA Compliance** | **~35%** | **6/17 cột** |

**Export**: ❌ Route chưa có, cần build mới.

---

## 8. Migration Roadmap (đề xuất — KHÔNG apply)

### Phase 1 — BLOCKED: Chart of Accounts (Sprint 4)
- Owner: C4 Finance
- Tạo `accounts` table + seed COA TT 200/133
- Sau đó: thêm 6 FK columns vào products

### Phase 2 — READY: Text + Flags (Sprint 4)
- Owner: C1 Backend
- 3 ALTER TABLE: purchase_description, sale_description, tax_reduction_flag
- ETA: 1 ngày sau approve

### Phase 3 — Export Endpoint (Sprint 4)
- Owner: C1 + C4
- New route `/api/reports/products/export`
- MISA AMIS Excel transformer (17 cột)
- ETA: 2-3 ngày sau Phase 1 done

---

## 9. Questions Cần CEO/Letri Duyệt

1. **COA timing**: Sprint 4 có tạo accounts table trước không? (unblock 6 TK columns)
2. **productType mapping**: "material/tool/machine/drink/course" → "Dịch vụ/Hàng hóa/Thành phẩm" — cần confirm mapping rule
3. **Last purchase price**: Lấy từ PO history (Option B) hay thêm column tĩnh (Option A)?
4. **Export format**: MISA AMIS Excel (.xlsx) hay CSV?
5. **Unique SKU**: Có cần add UNIQUE constraint cho products.sku không?

---

*Audit hoàn thành. Không có thay đổi code. Sẵn sàng để Opus review + route task tiếp theo.*
