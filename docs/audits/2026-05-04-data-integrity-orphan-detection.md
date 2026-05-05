# Audit Data Integrity + Orphan Detection — 2026-05-04

**Auditor:** Worker Sonnet 4.6
**Method:** Schema static analysis + service code grep (KHÔNG chạy SQL prod)
**Scope:** 85 schema files, 100+ service files

---

## 1. Tổng quan

| Metric | Số lượng |
|--------|---------|
| Tổng schema files (bỏ index.ts) | 85 |
| Bảng có `deleted_at` | 7 |
| Bảng có `tenant_id` | 76 |
| Bảng thiếu `tenant_id` | 9 |
| Bảng thiếu `created_by` | ~50 |
| Bảng thiếu `updated_at` | ~50 |
| FK với `onDelete: 'cascade'` | 21 tham chiếu |
| Endpoint POST/PUT/PATCH phát hiện | 296 |
| Idempotency-Key header được xử lý | 0 |

---

## 2. Issue 1 — Soft-delete không nhất quán

### 2a. Bảng CÓ `deleted_at`

| Bảng | Schema file |
|------|------------|
| branches | branches.ts |
| course_deposits | course-deposits.ts |
| crew_shifts | crew-shifts.ts |
| databases (là warehouses) | databases.ts (warehouses table) |
| mrp_plans | mrp-plans.ts |
| production_cost_records | production-cost.ts |
| sops / sop_steps / sop_attachments | sops.ts |

### 2b. Bảng NÊN có `deleted_at` nhưng đang thiếu

Phân loại theo mức độ cần thiết:

| Bảng | Severity | Lý do cần soft-delete | Hiện trạng |
|------|----------|-----------------------|------------|
| `orders` | CRITICAL | Đơn hàng là chứng từ tài chính — không được xoá cứng | Không có `deleted_at`, service cũng không xoá nhưng bảo vệ bằng status |
| `order_items` | CRITICAL | Phụ thuộc `orders`, cần giữ lịch sử | Không có |
| `payments` / `payment_transactions` | CRITICAL | Giao dịch tài chính, pháp lý | Không có `deleted_at` |
| `cashbook_entries` | CRITICAL | Sổ quỹ — service đang cho HARD DELETE (xoá vĩnh viễn) mà không có soft-delete | Không có `deleted_at`, service có `remove()` hard delete |
| `inventory_transactions` | CRITICAL | Log xuất nhập kho — không reversible | Không có |
| `journal_entries` | HIGH | Bút toán kế toán MISA — không được sửa/xoá | Chỉ có `created_at`, không có `deleted_at` |
| `stock_documents` | HIGH | Phiếu kho nghiệp vụ | Có `status=cancelled` nhưng không có `deleted_at` |
| `returns` | HIGH | Phiếu đổi trả — chứng từ tài chính | Không có |
| `customers` | HIGH | Dữ liệu KH — đang dùng `isActive='false'` thay soft-delete | Dùng `isActive` (VARCHAR 'true'/'false') — không nhất quán |
| `suppliers` | HIGH | Dữ liệu NCC | Không có `deleted_at` |
| `products` | MEDIUM | Có `isActive` + `discontinuedAtDate` — nhất quán nội bộ nhưng không dùng `deleted_at` chuẩn | Soft-delete qua `isActive=false`, có hard delete có guard |
| `hr_employee_profiles` | MEDIUM | Hồ sơ nhân viên | Dùng `employmentStatus='resigned'`, không có `deleted_at` |
| `manufacturing_orders` | MEDIUM | Lệnh sản xuất | Không có `deleted_at` |
| `roles` | MEDIUM | Vai trò RBAC | Không có `deleted_at` |
| `users` | MEDIUM | Tài khoản — đang dùng `isActive=false` | Không có `deleted_at` |
| `lms` tables (courses, enrollments...) | LOW | Dùng `isActive` | Không có `deleted_at` |

### 2c. Service quên filter `deleted_at IS NULL`

| Service | Pattern phát hiện | Severity |
|---------|-------------------|----------|
| `warehouses.service.ts` | Đúng — có `isNull(warehouses.deletedAt)` | OK |
| `manufacturing-cost.service.ts` | Đúng — có `isNull(productionCostRecords.deletedAt)` | OK |
| `orders.service.ts:24` | Query `.from(orders).where(eq(orders.branchId, branchId), gte(...))` — không có filter `deleted_at` (orders không có cột này nên tạm OK) | MEDIUM |
| `manufacturing-stock.service.ts` | SQL raw: `sd.deleted_at IS NULL` — đúng | OK |
| `cashbook.service.ts` | Không có `deleted_at` trên bảng + có hard delete `remove()` | CRITICAL |

---

## 3. Issue 2 — `tenant_id` thiếu / không filter

### 3a. Bảng thiếu `tenant_id`

| Bảng | Schema file | Severity | Phân tích |
|------|------------|----------|-----------|
| `improvement_requests` | improvement-requests.ts | HIGH | Bảng internal tool — KH khác nhau cùng thấy bug report của nhau |
| `improvement_request_votes` | improvement-requests.ts | HIGH | Như trên |
| `manufacturing_scrap` | manufacturing-scrap.ts | HIGH | Phế liệu SX — có thể leak data NX giữa tenants |
| `user_branches` | warehouse-acl.ts | MEDIUM | ACL mapping — tenant được kiểm soát qua users.tenant_id (indirect) |
| `warehouse_access_log` | warehouse-acl.ts | MEDIUM | Access log — thiếu tenant_id gây khó query audit per-tenant |
| `storage_snapshots` | storage-snapshots.ts | LOW | System-wide table, không thuộc tenant cụ thể — có thể intentional |
| `branch_categories` | branch-categories.ts | MEDIUM | M2M bảng — tenant được control qua branch.tenant_id (indirect) |
| `branch_databases` | branch-databases.ts | MEDIUM | M2M bảng — tenant indirect |
| `product_allowed_suppliers` | product-allowed-suppliers.ts | MEDIUM | M2M — tenant indirect qua products |
| `product_allowed_warehouses` | product-allowed-warehouses.ts | MEDIUM | M2M — tenant indirect qua products |

### 3b. Service query thiếu tenant filter

| Service | Dòng | Vấn đề | Severity |
|---------|------|---------|----------|
| `payments.service.ts:228` | `.from(orders).where(eq(orders.id, orderId))` — trong `markTransactionSuccess` | Không có `tenantId` filter khi lấy order để cashbook | HIGH |
| `payments.service.ts:298` | `.from(orders).where(eq(orders.id, txn.orderId))` | Không có `tenantId` filter | HIGH |
| `shipments.service.ts:593` | `.from(orders)` | Cần kiểm tra context — có thể thiếu tenant | MEDIUM |
| `chatbot/chatbot-ai.service.ts:185` | `.from(orders)` | Chatbot query orders — nếu không có tenant filter → IDOR | HIGH |
| `pos/pos-stats.service.ts:112` | `.from(orders)` | Cần xem context | MEDIUM |
| `customers.service.ts:117` | `.from(orders)` | Xem liệu có join tenant | MEDIUM |

---

## 4. Issue 3 — Audit fields thiếu + Audit log chưa đủ

### 4a. Bảng thiếu `created_by`

Nhóm ưu tiên cao (bảng tài chính/pháp lý):

| Bảng | Severity | Ghi chú |
|------|----------|---------|
| `orders` | HIGH | Có `created_by` (migration 0061) — OK |
| `cashbook_entries` | OK | Có `created_by` |
| `inventory_transactions` | OK | Có `created_by` |
| `stock_documents` | OK | Có `created_by` + `confirmed_by` |
| `returns` | OK | Có `created_by` |
| `payment_transactions` | MEDIUM | Thiếu `created_by` — ai tạo transaction? |
| `products` | MEDIUM | Thiếu `created_by` (không có trong schema) |
| `suppliers` | MEDIUM | Thiếu `created_by` |
| `customers` | MEDIUM | Thiếu `created_by` |
| `branches` | MEDIUM | Thiếu `created_by` |
| `roles` | MEDIUM | Thiếu `created_by` |
| `users` | MEDIUM | Thiếu `created_by` (ai tạo user mới?) |
| `manufacturing_orders` | HIGH | Có `created_by` (migration 0061) — OK |
| `tax_declarations` | HIGH | Thiếu `created_by` — ai submit tờ khai thuế? |
| `mrp_plans` | MEDIUM | Thiếu `created_by` |

### 4b. Bảng thiếu `updated_at`

| Nhóm bảng | Severity |
|-----------|----------|
| `customers`, `suppliers`, `products` | HIGH — entity core không có `updated_at` |
| `branches` | HIGH |
| `roles`, `users` | HIGH |
| `manufacturing` tables (boms, bomItems, manufacturingOrders) | HIGH |
| `lms` tables (courses, enrollments...) | MEDIUM |
| `inventory_stock` | HIGH — khi cập nhật tồn kho không biết lần cuối cập nhật |
| `returns` | HIGH |
| `tax_declarations` | MEDIUM — có `updatedAt` — OK |

### 4c. Audit log thiếu — Action chưa persist

| Action | Hiện trạng | Severity |
|--------|------------|----------|
| `categories.scope_change` | `console.log` — TODO ghi vào `audit_logs table` | HIGH |
| `cashbook_entries.delete` | Xoá cứng, không ghi audit | CRITICAL |
| `databases.delete` | Hard delete DB record, không ghi audit | CRITICAL |
| `hr_employee.*education/cert/workhistory delete` | Hard delete, không ghi audit | HIGH |
| `customers.deactivate` | Set `isActive='false'` — không ghi audit | HIGH |
| `users.deactivate` | Không rõ có audit log không | HIGH |
| `product.hardDelete` | CÓ audit log trước khi xoá (write audit) — OK | OK |
| `product.softDelete` | CÓ `writeAudit` — OK | OK |
| `payments.*IPN` | Không ghi audit riêng, chỉ update status | MEDIUM |
| `approval workflow actions` | CÓ `approval_audit_log` table — OK | OK |
| `warehouse access` | CÓ `warehouse_access_log` — OK | OK |

---

## 5. Issue 4 — Idempotency thiếu

| Endpoint | Module | Risk | Hiện trạng |
|----------|--------|------|------------|
| `POST /payments/create` | payments | CRITICAL | Tạo `transactionCode = TXN + Date.now() + random` — nếu client retry → tạo 2 transaction cho 1 đơn |
| `POST /orders` | orders | CRITICAL | `orderNumber` sinh trong service — nếu network timeout → client retry → 2 đơn trùng |
| `POST /purchase-orders` | purchase-orders | HIGH | Không có idempotency key |
| `POST /purchase-orders/:id/receive` | purchase-orders | HIGH | Nhập kho 2 lần nếu retry |
| `POST /returns` | returns | HIGH | Phiếu trả 2 lần nếu retry |
| `POST /cashbook` (nếu có) | cashbook | HIGH | Ghi sổ quỹ 2 lần |
| `POST /manufacturing-stock` | manufacturing-stock | HIGH | Xuất/nhập kho SX 2 lần |
| `POST /stock-documents` (infer) | stock-documents | HIGH | Phiếu kho 2 lần |
| `POST /payments/vnpay/ipn` | payments | MEDIUM | VNPay IPN handler CÓ check `txn.status === 'success'` → idempotent | OK |
| `POST /payments/momo/ipn` | payments | MEDIUM | MoMo IPN handler CÓ check `txn.status === 'success'` → idempotent | OK |
| `POST /shipments/create-shipment` | shipments | MEDIUM | Gửi hàng 2 lần → 2 vận đơn GHN/GHTK |
| `POST /chatbot-rag/ingest` | chatbot-rag | LOW | Ingest 2 lần → duplicate vector |

**Nhận xét tổng:** Toàn hệ thống không có `X-Idempotency-Key` header handling. VNPay/MoMo IPN tự xử lý idempotency qua `status check`, nhưng các luồng tạo đơn/nhập kho/thanh toán không có cơ chế này.

---

## 6. Issue 5 — Cascade delete nguy hiểm

| Source table | Target / Chain | ON DELETE | Risk | Severity |
|-------------|----------------|-----------|------|----------|
| `tenants` | → `companies` (cascade) → [companies bị xoá không có tiếp cascade trong schema] | CASCADE | Xoá tenant → xoá companies. Nhưng `branches.companyId` nullable, `databases.companyId` SET NULL → branches/databases trở thành orphan (companyId=NULL) | HIGH |
| `tenants` | → `customer_timeline` (cascade) → history bị mất | CASCADE | Xoá tenant → mất toàn bộ lịch sử tương tác KH | HIGH |
| `tenants` | → `product_audit_log` (cascade) | CASCADE | Xoá tenant → mất audit trail sản phẩm | MEDIUM |
| `tenants` | → `recipe_extraction` (cascade) | CASCADE | Xoá tenant → mất công thức AI extract | MEDIUM |
| `tenants` | → `supplier_branches` (cascade) | CASCADE | Xoá tenant → xoá branch-supplier mapping | MEDIUM |
| `customers` | → `customer_timeline` (cascade) | CASCADE | Xoá KH → xoá toàn bộ lịch sử tương tác | HIGH |
| `customers` | → `customer_branches` (cascade) | CASCADE | Xoá KH → xoá mapping chi nhánh | MEDIUM |
| `branches` | → `customer_timeline.branchId` (SET NULL) | SET NULL | An toàn | LOW |
| `branches` | → `customer_branches` (cascade) | CASCADE | Xoá branch → xoá KH khỏi branch | MEDIUM |
| `branches` | → `supplier_branches` (cascade) | CASCADE | Xoá branch → xoá NCC khỏi branch | MEDIUM |
| `branches` | → `branch_categories` (cascade) | CASCADE | Xoá branch → mất category config | MEDIUM |
| `branches` | → `branch_databases` (cascade) | CASCADE | Xoá branch → xoá M2M mapping | MEDIUM |
| `branches` | → `warehouse_acl.userBranches` (cascade) | CASCADE | Xoá branch → xoá ACL user-branch | HIGH — user mất quyền đột ngột |
| `users` | → `warehouse_acl` (cascade) | CASCADE | Xoá user → xoá ACL kho | MEDIUM |
| `products` | → `product_allowed_suppliers` (cascade) | CASCADE | Xoá SP → xoá danh sách NCC cho phép | LOW |
| `products` | → `product_allowed_warehouses` (cascade) | CASCADE | Xoá SP → xoá mapping kho | MEDIUM — SP bị orphan khỏi kho |
| `suppliers` | → `product_allowed_suppliers` (cascade) | CASCADE | Xoá NCC → xoá mapping SP-NCC | MEDIUM |
| `warehouses` | → `product_allowed_warehouses` (cascade) | CASCADE | Xoá kho → xoá mapping SP-kho | MEDIUM |
| `approval_flows` | → `approval_steps` (cascade) | CASCADE | Xoá flow → xoá các bước | LOW — OK nếu xoá flow |
| `approval_instances` | → `approval_audit_log` (cascade) | CASCADE | Xoá instance → mất audit log phê duyệt | HIGH — audit log là immutable record |
| `sops` | → `sop_steps`, `sop_attachments` (cascade) | CASCADE | Xoá SOP → xoá toàn bộ | LOW — expected behavior |
| `knowledge_nodes` | → `knowledge_nodes` self-ref (cascade) | CASCADE | Xoá node cha → xoá toàn bộ cây con | MEDIUM |

**Chain nguy hiểm nhất:**
```
tenants.delete → companies.delete (cascade)
                → branches.companyId = NULL (orphan, không cascade)
                → databases.companyId = NULL (orphan)
                → customer_timeline.delete (cascade from tenants direct)
                → product_audit_log.delete (cascade from tenants direct)
```

**Chain thứ 2:**
```
approval_instances.delete → approval_audit_log.delete (cascade)
```
Nếu ai đó xoá `approval_instances` record (dù chỉ để cleanup), toàn bộ lịch sử phê duyệt bị mất vĩnh viễn. `approvalAuditLog` được định nghĩa là "Immutable history" nhưng lại có CASCADE từ instances.

---

## 7. Top 10 CRITICAL findings (recommend fix Wave 3)

| # | Finding | Severity | Bảng / File | Fix đề xuất |
|---|---------|----------|-------------|-------------|
| 1 | `cashbook_entries` hard delete không có audit + không có soft-delete | CRITICAL | cashbook.ts / cashbook.service.ts | Thêm `deleted_at`, chuyển `remove()` thành soft-delete, ghi audit |
| 2 | `POST /payments/create` không idempotent — retry tạo 2 transaction | CRITICAL | payments.service.ts | Thêm unique constraint `(tenantId, orderId, status=pending)` hoặc check trước khi insert |
| 3 | `POST /orders` không idempotent — retry tạo 2 đơn hàng | CRITICAL | orders.service.ts | Thêm client-side `orderRef` unique per session hoặc check recent orders |
| 4 | `approval_audit_log` cascade từ `approval_instances` — audit trail có thể bị xoá | CRITICAL | workflow-engine.ts | Đổi `onDelete: 'cascade'` thành `onDelete: 'restrict'` hoặc `SET NULL` |
| 5 | `manufacturing_scrap` thiếu `tenant_id` — data SX có thể leak giữa tenants | HIGH | manufacturing-scrap.ts | Thêm cột `tenant_id` + FK + migration + backfill từ `moId` |
| 6 | `improvement_requests` thiếu `tenant_id` — bug report nội bộ cross-tenant visible | HIGH | improvement-requests.ts | Thêm `tenant_id` + filter trong service |
| 7 | `payments.service.ts:228,298` query orders không có `tenantId` filter | HIGH | payments.service.ts | Thêm `eq(orders.tenantId, tenantId)` vào 2 query này |
| 8 | `databases.service.ts` hard delete DB record không có audit + không check dependency | CRITICAL | databases.service.ts | Thêm audit log trước khi delete + check existing branches |
| 9 | `customers` dùng `isActive VARCHAR('true'/'false')` thay boolean — inconsistent | HIGH | customers.ts | Migration chuyển sang `boolean` + update service |
| 10 | `tax_declarations` thiếu `created_by` — không biết ai submit tờ khai thuế | HIGH | tax-declarations.ts | Thêm `created_by UUID` + cập nhật service |

---

## 8. Recommend cho Opus MAX QA review

### Schema changes cần migration (Wave 3)

1. **`manufacturing_scrap`**: Thêm `tenant_id uuid NOT NULL` — cần backfill từ `manufacturing_orders.tenant_id` qua `mo_id`
2. **`improvement_requests`**: Thêm `tenant_id uuid NOT NULL` — cần backfill qua `requester_user_id → users.tenant_id`
3. **`approval_audit_log`**: Đổi FK `instance_id` từ `CASCADE` → `RESTRICT` — cần test existing workflow
4. **`cashbook_entries`**: Thêm `deleted_at timestamp` column
5. **`customers.is_active`**: Migrate VARCHAR → boolean (breaking change, cần test toàn bộ customers.service.ts)

### Service changes (không cần migration)

6. **`payments.service.ts`**: Thêm `tenantId` filter vào line 228, 298
7. **`payments.service.ts`**: Add duplicate payment check trước khi insert (`SELECT ... WHERE orderId = X AND status IN ('pending','success')`)
8. **`orders.service.ts`**: Add idempotency key handling hoặc duplicate order detection
9. **`cashbook.service.ts`**: Chuyển `remove()` từ hard delete sang soft-delete
10. **`categories.service.ts`**: Persist audit log vào DB thay `console.log` (TODO đã được comment)

### Security priorities

11. **IDOR risk**: `chatbot-ai.service.ts:185` query orders — xác nhận có tenant filter
12. **Data leak**: `warehouse_access_log` thiếu `tenant_id` — admin multi-tenant không thể filter per-tenant
13. **Orphan risk**: Khi xoá `branches`, các `inventory_stock` records có `branchId` đó sẽ become orphan (không có CASCADE, không có SET NULL) — tồn kho "ma"

### Không phải bug, nhưng cần document

- `products` dùng `isActive + discontinuedAtDate` thay `deleted_at` — nhất quán nội bộ, acceptable nhưng khác convention
- `storage_snapshots` không có `tenant_id` — intentional (system-wide table)
- `warehouse_acl.userBranches` không có `tenant_id` — tenant được control gián tiếp qua users.tenant_id

---

*Audit hoàn thành: 2026-05-04 — Worker Sonnet 4.6*
*Phương pháp: Schema static analysis + grep service code — KHÔNG chạy SQL prod*
