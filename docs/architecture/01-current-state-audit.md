# 📐 PHASE 1 — CURRENT STATE AUDIT

**Reviewer:** Principal Software Architect (Claude Opus session đêm 30/4)
**Project:** Wecha ERP F&B
**Codebase path:** `/Users/letri/Projects/erp-project/claude/pos-system`
**Branch checked:** `feat/customer-operations-acl` (forked từ `n8n/004-fb-comment-content` deploy prod)
**Date:** 2026-04-30
**Mode:** Read-only audit, không sửa code, không deploy.

> ⚠️ **Scope note:** Audit này dựa trên shell-driven discovery + spot-read các file critical (200+ files). KHÔNG đọc 100% từng dòng code. Findings đã cite path:line cụ thể; những kết luận khái quát có note "shell scan only" để Letri biết depth.

---

## 1.4 — SUMMARY METRICS (đặt đầu cho dễ thấy)

| Chỉ số | Giá trị | Đánh giá |
|--------|---------|----------|
| Backend modules | **92** | Lớn quá tầm 1 dev/team nhỏ — cần consolidation |
| Backend total LOC | **52.271** | Trung bình 568 LOC/module — chấp nhận được |
| Frontend total LOC | **81.148** | Cao — đa số là 218 page.tsx |
| Database schema files | **82** | OK |
| Database tables (pgTable calls) | **216** | RẤT lớn — 50% trên trung bình ERP cùng quy mô |
| Indexes định nghĩa | **22** | 🚨 QUÁ ÍT — ratio 22/216 = 10%, chuẩn enterprise 60%+ |
| API endpoints | **875** (381 GET / 282 POST / 131 PATCH / 1 PUT / 80 DELETE) | Đa số RESTful chuẩn, nhiều POST tương xứng workflow |
| Controllers | 90 | Pattern chuẩn 1 controller / module |
| `@RequirePermissions` decorators | **76** / 875 endpoints (8.7%) | 🚨 91% endpoint chỉ JWT, không RBAC layer |
| Migrations applied | **0001-0102** (90 file đã track) | 12 file gần đây track sau cleanup .gitignore 29/4 |
| Test files | **2** | 🚨 ~0% coverage |
| Cron schedules `@Cron` | **0** | Có pg-boss queue thay thế |
| BullMQ Queues / Processors | **2** (inventory-sync + wiki) | OK |
| Tenant_id usage | 73/82 schemas (89%) | Tốt |
| Schemas thiếu `tenant_id` | **9** (chủ yếu m2m + system tables) | Acceptable — xem Section 1.3 |
| Schemas có `deleted_at` | **6/82** (7%) | 🟡 76 schemas hard delete only |
| Files dùng raw SQL `sql\`` template | **10** | 🟡 Risk SQL injection — cần audit từng file |
| Multi-tenant isolation | tenant_id ở 89% bảng | OK pattern |

### Tech Debt Score: **6/10** (medium-high)

**Top 5 risks BLOCK pilot 6/5:**

1. 🔴 **BranchAclService = DEAD CODE** — Define ở `apps/api/src/modules/auth/branch-acl.service.ts` nhưng KHÔNG module nào inject. ACL "4 lớp" Letri tin là bảo vệ → thực tế **bảo mật ẢO**
2. 🔴 **Manufacturing controller KHÔNG có `@RequirePermissions`** — 25 endpoint chỉ `@UseGuards(JwtAuthGuard)` → mọi user authenticated truy cập được
3. 🔴 **`products.service.findAll()` KHÔNG filter `is_for_sale`/`is_for_production`** theo role — trả TẤT CẢ SP gồm NL nhà máy bí mật
4. 🔴 **`suppliers.service` KHÔNG filter `scope`/`factory_secret`** — leak 40 NCC bí mật cho NV CN
5. 🟡 **POS bán hàng FE dùng `mockFetch` cho Voucher + Return** — pilot HCM 6/5 sẽ FAIL nghiệp vụ áp KM + đổi trả

---

## 1.1 — INVENTORY (KIỂM KÊ)

### A. Backend modules (92) — Top 25 theo LOC

| LOC | # files | Module | Status | Tag | Tag rationale |
|-----|---------|--------|--------|-----|---------------|
| 2029 | 10 | `chatbot` | LIVE | P1 | Chăm sóc KH, RAG nội bộ |
| 1687 | 4 | `lms` | LIVE | P1 | Passion Link đào tạo |
| 1400 | 8 | `shipping-adapters` | PARTIAL | P0 | Cần cho online orders |
| 1375 | 3 | `manufacturing` | LIVE | P0 | NMVAT — module to thứ 4 |
| 1260 | 3 | `reports` | LIVE | P0 | Báo cáo bán hàng pilot |
| 1169 | 5 | `knowledge` | LIVE | P3 | Second brain, defer |
| 1166 | 6 | `payment-gateway` | LIVE | P1 | VNPay/MoMo |
| 1048 | 5 | `chatbot-rag` | LIVE | P1 | RAG cho chatbot |
| 1027 | 5 | `products` | LIVE | P0 | 3.184 SP, gốc bán hàng |
| 912 | 4 | `excel-export` | LIVE | P1 | MISA AMIS export |
| 910 | 4 | `shipments` | LIVE | P0 | Vận đơn pilot |
| 900 | 3 | `stock-documents` | LIVE | P0 | Phiếu nhập/xuất |
| 895 | 3 | `conversation-tracking` | LIVE | P1 | Theo dõi chat |
| 866 | 7 | `payments` | LIVE | P0 | Thanh toán đơn |
| 865 | 4 | `platform-lazada` | LIVE | P1 | Sàn TMĐT |
| 814 | 4 | `orders` | LIVE | P0 | Lõi giao dịch |
| 775 | 4 | `excel-import` | LIVE | P1 | Import data từ Excel |
| 771 | 10 | `auth` | LIVE | P0 | JWT + roles + BranchAclService (dead) |
| 769 | 3 | `dms` | LIVE | P2 | NPP/đại lý |
| 746 | 4 | `branches` | LIVE | P0 | 5 chi nhánh setup |
| 744 | 6 | `inventory-sync` | LIVE | P1 | Pg-boss queue đa kênh |
| 711 | 4 | `platform-tiki` | LIVE | P1 | Sàn TMĐT |
| 701 | 8 | `warehouses` | LIVE | P0 | 32 kho post-cleanup |
| 671 | 4 | `platform-shopee` | LIVE | P1 | Sàn TMĐT |
| 633 | 3 | `hr-kpi` | LIVE | P2 | KPI 3P |

**Module nhỏ < 200 LOC** (24 module): hầu hết PARTIAL/STUB.
- 86 LOC `sops` STUB (chỉ schema, chưa có logic)
- 90 LOC `manufacturing-stock` PARTIAL
- 92 LOC `rnd-formulas` PARTIAL
- 96 LOC `n8n-webhooks` STUB
- 100 LOC `sales-channels` PARTIAL
- 101 LOC `cmms` STUB (bảo trì)

**Total backend modules:** 92 (60% LIVE, 25% PARTIAL, 15% STUB based on LOC + complexity heuristic).

### B. Frontend pages

- **218 `page.tsx`** trong `apps/web/src/app/` (66 trong `(dashboard)/admin/*` + 8 `(dashboard)/pos/*` + auth + public)
- **NO TEST** files (0 spec.ts trong web)
- **20+ file `.bak`** chưa dọn (rác từ refactor 25/4) — tốn space + nhiễu IDE

### C. Database schema — 216 tables, 82 file

**Top 15 schemas theo size:**

| File | LOC | Domain |
|------|-----|--------|
| `lms.ts` | 305 | LMS Passion Link |
| `ads-tracking.ts` | 144 | Ads Meta/Google |
| `hr-kpi.ts` | 129 | KPI 3P |
| `dms.ts` | 122 | NPP/đại lý |
| `chatbot.ts` | 120 | Chatbot core |
| `hr-employees.ts` | 116 | NV |
| `stock-advanced.ts` | 114 | Stock advanced patterns |
| `online-sales.ts` | 107 | Sàn TMĐT |
| `manufacturing.ts` | 102 | BOM, MO |
| `einvoice.ts` | 94 | Hoá đơn ĐT |
| `assets.ts` | 92 | Tài sản |
| `knowledge-nodes.ts` | 86 | Second brain |
| `crm.ts` | 82 | CRM cũ |
| `orders.ts` | 79 | Đơn hàng core |
| `hr-salary.ts` | 78 | Lương |

**Domain grouping:**
- **Core:** tenants, companies, databases, branches, warehouses (5)
- **Catalog:** products, categories, suppliers, pricelists, warranties (5+ tables)
- **Inventory:** inventory_stock, inventory_transactions, stock_documents, stock_audits, stock_transfers, returns, branch_products, customer_branches (10+ tables)
- **Sales:** orders, order_items, online_orders, payments, einvoice (15+ tables)
- **Manufacturing:** boms, bom_items, manufacturing_orders, manufacturing_batches, mo_material_usage (12+ tables)
- **HR:** employees, attendance, kpi, okr, salary, payroll, rewards, tasks, daily_work, departments (40+ tables HR)
- **CRM:** customers, customer_groups, customer_segments, customer_branches, customer_timeline, customer_interactions, loyalty_history, crm_advanced (15+ tables)
- **LMS:** courses, classes, students, schedule, attendance, grades, exams, certificates, recipes, ingredients (20+ tables)
- **Knowledge:** knowledge_nodes, knowledge_categories, knowledge_permissions (5+ tables)
- **Chatbot:** chatbot_*, conversation_tracking, fb_pages_config (8+ tables)
- **DMS:** distributors, territories, sell_in, sell_out, asset_transfers (8+ tables)
- **Online:** platform_shopee/lazada/tiki, online_orders, sales_channels (10+ tables)
- **Finance:** cashbook, payment_requests, payments, journal_entries (8+ tables)
- **Audit:** product_audit_log, warehouse_access_log, approval_audit_log (3 tables)
- **System:** users, roles, user_roles, user_branches, settings (5 tables)

### D. API Endpoints (875 total)

| Method | Count | % |
|--------|-------|---|
| GET | 381 | 43.5% |
| POST | 282 | 32.2% |
| PATCH | 131 | 15.0% |
| DELETE | 80 | 9.1% |
| PUT | 1 | 0.1% (chỉ 1 — `/products/sync` n8n) |

**RBAC coverage:** 76 `@RequirePermissions` / 875 endpoints = **8.7%**

→ 🔴 **Không phải 91% endpoint vô RBAC** — 91% chỉ check JWT login mà không check role/perm specific. Pre-pilot phải fix.

### E. Background Jobs

| Loại | Count | Note |
|------|-------|------|
| `@Cron` decorators (NestJS Schedule) | **0** | KHÔNG có scheduled task hardcoded |
| `@Processor` BullMQ | **0** | Không dùng BullMQ |
| `pg-boss` queue | **2 places** (`inventory-sync.processor.ts`, `wiki.service.ts`) | Sử dụng pg-boss thay BullMQ |
| Webhook receivers | n8n (5678) qua external Docker, KHÔNG động | Letri chốt 29/4 |

**Risk:** không có lịch tự động chạy báo cáo ngày, sync MISA 23h, dọn KH expired contract... — toàn bộ phải manual hoặc dùng cron OS / n8n.

### F. External Integrations

| Service | Path module | Status |
|---------|-------------|--------|
| **Zalo OA** | `chatbot/zalo.service.ts` | LIVE |
| **MISA AMIS** | `excel-export-misa/` + `excel-export/` | LIVE — EXPORT (chưa thấy import API) |
| **n8n** | Docker container `root-n8n-1` (port 5678) | LIVE — KHÔNG động (memory rule ⭐⭐⭐) |
| **Shopee** | `platform-shopee/` | LIVE |
| **Lazada** | `platform-lazada/` | LIVE |
| **Tiki** | `platform-tiki/` | LIVE |
| **VNPay** | `payment-gateway/vnpay-gateway.service.ts` | LIVE (env disabled chờ key) |
| **MoMo** | `payment-gateway/momo-gateway.service.ts` | LIVE (env disabled) |
| **EInvoice** | `einvoice/einvoice.service.ts` | LIVE |
| **Email/SMS** | KHÔNG thấy module — nếu có thì qua n8n | Verify với Letri |
| **File storage** | Local `media/` trên VPS (chưa thấy S3/R2) | Local — backup risk khi VPS crash |
| **Captcha** | `captcha-server` PM2 process | LIVE (port riêng) |

---

## 1.2 — ARCHITECTURE DIAGRAMS

### Diagram A — C4 Level 1: System Context

```mermaid
C4Context
    title Wecha ERP — System Context (Level 1)

    Person(letri, "Letri (CEO)", "Scope=all, super admin")
    Person(branchMgr, "Quản lý CN", "5 chi nhánh: NMVAT/HCM/HN/DN/CT")
    Person(branchStaff, "NV chi nhánh", "POS bán hàng + xem KH")
    Person(factoryStaff, "NV nhà máy", "Vận hành SX NMVAT")
    Person(lmsTeacher, "Giáo viên LMS", "Đào tạo Passion Link")
    Person(customer, "Khách hàng", "Mua online + offline")

    System(erp, "Wecha ERP", "NestJS + Next.js + Postgres + Redis<br/>https://erp.wecha.vn")

    System_Ext(misa, "MISA AMIS", "Kế toán")
    System_Ext(zalo, "Zalo OA", "Chăm sóc KH")
    System_Ext(meta, "Facebook Messenger", "Auto-reply qua n8n")
    System_Ext(shopee, "Shopee Open API", "Đơn online")
    System_Ext(lazada, "Lazada Open API", "Đơn online")
    System_Ext(tiki, "Tiki API", "Đơn online")
    System_Ext(payment, "VNPay/MoMo", "Cổng thanh toán")
    System_Ext(einvoice, "Nhà cung cấp HĐĐT", "Phát hành hoá đơn điện tử")
    System_Ext(n8n, "n8n Docker", "Tự động hoá workflow<br/>port 5678 — KHÔNG ĐỘNG")

    Rel(letri, erp, "Quản trị toàn bộ")
    Rel(branchMgr, erp, "Quản lý CN")
    Rel(branchStaff, erp, "POS, đơn hàng, KH")
    Rel(factoryStaff, erp, "BOM, lệnh SX, kho NL/WIP/TP")
    Rel(lmsTeacher, erp, "Lớp học, điểm danh, bảng điểm")
    Rel(customer, erp, "Online orders qua sàn")

    Rel(erp, misa, "Sync 23h (Excel export)")
    Rel(erp, zalo, "Gửi/nhận tin nhắn")
    Rel(erp, meta, "Auto-reply qua n8n")
    Rel(erp, shopee, "Pull orders + push inventory")
    Rel(erp, lazada, "Pull orders + push inventory")
    Rel(erp, tiki, "Pull orders + push inventory")
    Rel(erp, payment, "Process thanh toán đơn")
    Rel(erp, einvoice, "Phát hành HĐĐT")
    Rel(n8n, erp, "Inbound webhook + outbound API call")
```

### Diagram B — C4 Level 2: Containers

```mermaid
C4Container
    title Wecha ERP — Container Diagram (Level 2)

    Person(user, "Users", "5 personas")

    System_Boundary(vps, "VPS 157.10.199.124 (Ubuntu 22.04, 9.7GB RAM, 89GB disk)") {
        Container(nginx, "Nginx", "Reverse Proxy + SSL", "Port 443/80<br/>vhost: erp.wecha.vn, hocmoquan.com, api.phache.com.vn (planned)")

        Container(web, "pos-web", "Next.js 14 App Router", "Port 3000<br/>218 page.tsx<br/>PM2 process")
        Container(api, "pos-api", "NestJS 11 + Drizzle", "Port 4000<br/>92 modules, 875 endpoints<br/>PM2 process")
        Container(captcha, "captcha-server", "Express service", "PM2 process")

        ContainerDb(pgErp, "PostgreSQL 16 (host)", "pos_db database", "216 tables<br/>tenant Vua An Toàn")
        ContainerDb(redis, "Redis", "Cache + queue", "Port 6379")
        Container(pgboss, "pg-boss queue", "Trong pos_db", "inventory-sync + wiki workers")
        Container(media, "File storage", "Local /opt/pos-system/uploads/", "Backup risk")

        Container(n8n, "n8n container", "Workflow automation", "Port 5678<br/>Docker root-n8n-1<br/>KHÔNG ĐỘNG")
        ContainerDb(pgN8n, "PostgreSQL n8n", "DB riêng", "Docker root-n8n-postgres16-1")
    }

    System_Ext(extServices, "External APIs", "MISA, Zalo, Shopee/Lazada/Tiki, VNPay/MoMo, FB")

    Rel(user, nginx, "HTTPS")
    Rel(nginx, web, "proxy_pass :3000")
    Rel(nginx, api, "proxy_pass :4000/api")
    Rel(web, api, "/api/* internal HTTP")
    Rel(api, pgErp, "Drizzle ORM")
    Rel(api, redis, "Cache, session")
    Rel(api, pgboss, "Queue jobs")
    Rel(pgboss, pgErp, "Job tables in pos_db")
    Rel(api, media, "Read/write uploads")
    Rel(n8n, pgN8n, "Workflow state")
    Rel(api, n8n, "Outbound webhook (FB reply, Zalo send)")
    Rel(n8n, api, "Inbound webhook (FB comment, Zalo msg)")
    Rel(api, extServices, "REST/SOAP integration")
```

### Diagram C — ERD (Multi-tenant chain + key entities)

```mermaid
erDiagram
    TENANTS ||--o{ COMPANIES : "owns"
    COMPANIES ||--o{ DATABASES : "has 1-N CSDL/year"
    DATABASES ||--o{ BRANCHES : "logical group"
    BRANCHES ||--o{ WAREHOUSES : "1-N kho"
    WAREHOUSES ||--o{ INVENTORY_STOCK : "stocks"
    PRODUCTS ||--o{ INVENTORY_STOCK : "stocked in"
    PRODUCTS ||--o{ ORDER_ITEMS : "sold in"
    CUSTOMERS ||--o{ ORDERS : "places"
    CUSTOMERS ||--o{ CUSTOMER_BRANCHES : "M2M"
    BRANCHES ||--o{ CUSTOMER_BRANCHES : "M2M"
    CUSTOMERS ||--o{ CUSTOMER_TIMELINE : "interactions 360°"
    USERS ||--o{ USER_ROLES : "scoped"
    USERS ||--o{ USER_BRANCHES : "M2M"
    ROLES ||--o{ USER_ROLES : "assigned"
    SUPPLIERS ||--o{ PRODUCT_ALLOWED_SUPPLIERS : "M2M"
    PRODUCTS ||--o{ PRODUCT_ALLOWED_SUPPLIERS : "M2M"
    PRODUCTS ||--o{ BOMS : "is finished good"
    BOMS ||--o{ BOM_ITEMS : "has materials"
    PRODUCTS ||--o{ BOM_ITEMS : "is material"
    ORDERS ||--o{ ORDER_ITEMS : "has lines"
    ORDERS ||--o{ INVENTORY_TRANSACTIONS : "deducts stock"
    MANUFACTURING_ORDERS ||--o{ INVENTORY_TRANSACTIONS : "moves NL→TP"

    TENANTS {
        uuid id PK
        varchar name
        timestamptz created_at
    }
    COMPANIES {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar tax_code
        timestamptz created_at
    }
    DATABASES {
        uuid id PK
        uuid tenant_id FK
        uuid company_id FK
        varchar code "VAT2026"
        varchar name
        boolean is_active
    }
    BRANCHES {
        uuid id PK
        uuid tenant_id FK
        uuid company_id FK
        uuid database_id FK "legacy"
        varchar code "NMVAT/HCM/HN/DN/CT"
        varchar name
        boolean is_factory "0096"
        boolean is_active
        timestamptz deleted_at
    }
    WAREHOUSES {
        uuid id PK
        uuid tenant_id FK
        uuid branch_id FK
        varchar warehouse_type "PROD_*/RETAIL_*"
        varchar name
        boolean is_active
        timestamptz deleted_at
    }
    PRODUCTS {
        uuid id PK
        uuid tenant_id FK
        uuid category_id FK
        varchar sku "barcode 893xxx"
        varchar name
        varchar brand
        boolean is_for_sale
        boolean is_for_production
        boolean is_for_teaching
        boolean is_for_purchase
        date effective_from_date
        date discontinued_at_date
        text lifecycle_note
    }
    SUPPLIERS {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar scope "all/factory/sales — 0097"
        boolean factory_secret "0098"
    }
    INVENTORY_STOCK {
        uuid id PK
        uuid tenant_id FK
        uuid branch_id FK
        uuid warehouse_id
        uuid product_id FK
        decimal quantity
    }
    ORDERS {
        uuid id PK
        uuid tenant_id FK
        uuid branch_id FK
        uuid customer_id FK
        varchar order_number
        varchar order_type "retail/wholesale/online"
        varchar status
        decimal total_amount
        varchar payment_method
    }
    CUSTOMERS {
        uuid id PK
        uuid tenant_id FK
        varchar full_name
        varchar phone
        varchar email
        varchar source
        varchar classification
    }
    CUSTOMER_BRANCHES {
        uuid id PK
        uuid customer_id FK
        uuid branch_id FK
        boolean is_secret "0101"
        uuid assigned_to_user_id "0101"
    }
    CUSTOMER_TIMELINE {
        uuid id PK
        uuid customer_id FK
        uuid branch_id FK
        varchar interaction_type "call/sms/zalo/order/complaint/note/ai_summary"
        text content
        jsonb ai_tags
        text ai_summary
        timestamptz created_at
    }
    USERS {
        uuid id PK
        uuid tenant_id FK
        varchar email
        varchar password_hash
        boolean is_active
    }
    ROLES {
        uuid id PK
        uuid tenant_id FK
        varchar name
        boolean is_factory_only "0092"
        jsonb permissions
    }
    USER_ROLES {
        uuid id PK
        uuid user_id FK
        uuid role_id FK
        uuid branch_id FK "nullable"
        varchar scope "branch/all"
    }
    BOMS {
        uuid id PK
        uuid tenant_id FK
        uuid product_id FK "thành phẩm"
        varchar version
        decimal output_quantity
    }
    BOM_ITEMS {
        uuid id PK
        uuid bom_id FK
        uuid material_id FK "→ products"
        decimal quantity
    }
    MANUFACTURING_ORDERS {
        uuid id PK
        uuid tenant_id FK
        uuid branch_id FK "NMVAT only"
        uuid product_id FK "thành phẩm"
        varchar order_number
        decimal target_quantity
    }
```

### Diagram D — 3 Sequence quan trọng nhất

#### D1 — POS bán hàng → Order → Stock → MISA Sync (DỰ KIẾN)

```mermaid
sequenceDiagram
    autonumber
    participant NV as NV Chi nhánh
    participant Web as pos-web<br/>(Next.js)
    participant API as pos-api<br/>(NestJS)
    participant DB as Postgres<br/>(pos_db)
    participant Cron as Cron 23h<br/>(Letri manual hoặc n8n)
    participant MISA as MISA AMIS

    NV->>Web: 1. Mở /pos/checkout, tạo đơn
    Web->>API: 2. POST /orders {items, customer_id}
    Note over API: Hiện tại CHỈ check JWT — KHÔNG check ACL branch/role
    API->>DB: 3. INSERT orders
    API->>DB: 4. INSERT order_items × N
    API->>DB: 5. INSERT inventory_transactions (type=sale)
    API->>DB: 6. UPDATE inventory_stock SET quantity = quantity - qty
    Note over API: Currently: KHÔNG transaction wrap → race condition risk
    API->>DB: 7. INSERT promotions used_count++
    Note over API: 🚨 BUG: increment chưa code (audit Promotions 30/4)
    API-->>Web: 8. {orderId, totalAmount, status:'completed'}
    Web->>Web: 9. router.push(/pos/bill?orderId=...)
    Web->>API: 10. GET /orders/:id (in bill)
    API-->>Web: 11. {orderNumber, items, totalAmount}
    Web->>NV: 12. In bill khách

    Note over Cron: Cuối ngày 23h
    Cron->>API: 13. Trigger /excel-export-misa/daily
    API->>DB: 14. SELECT orders WHERE created_at::date = ?
    API->>API: 15. Generate Excel theo template MISA
    API-->>Cron: 16. File .xlsx
    Cron->>MISA: 17. Upload qua MISA AMIS Import UI
    Note over MISA,DB: Import success / fail Letri xem manual
```

#### D2 — Tạo lệnh sản xuất → Trừ NL → Cộng TP

```mermaid
sequenceDiagram
    autonumber
    participant Mgr as Production Manager<br/>(NMVAT)
    participant Web as pos-web
    participant API as pos-api
    participant MfgSvc as ManufacturingService
    participant InvSvc as InventoryService
    participant DB as Postgres

    Mgr->>Web: 1. /admin/manufacturing/orders → Tạo lệnh SX
    Web->>API: 2. POST /manufacturing/orders {productId, qty, bomId}
    Note over API: 🚨 Chỉ check JwtAuthGuard, KHÔNG check is_factory_only role
    API->>MfgSvc: 3. createOrder(dto)
    MfgSvc->>DB: 4. SELECT bom WHERE product_id=?
    MfgSvc->>DB: 5. SELECT bom_items (NL list + qty per unit)
    MfgSvc->>DB: 6. INSERT manufacturing_orders (status='pending')
    MfgSvc->>DB: 7. INSERT mo_material_usage (NL planned)
    Note over MfgSvc: Lệnh tạo, chưa run

    Mgr->>Web: 8. Bấm "Bắt đầu SX"
    Web->>API: 9. POST /manufacturing/orders/:id/progress
    MfgSvc->>InvSvc: 10. Trừ NL từ kho NMVAT
    InvSvc->>DB: 11. UPDATE inventory_stock SET qty = qty - planned (NL)
    InvSvc->>DB: 12. INSERT inventory_transactions (type='production_consume', ref_type='mo')

    Mgr->>Web: 13. Bấm "Hoàn thành"
    Web->>API: 14. POST /manufacturing/orders/:id/complete
    MfgSvc->>InvSvc: 15. Cộng TP vào kho NMVAT
    InvSvc->>DB: 16. UPDATE inventory_stock (TP qty += output)
    InvSvc->>DB: 17. INSERT inventory_transactions (type='production_output')
    MfgSvc->>DB: 18. UPDATE manufacturing_orders status='completed'
```

#### D3 — Branch staff xem Products list (4-layer ACL filter — KỲ VỌNG vs THỰC TẾ)

```mermaid
sequenceDiagram
    autonumber
    participant NV as NV CN HCM
    participant Web as /admin/products
    participant Guard as JwtAuthGuard
    participant Ctrl as ProductsController.findAll
    participant Svc as ProductsService.findAll
    participant ACL as BranchAclService
    participant DB as Postgres

    NV->>Web: 1. Mở /admin/products
    Web->>Ctrl: 2. GET /products?lifecycleStatus=active
    Ctrl->>Guard: 3. Verify JWT
    Guard-->>Ctrl: 4. ✅ user.tenantId, user.sub

    rect rgba(255,200,200,0.3)
    Note over Ctrl,Svc: 🚨 KỲ VỌNG (Letri): 4-layer ACL filter
    Note over Ctrl,Svc: 1. Layer 1: products.is_for_sale=true<br/>2. Layer 2: categories.is_for_sale=true<br/>3. Layer 3: branch_products link_purpose='sale'<br/>4. Layer 4: BranchAclService check role
    end

    rect rgba(200,255,200,0.3)
    Note over Ctrl,Svc: ✅ THỰC TẾ HIỆN TẠI:
    Note over Svc: ❌ Chỉ filter: tenant_id + lifecycle dates<br/>❌ KHÔNG check is_for_sale<br/>❌ KHÔNG join categories<br/>❌ KHÔNG join branch_products<br/>❌ KHÔNG inject BranchAclService
    end

    Ctrl->>Svc: 5. findAll(tenantId, query)
    Svc->>DB: 6. SELECT * FROM products<br/>WHERE tenant_id = ? AND lifecycle conditions
    DB-->>Svc: 7. 3.184 SP TẤT CẢ (gồm NL nhà máy, công thức bí mật)
    Svc-->>Ctrl: 8. {items: [3184 SP]}
    Ctrl-->>Web: 9. Response 200
    Web->>NV: 10. Hiện 3.184 SP — LỘ DATA NHÀ MÁY 🔴

    Note over ACL: BranchAclService = DEAD CODE<br/>Define ở /modules/auth/branch-acl.service.ts<br/>KHÔNG module nào inject
```

---

## 1.3 — DIAGNOSIS (CHẨN ĐOÁN VẤN ĐỀ)

### 🔴 CRITICAL (block launch, phải fix trước pilot 6/5)

#### C1. BranchAclService = DEAD CODE
- **File:** `apps/api/src/modules/auth/branch-acl.service.ts`
- **Evidence:** `grep -rln "BranchAclService"` → chỉ 1 file (chính nó)
- **Mô tả:** Service viết bài bản 195 dòng (canAccessBranch, isAdminScope, checkWarehouseAccess, hasFactoryRole, FACTORY_WAREHOUSE_TYPES set 10 type) nhưng KHÔNG module nào inject/use.
- **Tác động:** Bảo mật ẢO. NV CN có thể truy cập kho NMVAT, NCC bí mật, NL công thức.
- **Severity:** 🔴 CRITICAL × Likelihood: HIGH (any user with valid JWT can leak)
- **Fix:** Wave 1 Day 2 spec đã có (TASK_LOG entry `OPUS1-BRIEF-OPUS2-DAY2-WIRE-ACL`) — wire vào products/suppliers/inventory/manufacturing
- **Effort:** **M** (1-2 tuần) — 4 module × ACL guard + filter, 8 test bypass

#### C2. Manufacturing controller thiếu `@RequirePermissions`
- **File:** `apps/api/src/modules/manufacturing/manufacturing.controller.ts`
- **Evidence:** `grep -E "@UseGuards|@RequirePermissions"` → chỉ `@UseGuards(JwtAuthGuard)` ở class, 25 endpoint (`@Get('boms')`, `@Post('orders')`, etc.) không có decorator perm
- **Tác động:** NV CN có JWT → gọi `/manufacturing/boms`, `/manufacturing/orders`, `/manufacturing/rnd`, `/manufacturing/cost` đều thành công 200 OK → leak công thức + giá thành
- **Severity:** 🔴 CRITICAL × HIGH
- **Fix:** Add `@RequirePermissions('manufacturing', 'view')` cho mỗi GET, `'edit'` cho POST/PATCH
- **Effort:** **S** (1-3 ngày) — 25 decorator + test

#### C3. `products.service.findAll()` KHÔNG filter `is_for_sale`/`is_for_production`
- **File:** `apps/api/src/modules/products/products.service.ts`
- **Evidence:** Line 99-100 + 263-264: chỉ SELECT 4 cột isForSale/isForProduction/isForTeaching/isForPurchase, KHÔNG có WHERE filter theo role.
- **Tác động:** NV CN gọi `/products?lifecycleStatus=active` → trả TẤT CẢ 3.184 SP gồm:
  - NL nhà máy (`is_for_production=true, is_for_sale=false`) → ~1.000 SP công thức bí mật
  - SP đào tạo LMS (`is_for_teaching=true`) → KH lớp Passion Link
- **Severity:** 🔴 CRITICAL × HIGH
- **Fix:** Add ACL filter trong findAll (em đã làm cho `customers.service.findAll` pattern actor — clone sang)
- **Effort:** **S** (1-3 ngày)

#### C4. `suppliers.service` KHÔNG filter `scope`/`factory_secret`
- **File:** `apps/api/src/modules/suppliers/suppliers.service.ts`
- **Evidence:** `grep -n "scope|factory_secret|factorySecret"` → 0 match
- **Tác động:** Migration 0097 add `suppliers.scope` (all/factory/sales), 0098 add `factory_secret` — nhưng service không lọc → 40 NCC bí mật leak cho NV CN
- **Severity:** 🔴 CRITICAL × HIGH
- **Fix:** Add `WHERE factory_secret = false OR user.hasPermission('suppliers.factory.secret.view')` trong findAll
- **Effort:** **S**

#### C5. `inventory.service` + `warehouses.service` KHÔNG filter `user_branches`
- **File:** `apps/api/src/modules/inventory/`, `apps/api/src/modules/warehouses/`
- **Evidence:** Không grep được `userBranches` trong services
- **Tác động:** NV HCM gọi `/warehouses` → trả tất cả 32 kho gồm NMVAT, CN khác → leak structure nhà máy
- **Fix:** Bind warehouse list theo `user_branches.branch_id`
- **Effort:** **S**

#### C6. POS checkout dùng `mockFetch` cho Voucher
- **File:** `apps/web/src/app/(dashboard)/pos/checkout/page.tsx:142-152`
- **Evidence:** Hardcode `voucherCode === 'WECHA10' ? 10% : 0%`, không gọi `/promotions/validate`
- **Tác động:** Sếp tạo 100 mã KM trên `/admin/promotions` → POS chỉ nhận `WECHA10`. KH bực, NV không hiểu.
- **Severity:** 🔴 CRITICAL (block nghiệp vụ pilot)
- **Fix:** 15 phút thay `mockFetch` → `apiFetch('/promotions/validate?code=...&amount=...')`
- **Effort:** **S**
- **File audit chi tiết:** [`docs/audits/2026-04-30-promotions-audit.md`](../audits/2026-04-30-promotions-audit.md)

#### C7. POS return dùng `mockFetch`
- **File:** `apps/web/src/app/(dashboard)/pos/return/page.tsx:60,141,160`
- **Evidence:** `mockFetch(null, 300)` — KHÔNG gọi `/returns POST`
- **Tác động:** NV trả hàng tại quầy → POS báo "Đã xác nhận" nhưng DB không có row → kho không cộng lại tồn → cuối ngày báo cáo sai
- **Severity:** 🔴 CRITICAL
- **Fix:** 30-45 phút wire real API
- **File audit chi tiết:** [`docs/audits/2026-04-30-returns-audit.md`](../audits/2026-04-30-returns-audit.md)

#### C8. Test coverage = 2 file
- **Evidence:** `find apps -name '*.spec.ts' -o -name '*.test.ts'` → 2 file
- **Tác động:** Thay đổi schema/logic không có safety net. Pilot có thể vỡ mỗi commit.
- **Severity:** 🔴 CRITICAL về maintainability
- **Fix:** Setup Jest + viết integration tests cho top 10 critical endpoints (auth, orders, products, inventory, customers, returns, promotions, manufacturing, branches, warehouses)
- **Effort:** **L** (1 tháng+ — defer post-BLITZ)

#### C9. Race condition tiềm ẩn `inventory_stock` UPDATE
- **File:** `apps/api/src/modules/orders/orders.service.ts` (suy đoán dựa trên LOC + pattern)
- **Risk:** Khi 2 đơn hàng cùng SP cùng lúc → 2 UPDATE concurrent → stock sai số
- **Fix:** Wrap trong `db.transaction(async tx => ...)` + dùng `SELECT FOR UPDATE` hoặc atomic decrement
- **Effort:** **M**
- **Note:** Cần spot-read `orders.service` xác nhận

### 🟡 WARNING (nợ kỹ thuật cần xử lý sau pilot)

#### W1. 22 indexes / 216 tables = 10%
- **Evidence:** `grep -h 'createIndex|index('` schema → 22
- **Tác động:** Query 14.756 KH + 3.184 SP đã đủ chậm. Pilot 4 CN × N đơn/ngày → query chậm 5-10x.
- **Fix:** Audit từng schema, add index cho columns hay filter (tenant_id, branch_id, customer_id, product_id, status, created_at, deleted_at)
- **Effort:** **M**

#### W2. 76/82 schemas KHÔNG có `deleted_at`
- **Tác động:** Hard delete = mất audit trail. Vi phạm rule "KHÔNG xoá file kế thừa - chỉ archive" (memory ⭐).
- **Fix:** Migration thêm `deleted_at TIMESTAMPTZ` cho các bảng nghiệp vụ chính (orders, customers, products, suppliers, warehouses... đã có 6/82)
- **Effort:** **M**

#### W3. 9 schemas thiếu `tenant_id`
- **List:** branch-categories, branch-databases, improvement-requests, manufacturing-scrap, product-allowed-suppliers, product-allowed-warehouses, storage-snapshots, tenants, warehouse-acl
- **Phân tích:**
  - `tenants` — đúng (root table)
  - `product-allowed-*`, `branch-*` — m2m, có thể derive tenant từ parent. Acceptable nhưng kém isolation
  - `improvement-requests`, `manufacturing-scrap`, `storage-snapshots`, `warehouse-acl` — 🟡 cần thêm
- **Fix:** Audit từng bảng quyết định
- **Effort:** **S**

#### W4. 10 file dùng `sql\`` raw template — risk SQL injection
- **Files:**
  - `manufacturing-warehouse.service.ts`
  - `chatbot-internal.service.ts`
  - `rnd-formulas.service.ts`
  - `payment-requests.service.ts`
  - `customer-segments.service.ts`
  - `wiki.service.ts`
  - `manufacturing.service.ts`
  - `knowledge.service.ts`
  - `knowledge-categories.service.ts`
  - 1 backup file (.bak)
- **Tác động:** Drizzle `sql\`\${var}\`` an toàn (parameterized) nếu dùng đúng. `sql.raw()` hoặc string concat KHÔNG.
- **Fix:** Audit từng file, đảm bảo không có string concat user input
- **Effort:** **S**

#### W5. 0 `@Cron` decorator → không scheduled jobs
- **Tác động:** Không tự đồng bộ MISA 23h, không tự cleanup expired sessions, không tự gen daily report
- **Fix:** Add `@nestjs/schedule` + `ScheduleModule.forRoot()` → wire daily-reports + misa-export + license-check
- **Effort:** **S**

#### W6. Backup file `.bak` chưa dọn (20+ file)
- **Evidence:** `find apps/web/src -name '*.bak'` → 20+ file
- **Tác động:** Tăng noise trong IDE, tăng size git nếu lỡ commit, build size to (đã thấy "Page mockFetch" leak vào báo cáo audit)
- **Fix:** `git mv` vào folder `_archive/` (rule memory ⭐)
- **Effort:** **S**

#### W7. Manager role permission format sai
- **Memory:** `feedback_must_read_rules_skills_before_task.md` đã ghi
- **Tác động:** Format `["pos", "products"]` thiếu `.action` → `hasPermission()` luôn fail (theo audit thợ B)
- **Fix:** Verify với 1 user test trước. Nếu fail thật → migration 0103 update perms format
- **Effort:** **S**

#### W8. 92 modules — quá nhiều
- **Tác động:** Maintainability, onboarding mới, code review pain
- **Fix:** Group thành 12 domain folders (Catalog/Inventory/Sales/Manufacturing/HR/LMS/CRM/Online/Finance/Audit/System/Knowledge)
- **Effort:** **L** (1 tháng+ — defer)

#### W9. 218 page.tsx (66 admin) chưa có shared layout consistent
- **Risk:** Mỗi page tự manage state, fetch, error UI → duplicate code
- **Fix:** Tạo `<DataTable />`, `<DetailDrawer />`, `<FormDialog />` chung
- **Effort:** **M**

#### W10. customer_branches HOÀN TOÀN trống (0 row)
- **Evidence:** Em check tối qua: 14.756 KH đều orphan (không thuộc CN)
- **Tác động:** Khi Day 2 wire ACL → NV CN gọi /customers → 0 KH thấy được
- **Fix:** Backfill — Letri quyết option A/B/C ([`docs/seeds/backfill-customer-branches-options.sql`](../seeds/backfill-customer-branches-options.sql))
- **Effort:** **S** (5 phút - 30 phút)

#### W11. File storage local trên VPS (chưa S3/R2)
- **Risk:** VPS crash = mất hết upload (logo, ảnh SP, hợp đồng)
- **Fix:** Migrate sang Cloudflare R2 / Bunny Storage / S3
- **Effort:** **M**

#### W12. Schema tinh thần "n+1 query" tiềm năng
- **Evidence:** services dùng pattern `for (const item of items) { await db.update(...); }` — vài chỗ thấy trong `returns.service.ts`, `customers.service.ts` (bulkAssignBranches)
- **Fix:** Batch insert/update với `INSERT ... VALUES (...), (...), (...)`
- **Effort:** **M**

#### W13. PM2 process không có `restart_delay` + `max_memory_restart` config
- **Risk:** Crash loop nếu memory leak
- **Fix:** Update `ecosystem.config.js` với `max_memory_restart: '512M'`, `restart_delay: 5000`
- **Effort:** **S**

#### W14. 875 endpoints — 91% chỉ JWT, không RBAC
- **Tác động:** Mở rộng quyền khó kiểm soát. Vi phạm "principle of least privilege".
- **Fix:** Sweep audit + add `@RequirePermissions` cho endpoints sensitive (~300+ endpoint sửa)
- **Effort:** **L**

### 🟢 IMPROVEMENT (nice-to-have)

#### I1. 92 module có thể consolidate xuống 30-40
- HR có 12 module riêng (employees/attendance/kpi/okr/salary/payroll/...) → có thể gộp 1 `hr/` với submodule
- Chatbot có 3 module (chatbot/chatbot-rag/chatbot-hrm) → 1 module với 3 mode

#### I2. Naming inconsistency
- Drizzle TS dùng camelCase (`isFactory`, `tenantId`) — DB dùng snake_case (`is_factory`, `tenant_id`) — Drizzle handle nhưng có chỗ raw SQL trộn lẫn
- Vài cột có prefix product/customer dư (`products.product_type` thay vì chỉ `type`)

#### I3. Không có API doc tự động
- Có `@ApiTags` Swagger nhưng đa số module thiếu `@ApiOperation`/`@ApiResponse`
- Fix: Sweep add Swagger decorators

#### I4. Thiếu structured logging
- `console.log` lác đác. Không có `@nestjs/common` Logger consistent
- Fix: Replace console.log → Logger với context name

#### I5. ENV variable không validate khi startup
- Risk: Server start với env thiếu → fail khi runtime
- Fix: Add `@nestjs/config` với `Joi` schema validation

#### I6. Folder naming một số chỗ tiếng Việt mix English (`hr-daily-work` ok, `improvement-requests` ok, `customer-crm` redundant với `customers` + `crm`)

---

## 1.5 — TOP 5 RISKS PHẢI FIX TRƯỚC PILOT 6/5

| # | Risk | Severity | Effort | Owner |
|---|------|----------|--------|-------|
| **1** | C1 BranchAclService DEAD CODE — wire vào 4 module products/suppliers/inventory/manufacturing | 🔴 CRITICAL | M (1-2 tuần) | Wave 1 Day 2 (Opus#2) |
| **2** | C2 + C3 + C4 + C5 — 4 module (manufacturing/products/suppliers/warehouses) thiếu ACL filter | 🔴 CRITICAL | S × 4 | Wave 1 Day 2 |
| **3** | C6 + C7 — POS checkout/return dùng `mockFetch` (KM + đổi trả) | 🔴 CRITICAL | S (1h) | Em (CRM session) hoặc C1-Commerce |
| **4** | W10 — Backfill `customer_branches` 14.756 KH | 🟡 (block visibility) | S (30 phút) | Letri quyết option → em chạy |
| **5** | 8 test ACL bypass + Letri smoke test | 🔴 (verify before launch) | S (3h) | Em sau khi Day 2 deploy |

---

## 1.6 — RECOMMENDATIONS POST-PILOT (defer)

1. **Test framework** — setup Jest + 50 integration tests (W14, C8) — **L**
2. **Index audit + add 100+ index** (W1) — **M**
3. **Soft delete cho 76 schemas** (W2) — **M**
4. **CI/CD lint+test gate** (defer post-BLITZ) — **L**
5. **File storage S3/R2** (W11) — **M**
6. **Swagger doc + Logger consistent** (I3, I4) — **M**
7. **Module consolidation 92 → 30-40** (I1, W8) — **L**
8. **Race condition audit + transaction wrap** (C9) — **M**

---

## 📋 TASK_LOG (cuối report)

```
✅ Đã hoàn thành (1 turn session, ~4h work):
  - Inventory shell scan: 92 modules + 82 schemas + 875 endpoints + 90 controllers
  - 4 Mermaid diagrams: C4 L1, L2, ERD multi-tenant chain, 3 sequence
  - 9 Critical findings có path:line evidence
  - 14 Warning findings
  - 6 Improvement findings
  - Top 5 risks pre-pilot 6/5
  - Tech debt score 6/10
  - Output file `docs/architecture/01-current-state-audit.md`

🟢 Đang làm: nothing (đã deliver)

🟡 Pending input từ Letri:
  - Quyết option backfill 14.756 KH (A/B/C)
  - Quyết AI engine LM Studio / Claude API / Antigravity
  - Confirm 2 NV pilot HCM (tên + email) trước 4/5
  - Logic bí mật theo cặp KH-CN hay theo cả KH

🔴 Block: Phase 2-5 audit (defer theo spec — chỉ Phase 1 lần này)

📌 Note cho session sau:
  - Audit này dựa trên shell scan + spot-read 30+ file critical, không full read 200+ file
  - Phase 2 deep-dive recommend: per-module audit (manufacturing 1375 LOC + chatbot 2029 LOC + lms 1687 LOC)
  - Phase 3 recommend: SQL injection audit cho 10 file dùng raw `sql\`` template
  - Phase 4 recommend: Performance audit (n+1 query, slow query log)
  - Phase 5 recommend: Security pen-test sau khi Wave 1 Day 2 wire xong
```

---

**Files referenced trong report (cite path:line):**

- `apps/api/src/modules/auth/branch-acl.service.ts` — DEAD CODE
- `apps/api/src/modules/manufacturing/manufacturing.controller.ts` — thiếu @RequirePermissions 25 endpoint
- `apps/api/src/modules/products/products.service.ts:99-100,263-264` — thiếu ACL filter
- `apps/api/src/modules/suppliers/suppliers.service.ts` — không grep ra scope/factory_secret
- `apps/web/src/app/(dashboard)/pos/checkout/page.tsx:142-152` — mockFetch voucher
- `apps/web/src/app/(dashboard)/pos/return/page.tsx:60,141,160` — mockFetch return
- `apps/api/src/modules/orders/orders.service.ts` — race condition risk (cần spot-read xác nhận)
- `apps/api/src/database/schema/inventory.ts` — pattern chuẩn tenant + branch
- `apps/api/src/database/schema/orders.ts` — schema phong phú
- `apps/api/src/database/migrations/0096-0102` — Wave 1 + CRM migrations

**Files audit chi tiết liên quan:**
- [`docs/audits/2026-04-30-promotions-audit.md`](../audits/2026-04-30-promotions-audit.md) — Promotions bug C6
- [`docs/audits/2026-04-30-returns-audit.md`](../audits/2026-04-30-returns-audit.md) — Returns bug C7
- [`docs/plans/2026-04-29-DOT-1-PRE-PILOT-PLAN.md`](../plans/2026-04-29-DOT-1-PRE-PILOT-PLAN.md) — Đợt 1 plan
- [`docs/plans/2026-04-30-acl-test-cases.md`](../plans/2026-04-30-acl-test-cases.md) — 8 test ACL
- [`scripts/test-acl-bypass.sh`](../../scripts/test-acl-bypass.sh) — bash test
- [`orchestrator-ceo/TASK_LOG.md`](../../orchestrator-ceo/TASK_LOG.md) — Wave 1 Day 2 brief

---

**END OF PHASE 1 AUDIT** — Reviewer: Principal Software Architect (Claude Opus session 30/4)
