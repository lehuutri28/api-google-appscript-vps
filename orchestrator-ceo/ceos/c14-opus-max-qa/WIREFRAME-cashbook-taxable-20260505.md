# WIREFRAME — Cashbook `is_taxable` Extension

> **Author**: C14 Opus MAX QA
> **Date**: 2026-05-04
> **Audience**: Sonnet implementer + CEO C4 Finance review
> **Memory ref**: `project_thu_phai_phan_loai_chiu_thue.md` (⭐⭐⭐)
> **Working dir**: `/Users/letri/projects/erp-project/claude/pos-system/`
> **Schema file đã verify**: `apps/api/src/database/schema/cashbook.ts` (table `cashbook_entries`)
> **Migration kế tiếp**: `0120_cashbook_taxable.sql` (latest hiện tại = `0119_return_orders.sql`)

---

## 0. Mục tiêu

Thêm cờ phân loại thuế cho mọi phiếu thu/chi sổ quỹ. Báo cáo doanh thu chịu thuế CHỈ cộng phiếu `is_taxable=TRUE`. Tránh nộp thuế sai → phạt 1.5–3x thuế thiếu (TT200, NĐ 123/2020).

**Quy tắc nghiệp vụ kế toán Nhi đã xác nhận**:
| Loại tiền vào | is_taxable | tax_category | tax_rate |
|---|---|---|---|
| Doanh thu bán hàng (POS, đơn B2B có HĐ) | TRUE | `normal_revenue` | 10 (VAT) |
| Lãi ngân hàng | TRUE | `bank_interest_5pct` | 5 (TNCN) |
| Cho thuê tài sản (mặt bằng, thiết bị) | TRUE | `asset_rental_10pct` | 10 |
| Vốn góp cổ đông | FALSE | `capital_contribution` | 0 |
| NCC hoàn tiền (trả lại hàng/chiết khấu sau) | FALSE | `supplier_refund` | 0 |
| Nhà nước hoàn thuế | FALSE | `tax_refund` | 0 |
| Bảo hiểm bồi thường | FALSE | `insurance_compensation` | 0 |
| Thu khác không chịu thuế | FALSE | `other_non_taxable` | 0 |
| Phiếu CHI (type=expense) | NULL | NULL | NULL |

> **GHI CHÚ**: Phiếu `type='expense'` KHÔNG phân loại thuế ở cờ này (đã có `vatRate` cho VAT đầu vào). Cờ `is_taxable` chỉ áp cho `type='income'`.

---

## 1. Migration spec — `0120_cashbook_taxable.sql`

```sql
-- 0120_cashbook_taxable.sql
-- Phân loại thuế cho phiếu thu sổ quỹ — memory rule project_thu_phai_phan_loai_chiu_thue.md

ALTER TABLE cashbook_entries
  ADD COLUMN IF NOT EXISTS is_taxable BOOLEAN DEFAULT NULL;
COMMENT ON COLUMN cashbook_entries.is_taxable IS
  'NULL=chưa phân loại (legacy/expense), TRUE=cộng vào DT thuế, FALSE=không cộng';

ALTER TABLE cashbook_entries
  ADD COLUMN IF NOT EXISTS tax_category VARCHAR(50);
COMMENT ON COLUMN cashbook_entries.tax_category IS
  'Enum: normal_revenue|bank_interest_5pct|asset_rental_10pct|capital_contribution|supplier_refund|tax_refund|insurance_compensation|other_non_taxable';

ALTER TABLE cashbook_entries
  ADD COLUMN IF NOT EXISTS tax_rate DECIMAL(5,2) DEFAULT NULL;

-- Constraint enum
ALTER TABLE cashbook_entries
  ADD CONSTRAINT cashbook_tax_category_check
  CHECK (tax_category IS NULL OR tax_category IN (
    'normal_revenue','bank_interest_5pct','asset_rental_10pct',
    'capital_contribution','supplier_refund','tax_refund',
    'insurance_compensation','other_non_taxable'
  ));

-- Consistency: is_taxable=TRUE  → tax_category phải thuộc nhóm chịu thuế
ALTER TABLE cashbook_entries
  ADD CONSTRAINT cashbook_taxable_consistency
  CHECK (
    is_taxable IS NULL
    OR (is_taxable = TRUE  AND tax_category IN ('normal_revenue','bank_interest_5pct','asset_rental_10pct'))
    OR (is_taxable = FALSE AND tax_category IN ('capital_contribution','supplier_refund','tax_refund','insurance_compensation','other_non_taxable'))
  );

CREATE INDEX IF NOT EXISTS idx_cashbook_taxable
  ON cashbook_entries(tenant_id, is_taxable, tax_category)
  WHERE is_taxable IS NOT NULL;
```

**Down migration `0120_cashbook_taxable_down.sql`**:
```sql
DROP INDEX IF EXISTS idx_cashbook_taxable;
ALTER TABLE cashbook_entries DROP CONSTRAINT IF EXISTS cashbook_taxable_consistency;
ALTER TABLE cashbook_entries DROP CONSTRAINT IF EXISTS cashbook_tax_category_check;
ALTER TABLE cashbook_entries DROP COLUMN IF EXISTS tax_rate;
ALTER TABLE cashbook_entries DROP COLUMN IF EXISTS tax_category;
ALTER TABLE cashbook_entries DROP COLUMN IF EXISTS is_taxable;
```

---

## 2. Schema Drizzle update

File: `apps/api/src/database/schema/cashbook.ts` — thêm sau dòng `vendorTaxCode`:

```ts
  // ── Phân loại thuế (migration 0120) ──
  isTaxable: boolean('is_taxable'),
  taxCategory: varchar('tax_category', { length: 50 }),
  taxRate: decimal('tax_rate', { precision: 5, scale: 2 }),
```

---

## 3. BE update spec

### 3.1 DTO + enum (file mới `cashbook.dto.ts`)
```ts
export const TAX_CATEGORY = {
  NORMAL_REVENUE: 'normal_revenue',
  BANK_INTEREST: 'bank_interest_5pct',
  ASSET_RENTAL: 'asset_rental_10pct',
  CAPITAL: 'capital_contribution',
  SUPPLIER_REFUND: 'supplier_refund',
  TAX_REFUND: 'tax_refund',
  INSURANCE: 'insurance_compensation',
  OTHER: 'other_non_taxable',
} as const;

export const TAXABLE_CATEGORIES = ['normal_revenue','bank_interest_5pct','asset_rental_10pct'];
export const TAX_RATE_MAP = {
  normal_revenue: 10, bank_interest_5pct: 5, asset_rental_10pct: 10,
  capital_contribution: 0, supplier_refund: 0, tax_refund: 0,
  insurance_compensation: 0, other_non_taxable: 0,
};
```

### 3.2 Service `create()` — auto fill
```ts
// Nếu type=income → BẮT BUỘC có taxCategory; auto derive isTaxable + taxRate
if (data.type === 'income') {
  if (!data.taxCategory) throw new BadRequestException('taxCategory bắt buộc cho phiếu thu');
  data.isTaxable = TAXABLE_CATEGORIES.includes(data.taxCategory);
  data.taxRate = TAX_RATE_MAP[data.taxCategory];
}
```

### 3.3 Service `findAll()` — thêm filter
- Thêm param `taxable?: 'true'|'false'|'null'` và `taxCategory?: string`
- SELECT phải trả thêm: `isTaxable, taxCategory, taxRate`

### 3.4 Endpoint MỚI `GET /cashbook/tax-summary`
Response shape:
```ts
{
  period: { from: string; to: string },
  taxable: {
    total: number,
    byCategory: { normal_revenue: number, bank_interest_5pct: number, asset_rental_10pct: number }
  },
  nonTaxable: {
    total: number,
    byCategory: { capital_contribution: number, supplier_refund: number, ... }
  },
  unclassified: { total: number, count: number }, // phiếu legacy is_taxable=NULL
  byBranch: Array<{ branchId, branchName, taxableTotal, nonTaxableTotal, taxablePct }>
}
```

### 3.5 Auto-tag khi POS tạo phiếu
File `orders.service.ts` (sau khi insert order completed) — khi gọi `cashbookService.create`, set:
```ts
{ type: 'income', taxCategory: 'normal_revenue', referenceType: 'order', referenceId: order.id }
```

---

## 4. UI Wireframe

### 4.1 Form thêm phiếu thu (modal `/admin/cashbook/page.tsx`)

```
┌──────────────────────────────────────────────────┐
│  Thêm phiếu sổ quỹ                          [×] │
├──────────────────────────────────────────────────┤
│  Loại:    ◉ Thu     ○ Chi                       │
│                                                   │
│  Số tiền:    [_________________] đ               │
│  Diễn giải:  [_________________________________] │
│  Chi nhánh:  [▼ Chọn chi nhánh                ]  │
│                                                   │
│  ─── Phân loại thuế (BẮT BUỘC khi Thu) ───       │
│                                                   │
│  ⚖️ Có chịu thuế (cộng vào DTBH)                │
│     ◉ Doanh thu bán hàng thường  (VAT 10%)      │
│     ○ Lãi ngân hàng              (TNCN 5%)      │
│     ○ Cho thuê tài sản           (10%)          │
│                                                   │
│  🚫 KHÔNG chịu thuế (không cộng DTBH)           │
│     ○ Vốn góp cổ đông                            │
│     ○ NCC hoàn tiền                              │
│     ○ Nhà nước hoàn thuế                         │
│     ○ Bảo hiểm bồi thường                        │
│     ○ Thu khác không chịu thuế                  │
│                                                   │
│  💡 Tax rate auto: 10%                           │
│  ⚠️ Cảnh báo: Nếu chọn sai → báo cáo thuế sai   │
│                                                   │
│            [Huỷ]   [Lưu phiếu thu]               │
└──────────────────────────────────────────────────┘
```

**Validation FE**:
- type=income mà chưa chọn category → disable nút Lưu, highlight đỏ
- Hiển thị `taxRate` auto bên dưới sau khi chọn category
- Tooltip mỗi option giải thích nghiệp vụ (vd "Vốn góp = tiền cổ đông bơm vào, KHÔNG phải doanh thu")

### 4.2 Bảng list `/admin/cashbook/`

Cột mới sau cột "Số tiền":
```
| ... | Loại | Số tiền    | Thuế        | Phân loại               | Diễn giải | ... |
|     | Thu  | 5.000.000  | ⚖️ Chịu     | DT bán hàng (10%)       | ...       |     |
|     | Thu  | 100.000    | 🚫 Không    | Hoàn NCC                | ...       |     |
|     | Thu  | 1.200.000  | ⚠️ Chưa     | (chưa phân loại)        | ...       |     |
|     | Chi  | 800.000    | —          | —                       | ...       |     |
```

Filter bar trên cùng (thêm bên cạnh filter chi nhánh + ngày):
```
[ Loại thuế ▼ ]  Tất cả | Chịu thuế | Không chịu thuế | Chưa phân loại
[ Category ▼ ]   Tất cả | DT bán hàng | Lãi NH | Cho thuê | Vốn góp | ...
```

**Banner cảnh báo** (top page) khi có phiếu `is_taxable IS NULL` ở type=income:
```
⚠️ Có 23 phiếu thu chưa phân loại thuế. Báo cáo thuế có thể SAI.
   [→ Phân loại ngay]
```

### 4.3 Modal bulk-classify

Khi click "Phân loại ngay":
```
┌──────────────────────────────────────────────────┐
│  Phân loại 23 phiếu thu chưa có cờ thuế    [×] │
├──────────────────────────────────────────────────┤
│  Gợi ý theo từ khoá diễn giải:                  │
│                                                   │
│  ☑ 12 phiếu chứa "bán" / "POS" / "đơn"          │
│      → Đề xuất: DT bán hàng thường (10%)        │
│                                                   │
│  ☑ 3 phiếu chứa "hoàn NCC" / "trả lại"          │
│      → Đề xuất: Hoàn NCC (không thuế)           │
│                                                   │
│  ☑ 2 phiếu chứa "lãi" / "ngân hàng"             │
│      → Đề xuất: Lãi ngân hàng (TNCN 5%)         │
│                                                   │
│  ☐ 6 phiếu KHÔNG match pattern                  │
│      → Cần phân loại thủ công                   │
│                                                   │
│  [Áp dụng đề xuất]  [Mở danh sách thủ công]    │
└──────────────────────────────────────────────────┘
```

### 4.4 Trang mới `/admin/cashbook/tax-summary/page.tsx`

```
┌──────────────────────────────────────────────────────────┐
│  Báo cáo phân loại thuế sổ quỹ                          │
│  Kỳ: [01/05/2026] → [31/05/2026]   CN: [Tất cả ▼]      │
├──────────────────────────────────────────────────────────┤
│  ┌──────────────┬──────────────┬──────────────┐         │
│  │ Chịu thuế    │ Không thuế   │ Chưa phân loại│        │
│  │ 245.000.000  │ 30.000.000   │ ⚠️ 5.200.000  │        │
│  │ (88%)        │ (11%)        │ (1%)          │        │
│  └──────────────┴──────────────┴──────────────┘         │
│                                                           │
│  Chi tiết chịu thuế:                                     │
│  ▪ DT bán hàng thường (10%):    230.000.000             │
│  ▪ Lãi NH (5% TNCN):              5.000.000             │
│  ▪ Cho thuê TS (10%):            10.000.000             │
│                                                           │
│  Chi tiết không chịu thuế:                               │
│  ▪ Vốn góp:                      20.000.000             │
│  ▪ Hoàn NCC:                      8.000.000             │
│  ▪ Hoàn thuế:                     2.000.000             │
│                                                           │
│  So sánh % chịu thuế per chi nhánh:                      │
│  ┌─────────┬────────────┬────────────┬────────┐         │
│  │ CN      │ Chịu thuế  │ Không thuế │ % CT   │         │
│  ├─────────┼────────────┼────────────┼────────┤         │
│  │ HCM     │ 120tr      │ 5tr        │ 96%    │         │
│  │ HN      │ 80tr       │ 15tr       │ 84%    │         │
│  │ NMVAT   │ 45tr       │ 10tr       │ 82%    │         │
│  └─────────┴────────────┴────────────┴────────┘         │
│                                                           │
│  [📥 Export Excel cho kế toán]  [📤 Đẩy vào MISA AMIS] │
└──────────────────────────────────────────────────────────┘
```

---

## 5. Migration data cũ — Script `scripts/backfill-cashbook-taxable.sql`

> **CHẠY THỦ CÔNG sau khi Letri/Nhi rà soát. KHÔNG đưa vào auto-migration.**

```sql
BEGIN;

-- Bước 1: phiếu chi → giữ NULL (không cần phân loại)
-- Không cần UPDATE gì, mặc định NULL.

-- Bước 2: pattern doanh thu rõ ràng
UPDATE cashbook_entries
SET is_taxable = TRUE,
    tax_category = 'normal_revenue',
    tax_rate = 10
WHERE type = 'income'
  AND is_taxable IS NULL
  AND (
    reference_type = 'order'
    OR description ILIKE '%bán hàng%'
    OR description ILIKE '%POS%'
    OR description ILIKE '%hoá đơn bán%'
  );

-- Bước 3: hoàn NCC
UPDATE cashbook_entries
SET is_taxable = FALSE, tax_category = 'supplier_refund', tax_rate = 0
WHERE type = 'income' AND is_taxable IS NULL
  AND (description ILIKE '%hoàn ncc%' OR description ILIKE '%trả lại ncc%' OR description ILIKE '%nhà cung cấp hoàn%');

-- Bước 4: lãi ngân hàng
UPDATE cashbook_entries
SET is_taxable = TRUE, tax_category = 'bank_interest_5pct', tax_rate = 5
WHERE type = 'income' AND is_taxable IS NULL
  AND (description ILIKE '%lãi ngân hàng%' OR description ILIKE '%lãi tk%' OR description ILIKE '%interest%');

-- Bước 5: vốn góp
UPDATE cashbook_entries
SET is_taxable = FALSE, tax_category = 'capital_contribution', tax_rate = 0
WHERE type = 'income' AND is_taxable IS NULL
  AND (description ILIKE '%vốn góp%' OR description ILIKE '%cổ đông góp%');

-- DỪNG TRƯỚC COMMIT — phải SELECT count(*) còn NULL để Nhi rà soát manual
SELECT count(*) AS still_null FROM cashbook_entries
  WHERE type='income' AND is_taxable IS NULL;

-- COMMIT chỉ khi Nhi xác nhận
-- COMMIT;
ROLLBACK;  -- default
```

---

## 6. Integration với module khác

| Module | Thay đổi |
|---|---|
| `pnl-vietnam` (em đã code Wave 1) | Revenue tính từ orders OK, **NHƯNG** "Thu nhập khác" PHẢI filter `is_taxable=TRUE` |
| `misa-amis-export` | Validator MỚI: cảnh báo nếu kỳ export có phiếu `is_taxable IS NULL` |
| `tax-report` (Phase 2) | Input = SUM(amount) WHERE is_taxable=TRUE GROUP BY tax_category |
| `orders.service.ts` POS | Auto pass `taxCategory='normal_revenue'` khi tạo cashbook entry từ order |
| `bank-reconcile` (nếu có) | Khi import sao kê NH → auto set `tax_category='bank_interest_5pct'` cho dòng có keyword "lãi" |

---

## 7. Test plan (cho C8 QA)

1. Tạo phiếu thu type=income KHÔNG có taxCategory → API trả 400
2. Tạo phiếu thu category=normal_revenue → DB lưu `is_taxable=TRUE, tax_rate=10`
3. Tạo phiếu thu category=capital_contribution → DB lưu `is_taxable=FALSE, tax_rate=0`
4. Tạo phiếu thu với constraint vi phạm (manual SQL is_taxable=TRUE + category=capital) → DB từ chối
5. Tạo order POS hoàn tất → cashbook entry tự động có `tax_category='normal_revenue'`
6. GET /cashbook/tax-summary → trả đúng tổng theo category
7. UI: filter "Chưa phân loại" → chỉ hiện phiếu is_taxable IS NULL
8. UI: banner cảnh báo hiện khi có >0 phiếu chưa phân loại
9. Export tax-summary Excel → 8 sheet theo 8 category
10. P&L Wave 1: revenue chỉ cộng phiếu is_taxable=TRUE

---

## 8. Effort estimate

| Phần | Effort | Worker |
|---|---|---|
| Migration 0120 + down | 0.5h | Sonnet |
| Schema drizzle update | 0.25h | Sonnet |
| DTO + enum | 0.5h | Sonnet |
| Service create/update + validate | 1.5h | Sonnet |
| Endpoint tax-summary | 1.5h | Sonnet |
| FE form modal (radio group) | 1.5h | Sonnet |
| FE list (cột + filter + banner) | 1.5h | Sonnet |
| FE bulk-classify modal | 1.5h | Sonnet |
| FE tax-summary page | 2h | Sonnet |
| Hook orders.service auto-tag | 0.5h | Sonnet |
| Backfill script + test data | 0.5h | Sonnet |
| QA test 10 case | 1h | C8 QA |
| **TỔNG** | **~12h** | Sonnet (kéo dài 1.5 ngày) |

> Em ước ban đầu 8h là under, vì có bulk-classify + tax-summary page + auto-tag POS chưa tính.

---

## 9. Risk & mitigation

| Risk | Mitigation |
|---|---|
| Backfill script tag sai DT thường thành vốn góp → leak DT thuế | Pattern ILIKE rất hẹp + ROLLBACK default + Nhi review trước COMMIT |
| Constraint check fail khi có data legacy | Constraint allow NULL, chỉ check khi is_taxable IS NOT NULL |
| Form bắt buộc category → user POS phàn nàn | Auto-tag từ `orders.service` → user POS KHÔNG thấy form |
| Migration chạy trên prod chiếm lock dài | Dùng `IF NOT EXISTS` + index `WHERE is_taxable IS NOT NULL` (partial) → nhanh |
| MISA validator báo lỗi loạt phiếu cũ | Backfill TRƯỚC khi bật validator |

---

## 10. Cần CEO/Letri duyệt

1. **8 enum tax_category** đủ chưa? Có cần thêm "DT đào tạo LMS" riêng không (Passion Link có doanh thu khoá học)?
2. **Backfill script** — Letri + Nhi review trước khi run prod?
3. **Form bắt buộc category** cho mọi phiếu thu manual — OK chưa? (POS auto-tag nên user thường không gặp form)
4. **Tax-rate hardcode** trong `TAX_RATE_MAP` — có cần config theo tenant (vd doanh nghiệp khác mức VAT)? **Đề xuất**: hardcode v1, config v2.

---

## 11. Task decomposition cho Sonnet

```
- [ ] Sonnet: Migration 0120 + down (file SQL)
- [ ] Sonnet: Update schema drizzle cashbook.ts
- [ ] Sonnet: cashbook.dto.ts (enum + map)
- [ ] Sonnet: cashbook.service.ts update create/update/findAll + getTaxSummary()
- [ ] Sonnet: cashbook.controller.ts thêm GET /tax-summary + query params
- [ ] Sonnet: orders.service.ts auto-tag cashbook khi insert order
- [ ] Sonnet: FE /admin/cashbook/page.tsx — modal form + cột Thuế + filter + banner
- [ ] Sonnet: FE component BulkClassifyModal.tsx
- [ ] Sonnet: FE /admin/cashbook/tax-summary/page.tsx mới
- [ ] Sonnet: Backfill SQL script /scripts/backfill-cashbook-taxable.sql
- [ ] C8 QA: 10 test case
- [ ] C4 Finance: review enum + backfill với Nhi
```

**KHÔNG cần Opus tiếp** — design đầy đủ, Sonnet đủ context implement.
