# Audit B — Schema drift 20 bảng (Drizzle TS vs Prod)

> Spawn 4/5/2026 sau deploy 0103+0104. Owner: Opus CEO ERP.
> Reviewer: Opus MAX QA. Letri dump prod schema tay (1091 dòng).
> Nguồn: `/tmp/prod-schema-20-tables.txt` + `apps/api/src/database/schema/*.ts`.

## Tổng kết

- Bảng check: 20/20
- Bảng tồn tại trên prod: 19/20 (`payments` KHÔNG có trên prod)
- Drift CRITICAL: **5**
- Drift HIGH: **6**
- Drift MEDIUM (RLS defer): **18** (chỉ `customer_branches` đã bật RLS)
- Match hoàn toàn (acceptable): **2** (`tenants`, `roles`)

---

## CRITICAL — fix trước pilot HCM 6/5

| # | Bảng | Loại | Drizzle | Prod | Recommend |
|---|------|------|---------|------|-----------|
| 1 | `payments` | D1 | `payments.ts` định nghĩa 2 bảng `payment_gateways` + `payment_transactions` (tên file gây hiểu lầm) | KHÔNG có bảng tên `payments`. **Có** `payment_transactions` (referenced by `orders`) — chưa verify cột | (a) Verify `payment_transactions` thực sự tồn tại bằng `\d payment_transactions` rồi diff cột riêng. (b) Nếu code grep `from(payments)` mà không có entity → migration tạo HOẶC remove file. **Khả năng cao tên file `payments.ts` đặt sai**, không phải bảng thiếu |
| 2 | `customers` | D1 | thiếu `province_code`, `province_name` | có (migration nội bộ) | Bổ sung 2 cột vào `customers.ts` để code đọc/ghi đúng (báo cáo phân vùng tỉnh) |
| 3 | `products` | D1 | thiếu **4 cột**: `internal_code`, `is_pos_drink`, `product_subtype`, `brand_name` | có đủ + có UNIQUE index `idx_products_internal_code` | Bổ sung 4 cột vào `products.ts`. Quan trọng: `internal_code` có UNIQUE partial index — code TS nếu insert rỗng rồi UPDATE có thể trigger duplicate. `is_pos_drink` dùng cho POS drink mode, đã có data trên prod |
| 4 | `branches` | D1 | thiếu `branch_type` (notNull, default 'STORE') + có CHECK constraint | có đủ | Bổ sung `branch_type: varchar(30).notNull().default('STORE')` vào `branches.ts`. Thiếu cột notNull → INSERT từ Drizzle sẽ fail nếu prod CHECK reject |
| 5 | `inventory_stock` | D3 | chỉ có UNIQUE `(branch_id, product_id)` | trên prod cũng vậy + thêm `idx_inventory_stock_db` btree (database_id) | Match — KHÔNG drift |

→ **Số lượng CRITICAL thực tế giảm xuống 4** (item #5 OK).

---

## HIGH — fix Wave A.1 (sau pilot, trước Wave 3)

| # | Bảng | Loại | Drizzle | Prod | Recommend |
|---|------|------|---------|------|-----------|
| 1 | `orders` | D1 | thiếu `fiscal_year` (notNull default 2026) | có | Bổ sung. Code Drizzle insert order hiện không set fiscal_year — DB tự fill default OK, nhưng `select` không trả về cột này nếu dùng `.select()` filtered |
| 2 | `cashbook_entries` | D1 | thiếu `fiscal_year` (notNull default 2026) | có | Bổ sung tương tự |
| 3 | `suppliers` | D1 | có đủ field nhưng **thứ tự field Drizzle khác** + Drizzle thiếu `zone` (varchar 20 default 'both') | prod có `zone` | Bổ sung `zone` vào `suppliers.ts`. Cũng kiểm tra index `idx_suppliers_factory_secret`, `idx_suppliers_scope` — chưa định nghĩa trong Drizzle (D3) |
| 4 | `users` | D2 | `default_branch_id`, `default_database_id` không khai FK | prod cũng không có FK (table có ref tự khai trong code) | LOW — nên thêm `.references()` explicit để giữ data integrity |
| 5 | `branches` | D3 | Drizzle KHÔNG khai báo các index `idx_branches_branch_type`, `idx_branches_code`, `idx_branches_company_id`, `uq_branches_tenant_code`, `idx_branches_is_factory` | prod có | Bổ sung index trong Drizzle để `drizzle generate` không drop khi migrate |
| 6 | `course_deposits` | D1 | Drizzle `expiresAt` KHÔNG có default | prod có default `now() + '7 days'` | Bổ sung `.default(sql\`now() + '7 days'::interval\`)` vào Drizzle |

---

## MEDIUM — defer Wave 3 (RLS + index missing)

### D5 RLS chưa bật (18/19 bảng)

Chỉ `customer_branches` đã có policy `customer_branches_tenant_isolation`. 18 bảng còn lại CHƯA bật RLS. Theo rule 02 (multi-tenant isolation), Wave 3 backlog cần bật RLS toàn bộ:

`customers, customer_timeline, enrollments, lms_class_students, lms_tuition, courses, course_schedules, branches, suppliers, products, orders, inventory_stock, cashbook_entries, roles, users, course_deposits, refund_requests, tenants`

### D3 Index `(tenant_id, ...)` thiếu (chỉ flagged, không block pilot)

Các bảng prod đã có index `(tenant_id, ...)` nhưng Drizzle TS chưa khai báo (chạy `drizzle generate` sẽ DROP):

- `customers`: `idx_customers_tenant_province`, `uq_customers_code_per_tenant`, `idx_customers_code`
- `customer_branches`: 7 indexes ACL/secret/primary
- `customer_timeline`: 6 indexes (gin ai_tags, status_open partial, branch+date desc...)
- `course_deposits`: 4 indexes (tenant_status, customer+date, course, pending_expires partial)
- `refund_requests`: 4 indexes (tenant_status, customer+date, deposit, uniq active per deposit)
- `cashbook_entries`: `uq_cashbook_voucher_number`, `idx_cashbook_fiscal`, `idx_cashbook_partner_code`, `idx_cashbook_voucher_date`
- `orders`: `idx_orders_fiscal`, `idx_orders_db_branch`, `idx_orders_accounting_date`
- `branches`: 5 indexes (xem HIGH#5)
- `suppliers`: 3 indexes scope/factory_secret
- `inventory_stock`: `idx_inventory_stock_db`
- `products`: `idx_products_internal_code` UNIQUE partial

### D4 FK `ON DELETE` không khớp (đã verify match)

- `course_deposits` ↔ enrollments/customers/courses: prod = SET NULL/RESTRICT, Drizzle khớp ✅
- `customer_branches` ↔ customers/branches/users: cascade/set null, khớp ✅
- `customer_timeline` ↔ customers/users/branches/tenants: cascade/set null, khớp ✅
- `refund_requests` ↔ deposit/customer/users: restrict/set null, khớp ✅

KHÔNG có drift D4 trong 4 bảng mới (0101-0104).

---

## Bảng MATCH ✅ (no critical drift)

- `tenants` — match 100%
- `roles` — match 100% (Drizzle thêm `isFactoryOnly` đã có trên prod, OK)
- `enrollments` — match cột; chỉ cần thêm Drizzle FK `references` cho `tenant_id` đã có
- `lms_class_students` — match cột
- `lms_tuition` — match cột
- `customer_branches` — match cột + đã có RLS policy ✅
- `customer_timeline` — match cột
- `course_schedules` — match cột
- `courses` — match cột
- `course_deposits` — match cột (chỉ thiếu default `expires_at` trong Drizzle — HIGH#6)
- `refund_requests` — match cột

---

## Recommend fix Opus CEO ERP

### Wave A.0 — TRƯỚC pilot HCM 6/5 (CRITICAL only)

1. **`payments.ts` audit** — grep `from(payments)` `import.*payments` trong codebase API. Nếu KHÔNG dùng → đổi tên file thành `payment-gateways.ts` (file chứa `paymentGateways` + `paymentTransactions`). Verify prod có table `payment_transactions` thực sự bằng `\d payment_transactions`. KHÔNG cần migration nếu chỉ là tên file gây hiểu lầm.
2. **Migration 0105** — bổ sung Drizzle TS (KHÔNG động prod, prod đã có cột):
   - `customers.ts`: `provinceCode`, `provinceName`
   - `products.ts`: `internalCode`, `isPosDrink`, `productSubtype`, `brandName`
   - `branches.ts`: `branchType` (notNull default 'STORE') + `code` (đã có) + `isFactory` (đã có)
3. Run `pnpm drizzle-kit check` trên main — verify generate KHÔNG drop columns/indexes prod.

### Wave A.1 — sau pilot (HIGH)

4. Bổ sung `fiscal_year` vào `orders.ts` + `cashbook.ts`
5. Bổ sung `zone` vào `suppliers.ts`
6. Default `expiresAt` cho `course_deposits.ts`
7. Bổ sung indexes thiếu (D3) — chia theo bảng, mỗi bảng 1 PR

### Wave 3 — backlog (MEDIUM)

8. RLS policies cho 18 bảng còn lại (1 PR/bảng, dùng `customer_branches` làm template)

---

## Notes & risks

- **`payments` không tồn tại** = TÊN FILE gây hiểu lầm. File `payments.ts` chứa `paymentGateways` + `paymentTransactions`, không có entity tên `payments`. Cần verify code nhưng nhiều khả năng KHÔNG có bug runtime.
- **`drizzle generate` nguy hiểm**: nếu chạy `drizzle-kit push` hoặc `generate` từ snapshot Drizzle hiện tại → SẼ DROP nhiều cột (`fiscal_year`, `province_code`, `internal_code`, `is_pos_drink`...) và DROP nhiều index (D3 list ở trên). **TUYỆT ĐỐI KHÔNG run drizzle push prod** trước khi sync Drizzle.
- **CHECK constraints prod** chưa có trong Drizzle: `chk_assignment_source` (customer_branches), `chk_interaction_type/direction/sentiment/status` (customer_timeline), `chk_deposit_source/status` (course_deposits), `chk_refund_method/status` (refund_requests), `ck_branches_branch_type`, `suppliers_scope_check`, `products_catalog_main_category_check`. Drizzle hiện chưa hỗ trợ check qua TS sạch — chấp nhận drift, document trong migration.
- 4 bảng mới (0101-0104) chất lượng tốt — match cột + FK + RLS một phần. Đó là output Wave 1 ổn.
- 16 bảng cũ tích lũy drift do migration tay 0060-0098 không sync ngược về Drizzle TS → backlog kỹ thuật cần dọn từng đợt.

— Hết —
